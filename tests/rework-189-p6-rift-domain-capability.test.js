'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/rift-domain-capability');
function row(minute,risk,mode='reinforce',success=true,area=4,duration=120,accepted=true){return {seal:'s'+minute,source:{kind:'domain',minute,actualMinutes:accepted?120:5,accepted,risk,witness:{details:{segmentId:'span',mode,areaSquareMetres:area,durationMinutes:duration}},check:accepted?{success,degree:success?'strong':'failure'}:null}};}
test('Domain supports at most two points and covers entire action at demonstrated pressure only',()=>{
 const rows=[row(0,3)];
 A.equal(M.support(rows,'span',119,5,0).mitigation,0);A.deepEqual(M.support(rows,'span',120,5,3),{mitigation:2,sourceSeal:'s0'});
 A.equal(M.support(rows,'span',238,5,0).mitigation,0);A.equal(M.support(rows,'span',120,5,6).mitigation,0);A.equal(M.support(rows,'foreign',120,5,0).mitigation,0);
 A.equal(M.support([row(0,6,'contour')],'span',120,5,0).mitigation,0);
});
test('same-mode construction control excludes refusals and uncompleted work; adverse construction cuts only that scope',()=>{
 const rows=[row(0,3)];
 A.equal(M.control(rows,row(119,3).source),null);
 A.equal(M.control(rows,row(240,3).source).controlDC,1);
 A.equal(M.control(rows,row(240,6).source),null);A.equal(M.control(rows,row(240,3,'redirect').source),null);
 A.equal(M.control(rows,row(240,3,'reinforce',true,5).source),null);
 A.equal(M.control(rows,row(240,3,'reinforce',true,4,121).source),null);
 rows.push(row(240,3,'reinforce',false,4,120,false));A.equal(M.control(rows,row(245,3).source).controlDC,1);
 rows.push(row(250,3,'reinforce',false));A.equal(M.control(rows,row(370,3).source),null);A.equal(M.profiles(rows,370)[0].completed.length,1);
});
