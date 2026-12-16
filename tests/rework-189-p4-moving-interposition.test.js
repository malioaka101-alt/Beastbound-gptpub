'use strict';
// #189 P4 true third-body contact. Prior numeric Grade, rapport and individual
// anatomy are CONTROLLED original owner fixtures. The actual wild encounter,
// independent consent offer, chosen combat action, opposing d20, owned Stamina,
// canonical wound consequence and replay are all source-resolved; moving motion
// evidence is a CONTROLLED earlier observation fixture, not invented earned
// mastery. The player's 1m/4s withdrawal travels 125mm by contact at 1s.
// This is not
// a live campaign migration, instant trust award, or commanded companion.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 E=require('../engine'),N=require('../scripts/new-campaign'),R=require('../rules'),
 W=require('../rules/world'),U=require('../rules/unified'),C=require('../rules/core'),
 Q=require('../rules/typed-quantity'),Encounter=require('../rules/encounter'),
 Actions=require('../rules/tactical-actions'),Request=require('../rules/tactical-request'),
 Agency=require('../rules/combat-agency'),Provenance=require('../rules/combat-provenance'),
 Partner=require('../rules/tactical-partner-support'),
 Physical=require('../rules/tactical-partner-interposition');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const bodyProfile={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
 reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
 individualActionCalibration:'The near-field limb can support an actual bounded short physical contact on this witnessed ground.',
 contactSurfaceObservation:'The original reachable and exposed short contact interface is stationary and individually calibrated.',
 noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
 targetTissue:{contactRegion:'A precise original observed local vulnerable surface during this short unarmoured contact.',
  localCalibration:'The actual local animal contact tissue permits a measured Light wound at the limited original reference.',
  lightWoundReference:Q.make('impact-work','1000')}};
const barrier={beastId:null,bodyBetweenHumanAndOpponent:
 'The animal is seen separately crossing a 125 mm lateral gap into the real short opposing contact line during the first second of withdrawal.',
 contactLineStayedLocal:true,noCompelledInterposition:true,
 noUnresolvedCollisionOrDisplacement:true,observedOwnInjuryRisk:true,
 observedStationaryBlockingStance:false,opponentContactCouldReachActualBody:true};
