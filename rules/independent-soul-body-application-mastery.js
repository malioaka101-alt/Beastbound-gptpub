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
// Witnessed alternative control demands within the same physical envelope.
// Body requires a matching subsequent voluntary completed return.
const VARIATION=Object.freeze({soul:['steady-field','feedback-correction'],body:['resting-control','controlled-tension']});
function variation(q,kind){
 const d=q?.witness?.details,v=d?.boundedVariation;
 if(v===undefined)return null;
 if(!v||!Object.hasOwn(VARIATION,kind)||Object.keys(v).sort().join('|')!=='method|observedDemand|safeLimit'||
  !VARIATION[kind].includes(v.method)||!prose(v.observedDemand)||!prose(v.safeLimit)||
  d.adaptationFrom!==undefined||d.controlPattern!==undefined)return false;
 return v;
}
function variationComplete(q,kind,release,activationSeal){
 const v=variation(q,kind);if(!v)return null;
 if(kind==='soul')return v.method;
 const d=release?.witness?.details;
 return d?.completedVariationSeal===activationSeal&&eq(d.observedBoundedVariation,v)&&d.actualBoundedVariationCompleted===true&&prose(d.actualObservedControlReturn)?v.method:null;
}
// Transferable control is the method, not the source person's tissue,
 // environmental immunity, mastery degree, or successful outcome.
