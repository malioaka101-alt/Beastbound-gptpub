# #189 — implementation log (P0, started 21 November 2026)

User explicitly approved D15 candidate defaults and roadmap on 21 November 2026, with existing campaigns unchanged until separately approved migration. Issue #189 updated to ACTIVE IMPLEMENTATION; separate branch `implementation/189-capability-rework` from design a2c556d7e77dc90053c3201f9038771d5dee157f. Main accepted base bd15e04f77ae654ceafd6c086f6b9162c20ad48b. No live save, request, result, campaign, or current actor mutation.

## P0 first implementation slice (in progress, not acceptance complete)

- rules/typed-quantity.js: exact canonical nonnegative decimal-string/BigInt, distinct kind/unit mapping (force N, impact-work mJ, distance mm, elapsed us, speed mm/s, acceleration mm/s2, mass g), maximum80 decimal digits, validation rejects whitespace, leading zeros, exponent notation, numbers, invalid kind/unit, cross-kind arithmetic, negative result and overflow. Exact addition/subtraction/comparison. No conversion from v1 spell, rank, wounds or ward steps to work. No new power granted.
- engine.js: explicit top-level mechanicsVersion is separate from existing schemaVersion. Absence means v1 without mutation; explicit integer1 accepted; all other values rejected before import integration, export integration or legacy dispatch. Shared verifyMechanicsVersion exported for rules/index.js act preflight. V2 deliberately unavailable in runtime. No raw reversion/activation, no automatic migration, no new save metadata on v1. Existing chat-turn.js request hashing/atomic receipt/save and duplicate recognition untouched.
- tests/rework-189-p0-version-quantity.test.js: exact original main kernel compared to modified kernel in isolated JavaScript execution using actual fetched source, eight synthetic seeds; 3650 assertions passed, including exact v1 creation/import/export parity, explicit v1 preservation, unsupported versions rejected without export/dispatch mutation, precise large-integer example, canonical input and finite arithmetic. Actual executed source blobs: old engine aaceb4f725c5cb758cda421d3d19a8c2f9a45271, revised engine 2e88d892aa4e90e9b57aeb4f75970fe3aeb7b84e, quantity f5f357b6fe64a95d408f52812a302da32f0a19d5, and test 7afff6ef46043a0abb271d10f6c2ec8da8f02c84.
- tests/rework-189-original-milestone-catalogue.test.js: 49 structural assertions on original actual extracted constant declarations passed (12 paths,36 milestones,9 named mastery degrees). Node regression imports actual module at full test run; no evidence of successful advancement from this check.

## Explicit user correction — added stages

User noticed not all power systems show added stages. D14 reference profile covers only primary structural markers and Meridian gate bands, NOT full progression list. Original `rules/mastery-lifepath.js:BRIDGES` contains 12×3 milestones. `SPEC` only 10 paths: beastIndividual/item listed but not yet supported by same playable mastery dispatch. Do not silently mark these complete or convert them to creature Grade/item Grade. Preserve original 36 names and positions using catalogue test. Actual bridge acquisition/performance and appropriate physical/technical contribution require new positive source-owned tests and meaningful capability, not generic additive rank stats, forced separate school trial, or repeated double-counted physiology.

| Path | Existing original middle milestones |
|---|---|
| Meridian | Gate-Weave Consolidation (III); Living Circulation Synthesis (V); Constitutional Resonance (VII) |
| Arcane | Circle-Lattice Stabilisation (III); Field-Matrix Coherence (V); Astral Circuit Synthesis (VII) |
| Soul | Spirit-Thread Tempering (II); Inner Pattern Consolidation (IV); Sanctuary Resonance Integration (V) |
| Body | Marrow-Tissue Harmonisation (II); Sense-Organ Integration (IV); Blood-Essence Consolidation (V) |
| Rift | Anchored Fold Stabilisation (III); Boundary-Space Integration (V); Realm-Pressure Harmonisation (VI) |
| Origin | Lineage Acceptance Trials (II); Trait-Pattern Consolidation (IV); Ancestral Expression Synthesis (VI) |
| Human evolution | Awakened Constitution Stabilisation; Transformed Form Integration; Ascendant Adaptation Synthesis (original after2/4/5) |
| Sync | Reciprocal Pattern Alignment (III); Paired Manifestation Refinement (VI); Shared Evolution Readiness (VIII) |
| Profession | Independent Foundations (1); Applied Judgement (3); Integrated Masterwork (4) |
| Specialist | School Technique Integration (2); Independent Method Synthesis (4); Original Discipline Architecture (5) |
| Beast individual | Lineage Expression Study (III); Adaptive Potential Study (V); Evolutionary Stability Study (VII) |
| Item | Material Stability Verification (III); Operational Endurance Verification (V); Exceptional Quality Verification (VII) |

Names alone are not evidence. P2/P6/P7 source-specific stage and bridge effects coverage must include every original major milestone, substage/bridge and mastery depth; optional genuine demonstrated equivalent actual capability, not universal time grind. Existing Master remains authority. D15 accepted scope unchanged except this explicit completeness requirement.

## Remaining P0 work

Protected turn executor version-aware receipt/replay and isolated fixture boundary; actual full source-dispatch/Node tests and inventory audit; synthetic save roundtrip old v1 actual turn receipts and invalid version/duplicate request cases; exact-head regression and no campaign path changes. No production release or activation. The first kernel and catalogue checks are real executed source checks, not complete engine CI. Do not count P0 complete yet. Next continuation finishes versioned isolated fixture and receipt/dispatch/source compatibility checks, then advances to P1 only when P0 gate satisfied. P1 immutable A/H1 group potential and actual birth source; P2 actual early owner development and physical projection. No promise asynchronous work.

