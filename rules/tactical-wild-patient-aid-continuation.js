'use strict';
// P4 original person's *second* physically consecutive aid-seeking leg.
// The earlier willing first departure does not command this journey.
// An original physician is at the destination; neither competence in
// wildlife rescue nor any contact, acceptance, supplies or treatment follows.
const Crypto=require('node:crypto'),E=require('../engine'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Aid=require('./tactical-wild-patient-aid-journey'),
 Health=require('./unified'),Travel=require('./travel-shared-original-law'),
 Core=require('./core');
const ORIGIN='original-independent-patient-aid-second-linked-leg-v2',
 PHYSICIAN='vale',DAY=1440,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 id=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 int=(x,a=0)=>Number.isInteger(x)&&x>=a;
function originalClinicDestination(from){
 const exits=E.LOCATIONS[from]?.exits||[];
 // The original, canonical Dr Vael works at Lumenfall Annex. This only
 // authorizes a journey to a known medical professional's actual site.
 const n=E.NPCS[PHYSICIAN],location=n?.location,site=E.LOCATIONS[location];
 return exits.includes(location)&&site?.facilities?.includes('clinic')&&
  n.profession==='Origin-pattern physician'?location:null;
}
function structure(p){
 const row=p?.originalWildPatientAidContinuation;
 if(row===undefined)return true;
 const q=row?.source,first=p?.originalWildPatientAidJourneys?.[0];
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
  q.actorId!==p.actorId||q.personOriginHash!==p.originHash||
  !first||first.seal!==hash(first.source)||first.source.departed!==true||
  q.originalFirstLegSeal!==first.seal||
  q.patientId!==first.source.patientId||
  q.patientWitnessSeal!==first.source.patientWitnessSeal||
  q.from!==first.source.to||q.from!=='crossing'||
  q.to!==originalClinicDestination(q.from)||
  q.physicianId!==PHYSICIAN||
  q.physicianProfession!==E.NPCS[PHYSICIAN].profession||
  !int(q.minute,first.source.arrivalMinute)||
  q.minute>=first.source.arrivalMinute+Aid.ARRIVAL_ATTENDANCE||
  q.day!==Math.floor(q.minute/DAY)||
  q.minute%DAY+Travel.legSpec(q.to).minutes>DAY||
  !eq(q.law,Travel.legSpec(q.to))||
  q.originalFirstLegArrivalMinute!==first.source.arrivalMinute||
  q.originalFirstLegDestination!==first.source.to||
  q.originalPresence?.source!==Aid.ARRIVAL||
  q.originalPresence.location!==q.from||
  q.originalPresence.arrivedBy!==first.seal||
  q.originalPresence.arrivalMinute!==first.source.arrivalMinute||
  q.originalPresence.hash!==hash(Object.fromEntries(Object.entries(q.originalPresence).
   filter(([k])=>k!=='hash')))||
  q.independentChoice?.personOriginHash!==p.originHash||
  q.independentChoice.originalFirstLegSeal!==first.seal||
  q.independentChoice.originalPresenceHash!==q.originalPresence.hash||
  q.independentChoice.personality!==People.patientResponseStyle(p)||
  !People.verifyWildPatientAidContinuationChoice(q.independentChoice)||
  q.departed!==q.independentChoice.departed||
  !int(q.staminaBefore,q.law.stamina)||
  !int(q.originalHumanMaxStamina,q.staminaBefore)||
  q.staminaAfter!==q.staminaBefore-(q.departed?q.law.stamina:0)||
  q.arrivalMinute!==q.minute+(q.departed?q.law.minutes:0)||
  q.originalCombatEntrySeal!==first.source.originalCombatEntrySeal||
  q.originalCombatEntrySeal!==q.originalHumanBody?.npcOrigin?.seal||
  q.originalHumanBody.npcOrigin.actorId!==p.actorId||
  q.originalHumanBody.status!=='ok'||
  q.originalHumanBody.wounds?.some(n=>n!==0)||
  q.originalHumanBody.stamina!==q.staminaBefore||
  q.originalHumanBody.maxStamina!==q.originalHumanMaxStamina||
  q.noHumanOrAnimalTransportOrPlayerTravel!==true||
  q.noClaimOfWildlifeSpecialistOrResponderConsent!==true||
  q.noTreatmentDispatchOrFreeReturn!==true||
  q.independentOriginalWorldAction!==true)return false;
 return true;
}
// Source chronological projector, not a destination request or player map.
function position(p,minute){
 if(!int(minute)||!structure(p))return {invalid:true};
 const q=p.originalWildPatientAidContinuation?.source;
 if(!q?.departed||minute<q.minute)return null;
 if(minute<q.arrivalMinute)return {inTransit:true,from:q.from,to:q.to,
  sourceHash:p.originalWildPatientAidContinuation.seal};
 return {arrived:true,location:q.to,arrivalMinute:q.arrivalMinute,
  sourceHash:p.originalWildPatientAidContinuation.seal};
}
function verify(s,p){
 if(s?.mechanicsVersion!==2||!structure(p)||!Aid.verify(s,p))return false;
 const q=p.originalWildPatientAidContinuation?.source;
 if(!q)return true;
 if(q.minute>s.world.minutes)return false;
 const original=Aid.arrivalPresence(p,q.minute,q.from);
 // Once second departure is recorded, the first visitor presence is
 // no longer the CURRENT location. Recompute the exact earlier original
 // arrival's signature directly from its sealed first-leg source.
 const first=p.originalWildPatientAidJourneys[0],
  firstQ=first.source,arriveDay=Math.floor(firstQ.arrivalMinute/DAY),
  originalShift={source:Aid.ARRIVAL,actorId:p.actorId,npcId:p.actorId,
   personId:p.id,name:p.name,profession:p.profession,polity:p.polity,
   originHash:p.originHash,location:q.from,arrivedBy:first.seal,
   arrivalMinute:firstQ.arrivalMinute,scheduledAtDay:arriveDay,
   fromDay:arriveDay,throughDay:arriveDay+5,
   noProviderOrEmploymentInferred:true};
 if(q.originalPresence.hash!==hash(originalShift)||!eq(Object.fromEntries(
   Object.entries(q.originalPresence).filter(([k])=>k!=='hash')),originalShift))
  return false;
 const actual=Health.currentNpcWoundCondition(s,p.actorId);
 if(!actual||actual.originalEntrySeal!==q.originalCombatEntrySeal)return false;
 const world=Realm.peek(s);
 if(!People.verify(world,p))return false;
 return true;
}
function eligibility(s,personId){
 if(s?.mechanicsVersion!==2||!id(personId)||
  s.battle||s.world?.planeId&&s.world.planeId!=='mortal')
  return {eligible:false,reason:'invalid-original-private-journey-context'};
 const world=Realm.peek(s),p=world?.emergentPeople?.people?.[personId.slice(9)],
  first=p?.originalWildPatientAidJourneys?.[0],at=s.world.minutes,
  start=first?.source?.arrivalMinute,
  arrived=first?.source?.departed&&at>=start&&
   at<start+Aid.ARRIVAL_ATTENDANCE,
  from=first?.source?.to,to=originalClinicDestination(from),
  shift=arrived&&Aid.arrivalPresence(p,at,from),
  presence=shift&&Presence.resolve(world,personId,from,
   Math.floor(at/DAY),at%DAY),
  human=p&&Health.currentNpcWoundCondition(s,personId),
  body=s.table?.combatants?.['npc_'+p?.id],
  law=to?Travel.legSpec(to):null;
 let reason=null;
 if(!first||!first.source.departed||!Aid.verify(s,p))reason='no-genuine-original-patient-aid-first-leg';
 else if(!arrived||!shift||!presence?.presence||presence.presence.hash!==shift.hash)
  reason='not-physically-at-real-original-first-arrival';
 else if(!to||!law||at%DAY+law.minutes>DAY)
  reason='no-existing-linked-route-to-original-physician';
 else if(!p||p.status!=='active'||!People.verify(world,p)||
  !human||human.workAndOrdinaryPracticeBlocked||body?.status!=='ok'||
  body.wounds?.some(x=>x!==0)||body.stamina<law.stamina)
  reason='original-individual-unfit-or-insufficient-real-stamina';
 else if(p.originalWildPatientAidContinuation)
  reason='original-continuation-already-decided-no-reroll';
 else if(!E.NPCS[PHYSICIAN]||!Presence.resolve(world,PHYSICIAN,to,
  Math.floor((at+law.minutes)/DAY),(at+law.minutes)%DAY)||
  (at+law.minutes)%DAY<8*60||(at+law.minutes)%DAY>=18*60)
  reason='original-named-physician-not-on-future-local-duty';
 return {eligible:!reason,reason,privateToGM:true,
  firstLegFrom:first?.source?.from||null,
  actualFirstLegArrival:arrived?from:null,
  ...(reason?{}:{nextLinkedSite:to,originalMinutes:law.minutes,
   originalHumanStaminaCost:law.stamina}),
  noProfessionalAgreementOrAnimalTransport:true,
  noRemotePlayerInformation:true};
}
function continueJourney(s,{personId,...extra}={}){
 if(Object.keys(extra).length||!id(personId))
  throw Error('Only the actual independent person may consider their own next original aid leg');
 const base=Realm.peek(s),p=base?.emergentPeople?.people?.[personId.slice(9)],
  prior=p?.originalWildPatientAidContinuation;
 if(prior){
  if(!verify(s,p))throw Error('An existing independent second route has invalid original provenance');
  return {privateToGM:true,repeated:true,originalDecision:prior.source.departed,
   noNewTimeStaminaOrPersonalRng:true,noPlayerKnowledge:true};
 }
 const ready=eligibility(s,personId);
 if(!ready.eligible)throw Error('Independent aid continuation blocked: '+ready.reason);
 const trial=structuredClone(s),w=Realm.peek(trial),
  who=w.emergentPeople.people[personId.slice(9)],
  first=who.originalWildPatientAidJourneys[0],
  q1=first.source,minute=trial.world.minutes,from=q1.to,
  to=originalClinicDestination(from),law=Travel.legSpec(to),
  body=trial.table.combatants['npc_'+who.id],
  oldPatient=JSON.stringify(trial.beasts[q1.patientId]),
  oldCombatPatient=JSON.stringify(trial.table.combatants['beast:'+q1.patientId]),
  playerDie=trial.rngState,playerLocation=trial.world.location,
  shift=Aid.arrivalPresence(who,minute,from),
  source={origin:ORIGIN,actorId:personId,personOriginHash:who.originHash,
   patientId:q1.patientId,patientWitnessSeal:q1.patientWitnessSeal,
   originalFirstLegSeal:first.seal,originalFirstLegArrivalMinute:q1.arrivalMinute,
   originalFirstLegDestination:from,from,to,minute,day:Math.floor(minute/DAY),
   physicianId:PHYSICIAN,physicianProfession:E.NPCS[PHYSICIAN].profession,
   law,originalPresence:structuredClone(shift),
   originalCombatEntrySeal:body.npcOrigin.seal,
   originalHumanBody:structuredClone(body),
   staminaBefore:body.stamina,originalHumanMaxStamina:body.maxStamina,
   independentOriginalWorldAction:true,
   noHumanOrAnimalTransportOrPlayerTravel:true,
   noClaimOfWildlifeSpecialistOrResponderConsent:true,
   noTreatmentDispatchOrFreeReturn:true};
 const choice=People.considerWildPatientAidContinuation(w,who,first.seal,shift.hash);
 source.independentChoice=choice.source;source.departed=choice.departed;
 source.staminaAfter=body.stamina-(choice.departed?law.stamina:0);
 source.arrivalMinute=minute+(choice.departed?law.minutes:0);
 const row={source,seal:hash(source)};
 who.originalWildPatientAidContinuation=row;
 if(source.departed)body.stamina=source.staminaAfter;
 who.history.push({day:source.day,type:'independently-chosen-patient-aid-second-linked-leg',
  from,to:source.departed?to:null,sourceSeal:row.seal,
  choseToTravel:source.departed,observed:false,noProviderAgreement:true});
 if(who.history.length>24)who.history.shift();
 if(!structure(who)||!verify(trial,who))throw Error('Independent second original aid leg failed signed replay');
 if(trial.rngState!==playerDie||trial.world.location!==playerLocation||
  JSON.stringify(trial.beasts[q1.patientId])!==oldPatient||
  JSON.stringify(trial.table.combatants['beast:'+q1.patientId])!==oldCombatPatient)
  throw Error('Original independent aid continuation cannot move the player or animal or roll their dice');
 Object.assign(s,trial);
 return {privateToGM:true,personId,
  independentFreshDecision:true,departed:choice.departed,
  ...(choice.departed?{nextRoute:to,travelMinutes:law.minutes,
   independentlyPaidStamina:law.stamina}:{travelMinutes:0,independentlyPaidStamina:0}),
  elapsedPlayerMinutes:0,
  noPlayerRemoteKnowledgeNoDoctorAgreementOrTreatment:true};
}
module.exports=Object.freeze({ORIGIN,PHYSICIAN,originalClinicDestination,
 structure,position,verify,eligibility,continueJourney});
