import assert from 'node:assert/strict';

// Keep publication pressure independent of render concurrency. A burst of
// simultaneous screenshots should not turn into 32 database connections.
function publicationQueue(max) {
  const lanes = Array.from({length:max}, () => Promise.resolve());
  let next = 0;
  return task => {
    const lane = next++ % max;
    const running = lanes[lane].then(task);
    lanes[lane] = running.catch(() => {});
    return running;
  };
}

export async function backfillThumbnails({concurrency = 3, remaining, control, render, store}) {
  assert.ok(Number.isInteger(concurrency) && concurrency >= 1 && concurrency <= 32,
    'Thumbnail concurrency must be between 1 and 32');
  const active = new Set();
  const publish = publicationQueue(3);
  const stats = {batches:0, ready:0, failures:0, stale:0};
  let failure;

  async function processBatch(jobs) {
    let results;
    try {
      const response = await render(jobs);
      assert.equal(response.results.length, jobs.length);
      for (const [i, job] of jobs.entries()) assert.equal(response.results[i].id, job.id);
      results = response.results;
    } catch (error) {
      // A failed group is retried as individual jobs. Never attach a partial
      // response to a different recording, even if the slots happen to match.
      console.error('Thumbnail batch failed', jobs[0].id, error.name, error.message);
    }
    for (const [i, job] of jobs.entries()) {
      const claim = {id:job.id, lease:job.lease};
      await publish(async () => {
        if (results) {
          try {
            const product = await store(job, results[i].product);
            const {accepted} = await control('complete_thumbnail', {...claim,product});
            if (accepted) stats.ready++;
            else stats.stale++;
            return;
          } catch (error) {
            console.error('Thumbnail publication failed', job.id, error.name, error.message);
          }
        }
        await control('retry_thumbnail', claim);
        stats.failures++;
      });
    }
    console.info('Thumbnail batch finished', {...stats, active:active.size});
  }

  try {
    // Claim at most 8 groups (32 clips) per transaction. Refill as slots open
    // without waiting for the slowest map. Leave time for in-flight renders.
    while (!failure && remaining() > 135000) {
      const free = concurrency - active.size;
      if (free < Math.min(4, concurrency)) {
        await Promise.race(active);
        continue;
      }
      const {batches} = await control('claim_thumbnail_batches', {limit:Math.min(8, free), concurrency});
      if (!batches.length) break;
      assert.ok(batches.length <= free);
      for (const jobs of batches) {
        stats.batches++;
        const running = processBatch(jobs)
          .catch(error => { failure ??= error; })
          .finally(() => active.delete(running));
        active.add(running);
      }
    }
  } finally {
    await Promise.all(active);
  }
  if (failure) throw failure;
  return stats;
}
