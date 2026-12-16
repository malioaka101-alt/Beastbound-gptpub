'use strict';
// Controlled owner boundaries: the full 108-Gate/Sea chain is in the
// original p2/p6 tests. These fixtures do not grant any real campaign art.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),
 Vm=require('node:vm'),Crypto=require('node:crypto'),C=require('../rules/core'),
 E=require('../engine'),Q=require('../rules/typed-quantity'),
 Gates=require('../rules/meridian-shared-original-gates'),Sea=require('../rules/meridian-sea-capability');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 q=(k,x)=>Q.make(k,String(x)),seal='a'.repeat(64);
function owner(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})',{})(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unknown controlled dependency '+k);
  return deps[k];},m,m.exports,structuredClone);
 return m.exports;
}
const base={techniqueId:'qi_strike',qiCost:3,damage:8,offM:0,nonlethal:true,
 modifier:20,source:'Actual source-witnessed independent first-Gate contact carrier'};
function fighter(){return {status:'ok',stamina:6,wounds:[0,0,0],boxes:[3,2,1],ward:null,
 defense:12,attackModifier:2,dyingRounds:null,moraleChecked:false};}
function fixture(wanted=20,weak=false){
 const gates=Array.from({length:108},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality:'Sound'})),
 profile=Sea.profile(gates),carrier={learnedAtMinute:500,route:'independent',techniqueId:'qi_strike'},
 c=fighter(),b=fighter();
 let seed=1;while(C.die({rngState:seed})!==wanted)seed++;
 const s={mechanicsVersion:2,rngState:seed,log:[],world:{minutes:1440,location:'forest'},
  player:{meridian:{stage:4,gates,stability:95,flow:profile.flow,stableQiLimit:profile.qi},
   qi:36,mana:9,stamina:6,conditions:[],attributes:{wis:weak?10:30},
   skills:{cultivation:{rank:weak?0:5}},capabilityProfile:{grouped:{source:{actorId:'actor_burst_test'}}}},
  table:{combatants:{player:c,'beast:demo':b},meridianTechniques:{qi_strike:carrier},
   meridianSeaFormation:{candidateAttempts:[{seal,source:{formedSea:{rings:1},finished:700}}]},
   powerPhysiology:{meridian:{primaryMapped:12,foundationQuality:'Sound',gateRecords:gates.map(x=>({...x,day:1})),
    transitions:[36,72,108].map(gate=>({gate,quality:'Sound',day:1})),deviationHistory:[]}}}};
 const early={permanent:x=>({earnedGates:structuredClone(x.player.meridian.gates),earnedSea:
  x.player.meridian.stage===4?{profile,sourceSeal:seal,completedMinute:700}:null})},
  qiOwner={attackProfile:x=>{if(!x.table.meridianTechniques.qi_strike||x.player.qi<3)throw Error('Actual learned contact carrier required');return base;}},
  D={forActor:()=>undefined,derive:dc=>({dc})},
  Health={sync:()=>{}},deps={'node:crypto':Crypto,'./core':C,'../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},
   './world':{finalizeTime:()=>{}},'./typed-quantity':Q,'./meridian-early-capability':early,
   './meridian-shared-original-gates':Gates,'./meridian-shared-original-sea':require('../rules/meridian-shared-original-sea'),
   './meridian-qi-strike':qiOwner,'./situational-difficulty':D,'./earned-practice':{award:()=>({noExtraRoll:true})},'./unified':Health};
 const learning=owner('../rules/meridian-sustained-reinforcement',deps),B=learning.burst,
  burst=owner('../rules/meridian-sea-burst',{'./meridian-sustained-reinforcement':learning,'./typed-quantity':Q,
   'node:crypto':Crypto,'./meridian-qi-strike':qiOwner,'./meridian-early-capability':early});
 const observation='The present individual demonstrates controlled compression through the earned Dantian and unassisted release into a bounded contact path.';
 function witness(){
  const root=B.activeSource(s).burstRoot;
  C.event(s,'story',observation,{origin:B.WITNESS,actorId:'actor_burst_test',location:'forest',techniqueId:B.ID,
   originalGateStart:1,originalGateEnd:108,actualUnassistedOrConsentedInstruction:true,
   noGuaranteedSuccessOrInstantCirculation:true,observedIndividualRoute:observation,actualBodyPressureTolerance:observation,
   actualSafetyAndReversibleFailurePlan:observation,actualContainedReleaseObservation:observation,
   noProjectionOrSecondTechnique:true,seaFormationSeal:root.seaFormationSeal,carrierLessonHash:root.carrierLessonHash});
  return s.log.length-1;
 }
 function learn(){return B.practice(s,{witnessIndex:witness(),minutes:15});}
 function battle(){
  s.battle={mode:'tactical-v2',enemyId:'beast:demo'};const root=B.activeSource(s).burstRoot;
  return {verifiedTechniqueId:B.ID,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,
   noProjectionOrSecondTechnique:true,currentLearnedTechniqueLineObservation:observation,
   actualLocalTargetAndResistanceObservation:observation,currentSeaPressureAndReleaseObservation:observation,
   seaFormationSeal:root.seaFormationSeal,carrierLessonHash:root.carrierLessonHash,
   elapsed:q('elapsed',0),separation:q('distance',1200),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500)};
 }
 return {s,B,burst,learning,learn,witness,battle,D,Health};
}
test('actual stage-IV capacity is not mastery; separately earned original roll, paid 12 Qi, preserved older lesson and distinct learned root',()=>{
 const f=fixture(),{s,B,burst}=f;
 A.equal(B.learned(s),null);A.throws(()=>burst.attackProfile(s),/independently earned/);
 const before=s.rngState,expected={rngState:before};C.die(expected);
 const learned=f.learn();A.equal(learned.learned,true);A.equal(learned.qiSpent,12);
 A.equal(s.rngState,expected.rngState);A.equal(s.world.minutes,1455);A.equal(s.player.qi,24);A.equal(s.player.stamina,5);
 A.equal(f.learning.full.learned(s),null);A.equal(s.table.meridianTechniques.qi_strike.techniqueId,'qi_strike');
 A.equal(burst.attackProfile(s).offM,3);A.equal(burst.attackProfile(s).damage,8);A.equal(burst.attackProfile(s).qiCost,12);
 const bad=structuredClone(s),rows=bad.table.meridianSeaBurstPractice.attempts;
 rows[0].source.burstStudy.rngAfter=1;rows[0].seal=hash(rows[0].source);
 A.throws(()=>B.learned(bad),/study RNG/);
 const beforeDuplicate=JSON.stringify(s);A.throws(()=>B.practice(s,{witnessIndex:0,minutes:15}));
 A.equal(JSON.stringify(s),beforeDuplicate);
});
test('failed study spends actual Qi and effort, retains the pressure setback and teaches nothing',()=>{
 const f=fixture(1,true),r=f.learn();A.equal(r.learned,false);A.equal(r.check.degree,'severe failure');
 A.equal(f.s.player.qi,24);A.equal(f.s.player.stamina,5);A.equal(f.s.player.meridian.stability,93);
 A.equal(f.B.learned(f.s),null);A.throws(()=>f.burst.attackProfile(f.s),/independently earned/);
});
test('missing carrier, Stage III alone, low stability or insufficient Qi cannot buy a burst lesson',()=>{
 const f=fixture();delete f.s.table.meridianTechniques.qi_strike;const original=JSON.stringify(f.s);
 A.throws(()=>f.B.activeSource(f.s),/carrier/);A.equal(JSON.stringify(f.s),original);
 const g=fixture();g.s.player.meridian.stage=3;A.throws(()=>g.B.activeSource(g.s),/Dantian Sea/);
 const h=fixture();h.s.player.meridian.stability=59;A.throws(()=>h.B.activeSource(h.s),/stable source-verified/);
 const z=fixture(),index=z.witness();z.s.player.qi=11;const before=JSON.stringify(z.s);
 A.throws(()=>z.B.practice(z.s,{witnessIndex:index,minutes:15}),/available Qi/);A.equal(JSON.stringify(z.s),before);
});
test('contact burst is a single original combat-owner call, pays 12 on hit or miss, and verifies archived source, contact and finite reserve',()=>{
 for(const hit of [true,false]){
  const f=fixture();f.learn();const {s,burst}=f,d=f.battle(),p=s.table.combatants.player,b=s.table.combatants['beast:demo'];
  const calls=[],combat={penalty:()=>0,
   attack(x,args){calls.push(args);C.die(x);return {roll:hit?18:1,hit,wound:hit?{result:'fixture original contact',status:b.status}:undefined};},
   harm(x,c,steps){return {result:'fixture original consequence',status:c.status};},observedCombatant:()=>({condition:'observed'})};
  const Super=owner('../rules/tactical-supernatural',{'./typed-quantity':Q,'./core':C,'./combat':combat,'./unified':f.Health,
   './meridian-sea-burst':burst,'./tactical-native-visibility':{preflight:()=>({chosen:false})},
   './situational-difficulty':f.D,'./tactical-cover':{bonus:()=>0,interceptContact:()=>null}});
  const args={position:{elapsed:q('elapsed',0)},intent:'sea_burst',d,index:1,extent:1000n,separation:1200n,gap:200n,
   physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p,b,
   ba:{reach:500n,steps:1,work:q('impact-work',15),transmitted:q('impact-work',10)},decision:{plan:'hold',nonlethal:true}};
  const profile=burst.attackProfile(s);
  A.throws(()=>burst.pulse(s,{ability:profile,elapsed:d.elapsed,witness:d,gap:501n}),/supported release/);
  const rng={rngState:s.rngState};C.die(rng);
  const out=Super.resolve(s,args);A.equal(calls.length,1);A.equal(calls[0].damage,8);A.equal(calls[0].offM,3);
  A.equal(s.rngState,rng.rngState);A.equal(s.player.qi,12);A.equal(s.player.mana,9);A.equal(p.stamina,4);
  A.equal(out.learnedTechnique.resourceSpent,12);A.equal(out.learnedTechnique.hit,hit);
  A.equal(out.position.elapsed.value,'4000000');A.equal(out.meridianActiveCirculation,undefined);
  const row={source:{intent:'sea_burst',witness:{details:d},result:out}};
  A.equal(burst.verifyArchived(s,row,24,1455),true);
  const altered=structuredClone(row);altered.source.result.seaBurstPulse.source.qiCost=3;
  altered.source.result.seaBurstPulse.seal=hash(altered.source.result.seaBurstPulse.source);
  A.throws(()=>burst.verifyArchived(s,altered,24,1455),/archived Sea contact/);
  A.throws(()=>burst.verifyArchived(s,row,24,1454),/personally earned/);
  A.throws(()=>burst.verifyArchived(s,row,11,1455),/finite reserve/);
 }
});
test('one tactical intent catalogue covers the new Sea burst and previously disconnected reinforcement and surface actions',()=>{
 const AOwner=require('../rules/tactical-actions');
 for(const intent of ['sea_burst','reinforce_activate','reinforce_hold','reinforce_release','cast_spark_surface','qi_strike_surface'])A.equal(AOwner.supportsIntent(intent),true);
 A.equal(AOwner.supportsIntent('approach'),false);
});

