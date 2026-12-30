# Tactical heatmaps for game and map details

The implementation spans the movement worker, API and Svelte site. Its public data consists of derived observations from the selected host world and selected native statistics. See [the heatmap backlog](../../docs/HEATMAP_BACKLOG.md) for proposed follow-up work.

## Reading the views

Use the Analysis selector on a game or map. Hover for a temporary selection. Click or tap to lock, select the same position again to unlock, or use the unlock button or Escape. Arrow keys move between populated cells. On game details, a locked selection offers links to a paused replay with a two-second lead-in and a known player perspective. Map views omit individual game references and player slots.

The controls use the existing floor plans and registered top-down and isometric projections when available. Points use the original replay x, y and elevation. Projection happens in the client. A radius is measured in the selected projection and on the selected floor. Nearby points can overlap in a collapsed view. The legend scales counts to the visible maximum and percentages to 100%. Empty cells have no evidence. A colored zero represents known observations.

### Spawn survival

Each observation is a new life at the recorded spawn point. It needs a preceding life and an intervening death, so opening lives do not participate. Require a stable roster, a known point and a reconciled sequence of deaths and births. The point comes from the selected spawn index, independent of subsequent player movement.

- Damage in two seconds uses the first positive vitality damage received increment. This may include friendly and self damage. First damage dealt uses the native damage dealt counter. First-event averages are conditional on that event occurring.
- Death windows of 3, 5 and 10 seconds include the boundary. A match ending before a window closes contributes only resolved outcomes. A death journal with incomplete coverage cannot establish the life outcomes.
- Lifespan and kills per life use lives ending in a recorded death. A life still underway can already have a confirmed kill. A life with no kill yet remains unknown at the cut.
- Weapon and damage series use the recorded source rate. The selected host playback can have a coarser stride. The worker preserves the original clock for event links.

### Teammate positioning

Group by each living teammate's position when another player respawned. Require the same body and continuous world across the preceding tick and the respawn tick. The newborn must match the recorded body. A simultaneous team respawn supplies no already-living teammate. Coarse host sampling cannot establish the exact tick.

The outcome belongs to the player who respawned. A filter for a particular player selects the living teammate. A respawn in a larger team can yield several observations. Separation uses 3D distance. The most common spawn share is the fraction of observations reaching the modal destination. Numbered markers identify the top six destinations. The existing API spawn analysis rule classifies random randoms. Missing evidence stays unknown. An association with a teammate location cannot establish causality.

### Threats

Incoming queries select victim positions and show where the credited killers were. Outgoing queries select killer positions and show the victims. Player, team and result filters follow the selected side. The weapon filter uses the recorded kill credit. Positions are simultaneous observations at death, so delayed weapons can put the attacker far from the original shot. Both endpoints are required. Faint dots keep the source distribution visible during a hover or lock.

### Powerups and rockets

A cycle requires a new world object at an active pad, a matching item tag, the selected game's timer and a continuous host clock or the opening tick. Use the approved map revision and the item period override when present. PB2's `game_engine_remap_weapon` can place a launcher on a standard flamethrower pad, as in Derelict Slayer. The host must show a new launcher there at the scheduled time. A flamethrower itself never counts. Missing pad evidence leaves powerup pickups available and excludes unverified rockets from the pickup charts.

The time control runs from 15 seconds before to 15 seconds after the observed appearance. The worker samples routes once per second from the most recent observation within half a second. Paths break at gaps, new lives and jumps over eight world units. A pickup with no continuous pair of samples in the selected window appears on the pickup chart but has no route to draw.

- Camo and overshield pickups use native counter increments. Launcher acquisition follows inventory object changes within a life, including picking up a dropped launcher. A launcher in the initial loadout is excluded. A death carrying rockets uses inventory immediately before death, regardless of ammo.

