"""Batch source reads, reuse verified per-scope packs, and reduce exact rows natively."""
import hashlib
import json
import logging
import struct
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from movement_cache import Cache, fingerprint

LOG = logging.getLogger("worker")
PACK_LIMIT = 16 << 20
HEADER = struct.Struct(">32sI")


def unpack(data, refs):
    found = {}
    view = memoryview(data or b"")
    pos = 0
    while pos < len(view):
        if len(view) - pos < HEADER.size:
            return {}
        digest, size = HEADER.unpack_from(view, pos)
        pos += HEADER.size
        if not 0 < size <= len(view) - pos:
            return {}
        key = digest.hex()
        if key in refs and size == refs[key]["size_bytes"]:
            found[key] = view[pos:pos + size]
        pos += size
    return found


def input_refs(games, situations):
    if situations:
        return [g["bundle"] for g in games if g["bundle"]]
    return [ref for g in games for _, ref in g["slots"] if ref]


def reduce_native(games, representation, blobs, pool, publish_bytes, checkpoint=None,
                  known_outputs=None, save_checkpoint=False):
    with tempfile.TemporaryDirectory() as directory:
        started = time.perf_counter()
        root = Path(directory)
        if checkpoint:
            (root / "checkpoint-in").write_bytes(checkpoint)
        if save_checkpoint:
            (root / "save-checkpoint").touch()
        offsets = {}
        with (root / "sources").open("wb") as output:
            for digest, data in blobs.items():
                offsets[digest] = output.tell()
                output.write(data)
        (root / "inputs.json").write_text(json.dumps({
            "games": games, "representation": representation, "offsets": offsets
        }), encoding="utf8")
        subprocess.run([str(Path(__file__).with_name("movement_field")), "--rollup", directory],
                       check=True, timeout=240)
        result = json.loads((root / "result.json").read_bytes())
        reduced = time.perf_counter()

        def publish(item):
            index, rows = item
            raw = (root / str(index)).read_bytes()
            if known_outputs:
                ref = known_outputs.get(hashlib.sha256(raw).hexdigest())
                if ref and ref["rows"] == rows and ref["decoded_size_bytes"] == len(raw):
                    return ref
            return publish_bytes(raw, rows)

        refs = list(pool.map(publish, enumerate(result["rows"])))
        product = result["product"]
        product["groups"] = {k: refs[i] for k, i in product["groups"].items()}
        for groups in product.get("situations", {}).values():
            for group in groups.values():
                for layer in ("presence", "paths"):
                    if group[layer] is not None:
                        group[layer] = refs[group[layer]]
        saved = root / "checkpoint-out"
        state = saved.read_bytes() if saved.is_file() and saved.stat().st_size <= 64 << 20 else None
        LOG.info("Movement %s native %.3fs, publication %.3fs for %d layers",
                 representation, reduced-started, time.perf_counter()-reduced, len(refs))
        return product, refs, state


def read_checkpoint(data, games):
    if not data or len(data) < 5:
        return None
    size = int.from_bytes(data[:4], "big")
    if not 0 < size <= min(len(data) - 5, 4 << 20):
        return None
    try:
        header = json.loads(data[4:4 + size])
        members = set(header["games"])
        outputs = header["outputs"]
    except (KeyError, TypeError, ValueError):
        return None
    # The complete per-game fingerprint includes its ID, outcome, selected
    # slots, content hashes and coverage. A replacement or removal rebuilds.
    if not isinstance(outputs, dict) or not members.issubset(games) or len(games) - len(members) > 32:
        return None
    return members, outputs, data[4 + size:]