function completedBodyMethod(rows,releaseRow,minute){
 const q=releaseRow?.source;
 if(q?.kind!=='release'||!q.accepted||!inPrefix(q,minute))return null;
 const i=rows.indexOf(releaseRow),activation=rows.slice(0,i).find(x=>x.seal===q.activationSeal),a=activation?.source;
 if(!a||!a.accepted||!a.check?.success||a.kind!=='assume'||q.minute<=a.activeFrom||q.minute>=a.activeUntil||
  q.earned?.formationSeal!==a.earned?.formationSeal||q.site!==a.site||
  q.witness?.details?.voluntarySelfWithdrawal!==true||!unwounded(a)||!unwounded(q))return null;
 const method=variationComplete(a,'body',q,activation.seal);
 return method?{method}:null;
}
const differentMethods=(a,b)=>!!a&&!!b&&a!==b;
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
 const variedWork=(a,b)=>!eq(workload(a),workload(b))||differentMethods(variationComplete(a,'soul'),variationComplete(b,'soul'));
 for(const row of rows){
  const q=row.source;if(!inPrefix(q,minute)||!q.accepted||!eq(soulScope(q),scope))continue;
  raise(1,[row]);
  if(!q.check?.success){lastAdverse=end(q);clean=[];continue;}
  if(q.masteryProtocol===3)continue;
  if(!positive(q.radius)||!positive(q.plannedMinutes)||q.sustainedUntil!==end(q)||q.actualMinutes!==q.plannedMinutes)continue;
  raise(2,[row]);
  if(successes.length)raise(3,[successes[0],row]);
  const varied=successes.find(x=>variedWork(x.source,q));
  if(varied)raise(4,[varied,row]);
  if(strong(q)&&Number.isSafeInteger(q.stabilityBefore)&&q.stabilityBefore===q.stabilityAfter){
   const stable=clean.find(x=>variedWork(x.source,q));
   if(stable)raise(5,[stable,row]);clean.push(row);
  }
  successes.push(row);
 }
 const pair=clean.find(a=>clean.some(b=>variedWork(a.source,b.source)));
 return {scope,degree,name:DEGREES[degree],sourceSeals,lastAdverse,currentlyApplicable:degree>=5&&!!pair,
  tested:clean.map(x=>({radius:x.source.radius,minutes:x.source.plannedMinutes,sourceSeal:x.seal,...(variationComplete(x.source,'soul')?{variation:variationComplete(x.source,'soul')}:{})}))};
}
function soulControl(rows,q){
 const scope=soulScope(q);if(!scope||!positive(q.radius)||!positive(q.plannedMinutes))return null;
 const v=soulProfile(rows,scope,q.minute);
 if(!v.currentlyApplicable)return null;
 const matching=v.tested.find(x=>x.radius>=q.radius&&x.minutes>=q.plannedMinutes);
 const varied=matching&&v.tested.find(x=>x.sourceSeal!==matching.sourceSeal&&(x.radius!==matching.radius||x.minutes!==matching.minutes||differentMethods(x.variation,matching.variation)));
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
   if(q.masteryProtocol===3)continue;
   if(q.activeFrom!==end(q)||!positive(q.duration)||q.activeUntil!==q.activeFrom+q.duration)continue;
   active=row;raise(2,[row.seal]);continue;
  }
  if(q.kind!=='release'||!active||q.activationSeal!==active.seal)continue;
  const a=active.source;active=null;
  const held=q.minute-a.activeFrom;
  if(!positive(held)||q.minute>=a.activeUntil||q.earned?.formationSeal!==a.earned.formationSeal||
   q.site!==a.site||q.witness?.details?.voluntarySelfWithdrawal!==true||
   !unwounded(a)||!unwounded(q))continue;
  const method=variationComplete(a,'body',q,q.activationSeal),pair={heldMinutes:held,sourceSeals:[q.activationSeal,row.seal],...(method?{variation:method}:{})};
  if(pairs.length)raise(3,[...pairs[0].sourceSeals,...pair.sourceSeals]);
  const varied=pairs.find(x=>x.heldMinutes!==held||differentMethods(x.variation,pair.variation));
  if(varied)raise(4,[...varied.sourceSeals,...pair.sourceSeals]);
  if(strong(a)){
   const stable=clean.find(x=>x.heldMinutes!==held||differentMethods(x.variation,pair.variation));
   if(stable)raise(5,[...stable.sourceSeals,...pair.sourceSeals]);clean.push(pair);
  }
  pairs.push(pair);
 }
 const applicable=clean.some(a=>clean.some(b=>a.heldMinutes!==b.heldMinutes||differentMethods(a.variation,b.variation)));
 return {scope,degree,name:DEGREES[degree],sourceSeals,lastAdverse,currentlyApplicable:degree>=5&&applicable,tested:clean};
}
function bodyControl(rows,q){
 const scope=bodyScope(q);if(!scope||!positive(q.duration)||q.woundsBefore!==undefined&&!eq(q.woundsBefore,[0,0,0]))return null;
 const v=bodyProfile(rows,scope,q.minute);if(!v.currentlyApplicable)return null;
 const matching=v.tested.find(x=>x.heldMinutes>=q.duration);
 const varied=matching&&v.tested.find(x=>x.sourceSeals[0]!==matching.sourceSeals[0]&&(x.heldMinutes!==matching.heldMinutes||differentMethods(x.variation,matching.variation)));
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
  if(!v||q.masteryProtocol===3||!inPrefix(q,minute)||!q.accepted||!strong(q)||!eq(scopeOf(q),v.targetScope))continue;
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
// Combined control has its own functional protocol. A completed adaptation
// source proves the secondary context; the original primary scope and actual
// workload must also remain currently established. Feedback is a locally
// independently devised control schedule, not an additional spell/form.
// GM witness describes both actual interacting conditions, and the Body
// release must confirm the schedule was actually held and completed.
const protocol=w=>w?.details?.controlPattern!==undefined?3:w?.details?.adaptationFrom===undefined?1:2;
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function patternOf(q,kind){
 const d=q.witness?.details,p=d?.controlPattern;
 if(!p||d.adaptationFrom!==undefined||!['coupled','feedback'].includes(p.method)||
  typeof p.adaptationSeal!=='string'||!positive(p.measuredMinutes)||
  !Array.isArray(p.phases)||!p.phases.every(x=>x&&Object.keys(x).sort().join('|')==='focus|minutes'&&positive(x.minutes))||
  p.phases.reduce((n,x)=>n+x.minutes,0)!==p.measuredMinutes||
  d.bothConditionsMeasured!==true||!prose(d.actualCombinedCondition)||!prose(d.actualIndependentCountertest)||!prose(d.actualSelfBoundedControl))return null;
 const soul=kind==='soul';
 if(soul?p.measuredMinutes!==q.plannedMinutes:!positive(q.duration)||p.measuredMinutes>=q.duration)return null;
 if(p.method==='coupled'){
  if(Object.keys(p).sort().join('|')!=='adaptationSeal|measuredMinutes|method|phases'||p.phases.length!==1||p.phases[0].focus!=='both')return null;
 }else{
  if(Object.keys(p).sort().join('|')!=='adaptationSeal|design|integrationSeal|measuredMinutes|method|phases'||
   typeof p.integrationSeal!=='string'||!prose(p.design)||d.independentlyDesignedControl!==true||
   p.phases.length!==3||p.phases[1].focus!=='both'||
   !['primary','secondary'].includes(p.phases[0].focus)||!['primary','secondary'].includes(p.phases[2].focus)||
   p.phases[0].focus===p.phases[2].focus)return null;
 }
 return structuredClone(p);
}
function completedCombined(rows,minute,kind){
 const soul=kind==='soul',out=[];
 for(const row of rows){
  const q=row.source,v=q?.adaptationResolution;
  if(q?.masteryProtocol!==3||!v||!inPrefix(q,minute)||!q.accepted||!strong(q)||!eq(v.pattern,patternOf(q,kind)))continue;
  let completedMinute=end(q),proof=[row.seal];
  if(soul){
   if(q.stabilityBefore!==q.stabilityAfter||q.sustainedUntil!==end(q)||q.actualMinutes!==q.plannedMinutes)continue;
  }else{
   const release=rows.find(x=>x.source?.kind==='release'&&x.source.activationSeal===row.seal&&x.source.accepted&&inPrefix(x.source,minute));
   const b=release?.source,d=b?.witness?.details;
   if(!b||d?.voluntarySelfWithdrawal!==true||d.completedControlPatternSeal!==row.seal||
    !eq(d.observedControlPattern,v.pattern)||d.actualCombinedControlCompleted!==true||
    !prose(d.actualObservedControlReturn)||b.minute-q.activeFrom<v.pattern.measuredMinutes||
    b.minute>=q.activeUntil||b.site!==q.site||b.earned?.formationSeal!==q.earned.formationSeal||!unwounded(q)||!unwounded(b))continue;
   completedMinute=end(b);proof.push(release.seal);
  }
  out.push({originScope:v.originScope,targetScope:v.targetScope,pattern:v.pattern,proof,completedMinute,minutes:v.pattern.measuredMinutes,
   ...(soul?{radius:q.radius}:{}),exceptional:q.check.degree==='exceptional',peakSourceSeals:v.peakSourceSeals});
 }
 return out;
}
const samePair=(v,a,b)=>eq(v.originScope,a)&&eq(v.targetScope,b);
const sameDesign=(a,b)=>a.method===b.method&&a.method==='feedback'&&a.design===b.design&&eq(a.phases.map(x=>x.focus),b.phases.map(x=>x.focus));
function advanced(rows,q,kind){
 const p=patternOf(q,kind),soul=kind==='soul',scopeOf=soul?soulScope:bodyScope,
  profile=soul?soulProfile:bodyProfile,control=soul?soulControl:bodyControl,origin=scopeOf(q);
 if(!p||!origin||!positive(soul?q.radius:q.duration)||(!soul&&q.woundsBefore!==undefined&&!eq(q.woundsBefore,[0,0,0])))return false;
 const variant=variantResults(rows,q.minute,kind).find(x=>x.proof[0]===p.adaptationSeal&&eq(x.originScope,origin));
 if(!variant||variant.minutes<p.measuredMinutes||(soul&&variant.radius<q.radius))return false;
 const target=variant.targetScope,primary=profile(rows,origin,q.minute),secondary=profile(rows,target,q.minute);
 const cutoff=Math.max(primary.lastAdverse??-1,secondary.lastAdverse??-1);
 if(variant.completedMinute<=cutoff)return false;
 const base=control(rows,{...q,...(!soul?{duration:p.measuredMinutes}:{})});
 if(!base)return false;
 const done=completedCombined(rows,q.minute,kind).filter(x=>samePair(x,origin,target)&&x.completedMinute>cutoff);
 let integration=null,replication=null,peak=null;
 const covers=x=>x.minutes>=p.measuredMinutes&&(!soul||x.radius>=q.radius);
 if(p.method==='feedback'){
  // Coupled concurrency needs to have been genuinely executed first. A
  // feedback design may extend workload only within the established
  // primary and secondary envelope (no extrapolated capability).
  integration=done.find(x=>x.pattern.method==='coupled'&&x.proof[0]===p.integrationSeal);
  if(!integration)return false;
  replication=done.find(x=>sameDesign(x.pattern,p)&&covers(x)&&eq(x.pattern.phases,p.phases));
  peak=done.find(x=>sameDesign(x.pattern,p)&&x.minutes<=p.measuredMinutes&&(!soul||x.radius<=q.radius)&&
    (x.minutes<p.measuredMinutes||soul&&x.radius<q.radius)&&
    x.pattern.phases.every((phase,i)=>phase.minutes<=p.phases[i].minutes));
 }else replication=done.find(x=>x.pattern.method==='coupled'&&covers(x));
 return {originScope:origin,targetScope:target,pattern:p,originSourceSeals:base.sourceSeals,
  adaptationSourceSeals:variant.proof,integrationSourceSeals:integration?.proof??[],priorVariantSeals:replication?.proof??[],
  peakSourceSeals:peak?.proof??[],coordinationDC:replication?0:p.method==='coupled'?2:3};
}
function resolveVariant(rows,q,kind){const p=protocol(q.witness);return p===3?advanced(rows,q,kind):p===2?adaptation(rows,q,kind):undefined;}
function profiles(rows,minute,scopeOf,profile,kind){
 const scopes=[];
 for(const row of rows){const q=row.source,x=scopeOf(q);if(x&&q.accepted&&inPrefix(q,minute)&&!scopes.some(y=>eq(x,y)))scopes.push(x);}
 const results=variantResults(rows,minute,kind),combined=completedCombined(rows,minute,kind);
 return scopes.map(x=>{
  const p=profile(rows,x,minute),variants=results.filter(v=>eq(v.originScope,x)).map(v=>{
   const target=profile(rows,v.targetScope,minute);
   return {...v,currentlyApplicable:p.currentlyApplicable&&v.completedMinute>(p.lastAdverse??-1)&&v.completedMinute>(target.lastAdverse??-1)};
  });
  if(p.degree>=5&&variants.length){p.degree=6;p.name=DEGREES[6];p.sourceSeals=[...new Set([...p.sourceSeals,...variants.flatMap(v=>v.proof)])];}
  const integrations=combined.filter(v=>eq(v.originScope,x)).map(v=>({...v,currentlyApplicable:p.currentlyApplicable&&v.completedMinute>Math.max(p.lastAdverse??-1,profile(rows,v.targetScope,minute).lastAdverse??-1)}));
  for(const v of integrations){
   const n=v.pattern.method==='coupled'?7:v.exceptional&&v.peakSourceSeals?.length?9:8;
   if(p.degree>=6&&n>p.degree){p.degree=n;p.name=DEGREES[n];p.sourceSeals=[...new Set([...p.sourceSeals,...(v.peakSourceSeals||[]),...v.proof])];}
  }
  return {...p,adaptations:variants,integrations};
 });
}
module.exports=Object.freeze({variation,completedBodyMethod,soulScope,soulProfile,soulControl,bodyScope,bodyProfile,bodyControl,soulAdaptation,bodyAdaptation,protocol,resolveVariant,
 soulProfiles:(rows,minute)=>profiles(rows,minute,soulScope,soulProfile,'soul'),
 bodyProfiles:(rows,minute)=>profiles(rows,minute,bodyScope,bodyProfile,'body')});
