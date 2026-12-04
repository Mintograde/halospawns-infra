/* Ordered observations only. Never changes simulation state. Enabled only by a
 * new immutable exporter; retained combat and world bytes remain unchanged. */
extern int game_time_get(void);
extern int hs_original_universal_film_deal(const void *, int, int, short, short, short, const float *);
typedef struct {
    int kind, clock, slot, physical, victim, unit, weapon, relationship, headshot;
    unsigned int shot, deal;
    float before[2], after[2];
#ifdef H1_KILL_FEED_AWARDS
    int three_shot, death_weapon;
    const char *feed_weapon_tag;
#endif
#ifdef H1_MELEE_EXPORT
    unsigned int melee;
    int ready_clock, category, backwhack;
#endif
#ifdef H1_REMOTE_MELEE_EXPORT
    int attacker_unit, melee_recovery_ticks;
#endif
} hs_gameplay_event;
static hs_gameplay_event hs_gameplay_events[2048];
static int hs_gameplay_count;
static unsigned int hs_gameplay_deal, hs_gameplay_next_deal;
#ifdef H1_KILL_FEED_AWARDS
#include "blampc_kill_feed.h"
static hs_gameplay_event *hs_feed_event;
static int hs_three_killer = -1, hs_three_victim = -1;

/* Called immediately after the game's death hook resolves and caches its icon.
 * A screen, a HUD message or a network echo never enters this observer. */
void hs_observe_death_weapon(int victim)
{
    if (!hs_feed_event) return;
    if (hs_slot(victim) != hs_feed_event->victim) hs_fail("kill feed victim differs");
    int code = blampc_kill_feed_death_weapon(victim);
    hs_feed_event->death_weapon = code;
    if (code > 0) {
        int tag = (code & ~BLAMPC_KILL_FEED_PERFECT) - 1;
        if (tag < 0 || !global_tag_instances) hs_fail("invalid native death weapon");
        hs_feed_event->feed_weapon_tag = global_tag_instances[tag].name;
    }
    hs_feed_event = NULL;
}
#endif

static hs_gameplay_event *hs_gameplay_add(int kind)
{
    hs_gameplay_event *e;
    if (hs_gameplay_count == 2048) hs_fail("gameplay event budget exceeded");
    e = &hs_gameplay_events[hs_gameplay_count++];
    memset(e, 0, sizeof *e);
    e->kind = kind; e->clock = game_time_get();
    e->slot = e->physical = e->victim = e->unit = e->weapon = -1;
    e->headshot = -1;
#ifdef H1_MELEE_EXPORT
    e->category = -1;
#endif
    return e;
}

#ifdef H1_MELEE_EXPORT
#include "melee.h"
#endif
#ifdef H1_REMOTE_MELEE_EXPORT
#include "remote-melee.h"
#endif

int blampc_universal_film_deal(const void *bytes, int size, int object, short node,
    short region, short material, const float *normal)
{
    unsigned int previous = hs_gameplay_deal;
    const damage_data *damage = bytes;
    hs_gameplay_event *e = hs_gameplay_add(3);
    int result;
    if (size != sizeof(damage_data)) hs_fail("invalid gameplay network damage");
    hs_gameplay_deal = ++hs_gameplay_next_deal;
    e->deal = hs_gameplay_deal; e->unit = object;
    e->physical = damage->owner_player_index == -1 ? -1 : (unsigned short)damage->owner_player_index;
    e->slot = hs_slot(damage->owner_player_index);
#ifdef H1_SNIPER_EVIDENCE
    const damage_data *prior = hs_sniper_incoming;
    int prior_target = hs_sniper_target;
    hs_sniper_impact prior_report = hs_sniper_report;
    hs_sniper_incoming = damage;
    hs_sniper_target = object;
#endif
    result = hs_original_universal_film_deal(bytes, size, object, node, region, material, normal);
#ifdef H1_SNIPER_EVIDENCE
    hs_sniper_incoming = prior;
    hs_sniper_target = prior_target;
    hs_sniper_report = prior_report;
#endif
    hs_gameplay_deal = previous;
    return result;
}

static void hs_gameplay_shot(int slot, int player, int weapon, unsigned int shot)
{
    hs_gameplay_event *e = hs_gameplay_add(0);
    e->slot = slot; e->physical = (unsigned short)player; e->weapon = weapon; e->shot = shot;
}

