# H1 film Lambda integration

## Dev Team Slayer departures and returns (2027-01-02 UTC)

Dev uses `20270102-r1` at policy 65 with API 505 (`d28f429`), site
`734db90` and world worker 19. The image digest is
`sha256:ba664f11e758e4e911dcfad308e8cf7b040a08b1fc782b7fc1334f43305fc6af`.
The release used the immutable `20261230-r1` image, the encoder sources
at `a88687e` and the [appearance changes](README.md#host-departures-and-returns)
from `d7f83e0`. The isolated build carried the roster observer into the
installed runtime and retained the earlier roster audit. This excludes
the separate performance changes in `944fc5e`. The engine inventory and
processing recipes are unchanged.

The staged worker passed 346 Node tests, 136 Python tests and 105 Rust
tests. The optional projection benchmark was skipped. All 12 packaged
films passed initial conversion, full reparse, viewer rebuild and receipt
retry checks. The separate client test passed. The deployed API package
accepted the callbacks. The exact game also passed 569 hash checks offline.

`atmos workflow promote-dev --file h1-film` updated both worker Lambdas and
the world invocation policy in place. Afterward both
`.\scripts\plan.ps1 dev map-processing` and `.\scripts\plan.ps1 dev`
showed zero resource changes. The API version output difference remained
unapplied.

The dev AWS operator requested one unforced full reparse of
[the Hang 'Em High Pro game](https://dev.halospawns.com/games/0066c270-c693-4c87-9dbf-5ee3cc5fb88e).
The API preflight passed all nine checks against replay
`3dd2a489-f399-418e-a301-7c2ecd78a967`. Attempt
`931bf053-30a8-5919-bbb3-464e845a5eb7` succeeded and selected request
sequence 1. The operator audit records the AWS principal, reviewed snapshot
and frozen job. History comparison preserved all earlier fingerprints
and showed one additional receipt and one additional settings snapshot.

The deployed site commit rendered the dev API records in a local component
test. HaNz left at 4:37 and returned at 5:02. The four displayed rows
retain five source participants. His appearances earned 13 and 12 points
and recorded 50/136 and 53/140 shots. The team chart matched all 86
kills, held at Blue 29–17 during the absence and finished at Blue 50–36.
The roster remains ineligible for stable-roster totals.

The selected viewer was byte-identical to its predecessor. The host and
clients 0, 1 and 3 decoded all 118 chunks. Client 2 retained its recorded
`simulation_desync` status. Both film queues were empty after completion.

## Dev client lobby bot counts and seven retries (2026-12-30 UTC)

Dev release `20261230-r1` is active at policy 64 with API 486 and world
worker 18. The worker image digest is
`sha256:19a687e4be8ed222a3a0651820d135214ce52fd5046ccbc6226db472a7fad5a3`.
The isolated build used `20261213-r1` as its immutable base and changed
only the six runtime files for [saved client bots](COMPATIBILITY.md#saved-bot-counts-on-network-clients).
It excludes later performance work. The registry, defaults per profile,
recipes and engine binaries are unchanged.

All 93 retained client exporters produced identical viewer chunks on
paired recordings with and without 15 saved bots. The isolated release
passed 344 Node tests, 136 packaged worker tests, 12 initial/full/viewer
cases including the shorter Worthy, and a separate Beta 5 client. The
deployed API package accepted all callbacks. Live health verified eight
profiles and 159 exporter entries.

`atmos workflow promote-dev --file h1-film` updated the two Lambdas and
the world invocation policy in place. Both `.\scripts\plan.ps1 dev map-processing`
and `.\scripts\plan.ps1 dev` showed zero resource changes afterward. The
existing API version output difference was left alone.

The dev operator used the API recovery service to copy the seven pinned
original versions into linked uploads. The failed records remain intact.
Each retry has one game, one receipt and a selected revision 20 viewer.

| Replay | Original upload | Processed upload | Playable views |
| --- | --- | --- | --- |
| [Prisoner](https://dev.halospawns.com/viewer/replay/35078a0e-cf9c-45a9-a394-3b16eece862a) | `85994ef7-be9f-47c9-a99b-22541c376352` | `1ddb08d4-42be-4505-98b0-6d2c338b9887` | 8/8 |
| [Alpha Ruins](https://dev.halospawns.com/viewer/replay/3f684261-686e-4159-9391-425e37486b82) | `5d8ac0e2-5d42-42c2-b9f0-7da51f6436f3` | `2d4b14a9-5324-463b-980d-8a797b55064e` | 8/9 |
| [Hang ’Em High](https://dev.halospawns.com/viewer/replay/3d4a4935-a8b8-432f-a5d4-461426c9702c) | `eb482d14-26e2-44b6-8690-50c3f0480a95` | `66422469-0fce-422d-beae-4a045647b60a` | 6/6 |
| [Downog](https://dev.halospawns.com/viewer/replay/b3d297e1-f700-49b1-9db3-511b3d31370a) | `eef02fb8-d5f0-4060-917d-34b15689b46c` | `47aeb2d4-0c24-49f9-a058-ef0fbc3322ff` | 2/6 |
| [Dammy](https://dev.halospawns.com/viewer/replay/224ba56e-34f5-4ac9-a64e-dc8fc30ea481) | `2455192a-8ee5-4206-8895-94d9b829ea5d` | `9352b037-acb8-41a8-9449-f7f81e0d0aee` | 8/8 |
| [Worthy 04:07:53](https://dev.halospawns.com/viewer/replay/b6b8978d-c837-489d-8ba8-d7f3410ab562) | `229299e0-2fed-4b12-9b81-26a64be40b66` | `c6537d21-7d0e-4308-9065-456fa17c4186` | 8/8 |
| [Worthy 04:06:57](https://dev.halospawns.com/viewer/replay/42ee07da-303c-4c25-86a7-e08c0a447266) | `490e5d4b-f968-40fc-a20a-b8f22efa8eda` | `3a73e028-7b78-476a-8637-d72c0d0e8cbd` | 7/7 |

All seven affected clients verified. The 47 available views passed 22,692
sampled checks over 2,721,002 ticks with zero hash or seed mismatches.
Alpha Ruins has one capped network recording and Downog has four client
simulation desyncs. Both Worthy games are imports. The history comparison
preserved all prior rows and added seven conversions, seven receipts and
seven settings snapshots. The film queue and dead-letter queue drained.

## Prisoner 50–29, manual dev repair (2026-12-01)

Dev processed recovery upload `0515785c-9f04-5b32-8dd0-03c7152379c9` under
the existing `20261130-r1` worker, policy 54 and Beta 8 exporter 55. The
recovery ticket links the failed upload `8a25bf63-d4d9-46d2-aa57-da8a6b776a99`,
its original S3 version and the exact version of the repair procedure published
under its private `films/repairs/` prefix. The operator ran the procedure once
and submitted the resulting film through normal dev intake.

The procedure checks both file SHA-256 values. It restores two bits in each of
zut's tick blocks 98 and 366, applies the same match's host pistol autoaim
distance to zut's binary and text settings, and updates the enclosing client
checksum. Zut's 59,240 frames passed all 494 world checks. All five tracks
passed 2,470 recorded world checks with zero seed mismatches. The selected
viewer contains all 91 verified entries. [Case-specific repair](tools/repairs/prisoner_8a25bf63.py)
and [dev replay](https://dev.halospawns.com/viewer/replay/bfe20b6d-4cb9-48b7-a476-a00cfaaab88b).

## Duplicate opening client joins (2026-11-30 UTC)

Exporter 55 for Betas 6, 7 and 8 applies a frame-zero remote join to a player
already seated from the client's initial roster. The recorded and live slot,
salted handle, team and name must agree, the live player must still be present,
and the recorded respawn timer must be zero. Playback calls the engine's
normal join-state reset and counts its result. All other joins follow the
original allocation path. The three compiled exporters retain their previous
JavaScript glue and use the existing match reader.

The Prisoner client for tawm recorded a second join for db at slot 3,
handle `ec730003`. The earlier worker created a fifth player in the
four-player match. The updated native and packaged simulators played all
63,449 client frames and matched all 529 recorded hashes. The native run
applied all 375,420 network records. The client world hashes to
`f5a205e576d7b55d61ce3749d19772a28c2419c066fb1452cf00357a89d4b388`.

Dev release `20261130-r1`, policy 54, uses world worker version 8 and image
`sha256:50e9387a2d14d93d0d472bddb5c41dbea366f6f731bc5bb269823511c629749f`.
Dev API 365 admits the new Beta 8 exporter. The package retains all seven
engine profiles and 141 exporters. The 29 packaged films, their 87 deployed
API callback checks and the separate client flow passed. The 28 prior reference
cases retained their game data, spatial and native statistics, all four
standalone viewer files and all 2,037 match entries.
[API build and dev publication](https://github.com/Mintograde/halospawns-api/actions/runs/46339643597)

The targeted full reparse `d753cb59-1f28-5774-8c6f-19898cb5db8d` selected
artifact `654a9ad4-2de7-4afd-8228-bf7eb7d6b251` on the existing replay.
All five perspectives verify 317,262 frames and 2,645 hashes. The rebuilt
match retains all 104 original payloads, the native statistics, scoreboard,
graph and occupancy. The prior artifact, clip reference and other 2,452
replay selections are intact. A viewer-only rebuild would keep the prior
exporter recipe.
[Prisoner at tick 31,580](https://dev.halospawns.com/viewer/replay/5d831c0a-2ddd-4432-b77d-d5195f4619de?tick=31580&playerSlot=2&camera=0&autoplay=0)

The pre-deployment inventory covered 2,453 selected H1 replays. It found 352
unavailable embedded views in 328 matches. Versioned byte ranges supplied the
match manifests, raw rosters and opening network blocks, 449,728,250 bytes
across 34,187,816,091 bytes of candidate artifacts. The audit compared each
join's handle, UTF-16 name, team, timer and recorder slot with the roster and
the recorded failure.

Outside Prisoner, duplicate remote joins explain every surplus slot for 111
POVs in 99 matches. The release image also recovered M's desynchronized
Overflow POV, matching 593 hashes. Isolated worker checks confirmed recovery
on a Beta 6 Prisoner and Beta 7 Chillout sample. D00's Dread and Chillout
POVs still desynchronized. PriMe's and DeLonte's Chillout POVs still had
one extra slot each from a recorder join. The candidate list and those three
exceptions are in `.build/opening-client-join/other-replays.csv` and
`.build/opening-client-join/reviewed-exceptions.csv`.

The follow-up dev reprocess recovered all 112 listed client POVs across
100 additional matches. All 7,249,814 client frames passed simulation with
60,473 matching recorded hashes. The 363 previously playable tracks in those
matches still verify. The 2,353 other H1 replays retained their selections.
Six client tracks in the rebuilt matches still report pre-existing desyncs.
Per-POV results are in `.build/opening-join-backfill/verified-replays.csv`.

All 14 previously published clip URLs still serve their replay assets.
Versioned storage retains all 53 original clip products.
Lan Donkey's Dammy clip now uses his recovered client track. M's Overflow
recording resolved two sniper kills as zoomed. Match scores, graphs and
occupancy data stayed the same for all 100 games.

Publication used `scripts/complete-h1-film-publication.ps1 -Tag 20261130-r1
-CorpusPath .build/opening-client-join/corpus.json`. The scoped
`scripts/plan.ps1 dev map-processing` and full `scripts/plan.ps1 dev` plans
preceded `scripts/promote-h1-film.ps1 -Stack dev`. The promotion applied the
qualified world worker, its invocation grant and the parent worker. The first
health check passed. The app-api state output was refreshed separately. All
six final plans are no-op and both film queues are empty. To return new jobs
to the prior recipe, set the dev default to `20261129-r1` with the guarded
promotion workflow and retain the compatible image, reader and stored
generations for pinned jobs.

## Beta 8 embedded clients with text settings at 30 Hz (2026-11-29)

The Prisoner and Chillout uploads both contained a client recorded by nexy dre
with an empty build label, 13,368 bytes of options and a 30 Hz clock. Exporter
53 rejected this options layout after verifying each host. Exporter 54 uses the
verified host's rate to read the client's settings and gametype text, then runs
the usual playback checks. Its Beta 8 simulator binaries match exporter 53.
[Compatibility details](COMPATIBILITY.md)

Release `20261129-r1` adds this recipe to the seven-profile registry. All 137
earlier exporters remain available. The packaged release exercised both films
and 26 earlier cases through initial conversion, full reparse and viewer
rebuild, plus the separate Beta 5 client flow. All 26 earlier cases produced
the same viewer files, spatial artifacts, game data and statistics.

Dev API 363 accepted the callbacks for all 28 films and the separate client.
The first live worker health check verified seven profiles and 138 exporters.
Policy 53 selected the release, using world worker version 7. Each recovery
processed the original version's bytes through a fresh upload and four remote
client workers. The original failed rows still carry their exporter-53 recipe.
[API release](https://github.com/Mintograde/halospawns-api/actions/runs/46227507174)

| Film | Original upload | Recovery upload | Verified perspectives |
| --- | --- | --- | --- |
| [Prisoner, 43–50](https://dev.halospawns.com/viewer/replay/14f3b060-1a29-47be-9f8c-61735b2e1340) | `907c5244-efa2-446d-ad80-ef9759436f41` | `56a1ad9c-e933-5c4e-b702-0d6d58ff3633` | All five, 88,426 frames and 740 recorded hashes |
| [Chillout, 46–50](https://dev.halospawns.com/viewer/replay/46817bab-48cb-4be1-94ed-8efacb5e5a6f) | `75a019fa-ac9d-41ae-afbd-09fc5027a58d` | `8b13b50c-66fc-5a5f-9ec7-3d66991a48a4` | Host and Dr.Clean, 47,754 frames and 398 recorded hashes |

On Chillout, nexy dre, kg and Gatsby each differed at update 21,000 (11:40)
on one of 199 hash checks. The viewer labels these clients 1–3 as unavailable
and desynchronized. Desktop and mobile Chrome played, paused, sought and
switched through every available perspective on both replays. The CDN served
the expected full-file hashes and byte ranges.
Earlier selections and history matched the pre-deployment snapshot. The two
recoveries added two conversions, two receipts and two settings snapshots.
The film and dead-letter queues were empty.

The scoped and full plans were `./scripts/plan.ps1 dev map-processing` and
`./scripts/plan.ps1 dev`. The saved API plan refreshed the Lambda version
output from 362 to 363. The command `./scripts/promote-h1-film.ps1 -Stack dev`
applied the world worker and its invocation permission first, followed by
the parent worker. Both post-deployment plans passed with zero resource or
output changes across the six dev components. The saved plan commands were

```powershell
$apiPlan = Join-Path (Resolve-Path .build/film-failures-20261129) api-output.planfile
terraform -chdir=components/terraform/app-api plan -no-color -input=false "-var-file=dev-app-api.terraform.tfvars.json" "-out=$apiPlan"
terraform -chdir=components/terraform/app-api apply -no-color -input=false $apiPlan
$promotion = Resolve-Path .build/h1-promotions/20261129-053440-a84b5e07dce84bf5aec9150ad7257b35
terraform -chdir=components/terraform/map-processing apply -no-color (Join-Path $promotion worlds.planfile)
terraform -chdir=components/terraform/map-processing apply -no-color (Join-Path $promotion worker.planfile)
```

## First-person camera at zero health (2026-11-28)

Halo can leave a player in control of a biped with exactly zero body health.
The exporter now checks the owned biped's engine death flag before sampling
its first-person eye. The viewer uses the unit reference and respawn state
to keep the weapon, reticle and shield meter visible at zero health.

Release `20261128-r1` introduces exporter 46 for the early host engines, 53
for Beta 6–8, and 47 for the separate Beta 5 client. Its registry retains all
129 preceding exporters. The API reuses an automatic highlight's share link
when the regenerated replay identifies the same source, player, interval and
kills. The last published clip stays available during extraction.

Dev policy 52 activated the new image after the deployed API (version 362)
accepted initial, full-reparse and viewer-rebuild callbacks for all 26 films
and the separate Beta 5 client flow. The parent invokes world worker version 6.
Only replay `3e1e9d1d-8f79-4c49-a282-c31544bf0b55` was reparsed. All five
tracks verified across 435,702 frames and 3,635 recorded hashes. The native
statistics, scoreboard, graph and occupancy hashes matched the prior generation.

Oz's share link now serves generation 2 and its new thumbnail. All 1,119 player
frames match the source client track, with a distinct recorded eye position on
every frame. Desktop and mobile Chrome show the pistol kill at frame 360 and the
sniper double kill at 638, including the weapon reticle, zero health and live
shields. The next death at host tick 49,832 shows a five-second respawn. Both
other highlights in the match retained their URLs and original clip bytes.
[Regenerated clip](https://dev.halospawns.com/clips/1ed27f11-8c20-4904-9b45-00e686ec6fdd)

The scoped and full dev plans were `./scripts/plan.ps1 dev map-processing`
and `./scripts/plan.ps1 dev`. The promotion command
`./scripts/promote-h1-film.ps1 -Stack dev` applied the saved `worlds.planfile`
and `worker.planfile` with `terraform -chdir=components/terraform/map-processing apply -no-color`.
It updated the two functions and the parent's permission to invoke the new world
version. The saved `app-api` plan refreshed only the API version output to 362.
Both post-deployment plan commands passed with no changes. The film and
dead-letter queues were empty after the recut. [API release](https://github.com/Mintograde/halospawns-api/actions/runs/46186163003)
and [viewer release](https://github.com/Mintograde/halospawns-svelte/actions/runs/46185635780).

## Dev batch capacity (2026-12-31 UTC)

Dev now accepts eight concurrent film queue deliveries, down from 16 after
a 61-film upload coincided with database pool timeouts. Batch size stays at
one. The parent still reserves 50 slots for all invocation sources. Each film
can dispatch up to eight worlds and the shared world reservation remains 128.
The queue limit protects the API during concurrent completion callbacks.

The dev app API dashboard includes the `database-pressure` alarm. Check
`database_pressure` events in its Lambda logs alongside Gateway latency,
queue age and database checkout errors during the next large upload. Two
saturation samples in one minute trip the alarm. A normal burst can defer
optional work without tripping the alarm. Notification delivery depends on
confirmed subscriptions to the existing app API topic.

## Earlier dev batch capacity (2026-11-28)

The dev film queue admitted 16 conversions at a time. Each could dispatch up to
eight embedded worlds to a shared reservation of 128. The film function has
50 slots reserved across queue and direct invocations. Each queue delivery
contains one film. The parent invokes world worker version 5. After the
increase, AWS reported 795 unreserved Lambda slots in `us-east-1`.

CloudWatch in `us-east-1` recorded the following regional maxima through
November 28 at 14:17 UTC. The account quota was 1,000. Claimed concurrency
includes allocations and active use of the unreserved pool. [AWS Lambda concurrency metrics](https://docs.aws.amazon.com/lambda/latest/dg/monitoring-concurrency.html)

| Window | Peak active | Peak claimed | Slots available at peak claimed |
| --- | ---: | ---: | ---: |
| 365 days | 383 | 384 | 616 |
| 90 days | 383 | 384 | 616 |
| 30 days | 130 | 218 | 782 |

The 32-slot world pool recorded 186 throttles before intake was capped at
four. From November 26 at 13:27 UTC through the end of the measurement window,
the four-film cap held. Both film functions recorded zero throttles, while SQS
reported up to 99 visible messages and an oldest-message age of 22 minutes.

An isolated comparison queued the same 50 November 26 uploads before starting
each set of workers. Both runs used API 359, film image `20261125-r2`, an
eight-connection PostgreSQL transaction pool, and concurrent site reads.
Elapsed time runs from the first delivery start through the last acknowledgment.

| Concurrent films | Elapsed time | Site reads during processing | Site read p95 |
| ---: | ---: | ---: | ---: |
| 4 | 337.95 s | 800 | 768 ms |
| 8 | 277.79 s | 650 | 964 ms |

Eight workers reduced elapsed time by 60 seconds (18%). All 50 films completed
in each run with zero retries, dead letters or failed reads. The selected
artifacts and completion receipts passed verification for all 50 films,
including 230 perspectives and 124,036 simulation hash checks. These timings
use local emulation of AWS services. Live batch duration depends on the films
and concurrent API traffic.

A follow-up queued the same 50 films with all consumers ready before the
first delivery. Both runs verified all 50 films with zero retries or failed
reads. The eight-connection database pool had zero waiting clients at every
sample, and average CPU usage on the shared benchmark host reached 94–95%.

| Concurrent films | Elapsed time | Site read p95 | Completion callback p95 |
| ---: | ---: | ---: | ---: |
| 16 | 275.38 s | 860 ms | 574 ms |
| 32 | 284.66 s | 764 ms | 625 ms |

The saved dev `map-processing` plan updated the existing SQS mapping and world
function reservation in place. The live mapping, both reservations and the
regional quota were checked after apply. To restore the previous capacity,
set `maximum_concurrency` to 8 and `world_pool_capacity` to 64 in
`stacks/dev.yaml` and apply the reviewed component plan.

## Bulk uploads in dev (2026-11-26)

The H1 SQS event source admitted four single-film deliveries at a time. A batch
of 50 uploads could wait in the standard queue while up to four films wrote
intake and completion data through the shared API. Each film could dispatch up
to eight embedded worlds to the 32-slot world pool. To check intake capacity,
inspect the event source mapping's `ScalingConfig.MaximumConcurrency`.
Reserved concurrency on the function also serves other invocations.

An isolated run used the dev API 338 package and the deployed film worker
image to process all 50 films from the November 26 burst. It used local S3,
SNS and SQS emulation and an eight-connection PostgreSQL transaction pool. All 50
uploads were queued before workers started. The queue drained in 5 minutes
28 seconds with four active workers at peak and no retries or dead letters.
All 755 game, map, stats, leaderboard and upload-status reads issued during
processing succeeded. The 95th percentile was 718 ms and the slowest was 1.01 s.
Both selected replay artifacts and archived completion receipts were verified
for every film. Live dev smoke checks also passed. [API release](https://github.com/Mintograde/halospawns-api/actions/runs/45826847753)

During a batch, monitor queue age alongside API Gateway 5xx and integration
latency. Afterward, check selected viewer artifacts, completion receipts and
both the main and dead-letter queues. The existing visibility timeout and
per-message retry policy cover transient failures.

## Full-fidelity replay encoding in dev (2026-11-25)

Dev policy 51 selects `20261125-r2` with API `live=330`. The intake Lambda dispatches to world Lambda version 5. Both use image `sha256:0a547c829863643e024efc332565f99c6da0305d499fcb16ef8f47442cc50285`. The first live inventory check verified the compiled encoder and every binary pin across seven engine profiles and 129 exporters. The release catalog retained all 57 previous manifests. [Worker source](https://github.com/Mintograde/halospawns-infra/commit/1d459f4d93e451cc711fdf5de2689e85cee63d4f) · [API deployment](https://github.com/Mintograde/halospawns-api/actions/runs/45675554519)

The packaged release passed initial conversion, viewer rebuild and full reprocessing for 25 films. The exact deployed API package accepted all 75 callbacks plus the separate Beta 5 client-view flow. All 4,714,773 decoded ticks across 90 playable perspectives matched the previous release, with the same statistics, poses and diagnostic payloads. Total replay size fell from 2,250.4 MB to 2,053.5 MB. [Full measurements and reproduction steps](REPLAY_ENCODING_PERFORMANCE.md)

An isolated invocation of world Lambda version 5 converted a labeled Derelict perspective from the original dev S3 film and map versions. It reproduced the packaged world SHA-256 across 91,560 frames and 763 recorded hashes. Its only write was a versioned fragment in the private scratch bucket. The before/after history comparison matched all 1,799 conversions, 4,932 receipts, 474 map approvals and 4,796 settings snapshots. The public API health check passed and the processing and dead-letter queues were empty.

The dev plans contained three in-place resource updates in `map-processing`. The promotion applied the world Lambda and its invocation policy, followed by the intake Lambda. A separate state-only apply refreshed the `app-api` version output from 329 to 330. All six final dev plans had zero resource and output changes. The saved promotion directory was `.build/h1-promotions/20261125-185250-625ec6864812459ebe4f7c0f1d919134`. The commands below used `halospawns-dev` in `us-east-1`.

```powershell
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
./scripts/plan.ps1 dev app-api
$apiPlan = (Resolve-Path '.build/h1film-perf-pass/dev/api-output.planfile').Path
terraform -chdir=components/terraform/app-api apply -input=false -no-color $apiPlan
./scripts/plan.ps1 dev app-api
./scripts/promote-h1-film.ps1 -Stack dev

# Saved plans applied inside the promotion
$promotion = (Resolve-Path '.build/h1-promotions/20261125-185250-625ec6864812459ebe4f7c0f1d919134').Path
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worlds.planfile"
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worker.planfile"

foreach ($component in 'app-api','map-processing','frontend-site','uploads-ingest','ecr','tfstate-backend') {
    ./scripts/plan.ps1 dev $component
}
```

## Derelict embedded client recovery in dev (2026-11-25)

Derelict upload `e9674e02-5266-4cd1-9857-f6f0e6be4799` failed after the Beta 8 server recording passed all 802 sampled world hashes. The embedded recording for `0m3N meg` had a zero-filled engine build label and match ID. Exporter 50 rejected it during profile selection. The 23,382,074-byte file in `V:\gitgudreplays` matched the original S3 version byte for byte, with SHA-256 `e656cfbd4e0d9f062f188550fdad7c5577b4236d6e33545ba0b14fa2eee59900`.

Beta 8 exporter 51 uses the verified host's pinned engine to compare the embedded client's original inputs and network records with the host. For this player, all 26,677 inputs and 191,615 messages matched. The engine then played the client through its recorded end, checking RNG seeds and world hashes. The release retains all seven engine profiles and 121 prior exporters. In the 24 earlier regression films, statistics and all 1,673 match payload entries matched the previous release. [Client verification rules](COMPATIBILITY.md#beta-8-clients-missing-both-the-build-label-and-match-id) · [Converter changes](https://github.com/Mintograde/halospawns-infra/commit/8c3b304) · [API 324 deployment](https://github.com/Mintograde/halospawns-api/actions/runs/45542583107)

Dev policy 50 selects `20261125-r1` and world Lambda version 4. Both functions run image `sha256:99b331ae3f7b6cf8a21ae472c661bb2f0cc3457ab4a21e16924f654a9a56be8b`. The packaged worker passed all 25 films in initial conversion, viewer rebuild and full reprocessing. The deployed API accepted all 75 callbacks and the separate client-view case. The first live worker inventory check passed before activation.

Fresh upload `bff59dc7-ddcd-51e1-97b5-12e77fd2505a` converted the exact original S3 version through normal intake in 88.89 seconds. It produced game `55435e97-8899-48e6-bf89-2bfab4e6ca8c`. All three client worlds ran on the world Lambda. The host and Slatchey each verified 96,129 frames and 802 hashes (13:21). `0m3N meg` verified 79,680 frames and 664 hashes (11:04), and CTRL verified 91,560 frames and 763 hashes (12:43). The two shorter recordings retain their own clocks and lack recorded host-clock alignment. All four perspectives passed their RNG checks and 3,031 sampled world hashes. [Recovered replay](https://dev.halospawns.com/viewer/replay/01b2bf88-c3cc-42ff-b12a-aab0bb83c583)

Desktop and mobile Chrome played all four perspectives and passed paused seeking. The CDN returned the selected 79,634,313-byte viewer file with SHA-256 `90fa0964fd0c7eaaceb64097244385295a6f2fcd691e1fff08a04aad05b53d2b` and served range requests. The original failed upload and its pinned S3 version remain available for audit. All 1,682 prior replay selections, 44 attached views and every prior history fingerprint were verified. The new totals are 1,680 conversions, 4,813 receipts, 474 approvals and 4,677 settings snapshots. The processing and dead-letter queues were empty after recovery.

The focused and full dev plans showed three in-place updates in `map-processing`. The promotion applied the world Lambda and its invocation policy together, followed by the intake Lambda. The `app-api` state output moved from 323 to 324. All six final component plans had zero resource or output changes. All commands used the `halospawns-dev` profile in `us-east-1`. [Dev stack configuration](../../stacks/dev.yaml)

```powershell
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
$apiPlan = (Resolve-Path 'components/terraform/app-api/dev-app-api.planfile').Path
terraform -chdir=components/terraform/app-api apply -input=false $apiPlan
./scripts/plan.ps1 dev app-api
./scripts/promote-h1-film.ps1 -Stack dev

# Saved plans applied by the promotion
$promotion = (Resolve-Path '.build/h1-promotions/20261125-041753-f74f7c899df84bf5ab84b21fa53b6e2c').Path
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worlds.planfile"
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worker.planfile"

foreach ($component in 'app-api','map-processing','frontend-site','uploads-ingest','ecr','tfstate-backend') {
    ./scripts/plan.ps1 dev $component
}
```

## Concurrent replay uploads in dev (2026-11-23)

During the morning upload batch, API Gateway timed out 27 completion callbacks and three preparations at 30 seconds. PostgreSQL logged an 11.73-second wait on the exclusive Beta 8 engine advisory lock (query ID `-7683103009224538355`). The game upsert (query ID `2120058125330881593`) waited up to 76.90 seconds while its heatmap trigger updated a shared map row. Selecting the viewer file also updated movement revisions on those rows. Each failed delivery then waited out the queue's 5,400-second visibility timeout.

API 313 lets preparations share the engine lock. Engine retirement and configuration changes still take it exclusively. H1 completion batches heatmap and movement revision changes inside the existing transaction and applies them in map, player and cohort order at commit. Each source change and the cohorts visible to each movement change retain their revision increments. A rollback discards all staged work. [Preparation and heatmap changes](https://github.com/Mintograde/halospawns-api/commit/b6fa11497a9131b71127b7233deb28e39214c67a) · [Movement revisions and concurrency tests](https://github.com/Mintograde/halospawns-api/commit/146d4030d514b763631f90353e15164a48a84918)

The `20261123-r3` worker shortens the visibility of its own failed receipt before returning a partial batch failure. The first wait is 60–120 seconds. Subsequent waits back off with jitter. The 90-minute lease still protects running conversions and covers a hard Lambda timeout or an unsuccessful visibility change. The existing four-receive redrive policy applies. An isolated AWS Lambda event source mapping ran the exact release image with the same queue visibility and partial failure settings. The worker requested 117 seconds, and Lambda completed the second delivery and acknowledged the test message after 118.2 seconds.

The local PostgreSQL comparison ran 30 concurrent fresh uploads on the same engine and map and checked every receipt, selected viewer and game. With 200 ms of controlled work per transaction, preparation p95 fell from 6.94 to 1.02 seconds and completion p95 from 7.96 to 1.19 seconds. Without the added delay, preparation fell from 1.15 to 0.77 seconds and completion from 2.39 to 1.03 seconds. A two-connection probe also exercised the deployed database functions and rolled back both transactions.

Dev policy 49 activated `20261123-r3` on API 313 after all 24 packaged replay cases, the separate client-view case and live worker health passed. The original 30 uploads retained their completion receipts and selected viewer versions. The processing queue and dead-letter queue were empty at verification. [API build and publish](https://github.com/Mintograde/halospawns-api/actions/runs/45210559096)

## Capped embedded client recordings in dev (2026-11-23)

Dev policy 48 selects worker `20261123-r2` and world Lambda version 2. API 311 and viewer `146de7f` read match format v10. Exporter 50 checks the recorder’s FNET cap flag and retained records for each embedded client in Betas 6–8. A capped track carries its original source identity, network records and last recorded frame. The viewer disables that track and labels it from its own recorded roster. Each playable world must pass its own simulation checks. The release retains all seven engine profiles and all 118 previous exporters. [Converter and dev stack changes](https://github.com/Mintograde/halospawns-infra/commit/430a2d540c2a93a248999773049c2d0daf458806) · [API deployment](https://github.com/Mintograde/halospawns-api/actions/runs/45198566754) · [Viewer deployment](https://github.com/Mintograde/halospawns-svelte/actions/runs/45200383259)

Chillout upload `a48901d3-85f1-4f78-9644-88a10cae0681` was recovered through a fresh upload, `ccd6801c-405e-5b8f-85dd-f1154f06b7f5`, using the exact original S3 version. Kelley’s 312,237 retained network records end at frame 52,200 (7:15). The host, nofo and Bourne each verified 64,222 frames and pSylence verified 64,227. All 2,144 hash checks passed. Desktop and mobile Chrome played all four views and verified the disabled Kelley entry and paused seeking. The CDN response matched the selected artifact’s SHA-256. [Recovered replay](https://dev.halospawns.com/viewer/replay/2a3e62a2-a48c-49f4-8704-af8142d1e519)

All 24 packaged cases passed initial conversion, viewer rebuild and full reprocessing against the deployed API. The separate client flow passed. The 23 prior cases retained player statistics and all 1,583 match payload entries. The original failed upload, its source version and all prior history fingerprints were verified after recovery.

The dev migration was `20261123010000_h1film_capped_client_network.sql`. Under the `halospawns-dev` profile, the focused and aggregate plans showed three resource updates in `map-processing` for the child function, its invocation policy and the parent function. The promotion applied the reviewed child and parent plans in order. The `app-api` state output was refreshed from 309 to 311. All six final plans had zero resource or output changes. The processing queue and dead-letter queue were empty.

```powershell
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
./scripts/promote-h1-film.ps1 -Stack dev
# Terraform apply commands run by the promotion
$promotion = (Resolve-Path '.build/h1-promotions/20261123-151329-d9761c3462ff44819fea21cdd2e7b856').Path
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worlds.planfile"
terraform -chdir=components/terraform/map-processing apply -no-color "$promotion/worker.planfile"
# State-only API output refresh and final verification
terraform -chdir=components/terraform/app-api apply -input=false dev-app-api.planfile
./scripts/plan.ps1 dev app-api
./scripts/plan.ps1 dev
```

## Parallel world conversion in dev (2026-11-23)

Dev policy 47 selects `20261123-r1` on API 310. The intake worker invokes version 1 of the world Lambda, capped at eight children per film and 32 across dev. Both functions use 3,008 MB. The selected Jaywalk replay took 20.9% of the sequential worker's time, and Dread FFA took 31.3–33.2% in two runs. Both selected replay hashes and deterministic callback payloads matched their published versions. Set `worlds_per_film` to zero to stop dispatch while retaining the private scratch lifecycle. [Measurements and deployment evidence](WORLD_POOL.md)

## Mirrored-host double melees deployed (2026-11-16)

Mirrored-host double-melee detection is deployed in dev as worker/default
`20261116-r1`, policy 37, API 278 (`a147d8b`, CI 43887724133). Beta 5-8 use
exporter 39 with exact exporter-38/36 binaries; all seven profiles, 82 exporters
and every prior recipe remain. The original client reports and accepted host
verdict copies retained in a mirrored host account can establish definition 2
without an embedded client world. Missing, capped or conflicting evidence stays
unknown. `.minto` now has two complete double-melee kills in replay
`69e50a6e-85ba-49b3-972b-67133f77f75d`: CTRL at 11896 and JukkisP at 24553.

All 121 affected games succeeded in 50 audited batches. Across the original
410 games, verified double melees increased from 123 to 133
(10 recovered across 8 games); unknown kill classifications fell
from 213 to 203. Doubles included in complete player totals increased from
95 to 103. All 262 backwhacks, 2598 verified three-shots and
750 three-shot estimates remain unchanged. Their existing evidence paths already
handle the corresponding host observations/client accounts; original hit clocks
cannot establish an otherwise missing miss-free shot history.

Every other statistic and all replay bytes remain: 17 standalone files and
10,833 payload entries in 104 match files. All 289 unaffected original games
are unchanged. Two separate client views are reattached with identical bytes
and original clocks (167,368 frames / 1,396 hashes); the other four remain
attached to unchanged hosts. All original history remains. Final totals are
459 conversions / 2,894 logical receipts / 2,488 H1 attempts /
474 approvals / 2,758 settings snapshots; client history is
37 uploads / 38 attempts.

All 295 Node / 123 packaged worker / 2,501 API CI tests, 17 packaged cases /
51 exact deployed-API callbacks, seven retained cases / 21 callbacks and the
separate client flow pass. Live API/CDN hashes and desktop/mobile Chrome counts,
filtering, lead-in seeks, playback and perspective switching pass. The first
cold inventory health exceeded 300 seconds; the full warm retry passed before
the saved promotion's final policy/API/image-fenced activation. All six dev
postplans have no resource actions; API output refresh and final no-op pass.
Queue and DLQ are empty. No migration, frontend or production deployment.
Retain compatible API readers, every recipe/generation, receipt archive access
and all archived versions on rollback.

See [CLIENT_MELEE.md](CLIENT_MELEE.md) and `.build/client-melee/`.


## Backwhack and double-melee coverage deployed (2026-11-15)

Backwhack and double-melee coverage corrections are deployed in dev as
worker/default `20261115-r3`, policy 36, API 274 (`e8bf153`, CI 43743933684).
Beta 5-8 use exporter 38 with exact exporter-36 binaries; all seven profiles,
78 exporters and every prior recipe remain. Original lethal damage and actual
assassination-branch observations resolve negative classifications despite
incomplete kill-credit attribution. All 251 verified backwhacks and 119 verified
double melees remain, including Seizen's Fallout example. Three-shot verified
counts and estimates remain unchanged: original hit clocks cannot prove that
there was no unreported miss.

All 174 affected games succeeded in 67 audited batches. Backwhack unknown kill
classifications fell from 268 to 1; double-melee unknowns fell from
357 to 201. Backwhacks counted in complete player totals increased
from 203 to 241, and double melees from 80 to 92.
All other statistics, 19 standalone viewer files and
16,728 payload entries across 155 match files remain.
All 219 unaffected games are unchanged. Three separate client views are
reattached with identical bytes and original clocks; the other three remain
attached to their unchanged hosts. All original history remains: 442 conversions,
2,756 receipts, 2,367 H1 attempts, 474 approvals and 2,620 settings snapshots;
client history is 35 uploads / 36 attempts.

All 262 Node / 122 packaged worker / 2,441 API CI tests, 15 packaged cases /
45 exact API callbacks, five retained cases / 15 callbacks and separate client
flow pass. Live API/CDN and desktop/mobile Chrome checks pass. First live health
and all six no-op postplans pass; queue/DLQ are empty. Candidate r2 was published
but never activated; do not promote it. No migration, frontend or prod release.
Frontend changes remain local/uncommitted. Retain compatible readers, all recipes
and generations on rollback. See `lambda/h1_film/REPORT_METRICS_REVIEW.md` and
completed handoff `20261115-infra-api-svelte-metric-coverage`.

See [REPORT_METRICS_REVIEW.md](REPORT_METRICS_REVIEW.md) for source evidence,
compatibility, exact release pins and the complete backfill audit.

## Host-only double melees deployed (2026-11-15)

Host-only double-melee definition 2 is active in dev as worker/default
`20261115-r1`, policy 35, API 272 (`4ef3481`, CI 43732127471). Beta 5-8 use
exporter 36; all seven profiles, 70 exporters, old recipes and definition 1
remain. The original host's accepted reliable hit-report clocks, a conservative
map-wide melee timer bound and an observed grenade cancellation prove the
remote sequence without the attacker's client film. Missing evidence stays
unknown. Seizen's Fallout kill at tick 7206 now counts.

All 342 audited host reparses succeeded and are selected: 119 verified doubles
across 86 games, with unknown kill classifications reduced from 878 to 357.
Every other statistic, all 27 standalone viewer files and 32,574 payload entries
in 315 match files remain. All 51 earlier-engine games are unchanged. Six
separate client views are reattached with identical bytes and original clocks
(428,941 frames / 3,578 hashes). All original history remains; totals are 442
conversions / 2,582 receipts / 2,193 H1 attempts / 474 approvals / 2,446 settings
snapshots. No failures, retries, concurrent arrivals or active attempts remain.

Native/WASM parity, packaged/exact callbacks, retained recipes, API CI,
desktop/mobile Chrome and both frontend builds pass. First live health and all
six no-op postplans pass; queue/DLQ are empty. Frontend changes remain local and
uncommitted, including the mobile event-filter height correction. No migration,
frontend or production deployment. Keep compatible readers and every recipe
and stored generation on rollback.

See [DOUBLE_MELEE.md](DOUBLE_MELEE.md) for proof, exact deployment commands and
validation evidence. Handoff `20261115-infra-api-svelte-double-melee` is complete in all three repositories.

## Beta 8 deployed (2026-11-14)

Beta 8 is active in dev as worker/default `20261114-r3`, policy 34, API 266
(`eebd1fd`, CI 43611516616), with additive migration
`20261114040000_h1film_beta8.sql`. Exact `beta-8` / `3194e680` source supports
format 3 / protocol 9848 / 120 Hz, client-decided teleports, Mythic bots and
host/embedded-client worlds. Beta 8 adds 35/5/13 and match v8; all seven profiles,
66 exporters and old recipes remain. Seventy PB2 approvals match Beta 4/5/6/7
with immutable audited lineage; 22 MCC multiplayer maps use the existing
automatic policy. `halo1_pc_pb2_beta8` shares assets at engine revision 1.
Seven source-generated presets and real setting labels/default comparisons are
available through the API and local frontend. All 428 conversions, 2,226
receipts, 382 prior approvals and 2,090 settings snapshots are unchanged
(474 approvals total). Native/WASM full streams match for ten generated worlds:
16,812 ticks / 146 hashes. All 13 final packaged cases / 39 exact API callbacks,
separate client flow, Chrome desktop/mobile readers, unit suites and both
frontend builds pass. First live health and all six no-op postplans pass;
queue/DLQ are empty. Candidate r2 was registered but never installed/activated:
the API guard caught its filename suffix. Do not promote r2. Final r3 corrects
only that suffix and preserves all replay bytes and previous names. Frontend
stays local/uncommitted; no live upload, historical reparse or prod action.
No exact-source player Beta 8 film was available; generated fixtures are not
live player canaries. Keep migration/readers/engine/approvals and every recipe
on rollback.

See `BETA8.md` for exact hashes, validation limits, component plan/apply commands
and evidence; handoff `20261114-infra-api-svelte-beta8` is complete in all three repositories.

## Neutral-baseline spawn backfill completed (2026-11-14 UTC)

The user-authorized neutral-baseline backfill is complete in dev: all 339
original games have successful selected exporter-34 generations. API 265
(`42bd83d`, CI 43562257607), worker/default 20261114-r1 and policy 33 remain.
The original 48 submissions were reconciled before the remaining 291 resumed;
all 112 immutable batch intents have confirmed responses. The user's concurrent
uploads are separate: 36 new games were observed at the final audit. Frontend
changes remain local/uncommitted, including the separate Overview panel removal.
No frontend or prod deployment occurred.

The original games retain 33,371 observed spawns (33,371 measured), 689 random
randoms and 7,367 non-highest selections. Coverage is 311 complete / 28 partial
games, with 0 unknown observed spawns. Definition 2 requires an actual neutral
point; positive odds must be strictly more than twice its chance. Every event
retains the evidence for API-only rule changes. Alternate thresholds were
checked without modifying stored products or frozen classifications.

All prior statistics, observations, graph/occupancy hashes and source pins are
preserved. All 78 legacy viewer files and 27,918 logical entries in 261 match
artifacts remain. Six separate client views are reattached through audited
uploads, with identical viewer bytes, original clocks and exporter 31 (428,941
frames / 3,578 hashes). All original history remains; the resume baseline of
1,895 receipts, 388 conversions, 380 approvals and 1,759 settings snapshots has
identical logical hashes. The earlier receipt-hash bridge and original
attempt/client records also pass preservation checks.

Database allocation is 410,852,149 / 500,000,000 bytes at the final audit,
including concurrent uploads. All 291 resumed host completions use the compact
response contract; their maximum acknowledgement is 487 bytes. The original 48
receipts remain intact. All 15 native canary reads pass on API 265. Feature
validation passed 2,348 API tests, 204 Node / 121 worker Python tests, 856 site
tests and both frontend builds. All 21 packaged host cases / 63 exact API
callbacks, six retained cases / 18 exact callbacks and the separate client flow
passed. Live canaries passed CDN range/CORS/full-hash checks. All six resumed
dev infrastructure plans are no-op. Batches stayed within four games / 230 MiB
and 20 outstanding host attempts. The film queue and DLQ are empty at the final
operational check. Keep every old recipe, both spawn definitions, compatible
analysis/storage readers and forward migrations on rollback.

Evidence: infra `.build/spawn-neutral-baseline/COMPLETED.json`,
`compare-all-summary.json`, `inventory-after-summary.json`,
`history-resume-summary.json`, `client-verification-summary.json`,
`storage-final.json`, `operational-final-confirmed.json` and
`postplans-resume.log`. The original pause is retained as
`PAUSED-20261114T035241Z.json`; authorization and live pins are in
`RESUME-APPROVED.json` and `api-pin-resume.json`.

## 2026-11-14: Shared database storage before baseline resume

Shared storage is deployed in dev as API 265 (`42bd83d`, CI 43562257607).
Migrations `20261114020000_h1film_shared_storage.sql` and
`20261114030000_h1film_native_read_expansion.sql` are applied. Database allocation
is 355.43 / 500 MB. All historical hashes, 1,895 receipts, 1,759 settings snapshots
and 426,792 logical values remain; 415 settings sets / 103,550 physical values
and 338 native documents replace redundant copies. New completions return small
acknowledgements with lossless SQL snapshots; old archived callbacks retain their
original responses. All hot data remains in PostgreSQL. Keep these readers,
migrations and the earlier S3 archive reader on rollback. Sampled warm reads are
unchanged or faster; the TOAST expansion fix is required for career performance.
The local site reuses detail analytics; frontend changes remain local/uncommitted.
The neutral-baseline backfill remained paused during this storage release.
Its later user-authorized completion is recorded above; original evidence and
worker/default 20261114-r1 / policy 33 remain. See `../../../halospawns-api/docs/h1film-shared-storage.md` and completed handoff
`20261114-api-infra-svelte-shared-storage`.


## Receipt archive reader and database recovery (2026-11-14 UTC)

API 263 (`065ee44`, CI 43555606157) reads superseded completion bodies from
private, exact-version S3 objects. Infra `0932436` adds only the archive bucket
environment and `s3:GetObjectVersion` on `database-archive/h1film-completions/*`.
No worker/default/policy change was made. Release expiration excludes this
prefix. Preserve the reader, IAM, environment and all archive versions on rollback.

The API-owned migration drops four unused settings indexes and adds protected
receipt storage pointers. All 1,549 eligible bodies passed exact-version read-back;
a live historical callback returned the identical response through API 263.
The final all-database size is 409,369,397 bytes (81.9% of 500 MB) after a
5.75-second receipt-table compaction. All settings and historical identities
remain. See `../halospawns-api/docs/h1film-receipt-archives.md` for full evidence.

Commands: `scripts/plan.ps1 dev app-api`; save/review the same component plan
with `terraform -chdir=components/terraform/app-api plan -var-file=dev-app-api.terraform.tfvars.json -out=<plan>`;
`terraform -chdir=components/terraform/app-api apply <plan>`. The 1-add/3-change/
1-destroy count includes replacement of the configuration-promotion invocation,
not deletion of a bucket, function or history. Full `scripts/plan.ps1 dev` then
had zero resource actions and only the API 262-to-263 output refresh. Its reviewed
refresh-only apply changed no resources; the final component plan is no-op.
All 17 component tests pass. Plans/apply logs are `.build/receipt-archives-*.log`.

The paused neutral-baseline backfill was not resumed. Its inventory scripts now
return SQL receipt hashes and retain a verified bridge from every original
Python hash. Do not rerun older full-receipt audit downloads. The before script
refuses to overwrite its original baseline. See both repos' completed handoff
`20261114-api-infra-receipt-archives`.

## Large compact match recovery deployed (2026-11-13)

The twenty failed November 13 eight-player Beta 7 uploads are recovered in dev
with worker/default `20261113-r2`, policy 31, API 254 (`e2f5f2b`, CI
43374833145), and additive migration `20261113010000_h1film_large_match_replay.sql`.
The old packer incorrectly capped aggregate logical entries at the physical
file's 512 MiB limit. Viewer 12 / match v7 permits 2 GiB logical data while
retaining the 512 MiB physical/per-entry caps and all verification. Beta 7
uses 33/5/12 with exact exporter-32 binaries; all six profiles / 59 exporters
and every old recipe remain. Other defaults and separate client 31 are unchanged.
All twenty fresh audited recoveries are processed and selected: 153 playable
worlds / 8324325 ticks / 69441 hashes with zero mismatches; 14
original desynchronized client views remain explicitly unavailable. All 47 original
upload rows, 309 previous games, old artifacts, statistics and history remain.
Totals are 378 conversions / 1837 receipts / 1512 H1 attempts /
360 approvals / 329 games. Queue and DLQ are empty.
196 Node / 118 worker tests, API CI, 1849 viewer tests and both builds pass.
Nine final packaged cases / 27 exact callbacks, six retained cases / 18 callbacks,
and separate client flow pass. All 19 earlier corpus cases preserve statistics
and 576 match payload entries; the two canaries preserve all 337 logical entries
offline and every live payload except the expected new host upload identity.
First live health, all six postplans, all 20 API/CDN checks and real Chrome
desktop/mobile playback, paused seeks and perspective switching pass.
Candidate r1 was registered but never installed/activated: the exact API guard
rejected its viewer-12 filename suffix. Do not promote r1. Final r2 fixes only
that suffix and retains every old name. Frontend readers stay local/uncommitted;
no frontend or prod deployment. Keep migration, v7 readers/capability and every
recipe on rollback. See `lambda/h1_film/LARGE_MATCH_REPLAY.md`, `DEPLOYMENT.md`
and completed handoff `20261113-infra-api-svelte-large-match-recovery`.

Image: `sha256:b206c002a3350828d5ad36a8445677b2f7d6afecd57025228f323a25f7b7f74a`.
Source inventory/recovery evidence: `.build/recent-failures-20261113/`.
Guarded promotion: `.build/h1-promotions/20261113-063003-3f5dee8de4a746aa8a033a7be9875f18/`.

The owning infrastructure component is `map-processing`; `app-api` only
refreshes its CI-managed version output. Runtime, reader contracts, recipe
registry, release checks, tests, `scripts/test-h1-film-release.ps1`, and
`stacks/dev.yaml` change. Memory remains 3008 MiB, timeout 900 seconds,
reserved/SQS maximum concurrency 50, batch size 1, and worlds run sequentially.
The API owns the additive migration and API reader changes. Frontend changes
are the v7 contracts, range reader, session routing and regression tests.

Exact commands from the infra root:

- `scripts/plan.ps1 dev app-api`: zero resource actions; API output 253 -> 254.
- `.build/recent-failures-20261113/refresh-api-state.ps1` ran
  `terraform -chdir=components/terraform/app-api plan -refresh-only -no-color -var-file=dev-app-api.terraform.tfvars.json -out=L:/bens_stuff/projects/halospawns-infra/.build/recent-failures-20261113/api254-refresh.planfile`,
  verified the saved plan and live API code pin, then applied that saved plan.
- `scripts/promote-h1-film.ps1 -Stack dev` ran the focused worker plan and
  `terraform -chdir=components/terraform/map-processing plan -no-color -var-file=dev-map-processing.terraform.tfvars.json -out=L:/bens_stuff/projects/halospawns-infra/.build/h1-promotions/20261113-063003-3f5dee8de4a746aa8a033a7be9875f18/worker.planfile`.
  Guarded apply of that saved plan changed only the H1 image URI/digest:
  0 add, 1 change, 0 destroy. First health passed and policy 31 activated.
- `scripts/plan.ps1 dev`: all six components are no-op.

Only the dev account/profile was used; no AWS/profile/session blocker remains.


## Improbable spawn metrics deployed (2026-11-12)

Dev API **253** (`7cc59dc`, CI **43356594104**) and worker/default
**20261112-r4**, policy **30**, are active. Image:
`sha256:2c1c1afb4865d686d43eec10428df6f68e116cd641614085352dfb05903008f6`. Six host exporter-32 entries retain all six profiles,
58 exporters and prior recipes. Separate Beta 5 client exporter 31 is unchanged.
Memory remains 3008 MB; worker/SQS maximum concurrency 50 and batch size 1 remain.
No migration, frontend deployment or prod change. Frontend stays local/uncommitted.

Definition 1 flags the chosen spawn when its modeled chance is at most half the
highest chance and at least 10 percentage points lower. The separate non-highest
count excludes tied maxima. Successful initial spawns and respawns count; forced
or unobserved selections stay unknown. Host-only, pre-end evidence retains every
event's probabilities, ratio/gap, point, player and source tick for future threshold
analysis. The model is continuous independent-uniform squared ratings, not exact
finite correlated PRNG odds. Private observations do not enter viewer payloads.

All **282** eligible games succeeded and are selected across **83** audited batches:
**27053 observed / 27053 measured / 0 unknown spawns**, **3021 improbable**,
**5692 non-highest**; **256 complete / 26 partial** games. Every previous
native statistic and scoreboard value remains. Graph/occupancy hashes, all
78 legacy viewer files and 20333 entries across 204 match containers are unchanged.
1 scoreboard hash differs solely because adding the product normalizes JSON
number spelling (for example 375.0 to 375). Restoring only those spellings reproduces
every original hash exactly; old manifests/generations remain immutable.

All six previously current completed client sources were reattached through fresh
audited uploads. Viewer bytes, source pins, verification and timeline clocks match.
All old rows remain. Final totals: 311 conversions, 1790 receipts,
1512 H1 attempts, 360 map approvals; 20 client uploads / 21 client attempts.
Fresh inventory has no applicable old selected host recipe or active reparse.

One API batch response timed out after all eight jobs were confirmed; its saved ID
was reconciled without redispatch. API timeouts also left 26 completed artifacts
awaiting callback. Their source-bound manifests were verified and exact frozen jobs
were redelivered in groups of four after the original invocation bound. All cached
receipts are selected; no new attempts or simulation were needed. Unsubmitted
batches were reduced to four games and at most 20 outstanding attempts. Preserve
the 28 original in-flight deliveries: their completed receipts will acknowledge on
automatic redelivery. No visible/delayed work or DLQ messages remain. No purge,
visibility change, original replacement or queue configuration change occurred.
The two previously completed camo attempts also retain their completed status and
immutable original history; their original deliveries were already awaiting acknowledgement.

193 Node, 117 packaged worker, 102 Rust, 2,284 API unit, 849 site and 1,844 viewer
tests pass, as do API CI and both frontend builds. All 19 packaged cases / 57
exact API callbacks, six retained hosts / 18 callbacks, and separate client flow
pass. Five native/WASM exports are byte-identical; Beta 3's 25 new rating values
differ by one ULP with identical prior fields, choices and classifications
(maximum probability/ratio/gap delta 1.435e-7). All six prior field streams match.
Cold 300-second inventory health timed out; warm inventory and guarded activation
passed. All six dev postplans are no-op. Live API/CDN range, CORS and full hash
verification passes. Real Chrome at desktop/phone widths checks complete and
partial counts, the broader event filter and paused player/time seeks for legacy
and Beta 7 match replay formats, without errors or overflow.

Infra changes are the host source hooks, private encoder observations, probability
derivation and validation, schemas, retained registry entries, release guards,
tests, feature documentation, and `stacks/dev.yaml`. The owning component is
`map-processing`; `app-api` only refreshes its CI-managed version output.
From the infra root, `scripts/plan.ps1 dev app-api` showed output 252 -> 253
with zero resource actions. `.build/spawns/refresh-api-state.ps1` ran
`terraform -chdir=components/terraform/app-api plan -refresh-only -no-color
-var-file=dev-app-api.terraform.tfvars.json
-out=L:/bens_stuff/projects/halospawns-infra/.build/spawns/api253-refresh.planfile`,
checked the saved JSON plan and exact live code pin, then applied that saved plan.
`scripts/promote-h1-film.ps1 -Stack dev` ran the focused worker plan and saved
`terraform -chdir=components/terraform/map-processing plan -no-color
-var-file=dev-map-processing.terraform.tfvars.json
-out=L:/bens_stuff/projects/halospawns-infra/.build/h1-promotions/20261113-033555-bf5f4ed78c0d422495b36a74799152bc/worker.planfile`.
It verified and applied only the H1 Lambda image/digest change (0 add, 1 change,
0 destroy). After the cold health timeout, `.build/spawns/resume-promotion.ps1`
rechecked full warm health, exact API callbacks and image pins before activating.
`scripts/plan.ps1 dev` then confirmed all six components are no-op. No AWS
profile/session blocker remains. All commands used dev account/profile only.

Evidence: `.build/spawns/final-audit.json`, `.build/spawns/`, and
`.build/h1-promotions/20261113-033555-bf5f4ed78c0d422495b36a74799152bc/`.
Contract and model details: `lambda/h1_film/IMPROBABLE_SPAWNS.md`.
Rollback must retain compatible spawn readers/capabilities, all engines and recipes,
published generations and original audit history.


## Per-world player camouflage deployed (2026-11-12)

Dev worker/default **20261112-r3**, policy **29**, and API **252**
(`93a0308`, CI **43284914787**) are deployed. API 251 (`f7ec001`) first
added camo reader admission; API 252 fixes regenerated host identity lookup.
The image digest is
`sha256:e328ce0e061fcfec25120da02981d30b5a566df376700333fd4049c23d14aef5`. Six profiles / 52 exporters retain every old recipe;
new host defaults use exporter 30 and the separate Beta 5 client uses 31.
No migration, frontend deployment or prod action occurred. Frontend changes
remain local/uncommitted. Memory stays 3008 MB, concurrency/SQS maximum 50,
batch size 1, and worlds run sequentially.

All 282 applicable existing games have selected camo generations:
76 audited batches / 282 successful attempts, with no failures.
The six completed separate Beta 5 client recordings were regenerated through
fresh audited attachments to their new hosts, preserving every original upload
and attempt (including the two old failed clients). Their 428,941
frames / 1,418,192 player snapshots differ only by camo;
poses, source hashes, verification and timeline clocks are unchanged.

The first fresh client attempt exposed an existing host-generation reader bug:
API 251 returned the original conversion's exporter 12 pin alongside the new
exporter 30 host. The worker rejected it before simulation. API 252 resolves
the exact successful reparse identity with all source/generation fences intact.
The failed attempt remains; its audited retry succeeded. Six new PostgreSQL
regressions, 28 existing client lifecycle cases and the full unit suite pass.

Every previous native statistic, scoreboard/graph/occupancy hash and source pin
is unchanged across all 282 games. The 78 legacy viewer files and
204 match containers now carry the added field; all
19,431 non-world match payload entries remain exact.
All original history is preserved: 311 conversions / 1,508 receipts / 1,230 H1 attempts / 360 approvals.
The client tables contain 14 uploads / 15 attempts.
Final inventory finds no applicable old selected recipe or active reparse.
All six dev postplans are no-op. No visible/delayed work or DLQ messages remain. Two original SQS deliveries
are still in flight under the unchanged 90-minute visibility timeout; both
attempts are completed/selected after exact frozen-job redelivery replayed their
saved completion manifests. They will acknowledge their cached receipts on
automatic redelivery. Do not purge or replace the originals.

Candidate r2 was installed but never activated; its two inventory checks hit
the former 180-second limit. Final r3's cold full-inventory check also reached
its 300-second bound. The complete warm inventory passed, and guarded resumption
rechecked the exact API version/hash, manifest, worker image/environment digest,
runtime settings, expected policy 28 and all saved exact callback evidence before
activating policy 29. Original failed health evidence remains. Do not promote r2.
All 19 final packaged outputs and the separate client are byte-identical to the
r2 camo corpus. Six retained host recipes / 18 API callbacks and client exporter
13 preserve their original bytes, timelines and statistics.

183 Node / 114 packaged worker / 101 encoder / 2,278 API unit / 1,819 viewer /
847 site tests, both frontend builds, 19 packaged cases / 57 exact API callbacks,
the separate client and 326,877-tick / 2,726-hash native/WASM parity pass.
The complete corpus preserves all unrelated frame/pose data and 542 non-world
entries. Live API/CDN range, CORS and complete SHA-256 checks pass for the reported
Hang 'Em High canary. All five worlds verify 352,979 ticks / 2,945 hashes with
zero mismatches. Chrome at 1440x900 and 390x844 checks host and client zero,
partial, full and backward-seek restoration against exact recorded values.
Skinned-body and held-weapon materials follow proportional opacity; independent
client quantization is retained. Screenshots show visible fades, with no page
errors or overflow. The browser uses the normal replay scrub gate to hold a
frame while progressive loading retains its playback intent.

See [CAMO_AMOUNT.md](CAMO_AMOUNT.md) and `.build/camo/final-audit.json`.
Keep the capability reader and every recipe on rollback.

## Backwhacks and double-melee kills deployed (2026-11-12 UTC)

Dev API **250** (`918d938cd9dd8230457a60897db8b3321eaf7b72`, CI
**43134370060**) and worker/default **20261112-r1**, policy **28**, add
definition-1 `backwhack_kills` and `double_melee_kills`. Worker source is
`07836e1`; the immutable image digest is
`sha256:1b4278a4d58129e635e27b33806945a9c3dc987d42dff929573bdf1605523e4c`.
See [MELEE_METRICS.md](MELEE_METRICS.md) for exact source evidence, strict
cooldown semantics and coverage. Double melee requires two damaging swings
against the same enemy lifetime, a successful grenade cancellation, and a
lethal second hit strictly before the original timer expires. Remote host
animation cannot prove client timing; unresolved candidates stay unknown.

Three exporter-29 entries bring the retained inventory to **six profiles /
45 exporters**. Beta 5/6/7 defaults are **29/5/5**, **29/5/10**, **29/5/11**;
earlier engines remain on 28. All old recipes and exact binaries remain.
The API reader capability is `melee_metrics: halospawns.h1GameplayMetrics.v1`;
career sums include only complete definition-1 participant counts. No migration
or replay-format change. Retain the capability/readers and every pinned recipe
on rollback. Frontend stays local/uncommitted; no prod release.

Release checks pass: **182 Node**, **114 packaged worker**, **2,264 API CI**
(325 skips), 14 isolated PostgreSQL cases, **847 site** tests and both builds.
Final native/WASM full-export parity covers **170,807 ticks / 1,424 hashes**.
All **18 packaged cases / 54 exact deployed-API callbacks**, retries and the
separate Beta 5 client flow pass. Six retained exporter-28 recipes pass another
18 exact API callbacks. Comparison with r3 preserves old native statistics,
**410 match payload entries**, four legacy viewer files and both separate
client artifacts across the 16 pre-existing cases.

Publication used `scripts/publish-h1-film.ps1 -Tag 20261112-r1` with the full
retained engine store and 18-case corpus. The API-only version output refresh
249 -> 250 applied zero resource changes. `scripts/promote-h1-film.ps1 -Stack
dev` verified the numeric API code hash, registered the release, applied only
the worker image/digest, passed the first full live health check and activated
policy 28. All six `scripts/plan.ps1 dev` postplans are no-op. Memory 3008 MB,
900-second timeout, reserved/SQS concurrency 50, batch size 1 and sequential
world processing remain unchanged.

The user-authorized backfill freezes **227 games**: 27 Beta 5, 146 Beta 6 and
54 Beta 7, grouped into 64 audited batches of at most eight replays / 230 MiB
of source verification. All three engine canaries succeeded and were selected;
their eight verified backwhacks preserve prior native metrics, score/graph/
occupancy hashes, 161 match payload entries and one legacy viewer file.
Worthy's live API/CDN range/CORS/full hash checks pass; all five views verify
213,755 ticks / 1,783 hashes.

All **227 attempts succeeded and selected their new generations**, with no
failures or recovery batches. The 981 participant appearances contain **158
verified backwhacks**: 810 complete / 171 partial totals, with 146 unresolved
kills. Double melee has 579 complete / 402 partial totals, **zero verified
positives** and 548 unresolved kills; unknown is not a measured zero. Existing
native analytics (including pistol counters and three-shots), scoreboard,
graph and occupancy hashes all match. All **27 legacy viewer files** and
**19,910 payload entries across 200 match files** are unchanged. The 51 older
engine games retain their complete original inventory and native analytics.

Four new Beta 7 films arrived during the rollout and automatically selected
exporter 29 without reparsing: **231 games** now have both metrics, containing
**162 verified backwhacks** including the four new films' four observations.
No eligible processed game is missing the product, and no attempt remains
active. Default PB2 2v2 now has **222 games**, **111 complete-count backwhacks**
(662 measured appearances / 190 games), and zero complete-count double melees
(455 appearances / 172 games). A read-only run of the identical career query
restricted to the original inventory reproduces every prior field for the
original 218-game scope after removing only the two new metrics. The initial
unrestricted comparison correctly flagged the four arrivals; its evidence is
retained rather than replacing the baseline.

Live API-backed Chrome passes all three canaries at 1600/390 px and the career
totals, with correct coverage/example links and no errors or overflow. All
307 original conversion identities/jobs, 995 receipts, 721 H1 attempts and
360 map approvals remain. Audit totals are **311 conversions / 1,226 receipts /
948 H1 attempts / 360 approvals**. The worker/API pins match and queue/DLQ are
empty. Frontend remains local/uncommitted.

Evidence: `.build/melee-deploy/`, publication
`.build/h1-releases/20261112-r1-publication/`, packaged corpus
`.build/h1-contracts/20261112-r1-a094adb80bba4dc4a6877d333040292a/`, promotion
`.build/h1-promotions/20261112-013728-8d1ade1e6c26462bb59ce73390e8da15/`.
Live browser evidence is in sibling Svelte `smoke-runs/melee-deploy-20261112/`.

## Most three-shots record API deployed (2026-11-11 UTC)

Dev API **248** (`f133141`, CI **43093137198**) adds a single-match three-shot
record from retained complete verified definition-2 gameplay totals. Existing
filters, tied holders and unavailable/zero distinctions apply. H1 worker/default
**20261111-r3**, policy **27**, and Xbox **stats-20261111** remain unchanged.
No migration, reparse or worker release was needed. All 2,219 API tests/320
skips, 19 local PostgreSQL cases, 844 site tests and both frontend builds pass.
Live Chrome validates cumulative/player/map cards, exact links, unavailable
Xbox data and 1600/390/320 px layouts without errors or overflow. Default PB2
2v2 remains 218 games; its record is Bibleman with 9 on Dreadnought (November 8).
Frontend help/test changes remain local/uncommitted; no prod action.

Commands from the infra root: `scripts/plan.ps1 dev app-api` showed only API
version output 247 -> 248. `atmos terraform plan app-api -s dev -refresh-only
-out=L:/bens_stuff/projects/halospawns-infra/.build/three-shot-record-api-refresh.tfplan`
created the saved plan. `terraform -chdir=components/terraform/app-api show -json`
inspection confirmed zero resource actions and exactly that output change before
applying the saved plan with `terraform -chdir=components/terraform/app-api apply`.
Apply reports zero added/changed/destroyed. `scripts/plan.ps1 dev` confirms all
six components are no-op. No AWS/session blocker. Only this deployment log is
edited in infra; evidence is under `.build/three-shot-record-*`, sibling API
`.build/career/three-shot-*` and frontend `smoke-runs/three-shot-record-20261111/`.

## Native pistol counters deployed (2026-11-11 UTC)

Dev API **247** (`01b747c6b2e046131d6eb5bf0ac5b0f7dbff66b7`, CI
**43085556999**) and worker/default **20261111-r3**, policy **27**, export the
original game's paired pistol shots/hits for career accuracy. Worker sources
are `3f13b06` (counter export) and `c8b7e62` (bounded inventory health timeout).
The immutable image digest is
`sha256:55017a64b2d0e6865d31815ae507de2705070a34d68992e96368316cc2e68bd9`.
See [PISTOL_ACCURACY.md](PISTOL_ACCURACY.md) for the game-source trace, counting
rule, match-end cutoff, null semantics and reader capability.

Six new exporter-28 entries retain every old recipe and all six profiles,
for **42 exporters**. Defaults are Beta 3/Arena **28/4/4**, Beta 4 **28/4/5**,
Beta 5 **28/5/5**, Beta 6 **28/5/10**, and Beta 7 **28/5/11**. Client-view
recipes, analytics revisions and viewer formats remain. Career, player, map,
category, gametype, records and ranking queries prefer paired native counters,
using summed hits / summed shots. Three-shot definitions and calculations are
unchanged. No migration or prod action. Frontend help changes remain local.

All six native/WASM comparisons pass: **321,743 ticks / 2,683 hashes**, with
identical counter products. Beta 4 uses the bot recording for native parity;
the known Weld native-reference limitation in `BETA4.md` remains. Packaged Weld
WASM still verifies all 88,043 ticks / 734 hashes. Final r3 passes **16 packaged
cases / 48 exact API callbacks**, receipt retries, the separate Beta 5 client
flow, and six retained recipes. Existing native analytics, **410 match payload
entries**, four legacy full viewer files and separate client artifacts remain
identical. Tests pass: **161 Node**, **111 packaged worker**, **100 Rust** (one
opt-in profiling test ignored), **2,219 API CI** (314 skipped), 13 isolated
PostgreSQL cases, **843 site**, both frontend builds, and ten final help tests.

Candidate r2 was installed but never activated: its complete retained-engine
inventory exceeded the old 60-second health subprocess timeout three times.
The final r3 changes only that bound to 180 seconds and the promotion CLI read
timeout to 210 seconds. Its first full live health passes in **120.734 seconds**,
with all engine/encoder hashes verified before activation. The failed r2
release and promotion evidence remain. Memory **3008 MB**, worker concurrency
**50**, SQS concurrency **50**, batch size **1**, sequential worlds and the
900-second worker timeout remain unchanged.

The authorized backfill freezes **275** existing completed PB2 games (32 Beta 3,
19 Beta 4, 27 Beta 5, 146 Beta 6, 51 Beta 7). Its original 97-batch plan is retained;
after the first 34 batches, only undispatched sources were regrouped into
46 batches of at most eight replays / 230 MiB of source verification. One
three-game recovery batch gives 81 audited batches / 278 attempts before the
late-arrival follow-up below. The
Worthy canary `5fd1a62e-6547-41d9-a76e-94575ee67f98` is selected successfully:
seven measured participant pairs, 1,328 pistol shots / 598 hits; all old native
analytics, scoreboard/graph/occupancy hashes and 98 replay payload entries are
identical. Live API/CDN range, CORS and full-file hash checks pass, with all five
views verified (213,755 ticks / 1,783 hashes).

All **278 games** are now successfully reprocessed and selected. A fresh
inventory found three additional Beta 7 games processed by r1 during the build;
their independent before snapshots and one extra audited batch are retained.
Final totals are **82 batches / 281 attempts**: 278 successful selected
generations and the three preserved failures described below. All **1,197
participant pairs** are measured, totaling 238,059 pistol shots / 96,201 hits.
Every prior native product, including three-shot results, is identical after
removing only `pistol_accuracy`. Scoreboard, graph and occupancy hashes match;
all **78 legacy full viewer files** and **19,910 entries across 200 match files**
retain their bytes. No processed H1 game lacks the new product.

The default PB2 2v2 scope now has **218 games / 872 appearances**, including two
qualifying late arrivals. Pistol accuracy is available for **all 80 players /
25 maps**, previously five players / eight maps, with zero partial pistol
appearances. Its totals are **170,633 shots / 67,681 hits (39.7%)**. `.minto`'s
seven-game profile now shows **1,623 shots / 611 hits (37.6%)**, with unchanged
other totals. Live API-backed Chrome checks pass at 1600/390 px without errors
or overflow. All original history rows and the late-arrival baseline remain;
final counts are **307 conversions / 995 receipts / 721 H1 attempts / 360 map
approvals**. The three newly uploaded games account for the conversion increase.
The final worker/API configuration matches its pins, and queue/DLQ are empty.

Initial API **246** (`10ee8d9`, CI **43073155672**) rejected three completed
Beta 5 simulations because an older summary reports synthetic zero shots fired
for departed players missing from its final shot graph. The encoder's actual
PGCR pair was valid. Dispatch stopped; all 92 successful generations and their
old products compared identically. API 247 checks fired against the legacy
summary only when that participant's shot graph exists, while retaining the
hit bound, paired availability, roster, match coverage, and worker PGCR bounds.
Both new regressions, all 2,219 unit tests and all three retained real callbacks
pass. The exact deployed API ZIP also passes all 48 packaged callback modes and
the separate client flow. Fresh audited attempts recover all three games;
their original failures, completion manifests and source pins remain. All 95
games then compare identically apart from the new pistol product. Existing
overall statistics and three-shot results are unchanged. The underlying legacy
graph omission is a separate retained limitation, not a rewritten statistic.

Commands and infrastructure scope (dev account/profile only):

```powershell
scripts/publish-h1-film.ps1 -Tag 20261111-r3 `
  -EngineRoot L:/bens_stuff/projects/halospawns-infra/.build/beta7-deploy/engines `
  -PreviousRegistry L:/bens_stuff/projects/halospawns-infra/.build/pistol-counters/previous-registry.json `
  -CorpusPath L:/bens_stuff/projects/halospawns-infra/.build/stats-corpus.json
scripts/promote-h1-film.ps1 -Stack dev
scripts/plan.ps1 dev app-api
.build/pistol-counters/refresh-api-state.ps1
.build/pistol-counters/refresh-api-state-247.ps1
scripts/plan.ps1 dev map-processing
scripts/plan.ps1 dev app-api
scripts/plan.ps1 dev
```

Promotion internally runs the focused map-processing plan, then
`terraform -chdir=components/terraform/map-processing plan -no-color
-var-file=dev-map-processing.terraform.tfvars.json -out=<evidence>/worker.planfile`.
It validates the saved JSON and applies that exact plan with
`terraform -chdir=components/terraform/map-processing apply -no-color
<evidence>/worker.planfile`. Both r2 and r3 plans changed only
`aws_lambda_function.h1_film[0]` image and producer digest (0 add / 1 change /
0 destroy). API CI owns its code deployment. The API refresh script saves
`terraform -chdir=components/terraform/app-api plan -refresh-only -no-color
-var-file=dev-app-api.terraform.tfvars.json
-out=L:/bens_stuff/projects/halospawns-infra/.build/pistol-counters/api-refresh.planfile`,
checks zero resource actions and only version output 245 -> 246, then applies
that saved file with `terraform -chdir=components/terraform/app-api apply
-no-color <saved-file>`. Apply reports zero resource changes. The second refresh
uses `api247-refresh.planfile`, checks output 246 -> 247 against the exact
deployed API hash, and also changes zero resources. Final focused
map-processing/app-api and all **six** aggregate dev plans are no-op.
No AWS/profile/session blocker remains.

Evidence is under `.build/pistol-counters/`, final publication
`.build/h1-releases/20261111-r3-publication/`, final packaged corpus
`.build/h1-contracts/20261111-r3-8a4ad10e47f24e25a1072ac92a6edeae/`, and promotion
`.build/h1-promotions/20261111-184627-c8ee27ee38ef44a2800fd063a5a42b07/`.
API 247 package checks are in `.build/pistol-counters/api247-contracts/`;
browser evidence is in sibling frontend `smoke-runs/pistol-counters-20261111/`.
Changed infra paths are `stacks/dev.yaml`, `scripts/promote-h1-film.ps1`, and
the H1 encoder, private engine export/roster/build flag, native schema readers,
registry, release capability checks, tests and documentation. API schema/service
readers and the shared career/ranking SQL changed in the API repo; local frontend
edits are limited to pistol explanations in `CareerTotals`, `StatsHelp` and
`PaceHelp`, preserving the user's other local work.
Retain the `pistol_accuracy` reader capability, immutable old generations and
every engine/recipe on rollback.

## Single-match record holders API deployed (2026-11-11 UTC)

Dev API **245** (`7aa0a04`, CI **43068464695**) adds scoped record player lists:
winning teams for win margins, complete rosters for longest/shortest games,
and tied individual holders in the selected match. Personal pages retain team
and match rosters. H1 worker/default **20261111-r1**, policy **26**, and Xbox
**stats-20261111** remain. No migration, reparse or worker release was needed.
Frontend Single-match records and source-selected generic damage labels remain
local/uncommitted. CI passes 2,196 tests/313 skips, Ruff/native checks and
packaging; twelve local PostgreSQL cases, 843 site tests and both builds pass.
Live Chrome validates cumulative/player/map cards, links and source changes
at 1600/768/390/320 px without errors or overflow. PB2 2v2 remains 216 games;
all-source 2v2 remains 220.

The focused postplan showed only API version output 244 -> 245. Saved
refresh-only plan `.build/record-api-refresh.tfplan` was inspected for zero
resource actions and exactly that output change before applying. Apply reports
zero resources added/changed/destroyed; `.build/record-api-final-plan.log` is
no-op. Evidence: sibling API `.build/career/record-*`, `docs/career-stats.md`,
and frontend `smoke-runs/single-match-records-20261111/`. No prod action.

## Stats pace API deployed (2026-11-11 UTC)

API **244** (`8ca5dd9`, CI **43062225674**) adds player-minute kill/damage rates,
ranked pistol accuracy and shortest-match records. H1 worker/default
**20261111-r1**, policy **26**, and Xbox **stats-20261111** remain. No migration,
reparse, worker release or prod action. Frontend remains local/uncommitted.
CI passes 2,196 tests/310 skips, Ruff/native checks and packaging; 26 focused
API cases including isolated PostgreSQL and 840 frontend tests pass, as do
both builds. Live Chrome validates cumulative/player/map rates, sorting,
record links and hover/focus/touch help across desktop/mobile widths, without
API/browser errors or page overflow. Dev remains 220 2v2 games/89 ranked players.

`scripts/plan.ps1 dev app-api` found only API version output 243 -> 244. Saved
refresh-only plan `.build/pace-api-refresh.tfplan` was inspected for zero
resource actions and exactly that output change before applying. Apply reports
zero resources added/changed/destroyed; `.build/pace-api-final-plan.log` is
no-op. Evidence: sibling API `.build/career/pace-*`, `docs/career-stats.md`, and
frontend `smoke-runs/stats-pace-20261111/`.

## Stats map identity API deployed (2026-11-11 UTC)

API **243** (`53a5b55`, CI **43058547327**) adds career map origin/runtime
metadata and PB2 presentation labels. H1 worker/default **20261111-r1**,
policy **26**, and Xbox **stats-20261111** remain unchanged. No migration,
reparse, worker release or prod action. Frontend changes remain local.
CI passes 2,196 tests/308 skips, Ruff, native checks and packaging; twelve
local PostgreSQL cases and 839 site tests pass, as do both frontend builds.
Live Chrome verifies distinct Prisoner labels, source filtering, map links and
details at desktop/mobile widths without API/browser errors or page overflow.
The default frontend 2v2 population remains 220 games.

`scripts/plan.ps1 dev app-api` found only version output 242 -> 243. The saved
refresh-only plan `.build/map-identity-api-refresh.tfplan` was inspected to
verify zero resource actions and exactly that output change, then applied
with zero resources added/changed/destroyed. The final focused plan is no-op
in `.build/map-identity-api-final-plan.log`. See sibling API
`docs/career-stats.md`, `.build/career/map-identity-*`, and frontend
`smoke-runs/map-stats-identity-20261111/`.

## Career statistics API deployed (2026-11-11 UTC)

API **242** (`4c19759`, CI **43053050660**) exposes richer query-time career,
record and gametype/map/category summaries from retained analytics. H1 worker/
default **20261111-r1**, policy **26**, and Xbox **stats-20261111** remain.
No schema migration, source rewrite, reparse, worker release or prod action.
The frontend remains local/uncommitted. API CI passes 2,196 tests/307 skips,
Ruff, native validation and packaging; twelve distinct local PostgreSQL cases
and 834 site tests pass. Live Chrome verifies totals, coverage, record links,
scope filters, rankings and desktop/mobile layouts without API/browser errors.
Default qualification remains 242 games/95 identities.

Infra commands: `scripts/plan.ps1 dev app-api` found only the API version output
241 -> 242. `atmos terraform plan app-api -s dev -refresh-only
-out=L:/bens_stuff/projects/halospawns-infra/.build/career-api-refresh.tfplan`
saved a plan verified to have no resource actions and exactly that output
change. Applying the saved plan with `terraform -chdir=components/terraform/app-api
apply -input=false L:/bens_stuff/projects/halospawns-infra/.build/career-api-refresh.tfplan`
reports zero resources added/changed/destroyed. The final focused plan is no-op,
recorded in `.build/career-api-final-plan.log`. No AWS/session blocker.
See sibling API `docs/career-stats.md`, `.build/career/`, and frontend
`smoke-runs/career-20261111/`.

## Name statistics roster evidence deployed (2026-11-11 UTC)

Dev API **241** (`37e3b40`, CI **43042850988**) and H1 worker/default
**20261111-r1**, policy **26**, support whole-match, zero-bot, stable-roster
statistics for unlinked in-game names. H1 image digest:
`sha256:5f07d795356662a2cdc479e4fdbb778613e01768bceead10ea9383236167bf55`.
All existing engine binaries, recipes, source pins and receipts remain.

The new source inspector checks FNET join/leave/team-change events within match
bounds, ignores post-result departures and retains explicit bot evidence.
`metadata.stats_roster` is additive and API-validated against source/match proof.
Xbox parser **stats-20261111**, digest
`sha256:a2f06f4e19e4c1b9648dcf2f4d79152d5ab5f7db5d8f382bb8aafedaa15d77b4`,
checks every recorded roster through the result, excluding hostman spectators.
Both Lambda updates used guarded saved plans affecting only their images and
the H1 producer digest; deployed H1 health/provenance and Xbox image state pass.

The API-owned migration is applied. A source-only audit updates 275 H1 and 89
Xbox existing games with exact metadata fences, preserving scores and replay
selections. Final guards verify all 364 metadata records differ only by the
audited evidence. Dev retains 365 games, five canonical players, 1,437
participants, 304 H1 conversions and 714 completion receipts. No source was
reparsed/requeued or new game uploaded for this rollout. Default public totals
are 242 games/95 identities: 220 2v2, 21 1v1, one 3v3; 4v4/8-player-FFA are empty.

Validation: 2,194 API tests/301 skips, six isolated PostgreSQL cases and CI;
160 H1 Node and 110 packaged worker tests; 16 packaged cases/48 exact deployed
API callbacks, retries and retained Beta 5 client flow; 23 Rust and 84 packaged
Xbox tests (three skips), plus actual stable/unstable Xbox source canaries.
All 16 retained H1 replay/analytics object sets have identical payload bytes.
Manifest differences are only roster evidence, release provenance and runtime
metrics. Frontend has 833 passing site tests, 62 shared-catalog tests, passing
builds and live Chrome checks for cumulative/player/map statistics, filter
changes, empty rankings and scoreboard name links at desktop/mobile widths.
Frontend stays local/uncommitted; name separation admin surfaces are deferred.

Evidence: `.build/stats-*.log`, `.build/stats-product-comparison.json`,
`.build/h1-contracts/20261111-r1-75eb931fe6274692b1d204563ec66227/`,
`.build/h1-promotions/20261111-150256-4a063463e39e4dd48f51ddabc61af40f/`,
API `.build/stats/` and frontend `smoke-runs/name-stats-20261111/`.
Keep the additive views and compatible readers on rollback. No prod action.

Film/replay queues and DLQs are empty. All six dev postplans are no-op after
refreshing only the API version output from 240 to 241; that saved refresh plan
changed zero resources. `.build/stats-postplans.log` and
`.build/stats-api-postplan.log` record the final infrastructure checks.

## Missing embedded-client match IDs deployed (2026-11-10 UTC)

Dev worker/default **20261110-r5**, policy **25**, is active with unchanged
API **240**. Source `1c5cbf8f138fd0a1d3eab090b7f6ec1c0336b1d9` was built in the
isolated `.build/missing-match-release` checkout; immutable image digest is
`sha256:81f12a7542b9400d834a1e38333fc2576d0b2c297f1d5eb2bb23a0e3ca241431`.
New Beta 6/7 recipes are **27/5/10** and **27/5/11**, using exact exporter-26
simulation binaries and existing viewer contracts. All six profiles, 36 exporter
entries, older recipes and 360 map approvals remain. Beta 5 stays 24/5/5.

The format-3 container reader now follows pinned Beta 6.1
`blampc_film_bake.c::same_match`: an absent client ID is compatible; conflicting
nonzero IDs fail. Host identity, original client IDs/bytes, checksums, restoration
identity, source/build/map validation and all simulation checks remain enforced.
The shared exporter policy applies to 27 and later without per-engine allowlists.
Inspection, gameplay extraction, client conversion and match export all use it;
older frozen recipes remain strict. See `COMPATIBILITY.md` for future-engine
guidance and the distinction between absent identity and verified playback.

All **158 Node** and **110 packaged worker** tests pass. **16 packaged cases /
48 exact API callback modes**, receipt retries and the separate Beta 5 client
flow pass against API 240. All **15** existing complete viewer artifacts,
analytics/settings and host evidence are identical to r4. Explicit retained
26/5/10 and 26/5/11 reproduce the old bytes. The packaged image still rejects
this missing-ID film under exporter 26 and preserves its zero ID under 27.

The guarded apply changed only the H1 image and producer digest; first live
health and engine checks pass. All six dev postplans are no-op. No API release,
migration or frontend/production deployment is required. Memory/concurrency stay
3008 MB/50; worlds run sequentially. Publication, comparisons and recovery
evidence are in `.build/upload-eaac7cdd/`; promotion evidence is in
`.build/h1-promotions/20261110-212441-659aece9f3b64694b8d3e5bf705c4ae2/`.

Fresh normal upload **e318bc4d-65fe-4581-9611-4ebce42a77af** is processed as game
**96a14c7d-5ca6-480d-88f3-2ac87a480368**, replay
`2905a867-e479-4071-96ec-96487b3a8700`. It uses the exact retained 29,579,806-byte
source of failed upload `eaac7cdd-8b30-40de-bdcc-a3c9a4ed732d`, SHA-256
`cf27effed843179cca53fe9c8c5677185b09b7648f3f5243cdb1b6b3f57ed9ac`.
The original failed record and frozen 26/5/10 conversion remain unchanged.
The host and all four clients verify **238,269 ticks / 1,986 hashes**, with zero
seed/hash mismatches. PoopyTX's client retains its zero match ID, original source
hash, **44,400-frame** duration and early-stop flag. Its absent clock account
remains explicitly unaligned; no missing frames or timing are synthesized.

The selected 105,313,801-byte artifact has SHA-256
`c95d090218249791e6bcad7dfb9c43c8182db9facf26dc1e0d51f113e8207253`.
Live API/CDN range, CORS and full-hash checks pass. All client worlds and recorded
payload entries match the packaged reference; host metadata differs only in its
new replay identity, and statistics match. Real Chrome opens the live bytes
with API-supplied proof, decodes each world's final chunk and checks 26 record
representations/ranges, including the short client. The actual game-detail
component using deployed responses passes at 1440/390 pixels: Neutral, four
players, no Host tags, valid replay links and no non-default settings or raw
numeric code labels. Frontend remains local/uncommitted.

Queue/DLQ are empty and API health is 200. Before/after guards preserve all
253 original conversions, 663 receipts, 440 H1 attempts and 360 map approvals;
final totals are **254/664/440/360**. No other upload was recovered or game
reparsed. Keep the current worker and every recipe available on policy rollback;
existing attempts continue to use their frozen recipe.

## Bot-aware Beta 6/7 host modes deployed (2026-11-10 UTC)

Dev worker/default **20261110-r4**, policy **24**, is active with API **240**
(`2a8213a236261172cacd77f9c193ced3669963f0`, successful CI
[42883035119](https://github.com/Mintograde/halospawns-api/actions/runs/42883035119)).
All 195 packaged Python files and 45 contract files match that source; API ZIP
SHA-256 is `68bf5312035dd3237d1dfdef8aca254f7eaf867f7c6e7687bd98f6f925c89c4e`.
The worker was built from committed `3318be2` in `.build/bot-host-release`;
its immutable image is
`sha256:4f8cb95ae42a26debb1bb97ad48c306dc98a16474e8a4ef004ceb0970a6ed1a8`.

Exporter **26** adds `halospawns.h1NetworkHostBots.v1` and separates hosted bots
from human host slots. New Beta 6/7 recipes are **26/5/10** and **26/5/11**,
using the exact prior simulation binaries. All six profiles, 34 exporters,
every older recipe, and all 360 map approvals remain. Beta 5 stays 24/5/5.
The API requires the new capability at registration and activation. No database
migration or frontend response change is required. Keep the compatible reader
and every registered recipe on rollback.

FNET drop bits identify remote humans; hosted bots also lack a bit. The former
classifier therefore left some dedicated games unknown and could mistake a
single bot for a human host. The new evidence uses the actual START bot count,
the original host-rounds local mask, or a positively remote slot zero under
the reviewed Beta 6/7 player creation order. Lobby bot settings, player names,
the viewing-client header and the Linux build label are not sufficient proof.
Ambiguous or contradictory initial rosters stay unknown. See `NETWORK_HOSTS.md`.

All **143 Node**, **110 local/packaged worker**, and **2,191 API unit** tests
(six skips), API lint and CI pass. The packaged image passes **15 host cases /
45 exact deployed-API callback modes**, plus the separate Beta 5 client flow.
Coverage includes every engine and local, network, player-hosted, Linux
dedicated, bot and embedded-client scenarios. Thirteen common complete viewer
artifacts and their stable analytics/settings remain identical. Explicit
retained Beta 6 24/5/10 and Beta 7 25/5/11 also reproduce their original bytes
and host evidence. One private corpus entry initially paired a Carousel film
with Dread; validation rejected it. The corrected Carousel case passed with
the same immutable image, and all successful case evidence was retained.

User-authorized Worthy game **5fd1a62e-6547-41d9-a76e-94575ee67f98** now reports
**Neutral**. Audited batch `4d3acd19-3527-45fb-aaea-a6fb4c02416b` created full
attempt `30f01d01-6ca9-4bcd-886a-f467e3c85f08`, which succeeded and is selected.
The retained source hash is
`a5881884e1a0de839c59e7b6ae457ac3866273d03593f786a9332aff57ca2d51`.
Its initial roster has remote mask 49, six players, bots in slots 1/2/3 and
zero human hosts; the viewing client joins later as slot 6. Bots receive no Host
tag. All five worlds verify **213,755 ticks / 1,783 hashes** with no mismatches.
The complete selected **125,268,394-byte** viewer remains byte-identical:
`2a68dbb46f98dc76a8b20fc868c03a27ff00904db593079060973ac112631c75`.
All 98 payload entries, statistics, graphs, occupancy and recorded settings
remain unchanged. Original source/conversion/receipt/attempt/artifact pins remain.

Live API, CDN range/CORS/full hash and Chrome checks pass. The actual frontend
component, supplied with deployed API responses, shows Neutral at 1440 and
390 pixels, all seven scoreboard participants without a Host tag, and the
existing non-default Bots value 3. Frontend stays local/uncommitted; there was
no frontend or production deployment. No other historical game was reparsed.

The guarded worker apply changed only its image and producer digest; first
live health and engine verification pass. API output refresh 239 to 240 had
zero resource actions. All six full-dev postplans are no-op; API health is 200
and queue/DLQ are empty. Read-only before/after guards preserve all original
**231 conversions, 641 receipts, 439 H1 attempts and 360 map approvals**;
final totals are **231/642/440/360**. Memory/concurrency stay 3008 MB/50 and
worlds run sequentially. Evidence is in `.build/host-mode-worthy/` and
`.build/h1-promotions/20261110-192830-5bd9fd93ebe846878b326d7619d9ed65/`.

## Beta 6/7 settings presentation deployed (2026-11-10 UTC)

Dev API **239** (`e910bb8f37337979173f75027f085096e86aec06`, successful CI
[42875357345](https://github.com/Mintograde/halospawns-api/actions/runs/42875357345))
serves source-generated setting labels, enum choices, units and preset defaults
through the existing settings catalogue endpoint. API 238 introduced the reader;
239 preserves FFA/CTF/FOV capitalization. All 194 packaged Python files and 45
contract files match the committed source; final ZIP SHA-256 is
`b17b65549f840a200b35ecb6cfb99e5924aa42b1f60149f9f29a35147849999f`.

The exact Beta 6/7 source trees generate all seven presets and 77/78 variant
defaults. The frontend consumes API metadata, retaining a generated fallback.
Engine release checks now require source-bound metadata for future profiles.
The workflow is documented in `SETTINGS_PRESENTATION.md`; generator source is
committed as `e6f7028`. Worker/default **20261110-r3**, policy **23**, all six
engine profiles, 32 exporters, recipes and all 70-map engine sets remain unchanged.

The read-only audit covers **124 Beta 6 games and one Beta 7 game**. No available
numeric code remains unlabeled. Two games have eleven active deviations in total.
All **505 historical settings snapshots** retain their exact document hashes;
there was no database migration, mutation, upload, reparse or worker deployment.
All 137 Node tests, 2,162 API unit tests (six skips), 815 site tests, focused
metadata/loader checks, lint and both frontend production builds pass.

Chrome checks using the deployed API responses pass at 1440 and 390 pixels for
Beta 6 game `4cd46456-eb61-45d6-a7b4-ae6750c826e3` (ten deviations) and Beta 7 game
`5fd1a62e-6547-41d9-a76e-94575ee67f98` (three bots, one deviation). Names, default
values, non-default filtering, source selection and layout pass without page
errors. Frontend changes remain local/uncommitted and undeployed.

Guarded API output refreshes 237→238→239 have zero resource actions. API health
passes, queue/DLQ are empty, and the worker image is unchanged. Evidence is in
`.build/settings-followup/` and the frontend's
`smoke-runs/settings-beta67-20261110/`. No production action occurred.

## Beta 7 deployed in dev (2026-11-10 UTC)

Worker/default **20261110-r3**, policy **23**, is active with API **237**
(`205b8cc82552060ede2a0d7970e01e166e4f9788`). The worker was built from committed
`2db789b` in the isolated `.build/beta7-release` checkout. Its immutable image is
`sha256:c70d7ed93e7df89a7cf10218c7a780b125e3c57b0e660ecd05f2ea2ffcdbad8f`.
The API was deployed through successful CI run
[42850151366](https://github.com/Mintograde/halospawns-api/actions/runs/42850151366);
all 194 packaged Python files match the committed source. Additive migration
`20261110010000_h1film_beta7.sql` is applied. The API version-output refresh from
236 to 237 had zero resource actions.

New profile **h1-performance-beta7-p9844-wasm-v1** pins upstream `beta-7` /
`9eb48a465a70f711eaa61db3248f82dc46421924`, format 3 / protocol 9844 / 120 Hz.
Its default recipe is **25/5/11**. Viewer 11 adds
`halospawns.h1MatchReplay.v6` / `H1MV0006`, retaining compact storage, host and
recorded client worlds, diagnostics, original inputs/clocks, explicit unavailable
views and three-shot definition 2. All six profiles, 32 exporter entries and
every previous recipe remain; Beta 5/6 defaults stay 24/5/5 and 24/5/10.

The new port handles the changed options/variant layout, weapon-set setting,
FNET records and client event, 16-player recorded rosters, up to 15 hosted bots
and 11 local bots. An idle diagnostic account's original unassigned player
sentinel is preserved separately from its verified embedded-film identity.
The exact Beta 6 `ec92e0bb` exception stays confined to Beta 6. See `BETA7.md`
for source changes, bounds and reproducible validation evidence.

All **70 Beta 6 map approvals** were transferred through the audited service,
in frozen 50/20 batches, preserving raw object/version/hash, GLB/exporter pins,
origin releases and lineage. The resulting map IDs match the complete Beta
4/5/6 sets. Release **halo1_pc_pb2_beta7** shares those assets and is assigned
to the new engine at settings revision **1**. Both release-map listing and
collection queries return the same 70 maps. All 290 original approvals remain;
the total is now **360**. No map assets were duplicated or reuploaded.

Validation includes **136 Node**, **109 packaged worker**, **12 Terraform**,
**1,790 viewer** and **802 site** tests, plus both frontend builds and API CI.
Exact-source native recorders generated solo, four local players, local bots,
player-hosted network and Linux dedicated cases, including 15 bots plus a client.
Eight hosts and three client worlds match complete native/WASM exports across
**18,010 ticks / 156 recorded hashes**, with no mismatches. No player-supplied
Beta 7 film was available; real-player Beta 7 recordings remain additional
coverage beyond these generated recordings and the retained older-film corpus.

Candidate **20261110-r2** passed 27 packaged cases and the separate Beta 5 client
flow. All 19 older viewer artifacts, stable analytics/callbacks and explicit
retained 21/23 recipes were unchanged. Its exact API check then rejected an
incorrect encoding fingerprint in viewer-11 callback metadata; promotion stopped
before any worker installation or default activation. **Do not promote r2.**
API 237 correctly rejected that descriptor and needed no further API release.

The r3 correction changes only the Python encoding-fingerprint selector, with
a canonical-document hash regression check for every supported match revision.
The final image passes **13 packaged cases / 39 exact API 237 callback modes**,
covering all eight Beta 7 scenarios and every older engine, plus the separate
Beta 5 client flow. All eight Beta 7 replay files/statistics and all five final
older-engine artifacts remain byte-identical to their respective references.
The full 27-case descriptor precheck separately validates 81 modes: the older
19 callbacks are untouched; the eight Beta 7 expected descriptors differ only
in the corrected pin. Exact final r3 callbacks are the promotion authority.
The local frontend accepts those actual r3 descriptors, verifies every payload
entry and decodes all five checked host/client worlds through its range reader.

The guarded apply changed only the H1 image and producer-digest environment
value. First live worker health, engine/registry verification and API health
(200) pass. All six full-dev component postplans are no-op. Queue/DLQ are empty.
Read-only before/after checks preserve all
**230 conversions, 640 receipts, 439 H1 attempts** and all old map rows/pins.
Memory remains 3,008 MB, reserved and SQS maximum concurrency remain 50, and
worlds still run sequentially. No live test upload, historical reparse, frontend
deployment or production action was performed. Frontend changes remain local
and uncommitted; hosted Beta 7 playback requires those compatible readers.

Evidence is under `.build/beta7-deploy/`, `.build/beta7-final-parity-r2/`,
`.build/beta7-client-parity/`, `.build/beta7-wasm-final/`, the r2/r3 publications
in `.build/beta7-release/.build/h1-releases/`, and successful promotion
`.build/h1-promotions/20261110-165228-ca2ddcece43141d98ceda0e98c7cbb0f/`.
Retain the migration, readers, new engine and all recipes on policy rollback.

## Dev H1 concurrency increased to fifty (2026-11-10 UTC)

The user's requested concurrency increase is applied: **reserved executions
5 to 50**, with an explicit **SQS maximum concurrency of 50**. This raises the
ceiling for simultaneous queued jobs tenfold. Each invocation retains one
message per batch and processes its replay worlds sequentially at 3,008 MB.
Worker/default **20261110-r1**, policy **22**, API **236**, image/engine pins,
timeouts, source limits, queue visibility and retry behavior remain unchanged.

Before the change, CloudWatch's preceding 24 hours show the worker reaching
concurrency **5** and **2,557 throttled invocation attempts**, across 343 actual
invocations. Throttles can include repeated attempts for the same queued work.
The API peaked at concurrency **8**, with zero throttles or function errors.
The live regional account limit is **1,000**; unreserved capacity changes from
**993 to 948**, leaving the other two existing reservations intact.

The queue cap keeps SQS invocation demand within the function reservation,
following [AWS's SQS scaling guidance](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html).
The optional Terraform setting preserves old configurations that omit it;
validation requires an integer from 2 through the reserved limit. The reviewed
reservation ceiling is now 50. Foundation/disabled-consumer gates, one-message
batches, partial batch failure reporting and the dev-only resource gate remain.

All **12 Terraform tests pass**. Focused and full preplans show exactly **0 add /
2 change / 0 destroy**: the H1 function reservation and its existing event source
mapping's scaling configuration. All other components are no-op. A saved-plan
guard checks those exact values and rejects other resource/property changes
before apply. The apply reports **0 added / 2 changed / 0 destroyed**. Live reads
confirm both limits at 50 and the same enabled mapping; worker registry/image
health and API health pass. Queue/DLQ are empty. The focused postplan and all
six full-dev component postplans are no-op.

Changed configuration is in `stacks/dev.yaml`,
`components/terraform/map-processing/h1-film.tf` and its `tests/h1-film.tftest.hcl`.
Evidence, before/after snapshots and CloudWatch metrics are in
`.build/h1-concurrency-50/`. No replay batch or historical reparse was submitted;
this verifies the settings rather than measuring sustained throughput at fifty.
There is no AWS/profile/session blocker. The initial private saved-plan command
failed during local argument parsing before any AWS mutation; quoting its
arguments fixed the retry.

Commands run, from the infra root (plans run before and after the apply):

```powershell
terraform -chdir=components/terraform/map-processing test -no-color
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
./.build/h1-concurrency-50/apply.ps1
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
```

The private apply wrapper inspects the saved plan before executing:

```powershell
terraform -chdir=components/terraform/map-processing apply -no-color L:/bens_stuff/projects/halospawns-infra/.build/h1-concurrency-50/worker.planfile
```

## Beta 6 worker processing optimizations (2026-11-10 UTC)

Worker/default **20261110-r1**, policy **22**, is deployed and active in dev with
unchanged API **236**. The immutable image was built from committed `8eeafba`
in the isolated `.build/beta6-performance-release` checkout:
`sha256:5db6e54bc3a40378b9efddf5d173099805ea85450d4584c61603e2b25bfb784f`.
The guarded promotion changed only the H1 worker image and producer digest;
the first live registry/engine/provenance health check passed.

Linux Beta 6 exports now combine small writes in a 64 KiB owned synchronous
buffer. Short writes and final flush failures remain checked. Compact match
packing keeps bounded intermediate entries (128 MiB) and compressed blocks
(16 MiB) in owned buffers, spilling excess to scratch files; worlds still
stream from files. Network column reconstruction uses typed row/offset arrays.
All simulation checks, independent artifact validation, clocks, diagnostics,
unavailable-client evidence and temporal fidelity remain intact.

The worker stays **3,008 MB**, x86-64, **900 seconds**, **8,192 MB** temporary
storage and reserved concurrency **5**, with sequential world processing.
Optional CLI concurrency controls stay disabled in the cloud path. The local
fan-out and AOT experiments are not deployed. A paired offline sequential
Downrush run measured **89.65 to 81.51 seconds (9.1% less stage time)** for the
write buffer on top of the earlier packing changes; this is not a hosted
Lambda latency measurement. See `BETA6_PERFORMANCE.md` for scope and evidence.

All five profiles, **31 exporters**, binaries, contracts and recipes are
unchanged. Beta 5 remains **24/5/5**, Beta 6 **24/5/10**, and separate Beta 5
clients **13/2/5**. All earlier recipes, metric definitions and the exact
`ec92e0bb` exception remain available. No API release, migration, frontend/prod
deployment, live test upload or historical reparse was submitted.

Validation passes **128 Node tests**, **108 packaged worker tests**, and all
nine new focused Node tests against the actual image runtime. All **19 packaged
replay cases/57 exact deployed-API callbacks**, failure/receipt retries and the
separate Beta 5 client preparation/completion flow pass. All nineteen complete
viewer artifacts and complete analytics are identical to `20261109-r4`;
callbacks differ only in operational timings and release provenance. Explicit
retained **21/5/5** and **23/5/10** outputs and definition-1 analytics are also
identical. The separate Beta 5 client world is byte-identical; timeline content
is identical after accounting for independently generated fixture attempt and
host-artifact IDs.

Read-only before/after checks preserve every existing row and pin: **224
conversions, 635 receipts, 439 H1 attempts and 290 map approvals**. Operational
settings and event-source configuration remain unchanged. Queue/DLQ are empty
and API health returns 200. The focused postplan and all **six full-dev
component postplans are no-op**.

Private evidence is `.build/beta6-performance-deploy/`, including exact artifact
and callback comparisons, retained-recipe results, plans and history snapshots.
Publication evidence is
`.build/beta6-performance-release/.build/h1-releases/20261110-r1-publication/`;
promotion evidence is
`.build/h1-promotions/20261110-032236-2a566f0f83aa4bd08c957ea80911561d/`.
The deployment configuration changes only `map-processing.vars.h1_film.image_tag`
and `default_release` in `stacks/dev.yaml`. Runtime/test changes are recorded
by source commit `8eeafba`.

Exact entry points, from the infra root (the publication wrapper uses temporary
ECR authentication and invokes the isolated checkout's publisher):

```powershell
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
./.build/beta6-performance-deploy/publish.ps1
atmos workflow promote-dev --file h1-film
./scripts/plan.ps1 dev map-processing
./scripts/plan.ps1 dev
```

Both preplans show **0 add / 1 change / 0 destroy**, confined to the H1 Lambda;
the other five components are no-op. Promotion repeats the focused plan, checks
the saved JSON plan against its image-only allowlist, then runs:

```powershell
terraform -chdir=components/terraform/map-processing apply -no-color L:/bens_stuff/projects/halospawns-infra/.build/h1-promotions/20261110-032236-2a566f0f83aa4bd08c957ea80911561d/worker.planfile
```

The apply reports **0 added / 1 changed / 0 destroyed**. There is no AWS account,
profile or session blocker. Keep all recipes and readers on policy rollback.

## Full-shield three-shot headshot definition 2 (2026-11-09 UTC)

The user's corrected rule admits any positive remaining health at full normal
shields before the first hit, but requires a headshot on shot three. A confirmed
headshot counts even below the bodyshot-lethal health threshold. Bodyshot
finishers are excluded. Misses, assistance, other damage, victim lifetime changes
and recovery retain their disqualifying behavior. The existing engine hook
observes the actual instant-headshot branch; no threshold inference or engine
instrumentation change is needed. See `GAMEPLAY_METRICS.md`.

New exporter **24** selects metric definition **2** for both exact counts and
starred review candidates, with Beta 5 **24/5/5** and Beta 6 **24/5/10**. Required
capability `three_shot_headshot: halospawns.h1GameplayMetrics.v1` gates release
registration and activation. Worker and API validators bind the definition to
the frozen exporter and require every exact/estimated example's combat death
to have `headshot: true`. Native v3/gameplay v1 remain the outer contracts.
All five profiles, **31 exporters**, every old recipe and separate Beta 5
**13/2/5** client views remain. The exact Beta 5 exporter-21 and Beta 6
exporter-23 simulation binaries are reused; the `ec92e0bb` exception is retained.
Definition 1 keeps its original full-health/full-shields rule and outputs.

The 90-match source-bound study retains all **510** exact kills and adds **39**
partial-health headshots (**549** total), including a target starting at about
1.27% health. Estimates change **513 to 542**; unresolved kills change **1,490
to 1,417**. All old definition-1 products are identical and every definition-2
exact or estimated example has confirmed headshot evidence. These are study
totals, distinct from the live inventory below.

API **236**, source `95b968a`, is deployed through CI **42621347972** (2,146 tests,
295 skips, Ruff and Rust/native checks pass). Local checks pass **119 Node**,
**108 worker**, **2,144 API unit** and **798 site** tests plus both frontend
builds. Worker **20261109-r4**, source `911e4f3`, is published at
`sha256:2dd3f98cceb948804efaa7036f97995aa24b61e362332b77c9894fe975dcc7cc`.
All **19 packaged cases/57 callbacks** and the retained separate Beta 5 client
flow pass the worker and exact deployed-API checks. The five non-match artifacts
are byte-identical;
all **1,262 entries across fourteen Beta 6 matches** and all other native
statistics/settings are unchanged. Explicit retained 21/5/5 and 23/5/10 runs
produce original byte-identical artifacts and complete definition-1 analytics.

The guarded apply changed only the worker image/digest. The first cold health
probe reached the 60-second wrapper timeout; the warm probe and complete guarded
retry pass. Worker/default **20261109-r4**, policy **21**, is active with API
**236**. Promotion evidence is
`.build/h1-promotions/20261109-133734-70821a4207cb4a25a13aa96035fdb577/`.
All **79 audited full reparses across 30 batches succeeded and are selected**
(27 Beta 5, 52 Beta 6), covering **400** player appearances. Verified kills
increase **451 to 489** (+38); starred estimates increase **485 to 513** (+28).
Every old verified and estimated example is retained. All exact and estimated
finishers have confirmed headshot evidence. Unresolved kills decrease **1,413
to 1,340**, affecting 154 player appearances in 41 games (previously 156 in 42).
There are 234 complete and 166 partial player totals; partial recordings account
for the additional partial totals without unresolved observed kills. Forty
games/134 player appearances contain starred candidates. All other native
statistics, scoreboards, graphs, occupancy, track evidence and world bytes are
unchanged. New viewer/statistics generations align with their original sources.
Fresh inventory finds all 79 processed Beta 5/6 games on definition 2, with no
old current definitions or active attempts remaining.

Canary game `bbfec5b6-684b-4dab-a6c9-e986fa7f2504` adds a
confirmed headshot on a target starting at 16.535% health, kill event 14 at
source tick 10698. It changes from 2 verified/8 estimated to 3 verified/9 estimated.
API stats/scoreboard/combat and CDN range/CORS/full hash checks pass. Chrome
checks both definitions, the updated description, total 12*, kaiser's new 1:29
verified replay link at time=10386/player=3, all nine starred-only links and
mobile bounds with zero errors.

Read-only before/after guards preserve all old conversions, receipts, attempts,
map approvals and operational settings. Totals are **157 conversions, 568
receipts, 439 H1 attempts and 290 approvals**. Queue/DLQ are empty, all 79 new
reconciliation events completed and API health passes. Private evidence is
`.build/three-shot-headshot-v2/`; release
artifacts are in `.build/three-shot-headshot-release/`. The API state-only
version refresh 235 to 236 and all six component no-op postplans are complete.
No migration or frontend/prod deployment occurred. Frontend descriptions select
the retained or new metric definition
and remain local/uncommitted.

## Canonical Beta 6 compatibility for `ec92e0bb` clients (2026-11-09 UTC)

The user explicitly authorized the exact `2026-11-08 - ec92e0bb` client build
to use the canonical Beta 6 simulation. New recipe **23/5/10** admits it only
for an embedded client at format 3 / protocol 9839 / 120 Hz, with canonical
source `86c52285a8ebe7d107bfafae64abe722b263cedf`. The film bytes and recorded
label remain unchanged; the client report records the explicit compatibility
rule and canonical source. All normal ticks, hashes, seeds, network, roster and
map checks remain mandatory. Global build matching, authoritative/separate
client intake and recipes through 22 retain their behavior. See `BETA6.md` and
`COMPATIBILITY.md` for the precise exception.

All six previously unavailable client worlds now pass the existing simulation:
**457,259 ticks and 3,813 recorded hashes**, with zero mismatches. All thirty
worlds are playable. The 584 existing world/record entries, first four tracks,
source identities, participant data, settings and complete native analytics
are identical to revision 22; each film adds only the final client's world and
its verified availability. Chrome 156 opens/seeks all thirty worlds, verifies
120 original record representations/ranges, and passes cache/cancellation
checks. All 113 Node and 107 local worker tests pass.

The immutable release **20261109-r3** is built from committed `bffed7e` in
`.build/compatible-client-release`, using the exact exporter-22 binaries:
`sha256:bead8638f81935dc80bf02df8aa7961952d945edc86bee1aa7fb78944240886b`.
All five profiles, 29 exporters and every old recipe are retained. Beta 5 stays
21/5/5 and separate clients 13/2/5. Match v5 is unchanged, so existing API 235
and local frontend readers remain sufficient. Explicit retained 22/5/10 Dread
on this image produces its original byte-identical artifact, analytics and
unavailable-client proof, with old recipe/new producer provenance preserved.

All **15 packaged cases/45 exact API callbacks** pass, covering all five profiles, thin and
standalone films, complete multiplayer, verified desync and roster failures,
the separate retained Beta 5 client flow and all six requested films. The nine
older cases retain byte-identical artifacts and exact statistics. The six
affected cases retain all 584 existing entries and add six verified worlds.
The guarded image/digest-only apply and first live health check pass.
Worker/default **20261109-r3**, policy **20**, is active in dev; API **235**
is unchanged. No migration or API/frontend deployment is required. Promotion
evidence is `.build/h1-promotions/20261109-043830-48ef08aadb8a4fb19975537856b2414b/`.
All **six audited full reparses succeeded and are selected**, using the same
replay/game IDs from the recovery below. Each has five available worlds,
including `.minto`'s own `client-3` world: **30 playable worlds, none unavailable**.
Every new client world matches its packaged result and verifies all recorded
ticks/hashes. All previous payload bytes, track/source evidence and complete
native statistics/product hashes are unchanged; the new viewer/statistics
generations align. All six API asset, CDN 206/range/CORS and full artifact hash
checks pass. Chrome fully loads live Dread, selects `.minto`'s own world, enables
all five perspectives and checks ghost selection and desktop/mobile layout
with zero errors. Dread retains complete three-shot counts 1/2/0/3, total 6.

All six component postplans are no-op. Read-only before/after checks preserve
every prior conversion, receipt, attempt and approval, including the six
original failed uploads and all old recipe/source pins. Totals are **157
conversions, 489 receipts, 360 H1 attempts and 290 map approvals**. Operational
settings are unchanged; queue/DLQ are empty and API health passes. There is no
new API release, migration or frontend code change for this exception. Existing
frontend work remains local/uncommitted; no frontend or production deployment.
Keep match-v5 readers/migration, all engines and all recipes on rollback.
Private evidence is under `.build/beta6-ec92-compatibility/`; the previous
source-preserving recovery and stable game/replay IDs are recorded below.

## Unsupported embedded clients in the six November 8 films (2026-11-09 UTC)

The reported Downrush, Dread, Dammy, Prisoner, Hangemhigh and Chillout sources
have a supported `86c52285` host and three supported clients. Their fourth
client is player 0 (`.minto`), recorded by `2026-11-08 - ec92e0bb`. That source
commit was absent from the local engine checkout and both fetched remotes.
Original 21/5/9 conversions finish the supported worlds, then reject the
unknown client engine. The original six failures are retained as evidence.

New Beta 6 recipe **22/5/10** uses the exact exporter-21 binaries and match
v5 (`H1MV0005`). A structurally validated, source-bound embedded client whose
build does not match the frozen host profile has an explicit `unsupported_build`
reason with the exact recorded label and numeric identity. It has no simulated
world or verification claim. Host and supported clients must still verify;
corrupt sources, unknown layouts, missing binaries, crashes and timeouts fail.
Original client clocks, inputs, diagnostics and network records are preserved.
All five profiles, 28 exporters and every old recipe remain; Beta 5 stays
21/5/5 and separate client views stay 13/2/5. See [BETA6.md](BETA6.md).

API **live=235**, source `f4df889d401fe2cd577260ae5ae941631e23f7c8`, is deployed
through CI `42555011377` (2,124 tests, 295 skipped, Rust and Ruff pass).
Migration `20261109010000_h1film_unsupported_client_build.sql` is applied,
adding only the v5/container-5/viewer-10 artifact tuple. The release capability
is `unsupported_client_build: halospawns.h1MatchReplay.v5`; old recipes reject
this new proof. The API version-output refresh 234 to 235 has zero resource
actions. Local unit and isolated PostgreSQL constraint tests pass.

The immutable **20261109-r2** worker image was built from committed `dc23b04`
in isolated checkout `.build/unsupported-client-release`:
`sha256:d794a07ddb43b4c484abae3b6e11a300d39dd1e944a9ccebfbe7d1e738b2f62e`.
All 112 Node and 107 local/packaged worker tests pass. All 21 retained packaged cases
preserve ten standalone viewer artifacts, 860 Beta 6 payload entries, tracks,
and all exact/native statistics, including the existing starred estimates.
Explicit retained exporter-21 Beta 5/6 runs on the new image produce identical
viewer bytes and analytics. Six local candidate conversions pass all three
callback modes and receipt retries, with 24 playable worlds and six unsupported
client views; all 457,259 authoritative ticks and 3,813 hashes verify.

Local frontend readers, 1,788 viewer tests (one optional fixture skipped), and
both builds pass. Chrome 156 opens and seeks the tails of all 24 candidate
worlds, verifies 120 original record representations and ranges, and checks
unavailable-world rejection, cancellation and bounded caching. Frontend work
remains local/uncommitted. Original source downloads were version-pinned and
hash-verified against all six local files before recovery.

All **27 packaged cases/81 exact API 235 callbacks** pass, including failure,
receipt and artifact-storage checks, plus the separate retained Beta 5 client
flow. The guarded image/digest-only apply and first live engine health check
pass. Worker/default **20261109-r2**, policy **19**, is active in dev. Promotion
evidence is `.build/h1-promotions/20261109-034310-6f0a963a3a894192839ccf159e5ba593/`.

All **six fresh recovery uploads are processed**, with selected artifacts under
22/5/10 and policy 19. The original six failed requests, frozen 21/5/9 identities
and original version-pinned source objects are preserved. Each new source is
byte-identical to its original and carries recovery lineage in S3 metadata.
There are **24 playable worlds and six unsupported `.minto` client worlds**.
Every live artifact matches the packaged client worlds, original record bytes,
track evidence, participants and native statistics; host indexes differ only
by the new replay ID. All six API asset responses, CDN range/CORS checks and
full artifact hashes pass.

| Film | Original failed upload | New processed upload | Game |
| --- | --- | --- | --- |
| Dread | `24d6c11d-04ae-4a1d-9202-e5ca65e9fb49` | `d22e869b-6786-4a3f-a00f-1debac14ea1b` | `322759dc-68b9-4384-ab29-4ba92eeffb34` |
| Downrush | `4e1de11f-359e-4d01-bfc7-59c741333f97` | `5ccc7369-768f-4aa4-81c0-1cdcdd8d076e` | `51c062ca-24aa-4403-a1f8-caaeaaa54a8e` |
| Dammy | `718f3945-f007-418c-8c44-3ceb0cd24eb0` | `d53101c3-3725-42c4-a9b0-58e3ddaaaf52` | `0122ff17-1849-49ec-9298-bd52cdea8bca` |
| Chillout | `77cdec09-9baf-44a1-a130-32807d464d2d` | `054a422c-8e8e-4a80-a9dc-0d5b26b83f40` | `e7e608c4-9415-4c63-a965-f0162898742a` |
| Prisoner | `bf5dce1f-1711-43f7-9018-e455fd9cda4b` | `2cdddbeb-8003-4d8e-9f98-168db186430e` | `d76d9023-e5dd-428e-b122-ea009eb84018` |
| Hangemhigh | `4575f537-a5f2-497e-a008-9b3023d31861` | `7aab855b-2495-4e26-ada9-e5975760cbac` | `49a5d019-ab3c-498b-a67d-90c3382f7312` |

Real Chrome opens the recovered Dread game and fully loads its selected replay
from the live CDN, showing `.minto` from the host world. Four worlds are enabled;
the unsupported client is disabled, excluded from ghosts, and has the exact
build tooltip. Desktop/mobile checks show no errors or panel overflow. The
game exposes complete three-shot counts 1/2/0/3, total 6. The other original
gameplay products and starred-estimate behavior remain unchanged.

All six dev component postplans are no-op. Final read-only guards preserve the
prior 151 conversions, 477 receipts, 354 H1 attempts and 290 approvals, all old
pins and operational settings. Totals are now **157 conversions/483 receipts**;
attempts and approvals are unchanged. Queue/DLQ are empty; API health is 200.
No frontend or prod deployment occurred. Evidence is under
`.build/nov8-six-conversion-failures/` and
`.build/unsupported-client-release/.build/h1-contracts/20261109-r2-22ce2ad45b8c46ea9a30f46c8b44b44a/`.
Keep the additive migration, compatible readers/capability and every old recipe
on rollback. The unknown client engine needs its exact source before its own
world can be simulated; its player remains visible from supported worlds.

## Starred three-shot review candidates (2026-11-09 UTC)

User-authorized worker/default **20261109-r1**, policy **18**, is active in dev
with API **live=234**, source `4a000b8053fda504c384599d95dd7b5e67b1c430`.
CI `42542317715` passes 2,107 tests (295 skipped), Rust checks and Ruff. No
migration is needed. Beta 5 defaults to **21/5/5**, Beta 6 to **21/5/9**;
all five profiles, 27 exporter entries and every old recipe remain.

The image was built from committed `0d85df6` in isolated checkout
`.build/three-shot-estimates-release`:
`sha256:171d40332ae9f45600699bbec4c5d09f580af3b370f03fdd8c064ebedb8b52f9`.
Exporter 21 uses the exact exporter-20 WASM/glue binaries. The new required
capability is `gameplay_estimates: halospawns.h1GameplayEstimates.v1`.
The host-only `host_sequence_previous_12` adapter supplies separately labelled
review candidates only for kills left unknown by the exact reducer. Known
disqualifications, including recorded intervening misses, always win. Exact
values, observed counts, unknown counts, coverage and verified examples stay
unchanged. Old recipes omit estimates, preserving receipt serialization.
See [GAMEPLAY_METRICS.md](GAMEPLAY_METRICS.md) for the evidence contract.

All 90 saved study cases reproduce 510 verified kills and 513 candidate kills,
with exact-product and prototype parity. Validation passes 110 Node tests,
107 local/packaged worker tests, 2,105 local API unit tests, 797 site tests and
both frontend builds. All 21 new packaged cases/63 exact API 234 callbacks,
failure/receipt/storage checks and the retained Beta 5 client flow pass. All
21 prior release cases/63 callbacks and the prior client also pass API 234.
The new products preserve every exact native analytic field, ten standalone
viewer artifacts and all 860 logical payload entries in eleven Beta 6 cases.
Explicit retained exporter-20 Beta 5/6 conversions retain identical analytics
and byte-identical viewer artifacts, with their original release pins.

The guarded deployment changes only the worker image and producer digest;
first live health passes. A guarded refresh records API output 233 to 234 with
zero resource actions. All six dev component postplans are no-op. The immediate
post-deployment snapshot preserves all prior rows/pins and operational settings.

The audited selection contains 42 processed games (24 Beta 5, 18 Beta 6),
including 156 player appearances with unresolved kills. They retain 155
verified kills before reparse. The first game,
`1ac30833-c145-4f66-b4ed-b53df5b79993`, succeeded with a new selected generation:
eight verified kills and one estimate, belonging to Seizen at source tick
20923 (2:54). Its strict counts remain 5/2/1/unknown and every exact analytic,
score/graph/occupancy hash and world/evidence field is unchanged. Stats,
scoreboard and combat API responses agree; CDN range/CORS and full hash pass.
Selected artifact `f8e86fb8-9a28-4ebe-b29c-fdd77c52386a` is 91,704,110 bytes,
SHA-256 `8192b1cbc054b2d954652df622efc6c24be76758ca914e28f17cd21ead150230`.
All **42** user-authorized reparses succeeded in fifteen audited batches; their
new viewer and statistics generations are selected. They expose **485 estimated
kills across 40 games and 133 player appearances**. All 155 verified kills and
every exact analytic field, existing scoreboard/graph/occupancy hash, standalone
viewer byte and Beta 6 world/evidence field remain unchanged. The other 31
processed games retain their exact native products. Across the original 73
games, verified kills remain **414**, with **209 complete/167 partial** player
totals. Estimates do not make those exact totals complete.

Final checks preserve all original rows/pins and operational settings. Totals
are **145 conversions, 477 receipts, 354 H1 attempts and 290 approvals**;
the reparse adds exactly 42 receipts/attempts and no conversions. Queue and
DLQ are empty; API health is 200. The five unrelated failed initial uploads
from the preceding investigation remain untouched.

Local frontend totals and individual estimated kill links carry an asterisk,
with a verified/estimated breakdown and an estimated-only filter. Seizen shows
`1*` and the game `Total 9*`. Real Chrome verifies desktop/mobile layout,
the filter, complete replay loading, Seizen selection and the seek to 2:51
(source tick 20611, two seconds before the first hit). A Beta 5 game separately
passes all seven starred links and its `Total 7*`, retaining unknown players
with zero candidates. Both browser checks have no errors or panel overflow.
Frontend stays local/uncommitted; no frontend or prod deployment.
The searchable `.build/three-shot-estimates/starred-kills.html` and matching
CSV/JSON list all 485 candidates with player names, kill times and direct local
game/replay links. The HTML list and its filter pass a real Chrome check.

Evidence: `.build/three-shot-estimates/`, packaged corpus
`.build/three-shot-estimates-release/.build/h1-contracts/20261109-r1-c696760e17674710b54a8c5a4f33e064/`,
and promotion `.build/h1-promotions/20261109-011302-c048794b4da746c28f59257164eefd70/`.
Retain estimate readers/capability, every old recipe and all original artifacts
on rollback. Missing original client misses still prevent these candidates
from being treated as exact counts.

## Three-shot coverage investigation and damage attribution (2026-11-08 UTC)

User-authorized dev worker/default **20261108-r7**, policy **17**, is active
with unchanged API **live=233** (`5274333`). No API release or migration is
needed. New Beta 5 attempts use **20/5/5**; Beta 6 uses **20/5/9**. All five
profiles, 25 exporter entries and every old recipe remain. The independently
versioned three-shot definition is unchanged: intervening misses disqualify.

The immutable image was built from committed `8888192` in isolated checkout
`.build/three-shot-attribution-release`, using the final engine store
`.build/three-shot-investigation/engines-final`:
`sha256:eb4380bcfd38b68c91d0eaf0bd4947a9d61d4e628493f1da163e10d8b42aed6d`.
The gated C change excludes only effect parts declared as visual decals before
validating their handles. A stale grenade-scorch decal handle otherwise caused
the damage graph to reject every remote weapon attribution on affected maps.
All other reference, identity and ambiguity checks remain. Exporter 19 retains
its original behavior and exact binaries.

Validation passes 103 Node and 106 local/packaged worker tests, C regressions
for both retained and corrected behavior, and build feature/pin tests. Four
full native/WASM comparisons cover **305,675 ticks and 2,549 hashes** across
Beta 5 Worthy and Beta 6 Dammy, Hang 'Em High and Downrush. All **21 packaged
cases/63 exact API 233 callbacks**, failure/receipt/storage-scope checks and
the retained Beta 5 client flow pass. The 13 retained corpus cases preserve
six standalone artifacts and all **540** logical payload entries across seven
Beta 6 cases. Existing combat values are unchanged except the affected Beta 5
Dread case: 286 death weapons become known, while shot counts, damage totals,
death identities, scores and world/evidence bytes remain unchanged.

The guarded apply changed only the H1 worker image and producer digest; first
live health passed. An initial promotion stopped before apply because the
Terraform SDK tried to refresh an expired SSO token. The retry used the same
still-valid AWS CLI role credentials through temporary provider files, checked
the same dev account/principal and removed those files afterward. Every normal
compatibility, plan, health and activation guard ran. Post-promotion checks
preserve all 140 conversions, 428 receipts, 305 H1 attempts and 290 map approvals,
along with limits, concurrency and queue settings.

The first audited reparse, Dammy game
`26800ba4-a8bf-41c3-ad63-c4627433106d` / replay
`71dbce7a-89db-4694-a2dd-e79862148aa6`, succeeds with complete counts **2/2/2/7**.
It matches the exact packaged source result and resolves 90 death weapons.
All existing score, graph and occupancy hashes, shot counts, damage totals,
death identities and original world/evidence fields are unchanged. Stats,
scoreboard and combat API products agree. Its selected artifact is
`3978ad18-0d35-4eb3-bf35-259aa2089df6`, 212,726,166 bytes, SHA-256
`51c8f8064e1ed7b6a7f235279e5531e8ee9b449c03a8b2bbf6da884dbc26c1ef`.
Version-pinned CDN 206/range/CORS and the full-file hash pass. Real Chrome shows
all four complete counts and all 13 example links on desktop/mobile, without
errors or panel overflow. All six dev component postplans are no-op.

All **seven** selected games succeeded in four audited batches, with each new
viewer/statistics generation selected. Their live combat/gameplay products
exactly match the packaged results from the same pinned sources. The correction
recovers **33 verified three-shot kills**, makes **11** more participant totals
complete and resolves **1,049** death weapons. Five games also lose the API's
`headshot_kills` unknown marker; every death kind and credited headshot value is
then known, satisfying the existing API rule. All other unknown markers and
native fields outside combat/gameplay remain unchanged. Existing known weapon
and headshot values, shots/hits, damage totals, death identities, scoreboard,
graph and occupancy hashes, Beta 5 viewer bytes and Beta 6 world/evidence fields
are preserved. The initial comparison's unknown-marker difference was reviewed
against the API rule and exact packaged combat before accepting it.

Across the original 73-game selection, totals are now **414 verified kills**
(86 Beta 5, 328 Beta 6), with **209 complete/167 partial** participant totals.
All 66 unaffected games retain their exact counts and coverage. Original
partial recordings and absent client accounts remain explicitly partial.

Final read-only checks preserve every prior row/pin and operational setting.
Totals are **145 conversions, 435 receipts, 312 H1 attempts and 290 approvals**;
the processing queue and DLQ are empty and API health is 200. Five concurrent
Beta 6 initial intakes created conversions at 20:17 UTC, before r7 promotion,
under r6. They failed with `conversion_failed`; they have no new receipts and
are outside this seven-game selection. Their frozen rows/pins are preserved.
The immediate pre-reparse baseline already had 145 conversions; this reparse
adds exactly seven receipts/attempts and no conversions. Their IDs and observed
status are retained in `.build/three-shot-investigation/new-conversions.json`
and `concurrent-upload-statuses.json`; no recovery was attempted for them.

The reported Seizen game `1ac30833-c145-4f66-b4ed-b53df5b79993` remains a
different case. Its exact source verifies all 64,992 ticks/542 hashes but has
original client shot accounts only for slots 0/1/2. Seizen's slot 3 has 14
evaluated kills: ten ruled out and four unresolved. Host inputs can be merged
or repeated; host simulation cannot reconstruct an absent original client
miss sequence. All 146 supplied local film headers and version-pinned headers
of all 61 retained Beta 6 dev sources were searched without another account
for this match. Exporter 20 preserves this game's exact combat/gameplay result,
including counts 5/2/1/unknown. See [GAMEPLAY_METRICS.md](GAMEPLAY_METRICS.md)
for encounter times, network source references and the required recorder data.

Frontend changes remain local/uncommitted. Coverage now reports the unresolved
kill count explicitly: Seizen shows “0 verified. 4 of 14 kills lack enough shot
evidence to classify.” The focused component tests and both builds pass. Real
Chrome verifies the actual Seizen result on desktop and mobile without errors
or panel overflow. No frontend or prod deployment.

Evidence: `.build/three-shot-investigation/`, packaged corpus
`.build/three-shot-attribution-release/.build/h1-contracts/20261108-r7-00749571e88f4cfd931063518d70eb12/`,
and guarded promotion
`.build/h1-promotions/20261108-203859-1331bdce01644ad094b0c67c4f4e774c/`.
Retain compatible readers, capabilities, every old binary and recipe, and all
original artifacts on rollback.

## Strict three-shot gameplay metrics (2026-11-08 UTC)

User-authorized dev worker/default **20261108-r6**, policy **16**, is active
with API **live=233**, source `52743338fc10eed616d8c83be306f1dd95ae6514`.
API 232 (`cc07a08`) introduced the metrics contract; 233 also brings the bulk
reparse resolver into line with reviewed Beta 6 missing-map-size intake.
No migration is required. New Beta 5 attempts use **19/5/5**; Beta 6 uses
**19/5/9**. All five profiles, 23 exporter entries and every old recipe remain.

The immutable worker was built from `94316f4` in `.build/three-shot-release`:
`sha256:eb36abcdab705233a38aab7b501eacf011453e50752ddd6e424230f41c503da4`.
The mounted acceptance harness was updated by `201b669` to admit analytics 5;
the published image was not changed. Required capability is
`gameplay_metrics: halospawns.h1GameplayMetrics.v1`. See
[GAMEPLAY_METRICS.md](GAMEPLAY_METRICS.md) for the definition and coverage rules.
Intervening misses disqualify kills; unresolved shot identities remain unknown.

Validation includes 103 Node, 106 packaged worker and 97 Rust encoder tests
(one ignored), native/WASM byte parity for all 86,715 Beta 6 Octagon ticks/723
hashes and 39,120 Beta 5 Dread ticks/326 hashes, all 13 packaged replay cases,
39 exact API 233 callbacks, failure/receipt/storage-scope checks and the retained
Beta 5 client flow. Five older viewer artifacts and all 540 logical payload
entries across seven retained Beta 6 cases are unchanged, as are existing
combat and game facts. Native Linux API CI `42510867283` passes 2,082 tests
(295 skips); 85 focused local tests include isolated PostgreSQL verification of
missing-size resolver evidence, exact sizes and ambiguity rejection.

Frontend changes remain local/uncommitted: versioned metric readers, per-player
counts/coverage and links to counted kills. Full frontend tests pass (1,784
viewer, 794 site and 35 shared tests, one optional viewer fixture skip), as do
the site and standalone builds. Real Chrome verifies Beta 6 counts 9/11/0/0
and the example seek to source tick 39030; Beta 5 verifies .minto's count of 1
and its seek to tick 7955. Links use 120 Hz source ticks with a two-second lead.
Progressive completion now preserves the requested seek through final view
setup, covered by regressions for both linked and embedded client views.
Original user viewer work is preserved.

Guarded promotion changed only the H1 image/producer digest; first live health
passed. API output-only refreshes 231 to 232 to 233 are applied. The preactivation
read-only guard preserved all 140 original conversions, 355 receipts, 232 H1
attempts and 290 map approvals, along with limits, concurrency and queue settings.
The user-authorized reparse selection is 73 distinct games (27 Beta 5, 46 Beta 6)
in bounded audited batches, starting with Octagon replay
`018dfe5f-82d7-412e-9e26-aab7239abb5a` / game
`f43ff10d-e6b0-44ae-a84c-c0a31d1ae6a9`. All **73 attempts succeeded** across
24 audited batches; every result is the currently selected viewer and current
statistics generation. No failed attempt, duplicate dispatch or forced replay.

The backfill yields **381 verified kills** (72 Beta 5, 309 Beta 6). There are
198 participant totals with complete coverage and 178 explicitly partial
totals; verified examples remain available for the latter. Beta 5 contributes
58 complete/137 partial participant totals; Beta 6 contributes 140/41.
Existing native/combat values, graph and occupancy hashes are unchanged.
All 27 Beta 5 viewer files are byte-identical. Every retained Beta 6 track's
world hash and original evidence field is unchanged. Nine scoreboard hashes
change solely because native numeric JSON now spells whole numbers as integers
(for example `0` instead of `0.0`). Restoring only the old native numeric
representation reproduces each exact original PostgreSQL scoreboard hash,
proving that names, teams, winners and all counters remain unchanged.

The final read-only guard preserves all original conversions, receipts,
attempts, approvals and operational settings. Totals are **140 conversions,
428 receipts, 305 H1 attempts and 290 approvals**. API health is 200; worker
image/provenance match; processing queue and DLQ are empty. The existing
90-minute visibility timeout and concurrency remain unchanged.

The canary's selected artifact is `96e39b4c-8596-4be7-bc25-6f343c97fa1b`,
73,362,156 bytes, SHA-256
`a5ba012c3e96fa9f48e3aed3b7bc070b36aaaafd5b5bf28dd7d60267434b1991`.
Version-pinned CDN 206/range/CORS and full-file hash checks pass. All six dev
component postplans are no-op, including the API version-output refresh.

Evidence: `.build/three-shot/`, isolated release corpus
`.build/three-shot-release/.build/h1-contracts/20261108-r6-962b34865d0749acb7e78849f292b847/`,
and promotion `.build/h1-promotions/20261108-184036-64f2de8213ba4f6a9fadfb9233f3c299/`.
Retain compatible native-v3/gameplay readers, capabilities, binaries, receipts
and recipes on rollback. No frontend or prod deployment.

## Client roster availability and recovery (2026-11-08 UTC)

User-authorized dev worker/default **20261108-r5**, policy revision **15**, is
active with API **live=231**, source `0d8025b3761a4f95d1b6dea386e486dbd648ba3f`.
Migration `20261108020000_h1film_roster_match_replay.sql` is applied and verified.
New Beta 6 attempts use **18/4/9** and `halospawns.h1MatchReplay.v4` / `H1MV0004`.
The worker was built from committed `1004660` in isolated checkout
`.build/roster-match-release-r5`. Image digest:
`sha256:8b8bf21f708399a55d1825e4c2620820688b484981302110a3f967566a82ed0c`.
Live registry digest:
`e3ef2b52693f9ecdb7b3c19254bcac8d9cc953244765ad1f8f1450c5206da514`.

All twelve packaged cases/**36 exact API 231 callbacks**, receipt/failure and
storage-scope checks, the retained Beta 5 client flow and first live health pass.
Five older viewer artifacts are identical; all 457 logical entries and track
evidence across six retained Beta 6 cases are unchanged. All 84 Node/103
packaged worker/96 Rust encoder/2,057 API unit/1,781 frontend tests pass with the
previously documented skips/ignore; frontend builds pass. API native Linux CI
`42484924344` passed before publication. The initial local worker build exhausted
Docker disk before any image publication; clearing unused build cache allowed
the normal immutable build/publication to complete.

The guarded promotion changed only the H1 image and producer digest (0/1/0).
A separate saved-plan guard refreshed only API version output 230 to 231. All
six final dev component plans are no-op. Existing limits, concurrency, queue
configuration, 128 conversions, 343 receipts, 232 H1 attempts and 290 map
approvals were preserved before recovery.

The original failed upload `c76122dd-3063-4d91-b3e2-ed8f98b1d4e3` has an immutable
17/4/8 initial conversion but no replay record to reparse. Recovery therefore
created one fresh ticket through the deployed upload API, attributed to the
verified original uploader, then conditionally uploaded the exact retained S3
version's bytes through normal S3/SNS/SQS intake. The new object's metadata
links it to the old upload/source version. The original failed ticket,
conversion, recipe and source remain unchanged. Do not requeue that old job.

- Recovered upload: `75c00a60-50e8-46f2-bc64-ca98c81caadb` (**processed**).
- Replay: `d27dff76-56df-4e1d-baba-187224a725fb`.
- Game: `3d2bf332-fe78-443c-bb0e-dd1bf5bd8a2c`.
- Selected artifact: `98d33eaa-05dc-4da2-8a45-bcfc8a4092c5`, 51,080,974 bytes,
  SHA-256 `4cfdb935f8686c83032394998ddc6f2c9f0ca94d8e2174b2add0e9cda22db24f`.

The host and client 2 are playable. Client 0 remains unavailable for desync;
client 1 carries verified `roster_mismatch` evidence. AWS reports completion
after 118.815 seconds. The selected artifact matches the immutable completion
and S3 version. All client/record entry hashes match the packaged result; the
host index differs only by its real upload identity. Live API asset delivery,
version-pinned CDN 206/range/CORS and full-file hash checks pass. Chrome 156
opens both worlds and verifies 26 original record tables/ranges against the
live API proof, including cancellation and unavailable-world rejection.

Final totals are **129 conversions/344 receipts**, with all old rows/pins, 232
attempts and 290 approvals unchanged. API health is 200; processing queue and
DLQ are empty. Frontend remains local/uncommitted; no frontend or prod release.
Retain the additive migration, compatible readers/capability and all recipes
on policy rollback. Evidence: `.build/roster-match-deploy/` and promotion
`.build/h1-promotions/20261108-134352-135b51412174401c9999e703c31630fd/`.

## Client roster candidate validation (before the deployment above)

The local 18/4/9 candidate handles upload
`c76122dd-3063-4d91-b3e2-ed8f98b1d4e3` without publishing its inconsistent
client world. `halospawns.h1MatchReplay.v4` / `H1MV0004` retains compact storage,
original recorded evidence and a distinct, verified `roster_mismatch` reason.
Host and client 2 are playable; client 0 retains its existing desync reason.
All five profiles and prior twenty exporters remain, with exporter 18 reusing
the exact exporter-17 simulation binaries. The old 17/4/8 attempt still fails
under the candidate, demonstrating that persisted recipes are not reinterpreted.

Local image `halospawns-h1-film:roster-candidate-20261108`, ID
`sha256:2e774bb716686a7a153fb063021e7842fb51520b88dda0602ba77465193bde35`,
was built with candidate release ID `20261108-r5`. This is an unpublished local
image, not a registered or installed release; choose the next unused dated tag
when publishing from the final committed source. At this stage live remained
worker/default `20261108-r4`, policy 14, API 230. The deployment and recovery
above supersede this candidate's pending rollout status.

Validation: 84 Node tests, 103 packaged worker tests, 96 Rust encoder tests (one
ignored), 2,057 API unit tests (six skips), and 1,781 frontend tests (one optional
fixture skip). Frontend standalone/site builds and real Chrome checks of both
worlds and 26 record tables pass. Eleven retained packaged cases plus this film
exercise initial/full/viewer callbacks and receipt retries, with the retained
Beta 5 client flow. All 36 local API schema/pure-builder/storage-scope callbacks
and the separate client callback pass under Lambda Python 3.12 using API 230's
dependencies. These checks use the candidate API source, not the deployed API.
Five older artifacts are identical; all 457 logical entries
across six retained Beta 6 cases and their track evidence are unchanged. The
additive artifact constraint migration passes isolated PostgreSQL checks.
These are local measurements, not new Lambda timing or load claims.

The final API snapshot refresh changes only generated source-hash comments
relative to the tested image; `tested-source-comparison.json` verifies every
packaged runtime/contract source against it. Rebuild from final committed source
for release publication and rerun the normal exact-release acceptance workflow.

Coordinated rollout requirements (completed above):

1. Apply API migration `20261108020000_h1film_roster_match_replay.sql` and deploy
   compatible API readers/capability gates. Validate callbacks against that exact
   release ZIP and verify migration/health before worker activation.
2. Keep the compatible frontend reader available for user testing; frontend
   changes remain local/uncommitted under the existing frontend constraint.
3. Follow `RELEASES.md`: publish the immutable worker manifest, install its
   image/digest through the guarded workflow, then promote its default policy.
   Required capability is `client_roster_mismatch: halospawns.h1MatchReplay.v4`.
4. Recheck the retained source and failed upload state before creating a fresh
   18/4/9 attempt. A failed initial conversion without a replay needs a fresh
   upload ticket, as above. Preserve the old conversion/recipe and failure
   evidence. Verify selected artifact, callbacks, health and postplan.

Do not remove the new migration, reader, capability or exporter on policy
rollback once its jobs/artifacts exist. The evidence root is
`.build/film-c76122dd-investigation/`; packaged regression outputs are
`.build/h1-contracts/20261108-r5-10fd9060e9ac46998781c703cddc841f/`.
See `BETA6.md` for the classification boundary and source/engine pins.

## Beta 6 missing-map-size recovery (2026-11-08 UTC)

User-authorized dev worker/default **20261108-r4**, policy revision **14**, is
active with API **live=230**, source `4676153ba789bc1f913416d8c96755f226f289ff`.
API 229 (`357cd76b`) first deployed the missing-map-size evidence/capability fix;
API 230 adds the completion filename compatibility discovered during recovery.
The worker was built from committed `440932b` in the isolated checkout
`.build/missing-size-release-r4`. Image:
`sha256:45b1b2ed922dc87280eb2d6dd8469a7911379cfa469808dd5af043d58014808e`.
Registry digest:
`357649101c6adb339d0533eb8f7386b1b77cbbbdf2a938e2b67b54d130cef1b0`.
Five profiles/twenty exporters and every old recipe remain; new Beta 6 attempts
still use **17/4/8**, `halospawns.h1MatchReplay.v3`, and `H1MV0003`.

All nineteen supplied host films recorded a zero map-cache size. Intake,
conversion, analytics and API evidence validation previously permitted that
only for Beta 5. The reviewed Beta 6 profile now uses the existing
`halospawns.h1MissingMapSize.v1` marker, preserving the original zero alongside
the unique approved map's measured size, hash and source version. An additive
`beta6_missing_map_size` release capability requires a compatible API before
activation. Ambiguous or unapproved maps and mismatched bytes still reject.
No database migration or engine binary change is needed.

Packaged validation exposed an additional embedded-client roster rejection
that stopped simulation before a complete desync verdict. The encoder remains
strict. Only that exact rejection on an embedded Beta 6 client with exporter
16 or later permits a verification-only replay using the same source, map,
engine and original deadline. Output is discarded. Only completed, bounded,
source-bound desync evidence can mark the client unavailable; other failures
still reject conversion. Hosts and older strict recipes are unchanged.
Native and WASM independently reproduce the supplied Chillout client's same
11 seed mismatches and 317/616 hash mismatches, first divergence at update
5,180. See [BETA6.md](BETA6.md) for the evidence and rollback constraints.

Validation passed: **81 Node tests, 101 local/packaged worker tests, 44 packaged
cases/132 exact API 229 schema/pure-builder callbacks**, failure/receipt checks and the retained
Beta 5 client flow. All **75 viewer artifacts across the 25 retained cases are
byte-identical** to r2. The nineteen affected cases verify all hosts and 46
embedded clients; ten desynchronized client worlds remain explicitly
unavailable with their original diagnostics, inputs and clocks preserved.
API 229 validation passed **2,009 unit tests** (six skips), Ruff, six isolated
PostgreSQL missing-size checks, and Linux native build/test/release CI run
`42443403386`.

Live recovery exposed a third issue after successful simulation: published
workers retain `viewer-delta.v1.hsrv` in viewer-7/8 object names, while the API
expected a suffix matching container 2/3. API 230 accepts the exact historical
name only for registered 7/v2/2 and 8/v3/3 match tuples, retaining scope, hash,
format and completion-proof checks. Objects and immutable manifests remain
unchanged. The expanded release checker now runs storage validation in all
three modes; it reproduces the original rejection and accepts the correction.
API 230 passes **2,015 unit tests** (six skips), Ruff, and Linux native release
CI `42448954682`. All **44 cases/132 callbacks** and the retained Beta 5 client
pass the exact API 230 ZIP, including the added storage-scope validation.

The guarded promotion changed only the H1 Lambda image and producer digest
(0/1/0), verified live engines/registry, and activated policy 14. The separately
guarded API state refreshes changed only version output 228 to 229 to 230. Before
recovery, read-only comparison preserved all 95 conversions, 311 receipts,
232 H1 attempts, 290 map approvals and operational settings. API health is
200, and both queues were empty before the scoped replay.

The user explicitly authorized requeueing these nineteen uploads. Their
original S3 versions were retained and hashed byte-for-byte against the supplied
local files. Each failed ticket had no conversion or completion. After checking
the installed image, API version, policy and source pins, the original S3 event
was republished once through the existing SNS/SQS intake path, with an audit
of every message ID. All nineteen simulations produced durable artifacts and
completion manifests. After API 230, the frozen initial jobs were synchronously
invoked through the deployed worker to replay those saved completions and drain
their reconciliation events; simulation and artifact writes were not repeated.

**All nineteen uploads are processed with nineteen selected artifacts**, yielding
**65 playable worlds and ten explicitly unavailable clients**. Each selected
artifact matches its immutable completion manifest and exact S3 version.
All client/diagnostic entry hashes and host chunk indexes match the packaged
outputs; the host manifest differs only in its real upload ID, so whole-file
hashes appropriately differ from the synthetic offline upload fixture.
The original 95 conversions/311 receipts are unchanged, with totals now
**114 conversions/330 receipts**. All **232 H1 attempts and 290 map approvals**,
operational settings, source versions and frozen recipe pins are preserved.

API health is 200 and the DLQ is empty. The processing queue has zero visible
or delayed messages; **nineteen original deliveries remain in flight** under
the unchanged 5,400-second visibility timeout, awaiting automatic idempotent
receipt acknowledgement. Upload finalization is already complete. Do not
replace their attempts, purge the queue or repin them. The complete six-component
dev postplan is **no-op**, including API output 230. No frontend deployment or
prod action was performed.

Candidate `20261108-r3` failed the packaged roster case and was never installed
or activated. Its immutable ECR image is retained. Evidence is under
`.build/missing-size-deploy/`; the final corpus is
`.build/missing-size-release-r4/.build/h1-contracts/20261108-r4-a1c007d1116e4a87922abb28cb9a8734/`.
Guarded promotion evidence is under
`.build/h1-promotions/20261108-044122-32fe91698d144d7986926147aef6482f/`.
`requeue-audit.json` and `completion-retry-audit.json` record the scoped recovery;
`manifest-verification.json`, `recovery-verification.json`, `after.json` and
`operational-verification.json` record its outcome. Expanded API 230 checks are
under `.build/missing-size-deploy/api230-check/`, with the final no-op plan in
`final-postplan.log`.
Publication used `scripts/publish-h1-film.ps1 -Tag 20261108-r4`, followed by
`atmos workflow promote-dev --file h1-film`. Keep all compatible readers,
capabilities, migrations, source versions and recipe pins on rollback.

## Lossless compact Beta 6 default deployed (2026-11-08 UTC)

User-authorized dev worker/default **20261108-r2**, policy revision **13**, is
active with API **live=228**, source `f3319fef77d02b1475976b087acf1cdef763239b`.
The worker was built from committed `02142ba` in the isolated checkout
`.build/compact-match-release-r2`. Image:
`sha256:c6e0df5c8e16c13c278fc56773c0145001328d6444137b7b5633ae6af1924a6b`.
Registry digest:
`6102c5c0f9e4a69a7e89e4d98736766a7890f7c605ff2b2e773f3b76fa7b1207`.
Five profiles/twenty exporters retain every older pin. New Beta 6 attempts use
**17/4/8**, `halospawns.h1MatchReplay.v3`, and `H1MV0003`. This is the standard
format for subsequent Beta 6+ profiles, which still require explicit immutable
engine registration and validation. Unknown recorded builds remain rejected.

Exporter 17 reuses exporter 16's exact simulation binaries and partial-client
availability policy. Every logical payload byte, original hash, per-client
clock and unavailable-client diagnostic survives. Original record sections use
independent 256 KiB Zstandard pages; redundant expanded tables reconstruct from
their same-track recorded source. Worlds retain their exact existing bytes and
direct ranges. There is no cross-client pose substitution or extra quantization.
The browser/Node readers validate bounded blocks and decoded hashes, enforce a
32 MiB cache and support cancellation. See [BETA6.md](BETA6.md) for the format
pins, limits and measured processing comparison.

The original multiplayer Octagon/Dread/Prisoner artifacts shrink by **58.6%,
54.0% and 55.5%**, respectively. Initial packing adds **0.67-1.21 seconds** in
individual local packaged runs; total harness times remain comparable. These
are not live Lambda timings or a controlled performance benchmark. The original
approximately 80% reduction target is not reached.

Validation passed: **79 Node tests, 100 local/packaged worker tests, 25 packaged
cases/75 exact API 228 callbacks**, failure/receipt checks and the retained
Beta 5 client flow. All **19 older artifacts are byte-identical**, and all
**420 payload entries across six Beta 6 cases** match their previous bytes.
The three large samples additionally pass 332 reverse cold ranges and match
the independently audited transcodes exactly. An explicit retained **16/4/7**
Octagon run on this image produces byte-identical artifacts in all three modes.
Old recipes, jobs and retries remain pinned.

API validation includes 1,996 local unit tests (four Windows-native skips),
Ruff, four isolated PostgreSQL migration/release tests and successful Linux
native build/test/release CI run `42437921193`. The additive migration
`20261108010000_h1film_compact_match_replay.sql` is applied in dev and admits
the exact v3/container-3/viewer-8 tuple while retaining all earlier formats.
Release registration and activation require the additive compact capability.
The four API-owned frozen recipe schemas were refreshed to admit viewer 8;
a regression test checks every registered recipe against all four snapshots.

Local frontend readers pass all 1,778 viewer tests (one optional fixture skip)
and standalone/site builds. Chrome 156 verifies all 15 playable world tail
seeks and 58 representative record tables across the three multiplayer films,
including exact reconstructed ranges, bounded caching and cancellation. The
slowest complete table reconstruction takes 1.45 seconds locally; world seeks
avoid that work. **Frontend changes remain local and uncommitted.**

The guarded promotion changed only the H1 Lambda image and producer digest
(0/1/0); first live health verified all profiles, exporters and release pins.
The separately reviewed API state refresh changed only version output 227 to
228. Read-only before/after checks preserve all **95 conversions, 311 receipts,
232 H1 attempts and 290 map approvals**, as well as limits, concurrency and
consumer configuration. API health is 200; queue and DLQ are empty.
The complete six-component dev postplan is **no-op**, including `app-api` and
`map-processing`.
No live upload, retry, historical reparse, frontend deployment or prod action
was submitted. Retain the additive migration, all reader capabilities, engines
and recipes on rollback.

Candidate `20261108-r1` was never registered, installed or activated: publication
caught the stale viewer-7 bound in the frozen job schema. Its image remains
immutable. The corrected r2 candidate reran the complete suite. A Docker disk
limit was resolved by pruning unused build cache; an ECR credential-helper RPC
failure was bypassed with a temporary credential file removed after publication.
No global credential configuration, images, containers or volumes were removed.

Evidence: `.build/compact-match-deploy/` contains publication,
processing comparison, payload parity, browser checks, promotion, preservation
and final-plan logs. The complete release corpus is under
`.build/compact-match-release-r2/.build/h1-contracts/20261108-r2-9c231fbb8ed34352ad82644c4b763bdf/`;
promotion evidence is under
`.build/h1-promotions/20261108-025454-3f7ed0cb791a408e815e90f98f342619/`.
Publication used `scripts/publish-h1-film.ps1 -Tag 20261108-r2`, followed by
`atmos workflow promote-dev --file h1-film`. API migration logs are in the
API checkout's `.build/compact-migration-{dry-run,apply}.log`.

## Partial embedded-client availability deployed (2026-11-08 UTC)

User-authorized dev worker/default **20261107-r5**, policy revision **12**, is
active with API **live=227**, source `72b00f1cd889b7402a00e7288e7e373aaa901de3`.
The worker was built from committed `d066659` in the isolated checkout
`.build/partial-match-release`. Image:
`sha256:15d159ed0e58ddb3a23f55ed5f75e48c1137f1979b1eff074c4f9a7830972ccd`.
Registry digest:
`9bccedf04ff9a47d81bf0b0e166f4d99bb6f4fdf12baf51c731158f42bf5f032`.
Five profiles/nineteen exporters retain every older pin. New Beta 6 attempts
use **16/4/7**, `halospawns.h1MatchReplay.v2`, and `H1MV0002`. Exporter 16
reuses exporter 15's exact simulation binaries; only the new recipe permits
explicitly unavailable embedded-client worlds.

Only a completed, source-bound embedded-client simulation with an explicit,
bounded desync verdict can become unavailable. Its stable track identity,
failure counts, original diagnostics, inputs and clocks remain in the artifact;
it has no world payload or claim of verified hashes. The host is mandatory and
every playable client must pass all integrity checks. Crashes, timeouts,
corruption and incomplete simulation still reject conversion. Retained 14/4/6
and 15/4/6 recipes remain strict. Both the original `match_replay` requirement
and the additive `partial_match_replay` capability are advertised.

The three supplied November 7 originals pass packaged conversion and exact
deployed-API validation:

| Film | Playable worlds | Unavailable client |
| --- | --- | --- |
| Dread | Host and four clients | `client-0`, player 4 |
| Prisoner | Host and four clients | `client-1`, player 4 |
| Octagon | Host and all four clients | None |

All original client accounts and decoded diagnostic tables, including those
for unavailable clients, are preserved byte-for-byte. These are offline
conversions of the original files; existing uploaded attempts were not changed.
New uploads use the promoted recipe. Retrying an old pinned attempt does not
repin it to the partial-availability recipe.

Validation passed: 74 Node tests, 98 local/packaged worker tests, all 25 packaged
cases/75 exact API 227 callbacks, failure/receipt checks and the retained Beta 5
client flow. API validation includes 1,972 local unit tests (four Windows-native
skips), Ruff, the actual migrated constraint in isolated PostgreSQL, and
successful Linux native build/test/release CI run `42426515161`. Nineteen earlier
artifacts are byte-identical; four retained Beta 6 cases preserve every payload
byte with only the new manifest contract/status fields changed. An explicit
15/4/6 run on r5 still rejects Dread and produces byte-identical Octagon artifacts
in all three modes. The published original-film outputs also match the audited
candidate artifacts exactly.

Local frontend readers support both container versions, validate availability
evidence, fall back to the host, and disable unavailable perspectives and ghosts.
The full viewer suite passes 1,775 tests with one optional fixture skip; an
additional UI regression passes in the eight-test controls suite. Standalone
and site production builds pass. Frontend work remains local and uncommitted.

Migration `20261107020000_h1film_partial_match_replay.sql` is applied in dev,
extending only the artifact format/version/profile constraint. The guarded
promotion changed only the H1 Lambda image and producer digest (0/1/0); the
separately reviewed API state refresh changed only version output 226 to 227.
First live health and the complete six-component dev postplan pass with no
changes. Before/after read-only checks preserve 95 conversions, 311 completion
receipts, 232 H1 attempts, 290 map approvals and operational settings. Queue
and DLQ are empty. No live upload, retry, historical reparse, frontend deployment
or prod action was submitted.

Retain the additive migration, v1/v2 readers, capabilities, all engines and all
recipes on rollback. Underlying playback repair of the two unavailable client
recordings remains separate work; no failed simulation is presented as verified.

Evidence: `.build/partial-match-deploy/` contains migration, publication,
promotion, preservation, diagnostic, artifact-parity and final-plan checks.
The release corpus is under
`.build/partial-match-release/.build/h1-contracts/20261107-r5-66cb9ac1e2ed4ee08f09787780419dd4/`;
promotion evidence is under
`.build/h1-promotions/20261108-000439-d422c67d050e4759bf40e4be1383faed/`.
The publication used `scripts/publish-h1-film.ps1 -Tag 20261107-r5`, then
`atmos workflow promote-dev --file h1-film`; `scripts/plan.ps1 dev` confirmed
the final no-op state. The initial ECR push timed out and its retry succeeded
before registration; no immutable tag was overwritten.

## Beta 6 client terminal events and network bot settings deployed (2026-11-07 UTC)

User-authorized dev worker/default **20261107-r4**, policy revision **11**, is
active with unchanged API **live=226**. Image:
`sha256:62b82f221e0597552b573c6895fa771f203b489c0dddafafccc75ffdd13324a7`.
Built from committed `c3ca154` in `.build/nov7-multiplayer-release`. Runtime
registry digest: `53ed1a55c858834f2431feecb0840af52554734d7b0eec85b92c9a5c585c8342`.
Five profiles/eighteen exporters retain all old pins. New Beta 6 attempts use
**15/4/6**; exporter 14 and its recipe remain available unchanged.

The shared adapter counts closing client FNET changes applied by upstream at
`tick_count`. It also distinguishes saved lobby bot options from the network
roster. Exporter 15 adds upstream's missing network-playback guard to the WASM
bot shim, preventing creation of unused lobby bots. Every seed, world-hash,
refused-event and exact application-count check remains enabled.

**Octagon is repaired. Dread and Prisoner remain rejected.** Octagon completes
with all four client worlds on the packaged exporter 15 and on an explicit
exporter-14 run of the same image, covering the old upload's frozen pin. Native
and WASM match byte-for-byte for the 55,003-frame client that exposed the terminal
event bug. The other two matches now reach player-4 client divergence that also
occurs in the native reference: Dread at hash frame 480; Prisoner at seed frame
2,757. Their hosts and all eight other clients pass. No failing world is omitted
or marked verified. Full mismatch counts, hashes and the discarded native seat
experiment are documented in [BETA6.md](BETA6.md).

- **72 Node / 97 packaged worker tests**, all **23 packaged cases / 69 exact
  deployed-API host-mode callbacks**, plus retained Beta 5 client preparation,
  completion, original source/world/timeline and retry checks pass.
- All **19 earlier-profile viewer artifacts are byte-identical**. The three
  retained Beta 6 artifacts change only their manifest's WASM pin and consequent
  manifest/container hashes; every world, diagnostic and input payload byte is
  unchanged. Actual files, all entries and initial/full/rebuild descriptors
  were compared, not merely fixture metadata.
- Focused/full preplans contain only the H1 image and producer-digest update
  (**0/1/0**). The guarded saved-plan apply changed that single Lambda; first
  live health verified the image, registry and all engines before activation.
  The full dev postplan, including `map-processing`, is **no-op**.
- Read-only before/after snapshots preserve all **92 conversions, 310 receipts,
  232 H1 attempts and 290 map approvals**, limits, concurrency and consumers.
  API health is 200; queue and DLQ are empty.
- No migration, API/frontend release, live upload/retry/reparse or prod action
  was submitted. Existing attempts retain their original recipes. Keep the
  compatible readers, migrations, all engines and recipe history on rollback.

The AWS SSO token expired during preflight. A normal dev SSO login renewed it
before the successful plans and promotion; no credential configuration changed.

Commands (infra root unless noted):

```powershell
# Build in .build/nov7-multiplayer-release:
pwsh -NoProfile -File scripts/publish-h1-film.ps1 -Tag 20261107-r4 -EngineRoot L:/bens_stuff/projects/halospawns-infra/.build/nov7-multiplayer-deploy/engines -PreviousRegistry L:/bens_stuff/projects/halospawns-infra/.build/nov7-multiplayer-deploy/previous-registry.json -BuildOnly
# Root push; then complete publication in the release checkout:
pwsh -NoProfile -File .build/beta61-deploy/push-image.ps1 -Tag 20261107-r4
pwsh -NoProfile -File scripts/publish-h1-film.ps1 -Tag 20261107-r4 -ResumePublication -CorpusPath L:/bens_stuff/projects/halospawns-infra/.build/nov7-multiplayer-deploy/corpus.json
# Root: reviewed plans, guarded activation, full postplan:
atmos terraform plan map-processing -s dev
pwsh -NoProfile -File scripts/plan.ps1 dev
atmos workflow promote-dev --file h1-film
pwsh -NoProfile -File scripts/plan.ps1 dev
```

Evidence: `.build/nov7-multiplayer-fix/`, `.build/nov7-multiplayer-deploy/`,
publication `.build/nov7-multiplayer-release/.build/`, successful promotion
`.build/h1-promotions/20261107-230238-ab3ef2e7d68a47c093222ab0341eb91f/`.

## Beta 6 FFA roster validation deployed (2026-11-07 UTC)

User-authorized dev worker/default **20261107-r3**, policy revision **10**, is
active with unchanged API **live=226**. Image:
`sha256:da929a024b6f775d68f8dfc50872448373eac2992142897ecdc326d264806f28`.
Built from committed `41b0065` in `.build/nov7-roster-release`. Registry remains
`cf7d51228d3307b5b34533e1f36f0d475e7066c816f0e760d21711971cd3892a`;
all five profiles, seventeen exporters, defaults and prior recipes are unchanged.
Manifest fields differ from r2 only in release ID and image digest.

The shared Beta 6 adapter now accepts RSTR team indices 0–15 plus NONE.
The pinned engine uses `player_list_index` as `team_index` in FFA, so the old
red/blue-only check incorrectly rejected valid multiplayer rosters. Fireteam
and padding checks remain strict. No engine or artifact encoding changed.

This fixes only the initial Dread/Prisoner rejection. Their later embedded-client
bot/options validation failures and Octagon's application-count discrepancy
remain open in `HANDOFFS.md`. These three complete match conversions still fail;
no retry or upload mutation was submitted as part of this deployment.

- **69 Node / 97 packaged worker tests**, all **22 packaged film cases / 66
  exact deployed-API host-mode callbacks**, and the retained Beta 5 client
  prepare/completion/source/world/timeline checks pass.
- All **22 retained viewer artifacts are byte-identical** to r2, including
  initial/full/rebuild descriptors. The packaged adapter accepts both original
  uploaded Dread/Prisoner hashes; seven valid team cases pass and four invalid
  team/fireteam/padding mutations remain rejected.
- Focused and full dev preplans contain only the H1 image/producer-digest update
  (**0/1/0**); the guarded saved-plan apply changes only `map-processing`'s
  H1 Lambda. Focused and full dev postplans are **no-op**.
- The first cold inventory health invocation timed out after 60 seconds,
  stopping activation with policy 9 intact. Warm health verified every engine,
  registry and image pin. A complete guarded workflow retry repeated exact API
  checks, found a no-op worker plan, passed live health and activated policy 10.
- Read-only before/after snapshots preserve all **86 conversions, 310 receipts,
  232 H1 attempts and 290 map approvals**, limits, concurrency and consumer
  configuration. API health is 200; queue and DLQ are empty. No migration,
  API/frontend release, historical reparse or prod action occurred.

Commands (from infra root unless noted):

```powershell
# Build from .build/nov7-roster-release, using engines extracted from r2:
pwsh -NoProfile -File scripts/publish-h1-film.ps1 -Tag 20261107-r3 -EngineRoot L:/bens_stuff/projects/halospawns-infra/.build/nov7-roster-deploy/engines -PreviousRegistry L:/bens_stuff/projects/halospawns-infra/.build/nov7-roster-deploy/previous-registry.json -BuildOnly
# Root: existing temporary-credential push helper, then complete publication in release checkout:
pwsh -NoProfile -File .build/beta61-deploy/push-image.ps1 -Tag 20261107-r3
pwsh -NoProfile -File scripts/publish-h1-film.ps1 -Tag 20261107-r3 -ResumePublication -CorpusPath L:/bens_stuff/projects/halospawns-infra/.build/nov7-roster-deploy/corpus.json
# Root: plan, guarded apply/activation (rerun after cold health), full postplan:
atmos terraform plan map-processing -s dev
pwsh -NoProfile -File scripts/plan.ps1 dev
atmos workflow promote-dev --file h1-film
pwsh -NoProfile -File scripts/plan.ps1 dev
```

The workflow applied the saved plan with
`terraform -chdir=components/terraform/map-processing apply -no-color L:\bens_stuff\projects\halospawns-infra\.build\h1-promotions\20261107-220050-d9777b3449194b939397da237f72fc8c\worker.planfile`.
Local Docker initially ran out of space; clearing unused build cache allowed
the build to finish. No volumes or application containers were removed.

Evidence: `.build/nov7-roster-deploy/`, publication under
`.build/nov7-roster-release/.build/`, successful promotion
`.build/h1-promotions/20261107-220737-ac898c583a204d7ca73a72aabbd29557/`.
Retain all Beta 6 readers, migrations, engines and old recipe pins on rollback.

## Beta 6.1 match replays deployed (2026-11-07 UTC)

User-authorized dev worker/default **20261107-r2**, policy revision **9**, is
active with API **live=226**, source `5e7830a8aa1d8547593cbd101eab3aa59e2cffad`.
All 193 API Python files match that commit; ZIP SHA-256:
`8634e7b9a33937aa5258b0d09304d71f6f412caaec7a9de75de2393652c88fd7`.
API CI run `42389644960` passed and published through the normal code updater.
Migration `20261107010000_h1film_match_replay.sql` is applied and verified on dev.

Image: `sha256:82d47ea4b80527133e71f8b805c28c88dcaaac192add3bd933e35858ae757592`.
Built from committed `ce2db8e` in `.build/beta61-release`. Registry:
`cf7d51228d3307b5b34533e1f36f0d475e7066c816f0e760d21711971cd3892a`.
Five profiles/seventeen exporters retain every prior pin. The new profile
`h1-performance-beta6-p9839-wasm-v1` pins `beta-6.1` / `86c52285` and defaults
to **14/4/6**. Beta 5 host **12/4/5** and separate client **13/2/5** remain.
See [BETA6.md](BETA6.md) for engine/contract hashes and the data layout.

New Beta 6 imports produce one revision-6 `H1MV0001` artifact containing host
and embedded client worlds, clock mappings, trust/coverage, diagnostics, inputs
and network observations. Host analytics remain authoritative. The API stores
typed `h1film.match_replay` evidence and serves `h1_match`; the frontend reads
the single file with bounded verified ranges. Frontend changes remain local
and uncommitted. Additional presentation of the new diagnostic tables is
separate from their complete export/storage.

- All **70** Beta 5 approvals were transferred through the audited API service
  in batches of 50/20, preserving source bindings, exact S3 versions/hashes and
  lineage. All old approvals are unchanged. Release `halo1_pc_pb2_beta6` was
  copied from Beta 5 and assigned at engine-settings revision **1**. Both map
  listing paths return the same 70 assets with their original map origins.
- The real Carousel film matches all **9,815 host / 9,816 client ticks** and
  **82 hashes per view** between native and WASM. Upstream diagnostic/PAD
  readers agree on **775,761 bytes across 26 entries**. Browser-codec full
  decoding, normal session loading, perspective switching and ghosts pass.
  Synthetic whole/thin two-part and standalone-host fixtures pass. Real
  multiplayer/early-late client and maximum-size coverage remains additional
  acceptance work; synthetic parts are copies of the solo client's recording.
- **69 Node / 97 local and packaged worker tests**, **1,936 API unit tests**,
  **27 focused API/database checks**, and **118 further PostgreSQL checks**
  pass. Six local unit skips are four optional private-settings cases and two
  unavailable native-extension cases; two database skips require optional
  private producer fixtures. CI built/tested the native extension. Release
  corpus checks independently exercise private producer callbacks.
- **22 packaged cases / 66 exact deployed-API host-mode callbacks**, plus the
  retained real Beta 5 client prepare/completion/source/world/timeline checks,
  failures and immutable receipt retries pass. All **19 retained host viewer
  artifacts remain byte-identical**, including initial/full/rebuild descriptors.
  Frontend asset/session tests (91), perspective/memory tests (57, overlapping
  the real-match cases), and the site build pass.
- Candidate `20261107-r1` was published/registered but never installed. Its
  promotion stopped at exact client-schema comparison: two snapshots retained
  the old shared recipe maximum of 5. r2 changes those bounds to 6 and fixes
  the snapshot helper; engines, registry and recipes are identical. Retain r1's
  immutable records for audit. Docker credential-store and stale build-cache
  failures were resolved locally; temporary push credentials were removed.
- The guarded promotion applied only the worker image/digest (**0/1/0**).
  The first live health check and every deployed engine/registry hash passed
  before policy activation. API health is 200, consumers remain enabled and
  queue/DLQ are empty. Limits, concurrency and queue configuration are unchanged.
- Read-only before/after checks preserve **84 conversions, 309 receipts,
  232 H1 attempts and all 220 old approvals**; total approvals are now **290**.
  No game upload, historical reparse, frontend release or prod action occurred.
- Full dev planning has no resource actions; the worker postplan is no-op.
  Applied a guarded refresh-only API state plan (**0/0/0**) to record version
  225 to 226 and its already-deployed computed metadata. The subsequent app-api
  plan is also no-op; no API configuration or alias was changed by this refresh.

Evidence: `.build/beta61-deploy/`, publication/corpus under
`.build/beta61-release/.build/`, and successful promotion
`.build/h1-promotions/20261107-164450-83a453c80a7d4be69760f1e67bc29a48/`.
Keep the forward migration, revision-6 readers, match requirement, new engine
and all previous recipes when rolling defaults back; never repin old attempts.

## Automatic film intake deployed (2026-11-02 UTC)

User-authorized dev worker/default **20261102-r1**, policy revision **8**, is
active with API **live=225** (`107ab7e8e094f2761517e6c7203523e93d158b71`).
All 192 deployed API Python files match that commit; ZIP SHA-256 is
`efc1394e21e73a18b89078dbe53edbb92583212d8f2e428b022018048de07d5e`.
The two previously applied automatic-intake/outbox migrations are verified.

Image: `sha256:a5cec5751c6fe2615fa82d35042ae9e02052734e98e3bf802ecfdedd0b8c701a`.
Built from committed `5daa3c4` in `.build/automatic-intake-release-source`.
The registry remains `41d36b40833ee7caf61104d1c73f58fa6ebf6eb59b89c60ceb2498fb7b057720`:
four profiles, sixteen exporters, Beta 5 host **12/4/5** and client **13/2/5**.
All manifest fields except release ID/image digest are unchanged.

Normal uploads detect host/client roles and retain unmatched clients. Events
match verified host/map/recorder-clock evidence in either upload order, including
different uploaders. Client completion and terminal redelivery flush committed
events before acknowledging the queue message. No periodic rule is used.

- 65 Node tests, 97 local/packaged worker tests and 27 focused API unit/database
  checks pass, including both orders, cross-uploader matching and lost delivery.
- Nineteen packaged host films/57 callbacks, intake evidence, failures and receipt
  serialization pass the exact deployed API. All nineteen host viewer artifacts
  remain byte-identical to `20261101-r1`.
- The supplied short client passes automatic normal-prefix intake, conversion
  (5,134 frames/43 hashes), immutable receipt retry and a post-commit outbox
  failure followed by terminal redelivery. API verification checks original
  source/world/timeline bytes and rejects changed intake evidence.
- The first promotion stopped before worker installation because the offline
  verifier lacked the API's new intake cursor. Verifier-only commit `d174bdb`
  supplies the archived observation and checks mismatch rejection; the complete
  guarded promotion then passed with the same immutable image.
- Paused the consumer, applied only two HMAC routes (2/0/0), then promoted the
  image/digest (0/1/0). First live health and registry/image checks passed before
  activation; a mapping-only apply (0/1/0) restored the consumer. Signed routes
  reach the application and unsigned requests return 401. Limits, concurrency
  and queue settings remain unchanged.
- A trusted empty reconcile flushed the legacy inventory. All 19 hosts now have
  observations, all 38 reconciliation events completed and all 19 inspection
  events were delivered. Queue/DLQ are empty and no worker failure was logged
  during rollout. No host simulation was repeated.
- Read-only checks preserve **76 conversions, 301 receipts, 232 H1 attempts and
  220 map approvals**. The full dev postplan is no-op. No new game upload,
  historical reparse, frontend deployment or prod action was submitted; live
  browser acceptance remains with the user's frontend work.

Evidence: `.build/automatic-intake-deploy/`, publication
`.build/automatic-intake-release-source/.build/h1-contracts/20261102-r1-65a59c202a4e4532805e9f08ddc66f1e/`,
and promotion `.build/h1-promotions/20261102-121937-ca521554b39947e7bbedf853be5351fd/`.
Retain the forward-only migrations, outbox/status triggers and compatible
API/worker event readers on rollback. A recipe-policy rollback does not authorize
reinstalling a worker that cannot consume the new queue messages.

## Beta 5 client views deployed (2026-11-01 UTC)

User-authorized dev worker/default **20261101-r1**, policy revision **7**, is
active with API **live=224** (`bdb287c`). All 189 Python source files in the
deployed native/Linux API ZIP match that commit; ZIP SHA-256 is
`058d39e229d0caa9fd10996ceecd5b6c126ffc0acfce231d4ad58fcac6bfc12d`.
The API-owned migration `20261031010000_h1film_client_views.sql` was applied by
the API work and independently confirmed present during this rollout. Retain it
and compatible readers on rollback.

Worker image:
`sha256:b859afee3d49a525bb8821ac27da84458292c2f39f86efa9363e9b699e4fee3b`.
Built from committed `30cd49c` in `.build/client-view-release-source`; stack
selection is `e9c78f2`. Registry SHA-256:
`41d36b40833ee7caf61104d1c73f58fa6ebf6eb59b89c60ceb2498fb7b057720`.
Four profiles and all old exporters remain, with one additional exporter (16
exporter entries total). Beta 5 host defaults remain **12/4/5**. The separate
client recipe is **13/2/5**, requiring `halospawns.h1ClientView.v1`; client
sources never enter host statistics finalization. See `CLIENT_VIEWS.md` and
`../../../halospawns-api/docs/h1film-client-views.md` in the sibling API repository.

Validation and rollout:

- 65 Node tests, 90 local/packaged worker tests, the build-orchestration checks,
  and all 10 uploads-ingest Terraform tests pass. The seven focused packaged
  client tests also cover a different recording-machine host with the same match.
- Nineteen packaged host films/57 initial/full/viewer callbacks pass the exact
  deployed API, including failure and receipt checks. All eighteen retained
  films produce byte-identical host viewer artifacts compared with `20261031-r2`.
- The supplied short pair passes separate role-aware preparation, strict client
  simulation and complete API source/world/timeline byte checks (5,134 frames,
  43 hashes). Lost completion delivery reuses immutable artifacts; terminal
  redelivery performs no simulation. Cross-generation substitutions fail.
- The long client passes the release container (328,585 frames, 2,739 hashes).
  Both clients already match native/WASM exports across 333,719 frames. The long
  host's existing native/WASM desync remains rejected; no verified pair is
  claimed for it. Real multi-machine/browser acceptance remains frontend work;
  independent-source association and clock binding have synthetic coverage.
- Applied uploads-ingest notification plus narrow timeline CDN grant (0/2/0),
  app-api's four dedicated HMAC routes plus source IAM (4/1/0), and worker source
  IAM (0/1/0), then the guarded image/digest-only promotion (0/1/0). Shared
  queues, limits, concurrency, host defaults and all 220 map approvals remain.
- First live worker health and exact registry/image verification passed before
  activation, fenced to API 224 and policy revision 6. Live HMAC context lookup
  returns the expected missing-attempt 404; unsigned access returns 401. IAM
  permits exact client source versions while denying worker source writes/deletes.
- One immutable timeline canary passes CloudFront versionId, 206/range, full
  SHA-256 and CORS from `http://127.0.0.1:5173`; source/map/completion JSON reads
  remain 403. The first probe used unconfigured `localhost` and correctly lacked
  CORS; the configured origin passes. No distribution invalidation was needed.
- Before/after read-only snapshots preserve all **76 conversions, 301 receipts,
  232 H1 attempts and 220 map approvals**, plus operational limits/concurrency.
  The full dev postplan, including map-processing, is no-op with no output drift.
  No game association, historical retry/reparse, frontend deployment or prod
  mutation was submitted. Live browser/attachment acceptance is not claimed.

Evidence: `.build/client-view-deploy/`, private publication artifacts under
`.build/client-view-release-source/.build/h1-contracts/20261101-r1-bc74090085bc4b82a1ab8ff5e99a9469/`,
and `.build/h1-promotions/20261101-132232-dbd501d8501e40b2a1b934a10fc2b4f8/`.
The publication's private archive includes the short client fixture and immutable
world/timeline bytes for exact API checks; it has no CDN read grant.

## PB2 recorder labels deployed (2026-10-31 UTC)

User-authorized dev worker/default **20261031-r2**, policy revision **6**, is
active with API **live=223**, source `a3d1cdb`. The API was published through
[normal CI](https://github.com/Mintograde/halospawns-api/actions/runs/41204178525).
All 185 Python source files in its deployed ZIP match that commit exactly;
ZIP SHA-256: `b56d237d3bc0227bee72f8ab2155d9f928be14646e825945eed35147fc5f556d`.

Worker image digest:
`sha256:82e2941c1af14636dcc244144ed15e36f6015dbb1e90330900e9f6e5a3d96cfc`.
It was built from committed `24e8f10` in `.build/h1-build-label-source`, with
the stack selection committed as `c2fe5fc`. Registry SHA-256:
`eb326a18e12d5e6fd8be5b06cfd0df6f21cc2f416dd242840a2c13f41a7c5ecb`.

`halospawns.h1RecordedBuild.v1` opts Beta 4/5 into clean source-commit suffix
matching. Display text can vary while format/protocol/rate and the registered
commit still match. Original film labels are preserved; canonical engine
identities, four profiles, fifteen exporter entries, recipes and map approvals
remain unchanged. Beta 5 remains 12/4/5. Unknown commits and modified-source
suffixes remain unsupported. See `COMPATIBILITY.md` and `BETA5.md`.

Validation:

- Both supplied October 31 Windows Dread films match native/WASM full exports
  across 109,134 ticks and all 910 recorded hashes, without editing either film.
- 54 Node tests, 83 local/packaged worker tests, 1,881 API unit tests (four
  optional skips), API Ruff and CI pass. Focused isolated PostgreSQL checks
  preserve original labels and reject rewritten retry identities; 104 cases
  passed before the schema fix, then both affected canonical/alternate-label
  persistence cases passed after it (two optional cases skipped).
- Eighteen release-image films cover all retained engine families, previous
  missing-size/roster-recovery cases and both new recordings. All 54 initial,
  full-reparse and viewer-rebuild callbacks pass the exact deployed API ZIP
  and Linux dependencies, plus admission, failure and receipt checks.
- The guarded saved plan applied only `aws_lambda_function.h1_film[0]`: the
  image and producer digest, **0 added / 1 changed / 0 destroyed**. First live
  health and exact registry/image verification passed; activation was fenced
  to API 223 and prior policy revision 5.
- The focused worker postplan is no-op. Before/after read-only snapshots match
  all 74 conversion pins/jobs, 299 receipts, 232 H1 attempts and 220 map approvals
  (70 Beta 5), plus API/worker limits, concurrency and event-source settings.
- Full dev has no resource actions; only the existing unapplied API version-
  output refresh from 213 to 223 remains. AWS dev account/session checks passed.

Commands (publication from the isolated source checkout; promotion/plans from root):

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261031-r2 -EngineRoot <beta5-engine-store> -PreviousRegistry <r1-registry> -CorpusPath <eighteen-film-corpus>
.\scripts\plan.ps1 dev map-processing
atmos workflow promote-dev --file h1-film
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Evidence: `.build/h1-build-label-release/`,
`.build/h1-build-label-source/.build/h1-contracts/20261031-r2-ea52c9f76ab048509286b61d85fd62e2/`,
and `.build/h1-promotions/20261031-131635-fab06a5164124708bc8cd2a89071c7f7/`.
No migration, live retry/reparse, frontend change or prod action was submitted.
Policy rollback must retain the recorded-build readers/rules and all old pins.

## Beta 5 missing-size and roster recovery deployed (2026-10-31 UTC)

The user authorized promoting the Jaywalk experiment and missing-map-size
support. Dev worker/default **20261031-r1**, policy revision **5**, selects
Beta 5 **12/4/5**. API **live=222**, source `4ef8cc1`, was published through
[normal CI](https://github.com/Mintograde/halospawns-api/actions/runs/41164828034).
Its deployed ZIP matches all 184 Python source files and SHA256
`772c9b0883bdb76774156cf998d0b4deda992c6298a97b41368448f6e51a7d14`.

Worker image digest:
`sha256:d76587729e918ec13d71a63e59f1b290e764bf6958f941c5378c772268d79d13`.
It was built from committed `7501b2d` in the isolated
`.build/h1-roster-release` checkout. Four profiles/fifteen exporter entries and
all older recipes remain. Beta 4 stays 10/4/5; retained families stay 5/4/4.
The new WASM hash is recorded in `BETA5.md` and the immutable release manifest.

Zero recorded size now requires the reviewed Beta 5 evidence contract and one
eligible profile/scenario map approval with exact measured size/hash/version.
Exporter 12 reconstructs only initial rosters proved by the film's all-remote
FFA mask and consistent damage-owner handles/teams. Prepare and completion
freeze `halospawns.h1InitialRosterRecovery.v1`; names absent from the recording
remain unknown. All simulation integrity checks remain mandatory.

Validation:

- 52 Node and 80 local/packaged worker tests, plus build orchestration checks.
- 1,840 API unit tests and 110 focused isolated PostgreSQL tests; six/two
  optional tests skipped respectively. API Ruff and CI build/test/lint pass.
- Sixteen packaged films pass initial/full/viewer callbacks, failure handling
  and receipt retries. All 48 success callbacks also pass the exact deployed
  API ZIP using its Linux dependencies.
- Jaywalk's native/WASM full exports match byte-for-byte for all 64,233 ticks.
  All 536 world hashes and 264,979 network applications verify with zero seed
  mismatches or refusals. Original film/map bytes remain unchanged. Ten
  participants are accepted; slots 8/9 have explicitly unknown names.
- The other eleven Beta 5 films retain identical viewer bytes, native analytics
  and final counters compared with the preceding exporter-11 acceptance run.
- The reviewed saved plan applied only `aws_lambda_function.h1_film[0]`:
  image and producer digest, 0 added / 1 changed / 0 destroyed. First live
  health and exact release/registry verification pass. Default activation is
  fenced to API 222 and prior policy revision 4.
- The focused worker postplan is no-op. Full dev has no resource actions;
  only the existing unapplied API version-output refresh 213 to 222 remains.
  Read-only before/after checks preserve 59 conversions, 284 receipts, 232
  H1 attempts, all 220 approvals (including 70 Beta 5), and worker/API limits,
  concurrency and queue settings.

Commands, run from the isolated checkout for publication and repo root for promotion:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261031-r1 -EngineRoot <beta5-engine-store> -PreviousRegistry <r4-registry> -CorpusPath <sixteen-film-corpus>
.\scripts\plan.ps1 dev map-processing
atmos workflow promote-dev --file h1-film
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Evidence: `.build/h1-roster/`,
`.build/h1-roster-release/.build/h1-contracts/20261031-r1-51d73a42117d4c5b89975a33befbdd61/`,
and `.build/h1-promotions/20261031-034023-0a0383d9e2ee4be0b0e5a768d8964a9e/`.
No migration, live retry/reparse, frontend release or prod action was submitted.
Policy rollback must retain the new worker/API readers and immutable old pins.

## Diagnostic companion downloads enabled (2026-10-30 UTC)

The user-reviewed uploads-ingest change is applied in dev. The saved plan
updated only `module.uploads_bucket.aws_s3_bucket_policy.this` (0 added, 1
changed, 0 destroyed), allowing generation-bound `h1-client-diagnostics.v1.*.h1diag`
files through the existing distribution `E3EQNW63YKDA8U` read grant. The worker,
API and frontend required no deployment; object versions and contents are unchanged.

Both real companions changed from 403 to valid 32-byte 206 responses with
`H1DG0001`, correct Content-Range and CORS for `http://127.0.0.1:5173`. Full
downloads pass `https://dev.halospawns.com` CORS and match SHA-256 hashes at
2,748,426 and 1,647,398 bytes. The sibling `.hsrv` remains readable; the existing
completion manifest, original `.h1film` and original `.map` remain 403. Live
policy equals the reviewed plan, CloudFront configuration/ETag is unchanged,
and all S3 public-access blocks remain enabled. Nine Terraform tests pass and
the focused postplan is no-op. The full dev postplan has no resource actions,
only the existing unapplied API version-output refresh 213 to 221. No
invalidation, reparse or prod action.

Evidence: `.build/h1-diagnostics-cdn-20261030/` (saved plan, apply, policy review,
before/after HTTP checks and postplans). See `ASSET_DELIVERY.md` and completed
handoff `20261030-api-infra-h1-diagnostics-cdn-access`.

## PB2 Beta 5 catalogue classification deployed (2026-10-29 UTC)

API **live=220** (`7bba3c1`) now classifies H1 games by the verified engine's
assigned game release, independently of the map's original release. Worker and
default **20261029-r4**, policy revision **4**, remain unchanged. API CI:
[40970963827](https://github.com/Mintograde/halospawns-api/actions/runs/40970963827).
All 183 deployed Python source files match the committed source; deployed ZIP
SHA-256 is `4f17d33a381cc7cbe1c60b54ca621c153f251f58e3027086d258c854f481b730`.

The user authorized creating the dev release from PB2 Beta 4 and correcting
existing verified Beta 5 games. The audited release service created
`halo1_pc_pb2_beta5`, display name `Halo Performance Build 2.0 Beta 5`, short name
`PB2 Beta 5`, ID `e45586ef-99cc-47e5-ae8a-21879e0ab4bc`. It retains the original
game/platform/cache fields and reviewed `absent` ui.map policy, with new names,
description and copy provenance. It does not invent a map upload or discovery
fingerprint. Creation audit: `1339817c-8e1e-4cbc-9c6f-ab801fa113e1`.

Applied API-owned additive migration `20261029010000_h1film_game_releases.sql`,
then assigned `h1-performance-beta5-p9818-wasm-v1` to the release through the
audited engine service at settings revision 2. New initial conversions freeze
the played release and settings revision in API-only immutable columns. Existing
conversion identities, worker jobs and completion contracts remain unchanged.
Legacy null pins retain map-based classification; explicit admin overrides take
priority during retries and full reparses. Contract and rollback guidance:
`../halospawns-api/docs/h1film-game-releases.md` (relative to the repository root).

Both release-map listing and map collection queries return the same **70**
approved maps for Beta 5. Map IDs, raw/GLB assets, origin Beta 4 release and all
Beta 4/Beta 5 approvals are unchanged. Membership is derived from currently
eligible approvals for assigned engines, so stale/retired approvals cannot
silently grant compatibility. No duplicate map records or release tags are needed.

Two existing games were corrected through the audited game-release override
service after checking their immutable Beta 5 conversion engine:

- `2c30be17-93af-402a-90f3-9b15137f63b0`, audit
  `d005f155-0565-4068-b063-607b9c3ca68d`.
- `a38181f5-e000-46f3-81b8-4729b02ffbe0`, audit
  `52442e76-7903-44c6-8758-5ce544fb232a`.

Live database queries confirm `PB2 Beta 5` in both game-list runtime summaries.
Before/after checks prove old jobs, identities, receipts, reprocess attempts,
map approvals, the Beta 4 catalogue release and all other game fields unchanged.
No replay conversion or artifact rewrite was submitted.

Validation: 1,778 unit tests, 124 database integration tests and 17 frontend
context tests pass; Ruff and CI pass. The exact deployed API ZIP accepts all
21 archived initial/full/viewer callbacks across seven films/four profiles,
including failure and receipt checks. Public health is 200; worker digest and
r4/revision-4 policy are unchanged. Focused app-api and full dev plans have no
resource actions, only the unapplied API version-output refresh 213 to 220;
existing `asset_delivery_mode` warnings remain. Evidence: `.build/beta5-release/`, including
`verified.json`, `classification-{before,after,audits}.json`, and
`deployed-callbacks/`. Frontend tests remain local and uncommitted; its existing
runtime-summary rendering already handles Beta 5. No frontend or prod deployment.

## Beta 5 client diagnostics deployed (2026-10-29 UTC)

Worker/default **20261029-r4** is active in dev at policy revision **4**, with
API **live=219**. Image digest:
`sha256:9cd2a88623b9e9dfe98f6da4298c74603de4045b25796cd438a366b3da817f0b`
(435,198,725 compressed bytes). It was built from committed `b8d975b` in the
isolated `.build/h1-diagnostics-release` checkout. Beta 5 now selects exporter
**11 / analytics 4 / viewer 5**; all four profiles, fourteen exporter entries,
prior recipes and all 70 transferred map approvals remain available.

Exporter 11 preserves LDG1 v5 / LDC1 v11 diagnostic sections in the versioned,
indexed `halospawns.h1ClientDiagnostics.v1` companion. Shot/verdict identities,
client target poses, aim/seen/net/correction samples, trigger pulls, screen
events, input arrival and predicted endpoints retain their original clocks and
row indices. The companion is immutable and tied to the viewer generation;
the API validates its source/map/engine/hash/version bindings and returns its
delivery URL with the selected replay asset. World replay bytes and combat
statistics are unchanged. See `CLIENT_DIAGNOSTICS.md` for the complete contract.
The browser reader and frontend handoff are local and uncommitted; overlay UI
and separate `_client.h1film` predicted-world playback remain future work.

Validation:

- All three supplied Beta 5 films preserve every diagnostic section byte and
  match 1,018,808 independent upstream field comparisons, plus decoded poses,
  aim directions, round links and verdict geometry. All 623 shots pair exactly.
  Companions are 105,415 / 2,748,426 / 1,647,398 bytes. Their packaged hashes
  match the independently verified files; viewer hashes match release r2.
- All 48 Node and 78 local/packaged worker tests pass. Seven packaged films
  cover every profile; all 21 initial/full/viewer callbacks, failures and
  receipt serialization/retries pass against the exact deployed API 219 ZIP.
- API unit tests: 1,775 pass, six skipped. Normal CI: 1,777 pass, 214 skipped,
  four Rust tests and lint pass. The frontend's three focused reader tests and
  standalone build pass (existing large-chunk warning).
- Focused/full preplans allow only the H1 image/digest update. Apply is
  0 added / 1 changed / 0 destroyed. Live engine/registry hashes and health pass.
  Memory 3,008 MiB, timeout 900 seconds, ephemeral storage 8,192 MiB, concurrency
  5 and enabled batch-one queue mapping are retained; queue/DLQ counts are zero.
- Final desired/effective default check agrees on r4/revision 4. Focused
  postplan is no-op; full dev postplan has no resource actions, only the
  unapplied API version-output refresh from 213 to 219. Existing undeclared
  `asset_delivery_mode` warnings are unchanged.

The first activation found a separate API activation allowlist still rejecting
the new contract. It left policy revision 3/r2 unchanged while the compatible
r4 worker was installed. API commits `c96ed90` / `738f473` fix that gate and add
actual activation/rollback/unknown-contract regression tests, following reader
commit `0ec700c`. The retry verifies API 219 and activates revision 4 without a
second resource update. API CI:
[40965036417](https://github.com/Mintograde/halospawns-api/actions/runs/40965036417).
Exact deployed ZIP SHA-256:
`5bdb304e4ae56212e926db62b4ecd194b997a45a76d563b3995b368c6b7578c9`.

Release r3 was published but never installed or promoted; r4 includes the final
unknown-identity and clock-index reader fixes. Immutable tags were not reused.
No database migration, historical reparse, live upload, Weld recovery, frontend
deployment or prod action was performed. Policy rollback may select r2 while
retaining the r4 worker and API 219 companion/activation readers for pinned jobs.

Evidence:

- Promotion: `.build/h1-promotions/20261029-222415-77bea7d7d50b4186a67aa9a741f0e4d1/`.
- Initial apply: `.build/h1-promotions/20261029-221452-c7c4e07cdb4c4be3b713432f26c82ab1/`.
- Packaged corpus: `.build/h1-diagnostics-release/.build/h1-contracts/20261029-r4-abe6aa28f2c643728c14bf9de43e8857/`.
- Callback archive SHA-256: `c5482e429cf57781bd4458b302bbc69e9f224d697b7081cb7f4c1b4560144e48`.
- Reference decoding, plans, policy and operational checks: `.build/beta5/diagnostics-*`.

```powershell
# From the isolated committed checkout, using absolute private input paths:
.\scripts\publish-h1-film.ps1 -Tag 20261029-r4 -EngineRoot <beta5-engine-store> -PreviousRegistry <r2-registry> -CorpusPath <seven-film-corpus>
# Root stack pins image_tag and default_release to 20261029-r4.
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
atmos workflow promote-dev --file h1-film
.\scripts\promote-h1-film.ps1 dev -CheckOnly
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

## Beta 5 deployed (2026-10-29 UTC)

Worker **20261029-r2** is installed and promoted in dev at policy revision
**3**, with compatible API **live=217**. Immutable image digest:
`sha256:d5744b3a9ccaa34e6f3123f9f06288c858d3b593b463b21e6d307fc980517342`
(425,167,035 compressed bytes). Both `image_tag` and `default_release` select
this release. The new `beta5` port/profile uses exporter 10 / analytics 4 /
viewer 5 and pins upstream `beta-5` / `fbbfae27d6be7e47613acce37da95ed754dccb42`.
All four profiles, thirteen exporter entries and prior recipes are retained.
See `BETA5.md` for exact binary pins, source-layout changes and tested scope:
protocol 9818 / `Linux server` authoritative recordings; other recorder labels
and client-view films remain unsupported.

The user explicitly authorized all Beta 4 approvals to carry forward. All
**70** eligible approvals were copied with the API-owned audited transfer
service from the matching API source, under the existing sole admin approver.
The bounded previews had zero blockers. Transfers preserved every raw S3
version/hash/size, map/release/scenario identity, GLB hash and exporter evidence;
each destination has source-binding and transfer lineage. All original Beta 4
rows were compared afterward and remain unchanged. Operations:
`baa4fd58-d760-4237-8a4b-2cbcd8f04ff7` (50) and
`34c21a84-6875-42e7-93f6-7c3887d3f81a` (20). The new display name is
`H1 Performance Beta 5`. Preview, frozen requests, results and verification are
retained under `.build/beta5/map-*.json`; no raw SQL mutations were used.

API commit `e916ba48b849ee1f3e16a655d9cebef0abab74dd` extends only the reviewed
timestamp/network-host evidence reader. It passed normal
[build/publish CI](https://github.com/Mintograde/halospawns-api/actions/runs/40956754525)
and deployed as 217. The actual deployed ZIP SHA-256 is
`35759d484103d8954393256762ff25a1cd54bab6fd771a6939009a3c6feeefc7`.
The promotion verified that ZIP's hash and Linux dependencies and fenced API
217 through activation. Engine/default registration remains manifest-owned;
no migration, API hash-table update or frontend pin change was needed.

Validation and rollout:

- Final reproducible WASM exports match native bytes for all three supplied
  Beta 5 Dread films: 115,604 ticks, 964 recorded hashes, zero seed/hash
  mismatches. The longer film has eight distinct participants and late joins.
- All 41 Node and 76 local/packaged worker tests pass. API source passes 1,766
  unit tests (six skipped) and full lint. Container health and rejection pass.
- Seven packaged films cover Beta 3, retained arena, Beta 4 and Beta 5. All
  initial/full/viewer callbacks and receipt retries pass. All 21 success
  callbacks plus failure/receipt checks pass against the actual deployed API.
  All three Beta 5 products retain settings and real `neutral` host evidence.
- Focused/full preplans contain only the H1 image/digest resource update.
  The guarded apply is **0 added / 1 changed / 0 destroyed**. Live worker health,
  all retained hashes, release/registry provenance and API `/health` pass.
- Final desired/effective default is `20261029-r2`, revision 3. Memory 3,008
  MiB, timeout 900 seconds, ephemeral storage 8,192 MiB, concurrency 5 and the
  enabled batch-one SQS mapping are unchanged. Queue and DLQ counts are zero.
- Focused postplan is no-op. Full dev postplan has no resource actions, only
  the unapplied API version-output refresh 213 to 217. Existing undeclared
  `asset_delivery_mode` warnings are unchanged.

Exact release commands:

```powershell
.\lambda\h1_film\tools\build-engine.ps1 -Source .build/beta5/source -BuildDirectory .build/beta5/wasm-final -Port beta5 -Combat -NetworkReplayFixes -DamageAttribution -FiniteWorldObjects
.\scripts\publish-h1-film.ps1 -Tag 20261029-r2 -EngineRoot .build/beta5/engines -PreviousRegistry .build/beta5/previous-registry.json -CorpusPath .build/beta5/corpus.json
# Set map-processing.h1_film.image_tag and default_release to 20261029-r2.
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
atmos workflow promote-dev --file h1-film
.\scripts\promote-h1-film.ps1 dev -CheckOnly
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Promotion evidence:
`.build/h1-promotions/20261029-212535-0744496dc30542b6b3c70fc807c36a79/`.
Packaged corpus:
`.build/h1-contracts/20261029-r2-251bcb5d9e53406883fb67e24fb980e4/`.
Published callback archive SHA-256:
`c88581d5ce1dc75017e01a55d0013301e4d19c13b0822caa3c6e0be140ab167f`.
Build/parity, approval transfer, plans and operational evidence: `.build/beta5/`.

No live upload/reparse, Weld recovery, historical backfill, queue mutation,
frontend deployment or prod action was submitted. Existing attempts retain
their pins. Keep Beta 5 readers and all engines when rolling back the default;
the previous worker/default release remains available.

## Host-style extension deployed (2026-10-29 UTC)

The user authorized publication and dev promotion while the compatible API was
deploying. Worker **20261029-r1** is installed and is the effective default at
policy revision **2**, verified against API **live=215**. Immutable image digest:
`sha256:ccd005c4bfddc978db259b54adb6758a3b89dad82926ae6f5020bc82ada49a25`
(405,091,675 compressed bytes). The release date is UTC; local publication was
the evening of October 28.

This release adds `network_host: halospawns.h1NetworkHost.v2` for evidence-based
`on_off` / `neutral` / unknown classification. All three profiles, twelve
exporters, existing map approvals and processing recipes remain unchanged:
Beta 4 uses 10 / 4 / 5; Beta 3 and retained arena use 5 / 4 / 4. New initial/full
attempts resolve the new release; old attempts and receipts keep their pins.
See `BETA4.md` and completed handoff `20261027-infra-api-h1film-host-style`.

The image was built from committed source
`005d008c8a919eee88c69e0955889c54221e74b4` in the isolated checkout
`.build/h1-release-source-20261029-r1/`. This excludes the user's pending
uncommitted Xbox local-host edit to `lambda/replay_parser/handler.py`, which
the H1 Dockerfile otherwise copies as a shared dependency. The original
working-tree edit and its tests remain untouched.

The user's API release from commit
`bfa39fcd9c4ebef10888be7948164aa152ceca3c` reached alias 215 through normal CI.
The downloaded ZIP SHA-256
`3cbd73db679a425cbad48311f24d70e3f7aacb7047b6675d3ad46b65f4adf9e1`
matches AWS. Its reader and release-requirement compatibility were verified
before publication; the promotion then tested against the actual deployed ZIP
and its Linux dependencies, fencing that same API version through activation.

Validation:

- All 32 Node tests and 74 packaged Python worker tests pass. Read-only/non-root
  container health and job rejection pass.
- Four packaged real films cover Beta 3 Prisoner, retained arena Dread, Beta 4
  Weld and local bot Dread. All initial/full/viewer callbacks and immutable
  receipt retries pass. Weld verifies 88,043 ticks and all 734 recorded hashes.
- All twelve success callbacks, terminal failure callbacks and receipt
  serialization pass against deployed API 215 without manual registry injection.
  Neutral classification retains synthetic coverage; a real dedicated-server
  film remains a private-corpus follow-up.
- Focused and full dev preplans have only the H1 image/digest resource update;
  the full plan also has the state-only API version-output refresh 213 to 215.
  Renderer version 287 to 288 is external refresh drift, not a resource action.
- The guarded saved-plan apply is **0 added / 1 changed / 0 destroyed**.
  Live worker health, every retained engine hash, registry digest and producer
  image pass. The API `/health` check passes. Memory 3,008 MiB, timeout 900
  seconds, concurrency 5 and enabled batch-one queue mapping are unchanged.
  Queue visible/in-flight/delayed counts and DLQ depth were zero after promotion.
- Final `-CheckOnly` confirms desired/effective `20261029-r1`, revision 2.
  The focused postplan is no-op. The full dev postplan has no resource actions,
  only the unapplied API version-output refresh 213 to 215. Existing undeclared
  `asset_delivery_mode` warnings remain unchanged.

Exact release commands (the isolated checkout contains the committed scripts):

```powershell
git worktree add --detach .build/h1-release-source-20261029-r1 005d008c8a919eee88c69e0955889c54221e74b4
Push-Location .build/h1-release-source-20261029-r1
.\scripts\publish-h1-film.ps1 -Tag 20261029-r1 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry L:/bens_stuff/projects/halospawns-infra/.build/h1-releases/20261027-r1-publication/registry.json -CorpusPath L:/bens_stuff/projects/halospawns-infra/.build/h1-film-corpus.json
Pop-Location
# Set map-processing.h1_film.image_tag and default_release to 20261029-r1.
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
atmos workflow promote-dev --file h1-film
.\scripts\promote-h1-film.ps1 dev -CheckOnly
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Promotion evidence:
`.build/h1-promotions/20261029-001918-98062403d9a84b5fa6d8ccbe27017c0e/`.
Release logs, pre/postplans and operational snapshots:
`.build/h1-host-style-release-20261029-r1/`. Packaged corpus evidence:
`.build/h1-release-source-20261029-r1/.build/h1-contracts/20261029-r1-40efd38bbaac4871a9638c3feb31b22d/`.
Published callback archive SHA-256:
`3dd1102b59ba87a146695d290bc55274666b503604a6f71edda0eb74d7365e60`.

No live upload/reparse, Weld recovery, historical backfill, queue mutation,
migration, frontend deployment or prod action was submitted. Historical games
need separately requested full reparses. Keep the release-aware readers and
all retained recipes on rollback. The previous 20261027 release is retained.

## Immutable release defaults deployed (2026-10-27 UTC)

Dev worker **20261027-r1** is installed at immutable ECR digest
`sha256:49ae52a3cb361b673aaac02c2871409808a21f91cfc5f47591050cdf03f0ae16`
(405,087,024 compressed bytes). API **live=213** has release resolution enabled.
The effective default is **20261027-r1**, policy revision **1**. Beta 4 uses
exporter 10 / analytics 4 / viewer 5; Beta 3 and retained arena use 5 / 4 / 4.
All three profiles, twelve exporters, maps, old jobs and receipts are retained.
New completions include the requested release and actual producer image.

Read [RELEASES.md](RELEASES.md) for the normal publish/promote workflow. Once a
compatible image is installed, changing `h1_film.default_release` and running
`atmos workflow promote-dev --file h1-film` promotes new initial/full attempts.
Compatible exporter/profile additions come from the immutable manifest, without
API hash/default commits or frontend pin updates. New contract/adapter behavior
still requires compatible readers. Retries and viewer-only rebuilds retain pins;
policy rollback does not route old attempts to historical shared runtimes.

API-owned migration `20261026010000_h1film_releases.sql` was dry-run checked and
applied to linked dev. It adds the immutable release catalogue, singleton policy
and append-only activation audit with RLS and no browser grants. API commits
`0a456adb5646c2eeed554c0a6fb73b5c02fb9291` and
`d12255bfab06a2425e3643bc7aa85210f4f221c1` passed normal CI:
[initial release](https://github.com/Mintograde/halospawns-api/actions/runs/40446489044),
[scoped-preview policy](https://github.com/Mintograde/halospawns-api/actions/runs/40447554791).
API configuration bootstrap published 210, CI published 211/212, and final
release enablement published identical code as 213. Its downloaded ZIP SHA-256
`7ba1b41da942f6e4be9a376cfdd00c59c5c46a2ebcad5cbc1c5b915bfd92cf21`
matches AWS's code hash. No CI workflow or GitHub environment variable changed.

Validation:

- Four packaged real films cover every profile: Beta 3 Prisoner, retained arena
  Dread, Beta 4 Weld and bot Dread. Initial/full/viewer callbacks and immutable
  receipt retries pass. All twelve success callbacks, every terminal failure
  reason for initial/manual attempts, and receipt serialization pass against the
  exact deployed API 213 ZIP and Linux dependencies without manual hash injection.
- 74 packaged Python worker tests, 31 Node tests, read-only/non-root container
  checks and live worker registry/engine health pass. The cold-health child
  timeout is now 60 seconds; the deployed health checks passed.
- Latest API CI: 1,735 passed / 187 skipped, Rust checks/tests and Ruff pass.
  Opt-in database/private-product tests are not enabled in CI. Separately, 17
  relevant PostgreSQL tests passed locally, including concurrent promotion,
  immutable registration, fresh initial/full resolution, stale previews, rollback
  and existing batch/job retry pins. A synthetic future exporter 11 is accepted
  as manifest data without another API registration constant.
- Frontend: all 756 site tests, `pnpm build:site` and `pnpm build` pass. Tests cover
  dynamic targets, stale policy rejection and scoped preview/journal fencing.
  Existing bundle-size warnings remain. Frontend is uncommitted and undeployed
  for the user's local testing against dev.
- Publication checkpoint recovery, image-derived manifest equality and guarded
  artifact ordering passed with AWS writes stubbed; completed-publication resume
  was also verified against S3 without a rebuild or overwrite.

Only `app-api` and `map-processing` were changed. API bootstrap:
**2 added / 3 changed / 1 destroyed** (the destruction is replacement of the
configuration-invocation marker, not a service). Final flag enablement:
**1 added / 3 changed / 1 destroyed**, again the marker. Worker saved plan:
**0 added / 1 changed / 0 destroyed**, only its image and digest environment
value. The workflow rejected an initial verifier assertion before any deployment;
the checker was corrected to use wire aliases during serialization. All later
checks passed. A repeated promotion was a worker no-op and kept policy revision 1.
The focused API and worker postplans are no-op. The final full dev postplan
reports no changes for all six enabled aggregate components, including no
pending API version-output refresh. Existing undeclared `asset_delivery_mode`
warnings remain unchanged.

The API role gained only `lambda:GetFunction` on `halospawns-h1-film-dev`.
Release commands use direct IAM Lambda invocation; no HTTP control route or
new credential exists. API processing/uploads/release flags are true, limit 16;
worker memory 3,008 MiB, timeout 900 seconds, reserved concurrency 5 and batch-one
event source remain unchanged/enabled. Queue visible/in-flight counts and DLQ
depth were zero at the final read. API `/health` passes. No AWS/session blocker.
No upload, live reparse, Weld recovery, queue mutation, frontend deployment or
prod action was submitted. Infra/frontend changes remain uncommitted.

Exact commands from the infra root (API commands use its sibling directory):

```powershell
# API migration and CI
Push-Location ../halospawns-api
.\scripts\apply-migrations.ps1 -DryRun
.\scripts\apply-migrations.ps1
# The two commits above were pushed to main through normal build-and-publish CI.
Pop-Location

# Immutable image plus private real-film corpus
.\scripts\publish-h1-film.ps1 -Tag 20261027-r1 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry L:/tmp/halospawns-h1film-hosts-20261025/release-r3/previous-registry.json
.\scripts\publish-h1-film.ps1 -Tag 20261027-r1 -ResumePublication

# API bootstrap: release flag initially false
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/app-api' plan -no-color '-var-file=dev-app-api.terraform.tfvars.json' '-out=L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-bootstrap.planfile'
terraform '-chdir=components/terraform/app-api' show -json 'L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-bootstrap.planfile'
terraform '-chdir=components/terraform/app-api' apply -no-color 'L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-bootstrap.planfile'

# Worker install and policy activation, after CI compatibility checks
atmos workflow promote-dev --file h1-film
# Workflow internally runs scripts/plan.ps1 dev map-processing and reviews/applies
# .build/h1-promotions/20261027-035807-5e497bddf27e443d95d609c49756b0f9/worker.planfile

# Final release flag true
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/app-api' plan -no-color '-var-file=dev-app-api.terraform.tfvars.json' '-out=L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-enable.planfile'
terraform '-chdir=components/terraform/app-api' show -json 'L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-enable.planfile'
terraform '-chdir=components/terraform/app-api' apply -no-color 'L:/bens_stuff/projects/halospawns-infra/.build/h1-release-api-enable.planfile'

# API 213 callback/health/policy checks, idempotency and postplans
atmos workflow promote-dev --file h1-film
.\scripts\promote-h1-film.ps1 dev -CheckOnly
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev
```

Final promotion evidence:
`.build/h1-promotions/20261027-040844-b62960d760774dc7aa50187999643a35/`.
Archive SHA-256: `ce778f2711db7eb18654c3193e8f25872a2e4bf4cb951769c45dbf2fa7edc03b`.
Plans, applies, publication logs and validation output are under `.build/h1-release*`.
Changed files are the two components' `h1-film.tf`, `stacks/dev.yaml`, the H1
workflow and publish/test/verify/promote scripts, worker Docker/intake/health,
registry/schema snapshots, verification tools/tests and these runbooks. API
changes are in the two commits above; frontend changes cover shared request
builders and admin reparse controls/tests/journals.

## Network Host Metadata Deployed (2026-10-25 UTC)

User-authorized dev worker **20261025-r3** is active at immutable ECR digest
`sha256:fb3070bf0342ea8e00d29b1ca80edf3123844bbaeb3ad875c8bede76ef0a93fc`
(404,940,352 compressed bytes). Tested and published image ID:
`sha256:5b7b709edc96cf571acbf485bfadc7289ea4c21a8490504f8d6a02e8ba1cc4ea`.
Initial/full-reparse callbacks carry validated Beta 4 network-host evidence;
API derives the existing Host metadata/fact and the existing frontend badge.
Viewer-only rebuilds and immutable receipt retries do not update host metadata.
All three profiles, twelve exporters, encoder and existing job/default pins
remain unchanged: worker intake is 10/4/5, API omissions remain 9.

The user authorized deployment while API CI was running. CI run `40222631057`
for user commit `28c84d3e7d648de55131b70fd0e41c271fa0f265` completed before
activation, promoting **API live=208**. Downloaded ZIP SHA-256
`0395276b8db345098370a0cff42400d4e3af4c2b08f67a86b4534d65ba3fbbfe`
matches AWS's code hash. Packaged `schemas/h1films.py`,
`services/h1film_ingest.py` and `h1film_contract.py` match tested source after
line-ending normalization. All eighteen actual release-image callbacks pass
the deployed ZIP and its Linux dependencies without registry injection. Both
H1 flags remain true, participant limit 16 and API health passes.

Six network-isolated packaged films pass initial/viewer/full callbacks and
immutable receipt retries: both supplied Weld copies, October 24 Dread,
October 22 network Dread, bot Dread and Birdhouse. Both Weld copies identify
only `Bot 1`; the bot film identifies no network host. Viewer/spatial hashes,
participants, game data, native combat and settings match prior accepted
products exactly; only optional host proof and runtime telemetry differ.
All 73 worker tests pass locally and packaged; all 30 Node tests and read-only,
non-root container health/job rejection pass. The earlier 451 focused API
tests (four optional corpus skips), 26 game-detail tests and Ruff also pass.

Commands run from the infra root (`$release` is the evidence directory):

```powershell
$release = 'L:/tmp/halospawns-h1film-hosts-20261025/release-r3'
.\scripts\publish-h1-film.ps1 -Tag 20261025-r3 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry "$release/previous-registry.json" -BuildOnly
& "$release/verify-release.ps1"
& "$release/activation/verify-deployed-api.ps1"
.\scripts\publish-h1-film.ps1 -Tag 20261025-r3 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry "$release/previous-registry.json"
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan -no-color '-var-file=dev-map-processing.terraform.tfvars.json' "-out=$release/activation/reviewed.planfile"
terraform '-chdir=components/terraform/map-processing' show -json "$release/activation/reviewed.planfile"
terraform '-chdir=components/terraform/map-processing' apply -no-color "$release/activation/reviewed.planfile"
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused/full/saved preplans and apply change only the H1 image:
**0 added / 1 changed / 0 destroyed**. Saved JSON review permits only
`image_uri` and computed `last_modified`; applied plan SHA-256:
`8e6b8cc3eb1684b60b209791f329c86b61d4e351d4421b32c8205114a92c66ea`.
The update completes in 30 seconds. Preplans observe external renderer version
286 to 287 without any renderer action. Focused postplan is no-op; full dev has
no resource actions, only the unapplied API version-output refresh 194 to 208.
Existing undeclared `asset_delivery_mode` warnings remain unchanged. No
aggregate or app-api apply was performed.

Live verification at 18:55 UTC confirms Active/Successful, every retained
engine hash and unchanged encoder, environment/IAM, x86_64, 3,008 MiB memory,
900-second timeout, 8,192 MiB temporary storage, concurrency 5 and enabled
batch-1 queue mapping. First cold health inventory hits its existing 20-second
child timeout; the second read-only health check passes. Profile
`halospawns-dev`, account `283279960672`, region `us-east-1`: no session blocker.
No job/retry/reparse, DB migration, map approval, direct API code/alias write,
frontend deployment or prod action occurred. Existing completed games need
separately authorized full reparses to gain Host tags. Retain the compatible
optional completion reader and all existing pins on rollback.

Feature files: `runtime/adapters/beta4-v2-120.mjs`, `recorded.py`, `cloud.py`,
`contracts/h1film-completion.v1.schema.json`, `tests/beta4.test.mjs`,
`tests/test_cloud.py`, `tools/verify-api-products.py`, `tools/verify-cloud.py`,
API host schema/normalizer/tests and the frontend game-detail regression test.
Activation changes: `stacks/dev.yaml`, this file, `BETA4.md`, `COMPATIBILITY.md`,
root `AGENTS.md`, `ATMOS_MIGRATION_PLAN.md`, both root handoffs and API status
docs. Components: ECR publication and `map-processing` image-only apply.
Evidence, plans, exact API artifact and checks: `$release/activation/` above.
Coordination `20261025-infra-api-h1film-network-host` is complete.

## Weld Fix Deployed (2026-10-25 UTC)

User authorized and completed dev deployment of additive Beta 4 exporter 10, retaining
analytics 4/viewer 5 and every existing engine and persisted pin. Image
`20261025-r2` is active at immutable manifest digest
`sha256:38504af28c13473949a81da05c6d693e6b22f8888bfe30691e1f86803fe44307`
(404,939,576 compressed bytes). The tested/published image ID is
`sha256:a8525998b0ee7c624d89ffbb1d9bb47a583208eab1de7efc9adfbdf5246ae641`.

Weld completes all 88,043 ticks and 734 recorded hashes, with verified 120/30 Hz
readback. Actual release-image checks cover Weld, October 24 Dread, October 22
network Dread, bot Dread and Birdhouse. All fifteen initial/viewer/full callbacks
pass both updated API source and the actual deployed API 207 ZIP with its
Linux dependencies. All 73 worker tests
pass locally and packaged; 28 Node and 149 focused API tests pass, as does Ruff.
The four earlier films retain viewer/spatial bytes, gameplay, settings and
combat data; differences are exporter provenance and runtime telemetry only.
Native Weld reference still has two isolated hash mismatches; WASM matches all
recorded hashes. See `BETA4.md` for the exact fix and limitation.

The registry and retention fixture add 10; new worker intake explicitly asks
for 10/4/5. API source registers the same hashes and allows explicit 10/4/5
reparses, with omission defaults left at 9. The user committed/pushed API
`afe7c5c0e2fc27794fd46f7e4c0d75344916b3a4` and explicitly authorized worker
activation while CI was running, accepting a brief single-user dev compatibility
gap. The reviewed image-only apply completed while API 206 was still live.
CI run `40216737366` then completed successfully and promoted API **live=207**.
Its downloaded ZIP SHA-256 is
`109786397b2d40b159a816fee66c9d042e71d2a26f898e54af844046628929a3`, matching AWS's
code hash. Both changed contract/schema modules match tested source after
line-ending normalization; all fifteen callbacks pass without registry injection.
Both H1 flags remain true, the API participant limit is 16, and HTTPS health
passes. Coordination `20261025-infra-api-h1film-finite-exporter10` is complete.

Commands run from the infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261025-r2 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry L:/tmp/halospawns-weld-270337d1/release-r2/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261025-r2 -EngineRoot L:/tmp/halospawns-weld-270337d1/release-r2/engines -PreviousRegistry L:/tmp/halospawns-weld-270337d1/release-r2/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan -no-color '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-weld-270337d1/release-r2/activation/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-weld-270337d1/release-r2/activation/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-weld-270337d1/release-r2/activation/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused/full/saved preplans and apply: **0 added / 1 changed / 0 destroyed**;
only the H1 `image_uri` and computed `last_modified` change. Preplans observe
the external renderer version refresh 285 to 286 without a renderer action.
Applied exactly the reviewed plan, SHA-256:
`43dfea3a7cbf794dd4d5c982ba806266fc343c07d51c919fdb1c67ba4369ceec`.
The image update completes in 20 seconds. Focused postplan is no-op; full dev
postplan has no resource actions, only the unapplied API version-output refresh
194 to 207 (preplan saw 206). No app-api or aggregate apply was performed.

Worker is Active/Successful; live health verifies all three profiles, twelve
exporters and unchanged encoder
`7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.
Cold health inventory reached its existing 20-second child timeout; the second
read-only invocation passed. Environment, IAM, x86_64, 3,008 MiB memory,
900-second timeout, 8,192 MiB temporary storage, concurrency 5 and the enabled
batch-1 queue mapping are unchanged. Final worker/API verification passes at
17:34 UTC. Profile `halospawns-dev`, account `283279960672`, region `us-east-1`:
no session blocker. No job/retry/reparse, migration, map approval, direct API
code/alias write, frontend deployment or prod action was performed.

The failed Weld upload still needs a separately authorized new explicit
10/4/5 processing attempt; the failed exporter-9 attempt remains pinned.
Retain exporter 10 and every older engine/registration on rollback. Evidence,
actual deployed API ZIP, plans, apply and live checks:
`L:/tmp/halospawns-weld-270337d1/release-r2/activation/`.

Changed files: `engines/beta3/export.c`, `engines/beta3/stream.h`,
`engines/beta4/wasm/CMakeLists.txt`, `tools/build-engine.ps1`,
`tests/build-engine.test.ps1`, `profiles/registry.json`, `cloud.py`,
`tests/test_cloud.py`, `tests/fixtures/retained-profiles.json`, `stacks/dev.yaml`
and rollout/status/handoff documents. API changes are `h1film_contract.py`,
`schemas/h1film_reparse.py`, `tests/unit/test_h1film_beta4.py` and `HANDOFFS.md`.
Components: ECR image publication and `map-processing` image-only apply.

## Damage Attribution Deployed, 2026-10-25 UTC

At the user's explicit authorization, published and activated **20261025-r1**
in dev. New Beta 4 intake selects **exporter 9 / analytics 4 / viewer 5**.
The worker resolves remote weapon damage from exact map tag references while
preserving actual damage, shot/hit counts, viewer bytes, settings and every
existing profile/exporter/retry pin. All 770 formerly unknown damage events in
the supplied October 24 Dread film gain attribution. Exact semantics, hashes
and native/WASM evidence are in `BETA4.md`.

Immutable ECR manifest digest:
`sha256:464fe1714bd2a28289d54ea230dc32e69d056190d88f62f65f8bfc69e46ba553`
(395,346,693 compressed bytes). Tested and published image ID:
`sha256:03a0ff965708aad3c6315d9e0a10446459dbc4e57fa8654eb771958eae680480`.
Publication preserved that exact tested image. The previous registry was
extracted from immutable `20261024-r2`; all three profiles, all ten previous
exporters and the encoder remain unchanged. Exporter 9 is additive and is now
protected by the retained-profile fixture. Existing jobs never repin.

The user allowed activation before API CI completed. CI actually finished
before the apply: **API live=204**, run `40148636713`, commit
`af99fdd11d772ed0d6e8b7c78f460df3efff2fd7`. Its downloaded ZIP SHA-256 is
`0b587eff6713c84c7b91fa509378d9253eb213c03eebdd081a5f881e5a34c6ec`, verified
against AWS's code hash. Four relevant contract/schema/normalizer modules match
tested source after line-ending normalization. All twelve release-image
callbacks pass the deployed ZIP's actual Linux dependencies without registry
injection. A preliminary snapshot of preceding API 203 correctly rejected 9;
that evidence is retained separately. Both H1 flags stay true and the limit
stays 16. No direct API code/alias write or migration was performed by infra.

Release validation:

- 23 focused intake tests, all 73 worker Python tests locally and packaged,
  28 Node tests, and read-only/non-root container health/job rejection pass.
- Four actual release-image films (supplied Dread, network Dread, bot Dread,
  Birdhouse) pass initial/viewer-rebuild/full-reparse and immutable receipt
  retries with network disabled, fake API/S3, two CPUs and 3,008 MiB.
- All twelve callbacks pass deployed API schemas, normalization, settings,
  graph and spatial builders. Entire callbacks match the accepted candidate
  except measured runtime durations/memory; viewer/occupancy hashes, damage,
  native analytics, settings, game and participant/team data are unchanged.
- The earlier four complete native/WASM comparisons cover 239,296 ticks and
  1,996 hashes per engine. All player-owned damage is attributed in these films.
  Partial network shot/damage coverage remains honest; no synthetic hits.

Commands run from the infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261025-r1 -EngineRoot L:/tmp/halospawns-h1-damage-20261024/engines -PreviousRegistry L:/tmp/halospawns-h1-damage-20261024/release-r1/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261025-r1 -EngineRoot L:/tmp/halospawns-h1-damage-20261024/engines -PreviousRegistry L:/tmp/halospawns-h1-damage-20261024/release-r1/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan -no-color '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-damage-20261024/release-r1/activation/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-h1-damage-20261024/release-r1/activation/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-damage-20261024/release-r1/activation/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused/full/saved preplans show only the H1 image resource update:
**0 added / 1 changed / 0 destroyed**. JSON review permits only `image_uri`
and computed `last_modified`. Saved plan SHA-256:
`dd034f2defa5952fa616dad8e2beb8552fe4d4e5d5b5f37dc63d5aec13272f4c`.
Applied exactly that saved plan. The full preplan also shows the unapplied
state-only API version-output refresh from 194 to 204; no API resource action
is needed. Existing undeclared `asset_delivery_mode` warnings are unchanged.
No aggregate or app-api apply was performed. Focused postplan is no-op; full dev
postplan has no resource actions, only that unapplied state-only API version
output refresh from 194 to 204.

Live worker health passes on its first read-only invocation at 01:05 UTC:
Active/Successful, all three profiles and eleven exporters match the registry,
and encoder `7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`
is unchanged. Environment, IAM, x86_64, 3,008 MiB, 900-second timeout, 8,192 MiB
temporary storage, concurrency 5 and enabled batch-1 SQS mapping are identical
to the prior release. API 204 and HTTPS health pass.

Components: ECR image publication and `map-processing` image-only apply.
Activation changes `cloud.py`, its intake/retained-job test, the retention
fixture, `stacks/dev.yaml` and release/status/handoff docs. Account
`283279960672`, profile `halospawns-dev`, region `us-east-1`: no session blocker.
No jobs, retries, backfill, hosted conversion canary, map approvals, database
migrations, frontend deployment or prod actions were submitted.

Existing games, including `6cac5969-a72b-4ea1-a1e9-0e792af350a6`, need separately
authorized **full reparses targeting 9/4/5**; deployment alone does not replace
their stored stats. API 204 supports explicit 9 but omitted API/admin and
inventory defaults still use 8; their promotion remains API-owned in
`20261025-infra-api-h1film-damage-exporter9`. Worker new intake explicitly asks
for 9. Retain 9 plus all older registrations, binaries and receipt readers on
rollback. Slot score carry-over and partial-accuracy UI remain separate.
Private evidence: `L:/tmp/halospawns-h1-damage-20261024/release-r1/`, with
downloaded API ZIP, plans/apply, product comparisons and live checks in
`activation/`.

## Recorded Settings Deployed, 2026-10-24

After the user confirmed API/migration deployment and authorized infra rollout,
verified **API live=202**, then published and applied **20261024-r2** in dev.
Initial/full reparses now emit `halospawns.h1FilmSettings.v1` with independent
adapter/catalogue revision 1 and a 217-key typed catalogue. Recorded rules,
timing, tuning and recorder-local preferences retain availability/provenance;
viewer-only work and existing immutable receipts remain unchanged. See
[SETTINGS.md](SETTINGS.md) for exact scope and configured-versus-observed semantics.

Immutable ECR manifest digest:
`sha256:bd25629c4549eb17ee57588f2f7eea4fc50463898afbcbf7d2b973fe42ee5d48`
(385,763,825 compressed bytes). Tested and published image ID:
`sha256:1e77e7d9f1004be1f5fefc53d26c124b9dfb99bb4eb14831e1cd1a93514a533f`.
Publication retained that exact tested image. The previous registry came from
the immutable r1 image; all three profiles, ten exporters, encoder and existing
analytics/viewer/default/retry pins are unchanged. No new WASM was built.

The user's API CI run `40113308788` released commit
`89881069d1022ba41b99310f4eb5944ecea560b8`. The actual deployed ZIP SHA-256 is
`3e6350e12f6c74b95df0e6fa903d7019525a851dd92d84bb7c6a6d7de7d885a0`, verified
against AWS's code hash. Five settings/ingest schema, service and repository
modules match tested source after line-ending normalization; the packaged
217-definition catalogue matches the producer exactly. Both H1 flags remain
true and the participant limit remains 16. API owns the already-applied,
forward-only `20261024010000_h1film_settings.sql` migration. Infra did not run it.

Release validation:

- 73 Python tests pass locally and against the actual packaged Linux runtime;
  28 Node tests and read-only/non-root container health/job rejection pass.
- Actual r2 image conversions cover Beta 4 network, Beta 4 bots, Beta 3 and
  h1arena with network disabled and API/S3 mocked. Initial/full/viewer products,
  full-reparse settings equality and three identical receipt deliveries pass.
- All twelve packaged callbacks pass the downloaded API ZIP's actual Linux
  dependencies, schemas, normalizer, graph/spatial builders and settings public
  projection. All twelve preparation callbacks also pass. Settings survive
  normalization unchanged; the public catalogue and producer agree exactly.
- Game/participant/team metadata, native analytics, settings and viewer hashes
  match preparation evidence for all four films. The earlier Beta 4 comparisons
  against r1 also retain stats and viewer bytes; settings are additive.

Commands run from the infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261024-r2 -EngineRoot L:/tmp/halospawns-h1-network-20261024/release-r1/engines -PreviousRegistry L:/tmp/halospawns-h1-settings-20261024/release-r2/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261024-r2 -EngineRoot L:/tmp/halospawns-h1-network-20261024/release-r1/engines -PreviousRegistry L:/tmp/halospawns-h1-settings-20261024/release-r2/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan -no-color '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-settings-20261024/release-r2/activation/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-h1-settings-20261024/release-r2/activation/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-settings-20261024/release-r2/activation/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused, full and saved preplans contain only the H1 image resource update:
**0 added / 1 changed / 0 destroyed**. JSON review permits only `image_uri`
and computed `last_modified`. Saved plan SHA-256:
`53247b886f6ee048114dca1560bd478a346709cacf56bf368a017e8423f565cc`.
Applied exactly that saved plan. Focused postplan is no-op. Full dev postplan
has no resource actions; only the unapplied state-only API version-output
refresh from 194 to 202 remains. Existing undeclared `asset_delivery_mode`
warnings are unchanged. No aggregate or app-api apply was performed.

Live worker is Active/Successful at the published digest. Cold health inventory
reached its existing 20-second child timeout; the second read-only invocation
verified every retained profile/exporter hash, provenance and encoder
`7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.
All operational configuration is unchanged: environment, IAM, x86_64, 3,008 MiB,
900-second timeout, 8,192 MiB temporary storage, concurrency 5 and enabled
batch-1 SQS mapping. API live=202 and HTTPS health remain verified. No limit
was altered to obtain a passing health result.

Components: ECR image publication and `map-processing` image-only apply.
Activation changes `stacks/dev.yaml` plus deployment/status/handoff docs;
implementation adds `settings.py`, schema/catalogue, fixture/tests and offline
tools, and extends `cloud.py` finalization/receipt validation. API-product
verification now checks settings preservation, public projection and catalogue.
Account `283279960672`, profile `halospawns-dev`, region `us-east-1`: no session
blocker. No jobs, retries, backfill, hosted film-conversion canary, approvals,
direct API writes, database migrations, frontend deployment or prod changes.

Existing completed games require separately authorized full reparses; deployment
and viewer rebuilds do not populate them. Frontend integration and filter
operators remain separate; API advertises `filtering_supported: false` while
typed indexes are ready. Keep compatible settings ingest, tables and immutable
receipt readers during rollback, along with every retained engine/exporter pin.
Private evidence: `L:/tmp/halospawns-h1-settings-20261024/release-r2/`, with
plans, apply, API ZIP acceptance and live checks in `activation/`.
Handoffs: `20261024-infra-api-h1film-settings` (completed) and
`20261024-infra-svelte-h1film-settings` (frontend-owned follow-up).

## Network Replay Fixes Deployed, 2026-10-24

After the user's compatible API release and explicit instruction to proceed,
verified **API live=201** and applied immutable dev worker **20261024-r1**.
The reviewed `map-processing` apply changed only the H1 image: **0 added /
1 changed / 0 destroyed**. The stack now pins r1. No direct API code or alias
write was performed; the user's normal CI/S3 updater owns that release.

ECR manifest digest:
`sha256:fb93fdba821906237ce819cb2966b2d5100090aafc67cbe9940b46e6f4576291`
(385,755,344 compressed bytes). Published image ID:
`sha256:ea1162f9840e7e88226996ee733379ecf6c925fc2910088ebf99ec1efedabdb4`.
It adds Beta 4 exporter 8 WASM
`97faa72b6116ad254ec3b87dbb203c0a482665c1eadec73b8516b89323785761`,
retaining glue, analytics 4, viewer 5, the profile and all earlier binaries.
The retention fixture now includes 8. Same-profile map approvals remain valid.
The unresolved slot-score carry-over is explicitly outside this release.

API CI run `40102723467` released commit
`90c0a252c70578ecdfffd2311253df90ae4e7151`. The actual Lambda ZIP SHA-256 is
`329837834b8a9022535628f34d5c589dbde49fdedb1996b0ac245567e0498725`, matching
AWS's code hash. Eight contract/schema/service modules match tested source
byte-for-byte. All 21 real-film initial/rebuild/reparse callbacks pass the
downloaded ZIP's actual Linux dependencies and API product builders in a
network-disabled container. API health, both H1 flags and limit 16 pass.

The release bundle was copied from the exact deployed r2 image, then staged
with the validated candidate. Previous-registry and all binary audits pass.
All five supplied films and both retained real Dread films pass packaged
conversion/rebuild/reparse/retries, all 21 callbacks pass API product builders,
and the existing viewer decodes 449,561 ticks and 21 cold chunks. Native/WASM
parity remains the ten-film/3,763-hash evidence in `BETA4.md`. Tests pass:
28 Node, 62 worker Python, 1,584 API unit and 29 isolated PostgreSQL cases;
API Ruff and read-only/non-root container health also pass.

The tested local image ID was
`sha256:b460ddcfe483ee0d08950594480a2aae37fc46c69b1ab96e6fff6acec99fbfad`.
A complete packaged application-file hash comparison confirms the published
image differs only in the appended exporter-8 retention fixture (generated
Python bytecode excluded); runtime, engine, encoder and dependency files are
unchanged. API source-only ZIP packaging passes, but that ZIP omits Linux
dependencies/native extensions and must not be published as a Lambda release.

Commands run from the infra root:

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
.\scripts\publish-h1-film.ps1 -Tag 20261024-r1 -EngineRoot L:/tmp/halospawns-h1-network-20261024/release-r1/engines -PreviousRegistry L:/tmp/halospawns-h1-network-20261024/release-r1/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261024-r1 -EngineRoot L:/tmp/halospawns-h1-network-20261024/release-r1/engines -PreviousRegistry L:/tmp/halospawns-h1-network-20261024/release-r1/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan -no-color '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-network-20261024/release-r1/activation/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-h1-network-20261024/release-r1/activation/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-network-20261024/release-r1/activation/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Preparation baseline plans had zero resource actions, with only the unapplied
API version-output refresh from 194 to 200. After the API release and r1 pin,
focused, aggregate and saved preplans contained exactly one resource action:
the H1 image update. JSON review confirms only `image_uri` and computed
`last_modified` change. Saved plan SHA-256:
`dc6a48a2a5a58c911b1ecd660ce52c285c51979a42ea3be9c2f751ca9f5fb509`.
Renderer version drift (269 to 278) was refresh-only, not a renderer update.
The focused postplan is no-op. The full dev postplan has no resource actions;
only the API's state-only version-output refresh from 194 to 201 remains
unapplied. Existing undeclared `asset_delivery_mode` warnings remain.

The live worker is Active/Successful at the published digest. The first cold
health inventory reached its existing 20-second subprocess limit; the second
read-only health request passes all three profiles, ten explicit exporters,
source provenance and encoder hash
`7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.
All operational configuration matches the pre-apply baseline: environment,
IAM role, x86_64 architecture, memory 3,008 MiB, timeout 900 s, temporary storage
8,192 MiB, concurrency 5 and the enabled batch-1 SQS mapping. API `live=201`
and HTTPS health remain verified after activation. No health timeout or worker
limit was changed to obtain a passing result.

Account `283279960672`, profile `halospawns-dev`, region `us-east-1`, has no
session blocker. No jobs/retries, map approvals, database migrations, frontend
or prod resources were changed. Live health is not a hosted film-conversion
canary. Existing films need separately authorized full reparses to receive
these simulation fixes; never repin an existing attempt or overwrite the tag.
Retain exporter 8 and API timestamp support during rollback once their
jobs/artifacts exist.
Private evidence: `L:/tmp/halospawns-h1-network-20261024/release-r1/`.
Activation evidence is in its `activation/` directory, including the deployed
API acceptance products, reviewed plan, apply, live verification and postplans.
Coordination: `20261024-infra-api-h1film-network-exporter8`.

Implementation files changed: `profiles/registry.json`, `cloud.py`,
`tests/fixtures/retained-profiles.json`, `tests/beta4.test.mjs`,
`tests/test_cloud.py`, `tests/test_registry.py`, compatibility/deployment/Beta 4
documentation and root handoff/status logs. API changes are the exact registry,
three profile-specific default selections, the explicit batch target schema,
unit/PostgreSQL tests and release/handoff documentation. Activation changes
`stacks/dev.yaml` plus the deployment/status/handoff documentation in both repos;
no Terraform module source changes. Components: ECR image publication and the
reviewed `map-processing` image-only apply. The image was not rebuilt from newer
upstream sources or rebuilt after publication.

## Recorded UTC Support Deployed, 2026-10-23

At the user's request after their API release, verified **API live=200**, then
published and applied dev worker **20261023-r2**. Beta 4 container `created_utc`
now flows through conversion, viewer manifests, completion evidence, observed
game dates and API recording-time provenance. See
[BETA4.md](BETA4.md#recorded-utc-support-deployed-2026-10-23) for semantics and
compatibility. Zero/older timestamps remain unknown; there is no filename,
filesystem or upload-time fallback. All binary/exporter/viewer pins are unchanged.

The downloaded API ZIP SHA-256 is
`318b8f9b56a7d4ddf99a2e25ec3a5a6456ca1b98c449624a5dbee914092e7804`.
Its completion schema, ingestion normalizer, H1 contract and analytics modules
match tested source byte-for-byte. The packaged worker's initial/rebuild/reparse
callbacks also pass the actual deployed API's Linux dependencies and pure
builders offline. HTTPS health passes; both H1 flags and limit 16 remain intact.
No direct API or alias write was performed.

Immutable ECR manifest digest:
`sha256:c1709ce2b3deee718afca2be5564beebf4133bdf372c5d1a62ab97855c5519a4`
(376,180,194 compressed bytes). Tested and published local image ID:
`sha256:78f78c578db61cf7c1ead3ca44d8954f51771ab4bd9f4f0fb669bd64076b8b8c`.
The engine bundle is unchanged from `L:/tmp/halospawns-h1-bots-20261023/engines`;
the previous registry snapshot and all release evidence are under
`L:/tmp/halospawns-h1-utc-20261023/release-r2/`.

Exact release commands from the infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261023-r2 `
  -EngineRoot L:/tmp/halospawns-h1-bots-20261023/engines `
  -PreviousRegistry L:/tmp/halospawns-h1-utc-20261023/release-r2/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261023-r2 `
  -EngineRoot L:/tmp/halospawns-h1-bots-20261023/engines `
  -PreviousRegistry L:/tmp/halospawns-h1-utc-20261023/release-r2/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan '-no-color' '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-utc-20261023/release-r2/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-h1-utc-20261023/release-r2/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-utc-20261023/release-r2/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused, aggregate and saved preplans contain one resource action: the H1 image
update in place. JSON review confirms only `image_uri` and computed
`last_modified` change; apply completes **0 added / 1 changed / 0 destroyed**.
Saved plan SHA-256:
`182311329b2e261ee63d38c071e6f28415870b10a728f61ef9ca96aa2ea3611d`.
Renderer version drift (267 to 269) is refresh-only, not a renderer update.
The aggregate preplan also observes the API's state-only version-output change
from 194 to 200; no API resource action or separate component apply is needed.
The focused postplan is no-op. The full dev postplan has no resource actions:
only that same unapplied API version-output refresh remains; all other
components are no-op. Existing undeclared `asset_delivery_mode` warnings
remain. Dev profile `halospawns-dev`, account `283279960672`,
`us-east-1`, has no session blocker.

The worker is Active/Successful at the published digest. The first live health
request verifies all three profiles, nine explicit exporters and the unchanged
encoder hash `7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.
Environment hash, IAM role, architecture, memory 3,008 MiB, timeout 900 s,
temporary storage 8,192 MiB, concurrency 5 and enabled batch-1 SQS mapping
match the pre-apply baseline. Existing intake gates and limits are unchanged.
This is live health verification, not a hosted timestamp conversion canary.

The actual release image (no worker/runtime source overrides) passes the real
eight-participant film's initial conversion, viewer rebuild, full reparse and
three identical retry callbacks with networking disabled. All 645 source hashes,
API products (681 spatial events), 77,354 browser-decoded ticks and three cold
chunks pass. UTC is `2026-10-22T23:19:56Z`; compressed replay chunks remain
byte-identical to r1. Read-only/non-root container gates and all 28 Node / 61
worker Python tests pass again. Offline timings are not Lambda throughput claims.

No upload/retry, backfill, map approval, database migration, frontend deployment
or prod action was performed. The only infrastructure configuration change is
`stacks/dev.yaml` in `map-processing`. Do not overwrite `20261023-r2`; retain
exporter 7 / viewer 5 and API timestamp parsing during rollback.
Existing completed films need separately requested full reparses to populate
game dates; saved callbacks and old attempt pins remain immutable. API rollback
must keep the optional timestamp contract once its completions exist.

Validation commands, from their respective repositories:

- Infra: `node --test lambda/h1_film/tests/*.test.mjs` (28 passed) and
  `.venv/Scripts/python.exe -m unittest discover -s lambda/h1_film/tests -p 'test_*.py'`
  (61 passed).
- API: `.venv/Scripts/python.exe -m pytest tests/unit -q` (1,578 passed).
  With `HALOSPAWNS_TEST_POSTGRES=1`, the H1 PostgreSQL suite filtered by
  `-k 'recorded_utc or reprocess_fences_pin_and_viewer_projection'` passed the
  22 existing reparse cases; after correcting new test fixtures, the focused
  `-k 'recorded_utc or beta4-utc' --tb=short` run passed all three new cases.
  Ruff on the four modified API modules and the two modified/new test files
  passes; the worker completion JSON schema equals the generated API schema.
- API: `scripts/build-lambda.ps1 -SkipDependencyInstall -OutputPath L:/tmp/halospawns-h1-utc-20261023/api-source-only.zip`
  passes. This source-only ZIP is not a publishable Linux/native release.
- Viewer workspace: `node node_modules/vitest/vitest.mjs run src/tests/analyticsAvailability.test.js`
  (nine passed). Direct installed Vitest avoids the local pnpm invocation's
  attempted production dependency refresh; dependencies were not changed.
- The network-disabled local worker harness, real API product validation and
  full browser decode are recorded in `L:/tmp/halospawns-h1-utc-20261023/`.
  Browser validation additionally proves identical compressed replay chunks
  against the prior artifact. No frontend application code or build changed.

Release evidence in `release-r2/`: `image-build.log`, `publish.log`,
`published-image.json`, `cloud/`, `cloud.log`, `api-products.json`, `viewer.json`,
test logs, `api-live-200-verification.json`, `map-plan.log`, `full-plan.log`,
`reviewed-plan.log`, `reviewed-plan-summary.json`, `reviewed.planfile`,
`apply.log`, `post-map-plan.log`, `post-full-plan.log`, `worker-before.json`,
`worker-deployed-verification.json` and `worker-health-verified.json`.

## Bot Replay Support Deployed, 2026-10-23 UTC

The user released the API and explicitly authorized image publication and the
dev worker apply. Dev now runs **20261023-r1** with API **live=195**. New Beta 4
uploads and omitted admin full-reparse requests automatically select exporter
7 / analytics 4 / viewer 5. Existing approvals for unchanged maps under the
same simulation profile remain valid; no new engine approval is required.
No upload/retry, map approval, migration, frontend deployment or prod action
was performed. Failed upload `3ac851bd-1281-4539-95d3-f6f947b6fb3b` is untouched.

Published immutable ECR manifest digest:
`sha256:a2c440a86ac32287818de0904c58c15489b1afc80bcebadb284ddcd415fa2b14`
(376,179,569 compressed bytes). Published local image ID:
`sha256:478d9a08e2a6477bcddb90f923834b6f1d54f864721826046e6fe6838bc52bb8`.
The release adds exporter 7 to the append-only retention fixture; runtime,
engine and encoder bytes remain those validated in the local candidate.

The original tested local candidate image ID was
`sha256:95e0aae768736b51fd5bd25e11350b81322b872a20c7227d71eb7a53cef2c44f`.
This is a local image ID, not an ECR manifest digest. The retained private
engine bundle is `L:/tmp/halospawns-h1-bots-20261023/engines`; its prior-release
registry is alongside it as `previous-registry.json`. The image contains
exporter 7 with WASM SHA-256
`14d516e3f8c48968f43800c115dbc995d8c03a722f4901e1ddd23fc9fb136f95`,
unchanged Beta 4 glue and all prior binary pins. Exact parity and packaged
validation results are in [BETA4.md](BETA4.md#bot-replay-support-2026-10-23-utc).

The downloaded API `live=195` ZIP has SHA-256
`8e7d23689913a39d94423aff232383dde7d91d4704d19e535e90fe5a8b4f6a97`.
Its contract, intake, admin defaults, batch inventory and batch schema modules
match the tested source byte-for-byte. HTTPS health passes; both H1 flags
remain true and the participant limit stays 16. The API was released through
the user's normal pipeline; this rollout made no direct API or alias write.

Exact release commands from the infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag 20261023-r1 `
  -EngineRoot L:/tmp/halospawns-h1-bots-20261023/engines `
  -PreviousRegistry L:/tmp/halospawns-h1-bots-20261023/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan '-no-color' '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-bots-20261023/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' show -json L:/tmp/halospawns-h1-bots-20261023/reviewed.planfile
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-bots-20261023/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Focused, aggregate and saved plans contain one resource action: the H1 image
URI update in place, plus its tag/digest outputs. The JSON review checks that
only `image_uri` and computed `last_modified` change. Apply completes with
**0 added / 1 changed / 0 destroyed**. Existing renderer version drift is
refresh-only, not a renderer update. The aggregate plan also observes API
output `app_lambda_function_version` advancing from 194 to 195; no API
resource action is needed and its state-only output refresh was not applied.

The focused postplan is no-op. The full dev postplan has no resource actions:
all components are no-op except that same API version-output refresh. No
additional component apply is needed for bot support.

The worker is Active/Successful at the exact published digest. Its first live
health request passes all three profile hashes, all nine explicit exporter
hashes and the tested encoder hash
`7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.
Memory 3,008 MiB, timeout 900 s, temporary storage 8,192 MiB, concurrency 5,
enabled batch-1 SQS mapping, intake mode and limits 512 MiB / 432,000 ticks /
16 participants are unchanged. This is health verification, not a hosted bot
conversion or Lambda throughput measurement. Retention/container checks and
all 27 Node tests pass for the release.

Do not overwrite `20261023-r1`. Rollback must retain exporter 7 and viewer 5
once their jobs/artifacts exist; existing attempts must never be repinned.

Commands run locally:

```powershell
.\lambda\h1_film\tools\build-engine.ps1 -Port beta4 -Combat `
  -Source L:/tmp/halospawns-beta4-e78e4daa/src `
  -BuildDirectory L:/tmp/halospawns-h1-bots-20261023/wasm-r1
node lambda/h1_film/tools/verify-native-parity.mjs `
  --native L:/tmp/halospawns-h1-16-players-20261022/native/engine/Release/h1-film-export.exe `
  --engine L:/tmp/halospawns-h1-bots-20261023/wasm-r1/h1-film.js `
  --assets 'L:/bens_stuff/xbox mod/Games/H1PB Beta 4' `
  --output L:/tmp/halospawns-h1-bots-20261023/parity-r1 `
  'L:/bens_stuff/xbox mod/Games/H1PB Beta 4/films/2026-10-22 19-19-56 dread.h1film' `
  L:/tmp/halospawns-h1-bots-20261023/fixtures/one-bot-ffa/input.h1film `
  L:/tmp/halospawns-h1-bots-20261023/fixtures/eleven-bots-ffa/input.h1film `
  L:/tmp/halospawns-h1-bots-20261023/fixtures/eight-bots-teams/input.h1film `
  'L:/bens_stuff/xbox mod/Games/H1PB Beta 4/films/2026-10-22 18-15-33 dread.h1film'
.\scripts\publish-h1-film.ps1 -Tag 20261023-r1 `
  -EngineRoot L:/tmp/halospawns-h1-bots-20261023/engines `
  -PreviousRegistry L:/tmp/halospawns-h1-bots-20261023/previous-registry.json -BuildOnly
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Before publication, the initial focused/aggregate plans stopped at
`data.aws_ecr_image.h1_film` because the candidate tag was absent; the other
five components were no-op at that time. Publication resolved that blocker.
Existing undeclared `asset_delivery_mode` warnings remain. Dev profile
`halospawns-dev` in account `283279960672`, `us-east-1`, has no session blocker.

Evidence/logs live under `L:/tmp/halospawns-h1-bots-20261023/`: `parity-r1/`,
`cloud-r1/`, `cloud-network/`, `api-products.json`, `viewer.json`, test logs,
`image-build-r1.log`, initial `map-plan.log` and `full-plan.log`, `publish.log`,
`published-*-plan.log`, `reviewed-plan.log`, `reviewed-plan-summary.json`,
`reviewed.planfile`, `apply.log`, `post-*-plan.log`,
`worker-deployed-verification.json`, `worker-health-verified.json` and
`api-live-195-verification.json`. The release container's
read-only/non-root health check passes. The sibling API's IDE module is not
attached, so API validation uses its documented Python 3.12 `.venv`.
The API source-only packaging check also passes (`scripts/build-lambda.ps1
-SkipDependencyInstall -OutputPath L:/tmp/halospawns-h1-bots-20261023/api-source-only.zip`).
That ZIP omits dependencies/native extensions and is not a deployment artifact;
use the normal API release pipeline. Both repositories pass whitespace checks
and focused Ruff checks.

Changed implementation files are the Beta 4 `wasm/bot-replay.c`,
`wasm/headless-extra.c`, `wasm/CMakeLists.txt`, the Beta 4 reader,
`runtime/convert.mjs`, `profiles/registry.json`, `cloud.py` and their tests;
the only infrastructure configuration change is `stacks/dev.yaml` in
`map-processing`. API changes are `h1film_contract.py`,
`schemas/h1film_reparse.py`, `services/h1films.py`,
`services/admin_replay_reprocess.py`, `services/h1film_reparse.py` and unit/
PostgreSQL tests. Compatibility/deployment documentation and both repositories'
handoffs/roadmaps record the completed dev releases. Exporter 7 is now also
required by `tests/fixtures/retained-profiles.json`.

## API Sixteen-Player Limit Enabled 2026-10-22

At the user's request after their API release, verified dev API `live=193`
and `$LATEST` have identical code SHA-256, downloaded the deployed ZIP and
verified its digest, and compared the relevant configuration, H1 profile,
participant/native/combat/ingest/target modules plus all revision-5 contracts
and the registry against the tested checkout. ZIP SHA-256:
`59c6ef2bae2f1af36ca6155afa1af8ca3da2a7a71877253353a0ae5400fded68`.

Applied only the reviewed `app-api` plan: **1 added / 3 changed / 1 destroyed**.
The replacement is the configuration-promotion invocation record, not an API
Lambda or data store. Changes are `H1FILM_MAX_PLAYERS` 4 to 16, its contract
data, the updater's expected configuration hash and the normal guarded alias
promotion. The API is now **live=194**, Active/Successful, with the exact same
code hash, limit 16 and both existing H1 flags still true. HTTPS `GET /health`
returns 200/ok. Worker `20261022-r2` and its limit 16 are unchanged.

Saved plan SHA-256:
`b0398fe5ad7342f956b3a3bf632e5531459d3e44ed03ab19716664e6df168e76`.
Configuration hash:
`79b4ab455fc440b28f382f5eaf2778d436cf736dd98d115be790b1ed5ad57c50`.
The full preplan contains only the same app-api actions; all other components
are no-op. Focused and full dev postplans are no-op (all six dev components).
Existing undeclared
`asset_delivery_mode` warnings are unrelated. No AWS/profile/session blocker
(`halospawns-dev`, `283279960672`, `us-east-1`).

Frontend is deliberately **not deployed**: the user will test it locally
against dev before releasing it. This does not require another coordinated
backend release. Profile-specific map review and actual upload/playback
acceptance remain separate; this apply does not approve maps, retry the failed
upload, submit jobs, change the worker, migrate a database or touch prod.

Exact commands from the infra root:

```powershell
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/app-api' plan '-no-color' '-var-file=dev-app-api.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-16-players-20261022/api-limit-release/reviewed.planfile'
terraform '-chdir=components/terraform/app-api' apply -no-color L:/tmp/halospawns-h1-16-players-20261022/api-limit-release/reviewed.planfile
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev
```

Evidence/logs: `L:/tmp/halospawns-h1-16-players-20261022/api-limit-release/`.
No Terraform/application source changes were needed in this follow-up; the
previously prepared `stacks/dev.yaml` and app-api contract were applied.
Documentation updated: this file, H1 README/BETA4, root AGENTS/HANDOFFS/migration
log, and API HANDOFFS/ROADMAP/pose-contract release status. The earlier sections
record historical prerequisites; this section supersedes their pending API step.

## Beta 4 / Sixteen Participants Deployed 2026-10-22

The user authorized the dev worker release independently of their API release.
`halospawns-h1-film-dev` now pins **20261022-r2**, Active/Successful, with
`H1_MAX_PLAYERS=16`. ECR digest:
`sha256:ba537f69bc040ead2f16e6ce80f4a6757780f16801e75f7cd9fb377a5d1c45aa`.
Tested/published image ID:
`sha256:58b3755e4da84677b16621f4c87438ace788777c13690f9a5d11db49e71c8b2f`.
Packaged encoder SHA-256:
`7335dd63d12605c944e618c844b4688aa148a5292e03b904cf152b57182bc21e`.

The full bundle adds Beta 4 exporter 6 / analytics 4 / viewer 5, remote-player
replay, stable distinct identities through physical slot reuse, sixteen-player
analytics/pose support and append-only viewer contracts. All three profiles,
eight explicit exporters and old pins are retained. The retention audit uses
the actual previous deployed registry; its new Beta 4 entries were appended
to the repository retention floor after release. Exact limits and simulation
evidence are in [BETA4.md](BETA4.md).

The supplied Dread film passes all 195 recorded hashes and full native/WASM
byte parity. Final read-only/non-root/network-disabled packaged initial,
viewer-rebuild, full-reparse and pinned-retry checks pass. Actual frontend
decoding retains eight distinct participants/seven concurrent players, all
23,345 ticks and three cold chunks. Sixteen-player synthetic/DB boundaries
pass; this is not a sixteen-concurrent or maximum-size performance claim.
Worker tests: 57 Python, 26 Node, 94 encoder/one ignored and seven pose-codec.
API: 1,501 unit and seven isolated PostgreSQL tests; Ruff and source-only ZIP
packaging pass (that ZIP is not publishable). Viewer: 1,574 tests; standalone
and site builds pass with existing bundle-size warnings. Retained Beta 3 and
prerelease films preserve all 42 chunk descriptors/hashes, native analytics
and final counters.

### Applied Scope and Remaining Release Steps

Only `map-processing` was applied: **0 added / 1 changed / 0 destroyed**,
changing the H1 image digest and `H1_MAX_PLAYERS` from 4 to 16. The reviewed
saved plan SHA-256 is
`41c7a5f35528f04f70bf588278a82cf8a36b9647f75101c07ce79e59ff485eed`.
Memory 3,008 MiB, timeout 900 seconds, reserved concurrency 5 and the enabled
batch-one films SQS mapping remain unchanged. ECR received one immutable
image; no queue message, upload retry, map approval or prod action occurred.
Processing queue and DLQ both have zero visible/in-flight messages afterward.

The initial Lambda health-only invocation hit its existing 20-second child
timeout during cold startup; a repeat succeeds with all three profiles/eight
exporters and the exact encoder hash. No film was submitted to probe health.
Focused postplan is no-op. Full dev plans leave only the intentional `app-api`
configuration pending: **1 add / 3 updates / 1 destroy**, for configuration-
promotion invocation replacement, contract data, API player-limit env and
code-updater expected hash. Other components have no resource changes.
The pre-existing map-renderer version drift (264 to 266) is refresh-only, not
a planned deployment. Existing undeclared `asset_delivery_mode` warnings remain.
No AWS/profile/session blocker: `halospawns-dev`, `283279960672`, `us-east-1`.

**Do not apply `app-api` before the user releases compatible API code.**
Observed live API remains version **192**, `H1FILM_MAX_PLAYERS=4`; its old
configuration validator rejects 16. API changes and frontend revision-5
support are ready in their sibling checkouts but neither was deployed here.
After the user's API release, review/apply `app-api` to activate 16; release
the frontend, review Dread specifically for the Beta 4 profile, then authorize
recovery/hosted acceptance separately. No approval inheritance is implied.
Upload `d695cd7c-4a17-42b6-8e65-27e9d5b016a9` was not retried.

Exact infra commands from the repository root (private evidence/logs under
`L:/tmp/halospawns-h1-16-players-20261022/`):

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev app-api
.\scripts\publish-h1-film.ps1 -Tag 20261022-r2 -EngineRoot L:/tmp/halospawns-h1-16-players-20261022/engines -PreviousRegistry L:/tmp/halospawns-h1-16-players-20261022/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag 20261022-r2 -EngineRoot L:/tmp/halospawns-h1-16-players-20261022/engines -PreviousRegistry L:/tmp/halospawns-h1-16-players-20261022/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' plan '-no-color' '-var-file=dev-map-processing.terraform.tfvars.json' '-out=L:/tmp/halospawns-h1-16-players-20261022/reviewed.planfile'
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-16-players-20261022/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Before the release pin, focused worker plan was 0/1/0 (limit only); API plan
was 1/3/1 and remains unapplied. Release worker plan was 0/1/0 (image and
limit). The first saved-plan command had unquoted PowerShell option values
and exited with an argument error before planning; the quoted command above
succeeded and its parsed plan was checked for exactly the two intended changes.
Terraform formatting and all three repositories' whitespace checks pass.

Infra files changed: `stacks/dev.yaml`,
`components/terraform/map-processing/h1-film.tf`,
`components/terraform/app-api/h1-film.tf`,
`scripts/verify-h1-film-foundation.ps1`; H1 engine/adapters/registry, encoder,
pose codec, Python validator/analytics/cloud code, contract snapshots and tests;
shared replay-parser viewer contracts/validation/finalization; H1 docs and root
AGENTS/HANDOFFS/migration log. API changes include profile/target registration,
limits/DTOs/ingest/reparse, contract copies and tests/docs. Svelte changes include
contract copies, pose/range/cold-chunk decoding, tests and handoff/audit docs.

## Authorized nine-job recovery, 2026-10-22

The user authorized recovery of exactly the nine original failed attempts, not
new upgrades for the ten never-submitted films. Before writes, verified dev
account `283279960672`, region `us-east-1`, actual API `live=192` ZIP SHA-256
and combat-validator source, worker digest `c0cb36ef4792ddf8e29d6748b4422783ec45e35e0e13a9f768f2bc3320cf1abb`,
enabled batch-one mapping, empty processing queue and nine DLQ messages.

At 12:29:25-27 UTC, bounded `ReceiveMessage` calls held exactly nine messages.
Validated each original SQS message ID against DB dispatch evidence, full job
schema, attempt/replay/upload/game/generation IDs, unchanged conversion identity,
5/4/4 pins and current epoch 0 / sequence 3. DB connections were read-only.
Targeted `SendMessage` calls copied the original bodies and attributes unchanged
to `films-processing-queue`, with SDK send retries disabled. Each matching MD5
acknowledgement preceded `DeleteMessage` of its DLQ copy. Nine sends and nine
deletions were confirmed. No queue-wide redrive, new attempt, direct DB repair,
repinning, visibility-policy change, deployment, Terraform or prod action.

All nine original attempts succeeded and activated; verification at 12:32:24 UTC
matched selected viewer and statistics generations, exact registered pins,
request fences and native/scoreboard/graph/occupancy logical product hashes:

| Original attempt | Replay |
| --- | --- |
| `13ec7436-30e1-4ded-abab-cac77b60bfd5` | `b4280542-0088-4f5c-a912-08a0ffb6d6bd` |
| `1e9ac5e5-ffb4-4786-8d72-df748bbef731` | `68127d50-959b-4b11-b3ff-9db32d99420e` |
| `20dcde23-ec6a-41d1-8c9e-65a33e44f62d` | `bb3c3963-5064-4c31-9415-1144d47f7cd1` |
| `31d39b8f-a63c-4092-ae2e-18121f6f213f` | `94df2008-1118-43eb-a83a-47b9d962ab40` |
| `84d018fb-f665-48cd-bf62-292844818558` | `7042222a-99e0-4db7-99e4-e84d1d0bd44b` |
| `c19758ff-7376-4b2b-ae33-8bc5422f1972` | `733a6352-ec10-469c-9346-3a95db5318b2` |
| `cbe0678c-95f4-4ece-bb88-8ba76fabf21f` | `e3d22c65-33aa-4733-8b04-b27579352eee` |
| `e24d3b6b-33e8-445f-bd90-fac118cc4c4e` | `84e16ec5-a556-43b7-b840-6fa906b0d02a` |
| `e2c47e71-b3c0-4b80-9193-9def479bae20` | `6bbc40b5-b1e2-4023-892d-0200cee6af64` |

Inventory has 22 current exporter-5 selections: 21 provenance-verified upgrades
plus the historical canary without a generation receipt. Zero active DB attempts
remain; the ten exporter-2 films were not submitted. Frontend recovery fixes are
local in the Svelte repo, with 544 passing site tests and successful builds;
release still belongs to the frontend workflow.

### Outstanding acknowledgement, not a failed upgrade

Eight callbacks returned 201 in 15-18 seconds and logged worker completion.
Attempt `13ec7436-30e1-4ded-abab-cac77b60bfd5` committed at 12:31:01.876 UTC,
but API request `712d22f3-2628-4189-a9d8-423b17d9225c` timed out at 12:31:31.245
after 30,000 ms. The worker returned retryable `retry_pending` at 12:31:31.251.
Its selected generation and all four product hashes are nevertheless verified.
DLQ is empty; processing has one in-flight delivery, message
`728ad1d0-1c00-4909-b346-4359fc938a97`. Leave it for normal idempotent completion
retry after the existing 5,400-second visibility window, approximately 13:59 UTC.
Do not create a new attempt, resend its payload, purge the queue or change queue
visibility globally. Confirm acknowledgement after redelivery and investigate
API post-commit response latency through the owning API handoff.

## Suicide validation correction deployed 2026-10-22

Dev worker `20261022-r1` is Active/Successful (originally published as
`combat-suicide-20261022-r1`; see the naming update below). The user explicitly
authorized deployment before their API release; API `live=191` was observed and
was not changed. The matching API validator, regression tests and documentation
are ready in the sibling checkout. No migration, new job, retry/redrive, map
approval or prod operation was performed. Nine prior failed attempts remain in
the DLQ; the processing queue is empty.

- ECR digest:
  `sha256:c0cb36ef4792ddf8e29d6748b4422783ec45e35e0e13a9f768f2bc3320cf1abb`.
- Tested/published image ID:
  `sha256:8fe2fff46fd3032d8cb1b037040b7fa46ee1106176df201fb41f56c00d4ba361`.
- Built from the previous immutable deployed digest
  `sha256:7076d78804c975fa9d3015e7bfe655da39a4f04b2d44c1a945da4ec9815ab792`,
  replacing only `/var/task/h1_film/combat.py`. All other 2,741 application files
  match by SHA-256; every old engine/exporter and the encoder remain exact.
  Pending local Beta 4 changes are not deployed. The normal full-build publisher
  was intentionally not used for this isolated patch; the private evidence
  directory retains its Dockerfile and account/immutability/image-ID-guarded
  publisher. This is a normal immutable ECR image pinned/applied by Terraform.
- Worker full Python suite: 56 passed. Packaged combat regressions: 12 passed.
  All 32 LAN films pass packaged initial/rebuild/reparse/pinned-retry validation
  with network disabled: 3,373,727 source ticks and 28,127 recorded hash checks.
  All 96 callbacks pass the patched API's normalizer or viewer-completion DTO.
  For the nine original failures, canonical viewer bytes, native combat, final
  counters and decoded spatial products match the prior image's local outputs.
- API combat/H1 ingest/reparse tests: 99 passed, two optional legacy private-
  corpus cases skipped. Six final PostgreSQL persistence cases also pass.
  Ruff and source-only Lambda packaging pass; the local ZIP is not publishable.
- Read-only/non-root container health/rejection and engine retention audit pass.
  Live health also passes with both retained profiles, six explicit exporters
  and the unchanged encoder hash. No cold-start timeout occurred in this check.
  Memory 3,008 MiB, timeout 900 s, concurrency 5 and queue wiring stay unchanged.

Baseline focused plan is no-op. Focused and full preplans contain **0 adds /
1 update / 0 destroys**, solely `aws_lambda_function.h1_film[0].image_uri` and
computed `last_modified`. Full preplan also has the pre-existing, unapplied API
output refresh `173 -> 191`. Applied the reviewed focused saved plan, SHA-256
`44a0f80f9b2b6bcb4422ff3625400adc1021a4ae1084c6715001617b050f4148`.
Only `map-processing` resources changed; ECR received one immutable image.
Apply completed with 0 added / 1 changed / 0 destroyed; focused postplan is no-op.
Final full dev postplan has zero resource actions; only the existing API output
refresh `173 -> 191` remains unapplied. Existing undeclared `asset_delivery_mode`
warnings are unrelated. Final live checks retain concurrency 5, enabled batch-one
mapping, zero processing-queue messages and nine DLQ messages.
No AWS/profile/session blocker (`halospawns-dev`, `283279960672`, `us-east-1`).

Exact release commands from the infra root (logs retained beside the plan):

```powershell
.\scripts\plan.ps1 dev map-processing
docker buildx build --platform linux/amd64 --provenance=false --load -f L:/tmp/halospawns-h1-suicide-fix-20261022/Dockerfile -t halospawns-h1-film:combat-suicide-20261022-r1 L:/tmp/halospawns-h1-suicide-fix-20261022
& L:/tmp/halospawns-h1-suicide-fix-20261022/publish.ps1
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-suicide-fix-20261022/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed infra files: `lambda/h1_film/combat.py`,
`lambda/h1_film/tests/test_combat.py`, `stacks/dev.yaml`, H1 README/combat/deployment
docs and root AGENTS/HANDOFFS/migration log. API changes: combat service,
unit/PostgreSQL tests, combat semantics docs, HANDOFFS and ROADMAP.
Investigation and semantics: [COMBAT_ANALYTICS.md](COMBAT_ANALYTICS.md).
Private evidence: `L:/tmp/halospawns-h1-suicide-fix-20261022/`.

## Neutral release naming adopted 2026-10-22

At the user's request, new H1 image releases use `YYYYMMDD-rN`: UTC release
date and a positive daily sequence starting at 1. No content description is
included. The publisher enforces the format and calendar date; release notes
carry the description. Existing tags remain immutable and available for rollback.

Added ECR tag `20261022-r1` to the exact manifest originally published as
`combat-suicide-20261022-r1`, retaining both tags at digest
`sha256:c0cb36ef4792ddf8e29d6748b4422783ec45e35e0e13a9f768f2bc3320cf1abb`.
Updated the dev stack pin and current references in infra/API handoff docs.
No rebuild, Lambda update, API deployment, job action or prod change occurred.
Live Lambda remains Active/Successful with its original `LastModified`
`2026-10-22T11:46:25.000+0000` and identical resolved image digest.

Baseline focused plan is no-op. Focused and full preplans have zero resource
actions; only `map-processing.h1_film_foundation.image_tag` changes for this
task. The full plan also reports the existing, unapplied API output refresh
`173 -> 191`. Applied the reviewed focused saved plan (SHA-256
`182e6a8c1b6bdbfd624f0c87488df339c22ae3d82875fcb4618a7d81f469e878`):
0 added / 0 changed / 0 destroyed. Focused postplan is no-op. Publisher syntax
and parameter validation pass four valid and eleven invalid cases. No AWS/profile
blocker; existing undeclared `asset_delivery_mode` warnings are unrelated.

Exact commands from the infra root, in execution order:

```powershell
.\scripts\plan.ps1 dev map-processing
& L:/tmp/halospawns-h1-release-naming-20261022/retag.ps1
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
& L:/tmp/halospawns-h1-release-naming-20261022/validate-publisher.ps1
terraform '-chdir=components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-release-naming-20261022/reviewed.planfile
.\scripts\plan.ps1 dev map-processing
```

Changed files: `scripts/publish-h1-film.ps1`, `stacks/dev.yaml`, H1 README,
COMBAT_ANALYTICS and DEPLOYMENT docs, root AGENTS/HANDOFFS/migration log, and
sibling API HANDOFFS/ROADMAP current release pointers. Component:
`map-processing` (output only); ECR received an additional immutable tag, with
no repository configuration change. Logs, guarded retag script, saved plan,
manifest and verification evidence: `L:/tmp/halospawns-h1-release-naming-20261022/`.

## Previous rollout status, 2026-10-20

Status on 2026-10-20: dev new intake selects exporter 5 / analytics 4, retaining
bounded pose compression, viewer revision 4 / `HSRDC002`. Worker
`combat-20261020-r1` and API `live=188` are deployed; compatible frontend viewer
readers are unchanged. Both Beta 3 and commit-pinned h1arena exporter-5 records
are registered. Profile-specific h1arena raw-map approvals and hosted acceptance
remain required. Admin reprocess defaults remain exporter 4 / analytics 3;
explicit exporter 5 / analytics 4 is supported and a fenced canary passes.
New conversions retain typed transport, incremental world-object state and
typed poses. Exporters 1/2/3/4/5 remain available;
persisted jobs/retries retain their original pins and paths.
Both H1 flags remain true, the batch-one queue remains enabled, and reserved
concurrency remains 5. All 32 frozen dev H1 replays succeeded and selected the
new format. Source/map pins and old explicit jobs/retries are retained.
Existing Xbox consumers and prod are unchanged. Combat bulk backfill and admin
default coordination remain. This is not full semantic parity; broader map
approval and unrelated parity work remain open.

Active code has since been organized under `lambda/h1_film`; experiments retain
only reference/benchmark tooling and historical notes. See [README.md](README.md)
for the current entry points and [COMPATIBILITY.md](COMPATIBILITY.md) for retained
engine bundles, source-isolated builds and append-only profile registration.

The runtime candidate deployed on 2026-10-11 was measured offline: nine-map
conversion time fell 17.84%, whole harness time 15.89%, with byte-identical
replays. This is not the requested 3x speedup or a Lambda latency measurement.
It added retained exporter 3, selected by new intake and admin jobs at that release.
Existing conversions, jobs, retries and artifacts retain their original pins.
Completed coordination: `20261011-infra-api-h1film-runtime-exporter3`; see
[the performance report](PERFORMANCE.md#runtime-candidate-2026-10-11).

## Combat Analytics Activated 2026-10-20

Completed the user-authorized dev activation after checking the actual deployed
API, not merely the sibling checkout. API **`live=188`** ZIP SHA-256
`272ffeeb6da9321bb006e704f4a2b663c269f927d709ed96689d3f449e97ad6c`
matches Lambda and registers every retained pin, including exporter 5 for both
profiles. Analytics 4/native-v2 ingest and public-read code are present; admin
defaults deliberately remain analytics 3 / exporter 4. No API code/alias write
was made by this deployment.

- Worker **`combat-20261020-r1`**, digest
  `sha256:7076d78804c975fa9d3015e7bfe655da39a4f04b2d44c1a945da4ec9815ab792`,
  is Active/Successful. New intake requests analytics 4 / exporter 5; explicit
  persisted jobs/retries retain their pins.
- Published image ID
  `sha256:5d1262883ccfb6204dbcf4f3a8cac849951150a6972e6be4b2edcffc1df40ca0`
  exactly matches the tested candidate. Linux encoder SHA-256:
  `424ae80f779a63d0b3b7bb252fab106acd1e04007e677514d353aa23cf2ab495`.
  Retention is checked against the registry extracted from the preceding
  deployed digest. The release fixture adds both new exporter records.
- Revision-4 analytics now retains departed and between-sample participants'
  observed identities/counters in its final sidecar roster, without fabricated
  positions. This fixes the h1arena normalizer rejection without discarding
  native data, changing old revisions or weakening API checks.
- 51 Python, 22 Node and 93 Rust tests pass; one existing optional Rust test is
  ignored. Both profiles pass packaged initial/rebuild/reparse/pinned-retry
  checks and the actual deployed API's unmodified normalizer/graph/spatial
  builders. Read-only, non-root container health/rejection checks pass.

Baseline plan and focused postplan are no-op. Focused/full preplans and apply
contain **0 adds / 1 update / 0 destroys**, only H1 `image_uri` and computed
`last_modified`. Reviewed saved-plan SHA-256:
`2b336d856634d832d74f7c213cd252b1e4f4e9d940cf516800fb2ee4d45c8713`.
The full postplan has zero resource actions; only the existing API output
refresh `173 -> 188` remains unapplied. Existing undeclared
`asset_delivery_mode` warnings are unrelated.

Live exact encoder/all-engine inventories pass twice after two cold inventory
requests hit the unchanged 20-second child timeout. Successful inventory Lambda
durations were 17.898 s and 0.848 s. No timeout, memory, concurrency, queue,
IAM or other consumer changes were made.

One audited full-reparse canary succeeded and selected its matching generation:
replay `55dd6401-0314-4fe8-a896-56f1af8a6dc0`, attempt
`c0dc5574-bfdc-5129-b4cc-fb1d73047470`, epoch 0 / request sequence 3.
The dev AWS-SSO operator request uses the deployed API's attempt/selection
contracts and normal SQS dispatcher; the worker finalized through the real
HMAC API. No direct selected-artifact mutation or fabricated admin JWT was used.
All 589 recorded hashes pass over 70,582 ticks. Native-v2 matches the offline
product exactly: 77 deaths, 16 shot rows, 37 damage pairs, all four sections
complete. Public service code returns 77 located death/killer positions and
consistent weapon-filtered heatmaps. Scoreboard, graph series, native timelines,
variant, EVT1, decoded occupancy and all viewer bytes are unchanged. Viewer hash:
`7eae439f2e13c7b29ee0992733bcf70e52b314740e6b06ab8454b9def5153dc0`.
The packaged independent decoder validates all 70,582 downloaded viewer ticks.
Public read verification executes deployed API service methods against dev data;
it is not a new HTTP/browser acceptance test.

CloudWatch canary invocation: **55.808 s / 795 MiB**, with worker processing
51.744 s. This is one observation, not a stress test or controlled speed comparison.
Old generations/source/map pins and all other 31 selected replays are unchanged.
No bulk backfill, map approval, h1arena hosted conversion, migration, frontend,
commit/push or prod action. Admin-default promotion remains API-owned; existing
replays need explicit 4/5 full-reparse requests or a separately audited backfill.
Keep exporter-5/native-v2 support during rollback.

Memory 3,008 MiB, timeout 900 s, temporary storage 8,192 MiB, concurrency 5,
enabled batch-one mapping, both H1 flags and existing limits remain unchanged.
Final API health passes; the films queue and DLQ are empty.
No AWS/profile/session blocker (`halospawns-dev`, `283279960672`, `us-east-1`).
Evidence: `L:/tmp/halospawns-h1-combat-activation-20261020`. Commands from infra root:

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\publish-h1-film.ps1 -Tag combat-20261020-r1 -EngineRoot L:/tmp/halospawns-h1-combat-20261019/engines -PreviousRegistry L:/tmp/halospawns-h1-combat-activation-20261020/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 -Tag combat-20261020-r1 -EngineRoot L:/tmp/halospawns-h1-combat-20261019/engines -PreviousRegistry L:/tmp/halospawns-h1-combat-activation-20261020/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-combat-activation-20261020/final.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed `stacks/dev.yaml`, H1 encoder analytics/roster tests, intake default/retry
tests, retained-profile fixture, H1 README/compatibility/combat/deployment docs,
root `AGENTS.md`/`HANDOFFS.md`/`ATMOS_MIGRATION_PLAN.md`, and sibling API handoff/
roadmap documentation. Only `map-processing` resources changed; ECR received
one immutable image. No Terraform resource definitions changed.

## h1arena Retained Worker Deployed 2026-10-15

Completed the user-authorized dev worker deployment. h1arena is the renamed
continuation of Performance Build 2.0 Beta 3, not a separate game/source kind.
This prerelease snapshot is not a promise of compatibility with the upcoming
upstream release; follow-up alignment must add another immutable profile.

- Worker tag **`h1arena-197bb65c-20261015-r1`**, ECR digest
  `sha256:7712122623064e4009cd37d6458cfd8d456cc8da0a97f11a8cbdcb2955b57857`,
  is Active/Successful. Terraform resolves the immutable tag to that digest.
- Retained profile `h1arena-197bb65c-p9111-wasm-v1` records full source commit
  `197bb65ca6e9cef94c126904bf39ecdd1ea5929d`, protocol 9111 / format 2 / 120 Hz,
  build `UNIVERSAL Only - 2026-10-14 - 197bb65c`. Health confirms the source
  fingerprint and exact WASM/glue hashes. Beta 3 and all four old exporters
  remain unchanged; h1arena supports its base and exporter-4 pins.
- All 2,734 packaged application-file hashes match the offline-tested
  `h1arena-197bb65c-local` image except the append-only release-retention fixture.
  Release image ID is
  `sha256:1abfb9d04d19b0a943d639e39894a4231868e77a3db9258b941feb41ec97ab83`.
  Encoder SHA-256 remains
  `80c93daea0ca4c8e631d7a7a3a9800fdf2e284430adaa336de58db11f86d2737`.
  Retention checks use the registry extracted from the actual previous deployed
  digest, not the candidate checkout. Focused Node tests (6), Python registry
  tests (5), all engine hash checks and read-only/non-root container health and
  rejection checks pass. Native/WASM and Linux conversion evidence is recorded
  in [compatibility](COMPATIBILITY.md#h1arena-snapshot-197bb65c).

Baseline focused plan was no-op. Focused/full preplans contained **0 adds /
1 update / 0 destroys**, solely the H1 Lambda image and computed `last_modified`.
Applied the reviewed saved plan, SHA-256
`fdc823647cef4b110489168f978eb5f101dc60a0c4002043bf509d86810c6c16`.
Focused postplan is no-op; full postplan has zero resource actions and only
unapplied API output refresh `173 -> 183`. Only `map-processing` resources
changed; ECR received the new immutable image. Existing undeclared
`asset_delivery_mode` plan warnings remain unrelated.

The first cold health inventory hit the existing 20-second child-process
timeout. Retry and confirmation pass, verifying both profiles, all four
explicit exporter entries, full h1arena provenance and the encoder
(20.647 s / 2.118 s client-observed invocation time). No timeout was relaxed;
these are health checks, not hosted conversion measurements.

API remains `live=183`; its actual deployed ZIP lacks h1arena registration.
Concurrent sibling API implementation was observed and left untouched. Its
normal CI release and reviewed, profile-scoped original-map bindings are still
required. Do not infer new map approval from a Beta 3 name, size or binding.
The active handoff remains `20261015-infra-api-h1arena-retained-engine`.

API health passes. Queue/DLQ depths are zero. Memory 3,008 MiB, timeout 900 s,
temporary storage 8,192 MiB, concurrency 5, enabled batch-one mapping, both H1
flags, limits, IAM and other consumers remain unchanged. No AWS/session blocker
(`halospawns-dev`, `283279960672`, `us-east-1`). No cloud film/reparse, map review,
backfill, migration, API code/alias write, frontend, commit/push or prod change
occurred in this deployment. Keep both profiles and all retained exporters in
subsequent images; existing jobs/retries must never be repinned.

Evidence: `L:/tmp/halospawns-h1arena-release-20261015`. Commands from infra root:

```powershell
.\scripts\publish-h1-film.ps1 -Tag h1arena-197bb65c-20261015-r1 -EngineRoot L:/tmp/halospawns-h1arena-197bb65c/engines -PreviousRegistry L:/tmp/halospawns-h1arena-release-20261015/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1arena-release-20261015/final.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed `stacks/dev.yaml`, `tests/fixtures/retained-profiles.json`, H1
README/compatibility/deployment docs, and root `AGENTS.md`, `HANDOFFS.md` and
`ATMOS_MIGRATION_PLAN.md`. No API files were edited during deployment.

## Typed Pose Default Promoted 2026-10-14

Completed the user-authorized dev switch-over. Planning ran alongside the API CI
release; the worker apply followed verified API promotion, avoiding an interval
where intake would request an exporter unsupported by the live API.

- API commit `a21e6f1274ccc3c4ba386563755224511e4ceaf5`, successful Linux/native
  build/publish run `38654882633`, promoted normally through the artifact/code
  updater to **`live=182`**. CI: 1,353 tests pass / 68 opt-in skips; Rust validation,
  Ruff, native wheel packaging and dev publication pass. No direct API code/alias writes.
- S3 artifact: `releases/dev-38654882633/a21e6f1274ccc3c4ba386563755224511e4ceaf5.zip`.
  Its SHA-256 `fc8303045404b3d1d428b93168c6ff6ac605c4d94e9349efd118c46e732a768f`
  matches live Lambda code. The ZIP contains the Linux native extension and exact
  committed exporter registry/admin source: exporter 4 with the retained hashes,
  new admin default 4. Public health and unchanged H1 flags/limits pass.
- Final worker **`typed-poses-20261014-r2`**, ECR digest
  `sha256:8edd02a1e1e2eeb2935c984b403a0ad0e7d1b972fae208d9ee6b11910c45adba`,
  is Active/Successful. This is the exact previously tested nine-map candidate
  image, not a rebuild. Its intake default is 4 and encoder SHA-256 remains
  `80c93daea0ca4c8e631d7a7a3a9800fdf2e284430adaa336de58db11f86d2737`.
  Live exact health passes on the first request, verifying every retained engine
  and the encoder (5.823 s client-observed health invocation, not conversion time).

Focused/full preplans contained **0 adds / 1 update / 0 destroys**, solely the H1
Lambda image and computed `last_modified`. Applied the reviewed saved final plan,
SHA-256 `827ced80ce220a6b06d70262b51c0a6d4fb84679d06b3382571ef1ce09ba4810`.
Focused postplan is no-op; full postplan has zero resource actions and only
unapplied API output refresh `173 -> 182` (preplan observed `173 -> 181`).
No app-api Terraform apply was needed; only `map-processing` resources changed.

Queue/DLQ depths are zero. Memory 3,008 MiB, timeout 900 s, temporary storage
8,192 MiB, concurrency 5, enabled batch-one mapping, flags, limits, IAM and other
consumers remain unchanged. No AWS/session blocker (`halospawns-dev`,
`283279960672`, `us-east-1`). No new image publication, film/reparse, backfill,
migration, frontend or prod change occurred. Existing generations remain selected.
Hosted conversion latency is still unmeasured; the prior offline evidence is not
a Lambda performance claim. Retain exporter-4 API/worker support and viewer-4
readers during rollback; do not repin existing jobs/retries.

Evidence: `L:/tmp/halospawns-h1-typed-poses-promote-20261014`. Commands from infra root:

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-typed-poses-promote-20261014/final.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed `stacks/dev.yaml`, H1 README/compatibility/deployment/performance/typed-
transport docs, root `AGENTS.md`, `HANDOFFS.md` and `ATMOS_MIGRATION_PLAN.md`.
Sibling API changes are documentation only: `AGENTS.md`, `HANDOFFS.md`,
`ROADMAP.md`, `docs/h1film-runtime-exporter.md`. Both handoffs are completed.
The user committed/pushed the API change; this promotion made no commits/pushes.

## Typed Pose Compatibility Deployment 2026-10-14

Historical compatibility stage, superseded by the final default promotion above.

The user authorized deploying the incremental-state/typed-pose candidate. Dev now
runs the new encoder in compatibility mode because inspection of the actual API
`live=181` ZIP confirmed it still registers only exporters 1/2/3 and defaults new
admin reprocess attempts to 3. Sending new exporter-4 prepares now would fail.
This deploy does not claim the full typed path is active for new uploads.

- Live compatibility image: `typed-poses-20261014-r1`, digest
  `sha256:a0cfb64b25d0feabed6101dc7c3ec3a66e96b71a5f4acdbd168597ddccafa819`.
  All 2,727 packaged application-file hashes match the tested typed-pose candidate
  except `h1_film/cloud.py`, whose new-upload exporter default is 3 rather than 4.
- Prepared final image: `typed-poses-20261014-r2`, digest
  `sha256:8edd02a1e1e2eeb2935c984b403a0ad0e7d1b972fae208d9ee6b11910c45adba`.
  All 2,727 file hashes and the image ID match the nine-map tested candidate:
  `sha256:e0862f5264372c2bdf844e0951a50ec38f82e1a0764e9dee283fdc54dfee63df`.
  This supersedes prepared `typed-20261014-r2`; use the new tag after API release,
  not the older encoder. The checkout retains the prepared intake-4 default.
- Both images contain encoder SHA-256
  `80c93daea0ca4c8e631d7a7a3a9800fdf2e284430adaa336de58db11f86d2737`.
  Engine profile, exporter-1/2/3/4 binaries, analytics 3, viewer 4, public contracts
  and pose quality are unchanged. The registry retention audit uses the registry
  extracted from the previous deployed image, verified against its ECR digest.

The baseline focused plan was no-op. Focused/full pre-apply plans contained
**0 adds / 1 update / 0 destroys**, only `aws_lambda_function.h1_film[0].image_uri`
and computed `last_modified`. Applied the reviewed saved compatibility plan,
SHA-256 `2c7e98ae3007206e6520abee721704797e372233dc0d96065eb0f43b442d917f`.
Focused post-apply plan is no-op. Full post-apply dev plan has zero resource
actions and only the existing, unapplied API output refresh `173 -> 181`.
Only `map-processing` resources changed; ECR received two new immutable images.

Lambda is Active/Successful with the expected digest. Exact health verifies the
encoder and every retained engine hash. As in the prior rollout, the first cold
inventory request exceeded its existing 20-second child-process timeout; retry
and confirmation passed (8.353 s / 1.784 s client-observed invocation time).
No timeout was relaxed. These are health checks, not conversion measurements.
API health passes; `live=181` and both H1 flags remain unchanged. Queue and DLQ
depths are zero. Memory 3,008 MiB, timeout 900 s, temporary storage 8,192 MiB,
concurrency 5, enabled batch-one mapping, limits, IAM and other consumers remain.
No AWS/profile/session blocker (`halospawns-dev`, `283279960672`, `us-east-1`).

Validation: 40 Python and 16 Node tests pass; the prepare/retry test now explicitly
retains exporter-4 jobs too. Both published images pass read-only/non-root health
and fail-closed container tests. The complete compatibility image converts
Prisoner with exporters 3 and 4: each has 70,582 ticks / 589 simulation hashes,
identical public products, all three completion modes and persisted retries.
The exporter-4 run also passes fresh generic full-source comparison on every tick.
These are release correctness checks, not new speed measurements. The prior
160 passing tests, nine-map paired measurements and 933,014 full-source
comparisons remain the candidate evidence; see [performance](PERFORMANCE.md).

Evidence: `L:/tmp/halospawns-h1-typed-poses-release-20261014`.
Commands from infra root (no aggregate apply):

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\publish-h1-film.ps1 dev -Tag typed-poses-20261014-r1 -EngineRoot L:/tmp/halospawns-h1-typed-20261014/engines -PreviousRegistry L:/tmp/halospawns-h1-typed-poses-release-20261014/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
.\scripts\publish-h1-film.ps1 dev -Tag typed-poses-20261014-r2 -EngineRoot L:/tmp/halospawns-h1-typed-20261014/engines -PreviousRegistry L:/tmp/halospawns-h1-typed-poses-release-20261014/previous-registry.json
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-typed-poses-release-20261014/compatibility.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

### Fully Switching New Conversions

Completed on 2026-10-14: the user committed/pushed the API change; normal CI and
the code updater promoted `live=182`. Its actual artifact/defaults were verified
before applying final worker `typed-poses-20261014-r2`. New uploads and admin
attempts now use exporter 4, incremental world state and typed poses. Both
`20261014-infra-api-h1film-typed-exporter4` handoffs are complete. Exact evidence is
in [the final promotion](#typed-pose-default-promoted-2026-10-14).
A separately authorized small hosted canary remains necessary before claiming
actual Lambda latency gains; no conversion was submitted by this rollout.

No frontend release, database migration, bulk reconversion or artifact replacement
is required: public output stays identical. Existing jobs and retries intentionally
retain their original exporters. Do not repin them or remove old engines. Once
exporter-4 jobs/completions exist, rollback must retain exporter-4 API/worker support
and viewer-4 readers. No commits/pushes, replay jobs, prod or Xbox changes occurred.

Rollout edits: `stacks/dev.yaml`, `tests/test_cloud.py`, H1 README, compatibility,
deployment, performance and typed-transport docs, root `AGENTS.md`, `HANDOFFS.md`
and `ATMOS_MIGRATION_PLAN.md`. The temporary intake-3 `cloud.py` build edit is
restored to the prepared intake-4 source. Sibling API edits only update the
existing pending release pointers in `AGENTS.md`, `HANDOFFS.md`, `ROADMAP.md` and
`docs/h1film-runtime-exporter.md`; its implementation remains unreleased.

## Typed Exporter 4 Rollout 2026-10-14

Historical first compatibility stage; current worker pins and remaining steps
are in [the typed-pose deployment](#typed-pose-compatibility-deployment-2026-10-14).

The user authorized applying the measured performance candidate to dev. The
compatibility stage is deployed. Full default promotion remains gated on the
API registration/default release under `20261014-infra-api-h1film-typed-exporter4`.
Committing/pushing that scoped API change requires the user's pending approval;
do not bypass its normal Linux/native CI and artifact/code-updater release path.

- Live compatibility worker: `typed-20261014-r1`, digest
  `sha256:9cd7689c1fdf6f97051fa07d7490f8bcdb7ecbb420e73b24973fc3c3f3b27d62`.
  Local image ID exactly matches the nine-map benchmarked
  `typed-candidate-20261014-r2`: intake stays exporter 3, all four exporters work.
- Prepared final worker: `typed-20261014-r2`, digest
  `sha256:9d8942b2bb3f0118a37e18910f8dec2e6d04f4d5eb672125db3cc8eaf0c39ff2`.
  Only the new-upload default changes to exporter 4; existing prepares recover
  their persisted jobs unchanged. Do not pin/apply it before API support is live.
- Both encoder hashes:
  `336121540c23af6e1f5096e20bb9e58df00998c4b8870d611c0b9b5400b837e7`.
  Exporter-4 WASM:
  `fab1791bf6de4eb10862e1bdd468c4ce62de24f0cb86aa012293a346912c28bd`;
  glue: `f9ef73522692ffc0067378d67ef7dac7ab4bbc67f7dab8a85f0624c3b4c17bdc`.
  Original exporter-1/2/3 hashes and logical `HSFT0001` remain unchanged.

Focused/full pre-apply plans contained **0 adds / 1 update / 0 destroys**, solely
`aws_lambda_function.h1_film[0].image_uri` and computed `last_modified`.
Applied the reviewed saved compatibility plan, SHA-256
`47d1808adb166980dc616ad9e817ea6404b7c2d729c76be938a1b3fd9e977243`.
Focused post-apply plan is no-op; the full post-apply dev plan has zero resource
actions and only unapplied API output refresh `173 -> 181`. Preplanning observed unrelated renderer
computed-version drift `255 -> 259`, refreshed without changing renderer
resources, and existing unapplied API output refresh `173 -> 181`.

Worker is Active/Successful and retained-hash/encoder health passes. The first
cold health request exceeded its 20-second child-process timeout; the next
requests passed in 11.386 s and 0.479 s. No health timeout was relaxed. This is
an inventory probe, not a hosted conversion measurement. API public health
passes; its live alias remains 181 with both H1 flags true. Queue and DLQ are
empty. Concurrency 5,
3,008 MiB memory, 900 s timeout, 8,192 MiB temporary storage, enabled batch-one
mapping, source/map checks, provisional limits, IAM and other consumers remain.

Validation: 40 worker Python tests and 16 Node tests pass. API focused unit and
isolated PostgreSQL tests: 157 passed / two optional private-product skips.
Full local API suite: 1,353 passed / 68 opt-in skips; Ruff passes. PyCharm does
not include the sibling API module, so API checks use its existing verified
Python 3.12 virtual environment per its repository instructions. The complete
final image passes read-only/non-root health and fail-closed tests, and converts
Prisoner offline: 70,582 ticks / 589 hashes, all completion modes and retries,
22,864,581 replay bytes with SHA-256
`dc66bead6f89f2058d16d257c0f6378d52a69e7b0ef75dbea68457517e6c6462`.
All products match the benchmarked candidate. Actual API pure builders accept
both candidate and final-image callbacks, including reparse/viewer-only modes.
The prior Rust/whole-corpus validation and 18.23% offline result are unchanged.

No film job or reparse was submitted, no existing generation was replaced, and
no migration, frontend, Xbox, gate, limit or prod change was made. No AWS session
blocker (`halospawns-dev`, `283279960672`, `us-east-1`). Once exporter-4 jobs or
completions exist, rollback must retain exporter-4 API/worker support and all
viewer-4 readers. No bulk reconversion is needed for byte-identical artifacts.

Commands from infra root; evidence: `L:/tmp/halospawns-h1-typed-release-20261014`:

```powershell
.\scripts\publish-h1-film.ps1 dev -Tag typed-20261014-r1 -EngineRoot L:/tmp/halospawns-h1-typed-20261014/engines -PreviousRegistry L:/tmp/halospawns-h1-typed-release-20261014/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-typed-release-20261014/compatibility.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\publish-h1-film.ps1 dev -Tag typed-20261014-r2 -EngineRoot L:/tmp/halospawns-h1-typed-20261014/engines -PreviousRegistry L:/tmp/halospawns-h1-typed-release-20261014/previous-registry.json
.\scripts\plan.ps1 dev
```

The next step from this initial stage remains the API release. The original
prepared final image is now superseded: follow [the current switch-over steps](#fully-switching-new-conversions)
and use `typed-poses-20261014-r2`. Do not republish immutable tags or submit replay
jobs as a probe.

Changed files for this rollout: infra `stacks/dev.yaml`,
`lambda/h1_film/cloud.py`, `lambda/h1_film/tests/test_cloud.py`, H1 README,
compatibility/deployment/performance/typed-transport docs, root `AGENTS.md`,
`HANDOFFS.md` and `ATMOS_MIGRATION_PLAN.md`; API `h1film_contract.py`,
`services/admin_replay_reprocess.py`, unit/integration H1 tests,
`docs/h1film-runtime-exporter.md`, `AGENTS.md`, `HANDOFFS.md` and `ROADMAP.md`.
Terraform ownership: only `map-processing`; ECR receives immutable images but
no ECR resource configuration changes. No changes were committed or pushed.

## Runtime Exporter 3 Deployed 2026-10-11

The user authorized dev deployment of the measured candidate. Compatibility
preceded default promotion, without toggling consumers or submitting film jobs:

1. Published and applied compatibility worker `runtime-20261011-r1`, retaining
   intake exporter 2 while supporting exact exporters 1/2/3. Its local image ID
   matches the benchmarked `runtime-candidate-20261011-r2`. ECR digest:
   `sha256:b21fb7c620fe7ebbc8baa0499d9d60239fa11068dc237c3ca8da10197d51f1da`.
2. API `acdc9cc635fa4521b79d5e7d2dc2b4ae0cefd2cb`, successful Linux/native build
   and dev publish run `38142632342`, registered exporter 3 and selected it for
   new admin reprocess attempts. Normal artifact/code-updater promotion reached
   `live=180`; no direct API code or alias writes. Live code SHA-256 matches S3
   artifact `de6a95a40192f5b3d566efc3ef6da2ca1cdfaec7865df5f8df807668c63fe45c`.
   Artifact key: `releases/dev-38142632342/acdc9cc635fa4521b79d5e7d2dc2b4ae0cefd2cb.zip`.
3. Published and applied final worker `runtime-20261011-r2`, changing new intake
   selection to exporter 3. ECR digest:
   `sha256:79126d941e825f71570a7c09a74ad985747774aa4f6d399e388514825e4f4471`.
   Live encoder SHA-256:
   `a98bf58f5298994db0ab37694f89a6f5d6404d52c82a0a738ec3259bb98b6046`.

Exporter 3 WASM is
`54bd3169d31a1fe27d62214f4cd610fbef2fde5ddd1ea5956091f9427fc3fe61`;
glue is `f9ef73522692ffc0067378d67ef7dac7ab4bbc67f7dab8a85f0624c3b4c17bdc`.
The simulation profile, map approvals and original exporter-1/2 binaries remain
unchanged. Old bootstrap notifications recover the persisted job after an
explicit-default conflict, without repinning or weakening source validation.

Each focused/full pre-apply plan contained **0 adds / 1 update / 0 destroys**:
only `aws_lambda_function.h1_film[0].image_uri` and computed `last_modified`.
Applied the exact reviewed saved plans, SHA-256:

- Compatibility: `e9f0a13d251bdbcbf937b6ba7f5c80302c9d0e48fa741ce8466c1ed941e55a18`.
- Final: `a45306cea50f3ddcca93afb868949ffed939b3ef686ef1fad8d4b9763c6b63e3`.

Both focused post-apply plans are no-op; the final full dev plan has zero resource
actions and only the unapplied API version output refresh. Initial planning observed unrelated
renderer computed-version drift `254 -> 255`, refreshed without changing its
resources. The existing API output-only refresh was `173 -> 179` before the API
release and is now `173 -> 180`; no app-api Terraform apply was needed.

Live worker health verifies all retained exporter hashes and the encoder hash;
Lambda is Active/Successful. Memory 3,008 MiB, timeout 900 s, temporary storage
8,192 MiB, concurrency 5, enabled batch-one mapping, both API H1 flags, provisional
limits, IAM and other consumers are unchanged. Queue and DLQ depths are zero.
API public health passes. No AWS/profile/session blocker remains
(`halospawns-dev`, account `283279960672`, `us-east-1`).

Validation: 39 H1 Python tests and 14 Node tests pass. API full local suite:
1,349 passed / 60 opt-in skips; focused unit and isolated PostgreSQL tests:
168 passed / two optional private-corpus skips; Ruff and release CI pass.
The final complete image, without overlays, converts Prisoner offline with all
70,582 ticks / 589 hashes, all completion modes and persisted retries. Its
22,864,581-byte replay and all non-operational callback products exactly match
the nine-map tested candidate. The API's actual pure builders accept both the
candidate and release callbacks, including reparse and viewer-only modes.

No cloud film conversion or reparse was submitted, no existing generation was
replaced, and no migration, frontend, Xbox or prod change was made. Actual Lambda
conversion latency for exporter 3 remains unmeasured; the 17.84% conversion /
15.89% whole-harness improvements are offline results, not a 3x result.
Do not roll back to API/worker versions lacking exporter 3 once its jobs or
completion retries exist. Viewer-4 reader compatibility remains mandatory.

Commands from infra root, with evidence under
`L:/tmp/halospawns-h1-runtime-release-20261011`:

```powershell
.\scripts\publish-h1-film.ps1 dev -Tag runtime-20261011-r1 -EngineRoot L:/tmp/halospawns-h1-runtime-20261011/engines -PreviousRegistry L:/tmp/halospawns-h1-runtime-release-20261011/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-runtime-release-20261011/compatibility.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
# API main commit acdc9cc was published by its normal push workflow here.
.\scripts\publish-h1-film.ps1 dev -Tag runtime-20261011-r2 -EngineRoot L:/tmp/halospawns-h1-runtime-20261011/engines -PreviousRegistry L:/tmp/halospawns-h1-runtime-release-20261011/previous-registry.json
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-runtime-release-20261011/final.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

## Pose Default Deployed 2026-10-10

The user authorized the new standard format and reconversion of existing dev
films. [POSE_COMPRESSION.md](POSE_COMPRESSION.md) documents the error bound,
fallbacks, streaming implementation and independent validation. This changes
stored pose representation, not simulation, tick rate or analytics products.

- Infra implementation `954a368`, stack pin `3c23df9`; immutable image
  `pose4-20261010-r1`, digest
  `sha256:0ffb6eb8c5cf548dffafa84852ecfd7c6acc4a671c980b55677d05dffef4810f`.
  Live encoder SHA-256
  `774e59195ba30c5dab6497d89184a337d97de30b7a198b262dfcddcb4b13bf2b`.
  Both exporter bundles match the previous immutable image's registry.
- Frontend `1302a2b`, successful dev run `38060200583`, deployed first.
  API-owned migration `20261010010000_replay_pose_container.sql` was the only
  migration in the dry run and was applied to linked dev. It changes only the
  format/version constraint, not existing rows or permissions.
- The worker was deployed before API default promotion. API `44f4e7a`, successful
  dev run `38061137196`, promoted through the normal artifact/code-updater path
  to `live=179`. No direct API Lambda code/alias writes were made.
- Focused and full Terraform plans: **0 adds / 1 update / 0 destroys**, solely
  `aws_lambda_function.h1_film[0].image_uri` and computed `last_modified`.
  Reviewed plan SHA-256
  `4c0f841d9214dd8fc49e31a68f1b99a7a1a4785ab6d211bb57d65222d0555c34`.
  Applied that exact saved plan. Post-apply focused plan is no-op; full dev plan
  has zero resource actions and only the unapplied API output refresh `173 -> 179`.
  The frontend's existing map-renderer release workflow also published its
  shared bundle (run `38060200576`, dev renderer `live=254`). No renderer behavior
  or settings were changed in this work. Terraform refreshed computed-version
  drift `249 -> 254`, without resource actions for the renderer.
- Memory 3,008 MiB, timeout 900 seconds, temporary storage 8,192 MiB, concurrency
  5, enabled batch-one mapping, IAM and other worker settings are unchanged. Live worker
  is Active/Successful; both H1 flags are true. No AWS/session blocker remains.
- Validation: 57 encoder tests pass (one optional benchmark skipped), five shared
  pose tests, 20 POC tests, 39 H1 Python tests, 13 Node tests and 82 parser Python
  tests (three optional native tests skipped). Pose Clippy is clean. API: 1,402
  passed with isolated PostgreSQL, two optional corpus skips, Ruff clean.
  Frontend: 1,572 viewer tests, full workspace tests, both builds and hosted
  browser acceptance pass; CI also validates Linux API packaging.
- Published-image offline worker tests cover all completion modes and persisted
  retries. The canary output is byte-identical to the independent browser-tested
  candidate and passes full Rust container readback. Legacy exporter 1/viewer 2
  remains functional; the largest supplied film passes resource-envelope checks.
  Game facts, participants, team stats, native analytics and spatial artifact
  bytes match the prior release; only diagnostic memory measurements differ.

### Frozen Dev Reconversion

- Operation `ea24aaa5-fa1f-4a50-9f3c-1303b1956afd` freezes all 32 existing H1
  replay/source/hash/size/version/map identities and selected artifact epochs.
  All initially selected viewer 3 / exporter 2, totaling 4,358,658,355 bytes.
- Canary replay `55dd6401-0314-4fe8-a896-56f1af8a6dc0`, attempt
  `8214e673-ed7b-55c3-9518-1ab3ffa093eb`, succeeded and activated viewer 4.
  Actual Lambda: **91.594 seconds, 614 MiB peak memory**; converter process-tree
  RSS 295,892 KiB. Source verification: 70,582 ticks, 589 recorded hashes.
- Hosted canary: 97,749,786 -> 22,864,597 bytes, 4.275x smaller; new SHA-256
  `7eae439f2e13c7b29ee0992733bcf70e52b314740e6b06ab8454b9def5153dc0`.
  Independent frontend decoding compares every old/new non-pose field exactly
  and all 5,156,372 nodes within the bound; maximum radius-one bound 0.00008230.
- Actual Basic-Auth-protected dev site and hosted API/CDN paths pass Chrome at
  1440x1000 and 390x844, with repeated end/backward seeks, playback and 36 successful
  range responses per viewport. No page errors/overflow. Additional instrumented
  local-viewer checks of the hosted bytes compare exact decoded poses and glass
  at cold chunk boundaries and show bounded resident memory around 132 MB.
- The remaining 31 jobs were submitted after the canary passed, through normal
  audited full-reparse SQL/dispatch. The existing API completion path owns all
  artifact selection; no direct result or selection writes. **All 32 succeeded
  and activated their matching revision-4 generations**, verified at
  `2026-10-10T15:11:42Z`; source hashes/versions/maps remain unchanged.
- Aggregate active artifacts: **4,358,658,355 -> 1,004,764,788 bytes**, a
  **76.9478% reduction (4.338x)**. Individual reductions range from 4.224x to
  4.587x. Actual Lambda durations span 65.004-212.599 seconds; reported peak
  memory spans 576-667 MiB, with no logged errors or timeouts. The processing
  queue and DLQ are drained. These are 32 individual observed runs, not SLA or
  maximum-size stress-test claims.
- Evidence and frozen operator tool: `L:/tmp/halospawns-h1-pose-default-20261010/`.
  Browser harness/screenshots: sibling frontend ignored
  `smoke-runs/h1film-pose-20261010/`. Source objects and older generations are
  retained, not deleted to manufacture storage savings.

Commands from infra root (API migration commands run from its owning repo):

```powershell
.\scripts\publish-h1-film.ps1 -Tag pose4-20261010-r1 -EngineRoot <retained-engines> -PreviousRegistry <previous-image-registry>
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-pose-default-20261010/map-processing.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
# API repo:
.\scripts\apply-migrations.ps1 -DryRun
.\scripts\apply-migrations.ps1
```

Do not roll back to a reader/worker lacking revision 4 while its artifacts/jobs
exist. No prod, legacy website cutover, Xbox default, map approval or engine
profile expansion is part of this release.

## Reserved concurrency raised to five 2026-10-09

The user explicitly requested raising only `halospawns-h1-film-dev` reserved
concurrency from 1 to 5. `stacks/dev.yaml` now sets 5, and the component's
validation ceiling is 5. Foundation isolation, integer validation and intake
activation gates remain intact; all eight component tests pass, including
accepting 5 and rejecting 6 and fractional concurrency.

The focused and full pre-apply plans contained exactly one resource update:
`aws_lambda_function.h1_film[0].reserved_concurrent_executions`, `1 -> 5`.
The full plan also observed the existing API output-only refresh `173 -> 178`,
which was not applied. The other five components had zero resource actions.
The reviewed saved plan SHA-256 was
`87b819d4fa71eaf1c94966085d42b5226104ca518cebbd6a8e227736cf08acc2`.
Its apply completed with **0 adds / 1 update / 0 destroys**; the focused
post-apply plan is no-op.

Live AWS checks confirm reserved concurrency 5 and Active/Successful state.
The existing `viewer3-glass-20261009-r1` image digest, memory, timeout, IAM and
enabled batch-one SQS mapping are unchanged. The mapping still has no separate
maximum-concurrency setting; the function's reserved concurrency is the hard
cap. Queue visibility, redrive policy, other workers and prod were not changed.
This operation did not submit or redrive films. No AWS/profile/session blocker
remains (`halospawns-dev`, account `283279960672`, `us-east-1`).

Commands from the repository root:

```powershell
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' test -no-color
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' apply -no-color dev-map-processing.planfile
.\scripts\plan.ps1 dev map-processing
```

## Glass default deployed 2026-10-09

New H1 intake and newly requested H1 reparses now select analytics 3, retained
exporter 2 and viewer 3. Exporter 2 observes the engine's BSP-0 intact bits and
emits the inverse as the nullable uint32 `broken_surfaces` snapshot. Unknown or
multi-BSP state remains null. Revision-3 projection and delta encoding retain
the field. The simulation profile, recorded input, RNG and map bindings do not
change. No camo/runtime-item state or Xbox equivalence is claimed.

Explicit old exporter/viewer pins and persisted retries remain supported, with
the original WASM/glue bundled alongside `exporter-2/`. The global/Xbox viewer
default stays 2; only H1 source-specific selection changes. API inventory now
classifies old supported H1 revisions as stale rather than unsupported.

- API commit `bfd57f2232e5e1d31878e3d3629303fbd0624325` deployed first via
  successful run `38006549483`; `halospawns-dev-app-api:live` is version `178`.
- Immutable H1 image tag: `viewer3-glass-20261009-r1`; digest
  `sha256:13f892c275fbfe8e4b652c7a00993261dab88ac30a045258bc61f23a63c39bbc`.
  Encoder: `6572f2923d224d82f70708d99f231e2d542ffe05a20ff3c68a7264db4fcf5be1`.
- Exporter-2 WASM: `51054b891f959b3b1363ff65dbbe317af38cf05f83c6eb80af5424591f9ce442`;
  glue: `f9ef73522692ffc0067378d67ef7dac7ab4bbc67f7dab8a85f0624c3b4c17bdc`.
  Registry entries are append-only; the original profile record is unchanged.
- Release source is the isolated `codex/h1film-viewer3-default` worktree based
  on `b791c1b`. Unfinished native/performance experiments in the main worktree
  were not included in this image.
- Full pre-apply plan: 0 adds / 1 update / 0 destroys, solely the H1 Lambda
  image. Reviewed saved plan SHA-256:
  `0e97428db35099d73d8a73b519720a5caa929e0ab1673f7d4f46875f103597d9`.
  Applied that plan; final full dev plan has zero resource actions (the existing
  API output-only refresh remains). Active/Successful live health verifies
  both exporter bundles. Gates, IAM, concurrency 1, batch size 1, 3,008 MiB
  memory, 900-second timeout and 8,192 MiB temporary storage are unchanged.
- Offline nine-map full-worker checks cover 745,485 ticks and 6,215 recorded
  hashes, both reprocess modes and idempotent completion retries. Independent
  frontend-codec decoding compared every non-glass field of every tick and all
  analytics products with the previous image: unchanged. Prisoner and Temple
  have recorded glass transitions; the other seven films retain mask 0.
- API suite: 1,392 passed, two optional corpus skips; expanded focused checks:
  159 passed and Ruff clean. H1 worker: 38 Python and 13 Node tests pass;
  replay-parser Python: 82 tests, three optional native skips. Frontend:
  all 1,952 workspace tests pass. CI also validated Linux API packaging.

### Bounded dev backfill

The user requested the future default and backfill. A frozen manifest matches
all 32 existing H1 films by replay/source/hash/size/version/map/selected artifact
and lifecycle epoch. Normal reprocess attempt SQL atomically allocates request
sequences; the existing dispatcher sends each attempt to `films-processing-queue`.
Each attempt has an audit record identifying the actual AWS SSO operator, not a
fabricated Supabase user. No direct result/artifact selection writes were made.

- Operation: `d7c88885-f9cb-4419-8eba-d31d20f1ed44`.
- Canary replay: `55dd6401-0314-4fe8-a896-56f1af8a6dc0`; attempt
  `776792e3-ab75-5fd1-a2b5-d4db4c0666e0` succeeded and activated viewer 3,
  exporter 2. Lambda took 103.86 seconds, used 701 MiB, and verified all 589
  recorded hashes across 70,582 ticks.
- Canary artifact SHA-256:
  `2e3b44ec8b97b1390fd6678d76bf7fa25761b62ff70699c2dc59b29c98e3c9c6`.
- Chrome checks at 1440x1000 and 390x844 loaded the actual hosted canary bytes
  and hosted Prisoner GLB through the local viewer. Eight forward/backward seeks
  reproduce masks `0,0,1,1,3,3,0,0`; pane visibility matches and the collision
  BVH is reused. Glass breaks at ticks 2,236 and 5,701. Both canvases are
  nonblank, camera movement changes pixels, and there are no page errors or
  overflow. Screenshots and report:
  `../halospawns-svelte/smoke-runs/h1film-glass-20261009/` (ignored).
- The other 31 jobs were dispatched after the canary passed. Submission is
  complete; do not treat queued attempts as completed or enqueue duplicates.
  Existing selected artifacts remain playable until each fenced completion
  activates its new generation.
- Local evidence and operator status tool:
  `L:/tmp/halospawns-h1-viewer3-20261009/` (`backfill-scope.json`,
  `backfill-dispatch.log`, `backfill.py --manifest <manifest> --status`).

Do not roll the worker back to `performance-20261009-r2` while exporter-2 jobs
exist: that image cannot honor the new pins. Any rollback must retain both
exporters and viewer revisions 1/2/3. No prod, Xbox, map approval or website
cutover is part of this release.

## Second performance release deployed 2026-10-09

The user refreshed dev SSO and explicitly requested apply of the second tested
candidate. Published immutable `performance-20261009-r2`, then applied only the
H1 image in `map-processing`. The experimental native/HUD build is **not** in
this release; the retained WASM/glue, viewer contracts and analytics revisions
are unchanged.

- ECR image: `283279960672.dkr.ecr.us-east-1.amazonaws.com/halospawns-h1-film:performance-20261009-r2`.
- Digest: `sha256:deb644ddb752a6bbadc9f0d7be2c2c759ba9129c23586063bc6392a5639ef195`;
  compressed size 272,602,783 bytes. No existing release tag was overwritten.
- Image ID `sha256:a24cb1f9a7d5ad04fe59fad9a6992c73de5f8cf2c55329f41b539656e7c6e29f`
  exactly matches the nine-map packaged candidate. Live encoder SHA-256:
  `f271eb7661bdbea1337bdc9493fe25e4557811902a2755cfb190bd26228c8400`.
- The initial credential-retry plan, before repinning, was no-op. Focused and
  full pre-apply plans then showed **0 adds / 1 update / 0 destroys**, solely
  `aws_lambda_function.h1_film[0].image_uri` and computed `last_modified`.
  The full plan also showed the existing API output-only refresh `173 -> 176`.
- Reviewed saved plan SHA-256:
  `2a85e3db70e359a98b3b08de18846f8c8da3bf489842ec92c91ac012ef0dcc55`.
  Checked the dev account, digest, action/attribute allowlist and unchanged
  limits, then rechecked the plan hash immediately before applying.
  Apply completed with **0 added / 1 changed / 0 destroyed**.
- Planning observed an external renderer function/alias release `245 -> 247`.
  The apply refreshed that state without changing its code or alias. API
  `live=176` was already deployed before this release and remains unchanged.
- Focused post-apply plan is no-op. The final full dev plan has zero resource
  actions: five components are no-op; `app-api` has only its unapplied output
  refresh `173 -> 176`. No aggregate apply was run.
- Live function is Active/Successful at the expected digest. Health returned
  200 in intake mode with the expected encoder and every retained engine hash.
  The entire SQS mapping matches its pre-release snapshot, remaining enabled
  with batch size 1. Concurrency 1, 3,008 MiB memory, 900-second timeout,
  8,192 MiB temporary storage and both API H1 flags/limits are unchanged.
  Queue and DLQ remained empty. No IAM, source/map pin, secret, Xbox consumer,
  website or prod change. No film upload or reparse was submitted.
  There is no remaining AWS/profile/session blocker.

The candidate passed 52 Rust, 37 Python and 12 Node tests; nine paired full-worker
comparisons (745,485 ticks and 6,215 recorded hashes per image); retained analytics
revisions 1/2; exact dual-rate chunk/container comparisons and independent readback;
and blocked/failed-encoder cleanup checks. Publication reran retained-engine and
read-only/non-root container health/rejection checks; all five mocked component
tests passed. Offline conversion totals are 505.658 -> 260.832 seconds versus R1;
whole harness totals are 553.268 -> 307.885 seconds. These are not actual Lambda
duration measurements or a 10x result. Hosted revision-3 reparse and browser
acceptance remain separate coordinated work.

Evidence: `L:/tmp/halospawns-h1-perf2-20261009/release`.
Exact publication and plan/apply commands, in order:

```powershell
.\scripts\plan.ps1 dev map-processing
.\scripts\publish-h1-film.ps1 dev -Tag performance-20261009-r2 -EngineRoot .build/h1-film-9c8c68566d1b4e57b571201bc6c57035 -PreviousRegistry L:/tmp/halospawns-h1-perf2-20261009/release/previous-registry.json
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' test -no-color
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color L:/tmp/halospawns-h1-perf2-20261009/release/map-processing.reviewed.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

The reviewed plan is a byte-for-byte private copy of Atmos's generated
`dev-map-processing.planfile`, inspected using `terraform show -json`. Changed
for deployment: `stacks/dev.yaml`, `AGENTS.md`, `ATMOS_MIGRATION_PLAN.md`,
`HANDOFFS.md`, and H1 `README.md`, `DEPLOYMENT.md`, `PERFORMANCE.md`. Runtime changes
are documented in [PERFORMANCE.md](PERFORMANCE.md#second-local-candidate).
No Terraform resource definitions changed. A compatible rollback can repin
`performance-20261009-r1` after reviewing a focused component plan; leave the
enabled gates and retained analytics/engine contracts intact.

## Runtime performance deployed 2026-10-09

The user authorized applying the [runtime performance work](PERFORMANCE.md).
Published and deployed only the H1 worker image in dev. Its three-film offline
results roughly halve whole-worker harness runtime with identical viewer bytes
and gameplay products. This does not establish actual Lambda conversion times
or satisfy the pending hosted revision-3 reparse/browser acceptance gates.

- Image: `283279960672.dkr.ecr.us-east-1.amazonaws.com/halospawns-h1-film:performance-20261009-r1`.
- ECR digest: `sha256:3ef684fac0e5a34375bfaead2d2e40011a97e6964420178448139f901e7eef32`;
  compressed size 272,582,992 bytes. No existing tag was overwritten.
- Image ID `sha256:a2ecc3656149aeacc400c4106bd5a29f11b9dbd5a1956e83c7a0ca7a036dd7a9`
  exactly matches the benchmarked local candidate. Live encoder SHA-256 is
  `1c4e96c65abbae68d49024ad522ce58c494683cc0a405d29d2dd2a2f1129672c`.
- Focused and full pre-apply plans: **0 adds / 1 in-place update / 0 destroys**,
  only `aws_lambda_function.h1_film[0].image_uri` and computed `last_modified`.
  Reviewed the saved plan JSON and checked its SHA-256 before applying it.
  The apply completed with exactly that one resource change.
- Pre-apply drift also noted externally released renderer version `244 -> 245`
  and API output version `173 -> 175`. No renderer/API code or alias was changed;
  `map-processing` refreshed its renderer state during the image-only apply.
  The focused post-apply plan is no-op. The final full dev plan has zero resource
  actions: five components are no-op and `app-api` has only its existing output
  refresh `173 -> 175`, which was not applied.
- Live function is Active/Successful at the expected image digest. Health
  returned 200 in intake mode with the expected encoder and retained engine
  hashes. The enabled batch-one mapping, concurrency 1, 3,008 MiB memory,
  900-second timeout and 8,192 MiB temporary storage are unchanged.
- API `live=175`, both H1 flags, and provisional 512 MiB / 432,000 tick / four
  player limits are unchanged. Queue and DLQ were empty before/after. No IAM,
  source/map pin, secret, Xbox consumer, website or prod change. No film upload
  or reprocess job was submitted. No AWS/profile/session blocker remains.

Validation retained from the exact candidate image: 48 Rust, 37 H1 Python,
12 Node and 81 shared parser tests; real Prisoner/Dread/Downrush complete-worker
comparisons; Prisoner analytics revisions 1/2; byte-exact dual-rate chunks and
independent full readback. One optional Rust profiler remains ignored. Release
also reran all five mocked component tests, retained-engine audit, read-only
non-root container health/job rejection, and live health/configuration checks.

Evidence: `L:/tmp/halospawns-h1-performance-20261009/release`. Exact release commands:

```powershell
.\scripts\publish-h1-film.ps1 dev -Tag performance-20261009-r1 -EngineRoot .build/h1-film-9c8c68566d1b4e57b571201bc6c57035 -PreviousRegistry L:/tmp/halospawns-h1-native3-20261009/previous-registry.json
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' test -no-color
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color dev-map-processing.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed for deployment: `stacks/dev.yaml`, `AGENTS.md`, `ATMOS_MIGRATION_PLAN.md`,
`HANDOFFS.md`, and H1 `README.md`, `DEPLOYMENT.md`, `PERFORMANCE.md`. Runtime/test/tool
changes and detailed offline evidence are listed in `PERFORMANCE.md`. No Terraform
resource definitions changed. A compatible rollback can repin the prior
`native-analytics3-20261009-r1` after a reviewed component plan; do not use the
older intake/foundation images for queued revision-3 jobs.

## Native analytics revision 3 deployed 2026-10-09

User-authorized dev-only release. New initial uploads explicitly request v2 jobs
with analytics revision 3. Old v1 jobs, explicit revisions 1/2, original engines
and persisted retries remain supported. Native totals and cumulative 120 Hz
timelines cover PGCR damage dealt, precise exported received vitality damage,
camo pickups and overshield pickups. Recorded EVT1 supplies verified kill pairs;
the reviewed resolved-variant subset supplies some rules. These are H1-native
metrics, not Xbox-equivalent attribution. See `COMPATIBILITY.md` for limits,
missing/partial coverage and the conservative pre-end PGCR boundary.

- Image: `283279960672.dkr.ecr.us-east-1.amazonaws.com/halospawns-h1-film:native-analytics3-20261009-r1`.
- Digest: `sha256:45a12e7ba1889f1dc178c28b0be9f34c4a650bc22217484a8e9cd67f856e857c`;
  ECR compressed size 272,575,698 bytes. Old release tags were not overwritten.
- Retained simulation profile/WASM/glue and viewer revision 2 are unchanged.
  Live encoder SHA-256: `ec8b8ace41b5479995b8c5b7491a3b36860d778017d72fe9d6162fdf68709121`.
- Compatible API `live=174`, commit `08e0609`, run `37947628446`; compatible
  frontend `93f954b`, run `37965521776`, were already deployed. This release
  did not deploy either application or the API's later local column-flag work.
- Only `map-processing` changed: **0 adds / 1 in-place update / 0 destroys**,
  solely the H1 Lambda image. Its 3,008 MiB memory, 900-second timeout, 8,192 MiB
  temporary storage, concurrency 1 and enabled batch-one mapping are unchanged.
  No IAM, queue, source/map pin, secret, Xbox consumer, API flag or prod change.
- Focused post-apply plan is no-op. Full pre-apply plan confirmed only that image
  action; the final full plan has no resource actions. API state still reports
  an output-only `173 -> 174` refresh from its earlier code deployment. That
  unrelated output refresh was not applied.
- Live function is Active/Successful with the expected digest. Health returned
  200 in intake mode with the retained engine and new encoder hashes. API flags
  remain true on 174; queue and DLQ were empty. No AWS/profile/session blocker.

Validation: 42 Rust tests (one optional profiling test ignored), 35 H1 Python,
12 Node, 81 shared parser, 154 focused API unit, 11 isolated PostgreSQL and five
mocked Terraform tests pass. Local Linux runs were read-only/non-root, network
disabled, and exercised initial/full-reparse/viewer-rebuild plus three persisted
completion retries. Each film passed all recorded hashes and dual-rate readback:

| Film | Source ticks | Match end | Hash checks | Verified kill pairs |
| --- | ---: | ---: | ---: | ---: |
| Prisoner | 84,367 | 77,811 | 704 | 90 |
| Dread | 75,584 | 73,603 | 630 | 96 |
| Downrush | 80,430 | 77,793 | 671 | 82 |

All three native products passed the actual deployed API commit's schema,
normalization, graph and spatial builders. The deployed frontend's pure native
selectors also accepted all three products, preserving all four metric totals,
series, fractional values and frozen postgame totals without the API's later
local column flags. This is not a hosted browser test. Prisoner also passed complete Linux
runs under explicit revisions 1 and 2. Revision 3 removes 11 postgame shots and
100 PGCR dealt-damage points versus revision 1; final kills/deaths and the full
84,367-tick recording survive. Its viewer artifact is byte-identical to revision
2 (`9afc68ab2f55830b6e2d697560292e5649ab83495d4c12d64c1ddfe8323a93a5`).
Pretty-printed offline callbacks measured 186,278 to 237,301 bytes; these are
local evidence, not Lambda performance or hosted browser acceptance claims.

Private evidence: `L:/tmp/halospawns-h1-native3-20261009`, including build/publish,
plan/apply, test logs, offline callbacks and live health. Release commands:

```powershell
.\scripts\publish-h1-film.ps1 dev -Tag native-analytics3-20261009-r1 -EngineRoot .build/h1-film-9c8c68566d1b4e57b571201bc6c57035 -PreviousRegistry L:/tmp/halospawns-h1-native3-20261009/previous-registry.json -BuildOnly
.\scripts\publish-h1-film.ps1 dev -Tag native-analytics3-20261009-r1 -EngineRoot .build/h1-film-9c8c68566d1b4e57b571201bc6c57035 -PreviousRegistry L:/tmp/halospawns-h1-native3-20261009/previous-registry.json
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' test -no-color
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:/bens_stuff/projects/halospawns-infra/components/terraform/map-processing' apply -no-color dev-map-processing.planfile
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
```

Changed files: `stacks/dev.yaml`; `encoder/src/{main,analytics,native}.rs`;
`{analytics,cloud,recorded}.py`; `convert.mjs`, `runtime/convert.mjs`; job,
completion and native-product schema snapshots; `tests/test_{cloud,native,recorded}.py`;
`tools/{snapshot-api-contract,verify-api-products,verify-cloud}.py`; compatibility,
README, deployment, migration and handoff documentation. No API/frontend runtime
file was changed by this release.

### Existing game and remaining gates

No upload or hosted reparse was submitted. The existing game
`3274e229-70d5-469d-b45e-f71dc1f621ce` still needs an authenticated admin request:

```text
POST /v1/admin/replays/e55ffeee-54c5-4763-afce-a9948c75edcd/reprocess
```

```json
{"mode":"full_reparse","h1film_analytics_revision":3,"reason":"H1 native analytics and match-only statistics"}
```

Preserve the original exporter and selected viewer target by omitting exporter
selection. Existing source/map pins and attempt fences remain authoritative.
No permanent admin session was available here. The current frontend request
builder drops revision fields, so its ordinary full-rebuild button alone does
not select revision 3. The owning frontend follow-up is
`20261009-infra-svelte-h1film-reparse-revision-selector` in its `HANDOFFS.md`.
Do not bypass admin authorization or repin the stored conversion directly.

After that bounded reparse, verify scoreboard/native graphs and forward/backward
tail seeking at both viewer rates. Glass, active camo, item runtime state, exact
end-update attribution, rockets fired, headshots and streaks remain separate
retained-exporter work. Do not roll back to the old intake image while v2/revision-3
jobs are outstanding; it cannot process that contract. Coordinate pending jobs
with the API before a rollback, or publish a compatible corrective release.

## Match-only analytics implemented 2026-10-09

Historical local milestone, superseded by the revision-3 deployment above. At
this milestone the worker remained `intake-20261008-r1`. The user requested playable postgame without contributing
to match statistics/events. H1 may also expose richer/alternative native
statistics, not only Xbox-equivalent fields; source-specific API/UI work remains
in the parity handoffs.

The encoder freezes match counters/events and clips the private analytics
sidecar while preserving every viewer tick. Final engine-gated scores survive;
ungated shots/damage/pickup counts stop at the preceding snapshot. End-marker
occupancy is excluded. This conservative 120 Hz cutoff does not resolve action
ordering inside the ending update; exact sub-tick hooks remain future work.
Films without an observed end retain their observed coverage. Boundary details
and partial-film behavior: `COMPATIBILITY.md`.

New output carries analytics revision 2, independent of viewer revision 2.
API locally accepts revisions 1 and 2, bounds revision-2 graph keys to match
coverage, and preserves old reads/completion retries. No simulation profile,
WASM/glue bytes, immutable viewer contracts or aggregate eligibility changed.

Verification:

- 36 Rust tests passed; one opt-in profiling test skipped. Boundary fixtures
  cover end ticks 0/1/3/4/5/8, partial/no-end coverage, final scores, frozen viewer
  counters, retained movement, event clipping and both output rates.
- 24 H1 Python and 12 Node tests passed. The completion schema snapshot matches
  the API model, including revision-1 defaults and revision-2 acceptance.
- All 81 production parser tests passed with a freshly built native extractor.
  Two initial default-viewer-revision failures with an older cached extractor
  disappeared after rebuilding from current source.
- 119 focused API unit tests and six isolated local PostgreSQL cases passed,
  covering persisted availability, idempotency, aggregate exclusion, stale
  reprocessing and revision-1-to-2 promotion. No shared database was used.
- API Ruff, Rust formatting and whitespace checks passed. API source-only Lambda
  packaging passed; it is not a dependency/native-wheel release ZIP or a Linux
  worker container build.
- Prisoner, Dread and Downrush passed all 704/630/671 recorded world hash checks
  with zero hash/seed mismatches and complete 120/30 Hz readback. Comparison
  against retained artifacts verifies all gameplay state unchanged except match
  statistics. Whole-file hashes intentionally change for corrected stats/events;
  local historical `recordedAt` values also differ and are not UTC evidence.
- Prisoner retains 84,367 viewer ticks (703.058333 seconds), with match end at
  tick 77,811 and 19,453 analytics samples. Final shots are 282/245/296/279,
  removing 11 postgame shots. Slot 3 damage dealt is 4,666 instead of 4,766;
  kills/deaths and the 40-50 score are unchanged. Events fall from 968 to 958.
  Native/Python analytics and shared finalization agree offline.

Evidence: `L:\tmp\halospawns-h1-postgame-20261009`, including conversion reports,
complete artifact readback, `comparison.json`, Dread/Downrush comparison reports,
`compare_artifacts.py`, `prisoner-reconciliation-fresh/` and a source packaging
smoke ZIP. No private source/map/engine or generated product is committed.

Primary commands from infra, using the configured Python SDK:

```powershell
cargo test --locked --manifest-path lambda/h1_film/encoder/Cargo.toml --target-dir .build/h1-encoder
cargo fmt --check --manifest-path lambda/h1_film/encoder/Cargo.toml
npm --prefix lambda/h1_film test
.\.venv\Scripts\python.exe -m unittest discover -s lambda/h1_film/tests -q
cargo build --locked --release --manifest-path lambda/h1_film/encoder/Cargo.toml --target-dir .build/h1-encoder
cargo build --locked --release --manifest-path lambda/replay_parser/native/Cargo.toml --target-dir .build/h1-encoder
$env:REPLAY_EXTRACTOR_TEST_BINARY = 'L:/bens_stuff/projects/halospawns-infra/.build/h1-encoder/release/replay-extractor.exe'
.\.venv\Scripts\python.exe -m unittest discover -s lambda/replay_parser/tests -q
node lambda/h1_film/convert.mjs --film 'L:/tmp/halospawns-h1-parity-20261009/source.h1film' --assets 'L:/bens_stuff/xbox mod/Games/H1 Performance Build 2.0 Beta 3' --engine 'L:/tmp/halospawns-h1-film-wasm-20261004/h1-film.js' --encoder .build/h1-encoder/release/h1-film-encoder.exe --trusted-local --analytics --output 'L:/tmp/halospawns-h1-postgame-20261009/prisoner'
.\.venv\Scripts\python.exe lambda/h1_film/tools/reconcile.py --conversion 'L:/tmp/halospawns-h1-postgame-20261009/prisoner' --film 'L:/tmp/halospawns-h1-parity-20261009/source.h1film' --extractor .build/h1-encoder/release/replay-extractor.exe --output 'L:/tmp/halospawns-h1-postgame-20261009/prisoner-reconciliation-fresh'
```

Dread/Downrush used the same converter options with their retained source films
and separate outputs. API tests used isolated `uv run --no-project` with the
configured infra SDK and `--with` the API's `[dev]` package: `pytest
tests/unit/test_h1films.py tests/unit/test_h1film_routes.py
tests/unit/test_h1film_map_reviews.py -q`. PostgreSQL used
`HALOSPAWNS_TEST_POSTGRES=1` and `pytest tests/integration/test_h1films_postgres.py
-k 'full_completion_persistence or reprocess_fences' -q`.

Changed runtime files: `encoder/src/main.rs`, `encoder/src/analytics.rs`,
`runtime/convert.mjs`, `analytics.py`, `cloud.py`, the completion schema snapshot,
plus tests/docs. API changes: `schemas/h1films.py`, `services/h1film_ingest.py`,
tests/docs. Svelte only has an updated handoff; no frontend implementation yet.

Release order: publish compatible API code, build/test a new immutable worker
image with every retained engine, review focused/full dev plans, then apply the
reviewed H1 image update. Full-reparse the existing game to repair stored stats,
graphs and spatial products together, then verify hosted scoreboard/graphs/tail
seeking. Viewer-only rebuild cannot repair stored match statistics.
No Terraform component/resource, stack pin, secret, hosted data or prod change
was made. No plan/apply or cloud reprocessing command ran; no AWS session was
needed. Container publication and hosted browser/reparse acceptance remain open.

## Dev preview enabled 2026-10-09

The user's explicit request to enable flags for their single-user dev environment
supersedes the earlier requirement to wait for all acceptance gates in dev only.
It does not approve maps, waive identity/hash validation, complete the acceptance
handoffs or authorize prod activation.

- API `H1FILM_UPLOADS_ENABLED=true`, `H1FILM_PROCESSING_ENABLED=true`.
- Provisional API limits: 536,870,912 bytes (512 MiB), 432,000 source ticks
  (60 minutes at 120 Hz), 4 players. These match the unchanged worker ceilings;
  actual Lambda cold/warm/headroom measurements remain outstanding.
- Worker concurrency 1; SQS mapping Enabled, batch 1. Existing immutable image
  `intake-20261008-r1`, resources, IAM, source retention and validation unchanged.
- The existing code updater configuration-promoted `live=172 -> 173` with
  unchanged application code SHA-256. No new API artifact/image was published.
- `app-api`: planned/applied **1 add / 3 updates / 1 destroy**. The replacement
  is the configuration-invocation bookkeeping resource, not a Lambda replacement.
  `map-processing`: **0 adds / 2 updates / 0 destroys**, only H1 concurrency
  and its mapping. All other dev components were no-op; final full plan is no-op.
- Verification: 14 app-api and 5 map-processing mocked Terraform tests pass;
  live flags/limits, worker image/concurrency/mapping, empty queue/DLQ verified.
  Health 200, unsigned ingest and unauthenticated admin reads 401. A correctly
  signed read-only resolver probe for a nonexistent scenario returns
  `404 missing_map`, passing the enabled gate without a write.
- No film upload/conversion/reprocess or map approval was submitted. Approve
  compatible maps via the user's admin UI before expecting film resolution.
  No schema, workflow, credential, Xbox consumer or prod change; no AWS blocker.

Implementation change: `stacks/dev.yaml`, `app-api.h1_film` and
`map-processing.h1_film`. Commands from the infra repo root:

```powershell
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\app-api' test -no-color
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' test -no-color
.\scripts\plan.ps1 dev app-api
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\app-api' apply -no-color dev-app-api.planfile
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' apply -no-color dev-map-processing.planfile
.\scripts\plan.ps1 dev
```

Generated plan/apply logs: `.build/h1-enable-*-20261009.log`. Saved plans were
inspected for exact resource/settings scope before apply. The initial test
commands using a forward-slash `-filter` selected zero tests on Windows; the
unfiltered commands above reran both complete component suites successfully.
The existing foundation audit intentionally expects dormant controls and is not
an enabled-state acceptance check. Do not restore zero concurrency merely to
make that historical audit pass.

Rollback, if requested: set both API flags false and apply `app-api` through
the updater, then set the H1 mapping false/concurrency zero and apply
`map-processing`. Preserve map approvals, source pins and completed artifacts.

## Dev intake wiring deployed 2026-10-08

The user cleared this infra phase while the API/frontend dev releases were in
progress. This supersedes the health-only foundation described below; it does
not imply that the remaining activation gates have passed.

| Setting | Historical 2026-10-08 value (enablement above supersedes gates) |
| --- | --- |
| Account / region | `halospawns-dev` / `283279960672` / `us-east-1` |
| Function / image | `halospawns-h1-film-dev` / `intake-20261008-r1` |
| Image digest | `sha256:9d353a97efc497f58dc9db92f39e2b07e3f59f509e00c1079bd2c5cae501354c` |
| Resources | 3,008 MiB memory, 8,192 MiB temp, 900-second timeout |
| Worker gate | Intake mode configured; reserved concurrency **0** |
| Mapping gate | **Disabled**, batch 1, partial batch failures |
| API gates | `H1FILM_UPLOADS_ENABLED=false`, `H1FILM_PROCESSING_ENABLED=false` |
| Queue | `https://sqs.us-east-1.amazonaws.com/283279960672/films-processing-queue` |
| SNS topic | `arn:aws:sns:us-east-1:283279960672:films-uploaded-topic` |
| DLQ | `films-processing-dlq`, redrive after 4 receives |
| Queue timing | 5,400-second visibility, 7-day retention |
| Source / bucket | `films/unprocessed/` in `uploads-dev-283279960672` |
| Derived products | Private `films/derived/`; viewer/spatial use existing `replays/derived/` contracts |
| HMAC identity | `h1-film` |
| HMAC parameter | `/halospawns/dev/app-api/trusted-clients/h1-film/hmac-secret` |

The HMAC parameter was absent and was externally seeded as a standard-tier
`SecureString` with `alias/aws/ssm`. Its value was never printed or supplied to
Terraform. The path above replaces the API handoff's earlier proposed
`trusted-services/.../hmac` path and follows existing infra conventions.

`uploads-ingest` owns the disjoint S3/SNS/SQS route and alarms. Film source
versions are exempt from the generic noncurrent unprocessed-object expiration;
the worker neither moves nor deletes them. CDN access was not broadened.
`app-api` supplies exact film upload/version-download, queue-send and SSM
permissions plus JWT-free POST `/v1/ingest/h1films/prepare` and
`/v1/ingest/h1films/resolve-map`. These routes still require application HMAC.
The existing code updater configuration-promoted API `live=170` from `169`.
Both unsigned probes returned `401 unauthorized`; both signed probes returned
`403 capability_disabled`. No source upload, job, DB mutation or conversion
was part of these probes. API admission limits remain unset while disabled.

`map-processing` owns the image update, disabled mapping and scoped worker IAM:
versioned film/raw-map reads, derived-product writes/manifest reads, bounded
viewer-prefix listing, films queue consumption, exact HMAC parameter read and
its own logs. There is no input write/delete, database credential, function URL
or invoke policy. Xbox/map/renderer consumers remain enabled and unchanged;
the Xbox image stays `first-person-r2-default-20260928`.

### Map review access applied 2026-10-09

Handoff `20261008-api-infra-h1film-map-review-access` is implemented in dev.
`app-api/data.tf` adds only `s3:GetObject` and `s3:GetObjectVersion` on
`arn:aws:s3:::uploads-dev-283279960672/maps/unprocessed/*` to the API execution
role. It depends on H1 contract adoption, not upload/processing activation.
There are no new listing, write, delete, credential, environment or gateway
permissions. Admin candidate/history/preview/approval continue through the
existing JWT-required default route.

The focused and aggregate pre-apply plans showed exactly **0 add / 1 change /
0 destroy**, an in-place API inline policy update. The five other components
were no-op. Apply matched that plan; focused and full post-apply plans are no-op
in all six components. API `live=171` and its code hash were unchanged; no
publication or alias promotion was necessary for a shared execution-role policy.
Both API H1 flags remain false, the worker mapping disabled and concurrency zero.
The expired dev SSO session was renewed; no remaining AWS/profile blocker.

Validation: all 14 app-api Terraform tests pass, including disabled-capability
review access, the exact action/resource scope, no grant without H1 adoption,
and no new admin JWT exceptions. Live role-policy inspection and IAM simulation
allow both raw-map read actions. They deny bucket/version listing, raw-map
delete/version-delete/ACL/tag mutation, reads/writes of failed or similarly
named unrelated prefixes, and another bucket. Existing map-upload PutObject
permission predates this change and was deliberately preserved.

Historical storage observation: an operator read-only S3 listing returned
**zero current objects** under `maps/unprocessed/`. A sampled staging key,
`maps/unprocessed/0c142af0-161b-4b7e-8e4b-e021dc81276c-temple.map`, has a latest
delete marker. Current HEAD returned 404; HEAD of version
`oKq5KQ4G2gwYBbhgziQ3DRFrfCNtmn7t` returned 78,000,644 bytes. These HEADs used
the dev operator identity; API-role access was checked with IAM simulation,
not an authenticated admin UI request. The user owns the approval smoke.

Correction (2026-10-09): staging deletion is expected. Normal processing copies
the original to `maps/processed/<upload_id>/<original-filename>.map`, registers
that key as `map_files.file_role = 'original'`, then deletes the upload staging
key. The metadata `original_s3_key` is historical, not the review source. A
subsequent read-only database/operator HEAD audit found all 40 Beta 3 catalog
originals readable under `maps/processed/`, with current immutable versions and
catalog-matching sizes. No recovery/reupload or catalog rewrite is needed;
HEAD did not verify hashes, geometry or live API-role/admin-session access.

At this access-only checkpoint, the API staging-only restriction was corrected
locally pending release. Current processed-object reads already existed, but
exact-version inspection still needed processed-prefix `s3:GetObjectVersion`.
The worker already accepted and could read these versions. Completed follow-up:
`20261009-api-infra-h1film-retained-map-sources` in `HANDOFFS.md`.

Lifecycle is unchanged by this access-only apply (7-day unprocessed noncurrent
expiry / 30-day processed noncurrent expiry). Durable retention must protect
the **processed original** versions pinned by H1 bindings.
`pipelines.maps.preserve_source_versions` suppresses only unprocessed expiry,
not the independent processed rule. The retained-source apply below resolves
processed-original retention without restoring/copying/reuploading objects or
seeding approvals.

Exact plan/apply commands from the repo root:

```powershell
.\scripts\plan.ps1 dev app-api *> .build/h1-map-review-app-api-plan-20261009.log
.\scripts\plan.ps1 dev *> .build/h1-map-review-dev-preapply-20261009.log
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\app-api' apply -no-color dev-app-api.planfile *> .build/h1-map-review-app-api-apply-20261009.log
.\scripts\plan.ps1 dev app-api *> .build/h1-map-review-app-api-postapply-20261009.log
.\scripts\plan.ps1 dev *> .build/h1-map-review-dev-postapply-20261009.log
```

Changed code/test files: `components/terraform/app-api/data.tf` and
`components/terraform/app-api/tests/asset-delivery.tftest.hcl`. The migration
log and both repos' handoffs record completion and the corrected source contract.
No worker image, lifecycle, source object, map approval, Xbox consumer or prod
resource was changed.

### Retained map sources applied 2026-10-09

Handoff `20261009-api-infra-h1film-retained-map-sources` is complete in dev.
Normal review sources are the catalog's original-role files under
`maps/processed/<upload_id>/<original-filename>.map`, not deleted staging keys.
The API's existing H1 inspection statement now covers both configured processed
map assets and legacy `maps/unprocessed/*`. The effective new permission is
processed-prefix `s3:GetObjectVersion`; current reads already existed. There is
no suffix restriction, so mixed-case `.MAP` remains supported. The other 15
policy statements, gateway routes, environment and credentials are unchanged.

Retention decision: `pipelines.maps.preserve_processed_versions: true` in dev
suppresses both generated processed-map lifecycle rules: noncurrent expiration
and expired-delete-marker cleanup. The new per-pipeline option defaults to
false, preserving other stacks' existing behavior. All existing and future
versions under `maps/processed/` are exempt from lifecycle expiration, including
originals, GLBs, JSON and screenshots. S3 lifecycle filters do not offer a file
extension suffix selector; keeping this existing prefix requires no object
retagging, copying or catalog migration. See
[AWS lifecycle filters](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-filters.html).

This deliberately retains old derived assets too: storage now grows with
overwrites/reprocessing instead of reclaiming those versions after 30 days.
Any later selective cleanup needs a coordinated pin-aware retention contract.
This is lifecycle protection, not Object Lock: it does not prevent authorized
explicit version deletion or recover previously expired objects. Legacy staging
noncurrent expiry stays at 7 days; existing staging-only preservation does not
protect processed originals. Do not treat legacy staging pins as durably
retained without a separate review. The initial 40-map Beta 3 batch uses retained
processed sources.

Reviewed plans and applies each changed **0 add / 1 update / 0 destroy** in
`uploads-ingest` and `app-api`, respectively. The full pre-apply plan had no
other resource changes. A concurrent API release advanced version `171 -> 172`;
the API apply only refreshed that output and changed the shared role policy,
with no code publication or alias promotion. Focused post-apply plans and the
final six-component dev plan have zero resource or output changes.

Validation:

- All 14 app-api and 9 uploads-ingest Terraform tests pass. Mocked apply checks
  the resolved lifecycle, including ancestor/child-prefix expiry overlap, and
  verifies default and staging-only preservation remain backward-compatible.
- Live lifecycle comparison removed exactly `maps-processed-retention` and
  `maps-processed-expired-delete-markers`; all other 21 rules are identical.
  No enabled expiration rule overlaps `maps/processed/`; bucket versioning is
  enabled. Replay, film, failed-object, staging and multipart policies remain.
- Live role inspection and 28 IAM action/resource simulation decisions pass:
  current/versioned processed and legacy reads (including uppercase `.MAP`),
  existing GLB reads and legacy upload writes; denials for processed mutations,
  bucket/version listing and unrelated prefixes/buckets. No extra grants added.
- Operator current and exact-version HEAD of the retained Temple original
  returned unchanged version `5TtpO_p2iMlr6EtV6nFkxWfqQTqwSw7s`, 78,000,644 bytes.
  The historical staging version above is also still readable. These are
  operator HEADs plus role simulation, not live admin-session acceptance or
  raw-byte/hash/geometry verification. The API-owned audit of all 40 catalog
  originals remains separate evidence; no source or catalog was changed here.
- Anonymous CloudFront HEAD of the existing Temple GLB is 200 (20,595,848 bytes);
  its original `.map` is still 403. The worker's live read-only audit passes
  unchanged: image `intake-20261008-r1`, scoped version reads, disabled mapping,
  concurrency zero, no function URL or invocation policy. API `live=172` has
  both H1 flags false and the default route remains JWT-required.

No AWS/profile/session blocker remains. API/frontend release verification and
the user's hosted admin preview/approval smoke remain separate; echo the
server-filled preview unchanged, never reconstruct a staging path. No approvals,
film jobs, engine releases, object restores or prod changes were made.

Exact plan/apply and audit commands from the repo root:

```powershell
.\scripts\plan.ps1 dev uploads-ingest *> .build/h1-retained-maps-uploads-plan-20261009.log
.\scripts\plan.ps1 dev app-api *> .build/h1-retained-maps-api-plan-20261009.log
.\scripts\plan.ps1 dev *> .build/h1-retained-maps-dev-preapply-20261009.log
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\uploads-ingest' apply -no-color dev-uploads-ingest.planfile *> .build/h1-retained-maps-uploads-apply-20261009.log
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\app-api' apply -no-color dev-app-api.planfile *> .build/h1-retained-maps-api-apply-20261009.log
.\scripts\verify-h1-film-foundation.ps1 -Tag intake-20261008-r1 -Mode intake *> .build/h1-retained-maps-worker-audit-20261009.log
.\scripts\plan.ps1 dev uploads-ingest *> .build/h1-retained-maps-uploads-postapply-20261009.log
.\scripts\plan.ps1 dev app-api *> .build/h1-retained-maps-api-postapply-20261009.log
.\scripts\plan.ps1 dev *> .build/h1-retained-maps-dev-postapply-20261009.log
```

Changed implementation files: `components/terraform/app-api/data.tf`, its
`tests/asset-delivery.tftest.hcl`, `components/terraform/uploads-ingest/locals.tf`,
`variables.tf`, its `tests/asset-delivery.tftest.hcl`, and `stacks/dev.yaml`.
Documentation: this runbook, root migration log/handoffs, and the API repo's
handoffs, roadmap and map-review contract. Local generated audit evidence is
under `.build/h1-retained-maps-*20261009*`; no generated plans are committed.

### Runtime and validation

`worker.py` / `cloud.py` accept only the configured SQS/SNS origin or pinned API
job schema, verify version/size/hash/envelope/profile, and call API prepare to
obtain the immutable raw-map/engine/job identity. They reuse the unchanged
production parser, revision-2 container assembler, immutable product writer,
spatial writer and completion-persistence implementation. Only the 120 Hz
playable artifact is uploaded; the 30 Hz compact is generated locally for
cross-rate verification, and site analytics remain 30 Hz. Both viewer-only
and full-reparse callbacks carry the API's typed proof and generation fences.

Downloads, SDK/HTTP waits, logs, workspace and conversion process groups are
bounded; conversion reserves 180 seconds for finalization. Child environments
omit AWS/HMAC credentials and loader injection variables. Pinned Node glue uses
explicit filesystem permissions; a narrow compatibility preload exposes public
`fs.constants` without granting arbitrary `process.binding` access. These are
least-privilege controls, **not an OS security sandbox**. Lambda does not provide
the local test's network namespace isolation. Broader hostile-input/resource
testing remains an admission gate; there is no arbitrary command/path API.

The closed viewer manifest requires a `recordedAt` value although films have no
authoritative UTC. The worker uses deterministic sentinel
`1970-01-01T00:00:00Z` solely for that format constraint. `game.started_at` and
`ended_at` remain null, and availability marks UTC unknown. Frontend must not
present the sentinel as a real date or infer recording UTC from filename/mtime.
All H1 analytics remain partial and excluded by API policy from shared aggregates.

Validation passed:

- 21 H1 Python, 81 production parser/native tests in the new image, 12 Node,
  33 Rust tests (one opt-in profiling test ignored), and 26 Terraform tests
  across `uploads-ingest`, `app-api` and `map-processing`.
- Terraform validation, Ruff `E9,F,I`, PowerShell syntax, `git diff --check`,
  retained-engine audit and non-root/read-only Lambda-runtime health/rejection.
- Real Dread/Downrush offline worker runs: exact versioned local S3/API stand-ins,
  real engine/encoder/parser/finalizer, all three product modes, and persisted
  completion retries through bootstrap and direct jobs without reconversion.
  All resulting jobs/completions validate against actual API Pydantic models;
  graph/spatial builders pass. These fixtures contain fake identities and must
  never be POSTed to dev.
- Read-only AWS audit confirms digest, environment, scoped IAM, disabled mapping,
  zero concurrency and no URL/invoke policy. Films queue has zero visible or
  in-flight messages. Final aggregate dev plan is no-op in all six components.

Local smoke evidence (two CPUs, 3,008 MiB Docker limit, read-only root, non-root,
network disabled; not AWS timing or whole-container peak memory):

| Measurement | Dread | Downrush |
| --- | ---: | ---: |
| Source ticks / clean hash checks | 75,584 / 630 | 80,430 / 671 |
| Conversion plus full readback, seconds | 134.71 | 94.09 |
| Whole harness, seconds | 139.52 | 100.33 |
| Sampled conversion process-group peak RSS, MiB | 337 | 343 |
| Initial-job workspace, MiB | 583 | 618 |
| Final 120 Hz viewer bytes | 111,272,685 | 115,780,384 |
| Spawn points / valid spatial events | 63 / 192 | 23 / 165 |

The whole harness includes one conversion, assembly for all three product modes
and completion retry checks, not three complete conversions. Network/cold-start
latency and AWS finalization remain unmeasured. Both runs retain clean simulation
hashes and cross-rate state equality. Canonical upload IDs and the UTC sentinel
change container manifest hashes, so these assembled products are not claimed
byte-identical as whole files to the older native-reference containers.
Private evidence: `L:\tmp\halospawns-h1-layout-20261008\cloud-dread-release` and
`cloud-downrush-2`. Dread used the final image without a runtime-code overlay;
Downrush used the same runtime source with a local test overlay. Compressed
published image size: 272,556,295 bytes. Original pinned engines were not rebuilt.

### Commands and plan results

Exact successful deployment commands from the repo root (all dev):

```powershell
.\scripts\plan.ps1 dev uploads-ingest
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\uploads-ingest' apply -no-color dev-uploads-ingest.planfile
& 'L:\bens_stuff\projects\halospawns-infra\.venv\Scripts\python.exe' scripts/ssm-secret-tool.py --profile halospawns-dev --region us-east-1 --expected-account-id 283279960672 --parameter-name /halospawns/dev/app-api/trusted-clients/h1-film/hmac-secret --description 'Dev H1 film worker to app API HMAC' --environment dev --generate-bytes 32
.\scripts\plan.ps1 dev app-api
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\app-api' apply -no-color dev-app-api.planfile
.\scripts\publish-h1-film.ps1 -Tag intake-20261008-r1 -EngineRoot 'L:\tmp\halospawns-h1-layout-20261008\bundle\engines' -PreviousRegistry 'L:\tmp\halospawns-h1-layout-20261008\foundation-registry.json'
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev *> .build/h1-dev-preapply-20261008.log
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' apply -no-color dev-map-processing.planfile
.\scripts\verify-h1-film-foundation.ps1 -Tag intake-20261008-r1 -Mode intake
.\scripts\plan.ps1 dev *> .build/h1-dev-postapply-20261008.log
```

| Component | Reviewed plan | Actual apply |
| --- | --- | --- |
| `uploads-ingest` | 9 add / 5 change / 0 destroy | 9 add / 1 change / 0 destroy; four computed policy reads resolved unchanged |
| `app-api` | 4 add / 4 change / 1 destroy | Same; replacement is configuration-invocation bookkeeping, not API destruction |
| `map-processing` | 2 add / 1 change / 0 destroy | Same; only H1 IAM/mapping/function |

An initial aggregate plan stopped before the new uploads remote-state outputs
existed; it made no changes. A first API plan unnecessarily replaced a managed
policy attachment due to an overly broad dependency; it was not applied, and
the dependency was removed before the reviewed plan above. The pre-apply full
plan then showed only the H1 processing changes, with the other five components
no-op (renderer version output refreshed from a concurrent release). Final
post-apply full planning is entirely no-op. No state manipulation or prod
operation was performed. No AWS/profile/session blocker remains.

Main changed files: `cloud.py`, `worker.py`, Dockerfile, runtime permission/
inspection modules, API schema snapshots/fixtures, verification tools/tests,
`components/terraform/{uploads-ingest,app-api,map-processing}`, `stacks/dev.yaml`,
the read-only audit script and cross-repo handoffs. Shared Xbox runtime code was
not changed. API/frontend application deployment remains owned by those repos.

### Remaining acceptance work

Read-only readiness audit on 2026-10-09 verified corrected API `dbd7822` as
`live=172` and frontend site/admin review `4f2f95d` deployed (runs `37886797287`
and `37885702044`, respectively). The migration and three H1 RLS tables are
present. The 40 Beta 3 candidates are catalog-ready, but there are zero reviewed
bindings, H1 uploads, conversions, completions and replay rows. Current/versioned
map-read IAM and processed-version lifecycle retention pass live checks.
The pinned intake audit passes with zero concurrency/disabled mapping; queue
and DLQ are empty. Both API flags remain false and measured limits unset.
That audit preceded the explicit dev enablement above. Deployment and dev flags
are now complete, but the following validation remains before broader rollout:

1. Obtain API/frontend readiness and existing revision-2 browser acceptance;
   verify artifact-bound 120/120/30 clocks, same-session 120 -> 30 -> 120, and
   unknown UTC/partial analytics behavior on desktop/mobile.
2. Review exact hosted map IDs/releases, original S3 versions/hash/size and
   corrected GLB hashes through API `POST /v1/admin/h1film-map-bindings`. No local
   test UUID or filename-only lookup establishes a hosted binding. Processed
   version-read IAM and durable lifecycle retention are deployed under
   `20261009-api-infra-h1film-retained-map-sources`; normal originals and all
   derived versions under `maps/processed/` no longer expire. Legacy staging
   noncurrent versions still expire after 7 days and need separate retention
   review if selected. Compatible API/frontend releases are verified; complete
   the user's hosted preview/approval smoke. HEAD does not prove geometry or
   source hashes. No approval has been seeded by this infra work.
3. Measure actual Lambda cold/warm duration, memory, temp and finalization
   headroom using reviewed inputs, plus partial/non-Slayer/hostile-input fixtures.
   Refine API and worker size/tick/player limits from those measurements,
   no larger than 512 MiB / 432,000 ticks / 4 players. Current API/worker ceilings
   are explicitly provisional for the user-authorized dev preview, not measured.
4. Coordinate a bounded test on the enabled single-worker dev path. Verify
   bootstrap/full completion, canonical
   owner download, DB/graph/spatial reads, browser playback, both admin modes,
   stale/duplicate completion, SQS drain and DLQ monitoring. Record that evidence
   before broader rollout; do not submit Xbox rebuilds to test this path.
5. Keep semantic availability exclusions until their evidence is reconciled;
   retain every supported engine and old job/map pin in later releases. Prod
   requires separate authorization and its runbook prerequisites.

## Dev foundation deployed 2026-10-08

Historical first stage, superseded by the intake wiring above. Values and
commands in this section describe the earlier foundation release, not current IAM.

- Account/region: `halospawns-dev` / `283279960672` / `us-east-1` only.
- Function: `halospawns-h1-film-dev`, Image / x86_64, Active / Successful.
- Private ECR: `halospawns-h1-film`, immutable release tag
  `foundation-20261008-r1`, resolved and pinned by Terraform to
  `sha256:8254713c182746576db0c192f097365e7f81b0a7113cc24ed5428564cbb7e2c9`.
- Runtime: 3,008 MiB memory, 8,192 MiB `/tmp`, 900-second timeout.
  AWS rejected the initial 4,096 MiB request with this account's 3,008 MiB
  memory cap; no quota increase was requested. Actual Lambda resource/time
  benchmarking remains pending.
- Reserved concurrency is **zero**, with no provisioned concurrency, source
  mapping, function URL, invocation policy, schedule or upload notification.
  No H1 queue exists yet. No application producer or API configuration changed.
- Execution IAM permits only CreateLogStream/PutLogEvents for its own 14-day
  log group. There is no S3, SQS, SSM, API secret or database access.
- The image contains the pinned Beta 3 WASM/glue, current Linux static encoder
  and local Node conversion tools. It omits game maps/source and the Python
  finalizer. The health-only handler rejects all job/record/path-bearing events.
  It cannot process uploads even if someone manually raises concurrency.
- Terraform owns releases directly. The existing ZIP code updater was not
  modified and cannot publish this container. Prod is disabled by default and
  explicitly rejected by the foundation resource guard.

This stage is intentionally independent of the ordered **activation** work
below. Enabling ingestion still requires the API job/map contract, security
hardening, shared finalization, reconciled analytics/availability, viewer
readiness, dedicated queue/DLQ/routing and narrowly scoped credentials. Keep
the future input prefix disjoint from `replays/unprocessed/`.

Validation:

- Eleven Node tests passed, including fail-closed job rejection; PowerShell
  syntax and Terraform validation passed.
- Pinned engine-retention audit and Linux executable health passed at image
  build time. Local Lambda runtime-interface tests passed on a read-only root
  filesystem as a non-root user, including job/extra-field rejection.
- Both films ran through this exact image locally with networking disabled.
  All four compact outputs (Dread/Downrush at 30/120 Hz) are SHA-256 identical
  to the existing native references; 630/671 world-hash checks, zero mismatches.
  Both private 30 Hz analytics sidecars were generated. The runs took 84.38 /
  56.04 seconds total with a two-CPU Docker limit and Windows bind mounts;
  these are packaging checks, **not** AWS performance measurements.
- `scripts/verify-h1-film-foundation.ps1 -Tag foundation-20261008-r1` confirms
  the actual AWS digest, zero concurrency, no mappings/URL/invoke policy and
  log-only IAM. No AWS film conversion or pipeline upload was performed.

Evidence: `L:\tmp\halospawns-h1-dev-foundation-20261008`.
Published compressed image size: 153,846,816 bytes. Storage remains billable;
zero reserved concurrency prevents event execution, rather than relying on
producers being absent. See [AWS concurrency controls](https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html).

Exact provisioning commands from the repository root:

```powershell
.\scripts\plan.ps1 dev ecr
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\ecr' apply -no-color dev-ecr.planfile
.\scripts\publish-h1-film.ps1 -Tag foundation-20261008-r1 `
  -EngineRoot 'L:\tmp\halospawns-h1-layout-20261008\bundle\engines'
.\scripts\plan.ps1 dev map-processing
.\scripts\plan.ps1 dev
terraform '-chdir=L:\bens_stuff\projects\halospawns-infra\components\terraform\map-processing' apply -no-color dev-map-processing.planfile
```

ECR plan/apply: 2 additions, no changes/deletions. Initial processing plan:
4 additions, no changes/deletions; apply created the role/policy/log group
before the memory-cap error. After pinning 3,008 MiB, re-ran the focused plan
and saved-plan apply: 1 addition, no changes/deletions. Existing consumer
resources were no-op. Pre-apply aggregate dev planning found only H1 resource
additions and unrelated API output drift `app_lambda_function_version`
`164 -> 168`, which was not applied. Final focused `map-processing` and full
dev plans have zero resource actions: `ecr`/`map-processing` and the other
foundation components are no-op, with only that unchanged API output drift.
No AWS profile/session blocker remains. The account memory cap was handled
with the explicit dev stack value, not an account-wide change.

The installed Atmos 1.216.0 ignored `apply --from-plan` in this session and
attempted an interactive apply, which failed at EOF without changes. Its
explicit `plan -out=...` attempt also failed argument parsing. Normal script
plans produced the expected files. After checking their JSON action lists
and dormant settings, applied those exact saved plans with native Terraform
`-chdir`. No state manipulation or unrelated apply was used.

## Deployment choice

Keep the implementation in `halospawns-infra` initially. Use a dedicated H1
worker function with the existing replay finalization implementation, rather
than duplicating that implementation in a new Node service. Its engine still
runs in Node/WASM; the intake image invokes Node and the Rust
encoder/extractor as bounded child processes. The existing Xbox worker and
its release pin should remain independent during adoption.

The worker uses an immutable container image deployed by infra,
following the existing replay-parser pattern. `map-processing` owns the
function/IAM/event mapping, `uploads-ingest` owns its input queue/DLQ/prefix
routing, and `ecr` owns its repository. Do not create a root Terraform module.
Do not put the H1 code behind an already-enabled Xbox consumer before the
source-format routing contract exists.
The applied `films/unprocessed/` prefix is disjoint from the existing
`replays/unprocessed/` S3 notification; a nested H1 prefix would still trigger
the enabled Xbox consumer. Keep that routing contract in later releases.

A separate `halospawns-replays` repository remains a useful later extraction:
move both source adapters and the shared analytics/finalizer together, or
publish the shared code as a versioned internal package. The encoder currently
includes this repo's `native/src/viewer.rs` and contract resources by relative
path; copying only `lambda/h1_film` would not be a self-contained release.
Do not fork the projection, analytics or completion-retry implementation.

The existing code updater is an S3 **ZIP** updater, not an ECR-image updater.
Using it requires a new ZIP-managed function, an artifact bucket/prefix,
GitHub OIDC publish role and `live` alias through `lambda-s3-managed` and
`lambda-code-updater`. CI uploads a versioned release ZIP only; the updater
owns publication/promotion. First prove the whole package, including any
bundled Node/Python runtime and native libraries, fits and runs on Linux.
Lambda cannot change an existing function from Image to Zip in place, and
ZIP plus layers must fit the 250 MB uncompressed limit. See
[AWS ZIP deployment](https://docs.aws.amazon.com/lambda/latest/dg/configuration-function-zip.html)
and [Lambda quotas](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html).

## Local integration implemented

`convert.mjs --analytics` now additionally writes
`candidate/analytics.30hz.json.zst`. This is a private, non-playable
intermediate, **not** the canonical uploaded replay or a viewer fallback.

- Native 120 Hz compact replay bytes and the optional 30 Hz compact bytes are
  unchanged. All six counter series are observed at 120 Hz before aggregation.
- Analytics positions use every fourth source tick, excluding dead-body
  positions. Existing 30 Hz graphs, occupancy weights and region rollups
  therefore receive their established units. A future full-rate analytics
  contract can replace this adapter without changing the engine profile.
- Final counters include a partial final four-tick interval. Initial graph
  baselines remain separate even for a one-sample film.
- Mode, variant name and teamplay are supplied to normal game/fact extraction.
  Observed match-end duration is separate from retained recording/postgame
  duration. No UTC start time or host/controller layout is invented.
- The stream omits model nodes, weapons and world objects. It is bounded to
  256 MiB raw / 64 MiB compressed, and retains at most one pending sample.
- `lambda/h1_film/analytics.py` verifies film/product hashes, simulation
  completion and map provenance, then adapts the ordinary `ParsedReplay`.
  It is included in the deployed intake image; its consumer remains disabled.
- `reconcile.py` runs both actual Xbox analytics extractors and requires
  identical semantic results. It then uses the existing container assembler,
  immutable viewer writer, spatial writer and finalization payload builder.
  AWS clients are replaced before importing the handler; writes go to local
  files, with no callbacks or database operations.
- `verify-api-products.py` validates that callback through the API's real
  `ReplayIngestRequest` and calls its graph/spatial-event builders without a DB.

## Engine and map identity

`runtime/profiles.mjs` selects an exact format/protocol/tick-rate/build tuple from
the shared `profiles/registry.json` and
pins both the WASM and Node glue hashes. The initial profile is
`h1-performance-beta3-p45-wasm-v1`: format 2, protocol 45, 120 Hz,
`2.0 Public Beta 3 - September 28 2026`. Unknown tuples fail closed. New
versions need a separate reviewed profile and their own deterministic corpus.

`--map-catalog` takes a trusted `halospawns.h1FilmMapCatalog.v1` inventory:

```json
{
  "schema": "halospawns.h1FilmMapCatalog.v1",
  "maps": [{
    "engine_profile": "h1-performance-beta3-p45-wasm-v1",
    "scenario": "dread",
    "size_bytes": 74758912,
    "sha256": "d8de6acf667e104a076a4ebbf9d1b0a028dccb8e19a2cb7a12116363a6bd9382"
  }]
}
```

Hosted bindings can additionally carry an API-owned `map_id` and reviewed
`game_release_key`. Zero or multiple matching build/name/size entries fail;
the downloaded raw cache must match the binding's SHA-256. Format 2 does not
record a cryptographic map hash: this is a reviewed catalog binding plus
clean simulation verification, not a hash recovered from the film.
Never infer a release from the shared `Invader 0.54.2.r4101` compiler string.
GLBs cannot replace the raw `.map` required by simulation.

`tools/catalog-local-maps.mjs` creates an explicitly operator-asserted test inventory
from a local build directory, checking PC v7 cache headers, scenario names,
sizes and hashes. It skips UI/bitmap/sound/localization resources, including
the build's empty `bitmaps.map`. All 40 Beta 3 playable maps were cataloged;
this did not verify their hosted database identities. Cloud raw-map resolution
uses the API-owned pinned contract, not a filename-only S3 search. Reviewed
hosted bindings and their long-term version retention still require acceptance.

## Evidence

Local evidence is under `L:\tmp\halospawns-h1-integration-20261008`.
`dread` and `downrush` contain conversions; `*-finalization` contain complete
offline callback JSON, spatial gzip, reassembled viewer files, reconciliation
reports and API-builder reports. Original film/map/native fixtures were not
modified. The original optimized encoder installation was not replaced.

| Result | Dread | Downrush |
| --- | ---: | ---: |
| Native 120 Hz states | 75,584 | 80,430 |
| Analytics 30 Hz samples | 18,896 | 20,108 |
| Canonical/native compact comparisons | Both rates byte-identical | Both rates byte-identical |
| World-hash checks, zero mismatches | 630 | 671 |
| Participant stat rows | 4 | 4 |
| Spawn coordinates | 63 | 23 |
| Graph families, each with four players | 6 | 6 |
| Valid kill/death spatial events | 192 | 165 |
| Live occupancy observations | 58,641 | 64,806 |
| Distinct 0.5-unit occupancy cells | 4,974 | 4,925 |
| Compressed analytics bytes | 1,539,642 | 1,658,773 |
| Conversion including analytics, Windows seconds | 44.19 | 30.71 |

These are local functional runs, not new AWS performance measurements.
Final-source repeat runs are in `{dread,downrush}-final-check` and
`{dread,downrush}-final-check-products`, using freshly built encoder/extractor
binaries. Both again passed byte comparisons, parser parity and API builders;
conversion pipeline times were 45.03 / 29.74 seconds. Analytics bytes and counts
were unchanged. The newer reports additionally retain initial counter baselines
and explicitly identify local-only, not-yet-hosted map resolution.
Reassembly changes the manifest replay ID to a test upload UUID, so the
reassembled site's container hash intentionally differs from the original
native-reference file. Its encoded chunks are reused.

Passing the two production extractors proves compatibility of the generated
analytics source, **not** that an Xbox capture of the same match has identical
statistics. The earlier 32-film corpus measured converter performance and
simulation, not this new analytics integration.

## Remaining data reconciliation

Do not enable general site aggregation until these definitions are reconciled
or explicitly represented as unavailable/non-comparable in the API:

| Area | Current H1 evidence | Work still required |
| --- | --- | --- |
| K/D/A, scores, suicides, betrayals | Final engine counters; all-tick deltas | Partial recordings, non-Slayer modes and score-unit fixtures |
| Shots/hits | PGCR totals; shot timeline | Match Xbox counting semantics, especially energy weapons; export per-weapon attribution |
| Damage | PGCR dealt points are rounded; taken includes self/environment damage | Export precise attacker/victim damage; reconcile Xbox attributed/vitality-clamped definition |
| Opponent matrices | Not present | Authoritative kill/death/damage attribution; never pair simultaneous counter increments by guesswork |
| Streaks/multikills | Not present | Export authoritative events/state and verify reset/window rules |
| Powerups | Camo/overshield totals | Export pickup timeline series |
| Variant | Name, mode, teams | Decode/export the full recorded variant, not a name lookup |
| Host/splitscreen | Deliberately omitted | Read original roster/machine evidence, not replay-local seats |
| Time | Relative clocks and observed match end | Authoritative recording timestamp is absent; do not turn filesystem mtime into game UTC |

References: converter `export.c` and `encoder/src/main.rs`, production
`handler.py`, API `services/replay_ingest.py` and
`repositories/replay_ingest.py`, and Xbox producer
`../xqemu-tools/xemu-tools-rs/src/events.rs`. Detailed availability is included
in offline callbacks at `metadata.h1_film.known_gaps`. Merely adding this metadata
does not establish parity. The API now enforces H1 availability/exclusion;
those exclusions must remain until the corresponding evidence is reconciled.

## Ordered rollout work

1. Continue engine analytics instrumentation and paired semantic fixtures above.
   Preserve the clean world hashes and both-rate rendering regressions.
   Re-run representative maps and partial/non-Slayer films, not only the two
   Team Slayer matches. Process deadlines, logs/disk/RSS limits, environment
   isolation and cleanup are implemented; broader hostile header/action/map
   coverage is still required. NODERAWFS/Node permissions are not an OS sandbox.
2. Verify the deployed API handoff `20261008-infra-api-h1film-ingest-contract`: source
   typing, gated presigns, version-pinned raw-map lookup, reprocess routing,
   availability and validated playback-rate metadata. Retain the original
   `.h1film` as canonical source. Do not expose it as a playable Xbox fallback.
3. Complete hosted acceptance for `20261008-infra-svelte-h1film-120hz-viewer`.
   The local harness mutates global config before mounting; hosted support
   must select and reset a session-owned rate through API metadata, with old
   Xbox assets remaining 30 Hz. Released closed manifests stay immutable.
4. Preserve the deployed private immutable Linux image's pinned engine/glue/encoder,
   shared parser and projection contracts. Keep proprietary map/source inputs
   out of public source control. Retain the H1 source adapter at the common
   finalizer boundary; do not teach the Xbox decompressor to guess at film bytes.
   Choose only 120 Hz for the normal hosted viewer output; the local dual-rate
   comparison output is not a requirement to store both representations forever.
5. Keep the deployed dedicated queue/intake **disabled** until the activation
   gates above pass. The function is 3,008 MiB memory, 8,192 MiB `/tmp`,
   900-second timeout and zero concurrency. The mapping uses batch size 1;
   activation must use bounded concurrency. Benchmark 4,096 MiB
   only after an account-limit increase is separately reviewed.
   A Docker quota of two CPUs/2 GiB is not equivalent to Lambda's CPU allocation.
   Reserve time for verification/uploads/callback persistence before the Lambda
   deadline. Measure cold/warm runs and the largest supported film in actual dev.
6. Retain version/hash-pinned downloads, immutable outputs, persisted completion
   retries, stale-attempt guards, HMAC/SSM-only callbacks, DLQ behavior and logs.
   Grant only the needed raw-map/source/derived prefixes and exact parameters.
   Keep converter-derived artifacts out of source notification prefixes.
7. For activation changes, run focused plans, then `scripts/plan.ps1 dev`.
   Publish any new pinned image before updating the function. Coordinate
   API/frontend readiness and existing revision-2 rollout gates before one
   reviewed dev upload. Verify catalog map identity, scoreboard, graphs, spatial
   and region reads, viewer timing, retry idempotency and queue drain, then
   enable bounded consumers. Prod remains separately gated by its runbook.

Standard Lambda invocation timeout is at most 900 seconds; CPU scales with
configured memory. Recheck the [AWS limits](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)
when finalizing deployment. Films outside the reviewed resource/time envelope
need rejection or a separate longer-running compute path, not repeated timeouts.

## Reproduce locally

Use the configured repo Python environment and the existing native extractor.
These commands never contact AWS. Output directories/files must be new.

```powershell
$h1 = 'L:\bens_stuff\xbox mod\Games\H1 Performance Build 2.0 Beta 3'
$out = 'L:\tmp\halospawns-h1-integration-20261008'
node lambda/h1_film/tools/catalog-local-maps.mjs --maps "$h1/maps" `
  --profile h1-performance-beta3-p45-wasm-v1 --trusted-local --output "$out/maps.json"
cargo build --locked --release --manifest-path lambda/h1_film/encoder/Cargo.toml `
  --target-dir "$out/target"
cargo build --locked --release --manifest-path lambda/replay_parser/native/Cargo.toml `
  --target-dir "$out/target"
node lambda/h1_film/convert.mjs --film "$h1/films/<film>.h1film" `
  --assets $h1 --engine 'L:\tmp\halospawns-h1-film-wasm-20261004\h1-film.js' `
  --encoder "$out/target/release/h1-film-encoder.exe" --trusted-local `
  --analytics --map-catalog "$out/maps.json" --output "$out/<new-run>"
.\.venv\Scripts\python.exe lambda/h1_film/tools/reconcile.py `
  --conversion "$out/<new-run>" --film "$h1/films/<film>.h1film" `
  --extractor "$out/target/release/replay-extractor.exe" `
  --output "$out/<new-finalization>"
```

For byte-exact native comparison replace `--trusted-local` with
`--reference <original-native-directory>`; reconciliation then independently
compares both actual compact files with that reference. The API proof script
requires the sibling API's dependencies; the infra environment alone lacks
Pydantic. This isolated command leaves the repository environment unchanged:

```powershell
uv run --no-project --python '.\.venv\Scripts\python.exe' `
  --with 'pydantic>=2.7,<3' --with 'psycopg[binary]>=3.2,<4' `
  --with 'numpy>=1.26,<3' --with 'aws-lambda-powertools>=3,<4' `
  --with boto3 --with jsonschema lambda/h1_film/tools/verify-api-products.py `
  --api ../halospawns-api --finalization "$out/<new-finalization>/finalization.json" `
  --output "$out/<new-finalization>/api-products.json"
```

## Earlier relocation validation

Before cloud intake was added, the relocated source passed these checks on
2026-10-08. Current intake tests and deployment evidence are recorded above.

- Production parser suite: 81 tests passed, including native binary checks.
- Relocated H1 analytics/profile suite: eight Python tests passed.
- H1 encoder/shared codec: 33 tests passed; one opt-in profiling test ignored.
- Film/profile/map/engine-store/source-fingerprint suite: ten Node tests passed.
- PowerShell build-orchestration test passed with a mocked compiler: distinct
  source stages, no candidate overwrite, and changed-input rejection.
- Ruff `E9,F,I` checks and infra `git diff --check` passed.
- Fresh Dread/Downrush conversions selected the retained Beta 3 engine from the
  new private bundle. Both rates matched the original native references exactly;
  analytics bytes, production-parser parity and API graph/spatial results stayed
  unchanged. Evidence: `L:\tmp\halospawns-h1-layout-20261008`.
- The relocated map catalog tool reproduced the original 40-map catalog exactly.

This cleanup reused the pinned WASM binaries. The new build helper's fingerprints,
PowerShell syntax and orchestration were tested; a full Emscripten recompilation
was not performed by the relocation. The subsequent dev foundation above
built and verified the Linux image without replacing the pinned WASM engine.

```powershell
$env:REPLAY_EXTRACTOR_TEST_BINARY = "$out/target/release/replay-extractor.exe"
.\.venv\Scripts\python.exe -m unittest discover -s lambda/replay_parser/tests
.\.venv\Scripts\python.exe -m unittest discover -s lambda/h1_film/tests
cargo test --locked --manifest-path lambda/h1_film/encoder/Cargo.toml `
  --target-dir lambda/replay_parser/native/target
node --test lambda/h1_film/tests/*.test.mjs
.\lambda\h1_film\tests\build-engine.test.ps1
```

Use the freshly built extractor: the older installed September 27 binary failed
two current default-revision tests; rebuilding from existing source resolved
both without changing the extractor implementation. Both fresh integration
binaries remain under the temporary evidence directory, leaving the original
installed converter/extractor binaries untouched.

The earlier relocation/local integration required no Terraform or AWS changes.
The subsequent foundation and disabled dev intake deployments are recorded
above; AWS conversion and hosted viewer validation remain pending.
