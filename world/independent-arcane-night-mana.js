'use strict';
// Candidate early Arcane reserve is one replayed resource, not a second
// Circle, abstract progression track, or new physical-night owner.
const Crypto=require('node:crypto'),Build=require('../rules/build'),
 Night=require('./independent-meridian-night-qi');
const ORIGIN='candidate-independent-early-arcane-verified-night-mana-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function replay(s,p,r){
 if(s.mechanicsVersion!==2||!Array.isArray(r?.sessions))return null;
 const rows=r.manaRests===undefined?[]:r.manaRests;
 if(!Array.isArray(rows)||rows.length>480)return null;
 const rites=r.sessions.filter(x=>['ignited','circle-formed'].includes(x.source?.outcome));
 if(!rites.length)return rows.length?null:{currentMana:0,maxMana:0};
 let currentMana=0,lastEnd=0,stage=0,maxMana=0,stability=90,lastDay=-1;const history=[];
 const checkedHistory={offscreen:false,witnessed:false},days=new Set(),studies=[];
 for(const row of rows){
  const q=row?.source;
  if(['source-earned-independent-original-basic-arcane-study-v1','source-owned-independent-arcane-external-mana-debit-v1'].includes(q?.origin)){
   const Study=require('../rules/independent-original-basic-techniques'),External=require('../rules/independent-arcane-external-mana'),study=q.origin===Study.ORIGIN,start=study?q.startMinute:q.minute,finish=q.completedMinute;
   while(stage<rites.length&&rites[stage].source.startMinute+rites[stage].source.actualMinutes<=start){maxMana=(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('../rules/arcane-hollow-crown').npcCapacity(s,p,stage):Build.arcaneProfile(stage).mana);stage++;}
   if(stage!==2||!Number.isSafeInteger(start)||!Number.isSafeInteger(finish)||start<lastEnd||finish<start||finish>s.world.minutes||
    r.sessions.some(x=>x.source.startMinute<finish&&x.source.startMinute+x.source.actualMinutes>start))return null;
   if(study){if(!Study.verifyRow(s,p,row,'early',1,currentMana,maxMana,lastEnd,studies))return null;studies.push(row);lastDay=q.day;}
   else if(![External.SPARK,External.WARD].includes(q.purpose)||!External.validRow(s,p,row,'early',1,currentMana,maxMana,lastEnd,stability))return null;
   currentMana=q.manaAfter;lastEnd=finish;continue;
  }
  if(q?.origin==='candidate-independent-arcane-structural-control-v1'){
   const Control=require('../rules/independent-arcane-structural-control');
   while(stage<rites.length&&rites[stage].source.startMinute+rites[stage].source.actualMinutes<=q.minute){maxMana=(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('../rules/arcane-hollow-crown').npcCapacity(s,p,stage):Build.arcaneProfile(stage).mana);stage++;}
   if(!stage||r.sessions.some(x=>x.source.startMinute<q.completedMinute&&x.source.startMinute+x.source.actualMinutes>q.minute))return null;
   const state={stage:stage-1,energy:currentMana,stability,stages:{},controlOwner:'early',lastEnd,lastDay};
   if(!Control.validEarlier(s,p,row,state,history))return null;
   currentMana=state.energy;stability=state.stability;lastEnd=state.lastEnd;lastDay=state.lastDay;history.push(row);continue;
  }
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.individualOriginHash!==p.originHash||q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !Number.isInteger(q.completedMinute)||q.completedMinute>s.world.minutes||
   q.completedMinute-480<lastEnd||days.has(q.completedDay)||
   !Night.verifiedNight(s,p,q,checkedHistory))return null;
  while(stage<rites.length&&rites[stage].source.startMinute+rites[stage].source.actualMinutes<=q.completedMinute-480){
   maxMana=(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('../rules/arcane-hollow-crown').npcCapacity(s,p,stage):Build.arcaneProfile(stage).mana);stage++;
  }
  if(!stage||q.structureSeal!==rites[stage-1].seal||
   r.sessions.some(x=>x.source.startMinute<q.completedMinute&&x.source.startMinute+x.source.actualMinutes>q.completedMinute-480))return null;
  const restored=Math.min(require('../rules/independent-original-arcane-circle-two').ORIGINAL_EIGHT_HOUR_MANA_RECOVERY,maxMana-currentMana);
  if(restored<=0||q.manaBefore!==currentMana||q.capacity!==maxMana||
   q.restoredMana!==restored||q.manaAfter!==currentMana+restored)return null;
  currentMana+=restored;lastEnd=q.completedMinute;days.add(q.completedDay);
 }
 maxMana=(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('../rules/arcane-hollow-crown').npcCapacity(s,p,rites.length-1):Build.arcaneProfile(rites.length-1).mana);
 return {currentMana,maxMana,stability};
}
function recover(s,p,night,sourceKind){
 if(s.mechanicsVersion!==2||!p.originalArcaneCore)return null;
 if(p.originalArcaneHigherArchitecture)return require('../rules/independent-original-higher-architectures').afterCandidateNight(s,p,night,'arcane',sourceKind);
 if(p.originalArcaneMatrix)return require('../rules/independent-original-arcane-matrix-three').afterCandidateNight(s,p,night,sourceKind);
 if(p.originalArcaneCircleTwo)return require('../rules/independent-original-arcane-circle-two').afterCandidateNight(s,p,night,sourceKind);
 const Early=require('../rules/independent-original-discipline-preparation');
 if(!Early.verify(s,p))throw Error('Original candidate Arcane proof required before recovery');
 const r=p.originalEarlyDisciplinePreparation.arcane,a=p.originalArcaneCore;
 const capacity=(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('../rules/arcane-hollow-crown').npcCapacity(s,p,a.circles):Build.arcaneProfile(a.circles).mana);
 if(a.currentMana===capacity)return null;
 const stamp=sourceKind==='offscreen'?{originalNightSeal:night.seal,completedDay:night.source.completedDay,completedMinute:night.source.endMinute,originalNightSource:structuredClone(night.source)}:
  {originalNightSeal:night.sourceHash,completedDay:Math.floor(night.result.endedMinute/1440),completedMinute:night.result.endedMinute};
 const receipt={origin:ORIGIN,actorId:p.actorId,individualOriginHash:p.originHash,
  originalCombatEntrySeal:s.table.combatants['npc_'+p.id].npcOrigin.seal,
  sourceKind,...stamp,structureSeal:a.originalCircleOneSourceHash||a.originalSourceHash,
  manaBefore:a.currentMana,capacity,
  restoredMana:Math.min(require('../rules/independent-original-arcane-circle-two').ORIGINAL_EIGHT_HOUR_MANA_RECOVERY,capacity-a.currentMana)};
 receipt.manaAfter=receipt.manaBefore+receipt.restoredMana;
 const row={source:receipt,seal:hash(receipt)};
 const trial={...r,manaRests:[...(r.manaRests||[]),row]};
 const result=replay(s,p,trial);
 if(!result||result.currentMana!==receipt.manaAfter)throw Error('Actual candidate Arcane night recovery failed source replay');
 r.manaRests=trial.manaRests;a.currentMana=result.currentMana;
 if(!Early.verify(s,p))throw Error('Candidate Arcane resource did not reconcile');
 return {actualOriginalManaRestored:receipt.restoredMana,noAdditionalTime:true};
}
module.exports={ORIGIN,replay,afterNight:(s,p,n)=>recover(s,p,n,'offscreen'),afterWitnessedNight:(s,p,n)=>recover(s,p,n,'witnessed')};
