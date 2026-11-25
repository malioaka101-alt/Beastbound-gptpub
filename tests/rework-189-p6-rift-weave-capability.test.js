'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/rift-weave-capability');
function row(minute,risk,mode='reinforce',success=true,area=4,duration=60){return {seal:'s'+minute,source:{kind:'weave',minute,actualMinutes:45,accepted:true,riskAdjustment:risk,witness:{details:{segmentId:'span',mode,areaSquareMetres:area,supportMinutes:duration}},check:{success,degree:success?'strong':'failure'}}};}
test('local support covers entire duration and demonstrated pressure without borrowing future or foreign layers',()=>{
 const rows=[row(0,3)];
 A.equal(M.support(rows,'span',44,5,0).mitigation,0);A.equal(M.support(rows,'span',45,60,3).mitigation,1);
 A.equal(M.support(rows,'span',46,60,3).mitigation,0);A.equal(M.support(rows,'span',45,5,6).mitigation,0);A.equal(M.support(rows,'foreign',45,5,0).mitigation,0);
 A.equal(M.support([row(0,6,'redirect')],'span',45,5,0).mitigation,0);
});
test('construction familiarity is mode, segment, area, duration and pressure specific; adverse work cuts current benefit',()=>{
 const rows=[row(0,3)],q=row(120,3).source;
 A.equal(M.control(rows,q).controlDC,1);
 A.equal(M.control(rows,row(120,6).source),null);A.equal(M.control(rows,row(120,3,'reshape').source),null);
 A.equal(M.control(rows,row(120,3,'reinforce',true,5).source),null);
 A.equal(M.control(rows,row(120,3,'reinforce',true,4,61).source),null);
 rows.push(row(120,3,'reinforce',false));A.equal(M.control(rows,row(180,3).source),null);
 A.equal(M.profiles(rows,180)[0].completed.length,1);A.equal(M.profiles(rows,180)[0].currentConstruction.length,0);
});
