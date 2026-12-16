'use strict';
const test=require('node:test'),A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),Crypto=require('node:crypto'),
 Q=require('../rules/typed-quantity'),P=require('../rules/physical-capability'),Impact=require('../rules/tactical-impact'),Delivery=require('../rules/meridian-physique-delivery');
const q=(k,n)=>Q.make(k,String(n)),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 obs='Actual supported local loaded muscle and pressure with a controllable return.';
const fixture=(id='physique_sustained_reinforcement',region='left-arm')=>{
 const root={origin:Delivery.ORIGIN,techniqueId:id,interfaceSeal:'integrated',tissueKey:'muscle:'+region,region,
  ...(id==='domain_sustained_reinforcement'?{advanced:{domainFormationSeal:'domain',priorLessonSeal:'prior'}}:{})},
  webRoot={tissueDelivery:root},sourceHash=hash(webRoot),price=id==='domain_sustained_reinforcement'?22:15;
 const proof={root:webRoot,sourceHash,learnedAtMinute:10},
  form={combatProfile:s=>({techniqueId:id,qiCost:price,sourceHash,learnedAtMinute:10,webRoot,originalQiFlow:s.player.flow}),
   verifyAt:(s,m,opts)=>{if(m<10)throw Error('lesson not yet earned');return {...proof,...(opts?.deliveryFlow?{originalQiFlow:s.player.flow}:{})}}};
 const module={exports:{}},source=fs.readFileSync(path.resolve(__dirname,'../rules/tactical-local-qi-amplification.js'),'utf8');
 const deps={'./typed-quantity':Q,'./physical-capability':P,'./meridian-physique-delivery':Delivery,'node:crypto':Crypto,
  './meridian-sustained-reinforcement':{forTechnique:x=>{A.equal(x,id);return form}},
  './tactical-intrinsic-motion':require('../rules/tactical-intrinsic-motion'),
  './meridian-local-delivery-budget':require('../rules/meridian-local-delivery-budget')};
 vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},module,module.exports,structuredClone);
 const physical={actorId:'test-person',condition:{age:20,status:'ok'},contributions:{meridian:{earned:true}},
  modelledBaseline:{force:q('force',100),impactTolerance:q('impact-work',1000),speed:q('speed',8000),acceleration:q('acceleration',4000)},supportedIntrinsicRelative:{force:12000,impactTolerance:20000,speed:6250,acceleration:10000},
  modelledIntrinsic:{force:q('force',1200),impactTolerance:q('impact-work',20000),speed:q('speed',50000),acceleration:q('acceleration',40000)},modelledNotMeasured:true,unresolvedCompatibility:[]};
 const delivery={tissueDeliveryRootHash:hash(root),tissueInterfaceSeal:root.interfaceSeal,actualDeliveredTissueKey:root.tissueKey,
  actualLocalDeliveryAndReturnFlowObservation:obs,actualLocalPressureAndToleranceObservation:obs,noAutomaticWholeBodyProtectionOrNewTrait:true,
  ...(root.advanced?{advancedFormationSeal:'domain',priorIntegratedLessonSeal:'prior',actualAdvancedDeliveryAndLimitingObservation:obs,noExternalFieldOrAutomaticTransformation:true}:{})};
 const w={techniqueId:id,region,delivery,actualLocalApplicationObservation:obs,noSecondTechniqueOrPersistentBonus:true,channel:'force'};
 const d={elapsed:q('elapsed',0),localQiAmplification:w,playerAction:{force:q('force',1800),loadedStroke:q('distance',10),transferPermille:1000}};
 const p={status:'ok',wounds:[0,0,0],stamina:8},s={mechanicsVersion:2,world:{minutes:100},player:{qi:60,flow:id==='domain_sustained_reinforcement'?25:20,conditions:[]}};
 const amp=module.exports,prepare=(intent='strike')=>amp.prepare(s,physical,d,intent,p,d.elapsed);
 const row=(x,intent='strike')=>({source:{intent,witness:{details:d},result:{localQiAmplification:x,learnedTechnique:{techniqueId:id,actualResource:'qi',resourceSpent:price},
  playerCost:1,position:{elapsed:q('elapsed',4000000)},playerAction:{check:{success:true}},supportedWork:{player:q('impact-work',18000)},transmitted:{beast:q('impact-work',18000)}}}});
 return {amp,s,p,d,w,physical,prepare,row,price,root};
};
test('one existing paid local force application, no passive bonus or wound conversion',()=>{
 const f=fixture(),x=f.prepare();
 A.equal(x.unamplified.value,'1200');A.equal(x.amplified.value,'2160');A.equal(x.qiSpent,15);
 A.equal(f.s.player.qi,60);f.amp.spend(f.s,x);A.equal(f.s.player.qi,45);A.equal(f.physical.modelledIntrinsic.force.value,'1200');
 A.throws(()=>f.amp.spend(f.s,x),/already changed/);
 const row=f.row(x);A.equal(f.amp.verifyArchived(f.s,row,60,100,'test-person'),true);
 A.equal(f.amp.verifyArchived(f.s,row,61,100,'test-person'),false);
 row.source.result.transmitted.beast=q('impact-work',18001);A.equal(f.amp.verifyArchived(f.s,row,60,100,'test-person'),false);
});
test('original advanced Domain cost, exact matched tissue, finite flow and reserve',()=>{
 const f=fixture('domain_sustained_reinforcement');A.equal(f.prepare().qiSpent,22);
 f.s.player.qi=21;A.throws(()=>f.prepare(),/finite reserve/);f.s.player.qi=60;
 f.s.player.flow=13;A.throws(()=>f.prepare(),/supported flow/);f.s.player.flow=25;
 f.w.region='right-arm';A.throws(()=>f.prepare(),/local application/);f.w.region='left-arm';
 f.p.ward={steps:1};A.throws(()=>f.prepare(),/finite reserve/);delete f.p.ward;
 f.p.wounds[0]=1;A.throws(()=>f.prepare(),/finite reserve/);f.p.wounds[0]=0;
 f.d.playerAction.force=q('force',2001);A.throws(()=>f.prepare(),/contact adapter/);
});
test('matched active resistance uses the original local tissue law without stacking guard steps',()=>{
 const f=fixture(),t={lightWoundReference:q('impact-work',100),intrinsicLocalTolerance:true,contactRegion:'The actual left-arm supported muscle',localCalibration:obs};
 f.w.channel='impactTolerance';f.w.contactRegion=t.contactRegion;f.d.beastAction={targetTissue:t};
 const x=f.prepare('guard'),local=require('../rules/tactical-intrinsic-contact').tolerance(f.physical,t),active=f.amp.tolerance(local.tissue,x);
 A.equal(active.lightWoundReference.value,'3000');A.equal(Impact.tissue(local.tissue,2500n),2);A.equal(Impact.tissue(active,2500n),1);
 const row=f.row(x,'guard');row.source.result.supportedWork.playerIntrinsicTolerance=local.source;row.source.result.supportedWork.amplifiedLocalThreshold=active.lightWoundReference;
 A.equal(f.amp.verifyArchived(f.s,row,60,100,'test-person'),true);
 row.source.result.supportedWork.amplifiedLocalThreshold=q('impact-work',3001);A.equal(f.amp.verifyArchived(f.s,row,60,100,'test-person'),false);
 f.w.contactRegion='Different actual contact region on trunk';A.throws(()=>f.prepare('guard'),/matched incoming/);
});

