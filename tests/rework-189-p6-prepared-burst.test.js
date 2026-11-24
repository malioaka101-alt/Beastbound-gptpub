'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),
 Crypto=require('node:crypto'),Q=require('../rules/typed-quantity'),P=require('../rules/meridian-prepared-burst'),C=require('../rules/core');
const q=(k,n)=>Q.make(k,String(n)),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 obs='Actual individual compression, retained packet and controlled contact release are supported by the original learned carrier.';
function owner(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;
}
function witness(){return {preparationElapsed:q('elapsed',1000000),retentionElapsed:q('elapsed',500000),releaseElapsed:q('elapsed',100000),
 actualCompressionAndPressureSupportObservation:obs,actualContainedRetentionObservation:obs,actualReleaseAndContactObservation:obs,noExtraMagnitudeOrSecondTechnique:true};}
test('each original burst has its own packet and flow, retained preparation is not extra damage',()=>{
 for(const [id,price,flow] of [['dantian_sea_contact_burst',12,10],['physique_contact_burst',30,20],['constitution_contact_burst',60,30]]){
  const w=witness(),z=P.plan(id,flow,w);
  A.equal(z.packetQi,price);A.equal(z.releaseCompletedAt.value,'1600000');A.equal(z.unspentRetainedQiAfter,0);
  A.equal(z.noAdditionalMagnitude,true);A.equal(P.verify(id,flow,w,z),true);
  A.throws(()=>P.plan(id,flow,{...w,preparationElapsed:q('elapsed',999999)}),/delivery/);
  A.throws(()=>P.plan(id,flow,{...w,retentionElapsed:q('elapsed',4000000)}),/interval/);
 }
 const w=witness();w.preparationElapsed=q('elapsed',500000);
 A.equal(P.plan('dantian_sea_contact_burst',20,w).minimumPreparation.value,'500000');
 A.throws(()=>P.plan('dantian_sea_contact_burst',10,w),/delivery/);
 A.equal(P.historicalFlow({earnedSea:{completedMinute:10,profile:{flow:10}},earnedWeb:{formed:{completedMinute:30,profile:{flow:14}}}},20),10);
});
test('prepared Sea contact uses original attack once, exact reserve and historical preparation; moving opponent not silently frozen',()=>{
 const id='dantian_sea_contact_burst',root={seaFormationSeal:'sea',carrierLessonHash:'carrier'},sourceHash=hash(root),
  profile={techniqueId:id,qiCost:12,magnitude:3,sourceHash,burstRoot:root,learnedAtMinute:10,originalQiFlow:10},
  learned={ID:id,combatProfile:()=>profile,learned:()=>({gateSourceHash:sourceHash,learnedAtMinute:10})},
  original={earnedSea:{sourceSeal:'sea',completedMinute:5,profile:{flow:10}}},
  carrier={techniqueId:'qi_strike',qiCost:3,damage:8,offM:0,nonlethal:true,modifier:2,source:obs},
  B=owner('../rules/meridian-sea-burst',{'./meridian-sustained-reinforcement':{burst:learned,physiqueBurst:{ID:'physique_contact_burst'},constitutionBurst:{ID:'constitution_contact_burst'}},
  './typed-quantity':Q,'node:crypto':Crypto,'./meridian-qi-strike':{attackProfile:()=>carrier},'./meridian-early-capability':{permanent:()=>original},'./meridian-prepared-burst':P});
 for(const hit of [true,false]){
  const fighter=()=>({status:'ok',stamina:6,wounds:[0,0,0],defense:12,attackModifier:2,dyingRounds:null,moraleChecked:false}),
   p=fighter(),b=fighter(),s={mechanicsVersion:2,world:{minutes:20},battle:{mode:'tactical-v2',enemyId:'beast:demo'},rngState:123,
   player:{qi:24,mana:9,conditions:[]},table:{combatants:{player:p,'beast:demo':b}}},calls=[],
   d={verifiedTechniqueId:id,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,noProjectionOrSecondTechnique:true,
   currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,currentSeaPressureAndReleaseObservation:obs,
   seaFormationSeal:'sea',carrierLessonHash:'carrier',preparedBurst:witness(),elapsed:q('elapsed',0),separation:q('distance',1200),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500)},
   combat={attack(x,args){calls.push(args);C.die(x);return {roll:hit?18:1,hit,wound:hit?{result:'controlled original contact',status:'ok'}:undefined};},
   harm(x,c){return {result:'no effect',status:c.status};},penalty:()=>0,observedCombatant:()=>({condition:'observed'})},
   Super=owner('../rules/tactical-supernatural',{'./typed-quantity':Q,'./core':C,'./combat':combat,'./unified':{sync:()=>{}},'./meridian-sea-burst':B,
    './tactical-native-visibility':{preflight:()=>({chosen:false})},'./situational-difficulty':{forActor:()=>undefined,derive:dc=>({dc})},'./tactical-cover':{bonus:()=>0,interceptContact:()=>null}}),
   args={position:{elapsed:d.elapsed},intent:'sea_burst',d,index:1,extent:1000n,separation:1200n,gap:200n,physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p,b,
    ba:{reach:500n,steps:1,work:q('impact-work',15),transmitted:q('impact-work',10)},decision:{plan:'hold',nonlethal:true}};
  const before=JSON.stringify(s);A.throws(()=>Super.resolve(s,{...args,decision:{plan:'attack',nonlethal:true}}),/interruption owner/);A.equal(JSON.stringify(s),before);
  const expected={rngState:s.rngState};C.die(expected);
  const out=Super.resolve(s,args);A.equal(calls.length,1);A.equal(calls[0].offM,3);A.equal(calls[0].damage,8);A.equal(s.player.qi,12);A.equal(s.player.mana,9);
  A.equal(s.rngState,expected.rngState);A.equal(p.stamina,5);A.equal(out.position.elapsed.value,'4000000');
  A.equal(out.seaBurstPulse.source.prepared.releaseCompletedAt.value,'1600000');
  const row={source:{intent:'sea_burst',witness:{details:d},result:out}};A.equal(B.verifyArchived(s,row,24,20),true);
  const bad=structuredClone(row);bad.source.result.seaBurstPulse.source.prepared.packetQi=99;
  bad.source.result.seaBurstPulse.seal=hash(bad.source.result.seaBurstPulse.source);
  A.throws(()=>B.verifyArchived(s,bad,24,20),/prepared burst/);
 }
});
