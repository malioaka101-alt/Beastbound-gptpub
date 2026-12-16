# #189 — Dossier 11: executable combat calibration v0 and implementation decision points

**Candidate design and isolated executable prototype only.** Continues D10 93ad914c53c1b2a5807fe37e1bffdb6ec81202c2, accepted main bd15e04f77ae654ceafd6c086f6b9162c20ad48b. Issue #189 explicitly still design phase; no replacement numerical law approved for live use. User-directed general inherent physical ascension alongside distinct disciplines, literal planetary apex, multiple combat outcomes and retained source-owned wounds are controlling. This pass produces actual executable code in docs/prototypes, NOT a second game engine. No live actor, save, request, result, game RNG or production owner modified. Preserve all accepted foundation tests and four deferred advanced assessments.

## 1. Exact artifact and source anchor

[rework-189-combat-calibration-v0.js](prototypes/rework-189-combat-calibration-v0.js), committed 39cb3e9386210cf85e314416a51e893ad0dce4a1. The complete runPrototype function was executed directly in the isolated JavaScript tool runtime before committing the identical function source, with Node console output wrapper. Run from repository root:

```sh
node docs/prototypes/rework-189-combat-calibration-v0.js
```

No dependencies or original engine imports. No actual gameplay dice: test fixtures explicitly provide roll values. No claim of running repository CI or integrated Node engine. The execution does exercise stateful encounter events instead of only scalar arithmetic. Exact BigInt units remain exact in memory and are explicitly serialized as strings in reports. Future production persistence must have validated canonical decimal-string encoding, bounded nonnegative quantities, typed units, stable source snapshots, no Number round-trip.

Reopened issue #189, rules/combat.js severity law, rules/player-combat-action.js approved mundane profile, rules/meridian-qi-strike.js:attackProfile, rules/arcane-spark.js:attackProfile, rules/arcane-ward.js:profile/applyCast, rules/build.js physical stats. D09 and D10 source decisions apply. Current original Qi Strike verifies Gate, teacher or independent source, actual learned specific technique, current Qi and modifier; Spark checks original First Circle curriculum, genuine learned record/geometry, Mana and casting DC; Ward checks exact original casting budget, genuine source, steps and M0, failure costs and backlash; mundane source owner verifies actual equipped item. These are indispensable, not interchangeable generic effects. No source evidence currently grants arbitrary output, movement, action latency or planetary skill to any actual actor.

## 2. Numerical model: independent dimensions rather than a universal power tier

D10's general intrinsic development is mandatory as part of real stage formation, subject to actual healthy physiology, structure and ability quality. The target body remains physically formidable with zero expendable Qi/Mana/Soul. No separate Body cycle requirement for normal ascension. Three layers: actual mature embodied abilities, separately paid active reinforcement, separately learned technique. Use actual source anatomy and canonical effect profiles, not global damage scaling or a new rank ladder.

Calibration inputs should be typed and dimensioned: structural force capacity (force-like units), actual supported impulse/movement and trajectory (not force alone), burst work / effect output (per relevant channel), safe sustained load, speed, acceleration and travel, perception and decision/response latency, material/body/local resilience per channel, heat/metabolic cost, reserve and actual transfer throughput. For physical work examples use consistent fantasy-compatible joule-like integers, not a universal exchange rate from 1 Mana to joules, nor empirical real-world biomechanics. Spiritual/spatial effects have their own physically meaningful interaction types, not automatically convertible to work. Source typed comparison only. D04 aptitude changes development and actual mastered efficiency, not automatic combat output or free stage; D08 physical anomalies change actual structure where expressed, not labels.

### A. Arcane reference fixture (illustrative, not production table)

The isolated harness uses distinct numeric columns for hypothetical healthy unreinforced Arcane bodies, within previous D10 strength bands. Baseline force 400 N fixture, baseline speed 8m/s, response 200ms, impact tolerance reference 1000 units. No universal baseline across ages or creatures. These are selected independent fantasy values to stress event and typed arithmetic, not a prediction that a human can travel this fast in air, durable against all threats, or an automatically granted unarmed attack output. Need actual acceleration, environmental reaction, biomechanical and supernatural support for every usable action. "Tolerance" is toy localized impact reference, not established body damage threshold.