// Controlled original tactical execute with actual Core, Combat, typed
// quantities, local tissue and amplification. External scene/actor
// source owners are controlled; this is not whole dispatcher acceptance.
test('paid application resolves the original strike or guard in one action with canonical harm',()=>{
 const Core=require('../rules/core'),Combat=require('../rules/combat'),Engine=require('../engine');
 const text='The observed local supported body alignment and actual clear contact interface.';
 function seed(w){let n=1;while(Core.die({rngState:n})!==w)n++;return n}
 function run(intent){
  const f=fixture('physique_sustained_reinforcement',intent==='withdraw'?'left-leg':'left-arm'),s=f.s,d=f.d,p=Combat.makeCombatant({name:'P',toughness:10,defense:12,stamina:8}),
   b=Combat.makeCombatant({name:'B',toughness:10,defense:12,stamina:8,sapience:3});b.attackModifier=20;
  s.world.location='forest';s.rngState=seed(14);s.log=[];
  s.player={...s.player,age:20,stamina:8,mana:8,attributes:{str:20},skills:{combat:{rank:5}}};
  s.table={combatants:{player:p,beast:b}};s.battle={mode:'tactical-v2',enemyId:'beast',
   tacticalOpening:{seal:'opening',source:{actorId:'test-person',beastId:'beast',location:'forest'}}};
  f.physical.modelledBaseline.speed=q('speed',8000);f.physical.modelledBaseline.acceleration=q('acceleration',4000);
  const source=fs.readFileSync(path.resolve(__dirname,'../rules/tactical-actions.js'),'utf8'),
   module={exports:{}},deps={
    'node:crypto':Crypto,'../engine':Engine,'./core':Core,'./typed-quantity':Q,'./combat':Combat,
    './combat-agency':{choose:()=>({plan:intent==='guard'?'attack':'hold',nonlethal:true})},
    './unified':{sync:s=>s.player.stamina=s.table.combatants.player.stamina},
    './tactical-impact':Impact,'./physical-capability':{...P,readPlayer:()=>f.physical},
    './tactical-local-qi-amplification':f.amp,
    './tactical-meridian-reinforcement':{isTissue:()=>false},
    './situational-difficulty':{forActor:()=>undefined,derive:dc=>({dc})},
    './tactical-cover':{bonus:()=>0,interceptContact:()=>null},
    './tactical-partner-interposition':{contact:()=>null},
    './tactical-mortal-time':require('../rules/tactical-mortal-time'),
    './tactical-standard':require('../rules/tactical-standard'),
    './tactical-physical-force':require('../rules/tactical-physical-force'),
    './tactical-intrinsic-contact':require('../rules/tactical-intrinsic-contact'),
    './tactical-intrinsic-motion':require('../rules/tactical-intrinsic-motion')
   };
  vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\nmodule.exports={...module.exports,execute};\n})')(
   k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},module,module.exports,structuredClone);
  const Action=module.exports,pos={steps:0,ended:false,separation:q('distance',1200),elapsed:q('elapsed',0),extent:q('distance',1000)};
  Object.assign(d,{origin:Action.WITNESS,actorId:'test-person',beastId:'beast',location:'forest',openingSeal:'opening',
   index:1,separation:pos.separation,conditionSeal:Action.witnessCondition(s),currentBodyAndLaneObservation:text,
   exitBoundaryObservation:text,restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
   noUnverifiedActivePowerOrArmour:true,playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500),
   disengagementSeparation:q('distance',40000)});
  const profile={loadedStroke:q('distance',10),reachBeyondSurface:q('distance',500),transferPermille:1000,
   individualActionCalibration:text,contactSurfaceObservation:text,supportedNoBodyDisplacement:true};
  d.playerAction={...d.playerAction,...profile,targetTissue:{lightWoundReference:q('impact-work',18000),localCalibration:text,contactRegion:text}};
  d.beastAction={...profile,force:q('force',100),noWeaponOrActivePower:true,
   targetTissue:{lightWoundReference:q('impact-work',intent==='guard'?40:1000),localCalibration:text,contactRegion:text}};
  if(intent==='guard'){
   d.playerAction.force=q('force',100);d.playerAction.noWeaponOrActivePower=true;
   d.beastAction.targetTissue.intrinsicLocalTolerance=true;f.w.channel='impactTolerance';f.w.contactRegion=text;
  }
  if(intent==='withdraw'){
   delete d.playerAction;f.w.channel='movement';f.w.locomotorSupportObservation=text;
   d.localMovement={distance:q('distance',12000),elapsed:q('elapsed',1000000),clearPathObservation:text,footingAndBrakingObservation:text,unassistedRestToRest:true};
  }
  const event={type:'story',text,day:Engine.day(s),time:Engine.clock(s),details:d},expected={rngState:s.rngState};
  if(intent!=='withdraw')Core.die(expected);
  const result=Action.execute(s,pos,intent,event,1);
  A.equal(s.player.qi,45);A.equal(s.player.mana,8);A.equal(s.rngState,expected.rngState);
  A.equal(result.position.elapsed.value,intent==='withdraw'?'1000000':'4000000');A.equal(result.playerCost,1);
  A.equal(f.amp.verifyArchived(s,{source:{intent,witness:event,result}},60,100,'test-person'),true);
  return {s,result};
 }
 const strike=run('strike');A.equal(strike.result.outcomes.beast.result,'Light wound');
 A.equal(strike.result.supportedWork.player.value,'18000');A.equal(strike.result.transmitted.beast.value,'18000');A.equal(strike.s.player.stamina,7);
 const guard=run('guard');A.equal(guard.result.outcomes.player.result,'Strain');
 A.equal(guard.result.supportedWork.amplifiedLocalThreshold.value,'1200');A.equal(guard.s.player.stamina,6);
 const motion=run('withdraw');A.equal(motion.result.position.separation.value,'13200');A.equal(motion.s.player.stamina,7);
 A.equal(motion.result.intrinsicMovement.required.acceleration.value,'48000');A.equal(motion.result.outcomes.player.result,'no effect');
});

