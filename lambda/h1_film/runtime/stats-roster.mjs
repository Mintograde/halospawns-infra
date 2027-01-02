// Additive source audit; does not alter simulation products or frozen recipes.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {readEnvelope} from './film.mjs';
import {unpackMszip} from './adapters/beta5-v2-120.mjs';
import {unpackNetworkColumns} from './format3-codec.mjs';

// Network seats can be reused. The exporter allocates a distinct participant
// per handle, in order of creation. Require the simulated player intervals to
// agree with the host records before attributing any seat to a participant.
export function observeHostRoster() {
  const changes = [];
  function observe(tick, type, body) {
    // At most 16 arrivals and 16 departures. A team change disqualifies
    // fixed-team appearances. Keep one overflow sentinel, never a raw block.
    if (changes.length > 32) return;
    if (type === 7) {
      changes.push({tick, type, seat:body.readUInt16LE(0), team:body.readInt32LE(4),
        name:body.toString('utf16le',12).split('\0')[0]});
    } else {
      changes.push({tick, type, seat:body.readUInt32LE(0), leave:body.readUInt32LE(4)});
    }
  }
  function appearances(envelope, encoding, sourceHash) {
    const end = encoding.analytics.match_end_source_tick;
    const host = envelope.network?.host;
    if (!host || host.bot_slots?.length !== 0 || envelope.network.roster_recovery || envelope.first_update !== 0
        || encoding.source_first_clock !== 0 || !Number.isInteger(end) || end <= 0
        || !encoding.appearances || !changes.length || changes[0].tick >= end) return;
    const seats = Array.from({length:host.initial_player_count}, (_, seat) =>
      ({physical_slot:seat, start_tick:0, leave_tick:null}));
    const lastBySeat = new Map(seats.map(row => [row.physical_slot, row]));
    for (const {tick,type,seat,leave,name,team} of changes) {
      if (tick >= end) break;
      if (!tick || type === 6 || seat >= 16) return;
      const prior = lastBySeat.get(seat);
      if (type === 4) {
        if (!prior || prior.leave_tick !== null || leave <= prior.start_tick || leave < tick || leave >= end) return;
        prior.leave_tick = leave; // The host retires the player after a short delay.
      } else {
        if (seats.length >= 16 || (prior && (prior.leave_tick === null || prior.leave_tick > tick))) return;
        const observed = encoding.appearances[seats.length];
        if (!observed || observed.name !== name || observed.team_index !== team) return;
        const row = {physical_slot:seat, start_tick:tick, leave_tick:null};
        seats.push(row);
        lastBySeat.set(seat,row);
      }
    }
    if (seats.length !== Object.keys(encoding.appearances).length) return;
    const players = [];
    for (const [slot_index,row] of seats.entries()) {
      const a = encoding.appearances[slot_index];
      if (!a?.contiguous || a.start_tick !== row.start_tick
          || a.end_tick_exclusive !== (row.leave_tick ?? end+1)
          || !Number.isInteger(a.initial_score) || a.initial_score < -2147483648 || a.initial_score > 2147483647
          || !Number.isInteger(a.team_index) || a.team_index < 0 || a.team_index >= 16) return;
      players.push({slot_index, ...row, team_index:a.team_index, initial_score:a.initial_score});
    }
    return {version:1, source_sha256:sourceHash, tick_rate:envelope.tick_rate, players};
  }
  return {observe, appearances};
}

export function stableNetworkRoster(bytes, start, end) {
  if (!bytes.length) return true;
  assert.ok(bytes.length >= 32 && bytes.readUInt32LE(0) === 0x54454e46);
  const version = bytes.readUInt32LE(4);
  assert.ok(version === 1 || version === 2);
  assert.equal(bytes.readUInt32LE(20), 0);
  let cursor = 32, seen = 0, stable = true;
  for (let block = 0; block < bytes.readUInt32LE(24); block++) {
    assert.ok(cursor + 24 <= bytes.length);
    const rawSize=bytes.readUInt32LE(cursor), packedSize=bytes.readUInt32LE(cursor+4);
    const records=bytes.readUInt32LE(cursor+16), flags=bytes.readUInt32LE(cursor+20);
    assert.ok(rawSize > 0 && rawSize <= 16*1024*1024 && flags <= (version===2?3:1));
    cursor += 24;
    assert.ok(cursor+packedSize <= bytes.length);
    const packed=bytes.subarray(cursor,cursor+packedSize);
    const expanded=flags&1?unpackMszip(packed,rawSize):packed;
    const raw=flags&2?unpackNetworkColumns(expanded,records):expanded;
    assert.equal(raw.length,rawSize);
    let at=0;
    for(let i=0;i<records;i++) {
      assert.ok(at+8<=raw.length);
      const tick=raw.readUInt32LE(at), type=raw.readUInt16LE(at+4), size=raw.readUInt16LE(at+6);
      assert.ok(at+8+size<=raw.length);
      // Team changes also invalidate a fixed-team category. Events after the
      // match result do not turn a completed game into a departure game.
      if(tick>=start && tick<end && [4,6,7].includes(type))stable=false;
      at+=8+size;
    }
    assert.equal(at,raw.length);
    cursor+=packedSize; seen+=records;
  }
  assert.equal(cursor,bytes.length);
  assert.equal(seen,bytes.readUInt32LE(12));
  return stable;
}

export async function auditRoster(path, start, end) {
  const envelope=await readEnvelope(path,{botAwareHost:true});
  const bytes=await readFile(path);
  assert.ok(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end>=start&&end<=envelope.ticks);
  const extended=bytes.readUInt32LE(64)>=480;
  const offset=extended?bytes.readUInt32LE(448):0, size=extended?bytes.readUInt32LE(452):0;
  assert.ok(offset+size<=bytes.length);
  return rosterAudit(envelope,createHash('sha256').update(bytes).digest('hex'),start,end,
    stableNetworkRoster(bytes.subarray(offset,offset+size),start,end));
}

export function rosterAudit(envelope, sourceHash, start, end, stable) {
  const bots=envelope.network?.host?.bot_slots?.length ?? (envelope.format===3 && envelope.network ? null : envelope.bots??0);
  return {version:1,source_sha256:sourceHash,start_tick:start,end_tick:end,stable,
    bot_count:bots,initial_player_count:envelope.players};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await auditRoster(process.argv[2],Number(process.argv[3]),Number(process.argv[4]))));
}
