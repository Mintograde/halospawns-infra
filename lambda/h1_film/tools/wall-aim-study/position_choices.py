"""Compare exact blind aim landings with real alternative positions from matched games."""

import argparse
import csv
import hashlib
import itertools
import json
import os
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

from hidden_landings import HIT_DEG, HOLD, LOOK, choice_value, degrees, extract_game, measures
from report import check_clips, safe_identity, write_csv
from score import DEAD, read_samples, review_url


MAX_DONORS = 48
MIN_DONORS = 12
XY = 2.0
Z = 0.60
MOTION = 0.75
END_DOT = np.cos(np.deg2rad(22.5))
START_DOT = np.cos(np.deg2rad(50.0))


def load_games(runs):
    by_match = {}
    for run in runs:
        meta = json.loads((run/"run.json").read_bytes())
        if meta["category"] != "2v2":
            raise ValueError("Use verified 2v2 study runs")
        for row in meta["verified"]:
            directory = run/"games"/row["key"]
            game = json.loads((directory/"game.json").read_bytes())
            if (game["game_id"] != row["game_id"] or game["engine_sha256"] != meta["engine_sha256"]
                    or game["verification"]["hash_mismatches"] or game["verification"]["seed_mismatches"]
                    or game["verification"]["played_ticks"] != game["ticks"]):
                raise ValueError("Unverified host or inconsistent stored identity")
            prior = by_match.get(game["match_id"])
            if prior is None or game["ticks"]/game["hz"] > prior[1]["ticks"]/prior[1]["hz"]:
                by_match[game["match_id"]] = directory, game
    return [by_match[k] for k in sorted(by_match)]


def extract(cases, jobs, out):
    # Each native cache directory is content-addressed by the input bindings and engine.
    digest = hashlib.sha256(Path(__file__).with_name("hidden_landings.py").read_bytes())
    digest.update(Path(__file__).with_name("score.py").read_bytes())
    for directory, game in cases:
        digest.update((directory.name + game["match_id"]).encode())
    cache = out/("landings-" + digest.hexdigest()[:24] + ".npz")
    if cache.is_file():
        with np.load(cache, allow_pickle=False) as saved:
            return saved["looks"], int(saved["total"])
    jobs_list = [(i, directory, game) for i, (directory, game) in enumerate(cases)]
    collected, total = [], 0
    with ProcessPoolExecutor(jobs) as pool:
        for rows, count in pool.map(extract_game, jobs_list, chunksize=4):
            collected.append(rows)
            total += count
    looks = np.concatenate(collected) if collected else np.empty(0, dtype=LOOK)
    temp = cache.with_suffix(f".{os.getpid()}.tmp.npz")
    np.savez(temp, looks=looks, total=total)
    temp.replace(cache)
    return looks, total


def compare_nearby(looks, indices, identities, donors, peer_donors):
    """Match views without looking at target locations or any measure of success."""
    bins = defaultdict(list)
    cells = np.floor(looks["eye"][indices] / [XY, XY, Z]).astype(np.int32)
    for idx, cell in zip(indices, cells, strict=True):
        bins[tuple(cell)].append(idx)
    offsets = tuple(itertools.product((-1, 0, 1), repeat=3))
    for cell, members in bins.items():
        focal = [i for i in members if looks["look"][i]]
        pool = np.asarray([i for dx, dy, dz in offsets
                           for i in bins.get((cell[0]+dx, cell[1]+dy, cell[2]+dz), ())], dtype=np.intp)
        if not focal or len(pool) < MIN_DONORS:
            continue
        pe, pm = looks["eye"][pool], looks["motion"][pool]
        before = looks["before_aim"][pool]
        after = looks["aim"][pool, 0]
        for start in range(0, len(focal), 48):
            q = np.asarray(focal[start:start+48])
            delta = looks["eye"][q, None] - pe
            xy = (delta[:, :, 0]**2 + delta[:, :, 1]**2)/(XY**2)
            z = (delta[:, :, 2]/Z)**2
            motion = np.sum((looks["motion"][q, None] - pm)**2, axis=-1)/(MOTION**2)
            d0 = (1-np.einsum("ij,kj->ik", looks["before_aim"][q], before))/(1-START_DOT)
            d1 = (1-np.einsum("ij,kj->ik", looks["aim"][q, 0], after))/(1-END_DOT)
            ok = ((xy <= 1) & (z <= 1) & (motion <= 1) & (d0 <= 1) & (d1 <= 1)
                  & (looks["game"][q, None] != looks["game"][pool])
                  & (identities[q, None] != identities[pool]))
            distance = xy + z + d1 + 0.5*d0 + 0.25*motion
            for i, row in enumerate(q):
                available = pool[ok[i]]
                if not len(available):
                    continue
                ordered = available[np.argsort(distance[i, ok[i]], kind="stable")]
                # A long recording supplies at most one other-world comparison.
                for result, field in ((donors, "snapshot"), (peer_donors, "look")):
                    subset = ordered[looks[field][ordered]]
                    _, first = np.unique(looks["game"][subset], return_index=True)
                    selected = subset[np.sort(first)[:MAX_DONORS]]
                    result[row, :len(selected)] = selected


