'use strict';
// #189 P4: original witnessed physical material, not a hit-point overlay.
// A rigid obstacle may hold, or a calibrated primary face may fracture
// while real secondary structure arrests the remaining transmitted work.
// Never treat a failed surface as a free portal or a universal Ward.
const Q=require('./typed-quantity'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const ORIGIN='original-witnessed-dual-structure-physical-barrier-v2';
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const work=q=>{if(q?.kind!=='impact-work')throw Error('Actual typed material work required');return Q.validate(q);};
function resolve(a,transmitted,{location,now,previous=null}={}){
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
  throw Error('Actual original finite two-layer physical material required');
 const first=work(a.primaryWorkCapacity),second=work(a.secondaryWorkCapacity),
  received=work(transmitted);
 if(first<1n||second<1n)
  throw Error('Original material source capacity must be finite positive work');
 let availableFirst=first,availableSecond=second,previousFace='intact';
 if(previous!==null){
  if(!previous||Object.keys(previous).sort().join('|')!==
   'primaryCapacity|primaryFace|primaryRemaining|secondaryCapacity|secondaryRemaining|sourceHash'||
   previous.sourceHash!==hash(a)||
   JSON.stringify(previous.primaryCapacity)!==JSON.stringify(a.primaryWorkCapacity)||
   JSON.stringify(previous.secondaryCapacity)!==JSON.stringify(a.secondaryWorkCapacity)||
   !['intact','fractured'].includes(previous.primaryFace))
   throw Error('Material source changed or original prior impact ledger is invalid');
  availableFirst=work(previous.primaryRemaining);
  availableSecond=work(previous.secondaryRemaining);
  previousFace=previous.primaryFace;
  if(availableFirst>first||availableSecond>second||
   (previousFace==='fractured'&&availableFirst!==0n))
   throw Error('Material capacity may not regenerate between original contacts');
 }
 const spentFirst=received<availableFirst?received:availableFirst,
  spentSecond=received-spentFirst;
 if(spentSecond>availableSecond)
  throw Error('Secondary support fails beyond its actual remaining work; new trajectory/fragments require resolution');
 const remainingFirst=availableFirst-spentFirst,
  remainingSecond=availableSecond-spentSecond,
  fractured=previousFace==='fractured'||remainingFirst===0n;
 // Exact exhaustion fractures the remaining primary face too; otherwise
 // a zero-capacity 'intact' structure could survive into the next battle.
 return {source:ORIGIN,sourceHash:hash(a),featureId:a.materialSourceId,
  primaryFace:fractured?'fractured':'intact',
  secondaryStructure:spentSecond>0n?'stopped-transmitted-work':'unloaded',
  primaryCapacity:a.primaryWorkCapacity,secondaryCapacity:a.secondaryWorkCapacity,
  primaryRemainingBefore:Q.make('impact-work',availableFirst),
  secondaryRemainingBefore:Q.make('impact-work',availableSecond),
  primaryRemainingAfter:Q.make('impact-work',remainingFirst),
  secondaryRemainingAfter:Q.make('impact-work',remainingSecond),
  originalReceived:transmitted,
  actuallyArrestedByPrimary:Q.make('impact-work',spentFirst),
  actuallyArrestedBySecondary:Q.make('impact-work',spentSecond),
  materialFailure:fractured,forceOrWoundMagnitudeNotInferred:true,
  noUnresolvedCollisionOrFragmentsAssumed:true};
}
function record(out){
 if(out?.source!==ORIGIN||!out.sourceHash||
  !['intact','fractured'].includes(out.primaryFace))
  throw Error('An actual resolved material impact receipt is required');
 return {sourceHash:out.sourceHash,
  primaryCapacity:out.primaryCapacity,secondaryCapacity:out.secondaryCapacity,
  primaryRemaining:out.primaryRemainingAfter,
  secondaryRemaining:out.secondaryRemainingAfter,
  primaryFace:out.primaryFace};
}
module.exports=Object.freeze({ORIGIN,resolve,record});
