'use strict';
const C=require('./core'), B=require('./build'), P=require('./progress'), R=require('./research'), W=require('./world'), BD=require('./bonds'), Combat=require('./combat');
const E=require('../engine.js'), Unified=require('./unified'), Encounter=require('./encounter'), Agendas=require('./agendas');
const Realm=require('../world/simulation');
const Character=require('./character');
const Disciplines=require('./disciplines');
const PowerOverview=require('./power-overview');
const WorldPractice=require('./world-practice');
const Spark=require('./arcane-spark');
const ArcaneWard=require('./arcane-ward');
const DualArcane=require('./arcane-dual-channel');
const QiStrike=require('./meridian-qi-strike');
const BondWitness=require('./bond-witness');
const BondCare=require('./bond-care');
const BondConsent=require('./bond-consent');
const BondGrade=require('./bond-grade');
const BeastAgency=require('./beast-agency');
const EvolutionGuard=require('./evolution-guard');
const EvolutionBypasses=require('./evolution-bypasses');
const EvolutionEventGuard=require('./evolution-event-guard');
const EvolutionObservations=require('./evolution-observations');
const EvolutionDisclosure=require('./evolution-disclosure');
const ResearchGuard=require('./research-guard');
const HabitatFieldwork=require('./research-habitat-fieldwork');
const CombatProvenance=require('./combat-provenance');
const Equipment=require('./equipment');
const LegacyInjury=require('./legacy-injury-migration');
const SceneCheck=require('./scene-check');
const HabitatSurvey=require('./habitat-survey');
const WildernessCamp=require('./wilderness-camp');
const FieldOpportunities=require('./public-field-opportunities');
const Wildlife=require('./wildlife-observation');
const ReedHarvest=require('./reed-harvest');
const TimePassage=require('./time-passage');
const CivilCalendar=require('./civil-calendar-evidence');
const FieldCompetition=require('./field-competition');
const PublicCompetitions=require('./public-competitions');
const FirstContact=require('./first-contact');
const ClinicCare=require('./clinic-care');
const PhysicianRescue=require('./physician-rescue');
const CriticalRehabilitation=require('./critical-rehabilitation');
const ConsciousCriticalReferral=require('./conscious-critical-referral');
const FieldCrafting=require('./field-crafting');
const NPCConversations=require('./npc-conversations');
const MaterialHandoffs=require('./material-handoffs');
const SocialFabric=require('./social-fabric');
const SocialService=require('./social-service');
const CivicPetitions=require('./civic-petitions');
const PublicHearings=require('./public-hearings');
const Mediation=require('./voluntary-mediation');
const EmergentGroups=require('./emergent-groups');
const StartingWorld=require('../world/starting-world');
const GroupInvitations=require('./group-invitations');
const Senses=require('./first-stage-senses');
const RiftAnchors=require('./rift-anchors');
const OriginFoundations=require('./beast-origin-foundations');
const SoulThreads=require('./soul-threading');
const PersonPresence=require('../world/person-presence');
const WildLives=require('../world/wild-lives');
const Creation=require('./creation-design');
const DesignResearch=require('./design-research');
const ResearchPublications=require('../world/research-publications');
const ResearchReplication=require('./research-replication');
const IndividualInnovations=require('../world/independent-innovations');
const EmergentHouseholds=require('../world/emergent-households');
const OriginRelatives=require('../world/origin-relatives');
const HouseholdWork=require('./household-work');
const LivedPlaces=require('../world/lived-places');
const GmCampaignOpening=require('../scripts/gm-campaign-opening');
const Cosmology=require('../world/cosmology-ledger');
const CausalHistory=require('../world/causal-history');
const PersonalAspect=require('./personal-aspect');
const CreationPrototype=require('./creation-prototype');
const RankDepth=require('./rank-depth');
const Lifepath=require('./mastery-lifepath');
const EmergentPeople=require('../world/emergent-people');
const IndependentLives=require('../world/independent-person-lives');
const SapientBeasts=require('../world/sapient-beast-persons');
// Bond events are historical claims, not free-repeatable resource operations.
// They can only consume an already-recorded witnessed incident in the save.
// Evidence authoring is deliberately NOT exposed by the rule request API.
function bondEvidence(s,params,kind,value){
 const id=params.evidenceId;
 if(typeof id!=='string'||!/^[a-z0-9][a-z0-9_-]{4,79}$/.test(id))
  throw Error('A previously recorded witnessed bond evidence ID is required');
 const evidence=s.table?.bondEvidence?.[id];
 if(!evidence||evidence.used||evidence.beastId!==params.beastId||
    evidence.kind!==kind||evidence[kind==='care'?'needs':'event']!==value)
  throw Error('No unused matching witnessed bond evidence in the saved ledger');
 if(typeof evidence.source!=='string'||evidence.source.trim().length<18)
  throw Error('Bond event requires recorded concrete observation and source');
 const now=s.world.minutes;
 C.int(evidence.worldMinute,'witnessed event minute',0);
 if(evidence.worldMinute>now)throw Error('Witnessed bond event is dated in the future');
 if(kind==='care'||(kind==='stability'&&['honoured_month','month_apart','fracture_week','over_capacity_week'].includes(value))){
  C.int(evidence.startMinute,'period start minute',0);
  C.int(evidence.endMinute,'period end minute',0);
  const required=(kind==='stability'&&['honoured_month','month_apart'].includes(value)?30:6)*1440;
  if(evidence.endMinute-evidence.startMinute<required||evidence.endMinute>now||
     evidence.worldMinute!==evidence.endMinute)
   throw Error('Recorded bond care or stability period has not actually elapsed');
 }
 if(kind==='care'){
  const previous=s.table?.bondCareEnd?.[params.beastId];
  if(previous!==undefined&&evidence.startMinute<previous)
   throw Error('Bond care evidence overlaps a previously counted sixday');
 }
 return evidence;
}
function spendBondEvidence(s,params,evidence,kind){
 evidence.used=true;
 evidence.usedAtMinute=s.world.minutes;
 if(kind==='care'){
  s.table.bondCareEnd||={};
  s.table.bondCareEnd[params.beastId]=evidence.endMinute;
 }
}
function dissolveBond(s,beastId,b){
 b.contract=null;
 s.player.partnerIds=(s.player.partnerIds||[]).filter(x=>x!==beastId);
 const beast=s.beasts?.[beastId];
 if(beast){beast.relationship='former partner';beast.consent=false;}
}
// A compact GM-facing *view* over existing witnessed interactions.
// No new personality, trust, consent, reputation, relationship or memory
// system. Every entry is already player-known through its original rule.
function knownPersonContext(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).length!==1||typeof p.npcId!=='string'||
    !/^[a-z0-9][a-z0-9:_-]{1,100}$/.test(p.npcId))
  throw Error('A person context request names only a real person ID, not a chosen disposition, promise or hidden fact');
 const id=p.npcId,w=Realm.peek(s),person=PersonPresence.identity(w,id),
  current=PersonPresence.localStatus(s,w).people
   .some(x=>x.npcId===id);
 const conversations=[
  ...NPCConversations.status(s,{}).knownConversations.filter(x=>x.npcId===id)
   .map(x=>({day:x.day,location:x.location,
    ...(x.asked?{question:x.asked}:{}),
    heard:x.heard,answerKind:x.answerKind||'authored-public-topic',
    source:x.source})),
  ...EmergentPeople.heardStatus(s,w).knownPeople.filter(x=>x.npcId===id)
   .map(x=>({day:x.day,location:x.lastMetAt,
    ...(x.asked?{question:x.asked}:{}),
    heard:x.heard,answerKind:x.answerKind||'witnessed-person-response',
    source:'personally-witnessed-local-conversation'}))
 ];
 const handoffs=MaterialHandoffs.status(s,{}).knownHandoffs
   .filter(x=>x.npcId===id).map(x=>({
    day:x.day,location:x.location,item:x.item,
    accepted:x.accepted,quantityMoved:x.quantityMoved,
    witnessHash:x.witnessHash
   }));
 const workOffers=EmergentPeople.localWorkOffersStatus(s,{npcId:id})
   .knownWorkOffers.map(x=>({
    offerId:x.offerId,day:x.day,location:x.location,purpose:x.purpose,
    accepted:x.accepted,state:x.state,completedWork:x.completedWork
   }));
 const assistedWork=EmergentPeople.assistanceStatus(s,{npcId:id})
   .personallyAssistedWork.map(x=>({
    day:x.day,location:x.site,agreed:x.agreed,
    skill:x.skill,ownResult:x.ownResult,
    ...(x.observed?{observed:x.observed}:{})
   }));
 const witnessedWork=EmergentPeople.witnessedWorkStatus(s,{npcId:id})
   .personallyWitnessedWork.map(x=>({
    day:x.day,location:x.site,observed:x.observed
   }));
 const personallyKnown=conversations.length+handoffs.length+
  workOffers.length+assistedWork.length+witnessedWork.length>0;
 if(!person||(!current&&!personallyKnown))
  return {known:false,presentHere:false,
   note:'No known or locally witnessed person with this identity. Do not reveal a remote private life or assume contact.'};
 return {known:true,npcId:id,name:person.name,
  profession:person.profession,presentHere:current,
  conversations:conversations.slice(-25),
  handoffs:handoffs.slice(-25),
  workOffers:workOffers.slice(-25),
  assistedWork:assistedWork.slice(-25),
  witnessedWork:witnessedWork.slice(-25),
  note:'Only prior player-witnessed exchanges and currently visible identity. Culture and occupation do not determine beliefs, hidden motives, trust or consent. An accepted item is not an agreement; an old work offer is not a new promise.'};
}
function act(s,{system,operation,params={}}={}){
 E.verifyMechanicsVersion(s);
 if(!params||typeof params!=='object'||Array.isArray(params))throw Error('Invalid rule parameters');
 // In a truly entered foreign plane the mortal world.location is only the
 // retained return anchor. It is NOT permission to trade, travel, sleep,
 // study wildlife or interact with people who are still at that anchor.
 if((s.table?.realm?.riftWalk?.active||
   s.world?.planeId&&s.world.planeId!=='mortal')&&
   !['rift.realmStatus','rift.realmReturn','character.status',
     'power.status','discipline.status'].includes(`${system}.${operation}`))
  throw Error('Actually inside a selected foreign plane: ordinary mortal-world actions require a genuine return first');
 switch(`${system}.${operation}`){
  case 'core.check':return {check:SceneCheck.perform(s,params)};
  case 'core.prepareSceneCheck':return SceneCheck.prepare(s,params);
   case 'core.localCheck':return SceneCheck.resolveLocal(s,params);
  // A witnessed, informal orchard-game attempt: the GM established the
  // place and instructions in play; the engine alone draws and records the
  // player's die and derives a modest, visible physical outcome.
  // This is not a rated competition, skill-award shortcut, or NPC contest.
  case 'core.stoneSkip':{
   if(Object.keys(params).length!==0)throw Error('A stone-skip throw takes no caller-selected modifier, result or target');
   if(s.world.location!=='tansyhook_crossing'||s.battle||s.encounter)
    throw Error('The witnessed stone-skipping scene at Tansyhook Crossing must be current and uncontested');
   const dex=C.int(s.player.attributes.dex,'earned Dexterity',1,30);
   const survival=C.int(s.player.skills.survival?.rank,'earned Survival rank',0,5);
   const modifier=Math.floor((dex-10)/2)+survival*2;
   const check=C.check(s,{modifier,dc:12,label:'Maddoc stone-skipping throw',risky:false});
   const skips=check.total<8?0:check.total<11?1:check.total<15?2:check.total<19?3:check.total<23?4:5;
   const beforeMinute=s.world.minutes;
   E.advance(s,2);
   W.finalizeTime(s,beforeMinute);
   Unified.sync(s,{source:'legacy'});
   s.table||={};s.table.casualGames||={};
   s.table.casualGames.stoneSkipping||=[];
   const attempt={placeId:'tansyhook_crossing',startMinute:beforeMinute,
    endMinute:s.world.minutes,skips,roll:check.roll,modifier:check.modifier,
    total:check.total,dc:check.dc, noItemOrPrize:true, noOpponentRoll:true};
   s.table.casualGames.stoneSkipping.push(attempt);
   if(s.table.casualGames.stoneSkipping.length>40)s.table.casualGames.stoneSkipping.shift();
   C.event(s,'story','Maddoc made one witnessed stone-skipping attempt at Tansyhook Crossing.',attempt);
   return {skips,check,elapsedMinutes:2,comparison:{tessa:3,bram:4},
    noPrize:true,noSkillAward:true, noNPCConsentInferred:true};
  }

  case 'character.initialize':return {profileCreated:!!Character.ensure(s),attributesPreserved:true};
  case 'character.status':return Character.publicStatus(s);
  case 'character.assessPotential':return Character.assess(s,params);
  case 'discipline.status':return Disciplines.status(s);
  case 'power.status':return PowerOverview.read(s);
  case 'cross.qiManaStatus':return require('./cross-discipline-coherence').status(s);
  case 'cross.npcWardCalibrate':return require('./independent-original-cross-coherence').experiment(s,params,true);
  case 'cross.npcQiManaExperiment':return require('./independent-original-cross-coherence').experiment(s,params);
  case 'cross.qiManaExperiment':return require('./cross-discipline-coherence').experiment(s,params);
  case 'cross.wardInterfaceStatus':return require('./cross-ward-interface').status(s);
  case 'cross.wardCalibrate':return require('./cross-ward-interface').calibrate(s,params);
  case 'specialist.sigilStatus':return require('./specialist-rune-sigils').status(s);
  case 'specialist.sigilInscribe':return require('./specialist-rune-sigils').inscribe(s,params);
  case 'specialist.sigilActivate':return require('./specialist-rune-sigils').activate(s,params);
  case 'specialist.formationStatus':return require('./specialist-formation-mastery').status(s);
  case 'specialist.formationBuild':return require('./specialist-formation-mastery').form(s,params);
  case 'specialist.alchemyStatus':return require('./specialist-alchemy-bioassay').status(s);
  case 'specialist.alchemyAssay':return require('./specialist-alchemy-bioassay').assay(s,params);
  case 'specialist.alchemyRefine':return require('./specialist-alchemy-bioassay').refine(s,params);
  case 'specialist.weaponStatus':return require('./specialist-weapon-intent').status(s);
  case 'specialist.weaponPractice':return require('./specialist-weapon-intent').practice(s,params);
  case 'specialist.healingIntentStatus':return require('./specialist-healing-intent').status(s);
  case 'specialist.healingIntentTreat':return require('./specialist-healing-intent').treat(s,params);
  case 'specialist.wetlandStatus':return require('./specialist-elemental-wetland').status(s);
  case 'specialist.wetlandExposure':return require('./specialist-elemental-wetland').exposure(s,params);
  case 'origin.researchStatus':return OriginFoundations.status(s);
  case 'origin.mapPattern':return OriginFoundations.mapPattern(s,params);
  case 'origin.screenCompatibility':return OriginFoundations.screening(s,params);
  case 'origin.npcIntegrationStage':return require('./independent-original-origin-integration').work(s,params);
  case 'origin.npcIntegrationCare':return require('./independent-original-origin-integration').care(s,params);
  case 'origin.npcLineageScreen':return require('./independent-original-origin-research').screen(s,params);
  case 'origin.npcLineageMap':return require('./independent-original-origin-research').work(s,params);
  case 'origin.lineageMap':return require('./beast-origin-lineage').map(s,params);
  case 'origin.lineageScreen':return require('./beast-origin-lineage').screen(s,params);
  case 'origin.lineageStatus':return require('./beast-origin-lineage').status(s);
  case 'origin.lineageIntegrate':return require('./beast-origin-integration').stage(s,params);
  case 'origin.lineageIntegrationStatus':return require('./beast-origin-integration').status(s);
  case 'origin.lineageCare':return require('./beast-origin-integration').care(s,params);
  case 'origin.npcLineageFooting':return require('./independent-original-physical-footing').attempt(s,params,'origin');
  case 'origin.lineageFooting':return require('./beast-origin-integration').prepareFooting(s,params);
  case 'arcane.sparkStudy':return Spark.learn(s,params);
  case 'arcane.sparkStatus':return Spark.status(s,params);
  case 'arcane.wardStudy':return ArcaneWard.study(s,params);
  case 'arcane.wardStatus':return ArcaneWard.status(s,params);
  case 'arcane.dualChannelStatus':return DualArcane.status(s,params);
  case 'arcane.circleWork':return Disciplines.arcaneCircleWork(s,params);
  case 'arcane.matrixStatus':return Disciplines.matrixStatus(s);
  case 'arcane.matrixWork':return Disciplines.matrixWork(s,params);
  case 'arcane.structuralControl':return require('./arcane-structural-control').work(s,params);
  case 'arcane.structuralControlStatus':return require('./arcane-structural-control').status(s);
  case 'arcane.latticeWork':return require('./arcane-early-capability').latticeWork(s,params);
  case 'arcane.latticeStatus':return require('./arcane-early-capability').permanent(s).circleLattice??{points:0,required:3,earned:null,noNewCircleOrSpell:true};
  case 'arcane.dynamicStatus':return require('./arcane-dynamic-architecture').status(s);
  case 'arcane.dynamicMap':return require('./arcane-dynamic-architecture').map(s,params);
  case 'arcane.dynamicWork':return require('./arcane-dynamic-architecture').work(s,params);
  case 'arcane.dynamicRepair':return require('./arcane-dynamic-architecture').repair(s,params);
  case 'arcane.dynamicComplete':return require('./arcane-dynamic-architecture').complete(s,params);
  case 'arcane.formulaStatus':return require('./arcane-spell-grammar').status(s);
  case 'arcane.formulaMap':return require('./arcane-spell-grammar').map(s,params);
  case 'arcane.formulaLearn':return require('./arcane-spell-grammar').learn(s,params);
  case 'arcane.formulaCast':return require('./arcane-spell-grammar').cast(s,params);
  case 'arcane.formulaRepair':return require('./arcane-spell-grammar').repair(s,params);
  case 'arcane.npcStructuralControl':return require('./independent-original-higher-architectures').controlWork(s,params);
  case 'arcane.npcNetworkOpportunity':return require('./independent-arcane-network-opportunities').record(s,params);
  case 'arcane.networkResearchReference':return require('../world/arcane-network-research-references').record(s,params);
  case 'arcane.withdrawNetworkResearchReference':return require('../world/arcane-network-research-references').withdraw(s,params);
  case 'arcane.npcLawOpportunity':return require('./independent-arcane-law-opportunities').record(s,params);
  case 'arcane.lawResearchReference':return require('../world/arcane-law-research-references').record(s,params);
  case 'arcane.withdrawLawResearchReference':return require('../world/arcane-law-research-references').withdraw(s,params);
  case 'arcane.npcAstralOpportunity':return require('./independent-arcane-astral-opportunities').record(s,params);
  case 'arcane.astralResearchReference':return require('../world/arcane-astral-research-references').record(s,params);
  case 'arcane.withdrawAstralResearchReference':return require('../world/arcane-astral-research-references').withdraw(s,params);
  case 'arcane.npcTissueOpportunity':return require('./independent-arcane-tissue-opportunities').record(s,params);
  case 'arcane.personalClinicalResearch':return require('../world/arcane-personal-clinical-research').record(s,params);
  case 'arcane.withdrawPersonalClinicalResearch':return require('../world/arcane-personal-clinical-research').withdraw(s,params);
  case 'arcane.npcFieldOpportunity':return require('./independent-arcane-field-opportunities').record(s,params);
  case 'arcane.fieldResearchStation':return require('../world/arcane-field-research-sites').record(s,params);
  case 'arcane.withdrawFieldResearchStation':return require('../world/arcane-field-research-sites').withdraw(s,params);
  case 'arcane.npcHigherWork':return require('./independent-original-higher-architectures').work(s,params,'arcane');
  case 'arcane.higherStatus':return require('./arcane-higher-circles').status(s);
  case 'arcane.higherMap':return require('./arcane-higher-circles').map(s,params);
  case 'arcane.higherWork':return require('./arcane-higher-circles').work(s,params);
  case 'arcane.higherRepair':return require('./arcane-higher-circles').repair(s,params);
  case 'arcane.higherComplete':return require('./arcane-higher-circles').complete(s,params);
  case 'meridian.qiStrikeStudy':return QiStrike.learn(s,params);
  case 'meridian.qiStrikeStatus':return QiStrike.status(s,params);
  case 'meridian.circulationWork':return require('./meridian-player-circulation').work(s,params);
  case 'meridian.circulationStatus':return require('./meridian-player-circulation').status(s);
  case 'meridian.npcCirculationWork':return require('./independent-meridian-circulation').work(s,params);
  case 'discipline.practice':return Disciplines.practice(s,params);
   case 'discipline.methodLearn':return require('./cultivation-methods').learn(s,params);
   case 'discipline.methodPractice':return require('./cultivation-methods').practice(s,params);
   case 'discipline.methodStatus':return require('./cultivation-methods').status(s,params);
  case 'discipline.npcEarlyPreparation':return require('./independent-original-discipline-preparation').practice(s,params);
  case 'discipline.npcArcaneCoreIgnition':return require('./independent-original-arcane-core').practice(s,params);
  case 'discipline.npcOriginalFirstMilestone':return require('./independent-original-first-milestones').practice(s,params);
  case 'discipline.npcMeridianPractice':return Disciplines.npcMeridianPractice(s,params);
  case 'discipline.npcMeridianStageOneRite':return Disciplines.npcMeridianStageOneRite(s,params);
   case 'discipline.practiceDifficulty':return Disciplines.difficultyPreview(s,params);
  case 'discipline.breakthrough':return Disciplines.breakthrough(s,params);
  case 'body.organStatus':return Disciplines.organStatus(s);
  case 'body.organWork':return Disciplines.organWork(s,params);
  case 'body.nerveStatus':return require('./body-nerve-sense').status(s);
  case 'body.npcNerveWork':return require('./independent-original-body-nerve-sense-four').work(s,params);
  case 'body.npcLivingPhysiqueWork':return require('./independent-original-body-living-physiques').work(s,params);
  case 'body.npcAdaptiveAssume':return require('./independent-original-body-living-physiques').assume(s,params);
  case 'body.npcAdaptiveRelease':return require('./independent-original-body-living-physiques').release(s,params);
  case 'body.nerveMap':return require('./body-nerve-sense').map(s,params);
  case 'body.nerveExtend':return require('./body-nerve-sense').extend(s,params);
  case 'body.nervePractice':return require('./body-nerve-sense').practice(s,params);
  case 'body.nerveRepair':return require('./body-nerve-sense').repair(s,params);
  case 'body.nerveComplete':return require('./body-nerve-sense').finish(s,params);
  case 'body.physiqueStatus':return require('./body-living-physiques').status(s);
  case 'body.physiqueMap':return require('./body-living-physiques').map(s,params);
  case 'body.physiqueWork':return require('./body-living-physiques').work(s,params);
  case 'body.physiqueCare':return require('./body-living-physiques').care(s,params);
  case 'body.physiqueComplete':return require('./body-living-physiques').complete(s,params);
  case 'body.physiqueRepeat':return require('./body-living-physiques').repeat(s,params);
  case 'body.physiqueAssume':return require('./body-living-physiques').assume(s,params);
  case 'body.physiqueRelease':return require('./body-living-physiques').release(s,params);
  case 'body.physiqueSustain':return require('./body-living-physiques').sustain(s,params);
  case 'body.physiqueTissueMap':return require('./body-living-physiques').tissueMap(s,params);
  case 'body.physiqueTissueWork':return require('./body-living-physiques').tissueWork(s,params);
  case 'body.physiqueTissueCare':return require('./body-living-physiques').tissueCare(s,params);
  case 'body.npcPhysiqueTissueFooting':return require('./independent-original-physical-footing').attempt(s,params,'body');
  case 'body.physiqueTissueFooting':return require('./body-living-physiques').tissueFooting(s,params);
  case 'meridian.gatePractice':return Disciplines.gatePractice(s,params);
  case 'meridian.seaStatus':return Disciplines.seaStatus(s);
  case 'meridian.seaWork':return Disciplines.seaWork(s,params);
  case 'meridian.livingWebStatus':return require('./meridian-living-anatomy').status(s);
  case 'meridian.livingWebMap':return require('./meridian-living-anatomy').mapRoute(s,params);
  case 'meridian.livingWebWork':return require('./meridian-living-anatomy').work(s,params);
  case 'meridian.livingWebTreat':return require('./meridian-living-anatomy').treat(s,params);
  case 'meridian.livingWebComplete':return require('./meridian-living-anatomy').completeWeb(s,params);
  case 'meridian.intentStatus':return require('./meridian-living-intent').status(s);
  case 'meridian.intentMap':return require('./meridian-living-intent').map(s,params);
  case 'meridian.intentPractice':return require('./meridian-living-intent').practice(s,params);
  case 'meridian.intentEmbody':return require('./meridian-living-intent').embody(s,params);
  case 'meridian.physiqueStatus':return require('./meridian-physique-integration').status(s);
  case 'meridian.physiqueMap':return require('./meridian-physique-integration').register(s,params);
  case 'meridian.physiqueWork':return require('./meridian-physique-integration').work(s,params);
  case 'meridian.physiqueComplete':return require('./meridian-physique-integration').finish(s,params);
  case 'meridian.physiqueResonance':return require('./meridian-physique-capability').resonanceWork(s,params);
  case 'meridian.domainStatus':return require('./meridian-living-domain').status(s);
  case 'meridian.domainMap':return require('./meridian-living-domain').map(s,params);
  case 'meridian.domainPractice':return require('./meridian-living-domain').practice(s,params);
  case 'meridian.domainForm':return require('./meridian-living-domain').form(s,params);
  case 'meridian.domainPulse':return require('./meridian-living-domain').pulse(s,params);
  case 'meridian.constitutionStatus':return require('./meridian-transcendent-constitution').status(s);
  case 'meridian.constitutionMap':return require('./meridian-transcendent-constitution').map(s,params);
  case 'meridian.constitutionPractice':return require('./meridian-transcendent-constitution').practice(s,params);
  case 'meridian.constitutionForm':return require('./meridian-transcendent-constitution').form(s,params);
  case 'meridian.constitutionCare':return require('./meridian-transcendent-constitution').care(s,params);
  case 'core.opposed':throw Error('Direct opposed rolls are not playable without independently witnessed participants, fixed skills and a precommitted contest');
  case 'core.contestForce':throw Error('Direct force contests are not playable without sourced combatants, established magnitudes and scene prerequisites');
  case 'combat.begin':return CombatProvenance.begin(s,params);
  case 'combat.sceneStatus':return Encounter.sceneStatus(s,params);
  case 'combat.exchange':return Encounter.exchange(s,params);
  case 'combat.register':throw Error('Raw combatant registration is not a playable action; only an established assessed encounter may register participants');
  case 'health.ensurePlayer':return Unified.ensurePlayer(s);
  case 'health.witnessedNpcNightSleep':return Unified.witnessedNpcNightSleep(s,params);
  case 'health.npcVisitorNightSleep':return require('./independent-original-visitor-night-rest').rest(s,params);
  case 'health.npcVisitorNightStatus':return require('./independent-original-visitor-night-rest').status(s,params);
  case 'bond.npcVisitorBeastRefuge':return require('./independent-sapient-visitor-welfare').rest(s,params);
  case 'bond.npcVisitorBeastWelfareStatus':return require('./independent-sapient-visitor-welfare').beastStatus(s,params);
  case 'bond.npcVisitorRationReadiness':return require('./independent-visitor-ration-trade').status(s,params);
  case 'bond.npcVisitorRationPurchase':return require('./independent-visitor-ration-trade').buy(s,params);
  case 'bond.npcVisitorTravelEnvironment':return require('./independent-sapient-terrestrial-environment').assessment(s,params);
  case 'bond.npcVisitorBalmReadiness':return require('./independent-visitor-light-wound-balm').readiness(s,params);
  case 'bond.npcVisitorBalmSelfCare':return require('./independent-visitor-light-wound-balm').treat(s,params);
  case 'bond.npcVisitorClinicReadiness':return require('./independent-visitor-serious-clinic-consult').readiness(s,params);
  case 'bond.npcVisitorClinicConsult':return require('./independent-visitor-serious-clinic-consult').consult(s,params);
  case 'bond.npcVisitorFootingReadiness':return require('./independent-sapient-terrestrial-footing').readiness(s,params);
  case 'bond.npcVisitorFootingObstacle':return require('./independent-sapient-terrestrial-footing').resolve(s,params);
  case 'bond.npcVisitorFoodReadiness':return require('./independent-visitor-sapient-food-offer').readiness(s,params);
  case 'bond.npcVisitorFoodOffer':return require('./independent-visitor-sapient-food-offer').offer(s,params);
  case 'bond.npcVisitorDietReadiness':return require('./independent-visitor-sapient-diet-plan').readiness(s,params);
  case 'bond.npcVisitorDietDiscussion':return require('./independent-visitor-sapient-diet-plan').discuss(s,params);
  case 'health.linkWitnessedHuman':return Unified.linkWitnessedHuman(s,params);
  case 'health.migrateLegacy':return LegacyInjury.migrate(s,params);
  case 'health.linkBeast':throw Error('Beast combatant measurements must come from the current saved individual combat assessment via combat.begin');
  case 'health.status':return Unified.status(s);
  case 'world.pursuitStatus':return require('./tactical-pursuit').status(s);
  case 'world.woundedWildStatus':return require('./tactical-wildlife-condition').publicLocal(s,params);
  // Earlier P4 patient-case readers and writers are archival only.
  // General GM mechanics, not a closed medical-referral story graph,
  // support any future grounded situation.
  case 'world.pursuitObserve':return require('./tactical-pursuit').observe(s,params);
  case 'world.pursuitRoute':return require('./tactical-pursuit').route(s,params);
  case 'health.companionFollowupStatus':return require('./tactical-companion-followup').status(s,params);
  case 'health.companionFollowup':return require('./tactical-companion-followup').followup(s,params);
  case 'health.companionRehabilitationStatus':return require('./tactical-companion-rehabilitation').status(s,params);
  case 'health.companionRehabilitate':return require('./tactical-companion-rehabilitation').complete(s,params);
  case 'health.companionSpecialistCourseStatus':return require('./tactical-companion-specialist-course').status(s,params);
  case 'health.companionSpecialistCourse':return require('./tactical-companion-specialist-course').complete(s,params);
  case 'health.companionSpecialistStatus':return require('./tactical-companion-specialist').status(s,params);
  case 'health.companionSpecialistConsult':return require('./tactical-companion-specialist').consult(s,params);
  case 'health.severeTransportStatus':return require('./tactical-severe-transport').status(s,params);
  case 'health.severeTransport':return require('./tactical-severe-transport').transport(s,params);
  case 'health.companionEvacuationStatus':return require('./tactical-companion-evacuation').status(s,params);
  case 'health.companionEvacuate':return require('./tactical-companion-evacuation').rescue(s,params);
  case 'health.companionJourneyStatus':return require('./tactical-companion-journey').status(s,params);
  case 'health.companionJourney':return require('./tactical-companion-journey').travel(s,params);
  case 'health.companionReturnStatus':return require('./tactical-partner-retrieval').status(s,params);
  case 'health.companionReturn':return require('./tactical-partner-retrieval').escort(s,params);
  case 'health.companionCareStatus':return require('./tactical-companion-care').status(s,params);
  case 'health.companionLightBalm':return require('./tactical-companion-care').treat(s,params);
  case 'health.clinicIntake':return ClinicCare.intake(s,params);
  case 'health.clinicRecover':return ClinicCare.recover(s,params);
  case 'health.clinicStatus':return ClinicCare.status(s,params);
  case 'health.physicianRescue':return PhysicianRescue.attend(s,params);
  case 'health.rescueStatus':return PhysicianRescue.status(s,params);
  case 'health.criticalReferral':return ConsciousCriticalReferral.prepare(s,params);
  case 'health.criticalStatus':return CriticalRehabilitation.status(s,params);
  case 'health.criticalCare':return CriticalRehabilitation.criticalCare(s,params);
  case 'health.criticalRehab':return CriticalRehabilitation.rehabilitation(s,params);
  case 'health.criticalFollowup':return CriticalRehabilitation.followup(s,params);
  case 'health.findShelter':return WildernessCamp.find(s,params);
  case 'health.shelterStatus':return Unified.shelterStatus(s);
  case 'health.sleep':return Unified.sleep(s,params);
  case 'health.balm':return Unified.balm(s);
  case 'creation.evaluate':return Creation.evaluate(s,params);
  case 'creation.appraiseSourcedMaterial':return require('./material-discovery').appraise(s,params);
  case 'creation.releaseSourcedMaterial':return require('./material-discovery').release(s,params);
  case 'creation.materialStatus':return require('./material-discovery').status(s,params);
  case 'creation.draft':return Creation.draft(s,params);
  case 'creation.status':return Creation.status(s,params);
  case 'creation.personalStatus':return Creation.personalStatus(s,params);
  case 'creation.personalDevelop':return Creation.developPersonal(s,params);
  case 'creation.personalUse':return Creation.usePersonal(s,params);
  case 'creation.personalRevert':return Creation.revertPersonal(s,params);
  case 'creation.aspectStatus':return PersonalAspect.status(s,params);
  case 'creation.prototype':return CreationPrototype.build(s,params);
  case 'creation.calibrate':return CreationPrototype.calibrate(s,params);
  case 'creation.measure':return CreationPrototype.measure(s,params);
  case 'creation.prototypeStatus':return CreationPrototype.status(s,params);
  case 'rankings.detail':return RankDepth.status(s,params);
  case 'rankings.practice':return Lifepath.practice(s,params);
  case 'rankings.bridge':return Lifepath.bridge(s,params);
  case 'creation.repair':return CreationPrototype.repair(s,params);
  case 'craft.fieldPoultice':return FieldCrafting.craft(s,params);
  case 'craft.status':return FieldCrafting.status(s,params);
  case 'craft.productionHistory':return require('./physical-production-ledger').status(s,params);
  case 'material.offerToPerson':return require('./independent-material-custody').offer(s,params);
   case 'material.manuscriptAction':return require('./independent-material-custody').manuscriptAction(s,params);
   case 'material.manuscriptStatus':return require('./independent-material-custody').manuscriptStatus(s,params);
  case 'gear.offers':return Equipment.offers(s,params);
  case 'gear.inquire':return Equipment.inquire(s,params);
  case 'gear.purchase':return Equipment.purchase(s,params);
  case 'gear.equip':return Equipment.equip(s,params);
  case 'gear.unequip':return Equipment.unequip(s,params);
  case 'gear.giveWeaponToPerson':return Equipment.giveWeaponToPerson(s,params);
  case 'gear.status':return Equipment.status(s,params);
  case 'economy.spend':return Unified.spend(s,params);
  case 'combat.attack':
   if(params.castingDC!=null||params.manaCost!=null)
    throw Error('Spell attacks require verified learned abilities, Circle geometry, costs and casting prerequisites');
   throw Error('Direct attack calculations are not playable combat actions; use verified combat.exchange with established weapon or technique evidence');
  case 'combat.newRound':throw Error('Round advancement is controlled by the verified combat.exchange, not a direct free action');
  case 'combat.recover':throw Error('Direct combat recovery is not a legal encounter action; a sourced in-round recovery route is not yet implemented');
  case 'combat.rest':throw Error('Direct wound rest is disabled; use source-verified healing and real elapsed rest time');
  case 'combat.status':return {combatant:params.id==='player'?Combat.publicCombatant(Combat.get(s,'player')):Combat.observedCombatant(Combat.get(s,params.id))};
  case 'core.castAttack':throw Error('Raw spell attack calculations are not playable spells. The private chat casting route requires source-verified learned abilities, geometry, costs and prerequisites');
  case 'core.wardHit':throw Error('Direct Ward depletion without a resolved attack is not a playable Project operation; use the wound combat resolver');
  case 'soul.perceptionStatus':return Senses.soulStatus(s,params);
  case 'soul.threadStatus':return SoulThreads.status(s);
  case 'soul.threadWork':return SoulThreads.work(s,params);
  case 'soul.latticeStatus':return require('./soul-resonance-lattice').status(s);
  case 'soul.latticeMap':return require('./soul-resonance-lattice').plan(s,params);
  case 'soul.latticePractice':return require('./soul-resonance-lattice').practice(s,params);
  case 'soul.latticeRepair':return require('./soul-resonance-lattice').repair(s,params);
  case 'soul.latticeComplete':return require('./soul-resonance-lattice').complete(s,params);
  case 'soul.npcPerceive':return require('./independent-original-higher-architectures').perceive(s,params);
  case 'soul.npcHigherWork':return require('./independent-original-higher-architectures').work(s,params,'soul');
  case 'soul.npcSelfStabilize':return require('./independent-original-higher-architectures').application(s,params,'healing');
  case 'soul.npcSelfImprint':return require('./independent-original-higher-architectures').application(s,params,'imprint');
  case 'soul.npcSelfImprintRevoke':return require('./independent-original-higher-architectures').application(s,params,'revoke');
  case 'soul.npcDomainPulse':return require('./independent-original-higher-architectures').application(s,params,'pulse');
  case 'soul.higherStatus':return require('./soul-higher-architecture').status(s);
  case 'soul.higherMap':return require('./soul-higher-architecture').map(s,params);
  case 'soul.higherPractice':return require('./soul-higher-architecture').practice(s,params);
  case 'soul.higherRepair':return require('./soul-higher-architecture').repair(s,params);
  case 'soul.higherComplete':return require('./soul-higher-architecture').complete(s,params);
  case 'soul.ethicalStatus':return require('./soul-ethical-applications').status(s);
  case 'soul.selfStabilize':return require('./soul-ethical-applications').stabilize(s,params);
  case 'soul.selfImprint':return require('./soul-ethical-applications').imprint(s,params);
  case 'soul.selfImprintRevoke':return require('./soul-ethical-applications').revoke(s,params);
  case 'soul.domainPulse':return require('./soul-ethical-applications').pulse(s,params);
  case 'soul.perceive':return Senses.perceive(s,params);
  case 'rift.senseStatus':return Senses.riftStatus(s,params);
  case 'rift.sense':return Senses.senseRift(s,params);
  case 'rift.anchorStatus':return RiftAnchors.status(s);
  case 'rift.anchorWork':return RiftAnchors.mark(s,params);
  case 'rift.orient':return RiftAnchors.orient(s,params);
  case 'rift.npcOrient':return require('./independent-original-rift-anchor-applications').orient(s,params);
  case 'rift.npcSense':return require('./independent-original-rift-anchor-applications').sense(s,params);
  case 'rift.npcFoldStep':return require('./independent-original-rift-local-spatial').fold(s,params);
  case 'rift.npcWeaveBoundary':return require('./independent-original-rift-local-spatial').weave(s,params);
  case 'rift.foldStatus':return require('./rift-fold-step').status(s);
  case 'rift.foldStep':return require('./rift-fold-step').fold(s,params);
  case 'rift.weaveStatus':return require('./rift-boundary-weaving').status(s);
  case 'rift.weaveBoundary':return require('./rift-boundary-weaving').weave(s,params);
  case 'rift.npcBoundaryDomain':return require('./independent-original-rift-boundary-domain').form(s,params);
  case 'rift.npcRealmPrepare':return require('./independent-original-rift-realm-walking').prepare(s,params);
  case 'rift.npcRealmEnter':return require('./independent-original-rift-realm-walking').enter(s,params);
  case 'rift.npcRealmReturn':return require('./independent-original-rift-realm-walking').returnToAnchor(s,params);
  case 'rift.npcPocketTransfer':return require('./independent-original-rift-local-spatial').transfer(s,params);
  case 'rift.npcPocketBuild':return require('./independent-original-rift-local-spatial').pocket(s,params);
  case 'rift.npcAdaptExposure':return require('./independent-original-rift-local-spatial').adaptation(s,params);
  case 'rift.pocketStatus':return require('./rift-pocket-architecture').status(s);
  case 'rift.pocketBuild':return require('./rift-pocket-architecture').build(s,params);
  case 'rift.pocketTransfer':return require('./rift-pocket-architecture').transfer(s,params);
  case 'rift.adaptationStatus':return require('./rift-adaptation').status(s);
  case 'rift.adaptExposure':return require('./rift-adaptation').expose(s,params);
  case 'rift.realmStatus':return require('./rift-realm-walking').status(s);
  case 'rift.realmPrepare':return require('./rift-realm-walking').prepare(s,params);
  case 'rift.realmEnter':return require('./rift-realm-walking').enter(s,params);
  case 'rift.realmReturn':return require('./rift-realm-walking').returnToAnchor(s,params);
  case 'rift.domainStatus':return require('./rift-boundary-domain').status(s);
  case 'rift.domainForm':return require('./rift-boundary-domain').form(s,params);
  case 'world.realmInit':return {world:Realm.ensure(s).version,...Realm.synopsis(s)};
  case 'world.realmStatus':return Realm.publicStatus(s);
  case 'world.startingWorld':return StartingWorld.status(s,params);
  case 'world.governmentStatus':return Realm.publicGovernment(s,params);
  case 'world.localRightsContext':return require('../world/government-offices').localRightsContext(s,params);
  case 'world.realmOverview':return Realm.synopsis(s);
  case 'world.atlas':return Realm.publicAtlas(s,params);
  case 'world.heritage':return WorldPractice.publicLore(s,params);
  case 'world.culturalPracticeStatus':return WorldPractice.workStatus(s,params);
  case 'world.npcRecognisedGuidance':return WorldPractice.recognisedGuidance(s,params);
  case 'world.npcAffiliatedGuidance':return WorldPractice.affiliatedGuidance(s,params);
  case 'world.npcRecognisedOffer':return WorldPractice.recognisedOffer(s,params);
  case 'world.npcCivicPractice':return require('./independent-original-civic-practice').practice(s,params);
  case 'world.culturalPractice':return WorldPractice.practice(s,params);
  case 'world.calendar':return Realm.calendar(s);
  case 'world.setCalendar':return CivilCalendar.anchor(s,params);
  case 'world.news':return Realm.publicNews(s,params);
  case 'world.foreignCourierHistory':return Realm.foreignCourierHistory(s,params);
  case 'world.market':return Realm.publicEconomy(s,params);
  case 'world.harvestReeds':return ReedHarvest.harvest(s,params);
  case 'world.gatherMaterial':return ReedHarvest.gather(s,params);
  case 'world.replantMaterial':return ReedHarvest.replant(s,params);
  case 'world.plantingStatus':return ReedHarvest.plantingStatus(s,params);
  case 'world.habitatSurvey':return HabitatSurvey.prepare(s,params);
  case 'world.habitatSurveyStatus':return HabitatSurvey.status(s,params);
  case 'opportunity.board':return FieldOpportunities.board(s,params);
  case 'opportunity.status':return FieldOpportunities.publicStatus(s,params);
  case 'opportunity.interest':return FieldOpportunities.interest(s,params);
  case 'opportunity.file':return FieldOpportunities.file(s,params);
  case 'world.historyStatus':return CausalHistory.status(s,params);
  case 'world.historyRecordEvent':return CausalHistory.recordEvent(s,params);
  case 'world.historyInterpret':return CausalHistory.interpret(s,params);
  case 'world.historyEffect':return CausalHistory.effect(s,params);
  case 'world.cosmologyStatus':return Cosmology.status(s,params);
  case 'world.cosmologyAuthorPlane':return Cosmology.authorPlane(s,params);
  case 'world.cosmologyRecordFact':return Cosmology.recordFact(s,params);
  case 'world.cosmologyAuthorBoundary':return Cosmology.authorBoundary(s,params);
  case 'world.cosmologyObserveBoundary':return Cosmology.observeBoundary(s,params);
  case 'world.cosmologyBoundaryStatus':return Cosmology.boundaryStatus(s,params);
  case 'world.authorOpening':return GmCampaignOpening.apply(s,params);
  case 'world.gmComplianceStatus':return require('../scripts/gm-compliance').brief(s,params);
  case 'world.gmSceneAudit':return require('../scripts/gm-compliance').audit(s,params);
  case 'world.placeStatus':return LivedPlaces.status(s,params);
  case 'world.foundSettlement':return require('../world/settlement-foundations').found(s,params);
  case 'world.settlementStatus':return require('../world/settlement-foundations').status(s,params);
  case 'world.visitSettlementSite':return require('../world/settlement-foundations').visit(s,params);
  case 'social.speakSettlementResident':return require('../world/settlement-foundations').speak(s,params);
  case 'world.establishPlace':return LivedPlaces.establish(s,params);
  case 'world.recordPlaceNote':return LivedPlaces.note(s,params);
  case 'world.travelTo':return LivedPlaces.travel(s,params);
  case 'world.fieldTaxonSighting':{
   if(Object.keys(params).length)
    throw Error('A natural wildlife sighting cannot choose a species, individual, encounter odds, grade, time or outcome');
   if(s.encounter||s.battle)
    throw Error('Finish the current encounter before looking for unrelated wild individuals');
   const here=require('../world/lived-places').location(s);
   const built=E.LOCATIONS[s.world.location];
   if(!here&&(!built||!built.spawns?.length))
    throw Error('An actual accessible habitat is required for new wildlife encounters');
   if(here?.biome==='settlement'&&!built?.spawns?.length)
    throw Error('A settlement street is not by itself a wild habitat; visit a genuine ecological edge');
   const old=s.world.minutes;
   const v=Realm.observe(s,{minutes:30,
    source:'Direct field observation of independently living local fauna'});
   W.finalizeTime(s,old);
   Unified.sync(s,{source:'legacy'});
   return {...v,noForcedEncounter:true,noChosenSpecies:true};
  }
  case 'world.observe':return Wildlife.observe(s,params);
  case 'world.gmWildWitness':return require('../world/gm-wild-individuals').witnessed(s,params);
  case 'world.gmWildCharacterise':return require('../world/gm-wild-individuals').characterise(s,params);
  case 'world.gmWildEngage':return require('../world/gm-wild-individuals').engage(s,params);
  case 'world.gmWildStatus':return require('../world/gm-wild-individuals').status(s,params);
  case 'world.sceneContinuityStatus':return require('../scripts/scene-continuity').status(s,params);
  case 'world.watchWildBeast':return WildLives.watch(s,params);
  case 'world.giveWildSpace':return WildLives.giveSpace(s,params);
  case 'world.offerWildFood':return WildLives.offerFood(s,params);
  case 'world.wildBehaviourStatus':return WildLives.status(s,params);
  case 'world.wildMemoriesStatus':return WildLives.memories(s,params);
  case 'world.seekKnownWildBeast':return WildLives.track(s,params);
  case 'world.sightingStatus':return Wildlife.status(s,params);
  case 'world.species':return Realm.knownTaxon(s,params);
  case 'world.speciesBiologyStatus':return require('../world/bestiary').bioStatus(s,params);
  case 'world.speciesBiologyAuthor':return require('../world/bestiary').bioAuthor(s,params);
  case 'world.speciesBiologyNote':return require('../world/bestiary').bioNote(s,params);
  case 'world.speciesBiologyAge':return require('../world/bestiary').bioAge(s,params);
  case 'world.speciesBiologyFit':return require('../world/bestiary').bioFit(s,params);
  case 'world.ecologyStatus':return require('../world/ecological-webs').status(s,params);
  case 'world.ecologyAuthorPopulation':return require('../world/ecological-webs').authorPopulation(s,params);
  case 'world.ecologyAuthorLink':return require('../world/ecological-webs').authorLink(s,params);
  case 'world.beastCivicStatus':return require('../world/beast-civic-life').status(s,params);
  case 'world.beastCivicAuthorInstitution':return require('../world/beast-civic-life').authorInstitution(s,params);
  case 'world.beastCivicProceeding':return require('../world/beast-civic-life').proceeding(s,params);
  case 'world.beastCivicHousehold':return require('../world/beast-civic-life').household(s,params);
  case 'world.beastIndividualStatus':return require('../world/beast-individuality').status(s,params);
  case 'world.beastIndividualObserve':return require('../world/beast-individuality').observation(s,params);
  case 'world.beastTechniqueRecord':return require('../world/beast-individuality').technique(s,params);
  case 'world.beastTechniqueDevelop':return require('../world/beast-individuality').develop(s,params);
  case 'world.mythic':return Realm.mythicLore(s,params);
  case 'world.professionals':return Realm.publicProfessionals(s);
  case 'world.initiativesStatus':return Realm.publicInitiatives(s,params);
  case 'world.tradeRouteHistory':return Realm.publicTradeRouteHistory(s,params);
  case 'world.bilateralContactHistory':return Realm.publicBilateralContactHistory(s,params);
  case 'world.diffusionStatus':return Realm.publicDiffusion(s,params);
  case 'world.localResearchStatus':{
   if(Object.keys(params).length)throw Error('Local world research status is read-only');
   return ResearchPublications.visible(s,Realm.peek(s));
  }
  case 'world.localHouseholdsStatus':{
   if(Object.keys(params).length)throw Error('Local household status is read-only');
   return EmergentHouseholds.visible(s,Realm.peek(s));
  }
  case 'world.localInnovationsStatus':{
   if(Object.keys(params).length)throw Error('Local independent methods status is read-only');
   return IndividualInnovations.visible(s,Realm.peek(s));
  }
  case 'world.ambitionsStatus':return Realm.publicAmbitions(s,params);
  case 'world.peersStatus':return Realm.publicPeers(s,params);
  case 'world.familyMembersStatus':return Realm.publicFamilyMembers(s,params);
  case 'world.revealProfessional':return Realm.revealProfessional(s,params);
  case 'world.publishNews':return Realm.revealNews(s,params);
  case 'competition.announceLocal':return PublicCompetitions.announce(s,params);
  case 'competition.publicEvents':return PublicCompetitions.status(s,params);
  case 'competition.expressInterest':return PublicCompetitions.interest(s,params);
  case 'competition.submitWork':return PublicCompetitions.submitWork(s,params);
  case 'competition.enter':return PublicCompetitions.enter(s,params);
  case 'competition.reviewWork':return PublicCompetitions.reviewWork(s,params);
  case 'competition.notice':return FieldCompetition.notice(s,params);
  case 'competition.status':return FieldCompetition.status(s,params);
  case 'competition.fieldAssessment':return FieldCompetition.fieldAssessment(s,params);
  case 'npc.converse':return NPCConversations.converse(s,params);
  case 'npc.status':return NPCConversations.status(s,params);
  case 'social.documentOwnedMaterial':return MaterialHandoffs.attestAsset(s,params);
  case 'social.ownedMaterialHistory':return MaterialHandoffs.assetStatus(s,params);
  case 'social.materialHandoff':return MaterialHandoffs.offer(s,params);
  case 'social.purchaseOwnedMaterial':return MaterialHandoffs.purchaseFromPerson(s,params);
  case 'social.materialHandoffsStatus':return MaterialHandoffs.status(s,params);
  case 'social.status':return SocialFabric.status(s,params);
  case 'social.groupsStatus':return EmergentGroups.status(s,params);
  case 'social.groupTreasuryStatus':return EmergentGroups.treasuryStatus(s,params);
  case 'social.groupSiteWorkStatus':return EmergentGroups.siteWorkStatus(s,params);
  case 'social.observeGroupRoleWork':return GroupInvitations.observeResponsibilityWork(s,params);
  case 'social.groupRoleWorkStatus':return GroupInvitations.responsibilityWorkStatus(s,params);
  case 'social.studyWitnessedGroupMethod':return GroupInvitations.studyWitnessedGroupMethod(s,params);
  case 'social.groupPurposeHistory':return EmergentGroups.purposeHistory(s,params);
  case 'social.groupPurposeResponses':return EmergentGroups.purposeResponses(s,params);
  case 'social.discussGroupPurpose':return EmergentGroups.discussPurpose(s,params);
  case 'social.restateGroupPurpose':return EmergentGroups.restatePurpose(s,params);
  case 'social.groupMembersStatus':return GroupInvitations.status(s,params);
  case 'social.groupTasksStatus':return GroupInvitations.taskStatus(s,params);
  case 'social.personContext':return knownPersonContext(s,params);
  case 'social.originRelativesStatus':return OriginRelatives.status(s,params);
  case 'social.householdWork':return HouseholdWork.perform(s,params);
  case 'social.settleGuardianAllowance':return HouseholdWork.settleGuardianAllowance(s,params);
   case 'social.householdWorkDifficulty':return HouseholdWork.difficultyPreview(s,params);
  case 'social.householdWorkStatus':return HouseholdWork.status(s);
  case 'social.speakOriginRelative':return OriginRelatives.talk(s,params);
  case 'social.localPeopleStatus':{
   if(!params||typeof params!=='object'||Array.isArray(params)||
      Object.keys(params).length)throw Error('Real local people status is read-only and accepts no invented individual or presence');
   return PersonPresence.localStatus(s,Realm.peek(s));
  }
  case 'social.observeLocalPersonWork':return EmergentPeople.observeLocalWork(s,params);
  case 'social.assistLocalPersonWork':return EmergentPeople.assistLocalWork(s,params);
  case 'social.proposeLocalWork':return EmergentPeople.proposeLocalWork(s,params);
  case 'social.withdrawLocalWork':return EmergentPeople.withdrawLocalWork(s,params);
  case 'social.localWorkOffersStatus':return EmergentPeople.localWorkOffersStatus(s,params);
  case 'social.assistedWorkStatus':return EmergentPeople.assistanceStatus(s,params);
  case 'social.witnessedPersonWorkStatus':return EmergentPeople.witnessedWorkStatus(s,params);
  case 'social.meetSapientBeast':return SapientBeasts.meet(s,params);
  case 'social.sapientBeastMemoriesStatus':return SapientBeasts.witnessedStatus(s,params);
  case 'social.introduceWitnessedPerson':return EmergentPeople.registerGM(s,params);
  // General original mechanical travel for any already GM-established
  // independent person's motive; code never decides willingness to go.
  case 'social.recordIndependentPersonJourney':return require('./independent-person-travel').depart(s,params);
  case 'social.establishIndependentLife':return IndependentLives.enroll(s,params);
  case 'social.independentLifeStatus':return IndependentLives.status(s,params);
  case 'social.authorWitnessedPersonDuty':return EmergentPeople.authorWitnessedDuty(s,params);
  case 'social.retireWitnessedPersonDuty':return EmergentPeople.retireWitnessedDuty(s,params);
  case 'social.witnessedPersonDutiesStatus':return EmergentPeople.witnessedDutyStatus(s,params);
  case 'social.witnessedPeopleStatus':return EmergentPeople.gmStatus(s,params);
  case 'social.speakLocalPerson':
   // Existing v1 compatibility must remain exactly intact. Candidate v2
   // ordinary dialogue belongs to the GM using already known context;
   // do not roll a special canned conversation/personality response.
   if(s.mechanicsVersion===2)
    throw Error('Ordinary NPC dialogue is GM-authored; use original mechanical owners only when an actual consequential effect is required');
   return EmergentPeople.meet(s,params);
  case 'social.metPeopleStatus':{
   if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).length)throw Error('Personal emergent meetings status is read-only and accepts no remote private facts');
   return EmergentPeople.heardStatus(s,Realm.peek(s));
  }
  case 'social.inviteGroupMember':return GroupInvitations.invitation(s,params);
  case 'social.groupTaskRequest':return GroupInvitations.taskRequest(s,params);
  case 'social.offerGroupResponsibility':return GroupInvitations.offerResponsibility(s,params);
  case 'social.groupResponsibilitiesStatus':return GroupInvitations.responsibilityStatus(s,params);
  case 'social.coordinatorTaskRequest':return GroupInvitations.coordinatorTaskRequest(s,params);
  case 'social.formGroup':return EmergentGroups.form(s,params);
  case 'social.groupContribute':return EmergentGroups.contribute(s,params);
  case 'social.inquire':return SocialFabric.inquire(s,params);
  case 'social.request':return SocialFabric.request(s,params);
  case 'social.npcArchiveRequest':return SocialFabric.npcArchiveRequest(s,params);
  case 'social.npcArchiveCollect':return SocialFabric.npcArchiveCollect(s,params);
  case 'social.archiveStudy':return SocialFabric.archiveStudy(s,params);
  case 'social.collect':return SocialFabric.collect(s,params);
  case 'social.submitReport':return SocialService.submit(s,params);
  case 'social.petition':return CivicPetitions.submit(s,params);
  case 'social.petitionStatus':return CivicPetitions.status(s,params);
  case 'social.pickupPetition':return CivicPetitions.collect(s,params);
  case 'social.hearingStatus':return PublicHearings.status(s,params);
  case 'social.hearing':return PublicHearings.testify(s,params);
  case 'social.mediationStatus':return Mediation.view(s,params);
  case 'social.mediationOffer':return Mediation.propose(s,params);
  case 'social.mediationWithdraw':return Mediation.withdraw(s,params);
  case 'social.mediationBook':return Mediation.book(s,params);
  case 'social.mediationMeet':return Mediation.meet(s,params);
  case 'world.agendaRegister':return Agendas.register(s,params);
  case 'world.agendaReveal':return Agendas.reveal(s,params);
  case 'world.agendaStatus':return {agendas:Agendas.publicStatus(s)};
  case 'world.advance':return TimePassage.passage(s,params);
  case 'world.wait':return TimePassage.wait(s,params);
  case 'research.prepareDesign':return DesignResearch.prepare(s,params);
  case 'research.designPlansStatus':return DesignResearch.status(s,params);
  case 'research.inviteReplication':return ResearchReplication.invite(s,params);
  case 'research.publish':return ResearchPublications.submit(s,params);
  case 'research.start':return ResearchGuard.start(s,params);
  case 'research.survey':return ResearchGuard.survey(s,params);
  case 'research.week':return ResearchGuard.week(s,params);
  case 'research.fieldwork':return ResearchGuard.fieldwork(s,params);
  case 'research.habitatFieldwork':return HabitatFieldwork.record(s,params);
  case 'research.hypothesis':return ResearchGuard.hypothesis(s,params);
  case 'research.proof':return ResearchGuard.proof(s,params);
  case 'research.replication':return ResearchGuard.replication(s,params);
  case 'research.status':return {project:R.publicCard(R.get(s,params.id))};
  case 'evolution.npcHumanConstitutionAssessment':return require('./independent-original-human-evolution').attempt(s,params,true);
  case 'evolution.npcHumanTransition':return require('./independent-original-human-evolution').attempt(s,params);
  case 'evolution.npcNativeRite':return require('./independent-original-native-evolution').attempt(s,params);
  case 'evolution.npcMaturityEnroll':return require('./independent-original-beast-maturity').enroll(s,params);
  case 'evolution.authorBranch':return require('./evolution-branch-web').branch(s,params);
  case 'evolution.branchWebStatus':return require('./evolution-branch-web').status(s,params);
  case 'evolution.register':return EvolutionGuard.record(s,params);
  case 'evolution.advance':return EvolutionGuard.advance(s,params);
  case 'evolution.ripening':return EvolutionBypasses.ripening(s,params);
  case 'evolution.patternEcho':return EvolutionBypasses.patternEcho(s,params);
  case 'evolution.crucible':return EvolutionObservations.crucible(s,params);
  case 'evolution.signs':return EvolutionObservations.signs(s,params);
  case 'evolution.event':return EvolutionEventGuard.event(s,params);
  case 'research.mythLead':return ResearchGuard.mythLead(s,params);
  case 'evolution.status':return EvolutionDisclosure.view(s,params);
  case 'evolution.eligibility':return EvolutionDisclosure.view(s,params);
  case 'bond.socialDraft':return require('./beast-social-arrangements').draft(s,params);
  case 'bond.socialNegotiate':return require('./beast-social-arrangements').negotiate(s,params);
  case 'bond.npcTerrestrialJourney':return require('./independent-sapient-terrestrial-journey').depart(s,params);
  case 'bond.npcTerrestrialProposal':return require('./independent-sapient-terrestrial-proposal').propose(s,params);
  case 'bond.npcVisitorTerrestrialProposal':return require('./independent-sapient-terrestrial-visitor-proposal').propose(s,params);
  case 'bond.npcVisitorTerrestrialJourney':return require('./independent-sapient-terrestrial-journey').depart(s,params);
  case 'bond.npcSapientFollowupContact':return require('./independent-sapient-followup').contact(s,params);
  case 'bond.npcSapientProposalDiscussion':return require('./independent-sapient-proposal-discussions').discuss(s,params);
  case 'bond.npcSharedDesign':return require('./independent-original-pair-methods').attempt(s,params,'design');
  case 'bond.npcSharedDemonstration':return require('./independent-original-pair-methods').attempt(s,params,'demonstration');
  case 'bond.npcSyncPractice':return require('./independent-original-bond-interactions').sync(s,params);
  case 'bond.npcVisitorMerchantReadiness':return require('../world/merchant-voluntary-work-terms').visitorWorkStatus(s,params);
  case 'bond.npcVisitorMerchantWork':return require('../world/merchant-voluntary-work-terms').performVisitorService(s,params);
  case 'bond.npcVisitorMerchantSettle':return require('../world/merchant-voluntary-work-terms').settleVisitorService(s,params);
  case 'bond.npcGradeReadiness':return require('./independent-original-beast-grade-preflight').status(s,params);
  case 'bond.npcGradeFunding':return require('./independent-original-beast-grade-preflight').fundingStatus(s,params);
  case 'bond.npcGradeCalibrationReadiness':return require('./independent-original-beast-grade-preflight').calibrationSiteReadiness(s,params);
  case 'bond.npcGradeSpecimenEvidence':return require('./independent-original-beast-grade-preflight').specimenEvidence(s,params);
  case 'bond.npcGradeDiagnosticDiscussion':return require('./independent-original-grade-diagnostic-discussion').discuss(s,params);
  case 'bond.npcGradeExamine':return require('./independent-original-beast-grade-exam').examine(s,params);
  case 'bond.npcPairSeal':return require('./independent-original-bond-interactions').seal(s,params);
  case 'bond.npcPairReview':return require('./independent-original-bond-interactions').review(s,params);
  case 'bond.npcPairInteract':return require('./independent-original-bond-interactions').interact(s,params);
  case 'bond.npcPairRecord':return require('./independent-original-bond-pair').record(s,params);
  case 'bond.npcSapientArrangementAccept':return require('./independent-sapient-arrangements').accept(s,params);
  case 'bond.npcSapientArrangementReview':return require('./independent-sapient-arrangements').review(s,params);
  case 'bond.socialEnd':return require('./beast-social-arrangements').conclude(s,params);
  case 'bond.socialDispute':return require('./beast-social-arrangements').dispute(s,params);
  case 'bond.socialStatus':return require('./beast-social-arrangements').status(s,params);
  case 'bond.encounterRegister':return FirstContact.register(s,params);
  case 'bond.register':{
   const beast=s.beasts?.[params.beastId];
   if(!beast)throw Error('No recorded beast for initial relationship history');
   const start=params.start??'unfamiliar',years=params.years??0;
   C.int(years,'recorded relationship years',0,100);
   const tags=beast.personalityTags??[];
   if(!Array.isArray(tags)||tags.length>5||tags.some(x=>typeof x!=='string'))
    throw Error('Recorded beast personality tags are invalid');
   if(params.personality!==undefined&&JSON.stringify(params.personality)!==JSON.stringify(tags))
    throw Error('Bond personality tags must match the saved beast record');
   // Past intimacy is not acquired by specifying a backstory in this request.
   // A non-neutral starting profile requires precommitted historical evidence.
   let history=null;
   if(start!=='unfamiliar'||years>0){
    history=beast.bondHistoryAssessment;
    if(!history||history.used||history.beastId!==params.beastId||
       history.start!==start||history.years!==years||
       history.sapience!==beast.sapience||history.species!==beast.species||
       history.evolutionStage!==beast.evolutionStage||
       !Number.isInteger(history.worldMinute)||history.worldMinute<0||
       history.worldMinute>s.world.minutes||typeof history.source!=='string'||
       history.source.trim().length<18)
     throw Error('A source-recorded pre-existing bond history is required for years or starting trust');
   }
   const result=BD.register(s,{beastId:params.beastId,start,years,personality:tags});
   if(history)history.used=true;
   return {...result,historicalSource:history?.source||null};
  }
  case 'bond.gradeExamine':return BondGrade.assessment(s,params);
  case 'bond.gradeStatus':return BondGrade.status(s,params);
  case 'bond.consentOffer':return BondConsent.offer(s,params);
  case 'bond.consentStatus':return BondConsent.status(s,params);
  case 'bond.careAttend':return BondCare.attend(s,params);
  case 'bond.careReview':return BondCare.review(s,params);
  case 'bond.careStatus':return BondCare.status(s,params);
  case 'bond.interact':return BondWitness.interact(s,params);
  case 'bond.evidenceStatus':{
   if(!s.beasts?.[params.beastId])throw Error('Unknown beast for witnessed evidence');
   const pending=Object.entries(s.table?.bondEvidence||{}).filter(([id,e])=>
    e.beastId===params.beastId&&e.origin==='resolved-bond-interaction'&&!e.used)
    .map(([evidenceId,e])=>({evidenceId,event:e.event,worldMinute:e.worldMinute,source:e.source})).slice(-20);
   return {pending};
  }
  case 'bond.event':{
   if(params.times!==undefined&&params.times!==1)throw Error('Bond incidents cannot be multiplied; record each actual incident independently');
   const b=BD.fromSave(s,params.beastId),proof=bondEvidence(s,params,'event',params.event);
   const out=BD.applyEvent(b,params.event,1);
   spendBondEvidence(s,params,proof,'event');
   return {...out,evidenceId:params.evidenceId};
  }
  case 'bond.care':{
   const b=BD.fromSave(s,params.beastId),proof=bondEvidence(s,params,'care',params.needs);
   const out=BD.weeklyCare(b,params.needs);
   spendBondEvidence(s,params,proof,'care');
   if(out.contract?.state==='dissolved')dissolveBond(s,params.beastId,b);
   return {...out,evidenceId:params.evidenceId};
  }
  case 'bond.willingness':{
   // Beast Handling is a separate competency, not an arbitrary caller bonus.
   // Legacy saves without a verified Beast Handling skill use rank 0.
   const rank=C.int(s.player.skills?.beastHandling?.rank??0,'recorded Beast Handling rank',0,5);
   if(params.handlerRank!==undefined&&params.handlerRank!==rank)
    throw Error('Handler rank must match the saved Beast Handling qualification');
   return BD.willingness(s,BD.fromSave(s,params.beastId),{...params,handlerRank:rank});
  }
  case 'bond.seal':{
   if(require('./independent-original-bond-interactions').activeForBeast(s,params.beastId))
    throw Error('This independent individual already has an original magical contract; no second player contract');
   // Capacity is a property of the saved handler and *all* active contracts,
   // not numbers a caller may provide to make a seal appear eligible.
   const records=s.table?.bondRecords||{},existingPartners=s.player.partnerIds||[];
   if(existingPartners.some(id=>id!==params.beastId&&!records[id]?.contract))
    throw Error('Existing partnership has no reconciled contract load; adjudicate before sealing another');
   const usedCapacity=Object.entries(records).filter(([id,b])=>id!==params.beastId&&b.contract)
    .reduce((total,[id,b])=>total+C.int(b.contract.load,'existing contract load for '+id,1,10),0);
   const will=Unified.playerProfile(s).will,soulPhase=s.player.soul?.phase||0;
   // Species rarity labels such as Common/Rare are NOT numeric Grades I–IX.
   // Binding load needs a specific precommitted assessed individual grade.
   const beast=s.beasts?.[params.beastId],assessment=beast?.contractGradeAssessment;
   if(!beast||!assessment||!Number.isInteger(assessment.grade)||assessment.grade<1||assessment.grade>9||
      typeof assessment.source!=='string'||assessment.source.trim().length<18||
      !Number.isInteger(assessment.worldMinute)||assessment.worldMinute<0||
      assessment.worldMinute>s.world.minutes||typeof beast.species!=='string'||
      assessment.species!==beast.species||assessment.evolutionStage!==beast.evolutionStage||
      assessment.individualGrade!==beast.individualGrade)
    throw Error('A current source-recorded numeric individual beast Grade assessment is required for a contract');
   const grade=assessment.grade;
   // Only an actually trained Contract Lore skill is a skill bonus. The
   // current starter's Beastcraft/Diplomacy ranks are not interchangeable.
   const loreRank=C.int(s.player.skills?.contractLore?.rank??0,'recorded Contract Lore rank',0,5);
   const contractLore=loreRank*2,soulDB=B.soulProfile(soulPhase,{will}).disciplineBonus;
   // No permanent contract stability bonus is earnable in the present runner.
   const bonuses=0;
   if(params.usedCapacity!==undefined&&params.usedCapacity!==usedCapacity)throw Error('Used bond capacity must match saved contracts');
   if(params.will!==undefined&&params.will!==will)throw Error('Will must match the recorded character profile');
   if(params.soulPhase!==undefined&&params.soulPhase!==soulPhase)throw Error('Soul Phase must match actual earned progression');
   if(params.grade!==undefined&&params.grade!==grade)throw Error('Contract Grade must match the recorded individual beast assessment');
   if(params.contractLore!==undefined&&params.contractLore!==contractLore)throw Error('Contract Lore bonus must match recorded learning');
   if(params.soulDB!==undefined&&params.soulDB!==soulDB)throw Error('Soul discipline bonus must match the actual earned Soul Phase');
   if(params.bonuses!==undefined&&params.bonuses!==bonuses)throw Error('No unverified contract stability bonuses may be applied');
   // An offered contract does not prove that a beast or guardian agreed.
   // Consent for these particular terms must already be witnessed in the save.
   const bond=BD.fromSave(s,params.beastId),depth=params.depth||'standard';
   const proof=beast.contractConsentEvidence;
   if(!proof||proof.used||proof.beastId!==params.beastId||
      !Number.isInteger(beast.sapience)||bond.sapience!==beast.sapience||
      proof.sapience!==beast.sapience||proof.depth!==depth||
      proof.species!==beast.species||proof.evolutionStage!==beast.evolutionStage||
      !Number.isInteger(proof.worldMinute)||proof.worldMinute<0||
      proof.worldMinute>s.world.minutes||typeof proof.source!=='string'||
      proof.source.trim().length<18||
      !['beastWilling','guardianConsent','informedConsent'].every(k=>typeof proof[k]==='boolean'))
    throw Error('Current witnessed consent for this beast, sapience and contract terms must be recorded before sealing');
   if(proof.origin==='resolved-voluntary-animal-contract-offer'){
    if(!BeastAgency.evaluate(s,beast,bond,'light_contract').possible)
     throw Error('The beast has independently withdrawn or is not well enough to renew this agreement');
    if(s.world.minutes-proof.worldMinute>6*1440||
       bond.fractured||beast.away===true||
       (beast.location&&beast.location!==s.world.location)||
       (s.encounter?.beastId!==params.beastId&&!s.player.partnerIds?.includes(params.beastId))||
       ['captured','forced','coerced','imprisoned'].includes(String(beast.relationship||'').toLowerCase())||
       /hostile|agitated|terrified|panicked|fearful/i.test(String(beast.mood||'')))
     throw Error('The witnessed animal agreement has expired or the beast is no longer freely willing and present');
   }
   const agreed={beastWilling:proof.beastWilling,guardianConsent:proof.guardianConsent,
    informedConsent:proof.informedConsent};
   for(const key of Object.keys(agreed))if(params[key]!==undefined&&params[key]!==agreed[key])
    throw Error('Caller-supplied '+key+' disagrees with recorded contract consent');
   const consent=BD.consentGuard(bond,agreed);
   if(!consent.eligible)return {sealed:false,reason:consent.reason};
   const x=BD.seal(s,bond,{...params,grade,usedCapacity,will,soulPhase,contractLore,soulDB,bonuses,...agreed});
   if(x.sealed){
    proof.used=true;proof.sealedAtMinute=s.world.minutes;
    s.player.partnerIds ||= [];
    if(!s.player.partnerIds.includes(params.beastId))s.player.partnerIds.push(params.beastId);
    beast.consent=true;beast.relationship='reciprocal partner';beast.bondId=params.beastId;
   }
   return x;
  }
  case 'bond.stability':{
   const b=BD.fromSave(s,params.beastId),proof=bondEvidence(s,params,'stability',params.event);
   const result=BD.adjustStability(b,params.event);
   spendBondEvidence(s,params,proof,'stability');
   if(result.state==='dissolved')dissolveBond(s,params.beastId,b);
   return {...result,evidenceId:params.evidenceId};
  }
  case 'bond.status':return BD.publicBond(BD.fromSave(s,params.beastId));
  case 'bond.syncPractice':return require('./bond-synchronisation').train(s,params);
  case 'bond.syncDesign':return require('./bond-synchronisation').design(s,params);
  case 'bond.syncDemonstrate':return require('./bond-synchronisation').demonstration(s,params);
  case 'bond.syncExperienceStatus':return require('./bond-synchronisation').status(s,params);
  case 'bond.syncReadiness':return BD.syncReadiness(BD.fromSave(s,params.beastId),params.stage);
  case 'bond.consent':{const b=s.beasts[params.beastId];return BD.consentGuard(b,params);}
  default:throw Error(`Unsupported rule operation: ${system}.${operation}`);
 }
}
module.exports={act,disciplines:Disciplines,character:Character,core:C,build:B,progress:P,research:R,world:W,realm:Realm,bonds:BD,combat:Combat,unified:Unified,encounter:Encounter,agendas:Agendas};