def matched_analysis(cases, looks):
    groups, game_groups = defaultdict(list), []
    people = np.full((len(cases), 16), -1, dtype=np.int32)
    ids = {}
    for i, (_, game) in enumerate(cases):
        game_groups.append((game["map_sha256"], game["profile"], game["hz"]))
        for s, p in game["players"].items():
            identity = p["player_id"] or "name:" + p["name"].casefold()
            people[i, int(s)] = ids.setdefault(identity, len(ids))
    identities = people[looks["game"], looks["slot"]]
    for i, (game, live) in enumerate(zip(looks["game"], looks["mate_alive"], strict=True)):
        groups[(*game_groups[game], bool(live))].append(i)
    donors = np.full((len(looks), MAX_DONORS), -1, dtype=np.int32)
    peer_donors = np.full_like(donors, -1)
    for idx in groups.values():
        compare_nearby(looks, np.asarray(idx), identities, donors, peer_donors)
    event_error, worst, margin, prediction = measures(looks["aim"], looks)
    values = np.stack([choice_value(worst, prediction, w) for w in (5,10,15)], axis=1)
    strength = event_error.min(axis=-1)
    hits = strength <= HIT_DEG
    counts = (donors >= 0).sum(axis=1)
    peer_n = (peer_donors >= 0).sum(axis=1)
    supported = np.flatnonzero(looks["look"] & (counts >= MIN_DONORS) & (peer_n >= 3))
    expected = np.full((len(looks), 4), np.nan)
    ghost_hits = np.zeros(len(looks), dtype=np.int32)
    peer_hits = np.zeros_like(ghost_hits)
    as_close = np.zeros_like(ghost_hits)
    ghost_value = np.full(len(looks), np.nan)
    for start in range(0, len(supported), 192):
        q = supported[start:start+192]
        refs = donors[q]
        valid = refs >= 0
        eligible, error, _, forecast = measures(looks["aim"][q, None], looks[np.maximum(0, refs)])
        null = eligible.min(axis=-1)
        ghost_value[q] = (choice_value(error, forecast)*valid).sum(axis=1)/counts[q]
        ghost_hits[q] = ((null <= HIT_DEG) & valid).sum(axis=1)
        as_close[q] = ((null <= strength[q, None]) & valid).sum(axis=1)
        peers = peer_donors[q]
        peer_hits[q] = (hits[peers] & (peers >= 0)).sum(axis=1)
    # Stabilize the local peer rate with twelve looks at the same map/engine rate.
    # Exclude both the evaluated game and the evaluated observer from this prior.
    metric = np.column_stack((values, hits)).astype(np.float64)
    supported_mask = np.zeros(len(looks), dtype=bool)
    supported_mask[supported] = True
    for group in groups.values():
        indices = np.asarray(group)
        ordinary = indices[looks["look"][indices]]
        totals = np.r_[len(ordinary), metric[ordinary].sum(axis=0)]
        per_game, per_person, per_pair = [defaultdict(lambda: np.zeros(5)) for _ in range(3)]
        for i in ordinary:
            g, p = looks["game"][i], identities[i]
            observation = np.r_[1, metric[i]]
            per_game[g] += observation
            per_person[p] += observation
            per_pair[g, p] += observation
        for i in indices[supported_mask[indices]]:
            g, p = looks["game"][i], identities[i]
            prior = totals - per_game[g] - per_person[p] + per_pair[g, p]
            chosen = peer_donors[i, :peer_n[i]]
            expected[i] = (metric[chosen].sum(axis=0) + 12*prior[1:]/prior[0])/(peer_n[i]+12)
    return dict(donors=donors, counts=counts, peer_n=peer_n, supported=supported, expected=expected, hits=hits,
                values=values, ghost_value=ghost_value, event_error=event_error, worst=worst, margin=margin,
                ghost_hits=ghost_hits, peer_hits=peer_hits, as_close=as_close)


