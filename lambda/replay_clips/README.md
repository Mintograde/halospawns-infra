# Replay clips

The site lists published highlights at `/clips` and opens each one at
`/clips/{id}`. A signed-in player can mark the first and last frames in the
replay viewer, choose the subject and save up to 60 seconds. Clips open in the
featured player's recorded client view when it covers the play. Otherwise they
use the host recording. Both share the replay's existing map assets.

The collection can be filtered by the featured player, exact map, clip source
and play type. The URL preserves the selection. Player and map choices show
counts across the whole collection with the other filters applied. A player's
recorded aliases resolve to the same profile when linked. Cards show the clip's
start on the game clock and the match date, when known, in the viewer's time zone.

## Extraction

The API pins each request to a selected viewer artifact, player slot and
half-open interval on the source clock. The worker reads the versioned object
and its index, then range-reads the overlapping chunks of the selected world. For legacy
standalone artifacts without a stored version, the worker pins the current
object version and verifies its recorded digest.

For embedded views and separately attached Beta 5 recordings, match the
client's recorder in its own roster to the featured player on the host. Map
the marked host interval through the recorded clock samples, including the last
included frame. Cut the contiguous native client frames and start playback on
the recorder's local slot. Missing or ambiguous identity or clock coverage
uses the host. A full-replay link always uses the original host slot and time.
Marks made while watching an aligned client also use host coordinates.

Each output begins with an independent keyframe. The worker re-encodes
lossless frame data, restarts quantized pose predictors at cut boundaries and
copies literal pose matrices. Snapshot clocks and in-range event times retain
their original values. The viewer transport displays elapsed clip time.
Published assets use the existing version 1 or 2 delta container and a
SHA-256 key under `replays/derived/viewer/clips/v1/`. A clip needs only its
own file and the shared map assets to play.

Beta 9 uses a revision 16 match artifact (`H1MV0011`). Its host and embedded
client worlds use projection revision 17. The clip retains that world's
revision, roster and clock. The API checks the compact clip against the
expected world revision when the worker completes its lease.

## Playback overlays

The clip detail includes a small kill feed indexed by frame in the published
POV. The extractor reads deaths in the saved interval from the matching native
statistics generation, resolves names on the host roster and maps events through
the same recorded client clocks as the cut. The featured player's kills read
`You killed Dasher (33)` when the game awards a kill score. The extractor uses
the authoritative host frame for the Slayer team score, or the player's own
score in FFA. For simultaneous kills, the adjacent scoreboards and callback
order establish the individual increments. Other players' kills show both
names. Verified automatic multikills add an announcement with the same score
on the awarding frame. Older recordings can supply obituary
text or individual deaths from their event log. A metadata refresh can add the
feed to an existing clip and retain its video bytes and thumbnail.

The embedded viewer shows up to four messages for four seconds of playback.
They align with the player card's left edge and fade over their final 300 ms.
The settings gear controls the player card, kill feed and playback speed.
The crosshair follows the living player's first-person view even with Show HUD
turned off. During maximized playback the timeline hides after 2.5 seconds of
inactivity. Move the mouse or tap the picture to bring it back.

## Highlight selection

Automatic highlights use the default statistics pool of publicly visible PB2
2v2 games with complete recording coverage, a stable roster, zero recorded bots
and no verified idle exclusion. Discovery, extraction and publication check
that policy. An existing automatic clip drops out of the collection and its
share link becomes unavailable if its game loses eligibility. Its stored
product can be used again if the game qualifies later. Player-created clips
follow the source replay's public visibility and can be saved from other games.

The API scans statistics generations tied to the selected PB2 viewer artifact.
It rebuilds each player's kill sequences in callback order, including death
resets and the engine's four-second multikill clock. A sequence must agree with
the recorded award totals across all compatible clock phases. The highest tier
produces one clip. A double qualifies when one of its kills has verified
no-scope, double-melee or cookout evidence, or when both kills form a
collateral. Each clip records the triggering
event indices and source ticks and includes up to three seconds before the first
kill and four seconds after the last.

If the shooter's recording proves that a previously tagged no-scope was fired
zoomed, discovery corrects that kill. When this leaves an automatic double
without a qualifying kill, discovery deletes the clip and its share link
expires. A different qualifying kill in the sequence preserves the link.
The Beta 9 kill-feed indicator still counts when shot-time zoom is unavailable.

The worker refreshes older clips when a client view becomes available or an
automatic highlight needs its shorter lead-in. It publishes the replacement
at the existing share link after verification. Player-selected boundaries are
stored with each manual clip.

### Cookouts

