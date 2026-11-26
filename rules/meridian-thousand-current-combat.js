'use strict';
// Prospective VIII: one paid secondary return within the existing
// four-second First-Gate contact, not a second action or attack.
const Crypto=require('node:crypto'),T=require('./meridian-thousand-current'),Q=require('./typed-quantity');
const ORIGIN='candidate-thousand-current-single-contact-routing-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function snapshot(s){
 const p=s.player,b=s.table.combatants.player;
 return {flow:p.meridian.flow,maxStamina:b.maxStamina,baseModifier:Math.floor((p.attributes.wis-10)/2)+2*p.skills.cultivation.rank};
}
function request(d){
 const x=d?.thousandCurrentRouting;
 if(!x||Object.keys(x).sort().join('|')!=='actualParallelDeliveryObservation|noSecondContactOrTechnique|supportBranch'||
  !['middle','high'].includes(x.supportBranch)||!prose(x.actualParallelDeliveryObservation)||x.noSecondContactOrTechnique!==true||
  ['personalVariation','preparedBurst','chargeOperation','localQiAmplification','independentQiContactOpportunity','independentArcaneContactOpportunity','partnerInterpositionWitness','materialTechniqueTarget'].some(k=>d[k]!==undefined))
  throw Error('One witnessed compatible Thousand-Current contact delivery required');
 return x;
}
// Read closed tactical receipts without recursively replaying the archive.
// The original archive owner independently verifies each actual action.
function episodes(archive,minute){
 const result=[];
 for(const row of archive){
  const q=row.source,rs=q.battle?.tacticalActions?.rows??[];
  if(!rs.some(x=>x.source?.result?.thousandCurrentRouting!==undefined||x.source?.witness?.details?.thousandCurrentRouting!==undefined)||q.finished>minute)continue;
  if(row.seal!==hash(q)||!int(q.started,0,minute)||!int(q.finished,q.started,minute))throw Error('Original Thousand-Current combat archive required');
  let first=null,last=null;
  for(const r of rs){
   const d=r.source?.witness?.details,x=r.source?.result?.thousandCurrentRouting;
   if(d?.thousandCurrentRouting===undefined&&x===undefined)continue;
   const v=x?.source;
   if(!v||x.seal!==hash(v)||r.seal!==hash(r.source)||v.origin!==ORIGIN||!int(v.heatBefore,0,18)||v.heatAdded!==4||
    v.heatAfter!==v.heatBefore+4||!int(v.thermalLimit,v.heatAfter,18)||last&&(last.phenotypeSeal!==v.phenotypeSeal||last.heatAfter!==v.heatBefore))
    throw Error('Original Thousand-Current combat thermal chain required');
   first??=v;last=v;
  }
  result.push({phenotypeSeal:first.phenotypeSeal,startMinute:q.started,completedMinute:q.finished,heatBefore:first.heatBefore,heatAfter:last.heatAfter});
 }
 return result;
}
function plan(phenotype,history,archive,started,prior,body,d,elapsed,qi,stamina,learnedSeal){
 const w=request(d),prep=T.strikePreparation(phenotype,history,started,w.supportBranch);
 if(!prep||!int(body?.flow,2,100000)||!int(body.baseModifier,-50,100)||!int(qi,5,100000)||
  typeof learnedSeal!=='string'||!/^[a-f0-9]{64}$/.test(learnedSeal))
  throw Error('Actually learned strike, own concurrent control and sufficient original Qi required');
 let heat=T.heatAt(history.filter(r=>r.source.completedMinute<=started),phenotype.seal,started,episodes(archive,started));
 for(const row of prior){
  const x=row.source.result?.thousandCurrentRouting;
  if(x===undefined){if(row.source.witness?.details?.thousandCurrentRouting!==undefined)throw Error('Missing original Thousand-Current action');continue;}
  if(x.seal!==hash(x.source)||x.source.phenotypeSeal!==phenotype.seal||x.source.heatBefore!==heat||x.source.heatAfter!==heat+4)
   throw Error('Original Thousand-Current tactical thermal sequence differs');
  heat=x.source.heatAfter;
 }
 const limit=T.thermalLimit(stamina,body.maxStamina,2);
 if(limit===null||heat+4>limit)throw Error('Insufficient actual Thousand-Current thermal headroom or Stamina');
 if(elapsed?.kind!=='elapsed')throw Error('Original contact elapsed time required');
 const source={origin:ORIGIN,phenotypeSeal:phenotype.seal,learnedSeal,parallelSeal:prep.parallelSeal,mappingSeals:prep.mappingSeals,
  supportBranch:w.supportBranch,branchDemands:[{branch:'lower',pressure:1},{branch:w.supportBranch,pressure:1}].sort((a,b)=>a.branch<b.branch?-1:1),
  witnessHash:hash(w),sourceEventElapsed:structuredClone(elapsed),expiresAfterAction:Q.add(elapsed,Q.make('elapsed',4000000n)),
  flow:body.flow,baseModifier:body.baseModifier,modifierDelta:2,extraQi:2,extraStamina:1,qiBefore:qi,qiAfter:qi-5,
  staminaBefore:stamina,maxStamina:body.maxStamina,staminaAfter:stamina-2,thermalLimit:limit,heatBefore:heat,heatAdded:4,heatAfter:heat+4,
  oneContactOnly:true,noExtraRollDamageOrReserve:true};
 return {source,seal:hash(source)};
}
function sources(s){
 const learned=require('./meridian-qi-strike').candidateLearned(s);
 if(s.mechanicsVersion!==2||!require('./congenital-origins').supportsCatalogue(s.campaign?.constitutionCatalogueVersion,8)||!learned)
  throw Error('Actual original learned Thousand-Current contact technique required');
 return {phenotype:require('./congenital-phenotype').playerProfile(s),history:require('./meridian-player-circulation').verify(s),learned};
}
function prepare(s,{intent,d,index,position,p,baseAbility}){
 if(intent!=='qi_strike'||s.battle?.mode!=='tactical-v2'||p.status!=='ok'||p.wounds.some(x=>x>0)||require('./combat').penalty(p)!==0||
  p.ward||p.candidateMeridianReinforcement||p.candidateBurstCharge||s.player.stamina!==p.stamina||s.player.conditions?.length||
  baseAbility.techniqueId!=='qi_strike'||baseAbility.qiCost!==3||baseAbility.damage!==8)
  throw Error('Actual healthy original one-contact constitutional routing required');
 const {phenotype,history,learned}=sources(s),f=s.battle,j=f.tacticalActions,started=f.tacticalOpening.source.started,body=j.initial.thousandCurrentBody;
 if(!eq(body,snapshot(s))||body.baseModifier!==baseAbility.modifier||learned.learnedAtMinute>started)
  throw Error('Original Thousand-Current battlefield body and learned source required');
 return plan(phenotype,history,s.table.tacticalEncounterHistory??[],started,j.rows.slice(0,index-1),body,d,position.elapsed,s.player.qi,p.stamina,learned.attemptSeal);
}
function verifyArchived(s,q,row,index,prefix,remainingQi){
 const r=row.source,j=q.battle.tacticalActions,d=r.witness.details,{phenotype,history,learned}=sources(s),
  before=index?j.rows[index-1].source.result.after.player:j.initial.bodies.player,body=j.initial.thousandCurrentBody;
 if(r.intent!=='qi_strike'||learned.learnedAtMinute>q.started||before.status!=='ok'||before.wounds.some(n=>n>0))
  throw Error('Archived Thousand-Current original contact condition required');
 const expected=plan(phenotype,history,prefix,q.started,j.rows.slice(0,index),body,d,d.elapsed,remainingQi,before.stamina,learned.attemptSeal),
  x=expected.source,a=r.result.playerAction?.originalAttack,tech=r.result.learnedTechnique;
 if(!eq(expected,r.result.thousandCurrentRouting)||tech?.techniqueId!=='qi_strike'||tech.actualResource!=='qi'||tech.resourceSpent!==5||tech.originalAuthoredDamage!==8||
  r.result.playerCost!==2||!a||a.total!==a.roll+x.baseModifier+x.modifierDelta||tech.hit!==a.hit||
  !eq(r.result.position.elapsed,x.expiresAfterAction)||r.result.after.player.stamina!==x.staminaAfter)
  throw Error('Archived Thousand-Current original contact resource, modifier or thermal source differs');
 return x;
}
// Independent use is chosen by the existing personal decision, not a
// caller requesting the extra modifier. The existing stationary, moving
// target and concurrent contact owners use the same paid two returns.
const INDEPENDENT='candidate-thousand-current-independent-contact-v1',
 CONTACT='source-earned-independent-tactical-qi-contact-v2';
