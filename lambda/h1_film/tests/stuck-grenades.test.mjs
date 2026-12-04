import assert from 'node:assert/strict';
import test from 'node:test';
import {reconstructedSticks} from '../runtime/stuck-grenades.mjs';

const unit = 0xe2000002, other = 0xe2010002;
const tags = {direct:new Map([[11, 25]]), possible:new Set([10, 11]), grenades:new Set([25])};
const death = (tick, kind='kill') => ({event_index:tick, source_tick:tick, kind, killer_slot:0, victim_slot:1});
const observation = (tick, damage, credit, projectile=0, parent=0) =>
  [tick+90,0,0,1,unit,damage,credit,projectile,parent,0];
function classify(deaths, observations, partial=false) {
  return reconstructedSticks({combat:{deaths, death_coverage:{status:'complete'}}, observations,
    tags, slots:[0,1], first:90, partial}).players;
}

test('only the attached enemy killed by the credited grenade counts', () => {
  const deaths = [1,2,3,4,5,6].map(t => death(t));
  deaths.push(death(7,'betrayal'), death(8,'suicide'));
  const [player, victim] = classify(deaths, [
    observation(1,10,1,80,unit), observation(2,10,1,80,other), observation(3,11,1),
    observation(4,11,0), observation(5,99,1), observation(6,10,1),
    observation(7,11,1), observation(8,11,1)]);
  assert.deepEqual(player.examples.map(e => [e.kill_event_index,e.grenade_evidence.method]),
    [[1,'projectile_detonation'],[3,'attached_damage_tag']]);
  assert.equal(player.evaluated_kills,6);
  assert.equal(player.unknown_kills,1);
  assert.equal(player.value,null);
  assert.deepEqual(player.coverage,{status:'partial',reason:'missing_grenade_evidence'});
  assert.equal(victim.value,0);
});

test('duplicate or absent evidence never supplies a zero or a second award', () => {
  const yes=observation(1,11,1);
  for (const [deaths, observations] of [[[death(1),death(1)],[yes]], [[death(1)],[yes,yes]], [[death(1)],[]]]) {
    const [p] = classify(deaths,observations);
    assert.equal(p.unknown_kills,deaths.length);
    assert.equal(p.observed_count,0);
    assert.equal(p.value,null);
  }
  assert.deepEqual(classify([],[],true)[0].coverage,{status:'partial',reason:'partial_recording'});
});

// The shooter reported an explosion and optionally a second, attached-only hit
// from the same throw. A grenade can lose its parent before the blast is logged.
function clientKill({parent, direct, dealTarget=unit}) {
  function table(name, stride, count, write) {
    const bytes = Buffer.alloc(stride * count);
    for (let i=0; i<count; ++i) write(bytes.subarray(i*stride, (i+1)*stride), i);
    return {name, stride, count, bytes, capped:false};
  }
  const verdict = table('verdicts',88,1,b => {
    b.writeUInt32LE(91); b[7]=1; b.writeUInt32LE(unit,8); b.writeInt32LE(20,16);
  });
  const shots = table('shots',88,direct ? 2 : 1,(b,i) => {
    b.writeInt32LE(19); b.writeInt32LE(i ? -1 : 20,4); b[11]=13;
    b.writeUInt32LE(i ? direct : unit,12); b.writeUInt32LE(i ? 11 : 10,16);
  });
  const pulls = table('pulls',48,1,b => { b.writeUInt32LE(25,12); b[45]=2; });
  const blasts = table('blasts',28,1,b => {
    b.writeInt32LE(19); b.writeUInt16LE(parent,22); b[24]=3; b[26]=1;
  });
  const source = {ledger:{tables:[verdict]}, deals:[{kind:3,deal:1,clock:91,physical:0,unit:dealTarget|0}],
    accounts:[{tables:[shots,pulls,blasts],own_machine_slot:0,own_player:0,hash:'a'.repeat(64)}]};
  const row = observation(1,10,1);
  row[9]=1;
  return reconstructedSticks({observations:[row], combat:{deaths:[death(1)],death_coverage:{status:'complete'}},
    slots:[0,1], first:90, partial:false, tags, source}).players[0];
}
test('a missing blast parent requires the same throw to identify its attached target', () => {
  assert.equal(clientKill({parent:65535}).value,null);
  const p = clientKill({parent:65535,direct:unit});
  assert.equal(p.value,1);
  assert.equal(p.examples[0].grenade_evidence.attached_shot_index,1);
  assert.equal(clientKill({parent:65535,direct:other}).value,0);
  assert.equal(clientKill({parent:unit & 65535,dealTarget:other}).value,null);
  assert.equal(clientKill({parent:unit & 65535}).value,1);
});
