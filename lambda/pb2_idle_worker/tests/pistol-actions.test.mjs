import assert from 'node:assert/strict';
import test from 'node:test';
import {fnv1a} from '../../h1_film/runtime/format3-codec.mjs';
import {pistolActions, pistolAnimations, pistolInventory} from '../pistol-actions.mjs';

// A match part at a nonzero offset. Each array is a separate FTCK block.
// Player zero holds fire throughout, player one is the original recorder.
function film(...blocks) {
  let count=0, bytes=0;
  const data=blocks.map(block=>{
    const first=count;
    const raw=Buffer.concat(block.map(([players,flags=0,desired=0])=>{
      const n=19+30*players, b=Buffer.alloc(n+4);
      b.writeUInt16LE(n,1);
      b[4]=1;
      b.writeUInt32LE(count++,5);
      b[21]=players;
      if (players) b.writeUInt32LE(0x800,22);
      if (players>1) {
        b.writeUInt32LE(flags,52);
        b.writeInt16LE(desired,76);
      }
      b[3+n]=3;
      return b;
    }));
    const h=Buffer.alloc(32);
    [0x4b435446,raw.length,raw.length,0,bytes,first,block.length,fnv1a(raw)]
      .forEach((v,i)=>h.writeUInt32LE(v,i*4));
    bytes+=raw.length;
    return Buffer.concat([h,raw]);
  });
  const base=536, h=Buffer.alloc(504), b=Buffer.concat([Buffer.alloc(base),h,...data]);
  h.writeUInt32LE(120,12);
  h.writeUInt32LE(32,20);
  h.writeUInt32LE(b.length-base,48);
  h.writeUInt32LE(504,68);
  h[125]=1;
  const part={base,h,size:b.length-base,slot:1,pad:{count}};
  return {b,h,decode:(shots,events=[],equipped=new Set(),clock={first:83,end:83+count,jumps:[]})=>pistolActions(part,
    (at,n)=>b.subarray(at,at+n),clock,shots,events,{ready:35,melee:34,grenade:38},equipped)};
}

test('read the original client trigger by slot, preserving repeats across blocks and the initial clock',async()=>{
  const f=film([[2],[2,0x800]],[[0],[2],[1],[2,0x800]]);
  const bits=await f.decode([85,88]);
  assert.equal(bits.length,87);
  assert.equal(bits.subarray(82).join(''),'00110');
  assert.equal(await f.decode([83]),null); // Another player's action cannot fill in a shot.
  f.b[f.b.length-1]^=1;
  await assert.rejects(f.decode([85]),/FTCK checksum/);
  f.h[125]=0;
  assert.equal(await f.decode([85]),null);
});

test('frame repeats and equipment indices retain their game times across skipped ticks',async()=>{
  const f=film([[2,0x800,-1],[0]],[[0],[0],[2,0x800,0],[2]]);
  const clock={first:83,end:96,jumps:[{frame:2,tick:90},{frame:4,tick:94}]};
  const bits=await f.decode([84,90,94],[],new Set(),clock);
  assert.equal(bits.subarray(83).join(''),'1100000110010');
  const equipped=await f.decode([84,94],[],new Set([3]),clock);
  assert.equal(equipped.subarray(83).join(''),'1100000000010');
  const inv=pistolInventory(1,303);
  const object=Buffer.alloc(132), inventory=Buffer.alloc(64);
  object[1]=1;
  object[2]=1;
  object.writeUInt32LE(101,4);
  object.writeUInt32LE(303,8);
  inventory.writeUInt32LE(101,8);
  inv.observe(1,65,object,0,132);
  inv.discontinuity();
  inv.observe(3,69,inventory,0,64);
  assert.equal(inv.equipped.size,0);
});

test('a throw can outlast a jump but cannot use missing ticks as recovery',async()=>{
  const f=film([[2,0x800],...Array.from({length:40},()=>[0])]);
  const clock={first:83,end:324,jumps:[{frame:2,tick:285}]};
  const bits=await f.decode([320],[84],new Set(),clock);
  assert.equal(bits[84],1);
  assert.equal(bits[319],0); // 36 recorded updates since release, despite 236 game ticks.
  assert.equal(bits[320],1);
  const short=await f.decode([305],[84],new Set(),clock);
  assert.equal(short[304],1); // Fewer than 24 recorded ticks for recovery.
  const missing=await f.decode([320],[125],new Set(),clock);
  assert.equal(missing[319],1); // No frame for the supposed release.
});

test('only witnessed throws, weapon selections and melee edges block the held trigger',async()=>{
  const rest=Array.from({length:119},()=>[0]);
  for (const [flags,desired,grenades,blocked] of [
    [0x2800,0,[],false], // Grenade button with no grenade released.
    [0x800,0,[84],true],
    [0x880,0,[],true],
    [0x800,1,[],true],
    [0xc00,0,[],false] // Reload alone still allows buildup.
  ]) {
    const f=film([[2],[2,flags,desired],...rest]);
    const bits=await f.decode([203],grenades);
    assert.equal(bits[202],Number(!blocked));
    assert.equal(bits[203],1);
  }
});

test('a held respawn trigger can charge after inventory arrives while the selected slot is still delayed',async()=>{
  const {observe,equipped}=pistolInventory(1,303);
  const object=Buffer.alloc(132), inventory=Buffer.alloc(64);
  object[1]=1;
  object[2]=1;
  object.writeUInt32LE(101,4);
  object.writeUInt32LE(303,8);
  inventory.writeUInt32LE(101,8);
  observe(0,65,object,0,132);
  observe(2,69,inventory,0,64);
  observe(3,69,inventory,0,64);
  assert.deepEqual([...equipped],[2]);
  const f=film([[2,0x800,-1],[0],[0],[0],[0],[2,0x800,0]]);
  assert.equal((await f.decode([87],[],equipped)).subarray(83).join(''),'000111');
});

test('read the selected pistol animation graph and bound its references',()=>{
  const b=Buffer.alloc(2300), base=0x40000000, weapon=128;
  const graph=1400, set=1540, indices=1570, clips=1610;
  for (const [at,n] of [[12,1],[40,0x616e7472],[52,0x50000],[60,base+graph],
    [weapon+0x478,0x50000],[graph+0x48,1],[graph+0x4c,base+set],[set+16,17],
    [set+20,base+indices],[graph+0x74,3],[graph+0x78,base+clips]]) b.writeUInt32LE(n,at);
  for (const [index,type,length] of [[0,10,35],[1,13,45],[2,16,38]]) {
    b.writeInt16LE(index,indices+2*type);
    b.writeInt16LE(length,clips+180*index+0x22);
  }
  assert.deepEqual(pistolAnimations(b,base,weapon),{ready:35,melee:34,grenade:38});
  b.writeInt16LE(-1,indices+26);
  assert.equal(pistolAnimations(b,base,weapon).melee,0);
  assert.equal(pistolAnimations(b.subarray(0,clips+100),base,weapon),null);
  b.writeUInt32LE(0x60000,52);
  assert.equal(pistolAnimations(b,base,weapon),null);
});
