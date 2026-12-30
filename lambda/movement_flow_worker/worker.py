"""Generate immutable player movement fields from selected replay worlds."""
import gzip
import score_timeline
import hashlib
import io
import json
import logging
import marshal
import os
import re
import struct
import subprocess
import tempfile
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from itertools import batched
from pathlib import Path
from types import SimpleNamespace
from uuid import UUID

import boto3
from botocore.exceptions import ClientError
from botocore.config import Config

from heatmap_worker import _api_request
import movement_paths
import movement_rollup
from movement_cache import Cache, fingerprint
import situation_windows
import tactics

S3 = boto3.client("s3", config=Config(max_pool_connections=32))
PREFIX = "heatmaps/precomputed/v1/movement/views/"
SCHEMA = "halospawns.movementField.v1"
MAX_ROWS = 160_000
MAX_RESIDENT_GROUP_ENTRIES = 650_000
MAX_DECODED = 32 << 20
MAX_STORED = 16 << 20
MAX_SOURCE = 512 << 20
MAX_LARGE_MATCH = 1024 << 20
HASH = re.compile(r"[0-9a-f]{64}")
LOG = logging.getLogger(__name__)
LOG.setLevel(logging.INFO)


def command(operation, **payload):
    settings = SimpleNamespace(
        app_api_base_url=os.environ["APP_API_BASE_URL"].rstrip("/"),
        trusted_client_name="heatmap-processing",
        trusted_client_parameter_name=os.environ["APP_API_TRUSTED_CLIENT_HMAC_PARAMETER_NAME"],
        request_timeout_seconds=25,
    )
    return _api_request(settings, "POST", "/v1/ingest/movement-flow",
                        payload={"operation": operation, **payload})


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(test, reason):
    if not test:
        raise ValueError(reason)


def product_key(digest):
    require(isinstance(digest, str) and HASH.fullmatch(digest), "invalid field hash")
    return f"{PREFIX}{digest}.json"


def publish(rows, schema=SCHEMA):
    require(0 < len(rows) <= MAX_ROWS, "field row limit")
    raw = json.dumps({"schema": schema, "rows": rows}, separators=(",", ":")).encode()
    return publish_bytes(raw, len(rows))


def publish_bytes(raw, rows):
    require(0 < rows <= MAX_ROWS, "field row limit")
    require(len(raw) <= MAX_DECODED, "field exceeds delivery limit")
    digest = sha(raw)
    location = {"Bucket": os.environ["UPLOADS_BUCKET_NAME"], "Key": product_key(digest)}
    ref = {"sha256": digest, "rows": rows, "decoded_size_bytes": len(raw)}
    # Overlapping cohorts share many immutable layers. Avoid compressing and
    # uploading the entire layer to S3 simply to receive a precondition failure.
    if len(raw) >= 32 << 10:
        try:
            stored = S3.head_object(**location)
        except ClientError as exc:
            if exc.response["ResponseMetadata"]["HTTPStatusCode"] not in (403, 404):
                raise
        else:
            size = stored["ContentLength"]
            require(0 < size <= MAX_STORED and stored.get("ContentEncoding") == "gzip",
                    "stored movement object metadata")
            return {**ref, "size_bytes": size}
    data = gzip.compress(raw, compresslevel=5, mtime=0)
    require(len(data) <= MAX_STORED, "compressed field exceeds limit")
    try:
        S3.put_object(**location, Body=data,
                      ContentType="application/json", ContentEncoding="gzip",
                      CacheControl="public,max-age=31536000,immutable", IfNoneMatch="*")
    except ClientError as exc:
        if exc.response["ResponseMetadata"]["HTTPStatusCode"] != 412:
            raise
    return {**ref, "size_bytes": len(data)}


def read_field(ref, schema=SCHEMA):
    response = S3.get_object(Bucket=os.environ["UPLOADS_BUCKET_NAME"], Key=product_key(ref["sha256"]))
    with response["Body"] as stream:
        require(response["ContentLength"] == ref["size_bytes"] <= MAX_STORED, "stored field size")
        with gzip.GzipFile(fileobj=stream) as zipped:
            raw = zipped.read(MAX_DECODED + 1)
    require(len(raw) == ref["decoded_size_bytes"] <= MAX_DECODED and sha(raw) == ref["sha256"],
            "field integrity")
    doc = json.loads(raw)
    require(doc["schema"] == schema and len(doc["rows"]) == ref["rows"] <= MAX_ROWS, "field rows")
    return doc["rows"]


