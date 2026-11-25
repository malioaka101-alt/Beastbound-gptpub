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
function profiles(rows,minute){
 const all=rows.map(layer).filter(x=>x&&x.activeFrom<=minute),keys=[];
 for(const x of all)if(!keys.some(y=>y.segmentId===x.segmentId&&y.mode===x.mode))keys.push({segmentId:x.segmentId,mode:x.mode});
 return keys.map(key=>{const h=all.filter(x=>x.segmentId===key.segmentId&&x.mode===key.mode),bad=h.findLast(x=>!x.success);
  return {...key,completed:h.filter(x=>x.success).map(x=>({sourceSeal:x.sourceSeal,area:x.area,duration:x.duration,risk:x.risk,completedMinute:x.activeFrom})),
   currentConstruction:h.filter(x=>x.success&&['strong','exceptional'].includes(x.degree)&&(!bad||x.start>=bad.activeFrom)).map(x=>({sourceSeal:x.sourceSeal,area:x.area,duration:x.duration,risk:x.risk})),
   lastAdverse:bad?.activeFrom??null,noGlobalSpatialControl:true};});
}
module.exports=Object.freeze({layer,covers,support,control,profiles});
