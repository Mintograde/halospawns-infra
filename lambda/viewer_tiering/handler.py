"""Mark full viewer generations for S3 Lifecycle and the day-three cost comparison."""

import json
import os
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import boto3
from botocore.config import Config

UUID = r"[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}"
GENERATION = re.compile(rf"(?:client-views/)?{UUID}/generations/{UUID}/[^/]+\.hsrv")
WORKERS = 16


def classify(obj, prefix, today, min_bytes, transition_days):
    key = obj["Key"]
    if (
        not obj["IsLatest"]
        or obj["StorageClass"] != "STANDARD"
        or obj["Size"] <= min_bytes
        or not key.startswith(prefix)
        or not GENERATION.fullmatch(key[len(prefix):])
    ):
        return None

    # S3 rounds creation time + N days up to the next midnight UTC.
    days = (today - obj["LastModified"].astimezone(timezone.utc).date()).days - 1
    if days >= transition_days:
        return "eligible"
    if days >= 3:
        return "candidate"
    return None


def run(s3, today, *, bucket, prefix, min_bytes, transition_days, tag, dry_run):
    summary = {
        "date": today.isoformat(),
        "dry_run": dry_run,
        "candidate_count": 0,
        "candidate_bytes": 0,
        "eligible_count": 0,
        "eligible_bytes": 0,
        "changed": 0,
    }

    def mark(item):
        obj, stage = item
        version = obj["VersionId"]
        if not version or version == "null":
            raise ValueError("Expected a versioned viewer object")
        target = dict(Bucket=bucket, Key=obj["Key"], VersionId=version)
        tags = s3.get_object_tagging(**target)["TagSet"]
        existing = {pair["Key"]: pair["Value"] for pair in tags}
        if existing.get(tag) == stage:
            return 0
        existing[tag] = stage
        if not dry_run:
            s3.put_object_tagging(
                **target,
                Tagging={"TagSet": [{"Key": k, "Value": v} for k, v in existing.items()]},
            )
        return 1

    # One page at a time. Missed runs catch up automatically and transitioned
    # objects need no more tag requests. No replay bodies are read or rewritten.
    pages = s3.get_paginator("list_object_versions").paginate(Bucket=bucket, Prefix=prefix)
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for page in pages:
            work = []
            for obj in page.get("Versions", []):
                stage = classify(obj, prefix, today, min_bytes, transition_days)
                if stage:
                    summary[stage + "_count"] += 1
                    summary[stage + "_bytes"] += obj["Size"]
                    work.append((obj, stage))
            summary["changed"] += sum(pool.map(mark, work))

    print(json.dumps({"viewer_tiering": summary}))
    return summary


def handler(event, context):
    return run(
        boto3.client("s3", config=Config(max_pool_connections=WORKERS, retries={"mode": "standard"})),
        datetime.now(timezone.utc).date(),
        bucket=os.environ["BUCKET"],
        prefix=os.environ["VIEWER_PREFIX"],
        min_bytes=int(os.environ["MIN_BYTES"]),
        transition_days=int(os.environ["TRANSITION_DAYS"]),
        tag=os.environ["TIER_TAG"],
        dry_run=event.get("dry_run", False),
    )
