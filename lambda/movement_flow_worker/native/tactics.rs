// Sparse facts from the authoritative world only. Positions use original Halo axes.
// The Python reducer joins these to the selected native statistics by source tick.
#[derive(serde::Deserialize)]
struct TacticalConfig {
    ticks: std::collections::BTreeSet<usize>,
    pads: Option<Vec<EquipmentPad>>,
}

type Location = [f64; 3];
type GroundItems = std::collections::BTreeMap<i64, (u8, Location)>;

fn tactical_location([x, y, z]: Location) -> Location {
    [x, y, z].map(|v| (v * 1000.).round() / 1000.)
}

fn object_location(o: &DecodedValue) -> Option<Location> {
    let p = [
        movement_number(o, "x")?,
        movement_number(o, "y")?,
        movement_number(o, "z")?,
    ];
    p.iter()
        .all(|x| x.is_finite() && x.abs() < 10000.)
        .then(|| tactical_location(p))
}

fn tactical_id(o: &DecodedValue, key: &str) -> Option<i64> {
    movement_number(o, key)
        .filter(|v| *v >= 0. && *v < 4294967295.)
        .map(|v| v as i64)
}

fn tactical_tag(o: &DecodedValue) -> &str {
    match o.as_object().and_then(|m| m.get("tag_name")) {
        Some(DecodedValue::String(s)) => s.as_ref(),
        _ => "",
    }
}

fn tactical_distance(a: Location, b: Location) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2) + (a[2] - b[2]).powi(2)).sqrt()
}

#[derive(serde::Serialize)]
struct Throw {
    start: usize,
    slot: Option<usize>,
    thrower_z: Option<f64>,
    kind: &'static str,
    path: Vec<Location>,
    #[serde(skip)]
    last: Location,
    attached: bool,
    end: Option<usize>,
}

#[derive(Default, serde::Serialize)]
struct TacticalObservations {
    // frame, continuity, slot, body, team, position, visible camo, excess shield, launcher
    players: Vec<(
        usize,
        usize,
        usize,
        i64,
        Option<u8>,
        Location,
        Option<bool>,
        Option<bool>,
        Option<i64>,
    )>,
    cycles: Vec<(usize, u8, Location)>,
    // First uninterrupted ground interval [start, end) for an item observed
    // spawning on an active pad. A returned or dropped object cannot re-arm it.
    placements: Vec<(usize, u8, i64, Location, usize)>,
    moves: Vec<(usize, u8, i64, Location, Location)>,
    gaps: bool,
    throws: Vec<Throw>,
    partial: bool,
}

pub(super) struct Tactics {
    config: TacticalConfig,
    rate: usize,
    last_clock: Option<i64>,
    segment: usize,
    ground: GroundItems,
    seen_items: std::collections::BTreeSet<i64>,
    placed: std::collections::BTreeMap<i64, usize>,
    held: [Option<i64>; crate::SLOTS],
    flights: std::collections::BTreeMap<i64, Throw>,
    interrupted: std::collections::BTreeSet<i64>,
    observations: TacticalObservations,
}
impl Tactics {
    pub(super) fn new(input: impl std::io::Read, rate: u32) -> crate::Result<Self> {
        let config: TacticalConfig = serde_json::from_reader(input)?;
        if config.pads.as_ref().is_some_and(|ps| {
            ps.len() > 4096 || ps.iter().any(|p| p.period <= 0 || p.period > 65535)
        }) {
            return Err("invalid tactical pads".into());
        }
        Ok(Self {
            config,
            rate: rate as usize,
            last_clock: None,
            segment: 0,
            ground: Default::default(),
            seen_items: Default::default(),
            placed: Default::default(),
            held: [None; crate::SLOTS],
            flights: Default::default(),
            interrupted: Default::default(),
            observations: Default::default(),
        })
    }

