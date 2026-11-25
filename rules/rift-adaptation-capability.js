'use strict';
// Candidate local Rift VI: original check resolves actual exposure. The
// witness supplies the task and physical boundaries, not a successful result.
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),validRisk=n=>[0,3,6].includes(n),positive=n=>Number.isSafeInteger(n)&&n>0;
function request(w){
 const p=w?.details?.physiologicalExercise;
 if(!p||Object.keys(p).sort().join('|')!=='focus|sameIndividual|unassisted|verifiedRecoveryBoundary'||
 !['body','energy','integrated'].includes(p.focus)||p.sameIndividual!==true||p.unassisted!==true||p.verifiedRecoveryBoundary!==true)return null;
 return {focus:p.focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true};
}
function history(rows,minute){
 const tasks=[],formations=[];let lastAdverse=null;
 for(const row of rows){
  const a=row.source,end=a.minute+(a.actualMinutes??a.minutes),p=a.adaptationExercise;
  if(!p||!eq(p,request(a.witness))||!Number.isSafeInteger(end)||end>minute||a.accepted===false)continue;
  if(!a.check?.success||a.wounded){lastAdverse=end;tasks.length=0;continue;}
  if(!validRisk(a.riskAdjustment)||!positive(a.minutes??a.plannedMinutes)||
   a.actualMinutes!==undefined&&a.actualMinutes!==a.plannedMinutes||
   a.woundsBefore!==undefined&&(!eq(a.woundsBefore,[0,0,0])||!eq(a.woundsAfter,[0,0,0])))continue;
  if(a.adaptationFormation)formations.push({...a.adaptationFormation,seal:row.seal,completedMinute:end});
  tasks.push({seal:row.seal,focus:p.focus,risk:a.riskAdjustment,minutes:a.minutes??a.plannedMinutes,degree:a.check.degree,completedMinute:end,...(a.regulationDesignProtocol===1?{design:structuredClone(a.regulationDesignResolution)}:{})});
 }
 return {tasks,formations,lastAdverse};
}
// A personal allocation within one measured integrated exposure. It
// does not add independent checks, healing, or separate phase benefits.
function regulationDesign(rows,q){
 const d=q.witness?.details,p=d?.regulationDesign;
 if(p===undefined)return null;
 const ex=request(q.witness),risk=q.riskAdjustment,minutes=q.minutes??q.plannedMinutes,
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
  keys=['bodyMinutes','energyMinutes','integratedMinutes'];
 if(!p||Object.keys(p).sort().join('|')!=='baseSeal|bodyMinutes|countertest|designId|energyMinutes|integratedMinutes|method|observation|purpose'||
  p.method!=='phased-regulation'||!['innovation','countertest'].includes(p.purpose)||!/^([a-z][a-z0-9_-]{2,75})$/.test(p.designId)||typeof p.designId!=='string'||
  ex?.focus!=='integrated'||!validRisk(risk)||!positive(minutes)||!prose(p.observation)||!prose(p.countertest)||
  keys.some(k=>!Number.isSafeInteger(p[k])||p[k]<10)||keys.reduce((n,k)=>n+p[k],0)!==minutes)return false;
 const h=history(rows,q.minute),base=h.tasks.find(x=>x.seal===p.baseSeal&&x.focus==='integrated'&&['strong','exceptional'].includes(x.degree)),
  formation=h.formations.find(x=>base&&x.completedMinute<=base.completedMinute);
 if(!base||!formation)return false;
 if(p.purpose==='innovation'){
  if(risk>base.risk||minutes>base.minutes||rows.some(x=>x.source?.check?.success&&x.source.regulationDesignResolution?.designId===p.designId))return false;
 }else{
  const old=base.design;
  if(old?.purpose!=='innovation'||old.designId!==p.designId||old.observation!==p.observation||old.countertest===p.countertest||
   keys.some(k=>p[k]<old[k])||risk<base.risk||minutes<base.minutes||!(risk>base.risk||minutes>base.minutes))return false;
 }
 return {...structuredClone(p),formationSeal:formation.seal,risk,minutes,noAdditionalNumericalBenefit:true};
}
function plan(rows,q,formed){
 const exercise=request(q.witness),risk=q.riskAdjustment,minutes=q.minutes??q.plannedMinutes;
 if(!exercise||!validRisk(risk)||!positive(minutes))return null;
 const h=history(rows,q.minute),body=h.tasks.find(x=>['body','integrated'].includes(x.focus)&&x.risk>=risk&&x.minutes>=minutes),
 energy=h.tasks.find(x=>['energy','integrated'].includes(x.focus)&&x.risk>=risk&&x.minutes>=minutes);
 const match=h.tasks.find(x=>x.focus==='integrated'&&x.risk>=risk&&x.minutes>=minutes&&h.formations.some(f=>f.completedMinute<=x.completedMinute));
 return {exercise,risk,minutes,componentSeals:body&&energy?[...new Set([body.seal,energy.seal])]:[],controlDC:formed&&match?1:0};
}
function response(p,check,progress){
 if(!p||!check?.success||progress===2)return {progress,formation:null};
 if(p.exercise.focus==='integrated'&&p.risk>=3&&(check.degree==='exceptional'||p.componentSeals.length)){
  return {progress:2,formation:{mechanism:check.degree==='exceptional'?'direct-integrated':'component-integration',
   sourceSeals:check.degree==='exceptional'?[]:p.componentSeals,risk:p.risk,minutes:p.minutes}};
 }
 return {progress:1,formation:null};
}
function status(rows,minute){const h=history(rows,minute);return {tested:h.tasks,formations:h.formations,lastAdverse:h.lastAdverse,
 currentlySupported:h.tasks.filter(x=>x.focus==='integrated'&&h.formations.some(f=>f.completedMinute<=x.completedMinute))};}
