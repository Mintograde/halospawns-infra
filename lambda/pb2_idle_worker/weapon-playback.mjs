import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtemp, mkdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ports = new Map([
  ['h1-performance-beta3-p45-wasm-v1', 'beta3'],
  ['h1arena-197bb65c-p9111-wasm-v1', 'h1arena'],
  ['h1-performance-beta4-p9803-wasm-v1', 'beta4'],
  ['h1-performance-beta5-p9818-wasm-v1', 'beta5'],
  ['h1-performance-beta6-p9839-wasm-v1', 'beta6'],
  ['h1-performance-beta7-p9844-wasm-v1', 'beta7'],
  ['h1-performance-beta8-p9848-wasm-v1', 'beta8'],
  ['h1-performance-beta9-p9871-wasm-v1', 'beta9']
]);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function verifiedObservations(log, deaths, first, frames, samples) {
  const checks = [...log.matchAll(/self-check: (\d+) seed mismatches?, (\d+) of (\d+) hash samples? differed, (\d+) control push/g)];
  const played = [...log.matchAll(/\[film\] played (\d+) ticks? of/g)];
  if (checks.length !== 1 || played.length !== 1 || Number(played[0][1]) !== frames ||
      !samples || checks[0][1] !== '0' || checks[0][2] !== '0' || Number(checks[0][3]) !== samples ||
      !Number(checks[0][4]) || !log.includes('[film] VERDICT: clean') || log.includes('DESYNC') ||
      /network changes put back: \d+, [1-9]\d* refused/.test(log)) return null;
  const observations = [];
  for (const line of log.split(/\r?\n/)) {
    if (!line.startsWith('[weapon] ')) continue;
    if (!/^\[weapon\](?: -?\d+){10}$/.test(line)) return null;
    const [clock,kind,killer,victim,unit,valid,owner,object,damage_tag,swing] =
      line.slice(9).split(' ').map(Number);
    const d = deaths[observations.length];
    if (!d || d.source_tick !== clock-first || d.victim_slot !== victim ||
        (d.killer_slot ?? -1) !== killer ||
        d.kind !== ['kill','betrayal','suicide','environment','unknown'][kind]) return null;
    observations.push({death:d,unit,valid:valid===1,owner:owner===-1?null:owner,object,damage_tag,
      swing,host_tick:clock,index:observations.length});
  }
  return observations.length === deaths.length ? observations : null;
}

// Only the pinned host world is simulated. Keep the child environment isolated
// from the service credentials and use a fresh private directory for every film.
export async function playback(job, header, read, readMap,
  root=fileURLToPath(new URL('./replay/engines',import.meta.url)), timeout=150000) {
  const port=ports.get(job.profile);
  if (!port || timeout<10000) return null;
  const match=header.readUInt32LE(64)===536 && header.toString('ascii',504,508)==='MTCH';
  const offset=match ? header.readUInt32LE(512) : 0;
  const length=match ? header.readUInt32LE(516) : job.film.size_bytes;
  if (length+job.map.size_bytes > 440*1024*1024 || length<480) return null;
  const host=await read(offset,length);
  if (digest(host)!==(match ? job.host_sha256 : job.film.sha256)) return null;
  const scenario=host.toString('latin1',128,256).split('\0')[0];
  if (!/^[- a-zA-Z_0-9.'()]+$/.test(scenario) || scenario==='.' || scenario==='..') return null;
  const first=host.readUInt32LE(40), frames=host.readUInt32LE(44), end=host.readUInt32LE(48);
  if (end+8>length || !frames || frames>432000) return null;
  const samples=host.readUInt32LE(end+4);
  const map=await readMap(0,job.map.size_bytes);
  if (digest(map)!==job.map.sha256) return null;
  const cwd=await mkdtemp(join(tmpdir(),'weapon-'));
  try {
    await mkdir(join(cwd,'maps'));
    await writeFile(join(cwd,'maps',scenario+'.map'),map);
    await writeFile(join(cwd,'input.h1film'),host);
    const output=spawnSync(process.execPath,[join(root,port,'h1-film.cjs'),'--film','input.h1film',
      '--deterministic','--ticks',String(frames+10),'--dump',process.platform==='win32'?'NUL':'/dev/null'],{
      cwd,windowsHide:true,timeout,killSignal:'SIGKILL',encoding:'utf8',maxBuffer:12*1024*1024,
      stdio:['ignore','pipe','pipe','ignore'],env:{
        BLAMPC_FILM_RING:'0',BLAMPC_FILM_KEYFRAME_TICKS:'432001',BLAMPC_FILM_START_HOST:'1',
        BLAMPC_FILM_VIEW_DELIVERED:'1',BLAMPC_LOG_FILE:'0',H1_EXPORT_HANDLE:'3'
      }
    });
    if (output.error) throw output.error;
    if (output.status!==0) return null;
    return verifiedObservations(output.stdout+'\n'+output.stderr,job.deaths,first,frames,samples);
  } finally {
    await rm(cwd,{recursive:true,force:true});
  }
}
