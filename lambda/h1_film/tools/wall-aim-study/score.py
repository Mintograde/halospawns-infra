"""Score the WAI1 host samples. Durations count observer time, unioned over enemies."""

import gzip
import struct

import numpy as np


ROW = np.dtype([
    ("slot", "<i4"), ("team", "<i4"), ("life", "<u4"), ("valid", "<u4"),
    ("clear", "<u4"), ("hidden", "<u4"), ("name", "V24"),
    ("eye", "<f4", 3), ("aim", "<f4", 3), ("head", "<f4", 3), ("chest", "<f4", 3),
])
DEAD = 0xFFFFFFFF
SAMPLE_HZ = 10
WINDOW = 5                # Five intervals, six consecutive observations.
MEMORY = 3 * SAMPLE_HZ
CONTROL_SHIFT = 2 * SAMPLE_HZ


def read_samples(file, game):
    with gzip.open(file, "rb") as stream:
        data = stream.read()
    magic, hz, step = struct.unpack_from("<4sii", data)
    if magic != b"WAI1" or hz != game["hz"] or hz not in (30, 120) or step != hz // SAMPLE_HZ:
        raise ValueError("Incompatible sample stream or clock")
    frames = (game["ticks"] + step - 1) // step
    slots = sorted(map(int, game["players"]))
    if not slots or slots[0] < 0 or slots[-1] >= 16:
        raise ValueError("Invalid dev roster")
    grid = np.zeros((frames, slots[-1] + 1), dtype=ROW)
    grid["slot"] = -1
    grid["life"] = DEAD
    grid["team"] = -1
    teams, radar = np.zeros((2, frames), dtype=bool)
    offset = 12
    for frame in range(frames):
        tick, team_mode, enemy_radar, count = struct.unpack_from("<4i", data, offset)
        if tick != frame * step or team_mode not in (0, 1) or enemy_radar not in (0, 1) or not 0 <= count <= len(slots):
            raise ValueError("Incomplete clock or invalid frame")
        offset += 16
        rows = np.frombuffer(data, dtype=ROW, count=count, offset=offset)
        offset += count * ROW.itemsize
        indices = rows["slot"].tolist()
        if len(set(indices)) != count or any(slot not in slots for slot in indices):
            raise ValueError("Duplicate or unbound simulation slot")
        grid[frame, indices] = rows
        teams[frame], radar[frame] = team_mode, enemy_radar
    if offset != len(data):
        raise ValueError("Unexpected bytes after last sampled frame")
    if np.any(grid["clear"] & grid["hidden"]):
        raise ValueError("Conflicting sight classification")
    for slot in slots:
        player = game["players"][str(slot)]
        present = grid["slot"][:, slot] != -1
        spellings = {bytes(name).decode("utf-16-le").split("\0")[0]
                     for name in np.unique(grid["name"][present, slot])}
        if spellings != {player["name"]} or np.any(teams[present] & (grid["team"][present, slot] != player["team"])):
            raise ValueError(f"Simulated identity differs from dev slot {slot}: {spellings!r}")
    return grid, teams, radar, step


def directions(vectors):
    length = np.linalg.norm(vectors, axis=1, keepdims=True)
    return np.divide(vectors, length, out=np.zeros_like(vectors), where=length > 1e-7)


def angle(a, b):
    # Inputs are unit vectors. The chord formula is accurate near zero degrees.
    return np.degrees(2 * np.arcsin(np.minimum(np.linalg.norm(a - b, axis=1) * 0.5, 1)))


def streak(mask, continuous):
    """Number of consecutive supported observations including the current one."""
    index = np.arange(len(mask))
    resets = np.where(~mask, index + 1, np.where(~continuous, index, 0))
    return index + 1 - np.maximum.accumulate(resets)


