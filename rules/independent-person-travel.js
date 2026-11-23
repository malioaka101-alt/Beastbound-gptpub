'use strict';
// #189 GM-first physical person travel, shared across EVERY plausible cause:
// going to work, visiting family, carrying news, looking for help or leaving.
// The GM has already portrayed the individual's own choice. This owner
// calculates ONLY real route, original human Combat Stamina, dated position
// and replay; it never rolls willingness or selects a medical destination.
const Crypto=require('node:crypto'),E=require('../engine'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),Unified=require('./unified'),
 Law=require('./travel-shared-original-law');
const ORIGIN='gm-established-independent-person-terrestrial-route-v2',
 WITNESS='gm-witnessed-independent-person-route-intent-v2',
 OFFSCREEN='gm-private-independently-chosen-person-route-v2',
 ARRIVAL='original-general-person-terrestrial-arrival-v2',DAY=1440;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 id=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 whole=(n,min=0)=>Number.isInteger(n)&&n>=min;
function arrivalPresence(person,minute,site){
 if(!whole(minute)||!structure(person))return null;
 const pos=position(person,minute);
 if(!pos?.arrived||pos.location!==site)return null;
 const row=person.originalPersonTerrestrialRoutes.findLast(x=>
  x.seal===pos.sourceSeal),q=row.source,
  day=Math.floor(q.arrivalMinute/DAY);
 if(Math.floor(minute/DAY)>day+5)return null;
 const source={source:ARRIVAL,npcId:person.actorId,
  actorId:person.actorId,personId:person.id,name:person.name,
  profession:person.profession,polity:person.polity,
  originHash:person.originHash,location:site,arrivedBy:row.seal,
  arrivalMinute:q.arrivalMinute,scheduledAtDay:day,
  fromDay:day,throughDay:day+5,
  noNewHomeOrAppointmentOrWorkInferred:true};
 return {...source,hash:hash(source)};
}
// Historical attendance is checked at the *actual* source minute. A later
// witnessed departure cannot retrospectively erase an earlier arrival.
function historicalArrivalPresence(person,shift,site,minute){
 if(!person||!shift||!whole(minute)||!structure(person))return false;
 const routes=person.originalPersonTerrestrialRoutes||[],
  index=routes.findIndex(x=>x.seal===shift.arrivedBy);
 if(index<0)return false;
 const row=routes[index],q=row.source,
  day=Math.floor(q.arrivalMinute/DAY);
 if(q.to!==site||q.arrivalMinute>minute||
  Math.floor(minute/DAY)>day+5||
  routes.slice(index+1).some(x=>x.source.minute<minute))return false;
 const body={source:ARRIVAL,npcId:person.actorId,actorId:person.actorId,
  personId:person.id,name:person.name,profession:person.profession,
  polity:person.polity,originHash:person.originHash,
  location:site,arrivedBy:row.seal,arrivalMinute:q.arrivalMinute,
  scheduledAtDay:day,fromDay:day,throughDay:day+5,
  noNewHomeOrAppointmentOrWorkInferred:true};
 return shift.hash===hash(body)&&eq(shift,{...body,hash:hash(body)});
}
function structure(person){
 if(!person)return false;
 const routes=person.originalPersonTerrestrialRoutes;
 if(routes===undefined)return true;
 if(!Array.isArray(routes)||
  (person.originalWildPatientAidJourneys||[]).some(x=>x.source?.departed)||
  (person.originalSapientTerrestrialJourneys||[]).some(x=>x.source?.departed))return false;
 let previous=person.originHash,location=null,end=-1;
 for(const row of routes){
  const q=row?.source,law=q&&typeof q.to==='string'&&q.to?Law.legSpec(q.to):null;
  if(!q||!law||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.actorId!==person.actorId||q.personOriginHash!==person.originHash||
   q.previousSeal!==previous||!whole(q.minute,end+1)||
   q.day!==Math.floor(q.minute/DAY)||
   !E.LOCATIONS[q.from]?.exits?.includes(q.to)||
   !eq(q.law,law)||q.arrivalMinute!==q.minute+law.minutes||
   q.minute%DAY+law.minutes>DAY||
   location!==null&&q.from!==location||
   !whole(q.staminaBefore,law.stamina)||
   !whole(q.staminaAfter)||
   q.staminaAfter!==q.staminaBefore-law.stamina||
   !whole(q.humanMaxStamina,q.staminaBefore)||
   !/^[a-f0-9]{64}$/.test(q.originalBodySeal||'')||
   !/^[a-f0-9]{64}$/.test(q.witnessHash||'')||
   q.witnessHash!==hash(q.witness)||
   ![WITNESS,OFFSCREEN].includes(q.witness?.details?.origin)||
   q.witness?.details?.actorId!==person.actorId||
   q.witness?.details?.from!==q.from||
   q.witness?.details?.to!==q.to||
   q.witness?.details?.minute!==q.minute||
   q.witness?.details?.independentlyEstablishedChoice!==true||
   q.witness?.details?.notCompelledByPlayerOrEngine!==true||
   (q.witness?.details?.origin===OFFSCREEN&&
    (q.witness?.details?.privateToGM!==true||
     typeof q.witness?.text!=='string'||q.witness.text.trim().length<35))||
   !q.originalPresence||q.originalPresence.hash!==hash(Object.fromEntries(
    Object.entries(q.originalPresence).filter(([k])=>k!=='hash')))||
   q.originalPresence.actorId!==person.actorId||
   q.originalPresence.location!==q.from||
   q.originalPresence.originHash!==person.originHash||
   q.noChoiceRngNoPlayerTravelOrTreatment!==true||
   q.noFutureReturnResourcesOrArrivalKnownToPlayer!==true)return false;
  previous=row.seal;location=q.to;end=q.arrivalMinute;
 }
 return true;
}
function position(person,minute){
 if(!whole(minute)||!structure(person))return {invalid:true};
 let mostRecent=null;
 for(const row of person.originalPersonTerrestrialRoutes||[]){
  const q=row.source;
  if(q.minute>minute)break;
  if(minute<q.arrivalMinute)
   return {inTransit:true,from:q.from,to:q.to,
    sourceSeal:row.seal,arrivalMinute:q.arrivalMinute};
  mostRecent=row;
 }
 return mostRecent?{arrived:true,location:mostRecent.source.to,
  arrivalMinute:mostRecent.source.arrivalMinute,sourceSeal:mostRecent.seal}:null;
}
function awayFromHome(person,minute){
 const first=person?.originalPersonTerrestrialRoutes?.[0]?.source;
 if(!first)return false;
 const pos=position(person,minute);
 if(pos?.invalid||pos?.inTransit)return true;
 if(!pos?.arrived)return false;
 // A return home permits work only after the actual arrival day.
 return pos.location!==first.from||
  Math.floor(minute/DAY)<=Math.floor(pos.arrivalMinute/DAY);
}
function verify(s,actorId){
 if(s?.mechanicsVersion!==2||!id(actorId))return false;
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)];
 if(!p||!structure(p))return false;
 for(const row of p.originalPersonTerrestrialRoutes||[]){
  const q=row.source;
  if(s.world.minutes<q.minute||
   q.originalBodySeal!==s.table.combatants['npc_'+p.id]?.npcOrigin?.seal||
   !Presence.historicalEmergentShift(p,q.originalPresence,q.from,q.minute))
   return false;
 }
 return true;
}
function eligibility(s,{actorId,to}={}){
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[
   id(actorId)?actorId.slice(9):''],
  minute=s?.world?.minutes??-1,day=Math.floor(minute/DAY),
  pos=p&&position(p,minute),
  from=pos?.arrived?pos.location:p?.shift?.location,
  current=p&&from&&Presence.resolve(w,actorId,from,day,minute%DAY),
  body=p&&s.table?.combatants?.['npc_'+p.id],
  condition=p&&Unified.currentNpcWoundCondition(s,actorId),
  spec=to&&E.LOCATIONS[to]?Law.legSpec(to):null;
 let reason=null;
 if(s?.mechanicsVersion!==2||!id(actorId))
  reason='real-original-person-required';
 else if(!E.LOCATIONS[from]?.exits?.includes(to)||!spec||
  !whole(minute)||minute%DAY+spec.minutes>DAY)
  reason='original-linked-route-and-time-required';
 else if(!p||p.status!=='active'||!People.verify(w,p)||
  !structure(p)||!current?.presence||current.location!==from)
  reason='original-person-physically-present-required';
 else if((p.originalWildPatientAidJourneys||[]).some(x=>x.source?.departed)||
  (p.originalSapientTerrestrialJourneys||[]).some(x=>x.source?.departed))
  reason='person-existing-route-has-different-original-owner';
 else if(pos?.invalid||pos?.inTransit)
  reason='existing-original-journey-not-yet-arrived';
 else if(!body||!body.npcOrigin?.seal||
  condition?.workAndOrdinaryPracticeBlocked||body.status!=='ok'||
  body.wounds?.some(x=>x!==0)||body.stamina<spec.stamina)
  reason='original-human-combat-body-unfit-or-insufficient-stamina';
 else if(s.battle||s.world?.planeId&&s.world.planeId!=='mortal')
  reason='immediate-danger-or-foreign-realm-scene-unavailable';
 return {privateToGM:true,eligible:!reason,reason,
  ...(reason?{ }:{originalPresentSite:from,
   originalRouteMinutes:spec.minutes,originalHumanStaminaCost:spec.stamina}),
  noForcedPersonDecisionOrDestinationNoFreeTravel:true};
}
function depart(s,{actorId,to,witnessIndex,gmOffscreenWitness,...extra}={}){
 if(Object.keys(extra).length||!id(actorId)||typeof to!=='string'||
  (witnessIndex!==undefined&&(!whole(witnessIndex)||witnessIndex>=s.log.length))||
  (witnessIndex===undefined)===(gmOffscreenWitness===undefined))
  throw Error('Exactly one GM-witnessed local or independently established private person-route intent is required');
 const gate=eligibility(s,{actorId,to});
 if(!gate.eligible)throw Error('Actual independent route unavailable: '+gate.reason);
 const now=s.world.minutes,from=gate.originalPresentSite,
  local=witnessIndex!==undefined,
  witness=local?s.log[witnessIndex]:{
   type:'private-gm-world-intent',text:gmOffscreenWitness?.description,
   details:{origin:OFFSCREEN,actorId,from,to,minute:now,
    independentlyEstablishedChoice:gmOffscreenWitness?.independentlyEstablishedChoice,
    notCompelledByPlayerOrEngine:gmOffscreenWitness?.notCompelledByPlayerOrEngine,
    privateToGM:true}},
  details=witness?.details;
 if(!witness||details?.origin!==(local?WITNESS:OFFSCREEN)||
  local&&(witness.type!=='story'||witness.day!==E.day(s)||
   witness.time!==E.clock(s)||from!==s.world.location)||
  !local&&(witness.type!=='private-gm-world-intent'||
   typeof witness.text!=='string'||witness.text.trim().length<35||
   witness.text.length>700)||
  details.actorId!==actorId||details.from!==from||details.to!==to||
  details.minute!==now||details.independentlyEstablishedChoice!==true||
  details.notCompelledByPlayerOrEngine!==true)
  throw Error('Only independently chosen, source-attested person movement can enter the mechanical travel ledger');
 const trial=structuredClone(s),w=Realm.peek(trial),
  p=w.emergentPeople.people[actorId.slice(9)],
  body=trial.table.combatants['npc_'+p.id],
  shift=Presence.resolve(w,actorId,from,Math.floor(now/DAY),now%DAY).presence,
  prev=p.originalPersonTerrestrialRoutes?.at(-1),
  law=Law.legSpec(to),rng=trial.rngState,
  personRng=p.rngState,playerPosition=trial.world.location,
  source={origin:ORIGIN,actorId,personOriginHash:p.originHash,
   previousSeal:prev?.seal||p.originHash,from,to,
   minute:now,day:Math.floor(now/DAY),
   law,arrivalMinute:now+law.minutes,
   staminaBefore:body.stamina,staminaAfter:body.stamina-law.stamina,
   humanMaxStamina:body.maxStamina,
   originalBodySeal:body.npcOrigin.seal,
   originalPresence:structuredClone(shift),
   witness:structuredClone(witness),witnessHash:hash(witness),
   noChoiceRngNoPlayerTravelOrTreatment:true,
   noFutureReturnResourcesOrArrivalKnownToPlayer:true};
 const row={source,seal:hash(source)};
 p.originalPersonTerrestrialRoutes||=[];
 p.originalPersonTerrestrialRoutes.push(row);
 body.stamina=source.staminaAfter;
 p.history.push({day:source.day,type:'independently-gm-established-terrestrial-departure',
  from,to,sourceSeal:row.seal,observed:local,
  noMedicalAgreementOrArrivalInferred:true});
 if(p.history.length>24)p.history.shift();
 const q0=p.originalPersonTerrestrialRoutes.at(-1)?.source;
 const diagnostic=q0&&{
  archivedArray:Array.isArray(p.originalPersonTerrestrialRoutes),
  noPriorAid:!(p.originalWildPatientAidJourneys||[]).some(x=>x.source?.departed),
  noPriorVisitor:!(p.originalSapientTerrestrialJourneys||[]).some(x=>x.source?.departed),
  origin:q0.origin===ORIGIN,
  actor:q0.actorId===p.actorId,originHash:q0.personOriginHash===p.originHash,
  timeWhole:whole(q0.minute,0),day:q0.day===Math.floor(q0.minute/DAY),
  timeFits:q0.minute%DAY+q0.law.minutes<=DAY,
  staminaWhole:whole(q0.staminaBefore,q0.law.stamina),
  staminaAfterWhole:whole(q0.staminaAfter),
  maxStaminaWhole:whole(q0.humanMaxStamina,q0.staminaBefore),
  seal:q0&&p.originalPersonTerrestrialRoutes.at(-1).seal===hash(q0),
  prev:q0.previousSeal===(prev?.seal||p.originHash),
  route:!!E.LOCATIONS[q0.from]?.exits?.includes(q0.to),
  law:eq(q0.law,Law.legSpec(q0.to)),
  correctDuration:q0.arrivalMinute===q0.minute+q0.law.minutes,
  stamina:q0.staminaAfter===q0.staminaBefore-q0.law.stamina,
  bodySeal:/^[a-f0-9]{64}$/.test(q0.originalBodySeal||''),
  witnessHash:q0.witnessHash===hash(q0.witness),
  witnessOrigin:[WITNESS,OFFSCREEN].includes(q0.witness?.details?.origin),
  witnessPerson:q0.witness?.details?.actorId===p.actorId,
  witnessFrom:q0.witness?.details?.from===q0.from,
  witnessTo:q0.witness?.details?.to===q0.to,
  witnessMinute:q0.witness?.details?.minute===q0.minute,
  witnessChoice:q0.witness?.details?.independentlyEstablishedChoice===true,
  witnessNotForced:q0.witness?.details?.notCompelledByPlayerOrEngine===true,
  shiftHash:q0.originalPresence?.hash===hash(Object.fromEntries(Object.entries(q0.originalPresence||{}).filter(([k])=>k!=='hash'))),
  shiftPerson:q0.originalPresence?.actorId===p.actorId,
  shiftFrom:q0.originalPresence?.location===q0.from,
  shiftOrigin:q0.originalPresence?.originHash===p.originHash,
  noChoice:q0.noChoiceRngNoPlayerTravelOrTreatment===true,
  noFuture:q0.noFutureReturnResourcesOrArrivalKnownToPlayer===true
 };
 const checked={routeHistory:structure(p),historicalPhysicalWitness:verify(trial,actorId),
  originalLivingPerson:People.verify(w,p),
  noWorldClockChange:trial.world.minutes===now,
  noPlayerMovement:trial.world.location===playerPosition,
  noPlayerRngDraw:trial.rngState===rng,noPersonChoiceRngDraw:p.rngState===personRng};
 if(Object.values(checked).some(v=>v!==true))
  throw Error('Generic independent travel violated original person provenance or resource conservation: '+JSON.stringify(checked)+' / '+JSON.stringify(diagnostic));
 Object.assign(s,trial);
 return {privateToGM:true,departed:true,actorId,from,to,
  originalRouteMinutes:law.minutes,originalNpcStaminaPaid:law.stamina,
  noPlayerWorldTimeOrPlayerTravelCharged:true,
  noIndependentDecisionRolledOrForced:true,
  noAutomaticFutureArrivalOrReturnKnowledge:true};
}

module.exports=Object.freeze({ORIGIN,WITNESS,OFFSCREEN,ARRIVAL,structure,position,
 arrivalPresence,historicalArrivalPresence,awayFromHome,verify,eligibility,depart});
