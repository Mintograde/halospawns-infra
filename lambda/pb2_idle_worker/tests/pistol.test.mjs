import test from 'node:test';
import assert from 'node:assert/strict';
import {controller, measurePistol, pistolMode, releaseMargin} from '../pistol-timing.mjs';
import {auditPistol, hostFiringPoll, pistolClock, standardPistol, timedPad} from '../pistol.mjs';
import {applyInterruptions} from '../pistol-actions.mjs';

function pad(presses, length=180, pipeline_ticks=4) {
  const samples = Buffer.alloc(length*14);
  for (let t=1;t<=length;t++) {
    const off=14*(t-1);
    samples[off+12]=1;
    for (const [a,b,p=255] of presses) if (a<=t && t<b) samples[off+3]=p;
  }
  return {samples,count:length,pipeline_ticks,stride:14};
}

function keyboard(presses, length=180, pipeline=4) {
  const p=pad(presses,length,pipeline);
  for (let at=0;at<p.samples.length;at+=14) {
    // Other bound controls, mouse deltas and the unused RT byte must
    // neither fire the pistol nor appear in the exported samples.
    p.samples.writeUInt16LE(0x1741 | (p.samples[at+3] ? 128 : 0),at);
    p.samples[at+3]=93;
    p.samples.writeInt16LE(1200,at+8);
    p.samples[at+12]=2;
    p.samples[at+13]=2;
  }
  return p;
}

test('mouse and keyboard use only the Fire binding and share the action-based firing model',()=>{
  const clicks=[[32,57],[67,92],[101,128],[138,148]], shots=[32,68,104,140];
  const p=keyboard(clicks);
  assert.equal(pistolMode(p,shots,1),'mouse_keyboard'); // No controller settings.
  const m=measurePistol(p,'mouse_keyboard',120,120,'nhe',shots,true);
  const analog=measurePistol(pad(clicks),'zero',120,120,'nhe',shots,true);
  assert.deepEqual(m,{...analog,mode:'mouse_keyboard',maxed:null});
  assert.deepEqual(m.spread,{2:1,11:1,13:1});
  const actions=controller(p,'mouse_keyboard',120,120).down;
  actions.fill(0,67,68);
  const measured=measurePistol(p,'mouse_keyboard',120,120,'nhe',shots,true,1,actions);
  assert.equal(measured.trace.pairs[0][3],0);
  assert.equal(measured.burst.pressure[67-measured.burst.start],255);
  assert.equal(measured.burst.down[67-measured.burst.start],'0');
  assert.equal(measurePistol(keyboard([]),'mouse_keyboard',120,120,'nhe',shots,true,1,actions),null);
});

test('a latched mouse tap stays one sample wide and continuous Fire counts once',()=>{
  const p=keyboard([[34,35],[72,120]],160,1);
  const m=measurePistol(p,'mouse_keyboard',120,30,'stock',[37,73,109],true);
  assert.deepEqual(m.hold,{1:1,48:1});
  assert.deepEqual(m.gap,{0:1,32:1});
  assert.deepEqual(m.spread,{0:1,72:1});
  assert.deepEqual(m.burst.pressure.slice(8,14),[0,255,0,0,0,0]);
  assert.equal(m.burst.down.slice(9,17),'00011110');
  assert.equal(m.maxed,null);
  const flat=measurePistol(keyboard([[8,22]]),'mouse_keyboard',30,30,'hardcore',[8,17],true);
  assert.deepEqual(flat.hold,{56:1});
  assert.deepEqual(flat.trace.pairs,[[1,0,null,null,null]]);
  assert.deepEqual(flat.spread,{});
});

test('mouse markers, menus, missing samples and controller intervals cannot bridge digital presses',()=>{
  for (const [source,flags] of [[2,0],[2,3],[0,0],[1,0],[3,0]]) {
    const p=keyboard([[32,44],[68,86],[104,120]]);
    const set=t=>{p.samples[14*(t-1)+12]=source;p.samples[14*(t-1)+13]=flags;};
    set(42);
    const shots=[32,68,104];
    assert.equal(pistolMode(p,shots,1),'mouse_keyboard');
    const m=measurePistol(p,'mouse_keyboard',120,120,'nhe',shots,true);
    assert.equal(m.rapid,2);
    assert.deepEqual(m.hold,{18:1,16:1});
    assert.deepEqual(m.trace.spans.map(s=>s[0]),[10,43]);
    assert.deepEqual(m.trace.pairs,[[2,18,10,0,0]]);
    set(68);
    assert.equal(pistolMode(p,shots,1),null);
    assert.equal(measurePistol(p,'mouse_keyboard',120,120,'nhe',shots),null);
  }
});

