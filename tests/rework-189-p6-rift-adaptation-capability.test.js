'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/rift-adaptation-capability');
const witness=focus=>({details:{physiologicalExercise:{focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true}}});
const q=(minute,focus,risk=3,minutes=60)=>({minute,minutes,riskAdjustment:risk,witness:witness(focus)});
function attempt(rows,source,degree,progress=0){
 const p=M.plan(rows,source,progress===2),check={success:degree!=='failure',degree},r=M.response(p,check,progress);
 rows.push({seal:'s'+source.minute,source:{...source,check,adaptationExercise:p.exercise,adaptationFormation:r.formation}});return r;
}
test('Rift adaptation direct integrated exceptional exposure is not repeat count',()=>{
 const rows=[];let r=attempt(rows,q(0,'body'),'exceptional');A.equal(r.progress,1);
 r=attempt(rows,q(70,'body'),'exceptional',1);A.equal(r.progress,1);
 r=attempt(rows,q(140,'integrated',0),'exceptional',1);A.equal(r.progress,1);
 r=attempt(rows,q(210,'integrated',3),'exceptional',1);A.equal(r.progress,2);A.equal(r.formation.mechanism,'direct-integrated');
 A.equal(M.plan(rows,q(269,'integrated'),true).controlDC,0);A.equal(M.plan(rows,q(270,'integrated'),true).controlDC,1);
 A.equal(M.plan(rows,q(270,'integrated',6),true).controlDC,0);A.equal(M.plan(rows,q(270,'integrated',3,61),true).controlDC,0);
});
test('ordinary learner can assemble both components and integrate within demonstrated load',()=>{
 const rows=[];attempt(rows,q(0,'body',6),'success');attempt(rows,q(70,'energy',6),'success',1);
 const r=attempt(rows,q(140,'integrated',3),'success',1);A.equal(r.progress,2);A.deepEqual(r.formation.sourceSeals,['s0','s70']);
 const fail=attempt(rows,q(210,'integrated',3),'failure',2);A.equal(fail.progress,2);A.equal(M.plan(rows,q(280,'integrated'),true).controlDC,0);
 A.equal(M.status(rows,280).formations.length,1);
 const unassisted=q(300,'integrated');unassisted.witness.details.physiologicalExercise.unassisted=false;A.equal(M.plan(rows,unassisted,true),null);
});

test('Domain support requires a single completed integrated load covering both pressure and 120-minute build, no future or adverse borrowing',()=>{
 const rows=[];attempt(rows,q(0,'integrated',3,60),'exceptional');
 A.equal(M.support(rows,60,0,120),null);
 attempt(rows,q(70,'integrated',3,120),'strong',2);
 A.equal(M.support(rows,189,3,120),null);
 A.deepEqual(M.support(rows,190,3,120),{formationSeal:'s0',sourceSeal:'s70',testedRisk:3,testedMinutes:120,controlDC:1});
 A.equal(M.support(rows,190,6,120),null);A.equal(M.support(rows,190,3,121),null);
 attempt(rows,q(200,'body',3,60),'failure',2);A.equal(M.support(rows,260,3,120),null);
 A.deepEqual(M.intermediate(rows,260).sourceSeals,['s0']);A.equal(M.intermediate(rows,59),null);
});
