import assert from 'node:assert/strict';
import {zstdDecompressSync} from 'node:zlib';
import {decodeDiagnosticRow, linkedPull, pairShotVerdicts} from '../h1_film/runtime/diagnostics-codec.mjs';
import {openMatchReplay} from '../h1_film/runtime/match-replay.mjs';

async function table(match, track, kind, name) {
  const t = track.tables?.find(row => row.kind === kind && row.name === name);
  if (!t?.count || t.capped || t.count > 65536) return null;
  const bytes = await match.readEntry(t.entry);
  return Array.from({length:t.count}, (_, i) => decodeDiagnosticRow(kind, name,
    bytes.subarray(i * t.stride, (i + 1) * t.stride), i));
}

const only = rows => rows.length === 1 ? rows[0] : null;

// Recover the original pull for a credited sniper kill. The host's death
// clock and the shooter's discharge clock need not agree. A collateral
// additionally needs multiple distinct victims of the same projectile.
export function sniperPulls(candidates, {deaths, damage, verdicts}, {machine, owner, shots, pulls}, minKills) {
  const result = new Map();
  if (!shots || !pulls || pulls.length > 65536 || machine < 0 || machine > 15
      || pulls.some((p, i) => i && p.client_tick < pulls[i - 1].client_tick)) return result;
  const byVerdict = new Map();
  for (const pair of pairShotVerdicts(shots, verdicts, machine)) {
    if (pair.status === 'paired') byVerdict.set(pair.verdict_index, shots[pair.shot_index]);
  }
  const groups = new Map();
  for (const kill of candidates) {
    if (kill.killer_slot !== owner) continue;
    const tick = kill.source_tick, victim = kill.victim_slot;
    const death = only(deaths.filter(d => d.host_tick === tick && d.victim === victim));
    const lethal = damage.filter(d => d.host_tick === tick && d.attacker === owner && (d.flags & 1));
    const hit = only(lethal.filter(d => d.victim === victim));
    if (!death || death.credited !== owner || death.owner !== owner || (death.flags & 3)
        || !hit || (hit.flags & 2) || hit.object !== death.object || hit.unit === -1
        || (kill.unit != null && (hit.unit >>> 0) !== kill.unit)) continue;

    // A weapon hit can be applied to its parent unit. Only allow that link
    // when the already verified native hit has a single possible verdict.
    const accepted = verdicts.filter(v => v.host_tick === tick && v.owner === owner && v.verdict === 0);
    const v = lethal.length === 1 && accepted.length === 1 ? accepted[0]
      : only(accepted.filter(v => v.object === hit.unit));
    const shot = v && byVerdict.get(v.index);
    if (!shot || shot.owner !== owner || shot.object !== v.object || shot.damage_tag !== hit.damage_tag
        || shot.client_tick > shot.sent_client_tick) continue;
    const index = linkedPull(shot, pulls, true);
    const pull = index === null ? null : pulls[index];
    if (!pull || pull.owner !== owner || pull.flags || pull.trigger || pull.pellet
        || pull.report_count < minKills || pull.client_tick > shot.client_tick) continue;
    if (!groups.has(index)) groups.set(index, []);
    groups.get(index).push({kill, hit, verdict:v.index});
  }
  for (const [index, rows] of groups) {
    if (rows.length < minKills || rows.length > pulls[index].report_count
        || new Set(rows.map(r => r.verdict)).size !== rows.length
        || new Set(rows.map(r => r.hit.victim)).size !== rows.length
        || new Set(rows.map(r => r.hit.unit)).size !== rows.length
        || rows.some(r => r.hit.damage_tag !== rows[0].hit.damage_tag)) continue;
    for (const {kill} of rows) result.set(kill.event_index, index);
  }
  return result;
}

export async function readSniperPulls(match, candidates, minKills) {
  const [host, ...clients] = match.manifest.tracks;
  const linked = new Map();
  if (!clients.length) return linked;
  const ledger = {};
  for (const name of ['deaths', 'damage', 'verdicts']) {
    ledger[name] = await table(match, host, 'ledger', name);
    if (!ledger[name]) break;
  }
  if (ledger.verdicts) {
    for (const owner of new Set(candidates.map(k => k.killer_slot))) {
      const client = only(clients.filter(c => c.recorded_own_player === owner));
      const id = client?.alignment?.account_entry;
      if (!id || client.status !== 'available' || !id.startsWith(client.id + '/')) continue;
      const header = Buffer.from(await match.readEntry(id));
      if (header.length < 160 || header.readUInt32LE(0) !== 0x3143444c || header.readUInt32LE(4) !== 12
          || header.readInt32LE(28) !== owner) continue;
      const machine = header.readInt32LE(24);
      const pulls = await table(match, client, 'client', 'pulls');
      if (!pulls?.some(p => p.report_count >= minKills)) continue;
      const shots = await table(match, client, 'client', 'shots');
      for (const [event, index] of sniperPulls(candidates, ledger, {machine, owner, shots, pulls}, minKills)) {
        linked.set(event, {client, pull:pulls[index]});
      }
    }
  }
  return linked;
}

export async function readCollateralPulls(job, readSource) {
  const {source, candidates, lease} = job;
  assert.ok(source.manifest_sha256 && source.s3_version_id);
  const match = await openMatchReplay(readSource, source, {
    decompressZstd: (bytes, size) => zstdDecompressSync(bytes, {maxOutputLength:size})
  });
  const [host] = match.manifest.tracks;
  assert.equal(host.id, match.manifest.authoritative_track);
  assert.equal(host.source_film_sha256, job.host_sha256);
  assert.equal(host.verification.played_ticks, source.tick_count);
  assert.equal(match.manifest.tick_rate, job.rate);
  const linked = await readSniperPulls(match, candidates, 2);
  return {lease, readings:candidates.map(k => [k.event_index, linked.get(k.event_index)?.pull.index ?? null])};
}
