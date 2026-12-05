import assert from 'node:assert/strict';
import {unpackMszip} from '../h1_film/runtime/adapters/beta5-v2-120.mjs';
import {unpackNetworkColumns} from '../h1_film/runtime/format3-codec.mjs';

// Beta 9 records the host's explicit END GAME between ticks. A natural result
// goes straight into postgame. A later command cannot have ended active play.
export async function auditMatchEnd(job, read) {
  const header = await read(0, 504);
  const word = offset => header.readUInt32LE(offset);
  assert.ok(word(0) === 0x314d4c46 && word(4) === 3 && word(8) === 9871);
  assert.ok([504, 536].includes(word(64)) && [30, 120].includes(job.rate));
  assert.ok(word(12) === job.rate && word(44) === job.frames);
  assert.ok(Number.isInteger(job.end) && job.end >= 0 && job.end < job.frames);
  const flags = word(28), offset = word(448), size = word(452);
  if (!(flags & 2) || !(flags & 8) || flags & 64 || !size) return {status: 'unavailable'};
  assert.ok(offset >= word(64) && size >= 32 && size <= 96 * 1024 * 1024 + 32);
  const bytes = await read(offset, size);
  assert.ok(bytes.readUInt32LE(0) === 0x54454e46 && bytes.readUInt32LE(4) === 2
    && bytes.readUInt32LE(8) === 32 && bytes.readUInt32LE(28) === size - 32);
  if (bytes.readUInt32LE(20) !== 0) return {status: 'unavailable'};

  const end = word(40) + job.end;
  assert.ok(word(40) + job.frames <= 0xffffffff);
  let at = 32, records = 0, rawBytes = 0, previous = -1, forced = false;
  for (let i = 0; i < bytes.readUInt32LE(24); i++) {
    assert.ok(at + 24 <= size);
    const rawSize = bytes.readUInt32LE(at), packedSize = bytes.readUInt32LE(at + 4);
    const first = bytes.readUInt32LE(at + 8), last = bytes.readUInt32LE(at + 12);
    const count = bytes.readUInt32LE(at + 16), encoding = bytes.readUInt32LE(at + 20);
    at += 24;
    assert.ok(first >= previous && first <= last && last <= word(40) + job.frames);
    assert.ok(rawSize > 0 && rawSize <= 16 * 1024 * 1024 && packedSize > 0
      && at + packedSize <= size && count > 0 && count <= rawSize / 8 && encoding <= 3);
    if (first <= end && end <= last) {
      const packed = bytes.subarray(at, at + packedSize);
      const expanded = encoding & 1 ? unpackMszip(packed, rawSize) : packed;
      const raw = encoding & 2 ? unpackNetworkColumns(expanded, count) : expanded;
      assert.equal(raw.length, rawSize);
      let pos = 0, prior = first;
      for (let n = 0; n < count; n++) {
        assert.ok(pos + 8 <= raw.length);
        const tick = raw.readUInt32LE(pos), kind = raw.readUInt16LE(pos + 4);
        const length = raw.readUInt16LE(pos + 6);
        assert.ok(tick >= prior && tick <= last && (n !== 0 || tick === first));
        pos += 8 + length;
        assert.ok(pos <= raw.length);
        if (kind === 5) {
          assert.equal(length, 0);
          if (tick === end) forced = true;
        }
        prior = tick;
      }
      assert.equal(prior, last);
      assert.equal(pos, raw.length);
    }
    previous = last;
    at += packedSize;
    records += count;
    rawBytes += rawSize;
  }
  assert.equal(at, size);
  assert.equal(records, bytes.readUInt32LE(12));
  assert.equal(rawBytes, bytes.readUInt32LE(16));
  return forced ? {status: 'forced_end', source_tick: job.end} : {status: 'clear'};
}
