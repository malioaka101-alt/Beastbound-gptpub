'use strict';
// Retained personal perception on the actual early/Thread/Lattice reserve.
// The elapsed private day, formation and historical skill are mandatory.
const Crypto=require('node:crypto'),Core=require('./core'),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ORIGIN='candidate-independent-retained-early-soul-perception-v1',end=q=>q.completedMinute??q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
const spec=(p,rank,phase)=>require('./first-stage-senses').ownSoulPerceptionSpec(p.mechanicalFoundation.baselineAttributes.wis,rank,phase===2,p.mechanicalFoundation.congenitalPhenotype);
function validRow(s,p,row,state){
 const q=row?.source,b=s.table?.combatants?.['npc_'+p.id],x=q?.offscreenOpportunity;
 if(!q||s.mechanicsVersion!==2||q.origin!==ORIGIN||row.seal!==hash(q)||q.system!=='soul'||q.kind!=='perception'||
  q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.foundationSeal!==p.mechanicalFoundation.seal||q.combatSeal!==b?.npcOrigin?.seal||
  q.owner!==state.owner||q.phase!==state.phase||q.formationSeal!==state.formationSeal||![1,2].includes(q.phase)||
  !Number.isSafeInteger(q.day)||q.day<=state.lastDay||q.minute!==q.day*1440+600||q.minute<state.lastEnd||
  q.completedMinute!==q.minute+q.actualMinutes||q.completedMinute>s.world.minutes||s.world.minutes<(q.day+1)*1440||
  !x||x.privatePhysicalSite!==q.site||!eq(x.originalShiftProof,q.shift)||q.originalSceneHash!==hash(x)||q.witnessHash!==q.originalSceneHash||
  q.witness!==undefined||!require('../world/independent-original-power-days').verifyEvidence(s,p,q)||
  !require('../world/person-presence').historicalEmergentShift(p,q.shift,q.site,q.minute)||
  !require('../world/lived-places').location(s,q.site)||q.noOtherIdentityAccess!==true||q.noStructuralAdvancement!==true||
  q.skillBefore!==undefined||q.skillAfter!==undefined||q.reserveBefore!==state.reserve||q.capacity!==state.capacity||
  q.personality!==p.personality||!Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  q.chance!==require('./independent-original-discipline-preparation').chance({personality:q.personality,fatigue:q.fatigue})||
  !Number.isSafeInteger(q.rngBefore)||q.rngBefore<1||q.rngBefore>0xffffffff||
  !Number.isSafeInteger(q.staminaBefore)||q.staminaBefore<1||q.staminaAfter!==q.staminaBefore||
  !eq(q.woundsBefore,[0,0,0])||!eq(q.woundsAfter,q.woundsBefore))return false;
 if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.day*1440,(q.day+1)*1440))return false;
 const rank=require('./independent-candidate-skills').at(p,'soul',q.minute).rank,sp=spec(p,rank,q.phase),
  rng={rngState:q.rngBefore},choice=Core.die(rng,100),accepted=choice<=q.chance,
  check=accepted?Core.resolvedCheck(Core.die(rng,20),sp.modifier,sp.dc,false):null;
 return q.candidateSkillRank===rank&&state.reserve>=sp.reserveCost&&q.plannedMinutes===sp.minutes&&q.choice===choice&&q.accepted===accepted&&
  eq(q.check,check)&&q.rngAfter===rng.rngState&&q.actualMinutes===(accepted?sp.minutes:5)&&
  q.reserveAfter===state.reserve-(accepted?sp.reserveCost:0)&&q.ownPatternObserved===!!check?.success;
}
function account(s,p){
 const early=p.originalEarlyDisciplinePreparation?.soul,first=p.originalFirstPowerMilestones?.soul,t=p.originalSoulThreadTwo,l=p.originalSoulLatticeThree;
 if(!early||!first||first.phase!==1||l?.formed||p.originalSoulHigherArchitecture)return null;
 const root=early.sessions.find(x=>x.seal===first.originalSourceHash&&x.source.outcome==='breakthrough');
 if(!root)return null;
 const thread=t?.sessions.find(x=>x.source.origin==='source-earned-independent-original-soul-threading-phase-two-v1'&&x.source.completedAfter===true);
 if(t?.completed&&!thread)return null;
 if(l||t){
  const r=l||t,owner=l?'lattice':'thread',phase=t.completed?2:1;
  if(!r.sessions.length)return null;
  return {r,rows:r.sessions,key:'sessions',target:r,balanceKey:'reserveRemaining',state:{owner,phase,formationSeal:thread?.seal??root.seal,reserve:r.reserveRemaining,capacity:r.maxReserve,lastDay:r.lastAttemptDay,lastEnd:end(r.sessions.at(-1).source)}};
 }
 return {r:early,rows:early.soulRests||[],key:'soulRests',target:first,balanceKey:'soulReserve',
  state:{owner:'early',phase:1,formationSeal:root.seal,reserve:first.soulReserve,capacity:first.maxSoulReserve,lastDay:Math.max(early.lastAttemptDay,early.soulRests?.findLast(x=>x.source.origin===ORIGIN)?.source.day??-1),lastEnd:early.soulRests?.length?end(early.soulRests.at(-1).source):end(root.source)}};
}
function afterDaily(s,ctx){
 const p=ctx.actor,b=ctx.body,day=ctx.workDay,minute=day*1440+600,Skills=require('./independent-candidate-skills'),Early=require('./independent-original-discipline-preparation');
 if(s.mechanicsVersion!==2||s.world.minutes!==(day+1)*1440||ctx.dailyActivity?.action!=='practice'||ctx.dailyActivity?.focus!=='soul'||
  ctx.condition?.workAndOrdinaryPracticeBlocked||b?.status!=='ok'||b.stamina<1||!eq(b.wounds,[0,0,0])||
  Early.candidateUsedDay(p)>=day||!Skills.verifySources(s,p))return null;
 const a=account(s,p),state=a?.state;
 if(!state||state.lastDay>=day||state.lastEnd>minute||a.rows.length>=480||!Skills.timeline(p).available(minute,minute+6))return null;
 const rank=Skills.at(p,'soul',minute).rank,sp=spec(p,rank,state.phase);
 if(state.reserve<sp.reserveCost)return null;
 const x=require('../world/independent-original-power-days').opportunityEvidence(ctx,'soul'),h=hash(x),rng={rngState:p.rngState},chance=Early.chance(p),choice=Core.die(rng,100),accepted=choice<=chance,
  check=accepted?Core.resolvedCheck(Core.die(rng,20),sp.modifier,sp.dc,false):null,actualMinutes=accepted?sp.minutes:5;
 const q={origin:ORIGIN,system:'soul',kind:'perception',owner:state.owner,phase:state.phase,formationSeal:state.formationSeal,
  actorId:p.actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatSeal:b.npcOrigin.seal,
  site:ctx.site,day,minute,shift:structuredClone(ctx.originalShift),offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,witnessHash:h,
  plannedMinutes:sp.minutes,actualMinutes,completedMinute:minute+actualMinutes,candidateSkillRank:rank,
  reserveBefore:state.reserve,capacity:state.capacity,reserveAfter:state.reserve-(accepted?sp.reserveCost:0),
  staminaBefore:b.stamina,staminaAfter:b.stamina,woundsBefore:[...b.wounds],woundsAfter:[...b.wounds],
  personality:p.personality,fatigue:p.fatigue,chance,choice,accepted,check,rngBefore:p.rngState,rngAfter:rng.rngState,
  ownPatternObserved:!!check?.success,noOtherIdentityAccess:true,noStructuralAdvancement:true};
 const row={source:q,seal:hash(q)};
 if(a.rows.some(x=>x.source.witnessHash===h)||!validRow(s,p,row,state))return null;
 const oldRows=a.r[a.key],oldDay=a.r.lastAttemptDay;
 try{
  a.rows.push(row);a.r[a.key]=a.rows;a.target[a.balanceKey]=q.reserveAfter;
  if(state.owner!=='early')a.r.lastAttemptDay=day;p.rngState=q.rngAfter;
  if(!Skills.verifySources(s,p))throw Error('Original early Soul perception failed reserve replay');
 }catch(e){
  if(a.rows.at(-1)===row)a.rows.pop();if(oldRows===undefined)delete a.r[a.key];else a.r[a.key]=oldRows;
  a.target[a.balanceKey]=q.reserveBefore;a.r.lastAttemptDay=oldDay;p.rngState=q.rngBefore;throw e;
 }
 return {kind:'original-own-soul-perception',system:'soul',phase:state.phase,independentlyAccepted:accepted,completed:q.ownPatternObserved,
  actualReserveSpent:q.reserveBefore-q.reserveAfter,noAdditionalTime:true,noOtherIdentityAccess:true,noPlayerKnowledge:true};
}
module.exports=Object.freeze({ORIGIN,validRow,afterDaily});
