'use strict';
// General original physical custody for an already GM-established completed
// world journey. A walking animal, unconscious carried patient, human escort
// and future supported cargo share one route/typed-geometry/body-conservation
// law. This does NOT select a route, author a traveller's consent or move
// anyone without the original LivedPlaces.travel source.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),
 Lived=require('../world/lived-places');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 integer=n=>Number.isSafeInteger(n)&&n>=0;
function geometry({distance,speed,minutes,maxDistance,maxSpeed}={}){
 if(!Number.isInteger(minutes)||minutes<1||
  !Number.isInteger(maxDistance)||maxDistance<1||
  !Number.isInteger(maxSpeed)||maxSpeed<1||
  distance?.kind!=='distance'||speed?.kind!=='speed')
  throw Error('An actually witnessed time, distance, speed and source-bounded physical mode are required');
 const mm=Q.validate(distance),velocity=Q.validate(speed);
 if(mm<1n||mm>BigInt(maxDistance)||velocity<1n||
  velocity>BigInt(maxSpeed)||mm>velocity*BigInt(minutes*60))
  throw Error('Original witnessed route exceeds that individual physical travel mode');
 return {exactDistance:distance,exactSpeed:speed,elapsedMinutes:minutes,
  noVehiclePartnerOrExtraForceInvented:true};
}
function journey(s,{from,to,start,minutes}={}){
 if(!s||!Number.isInteger(start)||start<0||
  !Number.isInteger(minutes)||minutes<1||
  typeof from!=='string'||typeof to!=='string'||from===to)
  throw Error('An actual finished original world journey and known endpoints are required');
 const row=s.table?.realm?.livedPlaces?.journeys?.at(-1);
 if(!row||row.source!==Lived.JOURNEY||row.hash!==hash(
  Object.fromEntries(Object.entries(row).filter(([k])=>k!=='hash')))||
  row.from!==from||row.to!==to||row.startMinute!==start||
  row.elapsedMinutes!==minutes||row.endMinute!==start+minutes||
  s.world?.location!==to||s.world.minutes!==row.endMinute||
  row.hazardsAlreadyResolved!==true||
  row.noUnverifiedFareOrProvisioning!==true||
  row.notAnNPCArrival!==true)
  throw Error('No signed original actual completed world journey for this physical transfer');
 return {originalJourney:structuredClone(row),originalJourneyHash:hash(row),
  from,to,started:start,finished:start+minutes,
  noPersonOrPatientMovementInferred:true};
}
function body(c){
 if(!c||!Array.isArray(c.wounds)||c.wounds.length!==3||
  c.wounds.some(n=>!integer(n))||
  !integer(c.stamina)||!integer(c.maxStamina)||
  c.stamina>c.maxStamina||typeof c.status!=='string')
  throw Error('A genuine original canonical wound body is needed');
 return {status:c.status,wounds:[...c.wounds],
  stamina:c.stamina,maxStamina:c.maxStamina};
}
function transfer({carrier,patient,beforeCarrier,beforePatient,
 carrierCost,patientCost=0}={}){
 if(carrier===patient||![carrierCost,patientCost].every(integer)||carrierCost<1||
  !beforeCarrier||!beforePatient)
  throw Error('Original physically costed carrier/patient source required');
 const x=body(carrier),y=body(patient);
 if(!same(x,beforeCarrier)||!same(y,beforePatient)||
  carrier.status!=='ok'||carrier.stamina<carrierCost||
  patient.stamina<patientCost)
  throw Error('Canonical patient/escort body changed or lacks actual original Stamina');
 carrier.stamina-=carrierCost;
 patient.stamina-=patientCost;
 return {carrierStaminaBefore:x.stamina,carrierStaminaAfter:carrier.stamina,
  patientStaminaBefore:y.stamina,patientStaminaAfter:patient.stamina,
  patientStatusBefore:y.status,patientStatusAfter:patient.status,
  woundsBefore:y.wounds,woundsAfter:[...patient.wounds],
  carrierCost,patientCost,noHealingOrExtraPatientMovement:true,
  noNpcConsentOrAnimalConsentOrFutureSafety:true};
}
// No mutation of the original world or actor may occur until every sourced
// postcondition passes. On any throw, not even World.finalizeTime survives.
// The action result must never contain references into the uncommitted trial.
function atomic(s,act){
 if(!s||typeof s!=='object'||Array.isArray(s)||typeof act!=='function')
  throw Error('An existing source-verified state and original mechanic are required');
 const trial=structuredClone(s),result=act(trial);
 if(result&&typeof result==='object'&&
  JSON.stringify(result).length>1000000)
  throw Error('Cannot commit an unbounded original movement result');
 Object.assign(s,trial);
 return result;
}
module.exports=Object.freeze({geometry,journey,body,transfer,atomic});
