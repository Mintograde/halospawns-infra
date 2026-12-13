import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {inspectMatchFilm,matchFilmPolicy} from './match-film.mjs';
import {readClientAccount,readHostLedger} from './format3-diagnostics.mjs';
import {readRawPad} from './format3-pad.mjs';
import {recordedNetwork} from './recorded-network.mjs';
import {writeMatchReplay} from './pack-match-replay.mjs';
import {RECHECK_CLIENT_MATCH_EXPORTER,clientTextSettingsRate,unsupportedClientBuild} from './client-build.mjs';
import {profileById,BUILD_MATCHING} from './profiles.mjs';
import {readEnvelope} from './film.mjs';
import {completedClientDesync} from './client-desync.mjs';
import {preparePovRecovery,finishPovRecovery,recoveryEntryId} from './pov-recovery.mjs';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

export function verifyAccountPlayer(accountPlayer, part, bytes, pad, exporterRevision) {
  if (accountPlayer === part.player) return;
  if (exporterRevision >= 61 && part.envelope.protocol_revision === 9871 && pad?.seats > 1) {
    // Beta 9 labels the view by its first local player. Its account stores
    // the last local player to shoot, take a hit, or pull the trigger.
    const seats = bytes.readUInt32LE(476);
    const firstPlayer = (seats >>> 16) & 255;
    const localMask = seats & 0xffff;
    const bothPlayers = (1 << part.player) | (1 << accountPlayer);
    if (firstPlayer === part.player && localMask === pad.locals && (localMask & bothPlayers) === bothPlayers) return;
  }
  assert.equal(accountPlayer, part.player, 'Account player differs');
}

