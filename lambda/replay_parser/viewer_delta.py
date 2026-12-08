from __future__ import annotations

import hashlib
import json
import math
import struct
import subprocess
import time
from collections.abc import Mapping
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import ijson
import zstandard
from jsonschema import Draft202012Validator
from jsonschema.validators import extend

VIEWER_SCHEMA = "halospawns.viewerReplay.v1"
VIEWER_PROFILE = "frontend-default"
VIEWER_PROFILE_REVISION = 2
VIEWER_ARTIFACT_KIND = "viewer_replay_delta"
VIEWER_DELTA_FORMAT = "halospawns.viewerReplayDelta.v1"
VIEWER_CONTAINER_VERSION = 1
VIEWER_CONTRACT_PINS = {
    20: ("351ae804f1a4ea0f25bf58fc01e21038423cecec97b4854a5e2fd324f297d4df", "888344003ecf4e7b0116237d982ecfb11f315f87a0783afbb6b0cb3373ac16a4"),
    18: ("f61362f2571fb85cf9b63d3b359a53beef8d2178102c6a1fcd58037c63433000", "adc1abc10a633ae9cc05d1840c9488c03d33d6a6c0340c559e34d35df50b1db4"),
    19: ("e33342ca7a72a9b2f2a90acb70bbe642a4a46762224857e7ace2f3bdfeeb19b6", "253c1262569d03bc8c229af4fd7aa7196d333ed00901dbed97c6a11b83c4a4bb"),
    17: ("ced7929843dde0d07cc8bbb339b6ac5512b59703c3f6db24b36c39752df6cece", "e63b3096ded091ac986eea1816102d8277876e68c6932bc0ef0b2dcd01be8275"),
    16: ("a705bdc598e31ac810d8ffe7ad97413c1b5f32b00854606f1025538066623424", "2ad66fdc01be86e3dcce776dc2b267ea1e7cdda418ce4e6a38404a6c61760967"),
    15: ("c2f74d10fd84dec79d786d4fed9239c69795dc735b8ad97f5f4edc3be0f7d261", "4dd74b0033a9f7645cdd3ff49d4813ef2838735b91a9d6878e64b88c98387e43"),
    14: ("55639f911e42f0c150f3967e57369df99ade1ce370f47c69f567aca40abefc27", "c826f120944c321877296fe1e4fed8e692b447eb958f697875206570db2c7e6c"),
    13: ("bd69a27d859c42a54d03e6c42c766dc3000e43b32029f3637d6cb759771ce0d6", "44d446066ad6701a79805a5fc314ac336ccdbac34d2d8d53f609d65a978d28f4"),
    12: (
        "c2947bab9d94971364227a4cb7ea752cee0ad6f0ef9ee81a625b6d4f04b9260f",
        "0d1f2cd7c88fb148c2c9048684bdf62d01f828b53bf2003b21f08aae685c9e53",
    ),
    11: (
        "e04e97f3b3c129672bf41800eece0a69bd3c7372e1da26e87b16f7caddeddfbb",
        "d9f1e4eb57e4817b81bbb9b02a91a39a47b96f183977224c12c9830560b2be6b",
    ),
    10: (
        "bdae0bedb45694b5de75d9c6d37860526ef21926e09cbbb774afd0fad6e56f66",
        "309e6d70a89d20d79ebd00043ec49ace9f5c607cc1f44628624e2a3472faf8e7",
    ),
    9: (
        "648590bc0387f23240a6f1f8fb35653729a35d956a26f6fe27722200183c023f",
        "aec30ead800b3a36a07687cafd92495b2c5e85307e72bb462efbda8b0a5fd140",
    ),
    8: (
        "5501eb4b77cfca3aa76863bf33ff9819715ca22a07da6b7e5df51006a26783ef",
        "0b08473d1afc9c971e6d23eeb382a4a536f8efe101a13cfcb10942e43b30c211",
    ),
    1: (
        "573da0d397c796d686354b7269094409984304961f8c55ab03bb2e46180d21ec",
        "bdb2d119b7a44f59aad813d53de244acb504c811858d0b44f63e2e81242af5d1",
    ),
    2: (
        "f7c75eea05440a35e7c846549ad32efa1c7a4f3e01297afb621b1f31b023c530",
        "40b8250eab05112c7ee9f2f4d5ac8b776d9bcb35fbf7ce1bdbb7c4e247c3397b",
    ),
    3: (
        "fdfe6e6e7c89f295cadbc13f219683d424719c7577173371d48432634888019a",
        "361094bfdbacb4ef25b86051e194d2bec5bd4a0b8a64bb5a709737f91274ee87",
    ),
    4: (
        "9bc4684bc901fb9b16cb50a2d6e6cd3ee7aac58a2b4b91f713204888292159d7",
        "cf5623d7f8ce380b7940eab20500eddaffb48f802b000e6dc31f640570765e4e",
    ),
    5: (
        "210416ff3b889875b957258c96c4703bbf332a021d35447fb4c61128f965502c",
        "8aee94b8e95564d9baf34d6b72b003372ecdf991d5ee6e139611f3f684fd37ee",
    ),
    7: (
        "e19c41417dd3c4e6843037a94fb8d993e4861bfd6d345a9965f82b4ed8effdbb",
        "48c262a470909bdcbc5ac86ebc7cea602bf9a01d4c7db9943de7aab8e44701be",
    ),
    6: (
        "17891e012b67f5b7e998cf1cc724a1728d18b3df5556559e90fc4ee47c0dc2c2",
        "451182094d27300e49d198933a92cea49bb1ce7c22a72ee244acb74907cd449d",
    ),
}
VIEWER_PROJECTION_SHA256, VIEWER_MANIFEST_SCHEMA_SHA256 = VIEWER_CONTRACT_PINS[
    VIEWER_PROFILE_REVISION
]
VIEWER_ENCODING_SHA256 = "674d32449c4c9a116fe0da1ee7ca5d7a46367f4f8cdeceee5c8c817bdbc833cb"
VIEWER_POSE_ENCODING_SHA256 = "9e5d0e7d0bccd7bf217eb889921b8936a08b3c9936dd75e25779f0b404bcf49c"
VIEWER_POSE_16_ENCODING_SHA256 = "5518df313953e7158cd66afc04e7ef6345bec94f9ea05bfeabe4d83d6524a723"
VIEWER_COMPACT_MATCH_ENCODING_SHA256 = "93ac8cc18444e40461cd3d6c1c71dfbf0e21b2f332db25185ebce7e32dbfbe69"
VIEWER_UNSUPPORTED_MATCH_ENCODING_SHA256 = "8a0800408af1ef061e435d2e62ab85843781b198896ff0a4eff7ca86f0ab9ab6"
VIEWER_BETA7_MATCH_ENCODING_SHA256 = "6fad4504d92769367a17ef301418f181117d6b1fc320bffdeebb4fdcd4947d91"
VIEWER_BETA8_MATCH_ENCODING_SHA256 = "8b1b8a17a0a6d754df0ff6dd195c0790baebc7898da60b8b6742a5c20bedefed"
VIEWER_LARGE_MATCH_ENCODING_SHA256 = "ba02fa29ac2853bf1bfcc1d2d1c490b64a605cfdaa0e55c2ee3ac295269171e1"
VIEWER_ROSTER_MATCH_ENCODING_SHA256 = "acaf04c83a4155695db3f89193bc816b3e940b1cc380f22e284c245ea2980777"
VIEWER_PARTIAL_MATCH_ENCODING_SHA256 = "55c04603d2c7f12677819f6be9443a4e3b40c91a65f817ee55be1ef5c26dc15d"
VIEWER_MATCH_ENCODING_SHA256 = "e330926579e3b6cfa18dd8591dc00d896f774aa4ae174b3d05bb934c507ac724"
VIEWER_MEDIA_TYPE = "application/vnd.halospawns.replay-delta"
VIEWER_OUTER_COMPRESSION = "identity"
VIEWER_KEYFRAME_INTERVAL = 2048
VIEWER_MAX_TICKS = 432_000
VIEWER_MAX_ARTIFACT_BYTES = 512 * 1024 * 1024
VIEWER_MAX_UNCOMPRESSED_BYTES = 8 * 1024 * 1024 * 1024
VIEWER_MAX_JSON_DEPTH = 32
VIEWER_MAX_STRING_CHARACTERS = 64 * 1024 * 1024
VIEWER_CONTAINER_HEADER_BYTES = 32
VIEWER_CONTAINER_MAGIC = b"HSRDC001"
VIEWER_CHUNK_MAGIC = b"HSRD"
VIEWER_PARTS_SCHEMA = "halospawns.viewerReplayDeltaParts.v1"
SAFE_INTEGER_MAX = (1 << 53) - 1

VALUE_NULL = 0
VALUE_FALSE = 1
VALUE_TRUE = 2
VALUE_INTEGER = 3
VALUE_FLOAT32 = 4
VALUE_FLOAT64 = 5
VALUE_STRING = 6
VALUE_ARRAY = 7
VALUE_OBJECT = 8

DELTA_SAME = 0
DELTA_REPLACE = 1
DELTA_OBJECT = 2
DELTA_ARRAY = 3
DELTA_NUMBER_XOR = 4
DELTA_FLOAT32_XOR = 5
DELTA_INTEGER_DIFFERENCE = 6
DELTA_DENSE_ARRAY = 7
DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY = 8
DELTA_FLOAT32_DIFFERENCE = 9
DELTA_DENSE_FLOAT32_XOR_ARRAY = 10
DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY = 11
DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY = 12
DELTA_FLOAT32_BIT_PREDICTION = 13
DELTA_FLOAT32_VALUE_PREDICTION = 14
DELTA_DENSE_FLOAT32_BITPACKED_ARRAY = 15

FLOAT32_MODE_XOR = 0
FLOAT32_MODE_DIFFERENCE = 1
FLOAT32_MODE_BIT_PREDICTION = 2
FLOAT32_MODE_VALUE_PREDICTION = 3

_SKIP = object()
ClosedValidator = extend(
    Draft202012Validator,
    type_checker=Draft202012Validator.TYPE_CHECKER.redefine(
        "number",
        lambda _checker, value: isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value),
    ),
)


class ViewerDeltaError(ValueError):
    """The source, pinned contract, or encoded artifact is invalid."""


@dataclass(frozen=True)
class PinnedViewerContract:
    projection: dict[str, Any]
    schema: dict[str, Any]
    encoding: dict[str, Any]
    manifest_schema: dict[str, Any]

    @property
    def encoding_sha256(self) -> str:
        if self.revision == 20:
            return "67131fa326ea9a57d0493802cf1ea45a41ce9756d5a3db9f301b538213eaa478"
        if self.revision == 18:
            return "d703d5e029257ea3d279687cc64e00b8a5c3c4634672e0265962bb4ebd300be1"
        if self.revision == 16:
            return "92c84273dd774233ab742662384ec706cc0596bb917d5e7f19f1af240cdec715"
        if self.revision == 15:
            return "37663b3b4fa91ef0d4b0a499053f498af9145fb3aac118864a0a9ded3cf9e164"
        if self.revision == 14:
            return "2949fa348e086bc65f8e155c0b9a5953be6b4386b29e4f59481c846784355764"
        if self.revision == 13:
            return VIEWER_BETA8_MATCH_ENCODING_SHA256
        if self.revision == 12:
            return VIEWER_LARGE_MATCH_ENCODING_SHA256
        if self.revision == 11:
            return VIEWER_BETA7_MATCH_ENCODING_SHA256
        if self.revision == 10:
            return VIEWER_UNSUPPORTED_MATCH_ENCODING_SHA256
        if self.revision == 9:
            return VIEWER_ROSTER_MATCH_ENCODING_SHA256
        if self.revision == 8:
            return VIEWER_COMPACT_MATCH_ENCODING_SHA256
        if self.revision == 7:
            return VIEWER_PARTIAL_MATCH_ENCODING_SHA256
        if self.revision == 6:
            return VIEWER_MATCH_ENCODING_SHA256
        if self.revision in (5, 17, 19):
            return VIEWER_POSE_16_ENCODING_SHA256
        return VIEWER_POSE_ENCODING_SHA256 if self.revision == 4 else VIEWER_ENCODING_SHA256

    @property
    def revision(self) -> int:
        return self.projection["profile_revision"]

    @property
    def manifest_sha256(self) -> str:
        return VIEWER_CONTRACT_PINS[self.revision][1]

    @property
    def source_contract(self) -> dict[str, Any]:
        return {
            "schema": VIEWER_SCHEMA,
            "profile": VIEWER_PROFILE,
            "profile_revision": self.revision,
            "projection_sha256": VIEWER_CONTRACT_PINS[self.revision][0],
        }


