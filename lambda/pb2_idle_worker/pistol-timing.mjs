// Durations are integer 120 Hz ticks, including films recorded at 30 Hz.
// The error accumulator is in 1/120ths of the standard pistol's range.
// The engine uses the current error for the shot BEFORE updating this tick.
const add = (hist, key) => { hist[key] = (hist[key] ?? 0) + 1; };

// PAD3 source 2 without the KBM flag is only a device marker. With it,
// bit 7 is the bound Fire control, independent of the physical key/button.
const mouseSample = (samples, at) => samples[at+12] === 2 && (samples[at+13] & 3) === 2;

export function pistolMode(pad, shots, firstTick) {
  // A player may use a pad outside pistol fights. Only call this a digital
  // recording when every round has a delivered mouse/keyboard sample.
  if (shots.length && shots.every(t => mouseSample(pad.samples, (t-firstTick)*pad.stride)))
    return 'mouse_keyboard';
  if (!pad.event_count || pad.events.readUInt32LE(0) !== 0) return null;
  const mode = ['cea','xbox','zero'][pad.events[5]];
  for (let i=0; i<pad.events.length; i+=16) {
    if (pad.events[i+4] || pad.events[i+5] !== pad.events[5]) return null;
  }
  return mode ?? null;
}

// Beta 8/9 any_device_resolve clears the Xbox threshold BEFORE reading the
// newly active pad. PAD3 calls both devices XInput and omits the port number.
// Look for repeated transitions between two distinguishable stick encodings.
// The native HID reader expands bytes by 257 (blampc_hid_pads.c). The other
// observed encoding has an exact center and separate half-axis steps, with
// Y complemented. Never classify a pad from the trigger or shot times.
function stickEncoding(samples, at) {
  let hid = true, centered = true;
  for (let i=4; i<12; i+=2) {
    const v = samples.readInt16LE(at+i);
    if (v === -32768 || v === 32767) continue; // Shared endpoints.
    if ((v+32768) % 257) hid = false;
    const x = (i & 2) ? -1-v : v;
    const onStep = x < 0 ? x % 256 === 0 : x % 258 === 0 || x % 258 === 257;
    if (v !== 0 && !onStep) centered = false;
    if (!hid && !centered) return 0;
  }
  return hid === centered ? 0 : hid ? 1 : 2;
}

function padChanges(pad, firstTick) {
  const switches = [0,0,0];
  let prior = 0, changes = null;
  for (let i=0; i<pad.count; i++) {
    const at = i*14;
    if (pad.samples[at+12] !== 1 || pad.samples[at+13] & 1) {
      prior = 0;
      continue;
    }
    const current = stickEncoding(pad.samples, at);
    if (!current) return null; // Unknown or ambiguous stream.
    if (prior && current !== prior) {
      changes ??= new Uint8Array(firstTick+pad.count);
      changes[firstTick+i] = 1;
      switches[current]++;
    }
    prior = current;
  }
  return switches[1] >= 2 && switches[2] >= 2 ? changes : null;
}

function triggerState(pad, mode, hz, poll, firstTick, actions, changes = null) {
  // Index by the same game tick as the polls and shots. Earlier ticks stay
  // inactive and cannot supply pressure, a release, or a known initial error.
  const n = firstTick+pad.count-1, period = hz / poll, step = 120 / hz;
  const digital = mode === 'mouse_keyboard';
  const pressure = new Uint8Array(n+1), down = new Uint8Array(n+1);
  // Keep the independent PAD3 alignment check even with recorded actions.
  const registered = actions ? new Uint8Array(n+1) : down;
  const active = new Uint8Array(n+1), error = new Int16Array(n+1).fill(-1);
  const press = new Int32Array(n+1), thresholds = new Uint8Array(n+1);
  const latched = digital && period > 1 ? new Int32Array(n+1) : null;
  let threshold = 0, start = 0, pending = 0, held = 0, lower = 0, upper = 120;
  for (let t=firstTick; t<=n; t++) {
    const at = (t-firstTick)*14;
    const available = digital ? mouseSample(pad.samples, at)
      : pad.samples[at+12] === 1 && !(pad.samples[at+13] & 1);
    if (!available) {
      threshold = start = pending = held = lower = 0;
      upper = 120;
      continue;
    }
    // Use the endpoints of the existing trace scale for released/pressed.
    // The separate down mask still follows the firing poll and game actions.
    const p = digital ? (pad.samples[at] & 0x80 ? 255 : 0) : pad.samples[at+3];
    pressure[t] = p;
    active[t] = 1;
    // A pad switch only flushes the chasing threshold. It neither releases
    // a held input nor clears the poll latch, cooldown or weapon error.
    if (changes?.[t]) {
      if (!threshold) changes[t] = 0;
      threshold = 0;
    }
    thresholds[t] = mode === 'xbox' ? threshold : mode === 'cea' ? 30 : 0;
    const hit = p > thresholds[t];
    if (mode === 'xbox') threshold = hit ? Math.max(threshold, p-32) : Math.min(threshold, p+64);
    if (hit && !start) start = pending = t;
    if (!hit) start = 0;
    // PAD3 stores the delivered sample. Polling and the short-press latch
    // happen before the input delay ring on the originating client.
    if ((t-pad.pipeline_ticks) % period === 0) {
      held = start || pending;
      pending = 0;
    }
    press[t] = start;
    if (latched) latched[t] = held;
    registered[t] = Number(held !== 0);
    if (actions) down[t] = t < actions.length ? actions[t] : registered[t];
    if (upper === lower) error[t] = upper;
    const delta = step * (down[t] ? 2 : -5);
    lower = Math.max(0, Math.min(120, lower+delta));
    upper = Math.max(0, Math.min(120, upper+delta));
  }
  return {pressure, down, registered, active, press, latched, error, step, thresholds, changes};
}