test('leg circulation supplies independently bounded motion, no extra attack or active benefit after expiry',()=>{
 const M=require('../rules/tactical-intrinsic-motion'),f=fixture('domain_sustained_reinforcement','left-leg');
 delete f.d.playerAction;f.w.channel='movement';f.w.locomotorSupportObservation=obs;
 f.d.localMovement={distance:q('distance',12000),elapsed:q('elapsed',1000000),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true};
 f.d.separation=q('distance',20000);f.d.playerForwardExtent=q('distance',500);f.d.beastForwardExtent=q('distance',500);
 const x=f.prepare('withdraw');
 A.equal(x.qiSpent,22);A.equal(x.amplified.speed.value,'60000');A.equal(x.amplified.acceleration.value,'60000');
 A.throws(()=>M.resolve(f.physical,f.d,'withdraw','hold',20000n,1000n),/intrinsic model/);
 const z=M.resolve(f.physical,f.d,'withdraw','hold',20000n,1000n,x);
 A.equal(z.end,32000n);A.equal(z.required.acceleration.value,'48000');A.equal(z.source.origin,M.ACTIVE_ORIGIN);
 A.throws(()=>M.resolve(f.physical,f.d,'withdraw','approach',20000n,1000n,x),/different-duration/);
 f.d.localMovement.distance=q('distance',16000);
 A.throws(()=>M.resolve(f.physical,f.d,'withdraw','hold',20000n,1000n,x),/amplified model/);
 f.d.localMovement.distance=q('distance',12000);f.s.player.qi=21;A.throws(()=>f.prepare('withdraw'),/finite reserve/);
 f.s.player.qi=60;f.w.region='right-leg';A.throws(()=>f.prepare('withdraw'),/local application/);
});

test('delivery interval is independent of reserve and original flow is source-specific, exact and historical',()=>{
 const B=require('../rules/meridian-local-delivery-budget'),f=fixture('physique_sustained_reinforcement','left-leg');
 delete f.d.playerAction;f.w.channel='movement';f.w.locomotorSupportObservation=obs;
 f.d.localMovement={distance:q('distance',1000),elapsed:q('elapsed',800000),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true};
 f.s.player.qi=1000;
 A.throws(()=>f.prepare('withdraw'),/calibrated delivery/);A.equal(f.s.player.qi,1000);
 f.s.player.flow=25;const x=f.prepare('withdraw');
 A.equal(x.deliveryBudget.minimumWindow.value,'800000');A.equal(x.deliveryBudget.packetUnits,15);
 A.equal(x.qiSpent,15);A.equal(x.deliveryBudget.availablePacketUnitsFloor,'15');
 A.throws(()=>B.budget(f.w.techniqueId,25,q('elapsed',799999)),/calibrated delivery/);
 A.equal(B.budget('domain_sustained_reinforcement',30,q('elapsed',833334)).minimumWindow.value,'833334');
 A.throws(()=>B.budget('domain_sustained_reinforcement',30,q('elapsed',833333)),/calibrated delivery/);
 const strike=fixture(),z=strike.prepare(),row=strike.row(z);
 A.equal(z.deliveryBudget.deliveryWindow.value,'1000000');A.equal(strike.amp.verifyArchived(strike.s,row,60,100,'test-person'),true);
 row.source.result.localQiAmplification.deliveryBudget.rateNumerator='999';
 A.equal(strike.amp.verifyArchived(strike.s,row,60,100,'test-person'),false);
 const old=strike.row(strike.prepare());old.source.result.localQiAmplification.origin=strike.amp.ORIGIN;delete old.source.result.localQiAmplification.deliveryBudget;
 A.equal(strike.amp.verifyArchived(strike.s,old,60,100,'test-person'),true);
});