@dataclass(frozen=True)
class ViewerChunkPart:
    index: int
    first_tick: int
    tick_count: int
    raw_path: Path | None
    raw_bytes: int
    compressed_path: Path | None = None
    compressed_bytes: int | None = None
    compressed_sha256: str | None = None
    tick_sha256: str | None = None


@dataclass(frozen=True)
class ViewerParts:
    directory: Path
    tick_count: int
    replay: dict[str, Any]
    chunks: tuple[ViewerChunkPart, ...]
    producer: str
    projection_duration_ms: int
    encode_duration_ms: int
    tick_hash_duration_ms: int = 0
    validation_duration_ms: int = 0
    compression_duration_ms: int = 0
    chunk_write_duration_ms: int = 0
    native_viewer_duration_ms: int = 0
    worker_count: int = 0
    native_binary_path: Path | None = None
    profile_revision: int = VIEWER_PROFILE_REVISION


@dataclass(frozen=True)
class ViewerContainer:
    path: Path
    sha256: str
    size_bytes: int
    uncompressed_size_bytes: int
    tick_count: int
    chunk_count: int
    manifest: dict[str, Any]
    metrics: dict[str, int | float]


def canonical_json_bytes(value: Any) -> bytes:
    try:
        return json.dumps(
            value,
            allow_nan=False,
            ensure_ascii=False,
            separators=(",", ":"),
            sort_keys=True,
        ).encode("utf-8")
    except (TypeError, ValueError) as error:
        raise ViewerDeltaError("Contract JSON is not canonicalizable") from error