test('the original wound owner applies magnitude-three only to the genuine hit and retains durability, bracing and Ward counterplay',()=>{
 const Combat=owner('../rules/combat',{'./core':C,'./world':{},
  './personal-aspect':{defensiveEffect:()=>({defense:0,toughness:0})},
  './independent-original-pair-methods':{defensiveEffect:()=>({defense:0,toughness:0})}});
 let seed=1;while(C.die({rngState:seed})!==14)seed++;
 function run(offM,other={}){
  const p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:6}),
   b=Combat.makeCombatant({name:'Target',toughness:10,defense:12,stamina:6,...other});
  const s={mechanicsVersion:2,world:{minutes:1440},log:[],rngState:seed,table:{combatants:{player:p,'beast:demo':b}}};
  const expected={rngState:seed};C.die(expected);
  const result=Combat.attack(s,{attackerId:'player',targetId:'beast:demo',modifier:0,damage:8,offM,nonlethal:true});
  A.equal(s.rngState,expected.rngState);A.equal(result.roll,14);A.equal(result.hit,true);
  return {result,b};
 }
 const basic=run(0),burst=run(3),durable=run(3,{durM:3}),warded=run(3,{ward:{steps:3,magnitude:0}});
 A.equal(basic.result.damageTotal,burst.result.damageTotal);
 A.equal(basic.result.wound.result,'Strain');
 A.equal(burst.result.braced,true);A.equal(burst.result.wound.result,'Serious wound');
 A.equal(durable.result.wound.result,'Strain');
 A.equal(warded.result.ward.absorbed,true);A.equal(warded.b.ward.steps,0);
 A.deepEqual(warded.b.wounds,[0,0,0]);
});
