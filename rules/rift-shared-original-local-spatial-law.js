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
 const history=moves.filter(x=>x.pocketSeal===build.sourceSeal&&x.minute+5<=minute);
 const pairs=[];
 for(const back of history.filter(x=>x.direction==='retrieve')){
  const store=history.find(x=>x.direction==='store'&&x.minute+5<=back.minute&&x.item===back.item&&x.units===back.units&&!pairs.some(p=>p.storeSeal===x.sourceSeal));
  if(store)pairs.push({storeSeal:store.sourceSeal,retrieveSeal:back.sourceSeal,completedMinute:back.minute+5});
 }
 return {pocketId:build.pocketId,sourceSeal:build.sourceSeal,capacity:build.capacity,
  completedTransfers:history.length,completedReturns:pairs,accessWindowAvailable:pocketWindow(build,minute),noLivingStorage:true,noRealmTransit:true};
}
module.exports=Object.freeze({pressureAdjust,pressureIdentity,foldSpec,weaveSpec,pocketSpec,pocketWindow,pocketScope,adaptationSpec,walkSpec,walkWindow,walkScope,strainAdded,pocketStrainAdded});
