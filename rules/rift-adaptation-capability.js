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
  tasks.push({seal:row.seal,focus:p.focus,risk:a.riskAdjustment,minutes:a.minutes??a.plannedMinutes,degree:a.check.degree,completedMinute:end});
 }
 return {tasks,formations,lastAdverse};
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
module.exports={request,plan,response,status,support,intermediate};
