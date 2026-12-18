"""Check dev clip thumbnail coverage, or refresh stale cards through the clips worker."""
import argparse
import json
import os
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor, wait
from datetime import UTC, datetime
from pathlib import Path

WORKER = "halospawns-dev-replay-clips:live"


def invoke(**options):
    event = json.dumps({"thumbnails_only": True, **options})
    with tempfile.TemporaryDirectory() as directory:
        output = Path(directory) / "response.json"
        # A timed-out dispatch may still be rendering. Leave retries to the
        # persisted leases and a fresh progress check, never a blind CLI retry.
        metadata = json.loads(subprocess.check_output([
            "aws", "lambda", "invoke", "--profile", "halospawns-dev", "--region", "us-east-1",
            "--function-name", WORKER, "--cli-read-timeout", "270", "--cli-binary-format",
            "raw-in-base64-out", "--payload", event, "--output", "json", "--no-cli-pager", str(output),
        ], env={**os.environ, "AWS_MAX_ATTEMPTS": "1"}))
        result = json.loads(output.read_bytes())
        if metadata.get("FunctionError"):
            raise RuntimeError(f"Dev clip worker failed ({result.get('errorType')}). Check its logs.")
        return result


def log(**fields):
    print(json.dumps({"at": datetime.now(UTC).isoformat(), **fields}), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Render pending cards and wait for coverage")
    parser.add_argument("--concurrency", type=int, default=32, metavar="1..32")
    args = parser.parse_args()
    if not 1 <= args.concurrency <= 32:
        parser.error("concurrency must be between 1 and 32")
    state = invoke(status=True)
    log(**state)
    if not args.apply or state["current"] == state["published"]:
        return

    revision = state["render_revision"]
    start = last_progress = time.monotonic()
    completed = state["current"]
    log(start_revision=revision, concurrency=args.concurrency)

    def progress():
        nonlocal last_progress, completed
        result = invoke(status=True)
        now = time.monotonic()
        log(elapsed_seconds=round(now - start, 2), **result)
        if result["render_revision"] != revision:
            raise RuntimeError("Target revision changed during refresh")
        if result["current"] > completed:
            last_progress, completed = now, result["current"]
        elif now - last_progress > 900:
            raise RuntimeError("No progress for 15 minutes. Inspect worker logs before resuming.")
        return result

    with ThreadPoolExecutor(max_workers=1) as pool:
        while state["current"] < state["published"]:
            if state["claimable"] and state["batches"] < args.concurrency:
                request = pool.submit(invoke, backfill=True, concurrency=args.concurrency)
                while not wait([request], timeout=25).done:
                    state = progress()
                stats = request.result()
                log(worker=stats)
                if not stats["batches"]:
                    time.sleep(3)
            elif state["leased"] or state["deferred"]:
                time.sleep(max(1, min(25, state["next_retry_seconds"] or 1)))
            else:
                raise RuntimeError("Remaining clips have no published GLB")
            state = progress()
    log(completed_revision=revision, elapsed_seconds=round(time.monotonic()-start, 2))


if __name__ == "__main__":
    main()
