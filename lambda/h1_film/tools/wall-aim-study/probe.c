/* Isolated host replay observer. Reuse the port's salted object lookup and participant IDs. */
#define hs_export_tick hs_unused_viewer_tick
#include "../../engines/beta3/export.c"
#undef hs_export_tick
#include <fcntl.h>
#include <io.h>
#include "headers/_object_definition.h"
#include "headers/collision_result.h"
#include "headers/collision_result_type.h"
#include "headers/collision_test_flags.h"
#include "headers/game_engine_universal_variant_flags.h"
#include "headers/material_type.h"
#include "headers/shader_environment.h"
#include "headers/shader_environment_flags.h"
#include "headers/structure_bsp.h"
#include "headers/structure_collision_material.h"

extern uint8_t collision_test_line(unsigned int, const real_point3d *, const real_point3d *, int, collision_result *);
extern int model_find_node(int, const char *);
extern int scenario_leaf_index_from_point(const real_point3d *);

static const char *const landmarks[] = {"bip01 head", "bip01 spine1", "bip01 pelvis",
    "bip01 l upperarm", "bip01 r upperarm", "bip01 l hand", "bip01 r hand", "bip01 l foot", "bip01 r foot"};
enum { landmark_count = sizeof(landmarks) / sizeof(landmarks[0]) };
enum sight { uncertain, open_line, opaque };

/* Little-endian wire layout shared with score.py. Do not write engine pointers. */
typedef struct {
    int32_t slot, team;
    uint32_t life, valid, clear_mask, hidden_mask;
    wchar_t name[12];
    real_point3d eye;
    real_vector3d aim;
    real_point3d head, chest;
} sample;
_Static_assert(sizeof(sample) == 96, "Unexpected sample layout");

typedef struct {
    sample row;
    real_point3d points[landmark_count + 1];
} player_sample;

static int finite3(const float *v) { return isfinite(v[0]) && isfinite(v[1]) && isfinite(v[2]); }

static void sample_player(player_sample *s, int physical, const player_datum *p)
{
    object_header_datum *header = lookup(p->unit_index, 0);
    const biped_datum *b = header ? (const biped_datum *)header->datum : NULL;
    int handle = ((unsigned int)(unsigned short)p->identifier << 16) | physical;
    sample *r = &s->row;
    r->slot = hs_participant(handle);
    if (r->slot < 0 || r->slot >= 16) hs_fail("unknown wall-aim participant");
    r->team = p->team_index;
    memcpy(r->name, p->name, sizeof(r->name));
    r->life = UINT32_MAX;
    if (!b || (b->object.damage_flags & (1u << _object_dead_bit))) return;
    r->life = (uint32_t)p->unit_index;
    if (b->object.parent_object_index != -1 || b->definition_index == -1) return;

    observer_command camera = {0};
    first_person_camera_for_unit_and_vector(p->unit_index, &b->unit.aiming_vector, &camera);
    r->eye = camera.focus_position;
    r->aim = b->unit.aiming_vector;
    if (!global_structure_bsp || !finite3(r->eye.n) || !finite3(r->aim.n)
        || scenario_leaf_index_from_point(&r->eye) < 0) return;
    float length2 = r->aim.n[0]*r->aim.n[0] + r->aim.n[1]*r->aim.n[1] + r->aim.n[2]*r->aim.n[2];
    if (length2 < 0.99f || length2 > 1.01f) return;
    const _object_definition *def = global_tag_instances[(unsigned short)b->definition_index].base_address;
    unsigned int bytes = (unsigned short)b->object.node_matrices.size;
    unsigned int offset = (unsigned short)b->object.node_matrices.offset;
    if (!def || bytes % sizeof(real_matrix4x3) || offset + bytes > (unsigned short)header->data_size) return;
    const real_matrix4x3 *nodes = (const real_matrix4x3 *)((const char *)b + offset);
    for (int i = 0; i < landmark_count; ++i) {
        int index = model_find_node(def->model.index, landmarks[i]);
        if (index < 0 || (unsigned)index >= bytes / sizeof(*nodes)) return;
        s->points[i] = nodes[index].position;
        if (!finite3(s->points[i].n)) return;
    }
    s->points[landmark_count] = r->eye;
    r->head = s->points[0];
    r->chest = s->points[1];
    r->valid = 1;
}

