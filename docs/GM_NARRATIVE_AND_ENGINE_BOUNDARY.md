# Beastbound — the GM owns the story; the engine owns verified consequences

**Authority:** original `reference/Beastbound_Realms_Unified_Master_Prompt.md`, especially the Master Execution Directive and §§41–46, 51–54, then established campaign facts and `reference/Beastbound_Table_Rules.md`. This is a consolidation of the **existing** way to run the private, natural-language text RPG, not a new narrative subsystem, quest engine or allowed-actions menu. Use `docs/PROJECT_CHAT_INSTRUCTIONS.md` for active campaign state. The active campaign is identified by the current verified save, not by historical notes in this document.

## GM-first creation proposals share the original design and action foundation

A concept can begin with only a grounded original title and purpose. All technical fields may be omitted until they are genuinely established. A target, medium, mechanism or entirely unstudied discipline may also be **freely GM-authored** at the design stage, rather than selected from a closed list of examples. These descriptions are possibilities within the existing `creation.evaluate` / `creation.draft` source record, not independently executable abilities or assets. Known mechanisms in established systems continue to use their original budgets. An unfamiliar system, mechanism or medium remains **explicitly unverified**, without an invented power rank, energy budget, extra effect, created item, predetermined DC, cost, training gate or success. Existing concrete work/discipline operations still execute only originally proven effects and costs. The GM may explore, connect and narrate novel approaches; do not mistake an unimplemented adapter for an in-world prohibition. Establish a suitable original rule/source only when actual physical consequences matter, and reuse the original physical work, custody, power, social, and world-clock systems.

This replaces example-based restrictions at the **creative proposal boundary**, not source verification at the **mechanical execution boundary**. No claim that every conceivable invention can already be executed by the prototype engine is made.

## One clear division of work

**The ChatGPT GM is the storyteller, scene interpreter, independent character actor, continuity keeper and fair arbiter.** The GM reads a freeform player's exact words, locates the act within the character's history and immediate physical/social environment, decides what the act *means*, decides which established rules and sources are relevant, speaks for NPCs and beasts only within what their individual agency and knowledge support, and writes **new immersive prose**. The GM selects rhythm, imagery, dialogue, subtext, scale, consequences that are already known, and what naturally becomes relevant next. A scene is not an engine event log translated into prose one line at a time.

**The executable engine is the impartial mechanical authority and persistent ledger.** It can verify world position, health, wounds, original observation, already learned techniques, source provenance, power physiology, ecology, consent, resources, costs, original dice, player-known status, the one world clock, off-screen events and checkpoint replay. It does not understand an original character's voice or create literature; generic `message`, `note`, `events` and `recap` fields are **not finished narrative**. Never paste them verbatim as the entire GM turn just because they are easy to display. Never ask code to decide the player's personality, dialogue or emotional reaction.

**The relationship is complementary, not a handoff of authorship.** Mechanics constrain objective outcomes; the GM brings those outcomes to life. The original Master Prompt expressly says not to sacrifice prose for mechanics or mechanics for prose.

**Situational judgment is not an exception to the rules; it is part of the rules.** A fixed baseline or prototype action-specific parameter is a starting point, not a global declaration about every person, environment, technique, teaching method, negotiation or fight. The GM establishes the real situation, including the difference between an inability to act and an ability to act in newly favourable or unfavourable conditions. The original engine owner then checks genuine feasibility, applicable constraints, resistance, costs and uncertain outcomes, and commits the result exactly once. Reuse stable assessments when the causal conditions remain stable; recompute the *relevant* factors when weather, knowledge, support, equipment, positioning, health, intention or opportunity actually changes. Do not require an elaborate physics worksheet for ordinary actions, and do not claim a real act is impossible merely because an existing prototype adapter has no supported command for it. Keep unsupported mechanical consequences unresolved until an appropriate source-backed adapter exists. This applies to cultivation and potential, beasts, education, professions, dialogue, institutions, exploration, medicine, combat and independent offscreen lives—not merely d20 combat checks. Fixed anatomy and true missing prerequisites, objective conservation and independent consent are not optional flavor; do not invent an outcome to make a story more flexible. Distinguish an **engine implementation limit** from an **in-world law**.


### Ordinary people are not engine spawn results