- The game progression chart uses `first_pickup` on rocket pickup rows. It requires the same launcher handle to enter the player's inventory exactly when its original uninterrupted ground interval ends. A blast can move that launcher before pickup. Other pads have independent intervals, even when acquired on the same tick. Gaps, despawns and later transfers cannot establish a first pickup. Neither object handles nor paths are needed to identify first possession in the browser.
- Successful powerup approaches and all exit routes use the actual pickup. A failed powerup approach is a death within three units of a pad between five seconds before and ten seconds after a cycle. The player must have moved over one unit closer during the preceding five seconds without a recorded pickup of that item in the cycle. This is an inference about movement. Player intent is unknown.
- Rocket pickup locations, successful approaches and post-pickup routes require `on_pad: true` on the pickup. The same launcher must pass directly from its original ground interval into the player's inventory. Failed rocket approaches use the distance and movement requirements above, with the launcher still available at death during the first ten seconds after spawn. Taking it, knocking it away, losing sight of it or reaching the end of its life closes that interval. Dropping a weapon back on its pad cannot start another interval.
- Active kills require positive camo amount or shields above normal on the preceding frame. This measures visible camo strength or excess shields at kill time. Deaths around item spawn use the nearest observed cycle of the same item and count each death once per item within the window.

### Grenades

The host reader tracks released frag and plasma projectiles by object identity. It samples flight at 10 Hz plus the final observed position. The first position is a release estimate. A disappearing projectile provides a possible blast position. A cut-off flight retains its origin without a blast. Data gaps and implausible jumps invalidate continuous tracks. Attached plasma uses a parent-relative position estimate.

At the first released frame the reader resolves the projectile owner's object handle to the player's body. Game and anonymous map throws carry that frame's optional `thrower_z` in Halo world units. The sparse player series can skip this frame. A missing owner leaves the height absent. The site uses the height for the throw origin, successful throw and release ring on floor plans. It estimates missing heights from standing camera height and identifies estimated assignments. The grenade's own `at`, `path` and `blast` remain unchanged.

- Confirmed kills use native grenade weapon credit at the victim's location and remain visible even with no resolvable throw. A unique matching blast with the same thrower and type can associate a kill with a throw.
- Estimated damage uses the victim's same-tick vitality loss for a credited lethal hit. Other increments require a single candidate blast within 3.5 units and one 30 Hz frame in either direction, plus recorded opponent grenade damage for that pair and type somewhere in the match. Concurrent hits and indirect damage can affect this estimate. Do not use these estimates as official player totals.
- Likely successful throws count throws with at least one associated hit or kill. Picking a destination filters the recorded paths that terminate near it.
- A possible nade trick requires the first displacement of a newly spawned camo, overshield, loaded launcher or loaded sniper. The item must start moving at least one unit per second within 3.5 units and one 30 Hz frame of exactly one estimated blast. The trail stops after two seconds, at a gap in movement or when another blast is nearby. Timing and proximity cannot prove causation.
- The reader tracks the full object handle from a confirmed pad appearance until the first interruption in ground observations. It tolerates initial vertical settling and the small weapon alignment shift seen at 120 Hz. Even a slow or unattributed first displacement uses up the opportunity for that item. A later bounce or pickup cannot qualify. Each new spawn starts independently. The public rows omit handles.

## Delivery and invalidation

The API adds anonymous-session-readable GET routes at `/v1/games/{id}/heatmap/tactics` and `/v1/maps/{id}/heatmap/tactics`. The required `layer` is `spawns`, `threats`, `items` or `grenades`. Both spawn views derive from `spawns`. The site uses `eligibility=public_stats` or `eligibility=leaderboards` for map requests. Existing movement and activity endpoints remain compatible.

The scheduled movement worker asks for tactical data alongside the field, paths, situations and score timeline. Each game shares one host decode across pending formats. Separate leases let the worker complete the other formats when tactical evidence is missing. A game build requires the selected viewer, matching replay and map evidence and a native statistics digest. Old builds stay addressable by revision. The `.tactics5` suffix and selected native digest isolate the current game revision. The worker versions its observation and game caches and keeps the tactical pad list separate from the situation filters.

The scheduler gives tactical map updates the same priority as the preferred movement view. A map build uses the normal eligible roster and the winner of each game. Tied or unknown results cannot enter a winner or loser selection. The original migration queues map invalidations for statistics-only changes. While a build is pending, the open tab checks again every 20 seconds. It pauses when hidden and checks when it becomes visible again.

The API returns one signed asset descriptor for the requested layer, coverage counts and registered backgrounds. The site checks length, SHA-256, schema and coordinate bounds before displaying it. Filter and pointer changes run locally. The client cancels stale requests. Large map layers use deterministic reservoir sampling, capped at 90,000 spawns, 100,000 threats, 14,000 item records and 24,000 grenade records. A 28 MiB JSON budget can reduce a sample further. The viewer reports the source and sample sizes before filtering and draws at most 160 paths at once. A large sampled layer describes the sample. Do not extrapolate the displayed totals to the entire map.

