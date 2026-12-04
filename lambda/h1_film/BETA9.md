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

Fourteen source-generated and synthetic host and client recordings produced
byte-identical native/WASM exports over 20,867 simulated ticks and 177 recorded
state hashes. They cover both clocks, sparse four-team Slayer, three-team King,
Oddball with bots, CTF, Race, solo, eight-seat FFA, eight-seat team play, and
a network match with an embedded client. Both network worlds verified 2,042
ticks and 18 hashes each. A completed four-team game scored Red 1, Blue 2,
Green 3 and Yellow 1. The native and WASM results both identify Green as the
unique winner.

A 5,400-tick bot match exercises the x86 intermediate precision of projectile
guidance. Its entire 190,131,024-byte export matches the native reference.
A synthetic host fixture retains an original unassigned client diagnostic
without inventing a player slot. An x86 layout probe verifies the recorded
pistol and sniper autoaim offsets used for client recovery. The fixture
recordings and parity reports are under `.build/beta9/fixtures/`,
`.build/beta9/parity-r3/` and `.build/beta9/parity-competitive/`.

The PostgreSQL regressions exercise bot-free games configured for three or four
teams with only two teams occupied. They check the default rankings, explicit
multi-team rankings, and selectable game collection. Worker regressions cover
negative scores, ties, unoccupied teams and FFA.

Dev uses the game release `halo1_pc_pb2_beta9` and migration
`20261203010000_h1film_beta9.sql`. Keep the migration, the compatible API and
frontend readers, the engine registration, and all prior recipes and stored
generations when rolling back new default dispatch.
