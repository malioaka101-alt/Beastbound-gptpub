'use strict';
// Initial supported continuous same-site movement, not regional travel,
// flight, slopes, combat, or universal biological endurance physics.
// Symmetric ramp/cruise/brake, exact integer quantities, actual supported
// sustained gait and load required independently of burst capacity.
const Q=require('./typed-quantity');
const ORIGIN='candidate-local-sustained-travel-v1',U=1000000n,BASE=4000000n,G=9800n,
 ceil=(a,b)=>(a+b-1n)/b,
 n=(q,k)=>{if(q?.kind!==k)throw Error('Exact sustained travel quantity required');return Q.validate(q);},
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
function geometry(d){
 const w=d.localJourney,t=d.localMovement;
 if(d.kind!=='movement'||!w||d.episodeElapsed===undefined||d.localSustained!==undefined||
  !prose(w.actualContinuousGaitAndSurfaceObservation)||!prose(w.actualContinuousTissueAndHeatObservation)||
  !prose(w.actualStartCruiseBrakeAndEndObservation)||w.noExternalMotionOrPersistentEffect!==true||
  Object.keys(w).sort().join('|')!==['activationElapsed','rampElapsed','actualContinuousGaitAndSurfaceObservation',
   'actualContinuousTissueAndHeatObservation','actualStartCruiseBrakeAndEndObservation','noExternalMotionOrPersistentEffect',...(w.carry===undefined?[]:['carry'])].sort().join('|'))
  throw Error('Actual sustained supported gait and completion required');
 const time=n(t.elapsed,'elapsed'),distance=n(t.distance,'distance'),ramp=n(w.rampElapsed,'elapsed'),activation=n(w.activationElapsed,'elapsed');
 if(time<=BASE||!distance||!ramp||2n*ramp>=time||activation+time!==n(d.episodeElapsed,'elapsed')||
  (d.localQiAmplification?activation<=0n:activation!==0n))
  throw Error('Actual cruising trajectory and distinct activation interval required');
 // distance = peak velocity * (total time - one ramp duration).
 const den=time-ramp,v=ceil(distance*U,den),a=ceil(distance*U*U,den*ramp);
 const required={speed:Q.make('speed',v),acceleration:Q.make('acceleration',a)};
 let carry=null;
 if(w.carry!==undefined){
  const c=w.carry;
  if(!c||typeof c.objectId!=='string'||!/^[a-zA-Z0-9_-]{4,80}$/.test(c.objectId)||!label(c.objectName)||
   !prose(c.actualMassGripAndSupportedLoadObservation)||!prose(c.actualMortalGravityAndLevelPathObservation)||
   !prose(c.actualPermissionAndPlacementObservation)||c.nonlivingLoadSupportedThroughout!==true)
   throw Error('Actual permitted continuously supported nonliving load required');
  const mass=n(c.mass,'mass');if(!mass)throw Error('Positive actual load mass required');
  // Conservative resultant of weight and horizontal acceleration.
  // Sum is a support envelope, not a claim of measured contact force.
  const support=ceil(mass*(G+a),U);
  carry={objectId:c.objectId,objectName:c.objectName,mass:c.mass,
   gravity:Q.make('acceleration',G),weight:Q.make('force',ceil(mass*G,U)),
   supportedLoadForce:Q.make('force',support),noAutomaticArmOrTrunkAmplification:true};
 }
 return {required,operationElapsed:t.elapsed,activationElapsed:w.activationElapsed,rampElapsed:w.rampElapsed,
  cruiseElapsed:Q.make('elapsed',time-2n*ramp),distance:t.distance,...(carry?{carry}:{})};
}
function plan(d,ref,active,maxStamina){
 const g=geometry(d),time=n(g.operationElapsed,'elapsed'),speed=n(ref.model.speed,'speed'),force=n(ref.model.force,'force'),
  endurance=n(ref.model.endurance,'elapsed'),peak=n(g.required.speed,'speed'),load=g.carry?n(g.carry.supportedLoadForce,'force'):0n;
 if(!speed||!force||!endurance||!Number.isSafeInteger(maxStamina)||maxStamina<1||
  !!active!==!!d.localQiAmplification||active&&active.channel!=='movement')
  throw Error('Actual individual sustained gait and load reference required');
 if(load>force)throw Error('Carried load exceeds intrinsic support; leg circulation does not amplify carrying tissues');
 // Candidate additive relative workload. Independent witnessed continuous
 // tissue support still required; not a guarantee from peak speed alone.
 const num=time*(peak*force+load*speed),den=endurance*speed*force,
  effort=ceil(num*BigInt(maxStamina),den),price=BigInt(active?.qiSpent??0),upkeep=ceil(price*(time-BASE),BASE);
 if(effort>BigInt(maxStamina)||upkeep+price>BigInt(Number.MAX_SAFE_INTEGER))
  throw Error('Current calibrated sustained travel workload exceeds endurance or upkeep envelope');
 return {origin:ORIGIN,...g,initialQi:Number(price),upkeepQi:Number(upkeep),totalQi:Number(price+upkeep),
  maxStamina,staminaSpent:Number(effort),workloadNumerator:num.toString(),workloadDenominator:den.toString(),
  ended:true,noPersistentAmplification:true,noQiToMechanicalWorkConversion:true};
}
module.exports=Object.freeze({ORIGIN,geometry,plan});
