import assert from 'node:assert/strict';
import test from 'node:test';
import {auditJoins} from '../joins.mjs';

const mask = (tick, value) => [tick, 3, value];
const quit = (tick, seat) => [tick, 4, seat];
const join = (tick, handle, name) => [tick, 7, handle, name];

function film(records, extra = {}, {flags = 10, capped = 0, first = 0} = {}) {
  const job = {frames: 88541, rate: 120, protocol: 9871, initial: 4, mask: 3,
    roster: ['JWEIGY', 'MOMMY', 'Stumpy', 'Prancer', 'D.K.'], ...extra};
  // One block per record deliberately splits a JOIN and its matching mask.
  const blocks = records.map(([tick, kind, value, name]) => {
    const length = {3: 4, 4: 8, 7: 36}[kind];
    const b = Buffer.alloc(24 + 8 + length);
    [8 + length, 8 + length, tick, tick, 1, 0, tick, (length << 16) | kind, value]
      .forEach((v, i) => b.writeUInt32LE(v, 4 * i));
    if (name) b.write(name, 44, 'utf16le');
    return b;
  });
  const net = Buffer.concat([Buffer.alloc(32), ...blocks]);
  [0x54454e46, 2, 32, blocks.length, net.length - 32 - blocks.length * 24, capped,
    blocks.length, net.length - 32].forEach((v, i) => net.writeUInt32LE(v, 4 * i));
  const header = Buffer.alloc(504);
  for (const [at, value] of [[0,0x314d4c46],[4,3],[8,job.protocol],[12,job.rate],[28,flags],
    [40,first],[44,job.frames],[64,504],[448,600],[452,net.length]]) header.writeUInt32LE(value, at);
  const read = async (at, n) => {
    assert.ok(at === 0 && n === 504 || at === 600 && n === net.length);
    return at === 0 ? header : net;
  };
  return auditJoins(job, read);
}

const weld = [mask(0, 3), quit(34353, 3), join(34486, 0xec740003, 'D.K.'), mask(34486, 11)];
const proof = {slot: 4, name: 'D.K.', tick: 34486, handle: 0xec740003, before: 3, after: 11};

test('Weld: the new participant inherits a bot seat, never the bot identity', async () => {
  assert.deepEqual(await film(weld), {humans: [proof]});
});

test('an open seat and simultaneous joins use logical slots in physical order', async () => {
  for (const protocol of [9839, 9844, 9848, 9871]) {
    const result = await film([mask(0, 3), quit(10, 2), join(20, 0xec750004, 'P2'),
      join(20, 0xec740002, 'P1'), mask(20, 23)],
    {rate: 30, protocol, roster: ['A','B','C','D','P1','P2']});
    assert.deepEqual(result.humans.map(p => [p.slot, p.name]), [[4, 'P1'], [5, 'P2']]);
  }
});

test('a later remote occupant cannot turn a refill bot into a human, even with the same name', async () => {
  const result = await film([mask(0, 3), quit(10, 3), join(20, 0xec740003, 'Goat'),
    quit(30, 3), join(40, 0xec750003, 'Goat'), mask(40, 11),
    quit(50, 3), mask(50, 3), join(60, 0xec760003, 'Goat')],
  {roster: ['A','B','C','D','Goat','Goat','Goat']});
  assert.deepEqual(result.humans.map(p => [p.slot, p.tick]), [[5, 40]]);
});

test('abstain on absent or contradictory evidence, stale names and wrong tracks', async () => {
  for (const records of [weld.slice(1), weld.slice(0, -1), [...weld, mask(34486, 3)],
    [mask(0, 3), ...weld.slice(2)], [mask(0, 1), ...weld.slice(1)],
    [mask(0, 3), quit(10, 3), mask(15, 11), ...weld.slice(2)],
    [...weld.slice(0, -1), mask(34487, 11)], [...weld.slice(0, -1), mask(34486, 7)]]) {
    assert.deepEqual(await film(records), {humans: []});
  }
  for (const options of [{flags: 0}, {flags: 74}, {first: 1}, {capped: 1}]) {
    assert.deepEqual(await film(weld, {}, options), {humans: []});
  }
  assert.deepEqual(await film(weld, {roster: ['A','B','C','D','Other']}), {humans: []});
  await assert.rejects(film(weld, {protocol: 9999}));
});
