'use strict';
// Disposable study-owner seam. The actual earned Gate 1–36 ladder is
// integration-tested in p2-early-meridian.test.js; this controlled test
// supplies that independently authenticated physiological result to
// isolate the actual one-roll learning, cost and archived source history.
// It cannot open any Gate or teach the form in a live campaign.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 Core=require('../rules/core'),Build=require('../rules/build'),
 Gates=require('../rules/meridian-shared-original-gates');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const gates=Array.from({length:36},(_,i)=>({
 number:i+1,band:'Lower',quality:'Sound'}));
function fixture(roll=6){
 const profile=Gates.profile(3,gates),c={status:'ok',stamina:6,wounds:[0,0,0]},
  phys={primaryMapped:12,gateRecords:gates.map(x=>({...x,day:1})),
   transitions:[{gate:36,quality:'Sound',day:1}],
   deviationHistory:[]},
  s={mechanicsVersion:2,player:{
   qi:12,stamina:6,mana:9,conditions:[],
   attributes:{wis:roll===1?10:30},skills:{cultivation:{rank:roll===1?0:5}},
   meridian:{stage:3,gates:structuredClone(gates),stability:60,
    flow:profile.flow,stableQiLimit:profile.qi},
   capabilityProfile:{grouped:{source:{actorId:'player_sustained_demo'}}}},
   table:{combatants:{player:c},powerPhysiology:{meridian:phys}},
   world:{location:'forest',minutes:1440},log:[],rngState:1107
  };
 const event={type:'story',day:2,time:'Day 2, 00:00',
  text:'The individual practitioner demonstrates the actual thirty-six Lower Gate circulation in a safe, reversible and independently observed woodland setting.',
  details:{
   origin:'gm-witnessed-individual-thirty-six-gate-sustained-circulation-v2',
   actorId:'player_sustained_demo',location:'forest',
   techniqueId:'lower_gate_sustained_reinforcement',
   originalGateStart:1,originalGateEnd:36,
   observedIndividualRoute:'The real practitioner deliberately connects all thirty-six previously opened Lower Gates along their actually mapped Primary Meridian circulation.',
   actualBodyPressureTolerance:'The presently observed muscles, tendon chain, breath and circulatory tolerance can withstand the cautious local trial without assuming permanent invulnerability.',
   actualSafetyAndReversibleFailurePlan:'The clearly observed environment permits safe voluntary cessation and postfailure review of any actual pressure deviation.',
   actualUnassistedOrConsentedInstruction:true,
   noGuaranteedSuccessOrInstantCirculation:true
  }};
 s.log.push(event);
 return {s,c,phys,event};
}
function load(roll=6){
 const src=Fs.readFileSync(require.resolve('../rules/meridian-sustained-reinforcement'),'utf8'),
  m={exports:{}},
  CoreStub={
   atomic:Core.atomic,int:Core.int,resolvedCheck:Core.resolvedCheck,
   check(s,{modifier,dc}){
    const record={dice:[roll],...Core.resolvedCheck(roll,modifier,dc)};
    s.log.push({type:'roll',day:2,time:'Day 2, 00:00',
     text:'The original independently resolved Meridian learning die is actually witnessed.',
     details:record});s.rngState++;
    return record;
   },
   event(s,type,text,details){
    s.log.push({type,day:2,time:'Day 2, 00:00',text,details});
   }
  },
  deps={
   'node:crypto':Crypto,'./core':CoreStub,
   '../engine.js':{
    day:s=>1+Math.floor(s.world.minutes/1440),
    clock:s=>'Day '+(1+Math.floor(s.world.minutes/1440))+', 00:00',
    advance(s,minutes){s.world.minutes+=minutes;}
   },
   './world':{finalizeTime:()=>{}},
   './typed-quantity':require('../rules/typed-quantity'),
   './meridian-early-capability':{
    permanent:s=>({system:'meridian',
     earnedGates:structuredClone(s.player.meridian.gates)})
   },
   './meridian-shared-original-gates':Gates,
   './situational-difficulty':{forActor:()=>undefined,derive:dc=>({dc})},
   './earned-practice':{award:()=>({awardedFromOriginalOneCheck:true})},
   './unified':{sync:()=>{}}
  };
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})',
  {},{filename:'meridian-sustained-reinforcement.js'})(
   dep=>{
    if(!Object.hasOwn(deps,dep))throw Error('Unknown actual original sustained learning dependency '+dep);
    return deps[dep];
   },m,m.exports,structuredClone);
 return m.exports;
}
test('36 real Gates only qualify for study; actual successful independent study spends original Qi, Stamina and elapsed world time',()=>{
 const f=fixture(),S=load(),before=JSON.stringify(f.s),
  allowed=S.foundation(f.s);
 A.equal(allowed.profile.reinforcement.cost,3);
 A.equal(allowed.profile.reinforcement.magnitude,1);
 A.equal(S.learned(f.s),null);
 A.throws(()=>S.combatProfile(f.s),/independently earned/);
 A.equal(JSON.stringify(f.s),before,'Reading the unlocked original profile cannot grant a technique or consume a roll');
 const r=S.practice(f.s,{witnessIndex:0,minutes:15});
 A.equal(r.learned,true);
 A.equal(r.qiSpent,3);
 A.equal(r.staminaSpent,1);
 A.equal(r.oneOriginalSourceCheck,true);
 A.equal(f.s.world.minutes,1455);
 A.equal(f.s.player.qi,9);
 A.equal(f.s.player.stamina,5);
 A.equal(f.s.table.combatants.player.stamina,5);
 A.equal(f.s.rngState,1108);
 A.equal(S.learned(f.s).id,S.ID);
 A.equal(S.combatProfile(f.s).qiCost,3);
 A.equal(S.combatProfile(f.s).magnitude,1);
 const beforeDuplicate=JSON.stringify(f.s);
 A.throws(()=>S.practice(f.s,{witnessIndex:0,minutes:15}),
  /already personally learned|same-scene GM witness/);
 A.equal(JSON.stringify(f.s),beforeDuplicate);
});
test('failure, including a serious pressure setback, does not learn the sustained art or refund the consumed Qi',()=>{
 const f=fixture(1),S=load(1);
 const result=S.practice(f.s,{witnessIndex:0,minutes:15});
 A.equal(result.learned,false);
 A.equal(result.check.degree,'severe failure');
 A.equal(result.stabilityLoss,2);
 A.equal(f.s.player.meridian.stability,58);
 A.equal(f.s.player.qi,9);
 A.equal(f.s.player.stamina,5);
 A.equal(f.s.world.minutes,1455);
 A.equal(S.learned(f.s),null);
 A.equal(f.s.table.powerPhysiology.meridian.deviationHistory.at(-1).pressureLoss,2);
 A.throws(()=>S.combatProfile(f.s),/independently earned/);
});
test('source editing, a missing original Gate, imagined prior instruction and unspent Qi cannot forge learning',()=>{
 const f=fixture(),S=load();
 const before=JSON.stringify(f.s);
 f.s.log[0].details.actualUnassistedOrConsentedInstruction=false;
 A.throws(()=>S.practice(f.s,{witnessIndex:0,minutes:15}),
  /GM witness/);
 A.equal(f.s.player.qi,12);
 A.equal(f.s.world.minutes,1440);
 f.s.log[0].details.actualUnassistedOrConsentedInstruction=true;
 S.practice(f.s,{witnessIndex:0,minutes:15});
 const bad=structuredClone(f.s);
 bad.table.meridianSustainedPractice.attempts[0].source.qiAfter=12;
 A.throws(()=>S.learned(bad),/attempts were altered/);
 const noGate=structuredClone(f.s);
 noGate.player.meridian.gates.pop();
 A.throws(()=>S.combatProfile(noGate),/Gate|anatomy|physiology/);
 const invented=structuredClone(f.s);
 invented.table.meridianSustainedReinforcement.attemptSeal='f'.repeat(64);
 A.throws(()=>S.learned(invented),
  /must follow a real original successful practice/);
 const v1=structuredClone(f.s);v1.mechanicsVersion=1;
 A.throws(()=>S.practice(v1,{witnessIndex:0,minutes:15}),
  /candidate Lower Gate body/);
});


