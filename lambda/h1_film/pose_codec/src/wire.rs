use crate::{
    legacy::{self, Result},
    pose::{self, Pose, Settings, Skeleton},
};
use crate::MAX_PLAYERS;
use glam::DQuat;
use serde::Serialize;
use serde_json::Value;

#[derive(Default)]
struct Writer(Vec<u8>);
impl Writer {
    fn u8(&mut self, v: u8) {
        self.0.push(v);
    }
    fn u16(&mut self, v: usize) {
        self.0.extend_from_slice(&(v as u16).to_le_bytes());
    }
    fn u32(&mut self, v: usize) {
        self.0.extend_from_slice(&(v as u32).to_le_bytes());
    }
    fn i32(&mut self, v: i32) {
        self.0.extend_from_slice(&v.to_le_bytes());
    }
    fn signed(&mut self, v: i64) {
        let mut n = ((v << 1) ^ (v >> 63)) as u64;
        while n >= 128 {
            self.u8((n as u8) | 128);
            n >>= 7;
        }
        self.u8(n as u8);
    }
}
struct Reader<'a> {
    b: &'a [u8],
    at: usize,
}
impl<'a> Reader<'a> {
    fn new(b: &'a [u8]) -> Self {
        Self { b, at: 0 }
    }
    fn bytes(&mut self, n: usize) -> Result<&'a [u8]> {
        let end = self.at.checked_add(n).ok_or("overflow")?;
        let b = self.b.get(self.at..end).ok_or("truncated pose block")?;
        self.at = end;
        Ok(b)
    }
    fn u8(&mut self) -> Result<u8> {
        Ok(self.bytes(1)?[0])
    }
    fn u16(&mut self) -> Result<usize> {
        Ok(u16::from_le_bytes(self.bytes(2)?.try_into()?) as usize)
    }
    fn u32(&mut self) -> Result<usize> {
        Ok(u32::from_le_bytes(self.bytes(4)?.try_into()?) as usize)
    }
    fn i32(&mut self) -> Result<i32> {
        Ok(i32::from_le_bytes(self.bytes(4)?.try_into()?))
    }
    fn signed(&mut self) -> Result<i64> {
        let mut n = 0u64;
        for shift in (0..=63).step_by(7) {
            let b = self.u8()?;
            if shift == 63 && b > 1 {
                return Err("varint overflow".into());
            }
            n |= ((b & 127) as u64) << shift;
            if b < 128 {
                return Ok(((n >> 1) as i64) ^ -((n & 1) as i64));
            }
        }
        Err("invalid varint".into())
    }
    fn end(&self) -> Result<()> {
        if self.at != self.b.len() {
            Err("trailing pose bytes".into())
        } else {
            Ok(())
        }
    }
}

fn track(values: &[i32], w: &mut Writer) {
    if values.iter().all(|v| *v == values[0]) {
        w.u8(0);
        w.i32(values[0]);
        return;
    }
    // Choose the same shortest representation without constructing both byte streams.
    let width = |v: i64| {
        let encoded = ((v << 1) ^ (v >> 63)) as u64;
        (64 - encoded.leading_zeros()).max(1).div_ceil(7)
    };
    let mut first_bytes = 0;
    let mut second_bytes = 0;
    let mut last_delta = 0;
    for pair in values.windows(2) {
        let delta = pair[1] as i64 - pair[0] as i64;
        first_bytes += width(delta);
        second_bytes += width(delta - last_delta);
        last_delta = delta;
    }
    let second = second_bytes < first_bytes;
    w.u8(if second { 2 } else { 1 });
    w.i32(values[0]);
    last_delta = 0;
    for pair in values.windows(2) {
        let delta = pair[1] as i64 - pair[0] as i64;
        w.signed(if second { delta - last_delta } else { delta });
        last_delta = delta;
    }
}
fn untrack(r: &mut Reader, n: usize) -> Result<Vec<i32>> {
    let mode = r.u8()?;
    if mode > 2 {
        return Err("unknown track mode".into());
    }
    let mut last = r.i32()?;
    let mut out = vec![last];
    let mut delta = 0i64;
    for _ in 1..n {
        if mode != 0 {
            let d = r.signed()?;
            delta = if mode == 1 {
                d
            } else {
                delta.checked_add(d).ok_or("delta overflow")?
            };
            last = i32::try_from((last as i64).checked_add(delta).ok_or("value overflow")?)?;
        }
        out.push(last);
    }
    Ok(out)
}

