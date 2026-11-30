#include <assert.h>
#include <string.h>
#include "blampc_film_join.h"
#include "blampc_film_roster.h"
#include "headers/data_array.h"
#include "headers/player_datum.h"

typedef struct film_net_join {
    int player_index, team, respawn_timer;
    unsigned short name[12];
} film_net_join;

static player_datum players[4];
static data_array array = {.count = 4, .size = sizeof(player_datum), .data = players};
static data_array *player_data = &array;
static blampc_film_roster_player roster[4];
static int roster_count = 4;
static int g_film_client_view = 1;
static int accepted = 1;
static int resets, allocations;

static const blampc_film_roster_player *blampc_film_seats_entry(int slot)
{
    return slot < roster_count ? &roster[slot] : NULL;
}

static int blampc_universal_film_join(int handle, int timer)
{
    assert((unsigned int)handle == 0xec730003u && timer == 0);
    ++resets;
    return accepted;
}

int blampc_film_join_seat(int handle, int team, int timer, const unsigned short *name, int own)
{
    ++allocations;
    return 4;
}

#include "../engines/pov-recovery/opening_join.c"

int main(void)
{
    film_net_join j = {(int)0xec730003u, 1, 0, {'d', 'b', 0}};
    players[3].identifier = (short)0xec73;
    players[3].team_index = roster[3].team = 1;
    memcpy(roster[3].name, j.name, sizeof(j.name));
    memcpy(players[3].name, j.name, sizeof(j.name));

    assert(hs_film_join_seat(0, &j, 0) == BLAMPC_FILM_JOIN_REMOTE);
    accepted = 0;
    assert(hs_film_join_seat(0, &j, 0) == -1);
    assert(resets == 2 && allocations == 0);

    assert(hs_film_join_seat(1, &j, 0) == 4);
    assert(hs_film_join_seat(0, &j, 1) == 4);
    g_film_client_view = 0;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    g_film_client_view = 1;
    j.respawn_timer = 10;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    j.respawn_timer = 0;
    --players[3].identifier;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    ++players[3].identifier;
    players[3].quit_out_of_game = 1;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    players[3].quit_out_of_game = 0;
    roster[3].team = 0;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    roster[3].team = 1;
    players[3].team_index = 0;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    players[3].team_index = 1;
    players[3].name[1] = 'x';
    assert(hs_film_join_seat(0, &j, 0) == 4);
    players[3].name[1] = 'b';
    roster[3].name[1] = 'x';
    assert(hs_film_join_seat(0, &j, 0) == 4);
    roster[3].name[1] = 'b';
    roster_count = 3;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    roster_count = 4;
    j.name[0] = 0;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    j.name[0] = 'd';
    j.player_index = (int)0xec740004u;
    assert(hs_film_join_seat(0, &j, 0) == 4);
    assert(resets == 2 && allocations == 13);
    return 0;
}
