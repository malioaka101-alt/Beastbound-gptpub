'use strict';
// Prospective XIV: bounded biological light, not a spell, a damage
// conversion, perfect night vision, or a universal temperature law.
const Q=require('./typed-quantity'),P=require('./congenital-phenotype');
const ALLOTMENT=30000n,WINDOW=360,ASSIMILATION=30,RATE=1000n,HEAT=750n,MAX_MINUTES=30;
const amount=n=>Q.make('impact-work',n),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function eligible(p){return P.lanternBlood(p)&&p.loci.filter(x=>x.expression==='expressed').length===1;}
function budget(meals,minute,spent,through=minute){
 const meal=meals.findLast(r=>r.source.finished+ASSIMILATION<=minute);
 const age=meal?through-meal.source.finished:WINDOW;
 const cap=ALLOTMENT*BigInt(Math.max(0,WINDOW-age))/BigInt(WINDOW-ASSIMILATION);
 const used=meal?spent.get(meal.seal)||0n:0n;
 return {mealSeal:meal?.seal??null,remaining:cap>used?cap-used:0n};
}
function sightline(line){
 if(!line||Object.keys(line).sort().join('|')!=='distance|opaqueBarrier|surfaceObservation'||
  line.distance?.kind!=='distance'||typeof line.opaqueBarrier!=='boolean'||!prose(line.surfaceObservation))
  throw Error('Actual local Lantern-Blood light path required');
 const distance=Q.validate(line.distance);
 if(distance<=0n)throw Error('Actual positive sightline required');
 return distance<=3000n&&!line.opaqueBarrier;
}
function sight(d){return sightline(d?.localSightline);}
function solve(b,heat,d,minutes){
 if(!Number.isSafeInteger(minutes)||minutes<1||minutes>MAX_MINUTES||
  !['dark','dim','lit'].includes(d.ambientLight)||!['exposed','covered'].includes(d.emissionSurface)||
  !prose(d.actualLuminousTissueObservation)||!prose(d.actualLocalLightingObservation)||
  d.actualMetabolicAndThermalSupport!==true||d.noHiddenTargetsOrAutomaticDetection!==true)
  throw Error('Actual supported luminous tissue and bounded local lighting interval required');
 const clear=sight(d),spent=RATE*BigInt(minutes),generated=HEAT*BigInt(minutes);
 // Reserve the whole emission against the same meal's decaying support
 // at the end; no future food or unconsumed substrate is borrowed.
 if(spent>b.remaining||generated>b.headroom)
  throw Error('Actual luminous substrate or thermal headroom insufficient');
 const exposed=d.emissionSurface==='exposed',help=exposed&&clear&&d.ambientLight!=='lit';
 // A witnessed outward path establishes optical exposure, not what an
 // independently acting observer notices, believes or chooses to do.
 const observerPath=d.witnessedOutwardSightline===undefined?null:sightline(d.witnessedOutwardSightline);
 return {substrateSpent:amount(spent),additionalHeat:amount(generated),emittedLight:amount(spent-generated),
  usableLocalIllumination:help,localSightModifier:help?2:0,
  visibleSignature:exposed,outwardVisibilitySupported:observerPath===null?null:exposed&&observerPath,maximumSupportedSightDistance:Q.make('distance',3000n),
  noHiddenTargetDetection:true,noAutomaticObserverReaction:true};
}
module.exports=Object.freeze({ALLOTMENT,WINDOW,ASSIMILATION,RATE,HEAT,MAX_MINUTES,eligible,budget,sight,solve});
