'use strict';
// 37–108 Gates use ORIGINAL band length, check, pressure and transitions.
// Test real individually numbered, source-sealed preparation without
// manufacturing earned prior Gate arrays or a campaign save.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 Core=require('../rules/core'),Response=require('../rules/capability-response'),
 Gates=require('../rules/meridian-shared-original-gates');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function readOwner(){
 const source=Fs.readFileSync(require.resolve('../rules/meridian-early-capability'),'utf8'),
  module={exports:{}},
  deps={'node:crypto':Crypto,'./core':Core,
   './capability-response':{profile:()=>({score:5000}),
    firstGate:Response.firstGate,bandGate:Response.bandGate},
   './meridian-shared-original-gates':Gates};
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+
  source+'\n})',{}, {filename:'meridian-early-capability.js'})(
  name=>{
   if(!Object.hasOwn(deps,name))
    throw Error('Unverified extra owner dependency '+name);
   return deps[name];
  },module,module.exports,structuredClone);
 return module.exports;
}
const state=()=>({mechanicsVersion:2,world:{minutes:50000},
 table:{powerPhysiology:{meridian:{deviationHistory:[]}}}});
function openedGate(number,score=5000){
 const owner=readOwner(),spec=Gates.gateSpec(number),s=state(),
  check=Core.resolvedCheck(20,20,spec.actualDC),
  rows=[];let previous=0,final=null;
 for(let i=0;i<90;i++){
  const response=Response.bandGate(previous,check,score,spec.points),
   opened=response.complete?{
    number,band:spec.band,quality:'Perfect'}:null,
   pressure={conAtTime:null,mitigation:null,severity:null,
    postPreparation:response.next},
   row=owner.gateReceipt({gate:number,started:100+i*15,
    minutes:15,check,response,opened,pressure});
  rows.push(row);
  const actual=owner.gateEvidence(s,rows,'Perfect',number);
  A.equal(actual.next,response.next);
  A.deepEqual(actual.opened,opened);
  previous=response.next;
  if(opened){final=opened;break;}
 }
 A.ok(final,'Original individual Gate must open through actual finite check sequence');
 return {owner,s,rows,final,spec};
}
test('source-owned Middle Gates 37 and 72 use five points, correct 16/19 DC and separate signed transition',()=>{
 for(const [num,dc] of [[37,16],[72,19]]){
  const x=openedGate(num);
  A.equal(x.spec.band,'Middle');
  A.equal(x.spec.points,5);
  A.equal(x.spec.actualDC,dc);
  A.equal(x.final.number,num);
  A.equal(x.final.band,'Middle');
  A.ok(x.rows.length>1,'a single successful high-Gate check does not conjure five full original preparation points');
  A.equal(x.rows.at(-1).source.response.next,5000);
  const forged=structuredClone(x.rows);
  forged.at(-1).source.check=Core.resolvedCheck(20,20,13);
  forged.at(-1).seal=hash(forged.at(-1).source);
  A.throws(()=>x.owner.gateEvidence(x.s,forged,'Perfect',num),
   /check difficulty/);
 }
});
test('source-owned High Gates 73 and 108 use eight points and original 19/22 DC',()=>{
 for(const [num,dc] of [[73,19],[108,22]]){
  const x=openedGate(num);
  A.equal(x.spec.band,'High');
  A.equal(x.spec.points,8);
  A.equal(x.spec.actualDC,dc);
  A.equal(x.final.band,'High');
  A.ok(x.rows.length>1);
  A.equal(x.rows.at(-1).source.response.next,8000);
  const removed=structuredClone(x.rows);removed.splice(0,1);
  A.throws(()=>x.owner.gateEvidence(x.s,removed,'Perfect',num),
   /Inconsistent original individual Gate correction receipt/);
 }
});
test('original potential accelerates personally earned band Gate correction, never grants a gate without a check',()=>{
 const strong=Core.resolvedCheck(20,20,22),weak=Core.resolvedCheck(1,0,22);
 for(const points of [5,8]){
  const high=Response.bandGate(0,strong,9000,points),
   low=Response.bandGate(0,strong,1000,points),
   no=Response.bandGate(0,weak,9000,points);
  A.ok(high.correction>low.correction);
  A.equal(high.complete,false);
  A.equal(no.next,0);
  A.equal(no.complete,false);
  A.throws(()=>Response.bandGate(points*1000,strong,9000,points),
   /original individual band Gate preparation/);
 }
});
test('a real severe high-band pressure failure replays exact Constitution resistance, loss of preparation and stored deviation',()=>{
 const owner=readOwner(),s=state(),gate=73,
  check=Core.resolvedCheck(1,0,19),
  resist=Core.resolvedCheck(1,0,15),
  response=Response.bandGate(0,check,5000,8),
  pressure={conAtTime:10,mitigation:resist,
   severity:'Severe',postPreparation:0},
  receipt=owner.gateReceipt({gate,started:1440,minutes:15,
   check,response,opened:null,pressure});
 A.equal(check.degree,'severe failure');
 A.equal(resist.success,false);
 s.table.powerPhysiology.meridian.deviationHistory.push({
  gate,day:2,severity:'Severe'});
 A.equal(owner.gateEvidence(s,[receipt],'Perfect',gate).next,0);
 for(const alteration of [
  x=>{x.pressure.severity='Moderate';},
  x=>{x.pressure.postPreparation=1;},
  x=>{x.pressure.conAtTime=30;},
  x=>{x.pressure.mitigation.dc=12;}
 ]){
  const changed=structuredClone(receipt);
  alteration(changed.source);
  changed.seal=hash(changed.source);
  A.throws(()=>owner.gateEvidence(s,[changed],'Perfect',gate));
 }
 const noHistory=state();
 A.throws(()=>owner.gateEvidence(noHistory,[receipt],'Perfect',gate),
  /recorded Meridian deviation/);
});
test('high-band mitigated severe failure retains a real Moderate pressure source without inventing wounds',()=>{
 const owner=readOwner(),s=state(),gate=108,
  check=Core.resolvedCheck(1,0,22),
  resist=Core.resolvedCheck(20,0,15),
  response=Response.bandGate(0,check,5000,8),
  pressure={conAtTime:10,mitigation:resist,
   severity:'Moderate',postPreparation:0};
 s.table.powerPhysiology.meridian.deviationHistory.push({gate,day:2,severity:'Moderate'});
 const receipt=owner.gateReceipt({gate,started:1440,minutes:15,check,response,opened:null,pressure});
 A.equal(owner.gateEvidence(s,[receipt],'Perfect',gate).next,0);
 A.equal(pressure.severity,'Moderate');
 A.equal(pressure.postPreparation,0);
});
