"""Attach team membership only when the recorded player counters recover team score."""


def score_config(evidence):
    return {"ctf": evidence["mode"] == "ctf" and not evidence["pb2"],
            "frame_clock": evidence["pb2"]}


def compact_points(points):
    """Keep regularly advancing objective clocks small without losing a single tick."""
    if len(points) < 1024:
        return points
    packed = []
    index = 0
    while index < len(points):
        tick, value = points[index]
        stop = index + 1
        if value is not None and stop < len(points) and points[stop][1] is not None:
            stride, step = points[stop][0] - tick, points[stop][1] - value
            while (stop < len(points) and points[stop][0] == tick + (stop-index)*stride
                   and points[stop][1] == value + (stop-index)*step):
                stop += 1
            if stop - index >= 4:
                packed.append([tick, value, stride, step, stop-index])
                index = stop
                continue
        packed.append([tick, value])
        index += 1
    return packed


def score_product(observed, evidence):
    product = {"schema_id": "halospawns.scoreTimeline.v1", **observed, "team_slots": {}}
    roster = evidence.get("players") or {}
    # The catalog roster excludes the Xbox hostman. Its derived flag can
    # change on a late snapshot even though that slot is still the dummy.
    if roster:
        product["players"] = {s: p for s, p in observed["players"].items() if s in roster}
    players = product["players"]
    product["players"] = {s: compact_points(points) for s, points in players.items()}
    if not players:
        product["start_tick"] = product["end_tick"] = None
    finals = evidence.get("team_finals") or {}
    if not (evidence.get("stable") and evidence.get("teams_enabled")
            and evidence["mode"] in ("slayer", "2", "ctf", "oddball")
            and finals and players and players.keys() == roster.keys()):
        return product
    # Slayer adjustments, CTF captures and Oddball scoring ticks each credit
    # the player and their then-team. Missing snapshots remain gaps in the chart.
    groups = {team: [] for team in finals}
    for slot, points in players.items():
        team, final = roster[slot][:2]
        if str(team) not in groups or not points or final is None or points[-1][1] != final:
            return product
        groups[str(team)].append(int(slot))
    if all(sum(players[str(s)][-1][1] for s in slots) == finals[t] for t, slots in groups.items()):
        product["team_slots"] = {t: sorted(slots) for t, slots in groups.items()}
    return product
