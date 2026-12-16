'use strict';
// Local mortal-world gravitational candidate, NOT general realm physics.
// Exact rational ballistics; no flight art, automatic safe landing, or
// conversion of the ground-speed reference to unlimited aerial motion.
const Q=require('./typed-quantity'),P=require('./physical-capability'),Impact=require('./tactical-impact');
const U=1000000n,G=9800n,ORIGIN='candidate-local-mortal-ballistics-v1';
const n=(x,k)=>{if(x?.kind!==k)throw Error('Exact typed vertical quantity required');return Q.validate(x);},
 ceil=(x,y)=>(x+y-1n)/y,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function sqrtCeil(x){if(x<0n)throw Error('Nonnegative square required');if(x<2n)return x;let a=x,b=(a+x/a)/2n;while(b<a){a=b;b=(a+x/a)/2n;}return a*a===x?a:a+1n;}
function magnitude(x,y,den){return ceil(sqrtCeil(x*x+y*y),den);}
function trajectory(t){
 const h=n(t?.horizontalDistance,'distance'),start=n(t?.departureHeight,'distance'),end=n(t?.arrivalHeight,'distance'),
  time=n(t?.flightElapsed,'elapsed'),push=n(t?.launchElapsed,'elapsed'),stop=n(t?.landingElapsed,'elapsed'),
  mass=n(t?.effectiveMass,'mass'),delta=end-start;
 if(!mass||!time||!stop||push>4000000n||stop>4000000n||!prose(t.actualMassAndLaunchSupportObservation)||
  !prose(t.actualClearAirbornePathObservation)||!prose(t.actualLandingAndBrakingSupportObservation)||
  !prose(t.actualMortalGravityAndNegligibleDragObservation)||t.noAerialThrustOrExternalImpulse!==true||
  !Number.isInteger(t.localAbsorptionPermille)||t.localAbsorptionPermille<0||t.localAbsorptionPermille>1000||
  !prose(t.actualEnergyPartitionObservation))throw Error('Actual supported local ballistic geometry and landing coupling required');
 const den=2n*U*time,vx=2n*h*U*U,vy=2n*delta*U*U+G*time*time,
  landingY=vy-2n*G*time*time;
 // Free fall from rest is a separate naturally occurring trajectory.
 // A launched jump begins upwards; a downward leap needs another model.
 if(push===0n?(h!==0n||vy!==0n):vy<=0n)
  throw Error('Unsupported launch or free-fall trajectory');
 if(landingY>=0n)throw Error('Landing must occur on the descending path');
 const takeoff=magnitude(vx,vy,den),landing=magnitude(vx,landingY,den),
  launchAcceleration=push===0n?0n:ceil(sqrtCeil(vx*vx+vy*vy)*U,den*push),
  brakingAcceleration=ceil(sqrtCeil(vx*vx+landingY*landingY)*U,den*stop),
  // g * (mm/s)^2 / 2e6 = mJ; exact conservative ceiling.
  kinetic=ceil(mass*(vx*vx+landingY*landingY),2000000n*den*den),
  absorbed=ceil(mass*(vx*vx+landingY*landingY)*BigInt(t.localAbsorptionPermille),2000000000n*den*den);
 return {origin:ORIGIN,gravity:Q.make('acceleration',G),required:{speed:Q.make('speed',takeoff),acceleration:Q.make('acceleration',launchAcceleration)},
  landingSpeed:Q.make('speed',landing),landingBrakingAcceleration:Q.make('acceleration',brakingAcceleration),
  landingKineticWork:Q.make('impact-work',kinetic),localAbsorbedWork:Q.make('impact-work',absorbed),
  elapsed:Q.make('elapsed',push+time+stop),horizontalDistance:t.horizontalDistance,
  departureHeight:t.departureHeight,arrivalHeight:t.arrivalHeight,flightElapsed:t.flightElapsed,
  noAutomaticLandingReinforcement:true};
}
function landing(t,z,ref){
 const w=t.landingTissue;
 if(w?.intrinsicLocalTolerance!==true||n(w.lightWoundReference,'impact-work')<=0n||
  !prose(w.localCalibration)||!prose(w.contactRegion)||w.mortalTimingCalibration!==undefined)
  throw Error('Actual same-region landing tissue calibration required');
 const {intrinsicLocalTolerance,...base}=w,
  threshold=P.scale('impactTolerance',w.lightWoundReference,ref.relative.impactTolerance),
  steps=Impact.tissue({...base,lightWoundReference:threshold},n(z.localAbsorbedWork,'impact-work'));
 return {actualLocalThreshold:threshold,landingSteps:steps,landingRegion:w.contactRegion};
}
// The physical reference is a provisional support envelope for a local
// impulse, not an inference of whole-body ground reaction from hand force.
// The actual whole-body push/landing support and landing partition are
// independent witnessed facts; they cannot be supplied by a stage label.
function lift(t){
 const mass=n(t?.mass,'mass'),height=n(t?.rise,'distance'),time=n(t?.elapsed,'elapsed');
 if(!mass||!height||!time||time>4000000n||!prose(t.actualMassAndVerticalLoadSupportObservation)||
  !prose(t.actualMortalGravityAndNegligibleDragObservation)||t.restToRestVerticalLoad!==true)
  throw Error('Actual supported vertical load and rest-to-rest stroke required');
 const acceleration=ceil(4n*height*U*U,time*time);
 if(acceleration>G)throw Error('Unresolved vertical braking requiring downward applied force');
 return {force:Q.make('force',ceil(mass*(G*time*time+4n*height*U*U),U*time*time)),
  distance:t.rise,elapsed:t.elapsed,acceleration:Q.make('acceleration',acceleration),
  usefulMechanicalWork:Q.make('impact-work',ceil(mass*G*height,U)),
  gravity:Q.make('acceleration',G),mass:t.mass};
}
module.exports=Object.freeze({ORIGIN,trajectory,landing,lift});