    fn observe(&mut self, tick: &DecodedValue, t: usize, clock: Option<f64>) -> crate::Result<()> {
        let clock = clock.map(|n| n as i64);
        let contiguous = self
            .last_clock
            .zip(clock)
            .is_some_and(|(a, b)| a.checked_add(1) == Some(b));
        let obs = &mut self.observations;
        if !contiguous {
            if self.last_clock.is_some() || clock.is_none() {
                obs.gaps = true;
                obs.partial = true;
            }
            self.segment += 1;
            self.flights.clear();
            self.held.fill(None);
            self.ground.clear();
            self.placed.clear();
        }
        self.last_clock = clock;
        if clock.is_none() {
            return Ok(());
        }
        let points = movement_points(tick);
        let mut owners = std::collections::BTreeMap::new();
        let mut held = [None; crate::SLOTS];
        for player in tick_list(tick, "players") {
            let Some(slot) = movement_number(player, "player_index")
                .filter(|n| *n >= 0. && *n < (crate::SLOTS as f64))
                .map(|v| v as usize)
            else {
                continue;
            };
            let Some(body) = player.as_object().and_then(|p| p.get("player_object_data")) else {
                continue;
            };
            if let Some(id) =
                tactical_id(body, "object_id").or_else(|| tactical_id(player, "object_ref"))
                && let Some(p) = object_location(body)
            {
                owners.insert(id, (slot, p));
            }
            let Some(p) = points[slot] else { continue };
            if movement_number(player, "respawn_timer").is_some_and(|v| v > 0.) {
                continue;
            }
            held[slot] = tick_list(body, "weapons").iter().find_map(|w| {
                if tactical_tag(w).ends_with("\\rocket launcher") {
                    tactical_id(w, "object_id")
                } else {
                    None
                }
            });
            if t % (self.rate / 2) == 0
                || self.config.ticks.contains(&t)
                || self.held[slot] != held[slot]
                || !contiguous
            {
                let [x, z, ny] = p.position;
                obs.players.push((
                    t,
                    self.segment,
                    slot,
                    p.identity,
                    movement_number(player, "team").and_then(|v| u8::try_from(v as i64).ok()),
                    tactical_location([x, -ny, z]),
                    movement_number(body, "camo_amount").map(|v| v > 0.),
                    movement_number(body, "shields").map(|v| v > 1.),
                    held[slot],
                ));
            }
        }
        let mode = tick
            .as_object()
            .and_then(|v| v.get("game_meta"))
            .and_then(|m| movement_number(m, "game_type"))
            .or_else(|| movement_number(tick, "game_type"))
            .unwrap_or_default() as i32;
        let mut ground = GroundItems::new();
        let mut current = std::collections::BTreeMap::new();
        let mut interrupted = std::collections::BTreeSet::new();
        for o in tick_list(tick, "objects") {
            let Some(id) = tactical_id(o, "object_id") else {
                continue;
            };
            let tag = tactical_tag(o);
            let parent = tactical_id(o, "parent_ref");
            let owner = tactical_id(o, "owner_object_ref");
            let Some(mut pos) = object_location(o) else {
                continue;
            };
            if movement_number(o, "object_type") == Some(5.) {
                let kind = match tag {
                    "weapons\\frag grenade\\frag grenade" => "frag",
                    "weapons\\plasma grenade\\plasma grenade" => "plasma",
                    _ => continue,
                };
                // Seeing an in-flight projectile again after a gap cannot establish
                // a new release. Ignore it until that object leaves the world.
                let prior = self.flights.remove(&id);
                if !contiguous || self.interrupted.contains(&id) {
                    interrupted.insert(id);
                    obs.partial = true;
                    continue;
                }
                if let Some(parent) = parent {
                    if prior.is_none() && (owner.is_none() || owner == Some(parent)) {
                        continue;
                    }
                    let Some((_, origin)) = owners.get(&parent) else {
                        interrupted.insert(id);
                        obs.partial = true;
                        continue;
                    };
                    pos = tactical_location(std::array::from_fn(|i| pos[i] + origin[i]));
                }
                let mut flight = prior.unwrap_or_else(|| {
                    // The sparse player series can miss this frame. Pin the owner's
                    // body height now, before the grenade or player changes floors.
                    let thrower = owner.and_then(|h| owners.get(&h));
                    Throw {
                        start: t,
                        slot: thrower.map(|(slot, _)| *slot),
                        thrower_z: thrower.map(|(_, body)| body[2]),
                        kind,
                        path: vec![pos],
                        last: pos,
                        attached: false,
                        end: None,
                    }
                });
                flight.attached |= parent.is_some();
                if t - flight.start > self.rate * 8 || tactical_distance(pos, flight.last) > 2. {
                    interrupted.insert(id);
                    obs.partial = true;
                    continue;
                }
                if (t - flight.start) % (self.rate / 10) == 0
                    && tactical_distance(pos, *flight.path.last().unwrap()) > 0.02
                {
                    flight.path.push(pos);
                }
                flight.last = pos;
                current.insert(id, flight);
            } else {
                let code = match tag {
                    "powerups\\active camouflage" => 1,
                    "powerups\\over shield" => 2,
                    "weapons\\rocket launcher\\rocket launcher" => 4,
                    "weapons\\sniper rifle\\sniper rifle" => 8,
                    _ => self
                        .config
                        .pads
                        .iter()
                        .flatten()
                        .filter_map(|p| p.tags.get(tag))
                        .copied()
                        .find(|v| *v > 0)
                        .unwrap_or(0) as u8,
                };
                if code == 0 {
                    continue;
                }
                let first = self.seen_items.insert(id);
                if parent.is_some() || owner.is_some() || held.contains(&Some(id)) {
                    continue;
                }
                ground.insert(id, (code, pos));
                if let Some((_, old)) = self.ground.get(&id) {
                    if tactical_distance(pos, *old) > 0.002 {
                        obs.moves.push((t, code, id, *old, pos));
                    }
                } else if first
                    && !self.held.contains(&Some(id))
                    && let Some(clock) = clock
                    && (contiguous || clock == 0)
                    && self.config.pads.iter().flatten().any(|p| {
                        p.active(mode)
                            && clock % (p.period * self.rate as i64) == 0
                            && p.tags.get(tag) == Some(&(code as usize))
                            && tactical_distance(p.position, pos) <= 0.35
                    })
                {
                    if code != 8 {
                        obs.cycles.push((t, code, pos));
                    }
                    self.placed.insert(id, obs.placements.len());
                    obs.placements.push((t, code, id, pos, t + 1));
                }
            }
        }
        self.seen_items.extend(held.iter().flatten().copied());
        self.placed.retain(|id, index| {
            let placement = &mut obs.placements[*index];
            if ground.get(id).is_some_and(|(code, _)| *code == placement.1) {
                placement.4 = t + 1;
                true
            } else {
                false
            }
        });
        for (_, mut flight) in std::mem::replace(&mut self.flights, current) {
            if t - flight.start >= 2 {
                if flight.path.last() != Some(&flight.last) {
                    flight.path.push(flight.last)
                }
                flight.end = Some(t);
                obs.throws.push(flight);
            }
        }
        self.interrupted = interrupted;
        self.ground = ground;
        self.held = held;
        if obs.players.len() > 650000
            || obs.throws.len() > 16000
            || obs.moves.len() > 180000
            || obs.placements.len() > 16000
            || self.seen_items.len() > 180000
        {
            return Err("tactical evidence exceeds bounds".into());
        }
        Ok(())
    }
    pub(super) fn write(mut self, output: impl std::io::Write) -> crate::Result<()> {
        // A projectile at the cut is a throw, but has no observed endpoint.
        self.observations.throws.extend(self.flights.into_values());
        serde_json::to_writer(output, &self.observations)?;
        Ok(())
    }
}

