import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {measureInputStyle, triggerTiming} from '../input-style.mjs';
import {seatSamples} from '../profiles.mjs';

function recording(hz, seconds=120, seats=2) {
  const count = hz * seconds, stride = 14, samples = Buffer.alloc(count * stride * seats);
  for (let i=0; i<count; i++) {
    for (let seat=0; seat<seats; seat++) {
      const at = (i * seats + seat) * stride;
      const pad = seat === 0;
      samples[at+12] = pad ? 1 : 2;
      samples[at+13] = pad ? 0 : 2;
      samples.writeInt16LE(32767, at+4);
      samples.writeInt16LE(-32767, at+6);
      samples.writeInt16LE(pad ? 32767 : 2, at+8);
      samples[at+3] = pad ? 255 : 0;
      if (i % hz === hz/2) samples.writeUInt16LE(pad ? 0x1000 : 128, at);
    }
  }
  return {seats, stride, samples, count, flags:4};
}

test('uses the physical seat and recorded clock for distinct controller and keyboard metrics',()=>{
  for (const hz of [30,120]) {
    const pad = recording(hz);
    const [left,right] = [0,1].map(s => measureInputStyle(pad,s,hz,seatSamples(pad,s)));
    assert.equal(left.method,'controller');
    assert.equal(left.metrics.rt_full,100);
    assert.equal(left.metrics.a_rate,60);
    assert.equal(right.method,'mouse_keyboard');
    assert.equal(right.metrics.fire_rate,60);
    assert.equal(right.metrics.mouse_speed,2*hz);
    assert.equal(right.metrics.diagonal,100);
    assert.equal(right.samples,120*hz);
    assert.notEqual(left.input_sha256,right.input_sha256);
    const single = recording(hz,120,1);
    assert.equal(left.input_sha256,createHash('sha256').update(single.samples).digest('hex'));
  }
});

test('mixed, short, idle, copied and marker-only keyboard streams abstain',()=>{
  const read = (p,s=0) => measureInputStyle(p,s,30,seatSamples(p,s));
  assert.equal(read(recording(30,119)),null);
  const p = recording(30);
  assert.equal(read({...p,flags:20}),null);
  for(let i=0;i<p.count;i++) p.samples[(i*2+1)*14+13]=0;
  assert.equal(read(p,1),null);
  for(let i=0;i<p.count/2;i++) p.samples[i*28+12]=2;
  assert.equal(read(p),null);
  for(let i=0;i<p.count;i++) {p.samples.fill(0,i*28,i*28+12); p.samples[i*28+12]=1;}
  assert.equal(read(p),null);
});

function pulses(widths, period = 36, hz = 120) {
  const p = recording(hz, 120);
  for (let t = 0; t < p.count; t++) p.samples[t * 28 + 3] = 30;
  // The first down edge completes no cycle. The last starts an unfinished one.
  [...widths, 1].forEach((width, i) => {
    for (let j = 0; j < width; j++) {
      p.samples[(1 + i * period + j) * 28 + 3] = j === 0 ? 31 : j === 1 ? 249 : 250;
    }
  });
  return p;
}

test('uses raw seat pressure and lower quartile ranks, without crossing seats or modes', () => {
  const widths = Array.from({length:32}, (_, i) => i + 1);
  const p = pulses(widths);
  const style = measureInputStyle(p, 0, 120, seatSamples(p, 0));
  assert.deepEqual(style.trigger_timing, {
    cycles:32, held:[8, 16, 24], released:[11, 19, 27], near_full:[6, 14, 22]
  });
  assert.equal(measureInputStyle(p, 1, 120, seatSamples(p, 1)).trigger_timing, undefined);
  const slow = pulses(widths, 36, 30);
  assert.equal(measureInputStyle(slow, 0, 30, seatSamples(slow, 0)).trigger_timing, undefined);
  assert.equal(triggerTiming(pulses(widths.slice(1)), 0), null);
});

test('only complete uninterrupted 200–450 ms cycles contribute', () => {
  const widths = Array(32).fill(10);
  for (const n of [23, 24, 54, 55]) {
    const timing = triggerTiming(pulses(widths, n), 0);
    assert.equal(timing?.cycles, n === 24 || n === 54 ? 32 : undefined);
  }
  for (const at of [1, 7, 18, 36]) {
    for (const [field, value] of [[12, 2], [12, 0], [13, 1]]) {
      const p = pulses(widths);
      p.samples[at * 28 + field] = value;
      assert.equal(triggerTiming(p, 0), null);
    }
  }
  const clipped = pulses(widths);
  clipped.samples[3] = 255;
  assert.equal(triggerTiming(clipped, 0), null);
});
