'use strict';
// Provisional local continuous-work law. Existing original learned form
// supplies activation, actual flow, route and effect; no new technique.
// Price covers the first existing four-second application interval;
// further continuous duration pays prorated upkeep. This is a candidate
// calibration, not a universal Qi/sec conversion or permanent limit.
const Q=require('./typed-quantity');
const ORIGIN='candidate-local-sustained-work-v1',BASE=4000000n,
 n=(q,k)=>{if(q?.kind!==k)throw Error('Exact sustained work quantity required');return Q.validate(q);},
 ceil=(a,b)=>(a+b-1n)/b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function interval(d){
 const w=d?.localSustained;
 if(!w||d.kind!=='force'||d.episodeElapsed===undefined||
  !prose(w.actualContinuousLoadAndTissueSupportObservation)||
  !prose(w.actualContinuousFlowAndHeatSupportObservation)||
  !prose(w.actualControlledCessationObservation)||w.noPersistentEffectOrSecondTechnique!==true)
  throw Error('Actual continuous supported load and controlled cessation required');
 const operation=n(d.localExertion?.elapsed,'elapsed'),activation=n(w.activationElapsed,'elapsed'),episode=n(d.episodeElapsed,'elapsed');
 if(operation<=BASE||activation+operation!==episode||
  (d.localQiAmplification?activation<=0n:activation!==0n))
  throw Error('Actual sustained operation and separate activation timing required');
 return {operation,activation,episode};
}
function plan(d,ref,active,maxStamina){
 const z=interval(d),force=n(d.localExertion.force,'force'),intrinsic=n(ref.model.force,'force'),
  endurance=n(ref.model.endurance,'elapsed');
 if(!force||!intrinsic||!endurance||!Number.isSafeInteger(maxStamina)||maxStamina<1||
  (!!active!==!!d.localQiAmplification)||active&&active.channel!=='force')
  throw Error('Actual individual continuous workload reference required');
 // Scale the provisional equal-relative-workload endurance by force
 // relative to the intrinsic reference, not by Qi reserve or rank.
 // Same demand integrated over time; round once at operation completion.
 const workloadNumerator=z.operation*force,workloadDenominator=endurance*intrinsic,
  effort=ceil(workloadNumerator*BigInt(maxStamina),workloadDenominator),
  price=active?BigInt(active.qiSpent):0n,
  upkeep=ceil(price*(z.operation-BASE),BASE);
 if(effort>BigInt(maxStamina)||upkeep>BigInt(Number.MAX_SAFE_INTEGER)-price)
  throw Error('Current calibrated continuous workload or upkeep exceeds supported interval');
 return {origin:ORIGIN,operationElapsed:Q.make('elapsed',z.operation),activationElapsed:Q.make('elapsed',z.activation),
  initialQi: Number(price),upkeepQi:Number(upkeep),totalQi:Number(price+upkeep),
  staminaSpent:Number(effort),maxStamina,workloadNumerator:workloadNumerator.toString(),workloadDenominator:workloadDenominator.toString(),
  ended:true,noPersistentAmplification:true,noQiToMechanicalWorkConversion:true};
}
module.exports=Object.freeze({ORIGIN,interval,plan});
