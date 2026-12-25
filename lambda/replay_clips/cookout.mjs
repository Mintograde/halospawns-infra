import assert from 'node:assert/strict';
import {readSniperPulls} from './collateral.mjs';
import {clientClockFrames} from './perspective.mjs';

// The viewer keeps a projectile pending for half a second. Only use a host
// discharge when the hit actually links it to this victim on the lethal tick.
const contactSeconds = 0.5;

function victimAt(tick, slot) {
  const players = tick?.players?.filter(p => p.player_index === slot);
  return players?.length === 1 ? players[0] : null;
}

function livingUnit(player) {
  const unit = player?.player_object_id;
  return Number.isInteger(unit) && unit >= 0 && unit < 0xffffffff
    && player.object_ref === unit && player.player_object_data?.object_id === unit ? unit : null;
}

async function flareAtShot(kill, rate, read, combat, clientFrame) {
  const {victim_slot:slot, killer_slot:shooter, source_tick:death} = kill;
  const end = clientFrame ?? death;
  const history = 2 * rate;
  const start = Math.max(0, end - history - (clientFrame == null ? rate * contactSeconds : 0));
  const index = combat.createCombatIndex(rate);
  const victims = [];
  for (let frame = start; frame <= end; frame++) {
    const tick = await read(frame);
    assert.equal(tick?.current_tick, frame, 'Shield history clock differs');
    index.append(tick, frame);
    victims.push(victimAt(tick, slot));
  }
  const shots = index.recent(end, contactSeconds).filter(e =>
    e.kind === 'shot' && e.type === 'sniper rifle' && e.slot === shooter);
  let fire = clientFrame;
  if (fire == null) {
    const hits = shots.filter(e => e.hitFrame === death && e.target === slot);
    fire = hits.length === 1 ? hits[0].frame : death;
  } else if (!shots.some(e => e.frame === fire)) return null;

  // The completed firing frame may already include the lethal damage. Look
  // at the last visible state of this life, never the killing round's flash.
  const before = victims[fire - 1 - start];
  const unit = livingUnit(before);
  if (unit === null || victims[fire - start]?.player_object_id !== unit) return null;
  if (clientFrame == null && unit !== kill.unit) return null;
  if (clientFrame != null && (!kill.name || before.name !== kill.name)) return null;
  for (let i = fire - 1 - start; i >= Math.max(0, fire - history - start); i--) {
    const player = victims[i];
    if (!player) return null;
    if (player.player_object_id !== unit) break;
    if (livingUnit(player) !== unit) return null;
    const b = player.player_object_data;
    if (![b.health, b.shields, b.x, b.y, b.z].every(Number.isFinite)) return null;
  }
  const pulse = index.shieldPulse(slot, fire - 1, unit);
  // shieldStrength applies one more tick of decay before drawing. Compare
  // whole ticks so roundoff at exactly two seconds can't leave a faint shell.
  return Math.round(pulse * history) > 1;
}

export async function cookoutReadings({source, rate, candidates}, {match, readHost, readClient, combat}) {
  // The completed lethal tick already includes the damage that clears camo.
  // Keep the host's exact pre-hit test and salted body check for every kill.
  const readings = [], full = [];
  let previous = -1;
  for (const candidate of candidates) {
    const {event_index, source_tick:tick, victim_slot:slot} = candidate;
    assert.ok(Number.isSafeInteger(tick) && tick >= previous && tick > 0 && tick < source.tick_count);
    previous = tick;
    const last = await readHost(tick - 1);
    const hit = await readHost(tick);
    assert.ok(last?.current_tick === tick - 1 && hit?.current_tick === tick, 'Host clock differs');
    const before = victimAt(last, slot);
    const unit = livingUnit(before);
    const amount = before?.player_object_data?.camo_amount;
    const valid = unit !== null && victimAt(hit, slot)?.player_object_id === unit
      && Number.isFinite(amount) && amount >= 0 && amount <= 1;
    if (valid && amount === 1) full.push({...candidate, unit, name:before.name, row:readings.length});
    readings.push([event_index, valid ? amount : null]);
  }

  if (!full.length) return readings;
  const linked = match ? await readSniperPulls(match, full, 1) : new Map();
  for (const kill of full) {
    // Remote damage can be applied several ticks after the shooter fired.
    // Only a verified report and a unique recorded clock can move the test
    // into another world. A client body handle is local to that world.
    const shot = linked.get(kill.event_index);
    let flare;
    if (shot) {
      const clock = shot.pull.client_tick;
      const frame = clientClockFrames(shot.client, [clock]).get(clock);
      if (frame > 0) flare = await flareAtShot(kill, rate, await readClient(shot.client), combat, frame);
    }
    flare ??= await flareAtShot(kill, rate, readHost, combat);
    // The API promotes exactly 1. Withhold it for visible or unknown flares.
    if (flare !== false) readings[kill.row][1] = null;
  }
  return readings;
}
