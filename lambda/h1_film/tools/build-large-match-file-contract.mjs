// Match format 13 retains the Beta 9 world and entry contracts and admits a 1 GiB physical file.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const roots = process.argv.slice(2);
assert.ok(roots.length, 'Pass the replay contract directories');
const read = async (root, name) => JSON.parse(await readFile(join(root, name), 'utf8'));
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const pin = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const format = 'halospawns.h1MatchReplay.v13';
const fileBytes = 1024 ** 3;

const projection = await read(roots[0], 'frontend-default.v18.projection.json');
projection.profile_revision = projection.generated_fields.artifact.profile_revision = 20;
projection.match_views.encoding = format;
const schema = await read(roots[0], 'halospawns.viewerReplay.v1.frontend-default.v18.schema.json');
schema.$id = schema.$id.replace('v18.schema', 'v20.schema');
schema.title = 'Beta 9 match replay with a 1 GiB physical container';
schema.$defs.artifact.properties.profile_revision.const = 20;
schema.$defs.artifact.properties.projection_sha256.const = pin(projection);

const manifest = await read(roots[0], 'halospawns.h1MatchReplay.v12.manifest.schema.json');
manifest.$id = manifest.properties.schema.const = format;
manifest.$defs.sourceContract.properties.profile_revision.const = 20;
manifest.$defs.sourceContract.properties.projection_sha256.const = pin(projection);
const storage = manifest.properties.entries.items.properties.storage.oneOf;
const stored = storage.find(branch => branch.properties.kind.const === 'stored');
stored.properties.blocks.items.properties.offset.maximum = fileBytes;
const encoding = await read(roots[0], 'h1-match-replay.v12.encoding.json');
encoding.format = format;
encoding.container.version = 13;
encoding.container.magic_ascii = 'H1MV0013';
encoding.limits.file_bytes = fileBytes;

for (const root of roots) {
  const save = (name, value) => writeFile(join(root, name), JSON.stringify(value, null, 2) + '\n');
  const registry = await read(root, 'supported-contracts.json');
  const previous = registry.supported_contracts.find(item => item.profile_revision === 18);
  const previousCodec = registry.supported_encodings.find(item => item.format === 'halospawns.h1MatchReplay.v12');
  const contract = {...previous, profile_revision: 20, projection_sha256: pin(projection),
    projection_file: 'frontend-default.v20.projection.json', schema_file: schema.$id.split('/').at(-1),
    manifest_schema_sha256: pin(manifest)};
  const codec = {...previousCodec, format, container_version: 13, manifest_schema_file: format + '.manifest.schema.json',
    manifest_schema_sha256: pin(manifest), encoding_file: 'h1-match-replay.v13.encoding.json', encoding_sha256: pin(encoding)};
  registry.supported_contracts = [...registry.supported_contracts.filter(item => item.profile_revision !== 20), contract];
  registry.supported_encodings = [...registry.supported_encodings.filter(item => item.format !== format), codec];
  await save(contract.projection_file, projection);
  await save(contract.schema_file, schema);
  await save(codec.manifest_schema_file, manifest);
  await save(codec.encoding_file, encoding);
  await save('supported-contracts.json', registry);
}
console.log(JSON.stringify({projection:pin(projection), manifest:pin(manifest), encoding:pin(encoding)}));
