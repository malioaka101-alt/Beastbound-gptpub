'use strict';
// Narrow original source replay for Gate 36 transition. Broader real-world
// Gate 1→36 check progression lives in p2-early-meridian.test.js.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 Core=require('../rules/core'),Build=require('../rules/build'),
 Gate=require('../rules/meridian-shared-original-gates'),
 Response=require('../rules/capability-response');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function owner(){
 const src=Fs.readFileSync(require.resolve('../rules/meridian-early-capability'),'utf8'),
  m={exports:{}},deps={
   'node:crypto':Crypto,'./core':Core,
   './capability-response':{
    profile:()=>({score:5000}),
    firstGate:Response.firstGate},
   './meridian-shared-original-gates':Gate
  };
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})',
  {},{filename:'meridian-early-capability.js'})(
  x=>{
   if(!Object.hasOwn(deps,x))throw Error('Unexpected exact Gate evidence dependency '+x);
   return deps[x];
  },m,m.exports,structuredClone);
 return m.exports;
}
test('Gate 36 requires the actual 16-DC original transition and independently checked source receipt',()=>{
 const Early=owner(),s={mechanicsVersion:2,
  world:{minutes:1200}},
  check=Core.resolvedCheck(20,20,Gate.gateSpec(36).actualDC),
  response=Response.firstGate(0,check,5000),
  opened={number:36,band:'Lower',quality:'Perfect'},
  receipt=Early.gateReceipt({gate:36,started:1185,minutes:15,
   check,response,opened});
 A.equal(Gate.gateSpec(36).actualDC,16);
 A.equal(Gate.gateSpec(35).actualDC,13);
 A.equal(response.complete,true);
 A.deepEqual(Early.gateEvidence(s,[receipt],'Perfect',36).opened,opened);
 const changed=structuredClone(receipt);
 changed.source.check.roll=1;changed.seal=hash(changed.source);
 A.throws(()=>Early.gateEvidence(s,[changed],'Perfect',36),
  /Inconsistent original Meridian check/);
 const discounted=structuredClone(receipt);
 discounted.source.check=Core.resolvedCheck(20,20,13);
 discounted.seal=hash(discounted.source);
 A.throws(()=>Early.gateEvidence(s,[discounted],'Perfect',36),
  /Incorrect original individual Lower Gate check difficulty/);
 const early=structuredClone(receipt);
 early.source.started=1200;early.seal=hash(early.source);
 A.throws(()=>Early.gateEvidence(s,[early],'Perfect',36),
  /Unverified original first Gate receipt/);
 A.throws(()=>Early.gateEvidence(s,[receipt,receipt],'Perfect',36),
  /Unverified original first Gate receipt/);
});
test('original Gate 37 must have separate Middle-band pressure and Gate 109 can never be invented',()=>{
 const Early=owner(),
  check=Core.resolvedCheck(20,20,16),
  response=Response.firstGate(0,check,5000);
 A.throws(()=>Early.gateReceipt({
  gate:37,started:0,minutes:15,check,response,
  opened:{number:37,band:'Middle',quality:'Perfect'}}),
 /band-specific Qi pressure receipt/);
 A.throws(()=>Early.gateReceipt({
  gate:109,started:0,minutes:15,check,response,
  opened:{number:109,band:'High',quality:'Perfect'}}),
 /original Meridian Gate 1–108 receipt/);
 A.throws(()=>Early.gateEvidence({world:{minutes:15}},[],'Perfect',109),
 /supported Meridian Gate index 1–108/);
});