test('actual noncombat owner moves a supported load beyond combat calibration and conserves state on rejection',()=>{
 const f=fixture(),E=require('../engine'),C=require('../rules/combat'),Base=require('../rules/individual-physical-baseline'),
  s=f.s,p=s.player,c=C.makeCombatant({name:'P',toughness:10,defense:12,stamina:8});
 s.world.location='crossing';s.rngState=123456;
 p.stamina=c.stamina;p.maxStamina=c.maxStamina;p.rift={};p.livedYears={age:20,nextBirthdayInDays:300};
 p.capabilityProfile={grouped:{source:{actorId:'test-person'}},physicalBaseline:{seal:'controlled-baseline',matureReference:Base.reference({str:10,dex:10,con:10,int:10,wis:10,cha:10})}};
 const b=Base.atAge(p.capabilityProfile.physicalBaseline.matureReference,20);
 f.physical.modelledBaseline={...b};f.physical.supportedIntrinsicRelative={...f.physical.supportedIntrinsicRelative,force:12000,endurance:1000};
 f.physical.modelledIntrinsic={...f.physical.modelledIntrinsic,force:P.scale('force',b.force,12000),speed:P.scale('speed',b.speed,6250),acceleration:P.scale('acceleration',b.acceleration,10000),impactTolerance:P.scale('impactTolerance',b.impactTolerance,20000),endurance:b.endurance};
 s.table={combatants:{player:c}};s.log=[];
 const text='The actual local support, permission, controlled operation and complete witnessed episode are established.';
 const deps={'node:crypto':Crypto,'./typed-quantity':Q,'./physical-capability':{...P,readPlayer:()=>f.physical},
  './tactical-intrinsic-motion':require('../rules/tactical-intrinsic-motion'),'./tactical-local-qi-amplification':f.amp,
  '../engine':E,'./player-bounded-physical-task':require('../rules/player-bounded-physical-task'),
  './individual-physical-baseline':Base,'./world':require('../rules/world'),'./unified':{sync:()=>{}},
  './local-vertical-physics':require('../rules/local-vertical-physics'),'./combat':C,
  './shared-world-clock':require('../rules/shared-world-clock'),
  './meridian-sustained-local-work':require('../rules/meridian-sustained-local-work'),
  './local-sustained-travel':require('../rules/local-sustained-travel')};
 const module={exports:{}},source=fs.readFileSync(path.resolve(__dirname,'../rules/player-local-physical-application.js'),'utf8');
 vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},module,module.exports,structuredClone);
 const L=module.exports;
 const add=(id,force,from,to,paid=false)=>{
  const t={objectId:'stone_block',objectName:'Stone block',force:q('force',force),distance:q('distance',500),elapsed:q('elapsed',1000000),
   loadAndContactObservation:text,destinationAndSupportObservation:text,actualPermissionAndNoOtherBodyAffected:true,singleControlledLoadedStroke:true,
   noFractureProjectileOrUnresolvedHazard:true,actualConstantAlignedResistance:true};
  const details={origin:L.ORIGIN,actorId:'test-person',location:'crossing',applicationId:id,localSceneId:'yard_01',kind:'force',from,to,
   episodeMinutes:1,elapsed:q('elapsed',0),actualEpisodeAndTimeObservation:text,actualBodyAndSupportObservation:text,actualSafeCompletionObservation:text,
   unopposedCertainSupportedOperation:true,noNewSkillPowerRewardOrSecondEffect:true,localExertion:t,
   ...(paid?{localQiAmplification:structuredClone(f.w),playerAction:{force:t.force}}:{})};
  s.log.push({type:'story',text,day:E.day(s),time:E.clock(s),details});return s.log.length-1;
 };
 const ordinary=add('stroke_01',4000,'north support','middle support'),rng=s.rngState;
 const first=L.apply(s,{witnessIndex:ordinary});
 A.equal(first.usefulMechanicalWork.value,'2000000');A.equal(first.qiSpent,0);A.equal(first.check,null);
 A.equal(s.world.minutes,101);A.equal(s.player.stamina,7);A.equal(s.player.qi,60);A.equal(s.rngState,rng);
 const paid=add('stroke_02',6000,'middle support','south support',true),before=JSON.stringify(s);
 const second=L.apply(s,{witnessIndex:paid});A.equal(second.usefulMechanicalWork.value,'3000000');A.equal(second.qiSpent,15);
 A.equal(s.world.minutes,102);A.equal(s.player.qi,45);A.equal(s.player.stamina,6);A.equal(s.rngState,rng);
 A.equal(L.read(s).objects['crossing|yard_01|stone_block'].to,'south support');
 const duplicate=add('stroke_02',4000,'south support','east support');let snapshot=JSON.stringify(s);
 A.throws(()=>L.apply(s,{witnessIndex:duplicate}),/Already committed/);A.equal(JSON.stringify(s),snapshot);
 const wrong=add('stroke_03',4000,'north support','east support');snapshot=JSON.stringify(s);
 A.throws(()=>L.apply(s,{witnessIndex:wrong}),/changed original object position/);A.equal(JSON.stringify(s),snapshot);
 const excess=add('stroke_04',999999,'south support','east support');snapshot=JSON.stringify(s);
 A.throws(()=>L.apply(s,{witnessIndex:excess}),/reference insufficient/);A.equal(JSON.stringify(s),snapshot);
 const move=structuredClone(s.log[0]);Object.assign(move,{day:E.day(s),time:E.clock(s)});
 Object.assign(move.details,{applicationId:'move_01',kind:'movement',from:'gate',to:'workbench',localMovement:{distance:q('distance',10000),elapsed:q('elapsed',2000000),clearPathObservation:text,footingAndBrakingObservation:text,unassistedRestToRest:true}});
 delete move.details.localExertion;s.log.push(move);
 const walked=L.apply(s,{witnessIndex:s.log.length-1});A.equal(walked.distance.value,'10000');A.equal(walked.operationElapsed.value,'2000000');A.equal(s.world.minutes,103);A.equal(s.player.stamina,5);
 A.equal(L.read(s).locations['crossing|yard_01'].historicalOnly,true);
 const V=require('../rules/local-vertical-physics'),jump=structuredClone(move);
 Object.assign(jump,{day:E.day(s),time:E.clock(s)});delete jump.details.localMovement;
 Object.assign(jump.details,{kind:'jump',applicationId:'jump_01',from:'workbench',to:'platform',localBallistic:{
  horizontalDistance:q('distance',12000),departureHeight:q('distance',0),arrivalHeight:q('distance',0),flightElapsed:q('elapsed',2000000),
  launchElapsed:q('elapsed',1000000),landingElapsed:q('elapsed',1000000),effectiveMass:q('mass',70000),
  actualMassAndLaunchSupportObservation:text,actualClearAirbornePathObservation:text,actualLandingAndBrakingSupportObservation:text,
  actualMortalGravityAndNegligibleDragObservation:text,noAerialThrustOrExternalImpulse:true,localAbsorptionPermille:500,actualEnergyPartitionObservation:text,
  landingTissue:{intrinsicLocalTolerance:true,lightWoundReference:q('impact-work',1000000),localCalibration:text,contactRegion:text}}});
 s.log.push(jump);const z=L.apply(s,{witnessIndex:s.log.length-1});
 A.equal(z.landingSpeed.value,'11491');A.equal(z.landingKineticWork.value,'4621400');A.equal(z.localAbsorbedWork.value,'2310700');
 A.equal(z.landingEffect,'Strain');A.equal(z.staminaSpent,2);A.equal(s.player.stamina,3);A.equal(s.world.minutes,104);A.equal(s.rngState,rng);
 const load=add('lift_01',4000,'south support','raised support'),details=s.log[load].details,
  v={mass:q('mass',300000),rise:q('distance',500),elapsed:q('elapsed',1000000),actualMassAndVerticalLoadSupportObservation:text,
  actualMortalGravityAndNegligibleDragObservation:text,restToRestVerticalLoad:true},vl=V.lift(v);
 details.kind='lift';details.localExertion={...details.localExertion,force:vl.force,distance:vl.distance,elapsed:vl.elapsed,verticalLoad:v};
 const lifted=L.apply(s,{witnessIndex:load});A.equal(lifted.verticalLoad.force.value,'3540');A.equal(lifted.usefulMechanicalWork.value,'1470000');
 A.equal(s.world.minutes,105);A.equal(s.player.stamina,2);
 const fall=structuredClone(jump);Object.assign(fall,{day:E.day(s),time:E.clock(s)});
 Object.assign(fall.details,{kind:'fall',applicationId:'fall_01',from:'raised platform',to:'lower floor'});
 Object.assign(fall.details.localBallistic,{horizontalDistance:q('distance',0),departureHeight:q('distance',4900),arrivalHeight:q('distance',0),
  flightElapsed:q('elapsed',1000000),launchElapsed:q('elapsed',0),localAbsorptionPermille:1000});
 s.log.push(fall);const dropped=L.apply(s,{witnessIndex:s.log.length-1});
 A.equal(dropped.landingEffect,'Strain');A.equal(dropped.landingKineticWork.value,'3361400');A.equal(s.player.stamina,0);
 A.equal(s.world.minutes,106);A.equal(s.rngState,rng);A.equal(s.player.qi,45);
 const exact=structuredClone(move);Object.assign(exact,{day:E.day(s),time:E.clock(s)});Object.assign(exact.details,{applicationId:'move_exact',episodeElapsed:q('elapsed',2000000),worldSubMinute:q('elapsed',0)});delete exact.details.episodeMinutes;
 // Separate controlled body restored for clock-only continuation.
 s.player.stamina=3;s.table.combatants.player.stamina=3;s.log.push(exact);
 const timed=L.apply(s,{witnessIndex:s.log.length-1});A.equal(timed.elapsedMinutes,0);A.equal(timed.remainingSubMinute.value,'2000000');A.equal(s.world.minutes,106);
 const exact2=structuredClone(exact);exact2.details.applicationId='move_exact2';exact2.details.worldSubMinute=q('elapsed',2000000);s.log.push(exact2);
 const again=L.apply(s,{witnessIndex:s.log.length-1});A.equal(again.remainingSubMinute.value,'4000000');A.equal(s.world.minutes,106);
 A.equal(require('../rules/shared-world-clock').read(s).nextOrdinal,3);
 const stale=structuredClone(exact);stale.details.applicationId='move_stale';s.log.push(stale);let unchanged=JSON.stringify(s);
 A.throws(()=>L.apply(s,{witnessIndex:s.log.length-1}),/Current exact world moment/);A.equal(JSON.stringify(s),unchanged);
 const cross=structuredClone(exact);Object.assign(cross.details,{applicationId:'move_cross',episodeElapsed:q('elapsed',57000000),worldSubMinute:q('elapsed',4000000)});s.log.push(cross);
 const crossed=L.apply(s,{witnessIndex:s.log.length-1});A.equal(crossed.elapsedMinutes,1);A.equal(crossed.remainingSubMinute.value,'1000000');A.equal(s.world.minutes,107);
 const altered=structuredClone(s),last=altered.table.localPhysicalApplications.find(x=>x.source.witness.details.applicationId==='fall_01');
 last.source.landing.outcome.result='no effect';last.seal=hash(last.source);
 A.throws(()=>L.read(altered),/Inconsistent original local/);

 const tampered=structuredClone(s),row=tampered.table.localPhysicalApplications[0];row.source.result.usefulMechanicalWork=q('impact-work',2000001);row.seal=hash(row.source);
 A.throws(()=>L.read(tampered),/Inconsistent original local/);
 // Controlled restoration represents a separate fixture, not in-game free recovery.
 s.player.stamina=8;s.table.combatants.player.stamina=8;s.player.qi=60;
 const idx=add('sustain_01',6000,'raised support','far support',true),sd=s.log[idx].details;
 delete sd.episodeMinutes;sd.episodeElapsed=q('elapsed',13000000);sd.worldSubMinute=q('elapsed',1000000);
 sd.localExertion.elapsed=q('elapsed',12000000);sd.localExertion.distance=q('distance',2000);
 sd.localSustained={activationElapsed:q('elapsed',1000000),actualContinuousLoadAndTissueSupportObservation:text,
  actualContinuousFlowAndHeatSupportObservation:text,actualControlledCessationObservation:text,noPersistentEffectOrSecondTechnique:true};
 const sustained=L.apply(s,{witnessIndex:idx});A.equal(sustained.sustained.initialQi,15);A.equal(sustained.sustained.upkeepQi,30);
 A.equal(sustained.qiSpent,45);A.equal(s.player.qi,15);A.equal(sustained.staminaSpent,1);
 A.equal(sustained.usefulMechanicalWork.value,'12000000');A.equal(sustained.remainingSubMinute.value,'14000000');
 A.equal(sustained.sustained.ended,true);A.equal(L.read(s).objects['crossing|yard_01|stone_block'].to,'far support');
 const next=structuredClone(s.log[idx]);Object.assign(next.details,{applicationId:'sustain_02',from:'far support',to:'end support',worldSubMinute:q('elapsed',14000000)});
 s.log.push(next);let unchanged2=JSON.stringify(s);A.throws(()=>L.apply(s,{witnessIndex:s.log.length-1}),/sustained reserve/);A.equal(JSON.stringify(s),unchanged2);
 const alteredUpkeep=structuredClone(s),last2=alteredUpkeep.table.localPhysicalApplications.at(-1);
 last2.source.sustained.upkeepQi=0;last2.seal=hash(last2.source);A.throws(()=>L.read(alteredUpkeep),/Inconsistent original local/);
 // Carry the same load from its actual previous recorded position.
 const carry=structuredClone(move);Object.assign(carry,{day:E.day(s),time:E.clock(s)});
 Object.assign(carry.details,{applicationId:'carry_01',from:'far support',to:'shed',episodeElapsed:q('elapsed',120000000),worldSubMinute:q('elapsed',14000000)});
 delete carry.details.episodeMinutes;
 Object.assign(carry.details.localMovement,{distance:q('distance',118000),elapsed:q('elapsed',120000000)});
 carry.details.localJourney={activationElapsed:q('elapsed',0),rampElapsed:q('elapsed',2000000),
  actualContinuousGaitAndSurfaceObservation:text,actualContinuousTissueAndHeatObservation:text,
  actualStartCruiseBrakeAndEndObservation:text,noExternalMotionOrPersistentEffect:true,
  carry:{objectId:'stone_block',objectName:'Stone block',mass:q('mass',300000),actualMassGripAndSupportedLoadObservation:text,
   actualMortalGravityAndLevelPathObservation:text,actualPermissionAndPlacementObservation:text,nonlivingLoadSupportedThroughout:true}};
 s.log.push(carry);const carried=L.apply(s,{witnessIndex:s.log.length-1});
 A.equal(carried.travel.required.speed.value,'1000');A.equal(carried.travel.required.acceleration.value,'500');
 A.equal(carried.travel.carry.supportedLoadForce.value,'3090');A.equal(carried.staminaSpent,2);A.equal(carried.qiSpent,0);
 A.equal(carried.elapsedMinutes,2);A.equal(carried.remainingSubMinute.value,'14000000');
 A.equal(L.read(s).objects['crossing|yard_01|stone_block'].to,'shed');
 A.equal(L.read(s).locations['crossing|yard_01'].to,'shed');
 const wrongLoad=structuredClone(carry);Object.assign(wrongLoad,{day:E.day(s),time:E.clock(s)});
 Object.assign(wrongLoad.details,{applicationId:'carry_02',from:'shed',to:'barn'});wrongLoad.details.localJourney.carry.mass=q('mass',1000000);s.log.push(wrongLoad);
 const snapshot2=JSON.stringify(s);A.throws(()=>L.apply(s,{witnessIndex:s.log.length-1}),/known mass/);A.equal(JSON.stringify(s),snapshot2);
 A.equal(L.read(s).objects['crossing|yard_01|stone_block'].mass.value,'300000');
});