def player_rankings(cases, looks, result):
    # One row per actual player-game, including teammates with zero measured looks.
    ng = len(cases)
    appearances = np.zeros((ng, 16, 12), dtype=np.float64)
    q = result["supported"]
    observed = result["values"][q]
    expected = result["expected"][q]
    vals = np.column_stack((np.ones(len(q)), result["hits"][q], expected[:, 3], observed, expected[:, :3],
                            result["ghost_hits"][q]/result["counts"][q], result["ghost_value"][q], np.zeros(len(q))))
    np.add.at(appearances, (looks["game"][q], looks["slot"][q]), vals)
    # The final column counts every blind landing, including those without enough peers.
    raw = np.flatnonzero(looks["look"])
    np.add.at(appearances[:, :, 11], (looks["game"][raw], looks["slot"][raw]), 1)
    appearances_by_id, teams, identities = defaultdict(list), {}, {}
    game_rows = []
    half = np.empty(ng, dtype=np.int8)
    for g, (_, game) in enumerate(cases):
        half[g] = hashlib.sha256(game["match_id"].encode()).digest()[0] & 1
        counts = Counter(p["player_id"] for p in game["players"].values())
        for slot, p in game["players"].items():
            n, h, ex, _, v, _, _, e, _, gh, _, raw_n = appearances[g,int(slot)]
            game_rows.append(dict(player=p["name"], player_id=p["player_id"], game_id=game["game_id"],
                replay_id=game["replay_id"], map=game["map"], slot=int(slot), blind_looks=int(raw_n),
                supported_looks=int(n), exact_plays=int(h), expected_exact=float(ex), ghost_expected_exact=float(gh),
                choice_total=float(v), peer_choice_total=float(e), excess_per_100=float(100*(v-e)/(n+30)) if n else None))
            if not safe_identity(dict(player=p["name"], **p)) or counts[p["player_id"]] != 1:
                continue
            mate = next(int(s) for s, m in game["players"].items() if s != slot and m["team"] == p["team"])
            pair = teams.setdefault((g,p["team"]), len(teams))
            appearances_by_id[p["player_id"]].append((g,int(slot),mate,pair))
            identities[p["player_id"]] = p
    players = []
    repetitions = 8191
    flips = np.random.default_rng(20261205).integers(0, 2, size=(repetitions,len(teams)), dtype=np.int8)
    # The family is chosen on the combined team exposure, invariant to all swaps.
    for pid, games in appearances_by_id.items():
        g, s, m, pair = np.array(games).T
        mine, other = appearances[g, s], appearances[g, m]
        net = mine[:, 4] - mine[:, 7]
        mate_net = other[:, 4] - other[:, 7]
        n, h, exp, v5, v10, v15, e5, e10, e15, gh, gv, raw_n = mine.sum(axis=0)
        opportunities = mine[:, 0] + other[:, 0]
        eligible = (opportunities > 0).sum() >= 5 and opportunities.sum() >= 60
        score = 100*net.sum()/(n+30)
        p_value = None
        if eligible:
            # Swap entire teammate appearances (opportunities, results and peer expectations) together.
            swapping = flips[:, pair].astype(np.float64)
            sim_net = net.sum() + np.einsum("ij,j->i", swapping, mate_net-net)
            sim_n = n + np.einsum("ij,j->i", swapping, other[:, 0]-mine[:, 0])
            null = 100*sim_net/(sim_n+30)
            p_value = (1+np.count_nonzero(null >= score-1e-10))/(repetitions+1)
        halves = [float(100*net[half[g] == k].sum()/(mine[half[g] == k, 0].sum()+30)) for k in (0, 1)]
        half_n = [int(mine[half[g] == k, 0].sum()) for k in (0, 1)]
        best = int(np.argmax(net))
        players.append(dict(player=identities[pid]["display"], player_id=pid,
            identity_basis="linked" if identities[pid]["linked"] else "recorded name",
            games=len(games), games_with_controls=int(np.count_nonzero(mine[:, 0])),
            paired_games=int(np.count_nonzero(opportunities)), team_opportunities=int(opportunities.sum()),
            blind_looks=int(raw_n), supported_looks=int(n), exact_plays=int(h), games_with_exact=int(np.count_nonzero(mine[:, 1])),
            expected_exact=float(exp), ghost_expected_exact=float(gh), choice_total=float(v10), peer_choice_total=float(e10),
            ghost_choice_total=float(gv), excess_per_100=float(score), narrow_5deg_excess=float(100*(v5-e5)/(n+30)),
            broad_15deg_excess=float(100*(v15-e15)/(n+30)), first_half=halves[0], second_half=halves[1],
            first_half_looks=half_n[0], second_half_looks=half_n[1],
            drop_best_game_excess=float(100*(net.sum()-net[best])/(n-mine[best,0]+30)),
            swap_p=p_value, holm_p=None, rank=None))
    ranked = sorted((p for p in players if p["swap_p"] is not None), key=lambda p:p["swap_p"])
    bound = 0
    for i, p in enumerate(ranked):
        bound = min(1, max(bound, (len(ranked)-i)*p["swap_p"]))
        p["holm_p"] = float(bound)
    players.sort(key=lambda p:(p["swap_p"] is None, p["excess_per_100"] <= 0,
                               p["swap_p"] if p["swap_p"] is not None else 1, -p["excess_per_100"], p["player"]))
    for i, p in enumerate(players, 1):
        if p["swap_p"] is not None:
            p["rank"] = i
    game_rows.sort(key=lambda r:(r["excess_per_100"] is None, -(r["excess_per_100"] or 0),r["game_id"],r["slot"]))
    return players, game_rows


