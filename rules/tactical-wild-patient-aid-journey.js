'use strict';
// P4: first original linked terrestrial leg by a genuinely willing *person*
// after a patient report. This is neither dispatch nor medical treatment.
// NPC departure is instantaneous in the player's real current minute; arrival
// requires ACTUAL world time to pass independently of the player's travel.
const Crypto=require('node:crypto'),E=require('../engine'),
 Core=require('./core'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Support=require('./tactical-wild-patient-support'),
 Travel=require('./travel-shared-original-law'),
 Health=require('./unified'),Wild=require('../world/wild-lives'),
 Condition=require('./tactical-wildlife-condition');
const ORIGIN='original-independent-wild-patient-aid-terrestrial-leg-v2',
 WITNESS='gm-witnessed-voluntary-wild-patient-aid-departure-v2',
 ARRIVAL='original-patient-aid-local-arrival-presence-v2',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 id=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 integer=(n,min=0)=>Number.isInteger(n)&&n>=min,
 DAY=1440,ARRIVAL_ATTENDANCE=120;
function destinations(from){
 const site=E.LOCATIONS[from];
 if(!site||!Array.isArray(site.exits))return [];
 return site.exits.filter(to=>{
  const loc=E.LOCATIONS[to],f=loc?.facilities||[];
  return f.includes('clinic')||f.includes('infirmary');
 }).sort((a,b)=>Travel.legSpec(a).minutes-Travel.legSpec(b).minutes||
  a.localeCompare(b));
}
function witnessed(q){
 const e=q.witness,d=e?.details;
 return e?.type==='story'&&
  typeof e.text==='string'&&e.text.trim().length>=30&&e.text.length<=900&&
  e.day===1+Math.floor(q.minute/DAY)&&
  e.time===E.clock({world:{minutes:q.minute}})&&
  q.witnessHash===hash(e)&&
  d&&Object.keys(d).sort().join('|')===
   'actualLocallyWitnessedDepartureOpportunity|beastId|noForcedJourneyOrRescue|originalSupportSeal|origin|patientWitnessSeal|personId|site|worldMinute'&&
  d.origin===WITNESS&&d.personId===q.actorId&&
  d.beastId===q.patientId&&d.site===q.from&&
  d.originalSupportSeal===q.originalSupport.seal&&
  d.patientWitnessSeal===q.patientWitnessSeal&&
  d.worldMinute===q.minute&&
  d.actualLocallyWitnessedDepartureOpportunity===true&&
  d.noForcedJourneyOrRescue===true;
}
function structure(p){
 const rows=p?.originalWildPatientAidJourneys;
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>1)return false;
 for(const row of rows){
  const q=row?.source,o=q?.originalSupport?.source,
   report=q?.originalReport?.source,choice=q?.independentChoice;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.actorId!==p.actorId||q.personOriginHash!==p.originHash||
   q.playerAtOriginalSite!==true||
   !integer(q.minute)||q.day!==Math.floor(q.minute/DAY)||
   q.from!==o?.site||q.patientId!==o?.beastId||
   q.patientWitnessSeal!==o?.patientWitnessSeal||
   q.originalSupport.seal!==hash(o)||
   q.originalReport.seal!==hash(report)||
   o.originalReportSeal!==q.originalReport.seal||
   report.patientWitnessSeal!==q.patientWitnessSeal||
   o.personId!==p.actorId||report.personId!==p.actorId||
   o.independentChoice?.willingToSeekAssistance!==true||
   !People.verifyWildPatientSupportChoice(o.independentChoice)||
   !People.verifyWildPatientReportChoice(report.independentResponse)||
   !E.LOCATIONS[q.from]?.exits?.includes(q.to)||
   !destinations(q.from).includes(q.to)||
   q.to!==destinations(q.from)[0]||
   !eq(q.law,Travel.legSpec(q.to))||
   q.minute%DAY+q.law.minutes>DAY||
   !integer(q.staminaBefore,q.law.stamina)||
   !integer(q.originalHumanMaxStamina,q.staminaBefore)||
   q.staminaAfter!==q.staminaBefore-(q.departed?q.law.stamina:0)||
   q.arrivalMinute!==q.minute+(q.departed?q.law.minutes:0)||
   q.independentChoice?.personOriginHash!==p.originHash||
   q.independentChoice?.supportSeal!==q.originalSupport.seal||
   q.independentChoice?.witnessHash!==q.witnessHash||
   q.independentChoice?.personality!==People.patientResponseStyle(p)||
   !People.verifyWildPatientAidDepartureChoice(choice)||
   q.departed!==choice.departed||
   q.originalShift?.originHash!==p.originHash||
   q.originalShift?.location!==q.from||
   q.originalShift.hash!==hash(Object.fromEntries(
    Object.entries(q.originalShift).filter(([k])=>k!=='hash')))||
   q.originalCombatEntrySeal!==q.originalNpcBody?.npcOrigin?.seal||
   q.originalNpcBody.npcOrigin?.actorId!==p.actorId||
   q.originalNpcBody.npcOrigin?.individualOriginHash!==p.originHash||
   q.originalNpcBody.status!=='ok'||
   q.originalNpcBody.wounds?.some(x=>x!==0)||
   q.originalNpcBody.stamina!==q.staminaBefore||
   q.originalNpcBody.maxStamina!==q.originalHumanMaxStamina||
   !witnessed(q)||
   q.noPlayerTravelOrAnimalMovement!==true||
   q.noMedicalAssignmentOrPatientTreatment!==true||
   q.noFreeNightRestOrReturnTrip!==true)
   return false;
 }
 return true;
}
function position(p,minute){
 if(!integer(minute)||!structure(p))return {invalid:true};
 const q=p.originalWildPatientAidJourneys?.[0]?.source;
 if(!q?.departed||minute<q.minute)return null;
 if(minute<q.arrivalMinute)
  return {inTransit:true,from:q.from,to:q.to,sourceHash:p.originalWildPatientAidJourneys[0].seal};
 return {arrived:true,location:q.to,arrivalMinute:q.arrivalMinute,
  sourceHash:p.originalWildPatientAidJourneys[0].seal};
}
function arrivalPresence(p,minute,site){
 const pos=position(p,minute);
 if(!pos?.arrived||pos.location!==site||
  minute-pos.arrivalMinute>=ARRIVAL_ATTENDANCE)return null;
 const day=Math.floor(minute/DAY),arrivalDay=Math.floor(pos.arrivalMinute/DAY),
  body={source:ARRIVAL,actorId:p.actorId,npcId:p.actorId,
   personId:p.id,name:p.name,profession:p.profession,polity:p.polity,
   originHash:p.originHash,location:site,arrivedBy:pos.sourceHash,
   arrivalMinute:pos.arrivalMinute,scheduledAtDay:arrivalDay,
   fromDay:arrivalDay,throughDay:arrivalDay+5,
   noProviderOrEmploymentInferred:true};
 return {...body,hash:hash(body)};
}
function awayFromHome(p,minute){
 const q=p.originalWildPatientAidJourneys?.[0]?.source;
 return !!(q?.departed&&integer(minute)&&minute>=q.minute&&structure(p));
}
function verify(s,p){
 if(s?.mechanicsVersion!==2||!structure(p))return false;
 const q=p.originalWildPatientAidJourneys?.[0]?.source;
 if(!q)return true;
 const b=s.beasts?.[q.patientId],life=b?.individualLife,
  sighting=life?.returnEncounters?.find(x=>
   x.patientOnly===true&&x.encounterHash===q.patientWitnessSeal),
  w=Realm.peek(s),current=Health.currentNpcWoundCondition(s,p.actorId);
 if(!People.verify(w,p)||!b||!sighting||!current||
  q.minute>s.world.minutes||
  q.originalCombatEntrySeal!==current.originalEntrySeal||
  sighting.originalEncounterEvent&&
   hash(sighting.originalEncounterEvent)!==q.patientWitnessSeal||
  sighting.location!==q.from||
  sighting.originalSourceHash!==life.sourceHash)return false;
 const view={...s,world:{...s.world,location:q.from},
  encounter:{patientOnly:true,beastId:q.patientId,
   patientWitnessSeal:q.patientWitnessSeal,
   patientReports:{[p.actorId]:q.originalReport},
   patientSupportRequests:{[p.actorId]:q.originalSupport}}};
 if(!Support.verifyArchived(view,q.originalSupport,p.actorId,q.patientWitnessSeal))
  return false;
 return true;
}
// Read for GM/adjudicator: no private predicted arrival is player knowledge.
function status(s,{personId,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||
  personId!==undefined&&!id(personId))
  throw Error('Candidate aid journey status accepts only a genuinely known listener ID');
 const w=Realm.peek(s),people=Object.values(w?.emergentPeople?.people||{})
  .filter(p=>p.originalWildPatientAidJourneys?.length&&
   (!personId||p.actorId===personId));
 const rows=people.map(p=>{
  if(!verify(s,p))throw Error('Wild patient aid journey original source failed replay');
  const q=p.originalWildPatientAidJourneys[0].source,
   here=arrivalPresence(p,s.world.minutes,s.world.location);
  return {personId:p.actorId,heardDeparture:true,
   independentlyDeparted:q.departed,
   observedOriginalDestination:q.departed?q.to:null,
   currentlyPersonallyObservedAtDestination:!!here,
   noRemoteArrivalFeed:true,noMedicalCareOrDispatchGuaranteed:true};
 });
 return {knownPersonallyWitnessedAidJourneys:rows,
  readOnlyNoTimeDecisionOrPlayerTravel:true};
}
function depart(s,{personId,witnessIndex,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||!id(personId)||
  !integer(witnessIndex)||witnessIndex>=s.log.length||
  !s.encounter?.patientOnly||s.battle||
  s.table?.realm?.riftWalk?.active||
  s.world.planeId&&s.world.planeId!=='mortal')
  throw Error('Only the genuinely witnessed local voluntary patient assistance can open a real linked route');
 const base=Realm.peek(s),prior=base?.emergentPeople?.people?.[personId.slice(9)],
  existing=prior?.originalWildPatientAidJourneys?.[0];
 if(existing){
  if(!verify(s,prior))throw Error('Original individual aid departure cannot be rerolled');
  return {repeated:true,departed:existing.source.departed,
   destination:existing.source.departed?existing.source.to:null,
   elapsedPlayerMinutes:0,additionalDecision:false};
 }
 const support=s.encounter.patientSupportRequests?.[personId],
  report=s.encounter.patientReports?.[personId],
  patientId=s.encounter.beastId,b=s.beasts?.[patientId],
  injury=b?Condition.read(s,b):null,
  minute=s.world.minutes,from=s.world.location,to=destinations(from)[0],
  law=to?Travel.legSpec(to):null,
  presence=prior&&Presence.resolve(base,personId,from,
   Math.floor(minute/DAY),minute%DAY),
  physical=prior&&Health.currentNpcWoundCondition(s,personId),
  body=s.table?.combatants?.['npc_'+prior?.id],
  witness=s.log[witnessIndex];
 if(!prior||!People.verify(base,prior)||prior.status!=='active'||
  !support||!report||
  !Support.verifyArchived(s,support,personId,s.encounter.patientWitnessSeal)||
  support.source.independentChoice.willingToSeekAssistance!==true||
  !b||!Wild.currentVerifiedWild(s,patientId)||
  !injury?.immobile||injury.terminal||
  !['incapacitated','knocked_out'].includes(injury.canonicalCondition)||
  !to||!law||minute%DAY+law.minutes>DAY||
  !presence?.presence||presence.presence.originHash!==prior.originHash||
  !physical||physical.workAndOrdinaryPracticeBlocked||
  body?.status!=='ok'||body?.wounds?.some(x=>x!==0)||
  body.stamina<law.stamina||
  (prior.originalSapientTerrestrialJourneys||[]).some(x=>x.source.departed)||
  !Number.isInteger(witnessIndex)||witness?.type!=='story'||
  witness?.day!==E.day(s)||witness?.time!==E.clock(s)||
  witness?.details?.origin!==WITNESS||
  witness.details.personId!==personId||
  witness.details.beastId!==patientId||
  witness.details.site!==from||
  witness.details.patientWitnessSeal!==s.encounter.patientWitnessSeal||
  witness.details.originalSupportSeal!==support.seal||
  witness.details.worldMinute!==minute||
  witness.details.actualLocallyWitnessedDepartureOpportunity!==true||
  witness.details.noForcedJourneyOrRescue!==true)
  throw Error('A fit, still-independent, physically present willing listener and an actual source-supported first aid-seeking leg are required');
 const trial=structuredClone(s),w=Realm.peek(trial),
  p=w.emergentPeople.people[personId.slice(9)],
  c=trial.table.combatants['npc_'+p.id],
  q={origin:ORIGIN,actorId:personId,personOriginHash:p.originHash,
   patientId,patientWitnessSeal:trial.encounter.patientWitnessSeal,
   from,to,minute,day:Math.floor(minute/DAY),law,
   originalSupport:structuredClone(trial.encounter.patientSupportRequests[personId]),
   originalReport:structuredClone(trial.encounter.patientReports[personId]),
   originalShift:structuredClone(presence.presence),
   originalNpcBody:structuredClone(c),
   originalCombatEntrySeal:c.npcOrigin.seal,
   staminaBefore:c.stamina,originalHumanMaxStamina:c.maxStamina,
   playerAtOriginalSite:true,witness:structuredClone(witness),
   witnessHash:hash(witness),noPlayerTravelOrAnimalMovement:true,
   noMedicalAssignmentOrPatientTreatment:true,
   noFreeNightRestOrReturnTrip:true};
 const answer=People.considerWildPatientAidDeparture(w,p,q.originalSupport.seal,q.witnessHash);
 q.independentChoice=answer.source;q.departed=answer.departed;
 q.arrivalMinute=minute+(answer.departed?law.minutes:0);
 q.staminaAfter=c.stamina-(answer.departed?law.stamina:0);
 const row={source:q,seal:hash(q)};
 p.originalWildPatientAidJourneys=[row];
 if(answer.departed)c.stamina=q.staminaAfter;
 p.history.push({day:q.day,location:from,
  type:'personally-chosen-wildlife-aid-first-linked-leg',
  originalSupportSeal:q.originalSupport.seal,sourceSeal:row.seal,
  independentlyDeparted:q.departed,actualFirstLegDestination:q.departed?to:null,
  noDispatchedResponderOrTreatment:true,observed:true});
 if(p.history.length>24)p.history.shift();
 Core.event(trial,'social',q.departed?
  'The person sets out on the established route to seek help, with no response or successful arrival yet known.':
  'The person does not leave on this occasion; the earlier offer did not compel a journey.',{
   origin:ORIGIN,actorId:personId,patientId,sourceSeal:row.seal,
   departed:q.departed,noAssumedArrivalOrRescuer:true,
   noPatientMovement:true});
 if(!structure(p))throw Error('Independent aid journey source structure invalid: '+
  JSON.stringify({witness:witnessed(q),decided:People.verifyWildPatientAidDepartureChoice(q.independentChoice),
   oldSupport:People.verifyWildPatientSupportChoice(q.originalSupport?.source?.independentChoice),
   oldReport:People.verifyWildPatientReportChoice(q.originalReport?.source?.independentResponse),
   destination:q.to,site:q.from,allowed:destinations(q.from),
   staminaBefore:q.staminaBefore,staminaMax:q.originalHumanMaxStamina,
   staleShift:q.originalShift?.hash!==hash(Object.fromEntries(
    Object.entries(q.originalShift||{}).filter(([k])=>k!=='hash'))),
   oldBodySeal:q.originalCombatEntrySeal===q.originalNpcBody?.npcOrigin?.seal,
   actor:q.actorId===p.actorId,
   support:q.originalSupport?.seal===hash(q.originalSupport?.source),
   report:q.originalReport?.seal===hash(q.originalReport?.source),
   agentWilling:q.originalSupport?.source?.independentChoice?.willingToSeekAssistance,
   sealedRow:row.seal===hash(q),choice:q.departed===q.independentChoice?.departed,
   sourceTime:q.minute,playerMinute:trial.world.minutes}));
 if(!verify(trial,p))throw Error('Original aid journey failed historical person or patient evidence');
 if(trial.world.minutes!==minute||
  trial.rngState!==s.rngState||
  JSON.stringify(trial.beasts[patientId])!==JSON.stringify(s.beasts[patientId])||
  JSON.stringify(trial.table.combatants['beast:'+patientId])!==
   JSON.stringify(s.table.combatants['beast:'+patientId]))
  throw Error('Independent aid departure must never roll, move or treat the player or patient');
 Object.assign(s,trial);
 return {attempted:true,departed:q.departed,
  ...(q.departed?{routeFirstLegDestination:to,
   routeMinutes:law.minutes,staminaPaidByIndividual:law.stamina}:{routeMinutes:0,staminaPaidByIndividual:0}),
  playerMinutesElapsed:0,arrivalNotYetObserved:true,
  noImpliedResponderOrMedicalTreatment:true,noPlayerRollOrTravel:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,ARRIVAL,destinations,structure,
 position,arrivalPresence,awayFromHome,verify,status,depart});
