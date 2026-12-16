'use strict';
// Shared ORIGINAL Stage IV Dantian Sea arithmetic from the existing
// rules/disciplines.js:seaWork, NOT a second Meridian ladder.
// Both the actual player and each source-verified independent human use the
// same 108-Gate record, per-attempt DC, costs, growth and mature sea profile.
const Build=require('./build');
const METHODS=Object.freeze(['compression','circulation','stabilisation','integrated']);
const originalBaselineStability=95; // engine.js:newGame player Meridian baseline
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function qualities(gates){
 const {verifiedGates}=require('./meridian-shared-original-gates');
 const x=verifiedGates(gates);
 if(gates.length!==108)
  throw Error('Actual original 108 individually opened Gates are required for Stage IV');
 return {perfect:x.Perfect,sound:x.Sound,flawed:x.Flawed};
}
function working({perfect,flawed,foundationQuality,stability,minutes=120}={},state=null,actorId='player'){
 if(!int(perfect,0,108)||!int(flawed,0,108)||
  perfect+flawed>108||!['Perfect','Firm','Sound','Thin','Cracked']
   .includes(foundationQuality)||
  !int(stability,1,100)||!int(minutes,15,480))
  throw Error('Only an original verified Gate/physiology profile can attempt the Dantian Sea');
 const actualDC=21+Math.floor(flawed/18)+(stability<70?2:0),
  foundationBonus=foundationQuality==='Perfect'?2:
   foundationQuality==='Firm'?1:0,
  gateBonus=Math.min(2,Math.floor(perfect/36));
 const ordinary={actualDC,foundationBonus,gateBonus,qiSpent:8,
  staminaSpent:Math.ceil(minutes/120),
  requiredPoints:5,minutes,source:'rules/disciplines.js:seaWork'};
 return deepBasinActor(state,actorId)?deepBasinFormationWork(ordinary):ordinary;
}
function progress(degree,coreProgress){
 if(!int(coreProgress,0,100))throw Error('Actual original Core check progress required');
 return degree==='exceptional'?5:coreProgress;
}
function formation({perfect,flawed,stability,profileExtra}={},state=null,actorId='player'){
 if(!int(perfect,0,108)||!int(flawed,0,108)||perfect+flawed>108||
  !int(stability,1,100))
  throw Error('Actual original Gate qualities and current circulation stability required');
 const purity=Math.max(1,Math.min(9,3+Math.floor(perfect/36)-
  Math.floor(flawed/27))),
  density=Math.max(1,Math.min(9,3+Math.floor(perfect/27)-
  Math.floor(flawed/36))),
  gatesSound=108-perfect-flawed,
  profile=Build.meridianProfile(4,{meridians:12,gatesP:perfect,
   gatesS:gatesSound,gatesF:flawed,seaRings:1,
   ...(profileExtra||{})});
 return {purity,density,profile:containmentFor(state,actorId,profile),
  originalSource:'rules/disciplines.js:seaWork'};
}
// D08 Deep-Basin candidate calibration. Not a second reserve, stage or
// action owner. Do not activate expression until every original live and
// historical reserve owner consumes this same law. Inputs are internal
// original-owner quantities, never a player supplied phenotype or profile.
const DEEP_BASIN=Object.freeze({capacityNumerator:3,capacityDenominator:2,
 intakeNumerator:2,intakeDenominator:3,maintenanceNumerator:3,maintenanceDenominator:2,
 leakageNumerator:1,leakageDenominator:2,formationExtraDC:2});