struct Run {
    first: usize,
    player: usize,
    identity: [Value; 3],
    tag: String,
    parents: Vec<i32>,
    frame_count: usize,
    values: Vec<[i32; 8]>,
    raw: Vec<(usize, Pose)>,
    previous: Vec<DQuat>,
}

#[derive(Default)]
struct LastPose {
    nodes: Pose,
    origin: [u64; 3],
    starting_rotations: Vec<DQuat>,
}

impl LastPose {
    fn matches(&self, nodes: &[pose::Node], origin: [u64; 3], rotations: &[DQuat]) -> bool {
        self.origin == origin && self.nodes.len() == nodes.len()
            && self.nodes.iter().zip(nodes).all(|(a, b)| a.map(f64::to_bits) == b.map(f64::to_bits))
            && self.starting_rotations.len() == rotations.len()
            && self.starting_rotations.iter().zip(rotations).all(|(a, b)|
                a.to_array().map(f64::to_bits) == b.to_array().map(f64::to_bits))
    }
}

#[derive(Default, Serialize)]
pub struct Counts {
    pub poses: u64,
    pub raw_poses: u64,
    pub runs: u64,
    pub constant_tracks: u64,
    pub tracks: u64,
    pub base_bytes: u64,
    pub pose_bytes: u64,
}
impl Counts {
    pub fn add(&mut self, b: &Self) {
        self.poses += b.poses;
        self.raw_poses += b.raw_poses;
        self.runs += b.runs;
        self.constant_tracks += b.constant_tracks;
        self.tracks += b.tracks;
        self.base_bytes += b.base_bytes;
        self.pose_bytes += b.pose_bytes;
    }
}

// Retain integer tracks, not full JSON tick trees, while the base codec streams.
pub struct Encoder {
    settings: Settings,
    rigs: Vec<Skeleton>,
    preserve_unknown_models: bool,
    runs: Vec<Run>,
    latest: [Option<usize>; MAX_PLAYERS],
    quantizers: [Option<pose::Quantizer>; MAX_PLAYERS],
    last_poses: [LastPose; MAX_PLAYERS],
    counts: Counts,
    tick_count: usize,
}

impl Encoder {
    pub fn new(s: &Settings, rigs: &[Skeleton], preserve_unknown_models: bool) -> Result<Self> {
        s.validate()?;
        Ok(Self {
            settings: s.clone(),
            rigs: rigs.to_vec(),
            preserve_unknown_models,
            runs: Vec::new(),
            latest: [None; MAX_PLAYERS],
            quantizers: std::array::from_fn(|_| None),
            last_poses: std::array::from_fn(|_| LastPose::default()),
            counts: Counts::default(),
            tick_count: 0,
        })
    }

    pub fn push(&mut self, t: &mut Value) -> Result<()> {
        self.push_recycling(t).map(|_| ())
    }

    pub fn push_recycling(&mut self, t: &mut Value) -> Result<[Option<Value>; MAX_PLAYERS]> {
        self.push_typed_recycling(t, [None; MAX_PLAYERS])
    }

