'use strict';
// D05: labels are earned functions, not XP thresholds. Owner replay is the
// trust boundary; no writable mastery rank, time multiplier or extra roll.
// A read of a previously replayed prefix can never borrow later evidence.
const DEGREES=Object.freeze(['Not established','Awareness','Reliable basics','Repeatability','Applied fluency','Stabilised practice','Adaptation','Integrated control','Independent innovation','Peak mastery']);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),end=q=>q.minute+q.actualMinutes;
function foldScope(q){const d=q?.witness?.details;
 if(q?.kind!=='fold'||!d||typeof q.anchorSeal!=='string'||typeof d.fromObservedPosition!=='string'||typeof d.toObservedPosition!=='string'||d.fromObservedPosition===d.toObservedPosition)return null;
 return {stage:3,application:'local-fold',anchorSeal:q.anchorSeal,site:q.site,segmentId:d.segmentId??null,endpoints:[d.fromObservedPosition,d.toObservedPosition].sort(),distanceMetres:d.measuredDistanceMetres};
}
const unassisted=q=>q.mitigation===0&&q.supportSeal===null;
const stable=q=>q.check?.success===true&&['strong','exceptional'].includes(q.check.degree)&&q.before?.foldStrain===0&&q.after?.foldStrain===0&&eq(q.woundsBefore,q.woundsAfter)&&unassisted(q);
const reverse=(a,b)=>a.witness.details.fromObservedPosition===b.witness.details.toObservedPosition&&a.witness.details.toObservedPosition===b.witness.details.fromObservedPosition;
// Strict historical read of ONLY a single measured route. Degree 4 needs
// changed pressure with actual safe return. Degree 5 needs a strong complete
// unassisted return under both pressures, not just repeated easy successes.
// Later adverse work withdraws current applicability without erasing history.
function fold(rows,scope,minute){
 let level=0,proof=[],completedMinute=null,rounds=[],outward=null,stableRisk=null,lastAdverse=null,establishedAt=null,controlProof=[];
 function raise(n,rs){if(n>level){level=n;proof=[...new Set([...proof,...rs.map(x=>x.seal)])];completedMinute=end(rs.at(-1).source);}}
 for(const row of rows){const q=row.source;if(!q||!Number.isSafeInteger(end(q))||end(q)>minute||!q.accepted||!eq(foldScope(q),scope))continue;
  raise(1,[row]);
  if(!q.check?.success){outward=null;lastAdverse=end(q);stableRisk=null;controlProof=[];continue;}
  raise(2,[row]);
  if(outward&&reverse(outward.source,q)&&outward.source.riskAdjustment===q.riskAdjustment&&outward.source.mitigation===q.mitigation&&outward.source.supportSeal===q.supportSeal){
   const pair=[outward,row],risk=q.riskAdjustment,clean=pair.every(x=>stable(x.source));
   raise(3,pair);
   const varied=rounds.find(x=>x.risk!==risk);
   if(varied)raise(4,[...varied.pair,...pair]);
   const prior=rounds.find(x=>x.risk!==risk&&x.clean);
   if(clean&&prior)raise(5,[...prior.pair,...pair]);
   const currentPrior=rounds.find(x=>x.risk!==risk&&x.clean&&(lastAdverse===null||x.pair[0].source.minute>=lastAdverse));
   if(clean&&currentPrior&&(lastAdverse===null||pair[0].source.minute>=lastAdverse)){const testedRisk=Math.max(risk,currentPrior.risk);if(stableRisk===null||testedRisk>=stableRisk){stableRisk=testedRisk;controlProof=[...currentPrior.pair,...pair].map(x=>x.seal);}establishedAt=end(q);}
   rounds.push({pair,risk,clean});outward=null;
  }else outward=row;
 }
 return {scope:structuredClone(scope),degree:level,name:DEGREES[level],sourceSeals:proof,completedMinute,stableRisk,controlSourceSeals:controlProof,currentlyApplicable:level>=5&&stableRisk!==null&&establishedAt!==null&&(lastAdverse===null||lastAdverse<establishedAt),noNewTechniqueOrStage:true};
}
function foldControl(rows,q){
 const scope=foldScope(q);if(!scope)return null;
 const v=fold(rows,scope,q.minute);
 // A provisional one-DC reduction in route-control difficulty, never a
 // reduction to actual pressure/strain, physical limits, time or cost.
 if(v.currentlyApplicable&&q.riskAdjustment<=v.stableRisk&&q.before.foldStrain===0)return {scope:v.scope,degree:v.degree,sourceSeals:v.controlSourceSeals,controlDC:1};
 return null;
}
function foldScopes(rows,minute){const scopes=[];for(const row of rows){const q=row.source,x=foldScope(q);if(x&&q.accepted&&end(q)<=minute&&!scopes.some(y=>eq(x,y)))scopes.push(x);}return scopes.map(x=>fold(rows,x,minute));}
module.exports=Object.freeze({DEGREES,foldScope,fold,foldControl,foldScopes});
