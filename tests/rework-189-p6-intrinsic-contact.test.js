'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 I=require('../rules/tactical-intrinsic-contact'),Impact=require('../rules/tactical-impact'),Q=require('../rules/typed-quantity');
const q=(k,n)=>Q.make(k,String(n)),obs='Actual supported local body tissue and witnessed cue in this specific contact.';
const physical={actorId:'test-person',condition:{age:20,status:'ok'},contributions:{meridian:{earned:true}},
 modelledBaseline:{impactTolerance:q('impact-work',1000000),latency:q('elapsed',200000)},
 supportedIntrinsicRelative:{impactTolerance:20000,latency:1},advancedReference:{latencyPpm:750},
 modelledIntrinsic:{impactTolerance:q('impact-work',20000000),latency:q('elapsed',150)},modelledNotMeasured:true,unresolvedCompatibility:[]};
test('intrinsic local resistance maps exact local threshold into original wound law',()=>{
 const t={lightWoundReference:q('impact-work',100),localCalibration:obs,contactRegion:'left arm supported tissue',intrinsicLocalTolerance:true},a=I.tolerance(physical,t);
 A.equal(a.tissue.lightWoundReference.value,'2000');A.equal(Impact.tissue(a.tissue,100n,{field:true}),0);
 A.equal(Impact.tissue(a.tissue,1000n,{field:true}),1);A.equal(Impact.tissue(a.tissue,2000n,{field:true}),2);
 A.throws(()=>Impact.tissue(t,100n,{field:true}),/individual local/);
 A.throws(()=>I.tolerance({...physical,unresolvedCompatibility:['mixed']},t),/individual intrinsic/);
 const row={source:{witness:{details:{beastAction:{targetTissue:t}}},result:{supportedWork:{playerIntrinsicTolerance:a.source}}}};
 A.equal(I.verifyArchived(row,'test-person'),true);A.equal(I.verifyArchived(row,'another'),false);
 const bad=structuredClone(row);bad.source.result.supportedWork.playerIntrinsicTolerance.actualLocalThreshold=q('impact-work',3000);
 A.equal(I.verifyArchived(bad,'test-person'),false);
});
test('intrinsic reaction latency is distinct from contact execution and preserves perceived cue',()=>{
 const z={playerContactAt:q('elapsed',500150),beastContactAt:q('elapsed',1000000),
  playerResponse:{cueAt:q('elapsed',0),responseLatency:q('elapsed',150),executionInterval:q('elapsed',500000),
   actualCuePerceived:true,cueObservation:obs,executionObservation:obs}};
 const a=I.response(physical,z);
 A.equal(a.contactAt.value,'500150');A.equal(a.reference.latencyPpm,750);
 A.throws(()=>I.response(physical,{...z,playerContactAt:q('elapsed',500149),playerResponse:{...z.playerResponse,responseLatency:q('elapsed',149)}}),/unsupported/);
 A.throws(()=>I.response(physical,{...z,playerResponse:{...z.playerResponse,actualCuePerceived:false}}),/perceived cue/);
 A.throws(()=>I.response(physical,{...z,playerContactAt:q('elapsed',150),playerResponse:{...z.playerResponse,executionInterval:q('elapsed',0)}}),/unsupported/);
 const row={source:{witness:{details:{contactSchedule:z}},result:{intrinsicResponse:a,contactAt:z.playerContactAt,eventSequence:[{actor:'player',at:z.playerContactAt},{actor:'beast',at:z.beastContactAt}]}}};
 A.equal(I.verifyArchived(row,'test-person'),true);
 const changed=structuredClone(row);changed.source.result.eventSequence.reverse();A.equal(I.verifyArchived(changed,'test-person'),false);
});

// Actual original Core and canonical wound owner, not an invented attack law.
test('earlier intrinsic response interrupts only a genuinely disabling landed contact',()=>{
 const Events=require('../rules/tactical-contact-events'),Combat=require('../rules/combat'),C=require('../rules/core');
 function seed(wanted){let n=1;while(C.die({rngState:n})!==wanted)n++;return n}
 function run(steps){
  const s={mechanicsVersion:2,world:{minutes:100},rngState:seed(14),log:[]},
   p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8}),
   b=Combat.makeCombatant({name:'Opponent',toughness:10,defense:12,stamina:8,sapience:3});
  b.attackModifier=20;
  const t={contactRegion:'left arm',lightWoundReference:q('impact-work',100),localCalibration:obs},
   z={playerContactAt:q('elapsed',500150),beastContactAt:q('elapsed',1000000),committedTimingObservation:obs,
    bothCommittedBeforeEitherContact:true,stationarySupportedContactInterfaces:true,noLaterMovementOrUnresolvedImpulse:true,
    playerResponse:{cueAt:q('elapsed',0),responseLatency:q('elapsed',150),executionInterval:q('elapsed',500000),
     actualCuePerceived:true,cueObservation:obs,executionObservation:obs},
    laterActionSupport:{actor:'beast',requiredContactRegion:'left arm',observedLocalLoadAndFunctionalInterruption:obs,
     lightInjuryAtThisRegionInterruptsCurrentAction:true,minimumInterruptingWork:q('impact-work',100)}},
   prepared={player:{check:null},beast:{check:null}},pa={steps,transmitted:q('impact-work',steps===2?100:50)},
   ba={steps:2,transmitted:q('impact-work',100)},expected={rngState:s.rngState};
  C.die(expected);if(steps===1)C.die(expected);
  const out=Events.resolve(s,{d:{contactSchedule:z,playerAction:{targetTissue:t},beastAction:{targetTissue:t}},pa,ba,prepared,p,b,
   modifier:20,playerDC:12,beastDC:12,pHarm:{nonlethal:true},bHarm:{nonlethal:true},physical});
  A.equal(out.eventSequence[0].actor,'player');A.equal(out.eventSequence[0].at.value,'500150');
  A.equal(s.rngState,expected.rngState);
  return {out,prepared,p,b};
 }
 const early=run(2);A.equal(early.out.outcomes.beast.result,'Light wound');A.equal(early.out.interrupted.actor,'beast');
 A.equal(early.prepared.beast.check,null);A.equal(early.p.wounds[0],0);A.equal(early.b.wounds[0],1);
 const harmless=run(1);A.equal(harmless.out.outcomes.beast.result,'Strain');A.equal(harmless.out.interrupted,null);
 A.equal(harmless.prepared.beast.check.success,true);A.equal(harmless.p.wounds[0],1);
});
