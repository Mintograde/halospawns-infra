"""Regression cases for the sparse replay join and anonymous map products."""
from copy import deepcopy
from unittest import TestCase
from unittest.mock import Mock, patch

import tactics


def player(t, slot=0, x=1, body=2, rocket=None, camo=False, shield=False):
    return [t, 1, slot, body, 0, [x, 0, 1], camo, shield, rocket]


def fixture(rate=30):
    t = rate*5
    evidence = dict(
        rate=rate, start=0, stop=rate*14, teams=True, full=True, stable=True,
        spawn_complete=True, death_complete=True, points=[[1, 0, 1], [8, 0, 3]],
        spawns=[[0, 0, 1, 0, None, None], [t, 0, 2, 1, .75, False],
                [t+rate*7, 0, 3, 0, .01, True]],
        deaths=[[rate, 1, 0, "kill", "rifle", [9, 0, 1], [3, 0, 1]],
                [t+rate, 0, 2, "kill", "rifle", [5, 0, 1], [4, 0, 1]],
                [t+rate*5, 1, 0, "kill", "frag grenade", [8, 0, 1], [1, 0, 1]]],
        series={"0": dict(received=[[t+rate*2, 20], [t+rate*5, 40]],
                          dealt=[[rate, 20], [t+rate, 30]], camo=[], overshield=[])},
        grenade_pairs=[[1, 0, "frag grenade"]])
    raw = dict(players=[player(t-1, 1, 4), player(t, 1, 4), player(t), player(t+rate*2),
                        player(t+rate*7, body=3)], throws=[], moves=[], cycles=[], partial=False)
    return evidence, raw


class TacticsTests(TestCase):
    def test_life_boundaries_and_actual_spawn_point_at_both_rates(self):
        for rate in (30, 120):
            e, raw = fixture(rate)
            layers, partial = tactics.build_layers(raw, e, 1, True)
            self.assertEqual(partial["spawns"], 0)
            first, cut = layers["spawns"]
            self.assertEqual(first["at"], [8, 0, 3])
            self.assertEqual(first["mates"], [[1, [4, 0, 1]]])
            self.assertEqual(first["deaths"], [False, True, True])
            self.assertEqual((first["life"], first["kills"], first["dealt"]), (5, 1, 1))
            self.assertTrue(first["damaged"])
            self.assertEqual(cut["deaths"], [None]*3)
            self.assertTrue(all(cut[k] is None for k in ("kills", "scored", "life", "damaged")))
            self.assertEqual(cut["mates"], [])
            self.assertIn(5*rate-1, tactics.evidence_ticks(e, 1))

    def test_missing_boundaries_are_unknown_and_new_teammate_life_is_excluded(self):
        e, raw = fixture()
        e["death_complete"] = False
        raw["players"][0][3] += 1
        rows, partial = tactics.spawn_rows(e, tactics.World(raw, e, 1))
        self.assertTrue(partial)
        self.assertEqual(rows[0]["mates"], [])
        self.assertEqual(rows[0]["deaths"], [None]*3)
        self.assertIsNone(rows[0]["damaged"])
        e["stable"] = False
        self.assertEqual(tactics.spawn_rows(e, tactics.World(raw, e, 1)), ([], True))

    def test_item_routes_use_continuous_life_and_real_acquisitions(self):
        e, raw = fixture()
        raw["players"] = [player(0, rocket=4), player(150, body=5, x=6),
                          player(179, body=5, x=4, camo=True, shield=True),
                          player(180, body=5, x=4, rocket=42),
                          player(269, body=5, x=4, rocket=42), player(299, body=5, rocket=42)]
        raw["cycles"] = [[300, 1, [1, 0, 1]]]
        world = tactics.World(raw, e, 1)
        self.assertEqual(world.rockets, [(180, 0, "rockets")])
        rows, _ = tactics.item_rows(e, raw, world)
        self.assertEqual({r["item"] for r in rows if r["kind"] == "active"}, {"camo", "overshield"})
        self.assertEqual(sum(r["kind"] == "loss" for r in rows), 1)
        self.assertEqual(sum(r["kind"] == "failed" for r in rows), 1)
        cycle = next(r for r in rows if r["kind"] == "cycle")
        self.assertTrue(all(-15 <= p[0] < 0 for p in cycle["path"]))
        e["series"]["0"]["camo"] = [[300, 1]]
        rows, _ = tactics.item_rows(e, raw, world)
        self.assertFalse(any(r["kind"] == "failed" for r in rows))

    def test_unambiguous_blast_and_lethal_credit_are_never_double_counted(self):
        e, raw = fixture()
        raw["throws"] = [dict(kind="frag", start=t-30, end=t, slot=1, attached=False,
                              path=[[5, 0, 1], [1, 0, 1]]) for t in (210, 300, 350)]
        raw["throws"][-1]["end"] = None
        raw["moves"] = [[210, 4, 700, [1, 0, 1], [1.2, 0, 1]],
                        [211, 4, 700, [1.2, 0, 1], [1.4, 0, 1]],
                        [211, 4, 701, [1, 0, 1], [8, 0, 1]]]
        rows, partial = tactics.grenade_rows(e, raw, tactics.World(raw, e, 1))
        self.assertTrue(partial)
        self.assertEqual(rows[0]["hits"], [[[1, 0, 1], 20]])
        self.assertEqual(rows[0]["moved"], [["rockets", [[1, 0, 1], [1.4, 0, 1]]]])
        self.assertEqual((rows[1]["kills"], rows[1]["hits"]), (1, []))
        self.assertIsNone(rows[2]["blast"])
        self.assertEqual(rows[3]["damage"], 40)
        raw["throws"].extend(deepcopy(raw["throws"][:2]))
        rows, _ = tactics.grenade_rows(e, raw, tactics.World(raw, e, 1))
        self.assertFalse(any(r.get("hits") or r.get("kills") or r.get("moved") for r in rows))
        self.assertEqual(sum(r["kind"] == "kill" for r in rows), 1)

    def test_cohort_preserves_roles_and_strips_game_specific_fields(self):
        e, raw = fixture()
        fields = {}
        def publish(rows, schema):
            fields[schema.split(".")[-1]] = rows
            return {"rows": len(rows)}
        game = tactics.game_product(raw, e, 1, True, publish)
        command = Mock(return_value={"games": [
            {"product": game, "winner": 0, "slots": [[0, 0], [1, 1], [2, 1]]},
            {"product": None}], "next": None})
        def read(_, schema):
            return deepcopy(fields[schema.split(".")[-1]])
        with patch.dict(tactics.LIMITS, spawns=1):
            product = tactics.scope_product("lease", command, read, publish)
        self.assertEqual((product["games"], product["observed"]), (2, 1))
        self.assertEqual(product["partial"]["spawns"], 1)
        self.assertEqual(product["totals"]["spawns"], 2)
        self.assertEqual(len(fields["spawns"]), 1)
        self.assertEqual(fields["threats"][0]["side"], [1, False])
        self.assertEqual(fields["threats"][0]["other"], [0, True])
        for rows in fields.values():
            for row in rows:
                self.assertFalse(set(row) & {"t", "index", "slot", "victim"})
                self.assertTrue(all(m[0] is None for m in row.get("mates", [])))

    def test_pending_or_superseded_scope_cannot_publish(self):
        publish = Mock()
        for reason in ("waiting", "superseded"):
            command = Mock(return_value={reason: True})
            self.assertIsNone(tactics.scope_product("lease", command, Mock(), publish))
            self.assertEqual(command.call_count, 2 if reason == "waiting" else 1)
        publish.assert_not_called()
