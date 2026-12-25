import assert from 'node:assert/strict';
import test from 'node:test';
import * as combat from '../../../halospawns-svelte/packages/viewer/src/lib/core/session/combatEvents.js';
import {cookoutReadings} from './cookout.mjs';

const rate = 120, death = 600, hostUnit = 0xe1230042;
const job = {rate, source:{tick_count:700},
  candidates:[{event_index:7, source_tick:death, killer_slot:0, victim_slot:1}]};

function world(fire, damage, unit = hostUnit) {
  return frame => ({
    current_tick:frame,
    players:[
      {player_index:0, shots_hit:Number(frame >= death), player_object_data:{
        object_id:10, health:1, shields:1, camera_x:0, camera_y:0, camera_z:0.5,
        xaim1:1, yaim1:0, zaim1:0, selected_weapon_index:0, weapons:[{
          tag_name:'weapons\\sniper rifle\\sniper rifle', object_id:11, magazine_ammo_count:frame < fire ? 2 : 1
        }]}},
      {player_index:1, name:'Target', object_ref:unit, player_object_id:unit, player_object_data:{
        object_id:unit, health:frame < death ? 1 : 0, shields:frame < damage ? 1 : 0.5,
        x:2, y:0, z:0, camo_amount:frame < death ? 1 : 0}}
    ]
  });
}

test('a host projectile checks visibility at discharge, before later damage or expiry', async () => {
  const fire = death - 3;
  const scan = damage => cookoutReadings(job, {combat, readHost:world(fire, damage)});
  assert.deepEqual(await scan(fire - 2*rate + 1), [[7,null]]);
  assert.deepEqual(await scan(fire + 1), [[7,1]]);
  assert.deepEqual(await scan(fire - 1), [[7,null]]);
});

test('ambiguous shield history cannot qualify a fully camouflaged victim', async () => {
  const host = world(death, death);
  for (const gap of [[], [host(death - 10).players[1], host(death - 10).players[1]]]) {
    const readHost = f => f === death - 10 ? {current_tick:f, players:gap} : host(f);
    assert.deepEqual(await cookoutReadings(job, {combat, readHost}), [[7,null]]);
  }
});

// One accepted remote hit, linked to primary pull zero at client clock 880.
// The shooter's world has a different body handle and starts at clock 500.
function recordedMatch() {
  const entries = {};
  function table(kind, name, stride, bytes, words) {
    const row = entries[name] = Buffer.alloc(stride);
    for (const [offset, value] of Object.entries(bytes)) row[Number(offset)] = value;
    for (const [offset, value] of Object.entries(words)) row.writeUInt32LE(value, Number(offset));
    return {kind, name, stride, count:1, entry:name};
  }
  const host = {tables:[
    table('ledger','deaths',88,{5:1},{0:death}),
    table('ledger','damage',28,{4:1,5:1},{0:death,8:hostUnit}),
    table('ledger','verdicts',88,{},{0:death,8:hostUnit,16:882})
  ]};
  const client = {id:'client-0', status:'available', recorded_own_player:0, frame_count:700,
    clocks:[{frame:0,game_tick:500}], alignment:{account_entry:'client-0/account'}, tables:[
      table('client','pulls',48,{44:1},{0:880}),
      table('client','shots',88,{11:8},{0:881,4:882,12:hostUnit})
    ]};
  const header = entries[client.alignment.account_entry] = Buffer.alloc(160);
  header.writeUInt32LE(0x3143444c);
  header.writeUInt32LE(12,4);
  return {manifest:{tracks:[host,client]}, readEntry:id=>entries[id]};
}

test('a linked shooter recording tests the victim on the unique local pull frame', async () => {
  const match = recordedMatch();
  const fire = 380;
  const scan = (localHit, hostHit) => cookoutReadings(job, {
    combat, match, readHost:world(death, hostHit), readClient:() => world(fire, localHit, 42)
  });
  assert.deepEqual(await scan(fire - 20, death), [[7,null]]);
  assert.deepEqual(await scan(fire + 1, death - 5), [[7,1]]);
  // Repeated local clocks cannot identify the firing frame. Use the host.
  match.manifest.tracks[1].clocks.push({frame:400,game_tick:880});
  assert.deepEqual(await scan(fire - 20, death), [[7,1]]);
  assert.deepEqual(await scan(fire + 1, death - 5), [[7,null]]);
});
