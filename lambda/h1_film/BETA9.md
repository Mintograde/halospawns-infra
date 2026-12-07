# Performance Build 2.0 Beta 9

The engine profile `h1-performance-beta9-p9871-wasm-v1` pins tag `beta-9` at
`79ed3f400cad7c0f19dacac77b3d1f67511aecbf`. Its source fingerprint over
13,032 files is `1aa3234dc08bbe7f5d6ac875f1e7203f7e9178d7f428e6acf21819c3330d8fa4`.
Host and embedded-client recordings use film format 3, protocol 9871, and the
recorded 30 or 120 Hz clock. The initial Beta 9 exporter, 56, introduced
analytics revision 5 and viewer revision 16. Exporter 58 retains both
revisions, adds native kill awards and verifies more embedded client
recordings. Its worker inventory contains eight profiles and 144 exporters.

## Simulation and playback

The native reference and WASM port compile the Beta 9 gameplay, team and
variant implementations from its source. Local play can record eight seats
across two displays. Each network machine can contribute four local seats.
Eight-seat input storage, first-person state, and compact world records use the
new v11 match container and revision 17 world projection. Historical match
and world revisions retain their original layouts and limits.

Team games support Red, Blue, Green and Yellow. Slayer, King and Oddball can
use three or four teams. CTF and Race use two. The export reads native team
scores and the active-team mask, retains configured empty teams, and reports
a winner only when one active team leads. FFA has zero configured teams.
The API classifies the game using its configured team count, including games
where only two teams had players. Three- and four-team games appear in game
lists and can be selected with the multi-team filter and stats category.
Default competitive statistics exclude them.

## Recorded settings

Beta 9 has 32 stored profile slots, eight local positions, two option layouts
of 13,620 or 13,624 bytes, and a 468-byte variant with 85 recorded integers.
The settings catalogue and presentation are generated from the pinned source
and shared with the API and site. They include seven default presets, team
count, teammate markers and weapon swap, vehicles, Race scoring, death indicators,
plasma pistol pushback, and per-weapon magnetism. A game's recorded settings
are compared against the matching engine and preset. The shared catalogue has
260 keys. The Beta 9 presentation has 117 setting entries and all 85 variant
fields have source-generated preset values.

## Verification

Sixteen source-generated and synthetic host and client recordings produced
byte-identical native/WASM exports over 24,951 simulated ticks and 213 recorded
state hashes. They cover both clocks, sparse four-team Slayer, three-team King,
Oddball with bots, CTF, Race, solo, eight-seat FFA, eight-seat team play, and
two network matches with embedded clients. Each network world verified 2,042
ticks and 18 hashes. A completed four-team game scored Red 1, Blue 2, Green 3
and Yellow 1. A full 16-player network match scored 2, 5, 3 and 3, and
retained the remote player's view from slot 15. Both engines produced the
same scores and winners.

A 5,400-tick bot match exercises the x86 intermediate precision of projectile
guidance. Its entire 190,131,024-byte export matches the native reference.
A synthetic host fixture retains an original unassigned client diagnostic
without inventing a player slot. An x86 layout probe verifies the recorded
pistol and sniper autoaim offsets used for client recovery. The fixture
recordings and parity reports are under `.build/beta9/fixtures/`,
`.build/beta9/parity-r3/`, `.build/beta9/parity-competitive/` and
`.build/beta9/parity-full-roster/`.

The PostgreSQL regressions exercise bot-free games configured for three or four
teams with only two teams occupied. They check the default rankings, explicit
multi-team rankings, and selectable game collection. Worker regressions cover
negative scores, ties, unoccupied teams and FFA.

## Dev release

Worker/default `20261203-r3` is active under policy 55. The parent and world
worker version 9 use image `sha256:02952f0af422169b9b890dc3b7cc4b3e53052c9a69ed382a9efff01e828be81f`.
The first live inventory passed. Candidate images r1 and r2 remained inactive.
The dev API is version 376 at `20f7844`. Both
`20261203010000_h1film_beta9.sql` and `20261203020000_h1film_beta9_recorded_clock.sql`
are applied. The second migration recognises Beta 9 exporter 56 for 30 Hz
artifacts and checks the recorded clock against the immutable conversion.

Engine settings revision 1 selects `halo1_pc_pb2_beta9`, release
`65019c1d-a572-40af-9bfe-283824910e54`. The catalogue exposes the same 92
map IDs as Beta 8. Seventy PB approvals retain their raw-map pins and audit
lineage. The existing MCC multiplayer policy supplied 22 approvals. All 160
previous host recipes and four separate client recipes remain available.

