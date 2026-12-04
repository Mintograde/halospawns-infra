import json
import subprocess
import tempfile
import unittest
from pathlib import Path

import worker

from score_timeline import compact_points, score_product


class ScoreTests(unittest.TestCase):
    def test_normal_grouped_extraction_writes_score_and_movement_together(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "field").touch()
            (root / "score").write_text(json.dumps({"ctf": True, "frame_clock": False}))
            ticks = [{"game_time_info": {"game_time": t}, "game_ended_this_tick": t == 1,
                      "players": [{"player_index": 2, "score": 0, "ctf_score": v}]}
                     for t, v in [(0, 0), (1, 1), (2, 0)]]
            source = root / "recording.json"
            source.write_text(json.dumps({"ticks": ticks}))
            subprocess.run([str(Path(worker.__file__).with_name("movement_field")), "recording",
                            str(source), "30", "0", "432001", "0", "--products", str(root)],
                           check=True)
            self.assertEqual(json.loads((root / "score.json").read_text())["players"],
                             {"2": [[0, 0], [1, 1]]})
            self.assertEqual(json.loads((root / "field.json").read_text()), {})

    def test_regular_objective_clock_round_trips_with_missing_frame(self):
        readings = [[t * 4, t - 1] for t in range(1500)] + [[6000, None], [6003, -2]]
        self.assertEqual(compact_points(readings),
                         [[0, -1, 4, 1, 1500], [6000, None], [6003, -2]])

    def test_team_score_requires_stable_roster_rule_and_reconciled_finals(self):
        scores = {"tick_rate": 120, "start_tick": 0, "end_tick": 12,
                  "players": {"0": [[0, 0], [12, -1]], "1": [[0, 0]], "2": [[0, 0]]}}
        evidence = {"pb2": True, "stable": True, "mode": "slayer", "teams_enabled": True,
                    "players": {"0": [0, -1], "1": [1, 0]}, "team_finals": {"0": -1, "1": 0}}
        product = score_product(scores, evidence)
        self.assertEqual(product["team_slots"], {"0": [0], "1": [1]})
        self.assertEqual(set(product["players"]), {"0", "1"})
        self.assertEqual(score_product(scores, evidence | {"mode": "oddball"})["team_slots"],
                         product["team_slots"])
        for change in [{"stable": False}, {"mode": "king"}, {"team_finals": {"0": 4, "1": 0}}]:
            self.assertEqual(score_product(scores, evidence | change)["team_slots"], {})
