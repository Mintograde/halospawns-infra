# Sniper accuracy and historical three-shot review

The scheduled dev shot audit measures one sniper discharge per round and at most one hit per round. A hit requires positive shield or health damage to an opponent. Refused shots and misses still count as fired. The percentage uses summed hits divided by summed shots across measured appearances. An appearance with zero fired rounds has no percentage.

## Recording evidence

The reader uses version-specific range requests for the selected original film and map. It resolves the canonical rifle weapon and bullet damage tags in that map. On a network recording, the shooter's uncapped original pull and shot tables establish discharges and report identities. Accepted verdicts in the original host ledger bind those reports to damage by the same attacker against the same salted victim object at the same host tick. Tagged positive enemy damage without a unique matching round makes that player's pair unavailable. Several damage reports can belong to one round.

The source game must cover the whole match with a stable roster. The shooter's original account must identify the player, cover the scoring window, have a recorded client clock and agree with the selected track's table counts. A desynchronized spectator rendering can still have complete original diagnostic tables. Complete native weapon measurements from a single authoritative world already satisfy the same discharge and opponent-hit policy. Rows with partial host weapon counters do not supply a remote shooter's denominator.

Sniper pairs and reviewed three-shot metrics are stored against the selected generation, film identity and original native document digest. The public statistics readers apply those measurements for the matching selection. The scheduled audit picks up newly selected replays. Source recordings, viewer files and frozen callback documents retain their original bytes.

## Pre-Beta 9 review

The December 9 sample contained 103 estimated kills in 47 player-games across 44 Beta 7 and 8 games. Each had a verified original shooter recording and lacked the diagnostic pull table normally used for this check. The existing three-shot definition verified the encounter, opponent, full starting shield and instant-headshot finish. Its outstanding question was which original firearm discharges did the damage.

The observer in [prepare-probe.py](tools/shot-audit/prepare-probe.py) records each actual firearm discharge, the projectile created by that firearm, and the projectile's client-side contact. Each of the 47 restored client films matched its published SHA-256, recorded owning player, frame count and every recorded simulation hash. The review joined the host's accepted reports to the original client contacts by target object, damage tag and all three original binary32 impact coordinates. The shooter had to fire the three identified pistol rounds consecutively across all firearms.

Of the 103 estimates, 91 became verified examples across 42 player-games. Eleven encounters lacked a unique original projectile contact for at least one host report. One lacked an accepted host verdict for a required damage event. Those 12 retain their estimate status. A fall of three rounds in the magazine alone cannot identify which shots hit the target.

The [event-level review](tools/shot-audit/pre-beta9-review.csv) records every game, player, kill event, verdict and source pin. For verified examples it also gives the three discharge ticks on the client's own clock. The [review tool](tools/shot-audit/review.mjs) reads the frozen inventory, candidate list, pinned source paths and instrumented playback traces. It writes that CSV, the per-impact evidence and the revised per-game metrics.

## Dev verification

All 4,142 selected replays were audited. The default 2v2 cohort contained 2,797 games and 11,188 player appearances. It yielded 8,101 measured pairs, including 5,955 appearances with at least one sniper round. Those players hit 35,508 of 75,291 shots (47.2%). The dev worker independently reproduced three held-back outputs, including the Hang 'Em High game in which Lan Donkey hit 12 of 22 and cali hit 2 of 9. A separate historical game had two positive damage callbacks for the same tick and target with only one accepted report. Its ambiguous shooter pair remains unavailable. The database check compared every selected generation and original native digest with the frozen input inventory.