| Actual Circle slot | Force multiple of reference | Configured travel speed m/s | Response delay ms | Local impact tolerance units |
|---:|---:|---:|---:|---:|
| 0 | 1 | 8 | 200 | 1,000 |
| I |2|10|170|2,000|
| II |3|13|140|4,000|
| III |8|20|105|12,000|
| IV |25|35|75|50,000|
| V |100|80|45|300,000|
| VI |500|250|20|2,000,000|
| VII |5,000|1,500|6|50,000,000|
| VIII |100,000|15,000|1|10,000,000,000|
| IX |10,000,000|100,000|0.1|10,000,000,000,000|

For reference VIII body modeled force 40,000,000 N. Dedicated Body specialist fixture 400,000,000 N, tenfold only on that channel; not a universal equal-stage rule or complete Body profile. Ordinary actor 400 N, large beast example 40,000 N. The harness uses no actual acceleration or environmental propagation model and does not use configured travel speed to derive legal move distance. These gaps are explicit blockers. Coherent travel in air, on ground, with traction and pressure, special energy-supported movement and controlled collateral must be solved before using extreme speed. Do not force peak to move at maximum speed in normal life. At peak a practitioner can choose a restrained handshake or small precisely controlled release when genuinely supported.

### B. Discipline-specific calibration matrix — next owner work, not final values

Preserve distinct stages, not normalize ordinal into one formula. Every real structural milestone supplies broad intrinsic growth, with stronger emphasis and distinct native abilities:
- Meridian: Foundation starts tissue/respiratory adaptation; Awakening circulatory load; Gate qualities and counted opened regions drive physical improvement in-stage, Sea/ Web increase reserve and distributed support; Intent, tissue integration, Domain and Transcendent constitution improve actual control, tolerance and safe delivery. Need force/pressure/support projection authored from actual Gates, quality and physiology. No 108-gate bonus stacked on all stages if already represented.
- Arcane: core ignition and each valid Circle produce intrinsic load adaptation and bodily enhancement; actual stage quality, control and living lattice refine it. Keep prototype as reference, not table applied automatically to unverified circle counters. Specific elemental architecture and cast magnitude remain separately learned and funded. A near-peak mage is physically dangerous even without spell reserve; Body specialization at comparable development usually stronger.
- Soul: each real phase supports vital/body-soul and neural/sensory development; Soul depth, resilience and actual self-pattern determine coherent function. Establish independent physical growth curve meaningful at high phase, spiritual specificity separate. No generic mental coercion immunity or automatic knowledge.
- Body: actual I–VII cycles can develop in different orders per D05–06, so derive capability per actual muscles/tendon, bone/marrow, organ, nerve/sense, blood and adaptive tissue, integrated VII. Broader uplift and strong force/local material resilience; no plain sum of increasing stage indices. Apex body-derived planetary technique plausible only actual supernatural body-based support, real trained transmission and enough supply; special active martial methods distinct from everyday motion. Intrinsic near-peak force need not equal peak technique energy.
- Rift: actual developmental conditioning to spatial stress / accelerated response / bearing and bodily stability from milestones; distinguish traversed space from ordinary speed, no universal FTL. Detailed intrinsic curve and specific bounded route, displacement and boundary effects.
- Origin: actual expressed/adapted/evolved native organs and integration change systemic physiology; mapping (steps1–2) not automatic physical development; D07 multi-axis compatibility and D08 interference/resources. Human forms recognize actual integration and only new real physiology, no double multiply existing body. Neither clan membership nor latent potential = strength.
- Native beast: actual species body plan/age, grade separate from knowledge, native level/development and real evolution; species-local size/structure and ability. No universal level-to-planet rule. Distinct life mechanisms and potentially genuine native apex without human. Sync only genuine lasting physiology feeds intrinsic profile; pair-specific active contributions remain separate, no reward for unwilling cooperation.

Need output calibration examples at each owner's early/mid/late structural anchor (including partial progress and impaired condition), safe active reinforcement and actual technique. Do not infer missing exact physiological law by matching stage numbers or scientific terms. Review all proposed reference values and scene consequences before approved implementation. Main existing v1 rules retain current caps/strength/magnitude until versioned migration.

### C. Large-scale representation

