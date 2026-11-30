//! Reduce verified game products without constructing a Python object for every cell.
use ahash::AHashMap as Map;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json, value::RawValue};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::Path;

type Result<T> = super::Result<T>;
type Flow = [i64; 12];
type Key = [i64; 6];

#[derive(Clone, Deserialize, Serialize)]
struct Route(
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    i64,
    String,
);

impl Route {
    fn key(&self) -> Key {
        [self.0, self.1, self.2, self.3, self.4, self.5]
    }
    fn combine(&mut self, other: &Self) {
        self.6 += other.6;
        self.7 += other.7;
        self.8 += other.8;
        if (other.9, other.10, &other.11) < (self.9, self.10, &self.11) {
            (self.0, self.1, self.2, self.3, self.4, self.5) =
                (other.0, other.1, other.2, other.3, other.4, other.5);
            self.9 = other.9;
            self.10 = other.10;
            self.11.clone_from(&other.11);
        }
    }
}

fn compact(mut rows: Vec<Route>) -> Result<Vec<Route>> {
    for level in 1..=32 {
        if rows.len() <= 8192 {
            break;
        }
        let mut excess = rows.len() - 8192;
        let mut regions: Map<Key, Vec<Route>> = Map::default();
        for row in rows.drain(..) {
            let [x, y, z, a, b, s] = row.key();
            let sector = |h| if level >= 3 && h < 16 { h / 2 } else { h };
            let bucket = [
                x >> level,
                y >> (level - 2i32).max(0),
                z >> level,
                sector(a),
                sector(b),
                s,
            ];
            regions.entry(bucket).or_default().push(row);
        }
        let mut regions: Vec<_> = regions.into_iter().collect();
        regions.sort_unstable_by_key(|(k, v)| (std::cmp::Reverse(v.len()), *k));
        for (_, mut region) in regions {
            let remove = excess.min(region.len() - 1);
            if remove == 0 {
                rows.append(&mut region);
                continue;
            }
            region.sort_unstable_by_key(|r| (r.9, r.key()));
            let mut members = region.into_iter();
            let mut representative = members.next().unwrap();
            for member in members.by_ref().take(remove) {
                representative.combine(&member);
            }
            rows.push(representative);
            rows.extend(members);
            excess -= remove;
        }
    }
    if rows.len() > 8192 {
        return Err("path diversity limit".into());
    }
    rows.sort_unstable_by_key(Route::key);
    Ok(rows)
}

#[derive(Deserialize)]
struct Ref {
    sha256: String,
    size_bytes: usize,
    decoded_size_bytes: usize,
    rows: usize,
}
#[derive(Deserialize)]
struct Document<T> {
    schema: String,
    rows: Vec<T>,
}
#[derive(Deserialize)]
struct Game {
    winner: Option<i64>,
    slots: Vec<(Option<i64>, Value)>,
    bundle: Option<Ref>,
}
#[derive(Deserialize)]
struct Inputs {
    representation: String,
    games: Vec<Game>,
    offsets: Map<String, u64>,
}

#[derive(Default)]
struct Group {
    cells: Map<[i64; 4], [i64; 8]>,
    paths: Map<Key, Route>,
    presence: Map<[i64; 3], i64>,
    windows: u64,
    games: u64,
}

type Groups = BTreeMap<(String, String), Group>;

// Save exact cells and path witnesses before the lossy 8,192-route display cap.
// Arrays are represented as entries because JSON object keys must be strings.
#[derive(Deserialize, Serialize)]
struct SavedGroup {
    cells: Vec<([i64; 4], [i64; 8])>,
    routes: Vec<([i64; 11], usize)>,
    presence: Vec<([i64; 3], i64)>,
    windows: u64,
    games: u64,
}

#[derive(Default, Deserialize, Serialize)]
struct Totals {
    games: usize,
    observed: usize,
    uncertain: u64,
    partial: u64,
}

fn save_checkpoint(dir: &Path, groups: &Groups, totals: &Totals) -> Result<()> {
    let mut geometry = Vec::new();
    let mut indices = Map::default();
    let saved: Vec<_> = groups
        .iter()
        .map(|(name, group)| {
            (
                name,
                SavedGroup {
                    cells: group.cells.iter().map(|(k, v)| (*k, *v)).collect(),
                    routes: group
                        .paths
                        .values()
                        .map(|r| {
                            let index = *indices.entry(r.11.as_str()).or_insert_with(|| {
                                let index = geometry.len();
                                geometry.push(r.11.as_str());
                                index
                            });
                            (
                                [r.0, r.1, r.2, r.3, r.4, r.5, r.6, r.7, r.8, r.9, r.10],
                                index,
                            )
                        })
                        .collect(),
                    presence: group.presence.iter().map(|(k, v)| (*k, *v)).collect(),
                    windows: group.windows,
                    games: group.games,
                },
            )
        })
        .collect();
    let bytes = serde_json::to_vec(&(totals, geometry, saved))?;
    if bytes.len() <= 128 << 20 {
        fs::write(dir.join("checkpoint-out"), zstd::bulk::compress(&bytes, 1)?)?;
    }
    Ok(())
}

