"""Rebuild the verified Prisoner film for dev upload 8a25bf63 from its original bytes."""

import argparse
import hashlib
from pathlib import Path


ORIGINAL_UPLOAD = "8a25bf63-d4d9-46d2-aa57-da8a6b776a99"
ORIGINAL_VERSION = "4ZWjGp.T0t8Sc3imds_C6MxYhCo5QhiP"
ORIGINAL_SHA256 = "7e7bf550597b53fa5ce3547b9f53bd03a91232521955630f63abbfb801491237"
REPAIRED_SHA256 = "fb774357b3b02cd824f6a02804e02b9f4d889deff3905c9fa012fcb1459d39cb"

# Absolute byte offsets in the original match. The binary option uses -1
# for the map default. Spaces remove the text override without moving any data.
EDITS = (
    (21362128, "00000c42", "000080bf", "zut pistol autoaim distance, 35 to map default 30"),
    (21367601, "3335", "2020", "zut pistol autoaim distance in the settings text"),
    (21689376, "9d", "1d", "zut tick block 98, payload byte 368"),
    (21689520, "4f", "cf", "zut tick block 98, payload byte 512"),
    (22474886, "f4", "74", "zut tick block 366, payload byte 1197"),
    (22475366, "63", "e3", "zut tick block 366, payload byte 1677"),
    (34227592, "2d86227a", "6c0abd66", "match directory checksum of the repaired client film"),
)


def repair(original: bytes) -> bytes:
    if hashlib.sha256(original).hexdigest() != ORIGINAL_SHA256:
        raise ValueError("Source SHA-256 differs from the original Prisoner upload")
    result = bytearray(original)
    for offset, before_hex, after_hex, field in EDITS:
        before, after = bytes.fromhex(before_hex), bytes.fromhex(after_hex)
        if len(before) != len(after) or result[offset:offset + len(before)] != before:
            raise ValueError(f"Unexpected bytes at {offset} for {field}")
        result[offset:offset + len(before)] = after
    if hashlib.sha256(result).hexdigest() != REPAIRED_SHA256:
        raise ValueError("Result SHA-256 differs from the verified recovery")
    return bytes(result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    repaired = repair(args.source.read_bytes())
    with args.destination.open("xb") as output:
        try:
            output.write(repaired)
        except OSError:
            output.close()
            args.destination.unlink(missing_ok=True)
            raise
