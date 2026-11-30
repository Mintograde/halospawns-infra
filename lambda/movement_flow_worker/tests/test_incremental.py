"""Exercise changed membership, immutable cache hits, and independent game leases."""
import gzip
import hashlib
import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import movement_rollup as rollup
import worker
from test_movement import tick


class MemoryCache(dict):
    def read(self, key, limit):
        value = self.get(key)
        return value if value and len(value) <= limit else None

    def write(self, key, value):
        self[key] = value

    def keys(self, prefix):
        return [key for key in self if key.startswith(prefix)]


def descriptor(raw, rows):
    return {"sha256": hashlib.sha256(raw).hexdigest(), "size_bytes": len(gzip.compress(raw, 5)),
            "decoded_size_bytes": len(raw), "rows": rows}


class IncrementalMovementTests(unittest.TestCase):
    def test_combined_recording_pass_matches_both_original_entry_points(self):
        binary = str(Path(worker.__file__).with_name("movement_field"))
        for rate in (30, 120):
            with self.subTest(rate=rate), tempfile.TemporaryDirectory() as folder:
                directory = Path(folder)
                recording = directory / "recording.json"
                recording.write_text(json.dumps({"ticks": [tick(n, n / rate) for n in range(2 * rate)]}))
                args = [binary, "recording", str(recording), str(rate), "1", str(2 * rate - 1), "0"]
                for fmt in ("field", "paths"):
                    (directory / fmt).touch()
                subprocess.run([*args, "--products", folder], check=True)
                for fmt, options in (("field", []), ("paths", ["--paths"])):
                    self.assertEqual((directory / (fmt + ".json")).read_bytes(),
                                     subprocess.check_output([*args, *options]))

    def test_large_existing_public_asset_reuses_the_stored_descriptor(self):
        raw = b"0123456789" * 4000
        client = Mock()
        client.head_object.return_value = {"ContentLength": 213, "ContentEncoding": "gzip"}
        with patch.object(worker, "S3", client), patch.dict(os.environ, UPLOADS_BUCKET_NAME="test"):
            ref = worker.publish_bytes(raw, 1)
        self.assertEqual(ref, {"sha256": worker.sha(raw), "rows": 1,
                               "decoded_size_bytes": len(raw), "size_bytes": 213})
        client.put_object.assert_not_called()

    def test_incremental_and_replaced_games_match_authoritative_full_build(self):
        blobs = {}
        games = []
        for number in range(19):
            rows = [[number % 3, 0, 1, 2, 1, number, 0, 0, 2, 3, 4, 5]]
            raw = json.dumps({"schema": worker.SCHEMA, "rows": rows}, separators=(",", ":")).encode()
            ref = descriptor(raw, 1)
            blobs[ref["sha256"]] = gzip.compress(raw)
            games.append({"game_id": str(number), "winner": 1, "slots": [[number % 2, ref]]})
        cache = MemoryCache()
        read = Mock(side_effect=lambda ref: blobs[ref["sha256"]])
        worker_job = {"lease": "lease", "scope_id": "scope", "representation": "field"}

        def build(members, private):
            with patch.object(rollup, "Cache", return_value=private):
                return rollup.cached_scope(worker_job, lambda *a, **k: {"games": members, "next": None},
                                           None, read, descriptor, self.fail)

        build(games[:18], cache)
        read.reset_mock()
        added = build(games, cache)
        self.assertEqual(read.call_count, 1)
        self.assertEqual(added, build(games, MemoryCache()))
        read.reset_mock()
        self.assertEqual(build(games, cache), added)
        read.assert_not_called()
        changed = [dict(games[1], winner=0), *games[2:]]
        revised = build(changed, cache)
        self.assertEqual(revised, build(changed, MemoryCache()))
        self.assertNotEqual(revised["groups"]["winning"], added["groups"]["winning"])
        self.assertEqual(revised["games"], 18)

    def test_pack_rejects_truncation_and_only_returns_requested_content(self):
        raw = b"one"
        key = hashlib.sha256(raw).digest()
        packed = rollup.HEADER.pack(key, len(raw)) + raw
        self.assertEqual(rollup.unpack(packed, {key.hex(): {"size_bytes": 3}})[key.hex()], raw)
        for invalid in (packed[:-1], packed + b"x"):
            self.assertEqual(rollup.unpack(invalid, {key.hex(): {"size_bytes": 3}}), {})
        self.assertEqual(rollup.unpack(packed, {}), {})

    def test_failed_situation_can_retry_after_field_and_paths_complete(self):
        ctx = Mock()
        ctx.get_remaining_time_in_millis.return_value = 350000
        job = {"kind": "game", "lease": "field", "companions": [
            {"lease": "paths", "representation": "paths"},
            {"lease": "situations", "representation": "situations"}]}
        calls = []

        def command(op, **kw):
            calls.append((op, kw.get("lease")))
            return {"job": job} if op == "claim_any" else {}

        def products(job, directory, formats):
            if "situations" in formats:
                raise ValueError("invalid situation input")
            return {fmt: {} for fmt in formats}

        with patch.object(worker, "command", side_effect=command), patch.object(
            worker, "game_products", side_effect=products
        ), self.assertLogs("worker", "ERROR"), self.assertRaisesRegex(ValueError, "formats failed"):
            worker.handler({}, ctx)
        self.assertEqual(calls, [("claim_any", None), ("complete", "field"), ("complete", "paths"),
                                 ("retry", "situations")])