test('already learned first-tier defense remains a three-Qi magnitude-one technique after the original 108-Gate profile appears',()=>{
 const f=fixture(),S=load();
 S.practice(f.s,{witnessIndex:0,minutes:15});
 const earnedAt36=S.learned(f.s),original=S.combatProfile(f.s);
 A.equal(original.magnitude,1);
 // Separate disposable higher-Gate source sketch: the full actual
 // individually completed Gates are verified by the connected
 // p2-early-meridian.test.js, NOT forged as real accomplishments here.
 const phys=f.s.table.powerPhysiology.meridian;
 for(let number=37;number<=108;number++){
  const gate={number,band:number<=72?'Middle':'High',quality:'Sound'};
  f.s.player.meridian.gates.push(gate);
  phys.gateRecords.push({...gate,day:1});
  if(number===72||number===108)phys.transitions.push({
   gate:number,quality:'Sound',day:1});
 }
 const profile=Gates.profile(3,f.s.player.meridian.gates);
 f.s.player.meridian.flow=profile.flow;
 f.s.player.meridian.stableQiLimit=profile.qi;
 A.deepEqual(profile.reinforcement,{magnitude:2,cost:6});
 A.equal(S.learned(f.s).attemptSeal,earnedAt36.attemptSeal,
  'A later Gate cannot alter an original successful study receipt');
 A.equal(S.combatProfile(f.s).sourceHash,original.sourceHash,
  'The originally learned Gate36 lesson retains its exact first-band anatomy root');
 A.equal(S.combatProfile(f.s).magnitude,1,
  'Tier-II physical capacity must never be confused with Tier-II learned mastery');
 A.equal(S.combatProfile(f.s).qiCost,3);
});