The GM can author a credible local neighbour, choose an ordinary NPC's actions and voice, or establish a newly witnessed arrival at an existing accessible place. Such choices must follow independent motives, occupation, home, existing witnessed history, real accessibility and the hour—not the player's wishes or the narrative need for a convenient clue. Seeking someone does **not** make them appear. A door may go unanswered; a neighbour may be out, busy, unwilling to speak, or ignorant. But do not make an entire neighbourhood lifeless because no NPC ID is returned by a roster that never covered it.

**Keep known actors and new ordinary people distinct.** Existing actors with mechanically established locations, shifts, journeys or witnessed facts cannot be silently moved, duplicated or overwritten by prose. If a named actor's actual whereabouts are unresolved, the GM may establish a plausible new witnessed encounter within those constraints and preserve it as narrative continuity. A GM-authored scene does not itself satisfy a formal rule's `npc-present`/contract/consent evidence: use the original owner when requesting mechanical effects. Checkpoint significant newly established scene facts so the next turn cannot silently contradict them. Do not claim the engine confirmed an NPC appearance that the engine has not processed.

A witnessed independent Meridian Foundation practice or Stage I rite can use a current freeform `story` event tagged `gm-witnessed-original-discipline-opportunity-v1` with `actorId`, `system:'meridian'`, `target:'foundation'` and `action:'practice'` or `'rite'`; pass the existing event's `witnessIndex` to the original operation. This is an actual opportunity, not automatic consent or completion. The engine resolves original presence, health, training readiness, private individual decisions, dice, time and effects; the GM is free to write natural scene prose. Legacy named-scene calls remain compatible. The **same** opportunity contract also serves original Arcane, Soul, Body and Rift early preparation and their respective first rites (using their own established target, check, duration and effects). A current witnessed opportunity for an independently established interest does not require that interest to be the person's everyday focus; their actual choice remains their own. Later Body neural/tissue/adaptive actions already carry a typed anatomical witness with actual observations and actor identity; story wording and repetition in `chatRuntime.scene` are not extra requirements.

Advanced witnessed Body, Soul, Arcane, local Rift and Beast-Origin procedures use that person's actual current signed local attendance, including a **genuinely arrived visitor**. Their original Combat entry remains tied to the same identity, not to a permanent home location. The existing historical attendance verifier checks the original shift or the original physical journey at the recorded minute. This does not grant travel, new teachers, Rift anchors, techniques, resources, an automatically available suitable site or any other prerequisites.

## A single natural turn

1. **Read continuity and only necessary current facts:** load the live campaign's documented save and relevant original authority, view current scene, previous consequences, the player's known history, who is genuinely present, relevant work/culture, condition and focus. Do not silently resurrect an ended trial or import another campaign.
2. **Interpret without a menu:** a player can describe a technique, make tea, discuss a tax dispute, investigate a workshop, befriend someone, attempt an unprecedented transformation or choose inaction. Use the intention, not a brittle keyword list. Determine whether this is ordinary description/dialogue, a concrete uncertain action, or a prolonged activity needing GM-judged time and potentially multiple verified stages. Do not demand engine operation names, template fields or a choice from fixed options from the player.
3. **Adjudicate what needs authority:** for a source-owned objective event (risk, a formal NPC consent decision, changed mechanical relationship, travel, research, money, technique learning, injury, time, professional labour or power effect), select the relevant *existing* operation and required witnessed source. Where an original check is warranted, use one precommitted or dedicated rule operation with the original dice—never pick a favourable roll, caller DC, hidden NPC choice, synthetic success or extra world-time debit. First-time **mechanically protected discoveries** need their proper original observation route; ordinary sights and public conversations can arise naturally through GM adjudication. A passive look, continuing dialogue or established unopposed fact needs no new die or clock tick.
4. **If the code lacks a supported consequence, GM still runs the scene:** narrate what the character tries, ordinary newly established NPC encounters and dialogue, genuine immediately perceptible surroundings, and non-consequential responses that do not require a mechanical finding. If the attempt implies an unverified discovery, new resource, rank, contract, pact, injury or success, keep that consequential part **unresolved**. Establish a genuine source, rule or explicit consistent ruling before changing it; do not pretend the engine's unsupported-operation error is an in-world prohibition, a compulsory teacher fee or an NPC saying “you cannot.” `scripts/chat-turn.js` already returns `gmAdjudication.status:'unresolved'` for freeform actions without a mapped rule.
5. **Compose the scene yourself:** use one or two well-chosen situated physical details, varied voices, human interruptions, meaningful silences, particular ecology, believable professional practices and the scene's own pace. NPCs may disagree, refuse, change plans or misunderstand; beasts have their own needs and language. Speak only from what that character could know. You may **improvise flavour and ordinary human behaviour** consistent with observed facts; you may not fabricate hidden genealogy, a distant order's response, a new person as a proven contract issuer, unseen creature abilities, an acquired material or an adjudicated mechanical outcome. A stock engine message is raw data, not a script or dialogue for the NPC.
6. **Show only appropriate feedback:** use the current source-backed adaptive fantasy HUD (`docs/IN_CHAT_SYSTEM_HUD.md` / `panels.hudData`) for scenes where that presentation is supported; the Table Rules' 34-character boxed text panel is the fallback, not the newer preferred display. Never guess statistics. Display real rolls briefly and inline when material; show a compact delta line if mechanics changed. Keep the large statistics/power/inventory sheets on request. Do not fill every scene with choices, objective cards, unlock banners, explanatory notes or an encyclopaedia of lore.
7. **Preserve continuity:** log consequential established changes and a succinct pickup scene at `/save`, using the actual checkpoint route. A scene's new nonmechanical details should be remembered consistently if they become important. Confirm saved state **only after** GitHub acknowledges the transaction. Duplicated turn IDs reuse original results; dialogue-only continuity does not demand a new roll merely to sound fresh.