    pub fn push_typed_recycling(
        &mut self,
        source: &mut Value,
        typed: [Option<&[pose::Node]>; MAX_PLAYERS],
    ) -> Result<[Option<Value>; MAX_PLAYERS]> {
        let mut removed = std::array::from_fn(|_| None);
        if self.tick_count >= 2048 {
            return Err("too many pose chunk ticks".into());
        }
        let tick = self.tick_count;
        let s = &self.settings;
        let rigs = &self.rigs;
        let runs = &mut self.runs;
        let latest = &mut self.latest;
        let quantizers = &mut self.quantizers;
        let counts = &mut self.counts;
        let players = source["players"].as_array_mut().ok_or("players missing")?;
        if players.len() > MAX_PLAYERS {
            return Err("pose codec supports at most sixteen players".into());
        }
        if typed[players.len()..].iter().any(Option::is_some) {
            return Err("typed pose has no player".into());
        }
        for (pi, p) in players.iter_mut().enumerate() {
            if typed[pi].is_some()
                && !p
                    .get("model_nodes")
                    .and_then(Value::as_array)
                    .is_some_and(Vec::is_empty)
            {
                return Err("typed pose requires an empty placeholder".into());
            }
            let Some(nodes) = p.get("model_nodes").and_then(Value::as_array) else {
                continue;
            };
            if nodes.is_empty() && typed[pi].is_none() {
                continue;
            }
            let pose = if let Some(pose) = typed[pi] {
                if pose.is_empty()
                    || pose.len() > 256
                    || pose.iter().flatten().any(|value| !value.is_finite())
                {
                    return Err("invalid typed pose".into());
                }
                std::borrow::Cow::Borrowed(pose)
            } else {
                std::borrow::Cow::Owned(pose::read_pose(&p["model_nodes"])?)
            };
            let tag = p["player_object_data"]["tag_name"].as_str().unwrap_or("");
            let known = latest[pi]
                .is_some_and(|i| runs[i].tag == tag && runs[i].parents.len() == pose.len());
            if self.preserve_unknown_models
                && !known
                && pose::parents(tag, pose.len(), s, rigs).is_err()
            {
                if typed[pi].is_some() {
                    return Err("typed pose has an unknown skeleton".into());
                }
                continue;
            }
            let identity = [&p["player_index"], &p["player_object_id"], &p["object_ref"]];
            let previous = latest[pi].filter(|i: &usize| {
                let r = &runs[*i];
                r.first + r.frame_count == tick
                    && r.identity
                        .iter()
                        .zip(identity)
                        .all(|(previous, next)| previous == next)
                    && r.tag == tag
                    && r.parents.len() == pose.len()
            });
            let ri = if let Some(i) = previous {
                i
            } else {
                let i = runs.len();
                let parents = pose::parents(tag, pose.len(), s, rigs)?;
                quantizers[pi] = Some(pose::Quantizer::new(&parents)?);
                runs.push(Run {
                    first: tick,
                    player: pi,
                    identity: identity.map(|value| value.clone()),
                    tag: tag.into(),
                    parents,
                    frame_count: 0,
                    values: Vec::new(),
                    raw: Vec::new(),
                    previous: Vec::new(),
                });
                latest[pi] = Some(i);
                i
            };
            let r = &mut runs[ri];
            let start = r.values.len();
            let origin = pose::origin(p);
            let origin_bits = origin.to_array().map(f64::to_bits);
            let last = &mut self.last_poses[pi];
            if previous.is_some() && last.matches(&pose, origin_bits, &r.previous) {
                // Same rig, settings, source matrix bits and starting quaternion history.
                // The preceding call already checked these values against rounded world poses.
                r.values.extend_from_within(start - pose.len()..start);
            } else {
                r.values.resize(start + pose.len(), [0; 8]);
                let values = &mut r.values[start..];
                last.starting_rotations.clone_from(&r.previous);
                let quantized = quantizers[pi]
                    .as_mut()
                    .ok_or("pose quantizer missing")?
                    .quantize_into(&pose, origin, s, &mut r.previous, values);
                last.nodes.clear();
                if quantized.is_some() {
                    last.nodes.extend_from_slice(&pose);
                    last.origin = origin_bits;
                } else {
                    counts.raw_poses += 1;
                    r.previous.clear();
                    values.fill([0; 8]);
                    r.raw.push((r.frame_count, pose.into_owned()));
                }
            }
            counts.poses += 1;
            r.frame_count += 1;
            removed[pi] = p
                .as_object_mut()
                .ok_or("player not object")?
                .shift_remove("model_nodes");
        }
        self.tick_count += 1;
        Ok(removed)
    }