// Uncompressed FNET client records in a part at a nonzero match offset.
function clock(records, capped=0, count=100) {
  const raw=Buffer.concat(records.map(([frame,tick,length=4])=>{
    const b=Buffer.alloc(8+length);
    b.writeUInt32LE(frame);
    b.writeUInt16LE(64,4);
    b.writeUInt16LE(length,6);
    if (length>=4) b.writeInt32LE(tick,8);
    return b;
  }));
  const h=Buffer.alloc(504), net=Buffer.alloc(56);
  [0x54454e46,2,32,records.length,raw.length,capped,1,24+raw.length,
    raw.length,raw.length,records[0][0],records.at(-1)[0],records.length,0]
    .forEach((v,i)=>net.writeUInt32LE(v,i*4));
  for (const [at,v] of [[0,0x314d4c46],[4,3],[8,9871],[12,120],[28,74],
    [44,count],[64,504],[448,504],[452,net.length+raw.length]]) h.writeUInt32LE(v,at);
  const base=536, b=Buffer.concat([Buffer.alloc(base),h,net,raw]);
  return pistolClock({base,size:b.length-base,h,pad:{count}},(at,n)=>b.subarray(at,at+n));
}

test('only forward clock gaps can extend a client timeline, within the API tick bound',async()=>{
  assert.deepEqual(await clock([[0,1]]),{first:1,end:101,jumps:[]});
  assert.deepEqual(await clock([[0,83],[15,98]]),{first:83,end:183,jumps:[]});
  assert.deepEqual(await clock([[0,2],[44,47],[45,48],[56,100],[56,100]]),
    {first:2,end:144,jumps:[{frame:44,tick:47},{frame:56,tick:100}]});
  assert.equal((await clock([[0,1],[99,540000]])).end,540001);
  for (const bad of [[[1,2]],[[0,0]],[[0,-1]],[[0,2,2]],[[0,2],[0,1]],
    [[0,2],[0,3]],[[0,2],[3,6],[3,7]],[[0,2],[3,6],[5,7]],
    [[0,83],[20,101]],[[0,540000]],[[0,2],[95,539997]],[[0,2],[5,6,3]]]) {
    assert.equal(await clock(bad),null);
  }
  assert.equal(await clock([[0,2]],1),null);
});

test('map multiple jumps without changing the firing phase or latching a missing press',async()=>{
  const raw=pad([[1,4],[6,7],[8,10]],12,1);
  const c=await clock([[0,4],[3,10],[7,17]],0,12);
  assert.equal(timedPad(raw,await clock([[0,4]],0,12),[]),raw);
  assert.equal(timedPad(raw,c,[5,9,17]),null); // A pull inside a hole is contradictory.
  const mapped=timedPad(raw,c,[5,17]);
  const state=controller(mapped,'xbox',120,30,c.first);
  assert.equal(mapped.count,18);
  assert.deepEqual([...state.pressure.slice(4)],[255,255,255,0,0,0,0,0,255,0,0,0,0,255,255,0,0,0]);
  assert.equal(state.active.slice(4).join(''),'111000111100011111');
  assert.equal(state.registered[5],1);
  assert.equal(state.registered[10],0);
  assert.equal(state.registered[17],1);
  assert.equal(state.press[17],17);
  assert.equal(state.thresholds[17],0);
});

test('no release, spread, hold or burst may bridge a gap, even when two shots are 300ms apart',async()=>{
  const raw=pad([[32,49],[64,79],[100,124],[134,144]],160,0);
  const c=await clock([[0,1],[45,50]],0,160);
  const shots=[32,68,104,140], mapped=timedPad(raw,c,shots);
  const state=controller(mapped,'cea',120,120);
  assert.equal(state.error[32],0);
  assert.equal(state.error[68],-1); // The earlier hold could have left any amount of error.
  assert.equal(state.error[104],0);
  assert.equal(releaseMargin(state,32,68),null);
  assert.equal(releaseMargin(state,68,104),null);
  const m=measurePistol(mapped,'cea',120,120,'nhe',shots,true);
  assert.deepEqual(m.trace.shots,shots);
  assert.equal(m.rapid,3);
  assert.deepEqual(m.trace.pairs,[[3,10,0,4,0]]);
  assert.deepEqual(m.spread,{'4':1});
  assert.deepEqual(m.hold,{'10':1,'15':1,'24':1});
  assert.equal(m.trace.spans[0][0]+m.trace.spans[0][3].length,46);
  assert.equal(m.trace.spans[1][0],50);
  assert.deepEqual(m.burst.shots.map(t=>t+m.burst.start),[104,140]);
});

