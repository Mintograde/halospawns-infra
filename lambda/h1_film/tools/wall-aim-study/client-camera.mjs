// Independent angular check using the camera and remote biped as drawn on the
// original machine. A recorded "seen" row is proximity/frustum evidence only.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {decodeDiagnosticRow} from '../../runtime/diagnostics-codec.mjs';
import {readClientAccount} from '../../runtime/format3-diagnostics.mjs';
import {inspectMatchFilm, matchFilmPolicy} from '../../runtime/match-film.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const median = values => {
  const sorted = [...values].sort((a,b) => a-b), mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid-1] + sorted[mid]) / 2;
};

function rosterMatches(part, players) {
  const offset = part.readUInt32LE(456), size = part.readUInt32LE(460);
  if (size !== 464 || offset + size > part.length || part.readUInt32LE(offset) !== 0x52545352) return false;
  const n = part.readUInt32LE(offset+4);
  if (n !== Object.keys(players).length || n > 16) return false;
  for (let slot=0; slot<n; ++slot) {
    const at = offset+16+28*slot, name = part.toString('utf16le',at+4,at+28).split('\0')[0];
    const p = players[slot];
    if (!p || name !== p.name || (p.team != null && p.team >= 0 && part[at] !== p.team)) return false;
  }
  return true;
}

export function centerError(aim, seen) {
  // biped_get_physics_pill returns two sphere centers. "center" in the film is
  // the object origin. Reproduce the recorder's lift and midpoint calculation.
  const dz = seen.center[2] + (seen.flags & 8 ? 0 : seen.radius) + seen.height/2 - aim.eye[2];
  const dx = seen.center[0] - aim.eye[0], dy = seen.center[1] - aim.eye[1];
  const distance = Math.hypot(dx, dy, dz);
  if (!(distance > 1e-5)) return null;
  const cos = Math.cos(aim.pitch);
  const dot = (cos*Math.cos(aim.yaw)*dx + cos*Math.sin(aim.yaw)*dy + Math.sin(aim.pitch)*dz) / distance;
  return Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI;
}

export function inspectCamera(tables, clips, hz) {
  const aim = tables.find(t => t.name === 'aim'), seen = tables.find(t => t.name === 'seen');
  if (!aim?.count || !seen?.count || aim.capped || seen.capped)
    return clips.map(() => ({camera_status:'missing or capped camera tables'}));
  const interior = (tick,c) => c.start_tick < tick && tick < c.end_tick;
  const cameras = new Map();
  for (let i=0; i<aim.count; ++i) {
    const bytes = aim.bytes.subarray(i*aim.stride,(i+1)*aim.stride);
    if (!clips.some(c => interior(bytes.readInt32LE(4),c))) continue;
    const a = decodeDiagnosticRow('client','aim',bytes,i);
    if (a.seat !== 0 || !(a.flags & 1)) continue;
    cameras.set(a.client_tick,cameras.has(a.client_tick) ? null : a);
  }
  const observations = clips.map(() => new Map());
  for (let i=0; i<seen.count; ++i) {
    const bytes = seen.bytes.subarray(i*seen.stride,(i+1)*seen.stride);
    const a = cameras.get(bytes.readInt32LE(0));
    if (!a) continue;
    const s = decodeDiagnosticRow('client','seen',bytes,i);
    if ((s.flags & 2) || !(s.flags & 4)) continue;  // Require the target unit's own host state clock.
    for (const [k,c] of clips.entries()) {
      if (c.opponent_slot !== s.player || !interior(a.view_host_tick,c) || !interior(s.view_host_tick,c)) continue;
      const error = centerError(a,s);
      if (error === null || !Number.isFinite(error)) continue;
      const row = {bin:Math.floor((s.view_host_tick-c.start_tick)/(hz/10)), unit:s.unit_low16, error};
      observations[k].set(a.client_tick,observations[k].has(a.client_tick) ? null : row);
    }
  }
  return observations.map((samples,i) => {
    const rows = [...samples.values()].filter(Boolean);
    if (!rows.length || new Set(rows.map(r => r.unit)).size !== 1)
      return {camera_status:'no unambiguous same-frame samples'};
    const bins = new Map();
    for (const {bin,error} of rows) {
      if (!bins.has(bin)) bins.set(bin, []);
      bins.get(bin).push(error);
    }
    const errors = [...bins.values()].map(median);
    const possible = Math.ceil((clips[i].end_tick - clips[i].start_tick)/(hz/10));
    return {camera_status:bins.size >= Math.max(3,possible/2) ? 'covered' : 'sparse', camera_samples:rows.length,
      camera_bins:bins.size, camera_possible_bins:possible, camera_median_center_deg:median(errors),
      camera_bins_within_3deg:errors.filter(e => e<=3).length};
  });
}

