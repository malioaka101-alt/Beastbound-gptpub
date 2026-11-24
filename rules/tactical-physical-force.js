'use strict';
// Candidate bounded force preflight, not an actual measured maximum.
// The origin owner verifies earned physiology. A separate present scene
// witness establishes support for the exact requested loaded interface.
// Reject larger work merely inferred from a stage or a legacy damage stat.
const Q=require('./typed-quantity'),Task=require('./player-bounded-physical-task');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function validate(s,physical,quantity,proof){
 if(quantity?.kind!=='force')throw Error('Original typed combat force required');
 const value=Q.validate(quantity);
 if(value<=0n||value>2000n||!physical?.modelledBaseline?.force||physical.unresolvedCompatibility?.length)
  throw Error('Unsupported current bounded combat force');
 if(value<=100n&&proof===undefined){
  if(value>Q.validate(physical.modelledBaseline.force))throw Error('Mundane action exceeds original conservative physical model');
  return value;
 }
 const reference=physical.modelledIntrinsic?.force,signature=Task.signatureAt(s,s.world.minutes).signature;
 if(!reference||!proof||Object.keys(proof).sort().join('|')!=='actorId|actualLocalLoadObservation|forceApplicationObservation|modelledForceReference|noActiveReinforcement|noMaximumInferred|observedBoundedForce|structureSignature'||
  proof.actorId!==physical.actorId||proof.structureSignature!==signature||
  !eq(proof.modelledForceReference,reference)||!eq(proof.observedBoundedForce,quantity)||
  !prose(proof.actualLocalLoadObservation)||!prose(proof.forceApplicationObservation)||
  proof.noActiveReinforcement!==true||proof.noMaximumInferred!==true)
  throw Error('Actual bounded load witness and original earned structural force reference required');
 if(value>Q.validate(reference))throw Error('Bounded action exceeds the original earned structural force reference');
 return value;
}

// An actual early Meridian or Body structural improvement is PASSIVE
// anatomy, not a new Qi/Body reinforcement cast. The same signed owner
// verified by Physical.readPlayer and the original per-actor structure
// signature must support the present force, and a fresh local loaded
// interface observation must independently witness that particular force.
// The provisional 2000 N preflight is a test-domain ceiling, NOT a
// universal cultivation/Body Refinement maximum or a rank-based bonus.
const PASSIVE='original-verified-meridian-or-body-permanent-tactical-force-v2';
function physicalSource(s,physical,quantity,proof){
 const v=Q.validate(quantity),observed=validate(s,physical,quantity,proof);
 if(v<=100n){
  if(proof!==undefined)
   throw Error('Conservative ordinary force needs no forged or unrelated structural proof');
  return {force:observed,source:null};
 }
 const systems=Object.keys(physical?.contributions||{}),
  system=systems.length===1?systems[0]:null,
  owned=system?physical.contributions[system]:null,
  condition=physical?.condition,
  ref=physical?.modelledIntrinsic?.force,
  relative=physical?.supportedIntrinsicRelative?.force;
 if(!['meridian','body'].includes(system)||
  !owned||owned.system!==system||
  !Array.isArray(owned.earnedEarlyStructures)||
  !owned.earnedEarlyStructures.length||
  !Number.isSafeInteger(owned.relativePermille?.force)||
  owned.relativePermille.force<=1000||
  relative!==owned.relativePermille.force||
  !ref||v>Q.validate(ref)||
  physical.modelledNotMeasured!==true||
  condition?.status!=='ok'||!Array.isArray(condition.wounds)||
  condition.wounds.some(n=>!Number.isInteger(n)||n>0)||
  condition.originalWoundPenalty!==0||
  condition.conditions?.length||
  condition.canonicalCombatConditions?.length||
  !proof||proof.noActiveReinforcement!==true)
  throw Error('Actual earned single-source Meridian or Body structure, injury-safe loaded contact and original local force evidence required');
 const Crypto=require('node:crypto'),
  hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
 return {force:observed,source:{
  origin:PASSIVE,system,actorId:physical.actorId,
  actualBoundedForce:structuredClone(quantity),
  originalIndividualModelReference:structuredClone(ref),
  originalIndividualBaselineForce:structuredClone(physical.modelledBaseline.force),
  originalEarnedRelativeForcePermille:owned.relativePermille.force,
  originalEarnedRelativeSource:structuredClone(owned),
  originalEarnedAnatomyHash:hash(owned),
  originalCurrentStructureSignature:proof.structureSignature,
  currentIndependentLoadObservationHash:hash(proof),
  passiveOnly:true,noNewActiveQiAmplification:true,
  noFreeTechniqueOrEnergyOrWoundBonus:true,
  noMaximumForceInferred:true
 }};
}


