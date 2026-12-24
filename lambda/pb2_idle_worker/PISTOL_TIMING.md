# Player pistol timing

The scheduled dev PB2 reader runs `halospawns.pb2Pistol.v1` after its existing
checks. The explicit task `{"task":"pistol"}` runs just this pass. The deployed
API must support that private protocol and have migration
`20261222010000_pb2_pistol_timing.sql` and the spread supplement
`20261222020000_pb2_pistol_spread.sql` followed by
`20261222030000_pb2_pistol_carry.sql` applied first. The API repository's
`docs/pistol-timing.md` describes the player response and histograms.

The reader checks the selected map's actual pistol definition, including the
compiled error steps. It accepts stable original single-seat controller records
in format 3, Beta 6.1 through 9. It requires an aligned uncapped pad, one
consistent trigger setting, known firing frequency and spread rule, an
uncapped pull table and matching player, roster and client clocks. Thin RNET
records retain the same inline clock messages. Duplicate and copied seats,
clock jumps and ambiguous attribution are omitted. A short squeeze latched
between polls can register even after the physical trigger comes up.

The film numbers frames from zero. Its initial client CLOCK gives the game
tick for frame zero, which can be greater than one. The pull account and
the firing poll both use that game clock. Index each delivered pad sample
at `initial CLOCK + frame`, leaving earlier ticks unknown. Keep native ticks
for shots, spans and burst starts. Require a positive initial tick, a
consistent mapping at every subsequent CLOCK and an end tick within the
540,000 tick trace limit. Never interpolate across clock jumps.

For historical recovery use the API's
`20261224010000_pb2_pistol_client_clocks.sql` migration. Replay the original
and corrected workers against identical verified film and map bytes. Keep
the previous poll correction and every measured seat unchanged. Add only
the missing seats, including their validated traces and burst bounds.
New completions use the original worker protocol and tables.

Use the host recording's video setting for every firing check. The
preference in a joining client's recording can differ from the enforced
setting. For a match the reader bounds the settings read to the host part.
For a separate client the private job supplies the selected host film.
The simulation rate and protocol must agree. A 30 Hz simulation checks
every tick. At 120 Hz, 30 Hz checks occur every fourth tick in the phase
of the individual pad's pipeline. Missing host evidence is unavailable.

For the host polling correction, deploy the API with migration
`20261222040000_pb2_pistol_poll_corrections.sql` first. Retain both the
original audits and any corrected rows keyed by their completion leases.
Use the new worker for future jobs. No alias measurements need reprocessing.

All durations except the example burst use units of 1/120 second. The model
carries residual error across consecutive pulls. It counts a reset when
the sampled time off covers the error *at release*, rounding the necessary
recovery up to a simulation tick. Time from the new press to actual fire can
rebuild error. A pair with no release contributes a negative margin, and is
also counted separately. Uncertain controller intervals cannot contribute
until the upper and lower error bounds agree. The estimate cannot reconstruct
a weapon switch, reload or every blocked firing state.

## Extra spread when firing

Each measurable follow-up contributes to both `margin` and `spread`. Store
the integer error at the shot before applying that tick's update. The keys
run from 0 to 120 at either simulation frequency. Zero counts rounds fired
at minimum spread. The nonzero total equals the count of negative margins
plus `rebuilt`. Both histograms are empty for MCC Hardcore.

Multiply the key by 2/120 degrees for NHE or 1.8/120 for stock. The result
is the estimated increase in the cone half-angle above the respective
0 or 0.2 degree floor. It describes possible deviation from aim. The trigger
trace cannot determine the bullet trajectory or whether the shot hit.

The API stores the new histogram separately by audit lease and seat. To
backfill, verify the selected source, film and map hashes, rerun this same
reader and validate the result with `split_pistol_evidence`. Require identical
prior observations before each bounded, insert-only batch. Preserve all
existing leases and reject conflicting distributions.

## Separating residual and rebuilt spread

`carry` pairs pre-press and pre-shot errors for negative release margins.
Each sparse bin is `[error at next registered press, error at shot, count]`.
A continuous hold has no new press, so its first value is null. A late
release has a positive residual. New pressure can add more error before
firing. Rounding the release margin loses some precision, so use the
paired values to apply an angle cutoff. Counts of positive firing angles
after full resets follow by subtracting these bins from `spread`.

Dev API 457 and worker 16 support this addition. API 457 also returns
counts for five cutoffs in degrees above each rule's floor. The API checks
the reconstructed negative margins, held counts, clock units and firing
bins before inserting the nonempty pairs. A historical insert also needs
an exact match to the stored `pb2_pistol_spread` row under the same lease.
Keep the timing and both supplement tables when rolling back the worker.

## Release

Run `node --test lambda/pb2_idle_worker/tests/*.test.mjs`. For the timing-only
release, set `PB2_PISTOL_BASE` to the exact prior live ZIP and run
`python scripts/publish-pb2-idle.py`. This keeps every
prior decoder, engine and task and packages the new reader under `pistol/`.
Retain the existing API and schema if reverting to the previous worker.
Replaying a completed source does not replace any measurement.

On 2026-12-22 dev API 456 and worker 15 enabled the spread supplement.
Worker 15 retained the version 14 package except for the timing module.
The scheduled pass runs every two minutes. The four-seat Hang 'Em High
engine comparison matched all 739 minimum versus above-minimum classifications
and 737 exact modeled angles. The remaining two differed by 1/30 degree
after a one-tick delay at the start of a burst.