def cached_scope(job, command, s3, read_blob, publish_bytes, large_scope):
    started = time.perf_counter()
    lease, representation = job["lease"], job.get("representation", "field")
    games = []
    after = None
    while True:
        page = command("inputs", lease=lease, after=after, representation=representation, page_size=384)
        if page.get("superseded"):
            return None
        if page.get("waiting"):
            command("retry", lease=lease, reason="waiting_for_source")
            return None
        games.extend(page["games"])
        after = page["next"]
        if after is None:
            break
    situations = representation == "situations"
    refs = {r["sha256"]: r for r in input_refs(games, situations)}
    if not refs:
        product = {"games": len(games), "observed": 0, "groups": {}}
        if situations:
            product.update(situations={}, uncertain_cycles=0, partial_games=len(games))
        return product

    cache = Cache(s3)
    key = "results/" + fingerprint([representation, games])
    if saved := cache.read(key, 2 << 20):
        LOG.info("Movement rollup %s %s exact hit, %s games, %.3fs",
                 representation, lease, len(games), time.perf_counter() - started)
        return json.loads(saved)
    total = sum(r["size_bytes"] for r in refs.values())
    decoded = sum(r["decoded_size_bytes"] for r in refs.values())
    # The streaming reducer remains available for datasets larger than this /tmp
    # and memory budget. It keeps the existing spill and per-selection limits.
    if total > 180 << 20 or decoded > 320 << 20 or any(
        r["size_bytes"] > 16 << 20 or r["decoded_size_bytes"] > 32 << 20 for r in refs.values()
    ):
        product = large_scope(lease, representation)
        if product is not None:
            cache.write(key, json.dumps(product).encode())
        return product

    cohort = "slayer" if ".slayer-" in job.get("revision", "") else "whole"
    checkpoint_key = f"checkpoints/{job['scope_id']}/{representation}/{cohort}"
    members = {fingerprint(game): game for game in games}
    can_checkpoint = len(members) == len(games) and len(games) >= 16
    previous = read_checkpoint(cache.read(checkpoint_key, 68 << 20), members) if can_checkpoint else None
    if previous:
        known, outputs, checkpoint = previous
        delta = [game for signature, game in members.items() if signature not in known]
        added = {r["sha256"]: r for r in input_refs(delta, situations)}
        try:
            with ThreadPoolExecutor(max_workers=24) as pool:
                blobs = dict(zip(added, pool.map(read_blob, added.values()), strict=True))
                product, _, _ = reduce_native(delta, representation, blobs, pool, publish_bytes,
                                              checkpoint, outputs)
        except subprocess.CalledProcessError:
            LOG.warning("Could not apply %s checkpoint, rebuilding from immutable inputs", representation)
        else:
            cache.write(key, json.dumps(product, separators=(",", ":")).encode())
            LOG.info("Movement rollup %s %s: %d cached games plus %d additions, %d source reads, %.3fs",
                     representation, lease, len(known), len(delta), len(added), time.perf_counter()-started)
            return product

    prefix = f"packs/{job['scope_id']}/{representation}/"
    buckets = {}
    for digest in refs:
        buckets.setdefault(digest[0], []).append(digest)
    with ThreadPoolExecutor(max_workers=24) as pool:
        known = cache.keys(prefix)

        def load(bucket):
            packed = cache.read(prefix + bucket, PACK_LIMIT) if prefix + bucket in known else None
            return unpack(packed, refs)

        blobs = {}
        for owned in pool.map(load, buckets):
            blobs.update(owned)
        missing = [digest for digest in refs if digest not in blobs]
        for digest, blob in zip(missing, pool.map(read_blob, (refs[d] for d in missing)), strict=True):
            blobs[digest] = blob
        loaded = time.perf_counter()
        product, outputs, state = reduce_native(games, representation, blobs, pool, publish_bytes,
                                                 save_checkpoint=can_checkpoint)
        reduced = time.perf_counter()

        def save(bucket):
            members = buckets[bucket]
            if sum(HEADER.size + len(blobs[d]) for d in members) > PACK_LIMIT:
                return
            packed = bytearray()
            for digest in members:
                data = blobs[digest]
                packed.extend(HEADER.pack(bytes.fromhex(digest), len(data)))
                packed.extend(data)
            cache.write(prefix + bucket, bytes(packed))

        # Concurrent builds may replace a pack. Each consumer selects only exact
        # source digests and verifies their decoded bytes, so either pack is safe.
        list(pool.map(save, {d[0] for d in missing}))
        if state:
            header = json.dumps({"games": list(members), "outputs": {r["sha256"]: r for r in outputs}},
                                separators=(",", ":")).encode()
            if len(header) <= 4 << 20:
                cache.write(checkpoint_key, len(header).to_bytes(4, "big") + header + state)
    cache.write(key, json.dumps(product, separators=(",", ":")).encode())
    LOG.info("Movement rollup %s %s: %d games, %d/%d source reads, input %.3fs, reduce/publish %.3fs, total %.3fs",
             representation, lease, len(games), len(missing), len(refs), loaded-started,
             reduced-loaded, time.perf_counter()-started)
    return product
