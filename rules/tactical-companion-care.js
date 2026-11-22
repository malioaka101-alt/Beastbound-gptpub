'use strict';
// P4: one source-owned animal-specific topical tolerance, one original
// Healing Balm, one actual Light wound and real ten-minute local care.
// No universal veterinary medicine or forced consent.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 W=require('./world'),H=require('./unified'),Combat=require('./combat'),
 Actions=require('./tactical-actions'),Partner=require('./tactical-partner-support');
const ORIGIN='source-owned-post-interception-companion-light-balm-v2',
 WITNESS='gm-witnessed-post-interception-companion-clean-care-v2',
 COMPAT='original-observed-individual-balm-tolerance-v2',MINUTES=10,ITEM='healing_balm';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function only(p,keys){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).sort().join('|')!==[...keys].sort().join('|'))
  throw Error('Individual companion care accepts only an original patient and witnessed scene index');
}
function recordHistory(s){
 const rows=s.table?.companionBalmReceipts||[];
 if(!Array.isArray(rows)||rows.length>256)throw Error('Invalid companion medical history');
 const used=new Set();let last=-1,previous=null;
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   typeof q.beastId!=='string'||typeof q.sourceWitnessHash!=='string'||
   used.has(q.sourceWitnessHash)||q.previous!==previous||
   q.sourceWitnessHash!==hash(q.sourceWitness)||
   q.sourceWitness?.type!=='story'||
   q.sourceWitness?.details?.origin!==WITNESS||
   q.sourceWitness?.details?.beastId!==q.beastId||
   q.sourceWitness?.details?.archiveSeal!==q.archiveSeal||
   q.sourceWitness?.details?.compatibleMedicalSourceHash!==q.compatibleMedicalSourceHash||
   q.sourceWitness?.details?.noPresentHostility!==true||
   q.sourceWitness?.details?.noRestraintOrCompulsion!==true||
   !s.table?.tacticalEncounterHistory?.some(x=>x.seal===q.archiveSeal)||
   !require('./tactical-partner-retrieval').history(s).some(x=>
    x.seal===q.returnReceiptSeal&&x.source.beastId===q.beastId&&
    x.source.encounterSeal===q.archiveSeal)||
   !Number.isInteger(q.atMinute)||q.atMinute<last||
   q.elapsedMinutes!==MINUTES||q.finishedMinute!==q.atMinute+MINUTES||
   !Number.isInteger(q.balmBefore)||q.balmBefore<1||
   q.balmAfter!==q.balmBefore-1||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   !Array.isArray(q.woundsAfter)||q.woundsAfter.length!==3||
   !Number.isInteger(q.woundsBefore[0])||q.woundsBefore[0]<1||
   q.woundsAfter[0]!==q.woundsBefore[0]-1||
   !eq(q.woundsAfter.slice(1),q.woundsBefore.slice(1))||
   q.noNewRoll!==true||q.medicalRngBefore!==q.medicalRngAfter||
   !Number.isInteger(q.medicalRngBefore)||q.noForcedConsent!==true||
   q.noOtherRecoveryOrSafetyInferred!==true)
   throw Error('Unverified original companion treatment conservation history');
  used.add(q.sourceWitnessHash);last=q.finishedMinute;previous=row.seal;
 }
 return rows;
}
function context(s,id){
 if(s?.mechanicsVersion!==2||typeof id!=='string'||s.battle||s.encounter||
  s.table?.realm?.riftWalk?.active||
  (s.world?.planeId&&s.world.planeId!=='mortal'))
  throw Error('A completed mortal-world encounter and current individual companion required');
 Actions.clockCarry(s);
 const past=s.table?.tacticalEncounterHistory?.at(-1),q=past?.source,
  battle=q?.battle,opening=battle?.tacticalOpening?.source;
 if(!past||q.outcome!=='local-disengagement'||!opening||
  s.world.location!==opening.location||s.world.minutes<q.finished)
  throw Error('No originally completed local physical disengagement for field care');
 const b=s.beasts?.[id],c=s.table?.combatants?.['beast:'+id],
  pair=Partner.individual(s,id),player=s.table?.combatants?.player;
 // A player-only escape is not proof that a wounded third patient arrived.
 if(!require('./tactical-partner-retrieval').actualReturn(s,id,past.seal))
  throw Error('The injured companion has not physically returned from the original contact site');
 if(!b||!pair||!c||s.table?.healthModel!=='wounds-v1'||
  !Array.isArray(c.wounds)||c.wounds.length!==3||
  c.status!=='ok'||c.wounds[0]<1||c.wounds[1]>0||c.wounds[2]>0||
  c.conditions?.length||c.ward||player?.status!=='ok'||player.stamina<1||
  s.player.conditions?.length)
  throw Error('One conscious present partner with an original isolated Light wound and an able handler required');
 const initial=battle.tacticalActions?.initial?.partnerSources?.rows?.find(x=>x.id===id),
  strike=battle.tacticalActions?.rows?.find(x=>x?.source?.result?.partnerAction?.beastId===id&&
   x.source.result.partnerAction.effect?.result==='Light wound');
 if(!initial?.beast||!strike||
  strike.source.result.partnerAction.tissueSourceHash!==
   hash(initial.beast.combatAssessment?.interceptionTissue))
  throw Error('Current Light wound lacks an original physical interposition receipt');
 const evidence=b.companionMedicalEvidence,earlier=initial.beast.companionMedicalEvidence,
  tissue=initial.beast.combatAssessment?.interceptionTissue;
 if(!evidence||!eq(evidence,earlier)||evidence.origin!==COMPAT||
  evidence.beastId!==id||evidence.species!==b.species||
  evidence.evolutionStage!==b.evolutionStage||
  !Number.isInteger(evidence.observedAtMinute)||
  evidence.observedAtMinute<0||evidence.observedAtMinute>q.started||
  evidence.item!==ITEM||evidence.dose!==1||
  evidence.contactRegion!==tissue?.contactRegion||
  evidence.previouslyToleratedTopicalDose!==true||
  evidence.previouslyAcceptedGentleHandling!==true||
  !prose(evidence.individualToleranceObservation)||
  !prose(evidence.individualHandlingObservation))
  throw Error('Prior original species-specific balm tolerance and voluntary handling evidence required');
 if(/terrified|panicked|hostile|fleeing|desperate|agitated/i.test(String(b.mood))||
  b.needs?.hunger>=70||b.needs?.fatigue>=70||b.condition<60||
  b.injuries?.length||b.conditions?.length)
  throw Error('Current distressed animal cannot be handled through this narrow gentle care method');
 return {b,c,pair,past,evidence};
}
function choice(s,{b,pair,past}){
 const n=Crypto.createHash('sha256').update([s.seed,b.id,past.seal,
  'independent-injured-companion-balm-handling-v2'].join('|')).digest()[0]%100;
 const chance=Math.max(5,Math.min(92,Math.floor(pair.trust/2)+
  Math.floor(pair.willingness/3)+Math.floor(pair.respect/10)));
 return n<chance;
}
function status(s,p={}){
 only(p,['beastId']);
 const b=s.beasts?.[p.beastId];
 if(!b||!s.player.partnerIds?.includes(p.beastId)||b.location!==s.world.location)
  return {knownAndPresent:false};
 const c=s.table?.combatants?.['beast:'+p.beastId],
  observed=c?Combat.observedCombatant(c).condition:'unknown';
 let canAttempt=false,reason='';
 try{context(s,p.beastId);canAttempt=true;}
 catch(e){reason=e.message;}
 return {knownAndPresent:true,beastId:p.beastId,observedCondition:observed,
  basicBalmEligibility:canAttempt,reason:canAttempt?
   'A source-supported gentle treatment may be attempted if the animal accepts':reason,
  treatmentIsNotGuaranteed:true,requiresIndependentAnimalAcceptance:true,
  severeCareRequiresSeparateQualifiedSource:!!c&&
   (c.wounds?.[1]>0||c.wounds?.[2]>0||c.status!=='ok'),
  noUnverifiedVeterinarianOrAutomaticHealing:true};
}
function treat(s,p={}){
 only(p,['beastId','witnessIndex']);
 const {beastId,witnessIndex}=p;
 if(!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Current original witnessed clean care scene required');
 const {b,c,pair,past,evidence}=context(s,beastId),
  rows=recordHistory(s),event=s.log?.[witnessIndex],d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(s)||event.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'actualCleanAccessibleLightWound|archiveSeal|beastId|compatibleMedicalSourceHash|currentGentleHandlingObservation|currentSafeSurfaceObservation|location|noPresentHostility|noRestraintOrCompulsion|noSpecialistOrCriticalTreatmentInferred|origin|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||d.archiveSeal!==past.seal||
  d.compatibleMedicalSourceHash!==hash(evidence)||
  d.location!==s.world.location||d.worldMinute!==s.world.minutes||
  d.actualCleanAccessibleLightWound!==true||d.noPresentHostility!==true||
  d.noRestraintOrCompulsion!==true||d.noSpecialistOrCriticalTreatmentInferred!==true||
  !prose(d.currentGentleHandlingObservation)||!prose(d.currentSafeSurfaceObservation))
  throw Error('An authentic current clean noncoercive care witness is required');
 const witnessHash=hash(event);
 if(rows.some(x=>x.source.sourceWitnessHash===witnessHash))
  throw Error('The same treatment opportunity has already been spent');
 if(!choice(s,{b,pair,past}))
  throw Error('The independent injured companion declines current gentle handling');
 const stock=s.player.inventory?.[ITEM];
 if(!Number.isInteger(stock)||stock<1)
  throw Error('One real owned Healing Balm is required');
 const items=H.planItems(s,{[ITEM]:-1}),
  before=[...c.wounds],start=s.world.minutes,rng=s.rngState,sta=c.stamina;
 H.applyItems(s,items);
 Combat.completedLightBalm(s,'beast:'+beastId);
 const after=[...c.wounds],treatmentRngAfter=s.rngState;
 if(treatmentRngAfter!==rng)
  throw Error('The original single balm application cannot roll a second medical die');
 // Actual days and independent world lives can use the ordinary world RNG.
 // The intervention itself is proven to have consumed no medical die BEFORE
 // advancing real time; do not prohibit legitimate NPC/ecology world ticks.
 E.advance(s,MINUTES);W.finalizeTime(s,start);H.sync(s,{source:'wounds'});
 const returned=require('./tactical-partner-retrieval').actualReturn(s,beastId,past.seal);
 const source={origin:ORIGIN,beastId,sourceWitnessHash:witnessHash,
  sourceWitness:structuredClone(event),returnReceiptSeal:returned.seal,
  archiveSeal:past.seal,compatibleMedicalSourceHash:hash(evidence),
  previous:rows.at(-1)?.seal??null,atMinute:start,finishedMinute:s.world.minutes,
  elapsedMinutes:MINUTES,balmBefore:stock,balmAfter:s.player.inventory[ITEM]??0,
  woundsBefore:before,woundsAfter:after,noNewRoll:treatmentRngAfter===rng,
  medicalRngBefore:rng,medicalRngAfter:treatmentRngAfter,
  noForcedConsent:true,noOtherRecoveryOrSafetyInferred:true};
 if(source.balmAfter!==stock-1||source.finishedMinute!==start+MINUTES||
  c.stamina!==sta||source.noNewRoll!==true)
  throw Error('Companion treatment violated original time, inventory or wound conservation');
 const receipt={source,seal:hash(source)};
 (s.table.companionBalmReceipts||=[]).push(receipt);
 C.event(s,'injury',b.name+' accepts an individually compatible Healing Balm for one original Light wound.',{
  origin:ORIGIN,beastId,receiptSeal:receipt.seal,
  elapsedMinutes:MINUTES,balmConsumed:1,
  observedCondition:Combat.observedCombatant(c).condition,
  noOtherWoundsTreated:true,noFutureSafetyGuaranteed:true});
 recordHistory(s);
 return {treated:true,beastId,observedCondition:Combat.observedCombatant(c).condition,
  used:ITEM,quantity:1,elapsedMinutes:MINUTES,originalWound:'one Light wound',
  noOtherWoundsTreated:true,noNewDie:true,sourceReceiptSeal:receipt.seal,
  noAutomaticFutureSafety:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,COMPAT,MINUTES,status,treat,choice,recordHistory});
