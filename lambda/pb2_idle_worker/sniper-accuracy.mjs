import assert from 'node:assert/strict';
import {decodeDiagnosticRow, linkedPull, pairShotVerdicts} from '../h1_film/runtime/diagnostics-codec.mjs';
import {readHostLedger} from '../h1_film/runtime/format3-diagnostics.mjs';

const BASE = 0x40440000;
const riflePath = 'weapons/sniper rifle/sniper rifle';
export async function weaponTags(read, size) {
  const header = await read(0, 32), base = header.readUInt32LE(16);
  const info = await read(base, 40), table = base + info.readUInt32LE(0) - BASE;
  const count = info.readUInt32LE(12);
  assert.ok(count > 0 && count <= 65535 && table >= base && table + count*32 <= size);
  const tags = await read(table, count*32), selected = [];
  for (let at=0; at<tags.length; at+=32) {
    const group = tags.readUInt32LE(at);
    if (group === 0x77656170 || group === 0x6a707421) {
      const offset = base + tags.readUInt32LE(at+16) - BASE;
      assert.ok(offset >= table + count*32 && offset < size);
      selected.push({offset, id:tags.readUInt32LE(at+12), group});
    }
  }
  if (!selected.length) return new Map();
  const start = Math.min(...selected.map(t=>t.offset)), end = Math.min(size,Math.max(...selected.map(t=>t.offset))+256);
  assert.ok(end-start <= 16*1024*1024);
  const names = await read(start,end-start), result = new Map();
  for (const {offset,id,group} of selected) {
    const at=offset-start, stop=names.indexOf(0,at);
    assert.ok(stop >= at && stop-at < 256);
    const path=names.toString('ascii',at,stop).toLowerCase().replaceAll('\\','/');
    const key=(group===0x77656170?'weapon:':'damage:')+path;
    if (result.has(key)) result.set(key,null);
    else result.set(key,id);
  }
  return result;
}

// Aim and pose payloads can be large. The recording stores these fixed-stride
// tables independently, so reading shot evidence never requires expanding them.
export function accountRows(bytes) {
  const u=at=>bytes.readUInt32LE(at);
  if (u(0)!==0x3143444c || ![11,12].includes(u(4))) return null;
  const tables=u(20), flags=u(12);
  assert.equal(tables,u(4)===12?14:13);
  let cursor=u(8);
  assert.equal(cursor,48+8*tables);
  const result={owner:bytes.readInt32LE(28),machine:bytes.readInt32LE(24)};
  for(let i=0;i<tables;i++) {
    const n=u(48+i*8), stride=u(52+i*8), end=cursor+n*stride;
    assert.ok(end<=bytes.length);
    if(i===0 || i===9) {
      const name=i===0?'shots':'pulls';
      assert.equal(stride,i===0?88:48);
      result[name]=(flags&(1<<i))?null:Array.from({length:n},(_,j)=>
        decodeDiagnosticRow('client',name,bytes.subarray(cursor+j*stride,cursor+(j+1)*stride),j));
    }
    cursor=end;
  }
  assert.equal(cursor,bytes.length);
  return result;
}

export function ledgerRows(ledger,name) {
  const t=ledger?.tables.find(t=>t.name===name);
  if(!t || t.capped) return null;
  return Array.from({length:t.count},(_,i)=>decodeDiagnosticRow('ledger',name,t.bytes.subarray(i*t.stride,(i+1)*t.stride),i));
}

