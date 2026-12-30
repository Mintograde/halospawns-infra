import assert from 'node:assert/strict';
import { constants } from 'node:fs';
import { copyFile, open } from 'node:fs/promises';

const MAX_CLIENT_LOBBY_BOTS = 15;

function parseSettings(settings, label) {
  const fields = new Map();
  let section = '', countOffset;
  for (const {0: line, index} of settings.matchAll(/[^\n]+/g)) {
    const heading = line.trim().match(/^\[([^\]]+)\]$/);
    if (heading) section = heading[1].toLowerCase();
    const field = line.match(/^\s*(bots|bot_skill|bot_teams)\s*=\s*(.*?)\s*$/id);
    if (section !== 'tuning' || !field) continue;
    const key = field[1].toLowerCase();
    assert.ok(!fields.has(key), `Duplicate ${label} bot setting`);
    fields.set(key, field[2]);
    if (key === 'bots') countOffset = index + field.indices[2][0];
  }
  return {fields, countOffset};
}

// Client films can save a lobby count for every slot except the recorder's.
// Network playback takes its participants from the roster. Only a local game
// creates players from this count, with twelve seats including human players.
export function localBotCount(settings, {beta, network, clientView, players, marker, textSettings = false}) {
  const label = beta === 6 ? 'Beta 6.1' : `Beta ${beta}`;
  const {fields} = parseSettings(settings, label);
  const declared = fields.get('bots') ?? '0';
  const count = textSettings ? Number(declared) : (marker ?? 0);
  const limit = clientView ? MAX_CLIENT_LOBBY_BOTS : 11;
  assert.ok(Number.isInteger(count) && count >= (marker === undefined ? 0 : 1) && count <= limit
    && (network || players + count <= 12), `Invalid ${label} bot roster`);
  assert.equal(declared, String(count), `${label} bot count differs from recorded settings`);
  if (count) {
    assert.match(fields.get('bot_skill') ?? '', beta >= 8 ? /^[0-4]$/ : /^[0-3]$/, `Invalid ${label} bot skill`);
    const teams = (fields.get('bot_teams') ?? '').split(',').map(team => team.trim());
    const validTeam = beta === 9 ? /^(auto|[0-3])$/i : /^(auto|[01])$/i;
    assert.ok(teams.length <= limit && teams.every(team => validTeam.test(team)), `Invalid ${label} bot teams`);
  }
  return network ? 0 : count;
}

// Beta 5 and the first Beta 6 exporter still create local bots during client
// playback. They load the count from [tuning] and use the four-byte marker
// only to identify the options layout. Keep the original for all source checks.
export async function stageLegacyClient(input, output, envelope, exporterRevision) {
  if (envelope.recording_kind !== 'client-view' || !envelope.network) return;
  const beta5 = envelope.protocol_revision === 9818;
  if (!beta5 && !(envelope.protocol_revision === 9839 && exporterRevision === 14)) return;
  const optionsSize = beta5 ? 13152 : 13324;
  const source = await open(input, 'r');
  let count, position;
  try {
    const read = async (at, size) => {
      const bytes = Buffer.alloc(size);
      assert.equal((await source.read(bytes, 0, size, at)).bytesRead, size);
      return bytes;
    };
    const header = await read(0, 84);
    if (header.readUInt32LE(16) === optionsSize) return;
    assert.equal(header.readUInt32LE(16), optionsSize + 4);
    count = (await read(header.readUInt32LE(72) + optionsSize, 4)).readUInt32LE(0);
    const start = header.readUInt32LE(76), size = header.readUInt32LE(80);
    assert.ok(count > 0 && count <= MAX_CLIENT_LOBBY_BOTS && size > 0 && size <= 1024 * 1024);
    // One character per byte keeps the position exact even after non-ASCII lines.
    const {fields, countOffset} = parseSettings((await read(start, size)).toString('latin1'), 'client');
    assert.equal(fields.get('bots'), String(count));
    position = start + countOffset;
  } finally { await source.close(); }

  await copyFile(input, output, constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE);
  const playback = await open(output, 'r+');
  try {
    // Select the unmarked layout and leave all section offsets unchanged.
    const size = Buffer.alloc(4);
    size.writeUInt32LE(optionsSize);
    assert.equal((await playback.write(size, 0, 4, 16)).bytesWritten, 4);
    const zero = Buffer.from('0'.padEnd(String(count).length));
    assert.equal((await playback.write(zero, 0, zero.length, position)).bytesWritten, zero.length);
  } finally { await playback.close(); }
  return count;
}