fn restore_checkpoint(dir: &Path) -> Result<(Totals, Groups)> {
    let path = dir.join("checkpoint-in");
    if !path.is_file() {
        return Ok((Totals::default(), Groups::new()));
    }
    let limit = 128 << 20;
    let mut bytes = Vec::new();
    zstd::Decoder::new(File::open(path)?)?
        .take(limit + 1)
        .read_to_end(&mut bytes)?;
    if bytes.len() as u64 > limit {
        return Err("movement checkpoint limit".into());
    }
    type Entries = Vec<((String, String), SavedGroup)>;
    let (totals, geometry, saved): (Totals, Vec<String>, Entries) = serde_json::from_slice(&bytes)?;
    let mut groups = Groups::new();
    for (key, saved) in saved {
        let mut paths = Map::with_capacity(saved.routes.len());
        for ([x, y, z, a, b, s, count, ticks, distance, priority, sample], index) in saved.routes {
            let witness = geometry
                .get(index)
                .ok_or("missing checkpoint witness")?
                .clone();
            let route = Route(
                x, y, z, a, b, s, count, ticks, distance, priority, sample, witness,
            );
            paths.insert(route.key(), route);
        }
        groups.insert(
            key,
            Group {
                cells: saved.cells.into_iter().collect(),
                paths,
                presence: saved.presence.into_iter().collect(),
                windows: saved.windows,
                games: saved.games,
            },
        );
    }
    Ok((totals, groups))
}
impl Group {
    fn paths(&mut self, rows: &[Route]) {
        for row in rows {
            self.paths
                .entry(row.key())
                .and_modify(|r| r.combine(row))
                .or_insert_with(|| row.clone());
        }
    }
    fn field(&mut self, rows: &[Flow]) -> Result<()> {
        for row in rows {
            let values = self.cells.entry(row[..4].try_into()?).or_default();
            for (v, amount) in values.iter_mut().zip(&row[4..]) {
                *v += amount;
            }
            if values[0] > (1i64 << 53) / 4096 {
                return Err("movement accumulation overflow".into());
            }
        }
        if self.cells.len() > 160000 {
            return Err("aggregate field limit".into());
        }
        Ok(())
    }
}

fn raw(file: &mut File, offsets: &Map<String, u64>, r: &Ref) -> Result<Vec<u8>> {
    if r.size_bytes > 16 << 20 || r.decoded_size_bytes > 32 << 20 || r.rows > 160000 {
        return Err("movement input limit".into());
    }
    file.seek(SeekFrom::Start(
        *offsets.get(&r.sha256).ok_or("missing movement input")?,
    ))?;
    let mut raw = Vec::with_capacity(r.decoded_size_bytes);
    flate2::read::MultiGzDecoder::new(file.take(r.size_bytes as u64))
        .take(r.decoded_size_bytes as u64 + 1)
        .read_to_end(&mut raw)?;
    if raw.len() != r.decoded_size_bytes || format!("{:x}", Sha256::digest(&raw)) != r.sha256 {
        return Err("movement input integrity".into());
    }
    Ok(raw)
}
fn document<'a, T: Deserialize<'a>>(raw: &'a [u8], schema: &str, r: &Ref) -> Result<Vec<T>> {
    let doc: Document<T> = serde_json::from_slice(raw)?;
    if doc.schema != schema || doc.rows.len() != r.rows {
        return Err("movement input rows".into());
    }
    Ok(doc.rows)
}
const FIELD: &str = "halospawns.movementField.v1";
const PATHS: &str = "halospawns.movementPaths.v1";
const PRESENCE: &str = "halospawns.situationPresence.v1";

struct Writer<'a> {
    dir: &'a Path,
    rows: Vec<usize>,
}
impl Writer<'_> {
    fn asset<T: Serialize>(&mut self, schema: &str, rows: Vec<T>) -> Result<Value> {
        if rows.is_empty() {
            return Ok(Value::Null);
        }
        if rows.len() > 160000 {
            return Err("movement result row limit".into());
        }
        #[derive(Serialize)]
        struct Output<'a, T> {
            schema: &'a str,
            rows: Vec<T>,
        }
        let n = self.rows.len();
        self.rows.push(rows.len());
        let bytes = serde_json::to_vec(&Output { schema, rows })?;
        if bytes.len() > 32 << 20 {
            return Err("movement result size limit".into());
        }
        fs::write(self.dir.join(n.to_string()), bytes)?;
        Ok(json!(n))
    }
}
#[derive(Deserialize)]
struct Events {
    events: Vec<(i64, String, u64)>,
    partial: bool,
    uncertain_cycles: u64,
}

