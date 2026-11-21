'use strict';
// Original source-law parity: independent human footing must use exactly the
// original scene check difficulty, minutes, degree and NPC-owned d20. These
// are deterministic ephemeral comparisons; they do not play a campaign,
// conjure an obstacle, reroll a saved outcome or change any checkpoint.
const A=require('node:assert/strict'),
 Core=require('../rules/core'),
 Scene=require('../rules/scene-check'),
 Terrain=require('../rules/independent-sapient-terrestrial-footing');
for(const [site,dc] of [
 ['crossing',10],['academy',10],['forest',12],
 ['fen',14],['hills',14],['ruins',17]]){
 const spec=Terrain.originalSpec(site);
 A.equal(spec.originalDC,dc);
 A.equal(spec.originalDC,Scene.LOCAL_DC[spec.biome]);
 A.equal(spec.originalMinutes,Scene.LOCAL_METHODS.footing.minutes);
 A.equal(spec.originalMinutes,15);
 A.equal(spec.attribute,'dex');
 A.equal(spec.skill,'survival');
 A.equal(spec.originalUntrainedSkillRank,undefined);
 A.equal(spec.noArbitraryNPCSurvivalRank,true);
 A.equal(spec.risky,false);
}
A.equal(Terrain.originalRoll(0,0,10),null);
let checked=0,natural1=0,natural20=0,cleared=0;
for(let k=1;k<=2048;k++){
 const seed=k*31337,score=3+k%16,
  modifier=Math.floor((score-10)/2),
  original=Terrain.originalRoll(seed,modifier,10);
 const person={rngState:seed},
  // The private owner must not make the real game or player roll.
  ephemeral={world:{minutes:8*60},rngState:1099112223,log:[]};
 const check=Core.check(ephemeral,{
  modifier,dc:10,
  risky:false,label:'Independent human mundane footing',
  privateDisplay:true,independentRngOwner:person});
 A.equal(person.rngState,original.rngAfter);
 A.equal(ephemeral.rngState,1099112223);
 A.deepEqual(check,original.originalCheck);
 A.equal(ephemeral.log.length,1);
 A.equal(ephemeral.log[0].type,'roll');
 A.equal(ephemeral.log[0].details.privateNaturalStatsNotDisclosed,true);
 A.equal(ephemeral.log[0].details.originalOneCheck,true);
 A.equal('roll' in ephemeral.log[0].details,false,
  'The public event must not expose the independent human personal d20');
 A.equal(ephemeral.log[0].text.includes('d20 '),false);
 checked++;
 if(original.originalCheck.roll===1)natural1++;
 if(original.originalCheck.roll===20)natural20++;
 if(original.originalCheck.success)cleared++;
}
A.ok(natural1>0&&natural20>0&&cleared>0&&cleared<checked,
 'Original d20 parity includes natural bounds and both genuine outcomes');
console.log('ORIGINAL PRIVATE NPC FOOTING D20 AND TERRAIN LAW PARITY PASS '+JSON.stringify({
 comparedIndependentOriginalDice:checked,
 genuineNaturalOne:natural1,genuineNaturalTwenty:natural20,
 successes:cleared,originalSingleRoll:true,
 noPlayerOrBeastDiceAndNoOriginalTravelMutation:true}));

// Earned Body/Origin uses share the original local footing law and never stack.
const PoweredFooting=require('../rules/independent-original-physical-footing');
A.equal(PoweredFooting.verify({},{}),true);
A.equal(PoweredFooting.verify({},{originalPhysicalFooting:[{}]}),false);
A.throws(()=>PoweredFooting.attempt({log:[]},{},'body'),/original independently witnessed/);

const SharedSync=require('../rules/bond-synchronisation');
A.equal(SharedSync.feedbackSpec(2,{success:false,degree:'severe failure'},8,20),null);
A.equal(SharedSync.feedbackSpec(3,{success:true},8,20),null);
A.equal(SharedSync.feedbackSpec(3,{success:false,degree:'severe failure'},1,99).humanStaminaLoss,1);
A.equal(SharedSync.feedbackSpec(8,{success:false,degree:'severe failure'},1,99).beastFatigueIncrease,1);

