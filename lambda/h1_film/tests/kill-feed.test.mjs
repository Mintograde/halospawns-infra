import assert from 'node:assert/strict';
import test from 'node:test';
import {nativeKillAwards, applySniperFeed} from '../runtime/kill-feed.mjs';

test('PGCR credit and death icons share one credited death across views and weapons', () => {
  const rifle = 'weapons\\sniper rifle\\sniper rifle';
  const specifications = [
    [true, 0x4007, 'weapons\\pistol\\pistol'], [false, 0x4008, rifle],
    [false, -257, ''], [false, -258, ''], [false, 8, rifle],
    [false, -258, '', 1], [false, 0, ''],
  ];
  const events = specifications.map(([pgcr_three_shot, death_weapon, feed_weapon_tag, relationship=0], i) =>
    ({kind:2, slot:7, victim:10, source_tick:30+i, relationship, pgcr_three_shot, death_weapon, feed_weapon_tag}));
  const deaths = events.map((e,i) => ({source_tick:e.source_tick, kind:e.relationship ? 'betrayal' : 'kill',
    killer_slot:e.slot, victim_slot:e.victim, event_index:i, weapon_id:null}));
  const args = {slots:[7,10], events, deaths};
  const {gameplay,feedWeapons} = nativeKillAwards(args);
  for (const [i, metric] of gameplay.metrics.entries()) {
    const [scorer,other] = metric.players;
    assert.equal(scorer.value,1);
    assert.equal(scorer.examples[0].kill_event_index,[0,2,3][i]);
    assert.equal(scorer.evaluated_kills,6);
    assert.equal(scorer.estimates,undefined);
    assert.equal(other.value,0);
  }
  const sniper = applySniperFeed({kills:[], excluded:[], recovered_weapons:[]}, {deaths}, feedWeapons, 64);
  assert.deepEqual(sniper.kills, [{event_index:1,zoom:'unzoomed',method:'kill_feed'},
    {event_index:4,zoom:'unknown',method:'unavailable'}]);
  assert.deepEqual(sniper.recovered_weapons,[1,4]);
  assert.throws(() => nativeKillAwards({...args,events:events.slice(1)}),/Missing native death/);
  assert.equal(nativeKillAwards({...args,partialRecording:true}).gameplay.metrics[0].players[0].value,null);
});

test('a marked rifle uses the zoom on the killing shot, falling back to the icon for missing evidence', () => {
  // Derelict event 20: the first (unzoomed) pull had no hit report.
  // The accepted headshot belonged to the second, scoped pull.
  const shots = [
    {event_index:20, zoom:'zoomed', method:'client_pull'},
    {event_index:21, zoom:'unzoomed', method:'projectile'},
    {event_index:22, zoom:'unknown', method:'unavailable'},
  ];
  const combat = {deaths:shots.map(({event_index}) => ({event_index, weapon_id:'rifle'}))};
  const feed = new Map(shots.map(({event_index}) => [event_index, {rifle:true, noscope:true}]));
  const sniper = {kills:shots, recovered_weapons:[], excluded:[]};
  const marked = shots.map(({event_index}) => ({event_index, zoom:'unzoomed', method:'kill_feed'}));
  assert.deepEqual(applySniperFeed(sniper, combat, feed, 64).kills, [shots[0], shots[1], marked[2]]);
  assert.deepEqual(applySniperFeed(sniper, combat, feed, 63).kills, marked);
});