test('vertical geometry separates launch, falling and landing, and derives load from actual mass',()=>{
 const V=require('../rules/local-vertical-physics'),f=fixture('physique_sustained_reinforcement','left-leg'),text=obs,
  b={horizontalDistance:q('distance',12000),departureHeight:q('distance',0),arrivalHeight:q('distance',0),flightElapsed:q('elapsed',2000000),
   launchElapsed:q('elapsed',1000000),landingElapsed:q('elapsed',1000000),effectiveMass:q('mass',70000),
   actualMassAndLaunchSupportObservation:text,actualClearAirbornePathObservation:text,actualLandingAndBrakingSupportObservation:text,
   actualMortalGravityAndNegligibleDragObservation:text,noAerialThrustOrExternalImpulse:true,localAbsorptionPermille:500,actualEnergyPartitionObservation:text,
   landingTissue:{intrinsicLocalTolerance:true,lightWoundReference:q('impact-work',1000000),localCalibration:text,contactRegion:text}};
 const z=V.trajectory(b);A.equal(z.required.speed.value,'11491');A.equal(z.required.acceleration.value,'11491');
 A.equal(z.elapsed.value,'4000000');A.equal(z.landingKineticWork.value,'4621400');
 delete f.d.playerAction;f.d.localBallistic=b;f.w.channel='movement';f.w.locomotorSupportObservation=text;
 const active=f.prepare('local_jump');A.equal(active.deliveryBudget.deliveryWindow.value,'1000000');A.equal(active.qiSpent,15);
 A.equal(f.amp.verifyLocalSource(f.s,active,f.d,'local_jump','test-person',100,60),true);
 b.launchElapsed=q('elapsed',500000);A.throws(()=>f.prepare('local_jump'),/calibrated delivery/);
 const drop={...b,horizontalDistance:q('distance',0),departureHeight:q('distance',4900),arrivalHeight:q('distance',0),flightElapsed:q('elapsed',1000000),launchElapsed:q('elapsed',0)};
 const falling=V.trajectory(drop);A.equal(falling.required.speed.value,'0');A.equal(falling.landingSpeed.value,'9800');A.equal(falling.landingKineticWork.value,'3361400');
 A.throws(()=>V.trajectory({...drop,departureHeight:q('distance',5000)}),/free-fall trajectory/);
 const ref=P.intrinsicChannels(f.physical,['impactTolerance']);A.equal(V.landing(b,z,ref).landingSteps,1);
 A.throws(()=>V.landing({...b,landingTissue:{...b.landingTissue,lightWoundReference:q('impact-work',1)}},z,ref),/Higher contact injury/);
});

