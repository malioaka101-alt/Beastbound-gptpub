'use strict';
// #189 P3: exact narrow collinear collision-onset calculation for the
// already verified symmetric residual deceleration. No impact resolution,
// restitution, tissue transfer, body mass guess or legacy severity conversion.
// Millimetres and microseconds are persisted as original typed quantities.
const Q=require('./typed-quantity');
const U=1000000n,DEN=U*U,T=2000000n;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function closureNumerator(t){return 1000n*U*t-250n*t*t;}
function exactOnset(initial,extent){
 if(initial!==2000n||extent<=1000n||extent>=initial)
  throw Error('Earlier physical collision requires supported positive initial clearance');
 const need=(initial-extent)*DEN;
 let lo=0n,hi=T;
 while(lo<hi){
  const mid=(lo+hi)/2n;
  if(closureNumerator(mid)<need)lo=mid+1n;else hi=mid;
 }
 const perActorNumerator=closureNumerator(lo),velocityNumerator=500n*U-250n*lo;
 // Do not round a non-grid collision into an exact report, nor let
 // rounding permit interpenetration. Fractional event law is a next slice.
 if(perActorNumerator!==need||perActorNumerator%(2n*DEN)!==0n||velocityNumerator%U!==0n)
  throw Error('Earlier physical collision requires fractional trajectory resolution');
 return {time:lo,travel:perActorNumerator/(2n*DEN),speed:velocityNumerator/U};
}
function mass(x){
 if(x?.kind!=='mass')throw Error('Earlier physical collision requires typed witnessed effective masses');
 const n=Q.validate(x);
 if(n<=0n||n>1000000n)throw Error('Earlier physical collision requires supported effective mass within narrow calibration');
 return n;
}
function onset(initial,extent,witness){
 if(!witness||!prose(witness.effectiveMassObservation)||
  witness.freeCollinearInstantaneousContact!==true||witness.noExternalImpulseAtOnset!==true||
  witness.noActivePowerOrAdditionalWork!==true)
  throw Error('Earlier physical collision requires witnessed effective mass and coupling scope');
 const a=mass(witness.playerEffectiveMass),b=mass(witness.beastEffectiveMass),
  x=exactOnset(initial,extent),relativeSpeed=2n*x.speed;
 // Relative kinetic energy in the free two-body centre-of-mass frame:
 // 1/2 * (m1*m2/(m1+m2)) * (v1-v2)^2.
 // g * (mm/s)^2 / 10^6 = mJ. Keep exact rational until outward bounds.
 const numerator=a*b*relativeSpeed*relativeSpeed,denominator=2n*(a+b)*1000000n;
 const low=numerator/denominator,high=(numerator+denominator-1n)/denominator;
 return {separation:Q.make('distance',extent),elapsed:Q.make('elapsed',x.time),
  playerDisplacement:Q.make('distance',x.travel),beastDisplacement:Q.make('distance',x.travel),
  playerVelocity:{direction:'toward',speed:Q.make('speed',x.speed)},
  beastVelocity:{direction:'toward',speed:Q.make('speed',x.speed)},
  surfaceClearance:Q.make('distance','0'),contactEstablished:true,playerCost:0,enemyCost:0,
  noImpactOrDamageInference:true,requiresCloseRangeResolution:true,
  collision:{kind:'collision-onset',relativeClosingSpeed:Q.make('speed',relativeSpeed),
   relativeKineticEnergyBounds:{lower:Q.make('impact-work',low),upper:Q.make('impact-work',high)},
   remainingCommittedTime:Q.make('elapsed',T-x.time),
   playerUncompletedDisplacement:Q.make('distance',500n-x.travel),
   beastUncompletedDisplacement:Q.make('distance',500n-x.travel),
   impactTransmissionResolved:false,postContactMotionResolved:false,requiresCollisionResolution:true}};
}
module.exports=Object.freeze({onset});
