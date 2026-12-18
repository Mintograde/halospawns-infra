import test from 'node:test';
import assert from 'node:assert/strict';
import {backfillThumbnails} from './thumbnails.mjs';

function fixture(count) {
  const groups = Array.from({length:count}, (_, i) => Array.from({length:4}, (_, j) =>
    ({id:`${i}-${j}`, lease:`claim-${i}-${j}`})));
  const calls = [];
  return {
    calls, groups, concurrency:6, remaining:() => 240000,
    control:async (op, data) => {
      calls.push({op,...data});
      if (op === 'claim_thumbnail_batches') {
        assert.ok(data.limit > 0 && data.limit <= 8 && data.limit <= data.concurrency);
        return {batches:groups.splice(0, data.limit)};
      }
      assert.equal(data.lease, 'claim-' + data.id);
      if (op === 'complete_thumbnail') assert.equal(data.product, data.id);
      else assert.equal(op, 'retry_thumbnail');
      return {accepted:true};
    },
    render:async jobs => ({results:jobs.map(({id}) => ({id, product:id}))}),
    store:async (_, proof) => proof
  };
}

test('concurrency and claim sizes are bounded independently of group size', async () => {
  const setup = fixture(13);
  let active = 0, peak = 0;
  const result = await backfillThumbnails({...setup, render:async jobs => {
    peak = Math.max(peak, ++active);
    await new Promise(resolve => setTimeout(resolve, 3));
    --active;
    return setup.render(jobs);
  }});
  assert.equal(peak, setup.concurrency);
  assert.deepEqual(result, {batches:13, ready:52, stale:0, failures:0});
  const completions = setup.calls.filter(c => c.op === 'complete_thumbnail');
  assert.equal(new Set(completions.map(c => c.id)).size, 52);
  for (const concurrency of [0, 33, 1.5, '32']) {
    await assert.rejects(backfillThumbnails({...setup, concurrency}), /concurrency/);
  }
});

test('an out-of-order response retries only that group and never mixes up clips', async () => {
  const setup = fixture(2);
  const result = await backfillThumbnails({...setup,render:async jobs => {
    const response = await setup.render(jobs);
    if (jobs[0].id === '0-0') response.results.reverse();
    return response;
  }});
  assert.deepEqual(result, {batches:2, ready:4, stale:0, failures:4});
  assert.deepEqual(setup.calls.filter(c => c.op === 'retry_thumbnail').map(c => c.id),
    ['0-0','0-1','0-2','0-3']);
});

test('a failed upload and rejected lease leave successful cards intact', async () => {
  const setup = fixture(1);
  const result = await backfillThumbnails({...setup, control:async (op, data) => {
    if (op === 'complete_thumbnail' && data.id === '0-1') return {accepted:false};
    return setup.control(op, data);
  }, store:async job => {
    if (job.id === '0-2') throw new Error('storage unavailable');
    return job.id;
  }});
  assert.deepEqual(result, {batches:1, ready:2, stale:1, failures:1});
  assert.equal(setup.calls.find(c => c.op === 'retry_thumbnail').id, '0-2');
});

test('stops claiming before the deadline and drains outstanding renders', async () => {
  const setup = fixture(10);
  const result = await backfillThumbnails({...setup, remaining:() => setup.calls.length ? 120000 : 240000});
  assert.equal(result.ready, 24);
  assert.equal(setup.groups.length, 4);
});