#[cfg(test)]
mod tactical_tests {
    use super::*;
    use serde_json::json;

    fn tick(grenade: Option<(i32, f64)>, equipment: bool) -> DecodedValue {
        player_tick(grenade, equipment, 10, 0.)
    }

    fn player_tick(
        grenade: Option<(i32, f64)>,
        equipment: bool,
        body: i32,
        z: f64,
    ) -> DecodedValue {
        let mut objects = Vec::new();
        if let Some((parent, x)) = grenade {
            objects.push(json!({"tag_name":"weapons\\plasma grenade\\plasma grenade",
                "object_id":42, "object_type":5, "owner_object_ref":10,"parent_ref":parent,
                "x":x,"y":0,"z":1}));
        }
        if equipment {
            objects.push(json!({"tag_name":"shield","object_type":3,"object_id":31,
                "x":1,"y":0,"z":0}));
        }
        let value = json!({"game_type":2,"objects":objects,
            "players":[{"player_index":0,"team":0,"object_ref":body,
                "player_object_data":{"x":1,"y":0,"z":z,"health":1,
                    "weapons":[{"tag_name":"weapons\\rocket launcher\\rocket launcher","object_id":19}]}}]});
        let mut writer = BinaryWriter::new();
        write_value(&mut writer, &value).unwrap();
        read_value(&mut BinaryReader::new(&writer.bytes), 1).unwrap()
    }