test('shared clock orders fractional local and tactical sources across minute boundaries',()=>{
 const Clock=require('../rules/shared-world-clock'),s={mechanicsVersion:2,world:{minutes:1439},table:{}};
 function commit(kind,elapsed,legacy=false){
  const z=Clock.plan(s,q('elapsed',elapsed)),source={started:s.world.minutes,finished:s.world.minutes+z.minutes,
   elapsed:z.elapsed,carryBefore:z.carryBefore,carryAfter:z.carryAfter,...(legacy?{}:{clockOrdinal:z.clockOrdinal}),
   ...(kind==='local'?{witness:{details:{episodeElapsed:z.elapsed,worldSubMinute:z.carryBefore}}}:{})};
  const k=kind==='local'?'localPhysicalApplications':'tacticalEncounterHistory';
  (s.table[k]||=[]).push({source,seal:hash(source)});s.table.tacticalClockCarry=z.carryAfter;s.world.minutes+=z.minutes;
  return z;
 }
 commit('tactical',38000000,true);A.equal(Clock.read(s).carry.value,'38000000');
 commit('local',20000000);A.equal(s.world.minutes,1439);A.equal(Clock.read(s).carry.value,'58000000');
 commit('tactical',4000000);A.equal(s.world.minutes,1440);A.equal(Clock.read(s).carry.value,'2000000');
 s.world.minutes+=15;commit('local',1000000);A.equal(Clock.read(s).carry.value,'3000000');
 const bad=structuredClone(s),row=bad.table.localPhysicalApplications[1];row.source.clockOrdinal=2;row.seal=hash(row.source);
 A.throws(()=>Clock.read(bad),/duplicate shared world clock ordinal/);
 const forged=structuredClone(s);forged.table.tacticalClockCarry=q('elapsed',0);A.throws(()=>Clock.read(forged),/remainder/);
});

