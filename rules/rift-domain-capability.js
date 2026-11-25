'use strict';
// Domain and micro-Weave share bounded spatial geometry, not a stacked
// benefit. Keep their construction histories distinct. A successful field
// demonstrates the actual measured pressure at construction, not immunity
// to every possible future fluctuation.
const Envelope=require('./rift-weave-capability');
function normalized(row){
 const q=row?.source,d=q?.witness?.details;
 if(!q||!d||!['bounded-spatial-domain','domain'].includes(q.kind)||q.accepted===false||!q.check)return null;
 return {seal:row.seal,source:{kind:'weave',minute:q.minute,actualMinutes:q.minutes??q.actualMinutes,riskAdjustment:q.riskAdjustment??q.risk,
  accepted:true,check:q.check,...(q.constructionDesignProtocol===1?{constructionDesignProtocol:1,constructionDesignResolution:q.constructionDesignResolution}:{}),witness:{details:{segmentId:d.segmentId,mode:d.mode,areaSquareMetres:d.areaSquareMetres,supportMinutes:d.durationMinutes,constructionDesign:d.constructionDesign}}}};
}
function support(rows,segment,minute,minutes,risk){
 const result=Envelope.support(rows.map(normalized).filter(Boolean),segment,minute,minutes,risk);
 return {mitigation:result.mitigation?2:0,sourceSeal:result.sourceSeal};
}
function control(rows,q){
 const d=q?.witness?.details;if(!d)return null;
 return Envelope.control(rows.map(normalized).filter(Boolean),{minute:q.minute,riskAdjustment:q.riskAdjustment??q.risk,
  witness:{details:{segmentId:d.segmentId,mode:d.mode,areaSquareMetres:d.areaSquareMetres,supportMinutes:d.durationMinutes}}});
}
function design(rows,q){const d=q.witness?.details;if(!d)return null;return Envelope.design(rows.map(normalized).filter(Boolean),{minute:q.minute,riskAdjustment:q.riskAdjustment??q.risk,witness:{details:{...d,supportMinutes:d.durationMinutes}}});}
function profiles(rows,minute,consumers=[]){return Envelope.profiles(rows.map(normalized).filter(Boolean),minute,consumers,'domain');}
module.exports=Object.freeze({support,control,design,profiles,masteryScopes:profiles=>Envelope.masteryScopes(profiles,'domain')});