    // The caller verifies the lossless base stream before passing it here.
    pub fn finish(self, base_raw: &[u8]) -> Result<(Vec<u8>, Counts)> {
        self.finish_with_compression(base_raw, false)
    }

    pub fn finish_with_compression(
        mut self,
        base_raw: &[u8],
        short_matches: bool,
    ) -> Result<(Vec<u8>, Counts)> {
        if self.tick_count == 0 {
            return Err("empty pose chunk".into());
        }
        let runs = &self.runs;
        let counts = &mut self.counts;
        let base_packed = legacy::compress_inner(base_raw, short_matches)?;
        let mut w = Writer::default();
        w.u16(runs.len());
        counts.runs = runs.len() as u64;
        let mut channel = Vec::new();
        for r in runs {
            w.u16(r.first);
            w.u8(r.player as u8);
            w.u16(r.frame_count);
            w.u8(r.parents.len() as u8);
            for p in &r.parents {
                w.u8((p + 1) as u8);
            }
            for node in 0..r.parents.len() {
                for ch in 0..8 {
                    channel.clear();
                    channel.extend(r.values[node..].iter().step_by(r.parents.len()).map(|v| v[ch]));
                    counts.tracks += 1;
                    let header = w.0.len();
                    track(&channel, &mut w);
                    counts.constant_tracks += u64::from(w.0[header] == 0);
                }
            }
            w.u16(r.raw.len());
            for (fi, pose) in &r.raw {
                w.u16(*fi);
                for node in pose {
                    for v in node {
                        w.0.extend_from_slice(&v.to_le_bytes());
                    }
                }
            }
        }
        verify_tracks(&w.0, runs)?;
        let poses_packed = legacy::compress(&w.0)?;
        counts.base_bytes = base_packed.len() as u64;
        counts.pose_bytes = poses_packed.len() as u64;
        let mut block = Writer::default();
        block.0.extend_from_slice(b"PC01");
        block.u32(base_raw.len());
        block.u32(base_packed.len());
        block.u32(w.0.len());
        block.u32(poses_packed.len());
        block.0.extend(base_packed);
        block.0.extend(poses_packed);
        if block.0.len() > 64 * 1024 * 1024 {
            return Err("pose chunk exceeds decode limit".into());
        }
        Ok((block.0, self.counts))
    }
}

fn verify_tracks(bytes: &[u8], runs: &[Run]) -> Result<()> {
    let mut reader = Reader::new(bytes);
    if reader.u16()? != runs.len() {
        return Err("pose run count changed".into());
    }
    for run in runs {
        if reader.u16()? != run.first
            || reader.u8()? as usize != run.player
            || reader.u16()? != run.frame_count
            || reader.u8()? as usize != run.parents.len()
        {
            return Err("pose run header changed".into());
        }
        for parent in &run.parents {
            if reader.u8()? as i32 - 1 != *parent {
                return Err("pose parent changed".into());
            }
        }
        for node in 0..run.parents.len() {
            for channel in 0..8 {
                let decoded = untrack(&mut reader, run.frame_count)?;
                if decoded
                    .iter()
                    .zip(run.values[node..].iter().step_by(run.parents.len()))
                    .any(|(v, bone)| *v != bone[channel])
                {
                    return Err("pose track changed".into());
                }
            }
        }
        if reader.u16()? != run.raw.len() {
            return Err("raw pose count changed".into());
        }
        for (index, pose) in &run.raw {
            if reader.u16()? != *index {
                return Err("raw pose index changed".into());
            }
            for node in pose {
                for value in node {
                    if reader.bytes(8)? != value.to_le_bytes() {
                        return Err("raw pose value changed".into());
                    }
                }
            }
        }
    }
    reader.end()
}