test('continuous workload and upkeep are independently conserved, not a new skill or universal rate',()=>{
 const S=require('../rules/meridian-sustained-local-work'),d={kind:'force',episodeElapsed:q('elapsed',13000000),
  localExertion:{force:q('force',6000),elapsed:q('elapsed',12000000)},localQiAmplification:{},localSustained:{
  activationElapsed:q('elapsed',1000000),actualContinuousLoadAndTissueSupportObservation:obs,actualContinuousFlowAndHeatSupportObservation:obs,
  actualControlledCessationObservation:obs,noPersistentEffectOrSecondTechnique:true}},
  ref={model:{force:q('force',4800),endurance:q('elapsed',600000000)}},active={channel:'force',qiSpent:15};
 const z=S.plan(d,ref,active,8);A.equal(z.totalQi,45);A.equal(z.staminaSpent,1);
 d.localExertion.elapsed=q('elapsed',12000001);d.episodeElapsed=q('elapsed',13000001);
 A.equal(S.plan(d,ref,active,8).totalQi,46);
 delete d.localQiAmplification;d.localSustained.activationElapsed=q('elapsed',0);d.localExertion.elapsed=q('elapsed',300000000);
 d.episodeElapsed=q('elapsed',300000000);d.localExertion.force=q('force',4800);
 A.equal(S.plan(d,ref,null,8).staminaSpent,4);A.equal(S.plan(d,ref,null,8).totalQi,0);
 d.localExertion.elapsed=q('elapsed',600000001);d.episodeElapsed=q('elapsed',600000001);
 A.throws(()=>S.plan(d,ref,null,8),/workload/);
});

