import assert from 'node:assert/strict';
import {open} from 'node:fs/promises';

const NONE = 0xffffffff;
const DAMAGE = 0x6a707421, EFFECT = 0x65666665, PROJECTILE = 0x70726f6a, GLOBALS = 0x6d617467;

// PC v7 and MCC v13 cache_file_tag_instance, game_globals_grenade and projectile/effect
// definitions. A map can change every tag path and every material response.
export function grenadeTags(data) {
  const u = at => data.readUInt32LE(at), count = u(12), base = u(0) - 40;
  assert.ok(count > 0 && count <= 65536 && 40 + count * 32 <= data.length);
  function pointer(address, bytes) {
    const at = address - base;
    assert.ok(at >= 0 && at <= data.length - bytes, 'Map tag pointer outside tag data');
    return at;
  }
  function tag(handle) {
    const at = 40 + (handle & 65535) * 32;
    assert.ok((handle & 65535) < count && u(at + 12) === handle, 'Invalid map tag handle');
    return at;
  }
  function block(at, stride) {
    const length = u(at);
    assert.ok(length <= 1024, 'Oversized grenade tag block');
    if (!length) return [];
    const start = pointer(u(at + 4), length * stride);
    return Array.from({length}, (_, i) => start + i * stride);
  }
  function walk(handle, visited, damages) {
    if (handle === NONE || visited.has(handle)) return;
    assert.ok(visited.size < 4096, 'Oversized grenade effect graph');
    visited.add(handle);
    const entry = tag(handle), group = u(entry);
    if (group === DAMAGE) { damages.add(handle); return; }
    if (group !== EFFECT && group !== PROJECTILE) return;
    const at = pointer(u(entry + 20), group === EFFECT ? 64 : 588);
    if (group === EFFECT) {
      for (const event of block(at + 0x34, 68)) for (const part of block(event + 0x2c, 104)) {
        // Visual parts can retain unresolved handles. Only these classes deal
        // damage directly or create another projectile or damage effect.
        if ([DAMAGE, EFFECT, PROJECTILE].includes(u(part + 0x18)))
          walk(u(part + 0x24), visited, damages);
      }
    } else {
      const projectile = at + 0x17c;
      for (const ref of [0x10, 0x30, 0x78, 0x98, 0xa8]) walk(u(projectile + ref + 12), visited, damages);
      for (const material of block(projectile + 0xc4, 160))
        for (const ref of [4, 0x3c, 0x68]) walk(u(material + ref + 12), visited, damages);
    }
  }
  const globals = [];
  for (let i = 0; i < count; i++) if (u(40 + i * 32) === GLOBALS) globals.push(40 + i * 32);
  assert.equal(globals.length, 1, 'Expected one game globals tag');
  const address = pointer(u(globals[0] + 20), 0x134);
  const possible = new Set(), direct = new Map(), grenades = new Set();
  for (const grenade of block(address + 0x128, 68)) {
    const handle = u(grenade + 0x40), entry = tag(handle);
    assert.equal(u(entry), PROJECTILE);
    grenades.add(handle);
    const projectile = pointer(u(entry + 20), 588) + 0x17c;
    const materials = block(projectile + 0xc4, 160);
    if (!materials.some(at => data.readInt16LE(at + 2) === 4 || data.readInt16LE(at + 0x24) === 4)) continue;
    walk(handle, new Set(), possible);
    const field = projectile + 0x98 + 12, damage = u(field);
    if (damage === NONE) continue;
    const instance = tag(damage);
    if (u(instance) !== DAMAGE) continue;
    // Positive even for a remote damage report only if the entire map has
    // exactly one use of the damage handle, the attached-parent damage field.
    const needle = Buffer.alloc(4);
    needle.writeUInt32LE(damage);
    let unique = true;
    for (let i = data.indexOf(needle); i >= 0; i = data.indexOf(needle, i + 1)) {
      if (i % 4 === 0 && i !== field && i !== instance + 12) { unique = false; break; }
    }
    if (unique) direct.set(damage, handle);
  }
  return {possible, direct, grenades};
}

export async function readGrenadeTags(file) {
  const stream = await open(file, 'r');
  try {
    const header = Buffer.alloc(24);
    assert.equal((await stream.read(header, 0, 24, 0)).bytesRead, 24);
    assert.equal(header.toString('ascii', 0, 4), 'daeh');
    const version = header.readUInt32LE(4);
    assert.ok(version === 7 || version === 13, 'Unsupported map cache');
    const offset = header.readUInt32LE(16), size = header.readUInt32LE(20);
    assert.ok(size >= 40 && size <= 128 * 1024 * 1024 && offset + size <= (await stream.stat()).size);
    const data = Buffer.alloc(size);
    for (let n = 0; n < size;) {
      const {bytesRead} = await stream.read(data, n, size - n, offset + n);
      assert.ok(bytesRead > 0, 'Truncated map tag data');
      n += bytesRead;
    }
    if (version === 13) assert.equal(data.readUInt32LE(0), 0x50000028, 'Invalid MCC tag base');
    return grenadeTags(data);
  } finally { await stream.close(); }
}