def _load_json_object(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ViewerDeltaError(f"Unable to load contract resource {path.name}") from error
    if not isinstance(value, dict):
        raise ViewerDeltaError(f"Contract resource {path.name} must contain an object")
    return value


def load_pinned_contract(
    revision: int = VIEWER_PROFILE_REVISION,
) -> PinnedViewerContract:
    if type(revision) is not int or revision not in VIEWER_CONTRACT_PINS:
        raise ViewerDeltaError("Unsupported viewer replay profile revision")
    return _load_pinned_contract(revision)


@lru_cache(maxsize=6)
def _load_pinned_contract(revision: int) -> PinnedViewerContract:
    directory = Path(__file__).resolve().parent / "contracts" / "replays"
    registry = _load_json_object(directory / "supported-contracts.json")
    projection_pin, manifest_pin = VIEWER_CONTRACT_PINS[revision]
    entry = next(
        (
            entry
            for entry in registry["supported_contracts"]
            if entry.get("profile_revision") == revision
        ),
        None,
    )
    if entry is None or entry.get("manifest_schema_sha256") != manifest_pin:
        raise ViewerDeltaError("Viewer contract registry manifest binding is invalid")
    encoding_entry = next(
        (
            entry
            for entry in registry["supported_encodings"]
            if entry.get("manifest_schema_sha256") == manifest_pin
        ),
        None,
    )
    if encoding_entry is None:
        raise ViewerDeltaError("Viewer manifest encoding is unsupported")
    projection = _load_json_object(directory / entry["projection_file"])
    schema = _load_json_object(directory / entry["schema_file"])
    encoding = _load_json_object(directory / encoding_entry["encoding_file"])
    manifest_schema = _load_json_object(
        directory / encoding_entry["manifest_schema_file"]
    )

    projection_hash = hashlib.sha256(canonical_json_bytes(projection)).hexdigest()
    encoding_hash = hashlib.sha256(canonical_json_bytes(encoding)).hexdigest()
    manifest_hash = hashlib.sha256(canonical_json_bytes(manifest_schema)).hexdigest()
    selected_contract = registry.get("selected_contract")
    selected_encoding = registry.get("selected_encoding")
    expected_contract = {
        "schema": VIEWER_SCHEMA,
        "profile": VIEWER_PROFILE,
        "profile_revision": VIEWER_PROFILE_REVISION,
        "projection_sha256": VIEWER_PROJECTION_SHA256,
    }
    expected_encoding = {
        "artifact_kind": VIEWER_ARTIFACT_KIND,
        "format": VIEWER_DELTA_FORMAT,
        "container_version": VIEWER_CONTAINER_VERSION,
        "manifest_schema_sha256": VIEWER_MANIFEST_SCHEMA_SHA256,
        "encoding_sha256": VIEWER_ENCODING_SHA256,
    }
    if selected_contract != expected_contract:
        raise ViewerDeltaError(
            "Selected viewer replay contract does not match the pinned default"
        )
    if selected_encoding != expected_encoding:
        raise ViewerDeltaError(
            "Selected viewer delta encoding does not match the pinned default"
        )
    expected_source = {
        **expected_contract,
        "profile_revision": revision,
        "projection_sha256": projection_pin,
    }
    if {key: entry.get(key) for key in expected_source} != expected_source:
        raise ViewerDeltaError("Viewer contract registry identity is invalid")
    expected_supported_encoding = {
        **expected_encoding,
        "manifest_schema_sha256": manifest_pin,
        "media_type": VIEWER_MEDIA_TYPE,
        "outer_compression": VIEWER_OUTER_COMPRESSION,
    }
    if revision in (4, 5, 17, 19):
        expected_supported_encoding.update(
            format="halospawns.viewerReplayDelta.v2", container_version=2,
            encoding_sha256=VIEWER_POSE_16_ENCODING_SHA256 if revision in (5, 17, 19) else VIEWER_POSE_ENCODING_SHA256,
        )
    if revision in (6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20):
        version = {18: 12, 20: 13}.get(revision, revision - 5)
        expected_supported_encoding.update(
            format=f"halospawns.h1MatchReplay.v{version}", container_version=version,
            encoding_sha256={6: VIEWER_MATCH_ENCODING_SHA256, 7: VIEWER_PARTIAL_MATCH_ENCODING_SHA256,
                             8: VIEWER_COMPACT_MATCH_ENCODING_SHA256,
                             9: VIEWER_ROSTER_MATCH_ENCODING_SHA256,
                             10: VIEWER_UNSUPPORTED_MATCH_ENCODING_SHA256,
                             11: VIEWER_BETA7_MATCH_ENCODING_SHA256,
                             12: VIEWER_LARGE_MATCH_ENCODING_SHA256,
                             13: VIEWER_BETA8_MATCH_ENCODING_SHA256,
                             14: "2949fa348e086bc65f8e155c0b9a5953be6b4386b29e4f59481c846784355764",
                             20: "67131fa326ea9a57d0493802cf1ea45a41ce9756d5a3db9f301b538213eaa478",
                             18: "d703d5e029257ea3d279687cc64e00b8a5c3c4634672e0265962bb4ebd300be1",
                             16: "92c84273dd774233ab742662384ec706cc0596bb917d5e7f19f1af240cdec715",
                             15: "37663b3b4fa91ef0d4b0a499053f498af9145fb3aac118864a0a9ded3cf9e164"}[revision],
        )
    if {
        key: encoding_entry.get(key) for key in expected_supported_encoding
    } != expected_supported_encoding:
        raise ViewerDeltaError("Viewer encoding registry identity is invalid")
    if projection_hash != projection_pin:
        raise ViewerDeltaError("Pinned viewer projection hash mismatch")
    if encoding_hash != expected_supported_encoding["encoding_sha256"]:
        raise ViewerDeltaError("Pinned viewer delta encoding hash mismatch")
    if manifest_hash != manifest_pin:
        raise ViewerDeltaError("Pinned viewer manifest schema hash mismatch")
    if revision in (6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20):
        return PinnedViewerContract(projection, schema, encoding, manifest_schema)
    runtime_encoding = {
        "media_type": encoding.get("media_type"),
        "outer_compression": encoding.get("outer_compression"),
        "keyframe_interval": encoding.get("keyframe_interval"),
        "container": {
            "magic_ascii": (encoding.get("container") or {}).get("magic_ascii"),
            "header_bytes": (encoding.get("container") or {}).get("header_bytes"),
            "version": (encoding.get("container") or {}).get("version"),
            "byte_order": (encoding.get("container") or {}).get("byte_order"),
            "manifest_compression": (encoding.get("container") or {}).get(
                "manifest_compression"
            ),
        },
        "chunk": {
            "magic_ascii": (encoding.get("chunk") or {}).get("magic_ascii"),
            "version": (encoding.get("chunk") or {}).get("version"),
            "byte_order": (encoding.get("chunk") or {}).get("byte_order"),
            "compression": (encoding.get("chunk") or {}).get("compression"),
            "value_tags": (encoding.get("chunk") or {}).get("value_tags"),
            "delta_tags": (encoding.get("chunk") or {}).get("delta_tags"),
            "float32_modes": (encoding.get("chunk") or {}).get("float32_modes"),
        },
    }
    expected_runtime_encoding = {
        "media_type": VIEWER_MEDIA_TYPE,
        "outer_compression": VIEWER_OUTER_COMPRESSION,
        "keyframe_interval": VIEWER_KEYFRAME_INTERVAL,
        "container": {
            "magic_ascii": VIEWER_CONTAINER_MAGIC.decode("ascii"),
            "header_bytes": VIEWER_CONTAINER_HEADER_BYTES,
            "version": VIEWER_CONTAINER_VERSION,
            "byte_order": "little_endian",
            "manifest_compression": {
                "code": 1,
                "name": "zstd",
                "level": 19,
                "checksum": True,
            },
        },
        "chunk": {
            "magic_ascii": VIEWER_CHUNK_MAGIC.decode("ascii"),
            "version": 1,
            "byte_order": "little_endian",
            "compression": {
                "name": "zstd",
                "level": 19,
                "checksum": True,
                "independent_frames": True,
            },
            "value_tags": {
                "null": VALUE_NULL,
                "false": VALUE_FALSE,
                "true": VALUE_TRUE,
                "integer": VALUE_INTEGER,
                "float32": VALUE_FLOAT32,
                "float64": VALUE_FLOAT64,
                "string": VALUE_STRING,
                "array": VALUE_ARRAY,
                "object": VALUE_OBJECT,
            },
            "delta_tags": {
                "same": DELTA_SAME,
                "replace": DELTA_REPLACE,
                "object": DELTA_OBJECT,
                "array": DELTA_ARRAY,
                "number_xor": DELTA_NUMBER_XOR,
                "float32_xor": DELTA_FLOAT32_XOR,
                "integer_difference": DELTA_INTEGER_DIFFERENCE,
                "dense_array": DELTA_DENSE_ARRAY,
                "dense_float32_difference_array": DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY,
                "float32_difference": DELTA_FLOAT32_DIFFERENCE,
                "dense_float32_xor_array": DELTA_DENSE_FLOAT32_XOR_ARRAY,
                "dense_float32_bit_prediction_array": DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY,
                "dense_float32_value_prediction_array": DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY,
                "float32_bit_prediction": DELTA_FLOAT32_BIT_PREDICTION,
                "float32_value_prediction": DELTA_FLOAT32_VALUE_PREDICTION,
                "dense_float32_bitpacked_array": DELTA_DENSE_FLOAT32_BITPACKED_ARRAY,
            },
            "float32_modes": {
                "xor": FLOAT32_MODE_XOR,
                "difference": FLOAT32_MODE_DIFFERENCE,
                "bit_prediction": FLOAT32_MODE_BIT_PREDICTION,
                "value_prediction": FLOAT32_MODE_VALUE_PREDICTION,
            },
        },
    }
    if revision in (4, 5, 17, 19):
        expected_runtime_encoding["container"].update(magic_ascii="HSRDC002", version=2)
        expected_runtime_encoding["container"]["manifest_compression"]["level"] = 6
        expected_runtime_encoding["chunk"].update(
            magic_ascii="PC01", value_tags=None, delta_tags=None, float32_modes=None,
        )
        expected_runtime_encoding["chunk"]["compression"]["level"] = 6
    if runtime_encoding != expected_runtime_encoding:
        raise ViewerDeltaError("Pinned viewer encoding constants do not match runtime")
    return PinnedViewerContract(
        projection=projection,
        schema=schema,
        encoding=encoding,
        manifest_schema=manifest_schema,
    )


def resolve_source_contract(source: Any) -> PinnedViewerContract:
    if not isinstance(source, dict):
        raise ViewerDeltaError("Viewer source contract is missing")
    contract = load_pinned_contract(source.get("profile_revision"))
    if any(source.get(key) != value for key, value in contract.source_contract.items()):
        raise ViewerDeltaError("Viewer source contract does not match a supported tuple")
    return contract


@lru_cache(maxsize=12)
def _schema_validator(revision: int, kind: str) -> Draft202012Validator:
    contract = load_pinned_contract(revision)
    if kind == "manifest":
        schema = contract.manifest_schema
    elif kind == "tick":
        schema = {"$defs": contract.schema["$defs"], "$ref": "#/$defs/tick"}
    else:
        schema = {
            **contract.schema,
            "required": [],
            "properties": {
                key: value
                for key, value in contract.schema["properties"].items()
                if key not in ("artifact", "ticks")
            },
        }
    return ClosedValidator(schema)


def validate_projected(value: Any, revision: int, kind: str) -> None:
    error = next(_schema_validator(revision, kind).iter_errors(value), None)
    if error is not None:
        path = "/".join(str(part) for part in error.absolute_path)
        raise ViewerDeltaError(f"Viewer {kind} violates its closed schema at {path}: {error.validator}")


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _is_negative_zero(value: Any) -> bool:
    return isinstance(value, float) and value == 0.0 and math.copysign(1.0, value) < 0


def _same_value(left: Any, right: Any) -> bool:
    if _is_number(left) and _is_number(right):
        if math.isnan(float(left)) and math.isnan(float(right)):
            return True
        if float(left) == 0.0 and float(right) == 0.0:
            return _is_negative_zero(left) == _is_negative_zero(right)
        return float(left) == float(right)
    if isinstance(left, (list, dict)) or isinstance(right, (list, dict)):
        return left is right
    return type(left) is type(right) and left == right


def _number_to_bits(value: int | float) -> int:
    return struct.unpack("<Q", struct.pack("<d", float(value)))[0]


def _bits_to_number(value: int) -> float:
    return struct.unpack("<d", struct.pack("<Q", value & 0xFFFFFFFFFFFFFFFF))[0]


def _number_to_float32_bits(value: int | float) -> int:
    return struct.unpack("<I", struct.pack("<f", float(value)))[0]


def _float32_bits_to_number(value: int) -> float:
    return struct.unpack("<f", struct.pack("<I", value & 0xFFFFFFFF))[0]


def _is_exact_float32(value: Any) -> bool:
    if not _is_number(value) or not math.isfinite(float(value)):
        return False
    rounded = _float32_bits_to_number(_number_to_float32_bits(value))
    return _same_value(rounded, value)


def _varuint_length(value: int) -> int:
    if value < 0:
        raise ViewerDeltaError("varuint values must be non-negative")
    return max(1, (value.bit_length() + 6) // 7)


def _signed_uint32_difference(previous_bits: int, next_bits: int) -> int:
    difference = next_bits - previous_bits
    if difference > 0x7FFFFFFF:
        difference -= 0x100000000
    if difference < -0x80000000:
        difference += 0x100000000
    return difference


def _signed_float32_bit_difference(previous: Any, next_value: Any) -> int:
    return _signed_uint32_difference(
        _number_to_float32_bits(previous), _number_to_float32_bits(next_value)
    )


def _predict_float32_bits(before_previous: Any, previous: Any) -> int:
    return (
        (2 * _number_to_float32_bits(previous))
        - _number_to_float32_bits(before_previous)
    ) & 0xFFFFFFFF


def _predict_float32_value_bits(before_previous: Any, previous: Any) -> int:
    predicted = _float32_bits_to_number(
        _number_to_float32_bits((2 * float(previous)) - float(before_previous))
    )
    return _number_to_float32_bits(predicted)


def _encode_signed_difference(value: int) -> int:
    return value * 2 if value >= 0 else (-value * 2) - 1


def _decode_signed_difference(value: int) -> int:
    return value // 2 if value % 2 == 0 else -((value + 1) // 2)


class BinaryWriter:
    def __init__(self) -> None:
        self.bytes = bytearray()
        self.strings: dict[str, int] = {}

    def write_byte(self, value: int) -> None:
        if not 0 <= value <= 255:
            raise ViewerDeltaError(f"byte value is out of range: {value}")
        self.bytes.append(value)

    def write_bytes(self, value: bytes | bytearray) -> None:
        self.bytes.extend(value)

    def write_varuint(self, value: int) -> None:
        if not isinstance(value, int) or value < 0 or value > SAFE_INTEGER_MAX:
            raise ViewerDeltaError(f"Expected a non-negative safe integer, received {value}")
        remaining = value
        while remaining >= 128:
            self.write_byte((remaining % 128) + 128)
            remaining //= 128
        self.write_byte(remaining)

    def write_string(self, value: str) -> None:
        existing = self.strings.get(value)
        if existing is not None:
            self.write_varuint(existing * 2)
            return
        encoded = value.encode("utf-8")
        self.write_varuint((len(encoded) * 2) + 1)
        self.write_bytes(encoded)
        self.strings[value] = len(self.strings)

    def finish(self) -> bytes:
        return bytes(self.bytes)


class BinaryReader:
    def __init__(self, value: bytes | bytearray) -> None:
        self.bytes = memoryview(value)
        self.offset = 0
        self.strings: list[str] = []

    def read_byte(self) -> int:
        if self.offset >= len(self.bytes):
            raise ViewerDeltaError("Unexpected end of replay delta chunk")
        value = self.bytes[self.offset]
        self.offset += 1
        return int(value)

    def read_bytes(self, length: int) -> bytes:
        end = self.offset + length
        if end > len(self.bytes):
            raise ViewerDeltaError("Unexpected end of replay delta chunk")
        value = bytes(self.bytes[self.offset:end])
        self.offset = end
        return value

    def read_varuint(self) -> int:
        value = 0
        factor = 1
        for _ in range(8):
            byte = self.read_byte()
            value += (byte & 0x7F) * factor
            if byte < 128:
                if value > SAFE_INTEGER_MAX:
                    raise ViewerDeltaError("Replay delta integer exceeds the safe range")
                return value
            factor *= 128
        raise ViewerDeltaError("Replay delta integer is malformed")

    def read_string(self) -> str:
        token = self.read_varuint()
        if token % 2 == 0:
            index = token // 2
            if index >= len(self.strings):
                raise ViewerDeltaError("Replay delta string reference is malformed")
            return self.strings[index]
        length = (token - 1) // 2
        try:
            value = self.read_bytes(length).decode("utf-8")
        except UnicodeDecodeError as error:
            raise ViewerDeltaError("Replay delta string is not UTF-8") from error
        self.strings.append(value)
        return value


def _write_number(writer: BinaryWriter, value: int | float) -> None:
    numeric = float(value)
    if not math.isfinite(numeric):
        raise ViewerDeltaError("Replay delta values must contain finite numbers")
    if (
        numeric.is_integer()
        and abs(numeric) <= SAFE_INTEGER_MAX
        and not _is_negative_zero(value)
    ):
        integer = int(numeric)
        writer.write_byte(VALUE_INTEGER)
        writer.write_byte(1 if integer < 0 else 0)
        writer.write_varuint(abs(integer))
    elif _is_exact_float32(value) and not _is_negative_zero(value):
        writer.write_byte(VALUE_FLOAT32)
        writer.write_bytes(struct.pack("<f", numeric))
    else:
        writer.write_byte(VALUE_FLOAT64)
        writer.write_bytes(struct.pack("<d", numeric))


def _write_value(writer: BinaryWriter, value: Any) -> None:
    if value is None:
        writer.write_byte(VALUE_NULL)
    elif value is False:
        writer.write_byte(VALUE_FALSE)
    elif value is True:
        writer.write_byte(VALUE_TRUE)
    elif _is_number(value):
        _write_number(writer, value)
    elif isinstance(value, str):
        writer.write_byte(VALUE_STRING)
        writer.write_string(value)
    elif isinstance(value, list):
        writer.write_byte(VALUE_ARRAY)
        writer.write_varuint(len(value))
        for item in value:
            _write_value(writer, item)
    elif isinstance(value, dict):
        writer.write_byte(VALUE_OBJECT)
        writer.write_varuint(len(value))
        for key, item in value.items():
            writer.write_string(str(key))
            _write_value(writer, item)
    else:
        raise ViewerDeltaError(f"Unsupported replay delta value type: {type(value).__name__}")


def _read_value(reader: BinaryReader) -> Any:
    tag = reader.read_byte()
    if tag == VALUE_NULL:
        return None
    if tag == VALUE_FALSE:
        return False
    if tag == VALUE_TRUE:
        return True
    if tag == VALUE_INTEGER:
        sign = reader.read_byte()
        if sign not in (0, 1):
            raise ViewerDeltaError("Replay delta integer sign is malformed")
        magnitude = reader.read_varuint()
        return -magnitude if sign else magnitude
    if tag == VALUE_FLOAT32:
        return struct.unpack("<f", reader.read_bytes(4))[0]
    if tag == VALUE_FLOAT64:
        return struct.unpack("<d", reader.read_bytes(8))[0]
    if tag == VALUE_STRING:
        return reader.read_string()
    if tag == VALUE_ARRAY:
        return [_read_value(reader) for _ in range(reader.read_varuint())]
    if tag == VALUE_OBJECT:
        output: dict[str, Any] = {}
        for _ in range(reader.read_varuint()):
            key = reader.read_string()
            output[key] = _read_value(reader)
        return output
    raise ViewerDeltaError(f"Unknown replay delta value tag {tag}")


def _float32_candidate(kind: int, mode: int, residuals: list[int]) -> dict[str, Any]:
    varint_bytes = sum(_varuint_length(value) for value in residuals)
    bit_width = max((value.bit_length() for value in residuals), default=0)
    bitpacked_bytes = 2 + math.ceil((bit_width * len(residuals)) / 8)
    if bitpacked_bytes <= varint_bytes * 0.75:
        return {
            "kind": DELTA_DENSE_FLOAT32_BITPACKED_ARRAY,
            "mode": mode,
            "bit_width": bit_width,
            "residuals": residuals,
            "bytes": bitpacked_bytes,
        }
    return {"kind": kind, "residuals": residuals, "bytes": varint_bytes}


def create_replay_delta(previous: Any, next_value: Any, before_previous: Any = _SKIP) -> Any:
    if _same_value(previous, next_value):
        return None
    if _is_number(previous) and _is_number(next_value):
        return {"kind": DELTA_NUMBER_XOR, "value": next_value}
    if isinstance(previous, list) and isinstance(next_value, list):
        if (
            len(previous) == len(next_value)
            and next_value
            and all(_is_exact_float32(value) for value in previous)
            and all(_is_exact_float32(value) for value in next_value)
        ):
            if all(_same_value(value, previous[index]) for index, value in enumerate(next_value)):
                return None
            candidates = [
                _float32_candidate(
                    DELTA_DENSE_FLOAT32_XOR_ARRAY,
                    FLOAT32_MODE_XOR,
                    [
                        _number_to_float32_bits(previous[index])
                        ^ _number_to_float32_bits(value)
                        for index, value in enumerate(next_value)
                    ],
                ),
                _float32_candidate(
                    DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY,
                    FLOAT32_MODE_DIFFERENCE,
                    [
                        _encode_signed_difference(
                            _signed_float32_bit_difference(previous[index], value)
                        )
                        for index, value in enumerate(next_value)
                    ],
                ),
            ]
            if (
                isinstance(before_previous, list)
                and len(before_previous) == len(previous)
                and all(_is_exact_float32(value) for value in before_previous)
            ):
                candidates.extend(
                    [
                        _float32_candidate(
                            DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY,
                            FLOAT32_MODE_BIT_PREDICTION,
                            [
                                _encode_signed_difference(
                                    _signed_uint32_difference(
                                        _predict_float32_bits(
                                            before_previous[index], previous[index]
                                        ),
                                        _number_to_float32_bits(value),
                                    )
                                )
                                for index, value in enumerate(next_value)
                            ],
                        ),
                        _float32_candidate(
                            DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY,
                            FLOAT32_MODE_VALUE_PREDICTION,
                            [
                                _encode_signed_difference(
                                    _signed_uint32_difference(
                                        _predict_float32_value_bits(
                                            before_previous[index], previous[index]
                                        ),
                                        _number_to_float32_bits(value),
                                    )
                                )
                                for index, value in enumerate(next_value)
                            ],
                        ),
                    ]
                )
            candidates.sort(key=lambda candidate: candidate["bytes"])
            selected = candidates[0]
            return {
                "kind": selected["kind"],
                "values": next_value,
                "mode": selected.get("mode"),
                "bit_width": selected.get("bit_width"),
                "residuals": selected["residuals"],
            }

        deltas: list[Any] = []
        changes: list[tuple[int, Any]] = []
        for index, item in enumerate(next_value):
            delta = create_replay_delta(
                previous[index] if index < len(previous) else _SKIP,
                item,
                before_previous[index]
                if isinstance(before_previous, list) and index < len(before_previous)
                else _SKIP,
            )
            deltas.append(delta)
            if delta is not None:
                changes.append((index, delta))
        if len(previous) == len(next_value) and not changes:
            return None
        if len(previous) == len(next_value) and len(changes) > len(next_value) / 2:
            return {"kind": DELTA_DENSE_ARRAY, "deltas": deltas}
        return {"kind": DELTA_ARRAY, "length": len(next_value), "changes": changes}

    if isinstance(previous, dict) and isinstance(next_value, dict):
        deletions = [key for key in previous if key not in next_value]
        changes = []
        for key, item in next_value.items():
            delta = create_replay_delta(
                previous.get(key, _SKIP),
                item,
                before_previous.get(key, _SKIP)
                if isinstance(before_previous, dict)
                else _SKIP,
            )
            if delta is not None:
                changes.append((key, delta))
        if not deletions and not changes:
            return None
        return {"kind": DELTA_OBJECT, "deletions": deletions, "changes": changes}
    return {"kind": DELTA_REPLACE, "value": next_value}


def _write_number_xor(writer: BinaryWriter, previous: Any, next_value: Any) -> None:
    xor = _number_to_bits(previous) ^ _number_to_bits(next_value)
    if xor == 0:
        raise ViewerDeltaError("Replay number XOR delta must not be empty")
    trailing_bytes = 0
    significant = xor
    while trailing_bytes < 7 and significant & 0xFF == 0:
        significant >>= 8
        trailing_bytes += 1
    significant_bytes = max(1, (significant.bit_length() + 7) // 8)
    writer.write_byte((trailing_bytes << 4) | (significant_bytes - 1))
    writer.write_bytes(significant.to_bytes(significant_bytes, "little"))


def _write_number_delta(
    writer: BinaryWriter, previous: Any, next_value: Any, before_previous: Any
) -> None:
    difference = float(next_value) - float(previous)
    if (
        float(previous).is_integer()
        and abs(float(previous)) <= SAFE_INTEGER_MAX
        and float(next_value).is_integer()
        and abs(float(next_value)) <= SAFE_INTEGER_MAX
        and not _is_negative_zero(previous)
        and not _is_negative_zero(next_value)
        and difference.is_integer()
        and abs(difference) <= SAFE_INTEGER_MAX // 2
    ):
        integer_difference = int(difference)
        writer.write_byte(DELTA_INTEGER_DIFFERENCE)
        writer.write_varuint(_encode_signed_difference(integer_difference))
        return
    if _is_exact_float32(previous) and _is_exact_float32(next_value):
        candidates = [
            {
                "tag": DELTA_FLOAT32_XOR,
                "value": _number_to_float32_bits(previous)
                ^ _number_to_float32_bits(next_value),
            },
            {
                "tag": DELTA_FLOAT32_DIFFERENCE,
                "value": _encode_signed_difference(
                    _signed_float32_bit_difference(previous, next_value)
                ),
            },
        ]
        if _is_exact_float32(before_previous):
            candidates.extend(
                [
                    {
                        "tag": DELTA_FLOAT32_BIT_PREDICTION,
                        "value": _encode_signed_difference(
                            _signed_uint32_difference(
                                _predict_float32_bits(before_previous, previous),
                                _number_to_float32_bits(next_value),
                            )
                        ),
                    },
                    {
                        "tag": DELTA_FLOAT32_VALUE_PREDICTION,
                        "value": _encode_signed_difference(
                            _signed_uint32_difference(
                                _predict_float32_value_bits(before_previous, previous),
                                _number_to_float32_bits(next_value),
                            )
                        ),
                    },
                ]
            )
        candidates.sort(key=lambda candidate: _varuint_length(candidate["value"]))
        writer.write_byte(candidates[0]["tag"])
        writer.write_varuint(candidates[0]["value"])
        return
    writer.write_byte(DELTA_NUMBER_XOR)
    _write_number_xor(writer, previous, next_value)


def _write_packed_unsigned(writer: BinaryWriter, values: list[int], bit_width: int) -> None:
    if bit_width == 0:
        return
    accumulator = 0
    accumulator_bits = 0
    for value in values:
        accumulator |= value << accumulator_bits
        accumulator_bits += bit_width
        while accumulator_bits >= 8:
            writer.write_byte(accumulator & 0xFF)
            accumulator >>= 8
            accumulator_bits -= 8
    if accumulator_bits:
        writer.write_byte(accumulator & 0xFF)


def _read_packed_unsigned(reader: BinaryReader, count: int, bit_width: int) -> list[int]:
    if bit_width == 0:
        return [0] * count
    mask = (1 << bit_width) - 1
    values: list[int] = []
    accumulator = 0
    accumulator_bits = 0
    while len(values) < count:
        while accumulator_bits < bit_width:
            accumulator |= reader.read_byte() << accumulator_bits
            accumulator_bits += 8
        values.append(accumulator & mask)
        accumulator >>= bit_width
        accumulator_bits -= bit_width
    return values


def _write_delta(
    writer: BinaryWriter, previous: Any, delta: Any, before_previous: Any = _SKIP
) -> None:
    if delta is None:
        writer.write_byte(DELTA_SAME)
        return
    if delta["kind"] == DELTA_NUMBER_XOR:
        _write_number_delta(writer, previous, delta["value"], before_previous)
        return
    kind = delta["kind"]
    writer.write_byte(kind)
    if kind == DELTA_REPLACE:
        _write_value(writer, delta["value"])
    elif kind == DELTA_OBJECT:
        writer.write_varuint(len(delta["deletions"]))
        for key in delta["deletions"]:
            writer.write_string(key)
        writer.write_varuint(len(delta["changes"]))
        for key, child in delta["changes"]:
            writer.write_string(key)
            _write_delta(
                writer,
                previous.get(key, _SKIP),
                child,
                before_previous.get(key, _SKIP)
                if isinstance(before_previous, dict)
                else _SKIP,
            )
    elif kind == DELTA_ARRAY:
        writer.write_varuint(delta["length"])
        writer.write_varuint(len(delta["changes"]))
        for index, child in delta["changes"]:
            writer.write_varuint(index)
            _write_delta(
                writer,
                previous[index] if index < len(previous) else _SKIP,
                child,
                before_previous[index]
                if isinstance(before_previous, list) and index < len(before_previous)
                else _SKIP,
            )
    elif kind == DELTA_DENSE_ARRAY:
        for index, child in enumerate(delta["deltas"]):
            _write_delta(
                writer,
                previous[index],
                child,
                before_previous[index]
                if isinstance(before_previous, list)
                else _SKIP,
            )
    elif kind == DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY:
        for index, value in enumerate(delta["values"]):
            writer.write_varuint(
                _encode_signed_difference(
                    _signed_float32_bit_difference(previous[index], value)
                )
            )
    elif kind == DELTA_DENSE_FLOAT32_XOR_ARRAY:
        for index, value in enumerate(delta["values"]):
            writer.write_varuint(
                _number_to_float32_bits(previous[index]) ^ _number_to_float32_bits(value)
            )
    elif kind in (
        DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY,
        DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY,
    ):
        predictor = (
            _predict_float32_bits
            if kind == DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY
            else _predict_float32_value_bits
        )
        for index, value in enumerate(delta["values"]):
            writer.write_varuint(
                _encode_signed_difference(
                    _signed_uint32_difference(
                        predictor(before_previous[index], previous[index]),
                        _number_to_float32_bits(value),
                    )
                )
            )
    elif kind == DELTA_DENSE_FLOAT32_BITPACKED_ARRAY:
        writer.write_byte(delta["mode"])
        writer.write_byte(delta["bit_width"])
        _write_packed_unsigned(writer, delta["residuals"], delta["bit_width"])
    else:
        raise ViewerDeltaError(f"Unknown replay delta kind {kind}")


def encode_replay_delta_chunk(ticks: list[Any], *, first_tick: int = 0) -> bytes:
    if not ticks:
        raise ViewerDeltaError("Replay delta chunks require at least one tick")
    writer = BinaryWriter()
    writer.write_bytes(VIEWER_CHUNK_MAGIC)
    writer.write_byte(VIEWER_CONTAINER_VERSION)
    writer.write_varuint(first_tick)
    writer.write_varuint(len(ticks))
    _write_value(writer, ticks[0])
    for index in range(1, len(ticks)):
        before_previous = ticks[index - 2] if index > 1 else _SKIP
        _write_delta(
            writer,
            ticks[index - 1],
            create_replay_delta(ticks[index - 1], ticks[index], before_previous),
            before_previous,
        )
    return writer.finish()


def _read_number_xor(reader: BinaryReader, previous: Any) -> float:
    if not _is_number(previous):
        raise ViewerDeltaError("Replay number XOR base is malformed")
    descriptor = reader.read_byte()
    trailing_bytes = descriptor >> 4
    significant_bytes = (descriptor & 0x0F) + 1
    if trailing_bytes + significant_bytes > 8:
        raise ViewerDeltaError("Replay number XOR delta is malformed")
    significant = int.from_bytes(reader.read_bytes(significant_bytes), "little")
    return _bits_to_number(
        _number_to_bits(previous) ^ (significant << (trailing_bytes * 8))
    )


def _read_float32_xor(reader: BinaryReader, previous: Any) -> float:
    if not _is_exact_float32(previous):
        raise ViewerDeltaError("Replay float32 XOR base is malformed")
    xor = reader.read_varuint()
    if xor > 0xFFFFFFFF:
        raise ViewerDeltaError("Replay float32 XOR delta is malformed")
    return _float32_bits_to_number(_number_to_float32_bits(previous) ^ xor)


def _read_integer_difference(reader: BinaryReader, previous: Any) -> int:
    if (
        not _is_number(previous)
        or not float(previous).is_integer()
        or abs(float(previous)) > SAFE_INTEGER_MAX
    ):
        raise ViewerDeltaError("Replay integer delta base is malformed")
    next_value = int(previous) + _decode_signed_difference(reader.read_varuint())
    if abs(next_value) > SAFE_INTEGER_MAX:
        raise ViewerDeltaError("Replay integer delta exceeds the safe range")
    return next_value


def _read_float32_difference(reader: BinaryReader, previous: Any) -> float:
    if not _is_exact_float32(previous):
        raise ViewerDeltaError("Replay float32 difference base is malformed")
    difference = _decode_signed_difference(reader.read_varuint())
    if not -0x80000000 <= difference <= 0x7FFFFFFF:
        raise ViewerDeltaError("Replay float32 difference is malformed")
    return _float32_bits_to_number(_number_to_float32_bits(previous) + difference)


def _read_float32_prediction(
    reader: BinaryReader,
    before_previous: Any,
    previous: Any,
    predictor: Any,
) -> float:
    if not _is_exact_float32(before_previous) or not _is_exact_float32(previous):
        raise ViewerDeltaError("Replay float32 prediction base is malformed")
    difference = _decode_signed_difference(reader.read_varuint())
    if not -0x80000000 <= difference <= 0x7FFFFFFF:
        raise ViewerDeltaError("Replay float32 prediction is malformed")
    return _float32_bits_to_number(predictor(before_previous, previous) + difference)


def _read_patched_value(
    reader: BinaryReader, previous: Any, before_previous: Any = _SKIP
) -> Any:
    tag = reader.read_byte()
    if tag == DELTA_SAME:
        return previous
    if tag == DELTA_REPLACE:
        return _read_value(reader)
    if tag == DELTA_NUMBER_XOR:
        return _read_number_xor(reader, previous)
    if tag == DELTA_FLOAT32_XOR:
        return _read_float32_xor(reader, previous)
    if tag == DELTA_INTEGER_DIFFERENCE:
        return _read_integer_difference(reader, previous)
    if tag == DELTA_FLOAT32_DIFFERENCE:
        return _read_float32_difference(reader, previous)
    if tag == DELTA_FLOAT32_BIT_PREDICTION:
        return _read_float32_prediction(
            reader, before_previous, previous, _predict_float32_bits
        )
    if tag == DELTA_FLOAT32_VALUE_PREDICTION:
        return _read_float32_prediction(
            reader, before_previous, previous, _predict_float32_value_bits
        )
    if tag == DELTA_OBJECT:
        if not isinstance(previous, dict):
            raise ViewerDeltaError("Replay object delta base is malformed")
        next_value = dict(previous)
        for _ in range(reader.read_varuint()):
            next_value.pop(reader.read_string(), None)
        for _ in range(reader.read_varuint()):
            key = reader.read_string()
            next_value[key] = _read_patched_value(
                reader,
                previous.get(key, _SKIP),
                before_previous.get(key, _SKIP)
                if isinstance(before_previous, dict)
                else _SKIP,
            )
        return next_value
    if tag == DELTA_ARRAY:
        if not isinstance(previous, list):
            raise ViewerDeltaError("Replay array delta base is malformed")
        length = reader.read_varuint()
        next_value = previous[:length]
        if length > len(next_value):
            next_value.extend([_SKIP] * (length - len(next_value)))
        for _ in range(reader.read_varuint()):
            index = reader.read_varuint()
            if index >= length:
                raise ViewerDeltaError("Replay array delta index is malformed")
            next_value[index] = _read_patched_value(
                reader,
                previous[index] if index < len(previous) else _SKIP,
                before_previous[index]
                if isinstance(before_previous, list) and index < len(before_previous)
                else _SKIP,
            )
        if any(item is _SKIP for item in next_value):
            raise ViewerDeltaError("Replay array delta left an undefined item")
        return next_value
    if tag == DELTA_DENSE_ARRAY:
        if not isinstance(previous, list):
            raise ViewerDeltaError("Replay dense array delta base is malformed")
        return [
            _read_patched_value(
                reader,
                value,
                before_previous[index]
                if isinstance(before_previous, list)
                else _SKIP,
            )
            for index, value in enumerate(previous)
        ]
    if tag in (
        DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY,
        DELTA_DENSE_FLOAT32_XOR_ARRAY,
        DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY,
        DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY,
        DELTA_DENSE_FLOAT32_BITPACKED_ARRAY,
    ):
        if not isinstance(previous, list) or not all(
            _is_exact_float32(value) for value in previous
        ):
            raise ViewerDeltaError("Replay dense float32 array base is malformed")
        if tag == DELTA_DENSE_FLOAT32_DIFFERENCE_ARRAY:
            output = []
            for value in previous:
                difference = _decode_signed_difference(reader.read_varuint())
                if not -0x80000000 <= difference <= 0x7FFFFFFF:
                    raise ViewerDeltaError("Replay dense float32 difference is malformed")
                output.append(
                    _float32_bits_to_number(_number_to_float32_bits(value) + difference)
                )
            return output
        if tag == DELTA_DENSE_FLOAT32_XOR_ARRAY:
            output = []
            for value in previous:
                xor = reader.read_varuint()
                if xor > 0xFFFFFFFF:
                    raise ViewerDeltaError("Replay dense float32 XOR delta is malformed")
                output.append(
                    _float32_bits_to_number(_number_to_float32_bits(value) ^ xor)
                )
            return output
        if tag in (
            DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY,
            DELTA_DENSE_FLOAT32_VALUE_PREDICTION_ARRAY,
        ):
            if (
                not isinstance(before_previous, list)
                or len(before_previous) != len(previous)
                or not all(_is_exact_float32(value) for value in before_previous)
            ):
                raise ViewerDeltaError("Replay dense float32 prediction base is malformed")
            predictor = (
                _predict_float32_bits
                if tag == DELTA_DENSE_FLOAT32_BIT_PREDICTION_ARRAY
                else _predict_float32_value_bits
            )
            output = []
            for index, value in enumerate(previous):
                difference = _decode_signed_difference(reader.read_varuint())
                if not -0x80000000 <= difference <= 0x7FFFFFFF:
                    raise ViewerDeltaError("Replay dense float32 prediction is malformed")
                output.append(
                    _float32_bits_to_number(
                        predictor(before_previous[index], value) + difference
                    )
                )
            return output

        mode = reader.read_byte()
        bit_width = reader.read_byte()
        if mode > FLOAT32_MODE_VALUE_PREDICTION or bit_width > 32:
            raise ViewerDeltaError("Replay dense bitpacked float32 metadata is malformed")
        if mode >= FLOAT32_MODE_BIT_PREDICTION and (
            not isinstance(before_previous, list)
            or len(before_previous) != len(previous)
            or not all(_is_exact_float32(value) for value in before_previous)
        ):
            raise ViewerDeltaError("Replay dense bitpacked prediction base is malformed")
        residuals = _read_packed_unsigned(reader, len(previous), bit_width)
        output = []
        for index, value in enumerate(previous):
            previous_bits = _number_to_float32_bits(value)
            if mode == FLOAT32_MODE_XOR:
                bits = previous_bits ^ residuals[index]
            elif mode == FLOAT32_MODE_DIFFERENCE:
                bits = previous_bits + _decode_signed_difference(residuals[index])
            elif mode == FLOAT32_MODE_BIT_PREDICTION:
                bits = _predict_float32_bits(before_previous[index], value) + _decode_signed_difference(
                    residuals[index]
                )
            else:
                bits = _predict_float32_value_bits(
                    before_previous[index], value
                ) + _decode_signed_difference(residuals[index])
            output.append(_float32_bits_to_number(bits))
        return output
    raise ViewerDeltaError(f"Unknown replay delta tag {tag}")


def decode_replay_delta_chunk(value: bytes | bytearray) -> tuple[int, list[Any]]:
    reader = BinaryReader(value)
    if reader.read_bytes(4) != VIEWER_CHUNK_MAGIC:
        raise ViewerDeltaError("Replay delta chunk magic is invalid")
    version = reader.read_byte()
    if version != VIEWER_CONTAINER_VERSION:
        raise ViewerDeltaError(f"Unsupported replay delta version {version}")
    first_tick = reader.read_varuint()
    tick_count = reader.read_varuint()
    if tick_count < 1:
        raise ViewerDeltaError("Replay delta chunk tick count is invalid")
    ticks = [_read_value(reader)]
    for index in range(1, tick_count):
        ticks.append(
            _read_patched_value(
                reader,
                ticks[index - 1],
                ticks[index - 2] if index > 1 else _SKIP,
            )
        )
    if reader.offset != len(reader.bytes):
        raise ViewerDeltaError("Replay delta chunk contains trailing bytes")
    return first_tick, ticks


@dataclass(frozen=True)
class _ProjectionContext:
    definitions: dict[str, Any]
    limits: dict[str, int]


def _resolve_node(node: Any, context: _ProjectionContext) -> Any:
    seen: set[str] = set()
    while isinstance(node, dict) and node.get("kind") == "ref":
        name = node.get("name")
        if not isinstance(name, str) or name in seen:
            raise ViewerDeltaError("Projection contains an invalid reference")
        seen.add(name)
        node = context.definitions.get(name)
    if node is None:
        raise ViewerDeltaError("Projection references an unknown definition")
    return node


def _collection_limit(node: dict[str, Any], context: _ProjectionContext) -> int:
    raw_limit = node.get("take_first", node.get("max_items", node.get("limit")))
    limit = context.limits.get(raw_limit) if isinstance(raw_limit, str) else raw_limit
    if not isinstance(limit, int) or limit < 0:
        raise ViewerDeltaError("Projection collection limit is malformed")
    return limit


def _normalize_scalar(value: Any, *, nullable: bool = False) -> Any:
    if value is None:
        if nullable:
            return None
        raise ViewerDeltaError("Projection expected a non-null scalar")
    if isinstance(value, (list, dict)) or not isinstance(value, (str, int, float, bool)):
        raise ViewerDeltaError("Projection expected a JSON scalar")
    if _is_number(value):
        numeric = float(value)
        if not math.isfinite(numeric):
            raise ViewerDeltaError("Projection rejects non-finite numbers")
        if isinstance(value, int) and abs(value) > SAFE_INTEGER_MAX:
            return numeric
    return value


def project_value(node: Any, value: Any, *, context: _ProjectionContext) -> Any:
    if value is None and _nullable_node(node):
        return None
    node = _resolve_node(node, context)
    if node == "scalar":
        return _normalize_scalar(value)
    if node == "nullable_scalar":
        return _normalize_scalar(value, nullable=True)
    if not isinstance(node, dict):
        raise ViewerDeltaError("Projection node is malformed")
    kind = node.get("kind")
    if kind == "object":
        if not isinstance(value, Mapping):
            raise ViewerDeltaError("Projection expected an object")
        fields = node.get("fields")
        if not isinstance(fields, dict):
            raise ViewerDeltaError("Projection object fields are malformed")
        required = node.get("required", [])
        if any(key not in value or value[key] is None for key in required):
            raise ViewerDeltaError("Projection is missing a required object field")
        output: dict[str, Any] = {}
        for output_key, child in fields.items():
            if isinstance(child, dict) and child.get("kind") == "generated":
                continue
            source_key = child.get("source", output_key) if isinstance(child, dict) else output_key
            item = value.get(source_key, _SKIP)
            if item is _SKIP or (item is None and not _nullable_node(child)):
                continue
            output[output_key] = project_value(child, item, context=context)
        return output
    if kind == "map":
        if not isinstance(value, Mapping):
            raise ViewerDeltaError("Projection expected a dynamic object map")
        if len(value) > _collection_limit(node, context):
            raise ViewerDeltaError("Projection map exceeds its pinned limit")
        return {
            str(key): project_value(node.get("values"), item, context=context)
            for key, item in value.items()
            if item is not None
        }
    if kind == "array":
        if not isinstance(value, list):
            raise ViewerDeltaError("Projection expected an array")
        limit = _collection_limit(node, context)
        if "take_first" in node:
            source_items = value[:limit]
        else:
            if len(value) > limit:
                raise ViewerDeltaError("Projection array exceeds its pinned limit")
            source_items = value
        return [
            project_value(node.get("items"), item, context=context)
            for item in source_items
        ]
    raise ViewerDeltaError(f"Unsupported projection node kind: {kind}")


def _nullable_node(node: Any) -> bool:
    return node == "nullable_scalar" or (isinstance(node, dict) and node.get("nullable") is True)


@dataclass
class _ProjectionFrame:
    node: dict[str, Any]
    container: dict[str, Any] | list[Any]
    pending_key: str | None = None
    source_items: int = 0


class ProjectedEventBuilder:
    def __init__(self, node: Any, context: _ProjectionContext) -> None:
        self.root_node = node
        self.context = context
        self.frames: list[_ProjectionFrame] = []
        self.skip_depth = 0
        self.value: Any = _SKIP
        self.complete = False

    def feed(self, event: str, value: Any) -> None:
        if self.complete:
            raise ViewerDeltaError("Projection builder received trailing input")
        if self.skip_depth:
            if event in ("start_map", "start_array"):
                self.skip_depth += 1
            elif event in ("end_map", "end_array"):
                self.skip_depth -= 1
            return
        if event == "map_key":
            if not self.frames or not isinstance(self.frames[-1].container, dict):
                raise ViewerDeltaError("Projection received an unexpected object key")
            self.frames[-1].pending_key = str(value)
            return
        if event in ("end_map", "end_array"):
            if not self.frames:
                raise ViewerDeltaError("Projection received an unexpected container end")
            frame = self.frames.pop()
            expected = "end_map" if isinstance(frame.container, dict) else "end_array"
            if event != expected:
                raise ViewerDeltaError("Projection container shape changed")
            required = frame.node.get("required", [])
            if isinstance(frame.container, dict) and any(
                key not in frame.container for key in required
            ):
                raise ViewerDeltaError("Projection is missing a required object field")
            if isinstance(frame.container, dict) and frame.node.get("kind") == "object":
                fields = frame.node.get("fields") or {}
                ordered = {
                    key: frame.container[key]
                    for key in fields
                    if key in frame.container
                }
                frame.container.clear()
                frame.container.update(ordered)
            if not self.frames:
                self.value = frame.container
                self.complete = True
            return

        node, attach = self._next_node()
        if node is _SKIP:
            if event in ("start_map", "start_array"):
                self.skip_depth = 1
            return
        resolved = _resolve_node(node, self.context)
        if event in ("start_map", "start_array"):
            if not isinstance(resolved, dict):
                raise ViewerDeltaError("Projection expected a scalar")
            kind = resolved.get("kind")
            if (event == "start_map" and kind not in ("object", "map")) or (
                event == "start_array" and kind != "array"
            ):
                raise ViewerDeltaError("Projection source has the wrong container type")
            container: dict[str, Any] | list[Any] = {} if event == "start_map" else []
            self._attach(attach, container)
            self.frames.append(_ProjectionFrame(node=resolved, container=container))
            return
        if event in ("null", "boolean", "integer", "double", "number", "string"):
            if value is None and (
                attach[0] == "map" or (attach[0] == "object" and not _nullable_node(node))
            ):
                return
            if value is None and _nullable_node(node):
                projected = None
            elif resolved == "scalar":
                projected = _normalize_scalar(value)
            elif resolved == "nullable_scalar":
                projected = _normalize_scalar(value, nullable=True)
            else:
                raise ViewerDeltaError("Projection source has the wrong scalar type")
            self._attach(attach, projected)
            if not self.frames:
                self.value = projected
                self.complete = True
            return
        raise ViewerDeltaError(f"Projection received unsupported event {event}")

    def _next_node(self) -> tuple[Any, tuple[str, str | None]]:
        if not self.frames:
            return self.root_node, ("root", None)
        frame = self.frames[-1]
        kind = frame.node.get("kind")
        if kind == "object":
            source_key = frame.pending_key
            frame.pending_key = None
            fields = frame.node.get("fields") or {}
            output_key = None
            child = None
            for candidate_key, candidate_child in fields.items():
                candidate_source = (
                    candidate_child.get("source", candidate_key)
                    if isinstance(candidate_child, dict)
                    else candidate_key
                )
                if candidate_source == source_key:
                    output_key = candidate_key
                    child = candidate_child
                    break
            if isinstance(child, dict) and child.get("kind") == "generated":
                child = None
            return (child if child is not None else _SKIP), ("object", output_key)
        if kind == "map":
            key = frame.pending_key
            frame.pending_key = None
            frame.source_items += 1
            if frame.source_items > _collection_limit(frame.node, self.context):
                raise ViewerDeltaError("Projection map exceeds its pinned limit")
            return frame.node.get("values"), ("map", key)
        if kind == "array":
            frame.source_items += 1
            limit = _collection_limit(frame.node, self.context)
            if frame.source_items > limit:
                if "take_first" in frame.node:
                    return _SKIP, ("array", None)
                raise ViewerDeltaError("Projection array exceeds its pinned limit")
            return frame.node.get("items"), ("array", None)
        raise ViewerDeltaError("Projection frame kind is malformed")

    def _attach(self, target: tuple[str, str | None], value: Any) -> None:
        kind, key = target
        if kind == "root":
            return
        parent = self.frames[-1].container
        if kind in ("object", "map"):
            if not isinstance(parent, dict) or key is None:
                raise ViewerDeltaError("Projection object attachment is malformed")
            parent[key] = value
        elif kind == "array":
            if not isinstance(parent, list):
                raise ViewerDeltaError("Projection array attachment is malformed")
            parent.append(value)


class ViewerPartsWriter:
    def __init__(
        self, directory: Path, *, producer: str, revision: int = VIEWER_PROFILE_REVISION
    ) -> None:
        self.directory = directory
        self.directory.mkdir(parents=True, exist_ok=True)
        self.producer = producer
        self.revision = revision
        self.pending_ticks: list[Any] = []
        self.tick_count = 0
        self.chunks: list[ViewerChunkPart] = []
        self.encode_duration_ms = 0

    def add_tick(self, tick: Any) -> None:
        validate_projected(tick, self.revision, "tick")
        if self.tick_count >= (540_000 if self.revision == 19 else VIEWER_MAX_TICKS):
            raise ViewerDeltaError("Replay tick count exceeds the pinned contract limit")
        self.pending_ticks.append(tick)
        self.tick_count += 1
        if len(self.pending_ticks) == VIEWER_KEYFRAME_INTERVAL:
            self._flush_chunk()

    def finish(
        self, replay: dict[str, Any], *, projection_duration_ms: int
    ) -> ViewerParts:
        self._flush_chunk()
        if self.tick_count < 1:
            raise ViewerDeltaError("Viewer artifacts require at least one replay tick")
        validate_projected(replay, self.revision, "replay")
        return ViewerParts(
            directory=self.directory,
            tick_count=self.tick_count,
            replay=replay,
            chunks=tuple(self.chunks),
            producer=self.producer,
            projection_duration_ms=projection_duration_ms,
            encode_duration_ms=self.encode_duration_ms,
            profile_revision=self.revision,
        )

    def _flush_chunk(self) -> None:
        if not self.pending_ticks:
            return
        started = time.perf_counter()
        first_tick = self.tick_count - len(self.pending_ticks)
        raw = encode_replay_delta_chunk(self.pending_ticks, first_tick=first_tick)
        decoded_first_tick, decoded_ticks = decode_replay_delta_chunk(raw)
        if decoded_first_tick != first_tick or not _deep_exact_equal(
            decoded_ticks, self.pending_ticks
        ):
            raise ViewerDeltaError("Replay delta chunk failed lossless self-validation")
        index = len(self.chunks)
        raw_path = self.directory / f"chunk-{index:05d}.hsrd"
        raw_path.write_bytes(raw)
        self.chunks.append(
            ViewerChunkPart(
                index=index,
                first_tick=first_tick,
                tick_count=len(self.pending_ticks),
                raw_path=raw_path,
                raw_bytes=len(raw),
            )
        )
        self.pending_ticks = []
        self.encode_duration_ms += round((time.perf_counter() - started) * 1000)


def _deep_exact_equal(left: Any, right: Any) -> bool:
    if _is_number(left) and _is_number(right):
        return _same_value(left, right)
    if isinstance(left, list) and isinstance(right, list):
        return len(left) == len(right) and all(
            _deep_exact_equal(left[index], right[index]) for index in range(len(left))
        )
    if isinstance(left, dict) and isinstance(right, dict):
        # Object deltas append newly present keys; JSON member order is not a value.
        return left.keys() == right.keys() and all(
            _deep_exact_equal(left[key], right[key]) for key in left
        )
    return type(left) is type(right) and left == right


def build_python_viewer_parts(
    json_path: Path, directory: Path, *, revision: int = VIEWER_PROFILE_REVISION
) -> ViewerParts:
    contract = load_pinned_contract(revision)
    projection = contract.projection
    definitions = projection.get("definitions")
    limits = projection.get("limits")
    root = projection.get("root")
    if not isinstance(definitions, dict) or not isinstance(limits, dict) or not isinstance(root, dict):
        raise ViewerDeltaError("Pinned projection document is malformed")
    root_fields = root.get("fields")
    if not isinstance(root_fields, dict):
        raise ViewerDeltaError("Pinned projection root fields are malformed")
    context = _ProjectionContext(definitions=definitions, limits=limits)
    writer = ViewerPartsWriter(directory, producer="python-ijson", revision=revision)
    top_level: dict[str, Any] = {}
    active_key: str | None = None
    active_builder: ProjectedEventBuilder | None = None
    source_depth = 0
    started = time.perf_counter()

    try:
        with json_path.open("rb") as replay_file:
            for prefix, event, value in ijson.parse(replay_file, use_float=True):
                if event in ("start_map", "start_array"):
                    source_depth += 1
                    if source_depth > VIEWER_MAX_JSON_DEPTH:
                        raise ViewerDeltaError(
                            "Replay JSON exceeds the pinned maximum depth"
                        )
                elif event in ("end_map", "end_array"):
                    source_depth -= 1
                    if source_depth < 0:
                        raise ViewerDeltaError("Replay JSON container depth is invalid")
                elif event == "string" and len(value) > VIEWER_MAX_STRING_CHARACTERS:
                    raise ViewerDeltaError(
                        "Replay JSON string exceeds the pinned character limit"
                    )
                if active_builder is not None:
                    active_builder.feed(event, value)
                    if active_builder.complete:
                        projected = active_builder.value
                        if active_key == "ticks.item":
                            writer.add_tick(projected)
                        elif active_key is not None:
                            top_level[active_key] = projected
                        active_key = None
                        active_builder = None
                    continue

                if prefix == "ticks.item" and event == "start_map":
                    active_key = "ticks.item"
                    active_builder = ProjectedEventBuilder(
                        definitions["tick"], context
                    )
                    active_builder.feed(event, value)
                    continue
                if prefix == "ticks.item" or (
                    prefix == "ticks" and event not in ("start_array", "end_array")
                ):
                    raise ViewerDeltaError("Replay ticks must be an array of objects")
                if prefix in root_fields and prefix not in ("artifact", "ticks"):
                    node = root_fields[prefix]
                    if event == "null" and not _nullable_node(node):
                        continue
                    if event in ("start_map", "start_array") or event in (
                        "null",
                        "boolean",
                        "integer",
                        "double",
                        "number",
                        "string",
                    ):
                        active_key = prefix
                        active_builder = ProjectedEventBuilder(node, context)
                        active_builder.feed(event, value)
                        if active_builder.complete:
                            if active_builder.value is not None:
                                top_level[prefix] = active_builder.value
                            active_key = None
                            active_builder = None
    except (OSError, ijson.JSONError) as error:
        raise ViewerDeltaError(f"Replay projection stream failed: {error}") from error
    if active_builder is not None:
        raise ViewerDeltaError("Replay projection ended inside a JSON value")
    if source_depth != 0:
        raise ViewerDeltaError("Replay JSON ended with an invalid container depth")

    replay = {
        key: top_level[key]
        for key in root_fields
        if key not in ("artifact", "ticks") and key in top_level
    }
    projection_duration_ms = round((time.perf_counter() - started) * 1000)
    return writer.finish(replay, projection_duration_ms=projection_duration_ms)


def write_viewer_parts_descriptor(parts: ViewerParts) -> Path:
    descriptor = {
        "schema": VIEWER_PARTS_SCHEMA,
        "sourceContract": {
            **load_pinned_contract(parts.profile_revision).source_contract,
            "tick_count": parts.tick_count,
        },
        "tickCount": parts.tick_count,
        "replay": parts.replay,
        "chunks": [
            {
                "index": chunk.index,
                "firstTick": chunk.first_tick,
                "tickCount": chunk.tick_count,
                "rawFile": chunk.raw_path.name,
                "rawBytes": chunk.raw_bytes,
            }
            for chunk in parts.chunks
        ],
        "producer": parts.producer,
        "metrics": {
            "projectionDurationMs": parts.projection_duration_ms,
            "encodeDurationMs": parts.encode_duration_ms,
        },
    }
    path = parts.directory / "parts.json"
    path.write_bytes(_compact_json_bytes(descriptor))
    return path


def load_native_viewer_parts(
    directory: Path,
    *,
    native_binary_path: Path | None = None,
    revision: int = VIEWER_PROFILE_REVISION,
) -> ViewerParts:
    descriptor_path = directory / "parts.json"
    descriptor = _load_json_object(descriptor_path)
    if descriptor.get("schema") != VIEWER_PARTS_SCHEMA:
        raise ViewerDeltaError("Native viewer parts use an unsupported schema")
    source_contract = descriptor.get("sourceContract")
    tick_count = descriptor.get("tickCount")
    expected_contract = {
        **load_pinned_contract(revision).source_contract,
        "tick_count": tick_count,
    }
    if source_contract != expected_contract:
        raise ViewerDeltaError("Native viewer parts do not match the pinned contract")
    if type(tick_count) is not int or not 1 <= tick_count <= (540_000 if revision == 19 else VIEWER_MAX_TICKS):
        raise ViewerDeltaError("Native viewer parts have an invalid tick count")
    replay = descriptor.get("replay")
    raw_chunks = descriptor.get("chunks")
    if not isinstance(replay, dict) or not isinstance(raw_chunks, list):
        raise ViewerDeltaError("Native viewer parts descriptor is malformed")
    chunks: list[ViewerChunkPart] = []
    expected_first_tick = 0
    uses_compressed_chunks: bool | None = None
    for expected_index, raw_chunk in enumerate(raw_chunks):
        if not isinstance(raw_chunk, dict):
            raise ViewerDeltaError("Native viewer chunk descriptor is malformed")
        raw_bytes = raw_chunk.get("rawBytes")
        chunk_tick_count = raw_chunk.get("tickCount")
        first_tick = raw_chunk.get("firstTick")
        if (
            type(raw_chunk.get("index")) is not int
            or raw_chunk.get("index") != expected_index
            or type(first_tick) is not int
            or first_tick != expected_first_tick
            or type(chunk_tick_count) is not int
            or not 1 <= chunk_tick_count <= VIEWER_KEYFRAME_INTERVAL
            or type(raw_bytes) is not int
            or raw_bytes < 1
        ):
            raise ViewerDeltaError("Native viewer chunk sequence is invalid")
        compressed_file = raw_chunk.get("compressedFile")
        compressed = compressed_file is not None
        if uses_compressed_chunks is None:
            uses_compressed_chunks = compressed
        elif uses_compressed_chunks != compressed:
            raise ViewerDeltaError("Native viewer chunks mix assembly formats")
        if compressed:
            compressed_bytes = raw_chunk.get("compressedBytes")
            compressed_sha256 = raw_chunk.get("compressedSha256")
            tick_sha256 = raw_chunk.get("tickSha256")
            if (
                not isinstance(compressed_file, str)
                or Path(compressed_file).name != compressed_file
                or type(compressed_bytes) is not int
                or compressed_bytes < 1
                or not _is_sha256(compressed_sha256)
                or not _is_sha256(tick_sha256)
            ):
                raise ViewerDeltaError("Native compressed viewer chunk is invalid")
            compressed_path = directory / compressed_file
            if (
                not compressed_path.is_file()
                or compressed_path.stat().st_size != compressed_bytes
            ):
                raise ViewerDeltaError(
                    "Native compressed viewer chunk is missing or has the wrong size"
                )
            raw_path = None
        else:
            raw_file = raw_chunk.get("rawFile")
            if not isinstance(raw_file, str) or Path(raw_file).name != raw_file:
                raise ViewerDeltaError("Native raw viewer chunk is invalid")
            raw_path = directory / raw_file
            if not raw_path.is_file() or raw_path.stat().st_size != raw_bytes:
                raise ViewerDeltaError(
                    "Native viewer chunk file is missing or has the wrong size"
                )
            compressed_path = None
            compressed_bytes = None
            compressed_sha256 = None
            tick_sha256 = None
        chunks.append(
            ViewerChunkPart(
                index=expected_index,
                first_tick=first_tick,
                tick_count=chunk_tick_count,
                raw_path=raw_path,
                raw_bytes=raw_bytes,
                compressed_path=compressed_path,
                compressed_bytes=compressed_bytes,
                compressed_sha256=compressed_sha256,
                tick_sha256=tick_sha256,
            )
        )
        expected_first_tick += chunk_tick_count
    if expected_first_tick != tick_count:
        raise ViewerDeltaError("Native viewer chunk coverage does not match tick count")
    metrics = descriptor.get("metrics")
    metrics = metrics if isinstance(metrics, dict) else {}
    if uses_compressed_chunks:
        if descriptor.get("producer") != "rust-serde_json-native-container":
            raise ViewerDeltaError("Native compressed viewer producer is invalid")
        if native_binary_path is None or not native_binary_path.is_file():
            raise ViewerDeltaError("Native viewer finalizer binary is unavailable")
        if _nonnegative_metric(metrics.get("rawChunkBytes")) != sum(
            chunk.raw_bytes for chunk in chunks
        ) or _nonnegative_metric(metrics.get("compressedChunkBytes")) != sum(
            chunk.compressed_bytes or 0 for chunk in chunks
        ):
            raise ViewerDeltaError("Native compressed viewer byte metrics are invalid")
    return ViewerParts(
        directory=directory,
        tick_count=tick_count,
        replay=replay,
        chunks=tuple(chunks),
        producer=str(descriptor.get("producer") or "rust-serde"),
        projection_duration_ms=_nonnegative_metric(
            metrics.get("projectionDurationMs")
        ),
        encode_duration_ms=_nonnegative_metric(metrics.get("encodeDurationMs")),
        tick_hash_duration_ms=_nonnegative_metric(
            metrics.get("tickHashDurationMs")
        ),
        validation_duration_ms=_nonnegative_metric(
            metrics.get("validationDurationMs")
        ),
        compression_duration_ms=_nonnegative_metric(
            metrics.get("compressionDurationMs")
        ),
        chunk_write_duration_ms=_nonnegative_metric(
            metrics.get("chunkWriteDurationMs")
        ),
        native_viewer_duration_ms=_nonnegative_metric(
            metrics.get("nativeViewerDurationMs")
        ),
        worker_count=_nonnegative_metric(metrics.get("workerCount")),
        native_binary_path=native_binary_path if uses_compressed_chunks else None,
        profile_revision=revision,
    )


def _nonnegative_metric(value: Any) -> int:
    return value if isinstance(value, int) and value >= 0 else 0


def _is_sha256(value: Any) -> bool:
    return (
        isinstance(value, str)
        and len(value) == 64
        and all(character in "0123456789abcdef" for character in value)
    )


def _compact_json_bytes(value: Any) -> bytes:
    try:
        return json.dumps(
            value,
            allow_nan=False,
            ensure_ascii=False,
            separators=(",", ":"),
        ).encode("utf-8")
    except (TypeError, ValueError) as error:
        raise ViewerDeltaError("Viewer artifact contains invalid JSON") from error


def _tick_hash_json_bytes(value: Any) -> bytes:
    def serialize(item: Any) -> str:
        if item is None:
            return "null"
        if item is True:
            return "true"
        if item is False:
            return "false"
        if isinstance(item, int):
            return str(item)
        if isinstance(item, float):
            return _javascript_number_to_string(item)
        if isinstance(item, str):
            return json.dumps(item, ensure_ascii=False, separators=(",", ":"))
        if isinstance(item, list):
            return "[" + ",".join(serialize(child) for child in item) + "]"
        if isinstance(item, dict):
            return "{" + ",".join(
                json.dumps(key, ensure_ascii=False) + ":" + serialize(child)
                for key, child in item.items()
            ) + "}"
        raise ViewerDeltaError("Tick hash encountered a non-JSON value")

    return serialize(value).encode("utf-8")


def _javascript_number_to_string(value: float) -> str:
    if not math.isfinite(value):
        raise ViewerDeltaError("Tick hash rejects non-finite numbers")
    if value == 0.0:
        return "0"

    text = repr(value).lower()
    if "e" not in text:
        return text.removesuffix(".0")

    mantissa, raw_exponent = text.split("e", 1)
    exponent = int(raw_exponent)
    negative = mantissa.startswith("-")
    if negative:
        mantissa = mantissa[1:]
    digits = mantissa.replace(".", "")
    decimal_position = 1 + exponent
    absolute = abs(value)
    if 1e-6 <= absolute < 1e21:
        if decimal_position <= 0:
            rendered = "0." + ("0" * -decimal_position) + digits
        elif decimal_position >= len(digits):
            rendered = digits + ("0" * (decimal_position - len(digits)))
        else:
            rendered = digits[:decimal_position] + "." + digits[decimal_position:]
    else:
        rendered_mantissa = digits[0]
        if len(digits) > 1:
            rendered_mantissa += "." + digits[1:]
        rendered = rendered_mantissa + "e" + ("+" if exponent >= 0 else "") + str(exponent)
    return ("-" if negative else "") + rendered


def _tick_sha256(ticks: list[Any]) -> str:
    digest = hashlib.sha256()
    for tick in ticks:
        serialized = _tick_hash_json_bytes(tick)
        digest.update(str(len(serialized)).encode("ascii"))
        digest.update(b":")
        digest.update(serialized)
    return digest.hexdigest()


def _native_chunk_manifests(parts: ViewerParts) -> list[dict[str, Any]] | None:
    if not parts.chunks:
        return None
    compressed = [chunk.compressed_path is not None for chunk in parts.chunks]
    if not any(compressed):
        return None
    if not all(compressed):
        raise ViewerDeltaError("Viewer parts mix raw and native-compressed chunks")
    manifests: list[dict[str, Any]] = []
    offset = 0
    for chunk in parts.chunks:
        if (
            chunk.compressed_path is None
            or chunk.compressed_bytes is None
            or chunk.compressed_sha256 is None
            or chunk.tick_sha256 is None
        ):
            raise ViewerDeltaError("Native viewer chunk metadata is incomplete")
        manifests.append(
            {
                "index": chunk.index,
                "offset": offset,
                "firstTick": chunk.first_tick,
                "tickCount": chunk.tick_count,
                "rawBytes": chunk.raw_bytes,
                "compressedBytes": chunk.compressed_bytes,
                "compressedSha256": chunk.compressed_sha256,
                ("rawSha256" if parts.profile_revision in (4, 5, 17, 19) else "tickSha256"): chunk.tick_sha256,
            }
        )
        offset += chunk.compressed_bytes
    return manifests


def _viewer_manifest(
    parts: ViewerParts,
    chunk_manifests: list[dict[str, Any]],
    *,
    replay_id: str,
    recorded_at: str,
) -> dict[str, Any]:
    return {
        "format": load_pinned_contract(parts.profile_revision).encoding["format"],
        "sourceContract": {
            **load_pinned_contract(parts.profile_revision).source_contract,
            "tick_count": parts.tick_count,
        },
        "replayId": replay_id,
        "recordedAt": recorded_at,
        "keyframeInterval": VIEWER_KEYFRAME_INTERVAL,
        "tickCount": parts.tick_count,
        "chunks": chunk_manifests,
        "replay": parts.replay,
    }


def _assemble_native_viewer_container(
    parts: ViewerParts,
    output_path: Path,
    chunk_manifests: list[dict[str, Any]],
    *,
    replay_id: str,
    recorded_at: str,
) -> ViewerContainer:
    binary_path = parts.native_binary_path
    if binary_path is None or not binary_path.is_file():
        raise ViewerDeltaError("Native viewer finalizer is unavailable")
    manifest = _viewer_manifest(
        parts,
        chunk_manifests,
        replay_id=replay_id,
        recorded_at=recorded_at,
    )
    validate_projected(manifest, parts.profile_revision, "manifest")
    manifest_raw = _compact_json_bytes(manifest)
    manifest_path = parts.directory / "container-manifest.json"
    result_path = parts.directory / "container-result.json"
    manifest_path.write_bytes(manifest_raw)
    result_path.unlink(missing_ok=True)
    completed = subprocess.run(
        [
            str(binary_path),
            "--finalize-viewer",
            "--viewer-parts",
            str(parts.directory),
            "--viewer-manifest",
            str(manifest_path),
            "--viewer-output",
            str(output_path),
            "--viewer-result",
            str(result_path),
        ],
        capture_output=True,
        check=False,
        text=True,
    )
    if completed.returncode != 0:
        diagnostic = (completed.stderr or completed.stdout or "unknown error").strip()[:2000]
        raise ViewerDeltaError(
            f"Native viewer finalizer exited with {completed.returncode}: {diagnostic}"
        )
    result = _load_json_object(result_path)
    expected_uncompressed_bytes = (
        VIEWER_CONTAINER_HEADER_BYTES
        + len(manifest_raw)
        + sum(chunk.raw_bytes for chunk in parts.chunks)
    )
    result_size = result.get("sizeBytes")
    manifest_compressed_bytes = result.get("manifestCompressedBytes")
    if (
        result.get("schema") != "halospawns.viewerReplayDeltaContainer.v1"
        or not _is_sha256(result.get("sha256"))
        or type(result_size) is not int
        or result_size < 1
        or result_size > VIEWER_MAX_ARTIFACT_BYTES
        or type(result.get("uncompressedSizeBytes")) is not int
        or result.get("uncompressedSizeBytes") != expected_uncompressed_bytes
        or result.get("tickCount") != parts.tick_count
        or result.get("chunkCount") != len(parts.chunks)
        or result.get("manifestRawBytes") != len(manifest_raw)
        or type(manifest_compressed_bytes) is not int
        or manifest_compressed_bytes < 1
        or not output_path.is_file()
        or output_path.stat().st_size != result_size
        or result_size
        != VIEWER_CONTAINER_HEADER_BYTES
        + manifest_compressed_bytes
        + sum(chunk.compressed_bytes or 0 for chunk in parts.chunks)
    ):
        raise ViewerDeltaError("Native viewer finalizer returned an invalid result")
    assembly_duration_ms = _nonnegative_metric(result.get("assemblyDurationMs"))
    compression_duration_ms = _nonnegative_metric(result.get("compressionDurationMs"))
    metrics: dict[str, int | float] = {
        "source_projection_duration_ms": parts.projection_duration_ms,
        "chunk_encode_duration_ms": parts.encode_duration_ms,
        "tick_hash_duration_ms": parts.tick_hash_duration_ms,
        "compression_and_assembly_duration_ms": (
            parts.compression_duration_ms + assembly_duration_ms
        ),
        "compression_duration_ms": compression_duration_ms,
        "validation_duration_ms": parts.validation_duration_ms,
        "chunk_write_duration_ms": parts.chunk_write_duration_ms,
        "native_viewer_duration_ms": parts.native_viewer_duration_ms,
        "worker_count": parts.worker_count,
        "native_finalization_duration_ms": assembly_duration_ms,
        "chunk_count": len(parts.chunks),
        "tick_count": parts.tick_count,
        "manifest_raw_bytes": len(manifest_raw),
        "manifest_compressed_bytes": manifest_compressed_bytes,
        "chunk_raw_bytes": sum(chunk.raw_bytes for chunk in parts.chunks),
        "chunk_compressed_bytes": sum(
            chunk.compressed_bytes or 0 for chunk in parts.chunks
        ),
        "artifact_bytes": result_size,
        "artifact_uncompressed_bytes": expected_uncompressed_bytes,
        "compression_ratio": result_size / expected_uncompressed_bytes,
    }
    return ViewerContainer(
        path=output_path,
        sha256=result["sha256"],
        size_bytes=result_size,
        uncompressed_size_bytes=expected_uncompressed_bytes,
        tick_count=parts.tick_count,
        chunk_count=len(parts.chunks),
        manifest=manifest,
        metrics=metrics,
    )


def assemble_viewer_container(
    parts: ViewerParts,
    output_path: Path,
    *,
    replay_id: str,
    recorded_at: str,
) -> ViewerContainer:
    load_pinned_contract(parts.profile_revision)
    if not replay_id or not recorded_at:
        raise ViewerDeltaError("Viewer manifest replay_id and recorded_at are required")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    native_chunk_manifests = _native_chunk_manifests(parts)
    if native_chunk_manifests is not None:
        return _assemble_native_viewer_container(
            parts,
            output_path,
            native_chunk_manifests,
            replay_id=replay_id,
            recorded_at=recorded_at,
        )
    compression_started = time.perf_counter()
    if parts.profile_revision in (4, 5, 17, 19):
        raise ViewerDeltaError("Pose revision requires verified H1 native parts")
    compressor = zstandard.ZstdCompressor(
        level=19,
        write_checksum=True,
        write_content_size=True,
        threads=0,
    )
    chunk_manifests: list[dict[str, Any]] = []
    compressed_paths: list[Path] = []
    chunk_offset = 0
    raw_chunk_bytes = 0
    compressed_chunk_bytes = 0
    validation_ms = 0

    for chunk in parts.chunks:
        if chunk.raw_path is None:
            raise ViewerDeltaError("Viewer raw chunk path is missing")
        raw = chunk.raw_path.read_bytes()
        if len(raw) != chunk.raw_bytes:
            raise ViewerDeltaError("Viewer raw chunk size changed before assembly")
        validation_started = time.perf_counter()
        decoded_first_tick, decoded_ticks = decode_replay_delta_chunk(raw)
        if (
            decoded_first_tick != chunk.first_tick
            or len(decoded_ticks) != chunk.tick_count
        ):
            raise ViewerDeltaError("Viewer raw chunk index does not match its descriptor")
        tick_sha256 = _tick_sha256(decoded_ticks)
        compressed = compressor.compress(raw)
        try:
            round_trip = zstandard.ZstdDecompressor().decompress(
                compressed,
                max_output_size=len(raw),
            )
        except zstandard.ZstdError as error:
            raise ViewerDeltaError("Viewer chunk compression round trip failed") from error
        if round_trip != raw:
            raise ViewerDeltaError("Viewer chunk compression changed encoded bytes")
        validation_ms += round((time.perf_counter() - validation_started) * 1000)
        compressed_path = parts.directory / f"chunk-{chunk.index:05d}.hsrd.zst"
        compressed_path.write_bytes(compressed)
        compressed_sha256 = hashlib.sha256(compressed).hexdigest()
        chunk_manifests.append(
            {
                "index": chunk.index,
                "offset": chunk_offset,
                "firstTick": chunk.first_tick,
                "tickCount": chunk.tick_count,
                "rawBytes": len(raw),
                "compressedBytes": len(compressed),
                "compressedSha256": compressed_sha256,
                "tickSha256": tick_sha256,
            }
        )
        compressed_paths.append(compressed_path)
        chunk_offset += len(compressed)
        raw_chunk_bytes += len(raw)
        compressed_chunk_bytes += len(compressed)

    manifest = _viewer_manifest(
        parts,
        chunk_manifests,
        replay_id=replay_id,
        recorded_at=recorded_at,
    )
    validate_projected(manifest, parts.profile_revision, "manifest")
    manifest_raw = _compact_json_bytes(manifest)
    manifest_compressed = compressor.compress(manifest_raw)
    try:
        manifest_round_trip = zstandard.ZstdDecompressor().decompress(
            manifest_compressed,
            max_output_size=len(manifest_raw),
        )
    except zstandard.ZstdError as error:
        raise ViewerDeltaError("Viewer manifest compression round trip failed") from error
    if manifest_round_trip != manifest_raw:
        raise ViewerDeltaError("Viewer manifest compression changed bytes")
    total_bytes = (
        VIEWER_CONTAINER_HEADER_BYTES
        + len(manifest_compressed)
        + compressed_chunk_bytes
    )
    uncompressed_bytes = VIEWER_CONTAINER_HEADER_BYTES + len(manifest_raw) + raw_chunk_bytes
    if total_bytes > VIEWER_MAX_ARTIFACT_BYTES:
        raise ViewerDeltaError("Viewer artifact exceeds the API artifact size limit")
    if uncompressed_bytes > VIEWER_MAX_UNCOMPRESSED_BYTES:
        raise ViewerDeltaError("Viewer artifact exceeds the API uncompressed size limit")
    if any(
        value > 0xFFFFFFFF
        for value in (len(manifest_compressed), len(manifest_raw), total_bytes)
    ):
        raise ViewerDeltaError("Viewer container header value exceeds uint32")
    header = struct.pack(
        "<8sHHIIIII",
        VIEWER_CONTAINER_MAGIC,
        VIEWER_CONTAINER_HEADER_BYTES,
        VIEWER_CONTAINER_VERSION,
        1,
        len(manifest_compressed),
        len(manifest_raw),
        total_bytes,
        0,
    )
    digest = hashlib.sha256()
    with output_path.open("wb") as output:
        for value in (header, manifest_compressed):
            output.write(value)
            digest.update(value)
        for compressed_path in compressed_paths:
            with compressed_path.open("rb") as compressed_file:
                for block in iter(lambda: compressed_file.read(1024 * 1024), b""):
                    if not block:
                        break
                    output.write(block)
                    digest.update(block)
    if output_path.stat().st_size != total_bytes:
        raise ViewerDeltaError("Viewer container byte count changed during assembly")
    compression_ms = round((time.perf_counter() - compression_started) * 1000)
    metrics: dict[str, int | float] = {
        "source_projection_duration_ms": parts.projection_duration_ms,
        "chunk_encode_duration_ms": parts.encode_duration_ms,
        "compression_and_assembly_duration_ms": compression_ms,
        "validation_duration_ms": validation_ms,
        "chunk_count": len(parts.chunks),
        "tick_count": parts.tick_count,
        "manifest_raw_bytes": len(manifest_raw),
        "manifest_compressed_bytes": len(manifest_compressed),
        "chunk_raw_bytes": raw_chunk_bytes,
        "chunk_compressed_bytes": compressed_chunk_bytes,
        "artifact_bytes": total_bytes,
        "artifact_uncompressed_bytes": uncompressed_bytes,
        "compression_ratio": total_bytes / uncompressed_bytes,
    }
    return ViewerContainer(
        path=output_path,
        sha256=digest.hexdigest(),
        size_bytes=total_bytes,
        uncompressed_size_bytes=uncompressed_bytes,
        tick_count=parts.tick_count,
        chunk_count=len(parts.chunks),
        manifest=manifest,
        metrics=metrics,
    )


def validate_viewer_container(
    path: Path, *, pose_encoder_path: Path | None = None,
) -> dict[str, Any]:
    if path.stat().st_size > VIEWER_MAX_ARTIFACT_BYTES:
        raise ViewerDeltaError("Viewer container exceeds its size limit")
    value = path.read_bytes()
    if len(value) < VIEWER_CONTAINER_HEADER_BYTES:
        raise ViewerDeltaError("Viewer container header is truncated")
    (
        magic,
        header_bytes,
        version,
        manifest_compression,
        manifest_compressed_bytes,
        manifest_raw_bytes,
        container_bytes,
        reserved,
    ) = struct.unpack("<8sHHIIIII", value[:VIEWER_CONTAINER_HEADER_BYTES])
    if (
        (magic, version) not in ((VIEWER_CONTAINER_MAGIC, 1), (b"HSRDC002", 2))
        or header_bytes != VIEWER_CONTAINER_HEADER_BYTES
        or manifest_compression != 1
        or reserved != 0
        or container_bytes != len(value)
    ):
        raise ViewerDeltaError("Viewer container header is invalid")
    manifest_start = header_bytes
    manifest_end = manifest_start + manifest_compressed_bytes
    if not (0 < manifest_raw_bytes <= 64 * 1024 * 1024) or not (
        0 < manifest_compressed_bytes <= 16 * 1024 * 1024
    ) or manifest_end > len(value):
        raise ViewerDeltaError("Viewer manifest exceeds its size limit")
    try:
        manifest_raw = zstandard.ZstdDecompressor().decompress(
            value[manifest_start:manifest_end], max_output_size=manifest_raw_bytes
        )
    except zstandard.ZstdError as error:
        raise ViewerDeltaError("Viewer manifest decompression failed") from error
    if len(manifest_raw) != manifest_raw_bytes:
        raise ViewerDeltaError("Viewer manifest raw size is invalid")
    try:
        manifest = json.loads(manifest_raw)
    except json.JSONDecodeError as error:
        raise ViewerDeltaError("Viewer manifest JSON is invalid") from error
    if not isinstance(manifest, dict):
        raise ViewerDeltaError("Viewer manifest format is invalid")
    contract = resolve_source_contract(manifest.get("sourceContract"))
    if manifest.get("format") != contract.encoding["format"] or version != contract.encoding["container"]["version"]:
        raise ViewerDeltaError("Viewer container encoding does not match its contract")
    validate_projected(manifest, contract.revision, "manifest")
    validate_projected(manifest["replay"], contract.revision, "replay")
    if manifest["sourceContract"]["tick_count"] != manifest["tickCount"]:
        raise ViewerDeltaError("Viewer source contract tick count is invalid")
    if version == 2:
        # Keep the H1 numeric implementation authoritative; never silently perform
        # only a framing check while claiming to validate reconstructed poses.
        if pose_encoder_path is None or not pose_encoder_path.is_file():
            raise ViewerDeltaError("Pose readback requires an H1 encoder via pose_encoder_path")
        result = subprocess.run(
            [str(pose_encoder_path), "validate", str(path)],
            capture_output=True, text=True, check=False, timeout=600,
        )
        try:
            report = json.loads(result.stdout) if result.returncode == 0 else {}
        except json.JSONDecodeError as error:
            raise ViewerDeltaError("Pose native validation response is invalid") from error
        if report != {
            "status": "verified", "sha256": hashlib.sha256(value).hexdigest(),
            "tick_count": manifest["tickCount"], "size_bytes": len(value),
        }:
            raise ViewerDeltaError("Pose native readback failed")
        return manifest
    decoded_ticks = 0
    chunk_offset = 0
    uncompressed_bytes = VIEWER_CONTAINER_HEADER_BYTES + manifest_raw_bytes
    for index, chunk in enumerate(manifest["chunks"]):
        if (
            chunk["index"] != index
            or chunk["offset"] != chunk_offset
            or chunk["firstTick"] != decoded_ticks
        ):
            raise ViewerDeltaError("Viewer chunk sequence is invalid")
        start = manifest_end + chunk["offset"]
        end = start + chunk["compressedBytes"]
        compressed = value[start:end]
        if hashlib.sha256(compressed).hexdigest() != chunk["compressedSha256"]:
            raise ViewerDeltaError("Viewer chunk compressed hash mismatch")
        try:
            raw = zstandard.ZstdDecompressor().decompress(
                compressed, max_output_size=chunk["rawBytes"]
            )
        except zstandard.ZstdError as error:
            raise ViewerDeltaError("Viewer chunk decompression failed") from error
        first_tick, ticks = decode_replay_delta_chunk(raw)
        if (
            len(raw) != chunk["rawBytes"]
            or first_tick != chunk["firstTick"]
            or len(ticks) != chunk["tickCount"]
            or _tick_sha256(ticks) != chunk["tickSha256"]
        ):
            raise ViewerDeltaError("Viewer chunk semantic validation failed")
        for tick in ticks:
            validate_projected(tick, contract.revision, "tick")
        decoded_ticks += len(ticks)
        chunk_offset += chunk["compressedBytes"]
        uncompressed_bytes += len(raw)
    if decoded_ticks != manifest.get("tickCount"):
        raise ViewerDeltaError("Viewer manifest tick coverage is invalid")
    if (
        manifest_end + chunk_offset != len(value)
        or len(value) > VIEWER_MAX_ARTIFACT_BYTES
        or uncompressed_bytes > VIEWER_MAX_UNCOMPRESSED_BYTES
    ):
        raise ViewerDeltaError("Viewer container byte coverage or size is invalid")
    return manifest