## GM-first correction of over-specialised P4 additions — 23 November 2026

The user explicitly reiterated that this is and always has been a GM-first **broad mechanical world**: ordinary character choices, motivations, everyday dialogue and plausible ordinary scenes belong to the GM; the engine verifies actual mechanical outcomes when consequential. The original Master Prompt, GM Narrative and Engine Boundary and D15 P4 combat roadmap already required this. The P4 wound-to-physician-to-field-observer story-coded chain was an implementation mistake, not a newly requested game feature. **The scope correction takes precedence over resuming P4 combat implementation.**

Substantial candidate-only corrections, all unmerged:

- General original-work evidence for any method/domain and local presence: `world/person-careers.js:methodEvidence`, `world/person-presence.js:localMethodEvidence`. No name/degree/profession prestige can manufacture competence or required licences.
- GM-authored independent person intention and source-paid original position/movement across any original linked terrestrial route: `rules/independent-person-travel.js`. Two real 75min/4 NPC-Stamina legs in source integration; no NPC choice RNG, no player movement or remote knowledge; actual attendance and original history replay. `world/emergent-people.js` uses it for location, absence and original-source verification, leaving patient-specific historical routes only for actors with archived receipts.
- Shared original physical medicine and patient care: `rules/medical-light-balm.js` original Light-wound and material transaction used by both original human care and companion care; original `rules/combat.js` universal serious/critical `completedClinicalDowngrade`, motor rehabilitation and functional followup, invoked by previous clinical owners with their own original time/payment/species source checks.
- `rules/tactical-companion-specialist.js` no longer draws an arbitrary seeded clinical willingness or qualifies a responder by clinician-title regex; requires source-earned medical practice, original actual attendance and GM-witnessed voluntary agreement. Original companion course reuses the earned proof.
- `world/wild-lives.js` ordinary `offerFood` now handles actually present injured wild animals under their source-owned condition, instead of a second public wounded-food operation.
- `rules/index.js` retired **eleven** scenario-specific wild-patient report/help/travel/clinic/field-observer reader/writer commands, plus the redundant wounded-food command. Old source modules and receipts are preserved as historical compatibility only. Candidate v2 ordinary `social.speakLocalPerson` is GM dialogue, not the existing v1 canned reply RNG; v1 itself is preserved.
- `scripts/run-regression-smoke.js` and focused Actions reference `tests/rework-189-gm-first-generalisation.test.js`. Latest exact **runtime source/test commit** `2f598589541672837bc1768b1a4a65e9a4022f3c`: Node22 run [45125737284](https://github.com/malioaka101-alt/Beastbound-gptpub/actions/runs/45125737284) actually passed **31/31 focused tests**, including real original clinical parity runs. This is not the complete source/three-system/six-shard/five-autonomous acceptance.

**Not finished:** See `docs/REWORK_189_GM_FIRST_REMEDIATION_AUDIT.md` for the precise remaining action-owner categories and architectural blockers. The original specialist clinical course, rehabilitation, transport and location contracts still need wider generalisation review; other older and candidate social/profession systems need an engine-wide pass. Do not falsely declare all systems generalised or resume P4 combat until the remaining work has actually passed an appropriate source-based audit. No live v1, campaign, request, result or schema change; draft PR #190 stays unmerged and v2 not playable.

## GM-first physical movement and agency generalisation — 23 November 2026

Continued the user's explicit correction of programmed P4 mini-stories into reusable original physical owners. **Actual code** (candidate-only, unmerged):

- `rules/physical-journey-custody.js` is a general original bodily-and-route custody primitive: exact typed distance/speed/elapsed time, signed `world/lived-places.js` completed route and source, original `Combat` patient/escort condition and Stamina, plus rollback-safe atomic trial commit; never invents a person, route, vehicle, medical scope, consent or cure.
- `rules/tactical-partner-retrieval.js`, `rules/tactical-companion-journey.js`, `rules/tactical-companion-evacuation.js`, and `rules/tactical-severe-transport.js` now reuse that one primitive. Historical route records, time costs, separate ambulatory versus carried patient mechanics, original partner bodily status and existing player/animal Stamina expense are retained.
- `rules/tactical-partner-support.js:physicalMovementReadiness` is the one passive read of original individual beast/welfare readiness for walking. Neither the returning nor onward walking route now contradicts an actually witnessed independent animal choice with an extra destination-keyed random refusal. The GM must still honestly establish the animal's individual behaviour; no consent is automatically created by readiness.
- `tests/rework-189-gm-first-movement-custody.test.js` adds original actual `LivedPlaces.travel` route integrity, forged source checks, exact physical modes, patient-as-own-carrier denial, post-journey rollback and source-shaped controlled original animal feasibility. Test fixtures do not claim earned bonds or player-world progression.

Last exact **executable code + workflow** verified head `440355b8549b6157ca529040a11639829993886c`, [Node22 focused Action #45135922144](https://github.com/malioaka101-alt/Beastbound-gptpub/actions/runs/45135922144): **37/37 passed, fail 0**, and original terrestrial-travel and voluntary-beast existing checks were invoked successfully. This is not the full six-shard exact-head regression or long autonomous acceptance. Later documentation-only heads do not alter this tested code.

**Still unresolved before P4 original combat roadmap can restart:** original clinician professional practice versus actual patient-specific species treatment competence/licence, non-general historical fixed clinic chain and staff-handoffs, other older/added social and professional story-specific gating and broad full source consistency. In particular, noncontact field practice or an ordinary medical method is NOT automatically invasive veterinary authorization. The exact priority inventory is `docs/REWORK_189_GM_FIRST_REMEDIATION_AUDIT.md`. Keep candidate draft nonplayable, preserve original records, no v1/live save mutation or merge.
