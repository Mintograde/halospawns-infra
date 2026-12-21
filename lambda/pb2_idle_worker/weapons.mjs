import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readHostLedger} from '../h1_film/runtime/format3-diagnostics.mjs';
import {bindGameplayDeals,recordedGameplaySources,rows} from '../h1_film/runtime/gameplay-source.mjs';
import {linkedPull,pairShotVerdicts} from '../h1_film/runtime/diagnostics-codec.mjs';
import {originalGrenadeDeals} from '../h1_film/tools/stuck-grenade-ledger.mjs';
import {bullet,longshot,mapEvidence,melee,rocket} from './weapon-map.mjs';
import {playback} from './weapon-playback.mjs';

function unique(values,key) {
  const table=new Map();
  for (const value of values) {
    const k=key(value);
    table.set(k,table.has(k) ? null : value);
  }
  return table;
}

const tickVictim=(clock,victim)=>clock+'/'+victim;

// Physical seat numbers are valid throughout a stable roster. Match the entire
// credited stream before using any row. Death decisions are authoritative for
// credit, while the unique fatal damage row identifies the actual owner.
export function ledgerObservations(job,first,damage,decisions) {
  if (!job.stable || !damage || !decisions) return null;
  const lethal=unique(damage.filter(d=>d.flags&1),d=>tickVictim(d.host_tick,d.victim));
  const kills=decisions.filter(d=>!(d.flags&1) && d.credited!==255 && d.credited!==d.victim);
  const observations=[];
  let i=0;
  for (const death of job.deaths) {
    const clock=first+death.source_tick;
    const hit=lethal.get(tickVictim(clock,death.victim_slot));
    if (death.kind==='kill') {
      const d=kills[i++];
      if (!d || d.flags&4 || d.host_tick!==clock || d.victim!==death.victim_slot ||
          d.credited!==death.killer_slot) return null;
      if (hit && (hit.attacker!==d.owner || hit.object!==d.object)) return null;
    }
    if (hit) observations.push({...hit,death,owner:hit.attacker===255?null:hit.attacker,valid:true});
  }
  return i===kills.length ? observations : null;
}

async function readLedger(job,header,read) {
  const u=at=>header.readUInt32LE(at);
  if (!job.stable || ![504,536].includes(u(64)) || (u(28)&64) ||
      !u(480) || u(484)<88 || u(484)>128*1024*1024 || u(480)+u(484)>job.film.size_bytes) return null;
  const raw=await read(u(480),u(484));
  if (raw.readUInt32LE(4)!==5) return null;
  const ledger=readHostLedger(raw,header.readBigUInt64LE(488).toString(16).padStart(16,'0'));
  return ledgerObservations(job,u(40),rows(ledger,'ledger','damage'),rows(ledger,'ledger','deaths'));
}

// Longshot's two launchers share an explosion. Require the original damage
// application, ordered host verdict, unique shooter report and exact trigger.
export function linkedRocket(hit,source,deals,tags) {
  const {links,verdicts,ordered}=bindGameplayDeals(deals,source);
  if (!ordered) return null;
  const matching=deals.filter(d=>d.clock===hit.host_tick && d.unit===hit.unit && d.physical===hit.owner);
  if (matching.length!==1) return null;
  const index=links.get(matching[0].deal), v=verdicts[index];
  if (!v || v.verdict!==0 || v.owner!==hit.owner || v.object!==hit.unit) return null;
  const accounts=source.accounts.filter(a=>a.own_machine_slot===v.machine_slot && a.own_player===hit.owner);
  if (accounts.length!==1) return null;
  const shots=rows(accounts[0],'client','shots'), pulls=rows(accounts[0],'client','pulls');
  if (!shots || !pulls || pulls.some((p,i)=>i && p.client_tick<pulls[i-1].client_tick)) return null;
  const pairs=pairShotVerdicts(shots,verdicts,v.machine_slot).filter(p=>p.verdict_index===index);
  if (pairs.length!==1 || pairs[0].status!=='paired') return null;
  const shot=shots[pairs[0].shot_index];
  if (shot.owner!==hit.owner || shot.object!==hit.unit || shot.damage_tag!==hit.damage_tag ||
      !v.impact.every((x,i)=>x===shot.epicenter[i])) return null;
  const id=linkedPull(shot,pulls,true),pull=pulls[id];
  if (!pull || pull.owner!==hit.owner || (pull.flags&2) ||
      tags.launchers.get(pull.weapon_tag)?.[pull.trigger]!==pull.projectile_tag) return null;
  return {weapon_tag:longshot,pull_owner:pull.owner,pull:id,report:shot.index,verdict:index};
}

