import {TICK_RATE_EXPORTER,sourceRateKey,sourceReplayName,analyticsStride} from './tick-rates.mjs';
// Reusable local worker pipeline. Cloud intake/finalization remains separately gated.
import {sourceTickLimit} from './film-limits.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { closeSync, constants, openSync } from 'node:fs';
import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { devNull } from 'node:os';
import { adapterFor, readEnvelope } from './film.mjs';
import { stageLegacyClient } from './bot-settings.mjs';
import { resolveMap, selectProfile, selectExporter, validateRegistry, validateExporters } from './profiles.mjs';
import { inspectEngine, resolveEngine, sha256 } from './engine-store.mjs';
import { exportDiagnostics } from './export-diagnostics.mjs';
import {recoveryEngineValue} from './roster-recovery.mjs';
import { validateBuildMatching } from './build-identity.mjs';
import {convertMatchTracks} from './convert-match-tracks.mjs';
import {finishPovRecovery} from './pov-recovery.mjs';
import {buildSniperKills, samplesBeforeMismatch, verifyShooterSources} from './sniper-kills.mjs';
import {ClientDesync,completedClientDesync,canVerifyRejectedClient,clientDesyncEvidence} from './client-desync.mjs';
import {ClientRosterMismatch,completedClientRosterMismatch} from './client-roster.mjs';
import {inspectMatchFilm,matchFilmPolicy} from './match-film.mjs';
import {observeHostRoster, rosterAudit} from './stats-roster.mjs';
import {buildGameplayMetrics} from './gameplay-source.mjs';
import {buildStuckGrenades, STUCK_EXPORTER} from './stuck-grenades.mjs';
import {applySniperFeed} from './kill-feed.mjs';
import {buildSpawnMetrics} from './spawn-metrics.mjs';
import {compatibleClientBuild, EMPTY_CLIENT_BUILD_EXPORTER, clientTextSettingsRate} from './client-build.mjs';
import {OPENING_GRENADES_EXPORTER, OpeningInventoryDesync, recordedOpening, verifyOpening} from './opening-grenades.mjs';

export async function convertFilm(options) {
  const deadline = performance.now() + 1000 * Number(options.timeout ?? 1800);
  try { return await convertAttempt(options); }
  catch (failure) {
    const desync = failure.cause;
    if (!(desync instanceof OpeningInventoryDesync)) throw failure;
    const plan = await recordedOpening(desync,deadline);
    if (!plan) throw failure;
    const remaining = (deadline-performance.now())/1000;
    assert.ok(remaining > 1,'Conversion timed out before recorded opening inventory replay');
    assert.equal(desync.stage,resolve(options.output)+'.partial');
    const diagnostics = desync.stage+'.original-desync';
    await mkdir(diagnostics);
    for (const name of ['report.json','playback.log','encode.log'])
      await rename(join(desync.stage,name),join(diagnostics,name));
    await rm(desync.stage,{recursive:true});
    return convertAttempt({...options,timeout:String(remaining)},plan);
  }
}

