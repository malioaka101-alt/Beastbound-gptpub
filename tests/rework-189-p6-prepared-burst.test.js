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

test('prepared integrated burst retains actual tissue delivery and old immediate receipts',()=>{
 const Delivery=require('../rules/meridian-physique-delivery');
 for(const [id,intent,price,mag,flow] of [['physique_contact_burst','physique_burst',30,5,20],['constitution_contact_burst','constitution_burst',60,6,30]]){
  const tissue={origin:Delivery.ORIGIN,interfaceSeal:'interface',tissueKey:'muscle:left-arm',region:'left-arm',
   ...(mag===6?{advanced:{constitutionFormationSeal:'formed',priorLessonSeal:'prior'}}:{})},
   root={seaFormationSeal:'sea',carrierLessonHash:'carrier',tissueDelivery:tissue},sourceHash=hash(root),
   profile={techniqueId:id,qiCost:price,magnitude:mag,sourceHash,burstRoot:root,learnedAtMinute:10,originalQiFlow:flow},
   Learn={ID:id,combatProfile:()=>profile,learned:()=>({gateSourceHash:sourceHash,learnedAtMinute:10}),verifyAt:()=>({root})},
   original={earnedSea:{sourceSeal:'sea',completedMinute:5,profile:{flow:10}},
    earnedPhysique:{formed:{completedMinute:8,profile:{flow:20}}},...(mag===6?{earnedConstitution:{formed:{completedMinute:9,profile:{flow:30}}}}:{})},
   carrier={techniqueId:'qi_strike',qiCost:3,damage:8,offM:0,nonlethal:true,modifier:2,source:obs},
   B=owner('../rules/meridian-sea-burst',{'./meridian-sustained-reinforcement':{burst:{ID:'dantian_sea_contact_burst'},
    physiqueBurst:mag===5?Learn:{ID:'physique_contact_burst'},constitutionBurst:mag===6?Learn:{ID:'constitution_contact_burst'}},
    './typed-quantity':Q,'node:crypto':Crypto,'./meridian-qi-strike':{attackProfile:()=>carrier},'./meridian-early-capability':{permanent:()=>original},
    './meridian-prepared-burst':P,'./meridian-physique-delivery':Delivery}),
   b=mag===5?B.physique:B.constitution,
   s={mechanicsVersion:2,world:{minutes:20},battle:{mode:'tactical-v2'},player:{qi:price,mana:9,conditions:[]},
    table:{combatants:{player:{status:'ok',stamina:6,wounds:[0,0,0]}}}},
   d={verifiedTechniqueId:id,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,noProjectionOrSecondTechnique:true,
    currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,currentSeaPressureAndReleaseObservation:obs,
    seaFormationSeal:'sea',carrierLessonHash:'carrier',tissueDeliveryRootHash:hash(tissue),tissueInterfaceSeal:'interface',
    actualDeliveredTissueKey:tissue.tissueKey,actualLocalDeliveryAndReturnFlowObservation:obs,actualLocalPressureAndToleranceObservation:obs,
    noAutomaticWholeBodyProtectionOrNewTrait:true,actualContactCarrierRegion:'left-arm',actualIntegratedContactCarrierObservation:obs,
    ...(mag===6?{advancedFormationSeal:'formed',priorIntegratedLessonSeal:'prior',actualAdvancedDeliveryAndLimitingObservation:obs,noExternalFieldOrAutomaticTransformation:true}:{}),
    elapsed:q('elapsed',0),separation:q('distance',1200),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500)},
   ability=b.attackProfile(s),args={ability,elapsed:d.elapsed,gap:200n};
  for(const prepared of [false,true]){
   const w={...d,...(prepared?{preparedBurst:witness()}:{})},pulse=b.pulse(s,{...args,witness:w});
   A.equal(pulse.source.qiCost,price);A.equal(pulse.source.originalMagnitude,mag);
   A.equal(pulse.source.prepared?.packetQi,prepared?price:undefined);
   const row={source:{intent,witness:{details:w},result:{enemyAction:'hold',seaBurstPulse:pulse,
    position:{elapsed:q('elapsed',4000000)},learnedTechnique:{techniqueId:id,actualResource:'qi',resourceSpent:price,originalAuthoredDamage:8,
    originalOffensiveMagnitude:mag,hit:false},playerCost:1,playerAction:{originalAttack:{hit:false}}}}};
   A.equal(b.verifyArchived(s,row,price,20),true);
   A.throws(()=>b.pulse(s,{...args,witness:{...w,actualContactCarrierRegion:'right-arm'}}),/original carrier source/);
  }
 }
});