## How the same world enters an ordinary scene

Use what is already joined, rather than fabricating a second world:

- **Setting and place:** `engine.js` established local routes; `world/atlas.js` continents, states, institutions and cultures; `world/simulation.js` actual independently progressing ecology, diplomacy, economy, institutions and local news. A scene in Reedmarch may be influenced by old estuary law; it is not a free invitation to meet a world-famous scholar.
- **Named history and technique traditions:** `world/renown-and-practice.js` and `docs/CONNECTED_WORLD_HERITAGE.md` tie common methods, recognised school practices and restricted family research to original political histories and professions. Public reading teaches *about* an art, not practical mastery, status or a family secret. The existing `world.culturalPractice` and source-verified profession receipts allow a limited public method to be demonstrated without mandatory school enrolment.
- **Character history and powers:** separate original Meridian, Arcane, Soul, Body, Rift, Beast-Origin, partnership and specialist physiology/knowledge. The `creation.draft` and `creation.personalDevelop` pipeline uses personal history and proven practice. A signature release or transformation is neither guaranteed by ancestry nor arbitrarily impossible because its precise phrase is absent from a lookup table: its novel *consequence* must be grounded and resolved.
- **Persons and beasts:** existing local presence, family, work and ecological individual records constrain already established actors and formal source-owned effects; for ordinary untracked encounters the GM decides plausibly and preserves newly witnessed facts. A resident's ordinary voice can be newly written by the GM; a permission, completed project, secret, supernatural technique or remotely obtained knowledge still needs a source-supported state transition. Off-screen world updates occur only through the canonical clock.
- **Costs and persistence:** use one original `scripts/chat-turn.js` request for each actual consequential step, preserve its `output`, `events`, time and source receipts, and narrate the resulting physical/social scene. A `status` or read-only `rule` query is an inspection, not a turn. When a result is unverified, say so in world-facing terms without inventing a substitute.

## Illustration of the GM boundary, not a fixed scene or canon fact

At an established crossing, a player might say, *“I ask why the ferrymen are still arguing over who repairs the bank, and I offer to inspect it.”*

The GM may describe the creak of a wet rope, a dispute about the existing river charter, and the individual tone of a **genuinely present** speaker. The GM cannot conjure a named contractor, have the council award a job or invent a hidden flood cause. If inspection begins, use the actual site, source-backed `world.culturalPractice` or relevant field-survey procedure; verify check, materials, time and downstream institutional review. Then write fresh prose about the observed result and what each person might plausibly say or do. A failed check is still an unfolding scene, not a terse “Failure: -2 stamina” report. Neither success nor failure automatically becomes a quest, friendship or promotion.

## Independent people with self-directed lives