export function recordedCues(targetAccount, observerAccount, c, hz) {
  // Positive recorded cues only. The film has no listener-specific acoustic test.
  const inside = tick => c.start_tick-3*hz <= tick && tick < c.start_tick;
  function distinctTicks(account, table, pick) {
    const t=account?.tables.find(x=>x.name===table);
    if (!t || t.capped) return null;
    const found=new Set();
    for (let i=0;i<t.count;i++) {
      const row=decodeDiagnosticRow('client',table,t.bytes.subarray(i*t.stride,(i+1)*t.stride),i);
      const tick=pick(row);
      if (tick != null && tick >= 0 && inside(tick)) found.add(tick);
    }
    return found.size;
  }
  return {
    target_release_ticks_3s:distinctTicks(targetAccount,'pulls',r=>
      r.owner===c.opponent_slot && r.seat===0 ? r.view_host_tick : null),
    observer_hit_by_target_ticks_3s:distinctTicks(observerAccount,'hits',r=>
      r.attacker===c.opponent_slot && r.victim===c.slot ? r.host_tick : null),
  };
}

async function check({game,clips,combatContext=false}) {
  const bytes = await readFile(game.film);
  assert.equal(sha(bytes),game.film_sha256);
  const match = inspectMatchFilm(bytes,matchFilmPolicy(27));
  assert.equal(match.host.match_id,game.match_id);
  const output = clips.map(() => ({camera_status:'no bound original camera account'}));
  const host = bytes.subarray(match.host_offset,match.host_offset+match.host_size);
  const sources = [];
  for (const part of match.parts) {
    if (part.envelope.match_id !== game.match_id || !part.account_size) continue;
    sources.push({film:bytes.subarray(part.offset,part.offset+part.size),slot:part.player,
      account:bytes.subarray(part.account_offset,part.account_offset+part.account_size)});
  }
  const at = host.readUInt32LE(496), size = host.readUInt32LE(500);
  if (size && at+size<=host.length) sources.push({film:host,account:host.subarray(at,at+size)});
  const bound=new Map();
  const slots=new Set(clips.flatMap(c=>combatContext ? [c.slot,c.opponent_slot] : [c.slot]));
  for (const slot of slots) {
    const accounts = new Map();
    for (const source of sources) {
      if ((source.slot !== undefined && source.slot !== slot) || source.account.length < 32
          || source.account.readInt32LE(28) !== slot || !rosterMatches(source.film,game.players)) continue;
      accounts.set(sha(source.account),source.account);
    }
    if (accounts.size !== 1) continue;
    const account = readClientAccount(accounts.values().next().value);
    assert.equal(account.own_player, slot);
    bound.set(slot,account);
    const indices = clips.map((c,i) => c.slot === slot ? i : -1).filter(i => i >= 0);
    if (!indices.length) continue;
    const checked = inspectCamera(account.tables,indices.map(i => clips[i]),game.hz);
    indices.forEach((i,j) => { output[i] = checked[j]; });
  }
  if (combatContext) clips.forEach((c,i)=>Object.assign(output[i],recordedCues(bound.get(c.opponent_slot),bound.get(c.slot),c,game.hz)));
  return output;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  console.log(JSON.stringify(await check(JSON.parse(Buffer.concat(chunks)))));
}
