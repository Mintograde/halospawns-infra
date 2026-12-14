"""Pool verified host measurements and write local review tables."""

import argparse
import csv
import hashlib
import json
import os
import re
import struct
import subprocess
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from html import escape
from pathlib import Path
from functools import cache

import numpy as np

from score import read_samples, score_game


@cache
def camera_code():
    tool = Path(__file__).with_name("client-camera.mjs")
    runtime = tool.parents[2]/"runtime"
    digest = hashlib.sha256(tool.read_bytes())
    for name in ("diagnostics-codec.mjs","format3-diagnostics.mjs","match-film.mjs","format3-codec.mjs"):
        digest.update((runtime/name).read_bytes())
    return digest.digest()


def check_clips(directory, game, clips, *, combat_context=False):
    binding = {k: game[k] for k in ("film","film_sha256","match_id","hz","players")}
    windows = [{k: c[k] for k in ("slot","opponent_slot","start_tick","end_tick")} for c in clips]
    request_data = {"game": binding, "clips": windows}
    if combat_context:
        request_data["combatContext"] = True
    request = json.dumps(request_data, sort_keys=True)
    key = hashlib.sha256(camera_code() + request.encode()).hexdigest()
    saved = directory/("camera-" + key + ".json")
    if saved.is_file():
        return json.loads(saved.read_bytes())
    try:
        process = subprocess.run(["node", str(Path(__file__).with_name("client-camera.mjs"))],
            input=request, capture_output=True, text=True, encoding="utf-8", timeout=180, check=True)
        evidence = json.loads(process.stdout)
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        detail = getattr(exc, "stderr", None) or str(exc)
        if isinstance(detail, bytes):
            detail = detail.decode("utf-8", errors="replace")
        reason = next((line.strip() for line in detail.splitlines() if "Error" in line), str(exc))
        return [{"camera_status": "camera check unavailable", "camera_error": reason[:250]}] * len(clips)
    if len(evidence) != len(clips):
        raise ValueError("Original camera response omitted a review window")
    temporary = saved.with_suffix(f".{os.getpid()}.tmp")
    temporary.write_text(json.dumps(evidence), encoding="utf-8")
    temporary.replace(saved)
    return evidence


def safe_identity(row):
    if not row["player_id"]:
        return False
    generic = re.fullmatch(r"(?:player|guest|unknown|default|hostman)[\s_#-]*\d*", row["player"].strip(), re.I)
    return row["linked"] or not generic


def comparison_group(row):
    return row["map_sha256"], row["category"], row["profile"], row["source_hz"], row["variant_radar"]


