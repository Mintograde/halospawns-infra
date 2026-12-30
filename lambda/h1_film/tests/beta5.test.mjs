import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {readEnvelope} from '../runtime/film.mjs';
import {stageLegacyClient} from '../runtime/bot-settings.mjs';
import {readEnvelope as beta4} from '../runtime/adapters/beta4-v2-120.mjs';
import {readEnvelope as beta5} from '../runtime/adapters/beta5-v2-120.mjs';
function fixture(records = [[3,4],[9,0],[8,124],[10,32],[11,56],[12,20]], {bots,declared=bots??0,settings}={}) {
  const header=504,options=bots===undefined?13152:13156;
  const text=Buffer.from(settings??`[tuning]\nbots = ${declared}\nbot_skill = 2\nbot_teams = auto\n`);
  const stream=header+options+text.length,trailer=stream+10,net=trailer+24;
  const raw=Buffer.concat(records.map(([type,size])=>{const b=Buffer.alloc(8+size);b.writeUInt16LE(type,4);b.writeUInt16LE(size,6);if(type===3)b.writeUInt32LE(15,8);return b}));
  const b=Buffer.alloc(net+56+raw.length);
  const words={0:0x314d4c46,1:2,2:9818,3:120,4:options,5:32,6:4,7:42,11:1,12:trailer,13:120,14:1,15:100,16:header,17:stream,18:header,19:header+options,20:text.length,25:1,31:4};
  for(const [k,v] of Object.entries(words))b.writeUInt32LE(v,Number(k)*4);
  if(bots!==undefined)b.writeUInt32LE(bots,header+13152);
  b.write('dread',128);b.write('Linux server',384);b.writeBigUInt64LE(1793303779n,464);
  text.copy(b,header+options);b.writeUInt32LE(0x314c5254,trailer);b.writeUInt32LE(1,trailer+4);
  b.writeUInt32LE(net,448);b.writeUInt32LE(56+raw.length,452);
  [0x54454e46,2,32,records.length,raw.length,0,1,24+raw.length,raw.length,raw.length,0,0,records.length,0].forEach((v,i)=>b.writeUInt32LE(v,net+i*4));raw.copy(b,net+56);return b;
}
async function withFilm(b,fn){const dir=await mkdtemp(join(tmpdir(),'beta5-'));try {const p=join(dir,'film.h1film');await writeFile(p,b);await fn(p);}finally{await rm(dir,{recursive:true,force:true});}}
test('beta5 routes new projectile records and excludes copy-rule metadata from applications',async()=>withFilm(fixture(),async p=>{const e=await readEnvelope(p);assert.equal(e.protocol_revision,9818);assert.equal(e.network.applications,4);assert.equal(e.network.host.provenance,'initial_fnet_all_remote_v1');assert.equal(e.created_utc,1793303779);await assert.rejects(beta4(p));}));
for(const [name,mutate] of [
 ['client-view format',b=>b.writeUInt32LE(106,28)],
 ['conflicting link flags',b=>b.writeUInt32LE(58,28)],
 ['unknown protocol',b=>b.writeUInt32LE(9819,8)],
 ['overlapping ledger',b=>{b.writeUInt32LE(504,480);b.writeUInt32LE(40,484)}],
 ['truncated client evidence',b=>{b.writeUInt32LE(b.length-2,496);b.writeUInt32LE(40,500)}],
 ['unknown extension',b=>b.writeUInt32LE(1,476)],
])test('beta5 rejects '+name,async()=>{const b=fixture();mutate(b);await withFilm(b,p=>assert.rejects(readEnvelope(p)))});
test('beta5 rejects malformed projectile payload lengths and unknown records',async()=>{for(const records of [[[8,123]],[[10,31]],[[11,55]],[[12,19]],[[13,0]],[[64,4]]])await withFilm(fixture(records),p=>assert.rejects(readEnvelope(p)));});
test('beta5 accepts bounded optional ledger and client evidence plus recorded fireteams',async()=>{let b=fixture();const size=b.length;b=Buffer.concat([b,Buffer.alloc(48)]);b.writeUInt32LE(0x55,472);b.writeUInt32LE(size,480);b.writeUInt32LE(24,484);b.writeUInt32LE(size+24,496);b.writeUInt32LE(24,500);await withFilm(b,p=>readEnvelope(p));});