export function controller(pad, mode, hz, poll, firstTick = 1, actions = null, protocol = null) {
  const base = triggerState(pad, mode, hz, poll, firstTick, actions);
  if (mode !== 'xbox' || ![9848,9871].includes(protocol) || actions?.length !== base.down.length) return base;
  const changes = padChanges(pad, firstTick);
  if (!changes) return base;
  const switched = triggerState(pad, mode, hz, poll, firstTick, actions, changes);
  // Require independent support from the delivered actions across the
  // recording, including polls outside pistol fights. No per-shot fitting.
  let agreements = 0, conflicts = 0;
  for (let t=firstTick; t<actions.length; t++) {
    if ((t-pad.pipeline_ticks) % (hz/poll) || base.registered[t] === switched.registered[t]) continue;
    if (switched.registered[t] === actions[t]) agreements++;
    else conflicts++;
  }
  return agreements >= 2 && agreements > conflicts ? switched : base;
}

// The gap ends at the next registered press, even if the weapon cooldown
// delays the round. A new press can add error again before the bullet leaves.
export function releaseMargin(state, a, b) {
  const {down, error, active, step} = state;
  if (!down[a] || !down[b] || error[a] < 0) return null;
  let lift = b, next = b;
  for (let i=a+1; i<=b; i++) {
    if (!active[i]) return null;
    if (down[i-1] && !down[i]) {
      if (lift !== b) return null; // Multiple release cycles between these rounds.
      lift = i;
    }
    if (!down[i-1] && down[i]) next = i;
  }
  const gap = (next-lift)*step;
  const needed = Math.ceil(error[lift]/(5*step))*step;
  return {gap, margin:gap-needed, held:lift === b, residual:lift === b ? null : error[next]};
}

// Store only pressure and the registered trigger around pistol rounds. The
// Xbox threshold is stateful, so each clip must start with the real seed.
function pistolSpans({pressure, down, active, press, step, thresholds, changes}, shots) {
  const ranges = [], spans = [];
  let lastPress = 0;
  for (const t of shots) {
    // Adjacent windows cover the full 450 ms follow-up interval, including
    // the time off between shots. Leave longer gaps unobserved.
    let left = Math.max(1, t-Math.ceil(22/step)), right = t+32/step;
    if (press[t] && press[t] !== lastPress && down[t]) {
      lastPress = press[t];
      left = Math.min(left, Math.max(1, lastPress-4/step));
      let end = t;
      while (press[end] === lastPress) end++;
      right = Math.max(right, end+4/step);
    }
    const prior = ranges.at(-1);
    if (prior && prior[1] >= left) prior[1] = Math.max(prior[1], right);
    else ranges.push([left,right]);
  }
  for (const [start, end] of ranges) {
    const limit = Math.min(pressure.length, end);
    let t = start;
    while (t < limit) {
      if (!active[t]) { t++; continue; }
      const first = t++;
      // Consecutive spans carry a new threshold seed without a missing tick.
      while (t < limit && active[t] && !changes?.[t]) t++;
      spans.push([first,thresholds[first],Buffer.from(pressure.subarray(first,t)).toString('base64'),
        down.subarray(first,t).join('')]);
    }
  }
  return spans;
}