Bram and Tessa are NOT satellites of Maddoc. Their previous witnessed shared learning and Tessa's player-established martial training interest can establish their interests, but NOT an unseen breakthrough, employer, cash, rank, training score or information learned from Maddoc's private scenes. The original saved journal is admissible evidence that an acquaintance existed previously; `social.introduceWitnessedPerson` can register that named earlier acquaintance with the precise original journal witness and a real previously travelled location using `journalWitness` plus `historicalPlaceId`. Such historical registration is a **source-sealed identity**, not a new present encounter, travel reversal, fabricated training or retroactive past-day gain. The first registered day of a historical individual is explicitly NOT proof of co-presence.

For characters whose individually evidenced interests warrant a lived-life record, `social.establishIndependentLife` links the existing person's identity to separately seeded personal goals (`martial`, `meridian`, `arcane`, `soul`, `body`, `rift`, `beast-care`, `craft`, `academic`, `community`, `livelihood`, `exploration`). The person chooses activities independently **on completed ordinary world days**, not just when visited or when a sixday completes. Practice, reading, chores, job preparation, friends, recovery, exploring and changing interests are all potential choices. A recorded ordinary exercise familiarity indicator is NOT a mechanically earned soul phase, Meridian Gate, Arcane Circle, specialist technique, certified profession, wage, contract, consent or magic breakthrough. Genuine livelihood work and magical powers remain with their original mechanical source owners. Nor does a friend remember facts from the player's private life absent a real knowledge channel.

`social.independentLifeStatus` provides the GM with original individual off-screen source records for testing and future source reconciliation. In ordinary in-world narration, **do not expose unknown private activity**: Maddoc must hear it from a plausible person, witness evidence or another legitimate channel. Individual attendance remains independently evaluated; choosing an activity does not teleport or summon the actor. These daily events continue even when the player never visits. A plausible commitment may be documented as a witnessed job duty using the existing career operations after a genuine source, but interest alone is not employment. Future specialised work and cultivation effects must be integrated through their original source owners before claiming those results. The system is extensible to other genuinely established people; no global NPC level ladder.

## Minor local NPC persistence — identity is not attendance

An ordinary neighbour, regular yard worker or familiar passer-by need not be a major quest actor to persist. When a newly witnessed person has a plausible reason to recur, use `social.introduceWitnessedPerson` at a meaningful checkpoint to give them one original stable individual identity, an independently evolving routine and professional background without inventing goods, skills, loyalty, wages or private secrets. If a conversation with that person took place **earlier the same day** and the player has since travelled to another witnessed site, the optional `witnessedPlaceId` and `witnessedMinute` require an exactly matching saved, completed journey; this is retrospective *recording*, not a new encounter, teleport, reroll or time rollback. A new name can be assigned privately to a source-sealed person without suggesting that the player heard it; do not reveal an unspoken name in character dialogue or a player-facing introduction until learned.

GM-authored people retain their initial witnessed location as a home/work reference, **not** a guarantee of current attendance. Later locally observable appearances depend on their individual day-stable, independently determined attendance, the source-owned sixday movement and ordinary daytime availability; a repeated query does not reroll availability. They may be away or busy even when their home or workplace is nearby. Record personally witnessed distinguishing conversation facts with `chatRuntime.continuity` on a meaningful checkpoint as `npc-knowledge`, subject to that established actor's ID. Recognition requires a prior encounter and plausible recollection; knowledge is limited to that person's own hearing, observations, public knowledge and real messages. A chatty acquaintance may remember a joke without being conveniently on duty or knowing where an absent parent went.

This is **not** a perpetual full census, forced dialogue, or licence to summon someone being sought. Incidental strangers may remain a brief description without detailed biographies. The original formal source-owned person interaction still uses its own existing validation and real engine output.

## NPC encounter realism checklist

Before answering a request to find a person, decide privately: **(1)** where the player actually searches, **(2)** who could independently be there at this hour, **(3)** whether anyone is encountered rather than making every attempt succeed, **(4)** what each encountered person could truly know, **(5)** whether the player learns something or nothing, **(6)** which facts become persistent and which mechanical consequences need an engine result. If the player asks several neighbours, resolve meaningful attempts, including credible refusals and ignorance, rather than looping over `world.wait` with an empty co-presence table. Never use the player searching as a cause for the target to appear.

## Fail-closed checks for both GM and engine

