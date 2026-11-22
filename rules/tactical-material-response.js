'use strict';
// #189 P4: original witnessed physical material, not a hit-point overlay.
// A rigid obstacle may hold, or a calibrated primary face may fracture
// while real secondary structure arrests the remaining transmitted work.
// Never treat a failed surface as a free portal or a universal Ward.
const Q=require('./typed-quantity');
const ORIGIN='original-witnessed-dual-structure-physical-barrier-v2';
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const work=q=>{if(q?.kind!=='impact-work')throw Error('Actual typed material work required');return Q.validate(q);};
function resolve(a,transmitted,{location,now}={}){
 if(!a||Object.keys(a).sort().join('|')!==
  'actualIndependentSecondaryStop|currentSurfaceMaterialObservation|fractureCalibrationObservation|materialSourceId|noOtherBodiesOrFragmentsHit|observedAtMinute|origin|primaryWorkCapacity|secondaryWorkCapacity|site'||
  a.origin!==ORIGIN||typeof a.materialSourceId!=='string'||
  !/^[a-z][a-z0-9_-]{3,50}$/.test(a.materialSourceId)||
  a.site!==location||!Number.isSafeInteger(a.observedAtMinute)||
  a.observedAtMinute<0||a.observedAtMinute>now||
  !prose(a.currentSurfaceMaterialObservation)||
  !prose(a.fractureCalibrationObservation)||
  a.noOtherBodiesOrFragmentsHit!==true||
  a.actualIndependentSecondaryStop!==true)
  throw Error('Actual independently observed physical barrier and downstream support required');
 const first=work(a.primaryWorkCapacity),second=work(a.secondaryWorkCapacity),
  received=work(transmitted);
 if(first<1n||second<1n)
  throw Error('Real finite independent material loads required');
 // This is measured absorbed barrier share, not attack damage or force;
 // the remaining player-tissue share is handled by the original owner.
 const fractured=received>first,remaining=fractured?received-first:0n;
 if(remaining>second)
  throw Error('Original material barrier failed beyond supported downstream catch; further movement, fragments and impact need resolution');
 return {source:ORIGIN,featureId:a.materialSourceId,
  primaryFace:fractured?'fractured':'intact',
  secondaryStructure:remaining>0n?'stopped-transmitted-work':'unloaded',
  primaryCapacity:a.primaryWorkCapacity,secondaryCapacity:a.secondaryWorkCapacity,
  originalReceived:transmitted,
  actuallyArrestedByPrimary:Q.make('impact-work',fractured?first:received),
  actuallyArrestedBySecondary:Q.make('impact-work',remaining),
  materialFailure:fractured,forceOrWoundMagnitudeNotInferred:true,
  noUnresolvedCollisionOrFragmentsAssumed:true};
}
module.exports=Object.freeze({ORIGIN,resolve});
