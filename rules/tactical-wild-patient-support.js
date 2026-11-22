'use strict';
// P4: a second, specific, voluntary response by a person who genuinely
// heard a witnessed report about the same original immobile wildlife patient.
// Willingness to seek help is NOT treatment, dispatched help or travel.
const Crypto=require('node:crypto'),Engine=require('../engine'),
 Core=require('./core'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Reports=require('./tactical-wild-patient-report'),
 Wild=require('../world/wild-lives'),
 Condition=require('./tactical-wildlife-condition');
const ORIGIN='original-independent-listener-patient-support-request-v2',
 WITNESS='gm-witnessed-direct-patient-help-request-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const MINUTES=2;
const name=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x);
function validateReport(s,personId){
 const row=s.encounter?.patientReports?.[personId];
 if(!row||!Reports.verifyArchived(s,row,personId,s.encounter.patientWitnessSeal))
  throw Error('This person has no genuine previously heard report about this patient');
 return row;
}
function verifyArchived(s,row,personId,patientSeal){
 const q=row?.source,d=q?.witness?.details,w=Realm.peek(s),
  p=w?.emergentPeople?.people?.[personId?.slice(9)],
  old=s.encounter?.patientReports?.[personId];
 if(s?.mechanicsVersion!==2||!name(personId)||
  !s.encounter?.patientOnly||!row||row.seal!==hash(q)||
  !old||!Reports.verifyArchived(s,old,personId,patientSeal)||
  q.origin!==ORIGIN||q.personId!==personId||
  q.beastId!==s.encounter.beastId||q.site!==s.world.location||
  q.patientWitnessSeal!==patientSeal||q.originalReportSeal!==old.seal||
  !Number.isInteger(q.worldMinute)||q.worldMinute<old.source.worldMinute||
  q.worldMinute>s.world.minutes||!p||!People.verify(w,p)||
  p.actorId!==personId||
  !Presence.historicalEmergentShift(p,q.originalPresence,q.site,q.worldMinute)||
  q.witnessHash!==hash(q.witness)||q.witness?.type!=='story'||
  d?.origin!==WITNESS||d.personId!==personId||
  d.beastId!==q.beastId||d.site!==q.site||
  d.patientWitnessSeal!==patientSeal||
  d.originalReportSeal!==old.seal||
  d.worldMinute!==q.worldMinute||
  d.directRequestAudiblyHeard!==true||
  d.actualPracticalHelpAsked!==true||
  d.noAssumedProviderOrPatientMovement!==true||
  q.requestHash!==hash({personId,beastId:q.beastId,
   site:q.site,patientWitnessSeal:patientSeal,
   originalReportSeal:old.seal,witnessHash:q.witnessHash,
   presenceHash:q.originalPresence.hash})||
  q.independentChoice?.personOriginHash!==p.originHash||
  q.independentChoice.personality!==People.patientResponseStyle(p)||
  q.independentChoice.requestHash!==q.requestHash||
  q.independentChoice.originalReportSeal!==old.seal||
  q.independentChoice.priorAcknowledgment!==old.source.independentResponse.acknowledged||
  !People.verifyWildPatientSupportChoice(q.independentChoice)||
  q.noNewPatientTreatmentOrTransport!==true||
  q.noGuaranteedDispatchOrProfession!==true||q.noPlayerCheck!==true)
  return false;
 return true;
}
function status(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Support history is read-only and cannot select a helper, answer or medical outcome');
 if(s?.mechanicsVersion!==2||!s.encounter?.patientOnly)
  return {activePatientEncounter:false,requests:[]};
 const rows=s.encounter.patientSupportRequests||{};
 if(!rows||typeof rows!=='object'||Array.isArray(rows))
  throw Error('Invalid original patient support response registry');
 const requests=[];
 for(const [personId,row] of Object.entries(rows)){
  if(!verifyArchived(s,row,personId,s.encounter.patientWitnessSeal))
   throw Error('Patient help response has lost original heard-report or person source');
  requests.push({personId,requestHeard:true,
   willingToSeekAssistance:row.source.independentChoice.willingToSeekAssistance,
   noTravelDispatchMedicalCapacityOrTreatmentGuaranteed:true});
 }
 return {activePatientEncounter:true,
  requests:requests.sort((a,b)=>a.personId.localeCompare(b.personId)),
  readOnlyNoSecondChoiceOrTime:true};
}
function request(s,{personId,witnessIndex,...extras}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extras).length||!name(personId)||
  !Number.isInteger(witnessIndex)||witnessIndex<0||
  witnessIndex>=s.log.length||!s.encounter?.patientOnly||s.battle||
  (s.table?.combatants?.player?.status&&
   s.table.combatants.player.status!=='ok'))
  throw Error('An able player and a real locally heard patient report are required');
 const original=validateReport(s,personId);
 // A repeated request reads its sealed answer, not a new conversation at
 // the original witness minute. No extra RNG, clock or consent is granted.
 const previous=s.encounter.patientSupportRequests?.[personId];
 if(previous!==undefined){
  if(!verifyArchived(s,previous,personId,s.encounter.patientWitnessSeal))
   throw Error('A prior independent help response must not be rerolled');
  return {repeated:true,requested:false,personId,
   willingToSeekAssistance:previous.source.independentChoice.willingToSeekAssistance,
   elapsedMinutes:0,noSecondDecision:true};
 }
 const beastId=s.encounter.beastId,b=s.beasts?.[beastId],
  c=s.table?.combatants?.['beast:'+beastId],
  injury=b?Condition.read(s,b):null;
 if(!b||!c||!Wild.currentVerifiedWild(s,beastId)||
  !injury?.immobile||injury.terminal||
  !['incapacitated','knocked_out'].includes(injury.canonicalCondition))
  throw Error('Only the existing personally witnessed, living immobile wild patient can be discussed');
 const ev=s.log[witnessIndex],d=ev?.details;
 if(ev?.type!=='story'||ev.day!==Engine.day(s)||ev.time!==Engine.clock(s)||
  typeof ev.text!=='string'||ev.text.trim().length<25||ev.text.length>900||
  !d||Object.keys(d).sort().join('|')!==
  'actualPracticalHelpAsked|beastId|directRequestAudiblyHeard|noAssumedProviderOrPatientMovement|origin|originalReportSeal|patientWitnessSeal|personId|site|worldMinute'||
  d.origin!==WITNESS||d.personId!==personId||
  d.beastId!==beastId||d.site!==s.world.location||
  d.patientWitnessSeal!==s.encounter.patientWitnessSeal||
  d.originalReportSeal!==original.seal||
  d.worldMinute!==s.world.minutes||
  d.directRequestAudiblyHeard!==true||
  d.actualPracticalHelpAsked!==true||
  d.noAssumedProviderOrPatientMovement!==true)
  throw Error('A witnessed, intelligible personal request for practical aid is required');
 const world=Realm.peek(s),p=world?.emergentPeople?.people?.[personId.slice(9)],
  day=Math.floor(s.world.minutes/1440),minute=s.world.minutes%1440,
  present=Presence.resolve(world,personId,s.world.location,day,minute);
 if(!p||!People.verify(world,p)||p.actorId!==personId||
  p.status!=='active'||!present?.presence||
  present.presence.originHash!==p.originHash)
  throw Error('The listener must still be a truly present independent living person');
 const before=s.world.minutes,playerRng=s.rngState,
  patientBefore=hash({wounds:c.wounds,status:c.status,stamina:c.stamina,
   dyingRounds:c.dyingRounds}),
  requestHash=hash({personId,beastId,site:s.world.location,
   patientWitnessSeal:s.encounter.patientWitnessSeal,
   originalReportSeal:original.seal,witnessHash:hash(ev),
   presenceHash:present.presence.hash}),
  choice=People.considerWildPatientSupport(world,p,requestHash,
   original.seal,original.source.independentResponse.acknowledged);
 const source={origin:ORIGIN,personId,beastId,site:s.world.location,
  worldMinute:before,patientWitnessSeal:s.encounter.patientWitnessSeal,
  originalReportSeal:original.seal,witness:structuredClone(ev),
  witnessHash:hash(ev),originalPresence:structuredClone(present.presence),
  requestHash,independentChoice:choice.source,
  noNewPatientTreatmentOrTransport:true,noGuaranteedDispatchOrProfession:true,
  noPlayerCheck:true},row={source,seal:hash(source)};
 if(!verifyArchived(s,row,personId,s.encounter.patientWitnessSeal))
  throw Error('Voluntary practical-help answer failed original person replay');
 (s.encounter.patientSupportRequests||={})[personId]=row;
 p.history.push({day,location:s.world.location,
  type:'personally-asked-about-injured-wildlife-assistance',
  originalReportSeal:original.seal,receiptSeal:row.seal,
  response:choice.willingToSeekAssistance?'willing-to-look-for-help':'declined-to-seek-help',
  noActualDispatchTravelOrTreatment:true});
 if(p.history.length>24)p.history.shift();
 Core.event(s,'social',choice.willingToSeekAssistance?
  'The listener volunteers to look for appropriate assistance, without claiming to have found or dispatched anyone.':
  'The listener does not volunteer to look for assistance.',{
   origin:ORIGIN,personId,beastId,sourceSeal:row.seal,
   willingToSeekAssistance:choice.willingToSeekAssistance,
   noCompelledTravelRescueOrMedicalCare:true});
 Engine.advance(s,MINUTES);
 require('./world').finalizeTime(s,before);
 if(Math.floor(before/1440)===Math.floor(s.world.minutes/1440)&&
  s.rngState!==playerRng)
  throw Error('An independent response cannot roll the player combat die');
 if(patientBefore!==hash({wounds:c.wounds,status:c.status,
  stamina:c.stamina,dyingRounds:c.dyingRounds}))
  throw Error('Offering help cannot treat or move the wildlife patient');
 return {requested:true,personId,beastId,
  willingToSeekAssistance:choice.willingToSeekAssistance,
  independentPersonDecision:true,elapsedMinutes:MINUTES,
  noGuaranteedReferralJourneyMedicalCareOrBeastConsent:true,
  patientUnchanged:true,noPlayerRoll:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,request,status,verifyArchived});
