import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { closeSync, createReadStream, openSync } from 'node:fs';
import { copyFile, mkdir, open, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { readEnvelope } from '../runtime/film.mjs';
import { sha256 } from '../runtime/engine-store.mjs';
import { verifyPlayback as verifyBeta3 } from '../runtime/adapters/film-v2-120.mjs';
import { verifyPlayback as verifyArena } from '../runtime/adapters/h1arena-v2-120.mjs';
import { verifyPlayback as verifyBeta5 } from '../runtime/adapters/beta5-v2-120.mjs';
import { verifyPlayback as verifyBeta4 } from '../runtime/adapters/beta4-v2-120.mjs';
import { verifyPlayback as verifyBeta9, readTeamResults } from '../runtime/adapters/beta9-v3-120.mjs';
import { verifyPlayback as verifyBeta6 } from '../runtime/adapters/beta6-v3-120.mjs';
import { hashCanonicalStream } from './canonical-transport.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  native: { type: 'string' }, engine: { type: 'string' }, assets: { type: 'string' }, output: { type: 'string' },
  'compare-base-export': { type: 'boolean', default: false },
  'discard-stream': { type: 'boolean', default: false },
} });
for (const key of ['native', 'engine', 'assets', 'output']) {
  assert.ok(values[key], `Missing --${key}`);
  values[key] = resolve(values[key]);
}
assert.ok(positionals.length > 0, 'Supply one or more recorded films');
await mkdir(values.output);
const environment = Object.fromEntries(Object.entries(process.env)
  .filter(([key]) => !/^(BLAMPC_|H1_EXPORT_|VIEWER_ARTIFACT_)/i.test(key)));
Object.assign(environment, { BLAMPC_FILM_RING: '0', BLAMPC_FILM_KEYFRAME_TICKS: '432001',
  BLAMPC_FILM_START_HOST: '1', BLAMPC_FILM_VIEW_DELIVERED: '1' });

async function replay(kind, cwd, envelope) {
  const stream = join(cwd, `${kind}.hsft`), logPath = join(cwd, `${kind}.log`);
  const log = openSync(logPath, 'wx');
  const output = kind === 'wasm' ? openSync(stream, 'wx') : undefined;
  const args = ['--film', 'input.h1film', '--deterministic', '--ticks', String(envelope.ticks + 10),
    '--dump', kind === 'wasm' ? 'NUL' : stream];
  try {
    const child = spawn(kind === 'wasm' ? process.execPath : values.native,
      kind === 'wasm' ? [values.engine, ...args] : args, {
        cwd, windowsHide: true, timeout: 1800000,
        env: { ...environment, ...(kind === 'wasm' ? { H1_EXPORT_HANDLE: '3' } : {}) },
        stdio: output === undefined ? ['ignore', log, log] : ['ignore', log, log, output],
      });
    const code = await new Promise((resolveExit, reject) => {
      child.once('error', reject);
      child.once('exit', resolveExit);
    });
    assert.equal(code, 0, `${kind} replay failed: ${logPath}`);
  } finally {
    closeSync(log);
    if (output !== undefined) closeSync(output);
  }
  const verify = envelope.protocol_revision === 9871 ? verifyBeta9 : [9839,9844,9848].includes(envelope.protocol_revision) ? verifyBeta6 : envelope.protocol_revision === 9818 ? verifyBeta5
    : envelope.protocol_revision === 9803 ? verifyBeta4
    : envelope.protocol_revision === 9111 ? verifyArena : verifyBeta3;
  const playbackLog = await readFile(logPath, 'utf8');
  verify(playbackLog, envelope);
  if (!values['compare-base-export']) {
    const result = { sha256: await sha256(stream), bytes: (await stat(stream)).size };
    if (envelope.protocol_revision === 9871) result.teams = readTeamResults(playbackLog);
    if (values['discard-stream']) await unlink(stream);
    return result;
  }
  const handle = await open(stream, 'r');
  const header = Buffer.alloc(8);
  try { await handle.read(header, 0, 8, 0); } finally { await handle.close(); }
  const result = await hashCanonicalStream(createReadStream(stream), header.toString('ascii'), { omitCombat: true });
  if (values['discard-stream']) await unlink(stream);
  return result;
}

const results = [];
for (const [index, input] of positionals.entries()) {
  const film = resolve(input), envelope = await readEnvelope(film, {allowClientView: true});
  const cwd = join(values.output, String(index));
  await mkdir(join(cwd, 'maps'), { recursive: true });
  await copyFile(film, join(cwd, 'input.h1film'));
  const map = join(values.assets, 'maps', `${envelope.map}.map`);
  // Missing recorded map size is supported by the reviewed Beta 5/6 adapters.
  // The selected map's exact hash is always retained in this parity report.
  if (envelope.map_bytes !== 0) assert.equal((await stat(map)).size, envelope.map_bytes);
  await copyFile(map, join(cwd, 'maps', `${envelope.map}.map`));
  const native = await replay('native', cwd, envelope);
  const wasm = await replay('wasm', cwd, envelope);
  if (values['compare-base-export']) {
    assert.equal(wasm.canonical_bytes, native.canonical_bytes, `Base export size differs: ${film}`);
    assert.equal(wasm.canonical_sha256, native.canonical_sha256, `Base export differs: ${film}`);
  } else {
    assert.deepEqual(wasm, native, `Native/WASM export differs: ${film}`);
  }
  const result = { film: basename(film), film_sha256: await sha256(film), map_sha256: await sha256(map),
    envelope, stream: native, ...(values['compare-base-export'] ? { wasm_stream: wasm } : {}) };
  results.push(result);
  console.log(JSON.stringify(result));
}
await writeFile(join(values.output, 'parity.json'), JSON.stringify({
  schema: 'halospawns.h1NativeParity.v1', native_sha256: await sha256(values.native),
  comparison: values['compare-base-export'] ? 'canonical_base_export_without_combat' : 'full_export',
  glue_sha256: await sha256(values.engine), wasm_sha256: await sha256(values.engine.replace(/\.js$/, '.wasm')),
  results,
}, null, 2) + '\n');
