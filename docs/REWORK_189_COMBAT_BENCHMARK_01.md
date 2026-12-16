# Combat benchmark 01 — pre-rework contact baseline

Date: 26 November 2026. Source revision: d502190fe3430879035686221767e6a86003a0ef (draft PR #190). Latest staged constitutional package at the source revision: XVI Resonant Kin Archive; production catalogue remains VIII. No campaign state used. Reproduction: `node scripts/benchmark-combat-contact.js` (script committed 105eff55; native Node invocation not yet executed here).

## Scope and fixtures

Actual retrieved engine v0.3.0 clock, original Core seeded dice/checks, typed quantities, tactical-impact tissue law, canonical Combat.makeCombatant/penalty/harm, and tactical-contact-events.resolve executed together in V8 CommonJS harness; unneeded dependencies throw if invoked. JSON clone compatibility adapter. No full encounter, native Node integration, independent enemy choice, movement, learned power, persistence, world ticks or campaign certification. Test harness commits both stationary contacts each exchange, pays one Stamina each, counts four-second intervals; no automatic victory for exhaustion. Nonlethal canonical harm. Synthetic equal Defence 12, attack +4 before wound penalties, Vigor +1, Will +1, Stamina 8, boxes [3 Light,2 Serious,1 Critical]. Calibrated local Light threshold 1000 mJ; 20 mm loaded stroke, 500 permille transfer, baseline 100 N (1000 mJ transferred, severity 2), weaker 50 N (500 mJ, severity 1). First and second contacts at 1 and 2 seconds respectively; same-time contacts at 1 second. Earlier timing variant includes explicit same-region functional interruption threshold of 1000 mJ. This is a deliberately supported repeated local interface, not blanket interruption on every early strike.

250 deterministic seeds per scenario: seed[i] = ((i+1)*2654435761) >>> 0. 1250 distinct simulated bouts; sample traces reproducible from first seed, not extra independent trials. Stop on either status not ok, either Stamina 0 or eight exchanges.

## Actual results

| Scenario | Mean exchanges | Player landed contacts | Opponent landed contacts | Interrupted contacts | Player disabled | Opponent disabled | Both disabled | Player exhausted only | Opponent exhausted only | Both exhausted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Equal simultaneous | 7.548 | 1177 | 1122 | 0 | 54 | 69 | 6 | 0 | 0 | 121 |
| Weaker player | 5.060 | 816 | 800 | 0 | 7 | 0 | 0 | 0 | 243 | 0 |
| Player first, full contact | 7.692 | 1229 | 434 | 1229 | 3 | 93 | 0 | 0 | 0 | 154 |
| Player first, weaker contact | 5.060 | 816 | 800 | 0 | 7 | 0 | 0 | 0 | 243 | 0 |
| Opponent first, full contact | 7.692 | 434 | 1229 | 1229 | 93 | 3 | 0 | 0 | 0 | 154 |

Each row 250. All endpoint categories mutually exclusive. Exhaustion means inability to continue the fixture's committed strike, not automatic victory, incapacity, death or full battle outcome. Disabling includes original nonlethal knockouts and any non-ok endpoint. Stamina cost retains previously committed expense on interrupted contacts.

## Baseline trace

Seed 2654435761, equal simultaneous, DC12. Table is current engine output; wounds L/S/C cumulative. Natural-1 adjustment included in round 6 total. Critical Vigor save succeeds at round 7; player remains status ok.

| Exchange | elapsed seconds | Player d20 / total | Opponent d20 / total | Player injury | Opponent injury | Player L/S/C | Opponent L/S/C | Stamina each |
|---|---:|---|---|---|---|---|---|---:|
|1|4|7 / 11|16 / 20|Light|none|1/0/0|0/0/0|7|
|2|8|18 / 22|12 / 16|Light|Light|2/0/0|1/0/0|6|
|3|12|19 / 23|13 / 17|Light|Light|3/0/0|2/0/0|5|
|4|16|6 / 9|4 / 8|none|none|3/0/0|2/0/0|4|
|5|20|9 / 12|16 / 20|Serious|Light|3/1/0|3/0/0|3|
|6|24|1 / -2|19 / 22|Serious|none|3/2/0|3/0/0|2|
|7|28|15 / 16|13 / 16|Critical|Serious|3/2/1|3/1/0|1|
|8|32|18 / 17|2 / 4|none|Serious|3/2/1|3/2/0|0|

Same seed, player-first full contact: six interruptions, six player hits and one opponent hit; round 8 opponent knocked out at 3/2/1 and player has 1/0/0; both 0 Stamina. Not a new player campaign action.

## Benchmark findings for deferred combat/endurance rework

- At current calibrated local threshold T, work below 0.1T no effect, 0.1T to below T Strain, T to below 2T Light, 2T to below 4T Serious, 4T to below 8T Critical (higher field response requires source), 8T to below 32T severity 5 with fatal-risk evidence. At 32T current resolver refuses uncalibrated fatal-risk tissue response. Do not label this physical calibration a universal biological law or a confirmed death mechanic.
- Critical saves, wound escalation and accumulating penalties already work in executed canonical owner. Simultaneous contacts retain both committed checks. Earlier calibrated disabling contact suppresses the later roll, not its committed cost. Earlier weaker contact does not automatically interrupt. Equal timing is not a turn-order advantage.
- Major imbalance in endurance/condition: weaker 500 mJ Strain consumes one target Stamina while stronger 1000 mJ Light ordinarily consumes no additional Stamina. 243/250 weak-contact bouts end opponent-only exhausted even while the weaker practitioner takes wounds. Not equivalent to winning. Reconcile actual endurance expenditure, injury-induced performance/fatigue, unconsciousness/HP and recovery using existing agreed canonical condition owner; do not merely give every injury an arbitrary extra stamina charge.
- Repeated identical same-region disabling contact creates pronounced first-contact dominance (93 vs 3 disables); distinguish truly required tissue, commitment, execution, multiple feasible responses and changed injured function. This test assumes that support throughout rather than proving natural sustained opportunity.
- Both often exhausted in ~30 s with eight Stamina, one per action; candidate action expense/legacy calendar/rest and general endurance remain provisional. Need actual physical exertion, load, individual capability and duration rather than a fixed round quota. Actual recovery, fleeing, range, AI, guard, and full battle closure require separate benchmarks.
- Preserve baseline for later matched fixture comparison. Do not treat synthetic results as ranking every power system. Subsequent benchmark suite should exercise independent real actor decisions, heterogeneous grades/size, genuine learned techniques with finite resources, perception/cue timing, motion/terrain/cover, paired consent and independent initiative, long encounters, wound/HP/thermal consequences, save/reload and full native exact-head acceptance.

No campaign migration, no change to production registry, no balance adjustment in this benchmark pass.
