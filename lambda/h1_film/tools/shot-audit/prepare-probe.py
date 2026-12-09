"""Prepare an isolated, read-only client firing/impact observer for a pinned Beta 7/8 source."""
import argparse
import json
import os
import shutil
from pathlib import Path

PINS = {"9eb48a465a70f711eaa61db3248f82dc46421924", "3194e680896cead7326c2a3fcb9e35e85de1d7cc"}
HEADER = """#include <stdio.h>
#include <string.h>
static unsigned int audit_bits(float value) {
    unsigned int bits;
    memcpy(&bits, &value, sizeof(bits));
    return bits;
}
"""
FIRE = """fprintf(stderr, "AUDIT F %d %d %d %d %d\\n", game_time_get(),
            player_index_from_unit_index(owner_unit_index), weapon_index, weapon->definition_index, trigger);"""
PROJECTILE = """fprintf(stderr, "AUDIT P %d %d %d %d %d %d\\n", time,
            player_index, projectile_index, weapon_index, weapon_definition_index, trigger_index);"""
IMPACT = """if (blampc_film_client_view_playing() && !s_authorized && blampc_shot_ledger_context_projectile() != -1) {
        fprintf(stderr, "AUDIT I %d %d %d %d %d %08x %08x %08x\\n", game_time_get(),
                damage->owner_player_index, blampc_shot_ledger_context_projectile(), object_index,
                damage->definition_index, audit_bits(damage->epicenter.n[0]),
                audit_bits(damage->epicenter.n[1]), audit_bits(damage->epicenter.n[2]));
    }"""

def prepare(source, output):
    commit = json.loads((source / "source-revision.json").read_text())["git_commit"]
    if commit not in PINS:
        raise ValueError("Unsupported source revision")
    shutil.copytree(source, output, copy_function=os.link)
    edits = [
        ("engine/blam/weapon_trigger_fire.c", "weapon->weapon.game_time_last_fired = game_time_get();", FIRE),
        ("host/blampc_net_shot_ledger.c", "ledger_round_begin(projectile_index, player_index, trigger_index,", PROJECTILE),
        ("host/blampc_net_universal_damage.c", "short connection;\n    u_ping_variant_clear();", None),
    ]
    for name, marker, observation in edits:
        path = output / name
        original = path.read_text(encoding="utf-8")
        if original.count(marker) != 1:
            raise ValueError(f"Unexpected {name} hook")
        updated = (observation + "\n    " + marker) if observation else (marker + "\n    " + IMPACT)
        path.unlink()  # Replace this copy's link, leaving the original source untouched.
        path.write_text(HEADER + original.replace(marker, updated), encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    prepare(args.source, args.output)
