# Player pistol timing

The scheduled dev PB2 reader runs `halospawns.pb2Pistol.v1` after its existing
checks. The explicit task `{"task":"pistol"}` runs just this pass. The deployed
API must support that private protocol and have migration
`20261222010000_pb2_pistol_timing.sql` and the spread supplement
`20261222020000_pb2_pistol_spread.sql` followed by
`20261222030000_pb2_pistol_carry.sql` applied first. The API repository's
`docs/pistol-timing.md` describes the player response and histograms.

The reader checks the selected map's actual pistol definition, including the
compiled error steps. It accepts stable original single-seat recordings
in format 3, Beta 6.1 through 9. It requires an aligned uncapped pad, one
consistent trigger setting for controllers, known firing frequency and spread rule, an
uncapped pull table and matching player, roster and client clocks. Thin RNET
records retain the same inline clock messages. Duplicate and copied seats,
ambiguous attribution and invalid clocks are omitted. A short squeeze latched
between polls can register even after the player releases Fire.

## Mouse and keyboard

PAD3 source 2 with flag `0x02` records the bound controls. Bit 7 of
`buttons` is Fire. It can be a mouse button or a key. The recording
doesn't identify the physical switch. Require a non-menu sample with
this flag at every pistol shot for mode `mouse_keyboard`. Other devices
between shots, menu frames, marker-only records and missing ticks break
continuity. Keep the existing controller check for other recordings.

Use the same 95% independent poll alignment check, host rate, native
shot clock and recorded action model as for a controller. Export only
the Fire state as the two endpoints of the trace scale (0 or 255), with
seed 0 and `maxed: null`. The registered mask can differ from the button.
When a click ends before the next firing poll, count its sampled duration
once if the latch fires a shot. Keep controller pressure statistics separate.
NHE and stock support the existing spread estimates. Hardcore retains
spacing, holds and release gaps.

The December 26 local comparison used 1,480 selected match files with
verified source and map hashes. It added 1,373 recordings in 1,245 games,
including 1,134 games with a measured controller. All 3,780 controller
results were identical. The digital poll matched 268,142 of 268,144 shots.
Of the added recordings, 1,307 supplied 153,189 follow-up angles. The API
validated the traces and the site decoded all 11,264,943 exported samples.
These are sample counts before player or ranking filters.

Independent Beta 8 and 9 NHE playback at 30 and 120 Hz matched 35,389
world hashes and 11,847 shot clocks in 66 recordings. All 6,722 measured
firing angles, margins and residual errors matched. One additional recording
was excluded because three world hashes diverged. This
check does not establish native agreement for other builds or spread rules.

Release the compatible API and site before publishing the worker. For
separately authorized history work, see the API's `docs/pistol-timing.md`
and `20261226020000_pb2_pistol_mouse_keyboard.sql`. Preserve existing
audits and corrections. No deployment or shared backfill was part of the
local comparison.

## Client clocks and firing polls

The film numbers frames from zero. Its initial client CLOCK gives the game
tick for frame zero, which can be greater than one. The pull account and
the firing poll both use that game clock. Index each delivered pad sample
at the most recent CLOCK plus the number of frames since that anchor.
Keep native ticks for shots, spans and burst starts. Require a positive
initial tick, an unambiguous forward mapping and an end tick within the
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
also counted separately. Uncertain input intervals cannot contribute
until the upper and lower error bounds agree.

## Trigger input and weapon state

For spread, read the original player's primary trigger from the client FTCK
actions at the recorded clock. These already include polling and input delay.
Zero-player frames repeat the preceding actions. Use PAD3 for physical pressure,
thresholds, hold durations, independent shot alignment and the fallback when
the action stream is unavailable or misaligned. Stop using the action stream
if the recorded player slot disappears. Keep the Hardcore timing path unchanged.

In PB2, `unit_update` marks busy animations and melee. In `weapon_update`,
that flag or a positive ready timer suppresses firing input. The shot uses
the error **before** the tick's update. The pistol can still build error during
ordinary cooldown or magazine reload. Never zero the ramp at every burst.

