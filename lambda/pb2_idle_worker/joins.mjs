import assert from 'node:assert/strict';
import {scanHostNetwork} from './host-network.mjs';

// A hosted bot can take a free seat in a running match. Only a remote
// human turns on that physical seat's bit in the host's FNET drop mask.
// A JOIN alone, a familiar name or a later occupant's bit is insufficient.
export async function auditJoins(job, read) {
  const {initial, mask, frames, roster} = job;
  assert.ok([9839, 9844, 9848, 9871].includes(job.protocol));
  assert.ok(Number.isInteger(initial) && initial >= 1 && initial < 16);
  assert.ok(Number.isInteger(mask) && mask >= 0 && mask < 2 ** initial);
  const humans = [], handles = new Set(), joins = [];
  let occupied = (1 << initial) - 1, slot = initial;
  let tick = -1, before, after, quits = 0, ambiguous = false;
  function finishTick() {
    if (tick === 0 && (after !== mask || joins.length || quits)) ambiguous = true;
    // hs_register_players allocates logical participants in physical slot
    // order as new handles appear. Reusing a seat creates a new participant.
    joins.sort((a, b) => a.seat - b.seat);
    for (const {handle, seat, name} of joins) {
      const bit = 1 << seat;
      if ((occupied | quits) & bit || handles.has(handle) || slot >= 16) ambiguous = true;
      handles.add(handle);
      occupied |= bit;
      if (before !== undefined && !(before & bit) && (after & bit) && tick < frames
          && name && roster[slot] === name) {
        humans.push({slot, name, handle, tick, before, after});
      }
      slot++;
    }
    occupied &= ~quits;
    if (after !== undefined) before = after;
    after = undefined;
    quits = 0;
    joins.length = 0;
  }
  const available = await scanHostNetwork(job, read, (time, kind, raw, at, length) => {
    if (ambiguous || (kind !== 3 && kind !== 4 && kind !== 7)) return;
    if (tick !== time) {
      finishTick();
      if (tick === -1 && time !== 0) ambiguous = true;
      tick = time;
    }
    if (kind === 3) {
      assert.equal(length, 4);
      const value = raw.readUInt32LE(at);
      if (value > 65535 || (after !== undefined && after !== value)) ambiguous = true;
      after = value;
    } else if (kind === 4) {
      assert.equal(length, 8);
      const seat = raw.readUInt32LE(at);
      if (seat >= 16 || !(occupied & (1 << seat))) ambiguous = true;
      quits |= 1 << seat;
    } else {
      assert.equal(length, 36);
      const handle = raw.readUInt32LE(at), seat = handle & 65535;
      if (seat >= 16 || !(handle >>> 16) || slot + joins.length >= 16) ambiguous = true;
      const name = raw.toString('utf16le', at + 12, at + 36).split('\0', 1)[0].trim();
      joins.push({handle, seat, name});
    }
  });
  finishTick();
  if (!available || ambiguous || slot !== Object.keys(roster).length) return {humans: []};
  return {humans};
}
