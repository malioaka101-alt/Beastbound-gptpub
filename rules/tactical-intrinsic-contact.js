'use strict';
// Exact local tissue and cue support for original wound/contact owners.
const Q=require('./typed-quantity'),P=require('./physical-capability'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const TOLERANCE='candidate-original-local-intrinsic-resistance-v2',RESPONSE='candidate-original-perceived-cue-response-v2';
function n(q,k){if(q?.kind!==k)throw Error('Exact typed intrinsic contact support required');return Q.validate(q);}
function localTissue(t,ref){
 if(t?.intrinsicLocalTolerance!==true||!prose(t.localCalibration)||!prose(t.contactRegion)||
  t.mortalTimingCalibration!==undefined||n(t.lightWoundReference,'impact-work')<1n)
  throw Error('Actual same-region unrefined local calibration and supported structural tolerance required');
 const {intrinsicLocalTolerance,...base}=t;
 return {...base,lightWoundReference:P.scale('impactTolerance',t.lightWoundReference,ref.relative.impactTolerance)};
}
function tolerance(physical,t){
 const ref=P.intrinsicChannels(physical,['impactTolerance']),tissue=localTissue(t,ref);
 const source={origin:TOLERANCE,reference:ref,witnessHash:hash(t),region:t.contactRegion,
  originalLocalThreshold:t.lightWoundReference,actualLocalThreshold:tissue.lightWoundReference,
  noActivePowerOrWholeBodyImmunity:true};
 return {tissue,source};
}
function responseLaw(z,ref){
 const w=z?.playerResponse;
 if(!w||Object.keys(w).sort().join('|')!=='actualCuePerceived|cueAt|cueObservation|executionInterval|executionObservation|responseLatency'||
  w.actualCuePerceived!==true||!prose(w.cueObservation)||!prose(w.executionObservation))
  throw Error('Actually perceived cue and separately supported execution interval required');
 const cue=n(w.cueAt,'elapsed'),latency=n(w.responseLatency,'elapsed'),execution=n(w.executionInterval,'elapsed'),
  contact=n(z.playerContactAt,'elapsed'),opponent=n(z.beastContactAt,'elapsed');
 if(latency<n(ref.model.latency,'elapsed')||!execution||cue>=opponent||cue+latency+execution!==contact||contact>4000000n||
  ![1000000n,2000000n].includes(opponent))
  throw Error('Observed cue, current intrinsic response latency or actual execution timing is unsupported');
 return {cueAt:w.cueAt,responseLatency:w.responseLatency,executionInterval:w.executionInterval,contactAt:z.playerContactAt};
}
function response(physical,z){
 const ref=P.intrinsicChannels(physical,['latency']),timing=responseLaw(z,ref);
 return {origin:RESPONSE,reference:ref,witnessHash:hash(z.playerResponse),...timing,noExtraActionOrAutomaticHit:true};
}
function verifyArchived(row,actorId){
 const r=row?.source,d=r?.witness?.details,result=r?.result,t=d?.beastAction?.targetTissue,x=result?.supportedWork?.playerIntrinsicTolerance,
  z=d?.contactSchedule,y=result?.intrinsicResponse;
 if(t?.intrinsicLocalTolerance!==undefined||x!==undefined){
  if(!x||x.origin!==TOLERANCE||!P.verifyIntrinsicChannels(x.reference,actorId,['impactTolerance'])||
   t?.intrinsicLocalTolerance!==true||x.witnessHash!==hash(t)||x.region!==t.contactRegion||
   !eq(x.originalLocalThreshold,t.lightWoundReference)||x.noActivePowerOrWholeBodyImmunity!==true||
   !eq(x.actualLocalThreshold,localTissue(t,x.reference).lightWoundReference))return false;
 }
 if(z?.playerResponse!==undefined||y!==undefined){
  if(!y||y.origin!==RESPONSE||!P.verifyIntrinsicChannels(y.reference,actorId,['latency'])||
   !z?.playerResponse||y.witnessHash!==hash(z.playerResponse)||y.noExtraActionOrAutomaticHit!==true)return false;
  const timing=responseLaw(z,y.reference);
  if(Object.keys(timing).some(k=>!eq(timing[k],y[k]))||
   !eq(result.contactAt,n(z.playerContactAt,'elapsed')<n(z.beastContactAt,'elapsed')?z.playerContactAt:z.beastContactAt)||
   !Array.isArray(result.eventSequence)||result.eventSequence.length!==2||
   result.eventSequence.some(v=>!['player','beast'].includes(v.actor)||!eq(v.at,z[v.actor+'ContactAt']))||
   new Set(result.eventSequence.map(v=>v.actor)).size!==2||
   n(result.eventSequence[0].at,'elapsed')>n(result.eventSequence[1].at,'elapsed'))return false;
 }
 return true;
}
module.exports=Object.freeze({TOLERANCE,RESPONSE,tolerance,response,verifyArchived});