def drawing(look, enemy, refs):
    """Angles relative to the player's landing reticle. Peer bearings keep their original eyes."""
    forward = look["aim"][0].astype(np.float64)
    right = np.cross(forward, [0., 0., 1.])
    if np.linalg.norm(right) < 1e-5:
        right = np.array([0., -1., 0.])
    right /= np.linalg.norm(right)
    up = np.cross(right, forward)

    def offset(v):
        return np.round(np.rad2deg(np.stack([np.arctan2(v@right, v@forward),np.arcsin(np.clip(v@up,-1,1))], axis=-1)), 2).tolist()

    return dict(target=offset(look["bearing"][enemy, 0]), old=offset(look["old_bearing"][enemy, 0]),
                forecast=offset(look["forecast"][enemy, 0]), other=offset(look["bearing"][1-enemy, 0]),
                alternatives=offset(refs["bearing"][:, :, 0].reshape(-1,3)))


def check_game_clips(job):
    directory, game, clips = job
    return check_clips(directory, game, clips, combat_context=True)


def add_play_previews(directory, game, batch):
    """Keep a small offline 10 Hz view of the live reticle and both actual opponents."""
    grid, _, _, step = read_samples(directory/"samples.gz", game)
    body = (grid["head"].astype(float)+grid["chest"])/2
    for p in batch:
        s, target = p["slot"], p["opponent_slot"]
        team = game["players"][str(s)]["team"]
        enemy = next(int(x) for x,who in game["players"].items() if who["team"] != team and int(x) != target)
        mate = next(int(x) for x,who in game["players"].items() if who["team"] == team and int(x) != s)
        t = p["start_tick"]//step
        first, last = max(0,t-36), min(len(grid),t+31)
        trace = []
        next_clear = None
        for f in range(first,last):
            observer = grid[f,s]
            look = observer["aim"].astype(float)
            eye = observer["eye"]
            right = np.cross(look,[0.,0.,1.])
            right /= max(1e-7,np.linalg.norm(right))
            up = np.cross(right,look)
            points = []
            for other in (target,enemy):
                if (not observer["valid"] or observer["life"] != grid[t,s]["life"] or not grid[f,other]["valid"]
                        or grid[f,other]["life"] != grid[t,other]["life"]):
                    points.append(None)
                    continue
                delta = body[f,other]-eye
                v = delta/max(1e-7,np.linalg.norm(delta))
                x = float(np.rad2deg(np.arctan2(v@right,v@look)))
                y = float(np.rad2deg(np.arcsin(np.clip(v@up,-1,1))))
                own = bool(observer["hidden"] & (1<<other))
                clear = bool(observer["clear"] & (1<<other))
                ally = grid[f,mate]
                team_hidden = own and ally["slot"] >= 0 and (ally["life"] == DEAD or bool(ally["hidden"] & (1<<other)))
                state = "team cover" if team_hidden else "observer cover" if own else "open ray" if clear else "unknown"
                points.append([round(x,2),round(y,2),state])
                if other == target and clear and f > t and next_clear is None:
                    next_clear = (f-t)/10
            trace.append(points)
        p["preview"] = dict(first=first-t,frames=trace)
        p["first_open_observer_ray_next_3s"] = next_clear


