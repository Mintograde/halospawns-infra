// Local films and maps only. The catalog contains source pins, never object URLs.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream, createWriteStream, promises as fs} from 'node:fs';
import path from 'node:path';
import {pipeline} from 'node:stream/promises';
import {parseArgs, promisify} from 'node:util';
import {createGzip} from 'node:zlib';
import {adapterFor, readEnvelope} from '../../runtime/film.mjs';
import {selectProfile} from '../../runtime/profiles.mjs';

const {values: args} = parseArgs({options: {
  catalog: {type: 'string'}, films: {type: 'string'}, maps: {type: 'string', multiple: true},
  engine: {type: 'string'}, port: {type: 'string', default: 'beta8'}, out: {type: 'string'},
  jobs: {type: 'string', default: '4'}, limit: {type: 'string'}, 'path-index': {type: 'string'},
}});
assert(args.catalog && args.films && args.maps?.length && args.engine && args.out,
  'Pass --catalog JSON --films DIR --maps DIR --engine EXE --out DIR [--port beta8] [--limit N] [--jobs N]');
const jobs = Number(args.jobs), limit = args.limit === undefined ? Infinity : Number(args.limit);
assert(Number.isInteger(jobs) && jobs >= 1 && jobs <= 32);
assert(limit === Infinity || (Number.isInteger(limit) && limit > 0));
const execute = promisify(execFile);
const readJSON = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const hash = data => createHash('sha256').update(data).digest('hex');
const executable = path.resolve(args.engine), engineHash = hash(await fs.readFile(executable));
const root = path.resolve(args.out), cache = path.join(root, 'games');
await fs.mkdir(cache, {recursive: true});
const catalog = await readJSON(args.catalog);
const hints = args['path-index'] ? await readJSON(args['path-index']) : {};
const hex = /^[0-9a-f]{64}$/;

async function indexBySize(directory, extension, index) {
  for (const entry of await fs.readdir(directory, {withFileTypes: true})) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await indexBySize(file, extension, index);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(extension)) {
      const {size} = await fs.stat(file);
      if (!index.has(size)) index.set(size, []);
      index.get(size).push(file);
    }
  }
}
const films = new Map(), maps = new Map();
await indexBySize(path.resolve(args.films), '.h1film', films);
for (const dir of args.maps) await indexBySize(path.resolve(dir), '.map', maps);
const mapPaths = new Map();
async function resolveMap(game) {
  // Cache the promise as concurrent films can use the same map.
  if (!mapPaths.has(game.map_sha256)) mapPaths.set(game.map_sha256, (async () => {
    const candidates = [hints[game.map_sha256], ...(maps.get(game.map_bytes) ?? [])];
    for (const file of new Set(candidates.filter(Boolean))) {
      if (!(await fs.stat(file).catch(() => null))?.isFile()) continue;
      const digest = createHash('sha256');
      for await (const chunk of createReadStream(file)) digest.update(chunk);
      if (digest.digest('hex') === game.map_sha256) return path.resolve(file);
    }
    throw new Error('Exact map bytes unavailable locally');
  })());
  return mapPaths.get(game.map_sha256);
}
const hasMatchId = id => /^[0-9a-f]{16}$/.test(id) && id !== '0000000000000000';
const dedup = new Map();
const family = catalog.games.filter(g => g.profile?.split('-')[2] === args.port);
let sizeMatched = 0, indexedOnly = 0;
for (const game of family) {
  if (films.has(game.size_bytes)) sizeMatched++;
  else {
    const hint = hints[game.film_sha256];
    const stat = hint && await fs.stat(hint).catch(() => null);
    if (!stat?.isFile() || stat.size !== game.size_bytes) continue;
    indexedOnly++;
  }
  const id = hasMatchId(game.match_id) ? game.match_id : game.host_sha256 || game.film_sha256;
  const prior = dedup.get(id);
  if (!prior || game.ticks / game.hz > prior.ticks / prior.hz) dedup.set(id, game);
}
const selected = [...dedup.values()].sort((a, b) => a.film_sha256.localeCompare(b.film_sha256)).slice(0, limit);
assert(selected.length, 'No catalog films of the selected port and size in the local library');
const environment = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
  !/^(BLAMPC_|H1_|VIEWER_ARTIFACT_|WALL_AIM_)/i.test(k)));
Object.assign(environment, {BLAMPC_FILM_RING:'0', BLAMPC_FILM_KEYFRAME_TICKS:'432001',
  BLAMPC_FILM_START_HOST:'1', BLAMPC_FILM_VIEW_DELIVERED:'1', BLAMPC_LOG_FILE:'0'});