/* A collision with glass, a grate, a door, or an unfamiliar shader is
 * insufficient evidence of an opaque wall. Only positive structure hits on
 * ordinary, non-alpha-tested environment materials contribute. */
static enum sight ray(const sample *observer, const real_point3d *point)
{
    collision_result hit = {0};
    if (!collision_test_line(_collision_test_for_line_of_sight_flags, &observer->eye, point,
                             (int)observer->life, &hit))
        return open_line;
    if (hit.type != collision_result_structure || !(hit.t > 0.00001f && hit.t < 0.99999f)
        || hit.material_index < 0 || hit.material_index >= global_structure_bsp->collision_materials.count
        || !((hit.material_type >= _material_dirt && hit.material_type <= _material_rubber)
              || hit.material_type == _material_plastic)) return uncertain;
    const structure_collision_material *materials = global_structure_bsp->collision_materials.address;
    int tag = materials[hit.material_index].shader.index;
    if (tag == -1) return uncertain;
    const cache_file_tag_instance *instance = &global_tag_instances[(unsigned short)tag];
    if (instance->tag_index != tag || instance->group_tag != 0x73656e76 /* senv */
        || !instance->base_address) return uncertain;
    const shader_environment *shader = instance->base_address;
    return (shader->environment.flags & (1u << _shader_environment_alpha_tested_bit)) ? uncertain : opaque;
}

static enum sight body_sight(const sample *observer, const player_sample *target)
{
    enum sight result = opaque;
    for (int i = 0; i <= landmark_count; ++i) {
        enum sight line = ray(observer, &target->points[i]);
        if (line == open_line) return open_line;
        if (line == uncertain) result = uncertain;
    }
    return result;
}

void hs_export_tick(FILE *out, int frame)
{
    static int previous = -1;
    int tick = game_time_globals ? game_time_globals->local_time - 1 : -1;
    (void)frame;
    if (tick < 0 || tick == previous) return;
    if (tick != previous + 1) hs_fail("non-contiguous wall-aim host clock");
    previous = tick;
    if (tick == 0) {
        int32_t header[] = {0x31494157 /* WAI1 */, TICKS_PER_SECOND, TICKS_PER_SECOND / 10};
        fprintf(stderr, "[wall-aim] port=%s\n", WALL_AIM_PORT);
        if (_setmode(_fileno(out), _O_BINARY) == -1) hs_fail("wall-aim binary stream");
        if (fwrite(header, sizeof(header), 1, out) != 1) hs_fail("wall-aim header write");
    }
    if (tick % (TICKS_PER_SECOND / 10)) return;
    player_sample players[16] = {0};
    int count = 0, teams = !!global_variant.universal_variant.teams;
    if (player_data && player_data->data && game_engine_globals.mode == game_engine_mode_active) {
        for (int i = 0; i < player_data->count; ++i) {
            const player_datum *p = DATA_ARRAY_ELEMENT(player_data, player_datum, i);
            if (!p->identifier || p->quit_out_of_game) continue;
            if (count >= 16) hs_fail("too many wall-aim participants");
            sample_player(&players[count++], i, p);
        }
    }
    int flags = global_variant.universal_variant.flags;
    int radar = (flags & (1u << _allow_motion_tracker_bit)) && !(flags & (1u << _motion_tracker_no_enemies_bit));
    int32_t fields[] = {tick, teams, radar, count};
    if (fwrite(fields, sizeof(fields), 1, out) != 1) hs_fail("wall-aim clock write");
    for (int i = 0; i < count; ++i) {
        sample *observer = &players[i].row;
        for (int j = 0; observer->valid && global_structure_bsp && j < count; ++j) {
            const sample *target = &players[j].row;
            if (!target->valid || i == j || (teams && observer->team == target->team)) continue;
            enum sight result = body_sight(observer, &players[j]);
            if (result == opaque) observer->hidden_mask |= 1u << target->slot;
            if (result == open_line) observer->clear_mask |= 1u << target->slot;
        }
        if (fwrite(observer, sizeof(*observer), 1, out) != 1) hs_fail("wall-aim sample write");
    }
}