The prototype transmits 224 * 10^30 compatible impact units through a ward of 3 * 10^31 units: residue 194 * 10^30 units, exact. This is arithmetic at an Earth-sized planet binding-energy order of magnitude, NOT a spell, physical attack, planetary propagation or proof of planetary destruction. For that required eventual ability, create actual body/technique, reserve/throughput, supported range/scale and target structure/coupling, resistance, local/global effects and aftermath. Planet surface devastation != dispersal, world-network manipulation != automatically world destruction. No implicit energy equivalence from soul/spatial effects, no automatically infinite defense. Ordinary combat 1–10^6-scale units and apex 10^32-scale quantities can coexist in one typed integer representation; typed numeric arithmetic does not establish any particular person's ability. BigInt compare, subtraction and exact serialization avoid floating loss; memory/time bounds and type constraints mandatory. Never turn the exponent into a universal stage or display a planetary capacity for an ordinary person.

## 3. Executed encounter suite — 24 scenarios / 10,242 assertions

23 named encounter/unit scenarios plus a monotonicity and conservation sweep. 10,201 ward pairs, one conservation assertion per pair plus 9 independent Arcane fixture monotonicity assertions (=10,210); 32 assertions across first 23 scenarios. These are disposable synthetic cases, no production actor state or random rolls, no acceptance claim.

| Scenario | Observed prototype result |
|---|---|
| Clean ring-out | A wins; B support-point 460→520cm, no wounds, 1 fixture contact roll |
| Wall stops ring-out | B stops at490cm, no winner; collision flag requires actual injury adapter |
| Simultaneous ring-out | Draw under explicit two-actor trial rule |
| First touch | Legal fixture touch ends without injury |
| Two-point win | First contact does not end; second yields 2 points, 2 checks |
| Pin maintained | Held 3s after 1s acquisition; win at4s |
| Pin released before deadline | Release at3.5s; no pin win |
| Disarm | Blade control removed; win without wounds |
| Honoured surrender | A wins; B alive |
| Rejected surrender in lethal conflict | Combat remains open, later scripted catastrophic transmitted hit kills |
| Escape | Actual fixture movement crosses exit threshold |
| Rescue | Subject reaches exit; own ally retains prior Serious wound |
| Ward overflow | 3,000 absorbed,5,000 transmitted, toy Critical injury |
| Mage VIII with zero Mana | Early Spark attempt rejected with no dice or cost; mundane fixture attack produces catastrophic injury to ordinary target |
| Ordinary hits mage VIII | Even fixture natural20 and contact cause no wound, toy Strain only (negligible effect calibration still needed) |
| Body force advantage | Stronger fixture pushes mage out in allowed ring action |
| Massive beast | Ordinary force insufficient; no displacement despite roll20 |
| Too-fast incoming strike | 250ms arrival <200ms+120ms response; cannot guard; toy Light injury |
| Timely response | 400ms arrival allows guard; once only;1 Stamina cost |
| Out of range | No success roll, no wound |
| Pair contributions | Two separate actors, own costs and time,2 checks, real fixture ward residue |
| Planet-scale arithmetic | Exact residue194*10^30; no world simulated |
| Incompatible ward | Different channel remains unchanged; no absorption |
| Arithmetic sweep | 10,210 assertions of conservation and increasing reference capability |

## 4. Known prototype limitations — fail closed for production

