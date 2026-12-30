# PB2 idle game audits

## Mid-game player links and series timing

The scheduled `joins` task checks Beta 6–9 network games where the scoreboard
has more participants than the initial roster. It reads
the header and FNET section of the selected host film by exact S3 version.
A human joining a running match turns on the remote-owner bit for their seat
on the JOIN tick. A hosted refill bot can produce the same JOIN record without
that bit. Match each new handle to the exporter's next participant in physical
seat order and check the name, including when a previous occupant quit.
See `engines/beta3/roster.h` under `lambda/h1_film` and the pinned engine's
`blampc_net_engine.c`, `blampc_net_universal_damage.c` and `blampc_film.c`.

The API uses these checks to identify late human arrivals in bot games and
to order public appearances for series detection. Migration
`20261219010000_series_join_times.sql` adds bot-free games to the existing
queue. The API checks the selected generation, film digest, slot, name and
recording clock before using a join time. Unverified appearances retain the
game start time. See the API's `docs/series-detection.md` for the historical
queue fill and the separate host-forced restart rule. The dev rollout used
worker 12 unchanged.

Deploy the API migration `20261215020000_h1film_join_profiles.sql` and private
`halospawns.h1FilmJoins.v1` handler before publishing this worker. The regular
schedule drains the queue. Invoke with `{"task":"joins"}` for a separate pass.
Old workers skip join jobs. Revert the worker first and retain saved evidence
on rollback. Run `node --test lambda/pb2_idle_worker/tests/*.test.mjs`.

## Idle and end-of-game checks

The dev schedule checks newly selected PB2 recordings every two minutes.
The auditor range-reads the original film's host action stream inside the
statistics window. A slot needs more than a minute of uninterrupted quiet
actions before the worker reads its controller or keyboard/mouse samples and
the corresponding chunks of the selected host replay.

The player's recorded input settings distinguish aim and movement from stick
drift. During a quiet stretch, each verified living tick counts once.
Deaths pause the timer. Buttons, triggers, intentional stick or mouse input
reset it, including input while dead. An exact minute stays eligible. A
single player above the threshold excludes the whole game. The API keeps
the slot, frame interval and living tick count for review.

The database binds every result to the game, source film, selected viewer,
recorded rate and statistics bounds. A source change makes the new selection
eligible for audit. Incomplete input, ambiguous slots and network gaps can
produce an unknown result. Only positive evidence excludes a game. The
private API handles leases, retries and aggregate invalidation. Historical
backfills use the same worker as new games.

The schedule also checks verified Beta 9 games for a host-forced end. It reads
the header and host FNET section of the selected original film and decodes only
blocks spanning the simulated finish. A zero-size `END_GAME` record must fall
on that exact host tick. Other game modes, time limits, team scores and roster
sizes use the same test. Local films and capped network streams return
`unavailable`. The API keeps the evidence tied to the game, film hash and clock.
The `match-ends` task runs this check on its own during a backfill.

Dev API 385 and audit worker 6 applied this rule to the 255 Beta 9 games
with an observed finish on December 5. Of these, 56 had the host end command,
196 had a readable host stream without the command at the finish, and three
were local recordings. Six other films already lacked an observed finish.
Worker 6 retains the exact dependency bytes from worker 5. Its changed
entry point and new `match-end.mjs` come from infra commit `0375379`.

Run `node --test lambda/pb2_idle_worker/tests/input.test.mjs` from the infra
root. After applying the API migration, deploying the API and provisioning
the dev worker, `scripts/publish-pb2-idle.py` packages the film readers and
the sibling Svelte viewer's existing delta decoder and publishes the dev alias.

The same schedule also reads player input profiles from original, versioned
host, embedded client and selected separate client recordings. This uses
independent leases and a separate evidence table. It reads only the headers,
rosters, raw input and configuration ranges. The public product contains
input method counts and allowlisted settings for identifiable seats.
Original Beta 4 and Beta 5 pads use the film envelope's recorder slot and local
seat count or mask. Their NAME roster links those seats to game participants.
Mirrors from these versions omit the pad and contribute no sampled input.
Historical runs can invoke the worker with `{"task":"inputs"}`. Run both
`tests/input.test.mjs` and `tests/profiles.test.mjs` for the two readers.

The v2 player-input audit also measures original controller and keyboard/mouse
behavior for the private admin alias review. It uses the same versioned reads
and a separate lease for each source. Publish this worker after the sibling
API's `20261126020000_player_input_styles.sql` migration and v2 private handler.
New sources receive public settings and private measurements in one pass.
Existing source audits keep their public settings during the scheduled refresh.
Run `node --test lambda/pb2_idle_worker/tests/*.test.mjs` for coverage of both
devices, split-screen, the recorded clock and the abstention rules. See the
API's `docs/recorded-player-inputs.md` for the review and rollback contracts.

The optional v2 `style.trigger_timing` field requires the compatible API reader
and alias snapshot format 2 before the worker is published. At 120 Hz it reports
only a count and three quartiles each for physical RT hold, release, and time
near full pressure. The worker omits timings for fewer than 32 complete cycles.
Only 24–54 tick intervals between successive presses qualify. Menus, source
changes and recording boundaries break the sequence. The earlier whole-game
occupancy metrics and input digest are unchanged. Retain the compatible reader
on rollback and restore the previous worker first. Completed v2 sources are
not reclaimed by the inputs schedule. See the API's `docs/trigger-timing-study.md`.

### Dev verification on November 26, 2026

Dev API 339 (`1d1e6ba`) accepts both input protocols. Worker 5 (`8f11d36`)
completed all 1,898 selected sources across 1,892 games, including six separate
client recordings. A second invocation found zero jobs. All 1,898 prior public
settings results retained their hashes. Across 927 original files shared with
the input study, all 3,409 comparable seat measurements matched.

The hosted site at `6b15914` enables dev account routes. Browser checks covered
admin sign-in, both sides of an alias, a shared-name profile, and filtering and
paging in Admin → Players. Members, scorekeepers, and anonymous sessions made
zero findings requests and received HTTP 403 on direct requests. Revoking the
test admin role also returned 403 with the same access token.
[API release](https://github.com/Mintograde/halospawns-api/actions/runs/45849435638)
and [site release](https://github.com/Mintograde/halospawns-svelte/actions/runs/45853980593).
