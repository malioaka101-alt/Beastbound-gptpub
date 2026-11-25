'use strict';
// Authored cultivation methods are retained knowledge of actual native
// procedures. They do not own progress, energy, breakthroughs or dice.
// Initial integration covers the early native discipline practice owners.
const Crypto=require('node:crypto'),C=require('./core'),D=require('./disciplines');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,ORIGIN='authored-native-cultivation-method-v2',WITNESS='witnessed-authored-cultivation-method-v2';
const systems=['meridian','arcane','soul','body','rift'],MANUSCRIPT='cultivation_method';
function identity(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate authored cultivation method required');
 require('./character').candidatePhenotype(s);
 return s.player.capabilityProfile.grouped.source.actorId;
}
function targetNow(s,system){
 const early=D.currentTarget(s,system);if(early)return early;
 if(system==='meridian'&&s.player.meridian.stage===3&&s.player.meridian.gates?.length===108)return 'sea';
 if(system==='arcane'&&s.player.arcane.circles===2)return 'circle3';
 return null;
}
function allowed(system,target){
 if(system==='meridian'&&target==='sea')return require('./meridian-shared-original-sea').METHODS;
 if(system==='arcane'&&target==='circle3')return D.MATRIX_FOCI;
 if(!systems.includes(system)||!Object.hasOwn(D.KEYS[system].tracks,target))throw Error('Actual supported native cultivation target required');
 return system==='body'?(target==='cycle1'?['muscle','tendon','recovery']:['bone','marrow','recovery']):D.KEYS[system].focus;
}
function sequence(system,target,order){
 const f=allowed(system,target);
 if(!Array.isArray(order)||!int(order.length,1,24)||order.some(x=>!f.includes(x)))throw Error('Cultivation method includes incompatible native practices');
 return [...order];
}
function sourceGroups(s,system){
 const r=s.table?.disciplineTraining?.[system],rites=s.table?.powerPhysiology?.[system]?.candidateRites||[],groups=[];
 if(r?.candidateSessions?.length)groups.push({target:r.target,rows:r.candidateSessions,points:r.points});
 for(const rite of rites){
  const q=rite.source;if(rite.seal!==hash(q))throw Error('Altered native cultivation rite');
  if(q.preparation?.length)groups.push({target:q.target,rows:q.preparation,points:q.preparation.at(-1).source.response.next/1000});
 }
 for(const group of r?.discardedMethodEvidence||[]){
  if(group.seal!==hash(group.source))throw Error('Altered discarded cultivation knowledge evidence');
  const q=group.source;groups.push({target:q.target,rows:q.rows,points:q.rows.at(-1).source.response.next/1000});
 }
 return groups;
}
// Validate the original native preparation, not a standalone claimed
// check or a copied numerical method bonus.
function verifiedEvidence(s,system,target,minute){
 const owner=require('./'+system+'-early-capability');
 owner.permanent(s);
 const found=new Map();
 if(system==='meridian'&&target==='sea'){
  for(const row of s.table.meridianSeaFormation?.candidateAttempts||[]){
   const q=row.source;if(q.check.success&&q.finished<=minute)found.set(row.seal,{method:q.method});
  }
  return found;
 }
 if(system==='arcane'&&target==='circle3'){
  for(const row of s.table.powerPhysiology?.arcane?.candidateLater||[]){
   const q=row.source;if(q.target===3&&q.check.success&&q.started+q.minutes<=minute)found.set(row.seal,{method:q.attempt.focus,design:q.attempt.design});
  }
  return found;
 }
 for(const g of sourceGroups(s,system)){
  if(g.target!==target)continue;
  owner.preparation(s,{candidateSessions:g.rows,points:g.points},target);
  for(const r of g.rows)if(r.source.check.success&&r.source.started+r.source.minutes<=minute)found.set(r.seal,r.source);
 }
 return found;
}
function guide(s,system,target,order,at,guideId,witness){
 const E=require('../engine'),d=witness?.details,clock={world:{minutes:at}};
 if(witness?.type!=='story'||witness.day!==E.day(clock)||witness.time!==E.clock(clock)||d?.origin!==WITNESS||
  d.actorId!==s.player.capabilityProfile.grouped.source.actorId||d.system!==system||d.target!==target||
  !eq(d.order,order)||d.guideId!==guideId||d.decision!=='accepted'||d.noAutomaticLearning!==true||
  typeof d.actualExplanation!=='string'||d.actualExplanation.trim().length<24)
  throw Error('Actual voluntary witnessed method explanation required');
 const theory=D.witnessedTheory(s,system,guideId,at);
 if(!theory)throw Error('Actual relevant prior theory required');
 return {guideId,theory,witness:structuredClone(witness)};
}
// Retained native routine derived from the independently resolved prefix.
// Select on an existing method draw, not an additional decision roll.
function independentSelection(system,target,history,methodNumber){
 if(methodNumber!==1)return null;
 const evidence=[],seen=new Set();
 for(const row of history){
  const q=row?.source;
  if(q?.system!==system||q.target!==target||q.accepted!==true||q.check?.success!==true||!allowed(system,target).includes(q.method)||seen.has(q.method))continue;
  seen.add(q.method);evidence.push({focus:q.method,seal:row.seal});
  if(evidence.length===2)break;
 }
 if(evidence.length<2)return null;
 const order=evidence.map(x=>x.focus),id=hash({system,target,order,evidence}),uses=history.filter(r=>r.source?.authoredMethod?.id===id).length;
 return {version:1,id,system,target,order,evidence,method:order[uses%order.length]};
}
// New routine selection preserves the old protocol for earlier receipts.
// A retained routine can replace only a native focus that is itself in
// the routine; it cannot permanently suppress another needed function.
function selectIndependent(s,p,system,target,history,methodNumber,minute,claimed){
 if(claimed?.version===1)return independentSelection(system,target,history,methodNumber);
 const f=allowed(system,target);
 if(!int(methodNumber,1,f.length))return null;
 const seen=new Map();
 for(const row of history){
  const q=row.source;if(q.system===system&&q.target===target&&q.accepted===true&&q.check?.success===true&&!seen.has(q.method))seen.set(q.method,row.seal);
 }
 function plan(order,extra={}){
  try{sequence(system,target,order);}catch{return null;}
  if(f[methodNumber-1]!==order[0]||[...new Set(order)].some(x=>!seen.has(x)))return null;
  const evidence=[...new Set(order)].map(focus=>({focus,seal:seen.get(focus)})),id=hash({system,target,order,evidence});
  const uses=history.filter(r=>r.source?.authoredMethod?.id===id).length;
  return {version:2,id,system,target,order:[...order],evidence,method:order[uses%order.length],...extra};
 }
 // Knowledge successfully reconstructed from a formerly held page stays
 // with the person after its physical ownership changes.
 if(!claimed||claimed.retainedFrom!==undefined){
  for(const row of history){
   const q=row.source,a=q.authoredMethod;
   if(q.check?.success!==true||a?.version!==2||!a.manuscript||a.system!==system||a.target!==target||claimed&&row.seal!==claimed.retainedFrom)continue;
   const retained=plan(a.order,{retainedFrom:row.seal});
   if(retained)return retained;
  }
  if(claimed)return null;
 }
 if(!claimed||claimed.manuscript!==undefined){
  const custody=require('./independent-material-custody');
  for(const page of custody.independentStudyOptions(s,p,MANUSCRIPT,'composed',minute,claimed?.manuscript)){
   const x=page.composition;
   if(x?.system!==system||x.target!==target)continue;
   const guided=plan(x.order,{manuscript:page});
   if(guided)return guided;
  }
  if(claimed)return null;
 }
 const routine=independentSelection(system,target,history,1);
 return routine?plan(routine.order):null;
}
function historicalIndependent(s,p,minute,seal){
 if(s.mechanicsVersion!==2||!int(minute,0,s.world.minutes)||!p||typeof seal!=='string')return null;
 const row=Object.values(p.originalEarlyDisciplinePreparation||{}).flatMap(x=>x.sessions||[]).find(x=>x.seal===seal),q=row?.source;
 if(!q?.authoredMethod||!q.check?.success||q.startMinute+q.actualMinutes>minute||!require('./independent-original-discipline-preparation').verify(s,p,null,seal))return null;
 return {actorId:p.actorId,method:structuredClone(q.authoredMethod),sourceSeal:row.seal,demonstratedMinute:q.startMinute+q.actualMinutes};
}
function independentInstruction(s,system,target,order,at,witness,shift){
 const d=witness?.details,E=require('../engine'),clock={world:{minutes:at}},
  w=require('../world/simulation').peek(s),teacher=typeof d?.teacherId==='string'&&/^emergent:person_[0-9]+$/.test(d.teacherId)?w?.emergentPeople?.people?.[d.teacherId.slice(9)]:null;
 if(!teacher||witness.type!=='story'||witness.day!==E.day(clock)||witness.time!==E.clock(clock)||d.origin!==WITNESS||
  d.actorId!==s.player.capabilityProfile.grouped.source.actorId||d.system!==system||d.target!==target||!eq(d.order,order)||d.decision!=='accepted'||d.noAutomaticLearning!==true||
  typeof d.actualExplanation!=='string'||d.actualExplanation.trim().length<24||!witness.text.includes(teacher.name)||
  !require('../world/person-presence').historicalEmergentShift(teacher,shift,d.location,at))
  throw Error('Actual voluntary independent method instruction required');
 const proof=historicalIndependent(s,teacher,at,d.learnedSourceSeal);
 if(!proof||proof.method.system!==system||proof.method.target!==target||!eq(proof.method.order,order)||proof.method.id!==d.methodId)
  throw Error('Actual independently demonstrated teacher method required');
 return {teacherId:teacher.actorId,proof,witness:structuredClone(witness),shift:structuredClone(shift)};
}
function manuscriptInstruction(s,system,target,order,minute,authorId,manuscriptId){
 const actorId=identity(s);
 if(authorId===actorId)throw Error('A personally authored page is not an independent knowledge source');
 const page=require('./independent-material-custody').historicalOwnedManuscript(s,authorId,actorId,manuscriptId,minute);
 if(!page||!page.lastTransferSeal||page.techniqueId!==MANUSCRIPT||page.variationMode!=='composed'||page.composition?.system!==system||page.composition.target!==target||!eq(page.composition.order,order))
  throw Error('Actual compatible owned cultivation manuscript required');
 return {authorId,manuscriptId,creationSeal:page.creationSeal,transferSeal:page.lastTransferSeal,learnedSourceHash:page.learnedSourceHash};
}
function adaptation(parent,system,target,order){
 // Only native shared practice principles are carried between adjacent
 // early stages. A different target always requires new demonstration.
 const adjacent={meridian:['foundation','awakening'],arcane:['core','circle1'],body:['cycle1','cycle2']}[system];
 return !!parent&&!!adjacent&&parent.system===system&&parent.target===adjacent[0]&&target===adjacent[1]&&parent.order.some(x=>order.includes(x));
}
function records(s,throughSeal=null){
 const actorId=identity(s),all=s.table?.authoredCultivationMethods||[];
 const through=throughSeal===null?all.length-1:all.findIndex(r=>r.seal===throughSeal);
 if(throughSeal!==null&&through<0)throw Error('Exact prior authored method required');
 const rows=all.slice(0,through+1);
 if(!Array.isArray(rows))throw Error('Invalid authored cultivation knowledge');
 const known=new Map(),cache=new Map();let last=-1;
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==actorId||!int(q.learnedMinute,last,s.world.minutes)||typeof q.name!=='string'||q.name.trim()!==q.name||!int(q.name.length,3,100)||
   !['self-authored','guided-reconstruction','combined','independent-instruction','manuscript-reconstruction','adapted'].includes(q.route)||q.id!==hash({actorId,system:q.system,target:q.target,order:q.order})||known.has(q.id))throw Error('Altered authored cultivation method');
  sequence(q.system,q.target,q.order);
  const distinct=[...new Set(q.order)],key=q.system+'|'+q.target+'|'+q.learnedMinute;
  if(!cache.has(key))cache.set(key,verifiedEvidence(s,q.system,q.target,q.learnedMinute));
  const evidence=cache.get(key);
  if(!Array.isArray(q.evidence)||!eq(q.evidence.map(x=>x.focus),distinct)||q.evidence.some(x=>evidence.get(x.seal)?.method!==x.focus))throw Error('Actual demonstrated native method knowledge required');
  if(q.route==='guided-reconstruction'){
   if(!q.guidance||!eq(q.guidance,guide(s,q.system,q.target,q.order,q.learnedMinute,q.guidance.guideId,q.guidance.witness)))throw Error('Altered method explanation');
  }else if(q.route==='independent-instruction'){
   if(!q.guidance||!eq(q.guidance,independentInstruction(s,q.system,q.target,q.order,q.learnedMinute,q.guidance.witness,q.guidance.shift)))throw Error('Altered independent method instruction');
  }else if(q.route==='manuscript-reconstruction'){
   if(!q.guidance||!eq(q.guidance,manuscriptInstruction(s,q.system,q.target,q.order,q.learnedMinute,q.guidance.authorId,q.guidance.manuscriptId)))throw Error('Altered method manuscript proof');
  }else if(q.guidance!==undefined)throw Error('Unexpected method guidance');
  if(q.route==='adapted'){
   if(!adaptation(known.get(q.adaptedFrom)?.source,q.system,q.target,q.order))throw Error('Actual compatible cross-stage method adaptation required');
  }else if(q.adaptedFrom!==undefined)throw Error('Unexpected method predecessor');
  if(q.route==='combined'){
   if(!Array.isArray(q.parents)||q.parents.length!==2||q.parents[0]===q.parents[1])throw Error('Two genuinely learned compatible methods required');
   const parents=q.parents.map(id=>known.get(id)?.source);
   if(parents.some(p=>!p||p.system!==q.system||p.target!==q.target)||!eq(q.order,interleave(parents[0].order,parents[1].order)))throw Error('Actual compatible combined method required');
  }else if(q.parents!==undefined)throw Error('Unexpected combined method source');
  known.set(q.id,row);last=q.learnedMinute;
 }
 return known;
}
function interleave(a,b){const order=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(i<a.length)order.push(a[i]);if(i<b.length)order.push(b[i]);}return order;}
function learn(s,{system,target,order,name,parents,guideId,teacherId,witnessIndex,manuscript,adaptedFrom,...extra}={}){
 if(Object.keys(extra).length||typeof name!=='string'||!int(name.trim().length,3,100)||s.battle||s.encounter||s.table?.activeTacticalPursuit)throw Error('Actual safe authored cultivation knowledge required');
 return C.atomic(s,t=>{
  const actorId=identity(t),known=records(t),minute=t.world.minutes;
  let route='self-authored',guidance;
  if([parents,guideId,teacherId,manuscript,adaptedFrom].filter(x=>x!==undefined).length>1)throw Error('One actual method development source required');
  if(parents!==undefined){
   if(guideId!==undefined||teacherId!==undefined||witnessIndex!==undefined||order!==undefined||!Array.isArray(parents)||parents.length!==2||parents[0]===parents[1])throw Error('Two genuinely learned compatible methods required');
   const p=parents.map(id=>known.get(id)?.source);
   if(p.some(x=>!x||x.system!==system||x.target!==target))throw Error('Actual compatible combined method required');
   order=interleave(p[0].order,p[1].order);route='combined';
  }
  order=sequence(system,target,order);
  if(manuscript!==undefined){
   if(!manuscript||typeof manuscript.authorId!=='string'||typeof manuscript.manuscriptId!=='string'||Object.keys(manuscript).length!==2||witnessIndex!==undefined)throw Error('Exact owned method manuscript required');
   route='manuscript-reconstruction';guidance=manuscriptInstruction(t,system,target,order,minute,manuscript.authorId,manuscript.manuscriptId);
  }else if(adaptedFrom!==undefined){
   if(witnessIndex!==undefined||!adaptation(known.get(adaptedFrom)?.source,system,target,order))throw Error('Actual compatible cross-stage method adaptation required');
   route='adapted';
  }else if(teacherId!==undefined){
   if(guideId!==undefined||typeof teacherId!=='string')throw Error('One actual method teacher required');
   const witness=t.log?.[witnessIndex],world=require('../world/simulation').peek(t),teacher=world?.emergentPeople?.people?.[teacherId.slice(9)],
    shift=require('../world/person-presence').resolve(world,teacherId,t.world.location,Math.floor(minute/1440),minute%1440)?.presence;
   if(!teacher||teacher.status!=='active'||witness?.details?.teacherId!==teacherId||witness.details.location!==t.world.location||!shift||!t.chatRuntime?.scene?.includes(teacher.name))throw Error('Actual current present independent teacher required');
   route='independent-instruction';guidance=independentInstruction(t,system,target,order,minute,witness,shift);
  }else if(guideId!==undefined){route='guided-reconstruction';guidance=guide(t,system,target,order,minute,guideId,t.log?.[witnessIndex]);}
  else if(witnessIndex!==undefined)throw Error('Exact relevant guide required');
  const evidence=verifiedEvidence(t,system,target,minute),proof=[...new Set(order)].map(focus=>({focus,seal:[...evidence].find(([,x])=>x.method===focus)?.[0]}));
  if(proof.some(x=>!x.seal))throw Error('Actual demonstrated native method knowledge required; practise the missing function normally');
  const id=hash({actorId,system,target,order});
  if(known.has(id))throw Error('This exact functional method is already learned');
  const source={origin:ORIGIN,actorId,id,name:name.trim(),system,target,order,route,learnedMinute:minute,evidence:proof,...(parents?{parents:[...parents]}:{}),...(adaptedFrom!==undefined?{adaptedFrom}:{}),...(guidance?{guidance}:{})},row={source,seal:hash(source)};
  (t.table.authoredCultivationMethods||=[]).push(row);records(t);
  return {id,name:source.name,system,target,order,route,sourceSeal:row.seal,elapsedMinutes:0,noAutomaticProgress:true,noAdditionalRoll:true};
 });
}
function historicalPlayer(s,id,minute,seal){
 if(!int(minute,0,s.world.minutes)||typeof id!=='string'||typeof seal!=='string')return null;
 const row=records(s,seal).get(id),q=row?.source;
 if(row?.seal!==seal||q.learnedMinute>minute)return null;
 return {originalSourceHash:seal,learnedAtMinute:q.learnedMinute,composition:{system:q.system,target:q.target,order:[...q.order],name:q.name}};
}
function status(s,{system,...extra}={}){
 if(Object.keys(extra).length||system!==undefined&&!systems.includes(system))throw Error('Actual cultivation discipline required');
 return {methods:[...records(s).values()].filter(x=>!system||x.source.system===system).map(({source:q,seal})=>({id:q.id,name:q.name,system:q.system,target:q.target,order:[...q.order],route:q.route,sourceSeal:seal,...(q.adaptedFrom?{adaptedFrom:q.adaptedFrom}:{}),compatibleNow:targetNow(s,q.system)===q.target})),noPermanentPathLock:true};
}
function practice(s,{id,minutes,focus,gmContext,guidanceId,...extra}={}){
 if(Object.keys(extra).length||!int(minutes,15,480))throw Error('Actual authored method practice duration required');
 return C.atomic(s,t=>{
  const row=records(t).get(id),q=row?.source;
  if(!q||targetNow(t,q.system)!==q.target)throw Error('Actual compatible learned cultivation method required');
  const native=q.target==='sea'?t.table.meridianSeaFormation?.candidateAttempts||[]:q.target==='circle3'?(t.table.powerPhysiology?.arcane?.candidateLater||[]).filter(r=>r.source.target===3):t.table?.disciplineTraining?.[q.system]?.candidateSessions||[],
   count=native.filter(r=>r.source.started>=q.learnedMinute&&q.order.includes(r.source.method??r.source.attempt?.focus)).length;
  const method=focus??q.order[count%q.order.length];
  if(!q.order.includes(method))throw Error('Actual learned method does not contain that native practice');
  let out,receipt;
  if(q.target==='sea'||q.target==='circle3'){
   if(gmContext!==undefined)throw Error('Current advanced native owner does not yet support this contextual argument');
   const optional=guidanceId===undefined?{}:{guidanceId};
   if(q.target==='sea'){out=D.seaWork(t,{method,minutes,...optional});receipt=t.table.meridianSeaFormation.candidateAttempts.at(-1);}
   else{
    const evidence=verifiedEvidence(t,q.system,q.target,q.learnedMinute),design=evidence.get(q.evidence.find(x=>x.focus===method).seal)?.design;
    out=D.matrixWork(t,{focus:method,design,minutes,...optional});receipt=t.table.powerPhysiology.arcane.candidateLater.at(-1);
   }
  }else{
   out=D.practice(t,{system:q.system,method,minutes,...(gmContext===undefined?{}:{gmContext}),...(guidanceId===undefined?{}:{guidanceId})});
   receipt=t.table.disciplineTraining[q.system].candidateSessions.at(-1);
  }
  return {...out,authoredMethod:{id,sourceSeal:row.seal,nativePracticeSeal:receipt.seal,method,noExtraProgress:true,noPermanentPathLock:true}};
 });
}
// Genuine backlash may destroy physical preparation without deleting a
// person's learned method. Retain the original prefix only when knowledge
// actually references it, once, under the same native evidence owner.
function retainDiscarded(s,system,record){
 const rows=record.candidateSessions||[];
 if(!rows.length||!s.table?.authoredCultivationMethods?.some(r=>r.source.system===system&&r.source.evidence.some(e=>rows.some(x=>x.seal===e.seal))))return;
 require('./'+system+'-early-capability').preparation(s,record,record.target);
 const source={target:record.target,rows:structuredClone(rows)};
 const seal=hash(source),archive=record.discardedMethodEvidence||=[];
 if(!archive.some(x=>x.seal===seal))archive.push({source,seal});
}
module.exports=Object.freeze({WITNESS,learn,status,practice,retainDiscarded,independentSelection,selectIndependent,historicalIndependent,historicalPlayer,MANUSCRIPT});
