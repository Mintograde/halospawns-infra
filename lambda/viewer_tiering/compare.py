"""Estimate the marginal cost of changing dev viewer transitions from seven days to three."""

import argparse
import json
from datetime import datetime, timedelta, timezone

import boto3

BUCKET = "uploads-dev-283279960672"
FILTER = "replay-viewer-days-3-to-7"
LOG_GROUP = "/aws/lambda/halospawns-dev-viewer-tiering"
GIB = 1024 ** 3


def inventory(logs, start, end):
    # Each item represents a full UTC day's population. Ignore dry runs, late
    # backfills and duplicate invocations, which must not multiply storage days.
    pages = logs.get_paginator("filter_log_events").paginate(
        logGroupName=LOG_GROUP, startTime=int(start.timestamp() * 1000),
        endTime=int(end.timestamp() * 1000) - 1, filterPattern='{ $.viewer_tiering.dry_run IS FALSE }',
    )
    days = {}
    for page in pages:
        for event in page["events"]:
            t = datetime.fromtimestamp(event["timestamp"] / 1000, timezone.utc)
            if t.hour == 0 and t.minute < 30:
                summary = json.loads(event["message"])["viewer_tiering"]
                if not summary["dry_run"] and summary["date"] == t.date().isoformat():
                    days.setdefault(t.date(), summary["candidate_bytes"])
    return days


def traffic(cw, start, end):
    queries = [
        {
            "Id": name.lower(),
            "MetricStat": {
                "Metric": {
                    "Namespace": "AWS/S3",
                    "MetricName": name,
                    "Dimensions": [{"Name": "BucketName", "Value": BUCKET},
                                   {"Name": "FilterId", "Value": FILTER}],
                },
                "Period": 86400, "Stat": "Sum",
            },
        }
        for name in ["BytesDownloaded", "GetRequests", "HeadRequests"]
    ]
    result = cw.get_metric_data(MetricDataQueries=queries, StartTime=start, EndTime=end)
    if result.get("NextToken") or any(r["StatusCode"] != "Complete" for r in result["MetricDataResults"]):
        raise RuntimeError("Incomplete CloudWatch response")
    # Boto may return the UTC bucket boundary in the machine's local timezone.
    return {
        r["Id"]: {t.astimezone(timezone.utc).date(): v for t, v in zip(r["Timestamps"], r["Values"])}
        for r in result["MetricDataResults"]
    }


def estimate(days, sizes, metrics):
    comparable = sorted(sizes.keys() & metrics["bytesdownloaded"].keys() & metrics["getrequests"].keys())
    print(f"Matched inventory and read data for {len(comparable)} of {days} complete UTC days")
    if not comparable:
        print("Insufficient data. Wait for a complete UTC day with reported reads.")
        return
    gib_days = sum(sizes[d] for d in comparable) / GIB
    downloaded = sum(metrics["bytesdownloaded"][d] for d in comparable) / GIB
    gets = sum(metrics["getrequests"][d] for d in comparable)
    heads = sum(metrics["headrequests"].get(d, 0) for d in comparable)
    storage = gib_days * (0.023 - 0.004) / 30
    retrieval = downloaded * 0.03
    requests = (gets + heads) * (0.01 - 0.0004) / 1000
    print(f"{gib_days:.2f} GiB-days, {downloaded:.3f} GiB downloaded, {gets:.0f} GETs, {heads:.0f} reported HEADs")
    print(f"Storage saved ${storage:.4f}, extra retrieval and requests ${retrieval + requests:.4f}")
    print(f"Estimated savings with a three-day policy over the measured days ${storage - retrieval - requests:.4f}")
    # Metadata requests by the comparison job can also appear in S3 metrics.
    print(f"Excluding request fees, storage less retrieval alone saves ${storage - retrieval:.4f}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=14, help="Completed UTC days to inspect (1 to 30)")
    args = parser.parse_args()
    if not 1 <= args.days <= 30:
        parser.error("--days must be between 1 and 30")
    end = (datetime.now(timezone.utc) - timedelta(minutes=30)).replace(hour=0, minute=0, second=0, microsecond=0)
    start = end - timedelta(days=args.days)
    session = boto3.Session(profile_name="halospawns-dev", region_name="us-east-1")
    print(f"{FILTER} from {start.date()} through {(end - timedelta(days=1)).date()} UTC")
    estimate(args.days, inventory(session.client("logs"), start, end),
             traffic(session.client("cloudwatch"), start, end))


if __name__ == "__main__":
    main()
