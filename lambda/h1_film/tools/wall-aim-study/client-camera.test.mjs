import assert from 'node:assert/strict';
import test from 'node:test';
import {centerError, inspectCamera, recordedCues} from './client-camera.mjs';

function tables() {
  const count = 6, stride = 28;
  const aim = Buffer.alloc(count*stride), seen = Buffer.alloc(count*stride);
  for (let i=0; i<count; ++i) {
    const at = i*stride;
    for (const bytes of [aim, seen]) {
      bytes.writeInt32LE(200+i,at);       // client simulation tick
      bytes.writeInt32LE(61+3*i,at+4);   // host view, interior of [60,78)
    }
    aim.writeFloatLE(0.2,at+16);
    aim[at+27] = 1;
    seen.writeFloatLE(5,at+8);
    seen[at+22] = 1;
    seen[at+23] = 4;
    seen[at+26] = 40;  // 0.20 WU between the sphere centers
    seen[at+27] = 20;  // 0.10 WU radius
  }
  return [ {name:'aim',bytes:aim,count,stride}, {name:'seen',bytes:seen,count,stride} ];
}
const clip = {start_tick:60,end_tick:78,slot:0,opponent_slot:1};

test('original aim and presented biped use the same client tick and both host clocks',() => {
  const t = tables();
  const [check] = inspectCamera(t,[clip],30);
  assert.equal(check.camera_status,'covered');
  assert.equal(check.camera_bins,6);
  assert(check.camera_median_center_deg < 0.001);
  t[0].bytes.writeInt32LE(59,4);      // camera outside interval
  t[1].bytes.writeInt32LE(78,28+4);   // target state outside interval
  t[1].bytes.writeInt32LE(999,56);     // different render tick
  t[1].bytes[84+23] = 1;              // only a fallback clock
  const sparse = inspectCamera(t,[clip],30)[0];
  assert.equal(sparse.camera_status,'sparse');
  assert.equal(sparse.camera_samples,2);
  t[0].capped = true;
  assert.equal(inspectCamera(t,[clip],30)[0].camera_median_center_deg,undefined);
});

test('capsule midpoint handles the centered flag and the camera pitch',() => {
  const seen = {center:[1,0,0],height:2,radius:0.2,flags:8};
  const aim = {eye:[0,0,0],pitch:Math.PI/4,yaw:0};
  assert(centerError(aim,seen)<0.00001);
  assert(centerError({...aim,pitch:0},seen)>44.9);
});

test('cue counts require a bound participant, a usable clock and the preceding window', () => {
  const pulls=Buffer.alloc(4*48), hits=Buffer.alloc(2*44);
  [30,30,90,40].forEach((t,i)=>{pulls.writeInt32LE(t,48*i+4);pulls[48*i+42]=i===3?3:1;});
  [35,36].forEach((t,i)=>{hits.writeInt32LE(t,44*i+4);hits[44*i+8]=0;hits[44*i+9]=i===0?1:3;});
  const target={tables:[{name:'pulls',bytes:pulls,count:4,stride:48}]};
  const observer={tables:[{name:'hits',bytes:hits,count:2,stride:44}]};
  const result=recordedCues(target,observer,{start_tick:90,slot:0,opponent_slot:1},30);
  assert.equal(result.target_release_ticks_3s,1);assert.equal(result.observer_hit_by_target_ticks_3s,1);
  target.tables[0].capped=true;
  assert.deepEqual(recordedCues(target,null,{start_tick:90,slot:0,opponent_slot:1},30),
    {target_release_ticks_3s:null,observer_hit_by_target_ticks_3s:null});
});
