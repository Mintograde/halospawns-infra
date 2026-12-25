"""A queue notification can only claim the selected recording of one game."""
import json
import unittest
from unittest.mock import call, patch
from uuid import uuid4

import worker


class GameQueueTests(unittest.TestCase):
    def setUp(self):
        self.game = str(uuid4())
        body = {"schema": "halospawns.movementGame.v1", "game_id": self.game}
        self.record = {"eventSource": "aws:sqs", "body": json.dumps(body)}
        self.event = {"Records": [self.record]}
        self.job = {"kind": "game", "game_id": self.game, "lease": "field",
                    "companions": [{"representation": "tactics", "lease": "spawns"}]}

    def test_only_one_claim_and_spawns_first(self):
        with patch.object(worker, "command", side_effect=[{"job": self.job}, {}, {}]) as api, \
                patch.object(worker, "game_products", return_value={"field": {}, "tactics": {}}):
            self.assertEqual(worker.handler(self.event, None), {"processed": 2})
        self.assertEqual(api.call_args_list, [
            call("claim_game", game_id=self.game),
            call("complete", representation="tactics", lease="spawns", product={}),
            call("complete", lease="field", product={}),
        ])

    def test_duplicate_does_not_trigger_global_discovery(self):
        with patch.object(worker, "command", return_value={"job": None}) as api:
            self.assertEqual(worker.handler(self.event, None), {"processed": 0})
        api.assert_called_once_with("claim_game", game_id=self.game)

    def test_delivery_failure_retries_only_incomplete_formats(self):
        with patch.object(worker, "command", side_effect=[
                {"job": self.job}, {}, TimeoutError(), {}]) as api, \
                patch.object(worker, "game_products", return_value={"field": {}, "tactics": {}}), \
                self.assertLogs(worker.LOG, "ERROR"), self.assertRaises(TimeoutError):
            worker.handler(self.event, None)
        self.assertEqual(api.call_args_list[3:], [
            call("retry", lease="field", reason="build_failed")])

    def test_rejects_bad_or_multiple_notifications_and_mismatched_game(self):
        other = dict(self.job, game_id=str(uuid4()))
        with patch.object(worker, "command", return_value={"job": other}) as api:
            for records in [[], [self.record]*2, [dict(self.record, body="{}")],
                            [dict(self.record, eventSource="aws:s3")]]:
                with self.assertRaises(ValueError):
                    worker.handler({"Records": records}, None)
            api.assert_not_called()
            with self.assertRaises(ValueError):
                worker.handler(self.event, None)