test('retained packet is actually debited once, held, released or dissipated through the original action owner',()=>{
 const id='dantian_sea_contact_burst',root={seaFormationSeal:'sea',carrierLessonHash:'carrier'},sourceHash=hash(root),
  profile={techniqueId:id,qiCost:12,magnitude:3,sourceHash,burstRoot:root,learnedAtMinute:10,originalQiFlow:10},
  learned={ID:id,combatProfile:s=>{if(s.player.qi<12)throw Error('actual original reserve required');return profile;},learned:()=>({gateSourceHash:sourceHash,learnedAtMinute:10})},
  original={earnedSea:{sourceSeal:'sea',completedMinute:5,profile:{flow:10}}},
  carrier={techniqueId:'qi_strike',qiCost:3,damage:8,offM:0,nonlethal:true,modifier:2,source:obs},
  B=owner('../rules/meridian-sea-burst',{'./meridian-sustained-reinforcement':{burst:learned,physiqueBurst:{ID:'physique_contact_burst'},constitutionBurst:{ID:'constitution_contact_burst'}},
  './typed-quantity':Q,'node:crypto':Crypto,'./meridian-qi-strike':{attackProfile:()=>carrier},'./meridian-early-capability':{permanent:()=>original},'./meridian-prepared-burst':P}),
  R=owner('../rules/meridian-retained-burst',{'./typed-quantity':Q,'node:crypto':Crypto,'./meridian-prepared-burst':P,'./meridian-sea-burst':B,'./meridian-early-capability':{permanent:()=>original}});
 for(const outcome of ['release','cancel','interrupt','exhaust']){
  const fighter=()=>({status:'ok',stamina:outcome==='exhaust'?1:6,wounds:[0,0,0],defense:12,attackModifier:100,dyingRounds:null,moraleChecked:false}),
   p=fighter(),b=fighter(),s={mechanicsVersion:2,world:{minutes:20},battle:{mode:'tactical-v2',enemyId:'beast:demo'},rngState:123,log:[],
   player:{qi:12,mana:9,conditions:[]},table:{combatants:{player:p,'beast:demo':b}}},calls=[],
   d={verifiedTechniqueId:id,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,noProjectionOrSecondTechnique:true,
   currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,currentSeaPressureAndReleaseObservation:obs,
   seaFormationSeal:'sea',carrierLessonHash:'carrier',elapsed:q('elapsed',0),separation:q('distance',1200),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500)},
   combat={attack(x,args){calls.push(args);C.die(x);return {roll:18,hit:true,wound:{result:'controlled original contact',status:'ok'}};},
    harm(x,c,steps){if(steps>0){c.stamina=Math.max(0,c.stamina-1);return {result:'Strain',status:c.status};}return {result:'no effect',status:c.status};},
    penalty:()=>0,observedCombatant:()=>({condition:'observed'})},
   Super=owner('../rules/tactical-supernatural',{'./typed-quantity':Q,'./core':C,'./combat':combat,'./unified':{sync:()=>{}},'./meridian-sea-burst':B,
    './meridian-retained-burst':R,'./tactical-native-visibility':{preflight:()=>({chosen:false})},'./situational-difficulty':{forActor:()=>undefined,derive:dc=>({dc})},'./tactical-cover':{bonus:()=>0,interceptContact:()=>null}});
  let time=q('elapsed',0),prior=null,remaining=12,index=0;
  function act(mode,decision='hold'){
   const details={...d,elapsed:time,chargeOperation:{mode,actualContainmentAndPressureObservation:obs,actualCurrentOperationObservation:obs,noExtraMagnitudeOrSecondTechnique:true}};
   const out=Super.resolve(s,{position:{elapsed:time},intent:'sea_burst',d:details,index:++index,extent:1000n,separation:1200n,gap:200n,
    physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p,b,
    ba:{reach:500n,steps:1,work:q('impact-work',15),transmitted:q('impact-work',10)},decision:{plan:decision,nonlethal:true}});
   const row={source:{intent:'sea_burst',witness:{details},result:out}};
   prior=R.verifyStep(s,prior,row,remaining,20);remaining=s.player.qi;time=out.position.elapsed;
   A.equal(JSON.stringify(R.snapshot(p)),JSON.stringify(prior));return {out,row};
  }
  const first=act('prepare',outcome==='interrupt'?'attack':'hold');
  A.equal(s.player.qi,0);A.equal(first.out.learnedTechnique.resourceSpent,12);A.equal(calls.length,0);A.equal(s.player.mana,9);
  if(outcome==='interrupt'||outcome==='exhaust'){A.equal(prior,null);A.equal(first.out.retainedBurst.dissipated,12);A.equal(first.out.retainedBurst.interrupted,outcome==='interrupt');continue;}
  A.equal(prior.packetQi,12);A.equal(prior.keptUntil.value,'4000000');
  const held=act('hold');A.equal(held.out.learnedTechnique.resourceSpent,0);A.equal(calls.length,0);A.equal(prior.keptUntil.value,'8000000');
  const bad=structuredClone(held.row);bad.source.result.retainedBurst.next.packetQi=24;
  A.throws(()=>R.verifyStep(s,held.out.retainedBurst.prior,bad,0,20),/transition/);
  const last=act(outcome);A.equal(prior,null);A.equal(s.player.qi,0);A.equal(last.out.learnedTechnique.resourceSpent,0);
  A.equal(calls.length,outcome==='release'?1:0);A.equal(last.out.retainedBurst.released,outcome==='release'?12:0);
  A.equal(last.out.retainedBurst.dissipated,outcome==='cancel'?12:0);
  A.equal(time.value,'12000000');A.equal(p.stamina,3);
  A.throws(()=>R.preflight(s,p,{...d,chargeOperation:{mode:'release',actualContainmentAndPressureObservation:obs,actualCurrentOperationObservation:obs,noExtraMagnitudeOrSecondTechnique:true}},'sea_burst',time),/consecutive/);
 }
});
