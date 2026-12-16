'use strict';
// D14 intrinsic support inside the ORIGINAL ordinary tactical action.
// One actual clear longitudinal rest-to-rest movement, not a skill,
// extra turn, teleport, free energy source or general speed maximum.
const Q=require('./typed-quantity'),Crypto=require('node:crypto');
const T=4000000n,U=1000000n,ORIGIN='candidate-original-intrinsic-local-motion-v2',ACTIVE_ORIGIN='candidate-original-paid-local-motion-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function n(q,k){if(q?.kind!==k)throw Error('Exact typed local movement required');return Q.validate(q);}
const ceil=(a,b)=>(a+b-1n)/b;
function demand(distance,elapsed){
 const d=n(distance,'distance'),t=n(elapsed,'elapsed');
 if(!d||!t)throw Error('Positive actual displacement and elapsed interval required');
 return {speed:Q.make('speed',ceil(2n*d*U,t)),acceleration:Q.make('acceleration',ceil(4n*d*U*U,t*t))};
}
function geometry(d,intent,enemyAction,separation,extent){
 const w=d?.localMovement;
 if(!['advance','withdraw'].includes(intent)||!w||Object.keys(w).sort().join('|')!=='clearPathObservation|distance|elapsed|footingAndBrakingObservation|unassistedRestToRest'||
  !prose(w.clearPathObservation)||!prose(w.footingAndBrakingObservation)||w.unassistedRestToRest!==true||
  !['hold','exhausted','approach','retreat'].includes(enemyAction))
  throw Error('Local motion requires actual clear movement support; unresolved moving contact needs its original contact owner');
 const travel=n(w.distance,'distance'),time=n(w.elapsed,'elapsed'),em=enemyAction==='retreat'?1000n:enemyAction==='approach'?-1000n:0n;
 // If both independently move, use the existing common 4-second interval.
 // A stationary opponent permits an earlier actual decision boundary.
 // Never shorten another actor's committed movement or pretend attack timing.
 if(time>T||em!==0n&&time!==T)
  throw Error('Unresolved different-duration independent trajectories; not an individual speed limit');
 const pm=intent==='advance'?-travel:travel,end=separation+pm+em;
 // Both trajectories have the same normalized triangular shape when
 // moving together, hence endpoints bound the full separation.
 if(end<extent||end>45000n)throw Error('Local lane ends in contact or outside this scene; continuation requires its own geometry');
 const scope=d.standardScope;
 if(scope?.untilContextChanges===true&&(end<n(scope.minSeparation,'distance')||end>n(scope.maxSeparation,'distance')))
  throw Error('Movement leaves the currently established clear-lane scope');
 return {pm,em,time,travel,end,required:demand(w.distance,w.elapsed)};
}
function reference(physical){return require('./physical-capability').intrinsicChannels(physical,['speed','acceleration']);}
function supported(g,ref){return ['speed','acceleration'].every(k=>Q.compare(g.required[k],ref.model[k])<=0);}
function resolve(physical,d,intent,enemyAction,separation,extent,amplification=null){
 const g=geometry(d,intent,enemyAction,separation,extent),ref=reference(physical);
 const active=amplification!==null;
 if(active&&(amplification.channel!=='movement'||!eq(amplification.reference,ref)||g.end<=extent))throw Error('Paid motion needs its original supported clear-lane application');
 if(!supported(g,active?{model:amplification.amplified}:ref))throw Error('Selected motion exceeds the supported individual '+(active?'amplified':'intrinsic')+' model');
 const source={origin:active?ACTIVE_ORIGIN:ORIGIN,reference:ref,witnessHash:hash(d.localMovement),direction:intent==='advance'?'toward':'away',
  distance:Q.make('distance',g.travel),elapsed:Q.make('elapsed',g.time),required:g.required,
  ...(active?{amplificationHash:hash(amplification),noAdditionalRng:true}:{noActivePowerOrAdditionalRng:true}),noMaximumOrImpactInference:true};
 return {...g,source};
}
function verifyArchived(row,actorId){
 const r=row?.source,result=r?.result,d=r?.witness?.details,w=d?.localMovement,x=result?.intrinsicMovement;
 if(!w)return x===undefined;
 const active=result.localQiAmplification?.channel==='movement',amp=result.localQiAmplification;
 if(!x||x.origin!==(active?ACTIVE_ORIGIN:ORIGIN)||!require('./physical-capability').verifyIntrinsicChannels(x.reference,actorId,['speed','acceleration'])||
  x.witnessHash!==hash(w)||x.noMaximumOrImpactInference!==true||
  (active?(x.noAdditionalRng!==true||x.amplificationHash!==hash(amp)||!eq(x.reference,amp.reference)):x.noActivePowerOrAdditionalRng!==true))return false;
 const sep=n(d.separation,'distance'),extent=n(d.playerForwardExtent,'distance')+n(d.beastForwardExtent,'distance'),
  g=geometry(d,r.intent,result.enemyAction,sep,extent),ref=x.reference;
 return (!active||g.end>extent)&&supported(g,active?{model:amp.amplified}:ref)&&eq(x.required,g.required)&&eq(x.distance,w.distance)&&eq(x.elapsed,w.elapsed)&&
  x.direction===(r.intent==='advance'?'toward':'away')&&
  eq(result.position.separation,Q.make('distance',g.end))&&eq(result.position.elapsed,Q.add(d.elapsed,w.elapsed))&&
  result.playerCost===1&&result.beastCost===(g.em===0n?0:1)&&result.rngBefore===result.rngAfter&&
  result.playerAction?.check===null&&result.beastAction?.check===null&&
  result.outcomes?.player?.result==='no effect'&&result.outcomes?.beast?.result==='no effect';
}
module.exports=Object.freeze({ORIGIN,ACTIVE_ORIGIN,demand,geometry,resolve,verifyArchived});