Before a narrated consequential claim, confirm the player actually could know it, the action genuinely happened, any involved independent individual could choose it, the power system supports its mechanism, and the exact engine result has been received. Never silently roll twice; never narrate a mechanical success before tool confirmation. Never let a rejected/unknown operation erase the player's creative attempt: keep agency alive by exploring authentic possibilities and requiring only real-world constraints. Never use engine code as an excuse for lifeless prose, and never use prose as an excuse to forge engine truth.

**Implementation scope:** this document consolidates existing capabilities. It does not assert that all power stages, professions, living apex practitioners, advanced domains, every NPC conversation or every imagined action have executable mechanics already. Each gap remains honest and can motivate a source-backed addition when an actual story calls for it.

## Standing rework-wide GM/engine contract — player directive, 22 November 2026

This is a **mandatory acceptance criterion for every domain, not a combat feature**. The original Unified Master Prompt's Master Execution Directive and §§39–57 remain authoritative. The GM is game master, living-world creator/interpreter, narrator, rules arbiter, independent character actor, continuity manager, and administrator of the player's experience. The executable simulation is the authoritative mechanical ledger and source of verified objective consequences, not a replacement GM or menu of permitted imagination. Preserve both halves; the GM may establish plausible newly witnessed ordinary world facts without a spawn API, but cannot contradict established continuity or bypass independent agency, existing mechanical prerequisites, actual consent, real costs, source knowledge or one-world-clock results. Do not treat an absent engine feature as an in-world impossibility. Keep unsupported consequences explicitly unresolved while the scene can continue naturally.

**Universal contextual resolution:** for every uncertain event in every original owner (combat, survival, travel, observation, teaching, learning/cultivation/rituals/evolution, craft, professions, trade, bargaining, relationships, institutions, research, medicine, beasts, ecology and independent offscreen life), decide feasibility, actual uncertainty, actor/approach, relevant environment, resources and independent resistance. Fixed objective structural requirements, conservation laws, actual social agency and learned ability prerequisites are not adjustable DCs. Routine and guaranteed facts need no roll; impossible acts cannot succeed by dice; uncertain possible acts use one original relevant resolution; a contested or interacting event may include genuinely distinct checks, never duplicate rolls for one uncertainty. DC 5/10/15/20/25/30/35+ are benchmarks, not a table assigning all tasks permanently. GM judgment can materially change resistance based on actual source context, not merely a small modifier. Consider the whole situation, avoid double-counting capabilities or already represented factors. Known source facts, private simulation truth and GM conjecture remain distinct. Never invent rewards, consent, knowledge, injury, progress, cost or roll. No player-selected final DC or success.

**Two-way interface:** GM → engine: natural intent interpreted into the relevant original owner, exact actor/target/approach, current contextual facts or witnessed source, stakes and any GM difficulty assessment **before execution**, not an expected result. Engine → GM: resolved/blocked/unresolved, actual allowed/committed operation and relevant observed events, outcome/degree/check where used, changed resources/condition/time/relationship/position only as actually recorded, and the reason when blocked. Private data is GM-only, not player-facing. GM narrates fresh scene prose and appropriate consequences, retains player freedom and meaningful choices, updates continuity rather than parroting engine event text. One source-owned transaction, no speculative retries. Use the smallest adequate resolution depth. Ordinary dialogue and known facts remain tool-free; a new mechanically meaningful event is checkpointed only by its real owner. Do not require the player or GM to complete a physics questionnaire or repeated unnecessary validation calls. Reuse actual recorded context and invalidate only when conditions change. Support new freeform GM proposals via the original GM boundary; no arbitrary generic success fallback.

**Development obligations:** apply this to new code AND audit existing prototype owners. No phase acceptance without a domain-specific check inventory, feasibility/no-roll review, source-backed contextual uncertainty, preserved independent actor decisions and costs, player-safe output, continuity/replay, and an actual positive/negative end-to-end regression. An explicitly intrinsic fixed threshold may remain, with its reason documented. A shared generic function alone does not mean every domain is integrated. Preserve v1/live historical outcomes; broad v2 contextual mechanisms must be adopted within original owners and proved without migration. No public release or live campaign modification. Review the original GM boundary, GM Compliance Gate, Table Rules and Master Prompt, not only the latest numerical implementation, before each implementation batch.


## Rework #189 — two-way GM/context source in active implementation

