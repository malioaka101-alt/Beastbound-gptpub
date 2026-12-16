'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Obstacle=require('../rules/tactical-obstacle'),Q=require('../rules/typed-quantity');
test('private original impact capacity never leaks through GM-observed result',()=>{
 const internal={kind:'anchored-obstacle-contact',
  beastCompletedIndependentGait:true,noExtraRoll:true,
  incomingKineticWork:Q.make('impact-work','900000'),
  barrierAbsorbed:Q.make('impact-work','720000'),
  materialResponse:{primaryFace:'fractured',materialFailure:true,
   primaryCapacity:Q.make('impact-work','1000000'),
   primaryRemainingAfter:Q.make('impact-work','0'),
   secondaryRemainingAfter:Q.make('impact-work','100000')}};
 const visible=Obstacle.observed(internal);
 A.equal(visible.observedSurfaceState.visiblyFractured,true);
 A.equal(visible.observedSurfaceState.supportHeldDuringThisImpact,true);
 A.equal(JSON.stringify(visible).includes('900000'),false);
 A.equal(JSON.stringify(visible).includes('1000000'),false);
 A.equal(Object.hasOwn(visible,'materialResponse'),false);
});