const HumanEvolution=require('../rules/independent-original-human-evolution');
A.deepEqual(HumanEvolution.spec(0,100,10),{dc:12,modifier:3,minutes:300,materials:{moss_crystal:1}});
A.equal(HumanEvolution.spec(1,97,10).dc,17);
A.equal(HumanEvolution.spec(2,97,10),null);
A.deepEqual(HumanEvolution.consequence(0,100,{success:true}),{stage:1,stability:97});
A.deepEqual(HumanEvolution.consequence(1,97,{success:false}),{stage:1,stability:90});
A.equal(HumanEvolution.eligible(1,[{kind:'opened-gate'}]),false);
A.equal(HumanEvolution.eligible(1,[{kind:'body-cycle-three'}]),true);
A.equal(HumanEvolution.verify({},{}),true);
A.throws(()=>HumanEvolution.attempt({log:[]},{}),/fresh individual clinical witness/);

A.deepEqual(SharedSync.demonstrationSpec(14,0,70),{humanCost:4,beastEnergyCost:3,fatigueCost:2,minutes:15,declinedMinutes:10,dc:18,modifier:4});
const PairMethods=require('../rules/independent-original-pair-methods');
A.equal(PairMethods.verify({},{}),true);
A.equal(PairMethods.verify({},{originalSharedPairMethods:[{}]}),false);
A.throws(()=>PairMethods.attempt({log:[]},{},'design'),/fresh method witness/);

// Advanced classification never adds a power or assigns a generic DC.
const stableProof=[{system:'origin',seal:'a'},{system:'soul',seal:'b'},{system:'body',seal:'c'}];
A.equal(HumanEvolution.advancedEligible(2,stableProof,'a',new Set()),true);
A.equal(HumanEvolution.advancedEligible(2,[stableProof[1]],'b',new Set()),false);
A.equal(HumanEvolution.advancedEligible(3,[stableProof[0]],'a',new Set()),false);
A.equal(HumanEvolution.advancedEligible(4,stableProof,'b',new Set(['a'])),true);
A.equal(HumanEvolution.advancedEligible(5,stableProof,'c',new Set(['a','b'])),true);
A.equal(HumanEvolution.advancedEligible(5,stableProof,'c',new Set(['c'])),false);

const NativeMaturity=require('../rules/independent-original-beast-maturity');
A.equal(NativeMaturity.lifeOf({sapientLife:{sourceHash:'person'},individualLife:{sourceHash:'animal'}}).sourceHash,'person');
A.equal(NativeMaturity.activityValid({sapientLife:{sourceHash:'person'},species:'fenfox'},{type:'offscreen-sixday',action:'ordinary-territorial-life'}),false);

const ProtectedRite=require('../rules/independent-original-native-evolution');
A.equal(ProtectedRite.guardianProof({},{id:'beast_1'},{witness:{details:{}}}),false);
A.equal(require('../rules/bonds').consentGuard({sapience:2},{beastWilling:true}).eligible,false);
A.equal(require('../rules/bonds').consentGuard({sapience:2},{beastWilling:false,guardianConsent:true}).eligible,false);

const ExceptionalPair=require('../rules/independent-original-bond-interactions');
A.equal(ExceptionalPair.exceptionalCost({trainingPoints:null},17),17);
A.equal(ExceptionalPair.exceptionalCost({trainingPoints:20},17),20);
A.equal(ExceptionalPair.evolutionPlan({}, {}, {}, 'missing', 50),null);
A.equal(ExceptionalPair.validJointPlan({approach:'sync',target:8,focus:'refine',check:{success:false}}),false);

const PairedCombat=require('../rules/independent-original-pair-methods');
A.equal(PairedCombat.chooseCombat({},null,'attack'),null);
A.equal(PairedCombat.resolveWardOverlap({},null,{cast:true}),false);
A.equal(PairedCombat.resolveDualStrike({},null,{hit:true}),null);
A.throws(()=>PairedCombat.combatRng({}, {}, {}),/Actual independent dual-state/);
A.throws(()=>require('../rules/combat-provenance').assessed({},'missing'),/existing individual beast/);