static void hs_gameplay_damage(int attacker, int victim, int object, const damage_data *damage,
    hs_lineage lineage, int relationship, float sb, float sa, float hb, float ha)
{
    hs_gameplay_event *e = hs_gameplay_add(1);
    e->slot = attacker; e->victim = victim; e->unit = object; e->weapon = lineage.weapon;
    e->physical = damage->owner_player_index == -1 ? -1 : (unsigned short)damage->owner_player_index;
    e->shot = lineage.shot; e->deal = hs_gameplay_deal; e->relationship = relationship;
    e->before[0] = sb; e->before[1] = hb; e->after[0] = sa; e->after[1] = ha;
#ifdef H1_MELEE_EXPORT
    e->category = lineage.weapon < 0 ? -1 : hs_weapons[lineage.weapon].category;
    e->melee = hs_gameplay_deal || lineage.owner != hs_current.owner ? 0 : hs_melee_current;
    e->backwhack = hs_melee_backwhack_target == object;
#endif
#ifdef H1_REMOTE_MELEE_EXPORT
    e->attacker_unit = damage->owner_object_index;
    e->melee_recovery_ticks = e->category == 2 ? hs_remote_melee_recovery() : 0;
#endif
}

static void hs_gameplay_death(const hs_death *death)
{
    hs_gameplay_event *e = hs_gameplay_add(2);
    e->slot = death->killer; e->victim = death->victim; e->weapon = death->weapon;
    e->relationship = death->kind; e->headshot = death->headshot;
#ifdef H1_KILL_FEED_AWARDS
    e->three_shot = death->kind == 0 && death->killer >= 0 &&
        death->killer == hs_three_killer && death->victim == hs_three_victim;
    hs_feed_event = e;
#endif
#ifdef H1_MELEE_EXPORT
    e->unit = hs_melee_aftermath_object;
    e->category = death->weapon < 0 ? -1 : hs_weapons[death->weapon].category;
    e->melee = hs_gameplay_deal ? 0 : hs_melee_current;
    e->backwhack = hs_melee_backwhack_target == e->unit && e->unit != -1;
#endif
}

static void hs_gameplay_frame(void)
{
    int i, j;
    hs_begin("gameplay", 1);
    hs_string("schema", "halospawns.h1GameplaySource.v1");
    hs_begin("events", 0);
    for (i = 0; i < hs_gameplay_count; ++i) {
        const hs_gameplay_event *e = &hs_gameplay_events[i];
        hs_begin(NULL, 1);
        hs_int("kind", e->kind); hs_int("clock", e->clock);
        hs_int("slot", e->slot); hs_int("physical", e->physical);
        hs_int("victim", e->victim); hs_int("unit", e->unit);
        hs_string("weapon", e->weapon < 0 ? NULL : hs_weapons[e->weapon].path);
        hs_uint("weapon_tag", e->weapon < 0 ? 0xffffffffu : (unsigned int)hs_weapons[e->weapon].definition);
        hs_uint("shot", e->shot); hs_uint("deal", e->deal);
        hs_int("relationship", e->relationship); hs_int("headshot", e->headshot);
#ifdef H1_KILL_FEED_AWARDS
        if (e->kind == 2) {
            hs_bool("pgcr_three_shot", e->three_shot);
            hs_int("death_weapon", e->death_weapon);
            hs_string("feed_weapon_tag", e->feed_weapon_tag);
        }
#endif
#ifdef H1_MELEE_EXPORT
        hs_uint("melee", e->melee); hs_int("ready_clock", e->ready_clock);
        hs_int("category", e->category); hs_int("backwhack", e->backwhack);
#endif
#ifdef H1_REMOTE_MELEE_EXPORT
        hs_int("attacker_unit", e->attacker_unit);
        hs_int("melee_recovery_ticks", e->melee_recovery_ticks);
#endif
        hs_begin("before", 0); for (j = 0; j < 2; ++j) hs_float(NULL, e->before[j]); hs_end();
        hs_begin("after", 0); for (j = 0; j < 2; ++j) hs_float(NULL, e->after[j]); hs_end();
        hs_end();
    }
    hs_end(); hs_end(); hs_gameplay_count = 0;
}
