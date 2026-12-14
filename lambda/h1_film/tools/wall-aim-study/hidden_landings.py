"""Extract observer-timed looks during continuous team occlusion in verified 2v2 films."""

import numpy as np

from score import DEAD, SAMPLE_HZ, directions, read_samples, same_life, streak


TURN = 6                 # Prior 0.6 s turns the reticle into a new direction.
HOLD = 3                 # Four samples span the 0.3 s settled window.
HISTORY = 15             # Last position at -1.5 s, velocity over the preceding 0.5 s.
COVER = 3 * SAMPLE_HZ    # Before the beginning of the turn.
REFRACTORY = 15
HIT_DEG = 3.0
GAIN_DEG = 5.0

LOOK = np.dtype([
    ("game", "<i4"), ("slot", "i1"), ("opponents", "i1", 2), ("frame", "<i4"), ("cover", "<i4"),
    ("look", "?"), ("snapshot", "?"),
    ("mate_alive", "?"), ("turn_deg", "<f4"), ("eye", "<f4", 3), ("motion", "<f4", 3),
    ("before_aim", "<f4", 3), ("aim", "<f4", (HOLD+1, 3)),
    ("bearing", "<f4", (2, HOLD+1, 3)), ("old_bearing", "<f4", (2, HOLD+1, 3)),
    ("forecast", "<f4", (2, HOLD+1, 3)), ("range_wu", "<f4", 2),
])


def degrees(a, b):
    """Angle between unit vectors, with arbitrary matching/broadcast leading axes."""
    return np.rad2deg(2*np.arcsin(np.minimum(1, np.linalg.norm(a-b, axis=-1)*0.5)))


def unit(v):
    length = np.linalg.norm(v, axis=-1, keepdims=True)
    return np.divide(v, length, out=np.zeros_like(v), where=length > 1e-7)


def looks_from_aim(aim, valid, continuous):
    """Pick the first settled frame after a turn without consulting any opponent."""
    t = np.arange(TURN, len(aim)-HOLD)
    amount = degrees(aim[t-TURN], aim[t])
    settled = np.ones(len(t), dtype=bool)
    for step in range(1, HOLD+1):
        settled &= degrees(aim[t], aim[t+step]) <= 3
    eligible = settled & (amount >= 15) & (streak(valid, continuous)[t+HOLD] >= TURN+HOLD+1)
    # A slow continuous pan must not create a new landing every cooldown.
    onsets = t[eligible & ~np.r_[False, eligible[:-1]]] if len(t) else t
    picked = []
    for frame in onsets:
        if not picked or frame-picked[-1] >= REFRACTORY:
            picked.append(frame)
    picked = np.asarray(picked, dtype=np.intp)
    return picked, degrees(aim[picked-TURN], aim[picked])


def team_cover(grid, slot, mate, enemies, radar, teams):
    """Duration both current enemy lives have been fully behind living teammates' cover."""
    observer, ally = grid[:, slot], grid[:, mate]
    living_ally = ally["life"] != DEAD
    visible_bits = sum(1 << e for e in enemies)
    supported = ((observer["valid"] != 0) & (observer["life"] != DEAD) & (ally["slot"] >= 0)
                 & teams & ~radar & ((observer["hidden"] & visible_bits) == visible_bits))
    supported &= ~living_ally | ((ally["valid"] != 0) & ((ally["hidden"] & visible_bits) == visible_bits))
    continuity = same_life(observer) & (~living_ally | same_life(ally))
    for enemy in enemies:
        other = grid[:, enemy]
        supported &= (other["valid"] != 0) & (other["life"] != DEAD)
        continuity &= same_life(other)
    return streak(supported, continuity)