A.equal(PairedCombat.COMBAT_STAGE['reciprocal-echo-aspect'],7);
A.deepEqual(PairedCombat.defensiveEffect({},'npc_person_1','beast:1'),{defense:0,toughness:0});
A.deepEqual(require('../rules/personal-aspect').modeEffect('balance'),{defense:1,toughness:0});

A.equal(ProtectedRite.compatibleSpecies('fenfox','not_a_species'),false);
A.equal(ProtectedRite.compatibleSpecies('stonehare','cragrunner'),true);
A.equal(ProtectedRite.compatibleSpecies('stonehare','nightcorvid'),false);
A.equal(require('../world/wild-lives').identitySpecies({}, {species:'stonehare'}, 'cragrunner'),false);

const CrossLaw=require('../rules/cross-discipline-coherence');
A.deepEqual(CrossLaw.experimentSpec('Flawed',59,'unsafe',8,12,14,0,0),{modifier:1,risk:10,dc:26,qi:3,mana:3,stamina:2,minutes:30,effectMinutes:60});
const NPCMixed=require('../rules/independent-original-cross-coherence');
A.equal(NPCMixed.privateStatus({},{}),null);
A.equal(NPCMixed.validQi({}, {}, {}, 'gates',{currentQi:5},0),null);
A.throws(()=>NPCMixed.experiment({log:[]},{}),/experiment witness required/);

A.deepEqual(require('../rules/cross-ward-interface').calibrationSpec(12,14,0,0),{modifier:1,dc:14,qi:1,mana:1,stamina:1,minutes:10,effectMinutes:40});
A.deepEqual(NPCMixed.support({},60),{bonus:0,sourceSeal:null});
A.equal(NPCMixed.castSupportValid({}, {calibrationSeal:'missing',hybridBonus:1,purpose:'arcane-ward-combat'}),false);
A.equal(NPCMixed.castSupportValid({}, {hybridBonus:1}),false);
const calibrationFixture={seal:'cal',source:{purpose:NPCMixed.CALIBRATION,check:{success:true},endMinute:50,activeUntil:90,learnedSource:'ward'}};
const calibratedFixture={originalArcaneCircleTwo:{sessions:[calibrationFixture]}};
A.deepEqual(NPCMixed.support(calibratedFixture,50),{bonus:1,sourceSeal:'cal'});
A.deepEqual(NPCMixed.support(calibratedFixture,90),{bonus:0,sourceSeal:null});
calibratedFixture.originalArcaneCircleTwo.sessions.push({source:{purpose:'arcane-ward-combat',minute:55,calibrationSeal:'cal'}});
A.deepEqual(NPCMixed.support(calibratedFixture,56),{bonus:0,sourceSeal:null});

// Mixed practitioners cannot use a deferred daily practice on top of an
// existing original personal discipline decision. These are guard fixtures,
// not claims of an independently attained milestone.
const SharedDay=require('../rules/independent-original-higher-architectures').usedDay;
A.equal(SharedDay({},12),false);
for(const key of ['originalMeridianGates','originalArcaneCircleTwo','originalSoulThreadTwo','originalBodyLivingPhysiques','originalOriginIntegrations']){
 A.equal(SharedDay({[key]:{lastAttemptDay:12}},12),true);
 A.equal(SharedDay({[key]:{lastAttemptDay:11}},12),false);
}
A.equal(SharedDay({originalArcaneCircleTwo:{sessions:[{source:{purpose:NPCMixed.CALIBRATION,day:12}}]}},12),true);

// The same clinical owners expose only completed historical anatomy, with
// no retroactive transformation or extra biological capacity.
A.deepEqual(HumanEvolution.historicalState({}, {}, 1440),{stage:0,stability:require('../engine').HUMAN_ORIGIN_BASELINE.evolutionStability,sourceSeal:null});
const baselineOrigin=require('../engine').HUMAN_ORIGIN_BASELINE;
A.deepEqual(require('../rules/independent-original-origin-integration').historicalState({}, {},1440),{capacity:baselineOrigin.capacity,load:baselineOrigin.load,stableTraits:[],sourceSeal:null});
const BioScreen=require('../rules/beast-origin-lineage');
A.ok(BioScreen.screeningRisks('trait-conflict',{integrationLoad:2,energyMode:'metabolic'},{origin:{capacity:5,load:4,stableTraits:['earned']},evolutionStability:95,soulStability:80,externalThroughput:true},{}).length>=2);

