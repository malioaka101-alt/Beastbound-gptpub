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
 return applySecond(base,system,quality,row.seal);
}
function applySecond(base,system,quality,sourceSeal){
 const isArc=system==='arcane';
 if(!['arcane','soul'].includes(system)||!Number.isInteger(quality)||quality<1||quality>100||typeof sourceSeal!=='string')throw Error('Original completed second structure quality required');
 const deltas=isArc?{force:1000,speed:375,latency:-150,impactTolerance:2000}:
  {force:1500,speed:500,latency:-275,impactTolerance:2500};
 const relativePermille={...base.relativePermille};
 for(const [k,d] of Object.entries(deltas))relativePermille[k]+=Math.trunc(d*quality/100);
 return {...base,relativePermille,earnedEarlyStructures:[...base.earnedEarlyStructures,isArc?'circle2':'phase2-threading'],
  sourceSeal,laterFormationQuality:quality,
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
 return applyThird(base,system,quality,row.seal);
}
function applyThird(base,system,quality,sourceSeal){
 const isArc=system==='arcane',label=isArc?'circle3':'phase3-lattice';
 if(!['arcane','soul'].includes(system)||!Number.isInteger(quality)||quality<1||quality>100||typeof sourceSeal!=='string')throw Error('Original completed third structure quality required');
 // D14 II->III increments, retaining previous established reference.
 const deltas=isArc?{force:5000,speed:875,latency:-175,impactTolerance:8000}:
  {force:7000,speed:1500,latency:-250,impactTolerance:16000};
 const relativePermille={...base.relativePermille};
 for(const [k,v] of Object.entries(deltas))relativePermille[k]+=Math.trunc(v*quality/100);
 return {...base,relativePermille,earnedEarlyStructures:[...base.earnedEarlyStructures,label],sourceSeal,
  laterFormationQuality:quality,laterCalibration:'candidate-D14-signed-increment-v1'};
}
// D14 later four-channel reference; preserve earlier quality and legacy early latency offset.
const refs={arcane:[[8,20,105,12],[25,35,75,50],[100,80,45,300],[500,250,20,2000],[5000,1500,6,50000],[100000,15000,1,10000000],[10000000,100000,.1,10000000000]],soul:[[10,25,50,20],[80,80,18,300],[1000,450,5,10000],[30000,4000,.8,1000000],[3000000,45000,.04,1000000000]]};
function higher(p,system,minute){return (p[system==='arcane'?'originalArcaneHigherArchitecture':'originalSoulHigherArchitecture']?.sessions||[]).filter(x=>{const q=x.source;return q.origin==='source-earned-independent-original-higher-architecture-v1'&&q.kind==='form'&&q.accepted&&q.check?.success&&q.after.stage===q.stage&&q.before.stage===q.stage-1&&q.minute+q.actualMinutes<=minute;});}
const label=(system,stage)=>system==='arcane'?'circle'+stage:'phase'+stage+'-higher';
function extendHigher(base,rows,system){let result=base;for(const [i,row] of rows.entries()){const q=row.source,lo=refs[system][i],hi=refs[system][i+1];if(!hi||q.stage!==i+4||q.predecessor!==result.sourceSeal)throw Error('Original higher architecture predecessor required');
 const quality=Math.min(({exceptional:1000,strong:850,success:650})[q.check.degree]||0,q.before.stability*10);if(!quality)throw Error('Actual higher formation quality required');
 result=applyHigher(result,system,q.stage,quality,row.seal);}
 return result;}
function applyHigher(result,system,stage,quality,sourceSeal){
 const lo=refs[system]?.[stage-4],hi=refs[system]?.[stage-3];
 if(!lo||!hi||!Number.isInteger(quality)||quality<1||quality>1000||typeof sourceSeal!=='string')throw Error('Actual original higher formation quality required');
 const v={...result.relativePermille};for(const [k,j,scale] of [['force',0,1000],['speed',1,125],['impactTolerance',3,1000]]){const delta=(hi[j]-lo[j])*scale; if(!Number.isSafeInteger(delta))throw Error('Invalid exact higher physical calibration');v[k]+=Number(BigInt(delta)*BigInt(quality)/1000n);if(!Number.isSafeInteger(v[k]))throw Error('Invalid exact higher physical projection');}
 // Earlier Arcane calibration has a different latency origin. Preserve it, never subtract below zero.
 v.latency=Math.max(1,Math.ceil(v.latency*(1-(1-hi[2]/lo[2])*quality/1000)));
 return {...result,relativePermille:v,sourceSeal,earnedEarlyStructures:[...result.earnedEarlyStructures,label(system,stage)],laterFormationQuality:quality,laterCalibration:'candidate-D14-higher-four-channel-v1'};}
module.exports=Object.freeze({arcane,soul,extend,matrix,lattice,extendThird,higher,extendHigher,label,applySecond,applyThird,applyHigher});