function fullFixture(roll=6){
 const f=fixture(roll),S=load(roll).full,phys=f.s.table.powerPhysiology.meridian;
 for(let number=37;number<=108;number++){
  const g={number,band:number<=72?'Middle':'High',quality:'Sound'};
  f.s.player.meridian.gates.push(g);phys.gateRecords.push({...g,day:1});
  if(number===72||number===108)phys.transitions.push({gate:number,quality:'Sound',day:1});
 }
 const p=Gates.profile(3,f.s.player.meridian.gates);
 f.s.player.meridian.flow=p.flow;f.s.player.meridian.stableQiLimit=p.qi;
 f.event.text='The individual practitioner demonstrates all one hundred and eight original Gates in an observed reversible woodland setting.';
 Object.assign(f.event.details,{origin:S.WITNESS,techniqueId:S.ID,originalGateEnd:108,
  observedIndividualRoute:'The practitioner demonstrates the connected Lower, Middle and High Gate circulation across all one hundred and eight individually opened original Gates.'});
 return {...f,S};
}
test('108 Gates support but do not teach independently learned six-Qi magnitude-two circulation',()=>{
 const {s,S}=fullFixture();A.equal(S.learned(s),null);
 A.throws(()=>S.combatProfile(s),/independently earned/);
 const r=S.practice(s,{witnessIndex:0,minutes:15});
 A.equal(r.learned,true);A.equal(r.qiSpent,6);A.equal(s.player.qi,6);
 A.equal(s.rngState,1108);A.equal(S.combatProfile(s).magnitude,2);
 A.equal(S.combatProfile(s).qiCost,6);A.equal(load().learned(s),null);
 const altered=structuredClone(s);altered.table.meridianFullSustainedPractice.attempts[0].source.qiAfter=12;
 A.throws(()=>S.learned(altered),/attempts were altered/);
});
test('full form rejects incomplete anatomy and real failed practice pays six Qi without a technique',()=>{
 const f=fullFixture(1),bad=structuredClone(f.s);bad.player.meridian.gates.pop();
 A.throws(()=>f.S.practice(bad,{witnessIndex:0,minutes:15}),/Gate|anatomy/);
 A.equal(bad.player.qi,12);A.equal(bad.rngState,1107);
 const r=f.S.practice(f.s,{witnessIndex:0,minutes:15});
 A.equal(r.learned,false);A.equal(r.qiSpent,6);A.equal(f.s.player.qi,6);A.equal(f.S.learned(f.s),null);
});
