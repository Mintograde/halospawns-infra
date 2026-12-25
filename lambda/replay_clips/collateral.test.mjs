import test from 'node:test';
import assert from 'node:assert/strict';
import {sniperPulls} from './collateral.mjs';

function fixture(gap = 0) {
  const candidates = [], deaths = [], damage = [], verdicts = [], shots = [];
  const pulls = [0, 1].map(index => ({index, owner:2, client_tick:90 + index, pellet:0,
    trigger:0, flags:0, report_count:2}));
  for (const i of [0, 1]) {
    const tick = 100 + gap * i, victim = i + 3, object = 500 + i;
    candidates.push({event_index:i + 7, killer_slot:2, victim_slot:victim, source_tick:tick});
    deaths.push({host_tick:tick, victim, credited:2, owner:2, flags:0, object:123});
    damage.push({host_tick:tick, victim, attacker:2, flags:5, object:123, unit:object, damage_tag:55});
    const report = {index:i, owner:2, object, epoch:1, sequence:i, sent_client_tick:95 + i};
    verdicts.push({...report, host_tick:tick, machine_slot:1, flags:1, verdict:0});
    shots.push({...report, flags:13, pull_low16:0, client_tick:94 + i, damage_tag:55});
  }
  return {candidates, ledger:{deaths, damage, verdicts}, client:{machine:1, owner:2, pulls, shots}};
}

const read = ({candidates, ledger, client}, minKills = 2) => [...sniperPulls(candidates, ledger, client, minKills)];

test('a single lethal report identifies the cookout shot without proving a collateral', () => {
  const sample = fixture();
  sample.candidates.pop();
  sample.client.pulls[0].report_count = 1;
  assert.deepEqual(read(sample, 1), [[7, 0]]);
  assert.deepEqual(read(sample), []);
  sample.client.shots[0].damage_tag++;
  assert.deepEqual(read(sample, 1), []);
});

test('same original pull survives same-tick reports and an adjacent-tick weapon hit', () => {
  const same = fixture(), split = fixture(1);
  split.client.shots[0].object = split.ledger.verdicts[0].object = 700;
  assert.deepEqual(read(same), [[7, 0], [8, 0]]);
  assert.deepEqual(read(split), [[7, 0], [8, 0]]);
  split.ledger.verdicts.push({...split.ledger.verdicts[0], index:2, sequence:2, object:701});
  assert.deepEqual(read(split), []);
});

test('two accepted sniper reports on the same host tick can still be separate shots', () => {
  const sample = fixture();
  sample.client.shots[1].pull_low16 = 1;
  assert.deepEqual(read(sample), []);
});

test('requires unique original reports, matching credit, victims and a single primary projectile', () => {
  for (const change of [
    ({client:c}) => c.shots.push({...c.shots[0], index:2}),
    ({client:c}) => { c.shots[1].flags &= ~8; },
    ({client:c}) => { c.shots[0].damage_tag++; },
    ({client:c}) => { c.shots[0].object++; },
    ({client:c}) => { c.machine++; },
    ({client:c}) => { c.owner++; },
    ({client:c}) => { c.pulls[0].owner++; },
    ({client:c}) => { c.pulls[0].pellet++; },
    ({client:c}) => { c.pulls[0].trigger++; },
    ({client:c}) => { c.pulls[0].flags++; },
    ({client:c}) => { c.pulls[0].report_count--; },
    ({client:c}) => { c.pulls[1].client_tick = 3; },
    ({client:c}) => { c.pulls.length = 65537; },
    ({client:c}) => { c.pulls = null; },
    ({client:c}) => { c.shots = null; },
    ({ledger:l}) => { l.verdicts[1].verdict = 3; },
    ({ledger:l}) => { l.verdicts[0].epoch++; },
    ({ledger:l}) => { l.damage[1].flags = 0; },
    ({ledger:l}) => { l.deaths[0].credited++; },
    ({ledger:l}) => { l.deaths[0].object++; },
    ({ledger:l}) => l.deaths.push(l.deaths[0]),
    ({candidates:c}) => { c[1].victim_slot = c[0].victim_slot; }
  ]) {
    const sample = fixture();
    change(sample);
    assert.deepEqual(read(sample), [], change.toString());
  }
});