def add_profile_examples(players, cases, looks, result, jobs):
    """Ground the continuous player measure in its best positive looks from two different games."""
    ranked = {p["player_id"]:p for p in players if p["rank"] is not None}
    groups, windows = defaultdict(list), defaultdict(list)
    for i in result["supported"]:
        r = looks[i]
        game = cases[r["game"]][1]
        p = game["players"][str(r["slot"])]
        pid = p["player_id"]
        if (pid in ranked and result["values"][i,1] > 0
                and sum(other["player_id"] == pid for other in game["players"].values()) == 1):
            groups[pid].append(i)
    residual = result["values"][:,1] - result["expected"][:,1]
    for pid, indices in groups.items():
        seen = set()
        for i in sorted(indices, key=lambda i:(-residual[i],i)):
            if residual[i] <= 0:
                break
            r = looks[i]
            g, s = int(r["game"]), int(r["slot"])
            if g in seen:
                continue
            game = cases[g][1]
            j = int(np.argmin(result["worst"][i]))
            t = int(r["opponents"][j])
            hz = game["hz"]
            tick = int(r["frame"])*hz//10
            prefix = "best" if not seen else "second"
            parent = ranked[pid]
            parent.update({prefix+"_game":game["game_id"], prefix+"_map":game["map"],prefix+"_opponent":game["players"][str(t)]["name"],
                           prefix+"_time_s":tick/hz, prefix+"_worst_error_deg":float(result["worst"][i,j]),
                           prefix+"_choice_value":float(result["values"][i,1]), prefix+"_exact":bool(result["hits"][i]),
                           prefix+"_viewer":review_url(game["replay_id"],s,tick,hz)})
            windows[g].append((dict(slot=s,opponent_slot=t,start_tick=tick,end_tick=tick+HOLD*hz//10),parent,prefix))
            seen.add(g)
            if len(seen) == 2:
                break
    tasks = [(cases[g][0],cases[g][1],[w[0] for w in batch]) for g,batch in windows.items()]
    with ProcessPoolExecutor(jobs) as pool:
        for batch, checks in zip(windows.values(),pool.map(check_game_clips,tasks),strict=True):
            for (_,p,prefix), check in zip(batch,checks,strict=True):
                p[prefix+"_camera_status"] = check["camera_status"]
                p[prefix+"_camera_median_deg"] = check.get("camera_median_center_deg")


def plays_for_review(cases, looks, result, jobs):
    plays, by_game = [], defaultdict(list)
    supported = set(result["supported"].tolist())
    for i in np.flatnonzero(looks["look"] & result["hits"]):
        r = looks[i]
        g, s = int(r["game"]), int(r["slot"])
        _, game = cases[g]
        j = int(np.argmin(result["event_error"][i]))
        t = int(r["opponents"][j])
        p, opponent = game["players"][str(s)], game["players"][str(t)]
        start = int(r["frame"])*game["hz"]//10
        k, m = int(result["counts"][i]), int(result["peer_n"][i])
        refs = result["donors"][i, :k]
        compared = i in supported
        play = dict(player=p["name"], player_id=p["player_id"], opponent=opponent["name"], map=game["map"],
            game_id=game["game_id"], replay_id=game["replay_id"], slot=s, opponent_slot=t, hz=game["hz"],
            start_tick=start, end_tick=start+HOLD*game["hz"]//10, start_s=start/game["hz"],
            turn_deg=float(r["turn_deg"]), cover_before_landing_s=float(r["cover"])/10,
            worst_error_deg=float(result["worst"][i,j]), min_advantage_deg=float(result["margin"][i,j]),
            old_at_landing_deg=float(degrees(r["aim"][0],r["old_bearing"][j,0])),
            forecast_at_landing_deg=float(degrees(r["aim"][0],r["forecast"][j,0])),
            mean_range_wu=float(r["range_wu"][j]), reference_games=k, peer_look_games=m, comparable=compared,
            alternatives_as_close=int(result["as_close"][i]) if compared else None,
            alternative_tail=(1+int(result["as_close"][i]))/(k+1) if compared else None,
            viewer=review_url(game["replay_id"], s, start, game["hz"]), diagram=drawing(r, j, looks[refs]))
        by_game[g].append(play)
        plays.append(play)
    tasks = [(cases[g][0], cases[g][1], batch) for g, batch in by_game.items()]
    with ProcessPoolExecutor(jobs) as pool:
        for (_, _, batch), evidence in zip(tasks, pool.map(check_game_clips, tasks), strict=True):
            for play, extra in zip(batch, evidence, strict=True):
                play.update(extra)
                play["camera_agrees"] = (extra.get("camera_median_center_deg", 180) <= HIT_DEG
                                         if extra.get("camera_status") == "covered" else None)
    for g, batch in by_game.items():
        add_play_previews(*cases[g],batch)
    plays.sort(key=lambda p:(not p["comparable"], p["camera_agrees"] is not True,
                             p["alternative_tail"] if p["comparable"] else 1,
                             p["worst_error_deg"], -p["min_advantage_deg"], p["game_id"], p["start_tick"]))
    for i, p in enumerate(plays, 1):
        p["rank"] = i
    return plays


def write_results(out, cases, total, looks, result, players, game_rows, plays, previous=None):
    q = result["supported"]
    compared = [p for p in plays if p["comparable"]]
    ranked = [p for p in players if p["rank"] is not None]
    repeated = [p for p in ranked if min(p["first_half_looks"],p["second_half_looks"]) >= 15]
    rho = None
    if len(repeated) >= 3:
        ranks = []
        for key in ("first_half","second_half"):
            _, ix, counts = np.unique([p[key] for p in repeated], return_inverse=True, return_counts=True)
            ranks.append((np.cumsum(counts)-(counts-1)/2)[ix])
        if min(np.ptp(r) for r in ranks) > 0:
            rho = float(np.corrcoef(ranks)[0,1])
    summary = dict(games=len(cases), all_settled_turns=total, blind_turns=int(looks["look"].sum()),
        alternative_snapshots=int(looks["snapshot"].sum()), supported_looks=len(q),
        supported_games=len(set(looks["game"][q].tolist())),
        exact_plays=len(plays), supported_exact_plays=len(compared),
        ghost_expected_exact=float(np.sum(result["ghost_hits"][q]/result["counts"][q])),
        peer_expected_exact=float(result["expected"][q, 3].sum()),
        actual_preference=float(result["values"][q,1].sum()),
        ghost_expected_preference=float(result["ghost_value"][q].sum()),
        peer_expected_preference=float(result["expected"][q,1].sum()),
        unique_profiles=len(players), tested_profiles=len(ranked), permutations=8191,
        adjusted_below_005=sum(p["holm_p"] < .05 for p in ranked),
        split_half_profiles=len(repeated), split_half_spearman=rho,
        camera_status=dict(Counter(p["camera_status"] for p in plays)),
        camera_within_3deg=sum(p["camera_agrees"] is True for p in plays),
        comparable_camera_within_3deg=sum(p["camera_agrees"] is True for p in compared),
        recorded_target_releases=sum((p.get("target_release_ticks_3s") or 0)>0 for p in plays),
        recorded_observer_hits=sum((p.get("observer_hit_by_target_ticks_3s") or 0)>0 for p in plays))
    if previous is not None:
        old = defaultdict(list)
        with previous.open(encoding="utf-8-sig", newline="") as src:
            for row in csv.DictReader(src):
                key = (row["game_id"],int(row["slot"]),int(row["opponent_slot"]))
                old[key].append((int(row["start_tick"]),int(row["end_tick"])))
        for p in plays:
            spans = old[p["game_id"],p["slot"],p["opponent_slot"]]
            p["overlaps_prior_tracking"] = any(a < p["end_tick"] and p["start_tick"] < b for a,b in spans)
        summary["overlaps_prior_tracking"] = sum(p["overlaps_prior_tracking"] for p in plays)
    write_csv(out/"players.csv", players, ["rank","player","supported_looks","exact_plays","expected_exact",
        "excess_per_100","swap_p","holm_p","games_with_controls"])
    write_csv(out/"player-games.csv",game_rows,["player","map","supported_looks","exact_plays","excess_per_100"])
    write_csv(out/"plays.csv", [{k:v for k,v in p.items() if k not in ("diagram","preview")} for p in plays],
        ["rank","player","opponent","map","start_s","worst_error_deg","min_advantage_deg","comparable",
         "reference_games","alternatives_as_close","camera_median_center_deg","viewer"])
    (out/"summary.json").write_text(json.dumps(summary, indent=2, allow_nan=False),encoding="utf-8")
    payload = json.dumps(dict(summary=summary,players=players,plays=plays), separators=(",",":"), allow_nan=False)
    template = Path(__file__).with_name("position-review.html").read_text(encoding="utf-8")
    (out/"index.html").write_text(template.replace("__DATA__",payload.replace("<","\\u003c")), encoding="utf-8")
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run", type=Path, action="append", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=8)
    parser.add_argument("--previous-episodes", type=Path, help="Annotate time overlap with the earlier tracking detector")
    parser.add_argument("--extract-only", action="store_true", help="Build the local comparison input cache")
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    cases = load_games(args.run)
    looks, total = extract(cases, args.jobs, args.out)
    print(f'{len(cases):,} games, {total:,} settled turns, {looks["look"].sum():,} fully hidden opportunities, '
          f'{looks["snapshot"].sum():,} reference moments', flush=True)
    if args.extract_only:
        return
    result = matched_analysis(cases, looks)
    print(f'{len(result["supported"]):,} blind looks with matched comparisons', flush=True)
    players, game_rows = player_rankings(cases, looks, result)
    plays = plays_for_review(cases, looks, result, args.jobs)
    add_profile_examples(players, cases, looks, result, args.jobs)
    summary = write_results(args.out, cases, total, looks, result, players, game_rows, plays, args.previous_episodes)
    print(f'{len(plays)} exact plays, {summary["tested_profiles"]} tested player profiles. {args.out/"index.html"}')


if __name__ == "__main__":
    main()