const IndividualOrigin=require('../rules/independent-original-origin-integration');
A.equal(IndividualOrigin.batchAt({},null,100),null);
const cryptoBatch=require('node:crypto');
const batchSource={actorId:'emergent:person_1',kind:'offer',accepted:true,minute:10,items:{moss_crystal:1}};
const batchSeal=cryptoBatch.createHash('sha256').update(JSON.stringify(batchSource)).digest('hex');
const batchPerson={actorId:'emergent:person_1',originalMaterialCustody:{rows:[{source:batchSource,seal:batchSeal}]}};
const batchAuth={source:{minute:20,material:{mode:'inventory',item:'moss_crystal',quantity:1},witness:{details:{acquiredBatchSeal:batchSeal}}}};
A.deepEqual(IndividualOrigin.batchAt(batchPerson,batchAuth,25),{item:'moss_crystal',quantity:1,batchSeal});
batchPerson.originalMaterialCustody.rows.push({source:{kind:'consume',minute:22,items:{moss_crystal:1}}});
A.equal(IndividualOrigin.batchAt(batchPerson,batchAuth,25),null);

const occupiedOrigin={next:9,candidate:null,strain:0,load:4,capacity:6,stableTraits:['human_origin_first']};
A.equal(IndividualOrigin.canStartAnother(occupiedOrigin,'second',2),true);
A.equal(IndividualOrigin.canStartAnother(occupiedOrigin,'second',3),false);
A.equal(IndividualOrigin.canStartAnother(occupiedOrigin,'first',1),false);
A.equal(IndividualOrigin.canStartAnother({...occupiedOrigin,next:7,candidate:'unfinished'},'second',1),false);

// Existing synthesis authorisation is a material route, not a craft action.
const synthQ={route:'synthetic-trait',rights:{mode:'authenticated-self-research'}};
const synthAuth={source:{mode:'verified-self-synthesis',material:{mode:'endogenous'},witness:{details:{completedIndividualSynthesis:true,observedOriginalSynthesisProcess:'A previously completed original individual reconstruction.',observedOriginalMaterialIdentity:'A directly observed authenticated individual tissue pattern.',noMaterialCreationByIntegration:true}}}};
A.equal(IndividualOrigin.materialRoute(synthQ,synthAuth),'synthetic-endogenous');
A.equal(IndividualOrigin.materialRoute(synthQ,{source:{...synthAuth.source,material:{mode:'inventory'}}}),null);
A.equal(IndividualOrigin.materialRoute(synthQ,{source:{...synthAuth.source,witness:{details:{}}}}),null);

const donatedQ={route:'lineage-transfer',rights:{mode:'documented-donation'}};
const donatedAuth={source:{mode:'informed-donation',sourceId:'donated_source',minute:20,material:{mode:'inventory',item:'moss_crystal',quantity:1},witness:{details:{donorActorId:'player',donorConsent:true,individualDonorConsent:'Voluntarily donated an already held compatible biological sample.',acquiredBatchSeal:batchSeal}}}};
A.equal(IndividualOrigin.materialRoute(donatedQ,donatedAuth),'donated-batch');
A.equal(IndividualOrigin.batchAt({actorId:'emergent:person_1',originalMaterialCustody:{rows:[{source:batchSource,seal:batchSeal}]}},donatedAuth,25),null);
A.equal(IndividualOrigin.materialRoute(donatedQ,{source:{...donatedAuth.source,witness:{details:{...donatedAuth.source.witness.details,donorActorId:'another_beast'}}}}),null);

