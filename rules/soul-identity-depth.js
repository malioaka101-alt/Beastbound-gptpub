'use strict';
// Candidate Soul work: ordered, reversible self-pattern operations.
// Distinct from Arcane's interchangeable component selection. Original
// higher owner supplies independent choice, actual check, reserve and wounds.
const SPEC=Object.freeze({
 4:{steps:['selfPattern','compatibleVessel','withdrawAndRestore'],scope:'vesselId'},
 5:{steps:['protectedBoundary','supportedProjection','returnToSelf'],scope:'sanctuaryId'},
 6:{steps:['boundedPresence','contestedResistance','releaseField'],scope:'fieldId'},
 7:{steps:['connectedSelf','sustainedFeedback','maintenanceRecovery'],scope:'livingPatternId'}
});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),text=x=>typeof x==='string'&&x.trim().length>=24&&x.length<=900;
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9_-]{2,75}$/.test(x);
function scope(stage,d,p){const sp=SPEC[stage],x=d?.identityScope;if(!sp||!x||Object.keys(x).sort().join('|')!==[sp.scope,'selfOrigin',...(stage===6?['rangeMetres']:[])].sort().join('|')||
 x.selfOrigin!==p.originHash||!id(x[sp.scope])||stage===6&&(!Number.isSafeInteger(x.rangeMetres)||x.rangeMetres<1||x.rangeMetres>100000))return null;
 return {selfOrigin:x.selfOrigin,[sp.scope]:x[sp.scope],...(stage===6?{rangeMetres:x.rangeMetres}:{})};}
function initial(stage,d,p){return {scope:scope(stage,d,p),completed:[],remainingMismatch:1000};}
function ready(stage,r){return r?.completed.length===SPEC[stage].steps.length&&r.remainingMismatch===0;}
// Distinct individual routes through the same required self-operation.
// The original check, owned identity and safe withdrawal remain decisive.
// A method is evidence of how the operation was conducted, not a bonus.
function approach(d){
 const a=d?.identityApproach;if(a===undefined)return null;
 if(!a||Object.keys(a).sort().join('|')!=='method|observedResponse|returnLimit'||
  !['embodied-rehearsal','intuitive-attunement','reflective-analysis'].includes(a.method)||
  !text(a.observedResponse)||!text(a.returnLimit))return false;
 return a;
}
function valid(stage,kind,d,r,p){
 const x=scope(stage,d,p),sp=SPEC[stage];if(!x||d.noOtherIdentityAccess!==true)return false;
 if(kind==='map')return stage!==6||x.rangeMetres===d.measuredRangeMetres;
 if(!r||!eq(x,r.scope))return false;
 if(kind==='practice')return !ready(stage,r)&&d.identityOperation===sp.steps[r.completed.length]&&text(d.identityCountertest)&&approach(d)!==false;
 if(kind==='repair')return text(d.returnToSelfEvidence);
 return kind==='form'&&ready(stage,r)&&eq(d.confirmedOperations,sp.steps)&&text(d.returnToSelfEvidence);
}
function response(stage,r,d,check,score,correct){
 const operation=SPEC[stage].steps[r.completed.length],previous=r.remainingMismatch,quality=[0,600,850,1000][check.progress];
 const base=[0,350,700,1000][check.progress];
 const correction=check.success?Math.min(previous,base+correct(previous,score,quality,1000,1000)):0;
 return {operation,scope:structuredClone(r.scope),previous,correction,next:previous-correction,complete:previous===correction,qualityPermille:quality,...(approach(d)?{individualApproach:structuredClone(approach(d))}:{})};
}
function apply(stage,r,d){if(d.complete){r.completed.push(d.operation);r.remainingMismatch=readyCount(stage,r)?0:1000;}else r.remainingMismatch=d.next;
 // Compatibility display only; formation requires ordered operations.
 return r.completed.length*2;}
const readyCount=(stage,r)=>r.completed.length===SPEC[stage].steps.length;
const end=q=>(q.startMinute??q.minute)+q.actualMinutes;
function intermediates(p,minute){
 const out=[],thread=p.originalSoulThreadTwo?.sessions?.find(x=>x.source.completedAfter===true&&x.source.accepted&&end(x.source)<=minute);
 const counter=p.originalSoulLatticeThree?.sessions?.find(x=>x.source.kind==='countertest'&&x.source.accepted&&x.source.check?.success&&end(x.source)<=minute&&x.source.formationCountertest?.identityBoundaryStopVerified===true&&x.source.originalThreadSourceHash===thread?.seal);
 if(thread&&counter&&thread.source.integratedAfter&&['mind','body','resonance'].every(k=>thread.source.linksAfter?.[k]>=2))out.push({name:'Spirit-Thread Tempering',after:2,completedMinute:end(counter.source),sourceSeals:[thread.seal,counter.seal],scope:{links:structuredClone(thread.source.linksAfter),identityStopVerified:true}});
 const rows=p.originalSoulHigherArchitecture?.sessions||[];
 for(const [stage,name] of [[4,'Inner Pattern Consolidation'],[5,'Sanctuary Resonance Integration']]){
  const form=rows.find(x=>end(x.source)<=minute&&x.source.stage===stage&&x.source.kind==='form'&&x.source.check?.success&&ready(stage,x.source.after?.identity));
  if(!form)continue;
  const work=rows.filter(x=>end(x.source)<=form.source.minute&&x.source.stage===stage&&x.source.kind==='practice'&&x.source.check?.success&&x.source.candidateResponse?.complete);
  if(eq(work.map(x=>x.source.candidateResponse.operation),SPEC[stage].steps))out.push({name,after:stage,completedMinute:end(form.source),sourceSeals:[...work.map(x=>x.seal),form.seal],scope:structuredClone(form.source.after.identity.scope),noOtherIdentityAccess:true});
 }
 return out;
}
module.exports=Object.freeze({SPEC,scope,initial,ready,valid,response,apply,intermediates});