The GM's ordinary scene creativity remains open and its dialogue never
requires a source transaction merely to exist. In the v2 contextual
uncertainty adapter, independent witnessed *local story events* can now
supply factors directly by referring to their actual existing event index,
quote, place and current time. This supplements retained saved scene,
known place and weather without inventing a new difficulty system or
rerolling a check. Every stored pre-roll factor includes its original
source event for archive verification even when rotating chat logs later
drop the event. Nothing in the GM observation supplies an outcome,
permission, NPC consent, numerical modifier or chosen final DC; the original
system owner still establishes feasibility and real resistance. No
extra GitHub call is needed to cite a present observed scene fact.

A genuine three-body collision must not first pass the two-body
"clear unimpeded path and no centre impulse" gate: that gate now routes
supported contacts through the actual collision source, preserving the
existing obstacle and open-lane paths. This is an implementation correction,
not a claim that all real-world interactions are supported.


## Rework #189 candidate GM consequence handoff

Actual **v2** chat-turn transactions now return an optional
`output.gmHandoff`, assembled from the **already loaded pre-action
and genuinely committed post-action state**, without another engine
call. It gives only player-visible source-controlled differences in
elapsed time, place, owned inventory, personal stamina/Mana/Qi/money,
and original visible player wounds/condition. It never reads or leaks
unseen NPC schedules, thoughts, beast resources, secret progression or
private intentions. The original rule result remains the authority for
other effects; no generic GM consequence inference replaces source
ownership. Idempotent turn receipts retain this identical handoff.

**The GM remains free to choose the scene, voice, dialogue, implications,
individual reactions and new ordinary witnessed possibilities.** A
handed-off resource delta is not the prose of the scene; a source receipt
is not automatic NPC consent, knowledge, cure or reward. Ordinary
conversation/known information still runs without this engine operation.
The handoff doesn't constrain natural player intentions to actions in a
menu. As other disciplines and owner-specific contextual gates are built,
use their original mechanical outputs alongside this single compact
common observation, not a second story-engine simulation.


## Contextual difficulty for human physical acts and independent livelihood

The source-owned ordinary bounded physical work and the original
independent-person civic or martial practical activity now accept
**current, witnessed v2 GM situational evidence** before their existing
single checks. A real actor's current anatomy, earned skill, proper
instruments, source knowledge, workplace, schedule, physical costs and
viable action remain mandatory. The GM does not choose an outcome or
supply a raw DC; the original owner supplies baseline resistance, and
the witnessed circumstances can change it materially. Source receipts
and old-state replay verify every effective check. Independent people
continue to make their own original consent/participation decisions on
their own RNG before performance; a favourable situation does not
compel a person to accept a job or create a rank, licence or payment.
Autonomous off-screen practice is independent of present GM sightings,
and all v1 and legacy receipts retain their previous calculations.


### Creative technique research and personal invention

Actual personal technique development under the original
`creation.developPersonal` owner now accepts optional **v2** GM
scene factors during a newly attempted technique experiment. A physically
possible source-supported design and known technique, personally earned
skill, actual resource reserves, individually chosen method, real time
and separate authentic dice roll all remain necessary. GM-sourced actual
circumstances influence only the check's resistance, not the degree of
progress or new effect selected after seeing a roll. The source archive
retains the observed difficulty source and exactly corresponding original
roll event, so improved or worsened working conditions are replayable.
Unsupported new effects and missing mechanisms remain pending original
owner design, never banned in-world or silently granted mechanically.


For a genuine witnessed wildlife re-engagement, the GM may describe the
same independent pursuer physically closing range, and the original
pursuit owner now authenticates the exact same previous animal before
an actual `combat.begin`. Existing wounds, Stamina and RNG do not reset;
identity is not decided by a narrative shortcut or an enemy's name.
The original encounter dispatcher now accepts a real three-body contact
through `combat.exchange` as one of the shared original combat actions.


## Source-observed consequences in the original GM handoff

The **same committed** v2 original rule result now contributes a small,
source-owner-specific set of already publicly observed combat, pursuit,
rescue and clinical outcomes to the existing compact GM consequence
handoff. These are read directly from the original owner-published result;
no general introspection of private NPCs, secret animal motivation,
unwitnessed consent, hidden physiology or scene generation is allowed.
The GM chooses the actual prose and each person's dialogue from witnessed
knowledge and independent behaviour, **not** from the engine's generic
event descriptions. A chosen guard, animal hold, observed warning or
verified wound is not automatically a certain future success. The same
original dice, inventory, world clock and checkpoint receipt are used;
no second GM roll or side-channel search is needed.

