# Heatmap ideas for game and map details

This is the backlog after the five tactical views. For the implemented measurements, their evidence limits and how to enable them, see [Tactical heatmaps](../lambda/movement_flow_worker/TACTICAL_HEATMAPS.md).

Game details should answer “what happened here?” and open the relevant replay. Map details should answer “how often does this happen across comparable games?” and show the number of contributing games and observations. The examples below describe proposed behavior. All thresholds are starting points for review.

## What the current work covers

| View | Available in the local implementation | Further opportunities |
| --- | --- | --- |
| Spawn survival | Actual respawn points, early damage and death windows, completed lives, kills, time to damage and examples | Separate spawn deaths by cause, compare observed outcomes to expected spawn probabilities, explore opening spawns separately |
| Teammate positioning | Living teammates at respawn, destinations, separation, survival, productivity, random randoms and consistency | Compare two locations under similar enemy positions, estimate uncertainty, distinguish a forced random from a low-probability selection |
| Threats | Both ends of a credited kill at the death tick, with hover, lock, team and weapon controls | Reconstruct original shot origins where a projectile or firing event is linked, add weapon and special-kill filters to other layers |
| Powerups and rockets | Item cycles, pickup routes, inferred failed approaches, active powerup kills and launcher transfers and losses | Identify the winner of contested cycles, track remaining ammo on death, compare single and simultaneous cycles |
| Grenades | Release and flight samples, estimated endpoints, damage estimates, likely successful throws, confirmed kills and possible item displacement | Record exact detonation and damage attribution, track the complete displacement of an item through bounces and a later pickup |

## 6. Teamwork and positioning

Start with trades. A player reviewing a bad death can see where a teammate was able to answer it. Death ticks and roster identities already provide most of the evidence.

| Proposed layer | What to draw and how to measure it | Evidence and edge cases |
| --- | --- | --- |
| Traded deaths | At the original victim, show the percentage of deaths where a teammate kills the original killer within 3 or 5 seconds. Hover to connect the two deaths and show the delay. | Require an enemy kill and the same killer life. Count the first qualifying trade once. Offer a separate immediate team response metric for killing a different opponent. |
| Unanswered deaths | Highlight deaths with no trade in the selected window. Offer counts and the fraction of eligible deaths. | Exclude cut-off windows with no known answer. Keep suicides, betrayals and environmental deaths separate. |
| Team shooting | Show targets hit by two distinct teammates within a short window before death. Let the user highlight both shooters. | Needs attacker, target, time and damage per hit. Match-wide damage totals cannot establish overlap. Allow a minimum contribution per shooter. |
| Isolated fights | At first contact or death, show distance to the nearest living teammate and the fraction of fights without nearby help. | Use simultaneous 3D positions. Give “teammate dead” its own category. A player separated by a wall may be close in distance. |
| Team spacing | Color occupied cells by median partner distance. Compare winners and losers, with distributions for close pairs, splits and stacked players. | Sample at a fixed time interval, weight by observed seconds and count a pair once. In larger teams distinguish nearest ally from whole-team spread. |
| Double deaths and team wipes | Mark the first death and the death that left the team with nobody alive. Draw the elapsed time and the next spawn. | Reconstruct lives with births and deaths. A second death after a respawn is distinct from a wipe. Show simultaneous events together. |
| Surviving a 1v2 | At the start of each disadvantage, show survival to the next ally spawn, kills before help, seconds survived and successful reversals. | Require exactly one ally alive against two opponents at the start. End on death, reinforcement, a return to even numbers or the recording cut. |
| Crossfires | Highlight victims attacked from separated angles and link both attacking positions. Show the angle between the two attackers at the victim. | Requires timed hits and simultaneous positions. With visibility data, separately measure opportunities for a crossfire. A wide angle alone cannot establish that both players fired. |

## 7. Combat outcomes and technique

A useful first version would extend the existing weapon selector to kills, deaths and special outcomes. Let the user pick either attacker's or victim's position. Keep the selected role consistent when filtering by player or team.

| Proposed layer | Measurement | Evidence and edge cases |
| --- | --- | --- |
| Damage dealt, taken and net | Plot damage at the attacker's or victim's position. Show totals, damage per occupied minute and the signed difference per minute. | Use source-clock increments paired with positions and matching time coverage. Separate friendly and self damage. Use the same damage definition on both sides of a signed comparison. |
| Pistol three-shots | Show where verified three-shots start and finish. Offer a separate switch for estimates and a rate per eligible pistol kill. | Preserve the recorded evidence class and the unknown count. Missing shots can make a longer exchange look perfect. |
| Sniper kills and noscopes | Split sniper kills by confirmed zoomed, unzoomed and unknown at shot time. Compare distances and the unzoomed share of classified kills. | Require a linked shot to classify zoom. The current weapon selector gives sniper kill locations, with no shot-time zoom split. |
| Backwhacks, double melees and sticks | Plot verified cases by attacker and victim. Connect a stuck player’s attachment point to their death. | Use explicit classifications and coverage by technique. A nearby plasma detonation is insufficient proof of a stick. |
| Headshot percentage | Color each cell by headshot kills divided by kills with known headshot status. Add weapon and distance filters. | Keep unknown status out of the denominator. Report headshot kills separately from accuracy per shot. |
| Engagement distance | Show median and average 3D separation at first hit or at the lethal event. Hover for close, medium and long-range shares. | The current death positions can support a clearly labeled death-time distance. First-contact distances require timed hits. Delayed explosions can skew the result. |
| High ground | Compare the signed height difference between killer and victim, with same-level, uphill and downhill filters. | Use replay elevation in world units. Separate different levels of the same room. Pair with time spent at each height before interpreting advantage. |
| Shield breaks and escapes | Mark where shields broke, then show survival after 5 or 10 seconds, time to recharge and escape paths. | Detect the transition from positive shields to depleted, once per break. Stop at the same life's death or recharge. Suppress gaps and distinguish overshield depletion. |
| Deaths just after a kill | At the killer’s position, show the share dying within 2, 3 or 5 seconds, with the killing weapon and next opponent. | Track the same life. Separate trades, suicides and unrelated enemy kills. Exclude unresolved windows at the end. |
| Longest sprees | Connect consecutive kill locations in one life, number them and mark the death or end of recording. Offer filters for spree length. | Reconcile timed kills against the recorded streak definition. Provide a deterministic tie rule and allow tied best runs. |

