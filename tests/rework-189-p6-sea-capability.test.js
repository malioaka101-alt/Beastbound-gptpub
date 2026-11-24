'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Sea=require('../rules/meridian-sea-capability'),C=require('../rules/core');
test('original five-point Sea work admits direct exceptional, preserves failure and distinguishes actual aptitude',()=>{
 const ordinary=C.resolvedCheck(15,6,21),exceptional=C.resolvedCheck(20,10,21),failure=C.resolvedCheck(3,0,21);
 A.equal(ordinary.success,true);A.equal(Sea.response(0,exceptional,1000).complete,true);
 A.equal(Sea.response(1200,failure,9000).next,1200);
 A.ok(Sea.response(0,ordinary,9000).next>Sea.response(0,ordinary,1000).next);
 A.equal(Sea.response(4500,ordinary,1000).next,5000);
});
test('actual original Gate qualities define Sea capacity and preserve positive candidate flow without free burst',()=>{
 const gates=quality=>Array.from({length:108},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality}));
 const p=Sea.profile(gates('Perfect')),f=Sea.profile(gates('Flawed'));
 A.ok(p.qi>f.qi);A.equal(p.flow,10);A.equal(f.flow,2);
 A.deepEqual(p.burst,{magnitude:3,cost:12});
 A.throws(()=>Sea.profile(gates('Sound').slice(1)),/Gate/);
});