fn audiences(team: Option<i64>, winner: Option<i64>) -> Vec<String> {
    let mut names = vec!["all".to_string()];
    if let Some(t) = team.filter(|t| *t >= 0) {
        names.push(format!("team:{t}"));
        if let Some(w) = winner {
            names.push(if t == w { "winning" } else { "losing" }.into());
        }
    }
    names
}
fn windows(
    groups: &mut BTreeMap<(String, String), Group>,
    game: &Game,
    bytes: &[u8],
    r: &Ref,
) -> Result<(u64, u64)> {
    let rows: Vec<&RawValue> = document(bytes, "halospawns.situationGame.v1", r)?;
    let (header, parts) = rows.split_first().ok_or("missing situation header")?;
    let info: Events = serde_json::from_str(header.get())?;
    let mut masks = BTreeMap::<String, u64>::new();
    for (slot, team) in &game.slots {
        let bit = 1u64
            .checked_shl(slot.ok_or("missing slot")?.try_into()?)
            .ok_or("invalid slot")?;
        for name in audiences(team.as_i64().filter(|v| matches!(v, 0 | 1)), game.winner) {
            *masks.entry(name).or_default() |= bit;
        }
    }
    let mut hit = std::collections::BTreeSet::new();
    for (_, condition, subjects) in info.events {
        for (name, mask) in &masks {
            if subjects & mask != 0 {
                let key = (condition.clone(), name.clone());
                groups.entry(key.clone()).or_default().windows += 1;
                hit.insert(key);
            }
        }
    }
    for key in hit {
        groups.get_mut(&key).unwrap().games += 1;
    }
    for part in parts {
        let (condition, slot, cells, paths): (String, u32, Vec<[i64; 4]>, Vec<Route>) =
            serde_json::from_str(part.get())?;
        let bit = 1u64.checked_shl(slot).ok_or("invalid situation slot")?;
        for (name, mask) in &masks {
            if bit & mask == 0 {
                continue;
            }
            let group = groups.entry((condition.clone(), name.clone())).or_default();
            for &[x, y, z, n] in &cells {
                *group.presence.entry([x, y, z]).or_default() += n;
            }
            group.paths(&paths);
        }
    }
    Ok((info.uncertain_cycles, u64::from(info.partial)))
}
pub(super) fn run(dir: &Path) -> Result<()> {
    let req: Inputs = serde_json::from_slice(&fs::read(dir.join("inputs.json"))?)?;
    let mut file = File::open(dir.join("sources"))?;
    let (mut totals, mut groups) = restore_checkpoint(dir)?;
    totals.games += req.games.len();
    let situations = req.representation == "situations";
    let paths = req.representation == "paths";
    for game in &req.games {
        if situations {
            if let Some(r) = &game.bundle {
                let bytes = raw(&mut file, &req.offsets, r)?;
                let (u, p) = windows(&mut groups, game, &bytes, r)?;
                totals.observed += 1;
                totals.uncertain += u;
                totals.partial += p;
            }
        } else {
            let mut seen = false;
            for (team, descriptor) in &game.slots {
                if descriptor.is_null() {
                    continue;
                }
                let r: Ref = serde_json::from_value(descriptor.clone())?;
                let bytes = raw(&mut file, &req.offsets, &r)?;
                let audiences = audiences(*team, game.winner);
                if paths {
                    let rows = document(&bytes, PATHS, &r)?;
                    for name in audiences {
                        groups
                            .entry((String::new(), name))
                            .or_default()
                            .paths(&rows);
                    }
                } else {
                    let rows = document(&bytes, FIELD, &r)?;
                    for name in audiences {
                        groups
                            .entry((String::new(), name))
                            .or_default()
                            .field(&rows)?;
                    }
                }
                seen = true;
            }
            totals.observed += usize::from(seen);
        }
    }
    if dir.join("save-checkpoint").is_file() {
        save_checkpoint(dir, &groups, &totals)?;
    }
    let mut writer = Writer {
        dir,
        rows: Vec::new(),
    };
    let mut out = json!({"games":totals.games,"observed":totals.observed,"groups":{}});
    if situations {
        out["situations"] = json!({});
        out["uncertain_cycles"] = json!(totals.uncertain);
        out["partial_games"] = json!(totals.partial + (totals.games - totals.observed) as u64);
    }
    for ((condition, name), g) in groups {
        if situations {
            let mut cells: Vec<_> = g
                .presence
                .into_iter()
                .map(|([x, y, z], n)| [x, y, z, n])
                .collect();
            cells.sort_unstable();
            let ticks: i64 = cells.iter().map(|r| r[3]).sum();
            out["situations"][&condition][&name] = json!({"windows":g.windows,"games":g.games,"ticks":ticks,
                "presence":writer.asset(PRESENCE,cells)?,"paths":writer.asset(PATHS,compact(g.paths.into_values().collect())?)?});
        } else if paths {
            out["groups"][&name] =
                writer.asset(PATHS, compact(g.paths.into_values().collect())?)?;
        } else {
            let mut rows: Vec<Flow> = g
                .cells
                .into_iter()
                .map(|(k, v)| {
                    let mut row = [0; 12];
                    row[..4].copy_from_slice(&k);
                    row[4..].copy_from_slice(&v);
                    row
                })
                .collect();
            rows.sort_unstable();
            out["groups"][&name] = writer.asset(FIELD, rows)?;
        }
    }
    fs::write(
        dir.join("result.json"),
        serde_json::to_vec(&json!({"product":out,"rows":writer.rows}))?,
    )?;
    Ok(())
}