## 8. Time and match state

These filters could be shared by the different layers. Apply them to the observations and the denominator before calculating the heatmap. Game details can retain an exact timeline. Map details can precompute common windows to avoid transferring every tick.

| Proposed control | Behavior | Implementation notes |
| --- | --- | --- |
| Match timeline | Scrub a range or choose opening 30 seconds, first minute, last minute or a specific minute. | Anchor to gameplay start and end using the recording’s actual tick rate. A partial recording may have no known opening or ending. |
| Ahead, behind or tied | Show positions and outcomes during each live score state, independently of the eventual winner. | Use team scores immediately before the event. Segment by round and support only modes with an unambiguous score comparison. |
| Scoring runs | Highlight where a run began, the routes used and where the opponent stopped it. Start with three consecutive unanswered scores. | Define whether negative scores, simultaneous points or objective captures interrupt a run. Keep one run per sequence. |
| Before and after a wipe | Compare positions, deaths, item control and the first recovery route in the 5–15 seconds either side of a wipe. | Use a verified transition to zero players alive. Keep overlapping windows from counting the same event twice. |
| While a teammate is dead | Compare movement, aggression and survival while outnumbered, including the last seconds before reinforcement. | Join roster lives to the event clock. Separate a 1v1 from a 1v2 and distinguish disconnected players. |
| Holding a power weapon | Filter by possession of rockets or sniper, then optionally by the weapon actually equipped, ammunition or active powerups. | Reconstruct inventory intervals and transfers. The current rocket pickup and death markers cover only the transitions. |
| Animated rolling window | Play the last 30 seconds of activity, with pause, speed, stepping, a fixed color scale and a replay jump. | Reuse time buckets and update only the entering and leaving buckets. Respect reduced motion. Across games align by elapsed time or common events. |

## 9. Exploratory ideas

| Idea | What a player could learn | First useful experiment |
| --- | --- | --- |
| Escape routes | Which exits let a hurt player disengage and recover? | Start at first heavy damage, follow one life for five seconds, separate survival with recharge from death and show routes on hover. |
| Dangerous crossings | Which doorway, ramp or bridge is costly per traversal? | Count directional crossings of a defined segment and deaths shortly afterwards. Require a completed traversal and debounce repeated movement at the line. |
| Teleporter outcomes | Which exits create instant fights, rapid deaths or escapes? | Pair entry and exit events from the correct map teleporter. Compare exit survival and kills by travel direction. Exclude warps from respawns and recording gaps. |
| Long holds and camping | Which positions support sustained holds and which are only busy? | Find continuous intervals within a small radius and show duration, damage and kills. Exclude pregame, dead time and missing input. Describe the movement pattern without inferring intent. |
| Opening strategies | How do successful teams split, and who reaches the first item? | Group opening paths by start configuration and first destination. Compare first contact, pickup and win shares with sample counts for each side. |
| Jump and crouch techniques | Where are jumps, crouch jumps and repeated movement techniques used successfully? | Use recorded controls and grounded transitions. Separate attempts from successful landings on a target ledge. Vertical movement alone is ambiguous. |
| Geometric sightlines | Which areas can see a selected position, even without a recorded kill? | Raycast from an estimated eye height against the exact map collision geometry. Distinguish potential visibility from actual aim, cover changes and combat events. |
| Player versus map | Where does one player spend more time, take different fights or die more often than the usual player? | Compare normalized distributions on the same map revision, cohort, role and mode. Exclude that player from the baseline where possible and respect profile visibility. |
| Unusual effective routes | Which uncommon rotations regularly lead to a pickup or winning fight? | Cluster continuous paths by endpoints and intermediate gates. Rank by frequency and outcome with minimum support across games and players. Validate on held-out games. |
| Repeat deaths | Which positions repeatedly punish the same player? | Group separate lives ending in the same small area, show successive opponents and weapons, and compare deaths per minute of presence. Separate spawn loops from voluntary returns. |

## Suggested order

1. Start with trades, immediate deaths after kills, height differences and death-time distance. Each can be checked directly against linked replay examples.
2. Add shared clock and score filters. Use them to revisit trades, item control, openings and wipes.
3. Add timed hit, control, inventory and shield evidence for team shooting, technique and recovery. Validate a sample against several recordings at both 30 and 120 Hz.
4. Prototype geometry and route analysis on one compact multilevel map. Check the overlays against known doors, teleporters and floor boundaries before expanding.

For each rate, expose the numerator, denominator and unresolved cases. For aggregate comparisons, report how many games contribute, reduce emphasis on tiny samples and keep comparisons on a common scale. A location common in wins may reflect an existing lead, team skill or the starting side. Treat these views as prompts for replay review.