test('a release during an unrecorded 30 Hz interval cannot establish a reset',async()=>{
  const raw=pad([[8,15],[15,18],[24,26],[33,35]],50);
  const c=await clock([[0,1],[14,17]],0,50);
  const mapped=timedPad(raw,c,[8,17,26,35]);
  const m=measurePistol(mapped,'cea',30,30,'stock',[8,17,26,35],true);
  // Two held ticks add 16 units. One of the seven off ticks clears them.
  assert.deepEqual(m.trace.pairs,[[3,28,24,0,0]]);
  assert.deepEqual(m.hold,{'8':2});
  assert.equal(m.trace.spans[1][0],17);
});

test('a late start preserves poll phase, shot ticks, spread, pressure and clip positions',()=>{
  // The same recorded samples arrive at game ticks 2..104 in the second film.
  const full=pad([[32,52],[68,86],[103,105]],104);
  full.samples[12]=0;
  const late={...full,count:103,samples:full.samples.subarray(14)};
  const shots=[32,68,104];
  const actual=measurePistol(late,'xbox',120,30,'nhe',shots,true,2);
  assert.deepEqual(actual,measurePistol(full,'xbox',120,30,'nhe',shots,true));
  assert.deepEqual(actual.trace.shots,shots);
  assert.deepEqual(actual.spread,{'0':2});
  assert.equal(actual.burst.start,20);
  assert.equal(actual.trace.spans[0][0],10);
  assert.equal(measurePistol(late,'xbox',120,30,'nhe',[1,32],true,2),null);
  assert.equal(measurePistol(late,'xbox',120,30,'nhe',[105],true,2),null);
});

test('a larger client offset does not invent input or a full reset before recording',()=>{
  const p=pad([[1,4],[12,16],[21,25]],24,0);
  const state=controller(p,'cea',30,30,83);
  assert.equal(state.active[82],0);
  assert.equal(state.error[83],-1);
  const m=measurePistol(p,'cea',30,30,'nhe',[83,94,103],true,83);
  assert.equal(m.trace.spans[0][0],83);
  assert.deepEqual(m.trace.pairs,[[2,20,12,0,0]]);
  assert.equal(m.burst.start,91);
});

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

test('game clips preserve real Xbox thresholds, registration and all measured follow-ups',()=>{
  const p=pad([[2,12],[44,67],[96,110],[190,252]],275,1);
  const shots=[45,97,193,229];
  const state=controller(p,'xbox',120,30);
  const {trace,...summary}=measurePistol(p,'xbox',120,30,'stock',shots,true);
  assert.deepEqual(summary,measurePistol(p,'xbox',120,30,'stock',shots));
  assert.deepEqual(trace.shots,shots);
  assert.equal(trace.spans.length,2);
  assert.equal(trace.spans[0][1],64);
  assert.equal(trace.pairs[1][4],null);
  for (const [start,seed,encoded,mask] of trace.spans) {
    assert.equal(seed,state.thresholds[start]);
    assert.deepEqual([...Buffer.from(encoded,'base64')],[...state.pressure.slice(start,start+mask.length)]);
    assert.equal(mask,state.down.slice(start,start+mask.length).join(''));
  }
  for (const [i,gap,margin,fire,press] of trace.pairs) {
    const pair=releaseMargin(state,shots[i-1],shots[i]);
    assert.deepEqual([gap,margin,fire,press],[pair.gap,pair.margin,state.error[shots[i]],pair.residual]);
  }
});

test('30 Hz game clips split at missing controller samples and omit hardcore angles',()=>{
  const p=pad([[30,34],[39,43],[53,55]],73);
  p.samples[14*51+12]=0;
  const {trace}=measurePistol(p,'cea',30,30,'hardcore',[30,39,53],true);
  assert.deepEqual(trace.pairs,[[1,20,null,null,null]]);
  assert.equal(trace.spans.length,2);
  assert.equal(trace.spans[0][0],24);
  assert.equal(trace.spans[0][1],30);
  assert.equal(trace.spans[1][0],53);
});

