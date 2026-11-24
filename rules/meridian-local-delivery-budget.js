'use strict';
// Explicit candidate temporal law for the existing integrated local forms.
// Original Build.flow is an index, not Qi/s. Anchor each form at its own
// actual activation price over the already supported one-second local
// contact/locomotion interval at its native formed profile. This is a
// provisional calibration, NOT a global resource conversion or a new
// permanent limit. One packet is the existing price, not an extra debit.
const Q=require('./typed-quantity');
const VERSION='candidate-integrated-local-delivery-v1',
 U=1000000n,forms=Object.freeze({
 physique_sustained_reinforcement:Object.freeze({price:15,referenceFlow:20}),
 domain_sustained_reinforcement:Object.freeze({price:22,referenceFlow:25})
 });
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function budget(id,flow,window){
 const f=forms[id];
 if(!f||!Number.isSafeInteger(flow)||flow<f.referenceFlow||
  window?.kind!=='elapsed'||Q.validate(window)<=0n)
  throw Error('Actual original integrated circulation profile and positive delivery interval required');
 const time=Q.validate(window),rateNum=BigInt(f.price)*BigInt(flow),rateDen=BigInt(f.referenceFlow),
  available=rateNum*time,required=BigInt(f.price)*rateDen*U;
 // exact rational comparisons: do not round a short interval into success.
 if(available<required)throw Error('Current calibrated delivery cannot support this release interval; a different release law or preparation needs its original owner');
 return {version:VERSION,techniqueId:id,flowIndex:flow,referenceFlowIndex:f.referenceFlow,
  rateNumerator:rateNum.toString(),rateDenominator:rateDen.toString(),rateUnit:'candidate-qi-packet-units-per-second',
  deliveryWindow:window,packetUnits:f.price,
  minimumWindow:Q.make('elapsed',(required+rateNum-1n)/rateNum),
  availablePacketUnitsFloor:(available/(rateDen*U)).toString(),
  paidOnceNotAdditionalDebit:true,noUniversalFlowConversionOrPrecharge:true};
}
function window(d,channel){
 // Existing stationary contact occurs at one second, not at the end of
 // the four-second action. Movement support is continuous over its actual
 // chosen rest-to-rest interval. No invented earlier charging window.
 return channel==='movement'?(d.localJourney?.activationElapsed??d.localBallistic?.launchElapsed??d.localMovement?.elapsed):d.localSustained?.activationElapsed??d.localExertion?.elapsed??Q.make('elapsed',U);
}
function verify(x,id,flow,d,channel){
 return eq(x,budget(id,flow,window(d,channel)));
}
module.exports=Object.freeze({VERSION,budget,window,verify});
