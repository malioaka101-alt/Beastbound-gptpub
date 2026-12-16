'use strict';
// #189 P4: real specialist, real individual patient and true previously
// completed travel. This is a veterinary TRIAGE/CONSULTATION only;
// original wound boxes, actor autonomy and healing remain unchanged.
// The existing Dr Vael is an Origin-pattern human physician, NOT
// silently promoted into a universally competent veterinarian.
const Crypto=require('node:crypto'),E=require('../engine'),
 C=require('./core'),H=require('./unified'),Clock=require('./world'),
 Combat=require('./combat'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Presence=require('../world/person-presence');
const ORIGIN='original-source-independent-companion-specialist-clinical-triage-v2',
 WITNESS='gm-witnessed-specialist-companion-clinical-consultation-v2',
 SITE='academy',MINUTES=20,DAY=1440;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function recordHistory(s){
 const rows=s.table?.companionSpecialistTriage||[],used=new Set(),byPatient=new Set();
 if(!Array.isArray(rows)||rows.length>256)
  throw Error('Original animal specialist consultation history is invalid');
 for(const row of rows){
  const q=row?.source,key=q?.beastId+'|'+q?.originalEncounterSeal;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   byPatient.has(key)||q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.beastId!==q.beastId||
   q.witness?.details?.clinicianId!==q.clinicianId||
   q.witness?.details?.originalEncounterSeal!==q.originalEncounterSeal||
   q.witness?.details?.actualPatientArrivalSeal!==q.patientArrivalSeal||
   q.witness?.details?.worldMinute!==q.startMinute||
   q.endMinute!==q.startMinute+MINUTES||
   q.location!==SITE||q.originalClinicWasActuallyPresent!==true||
   q.clinicianIndependentlyAccepted!==true||
   q.noTreatmentOrInstantMedicalImprovement!==true||
   !eq(q.canonicalWoundsBefore,q.canonicalWoundsAfter)||
   q.patientStatusBefore!==q.patientStatusAfter||
   q.canonicalPatientStaminaBefore!==q.canonicalPatientStaminaAfter||
   q.clinicalRngBefore!==q.clinicalRngAfter||
   !s.table?.tacticalEncounterHistory?.some(x=>x.seal===q.originalEncounterSeal))
   throw Error('Altered source-owned animal patient consultation receipt');
  used.add(q.witnessHash);byPatient.add(key);
 }
 return rows;
}
function provenance(s,id){
 const archive=s.table?.tacticalEncounterHistory?.at(-1),
  past=archive?.source,rows=past?.battle?.tacticalActions?.rows,
  before=past?.battle?.tacticalActions?.initial?.partnerSources?.rows;
 if(!archive||past?.outcome!=='local-disengagement'||!rows||
  !rows.some(x=>x.source?.result?.partnerAction?.beastId===id||
    x.source?.result?.companionCollision?.beastId===id)||
  !before?.some(x=>x.id===id))
  throw Error('No original injured companion from verified real tactical contact');
 require('./tactical-actions').clockCarry(s);
 // Only ORIGINAL completed companion journeys/transport count.
 const journey=require('./tactical-companion-journey').history(s).findLast(
  x=>x.source.beastId===id&&x.source.to===SITE);
 const severe=require('./tactical-severe-transport').history(s).findLast(
  x=>x.source.patientId===id&&x.source.to===SITE);
 if(journey&&journey.source.returnSeal){
  if(!require('./tactical-partner-retrieval').history(s).some(x=>x.seal===journey.source.returnSeal&&
   x.source.encounterSeal===archive.seal))throw Error('The patient journey is not attached to the original injury');
 }
 if(severe&&severe.source.evacuationSeal){
  if(!require('./tactical-companion-evacuation').history(s).some(x=>x.seal===severe.source.evacuationSeal&&
   x.source.encounterSeal===archive.seal))throw Error('The transported immobile patient has no original casualty');
 }
 // The two original journey owners have different endpoint labels; keep
 // the original source identity rather than creating an extra trip.
 const arrivals=[journey,severe].filter(Boolean).sort((a,b)=>
  (b.source.end??b.source.finished)-(a.source.end??a.source.finished));
 const real=arrivals[0];
 if(!real)throw Error('No genuine original patient arrival at the clinic');
 return {archive,arrival:real};
}
// General original practitioner read, not an NPC-choice or appointment
// engine. For an assessment, any genuinely earned local medical practice
// can be relevant context; for an actual advanced treatment, the caller
// MUST specify the original exact earned method plus independently issued,
// unexpired, unrevoked same-method attestation. Even that evidence is not a
// professional licence or a guarantee of practical species competence.
function provider(s,clinicianId,{site=s?.world?.location,method=null,attestationId=null}={}){
 if(typeof clinicianId!=='string'||!/^emergent:person_[0-9]+$/.test(clinicianId)||
  typeof site!=='string'||site!==s?.world?.location||
  (method===null)!==(attestationId===null))
  throw Error('Original present individual, real site and matched professional method evidence required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[clinicianId.slice(9)];
 if(!p||p.actorId!==clinicianId||p.status!=='active'||!People.verify(w,p)||
  p.fatigue>75)
  throw Error('An actually present physically fit original person is required');
 // An old, source-verified workplace incident is history, not lifelong
 // disqualification. Current physical condition and status decide fitness.
 // When linked, the original Combat owner holds the current person's
 // wound and stamina condition. Past safe work is not current fitness.
 const currentBody=H.currentNpcWoundCondition(s,clinicianId);
 if(currentBody?.workAndOrdinaryPracticeBlocked)
  throw Error('This practitioner is currently unable to work under the original wound and stamina record');
 const Career=require('../world/person-careers'),
  day=Math.floor(s.world.minutes/DAY),
  medical=(p.career?.authoredDuties||[]).filter(d=>d.domain==='medical');
 let evidence=null;
 if(method===null){
  // Even a genuinely qualified observer does not thereby gain a treatment
  // permission or a patient contract. This is an initial read/assessment.
  const practices=medical.map(d=>Career.methodEvidence(p,{
   method:d.method,domain:'medical',day,authoredOnly:true}));
  if(!practices.some(x=>x.demonstratedOriginalPractice))
   throw Error('Original earned medical observation or practice is required for the proposed assessment');
 }else{
  // V2 shares the same present-worker method reader across ALL professions.
  // Keep the original historical helper for v1: private campaigns and old
  // receipts must never need an opt-in v2-only local-inspection interface.
  let locallyPresent=true;
  if(s.mechanicsVersion===2){
   const local=Presence.localScopedMethodEvidence(s,{
    actorId:clinicianId,method,domain:'medical',attestationId});
   evidence=local.originalScopedMethodEvidence??null;
   locallyPresent=local.currentlyPersonallyPresent===true;
  }else{
   evidence=Career.scopedMethodEvidence(p,{
    method,domain:'medical',day,attestationId});
  }
  if(!locallyPresent||!evidence?.demonstratedExactMethod||
   !evidence.independentlyAttestedExactMethod)
   throw Error('This original practitioner lacks current earned and independently attested practice in the exact proposed procedure');
 }
 const shift=Presence.resolve(w,clinicianId,site,
  Math.floor(s.world.minutes/DAY),s.world.minutes%DAY);
 if(!shift?.presence||shift.presence.originHash!==p.originHash)
  throw Error('An actually present independent original professional is required at the current site');
 return {p,shift,site,evidence,
  noLegalLicenceOrUniversalPatientScopeInferred:true,
  noIndependentDecisionToAcceptOrTreatInferred:true};
}

function context(s,beastId,clinicianId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.activeTacticalPursuit||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal')||
  s.world.location!==SITE||!E.LOCATIONS[SITE]?.facilities?.includes('clinic'))
  throw Error('Actual presently safe original beast medicine clinic required');
 const b=s.beasts?.[beastId],c=s.table?.combatants?.['beast:'+beastId],
  archive=provenance(s,beastId),doctor=provider(s,clinicianId);
 if(!b||b.away===true||b.location!==SITE||
  !s.player.partnerIds?.includes(beastId)||!c||
  c.status==='dead'||c.status==='dying'||
  !c.wounds.some(x=>x>0)||s.table.healthModel!=='wounds-v1'||
  !['ok','knocked_out','incapacitated'].includes(c.status)||
  recordHistory(s).some(x=>x.source.beastId===beastId&&
   x.source.originalEncounterSeal===archive.archive.seal))
  throw Error('Original arrived living injured animal is ineligible or has already received this assessment');
 const minute=s.world.minutes%DAY;
 if(minute<8*60||minute+MINUTES>17*60)
  throw Error('A real specialist must be consulted in their documented daytime practice window');
 return {b,c,archive,doctor};
}

