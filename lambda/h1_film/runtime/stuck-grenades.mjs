import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {linkedPull, pairShotVerdicts} from './diagnostics-codec.mjs';
import {bindGameplayDeals, recordedGameplaySources, rows} from './gameplay-source.mjs';
import {readGrenadeTags} from './grenade-tags.mjs';

export const STUCK_EXPORTER = 60;
const NONE = 0xffffffff;
const kinds = ['kill', 'betrayal', 'suicide', 'environment', 'unknown'];

export function stuckDeathObservations(log) {
  const pattern = /^\[h1-stuck-death\] clock=(\d+) kind=(\d+) killer=(-?\d+) victim=(\d+) unit=(\d+) tag=(\d+) credit=(-?\d+) projectile=(\d+) parent=(\d+) report=(\d+)\r?$/gm;
  return [...log.matchAll(pattern)].map(m => m.slice(1).map(Number));
}

// A client's round can deal damage before the host simulates its own copy.
// The accepted report, thrown grenade, blast and target must be the same
// events in the shooter's account. The client's blast stores only the low
// object index. Compare it with that same tick's reported full object handle.
function remoteBlasts(source, tags, candidates) {
  const results = new Map();
  const {verdicts, links, ordered} = bindGameplayDeals(source.deals ?? [], source);
  if (!ordered) return results;
  const eligible = new Map();
  for (const e of candidates) {
    const v = verdicts[links.get(e.report)];
    if (v && v.host_tick === e.clock && (v.object >>> 0) === e.unit) eligible.set(v.index, e);
  }
  if (!eligible.size) return results;
  for (const a of source.accounts) {
    const shots = rows(a, 'client', 'shots'), pulls = rows(a, 'client', 'pulls'), blasts = rows(a, 'client', 'blasts');
    if (!shots || !pulls || !blasts || a.own_machine_slot < 0 || a.own_player < 0
        || pulls.length > 65536 || pulls.some((p, i) => i && p.client_tick < pulls[i-1].client_tick)) continue;
    const ends = new Map();
    for (const blast of blasts) {
      const pull = linkedPull(blast, pulls);
      if (pull !== null) ends.set(pull, ends.has(pull) ? null : blast);
    }
    for (const pair of pairShotVerdicts(shots, verdicts, a.own_machine_slot)) {
      const e = eligible.get(pair.verdict_index);
      if (!e || pair.status !== 'paired') continue;
      const shot = shots[pair.shot_index], verdict = verdicts[pair.verdict_index];
      const index = linkedPull(shot, pulls, true), pull = pulls[index], blast = ends.get(index);
      if (!pull || !blast || !(shot.flags & 4) || shot.damage_tag !== e.tag || (shot.object >>> 0) !== e.unit
          || shot.owner !== verdict.owner || shot.owner !== a.own_player || pull.owner !== shot.owner
          || !(pull.flags & 2) || !tags.grenades.has(pull.projectile_tag)
          || blast.client_tick !== shot.client_tick || !blast.area_reports || blast.end > 4
          || !blast.point.every((v, i) => Number.isFinite(v) && v === shot.epicenter[i])) continue;
      let stuck = false, attached;
      if (blast.end === 3) {
        // The recorder samples the projectile after the blast. If its parent
        // has gone, the attached bit survives with the no-object sentinel.
        // A same-throw, same-tick attached-only hit still identifies its parent.
        const direct = shots.filter(s => s.client_tick === shot.client_tick && s.owner === shot.owner
          && (s.flags & 4) && tags.direct.get(s.damage_tag) === pull.projectile_tag
          && linkedPull(s, pulls, true) === index);
        const targets = new Set(direct.map(s => s.object >>> 0));
        if (targets.size > 1) continue;
        attached = direct[0];
        if (attached && blast.object_low16 !== 65535 && (attached.object & 65535) !== blast.object_low16) continue;
        if (!attached && blast.object_low16 === 65535) continue;
        stuck = attached ? (attached.object >>> 0) === e.unit : blast.object_low16 === (e.unit & 65535);
      }
      const result = stuck ? {method:'accepted_grenade_report', victim_unit:e.unit, damage_tag:e.tag,
        account_sha256:a.hash, shot_index:shot.index, blast_index:blast.index,
        ...(attached ? {attached_shot_index:attached.index} : {})} : false;
      // Multiple accounts that claim the same machine/shot cannot choose the outcome.
      results.set(e.index, results.has(e.index) ? null : result);
    }
  }
  return results;
}

