'use strict';
// Candidate Phase-II reserve handoff. Earlier source stays replayable as
// historical, frozen evidence; only the successor ledger owns current
// spendable energy. This is not a new reserve or rest action.
const Crypto=require('node:crypto'),Build=require('./build');
const ORIGIN='candidate-independent-frozen-early-reserve-handoff-v1',
 NIGHT='candidate-independent-later-verified-night-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),good=x=>Number.isSafeInteger(x)&&x>=0;
function seed(s,p,system,minute){
 if(s.mechanicsVersion!==2||!good(minute)||minute>s.world.minutes||!['arcane','soul'].includes(system))return null;
 const arc=system==='arcane',r=p.originalEarlyDisciplinePreparation?.[system],
  a=arc?p.originalArcaneCore:p.originalFirstPowerMilestones?.soul,
  formationSeal=arc?a?.originalCircleOneSourceHash:a?.originalSourceHash,
  row=r?.sessions?.find(x=>x.seal===formationSeal),q=row?.source,
  rests=(arc?r?.manaRests:r?.soulRests)??[],will=Math.floor((p.mechanicalFoundation?.baselineAttributes?.wis-10)/2),
  balance=arc?a?.currentMana:a?.soulReserve,capacity=arc?(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcCapacity(s,p,1):Build.arcaneProfile(1).mana):Build.soulProfile(1,{will}).soulReserve;
 if(!q||q.outcome!==(arc?'circle-formed':'breakthrough')||q.target!==(arc?'circle1':'phase1')||
  !good(q.startMinute)||!good(q.actualMinutes)||q.actualMinutes===0||q.startMinute+q.actualMinutes>minute||
  !Array.isArray(rests)||rests.some(x=>!good(x?.source?.completedMinute)||x.source.completedMinute>minute)||
  !good(balance)||balance>capacity||(arc?a.structuredMana!==Build.arcaneProfile(1).mana:a.maxSoulReserve!==capacity))
  return null;
 return {origin:ORIGIN,actorId:p.actorId,system,minute,formationSeal,
  predecessorSeal:hash({formation:a,sessions:r.sessions,rests}),balance,capacity,
  ...(arc&&rests.some(x=>x.source.origin==='candidate-independent-arcane-structural-control-v1')?{stability:require('../world/independent-arcane-night-mana').replay(s,p,r)?.stability}:{}),historicalPredecessorOnly:true,noSecondReserve:true};
}
function validSeed(s,p,system,x){return !!x&&eq(x,seed(s,p,system,x.minute));}
// Phase III inherits exactly the remaining Phase II account, after
// its final operation or recovery, with no additional energy or time.
function thirdSeed(s,p,system,minute){
 if(s.mechanicsVersion!==2||!good(minute)||minute>s.world.minutes||!['arcane','soul'].includes(system))return null;
 const arc=system==='arcane',r=arc?p.originalArcaneCircleTwo:p.originalSoulThreadTwo;
 if(!r?.completed||!r.candidateHandoff||!Array.isArray(r.sessions)||!r.sessions.length)return null;
 const formation=r.sessions.find(x=>arc?x.source?.origin==='source-earned-independent-original-arcane-circle-two-v1'&&x.source.stageAfter===2:
  x.source?.origin==='source-earned-independent-original-soul-threading-phase-two-v1'&&x.source.completedAfter===true);
 const end=q=>q.completedMinute??q.endMinute??(q.startMinute+q.actualMinutes),
  balance=arc?r.manaRemaining:r.reserveRemaining,capacity=arc?(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcCapacity(s,p,2):Build.arcaneProfile(2).mana):r.maxReserve,
  stability=arc?r.coreStability:r.soulStability;
 if(!formation||r.sessions.some(x=>!good(end(x.source))||end(x.source)>minute)||
  !good(balance)||!good(capacity)||balance>capacity||!good(stability)||stability<1||stability>100)return null;
 return {origin:'candidate-independent-frozen-phase-two-handoff-v1',actorId:p.actorId,system,minute,
  formationSeal:formation.seal,predecessorSeal:hash(r),balance,capacity,stability,historicalPredecessorOnly:true,noSecondReserve:true};
}
function validThirdSeed(s,p,system,x){return !!x&&eq(x,thirdSeed(s,p,system,x.minute));}
function stamp(s,p,system,night,sourceKind){
 const body=s.table?.combatants?.['npc_'+p.id],off=sourceKind==='offscreen';
 if(!body?.npcOrigin?.seal||!['offscreen','witnessed'].includes(sourceKind)||!night)return null;
 const completedMinute=off?night.source?.endMinute:night.result?.endedMinute;
 return {origin:NIGHT,actorId:p.actorId,individualOriginHash:p.originHash,system,
  originalCombatEntrySeal:body.npcOrigin.seal,sourceKind,
  originalNightSeal:off?night.seal:night.sourceHash,completedMinute,
  completedDay:off?night.source?.completedDay:Math.floor(completedMinute/1440),
  ...(off?{originalNightSource:structuredClone(night.source)}:{}),
  noAdditionalTimeOrSecondRecovery:true};
}
function validNight(s,p,system,q,priorEnd,seen,balance,capacity,rate){
 if(s.mechanicsVersion!==2||!q||q.origin!==NIGHT||q.actorId!==p.actorId||
  q.individualOriginHash!==p.originHash||q.system!==system||
  q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
  !good(q.completedMinute)||q.completedMinute>s.world.minutes||q.completedMinute-480<priorEnd||
  seen.has(q.completedDay)||q.noAdditionalTimeOrSecondRecovery!==true||
  q.before!==balance||q.capacity!==capacity||q.after!==Math.min(capacity,balance+rate)||q.after<=balance||
  !require('../world/independent-meridian-night-qi').verifiedNight(s,p,q))return false;
 seen.add(q.completedDay);return true;
}
function recover(s,p,night,sourceKind,{system,record,balanceKey,capacity,rate,verify}){
 if(!record||!verify(s,p))throw Error('Original successor energy proof required');
 const q=stamp(s,p,system,night,sourceKind);
 if(!q||!require('../world/independent-meridian-night-qi').verifiedNight(s,p,q))
  throw Error('Actual independently completed original night required');
 if(record.sessions.length>=480||record.sessions.some(x=>x.source.origin===NIGHT&&x.source.completedDay===q.completedDay))return null;
 const before=record[balanceKey],after=Math.min(capacity,before+rate);
 if(after===before)return null;
 Object.assign(q,{before,capacity,after});
 const row={source:q,seal:hash(q)};
 record.sessions.push(row);record[balanceKey]=after;
 try{if(!verify(s,p))throw Error('Candidate later night chronology or conservation failed');}
 catch(e){record.sessions.pop();record[balanceKey]=before;throw e;}
 return {actualRestored:after-before,noAdditionalTime:true,noSecondReserve:true};
}
module.exports=Object.freeze({ORIGIN,NIGHT,seed,validSeed,thirdSeed,validThirdSeed,stamp,validNight,recover});
