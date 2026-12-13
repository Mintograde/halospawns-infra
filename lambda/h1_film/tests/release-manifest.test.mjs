import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createReleaseManifest} from '../tools/release-manifest.mjs';

const registry=JSON.parse(readFileSync(new URL('../profiles/registry.json',import.meta.url)));
const throughBeta8 = registry.profiles.filter(p => p.port !== 'beta9');
const profile='h1-performance-beta5-p9818-wasm-v1';
const manifest=r=>createReleaseManifest(r,'20261101-r1','sha256:'+'a'.repeat(64));

test('compact world recipes retain the exact previous simulator, viewer and analytics',()=>{
  const release=manifest(registry);
  for(const {id,port} of throughBeta8) {
    const revisions={beta6:[50,52],beta7:[50,52],beta8:[51,52]};
    const [previous,next]=revisions[port]??[44,45];
    const exporter=revision=>registry.exporters.find(e=>e.engine_profile===id&&e.revision===revision);
    assert.deepEqual(exporter(next),{...exporter(previous),revision:next});
    const recipe=release.recipes[id].find(r=>r.exporter_revision===previous);
    assert.deepEqual(release.recipes[id].find(r=>r.exporter_revision===next),{...recipe,exporter_revision:next});
  }
  assert.ok(release.client_view_recipes[profile].some(r=>r.exporter_revision===41));
});

test('living-unit camera recipes change only the exporter binary for every host and separate client',()=>{
  const release=manifest(registry);
  for(const {id,port} of throughBeta8) {
    const match=['beta6','beta7','beta8'].includes(port);
    const [prior,next]=match?[52,53]:[45,46];
    const binary=revision=>registry.exporters.find(e=>e.engine_profile===id&&e.revision===revision);
    const recipe=release.recipes[id].find(r=>r.exporter_revision===prior);
    assert.deepEqual(release.recipes[id].find(r=>r.exporter_revision===next),{...recipe,exporter_revision:next});
    assert.notEqual(binary(next).wasm_sha256,binary(prior).wasm_sha256);
    assert.deepEqual(binary(next),{...binary(prior),revision:next,wasm_sha256:binary(next).wasm_sha256});
  }
  const clients=release.client_view_recipes[profile];
  assert.deepEqual(clients.at(-1),{...clients.find(r=>r.exporter_revision===41),exporter_revision:47});
  const beta5=registry.exporters.filter(e=>e.engine_profile===profile);
  assert.deepEqual(beta5.find(e=>e.revision===47),{...beta5.find(e=>e.revision===46),revision:47});
});

test('every damage-aware sniper recipe retains the preceding discharge and impact recipes',()=>{
  for (const p of throughBeta8) {
    const revisions=registry.processing.recipes[p.id].map(r=>r.exporter_revision);
    const extended = ['beta6','beta7','beta8'].includes(p.port);
    assert.deepEqual(revisions.filter(r=>r>=42&&r<=(extended?46:45)),extended ? [42,43,44,45,46] : [42,43,44,45]);
  }
  for (const requirement of ['sniper','sniper_evidence','sniper_damage','sniper_zoom_reset','verified_pov_recovery']) {
    const r=structuredClone(registry);
    delete r.processing.requirements[requirement];
    assert.throws(()=>manifest(r));
  }
});

test('camo recipes retain prior analytics and viewer formats across all families and clients',()=>{
  const value=manifest(registry);
  for(const p of throughBeta8.filter(p=>p.port!=='beta8')) {
    const recipes=value.recipes[p.id],current=recipes.find(r=>r.exporter_revision===30);
    assert.deepEqual(current,{...recipes[recipes.indexOf(current)-1],exporter_revision:30});
    assert.deepEqual(recipes.find(r=>r.exporter_revision===32),{...current,exporter_revision:32});
  }
  const clients=value.client_view_recipes[profile];
  assert.deepEqual(clients.find(r=>r.exporter_revision===31),{...clients[0],exporter_revision:31});
  for(const wrong of [undefined,'unknown']) {
    const r=structuredClone(registry);
    r.processing.requirements.player_camo_amount=wrong;
    assert.throws(()=>manifest(r));
  }
  const r=structuredClone(registry);
  r.processing.recipes[profile].find(r=>r.exporter_revision===30).analytics_revision=4;
  assert.throws(()=>manifest(r),'camo must not weaken existing melee requirements');
});

