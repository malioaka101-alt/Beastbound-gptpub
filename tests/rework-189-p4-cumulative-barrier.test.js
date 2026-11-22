'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Q=require('../rules/typed-quantity'),M=require('../rules/tactical-material-response');
const work=n=>Q.make('impact-work',String(n));
const source=()=>({
 origin:M.ORIGIN,actualIndependentSecondaryStop:true,
 currentSurfaceMaterialObservation:'The original wall face is visibly struck at the same measured anchored place.',
 fractureCalibrationObservation:'An original measured finite work tolerance and deeper anchor resist here.',
 materialSourceId:'copperwood_face_1',noOtherBodiesOrFragmentsHit:true,
 observedAtMinute:0,site:'forest',
 primaryWorkCapacity:work(1000),secondaryWorkCapacity:work(2000)
});
test('source-owned material fracture consumes primary then independent finite secondary',()=>{
 const a=source(),first=M.resolve(a,work(1400),{location:'forest',now:0});
 assert.equal(first.primaryFace,'fractured');
 assert.equal(first.actuallyArrestedByPrimary.value,'1000');
 assert.equal(first.actuallyArrestedBySecondary.value,'400');
 const second=M.resolve(a,work(1200),{
  location:'forest',now:0,previous:M.record(first)});
 assert.equal(second.actuallyArrestedByPrimary.value,'0');
 assert.equal(second.actuallyArrestedBySecondary.value,'1200');
 assert.equal(second.secondaryRemainingAfter.value,'400');
 assert.throws(()=>M.resolve(a,work(500),{
  location:'forest',now:0,previous:M.record(second)}),/Secondary support fails/);
});
test('a later witness may not silently reset the same wall identity or mass',()=>{
 const a=source(),prior=M.record(M.resolve(a,work(1100),{location:'forest',now:0}));
 assert.throws(()=>M.resolve({...a,primaryWorkCapacity:work(5000)},work(100),{
  location:'forest',now:0,previous:prior}),/Material source changed/);
 assert.throws(()=>M.resolve(a,work(100),{location:'ruins',now:0,previous:prior}),
  /original finite two-layer/);
});
