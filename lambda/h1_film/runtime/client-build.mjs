// Unrecognized clients remain unavailable unless a recipe explicitly admits a
// reviewed recording identity. An exception only selects the pinned engine;
// the unchanged source still has to pass every normal simulation check.
import {matchesProfile} from './build-identity.mjs';

export const EMPTY_CLIENT_BUILD_EXPORTER = 47;
export const CLIENT_TEXT_SETTINGS_EXPORTER = 49;
export const RECHECK_CLIENT_MATCH_EXPORTER = 51;
const emptyClientRules = {
  'h1-performance-beta8-p9848-wasm-v1': {source:'3194e680896cead7326c2a3fcb9e35e85de1d7cc', protocol:9848,
    revision:EMPTY_CLIENT_BUILD_EXPORTER, textSize:13368},
  'h1-performance-beta9-p9871-wasm-v1': {source:'79ed3f400cad7c0f19dacac77b3d1f67511aecbf', protocol:9871,
    revision:57, textSize:13628},
};

// The recorder's alternate options layout uses the same text playback path at
// either source rate. Older conversion recipes reviewed only the 120 Hz layout.
export function clientTextSettingsRate(revision, rate, protocol = 9848) {
  if (!Number.isSafeInteger(revision)) return undefined;
  if (protocol === 9871) return revision >= 57 && [30,120].includes(rate) ? rate : undefined;
  if (protocol !== 9848) return undefined;
  if (rate === 120 && revision >= CLIENT_TEXT_SETTINGS_EXPORTER) return rate;
  if (rate === 30 && revision >= 54) return rate;
}

// A zero-filled recorder label contains no source identity. Only the enclosing,
// already verified host can supply an engine to try for this embedded world.
export function hostForEmptyClientBuild(report, host, player) {
  const rule = emptyClientRules[report.engine_profile];
  const textRate = clientTextSettingsRate(report.exporter_revision, host.tick_rate, host.protocol_revision);
  if (!rule || !Number.isSafeInteger(report.exporter_revision) || report.exporter_revision < rule.revision
      || report.provenance.engine_source?.git_commit !== rule.source || !(report.simulation?.hash_checks > 0)
      || host.format !== 3 || host.protocol_revision !== rule.protocol
      || (host.tick_rate !== 30 && textRate === undefined)
      || !Number.isInteger(player) || player < 0 || player > 15
      || !/^[0-9a-f]{16}$/.test(host.match_id) || host.match_id === '0000000000000000') return undefined;
  return {match_id:host.match_id, map:host.map, player, ...(textRate ? {tick_rate:textRate} : {})};
}

export function matchesEmptyClientBuild(envelope, profile, playback) {
  const host = playback.verifiedClientHost;
  const rule = emptyClientRules[profile.id];
  return Boolean(rule && host && playback.embeddedClient === true && Number.isSafeInteger(playback.exporterRevision)
    && playback.exporterRevision >= rule.revision && profile.protocol_revision === rule.protocol
    && profile.source?.git_commit === rule.source && envelope.recording_kind === 'client-view'
    && envelope.build === '' && envelope.format === profile.format && envelope.protocol_revision === profile.protocol_revision
    && envelope.tick_rate === (host.tick_rate ?? 30)
    && (envelope.tick_rate === 30 || (playback.exporterRevision >= CLIENT_TEXT_SETTINGS_EXPORTER && envelope.tick_rate === 120))
    && (envelope.text_settings_options_bytes === undefined || (envelope.text_settings_options_bytes === rule.textSize
      && clientTextSettingsRate(playback.exporterRevision, envelope.tick_rate, rule.protocol) === envelope.tick_rate))
    && envelope.map === host.map && (envelope.match_id === host.match_id ||
      (playback.exporterRevision >= RECHECK_CLIENT_MATCH_EXPORTER && envelope.match_id === '0000000000000000'
        && host.match_check?.player === host.player && host.match_check.inputs > 0 && host.match_check.messages > 0))
    && envelope.recorded_own_player === host.player && (envelope.recorded_local_player_mask & (1 << host.player))
    && envelope.hash_samples > 0);
}

// --film-match-check prints the newly measured counts immediately before each
// indexed bake summary. The bake summary also echoes text stored in the film.
export function recheckedClientMatch(log, parts, part) {
  if (parts.some(p => /[\r\n]/.test(p.reason))) return null;
  const lines = log.split(/\r?\n/);
  const summaries = [];
  for (const [i, line] of lines.entries()) {
    if (line.startsWith('[bake] part ')) summaries.push(i);
  }
  const i = summaries[part.index];
  if (summaries.length !== parts.length || !lines[i]?.startsWith(`[bake] part ${part.index}, player ${part.player}: baked `)) return null;
  const counts = /^\[trust\] player (\d+): inputs: ([1-9]\d*) of \2 match from t\d+; messages: ([1-9]\d*) match \(\d+ states, \d+ off the table\) \(\d+ ms\)$/.exec(lines[i-1]);
  if (!counts || Number(counts[1]) !== part.player) return null;
  return {part_index:part.index, player:part.player, inputs:Number(counts[2]), messages:Number(counts[3])};
}

// Beta 8's film_classify can read both the settings and gametype from the
// recording's text when its raw options belong to another build.
export function playbackBuildMatches(log, envelope) {
  const marker = 'RECORDED BY ANOTHER BUILD';
  if (envelope.text_settings_options_bytes === undefined) return !log.includes(marker);
  const rule = Object.values(emptyClientRules).find(r => r.textSize === envelope.text_settings_options_bytes);
  if (!rule || (envelope.protocol_revision !== undefined && envelope.protocol_revision !== rule.protocol)) return false;
  const messages = log.split('\n').filter(line => line.includes(marker));
  return messages.length === 1 && messages[0].includes(
    marker + ` -- "unnamed", wire revision ${rule.protocol} (this build is ${rule.protocol}). Its settings were read from their TEXT,`)
    && log.includes(`[film] gametype: the film's own record of "${envelope.gametype}" (from its text)`);
}

export function compatibleClientBuild(envelope,profile,revision) {
  return Number.isSafeInteger(revision)&&revision>=23
    &&profile.id==='h1-performance-beta6-p9839-wasm-v1'
    &&profile.source?.git_commit==='86c52285a8ebe7d107bfafae64abe722b263cedf'
    &&profile.format===3&&profile.protocol_revision===9839&&profile.tick_rate===120
    &&envelope.recording_kind==='client-view'
    &&envelope.build==='2026-11-08 - ec92e0bb'
    &&['format','protocol_revision','tick_rate'].every(key=>envelope[key]===profile[key]);
}

export function unsupportedClientBuild(envelope,profile,revision,rule) {
  if(!['h1-performance-beta6-p9839-wasm-v1','h1-performance-beta7-p9844-wasm-v1', 'h1-performance-beta8-p9848-wasm-v1', 'h1-performance-beta9-p9871-wasm-v1'].includes(profile.id)||revision<22
    ||envelope.recording_kind!=='client-view'
    ||!['format','protocol_revision','tick_rate'].every(key=>envelope[key]===profile[key])
    ||typeof envelope.build!=='string'||!/^[\x20-\x7e]{1,63}$/.test(envelope.build)
    ||matchesProfile(profile,envelope,rule)||compatibleClientBuild(envelope,profile,revision))return null;
  return {reason:'unsupported_build',recorded_build:envelope.build,
    format:envelope.format,protocol_revision:envelope.protocol_revision,tick_rate:envelope.tick_rate};
}
