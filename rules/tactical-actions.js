'use strict';
// #189 P3: shared timed short unarmed contact, guard, pursuit and physical
// withdrawal in the actual tactical encounter. Only witnessed bounded
// trajectories and material response. No v1 damage→energy conversion.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Q=require('./typed-quantity'),Combat=require('./combat'),Agency=require('./combat-agency'),
 H=require('./unified'),Impact=require('./tactical-impact');
const WITNESS='gm-witnessed-tactical-mundane-action-v2',ORIGIN='candidate-tactical-mundane-action-v2',
 END='candidate-tactical-physical-disengagement-v2',T=4000000n,MINUTE=60000000n,MAX=32;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 intents=['strike','weapon_strike','guard','withdraw','advance','obstructed_advance','capture','maintain_containment','release_containment','aftermath_withdraw','aftermath_observe','aftermath_aid','cast_spark','qi_strike','sea_burst','physique_burst','constitution_burst','cast_spark_surface','qi_strike_surface','cast_ward','ward_hold','ward_release','reinforce_activate','reinforce_hold','reinforce_release','three_body_contact','signal_nonhostility','parley','take_cover','leave_cover'];
function n(q,k){if(q?.kind!==k)throw Error('Exact typed action geometry and calibration required');return Q.validate(q);}
function condition(c){return {stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked};}
function bodies(s){return {player:condition(Combat.get(s,'player')),beast:condition(Combat.get(s,s.battle.enemyId))};}
// Combat.attack may spend an original defensive reaction. Without this
// snapshot, resimulating a successful braced supernatural strike differs.
function reactions(s){
 const x=c=>({reactionUsed:c.reactionUsed===true,pressing:c.pressing===true});
 return {player:x(Combat.get(s,'player')),beast:x(Combat.get(s,s.battle.enemyId))};
}
function valid(c){return c.status==='ok'&&(!c.ward||(c.wardSource==='arcane_ward'&&c.candidateWardExpiresAt?.kind==='elapsed'))&&!c.conditions?.length&&Array.isArray(c.wounds)&&c.wounds.length===3&&c.wounds.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=c.boxes[i]);}
function wardState(s){
 const c=Combat.get(s,'player');
 return {ward:c.ward?structuredClone(c.ward):null,source:c.wardSource??null,expires:c.candidateWardExpiresAt??null};
}
function restoreWard(c,q){
 if(!q||Object.keys(q).sort().join('|')!=='expires|source|ward'||
  !(q.source===null||q.source==='arcane_ward')||
  (q.source===null?(q.ward!==null||q.expires!==null):
   (!Number.isInteger(q.ward?.steps)||q.ward.steps<0||q.ward.steps>3||
    q.ward?.magnitude!==0||q.expires?.kind!=='elapsed'||Q.validate(q.expires)<1n)))
  throw Error('Unverified original timed Ward state');
 c.ward=q.ward?structuredClone(q.ward):null;
 if(q.source===null){delete c.wardSource;delete c.candidateWardExpiresAt;}
 else {c.wardSource=q.source;c.candidateWardExpiresAt=structuredClone(q.expires);}
}
function hasInjury(c){return c.wounds.some(x=>x>0)||Combat.penalty(c)>0;}
function fieldReady(d,p,b){
 const injury=hasInjury(p)||hasInjury(b);
 if(!injury&&d.currentInjuredFunction!==undefined)throw Error('No recorded current injury to reconcile');
 if(!injury)return;
 const z=d.currentInjuredFunction;
 if(!z||!prose(z.playerFunctionalObservation)||!prose(z.beastFunctionalObservation)||
  z.currentLocalMotionAndContactSupported!==true||z.noHealingOrRestoredFunctionAssumed!==true)
  throw Error('Current wound-specific functional support required before further fighting');
}
function openingRound(f){return (f.tacticalMovement||[]).length+1;}
function project(s){
 const f=s.battle,j=f.tacticalActions;if(j===undefined)return s;
 if(!j||!j.initial||j.initialSeal!==hash(j.initial)||j.initial.openingSeal!==f.tacticalOpening.seal||
  !Array.isArray(j.rows)||!j.rows.length||j.rows.length>MAX||f.round!==openingRound(f)+j.rows.length||
  !Number.isInteger(j.initial.rng)||j.initial.rng<1||j.initial.rng>0xffffffff)
  throw Error('Invalid tactical action chronology');
 const p=structuredClone(Combat.get(s,'player')),b=structuredClone(Combat.get(s,f.enemyId));
 for(const [c,q] of [[p,j.initial.bodies.player],[b,j.initial.bodies.beast]]){
  if(!q||Object.keys(q).sort().join('|')!=='dyingRounds|moraleChecked|stamina|status|wounds'||
   !Number.isInteger(q.stamina)||q.stamina<0||q.stamina>c.maxStamina||!Array.isArray(q.wounds)||q.wounds.length!==3||
   q.wounds.some((x,i)=>!Number.isInteger(x)||x<0||x>c.boxes[i]))throw Error('Invalid original action condition');
  Object.assign(c,structuredClone(q));
 }
 if(j.initial.reserves!==undefined&&(!j.initial.reserves||!Number.isInteger(j.initial.reserves.mana)||j.initial.reserves.mana<0||!Number.isInteger(j.initial.reserves.qi)||j.initial.reserves.qi<0||Object.keys(j.initial.reserves).sort().join('|')!=='mana|qi'))throw Error('Unverified original active technique reserves');
 if(j.initial.reactions!==undefined){
  const z=j.initial.reactions;
  if(!z||Object.keys(z).sort().join('|')!=='beast|player'||
   [z.player,z.beast].some(c=>!c||Object.keys(c).sort().join('|')!=='pressing|reactionUsed'||
    typeof c.reactionUsed!=='boolean'||typeof c.pressing!=='boolean'))
   throw Error('Unverified original defensive reaction snapshot');
  for(const [c,k] of [[p,'player'],[b,'beast']])Object.assign(c,structuredClone(z[k]));
 }
 delete p.candidateBurstCharge; // No pre-existing charge at opening; rebuild from committed actions.
 if(j.initial.wardStart!==undefined)restoreWard(p,j.initial.wardStart);
 if(j.initial.reinforcementStart!==undefined)
  require('./tactical-meridian-reinforcement').restore(p,j.initial.reinforcementStart);
 if(j.initial.partnerSources!==undefined&&
  !require('./tactical-partner-support').sameSourcesExceptEnergy(j.initial.partnerSources,require('./tactical-partner-support').sources(s)))
  throw Error('Companion source changed during the committed tactical interval');
 if(j.initial.nativeEnergy!==undefined){
  const original=s.beasts?.[f.beastId];
  if(!original||!Number.isInteger(j.initial.nativeEnergy)||j.initial.nativeEnergy<0||
   j.initial.nativeEnergy>original.maxEnergy)
   throw Error('Original native energy snapshot is invalid');
 }
 const restored={...s.beasts};
 for(const row of j.initial.partnerSources?.rows||[])
  if(row.beast&&Number.isInteger(row.beast.energy))restored[row.id]={...s.beasts[row.id],energy:row.beast.energy};
 const partners={...s.table.combatants};
 for(const [id,c] of Object.entries(j.initial.partnerBodies||{}))
  if(partners['beast:'+id])partners['beast:'+id]=structuredClone(c);
 const projected={...s,rngState:j.initial.rng,
  beasts:{...restored,...(j.initial.nativeEnergy!==undefined?{
   [f.beastId]:{...s.beasts[f.beastId],energy:j.initial.nativeEnergy}}:{})},
  player:{...s.player,stamina:p.stamina,...(j.initial.reserves?{mana:j.initial.reserves.mana,qi:j.initial.reserves.qi}:{})},
  table:{...s.table,combatants:{...partners,player:p,[f.enemyId]:b}},
  battle:{...f,round:openingRound(f),
   ...(j.initial.coverStart!==undefined?{playerCover:structuredClone(j.initial.coverStart)}:{}),
   ...(j.initial.tacticalMaterialsStart!==undefined?{
    tacticalMaterials:structuredClone(j.initial.tacticalMaterialsStart)
   }: {})}};
 if(j.initial.independentArcaneParticipant)return require('./independent-arcane-field').restoreWildParticipant(projected,j.initial.independentArcaneParticipant);
 return j.initial.independentQiParticipant?require('./independent-original-qi-strike').restoreParticipant(projected,j.initial.independentQiParticipant):projected;
}
function start(motion){
 if(motion.pending||motion.closeRange?.collision&&!motion.impact?.postMotion)return null;
 const elapsed=motion.impact?.postMotion?Q.add(motion.elapsed,motion.impact.postMotion.elapsed):motion.elapsed;
 return {separation:motion.separation,elapsed,
  extent:motion.closeRange?Q.make('distance',n(motion.separation,'distance')-n(motion.closeRange.surfaceClearance,'distance')):null,
  ended:false,steps:0,last:null};
}
// Bind the actual paid, carried and equipped asset to the original
// encounter. A v1 weapon action provides accuracy, never typed joules.
function weaponSource(s){
 const item=s.player.equippedWeapon;
 if(!item)return null;
 const asset=require('./equipment').ownedAsset(s,item);
 const entry=Object.entries(s.player.combatActions||{}).find(([,a])=>a.item===item);
 if(asset.quantity!==1||!entry)throw Error('Original paid equipped weapon required');
 const action=require('./player-combat-action').profile(s,entry[0]);
 return {item,actionId:entry[0],assetRoot:asset.originalRoot,modifier:action.modifier,canNonlethal:action.canNonlethal};
}
function profile(s,d,actor,physical,weapon=null,amplification=null){
 const a=d?.[actor+'Action'];
 const force=n(a?.force,'force'),stroke=n(a?.loadedStroke,'distance'),reach=n(a?.reachBeyondSurface,'distance');
 const activeForce=actor==='player'&&amplification?.channel==='force';
 if(!force||(actor==='beast'?force>100n:force>100n&&!a.extendedForceSupport&&!activeForce)||!stroke||stroke>20n||!reach||reach>(weapon?2000n:500n)||
  !Number.isInteger(a.transferPermille)||a.transferPermille<0||a.transferPermille>1000||
  !prose(a.individualActionCalibration)||!prose(a.contactSurfaceObservation)||
  (weapon?(!eq(a.originalEquippedWeapon,weapon)||(!activeForce&&a.noActivePower!==true)||(weapon.canNonlethal?a.witnessedBluntNonlethalContact!==true:a.witnessedLethalWeaponContact!==true)||!prose(a.originalMaterialAndReachObservation)):(!activeForce&&a.noWeaponOrActivePower!==true))||a.supportedNoBodyDisplacement!==true)
  throw Error('Current individual mundane contact calibration required');
 let permanentForceSource=null;
 if(activeForce){
  if(a.extendedForceSupport!==undefined||a.noWeaponOrActivePower===true||a.noActivePower===true)throw Error('Paid physical amplification is not passive force');
 }else if(actor==='player'){
  const sourceSystems=Object.keys(physical?.contributions||{}),
   earlyAnatomy=force>100n&&sourceSystems.length===1&&
    ['meridian','body'].includes(sourceSystems[0]);
  if(earlyAnatomy){
   permanentForceSource=require('./tactical-physical-force').physicalSource(
    s,physical,a.force,a.extendedForceSupport).source;
  }else{
   // All other historical calibrated player force paths still use their
   // original validator; the candidate early Meridian/Body provenance
   // overlay does NOT grant new strength to unrelated systems.
   require('./tactical-physical-force').validate(
    s,physical,a.force,a.extendedForceSupport);
  }
 }else if(a.extendedForceSupport!==undefined)
  throw Error('Independent beast force needs its own original capability owner');
 const work=force*stroke*BigInt(a.transferPermille);
 if(work%1000n)throw Error('Fractional transmitted action work unresolved');
 const energy=work/1000n,localTolerance=a.targetTissue?.intrinsicLocalTolerance===true?require('./tactical-intrinsic-contact').tolerance(physical,a.targetTissue):null,
  passiveTissue=localTolerance?localTolerance.tissue:a.targetTissue,
  targetTissue=actor==='beast'?require('./tactical-local-qi-amplification').tolerance(passiveTissue,amplification):passiveTissue,
  steps=Impact.tissue(targetTissue,energy,{field:true});
 require('./tactical-mortal-time').calibration(targetTissue,steps);
 return {reach,work:Q.make('impact-work',force*stroke),transmitted:Q.make('impact-work',energy),steps,
  ...(permanentForceSource?{originalPermanentForceSource:permanentForceSource}:{}),
  ...(localTolerance?{intrinsicToleranceSource:localTolerance.source,targetTissue}:{})};
}
function execute(s,position,intent,event,index,previousTiming=null,companion=null,recordedFunding=null){
 if((event?.details?.hollowCrown!==undefined||recordedFunding!==null)&&!['cast_spark','cast_spark_surface','cast_ward'].includes(intent))throw Error('Hollow-Crown funding belongs to actual Arcane casting');
 if(event?.details?.independentArcaneContactOpportunity!==undefined&&(intent!=='guard'||index!==1||event.details.independentQiContactOpportunity!==undefined))
  throw Error('Independent Arcane wildlife contact requires the first isolated stationary guard interval');
 if(event?.details?.independentQiContactOpportunity!==undefined&&!['guard','strike','weapon_strike'].includes(intent))
  throw Error('Independent Qi contact currently requires a stationary guard interval');
 if(event?.details?.twinCurrent!==undefined&&!['strike','guard'].includes(intent))throw Error('Twin-Current only supports its original bounded primary action');
 if(event?.details?.localJourney!==undefined)throw Error('Sustained travel requires its original noncombat owner');
 const p=s.table.combatants.player,prior=p.candidateBurstCharge;
 // No charge survives a different action. Paid Qi is not refunded.
 if(prior&&event?.details?.chargeOperation===undefined){
  delete p.candidateBurstCharge;
  const result=executeCore(s,position,intent,event,index,previousTiming,companion,recordedFunding);
  return {...result,dissipatedBurst:{techniqueId:prior.techniqueId,packetQi:prior.packetQi,reason:'different-action'}};
 }
 return executeCore(s,position,intent,event,index,previousTiming,companion,recordedFunding);
}
function executeCore(s,position,intent,event,index,previousTiming=null,companion=null,recordedFunding=null){
 if(event?.details?.thousandCurrentRouting!==undefined&&intent!=='qi_strike')throw Error('Thousand-Current routing belongs only to one original contact strike');
 if(event?.details?.personalVariation!==undefined&&!['cast_spark','qi_strike','cast_ward'].includes(intent))throw Error('Personal variation is reserved for its original learned action');
 if(intent==='aftermath_observe')return require('./tactical-mortal-time').resolve(s,position,event,index,bodies(s),previousTiming);
 if(intent==='aftermath_aid')return require('./tactical-mortal-time').aid(s,position,event,index,bodies(s),previousTiming);
 if(intent==='aftermath_withdraw'){
  const result=require('./tactical-aftermath').resolve(s,position,event,index,bodies(s));
  if(s.battle.playerCover)s.battle.playerCover=null;
  return result;
 }
 const supernatural=['cast_spark','qi_strike','sea_burst','physique_burst','constitution_burst','cast_spark_surface','qi_strike_surface',
  'cast_ward','ward_hold','ward_release','reinforce_activate','reinforce_hold','reinforce_release'].includes(intent);
 const f=s.battle,o=f.tacticalOpening.source,d=event?.details,prior=bodies(s),
  p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId),physical=require('./physical-capability').readPlayer(s),weapon=weaponSource(s);
 const localAmplification=d?.localQiAmplification!==undefined;
 const movingUnderWard=['take_cover','leave_cover'].includes(intent)&&
  p.ward?.steps>0&&p.wardSource==='arcane_ward',
  validDeclaredPower=supernatural||localAmplification||d?.twinCurrent!==undefined?
   d?.noUnverifiedActivePowerOrArmour===true:
   movingUnderWard?
    d?.noUnverifiedActivePowerOrArmour===true&&
    d?.noArmourWardWeaponOrActivePower===undefined&&
    d?.noArmourWardOrActivePower===undefined:
   (weapon?d?.noArmourWardOrActivePower===true:
    d?.noArmourWardWeaponOrActivePower===true);
 if(!position||position.ended||!intents.includes(intent)||index!==position.steps+1||index>MAX||
  !valid(p)||!valid(b)||s.player.conditions?.length||!eq(weapon,o.equippedMundaneSource??null)||(intent==='weapon_strike'&&!weapon)||(intent==='strike'&&weapon)||
  physical.unresolvedCompatibility.length||!physical.modelledBaseline)
  throw Error('Supported current mundane action condition required');
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==WITNESS||d.actorId!==o.actorId||d.beastId!==o.beastId||d.location!==o.location||
  d.openingSeal!==f.tacticalOpening.seal||d.index!==index||!eq(d.elapsed,position.elapsed)||
  !eq(d.separation,position.separation)||d.conditionSeal!==hash(prior)||
  !prose(d.currentBodyAndLaneObservation)||!prose(d.exitBoundaryObservation)||
  (['obstructed_advance','three_body_contact'].includes(intent)?
   d.restToRestClearLongitudinalLanes!==false:
   d.restToRestClearLongitudinalLanes!==true)||
  d.supportForBoundedLocalContactWithoutCentreImpulse!==(intent!=='three_body_contact')||
  !validDeclaredPower||
  (!['take_cover','leave_cover'].includes(intent)&&
    d.originalActiveWardDuringMotion!==undefined))
  throw Error('Current witnessed tactical action geometry and body support required');
 if(localAmplification&&(!['strike','weapon_strike','guard','advance','withdraw'].includes(intent)||p.ward||f.playerCover||companion||
  (['advance','withdraw'].includes(intent)?d.localMovement===undefined:d.localMovement!==undefined)||
  ['partnerOpportunity','partnerInterpositionWitness','physicalCoverInterception','contactSchedule','obstruction','containmentCalibration','verifiedTechniqueId','materialTechniqueTarget','tissueDeliveryRootHash'].some(k=>d[k]!==undefined)||
  d.noArmourWardWeaponOrActivePower!==undefined||d.noArmourWardOrActivePower!==undefined||d.standardScope!==undefined))
  throw Error('One paid integrated physical application requires its actual ordinary action, not another simultaneous technique');
 if(intent==='three_body_contact'){
  if(f.playerCover)
   throw Error('A physical cover barrier must be vacated before a simultaneous three-body collision');
  if(event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||
   event.time!==E.clock(s)||d?.origin!==WITNESS||d.actorId!==o.actorId||
   d.beastId!==o.beastId||d.location!==o.location||
   d.openingSeal!==f.tacticalOpening.seal||d.index!==index||
   !eq(d.elapsed,position.elapsed)||!eq(d.separation,position.separation)||
   d.conditionSeal!==hash(prior)||d.restToRestClearLongitudinalLanes!==false||
   d.supportForBoundedLocalContactWithoutCentreImpulse!==false||
   d.noArmourWardWeaponOrActivePower!==true||
   d.partnerInterpositionWitness!==undefined||d.partnerOpportunity!==undefined||
   d.contactSchedule!==undefined||d.obstruction!==undefined||
   d.containmentCalibration!==undefined||d.verifiedTechniqueId!==undefined||
   !prose(d.currentBodyAndLaneObservation)||
   d.disengagementSeparation?.kind!=='distance'||
   n(d.disengagementSeparation,'distance')<=n(d.separation,'distance'))
   throw Error('Actual sourced three-body original collision event required');
  if(position.containment||position.extent&&
   n(position.extent,'distance')!==n(d.playerForwardExtent,'distance')+
    n(d.beastForwardExtent,'distance'))
   throw Error('Original participant body extent contradicts collision source');
  return require('./tactical-three-body-collision').resolve(s,{
   position,event,index,p,b,weapon,physical,prior});
 }
 const reinforcementIntent=['reinforce_activate','reinforce_hold','reinforce_release'].includes(intent);
 if(d.localMovement!==undefined&&(!['advance','withdraw'].includes(intent)||f.playerCover||companion||
  ['partnerOpportunity','partnerInterpositionWitness','physicalCoverInterception','contactSchedule','obstruction','containmentCalibration','verifiedTechniqueId'].some(k=>d[k]!==undefined)))
  throw Error('Intrinsic clear-lane movement must use its actual original independent movement context');
 if(d.intentGuardResponse!==undefined&&(intent!=='reinforce_activate'||weapon||f.playerCover||companion||d.partnerOpportunity!==undefined||d.partnerInterpositionWitness!==undefined||d.physicalCoverInterception!==undefined))
  throw Error('Embodied guard cue requires its own unarmed local activation without other technique or partner');
 const Twin=require('./twin-current-maintenance'),twin=Twin.prepare(s,p,d,intent,position,companion);
 if(p.candidateMeridianReinforcement&&!reinforcementIntent&&!twin)
  throw Error('Maintained Meridian focus requires genuine next action upkeep or release; unrelated attack cannot free-stack with active Qi');
 if(['sea_burst','physique_burst','constitution_burst'].includes(intent)&&(weapon||f.playerCover||d.partnerInterpositionWitness!==undefined||d.partnerOpportunity!==undefined||d.physicalCoverInterception!==undefined))
  throw Error('The initial Sea burst adapter supports only the independently learned unarmed local contact without simultaneous cover or partner technique');
 if((d.preparedBurst!==undefined||d.chargeOperation!==undefined)&&(!['sea_burst','physique_burst','constitution_burst'].includes(intent)||companion))
  throw Error('Prepared burst belongs only to its actual single original contact action');
 const tissueReinforcement=require('./tactical-meridian-reinforcement').isTissue(d.verifiedTechniqueId),
  tissueBurst=['physique_burst','constitution_burst'].includes(intent);
 if(d.tissueDeliveryRootHash!==undefined&&!(tissueBurst||reinforcementIntent&&tissueReinforcement)||tissueReinforcement&&(weapon||f.playerCover||companion||d.partnerOpportunity!==undefined)||intent==='constitution_burst'&&companion)throw Error('Integrated tissue delivery requires one supported unarmed local technique without a second source');
 if(d.playerAction?.targetTissue?.intrinsicLocalTolerance!==undefined||
  d.beastAction?.targetTissue?.intrinsicLocalTolerance!==undefined&&
   (d.beastAction.targetTissue.intrinsicLocalTolerance!==true||!['strike','weapon_strike','guard','advance','withdraw'].includes(intent)||
    companion||d.partnerOpportunity!==undefined||d.partnerInterpositionWitness!==undefined||d.physicalCoverInterception!==undefined||
    d.beastAction.targetTissue.mortalTimingCalibration!==undefined))
  throw Error('Intrinsic resistance needs direct player-body contact; other interactions remain unresolved');
 if(d.contactSchedule?.playerResponse!==undefined&&(!['strike','weapon_strike'].includes(intent)||companion||d.partnerOpportunity!==undefined||d.partnerInterpositionWitness!==undefined))
  throw Error('Perceived-cue response requires original independently committed direct contact');
 const materialTechniqueIntent=['cast_spark_surface','qi_strike_surface'].includes(intent);
 if(materialTechniqueIntent&&d?.materialTechniqueTarget===undefined||
  !materialTechniqueIntent&&d?.materialTechniqueTarget!==undefined)
  throw Error('A material technique cannot be smuggled into an unrelated supernatural or ordinary action');
 if(d?.physicalCoverInterception!==undefined){
  if(!['strike','weapon_strike','guard','cast_spark','qi_strike',
   'cast_ward','ward_hold','ward_release'].includes(intent)||
   d.coverOpportunity!==undefined||d.partnerInterpositionWitness!==undefined||
   d.contactSchedule!==undefined)
   throw Error('Source-backed material contact does not grant a second attack, instant movement or compulsory companion intercept');
  require('./tactical-cover').materialInterceptionSource(s,d);
 }
 if(['take_cover','leave_cover'].includes(intent)){
  if(!d.coverOpportunity)throw Error('Physical cover requires actual witnessed local evidence');
 }else if(d.coverOpportunity!==undefined)
  throw Error('Current cover witness is reserved for the actual cover motion');
 if(intent==='signal_nonhostility'){
  const cue=d.nonhostilityCue;
  if(!cue||Object.keys(cue).sort().join('|')!==
   'actualSightline|currentIndividualBodyLanguageObservation|noAssumedAnimalSpeechOrConsent|noOfferedItemOrUnwitnessedApproach|observedStillness|visibleWeaponLowering'||
   cue.actualSightline!==true||cue.observedStillness!==true||
   cue.visibleWeaponLowering!==true||
   cue.noAssumedAnimalSpeechOrConsent!==true||
   cue.noOfferedItemOrUnwitnessedApproach!==true||
   !prose(cue.currentIndividualBodyLanguageObservation)||
   d.restToRestClearLongitudinalLanes!==true||
   d.partnerInterpositionWitness!==undefined||
   d.containmentCalibration!==undefined||
   d.contactSchedule!==undefined||d.obstruction!==undefined||
   d.verifiedTechniqueId!==undefined)
   throw Error('Actual unobstructed voluntary and visually observable harmless human gesture required');
 }else if(d.nonhostilityCue!==undefined)
  throw Error('A non-hostility witness can only be used for an actually observed nonviolent tactical action');
 if(intent==='parley'){
  const w=d.parleyEvidence;
  if(!w||Object.keys(w).sort().join('|')!==
   'actualMutualAudibility|beastId|currentSharedMeaningObservation|noCompelledConsentOrFutureAgreement|noHiddenAnimalKnowledge|originalCommunicativeAssessmentHash|originalSharedLanguageWitness|origin'||
   w.origin!=='gm-witnessed-real-individual-tactical-parley-v2'||
   w.beastId!==f.beastId||
   w.actualMutualAudibility!==true||
   w.originalSharedLanguageWitness!==true||
   w.noCompelledConsentOrFutureAgreement!==true||
   w.noHiddenAnimalKnowledge!==true||
   !prose(w.currentSharedMeaningObservation)||
   w.originalCommunicativeAssessmentHash!==hash(f.enemyBehavior)||
   f.enemyBehavior.canCommunicate!==true||b.sapience<3||
   d.restToRestClearLongitudinalLanes!==true||
   d.contactSchedule!==undefined||d.obstruction!==undefined||
   d.partnerInterpositionWitness!==undefined||d.verifiedTechniqueId!==undefined)
   throw Error('Real established comprehensible sapient communication, not presumed animal speech or consent, is required');
 }else if(d.parleyEvidence!==undefined)
  throw Error('Negotiation evidence cannot grant another action a free social check');
 fieldReady(d,p,b);
 const Standard=require('./tactical-standard');
 if(Standard.scope(d)&&!Standard.supportsCondition(d,prior))throw Error('Reusable assessment requires the actual unchanged wound-specific condition');
 const pe=n(d.playerForwardExtent,'distance'),be=n(d.beastForwardExtent,'distance'),extent=pe+be,
  separation=n(position.separation,'distance'),gap=separation-extent,exit=n(d.disengagementSeparation,'distance');
 if(pe<=0n||be<=0n||gap<0n||(position.extent&&n(position.extent,'distance')!==extent)||
  exit<=extent||exit>45000n||separation>45000n)
  throw Error('Unverified body extent or local disengagement boundary');
 // Both plans committed before any check. A distant attack plan closes
 // by the same witnessed gentle gait; it cannot hit from an arbitrary range.
 const Amp=require('./tactical-local-qi-amplification'),amplification=localAmplification?Amp.prepare(s,physical,d,intent,p,position.elapsed):null,
  pa=supernatural?null:amplification?.channel==='movement'?{reach:0n,steps:0,work:Q.make('impact-work','0'),transmitted:Q.make('impact-work','0')}:profile(s,d,'player',physical,weapon,amplification),ba=profile(s,d,'beast',physical,null,amplification),
  decision=Agency.choose(s,intent==='signal_nonhostility'?
   {observedNonHostility:d.nonhostilityCue}:{});
 if(['take_cover','leave_cover'].includes(intent))
  return require('./tactical-cover').resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision});
 if(['cast_ward','ward_hold','ward_release'].includes(intent))
  return require('./tactical-ward').resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding});
 if(reinforcementIntent)
  return require('./tactical-meridian-reinforcement').resolve(s,{
   position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision});
 if(p.ward)throw Error('Active Ward cannot be silently combined with unrelated attack mechanics');
 if(materialTechniqueIntent)return require('./tactical-supernatural').resolveMaterial(s,{
  position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding});
 if(supernatural)return require('./tactical-supernatural').resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding});
 const containmentIntent=['capture','maintain_containment','release_containment'].includes(intent);
 if((hasInjury(p)||hasInjury(b)||pa.steps>2||ba.steps>2)&&(['obstructed_advance'].includes(intent)||containmentIntent))throw Error('Existing specialized movement and control require their own current injury support');
 if(position.containment&&!containmentIntent)throw Error('The existing physical containment must be resolved before an unrelated action');
 if(containmentIntent)return require('./tactical-containment').resolve(s,{position,intent,decision,index,extent,separation,gap,pe,be,d,physical,p,b,weapon});
 if(d.containmentCalibration!==undefined)throw Error('Containment witness requires the original containment event owner');
 const enemyAction=decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
  decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach';
 const intrinsicMotion=d.localMovement!==undefined?require('./tactical-intrinsic-motion').resolve(physical,d,intent,enemyAction,separation,extent,amplification):null;
 const pm=intrinsicMotion?intrinsicMotion.pm:intent==='withdraw'?1000n:intent==='advance'?-1000n:intent==='obstructed_advance'?-500n:0n,
  em=intrinsicMotion?intrinsicMotion.em:enemyAction==='retreat'?1000n:enemyAction==='approach'?-1000n:0n;
 const pc=1+(twin?twin.upkeep+twin.coordination:0),bc=['strike','approach','retreat'].includes(enemyAction)?1:0;
 const arcaneOpportunity=d.independentArcaneContactOpportunity!==undefined;
 const arcaneMovingTarget=arcaneOpportunity&&d.independentArcaneContactOpportunity.movingTargetContact!==undefined,
  arcaneConcurrent=arcaneOpportunity&&d.independentArcaneContactOpportunity.concurrentContact!==undefined;
 const interfaceLaw=require('./tactical-independent-wild-contact').compatibleInterface,
  interfaceContext={intent,enemyAction,pm,em,companion,cover:f.playerCover,details:d};
 if(arcaneOpportunity&&!interfaceLaw({...interfaceContext,opportunity:d.independentArcaneContactOpportunity,
  extraConflicts:['parleyEvidence','nonhostilityCue','containmentCalibration']}))
  throw Error('Independent Arcane wildlife contact requires actual hold, retreat endpoint or reachable stationary strike and isolated interfaces');
 const independentOpportunity=d.independentQiContactOpportunity!==undefined;
 const independentMovingTarget=independentOpportunity&&d.independentQiContactOpportunity.movingTargetContact!==undefined,
  independentConcurrent=independentOpportunity&&d.independentQiContactOpportunity.concurrentContact!==undefined;
 if(independentOpportunity&&!interfaceLaw({...interfaceContext,opportunity:d.independentQiContactOpportunity,allowOrdinaryPlayerStrike:true}))
  throw Error('Independent Qi contact requires actual isolated stationary guard and hold, not simultaneous unsupported movement or aid');
 if(p.stamina<pc||b.stamina<bc||gap+pm+em<0n||separation+pm+em>45000n||
  (!intrinsicMotion&&(n(physical.modelledBaseline.speed,'speed')<500n||n(physical.modelledBaseline.acceleration,'acceleration')<250n)))
  throw Error('Unsupported action expense, travel or collision');
 if(intent==='obstructed_advance'){
  const resolved=require('./tactical-obstacle').resolve(s,{position,index,decision,enemyAction,pm,em,pc,bc,extent,separation,gap,d,physical,p,b,prior,weapon});
  if(s.battle.playerCover)s.battle.playerCover=null;
  return resolved;
 }
 if(d.obstruction!==undefined)throw Error('A witnessed obstruction requires physical collision resolution, not an open lane');
 // At one second the rest-to-rest gait has moved 125 mm. Range is a
 // physical precondition to the check, not a modifier or automatic hit.
 const attacking=['strike','weapon_strike'].includes(intent),playerReachable=attacking&&gap+em/8n<=pa.reach,
  beastReachable=enemyAction==='strike'&&gap+pm/8n<=ba.reach;
 const modifier=(weapon?weapon.modifier:Math.floor((s.player.attributes.str-10)/2)+2*C.int(s.player.skills.combat.rank,'Combat rank',0,5))-Combat.penalty(p);
 const prepared={player:{attempted:attacking,reachable:playerReachable,check:null},beast:{attempted:enemyAction==='strike',reachable:beastReachable,check:null}};
 const D=require('./situational-difficulty'),playerContext=D.forActor(d,'player'),beastContext=D.forActor(d,'opponent'),
  pHarm={nonlethal:decision.nonlethal,criticalContext:D.forActor(d,'playerCritical'),moraleContext:D.forActor(d,'playerMorale')},
  bHarm={nonlethal:weapon?weapon.canNonlethal:false,criticalContext:D.forActor(d,'opponentCritical'),moraleContext:D.forActor(d,'opponentMorale'),privateDisplay:true};
 const playerDC=D.derive(b.defense,playerContext).dc,
  interposition=require('./tactical-partner-interposition').contact(s,companion?.physicalInterposition,
    {intent,d,enemyAction,beastReachable,pm,em,receivedWork:ba.transmitted}),
  coverBonus=require('./tactical-cover').bonus(s,pm===0n?'stationary':'moving'),
  beastDC=interposition?interposition.dc:D.derive(
   Math.min(100,p.defense+(intent==='guard'?2:0)+coverBonus),beastContext).dc;
 // Only the previously witnessed one-second lateral crossing can transfer
 // a severe direct wound while the player withdraws. The original contact
 // explicitly excludes a body-centre collision and simultaneous impact.
 // Every other high-effect moving contact still requires physical resolution.
 if(!intrinsicMotion&&(pa.steps>2||ba.steps>2)&&(pm!==0n||em!==0n)&&
  !(intent==='withdraw'&&interposition?.motion&&pm===1000n&&em===0n&&
    pa.steps<=2&&beastReachable&&!playerReachable))
  throw Error('Higher injury during moving contact requires actual interrupted trajectory resolution');
 // Actual old canonical boxes and Critical/morale saves decide injury;
 // no separate injury pool. Substantial harm is resolved solely in this
 // ordinary field owner, not assumed from a successful hit.
 const rngBefore=s.rngState;Amp.spend(s,amplification);p.stamina-=pc;b.stamina-=bc;
 // An established shared channel permits one original social check.
 // It never retroactively cancels the animal's committed strike.
 let parley=null;
 if(intent==='parley'){
  const modifier=Math.floor((s.player.attributes.cha-10)/2)+
   2*C.int(s.player.skills.beastcraft.rank,'earned Beastcraft',0,5)-
   Combat.penalty(p);
  const dc=D.derive(decision.parleyDC,D.forActor(d,'player')).dc;
  const check=C.check(s,{modifier,dc,
   label:'Original intelligible wild-beast tactical parley',risky:false});
  parley={check,meaningActuallyConveyed:check.success,
   mutuallyObservedPause:check.success&&decision.plan!=='attack',
   beastStillIndependent:true,noAutomaticTruceOrBond:true,
   cannotCancelAlreadyCommittedAttack:true};
 }
 let events=null,outcomes,materialBlock=null,independentQiContact=null,independentArcaneContact=null;
 if(arcaneConcurrent){
  if(!beastReachable||playerReachable)throw Error('Concurrent Arcane contact requires actual reachable beast-only ordinary strike');
  const personal=require('./independent-arcane-field').prepareWildContact(s,event,position,index,enemyAction);
  events=require('./tactical-contact-events').independent(s,{d,pa,ba,prepared,p,b,modifier,playerDC,beastDC,weapon,decision,pHarm,bHarm,personal,discipline:'arcane'});
  outcomes=events.outcomes;independentArcaneContact=events.contact;
 }else if(independentConcurrent){
  if(!playerReachable&&!beastReachable)throw Error('Concurrent contact requires an actual reachable ordinary attack');
  const personal=require('./independent-original-qi-strike').prepareCandidateContact(s,event,position,index,enemyAction,intent);
  events=require('./tactical-contact-events').independent(s,{d,pa,ba,prepared,p,b,modifier,playerDC,beastDC,weapon,decision,pHarm,bHarm,personal});
  outcomes=events.outcomes;independentQiContact=events.contact;
 }else if(d.contactSchedule!==undefined){
  if(!playerReachable||!beastReachable||pm!==0n||em!==0n)throw Error('A timed double contact requires two actually reachable stationary committed attacks');
  events=require('./tactical-contact-events').resolve(s,{d,pa,ba,prepared,p,b,modifier,playerDC,beastDC,weapon,decision,pHarm,bHarm,physical});outcomes=events.outcomes;
 }else{
 if(playerReachable)prepared.player.check=C.check(s,{modifier,dc:playerDC,label:weapon?'Bounded equipped contact':'Bounded unarmed contact',risky:false});
 if(beastReachable)prepared.beast.check=C.check(s,{modifier:b.attackModifier-Combat.penalty(b),dc:beastDC,label:'Independent bounded contact',risky:false,privateDisplay:true});
 // Both contact attempts are at the same event time; no retroactive
 // cancellation of the second already committed check or impact.
 const ps=prepared.player.check?.success?pa.steps:0,bs=prepared.beast.check?.success?ba.steps:0;
 materialBlock=!interposition?require('./tactical-cover').interceptContact(s,{
  d,opponentCheck:prepared.beast.check,
  uncoveredDC:D.derive(Math.min(100,p.defense+
   (intent==='guard'?2:0)),beastContext).dc,
  transmitted:ba.transmitted}):null;
 outcomes={player:Combat.harm(s,p,interposition?
   (prepared.beast.check?.success?(interposition.playerSeverity??0):0):bs-Twin.prevented(twin,bs),pHarm),
  beast:Combat.harm(s,b,ps,bHarm)};
 if(interposition){
  const c=interposition.c;
  interposition.effect=Combat.harm(s,c,prepared.beast.check?.success?interposition.ownSeverity:0,{nonlethal:decision.nonlethal,privateDisplay:true,
   criticalContext:D.forActor(d,'partnerCritical'),moraleContext:D.forActor(d,'partnerMorale')});
  interposition.after=require('./tactical-partner-interposition').body(c);
 }
 }
 if(independentOpportunity&&!independentConcurrent){
  independentQiContact=require('./independent-original-qi-strike').resolveCandidateContact(s,event,position,index,enemyAction);
  if(independentQiContact?.source.attack?.hit)outcomes.beast=independentQiContact.source.attack.wound;
 }
 if(arcaneOpportunity&&!arcaneConcurrent){independentArcaneContact=require('./independent-arcane-field').resolveWildContact(s,event,position,index,enemyAction);
  if(independentArcaneContact.source.attack?.hit)outcomes.beast=independentArcaneContact.source.attack.wound;}
 H.sync(s);
 if(pm!==0n&&s.battle.playerCover)s.battle.playerCover=null;
 // Non-operational participants cannot take a fresh action. Actual
 // physical escape, medical rescue, death/time and other aftermath are
 // distinct events; do not imply departure or safety from a morale save.
 const mortalTiming=require('./tactical-mortal-time').begin(d,position,events,outcomes);
 const halted=p.status!=='ok'||b.status!=='ok';
 const aftermath=halted?{playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
  nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
  dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 const end=separation+pm+em,elapsed=Q.add(position.elapsed,Q.make('elapsed',intrinsicMotion?intrinsicMotion.time:T));
 // A genuine withdrawal ends only on reaching the independently
 // witnessed local break boundary while the opponent has not committed
 // pursuit. No automatic safety, death, bond, consent or global retreat.
 const ended=!halted&&intent==='withdraw'&&end>=exit&&['hold','retreat'].includes(enemyAction);
 const twinResult=twin?Twin.finish(twin,prepared.beast.check?.success?ba.steps:0,condition(p),elapsed):null;
 if(twinResult)require('./tactical-meridian-reinforcement').restore(p,twinResult.afterState);
 return {intent,decision,enemyAction,
  ...(twinResult?{twinCurrent:twinResult}:{}),
  ...(amplification?{localQiAmplification:amplification,learnedTechnique:{techniqueId:amplification.techniqueId,actualResource:'qi',resourceSpent:amplification.qiSpent,oneLocalPhysicalApplication:true,noWoundMagnitudeConversion:true}}:{}),
  ...(parley?{parley}:{}),
  ...(intent==='signal_nonhostility'?{observedNonhostileSignal:{
   sightlineObserved:true,independentAnimalReaction:decision.plan,
   originalAttackIntentionMayPersist:decision.originalIndependentPlan==='attack',
   noSpeechOrConsentInferred:true,noFreeMaterialOrSafetyGranted:true,
   sameOriginalOpponent:true}}:{}),
  ...(weapon?{originalEquippedWeapon:weapon}:{}),...(intrinsicMotion?{intrinsicMovement:intrinsicMotion.source}:{contactAt:arcaneOpportunity&&(independentArcaneContact.source.decision.source.window.approach||arcaneMovingTarget)?(independentArcaneContact.source.decision.source.window.approach??independentArcaneContact.source.decision.source.window.targetMotion).contactAt:events?events.firstContact:Q.make('elapsed','1000000')}),
  ...(events?{eventSequence:events.eventSequence,interrupted:events.interrupted,...(events.intrinsicResponse?{intrinsicResponse:events.intrinsicResponse}:{})}:{}),
  playerAction:prepared.player,beastAction:prepared.beast,
  supportedWork:{player:pa.work,beast:ba.work,
   ...(pa.originalPermanentForceSource?
    {playerPermanentForceSource:pa.originalPermanentForceSource}:{}),
   ...(ba.intrinsicToleranceSource?{playerIntrinsicTolerance:ba.intrinsicToleranceSource}:{}),
   ...(amplification?.channel==='impactTolerance'?{amplifiedLocalThreshold:ba.targetTissue.lightWoundReference}:{})},
  transmitted:{player:prepared.beast.check?.success?
    (interposition?(interposition.transmitted?.player??Q.make('impact-work','0')):ba.transmitted):
    Q.make('impact-work','0'),
   beast:prepared.player.check?.success?pa.transmitted:Q.make('impact-work','0'),
   ...(interposition?{
    partner:prepared.beast.check?.success?
      (interposition.transmitted?.partner??ba.transmitted):Q.make('impact-work','0'),
    ...(interposition.transmitted?{
      ground:prepared.beast.check?.success?interposition.transmitted.ground:Q.make('impact-work','0')
    }: {})
   }: {})},
  outcomes,...(independentQiContact?{independentQiContact}:{}),...(independentArcaneContact?{independentArcaneContact}:{}),
  ...(independentConcurrent||arcaneConcurrent?{independentContactSequence:events.eventSequence,simultaneousDefenseOrder:events.simultaneousDefenseOrder}:{}),...(materialBlock?{coverMaterialInterception:materialBlock}:{}),
  ...(interposition?{partnerAction:{beastId:interposition.beastId,
   combatantId:interposition.combatantId,before:interposition.before,after:interposition.after,
   effect:interposition.effect,originalOpposingCheck:prepared.beast.check,
   ownStaminaCost:interposition.ownStaminaCost,
   ownSeverity:interposition.ownSeverity,tissueSourceHash:interposition.tissueSourceHash,
   ...(interposition.origin===require('./tactical-partner-interposition').SHARED?{
    sharedContact:{origin:interposition.origin,sourceHash:interposition.sourceHash,
     playerSeverity:interposition.playerSeverity,oneContactOnly:true,
     transmitted:interposition.transmitted,
     noMultipleFullEnergyHits:true}
   }:{}),
   ...(interposition.motion?{motion:interposition.motion}:{}),
   redirectedOriginalContact:true,noOtherThreatPrevented:true}}:{}),
  playerCost:pc,beastCost:bc,after:bodies(s),rngBefore,rngAfter:s.rngState,
  ...(mortalTiming?{mortalTiming}:{}),
  position:{separation:Q.make('distance',end),elapsed,extent:Q.make('distance',extent),ended,steps:index,
   contactEstablished:end===extent,surfaceClearance:Q.make('distance',end-extent),...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:ended?'local-disengagement':null,noFuturePursuitGuarantee:true};
}
function publicResult(r){return {intent:r.intent,enemyAction:r.enemyAction,
 ...(r.hollowCrownFunding?{hollowCrown:{ambientManaSpent:r.hollowCrownFunding.debit.source.ambientSpent,personalManaSpent:r.hollowCrownFunding.debit.source.detachedSpent,noAmbientStorage:true}}:{}),
 ...(r.independentArcaneContact?{observedIndependentArcaneContact:{actorId:r.independentArcaneContact.source.actorId,accepted:r.independentArcaneContact.source.decision.source.accepted,hit:r.independentArcaneContact.source.attack?.hit??false,fizzle:!!r.independentArcaneContact.source.attack?.fizzle,...(r.independentArcaneContact.source.decision.source.window.targetMotion?{contactAfterOpponentMovement:true}:{}),...(r.independentArcaneContact.source.decision.source.window.approach?{approached:r.independentArcaneContact.source.decision.source.accepted,actualMovement:r.independentArcaneContact.source.decision.source.accepted?r.independentArcaneContact.source.decision.source.window.approach.distance:null}:{}),effect:r.independentArcaneContact.source.attack?.wound?.result??null}}:{}),
 ...(r.independentQiContact?{observedIndependentQiContact:{actorId:r.independentQiContact.source.actorId,accepted:r.independentQiContact.source.decision.source.accepted,hit:r.independentQiContact.source.attack?.hit??false,effect:r.independentQiContact.source.attack?.wound?.result??null,...(r.independentQiContact.source.interruptedBeforeContact?{interruptedBeforeContact:true}:{}),...(r.independentQiContact.source.decision.source.window.targetMotion?{contactAfterOpponentMovement:true}:{}),...(r.independentQiContact.source.decision.source.window.approach?{approached:r.independentQiContact.source.decision.source.accepted,actualMovement:r.independentQiContact.source.decision.source.accepted?r.independentQiContact.source.decision.source.window.approach.distance:null}: {})}}:{}),
 ...(r.retainedBurst?{observedRetainedBurst:{techniqueId:r.retainedBurst.techniqueId,operation:r.retainedBurst.mode,qiSpent:r.retainedBurst.qiSpent,retainedQi:r.retainedBurst.next?.packetQi??0,releasedQi:r.retainedBurst.released,dissipatedQi:r.retainedBurst.dissipated,interrupted:r.retainedBurst.interrupted}}:{}),...(r.dissipatedBurst?{observedDissipatedBurst:r.dissipatedBurst}:{}),
 ...(r.localQiAmplification?{observedLocalQiAmplification:{techniqueId:r.localQiAmplification.techniqueId,channel:r.localQiAmplification.channel,qiSpent:r.localQiAmplification.qiSpent,oneActionOnly:true}}:{}),
 ...(r.intrinsicMovement?{observedIntrinsicMovement:{direction:r.intrinsicMovement.direction,distance:r.intrinsicMovement.distance,elapsed:r.intrinsicMovement.elapsed,noActivePower:r.localQiAmplification?.channel!=='movement'}}:{}),
 ...(r.intrinsicResponse?{observedIntrinsicResponse:{contactAt:r.intrinsicResponse.contactAt,perceivedCue:true,noExtraAction:true}}:{}),
 ...(r.supportedWork?.playerIntrinsicTolerance&&r.beastAction?.check?.success?{observedIntrinsicResistance:{actualContact:true,playerEffect:r.outcomes.player.result,noActivePower:r.localQiAmplification?.channel!=='impactTolerance'}}:{}),
 ...(r.twinCurrent?{observedConcurrentMaintenance:{additionalStaminaSpent:r.twinCurrent.upkeep+r.twinCurrent.coordination,actuallyPreventedWoundSteps:r.twinCurrent.preventedSteps,stillConcentrating:!!r.twinCurrent.afterState,noExtraAction:true}}:{}),
 ...(r.maintainedMeridian?{observedMeridianSustainedDefense:{
  action:r.maintainedMeridian.action,
  ...(r.maintainedMeridian.techniqueId==='full_gate_sustained_reinforcement'?
    {actualLearned108GateForm:true}:require('./tactical-meridian-reinforcement').isDomain(r.maintainedMeridian.techniqueId)?{actualLearnedDomainForm:true,localContactMatched:r.maintainedMeridian.tissueDelivery.matched}:require('./tactical-meridian-reinforcement').isPhysique(r.maintainedMeridian.techniqueId)?{actualLearnedPhysiqueForm:true,localContactMatched:r.maintainedMeridian.tissueDelivery.matched}:require('./tactical-meridian-reinforcement').isWeb(r.maintainedMeridian.techniqueId)?
    {actualLearnedWebForm:true,alternateCircuit:r.maintainedMeridian.techniqueId==='web_alternate_sustained_reinforcement'}:{actualLearned36GateForm:true}),
  originalQiSpent:r.maintainedMeridian.qiSpent,
  actuallyPreventedWoundSteps:r.maintainedMeridian.genuinelyPreventedSteps,
  stillConcentrating:!!r.maintainedMeridian.afterState,
  noUnmeasuredForceOrInvulnerability:true,
  separateFromOriginalArcaneWard:true}}:{}),
 ...(r.maintainedMeridian?.intentResponse?{observedIntentResponse:{activatedBeforeContact:r.maintainedMeridian.intentResponse.early,reason:r.maintainedMeridian.intentResponse.reason,noExtraAction:true}}:{}),
 ...(r.seaBurstPulse?(r.intent==='constitution_burst'?{observedConstitutionBurst:{sourceOwnedQiSpent:60,oneOriginalContact:true,integratedTissueDelivery:true,noSustainedPowerOrFreeForce:true}}:r.intent==='physique_burst'?{observedPhysiqueBurst:{sourceOwnedQiSpent:30,oneOriginalContact:true,integratedTissueDelivery:true,noSustainedPowerOrFreeForce:true}}:{observedSeaBurst:{sourceOwnedQiSpent:12,oneOriginalContact:true,noSustainedPowerOrFreeForce:true}}):{}),
 ...(r.thousandCurrentRouting?{observedThousandCurrentRouting:{additionalQiSpent:r.thousandCurrentRouting.source.extraQi,additionalStaminaSpent:r.thousandCurrentRouting.source.extraStamina,oneContactOnly:true}}:{}),
 ...(r.meridianActiveCirculation?{observedMeridianCirculation:{
  sourceOwnedQiSpent:r.meridianActiveCirculation.source.qiCost,
  singleOriginalLowerGateStrike:true,
  noSustainedPowerOrFreeForce:true,
  oneActuallyElapsedAction:true,
  noPrivateAnatomyDisclosed:true}}:{}),
 ...(r.supportedWork?.playerPermanentForceSource?
  {observedEarnedAnatomicalForce:{
   system:r.supportedWork.playerPermanentForceSource.system,
   actuallySourceVerifiedDuringThisAction:true,
   noNewActiveReinforcement:true,
   noMaximumFromPresentContact:true}}:{}),
 ...(r.materialTechniqueContact?{observedTechniqueMaterialContact:{
  originalTechnique:r.materialTechniqueContact.techniqueId,
  individualNonlivingFeatureActuallyTargeted:true,
  ...(r.materialTechniqueContact.techniqueId==='arcane_spark'?{
   observableArcaneContact:r.materialTechniqueContact.actuallyFormedArcaneContact,
   existingRealMaterialNotAutomaticallyDamaged:true,
   noManaToJoulesInferred:true}:{
   originalPhysicalContact:true,
   observedFace:r.materialTechniqueContact.materialResponse?.primaryFace,
   visibleFracture:r.materialTechniqueContact.materialResponse?.materialFailure===true,
   existingBodyForceNotMagicallyConvertedFromQiDamage:true}),
  noHiddenBarrierCapacityOrPrivateBeastStatsExposed:true}}:{}),
 ...(r.coverMaterialInterception?{observedMaterialCoverContact:{
  originalPhysicalContactStoppedByOccupiedCover:true,
  exposedBodyNotStruckByThisPhysicalContact:true,
  originalArcaneWardNotSpentOnThisMiss:true,
  observedFace:r.coverMaterialInterception.materialResponse.primaryFace,
  visibleFracture:r.coverMaterialInterception.materialResponse.materialFailure,
  noHiddenWallCapacityOrForceDisclosed:true}}:{}),
 ...(r.coverEvent?{observedCover:{
  action:r.coverEvent.action,kind:r.coverEvent.kind,
  effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true,
  ...(r.coverEvent.wardContinuity?{observedOriginalWardMotion:{
   finitePriorWardContinued:true,
   wardAbsorbedActualContact:r.coverEvent.wardContinuity.absorbedRealContact,
   originalWardExpiredOrCollapsed:r.coverEvent.wardContinuity.expired,
   noNewCastOrManaGranted:true,
   physicalCoverDidNotDefendBeforeOccupation:true}}:{})}}:{}),
 ...(r.parley?{observedParley:{check:r.parley.check,
  meaningActuallyConveyed:r.parley.meaningActuallyConveyed,
  mutuallyObservedPause:r.parley.mutuallyObservedPause,
  noAutomaticTruceOrBond:true,
  cannotCancelAlreadyCommittedAttack:true}}:{}),
 ...(r.humanWarning&&r.humanWarning.actuallyWarned?{
  witnessedBystanderWarning:require('./tactical-witnessed-human-warning').publicResult(r.humanWarning)
 }:{}),
 ...(r.observedNonhostileSignal?{observedNonhostileSignal:{
  sightlineObserved:true,independentAnimalReaction:r.observedNonhostileSignal.independentAnimalReaction,
  noSpeechOrConsentInferred:true,noFreeMaterialOrSafetyGranted:true}}:{}),...(r.learnedTechnique?{learnedTechnique:r.learnedTechnique}:{}),...(r.wardEvent?{wardEvent:r.wardEvent}:{}),...(r.observedNativeAbility?{observedNativeAbility:r.observedNativeAbility}:{}),...(r.partnerResponse?{observedPartnerResponse:{beastId:r.partnerResponse.beastId,response:r.partnerResponse.response,observedSignal:r.partnerResponse.observedSignal,noAutomaticCombatBonus:true,...(r.partnerResponse.nativeProtection?{observedNativeProtection:require('./tactical-partner-native').published(r.partnerResponse.nativeProtection)}:{})}}:{}),
 ...(r.companionCollision?{observedThreeBodyCollision:{
  companionId:r.companionCollision.beastId,
  playerEffect:r.outcomes.player.result,opponentEffect:r.outcomes.beast.result,
  companionEffect:r.companionCollision.effect.result,
  trueSimultaneousContact:true,noExtraAttackRoll:true,
  noGuaranteedSafetyOrHealing:true
 }}:{}),
 ...(r.partnerAction?{observedPhysicalInterposition:{beastId:r.partnerAction.beastId,
  ownStaminaCost:r.partnerAction.ownStaminaCost,
  ...(r.partnerAction.sharedContact?{observedSharedImpact:{
    playerAndCompanionBothAtRisk:true,
    playerObservedEffect:r.outcomes.player.result,
    conservedSingleContact:true,
    noSecondAttackRoll:true
   }}:{}),
  ...(r.partnerAction.motion?{observedLateralStep:r.partnerAction.motion.lateralTravel,
   contactAt:r.partnerAction.motion.at,
   noFuturePositionAssumed:true}:{}),
  observedInjury:r.partnerAction.effect.result,
  medicalAttentionRequired:r.partnerAction.originalOpposingCheck?.success===true&&r.partnerAction.ownSeverity>=3,
  noAutomaticTreatmentOrHealing:true,oneContactRedirected:true,
  noGuaranteedSafety:true}}:{}),
 playerCheck:r.playerAction.check,opponentReached:r.beastAction.reachable,
 playerEffect:r.outcomes.player.result,opponentEffect:r.outcomes.beast.result,
 playerCost:r.playerCost,ended:r.position.ended,objective:r.objective,...(r.aftermath?{aftermath:r.aftermath}:{}),...(r.emergencyAid?{emergencyAid:r.emergencyAid}:{}),...(r.obstruction?{obstruction:require('./tactical-obstacle').observed(r.obstruction)}:{}),...(r.captureEvent?{captureEvent:r.captureEvent}:{}),...(r.interrupted?{interrupted:r.interrupted}:{}),...(r.eventSequence?{eventSequence:r.eventSequence.map(x=>({at:x.at,actor:x.actor,result:x.result}))}:{})};}
function read(s,base,motion){
 let pos=start(motion);const j=s.battle.tacticalActions;
 if(j===undefined)return pos;
 if(!pos)throw Error('Actions cannot bypass unfinished physical motion');
 const Practice=require('./native-technique-practice');
 if(j.initial.nativePracticeProtocol!==undefined&&j.initial.nativePracticeProtocol!==Practice.PROTOCOL)throw Error('Unverified native technique practice protocol');
 if(j.initial.nativePracticeProtocol===Practice.PROTOCOL&&Practice.relevant(j.initial)&&s.table.tacticalEncounterHistory?.length)clockCarry(s);
 Practice.verifySources(s,j.initial,s.battle.beastId,s.battle.tacticalOpening.source.started);
 // Existing movement/impact replay already reconciled the initial
 // canonical body snapshot. Reexecute each deterministic check on a
 // private scratch copy; no second committed dice or wound.
 if(base.rngState!==s.battle.tacticalOpening.source.rngAtOpening)
  throw Error('Original tactical action RNG foundation changed');
 const scratch=structuredClone(base),used=new Set();let previousTiming=null;
 for(let i=0;i<j.rows.length;i++){
  const row=j.rows[i],q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.index!==i+1||
   q.openingSeal!==s.battle.tacticalOpening.seal||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   q.previous!==(i?j.rows[i-1].seal:j.initialSeal))throw Error('Unverified tactical action receipt');
  if(q.standardBasis!==undefined){
   const derived=require('./tactical-standard').derive(scratch,pos,q.intent,i+1,j.rows.slice(0,i),bodies(scratch));
   if(q.standardBasis!==derived.basisSeal||!eq(q.witness,derived.witness))throw Error('Unverified reused ordinary combat assessment');
  }
  const companion=require('./tactical-partner-support').response(scratch,q.witness,i+1,q.intent),
   bystander=require('./tactical-witnessed-human-warning').respond(scratch,q.witness,i+1);
  if(companion?.nativeProtection)require('./tactical-partner-native').commit(scratch,companion.nativeProtection);
  // The restored independent participant owns only its pre-contact
  // history. Reconstruct the matching stock prefix for that same first
  // action, then restore the verified full ledger for subsequent replay.
  const npcAmbient=q.witness.details?.independentArcaneContactOpportunity?.hollowCrown!==undefined,
   Stock=npcAmbient?require('../world/hollow-crown-ambient-supply'):null,full=Stock?scratch.table[Stock.KEY]:null;
  if(Stock){const H=require('./arcane-hollow-crown'),cursor=j.initial.independentArcaneParticipant?.ambientStockCursor;
   scratch.table[Stock.KEY]=H.stockPrefix(scratch,cursor,scratch.world.minutes).table[Stock.KEY];}
  const resolved=execute(scratch,pos,q.intent,q.witness,i+1,previousTiming,companion,q.result?.hollowCrownFunding??null);
  if(Stock)scratch.table[Stock.KEY]=full;
  const result={...resolved,...(companion?{partnerResponse:companion}:{}),
   ...(bystander?{humanWarning:bystander}:{})};
  if(!eq(result,q.result))throw Error('Unverified tactical action result or physical consequence');
  previousTiming=result.mortalTiming??null;
  pos={...result.position,last:publicResult(result)};scratch.battle.round++;used.add(q.witnessHash);
 }
 if((j.initial.independentArcaneParticipant&&!require('./independent-arcane-field').sameWildParticipant(scratch,s,j.initial.independentArcaneParticipant))||(j.initial.independentQiParticipant&&!require('./independent-original-qi-strike').sameParticipant(scratch,s,j.initial.independentQiParticipant))||!eq(bodies(scratch),bodies(s))||!eq(scratch.table.combatants.player.candidateBurstCharge??null,s.table.combatants.player.candidateBurstCharge??null)||
  (j.initial.wardStart!==undefined&&!eq(wardState(scratch),wardState(s)))||
  (j.initial.reinforcementStart!==undefined&&
   !eq(require('./tactical-meridian-reinforcement').snapshot(scratch.table.combatants.player),
    require('./tactical-meridian-reinforcement').snapshot(s.table.combatants.player)))||
  (j.initial.nativeEnergy!==undefined&&scratch.beasts[s.battle.beastId].energy!==s.beasts[s.battle.beastId].energy)||
  scratch.rngState!==s.rngState||s.player.stamina!==bodies(s).player.stamina||
  (j.initial.reserves&&(scratch.player.mana!==s.player.mana||scratch.player.qi!==s.player.qi))||
  (j.initial.reactions&&!eq(reactions(scratch),reactions(s)))||
  (j.initial.tacticalMaterialsStart!==undefined&&
   !eq(scratch.battle.tacticalMaterials??{},s.battle.tacticalMaterials??{}))||
  (j.initial.coverStart!==undefined&&
   !eq(scratch.battle.playerCover??null,s.battle.playerCover??null))||
  (j.initial.partnerSources&&!eq(require('./tactical-partner-support').energies(scratch),
   require('./tactical-partner-support').energies(s)))||
  (j.initial.partnerBodies&&Object.keys(j.initial.partnerBodies).some(id=>
   !eq(scratch.table.combatants['beast:'+id],s.table.combatants['beast:'+id]))))
  throw Error('Tactical actions do not match canonical wound and RNG state');
 return pos;
}
function clockSplit(carry,elapsed){
 const total=n(carry,'elapsed')+n(elapsed,'elapsed');
 if(n(carry,'elapsed')>=MINUTE||n(elapsed,'elapsed')>200000000n)throw Error('Invalid tactical clock carry');
 return {minutes:Number(total/MINUTE),remainder:Q.make('elapsed',total%MINUTE)};
}
function clockCarry(s){
 const rows=s.table.tacticalEncounterHistory||[],shared=require('./shared-world-clock').read(s);let end=-1;
 const seen=new Set(),verifiedPrefix=[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid tactical encounter history');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||![END,'candidate-tactical-arena-completion-v2','candidate-tactical-independent-completion-v2'].includes(q.origin)||seen.has(q.openingSeal)||
   !Number.isSafeInteger(q.started)||q.started<end||!Number.isInteger(q.finished)||q.finished>s.world.minutes||
   (q.origin===END?(q.battle?.tacticalOpening?.seal!==q.openingSeal||
    !['local-disengagement','terminal-player'].includes(q.outcome)||
    q.battle?.tacticalActions?.rows?.at(-1)?.source?.result?.objective!==q.outcome||
    !eq(q.finalCondition,q.battle.tacticalActions.rows.at(-1).source.result.after)||
    (q.outcome==='terminal-player'&&q.finalCondition?.player?.status!=='dead')||
    !eq(q.elapsed,q.battle.tacticalActions.rows.at(-1).source.result.position.elapsed)):
    (q.origin==='candidate-tactical-independent-completion-v2'?(q.battle?.tacticalOpening?.seal!==q.openingSeal||q.battle?.rows?.at(-1)?.source?.result?.ended!==true||!eq(q.elapsed,q.battle.rows.at(-1).source.result.elapsed)):
     (q.battle?.entrySeal!==q.openingSeal||!q.battle?.rows?.at(-1)?.source?.result?.outcome||
     !eq(q.elapsed,q.battle.rows.at(-1).source.result.position.elapsed)))))
   throw Error('Unverified tactical encounter clock history');
  if(q.origin==='candidate-tactical-arena-completion-v2')require('./tactical-arena').verifyArchived(s,q);
  else if(q.origin==='candidate-tactical-independent-completion-v2')require('./tactical-independent-field').verifyArchived(s,q);
  else verifyArchivedActionChain(q,s,verifiedPrefix);
  const split=clockSplit(q.carryBefore,q.elapsed);
  if(q.finished!==q.started+split.minutes||!eq(q.carryAfter,split.remainder))throw Error('Unverified tactical time conservation');
  end=q.finished;seen.add(q.openingSeal);verifiedPrefix.push(row);
 }
 if((s.table.localPhysicalApplications||[]).some(x=>x.source?.clockOrdinal!==undefined))require('./player-local-physical-application').read(s);
 // The same original damage source survives completed combats and
 // chronological world ticks; another local fight may not reset it.
 if(s.mechanicsVersion===2)require('./tactical-material-continuity').all(s);
 return shared.carry;
}
function verifyArchivedActionChain(q,s,verifiedPrefix=[]){
 const f=q.battle,j=f.tacticalActions,used=new Set(),Practice=require('./native-technique-practice');
 if(j.initial?.nativePracticeProtocol!==undefined&&j.initial.nativePracticeProtocol!==Practice.PROTOCOL)throw Error('Unverified native technique practice protocol');
 const space=f.originalSpace,first=space?.sourceEvent;
 if(!space||space.origin!=='original-engine-wildlife-encounter-distance'||
  space.beastId!==f.beastId||space.location!==f.tacticalOpening?.source?.location||
  !Number.isInteger(space.distanceMetres)||space.distanceMetres<2||space.distanceMetres>17||
  !first||first.type!=='encounter'||first.details?.origin!=='engine-local-wildlife-encounter'||
  first.details.beastId!==f.beastId||first.details.location!==space.location||
  first.details.distanceMetres!==space.distanceMetres||
  space.sourceEventHash!==hash(first)||
  f.tacticalOpening?.source?.originalSpaceHash!==hash(space))
  throw Error('Unverified archived original wildlife sighting source');
 if(!j.initial||j.initialSeal!==hash(j.initial)||j.initial.openingSeal!==q.openingSeal||
  f.tacticalOpening.seal!==hash(f.tacticalOpening.source)||f.tacticalOpening.source.started!==q.started||
  !Array.isArray(j.rows)||!j.rows.length||j.rows.length>MAX)throw Error('Unverified archived original action foundation');
 Practice.verifySources(s,j.initial,f.beastId,q.started);
 if(j.rows.some(r=>r.source?.witness?.details?.hollowCrown!==undefined||r.source?.result?.hollowCrownFunding!==undefined))require('./arcane-early-capability').permanent(s);
 let previous=j.initialSeal,last=null;
 const materialLedger=structuredClone(j.initial.tacticalMaterialsStart??{});
 // A closed battle may outlive short encounter logs or later ordinary
 // animal rest. Preserve the native spend from its signed ORIGINAL
 // tactical receipts; never compare to a changing future wildlife pool.
 let independentQiPrior=null;
 let nativeEnergy=j.initial.nativeEnergy,
  remainingQi=j.initial.reserves?.qi,
  meridianMaintained=j.initial.reinforcementStart??null,retained=null;
 if(meridianMaintained!==null)
  throw Error('A new actual battlefield cannot begin with a previously unverified active maintained Meridian state');
 const partnerRemaining=new Map((j.initial.partnerSources?.rows||[])
  .map(x=>[x.id,x.beast?.energy??null]));
 const partnerBodyRemaining=new Map(Object.entries(j.initial.partnerBodies||{})
  .map(([id,c])=>[id,require('./tactical-partner-interposition').body(c)]));
 if(nativeEnergy!==undefined&&(!Number.isInteger(nativeEnergy)||nativeEnergy<0||
   !Number.isInteger(q.nativeEnergyAfter)||q.nativeEnergyAfter<0||
   q.nativeEnergyAfter>nativeEnergy))
  throw Error('Unverified archived native energy conservation');
 for(let i=0;i<j.rows.length;i++){
  const x=j.rows[i],r=x?.source;
  if(!r||x.seal!==hash(r)||r.origin!==ORIGIN||r.openingSeal!==q.openingSeal||r.index!==i+1||
   r.previous!==previous||r.witnessHash!==hash(r.witness)||used.has(r.witnessHash)||
   r.result?.position?.steps!==i+1||(last&&!eq(r.witness.details.elapsed,last.position.elapsed)))
   throw Error('Unverified archived original action commitment chain');
  independentQiPrior=require('./independent-original-qi-strike').verifyArchivedContact(s,f,x,independentQiPrior);
  require('./independent-arcane-field').verifyArchivedWild(s,f,x);
  if(last&&n(r.result.position.elapsed,'elapsed')<=n(last.position.elapsed,'elapsed'))throw Error('Unverified archived elapsed action order');
  if(!require('./tactical-intrinsic-motion').verifyArchived(x,f.tacticalOpening.source.actorId)||!require('./tactical-intrinsic-contact').verifyArchived(x,f.tacticalOpening.source.actorId))throw Error('Unverified archived intrinsic local motion or contact');
  const personalVariation=r.witness.details.personalVariation!==undefined||r.result?.learnedTechnique?.personalVariation!==undefined?require('./creation-design').verifyArchivedVariation(s,x,q.started):null,
   routing=r.witness.details.thousandCurrentRouting!==undefined||r.result?.thousandCurrentRouting!==undefined?require('./meridian-thousand-current-combat').verifyArchived(s,q,x,i,verifiedPrefix,remainingQi):null,
   extraQi=routing?.extraQi??(personalVariation&&r.intent==='qi_strike'?personalVariation.extraEnergy:0),
   qiAction=['qi_strike','qi_strike_surface'].includes(r.intent),
   qiPulse=r.result?.meridianActiveCirculation,
   qiSpent=r.result?.learnedTechnique?.actualResource==='qi'?
     r.result.learnedTechnique.resourceSpent:0;
  if(qiPulse!==undefined||qiAction&&j.initial.activeQiProvenance!==undefined){
   const Qi=require('./meridian-qi-strike');
   if(!qiAction||!Qi.verifyTacticalPulse(
     qiPulse,r.witness.details,r.witness.details.elapsed,qiSpent-extraQi)||
     r.result.learnedTechnique?.techniqueId!=='qi_strike'||
     r.result.learnedTechnique?.actualResource!=='qi'||
     !Number.isInteger(remainingQi)||
     qiPulse.source.qiBefore!==remainingQi||
     qiPulse.source.qiAfter!==remainingQi-(qiSpent-extraQi))
    throw Error('Unverified one-contact First-Gate Qi circulation, seal or original reserve expenditure');
  }
  if(qiAction&&j.initial.activeQiProvenance!==undefined&&
   j.initial.activeQiProvenance!==require('./meridian-qi-strike').ACTIVE)
   throw Error('Unknown original active Qi source version');
  if((['sea_burst','physique_burst','constitution_burst'].includes(r.intent)&&r.witness.details.chargeOperation===undefined)||r.result?.seaBurstPulse!==undefined){
   const B=require('./meridian-sea-burst');(r.intent==='constitution_burst'?B.constitution:r.intent==='physique_burst'?B.physique:B).verifyArchived(s,x,remainingQi,q.started);
  }
  retained=require('./meridian-retained-burst').verifyStep(s,retained,x,remainingQi,q.started);
  if(!require('./tactical-local-qi-amplification').verifyArchived(s,x,remainingQi,q.started,f.tacticalOpening.source.actorId))throw Error('Unverified original paid local physical amplification');
  if(qiSpent){
   if(!Number.isInteger(qiSpent)||qiSpent<0||
    !Number.isInteger(remainingQi)||remainingQi<qiSpent)
    throw Error('Historical Qi cannot be spent beyond its original finite reserve');
   remainingQi-=qiSpent;
  }
  const Reinforce=require('./tactical-meridian-reinforcement'),
   full=r.result?.maintainedMeridian;
  if(full?.techniqueId===Reinforce.FULL_ID){
   const learned=require('./meridian-sustained-reinforcement').full.learned(s);
   if(!learned||learned.gateSourceHash!==full.gateSourceHash||
    learned.learnedAtMinute>q.started||full.afterState&&
    full.afterState.learnedAtMinute!==learned.learnedAtMinute)
    throw Error('Archived full-Gate defense requires the original independently earned personal lesson before the encounter');
  }
  if(Reinforce.isDirected(full?.techniqueId)){
   const proof=require('./meridian-sustained-reinforcement').forTechnique(full.techniqueId).verifyAt(s,q.started);
   if(proof.sourceHash!==full.gateSourceHash||proof.learnedAtMinute!==full.webLearnedMinute)
    throw Error('Archived Web defense must use its own original personally learned healthy directed circuit before the encounter');
   if(Reinforce.isTissue(full.techniqueId)&&!eq(full.tissueDelivery,require('./meridian-physique-delivery').defence(r.witness.details,proof.root.tissueDelivery,{reached:r.result.beastAction.reachable,native:!!r.result.nativeAbility})))throw Error('Archived integrated tissue contact region differs');
  }
  if(full?.intentResponse!==undefined||r.witness?.details?.intentGuardResponse!==undefined)
   require('./meridian-intent-response').verifyArchived(s,x,q.started);
  meridianMaintained=r.witness.details.twinCurrent!==undefined||r.result.twinCurrent!==undefined?require('./twin-current-maintenance').archive(s,meridianMaintained,x,(last?.after??j.initial.bodies).player):Reinforce.archivedStep(meridianMaintained,x);
  if(j.initial.tacticalMaterialsStart!==undefined){
   const observed=r.witness?.details?.physicalCoverInterception,
    block=r.result?.coverMaterialInterception,
    check=r.result?.beastAction?.check,
    materialSource=observed?.originalMaterialAssessment,
    id=materialSource?.materialSourceId,
    priorMaterial=id?materialLedger[id]:null;
   if(observed!==undefined){
    if(!observed||!materialSource||!priorMaterial||
     !['guard','strike','weapon_strike','cast_spark','qi_strike',
      'cast_ward','ward_hold','ward_release'].includes(r.intent)||
     observed.origin!==require('./tactical-cover').INTERCEPT_WITNESS||
     observed.actuallySamePreviouslyDamagedFeature!==true||
     observed.noDoubleWardOrWoundResult!==true||
     observed.noUnobservedFragmentsOrNewTarget!==true||
     typeof observed.currentIndependentPhysicalContactLane!=='string'||
     observed.currentIndependentPhysicalContactLane.trim().length<25||
     observed.currentIndependentPhysicalContactLane.length>900)
     throw Error('Archival material contact lacks a previous actually measured, occupied original barrier');
    const priorHash=require('node:crypto').createHash('sha256').
     update(JSON.stringify(materialSource)).digest('hex');
    if(priorHash!==priorMaterial.sourceHash)
     throw Error('Archived material source cannot be exchanged for a different wall');
   }
   if(block!==undefined){
    const Material=require('./tactical-material-response'),
     d=r.witness?.details,
     sourceAction=d?.beastAction,
     force=sourceAction?.force,stroke=sourceAction?.loadedStroke;
    if(!observed||!check||!materialSource||!priorMaterial||
     !force||!stroke||force.kind!=='force'||stroke.kind!=='distance'||
     !Number.isInteger(sourceAction.transferPermille)||
     sourceAction.transferPermille<0||sourceAction.transferPermille>1000||
     !Number.isInteger(block.bareDefense)||block.bareDefense<2||
     block.bareDefense>=check.dc||
     !Number.isInteger(check.total)||check.success!==false||
     check.total<block.bareDefense||check.total>=check.dc||
     block.coveredDefense!==check.dc||
     block.originalOpponentCheck?.roll!==check.roll||
     block.originalOpponentCheck?.total!==check.total||
     block.originalOpponentCheck?.dc!==check.dc||
     block.originalOpponentCheck?.success!==false||
     block.physicalCoverOnly!==true||
     block.noWardStepOrHumanWoundFromThisMiss!==true||
     block.noSecondOpponentRollOrResource!==true||
     r.result.outcomes?.player?.result!=='no effect')
     throw Error('Archival cover intercepted no real original independent strike');
    const amount=Q.validate(force)*Q.validate(stroke)*BigInt(sourceAction.transferPermille);
    if(amount%1000n!==0n)throw Error('Archival beast contact work was fractional');
    const calculated=Material.resolve(materialSource,
     Q.make('impact-work',amount/1000n),{
      location:f.tacticalOpening.source.location,now:q.started,
      previous:priorMaterial});
    if(block.origin!==require('./tactical-cover').INTERCEPT||
     block.featureId!==id||block.sourceHash!==priorMaterial.sourceHash||
     !eq(block.materialResponse,calculated))
     throw Error('Archival previously measured material capacity and actual independent strike contact did not conserve');
    materialLedger[id]=Material.record(calculated);
   }
   const t=r.result?.materialTechniqueContact,
    witnessTechnique=r.witness?.details?.materialTechniqueTarget,
    techniqueIntent=['cast_spark_surface','qi_strike_surface'].includes(r.intent);
   if(techniqueIntent||witnessTechnique!==undefined||t!==undefined){
    const Super=require('./tactical-supernatural'),
     a=witnessTechnique?.originalMaterialAssessment,
     id=a?.materialSourceId,prior=id?materialLedger[id]:null,
     hashA=a?hash(a):null,
     spark=r.intent==='cast_spark_surface',
     expectedTechnique=spark?'arcane_spark':'qi_strike',
     spend=t?.resourceSpent;
    if(!techniqueIntent||!t||!witnessTechnique||!a||!prior||
     witnessTechnique.origin!==Super.SURFACE_WITNESS||
     witnessTechnique.techniqueId!==expectedTechnique||
     t.origin!==Super.SURFACE||
     t.techniqueId!==expectedTechnique||
     t.featureId!==id||t.sourceHash!==hashA||
     prior.sourceHash!==hashA||
     t.originalResource!==(spark?'mana':'qi')||
     t.originalAuthoredWoundDamage!==(spark?6:8)||
     t.noBeastBodyOrSecondTargetHit!==true||
     t.noInventedMagicalForceOrFragments!==true||
     r.result.learnedTechnique?.techniqueId!==expectedTechnique||
     r.result.learnedTechnique?.resourceSpent!==spend||
     r.result.outcomes?.beast?.result!=='no effect'||
     r.result.playerAction?.nonlivingSourceTarget!==true||
     r.result.playerCost!==1||
     r.result.coverMaterialInterception!==undefined)
     throw Error('Archived distinct learned supernatural material attack requires the same original target and single cost');
    if(spark){
     const c=t.castingCheck;
     if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||
      !Number.isInteger(c.modifier)||c.modifier<-100||c.modifier>100||
      c.dc!==12||
      !Number.isInteger(c.margin)||
      !['exceptional','strong','success','setback','failure'].includes(c.degree)||
      t.originalCastingDC!==12||
      !c||t.actuallyFormedArcaneContact!==c.success||
      t.noMaterialDamageInferred!==true||
      t.materialResponse!==undefined||
      t.originalBoundedPhysicalWork!==undefined||
      !Number.isInteger(spend)||spend!==(c.success?2:c.degree==='setback'?1:2)||
      !eq(r.result.playerAction.check?.roll,c.roll)||
      !eq(r.result.playerAction.check?.success,c.success)||
      c.success!==C.resolvedCheck(c.roll,c.modifier,c.dc,false).success||
      c.margin!==C.resolvedCheck(c.roll,c.modifier,c.dc,false).margin||
      c.degree!==C.resolvedCheck(c.roll,c.modifier,c.dc,false).degree)
      throw Error('Archived Arcane material contact must use one authentic original casting result and spend real Mana without converting wound damage to joules');
    }else{
     const x=witnessTechnique?.qiContact,
      material=r.result.materialTechniqueContact.materialResponse,
      permanent=t.originalPermanentForceSource;
     if(!x||!material||x.force?.kind!=='force'||
      x.loadedStroke?.kind!=='distance'||
      !Number.isInteger(x.transferPermille)||x.transferPermille<1||
      x.transferPermille>1000||
      t.exactContactWithoutSecondD20!==true||
      t.noQiWoundDamageToPhysicalWork!==true||
      t.actuallyFormedArcaneContact!==undefined||
      spend!==3||
      !require('./tactical-physical-force').verifyArchivedSource(
       x.force,x.structuralForceProof,permanent))
      throw Error('Archived physically contacted Qi surface must retain the authentic permanent anatomy proof without inventing active force');
     const total=Q.validate(x.force)*Q.validate(x.loadedStroke)*
      BigInt(x.transferPermille);
     if(total<1000n||total%1000n!==0n)
      throw Error('Archived reinforced physical work cannot be inferred fractionally from authored Qi wound damage');
     const work=Q.make('impact-work',total/1000n),
      response=require('./tactical-material-response').resolve(a,work,{
       location:f.tacticalOpening.source.location,now:q.started,
       previous:prior});
     if(!eq(t.originalBoundedPhysicalWork,work)||
      !eq(t.materialResponse,response))
      throw Error('Archived source-owned physical Qi strike cannot change the measured material response');
     materialLedger[id]=require('./tactical-material-response').record(response);
    }
   }
   const assessed=r.witness?.details?.obstruction?.materialAssessment,
    actual=r.result?.obstruction?.materialResponse;
   if(!!assessed!==!!actual)
    throw Error('Original physical material impact lacks its matching source witness');
   if(actual){
    const Material=require('./tactical-material-response'),
     expected=Material.resolve(assessed,r.result.obstruction.barrierAbsorbed,{
      location:f.tacticalOpening.source.location,now:q.started,
      previous:materialLedger[assessed.materialSourceId]??null});
    if(!eq(expected,actual))
     throw Error('Archived original material fatigue and fracture receipt do not conserve');
    materialLedger[expected.featureId]=Material.record(expected);
   }
  }
  const originalPlayerForce=r.result?.supportedWork?.playerPermanentForceSource;
  if(originalPlayerForce!==undefined){
   const a=r.witness?.details?.playerAction;
   if(!a||a.force?.kind!=='force'||
    !require('./tactical-physical-force').verifyArchivedSource(
     a.force,a.extendedForceSupport,originalPlayerForce))
    throw Error('Archived originally earned Meridian/Body combat force must have its actual source-verified body and witnessed loaded observation');
  }
  if(!require('./tactical-partner-support').verifyArchivedResponse(r.result.partnerResponse,r.witness,f.tacticalOpening,r.index,j.initial,r.intent,partnerRemaining,verifiedPrefix))
   throw Error('Unverified archived independent partner opportunity and response');
  const action=r.result.partnerAction,physical=r.result.partnerResponse?.physicalInterposition;
  if(!!action!==!!physical)throw Error('Unverified historical third-body interposition');
  if(action){
   if(action.combatantId!=='beast:'+action.beastId||action.beastId!==physical.beastId||
    !['guard','withdraw'].includes(r.intent)||
    action.ownStaminaCost!==(physical.motion?2:1)||
    !!action.motion!==!!physical.motion||
    (action.motion&&!eq(action.motion,physical.motion))||
    (r.intent==='guard'&&action.motion!==undefined)||
    (r.intent==='withdraw'&&!action.motion)||
    action.redirectedOriginalContact!==true||
    action.noOtherThreatPrevented!==true||!eq(action.before,partnerBodyRemaining.get(action.beastId))||
    !Number.isInteger(action.ownSeverity)||action.ownSeverity<0||action.ownSeverity>4||
    typeof action.tissueSourceHash!=='string'||
    !eq(action.originalOpposingCheck,r.result.beastAction.check)||
    action.after?.stamina!==action.before.stamina-action.ownStaminaCost-(action.effect?.staminaLost||0)||
    action.after?.status!==action.effect?.status||
    !eq(action.after?.wounds,action.effect?.wounds??action.before.wounds))
    throw Error('Unverified archived original third-body wound consequence');
   if(action.motion){
    const b=j.initial.partnerSources.rows.find(x=>x.id===action.beastId)?.beast;
    if(!b||!eq(action.motion,require('./tactical-partner-interposition').laneMotion({
     world:{minutes:j.initial.partnerSources.minute},beasts:{[b.id]:b}
    },b,r.witness.details.partnerInterpositionWitness))||
     r.witness.details.partnerInterpositionWitness.movingContact===undefined||
     r.result.beastAction?.reachable!==true)
     throw Error('Unverified archived original first-second partner movement');
   }
   const b=j.initial.partnerSources.rows.find(x=>x.id===action.beastId)?.beast;
   const attacking=r.witness.details.beastAction,
    work=n(attacking.force,'force')*n(attacking.loadedStroke,'distance')*
     BigInt(attacking.transferPermille);
   if(work%1000n)throw Error('Archived companion transmitted work is fractional');
   const originalWork=Q.make('impact-work',work/1000n),
    shared=r.witness.details.partnerInterpositionWitness?.sharedContact,
    exposure=b&&(shared?
     require('./tactical-partner-interposition').sharedWork(
      r.witness.details.partnerInterpositionWitness,originalWork,
      attacking.targetTissue,b):
     require('./tactical-partner-interposition').recipientSeverity(b,originalWork)),
    partnerWork=shared?exposure?.transmitted.partner:originalWork,
    playerWork=shared?exposure?.transmitted.player:Q.make('impact-work','0');
   if(action.ownSeverity!==exposure?.ownSeverity||
    action.tissueSourceHash!==exposure?.tissueSourceHash||
    !!action.sharedContact!==!!shared||
    (shared&&(!eq(action.sharedContact?.transmitted,exposure.transmitted)||
     action.sharedContact?.playerSeverity!==exposure.playerSeverity||
     action.sharedContact?.sourceHash!==exposure.sourceHash||
     !eq(r.result.transmitted.ground,action.originalOpposingCheck?.success?
      exposure.transmitted.ground:Q.make('impact-work','0'))))||
    !eq(r.result.transmitted.player,action.originalOpposingCheck?.success?
     playerWork:Q.make('impact-work','0'))||
    !eq(r.result.transmitted.partner,action.originalOpposingCheck?.success?
     partnerWork:Q.make('impact-work','0')))
    throw Error('Unverified original source-owned shared companion contact and injury');
   partnerBodyRemaining.set(action.beastId,action.after);
  }
  if(!require('./tactical-witnessed-human-warning').verifyArchived(
   r.result.humanWarning,r.witness,f.tacticalOpening,j.initial.partnerSources?.seed??null,r.index,j.initial.partnerRound))
   throw Error('Unverified original independent local human warning opportunity');
  const triple=r.result.companionCollision,model=r.result.collision3;
  if(!!triple!==!!model)throw Error('Unverified original three-body collision patient receipt');
  if(triple){
   const id=triple.beastId,
    companion=j.initial.partnerSources?.rows?.find(x=>x.id===id)?.beast,
    enemy=j.initial.collisionEnemyAssessment;
   if(!companion||!enemy||r.intent!=='three_body_contact'||
    !r.witness.details.threeBodyCollision||
    triple.combatantId!=='beast:'+id||
    triple.sourceAssessmentHash!==hash(companion.combatAssessment)||
    !eq(triple.before,partnerBodyRemaining.get(id))||
    triple.staminaCost!==2||
    triple.after?.stamina!==triple.before.stamina-2-(triple.effect?.staminaLost||0)||
    triple.after?.status!==triple.effect?.status||
    !eq(triple.after?.wounds,triple.effect?.wounds??triple.before.wounds))
    throw Error('Unverified original companion collision condition');
   const input=r.witness.details.threeBodyCollision,
    reconstructed=require('./tactical-three-body-collision').law(input,
     {separation:r.witness.details.separation,
      extent:Q.add(r.witness.details.playerForwardExtent,r.witness.details.beastForwardExtent)},
     companion,{combatAssessment:enemy});
   if(!eq(model,reconstructed)||r.result.playerCost!==2||
    r.result.beastCost!==1||
    r.result.enemyAction!=='independently-committed-collision')
    throw Error('Unverified conserved original three-body collision');
   partnerBodyRemaining.set(id,triple.after);
  }else if(r.intent==='three_body_contact')
   throw Error('Original three-body collision lacks actual third participant');
  const pn=r.result.partnerResponse?.nativeProtection;
  if(pn){
   const law=require('./tactical-partner-native').lawForOrigin(pn.origin),
    beast=j.initial.partnerSources?.rows?.find(x=>x.id===pn.beastId)?.beast,
    cost=Practice.archived(j.initial,verifiedPrefix,beast,pn.visibilityContext,pn.refinement);
   if(!law||pn.energyBefore!==partnerRemaining.get(pn.beastId)||
    pn.energySpent!==cost||pn.energyAfter!==pn.energyBefore-cost||
    pn.energyAfter<0)
    throw Error('Unverified original independent partner native Energy');
   partnerRemaining.set(pn.beastId,pn.energyAfter);
  }
  const ability=r.result.nativeAbility;
  if(ability!==undefined){
   const law=require('./tactical-native-visibility').archived(ability?.origin),assessment=j.initial.collisionEnemyAssessment,
    beast={id:f.beastId,species:assessment?.species,evolutionStage:assessment?.evolutionStage,techniques:law?[law.abilityName]:[]},
    cost=Practice.archived(j.initial,verifiedPrefix,beast,ability.visibilityContext,ability.refinement);
   if(nativeEnergy===undefined||!ability||
    Object.keys(ability).filter(k=>k!=='refinement').sort().join('|')!=='abilityName|beastId|effect|energyAfter|energyBefore|energySpent|noAdditionalCombatRoll|noPhysicalDamageInferred|origin|originalAuthoredPower|sightingHash|visibilityContext'||
    !law||ability.origin!==law.origin||ability.abilityName!==law.abilityName||
    ability.beastId!==f.beastId||
     !eq(ability.visibilityContext,r.witness?.details?.difficultyContexts?.player)||
    ability.sightingHash!==hash(f.originalSpace?.sourceEvent)||
    f.originalSpace?.sourceEvent?.details?.beastId!==f.beastId||
    ability.effect!==law.effect||ability.energyBefore!==nativeEnergy||
    ability.energySpent!==cost||ability.energyAfter!==nativeEnergy-cost||
    ability.originalAuthoredPower!==law.power||
    ability.noAdditionalCombatRoll!==true||ability.noPhysicalDamageInferred!==true||
    r.result.enemyAction!==law.action||
    r.result.observedNativeAbility?.abilityName!==law.abilityName||
     Object.keys(r.result.observedNativeAbility||{}).sort().join('|')!=='abilityName|noAutomaticDamageOrCompelledBond|observedEffect'||
     r.result.observedNativeAbility?.observedEffect!==law.observedEffect||
    r.result.observedNativeAbility?.noAutomaticDamageOrCompelledBond!==true||
    r.result.beastCost!==0||r.result.decision?.plan!=='hold'||
    f.originalSpace?.sourceEvent?.details?.species!==law.species)
    throw Error('Unverified archived individual native effect and energy');
   require('./situational-difficulty').validate(ability.visibilityContext);
   require('./tactical-native-visibility').verifyArchivedWitness(law,r.witness.details,ability.visibilityContext);
   nativeEnergy-=cost;
  }else if(['glimmer-veil','prism-flicker'].includes(r.result.enemyAction)||r.result.observedNativeAbility!==undefined)
   throw Error('Archived native ability witness lacks original Energy receipt');
  previous=x.seal;last=r.result;used.add(r.witnessHash);
 }
 // All new candidate action histories, including refused help, must close
 // with an exact partner Energy endpoint. This is not optional merely when
 // a native manifestation happened: missing rows conceal source tampering.
 if(j.initial.partnerSources!==undefined&&
  !eq(q.partnerEnergyAfter,[...partnerRemaining].map(([beastId,energy])=>({beastId,energy}))))
  throw Error('Unverified archived partner Energy endpoint');
 if(j.initial.partnerBodies!==undefined&&
  !eq(q.partnerConditionsAfter,[...partnerBodyRemaining].map(([beastId,condition])=>({beastId,condition}))))
  throw Error('Unverified archived companion wound endpoint');
 if(nativeEnergy!==undefined&&q.nativeEnergyAfter!==nativeEnergy)
  throw Error('Archived native Energy no longer matches original committed expenditure');
 if(j.initial.coverStart!==undefined&&
  !require('./tactical-cover').verifyArchivedChain(q))
  throw Error('Archived original player cover cannot be invented or repositioned between events');
 if(j.initial.tacticalMaterialsStart!==undefined&&
  !eq(f.tacticalMaterials??{},materialLedger))
  throw Error('Archived barrier cannot regenerate between source-owned impacts');
 if(retained!==null)throw Error('Closed encounter cannot retain a committed burst');
 if(!last?.position.ended||!eq(last.after,q.finalCondition)||last.objective!==q.outcome)
  throw Error('Unverified archived final original action condition');
}
function finish(s,view){
 const f=s.battle,o=f.tacticalOpening.source,carry=clockCarry(s),split=clockSplit(carry,view.elapsed),
  objective=view.last.objective,
  source={origin:END,openingSeal:f.tacticalOpening.seal,started:o.started,finished:o.started+split.minutes,
   clockOrdinal:require('./shared-world-clock').read(s).nextOrdinal,elapsed:view.elapsed,carryBefore:carry,carryAfter:split.remainder,battle:structuredClone(f),finalCondition:bodies(s),
   outcome:objective,...(f.tacticalActions?.rows?.some(r=>r.source.result.hollowCrownFunding)?{hollowCrownManaAfter:s.player.mana}:{}),...(f.tacticalActions?.initial?.nativeEnergy!==undefined?{nativeEnergyAfter:s.beasts[f.beastId].energy}:{}),...(f.tacticalActions?.initial?.partnerSources?{partnerEnergyAfter:require('./tactical-partner-support').energies(s)}:{}),
   ...(f.tacticalActions?.initial?.partnerBodies?{partnerConditionsAfter:
    Object.keys(f.tacticalActions.initial.partnerBodies).map(id=>({beastId:id,
     condition:require('./tactical-partner-interposition').body(s.table.combatants['beast:'+id])}))}:{}),
   noFuturePursuitGuarantee:true,injuredCompanionsNeedOwnReturn:true};
 if((s.table.tacticalEncounterHistory||[]).length>=4096)throw Error('Tactical encounter archive limit');
 (s.table.tacticalEncounterHistory||=[]).push({source,seal:hash(source)});
 s.table.tacticalClockCarry=split.remainder;s.battle=null;
 delete s.table.combatants.player.candidateMeridianReinforcement;
 delete s.table.combatants.player.candidateBurstCharge;
 const old=s.world.minutes;E.advance(s,split.minutes);require('./world').finalizeTime(s,old);H.sync(s,{source:'legacy'});
 C.event(s,'combat',objective==='terminal-player'?'The actual fatal physiological endpoint closes the player encounter without assuming that other dangers have cleared.':'The player reaches the witnessed local separation boundary without pursuit during the resolved interval; the encounter closes.',{
  origin:END,beastId:f.beastId,elapsed:view.elapsed,worldMinutes:split.minutes,remainingSubMinute:split.remainder,noFuturePursuitGuarantee:true});
 clockCarry(s);
 return {ended:true,objective,elapsed:view.elapsed,worldMinutes:split.minutes,remainingSubMinute:split.remainder};
}
function step(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||Object.keys(extra).length||!intents.includes(intent)||
  (witnessIndex!==undefined&&(!Number.isInteger(witnessIndex)||witnessIndex<0))||s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Original tactical contact or withdrawal intent and witness required');
 const view=require('./encounter').sceneStatus(s).tactical,pos=view.actionPosition;
 if(!pos||pos.ended)throw Error('Resolve pending physical motion before a new action');
 if(pos.aftermath&&!['aftermath_withdraw','aftermath_observe','aftermath_aid'].includes(intent))throw Error('Resolve actual incapacitation or morale aftermath before another ordinary combat action');
 if(['aftermath_withdraw','aftermath_observe','aftermath_aid'].includes(intent)&&(!pos.aftermath||witnessIndex===undefined))throw Error('Actual stopped combat and witnessed local aftermath required');
 // Once the ledger starts, unrelated original movement cannot append to
 // the historical opening path. One event owner handles further actions.
 const trial=structuredClone(s),f=trial.battle;
 if((['cast_spark','qi_strike','sea_burst','physique_burst','constitution_burst','cast_spark_surface','qi_strike_surface','cast_ward',
  'reinforce_activate','reinforce_hold','reinforce_release'].includes(intent)||s.log?.[witnessIndex]?.details?.localQiAmplification!==undefined)&&
  f.tacticalActions&&!f.tacticalActions.initial.reserves)throw Error('Older tactical action foundation has no original active power reserves');
 let standardBasis,witness;
 if(witnessIndex===undefined){
  if(!f.tacticalActions?.rows?.length||s.log.at(-1)?.type!=='combat'||!eq(s.log.at(-1)?.details,publicResult(f.tacticalActions.rows.at(-1).source.result)))
   throw Error('New observation or missing original ordinary assessment; current scene assessment required');
  const derived=require('./tactical-standard').derive(trial,pos,intent,f.tacticalActions.rows.length+1,f.tacticalActions.rows,bodies(trial));
  standardBasis=derived.basisSeal;witness=derived.witness;
 }else witness=structuredClone(s.log[witnessIndex]);
 if(witness?.details?.thousandCurrentRouting!==undefined&&trial.table.tacticalEncounterHistory?.length)clockCarry(trial);
 if(witness?.details?.partnerInterpositionWitness)
  require('./tactical-partner-interposition').prepare(trial,witness,intent);
 if(witness?.details?.threeBodyCollision)
  require('./tactical-three-body-collision').prepare(trial,witness,intent);
 if(!f.tacticalActions){
  if(trial.table.combatants.player.candidateBurstCharge)throw Error('Unverified retained charge cannot enter a new tactical action chain');
  const initial={openingSeal:f.tacticalOpening.seal,bodies:bodies(trial),rng:trial.rngState,
   reserves:{mana:trial.player.mana,qi:trial.player.qi},
   reinforcementStart:require('./tactical-meridian-reinforcement').snapshot(trial.table.combatants.player),
   activeQiProvenance:require('./meridian-qi-strike').ACTIVE,
   ...(trial.campaign?.constitutionCatalogueVersion>=8?{thousandCurrentBody:require('./meridian-thousand-current-combat').snapshot(trial)}:{}),
   reactions:reactions(trial),
   wardStart:wardState(trial),coverStart:structuredClone(f.playerCover??null),
   nativeEnergy:trial.beasts[f.beastId].energy,
   nativePracticeProtocol:require('./native-technique-practice').PROTOCOL,
   partnerSources:require('./tactical-partner-support').sources(trial),partnerRound:f.round,
   // Retain original opponent anatomy even when three-body contact occurs
   // later than the first tactical action; no retroactive source created.
   collisionEnemyAssessment:structuredClone(trial.beasts[f.beastId].combatAssessment),
   tacticalMaterialsStart:require('./tactical-material-continuity').at(trial,trial.world.location),
   partnerBodies:Object.fromEntries((trial.player.partnerIds||[])
    .filter(id=>trial.table?.combatants?.['beast:'+id])
    .map(id=>[id,structuredClone(trial.table.combatants['beast:'+id])]))};
  if(witness?.details?.independentArcaneContactOpportunity!==undefined){
   const A=require('./independent-arcane-field'),op=witness.details.independentArcaneContactOpportunity,a=A.candidateContactProfile(trial,op.actorId,op.preparedVariation,op.learnedTechniqueSource,op.hollowCrown);
   initial.independentArcaneParticipant=A.personalSnapshot(trial,op.actorId,a);
   initial.independentArcaneCarry=require('./shared-world-clock').read(trial).carry;
  }
  if(witness?.details?.independentQiContactOpportunity!==undefined){
   initial.independentQiParticipant=require('./independent-original-qi-strike').personalSnapshot(trial,witness.details.independentQiContactOpportunity.actorId);
   initial.independentQiCarry=require('./shared-world-clock').read(trial).carry;
  }
  if(f.tacticalMaterials!==undefined&&
   !eq(f.tacticalMaterials,initial.tacticalMaterialsStart))
   throw Error('Original physical site condition changed after the battlefield opened');
  f.tacticalMaterials=structuredClone(initial.tacticalMaterialsStart);
  const Practice=require('./native-technique-practice');
  if(Practice.relevant(initial)&&trial.table.tacticalEncounterHistory?.length)clockCarry(trial);
  initial.nativeExperimentProtocol=1;
  initial.nativeExperimentSources=Practice.sources(trial,initial,f.beastId,f.tacticalOpening.source.started);
  f.tacticalActions={initial,initialSeal:hash(initial),rows:[]};
 }
 const j=f.tacticalActions,previous=j.rows.at(-1)?.seal??j.initialSeal,witnessHash=hash(witness);
 if(j.rows.some(r=>r.source.witnessHash===witnessHash))throw Error('Tactical action witness already consumed');
 const companion=require('./tactical-partner-support').response(trial,witness,j.rows.length+1,intent),
  bystander=require('./tactical-witnessed-human-warning').respond(trial,witness,j.rows.length+1);
 if(companion?.nativeProtection)require('./tactical-partner-native').commit(trial,companion.nativeProtection);
 const resolved=execute(trial,pos,intent,witness,j.rows.length+1,j.rows.at(-1)?.source?.result?.mortalTiming??null,companion),
  result={...resolved,...(companion?{partnerResponse:companion}:{}),
   ...(bystander?{humanWarning:bystander}:{})},
  source={origin:ORIGIN,openingSeal:f.tacticalOpening.seal,index:j.rows.length+1,previous,witness,witnessHash,intent,result,...(standardBasis?{standardBasis}:{})};
 j.rows.push({source,seal:hash(source)});f.round++;
 require('./arcane-hollow-crown').commitFunding(trial,result.hollowCrownFunding);
 if(result.independentArcaneContact?.source?.hollowCrownFunding)require('./arcane-hollow-crown').commitFunding(trial,result.independentArcaneContact.source.hollowCrownFunding);
 C.event(trial,'combat','The committed physical actions resolve together in the witnessed interval.',publicResult(result));
 const after=require('./encounter').sceneStatus(trial).tactical;
 const close=result.position.ended?finish(trial,after.actionPosition):null;
 Object.assign(s,trial);
 return {...publicResult(result),resolved:true,resolution:standardBasis?'standard':'assessed',tactical:after,...(close||{})};
}
function witnessCondition(s){return hash(bodies(s));}
module.exports=Object.freeze({WITNESS,project,read,step,clockSplit,clockCarry,witnessCondition,weaponSource,supportsIntent:intent=>intents.includes(intent)});