## Immediate game builds in dev (December 25, 2026)

Replay finalization sends the committed game ID to `halospawns-dev-movement-games`.
The SQS mapping delivers one message per invocation of the live movement worker
and permits four concurrent deliveries. The separate two-minute schedule
continues to discover missed notifications, expired leases, changed sources
and aggregate work. The worker's total reserved concurrency stays at 12.

The trusted `claim_game` request resolves only that game's current visible
source. It skips the catalog scan and global idle markers. A per-game
transaction lock coordinates with scheduled claims. Each eligible format
keeps its existing revision and lease, including the native digest for
tactics. The worker shares one decode and completes tactics first. Duplicate
notifications with no due work return successfully. If sending fails, the
API logs a warning and preserves the committed replay. Failed deliveries
retry through SQS, with four receives before dead-lettering.

The Spawns tab needs teammate locations for Randoms given and the life rows
for respawn duration. It checks pending data every five seconds while visible,
stops when ready and keeps the current selection. The manual refresh remains.

For a new environment, publish the compatible API and worker before enabling
the consumer. Set `movement_game_queue_enabled` with `movement_flow_enabled`
on map-processing. Apply that component before setting the app-api dependency
`dependencies.queues.movement_game` to the queue name. The API only needs
`sqs:SendMessage` on that queue. On rollback, remove the API queue dependency
first, let delivery drain and disable the mapping before reverting either
endpoint. Preserve the queues, leases, schedule and existing products.
Watch `halospawns-dev-movement-games-age` (120 seconds) and
`halospawns-dev-movement-games-dlq` (any visible messages).

