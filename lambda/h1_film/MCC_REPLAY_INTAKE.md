# MCC replay intake in dev

## How to check a map

Open the variant's Admin tab and look at **Replay compatibility**. Each row
reports the active exporter's cache support and the current map approval for
one registered Beta 7+ engine. An approval can become ineligible if the raw
file, release or visibility changes, or if the selected GLB has no matching
review or authenticated re-export evidence. Retirement blocks automatic approval.
Campaign and UI maps do not qualify for multiplayer playback.

An approved map still needs to match the film. For a MAP1 recording this
includes an exact verified Workshop revision. A scenario name and byte count
alone cannot prove the Workshop download matches the standalone upload.
A new film can wait for that association even if the map already says Approved.

## Re-exporting maps used by H1 films

Use the ordinary map reprocess flow from the retained original. As of dev API
437, the API accepts a replacement GLB from the authenticated map processor
when the same upload, original bytes and exact new model agree with its
processing record. The original approval, raw S3 version and reviewed GLB
hash remain the simulation identity. The admin review panel shows the current
re-export hash separately. This applies to every existing engine approval.
New engines still require their own approval or transfer.

Before and after a bulk export, compare the eligible count per engine and
preview a shared map on both the source and target engines. Check the retained
version and both model hashes. Investigate missing evidence or changed raw
bytes before retrying films. Repeating the Beta 4 approval transfer for already
approved engines cannot resolve a model mismatch. See the API repository's
`docs/h1film-map-review.md` for the exact checks and rollback behavior.

On December 18, 2026, all 569 existing approvals across 133 maps became
eligible again, including the same 70 PB2 maps on Betas 4 through 9.
The [API release](https://github.com/Mintograde/halospawns-api/actions/runs/50385282467)
and [admin display release](https://github.com/Mintograde/halospawns-svelte/actions/runs/50385462291)
required no schema or film worker change. All 17 failed Beta 9 films
processed on fresh tickets. The 17 host recordings passed 8,653 checks.
Of 58 embedded client views, 50 verified and eight remained unavailable
after independent simulation desyncs. All previous approvals, conversions,
logical receipts and settings snapshots passed the history comparison.

## How to check a film

* **Waiting for map** means the upload is saved. With MAP1, check the item's
  download, revision files and map association. Without MAP1, check the map
  scenario, recorded size and engine approval. A later upload or maintenance
  run can resume the original object version.
* **Failed** is a terminal attempt. Use **Retry film** from upload history or
  from the map's Admin tab for failures with a pinned conversion. A new ticket
  keeps the original uploader, filename and expected digest. Only that ticket
  can receive a new conversion. The database serializes attempts by digest.
* If the original map or GLB no longer matches its review, resolve the catalog
  issue before retrying. Ambiguity, source conflicts and simulation mismatches
  still require investigation. A failed simulation never cycles through maps.

The owner route is `POST /v1/uploads/{id}/retry-film`. Admins use
`GET /v1/admin/maps/{id}/replay-compatibility` and
`POST /v1/admin/uploads/{id}/retry-film`. The result includes the new upload
ID and the ID it retries. API responses keep the source object keys and
versions private.

## Release and validation

Dev release `20261213-r1` uses API 416 (`6cc3c8a`) and site `e37545d`.
The worker image digest is
`sha256:9d553a841b34795fcfe01c4791cf6c4a08ee7bed810a0b57d47936c3612699eb`.
The image carries eight profiles and 159 exporter entries. It uses the
previous immutable image as its base. The updated exporter binaries come
from the source-pinned Emscripten builds, with the same feature switches
as exporter 60 on Betas 7 and 8 and exporter 64 on Beta 9. Existing PC
recipes and playback formats are unchanged.

The original Angst film and the MCC cache produced identical full native
and WebAssembly exports on Beta 9. The stream was 1,670,415,520 bytes,
with 84,125 ticks and 702 state hashes. The worker suite passed 136 Python
and 340 Node tests. Fifteen packaged cases and the separate Beta 5 client
case passed against the exact deployed API, including the initial conversion,
full reparse and viewer rebuild for Angst. All 24 API Terraform tests passed. API CI
[49138942417](https://github.com/Mintograde/halospawns-api/actions/runs/49138942417)
passed 2,969 tests and 88 dedicated PostgreSQL cases. Site CI
[49139802929](https://github.com/Mintograde/halospawns-svelte/actions/runs/49139802929)
passed 1,159 site, 35 overlay and 2,156 viewer tests, with one viewer test
skipped. Both releases targeted dev.

Additional four-player recordings generated locally on the same Angst map
by the source-pinned Beta 7 and Beta 8 engines each passed 2,400 ticks and
20 state hashes. Each native export matched its WASM export byte for byte.
Both additional packaged cases passed initial conversion, viewer rebuild,
full reparse, receipt retries and validation against the deployed API.
Only Beta 9 used the original player-supplied recording.

The API test suite includes six PostgreSQL cases covering both upload orders
and concurrent approval, with and without a Workshop locator. In isolated
databases the actual packaged Angst result also passed finalization after
map-first and film-first Workshop intake and film-first standalone intake.
Repeated finalization kept exactly one game in each database.

## Angst recovery on December 13

The first attempt `9f5028ef-0c1c-4879-b2e0-8f7e3a3e509a` arrived before map
approval. The second, `ec7ddae4-e904-4f53-80e4-3233ef95b12d`, failed after
approval on exporter 64. They have the same SHA-256 and uploader. Both failures
and their retained objects remain intact.

The live cold inventory check passed in 371 seconds. Policy 63 was activated
after the worker and API checks. Using the dev operator role, the recovery
service copied the version pinned by the second attempt to fresh upload
`c30bc885-f072-45b0-839f-bb803e1a1e64`. The normal S3 intake observed Workshop
item `3842042156` and started a poll. The raw download matched all 110,954,408
bytes of map `163f4e59-445c-45d4-8fd8-37176a703135` by SHA-256 and length.
The existing map was reused. No new map ticket was required. Intake resumed
automatically with Beta 9 exporter 66. The upload reached processed in 58
seconds, with exactly one game and one original map for those digests.

[Game](https://dev.halospawns.com/games/90f7a381-23d3-4e77-88a1-9cc4aa68ec46)
and [replay](https://dev.halospawns.com/viewer/replay/b4a7ca80-4dbc-48e5-a8d8-87f048304900)
passed live API and desktop/mobile Chrome checks. The 22,973,172-byte viewer
file passed checksum and range checks. Its host track records 84,125 played
ticks, 702 hash checks and zero seed or hash mismatches. A map-ready event
for the completed map was idempotent. The queue and dead-letter queue drained.
The dev infrastructure plans had no changes after the API output refresh.

## Operational limits

The new notification is sent only when a compatible release is active.
Scheduled maintenance remains necessary if dispatch fails or an item is
temporarily unavailable. A private item or unavailable historical file can
remain pending. Keep the new API readers, original jobs, source versions and
approval history when rolling back. Disable new map notifications by selecting
a compatible earlier default before replacing the worker with one that cannot
read `halospawns.h1MapReady.v1`. Earlier exports lack MCC cache support.
No production changes or historical bulk conversions are needed.
