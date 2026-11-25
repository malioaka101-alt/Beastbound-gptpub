'use strict';
// One early Soul reserve, restored only by the original personal night
// evidence. Original Phase II owner and v1 recovery remain unchanged.
const Crypto=require('node:crypto'),Night=require('./independent-meridian-night-qi');
const ORIGIN='candidate-independent-early-soul-verified-night-reserve-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const rate=()=>require('../rules/independent-original-soul-thread-two').ORIGINAL_EIGHT_HOUR_SOUL_RECOVERY;
function replay(s,p,r){
 if(s.mechanicsVersion!==2||!Array.isArray(r?.sessions))return null;
 const rows=r.soulRests===undefined?[]:r.soulRests;
 if(!Array.isArray(rows)||rows.length>480)return null;
 const rite=r.sessions.find(x=>x.source?.outcome==='breakthrough');
 if(!rite)return rows.length?null:{currentReserve:0,maxReserve:0};
 const cap=rite.source.effect?.maxSoulReserve;
 if(!Number.isInteger(cap)||cap<1||rite.source.effect.soulReserve!==0)return null;
 let currentReserve=0,lastEnd=rite.source.startMinute+rite.source.actualMinutes,lastDay=rite.source.day;
 const checkedHistory={offscreen:false,witnessed:false},days=new Set();
 for(const row of rows){
  const q=row?.source;
  if(q?.origin==='candidate-independent-retained-early-soul-perception-v1'){
   if(!require('../rules/independent-retained-early-soul-perception').validRow(s,p,row,{owner:'early',phase:1,formationSeal:rite.seal,reserve:currentReserve,capacity:cap,lastDay,lastEnd}))return null;
   currentReserve=q.reserveAfter;lastDay=q.day;lastEnd=q.completedMinute;continue;
  }
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.individualOriginHash!==p.originHash||q.structureSeal!==rite.seal||
   q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !Number.isInteger(q.completedMinute)||q.completedMinute>s.world.minutes||
   q.completedMinute-480<lastEnd||days.has(q.completedDay)||
   !Night.verifiedNight(s,p,q,checkedHistory))return null;
  const restored=Math.min(rate(),cap-currentReserve);
  if(restored<=0||q.reserveBefore!==currentReserve||q.capacity!==cap||
   q.restoredReserve!==restored||q.reserveAfter!==currentReserve+restored)return null;
  currentReserve+=restored;lastEnd=q.completedMinute;days.add(q.completedDay);
 }
 return {currentReserve,maxReserve:cap};
}
function recover(s,p,night,sourceKind){
 const a=p.originalFirstPowerMilestones?.soul;
 if(s.mechanicsVersion!==2||!a)return null;
 if(p.originalSoulHigherArchitecture)return require('../rules/independent-original-higher-architectures').afterCandidateNight(s,p,night,'soul',sourceKind);
 if(p.originalSoulLatticeThree)return require('../rules/independent-original-soul-lattice-three').afterCandidateNight(s,p,night,sourceKind);
 if(p.originalSoulThreadTwo)return require('../rules/independent-original-soul-thread-two').afterCandidateNight(s,p,night,sourceKind);
 const Early=require('../rules/independent-original-discipline-preparation');
 if(!Early.verify(s,p))throw Error('Original candidate Soul proof required before recovery');
 if(a.soulReserve===a.maxSoulReserve)return null;
 const r=p.originalEarlyDisciplinePreparation.soul;
 const stamp=sourceKind==='offscreen'?{originalNightSeal:night.seal,completedDay:night.source.completedDay,completedMinute:night.source.endMinute,originalNightSource:structuredClone(night.source)}:
  {originalNightSeal:night.sourceHash,completedDay:Math.floor(night.result.endedMinute/1440),completedMinute:night.result.endedMinute};
 const receipt={origin:ORIGIN,actorId:p.actorId,individualOriginHash:p.originHash,
  originalCombatEntrySeal:s.table.combatants['npc_'+p.id].npcOrigin.seal,
  sourceKind,...stamp,structureSeal:a.originalSourceHash,
  reserveBefore:a.soulReserve,capacity:a.maxSoulReserve,
  restoredReserve:Math.min(rate(),a.maxSoulReserve-a.soulReserve)};
 receipt.reserveAfter=receipt.reserveBefore+receipt.restoredReserve;
 const row={source:receipt,seal:hash(receipt)},trial={...r,soulRests:[...(r.soulRests||[]),row]};
 const result=replay(s,p,trial);
 if(!result||result.currentReserve!==receipt.reserveAfter)throw Error('Actual candidate Soul night recovery failed source replay');
 r.soulRests=trial.soulRests;a.soulReserve=result.currentReserve;
 if(!Early.verify(s,p))throw Error('Candidate Soul reserve did not reconcile');
 return {originalSoulReserveRestored:receipt.restoredReserve,noAdditionalTime:true};
}
module.exports={ORIGIN,replay,afterNight:(s,p,n)=>recover(s,p,n,'offscreen'),afterWitnessedNight:(s,p,n)=>recover(s,p,n,'witnessed')};