def tracking(hidden, continuous, eye, aim, head, chest):
    """Mark only the intervals belonging to qualifying half-second windows."""
    tracked = np.zeros(len(hidden), dtype=bool)
    best = np.full(len(hidden), 180.0)
    for anchor in (head, chest):
        relative = anchor - eye
        bearing = directions(relative)
        error = angle(aim, bearing)
        error[np.einsum("ij,ij->i", relative, relative) < 1e-10] = 180
        best = np.minimum(best, error)
        sustained = streak(hidden & (error <= 3), continuous) > WINDOW
        ends = np.flatnonzero(sustained)
        starts = ends - WINDOW
        # Hold the observer's position fixed to measure the target's contribution.
        old_from_new_eye = anchor[starts] - eye[ends]
        moved = (np.linalg.norm(anchor[ends] - anchor[starts], axis=1) >= 0.15)
        moved &= np.linalg.norm(old_from_new_eye, axis=1) > 1e-5
        moved &= angle(directions(old_from_new_eye), bearing[ends]) >= 3
        gain = angle(aim[starts], bearing[ends]) - error[ends]
        ends = ends[moved & (gain >= 2)]
        for offset in range(1, WINDOW + 1):
            tracked[ends - offset] = True
    return tracked, best


def same_life(rows):
    """Continuity into each sample, including a guard for teleports and roster gaps."""
    ok = (rows["valid"] != 0) & (rows["life"] != DEAD)
    step = np.linalg.norm(np.diff(rows["eye"], axis=0), axis=1)
    return np.r_[False, ok[:-1] & ok[1:] & (rows["life"][:-1] == rows["life"][1:]) & (step <= 1.0)]


def episodes(mask):
    edges = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return zip(edges[::2], edges[1::2])


def recent_sight(observer, target, continuous, clear):
    """Possible visual cue within 3 s, for this witness and target life."""
    delta = (target["head"].astype(float) + target["chest"])/2 - observer["eye"]
    facing = np.einsum("ij,ij->i", directions(observer["aim"]), directions(delta)) >= 0.5  # 60 degrees
    idx = np.arange(len(clear))
    last_cue = np.maximum.accumulate(np.where(clear & facing, idx, -MEMORY-1))
    last_break = np.maximum.accumulate(np.where(~continuous, idx, 0))
    return (last_cue >= last_break) & (idx - last_cue <= MEMORY)


def review_url(replay, slot, tick, hz):
    return f"https://dev.halospawns.com/viewer/replay/{replay}?time={max(0, tick - 2*hz)}&player={slot}&autoplay=0"


