import {sourceTickLimit} from '../film-limits.mjs';
import assert from 'node:assert/strict';
import { open } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';
import { verifyPlayback as verifyBasePlayback } from './film-v2-120.mjs';
import {classifyNetworkHost,readHostRosterEvidence} from '../network-host.mjs';
import {observeDamageOwner} from '../roster-recovery.mjs';
import {unpackNetworkColumns,inspectTickBlocks,sectionReader} from '../format3-codec.mjs';

export function unpackMszip(packed, expected) {
  assert.ok(packed.length >= 24 && packed.readUInt32LE(0) === 0xc0e5510a
    && packed.readUInt16LE(4) === 24 && packed[7] === 2, 'Invalid MSZIP header');
  assert.equal(packed.readBigUInt64LE(8), BigInt(expected), 'MSZIP size mismatch');
  assert.equal(packed.readBigUInt64LE(16), BigInt(Math.min(expected, 32768)), 'Invalid MSZIP chunk size');
  let checksum = 0xffffffff;
  for (let position = 0; position < 24; position++) {
    if (position === 6) continue;
    checksum ^= packed[position];
    for (let bit = 0; bit < 8; bit++) checksum = (checksum >>> 1) ^ (checksum & 1 ? 0xedb88320 : 0);
  }
  assert.equal(packed[6], (checksum ^ 0xffffffff) & 255, 'Invalid MSZIP checksum');
  const output = Buffer.alloc(expected);
  let offset = 24, produced = 0;
  while (produced < expected) {
    assert.ok(offset + 6 <= packed.length, 'Truncated MSZIP chunk');
    const length = packed.readUInt32LE(offset);
    offset += 4;
    assert.ok(length >= 2 && offset + length <= packed.length
      && packed.subarray(offset, offset + 2).toString('ascii') === 'CK', 'Invalid MSZIP chunk');
    const wanted = Math.min(32768, expected - produced);
    const decoded = inflateRawSync(packed.subarray(offset + 2, offset + length), {
      dictionary: output.subarray(Math.max(0, produced - 32768), produced), maxOutputLength: wanted, info: true,
    });
    assert.equal(decoded.buffer.length, wanted, 'Truncated MSZIP output');
    assert.equal(decoded.engine.bytesWritten, length - 2, 'Trailing MSZIP chunk data');
    decoded.buffer.copy(output, produced);
    produced += wanted;
    offset += length;
  }
  assert.equal(offset, packed.length, 'Trailing MSZIP data');
  return output;
}

async function readBlock(file, offset, length) {
  const result = Buffer.alloc(length);
  assert.equal((await file.read(result, 0, length, offset)).bytesRead, length, 'Truncated film section');
  return result;
}

const CLIENT_FIXED_SIZES = new Map([[64,4],[65,132],[66,4],[67,68],[68,44],[69,64],[70,112],[71,16],[73,64],[80,0],[81,0],[82,0],[83,16]]);
const CLIENT_BATCH_STRIDES = new Map([[74,8],[75,11],[76,5],[77,3],[78,5]]);

// data_delete_all("players") seeds the initial datum identifier from "pl".
// datum_new increments it for each seat. The simulator separately checks the
// live datum, quit flag, team and UTF-16 name before applying the join reset.
function repeatsInitialSeat(join, roster, locals) {
  if (!roster) return false;
  const handle = join.readUInt32LE(0), slot = handle & 65535;
  if (slot >= roster.readUInt32LE(4) || (locals & (1 << slot)) || (handle >>> 16) !== 0xec70 + slot)
    return false;
  const row = 16 + 28 * slot;
  return join.readInt32LE(8) === 0 && join.readInt32LE(4) === roster[row]
    && join.readUInt16LE(12) !== 0 && join.subarray(12,36).equals(roster.subarray(row+4,row+28));
}

