'use strict';
// Optional, single original contact action preparation. No retained
// state across actions, extra magnitude, universal compression factor,
// or energy-to-damage conversion. Source-specific candidate calibration.
const Q=require('./typed-quantity');
const ORIGIN='candidate-original-prepared-contact-burst-v1',U=1000000n,T=4000000n,
 specs=Object.freeze({
 dantian_sea_contact_burst:Object.freeze({price:12,referenceFlow:10,minFlow:6}),
 physique_contact_burst:Object.freeze({price:30,referenceFlow:20,minFlow:6}),
 constitution_contact_burst:Object.freeze({price:60,referenceFlow:30,minFlow:6})
 }),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function n(q){if(q?.kind!=='elapsed')throw Error('Exact charged release interval required');return Q.validate(q);}
function historicalFlow(original,minute){
 const f=[original.earnedConstitution?.formed,original.earnedDomain?.formed,original.earnedPhysique?.formed,
  original.earnedIntent?.formed,original.earnedWeb?.formed,original.earnedSea].find(x=>x&&x.completedMinute<=minute);
 if(!Number.isSafeInteger(f?.profile?.flow)||f.profile.flow<6)throw Error('Actual historical formed burst flow required');
 return f.profile.flow;
}
function plan(id,flow,w){
 const p=specs[id];
 if(!p||!Number.isSafeInteger(flow)||flow<p.minFlow||!w||
  Object.keys(w).sort().join('|')!=='actualCompressionAndPressureSupportObservation|actualContainedRetentionObservation|actualReleaseAndContactObservation|noExtraMagnitudeOrSecondTechnique|preparationElapsed|releaseElapsed|retentionElapsed'||
  !prose(w.actualCompressionAndPressureSupportObservation)||!prose(w.actualContainedRetentionObservation)||
  !prose(w.actualReleaseAndContactObservation)||w.noExtraMagnitudeOrSecondTechnique!==true)
  throw Error('Actual supported prepared burst compression, retention and contact required');
 const prep=n(w.preparationElapsed),hold=n(w.retentionElapsed),release=n(w.releaseElapsed),
  rate=BigInt(p.price)*BigInt(flow),den=BigInt(p.referenceFlow),need=BigInt(p.price)*den*U;
 if(!prep||!release||prep+hold+release>T||rate*prep<need)
  throw Error('Actual preparation delivery or local contact interval insufficient');
 // A compressed packet is released once, no more than the original
 // carrier's authored magnitude. Its faster release is supported by the
 // independently witnessed containment and release path, not by waiting.
 return {origin:ORIGIN,techniqueId:id,flowIndex:flow,referenceFlowIndex:p.referenceFlow,
  preparationElapsed:w.preparationElapsed,retentionElapsed:w.retentionElapsed,releaseElapsed:w.releaseElapsed,
  minimumPreparation:Q.make('elapsed',(need+rate-1n)/rate),packetQi:p.price,
  releaseCompletedAt:Q.make('elapsed',prep+hold+release),unspentRetainedQiAfter:0,
  noAdditionalMagnitude:true,noPersistentCharge:true};
}
function verify(id,flow,w,record){return eq(record,plan(id,flow,w));}
module.exports=Object.freeze({ORIGIN,historicalFlow,plan,verify});
