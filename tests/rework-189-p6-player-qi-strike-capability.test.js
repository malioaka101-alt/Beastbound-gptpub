'use strict';
// Controlled original Gate/phenotype, world clock and health-sync seams.
// Actual Qi owner, Core, Combat.harm, Build, earned PP and tactical pulse.
const test=require('node:test'),A=require('node:assert/strict'),Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 E=require('../engine'),C=require('../rules/core'),B=require('../rules/build'),Combat=require('../rules/combat'),PP=require('../rules/earned-practice'),
 D=require('../rules/situational-difficulty'),Q=require('../rules/typed-quantity'),Self=require('../rules/self-taught-basic-techniques');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function fixture(roll=20){
 const gate={number:1,band:'Lower',quality:'Sound'},receipt={source:{opened:gate,started:100,minutes:15}};receipt.seal=hash(receipt.source);
 const body={status:'ok',stamina:6,maxStamina:6,wounds:[0,0,0],boxes:[3,2,1],name:'Practitioner',vigor:1};
 const s={mechanicsVersion:2,rngState:1,world:{minutes:1440,location:'crossing'},log:[],player:{qi:12,mana:9,stamina:6,conditions:[],
  attributes:{wis:roll===1?10:20},skills:{cultivation:{rank:0,xp:0}},meridian:{stage:3,gates:[gate],stability:60,flow:2},
  capabilityProfile:{grouped:{source:{actorId:'player_demo'}}}},table:{combatants:{player:body},powerPhysiology:{meridian:{primaryMapped:12,gateRecords:[{...gate,day:1}],candidateFirstGate:[receipt]}}}};
 const deps={'node:crypto':Crypto,'./self-taught-basic-techniques':Self,'../engine.js':{...E,advance:(t,n)=>t.world.minutes+=n},'./core':C,'./build':B,
  './world':{finalizeTime:()=>{}},'./unified':{sync:()=>{}},'./earned-practice':PP,'./meridian-early-capability':{permanent:t=>({system:'meridian',earnedGates:structuredClone(t.player.meridian.gates)})},
  './congenital-phenotype':{externalConduit:()=>({allowed:true})},'./character':{candidatePhenotype:()=>null},'./situational-difficulty':D,'./combat':Combat,'./typed-quantity':Q};
 const m={exports:{}},src=Fs.readFileSync(require.resolve('../rules/meridian-qi-strike'),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},m,m.exports,structuredClone);
 const Qi=m.exports;
 const witness=(extra={})=>{const prose='A controlled single contact with a harmless practice surface and a safe return of circulation.';
  C.event(s,'story',prose,{origin:Qi.WITNESS,actorId:'player_demo',location:s.world.location,techniqueId:'qi_strike',gate:1,noLivingTargetOrDamage:true,
   noSustainedReinforcementOrSecondTechnique:true,actualUnassistedOrConsentedInstruction:true,controlledReturn:true,actualControlledContactObservation:prose,
   actualReinforcementObservation:prose,actualPressureLimit:prose,...extra});return {route:'capability',witnessIndex:s.log.length-1};};
 function choose(n){for(let seed=1;seed<100000;seed++){const r={rngState:seed};if(C.die(r)===n){s.rngState=seed;return;}}throw Error('Controlled seed not found');}
 choose(roll);return {s,Qi,witness,choose};
}
test('player capability acquisition authenticates one actual roll, costs and tactical contact pulse',()=>{
 const {s,Qi,witness}=fixture(),start=s.world.minutes,before=s.rngState,expected={rngState:before};C.die(expected);
 A.equal(Qi.status(s).known,false);A.throws(()=>Qi.attackProfile(s,'qi_strike'));
 const out=Qi.learn(s,witness());A.equal(out.learned,true);A.equal(out.qiSpent,3);A.equal(s.player.qi,9);A.equal(s.player.stamina,5);A.equal(s.table.combatants.player.stamina,5);A.equal(s.player.mana,9);
 A.equal(s.world.minutes,start+15);A.equal(s.rngState,expected.rngState);A.equal(s.player.skills.cultivation.xp,2);
 A.equal(Qi.status(s).known,true);A.equal(Qi.candidateLearned(s).route,'capability');A.equal(s.player.meridian.stage,3);
 const profile=Qi.attackProfile(s,'qi_strike');A.equal(profile.damage,8);A.equal(profile.qiCost,3);
 const snap=JSON.stringify(s);A.throws(()=>Qi.learn(s,{route:'capability',witnessIndex:0}),/already learned/);A.equal(JSON.stringify(s),snap);
 s.battle={mode:'tactical-v2'};const elapsed=Q.make('elapsed','0'),w={verifiedTechniqueId:'qi_strike',
  currentLearnedTechniqueLineObservation:'The earned first-gate technique is presently aligned to a verified contact line.',
  actualLocalTargetAndResistanceObservation:'The actual target has a locally observed bounded contact interface.'};
 const pulse=Qi.tacticalPulse(s,{ability:profile,elapsed,witness:w});A.equal(Qi.verifyTacticalPulse(pulse,w,elapsed,3),true);
 A.equal(pulse.source.qiAfter,6);A.equal(s.player.qi,9,'Pulse is a read-only source receipt, actual tactical owner debits');
 A.equal(pulse.source.expiresAfterAction.value,'4000000');
 const altered=structuredClone(s);altered.table.meridianQiStrikeStudy.candidateAttempts[0].source.qiAfter++;
 altered.table.meridianQiStrikeStudy.candidateAttempts[0].seal=hash(altered.table.meridianQiStrikeStudy.candidateAttempts[0].source);
 A.throws(()=>Qi.attackProfile(altered,'qi_strike'),/history was altered/);
 const missing=structuredClone(s);delete missing.table.meridianQiStrikeStudy;A.throws(()=>Qi.status(missing),/no original successful/);
 const empty=structuredClone(s);empty.player.qi=0;A.equal(Qi.status(empty).known,true);A.throws(()=>Qi.attackProfile(empty,'qi_strike'),/Insufficient/);
});
test('failure spends effort, creates actual Light wound, and cannot grant technique or repeat without recovery',()=>{
 const {s,Qi,witness,choose}=fixture(1);const out=Qi.learn(s,witness());A.equal(out.learned,false);A.equal(out.check.degree,'severe failure');
 A.equal(s.player.qi,9);A.equal(s.player.stamina,5);A.deepEqual(s.table.combatants.player.wounds,[1,0,0]);A.equal(Qi.status(s).known,false);
 const args=witness(),snap=JSON.stringify(s);A.throws(()=>Qi.learn(s,args),/uninjured/);A.equal(JSON.stringify(s),snap);
 // Separate controlled external recovery; no healing via technique owner.
 s.table.combatants.player.wounds=[0,0,0];choose(20);
 const context={operation:{version:2,observation:'The safe contact surface has been prepared by the practitioner.',factors:[{axis:'preparation',level:'minor-advantage',reason:'The personally prepared harmless surface supports a controlled contact.'}]}};
 const learned=Qi.learn(s,witness({difficultyContexts:context}));A.equal(learned.check.dc,12);A.equal(learned.learned,true);A.equal(s.player.qi,6);A.equal(s.player.stamina,4);A.equal(s.player.skills.cultivation.xp,3);
});
test('invalid witness, insufficient reserve and v1 route cannot mutate the original state',()=>{
 const {s,Qi,witness}=fixture(),args=witness({actualUnassistedOrConsentedInstruction:false}),snapshot=JSON.stringify(s);
 A.throws(()=>Qi.learn(s,args),/witness required/);A.equal(JSON.stringify(s),snapshot);
 const next=witness();s.player.qi=2;const empty=JSON.stringify(s);A.throws(()=>Qi.learn(s,next),/Qi and Stamina/);A.equal(JSON.stringify(s),empty);
 s.mechanicsVersion=1;const legacy=JSON.stringify(s);A.throws(()=>Qi.learn(s,next),/Isolated candidate/);A.equal(JSON.stringify(s),legacy);
});
