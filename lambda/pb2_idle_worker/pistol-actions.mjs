import assert from 'node:assert/strict';
import {inspectTickBlocks} from '../h1_film/runtime/format3-codec.mjs';

// weapon_get_first_person_animation_time, mode 0. Read the selected map's
// graph rather than assuming all maps use the same first-person animations.
export function pistolAnimations(tags, base, weapon) {
  const fits = (at, n) => at >= 0 && at+n <= tags.length;
  const word = at => tags.readUInt32LE(at);
  const ref = weapon + 0x308 + 0x154 + 0x10;
  if (!fits(ref, 16)) return null;
  const id = word(ref+12), slot = id & 65535, entry = 40+32*slot;
  if (slot >= word(12) || !fits(entry, 32) || word(entry+12) !== id ||
      word(entry) !== 0x616e7472) return null; // antr
  const graph = word(entry+20)-base;
  if (!fits(graph, 0x80) || !word(graph+0x48)) return null;
  const set = word(graph+0x4c)-base;
  if (!fits(set, 28) || word(set+16) <= 16) return null;
  const indices = word(set+20)-base, clips = word(graph+0x78)-base;
  if (!fits(indices, 34) || !fits(clips, 180*word(graph+0x74))) return null;
  function frames(type) {
    const i = tags.readInt16LE(indices+2*type);
    if (i < 0 || i >= word(graph+0x74)) return 0;
    return Math.max(0, tags.readInt16LE(clips+i*180+0x22));
  }
  const melee = frames(13);
  // biped_update shortens the melee timer by a quarter, rounded down.
  return {ready:frames(10), melee:melee-(melee>>2), grenade:frames(16)};
}

// A respawn can put the pistol in hand before the delayed action has a
// weapon selection. Match the newly created, carried pistol to its first
// inventory by object ID (u_object_change, u_inventory). Repeated inventory
// updates and dropped weapons must not reset spread.
export function pistolInventory(slot, tag) {
  const equipped = new Set();
  let created = null;
  function observe(frame, kind, b, at, n) {
    if (kind === 65 && n === 132) {
      const object = b.readUInt32LE(at+4);
      if (object === created) created = null;
      if (b[at] === 0 && (b[at+1] & 1) && b[at+2] === slot && b.readUInt32LE(at+8) === tag)
        created = object;
    } else if (created !== null && kind === 69 && n === 64) {
      const selected = b[at+6];
      for (let i=0; i<4; i++) {
        if (b.readUInt32LE(at+8+i*4) !== created) continue;
        if (i === selected) equipped.add(frame);
        created = null;
        break;
      }
    }
  }
  return {observe, equipped, discontinuity() { created = null; }};
}

