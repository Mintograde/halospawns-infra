/* No window, live spectator session or update client exists in offline conversion.
 * Signatures follow the pinned upstream headers; simulation modules are compiled separately. */
#include <stdlib.h>
#include <string.h>
int blampc_d3d_two_displays(void) { return 0; }
void blampc_menu_seat_screens_locked(const int *screens) { (void)screens; }
void blampc_menu_relaunch_plays_film(void) { }
#include "blampc_share_window.h"
void blampc_share_window_set_mode(int mode) {  }
int  blampc_share_window_mode(void) { return 0; }
void blampc_share_window_set_monitor(int monitor) {  }
int  blampc_share_window_monitor(void) { return 0; }
void blampc_share_window_get_rect(int *x, int *y, int *w, int *h) { *x = *y = *w = *h = 0; }
const char *blampc_share_window_mode_word(int mode) { return "off"; }
int  blampc_share_window_parse_mode(const char *word) { return 0; }
int  blampc_share_window_parse_rect(const char *text) { return 0; }
void blampc_share_window_get_size(int *w, int *h) { *w = *h = 0; }
int  blampc_share_window_parse_size(const char *text) { return 0; }
void blampc_share_window_import(void) {  }
int  blampc_share_window_planned(int seats, int screens) { return 0; }
int  blampc_share_window_take_view(int seats) { return 0; }
void blampc_share_window_idle(void) {  }
int  blampc_share_window_closed(void) { return 0; }
void blampc_share_window_view_bounds(short pix[4], short safe[4]) { memset(pix, 0, 8); memset(safe, 0, 8); }
#include "blampc_spectate_session.h"
int blampc_spectate_session_config(const char *key, const char *value) { return 0; }
void blampc_spectate_session_write(void *file) {  }
void blampc_spectate_session_poll(void) {  }
const blampc_spectate_session_info *blampc_spectate_session_selected(void) { return 0; }
void blampc_spectate_session_retry(void) {  }
int blampc_spectate_session_boot(struct blampc_boot_options *opts) { abort(); }
int blampc_spectate_session_watching(void) { return 0; }
void blampc_spectate_session_leave(void) {  }
#include "blampc_spectate_live.h"
void blampc_relay_set_spec(const char *spec) {  }
int  blampc_relay_wanted(void) { return 0; }
int  blampc_film_relay_open(void) { abort(); }
void blampc_film_relay_send(const void *data, int size) {  }
void blampc_film_relay_close(void) {  }
void blampc_spectate_announce(const char *kv) {  }
void blampc_spectate_status(int tick, int hz) {  }
int  blampc_spectate_live_boot(struct blampc_boot_options *opts, const char *spec) { abort(); }
void blampc_spectate_live_pump(void) {  }
int  blampc_spectate_live_hold(void) { return 0; }
int  blampc_spectate_live_active(void) { return 0; }
int  blampc_spectate_live_interrupted(void) { return 0; }
void blampc_spectate_live_end(void) {  }
int blampc_film_relay_active(void) { return 0; }
#include "blampc_update.h"
int  blampc_update_config_key(const char *key, const char *val) { return 0; }
void blampc_update_config_write(void *fh) {  }

#include "blampc_colorblind.h"
#include "blampc_decal_check.h"
void blampc_colorblind_set(int group, int mode, int strength, int brightness, int contrast) {}
void blampc_decal_check_op(const char *op, int decal_index) {}
void blampc_decal_check_delete_begin(int decal_index) {}
void blampc_decal_check_vertices_new(void) {}
int blampc_decal_check_assume_resident(void) { return 0; }

