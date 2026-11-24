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
   verifyAt:(s,m)=>{if(m<10)throw Error('lesson not yet earned');return proof}};
 const module={exports:{}},source=fs.readFileSync(path.resolve(__dirname,'../rules/tactical-local-qi-amplification.js'),'utf8');
 const deps={'./typed-quantity':Q,'./physical-capability':P,'./meridian-physique-delivery':Delivery,'node:crypto':Crypto,
  './meridian-sustained-reinforcement':{forTechnique:x=>{A.equal(x,id);return form}}};
 vm.runInNewContext('(function(require,module,exports,structuredClone){'+source+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k]},module,module.exports,structuredClone);
 const physical={actorId:'test-person',condition:{age:20,status:'ok'},contributions:{meridian:{earned:true}},
  modelledBaseline:{force:q('force',100),impactTolerance:q('impact-work',1000)},supportedIntrinsicRelative:{force:12000,impactTolerance:20000},
  modelledIntrinsic:{force:q('force',1200),impactTolerance:q('impact-work',20000)},modelledNotMeasured:true,unresolvedCompatibility:[]};
 const delivery={tissueDeliveryRootHash:hash(root),tissueInterfaceSeal:root.interfaceSeal,actualDeliveredTissueKey:root.tissueKey,
  actualLocalDeliveryAndReturnFlowObservation:obs,actualLocalPressureAndToleranceObservation:obs,noAutomaticWholeBodyProtectionOrNewTrait:true,
  ...(root.advanced?{advancedFormationSeal:'domain',priorIntegratedLessonSeal:'prior',actualAdvancedDeliveryAndLimitingObservation:obs,noExternalFieldOrAutomaticTransformation:true}:{})};
 const w={techniqueId:id,region,delivery,actualLocalApplicationObservation:obs,noSecondTechniqueOrPersistentBonus:true,channel:'force'};
 const d={elapsed:q('elapsed',0),localQiAmplification:w,playerAction:{force:q('force',1800),loadedStroke:q('distance',10),transferPermille:1000}};
 const p={status:'ok',wounds:[0,0,0],stamina:8},s={mechanicsVersion:2,world:{minutes:100},player:{qi:60,flow:20,conditions:[]}};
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
 f.s.player.flow=13;A.throws(()=>f.prepare(),/supported flow/);f.s.player.flow=20;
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
