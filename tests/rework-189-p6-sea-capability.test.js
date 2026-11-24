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

const Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 Law=require('../rules/meridian-shared-original-sea'),R=require('../rules/capability-response');
function controlledOwner(){
 const source=Fs.readFileSync(require.resolve('../rules/meridian-sea-capability'),'utf8'),m={exports:{}};
 const deps={'node:crypto':Crypto,'./core':C,'./capability-response':{...R,profile:()=>({score:5000})},
  './meridian-shared-original-sea':Law,'./build':require('../rules/build'),
  './combat':require('../rules/combat'),'./meridian-early-capability':require('../rules/meridian-early-capability')};
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\n})',{})(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unknown isolated Sea dependency '+k);
  return deps[k];},m,m.exports,structuredClone);
 return m.exports;
}
// Deliberately controlled Gate/aptitude fixture. The connected full
// actually earned Gate-to-Sea chain is the separate p2 integration test.
function sourceFixture(){
 const S=controlledOwner(),gates=Array.from({length:108},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality:'Sound'})),
  profile=S.profile(gates),m={stage:3,gates,stability:95,flow:8,stableQiLimit:70},
  state={mechanicsVersion:2,world:{minutes:2000},player:{meridian:m,maxQi:70,qi:50,
   capabilityProfile:{grouped:{source:{actorId:'example'}}}},
   table:{powerPhysiology:{meridian:{gateRecords:gates.map(x=>({...x,day:1})),
    transitions:[36,72,108].map(gate=>({gate,quality:'Sound',day:1})),foundationQuality:'Sound',
    candidateRites:[],candidateFirstGate:[],candidateLowerGates:{},candidateBandGates:{}}}}},
  record=state.table.meridianSeaFormation={points:0,attempts:[],formedAtMinute:null,candidateAttempts:[]},
  quality=Law.qualities(gates),plan=Law.working({...quality,foundationQuality:'Sound',stability:95,minutes:15});
 function add(wanted,started){
  let seed=1;while(C.die({rngState:seed})!==wanted)seed++;
  const rng={rngState:seed},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,20,plan.actualDC)},
   response=S.response(Math.round(record.points*1000),check,5000),
   f=Law.formation({...quality,stability:95}),
   result={minute:started,method:'integrated',source:'Original controlled test source',roll,
    degree:check.degree,earned:response.correction/1000,progress:response.next/1000,formed:response.complete},
   source={origin:S.ORIGIN,gateRoot:S.root(state),actorId:'example',method:'integrated',started,
    finished:started+15,minutes:15,location:'forest',wis:30,rank:5,score:5000,stabilityBefore:95,
    rngBefore:seed,qiBefore:50,staminaBefore:5,theory:null,plan,check,response,rngAfterCheck:rng.rngState,
    qiAfter:42,staminaAfter:4,stabilityAfter:95,pressureInjurySteps:0,pressure:null,result,
    formedSea:response.complete?{rings:1,density:f.density,purity:f.purity,stability:95,
     source:'Self-directed formation from 108 saved Gates, three witnessed transitions and an original Dantian check',
     formedAtMinute:started}:null,formedProfile:response.complete?profile:null};
  record.points=result.progress;record.attempts.push(result);record.candidateAttempts.push(S.seal(source));
  if(response.complete){m.stage=4;m.dantianSea=structuredClone(source.formedSea);m.dantianDensity=f.density;
   m.flow=profile.flow;m.stableQiLimit=profile.qi;m.recoveryRate=profile.recovery;state.player.maxQi=profile.qi;record.formedAtMinute=started;}
 }
 return {S,state,gates,add};
}
test('partial and completed original Sea receipts replay without changing current reserves; resealed false costs and RNG fail',()=>{
 const f=sourceFixture();f.add(2,1000);
 A.equal(f.S.verify(f.state,{gates:f.gates,gateFinishedMinute:900}),null);
 f.add(20,1020);
 const p=f.S.verify(f.state,{gates:f.gates,gateFinishedMinute:900});
 A.equal(p.rings,1);A.equal(p.profile.qi,f.state.player.maxQi);
 const empty=structuredClone(f.state);empty.player.qi=0;
 A.deepEqual(f.S.verify(empty,{gates:f.gates,gateFinishedMinute:900}),p);
 const bad=structuredClone(f.state);bad.player.meridian.dantianSea.density++;
 A.throws(()=>f.S.verify(bad,{gates:f.gates,gateFinishedMinute:900}),/Dantian Sea anatomy/);
 for(const [key,value] of [['qiAfter',50],['rngAfterCheck',1]]){
  const forged=structuredClone(f.state),rows=forged.table.meridianSeaFormation.candidateAttempts;
  rows[0].source[key]=value;rows[0]=f.S.seal(rows[0].source);
  A.throws(()=>f.S.verify(forged,{gates:f.gates,gateFinishedMinute:900}),/Dantian Sea/);
 }
 A.throws(()=>f.S.verify(f.state,{gates:f.gates,gateFinishedMinute:1001}),/Dantian Sea/);
});
test('actual original pressure harm cannot be replaced by a claimed injury or imaginary Ward',()=>{
 const S=controlledOwner(),body={status:'ok',wounds:[0,0,0],boxes:[3,3,3],stamina:4,
  ward:null,vigor:0,sapience:null,moraleChecked:false},after=structuredClone(body),
  scratch={mechanicsVersion:2,world:{minutes:1000},rngState:42,log:[]},
  harm=require('../rules/combat').harm(scratch,after,2);
 const x={started:1000,staminaAfter:4,rngAfterCheck:42,
  pressure:{bodyBefore:body,bodyAfter:after,rngBefore:42,rngAfter:scratch.rngState,harm}};
 A.equal(S.verifyPressure(x,4),undefined);
 const forged=structuredClone(x);forged.pressure.bodyAfter.wounds=[0,0,0];
 A.throws(()=>S.verifyPressure(forged,4),/canonical harm/);
 const ward=structuredClone(x);ward.pressure.bodyBefore.ward={steps:3};
 A.throws(()=>S.verifyPressure(ward,4),/canonical body/);
 A.throws(()=>S.verifyPressure(x,0),/without severe failure/);
});
test('D14 Stage IV reference retains band quality differences and cannot act as a measured physical output',()=>{
 const g=quality=>Array.from({length:108},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality}));
 const sea={purity:6,density:7,formationStability:100,profile:{flow:10}},
  ideal=Sea.structuralReference('Perfect','exceptional',g('Perfect'),sea),
  flawed=Sea.structuralReference('Sound','success',g('Flawed'),{...sea,purity:1,density:1,profile:{flow:2}});
 A.equal(ideal.relativePermille.force,1000000);
 A.equal(ideal.relativePermille.latency,90);
 A.ok(flawed.relativePermille.force<ideal.relativePermille.force);
 A.ok(flawed.relativePermille.latency>ideal.relativePermille.latency);
 A.equal(flawed.modelledOnly,true);
 A.equal(flawed.noMeasuredAbsoluteOrOperationalOutput,true);
});
