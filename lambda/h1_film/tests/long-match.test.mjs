import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceTickLimit} from '../runtime/film-limits.mjs';
import {readRawPad} from '../runtime/format3-pad.mjs';

test('extended source length is pinned to the Beta 9 exporter and recorded rate', () => {
  assert.equal(sourceTickLimit(9871, 120, 62), 540000);
  assert.equal(sourceTickLimit(9871, 30, 62), 135000);
  assert.equal(sourceTickLimit(9871, 120), 540000);
  assert.equal(sourceTickLimit(9871, 120, 61), 432000);
  assert.equal(sourceTickLimit(9848, 120, 62), 432000);
});

test('the long PAD reader retains its own bounds and the legacy one-hour ceiling', () => {
  for (const count of [432000, 432001, 540000, 540001]) {
    const raw = Buffer.alloc(64 + 14 * count);
    [0x31444150, 1, 64, 1, 14, count, 0, 0, 0, 16, 64, 64].forEach((word, i) => raw.writeUInt32LE(word, i * 4));
    for (const limit of [432000, 540000]) {
      if (count <= limit) assert.equal(readRawPad(raw, 8, limit).count, count);
      else assert.throws(() => readRawPad(raw, 8, limit), /Invalid pad coverage/);
    }
  }
});
