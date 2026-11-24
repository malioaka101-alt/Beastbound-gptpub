'use strict';
// Candidate later independent structure projection. Original journal
// verification belongs to the respective original progression owners.
// Preserve already executable early calibration and historical receipts.
// D14 I->II signed increments on the four documented physical channels;
// other channels retain their early reference until separately calibrated.
const A='source-earned-independent-original-arcane-circle-two-v1',
 S='source-earned-independent-original-soul-threading-phase-two-v1';
function completed(row,minute){const q=row?.source;return q&&Number.isSafeInteger(q.startMinute)&&Number.isSafeInteger(q.actualMinutes)&&q.actualMinutes>0&&q.startMinute+q.actualMinutes<=minute;}
function arcane(p,minute){
 const rows=p.originalArcaneCircleTwo?.sessions||[];
 return rows.find(row=>completed(row,minute)&&row.source.origin===A&&row.source.target==='circle2'&&row.source.accepted===true&&row.source.stageBefore===1&&row.source.stageAfter===2);
}
function soul(p,minute){
 const rows=p.originalSoulThreadTwo?.sessions||[];
 return rows.find(row=>completed(row,minute)&&row.source.origin===S&&row.source.target==='phase2-threading'&&row.source.accepted===true&&row.source.completedAfter===true);
}
function extend(base,row,system,priorSeal){
 if(!row)return base;
 const q=row.source,isArc=system==='arcane';
 if((isArc?q.originalFirstCircleSourceHash:q.originalSoulPerceptionSourceHash)!==priorSeal||
  !(isArc?base.earnedEarlyStructures.includes('circle1'):base.earnedEarlyStructures.includes('phase1')))
  throw Error('Original later structure requires its own earlier completed source');
 const quality=isArc?q.coreStabilityAfter:q.threadIntegrityAfter;
 if(!Number.isInteger(quality)||quality<1||quality>100||
  (isArc?q.integrityAfter!==require('./arcane-shared-original-circle-two').REQUIRED:
   !require('./soul-shared-original-threading').formed(q.linksAfter||{},q.integratedAfter)))
  throw Error('Actual completed later structure and formation integrity required');
 const deltas=isArc?{force:1000,speed:375,latency:-150,impactTolerance:2000}:
  {force:1500,speed:500,latency:-275,impactTolerance:2500};
 const relativePermille={...base.relativePermille};
 for(const [k,d] of Object.entries(deltas))relativePermille[k]+=Math.trunc(d*quality/100);
 return {...base,relativePermille,earnedEarlyStructures:[...base.earnedEarlyStructures,isArc?'circle2':'phase2-threading'],
  sourceSeal:row.seal,laterFormationQuality:quality,
  laterCalibration:'candidate-D14-signed-increment-v1'};
}
function matrix(p,minute){return p.originalArcaneMatrix?.sessions.find(row=>completed(row,minute)&&row.source.origin==='source-earned-independent-original-arcane-matrix-three-v1'&&row.source.target==='circle3'&&row.source.accepted===true&&row.source.stageBefore===2&&row.source.stageAfter===3);}
function lattice(p,minute){return p.originalSoulLatticeThree?.sessions.find(row=>completed(row,minute)&&row.source.origin==='source-earned-independent-original-soul-lattice-three-v1'&&row.source.kind==='form'&&row.source.accepted===true&&row.source.formedBefore===false&&row.source.formedAfter===true);}
function extendThird(base,row,system){
 if(!row)return base;
 const q=row.source,isArc=system==='arcane',label=isArc?'circle3':'phase3-lattice',
  quality=isArc?q.matrixIntegrityAfter:q.stabilityAfter;
 if((isArc?q.originalSecondCircleSourceHash:q.originalThreadSourceHash)!==base.sourceSeal||
  !base.earnedEarlyStructures.includes(isArc?'circle2':'phase2-threading')||
  !Number.isInteger(quality)||quality<1||quality>100||
  (isArc?q.integrityAfter!==require('./arcane-shared-original-matrix').REQUIRED:
   q.mappedAfter!==true||!q.check?.success||!require('./soul-shared-original-resonance-lattice').formationReady(q.pointsAfter,q.strainAfter)||!q.originalFormationCountertestHash))
  throw Error('Actual completed third structure and original predecessor required');
 // D14 II->III increments, retaining previous established reference.
 const deltas=isArc?{force:5000,speed:875,latency:-175,impactTolerance:8000}:
  {force:7000,speed:1500,latency:-250,impactTolerance:16000};
 const relativePermille={...base.relativePermille};
 for(const [k,v] of Object.entries(deltas))relativePermille[k]+=Math.trunc(v*quality/100);
 return {...base,relativePermille,earnedEarlyStructures:[...base.earnedEarlyStructures,label],sourceSeal:row.seal,
  laterFormationQuality:quality,laterCalibration:'candidate-D14-signed-increment-v1'};
}
module.exports=Object.freeze({arcane,soul,extend,matrix,lattice,extendThird});
