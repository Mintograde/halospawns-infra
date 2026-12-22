import test from 'node:test';
import assert from 'node:assert/strict';
import {controller, measurePistol, releaseMargin} from '../pistol-timing.mjs';
import {auditPistol, standardPistol} from '../pistol.mjs';

function pad(presses, length=180, pipeline_ticks=4) {
  const samples = Buffer.alloc(length*14);
  for (let t=1;t<=length;t++) {
    const off=14*(t-1);
    samples[off+12]=1;
    for (const [a,b,p=255] of presses) if (a<=t && t<b) samples[off+3]=p;
  }
  return {samples,count:length,pipeline_ticks};
}

test('one more tick changes a short release to an exact reset. An earlier shot can leave error',()=>{
  const state=controller(pad([[32,57],[67,92],[101,128],[138,148]]),'cea',120,120);
  assert.deepEqual(releaseMargin(state,32,68),{margin:0,gap:10,held:false,residual:0});
  assert.equal(state.error[68],2);
  assert.equal(releaseMargin(state,68,104).margin,-1);
  assert.equal(releaseMargin(state,104,140).margin,-2);
  const capped=controller(pad([[32,105],[129,130]]),'xbox',120,120);
  assert.equal(releaseMargin(capped,104,129).margin,0);
});

test('the firing poll latches taps, applies delay phase and keeps physical pressure separate',()=>{
  const p=pad([[34,35],[48,60],[60,68,110]],96,1);
  const xbox=controller(p,'xbox',120,30);
  const cea=controller(p,'cea',120,30);
  assert.deepEqual([...xbox.down.subarray(34,42)],[0,0,0,1,1,1,1,0]);
  assert.equal(xbox.down[61],0);
  assert.equal(cea.down[61],1);
  assert.equal(xbox.pressure[61],110);
});

test('held fire counts one press, three rounds, and two missing releases',()=>{
  const p=pad([[32,112]]);
  const m=measurePistol(p,'cea',120,30,'nhe',[32,68,104]);
  assert.deepEqual(m.hold,{'60':1});
  assert.deepEqual(m.gap,{'0':2});
  assert.deepEqual(m.margin,{'-15':1,'-24':1});
  assert.deepEqual(m.spread,{'72':1,'120':1});
  assert.deepEqual(m.carry,[[null,72,1],[null,120,1]]);
  assert.equal(m.held,2);
  assert.deepEqual(m.burst.shots,[12,48,84]);
  assert.equal(m.burst.down.length,m.burst.pressure.length);
  const flat=measurePistol(p,'cea',120,30,'hardcore',[32,68,104]);
  assert.deepEqual(flat.margin,{});
  assert.deepEqual(flat.spread,{});
  assert.deepEqual(flat.carry,[]);
  assert.equal(flat.held,0);
  assert.equal(flat.rapid,2);
});

test('short release and renewed spread before the round are distinct',()=>{
  const p=pad([[32,56],[66,96],[104,125]]);
  const m=measurePistol(p,'xbox',120,120,'stock',[32,68,104]);
  assert.equal(m.rebuilt,1);
  assert.deepEqual(m.margin,{'0':1,'-4':1});
  // Stock uses the same fractional ramp as NHE, above its own minimum.
  assert.deepEqual(m.spread,{'4':1,'20':1});
  assert.deepEqual(m.carry,[[20,20,1]]);
  assert.deepEqual(measurePistol(p,'xbox',120,120,'nhe',[32,68,104]).spread,m.spread);
  assert.equal(m.held,0);
});

test('30 Hz films keep the same duration units and round recovery up on their clock',()=>{
  const m=measurePistol(pad([[12,18],[21,27]]),'xbox',30,30,'nhe',[12,21]);
  assert.deepEqual(m.hold,{'24':2});
  assert.deepEqual(m.pace,{'36':1});
  assert.deepEqual(m.margin,{'0':1});
  assert.deepEqual(m.spread,{'0':1});
  assert.deepEqual(m.carry,[]);
  const held=measurePistol(pad([[12,32]]),'cea',30,30,'nhe',[12,21,30]);
  assert.deepEqual(held.spread,{'72':1,'120':1});
  const late=measurePistol(pad([[12,19],[20,24]]),'cea',30,30,'nhe',[12,21]);
  assert.deepEqual(late.carry,[[36,44,1]]);
  assert.deepEqual(late.margin,{'-8':1});
});

test('do not bridge menus, extra releases or misaligned shots',()=>{
  const p=pad([[32,42],[47,50],[64,89],[104,119]]);
  p.samples[96*14+13]=1;
  const m=measurePistol(p,'cea',120,30,'nhe',[32,68,104]);
  assert.equal(m.rapid,2);
  assert.deepEqual(m.gap,{});
  assert.deepEqual(m.spread,{});
  assert.deepEqual(m.carry,[]);
  assert.equal(m.burst,null);
  assert.equal(measurePistol(p,'cea',120,30,'nhe',[23,35]),null);
});

test('the histogram uses the error before each shot, including cooldown and inherited error',()=>{
  // First gap exactly clears the initial hold. A new press adds one tick of
  // error before the second shot. The next two releases leave 5 and 9
  // units, then 3 and 2 held ticks add 6 and 4 respectively.
  const p=pad([[32,57],[67,92],[101,128],[138,148]]);
  const m=measurePistol(p,'cea',120,120,'nhe',[32,68,104,140]);
  assert.deepEqual(m.spread,{'2':1,'11':1,'13':1});
  assert.deepEqual(m.carry,[[5,11,1],[9,13,1]]);
  assert.equal(m.rebuilt,1);
  assert.deepEqual(m.margin,{'0':1,'-1':1,'-2':1});
});

test('identical no-release samples stay in one bin and retain saturation',()=>{
  const m=measurePistol(pad([[32,180]]),'cea',120,30,'nhe',[32,68,104,140,176]);
  assert.deepEqual(m.carry,[[null,72,1],[null,120,3]]);
  assert.equal(m.held,4);
});

test('ineligible games do not read films and nonstandard tags are unavailable',async()=>{
  assert.deepEqual(await auditPistol({stable:false}),[]);
  assert.equal(await standardPistol({size_bytes:100},async()=>Buffer.alloc(32)),null);
});