// The closed battlefield still has the original signed witness and the
// immutable source-owned physical effect, but may no longer contain the
// actor's entire old developmental state. This checks the exact local
// provenance correspondence in that sealed history. At action time
// physicalSource() separately replays the real current underlying
// structural and age-dependent original owners; archived source-proof
// matching alone NEVER grants present capability.
function verifyArchivedSource(force,proof,source){
 const n=Q.validate(force);
 if(n<=100n)return proof===undefined&&source===undefined;
 if(!proof||!source||source.origin!==PASSIVE||
  !['meridian','body'].includes(source.system)||
  Object.keys(source).sort().join('|')!==
   'actorId|actualBoundedForce|currentIndependentLoadObservationHash|noFreeTechniqueOrEnergyOrWoundBonus|noMaximumForceInferred|noNewActiveQiAmplification|origin|originalCurrentStructureSignature|originalEarnedAnatomyHash|originalEarnedRelativeForcePermille|originalEarnedRelativeSource|originalIndividualBaselineForce|originalIndividualModelReference|passiveOnly|system'||
  typeof source.actorId!=='string'||!source.actorId||
  !Number.isSafeInteger(source.originalEarnedRelativeForcePermille)||
  source.originalEarnedRelativeForcePermille<=1000||
  source.originalEarnedRelativeForcePermille>
   (source.system==='body'?18000:12000)||
  source.originalEarnedRelativeSource?.system!==source.system||
  !Array.isArray(source.originalEarnedRelativeSource.earnedEarlyStructures)||
  !source.originalEarnedRelativeSource.earnedEarlyStructures.length||
  source.originalEarnedRelativeSource.relativePermille?.force!==
   source.originalEarnedRelativeForcePermille||
  source.passiveOnly!==true||source.noNewActiveQiAmplification!==true||
  source.noFreeTechniqueOrEnergyOrWoundBonus!==true||
  source.noMaximumForceInferred!==true||
  source.actualBoundedForce?.kind!=='force'||
  !eq(source.actualBoundedForce,force)||
  proof.actorId!==source.actorId||
  proof.structureSignature!==source.originalCurrentStructureSignature||
  !eq(proof.observedBoundedForce,force)||
  !eq(proof.modelledForceReference,source.originalIndividualModelReference)||
  proof.noActiveReinforcement!==true||proof.noMaximumInferred!==true||
  !prose(proof.actualLocalLoadObservation)||
  !prose(proof.forceApplicationObservation)||
  !/^[0-9a-f]{64}$/.test(source.originalEarnedAnatomyHash||''))
  return false;
 if(n>Q.validate(source.originalIndividualModelReference)||
  source.originalIndividualBaselineForce?.kind!=='force'||
  !eq(require('./physical-capability').scale('force',
   source.originalIndividualBaselineForce,
   source.originalEarnedRelativeForcePermille),
   source.originalIndividualModelReference))
  return false;
 const Crypto=require('node:crypto'),
  h=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
 return h(source.originalEarnedRelativeSource)===source.originalEarnedAnatomyHash&&
  source.currentIndependentLoadObservationHash===h(proof);
}

module.exports=Object.freeze({validate,physicalSource,verifyArchivedSource,PASSIVE});
