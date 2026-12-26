import assert from 'node:assert/strict';
import {inputProfiles, readSettings} from './profiles.mjs';
import {scanHostNetwork} from './host-network.mjs';
import {measurePistol, pistolMode} from './pistol-timing.mjs';
import {pistolActions, pistolAnimations, pistolInventory} from './pistol-actions.mjs';

const u = (b, i) => b.readUInt32LE(i);
const tags = new Map();

export async function standardPistol(ref, read) {
  return (await pistolDefinition(ref,read))?.id ?? null;
}

async function pistolDefinition(ref, read) {
  if (tags.has(ref.sha256)) return tags.get(ref.sha256);
  const h = await read(0,32), start = u(h,16), size = u(h,20);
  if (size < 40 || size > 64*1024*1024 || start+size > ref.size_bytes) return null;
  const b = await read(start,size), base = u(b,0)-40, count = u(b,12);
  assert.ok(base > 0 && count <= 65535 && 40+32*count <= size);
  let pistol = null;
  for (let i=40; i<40+32*count; i+=32) {
    if (u(b,i) !== 0x77656170) continue;
    const name = u(b,i+16)-base, end = b.indexOf(0,name);
    if (name < 0 || end < name || end-name > 240 ||
      b.toString('latin1',name,end).toLowerCase().replaceAll('\\','/') !== 'weapons/pistol/pistol') continue;
    const weapon = u(b,i+20)-base, block = weapon+776+500;
    if (pistol !== null || block < 0 || block+8 > size || u(b,block) !== 1) return null;
    const t = u(b,block+4)-base;
    if (t < 0 || t+276 > size) return null;
    // Check both the authored times and the compiled per-tick increments.
    const values = [[4,3.5],[8,3.5],[56,.5],[60,.2],[124,0],[128,Math.PI/90],[256,1/15],[260,1/6]];
    if (!values.every(([offset,value]) => Math.abs(b.readFloatLE(t+offset)-value) < 1e-6)) return null;
    pistol = {id:u(b,i+12),animations:pistolAnimations(b,base,weapon)};
  }
  if (tags.size >= 128) tags.clear();
  tags.set(ref.sha256,pistol);
  return pistol;
}

// Read only the diagnostic directory and the uncapped pull table. A pull
// is recorded even if no contact report exists for the round.
async function rounds(read, part, tag, grenades) {
  const {base,size,h,slot,account} = part;
  let at = base+u(h,496), length = u(h,500);
  if (account?.length) {
    if (account.at+account.length > account.end) return [];
    if (account.at < base+size) {
      // Some host recordings store the player's diagnostic account once
      // inside the host part and point to it from the original client.
      const host = await read(536,504);
      if (u(host,64) !== 504 || u(host,496) < 504 || 536+u(host,496) !== account.at ||
          u(host,500) !== account.length || account.at+account.length > base) return [];
    }
    ({at,length} = account);
  } else if (at < base+504 || at+length > base+size) return [];
  if (length < 160) return [];
  const d = await read(at,160);
  if (u(d,0) !== 0x3143444c || ![11,12].includes(u(d,4)) ||
    u(d,20) !== u(d,4)+2 || u(d,8) !== 48+8*u(d,20) ||
    u(d,28) !== slot || u(d,12)&512 || u(d,124) !== 48) return [];
  let offset = u(d,8), start;
  for (let j=0; j<u(d,20); j++) {
    if (j === 9) start = offset;
    offset += u(d,48+8*j)*u(d,52+8*j);
    if (offset > length) return [];
  }
  const count = u(d,120);
  if (offset !== length || !count || count > 540000) return [];
  const rows = await read(at+start,count*48), times = [];
  for (let i=0; i<rows.length; i+=48) {
    if (rows[i+42] !== slot) continue;
    if (rows[i+45]&2) { grenades.push(u(rows,i)); continue; }
    if (u(rows,i+8) !== tag) continue;
    if (rows[i+40] || rows[i+41] || rows[i+43]) return [];
    times.push(u(rows,i));
  }
  return times;
}

// A joiner saves their video preference even when the host overrides it.
// Read the actual host part, including for a separately uploaded client.
export async function hostFiringPoll(ref, read, protocol, rate) {
  if (!ref || !read || ref.size_bytes < 504) return null;
  let size = ref.size_bytes, start = 0;
  let h = await read(0, Math.min(size,536));
  if (u(h,64) === 536) {
    if (h.length !== 536 || u(h,504) !== 0x4843544d || u(h,512) !== 536) return null;
    start = 536;
    size = u(h,516);
    if (size < 504 || start+size > u(h,520) || u(h,520) > ref.size_bytes) return null;
    h = await read(start,504);
  }
  if (u(h,0) !== 0x314d4c46 || u(h,4) !== 3 || u(h,64) !== 504 ||
      u(h,8) !== protocol || u(h,12) !== rate || u(h,28) & 64) return null;
  if (rate === 30) return 30;
  const offset = u(h,76), length = u(h,80);
  if (offset < 504 || !length || length > 1024*1024 || offset+length > size) return null;
  const settings = readSettings(await read(start+offset,length));
  const poll = settings.get('video')?.get('firing_input_polling');
  return poll === '30' || poll === '120' ? Number(poll) : null;
}

