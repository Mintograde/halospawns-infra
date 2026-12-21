/* Included inside the scoring hook only in the private playback auditor.
 * Require the actual depleted body to match the body the engine scored.
 * A disconnected or unmapped owner is distinct from an ownerless hit. */
{
    const damage_data *damage = hs_aftermath_damage;
    int lethal = damage && hs_aftermath_target == slot && hs_sniper_scored_body != -1
        && hs_sniper_scored_body == hs_sniper_lethal_body;
    int owner = lethal && damage->owner_player_index != -1
        ? hs_slot(damage->owner_player_index) : -1;
    if (lethal && damage->owner_player_index != -1 && owner == -1) lethal = 0;
    fprintf(stderr, "[weapon] %d %d %d %d %d %d %d %d %u %d\n",
        game_time_get(), death->kind, death->killer, slot, hs_sniper_scored_body,
        lethal, owner, lethal ? damage->owner_object_index : -1,
        lethal ? (unsigned int)damage->definition_index : 0xffffffffu, observed_swing);
}
