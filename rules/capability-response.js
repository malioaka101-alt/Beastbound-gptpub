'use strict';
// #189 D04. Pure integer response mathematics, not a stage grant.
// Factors must come from the actual resolved owner, not player parameters.
const Potential=require('./potential-mechanics');
const R=Object.freeze([60,85,120,170,240,330,450,600,750]),E=Object.freeze([120,150,190,240,300,370,450,540,650]);
const WEIGHTS=Object.freeze({
 fineGate:Object.freeze({gateStability:500,meridianBreadth:300,comprehension:200}),
 spellReconstruction:Object.freeze({manaCoreArchitecture:500,comprehension:300,techniqueCreativity:200}),
 concurrentMana:Object.freeze({manaCoreArchitecture:500,techniqueCreativity:300,comprehension:200}),
 soulThread:Object.freeze({soulResilience:500,soulDepth:300,comprehension:200}),
 tissue:Object.freeze({physicalAdaptation:700,evolutionaryPlasticity:300}),
 spatialBearing:Object.freeze({comprehension:500,techniqueCreativity:300,evolutionaryPlasticity:200}),
 traitIntegration:Object.freeze({bloodlineExpression:500,traitIntegration:300,comprehension:200})
});
function integer(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('Invalid '+label);return n;}
function rate(table,score){
 integer(score,1000,9000,'weighted aptitude');
 const i=Math.floor(score/1000)-1,f=score%1000;
 return i===8?table[i]:table[i]+Math.floor((table[i+1]-table[i])*f/1000);
}
function profile(s,kind,actorId='player'){
 if(s?.mechanicsVersion!==2)throw Error('Candidate capability response requires isolated v2');
 if(!Object.hasOwn(WEIGHTS,kind))throw Error('Original response mechanism required');
 if(actorId==='player')require('./character').candidatePhenotype(s); // validates entire existing private foundation
 const weights=WEIGHTS[kind],fields={};let score=0;
 for(const [k,w] of Object.entries(weights)){
  const a=Potential.readForActor(s,k,actorId);
  if(!a.available)throw Error('Actual existing potential evidence required');
  const value=integer(a.score,1,9,'potential');fields[k]=value;score+=value*w;
 }
 return {kind,score,fields,correctionRate:rate(R,score),overheadRate:rate(E,score)};
}
function correction(discrepancy,score,q,n,u){
 integer(discrepancy,0,Number.MAX_SAFE_INTEGER,'source discrepancy');integer(q,0,1000,'work quality');
 integer(n,0,1000,'accessible proportion');integer(u,0,1000,'supported workload');
 return Number(BigInt(discrepancy)*BigInt(rate(R,score))*BigInt(q)*BigInt(n)*BigInt(u)/1000000000000n);
}
function cost(essential,overhead,score,mastery){
 integer(essential,0,Number.MAX_SAFE_INTEGER,'essential work');integer(overhead,0,Number.MAX_SAFE_INTEGER,'avoidable overhead');
 integer(mastery,0,1000,'demonstrated command');
 const total=BigInt(essential)+(BigInt(overhead)*(1000000n-BigInt(rate(E,score)*mastery))+999999n)/1000000n;
 if(total>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Cost exceeds safe source range');
 return Number(total);
}
// First-Gate preparation only. Source units are milli-preparation points,
// NOT anatomical millimetres or actual Gate quality. The original check
// must resolve before response. A genuine full-check solution opens directly.
// Partial adjustment may prepare the gate to 90%, never itself open it.
// Once ready a further successful actual check may complete the gate;
// no repeated fractional convergence or arbitrary calendar threshold.
// This candidate threshold needs genuine anatomy/quality review in P2/P6.
function firstGate(previous,check,score){
 integer(previous,0,2700,'first Gate accumulated preparation');
 integer(check?.progress,0,3,'resolved original check progress');
 if(check.success!==(check.progress>0))throw Error('Inconsistent original check');
 const direct=check.success&&check.progress===3;
 const ready=check.success&&previous>=2700;
 if(direct||ready)return {previous,correction:3000-previous,next:3000,complete:true,reason:direct?'direct-original-solution':'prepared-successful-opening'};
 if(!check.success)return {previous,correction:0,next:previous,complete:false,reason:'no-successful-correction'};
 // Original successful vs strong practice results distinguish work quality.
 // Work confined to one verified accessible Gate; no separate roll or days
 // multiplier. Actual tissue deviations remain the original owner's handling.
 const q=check.progress===2?1000:600;
 const delta=Math.min(2700-previous,Math.max(0,correction(3000-previous,score,q,1000,1000)));
 // A fractional model may not stall forever: <1 milli-unit rounds up only
 // for actual successful work before the finite 90% source readiness threshold.
 const gain=delta===0&&previous<2700?1:delta;
 return {previous,correction:gain,next:previous+gain,complete:false,reason:'partial-gate-preparation'};
}
// Early Meridian preparation in original owner's milli-points. These are
// explicitly provisional preparation measures, not already formed tissue.
// A resolved successful check can finish the small remaining discrepancy;
// no wall-clock multiplier, no added check, no potential ceiling.
function earlyMeridian(previous,length,check,score){
 integer(length,40,72,'original Meridian preparation length');
 if(![40,72].includes(length))throw Error('Unknown original Meridian preparation target');
 const total=length*1000;
 integer(previous,0,total,'original preparation');
 integer(check?.progress,0,3,'resolved original check progress');
 if(check.success!==(check.progress>0))throw Error('Inconsistent original check');
 const left=total-previous,q=[0,600,850,1000][check.progress];
 const gain=!check.success?0:left<=check.progress*1000?left:
  Math.min(left,Math.max(1,correction(left,score,q,1000,1000)));
 return {previous,correction:gain,next:previous+gain,ready:previous+gain===total,
  qualityPermille:q,unit:'milli-preparation-point'};
}
// Candidate Mid/High Gates are not a second rank ladder. The ORIGINAL
// 108-Gate anatomy demands 5 or 8 real preparation points for each
// individually source-identified Gate. Potential changes the quality
// correction per genuinely resolved check, not time alone, Gate quality,
// injuries or an already opened Gate. A fully prepared candidate still
// needs a genuine successful original check; a high-potential exceptional
// attempt cannot magically assert a Middle/High opened structure at zero
// preparation. No automatic opening or calendar gate.
function bandGate(previous,check,score,points){
 if(points!==5&&points!==8)
  throw Error('An original five-point Middle or eight-point High Gate required');
 const total=points*1000,ready=Math.floor(total*9/10);
 integer(previous,0,ready,'original individual band Gate preparation');
 integer(check?.progress,0,3,'resolved original band Gate progress');
 if(check.success!==(check.progress>0))
  throw Error('Inconsistent original resolved Meridian band Gate check');
 if(check.success&&previous>=ready)
  return {previous,correction:total-previous,next:total,complete:true,
   reason:'prepared-successful-original-band-gate'};
 if(!check.success)return {previous,correction:0,next:previous,complete:false,
  reason:'no-successful-pressure-correction'};
 const q=[0,600,850,1000][check.progress],
  change=correction(total-previous,score,q,1000,1000),
  gain=Math.min(ready-previous,Math.max(1,change));
 return {previous,correction:gain,next:previous+gain,complete:false,
  reason:'observed-individual-band-gate-correction'};
}
module.exports=Object.freeze({R,E,WEIGHTS,rate,profile,correction,cost,firstGate,bandGate,earlyMeridian});