function host(poll, hz=120) {
  const settings = Buffer.from(`[video]\r\nfiring_input_polling = ${poll}\r\n`);
  const h = Buffer.alloc(504);
  for (const [at,n] of [[0,0x314d4c46],[4,3],[8,9871],[12,hz],[64,504],[76,504],[80,settings.length]])
    h.writeUInt32LE(n,at);
  return Buffer.concat([h,settings]);
}

function firingPoll(b,hz=120) {
  return hostFiringPoll({size_bytes:b.length},(at,n)=>{
    assert.ok(at+n<=b.length);
    return b.subarray(at,at+n);
  },9871,hz);
}

test('the host selects the poll for every client while each pad retains its delivery phase',async()=>{
  for (const [server,local] of [[30,120],[120,30]]) {
    const h=host(server), client=host(local), match=Buffer.alloc(536);
    client.writeUInt32LE(64,28);
    for (const [at,n] of [[64,536],[504,0x4843544d],[512,536],[516,h.length],[520,536+h.length+client.length]])
      match.writeUInt32LE(n,at);
    const film=Buffer.concat([match,h,client]);
    const poll=await firingPoll(film);
    assert.equal(poll,server);
    assert.equal(await firingPoll(h),server);
    assert.equal(await firingPoll(client),null);
    const p=pad([[33,53],[66,88]],108,1);
    const result=measurePistol(p,'cea',120,poll,'nhe',[33,69]);
    assert.deepEqual(result.spread,server===30?{'0':1}:{'6':1});
    assert.equal(result.burst.down[47],server===30?'0':'1');
    // A bogus settings range must never reach the next client's bytes.
    film.writeUInt32LE(h.length+504,536+76);
    assert.equal(await firingPoll(film),null);
  }
});