def read_blob(ref):
    obj = S3.get_object(Bucket=os.environ["UPLOADS_BUCKET_NAME"], Key=product_key(ref["sha256"]))
    with obj["Body"] as stream:
        require(obj["ContentLength"] == ref["size_bytes"] <= MAX_STORED, "stored field size")
        data = stream.read()
    require(len(data) == ref["size_bytes"], "truncated field")
    return data


def read_source(options, offset, length, sink=None):
    response = S3.get_object(**options, Range=f"bytes={offset}-{offset+length-1}")
    with response["Body"] as stream:
        require(response["ContentLength"] == length, "short source range")
        if sink is None:
            return stream.read()
        digest = hashlib.sha256()
        total = 0
        while block := stream.read(1 << 20):
            sink.write(block)
            digest.update(block)
            total += len(block)
        require(total == length, "truncated source")
        return digest.hexdigest()


def host_range(options, source, revision):
    size = source["size_bytes"]
    head = read_source(options, 0, 64)
    if not head.startswith(b"H1MV"):
        require(size <= MAX_SOURCE, "world size")
        return 0, size, revision
    version, header_size, index_size, physical_size = struct.unpack_from("<4I", head, 8)
    require(1 <= version <= 13 and head[:8] == f"H1MV{version:04d}".encode() and header_size == 64
            and physical_size == size <= (MAX_LARGE_MATCH if version == 13 else MAX_SOURCE)
            and 0 < index_size <= min(8 << 20, size-64), "match header")
    index = read_source(options, 64, index_size)
    digest = sha(index)
    require(digest == head[32:64].hex() and digest == source["manifest_sha256"], "match index hash")
    manifest = json.loads(index)
    require(manifest["authoritative_track"] == "host", "authoritative track")
    if version == 13:
        require(manifest["schema"] == "halospawns.h1MatchReplay.v13"
                and manifest["sourceContract"]["profile_revision"] == 20, "large match contract")
    host = next(t for t in manifest["tracks"] if t["id"] == "host")
    require(host["role"] == "host" and host["verification"]["hash_mismatches"] == 0
            and host["verification"]["seed_mismatches"] == 0, "host verification")
    world = next(e for e in manifest["entries"] if e["id"] == host["world"] and e["kind"] == "world")
    length = world["size_bytes"]
    if version >= 3:
        block, = world["storage"]["blocks"]
        require(block["codec"] == "identity" and block["logical_offset"] == 0
                and block["size_bytes"] == block["decoded_size_bytes"] == length, "host storage")
        offset = block["offset"]
    else:
        offset = world["offset"]
    offset += 64 + index_size
    require(0 < length <= min(MAX_SOURCE, size-offset) and offset >= 64+index_size, "host range")
    return offset, length, world["sha256"]


def game_product(job, directory):
    fmt = job.get("representation", "field")
    return game_products(job, directory, [fmt])[fmt]


