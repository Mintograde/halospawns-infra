import assert from 'node:assert/strict';
import {readPerformanceEnvelope, verifyPlayback as verifySimulation} from './beta8-v3-120.mjs';

export const readEnvelope = (path, options) => readPerformanceEnvelope(path, 9871, options);

export const verifyPlayback = verifySimulation;

export function readTeamResults(log) {
  const final = [...log.matchAll(/^\[h1-teams\] ([0-4]) (\d+) (-?\d+) (-?\d+) (-?\d+) (-?\d+)\s*$/gm)].at(-1);
  assert.ok(final, 'Missing simulated Beta 9 team scores');
  const count = Number(final[1]);
  assert.ok(count !== 1, 'Invalid simulated team count');
  const activeTeams = Number(final[2]);
  assert.ok(activeTeams < (1 << count), 'Invalid simulated team roster');
  return {team_scores: final.slice(3, 3 + count).map(Number), active_team_mask: activeTeams};
}
