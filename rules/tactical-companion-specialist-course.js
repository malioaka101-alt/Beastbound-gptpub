'use strict';
// #189 P4: one actual *prospectively* source-authenticated animal-specific
// specialist course after actual same patient's prior real consultation.
// Original patient wound boxes remain the only healing ledger. Never
// infer that the human clinic protocol applies to all species.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 H=require('./unified'),W=require('./world'),Combat=require('./combat'),
 Care=require('./tactical-companion-specialist'),
 People=require('../world/emergent-people'),Realm=require('../world/simulation'),
 Presence=require('../world/person-presence');
const ORIGIN='original-proven-individual-beast-specialist-course-v2',
 PROTOCOL='original-prospectively-observed-individual-beast-veterinary-course-v2',
 WITNESS='gm-witnessed-source-scoped-veterinary-inpatient-care-v2',
 SITE='academy',DAY=1440;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function history(s){
 const rows=s.table?.companionSpecialistCourses||[],cases=new Set();
 if(!Array.isArray(rows)||rows.length>256)
  throw Error('Original source-bound animal clinical courses are invalid');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   cases.has(q.consultationSeal)||q.witnessHash!==hash(q.witness)||
   q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.beastId!==q.beastId||
   q.witness?.details?.consultationSeal!==q.consultationSeal||
   q.witness?.details?.protocolHash!==q.protocolHash||
   !Care.recordHistory(s).some(x=>x.seal===q.consultationSeal&&
    x.source.beastId===q.beastId&&x.source.clinicianId===q.clinicianId)||
   q.protocolHash!==hash(q.originalProtocol)||
   q.originalProtocol?.origin!==PROTOCOL||
   q.originalProtocol?.beastId!==q.beastId||
   q.originalProtocol?.clinicianId!==q.clinicianId||
   !['serious','critical'].includes(q.kind)||
   q.durationDays<1||q.durationDays>90||!Number.isInteger(q.durationDays)||
   q.endMinute!==q.startMinute+q.durationDays*DAY||
   !Number.isInteger(q.feeScales)||q.feeScales<1||
   q.coinsAfterScales!==q.coinsBeforeScales-q.feeScales||
   q.rationsUsed!==q.dailyFoodQuantity*q.durationDays||
   q.foodStockAfter!==q.foodStockBefore-q.rationsUsed||
   q.rationsUsed<1||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   !Array.isArray(q.woundsAfter)||q.woundsAfter.length!==3||
   q.kind==='serious'&&!(q.woundsBefore[1]>=1&&
    q.woundsAfter[1]===q.woundsBefore[1]-1&&
    q.woundsAfter[0]===q.woundsBefore[0]+1&&
    q.woundsAfter[2]===q.woundsBefore[2])||
   q.kind==='critical'&&!(q.woundsBefore[2]>=1&&
    q.woundsAfter[2]===q.woundsBefore[2]-1&&
    q.woundsAfter[1]===q.woundsBefore[1]+1&&
    q.woundsAfter[0]===q.woundsBefore[0])||
   q.patientStatusBefore!==q.patientStatusAfter||
   q.noInstantRecoveryOrAutomaticRehabilitation!==true||
   q.noSecondMedicineRollOrInventedMaterial!==true)
   throw Error('Original animal clinical progression, source, time, money or wounds failed conservation');
  cases.add(q.consultationSeal);
 }
 return rows;
}
function source(s,id,clinicianId,triage){
 const b=s.beasts?.[id],proto=b?.companionSpecialistProtocol,
  initial=s.table?.tacticalEncounterHistory?.at(-1)?.source?.battle?.tacticalActions?.initial
   ?.partnerSources?.rows?.find(x=>x.id===id)?.beast?.companionSpecialistProtocol,
  doctor=Realm.peek(s)?.emergentPeople?.people?.[clinicianId?.slice(9)];
 if(!proto||!eq(proto,initial)||proto.origin!==PROTOCOL||
  proto.beastId!==id||proto.species!==b.species||
  proto.evolutionStage!==b.evolutionStage||
  proto.clinicianId!==clinicianId||proto.clinicianOriginHash!==doctor?.originHash||
  !Number.isInteger(proto.observedAtMinute)||
  proto.observedAtMinute<0||proto.observedAtMinute>triage.startMinute||
  proto.observedAtMinute>s.table.tacticalEncounterHistory.at(-1).source.started||
  proto.clinicalSite!==SITE||
  proto.individualSpeciesCareSupported!==true||
  proto.noHumanProtocolAutomaticallyTransferred!==true||
  typeof proto.careMethod!=='string'||
  typeof proto.careAttestationId!=='string'||
  !prose(proto.priorSpeciesTreatmentObservation)||
  !prose(proto.actualInpatientMethodAndNutritionalSupport)||
  !Number.isInteger(proto.seriousCareDays)||proto.seriousCareDays<1||
  proto.seriousCareDays>30||
  !Number.isInteger(proto.criticalCareDays)||proto.criticalCareDays<1||
  proto.criticalCareDays>90||
  !Number.isInteger(proto.courseFeeScales)||proto.courseFeeScales<1||
  proto.courseFeeScales>100000||
  !Number.isInteger(proto.dailyFoodQuantity)||proto.dailyFoodQuantity<1||
  proto.dailyFoodQuantity>10||
  !Number.isInteger(proto.supportedDailyHungerRelief)||
  proto.supportedDailyHungerRelief<1||proto.supportedDailyHungerRelief>50||
  typeof proto.foodItem!=='string'||!Object.hasOwn(E.RESOURCES,proto.foodItem))
  throw Error('Prospectively evidenced named individual veterinary method and costs required');
 const diet=E.SPECIES[b.species]?.diet,
  permitted=require('./bond-care').FEED_BY_DIET[diet];
 if(!permitted?.includes(proto.foodItem)||
  b.welfareCarePlan&&(
   b.welfareCarePlan.foodItem!==proto.foodItem||
   b.welfareCarePlan.quantity!==proto.dailyFoodQuantity))
  throw Error('Species-specific actual inpatient nutrition must match original known diet and source');
 if(doctor?.birthSource?.worldMinute>proto.observedAtMinute)
  throw Error('Unestablished future professional cannot have documented this earlier treatment');
 return proto;
}
function context(s,beastId,clinicianId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.activeTacticalPursuit||
  s.world.location!==SITE||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Original protected clinic and current individual injured patient required');
 const consultations=Care.recordHistory(s),
  visit=consultations.findLast(x=>x.source.beastId===beastId&&x.source.clinicianId===clinicianId),
  b=s.beasts?.[beastId],c=s.table?.combatants?.['beast:'+beastId],
  doctor=Realm.peek(s)?.emergentPeople?.people?.[clinicianId?.slice(9)];
 if(!visit||!b||b.location!==SITE||b.away===true||
  !s.player.partnerIds?.includes(beastId)||
  !c||!['ok','incapacitated','knocked_out'].includes(c.status)||
  !c.wounds.some(x=>x>0)||!doctor||
  !People.verify(Realm.peek(s),doctor)||doctor.status!=='active'||
  // No practitioner is qualified by a medical-sounding occupation title.

  history(s).some(x=>x.source.consultationSeal===visit.seal)||
  s.world.minutes<visit.source.endMinute||
  s.world.minutes-visit.source.endMinute>DAY)
  throw Error('Actual original recent specialist visit and still injured patient required');
 // Initial assessment work does NOT authorize an actual patient course.
 // The source-precommitted species protocol must match the specifically
 // earned, currently attested medical method, independently of profession
 // titles and earlier non-contact observer practice.
 const protocol=source(s,beastId,clinicianId,visit.source),
  qualified=Care.provider(s,clinicianId,{site:SITE,
   method:protocol.careMethod,attestationId:protocol.careAttestationId});
 if(!qualified.evidence?.independentlyAttestedExactMethod||
  !qualified.evidence.originalAttestation||
  qualified.evidence.originalAttestation.issuedDay*DAY>protocol.observedAtMinute)
  throw Error('The proposed procedure lacked a genuinely earned and independently issued source before the original treatment protocol was observed');
 const kind=c.wounds[2]>0?'critical':c.wounds[1]>0?'serious':null,
  days=kind==='critical'?protocol.criticalCareDays:protocol.seriousCareDays;
 if(!kind||kind==='serious'&&c.wounds[0]>=c.boxes[0]||
  kind==='critical'&&c.wounds[1]>=c.boxes[1])
  throw Error('Actual available original receiving wound box required for the qualified medical downgrading');
 const shift=Presence.resolve(Realm.peek(s),clinicianId,SITE,
  Math.floor(s.world.minutes/DAY),s.world.minutes%DAY);
 if(!shift?.presence||shift.presence.originHash!==doctor.originHash)
  throw Error('The actual animal clinician is not currently personally attending the clinic');
 return {visit,b,c,doctor,protocol,kind,days};
}
function status(s,{beastId,clinicianId,...extras}={}){
 if(Object.keys(extras).length||typeof beastId!=='string'||typeof clinicianId!=='string')
  throw Error('Actual patient and clinician ID required');
 let qualified=false,reason='';
 try{context(s,beastId,clinicianId);qualified=true;}catch(e){reason=e.message;}
 return {beastId,clinicianId,qualifiedOriginalCourseReady:qualified,
  reason,medicalCareNotAFreeInstantCure:true,
  criticalCourseDoesNotRestoreConsciousness:true};
}
function complete(s,{beastId,clinicianId,witnessIndex,...extras}={}){
 if(Object.keys(extras).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('A current original patient and real clinical treatment witness required');
 // Original Game Rules callers may be transactional, but local clinical
 // time/material/coin spending must also be atomic if the final medical
 // patient or clinician condition changes during the simulated stay.
 const trial=structuredClone(s),x=context(trial,beastId,clinicianId),
  ev=trial.log?.[witnessIndex],d=ev?.details;
 if(ev?.type!=='story'||!prose(ev.text)||ev.day!==E.day(trial)||
  ev.time!==E.clock(trial)||!d||
  Object.keys(d).sort().join('|')!==
   'actualContinuousOriginalClinicalCare|actualDietaryAndPatientSupport|beastId|clinicianId|consultationSeal|currentClinicianAndPatientCareObservation|noExtraPatientConsentOrActivePowerAssumed|noUnwitnessedAdvancedSurgery|origin|protocolHash|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||d.clinicianId!==clinicianId||
  d.consultationSeal!==x.visit.seal||d.protocolHash!==hash(x.protocol)||
  d.worldMinute!==trial.world.minutes||
  d.actualContinuousOriginalClinicalCare!==true||
  d.actualDietaryAndPatientSupport!==true||
  d.noExtraPatientConsentOrActivePowerAssumed!==true||
  d.noUnwitnessedAdvancedSurgery!==true||
  !prose(d.currentClinicianAndPatientCareObservation))
  throw Error('Only genuine previously described full patient-specific care can begin');
 const c=x.c,days=x.days,proto=x.protocol,stock=trial.player.inventory?.[proto.foodItem]??0;
 if(!Number.isInteger(stock)||stock<proto.dailyFoodQuantity*days)
  throw Error('Original diet-matched physical inpatient provision is missing');
 const patientBefore={stamina:c.stamina,wounds:[...c.wounds],status:c.status},
  old=trial.world.minutes,coinsBefore=Math.round(trial.player.coins*100),
  rngBefore=trial.rngState;
 const food=H.planItems(trial,{[proto.foodItem]:-proto.dailyFoodQuantity*days}),
  finance=H.spend(trial,{scales:proto.courseFeeScales,
   reason:'Original individually qualified beast specialist treatment'});
 H.applyItems(trial,food);
 // Source-proven diet and actual physical supplies cover EACH real day.
 // The original world tick, changing NPC schedules, patient welfare,
 // ecology and independent risks still advance every day.
 for(let day=0;day<days;day++){
  x.b.needs.hunger=Math.max(0,x.b.needs.hunger-proto.supportedDailyHungerRelief);
  const at=trial.world.minutes;
  E.advance(trial,DAY);W.finalizeTime(trial,at);
 }
 H.sync(trial,{source:'wounds'});
 // The named clinician must still actually serve at the original clinic,
 // and independent world consequences may defeat completion.
 const later=Realm.peek(trial)?.emergentPeople?.people?.[clinicianId.slice(9)],
  present=Presence.resolve(Realm.peek(trial),clinicianId,SITE,
   Math.floor(trial.world.minutes/DAY),trial.world.minutes%DAY);
 if(!later||later.status!=='active'||!People.verify(Realm.peek(trial),later)||
  !present?.presence||present.presence.originHash!==x.doctor.originHash||
  trial.world.location!==SITE||trial.beasts[beastId]?.location!==SITE||
  trial.beasts[beastId]?.away===true||
  c.status!==patientBefore.status||c.stamina!==patientBefore.stamina||
  !eq(c.wounds,patientBefore.wounds))
  throw Error('Actual independent clinical course was interrupted; no cure or fee is committed');
 Combat.completedClinicalDowngrade(trial,'beast:'+beastId,x.kind);
 // Knocked-out/immobile patients remain under their ORIGINAL incapacity
 // rather than gaining full action from one repaired internal lesion.
 H.sync(trial,{source:'wounds'});
 const record={origin:ORIGIN,beastId,clinicianId,consultationSeal:x.visit.seal,
  originalProtocol:structuredClone(proto),protocolHash:hash(proto),
  witness:structuredClone(ev),witnessHash:hash(ev),kind:x.kind,
  startMinute:old,endMinute:trial.world.minutes,durationDays:days,
  feeScales:proto.courseFeeScales,coinsBeforeScales:coinsBefore,
  coinsAfterScales:Math.round(trial.player.coins*100),
  foodItem:proto.foodItem,dailyFoodQuantity:proto.dailyFoodQuantity,
  rationsUsed:proto.dailyFoodQuantity*days,
  foodStockBefore:stock,foodStockAfter:trial.player.inventory?.[proto.foodItem]??0,
  canonicalPatientStaminaBefore:patientBefore.stamina,
  canonicalPatientStaminaAfter:c.stamina,
  woundsBefore:patientBefore.wounds,woundsAfter:[...c.wounds],
  patientStatusBefore:patientBefore.status,patientStatusAfter:c.status,
  clinicalRngBefore:rngBefore,clinicalRngAfter:trial.rngState,
  originalCoursePayment:finance,
  noInstantRecoveryOrAutomaticRehabilitation:true,
  noSecondMedicineRollOrInventedMaterial:true};
 const row={source:record,seal:hash(record)};
 (trial.table.companionSpecialistCourses||=[]).push(row);
 C.event(trial,'injury',x.doctor.name+' completes one specifically supported long beast medical course; the existing patient wound track retains every other consequence.',{
  origin:ORIGIN,beastId,doctorId:clinicianId,courseSeal:row.seal,
  days,originalSeriousOrCritical:x.kind,feesActuallyPaidScales:proto.courseFeeScales,
  noAutomaticFullRecovery:true});
 history(trial);
 Object.assign(s,trial);
 return {patientId:beastId,oneOriginalWoundReduced:true,
  formerWound:x.kind,newWound:x.kind==='critical'?'Serious':'Light',
  status:Combat.observedCombatant(s.table.combatants['beast:'+beastId]).condition,
  elapsedDays:days,feeScales:proto.courseFeeScales,
  actualFoodUnitsUsed:record.rationsUsed,
  noAutomaticConsciousnessOrOtherInjuryRecovery:true,
  sourceSeal:row.seal};
}
module.exports=Object.freeze({ORIGIN,PROTOCOL,WITNESS,status,context,complete,history});
