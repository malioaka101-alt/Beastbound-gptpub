'use strict';
// P4: a witnessed report from the player to one ACTUALLY present
// independent human; the patient is the original saved injured wild
// individual. Hearing is sourced, acknowledging is the person's own
// RNG, and veterinary response remains unowned/unresolved here.
const Crypto=require('node:crypto'),Engine=require('../engine'),
 Core=require('./core'),Realm=require('../world/simulation'),
 Person=require('../world/emergent-people'),
 Presence=require('../world/person-presence');
const ORIGIN='original-player-spoken-local-wild-patient-report-v2',
 WITNESS='gm-witnessed-real-local-ill-wildlife-person-report-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const MINUTES=2;
function report(s,{personId,witnessIndex,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||
  !/^emergent:person_[0-9]+$/.test(personId||'')||
  !Number.isInteger(witnessIndex)||witnessIndex<0||
  witnessIndex>=s.log.length||
  s.battle||!s.encounter?.patientOnly)
  throw Error('A local actual incapacitated wild patient and one present independent person are required');
 const beastId=s.encounter.beastId,
  b=s.beasts?.[beastId],c=s.table?.combatants?.['beast:'+beastId],
  real=require('../world/wild-lives'),
  injury=require('./tactical-wildlife-condition').read(s,b);
 if(!b||!c||!injury?.immobile||injury.terminal||
  !['incapacitated','knocked_out'].includes(injury.canonicalCondition)||
  !real.currentVerifiedWild(s,beastId))
  throw Error('No actually witnessed same living immobile wild patient is at this place');
 const ev=s.log[witnessIndex],d=ev?.details;
 if(ev?.type!=='story'||ev.day!==Engine.day(s)||ev.time!==Engine.clock(s)||
  !prose(ev.text)||!d||Object.keys(d).sort().join('|')!==
  'actualAudibleDirectSpeech|actuallySharedMeaning|beastId|noUnwitnessedAidOrAgreement|origin|patientWitnessSeal|personId|site|worldMinute'||
  d.origin!==WITNESS||d.personId!==personId||
  d.beastId!==beastId||d.site!==s.world.location||
  d.patientWitnessSeal!==s.encounter.patientWitnessSeal||
  d.worldMinute!==s.world.minutes||
  d.actualAudibleDirectSpeech!==true||
  d.actuallySharedMeaning!==true||
  d.noUnwitnessedAidOrAgreement!==true)
  throw Error('The person's genuine local reception of the patient report must be witnessed');
 const world=Realm.peek(s),p=world?.emergentPeople?.people?.[personId.slice(9)],
  day=Math.floor(s.world.minutes/1440),minute=s.world.minutes%1440,
  present=Presence.resolve(world,personId,s.world.location,day,minute);
 if(!p||!Person.verify(world,p)||p.actorId!==personId||
  !present?.presence||present.presence.originHash!==p.originHash||
  p.status!=='active')
  throw Error('A living independently present listener is required; a remote person cannot hear the report');
 const previous=s.encounter.patientReports?.[personId];
 if(previous!==undefined){
  if(!previous||previous.seal!==hash(previous.source)||
   previous.source.personId!==personId||
   previous.source.patientWitnessSeal!==s.encounter.patientWitnessSeal||
   previous.source.independentResponse?.personOriginHash!==p.originHash)
   throw Error('Old report source cannot be reassigned to another person or patient');
  return {reported:false,repeated:true,personId,beastId,
   acknowledged:previous.source.independentResponse.acknowledged,
   noSecondPersonDecision:true,noMedicalCommitment:true,elapsedMinutes:0};
 }
 const before=s.world.minutes,originalPersonalRng=s.rngState,
  reportHash=hash({personId,beastId,site:s.world.location,
   patientWitnessSeal:s.encounter.patientWitnessSeal,
   witnessHash:hash(ev),presenceHash:present.presence.hash}),
  decision=Person.considerWildPatientReport(world,p,reportHash);
 const source={origin:ORIGIN,personId,beastId,site:s.world.location,
  worldMinute:before,patientWitnessSeal:s.encounter.patientWitnessSeal,
  witness:structuredClone(ev),witnessHash:hash(ev),
  originalPresence:structuredClone(present.presence),
  reportHash,independentResponse:decision.source,
  noAutomaticMedicalAidOrForcedLabour:true,
  noAnimalConsentOrBodyChange:true,noPlayerDice:true};
 const row={source,seal:hash(source)};
 (s.encounter.patientReports||={})[personId]=row;
 p.history.push({day,location:s.world.location,
  type:'personally-heard-wild-patient-report',reportedPatientSeal:
   s.encounter.patientWitnessSeal,
  receiptSeal:row.seal,
  result:decision.acknowledged?'acknowledged':'heard-without-public-promise',
  noIndependentMedicalVerification:true});
 if(p.history.length>24)p.history.shift();
 Core.event(s,'social',decision.acknowledged?
  'A truly present person acknowledges the report about the injured wild animal; help is not yet arranged.':
  'A truly present person hears the report but makes no public promise to help.',{
   origin:ORIGIN,personId,beastId,sourceSeal:row.seal,
   acknowledged:decision.acknowledged,
   noCompelledRescueOrTreatment:true,noPrivateFutureKnowledge:true});
 Engine.advance(s,MINUTES);
 require('./world').finalizeTime(s,before);
 if(s.rngState!==originalPersonalRng&&
  Math.floor(before/1440)===Math.floor(s.world.minutes/1440))
  throw Error('A patient's public report may not take a player's personal combat die');
 return {reported:true,personId,beastId,heard:true,
  acknowledged:decision.acknowledged,
  elapsedMinutes:MINUTES,
  independentPersonDecision:true,
  noGuaranteedAidTravelOrTreatment:true,
  patientWoundsUnchanged:true,
  noPlayerDiceOrForcedNPCConsent:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,report});