export function measurePistol(pad, mode, hz, poll, rule, shots, withTrace = false, firstTick = 1, actions = null, protocol = null) {
  if (!shots.length) return null;
  const state = controller(pad, mode, hz, poll, firstTick, actions, protocol);
  const {pressure, down, active, press, step} = state;
  const hold = {}, pace = {}, margin = {}, gap = {}, spread = {};
  const carry = new Map();
  let prior = 0, held = 0, rebuilt = 0, rapid = 0, aligned = 0;
  let maxed = mode === 'mouse_keyboard' ? null : 0;
  const runs = [], pairs = [];
  let run = [];
  for (let j=0; j<shots.length; j++) {
    const b = shots[j], a = shots[j-1];
    if (b < firstTick || b >= down.length || (j && b <= a)) return null;
    if (state.registered[b]) aligned++;
    // Count complete physical presses once under the recorded rule, even
    // when a continuous hold fired several rounds.
    // A short click may have ended before the firing check. In that case
    // measure the sampled press that was latched, never the stretched mask.
    const start = state.latched?.[b] ?? press[b];
    if (start && start !== prior && active[start-1] && down[b]) {
      let end = start;
      while (end < press.length && press[end] === start) end++;
      if (active[end]) {
        add(hold, Math.min(60, (end-start)*step));
        if (maxed !== null && pressure.subarray(start,end).includes(255)) maxed++;
      }
      prior = start;
    }
    if (!j) continue;
    const ticks = (b-a)*step;
    add(pace, Math.min(ticks, 109));
    if (ticks < 36 || ticks > 54) { run = []; continue; }
    rapid++;
    const pair = releaseMargin(state, a, b);
    if (!pair) { run = []; continue; }
    add(gap, pair.gap);
    if (withTrace) pairs.push(rule === 'hardcore' ? [j,pair.gap,null,null,null] :
      [j,pair.gap,pair.margin,state.error[b],pair.residual]);
    if (rule !== 'hardcore') {
      add(margin, pair.margin);
      // At fire time the next press may already have rebuilt error. Keep
      // the exact pre-update fraction in 120ths for the same measured pairs.
      add(spread, state.error[b]);
      // Negative margins only. Preserve the paired values so a threshold
      // can apply at re-press, at firing, or both. A hold has no re-press.
      if (pair.margin < 0) {
        const key = (pair.residual ?? -1)*121 + state.error[b];
        const bin = carry.get(key) ?? [pair.residual, state.error[b], 0];
        bin[2]++;
        carry.set(key, bin);
      }
      if (pair.held) held++;
      if (pair.margin >= 0 && state.error[b] > 0) rebuilt++;
    }
    if (!run.length || run.length === 6) { run = [a]; runs.push(run); }
    run.push(b);
  }
  if (aligned < shots.length * .95) return null;
  // Keep a short real example, preferring long bursts near the game's
  // typical time off. No configuration, other controls or input IDs leave here.
  const mean = Object.entries(gap).reduce((s,[t,n]) => s+Number(t)*n,0) /
    Math.max(1,Object.values(gap).reduce((x,y)=>x+y,0));
  let burst = null, best = Infinity;
  for (const times of runs) {
    const first = times[0], last = times.at(-1);
    const left = Math.max(firstTick, first-12/step), right = Math.min(down.length, last+32/step);
    if (active.subarray(left,right).includes(0)) continue;
    let off = 0;
    for (let i=first; i<last; i++) off += (1-down[i])*step;
    const score = (6-times.length)*100 + Math.abs(off/(times.length-1)-mean);
    if (score >= best) continue;
    best = score;
    burst = {start:left, shots:times.map(t=>t-left),
      pressure:[...pressure.subarray(left,right)], down:[...down.subarray(left,right)].join('')};
    if (state.changes) {
      const resets = [];
      for (let t=left; t<right; t++) if (state.changes[t]) resets.push(t-left);
      if (resets.length) burst.threshold_resets = resets;
    }
  }
  return {mode, hz, poll, rule, rounds:shots.length, hold, maxed, pace, rapid, gap, margin, spread,
    carry:[...carry.values()], held, rebuilt, burst,
    ...(withTrace ? {trace:{shots,pairs,spans:pistolSpans(state,shots)}} : {})};
}
