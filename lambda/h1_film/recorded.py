"""Versioned film evidence; never infer player identities from display names."""

from __future__ import annotations

import struct
import re
from collections import Counter
from datetime import UTC, datetime, timedelta
from pathlib import Path

RECORDED_PROFILES = ("h1-performance-beta4-p9803-wasm-v1", "h1-performance-beta5-p9818-wasm-v1",
                     "h1-performance-beta6-p9839-wasm-v1", "h1-performance-beta7-p9844-wasm-v1", "h1-performance-beta8-p9848-wasm-v1", "h1-performance-beta9-p9871-wasm-v1")


def validate_roster_recovery(value: dict, *, engine_profile: str, ticks: int,
                            player_count: int, exporter: int) -> None:
    players = value["recovered_players"]
    if (
        engine_profile != "h1-performance-beta5-p9818-wasm-v1" or exporter < 12
        or value["schema"] != "halospawns.h1InitialRosterRecovery.v1"
        or value["recorded_player_count"] != 8
        or not 9 <= value["initial_player_count"] == player_count <= 16
        or value["initial_remote_mask"] != (1 << player_count) - 1
        or [p["slot"] for p in players] != list(range(8, player_count))
        or len({p["team"] for p in players}) != len(players)
        or any(not 0 <= p["first_source_tick"] <= p["last_source_tick"] < ticks
               or p["player_handle"] & 65535 != p["slot"]
               or p["player_handle"] >> 16 == 0 for p in players)
    ):
        raise ValueError("Invalid recovered initial roster")


def validate_network_host(value: dict, *, engine_profile: str, player_count: int,
                          roster_recovery: dict | None = None, exporter: int = 1) -> None:
    if isinstance(value, dict) and value.get("provenance") == "initial_fnet_bot_roster_v1":
        validate_bot_network_host(value, engine_profile=engine_profile,
                                  player_count=player_count, exporter=exporter)
        return
    if (
        engine_profile not in RECORDED_PROFILES
        or not isinstance(value, dict)
        or set(value) != {"provenance", "source_tick", "initial_player_count",
                          "local_player_count", "remote_player_mask", "host_slots"}
        or value["provenance"] not in ("initial_fnet_drop_mask_v1", "initial_fnet_all_remote_v1")
        or any(type(value[key]) is not int for key in (
            "source_tick", "initial_player_count", "local_player_count", "remote_player_mask"
        ))
        or value["source_tick"] != 0
        or not 1 <= value["initial_player_count"] <= min(
            16 if roster_recovery or engine_profile in RECORDED_PROFILES[2:] else 8, player_count)
        or not 0 <= value["local_player_count"] <= (8 if engine_profile == "h1-performance-beta9-p9871-wasm-v1" else 4)
        or not 0 < value["remote_player_mask"] <= (1 << value["initial_player_count"]) - 1
    ):
        raise ValueError("Invalid network host evidence")
    if value["initial_player_count"] > 8 and engine_profile not in RECORDED_PROFILES[2:] and (
        value["initial_player_count"] != roster_recovery["initial_player_count"]
        or value["remote_player_mask"] != roster_recovery["initial_remote_mask"]
        or value["provenance"] != "initial_fnet_all_remote_v1"
    ):
        raise ValueError("Network host evidence differs from recovered initial roster")
    slots = value["host_slots"]
    expected = [slot for slot in range(value["initial_player_count"])
                if not value["remote_player_mask"] & (1 << slot)]
    if (
        not isinstance(slots, list) or any(type(slot) is not int for slot in slots)
        or slots != expected or len(slots) != value["local_player_count"]
        or (value["provenance"] == "initial_fnet_all_remote_v1") != (len(slots) == 0)
    ):
        raise ValueError("Network host slots disagree with initial remote mask and local seats")


