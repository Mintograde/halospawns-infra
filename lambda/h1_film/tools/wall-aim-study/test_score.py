import unittest

import numpy as np

from report import rank, split_half
from score import DEAD, ROW, directions, score_game


def scene(hz=120, names=("observer", "opponent"), count=60):
    grid = np.zeros((count, len(names)), dtype=ROW)
    teams = np.ones(count, dtype=bool)
    radar = np.zeros(count, dtype=bool)
    game = {"game_id":"g", "match_id":"m", "replay_id":"r", "map":"test", "map_sha256":"map",
            "hz":hz, "ticks":count*(hz//10), "players":{}, "profile":"test"}
    theta = np.radians(np.arange(count) * 1.4)
    target = 5*np.column_stack((np.cos(theta), np.sin(theta), np.zeros(count)))
    for slot, name in enumerate(names):
        team = int(slot != 0)
        game["players"][str(slot)] = {"name":name, "team":team, "player_id":name, "display":name, "linked":False}
        grid["slot"][:, slot] = slot
        grid["life"][:, slot] = slot + 10
        grid["valid"][:, slot] = 1
        grid["team"][:, slot] = team
        grid["aim"][:, slot] = directions(target)
        if slot:
            for field in ("eye", "head", "chest"):
                grid[field][:, slot] = target
            grid["hidden"][:, 0] |= 1 << slot
    return game, grid, teams, radar, hz//10


class WallAimTest(unittest.TestCase):
    def test_injected_tracking_and_shifted_control(self):
        for hz in (30, 120):
            rows, clips = score_game(*scene(hz))
            self.assertAlmostEqual(rows[0]["hidden_s"], 6)
            self.assertAlmostEqual(rows[0]["tracked_s"], 5.9)
            self.assertAlmostEqual(rows[0]["aligned_1deg_s"], 6)
            self.assertGreater(rows[0]["paired_track_s"], 3)
            self.assertEqual(rows[0]["shifted_track_s"], 0)
            self.assertEqual([(c["start_tick"], c["end_tick"]) for c in clips], [(0, int(5.9*hz))])

    def test_unions_across_enemies_and_clipped_last_interval(self):
        game, grid, teams, radar, step = scene(names=("a", "b", "c"))
        game["ticks"] -= step//2
        rows, clips = score_game(game, grid, teams, radar, step)
        self.assertAlmostEqual(rows[0]["aligned_3deg_s"], game["ticks"]/game["hz"])
        self.assertAlmostEqual(rows[0]["tracked_s"], 5.9)
        self.assertEqual(len(clips), 2)

    def test_no_wall_evidence_or_no_enemy(self):
        for condition in ("clear", "unknown", "friendly", "dead", "invalid"):
            with self.subTest(condition=condition):
                game, grid, teams, radar, step = scene()
                if condition in ("clear", "unknown"):
                    grid["hidden"] = 0
                    grid["clear"][:, 0] = 2 if condition == "clear" else 0
                if condition == "friendly":
                    grid["team"][:, 1] = 0
                if condition == "dead":
                    grid["life"][:, 1] = DEAD
                if condition == "invalid":
                    grid["valid"][:, 0] = 0
                rows, clips = score_game(game, grid, teams, radar, step)
                self.assertEqual(rows[0]["hidden_s"], 0)
                self.assertEqual(rows[0]["tracked_s"], 0)
                self.assertFalse(clips)
                if condition in ("invalid", "unknown"):
                    self.assertAlmostEqual(rows[0]["uncertain_s"], 6)

    def test_fixed_reticle_and_off_axis_precision(self):
        game, grid, teams, radar, step = scene()
        for field in ("eye", "head", "chest"):
            grid[field][:, 1] = [5, 0, 0]
        theta = np.radians(2)
        grid["aim"][:, 0] = [np.cos(theta), np.sin(theta), 0]
        row = score_game(game, grid, teams, radar, step)[0][0]
        self.assertAlmostEqual(row["aligned_3deg_s"], 6)
        self.assertEqual(row["aligned_1deg_s"], 0)
        self.assertEqual(row["tracked_s"], 0)
        self.assertAlmostEqual(row["error_degree_seconds"]/row["aligned_3deg_s"], 2, places=5)

    def test_team_sight_and_life_reset(self):
        game, grid, teams, radar, step = scene(names=("a", "b", "mate"))
        grid["team"][:, 2] = 0
        grid["clear"][:, 2] = 2
        rows, _ = score_game(game, grid, teams, radar, step)
        self.assertGreater(rows[0]["own_blind_track_s"], 2)
        self.assertEqual(rows[0]["team_blind_track_s"], 0)
        grid["life"][30:, 1] += 100
        rows, clips = score_game(game, grid, teams, radar, step)
        self.assertEqual(rows[0]["own_blind_track_s"], 0)
        self.assertEqual(len([c for c in clips if c["slot"] == 0]), 2)

    def test_observer_strafe_around_stationary_target(self):
        game, grid, teams, radar, step = scene()
        path = grid["eye"][:, 1].copy()
        for field in ("eye", "head", "chest"):
            grid[field][:, 1] = [5, 0, 0]
        grid["eye"][:, 0] = [5, 0, 0] - path
        rows, _ = score_game(game, grid, teams, radar, step)
        self.assertAlmostEqual(rows[0]["aligned_3deg_s"], 6)
        self.assertEqual(rows[0]["tracked_s"], 0)

    def test_recent_sight_requires_both_facing_and_an_open_ray(self):
        game, grid, teams, radar, step = scene()
        grid["clear"][0, 0], grid["hidden"][0, 0] = 2, 0
        row = score_game(game, grid, teams, radar, step)[0][0]
        self.assertAlmostEqual(row["recent_self_sight_track_s"], 3)
        self.assertGreater(row["team_blind_track_s"], 2)
        grid["aim"][0, 0] *= -1
        row = score_game(game, grid, teams, radar, step)[0][0]
        self.assertEqual(row["recent_self_sight_track_s"], 0)

    def test_comparable_exposure_and_identity(self):
        base = score_game(*scene())[0][0]
        rows = []
        for i in range(5):
            for slot, player, tracked in [(0, "A", 2.0), (1, "B", 1.0), (2, "Player 2", 1.0)]:
                rows.append(dict(base, game_id=str(i), slot=slot, player=player, player_id=player,
                    display=player, hidden_s=200, tracked_s=tracked, category="2v2"))
        rows.append(dict(rows[0], hidden_s=40, game_id="short"))
        career = rank(rows, [])
        a = next(r for r in career if r["player_id"] == "A")
        self.assertEqual(a["ranked_games"], 5)
        self.assertEqual(a["games"], 6)
        self.assertAlmostEqual(a["review_score"], 600*5/(1000+900))
        self.assertFalse(any(r["player_id"] == "Player 2" for r in career))
        self.assertIsNone(next(r for r in rows if r["game_id"] == "short")["rank"])

    def test_separate_comparison_groups_and_independent_halves(self):
        base = dict(score_game(*scene())[0][0], category="2v2", hidden_s=200)
        rows = []
        for game in range(32):
            for slot, player in enumerate(("Ada", "Bea", "Cy", "Dee")):
                rows.append(dict(base, game_id=str(game), match_id=str(game), slot=slot,
                    player=player, player_id=player, display=player, tracked_s=float(slot)))
        for key, value in (("source_hz",30), ("variant_radar","on"), ("profile","another"), ("map_sha256","new")):
            row = dict(rows[0], game_id=key, match_id=key, **{key:value})
            rows.append(row)
        rank(rows, [])
        isolated = [r for r in rows if not r["game_id"].isdigit()]
        self.assertTrue(all(r["rank_status"] == "insufficient map peers" for r in isolated))
        halves = split_half(rows)
        self.assertEqual(sum(halves["games_per_half"]), 36)
        self.assertEqual(halves["profiles_ranked_in_both"], 4)
        self.assertEqual(halves["spearman_rho"], 1.0)


if __name__ == "__main__":
    unittest.main()