// A later spatial framework can use the one-point adaptation advantage only
// if an actual integrated physiological workload covered the entire build.
// No new resource pool, extrapolation or mandatory additional certification.
function support(rows,minute,risk,minutes){
 if(!Number.isSafeInteger(minute)||!validRisk(risk)||!positive(minutes))return null;
 const h=history(rows,minute),task=h.tasks.find(x=>x.focus==='integrated'&&x.risk>=risk&&x.minutes>=minutes&&h.formations.some(f=>f.completedMinute<=x.completedMinute));
 if(!task)return null;
 const formation=h.formations.find(f=>f.completedMinute<=task.completedMinute);
 return {formationSeal:formation.seal,sourceSeal:task.seal,testedRisk:task.risk,testedMinutes:task.minutes,controlDC:1};
}
function intermediate(rows,minute){
 const formation=history(rows,minute).formations[0];
 return formation?{name:'Realm-Pressure Harmonisation',after:6,sourceSeals:[...formation.sourceSeals,formation.seal],completedMinute:formation.completedMinute,
 scope:{boundaryId:'riftglass_wardline',environment:'spatial-pressure',localTolerance:1,risk:formation.risk,minutes:formation.minutes}}:null;
}
// Original owner-verified personal physiological work, not a new
// tolerance pool or global realm immunity. Historical formation survives
// an adverse exposure, whereas current demonstrated control does not.
const DEGREES=require('./scoped-capability-mastery').DEGREES;
function mastery(rows,minute,consumers=[]){
 const events=[];
 for(const row of rows){
  const q=row?.source,end=q?.minute+(q?.actualMinutes??q?.minutes);
  if(!q||!['adaptation','human-pressure-exposure'].includes(q.kind)||!q.adaptationExercise||!eq(q.adaptationExercise,request(q.witness))||q.accepted===false||!q.check||!Number.isSafeInteger(end)||end>minute)continue;
  events.push({at:end,row});
 }
 for(const row of consumers){
  const q=row?.source,end=q?.minute+(q?.actualMinutes??q?.minutes);
  if(!q||!['domain','bounded-spatial-domain'].includes(q.kind)||q.accepted===false||!q.check?.success||!q.adaptationSupport||!Number.isSafeInteger(end)||end>minute)continue;
  events.push({at:end,consumer:row});
 }
 if(!events.some(x=>x.row))return [];
 events.sort((a,b)=>a.at-b.at||Number(!!a.consumer)-Number(!!b.consumer));
 let degree=0,currentDegree=0,sourceSeals=[],currentSourceSeals=[],completedMinute=null,lastAdverse=null,clean=[],adaptations=[],integrations=[],innovations=[],peaks=[];
 const strong=x=>['strong','exceptional'].includes(x.degree);
 function raise(n,seals,at){
  if(n>currentDegree){currentDegree=n;currentSourceSeals=[...new Set([...currentSourceSeals,...seals])];}
  if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];completedMinute=at;}
 }
 for(const e of events){
  if(e.row){
   const q=e.row.source;
   raise(1,[e.row.seal],e.at);
   if(!q.check.success||q.wounded||q.woundsAfter!==undefined&&!eq(q.woundsAfter,[0,0,0])){
    lastAdverse=e.at;clean=[];currentDegree=0;currentSourceSeals=[];continue;
   }
   const h=history(rows,e.at),task=h.tasks.find(x=>x.seal===e.row.seal);
   if(!task)continue;
   raise(2,[task.seal],e.at);
   const prior=clean.find(x=>x.seal!==task.seal);
   if(prior)raise(3,[prior.seal,task.seal],e.at);
   const varies=x=>x.focus!==task.focus||x.minutes!==task.minutes||x.risk!==task.risk;
   const varied=clean.find(varies);if(varied)raise(4,[varied.seal,task.seal],e.at);
   const stable=strong(task)&&clean.find(x=>strong(x)&&varies(x));
   if(stable)raise(5,[stable.seal,task.seal],e.at);
   const formation=h.formations.find(x=>x.completedMinute<=task.completedMinute),
    baseline=strong(task)&&task.focus==='integrated'&&clean.find(x=>strong(x)&&x.risk<task.risk&&x.minutes<=task.minutes);
   if(currentDegree>=5&&formation&&baseline){
    const v={formationSeal:formation.seal,sourceSeal:task.seal,fromRisk:baseline.risk,toRisk:task.risk,testedMinutes:task.minutes,sourceSeals:[...new Set([baseline.seal,...formation.sourceSeals,formation.seal,task.seal])],completedMinute:e.at};
    adaptations.push(v);raise(6,v.sourceSeals,e.at);
   }
   if(task.design?.purpose==='innovation'&&currentDegree>=7&&strong(task)){
    const prior=integrations.findLast(x=>x.adaptationSeal===task.design.baseSeal&&x.completedMinute<=q.minute&&x.completedMinute>(lastAdverse??-1));
    if(prior){const v={sourceSeal:task.seal,designId:task.design.designId,sourceSeals:[...new Set([...prior.sourceSeals,task.seal])],completedMinute:e.at};innovations.push(v);raise(8,v.sourceSeals,e.at);}
   }else if(task.design?.purpose==='countertest'&&currentDegree>=8&&task.degree==='exceptional'){
    const prior=innovations.findLast(x=>x.sourceSeal===task.design.baseSeal&&x.designId===task.design.designId&&x.completedMinute<=q.minute&&x.completedMinute>(lastAdverse??-1));
    if(prior){const v={sourceSeal:task.seal,designId:task.design.designId,sourceSeals:[...new Set([...prior.sourceSeals,task.seal])],completedMinute:e.at};peaks.push(v);raise(9,v.sourceSeals,e.at);}
   }
   clean.push(task);
  }else{
   const q=e.consumer.source,s=q.adaptationSupport,risk=q.riskAdjustment??q.risk,duration=q.actualMinutes??q.minutes;
   const a=adaptations.findLast(x=>x.sourceSeal===s.sourceSeal&&x.formationSeal===s.formationSeal&&x.completedMinute<=q.minute&&x.completedMinute>(lastAdverse??-1));
   if(currentDegree>=6&&a&&s.controlDC===1&&s.testedRisk===a.toRisk&&s.testedMinutes===a.testedMinutes&&risk<=a.toRisk&&duration<=a.testedMinutes&&clean.some(x=>x.seal===a.sourceSeal)){
    const v={domainSeal:e.consumer.seal,adaptationSeal:a.sourceSeal,sourceSeals:[...new Set([...a.sourceSeals,e.consumer.seal])],completedMinute:e.at};
    integrations.push(v);raise(7,v.sourceSeals,e.at);
   }
  }
 }
 return [{scope:{stage:6,application:'physiological-spatial-adaptation',boundaryId:'riftglass_wardline',environment:'spatial-pressure'},degree,name:DEGREES[degree],sourceSeals,completedMinute,currentDegree,currentSourceSeals,lastAdverse,adaptations,integrations,innovations,peaks,noAdditionalNumericalBenefit:true,noOtherRealmImmunity:true}];
}
module.exports={request,plan,response,status,support,intermediate,mastery,regulationDesign};