const SharedPP=require('../engine');
const ppSkill={rank:0,xp:0};
for(let i=0;i<5;i++)SharedPP.applySkillPractice(ppSkill,2,0);
A.equal(ppSkill.rank,1);A.equal(ppSkill.xp,0);
const expertSkill={rank:3,xp:99};SharedPP.applySkillPractice(expertSkill,2,0);
A.equal(expertSkill.rank,3);A.equal(expertSkill.xp,101);
const CivicNPC=require('../rules/independent-original-civic-practice');
A.equal(CivicNPC.spec({mechanicalFoundation:{baselineAttributes:{int:12}}},'ferry_route_survey',60,1,0).modifier,3);
A.equal(CivicNPC.spec({},'reedbank_qi_flow',60,0,0),null);
A.equal(CivicNPC.rankAt({}, {}, 'research', 500),0);

A.deepEqual(CivicNPC.martialSpec({mechanicalFoundation:{baselineAttributes:{str:12}}},{attribute:'str'},2),{skill:'combat',modifier:5,dc:15,minutes:45,stamina:3});
A.equal(CivicNPC.martialSpec({}, {attribute:'int'},0),null);
A.equal(require('../rules/specialist-weapon-intent').trainingSpec(12,2).modifier,5);

A.equal(HumanEvolution.spec(0,90,12,2).modifier,8);
A.equal(HumanEvolution.spec(0,90,12,0).modifier,4);
A.equal(HumanEvolution.spec(0,90,12,6),null);

A.equal(CivicNPC.autonomousJob('crossing','academic','practice'),'ferry_route_survey');
A.equal(CivicNPC.autonomousJob('academy','academic','study'),'lumenfall_clinic_quality');
A.equal(CivicNPC.autonomousJob('crossing','martial','practice'),'martial');
A.equal(CivicNPC.autonomousJob('crossing','martial','study'),null);
A.equal(CivicNPC.autonomousJob('ruins','martial','practice'),null);
A.equal(CivicNPC.autonomousJob('ruins','academic','study'),null);
A.equal(CivicNPC.autonomousJob('academy','academic','rest'),null);

const professionalActor={mechanicalFoundation:{baselineAttributes:{int:12,con:14}}};
A.equal(CivicNPC.spec(professionalActor,'lumenfall_arcane_audit',60,1,0),null);
A.deepEqual(CivicNPC.spec(professionalActor,'lumenfall_arcane_audit',60,1,0,{kind:'arcane-matrix'}),{skill:'arcana',dc:17,modifier:3,stamina:2,minutes:60});
A.deepEqual(CivicNPC.spec(professionalActor,'ashwind_body_rescue',90,1,0,{kind:'body-organ'}),{skill:'survival',dc:16,modifier:4,stamina:3,minutes:90});
A.equal(require('../rules/independent-arcane-external-mana').civicDebitProof({},{}),false);

const otherProfession={mechanicalFoundation:{baselineAttributes:{wis:14,int:12}}};
A.equal(CivicNPC.spec(otherProfession,'reedbank_qi_flow',60,0,0),null);
A.deepEqual(CivicNPC.spec(otherProfession,'reedbank_qi_flow',60,1,0,{kind:'meridian-gate'}),{skill:'cultivation',dc:15,modifier:4,stamina:2,minutes:60});
A.deepEqual(CivicNPC.spec(otherProfession,'lumenfall_soul_triage',60,1,0,{kind:'soul-thread'}),{skill:'medicine',dc:16,modifier:4,stamina:2,minutes:60});
A.deepEqual(CivicNPC.spec(otherProfession,'riftglass_anchor_audit',60,1,0,{kind:'rift-anchor'}),{skill:'arcana',dc:18,modifier:3,stamina:2,minutes:60});
A.equal(CivicNPC.energyProof({},{}),false);

const beastJobActor={mechanicalFoundation:{baselineAttributes:{wis:12}}};
A.equal(CivicNPC.spec(beastJobActor,'crossing_mutual_signals',60,1,0),null);
A.deepEqual(CivicNPC.spec(beastJobActor,'crossing_mutual_signals',60,1,0,{kind:'willing-partnership'}),{skill:'beastcraft',dc:16,modifier:3,stamina:2,minutes:60});
A.deepEqual(CivicNPC.spec(beastJobActor,'whisperfen_ecology_review',60,1,0,{kind:'origin-map'}),{skill:'beastcraft',dc:15,modifier:3,stamina:2,minutes:60});
A.equal(require('../rules/independent-original-origin-research').localMapProof({}, {}, 'missing',100,'fen'),null);

