import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,open} from 'node:fs/promises';
import {join} from 'node:path';
import {readHostLedger} from '../../runtime/format3-diagnostics.mjs';
import {ledgerRows,weaponTags} from '../../../pb2_idle_worker/sniper-accuracy.mjs';

const directory=process.argv[2];
const load=name=>readFile(join(directory,name),'utf8').then(JSON.parse);
const cases=await load('cases.json'), files=await load('case-files.json');
const games=new Map((await load('inventory.json')).map(g=>[g.id,g]));
const verdicts=[], updates=new Map();
const bits=n=>{const b=Buffer.alloc(4);b.writeFloatLE(n);return b.readUInt32LE().toString(16).padStart(8,'0');};
const impactKey=(target,tag,xyz)=>[target,tag,...xyz].join('/');
async function readRange(handle,at,n) {
  const b=Buffer.alloc(n);assert.equal((await handle.read(b,0,n,at)).bytesRead,n);return b;
}

for(const c of cases) {
  const g=games.get(c.id), track=g.tracks.find(t=>t.id===c.track), dir=join(directory,'cases',c.id+'-'+c.slot);
  const trace=await readFile(join(dir,'trace.log'),'utf8'), client=await readFile(join(dir,'input.h1film'));
  assert.equal(createHash('sha256').update(client).digest('hex'),track.source_film_sha256);
  const self=trace.match(/self-check: (\d+) seed mismatches, (\d+) of (\d+) hash samples differed/);
  const machine=trace.match(/recorded on player (\d+)'s machine \(locals ([0-9a-f]+)\)/i);
  const verified=machine && +machine[1]===c.slot && (parseInt(machine[2],16)&(1<<c.slot)) && Number(trace.match(/\[film\] played (\d+) ticks/)?.[1])===track.frame_count &&
    self && +self[1]===0 && +self[2]===0 && +self[3]===track.verified_hash_count && +self[3]>0;
  assert.equal(g.generation,c.generation);assert.equal(g.three.definition_version,2);
  const host=await open(files[g.film_sha]), map=await open(files[g.map.sha256]);
  let header,ledger,tags;
  try {
    header=await readRange(host,0,536);
    const data=await readRange(host,header.readUInt32LE(480),header.readUInt32LE(484));
    ledger=readHostLedger(data,header.readBigUInt64LE(488).toString(16).padStart(16,'0'));
    tags=await weaponTags((at,n)=>readRange(map,at,n),g.map.size_bytes);
  } finally {await Promise.all([host.close(),map.close()]);}
  const first=header.readUInt32LE(40), damage=ledgerRows(ledger,'damage'), hostVerdicts=ledgerRows(ledger,'verdicts');
  const rounds=[], projectile=new Map(), impacts=new Map();
  for(const m of trace.matchAll(/^AUDIT ([FPI]) ([^\r\n]+)/gm)) {
    const v=m[2].split(' '), [tick,player,object]=v.slice(0,3).map(Number);
    if((player&65535)!==c.slot) continue;
    if(m[1]==='F') rounds.push({tick,player,weapon:object,tag:Number(v[3])>>>0,trigger:+v[4]});
    if(m[1]==='P') projectile.set(object,{tick,player,weapon:+v[3],tag:Number(v[4])>>>0,trigger:+v[5]});
    if(m[1]==='I') {
      const key=impactKey(+v[3],Number(v[4])>>>0,v.slice(5,8));
      if(!impacts.has(key)) impacts.set(key,[]);
      impacts.get(key).push({tick,p:projectile.get(object),object});
    }
  }
  function decide(e) {
    if(!verified) return {reason:'Client simulation did not verify'};
    if(!damage || !hostVerdicts) return {reason:'Incomplete host ledger'};
    const dealt=damage.filter(d=>d.host_tick>=first+e.start_source_tick && d.host_tick<=first+e.end_source_tick &&
      d.victim===e.victim_slot && (d.shield>0 || d.body>0));
    if(dealt.length!==3 || dealt.some(d=>d.attacker!==c.slot || (d.flags&2) || d.unit!==dealt[0].unit) ||
      dealt[0].host_tick!==first+e.start_source_tick || dealt[2].host_tick!==first+e.end_source_tick || !(dealt[2].flags&1))
      return {reason:'Host damage sequence could not be uniquely matched'};
    const indices=[], matches=[];
    for(const d of dealt) {
      const accepted=hostVerdicts.filter(v=>v.host_tick===d.host_tick && v.owner===c.slot && v.object===d.unit && v.verdict===0);
      if(accepted.length!==1) return {reason:'Host verdict was missing or ambiguous',host_tick:d.host_tick,verdict_count:accepted.length};
      const v=accepted[0], impactsFor=impacts.get(impactKey(d.unit,d.damage_tag,v.impact.map(bits)))??[];
      const hits=impactsFor.filter(i=>i.tick<=v.sent_client_tick && i.p && i.p.tick<=i.tick);
      if(hits.length!==1) return {reason:'Original projectile impact could not be uniquely matched',host_tick:d.host_tick,report_tick:v.sent_client_tick,target:d.unit,damage_tag:d.damage_tag,epicenter:v.impact.map(bits),recorded:impactsFor.map(i=>[i.tick,i.object])};
      const {p,object,tick}=hits[0];
      const fire=rounds.map((r,index)=>({...r,index})).filter(r=>r.tick===p.tick && r.player===p.player &&
        r.weapon===p.weapon && r.tag===p.tag && r.trigger===p.trigger);
      if(fire.length!==1) return {reason:'Original weapon discharge was missing or ambiguous'};
      indices.push(fire[0].index);
      matches.push({fire:p.tick,projectile:object,impact:tick,report:v.sent_client_tick,accepted:v.host_tick,tag:p.tag});
    }
    const positive=matches.every(m=>m.tag===tags.get('weapon:weapons/pistol/pistol')) &&
      indices[0]+1===indices[1] && indices[1]+1===indices[2];
    return {status:positive?'verified':'disqualified',reason:positive?'Three consecutive pistol discharges':'Original firearm sequence disqualifies kill',matches};
  }
  const metric=updates.get(c.id)??structuredClone(g.three), player=metric.players.find(p=>p.slot_index===c.slot);
  for(const e of c.estimates) {
    const decision=decide(e);
    const result={game:c.id,slot:c.slot,player:g.roster.find(p=>p.slot===c.slot).name,...e,status:'unresolved',...decision,
      generation:c.generation,source_film_sha256:g.film_sha,client_film_sha256:track.source_film_sha256,
      game_url:'https://dev.halospawns.com/games/'+c.id,track:c.track,discharge_ticks:decision.matches?.map(m=>m.fire).join(' ')??''};
    verdicts.push(result);
    if(result.status==='unresolved') continue;
    const i=player.estimates.examples.findIndex(x=>x.kill_event_index===e.kill_event_index);
    assert.ok(i>=0 && player.unknown_kills>0);
    player.estimates.examples.splice(i,1);player.estimates.count--;player.unknown_kills--;
    if(result.status==='verified') {player.examples.push(e);player.observed_count++;}
    if(!player.unknown_kills && g.cov.full_match_observed && g.cov.recording_complete) {
      player.coverage={status:'complete',reason:null};player.value=player.observed_count;
    }
    player.examples.sort((a,b)=>a.kill_event_index-b.kill_event_index);
    updates.set(c.id,metric);
  }
}
const output=[...updates].map(([id,metric])=>({id,generation:games.get(id).generation,digest:games.get(id).native_digest,metric}));
await writeFile(join(directory,'review.json'),JSON.stringify(verdicts,null,2));
await writeFile(join(directory,'three-metrics.json'),JSON.stringify(output));
const columns=['game','slot','player','victim_slot','kill_event_index','start_source_tick','end_source_tick','status','reason','game_url','track','discharge_ticks','generation','source_film_sha256','client_film_sha256'];
await writeFile(join(directory,'three-shot-audit.csv'),[columns,...verdicts.map(d=>columns.map(k=>d[k]))].map(r=>
  r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
console.log(Object.fromEntries([...new Set(verdicts.map(v=>v.reason))].map(r=>[r,verdicts.filter(v=>v.reason===r).length])));
