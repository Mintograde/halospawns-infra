import assert from 'node:assert/strict';
import {unpackMszip} from '../h1_film/runtime/adapters/beta5-v2-120.mjs';
import {unpackNetworkColumns} from '../h1_film/runtime/format3-codec.mjs';

// The match-end reader needs one boundary block. The roster reader needs the
// complete sequence of changes, including records split across adjacent blocks.
export async function scanHostNetwork({protocol,rate,frames,client=false}, read, visit, boundary = null) {
  const header = await read(0, 504);
  const word = offset => header.readUInt32LE(offset);
  assert.ok(word(0) === 0x314d4c46 && word(4) === 3 && word(8) === protocol);
  assert.ok([504, 536].includes(word(64)) && [30, 120].includes(rate));
  assert.ok(word(12) === rate && word(44) === frames);
  if (boundary === null && word(40) !== 0) return false;
  const flags = word(28), offset = word(448), size = word(452);
  if (!(flags & 2) || !(flags & 8) || Boolean(flags & 64) !== client || !size) return false;
  assert.ok(offset >= word(64) && size >= 32 && size <= 96 * 1024 * 1024 + 32);
  const bytes = await read(offset, size);
  // RNET references replace only object and unit states. Client clock
  // records are inline and can be checked without restoring the full part.
  const thin = client && bytes.readUInt32LE(0) === 0x54454e52;
  const head = thin ? 48 : 32;
  assert.ok((thin || bytes.readUInt32LE(0) === 0x54454e46)
    && bytes.readUInt32LE(4) === (thin ? 1 : 2)
    && bytes.readUInt32LE(8) === head && bytes.readUInt32LE(28) === size - head);
  if (bytes.readUInt32LE(20) !== 0) return false;

  const end = boundary === null ? null : word(40) + boundary;
  assert.ok(word(40) + frames <= 0xffffffff);
  let at = head, records = 0, rawBytes = 0, previous = -1;
  for (let i = 0; i < bytes.readUInt32LE(24); i++) {
    assert.ok(at + (thin ? 48 : 24) <= size);
    const original = bytes.readUInt32LE(at);
    const rawSize = thin ? bytes.readUInt32LE(at+24) : original;
    const packedSize = bytes.readUInt32LE(at + (thin ? 28 : 4));
    const first = bytes.readUInt32LE(at + 8), last = bytes.readUInt32LE(at + 12);
    const count = bytes.readUInt32LE(at + 16), stored = thin ? bytes.readUInt32LE(at+32) : 256;
    const encoding = stored & 256 ? bytes.readUInt32LE(at+20) : stored;
    assert.ok(rawSize <= original && original <= 16*1024*1024);
    at += thin ? 48 : 24;
    assert.ok(first >= previous && first <= last && last <= word(40) + frames);
    assert.ok(rawSize > 0 && rawSize <= 16 * 1024 * 1024 && packedSize > 0
      && at + packedSize <= size && count > 0 && count <= rawSize / 8 && encoding <= 3);
    assert.ok(rawBytes + original <= 512 * 1024 * 1024);
    if (end === null || (first <= end && end <= last)) {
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
        visit(tick - word(40), kind, raw, pos - length, length);
        prior = tick;
      }
      assert.equal(prior, last);
      assert.equal(pos, raw.length);
    }
    previous = last;
    at += packedSize;
    records += count;
    rawBytes += original;
  }
  assert.equal(at, size);
  assert.equal(records, bytes.readUInt32LE(12));
  assert.equal(rawBytes, bytes.readUInt32LE(16));
  return true;
}
