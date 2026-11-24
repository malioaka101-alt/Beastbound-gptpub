'use strict';
// D14 intrinsic support inside the ORIGINAL ordinary tactical action.
// One actual clear longitudinal rest-to-rest movement, not a skill,
// extra turn, teleport, free energy source or general speed maximum.
const Q=require('./typed-quantity'),Crypto=require('node:crypto');
const T=4000000n,U=1000000n,ORIGIN='candidate-original-intrinsic-local-motion-v2';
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
function reference(physical){
 if(!physical||physical.unresolvedCompatibility?.length||!physical.modelledBaseline||!physical.modelledIntrinsic||
  !physical.supportedIntrinsicRelative||physical.condition?.status!=='ok'||physical.condition.age<3||
  !Number.isInteger(physical.condition.age)||physical.condition.age>120||physical.modelledNotMeasured!==true)
  throw Error('Actual current individual physical movement reference required');
 const keys=['speed','acceleration'],baseline=Object.fromEntries(keys.map(k=>[k,physical.modelledBaseline[k]])),
  relative=Object.fromEntries(keys.map(k=>[k,physical.supportedIntrinsicRelative[k]])),
  model=Object.fromEntries(keys.map(k=>[k,require('./physical-capability').scale(k,baseline[k],relative[k])]));
 if(keys.some(k=>!eq(model[k],physical.modelledIntrinsic[k])))throw Error('Exact original intrinsic movement reference required');
 return {actorId:physical.actorId,age:physical.condition.age,baseline,relative,model,
  anatomyHash:hash(physical.contributions),modelledNotMeasured:true};
}
function supported(g,ref){return ['speed','acceleration'].every(k=>Q.compare(g.required[k],ref.model[k])<=0);}
function resolve(physical,d,intent,enemyAction,separation,extent){
 const g=geometry(d,intent,enemyAction,separation,extent),ref=reference(physical);
 if(!supported(g,ref))throw Error('Selected motion exceeds the supported individual intrinsic model');
 const source={origin:ORIGIN,reference:ref,witnessHash:hash(d.localMovement),direction:intent==='advance'?'toward':'away',
  distance:Q.make('distance',g.travel),elapsed:Q.make('elapsed',g.time),required:g.required,
  noActivePowerOrAdditionalRng:true,noMaximumOrImpactInference:true};
 return {...g,source};
}
function verifyArchived(row,actorId){
 const r=row?.source,result=r?.result,d=r?.witness?.details,w=d?.localMovement,x=result?.intrinsicMovement;
 if(!w)return x===undefined;
 if(!x||x.origin!==ORIGIN||x.reference?.actorId!==actorId||x.reference?.modelledNotMeasured!==true||
  !Number.isInteger(x.reference.age)||x.reference.age<3||x.reference.age>120||!/^([a-f0-9]{64})$/.test(x.reference.anatomyHash)||
  x.witnessHash!==hash(w)||x.noActivePowerOrAdditionalRng!==true||x.noMaximumOrImpactInference!==true)return false;
 const sep=n(d.separation,'distance'),extent=n(d.playerForwardExtent,'distance')+n(d.beastForwardExtent,'distance'),
  g=geometry(d,r.intent,result.enemyAction,sep,extent),ref=x.reference;
 return ['speed','acceleration'].every(k=>eq(ref.model[k],require('./physical-capability').scale(k,ref.baseline[k],ref.relative[k])))&&
  supported(g,ref)&&eq(x.required,g.required)&&eq(x.distance,w.distance)&&eq(x.elapsed,w.elapsed)&&
  x.direction===(r.intent==='advance'?'toward':'away')&&
  eq(result.position.separation,Q.make('distance',g.end))&&eq(result.position.elapsed,Q.add(d.elapsed,w.elapsed))&&
  result.playerCost===1&&result.beastCost===(g.em===0n?0:1)&&result.rngBefore===result.rngAfter&&
  result.playerAction?.check===null&&result.beastAction?.check===null&&
  result.outcomes?.player?.result==='no effect'&&result.outcomes?.beast?.result==='no effect';
}
module.exports=Object.freeze({ORIGIN,demand,geometry,resolve,verifyArchived});