export async function exportMatchReplay({film,directory,hostWorld,hostWorldSha256,output,sourceContract}) {
  const report=JSON.parse(await readFile(join(directory,'report.json'),'utf8'));
  assert.ok(['simulation_and_encoding_verified','simulation_and_artifacts_verified'].includes(report.status));
  const raw=await readFile(film),match=inspectMatchFilm(raw,matchFilmPolicy(report.exporter_revision));
  assert.equal(match.sha256,report.provenance.film_sha256);
  const converted=JSON.parse(await readFile(join(directory,'match-tracks.json'),'utf8'));
  assert.equal(converted.source_film_sha256,match.sha256);
  assert.equal(converted.tracks.length,match.parts.length);
  const partial=[7,8,9,10,11,12,13,14,15,16,18,20].includes(sourceContract.profile_revision);
  const accountOptions={allowUnassignedPlayer:report.envelope.protocol_revision>=9844};
  assert.equal(report.exporter_revision>=16,partial,'Match policy differs from recipe');
  assert.equal(report.exporter_revision>=17,sourceContract.profile_revision>=8,'Match storage differs from recipe');
  assert.equal(report.exporter_revision>=18,sourceContract.profile_revision>=9,'Match roster policy differs from recipe');
  assert.equal(report.exporter_revision>=22,sourceContract.profile_revision>=10,'Match client build policy differs from recipe');
  assert.equal(report.engine_profile==='h1-performance-beta9-p9871-wasm-v1',[16,18,20].includes(sourceContract.profile_revision),'Beta 9 requires its match reader');
  assert.equal(report.exporter_revision>=50,sourceContract.profile_revision>=15,'Capped network policy differs from recipe');
  if(sourceContract.profile_revision>=14) assert.ok(report.exporter_revision>=40,'Recorded rate requires exporter 40');
  else {
  assert.equal(report.engine_profile==='h1-performance-beta7-p9844-wasm-v1',[11,12].includes(sourceContract.profile_revision),'Match source differs from recipe');
  if(report.engine_profile==='h1-performance-beta7-p9844-wasm-v1')
    assert.equal(report.exporter_revision>=33,sourceContract.profile_revision===12,'Match logical size policy differs from recipe');
  assert.equal(report.engine_profile==='h1-performance-beta8-p9848-wasm-v1',sourceContract.profile_revision===13,'Beta 8 match source differs from recipe');
  }
  const scratch=output+'.parts';await mkdir(scratch);
  const entries=[],tracks=[];
  // Compact packing immediately consumes these entries. Keep a bounded amount
  // of intermediate data in memory instead of writing and rereading it.
  let bufferedBytes=0;
  const bufferLimit=128*1024*1024;
  const largeFile = sourceContract.profile_revision === 20;
  const long = largeFile || sourceContract.profile_revision === 18;
  const beta9 = report.engine_profile === 'h1-performance-beta9-p9871-wasm-v1';
  assert.equal(long,beta9 && report.exporter_revision>=62,'Extended match differs from recipe');
  assert.equal(largeFile,beta9 && report.exporter_revision>=63,'Large match file differs from recipe');
  const worldRevision = long ? 19 : sourceContract.profile_revision === 16 ? 17 : 5;
  const compact = sourceContract.profile_revision >= 8;
  async function add(id,kind,bytes,extra={}) {
    assert.ok(bytes.length>0);
    let storage;
    if(compact&&bytes.length<=bufferLimit-bufferedBytes) {
      // A small slice must not pin a much larger decompressed/source buffer.
      bufferedBytes+=bytes.length;storage={bytes:Buffer.from(bytes)};
    } else {
      const path=join(scratch,`${entries.length}.bin`);
      await writeFile(path,bytes,{flag:'wx'});storage={path};
    }
    entries.push({id,kind,compression:'identity',...storage,...extra});return id;
  }
  function world(id,path,worldHash) {entries.push({id,kind:'world',compression:'identity',path,worldHash});return id;}
  // Compact readers reconstruct these entries from other stored bytes. Keep
  // their independently computed pins, without copying the expanded data.
  function derived(id, kind, length, hash) {
    entries.push({id,kind,compression:'identity',derived:{length,hash}});
    return id;
  }
  function derivedBytes(id, kind, bytes) {
    return compact ? derived(id,kind,bytes.length,digest(bytes)) : add(id,kind,bytes);
  }
  function section(bytes,at) {
    const start=bytes.readUInt32LE(at),size=bytes.readUInt32LE(at+4);
    assert.ok(start<=bytes.length&&size<=bytes.length-start);
    return size?bytes.subarray(start,start+size):null;
  }
  async function tables(track,kind,account) {
    track.tables??=[];
    for(const table of account.tables) {
      if(!table.count) {track.tables.push({kind,name:table.name,count:0,stride:table.stride,capped:table.capped});continue;}
      const entry=await derivedBytes(`${track.id}/${kind}/${table.name}`,'diagnostic-table',table.bytes);
      const chunks=[];
      for(let first=0;first<table.count;first+=2048) {
        const count=Math.min(2048,table.count-first),offset=first*table.stride,size=count*table.stride;
        chunks.push({first_row:first,row_count:count,offset,size_bytes:size,sha256:digest(table.bytes.subarray(offset,offset+size))});
      }
      track.tables.push({kind,name:table.name,count:table.count,stride:table.stride,capped:table.capped,entry,chunks});
    }
  }
  async function recorded(track,bytes) {
    track.recorded_sections={};
    // Recorder options/config may contain private credentials. Their reviewed typed
    // settings are stored separately by the API; the canonical film retains the originals.
    for(const [name,at,sizeAt] of [['gametype',84,88],
      ['input_script',92,96],['events',112,116],['roster',456,460]]) {
      const start=bytes.readUInt32LE(at),size=bytes.readUInt32LE(sizeAt);
      assert.ok(start<=bytes.length&&size<=bytes.length-start);
      if(size)track.recorded_sections[name]=await add(`${track.id}/recorded/${name}`,'recorded-section',bytes.subarray(start,start+size));
    }
    const roster=section(bytes,456);
    if(roster) {
      assert.ok(roster.length===464&&roster.readUInt32LE(0)===0x52545352&&roster.readUInt32LE(4)<=16);
      track.roster={start_flags:roster.readUInt32LE(8),players:Array.from({length:roster.readUInt32LE(4)},(_,slot)=>{
        const at=16+slot*28;return {slot,team:roster[at],fireteam:roster[at+1],name:roster.subarray(at+4,at+28).toString('utf16le').split('\0')[0]};
      })};
    }
    const ledger=section(bytes,480);
    if(ledger) {
      track.recorded_sections.ledger=await add(`${track.id}/recorded/ledger`,'host-ledger',ledger);
      await tables(track,'ledger',readHostLedger(ledger,match.host.match_id));
    }
    const rawPad=section(bytes,104);
    if(rawPad) {
      const pad=readRawPad(rawPad, sourceContract.profile_revision >= 16 ? 8 : 4, long ? 540000 : 432000),{events,samples,...metadata}=pad;
      track.pad={...metadata,original:await add(`${track.id}/recorded/pad`,'raw-pad',rawPad)};
      if(events.length)track.pad.events=await derivedBytes(`${track.id}/pad/events`,'raw-pad',events);
      if(samples.length)track.pad.samples=await derivedBytes(`${track.id}/pad/samples`,'raw-pad',samples);
    }
    const network=section(bytes,448);
    if(network) {
      track.recorded_sections.network=await add(`${track.id}/recorded/network`,'network-observations',network);
      const {blocks,length,digest,records}=recordedNetwork(network,!compact);
      if(length) {
        const id = track.id + '/network/records';
        const entry = compact ? derived(id,'network-observations',length,digest)
          : await add(id,'network-observations',Buffer.concat(records,length));
        track.network={entry,format:'h1arena.fnet-records.v2',blocks};
      }
    }
  }
  const host={id:'host',role:'host',source_film_sha256:digest(raw.subarray(match.host_offset,match.host_offset+match.host_size)),
    ...(partial?{status:'available'}:{}),
    frame_count:report.envelope.ticks,first_update:report.envelope.first_update,viewer_revision:worldRevision,
    world:world('host/world',hostWorld,hostWorldSha256),verification:report.simulation};
  await recorded(host,raw.subarray(match.host_offset,match.host_offset+match.host_size));tracks.push(host);
  const hostAccountOffset=raw.readUInt32LE(match.host_offset+496),hostAccountSize=raw.readUInt32LE(match.host_offset+500);
  if(hostAccountSize&&!match.parts.some(p=>p.account_offset===match.host_offset+hostAccountOffset&&p.account_size===hostAccountSize)) {
    const bytes=raw.subarray(match.host_offset+hostAccountOffset,match.host_offset+hostAccountOffset+hostAccountSize);
    const account=readClientAccount(bytes,accountOptions);
    host.account={...Object.fromEntries(Object.entries(account).filter(([key])=>key!=='tables')),
      original:await add('host/recorded/account','client-account',bytes)};
    await tables(host,'client',account);
  }
  for(const [index,c] of converted.tracks.entries()) {
    const part=match.parts[index];assert.deepEqual(c.part,part);
    assert.equal(c.id,`client-${index}`);
    const bytes=await readFile(join(directory,`${c.id}.h1film`));
    assert.equal(digest(bytes),c.source_film_sha256);
    // Bind the client disposition to the original recorder flag and validated extent.
    if (report.exporter_revision >= 50) {
      const base = bytes.readUInt32LE(448);
      assert.ok(base >= 504 && bytes.readUInt32LE(452) >= 32 && base + bytes.readUInt32LE(452) <= bytes.length);
      assert.equal(bytes.readUInt32LE(base),0x54454e46,'Client FNET header differs');
      const flags = bytes.readUInt32LE(base + 20);
      assert.ok(flags === 0 || flags === 1,'Unknown client FNET flags');
      assert.equal(flags === 1, c.failure?.reason === 'capped_network', 'Capped client status differs from source');
      if (flags === 1) {
        assert.equal(c.status, 'unavailable');
        const envelope = await readEnvelope(join(directory,c.id+'.h1film'), {
          allowClientView:true, allowCappedClientNetwork:true, botAwareHost:true,
          exporterRevision:report.exporter_revision,
          textClientSettingsRate:clientTextSettingsRate(report.exporter_revision, match.host.tick_rate, match.host.protocol_revision),
          allowMissingTextSettingsId:report.exporter_revision >= RECHECK_CLIENT_MATCH_EXPORTER && c.envelope.text_settings_options_bytes !== undefined,
        });
        assert.deepEqual(c.envelope,envelope);
        assert.deepEqual(c.failure,envelope.network.failure);
      }
    }
    if(c.failure?.reason==='unsupported_build') {
      const envelope=await readEnvelope(join(directory,`${c.id}.h1film`),{allowClientView:true,exporterRevision:report.exporter_revision});
      assert.deepEqual(c.envelope,envelope,'Unsupported client source envelope differs');
      assert.deepEqual(c.failure,unsupportedClientBuild(envelope,{...profileById(report.engine_profile),tick_rate:report.envelope.tick_rate},
        report.exporter_revision,BUILD_MATCHING[report.engine_profile]),'Unsupported client build evidence differs');
    }
    const unavailable=partial&&c.status==='unavailable';
    if(!unavailable)assert.match(c.world_sha256,/^[0-9a-f]{64}$/);
    if(c.recovery) {
      assert.ok(!unavailable&&sourceContract.profile_revision>=14&&report.exporter_revision>=46);
      const firstRun=join(directory,c.id+'.partial');
      let log;
      try {log=await readFile(join(firstRun,'client-verification.log'),'utf8');}
      catch(error){if(error.code!=='ENOENT')throw error;log=await readFile(join(firstRun,'playback.log'),'utf8');}
      assert.deepEqual(completedClientDesync(log,c.envelope),c.recovery.original_failure);
      const plan=preparePovRecovery(raw,match,c,bytes,c.recovery.original_failure);
      assert.ok(plan,'Recovery is not bound to the original recordings');
      const recoveredLog=await readFile(join(directory,c.id+'-recovered','playback.log'),'utf8');
      assert.deepEqual(finishPovRecovery(recoveredLog,plan),c.recovery);
      await add(recoveryEntryId(c.id),'diagnostic-table',Buffer.from(JSON.stringify(c.recovery)));
    }
    const track={id:c.id,role:'client',source_film_sha256:c.source_film_sha256,frame_count:c.envelope.ticks,
      first_update:c.envelope.first_update,...(unavailable?{status:'unavailable',failure:c.failure}:
        {...(partial?{status:'available'}:{}),viewer_revision:worldRevision,world:world(`${c.id}/world`,join(directory,c.world),c.world_sha256),verification:c.verification}),
      recorded_own_player:part.player,ends_early:Boolean(part.flags&1),
      recorded_trust:{inputs:part.inputs_trust,messages:part.messages_trust,reason:part.reason},
      clocks:c.envelope.network.clocks,alignment:{method:'unavailable',reason:'client_account_not_recorded'}};
    await recorded(track,bytes);
    if(part.account_size) {
      const accountBytes=raw.subarray(part.account_offset,part.account_offset+part.account_size),account=readClientAccount(accountBytes,accountOptions);
      if(!(accountOptions.allowUnassignedPlayer&&account.own_player===-1))
        verifyAccountPlayer(account.own_player, part, bytes, track.pad, report.exporter_revision);
      const account_entry=await add(`${c.id}/recorded/account`,'client-account',accountBytes);
      const clock=account.tables.find(t=>t.name==='clock');
      const rows=Array.from({length:clock.count},(_,i)=>[clock.bytes.readInt32LE(i*8),clock.bytes.readInt32LE(i*8+4)]);
      track.alignment={method:'recorded-client-clock-v1',account_entry,rows};
      track.account={version:account.version,flags:account.flags,clock_period:account.clock_period,
        own_machine_slot:account.own_machine_slot,own_player:account.own_player,last_verdict_host_tick:account.last_verdict_host_tick,
        host_rules:account.host_rules};
      await tables(track,'client',account);
    }
    tracks.push(track);
  }
  return writeMatchReplay(output,{sourceContract,source_film_sha256:match.sha256,tick_rate:match.host.tick_rate,
    raw_map_sha256:report.provenance.map_sha256,engine_profile:report.engine_profile,
    wasm_sha256:report.provenance.wasm_sha256,glue_sha256:report.provenance.glue_sha256,match_id:match.host.match_id},tracks,entries);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [requestPath]=process.argv.slice(2);assert.ok(requestPath);
  const request=JSON.parse(await readFile(resolve(requestPath),'utf8'));
  const result=await exportMatchReplay(request);
  await writeFile(request.output+'.json',JSON.stringify(result),{flag:'wx'});
}
