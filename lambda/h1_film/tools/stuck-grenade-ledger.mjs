import {open} from 'node:fs/promises';
import {readHostLedger} from '../runtime/format3-diagnostics.mjs';
import {rows} from '../runtime/gameplay-source.mjs';
import {readEnvelope} from '../runtime/film.mjs';

// The simulation numbers every applied network damage record. This sparse
// projection supplies the same complete per-tick sequence to bindGameplayDeals.
export async function originalGrenadeDeals(file) {
  const deals = [];
  await readEnvelope(file, {exporterRevision:60, observeRecord(clock, type, bytes) {
    if (type !== 2) return;
    const owner = bytes.readInt32LE(32);
    deals.push({kind:3, deal:deals.length+1, clock, physical:owner === -1 ? -1 : owner & 65535,
      unit:bytes.readInt32LE(0)});
  }});
  return deals;
}

// The outer MTCH header relocates these same original host sections. A raw
// ledger shortcut requires the complete selected opponent kill stream in the
// same clock and slots. A missing decision or reused slot falls back to replay.
export async function originalDeathObservations(file, combat) {
  const stream = await open(file, 'r');
  try {
    const h = Buffer.alloc(536);
    const {bytesRead} = await stream.read(h, 0, h.length, 0);
    if (bytesRead < 504 || h.readUInt32LE(0) !== 0x314d4c46 || h.readUInt32LE(28) & 64
        || ![504,536].includes(h.readUInt32LE(64))) return null;
    const offset = h.readUInt32LE(480), size = h.readUInt32LE(484), first = h.readUInt32LE(40);
    if (!offset || size < 88 || size > 128 * 1024 * 1024 || offset + size > (await stream.stat()).size) return null;
    const data = Buffer.alloc(size);
    for (let n = 0; n < size;) {
      const r = await stream.read(data, n, size - n, offset + n);
      if (!r.bytesRead) return null;
      n += r.bytesRead;
    }
    if (data.readUInt32LE(4) !== 5) return null;
    const ledger = readHostLedger(data, h.readBigUInt64LE(488).toString(16).padStart(16,'0'));
    const deaths = rows(ledger, 'ledger', 'deaths'), damage = rows(ledger, 'ledger', 'damage');
    if (!deaths || !damage) return null;
    const kills = deaths.filter(d => !(d.flags & 1) && d.credited !== 255 && d.credited !== d.victim);
    const selected = combat.deaths.filter(d => d.kind === 'kill');
    if (kills.length !== selected.length || kills.some((d,i) => (d.flags & 4)
      || d.host_tick - first !== selected[i].source_tick || d.credited !== selected[i].killer_slot
      || d.victim !== selected[i].victim_slot)) return null;
    const lethal = new Map();
    for (const d of damage) if (d.flags & 1) {
      const key = [d.host_tick,d.victim].join('/');
      lethal.set(key, lethal.has(key) ? null : d);
    }
    return {first, observations:kills.map(d => {
      const hit = lethal.get([d.host_tick,d.victim].join('/'));
      const agrees = hit && hit.attacker === d.owner && hit.object === d.object;
      return [d.host_tick,0,d.credited,d.victim,agrees ? hit.unit >>> 0 : 0xffffffff,
        agrees ? hit.damage_tag : 0xffffffff,agrees ? Number(hit.attacker === d.credited) : -1,0,0,0];
    })};
  } finally { await stream.close(); }
}