const impactKey=(tick,owner,unit)=>[tick,owner,unit].join('/');
function grouped(values, key) {
  const groups=new Map();
  for(const value of values) {
    const id=key(value);
    if(!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(value);
  }
  return groups;
}

export function measureShooter(account, verdicts, damages, rifle, bullet, start, end, roster, teamplay) {
  const {pulls,shots,owner,machine}=account;
  if(!pulls || !shots || !verdicts || !damages || !roster.has(owner) || machine<0 || machine>=16) return null;
  if(pulls.some((p,i)=>i && p.client_tick<pulls[i-1].client_tick)) return null;
  const rounds=new Set(), landed=new Set(), attached=new Set();
  for(const p of pulls) if(p.weapon_tag===rifle && p.owner===owner && !(p.flags&2)) {
    if(p.view_host_tick<0 || p.pellet!==0) return null;
    if(p.view_host_tick>=start && p.view_host_tick<end) rounds.add(p.index);
  }
  // The same report can damage no player, or one projectile can hit several.
  // Confirm the firing player's original report and positive host damage, then
  // count the distinct rifle round once.
  const damageBy=grouped(damages.filter(d=>d.attacker===owner && d.damage_tag===bullet &&
    d.host_tick>=start && d.host_tick<end && (d.shield>0 || d.body>0) &&
    d.victim!==owner && !(d.flags&2)),d=>impactKey(d.host_tick,owner,d.unit));
  for(const [key,values] of damageBy) {
    if(values.some(d=>!roster.has(d.victim) || (teamplay && (roster.get(d.victim)==null || roster.get(owner)==null)))) return null;
    if(teamplay && values.every(d=>roster.get(d.victim)===roster.get(owner))) damageBy.delete(key);
  }
  const accepted=grouped(verdicts.filter(v=>v.owner===owner && v.verdict===0),v=>impactKey(v.host_tick,owner,v.object));
  for(const pair of pairShotVerdicts(shots,verdicts,machine)) {
    const s=shots[pair.shot_index];
    if(s.owner!==owner || s.damage_tag!==bullet) continue;
    const index=linkedPull(s,pulls,true), p=index==null?null:pulls[index];
    if(!p || p.owner!==owner || p.weapon_tag!==rifle) return null;
    if(pair.status==='not_sent' || pair.status==='no_verdict') continue;
    if(pair.status!=='paired') return null;
    const v=verdicts[pair.verdict_index];
    if(v.object!==s.object || v.owner!==owner || !v.impact.every((x,i)=>x===s.epicenter[i])) return null;
    if(v.verdict!==0) continue;
    const key=impactKey(v.host_tick,owner,v.object);
    if(!damageBy.has(key)) continue;
    // A separate host-applied impact can share a tick and target with this report.
    if(accepted.get(key).length!==1 || damageBy.get(key).length!==1 || !rounds.has(index)) return null;
    attached.add(key);landed.add(index);
  }
  if([...damageBy.keys()].some(k=>!attached.has(k))) return null;
  // Some contact reports may be dropped before transport. A complete host
  // ledger accounts for all positive enemy hits independently of those reports.
  return {shots_fired:rounds.size,shots_hit:landed.size};
}

const cachedMaps=new Map();
export async function auditSniper(job,read,readMap) {
  const pairs={}, cov=job.cov??{}, tracks=job.tracks??[];
  const roster=new Map((job.roster??[]).map(p=>[p.slot,p.team]));
  if(!job.stable || !cov.full_match_observed || !cov.recording_complete || !roster.size) return {pairs};
  if(job.shot_cov?.status==='complete') {
    for(const slot of roster.keys()) {
      const rows=(job.combat_rifle??[]).filter(s=>s.slot_index===slot);
      if(rows.length>1) continue;
      const fired=rows[0]?.shots_fired??0,hit=rows[0]?.shots_hit??0;
      if(Number.isInteger(fired) && Number.isInteger(hit) && hit>=0 && hit<=fired) pairs[slot]={shots_fired:fired,shots_hit:hit};
    }
    return {pairs};
  }
  const complete=tracks.filter(t=>t.role==='client' && t.ends_early===false &&
    t.alignment==='recorded-client-clock-v1' && t.diagnostic_counts && roster.has(t.recorded_own_player));
  if(!complete.length) return {pairs};
  const h=await read(0,536), u=at=>h.readUInt32LE(at);
  if(u(4)!==3 || u(64)!==536 || !u(484) || !u(524)) return {pairs};
  const count=u(524),stride=u(528);
  assert.ok(u(0)===0x314d4c46 && u(504)===0x4843544d && count<=16 && [96,112].includes(stride));
  const first=u(40),start=first+cov.statistics_start_source_tick,end=first+cov.statistics_end_source_tick_exclusive;
  if(!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start>=end) return {pairs};
  let tags=cachedMaps.get(job.map.sha256);
  if(!tags) {
    tags=await weaponTags(readMap,job.map.size_bytes);
    if(cachedMaps.size>=256) cachedMaps.clear();
    cachedMaps.set(job.map.sha256,tags);
  }
  const rifle=tags.get('weapon:'+riflePath),bullet=tags.get('damage:weapons/sniper rifle/sniper bullet');
  if(rifle==null || bullet==null) return {pairs};
  const ledger=readHostLedger(await read(u(480),u(484)),h.readBigUInt64LE(488).toString(16).padStart(16,'0'));
  const damage=ledgerRows(ledger,'damage'),verdicts=ledgerRows(ledger,'verdicts');
  if(!damage || !verdicts) return {pairs};
  const table=await read(u(520),count*stride);
  for(const t of complete) {
    const slot=t.recorded_own_player, i=Number(t.id.replace(/^client-/, ''));
    if(!Number.isInteger(i) || i<0 || i>=count || complete.filter(x=>x.recorded_own_player===slot).length!==1) continue;
    // Client and host clocks have independent rates. A short track can retain
    // an unflagged relay status. Require at least the selected scoring window.
    if(t.first_update!==first || !Number.isInteger(t.frame_count) || first+t.frame_count<end) continue;
    const at=i*stride,n=table.readUInt32LE(at+16);
    if(table.readUInt32LE(at)!==slot || table.readUInt32LE(at+28)!==0 || !n) continue;
    const account=accountRows(await read(table.readUInt32LE(at+12),n));
    if(!account || account.owner!==slot || account.pulls?.length!==t.diagnostic_counts.pulls ||
      account.shots?.length!==t.diagnostic_counts.shots) continue;
    const result=measureShooter(account,verdicts,damage,rifle,bullet,start,end,roster,job.teamplay);
    if(result) pairs[slot]=result;
  }
  return {pairs};
}
