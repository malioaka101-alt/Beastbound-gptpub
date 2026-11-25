'use strict';
// Original local weave construction and support are distinct. No implied
// area-to-distance or area-to-pocket-volume conversion, no global rewrite.
const risk=n=>[0,3,6].includes(n),positive=n=>Number.isSafeInteger(n)&&n>0;
function layer(row){
 const q=row?.source,d=q?.witness?.details;
 if(!q||!d||!['boundary-weave','weave'].includes(q.kind)||q.accepted===false||!q.check)return null;
 const start=q.startMinute??q.minute,minutes=q.minutes??q.actualMinutes,area=q.area??d.areaSquareMetres,duration=q.duration??d.supportMinutes;
 if(!Number.isSafeInteger(start)||!positive(minutes)||!positive(area)||!positive(duration)||!risk(q.riskAdjustment))return null;
 return {sourceSeal:row.seal,segmentId:d.segmentId,mode:d.mode,area,duration,risk:q.riskAdjustment,start,activeFrom:start+minutes,activeUntil:start+minutes+duration,success:q.check.success,degree:q.check.degree};
}
function covers(p,segment,minute,minutes,pressure){
 return !!(p&&p.mode==='reinforce'&&p.segmentId===segment&&Number.isSafeInteger(minute)&&positive(minutes)&&risk(pressure)&&
  risk(p.risk)&&p.risk>=pressure&&p.activeFrom<=minute&&p.activeUntil>=minute+minutes);
}
function support(rows,segment,minute,minutes,pressure){
 const x=rows.map(layer).filter(x=>x?.success&&covers(x,segment,minute,minutes,pressure)).at(-1);
 return x?{mitigation:1,sourceSeal:x.sourceSeal}:{mitigation:0,sourceSeal:null};
}
function control(rows,q){
 const d=q.witness?.details,minute=q.startMinute??q.minute;
 if(!d||!Number.isSafeInteger(minute)||!risk(q.riskAdjustment))return null;
 // A failed reconstruction cuts current confidence in this exact mode and
 // segment. Historical completion is retained, not erased.
 const history=rows.map(layer).filter(x=>x&&x.activeFrom<=minute&&x.segmentId===d.segmentId&&x.mode===d.mode);
 const adverse=history.findLast(x=>!x.success);
 const source=history.findLast(x=>x.success&&['strong','exceptional'].includes(x.degree)&&(!adverse||x.start>=adverse.activeFrom)&&
  x.area>=d.areaSquareMetres&&x.duration>=d.supportMinutes&&x.risk>=q.riskAdjustment);
 return source?{sourceSeal:source.sourceSeal,testedArea:source.area,testedDuration:source.duration,testedRisk:source.risk,controlDC:1}:null;
}
// Only call with owner-verified construction and consumer prefixes. A
// successful dependent operation is integration evidence, not a new roll,
// a stronger field, or an additional discount. Domain takes precedence
// over Weave when both were available for the same Fold.
const DEGREES=require('./scoped-capability-mastery').DEGREES;
function consumer(row,owner){
 const q=row?.source,d=q?.witness?.details;
 if(!q||q.accepted===false||!q.check?.success||!['fold','pocket','pocket-construction'].includes(q.kind))return null;
 const fold=q.kind==='fold',npc=q.identityOriginHash!==undefined;
 if(owner==='domain'&&!fold||fold&&q.domainEnvelopeProtocol!==1||q.weaveEnvelopeProtocol!==1)return null;
 const seal=npc?(fold?(q.mitigation===(owner==='domain'?2:1)?q.supportSeal:null):q.supportSeal):
  fold?(owner==='domain'?(q.domainMitigation===2?q.domainReceiptSeal:null):(q.domainMitigation===2?null:q.weaveMitigation===1?q.weaveReceiptSeal:null)):q.weaveSourceSeal;
 const start=q.minute,minutes=q.actualMinutes??q.minutes,segmentId=q.segmentId??d?.segmentId;
 if(typeof seal!=='string'||typeof row.seal!=='string'||typeof segmentId!=='string'||!Number.isSafeInteger(start)||!positive(minutes)||!risk(q.riskAdjustment))return null;
 return {sourceSeal:row.seal,supportSeal:seal,segmentId,kind:fold?'fold':'pocket',start,minutes,risk:q.riskAdjustment,completedMinute:start+minutes};
}
function mastery(h,uses,minute){
 const different=(a,b)=>a.area!==b.area||a.duration!==b.duration,
  strong=x=>['strong','exceptional'].includes(x.degree);
 let degree=0,proof=[],completedMinute=null,current=0,currentProof=[],lastAdverse=null,clean=[],adaptations=[],integrations=[];
 function raise(n,seals,at){
  if(n>current){current=n;currentProof=[...new Set([...currentProof,...seals])];}
  if(n>degree){degree=n;proof=[...new Set([...proof,...seals])];completedMinute=at;}
 }
 const events=[...h.map(layer=>({at:layer.activeFrom,layer})),...uses.map(use=>({at:use.completedMinute,use}))]
  .filter(x=>x.at<=minute).sort((a,b)=>a.at-b.at||Number(!!a.use)-Number(!!b.use));
 for(const e of events){
  if(e.layer){
   const a=e.layer;raise(1,[a.sourceSeal],e.at);
   if(!a.success){lastAdverse=e.at;clean=[];current=0;currentProof=[];continue;}
   raise(2,[a.sourceSeal],e.at);
   if(clean.length)raise(3,[clean[0].sourceSeal,a.sourceSeal],e.at);
   const varied=clean.find(b=>different(a,b));
   if(varied)raise(4,[varied.sourceSeal,a.sourceSeal],e.at);
   const stable=strong(a)&&clean.find(b=>strong(b)&&different(a,b));
   if(stable)raise(5,[stable.sourceSeal,a.sourceSeal],e.at);
   const pressure=strong(a)&&clean.find(b=>strong(b)&&b.risk<a.risk&&a.area>=b.area&&a.duration>=b.duration);
   if(current>=5&&pressure){
    const p={sourceSeals:[pressure.sourceSeal,a.sourceSeal],fromRisk:pressure.risk,toRisk:a.risk,area:a.area,duration:a.duration,completedMinute:e.at};
    adaptations.push(p);raise(6,p.sourceSeals,e.at);
   }
   clean.push(a);
  }else{
   const u=e.use,layer=clean.find(x=>x.sourceSeal===u.supportSeal);
   const adapted=adaptations.findLast(x=>x.completedMinute<=(u.start)&&x.completedMinute>(lastAdverse??-1)&&x.sourceSeals.includes(u.supportSeal));
   if(current>=6&&layer&&adapted&&covers(layer,u.segmentId,u.start,u.minutes,u.risk)){
    const p={sourceSeals:[layer.sourceSeal,u.sourceSeal],kind:u.kind,pressure:u.risk,minutes:u.minutes,completedMinute:e.at};
    integrations.push(p);raise(7,p.sourceSeals,e.at);
   }
  }
 }
 return {degree,name:DEGREES[degree],sourceSeals:proof,completedMinute,currentDegree:current,currentSourceSeals:currentProof,currentlyApplicable:current>=5,
  adaptations,integrations,noAdditionalNumericalBenefit:true};
}
function profiles(rows,minute,consumers=[],owner='weave'){
 const all=rows.map(layer).filter(x=>x&&x.activeFrom<=minute),keys=[];
 for(const x of all)if(!keys.some(y=>y.segmentId===x.segmentId&&y.mode===x.mode))keys.push({segmentId:x.segmentId,mode:x.mode});
 return keys.map(key=>{const h=all.filter(x=>x.segmentId===key.segmentId&&x.mode===key.mode),bad=h.findLast(x=>!x.success);
  const uses=consumers.map(x=>consumer(x,owner)).filter(x=>x?.segmentId===key.segmentId&&h.some(y=>y.sourceSeal===x.supportSeal));
  return {...key,mastery:mastery(h,uses,minute),completed:h.filter(x=>x.success).map(x=>({sourceSeal:x.sourceSeal,area:x.area,duration:x.duration,risk:x.risk,completedMinute:x.activeFrom})),
   currentConstruction:h.filter(x=>x.success&&['strong','exceptional'].includes(x.degree)&&(!bad||x.start>=bad.activeFrom)).map(x=>({sourceSeal:x.sourceSeal,area:x.area,duration:x.duration,risk:x.risk})),
   lastAdverse:bad?.activeFrom??null,noGlobalSpatialControl:true};});
}
module.exports=Object.freeze({layer,covers,support,control,profiles});