The packaged release passed 25 cases against the exported dev API 376 code.
Checks cover 75 initial, viewer-rebuild and full-reparse callbacks as well
as failure payloads and receipt serialization. The separate Beta 5 client
preparation and completion flow also passed. The six dev Terraform plans
have no resource or output changes. The worker queue and DLQ drained.

Four synthetic recordings went through authenticated dev presign, S3 intake,
worker dispatch and publication. Their five playable worlds verify 6,705
frames and 58 hashes in total. The first 30 Hz upload completed on its original
SQS delivery retry after the artifact clock migration. The four games appear
under the explicit multi-team category and add zero entries to the default
Beta 9 rankings. All 2,959 prior replay selections retain their native
statistics and viewer hashes.

Desktop and mobile Chrome checks cover the release's map list, the game,
release, map and player multi-team filters, both ranking selectors, the game
scoreboards, and the recorded defaults comparison. The 16-player game's
occupancy heatmap contains four independently selectable groups. Its combat
matrix uses the recorded teams. Derelict has no published regions, so the
Green and Yellow region selectors and an empty-team selection are covered
by component tests. The replay checks use the published CDN files and cover
paused seeks, playback, the eighth local seat and the slot 15 client view.

Frontend `20910a2` deployed to dev in
[run 47270494050](https://github.com/Mintograde/halospawns-svelte/actions/runs/47270494050).
The viewer draws Green and Yellow armor, name labels, trails and minimap
markers. Its compact HUD groups the recorded player scores at the current
tick. The published game scoreboard reports the native final team scores.
Each occupied team with two or more players can be selected for split-screen
spectating. On desktop and mobile, the eight-seat replay selected slots 2
and 6 for Green and 3 and 7 for Yellow. The site suite passed 1,049 tests,
and the viewer suite passed 2,089 with one skipped.

| Recording | Dev game | Replay |
| --- | --- | --- |
| 16 players, four teams, host and slot 15 client | [Game](https://dev.halospawns.com/games/51bc1e3f-5c9d-4ec5-9d3d-b132cdc789ab) | [Replay](https://dev.halospawns.com/viewer/replay/4ac087c0-bb43-4ba3-ab74-d38e4d20a674) |
| Eight local seats on two displays | [Game](https://dev.halospawns.com/games/3c0efb89-354d-4fbc-b45c-c7e91bb911ed) | [Replay](https://dev.halospawns.com/viewer/replay/db2ea7e0-d048-47c4-bca0-7edbe7822b50) |
| Four configured teams, two occupied | [Game](https://dev.halospawns.com/games/c6e1f0f7-54f2-4972-b920-3bc25842096b) | [Replay](https://dev.halospawns.com/viewer/replay/847d3e7c-1052-4bd9-ae14-e4535fbb50cf) |
| Completed 30 Hz match, Green wins | [Game](https://dev.halospawns.com/games/55c0b5ab-5411-4ed9-833a-5220825bb046) | [Replay](https://dev.halospawns.com/viewer/replay/b4d98efa-361a-414b-9c6e-495f6faf871a) |

Keep both migrations, the compatible API and frontend readers, the engine and
map approvals, and all prior recipes and stored generations when rolling back
new default dispatch.

## Native kill awards

Starting with Beta 9 exporter 57, the host world observes the game's own
postgame carnage report (PGCR) counter across each credited kill. Its increment
fills the existing `pistol_three_shot_kills` field with definition 3. The victim,
credited killer and source tick tie each award to its replay event. Complete
games report exact values, including zero, in scoreboards, player statistics
and records. Earlier records keep their original definitions and estimates.
A partial recording retains the observed count and its coverage.

Both the game's displayed PGCR three-shots and the new statistic count three
consecutive pistol hits by the credited killer from a full shield, without an
intervening miss. The game decides whether the fatal shot qualified.

The exporter also reads the death-weapon value computed for each native kill
feed event. Assassination (`-257`) supplies `backwhack_kills` definition 2.
Lethal stick (`-258`) supplies the new `stuck_grenade_kills` definition 1.
A marked stock sniper kill supplies a noscope verdict. The sniper and pistol
share the same marker bit, so the weapon tag is part of that check. Unmarked
sniper kills still use the existing shot-time zoom evidence. A separate feed
icon for a perfect pistol kill can coexist with the PGCR measurement without
creating an extra three-shot. Self-kills, team kills and ordinary plasma splash
kills receive no enemy-kill award. The worker exports award evidence in its
analytics sidecar and keeps the replay projection unchanged.

## Replay compatibility investigation

| Recording condition | Beta 9 handling and evidence |
| --- | --- |
| An embedded client has a blank build label, with a regular or text-backed options block | Exporter 57 permits the verified host's exact source and protocol at the client's recorded 30 or 120 Hz. The supported options sizes are 13,620 and 13,624 bytes, or 13,628 with a 468-byte variant and both recorded texts. The pinned engine must load both texts for the last layout. Generated recordings exercise both clock rates. |
| The embedded client also has a zero match ID | The engine must independently match inputs and network messages for that indexed client and recorder. Map, roster, local mask and rate still have to match. The recovered view runs on its own clock and must pass all recorded RNG and world checks. The original blank label and ID are retained. |
| The recorder repeats a remote join at frame zero | The existing native join handler already checks the live datum, team, name, quit state and zero respawn timer. Exporter 58 applies the corresponding check before enforcing the sixteen-player ceiling. A generated full-roster client with two repeats verified 2,042 frames and 18 hashes. Changing the join identity fails the check. Local joins, later joins and replacements after a quit or team change follow ordinary roster accounting. |
| An embedded network stream reaches its recorder cap, ends before the host, or fails verification | A capped track keeps the recorder's flag and failure evidence. Its verified host and other verified views remain available. A short complete client uses its own end tick. A capped sixteen-player example and the separate shorter Beta 5 client are in the release corpus. |
| A match stores shared network messages or a client needs a verified replay correction | The shared match reader calls the pinned game's restorer for RNET and checks the restored part's recorded checksum when present. The embedded-view retry uses evidence from the original perspectives to propose a correction and requires the client's own recorded checks on replay. A client whose inputs still diverge retains its failure. These paths were reviewed in source. |
| A recorder omits map size or truncates the initial header roster to eight slots | The approved map's immutable bytes and the simulated world still establish the map. Format 3 already carries up to sixteen players in its RSTR section. Full-roster Beta 9 host and client recordings exercise that path. |
| Opening equipment or FFA assignments differ from later spawns | The native port reads the recorded opening FFA assignments. The evidence-based grenade retry binds every starting inventory to its salted unit and slot, requires agreement from at least two independent embedded views and verifies the whole host again. The recorded clock, source and embedded text-settings checks now use the Beta 9 layout. These rules were audited in source. |
| Damaged compressed frames, incorrect settings or a conflicting source identity | The November Prisoner repair identified four particular flipped bits and a single player's autoaim value using that match's known originals. Its file hashes and corrected bytes are specific to that recording. A generated Beta 9 game recorded with a mismatched starting grenade loadout failed at tick 55. Recording the intended loadout in its gametype verified the full stream. Other malformed sections, conflicting nonzero IDs and world mismatches retain explicit failures. [Prisoner repair](tools/repairs/prisoner_8a25bf63.py) |

The format-2 Beta 5 roster reconstruction and the alternate Beta 6
source-commit exception remain scoped to their original recordings. Each new
protocol needs its own source and layout review before it can inherit a
blank-label exception.

## Native award release verification

The pinned native and WASM engines produced identical complete streams for
seven generated worlds spanning 12,765 ticks and 109 recorded hash checks.
The Downrush game with pistol and plasma-grenade starts recorded 11 PGCR
three-shots, one assassination and one lethal stick. A Dread game recorded
24 sniper noscopes and one three-shot. The released worker reproduced all
four totals. The initial Beta 9 King and local-eight replay payloads are
byte-identical across exporters 56 and 58. The match manifest records the new
WASM hash. Eight earlier-engine fixtures retained their complete viewer bytes
and native analytics.

The dev release archive covers 20 packaged cases, including blank labels,
text options, missing IDs, the sixteen-player repeat join and a capped client.
The worker's initial, full-reparse and viewer-rebuild callbacks passed the
deployed API for every case. The separate Beta 5 client completion also passed.
All 331 worker JavaScript tests and 134 packaged Python tests passed. The
API workflow ran 2,918 unit tests and 68 integration tests. The frontend
workflow tested both the site and viewer and deployed the dev bundle.
[API workflow](https://github.com/Mintograde/halospawns-api/actions/runs/47274921055)
and [frontend workflow](https://github.com/Mintograde/halospawns-svelte/actions/runs/47274124013).

Dev worker and default `20261204-r2` activated at policy 56 with API 378
(`ef0db03`) and world Lambda 10. Image digest
`sha256:667af0a951c228519127da659211ff79fab99ee76de1c359b6866735c9103340`
passed the deployed inventory check. Exporter 57's candidate `20261204-r1`
was published before the full-roster preflight correction. Exporter 58 in
r2 is the default. All earlier recipes remain available.

| Normal authenticated dev upload | Live result |
| --- | --- |
| [Downrush](https://dev.halospawns.com/games/8f14df38-fa6e-455f-b501-a09809d77260) | 11 exact three-shots, one backwhack and one stick. The SQL used for careers and single-match records returns the same counts as the scoreboard. |
| [Dread](https://dev.halospawns.com/games/646f7fe2-3d32-4e75-a6f3-3940a152fc9c) | 24 kill-feed noscopes and one exact three-shot. |
| [30 Hz embedded client](https://dev.halospawns.com/viewer/replay/988a21c2-c93b-45da-8128-94dd04451e8b) | A blank label, missing ID and text settings. The host and client each verified 452 frames and all four hash samples. |

All three generated recordings went through presign, S3 intake and dev
conversion. Their public API statistics match the packaged results and their
CDN downloads match the stored SHA-256. The games are selectable as multi-team
and the default leaderboard stayed unchanged. The Beta 8 and Beta 9 map sets
still match at 92 maps and the settings service exposes seven Beta 9 presets.
Desktop and mobile Chrome switched from host to the recovered client and
back while paused at tick 180, then played forward. Both views exposed all
452 recorded frames. All three uploads selected exporter 58 automatically
and recorded zero hash mismatches.
The 2,963 earlier selected dev replays retain their original artifact IDs,
viewer hashes and native analytics hashes. All six final infrastructure plans
are empty. The worker queue and dead-letter queue drained.

Frontend `b06a579` uses the recorded tick rate for the combat event list's
two-second lead-in. The 30 Hz Downrush stick at tick 2,469 opens at 2,409.
The site's game-detail links and the viewer event list use the same interval
at both 30 and 120 Hz. [Dev frontend deployment](https://github.com/Mintograde/halospawns-svelte/actions/runs/47277923980)

## Linux host projectile playback

On the Prisoner 30–50 recording, a plasma projectile's trajectory first
diverged at tick 20,028. Exporter 58 then failed the recorded host world
hash at 20,040. Beta 9's Linux server rounds the projectile's vertical
wander multiplication to single precision. Windows x86 keeps the intermediate
product in x87 through the subtraction. Exporter 59 reads the build label of
each world and uses the Linux calculation for recordings labeled `Linux server`.
The four embedded Windows recordings use the Windows calculation.

The original film and approved map reproduced on the Linux server built from
`beta-9`. The worker matched its host world hash on each of 54,049 ticks and
matched the native Windows reference on every tick of the four player views.
All five worlds passed their 451 recorded hash checks and every recorded RNG
check. The archive for worker `20261204-r3` includes the Prisoner case and the
5,400-tick Windows projectile regression. The source film SHA-256 is
`aaf9de18b6b46cb94b813dc2f73197e131a529d62f80220f3140dec21463326e`.

Dev activated exporter 59 under policy 57, with API 379 and world worker 11.
Recovery upload `6eba8501-a90b-5b5c-8953-770afc8ad6b7` links to failed
upload `1a935494-7fcd-4599-aadd-ee293e440c99` and its original S3 version.
The selected replay contains all five views, and the live scoreboard matches
the packaged result of Red 30, Blue 50. The CDN download passed the stored
SHA-256 and byte-range checks. All 3,120 earlier replay selections retained
their viewer and statistic hashes. [Dev game](https://dev.halospawns.com/games/8a84cf97-29cb-42cf-a2b8-c399f22a39a7)
and [dev replay](https://dev.halospawns.com/viewer/replay/e3e819dc-80ba-4311-b60a-8abf52dd2e08).

## Split-screen accounts and 75-minute recordings in dev

The Weld match exposed a source distinction between the first local player and the
player identified by the client account. The part header names caz in slot 3.
The account names shay in slot 4. Exporter 61 accepts differing slots when the
part identity, original local-player mask and decoded controller record confirm
that both belong to the same machine. The original film produced a host world and
two client worlds with 2,049 verified hashes. [Weld replay](https://dev.halospawns.com/viewer/replay/dfd26b08-0fd6-4e23-a329-dfdda794ecd8)

The Hang 'Em High host recorded 461,871 frames at 120 Hz, exceeding the former
432,000-frame limit. Exporter 62 uses match format 12, projection 18 and world
projection 19. The new Beta 9 recipe admits up to 75 minutes at the recorded
30 or 120 Hz. Its input, container, API and database checks retain an explicit
bound. The full host and both client worlds passed 8,199 hashes, including all
501 from the shorter 60,085-frame client. [Hang 'Em High replay](https://dev.halospawns.com/viewer/replay/59a811e1-6c7a-4e67-aeaa-f306851b3f41)

Dev release `20261207-r2` is selected at policy 60 with API 390. Weld was
recovered on `20261207-r1` at policy 59. The new intake requests are
`7b2b306a-7a07-5734-8243-4f2507670c6c` and
`af41c0c7-5fa0-5437-958d-a3bd64d7b74c`, respectively. Each references the
original failed request and exact S3 source version.
