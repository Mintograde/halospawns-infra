import assert from 'node:assert/strict';
import test from 'node:test';
import {auditMatchEnd} from '../match-end.mjs';

function source({rate = 120, first = 0, flags = 10, capped = 0, records = [[30, 5, 0]]} = {}) {
  const frames = 100, header = Buffer.alloc(504);
  const payload = Buffer.concat(records.map(([tick, type, size]) => {
    const r = Buffer.alloc(8 + size);
    r.writeUInt32LE(first + tick);
    r.writeUInt16LE(type, 4);
    r.writeUInt16LE(size, 6);
    return r;
  }));
  const net = Buffer.alloc(56 + payload.length);
  [0x54454e46,2,32,records.length,payload.length,capped,1,net.length - 32,
    payload.length,payload.length,first + records[0][0],first + records.at(-1)[0],records.length,0]
    .forEach((v, i) => net.writeUInt32LE(v, 4 * i));
  payload.copy(net, 56);
  for (const [at,value] of [[0,0x314d4c46],[4,3],[8,9871],[12,rate],[28,flags],
    [40,first],[44,frames],[64,504],[448,600],[452,net.length]]) header.writeUInt32LE(value,at);
  return {job:{end:30,rate,frames}, header, net, read: async (at, n) => {
    assert.ok(at === 0 && n === 504 || at === 600 && n === net.length);
    return at === 0 ? header : net;
  }};
}

for (const rate of [30, 120]) {
  test(`checks the host command at the selected boundary at ${rate} Hz`, async () => {
    const forced = source({rate,first:600,records:[[28,3,4],[30,5,0],[31,4,8]]});
    assert.deepEqual(await auditMatchEnd(forced.job,forced.read), {status:'forced_end',source_tick:30});
    const completed = source({rate,first:600,records:[[25,5,0],[30,4,8],[32,5,0]]});
    assert.deepEqual(await auditMatchEnd(completed.job,completed.read), {status:'clear'});
  });
}

test('abstains on local, client and capped recordings', async () => {
  for (const opts of [{flags:0},{flags:74},{capped:1}]) {
    const s = source(opts);
    assert.deepEqual(await auditMatchEnd(s.job,s.read), {status:'unavailable'});
  }
});

test('rejects mismatched source clocks and malformed end records', async () => {
  const s = source({records:[[30,5,1]]});
  await assert.rejects(auditMatchEnd(s.job,s.read));
  const good = source();
  for (const changes of [{end:100},{frames:101},{rate:30}])
    await assert.rejects(auditMatchEnd({...good.job,...changes},good.read));
});
