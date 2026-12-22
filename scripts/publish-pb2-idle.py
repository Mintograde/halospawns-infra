"""Publish the dev PB2 audit reader."""
import hashlib
import io
import json
import os
import zipfile
from pathlib import Path

from node_worker_release import ROOT, package as package_worker, publish


def package(*, retained=None):
    worker = ROOT / "lambda/pb2_idle_worker"
    modules = ["audit.mjs", "profiles.mjs", "match-end.mjs", "joins.mjs",
               "sniper-accuracy.mjs", "weapons.mjs", "pistol.mjs"]
    result = io.BytesIO(package_worker(worker, modules))
    built = Path(os.getenv("H1_WEAPON_ENGINES", ROOT / ".build/weapon-auto/engines"))
    pins = json.loads((worker / "replay/engines.json").read_text(encoding="utf-8"))
    with zipfile.ZipFile(result, "a") as archive:
        for path, expected in sorted(pins.items()):
            data = (built / path).read_bytes()
            if hashlib.sha256(data).hexdigest() != expected:
                raise ValueError(f"Unexpected weapon playback build: {path}")
            entry = zipfile.ZipInfo("lambda/pb2_idle_worker/replay/engines/" + path)
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)
    if retained is None:
        return result.getvalue()

    # A weapon-only rollout must not replace the other tasks' film decoders.
    # Give the new worker its own complete import tree, including the engines.
    output = io.BytesIO()
    with (zipfile.ZipFile(io.BytesIO(retained)) as base,
          zipfile.ZipFile(result) as weapons,
          zipfile.ZipFile(output, "w") as merged):
        for entry in base.infolist():
            if entry.filename != "index.mjs" and not entry.filename.startswith("weapon/"):
                merged.writestr(entry, base.read(entry))
        index = weapons.read("index.mjs")
        pistol = b"./lambda/pb2_idle_worker/pistol.mjs"
        if "pistol/" + pistol[2:].decode() in base.namelist():
            index = index.replace(pistol, b"./pistol/" + pistol[2:])
        else:
            index = index.replace(pistol, b"./weapon/" + pistol[2:])
        root = b"./lambda/pb2_idle_worker/weapons.mjs"
        assert index.count(root) == 1
        merged.writestr(weapons.getinfo("index.mjs"), index.replace(root, b"./weapon/" + root[2:]))
        for entry in weapons.infolist():
            if entry.filename.startswith("lambda/"):
                data = weapons.read(entry)
                entry.filename = "weapon/" + entry.filename
                merged.writestr(entry, data)
    return output.getvalue()


def pistol_package(retained):
    """Retain the previous tasks and their exact decoders, including weapon playback."""
    module = "lambda/pb2_idle_worker/pistol.mjs"
    data = package_worker(ROOT / "lambda/pb2_idle_worker", ["pistol.mjs"])
    output = io.BytesIO()
    with (zipfile.ZipFile(io.BytesIO(retained)) as base,
          zipfile.ZipFile(io.BytesIO(data)) as candidate,
          zipfile.ZipFile(output, "w") as archive):
        for entry in base.infolist():
            if entry.filename != "index.mjs" and not entry.filename.startswith("pistol/"):
                archive.writestr(entry, base.read(entry))
        index = candidate.read("index.mjs")
        for root, path in [("pistol", module), ("weapon", "lambda/pb2_idle_worker/weapons.mjs")]:
            source = ("./" + path).encode()
            if root == "weapon" and "weapon/" + path not in base.namelist():
                continue
            assert index.count(source) == 1
            index = index.replace(source, f"./{root}/{path}".encode())
        archive.writestr(candidate.getinfo("index.mjs"), index)
        for entry in candidate.infolist():
            if entry.filename.startswith("lambda/"):
                # The pistol path never runs the alias measurement branch.
                source = base if entry.filename.endswith("/input-style.mjs") else candidate
                raw = source.read(entry.filename)
                entry.filename = "pistol/" + entry.filename
                archive.writestr(entry, raw)
    return output.getvalue()


if __name__ == "__main__":
    previous = os.getenv("PB2_RETAINED_READERS")
    pistol = os.getenv("PB2_PISTOL_BASE")
    data = (pistol_package(Path(pistol).read_bytes()) if pistol else
            package(retained=Path(previous).read_bytes() if previous else None))
    publish("halospawns-dev-pb2-idle", data)