The client timing data lacks the final weapon flags. Infer blocked input before
an opening shot from actual grenade releases, weapon selection changes and
melee edges, bounded by the selected map's first-person animation lengths
plus one full recovery. Leave the previous shot's firing cycle intact and
require room for a full recovery before the opener. For delayed weapon
selection at respawn, match the new carried pistol to its first inventory.
The trace and burst masks show estimated effective trigger input. Raw
pressure stays visible during a block. Unobserved or interrupted animations
can still affect estimates outside the verified films.

A local comparison on 2026-12-24 replayed 328 original controller recordings
from 272 PB2 Beta 9 NHE matches at 30 or 120 Hz. Of 37,981 measured follow-ups,
the previous pressure model disagreed with the native firing limit on 138,
including seven of its 115 estimates at 2 degrees. The corrected model matched
all 37,981 at the stored 1/120 ramp precision with the same shot IDs. This
check covers these films only. The wire format is unchanged. Existing records
require a separate historical correction to change their stored values.

## Extra spread when firing

Each measurable follow-up contributes to both `margin` and `spread`. Store
the integer error at the shot before applying that tick's update. The keys
run from 0 to 120 at either simulation frequency. Zero counts rounds fired
at minimum spread. The nonzero total equals the count of negative margins
plus `rebuilt`. Both histograms are empty for MCC Hardcore.

Multiply the key by 2/120 degrees for NHE or 1.8/120 for stock. The result
is the estimated increase in the cone half-angle above the respective
0 or 0.2 degree floor. It describes possible deviation from the firing
direction after autoaim. The trigger trace cannot determine the bullet
trajectory or whether the shot hit.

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

### Dev firing-action correction on 2026-12-24

Worker 20 uses worker 19 as its base. Only the pistol reader and timing
modules changed and the action reader was added. The published ZIP has SHA-256
`3316c941c9f686ef1afeae60157fccf53b87c758e7767df43a8abf547ffb051c`.
API 473 (`5173bc6`) and the dev site (`8e4dffd`) read and explain these
estimates. The public schema and the worker completion contract are unchanged.

Both worker versions ran against the same verified bytes for all 5,853
previously measured games across 62 maps. Of those films, 5,819 matched
local files and 34 came from pinned dev object versions. The other 1,299
completed source audits had no pistol measurements. The old package reproduced
the effective summaries, trace hashes and burst bounds, including the earlier
clock and polling corrections. The shot clocks for all 3,631,149 rounds in
18,975 player recordings were unchanged.

The backfill selected 5,262 changed games and 17,231 changed traces.
Firing angles changed on 9,176 common follow-ups in 2,646 games. Recorded
actions resolved 48 previously unclear pairs and revealed multiple releases
on 10 others. Measured follow-ups went from 2,432,888 to 2,432,926 and
the number at two degrees went from 6,114 to 5,866. The full-sample mean
went from 0.123219 to 0.122341 degrees. These figures include every measured
game category. Profiles and rankings retain their own eligibility filters.

The active dev traces matched the native comparison on all 36,429 eligible
follow-ups, including 129 corrections. Four unstable-roster games accounted
for the remaining 1,552 local-only checks. The dev charts showed the corrected
limits for the four original shots. Both ranking responses matched fresh
calculations for all 233 default entries and 997 filter summaries.

The API migration `20261224020000_pb2_pistol_action_corrections.sql` stages
summaries, burst bounds and changed traces under the original audit leases.
An activation row keyed by the ZIP digest selects the complete set and
invalidates both ranking snapshots. For rollback, deselect that digest before
restoring worker 19 or rolling back readers. Keep the migration, staged
corrections and original leases. Deselecting the batch does not change
new audits completed by worker 20. See the API's `docs/pistol-timing.md`.

### Forward client clock jumps on 2026-12-24

Dev worker 21, ZIP SHA-256
`d21abc8f6f8460cf9e2d16fd6d9005ea8e7fbcd31da27b501379c486fabc81ae`,
uses worker 20's package with changes confined to the two pistol readers.
Each forward CLOCK change starts a new contiguous run of delivered samples.
Use game ticks for the firing poll, pad, action mask, pull table and chart.
An FTCK repeat applies to a recorded frame only. Never put a release or a
held sample into skipped time. Reject a pistol round in an unrecorded
interval. The first known error after a gap requires the two extreme
starting errors to converge. Measured pairs, holds, chart spans and example
bursts cannot bridge missing input. Cadence still uses the actual shot times.