void blampc_bar_timer_show_teammate_respawn(int on) {  }
int blampc_chdir_to_game_root(void) { return 0; }
void blampc_d3d_resume_session(void) {  }
void blampc_d3d_scene_reference_size(int *w, int *h) { *w = *h = 0; }
void blampc_hud_apply_scale(void) {  }
void blampc_d3d11_jit_wait(void) {  }
void blampc_scanline_set(int line) {  }
void blampc_d3d_map_textures_end(void) {  }
void blampc_display_refresh_describe(char *buf, int size) { if (size > 0) buf[0] = 0; }
void blampc_hud_readout_set_loss(int enabled) {  }
void blampc_ingame_menu_map_end(void) {  }
void blampc_frame_clock_set_display(int on) {  }
void blampc_frame_clock_vsync_lock(int ok) {  }
void blampc_live_input_peek_freecam0(unsigned char *lt, unsigned char *rt, int *fast) { *lt = *rt = 0; *fast = 0; }
int blampc_live_input_unbound_key(int seat, int control) { return 0; }
void blampc_menu_spectate_report(void) {  }
void blampc_menu_spectate_return(void) {  }
void blampc_menu_font_set_text_size(int percent) {  }
void blampc_menu_font_shutdown(void) {  }
int blampc_outline_available(void) { return 0; }
void blampc_pace_trace_drawn(int game_time) {  }
void blampc_pace_trace_frame_begin(void) {  }
void blampc_pace_trace_mark(int which) {  }
void blampc_pace_trace_steps(int steps) {  }
void blampc_sound_category_origin(int definition_index, int scenery_owned) {  }
void blampc_sound_directional_origin(int sound_index) {  }
void blampc_sound_map_end(void) {  }
void blampc_sound_mark_directional(int sound_index, const float *position) {  }
void blampc_sound_set_category_gain(int category, float g) {  }
void blampc_sound_set_category_tags(int category, const int *tag_indices, int count) {  }
void blampc_sound_set_scenery_gain(float g) {  }
int blampc_sound_loop_owner_is_scenery(int looping_sound_index) { return 0; }
void blampc_spectate_probe(void) {  }

#include "blampc_camo_xbox.h"
void blampc_camo_xbox_set(int on) { (void)on; }
void blampc_camo_xbox_capture(unsigned int x, unsigned int y, unsigned int w, unsigned int h) {}
int blampc_camo_xbox_draw(const struct transparent_geometry_group *group) { return 0; }

/* Live diagnostic capture is off during replay; the recorded tables are exported directly. */
#include "blampc_diagcap.h"
void blampc_diagcap_client_send(int slot, int player, int tick, int host_time, const struct player_action *action) {}
void blampc_diagcap_client_clock(int kind, int host_time) {}
void blampc_diagcap_host_run(int update_number, int player, int tick, int received_time, int silent,
                           unsigned int control_flags) {}

#include "blampc_timer_voices.h"
int blampc_timer_voice_play(const char *tag_name) { return 0; }
int blampc_timer_voice_ms(const char *tag_name) { return 0; }
int blampc_timer_voices_replace_tags(void) { return 0; }
void blampc_timer_voices_preload(void) {}
void blampc_timer_voices_tick(void) {}

/* Beta 9 HUD art only changes displayed bitmaps; the worker has no renderer. */
#include "blampc_hud_art.h"
void blampc_msg_icons_new_map(void) {}
void blampc_hud_art_new_map(void) {}
void blampc_hud_art_set_look(int group, int look) {}
int blampc_hud_art_sprite(int bitmap_tag_index, int sequence_index, int index,
                         struct bitmap_data **bitmap, union real_rectangle2d *clip, float *size) { return 0; }
struct bitmap_data *blampc_hud_art_mask(int bitmap_tag_index) { return 0; }
float blampc_hud_art_mask_scale(const struct bitmap_data *bitmap) { return 0; }

/* Display and audio preferences never participate in deterministic simulation. */
#include "blampc_hud_counter.h"
#include "blampc_sound_hrtf.h"
#include "blampc_sound_reverb.h"
#include "blampc_d3d11_jit.h"
void blampc_hud_counter_set_digits(int mode) {}
void blampc_sound_hrtf_set(int on) {}
void blampc_sound_reverb_set_level(int percent) {}
void blampc_jit_set_boost(int on) {}

/* The headless reference never creates a D3D split-screen pane. Preserve the
 * display module's default; the original FOV code still selects each seat's FOV. */
int blampc_view_split_pane(void) { return 0; }

/* No physical input devices, HUD, secondary window, audio device, or online lobby in playback. */
void blampc_bar_timer_show_series(int on) { (void)on; }
int blampc_live_input_reload_key(int seat) { (void)seat; return 0; }
int blampc_net_lobby_magnetism_blocks(float *out) { (void)out; return 0; }
void blampc_sound_select_split(int sides, const char *const *filters, int by_input) { }
struct render_camera;
void blampc_spawnzones_note_view(const struct render_camera *camera, int seat) { }
void blampc_ui_sounds_set(int on) { }
void blampc_ui_sounds_map_loaded(void) { }
void blampc_ui_sounds_tags_appended(void) { }
void blampc_share_window_set_overlay(int on) { }
void blampc_share_window_set_overlay_position(int position) { }
void blampc_share_window_overlay_note_seat(const short pix[4]) { }
int blampc_share_window_overlay_armed(void) { return 0; }
int blampc_share_window_overlay_pane_side(void) { return -1; }
float blampc_share_window_overlay_seat_ratio(void) { return 1.0f; }
