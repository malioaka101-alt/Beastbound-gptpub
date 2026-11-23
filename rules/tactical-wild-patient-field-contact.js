'use strict';
// Candidate P4 original person-to-person noncontact field inquiry.
// A source-earned field method is NOT a veterinary emergency licence.
// The independently travelled witness must truly arrive and wait for the
// original doctor inquiry; a co-present practitioner may freely decline.
const Crypto=require('node:crypto'),E=require('../engine'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Career=require('../world/person-careers'),Presence=require('../world/person-presence'),
 Aid=require('./tactical-wild-patient-aid-journey'),
 Clinic=require('./tactical-wild-patient-clinician-inquiry'),
 Dialogue=require('./npc-conversations');
const ORIGIN='source-original-independent-wild-patient-field-contact-v2',
 SITE=Clinic.SITE,MINUTES=Dialogue.FOLLOWUP,DAY=1440,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 id=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 int=(n,min=0)=>Number.isInteger(n)&&n>=min,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function requestHash(q){
 return hash({origin:ORIGIN,actorId:q.actorId,personOriginHash:q.personOriginHash,
  responderId:q.responderId,responderOriginHash:q.responderOriginHash,
  originalPhysicianInquirySeal:q.originalPhysicianInquirySeal,
  originalSecondArrivalSeal:q.originalSecondArrivalSeal,
  originalFieldAttestationHash:q.originalFieldAttestation.sourceHash,
  originalVisitorPresenceHash:q.originalVisitorPresence.hash,
  originalResponderPresenceHash:q.originalResponderPresence.hash,
  patientId:q.patientId,patientWitnessSeal:q.patientWitnessSeal,
  minute:q.minute,site:q.site});
}
function validSource(q){
 const a=q?.originalFieldAttestation,work=a?.source?.work,
  shift1=q?.originalVisitorPresence,shift2=q?.originalResponderPresence;
 if(!q||q.origin!==ORIGIN||!id(q.actorId)||!id(q.responderId)||
  q.actorId===q.responderId||
  !/^[a-f0-9]{64}$/.test(q.personOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.responderOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.originalPhysicianInquirySeal||'')||
  !/^[a-f0-9]{64}$/.test(q.originalSecondArrivalSeal||'')||
  !/^[a-f0-9]{64}$/.test(q.patientWitnessSeal||'')||
  !/^[a-z][a-z0-9_-]{1,60}$/.test(q.patientId||'')||
  q.site!==SITE||!int(q.minute)||q.day!==Math.floor(q.minute/DAY)||
  q.minutes!==MINUTES||q.endMinute!==q.minute+MINUTES||
  q.minute%DAY<8*60||q.endMinute%DAY>18*60||
  !shift1||!shift2||
  shift1.actorId!==q.actorId||shift2.actorId!==q.responderId||
  shift1.location!==SITE||shift2.location!==SITE||
  shift1.originHash!==q.personOriginHash||
  shift2.originHash!==q.responderOriginHash||
  shift1.hash!==hash(Object.fromEntries(Object.entries(shift1).filter(([k])=>k!=='hash')))||
  shift2.hash!==hash(Object.fromEntries(Object.entries(shift2).filter(([k])=>k!=='hash')))||
  !a||a.sourceHash!==hash(a.source)||a.status!=='issued'||
  a.method!==Career.WILD_PATIENT_FIELD_METHOD||
  a.source?.method!==Career.WILD_PATIENT_FIELD_METHOD||
  a.source?.workHash!==hash(work)||
  work?.task?.method!==Career.WILD_PATIENT_FIELD_METHOD||
  work?.task?.domain!=='medical'||work?.outcome?.success!==true||
  a.issuedDay>q.day||
  a.expiresDay!==null&&a.expiresDay<q.day||
  a.source?.personOriginHash!==q.responderOriginHash||
  !People.verifyWildPatientFieldReplyChoice(q.independentResponse)||
  q.independentResponse.responderOriginHash!==q.responderOriginHash||
  q.independentResponse.originalAttestationSeal!==a.sourceHash||
  q.independentResponse.requestHash!==q.requestHash||
  q.requestHash!==requestHash(q)||
  q.noWildlifeVeterinaryLicenceOrPatientContact!==true||
  q.noMedicalDispatchReferralOrTransportation!==true||
  q.noPlayerRemoteInformationTimeOrDice!==true||
  q.noGuaranteedResponseOrNewAnimalChoice!==true)return false;
 return true;
}
// Both originals retain the SAME source row. A caller cannot replace the
// recipient's independent response by resealing only the messenger's record.
function structure(p){
 if(!p)return false;
 const sent=p.originalWildPatientFieldContact,
  received=p.originalWildPatientFieldContacts;
 if(sent!==undefined&&(!sent||!validSource(sent.source)||
  sent.source.actorId!==p.actorId||
  sent.source.personOriginHash!==p.originHash||
  sent.seal!==hash(sent.source)||
  sent.source.originalPhysicianInquirySeal!==
   p.originalWildPatientPhysicianInquiry?.seal||
  sent.source.originalSecondArrivalSeal!==
   p.originalWildPatientAidContinuation?.seal||
  sent.source.patientId!==
   p.originalWildPatientAidContinuation?.source?.patientId||
  sent.source.patientWitnessSeal!==
   p.originalWildPatientAidContinuation?.source?.patientWitnessSeal))
  return false;
 if(received!==undefined&&(!Array.isArray(received)||received.length>1||
  received.some(row=>!row||row.seal!==hash(row.source)||
   !validSource(row.source)||row.source.responderId!==p.actorId||
   row.source.responderOriginHash!==p.originHash||
   row.source.independentResponse.personality!==People.patientResponseStyle(p))))
  return false;
 return true;
}
function verify(s,volunteerId){
 if(s?.mechanicsVersion!==2||!id(volunteerId))return false;
 const w=Realm.peek(s),person=w.emergentPeople?.people?.[volunteerId.slice(9)],
  row=person?.originalWildPatientFieldContact;
 if(!person||!People.verify(w,person)||!Clinic.verify(s,person))return false;
 if(!row)return true;
 const q=row.source,recipient=w.emergentPeople.people[q.responderId.slice(9)],
  response=recipient?.originalWildPatientFieldContacts?.[0],
  original=person.originalWildPatientPhysicianInquiry,
  clinic=original?.source,second=person.originalWildPatientAidContinuation,
  proof=recipient&&Career.wildPatientFieldPractice(recipient,{day:q.day}),
  att=recipient?.career?.attestations?.find(a=>
   a.id===q.originalFieldAttestation.id&&
   a.sourceHash===q.originalFieldAttestation.sourceHash);
 if(!structure(person)||!recipient||!People.verify(w,recipient)||
  !structure(recipient)||!response||
  response.seal!==row.seal||!eq(response.source,q)||
  q.minute>s.world.minutes||!clinic||!second||
  q.minute<clinic.endMinute||
  q.minute>=second.source.arrivalMinute+Aid.ARRIVAL_ATTENDANCE||
  q.endMinute>second.source.arrivalMinute+Aid.ARRIVAL_ATTENDANCE||
  q.originalSecondArrivalSeal!==second.seal||
  q.originalPhysicianInquirySeal!==original.seal||
  q.patientId!==second.source.patientId||
  q.patientWitnessSeal!==second.source.patientWitnessSeal||
  q.originalVisitorPresence.arrivedBy!==second.seal||
  !Presence.historicalEmergentShift(person,q.originalVisitorPresence,SITE,q.minute)||
  !Presence.historicalEmergentShift(recipient,q.originalResponderPresence,SITE,q.minute)||
  !att||att.sourceHash!==hash(att.source)||
  !eq(att.source,q.originalFieldAttestation.source)||
  !recipient.career.authoredDuties?.some(d=>
   d.method===Career.WILD_PATIENT_FIELD_METHOD&&d.domain==='medical'&&
   d.workProofHashes.includes(att.source.workHash))||
  !proof.provenNoncontactWildlifeFieldPractice||
  q.originalFieldAttestation.issuedDay>q.day||
  !People.verifyWildPatientFieldReplyChoice(q.independentResponse))
  return false;
 // A later revocation may not retroactively annul a genuine conversation;
 // current authority is never returned by this historical response reader.
 if(att.status==='revoked'&&att.revocation?.source?.day<q.day)return false;
 return true;
}
function eligibility(s,personId,responderId){
 const w=Realm.peek(s),at=s?.world?.minutes??-1,day=Math.floor(at/DAY),
  minute=at%DAY,p=w.emergentPeople?.people?.[personId?.slice(9)],
  recipient=w.emergentPeople?.people?.[responderId?.slice(9)],
  q=p?.originalWildPatientPhysicianInquiry?.source,
  second=p?.originalWildPatientAidContinuation?.source,
  actorShift=p&&Presence.resolve(w,personId,SITE,day,minute),
  responderShift=recipient&&Presence.resolve(w,responderId,SITE,day,minute),
  field=recipient&&Career.wildPatientFieldPractice(recipient,{day}),
  originalAttestation=field?.currentlyScopedAttestations?.[0],
  doctorDone=q&&q.endMinute<=at;
 let reason=null;
 if(s?.mechanicsVersion!==2||!id(personId)||!id(responderId)||
  personId===responderId)reason='distinct-original-people-required';
 else if(!p||!q||!doctorDone||!Clinic.verify(s,p))
  reason='original-clinician-inquiry-must-actually-mature';
 else if(!second?.departed||at+MINUTES>
  second.arrivalMinute+Aid.ARRIVAL_ATTENDANCE||
  !actorShift?.presence||actorShift.presence.source!==Aid.ARRIVAL||
  actorShift.presence.location!==SITE)
  reason='original-aid-seeker-not-currently-physically-at-clinic';
 else if(!recipient||!People.verify(w,recipient)||
  recipient.status!=='active'||!responderShift?.presence||
  responderShift.presence.location!==SITE)
  reason='no-independent-professional-actually-present';
 else if(!field?.provenNoncontactWildlifeFieldPractice||
  !field.independentlyAttestedPractice||!originalAttestation)
  reason='no-original-earned-scoped-noncontact-field-practice';
 else if(p.originalWildPatientFieldContact||
  recipient.originalWildPatientFieldContacts?.length)
  reason='prior-field-contact-no-duplicate-personal-choice';
 else if(s.battle||s.world?.planeId&&s.world.planeId!=='mortal')
  reason='unavailable-original-world-scene';
 return {privateToGM:true,eligible:!reason,reason,
  ...(reason?{}:{site:SITE,conversationMinutes:MINUTES,
   originalObserverAttestationHash:originalAttestation.sourceHash}),
  onlyPrivateSourceObservationNoVeterinaryReferralOrPatientContact:true,
  noRemotePlayerKnowledge:true};
}
function contact(s,{personId,responderId,...extra}={}){
 if(Object.keys(extra).length||!id(personId)||!id(responderId)||
  personId===responderId)
  throw Error('Only existing distinct original people may attempt a bounded field exchange');
 const w=Realm.peek(s),p=w.emergentPeople?.people?.[personId.slice(9)],
  saved=p?.originalWildPatientFieldContact;
 if(saved){
  if(saved.source.responderId!==responderId)
   throw Error('An existing independent field reply cannot be reassigned to another person or rerolled');
  if(!verify(s,personId))throw Error('A saved independent field response failed replay');
  return {privateToGM:true,repeated:true,originallyWilling:
   s.world.minutes>=saved.source.endMinute?
    saved.source.independentResponse.willingToShareObservations:null,
   noDuplicateReplyTimeOrPlayerKnowledge:true};
 }
 const gate=eligibility(s,personId,responderId);
 if(!gate.eligible)throw Error('Source-owned independent field conversation blocked: '+gate.reason);
 const trial=structuredClone(s),base=Realm.peek(trial),
  messenger=base.emergentPeople.people[personId.slice(9)],
  recipient=base.emergentPeople.people[responderId.slice(9)],
  q=messenger.originalWildPatientPhysicianInquiry.source,
  second=messenger.originalWildPatientAidContinuation.source,
  now=trial.world.minutes,day=Math.floor(now/DAY),
  field=Career.wildPatientFieldPractice(recipient,{day}),
  att=recipient.career.attestations.find(a=>
   a.sourceHash===field.currentlyScopedAttestations[0].sourceHash),
  visitor=Presence.resolve(base,personId,SITE,day,now%DAY).presence,
  observer=Presence.resolve(base,responderId,SITE,day,now%DAY).presence,
  oldPlayerPosition=trial.world.location,oldPlayerRng=trial.rngState,
  oldTime=trial.world.minutes,
  oldAnimal=JSON.stringify(trial.beasts[second.patientId]),
  oldWounds=JSON.stringify(trial.table.combatants['beast:'+second.patientId]);
 const source={origin:ORIGIN,actorId:personId,
  personOriginHash:messenger.originHash,responderId,
  responderOriginHash:recipient.originHash,
  originalPhysicianInquirySeal:messenger.originalWildPatientPhysicianInquiry.seal,
  originalSecondArrivalSeal:messenger.originalWildPatientAidContinuation.seal,
  patientId:second.patientId,patientWitnessSeal:second.patientWitnessSeal,
  site:SITE,minute:now,day,minutes:MINUTES,endMinute:now+MINUTES,
  originalVisitorPresence:structuredClone(visitor),
  originalResponderPresence:structuredClone(observer),
  originalFieldAttestation:structuredClone(att),
  noWildlifeVeterinaryLicenceOrPatientContact:true,
  noMedicalDispatchReferralOrTransportation:true,
  noPlayerRemoteInformationTimeOrDice:true,
  noGuaranteedResponseOrNewAnimalChoice:true};
 source.requestHash=requestHash(source);
 source.independentResponse=People.considerWildPatientFieldReply(
  base,recipient,source.requestHash,att.sourceHash).source;
 const row={source,seal:hash(source)};
 messenger.originalWildPatientFieldContact=structuredClone(row);
 recipient.originalWildPatientFieldContacts=[structuredClone(row)];
 messenger.history.push({day,type:'independent-patient-noncontact-field-inquiry',
  originalSourceHash:row.seal,observed:false,site:SITE,
  noActualMedicalAid:true});
 recipient.history.push({day,type:'independent-noncontact-field-practice-response',
  originalSourceHash:row.seal,observed:false,site:SITE,
  noActualWildlifeTreatment:true});
 if(messenger.history.length>24)messenger.history.shift();
 if(recipient.history.length>24)recipient.history.shift();
 if(!verify(trial,personId))
  throw Error('Two independently sourced local people and work history must replay');
 if(trial.world.location!==oldPlayerPosition||
  trial.world.minutes!==oldTime||trial.rngState!==oldPlayerRng||
  JSON.stringify(trial.beasts[second.patientId])!==oldAnimal||
  JSON.stringify(trial.table.combatants['beast:'+second.patientId])!==oldWounds)
  throw Error('A medical question cannot move or treat the wild patient or spend player time/dice');
 Object.assign(s,trial);
 return {privateToGM:true,requested:true,
  originalConversationMinutes:MINUTES,
  replyNotYetEarned:true,originalIndependentDecisionPrecommitted:true,
  noPatientHealingTransportReferralOrPlayerKnowledge:true};
}
function status(s,{personId,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||!id(personId))
  throw Error('Original private case requires the true inquiring person');
 const w=Realm.peek(s),p=w.emergentPeople?.people?.[personId.slice(9)],
  row=p?.originalWildPatientFieldContact;
 if(!row)return {privateToGM:true,contactEstablished:false,
  noRemotePatientOrProfessionalInformation:true};
 if(!verify(s,personId))throw Error('Original independent field contact history failed verification');
 const ready=s.world.minutes>=row.source.endMinute;
 return {privateToGM:true,contactEstablished:true,conversationCompleted:ready,
  ...(ready?{independentlyWillingToShareNoncontactObservations:
   row.source.independentResponse.willingToShareObservations}:{}),
  noPhysicianVeterinarianRescueOrWildlifeConsentEstablished:true,
  noRemotePlayerKnowledge:true};
}
module.exports=Object.freeze({ORIGIN,SITE,MINUTES,structure,verify,eligibility,contact,status});