async function inspectNetwork(file, offset, size, firstTick, ticks, players, localPlayers, recoveryContext, clientView = false, observeRecord) {
  assert.ok(size >= 32 && size <= 96 * 1024 * 1024 + 32, 'Invalid FNET size');
  const read = sectionReader(file, offset, offset + size);
  const header = await read(offset, 32);
  const words = Array.from({ length: 8 }, (_, index) => header.readUInt32LE(index * 4));
  assert.ok(words[0] === 0x54454e46 && words[1] === 2 && words[2] === 32, 'Unsupported FNET layout');
  const capped = clientView && recoveryContext.allowCappedClientNetwork && words[5] === 1;
  if (!capped) assert.equal(words[5], 0, 'Capped or unknown FNET flags');
  assert.equal(words[7], size - 32, 'Invalid FNET packed size');
  assert.ok(words[6] <= Math.floor(words[7] / 24), 'Invalid FNET block count');
  let cursor = 32, count = 0, rawBytes = 0, previous = -1, applications = 0;
  const joined = new Set();
  const changedOpeningSlots = new Set();
  const owners = new Map();
  const clocks = [];
  let rosterChanged = false;
  let maxPlayerSlot = players - 1;
  let initialDropMask, observedRemoteMask = 0, initialRosterChanged = false, initialMaskChanged = false;
  const sizes = new Map([[1, 68], [2, 108], [3, 4], [4, 8], [5, 0], [6, 8], [7, 36], [8, 124], [9, 0], [10, 32], [11, 56], [12, 20], [14, 8], [15, 0], [16, 16], [17, 124], [18, 4], [19, 0]]);
  for (let block = 0; block < words[6]; block++) {
    assert.ok(cursor + 24 <= size, 'Truncated FNET block');
    const entry = await read(offset + cursor, 24);
    const [rawSize, packedSize, first, last, records, flags] = Array.from({ length: 6 }, (_, index) => entry.readUInt32LE(index * 4));
    cursor += 24;
    assert.ok(rawSize > 0 && rawSize <= 16 * 1024 * 1024 && packedSize > 0 && cursor + packedSize <= size
      && records > 0 && records <= Math.floor(rawSize / 8) && flags <= 3, 'Invalid FNET block bounds');
    const packed = await read(offset + cursor, packedSize);
    const expanded = flags & 1 ? unpackMszip(packed, rawSize) : packed;
    const raw = flags & 2 ? unpackNetworkColumns(expanded, records) : expanded;
    assert.equal(raw.length, rawSize, 'FNET raw size mismatch');
    let position = 0;
    for (let record = 0; record < records; record++) {
      assert.ok(position + 8 <= raw.length, 'Truncated FNET record');
      const tick = raw.readUInt32LE(position), type = raw.readUInt16LE(position + 4), length = raw.readUInt16LE(position + 6);
      if (clientView && type >= 64) {
        assert.ok(type <= 83, 'Unsupported client FNET record');
        if (CLIENT_FIXED_SIZES.has(type)) assert.equal(length,CLIENT_FIXED_SIZES.get(type),'Invalid client FNET record size');
        else if(CLIENT_BATCH_STRIDES.has(type)) assert.ok(length>0&&length%CLIENT_BATCH_STRIDES.get(type)===0,'Invalid client FNET batch');
        else if(type===72) assert.ok(length>0&&length<=0xf00,'Invalid client game state');
        else assert.ok(type===79&&length>=4&&length<=0xe00,'Invalid client engine write');
      } else if(type===13) assert.ok(length>=34&&length<=624&&(length-24)%10===0,'Invalid position table');
      else assert.equal(length, sizes.get(type), 'Unsupported FNET record ' + type);
      assert.ok(position + 8 + length <= raw.length && tick >= previous && tick <= firstTick + ticks,
        'Invalid FNET record bounds or time');
      if (record === 0) assert.equal(tick, first, 'FNET first tick mismatch');
      if (record === records - 1) assert.equal(tick, last, 'FNET last tick mismatch');
      if(clientView&&type===79) {
        const payload=raw.subarray(position+8,position+8+length);
        let at=4;
        while(at<payload.length) {
          assert.ok(at+5<=payload.length,'Truncated client engine write');
          const region=payload[at],offset=payload.readUInt16LE(at+1),count=payload.readUInt16LE(at+3);
          assert.ok(region<9&&offset+count<=65536&&at+5+count<=payload.length,'Invalid client engine write bounds');
          // Region-specific bounds are additionally checked by the pinned engine.
          at+=5+count;
        }
      }
      if (observeRecord) observeRecord(tick, type, raw.subarray(position + 8, position + 8 + length));
      if (clientView && type === 64) {
        const gameTick = raw.readInt32LE(position + 8);
        assert.ok(gameTick >= 0 && gameTick <= 0x7fffffff - ticks, 'Invalid client clock');
        const clock={frame:tick,game_tick:gameTick};
        if(clocks.at(-1)?.frame===tick)clocks[clocks.length-1]=clock;
        else clocks.push(clock);
      }
      if (type === 18) {
        const player = raw.readInt16LE(position + 8), source = raw.readInt16LE(position + 10);
        assert.ok(player >= 0 && player < 16 && source >= -1, 'Invalid client teleport decision');
      }
      if (type === 3) {
        const mask = raw.readUInt32LE(position + 8);
        assert.equal(mask >>> 16, 0, 'FNET drop mask exceeds converter limit');
        if (initialDropMask === undefined && tick === 0) initialDropMask = mask;
        if (tick === 0 && mask !== initialDropMask) initialMaskChanged = true;
        observedRemoteMask |= mask;
      }
      if (tick === 0 && (type === 4 || type === 7)) initialRosterChanged = true;
      if (tick === 0 && (type === 4 || type === 6)) changedOpeningSlots.add(raw.readUInt16LE(position+8));
      if (type === 6 || type === 7) rosterChanged = true;
      if (type === 4 || type === 6 || type === 7) recoveryContext.observeRosterChange?.(tick);
      if (type === 2 && tick < firstTick + ticks) observeDamageOwner(owners, raw.subarray(position+8,position+8+length),tick);
      if (type === 7) {
        const handle = raw.readUInt32LE(position + 8), slot = handle & 65535;
        assert.ok(slot < 16, 'Joined player exceeds converter limit');
        const repeated = clientView && tick === 0 && firstTick === 0 && !changedOpeningSlots.has(slot)
          && repeatsInitialSeat(raw.subarray(position+8,position+8+length), recoveryContext.initialRoster,
            recoveryContext.localMask);
        if (!repeated) {
          assert.ok(!joined.has(handle), 'Duplicate joined player identity');
          joined.add(handle);
          if (tick === 0) changedOpeningSlots.add(slot);
        }
        maxPlayerSlot = Math.max(maxPlayerSlot, slot);
        assert.ok(players + joined.size <= 16, 'Participant roster exceeds converter limit');
        assert.ok(raw.readInt32LE(position + 16) >= 0, 'Invalid join respawn timer');
      }
      // blampc_film_play_end applies the client changes keyed to tick_count
      // after its last frame. Host films do not apply this closing boundary.
      if (type !== 3 && type !== 9 && type !== 13 && type !== 14 && type !== 15 && type !== 16 && type !== 19 && type !== 81 && type !== 82
        && (tick < firstTick + ticks || clientView && tick === ticks)) applications++;
      position += 8 + length;
      previous = tick;
    }
    assert.equal(position, rawSize, 'Trailing FNET record bytes');
    count += records;
    rawBytes += rawSize;
    assert.ok(rawBytes <= 512 * 1024 * 1024, 'FNET expansion limit exceeded');
    cursor += packedSize;
  }
  assert.equal(cursor, size, 'Trailing FNET blocks');
  assert.equal(count, words[3], 'FNET record count mismatch');
  assert.equal(rawBytes, words[4], 'FNET byte count mismatch');
  if (clientView) {
    assert.ok(clocks.length ? clocks[0].frame === firstTick : capped, 'Client film lacks initial clock');
    return {records:count,applications,blocks:words[6],clocks,
      ...(capped ? {failure:{reason:'capped_network',flags:words[5],record_count:count,
        last_recorded_frame:count ? previous : null}} : {})};
  }
  const roster_recovery = undefined;
  const hostSlots = Array.from({ length: players }, (_, slot) => slot)
    .filter(slot => !(initialDropMask & (1 << slot)));
  let host;
  if (firstTick === 0 && initialDropMask > 0 && initialDropMask >>> players === 0
    && !initialRosterChanged && !initialMaskChanged) {
    if (hostSlots.length === localPlayers
      && hostSlots.every(slot => !(observedRemoteMask & (1 << slot)))) {
      host = { provenance: 'initial_fnet_drop_mask_v1', source_tick: 0, initial_player_count: players,
        local_player_count: localPlayers, remote_player_mask: initialDropMask, host_slots: hostSlots };
    } else if (hostSlots.length === 0 && localPlayers === 1) {
      // Beta 8's recorder clamps opts->players to one even on a dedicated host.
      // The tick-zero mask positively identifies every initial player as remote;
      // zero local players here is derived evidence, not the envelope placeholder.
      host = { provenance: 'initial_fnet_all_remote_v1', source_tick: 0, initial_player_count: players,
        local_player_count: 0, remote_player_mask: initialDropMask, host_slots: [] };
    }
  }
  if(recoveryContext.botAwareHost)host=classifyNetworkHost({players,localPlayers,initialDropMask,observedRemoteMask,
    firstTick,initialRosterChanged,initialMaskChanged,maxSeats:recoveryContext.maxSeats,rosterEvidence:recoveryContext.rosterEvidence});
  return { records: count, applications, blocks: words[6], participant_count: players + joined.size,
    max_player_slot: maxPlayerSlot, ...(host ? { host } : {}), ...(roster_recovery ? {roster_recovery} : {}) };
}