function actionWitness(z,beast,interpose){
 const v=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source,
  d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,
   location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,
   index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,
   conditionSeal:Actions.witnessCondition(z),
   currentBodyAndLaneObservation:'The current player and separately approaching wild individual have a genuine reachable short stationary terrain interface.',
   exitBoundaryObservation:'The locally known woodland retreat reaches a measured open boundary without any promise against future pursuit.',
   restToRestClearLongitudinalLanes:true,
   supportForBoundedLocalContactWithoutCentreImpulse:true,
   noArmourWardWeaponOrActivePower:true,
   playerForwardExtent:Q.make('distance','850'),beastForwardExtent:Q.make('distance','850'),
   disengagementSeparation:Q.make('distance','5000'),
   playerAction:bodyProfile,beastAction:bodyProfile};
 if(interpose){
  d.partnerOpportunity={beastId:beast.id,
   currentNearFieldObservation:'This exact original voluntarily partnered animal remains visible beside the player in the short woodland contact lane.',
   heardOrSeenLocalDanger:'The present animal has direct sight of the independently approaching wild individual before the committed contact.',
   noAutomaticProtectionOrDamage:true,noCompelledAssistance:true,observedDuringCurrentInterval:true};
  d.beastAction={...d.beastAction,reachBeyondSurface:Q.make('distance','500')};
  d.partnerInterpositionWitness={...barrier,beastId:beast.id,
   movingContact:{contactAt:Q.make('elapsed','1000000'),
    initialLateralOffset:Q.make('distance','125'),
    partnerAtContactLateralOffset:Q.make('distance','0'),
    playerFirstSecondTravel:Q.make('distance','125'),
    opponentFirstSecondReach:Q.make('distance','500'),
    sourceHash:hash(beast.companionMotionEvidence),
    threeBodyGeometry:{
     origin:require('../rules/tactical-partner-geometry').ORIGIN,
     playerAtStart:{forward:Q.make('distance','1000'),lateral:Q.make('distance','0')},
     opponentAtStart:{forward:Q.make('distance','3000'),lateral:Q.make('distance','0')},
     partnerAtStart:{forward:Q.make('distance','2500'),lateral:Q.make('distance','125')},
     playerFootprintRadius:Q.make('distance','200'),
     opponentFootprintRadius:Q.make('distance','200'),
     partnerFootprintRadius:Q.make('distance','150'),
     currentFootprintObservation:'The actual three individual body footprints are separately measured on one unobstructed short woodland lateral crossing and forward contact lane.',
     noUnresolvedFourthBodyOrMomentum:true},
    noOtherBodiesOrCollision:true,noSimultaneousContact:true,
    observedIndependentLateralStep:'The actual animal crosses its witnessed 125 mm lateral gap on solid ground within the single first-second contact interval.',
    observedSameLocalSupport:'Both separately moving companions retain their observed independent local grounded support without crossing body centres.',
    observedUnimpededExitFromContact:'After the short local interception the partner does not magically follow, guard again or gain a guaranteed position.'}};
 }
 return d;
}
let source=null;
for(let seed=996000;seed<996100&&!source;seed++){
 const o=E.newGame({seed,name:'Original Hare Contact Guardian',path:'undecided'});
 o.player.attributes.cha=30;o.player.attributes.wis=30;
 o.player.skills.beastcraft.rank=5;o.player.skills.contractLore={rank:5,xp:0};
 A.equal(E.dispatch(o,'travel forest').ok,true);
 for(let i=0;i<12;i++){
  A.equal(E.dispatch(o,'explore').ok,true);
  const a=o.beasts[o.encounter.beastId];
  if(i>0&&a.species==='stonehare'&&!o.encounter.threat){
   a.sapience=1;a.mood='attentive';a.personalityTags=['affiliative'];
   a.contractGradeAssessment={grade:1,species:a.species,
    evolutionStage:a.evolutionStage,individualGrade:a.individualGrade,
    worldMinute:o.world.minutes,
    source:'Controlled original earlier numeric individual Grade examination for this source integration fixture.'};
   R.bonds.register(o,{beastId:a.id,start:'unfamiliar'});
   const bond=R.bonds.fromSave(o,a.id);
   bond.trust=80;bond.respect=70;bond.willingness=85;
   const offered=R.act(o,{system:'bond',operation:'consentOffer',
    params:{beastId:a.id,depth:'light'}});
   if(offered.accepted){
    const seal=R.act(o,{system:'bond',operation:'seal',
     params:{beastId:a.id,depth:'light'}});
    if(seal.sealed){
     a.combatAssessment={beastId:a.id,species:a.species,
      evolutionStage:a.evolutionStage,sapience:1,worldMinute:o.world.minutes,
      source:'Original witnessed healthy individual stonehare size, hide and unarmoured defensive body profile in the supported local field.',
      stats:{toughness:3,defense:8,stamina:8,vigor:0,will:1,
       offM:0,durM:0,sapience:1,attack:1,damage:2,boxes:[3,2,1]},
      interceptionTissue:structuredClone(bodyProfile.targetTissue),
      behavior:{style:'cautious',nonlethal:true,canCommunicate:false,
       withdrawalDC:12,parleyDC:20,
       source:'The specific animal can hesitate or voluntarily move without obeying a human combat order.'},used:false};
     a.companionMotionEvidence={origin:'original-observed-individual-lateral-step-v2',
      beastId:a.id,species:a.species,evolutionStage:a.evolutionStage,
      observedAtMinute:o.world.minutes,
      firstSecondObservedTravel:Q.make('distance','125'),
      locallyObservedLateralControl:'Controlled prior observed original animal can step 125 mm sideways on ordinary supported woodland footing within one second.',
      originalBodySupport:'The animal currently has independently stable footings and source-observed ordinary local limb control without external force.',
      noExternalImpulse:true};
     a.companionMedicalEvidence={
      origin:'original-observed-individual-balm-tolerance-v2',
      beastId:a.id,species:a.species,evolutionStage:a.evolutionStage,
      observedAtMinute:o.world.minutes,item:'healing_balm',dose:1,
      contactRegion:bodyProfile.targetTissue.contactRegion,
      previouslyToleratedTopicalDose:true,previouslyAcceptedGentleHandling:true,
      individualToleranceObservation:'In an earlier controlled medical observation this exact individual tolerated one normal mild topical dose without harmful reaction.',
      individualHandlingObservation:'In a previous ordinary calm handling session this particular companion voluntarily allowed the same handler to touch a small superficial surface.'
     };
     source={beast:structuredClone(a),bond:structuredClone(bond),minute:o.world.minutes,seed,name:o.player.name};
     break;
    }
   }
  }
  if(o.encounter)A.equal(E.dispatch(o,'leave').ok,true);
 }
}
A.ok(source,'An actual original owner must obtain a voluntary animal contract');
let successful=null,attempted=0,choices=0,contacts=0;
for(let seed=997000;seed<999000&&!successful;seed++){
 const z=N.createIsolatedCandidate({seed,slug:'p4_moving_third_body_'+seed,
  mode:'guided',name:source.name,age:18,path:'undecided',startLocation:'forest'}).state;
 const delta=Math.max(0,source.minute-z.world.minutes+1);
 if(delta){const previous=z.world.minutes;E.advance(z,delta);W.finalizeTime(z,previous);U.sync(z,{source:'legacy'});}
 let last=z.world.minutes;
 A.equal(E.exploreIsolatedCandidate(z).ok,true);
 W.finalizeTime(z,last);U.sync(z,{source:'legacy'});attempted++;
 if(z.encounter.distanceMetres!==2||z.encounter.beastId===source.beast.id)continue;
 const wild=z.beasts[z.encounter.beastId];
 if(E.SPECIES[wild.species].intelligence==='sapient')continue;
 wild.sapience=1;
 wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,
  sapience:1,worldMinute:z.world.minutes,
  source:'This original actual wild individual has a field-observed short territorial contact stance and independently chosen local attack behavior.',
  stats:{toughness:4,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,
   sapience:1,attack:2,damage:4,boxes:[3,2,1]},
  behavior:{style:'territorial',nonlethal:true,canCommunicate:false,
   withdrawalDC:12,parleyDC:20,
   source:'A separately established territorial animal may physically attack, hold or freely retreat.'},used:false};
 z.beasts[source.beast.id]=structuredClone(source.beast);
 (z.table.bondRecords||={})[source.beast.id]=structuredClone(source.bond);
 z.player.partnerIds.push(source.beast.id);
 Provenance.begin(z,{beastId:wild.id});
 if(Agency.choose(z).plan!=='attack')continue;
 const details=actionWitness(z,source.beast,true);
 const unsupported=structuredClone(z);
 unsupported.beasts[source.beast.id].combatAssessment.evolutionStage='Unsupported invented form';
 A.throws(()=>Physical.prepare(unsupported,{type:'story',details},'withdraw'),
  /source-recorded individual beast combat profile/);
 const coerced=structuredClone(z);
 coerced.beasts[source.beast.id].consent=false;
 Physical.prepare(coerced,{type:'story',details},'withdraw');
 A.throws(()=>Partner.response(coerced,{type:'story',details},1,'withdraw'),
  /authentic and locally witnessed separate voluntary partner/);
 const uncalibrated=structuredClone(z);
 uncalibrated.beasts[source.beast.id].combatAssessment=undefined;
 A.throws(()=>Physical.prepare(uncalibrated,{type:'story',details},'withdraw'),
  /source-recorded individual beast combat profile/);
 const invalidPath=structuredClone(details);
 invalidPath.partnerInterpositionWitness.noUnresolvedCollisionOrDisplacement=false;
 const overlap=structuredClone(details);
 overlap.partnerInterpositionWitness.movingContact.threeBodyGeometry.partnerFootprintRadius=
  Q.make('distance','900');
 const late=structuredClone(details);
 late.partnerInterpositionWitness.movingContact.contactAt=Q.make('elapsed','2000000');
 const unsupportedMotion=structuredClone(z);
 unsupportedMotion.beasts[source.beast.id].companionMotionEvidence.firstSecondObservedTravel=Q.make('distance','50');
 A.throws(()=>Physical.prepare(unsupportedMotion,{type:'story',details},'withdraw'),
  /authentic individual source-observed lateral mobility/);
 const trial=structuredClone(z);
 let selected;
 try{
  Physical.prepare(trial,{type:'story',details},'withdraw');
  selected=Partner.response(trial,{type:'story',details},1,'withdraw');
 }catch(e){if(/unchosen physical companion interposition/.test(e.message))continue;throw e;}
 if(!selected?.physicalInterposition)continue;
 A.throws(()=>Partner.response(trial,{type:'story',details:invalidPath},1,'withdraw'),
  /Witnessed supported stationary partner contact path/);
 A.throws(()=>Partner.response(trial,{type:'story',details:overlap},1,'withdraw'),
  /real unresolved body collision/);
 A.throws(()=>Partner.response(trial,{type:'story',details:late},1,'withdraw'),
  /Unsupported moving third-body first-second lane and contact timing/);
 const unsupportedIntent=structuredClone(trial);
 A.throws(()=>Partner.response(unsupportedIntent,{type:'story',details},1,'guard'),
  /Guard cannot silently borrow moving interposition timing/);
 choices++;
 const before=structuredClone(z),rng=z.rngState;
 C.event(z,'story','The player begins withdrawal as a separately acting animal makes a supported lateral step toward the original wild opponent contact lane.',details);
 const request={requestId:'p4-moving-third-body-'+seed,expectedRevision:Request.revision(z),
  operation:'exchange',args:{intent:'withdraw',witnessIndex:z.log.length-1}};
 const result=Request.run(z,request);
 A.equal(result.observedPartnerResponse.response,'moving-interpose');
 A.equal(result.observedPhysicalInterposition.oneContactRedirected,true);
 A.equal(z.player.stamina,before.player.stamina-1);
 const row=z.battle.tacticalActions.rows[0].source.result;
 A.equal(row.beastAction.reachable,true);
 A.ok(row.beastAction.check);
 A.equal(row.partnerAction.originalOpposingCheck.roll,row.beastAction.check.roll);
 A.equal(row.partnerAction.before.stamina-row.partnerAction.after.stamina,
  2+(row.partnerAction.effect.staminaLost||0));
 A.equal(row.partnerAction.ownStaminaCost,2);
 A.equal(row.partnerAction.motion.at.value,'1000000');
 A.equal(row.partnerAction.motion.lateralTravel.value,'125');
 A.equal(row.partnerAction.motion.lateralOffsetAtContact.value,'0');
 A.equal(row.position.separation.value,'3000');
 A.equal(row.partnerAction.motion.afterContactPosition,
  'requires a new witnessed location, not automatically guarded');
 A.equal(row.outcomes.player.result,'no effect');
 A.deepEqual(row.after.player.wounds,before.table.combatants.player.wounds);
 A.equal(row.partnerAction.combatantId,'beast:'+source.beast.id);
 A.equal(z.player.mana,before.player.mana);
 A.equal(z.world.minutes,before.world.minutes);
 A.notEqual(z.rngState,rng);
 A.deepEqual(Request.run(z,request),result,'Retry must not repeat the original physical risk');
 contacts++;
 if(!row.beastAction.check.success)continue;
 A.equal(row.partnerAction.ownSeverity,2);
 A.equal(row.partnerAction.tissueSourceHash,hash(source.beast.combatAssessment.interceptionTissue));
 A.equal(row.partnerAction.effect.result,'Light wound');
 A.deepEqual(z.table.combatants['beast:'+source.beast.id].wounds,[1,0,0]);
 A.equal(row.partnerAction.after.status,'ok');
 // A single source-witnessed opposing contact produces independently
 // different original wound outcomes for different assessed recipients.
 // Each alternative is isolated: it never changes or rerolls the real scene.
 for(const [reference,expected,steps] of [['300','Serious wound',3],
  ['200','Critical wound',4],['20000','no effect',0]]){
  const alternate=structuredClone(before),id=source.beast.id;
  alternate.beasts[id].combatAssessment.interceptionTissue={
   ...structuredClone(bodyProfile.targetTissue),
   lightWoundReference:Q.make('impact-work',reference),
   fieldInjuryCalibration:'This original individual animal anatomy has a separately observed bounded higher-contact vulnerability for the precise local contact.',
   actualLocalTissueResponseSupported:true};
  const details=actionWitness(alternate,alternate.beasts[id],true);
  Physical.prepare(alternate,{type:'story',details},'withdraw');
  C.event(alternate,'story','A separately assessed animal has an original individual short contact risk during the same supported physical intervention.',details);
  const req={requestId:'p4-recipient-'+reference+'-'+seed,
   expectedRevision:Request.revision(alternate),operation:'exchange',
   args:{intent:'withdraw',witnessIndex:alternate.log.length-1}};
  const resolved=Request.run(alternate,req);
  const alt=alternate.battle.tacticalActions.rows[0].source.result;
  A.equal(resolved.observedPhysicalInterposition.observedInjury,expected);
  A.equal(alt.partnerAction.ownSeverity,steps);
  A.equal(alt.partnerAction.effect.result,expected);
  A.equal(alt.outcomes.player.result,'no effect');
  A.equal(alt.beastAction.check.roll,row.beastAction.check.roll);
  A.equal(resolved.observedPhysicalInterposition.medicalAttentionRequired,steps>=3);
  A.equal(resolved.observedPhysicalInterposition.noAutomaticTreatmentOrHealing,true);
  A.deepEqual(Request.run(alternate,req),resolved);
  const snapshot=JSON.stringify(alternate);
  Encounter.sceneStatus(alternate);A.equal(JSON.stringify(alternate),snapshot);
 }

 const untouched=JSON.stringify(z);
 A.equal(Encounter.sceneStatus(z).tactical.elapsed.value,'4000000');
 A.equal(JSON.stringify(z),untouched);
 let ended=null;
 for(let turn=0;turn<13&&z.battle;turn++){
  const witness=actionWitness(z,source.beast,false);
  C.event(z,'story','The player retreats while the wild individual freely chooses whether to pursue again.',witness);
  ended=Encounter.exchange(z,{intent:'withdraw',witnessIndex:z.log.length-1});
 }
 if(z.battle)continue;
 A.equal(ended.ended,true);
 const past=z.table.tacticalEncounterHistory.at(-1);
 A.equal(past.source.partnerConditionsAfter[0].condition.wounds[0],1);
 // A real original fight closes BEFORE voluntary field care; the medical
 // source was present in the individual's prior source-sealed partner row.
 const Care=require('../rules/tactical-companion-care');

 const initialCare=Care.status(z,{beastId:source.beast.id});
 A.equal(initialCare.knownAndPresent,true);
 A.equal(initialCare.basicBalmEligibility,false,
  'Player-only local disengagement never teleports the injured animal to the handler');
 const Retrieval=require('../rules/tactical-partner-retrieval');
 const pending=Retrieval.status(z,{beastId:source.beast.id});
 A.equal(pending.routeCanBeAttempted,true);
 const contested=structuredClone(z);
 contested.encounter={beastId:past.source.battle.beastId};
 A.equal(Retrieval.status(contested,{beastId:source.beast.id}).routeCanBeAttempted,false);
 const routeChoice={archive:past,b:z.beasts[source.beast.id],
  pair:Partner.individual(z,source.beast.id)};
 if(!Retrieval.choice(z,routeChoice))continue;
 const routeDetails={origin:Retrieval.WITNESS,beastId:source.beast.id,
  location:z.world.location,worldMinute:z.world.minutes,
  contactArchiveSeal:past.seal,actualPatientTraversesRoute:true,
  estimatedTravelDistance:Q.make('distance','5000'),
  individuallySupportedSpeed:Q.make('speed','500'),
  noExternalCarryOrMagic:true,noOtherBodyCollisionOrHostility:true,
  noForcedParticipation:true,
  currentInjuryLocomotionObservation:'The actual wounded animal is observed able to walk the short path under its remaining physical strength without fresh trauma.',
  currentPatientChoiceObservation:'The companion separately chooses to cross the witnessed short cleared lane rather than being hauled or forced by its handler.',
  currentRouteAndThreatObservation:'The local break route back to the player is traversable under present visibility without the previous opponent pursuing during this minute.'};
 const routePriorMinute=z.world.minutes,
  routePlayerStamina=z.table.combatants.player.stamina,
  routeCompanionStamina=z.table.combatants['beast:'+source.beast.id].stamina,
  originalWound=[...z.table.combatants['beast:'+source.beast.id].wounds];
 C.event(z,'story','The independently injured animal is observed crossing the actual measured local return lane with a willing escort.',routeDetails);
 const routeIndex=z.log.length-1,badRoute=structuredClone(z);
 badRoute.log[routeIndex].details.noOtherBodyCollisionOrHostility=false;
 A.throws(()=>Retrieval.escort(badRoute,{beastId:source.beast.id,witnessIndex:routeIndex}),
  /Current genuine, safe, individually supported patient return route/);
 const tooLong=structuredClone(z);
 tooLong.log[routeIndex].details.estimatedTravelDistance=Q.make('distance','50000');
 A.throws(()=>Retrieval.escort(tooLong,{beastId:source.beast.id,witnessIndex:routeIndex}),
  /Observed wounded companion cannot traverse/);
 const carried=R.act(z,{system:'health',operation:'companionReturn',
  params:{beastId:source.beast.id,witnessIndex:routeIndex}});
 A.equal(carried.companionActuallyReturned,true);
 A.equal(carried.healed,false);
 A.equal(z.world.minutes,routePriorMinute+1);
 A.equal(z.table.combatants.player.stamina,routePlayerStamina-2);
 A.equal(z.table.combatants['beast:'+source.beast.id].stamina,routeCompanionStamina-1);
 A.deepEqual(z.table.combatants['beast:'+source.beast.id].wounds,originalWound);
 A.equal(Retrieval.history(z).length,1);
 A.equal(Retrieval.actualReturn(z,source.beast.id,past.seal).seal,carried.receiptSeal);
 A.throws(()=>R.act(z,{system:'health',operation:'companionReturn',
  params:{beastId:source.beast.id,witnessIndex:routeIndex}}),/already returned/);
 const changedArchive=structuredClone(z);
 changedArchive.table.companionRetrievals[0].source.beastStaminaAfter+=1;
 A.throws(()=>Retrieval.history(changedArchive),/return conservation history/);
 A.equal(Care.status(z,{beastId:source.beast.id}).basicBalmEligibility,true);
 const readiness={b:z.beasts[source.beast.id],
  pair:Partner.individual(z,source.beast.id),past};
 if(!Care.choice(z,readiness))continue; // This animal may refuse; never commandeer it.
 const timeBefore=z.world.minutes,balmBefore=z.player.inventory.healing_balm,
  conditionBefore=[...z.table.combatants['beast:'+source.beast.id].wounds],
  rngBeforeTreatment=z.rngState;
 A.ok(balmBefore>=1,'The existing initial character owns a real original Healing Balm');
 const certificate=z.beasts[source.beast.id].companionMedicalEvidence;
 const careDetails={origin:Care.WITNESS,beastId:source.beast.id,
  location:z.world.location,worldMinute:z.world.minutes,
  archiveSeal:past.seal,compatibleMedicalSourceHash:hash(certificate),
  actualCleanAccessibleLightWound:true,noPresentHostility:true,
  noRestraintOrCompulsion:true,noSpecialistOrCriticalTreatmentInferred:true,
  currentGentleHandlingObservation:'The same original animal visibly accepts its familiar handler touching the accessible superficial injury without being restrained.',
  currentSafeSurfaceObservation:'The local disengagement has ended, the present site is clean and stable, and the handler has one authentic unopened Healing Balm ready.'};
 const distressed=structuredClone(z);
 distressed.beasts[source.beast.id].mood='panicked';
 A.equal(Care.status(distressed,{beastId:source.beast.id}).basicBalmEligibility,false);
 const missing=structuredClone(z);
 delete missing.beasts[source.beast.id].companionMedicalEvidence;
 A.equal(Care.status(missing,{beastId:source.beast.id}).basicBalmEligibility,false);
 const noBalm=structuredClone(z);
 noBalm.player.inventory.healing_balm=0;
 C.event(noBalm,'story','The handler observes a clean wound at the safe local site and prepares the previously compatible topical treatment.',careDetails);
 A.throws(()=>Care.treat(noBalm,{beastId:source.beast.id,witnessIndex:noBalm.log.length-1}),
  /One real owned Healing Balm/);
 C.event(z,'story','The handler observes the calm wounded companion and prepares the previously tolerated balm at the genuine safe local treatment site.',careDetails);
 const careIndex=z.log.length-1,invalid=structuredClone(z);
 invalid.log[careIndex].details.noPresentHostility=false;
 A.throws(()=>Care.treat(invalid,{beastId:source.beast.id,witnessIndex:careIndex}),
  /authentic current clean noncoercive care witness/);
 const clinical=R.act(z,{system:'health',operation:'companionLightBalm',
  params:{beastId:source.beast.id,witnessIndex:careIndex}});
 A.equal(clinical.treated,true);
 A.equal(clinical.noNewDie,true);
 A.equal(clinical.elapsedMinutes,Care.MINUTES);
 A.equal(z.player.inventory.healing_balm,balmBefore-1);
 A.equal(z.world.minutes,timeBefore+Care.MINUTES);
 // No intervention die was drawn; independently running world-day ticks
 // may legitimately evolve the RNG after the ten real minutes advance.
 A.equal(clinical.noNewDie,true);
 A.deepEqual(z.table.combatants['beast:'+source.beast.id].wounds,
  [conditionBefore[0]-1,conditionBefore[1],conditionBefore[2]]);
 A.equal(Care.recordHistory(z).length,1);
 A.equal(z.table.companionBalmReceipts[0].source.medicalRngBefore,rngBeforeTreatment);
 A.equal(z.table.companionBalmReceipts[0].source.medicalRngAfter,rngBeforeTreatment);
 A.equal(Care.status(z,{beastId:source.beast.id}).basicBalmEligibility,false);
 // A healed partner still does not automatically move with its human.
 // The same original journey owner must finish the real world route,
 // with independent animal consent, compatible physical distance, and
 // its own original Stamina expenditure.
 const CompanionJourney=require('../rules/tactical-companion-journey');
 A.equal(CompanionJourney.status(z,{beastId:source.beast.id})
  .canAttemptObservedOnwardJourney,true);
 const travelChoice={b:z.beasts[source.beast.id],
  pair:Partner.individual(z,source.beast.id),
  returnRow:Retrieval.actualReturn(z,source.beast.id,past.seal),
  destinationId:'academy'};
 if(!CompanionJourney.choice(z,travelChoice))continue;
 const originLocation=z.world.location,originalBeastLocation=z.beasts[source.beast.id].location,
  travelStart=z.world.minutes,staminaHuman=z.table.combatants.player.stamina,
  staminaBeast=z.table.combatants['beast:'+source.beast.id].stamina,
  originalInjury=[...z.table.combatants['beast:'+source.beast.id].wounds];
 A.equal(originLocation,originalBeastLocation);
 const journeyWitness={origin:CompanionJourney.WITNESS,
  beastId:source.beast.id,destinationId:'academy',worldMinute:z.world.minutes,
  returnReceiptSeal:travelChoice.returnRow.seal,
  observedTravelDistance:Q.make('distance','1200000'),
  individuallySupportedSpeed:Q.make('speed','500'),
  individualAcceptedObservedCompanionPresence:true,
  noAdditionalCoercedPassengerOrCare:true,noUnresolvedCollisionOrHostility:true,
  currentIndividualGaitObservation:'The individual companion physically demonstrates enough remaining natural locomotion to walk the measured established route on the current level ground.',
  currentRouteAndProvisionObservation:'The genuine route from this forest site to the original teaching annex is visible and judged traversable without current hostile contact, while future safety is not promised.'};
 const notJourney=structuredClone(z);
 C.event(notJourney,'story','The independent companion considers the original route but no other transit is yet committed.',journeyWitness);
 const badIndex=notJourney.log.length-1;
 notJourney.log[badIndex].details.individuallySupportedSpeed=Q.make('speed','1');
 A.throws(()=>CompanionJourney.travel(notJourney,{
  beastId:source.beast.id,destinationId:'academy',minutes:45,
  journey:'A genuine short forest track is established between the actual contact habitat and Lumenfall teaching annex without unresolved hazards.',
  uncontested:true,witnessIndex:badIndex
 }),/cannot traverse this observed journey/);
 C.event(z,'story','The able independent companion chooses to travel with its handler along a real safe and measured physical route.',journeyWitness);
 const travelIndex=z.log.length-1;
 const journeyResult=R.act(z,{system:'health',operation:'companionJourney',
  params:{beastId:source.beast.id,destinationId:'academy',minutes:45,
   journey:'A genuine short forest track is established between the actual contact habitat and Lumenfall teaching annex without unresolved hazards.',
   uncontested:true,witnessIndex:travelIndex}});
 A.equal(journeyResult.arrived,true);
 A.equal(journeyResult.companionActuallyTravelled,true);
 A.equal(z.world.location,'academy');
 A.equal(z.beasts[source.beast.id].location,'academy');
 A.equal(z.world.minutes,travelStart+45);
 A.equal(z.table.combatants.player.stamina,staminaHuman-1);
 A.equal(z.table.combatants['beast:'+source.beast.id].stamina,staminaBeast-1);
 A.deepEqual(z.table.combatants['beast:'+source.beast.id].wounds,originalInjury);
 A.equal(CompanionJourney.history(z).length,1);
 A.equal(CompanionJourney.status(z,{beastId:source.beast.id})
  .canAttemptObservedOnwardJourney,true);
 const journeyAlter=structuredClone(z);
 journeyAlter.table.companionMedicalJourneys[0].source.originalJourney.to='ruins';
 A.throws(()=>CompanionJourney.history(journeyAlter),/Unverified companion travel identity/);
 A.throws(()=>R.act(z,{system:'health',operation:'companionLightBalm',
  params:{beastId:source.beast.id,witnessIndex:careIndex}}),
  /original isolated Light wound/);
 const invalidMedicalWitness=structuredClone(z);
 const invalidSource=invalidMedicalWitness.table.companionBalmReceipts[0];
 invalidSource.source.sourceWitness.details.noPresentHostility=false;
 invalidSource.source.sourceWitnessHash=hash(invalidSource.source.sourceWitness);
 invalidSource.seal=hash(invalidSource.source);
 A.throws(()=>Care.recordHistory(invalidMedicalWitness),
  /conservation history/);
 const badReceipt=structuredClone(z);
 badReceipt.table.companionBalmReceipts[0].source.balmAfter=999;
 A.throws(()=>Care.recordHistory(badReceipt),/conservation history/);
 A.deepEqual(Actions.clockCarry(z),ended.remainingSubMinute);
 const alter=structuredClone(z),archive=alter.table.tacticalEncounterHistory.at(-1);
 archive.source.partnerConditionsAfter[0].condition.wounds[0]=0;
 archive.seal=hash(archive.source);
 A.throws(()=>Actions.clockCarry(alter),/Unverified archived companion wound endpoint/);
 successful={ownerSource:source.seed,wildSeed:seed,attempted,choices,contacts,
  oneOriginalAttackRoll:row.beastAction.check.roll,
  ownStaminaSpent:2,observedLateralTravelMillimetres:125,
  partnerInjury:row.partnerAction.effect.result,
  playerNotHitByThatContact:true,closed:true,archiveTamperRejected:true};
}
A.ok(successful,'Real independent third body must take an actual wound while intercepting a source-generated opponent');
console.log('P4 actual moving third-body original partner interception and wounded archive PASS: '+JSON.stringify(successful));