// Film frames start at zero. CLOCK records map them to game_time_get(),
// the clock used by both the input pipeline and the client's pull table.
// A forward jump starts another run of frames. The ticks skipped between
// runs have neither a pad sample nor a simulated action.
export async function pistolClock({base, size, h, pad}, read, inventory) {
  const stream = {protocol:u(h,8), rate:u(h,12), frames:pad.count, client:true};
  const jumps = [];
  let first, offset, lastFrame = -1, valid = true;
  const ok = await scanHostNetwork(stream, (at,n) => {
    assert.ok(at >= 0 && at+n <= size);
    return read(base+at,n);
  }, (frame,kind,b,at,n) => {
    if (!valid || frame >= pad.count) return;
    if (kind !== 64) {
      if (inventory && (kind === 65 || kind === 69)) inventory.observe(frame,kind,b,at,n);
      return;
    }
    if (n !== 4) { valid = false; return; }
    const tick = b.readInt32LE(at);
    // Bound the entire remaining run before allocating by game tick. A
    // backward or conflicting anchor cannot identify a unique shot frame.
    if (tick < 1 || tick+pad.count-frame-1 > 540000) { valid = false; return; }
    if (first === undefined) {
      if (frame !== 0) { valid = false; return; }
      first = offset = tick;
    } else if (tick !== frame+offset) {
      if (frame === lastFrame || tick < frame+offset) { valid = false; return; }
      jumps.push({frame,tick});
      inventory?.discontinuity();
      offset = tick-frame;
    }
    lastFrame = frame;
  });
  if (!ok || !valid || first === undefined) return null;
  return {first, end:offset+pad.count, jumps};
}

// Only single-seat PAD3 reaches this point. Source zero means unavailable,
// so controller() breaks holds and polling latches, restarts both spread
// bounds and splits chart spans instead of treating a hole as time off.
export function timedPad(pad, {first, end, jumps}, shots) {
  if (!jumps.length) return pad;
  const count = end-first, samples = Buffer.alloc(count*pad.stride);
  let frame = 0, tick = first, shot = 0;
  for (const next of jumps) {
    const gapStart = tick + next.frame - frame;
    while (shot < shots.length && shots[shot] < gapStart) shot++;
    if (shot < shots.length && shots[shot] < next.tick) return null;
    pad.samples.copy(samples,(tick-first)*pad.stride,frame*pad.stride,next.frame*pad.stride);
    ({frame,tick} = next);
  }
  pad.samples.copy(samples,(tick-first)*pad.stride,frame*pad.stride);
  return {...pad, count, samples};
}

export async function auditPistol(job, read, readMap, readHost) {
  if (!job.stable || !job.roster.length || !job.map) return [];
  const pistol = await pistolDefinition(job.map, readMap);
  if (!pistol) return [];
  const standalone = job.client_slot != null;
  let timing;
  const result = await inputProfiles(job, read, async part => {
    const {h,pad,settings,slot} = part;
    const rate = u(h,12), protocol = u(h,8);
    if (![9839,9844,9848,9871].includes(protocol) || ![30,120].includes(rate) ||
        u(h,64) !== 504 || u(h,4) !== 3 || u(h,40) !== 0 || pad.flags & 19 ||
        pad.locals !== (1<<slot)) return null;
    const rule = {0:'nhe',1:'stock',2:'hardcore'}[settings.get('tuning')?.get('pistol_spread')];
    if (!['nhe','stock','hardcore'].includes(rule)) return null;
    const grenades = [];
    const times = await rounds(read, part, pistol.id, grenades);
    if (!times.length) return null;
    if (!timing) {
      const poll = await hostFiringPoll(standalone ? job.host_film : job.film,
        standalone ? readHost : read, protocol, rate);
      // A mismatched client cannot select the host clock for other seats.
      if (poll == null) return null;
      timing = {protocol, rate, poll};
    }
    if (timing.protocol !== protocol || timing.rate !== rate) return null;
    const inventory = rule === 'hardcore' ? null : pistolInventory(slot,pistol.id);
    const clock = await pistolClock(part,read,inventory);
    if (!clock) return null;
    const samples = timedPad(pad,clock,times);
    if (!samples) return null;
    const mode = pistolMode(samples,times,clock.first);
    if (!mode) return null;
    const actions = inventory &&
      await pistolActions(part, read, clock, times, grenades, pistol.animations, inventory.equipped);
    return measurePistol(samples,mode,rate,timing.poll,rule,times,true,clock.first,actions,protocol);
  });
  const seats = result.filter(r => result.filter(p=>p.slot === r.slot).length === 1);
  // Preserve existing controller charts when additional mouse traces would
  // exceed the synchronous invocation budget. Always keep the summaries.
  const oversized = () => Buffer.byteLength(JSON.stringify(seats)) > 5*1024*1024;
  if (oversized()) {
    for (const seat of seats) if (seat.mode === 'mouse_keyboard') delete seat.trace;
    if (oversized()) for (const seat of seats) delete seat.trace;
  }
  return seats;
}
