# Stuck-grenade kills

Host exporter 60 measures `stuck_grenade_kills` for Beta 3, H1Arena and Betas 4 through 8. Gameplay definition 2 counts a credited enemy kill when the shooter's grenade detonated while attached to that enemy. The Beta 9 exporter continues to use its native kill-feed award and gameplay definition 1.

## Evidence

The engine observes the projectile's actual parent immediately before detonation damage. The scoring hook checks the victim's salted biped handle, lethal damage owner and credited killer. Each positive example identifies a native combat death by event index, participant slots and source tick.

The following observations can establish the attachment.

* The engine follows the registered grenade and its damage effect through the fatal blow.
* The map's registered grenade has a damage tag used exclusively by its attached-parent damage field. The original host ledger or a verified simulation identifies that tag as the fatal blow to this victim.
* For damage reported by a remote shooter, the host's damage record matches its accepted verdict in the complete per-tick sequence. The shooter's account links that report to a thrown grenade, its detonation and its target. If the recorder has already lost the parent, a separate attached-only hit from that same throw and tick can still identify the victim.

Splash damage to a bystander, suicides and betrayals do not count. A plasma explosion alone leaves the classification unknown. Players with incomplete evidence have a null total, an observed minimum and a coverage reason. The viewer can seek to each confirmed example. Career totals use complete player values.

## Historical data

The December 4 dev backfill covered 2,977 selected games and 232,928 enemy kills. It confirmed 114 sticks across 105 games. The attached-only damage tag established 81, the detonation observer established six and matched remote grenade reports established 27. Another 104 kills lacked sufficient evidence. There were 9,424 exact player totals among 11,312 appearances. An incomplete recording can supply an observed minimum even when every recorded death is classified.

| Engine | Games | Confirmed sticks | Enemy kills with insufficient evidence |
| --- | ---: | ---: | ---: |
| Beta 3 | 32 | 6 | 6 |
| Beta 4 | 19 | 0 | 9 |
| Beta 5 | 27 | 0 | 13 |
| Beta 6 | 150 | 1 | 2 |
| Beta 7 | 168 | 6 | 5 |
| Beta 8 | 2,581 | 101 | 69 |

The backfill verified film and map SHA-256 hashes before extraction. It used 2,962 local films, 15 versioned S3 originals and 67 local maps. Original host ledgers supplied 2,602 games. The other 375 games used locally verified host simulations with the recorded clocks, RNG seeds, world hashes and network applications. The final 15 simulations used the pinned WebAssembly build after native playback diverged. The selected H1Arena inventory contained no historical games. Its normal conversion was exercised with a host fixture.

Historical observations are stored in the API's `h1film_stuck_grenade_backfills` table. The display reader requires the selected generation token and the native, film, map and engine identities to match. Original native documents and callbacks keep their original digests. Future ordinary host conversions write the gameplay metric directly in native analytics. Rolling back the worker requires retaining compatible API readers for those stored products.

The API migrations are `20261204010000_h1film_stuck_grenades.sql` and `20261204020000_h1film_stuck_grenade_stats_revision.sql`. The second migration invalidates cached career, leaderboard and distribution results when a historical observation changes. All 2,977 selected games and all 144 native Beta 9 documents were checked after publication. Normal ingestion for the Chill Out film reproduced the backfilled player totals and all three event records exactly. [Chill Out on dev](https://dev.halospawns.com/games/0baa0530-1ba9-4c30-867e-6d341703dc64)

## Dev release verification

`./scripts/promote-h1-film.ps1 -Stack dev` installed worker `20261204-r5` and activated policy 58 after the deployed worker's health check passed. The map-processing plan updated the H1 ingestion and world functions and the ingestion role's permission to invoke the published world function. World version 12 and the parent use the same image digest. The release retains eight engine profiles and 152 exporters. API 381 accepted the packaged callbacks for nine host cases and a separate client conversion. Desktop and mobile Chrome passed scoreboard, event filtering and paused seeking checks.

`./scripts/plan.ps1 dev` checked all six components after promotion. `./scripts/plan.ps1 dev app-api` identified the version output as the only change after API 382 was published. Applying that saved plan refreshed the output from 379 to 382. All six final plans reported zero changes. The H1 source queue and its dead-letter queue were empty.

The local deployment evidence, including `api-output-final.planfile` and the final component plan summary, is under `.build/stuck-grenades/`. The initial narrow plans, deployed API callback validation and policy activation are under `.build/h1-promotions/20261204-170936-c7b607209a9f44d38b1f9552363cfaea/`.
