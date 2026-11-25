'use strict';
// Derived only from original owner-verified chronological receipt prefixes.
// Soul control and Body reversion are separate capabilities, not a shared rank.
// No writable progression, time/energy discount, additional roll or new art.
const {DEGREES}=require('./scoped-capability-mastery');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const unwounded=q=>eq(q.woundsBefore,[0,0,0])&&eq(q.woundsAfter,[0,0,0]);
const strong=q=>q.check?.success===true&&['strong','exceptional'].includes(q.check.degree);
const end=q=>q.minute+q.actualMinutes;
const inPrefix=(q,minute)=>Number.isSafeInteger(q?.minute)&&positive(q.actualMinutes)&&end(q)<=minute;
function soulScope(q){
 const d=q?.witness?.details;
 if(q?.kind!=='pulse'||typeof q.formationSeal!=='string'||!q.identityScope||
  typeof q.site!=='string'||typeof d?.independentCounter!=='string'||typeof d?.personalBoundary!=='string')return null;
 return {phase:6,application:'bounded-self-domain',formationSeal:q.formationSeal,identity:structuredClone(q.identityScope),
  site:q.site,counter:d.independentCounter,boundary:d.personalBoundary};
}
function soulProfile(rows,scope,minute){
 let degree=0,sourceSeals=[],successes=[],clean=[],lastAdverse=null;
 const raise=(n,rs)=>{if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...rs.map(x=>x.seal)])];}};
 const workload=q=>[q.radius,q.plannedMinutes];
 for(const row of rows){
  const q=row.source;if(!inPrefix(q,minute)||!q.accepted||!eq(soulScope(q),scope))continue;
  raise(1,[row]);
  if(!q.check?.success){lastAdverse=end(q);clean=[];continue;}
  if(!positive(q.radius)||!positive(q.plannedMinutes)||q.sustainedUntil!==end(q)||q.actualMinutes!==q.plannedMinutes)continue;
  raise(2,[row]);
  if(successes.length)raise(3,[successes[0],row]);
  const varied=successes.find(x=>!eq(workload(x.source),workload(q)));
  if(varied)raise(4,[varied,row]);
  if(strong(q)&&Number.isSafeInteger(q.stabilityBefore)&&q.stabilityBefore===q.stabilityAfter){
   const stable=clean.find(x=>!eq(workload(x.source),workload(q)));
   if(stable)raise(5,[stable,row]);clean.push(row);
  }
  successes.push(row);
 }
 const pair=clean.find(a=>clean.some(b=>!eq(workload(a.source),workload(b.source))));
 return {scope,degree,name:DEGREES[degree],sourceSeals,lastAdverse,currentlyApplicable:degree>=5&&!!pair,
  tested:clean.map(x=>({radius:x.source.radius,minutes:x.source.plannedMinutes,sourceSeal:x.seal}))};
}
function soulControl(rows,q){
 const scope=soulScope(q);if(!scope||!positive(q.radius)||!positive(q.plannedMinutes))return null;
 const v=soulProfile(rows,scope,q.minute);
 if(!v.currentlyApplicable)return null;
 const matching=v.tested.find(x=>x.radius>=q.radius&&x.minutes>=q.plannedMinutes);
 const varied=matching&&v.tested.find(x=>x.radius!==matching.radius||x.minutes!==matching.minutes);
 return varied?{scope,degree:v.degree,sourceSeals:[matching.sourceSeal,varied.sourceSeal],controlDC:1}:null;
}
function bodyScope(q){
 const d=q?.witness?.details;
 if(q?.kind!=='assume'||typeof q.earned?.formationSeal!=='string'||typeof q.site!=='string'||
  typeof d?.environmentObserved!=='string'||typeof d?.safeReversionCounter!=='string')return null;
 return {cycle:6,application:'adaptive-self-expression',formationSeal:q.earned.formationSeal,site:q.site,
  environment:d.environmentObserved,reversionCounter:d.safeReversionCounter};
}
function bodyProfile(rows,scope,minute){
 let degree=0,sourceSeals=[],lastAdverse=null,active=null,pairs=[],clean=[];
 const raise=(n,seals)=>{if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];}};
 for(const row of rows){
  const q=row.source;if(!inPrefix(q,minute)||!q.accepted)continue;
  if(q.kind==='assume'){
   active=null;
   if(!eq(bodyScope(q),scope))continue;
   raise(1,[row.seal]);
   if(!q.check?.success){lastAdverse=end(q);clean=[];continue;}
   if(q.activeFrom!==end(q)||!positive(q.duration)||q.activeUntil!==q.activeFrom+q.duration)continue;
   active=row;raise(2,[row.seal]);continue;
  }
  if(q.kind!=='release'||!active||q.activationSeal!==active.seal)continue;
  const a=active.source;active=null;
  const held=q.minute-a.activeFrom;
  if(!positive(held)||q.minute>=a.activeUntil||q.earned?.formationSeal!==a.earned.formationSeal||
   q.site!==a.site||q.witness?.details?.voluntarySelfWithdrawal!==true||
   !unwounded(a)||!unwounded(q))continue;
  const pair={heldMinutes:held,sourceSeals:[q.activationSeal,row.seal]};
  if(pairs.length)raise(3,[...pairs[0].sourceSeals,...pair.sourceSeals]);
  const varied=pairs.find(x=>x.heldMinutes!==held);
  if(varied)raise(4,[...varied.sourceSeals,...pair.sourceSeals]);
  if(strong(a)){
   const stable=clean.find(x=>x.heldMinutes!==held);
   if(stable)raise(5,[...stable.sourceSeals,...pair.sourceSeals]);clean.push(pair);
  }
  pairs.push(pair);
 }
 const applicable=clean.some(a=>clean.some(b=>a.heldMinutes!==b.heldMinutes));
 return {scope,degree,name:DEGREES[degree],sourceSeals,lastAdverse,currentlyApplicable:degree>=5&&applicable,tested:clean};
}
function bodyControl(rows,q){
 const scope=bodyScope(q);if(!scope||!positive(q.duration)||q.woundsBefore!==undefined&&!eq(q.woundsBefore,[0,0,0]))return null;
 const v=bodyProfile(rows,scope,q.minute);if(!v.currentlyApplicable)return null;
 const matching=v.tested.find(x=>x.heldMinutes>=q.duration);
 const varied=matching&&v.tested.find(x=>x.heldMinutes!==matching.heldMinutes);
 return varied?{scope,degree:v.degree,sourceSeals:[...matching.sourceSeals,...varied.sourceSeals],controlDC:1}:null;
}
// Degree VI transfers an already demonstrated workload to a distinct actual
// counter/environment at the same site and same earned architecture. The
// new witness identifies the original receipt, not a caller-selected DC.
// Source owner replays every accepted or failed attempt before this read.
function compatibleVariant(a,b,kind){
 if(!a||!b||a.formationSeal!==b.formationSeal||a.site!==b.site)return false;
 return kind==='soul'?eq(a.identity,b.identity)&&a.boundary===b.boundary&&a.counter!==b.counter:
  a.reversionCounter===b.reversionCounter&&a.environment!==b.environment;
}
function variantResults(rows,minute,kind){
 const out=[],scopeOf=kind==='soul'?soulScope:bodyScope;
 for(const row of rows){
  const q=row.source,v=q?.adaptationResolution;
  if(!v||!inPrefix(q,minute)||!q.accepted||!strong(q)||!eq(scopeOf(q),v.targetScope))continue;
  if(kind==='soul'){
   if(q.stabilityBefore!==q.stabilityAfter||q.sustainedUntil!==end(q)||q.actualMinutes!==q.plannedMinutes)continue;
   out.push({originScope:v.originScope,targetScope:v.targetScope,proof:[row.seal],completedMinute:end(q),radius:q.radius,minutes:q.plannedMinutes});
  }else{
   const release=rows.find(x=>x.source?.kind==='release'&&x.source.activationSeal===row.seal&&x.source.accepted&&
    inPrefix(x.source,minute)&&x.source.witness?.details?.voluntarySelfWithdrawal===true);
   const b=release?.source,held=b?b.minute-q.activeFrom:0;
   if(!positive(held)||b.minute>=q.activeUntil||b.site!==q.site||b.earned?.formationSeal!==q.earned.formationSeal||
    !unwounded(q)||!unwounded(b))continue;
   out.push({originScope:v.originScope,targetScope:v.targetScope,proof:[row.seal,release.seal],completedMinute:end(b),minutes:held});
  }
 }
 return out;
}
function adaptation(rows,q,kind){
 const requested=q.witness?.details?.adaptationFrom;
 if(requested===undefined)return null;
 if(typeof requested!=='string'||!requested||kind==='body'&&q.woundsBefore!==undefined&&!eq(q.woundsBefore,[0,0,0]))return false;
 const soul=kind==='soul',scopeOf=soul?soulScope:bodyScope,profile=soul?soulProfile:bodyProfile,control=soul?soulControl:bodyControl;
 const source=rows.find(x=>x.seal===requested&&x.source.accepted&&x.source.check?.success&&inPrefix(x.source,q.minute)),target=scopeOf(q);
 const origin=source&&scopeOf(source.source);
 if(!compatibleVariant(origin,target,kind))return false;
 const probe={...source.source,minute:q.minute,...(soul?{radius:q.radius,plannedMinutes:q.plannedMinutes}:{duration:q.duration})};
 const proof=control(rows,probe);
 if(!proof||!proof.sourceSeals.includes(requested))return false;
 const targetProfile=profile(rows,target,q.minute);
 const learned=variantResults(rows,q.minute,kind).find(x=>eq(x.originScope,origin)&&eq(x.targetScope,target)&&
  (targetProfile.lastAdverse===null||x.completedMinute>targetProfile.lastAdverse)&&
  x.completedMinute>(profile(rows,origin,q.minute).lastAdverse??-1)&&
  x.minutes>=(soul?q.plannedMinutes:q.duration)&&(!soul||x.radius>=q.radius));
 return {originScope:origin,targetScope:target,originSourceSeals:proof.sourceSeals,
  priorVariantSeals:learned?.proof??[],coordinationDC:learned?0:1};
}
const soulAdaptation=(rows,q)=>adaptation(rows,q,'soul'),bodyAdaptation=(rows,q)=>adaptation(rows,q,'body');
function profiles(rows,minute,scopeOf,profile,kind){
 const scopes=[];
 for(const row of rows){const q=row.source,x=scopeOf(q);if(x&&q.accepted&&inPrefix(q,minute)&&!scopes.some(y=>eq(x,y)))scopes.push(x);}
 const results=variantResults(rows,minute,kind);
 return scopes.map(x=>{
  const p=profile(rows,x,minute),variants=results.filter(v=>eq(v.originScope,x)).map(v=>{
   const target=profile(rows,v.targetScope,minute);
   return {...v,currentlyApplicable:p.currentlyApplicable&&v.completedMinute>(p.lastAdverse??-1)&&v.completedMinute>(target.lastAdverse??-1)};
  });
  if(p.degree>=5&&variants.length){p.degree=6;p.name=DEGREES[6];p.sourceSeals=[...new Set([...p.sourceSeals,...variants.flatMap(v=>v.proof)])];}
  return {...p,adaptations:variants};
 });
}
module.exports=Object.freeze({soulScope,soulProfile,soulControl,bodyScope,bodyProfile,bodyControl,soulAdaptation,bodyAdaptation,
 soulProfiles:(rows,minute)=>profiles(rows,minute,soulScope,soulProfile,'soul'),
 bodyProfiles:(rows,minute)=>profiles(rows,minute,bodyScope,bodyProfile,'body')});