test('melee defaults retain old recipes and require the new reader',()=>{
  const r=structuredClone(registry);
  const next=r.exporters.filter(e=>e.revision===29);
  assert.equal(next.length,3);
  for(const exporter of next) {
    assert.ok(r.processing.recipes[exporter.engine_profile].some(recipe=>recipe.exporter_revision===32));
    assert.ok(r.processing.recipes[exporter.engine_profile].some(recipe=>recipe.exporter_revision===28));
    assert.equal(r.processing.recipes[exporter.engine_profile].find(recipe=>recipe.exporter_revision===29).analytics_revision,5);
  }
  manifest(r);
  delete r.processing.requirements.melee_metrics;
  assert.throws(()=>manifest(r));
});

test('client release keeps authoritative defaults and registers its separate recipe',()=>{
  const value=manifest(registry);
  assert.equal(value.defaults[profile].exporter_revision,60);
  assert.equal(value.client_view_recipes[profile][0].exporter_revision,13);
  for(const mutate of [
    r=>r.processing.recipes[profile].push(r.processing.client_view_recipes[profile][0]),
    r=>delete r.processing.requirements.client_view,
    r=>r.processing.client_view_recipes[profile][0].analytics_revision=4,
    r=>r.processing.client_view_recipes[profile][0].viewer_revision=4,
    r=>r.exporters=r.exporters.filter(e=>e.revision!==13),
  ]) {const r=structuredClone(registry);mutate(r);assert.throws(()=>manifest(r));}
});

test('historical manifests do not acquire a client recipe field',()=>{
  const old=structuredClone(registry);
  delete old.processing.client_view_recipes;
  delete old.processing.requirements.client_view;
  assert.equal(Object.hasOwn(manifest(old),'client_view_recipes'),false);
});

test('compatible client default retains the older Beta 6 recipes and exact simulation binaries',()=>{
  const id='h1-performance-beta6-p9839-wasm-v1',value=manifest(registry);
  assert.deepEqual(value.defaults[id],{exporter_revision:60,analytics_revision:5,viewer_revision:15,max_players:16});
  assert.deepEqual(value.recipes[id].map(r=>[r.exporter_revision,r.viewer_revision]),[[14,6],[15,6],[16,7],[17,8],[18,9],[19,9],[20,9],[21,9],[22,10],[23,10],[24,10],[26,10],[27,10],[28,10],[29,10],[30,10],[32,10],[34,10],[36,10],[37,10],[38,10],[39,10],[40,14],[42,14],[43,14],[44,14],[45,14],[46,14],[50,15],[52,15],[53,15],[55,15],[60,15]]);
  const old=registry.exporters.find(e=>e.engine_profile===id&&e.revision===16);
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===17),{...old,revision:17});
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===18),{...old,revision:18});
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===21),
    {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===20),revision:21});
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===22),
    {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===21),revision:22});
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===23),
    {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===22),revision:23});
  for(const source of [id,profile])assert.deepEqual(registry.exporters.find(e=>e.engine_profile===source&&e.revision===24),
    {...registry.exporters.find(e=>e.engine_profile===source&&e.revision===21),revision:24});
  const bad=structuredClone(registry);delete bad.processing.requirements.compact_match_replay;
  assert.throws(()=>manifest(bad));
  const missing=structuredClone(registry);delete missing.processing.requirements.client_roster_mismatch;
  assert.throws(()=>manifest(missing));
  const unsupported=structuredClone(registry);delete unsupported.processing.requirements.unsupported_client_build;
  assert.throws(()=>manifest(unsupported));
});

