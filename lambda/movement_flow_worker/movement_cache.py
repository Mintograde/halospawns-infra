"""Disposable private movement cache. Public objects remain content addressed and immutable."""
import hashlib
import json
import logging
import os
from botocore.exceptions import BotoCoreError, ClientError

PREFIX = "worker-cache/movement/v1/"
LOG = logging.getLogger("worker")


def fingerprint(value):
    return hashlib.sha256(json.dumps(value, separators=(",", ":"), sort_keys=True).encode()).hexdigest()


class Cache:
    def __init__(self, s3):
        self.s3 = s3
        self.bucket = os.environ["UPLOADS_BUCKET_NAME"]

    def keys(self, prefix):
        try:
            response = self.s3.list_objects_v2(Bucket=self.bucket, Prefix=PREFIX + prefix)
        except (ClientError, BotoCoreError) as exc:
            LOG.warning("Movement cache listing unavailable: %s", type(exc).__name__)
            return set()
        return {obj["Key"].removeprefix(PREFIX) for obj in response.get("Contents", [])}

    def read(self, key, limit):
        try:
            obj = self.s3.get_object(Bucket=self.bucket, Key=PREFIX + key)
        except ClientError as exc:
            status = exc.response["ResponseMetadata"]["HTTPStatusCode"]
            # S3 can return 403 for a missing key when ListBucket is prefix-scoped.
            if status in (403, 404):
                return None
            LOG.warning("Movement cache read returned HTTP %d", status)
            return None
        except BotoCoreError as exc:
            LOG.warning("Movement cache read unavailable: %s", type(exc).__name__)
            return None
        try:
            with obj["Body"] as body:
                if not 0 < obj["ContentLength"] <= limit:
                    return None
                data = body.read()
        except (BotoCoreError, OSError):
            return None
        if (len(data) != obj["ContentLength"]
                or hashlib.sha256(data).hexdigest() != obj["Metadata"].get("sha256")):
            return None
        return data

    def write(self, key, data):
        try:
            self.s3.put_object(Bucket=self.bucket, Key=PREFIX + key, Body=data,
                               Metadata={"sha256": hashlib.sha256(data).hexdigest()},
                               ContentType="application/octet-stream", CacheControl="private,no-store")
        except (BotoCoreError, ClientError) as exc:
            LOG.warning("Could not save optional movement cache entry: %s", type(exc).__name__)
