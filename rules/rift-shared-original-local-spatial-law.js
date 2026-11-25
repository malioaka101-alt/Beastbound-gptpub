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
 const lots=[],pairs=[],seen=new Set();let last=build.opened,held=0;
 for(const move of history){
  if(typeof move.sourceSeal!=='string'||seen.has(move.sourceSeal)||move.minute<last||
   typeof move.item!=='string'||!Number.isSafeInteger(move.units)||move.units<=0||!['store','retrieve'].includes(move.direction))continue;
  if(move.direction==='store'){
   if(held+move.units>build.capacity)continue;
   lots.push({storeSeal:move.sourceSeal,item:move.item,units:move.units,remaining:move.units,retrievals:[]});held+=move.units;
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
  seen.add(move.sourceSeal);last=move.minute+5;
 }
 return {pocketId:build.pocketId,sourceSeal:build.sourceSeal,capacity:build.capacity,
  completedTransfers:seen.size,completedReturns:pairs,accessWindowAvailable:pocketWindow(build,minute),noLivingStorage:true,noRealmTransit:true};
}
module.exports=Object.freeze({pressureAdjust,pressureIdentity,foldSpec,weaveSpec,pocketSpec,pocketWindow,pocketScope,adaptationSpec,walkSpec,walkWindow,walkScope,strainAdded,pocketStrainAdded});