const bounded=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
function ceilRatio(n,num,den){return Math.floor((n*num+den-1)/den);}
function deepBasinProfile(ordinary){
 if(!ordinary||!int(ordinary.stage,4,9)||!bounded(ordinary.qi)||ordinary.qi===0||
  !bounded(ordinary.flow)||ordinary.flow<2||!bounded(ordinary.recovery))
  throw Error('Actual completed original Meridian containment profile required');
 // The entire ordinary earned profile survives, including outward
 // flow and all independently earned reinforcement/burst costs.
 // More capacity does NOT mean faster intake, larger attacks or current Qi.
 return {...structuredClone(ordinary),qi:Math.floor(ordinary.qi*DEEP_BASIN.capacityNumerator/DEEP_BASIN.capacityDenominator)};
}
function deepBasinFormationWork(ordinary){
 if(!ordinary||ordinary.source!=='rules/disciplines.js:seaWork'||ordinary.qiSpent!==8||
  !int(ordinary.actualDC,21,29)||!int(ordinary.minutes,15,480)||
  ordinary.staminaSpent!==Math.ceil(ordinary.minutes/120)||ordinary.requiredPoints!==5)
  throw Error('Actual original Dantian formation plan required');
 // Additional containment requires actual compression and maintenance.
 // No calendar lock, extra check, free preparation or second energy pool.
 return {...structuredClone(ordinary),actualDC:ordinary.actualDC+DEEP_BASIN.formationExtraDC,
  qiSpent:ceilRatio(ordinary.qiSpent,DEEP_BASIN.maintenanceNumerator,DEEP_BASIN.maintenanceDenominator)};
}
function deepBasinTransfer(input){
 // Single source-owned interval. Ordinary input is the genuine applicable
 // amount for the original event, not time inferred from reserve size.
 if(!input||!['intake','leakage','maintenance'].includes(input.kind)||
  Object.keys(input).sort().join('|')!==(input.kind==='intake'?
   'availableQi|capacity|currentQi|kind|ordinaryAmount':'capacity|currentQi|kind|ordinaryAmount')||
  !bounded(input.capacity)||input.capacity===0||!bounded(input.currentQi)||input.currentQi>input.capacity||
  !bounded(input.ordinaryAmount)||input.kind==='intake'&&!bounded(input.availableQi))
  throw Error('Actual bounded single Qi transfer and current containment required');
 const {kind,capacity,currentQi,ordinaryAmount}=input;
 let paid,limit,after;
 if(kind==='intake'){
  limit=Math.floor(ordinaryAmount*DEEP_BASIN.intakeNumerator/DEEP_BASIN.intakeDenominator);
  paid=Math.min(limit,input.availableQi,capacity-currentQi);after=currentQi+paid;
 }else if(kind==='leakage'){
  // Round up a nonzero actual loss; no free fractional immunity.
  limit=ceilRatio(ordinaryAmount,DEEP_BASIN.leakageNumerator,DEEP_BASIN.leakageDenominator);
  paid=Math.min(limit,currentQi);after=currentQi-paid;
 }else{
  limit=ceilRatio(ordinaryAmount,DEEP_BASIN.maintenanceNumerator,DEEP_BASIN.maintenanceDenominator);
  if(currentQi<limit)throw Error('Actual Deep-Basin maintenance Qi insufficient');
  paid=limit;after=currentQi-paid;
 }
 return {kind,before:currentQi,after,amount:paid,limit,capacity,
  ...(kind==='intake'?{sourceRemaining:input.availableQi-paid}:{})};
}
// Immutable identity, never caller-provided genetic flags. Catalogue VII
// is admitted for fresh isolated candidates only. VIII's exact pair
// preserves the original lower containment and permits only separated
// middle/high congenital returns. Other mixed anatomy remains blocked.
function deepBasinActor(s,actorId='player'){
 if(s?.mechanicsVersion!==2)return false;
 const isPlayer=actorId==='player'||actorId===s.player?.capabilityProfile?.grouped?.source?.actorId,
  person=!isPlayer&&typeof actorId==='string'&&/^emergent:person_[0-9]+$/.test(actorId)?
   s.table?.realm?.emergentPeople?.people?.[actorId.slice(9)]:null,
  version=isPlayer?s.campaign?.constitutionCatalogueVersion:person?.birthSource?.constitutionCatalogueVersion;
 if(version===undefined||version===null||Number.isInteger(version)&&version<7)return false;
 if(!require('./congenital-origins').supportsCatalogue(version,7))
  throw Error('Unsupported Deep-Basin constitutional source catalogue');
 const p=require('./congenital-phenotype').actorProfile(s,actorId);
 if(!p||p.source?.calibrationVersion!==version||!Array.isArray(p.loci))
  throw Error('Original verified Deep-Basin constitutional source required');
 const expressed=p.loci.filter(x=>x.expression==='expressed');
 if(!expressed.some(x=>x.templateId==='deep-basin-dantian'))return false;
 if(expressed.length!==1&&!(version===8&&require('./meridian-thousand-current').anatomyMode(p)==='deep-basin-shared'))
  throw Error('Mixed Deep-Basin anatomy requires original physiological reconciliation');
 return true;
}
function containmentFor(s,actorId,ordinary){
 // Only after an actual earned Stage IV or successor formation; a birth
 // cannot itself open Gates or set a reserve. Retain candidate minimum flow.
 return deepBasinActor(s,actorId)?
  deepBasinProfile({...ordinary,flow:Math.max(2,ordinary.flow)}):ordinary;
}
function nightRestored(s,actorId,currentQi,capacity,ordinaryAmount=10){
 if(!deepBasinActor(s,actorId))return Math.min(ordinaryAmount,capacity-currentQi);
 if(capacity===0&&currentQi===0)return 0;
 // Actual completed original night, not passive calendar regeneration.
 // The original offered amount is the sole available recovery source.
 return deepBasinTransfer({kind:'intake',currentQi,capacity,ordinaryAmount,availableQi:ordinaryAmount}).amount;
}
// Catalogue VII candidate containment return protocol. Only an actual
// severe failed, bounded Sea draw-and-return check loses extra stored Qi.
// This is not the exercise cost, damage, ordinary pressure loss, or a
// passive calendar event. Both actor owners derive it after the original
// check, from the same actual pressure, original paid reserve and scope.
// Historical catalogue I–VI receives no receipt or change.
function containmentLeak(s,actorId,scope,pressure,check,before,spent){
 if(s?.mechanicsVersion!==2||scope?.application!=='sea')return undefined;
 const player=actorId==='player'||actorId===s.player?.capabilityProfile?.grouped?.source?.actorId,
  version=player?s.campaign?.constitutionCatalogueVersion:s.table?.realm?.emergentPeople?.people?.[actorId?.slice(9)]?.birthSource?.constitutionCatalogueVersion;
 if(!Number.isInteger(version)||version<7)return undefined;
 const deep=deepBasinActor(s,actorId);
 if(!Array.isArray(scope.sourceSeals)||scope.sourceSeals.length!==109||!int(pressure,1,3)||
  !bounded(before)||!bounded(spent)||before<spent)throw Error('Actual bounded Sea return source and paid reserve required');
 // A refusal is not an attempted return. No new receipt or cost.
 if(!check)return undefined;
 const remaining=before-spent,ordinary=check.degree==='severe failure'?pressure:0,
  loss=Math.min(remaining,deep?ceilRatio(ordinary,DEEP_BASIN.leakageNumerator,DEEP_BASIN.leakageDenominator):ordinary);
 return {origin:'candidate-sea-failed-return-containment-v1',formationSeal:scope.sourceSeals[0],pressure,
  ordinaryLoss:ordinary,actualLoss:loss,afterExercise:remaining,afterReturn:remaining-loss};
}
module.exports={METHODS,originalBaselineStability,qualities,working,progress,formation,
 DEEP_BASIN,deepBasinProfile,deepBasinFormationWork,deepBasinTransfer,deepBasinActor,containmentFor,nightRestored,containmentLeak};