def game_products(job, directory, formats):
    source = job["source"]
    bucket = os.environ["UPLOADS_BUCKET_NAME"]
    viewer = source["format"] == "viewer"
    prefix = os.environ["VIEWER_PREFIX" if viewer else "RECORDING_PREFIX"].rstrip("/") + "/"
    require(source["bucket"] == bucket and source["key"].startswith(prefix)
            and 0 < source["size_bytes"] <= (MAX_LARGE_MATCH if viewer else MAX_SOURCE), "source outside configured input")
    options = {"Bucket": bucket, "Key": source["key"]}
    if source["version"]:
        options["VersionId"] = source["version"]
    source_revision = (job["revision"].removesuffix(".paths1").removesuffix(".situations1")
                       .removesuffix(".score1").removesuffix(".tactics1").removesuffix(".tactics2")
                       .removesuffix(".tactics3").removesuffix(".tactics4").removesuffix(".tactics5"))
    source_hash, _, recipe = source_revision.partition(".")
    require(HASH.fullmatch(source_hash), "invalid source hash")
    playback = source["playback"] or {"tick_rate": 30, "source_tick_rate": 30}
    rate, source_rate = playback["tick_rate"], playback["source_tick_rate"]
    require(rate in (30, 120) and source_rate in (30, 120) and source_rate % rate == 0, "clock")
    stride = source_rate // rate
    start = (int(source["start"] or 0) + stride-1) // stride
    end = (int(source["end"]) + stride-1) // stride if source["end"] is not None else 540001
    products = {}
    if "tactics" in formats:
        if not job.get("tactical"):
            products["tactics"] = tactics.game_product({}, None, stride, False, publish)
            formats = [fmt for fmt in formats if fmt != "tactics"]
            if not formats:
                return products
        else:
            require(source_rate == job["tactical"]["rate"], "tactical clock")
    clock = [source["format"], recipe, rate, stride, start, end, source["tick_count"] or 0]
    pinned_map = job.get("map_source") or {}
    evidence = [pinned_map.get("sha256"), pinned_map.get("size_bytes"), job.get("item_period"),
                job.get("births")]
    cache = Cache(S3)
    def cache_clock(fmt):
        # A standalone tactical revision already includes the native document hash.
        # Only its companion needs to add that pin to the ordinary replay recipe.
        if fmt == "tactics" and job.get("tactical_native_sha256"):
            pinned = ".".join(filter(None, (recipe, job["tactical_native_sha256"])))
            return [clock[0], pinned, *clock[2:]]
        return clock

    def inputs(fmt, *, native=False):
        if fmt == "tactics":
            # The new first-pickup join uses the existing ground intervals.
            # Reuse the verified host observations, never the older item layer.
            return [tactics.SCHEMA, "tactics4" if native else "tactics5", evidence, job["tactical"]]
        return job["score_evidence"] if fmt == "score" else evidence if fmt == "situations" else None
    exact = {fmt: "games/products/" + fingerprint([fmt, source_hash, source["size_bytes"],
             source["manifest_sha256"], cache_clock(fmt), inputs(fmt)])
             for fmt in formats}
    started = time.perf_counter()
    with ThreadPoolExecutor(max_workers=8) as pool:
        for fmt, cached in zip(formats, pool.map(lambda k: cache.read(k, 2 << 20), exact.values()), strict=True):
            if cached:
                products[fmt] = json.loads(cached)
        pending = [fmt for fmt in formats if fmt not in products]
        if not pending:
            LOG.info("Movement game %s exact hits %s, %.3fs", source_hash, formats, time.perf_counter()-started)
            return products
        offset, size, host_hash = host_range(options, source, source_hash) if viewer else (
            0, source["size_bytes"], source_hash)
        # Reservoir priorities depend on the container hash. Reuse only the
        # unseeded native visits when a reparse changes the surrounding match.
        native_keys = {fmt: "games/host/" + fingerprint([fmt, host_hash, size, cache_clock(fmt),
                       inputs(fmt, native=True)]) for fmt in pending}
        documents = {}
        missing = []
        for fmt, data in zip(pending, pool.map(lambda k: cache.read(k, 16 << 20), native_keys.values()), strict=True):
            if data is None:
                missing.append(fmt)
            elif fmt in ("field", "score"):
                products[fmt] = json.loads(data)
            else:
                with gzip.GzipFile(fileobj=io.BytesIO(data)) as compressed:
                    documents[fmt] = compressed.read((64 << 20) + 1)
        root = Path(directory)
        if missing:
            path = root / "source"
            with path.open("wb") as output:
                require(read_source(options, offset, size, output) == host_hash, "source hash mismatch")
            for fmt in missing:
                if fmt == "tactics":
                    config = situation_windows.map_config(job, stride, cache, tactical=True)
                    (root / fmt).write_text(json.dumps({
                        "ticks": tactics.evidence_ticks(job["tactical"], stride),
                        "pads": config["pads"],
                    }))
                elif fmt == "situations":
                    (root / "situation-inputs.json").write_text(json.dumps(
                        situation_windows.map_config(job, stride, cache)), encoding="utf8")
                elif fmt == "score":
                    (root / fmt).write_text(json.dumps(score_timeline.score_config(job["score_evidence"])))
                else:
                    (root / fmt).touch()
            subprocess.run([str(Path(__file__).with_name("movement_field")), source["format"], str(path),
                            str(rate), str(start), str(end), str(clock[-1]), "--products", str(root)],
                           check=True, timeout=240)
            for fmt in missing:
                output = root / (fmt + ".json")
                require(output.stat().st_size <= 64 << 20, "game field output limit")
                documents[fmt] = output.read_bytes()
        writes = {}
        for fmt, raw in documents.items():
            require(len(raw) <= 64 << 20, "game field output limit")
            slots = json.loads(raw)
            if fmt == "tactics":
                products[fmt] = tactics.game_product(slots, job["tactical"], stride,
                                                    bool(pinned_map), publish)
            elif fmt == "score":
                products[fmt] = score_timeline.score_product(slots, job["score_evidence"])
            elif fmt == "situations":
                products[fmt] = situation_windows.game_product(slots, source_hash, publish)
            else:
                paths = fmt == "paths"
                def slot_field(item):
                    slot, rows = item
                    if paths:
                        return slot, publish(movement_paths.slot_rows(rows, f"{source_hash}/{slot}"),
                                             movement_paths.SCHEMA)
                    return slot, publish(rows)
                groups = dict(pool.map(slot_field, ((s, r) for s, r in slots.items() if r)))
                products[fmt] = {"games": 1, "observed": int(bool(groups)), "groups": groups}
            if fmt in missing:
                saved = (json.dumps(products[fmt]).encode() if fmt in ("field", "score")
                         else gzip.compress(raw, compresslevel=1, mtime=0))
                if len(saved) <= 16 << 20:
                    writes[native_keys[fmt]] = saved
        for fmt in pending:
            writes[exact[fmt]] = json.dumps(products[fmt]).encode()
        list(pool.map(lambda item: cache.write(*item), writes.items()))
    LOG.info("Movement game %s formats %s, decoded %s in one source pass, %.3fs",
             source_hash, formats, missing, time.perf_counter()-started)
    return products


