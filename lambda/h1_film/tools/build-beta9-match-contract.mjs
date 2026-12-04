// Generate the source-bound Beta 9 reader, preserving all previous contract fingerprints.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const roots=process.argv.slice(2);assert.ok(roots.length,'Pass contract directories');
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const hash=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
const read=async name=>JSON.parse(await readFile(join(roots[0],name),'utf8'));
const world=await read('frontend-default.v5.projection.json');
world.profile_revision=world.generated_fields.artifact.profile_revision=17;
world.limits.local_players=8;
const worldHash=hash(world);
function setSchemaRevision(document, revision, projectionHash) {
  const properties=document.$defs.artifact.properties;
  properties.profile_revision.const=revision;
  properties.projection_sha256.const=projectionHash;
  document.$defs.local_player_index.maximum=7;
}
const worldSchema=await read('halospawns.viewerReplay.v1.frontend-default.v5.schema.json');
worldSchema.$id=worldSchema.$id.replace(/v\d+\.schema/, 'v17.schema');
worldSchema.title='Beta 9 replay world with up to eight local players';
setSchemaRevision(worldSchema,17,worldHash);
const worldManifest=await read('halospawns.viewerReplayDelta.v2.frontend-default.v5.manifest.schema.json');
worldManifest.$defs.sourceContract.properties.profile_revision.const=17;
worldManifest.$defs.sourceContract.properties.projection_sha256.const=worldHash;
const worldManifestHash=hash(worldManifest);
const projection=await read('frontend-default.v15.projection.json');
projection.profile_revision=16;
projection.generated_fields.artifact.profile_revision=16;
projection.match_views.world_profile_revision=17;
projection.limits.local_players=8;
projection.match_views.encoding='halospawns.h1MatchReplay.v11';
const projectionHash=hash(projection);
const schema=await read('halospawns.viewerReplay.v1.frontend-default.v15.schema.json');
schema.$id=schema.$id.replace('v15.schema','v16.schema');
schema.title=schema.title.replace('Revision 15','Revision 16');
setSchemaRevision(schema,16,projectionHash);
const manifest=await read('halospawns.h1MatchReplay.v10.manifest.schema.json');
manifest.$id=manifest.properties.schema.const='halospawns.h1MatchReplay.v11';
manifest.$defs.sourceContract.properties.profile_revision.const=16;
manifest.$defs.sourceContract.properties.projection_sha256.const=projectionHash;
manifest.properties.engine_profile={const:'h1-performance-beta9-p9871-wasm-v1'};
manifest.properties.tracks.items.properties.viewer_revision.const=17;
const unsupported=manifest.properties.tracks.items.properties.failure.oneOf.find(
  variant=>variant.properties.reason.const==='unsupported_build');
unsupported.properties.protocol_revision={const:9871};
const encoding=await read('h1-match-replay.v10.encoding.json');
encoding.worlds.profile_revision=17;
encoding.format=manifest.$id;
encoding.container.magic_ascii='H1MV0011';
encoding.container.version=11;
const manifestHash=hash(manifest),encodingHash=hash(encoding);
for(const root of roots){
 for(const [name,value] of Object.entries({'frontend-default.v17.projection.json':world,
   'halospawns.viewerReplay.v1.frontend-default.v17.schema.json':worldSchema,
   'halospawns.viewerReplayDelta.v2.frontend-default.v17.manifest.schema.json':worldManifest,'frontend-default.v16.projection.json':projection,
   'halospawns.viewerReplay.v1.frontend-default.v16.schema.json':schema,
   'halospawns.h1MatchReplay.v11.manifest.schema.json':manifest,'h1-match-replay.v11.encoding.json':encoding}))
  await writeFile(join(root,name),JSON.stringify(value,null,2)+'\n');
 const registry=JSON.parse(await readFile(join(root,'supported-contracts.json'),'utf8'));
 registry.supported_contracts=registry.supported_contracts.filter(e=>![16,17].includes(e.profile_revision));
 registry.supported_contracts.push({schema:'halospawns.viewerReplay.v1',profile:'frontend-default',profile_revision:16,
  projection_sha256:projectionHash,schema_file:'halospawns.viewerReplay.v1.frontend-default.v16.schema.json',
  projection_file:'frontend-default.v16.projection.json',manifest_schema_sha256:manifestHash,status:'supported'});
 const worldEntry=registry.supported_contracts.find(e=>e.profile_revision===5);
 registry.supported_contracts.push({...worldEntry,profile_revision:17,projection_sha256:worldHash,
   projection_file:'frontend-default.v17.projection.json',schema_file:worldSchema.$id.split('/').at(-1),manifest_schema_sha256:worldManifestHash});
 registry.supported_encodings=registry.supported_encodings.filter(e=>e.format!==encoding.format&&!e.manifest_schema_file.includes('v17.manifest'));
 const codec=registry.supported_encodings.find(e=>e.manifest_schema_sha256===worldEntry.manifest_schema_sha256);
 registry.supported_encodings.push({...codec,manifest_schema_sha256:worldManifestHash,manifest_schema_file:'halospawns.viewerReplayDelta.v2.frontend-default.v17.manifest.schema.json'});
 registry.supported_encodings.push({artifact_kind:encoding.artifact_kind,format:encoding.format,container_version:11,
  manifest_schema_file:'halospawns.h1MatchReplay.v11.manifest.schema.json',manifest_schema_sha256:manifestHash,
  encoding_file:'h1-match-replay.v11.encoding.json',encoding_sha256:encodingHash,media_type:encoding.media_type,outer_compression:'identity',status:'supported'});
 await writeFile(join(root,'supported-contracts.json'),JSON.stringify(registry,null,2)+'\n');
}
console.log(JSON.stringify({projection_sha256:projectionHash,manifest_schema_sha256:manifestHash,encoding_sha256:encodingHash,world_sha256:worldHash,world_manifest_sha256:worldManifestHash}));