test('bot-aware host recipes retain exact binaries and require their reader',()=>{
  for(const [id,revision] of [['h1-performance-beta6-p9839-wasm-v1',24],['h1-performance-beta7-p9844-wasm-v1',25]]) {
    assert.ok(manifest(registry).recipes[id].some(r=>r.exporter_revision===26));
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===26),
      {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===revision),revision:26});
  }
  const bad=structuredClone(registry);delete bad.processing.requirements.network_host_bots;
  assert.throws(()=>manifest(bad));
});

test('missing client match IDs use new recipes with exact binaries and unchanged viewer contracts',()=>{
  for(const [id,viewer] of [['h1-performance-beta6-p9839-wasm-v1',10],['h1-performance-beta7-p9844-wasm-v1',11]]) {
    assert.ok(manifest(registry).recipes[id].some(r=>JSON.stringify(r)===JSON.stringify(
      {exporter_revision:27,analytics_revision:5,viewer_revision:viewer,max_players:16})));
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===27),
      {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===26),revision:27});
    assert.ok(manifest(registry).recipes[id].some(r=>r.exporter_revision===26));
  }
});

test('native pistol counters cover every engine without changing prior recipes or viewer formats',()=>{
  const value=manifest(registry);
  for(const p of throughBeta8.filter(p=>p.port!=='beta8')) {
    const recipes=value.recipes[p.id];
    const current=recipes.find(recipe=>recipe.exporter_revision===28);
    const previous=recipes[recipes.indexOf(current)-1];
    assert.deepEqual(current,{...previous,exporter_revision:28});
    assert.ok(registry.exporters.some(e=>e.engine_profile===p.id&&e.revision===28));
  }
  const missing=structuredClone(registry);delete missing.processing.requirements.pistol_accuracy;
  assert.throws(()=>manifest(missing));
  const wrong=structuredClone(registry);wrong.processing.requirements.pistol_accuracy='unknown';
  assert.throws(()=>manifest(wrong));
});

test('gameplay recipes require both shot evidence exporters and a compatible metric reader',()=>{
  for(const mutate of [
    r=>delete r.processing.requirements.gameplay_metrics,
    r=>delete r.processing.requirements.gameplay_estimates,
    r=>delete r.processing.requirements.three_shot_headshot,
    r=>r.processing.defaults[profile].exporter_revision=12,
    r=>r.processing.recipes['h1-performance-beta4-p9803-wasm-v1'].at(-1).analytics_revision=5,
  ]) {const r=structuredClone(registry);mutate(r);assert.throws(()=>manifest(r));}
});

test('spawn event recipes require a compatible reader and retain the prior host and client contracts',()=>{
  assert.equal(registry.exporters.filter(e=>e.revision===32).length,6);
  for(const wrong of [undefined,'unknown']) {
    const r=structuredClone(registry);r.processing.requirements.spawn_metrics=wrong;
    assert.throws(()=>manifest(r));
  }
  for(const p of throughBeta8.filter(p=>p.port!=='beta8')) {
    const old=registry.processing.recipes[p.id].find(r=>r.exporter_revision===30);
    assert.deepEqual(registry.processing.recipes[p.id].find(r=>r.exporter_revision===32),{...old,exporter_revision:32});
  }
  assert.equal(registry.processing.client_view_recipes[profile].at(-1).exporter_revision,47);
});

