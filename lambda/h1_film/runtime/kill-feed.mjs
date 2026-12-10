import assert from 'node:assert/strict';
import {GAMEPLAY_SCHEMA, THREE_SHOT_ID} from './gameplay-metrics.mjs';

const SNIPER = 'weapons/sniper rifle/sniper rifle';
const ASSASSINATION = -257, STUCK = -258, MARKED = 0x4000;
const definitions = [
  [THREE_SHOT_ID, 3, 'pgcr_three_shot'],
  ['backwhack_kills', 2, 'kill_feed_assassination'],
  ['stuck_grenade_kills', 1, 'kill_feed_stuck'],
];

export function nativeKillAwards({events, slots, deaths, partialRecording}) {
  const metrics = definitions.map(([id, definition_version]) => ({id, definition_version,
    players: slots.map(slot_index => ({slot_index, value: partialRecording ? null : 0, observed_count: 0,
      evaluated_kills: 0, unknown_kills: 0, examples: [],
      coverage: partialRecording ? {status:'partial', reason:'partial_recording'} : {status:'complete', reason:null}}))}));
  const feedWeapons = new Map();
  const observations = events.filter(e => e.kind === 2);
  assert.equal(observations.length, deaths.length, 'Missing native death verdict');
  deaths.forEach((death, i) => {
    const e = observations[i];
    assert.ok(e.source_tick === death.source_tick && e.slot === (death.killer_slot ?? -1)
      && e.victim === death.victim_slot && (e.relationship === 0) === (death.kind === 'kill'),
    'Native verdict differs from combat death');
    assert.ok(typeof e.pgcr_three_shot === 'boolean' && Number.isInteger(e.death_weapon)
      && e.death_weapon >= -32768 && e.death_weapon <= 32767 && typeof e.feed_weapon_tag === 'string',
    'Missing native kill award observations');
    if (death.kind !== 'kill') return;
    const slot = slots.indexOf(e.slot);
    assert.ok(slot >= 0 && e.slot !== e.victim, 'Invalid native award recipient');
    if (e.death_weapon !== 0) {
      const rifle = e.death_weapon > 0 && e.feed_weapon_tag.replaceAll('\\','/').toLowerCase() === SNIPER;
      feedWeapons.set(death.event_index, {rifle, noscope:rifle && Boolean(e.death_weapon & MARKED)});
    }
    const awarded = [e.pgcr_three_shot, e.death_weapon === ASSASSINATION, e.death_weapon === STUCK];
    for (const [index, metric] of metrics.entries()) {
      const row = metric.players[slot];
      row.evaluated_kills++;
      if (!awarded[index]) continue;
      row.observed_count++;
      if (!partialRecording) row.value++;
      row.examples.push({kill_event_index:death.event_index, victim_slot:e.victim,
        start_source_tick:e.source_tick, end_source_tick:e.source_tick, native_award:definitions[index][2]});
    }
  });
  return {gameplay:{schema:GAMEPLAY_SCHEMA, metrics}, feedWeapons};
}

// Beta 9's host can stamp a previous trigger pull when a remote damage report
// arrives. A verified killing shot has priority over that recent-shot marker.
export function applySniperFeed(sniper, combat, feedWeapons, exporterRevision) {
  const kills = new Map(sniper.kills.map(k => [k.event_index, k]));
  const excluded = new Set(sniper.excluded), recovered = new Set(sniper.recovered_weapons);
  for (const death of combat.deaths) {
    const i = death.event_index, feed = feedWeapons.get(i);
    if (!feed) continue;
    if (!kills.has(i) && death.weapon_id == null) {
      if (feed.rifle) {
        excluded.delete(i);
        recovered.add(i);
        kills.set(i, {event_index:i, zoom:'unknown', method:'unavailable'});
      } else excluded.add(i);
    }
    const shot = kills.get(i);
    if (feed.noscope && shot && (exporterRevision < 64 || shot.zoom === 'unknown'))
      kills.set(i, {event_index:i, zoom:'unzoomed', method:'kill_feed'});
  }
  const numeric = (a,b) => a-b;
  return {...sniper, kills:[...kills.values()].sort((a,b) => a.event_index-b.event_index),
    excluded:[...excluded].sort(numeric), recovered_weapons:[...recovered].sort(numeric)};
}