Archived independent bystander warnings also bind the true starting
combat round (including actual pre-contact movement), so original replay
does not misinterpret an observed warning as the first turn when the
animal and player had already moved or acted.


## Source-bound partner injury visibility and natural combat handoff

The GM consequence handoff now includes only coarse, physically
observable injury-condition changes of the player's **own present
companions**. Hidden stranger wounds, future NPC plans, internal animal
statistics and exact private injury-box values remain unavailable.
Genuinely observed parley is relayed only from the original tactical
source result; it cannot be used to override an independent attack.

In a v2 tactical encounter, a player's spontaneous ordinary attack,
guard, cover, withdrawal or parley description no longer invokes the
incompatible historical HP-era combat shortcut. The intention is
preserved as an unresolved scene act for the GM, whose actual current
witness feeds one original `combat.exchange` resolution. It is not
an action menu, automatic success, GM-selected roll, or engine-conjured
fight. V1 natural action dispatch remains unchanged.

New tactical action foundations seal the original animal's anatomical
assessment at the beginning, allowing replay-verified true multi-body
contact in subsequent rounds. Redundant witnessed opponent mass must
agree with that source, not silently introduce additional energy.


### Combat source custody for physical cover and powers

After a genuinely witnessed lateral move, the engine keeps physical
cover's effective timing, independently chosen opponent response and
original combat effects consistent while the GM describes movement,
learned powers, animal native abilities and the surrounding place.
The GM is not required to narrate numeric cover bonuses. A real place
may protect the player somewhat without becoming indestructible and
without allowing the player to act twice during a one-turn power use.


## Cover and interrupted rest in the single GM result handoff

The GM can now see the original owner-published physical cover occupancy,
actually struck barrier state and genuine interruption of source-owned
sleep, alongside previously reported personal resources, elapsed time,
nearby companion condition and objective combat effects. The ledger
never narrates private wildlife decisions or declares a shelter
universally safe. A cold, stormy or threatened night is a changed
world circumstance; it does not retroactively heal the player's wounds,
restore Mana/Qi, create an attacker, or discard the genuine time that
passed. The GM writes the actual story from these witnessed consequences.


GM-facing cover narration now respects individual structural identity:
a previously damaged wall may give partial protection where an actual
secondary layer still exists, but neither a vague reference to 'the
wall' nor an imagined spell creates a fresh intact surface. A separate
observed intact object may still be approached through its own real
scene witness. The engine, never the GM's prose, determines how much
of a real physical cover benefit is available.


An interrupted candidate wilderness night cannot claim the older
midnight Stamina award as completed sleep. The GM may narrate the actual
elapsed hours and visible bad conditions, but not an unearned resource,
medical recovery or guaranteed safe refuge. Real other source-backed
Stamina events during that same interval are not silently overwritten.


The engine's complete physical obstruction work-transfer ledger is
private mechanical evidence. The GM consequence handoff receives an
observed summary of the collision, interrupted movement and visibly
fractured or surviving surface, without revealing exact impact energy
or hidden structural capacities. A witnessed fracture is not proof of
an accessible doorway, automatic player safety or inferred future
barrier endurance.


## Precisely sourced local cover and companion co-presence

The read-only combat scene now reports the same original structural
cover protection that the one authentic tactical action actually uses:
full supported cover, damaged secondary-supported cover, or a physically
exhausted barrier. The GM may describe the witnessed fractured face,
not the hidden remaining work or a promise of future immunity. This
corrects the former read-only +2 regardless of real cover deterioration.

The compact GM handoff reuses the original independent partner-presence
owner rather than a second homegrown location check. Only companions
*actually certified present* have their already observed condition
summarised; a missing recorded location is unconfirmed, never evidence
that the creature is elsewhere or teleported back. Nearby partner
presence is not proof of combat willingness, consent to intervention,
intact wounds or strength. The GM can continue natural dialogue without
copying mechanical interface text.


The source-restricted wild patient view requires the original local
encounter event or a sealed player-witnessed following trace. This
prevents the GM from accidentally describing hidden injuries, offscreen
survival or precise pathology from a remembered animal identity alone.
No new medical skill roll is generated by merely looking.


