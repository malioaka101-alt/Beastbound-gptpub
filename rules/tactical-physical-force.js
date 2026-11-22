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
module.exports=Object.freeze({validate});
