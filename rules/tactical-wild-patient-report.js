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
// Read an original independently chosen response, never roll it again.
function verifyArchived(s,row,personId,patientSeal){
 const q=row?.source,w=Realm.peek(s),
  p=w?.emergentPeople?.people?.[personId?.slice(9)],
  d=q?.witness?.details,decision=q?.independentResponse;
 if(s?.mechanicsVersion!==2||!row||row.seal!==hash(q)||
  q.origin!==ORIGIN||q.personId!==personId||
  q.patientWitnessSeal!==patientSeal||
  typeof q.beastId!=='string'||q.site!==s.world.location||
  !Number.isInteger(q.worldMinute)||q.worldMinute<0||
  q.worldMinute>s.world.minutes||
  !p||!Person.verify(w,p)||p.actorId!==personId||
  !Presence.historicalEmergentShift(p,q.originalPresence,q.site,q.worldMinute)||
  q.witnessHash!==hash(q.witness)||q.witness?.type!=='story'||
  d?.origin!==WITNESS||d.personId!==personId||
  d.beastId!==q.beastId||d.site!==q.site||
  d.patientWitnessSeal!==q.patientWitnessSeal||
  d.worldMinute!==q.worldMinute||
  d.actualAudibleDirectSpeech!==true||
  d.actuallySharedMeaning!==true||
  d.noUnwitnessedAidOrAgreement!==true||
  q.reportHash!==hash({personId,beastId:q.beastId,
   site:q.site,patientWitnessSeal:q.patientWitnessSeal,
   witnessHash:q.witnessHash,presenceHash:q.originalPresence.hash})||
  decision?.personOriginHash!==p.originHash||
  decision.personality!==Person.patientResponseStyle(p)||
  decision.reportHash!==q.reportHash||
  !Person.verifyWildPatientReportChoice(decision)||
  q.noAutomaticMedicalAidOrForcedLabour!==true||
  q.noAnimalConsentOrBodyChange!==true||q.noPlayerDice!==true)
  return false;
 return true;
}
function status(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Read-only patient listener history cannot select a person response or medical outcome');
 if(s?.mechanicsVersion!==2)return {activePatientEncounter:false,reports:[]};
 const encounter=s.encounter;
 if(!encounter?.patientOnly)return {activePatientEncounter:false,reports:[]};
 const rows=encounter.patientReports||{},known=[];
 if(!rows||typeof rows!=='object'||Array.isArray(rows))
  throw Error('Invalid original listener receipts');
 for(const [personId,row] of Object.entries(rows)){
  if(!verifyArchived(s,row,personId,encounter.patientWitnessSeal))
   throw Error('A reported wildlife patient lacks the original independently present listener');
  known.push({personId,heard:true,
   acknowledged:row.source.independentResponse.acknowledged,
   noMedicalCommitmentOrFutureAidGuaranteed:true});
 }
 return {activePatientEncounter:true,
  reports:known.sort((a,b)=>a.personId.localeCompare(b.personId)),
  noAdditionalTimeRngOrAnimalResponse:true};
}
function report(s,{personId,witnessIndex,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||
  !/^emergent:person_[0-9]+$/.test(personId||'')||
  !Number.isInteger(witnessIndex)||witnessIndex<0||
  witnessIndex>=s.log.length||
  s.battle||!s.encounter?.patientOnly||
  (s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok'))
  throw Error('An able local speaker, real immobile wild patient and one present person required');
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
  throw Error('The genuine local listener must have witnessed the patient report');
 const world=Realm.peek(s),p=world?.emergentPeople?.people?.[personId.slice(9)],
  day=Math.floor(s.world.minutes/1440),minute=s.world.minutes%1440,
  present=Presence.resolve(world,personId,s.world.location,day,minute);
 if(!p||!Person.verify(world,p)||p.actorId!==personId||
  !present?.presence||present.presence.originHash!==p.originHash||
  p.status!=='active')
  throw Error('A living independently present listener is required; a remote person cannot hear the report');
 const previous=s.encounter.patientReports?.[personId];
 if(previous!==undefined){
  if(!verifyArchived(s,previous,personId,s.encounter.patientWitnessSeal))
   throw Error('Original person report source cannot be reassigned or independently rerolled');
  return {reported:false,repeated:true,personId,beastId,
   acknowledged:previous.source.independentResponse.acknowledged,
   noSecondPersonDecision:true,noMedicalCommitment:true,elapsedMinutes:0};
 }
 const before=s.world.minutes,originalPersonalRng=s.rngState,
  patientBefore={wounds:[...c.wounds],status:c.status,
   stamina:c.stamina,dyingRounds:c.dyingRounds},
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
 if(!verifyArchived(s,row,personId,s.encounter.patientWitnessSeal))
  throw Error('Original individual person reaction did not verify against the witnessed report');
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
  throw Error('A witness report cannot consume the player combat die');
 if(hash(patientBefore)!==hash({wounds:c.wounds,status:c.status,
  stamina:c.stamina,dyingRounds:c.dyingRounds}))
  throw Error('Hearing an injured-animal report cannot heal, worsen or move the original injury');
 return {reported:true,personId,beastId,heard:true,
  acknowledged:decision.acknowledged,
  elapsedMinutes:MINUTES,
  independentPersonDecision:true,
  noGuaranteedAidTravelOrTreatment:true,
  patientWoundsUnchanged:true,
  noPlayerDiceOrForcedNPCConsent:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,report,status,verifyArchived});
