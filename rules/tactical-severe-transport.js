'use strict';
// #189 P4: an unconscious companion is transported, never made to walk,
// on the ORIGINAL real lived-place journey. No generated wagon, physician,
// magic, patient action, unconscious consent or recovery from transport.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Q=require('./typed-quantity'),H=require('./unified'),Combat=require('./combat'),
 Lived=require('../world/lived-places'),Evac=require('./tactical-companion-evacuation');
const ORIGIN='original-source-immobile-companion-supported-transport-v2',
 WITNESS='gm-witnessed-immobile-companion-loaded-journey-v2',
 MAX_MINUTES=120,MAX_DISTANCE=3000000n,COST=5;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const quantity=(q,k)=>{if(q?.kind!==k)throw Error('Exact witnessed patient transport load, route and speed required');return Q.validate(q);};
function history(s){
 const rows=s.table?.companionSevereTransport||[],seen=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Original patient transport archive is invalid');
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==ORIGIN||
   x.witnessHash!==hash(x.witness)||seen.has(x.witnessHash)||
   x.witness?.details?.origin!==WITNESS||
   x.witness?.details?.patientId!==x.patientId||
   x.witness?.details?.originalEvacuationSeal!==x.evacuationSeal||
   !Evac.history(s).some(r=>r.seal===x.evacuationSeal&&r.source.beastId===x.patientId)||
   x.originalJourneyHash!==hash(x.originalJourney)||
   !x.originalJourney?.hash||
   (function(){const {hash:seal,...body}=x.originalJourney;return seal!==hash(body);})()||
   x.originalJourney.from!==x.from||x.originalJourney.to!==x.to||
   x.originalJourney.startMinute!==x.start||x.originalJourney.endMinute!==x.end||
   x.end-x.start!==x.minutes||x.minutes<1||x.minutes>MAX_MINUTES||
   x.playerCost!==COST||x.playerStaminaAfter!==x.playerStaminaBefore-COST||
   x.patientStaminaAfter!==x.patientStaminaBefore||
   x.patientStatusAfter!==x.patientStatusBefore||
   !same(x.woundsAfter,x.woundsBefore)||
   x.noFreePatientMotionOrHealing!==true||
   x.noUnverifiedProfessionalCareOrFutureSafety!==true)
   throw Error('Original unconscious-patient transport or wound conservation failed');
  seen.add(x.witnessHash);
 }
 return rows;
}
function context(s,patientId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.activeTacticalPursuit||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Patient transport cannot begin in unresolved pursuit or foreign danger');
 const patient=s.beasts?.[patientId],
  pc=s.table?.combatants?.player,c=s.table?.combatants?.['beast:'+patientId];
 if(!patient||!s.player.partnerIds?.includes(patientId)||patient.away===true||
  patient.location!==s.world.location||!pc||pc.status!=='ok'||pc.stamina<COST||
  pc.wounds.some(x=>x>0)||pc.conditions?.length||s.player.conditions?.length||
  !c||!['knocked_out','incapacitated'].includes(c.status)||
  !c.wounds.some(x=>x>0))
  throw Error('Current previously evacuated immobile animal and able human carrier required');
 const e=Evac.history(s).findLast(x=>x.source.beastId===patientId);
 if(!e||e.source.minuteAfter>s.world.minutes||e.source.woundsAfter.some((x,i)=>x!==c.wounds[i]))
  throw Error('The original individual evacuation and current patient condition must agree');
 const assessed=patient.companionEvacuationEvidence,
  force=require('./physical-capability').readPlayer(s);
 if(!assessed||e.source.assessmentHash!==hash(assessed)||
  !force.modelledBaseline?.force||!force.verifiedFunctionalEvidence?.force||
  force.unresolvedCompatibility.length||
  quantity(assessed.carriedPatientLoad,'force')>quantity(force.modelledBaseline.force,'force'))
  throw Error('Original bodily load capability no longer supports patient transport');
 return {patient,pc,c,e,assessed};
}
function status(s,{patientId,...extra}={}){
 if(Object.keys(extra).length||typeof patientId!=='string')
  throw Error('Existing individual immobile-patient ID required');
 let ready=false,reason='';
 try{context(s,patientId);ready=true;}catch(e){reason=e.message;}
 return {patientId,canAttemptGenuineSupportedTransport:ready,reason,
  noAutomaticClinicalTreatmentOrPatientLocomotion:true};
}
function transport(s,{patientId,destinationId,minutes,journey,uncontested,witnessIndex,means,arrivalWeather,...extra}={}){
 if(Object.keys(extra).length||typeof patientId!=='string'||typeof destinationId!=='string'||
  !Number.isInteger(minutes)||minutes<1||minutes>MAX_MINUTES||
  !Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only original supported patient, route and source witness accepted');
 const {patient,pc,c,e,assessed}=context(s,patientId),
  witness=s.log?.[witnessIndex],d=witness?.details;
 if(witness?.type!=='story'||!prose(witness.text)||
  witness.day!==E.day(s)||witness.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'actuallySupportedPatientDuringEntireJourney|currentBodilyCarryAndAirwayObservation|currentRouteAndThreatObservation|destinationId|loadedSpeed|noAssumedPatientConsentOrWaking|noExtraVehicleAnimalOrMagic|originalEvacuationSeal|origin|patientId|routeDistance|worldMinute'||
  d.origin!==WITNESS||d.patientId!==patientId||
  d.originalEvacuationSeal!==e.seal||
  d.destinationId!==destinationId||d.worldMinute!==s.world.minutes||
  d.actuallySupportedPatientDuringEntireJourney!==true||
  d.noAssumedPatientConsentOrWaking!==true||
  d.noExtraVehicleAnimalOrMagic!==true||
  !prose(d.currentBodilyCarryAndAirwayObservation)||
  !prose(d.currentRouteAndThreatObservation))
  throw Error('Actual supported carried patient and real uncontested route witness required');
 const distance=quantity(d.routeDistance,'distance'),
  speed=quantity(d.loadedSpeed,'speed');
 if(distance<1n||distance>MAX_DISTANCE||speed<1n||speed>1000n||
  distance>speed*BigInt(minutes*60))
  throw Error('Original present handler cannot actually carry the same patient this far');
 const before={location:s.world.location,time:s.world.minutes,
  playerStamina:pc.stamina,patientStamina:c.stamina,
  status:c.status,wounds:[...c.wounds]},prior=history(s);
 if(prior.some(x=>x.source.witnessHash===hash(witness)))
  throw Error('Patient transport witness was already committed');
 const res=Lived.travel(s,{destinationId,minutes,journey,uncontested,
  ...(means!==undefined?{means}:{}),...(arrivalWeather!==undefined?{arrivalWeather}:{})});
 const trip=s.table?.realm?.livedPlaces?.journeys?.at(-1);
 if(!res?.arrived||!trip||trip.from!==before.location||
  trip.to!==destinationId||trip.endMinute!==before.time+minutes)
  throw Error('Original lived-world journey failed to establish arrival');
 if(c.stamina!==before.patientStamina||c.status!==before.status||
  !same(c.wounds,before.wounds)||pc.stamina<COST)
  throw Error('Patient and original human bodily conservation failed across travel');
 pc.stamina-=COST;patient.location=destinationId;H.sync(s,{source:'wounds'});
 const source={origin:ORIGIN,patientId,evacuationSeal:e.seal,
  witness:structuredClone(witness),witnessHash:hash(witness),
  originalJourney:structuredClone(trip),originalJourneyHash:hash(trip),
  from:before.location,to:destinationId,start:before.time,end:s.world.minutes,
  minutes,playerCost:COST,
  playerStaminaBefore:before.playerStamina,playerStaminaAfter:pc.stamina,
  patientStaminaBefore:before.patientStamina,patientStaminaAfter:c.stamina,
  patientStatusBefore:before.status,patientStatusAfter:c.status,
  woundsBefore:before.wounds,woundsAfter:[...c.wounds],
  noFreePatientMotionOrHealing:true,noUnverifiedProfessionalCareOrFutureSafety:true};
 if(source.end-source.start!==minutes||source.playerStaminaAfter!==before.playerStamina-COST)
  throw Error('Actual supported patient journey or Stamina conservation unresolved');
 const row={source,seal:hash(source)};
 (s.table.companionSevereTransport||=[]).push(row);
 C.event(s,'injury',patient.name+' is physically carried across the completed original route; its critical clinical condition remains.',{
  origin:ORIGIN,patientId,sourceSeal:row.seal,noTreatmentOrWoundHealing:true});
 history(s);
 return {...res,patientActuallyTransported:true,patientId,
  observedInjury:Combat.observedCombatant(c).condition,
  originalPatientWoundsUnchanged:true,patientStaminaSpent:0,
  playerStaminaSpent:COST,medicalTreatmentPerformed:false,receiptSeal:row.seal};
}
module.exports=Object.freeze({ORIGIN,WITNESS,status,transport,context,history});