def validate_bot_network_host(value: dict, *, engine_profile: str, player_count: int,
                              exporter: int) -> None:
    def require(condition):
        if not condition:
            raise ValueError("Invalid bot-aware network host evidence")

    require(engine_profile in RECORDED_PROFILES[2:] and exporter >= 26)
    require(set(value) == {"provenance", "source_tick", "initial_player_count", "local_player_count",
                           "remote_player_mask", "host_slots", "bot_slots", "roster_evidence"})
    require(all(type(value[key]) is int for key in (
        "source_tick", "initial_player_count", "local_player_count", "remote_player_mask")))
    count, locals_count, remote = (value[key] for key in (
        "initial_player_count", "local_player_count", "remote_player_mask"))
    require(value["source_tick"] == 0 and 1 <= count <= min(16, player_count)
            and 0 <= locals_count <= min(4, count) and 0 <= remote < 1 << count)
    locals_mask = (1 << locals_count) - 1
    require(not remote & locals_mask)
    for key in ("host_slots", "bot_slots"):
        require(isinstance(value[key], list) and all(type(slot) is int for slot in value[key]))
    require(value["host_slots"] == list(range(locals_count)))
    require(value["bot_slots"] == [slot for slot in range(count)
                                   if not (remote | locals_mask) & (1 << slot)])
    bots = len(value["bot_slots"])
    require(bots <= (11 if engine_profile == RECORDED_PROFILES[2] else 15))
    evidence = value["roster_evidence"]
    require(isinstance(evidence, dict))
    kind = evidence.get("kind")
    if kind == "start_item_v1":
        require(set(evidence) == {"kind", "bot_count", "world_hash"}
                and type(evidence["bot_count"]) is int and evidence["bot_count"] == bots
                and isinstance(evidence["world_hash"], str)
                and re.fullmatch(r"[0-9a-f]{16}", evidence["world_hash"]) is not None)
    elif kind == "host_rounds_v1":
        require(set(evidence) == {"kind", "local_player_mask"}
                and type(evidence["local_player_mask"]) is int
                and evidence["local_player_mask"] == locals_mask and locals_mask > 0)
    else:
        require(kind == "initial_remote_player_v1" and set(evidence) == {"kind"}
                and locals_count == 0 and bool(remote & 1))


def recording_utc(report: dict) -> int | None:
    value = report.get("envelope", {}).get("created_utc")
    if value is None:
        return None
    if (
        report["engine_profile"] not in RECORDED_PROFILES
        or type(value) is not int or not 1 <= value <= 253402300799
    ):
        raise ValueError("Invalid recorded UTC evidence")
    return value


def utc_timestamp(created_utc: int, source_tick: int = 0, source_tick_rate: int = 120) -> str:
    value = datetime(1970, 1, 1, tzinfo=UTC) + timedelta(
        seconds=created_utc, microseconds=round(source_tick * 1_000_000 / source_tick_rate)
    )
    return value.isoformat().replace("+00:00", "Z")


def recorded_layout(words: tuple[int, ...]) -> tuple[int, int]:
    identity = words[:4]
    if identity == (0x314D4C46, 2, 45, 120):
        return 448, 57
    if identity == (0x314D4C46, 2, 9111, 120) and words[16] == 480:
        return 480, 60
    if identity[:3] == (0x314D4C46, 2, 9803) and identity[3] in (30, 120) and words[16] == 480:
        return 480, 61
    if identity[:3] == (0x314D4C46, 2, 9818) and identity[3] in (30, 120) and words[16] == 504:
        return 504, 72
    if identity[:3] == (0x314D4C46, 3, 9839) and identity[3] in (30, 120) and words[16] in (504, 536):
        return words[16], 77
    if identity[:3] == (0x314D4C46, 3, 9844) and identity[3] in (30, 120) and words[16] in (504, 536):
        return words[16], 78
    if identity[:3] == (0x314D4C46, 3, 9848) and identity[3] in (30, 120) and words[16] in (504, 536):
        return words[16], 78
    if identity[:3] == (0x314D4C46, 3, 9871) and identity[3] in (30, 120) and words[16] in (504, 536):
        return words[16], 85
    raise ValueError("Unsupported recorded evidence adapter")


def match_start(report: dict, encoding: dict) -> int | None:
    # Both clocks must start at the engine's map-time origin, with an active
    # first snapshot. An observed end or a closed file alone cannot prove start.
    if (
        report["envelope"].get("first_update") == 0
        and encoding.get("source_first_clock") == 0
        and encoding["analytics"].get("match_end_source_tick") != 0
    ):
        return 0
    return None