test('a missing or incompatible host cannot supply a firing preference',async()=>{
  assert.equal(await hostFiringPoll(null,null,9871,120),null);
  assert.equal(await firingPoll(host(60)),null);
  assert.equal(await firingPoll(host(30,30)),null);
  assert.equal(await firingPoll(host(120,30),30),30);
  const b=host(120);
  b.writeUInt32LE(9848,8);
  assert.equal(await firingPoll(b),null);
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

test('four captured bursts start charging when the pistol is usable, even when pressure starts earlier',()=>{
  // Relative action edges at 120 Hz, with a 30 Hz trigger poll. Expected
  // pre-shot fractions come from the Beta 9 weapon update for these bursts.
  for (const [kind,age,edges,expected] of [
    ['grenade',117,[-17,23,31],[0,16,88]],
    ['ready',140,[-26],[0,72]],
    ['grenade',117,[-9,19,27,51,55,83,87,111],[0,18,62,106]],
    ['grenade',117,[-9,15,23,51,59,87,91,115,127,151,155],[0,26,42,86,74,118]]
  ]) {
    const start=kind==='ready'?202:201;
    const shots=expected.map((_,i)=>start+36*i);
    const p=pad(edges.flatMap((a,i)=>i%2?[]:[[start+a,start+(edges[i+1]??200)]]),430);
    const raw=controller(p,'xbox',120,30);
    assert.equal(raw.error[shots.at(-1)],120);
    const actions=raw.down.slice();
    applyInterruptions(actions,shots,[[start-age,kind==='ready'?35:38,kind]],120);
    const m=measurePistol(p,'xbox',120,30,'nhe',shots,true,1,actions);
    assert.deepEqual(m.trace.pairs.map(v=>v[3]),expected.slice(1));
    assert.equal(m.burst.down.slice(0,13),'0000000000001');
    assert.equal(m.burst.pressure[11],255);
    assert.deepEqual(m.hold,measurePistol(p,'xbox',120,30,'nhe',shots).hold);
    const [t,,pressure,bits]=m.trace.spans[0];
    assert.equal(Buffer.from(pressure,'base64')[start-1-t],255);
    assert.equal(bits.slice(start-1-t,start+1-t),'01');
  }
});

test('use recorded firing actions without losing raw pressure alignment or inventing missing samples',()=>{
  const p=pad([[32,48],[68,92]]);
  const actions=controller(p,'cea',120,30).down;
  actions.fill(1,64,68); // The action arrived one firing poll earlier.
  const m=measurePistol(p,'cea',120,30,'nhe',[32,68],true,1,actions);
  assert.deepEqual(m.trace.pairs,[[1,16,9,8,0]]);
  assert.deepEqual(m.hold,{'16':1,'24':1});
  assert.equal(measurePistol(pad([]),'cea',120,30,'nhe',[32,68],true,1,actions),null);
  assert.deepEqual(measurePistol(p,'cea',120,30,'nhe',[32,68],true,1,actions.subarray(0,60)).spread,{'0':1});
  p.samples[14*50+13]=1;
  assert.deepEqual(measurePistol(p,'cea',120,30,'nhe',[32,68],true,1,actions).spread,{});
});

function alternatingPads() {
  const p=pad([[32,48],[68,69,24],[69,82],[102,103,15]]);
  // Four port changes. The first and third occur during complete holds.
  for (let t=1; t<=p.count; t++) {
    const hid=t<36 || (t>=59 && t<74) || t>=99;
    const axes=hid ? [128,-129,385,-386] : [0,511,-512,-258];
    axes.forEach((v,i)=>p.samples.writeInt16LE(v,14*(t-1)+4+2*i));
  }
  const actions=new Uint8Array(p.count+1);
  actions.fill(1,32,48).fill(1,68,84).fill(1,104,108);
  return {p,actions};
}

test('Xbox pad changes reset the threshold while keeping holds, latches and weapon error',()=>{
  const {p,actions}=alternatingPads();
  const base=controller(p,'xbox',120,30,1,actions);
  assert.equal(base.registered[68],0);
  assert.equal(base.registered[104],0);
  for (const protocol of [9848,9871]) {
    const s=controller(p,'xbox',120,30,1,actions,protocol);
    assert.equal(s.press[36],32);
    assert.equal(s.press[68],68);
    assert.equal(s.thresholds[58],64);
    assert.equal(s.thresholds[59],0);
    assert.equal(s.pressure[104],0);
    assert.deepEqual(s.registered,actions);
    assert.deepEqual(s.error,base.error);
    const m=measurePistol(p,'xbox',120,30,'nhe',[32,68,104],true,1,actions,protocol);
    assert.deepEqual(m.trace.spans.map(([t,seed])=>[t,seed]),[[10,0],[36,0],[59,0],[74,0],[99,0]]);
    assert.deepEqual(m.burst.threshold_resets,[16,39,54,79]);
    assert.deepEqual(m.hold,{14:1,16:1});
    assert.deepEqual(m.spread,{0:2});
    assert.equal(m.trace.spans.map(v=>v[3]).join(''),actions.slice(10,136).join(''));
    assert.equal(measurePistol(p,'xbox',120,30,'nhe',[32,68,104,140],true,1,actions,protocol),null);
  }
});

test('no inferred reset from one pad, unknown encoding, missing actions or an unsupported build',()=>{
  const {p,actions}=alternatingPads();
  for (const [protocol,mask] of [[9844,actions],[9871,null],[9871,actions.slice(0,120)],
    [9871,controller(p,'xbox',120,30).registered]]) {
    assert.equal(controller(p,'xbox',120,30,1,mask,protocol).changes,null);
  }
  for (const mode of ['cea','zero']) assert.equal(controller(p,mode,120,30,1,actions,9871).changes,null);
  for (const value of [1234,32767]) {
    const q={...p,samples:Buffer.from(p.samples)};
    for (let i=4;i<12;i+=2) q.samples.writeInt16LE(value,i);
    assert.equal(controller(q,'xbox',120,30,1,actions,9871).changes,null);
  }
  for (let i=0;i<p.count;i++) p.samples.fill(0,i*14+4,i*14+12);
  assert.equal(measurePistol(p,'xbox',120,30,'nhe',[32,68,104],true,1,actions,9871),null);
});

test('melee or a queued draw can block firing, ordinary cooldown and reload retain buildup',()=>{
  const p=pad([[40,92]],120,0);
  function estimate(events) {
    const actions=controller(p,'cea',30,30).down;
    applyInterruptions(actions,[50,59],events,30);
    return measurePistol(p,'cea',30,30,'stock',[50,59],true,1,actions);
  }
  assert.deepEqual(estimate([[16,34,'melee']]).spread,{'72':1});
  assert.deepEqual(estimate([[1,38,'grenade'],[5,35,'ready']]).spread,{'72':1});
  assert.deepEqual(estimate([[8,34,'melee'],[52,35,'ready']]).spread,{'120':1});
  assert.deepEqual(estimate([]).spread,{'120':1});
});

test('ineligible games do not read films and nonstandard tags are unavailable',async()=>{
  assert.deepEqual(await auditPistol({stable:false}),[]);
  assert.equal(await standardPistol({size_bytes:100},async()=>Buffer.alloc(32)),null);
});