// A client film records the action consumed by the simulation. This already
// includes the firing poll, latch and input delay. Keep the raw pad separately
// for pressure, thresholds, physical holds and coverage checks.
export async function pistolActions(part, read, clock, shots, grenades, animations, equipped) {
  const {base, size, slot, h, pad} = part;
  const start = h.readUInt32LE(68), end = h.readUInt32LE(48);
  if (h.readUInt32LE(20) !== 32 || h[125] !== slot || start < 504 || start >= end || end > size ||
      end-start > 64*1024*1024) return null;
  const packed = await read(base+start, end-start);
  const file = {read:(buffer, offset, n, at) => ({
    bytesRead:packed.copy(buffer, offset, at, at+n)
  })};
  const {first, end:until, jumps} = clock;
  const down = new Uint8Array(until);
  const frameAt = jumps.length ? new Int32Array(until).fill(-1) : null;
  const interrupts = [];
  let flags = 0, weapon, unarmed, limit = down.length;
  let jump = 0, tickOffset = first;
  await inspectTickBlocks(file, 0, packed.length, pad.count, (raw, offset, count) => {
    let pos = 0;
    for (let i = 0; i < count; i++) {
      const p = pos+4, frame = offset+i;
      if (frame === jumps[jump]?.frame) {
        // Zero-player frames still repeat the encoded flags. Skip the
        // unrecorded ticks and never erase a prior run on respawn.
        tickOffset = jumps[jump++].tick-frame;
        if (weapon === -1) unarmed = tickOffset+frame;
      }
      const tick = tickOffset+frame;
      if (frameAt) frameAt[tick] = frame;
      const length = raw.readUInt16LE(pos+1), players = raw[p+17];
      assert.ok(players <= 16 && length === 19+30*players && p+length <= raw.length &&
        raw[p] === 1 && raw.readUInt32LE(p+1) === frame && raw[p+length-1] === 3,
        'Invalid pistol action frame');
      // A zero count repeats the previous actions, including across FTCK blocks.
      if (players) {
        // Never read a different player if the local seat disappears. Earlier
        // complete actions are still useful, e.g. when someone quits at end.
        if (slot >= players) limit = Math.min(limit,tick);
        if (tick < limit) {
          const at = p+18+30*slot, next = raw.readUInt32LE(at);
          const desired = raw.readInt16LE(at+24);
          assert.ok(desired >= -1 && desired < 4, 'Invalid weapon slot');
          if (desired === -1 && weapon !== -1) unarmed = tick;
          if (animations && desired >= 0 && weapon !== undefined && desired !== weapon)
            interrupts.push([tick,animations.ready,'ready']);
          if (animations && (next & ~flags & 0x80)) interrupts.push([tick,animations.melee,'melee']);
          flags = next;
          weapon = desired;
        }
      }
      down[tick] = (flags >>> 11) & 1;
      // The newly equipped weapon first updates on the following tick.
      if (weapon === -1 && equipped.has(frame)) down.fill(0, unarmed, tick+1);
      pos = p+length;
    }
    assert.equal(pos,raw.length);
  });
  if (!shots.every(t => t >= limit || down[t])) return null;
  const applied = down.subarray(0,limit);
  if (animations) {
    // Use actual grenade releases, not attempted throws with no grenades.
    for (const tick of grenades) interrupts.push([tick,animations.grenade,'grenade']);
    applyInterruptions(applied, shots, interrupts, h.readUInt32LE(12), jumps, frameAt);
  }
  return applied;
}

// unit_update sets user_busy during throws and melee. weapon_update also
// suppresses trigger_firing while the ready timer runs. A reload by itself
// does neither. The action stream does not contain the final weapon flags,
// so infer a blocked lead-in only when the shot clock supports a full reset.
export function applyInterruptions(down, shots, interrupts, hz, jumps = [], frameAt = null) {
  const frame = hz/30, cooldown = 9*frame, recovery = 6*frame;
  interrupts.sort((a,b) => a[0]-b[0]);
  let prior = -Infinity, event = 0, jump = 0, startTick = 0;
  for (const shot of shots) {
    if (shot >= down.length) break;
    // Weapon animations advance with recorded updates. A witnessed throw
    // may still be busy after a clock jump, but the required recovery must
    // fit entirely in this shot's uninterrupted run of inputs.
    while (jump < jumps.length && jumps[jump].tick <= shot) startTick = jumps[jump++].tick;
    const shotFrame = frameAt ? frameAt[shot] : shot;
    let throwUntil = -Infinity;
    while (event < interrupts.length && interrupts[event][0] < shot) {
      const [start, frames, kind] = interrupts[event++];
      const startFrame = frameAt ? frameAt[start] : start;
      if (startFrame < 0 || start <= prior || !frames) continue;
      // A weapon selected during a throw can start its ready timer only
      // after the throw. A melee instead cancels the preceding action.
      const begin = kind === 'ready' ? Math.max(startFrame,throwUntil) : startFrame;
      throwUntil = kind === 'grenade' ? startFrame+frames*frame : -Infinity;
      // An interruption can affect residual error up to one full recovery
      // after its animation. Never erase buildup in the prior firing cycle.
      const from = Math.max(start, startTick, prior+cooldown);
      if (shot-from >= recovery && shotFrame-begin <= frames*frame+recovery)
        down.fill(0, from, shot);
    }
    prior = shot;
  }
}
