'use strict';
// Original spatial physics, shared without inventing a realm passage.
const Exterior=require('./rift-shared-original-exterior-sense');
const pressureAdjust=snapshot=>({unstable:6,elevated:3,contained:0})[Exterior.risk(snapshot)];
function pressureIdentity(v){
 return Exterior.digest({phase:v.phase,charge:v.charge,seal:v.seal,
  pressure:v.ecosystemPressure,worldSeed:v.worldSeed,day:v.day});
}
function foldSpec(distance,strain,pressure,attribute,rank,weave=0,domain=0){
 return {dc:16+Math.ceil(distance/4)+pressure+Math.floor(strain/12)-Math.max(weave,domain),
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:2,minutes:5};
}
function weaveSpec(area,minutes,strain,pressure,attribute,rank){
 return {dc:18+Math.ceil(area/4)+pressure+Math.floor(strain/12),
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:3+Math.ceil(minutes/120),minutes};
}
const strainAdded=check=>check.degree==='severe failure'?6:0;
function pocketSpec(capacity,minutes,strain,pressure,attribute,rank){
 return {dc:19+Math.ceil(capacity/2)+pressure+Math.floor(strain/12),
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:5+Math.ceil(minutes/180),minutes};
}
function adaptationSpec(progress,minutes,strain,pressure,attribute,rank){
 return {dc:18+pressure+Math.floor(strain/12)-(progress===2?1:0),
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:3+Math.ceil(minutes/90),minutes};
}
const pocketStrainAdded=check=>check.degree==='severe failure'?8:0;
function walkSpec(kind,minutes,risk,attribute,rank){
 if(!['prepare','enter','return'].includes(kind))throw Error('Original selected realm action required');
 return {dc:(kind==='enter'?19:18)+risk,
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:kind==='enter'?5:4,minutes};
}

// The original strict closing boundary applies to the full operation.
function walkWindow(q,kind,minute,minutes){
 const duration=kind==='prepare'?Number.isSafeInteger(minutes)&&minutes>=45&&minutes<=240:['enter','return'].includes(kind)&&minutes===10;
 return !!(q&&duration&&Number.isSafeInteger(minute)&&Number.isSafeInteger(q.openMinute)&&Number.isSafeInteger(q.closesMinute)&&minute>=q.openMinute&&minute+minutes<q.closesMinute);
}
// Only called on verified owner histories; no universal travel ability,
// extra resource or numerical mastery benefit inferred from a crossing.
function walkScope(q,rows,minute,prepared,active){
 const completed=[],directions={enter:[],return:[]};let arrival=null;
 for(const row of rows){
  const a=row.source,end=a.minute+(a.actualMinutes??a.minutes);
  if(end>minute||a.accepted===false||!a.check?.success)continue;
  if(a.kind==='enter'){
   arrival={sourceSeal:row.seal,completedMinute:end,risk:a.riskAdjustment};
   directions.enter.push(arrival);
  }else if(a.kind==='return'&&arrival){
   const back={sourceSeal:row.seal,completedMinute:end,risk:a.riskAdjustment};
   directions.return.push(back);
   completed.push({entrySeal:arrival.sourceSeal,returnSeal:row.seal,arrivedMinute:arrival.completedMinute,returnedMinute:end});
   arrival=null;
  }
 }
 return {routeId:q.routeId,planeId:q.planeId,openMinute:q.openMinute,closesMinute:q.closesMinute,
  entryWindowAvailable:!!prepared&&!active&&walkWindow(q,'enter',minute,10),
  returnWindowAvailable:!!active&&walkWindow(q,'return',minute,10),
  testedDirections:directions,completedExcursions:completed,noUniversalPortal:true};
}
// The source owners validate construction, custody, consent and chronology.
 // This read-only common view never moves an item or grants a rank.