function independentContacts(p){
 return ['originalMeridianGates','originalMeridianSea','originalMeridianWeb','originalMeridianAdvanced'].flatMap(k=>(p[k]?.rests??[]).filter(r=>r.source?.origin===CONTACT));
}
function independentEpisodes(p,minute,prior=independentContacts(p)){
 const groups=new Map();
 for(const row of prior){
  const q=row.source,v=q.constitutionalRouting,w=q.decision?.source?.window;
  if(v===undefined||q.completedMinute>minute)continue;
  if(row.seal!==hash(q)||v.origin!==INDEPENDENT||v.phenotypeSeal!==p.mechanicalFoundation?.congenitalPhenotype?.seal||
    q.actorId!==p.actorId||v.heatAdded!==4||!int(v.heatBefore,0,18)||v.heatAfter!==v.heatBefore+4||
    !int(v.thermalLimit,v.heatAfter,18)||!int(w?.profile?.minute,0,minute)||
    !int(q.completedMinute,w.profile.minute,minute)||!q.decision.source.accepted)
   throw Error('Original independent Thousand-Current heat source required');
  const old=groups.get(w.openingSeal);
  if(old){
   if(old.heatAfter!==v.heatBefore)throw Error('Independent consecutive contact heat differs');
   old.heatAfter=v.heatAfter;old.completedMinute=q.completedMinute;
  }else groups.set(w.openingSeal,{phenotypeSeal:v.phenotypeSeal,startMinute:w.profile.minute,completedMinute:q.completedMinute,heatBefore:v.heatBefore,heatAfter:v.heatAfter});
 }
 return [...groups.values()];
}
function independentRouting(p,history,window,decision,body,energy,prior=independentContacts(p)){
 const phenotype=p.mechanicalFoundation?.congenitalPhenotype,w=window,choice=decision.source;
 // Accepted predatory-threat or actual human-conflict contact. A
 // cautious individual may conserve resources; no forced cooperation.
 if(!(p.birthSource?.constitutionCatalogueVersion>=8)||T.anatomyMode(phenotype)!=='isolated'||!choice.accepted||!(choice.predatoryThreat||w.independentField===true)||
  choice.fatigue>=50||choice.personality==='reserved'||
  body.status!=='ok'||body.wounds.some(n=>n>0)||body.conditions?.length||body.ward||body.lingeringPenalty||
  !int(energy.currentQi,5,100000)||!int(energy.flow,2,100000))return null;
 const started=w.profile.minute,proof=['middle','high'].map(branch=>({branch,prep:T.strikePreparation(phenotype,history,started,branch)})).find(x=>x.prep);
 if(!proof)return null;
 const current=prior.filter(r=>r.source.decision?.source?.window?.openingSeal===w.openingSeal),
  earlier=prior.filter(r=>r.source.decision?.source?.window?.openingSeal!==w.openingSeal);
 let heat=T.heatAt(history.filter(r=>r.source.completedMinute<=started),phenotype.seal,started,independentEpisodes(p,started,earlier));
 for(const row of current){
  const v=row.source.constitutionalRouting;
  if(v!==undefined){if(row.seal!==hash(row.source)||v.heatBefore!==heat||v.heatAfter!==heat+4)throw Error('Original independent contact thermal sequence differs');heat=v.heatAfter;}
 }
 // Ordinary approach already costs one Stamina; assess thermal
 // headroom after the entire committed expense, not just circulation.
 const limit=T.thermalLimit(body.stamina-(w.approach?1:0),body.maxStamina,2);
 if(limit===null||heat+4>limit)return null;
 return {origin:INDEPENDENT,phenotypeSeal:phenotype.seal,parallelSeal:proof.prep.parallelSeal,mappingSeals:proof.prep.mappingSeals,
  supportBranch:proof.branch,learnedSeal:w.profile.source,extraQi:2,extraStamina:1,modifierDelta:2,thermalLimit:limit,heatBefore:heat,heatAdded:4,heatAfter:heat+4,
  noExtraContactOrRoll:true};
}
module.exports=Object.freeze({ORIGIN,snapshot,episodes,plan,prepare,verifyArchived,INDEPENDENT,independentContacts,independentEpisodes,independentRouting});