The ready, throw and melee animation limits count recorded updates.
An observed grenade release can still block a held trigger after a jump.
Allow an inferred block only when a full recovery fits before the shot in
the new run. Preserve prior firing cycles and the native polling phase.

Both packages ran against identical selected film and map bytes in 426
historical games. All 1,030 already measured seats reproduced their old
results. Of 459 missing player recordings with jumps, 455 across 422 games
passed the unchanged 95% registration check. Four remained below it.
The reader measured 59,110 firing angles from 90,505 recovered rounds.
It withheld eleven pairs that crossed a gap.

Independent Beta 9 NHE playback verified 214 recordings at 30 and 120 Hz,
with 13,929,239 frames and 116,183 world hashes. All 29,992 measured
follow-ups matched the native firing cone, reset margin and residual
error, including 19,372 after a gap. Six other playback attempts diverged
from recorded world hashes and were excluded from this comparison. This
comparison does not establish native agreement on other builds or rules.

Use API migration `20261224030000_pb2_pistol_clock_gaps.sql`. Stage only
missing slots with their source and map hashes, clock runs, summaries,
traces and burst bounds. Verify both the staged results and the existing
measurements before selecting the worker digest in
`pb2_pistol_gap_releases`. For rollback, deselect that digest and restore
worker 20. Preserve the schema, recovery records and earlier selections.
New films use the normal pistol audit path.

## Xbox threshold changes within a recording

In Beta 8 and 9, `any_device_resolve` in `blampc_live_input.c` flushes
the chasing trigger thresholds before reading the newly active pad.
PAD3 records both paths as source 1 without a port identifier. The
parser can infer some switches from the four original stick axes. The
native HID reader expands bytes in steps of 257. A second observed
encoding has an exact center, asymmetric half-axis steps and inverted Y.
This distinction identifies an encoding change, not a physical device
or a change of player.

For an Xbox recording with complete action coverage, require unambiguous
active samples, at least two transitions in each direction and a net
improvement over the old rule across changed firing checks, including
at least two corroborating polls. Evaluate the whole recording before
checking the same 95% shot alignment requirement. Keep pressure, poll
phase, pending edges, uninterrupted holds and weapon error continuous.
The only state cleared at a switch is the chasing threshold. Inactive
samples and missing clock ranges still interrupt the recording.

Only a switch that changes the threshold starts an adjacent chart span
with seed zero. A profile burst includes the native sample offsets in
`threshold_resets` when needed. Neither the stick values nor hardware
identifiers are exported. Update the API and chart readers before a
worker release. New films use the scheduled pistol audit.

The December 24 comparison covered 50 unresolved player recordings in
49 matches. All 46 with the repeated encoding changes passed the original
check. Raw registration improved from 7,158 to 7,941 of 7,967 shots.
The remaining 26 shots still disagree with the reconstructed threshold.
The game trace uses the actual recorded fire actions. All 121 other
measured seats in those games were unchanged. Two additional already
measured recordings with the same switching pattern went from 219 to
227 aligned shots out of 227. Their holds and threshold traces changed
while the measured firing angles and resets stayed the same.

Native playback of the 46 recovered recordings matched 24,385 world
hashes and all shot ticks. Of 5,316 follow-ups, 5,314 matched the native
angle and 5,315 matched the reset classification. A repeated weapon update
on one reload tick and an estimated grenade block ending four ticks late
accounted for the two angle differences. The threshold change leaves the
pre-existing action-based spread calculation unchanged.

The dev backfill uses API migration
`20261224040000_pb2_pistol_pad_changes.sql`, API `0e42232` and site
`991d64d`. The scan of 12,477 already measured Xbox seats found just
the two additional cases. Compare the candidate against worker 21 on
identical source and map bytes, retaining every unchanged seat and the
results of prior clock corrections. Stage the 48 affected summaries,
burst bounds and changed traces under the candidate digest, then select
the batch via `pb2_pistol_pad_releases`. Deselect that digest and restore
worker 21 for rollback. Retain the compatible readers, migration and
all previous observations.
