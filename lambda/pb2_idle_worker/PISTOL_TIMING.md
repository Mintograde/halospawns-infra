# Player pistol timing

The scheduled dev PB2 reader runs `halospawns.pb2Pistol.v1` after its existing
checks. The explicit task `{"task":"pistol"}` runs just this pass. The deployed
API must support that private protocol and have migration
`20261222010000_pb2_pistol_timing.sql` applied first. The API repository's
`docs/pistol-timing.md` describes the player response and histograms.

The reader checks the selected map's actual pistol definition, including the
compiled error steps. It accepts stable original single-seat controller records
in format 3, Beta 6.1 through 9. It requires an aligned uncapped pad, one
consistent trigger setting, known firing frequency and spread rule, an
uncapped pull table and matching player, roster and client clocks. Thin RNET
records retain the same inline clock messages. Duplicate and copied seats,
clock changes and ambiguous attribution are omitted. A short squeeze latched
between polls can register even after the physical trigger comes up.

All durations except the example burst use units of 1/120 second. The model
carries residual error across consecutive pulls. It counts a reset when
the sampled time off covers the error *at release*, rounding the necessary
recovery up to a simulation tick. Time from the new press to actual fire can
rebuild error. A pair with no release contributes a negative margin, and is
also counted separately. Uncertain controller intervals cannot contribute
until the upper and lower error bounds agree. The estimate cannot reconstruct
a weapon switch, reload or every blocked firing state.

## Release

Run `node --test lambda/pb2_idle_worker/tests/*.test.mjs`. For the timing-only
release, set `PB2_PISTOL_BASE` to the exact prior live ZIP (version 13 in dev,
see `WEAPONS.md`) and run `python scripts/publish-pb2-idle.py`. This keeps every
prior decoder, engine and task and packages the new reader under `pistol/`.
Retain the existing API and schema if reverting to the previous worker.
Replaying a completed source does not replace any measurement.