function pocketWindow(space,minute){
 return !!(space&&Number.isSafeInteger(minute)&&minute>=space.opened&&minute+5<=space.expiresAt);
}
function pocketScope(build,moves,minute){
 // Allocate only quantities that actually return, once, in chronological
 // custody order. A matching later quantity cannot re-use already
 // withdrawn units. This is a read-only proof, not another stock owner.
 const history=moves.filter(x=>x.pocketSeal===build.sourceSeal&&x.minute+5<=minute&&pocketWindow(build,x.minute))
  .sort((a,b)=>a.minute-b.minute);
 const lots=[],pairs=[],seen=new Set(),workloads=[];let last=build.opened,held=0,work=null;
 for(const move of history){
  if(typeof move.sourceSeal!=='string'||seen.has(move.sourceSeal)||move.minute<last||
   typeof move.item!=='string'||!Number.isSafeInteger(move.units)||move.units<=0||!['store','retrieve'].includes(move.direction))continue;
  if(move.direction==='store'){
   if(held+move.units>build.capacity)continue;
   if(held===0)work={sourceSeals:[],items:[],peakUnits:0,storedUnits:0};
   lots.push({storeSeal:move.sourceSeal,item:move.item,units:move.units,remaining:move.units,retrievals:[]});held+=move.units;
   work.items=[...new Set([...work.items,move.item])];work.storedUnits+=move.units;work.peakUnits=Math.max(work.peakUnits,held);
  }else{
   const available=lots.filter(x=>x.item===move.item&&x.remaining>0);
   if(available.reduce((n,x)=>n+x.remaining,0)<move.units)continue;
   let remaining=move.units;
   for(const lot of available){
    const units=Math.min(remaining,lot.remaining);if(!units)break;
    lot.remaining-=units;remaining-=units;held-=units;
    lot.retrievals.push({retrieveSeal:move.sourceSeal,units,completedMinute:move.minute+5});
    if(lot.remaining===0){
     const pair={storeSeal:lot.storeSeal,retrieveSeal:move.sourceSeal,completedMinute:move.minute+5};
     // Keep the existing simple one-transfer proof shape. Split returns
     // need every actual receipt, not only the last withdrawal.
     if(lot.retrievals.length>1||units!==move.units)Object.assign(pair,{returnedUnits:lot.units,retrievals:structuredClone(lot.retrievals)});
     pairs.push(pair);
    }
   }
  }
  if(work){work.sourceSeals.push(move.sourceSeal);if(held===0){workloads.push({...work,completedMinute:move.minute+5});work=null;}}
  seen.add(move.sourceSeal);last=move.minute+5;
 }
 return {pocketId:build.pocketId,sourceSeal:build.sourceSeal,capacity:build.capacity,
  completedTransfers:seen.size,completedReturns:pairs,completedWorkloads:workloads,heldUnits:held,accessWindowAvailable:pocketWindow(build,minute),noLivingStorage:true,noRealmTransit:true};
}
// Read-only, owner-verified construction and fully returned custody workloads.
// No extra transfer, reserve, skill progress, or automatic new storage.
const DEGREES=require('./scoped-capability-mastery').DEGREES;
function pocketMastery(rows,scopes,minute){
 const attempts=rows.flatMap(row=>{
  const q=row?.source,d=q?.witness?.details;
  if(!q||!['pocket','pocket-construction'].includes(q.kind)||q.accepted===false||!q.check||q.weaveEnvelopeProtocol!==1)return [];
  const end=q.minute+(q.actualMinutes??q.minutes),segmentId=q.segmentId??d?.segmentId,capacity=q.capacity??d?.capacityUnits,lifetime=q.lifetime??d?.lifetimeHours,supportSeal=q.weaveSourceSeal??q.supportSeal;
  if(!Number.isSafeInteger(end)||end>minute||typeof segmentId!=='string'||!Number.isSafeInteger(capacity)||capacity<1||capacity>8||!Number.isSafeInteger(lifetime)||lifetime<24||![0,3,6].includes(q.riskAdjustment)||typeof supportSeal!=='string')return [];
  return [{seal:row.seal,segmentId,capacity,lifetime,supportSeal,end,expires:end+lifetime*60,risk:q.riskAdjustment,success:q.check.success,degree:q.check.degree}];
 });
 const keys=[...new Set(attempts.map(x=>x.segmentId))],strong=x=>['strong','exceptional'].includes(x.degree);
 return keys.map(segmentId=>{
  const events=[];
  for(const build of attempts.filter(x=>x.segmentId===segmentId)){
   events.push({at:build.end,build});
   if(!build.success)continue;
   const storage=scopes.find(x=>x.sourceSeal===build.seal);
   if(!storage)continue;
   for(const w of storage.completedWorkloads||[])if(w.completedMinute<=minute)events.push({at:w.completedMinute,build,work:w});
   if(build.expires<=minute&&storage.heldUnits>0)events.push({at:build.expires,build,stranded:true});
  }
  events.sort((a,b)=>a.at-b.at||Number(!!a.work)-Number(!!b.work));
  let degree=0,currentDegree=0,sourceSeals=[],currentSourceSeals=[],completedMinute=null,lastAdverse=null,clean=[],workloads=[],adaptations=[],integrations=[];
  function raise(n,seals,at){
   if(n>currentDegree){currentDegree=n;currentSourceSeals=[...new Set([...currentSourceSeals,...seals])];}
   if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];completedMinute=at;}
  }
  function adverse(at){lastAdverse=at;clean=[];currentDegree=0;currentSourceSeals=[];}
  for(const e of events){
   const b=e.build;
   if(e.stranded){adverse(e.at);continue;}
   if(!e.work){raise(1,[b.seal],e.at);if(!b.success)adverse(e.at);else raise(2,[b.seal],e.at);continue;}
   if(lastAdverse!==null&&b.end<=lastAdverse)continue;
   const w={...e.work,constructionSeal:b.seal,capacity:b.capacity,risk:b.risk,lifetime:b.lifetime};
   const seals=[b.seal,...w.sourceSeals],prior=clean.find(x=>x.work.sourceSeals[0]!==w.sourceSeals[0]);
   const differs=x=>x.work.peakUnits!==w.peakUnits||x.work.items.slice().sort().join('|')!==w.items.slice().sort().join('|')||x.build.capacity!==b.capacity||x.build.lifetime!==b.lifetime;
   const proof=x=>[x.build.seal,...x.work.sourceSeals,...seals];
   if(prior)raise(3,proof(prior),e.at);
   const varied=clean.find(differs);if(varied)raise(4,proof(varied),e.at);
   const stable=strong(b)&&clean.find(x=>x.build.seal!==b.seal&&strong(x.build)&&differs(x));if(stable)raise(5,proof(stable),e.at);
   const baseline=strong(b)&&clean.find(x=>strong(x.build)&&x.build.risk<b.risk&&x.build.capacity<=b.capacity&&x.work.peakUnits<=w.peakUnits);
   if(currentDegree>=5&&baseline){
    const a={constructionSeal:b.seal,baselineSeal:baseline.build.seal,fromRisk:baseline.build.risk,toRisk:b.risk,sourceSeals:proof(baseline),completedMinute:e.at};
    adaptations.push(a);raise(6,a.sourceSeals,e.at);
   }
   const adapted=adaptations.findLast(x=>x.constructionSeal===b.seal&&x.completedMinute>(lastAdverse??-1)&&x.completedMinute<=e.at);
   if(currentDegree>=6&&adapted&&w.peakUnits===b.capacity){
    const v={constructionSeal:b.seal,weaveSourceSeal:b.supportSeal,sourceSeals:[...new Set([b.supportSeal,...adapted.sourceSeals,...seals])],completedMinute:e.at};
    integrations.push(v);raise(7,v.sourceSeals,e.at);
   }
   workloads.push(w);clean.push({build:b,work:w});
  }
  return {scope:{stage:5,application:'pocket-construction-and-custody',boundaryId:'riftglass_wardline',segmentId},degree,name:DEGREES[degree],sourceSeals,completedMinute,currentDegree,currentSourceSeals,lastAdverse,completedWorkloads:workloads,adaptations,integrations,noAdditionalNumericalBenefit:true,noLivingStorage:true,noRealmTransit:true};
 });
}
module.exports=Object.freeze({pocketMastery,pressureAdjust,pressureIdentity,foldSpec,weaveSpec,pocketSpec,pocketWindow,pocketScope,adaptationSpec,walkSpec,walkWindow,walkScope,strainAdded,pocketStrainAdded});
