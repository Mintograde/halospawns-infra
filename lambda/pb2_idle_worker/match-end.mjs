import assert from 'node:assert/strict';
import {scanHostNetwork} from './host-network.mjs';

// Beta 9 records the host's explicit END GAME between ticks. A natural result
// goes straight into postgame. A later command cannot have ended active play.
export async function auditMatchEnd(job, read) {
  assert.ok(Number.isInteger(job.end) && job.end >= 0 && job.end < job.frames);
  let forced = false;
  const available = await scanHostNetwork({...job, protocol: 9871}, read, (tick, kind, raw, at, length) => {
    if (kind === 5) {
      assert.equal(length, 0);
      if (tick === job.end) forced = true;
    }
  }, job.end);
  if (!available) return {status: 'unavailable'};
  return forced ? {status: 'forced_end', source_tick: job.end} : {status: 'clear'};
}
