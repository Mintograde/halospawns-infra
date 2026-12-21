import assert from 'node:assert/strict';
import {test} from 'node:test';
import {auditWeapons,collectProofs,ledgerObservations,linkedRocket} from '../weapons.mjs';
import {verifiedObservations} from '../weapon-playback.mjs';
import {melee,rocket,longshot,bullet} from '../weapon-map.mjs';

const death=(event_index,killer_slot,victim_slot)=>({
  event_index,killer_slot,victim_slot,kind:'kill',source_tick:40,weapon_id:null
});
const job={stable:true,teamplay:true,complete:true,roster:{0:0,1:1,2:0,3:1},recovered:[],
  deaths:[death(0,1,0),death(1,0,1)],
  weapons:[{category:'melee',tag_path:melee},{category:'weapon',tag_path:longshot}]};
const tags={damage:new Map([[1,melee],[2,'globals/falling'],[3,bullet],[4,rocket]]),
  meleeIds:new Set([1]),falls:new Map([[2,'globals/falling']]),launchers:new Map([[90,[91]]])};
const shots=[
  {host_tick:50,victim:0,attacker:0,unit:-101,object:65,damage_tag:4,flags:1,index:0},
  {host_tick:50,victim:1,attacker:255,unit:-102,object:-101,damage_tag:1,flags:1,index:1}
];
const decisions=shots.map((s,i)=>({...s,flags:0,owner:s.attacker,credited:1-i}));
const obs=ledgerObservations(job,10,shots,decisions);
async function proofs(second,options={},overrides={},source='ledger') {
  const result=await collectProofs({...job,...options},[obs[0],{...obs[1],...second}],
    {...tags,...overrides},source);
  return result.proofs;
}

test('a stable, ordered and unambiguous lethal ledger is required',()=>{
  assert.equal(ledgerObservations({...job,stable:false},10,shots,decisions),null);
  assert.equal(ledgerObservations(job,11,shots,decisions),null);
  assert.equal(ledgerObservations(job,10,shots,decisions.slice(1)),null);
  assert.equal(ledgerObservations(job,10,shots,[decisions[0],{...decisions[1],owner:0}]),null);
  assert.equal(ledgerObservations(job,10,[...shots,shots[1]],decisions).length,1);
  assert.equal(ledgerObservations(job,10,shots,[...decisions].reverse()),null);
});

test('same-tick melee needs a unique full attacking body from a prior death',async()=>{
  const [self,blow]=await proofs({});
  assert.equal(self.owner_slot,self.victim_slot);
  assert.equal(blow.prior_body,(-101)>>>0);
  assert.equal(blow.prior_death_event_index,0);
  for(const conflict of [{object:-101+65536},{object:-102},{unit:-101},{index:0},{host_tick:49}]) {
    assert.equal((await proofs(conflict)).length,1);
  }
  assert.equal((await proofs({}, {}, {meleeIds:new Set()})).length,1);
  assert.equal((await proofs({swing:42},{},{},'replay')).length,1);
  assert.equal((await proofs({swing:-101},{},{},'replay')).length,2);
});

test('separate the credited player from a posthumous teammate and enemy fire',async()=>{
  const earlier={...obs[0],death:death(0,1,2)};
  const result=await collectProofs(job,[earlier,obs[1]],tags,'ledger');
  assert.equal(result.proofs.at(-1).prior_death_event_index,0);
  const sniper={recovered:[1]};
  assert.equal((await proofs({owner:3,damage_tag:3},sniper)).length,2);
  for (const owner of [0,2,17,null]) assert.equal((await proofs({owner,damage_tag:3},sniper)).length,1);
  assert.equal((await proofs({owner:3,damage_tag:3},{teamplay:false})).length,1);
  assert.equal((await proofs({owner:3,damage_tag:4},sniper)).length,1);
  assert.equal((await proofs({damage_tag:2})).length,2);
  assert.equal((await proofs({damage_tag:2},{},{falls:new Map()})).length,1);
  assert.equal((await proofs({death:{...job.deaths[1],weapon_id:'p'}})).length,1);
});

test('ambiguous rocket evidence cannot establish the Longshot launcher',()=>{
  const source={ledger:{tables:[{name:'verdicts',bytes:Buffer.alloc(0),count:0}]},accounts:[]};
  assert.equal(linkedRocket({host_tick:1,owner:0,unit:40},source,[],tags),null);
});

test('verified playback needs clean hashes, clock, ordered deaths and control pushes',()=>{
  const log='[film] played 70 ticks of "input.h1film"\n'+
    '[film] self-check: 0 seed mismatches, 0 of 2 hash samples differed, 6 control pushes\n'+
    '[weapon] 50 0 1 0 -101 1 0 65 4 -1\n[weapon] 50 0 0 1 -102 1 -1 -101 1 -101\n'+
    '[film] VERDICT: clean\n';
  const check=s=>verifiedObservations(s,job.deaths,10,70,2);
  assert.equal(check(log)[1].object,-101);
  for (const bad of [log+'DESYNC',log.replace('0 of','1 of'),log.replace('70 ticks','69 ticks'),
    log.replace('6 control','0 control'),log.replace('50 0 0','51 0 0'),log.replace('2 hash','1 hash'),
    log+'network changes put back: 4, 1 refused\n']) assert.equal(check(bad),null);
});

test('no source reads on incomplete or already attributed streams',async()=>{
  const read=()=>assert.fail('unexpected source read');
  for (const j of [{...job,complete:false},{...job,deaths:[{...death(0,1,0),weapon_id:'p'}]}]) {
    assert.deepEqual(await auditWeapons(j,read,readMap,()=>300000),{proofs:[]});
  }
  function readMap(){assert.fail('unexpected map read');}
});