test('client-view discovery requires explicit opt-in and excludes rule metadata',async()=>{
  const b=fixture([[64,4],[65,132],[81,0],[82,0]]);b.writeUInt32LE(106,28);
  await withFilm(b,async p=>{
    await assert.rejects(readEnvelope(p));
    const e=await beta5(p,{allowClientView:true});
    assert.equal(e.recording_kind,'client-view');assert.equal(e.network.applications,2);
    assert.deepEqual(e.network.clocks,[{frame:0,game_tick:0}]);assert.equal(e.network.host,undefined);
  });
});
test('Beta 5 separate clients retain their network roster with up to 15 saved bots',async()=>{
  const client = options => {
    const b=fixture([[64,4]],options);
    b.writeUInt32LE(106,28);
    return b;
  };
  const read = path => readEnvelope(path,{allowClientView:true});
  for(const bots of [1,11,12,15]) await withFilm(client({bots}),async path=>{
    await assert.rejects(readEnvelope(path),/flags/);
    const envelope=await read(path);
    assert.equal(envelope.recording_kind,'client-view');
    assert.equal(envelope.players,4);
    assert.equal(envelope.bots,undefined);
    assert.deepEqual(envelope.network.clocks,[{frame:0,game_tick:0}]);
  });
  for(const bots of [0,16]) await withFilm(client({bots}),path=>assert.rejects(read(path),/bot roster/));
  await withFilm(client({bots:15,declared:14}),path=>assert.rejects(read(path),/bot count differs/));
  await withFilm(fixture(undefined,{bots:15}),path=>assert.rejects(read(path),/bot roster/));
});

test('Beta 5 playback clears only the validated client setting in a separate copy',async()=>{
  const settings='[other]\r\nname=Å\r\nbots=15\r\n[tuning]\r\nBOTS = 15\r\nbot_skill=1\r\nbot_teams=auto\r\n';
  const original=fixture([[64,4]],{bots:15,settings});
  original.writeUInt32LE(106,28);
  await withFilm(original,async path=>{
    const output=path+'.playback';
    const read = file => readEnvelope(file,{allowClientView:true});
    const envelope=await read(path);
    assert.equal(await stageLegacyClient(path,output,envelope,13),15);
    assert.deepEqual(await readFile(path),original);
    const expected=Buffer.from(original);
    expected.writeUInt32LE(13152,16);
    expected.write('0 ',expected.indexOf('BOTS = 15')+7);
    assert.deepEqual(await readFile(output),expected);
    assert.deepEqual(await read(output),envelope);
    await assert.rejects(stageLegacyClient(path,output,envelope,13),{code:'EEXIST'});
    assert.equal(await stageLegacyClient(output,path,await read(output),47),undefined);
  });
});
test('client-view discovery rejects missing clocks, unknown records and invalid fixed payloads',async()=>{
  for(const records of [[[65,132]],[[64,3]],[[64,4],[65,131]],[[64,4],[83,0]],
    [[64,4],[74,7]],[[64,4],[75,10]],[[64,4],[76,4]],[[64,4],[77,2]],
    [[64,4],[78,4]],[[64,4],[79,5]],[[64,4],[72,0xf01]]]) {
    const b=fixture(records);b.writeUInt32LE(106,28);
    await withFilm(b,p=>assert.rejects(beta5(p,{allowClientView:true})));
  }
});


test('recorded tick rate admits both upstream choices and rejects other rates', async () => {
  const root = await mkdtemp(join(tmpdir(), 'h1-rate-'));
  const path = join(root, 'input.h1film');
  try {
    for (const rate of [30, 120]) {
      const bytes = fixture(); bytes.writeUInt32LE(rate, 12);
      await writeFile(path, bytes);
      assert.equal((await readEnvelope(path)).tick_rate, rate);
    }
    for (const rate of [0, 29, 60, 121, 0xffffffff]) {
      const bytes = fixture(); bytes.writeUInt32LE(rate, 12);
      await writeFile(path, bytes);
      await assert.rejects(readEnvelope(path));
    }
  } finally { await rm(root, {recursive: true}); }
});
