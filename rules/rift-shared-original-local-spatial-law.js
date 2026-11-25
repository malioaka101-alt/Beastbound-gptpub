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
function walkSpec(kind,minutes,risk,attribute,rank,localAdaptation=0){
 if(!['prepare','enter','return'].includes(kind))throw Error('Original selected realm action required');
 return {dc:(kind==='enter'?19:18)+risk-(kind==='enter'&&localAdaptation===1?1:0),
  modifier:Math.floor((attribute-10)/2)+2*rank,stamina:kind==='enter'?5:4,minutes};
}

// A selected passage begins at the mortal Riftglass exterior. Only a real
// previously formed local physiological exposure covering the full entry
// can help that crossing. Never apply exterior adaptation to foreign return.
function walkEntrySupport(route,rows,kind,minute,risk,minutes){
 if(kind!=='enter'||route?.boundaryId!=='riftglass_wardline'||minutes!==10)return null;
 return require('./rift-adaptation-capability').support(rows,minute,risk,minutes);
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
// Personally developed directional passage plan. The two thresholds are
// the actual exterior boundary pressure classes, not claims about the
// foreign plane. The return is still a separate ordinary operation;
// an unplanned safe return always remains legal and may earn no design proof.
function walkPassageDesign(route,rows,minute,risk,p){
 if(p===undefined)return null;
 const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).sort().join('|')!=='baseEntrySeal|countertest|designId|entryRisk|method|observation|purpose|returnByMinute|returnRisk'||
  p.method!=='directional-pressure-plan'||!['innovation','countertest'].includes(p.purpose)||
  typeof p.designId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(p.designId)||
  typeof p.baseEntrySeal!=='string'||!prose(p.observation)||!prose(p.countertest)||
  ![0,3,6].includes(p.entryRisk)||![0,3,6].includes(p.returnRisk)||p.entryRisk!==risk||
  !walkWindow(route,'enter',minute,10)||!Number.isSafeInteger(p.returnByMinute)||
  p.returnByMinute<minute+20||p.returnByMinute>=route.closesMinute)return false;
 const h=walkMastery(route,rows,minute)[0];
 if(!h)return false;
 const clean=x=>x.completedMinute>(h.lastAdverse??-1);
 const base=h.completedExcursions.find(x=>x.entrySeal===p.baseEntrySeal);
 if(!base||!base.strong)return false;
 if(p.purpose==='innovation'){
  const integration=h.integrations.find(x=>x.entrySeal===p.baseEntrySeal&&clean(x));
  if(h.currentDegree<7||!integration||p.entryRisk===p.returnRisk||
   p.entryRisk>base.entryRisk||p.returnRisk>base.returnRisk||
   h.innovations.some(x=>x.designId===p.designId))return false;
 }else{
  const previous=h.innovations.find(x=>x.entrySeal===p.baseEntrySeal&&x.designId===p.designId&&clean(x));
  const old=base.design;
  if(h.currentDegree<8||!previous||old?.purpose!=='innovation'||old.observation!==p.observation||
   old.countertest===p.countertest||p.entryRisk<base.entryRisk||p.returnRisk<base.returnRisk||
   (p.entryRisk===base.entryRisk&&p.returnRisk===base.returnRisk)||
   p.returnByMinute-minute>old.returnByMinute-old.entryMinute)return false;
 }
 return {...structuredClone(p),entryMinute:minute,noGuaranteedReturn:true,noForeignPressureImmunity:true};
}
// Candidate Realm Walking mastery is scoped to the same actually measured
// passage. Only read an already owner-verified history. A completed return
// is not a new action, proof of other routes, or a bonus to original checks.
// Adverse work withdraws current confidence without erasing past achievement.
function walkMastery(route,rows,minute){
 if(!route||typeof route.routeId!=='string'||typeof route.planeId!=='string'||!Number.isSafeInteger(minute))return [];
 const events=rows.filter(row=>{
  const a=row?.source,d=a?.actualMinutes??a?.minutes;
  return typeof row?.seal==='string'&&a?.routeId===route.routeId&&a.accepted!==false&&a.check&&
   [0,3,6].includes(a.riskAdjustment)&&Number.isSafeInteger(a.minute)&&Number.isSafeInteger(d)&&a.minute+d<=minute&&
   walkWindow(route,a.kind,a.minute,d);
 });
 if(!events.length)return [];
 let degree=0,currentDegree=0,completedMinute=null,lastAdverse=null,sourceSeals=[],currentSourceSeals=[],preparation=null,entry=null,clean=[],excursions=[],adaptations=[],integrations=[],innovations=[],peaks=[],last=-1;
 const seen=new Set(),strong=a=>['strong','exceptional'].includes(a.check.degree),
  riskEqual=(a,b)=>a.entryRisk===b.entryRisk&&a.returnRisk===b.returnRisk,
  higher=(a,b)=>a.entryRisk>=b.entryRisk&&a.returnRisk>=b.returnRisk&&!riskEqual(a,b);
 function raise(n,seals,at){
  if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];completedMinute=at;}
  if(n>currentDegree){currentDegree=n;currentSourceSeals=[...new Set([...currentSourceSeals,...seals])];}
 }
 for(const row of events){
  const a=row.source,end=a.minute+(a.actualMinutes??a.minutes);
  if(seen.has(row.seal)||a.minute<last)continue;
  seen.add(row.seal);last=end;
  raise(1,[row.seal],end);
  if(!a.check.success||a.wounded||a.woundsAfter?.some(n=>n!==0)){
   lastAdverse=end;currentDegree=0;currentSourceSeals=[];clean=[];entry=null;continue;
  }
  if(a.kind==='prepare'){
   preparation=row;raise(2,[row.seal],end);continue;
  }
  if(!preparation)continue;
  if(a.kind==='enter'){
   if(entry)continue;
   entry=row;raise(2,[preparation.seal,row.seal],end);continue;
  }
  if(!entry)continue;
  const excursion={entrySeal:entry.seal,returnSeal:row.seal,
   entryRisk:entry.source.riskAdjustment,returnRisk:a.riskAdjustment,
   arrivedMinute:entry.source.minute+(entry.source.actualMinutes??entry.source.minutes),returnedMinute:end,
   strong:strong(entry.source)&&strong(a),sourceSeals:[preparation.seal,entry.seal,row.seal]};
  const support=entry.source.walkAdaptationSupportProtocol===1?entry.source.walkAdaptationSupport:null,
   design=entry.source.walkPassageDesignProtocol===1?entry.source.walkPassageDesignResolution:null;
  if(design)excursion.design=structuredClone(design);
  const oldDegree=currentDegree;
  raise(3,excursion.sourceSeals,end);
  const varied=clean.find(x=>!riskEqual(x,excursion));
  if(varied)raise(4,[...varied.sourceSeals,...excursion.sourceSeals],end);
  const stable=excursion.strong&&clean.find(x=>x.strong&&!riskEqual(x,excursion));
  if(stable)raise(5,[...stable.sourceSeals,...excursion.sourceSeals],end);
  // A separate later strong traversal must cover a genuinely increased
  // pressure envelope in at least one direction, with neither reduced.
  const baseline=excursion.strong&&oldDegree>=5&&clean.find(x=>x.strong&&higher(excursion,x)&&
   clean.every(y=>y.entryRisk<=excursion.entryRisk&&y.returnRisk<=excursion.returnRisk)&&
   (excursion.entryRisk>Math.max(...clean.map(y=>y.entryRisk))||excursion.returnRisk>Math.max(...clean.map(y=>y.returnRisk))));
  if(baseline){
   const v={baselineEntrySeal:baseline.entrySeal,entrySeal:excursion.entrySeal,returnSeal:excursion.returnSeal,
    entryRisk:excursion.entryRisk,returnRisk:excursion.returnRisk,
    sourceSeals:[...new Set([...baseline.sourceSeals,...excursion.sourceSeals])],completedMinute:end};
   adaptations.push(v);raise(6,v.sourceSeals,end);
  }
  // Degree VII integrates the exact independently verified local
  // adaptation control into the adapted passage, then completes the real
  // return. Never count a foreign return as locally protected, or a
  // later unrelated crossing as proof of the earlier adapted excursion.
  const adapted=adaptations.findLast(x=>x.entrySeal===excursion.entrySeal&&x.returnSeal===excursion.returnSeal);
  if(currentDegree>=6&&adapted&&support?.controlDC===1&&
   typeof support.sourceSeal==='string'&&typeof support.formationSeal==='string'&&
   support.testedRisk>=excursion.entryRisk&&support.testedMinutes>=10){
   const proof={entrySeal:excursion.entrySeal,returnSeal:excursion.returnSeal,
    adaptationSeal:support.sourceSeal,formationSeal:support.formationSeal,
    sourceSeals:[...new Set([...adapted.sourceSeals,support.sourceSeal,support.formationSeal])],completedMinute:end};
   integrations.push(proof);raise(7,proof.sourceSeals,end);
  }
  // A personally planned asymmetrical pressure crossing must really
  // meet its selected entry and return classes and close its actual
  // return on time. A changed, harder envelope must be completed at
  // exceptional degree in both directions for the peak. No extra die.
  const matched=design&&support?.controlDC===1&&excursion.strong&&
   design.entryRisk===excursion.entryRisk&&design.returnRisk===excursion.returnRisk&&
   design.entryMinute===entry.source.minute&&end<=design.returnByMinute;
  if(matched&&design.purpose==='innovation'&&oldDegree>=7){
   const prior=integrations.findLast(x=>x.entrySeal===design.baseEntrySeal&&x.completedMinute<=entry.source.minute&&x.completedMinute>(lastAdverse??-1));
   if(prior){
    const proof={entrySeal:excursion.entrySeal,returnSeal:excursion.returnSeal,designId:design.designId,
     sourceSeals:[...new Set([...prior.sourceSeals,...excursion.sourceSeals,support.sourceSeal,support.formationSeal])],completedMinute:end};
    innovations.push(proof);raise(8,proof.sourceSeals,end);
   }
  }else if(matched&&design.purpose==='countertest'&&oldDegree>=8&&
   entry.source.check.degree==='exceptional'&&a.check.degree==='exceptional'){
   const prior=innovations.findLast(x=>x.entrySeal===design.baseEntrySeal&&x.designId===design.designId&&x.completedMinute<=entry.source.minute&&x.completedMinute>(lastAdverse??-1));
   const base=excursions.find(x=>x.entrySeal===design.baseEntrySeal);
   if(prior&&base&&higher(excursion,base)){
    const proof={entrySeal:excursion.entrySeal,returnSeal:excursion.returnSeal,designId:design.designId,
     sourceSeals:[...new Set([...prior.sourceSeals,...excursion.sourceSeals,support.sourceSeal,support.formationSeal])],completedMinute:end};
    peaks.push(proof);raise(9,proof.sourceSeals,end);
   }
  }
  excursions.push(excursion);clean.push(excursion);entry=null;
 }
 return [{scope:{stage:7,application:'selected-realm-traversal',routeId:route.routeId,planeId:route.planeId},
  degree,name:DEGREES[degree],sourceSeals,currentDegree,currentSourceSeals,completedMinute,lastAdverse,
  completedExcursions:excursions,adaptations,integrations,innovations,peaks,noAdditionalNumericalBenefit:true,noUniversalPortal:true}];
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
   if(held===0)work={sourceSeals:[],items:[],peakUnits:0,storedUnits:0,fullLoads:[]};
   lots.push({storeSeal:move.sourceSeal,item:move.item,units:move.units,remaining:move.units,retrievals:[]});held+=move.units;
   work.items=[...new Set([...work.items,move.item])];work.storedUnits+=move.units;work.peakUnits=Math.max(work.peakUnits,held);
   if(held===build.capacity){const load={};for(const lot of lots)if(lot.remaining)load[lot.item]=(load[lot.item]||0)+lot.remaining;work.fullLoads.push({sourceSeal:move.sourceSeal,items:load,completedMinute:move.minute+5});}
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
// Personal storage allocation: a witnessed design for one finite pocket,
// followed by actual simultaneous mixed-load storage and complete retrieval.
// The allocation is a tested operating pattern, not a second inventory.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),strongBuild=x=>['strong','exceptional'].includes(x?.check?.degree);
function pocketDesign(rows,q){
 const d=q.witness?.details,p=d?.storageDesign;
 if(p===undefined)return null;
 const minute=q.minute,risk=q.riskAdjustment,capacity=d.capacityUnits,lifetime=d.lifetimeHours,
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!p||Object.keys(p).sort().join('|')!=='allocation|baseSeal|countertest|designId|method|observation|purpose'||
  p.method!=='separated-loads'||!['innovation','countertest'].includes(p.purpose)||typeof p.designId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(p.designId)||
  !prose(p.observation)||!prose(p.countertest)||!p.allocation||Array.isArray(p.allocation)||typeof p.allocation!=='object'||
  Object.keys(p.allocation).length<2||Object.keys(p.allocation).length>4||
  Object.entries(p.allocation).some(([k,v])=>!Object.hasOwn(require('../engine').RESOURCES,k)||!Number.isInteger(v)||v<1)||
  Object.values(p.allocation).reduce((a,b)=>a+b,0)!==capacity)return false;
 const h=rows.filter(x=>{const a=x.source,b=a.witness?.details;return ['pocket','pocket-construction'].includes(a.kind)&&a.accepted!==false&&a.check&&a.minute+(a.actualMinutes??a.minutes)<=minute&&(a.segmentId??b?.segmentId)===d.segmentId;});
 const bad=h.findLast(x=>!x.source.check.success),base=h.find(x=>x.seal===p.baseSeal&&x.source.check.success&&strongBuild(x.source));
 if(!base||bad&&h.indexOf(base)<=h.indexOf(bad))return false;
 const a=base.source,b=a.witness.details,cap=a.capacity??b.capacityUnits,life=a.lifetime??b.lifetimeHours,pressure=a.riskAdjustment;
 if(p.purpose==='innovation'){
  if(cap<capacity||life<lifetime||pressure<risk||h.some(x=>x.source.check.success&&x.source.storageDesignResolution?.designId===p.designId))return false;
 }else{
  const old=a.storageDesignResolution;
  if(old?.purpose!=='innovation'||old.designId!==p.designId||old.observation!==p.observation||old.countertest===p.countertest||
   !same(Object.keys(old.allocation).sort(),Object.keys(p.allocation).sort())||
   Object.keys(old.allocation).some(k=>p.allocation[k]<old.allocation[k])||
   capacity<cap||lifetime<life||risk<pressure||!(capacity>cap||lifetime>life||risk>pressure))return false;
 }
 return {...structuredClone(p),capacity,lifetime,risk,noExtraCapacity:true};
}
const DEGREES=require('./scoped-capability-mastery').DEGREES;
function pocketMastery(rows,scopes,minute){
 const attempts=rows.flatMap(row=>{
  const q=row?.source,d=q?.witness?.details;
  if(!q||!['pocket','pocket-construction'].includes(q.kind)||q.accepted===false||!q.check||q.weaveEnvelopeProtocol!==1)return [];
  const end=q.minute+(q.actualMinutes??q.minutes),segmentId=q.segmentId??d?.segmentId,capacity=q.capacity??d?.capacityUnits,lifetime=q.lifetime??d?.lifetimeHours,supportSeal=q.weaveSourceSeal??q.supportSeal;
  if(!Number.isSafeInteger(end)||end>minute||typeof segmentId!=='string'||!Number.isSafeInteger(capacity)||capacity<1||capacity>8||!Number.isSafeInteger(lifetime)||lifetime<24||![0,3,6].includes(q.riskAdjustment)||typeof supportSeal!=='string')return [];
  return [{seal:row.seal,segmentId,capacity,lifetime,supportSeal,start:q.minute,end,expires:end+lifetime*60,risk:q.riskAdjustment,success:q.check.success,degree:q.check.degree,design:q.storageDesignProtocol===1?q.storageDesignResolution:null}];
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
  let degree=0,currentDegree=0,sourceSeals=[],currentSourceSeals=[],completedMinute=null,lastAdverse=null,clean=[],workloads=[],adaptations=[],integrations=[],innovations=[],peaks=[];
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
   const matches=b.design&&w.fullLoads?.some(x=>same(Object.entries(x.items).sort(),Object.entries(b.design.allocation).sort()));
   if(matches&&strong(b)&&b.design.purpose==='innovation'&&currentDegree>=7){
    const prior=integrations.findLast(x=>x.constructionSeal===b.design.baseSeal&&x.completedMinute<=b.start&&x.completedMinute>(lastAdverse??-1));
    if(prior){const v={constructionSeal:b.seal,designId:b.design.designId,sourceSeals:[...new Set([...prior.sourceSeals,...seals])],completedMinute:e.at};innovations.push(v);raise(8,v.sourceSeals,e.at);}
   }else if(matches&&b.degree==='exceptional'&&b.design.purpose==='countertest'&&currentDegree>=8){
    const prior=innovations.findLast(x=>x.constructionSeal===b.design.baseSeal&&x.designId===b.design.designId&&x.completedMinute<=b.start&&x.completedMinute>(lastAdverse??-1));
    const base=attempts.find(x=>x.seal===b.design.baseSeal),changedLoad=base&&(b.capacity>base.capacity||b.risk>base.risk),testedLifetime=base&&b.lifetime>base.lifetime&&w.fullLoads?.some(x=>x.completedMinute>b.end+base.lifetime*60&&same(Object.entries(x.items).sort(),Object.entries(b.design.allocation).sort()));
    if(prior&&(changedLoad||testedLifetime)){const v={constructionSeal:b.seal,designId:prior.designId,sourceSeals:[...new Set([...prior.sourceSeals,...seals])],completedMinute:e.at};peaks.push(v);raise(9,v.sourceSeals,e.at);}
   }
   workloads.push(w);clean.push({build:b,work:w});
  }
  return {scope:{stage:5,application:'pocket-construction-and-custody',boundaryId:'riftglass_wardline',segmentId},degree,name:DEGREES[degree],sourceSeals,completedMinute,currentDegree,currentSourceSeals,lastAdverse,completedWorkloads:workloads,adaptations,integrations,innovations,peaks,noAdditionalNumericalBenefit:true,noLivingStorage:true,noRealmTransit:true};
 });
}
module.exports=Object.freeze({pocketMastery,pocketDesign,pressureAdjust,pressureIdentity,foldSpec,weaveSpec,pocketSpec,pocketWindow,pocketScope,adaptationSpec,walkSpec,walkEntrySupport,walkPassageDesign,walkWindow,walkScope,walkMastery,strainAdded,pocketStrainAdded});
