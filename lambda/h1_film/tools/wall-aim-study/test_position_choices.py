import unittest

import numpy as np

from hidden_landings import HIT_DEG, LOOK, choice_value, looks_from_aim, measures, team_cover
from position_choices import MAX_DONORS, compare_nearby, player_rankings
from score import DEAD, ROW


def yaw(deg):
    theta = np.deg2rad(deg)
    return np.stack((np.cos(theta), np.sin(theta), np.zeros_like(theta)), axis=-1)


class HiddenPositionTest(unittest.TestCase):
    def test_timing_comes_from_turn_and_settle(self):
        angles = np.r_[np.zeros(16), np.full(22, 65)]
        ok = np.ones(len(angles), dtype=bool)
        starts, sizes = looks_from_aim(yaw(angles), ok, ok)
        np.testing.assert_array_equal(starts, [16])
        self.assertAlmostEqual(sizes[0], 65)
        self.assertEqual(len(looks_from_aim(yaw(np.arange(38)*4), ok, ok)[0]), 0)
        ok[16] = False
        self.assertEqual(len(looks_from_aim(yaw(angles), ok, ok)[0]), 0)

    def test_cover_requires_both_enemies_and_all_living_friendly_eyes(self):
        grid = np.zeros((65, 4), dtype=ROW)
        grid["valid"] = 1
        for s in range(4):
            grid["slot"][:, s] = s
            grid["life"][:, s] = s+8
        grid["hidden"][:, :2] = 12
        radar = np.zeros(65, dtype=bool)
        teams = ~radar
        radar[20] = True
        grid["hidden"][30, 1] = 8
        grid["life"][40:, 2] += 10
        cover = team_cover(grid, 0, 1, [2,3], radar, teams)
        self.assertEqual((cover[19],cover[20],cover[30],cover[39],cover[40],cover[-1]), (20,0,0,9,1,25))
        grid["life"][:, 1] = DEAD
        self.assertEqual(team_cover(grid,0,1,[2,3],radar,teams)[30], 10)
        grid["slot"][30,1] = -1
        self.assertEqual(team_cover(grid,0,1,[2,3],radar,teams)[30], 0)

    def test_current_position_must_beat_both_predictions_over_the_whole_hold(self):
        r = np.zeros(1, dtype=LOOK)
        r["aim"] = yaw(0)
        for field, bearings in (("bearing",[1,50]),("old_bearing",[25,45]),("forecast",[18,48])):
            r[field][0] = yaw(bearings)[:,None,:]
        exact, worst, _, predicted = measures(r["aim"], r)
        self.assertLess(exact.min(), HIT_DEG)
        self.assertGreater(choice_value(worst,predicted)[0], 0.85)
        # A look towards the decoy history has negative preference.
        _, previous, _, predicted = measures(np.broadcast_to(yaw(25),r["aim"].shape),r)
        self.assertLess(choice_value(previous,predicted)[0], -0.95)
        r["forecast"][0,0,-1] = yaw(3)
        self.assertFalse(np.isfinite(measures(r["aim"],r)[0][0,0]))
        r["forecast"][0,0,-1] = yaw(18)
        r["bearing"][0,0,-1] = yaw(4)
        self.assertGreater(measures(r["aim"],r)[0].min(), HIT_DEG)

    def test_donors_are_different_matches_and_players_with_matching_views(self):
        r = np.zeros(36,dtype=LOOK)
        r["look"] = r["snapshot"] = True
        r["game"] = np.arange(36)//2
        r["aim"], r["before_aim"] = yaw(0), yaw(25)
        identities = np.arange(36)
        identities[2:4] = 0     # same observer in a different game
        r["eye"][4:6,2] = 2    # different level
        r["aim"][6:8] = yaw(60)
        r["look"][8:10] = False
        refs = np.full((36,MAX_DONORS),-1)
        peers = refs.copy()
        compare_nearby(r,np.arange(36),identities,refs,peers)
        donors = refs[0][refs[0]>=0]
        self.assertEqual(set(r["game"][donors]),set(range(4,18)))
        self.assertEqual(len(donors),len(set(r["game"][donors])))
        self.assertNotIn(4,r["game"][peers[0][peers[0]>=0]])

    def test_teammate_permutation_moves_entire_match_appearances(self):
        names = ("Ada","Bea","Cy","Dee")
        p = {str(i):dict(name=name,display=name,player_id=name,linked=False,team=i//2) for i,name in enumerate(names)}
        cases = [(None,dict(match_id=f"{g:016x}",game_id=str(g),replay_id=str(g),map="arena",players=p)) for g in range(20)]
        r = np.zeros(20*4*3,dtype=LOOK)
        r["look"],r["game"],r["slot"] = True,np.repeat(np.arange(20),12),np.tile(np.repeat(np.arange(4),3),20)
        values = np.zeros((len(r),3))
        values[r["slot"]==0] = 0.8
        data = dict(supported=np.arange(len(r)),values=values,expected=np.zeros((len(r),4)), hits=np.zeros(len(r),bool),
                    ghost_hits=np.zeros(len(r)),counts=np.full(len(r),12),ghost_value=np.zeros(len(r)))
        result, rows = player_rankings(cases,r,data)
        self.assertEqual(len(rows),80)
        self.assertEqual(result[0]["player"],"Ada")
        self.assertLess(result[0]["holm_p"],0.05)
        self.assertEqual(result[0]["supported_looks"],60)
        values[:] = 0
        self.assertTrue(all(v["swap_p"]==1 for v in player_rankings(cases,r,data)[0]))


if __name__ == "__main__":
    unittest.main()
