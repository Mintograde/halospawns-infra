/* A client can record a remote join at frame zero after its RSTR already
 * included that player. Applying the join must still reset network state. */
static int hs_opening_join_is_seated(unsigned int tick, const film_net_join *join, int own)
{
    const int slot = (unsigned short)join->player_index;
    if (tick != 0 || !g_film_client_view || own || join->respawn_timer != 0 ||
        !join->name[0] || !player_data || !player_data->data || slot >= player_data->count)
        return 0;

    const blampc_film_roster_player *entry = blampc_film_seats_entry(slot);
    const player_datum *player = DATA_ARRAY_ELEMENT(player_data, player_datum, slot);
    if (!entry || !player->identifier || player->quit_out_of_game ||
        (unsigned short)player->identifier != (unsigned int)join->player_index >> 16 ||
        player->team_index != join->team || entry->team != join->team ||
        memcmp(entry->name, join->name, sizeof(entry->name)) != 0)
        return 0;

    for (size_t i = 0; i < sizeof(join->name) / sizeof(join->name[0]); ++i) {
        if ((unsigned short)player->name[i] != join->name[i])
            return 0;
        if (!join->name[i])
            break;
    }
    return 1;
}

static int hs_film_join_seat(unsigned int tick, const film_net_join *join, int own)
{
    if (hs_opening_join_is_seated(tick, join, own))
        return blampc_universal_film_join(join->player_index, join->respawn_timer)
            ? BLAMPC_FILM_JOIN_REMOTE : -1;
    return blampc_film_join_seat(join->player_index, join->team, join->respawn_timer, join->name, own);
}