A cookout is a credited sniper rifle headshot against an enemy at exactly
`camo_amount = 1`. The native death and sniper ledgers must agree on the
event. The host's completed kill tick already reflects damage, which clears
camouflage. For a kill at source tick `t`, read the victim's strength at
`t - 1` and check the same player slot and salted unit reference at `t`.
Use the host even when the published clip plays from a client perspective.
Fractional strength, absent data and ambiguous identities do not qualify.

A cookout outside a verified award sequence produces a single highlight.
Within a sequence it adds `cookout` to the highest award's clip. The kill
record identifies the exact cookout. The clip retains all applicable tags,
including `noscope` when either the cookout or another kill was a no-scope.
Retagging a published clip from the same generation preserves its share link,
media and thumbnail. The gallery filter is `/clips?tag=cookout`.

After ordinary discovery the scheduled worker claims up to 16 eligible scans
and reads the host chunks covering the candidates. Claims pin the selected
viewer and statistics generation. The API rechecks the lease, source and
event order on completion. Failed reads become available after six minutes.
To run just this pass for one replay, invoke the worker with
`{"cookouts_only":true,"replay_id":"<replay UUID>"}`.
Dev worker 11 requires API 427 or later and migration
`20261217010000_clip_cookouts.sql`. To pause detection, restore worker 10
and keep the schema and compatible readers for existing clips.

### Collaterals

A collateral requires at least two different enemy kills from one sniper
round. The API shortlists credited sniper kills with verified `client_pull`
evidence by the same player within the multikill window. The worker uses
the selected, versioned match replay to recover the original pull index.
It checks host lethal damage and credit, accepted verdicts, the shooter's
recorded reports and the primary projectile. Reports must link to the same
pull in the same account. Kills can have different host ticks. Two kills on
one tick from different shots never qualify.

Missing, ambiguous or capped evidence leaves the play untagged. In particular,
host predictions, zoom alone and impact-only films cannot prove a shared
pull. The scan retains the shooter, pull and kill indices. The highest
verified award includes the `collateral` tag and each affected kill has
`collateral: true`. This preserves other qualifying tags and existing links.
The gallery filter is `/clips?tag=collateral`.

The scheduled pass follows the cookout scan and uses a separate six-minute
lease. To process one replay after ordinary discovery and cookout scanning,
invoke the worker with `{"collaterals_only":true,"replay_id":"<replay UUID>"}`.
Apply `20261217030000_clip_collaterals.sql` and deploy the API with
`claim_collaterals` and `complete_collaterals` before publishing the worker.
To pause the new pass, restore dev worker 11 while keeping the migration
and compatible readers.

## Card thumbnails

Once a clip is published, the screenshot renderer opens its version-pinned
compact file and the map GLB in the replay viewer. The camera follows the
featured player's slot in that recording. It captures the weapon reticle and
omits the HUD and world labels. Automatic highlights use a frame about half
a second before the first kill. Player saves use one second in, or the midpoint
of a shorter clip. The renderer can use the player's recorded observer camera
after death. When a frame lacks their viewpoint, it searches the compact clip.

The API exposes the resulting 768 × 432 WebP through `thumbnail_url`. The clips
worker leases screenshots independently of extraction and retries failures
while the clip remains playable. It regenerates a thumbnail when the clip or
its selected map changes. The screenshot worker reads only compact clip versions
and processed map models.

For a historical backfill, invoke the clips worker with
`{"thumbnails_only":true,"backfill":true}` to process up to three screenshots
concurrently per invocation. The regular minute schedule also fills missing
thumbnails.

## Operation

An EventBridge schedule sends an empty job to discover new generations and
drain the extraction queue every minute. Player submissions wake the worker
immediately with the saved clip ID. The schedule supplies its own input because
the default EventBridge envelope includes an unrelated event ID.
The API prioritizes player jobs, leases work transactionally and accepts a
completion only for its active lease. Save retries reuse the original request
ID. Conditional S3 writes and immutable versions allow extraction retries.

Terraform owns the dev worker, schedule and permissions in the `app-api`
component. After the API migration and compatible API release, publish worker
code with `python scripts/publish-replay-clips.py`. Packaging takes the delta
codec from the sibling `halospawns-svelte` checkout. Run the extractor
regressions with `node --test lambda/replay_clips/*.test.mjs`.

The package also bundles the H1 match reader and its compact-storage modules.
When a film release introduces a new match format, publish the updated clips
bundle with the matching API reader. Check a cut against the original frames
in the chosen host or client world, its thumbnail and playback at its share
link. Dev clips worker 8 and API 383 recovered all 19 Beta 9 highlights from
15 games on December 4, 2026. All 25,104 clip frames matched the selected
source views. The 19 original share links retained their IDs.