This is disposable executable design, not an alternative game engine, not source of new mechanics. Its limitations are evidence guiding implementation:
- Fixture input directly supplies roll, target, output ceiling, effects, displacement, leverage, intervals and knowledge; real owner must derive all from verified character and technique. No production API may accept these caller-selected values. No actual attack material, force-to-impulse, acceleration, friction, center-of-mass, contact footprint, weapon transfer or impact conversion law yet. Movement uses fixture coordinates rather than validated speed/path. Ring bounds use a one-dimensional support point; simultaneous nonharm events only; no real 2D shape, swept collision, airborne boundary conditions. Pin release case manually steps the first event to place a later action; does not yet prove a proper advance-to-decision scheduler.
- Event time is exact microseconds; grouping same-time events with guard/release priority is a specific toy rule, not universal physical order. Sequential harmful events in a same-time batch can interrupt later ones due to mutation; need atomic simultaneous effect rules and dependent event ordering, finite action opportunities, dynamic movement, true recovery/costs. advance() drains queued events until end rather than return at first meaningful player choice. Ward absorption only toy homogeneous impact type, no real Ward steps conversion; guard blocks an entire attack as a fixture and currently persists until hit, no valid physical capacity/expiry. No instantaneous universal block in final law. Failed push still runs contact check although physical force threshold can make displacement impossible; assess only relevant contact uncertainty or deterministic infeasibility as actual intent dictates. Contact uses skill+supplied d20 vs defense; no production RNG, no source-observation adjudication. Actor AI and independent decisions not implemented. Pair fixture has no actual bond/consent/technique proof.
- Toy harm maps impact to localized threshold multiples (<T strain, T light, 2T serious,4T critical,8T mortal,32T catastrophic), does not call actual source wound resolver, and lacks location, lasting conditions, bleed, real Critical save, dying timer and care. It currently labels all positive <T strain, even negligible effect; need explicit no-effect/tissue threshold, actual exhausted effort separate from receiving tiny harmless force. No extra wound owner or change to old categories. Cannot use these toy thresholds in gameplay.
- No arena protection/official authority, penalties for illegal acts, true simultaneous harmful events, deadline judgment, broad capture/custody, actual retreat/pursuit AI, world tick/aftermath, or source-replayed victory/rank. Surrender and fixture death treated as explicit rules only, not genuine NPC intent or gameplay. No real damage to world, no persistence/replay integration or test coverage of actual v1 source. All 328 required old tests and 4 advanced transfers remain outstanding for #189 changes, no claim rerun here.

## 5. Concrete design choices to settle before production

Consolidate decisions with user before changing rules:
1. D04 grouped potential and actual correction/efficiency candidate values; D08 H1 inheritance and rarity; D07 source-specific integration and natural forms; distinct owner stage laws, multiple paths, unconditional inherent physical growth and literal world-buster apex. All unratified numeric examples adjustable. No further general planning loops; focus on unresolved actual formulas and testable source seams.
2. Typed canonical effect units; ordinary vs apex numeric bounds, precision, force/displacement and timing; define actual stage-owner intrinsic envelope representation, quality and no double counting. Establish source-authorized action profiles for at least mundane weapon, unarmed, First-Gate Qi Strike, Spark, Ward, shove/grapple/move, native beast action, with original v1 values retained for v1. V2 branch introduces versioned projection + actual timing/geometry/feedback, not generic daily bonus. Need real per-owner output profiles for high stages incl positive actual apex ability later. First implementation should prove basic fights before expanding high-grade catalogue.
3. Wounds retained via original owner: actual transmission adapter derives severity and functional injuries, no-effect threshold and resource distinction; old injury/health/recovery receipts remain exact. Convert compatible ward meaning explicitly instead of interpreting original ward steps as raw work. Define material resistance and movement/collision.
4. D09 actual objective rules with precommitted formal terms or independent wild goals, adjudication priority and true scene state. Use deterministic physical event and independent RNG/choice where actually uncertain. End condition independent of wounds. Explicit underpowered impossibility, natural20 not forced effect. Preserve no additional roll for same source action.
5. Source versioning and migration including ongoing v1 battles/time/HP; character innate scores immutable; new physical requirements do not rewrite earned stages or heal; old receipts source verifiers retain v1. No campaign state mutation during prototype or tests. Approved design, real engine tests and user acceptance required before merge.

## 6. Next concrete development pass

Next **D12 — close the remaining numerical and source-owner gaps** using executable prototype revision, not simply another visual dossier: derive action travel from actual speed/acceleration/time and geometry, force/impulse and directional leverage within actual footing/weight, explicit harm/no-effect and typed shielding, actual event advance-to-decision with simultaneous harm and reaction availability/expiry, real independent objectives, cost and clock handling, time-limited/illegal/escape/stop predicates. Reopen active bridge and original owner call path; choose precise adapter boundaries and per-discipline low/mid/high intrinsic growth alternatives. Where no source exists, flag candidate and test as fixture, never manufacture owner success. Ratify bounded production changes then implement stage by stage, protect existing baseline CI and advanced tests. No unapproved replacement of deployed rules. 
