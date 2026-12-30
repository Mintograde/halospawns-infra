"""Join selected H1 statistics and sparse host observations. All coordinates are Halo xyz."""
from bisect import bisect_left, bisect_right
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from math import dist
import json
import random

SCHEMA = "halospawns.tactics.v1"
LAYERS = ("spawns", "threats", "items", "grenades")
ITEM = {1: "camo", 2: "overshield", 4: "rockets", 8: "sniper"}
# One immutable asset per layer. Keep sampling independent of slot, time and outcome.
LIMITS = {"spawns": 90000, "threats": 100000, "items": 14000, "grenades": 24000}


def evidence_ticks(inputs, stride):
    ticks = {row[0] for row in inputs["deaths"] + inputs["spawns"]}
    for metrics in inputs["series"].values():
        for name in ("received", "camo", "overshield"):
            ticks.update(t for t, _ in metrics[name] or [])
    return sorted({frame for t in ticks for frame in (t // stride, (t - 1) // stride) if frame >= 0})


def point(p):
    return [round(x, 3) for x in p] if p is not None else None


class SpawnItems:
    """Track pad availability separately from the first ground-to-inventory transfer."""

    def __init__(self, raw, fps):
        self.launchers = {}
        self.pickups = set()
        # The native interval follows the same object even when a blast moves it.
        # Only a holder observed at its exclusive end can take this spawn. A gap,
        # disappearance or later drop cannot create a second opportunity.
        self.first_pickups = {(end, handle) for _, code, handle, _, end in raw["placements"]
                              if code == 4}
        self.first_moves = set()
        remaining = {(code, handle): (start, pos, end)
                     for start, code, handle, pos, end in raw["placements"]}
        for frame, code, handle, origin, target in raw["moves"]:
            key = code, handle
            if key not in remaining:
                continue
            start, pad, end = remaining[key]
            if not start < frame < end:
                continue
            # Gravity can settle a new item vertically. At 120 Hz a weapon can
            # also snap sideways by ~0.09 units as it comes to rest on the floor.
            # Limit this exception to the initial settling frames.
            if frame - start <= max(1, fps // 20):
                horizontal = dist(origin[:2], target[:2])
                dz = target[2] - origin[2]
                if dist(pad, target) <= 0.15 and (
                    (horizontal <= 0.002 and dz < 0)
                    or (code in (4, 8) and 0.08 <= horizontal <= 0.10 and 0.01 <= dz <= 0.02)
                ):
                    continue
            # Even an unattributed or slow displacement ends pad availability.
            del remaining[key]
            if dist(origin, pad) <= 0.15:
                self.first_moves.add((frame, code, handle))
            if code == 4:
                self.launchers[start, tuple(pad)] = frame
        for (code, handle), (start, pad, end) in remaining.items():
            if code == 4:
                self.launchers[start, tuple(pad)] = end
                self.pickups.add((end, handle))

    def available(self, start, pad, frame):
        return start <= frame < self.launchers.get((start, tuple(pad)), start)


class World:
    def __init__(self, raw, inputs, stride):
        self.stride = stride
        self.rate = inputs["rate"]
        self.spawn_items = SpawnItems(raw, self.rate // stride)
        self.stop = inputs["stop"]
        self.deaths = defaultdict(list)
        for tick, _, victim, *_ in inputs["deaths"]:
            self.deaths[victim].append(tick)
        self.frames = defaultdict(dict)
        self.times = defaultdict(list)
        self.teams = {}
        self.rockets = []
        last = {}
        for frame, segment, slot, body, team, pos, camo, os, rocket in raw["players"]:
            t = frame * stride
            if t < inputs["start"] or t >= inputs["stop"]:
                continue
            if inputs["teams"] and team is not None and 0 <= team < 16:
                self.teams[slot] = team
            value = (segment, body, pos, camo, os, rocket)
            self.frames[slot][t] = value
            self.times[slot].append(t)
            if slot in last:
                prior = last[slot]
                # A fresh body carrying a starting weapon is not a pickup.
                if rocket is not None and prior[:2] == value[:2] and rocket != prior[5]:
                    self.rockets.append((t, slot, "rockets"))
            last[slot] = value

    def at(self, slot, tick):
        return self.frames[slot].get((tick // self.stride) * self.stride)

    def route(self, slot, tick, life=None):
        # One-second samples. A discontinuity, another life, or missing position
        # leaves a gap. A cycle can include multiple separate lives.
        times = self.times[slot]
        result = []
        for i in range(-15, 16):
            target = tick + i * self.rate
            if target >= self.stop:
                break
            j = bisect_right(times, target) - 1
            if j < 0 or target - times[j] > self.rate // 2:
                continue
            deaths = self.deaths[slot]
            if bisect_right(deaths, target) > bisect_left(deaths, times[j]):
                continue
            sample = self.frames[slot][times[j]]
            if life is not None and sample[:2] != life:
                continue
            result.append([i, *sample[2], *sample[:2]])
        # Keep continuity labels local to this path. Never expose simulation object ids.
        group, prev = 0, None
        path = []
        for r in result:
            if not prev or prev[4:] != r[4:] or prev[0]+1 != r[0] or dist(prev[1:4], r[1:4]) > 8:
                group += 1
            path.append([*r[:4], group])
            prev = r
        return path


def spawn_rows(inputs, world):
    rows = []
    partial = not (inputs["spawn_complete"] and inputs["death_complete"] and inputs["stable"])
    if not inputs["stable"]:
        return rows, True
    rate = world.rate
    per_slot, deaths, kills = defaultdict(list), defaultdict(list), defaultdict(list)
    for event in inputs["spawns"]:
        per_slot[event[1]].append(event)
    for t, k, v, kind, *_ in inputs["deaths"]:
        deaths[v].append(t)
        if kind == "kill":
            kills[k].append(t)
    for slot, births in per_slot.items():
        stats = inputs["series"].get(str(slot))
        if not stats:
            partial = True
            continue
        for j, (t, _, body, index, chance, flagged) in enumerate(births):
            # Require a preceding observed death, including for late joiners.
            if not j or bisect_left(deaths[slot], t) == bisect_left(deaths[slot], births[j-1][0]):
                if j:
                    partial = True
                continue
            if index is None or not 0 <= index < len(inputs["points"]):
                partial = True
                continue
            limit = births[j+1][0] if j+1 < len(births) else inputs["stop"]
            ds = deaths[slot]
            start = bisect_left(ds, t)
            end = bisect_left(ds, limit)
            if end - start > 1 or (end == start and limit != inputs["stop"]):
                partial = True
                continue
            death = ds[start] if end > start else None
            # An incomplete death ledger cannot establish a negative result.
            # Spawn probability coverage is independent of life boundaries.
            bounded = inputs["death_complete"]
            stop = death if death is not None else limit - 1
            complete = death is not None and bounded
            count = bisect_right(kills[slot], stop) - bisect_left(kills[slot], t)
            def delay(key):
                events = stats[key]
                if events is None or not bounded:
                    return None
                i = bisect_left(events, [t])
                return (events[i][0]-t)/rate if i < len(events) and events[i][0] <= stop else None
            mates = []
            alive = world.at(slot, t)
            if inputs["teams"] and slot in world.teams and alive and alive[1] == body and world.stride == 1:
                for other, team in world.teams.items():
                    if other == slot or team != world.teams[slot]:
                        continue
                    prev, now = world.at(other, t-1), world.at(other, t)
                    if prev and now and prev[:2] == now[:2]:
                        mates.append([other, now[2]])
            elif inputs["teams"]:
                partial = True
            duration = (stop-t)/rate
            received = delay("received")
            damaged = (received <= 2 if received is not None else False
                       if bounded and stats["received"] is not None and (complete or duration >= 2) else None)
            if stats["received"] is None or stats["dealt"] is None or flagged is None:
                partial = True
            rows.append(dict(slot=slot, t=t, at=point(inputs["points"][index]), index=index,
                             chance=chance, random=flagged, mates=mates, damaged=damaged,
                             received=received, dealt=delay("dealt"), observed=duration if bounded else None,
                             life=duration if complete else None, kills=count if complete else None,
                             scored=True if bounded and count else False if complete else None,
                             deaths=[duration <= n if complete else False
                                     if bounded and duration >= n else None
                                     for n in (3, 5, 10)]))
    return rows, partial


def item_rows(inputs, raw, world):
    rate = world.rate
    partial = world.stride != 1 or not inputs["death_complete"] or not inputs["stable"]
    pickups = list(world.rockets)
    rows, cycles = [], defaultdict(list)
    for slot, metrics in inputs["series"].items():
        for item in ("camo", "overshield"):
            if metrics[item] is None:
                partial = True
            for tick, delta in metrics[item] or []:
                if delta == 1:
                    pickups.append((tick, int(slot), item))
                else:
                    partial = True
    for tick, slot, item in pickups:
        alive = world.at(slot, tick)
        if not alive:
            partial = True
            continue
        row = dict(kind="pickup", item=item, slot=slot, at=alive[2], t=tick,
                   path=world.route(slot, tick, alive[:2]))
        if item == "rockets":
            transfer = (tick // world.stride, alive[5])
            row["on_pad"] = transfer in world.spawn_items.pickups
            row["first_pickup"] = transfer in world.spawn_items.first_pickups
        rows.append(row)
    for frame, code, pad in raw["cycles"]:
        t = frame * world.stride
        name = ITEM[code]
        cycles[name].append((t, pad))
        for slot in world.times:
            path = world.route(slot, t)
            if path:
                rows.append(dict(kind="cycle", item=name, slot=slot, t=t, at=pad, path=path))
    for t, k, v, kind, _, kpos, vpos in inputs["deaths"]:
        if kind == "kill" and kpos:
            state = world.at(k, t-1)
            if state:
                for index, item in [(3, "camo"), (4, "overshield")]:
                    if state[index] is None:
                        partial = True
                    if state[index]:
                        rows.append(dict(kind="active", item=item, slot=k, at=point(kpos), t=t))
        if not vpos:
            partial = True
            continue
        state = world.at(v, t-1)
        if state and state[5] is not None:
            rows.append(dict(kind="loss", item="rockets", slot=v, at=point(vpos), t=t))
        for item, pads in cycles.items():
            # Count a death at most once per item even when several pads fire at once.
            near = [(abs(t-c), c, p) for c, p in pads if abs(t-c) <= 15*rate]
            if not near:
                continue
            _, cycle, pad = min(near, key=lambda x: (x[0], dist(vpos, x[2])))
            rows.append(dict(kind="death", item=item, slot=v, t=t, at=point(vpos),
                             offset=(t-cycle)/rate))
            if not state:
                continue
            # A failed approach is a recorded movement toward this pad, ending
            # nearby before this player acquired the item. No intent is inferred.
            for _, cycle, pad in sorted(near):
                if not -5*rate <= t-cycle <= 10*rate or dist(pad, vpos) > 3:
                    continue
                if item == "rockets" and not world.spawn_items.available(
                        cycle // world.stride, pad, t // world.stride):
                    continue
                path = world.route(v, t-1, state[:2])
                path = [r for r in path if -5 <= r[0] <= 0]
                if (not path or not any(dist(pad, r[1:4]) > dist(pad, vpos)+1 for r in path)
                        or any(s == v and name == item and cycle <= tick <= t
                               for tick, s, name in pickups)):
                    continue
                rows.append(dict(kind="failed", item=item, slot=v, t=t, at=point(vpos), path=path))
                break
    return rows, partial


def grenade_type(tag):
    for kind in ("frag", "plasma"):
        if tag and tag.lower().endswith(kind + " grenade"):
            return kind
    return None


def grenade_rows(inputs, raw, world):
    rows, flights = [], defaultdict(list)
    rate = world.rate
    partial = raw["partial"] or not inputs["death_complete"] or world.stride != 1
    for f in raw["throws"]:
        path = f["path"]
        t = f["start"] * world.stride
        end = f["end"] * world.stride if f["end"] is not None else None
        r = dict(kind="throw", type=f["kind"], slot=f["slot"], at=path[0], t=t,
                 path=path, blast=path[-1] if end is not None else None,
                 attached=f["attached"], moved=[], hits=[], kills=0)
        if f.get("thrower_z") is not None:
            r["thrower_z"] = f["thrower_z"]
        rows.append(r)
        if end is not None:
            flights[end].append(r)
        if end is None or f["slot"] is None:
            partial = True

    def nearby(t, pos):
        if pos is None:
            return []
        # A hit and disappearance can straddle one 30 Hz frame.
        return [r for q in range(t-rate//30, t+rate//30+1) for r in flights.get(q, [])
                if dist(r["blast"], pos) <= 3.5]

    lethal = set()
    for t, k, v, kind, tag, _, pos in inputs["deaths"]:
        grenade = grenade_type(tag)
        if kind != "kill" or not grenade or not pos:
            continue
        # Preserve lethal hits even if the recording cannot resolve the throw.
        # A same-tick vitality delta can include other damage, so the amount
        # remains an estimate and is counted only once per victim.
        received = inputs["series"].get(str(v), {}).get("received") or []
        i = bisect_left(received, [t])
        damage = received[i][1] if i < len(received) and received[i][0] == t else None
        rows.append(dict(kind="kill", type=grenade, slot=k, at=point(pos), t=t, damage=damage))
        lethal.add((t, v))
        candidates = [r for r in nearby(t, pos) if r["type"] == grenade and r["slot"] == k]
        if len(candidates) == 1:
            candidates[0]["kills"] += 1
        else:
            partial = True

    pairs = {(k, v, grenade_type(tag)) for k, v, tag in inputs["grenade_pairs"]}
    for s, metrics in inputs["series"].items():
        slot = int(s)
        if metrics["received"] is None:
            partial = True
        for t, damage in metrics["received"] or []:
            p = world.at(slot, t) or world.at(slot, t-1)
            if not p or (t, slot) in lethal:
                continue
            candidates = nearby(t, p[2])
            if len(candidates) == 1:
                r = candidates[0]
                if (r["slot"], slot, r["type"]) in pairs:
                    if len(r["hits"]) < 160:
                        r["hits"].append([p[2], damage])
                    else:
                        partial = True
    link_tricks(raw["moves"], world.spawn_items, nearby, rate, world.stride)
    return rows, partial


def link_tricks(moves, spawn_items, nearby, rate, stride):
    # A uniquely timed blast is evidence of a possible trick. Follow only
    # that first impulse, stopping at a gap or another nearby explosion.
    moving = {}
    fps = rate // stride
    for frame, code, handle, origin, target in moves:
        key = (code, handle)
        if (frame, code, handle) in spawn_items.first_moves:
            candidates = nearby(frame * stride, origin)
            if len(candidates) == 1 and dist(origin, target)*fps >= 1:
                r = candidates[0]
                if not any(m[0] == ITEM[code] for m in r["moved"]):
                    path = [origin, target]
                    r["moved"].append([ITEM[code], path])
                    moving[key] = frame, frame, path, r
        elif key in moving:
            last, start, path, throw = moving[key]
            if (frame != last + 1 or frame-start >= fps*2
                    or any(r is not throw for r in nearby(frame * stride, origin))):
                del moving[key]
                continue
            if (frame-start) % (fps//10) == 0:
                path.append(target)
            else:
                path[-1] = target
            moving[key] = frame, start, path, throw


def build_layers(raw, inputs, stride, has_pads):
    world = World(raw, inputs, stride)
    layers, partial = {}, {}
    layers["spawns"], partial["spawns"] = spawn_rows(inputs, world)
    layers["threats"] = [dict(t=t, slot=k, victim=v, at=point(a), target=point(b), weapon=w)
                         for t, k, v, kind, w, a, b in inputs["deaths"]
                         if kind == "kill" and a and b]
    partial["threats"] = not inputs["death_complete"] or any(
        kind == "kill" and (not a or not b or not w)
        for _, _, _, kind, w, a, b in inputs["deaths"])
    layers["items"], partial["items"] = item_rows(inputs, raw, world)
    partial["items"] |= not has_pads or raw.get("gaps", False)
    layers["grenades"], partial["grenades"] = grenade_rows(inputs, raw, world)
    return layers, {k: int(v or not inputs["full"]) for k, v in partial.items()}


def result(games, observed, partial, totals, groups, rate=None):
    return {"schema_id": SCHEMA, "games": games, "observed": observed, "groups": groups,
            "partial": partial, "totals": totals, "tick_rate": rate}


def publish_layer(rows, layer, publish):
    # Further reduce unusually large documents without selecting by outcome.
    while len(rows) > 160000 or len(json.dumps(rows, separators=(",", ":"))) > 28 << 20:
        rows = random.Random(layer).sample(rows, len(rows)//2)
    return publish(rows, SCHEMA + "." + layer)


def game_product(raw, inputs, stride, has_pads, publish):
    if not inputs:
        return result(1, 0, dict.fromkeys(LAYERS, 1), dict.fromkeys(LAYERS, 0), {})
    layers, partial = build_layers(raw, inputs, stride, has_pads)
    totals = {k: len(rows) for k, rows in layers.items()}
    groups = {k: publish_layer(rows, k, publish) for k, rows in layers.items() if rows}
    return result(1, 1, partial, totals, groups, inputs["rate"])


def map_row(row, teams, winner):
    # Retain both sides of a kill for the direction switch. Strip game-specific
    # player slots, clock, and spawn index (map points are grouped by xyz).
    def side(slot):
        team = teams.get(slot)
        return [team, None if winner is None or team is None else team == winner]
    row["side"] = side(row.pop("slot"))
    if "victim" in row:
        row["other"] = side(row.pop("victim"))
    if "mates" in row:
        row["mates"] = [[None, p] for _, p in row["mates"]]
    row.pop("t", None)
    row.pop("index", None)
    return row


def scope_product(lease, command, read_field, publish):
    after = None
    games = observed = 0
    totals = dict.fromkeys(LAYERS, 0)
    partial = dict.fromkeys(LAYERS, 0)
    buckets = {k: [] for k in LAYERS}
    rng = {k: random.Random(k) for k in LAYERS}
    with ThreadPoolExecutor(max_workers=8) as pool:
        while True:
            page = command("inputs", lease=lease, after=after, representation="tactics")
            if page.get("superseded"):
                return None
            if page.get("waiting"):
                command("retry", lease=lease, reason="waiting_for_source")
                return None
            for game in page["games"]:
                games += 1
                product = game["product"]
                if not product:
                    for key in LAYERS:
                        partial[key] += 1
                    continue
                observed += product["observed"]
                teams = dict(game["slots"])
                for key in LAYERS:
                    ref = product["groups"].get(key)
                    truncated = ref and product["totals"][key] > ref["rows"]
                    partial[key] += int(bool(product["partial"][key] or truncated))
                refs = product["groups"]
                jobs = {k: pool.submit(read_field, ref, SCHEMA+"."+k) for k, ref in refs.items()}
                for key, job in jobs.items():
                    rows = job.result()
                    bucket = buckets[key]
                    for row in rows:
                        if row["slot"] is not None and row["slot"] not in teams:
                            continue
                        if key == "threats" and row["victim"] not in teams:
                            continue
                        totals[key] += 1
                        if len(bucket) < LIMITS[key]:
                            bucket.append(map_row(row, teams, game["winner"]))
                        else:
                            index = rng[key].randrange(totals[key])
                            if index < len(bucket):
                                bucket[index] = map_row(row, teams, game["winner"])
            after = page["next"]
            if after is None:
                break
    groups = {k: publish_layer(rows, k, publish) for k, rows in buckets.items() if rows}
    return result(games, observed, partial, totals, groups)
