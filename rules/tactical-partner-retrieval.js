'use strict';
// #189 P4: leaving the original contact is not teleportation of the
// injured companion. This source-owned local retrieval uses original
// patient wounds, independent voluntary locomotion, time and Stamina.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Combat=require('./combat'),W=require('./world'),H=require('./unified'),
 Actions=require('./tactical-actions'),Partner=require('./tactical-partner-support'),
 Q=require('./typed-quantity'),Custody=require('./physical-journey-custody');
const ORIGIN='source-owned-wounded-companion-local-retrieval-v2',
 WITNESS='gm-witnessed-wounded-companion-return-route-v2',
 MINUTES=1,PLAYER_COST=2,BEAST_COST=1,MAX_DISTANCE=30000n,MAX_DELAY=120;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const num=(x,kind)=>{if(x?.kind!==kind)throw Error('Exact observed injured-patient route geometry required');return Q.validate(x);};
function history(s){
 const rows=s.table?.companionRetrievals||[],seen=new Set(),witnesses=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Invalid companion retrieval record');
 for(const row of rows){
  const r=row?.source;
  if(!r||row.seal!==hash(r)||r.origin!==ORIGIN||
   typeof r.beastId!=='string'||typeof r.encounterSeal!=='string'||
   typeof r.witnessHash!=='string'||witnesses.has(r.witnessHash)||
   seen.has(r.encounterSeal+'|'+r.beastId)||
   !Number.isInteger(r.minuteBefore)||r.minuteBefore<0||
   r.minuteAfter!==r.minuteBefore+MINUTES||
   r.playerCost!==PLAYER_COST||r.beastCost!==BEAST_COST||
   r.playerStaminaAfter!==r.playerStaminaBefore-PLAYER_COST||
   r.beastStaminaAfter!==r.beastStaminaBefore-BEAST_COST||
   r.originalWoundsUnchanged!==true||
   r.medicalRngBefore!==r.medicalRngAfter||r.noForcedTravel!==true||
   r.noFutureSafetyOrHealingInferred!==true||
   (r.localThreatReceipt!==undefined&&
    require('./tactical-pursuit').verifyLocalThreatReceipt(s,r.localThreatReceipt,r.minuteBefore)!==true)||
   r.sourceHash!==hash(r.sourceWitness)||
   r.sourceWitness?.originalEncounterSeal!==r.encounterSeal||
   hash(r.sourceWitness?.event)!==r.witnessHash||
   r.sourceWitness?.event?.details?.origin!==WITNESS||
   r.sourceWitness?.event?.details?.contactArchiveSeal!==r.encounterSeal||
   r.sourceWitness?.event?.details?.noOtherBodyCollisionOrHostility!==true||
   r.sourceWitness?.event?.details?.noForcedParticipation!==true||
   r.sourceWitness?.event?.details?.actualPatientTraversesRoute!==true||
   r.sourceWitness?.event?.details?.beastId!==r.beastId||
   r.sourceWitness?.event?.details?.worldMinute!==r.minuteBefore||
   !Array.isArray(r.woundsBefore)||r.woundsBefore.length!==3||
   r.woundsBefore.some(x=>!Number.isInteger(x)||x<0)||
   !s.table?.tacticalEncounterHistory?.some(x=>x.seal===r.encounterSeal))
   throw Error('Unverified injured companion return conservation history');
  seen.add(r.encounterSeal+'|'+r.beastId);witnesses.add(r.witnessHash);
 }
 return rows;
}
function context(s,id){
 if(s?.mechanicsVersion!==2||typeof id!=='string'||s.battle||s.encounter||
  s.table?.realm?.riftWalk?.active||
  (s.world?.planeId&&s.world.planeId!=='mortal'))
  throw Error('A completed mortal-world encounter is required for a patient return');
 Actions.clockCarry(s);
 const archive=s.table?.tacticalEncounterHistory?.at(-1),q=archive?.source,
  f=q?.battle,o=f?.tacticalOpening?.source;
 if(!archive||q.outcome!=='local-disengagement'||!o||
  o.location!==s.world.location||s.world.minutes<q.finished||
  s.world.minutes-q.finished>MAX_DELAY)
  throw Error('No timely actual original local encounter and return site');
 const localThreatReceipt=require('./tactical-pursuit').localThreatResolution(s,archive.seal);
 const b=s.beasts?.[id],c=s.table?.combatants?.['beast:'+id],
  p=s.table?.combatants?.player,pair=Partner.individual(s,id);
 if(!b||!c||!p||!pair||s.table?.healthModel!=='wounds-v1'||
  p.status!=='ok'||p.stamina<PLAYER_COST||
  c.status!=='ok'||c.stamina<BEAST_COST||
  !c.wounds.some(n=>n>0)||c.conditions?.length||b.conditions?.length)
  throw Error('An able handler and actually ambulatory original injured companion required');
 const contact=require('./tactical-companion-contact').find(f,id);
 if(!contact||!/wound$/.test(String(contact.effect?.result))||
  !f.tacticalActions.initial?.partnerSources?.rows?.some(x=>x.id===id))
  throw Error('No original actual intercepted companion injury in this local encounter');
 if(history(s).some(x=>x.source.encounterSeal===archive.seal&&x.source.beastId===id))
  throw Error('The companion has already returned from this exact encounter');
 return {archive,b,c,p,pair,localThreatReceipt};
}
function choice(s,{archive,b,pair}){
 const draw=Crypto.createHash('sha256').update([s.seed,b.id,archive.seal,
  'independent-injured-companion-return-v2'].join('|')).digest()[0]%100;
 const threshold=Math.min(90,Math.max(8,Math.floor(pair.trust/2)+
  Math.floor(pair.willingness/3)+Math.floor(pair.respect/8)-
  (pair.welfareContext.carePriority?12:0)-(pair.welfareContext.distressed?14:0)));
 return draw<threshold&&!/terrified|fleeing|panicked|hostile/i.test(String(b.mood));
}
function status(s,p={}){
 if(!p||Object.keys(p).sort().join('|')!=='beastId'||typeof p.beastId!=='string')
  throw Error('An existing individual patient ID is required');
 const b=s.beasts?.[p.beastId];
 if(!b||!s.player.partnerIds?.includes(p.beastId))return {known:false};
 let ready=false,reason='';
 try{context(s,p.beastId);ready=true;}catch(e){reason=e.message;}
 return {known:true,beastId:p.beastId,
  observedCondition:s.table?.combatants?.['beast:'+p.beastId]?
   Combat.observedCombatant(s.table.combatants['beast:'+p.beastId]).condition:'unknown',
  routeCanBeAttempted:ready,reason:ready?'May independently accept an observed, supported local return route':reason,
  notAutomaticallyAtPlayerBoundary:true,noCompelledTravelOrSafetyAssumed:true};
}
function escortCore(s,{beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only original injured patient and witnessed route index are accepted');
 const {archive,b,c,p,pair,localThreatReceipt}=context(s,beastId),ev=s.log?.[witnessIndex],d=ev?.details;
 if(ev?.type!=='story'||!prose(ev.text)||ev.day!==E.day(s)||ev.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'actualPatientTraversesRoute|beastId|contactArchiveSeal|currentInjuryLocomotionObservation|currentPatientChoiceObservation|currentRouteAndThreatObservation|estimatedTravelDistance|individuallySupportedSpeed|location|noExternalCarryOrMagic|noOtherBodyCollisionOrHostility|noForcedParticipation|origin|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||d.contactArchiveSeal!==archive.seal||
  d.location!==s.world.location||d.worldMinute!==s.world.minutes||
  d.actualPatientTraversesRoute!==true||d.noExternalCarryOrMagic!==true||
  d.noOtherBodyCollisionOrHostility!==true||d.noForcedParticipation!==true||
  !prose(d.currentInjuryLocomotionObservation)||
  !prose(d.currentPatientChoiceObservation)||!prose(d.currentRouteAndThreatObservation))
  throw Error('Current genuine, safe, individually supported patient return route and consent witness required');
 Custody.geometry({distance:d.estimatedTravelDistance,speed:d.individuallySupportedSpeed,
  minutes:MINUTES,maxDistance:Number(MAX_DISTANCE),maxSpeed:100000});
 if(!choice(s,{archive,b,pair}))
  throw Error('Independent injured animal declines this movement, no compelled retrieval');
 const previous=history(s),witnessHash=hash(ev);
 if(previous.some(x=>x.source.witnessHash===witnessHash))
  throw Error('Patient movement witness has already been consumed');
 const before={player:p.stamina,beast:c.stamina,minute:s.world.minutes,rng:s.rngState,wounds:[...c.wounds],
  originalCarrier:Custody.body(p),originalPatient:Custody.body(c)},
  evidence={event:structuredClone(ev),assessmentHash:hash(b.combatAssessment),
   originalPatientWoundHash:hash(c.wounds),originalEncounterSeal:archive.seal};
 Custody.transfer({carrier:p,patient:c,beforeCarrier:before.originalCarrier,
  beforePatient:before.originalPatient,carrierCost:PLAYER_COST,patientCost:BEAST_COST});
 if(s.rngState!==before.rng)throw Error('Independent patient choice may not invent a movement die');
 E.advance(s,MINUTES);W.finalizeTime(s,before.minute);H.sync(s,{source:'wounds'});
 const source={origin:ORIGIN,beastId,encounterSeal:archive.seal,localThreatReceipt,witnessHash,
  sourceWitness:evidence,sourceHash:hash(evidence),
  minuteBefore:before.minute,minuteAfter:s.world.minutes,
  playerCost:PLAYER_COST,beastCost:BEAST_COST,
  playerStaminaBefore:before.player,playerStaminaAfter:p.stamina,
  beastStaminaBefore:before.beast,beastStaminaAfter:c.stamina,
  woundsBefore:before.wounds,originalWoundsUnchanged:eq(c.wounds,before.wounds),
  medicalRngBefore:before.rng,medicalRngAfter:before.rng,
  noForcedTravel:true,noFutureSafetyOrHealingInferred:true};
 if(source.minuteAfter!==before.minute+MINUTES||
  source.playerStaminaAfter!==before.player-PLAYER_COST||
  source.beastStaminaAfter!==before.beast-BEAST_COST||!source.originalWoundsUnchanged)
  throw Error('Actual original animal rescue travel, time or injury conservation unresolved');
 const row={source,seal:hash(source)};
 (s.table.companionRetrievals||=[]).push(row);
 C.event(s,'beast',b.name+' voluntarily walks the independently witnessed short return route while wounded.',{
  origin:ORIGIN,beastId,receiptSeal:row.seal,elapsedMinutes:MINUTES,
  observedCondition:Combat.observedCombatant(c).condition,
  playerStaminaSpent:PLAYER_COST,beastStaminaSpent:BEAST_COST,
  noCureOrFutureSafety:true});
 history(s);
 return {companionActuallyReturned:true,beastId,
  observedCondition:Combat.observedCombatant(c).condition,
  elapsedMinutes:MINUTES,playerStaminaSpent:PLAYER_COST,beastStaminaSpent:BEAST_COST,
  healed:false,receiptSeal:row.seal,noFutureSafetyGuaranteed:true};
}
function actualReturn(s,id,archiveSeal){
 return history(s).find(x=>x.source.beastId===id&&x.source.encounterSeal===archiveSeal)||null;
}
function escort(s,params={}){
 return Custody.atomic(s,trial=>escortCore(trial,params));
}
module.exports=Object.freeze({ORIGIN,WITNESS,MINUTES,status,escort,history,context,choice,actualReturn});