def rank(rows, clips):
    # Review scores are exposure-weighted differences from OTHER games on the exact map.
    peers = defaultdict(list)
    by_game = Counter((r["game_id"], r["player_id"]) for r in rows)
    for row in rows:
        peers[comparison_group(row)].append(row)
    by_appearance = defaultdict(list)
    for clip in clips:
        by_appearance[clip["game_id"], clip["slot"]].append(clip)
    players = defaultdict(list)
    for row in rows:
        row["hidden_3deg_pct"] = 100*row["aligned_3deg_s"]/row["hidden_s"] if row["hidden_s"] else None
        row["mean_aligned_error_deg"] = (row["error_degree_seconds"]/row["aligned_3deg_s"]
                                         if row["aligned_3deg_s"] else None)
        row["coverage_pct"] = 100*row["classified_s"]/row["opponent_alive_s"] if row["opponent_alive_s"] else None
        player_id = row["player_id"]
        pool = [p for p in peers[comparison_group(row)] if p["hidden_s"] > 0
                and p["game_id"] != row["game_id"] and (not player_id or p["player_id"] != player_id)]
        row["peer_games"] = len({p["game_id"] for p in pool})
        exposure = sum(p["hidden_s"] for p in pool)
        row["expected_track_s"] = row["review_score"] = None
        row["rank_status"] = "ranked"
        if row["hidden_s"] < 60:
            row["rank_status"] = "under 60 hidden seconds"
        elif row["peer_games"] < 3 or exposure < 600:
            row["rank_status"] = "insufficient map peers"
        else:
            row["expected_track_s"] = row["hidden_s"] * sum(p["tracked_s"] for p in pool) / exposure
            row["review_score"] = 600*(row["tracked_s"] - row["expected_track_s"])/(row["hidden_s"] + 300)
        events = by_appearance[row["game_id"], row["slot"]]
        events.sort(key=lambda e: (-e["duration_s"], e["mean_error_deg"], e["start_tick"], e["opponent_slot"]))
        row["episodes"] = len(events)
        row["longest_episode_s"] = events[0]["duration_s"] if events else 0.0
        row["review_link"] = events[0]["viewer"] if events else ""
        row["identity_basis"] = "linked" if row["linked"] else "recorded name"
        if safe_identity(row) and by_game[row["game_id"], player_id] == 1:
            players[player_id].append(row)
        else:
            row["identity_basis"] = "ambiguous appearance"
    career = []
    for player_id, games in players.items():
        ranked = [r for r in games if r["review_score"] is not None]
        hidden = sum(r["hidden_s"] for r in ranked)
        tracked = sum(r["tracked_s"] for r in ranked)
        expected = sum(r["expected_track_s"] for r in ranked)
        strongest = max(ranked, key=lambda r: r["review_score"], default=None)
        all_hidden = sum(r["hidden_s"] for r in games)
        aligned = sum(r["aligned_3deg_s"] for r in games)
        career.append(dict(player_id=player_id, player=Counter(r["display"] for r in games).most_common(1)[0][0],
            identity_basis="linked" if all(r["linked"] for r in games) else "recorded name",
            games=len(games), ranked_games=len(ranked), maps=len({r["map_sha256"] for r in games}),
            all_hidden_s=all_hidden, aligned_1deg_s=sum(r["aligned_1deg_s"] for r in games),
            aligned_3deg_s=aligned, aligned_5deg_s=sum(r["aligned_5deg_s"] for r in games),
            hidden_3deg_pct=100*aligned/all_hidden if all_hidden else None,
            mean_aligned_error_deg=sum(r["error_degree_seconds"] for r in games)/aligned if aligned else None,
            all_tracked_s=sum(r["tracked_s"] for r in games), team_blind_track_s=sum(r["team_blind_track_s"] for r in games),
            alive_s=sum(r["alive_s"] for r in games), opponent_alive_s=sum(r["opponent_alive_s"] for r in games),
            all_opponents_classified_s=sum(r["all_opponents_classified_s"] for r in games),
            ranked_hidden_s=hidden, ranked_track_s=tracked, expected_track_s=expected,
            review_score=600*(tracked-expected)/(hidden+900) if len(ranked) >= 3 else None,
            top_game_id=strongest["game_id"] if strongest else "", review_link=strongest["review_link"] if strongest else ""))
    for table in (rows, career):
        table.sort(key=lambda r: (r["review_score"] is None, -(r["review_score"] or 0),
                                  r["player"].casefold(), r.get("game_id", "")))
        for index, row in enumerate(table, 1):
            row["rank"] = index if row["review_score"] is not None else None
    return career


def split_half(rows):
    halves = [[], []]
    for row in rows:
        side = hashlib.sha256(row["match_id"].encode("ascii")).digest()[0] & 1
        halves[side].append(row.copy())
    scores = [{r["player_id"]: r["review_score"] for r in rank(half, []) if r["rank"] is not None} for half in halves]
    shared = sorted(scores[0].keys() & scores[1].keys())
    correlation = None
    if len(shared) >= 3:
        # Average ranks for ties, then Pearson correlation of the ranks.
        ranks = []
        for side in scores:
            _, inverse, counts = np.unique([side[p] for p in shared], return_inverse=True, return_counts=True)
            ranks.append((np.cumsum(counts) - (counts - 1)/2)[inverse])
        if all(np.ptp(r) > 0 for r in ranks):
            correlation = round(float(np.corrcoef(ranks)[0, 1]), 4)
    return {"games_per_half":[len({r["match_id"] for r in half}) for half in halves],
            "profiles_ranked_in_both":len(shared), "spearman_rho":correlation}


