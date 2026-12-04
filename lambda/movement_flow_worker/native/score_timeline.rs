//! Sparse, signed scoreboard observations, including the winning frame.
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Serialize)]
pub struct ScoreTimeline {
    pub tick_rate: u32,
    pub start_tick: Option<i64>,
    pub end_tick: Option<i64>,
    pub players: BTreeMap<usize, Vec<(i64, Option<i32>)>>,
    #[serde(skip)]
    pub ctf: bool,
    #[serde(skip)]
    pub frame_clock: bool,
    #[serde(skip)]
    ended: bool,
    #[serde(skip)]
    lobby: bool,
}

impl ScoreTimeline {
    pub fn new(tick_rate: u32, ctf: bool, frame_clock: bool) -> Self {
        Self {
            tick_rate,
            ctf,
            frame_clock,
            start_tick: None,
            end_tick: None,
            players: BTreeMap::new(),
            ended: false,
            lobby: false,
        }
    }

    pub fn observe(
        &mut self,
        frame: usize,
        clock: Option<i64>,
        ended: bool,
        values: [Option<i32>; crate::SLOTS],
    ) {
        let tick = if self.frame_clock {
            frame as i64
        } else {
            clock.unwrap_or(frame as i64)
        };
        if tick < 0 {
            self.lobby = true;
            return;
        }
        // Xbox captures can contain a previous game. The published scoreboard
        // belongs to the last game, whose engine clock restarts after the lobby.
        if !self.frame_clock
            && self.end_tick.is_some_and(|last| tick < last)
            && (self.lobby || tick == 0)
        {
            self.players.clear();
            self.start_tick = None;
            self.end_tick = None;
            self.ended = false;
        }
        self.lobby = false;
        if self.ended || self.end_tick.is_some_and(|last| tick < last) {
            return;
        }
        self.ended = ended;
        if self.start_tick.is_none() && values.iter().all(Option::is_none) {
            return;
        }
        self.start_tick.get_or_insert(tick);
        for (slot, value) in values.into_iter().enumerate() {
            if value.is_none() && !self.players.contains_key(&slot) {
                continue;
            }
            let points = self.players.entry(slot).or_default();
            // A gap in the Xbox game clock has no observed score between its endpoints.
            if let Some(prev) = self.end_tick
                && tick > prev + 1
                && points.last().is_some_and(|p| p.1.is_some())
            {
                points.push((prev + 1, None));
            }
            if points.last().is_some_and(|p| p.0 == tick) {
                points.pop();
            }
            if points.last().and_then(|p| p.1) != value {
                points.push((tick, value));
            }
        }
        self.end_tick = Some(tick);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn records_signed_changes_and_the_winning_frame_after_a_lobby_reset() {
        let mut score = ScoreTimeline::new(30, false, false);
        for (frame, (clock, value, ended)) in [
            (41, Some(9), true),
            (-1, None, false),
            (0, Some(0), false),
            (1, Some(-1), false),
            (1, Some(-2), false),
            (4, Some(-2), false),
            (5, Some(1), true),
            (6, Some(0), false),
        ]
        .into_iter()
        .enumerate()
        {
            let mut players = [None; crate::SLOTS];
            players[2] = value;
            score.observe(frame, Some(clock), ended, players);
        }
        assert_eq!(
            score.players[&2],
            [
                (0, Some(0)),
                (1, Some(-2)),
                (2, None),
                (4, Some(-2)),
                (5, Some(1))
            ]
        );
        assert_eq!((score.start_tick, score.end_tick), (Some(0), Some(5)));
    }
}
