'use strict';
// #189 P4: a separate later individually examined animal follow-up
// removes ONLY the previously verified rehabilitation restriction.
// Original Serious/Light wounds, stamina, reserve and mortality remain.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 H=require('./unified'),Clock=require('./world'),Combat=require('./combat'),
 Rehab=require('./tactical-companion-rehabilitation'),
 Care=require('./tactical-companion-specialist-course'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Presence=require('../world/person-presence');
const ORIGIN='source-owned-individual-companion-critical-rehab-followup-v2',
 WITNESS='gm-witnessed-individual-companion-post-rehabilitation-followup-v2',
 SITE='academy',MINUTES=15,DAY=1440;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function history(s){
 const rows=s.table?.companionClinicalFollowups||[],seen=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Original companion clinical followups invalid');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   seen.has(q.rehabilitationSeal)||q.witnessHash!==hash(q.witness)||
   q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.rehabilitationSeal!==q.rehabilitationSeal||
   q.witness?.details?.patientId!==q.patientId||
   q.witness?.details?.clinicianId!==q.clinicianId||
   !Rehab.history(s).some(x=>x.seal===q.rehabilitationSeal&&
    x.source.beastId===q.patientId&&x.source.clinicianId===q.clinicianId)||
   q.endMinute!==q.startMinute+MINUTES||
   q.scalesAfter!==q.scalesBefore-q.feeScales||
   q.lingeringPenaltyBefore!==1||q.lingeringPenaltyAfter!==0||
   q.statusBefore!=='ok'||q.statusAfter!=='ok'||
   !eq(q.woundsBefore,q.woundsAfter)||
   q.staminaBefore!==q.staminaAfter||
   q.noOtherWoundOrCureInferred!==true)
   throw Error('Unverified original companion postoperative rehabilitation followup');
  seen.add(q.rehabilitationSeal);
 }
 return rows;
}
function context(s,patientId,clinicianId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.activeTacticalPursuit||s.world.location!==SITE||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Original independent later clinic appointment required');
 const rehab=Rehab.history(s).findLast(x=>x.source.beastId===patientId&&
  x.source.clinicianId===clinicianId),
  proto=Care.history(s).findLast(x=>x.seal===rehab?.source?.courseSeal)?.source.originalProtocol,
  patient=s.beasts?.[patientId],
  c=s.table?.combatants?.['beast:'+patientId],
  doctor=Realm.peek(s)?.emergentPeople?.people?.[clinicianId?.slice(9)];
 if(!rehab||!proto||!patient||patient.location!==SITE||patient.away===true||
  !s.player.partnerIds?.includes(patientId)||
  !c||c.status!=='ok'||c.lingeringPenalty!==1||
  c.wounds[2]!==0||c.wounds[1]<1||
  !doctor||doctor.actorId!==clinicianId||doctor.status!=='active'||
  !People.verify(Realm.peek(s),doctor)||
  history(s).some(x=>x.source.rehabilitationSeal===rehab.seal))
  throw Error('Original completed rehabilitation with one remaining real functional restriction required');
 const after=proto.postRehabFollowupDays,fee=proto.followupFeeScales;
 if(!Number.isInteger(after)||after<1||after>60||
  !Number.isInteger(fee)||fee<1||fee>100000||
  proto.clinicianId!==clinicianId||proto.clinicianOriginHash!==doctor.originHash||
  s.world.minutes<rehab.source.endMinute+after*DAY)
  throw Error('Original patient-specific followup recovery interval and professional fee are not fulfilled');
 const shift=Presence.resolve(Realm.peek(s),clinicianId,SITE,
  Math.floor(s.world.minutes/DAY),s.world.minutes%DAY);
 if(!shift?.presence||shift.presence.originHash!==doctor.originHash||
  s.world.minutes%DAY<8*60||s.world.minutes%DAY+MINUTES>17*60)
  throw Error('Actual present specialist daytime availability required');
 return {rehab,proto,patient,c,doctor,fee};
}
function status(s,{patientId,clinicianId,...extra}={}){
 if(Object.keys(extra).length||typeof patientId!=='string'||typeof clinicianId!=='string')
  throw Error('Original patient and named professional ID required');
 let ready=false,reason='';
 try{context(s,patientId,clinicianId);ready=true;}catch(e){reason=e.message;}
 return {patientId,clinicianId,actualFunctionalFollowupAvailable:ready,
  reason,noAutomaticWoundRecoveryOrTimeSkip:true};
}
function followup(s,{patientId,clinicianId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Current actual patient and physician reassessment witness required');
 const trial=structuredClone(s),q=context(trial,patientId,clinicianId),
  e=trial.log?.[witnessIndex],d=e?.details;
 if(e?.type!=='story'||!prose(e.text)||e.day!==E.day(trial)||
  e.time!==E.clock(trial)||!d||Object.keys(d).sort().join('|')!==
   'actuallyRestoredIndividualFunction|clinicianId|currentIndividualMotorReassessmentObservation|noExtraWoundHealOrEnergyRefill|origin|patientId|rehabilitationSeal|worldMinute'||
  d.origin!==WITNESS||d.patientId!==patientId||
  d.clinicianId!==clinicianId||d.rehabilitationSeal!==q.rehab.seal||
  d.worldMinute!==trial.world.minutes||
  d.actuallyRestoredIndividualFunction!==true||
  d.noExtraWoundHealOrEnergyRefill!==true||
  !prose(d.currentIndividualMotorReassessmentObservation))
  throw Error('Genuine individual post-rehabilitation motor re-examination required');
 const before={minute:trial.world.minutes,
  cash:Math.round(trial.player.coins*100),
  wounds:[...q.c.wounds],status:q.c.status,stamina:q.c.stamina};
 const paid=H.spend(trial,{scales:q.fee,
  reason:'Genuinely attended individual animal rehabilitation followup'});
 E.advance(trial,MINUTES);Clock.finalizeTime(trial,before.minute);
 if(q.c.status!==before.status||q.c.stamina!==before.stamina||
  !eq(q.c.wounds,before.wounds))
  throw Error('Actual living patient status changed without qualified followup');
 Combat.completedMotorFollowup(trial,'beast:'+patientId);H.sync(trial,{source:'wounds'});
 const source={origin:ORIGIN,patientId,clinicianId,
  rehabilitationSeal:q.rehab.seal,witness:structuredClone(e),
  witnessHash:hash(e),startMinute:before.minute,endMinute:trial.world.minutes,
  feeScales:q.fee,scalesBefore:before.cash,scalesAfter:Math.round(trial.player.coins*100),
  lingeringPenaltyBefore:1,lingeringPenaltyAfter:q.c.lingeringPenalty,
  woundsBefore:before.wounds,woundsAfter:[...q.c.wounds],
  statusBefore:before.status,statusAfter:q.c.status,
  staminaBefore:before.stamina,staminaAfter:q.c.stamina,
  noOtherWoundOrCureInferred:true};
 const row={source,seal:hash(source)};
 (trial.table.companionClinicalFollowups||=[]).push(row);
 C.event(trial,'injury',q.doctor.name+' confirms the originally rehabilitated companion has regained the individually observed remaining motor function. The serious original wound remains.',{
  origin:ORIGIN,patientId,clinicianId,receiptSeal:row.seal,
  noWoundOrResourceRefill:true});
 history(trial);Object.assign(s,trial);
 return {patientId,functionalRestrictionResolved:true,feeScales:paid.spentScales,
  elapsedMinutes:MINUTES,woundsUnchanged:true,patientStatus:'ok',
  noOtherInjuryOrEnergyRestored:true,sourceSeal:row.seal};
}
module.exports=Object.freeze({ORIGIN,WITNESS,MINUTES,status,followup,context,history});
