import assert from 'node:assert/strict';

const maps = new Map();
const normal = 'weapons/rocket launcher/rocket launcher';
export const longshot = normal+' longshot';
export const melee = 'characters/cyborg/melee';
export const rocket = 'weapons/rocket launcher/explosion';
export const bullet = 'weapons/sniper rifle/sniper bullet';

// Decode the selected cache file's tag references. Damage names alone cannot
// identify the default melee, the two falling effects or a shared projectile.
export async function mapEvidence(ref,read) {
  if (maps.has(ref.sha256)) return maps.get(ref.sha256);
  const header=await read(0,32);
  const offset=header.readUInt32LE(16), size=header.readUInt32LE(20);
  if (size<40 || size>64*1024*1024 || offset+size>ref.size_bytes) return null;
  const data=await read(offset,size);
  const u=at=>data.readUInt32LE(at);
  const base=u(0)-40, count=u(12);
  assert.ok(base>0 && count>0 && count<=65535 && 40+count*32<=size);
  const address=ptr=>{
    assert.ok(ptr>=base && ptr<base+size);
    return ptr-base;
  };
  const block=(at,stride)=>{
    const n=u(at);
    if (!n) return [];
    const start=address(u(at+4));
    assert.ok(n<=1024 && start+n*stride<=size);
    return Array.from({length:n},(_,i)=>start+i*stride);
  };
  const damage=new Map(), launchers=new Map(), meleeIds=new Set(), falls=new Map();
  for (let at=40;at<40+count*32;at+=32) {
    const group=u(at),id=u(at+12);
    if (![0x6a707421,0x77656170,0x62697064,0x6d617467].includes(group)) continue;
    const start=address(u(at+16)),end=data.indexOf(0,start);
    if (end<=start || end-start>240) continue;
    const name=data.toString('latin1',start,end).toLowerCase().replaceAll('\\','/');
    if (group===0x6a707421) {
      assert.ok(!damage.has(id));
      damage.set(id,name);
    } else if (group===0x62697064) {
      meleeIds.add(u(address(u(at+20))+380+268+12));
    } else if (group===0x6d617467 && name==='globals/globals') {
      for (const fall of block(address(u(at+20))+0x188,152)) {
        falls.set(u(fall+28),'globals/falling');
        falls.set(u(fall+56),'globals/distance');
      }
    } else if (group===0x77656170 && name===longshot) {
      launchers.set(id,block(address(u(at+20))+776+500,276).map(t=>u(t+148+12)));
    }
  }
  const result={damage,falls,meleeIds,launchers};
  if (maps.size>=128) maps.clear();
  maps.set(ref.sha256,result);
  return result;
}
