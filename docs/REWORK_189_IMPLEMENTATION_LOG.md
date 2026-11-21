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
