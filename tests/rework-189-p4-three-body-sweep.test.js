'use strict';
// Exact rational swept minimum: do not mistake separated endpoints for
// a physically nonintersecting third-body path.
const A=require('node:assert/strict'),Q=require('../rules/typed-quantity'),
 G=require('../rules/tactical-partner-geometry');
const d=x=>Q.make('distance',String(x)),pt=(x,y)=>({forward:d(x),lateral:d(y)});
const w={origin:G.ORIGIN,playerAtStart:pt(1000,0),opponentAtStart:pt(3000,0),
 partnerAtStart:pt(2500,125),playerFootprintRadius:d(200),
 opponentFootprintRadius:d(200),partnerFootprintRadius:d(150),
 currentFootprintObservation:'The three independent short-contact body footprints are currently measured on the same observed level original terrain.',
 noUnresolvedFourthBodyOrMomentum:true};
const before=structuredClone(w),actual=G.resolve(w,{separation:2000n,reach:500n});
A.equal(actual.pairwiseSweptClearanceVerified,true);
A.equal(actual.noMomentumEnergyOrFuturePositionInferred,true);
A.deepEqual(w,before);
A.throws(()=>G.resolve(w,{separation:1999n,reach:500n}),
 /original encounter separation/);
A.throws(()=>G.resolve(w,{separation:2000n,reach:1n}),
 /Opponent source reach/);
const collision=structuredClone(w);collision.partnerFootprintRadius=d(900);
A.throws(()=>G.resolve(collision),/real unresolved body collision/);
A.equal(G.separate([0n,0n],[10n,0n],[5n,5n],[5n,-5n],1n),false);
A.equal(G.separate([0n,0n],[10n,0n],[5n,5n],[5n,6n],1n),true);
A.throws(()=>G.resolve({...w,playerFootprintRadius:d(0)}),
 /Unverified 2D actual body footprint/);
console.log('P4 original measured 2D three-body swept clearance PASS');