async function run(game) {
  assert(hex.test(game.film_sha256) && hex.test(game.map_sha256) && /^[\w-]+$/.test(game.map));
  // Identity and roster changes invalidate cached analyses even if simulation bytes match.
  const key = hash(JSON.stringify([1, engineHash, game]));
  const destination = path.join(cache, key);
  const cached = await fs.stat(path.join(destination, 'samples.gz')).catch(() => null);
  if (cached?.isFile()) return {key, game_id:game.game_id, cached:true};
  const work = await fs.mkdtemp(path.join(root, 'work-'));
  try {
    const candidates = [...(films.get(game.size_bytes) ?? [])];
    candidates.sort((a, b) => Number(b === hints[game.film_sha256]) - Number(a === hints[game.film_sha256]));
    const hint = hints[game.film_sha256];
    if (hint && !candidates.includes(hint) && (await fs.stat(hint).catch(() => null))?.isFile()) candidates.push(hint);
    let film, host, hostHash;
    for (const candidate of candidates) {
      const bytes = await fs.readFile(candidate);
      if (hash(bytes) !== game.film_sha256) continue;
      film = candidate;
      if (bytes.readUInt32LE(64) === 536) {
        const offset = bytes.readUInt32LE(512), size = bytes.readUInt32LE(516);
        assert(bytes.toString('ascii', 504, 508) === 'MTCH' && offset === 536 && size >= 504 && offset + size <= bytes.length);
        host = bytes.subarray(offset, offset + size);
        hostHash = hash(host);
        assert.equal(hostHash, game.host_sha256, 'Embedded host differs from selected dev track');
      } else {
        host = bytes;
        hostHash = game.film_sha256;
        if (game.host_sha256) assert.equal(hostHash, game.host_sha256);
      }
      break;
    }
    assert(host, 'Exact catalog film unavailable locally');
    const matchId = host.readBigUInt64LE(488).toString(16).padStart(16, '0');
    assert(hasMatchId(matchId), 'Missing recorded host match identity');
    if (hasMatchId(game.match_id)) assert.equal(game.match_id, matchId);
    const input = path.join(work, 'host.h1film');
    await fs.writeFile(input, host);
    host = undefined;
    const envelope = await readEnvelope(input, {allowClientView:true, botAwareHost:true});
    const profile = selectProfile(envelope);
    assert.equal(envelope.recording_kind, 'host');
    assert.equal(envelope.first_update, 0, 'Partial recording');
    assert.equal(profile.port, args.port);
    assert.equal(profile.id, game.profile);
    assert.equal(envelope.map, game.map);
    assert.equal(envelope.ticks, game.ticks);
    assert.equal(envelope.tick_rate, game.hz);
    assert.equal(envelope.hash_samples, game.hashes);
    assert(envelope.hash_samples > 0 && (!envelope.map_bytes || envelope.map_bytes === game.map_bytes));
    const mapFile = await resolveMap(game);
    await fs.mkdir(path.join(work, 'maps'));
    const localMap = path.join(work, 'maps', envelope.map + '.map');
    try { await fs.link(mapFile, localMap); }
    catch { await fs.copyFile(mapFile, localMap); }
    const options = {cwd:work, env:environment, windowsHide:true, timeout:900_000, maxBuffer:8*1024*1024};
    let log, verification;
    try {
      const {stdout, stderr} = await execute(executable, ['--film','host.h1film','--deterministic',
        '--ticks',String(envelope.ticks),'--dump','samples.bin'], options);
      log = stdout + '\n' + stderr;
      assert(log.includes('[wall-aim] port=' + profile.port), 'Unexpected study executable');
      verification = adapterFor(profile).verifyPlayback(log, envelope);
    } catch (e) {
      const failureDir = path.join(root, 'failures');
      await fs.mkdir(failureDir, {recursive:true});
      const detail = log ?? (e.stdout ?? '') + '\n' + (e.stderr ?? '');
      await fs.writeFile(path.join(failureDir, key + '.log'), detail);
      const diverged = /FILM DESYNCED AT OR BEFORE UPDATE (\d+)/.exec(detail);
      const seed = /FILM DESYNCED AT UPDATE (\d+): the recording's RNG seed/.exec(detail);
      const reason = diverged ? 'Recorded state mismatch at update ' + diverged[1]
        : seed ? 'Recorded RNG seed mismatch at update ' + seed[1]
        : (typeof e.code === 'number' ? 'Native exit ' + e.code : e.message.split('\n',1)[0]);
      throw new Error(`${reason} (failures/${key}.log)`);
    }
    const stage = path.join(work, 'result');
    await fs.mkdir(stage);
    await pipeline(createReadStream(path.join(work, 'samples.bin')), createGzip({level:1}),
      createWriteStream(path.join(stage, 'samples.gz')));
    await fs.writeFile(path.join(stage, 'game.json'), JSON.stringify({...game, match_id:matchId,
      host_sha256:hostHash, engine_sha256:engineHash, film, map_file:mapFile, verification}));
    await fs.writeFile(path.join(stage, 'playback.log'), log);
    try { await fs.rename(stage, destination); }
    catch (e) {
      if (!(await fs.stat(path.join(destination, 'samples.gz')).catch(() => null))?.isFile()) throw e;
    }
    return {key, game_id:game.game_id};
  } finally {
    assert(path.dirname(work) === root && path.basename(work).startsWith('work-'));
    await fs.rm(work, {recursive:true, force:true});
  }
}
const verified = [], failures = [];
let next = 0;
await Promise.all(Array.from({length:jobs}, async () => {
  while (next < selected.length) {
    const game = selected[next++];
    try { verified.push(await run(game)); }
    catch (e) {
      const reason = String(e.message).split('\n', 1)[0].slice(0, 360);
      failures.push({game_id:game.game_id, film_sha256:game.film_sha256, reason});
      console.error(game.game_id, reason);
    }
    if ((verified.length + failures.length) % 20 === 0) console.log('Verified', verified.length, 'failed', failures.length);
  }
}));
const runInfo = {category:catalog.category, port:args.port, engine_sha256:engineHash,
  local_films:[...films.values()].reduce((n, v) => n + v.length, 0), catalog_games:catalog.games.length,
  port_games:family.length, local_size_matches:sizeMatched, additional_indexed_sizes:indexedOnly,
  unique_candidates:dedup.size, sampled:selected.length,
  verified:verified.sort((a,b) => a.game_id.localeCompare(b.game_id)), failures};
const reportPath = path.join(root, 'run.json');
const tempReport = reportPath + '.' + process.pid + '.tmp';
await fs.writeFile(tempReport, JSON.stringify(runInfo, null, 2));
await fs.rename(tempReport, reportPath);
console.log('Verified', verified.length, 'of', selected.length, 'selected films');
if (!verified.length) process.exitCode = 1;