## GM remembers witnessed physical surroundings across scenes

The regular source-backed place status now includes only material
**appearance the player personally saw** during a previous actual
barrier contact. The GM may naturally refer to an old visible fracture
when the character revisits the area. The old contact does not grant
knowledge of an unwitnessed repair, spontaneous passage through the
barrier, remaining load capacity, NPC actions or safe shelter. Physical
material receipts and their numerical fatigue remain in the original
private action/encounter owner. No world tick or observation roll is
needed merely to remember what was seen before.


The GM can now resolve a respectful, genuinely species-compatible food
offer to a currently observed **mobile Light-wounded** animal through
its existing independent individual-choice and real carried-inventory
owners. A wounded creature may eat, ignore the gesture or leave.
Accepting food does not imply medical treatment, gratitude, bonding,
spoken comprehension or permission to touch its injured body. The
original player-owning wound ledger and physical injury remain intact.
More severe patients and hazards remain narrative possibilities needing
their proper medical, welfare and safety adjudication—not automatic
impossibilities of the fictional world.


## Wildlife read-only status distinguishes watched routine from food choice

The living-world animal status no longer misreads the newest witnessed
food offer as a routine watch with missing descriptive fields and an
invalid day. The original most recent *actual routine* remains a
separate player-known activity, while an original witnessed Light-wound
food choice is displayed only as accepted/ignored/departed. That
observed choice comes from the same sealed original individual owner;
private hunger, wildlife RNG, acute injury boxes, emotion, future
agreement and hidden animal movement never enter the status view.


During a real, already witnessed peaceful wild-animal encounter, the
GM can now describe the canonical **visible** injury without first
starting combat. The source owner validates the original current
encounter and does not expose historical animals remotely. A concerning
wound is a lived-world circumstance, not permission to force veterinary
handling or declare an unimplemented intervention impossible.


### Injured wild animals may not perform physically impossible responses

When the player gives an independent beast room, the GM may narrate the
actual voluntary response **only if its original body can make one**.
An incapacitated animal's stillness cannot be presented as cooperation,
consent, a renewed attack or voluntary retreat. The engine preserves
independent temperament for still-mobile animals, avoids a new animal
RNG draw for inert patients and records only witnessed, local effects.
This is an ordinary safety gesture, not a mandatory battle or veterinary
interaction and not an assumption that a critically hurt creature is
unreachable or unimportant in the wider world.


### A field search may actually find an immobilized individual

When a remembered animal's canonical Combat body makes independent
movement impossible, the existing original field search can still
establish an actual local patient **if the animal is there and the
player's search check genuinely succeeds**. Do not turn this into an
automatically available rescue, an extra enemy reaction, an exact private
location readout, or a story that the creature has chosen to approach.
The GM can now describe the visible distressed individual at the site,
and the separate original wound status can report its coarse condition.
The natural in-world decision about how to help still requires real
safety, biological care, knowledge, physical contact and consent where
applicable; unsupported medical outcomes remain unresolved.


### Patient witness provenance persists after the story log rotates

The GM may continue describing a genuinely found, immobile animal
through its own actual successful local search witness, even if the
rolling chat-event log later omits the original sighting line. The
saved source-owned individual history must agree with the current
encounter, player search and original animal identity. Merely naming
an old beast or a different place cannot create current presence.
Sapient beast people require their own genuine social and medical
channels and do not become ordinary wild-animal handling targets.


### A genuine report can be heard without guaranteeing a rescue

With a source-confirmed immobile wildlife patient actually present,
the GM may facilitate ordinary player speech to an independently
present person. The engine verifies actual hearing/comprehension and
lets that person choose whether to acknowledge, based on their own
living individual source—not a stock profession personality, a roster
spawn, a player-selected outcome or secret state. The person can retain
the information as heard testimony. No subsequent medical aid is
invented just because an NPC listened or spoke. Social initiative and
veterinary care remain ordinary meaningful possibilities with their
own actual world sources.


The GM can recall which independently co-present people actually heard
an injured-animal report and whether they acknowledged it, using the
original witnessed person and patient receipts. This does not restart
their decision, assert an unseen consultation, arrange rescue or turn
ordinary speech into a compulsory medical task. Historical work shift
verification keeps that genuine conversation source-backed even after
the listener leaves the area.