def merge(group, rows):
    for row in rows:
        require(len(row) == 12, "invalid movement row")
        key = tuple(row[:4])
        values = group.get(key)
        if values is None:
            require(len(group) < MAX_ROWS, "aggregate field limit")
            group[key] = row[4:]
        else:
            for index, number in enumerate(row[4:]):
                values[index] += number
            require(values[0] <= (1 << 53) // 4096, "movement accumulation overflow")


def spill_groups(groups, files, resources, paths):
    # Only this invocation writes these temporary files. Keep exact cells and
    # witnessed paths until all games have contributed to the final compaction.
    for name, cells in groups.items():
        if not cells:
            continue
        if name not in files:
            files[name] = resources.enter_context(tempfile.TemporaryFile())
        rows = cells.values() if paths else (list(k) + v for k, v in cells.items())
        for block in batched(rows, 1024):
            marshal.dump(block, files[name], 2)
        cells.clear()


def spilled_rows(file):
    end = file.tell()
    file.seek(0)
    while file.tell() < end:
        yield from marshal.load(file)


def scope_product(lease, representation="field"):
    groups = defaultdict(dict)
    paths = representation == "paths"
    add = movement_paths.merge if paths else merge
    def read(ref):
        return read_field(ref, movement_paths.SCHEMA) if paths else read_field(ref)
    selected = observed = 0
    after = None
    files = {}
    with ExitStack() as resources:
        pool = resources.enter_context(ThreadPoolExecutor(max_workers=4))
        while True:
            page = command("inputs", lease=lease, after=after, representation=representation)
            if page.get("superseded"):
                return None
            if page.get("waiting"):
                command("retry", lease=lease, reason="waiting_for_source")
                return None
            for game in page["games"]:
                selected += 1
                slots = [(team, ref) for team, ref in game["slots"] if ref]
                observed += bool(slots)
                for (team, _), rows in zip(slots, pool.map(read, (r for _, r in slots)), strict=True):
                    add(groups["all"], rows)
                    if team is not None and team >= 0:
                        add(groups[f"team:{team}"], rows)
                        if game["winner"] is not None:
                            add(groups["winning" if game["winner"] == team else "losing"], rows)
                if sum(map(len, groups.values())) > MAX_RESIDENT_GROUP_ENTRIES:
                    spill_groups(groups, files, resources, paths)
            after = page["next"]
            if after is None:
                break
        if files:
            spill_groups(groups, files, resources, paths)
        result = {}
        for group, cells in groups.items():
            if group in files:
                add(cells, spilled_rows(files[group]))
                files[group].close()
            if cells:
                result[group] = (publish(movement_paths.compact(cells), movement_paths.SCHEMA)
                                 if paths else publish([list(k)+v for k,v in sorted(cells.items())]))
            cells.clear()
    return {"games": selected, "observed": observed, "groups": result}


def streaming_scope(lease, representation):
    if representation == "situations":
        return situation_windows.scope_product(lease, command, read_field, publish)
    return scope_product(lease, representation)


def process_job(job):
    count = 0
    fmt = job.get("representation", "field")
    leases = {fmt: job["lease"], **{c["representation"]: c["lease"] for c in job.get("companions", [])}}
    try:
        if job["kind"] == "scope" and fmt == "tactics":
            products = {fmt: tactics.scope_product(job["lease"], command, read_field, publish)}
        elif job["kind"] == "scope" and job.get("scope_id"):
            products = {fmt: movement_rollup.cached_scope(job, command, S3, read_blob,
                                                          publish_bytes, streaming_scope)}
        elif job["kind"] == "scope":
            products = {fmt: streaming_scope(job["lease"], fmt)}
        else:
            with tempfile.TemporaryDirectory() as directory:
                try:
                    products = game_products(job, directory, list(leases))
                except Exception:
                    if len(leases) == 1:
                        raise
                    # An invalid situation input must not hold up the ordinary trails.
                    LOG.exception("Retrying grouped game formats independently")
                    products = {}
                    for name in leases:
                        try:
                            with tempfile.TemporaryDirectory() as single:
                                products[name] = game_products(job, single, [name])[name]
                        except Exception:
                            LOG.exception("Movement game format %s failed", name)
        # Make the Spawns tab ready before the remaining publication callbacks.
        for name in sorted(products, key=lambda name: name != "tactics"):
            product = products[name]
            if product is not None:
                command("complete", lease=leases[name], product=product,
                        **({"representation": name} if name in ("situations", "score", "tactics") else {}))
            del leases[name]
            count += 1
        if leases:
            raise ValueError("some movement game formats failed")
    except Exception:
        for lease in leases.values():
            command("retry", lease=lease, reason="build_failed")
        LOG.exception("Movement build failed for lease %s", job["lease"])
        raise
    return count


def queued_game(records):
    # Batch size one lets Lambda retry the entire message on any error. Never
    # fall through to catalog discovery for an invalid or duplicate delivery.
    require(len(records) == 1 and records[0].get("eventSource") == "aws:sqs",
            "expected one movement game notification")
    message = json.loads(records[0]["body"])
    require(isinstance(message, dict) and set(message) == {"schema", "game_id"}
            and message["schema"] == "halospawns.movementGame.v1", "movement game schema")
    game_id = str(UUID(message["game_id"]))
    start = time.perf_counter()
    job = command("claim_game", game_id=game_id)["job"]
    if job is None:
        LOG.info("Queued movement game %s has no due builds", game_id)
        return {"processed": 0}
    require(job["kind"] == "game" and job["game_id"] == game_id, "wrong queued game")
    count = process_job(job)
    LOG.info("Queued movement game %s completed %d formats in %.3fs",
             game_id, count, time.perf_counter() - start)
    return {"processed": count}


def handler(event, context):
    if "Records" in event:
        return queued_game(event["Records"])
    count = 0
    restricted = "score" if event.get("score_only") else "situations" if event.get("situations_only") else None
    if event.get("tactics_only"):
        restricted = "tactics"
    target = {key: event[key] for key in ("game_id", "map_id") if event.get(key)}
    # A game can finish several independently leased formats in one decode.
    # Rotate and budget by claims so larger groups do not skip a turn or stall a batch.
    for index in range(16):
        if context.get_remaining_time_in_millis() <= 270000:
            break
        if restricted:
            job = command("claim", representation=restricted, **target)["job"]
        else:
            preferred = ("paths", "field", "situations")[index % 3]
            job = command("claim_any", representation=preferred, include_situations=True,
                          group_game_formats=True, include_score=True, include_tactics=True)["job"]
        if not job:
            break
        count += process_job(job)
    return {"processed": count}