def extract_game(data):
    game_no, directory, game = data
    grid, teams, radar, _ = read_samples(directory/"samples.gz", game)
    players = game["players"]
    slots = sorted(map(int, players))
    if len(slots) != 4 or not teams[(grid["slot"] >= 0).any(axis=1)].all():
        raise ValueError("Hidden landings require a verified 2v2 team game")
    body = (grid["head"].astype(np.float64) + grid["chest"]) / 2
    arrays, count = [], 0
    for slot in slots:
        friends = [s for s in slots if players[str(s)]["team"] == players[str(slot)]["team"]]
        enemies = [s for s in slots if s not in friends]
        if len(friends) != 2:
            raise ValueError("Simulated roster lacks two balanced teams")
        mate = next(s for s in friends if s != slot)
        observer = grid[:, slot]
        aim = directions(observer["aim"].astype(np.float64))
        eye = observer["eye"].astype(np.float64)
        valid = (observer["valid"] != 0) & (observer["life"] != DEAD)
        landings, _ = looks_from_aim(aim, valid, same_life(observer))
        count += len(landings)
        # Independent one-second sampling of real alternative enemy positions.
        phase = (int(game["match_id"][-8:], 16) + slot*3) % SAMPLE_HZ
        clock = np.arange(phase, len(grid)-HOLD, SAMPLE_HZ)
        frames = np.union1d(landings, clock)
        covered = team_cover(grid, slot, mate, enemies, radar, teams)
        ok = covered[frames+HOLD] >= TURN+COVER+HOLD+1
        frames = frames[ok]
        windows = frames[:, None] + np.arange(HOLD+1)
        result = np.zeros(len(frames), dtype=LOOK)
        result["game"], result["slot"], result["opponents"] = game_no, slot, enemies
        result["frame"], result["cover"] = frames, covered[frames]-1
        result["turn_deg"] = degrees(aim[frames-TURN], aim[frames])
        result["look"], result["snapshot"] = np.isin(frames, landings), frames % SAMPLE_HZ == phase
        result["eye"], result["motion"] = eye[frames], eye[frames]-eye[frames-TURN]
        result["before_aim"], result["aim"] = aim[frames-TURN], aim[windows]
        result["mate_alive"] = grid["life"][frames, mate] != DEAD
        for j, enemy in enumerate(enemies):
            pos = body[:, enemy]
            old, earlier = pos[frames-HISTORY], pos[frames-HISTORY-5]
            velocity = (old-earlier) / 5
            predicted = old[:, None] + velocity[:, None]*(HISTORY+np.arange(HOLD+1))[None, :, None]
            target = pos[windows]-eye[windows]
            result["bearing"][:, j] = unit(target)
            result["old_bearing"][:, j] = unit(old[:, None]-eye[windows])
            result["forecast"][:, j] = unit(predicted-eye[windows])
            result["range_wu"][:, j] = np.linalg.norm(target, axis=-1).mean(axis=1)
        # Near-coincident predictions have no defined bearing.
        fields = ("bearing", "old_bearing", "forecast")
        good = np.logical_and.reduce([np.all(np.linalg.norm(result[f], axis=-1) > 0.99, axis=(1, 2)) for f in fields])
        arrays.append(result[good])
    return np.concatenate(arrays), count


def measures(aim, looks):
    """Both real and counterfactual trials select the best of the same two opponents."""
    gaze = aim[..., None, :, :]
    actual = degrees(gaze, looks["bearing"])
    old = degrees(gaze, looks["old_bearing"])
    forecast = degrees(gaze, looks["forecast"])
    gain = np.minimum(old, forecast) - actual
    margin = gain.min(axis=-1)
    worst = actual.max(axis=-1)
    eligible_error = np.where(margin >= GAIN_DEG, worst, np.inf)
    prediction = np.minimum(old.max(axis=-1), forecast.max(axis=-1)).min(axis=-1)
    return eligible_error, worst, margin, prediction


def choice_value(worst, prediction, width=10):
    """Signed preference for today's nearer real position over the nearer simple prediction."""
    actual = worst.min(axis=-1)
    return np.maximum(0, 1-actual/width) - np.maximum(0, 1-prediction/width)