test('large matches use a new Beta 7 recipe with unchanged binaries and a required reader',()=>{
  const id='h1-performance-beta7-p9844-wasm-v1',value=manifest(registry);
  assert.ok(value.recipes[id].some(r=>r.exporter_revision===33&&r.analytics_revision===5&&r.viewer_revision===12&&r.max_players===16));
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===33),
    {...registry.exporters.find(e=>e.engine_profile===id&&e.revision===32),revision:33});
  assert.ok(value.recipes[id].some(r=>r.exporter_revision===32&&r.viewer_revision===11));
  for(const p of throughBeta8.filter(p=>p.id!==id&&p.port!=='beta8'))assert.ok(value.recipes[p.id].some(r=>r.exporter_revision===32));
  for(const mutate of [
    r=>delete r.processing.requirements.large_match_replay,
    r=>r.processing.requirements.large_match_replay='unknown',
    r=>r.processing.recipes[id].at(-1).viewer_revision=11,
    r=>r.processing.recipes[id].find(r=>r.exporter_revision===32).viewer_revision=12,
  ]) {const bad=structuredClone(registry);mutate(bad);assert.throws(()=>manifest(bad));}
});

test('neutral baseline definition adds recipes without changing retained engine binaries',()=>{
  const value=manifest(registry);
  for(const p of throughBeta8.filter(p=>p.port!=='beta8')) {
    const prior=p.port==='beta7'?33:32;
    const neutral=value.recipes[p.id].find(r=>r.exporter_revision===34);
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===34),
      {...registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===prior),revision:34});
    const recipe=value.recipes[p.id].find(r=>r.exporter_revision===prior);
    assert.deepEqual(neutral,{...recipe,exporter_revision:34});
  }
  for(const wrong of [undefined,'unknown']) {
    const r=structuredClone(registry);r.processing.requirements.spawn_neutral_baseline=wrong;
    assert.throws(()=>manifest(r));
  }
  assert.equal(registry.processing.client_view_recipes[profile].at(-1).exporter_revision,47);
});

test('Beta 8 binds the exact new source, protocol, recipe and reader without altering old defaults',()=>{
  const id='h1-performance-beta8-p9848-wasm-v1',value=manifest(registry);
  const p=registry.profiles.find(p=>p.id===id);
  assert.equal(p.source.git_commit,'3194e680896cead7326c2a3fcb9e35e85de1d7cc');
  assert.equal(p.protocol_revision,9848);
  assert.deepEqual(value.defaults[id],{exporter_revision:65,analytics_revision:5,viewer_revision:15,max_players:16});
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id && e.revision===54),
    {...registry.exporters.find(e=>e.engine_profile===id && e.revision===53),revision:54});
  const prior=registry.exporters.find(e=>e.engine_profile===id&&e.revision===50);
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===51),{...prior,revision:51});
  const old=registry.exporters.find(e=>e.engine_profile===id&&e.revision===46);
  assert.deepEqual(registry.exporters.find(e=>e.engine_profile===id&&e.revision===47),{...old,revision:47});
  const camo=registry.exporters.find(e=>e.engine_profile===id&&e.revision===48);
  assert.notEqual(camo.wasm_sha256,old.wasm_sha256);
  assert.deepEqual(value.recipes[id],[
    ...[35,36,37,38,39].map(exporter_revision=>({...value.defaults[id],exporter_revision,viewer_revision:13})),
    ...[40,42,43,44,45,46,47,48,49].map(exporter_revision=>({...value.defaults[id],exporter_revision,viewer_revision:14})),
    {...value.defaults[id],exporter_revision:50},
    {...value.defaults[id],exporter_revision:51},
    {...value.defaults[id],exporter_revision:52},
    {...value.defaults[id],exporter_revision:53},
    {...value.defaults[id],exporter_revision:54},
    {...value.defaults[id],exporter_revision:55},
    {...value.defaults[id],exporter_revision:60},
    value.defaults[id]
  ]);
  for(const mutate of [
    r=>delete r.processing.requirements.beta8,
    r=>r.processing.requirements.beta8='unknown',
    r=>r.processing.recipes[id][0].viewer_revision=12,
    r=>r.processing.recipes[id][0].exporter_revision=34,
  ]) {const bad=structuredClone(registry);mutate(bad);assert.throws(()=>manifest(bad));}
});

