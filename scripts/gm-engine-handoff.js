'use strict';
// #189: compact GM <- engine consequence handoff, NOT a storyteller.
// Input is the state actually read before and after ONE authoritative
// transaction. No dice, narrative invention, GM voice, secret rosters,
// implicit NPC consent, source-free time or private character knowledge.
// Ordinary dialogue/known facts do not need this or a GitHub request.
const safe=x=>Number.isSafeInteger(x)?x:null;
function snapshot(s){
 if(s?.mechanicsVersion!==2||!s.player||!s.world)
  throw Error('Only actual source-owned candidate v2 state supports a GM handoff');
 const p=s.player,w=s.world,c=s.table?.combatants?.player,
  bag=p.inventory&&typeof p.inventory==='object'&&!Array.isArray(p.inventory)?
   p.inventory:{};
 const inventory=Object.fromEntries(Object.entries(bag)
  .filter(([id,n])=>typeof id==='string'&&Number.isSafeInteger(n)&&n>=0)
  .sort(([a],[b])=>a.localeCompare(b)));
 const coins=Math.round(p.coins*100);
 // The original companion-presence owner decides co-presence. A missing
 // location is unknown, not permission to narrate the partner's arrival
 // or absence, and never a source of unseen precise wound boxes.
 const nearby=require('../rules/tactical-partner-support').publicPresence(s),
  knownNearbyIds=new Set(nearby.map(x=>x.beastId)),
  observedPartners={};
 for(const sighting of nearby){
  const id=sighting.beastId,
   patient=s.table?.combatants?.['beast:'+id];
  if(patient)
   observedPartners[id]={name:sighting.name,
    condition:require('../rules/combat').observedCombatant(patient).condition};
 }
 const unconfirmedPartnerPresenceIds=(Array.isArray(p.partnerIds)?p.partnerIds:[])
  .filter(id=>typeof id==='string'&&!knownNearbyIds.has(id));
 return {
  worldMinute:safe(w.minutes),place:typeof w.location==='string'?w.location:null,
  plane:typeof w.planeId==='string'?w.planeId:'mortal',
  ownDisciplineStages:{meridian:safe(p.meridian?.stage),arcane:safe(p.arcane?.circles),soul:safe(p.soul?.phase),rift:safe(p.rift?.step),body:Array.isArray(p.body?.cycles)&&p.body.cycles.every(x=>typeof x==='string')?[...p.body.cycles]:null},
  playerResources:{stamina:safe(p.stamina),mana:safe(p.mana),qi:safe(p.qi),
   coinsScales:Number.isSafeInteger(coins)?coins:null},
  inventory,observedPartners,
  witnessedNearbyPartners:nearby.map(x=>({
   beastId:x.beastId,name:x.name,observedPresence:true,
   assistance:'not established'
  })),
  unconfirmedPartnerPresenceIds,
  originalWounds:c&&Array.isArray(c.wounds)&&c.wounds.length===3&&
   c.wounds.every(n=>Number.isInteger(n)&&n>=0)?[...c.wounds]:null,
  originalCombatStatus:typeof c?.status==='string'?c.status:null
 };
}
// Only owner-published, already observed consequences. This intentionally
// never reflects arbitrary rules objects, private combat decisions or full
// evolving world state into a supposedly player-safe GM handoff.
const OBSERVED=Object.freeze({
 'combat.exchange':['intent','enemyAction','playerCheck','playerEffect','observedParley',
  'opponentEffect','playerCost','ended','objective','observedNonhostileSignal',
  'witnessedBystanderWarning','observedThreeBodyCollision',
  'observedCover','obstruction','observedIntrinsicMovement','observedIntrinsicResponse','observedIntrinsicResistance','observedLocalQiAmplification',
  'observedPhysicalInterposition','observedPartnerResponse',
  'learnedTechnique','wardEvent','observedNativeAbility','observedSeaBurst','observedPhysiqueBurst','observedConstitutionBurst','observedIntentResponse','observedMeridianSustainedDefense','observedMeridianCirculation','aftermath'],
 'world.reportWildPatient':['reported','personId','beastId','heard',
  'acknowledged','elapsedMinutes','independentPersonDecision',
  'noGuaranteedAidTravelOrTreatment'],
 'world.seekKnownWildBeast':['searched','found','beastId',
  'minutes','staminaSpent','patientSighting',
  'noIndependentAnimalChoiceWhenImmobile',
  'noTreatmentOrConsentOnDiscovery'],
 'world.giveWildSpace':['gesture','response','firstResponse',
  'minutes','encounterContinues',
  'noRetreatAttributedToIncapacitatedAnimal',
  'noWoundTreatmentOrAnimalAgreement'],
 'world.woundedWildStatus':['observed','beastId','location',
  'observedCondition','currentSource','presenceNotConfirmed'],
 'world.offerWoundedWildFood':['offered','accepted','response',
  'foodConsumed','elapsedMinutes','originalWoundRemains',
  'independentAnimalDecision','noHealingOrBondOrContact'],
 'health.sleep':['sleptHours','restInterrupted','elapsedMinutes',
  'noFullNightRecovery','noFreeWoundHealingOrResourceRefill',
  'noFutureSafetyGuaranteed'],
 'combat.begin':['started','round','startingDistanceMetres','reengagedOriginalOpponent',
  'opponentWoundsUnchanged','opponentStaminaUnchanged'],
 'world.pursuitObserve':['observedReaction','active','noFutureSafetyGuaranteed'],
 'world.pursuitRoute':['locallyEscaped','observedReaction','minuteSpent',
  'staminaSpent','requiresActualNewPhysicalEncounter'],
 'health.companionReturn':['returned','companionActuallyReturned','noFutureSafetyGuaranteed'],
 'health.companionEvacuate':['evacuated','elapsedMinutes','playerStaminaSpent',
  'woundsUnchanged','medicalTreatmentPerformed'],
 'health.severeTransport':['patientActuallyTransported','patientId',
  'originalPatientWoundsUnchanged','medicalTreatmentPerformed'],
 'health.companionSpecialistConsult':['patientId','consultationComplete',
  'elapsedMinutes','woundsUnchanged'],
 'health.companionSpecialistCourse':['patientId','oneOriginalWoundReduced',
  'formerWound','newWound','elapsedDays','feeScales','actualFoodUnitsUsed'],
 'health.companionRehabilitate':['patientId','rehabilitationCompleted',
  'physicalFunctionRestored','lingeringFunctionalPenalty','days'],
 'health.companionFollowup':['patientId','functionalRestrictionResolved',
  'elapsedMinutes','woundsUnchanged']
});
// Explicit original player-owner observations only: no private NPC actions,
// source receipts, raw geometry, pressure snapshots or whole owner objects.
const DISCIPLINE_OBSERVED=Object.freeze({
 "material.manuscriptAction": [
  "accepted","created","transferred","manuscriptId","playerNowOwns",
  "techniqueId","variationMode","elapsedMinutes","noAutomaticLearning","noNewTechniqueOrRank"
 ],
 "meridian.circulationWork": [
  "qiSpent",
  "staminaSpent",
  "elapsedMinutes",
  "noStageOrTechnique"
 ],
 "arcane.structuralControl": [
  "manaSpent",
  "staminaSpent",
  "savedMana",
  "minutes",
  "noNewStageOrTechnique"
 ],
 "soul.selfStabilize": [
  "attempted",
  "stabilityBefore",
  "stabilityAfter",
  "reserveSpent",
  "staminaSpent",
  "minutes",
  "noResurrectionMemoryEditingOrOtherSoulChange"
 ],
 "soul.selfImprint": [
  "attempted",
  "formed",
  "id",
  "reserveSpent",
  "staminaSpent",
  "minutes",
  "active",
  "noExternalMemoryCopiedOrSentientSoulCreated"
 ],
 "soul.selfImprintRevoke": [
  "revoked",
  "id",
  "minutes",
  "noOtherPersonsMemoriesModified"
 ],
 "soul.domainPulse": [
  "attempted",
  "sustained",
  "collapsed",
  "radiusMetres",
  "minutes",
  "reserveSpent",
  "staminaSpent",
  "noAutomaticMindReadingNpcControlOrTerritoryClaim"
 ],
 "body.physiqueWork": [
  "attempted",
  "cycle",
  "points",
  "required",
  "strain",
  "staminaSpent",
  "minutes",
  "noInstantStrengthOrOtherPower"
 ],
 "body.physiqueCare": [
  "attempted",
  "cycle",
  "strain",
  "staminaSpent",
  "minutes"
 ],
 "body.physiqueComplete": [
  "attempted",
  "formed",
  "cycle",
  "staminaSpent",
  "minutes",
  "noAutomaticSpeciesTraitOrImmunity"
 ],
 "body.physiqueRepeat": [
  "attempted",
  "cycle",
  "repeated",
  "staminaSpent",
  "minutes",
  "recordedBodyStrain",
  "noSecondRankOrFreeCapacity"
 ],
 "body.physiqueAssume": [
  "attempted",
  "formed",
  "minutes",
  "staminaSpent",
  "active",
  "noAutomaticElementalDefenceOrBeastTrait"
 ],
 "body.physiqueRelease": [
  "released",
  "elapsedMinutes",
  "active",
  "noStaminaRefundNoInstantWoundHealing"
 ],
 "body.physiqueTissueWork": [
  "attempted",
  "cycle",
  "id",
  "kind",
  "observedAccumulatedProgress",
  "strain",
  "staminaSpent",
  "minutes",
  "noFreeEvolutionStageOrAutomaticNewAbility"
 ],
 "body.physiqueTissueCare": [
  "attempted",
  "cycle",
  "id",
  "kind",
  "observedAccumulatedProgress",
  "strain",
  "staminaSpent",
  "minutes"
 ],
 "body.physiqueSustain": [
  "attempted",
  "confirmed",
  "staminaSpent",
  "minutes",
  "noNewTraitsOrInstantWoundHealing"
 ],
 "rift.sense": [
  "performed",
  "success",
  "step",
  "minutes",
  "staminaSpent",
  "publicObservation",
  "comparisonObservation",
  "orientationBonus",
  "noVaultEntry",
  "noTeleportation",
  "noHiddenRouteRevealed"
 ],
 "rift.orient": [
  "performed",
  "success",
  "minutes",
  "staminaSpent",
  "orientationReady",
  "warning",
  "backlash",
  "noTeleportation",
  "noVaultEntry"
 ],
 "rift.foldStep": [
  "attempted",
  "success",
  "meters",
  "from",
  "observedPosition",
  "step",
  "staminaSpent",
  "elapsedMinutes",
  "backlash",
  "noVaultAccess",
  "noRealmTransit"
 ],
 "rift.weaveBoundary": [
  "attempted",
  "success",
  "mode",
  "segmentId",
  "activeUntil",
  "strength",
  "staminaSpent",
  "minutes",
  "wounded",
  "currentStep",
  "noPortalOpened"
 ],
 "rift.pocketBuild": [
  "attempted",
  "success",
  "pocketId",
  "capacityUnits",
  "durationHours",
  "staminaSpent",
  "minutes",
  "spatialShearWound",
  "currentStep",
  "noLivingStorage"
 ],
 "rift.pocketTransfer": [
  "success",
  "pocketId",
  "direction",
  "item",
  "units",
  "staminaSpent",
  "minutes",
  "noDuplication",
  "noPortal"
 ],
 "rift.adaptExposure": [
  "attempted",
  "success",
  "independentlyEarnedExposures",
  "realHumanPressureTolerance",
  "staminaSpent",
  "minutes",
  "spatialWound",
  "step",
  "noOtherRealmImmunity"
 ],
 "rift.realmPrepare": [
  "prepared",
  "routeId",
  "targetPlaneId",
  "staminaSpent",
  "minutes",
  "noPassageYet",
  "noPortalCreated"
 ],
 "rift.realmEnter": [
  "attempted",
  "crossed",
  "currentPlaneId",
  "originalMortalAnchor",
  "landingCoordinate",
  "staminaSpent",
  "minutes",
  "returnNotGuaranteed",
  "noVaultEntry",
  "noUniversalTravel"
 ],
 "rift.realmReturn": [
  "attempted",
  "returned",
  "currentPlaneId",
  "lastMortalAnchor",
  "staminaSpent",
  "minutes",
  "noUnverifiedPassage"
 ],
 "rift.domainForm": [
  "attempted",
  "success",
  "domainId",
  "mode",
  "segmentId",
  "areaSquareMetres",
  "activeUntil",
  "staminaSpent",
  "manaSpent",
  "minutes",
  "wounded",
  "step",
  "noPortal",
  "noGlobalRealmRewrite"
 ]
});
const scalar=x=>x===null||typeof x==='boolean'||typeof x==='string'||typeof x==='number'&&Number.isFinite(x);
function disciplineObserved(owner,result){
 const fields=DISCIPLINE_OBSERVED[owner];
 if(!result||typeof result!=='object'||Array.isArray(result))return null;
 const visible={};
 for(const k of fields)if(Object.hasOwn(result,k)&&scalar(result[k]))visible[k]=result[k];
 if(result.check&&typeof result.check==='object'){
  const c={};for(const k of ['roll','modifier','dc','total','margin','degree','success','naturalBonus'])if(Object.hasOwn(result.check,k)&&scalar(result.check[k]))c[k]=result.check[k];
  if(Object.keys(c).length)visible.check=c;
 }
 if(['meridian.circulationWork','arcane.structuralControl'].includes(owner)&&Number.isInteger(result.mastery?.degree)&&result.mastery.degree>=0&&result.mastery.degree<=9)
  visible.mastery={degree:result.mastery.degree,...(typeof result.mastery.name==='string'?{name:result.mastery.name}:{})};
 return Object.keys(visible).length?visible:null;
}
function observedFromOriginalOwner(sourceOwner,realResult){
 if(Object.hasOwn(DISCIPLINE_OBSERVED,sourceOwner))return disciplineObserved(sourceOwner,realResult);
 const fields=OBSERVED[sourceOwner];
 if(!fields||!realResult||typeof realResult!=='object'||
  Array.isArray(realResult))return null;
 const visible={};
 for(const name of fields){
  if(realResult[name]!==undefined)
   visible[name]=structuredClone(realResult[name]);
 }
 return Object.keys(visible).length?visible:null;
}
function between(before,after,{mode,sourceOwner=null,originalRuleResult=null}={}){
 if(!before||!after||!['act','rule','check'].includes(mode))
  throw Error('A real single original outcome mode and prior/current visible state required');
 if(before.worldMinute===null||after.worldMinute===null||
  after.worldMinute<before.worldMinute)
  throw Error('A narrative handoff cannot mask the original world clock going backwards');
 const changes=[];
 if(after.worldMinute!==before.worldMinute)
  changes.push({kind:'time',elapsedMinutes:after.worldMinute-before.worldMinute,
   currentMinute:after.worldMinute});
 if(after.place!==before.place)
  changes.push({kind:'location',from:before.place,to:after.place});
 if(before.plane&&after.plane&&before.plane!==after.plane)changes.push({kind:'physical-plane',from:before.plane,to:after.plane});
 for(const [system,b] of Object.entries(before.ownDisciplineStages||{})){
  const a=after.ownDisciplineStages?.[system];
  if(a!==null&&a!==undefined&&b!==null&&JSON.stringify(a)!==JSON.stringify(b))changes.push({kind:'own-discipline-structure',system,before:b,after:a});
 }
 for(const [name,b] of Object.entries(before.playerResources)){
  const a=after.playerResources[name];
  if(a!==b){
   if(a===null||b===null)continue;
   changes.push({kind:'resource',name,previous:b,current:a,delta:a-b});
  }
 }
 for(const item of [...new Set([...Object.keys(before.inventory),...Object.keys(after.inventory)])].sort()){
  const b=before.inventory[item]??0,a=after.inventory[item]??0;
  if(a!==b)changes.push({kind:'owned-inventory',item,previous:b,current:a,delta:a-b});
 }
 if(before.originalWounds&&after.originalWounds&&
  before.originalWounds.some((v,i)=>v!==after.originalWounds[i]))
  changes.push({kind:'original-player-wounds',before:before.originalWounds,
   after:after.originalWounds});
 if(before.originalCombatStatus!==after.originalCombatStatus)
  changes.push({kind:'original-player-condition',
   from:before.originalCombatStatus,to:after.originalCombatStatus});
 for(const id of Object.keys(before.observedPartners||{}).sort()){
  const b=before.observedPartners[id],a=after.observedPartners?.[id];
  if(a&&a.condition!==b.condition)
   changes.push({kind:'observed-partner-condition',partnerId:id,
    name:a.name,from:b.condition,to:a.condition});
 }
 return {
  source:'one-verified-v2-original-turn',
  mode,
  ...(sourceOwner?{originalRuleOwner:sourceOwner}:{}),
  confirmedPlayerKnownChanges:changes,
  currentlyWitnessedCompanions:after.witnessedNearbyPartners||[],
  unconfirmedCompanionPresenceIsNotProofOfAbsence:
   (after.unconfirmedPartnerPresenceIds||[]).length>0,
  ...(sourceOwner&&originalRuleResult&&observedFromOriginalOwner(sourceOwner,originalRuleResult)?
   {confirmedObservedOriginalEffects:observedFromOriginalOwner(sourceOwner,originalRuleResult)}:{}),
  otherConsequences:'Use the actual original rule output and source record for any additional effects; no hidden NPC/animal state inferred here',
  gmRole:'Freely narrate established circumstances and independent personalities; write fresh immersive prose rather than reading this ledger aloud',
  mechanicalBoundary:'Never narrate an unverified check, elapsed minute, cure, consent, possession, advancement, private NPC knowledge or outcome',
  playerIntent:'Natural freeform language is not limited to this or any other engine action catalogue',
  noAdditionalRollOrWorldTick:true
 };
}
module.exports=Object.freeze({snapshot,between,observedFromOriginalOwner});