def resolved_variant(path: Path, *, encoding: dict) -> dict | None:
    # Beta 3's resolved custom record is a 128-byte name followed by 57 LE i32s.
    # Only these reviewed fields are independent of map loadout clamps. Do not
    # infer bare built-in variants, map-granted grenades or a time limit.
    with path.open("rb") as source:
        header = source.read(448)
        if len(header) != 448:
            raise ValueError("Truncated recorded variant header")
        words = struct.unpack_from("<32I", header)
        header_size, field_count = recorded_layout(words)
        offset, size = words[21:23]
        if size != 128 + field_count * 4:
            return None
        if offset < header_size or offset + size > words[17]:
            raise ValueError("Invalid resolved variant bounds")
        source.seek(offset)
        raw = source.read(size)
    if len(raw) != size:
        raise ValueError("Truncated resolved variant")
    fields = struct.unpack_from(f"<{field_count}i", raw, 128)
    if field_count in (77, 78, 85):
        # Beta 6 inserted flag-reset and ball-reset seconds before the retained fields.
        fields = fields[:10] + fields[11:18] + fields[19:]
    mode = {0: (2, "slayer"), 1: (1, "ctf"), 3: (3, "oddball"), 4: (4, "king")}.get(fields[0])
    if field_count == 85 and fields[0] == 5:
        mode = (5, "race")
    if mode is None or mode[0] != encoding["game_type"] or type(encoding["has_teams"]) is not bool:
        return None
    return {
        "provenance": "recorded_resolved_variant", "game_type": mode[1],
        "teamplay": encoding["has_teams"],
        "score_to_win": fields[1] if 0 <= fields[1] <= 9999 else None,
        "respawn_seconds": fields[18] if 0 <= fields[18] <= 3600 else None,
        "suicide_penalty_seconds": fields[19] if 0 <= fields[19] <= 3600 else None,
        "shields_enabled": bool(fields[21]) if fields[21] in (0, 1) else None,
        "motion_tracker": "all" if fields[30] == 1 else "off"
        if fields[30] == 0 and fields[31] in (1, 2) else None,
        "starting_grenades": None, "time_limit_seconds": None,
    }


def kill_attribution(path: Path, *, report: dict, encoding: dict) -> dict:
    def unavailable(reason):
        return {"provenance": "recorded_evt1", "coverage": "unavailable", "reason": reason, "events": []}

    envelope = report["envelope"]
    origin = encoding.get("source_first_clock")
    if (
        type(origin) is not int or origin != envelope.get("first_update")
        or encoding.get("source_last_clock") != origin + envelope["ticks"] - 1
    ):
        return unavailable("unverified_clock")
    with path.open("rb") as source:
        raw = source.read(448)
        if len(raw) != 448:
            raise ValueError("Truncated recorded film header")
        words = struct.unpack_from("<32I", raw)
        recorded_layout(words)
        offset, size = words[28:30]
        if not size:
            return unavailable("missing_section")
        if size < 32 or size > 32 + 65536 * 64 or offset < words[12] + 8 or offset + size > path.stat().st_size:
            raise ValueError("Invalid recorded event section bounds")
        source.seek(offset)
        section = source.read(size)
    if len(section) != size:
        raise ValueError("Truncated recorded events")
    magic, version, header, stride, count, flags, _, _ = struct.unpack_from("<8I", section)
    if magic != 0x31545645 or version != 1 or header != 32 or stride != 16 or flags & ~3:
        return unavailable("unverified_clock")
    if count > 65536 or header + count * stride != size:
        raise ValueError("Invalid recorded event count")
    if flags & 2:
        return unavailable("missing_section")
    slots = set(encoding["players"])
    end = encoding["analytics"].get("match_end_source_tick")
    stop = envelope["ticks"] if end is None else end + 1
    events, observed = [], Counter()
    previous = -1
    for index in range(count):
        tick, kind, _, _, killer, victim = struct.unpack_from("<iBbbBB", section, header + index * stride)
        if tick < previous or kind > 4:
            return unavailable("unverified_clock")
        previous = tick
        tick -= origin
        if kind != 0 or tick < 0 or tick >= stop:
            continue
        if killer not in slots or victim not in slots or killer == victim:
            return unavailable("unverified_clock")
        observed[killer, tick] += 1
        if observed[killer, tick] > encoding.get("kill_ticks", {}).get(str(killer), {}).get(str(tick), 0):
            return unavailable("unverified_clock")
        events.append({"source_tick": tick, "killer_slot": killer, "victim_slot": victim})
    capped = bool(flags & 1) or len(events) > 8192
    events = events[:8192]
    kills, deaths = Counter(event["killer_slot"] for event in events), Counter(event["victim_slot"] for event in events)
    final = encoding["final_counters"]
    if any(deaths[slot] > final[str(slot)].get("deaths", 0) for slot in slots):
        return unavailable("unverified_clock")
    complete = not capped and all(kills[slot] == final[str(slot)].get("kills") for slot in slots)
    return {
        "provenance": "recorded_evt1", "coverage": "complete" if complete else "partial",
        "reason": None if complete else "capped_section" if capped else "partial_recording", "events": events,
    }
