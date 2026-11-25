'use strict';
// Reconcile the EXISTING player overnight Qi replenishment with an NPC's
// source-evidenced, independently chosen ORIGINAL full-night Combat recovery.
// This is not passive world-time regeneration and does not create a new
// Meridian stage, discipline or substitute source history.
const Crypto=require('node:crypto');
const ORIGIN='original-independent-meridian-verified-night-qi-v1';
const RECOVER=10; // rules/unified.js:sleep: actual eight-hour night
function restoredFor(s,p,energy){
 return s.mechanicsVersion===2&&p.birthSource?.constitutionCatalogueVersion>=7?
  require('../rules/meridian-shared-original-sea').nightRestored(s,p.actorId,energy.currentQi,energy.maxQi,RECOVER):
  Math.min(RECOVER,energy.maxQi-energy.currentQi);
}
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const good=x=>Number.isInteger(x)&&x>=0;
function active(p,candidate=false){
 if(p.originalMeridianAdvanced)return ['advanced',p.originalMeridianAdvanced];
 if(p.originalMeridianWeb)return ['web',p.originalMeridianWeb];
 if(p.originalMeridianSea)return ['sea',p.originalMeridianSea];
 if(p.originalMeridianGates?.gates?.length||
  candidate&&p.originalMeridianGates?.sessions?.length)return ['gates',p.originalMeridianGates];
 if(candidate&&p.originalMeridianLadder?.stage===2)return ['awakening',p.originalMeridianLadder];
 return null;
}
function replayUntil(s,p,rows,index,limit,energy,priorEnd=0,owner=null){
 if(!Array.isArray(rows)||rows.length>480||
  !good(index)||index>rows.length||!good(priorEnd)||
  !energy||!good(energy.currentQi)||!good(energy.maxQi)||
  energy.currentQi>energy.maxQi)return null;
 let end=priorEnd,now=structuredClone(energy),i=index;
 // Recheck the immutable complete night ledger ONCE per synchronous replay,
 // not for every individual Qi receipt. Never persist this across turns:
 // a later world day or edited history must receive a fresh full audit.
 const checkedHistory={offscreen:false,witnessed:false};
 if(!rows.length)return {energy:now,index:i,end};
 // Each receipt must have an original independent source: either an
 // actually witnessed safe eight-hour sleep or the already source-sealed
 // original off-screen personal night. Merely advancing time grants none.
 for(;i<rows.length;i++){
  const row=rows[i],q=row?.source;
  if(!q||row.seal!==hash(q)||!good(q.completedMinute))return null;
  // Exact shared-clock contact intervals may legitimately finish within
  // the same minute. Keep the old strict ordering for all original rows.
  if(s.mechanicsVersion===2&&q.origin==='source-earned-independent-tactical-qi-contact-v2'){
   const Qi=require('../rules/independent-original-qi-strike'),Clock=require('../rules/shared-world-clock'),Q=require('../rules/typed-quantity');
   const w=q.decision?.source?.window?.interval,prev=rows[i-1]?.source;
   if(!w||!good(w.end?.minute))return null;
   if(w.start.minute>=limit)break;
   if(w.end.minute>limit||w.end.minute===limit&&w.end.subMinute?.value!=='0')return null;
   const previousPoint=prev?.origin===Qi.CANDIDATE_CONTACT?prev.decision?.source?.window?.interval?.end:null;
   // A later original training session may have advanced the integer
   // boundary since the previous contact receipt. Never bypass that work
   // by blindly selecting the earlier fractional endpoint.
   const previousCeiling=previousPoint?previousPoint.minute+(previousPoint.subMinute?.value==='0'?0:1):null;
   const before=previousPoint&&previousCeiling===end?previousPoint:{minute:end,subMinute:Q.make('elapsed','0')};
   let next;try{next=Qi.replayCandidateContact(s,p,row,owner,now,before);}catch{return null;}
   if(!next)return null;
   now=next;end=w.end.minute+(w.end.subMinute.value==='0'?0:1);continue;
  }
  if(i>0&&q.completedMinute<=rows[i-1]?.source?.completedMinute)return null;
  if(q.completedMinute>=limit)break;
  if(s.mechanicsVersion===2&&q.origin==='candidate-independent-meridian-scoped-circulation-v1'){
   const next=require('../rules/independent-meridian-circulation').replay(s,p,row,owner,now,end);if(!next)return null;now=next;end=q.completedMinute;continue;
  }
  // Candidate early owners allow only actual nights, not unadapted
  // v1 technique, profession, or cross-system energy changes.
  if(s.mechanicsVersion===2&&['awakening','gates','sea','web','advanced'].includes(owner)&&
   (q.origin!==ORIGIN||q.completedMinute-480<end))return null;
  if(q.origin==='source-owned-independent-professional-energy-v1'){
   if(!require('../rules/independent-original-civic-practice').validEnergy(s,p,row,'qi',owner,now.currentQi,now.maxQi,end))return null;
   now.currentQi=q.after;end=q.completedMinute;continue;
  }
  if(q.origin==='source-earned-independent-qi-mana-coherence-v1'){
   const next=require('../rules/independent-original-cross-coherence').validQi(s,p,row,owner,now,end);
   if(!next)return null;
   now=next;end=q.completedMinute;continue;
  }
  if(q.origin==='source-earned-independent-original-qi-strike-combat-v1'){
   const next=require('../rules/independent-original-qi-strike').replayStrike(s,p,row,owner,now,end);
   if(!next)return null;
   now=next;end=q.completedMinute;continue;
  }
  if(q.origin==='source-earned-independent-original-qi-strike-study-v1'){
   const next=require('../rules/independent-original-qi-strike').replayStudy(s,p,row,owner,now,end);
   if(!next)return null;
   now=next;end=q.completedMinute;continue;
  }
  if(rows.slice(0,i).some(x=>x.source.origin===ORIGIN&&
   x.source.completedDay===q.completedDay))return null;
  if(q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.individualOriginHash!==p.originHash||
   q.originalCombatEntrySeal!==
    s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !verifiedNight(s,p,q,checkedHistory)||
   q.completedMinute<=end||q.completedMinute>s.world.minutes||
   q.originalRecoveryOwner!=='rules/unified.js:sleep'||
   q.noSecondWorldTickOrUnlearnedPower!==true||
   JSON.stringify(q.energyBefore)!==JSON.stringify(now))
   return null;
  const recovered=restoredFor(s,p,now);
  if(recovered<=0||q.restoredQi!==recovered)return null;
  now.currentQi+=recovered;
  if(JSON.stringify(q.energyAfter)!==JSON.stringify(now))return null;
  end=q.completedMinute;
 }
 return {energy:now,index:i,end};
}
function verifiedNight(s,p,q,checkedHistory=null){
 if(!q||!['offscreen','witnessed'].includes(q.sourceKind)||
  typeof q.originalNightSeal!=='string'||q.originalNightSeal.length!==64||
  !good(q.completedDay)||!good(q.completedMinute)||
  (q.sourceKind==='offscreen'&&
   q.completedMinute!==q.completedDay*1440)||
  (q.sourceKind==='witnessed'&&
   (q.completedMinute<q.completedDay*1440||
    q.completedMinute>q.completedDay*1440+90)))return false;
 try{
  if(q.sourceKind==='offscreen'){
   const Offscreen=require('./independent-original-power-days');
   if(!checkedHistory?.offscreen){
    if(!Offscreen.verifyNights(s,p))return false;
    if(checkedHistory)checkedHistory.offscreen=true;
   }
   const row=(p.originalOffscreenCombatNights||[]).find(x=>
    x.seal===q.originalNightSeal);
   // The original physical-night owner retains a rolling 480-night ledger.
   // A Qi restoration must survive that ledger ageing out only when its
   // complete ORIGINAL night source was retained in the restoration receipt
   // and still passes the same original verified-night rules.
   if(q.originalNightSource!==undefined&&
    hash(q.originalNightSource)!==q.originalNightSeal)return false;
   if(!row&&!q.originalNightSource)return false;
   if(!row&&!Offscreen.verifyNights(s,p,[{
    source:q.originalNightSource,seal:q.originalNightSeal
   }]))return false;
   const source=row?.source||q.originalNightSource;
   return !!source&&hash(source)===q.originalNightSeal&&
    source.actorId===p.actorId&&
    source.completedDay===q.completedDay&&
    source.endMinute===q.completedMinute&&
    source.noAdditionalPlayerTimeOrFreePower===true;
  }
  const Health=require('../rules/unified');
  if(!checkedHistory?.witnessed){
   if(!Health.verifyNpcNightHistory(s,p.actorId))return false;
   if(checkedHistory)checkedHistory.witnessed=true;
  }
  const row=(p.originalOvernightRestDecisions||[]).find(x=>
   x.sourceHash===q.originalNightSeal);
  return !!row&&row.sourceHash===hash(row.source)&&
   row.source.actorId===p.actorId&&
   row.source.accepted===true&&row.result?.accepted===true&&
   row.result.elapsedMinutes===480&&
   row.result.endedMinute===q.completedMinute&&
   row.result.originalCombatEntrySeal===q.originalCombatEntrySeal;
 }catch{return false;}
}
function recover(s,p,night,sourceKind){
 const selected=active(p,s.mechanicsVersion===2);
 if(!selected)return null;
 const [kind,state]=selected,energy=state.energy;
 if(!energy||!good(energy.maxQi)||!good(energy.currentQi)||
  energy.currentQi>energy.maxQi)
  throw Error('Original independent Meridian Qi capacity is not valid');
 if(energy.currentQi===energy.maxQi)return null;
 const stamp=sourceKind==='offscreen'?{
  originalCombatEntrySeal:s.table.combatants['npc_'+p.id].npcOrigin.seal,
  sourceKind,originalNightSeal:night?.seal,
  completedDay:night?.source?.completedDay,
  completedMinute:night?.source?.endMinute
 }:sourceKind==='witnessed'?{
  originalCombatEntrySeal:s.table.combatants['npc_'+p.id].npcOrigin.seal,
  sourceKind,originalNightSeal:night?.sourceHash,
  completedDay:Math.floor((night?.result?.endedMinute??-1)/1440),
  completedMinute:night?.result?.endedMinute
 }:null;
 if(!verifiedNight(s,p,stamp))
  throw Error('Only the actor\'s verified personal completed night can restore Qi');
 const owner={
  awakening:'./independent-meridian-ladder',
  gates:'./independent-meridian-gates',
  sea:'./independent-meridian-sea',
  web:'./independent-meridian-web',
  advanced:'./independent-meridian-advanced'}[kind];
 const verify=require(owner).verify;
 if(!verify(s,p))throw Error('Pre-rest Meridian source no longer replays');
 const rows=state.rests||[];
 if(rows.length>=480||rows.some(x=>x.source?.origin===ORIGIN&&(
   x.source?.originalNightSeal===stamp.originalNightSeal||
   x.source?.completedMinute===stamp.completedMinute||
   x.source?.completedDay===stamp.completedDay)))
  throw Error('Duplicate or unreconciled Meridian rest is not permitted');
 const before=structuredClone(energy),after=structuredClone(energy),
  restored=restoredFor(s,p,energy);
 after.currentQi+=restored;
 const q={origin:ORIGIN,actorId:p.actorId,
  individualOriginHash:p.originHash,
  originalCombatEntrySeal:
   s.table.combatants['npc_'+p.id].npcOrigin.seal,
  sourceKind:stamp.sourceKind,
  originalNightSeal:stamp.originalNightSeal,
  ...(sourceKind==='offscreen'?{
   originalNightSource:structuredClone(night.source)}:{}),
  completedDay:stamp.completedDay,
  completedMinute:stamp.completedMinute,
  restoredQi:restored,energyBefore:before,energyAfter:after,
  originalRecoveryOwner:'rules/unified.js:sleep',
  noSecondWorldTickOrUnlearnedPower:true};
 rows.push({source:q,seal:hash(q)});
 // The live account must never alias a sealed historical energy snapshot.
 state.rests=rows;state.energy=structuredClone(after);
 try{if(!verify(s,p))throw Error('Evidenced Meridian night Qi failed exact source replay');}
 catch(e){if(s.mechanicsVersion===2){rows.pop();state.energy=energy;if(!rows.length)delete state.rests;}throw e;}
 return {restoredQi:restored,originalNightSeal:stamp.originalNightSeal,
  noAdditionalPlayerTime:true,privateToGM:true};
}
function afterNight(s,p,night){return recover(s,p,night,'offscreen');}
function afterWitnessedNight(s,p,night){
 return recover(s,p,night,'witnessed');
}
// Historical teaching validates the exact successful circulation prefix,
// not the author's unrelated later actions (which may involve the learner).
function circulationPrefix(record,seal){
 const rows=record?.rests;
 if(!Array.isArray(rows)||typeof seal!=='string')return null;
 const i=rows.findIndex(x=>x.seal===seal),q=rows[i]?.source;
 return i>=0&&q?.origin==='candidate-independent-meridian-scoped-circulation-v1'&&q.scope?.application==='qi-strike'&&q.accepted===true&&q.check?.success===true?rows.slice(0,i+1):null;
}
module.exports={circulationPrefix,ORIGIN,RECOVER,active,replayUntil,verifiedNight,afterNight,
 afterWitnessedNight};
