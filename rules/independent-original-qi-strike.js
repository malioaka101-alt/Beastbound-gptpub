'use strict';
// First-Gate self-study uses the existing Meridian Qi owner and the same
// original twelve-day course, practical check, resource and fatigue law.
const Crypto=require('node:crypto'),C=require('./core'),Build=require('./build'),
 Self=require('./self-taught-basic-techniques'),Combat=require('./combat'),
 Night=require('../world/independent-meridian-night-qi');
const ORIGIN='source-earned-independent-original-qi-strike-study-v1',
 KEYS={gates:'originalMeridianGates',sea:'originalMeridianSea',
  web:'originalMeridianWeb',advanced:'originalMeridianAdvanced'},
 ID='qi_strike',T=Self.TYPES[ID],
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(n)&&n>=a&&n<=b,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rows(p){
 return Object.values(KEYS).flatMap(k=>(p?.[k]?.rests||[]).filter(x=>x.source?.origin===ORIGIN));
}
function nextDay(history,day){
 const last=history.at(-1)?.source;
 if(!last)return 1;
 if(last.day>=day||last.learned)return null;
 if(last.studyDay<Self.DAYS)return last.studyDay+1;
 return day-last.day>=6?1:null;
}
function practical(p,roll,penalty){
 const modifier=Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)-penalty,
  margin=roll+modifier+C.naturalAdjustment(roll)-T.dc;
 return {roll,modifier,dc:T.dc,margin,degree:C.degree(margin),success:margin>=0};
}
function endOf(q){return (q?.completedMinute??q?.endMinute??(q?.startMinute+q?.actualMinutes))||0;}
function lastEnd(r){
 return Math.max(endOf((r.sessions||r.attempts||[]).at(-1)?.source),
  endOf(r.rests?.at(-1)?.source));
}
function gate(p){
 const g=p?.originalMeridianGates?.gates?.[0];
 return p?.originalMeridianLadder?.primaryMapped===12&&g?.number===1&&g.band==='Lower'&&
  ['Sound','Perfect','Flawed'].includes(g.quality)?g:null;
}
function available(s,p){
 const g=gate(p),selected=Night.active(p);
 if(!g||!selected)return null;
 const [owner,r]=selected;
 if(!require('../world/independent-meridian-'+owner).verify(s,p))
  throw Error('Original independent Meridian Qi history failed replay');
 return {g,owner,r};
}
function dailyValid(s,p,q){
 const d=q.dailyActivity,x=q.offscreenOpportunity;
 if(!d||!x||d.origin!=='independent-person-daily-life-v1'||
  d.actorId!==p.actorId||d.identityHash!==p.originHash||d.day!==q.day+1||
  d.action!=='study'||d.focus!=='meridian'||hash(d)!==x.independentDailySourceHash||
  !int(d.rngBefore,1,0xffffffff)||!int(d.rngAfter,1,0xffffffff))return false;
 const rng={rngState:d.rngBefore};C.die(rng,100);C.die(rng,100);C.die(rng,100);
 return rng.rngState===d.rngAfter&&
  require('../world/independent-original-power-days').verifyStudyEvidence(s,p,q)&&
  require('../world/lived-places').location(s,x.privatePhysicalSite)?.biome==='settlement';
}
function replayStudy(s,p,row,owner,energy,previousEnd){
 const q=row?.source,g=gate(p),body=s.table?.combatants?.['npc_'+p.id];
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.system!=='meridian'||q.techniqueId!==ID||
  !owner||q.owner!==owner||!g||q.gateSource!==g.sourceHash||q.day<=g.day||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
  !body?.npcOrigin||q.originalCombatEntrySeal!==body.npcOrigin.seal||
  !int(q.day)||q.completedDay!==q.day||q.startMinute!==q.day*1440+600||
  q.startMinute<previousEnd||q.actualMinutes!==120||q.completedMinute!==q.startMinute+120||
  q.completedMinute>s.world.minutes||!dailyValid(s,p,q)||
  !int(q.rngBefore,1,0xffffffff)||!int(q.rngAfter,1,0xffffffff)||
  !int(q.woundPenalty,0,1)||!int(q.staminaBefore,1)||!eq(q.woundsBefore,[0,0,0])||
  !eq(q.energyBefore,energy))return null;
 const history=rows(p).filter(x=>x.source.completedMinute<q.completedMinute);
 const same=rows(p).filter(x=>x.source.day===q.day);
 if(same.length>1||nextDay(history,q.day)!==q.studyDay)return null;
 const rng={rngState:q.rngBefore},final=q.studyDay===Self.DAYS,
  check=final?practical(p,C.die(rng,20),q.woundPenalty):null,
  cost=final?T.energyCost:0,after={...energy,currentQi:energy.currentQi-cost};
 if(energy.currentQi<cost||q.qiSpent!==cost||!eq(q.energyAfter,after)||
  !eq(q.check,check)||q.rngAfter!==rng.rngState||q.learned!==!!check?.success||
  q.staminaAfter!==q.staminaBefore-(check?.degree==='severe failure'?1:0))return null;
 return after;
}
function afterDaily(s,ctx){
 const p=ctx.actor,b=ctx.body;
 if(ctx.dailyActivity.action!=='study'||ctx.dailyActivity.focus!=='meridian'||
  !ctx.life.interests.includes('meridian')||ctx.loc.biome!=='settlement'||
  ctx.condition.workAndOrdinaryPracticeBlocked||b.status!=='ok'||b.stamina<1||
  b.wounds.some(x=>x!==0)||
  require('./independent-original-higher-architectures').usedDay(p,ctx.workDay))return null;
 const v=available(s,p);
 if(!v||ctx.workDay<=v.g.day)return null;
 const {owner,r,g}=v,day=ctx.workDay,startMinute=day*1440+600,
  studyDay=nextDay(rows(p),day),final=studyDay===Self.DAYS,cost=final?T.energyCost:0;
 if(!studyDay||lastEnd(r)>startMinute||(r.rests||[]).length>=480||
  r.energy.currentQi<cost)return null;
 const e=require('../world/independent-original-power-days').opportunityEvidence(ctx,'meridian'),
  rngBefore=p.rngState,staminaBefore=b.stamina,woundPenalty=Combat.penalty(b),
  energyBefore=structuredClone(r.energy),woundsBefore=[...b.wounds];
 let check=null;
 if(final){
  const log=s.log.slice();
  try{
   const roll=C.check(s,{modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)-woundPenalty,
    dc:T.dc,label:'Independent original Qi Strike practical',independentRngOwner:p,privateDisplay:true});
   check=practical(p,roll.roll,woundPenalty);
   if(check.degree==='severe failure')b.stamina=Math.max(0,b.stamina-1);
  }finally{s.log.splice(0,s.log.length,...log);}
 }
 const source={origin:ORIGIN,owner,actorId:p.actorId,individualOriginHash:p.originHash,
  system:'meridian',techniqueId:ID,gateSource:g.sourceHash,originalCombatEntrySeal:b.npcOrigin.seal,
  originalShiftHash:ctx.originalShiftHash,originalSceneHash:hash(e),offscreenOpportunity:e,
  dailyActivity:structuredClone(ctx.dailyActivity),day,completedDay:day,startMinute,actualMinutes:120,
  completedMinute:startMinute+120,studyDay,rngBefore,rngAfter:p.rngState,
  staminaBefore,staminaAfter:b.stamina,woundPenalty,woundsBefore,energyBefore,
  qiSpent:cost,energyAfter:{...energyBefore,currentQi:energyBefore.currentQi-cost},
  check,learned:!!check?.success};
 const row={source,seal:hash(source)};
 if(!replayStudy(s,p,row,owner,energyBefore,lastEnd(r)))throw Error('Original Qi Strike study failed replay');
 (r.rests||=[]).push(row);r.energy=source.energyAfter;
 return {kind:'original-basic-technique-study',system:'meridian',techniqueId:ID,
  studyDay,learned:source.learned,actualQiSpent:cost,originalSourceHash:row.seal,noPlayerKnowledge:true};
}
function privateStatus(s,p){
 if(!available(s,p))return [];
 return rows(p).filter(x=>x.source.learned).map(x=>({techniqueId:ID,
  originalSourceHash:x.seal,learnedAtMinute:x.source.completedMinute,privateToGM:true}));
}
function profile(s,p){
 const learned=privateStatus(s,p)[0],v=available(s,p),
  form=require('./meridian-qi-strike').FORM,qiCost=Build.qiTechniqueCost(form);
 if(!learned||!v||v.r.energy.currentQi<qiCost)throw Error('No verified learned independent Qi Strike and sufficient Qi');
 return {techniqueId:ID,source:learned.originalSourceHash,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2),
  damage:form.damage,offM:form.projectionM,qiCost,nonlethal:true};
}
module.exports={ORIGIN,rows,nextDay,practical,replayStudy,afterDaily,privateStatus,profile,lastEnd,available};