function status(s,{beastId,clinicianId,...extra}={}){
 if(Object.keys(extra).length||typeof beastId!=='string'||typeof clinicianId!=='string')
  throw Error('Real patient and known individual medical worker required');
 let ready=false,reason='';
 try{context(s,beastId,clinicianId);ready=true;}catch(e){reason=e.message;}
 return {patientId:beastId,clinicianId,canRequestSpecialistAssessment:ready,
  reason,noAutomaticHealingOrUniversalVeterinarian:true};
}
function consult(s,{beastId,clinicianId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only original patient, real professional and current clinical observation allowed');
 const trial=structuredClone(s),{b,c,archive,doctor}=context(trial,beastId,clinicianId),
  event=trial.log?.[witnessIndex],d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(trial)||event.time!==E.clock(trial)||
  !d||Object.keys(d).sort().join('|')!==
   'actualClinicianVoluntaryAcceptance|actualPatientArrivalSeal|beastId|clinicianId|currentCareAndThreatObservation|currentPatientResponseObservation|individualClinicianScopeObservation|noAssumedSpecialistTreatmentOrRevival|noUnwitnessedConsentOrPayment|notCompelledByPlayerOrEngine|origin|originalEncounterSeal|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||
  d.clinicianId!==clinicianId||
  d.originalEncounterSeal!==archive.archive.seal||
  d.actualPatientArrivalSeal!==archive.arrival.seal||
  d.worldMinute!==trial.world.minutes||
  !prose(d.currentCareAndThreatObservation)||
  !prose(d.currentPatientResponseObservation)||
  !prose(d.individualClinicianScopeObservation)||
  d.noAssumedSpecialistTreatmentOrRevival!==true||
  d.noUnwitnessedConsentOrPayment!==true||
  d.actualClinicianVoluntaryAcceptance!==true||
  d.notCompelledByPlayerOrEngine!==true)
  throw Error('Only real individually witnessed clinical examination without invented healing allowed');
 // The GM establishes this person's independent willingness from their
 // actual personality, circumstances and patient/resources, before calling
 // the engine. No random acceptance, automatic rescue or forced dialogue.
 const before={time:trial.world.minutes,status:c.status,stamina:c.stamina,
  wounds:[...c.wounds],rng:trial.rngState};
 E.advance(trial,MINUTES);Clock.finalizeTime(trial,before.time);H.sync(trial,{source:'wounds'});
 if(c.status!==before.status||c.stamina!==before.stamina||
  !eq(c.wounds,before.wounds))
  throw Error('Consultation changed actual patient without a qualified treatment owner');
 const q={origin:ORIGIN,beastId,clinicianId,
  doctorOriginHash:doctor.p.originHash,
  originalEncounterSeal:archive.archive.seal,
  patientArrivalSeal:archive.arrival.seal,
  clinicianPresenceHash:doctor.shift.presence.hash,
  location:SITE,witness:structuredClone(event),witnessHash:hash(event),
  startMinute:before.time,endMinute:trial.world.minutes,
  canonicalWoundsBefore:before.wounds,canonicalWoundsAfter:[...c.wounds],
  patientStatusBefore:before.status,patientStatusAfter:c.status,
  canonicalPatientStaminaBefore:before.stamina,
  canonicalPatientStaminaAfter:c.stamina,
  clinicalRngBefore:before.rng,clinicalRngAfter:before.rng,
  originalClinicWasActuallyPresent:true,
  clinicianIndependentlyAccepted:true,
  noTreatmentOrInstantMedicalImprovement:true};
 if(q.endMinute!==before.time+MINUTES)
  throw Error('Original clinical work and world-time conservation failed');
 const row={source:q,seal:hash(q)};
 (trial.table.companionSpecialistTriage||=[]).push(row);
 C.event(trial,'injury',doctor.p.name+' individually assesses '+b.name+
  ' at the real beast-physician clinic; the original injury remains.',{
  origin:ORIGIN,patientId:beastId,clinicianId,
  originalReceipt:row.seal,elapsedMinutes:MINUTES,
  noSpecialistCureOrAutomaticAdmission:true});
 recordHistory(trial);
 Object.assign(s,trial);
 return {patientId:beastId,consultationComplete:true,
  originalObservedInjury:Combat.observedCombatant(c).condition,
  elapsedMinutes:MINUTES,woundsUnchanged:true,sourceSeal:row.seal,
  noTreatmentOrInferredPrognosis:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,MINUTES,status,consult,context,provider,recordHistory});
