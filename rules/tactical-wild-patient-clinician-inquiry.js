'use strict';
// P4 private world continuation: one actual inquiry to the established
// named physician after TWO independently paid original linked journeys.
// It may be heard after the original conversation duration, but neither
// origin-pattern medicine nor the inquiry is wildlife clinical acceptance.
const Crypto=require('node:crypto'),E=require('../engine'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Aid=require('./tactical-wild-patient-aid-journey'),
 Continue=require('./tactical-wild-patient-aid-continuation'),
 Dialogue=require('./npc-conversations');
const ORIGIN='source-original-independent-wild-patient-physician-inquiry-v2',
 SITE='academy',PHYSICIAN='vale',DAY=1440,
 MINUTES=Dialogue.MINUTES,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 personId=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 int=(n,a=0)=>Number.isInteger(n)&&n>=a;
function expectedRequestHash(q){
 return hash({origin:ORIGIN,actorId:q.actorId,personOriginHash:q.personOriginHash,
  originalContinuationSeal:q.originalContinuationSeal,
  patientId:q.patientId,patientWitnessSeal:q.patientWitnessSeal,
  actualArrivalSeal:q.actualArrivalSeal,
  actualVisitorPresenceHash:q.actualVisitorPresenceHash,
  doctorId:q.physicianId,site:q.site,minute:q.minute});
}
function structure(p){
 const row=p?.originalWildPatientPhysicianInquiry;
 if(row===undefined)return true;
 const q=row?.source,second=p?.originalWildPatientAidContinuation,
  first=p?.originalWildPatientAidJourneys?.[0],physician=E.NPCS[PHYSICIAN];
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
  !second?.source?.departed||second.seal!==hash(second.source)||
  !first?.source?.departed||first.seal!==hash(first.source)||
  q.actorId!==p.actorId||q.personOriginHash!==p.originHash||
  q.originalFirstLegSeal!==first.seal||
  q.originalContinuationSeal!==second.seal||
  q.patientId!==second.source.patientId||
  q.patientWitnessSeal!==second.source.patientWitnessSeal||
  q.physicianId!==PHYSICIAN||q.physicianName!==physician?.name||
  q.physicianOriginalProfession!==physician.profession||
  q.site!==SITE||second.source.to!==SITE||
  !int(q.minute,second.source.arrivalMinute)||
  q.minute>=second.source.arrivalMinute+Aid.ARRIVAL_ATTENDANCE||
  q.minute%DAY<8*60||q.minute%DAY+MINUTES>18*60||
  q.minutes!==MINUTES||q.endMinute!==q.minute+MINUTES||
  q.actualArrivalSeal!==second.seal||
  q.actualArrivalMinute!==second.source.arrivalMinute||
  q.actualVisitorPresence?.source!==Aid.ARRIVAL||
  q.actualVisitorPresence.arrivedBy!==second.seal||
  q.actualVisitorPresence.arrivalMinute!==second.source.arrivalMinute||
  q.actualVisitorPresence.location!==SITE||
  q.actualVisitorPresence.actorId!==p.actorId||
  q.actualVisitorPresence.hash!==hash(Object.fromEntries(
   Object.entries(q.actualVisitorPresence).filter(([k])=>k!=='hash')))||
  q.actualVisitorPresenceHash!==q.actualVisitorPresence.hash||
  q.requestHash!==expectedRequestHash(q)||
  !equal(q.professionalChoice?.requestSeal,q.requestHash)||
  q.professionalChoice?.physicianId!==PHYSICIAN||
  q.professionalChoice.originalArrivalSeal!==second.seal||
  q.professionalChoice.minute!==q.minute||
  q.professionalChoice.originalSpecialty!==physician.profession||
  !Presence.verifyWildPatientPhysicianResponse({
   worldSeed:q.professionalChoice.worldSeed},q.professionalChoice)||
  q.noOriginalWildlifeCredentialInferred!==true||
  q.noCaseAcceptanceDispatchTransportOrHealing!==true||
  q.noPlayerKnowledgeOrTimeSkip!==true||
  q.noUnprovedDoctorDialogueOrReferral!==true)return false;
 return true;
}
function verify(s,p){
 if(s?.mechanicsVersion!==2||!structure(p)||!Continue.verify(s,p))return false;
 const q=p.originalWildPatientPhysicianInquiry?.source;
 if(!q)return true;
 if(s.world.minutes<q.minute)return false;
 const w=Realm.peek(s),doctor=E.NPCS[PHYSICIAN];
 if(q.professionalChoice.worldSeed!==w.worldSeed||
  !Presence.verifyWildPatientPhysicianResponse(w,q.professionalChoice)||
  doctor?.location!==SITE||
  !E.LOCATIONS[SITE]?.facilities?.includes('clinic')||
  !Presence.resolve(w,PHYSICIAN,SITE,Math.floor(q.minute/DAY),q.minute%DAY)||
  !Presence.resolve(w,PHYSICIAN,SITE,Math.floor(q.endMinute/DAY),q.endMinute%DAY))
  return false;
 const startDay=Math.floor(q.actualArrivalMinute/DAY),
  arrival={source:Aid.ARRIVAL,actorId:p.actorId,npcId:p.actorId,
   personId:p.id,name:p.name,profession:p.profession,polity:p.polity,
   originHash:p.originHash,location:SITE,arrivedBy:q.actualArrivalSeal,
   arrivalMinute:q.actualArrivalMinute,scheduledAtDay:startDay,
   fromDay:startDay,throughDay:startDay+5,
   noProviderOrEmploymentInferred:true};
 return q.actualVisitorPresence.hash===hash(arrival)&&
  equal(Object.fromEntries(Object.entries(q.actualVisitorPresence).
   filter(([k])=>k!=='hash')),arrival)&&
  q.endMinute<=q.actualArrivalMinute+Aid.ARRIVAL_ATTENDANCE;
}
function readiness(s,person){
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[person?.slice(9)],
  second=p?.originalWildPatientAidContinuation?.source,
  at=s?.world?.minutes??-1,pos=p&&Aid.position(p,at),
  actual=pos?.arrived&&pos.location===SITE&&
   Aid.arrivalPresence(p,at,SITE),
  doctor=E.NPCS[PHYSICIAN],
  physicianHere=doctor&&Presence.resolve(w,PHYSICIAN,SITE,
   Math.floor(at/DAY),at%DAY),
  physicianLater=doctor&&Presence.resolve(w,PHYSICIAN,SITE,
   Math.floor((at+MINUTES)/DAY),(at+MINUTES)%DAY);
 let reason=null;
 if(s?.mechanicsVersion!==2||!personId(person))
  reason='v2-original-individual-required';
 else if(!p||!second?.departed||!Continue.verify(s,p))
  reason='original-second-independently-arrived-journey-required';
 else if(!actual||!second||!pos||at+MINUTES>
   second.arrivalMinute+Aid.ARRIVAL_ATTENDANCE)
  reason='true-original-physician-site-visitor-presence-required';
 else if(!physicianHere||!physicianLater||
  at%DAY<8*60||at%DAY+MINUTES>18*60)
  reason='original-physician-not-on-real-local-day-shift';
 else if(p.originalWildPatientPhysicianInquiry)
  reason='already-asked-independent-medical-inquiry';
 else if(s.battle||s.world.planeId&&s.world.planeId!=='mortal')
  reason='actual-world-scene-unavailable';
 return {privateToGM:true,canInquire:!reason,reason,
  ...(reason?{}:{actualDoctorId:PHYSICIAN,
   actualSpecialty:doctor.profession,originalConversationMinutes:MINUTES}),
  noWildlifeRescueCompetenceEstablished:true,
  noRemotePlayerKnowledge:true};
}
// Read-only local professional source check. Neither a clinic building nor
// an origin-pattern physician's name nor a GM's specialist-sounding title
// creates a wildlife emergency practitioner. This reader requires CURRENT
// actual co-presence and the ORIGINAL earned field-method career archive.
// Its output is noncontact practice evidence ONLY; clinical treatment still
// needs a separately sourced licensed/safely willing specialist and supplies.
// Historical P4 compatibility view ONLY. New local profession evidence
// is the original general Presence.localMethodEvidence reader for any
// profession, any credible original method and any actual place.
function localFieldPractice(s,{actorId,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('A real source-known independent local career is required for a wildlife field-practice inquiry');
 if(s.world.location!==SITE)
  return {privateToGM:true,currentlyPersonallyObserved:false,
   noRemoteProfessionOrPersonnelDisclosure:true,
   noEmergencyVeterinaryQualificationInferred:true};
 const result=Presence.localMethodEvidence(s,{
  actorId,method:require('../world/person-careers').WILD_PATIENT_FIELD_METHOD,
  domain:'medical'});
 if(!result.currentlyPersonallyPresent)
  return {privateToGM:true,currentlyPersonallyObserved:false,
   noRemoteProfessionOrPersonnelDisclosure:true,
   noEmergencyVeterinaryQualificationInferred:true};
 const Career=require('../world/person-careers'),
  w=Realm.peek(s),p=w.emergentPeople.people[actorId.slice(9)],
  day=Math.floor(s.world.minutes/DAY),
  proof=Career.wildPatientFieldPractice(p,{day});
 return {privateToGM:true,currentlyPersonallyObserved:true,
  actorId,originalPresentShiftHash:result.actualOriginalPresenceSeal,
  originalFieldPracticeSource:proof,
  mayIndependentlyBeAskedForNoncontactObservations:
   proof.provenNoncontactWildlifeFieldPractice,
  independentlyAttestedFieldMethod:proof.independentlyAttestedPractice,
  noGuaranteedWillingnessToRespond:true,
  noEmergencyVeterinaryQualificationInferred:true,
  noTreatingTransportingOrHandlingWildPatient:true};
}

function inquire(s,{personId:humanId,...extra}={}){
 if(Object.keys(extra).length||!personId(humanId))
  throw Error('The real independent original person is the only possible patient-aid inquirer');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[humanId.slice(9)];
 if(p?.originalWildPatientPhysicianInquiry){
  if(!verify(s,p))throw Error('Stored original physician inquiry failed replay');
  return {privateToGM:true,repeated:true,
   resultKnownToOriginalPeople:s.world.minutes>=p.originalWildPatientPhysicianInquiry.source.endMinute,
   noDuplicatePhysicianDecisionOrTime:true,noRemotePlayerKnowledge:true};
 }
 const gate=readiness(s,humanId);
 if(!gate.canInquire)throw Error('Real private physician inquiry blocked: '+gate.reason);
 const trial=structuredClone(s),tw=Realm.peek(trial),
  person=tw.emergentPeople.people[humanId.slice(9)],
  second=person.originalWildPatientAidContinuation,
  first=person.originalWildPatientAidJourneys[0],
  secondQ=second.source,now=trial.world.minutes,
  shift=Aid.arrivalPresence(person,now,SITE),
  source={origin:ORIGIN,actorId:humanId,personOriginHash:person.originHash,
   originalFirstLegSeal:first.seal,
   originalContinuationSeal:second.seal,
   patientId:secondQ.patientId,patientWitnessSeal:secondQ.patientWitnessSeal,
   physicianId:PHYSICIAN,physicianName:E.NPCS[PHYSICIAN].name,
   physicianOriginalProfession:E.NPCS[PHYSICIAN].profession,
   site:SITE,minute:now,minutes:MINUTES,endMinute:now+MINUTES,
   actualArrivalSeal:second.seal,actualArrivalMinute:secondQ.arrivalMinute,
   actualVisitorPresence:structuredClone(shift),
   actualVisitorPresenceHash:shift.hash,
   noOriginalWildlifeCredentialInferred:true,
   noCaseAcceptanceDispatchTransportOrHealing:true,
   noPlayerKnowledgeOrTimeSkip:true,noUnprovedDoctorDialogueOrReferral:true};
 source.requestHash=expectedRequestHash(source);
 source.professionalChoice=Presence.considerWildPatientPhysicianInquiry(
  tw,PHYSICIAN,source.requestHash,second.seal,now).source;
 person.originalWildPatientPhysicianInquiry={source,seal:hash(source)};
 person.history.push({day:Math.floor(now/DAY),location:SITE,
  type:'independent-original-patient-aid-physician-inquiry',
  sourceSeal:person.originalWildPatientPhysicianInquiry.seal,
  readyMinute:source.endMinute,observed:false,
  noGuaranteedReferralOrWildlifeTraining:true});
 if(person.history.length>24)person.history.shift();
 if(!structure(person)||!verify(trial,person))
  throw Error('A real physician inquiry must preserve exact individual source provenance');
 const patientId=secondQ.patientId;
 if(trial.world.minutes!==s.world.minutes||trial.world.location!==s.world.location||
  trial.rngState!==s.rngState||
  JSON.stringify(trial.beasts[patientId])!==JSON.stringify(s.beasts[patientId])||
  JSON.stringify(trial.table.combatants['beast:'+patientId])!==
   JSON.stringify(s.table.combatants['beast:'+patientId]))
  throw Error('Starting a remote professional inquiry cannot treat, move or reroll a wild patient');
 Object.assign(s,trial);
 return {privateToGM:true,started:true,originalConversationMinutes:MINUTES,
  resultNotYetEarned:true,independentPhysicianChoicePrecommitted:true,
  noAutomaticTimeSkipOrTreatmentOrRemotePlayerKnowledge:true};
}
function status(s,{personId:humanId,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||!personId(humanId))
  throw Error('Only a source-known independent medical inquirer may be privately examined');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[humanId.slice(9)];
 if(!p?.originalWildPatientPhysicianInquiry)
  return {privateToGM:true,actualRequestStarted:false,
   noMedicalOutcomeOrPlayerKnowledge:true};
 if(!verify(s,p))throw Error('Original private physician response source failed replay');
 const q=p.originalWildPatientPhysicianInquiry.source,
  completed=s.world.minutes>=q.endMinute;
 return {privateToGM:true,actualRequestStarted:true,
  conversationCompleted:completed,
  ...(completed?{physicianIndependentlyWillingToHearInquiry:
   q.professionalChoice.willingToHearInquiry}:{}),
  originalPhysicianId:q.physicianId,
  originalMinuteOfMaturedResponse:completed?q.endMinute:null,
  noWildlifeCareQualificationsAcceptedOrReferralGuaranteed:true,
  noRemotePlayerKnowledge:true};
}
module.exports=Object.freeze({ORIGIN,SITE,PHYSICIAN,MINUTES,
 structure,verify,readiness,localFieldPractice,inquire,status});