// A genuine successful check is not by itself consent to publish.
const publicCivicCandidate={origin:CivicNPC.ORIGIN,jobId:'ferry_route_survey',accepted:true,check:{success:true},
 witness:{details:{voluntaryPublicFieldNote:true,noPrivateMedicalOrPersonalDisclosure:true,
 independentPublicPurpose:'Submit an independently chosen local route survey.',
 actualPublicFinding:'The existing ferry access measurements are recorded.'}}};
A.equal(CivicNPC.mayPublish(publicCivicCandidate),true);
A.equal(CivicNPC.mayPublish({...publicCivicCandidate,jobId:'crossing_mutual_signals'}),false);
A.equal(CivicNPC.mayPublish({...publicCivicCandidate,jobId:'whisperfen_ecology_review'}),false);
A.equal(CivicNPC.mayPublish({...publicCivicCandidate,witness:{details:{}}}),false);
A.equal(CivicNPC.mayPublish({...publicCivicCandidate,check:{success:false}}),false);
A.equal(require('../rules/world-practice').verifyReport({origin:require('../rules/world-practice').NPC_SOURCE},{}),false);
A.equal(CivicNPC.publicReportEvidence({}, {}, 'missing'),null);

const CivicReview=require('../rules/world-practice');
A.deepEqual(CivicReview.reviewLaw('suspended',90,90,'exceptional',123),{rngAfter:123,draw:null,accepted:false,response:'not reviewed operationally due to limited institutional capacity'});
A.equal(CivicReview.reviewLaw('active',20,90,'exceptional',123).rngAfter,123);
const originalReview=CivicReview.reviewLaw('active',50,60,'strong',123);
A.notEqual(originalReview.rngAfter,123);
A.equal(originalReview.accepted,originalReview.draw<.49);
A.deepEqual(CivicReview.professionalRecognition({},{}),[]);
A.throws(()=>CivicReview.professionalRecognition({},{originalCivicReviews:[{}]}),/recognition altered/);

A.equal(CivicReview.recognisedMethod('ferry_route_survey'),'public-field-survey');
A.equal(CivicReview.recognisedMethod('missing'),null);
A.throws(()=>CivicReview.recognisedOffer({log:[]},{actorId:'emergent:person_1',witnessIndex:0}),/witnessed professional offer/);

const PeerCareer=require('../world/person-careers');
const peerSeed=123,peerRng={rngState:peerSeed},peerDraw=PeerCareer._debug.draw(peerRng);
const bilateralPeer={learnerFatigueBefore:20,learnerChoice:{rngBefore:peerSeed,rngAfter:peerRng.rngState,willingness:.62,draw:peerDraw,accepted:peerDraw<.62}};
A.equal(PeerCareer._debug.bilateralPeerChoice(bilateralPeer),true);
A.equal(PeerCareer._debug.bilateralPeerChoice({...bilateralPeer,learnerChoice:{...bilateralPeer.learnerChoice,accepted:!bilateralPeer.learnerChoice.accepted}}),false);
A.throws(()=>CivicReview.recognisedGuidance({log:[]},{actorId:'emergent:person_1',teacherId:'emergent:person_1',witnessIndex:0}),/distinct learner, teacher/);

A.equal(PeerCareer.civicGuidance({}, {source:'arcane-matrix'},'academy',1,'missing'),null);
A.equal(PeerCareer.civicGuidance({}, {source:'ordinary',method:'public_field_survey'},'crossing',1,'missing'),null);
A.deepEqual(PeerCareer.mentorshipEvidence({}),[]);

const MemberGroups=require('../world/emergent-groups');
A.equal(MemberGroups.recognisedRoleProof({},'emergent:person_1','civic_1',10,'morrowfen_basin'),null);
A.deepEqual(MemberGroups.individualAffiliations({lastTickDay:10},'emergent:person_1'),[]);
