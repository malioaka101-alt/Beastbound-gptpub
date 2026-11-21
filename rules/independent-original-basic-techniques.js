'use strict';
// Original basic self-study, resolved on genuinely chosen individual study
// days. The existing Arcane journal owns both the study and actual Mana.
const Crypto=require('node:crypto'),Core=require('./core'),Build=require('./build'),
 Self=require('./self-taught-basic-techniques'),Combat=require('./combat'),
 Places=require('../world/lived-places');
const ORIGIN='source-earned-independent-original-basic-arcane-study-v1',
 IDS=['arcane_spark','arcane_ward'],OWNERS=['second','matrix','higher'],
 KEYS={second:'originalArcaneCircleTwo',matrix:'originalArcaneMatrix',higher:'originalArcaneHigherArchitecture'},
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rows(p,through='higher'){
 const out=[];
 for(const owner of OWNERS){
  out.push(...(p?.[KEYS[owner]]?.sessions||[]).filter(x=>x.source?.origin===ORIGIN));
  if(owner===through)break;
 }
 return out;
}
function plan(history,day,dailySeed){
 const last=history.at(-1)?.source;
 if(last&&last.day>=day)return null;
 if(last&&last.studyDay<Self.DAYS)return {techniqueId:last.techniqueId,studyDay:last.studyDay+1};
 const choices=IDS.filter(id=>{
  const prior=history.filter(x=>x.source.techniqueId===id&&x.source.studyDay===Self.DAYS);
  return !prior.some(x=>x.source.check?.success)&&(!prior.length||day-prior.at(-1).source.day>=6);
 });
 if(!choices.length||!int(dailySeed,1,4294967295))return null;
 return {techniqueId:choices[dailySeed%choices.length],studyDay:1};
}
function formula(id){
 const form=id==='arcane_spark'?require('./arcane-spark').FORM:id==='arcane_ward'?require('./arcane-ward').FORM:null;
 if(!form)throw Error('Only existing original basic Arcane forms');
 const spec=Build.spellCost(form),t=Self.TYPES[id];
 if(spec.minCircle!==1||spec.mana!==t.energyCost||spec.castingDC!==12)throw Error('Original technique source mismatch');
 return {form,spec,t};
}
function dailyValid(s,p,q){
 const daily=q.dailyActivity,off=q.offscreenOpportunity;
 if(!daily||daily.origin!=='independent-person-daily-life-v1'||
  daily.actorId!==p.actorId||daily.identityHash!==p.originHash||
  daily.day!==q.day+1||daily.action!=='study'||daily.focus!=='arcane'||
  !int(daily.rngBefore,1,4294967295)||!int(daily.rngAfter,1,4294967295)||
  hash(daily)!==off?.independentDailySourceHash)return false;
 const rng={rngState:daily.rngBefore};
 Core.die(rng,100);Core.die(rng,100);Core.die(rng,100);
 return rng.rngState===daily.rngAfter&&
  require('../world/independent-original-power-days').verifyStudyEvidence(s,p,q)&&
  Places.location(s,off.privatePhysicalSite)?.biome==='settlement';
}
function practical(p,id,roll,penalty){
 const {t}=formula(id),modifier=Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)-penalty,
  margin=roll+modifier+Core.naturalAdjustment(roll)-t.dc;
 return {roll,modifier,dc:t.dc,margin,degree:Core.degree(margin),success:margin>=0};
}
function verifyRow(s,p,row,owner,stage,mana,capacity,previousEnd,history){
 const q=row?.source;
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
  q.individualOriginHash!==p.originHash||q.system!=='arcane'||q.owner!==owner||
  q.originalFirstCircleSourceHash!==p.originalArcaneCore?.originalCircleOneSourceHash||
  q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
  q.stage!==stage||!int(stage,1,9)||q.manaBefore!==mana||q.capacity!==capacity||
  !int(mana,0,capacity)||!int(q.day)||
  q.startMinute!==q.day*1440+600||q.startMinute<previousEnd||
  q.actualMinutes!==120||q.endMinute!==q.startMinute+q.actualMinutes||q.endMinute>s.world.minutes||
  !dailyValid(s,p,q)||!IDS.includes(q.techniqueId)||q.noAutomaticStageOrSkillRank!==true||
  !int(q.rngBefore,1,4294967295)||!int(q.rngAfter,1,4294967295)||
  !int(q.staminaBefore,1)||!int(q.maxStaminaAtAttempt,q.staminaBefore)||
  !int(q.woundPenalty,0,1)||!eq(q.woundsBefore,[0,0,0]))return false;
 const expected=plan(history,q.day,q.dailyActivity.rngAfter);
 if(!expected||expected.techniqueId!==q.techniqueId||expected.studyDay!==q.studyDay)return false;
 const {t}=formula(q.techniqueId),final=q.studyDay===Self.DAYS,
  rng={rngState:q.rngBefore},check=final?practical(p,q.techniqueId,Core.die(rng,20),q.woundPenalty):null;
 const cost=final?t.energyCost:0,fatigue=check?.degree==='severe failure'?1:0;
 return mana>=cost&&q.manaSpent===cost&&q.manaAfter===mana-cost&&
  q.staminaAfter===q.staminaBefore-fatigue&&q.rngAfter===rng.rngState&&
  eq(q.check,check)&&q.learned===!!check?.success;
}
function afterDaily(s,ctx){
 const p=ctx.actor,body=ctx.body;
 if(ctx.dailyActivity.action!=='study'||ctx.dailyActivity.focus!=='arcane'||
  !ctx.life.interests.includes('arcane')||ctx.loc.biome!=='settlement'||
  ctx.condition.workAndOrdinaryPracticeBlocked||p.originalArcaneCore?.circles!==1||
  !p.originalArcaneCircleTwo||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  require('./independent-original-higher-architectures').usedDay(p,ctx.workDay))return null;
 const v=require('./independent-arcane-external-mana').current(s,p);
 if(!v||v.stage<1)return null;
 const r=p[KEYS[v.owner]],last=r.sessions.at(-1)?.source,start=ctx.workDay*1440+600,end=start+120,
  previousEnd=last?(last.endMinute??((last.startMinute??last.minute)+last.actualMinutes)):0,
  history=rows(p),next=plan(history,ctx.workDay,ctx.dailyActivity.rngAfter);
 if(!next||!int(previousEnd,0,start)||r.sessions.length>=(v.owner==='higher'?960:480))return null;
 const {t}=formula(next.techniqueId),final=next.studyDay===Self.DAYS,cost=final?t.energyCost:0;
 if(v.mana<cost||body.stamina<1)return null;
 const Offscreen=require('../world/independent-original-power-days'),e=Offscreen.opportunityEvidence(ctx,'arcane'),
  rngBefore=p.rngState,staminaBefore=body.stamina,penalty=Combat.penalty(body),woundsBefore=[...body.wounds];
 let check=null;
 if(final){
  const oldLog=s.log.slice();
  try{
   const actual=Core.check(s,{modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)-penalty,
    dc:t.dc,label:'Independent original '+next.techniqueId+' practical',independentRngOwner:p,privateDisplay:true});
   check=practical(p,next.techniqueId,actual.roll,penalty);
   if(check.degree==='severe failure')body.stamina=Math.max(0,body.stamina-1);
  }finally{s.log.splice(0,s.log.length,...oldLog);}
 }
 const source={origin:ORIGIN,actorId:p.actorId,system:'arcane',owner:v.owner,stage:v.stage,
  individualOriginHash:p.originHash,originalFirstCircleSourceHash:p.originalArcaneCore.originalCircleOneSourceHash,
  originalCombatEntrySeal:body.npcOrigin.seal,originalShiftHash:ctx.originalShiftHash,originalSceneHash:hash(e),offscreenOpportunity:e,
  dailyActivity:structuredClone(ctx.dailyActivity),day:ctx.workDay,startMinute:start,endMinute:end,actualMinutes:120,
  techniqueId:next.techniqueId,studyDay:next.studyDay,rngBefore,rngAfter:p.rngState,
  manaBefore:v.mana,capacity:v.capacity,manaSpent:cost,manaAfter:v.mana-cost,
  staminaBefore,maxStaminaAtAttempt:body.maxStamina,woundPenalty:penalty,woundsBefore,staminaAfter:body.stamina,
  check,learned:!!check?.success,noAutomaticStageOrSkillRank:true};
 const row={source,seal:hash(source)};
 if(!verifyRow(s,p,row,v.owner,v.stage,v.mana,v.capacity,previousEnd,history))
  throw Error('Original independent Arcane course failed source replay');
 r.sessions.push(row);
 if(v.owner!=='higher')r.manaRemaining=source.manaAfter;
 require('./independent-arcane-external-mana').current(s,p);
 return {kind:'original-basic-technique-study',system:'arcane',techniqueId:next.techniqueId,
  studyDay:next.studyDay,actualOriginalCheck:final,learned:source.learned,actualManaSpent:cost,originalSourceHash:row.seal,noPlayerKnowledge:true};
}
function privateStatus(s,p){
 const v=require('./independent-arcane-external-mana').current(s,p);
 if(!v)return [];
 return rows(p).filter(x=>x.source.studyDay===Self.DAYS&&x.source.learned).map(x=>({
  techniqueId:x.source.techniqueId,originalSourceHash:x.seal,learnedAtMinute:x.source.endMinute,
  acquiredAtCircle:x.source.stage,privateToGM:true}));
}
function profile(s,p,id){
 const learned=privateStatus(s,p).find(x=>x.techniqueId===id),v=require('./independent-arcane-external-mana').current(s,p);
 if(!learned||!v)throw Error('No verified originally learned independent Arcane form');
 const {form,spec}=formula(id),capacity=Build.arcaneProfile(v.stage);
 if(capacity.maxComplexity<spec.complexity||capacity.loadTolerance<spec.load||v.mana<spec.mana)
  throw Error('Actual Arcane capacity and Mana are required');
 return {techniqueId:id,source:learned.originalSourceHash,route:'independent',
  modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2),
  castingDC:spec.castingDC,manaCost:spec.mana,
  ...(id==='arcane_spark'?{damage:form.damage,offM:form.magnitude,nonlethal:true}:{wardSteps:3,wardMagnitude:form.magnitude}),
  noAutomaticCombatAction:true};
}
module.exports={ORIGIN,rows,plan,formula,practical,verifyRow,afterDaily,privateStatus,profile};