def score_case(job):
    directory, game, category, check_camera = job
    try:
        grid, teams, radar, step = read_samples(directory/"samples.gz", game)
        active = (grid["slot"] >= 0).any(axis=1)
        if category in ("2v2","3v3","4v4") and not teams[active].all():
            raise ValueError("Simulated team mode differs from catalog cohort")
        if category == "8-player-ffa" and teams[active].any():
            raise ValueError("Simulated free-for-all mode differs from catalog cohort")
        rows, clips = score_game(game, grid, teams, radar, step)
        for row in rows:
            row["category"] = category
        if check_camera and clips:
            for clip, check in zip(clips, check_clips(directory, game, clips), strict=True):
                clip.update(check)
        return rows, clips, None
    except (ValueError, OSError, EOFError, IndexError, struct.error, ArithmeticError) as exc:
        return [], [], {"game_id": game["game_id"], "reason": str(exc)}


def playback_exclusion(run, port, record):
    failure = dict(record, port=port)
    log = re.search(r"failures/([0-9a-f]{64}\.log)", failure["reason"])
    if log:
        path = run/"failures"/log[1]
        if path.is_file():
            evidence = path.read_text(errors="replace", encoding="utf-8")
            patterns = (("recorded state hash mismatch", r"FILM DESYNCED AT OR BEFORE UPDATE (\d+)"),
                        ("recorded RNG seed mismatch", r"FILM DESYNCED AT UPDATE (\d+): the recording's RNG seed"))
            for reason, pattern in patterns:
                divergence = re.search(pattern, evidence)
                if divergence:
                    failure.update(reason=reason, first_bad_update=int(divergence[1]))
                    break
            failure["log"] = str(path.resolve())
    return failure


def write_csv(path, records, first):
    columns = list(dict.fromkeys([*first, *(key for r in records for key in r)]))
    with path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, columns)
        writer.writeheader()
        for row in records:
            writer.writerow({k: round(v, 5) if isinstance(v, float) else v for k, v in row.items()})


