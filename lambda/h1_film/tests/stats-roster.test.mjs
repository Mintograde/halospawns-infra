import test from 'node:test';
import assert from 'node:assert/strict';
import {observeHostRoster, stableNetworkRoster} from '../runtime/stats-roster.mjs';

function records(events) {
  const bytes=Buffer.alloc(56+events.length*8);
  bytes.writeUInt32LE(0x54454e46,0);bytes.writeUInt32LE(2,4);
  bytes.writeUInt32LE(events.length,12);bytes.writeUInt32LE(1,24);
  bytes.writeUInt32LE(events.length*8,32);bytes.writeUInt32LE(events.length*8,36);
  bytes.writeUInt32LE(events.length,48);
  events.forEach(([tick,type],i)=>{bytes.writeUInt32LE(tick,56+i*8);bytes.writeUInt16LE(type,60+i*8);});
  return bytes;
}
test('whole-match roster excludes joins, leaves and team switches, but not post-result departures',()=>{
  for(const type of [4,6,7])assert.equal(stableNetworkRoster(records([[50,type]]),0,100),false);
  assert.equal(stableNetworkRoster(records([[100,6],[110,7]]),0,100),true);
  assert.equal(stableNetworkRoster(records([[0,3],[50,2]]),0,100),true);
  assert.equal(stableNetworkRoster(Buffer.alloc(0),0,100),true);
});
test('truncated source records cannot prove eligibility',()=>{
  assert.throws(()=>stableNetworkRoster(records([[1,6]]).subarray(0,60),0,100));
});

for (const tick_rate of [30,120]) test(`host appearances use retirement, not quit request, at ${tick_rate} Hz`, () => {
  const roster = observeHostRoster();
  const host = {initial_player_count:2, bot_slots:[]};
  const envelope = {network:{host}, first_update:0, tick_rate};
  const row = {name:'A',team_index:1,initial_score:0,contiguous:true,start_tick:0,end_tick_exclusive:67385};
  const encoding = {source_first_clock:0,analytics:{match_end_source_tick:67384}, appearances:{
    0:{...row,name:'B',team_index:0}, 1:{...row,end_tick_exclusive:33271},
    2:{...row,start_tick:36227,initial_score:13}
  }};
  const leave = Buffer.alloc(8), join = Buffer.alloc(36);
  leave.writeUInt32LE(1); leave.writeUInt32LE(33271,4);
  join.writeUInt32LE(0xec740001); join.writeUInt32LE(1,4); join.write('A',12,'utf16le');
  roster.observe(33139,4,leave);
  roster.observe(36227,7,join);
  roster.observe(67384,4,leave);
  const read = () => roster.appearances(envelope,encoding,'a'.repeat(64));
  const result = read();
  assert.equal(result.tick_rate,tick_rate);
  assert.equal(result.players[1].leave_tick,33271);
  assert.deepEqual(result.players[2],{slot_index:2,physical_slot:1,start_tick:36227,
    leave_tick:null,team_index:1,initial_score:13});
  for (const change of [{contiguous:false},{name:'B'},{start_tick:36226},{team_index:0},{initial_score:2**31}]) {
    const original = encoding.appearances[2];
    encoding.appearances[2] = {...original,...change};
    assert.equal(read(),undefined);
    encoding.appearances[2] = original;
  }
  const overlap = observeHostRoster();
  leave.writeUInt32LE(36230,4);
  overlap.observe(33139,4,leave);
  overlap.observe(36227,7,join);
  encoding.appearances[1].end_tick_exclusive = 36230;
  assert.equal(overlap.appearances(envelope,encoding,'a'.repeat(64)),undefined);
  encoding.appearances[1].end_tick_exclusive = 33271;
  host.bot_slots.push(1);
  assert.equal(read(),undefined);
});