export function reconstructedSticks({observations, combat, slots, first, partial, tags, source}) {
  const byKill = new Map();
  for (const row of observations) {
    const [clock, kind, killer, victim] = row;
    if (kinds[kind] !== 'kill') continue;
    const key = [clock - first, killer, victim].join('/');
    byKill.set(key, byKill.has(key) ? null : row);
  }
  const selected = new Set(), ambiguous = new Set();
  for (const d of combat.deaths) if (d.kind === 'kill') {
    const key = [d.source_tick, d.killer_slot, d.victim_slot].join('/');
    if (selected.has(key)) ambiguous.add(key);
    selected.add(key);
  }
  const players = new Map(slots.map(slot_index => [slot_index, {slot_index, value:null,
    observed_count:0, evaluated_kills:0, unknown_kills:0, examples:[], coverage:null}]));
  const candidates = [], classifications = new Map();
  combat.deaths.forEach((d, i) => {
    if (d.kind !== 'kill') return;
    const key = [d.source_tick, d.killer_slot, d.victim_slot].join('/');
    const row = byKill.get(key);
    if (!row || ambiguous.has(key)) { classifications.set(i, null); return; }
    const [clock,,,, unit, tag, credit, projectile, parent, report] = row;
    let result = null;
    if (credit === 0) result = false;
    else if (credit === 1 && projectile) result = parent === unit
      ? {method:'projectile_detonation', victim_unit:unit, damage_tag:tag, projectile} : false;
    else if (credit === 1 && tags?.direct.has(tag)) result = {method:'attached_damage_tag',
      victim_unit:unit, damage_tag:tag, projectile_tag:tags.direct.get(tag)};
    else if (credit === 1 && tag !== NONE && tags && !tags.possible.has(tag)) result = false;
    else if (credit === 1 && report) candidates.push({clock, unit, tag, report, index:i});
    classifications.set(i, result);
  });
  if (candidates.length && source && tags)
    for (const [i, result] of remoteBlasts(source, tags, candidates)) classifications.set(i, result);
  for (const [i, result] of classifications) {
    const d = combat.deaths[i], p = players.get(d.killer_slot);
    assert.ok(p && p.slot_index !== d.victim_slot, 'Invalid stuck-grenade recipient');
    p.evaluated_kills++;
    if (result === null) p.unknown_kills++;
    else if (result) {
      p.observed_count++;
      p.examples.push({kill_event_index:d.event_index, victim_slot:d.victim_slot,
        start_source_tick:d.source_tick, end_source_tick:d.source_tick, grenade_evidence:result});
    }
  }
  for (const p of players.values()) {
    const reason = p.unknown_kills ? 'missing_grenade_evidence'
      : partial || combat.death_coverage.status !== 'complete' ? 'partial_recording' : null;
    p.coverage = {status:reason ? 'partial' : 'complete', reason};
    if (!reason) p.value = p.observed_count;
  }
  return {id:'stuck_grenade_kills', definition_version:2, players:[...players.values()]};
}

export async function buildStuckGrenades({log, map, film, encoding, port, deals}) {
  let tags;
  // A supported engine can load modified caches beyond the catalog reader's
  // bounds. In that case keep direct simulation evidence and mark other kills unknown.
  try { tags = await readGrenadeTags(map); }
  catch (error) { if (!(error instanceof assert.AssertionError || error instanceof RangeError)) throw error; }
  const observations = stuckDeathObservations(log);
  const native = encoding.native_analytics;
  const needsAccounts = ['beta5','beta6','beta7','beta8'].includes(port) && tags
    && observations.some(([,kind,,,,tag,credit,projectile,,deal]) =>
      !kind && credit === 1 && !projectile && deal && tags.possible.has(tag) && !tags.direct.has(tag));
  const source = needsAccounts ? recordedGameplaySources(await readFile(film), STUCK_EXPORTER) : null;
  if (source) source.deals = deals;
  const first = encoding.source_first_clock;
  return reconstructedSticks({observations,combat:native.combat,slots:native.players.map(p => p.slot_index),
    first, partial:first !== 0 || encoding.analytics.match_end_source_tick === null, tags,source});
}