def html_report(out, rows, players, clips, summary):
    def fmt(number):
        return f"{number:,.2f}" if number is not None else "—"

    def table(headers, contents, attributes=None):
        return ("<table><thead><tr>" + "".join(f"<th>{h}</th>" for h in headers) + "</tr></thead><tbody>"
                + "".join(f'<tr{attributes[i] if attributes else ""}>' + "".join(f"<td>{cell}</td>" for cell in row)
                          + "</tr>" for i, row in enumerate(contents))
                + "</tbody></table>")

    def link(row, label):
        return f'<a href="{escape(row["review_link"], quote=True)}">{label}</a>' if row["review_link"] else "—"

    def clock(seconds):
        minutes, seconds = divmod(int(seconds), 60)
        return f"{minutes}:{seconds:02}"

    def camera_error(clip):
        return fmt(clip["camera_median_center_deg"]) + "°" if clip and clip.get("camera_status") == "covered" else "-"

    longest = {}
    for c in sorted(clips, key=lambda c: (c["duration_s"], -c["mean_error_deg"]), reverse=True):
        longest.setdefault((c["game_id"], c["slot"]), c)
    game_rows = []
    for r in rows:
        if r["rank"] is None:
            continue
        c = longest.get((r["game_id"], r["slot"]))
        clip = link(r, f'{clock(c["start_s"])} · {escape(c["opponent"])}') if c else "—"
        game_url = f'https://dev.halospawns.com/games/{r["game_id"]}'
        count = r["episodes"]
        selection = (f'<a href="#clips?game={escape(r["game_id"], quote=True)}&amp;slot={r["slot"]}">{count} {"clip" if count == 1 else "clips"}</a>'
                     if r["episodes"] else "0")
        game_rows.append([r["rank"], escape(r["player"]), f'<a href="{game_url}">{escape(r["map"])}</a>',
            fmt(r["review_score"]), fmt(r["hidden_s"]), fmt(r["aligned_3deg_s"]), fmt(r["hidden_3deg_pct"]), fmt(r["tracked_s"]),
            fmt(r["expected_track_s"]), fmt(r["team_blind_track_s"]), selection, clip, camera_error(c)])
    player_rows = [[r["rank"], escape(r["player"]), r["ranked_games"], fmt(r["review_score"]), fmt(r["ranked_track_s"]),
                    fmt(r["expected_track_s"]), fmt(r["all_hidden_s"]), fmt(r["aligned_3deg_s"]), fmt(r["hidden_3deg_pct"]),
                    fmt(r["mean_aligned_error_deg"]), fmt(r["team_blind_track_s"]), link(r, "Open replay")]
                   for r in players if r["rank"] is not None]
    split = summary["split_half"]
    repeatability = (f'Player ranks across independent halves had a Spearman correlation of {split["spearman_rho"]:.2f} '
                     f'across {split["profiles_ranked_in_both"]} eligible profiles.' if split["spearman_rho"] is not None else "")
    def clip_table(items):
        return table(["Player","Opponent","Map","Start","Tracking s","Host mean error","Camera error","Recent team sight s",
                      "After team occlusion s","Replay"],
            [[escape(c["player"]), escape(c["opponent"]), escape(c["map"]), clock(c["start_s"]), fmt(c["duration_s"]),
              fmt(c["mean_error_deg"]) + "°", camera_error(c), fmt(c["recent_team_sight_s"]), fmt(c["team_hidden_3s_track_s"]),
              f'<a href="{escape(c["viewer"], quote=True)}">Open replay</a>'] for c in items],
            [f' data-game="{escape(c["game_id"], quote=True)}" data-slot="{c["slot"]}"' for c in items])

    html = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Through-wall aim review</title><style>
