'use strict';
// #189 P4: independently source-observed unconscious-partner bodily
// rescue from a completed local contact. No medical healing, no fictive
// patient cooperation, no free move or instant physician.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Q=require('./typed-quantity'),H=require('./unified'),Combat=require('./combat'),
 Clock=require('./world'),Actions=require('./tactical-actions'),
 Support=require('./tactical-partner-support'),Custody=require('./physical-journey-custody');
const ORIGIN='source-owned-immobile-companion-local-evacuation-v2',
 WITNESS='gm-witnessed-immobile-companion-physical-rescue-v2',
 ASSESSMENT='original-individual-supported-carry-load-v2',MINUTES=2,
 PLAYER_COST=3,MAX_DISTANCE=30000n,MAX_SPEED=1000n;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function quantity(q,k){
 if(q?.kind!==k)throw Error('Original measured patient load and exact route required');
 return Q.validate(q);
}
function history(s){
 const rows=s.table?.companionEvacuations||[];
 if(!Array.isArray(rows)||rows.length>256)throw Error('Invalid patient evacuation archive');
 const used=new Set(),encountered=new Set();let last=-1;
 for(const row of rows){
  const q=row?.source,key=q?.encounterSeal+'|'+q?.beastId;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   used.has(q.witnessHash)||encountered.has(key)||
   q.witnessHash!==hash(q.witness)||q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.originalEncounterSeal!==q.encounterSeal||
   q.witness?.details?.beastId!==q.beastId||
   q.witness?.details?.worldMinute!==q.minuteBefore||
   !Number.isSafeInteger(q.minuteBefore)||q.minuteBefore<last||
   q.minuteAfter!==q.minuteBefore+MINUTES||
   q.playerCost!==PLAYER_COST||q.playerStaminaAfter!==q.playerStaminaBefore-PLAYER_COST||
   !eq(q.woundsBefore,q.woundsAfter)||q.statusBefore!==q.statusAfter||
   !['incapacitated','knocked_out'].includes(q.statusBefore)||
   q.patientSpentStamina!==0||q.noTreatmentOrConsentAssumed!==true||
   q.noAdditionalDie===false||
   (q.localThreatReceipt!==undefined&&
    require('./tactical-pursuit').verifyLocalThreatReceipt(s,q.localThreatReceipt,q.minuteBefore)!==true)||
   !s.table?.tacticalEncounterHistory?.some(x=>x.seal===q.encounterSeal))
   throw Error('Original immobile companion rescue provenance or bodily conservation failed');
  used.add(q.witnessHash);encountered.add(key);last=q.minuteAfter;
 }
 return rows;
}
function context(s,beastId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
   (s.world.planeId&&s.world.planeId!=='mortal')||s.table?.realm?.riftWalk?.active)
  throw Error('Completed nonhostile local encounter required before carrying an incapacitated partner');
 Actions.clockCarry(s);
 const archive=s.table?.tacticalEncounterHistory?.at(-1),q=archive?.source,
  f=q?.battle,o=f?.tacticalOpening?.source,
  b=s.beasts?.[beastId],c=s.table?.combatants?.['beast:'+beastId],
  p=s.table?.combatants?.player;
 if(!archive||q.outcome!=='local-disengagement'||o?.location!==s.world.location||
  q.finished>s.world.minutes||s.world.minutes-q.finished>120||
  !b||b.away===true||b.location!==s.world.location||
  !s.player.partnerIds?.includes(beastId)||!Support.individual(s,beastId)||
  !p||p.status!=='ok'||p.stamina<PLAYER_COST||!c||
  !['incapacitated','knocked_out'].includes(c.status)||
  !c.wounds.some(x=>x>0)||c.conditions?.length||
  !require('./tactical-companion-contact').find(f,beastId,{
   severities:['Critical wound','Mortal wound']}))
  throw Error('Original immobile, individually present and wounded companion with capable handler required');
 const initial=f.tacticalActions.initial?.partnerSources?.rows?.find(x=>x.id===beastId)?.beast,
  evidence=b.companionEvacuationEvidence;
 if(!initial||!evidence||!eq(evidence,initial.companionEvacuationEvidence)||
  evidence.origin!==ASSESSMENT||evidence.beastId!==beastId||
  evidence.species!==b.species||evidence.evolutionStage!==b.evolutionStage||
  !Number.isInteger(evidence.observedAtMinute)||evidence.observedAtMinute<0||
  evidence.observedAtMinute>q.started||
  evidence.noUnsupportedPatientMovement!==true||
  !prose(evidence.verifiedLoadMethod)||!prose(evidence.patientSupportObservation))
  throw Error('Patient load and support must be assessed before original injury, not chosen after collapse');
 const load=quantity(evidence.carriedPatientLoad,'force'),
  physical=require('./physical-capability').readPlayer(s),
  baseline=physical.modelledBaseline?.force;
 if(load<1n||!baseline||quantity(baseline,'force')<load||
  physical.unresolvedCompatibility.length||!physical.verifiedFunctionalEvidence?.force||
  p.wounds.some(x=>x>0)||p.conditions?.length||s.player.conditions?.length)
  throw Error('No original verified current human carrying force and uninjured functional support');
 if(history(s).some(x=>x.source.encounterSeal===archive.seal&&x.source.beastId===beastId))
  throw Error('Original immobile companion already evacuated');
 const localThreatReceipt=require('./tactical-pursuit').localThreatResolution(s,archive.seal);
 return {archive,b,c,p,evidence,load,localThreatReceipt};
}
function status(s,{beastId,...rest}={}){
 if(Object.keys(rest).length||typeof beastId!=='string')throw Error('Known patient ID required');
 const b=s.beasts?.[beastId];if(!b||!s.player.partnerIds?.includes(beastId))return {known:false};
 let ready=false,reason='';
 try{context(s,beastId);ready=true;}catch(e){reason=e.message;}
 return {known:true,beastId,physicalRescueCanBeAttempted:ready,
  reason:ready?'The original immobile patient has prospectively supported bodily transport':reason,
  noAutomaticConsentCureOrSafety:true,noSpecialistCreated:true};
}
function rescueCore(s,{beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only source-owned injured patient and witnessed physical route accepted');
 const {archive,b,c,p,evidence,load,localThreatReceipt}=context(s,beastId),
  event=s.log?.[witnessIndex],d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(s)||event.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
  'actualSustainedCarryWitness|beastId|currentThreatCleared|estimatedDistance|individualPatientLoadHash|noAutomaticTreatment|noFurtherUnresolvedCollision|noPatientLocomotionAssumed|observedCarrierFunction|observedPatientSupportAndAirway|observedRouteAndFooting|originalEncounterSeal|origin|supportedLoadedSpeed|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||
  d.originalEncounterSeal!==archive.seal||
  d.individualPatientLoadHash!==hash(evidence)||
  d.worldMinute!==s.world.minutes||
  d.actualSustainedCarryWitness!==true||
  d.currentThreatCleared!==true||
  d.noAutomaticTreatment!==true||
  d.noFurtherUnresolvedCollision!==true||
  d.noPatientLocomotionAssumed!==true||
  !prose(d.observedCarrierFunction)||!prose(d.observedPatientSupportAndAirway)||
  !prose(d.observedRouteAndFooting))
  throw Error('Actual witnessed nonhostile patient carry and stable support required');
 Custody.geometry({distance:d.estimatedDistance,speed:d.supportedLoadedSpeed,
  minutes:MINUTES,maxDistance:Number(MAX_DISTANCE),maxSpeed:Number(MAX_SPEED)});
 const existing=history(s),originalWounds=[...c.wounds],origStatus=c.status,
  old=s.world.minutes,rng=s.rngState,stamina=p.stamina,
  originalCarrier=Custody.body(p),originalPatient=Custody.body(c);
 if(existing.some(x=>x.source.witnessHash===hash(event)))
  throw Error('The same patient-carry opportunity already resolved');
 Custody.transfer({carrier:p,patient:c,beforeCarrier:originalCarrier,
  beforePatient:originalPatient,carrierCost:PLAYER_COST,patientCost:0});
 if(s.rngState!==rng)throw Error('No additional rescue die permitted');
 E.advance(s,MINUTES);Clock.finalizeTime(s,old);H.sync(s,{source:'wounds'});
 if(!eq(c.wounds,originalWounds)||c.status!==origStatus||p.stamina!==stamina-PLAYER_COST)
  throw Error('Original patient condition or human carrying conservation failed');
 const source={origin:ORIGIN,beastId,encounterSeal:archive.seal,localThreatReceipt,witness:structuredClone(event),
  witnessHash:hash(event),assessmentHash:hash(evidence),carriedLoad:evidence.carriedPatientLoad,
  minuteBefore:old,minuteAfter:s.world.minutes,playerCost:PLAYER_COST,
  playerStaminaBefore:stamina,playerStaminaAfter:p.stamina,
  patientSpentStamina:0,statusBefore:origStatus,statusAfter:c.status,
  woundsBefore:originalWounds,woundsAfter:[...c.wounds],
  noTreatmentOrConsentAssumed:true,noAdditionalDie:true,noFutureSafetyGuaranteed:true};
 const row={source,seal:hash(source)};
 (s.table.companionEvacuations||=[]).push(row);
 C.event(s,'injury',b.name+' is physically carried from the original encounter site; the serious patient condition remains.',{
  origin:ORIGIN,patientId:beastId,receiptSeal:row.seal,minutes:MINUTES,
  playerStaminaSpent:PLAYER_COST,originalWoundsStillPresent:true});
 history(s);
 return {evacuated:true,beastId,elapsedMinutes:MINUTES,playerStaminaSpent:PLAYER_COST,
  observedCondition:Combat.observedCombatant(c).condition,
  woundsUnchanged:true,medicalTreatmentPerformed:false,receiptSeal:row.seal};
}
function rescue(s,params={}){
 return Custody.atomic(s,trial=>rescueCore(trial,params));
}
module.exports=Object.freeze({ORIGIN,WITNESS,ASSESSMENT,MINUTES,status,rescue,history,context});