    #[test]
    fn hand_attachment_release_last_position_and_item_timer() {
        for rate in [30, 120] {
            let config = json!({"ticks":[1],"pads":[
                {"position":[1,0,0],"period":2,"types":[2,0,0,0],"tags":{"shield":2}}
            ]})
            .to_string();
            let mut reader = Tactics::new(config.as_bytes(), rate).unwrap();
            for (index, nade) in [None, Some((10, 0.)), Some((-1, 1.)), Some((-1, 1.5)), None]
                .into_iter()
                .enumerate()
            {
                let clock = f64::from(rate * 2) + index as f64 - 2.;
                reader
                    .observe(&tick(nade, index >= 2), index, Some(clock))
                    .unwrap();
            }
            let result = reader.observations;
            assert_eq!(result.cycles, vec![(2, 2, [1., 0., 0.])]);
            assert_eq!(result.placements, vec![(2, 2, 31, [1., 0., 0.], 5)]);
            assert_eq!(result.players[1].8, Some(19));
            assert_eq!(result.throws.len(), 1);
            let throw = &result.throws[0];
            assert_eq!((throw.start, throw.end, throw.slot), (2, Some(4), Some(0)));
            assert_eq!(throw.thrower_z, Some(0.));
            assert_eq!(throw.path, vec![[1., 0., 1.], [1.5, 0., 1.]]);
        }
    }

    #[test]
    fn only_the_owner_on_the_release_frame_sets_the_throw_height() {
        for (body, expected) in [(10, Some(-0.125)), (11, None)] {
            let mut reader = Tactics::new(br#"{"ticks":[]}"#.as_slice(), 120).unwrap();
            for (i, frame) in [
                tick(None, false),
                tick(Some((10, 0.)), false),
                player_tick(Some((-1, 1.)), false, body, -0.125),
                player_tick(Some((-1, 1.5)), false, 10, 3.),
                tick(None, false),
            ]
            .iter()
            .enumerate()
            {
                reader.observe(frame, i, Some(i as f64)).unwrap();
            }
            let throw = &reader.observations.throws[0];
            assert_eq!(throw.thrower_z, expected);
            assert_eq!(throw.path[0][2], 1.);
        }
    }

    #[test]
    fn a_dropped_item_on_a_due_pad_does_not_start_a_new_interval() {
        let mut reader = Tactics::new(
            br#"{"ticks":[],"pads":[{"position":[1,0,0],"period":1,
            "types":[2,0,0,0],"tags":{"shield":4}}]}"#
                .as_slice(),
            30,
        )
        .unwrap();
        for i in 0..=31 {
            reader
                .observe(&tick(None, i == 0 || i >= 30), i, Some(i as f64))
                .unwrap();
        }
        assert_eq!(
            reader.observations.placements,
            vec![(0, 4, 31, [1., 0., 0.], 1)]
        );
    }

    #[test]
    fn gap_cannot_create_another_throw_or_blast() {
        let mut reader = Tactics::new(br#"{"ticks":[]}"#.as_slice(), 30).unwrap();
        for (i, clock) in [0, 1, 5, 6, 7, 8].into_iter().enumerate() {
            reader
                .observe(
                    &tick((1..5).contains(&i).then_some((-1, 1.)), false),
                    i,
                    Some(f64::from(clock)),
                )
                .unwrap();
        }
        assert!(reader.observations.partial);
        assert!(reader.observations.throws.is_empty());
    }
}
