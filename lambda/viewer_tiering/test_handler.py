import unittest
from datetime import date, datetime, timedelta, timezone
from unittest.mock import MagicMock

from handler import classify, run

PREFIX = "replays/derived/viewer/"
PATH = ("cf43f17f-181d-40ad-8759-b1d521868fbf/generations/"
        "0e1e5f9a-4fbc-4fb8-b38b-ce70932b3eb7/viewer.v2.hsrv")
TAG = "halospawns-viewer-tier"
MIB = 1024 * 1024
TODAY = date(2026, 12, 14)


def viewer(day=6, **overrides):
    return dict({
        "Key": PREFIX + PATH,
        "IsLatest": True,
        "StorageClass": "STANDARD",
        "Size": MIB + 1,
        "VersionId": "fixed-version",
        "LastModified": datetime(2026, 12, day, 23, 59, 59, tzinfo=timezone.utc),
    }, **overrides)


def stage(obj, days=7):
    return classify(obj, PREFIX, TODAY, MIB, days)


class SelectionTests(unittest.TestCase):
    def test_lifecycle_midnight_boundaries(self):
        self.assertEqual(stage(viewer(6)), "eligible")
        self.assertEqual(stage(viewer(7)), "candidate")
        self.assertEqual(stage(viewer(10)), "candidate")
        self.assertIsNone(stage(viewer(11)))
        self.assertEqual(stage(viewer(10), days=3), "eligible")
        self.assertIsNone(stage(viewer(11), days=3))
        east = timezone(timedelta(hours=1))
        self.assertEqual(stage(viewer(LastModified=viewer(6)["LastModified"].astimezone(east))), "eligible")

    def test_full_generation_paths_only(self):
        self.assertEqual(stage(viewer(Key=PREFIX + "client-views/" + PATH)), "eligible")
        for key in [
            PREFIX + "clips/v1/" + PATH,
            PREFIX + "clips/v1/clip.hsrv",
            PREFIX + PATH + ".json",
            PREFIX + PATH.replace("hsrv", "h1diag"),
            PREFIX + PATH.replace("viewer.v2", "nested/viewer.v2"),
            PREFIX + PATH.replace("cf43f17f", "bad-id"),
            "films/unprocessed/" + PATH,
        ]:
            with self.subTest(key=key):
                self.assertIsNone(stage(viewer(Key=key)))

    def test_only_large_current_standard_objects(self):
        self.assertIsNone(stage(viewer(Size=MIB)))
        self.assertIsNone(stage(viewer(IsLatest=False)))
        self.assertIsNone(stage(viewer(StorageClass="GLACIER_IR")))
        self.assertIsNone(stage(viewer(StorageClass="INTELLIGENT_TIERING")))


class TaggingTests(unittest.TestCase):
    def setUp(self):
        self.s3 = MagicMock()
        self.paginator = self.s3.get_paginator.return_value
        self.paginator.paginate.return_value = [{}, {"Versions": [viewer(), viewer(13)]}]
        self.other = {"Key": "other", "Value": "keep"}
        self.s3.get_object_tagging.return_value = {
            "TagSet": [self.other, {"Key": TAG, "Value": "candidate"}]
        }

    def scan(self, dry_run=False):
        return run(self.s3, TODAY, bucket="bucket", prefix=PREFIX, min_bytes=MIB,
                   transition_days=7, tag=TAG, dry_run=dry_run)

    def test_version_pinned_promotion_preserves_tags(self):
        result = self.scan()
        self.s3.get_paginator.assert_called_once_with("list_object_versions")
        self.paginator.paginate.assert_called_once_with(Bucket="bucket", Prefix=PREFIX)
        target = dict(Bucket="bucket", Key=PREFIX + PATH, VersionId="fixed-version")
        self.s3.get_object_tagging.assert_called_once_with(**target)
        self.s3.put_object_tagging.assert_called_once_with(
            **target, Tagging={"TagSet": [self.other, {"Key": TAG, "Value": "eligible"}]}
        )
        self.assertEqual(result["eligible_bytes"], MIB + 1)
        self.assertEqual(result["changed"], 1)

    def test_candidate_creation_and_idempotency(self):
        self.paginator.paginate.return_value = [{"Versions": [viewer(9)]}]
        result = self.scan()
        self.s3.put_object_tagging.assert_not_called()
        self.assertEqual(result["changed"], 0)
        self.assertEqual(result["candidate_count"], 1)
        self.assertEqual(result["candidate_bytes"], MIB + 1)
        self.s3.get_object_tagging.return_value = {"TagSet": []}
        self.assertEqual(self.scan()["changed"], 1)
        self.assertEqual(self.s3.put_object_tagging.call_args.kwargs["Tagging"],
                         {"TagSet": [{"Key": TAG, "Value": "candidate"}]})

    def test_dry_run_and_missing_version_never_write(self):
        self.assertEqual(self.scan(dry_run=True)["changed"], 1)
        self.paginator.paginate.return_value = [{"Versions": [viewer(VersionId="null")]}]
        with self.assertRaises(ValueError):
            self.scan()
        self.s3.put_object_tagging.assert_not_called()


if __name__ == "__main__":
    unittest.main()