export const readEnvelope = (path, options) => readPerformanceEnvelope(path, 9848, options);

export async function readPerformanceEnvelope(path, protocol, {allowClientView = false,botAwareHost = false, allowCappedClientNetwork = false,
  allowTextClientSettings = false, textClientSettingsRate = allowTextClientSettings ? 120 : undefined,
  allowMissingTextSettingsId = false, exporterRevision, observeTickBlock, observeRecord, observeRosterChange} = {}) {
  const beta9 = protocol === 9871;
  assert.ok(beta9 || protocol === 9848, 'Unsupported Performance Build protocol');
  const maxSeats = beta9 ? 8 : 4;
  const optionsSize = beta9 ? 13620 : 13360;
  const variantSize = beta9 ? 468 : 440;
  const file = await open(path, 'r');
  try {
    const { size } = await file.stat();
    assert.ok(size >= 504 && size <= 512 * 1024 * 1024, 'Invalid film size');
    const head = await readBlock(file, 0, 504);
    const words = Array.from({ length: 32 }, (_, index) => head.readUInt32LE(index * 4));
    assert.ok(words[0] === 0x314d4c46 && words[1] === 3 && words[2] === protocol && [30,120].includes(words[3]) && words[5] === 32
      && words[6] === maxSeats && [504,536].includes(words[16]), 'Unsupported film layout');
    assert.ok(words[11] > 0 && words[11] <= sourceTickLimit(protocol, words[3], exporterRevision) && words[25] > 0 && words[25] <= maxSeats, 'Invalid tick or seat count');
    const flags = words[7], network = Boolean(flags & 2), universal = Boolean(flags & 8);
    const clientView = Boolean(flags & 64);
    const textSettings = allowClientView && clientView && words[3] === textClientSettingsRate
      && words[4] === optionsSize + 8 && words[22] === variantSize && words[24] > 0 && words[24] <= 1024 * 1024
      && (head.readBigUInt64LE(488) !== 0n || allowMissingTextSettingsId) && head.subarray(384,448).every(byte => byte === 0);
    assert.ok(textSettings || [optionsSize, optionsSize + 4].includes(words[4]), 'Unsupported Performance Build options layout');
    // Beta 8 writes MAP_SOURCE even for a local map with no Workshop identity.
    assert.equal(flags & ~((allowClientView ? 123 : 59) | (beta9 ? 0x3f80 : 128)), 0, 'Unknown film flags');
    assert.ok(!clientView || network && universal, 'Client view requires UNIVERSAL networking');
    assert.equal(network, universal, 'Network film requires UNIVERSAL world changes');
    let players = network ? words[31] & 255 : words[25];
    assert.ok(players > 0 && players <= 16, 'Network roster exceeds sixteen-player converter limit');

    const stream = words[17], trailer = words[12];
    assert.ok(stream >= 504 && stream < trailer && trailer <= size - 8 && [1, 2].includes(words[14]),
      'A closed film with a trailer is required');
    const netOffset = head.readUInt32LE(448), netSize = head.readUInt32LE(452);
    const namesOffset = head.readUInt32LE(456), namesSize = head.readUInt32LE(460);
    const createdUtc = head.readBigUInt64LE(464);
    assert.ok(createdUtc <= 253402300799n, 'Invalid Beta 8 UTC timestamp');

    assert.ok((flags & 48) !== 48, 'Conflicting network link flags');
    assert.ok(network || !(flags & 48), 'Local film declares a network link');
    const spans = [[0, words[16]], [stream, trailer]];
    for (const [offset, length, before] of [
      [words[18], words[4], true], [words[19], words[20], true], [words[21], words[22], true],
      [words[23], words[24], true], [words[26], words[27], false], [words[28], words[29], false],
      [netOffset, netSize, false], [namesOffset, namesSize, true],
      [head.readUInt32LE(480), head.readUInt32LE(484), false],
      [head.readUInt32LE(496), head.readUInt32LE(500), false],
    ]) {
      if (!length) { assert.equal(offset, 0, 'Empty section has an offset'); continue; }
      assert.ok(offset >= 504 && offset + length <= (before ? stream : size), 'Section outside permitted range');
      spans.push([offset, offset + length]);
    }
    let initialRoster;
    if (namesSize) {
      assert.equal(namesSize, 464, 'Unsupported recorded roster layout');
      const roster=await readBlock(file,namesOffset,namesSize);
      if (beta9 && exporterRevision >= 58 && clientView) initialRoster = roster;
      assert.equal(roster.readUInt32LE(0),0x52545352,'Invalid recorded roster');
      const count=roster.readUInt32LE(4);
      assert.ok(count>=1&&count<=16,'Invalid recorded roster count');
      // record_update retains an eight-slot compatibility envelope. Format 3
      // playback uses the complete RSTR section (film_names_load/seats_plan).
      // Read that recorded count without modifying or recovering the source.
      assert.ok(count===players || network&&players===8&&count>8,'Recorded roster count differs');
      players=count;
      assert.equal(roster.readUInt32LE(12),0,'Unknown roster fields');
      for(let slot=0;slot<players;slot++) {
        const row=roster.subarray(16+slot*28,44+slot*28);
        // FFA stores player_list_index as team_index (game_engine_player_added),
        // so all sixteen player indices are valid, in addition to NONE.
        assert.ok((row[0]<16||row[0]===255)&&(row[1]<=3||row[1]===255)
          &&row.readUInt16LE(2)===0,'Invalid recorded team');
      }
    }
    await inspectTickBlocks(file,stream,trailer,words[11],observeTickBlock);
    const tail = await readBlock(file, trailer, 8), samples = tail.readUInt32LE(4);
    assert.ok(tail.readUInt32LE(0) === 0x314c5254 && samples > 0 && samples <= 40000, 'Invalid hash trailer');
    const end = trailer + 8 + samples * 16;
    assert.ok(end <= size, 'Truncated hash samples');
    spans.push([trailer, end]);
    spans.sort((left, right) => left[0] - right[0]);
    for (let index = 1; index < spans.length; index++) assert.ok(spans[index - 1][1] <= spans[index][0], 'Overlapping sections');
    assert.ok(words[20] > 0 && words[20] <= 1024 * 1024, 'Invalid Beta 8 settings size');
    const settings = (await readBlock(file, words[19], words[20])).toString('utf8');
    const botSettings = new Map();
    let section = '';
    for (const line of settings.split(/\r?\n/)) {
      const heading = line.trim().match(/^\[([^\]]+)\]$/);
      if (heading) section = heading[1].toLowerCase();
      const field = line.match(/^\s*(bots|bot_skill|bot_teams)\s*=\s*(.*?)\s*$/i);
      if (section !== 'tuning' || !field) continue;
      const key = field[1].toLowerCase();
      assert.ok(!botSettings.has(key), 'Duplicate Beta 8 bot setting');
      botSettings.set(key, field[2]);
    }
    const declaredBots = botSettings.get('bots') ?? '0';
    let configuredBots = 0;
    if (textSettings) {
      configuredBots = Number(declaredBots);
      assert.ok(Number.isInteger(configuredBots) && configuredBots >= 0 && configuredBots <= 11, 'Invalid Beta 8 bot roster');
    } else if (words[4] === optionsSize + 4) {
      configuredBots = (await readBlock(file, words[18] + optionsSize, 4)).readUInt32LE(0);
      assert.ok(configuredBots > 0 && configuredBots <= 11 && (network || players + configuredBots <= 12),
        'Invalid Beta 8 bot roster');
    }
    // Network playback uses the recorded player roster even when the recorder's local lobby had bots configured.
    const bots = network ? 0 : configuredBots;
    assert.equal(declaredBots, String(configuredBots), 'Beta 8 bot count differs from recorded settings');
    if (configuredBots) {
      assert.match(botSettings.get('bot_skill') ?? '', /^[0-4]$/, 'Invalid Beta 8 bot skill');
      const teams = (botSettings.get('bot_teams') ?? '').split(',').map(team => team.trim());
      assert.ok(teams.length <= 11 && teams.every(team => (beta9 ? /^(auto|[0-3])$/i : /^(auto|[01])$/i).test(team)), 'Invalid Beta 8 bot teams');
      players += bots;
    }
    const text = (start, stop) => head.subarray(start, stop).toString('utf8').split('\0')[0];
    const map = text(128, 256);
    assert.match(map, /^[a-zA-Z0-9_-]+$/, 'Invalid map name');
    assert.equal(Boolean(netSize), universal, 'FNET section and film flags disagree');
    // Beta 8 inserted flag/ball reset settings: teamplay is 19 and fireteams 25.
    const variant = words[22] === variantSize ? await readBlock(file,words[21],variantSize) : undefined;
    let rosterEvidence;
    if(botAwareHost&&network&&!clientView) {
      const limit=Math.min(size,...spans.map(span=>span[0]).filter(offset=>offset>=end),
        ...(words[16]===536?[(await readBlock(file,512,8)).readUInt32LE(0)+(await readBlock(file,512,8)).readUInt32LE(4)]:[]));
      const firstSample=await readBlock(file,trailer+8,16);
      assert.equal(firstSample.readUInt32LE(0),words[10],'First recorded hash tick differs');
      rosterEvidence=await readHostRosterEvidence(file,{at:end,limit,firstTick:words[10],
        firstHash:firstSample.readBigUInt64LE(8),players});
    }
    const net = universal ? await inspectNetwork(file, netOffset, netSize, words[10], words[11], players, words[25], {
      botAwareHost,allowCappedClientNetwork,rosterEvidence,initialRoster,localMask:head.readUInt32LE(476) & 65535,
      maxSeats:4,teams:words[30],namesSize,ffa:Boolean(variant && variant.readInt32LE(128+19*4) === 0
        && variant.readInt32LE(128+25*4) === 0 && head.readUInt32LE(472) === 0),
      observeRosterChange,
    }, clientView, observeRecord) : undefined;
    if (net?.roster_recovery) players = net.roster_recovery.initial_player_count;
    return { format: 3, protocol_revision: words[2], tick_rate: words[3], ticks: words[11], players, map,
      map_bytes: words[15], hash_samples: samples, hash_period: words[13], first_update: words[10],
      end_reason: words[14], gametype: text(256, 384), build: text(384, 448),
      ...(textSettings ? {text_settings_options_bytes:words[4]} : {}),
      ...(createdUtc ? { created_utc: Number(createdUtc) } : {}),
      ...(allowClientView ? {recording_kind:clientView?'client-view':'host',
        match_id:head.readBigUInt64LE(488).toString(16).padStart(16,'0'),
        recorded_own_player:(head.readUInt32LE(476) >>> 16) & 255,
        recorded_local_player_mask:head.readUInt32LE(476) & 65535} : {}),
      ...(bots ? { bots } : {}), ...(net ? { network: net } : {}) };
  } finally { await file.close(); }
}

export function verifyPlayback(log, envelope) {
  const result = verifyBasePlayback(log, envelope);
  if (envelope.network?.records) {
    const applied = [...log.matchAll(/network changes put back: (\d+), (\d+) refused/g)].at(-1);
    assert.ok(applied, 'Missing network replay verification');
    assert.equal(Number(applied[2]), 0, 'Network replay refused recorded changes');
    assert.equal(Number(applied[1]), envelope.network.applications, 'Incomplete network replay');
  }
  return result;
}