Worker 21, [API 478](https://github.com/Mintograde/halospawns-api/actions/runs/51788121324)
and [site 622a04c](https://github.com/Mintograde/halospawns-svelte/actions/runs/51787684432)
passed the dev checks. Eight notifications for completed games reached four
overlapping workers and left all 40 build fingerprints unchanged. A local
uncached run on game `2ab67d1b-c06d-4f1b-9c7d-ef1805ec7874` reproduced all
five products, including the 87 respawns. Desktop and mobile Chrome used
a simulated pending first response followed by the real dev data. The
selected life and all 34 Randoms given appeared automatically. These checks
do not measure latency for a new live upload.

## Rollout and verification

For `.tactics5`, install the movement worker with launcher first pickups before switching the API revision. The game product cache changes and the existing `tactics4` host observation cache remains valid. The API can serve compatible `.tactics4` products during the scheduled refresh. Older item layers still confirm direct pad pickups. No SQL migration, film reparse or replay rewrite is needed. Restore the API revision first for rollback.

For the upgrade from `.tactics3` to `.tactics4`, deploy the movement worker with thrower heights before switching the API revision. Otherwise an old worker could populate new leases without heights. The site supports both row shapes. Stage game and map products before switching if uninterrupted availability is required. The revision change selects fresh tactical builds and leaves prior generations intact. No new migration is needed. Roll back the API revision before reverting the worker.

### Initial installation

1. Apply the API repository migration `supabase/migrations/20261219020000_tactical_heatmaps.sql` to the intended environment. Release the compatible API reader and callback first.
2. Publish the movement worker through its existing release path. Its scheduled claims discover missing game and map products. A targeted invocation can use `tactics_only` with a game or map ID. No H1 film reparse or replay rewrite is required.
3. Verify the new products, coverage, signed asset reads, aggregate membership and backlog before enabling the site build. Pending or unsupported recordings have explicit states.
4. On rollback, revert the site and worker before removing support for the callback. Retain the additive migration and old product generations.

## Upload scheduling and launcher pickups in dev on 2026-12-20

The upload batch added 132 selected games on 11 maps. The previous scheduler processed other movement and score builds before starting any tactical work. [API 441](https://github.com/Mintograde/halospawns-api/actions/runs/50686105531) (`b9dda0d`) and movement worker 18 (`01ec9cd`) group eligible game builds and give tactical maps equal priority with the preferred movement view. Nine local host recordings at 30 and 120 Hz produced the same four original products and tactical data in a combined pass. A local worker cleared the pending game and map builds using the normal leases. The Prisoner Pro map tab advanced from pending to 776 games without a manual refresh in Chrome.

Movement worker 19 (`7b25eee`) and [API 442](https://github.com/Mintograde/halospawns-api/actions/runs/50687728273) (`16c81c7`) add remapped rocket pads. Three maps had standard flamethrower placements. All 167 affected games reproduced the previous results before the correction. The local run used 166 host films from `V:\gitgudreplays` and one locally cached verified host world. Five cached worlds matched the packaged Linux worker. Across these games the correction identified 526 additional direct pickups, nine failed approaches and 41 grenade tricks. The only populated affected map aggregate was Derelict. Its old item and grenade samples reproduced exactly before the change.

The release staged 203 new immutable assets across 165 game item layers, 36 game grenade layers and two map layers. Every previous build remains. All 6,419 game and 308 map selections have current products. All four public layer responses matched the current products on all 11 affected maps. The frontend filters the retained pickup evidence locally. In the verified Derelict map sample, 124 of 188 acquisitions qualified and 122 had continuous post-pickup routes. On narrow screens the new charts default to the floor with the most observations until a floor is explicitly chosen. The frontend changes remain uncommitted. No migration, AWS film reparse or production change was needed. To roll back this revision, use API 441 and movement worker 18 together and retain all revisions and objects.

All 40 packaged worker tests and 41 API checks including isolated PostgreSQL passed. Both frontend builds passed. The site passed 1,261 tests and the viewer passed 2,354 with one optional external recording test skipped. Dev Terraform checks used `.\scripts\plan.ps1 dev map-processing`, `.\scripts\plan.ps1 dev` and `.\scripts\plan.ps1 dev app-api`. No plan had resource actions. The API version output refresh from 432 to 442 was left unapplied. No Terraform apply ran.

## Initial item movement in dev on 2026-12-20

Worker 17 (`8d03596`) and [API 440](https://github.com/Mintograde/halospawns-api/actions/runs/50638723758) (`851c6ef`) use `.tactics2`. No new migration was required. Roll back the API and worker together with the matching site reader. Preserve both the previous builds and the immutable files they reference.

The historical pass ran locally. Of 6,287 games, 908 had no affected observations. The other 5,379 used 5,238 host films from `V:\gitgudreplays`, 139 cached host recordings and two verified dev recordings downloaded for local processing. The two downloads covered one game with no local source and one film that diverged during playback. The local film runs matched 2,914,725 recorded hash checks. The 128 games checked through both a film and a cached host recording produced identical item and grenade rows.

Across individual games, 16,748 distinct throws qualified as possible tricks, down from 29,192. Of 37,468 rocket pickups, 16,116 were directly from spawn. Failed approaches fell from 2,341 to 1,198. Pickup locations, post-pickup eligibility, ordinary grenade observations and all spawn and threat assets were preserved. Large map charts still use samples.

Before publication the local reducer reproduced the original layer hashes for all 308 map scopes. All 9,117 changed files passed remote readback before the 6,595 completed build records were inserted in one transaction. The worker schedule had no historical backlog when the API switched. The Linux package matched all four layers on nine recordings spanning seven engine profiles and both tick rates. Chrome verified the game and map views on the local frontend. The site changes remain uncommitted.

## Dev deployment on 2026-12-19

Dev now runs [API 439](https://github.com/Mintograde/halospawns-api/actions/runs/50573301102) from `6bebf49` and movement worker 16 from `f15aa12`. The migration `20261219020000_tactical_heatmaps.sql` is applied and its statistics trigger is enabled. Docker storage was full, so the worker used the pinned Rust 1.96.1 toolchain on Linux under WSL and the publisher's ZIP packaging code. The static Linux binary passed native and packaged tests. The pinned worker reproduced all four reference layers before the live schedule switched to it. The frontend remains local and uncommitted.

The backfill used the existing worker claim and completion paths. All 6,257 supported public games finished, including 12 new arrivals. There were 76 recordings at 30 Hz and 6,181 at 120 Hz. Of these, 6,219 had at least one observation. The 38 empty results were short Slayer recordings with opening lives and no deaths. Another 89 legacy recordings lacked matching native statistics and one public game had no selected recording. Those 90 return unavailable.

All 154 maps with public games have both current results. The default filter includes 4,247 games across 50 maps. The other 104 maps and all 154 approved-only selections had no qualifying games. Source totals were checked against the individual games and the participant exclusions in 238 of them. Before display sampling there were 361,653 respawns, 359,838 paired kills, 1,038,124 item observations and 812,398 grenade records. Ten maps sampled items and eight sampled grenades.

All 23,264 distinct files passed the site's byte, checksum and row validation. A tiny positive damage increment in a Chill Out game rounded to zero at five decimal places. The local reader now accepts that value and still rejects negative or missing amounts. Both frontend builds passed, with 1,240 site tests and 2,354 viewer tests passing and one optional viewer test skipped. Local desktop and mobile Chrome checks covered all five views, hover, lock, replay links and registered map images.

The 647 live API checks covered every map selection, games at both recording rates and all unsupported public games. The two-minute schedule targets the live alias. The alarm was healthy, the worker recorded zero errors or throttles and a final live invocation found no pending tactical builds. All 6,341 prior processed replay references and 38,377 prior completed builds were retained. No replay reparse, production change or site deployment ran. The six dev Terraform plans had no resource actions. The API version output refresh from 432 to 439 remains unapplied.

## Local checks before deployment

Local checks used a saved 30 Hz Chill Out 2v2. It yielded 93 respawns, 12 damaged within two seconds, 10 deaths within five seconds out of 92 resolved windows, 71 living teammate observations, 92 paired kills, 28 item appearances, 232 tracked grenade releases and 12 credited grenade kills. These numbers describe one recording. Both rates are covered by synthetic tests. The browser checks used a fixture for game details and a one-game map. The migration was exercised on isolated PostgreSQL only.

| Project | Files and validation |
| --- | --- |
| Infra | The movement worker adds `native/tactics.rs` and `tactics.py`, with integration in `native/movement_field.rs`, `native/movement_viewer.rs`, `worker.py`, `Dockerfile` and `scripts/publish-movement-worker.py`. Tests are in `tests/test_tactics.py`, `tests/test_movement.py` and the native module. The roadmap is in `docs/HEATMAP_BACKLOG.md`. |
| API | `repositories/tactical_heatmaps.py` selects the evidence. The existing movement repository, schema and service, `routes/heatmaps.py` and `openapi.py` handle the new build and read contracts. The migration above and the tactical unit and PostgreSQL tests cover replacement and delivery. |
| Svelte | `HeatmapAnalyticsPanel.svelte` mounts `TacticalHeatmap.svelte` and `TacticalSurface.svelte`. The new `tacticalMetrics.js` and `tacticalCanvas.js` handle selection and display. Shared delivery uses `catalogApi.js` and `tacticalHeatmap.js`. Tests cover the component, measurements and delivery. The architecture note is in `SVELTE5_AUDIT.md`. |

The following local checks passed on the implementation.

- Native `cargo test --locked --bin movement_field` in the worker source layout passed 21 tests. The packaged `python -m unittest discover -s lambda/movement_flow_worker/tests` passed 33 tests. Docker reported no space before the release image could build. A temporary WSL Rust 1.96 build and the package archive helper validated the Linux binary on Python 3.12. The Docker release build remains unverified.
- With `HALOSPAWNS_TEST_POSTGRES=1`, `python -m pytest tests/unit/test_movement_flow.py tests/unit/test_heatmap_routes.py tests/unit/test_tactical_heatmaps.py tests/integration/test_movement_flow_postgres.py tests/integration/test_tactical_heatmaps_postgres.py` passed 41 tests. Ruff passed on the API changes. The isolated `scripts/build-lambda.ps1 -SkipDependencyInstall` source package passed its ZIP check. CI still supplies dependencies and the release wheel.
- `pnpm --filter @halospawns/site test` passed 1,240 tests. `pnpm --filter @halospawns/viewer test` passed 2,353 tests and skipped the optional external Beta 6 replay test because `H1_MATCH_REPLAY` was unset. `pnpm build:site` and `pnpm build` passed with existing bundle and Svelte warnings. Desktop and mobile checks used the real component with local data, floor assets and simulated screenshot responses.
- `.\scripts\plan.ps1 dev map-processing` showed no changes. `.\scripts\plan.ps1 dev` showed no resource actions across six components. The API Lambda version output would refresh from 432 to 438. No apply, publication or live database write ran.
