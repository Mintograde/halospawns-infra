import assert from 'node:assert/strict';
import {test} from 'node:test';
import {measureShooter,auditSniper} from '../sniper-accuracy.mjs';

const roster=new Map([[0,0],[1,1],[2,1],[3,0]]);
const fire=(index,tick)=>({index,owner:0,weapon_tag:80,client_tick:tick,view_host_tick:tick,pellet:0,flags:0});
const report=(i,round,tick,object)=>({index:i,owner:0,damage_tag:81,client_tick:tick,sent_client_tick:tick+1,
  flags:9,sequence:i,epoch:1,pull_low16:round,object,epicenter:[i,0,0]});
const verdict=(s,result,tick)=>({...s,index:s.index,machine_slot:2,flags:1,verdict:result,host_tick:tick,impact:s.epicenter});
const damage=(v,victim)=>({host_tick:v.host_tick,attacker:0,damage_tag:81,flags:0,victim,unit:v.object,shield:5,body:0});
const measure=(pulls,shots,verdicts,d)=>measureShooter({owner:0,machine:2,pulls,shots},verdicts,d,80,81,0,150,roster,true);

test('retains misses and refusals and counts one round that damages two opponents, even after shooter death',()=>{
  const pulls=[fire(0,20),fire(1,50),fire(2,83),fire(3,120)];
  const shots=[report(0,1,55,101),report(1,2,84,102),report(2,2,86,103),report(3,3,122,104)];
  const vs=shots.map((s,i)=>verdict(s,i===0?3:0,s.client_tick+5));
  const d=[damage(vs[1],1),damage(vs[2],2),damage(vs[3],3)];
  assert.deepEqual(measure(pulls,shots,vs,d),{shots_fired:4,shots_hit:1});
  assert.deepEqual(measure(pulls,[],[],[]),{shots_fired:4,shots_hit:0});
  assert.deepEqual(measure([],[],[],[]),{shots_fired:0,shots_hit:0});
  assert.equal(measure(pulls,shots,[...vs,{...vs[1],index:4}],d),null);
  assert.equal(measure(pulls,shots,vs,[...d,{...d[0],host_tick:7}]),null);
  assert.equal(measure(pulls,shots,vs,[...d,{...d[0]}]),null);
  assert.equal(measure(null,shots,vs,d),null);
  assert.equal(measure(pulls,shots,null,d),null);
});

test('missing shooter account and partial host zero cannot create a measured player-game',async()=>{
  const job={stable:true,cov:{recording_complete:true,full_match_observed:true},roster:[{slot:0,team:0}],
    tracks:[],combat_rifle:[{slot_index:0,shots_fired:7,shots_hit:0}],shot_cov:{status:'partial'}};
  const unused=()=>assert.fail('Unexpected source read');
  assert.deepEqual(await auditSniper(job,unused,unused),{pairs:{}});
  assert.deepEqual(await auditSniper({...job,shot_cov:{status:'complete'}},unused,unused),
    {pairs:{0:{shots_fired:7,shots_hit:0}}});
});