def score_game(game, grid, teams, radar, step):
    frames = len(grid)
    slots = sorted(map(int, game["players"]))
    time = np.arange(frames) * step
    weight = np.minimum(step, game["ticks"] - time) / game["hz"]
    rows, clips = [], []
    alive = grid["life"] != DEAD
    valid = alive & (grid["valid"] != 0)
    active_radar = radar[(grid["slot"] >= 0).any(axis=1)]
    radar_setting = "mixed" if active_radar.any() and not active_radar.all() else ("on" if active_radar.any() else "off")
    continuous = {s: same_life(grid[:, s]) for s in slots}
    cues = {}
    for witness in slots:
        for other in slots:
            if other != witness:
                clear = valid[:, witness] & valid[:, other] & ((grid["clear"][:, witness] & (1 << other)) != 0)
                cues[witness, other] = recent_sight(grid[:, witness], grid[:, other],
                    continuous[witness] & continuous[other], clear)

    for slot in slots:
        player = game["players"][str(slot)]
        observer = grid[:, slot]
        eye = observer["eye"].astype(float)
        aim = directions(observer["aim"].astype(float))
        control = np.zeros_like(aim)
        control[CONTROL_SHIFT:] = aim[:-CONTROL_SHIFT]
        shift_ok = streak(valid[:, slot], continuous[slot]) > CONTROL_SHIFT
        masks = {field: np.zeros(frames, dtype=bool) for field in (
            "opponent_alive", "hidden", "clear", "uncertain", "tracked", "own_blind_track",
            "team_blind_track", "recent_self_sight_track", "recent_team_sight_track", "paired_track", "shifted_track")}
        closest = np.full(frames, np.inf)
        for other in slots:
            if other == slot:
                continue
            target = grid[:, other]
            enemy = ~teams | (observer["team"] != target["team"])
            available = alive[:, slot] & alive[:, other] & enemy
            measured = available & valid[:, slot] & valid[:, other]
            hidden = measured & ((observer["hidden"] & (1 << other)) != 0)
            clear = measured & ((observer["clear"] & (1 << other)) != 0)
            masks["opponent_alive"] |= available
            masks["hidden"] |= hidden
            masks["clear"] |= clear
            masks["uncertain"] |= available & ~hidden & ~clear
            if not hidden.any():
                continue
            unbroken = continuous[slot] & continuous[other]
            head, chest = target["head"].astype(float), target["chest"].astype(float)
            tracked, error = tracking(hidden, unbroken, eye, aim, head, chest)
            closest = np.minimum(closest, np.where(hidden, error, np.inf))
            # The control gets the same usable windows as its paired observation.
            paired = tracking(hidden & shift_ok, unbroken, eye, aim, head, chest)[0]
            shifted = tracking(hidden & shift_ok, unbroken, eye, control, head, chest)[0]
            masks["paired_track"] |= paired
            masks["shifted_track"] |= shifted
            masks["tracked"] |= tracked

            own_blind = streak(hidden, unbroken) > MEMORY
            team_hidden = hidden.copy()
            team_continuous = unbroken.copy()
            own_cue = cues[slot, other]
            team_cue = own_cue.copy()
            for mate in slots:
                if mate in (slot, other):
                    continue
                on_team = teams & (grid["team"][:, mate] == observer["team"])
                team_cue |= on_team & cues[mate, other]
                if game["players"][str(mate)]["team"] == player["team"]:
                    team_hidden &= ~teams | (grid["slot"][:, mate] >= 0)
                witnessing = on_team & alive[:, mate]
                team_hidden &= ~witnessing | (valid[:, mate] & ((grid["hidden"][:, mate] & (1 << other)) != 0))
                # A teammate who was dead for the whole lookback contributes no living sight line.
                team_continuous &= ~witnessing | continuous[mate]
            team_blind = streak(team_hidden, team_continuous) > MEMORY
            masks["own_blind_track"] |= tracked & own_blind
            masks["team_blind_track"] |= tracked & team_blind
            masks["recent_self_sight_track"] |= tracked & own_cue
            masks["recent_team_sight_track"] |= tracked & team_cue
            for start, end in episodes(tracked):
                span = slice(start, end)
                start_tick, end_tick = int(time[start]), int(time[end - 1] + step)
                clips.append(dict(game_id=game["game_id"], replay_id=game["replay_id"], map=game["map"],
                    slot=slot, player=player["name"], opponent_slot=other, opponent=game["players"][str(other)]["name"],
                    start_tick=start_tick, end_tick=end_tick, start_s=start_tick/game["hz"],
                    duration_s=weight[span].sum(), mean_error_deg=error[span].mean(), min_error_deg=error[span].min(),
                    mean_range_wu=np.linalg.norm(chest[span] - eye[span], axis=1).mean(),
                    recent_self_sight_s=weight[span][own_cue[span]].sum(),
                    recent_team_sight_s=weight[span][team_cue[span]].sum(),
                    own_hidden_3s_track_s=weight[span][own_blind[span]].sum(),
                    team_hidden_3s_track_s=weight[span][team_blind[span]].sum(), enemy_radar=bool(radar[span].any()),
                    viewer=review_url(game["replay_id"], slot, start_tick, game["hz"])))
        counts = {key + "_s": weight[mask].sum() for key, mask in masks.items()}
        aligned = closest <= 3
        rows.append(dict(game_id=game["game_id"], replay_id=game["replay_id"], match_id=game["match_id"],
            map=game["map"], map_sha256=game["map_sha256"], slot=slot, player=player["name"], player_id=player["player_id"],
            display=player["display"], linked=player["linked"], source_hz=game["hz"], profile=game["profile"],
            variant_radar=radar_setting,
            alive_s=weight[alive[:, slot]].sum(), classified_s=weight[masks["hidden"] | masks["clear"]].sum(),
            all_opponents_classified_s=weight[masks["opponent_alive"] & ~masks["uncertain"]].sum(),
            aligned_1deg_s=weight[closest <= 1].sum(), aligned_3deg_s=weight[aligned].sum(),
            aligned_5deg_s=weight[closest <= 5].sum(), error_degree_seconds=(closest[aligned]*weight[aligned]).sum(),
            enemy_radar_s=weight[alive[:, slot] & radar].sum(), **counts))
    return rows, clips
