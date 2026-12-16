'use strict';
// #189 P4: actual individual post-Critical animal motor rehabilitation,
// AFTER its original specialist downgrade and real restorative care.
// No instant consciousness, full stamina or instant deletion of the
// residual Serious injury or historical physical consequences.
const Crypto=require('node:crypto'),E=require('../engine'),
 C=require('./core'),H=require('./unified'),Clock=require('./world'),
 Combat=require('./combat'),Care=require('./tactical-companion-specialist-course'),
 People=require('../world/emergent-people'),Realm=require('../world/simulation'),
 Presence=require('../world/person-presence');
const ORIGIN='original-source-supervised-companion-post-critical-rehabilitation-v2',
 WITNESS='gm-witnessed-individual-companion-motor-rehabilitation-v2',
 DAY=1440,SITE='academy';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function history(s){
 const rows=s.table?.companionClinicalRehabilitation||[],seen=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Original clinical rehabilitation history is invalid');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||seen.has(q.courseSeal)||
   !Care.history(s).some(x=>x.seal===q.courseSeal&&
    x.source.beastId===q.beastId&&x.source.clinicianId===q.clinicianId&&
    x.source.kind==='critical')||
   q.witnessHash!==hash(q.witness)||q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.originalClinicalCourseSeal!==q.courseSeal||
   q.witness?.details?.patientId!==q.beastId||
   q.witness?.details?.clinicianId!==q.clinicianId||
   !Number.isInteger(q.days)||q.days<1||q.days>90||
   q.endMinute!==q.startMinute+q.days*DAY||
   q.originalStatusBefore!=='incapacitated'&&q.originalStatusBefore!=='knocked_out'||
   q.originalStatusAfter!=='ok'||
   !eq(q.woundsBefore,q.woundsAfter)||q.woundsAfter?.[2]!==0||
   q.originalStaminaBefore!==q.originalStaminaAfter||
   q.lingeringFunctionalPenaltyBefore!==0||
   q.lingeringFunctionalPenaltyAfter!==1||
   q.actualFoodUnitsUsed!==q.days*q.dailyFoodQuantity||
   q.foodStockAfter!==q.foodStockBefore-q.actualFoodUnitsUsed||
   q.playerCashAfterScales!==q.playerCashBeforeScales-q.feeScales||
   q.noInstantFullFitnessOrHealing!==true)
   throw Error('Unverified genuine post-Critical individual patient rehabilitation');
  seen.add(q.courseSeal);
 }
 return rows;
}
function context(s,patientId,clinicianId){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.activeTacticalPursuit||s.world.location!==SITE||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual local safe original medical rehabilitation is required');
 const prior=Care.history(s).findLast(x=>x.source.beastId===patientId&&
  x.source.clinicianId===clinicianId&&x.source.kind==='critical'),
  c=s.table?.combatants?.['beast:'+patientId],
  b=s.beasts?.[patientId],person=Realm.peek(s)?.emergentPeople?.people?.[clinicianId?.slice(9)];
 if(!prior||!c||!b||b.location!==SITE||b.away===true||
  !s.player.partnerIds?.includes(patientId)||
  !['incapacitated','knocked_out'].includes(c.status)||
  c.wounds[2]!==0||c.wounds[1]<1||
  c.lingeringPenalty!==undefined&&c.lingeringPenalty!==0||
  !person||person.actorId!==clinicianId||person.status!=='active'||
  !People.verify(Realm.peek(s),person)||
  s.world.minutes<prior.source.endMinute||
  s.world.minutes-prior.source.endMinute>3*DAY||
  history(s).some(x=>x.source.courseSeal===prior.seal))
  throw Error('No source-matched completed original Critical course with still-impaired individual patient');
 const proto=prior.source.originalProtocol,days=proto?.criticalRehabilitationDays,
  feeScales=proto?.rehabilitationFeeScales;
 if(!Number.isInteger(days)||days<1||days>90||
  !Number.isInteger(feeScales)||feeScales<1||feeScales>100000||
  !Number.isInteger(proto?.supportedDailyHungerRelief)||
  proto.supportedDailyHungerRelief<1||proto.supportedDailyHungerRelief>50||
  proto.clinicianId!==clinicianId||
  proto.clinicianOriginHash!==person.originHash)
  throw Error('Original prospective animal rehabilitation capability and material costs missing');
 const presence=Presence.resolve(Realm.peek(s),clinicianId,SITE,
  Math.floor(s.world.minutes/DAY),s.world.minutes%DAY);
 if(!presence?.presence||presence.presence.originHash!==person.originHash)
  throw Error('Original named independent qualified clinician is not currently in attendance');
 return {prior,b,c,person,proto,days,feeScales};
}
function status(s,{patientId,clinicianId,...extra}={}){
 if(Object.keys(extra).length||typeof patientId!=='string'||typeof clinicianId!=='string')
  throw Error('Original animal patient and actual clinician ID required');
 let ready=false,reason='';
 try{context(s,patientId,clinicianId);ready=true;}catch(e){reason=e.message;}
 return {patientId,clinicianId,eligibleForActualMotorRehabilitation:ready,reason,
  noOtherWoundOrInstantFullFitnessRecovery:true};
}
function complete(s,{patientId,clinicianId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Actual original patient, named physician and observed rehabilitation required');
 const trial=structuredClone(s),q=context(trial,patientId,clinicianId),
  witness=trial.log?.[witnessIndex],d=witness?.details;
 if(witness?.type!=='story'||!prose(witness.text)||
  witness.day!==E.day(trial)||witness.time!==E.clock(trial)||
  !d||Object.keys(d).sort().join('|')!==
   'actuallyDocumentedMotorResponse|clinicianId|currentRehabilitationAndFunctionalObservation|noNewCombatAbilityOrFullFitness|noUnwitnessedInjuryHealing|originalClinicalCourseSeal|origin|patientId|worldMinute'||
  d.origin!==WITNESS||d.patientId!==patientId||
  d.clinicianId!==clinicianId||d.originalClinicalCourseSeal!==q.prior.seal||
  d.worldMinute!==trial.world.minutes||
  d.actuallyDocumentedMotorResponse!==true||
  d.noNewCombatAbilityOrFullFitness!==true||
  d.noUnwitnessedInjuryHealing!==true||
  !prose(d.currentRehabilitationAndFunctionalObservation))
  throw Error('Real individual patient motor recovery assessment is required before supervised rehabilitation');
 const stock=trial.player.inventory?.[q.proto.foodItem]??0,
  required=q.days*q.proto.dailyFoodQuantity,
  money=Math.round(trial.player.coins*100);
 if(!Number.isInteger(stock)||stock<required||
  !Number.isInteger(money)||money<q.feeScales)
  throw Error('Actual individual diet or rehabilitation funds cannot cover original care');
 const before={minute:trial.world.minutes,stamina:q.c.stamina,
  wounds:[...q.c.wounds],status:q.c.status,rng:trial.rngState},
  plan=H.planItems(trial,{[q.proto.foodItem]:-required});
 const receipt=H.spend(trial,{scales:q.feeScales,
  reason:'Named original beast post-Critical physical rehabilitation'});
 H.applyItems(trial,plan);
 // A documented, sourced diet supplies actual feed daily while world
 // ecology and the people themselves continue to tick normally.
 for(let i=0;i<q.days;i++){
  q.b.needs.hunger=Math.max(0,q.b.needs.hunger-q.proto.supportedDailyHungerRelief);
  const old=trial.world.minutes;E.advance(trial,DAY);Clock.finalizeTime(trial,old);
 }
 H.sync(trial,{source:'wounds'});
 const clinician=Realm.peek(trial)?.emergentPeople?.people?.[clinicianId.slice(9)],
  presence=Presence.resolve(Realm.peek(trial),clinicianId,SITE,
   Math.floor(trial.world.minutes/DAY),trial.world.minutes%DAY);
 if(!clinician||clinician.status!=='active'||!People.verify(Realm.peek(trial),clinician)||
  !presence?.presence||presence.presence.originHash!==q.person.originHash||
  trial.world.location!==SITE||q.b.location!==SITE||
  q.c.status!==before.status||q.c.stamina!==before.stamina||
  !eq(q.c.wounds,before.wounds))
  throw Error('Independent hospital time or actual original patient condition interrupted recovery');
 Combat.completedMotorRehabilitation(trial,'beast:'+patientId);
 H.sync(trial,{source:'wounds'});
 const source={origin:ORIGIN,beastId:patientId,clinicianId,
  courseSeal:q.prior.seal,witness:structuredClone(witness),
  witnessHash:hash(witness),originalProtocolHash:hash(q.proto),
  startMinute:before.minute,endMinute:trial.world.minutes,days:q.days,
  dailyFoodQuantity:q.proto.dailyFoodQuantity,
  actualFoodUnitsUsed:required,foodStockBefore:stock,
  foodStockAfter:trial.player.inventory?.[q.proto.foodItem]??0,
  feeScales:q.feeScales,playerCashBeforeScales:money,
  playerCashAfterScales:Math.round(trial.player.coins*100),
  originalStaminaBefore:before.stamina,originalStaminaAfter:q.c.stamina,
  woundsBefore:before.wounds,woundsAfter:[...q.c.wounds],
  originalStatusBefore:before.status,originalStatusAfter:q.c.status,
  lingeringFunctionalPenaltyBefore:0,lingeringFunctionalPenaltyAfter:q.c.lingeringPenalty,
  noInstantFullFitnessOrHealing:true};
 const row={source,seal:hash(source)};
 (trial.table.companionClinicalRehabilitation||=[]).push(row);
 C.event(trial,'injury',q.person.name+
  ' supervises a genuinely supported prolonged animal recovery. '+q.b.name+
  ' regains witnessed bodily function, with a remaining Serious wound and residual rehabilitation restriction.',{
   origin:ORIGIN,patientId,clinicianId,days:q.days,receiptSeal:row.seal,
   allOtherOriginalInjuriesRemain:true,lingeringFunctionalPenalty:1});
 history(trial);
 Object.assign(s,trial);
 return {patientId,rehabilitationCompleted:true,clinicianId,days:q.days,
  physicalFunctionRestored:true,lingeringFunctionalPenalty:1,
  unchangedOriginalWounds:true,originalFoodUnitsSpent:required,
  paidScales:receipt.spentScales,receiptSeal:row.seal,
  noFreeWoundHealingOrFullFitness:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,status,context,complete,history});
