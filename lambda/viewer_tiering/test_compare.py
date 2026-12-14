import json
import unittest
from contextlib import redirect_stdout
from datetime import datetime, timedelta, timezone
from io import StringIO
from unittest.mock import MagicMock

from compare import GIB, estimate, inventory, traffic


class ComparisonTests(unittest.TestCase):
    start = datetime(2026, 12, 15, tzinfo=timezone.utc)
    end = datetime(2026, 12, 16, tzinfo=timezone.utc)

    def test_inventory_deduplicates_and_skips_midday_backfill_and_dry_runs(self):
        def event(hour, size, dry=False):
            return {
                "timestamp": int(self.start.replace(hour=hour).timestamp() * 1000),
                "message": json.dumps({"viewer_tiering": {
                    "date": self.start.date().isoformat(),
                    "dry_run": dry,
                    "candidate_bytes": size,
                }}),
            }

        logs = MagicMock()
        logs.get_paginator.return_value.paginate.return_value = [
            {"events": [event(0, 100, dry=True), event(12, 100)]},
            {"events": [event(0, 8), event(0, 9)]},
        ]
        self.assertEqual(inventory(logs, self.start, self.end), {self.start.date(): 8})

    def test_only_comparable_days_are_counted(self):
        cw = MagicMock()
        eastern = self.start.astimezone(timezone(timedelta(hours=-5)))
        cw.get_metric_data.return_value = {"MetricDataResults": [
            {"Id": key, "StatusCode": "Complete", "Timestamps": [eastern], "Values": [amount]}
            for key, amount in [("bytesdownloaded", GIB), ("getrequests", 900), ("headrequests", 100)]
        ]}
        metrics = traffic(cw, self.start, self.end)
        days = {self.start.date(): 300 * GIB, self.end.date(): 300 * GIB}
        with redirect_stdout(StringIO()) as out:
            estimate(2, days, metrics)
        self.assertIn("1 of 2", out.getvalue())
        self.assertIn("$0.1900", out.getvalue())
        self.assertIn("$0.0396", out.getvalue())
        self.assertIn("$0.1504", out.getvalue())
        self.assertIn("$0.1600", out.getvalue())

    def test_no_data_is_not_zero(self):
        metrics = {"bytesdownloaded": {}, "getrequests": {}, "headrequests": {}}
        with redirect_stdout(StringIO()) as out:
            estimate(1, {self.start.date(): GIB}, metrics)
        self.assertIn("Insufficient data", out.getvalue())
        self.assertNotIn("$", out.getvalue())


if __name__ == "__main__":
    unittest.main()
