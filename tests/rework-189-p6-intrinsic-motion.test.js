'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 M=require('../rules/tactical-intrinsic-motion'),Q=require('../rules/typed-quantity'),
 S=require('../rules/tactical-standard'),Crypto=require('node:crypto');
const q=(k,n)=>Q.make(k,String(n)),obs='Current clear straight lane with independently supported footing and stopping.';
const physical={actorId:'test-person',condition:{age:20,status:'ok'},contributions:{meridian:{earned:true}},
 modelledBaseline:{speed:q('speed',8000),acceleration:q('acceleration',4000)},
 supportedIntrinsicRelative:{speed:6250,acceleration:13750},
 modelledIntrinsic:{speed:q('speed',50000),acceleration:q('acceleration',55000)},modelledNotMeasured:true,unresolvedCompatibility:[]};
function witness(distance=10000,time=1000000){return {localMovement:{distance:q('distance',distance),elapsed:q('elapsed',time),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true},separation:q('distance',20000),elapsed:q('elapsed',0),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500)}}
test('ordinary movement demand is exact, uses actual intrinsic support and respects independent movement',()=>{
 const d=witness(),g=M.resolve(physical,d,'advance','hold',20000n,1000n);
 A.equal(g.end,10000n);A.equal(g.time,1000000n);A.equal(g.required.speed.value,'20000');
 A.equal(g.required.acceleration.value,'40000');
 A.throws(()=>M.resolve({...physical,modelledIntrinsic:physical.modelledBaseline,supportedIntrinsicRelative:{speed:1000,acceleration:1000}},d,'advance','hold',20000n,1000n),/exceeds/);
 A.throws(()=>M.resolve(physical,d,'advance','approach',20000n,1000n),/different-duration/);
 A.throws(()=>M.resolve(physical,d,'advance','strike',20000n,1000n),/moving contact/);
 const joint=M.resolve(physical,witness(10000,4000000),'advance','approach',20000n,1000n);
 A.equal(joint.end,9000n);
 A.throws(()=>M.resolve(physical,witness(20000,4000000),'advance','hold',20000n,1000n),/ends in contact/);
});
test('local movement receipt binds original identity, geometry, time and unchanged RNG',()=>{
 const d=witness(),g=M.resolve(physical,d,'advance','hold',20000n,1000n),
  row={source:{intent:'advance',witness:{details:d},result:{enemyAction:'hold',intrinsicMovement:g.source,
   position:{separation:q('distance',10000),elapsed:q('elapsed',1000000)},playerCost:1,beastCost:0,
   rngBefore:12,rngAfter:12,playerAction:{check:null},beastAction:{check:null},outcomes:{player:{result:'no effect'},beast:{result:'no effect'}}}}};
 A.equal(M.verifyArchived(row,physical.actorId),true);
 A.equal(M.verifyArchived(row,'other'),false);
 const bad=structuredClone(row);bad.source.result.position.elapsed=q('elapsed',2000000);
 A.equal(M.verifyArchived(bad,physical.actorId),false);
 const changed=structuredClone(row);changed.source.result.rngAfter=13;
 A.equal(M.verifyArchived(changed,physical.actorId),false);
});
test('condition-bound ordinary scope permits established advanced force and motion without a repeat-count ceiling',()=>{
 const d={...witness(2000,4000000),location:'test',openingSeal:'opening',restToRestClearLongitudinalLanes:true,
  standardScope:{minSeparation:q('distance',1000),maxSeparation:q('distance',45000),observation:obs,ordinaryContextRemainsApplicable:true,untilContextChanges:true},
  playerAction:{extendedForceSupport:{advancedMeridianProjection:true}}};
 const current={player:{wounds:[0,0,0],status:'ok',stamina:20},beast:{wounds:[0,0,0],status:'ok',stamina:20}},
  s={world:{minutes:100,location:'test'},battle:{tacticalOpening:{seal:'opening'}}},
  row={seal:'original',source:{index:1,intent:'advance',witness:{text:obs,details:d},result:{after:current}}},
  pos={separation:q('distance',10000),elapsed:q('elapsed',40000000)};
 A.ok(S.scope(d));A.equal(S.derive(s,pos,'advance',11,[row],current).basisSeal,'original');
 A.throws(()=>S.derive(s,pos,'strike',11,[row],current),/scope changed/);
 A.equal(S.derive(s,pos,'advance',11,[row],{player:{...current.player,stamina:1},beast:{...current.beast,stamina:0}}).basisSeal,'original');
 A.throws(()=>S.derive(s,{...pos,separation:q('distance',46000)},'advance',11,[row],current),/scope changed/);
 A.throws(()=>S.derive(s,pos,'advance',11,[row],{...current,player:{...current.player,wounds:[1,0,0]}}),/scope changed/);
 const legacy={...d};delete legacy.localMovement;delete legacy.playerAction;legacy.standardScope={...d.standardScope,maxAdditionalActions:6};delete legacy.standardScope.untilContextChanges;
 A.throws(()=>S.derive(s,pos,'advance',11,[{...row,source:{...row.source,witness:{text:obs,details:legacy}}}],current),/scope changed/);
});
