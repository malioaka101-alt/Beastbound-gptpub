'use strict';
// First ORIGINAL source-attested Serious injury clinical contact for a
// genuinely independently arrived human, in the REAL Lumenfall Annex.
// The existing player-only clinic owner retains paid inpatient care.
// This is a truthful self-selected 15-minute CONSULTATION only: no fee,
// diagnosis rank, sixday admission, transport, accommodations, specialist
// treatment, Serious healing, physical rescue or guaranteed new consent.
const Crypto=require('node:crypto'),E=require('../engine.js'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Person=require('../world/sapient-beast-persons'),
 Journey=require('./independent-sapient-terrestrial-journey'),
 Health=require('./unified'),Combat=require('./combat'),
 Arr=require('./independent-sapient-arrangements'),
 Doctor=require('../world/person-presence'),Clock=require('./world'),
 ClinicLaw=require('./shared-original-clinic-recovery');
const ORIGIN='original-source-independent-serious-clinic-consultation-v1',
 WITNESS='gm-witnessed-original-independent-serious-clinic-physician-v1',
 PHYSICIAN='vale',CLINIC='academy',CONSULT_MINUTES=15,DAY=1440,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,z=1000000000)=>Number.isInteger(x)&&x>=a&&x<=z,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function trueContext(s,actorId,beastId,minute=s.world.minutes){
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId?.slice(9)],
  b=s.beasts?.[beastId],pos=p&&Journey.position(p,minute),
  shift=p&&Journey.visitorPresence(p,minute,CLINIC),
  doctor=E.NPCS[PHYSICIAN],site=E.LOCATIONS[CLINIC];
 if(!p||p.actorId!==actorId||p.status!=='active'||
  p.ageBand!=='adult, exact birthday not established'||
  !People.verify(w,p)||!Journey.verify(s,p)||
  !b?.sapientLife||!Person.verify(b)||b.owner!==null||
  s.player?.partnerIds?.includes(b.id)||b.away===true||
  b.location!==CLINIC||b.sapience<3||
  !pos?.arrived||pos.location!==CLINIC||
  !shift||shift.arrivedBy!==pos.sourceHash||
  !b.sapientLife.terrestrialJourneyReceipts?.some(x=>x.seal===pos.sourceHash)||
  !site?.facilities?.includes('clinic')||doctor?.location!==CLINIC||
  doctor.profession!=='Origin-pattern physician'||
  !Doctor.resolve(w,PHYSICIAN,CLINIC,Math.floor(minute/DAY),minute%DAY)||
  minute%DAY<8*60||minute%DAY+CONSULT_MINUTES>17*60||
  s.battle||s.encounter)
  return null;
 const condition=Health.currentNpcWoundCondition(s,actorId),
  c=condition&&Combat.get(s,condition.combatantId);
 if(!condition||!c||c.npcOrigin?.actorId!==actorId||
  c.status!=='ok'||!Array.isArray(c.wounds)||
  c.wounds[1]<1||c.wounds[2]!==0)return null;
 const quote=ClinicLaw.project(c),actualCash=p.cashScales;
 if(!int(actualCash,0,1000000000))return null;
 return {p,b,c,site:CLINIC,pos,shift,doctor,
  actualCash,quote,canFund:actualCash>=quote.requiredFeeScales};
}
function witnessValid(p,b,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&prose(w.text)&&
  w.text.includes(p.name)&&w.text.includes(b.name)&&
  w.text.includes(q.physicianName)&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===WITNESS&&d.actorId===p.actorId&&
  d.humanOriginHash===p.originHash&&
  d.beastId===b.id&&d.beastPersonHash===b.sapientLife.sourceHash&&
  d.site===CLINIC&&d.minute===q.minute&&
  d.originalArrivalSeal===q.arrivalSeal&&
  d.originalVisitorShiftHash===q.shiftHash&&
  d.originalCombatEntrySeal===q.combatEntrySeal&&
  d.physicianId===PHYSICIAN&&d.physicianName===q.physicianName&&
  d.currentOriginalSeriousWounds===q.woundsBefore[1]&&
  d.currentOriginalCriticalWounds===0&&
  d.originalCourseFeeScales===ClinicLaw.COST_SCALES&&
  d.originalCourseDays===ClinicLaw.DAYS&&
  prose(d.personallyObservedOriginalSeriousInjury)&&
  prose(d.originalPhysicianOffersOnlyAssessmentNotAdmission)&&
  prose(d.individualHumanRightToRefuseConsultation)&&
  d.noAutomaticSixdayStayOrMedicalHealing===true&&
  d.noCurrencyOrTransportOrNewBeastConsent===true;
}
function structure(b){
 const rows=b?.sapientLife?.originalVisitorHumanClinicWitnesses;
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>90)return false;
 let last=-1;const seen=new Set();
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.beastId!==b.id||q.beastPersonHash!==b.sapientLife.sourceHash||
   q.site!==CLINIC||q.physicianId!==PHYSICIAN||
   !int(q.minute,last+1)||q.day!==Math.floor(q.minute/DAY)||
   !int(q.actualHumanScalesAtWitness,ClinicLaw.COST_SCALES,1000000000)||
   q.originalCourseCostScales!==ClinicLaw.COST_SCALES||
   q.originalCourseDays!==ClinicLaw.DAYS||
   q.noHealingOrAdmission!==true||q.noMoneyTaken!==true||
   q.noSecondBeastDecisionOrUnverifiedTransport!==true||
   q.accepted!==q.humanChoice?.accepted||
   !Arr.verifyHuman(q.humanChoice,q.witnessHash)||
   q.duration!==(q.accepted?CONSULT_MINUTES:0)||
   q.endMinute!==q.minute+q.duration||
   !Array.isArray(q.woundsBefore)||q.woundsBefore[1]<1||
   q.woundsBefore[2]!==0||!eq(q.woundsBefore,q.woundsAfter)||
   seen.has(row.seal))return false;
  seen.add(row.seal);last=q.minute;
 }
 return true;
}
function verify(s,p){
 const rows=p?.originalVisitorSeriousClinicConsults;
 if(rows===undefined)return true;
 if(!p||!People.verify(Realm.peek(s),p)||
  !Journey.verify(s,p)||!Array.isArray(rows)||rows.length>90)return false;
 let last=-1;const days=new Set(),witnesses=new Set();
 for(const row of rows){
  const q=row?.source,b=s.beasts?.[q?.beastId],
   pos=Journey.position(p,q?.minute),
   shift=Journey.visitorPresence(p,q?.minute,CLINIC),
   event=s.log?.[q?.witnessIndex],
   other=b?.sapientLife?.originalVisitorHumanClinicWitnesses?.find(x=>x.seal===row?.seal);
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   !other||!eq(other,row)||!structure(b)||
   q.actorId!==p.actorId||q.humanOriginHash!==p.originHash||
   !b?.sapientLife||!Person.verify(b)||
   q.beastPersonHash!==b.sapientLife.sourceHash||
   q.site!==CLINIC||q.physicianId!==PHYSICIAN||
   q.physicianName!==E.NPCS[PHYSICIAN].name||
   !int(q.minute,last+1,s.world.minutes)||
   q.day!==Math.floor(q.minute/DAY)||
   q.minute%DAY<8*60||q.minute%DAY+CONSULT_MINUTES>17*60||
   !pos?.arrived||pos.location!==CLINIC||
   pos.sourceHash!==q.arrivalSeal||shift?.hash!==q.shiftHash||
   !b.sapientLife.terrestrialJourneyReceipts?.some(x=>x.seal===q.arrivalSeal)||
   !int(q.witnessIndex,0,(s.log?.length||0)-1)||
   !eq(q.witness,event)||q.witnessHash!==hash(q.witness)||
   !witnessValid(p,b,q)||!Arr.verifyHuman(q.humanChoice,q.witnessHash)||
   q.humanChoice.personality!==p.personality||
   q.accepted!==q.humanChoice.accepted||
   q.duration!==(q.accepted?CONSULT_MINUTES:0)||
   q.endMinute!==q.minute+q.duration||q.endMinute>s.world.minutes||
   q.originalCourseCostScales!==ClinicLaw.COST_SCALES||
   q.originalCourseDays!==ClinicLaw.DAYS||
   !int(q.actualHumanScalesAtWitness,ClinicLaw.COST_SCALES,1000000000)||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   q.woundsBefore[1]<1||q.woundsBefore[2]!==0||
   !eq(q.woundsBefore,q.woundsAfter)||
   q.originalStaminaBefore!==q.originalStaminaAfter||
   q.combatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   q.noMoneyTaken!==true||q.noHealingOrAdmission!==true||
   q.noSecondBeastDecisionOrUnverifiedTransport!==true||
   q.outcome!==(q.accepted?'individual-requested-real-clinic-consult-only':
    'individual-declined-clinic-consultation')||
   days.has(q.day)||witnesses.has(q.witnessHash))
   return false;
  last=q.minute;days.add(q.day);witnesses.add(q.witnessHash);
 }
 return true;
}
function readiness(s,{actorId,beastId,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||typeof beastId!=='string')
  throw Error('Real independent adult patient and sapient visitor only; no invented injury, physician, fee, funding or treatment');
 const found=trueContext(s,actorId,beastId);
 return {privateToGM:true,canSeekOriginalClinic:
  !!found?.canFund&&
   !(found.p.originalVisitorSeriousClinicConsults||[]).some(x=>
    x.source.day===Math.floor(s.world.minutes/DAY)),
  reason:!found?'no-real-injured-current-Original-Combat-patient-at-the-actual-clinic':
   !found.canFund?'actual-patient-cannot-fund-original-3000-Scale-course':
   (found.p.originalVisitorSeriousClinicConsults||[]).some(x=>
    x.source.day===Math.floor(s.world.minutes/DAY))?
    'original-person-already-considered-this-clinic-today':null,
  clinicianId:found?PHYSICIAN:null,actualLocalDoctor:found?.doctor.name??null,
  originalExistingSixdayCourseFeeScales:ClinicLaw.COST_SCALES,
  originalExistingCourseDays:ClinicLaw.DAYS,
  originalConsultMinutes:CONSULT_MINUTES,
  actualIndividuallyHeldScales:found?.actualCash??null,
  originalExistingSeriousWounds:found?.c.wounds[1]??null,
  noConsultationOrAdmissionOrPaymentOrHealingYet:true,
  noNewMedicineDiceOrWoundSeverity:true};
}
function consult(s,{actorId,beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||typeof beastId!=='string'||
  !int(witnessIndex,0,(s.log?.length||0)-1))
  throw Error('Only a real funded witnessed individual serious-injury clinic conversation, not chosen fee, bed, cure or consent');
 const found=trueContext(s,actorId,beastId),
  gate=readiness(s,{actorId,beastId}),
  now=s.world.minutes,day=Math.floor(now/DAY),
  event=structuredClone(s.log[witnessIndex]);
 if(!found||!gate.canSeekOriginalClinic||
  !verify(s,found.p)||!s.chatRuntime?.scene?.includes(event.text))
  throw Error('The actual original doctor and consciously injured independent adult, funds and observed scene must exist');
 const {p,b,c,doctor,quote,pos,shift}=found;
 const q={origin:ORIGIN,actorId,humanOriginHash:p.originHash,
  beastId,beastPersonHash:b.sapientLife.sourceHash,
  physicianId:PHYSICIAN,physicianName:doctor.name,site:CLINIC,
  minute:now,day,arrivalSeal:pos.sourceHash,shiftHash:shift.hash,
  combatEntrySeal:c.npcOrigin.seal,
  woundsBefore:[...c.wounds],originalStaminaBefore:c.stamina,
  originalCourseCostScales:quote.requiredFeeScales,
  originalCourseDays:quote.requiredStayDays,
  actualHumanScalesAtWitness:found.actualCash,
  witness:event,witnessHash:hash(event),witnessIndex,
  noMoneyTaken:true,noHealingOrAdmission:true,
  noSecondBeastDecisionOrUnverifiedTransport:true};
 if(!witnessValid(p,b,q))
  throw Error('The individual serious wound and actual existing physician must be witnessed separately');
 q.humanChoice=Arr.humanChoice(p,q.witnessHash);
 q.accepted=q.humanChoice.accepted;
 q.duration=q.accepted?CONSULT_MINUTES:0;
 q.endMinute=now+q.duration;
 q.outcome=q.accepted?'individual-requested-real-clinic-consult-only':
  'individual-declined-clinic-consultation';
 q.woundsAfter=[...c.wounds];q.originalStaminaAfter=c.stamina;
 const row={source:q,seal:hash(q)};
 p.originalVisitorSeriousClinicConsults||=[];
 p.originalVisitorSeriousClinicConsults.push(row);
 b.sapientLife.originalVisitorHumanClinicWitnesses||=[];
 b.sapientLife.originalVisitorHumanClinicWitnesses.push(structuredClone(row));
 if(q.duration){E.advance(s,q.duration);Clock.finalizeTime(s,now);}
 if(!verify(s,p))
  throw Error('Original personally chosen real clinical consultation failed signed history');
 return {privateToGM:true,actorId,beastId,
  realPhysicianId:PHYSICIAN,personAcceptedConsultation:q.accepted,
  originalElapsedMinutes:q.duration,originalSourceHash:row.seal,
  originalHospitalCourseStillRequiresScales:quote.requiredFeeScales,
  originalCareDaysStillRequired:quote.requiredStayDays,
  unchangedRealHumanScales:p.cashScales,
  noClinicalAdmissionInpatientStayOrWoundHealing:true,
  noActualAccommodationOrBeastConsentCreated:true};
}
function privateStatus(s,p){
 if(!verify(s,p))throw Error('Actual serious clinic consultation original source altered');
 return (p.originalVisitorSeriousClinicConsults||[]).map(x=>({
  privateToGM:true,originalSite:CLINIC,doctorId:PHYSICIAN,
  personallyRequestedConsultation:x.source.accepted,
  actuallyElapsedOriginalMinutes:x.source.duration,
  originalCourseFeeStillRequired:x.source.originalCourseCostScales,
  originalSourceHash:x.seal,
  noAdmissionOrHealingOrFreeRoom:true}));
}
module.exports={ORIGIN,WITNESS,PHYSICIAN,CLINIC,CONSULT_MINUTES,
 trueContext,structure,verify,readiness,consult,privateStatus};