pub fn pack(
    ticks: &[Value],
    first: usize,
    s: &Settings,
    rigs: &[Skeleton],
    codec: &impl crate::BaseCodec,
    preserve_unknown_models: bool,
) -> Result<(Vec<u8>, Counts)> {
    let mut encoder = Encoder::new(s, rigs, preserve_unknown_models)?;
    let mut base = ticks.to_vec();
    for tick in &mut base {
        encoder.push(tick)?;
    }
    let base_raw = codec.encode(&base, first)?;
    let (decoded_first, decoded_base) = codec.decode(&base_raw)?;
    if first != decoded_first || !legacy::equal(&Value::Array(base), &Value::Array(decoded_base)) {
        return Err("non-pose encode changed values".into());
    }
    encoder.finish(&base_raw)
}

pub fn unpack(
    block: &[u8],
    s: &Settings,
    codec: &impl crate::BaseCodec,
) -> Result<(usize, Vec<Value>)> {
    s.validate()?;
    let mut r = Reader::new(block);
    if r.bytes(4)? != b"PC01" {
        return Err("invalid pose chunk".into());
    }
    let br = r.u32()?;
    let bc = r.u32()?;
    let pr = r.u32()?;
    let pc = r.u32()?;
    let base = legacy::decompress(r.bytes(bc)?, br)?;
    let poses = legacy::decompress(r.bytes(pc)?, pr)?;
    r.end()?;
    let (first, mut ticks) = codec.decode(&base)?;
    if ticks.is_empty() || ticks.len() > 2048 {
        return Err("invalid pose chunk tick count".into());
    }
    if ticks.iter().any(|tick| tick["players"].as_array().is_none_or(|players| players.len() > MAX_PLAYERS)) {
        return Err("invalid pose player count".into());
    }
    let mut r = Reader::new(&poses);
    let count = r.u16()?;
    if count > ticks.len() * MAX_PLAYERS {
        return Err("too many pose runs".into());
    }
    let mut seen = vec![[false; MAX_PLAYERS]; ticks.len()];
    let mut pose_count = 0usize;
    for _ in 0..count {
        let start = r.u16()?;
        let pi = r.u8()? as usize;
        let n = r.u16()?;
        let bones = r.u8()? as usize;
        if n == 0 || start + n > ticks.len() || pi >= MAX_PLAYERS || bones == 0 || bones > 64 {
            return Err("invalid pose run bounds".into());
        }
        pose_count += n;
        if pose_count > ticks.len() * MAX_PLAYERS {
            return Err("too many poses".into());
        }
        let parents = (0..bones)
            .map(|_| Ok(r.u8()? as i32 - 1))
            .collect::<Result<Vec<_>>>()?;
        let mut reconstructor = pose::Reconstructor::new(&parents)?;
        let mut frames = vec![vec![[0; 8]; bones]; n];
        for node in 0..bones {
            for ch in 0..8 {
                let values = untrack(&mut r, n)?;
                for (f, v) in frames.iter_mut().zip(values) {
                    f[node][ch] = v;
                }
            }
        }
        let raw_count = r.u16()?;
        if raw_count > n {
            return Err("too many raw poses".into());
        }
        let mut raw = std::collections::BTreeMap::new();
        for _ in 0..raw_count {
            let index = r.u16()?;
            if index >= n || raw.contains_key(&index) {
                return Err("invalid raw pose index".into());
            }
            let mut pose = vec![[0.; 13]; bones];
            for node in &mut pose {
                for v in node {
                    *v = f64::from_le_bytes(r.bytes(8)?.try_into()?);
                    if !v.is_finite() {
                        return Err("nonfinite raw pose".into());
                    }
                }
            }
            raw.insert(index, pose);
        }
        for (fi, values) in frames.iter().enumerate() {
            let ti = start + fi;
            if seen[ti][pi] {
                return Err("overlapping pose runs".into());
            }
            seen[ti][pi] = true;
            let p = ticks[ti]["players"]
                .as_array_mut()
                .and_then(|p| p.get_mut(pi))
                .ok_or("pose player missing")?;
            if p.get("model_nodes").is_some() {
                return Err("pose overwrites base field".into());
            }
            let pose = if let Some(pose) = raw.get(&fi) {
                pose
            } else {
                reconstructor.reconstruct(values, pose::origin(p), s)?
            };
            p["model_nodes"] = serde_json::to_value(pose)?;
        }
    }
    r.end()?;
    Ok((first, ticks))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn repeated_poses_match_fresh_quantization_across_history_changes() {
        for preset in ["local3-fine", "hierarchy-balanced"] {
            let settings = Settings::preset(preset).unwrap();
            let new_encoder = || Encoder::new(&settings, &crate::skeletons(), true).unwrap();
            let (mut cached, mut fresh) = (new_encoder(), new_encoder());
            for tick in 0..28 {
                let mut node = [0.; 13];
                node[3] = 1.;
                let angle = if tick < 5 { 2.9 } else { -2.9 };
                node[4..].copy_from_slice(&glam::DMat3::from_rotation_z(angle).to_cols_array());
                if tick == 11 { node[0] = -0.; }
                if tick == 14 { node[3] = 0.; }
                let pose = vec![node; 19];
                let mut source = serde_json::json!({"players":[{"model_nodes":[],
                    "object_ref": if tick < 21 {1} else {2},
                    "player_object_data":{"tag_name":"characters\\cyborg_mp\\cyborg_mp",
                        "x":if tick < 8 {0.} else {1.}}}]});
                if tick == 19 { source["players"] = serde_json::json!([]); }
                let typed = std::array::from_fn(|i| (i == 0 && tick != 19).then_some(pose.as_slice()));
                fresh.last_poses[0].nodes.clear();
                fresh.push_typed_recycling(&mut source.clone(), typed).unwrap();
                cached.push_typed_recycling(&mut source, typed).unwrap();
            }
            assert!(cached.counts.raw_poses > 0);
            assert_eq!(cached.finish(b"base").unwrap().0, fresh.finish(b"base").unwrap().0);
        }
    }

    #[test]
    fn typed_pose_api_rejects_missing_placeholders_nonfinite_and_unknown_models() {
        let mut pose = vec![[0.; 13]; 19];
        let source = serde_json::json!({"players":[{"model_nodes":[],
            "player_object_data":{"tag_name":"characters\\cyborg_mp\\cyborg_mp"}}]});
        let mut invalid = vec![serde_json::json!({"players":[]})];
        let mut missing = source.clone();
        missing["players"][0]
            .as_object_mut()
            .unwrap()
            .shift_remove("model_nodes");
        invalid.push(missing);
        for nodes in [Value::Null, serde_json::json!([0]), serde_json::json!({})] {
            let mut changed = source.clone();
            changed["players"][0]["model_nodes"] = nodes;
            invalid.push(changed);
        }
        let mut unknown = source.clone();
        unknown["players"][0]["player_object_data"]["tag_name"] = Value::from("unknown");
        invalid.push(unknown);
        for mut source in invalid {
            let mut encoder = Encoder::new(&crate::settings(), &crate::skeletons(), true).unwrap();
            assert!(
                encoder
                    .push_typed_recycling(&mut source, std::array::from_fn(|index| (index == 0).then_some(pose.as_slice())))
                    .is_err()
            );
        }
        for invalid in [f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
            pose[0][0] = invalid;
            let mut encoder = Encoder::new(&crate::settings(), &crate::skeletons(), true).unwrap();
            assert!(
                encoder
                    .push_typed_recycling(&mut source.clone(), std::array::from_fn(|index| (index == 0).then_some(pose.as_slice())))
                    .is_err()
            );
        }
    }
    #[test]
    fn tracks_roundtrip_and_reject_truncation() {
        for values in [
            vec![0; 10],
            vec![-100, 200, i32::MAX, i32::MIN, 42],
            (0..2048).map(|i| i * i).collect(),
        ] {
            let mut w = Writer::default();
            track(&values, &mut w);
            let mut r = Reader::new(&w.0);
            assert_eq!(untrack(&mut r, values.len()).unwrap(), values);
            r.end().unwrap();
            assert!(untrack(&mut Reader::new(&w.0[..w.0.len() - 1]), values.len()).is_err());
        }
    }
}