test('sustained gait separates acceleration, cruising, actual leg delivery and intrinsic carry support',()=>{
 const J=require('../rules/local-sustained-travel'),f=fixture('physique_sustained_reinforcement','left-leg');
 delete f.d.playerAction;Object.assign(f.d,{kind:'movement',episodeElapsed:q('elapsed',13000000),
  localMovement:{distance:q('distance',550000),elapsed:q('elapsed',12000000),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true},
  localJourney:{activationElapsed:q('elapsed',1000000),rampElapsed:q('elapsed',2000000),
   actualContinuousGaitAndSurfaceObservation:obs,actualContinuousTissueAndHeatObservation:obs,
   actualStartCruiseBrakeAndEndObservation:obs,noExternalMotionOrPersistentEffect:true}});
 f.w.channel='movement';f.w.locomotorSupportObservation=obs;
 const z=J.geometry(f.d);A.equal(z.required.speed.value,'55000');A.equal(z.required.acceleration.value,'27500');A.equal(z.cruiseElapsed.value,'8000000');
 f.physical.modelledBaseline.endurance=q('elapsed',600000000);f.physical.supportedIntrinsicRelative.endurance=1000;f.physical.modelledIntrinsic.endurance=q('elapsed',600000000);
 const ref=P.intrinsicChannels(f.physical,['speed','acceleration','force','endurance']),active=f.prepare('local_travel'),p=J.plan(f.d,ref,active,8);
 A.equal(active.deliveryBudget.deliveryWindow.value,'1000000');A.equal(active.amplified.speed.value,'60000');
 A.equal(p.totalQi,45);A.equal(p.staminaSpent,1);A.equal(f.amp.verifyLocalSource(f.s,active,f.d,'local_travel','test-person',100,60),true);
 A.throws(()=>f.prepare('advance'),/local application/);
 f.d.localJourney.carry={objectId:'heavy_load',objectName:'Load',mass:q('mass',100000),actualMassGripAndSupportedLoadObservation:obs,
  actualMortalGravityAndLevelPathObservation:obs,actualPermissionAndPlacementObservation:obs,nonlivingLoadSupportedThroughout:true};
 A.throws(()=>J.plan(f.d,ref,active,8),/intrinsic support/);
});

test('actual sustained reinforced movement commits the shared local clock, energy and historical receipt',()=>{
 const f=fixture('physique_sustained_reinforcement','left-leg'),E=require('../engine'),C=require('../rules/combat'),Base=require('../rules/individual-physical-baseline'),
 s=f.s,p=s.player,c=C.makeCombatant({name:'P',toughness:10,defense:12,stamina:8});
 s.world.location='crossing';s.rngState=123456;p.stamina=c.stamina;p.maxStamina=c.maxStamina;p.rift={};p.livedYears={age:20,nextBirthdayInDays:300};
 p.capabilityProfile={grouped:{source:{actorId:'test-person'}},physicalBaseline:{seal:'controlled-baseline',matureReference:Base.reference({str:10,dex:10,con:10,int:10,wis:10,cha:10})}};
 const b=Base.atAge(p.capabilityProfile.physicalBaseline.matureReference,20);
 f.physical.modelledBaseline={...b};f.physical.supportedIntrinsicRelative={...f.physical.supportedIntrinsicRelative,endurance:1000};
 f.physical.modelledIntrinsic=Object.fromEntries(Object.entries(f.physical.supportedIntrinsicRelative).map(([k,v])=>[k,P.scale(k,b[k],v)]));
 s.table={combatants:{player:c}};s.log=[];
 const deps={'node:crypto':Crypto,'./typed-quantity':Q,'./physical-capability':{...P,readPlayer:()=>f.physical},
  './tactical-intrinsic-motion':require('../rules/tactical-intrinsic-motion'),'./tactical-local-qi-amplification':f.amp,
  '../engine':E,'./player-bounded-physical-task':require('../rules/player-bounded-physical-task'),
  './individual-physical-baseline':Base,'./world':require('../rules/world'),'./unified':{sync:()=>{}},
  './local-vertical-physics':require('../rules/local-vertical-physics'),'./combat':C,'./shared-world-clock':require('../rules/shared-world-clock'),
  './meridian-sustained-local-work':require('../rules/meridian-sustained-local-work'),'./local-sustained-travel':require('../rules/local-sustained-travel')};
 const module={exports:{}},source=fs.readFileSync(path.resolve(__dirname,'../rules/player-local-physical-application.js'),'utf8');
 vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},module,module.exports,structuredClone);
 const L=module.exports;f.w.channel='movement';f.w.locomotorSupportObservation=obs;
 const d={origin:L.ORIGIN,actorId:'test-person',location:'crossing',applicationId:'travel_01',localSceneId:'long_lane',kind:'movement',from:'gate',to:'far gate',
  episodeElapsed:q('elapsed',13000000),worldSubMinute:q('elapsed',0),elapsed:q('elapsed',0),
  actualEpisodeAndTimeObservation:obs,actualBodyAndSupportObservation:obs,actualSafeCompletionObservation:obs,
  unopposedCertainSupportedOperation:true,noNewSkillPowerRewardOrSecondEffect:true,
  localMovement:{distance:q('distance',550000),elapsed:q('elapsed',12000000),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true},
  localJourney:{activationElapsed:q('elapsed',1000000),rampElapsed:q('elapsed',2000000),actualContinuousGaitAndSurfaceObservation:obs,
   actualContinuousTissueAndHeatObservation:obs,actualStartCruiseBrakeAndEndObservation:obs,noExternalMotionOrPersistentEffect:true}};
 s.log.push({type:'story',text:obs,day:E.day(s),time:E.clock(s),details:{...d,episodeElapsed:q('elapsed',12000000),localJourney:{...d.localJourney,activationElapsed:q('elapsed',0)}}});
 const before=JSON.stringify(s);A.throws(()=>L.apply(s,{witnessIndex:0}),/reference insufficient/);A.equal(JSON.stringify(s),before);
 s.log.push({type:'story',text:obs,day:E.day(s),time:E.clock(s),details:{...d,localQiAmplification:f.w}});
 const z=L.apply(s,{witnessIndex:1});A.equal(z.distance.value,'550000');A.equal(z.travel.required.speed.value,'55000');
 A.equal(z.qiSpent,45);A.equal(s.player.qi,15);A.equal(z.staminaSpent,1);A.equal(s.player.stamina,7);
 A.equal(z.remainingSubMinute.value,'13000000');A.equal(s.world.minutes,100);A.equal(s.rngState,123456);
 A.equal(L.read(s).locations['crossing|long_lane'].to,'far gate');
});
