# Performance Build 2.0 Beta 9

The engine profile `h1-performance-beta9-p9871-wasm-v1` pins tag `beta-9` at
`79ed3f400cad7c0f19dacac77b3d1f67511aecbf`. Its source fingerprint over
13,032 files is `1aa3234dc08bbe7f5d6ac875f1e7203f7e9178d7f428e6acf21819c3330d8fa4`.
Host and embedded-client recordings use film format 3, protocol 9871, and the
recorded 30 or 120 Hz clock. Exporter 56 produces analytics revision 5 and
viewer revision 16. The worker inventory includes eight profiles and 142
exporters, including all 141 previously supported exporters.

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
