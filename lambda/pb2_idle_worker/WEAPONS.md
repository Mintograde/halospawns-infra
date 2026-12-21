# Automatic weapon reviews

The dev PB2 worker checks new H1 statistics after the API selects a host recording.
The two-minute schedule includes this pass for uploads and reparses. A private
invocation with `{"task":"weapons"}` runs only this check. It leases one job at
a time and leaves unfinished jobs for another pass. Uploads can finish before
the corrected counts appear.

## Evidence

Use only the selected film and map object versions. For stable rosters, compare
the complete ordered set of credited opponent kills with the host ledger. Require
a unique lethal row for the victim and tick and check the damage owner and
object against the host decision. For other supported recordings, play the
host track with the matching pinned engine. Check host and map digests, the
clock, hash samples, control pushes and every death before using a result.
Playback needs a supported profile and at most 440 MiB of host and map data.
The child process runs in a private temporary directory without AWS credentials.

* A posthumous melee requires a matching damage tag and the exact attacking
  body from a single earlier death, including within the same tick. Replay also
  checks the active swing. A teammate's swing counts as an indirect kill.
* Keep the Longshot launcher variant only when the accepted report, trigger,
  projectile, impact and host verdict identify it. Group the two launchers in totals.
* Identify a fall from the selected map's falling damage references. Identify
  self damage or a final hit by the victim's teammate from the lethal owner.
  Only proven contradictory rifle evidence can retract a recovered sniper kill.
  The API recomputes affected sniper and noscope measurements.
* Incomplete evidence leaves the original attribution in place. The tooltip
  lists any unresolved count under **Cause unavailable**.

The API handles `halospawns.h1WeaponAudit.v1`. Its database trigger keys the
queue to the selected generation and native digest. The API checks the source
digest at claim and completion, derives the corrections, stores the evidence
and queues the reporting refresh. An older generation cannot modify a newer
one. An existing review must match to pass a comparison. See the API repository
for `docs/weapon-reviews.md` and the queue migration
`20261220040000_h1film_automatic_weapon_reviews.sql`.

## Building and releasing

Run `node --test lambda/pb2_idle_worker/tests/*.test.mjs` from the infra root.
Install the API migration and callback before enabling the worker.
`scripts/publish-pb2-idle.py` checks all sixteen engine files against
`replay/engines.json`. Its default input is `.build/weapon-auto/engines`.
Set `H1_WEAPON_ENGINES` for a different directory.
For a weapon-only change set `PB2_RETAINED_READERS` to the ZIP of the current
live worker. The packager keeps the other decoders byte-for-byte and puts the
new import tree under `weapon/`. A full worker rebuild packages all tasks
from source instead. The publisher changes the dev alias when the ZIP changes.

To recover the exact engines from immutable dev version 13, run this Python
from the repo root and set `H1_WEAPON_ENGINES` to `.build/weapon-auto/restored/engines`.

```python
from pathlib import Path
import hashlib, io, json, urllib.request, zipfile
import boto3

client = boto3.Session(profile_name="halospawns-dev", region_name="us-east-1").client("lambda")
release = client.get_function(FunctionName="halospawns-dev-pb2-idle", Qualifier="13")
with urllib.request.urlopen(release["Code"]["Location"], timeout=45) as response:
    package = response.read()
if hashlib.sha256(package).hexdigest() != "8a2eae5907582c5eb18d2040fdbf68a74116770bbec592fb67090ffcbcfabb42":
    raise ValueError("Unexpected worker package")
out = Path(".build/weapon-auto/restored")
pins = json.loads(Path("lambda/pb2_idle_worker/replay/engines.json").read_text())
with zipfile.ZipFile(io.BytesIO(package)) as archive:
    for name, sha in pins.items():
        data = archive.read("weapon/lambda/pb2_idle_worker/replay/engines/" + name)
        if hashlib.sha256(data).hexdigest() != sha:
            raise ValueError(name)
        file = out / "engines" / name
        file.parent.mkdir(exist_ok=True, parents=True)
        file.write_bytes(data)
(out / "worker-13.zip").write_bytes(package)
print("Verified", len(pins), "pinned files")
```

For new builds use a **disposable** copy of the corresponding H1 Emscripten
build. The build script recompiles the exporter and overwrites its object in
that copy. Mount the pinned `lambda/h1_film` tree at `/worker` and this
worker's `replay` directory at `/code`. Use the original source and toolchain
paths recorded in `compile_commands.json`. The retained builds use Emscripten
4.0.10 with sniper evidence enabled for H1Arena and Betas 3–9. Run
`python3 /code/build.py PORT BUILD_DIRECTORY OUTPUT_DIRECTORY` for each
profile in `weapon-playback.mjs`. Verify replay parity before changing any pins.
The observer is private to this worker and leaves the normal film exporters intact.

## Dev verification on 2026-12-20

API 448 (`68383fb`) and worker 13 use the existing live alias and schedule.
The release retained all 24 reader files from version 12 and changed the
entry point to include weapon reviews. The packaged comparison across 2,320
recordings reproduced all 4,323 previously reviewed events in the default
sample. Another 29 classifications involved slots excluded from those totals.
No historical reviews were replaced. Recorded playback tests covered Betas
3–9. No H1Arena recording was in that sample.

The candidate matched all 24 expected corrections in 11 live recordings.
The normal live handler matched another four, and the unattended timer matched
one more on a separate recording. Five rollback-only dev transactions tested
selection changes, enqueue, publication and repeat delivery. Roll back the
worker to version 12 first if needed. Keep the API readers, migrations,
queued jobs, source versions and prior evidence.