test('remote melee defaults require their reader and retain all previous recipes',()=>{
  const value=manifest(registry);
  for(const p of registry.profiles.filter(p=>['beta5','beta6','beta7','beta8'].includes(p.port))) {
    assert.equal(value.defaults[p.id].exporter_revision,['beta7','beta8'].includes(p.port)?65:60);
    assert.ok(value.recipes[p.id].some(r=>r.exporter_revision===(p.port==='beta5'?46:55)));
    assert.ok(value.recipes[p.id].some(r=>r.exporter_revision===(p.port==='beta8'?35:34)));
  }
  const bad=structuredClone(registry);delete bad.processing.requirements.remote_melee_timing;
  assert.throws(()=>manifest(bad));
});

test('finisher coverage reuses exact exporter-36 binaries and retains its recipe',()=>{
  for(const p of registry.profiles.filter(p=>['beta5','beta6','beta7','beta8'].includes(p.port))) {
    const old=registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===36);
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===37),{...old,revision:37});
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===38),{...old,revision:38});
    assert.ok(registry.processing.recipes[p.id].some(r=>r.exporter_revision===36));
    assert.ok(registry.processing.recipes[p.id].some(r=>r.exporter_revision===37));
  }
});

test('client melee proof has its own reader and preserves every prior binary and recipe',()=>{
  for(const p of registry.profiles.filter(p=>['beta5','beta6','beta7','beta8'].includes(p.port))) {
    const old=registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===38);
    assert.deepEqual(registry.exporters.find(e=>e.engine_profile===p.id&&e.revision===39),{...old,revision:39});
    assert.ok(registry.processing.recipes[p.id].some(r=>r.exporter_revision===38));
  }
  for(const requirement of [undefined,'unknown']) {
    const bad=structuredClone(registry);bad.processing.requirements.client_melee_timing=requirement;
    assert.throws(()=>manifest(bad));
  }
});

test('Beta 9 accepts recorded 30/120 Hz with its source-bound viewer and exporter', () => {
  const release = manifest(registry);
  const id = 'h1-performance-beta9-p9871-wasm-v1';
  assert.deepEqual(release.defaults[id], {exporter_revision:66, analytics_revision:5, viewer_revision:20, max_players:16});
  assert.deepEqual(release.recipes[id], [56,57,58,59,61,62,63,64,66].map(exporter_revision => ({...release.defaults[id], exporter_revision, viewer_revision:exporter_revision>=63?20:exporter_revision===62?18:16})));
  const binary = rev => registry.exporters.find(e => e.engine_profile === id && e.revision === rev);
  assert.notEqual(binary(59).wasm_sha256, binary(58).wasm_sha256);
  assert.deepEqual(binary(64), {...binary(63), revision:64});
  assert.deepEqual(binary(63), {...binary(62), revision:63});
  assert.deepEqual(binary(62), {...binary(61), revision:62});
  assert.deepEqual(binary(61), {...binary(59), revision:61});
  const missing=structuredClone(registry);
  delete missing.processing.requirements.native_kill_awards;
  assert.throws(()=>manifest(missing));
  assert.equal(release.requirements.beta9, 'halospawns.h1Beta9.v1');
  assert.equal(registry.profiles.find(p => p.id === id).protocol_revision, 9871);
});

test('older stuck grenade recipes require their reader and keep the prior host and client binaries', () => {
  const value = manifest(registry);
  for (const p of throughBeta8) {
    const recipes = value.recipes[p.id];
    const index = recipes.findIndex(r => r.exporter_revision === 60);
    assert.ok(index > 0);
    assert.deepEqual(recipes[index], {...recipes[index-1], exporter_revision:60});
    const binary = revision => registry.exporters.find(e => e.engine_profile === p.id && e.revision === revision);
    assert.notEqual(binary(60).wasm_sha256, binary(recipes[index-1].exporter_revision).wasm_sha256);
  }
  const bad = structuredClone(registry);
  delete bad.processing.requirements.reconstructed_sticks;
  assert.throws(() => manifest(bad));
});