body{{font:16px/1.45 Inter,system-ui,sans-serif;color:#19272c;background:#fafbf9;max-width:94rem;margin:2rem auto;padding:0 1rem}}
h1,h2{{line-height:1.16}}p{{max-width:85ch}}a{{color:#07656b}}nav{{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem}}
nav a[aria-current]{{font-weight:bold;text-decoration-thickness:3px}}
section{{overflow-x:auto}}table{{border-collapse:collapse;font-size:.9rem;white-space:nowrap;font-variant-numeric:tabular-nums}}
td,th{{padding:.5rem .65rem;text-align:left;border-bottom:1px solid #d3d9d7}}th{{background:#e7f0eb}}input{{padding:.45rem;width:16rem;max-width:90%}}
</style><h1>Through-wall aim review</h1>
<p>{summary["games"]:,} verified games · {len(rows):,} player-games · {len(player_rows):,} ranked player profiles.
The review score estimates extra seconds of sustained, precise tracking per ten minutes with an occluded enemy.
Peers play the same map bytes, engine, mode, tick rate and variant radar setting.</p>
<p>On matched intervals, the recorded aim produced {summary["paired_track_s"]:,.1f} tracking seconds.
Substituting the same player's aim from two seconds earlier produced {summary["shifted_track_s"]:,.1f} seconds. {repeatability}
The study has no labeled cheating outcomes.</p>
<nav aria-label="Review tables"><a href="#games">Player-games</a><a href="#players">Players</a><a href="#cover">Longer occlusion</a><a href="#clips">All review clips</a></nav>
<p><label>Filter table <input type="search" id="filter" placeholder="Player or map"></label> <output id="matches"></output></p>
<section id="games"><h2>Player-games</h2><p>Hidden time counts each instant once. Aim ≤3° includes brief passes.
Tracking requires the reticle to follow a moving hidden opponent for at least half a second.
Team hidden shows tracked seconds after three seconds of continuous geometric cover from all living teammates, including the observer.
Camera error is the median angle to the drawn opponent's body center in the longest clip when original client samples cover at least half the interval and three time bins.</p>
{table(["Rank","Player","Map","Review score","Hidden s","Aim ≤3° s","% hidden time ≤3°","Tracking s","Peer expectation s","Team hidden s","Clips","Longest clip","Camera error"], game_rows)}
<p><a href="player-games.csv">All player-games with coverage and precision</a></p></section>
<section id="players"><h2>Players</h2><p>Players need three comparable games. Tracking and its peer expectation use the comparable games.
The hidden-time, precision and team-cover columns include all measured appearances. Mean error uses time within 3°. Unlinked profiles group by recorded name.
Shared names can represent multiple people.</p>
{table(["Rank","Player","Comparable games","Review score","Tracking s","Peer expectation s","All hidden s","Aim ≤3° s","% hidden time ≤3°","Mean error","Team hidden s","Top game"], player_rows)}
<p><a href="players.csv">All profile totals</a></p></section>
<section id="cover"><h2>Clips after three seconds of team occlusion</h2>
<p>Ordered by tracking time after the opponent had been behind cover for at least three seconds from every living teammate.</p>
{clip_table(sorted((c for c in clips if c["team_hidden_3s_track_s"] > 0), key=lambda c:-c["team_hidden_3s_track_s"]))}</section>
<section id="clips"><h2>Review clips</h2><p id="clip-scope" hidden><span></span> · <a href="#clips">Show every clip</a></p>
<p>Ordered by tracking duration. Recent team sight counts seconds during the clip when
at least one living teammate, including the observer, had a possible sight line in the prior three seconds.
Host error measures aim relative to the nearer of head and upper spine. Original camera error measures aim relative to body center.</p>
{clip_table(sorted(clips, key=lambda c: (-c["duration_s"], c["game_id"], c["start_tick"])))}
<p><a href="episodes.csv">Download all review clips</a></p></section>
<p>Host aim is sampled at 10 Hz. Voice, audio cues, spawn predictions and the player's exact screen remain unobserved.
The replay links select the observer and pause two seconds before the tracking interval.</p>
<script>
const input=document.querySelector('#filter'), sections=[...document.querySelectorAll('section')];
let lastSelection='';
function showTable() {{
 const [section,params]=location.hash.slice(1).split('?');
 const active=sections.find(s=>s.id===section) || sections[0];
 const selection=new URLSearchParams(params), game=active.id==='clips' && selection.get('game'), slot=selection.get('slot');
 if(game && location.hash!==lastSelection)input.value='';
 lastSelection=location.hash;
 const scope=document.querySelector('#clip-scope');
 scope.hidden=!game;
 for(const s of sections)s.hidden=s!==active;
 for(const a of document.querySelectorAll('nav a')){{
   if(a.hash==='#'+active.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }}
 const query=input.value.trim().toLowerCase();let count=0;
 for(const row of active.querySelectorAll('tbody tr')){{
   const inScope=!game || (row.dataset.game===game && row.dataset.slot===slot);
   if(game && inScope)scope.firstElementChild.textContent=row.cells[0].textContent+' on '+row.cells[2].textContent;
   row.hidden=!inScope || (Boolean(query) && !row.textContent.toLowerCase().includes(query));
   if(!row.hidden)count++;
 }}
 document.querySelector('#matches').textContent=count.toLocaleString()+(count===1?' row':' rows');
}}
input.addEventListener('input',showTable);window.addEventListener('hashchange',showTable);showTable();
</script></html>"""
    (out/"index.html").write_text(html, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run", type=Path, action="append", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=4)
    parser.add_argument("--client-camera", action="store_true", help="Check flagged clips against original local render samples")
    args = parser.parse_args()
    cases, rows, clips, failures, runs = {}, [], [], [], []
    duplicates = 0
    for run in args.run:
        metadata = json.loads((run/"run.json").read_bytes())
        failures.extend(playback_exclusion(run, metadata["port"], row) for row in metadata["failures"])
        runs.append({**{k: v for k, v in metadata.items() if k not in {"verified", "failures"}},
                     "verified_local_hosts": len(metadata["verified"]), "local_exclusions": len(metadata["failures"])})
        for item in metadata["verified"]:
            directory = run/"games"/item["key"]
            game = json.loads((directory/"game.json").read_bytes())
            case = directory, game, metadata["category"], args.client_camera
            prior = cases.get(game["match_id"])
            if prior:
                duplicates += 1
            if not prior or game["ticks"]/game["hz"] > prior[1]["ticks"]/prior[1]["hz"]:
                cases[game["match_id"]] = case
    with ProcessPoolExecutor(args.jobs) as pool:
        for result, evidence, failure in pool.map(score_case, cases.values(), chunksize=2):
            if failure:
                failures.append(failure)
            rows.extend(result)
            clips.extend(evidence)
    if not rows:
        raise SystemExit(f"No verified player-games could be measured. First exclusions: {failures[:3]}")
    careers = rank(rows, clips)
    good = {r["game_id"] for r in rows}
    games = [g for _, g, _, _ in cases.values() if g["game_id"] in good]
    covered = [c for c in clips if c.get("camera_status") == "covered"]
    summary = dict(runs=runs, games=len(games), player_games=len(rows), profiles=len(careers),
        ranked_player_games=sum(r["rank"] is not None for r in rows), ranked_profiles=sum(r["rank"] is not None for r in careers),
        duplicate_matches=duplicates, failures=failures, maps=len({g["map_sha256"] for g in games}),
        split_half=split_half(rows),
        replay_ticks=sum(g["ticks"] for g in games), matched_hashes=sum(g["verification"]["hash_checks"] for g in games),
        episodes=len(clips), games_with_episodes=len({c["game_id"] for c in clips}),
        player_games_with_episodes=sum(r["episodes"] > 0 for r in rows),
        episodes_with_3s_team_cover=sum(1 for c in clips if c["team_hidden_3s_track_s"] > 0),
        camera_statuses=dict(Counter(c.get("camera_status","unchecked") for c in clips)),
        covered_camera_center_within_3deg=sum(c["camera_median_center_deg"] <= 3 for c in covered),
        **{key:round(sum(r[key] for r in rows), 3) for key in (
            "hidden_s","aligned_1deg_s","aligned_3deg_s","aligned_5deg_s","tracked_s","paired_track_s","shifted_track_s",
            "own_blind_track_s","team_blind_track_s","recent_self_sight_track_s","recent_team_sight_track_s",
            "opponent_alive_s","classified_s","all_opponents_classified_s","uncertain_s","enemy_radar_s")})
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    write_csv(out/"player-games.csv", rows, ["rank", "player", "map", "review_score", "hidden_s", "aligned_3deg_s",
        "tracked_s", "expected_track_s", "team_blind_track_s", "rank_status", "review_link"])
    write_csv(out/"players.csv", careers, ["rank", "player", "games", "ranked_games", "review_score", "all_tracked_s",
        "identity_basis", "review_link"])
    write_csv(out/"episodes.csv", sorted(clips, key=lambda r: (-r["duration_s"], r["game_id"], r["start_tick"])),
        ["game_id", "player", "opponent", "map", "start_s", "duration_s", "mean_error_deg", "viewer"])
    (out/"summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    html_report(out, rows, careers, clips, summary)
    print(f'{len(games)} distinct matches, {len(rows)} player-games, {len(clips)} episodes, {len(failures)} excluded.')


if __name__ == "__main__":
    main()
