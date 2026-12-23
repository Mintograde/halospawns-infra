import assert from 'node:assert/strict';
import {S3Client,GetObjectCommand} from '@aws-sdk/client-s3';
import {LambdaClient,InvokeCommand} from '@aws-sdk/client-lambda';
import {decodeReplayDeltaChunk} from './replayDeltaCodec.mjs';
import {audit} from './lambda/pb2_idle_worker/audit.mjs';
import {inputProfiles} from './lambda/pb2_idle_worker/profiles.mjs';
import {auditWeapons} from './lambda/pb2_idle_worker/weapons.mjs';
import {auditSniper} from './lambda/pb2_idle_worker/sniper-accuracy.mjs';
import {auditMatchEnd} from './lambda/pb2_idle_worker/match-end.mjs';
import {auditJoins} from './lambda/pb2_idle_worker/joins.mjs';
import {auditPistol} from './lambda/pb2_idle_worker/pistol.mjs';

const s3 = new S3Client(), service = new LambdaClient();
async function control(schema, operation, fields = {}) {
  const response = await service.send(new InvokeCommand({FunctionName:process.env.API_ALIAS,
    Payload:Buffer.from(JSON.stringify({schema,operation,...fields}))}));
  assert.ok(!response.FunctionError,'Idle audit control failed');
  return JSON.parse(Buffer.from(response.Payload));
}

function reader(ref) {
  assert.ok(ref.s3_bucket === process.env.UPLOADS_BUCKET && ref.s3_version_id && ref.s3_version_id !== 'null');
  return async (at,n) => {
    assert.ok(Number.isSafeInteger(at) && Number.isSafeInteger(n) && at>=0 && n>0
      && n<=512*1024*1024 && at+n<=ref.size_bytes);
    const range = `bytes=${at}-${at+n-1}`;
    const r = await s3.send(new GetObjectCommand({Bucket:ref.s3_bucket,Key:ref.s3_key,
      VersionId:ref.s3_version_id,Range:range}));
    assert.equal(r.ContentRange,`bytes ${at}-${at+n-1}/${ref.size_bytes}`);
    assert.equal(r.VersionId,ref.s3_version_id);
    assert.equal(r.ContentLength,n);
    const bytes = Buffer.from(await r.Body.transformToByteArray());
    assert.equal(bytes.length,n);
    return bytes;
  };
}

async function run(context, schema, inspect, deadline, batchSize) {
  let checked = 0, failures = 0;
  while (context.getRemainingTimeInMillis() > deadline) {
    const {jobs} = await control(schema,'claim',{limit:batchSize});
    if (!jobs.length) break;
    for (const job of jobs) {
      if (context.getRemainingTimeInMillis() < 30000) return {checked,failures};
      try {
        const evidence = await inspect(job);
        const response = await control(schema,'complete',{lease:job.lease,evidence});
        if (response.accepted) checked++;
      } catch (error) {
        failures++;
        console.error(schema,job.game_id,error.name,error.message);
        await control(schema,'retry',{lease:job.lease});
      }
    }
  }
  return {checked,failures};
}

export async function handler(event,context) {
  const checkPistol = deadline => run(context,'halospawns.pb2Pistol.v1',
    job => auditPistol(job,reader(job.film),reader(job.map),
      job.host_film ? reader(job.host_film) : undefined),deadline,2);
  if (event?.task === 'pistol') return checkPistol(65000);
  // Give new game outcomes a turn even when input audits have a backlog.
  const checkEnds = deadline => run(context,'halospawns.h1FilmMatchEnd.v1',
    job => auditMatchEnd(job,reader(job.film)),deadline,4);
  if (event?.task === 'match-ends') return checkEnds(60000);
  const checkJoins = deadline => run(context,'halospawns.h1FilmJoins.v1',
    job => auditJoins(job,reader(job.film)),deadline,4);
  if (event?.task === 'joins') return checkJoins(60000);
  const checkSniper = deadline => run(context,'halospawns.h1SniperAccuracy.v1',
    job => auditSniper(job,reader(job.film),reader(job.map)),deadline,4);
  if (event?.task === 'sniper-accuracy') return checkSniper(60000);
  const checkWeapons = deadline => run(context,'halospawns.h1WeaponAudit.v1',
    job => auditWeapons(job,reader(job.film),reader(job.map),
      ()=>context.getRemainingTimeInMillis()),deadline,1);
  if (event?.task === 'weapons') return checkWeapons(190000);
  let weapons = {checked:0,failures:0};
  let sniper = {checked:0,failures:0};
  let ends = {checked:0,failures:0};
  let joins = {checked:0,failures:0};
  if (event?.task !== 'inputs') {
    try {
      ends = await checkEnds(270000);
    } catch (error) {
      console.error('Match end audit control failed',error.name,error.message);
      ends.failures++;
    }
    try {
      joins = await checkJoins(255000);
    } catch (error) {
      console.error('Join audit control failed',error.name,error.message);
      joins.failures++;
    }
    try {
      sniper = await checkSniper(235000);
    } catch (error) {
      console.error('Sniper accuracy audit control failed',error.name,error.message);
      sniper.failures++;
    }
    try {
      weapons = await checkWeapons(190000);
    } catch (error) {
      console.error('Weapon audit control failed',error.name,error.message);
      weapons.failures++;
    }
  }
  const idle = event?.task === 'inputs' ? {checked:0,failures:0} :
    await run(context,'halospawns.pb2IdleAudit.v1',
      job => audit(job,reader(job.film),reader(job.viewer),decodeReplayDeltaChunk),90000,4);
  const inputs = await run(context,'halospawns.pb2PlayerInputs.v2',
    job => inputProfiles(job,reader(job.film)),60000,4);
  let pistol = {checked:0,failures:0};
  if (event?.task !== 'inputs') {
    try {
      pistol = await checkPistol(65000);
    } catch (error) {
      console.error('Pistol audit control failed',error.name,error.message);
      pistol.failures++;
    }
  }
  return {...idle,inputs,ends,joins,sniper,weapons,pistol};
}