async function convertAttempt(options, opening) {
  const values = { timeout: '1800', 'trusted-local': false, 'skip-readback': false,
    analytics: false, ...options };
  const totalStarted = performance.now();
  const clientConcurrency = Number(values['client-concurrency'] ?? 1);
  assert.ok(Number.isInteger(clientConcurrency) && clientConcurrency >= 1 && clientConcurrency <= 16,
    'Client concurrency must be an integer between 1 and 16');
  const analyticsRevision = Number(values['analytics-revision'] ?? 2);
  assert.ok([1, 2, 3, 4, 5].includes(analyticsRevision), 'Unsupported analytics revision');
  for (const key of ['film', 'assets', 'encoder', 'output']) {
    assert.ok(values[key], `Missing --${key}`);
    values[key] = resolve(values[key]);
  }
  assert.ok(Boolean(values.reference) !== Boolean(values['trusted-local']), 'Use exactly one of --reference or --trusted-local');
  assert.ok(!values['skip-readback'] || values['trusted-local'], '--skip-readback requires --trusted-local');
  assert.ok(!values['source-viewer-only'] || (values['trusted-local'] && values['skip-readback']),
    '--source-viewer-only requires --trusted-local and --skip-readback');
  if (values.reference) values.reference = resolve(values.reference);
  const timeout = Number(values.timeout) * 1000;
  assert.ok(Number.isFinite(timeout) && timeout > 0 && timeout <= 3600000);
  async function save(path, value) { await writeFile(path, JSON.stringify(value, null, 2) + '\n'); }
  if(values['client-view']) {
    assert.ok(values['trusted-local'], 'Client view requires trusted worker input');
    assert.ok(values['source-viewer-only'] && !values.analytics && analyticsRevision === 2,
      'Client view is a viewer-only track; authoritative analytics are host-owned');
  }
  const hostRoster = values.analytics && analyticsRevision >= 4 && !values['client-view'] ? observeHostRoster() : null;
  const envelopeOptions={allowClientView:Boolean(values['client-view']),
    observeRosterChange:hostRoster?.observe,
    exporterRevision:values['exporter-revision'] === undefined ? undefined : Number(values['exporter-revision']),
    allowMissingTextSettingsId:Boolean(values.verifiedClientHost?.match_check),
    textClientSettingsRate:values['embedded-match'] === true
      ? clientTextSettingsRate(Number(values['exporter-revision']), values.verifiedClientHost?.tick_rate) : undefined,
    botAwareHost:Number(values['exporter-revision'])>=26};
  // Embedded parts have just passed the same complete envelope inspection.
  // Bind that result to the hash taken before inspection and to the staged input.
  const inspected = values['client-view'] && values['embedded-match'] && values.inspectedClient;
  const envelope = inspected ? inspected.envelope : await readEnvelope(values.film,envelopeOptions);
  if(values['client-view']) assert.equal(envelope.recording_kind,'client-view','Expected a client-view recording');
  const native = values.reference
    ? JSON.parse(await readFile(join(values.reference, 'report.json'), 'utf8'))
    : { envelope, provenance: {} };
  if (values.reference) {
    assert.equal(native.status, 'verified');
    assert.deepEqual(envelope, native.envelope, 'Film envelope differs from the native baseline');
  }
  let profiles, exporters, buildMatching;
  if (values['candidate-registry']) {
    assert.ok(values.engine, 'A candidate registry requires an explicit local engine');
    const candidate = JSON.parse(await readFile(values['candidate-registry'], 'utf8'));
    profiles = validateRegistry(candidate);
    buildMatching = validateBuildMatching(profiles, candidate.build_matching);
    exporters = validateExporters(candidate, profiles);
  }
  const playback = {embeddedClient:values['embedded-match']===true&&values['client-view']===true,
    verifiedClientHost:values.verifiedClientHost,
    exporterRevision:values['exporter-revision']===undefined?undefined:Number(values['exporter-revision'])};
  const profile = selectExporter(selectProfile(envelope, profiles, buildMatching, playback),
    playback.exporterRevision, exporters);
  const adapter = adapterFor(profile);
  if (values['client-view']) {
    assert.equal(Number(values['viewer-revision']), profile.port === 'beta9' ? (profile.exporter_revision >= 62 ? 19 : 17) : 5, 'Client view requires its source-bound world revision');
  }
  assert.ok(envelope.tick_rate === 120 || profile.exporter_revision >= TICK_RATE_EXPORTER,
    'Recorded tick rate requires exporter 40 or later');
  const sourceKey = sourceRateKey(envelope.tick_rate), sourceName = sourceReplayName(envelope.tick_rate);
  const stride = analyticsStride(envelope.tick_rate);
  if(values['client-view']) assert.ok(['beta5','beta6','beta7','beta8', 'beta9'].includes(profile.port)&&profile.exporter_revision>=13,
    'Client view requires a new candidate exporter pin');
  const registry = JSON.parse(await readFile(values['candidate-registry'] || new URL('../profiles/registry.json', import.meta.url), 'utf8'));
  const clientRecipes = registry.processing?.client_view_recipes?.[profile.id] ?? [];
  const shooterEvidence=values.shooterEvidence===true && profile.port==='beta5' && profile.exporter_revision>=43;
  if (values['client-view'] && !shooterEvidence && !values['candidate-registry'] && !(['beta6','beta7','beta8', 'beta9'].includes(profile.port)&&values['embedded-match'])) {
    assert.ok(clientRecipes.some(r => r.exporter_revision === profile.exporter_revision && r.analytics_revision === analyticsRevision
      && r.viewer_revision === 5 && r.max_players >= envelope.players), 'Unregistered client-view recipe');
  } else if (!values['client-view']) {
    assert.ok(!clientRecipes.some(r => r.exporter_revision === profile.exporter_revision), 'Client exporter cannot convert an authoritative track');
  }
  const recovery = envelope.network?.roster_recovery;
  if (recovery) assert.ok(profile.port === 'beta5' && profile.exporter_revision >= 12,
    'Initial roster recovery requires Beta 5 exporter 12 or later');
  if (envelope.bots) assert.ok(profile.exporter_revision >= 7, 'Bot films require exporter revision 7 or later');
  if (profile.port === 'beta4' && (envelope.players > 4 || envelope.network?.max_player_slot >= 4
    || envelope.network?.participant_count > 4)) {
    assert.ok(profile.exporter_revision >= 6, 'This Beta 4 roster requires exporter revision 6 or later');
  }
  if (values.profile) assert.equal(values.profile, profile.id, 'Requested profile does not match the film');
  assert.ok(!(values.engine && values['engine-root']), 'Choose --engine or --engine-root, not both');
  const engine = values.engine ? await inspectEngine(profile, values.engine)
    : await resolveEngine(profile, values['engine-root'] || process.env.H1_ENGINE_ROOT
      || fileURLToPath(new URL('../artifacts/', import.meta.url)));
  values.engine = engine.glue;
  assert.match(native.envelope.map, /^[a-z0-9_-]+$/i);
  assert.ok(native.envelope.ticks > 0 && native.envelope.ticks <= sourceTickLimit(envelope.protocol_revision, envelope.tick_rate, profile.exporter_revision));
  assert.ok((await stat(values.film)).size <= 512 * 1024 * 1024);
  const map = join(values.assets, 'maps', native.envelope.map + '.map');
  const actualMapSize = (await stat(map)).size;
  const missingMapSize = ['h1-performance-beta5-p9818-wasm-v1', 'h1-performance-beta6-p9839-wasm-v1', 'h1-performance-beta7-p9844-wasm-v1', 'h1-performance-beta8-p9848-wasm-v1', 'h1-performance-beta9-p9871-wasm-v1'].includes(profile.id) && envelope.map_bytes === 0;
  if (missingMapSize) assert.ok(values['map-catalog'], 'Missing recorded size requires a reviewed map catalog');
  else assert.equal(actualMapSize, native.envelope.map_bytes, 'Map size differs from recorded cache');
  const engineHashes = engine.hashes;
  let mapBinding;
  if (values['map-catalog']) {
    assert.ok((await stat(values['map-catalog'])).size <= 4 * 1024 * 1024, 'Map catalog too large');
    mapBinding = resolveMap(profile, native.envelope,
      JSON.parse(await readFile(values['map-catalog'], 'utf8')), buildMatching, playback);
    assert.equal(actualMapSize, mapBinding.size_bytes, 'Raw map size differs from catalog');
  }
  // Verify the private copies below against these pins before starting playback.
  const [filmHash, mapHash] = await Promise.all([
    inspected ? inspected.filmHash : sha256(values.film),
    mapBinding?.sha256 ?? sha256(map),
  ]);
  if (values.reference) {
    assert.equal(filmHash, native.provenance.film_sha256, 'Film differs from native baseline');
    assert.equal(mapHash, native.provenance.map_sha256, 'Map differs from native baseline');
  } else {
    native.provenance = { film_sha256: filmHash, map_sha256: mapHash };
  }
  await assert.rejects(stat(values.output), { code: 'ENOENT' });
  const stage = values.output + '.partial';
  await mkdir(stage);
  const work = join(stage, 'work');
  await mkdir(join(work, 'maps'), { recursive: true });
  await mkdir(join(work, 'stats'));
  await mkdir(join(work, 'films'));
  const stagedFilm = join(work, 'input.h1film'), stagedMap = join(work, 'maps', native.envelope.map + '.map');
  await Promise.all([copyFile(map, stagedMap, constants.COPYFILE_FICLONE),
    copyFile(values.film, stagedFilm, constants.COPYFILE_FICLONE)]);
  let playbackFilm='input.h1film';
  let verifyHostFirst = false;
  let preparedMatch;
  let firstRosterChange;
  if(['beta6','beta7','beta8', 'beta9'].includes(profile.port)&&!values['client-view']) {
    const bytes=await readFile(join(work,playbackFilm));
    if(bytes.readUInt32LE(64)===536) {
      const match=inspectMatchFilm(bytes,matchFilmPolicy(profile.exporter_revision));
      assert.equal(match.sha256, filmHash, 'Film changed while staging');
      preparedMatch = {bytes, match};
      verifyHostFirst = profile.exporter_revision >= EMPTY_CLIENT_BUILD_EXPORTER && match.parts.some(p => p.envelope.build === '');
      playbackFilm='authoritative.h1film';
      await writeFile(join(work,playbackFilm),bytes.subarray(match.host_offset,match.host_offset+match.host_size),{flag:'wx'});
      const hostOptions = {...envelopeOptions};
      if (values.analytics && hostOptions.botAwareHost) {
        // The inner host comes from the exact match bytes checked against filmHash above.
        firstRosterChange = Infinity;
        hostOptions.observeRosterChange = tick => { firstRosterChange = Math.min(firstRosterChange, tick); };
      }
      assert.deepEqual(await readEnvelope(join(work,playbackFilm),hostOptions),envelope,'Embedded host envelope differs');
    }
  }
  if (values.reference) await copyFile(join(values.reference, 'request.json'), join(stage, 'request.json'));
  else await save(join(stage, 'request.json'), {
    ticks: native.envelope.ticks, players: native.envelope.players, map: native.envelope.map,
    replay_id: `h1-${filmHash}`, zstd_level: 6,
  });
  const requestPath = join(stage, 'request.json');
  const request = JSON.parse(await readFile(requestPath, 'utf8'));
  request.recorded_at = envelope.created_utc
    ? new Date(envelope.created_utc * 1000).toISOString().replace('.000Z', 'Z') : '1970-01-01T00:00:00Z';
  request.source_tick_rate = profile.tick_rate;
  request.export_contract = profile.export_contract;
  request.transport_contract = profile.transport_contract ?? profile.export_contract;
  request.analytics_revision = analyticsRevision;
  request.combat_network_recording = Boolean(envelope.network?.records);
  request.viewer_profile_revision = Number(values['viewer-revision'] ?? 4);
  assert.ok([1, 2, 3, 4, 5].includes(request.viewer_profile_revision)
    || (profile.port === 'beta9' && request.viewer_profile_revision === (profile.exporter_revision >= 62 ? 19 : 17)), 'Unsupported viewer revision');
  request.source_viewer_only = Boolean(values['source-viewer-only']);
  request.sniper_evidence = profile.exporter_revision >= 42;
  const matchEngine = ['beta6','beta7','beta8', 'beta9'].includes(profile.port);
  if (matchEngine ? profile.exporter_revision >= 52 : !values['client-view'] && profile.exporter_revision >= 45) {
    request.compact_world = true;
  }
  if (matchEngine && profile.exporter_revision >= 45 && values['client-view']) request.sniper_zoom_anchors = true;
  request.incremental_state = !values['generic-state'];
  request.typed_poses = !values['generic-poses'];
  request.verify_incremental_state = Boolean(values['verify-incremental-state']);
  request.client_roster_evidence = ['beta6','beta7','beta8', 'beta9'].includes(profile.port) && profile.exporter_revision>=18
    && values['embedded-match']===true && values['client-view']===true;
  assert.ok(!request.verify_incremental_state || request.incremental_state,
    '--verify-incremental-state requires incremental state');
  if (values.analytics) {
    request.analytics_context = { engine_profile: profile.id, gametype: native.envelope.gametype,
      map: native.envelope.map, map_sha256: mapHash, film_sha256: filmHash,
      ...(mapBinding ? { map_binding: mapBinding } : {}) };
  }
  await save(requestPath, request);
  const [stagedFilmHash, stagedMapHash] = await Promise.all([preparedMatch?.match.sha256 ?? sha256(stagedFilm), sha256(stagedMap)]);
  assert.equal(stagedFilmHash, filmHash, 'Film changed while staging');
  assert.equal(stagedMapHash, mapHash, 'Map changed while staging');
  let clientLobby;
  if (values['client-view']) {
    const copy = join(work, 'network-client.h1film');
    const count = await stageLegacyClient(stagedFilm, copy, envelope, profile.exporter_revision);
    if (count) {
      assert.deepEqual(await readEnvelope(copy, envelopeOptions), envelope, 'Client playback envelope differs');
      playbackFilm = 'network-client.h1film';
      clientLobby = {recorded_bots: count, playback_bots: 0, playback_sha256: await sha256(copy)};
    }
  }
  const stagingSeconds = (performance.now() - totalStarted) / 1000;

  const environment = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => !/^(BLAMPC_|H1_EXPORT_|H1_ROSTER_|H1_POV_|VIEWER_ARTIFACT_)/i.test(key)));
  if (opening) {
    for (const row of opening.rows)
      environment[`H1_EXPORT_OPENING_GRENADES_${row.slot}_${row.unit}`] = `${row.frags},${row.plasmas}`;
  }
  if (values.povRecovery) {
    assert.ok(profile.exporter_revision>=46 && values['embedded-match'] && values['client-view'] &&
      !values.analytics && request.source_viewer_only,'POV recovery requires an embedded viewer world');
    await writeFile(join(work,'pov-recovery.bin'),values.povRecovery.input,{flag:'wx'});
    environment.H1_POV_RECOVERY='1';
  }
  if (recovery) environment.H1_ROSTER_RECOVERY = recoveryEngineValue(recovery);
  Object.assign(environment, { BLAMPC_FILM_RING: '0', BLAMPC_FILM_KEYFRAME_TICKS: request.viewer_profile_revision === 19 ? '540001' : '432001',
    BLAMPC_FILM_START_HOST: '1', BLAMPC_FILM_VIEW_DELIVERED: '1', BLAMPC_STATS_DIR: join(work, 'stats'),
    BLAMPC_FILM_DIR: join(work, 'films'), H1_EXPORT_HANDLE: '3',
    H1_EXPORT_METRICS: join(stage, 'engine-metrics.json') });
  const exportBufferBytes = Number(values['export-buffer-bytes'] ??
    (process.platform === 'linux' && (matchEngine || request.compact_world) ? 65536 : 0));
  assert.ok(Number.isSafeInteger(exportBufferBytes) && (exportBufferBytes === 0 ||
    (exportBufferBytes >= 4096 && exportBufferBytes <= 1024 * 1024)), 'Invalid export buffer size');
  if (exportBufferBytes) {
    assert.equal(process.platform, 'linux', 'Buffered export requires the Linux blocking pipe');
    environment.H1_EXPORT_BUFFER_BYTES = String(exportBufferBytes);
  }
  const engineLog = openSync(join(stage, 'playback.log'), 'wx');
  const encoderLog = openSync(join(stage, 'encode.log'), 'wx');
  let logsClosed = false;
  function closeLogs() {
    if (logsClosed) return;
    logsClosed = true;
    closeSync(engineLog);
    closeSync(encoderLog);
  }
  const children = [];
  const completions = [];
  let expired = false;
  const started = performance.now();
  const report = { schema: 'halospawns.h1FilmWasmComparisonRun.v1', status: 'started', input: values.film,
    envelope: native.envelope, reference: values.reference,
    benchmark_mode: values['trusted-local'], timing: { preflight_staging_seconds: stagingSeconds },
    engine_profile: profile.id, export_contract: profile.export_contract,
    ...(clientLobby ? {client_lobby: clientLobby} : {}),
    ...(values['candidate-registry'] ? { candidate_registry: true } : {}),
    ...(profile.exporter_revision === undefined ? {} : { exporter_revision: profile.exporter_revision }),
    ...(playback.embeddedClient&&compatibleClientBuild(envelope,profile,profile.exporter_revision)?{
      client_build_compatibility:{rule:'beta6_ec92e0bb_client_v1',recorded_build:envelope.build,
        canonical_source_commit:profile.source.git_commit}}:{}),
    ...(playback.verifiedClientHost ? {client_build_compatibility:{
      rule:playback.verifiedClientHost.match_check ? 'verified_host_rechecked_client_inputs_v1' : 'verified_host_empty_client_build_v1',
      recorded_build:envelope.build, canonical_source_commit:profile.source.git_commit, ...playback.verifiedClientHost}} : {}),
    ...(mapBinding ? { map_binding: mapBinding } : {}),
    provenance: { film_sha256: native.provenance.film_sha256, map_sha256: native.provenance.map_sha256,
      ...(profile.source ? { engine_source: profile.source } : {}),
      ...engineHashes, encoder_sha256: await sha256(values.encoder), node: process.version } };
  const kill = () => { for (const child of children) if (child.exitCode === null) child.kill('SIGKILL'); };
  const timer = setTimeout(() => { expired = true; kill(); }, timeout);
  let monitor, monitorDone, engineArgs, matchConversion;
  const hostPlayback = Promise.withResolvers();
  const interrupted = () => { expired = true; kill(); };
  process.on('SIGINT', interrupted);
  process.on('SIGTERM', interrupted);
  function completion(child) {
    children.push(child);
    const promise = new Promise(resolve => {
      let error;
      child.once('error', failure => { error = failure.message; });
      child.once('close', (code, signal) => resolve({ code, signal, ...(error ? { error } : {}) }));
    });
    completions.push(promise);
    return promise;
  }
  try {
    const encoder = spawn(values.encoder, ['encode', join(stage, 'request.json'), join(stage, 'candidate')],
      { cwd: work, env: environment, windowsHide: true, stdio: ['pipe', encoderLog, encoderLog] });
    const encoded = completion(encoder);
    encoder.stdin.on('error', () => kill());
    // The retained exporter retries EAGAIN with a 2 ms sleep. It owns all writes
    // to this descriptor, so blocking backpressure avoids polling latency.
    if (process.platform === 'linux' && typeof encoder.stdin._handle?.setBlocking === 'function') {
      assert.equal(encoder.stdin._handle.setBlocking(true), 0, 'Cannot configure encoder pipe');
    }
    const permissions = values['engine-permissions'] ? ['--permission',
      `--allow-fs-read=${work}`, `--allow-fs-read=${dirname(values.engine)}`,
      `--allow-fs-read=${fileURLToPath(new URL('./metrics.mjs', import.meta.url))}`,
      `--allow-fs-read=${fileURLToPath(new URL('./export-write-buffer.mjs', import.meta.url))}`,
      `--allow-fs-read=${fileURLToPath(new URL('./engine-permissions.mjs', import.meta.url))}`,
      `--allow-fs-write=${work}`, `--allow-fs-write=${environment.H1_EXPORT_METRICS}`,
      '--import', new URL('./engine-permissions.mjs', import.meta.url).href] : [];
    engineArgs = [...permissions, '--max-old-space-size=4096',
      '--import', new URL('./metrics.mjs', import.meta.url).href, values.engine,
      '--film', playbackFilm, '--deterministic', '--ticks', String(native.envelope.ticks + 10), '--dump', 'NUL'];
    const engine = spawn(process.execPath, engineArgs,
      { cwd: work, env: environment, windowsHide: true, stdio: ['ignore', engineLog, engineLog, encoder.stdin] });
    const simulated = completion(engine);
    if (values['overlap-host'] && (!verifyHostFirst || values['world-socket'])
        && ['beta6','beta7','beta8', 'beta9'].includes(profile.port) && !values['client-view']) {
      // Every view uses its own work directory and verified engine/map/source pins.
      // Capture failures immediately, but do not publish until host and clients pass.
      matchConversion = convertMatchTracks(stage, {...values, hostReady:hostPlayback.promise}, report, convertFilm, started + timeout, preparedMatch)
        .then(value => ({ok: true, value}), error => ({ok: false, error}));
      preparedMatch = undefined;
    }
    if (process.platform === 'win32' && values['trusted-local']) {
      monitor = spawn('pwsh', ['-NoProfile', '-File', fileURLToPath(new URL('../tools/measure-windows.ps1', import.meta.url)),
        '-RunnerId', String(process.pid), '-EngineId', String(engine.pid), '-EncoderId', String(encoder.pid),
        '-Output', join(stage, 'pipeline-metrics.json'), '-StopFile', join(stage, 'monitor.stop')],
      { windowsHide: true, stdio: ['ignore', encoderLog, encoderLog] });
      monitorDone = new Promise(resolve => {
        monitor.once('error', error => resolve({ error: error.message }));
        monitor.once('close', code => resolve({ code }));
      });
    }
    encoded.then(result => { if (result.code !== 0) kill(); }, kill);
    report.engine_exit = await simulated;
    encoder.stdin.end();
    report.encoder_exit = await encoded;
    assert.ok(!expired, 'Conversion timed out or was interrupted');
    assert.equal(report.engine_exit.code, 0, 'Simulator failed; see playback.log');
    assert.equal(report.encoder_exit.code, 0, 'Encoder failed; see encode.log');
    report.wall_seconds = (performance.now() - started) / 1000;
    report.timing.pipeline_seconds = report.wall_seconds;
    if (monitorDone) {
      await writeFile(join(stage, 'monitor.stop'), 'done');
      assert.equal((await monitorDone).code, 0, 'Resource monitor failed');
      report.pipeline_resources = JSON.parse((await readFile(join(stage, 'pipeline-metrics.json'), 'utf8')).replace(/^\uFEFF/, ''));
    }
    report.engine_resources = JSON.parse(await readFile(join(stage, 'engine-metrics.json'), 'utf8'));
    const log = await readFile(join(stage, 'playback.log'), 'utf8');
    const [playedFilmHash, playedMapHash] = await Promise.all([sha256(stagedFilm), sha256(stagedMap)]);
    assert.equal(playedFilmHash, filmHash);
    assert.equal(playedMapHash, native.provenance.map_sha256);
    try { report.simulation = adapter.verifyPlayback(log, native.envelope); }
    catch (error) {
      const failure = ['beta6','beta7','beta8', 'beta9'].includes(profile.port) && profile.exporter_revision>=16
        && values['embedded-match'] && values['client-view'] && completedClientDesync(log,native.envelope);
      if (failure) throw new ClientDesync(failure,error);
      throw error;
    }
    if (adapter.readTeamResults) report.team_results = adapter.readTeamResults(log);
    if (opening) report.opening_inventory_recovery=verifyOpening(log,opening);
    hostPlayback.resolve(true);
    if (values.povRecovery) report.pov_recovery=finishPovRecovery(log,values.povRecovery);
    if (values.reference) assert.equal(report.simulation.control_pushes, native.simulation.control_pushes);
    report.status = 'simulation_verified_pending_artifact_comparison';
    const encodingPath = join(stage,'candidate','encoding.json');
    const encoding = analyticsRevision === 5 || values.analytics || values['trusted-local']
      ? JSON.parse(await readFile(encodingPath,'utf8')) : null;
    let feedWeapons, grenadeDeals;
    if (analyticsRevision === 5) {
      const gameplayStarted = performance.now();
      assert.ok(['beta5','beta6','beta7','beta8', 'beta9'].includes(profile.port) && profile.exporter_revision >= 19,
        'Gameplay metrics require a registered gameplay exporter');
      ({gameplay:encoding.native_analytics.gameplay, feedWeapons, grenadeDeals} = await buildGameplayMetrics({film:values.film,
        evidence:join(stage,'candidate','gameplay.ndjson'),encoding,includeEstimates:profile.exporter_revision>=21,
        nativeAwards:profile.port === 'beta9' && profile.exporter_revision >= 57,
        definitionVersion:profile.exporter_revision>=24?2:1,exporterRevision:profile.exporter_revision}));
      encoding.native_analytics.schema = 'halospawns.h1NativeAnalytics.v3';
      report.timing.gameplay_seconds = (performance.now() - gameplayStarted) / 1000;
    }
    if (values.analytics && profile.port !== 'beta9' && [STUCK_EXPORTER,65].includes(profile.exporter_revision)) {
      const metric = await buildStuckGrenades({log, map:stagedMap, film:values.film, encoding, port:profile.port, deals:grenadeDeals});
      const gameplay = encoding.native_analytics.gameplay ??= {schema:'halospawns.h1GameplayMetrics.v1', metrics:[]};
      gameplay.metrics.push(metric);
    }
    if (values.analytics && profile.exporter_revision >= 32) {
      encoding.native_analytics.spawn_metrics = await buildSpawnMetrics({
        evidence:join(stage,'candidate','spawns.ndjson'),encoding,
        definitionVersion:profile.exporter_revision >= 34 ? 2 : 1});
    }
    if (values.analytics) {
      const path = join(stage, 'candidate', 'analytics.30hz.json.zst');
      const end = encoding.analytics.match_end_source_tick;
      assert.ok(end === null || (Number.isInteger(end) && end >= 0 && end < native.envelope.ticks));
      const statisticsTicks = analyticsRevision === 1 || end === null ? native.envelope.ticks : end + 1;
      assert.equal(encoding.analytics_revision, analyticsRevision);
      assert.equal(encoding.analytics.analytics_revision, analyticsRevision);
      assert.equal(encoding.analytics.statistics_source_ticks, statisticsTicks);
      assert.equal(encoding.analytics.ticks, Math.ceil(statisticsTicks / stride));
      assert.equal((await stat(path)).size, encoding.analytics.size_bytes);
      report.analytics = { ...encoding.analytics, sha256: await sha256(path) };
      const appearances = hostRoster?.appearances(envelope, encoding, filmHash);
      if (appearances) report.h1film_appearances = appearances;
      if (firstRosterChange !== undefined) {
        const endTick = end ?? envelope.ticks;
        report.stats_roster = rosterAudit(envelope, filmHash, 0, endTick, firstRosterChange >= endTick);
      }
    }
    if (values['trusted-local']) {
      report.encoding = Object.fromEntries(Object.entries(encoding).filter(([key]) => key !== 'source_events'));
      assert.equal(encoding.source_ticks, native.envelope.ticks);
      const rates = [[sourceKey, native.envelope.ticks]];
      if (!values['source-viewer-only']) rates.push(['30hz', Math.ceil(native.envelope.ticks / stride)]);
      if (values['source-viewer-only']) {
        assert.equal(encoding['30hz'], null);
        assert.deepEqual(encoding.verification, { mode: [4, 5, 17, 19].includes(request.viewer_profile_revision) ? 'inline-bounded-poses' : 'inline-lossless', [sourceKey]: native.envelope.ticks, '30hz': null });
      }
      for (const [rate, count] of rates) {
        const replay = join(stage, 'candidate', `replay.${rate}.hsrdc`);
        assert.equal(encoding[rate].tickCount, count);
        assert.equal((await stat(replay)).size, encoding[rate].sizeBytes);
        assert.equal(await sha256(replay), encoding[rate].sha256);
      }
      report.status = 'simulation_and_encoding_verified';
      report.additional_readback = !values['skip-readback'];
    }
    if (values['trusted-local'] && !values['skip-readback']) {
      const verificationStarted = performance.now();
      const validationLog = openSync(join(stage, 'validation.json'), 'wx');
      try {
        const validator = spawn(values.encoder, ['verify', join(stage, 'candidate', sourceName),
          join(stage, 'candidate', 'replay.30hz.hsrdc'), String(envelope.tick_rate)],
        { windowsHide: true, env: environment, stdio: ['ignore', validationLog, encoderLog] });
        const validated = completion(validator);
        if (process.platform === 'win32') {
          monitor = spawn('pwsh', ['-NoProfile', '-File', fileURLToPath(new URL('../tools/measure-windows.ps1', import.meta.url)),
            '-RunnerId', String(process.pid), '-ValidatorId', String(validator.pid),
            '-Output', join(stage, 'validation-metrics.json'), '-StopFile', join(stage, 'monitor.stop.validation')],
          { windowsHide: true, stdio: ['ignore', encoderLog, encoderLog] });
          monitorDone = new Promise(resolve => {
            monitor.once('error', error => resolve({ error: error.message }));
            monitor.once('close', code => resolve({ code }));
          });
        }
        report.validator_exit = await validated;
        report.timing.validation_process_seconds = (performance.now() - verificationStarted) / 1000;
        if (process.platform === 'win32' && monitorDone) {
          await writeFile(join(stage, 'monitor.stop.validation'), 'done');
          assert.equal((await monitorDone).code, 0, 'Validation resource monitor failed');
          report.validation_resources = JSON.parse((await readFile(join(stage, 'validation-metrics.json'), 'utf8')).replace(/^\uFEFF/, ''));
        }
        assert.equal(report.validator_exit.code, 0, 'Artifact verification failed');
        report.validation = JSON.parse(await readFile(join(stage, 'validation.json'), 'utf8'));
        assert.equal(report.validation.status, 'verified');
        assert.equal(report.validation[sourceKey].ticks, native.envelope.ticks);
        assert.equal(report.validation['30hz'].ticks, Math.ceil(native.envelope.ticks / stride));
        report.status = 'simulation_and_artifacts_verified';
      } finally { closeSync(validationLog); }
      report.timing.validation_seconds = (performance.now() - verificationStarted) / 1000;
    }
    if (profile.port === 'beta5' && profile.exporter_revision >= 11 && !values['client-view']) {
      report.client_diagnostics = await exportDiagnostics(join(work, 'input.h1film'),
        join(stage, 'candidate', 'client-diagnostics.h1diag'), {
          film_sha256: filmHash, raw_map_sha256: mapHash, engine_profile: profile.id,
          source_tick_count: native.envelope.ticks, source_tick_rate: profile.tick_rate,
        });
    }
    if(['beta6','beta7','beta8', 'beta9'].includes(profile.port)&&!values['client-view']) {
      const matchStarted = performance.now();
      if (matchConversion) {
        const result = await matchConversion;
        if (!result.ok) throw result.error;
        report.match_tracks = result.value;
      } else {
        report.match_tracks=await convertMatchTracks(stage,values,report,convertFilm,started+timeout,preparedMatch);
        preparedMatch = undefined;
      }
      report.timing.match_wait_seconds = (performance.now() - matchStarted) / 1000;
      assert.ok(!expired,'Match conversion timed out');
    }
    if (values.analytics && request.sniper_evidence) {
      const supplements=values['shooter-sources'] ? await verifyShooterSources(
        stage,values,report,convertFilm,started+timeout) : [];
      encoding.native_analytics.sniper = await buildSniperKills(stage, values.film, encoding,
        Boolean(report.match_tracks), profile.exporter_revision,supplements);
      if (feedWeapons) encoding.native_analytics.sniper = applySniperFeed(
        encoding.native_analytics.sniper, encoding.native_analytics.combat, feedWeapons, profile.exporter_revision);
    }
    if (analyticsRevision === 5 || (values.analytics && profile.exporter_revision >= 32))
      await save(encodingPath,encoding);
    report.timing.total_seconds = (performance.now() - totalStarted) / 1000;
    await save(join(stage, 'report.json'), report);
    await save(join(stage, 'candidate', 'report.json'), report);
    closeLogs();
    await rename(stage, values.output);
    return report;
  } catch (error) {
    hostPlayback.resolve(false);
    kill();
    await Promise.all(completions);
    if (monitorDone) {
      await writeFile(join(stage, 'monitor.stop'), 'failed');
      await writeFile(join(stage, 'monitor.stop.validation'), 'failed');
      await monitorDone;
    }
    const encoderFailure=await readFile(join(stage, 'encode.log'), 'utf8');
    if (!expired && canVerifyRejectedClient(profile, values, report, encoderFailure)) {
      // Drain the same engine's export to the null device: never turn a roster
      // rejection into a playable world, and never infer desync from that error.
      // The original deadline and signal handlers still bound this extra run.
      const logPath = join(stage, 'client-verification.log');
      const logFd = openSync(logPath, 'wx'), sink = openSync(devNull, 'w');
      const verificationEnv = {...environment};
      verificationEnv.H1_EXPORT_METRICS = join(work, 'client-verification-metrics.json');
      try {
        assert.ok(!expired, 'Client verification timed out or was interrupted');
        let capture, captured;
        if (profile.exporter_revision >= 43) {
          const command = matchEngine && profile.exporter_revision >= 45 ? 'capture-sniper-zoom' : 'capture-sniper';
          capture = spawn(values.encoder, [command, String(native.envelope.ticks),
            join(stage,'verified-sniper.ndjson')], {cwd:work,windowsHide:true,stdio:['pipe',logFd,logFd]});
          captured = completion(capture);
          capture.stdin.on('error', () => kill());
          if (process.platform === 'linux') capture.stdin._handle?.setBlocking(true);
        }
        const child = spawn(process.execPath, engineArgs, {cwd: work,
          env: verificationEnv, windowsHide: true, stdio: ['ignore', logFd, logFd, capture?.stdin ?? sink],
          timeout: Math.max(1, Math.floor(timeout - (performance.now() - started))),
          killSignal: 'SIGKILL'});
        report.client_verification_exit = await completion(child);
        if (capture) capture.stdin.end();
        if (captured) assert.equal((await captured).code,0,'Incomplete sniper verification stream');
      } finally { closeSync(logFd); closeSync(sink); }
      assert.ok(!expired, 'Client verification timed out or was interrupted');
      assert.equal(await sha256(join(work, 'input.h1film')), filmHash, 'Client source changed');
      assert.equal(await sha256(join(work, 'maps', native.envelope.map + '.map')), mapHash, 'Client map changed');
      const verificationLog=await readFile(logPath, 'utf8');
      const failure = report.client_verification_exit.code === 0
        && completedClientDesync(verificationLog, native.envelope);
      if (failure) {
        report.client_verification_failure = failure;
        error = new ClientDesync(failure, error);
      } else if (report.client_verification_exit.code===0 && request.client_roster_evidence) {
        const roster=completedClientRosterMismatch(verificationLog,native.envelope,encoderFailure);
        if(roster) {
          report.client_verification_failure=roster;
          error=new ClientRosterMismatch(roster,error);
        }
      }
    }
    const desync = clientDesyncEvidence(error);
    if (!expired && !values.povRecovery && values['embedded-match'] && profile.exporter_revision >= 45 && desync?.network_refused) {
      const film = join(work,'input.h1film');
      const {before,checks} = await samplesBeforeMismatch(film,native.envelope,desync.first_mismatch_update);
      const ticks = before + 1;
      if (before > 0 && checks > 0) {
        let applications = 0;
        await readEnvelope(film,{...envelopeOptions,observeRecord:(frame,type)=>{
          if (frame < native.envelope.first_update + ticks && ![3,9,13,14,15,81,82].includes(type)) applications++;
        }});
        const prefixArgs = [...engineArgs];
        prefixArgs[prefixArgs.indexOf('--ticks') + 1] = String(ticks);
        const logPath=join(stage,'sniper-prefix.log'), log=openSync(logPath,'wx');
        try {
          const capture=spawn(values.encoder,['capture-sniper-zoom',String(ticks),join(stage,'sniper-prefix.ndjson')],
            {cwd:work,windowsHide:true,stdio:['pipe',log,log]});
          const captured=completion(capture);
          capture.stdin.on('error',()=>{});
          if (process.platform==='linux') capture.stdin._handle?.setBlocking(true);
          const child=spawn(process.execPath,prefixArgs,{cwd:work,windowsHide:true,stdio:['ignore',log,log,capture.stdin],
            env:{...environment,H1_EXPORT_METRICS:join(work,'sniper-prefix-metrics.json')},
            timeout:Math.max(1,Math.floor(timeout-(performance.now()-started))),killSignal:'SIGKILL'});
          const engine=await completion(child);
          capture.stdin.end();
          const encoder=await captured;
          const output=await readFile(logPath,'utf8');
          if (!expired && engine.code===0 && encoder.code===0
              && output.includes(`[film] played ${ticks} ticks of`)
              && output.includes(`[film] self-check: 0 seed mismatches, 0 of ${checks} hash samples differed,`)
              && output.includes(`[film] network changes put back: ${applications}, 0 refused`)
              && output.includes('[film] VERDICT: clean -- every replayed tick matched the recording')
              && await sha256(film)===filmHash) {
            await save(join(stage,'sniper-prefix.json'),{source_sha256:filmHash,before,checks,applications});
          }
        } finally { closeSync(log); }
      }
    }
    report.status = 'failed';
    report.error = error.message;
    report.wall_seconds = (performance.now() - started) / 1000;
    await save(join(stage, 'report.json'), report);
    if (!expired && !opening && ['beta8', 'beta9'].includes(profile.port) && profile.exporter_revision >= OPENING_GRENADES_EXPORTER &&
        values['trusted-local'] && !values['client-view'] && playbackFilm === 'authoritative.h1film' &&
        (report.engine_exit?.code !== 0 || !report.simulation)) {
      const log = await readFile(join(stage,'playback.log'),'utf8');
      if (log.includes('FILM DESYNCED AT UPDATE'))
        error = new OpeningInventoryDesync(stage,values,native.envelope,filmHash,log,error);
    }
    throw new Error(`${error.message}\nDiagnostics: ${stage}`, { cause: error });
  } finally {
    // A failed host must not leave client children running past this conversion.
    if (matchConversion) await matchConversion;
    clearTimeout(timer);
    process.off('SIGINT', interrupted);
    process.off('SIGTERM', interrupted);
    closeLogs();
  }
}
