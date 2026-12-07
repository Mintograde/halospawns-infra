// Derive an additive Beta 9 match and world contract. Earlier fingerprints stay addressable.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const roots = process.argv.slice(2);
assert.ok(roots.length, 'Pass contract directories');
const read = async (root, name) => JSON.parse(await readFile(join(root, name), 'utf8'));
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const hash = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const ticks = 540000;
const input = roots[0];
const documents = new Map();
const format = 'halospawns.h1MatchReplay.v12';

async function profile(prior, revision) {
  const projection = await read(input, `frontend-default.v${prior}.projection.json`);
  projection.profile_revision = projection.generated_fields.artifact.profile_revision = revision;
  projection.limits.ticks = projection.limits.sparse_tick_values = ticks;
  if (projection.match_views) {
    projection.match_views.encoding = format;
    projection.match_views.world_profile_revision = 19;
  }
  const pin = hash(projection);
  const schema = await read(input, `halospawns.viewerReplay.v1.frontend-default.v${prior}.schema.json`);
  schema.$id = schema.$id.replace(`v${prior}.schema`, `v${revision}.schema`);
  schema.title = `Beta 9 replay ${revision === 19 ? 'world' : 'match'} up to 540,000 source ticks`;
  schema.$defs.artifact.properties.profile_revision.const = revision;
  schema.$defs.artifact.properties.projection_sha256.const = pin;
  schema.$defs.artifact.properties.tick_count.maximum = schema.properties.ticks.maxItems = ticks;
  schema.$defs.sparse_tick_map.maxProperties = schema.$defs.position_tick_map.maxProperties = ticks;
  documents.set(`frontend-default.v${revision}.projection.json`,projection);
  documents.set(schema.$id.split('/').at(-1),schema);
  return pin;
}
const worldPin = await profile(17,19), matchPin = await profile(16,18);
const world = await read(input,'halospawns.viewerReplayDelta.v2.frontend-default.v17.manifest.schema.json');
world.title = 'Beta 9 long replay world manifest';
function sourceContract(doc, revision, pin) {
  const p = doc.$defs.sourceContract.properties;
  p.profile_revision.const = revision;
  p.projection_sha256.const = pin;
  p.tick_count.maximum = ticks;
}
sourceContract(world,19,worldPin);
world.properties.tickCount.maximum = ticks;
const chunkCount = Math.ceil(ticks / world.properties.keyframeInterval.const);
world.properties.chunks.maxItems = chunkCount;
world.$defs.chunk.properties.index.maximum = chunkCount - 1;
world.$defs.chunk.properties.firstTick.maximum = ticks - 1;
const worldName = 'halospawns.viewerReplayDelta.v2.frontend-default.v19.manifest.schema.json';
documents.set(worldName,world);

const manifest = await read(input,'halospawns.h1MatchReplay.v11.manifest.schema.json');
manifest.$id = manifest.properties.schema.const = format;
sourceContract(manifest,18,matchPin);
const track = manifest.properties.tracks.items.properties;
track.viewer_revision.const = 19;
track.frame_count.maximum = ticks;
track.first_update.maximum = 0x7fffffff - ticks;
track.verification.properties.played_ticks.maximum = ticks;
track.verification.properties.control_pushes.maximum = 16*ticks;
track.clocks.maxItems = track.clocks.items.properties.frame.maximum = ticks;
for (const failure of track.failure.oneOf.map(form => form.properties)) {
  if (failure.played_ticks) failure.played_ticks.maximum = ticks;
  if (failure.seed_mismatches) failure.seed_mismatches.maximum = ticks;
  if (failure.control_pushes) failure.control_pushes.maximum = 16*ticks;
}
const encoding = await read(input,'h1-match-replay.v11.encoding.json');
encoding.worlds.profile_revision = 19;
encoding.format = format;
encoding.container.magic_ascii = 'H1MV0012';
encoding.container.version = 12;
encoding.limits.frames_per_track = ticks;
const manifestName = format + '.manifest.schema.json', encodingName = 'h1-match-replay.v12.encoding.json';
documents.set(manifestName,manifest);
documents.set(encodingName,encoding);
const manifestPin = hash(manifest), worldManifestPin = hash(world), encodingPin = hash(encoding);
for (const root of roots) {
  const save = (name, object) => writeFile(join(root,name),JSON.stringify(object,null,2)+'\n');
  for (const [name, doc] of documents) await save(name,doc);
  const registry = await read(root,'supported-contracts.json');
  const contracts = registry.supported_contracts.filter(c => ![18,19].includes(c.profile_revision));
  const encodings = registry.supported_encodings.filter(e => e.format !== format && e.manifest_schema_file !== worldName);
  for (const [prior,revision,projectionPin,schemaPin,schemaFile] of [
    [16,18,matchPin,manifestPin,manifestName], [17,19,worldPin,worldManifestPin,worldName],
  ]) {
    const original = contracts.find(c => c.profile_revision === prior);
    const codec = encodings.find(e => e.manifest_schema_sha256 === original.manifest_schema_sha256);
    contracts.push({...original,profile_revision:revision,projection_sha256:projectionPin,
      projection_file:`frontend-default.v${revision}.projection.json`,schema_file:`halospawns.viewerReplay.v1.frontend-default.v${revision}.schema.json`,manifest_schema_sha256:schemaPin});
    encodings.push({...codec,manifest_schema_file:schemaFile,manifest_schema_sha256:schemaPin,
      ...(revision === 18 ? {format,container_version:12,encoding_file:encodingName,encoding_sha256:encodingPin} : {})});
  }
  await save('supported-contracts.json',{...registry,supported_contracts:contracts,supported_encodings:encodings});
}
console.log(JSON.stringify({matchPin,manifestPin,encodingPin,worldPin,worldManifestPin}));