async function rocketSource(job,read) {
  const raw=await read(0,job.film.size_bytes);
  if (createHash('sha256').update(raw).digest('hex')!==job.film.sha256) return null;
  const source=recordedGameplaySources(raw,60);
  const dir=await mkdtemp(join(tmpdir(),'weapon-deals-'));
  try {
    const path=join(dir,'source.h1film');
    await writeFile(path,raw);
    return {source,deals:await originalGrenadeDeals(path)};
  } finally {
    await rm(dir,{recursive:true,force:true});
  }
}

export async function collectProofs(job,observations,tags,source,getRocket) {
  const bodies=unique(observations,o=>o.unit);
  const team=slot=>job.teamplay ? job.roster[slot] : slot;
  const recovered=new Set(job.recovered);
  const hasWeapon=(category,name)=>job.weapons.filter(w=>w.category===category &&
    w.tag_path.toLowerCase().replaceAll('\\','/')===name).length===1;
  const proofs=[];
  for (const hit of observations) {
    const {death:d,owner,object}=hit, k=d.killer_slot,v=d.victim_slot;
    if (d.kind!=='kill' || d.weapon_id!=null || !hit.valid || !Object.hasOwn(job.roster,k) ||
        !Object.hasOwn(job.roster,v) || team(k)==null || team(v)==null || team(k)===team(v)) continue;
    const tag=tags.damage.get(hit.damage_tag);
    if (!tag || (owner!=null && !Object.hasOwn(job.roster,owner))) continue;
    const proof={event_index:d.event_index,source,source_tick:d.source_tick,killer_slot:k,
      victim_slot:v,owner_slot:owner,damage_tag:tag};
    if (owner===v || (owner!=null && team(owner)===team(v))) {
      if (recovered.has(d.event_index) && tag!==bullet) continue;
    } else if (recovered.has(d.event_index)) {
      // A confirmed rifle remains a rifle. Incomplete ownership never retracts one.
      continue;
    } else if (owner===null && tags.falls.get(hit.damage_tag)===tag) {
      // Exact reference in the selected map's falling damage block.
    } else if (owner===null && tag===melee && tags.meleeIds.has(hit.damage_tag)) {
      const previous=bodies.get(object);
      if (!previous || object===-1 || object===0 || previous.index>=hit.index ||
          previous.host_tick>hit.host_tick || previous.death.event_index>=d.event_index ||
          (source==='replay' && hit.swing!==object)) continue;
      const actor=previous.death.victim_slot;
      if (team(actor)!==team(k) || (actor===k && !hasWeapon('melee',melee))) continue;
      Object.assign(proof,{body:object>>>0,prior_body:previous.unit>>>0,
        prior_death_event_index:previous.death.event_index});
    } else if (owner===k && tag===rocket && job.stable && hasWeapon('weapon',longshot)) {
      const info=await getRocket();
      if (!info) continue;
      const link=linkedRocket(hit,info.source,info.deals,tags);
      if (!link) continue;
      Object.assign(proof,link);
    } else continue;
    proofs.push(proof);
  }
  return {proofs};
}

export async function auditWeapons(job,read,readMap,remaining,simulate=playback) {
  if (!job.complete || !job.deaths.some(d=>d.kind==='kill' && d.weapon_id==null)) return {proofs:[]};
  const header=await read(0,Math.min(job.film.size_bytes,536));
  if (header.length<480 || header.readUInt32LE(0)!==0x314d4c46) return {proofs:[]};
  const ledger=await readLedger(job,header,read);
  const observations=ledger ?? await simulate(job,header,read,readMap,undefined,
    Math.min(165000,remaining()-20000));
  if (!observations) return {proofs:[]};
  const tags=await mapEvidence(job.map,readMap);
  if (!tags) return {proofs:[]};
  let links;
  return collectProofs(job,observations,tags,ledger?'ledger':'replay',
    ()=>links??=rocketSource(job,read));
}
