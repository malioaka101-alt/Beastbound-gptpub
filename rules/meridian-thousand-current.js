'use strict';
// D08 Thousand-Current staged first functional slice. The congenital
// anatomy is fixed, distinct from original Gates, Web routes or a reserve.
// Only original witnessed and source-owned private circulation call scope/plan.
// No action, RNG, extra time, mutation, or independent resource account here.
const MAP='thousand-current-map',PARALLEL='thousand-current-parallel',PRIVATE='source-owned-private-thousand-current-v1';
const BRANCHES=Object.freeze({
 lower:Object.freeze({gates:Object.freeze([1,2]),tissue:'lower-paired-return-fibres'}),
 middle:Object.freeze({gates:Object.freeze([37,38]),tissue:'middle-paired-return-fibres'}),
 high:Object.freeze({gates:Object.freeze([73,74]),tissue:'high-paired-return-fibres'})
});
const LIMITS=Object.freeze({branchPressure:2,parallelBranches:2,heatLimit:18,coolingMinutesPerUnit:30});
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 seal=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const applicable=a=>a===MAP||a===PARALLEL;
function demands(d,privateMode=false){
 if(!applicable(d?.application)||!Array.isArray(d.branchDemands)||d.branchDemands.length!==(d.application===MAP?1:LIMITS.parallelBranches)||
  !d.branchDemands.every(x=>x&&Object.keys(x).sort().join('|')==='branch|pressure'&&Object.hasOwn(BRANCHES,x.branch)&&int(x.pressure,1,LIMITS.branchPressure))||
  new Set(d.branchDemands.map(x=>x.branch)).size!==d.branchDemands.length||
  !eq(d.branchDemands.map(x=>x.branch),d.branchDemands.map(x=>x.branch).sort())||
  d.pressure!==Math.max(...d.branchDemands.map(x=>x.pressure))||
  d.pressureSequence!==undefined||d.compoundReturnDemonstration!==undefined||
  d.noNewGateOrReserve!==true||d.noExternalEffect!==true)return null;
 if(privateMode){
  // Proposed internal work from the existing daily activity owner, never
  // fabricated eyewitness prose, caller-selected result or extra action.
  if(d.protocol!==PRIVATE||Object.keys(d).sort().join('|')!==
   'application|branchDemands|noExternalEffect|noNewGateOrReserve|pressure|protocol')return null;
 }else if(d.protocol===PRIVATE||!prose(d.actualLocalThermalObservation)||
  !prose(d.application===MAP?d.actualBranchMappingObservation:d.actualSimultaneousBranchObservation))return null;
 return d.branchDemands;
}
// Exact candidate VIII compatibility: distinct upper/middle return
// branches may coexist with the enlarged LOWER containment. The lower
// congenital branch is unresolved because the tissue interfaces overlap.
// No general mixed-phenotype permission, multiplication or free pathway.
function anatomyMode(phenotype){
 if(!(phenotype?.source?.calibrationVersion>=8)||!seal(phenotype.seal)||!Array.isArray(phenotype.loci))return null;
 const ids=phenotype.loci.filter(x=>x.expression==='expressed').map(x=>x.templateId).sort();
 if(eq(ids,['thousand-current-meridian']))return 'isolated';
 if(eq(ids,['deep-basin-dantian','thousand-current-meridian']))return 'deep-basin-shared';
 return null;
}
// Scope contains immutable anatomical identity and actual opened endpoint
// sources. All 108 standard Gates must already be earned; no new Gate or
// ordinary Web route is constructed by expressing this constitution.
function scope(phenotype,d,gateProof,privateMode=false){
 const loads=demands(d,privateMode),mode=anatomyMode(phenotype);
 if(!loads||!mode||mode==='deep-basin-shared'&&loads.some(x=>x.branch==='lower'))return null;
 const final=gateProof(108);
 if(!final||final.gate!==108||final.quality==='Flawed'||!seal(final.sourceSeals?.[0]))return null;
 const branches=loads.map(({branch})=>{
  const b=BRANCHES[branch],gs=b.gates.map(gateProof);
  if(gs.some((g,i)=>!g||g.gate!==b.gates[i]||!['Perfect','Sound'].includes(g.quality)||!seal(g.sourceSeals?.[0])||!int(g.baseDC,1,100)))return null;
  return {branch,tissue:b.tissue,gates:[...b.gates],gateSeals:gs.map(g=>g.sourceSeals[0]),baseDC:Math.max(...gs.map(g=>g.baseDC))};
 });
 if(branches.some(x=>!x))return null;
 const sources=[phenotype.seal,final.sourceSeals[0],...branches.flatMap(x=>x.gateSeals)];
 if(new Set(sources).size!==sources.length)return null;
 return {application:d.application,branches,phenotypeSeal:phenotype.seal,sourceSeals:sources,
  ...(mode==='deep-basin-shared'?{anatomyMode:mode}:{}),baseDC:Math.max(...branches.map(x=>x.baseDC))+(d.application===MAP?2:4)};
}
// Latest accepted failed relevant exercise invalidates that branch's
// mapping support until a new successful individual map. A refusal never
// changes mapping, reserve or heat. No passive proficiency from time.
function mapped(history,scope,branch,pressure,minute){
 for(const row of history.slice().reverse()){
  const q=row.source,a=q.scope;
  if(!q.accepted||q.completedMinute>minute||a?.phenotypeSeal!==scope.phenotypeSeal||!applicable(a.application)||
   !a.branches?.some(x=>eq(x,branch)))continue;
  if(!q.check?.success)return null;
  if(a.application!==MAP)continue;
  const d=q.privateExercise??q.witness?.details;
  if(demands(d,q.privateExercise!==undefined)?.[0]?.pressure>=pressure&&seal(row.seal))return row.seal;
 }
 return null;
}
// Candidate physiological headroom is derived from the original actor's
// actual stamina after paying the proposed exercise, not a witness claim,
// innate potential, stage or a second resource. This is a local safety
// calibration, not a temperature, nutrition or systemic thermodynamic law.
function thermalLimit(staminaBefore,maxStamina,spent){
 if(!int(maxStamina,1,100000)||!int(staminaBefore,0,maxStamina)||!int(spent,1,2)||staminaBefore<spent)return null;
 const remaining=staminaBefore-spent;
 return remaining*2>=maxStamina?18:remaining*4>=maxStamina?12:6;
}
// Heat is a provisional dimensionless additional local burden, NOT body
// temperature, calories or joules. It is derived from accepted original
// receipts, with bounded cooling over elapsed intervals between exercises.
// No independent clock, healing or credit for refusing an exercise.
function heatAt(history,phenotypeSeal,minute,combat=[]){
 let heat=0,last=0;
 // Closed encounter heat shares the original local thermal burden.
 // Conservative candidate: no cooling inside a tactical interval.
 const episodes=[...history.filter(row=>row.source.accepted&&row.source.scope?.phenotypeSeal===phenotypeSeal&&applicable(row.source.scope.application)).map(row=>({row,start:row.source.startMinute,combat:false})),
  ...combat.filter(x=>x.phenotypeSeal===phenotypeSeal).map(x=>({row:x,start:x.startMinute,combat:true}))].sort((a,b)=>a.start-b.start||Number(b.combat)-Number(a.combat));
 for(const item of episodes){
  if(item.combat){
   const q=item.row;
   if(!int(q.startMinute,last,minute)||!int(q.completedMinute,q.startMinute,minute))throw Error('Original Thousand-Current combat heat chronology required');
   const before=Math.max(0,heat-Math.floor((q.startMinute-last)/LIMITS.coolingMinutesPerUnit));
   if(before!==q.heatBefore||!int(q.heatAfter,before,LIMITS.heatLimit))throw Error('Original Thousand-Current combat thermal source differs');
   heat=q.heatAfter;last=q.completedMinute;continue;
  }
  const q=item.row.source;
  if(!int(q.startMinute,last,minute)||!int(q.completedMinute,q.startMinute+15,minute)||
   q.completedMinute!==q.startMinute+15)throw Error('Original Thousand-Current heat chronology required');
  const before=Math.max(0,heat-Math.floor((q.startMinute-last)/LIMITS.coolingMinutesPerUnit));
  const loads=demands(q.privateExercise??q.witness?.details,q.privateExercise!==undefined),add=loads&&loads.reduce((n,x)=>n+x.pressure*x.pressure,0)+(q.scope.application===PARALLEL?2:0);
  const limit=loads&&thermalLimit(q.staminaBefore,q.maxStamina,loads.length);
  if(!loads||limit===null||q.control?.thermalLimit!==limit||q.control?.heatBefore!==before||q.control?.heatAdded!==add||q.control?.heatAfter!==before+add||before+add>limit)
   throw Error('Original Thousand-Current accounted heat differs');
  heat=before+add;last=q.completedMinute;
 }
 return Math.max(0,heat-Math.floor((minute-last)/LIMITS.coolingMinutesPerUnit));
}
function plan(scope,d,minute,energy,history,privateMode=false){
 const loads=demands(d,privateMode);
 if(!loads||scope?.application!==d.application||!eq(scope.branches?.map(x=>x.branch),loads.map(x=>x.branch))||
  !seal(scope.phenotypeSeal)||!int(minute,0,Number.MAX_SAFE_INTEGER)||!int(energy?.flow,1,100000))return null;
 // Preserve original flow index semantics; compare aggregate concurrent
 // demand to it, never reinterpret it as universal Qi/second. This buys
 // two distinct local returns at once, not a higher ordinary flow stat.
 const aggregate=loads.reduce((n,x)=>n+x.pressure,0);
 if(aggregate>energy.flow)return null;
 const mappingSeals=d.application===PARALLEL?scope.branches.map((b,i)=>mapped(history,scope,b,loads[i].pressure,minute)):[];
 if(mappingSeals.some(x=>!x))return null;
 const heatBefore=heatAt(history,scope.phenotypeSeal,minute,energy.combatEpisodes??[]),heatAdded=loads.reduce((n,x)=>n+x.pressure*x.pressure,0)+(d.application===PARALLEL?2:0);
 const cost=aggregate+loads.length,staminaSpent=loads.length,
  limit=thermalLimit(energy.staminaBefore,energy.maxStamina,staminaSpent);
 if(limit===null||heatBefore+heatAdded>limit)return null;
 return {dc:require('./situational-difficulty').derive(scope.baseDC+aggregate,require('./situational-difficulty').forActor(d,'operation')).dc,
  qiSpent:cost,staminaSpent,control:{origin:'candidate-thousand-current-local-return-v2',mappingSeals,aggregatePressure:aggregate,thermalLimit:limit,heatBefore,heatAdded,heatAfter:heatBefore+heatAdded,
   noNewGateOrReserve:true,noExtraTurnOrOutput:true}};
}
// Transfer a specific earned coordination skill to a basic technique's
// learning check. Only the original lower return and another independent
// return can prepare First-Gate contact. This is prior practice evidence,
// not concurrent flow during the strike, additional heat, attack bonus,
// damage, free lesson, granted technique or a second action. No passive
// bonus from having the phenotype. Caller must supply replayed own rows.
function strikePreparation(phenotype,history,minute,supportBranch=null){
 if(anatomyMode(phenotype)!=='isolated'||!Array.isArray(history)||!int(minute,0,Number.MAX_SAFE_INTEGER))return null;
 for(const row of history.slice().reverse()){
  const q=row.source,a=q?.scope;
  if(!q?.accepted||!q.check?.success||a?.application!==PARALLEL||
   a.phenotypeSeal!==phenotype.seal||!seal(row.seal)||q.completedMinute>minute||
   !a.branches?.some(x=>x.branch==='lower')||supportBranch!==null&&!a.branches.some(x=>x.branch===supportBranch))continue;
  const loads=demands(q.privateExercise??q.witness?.details,q.privateExercise!==undefined);
  if(!loads||!eq(a.branches.map(x=>x.branch),loads.map(x=>x.branch)))continue;
  const sources=a.branches.map((b,i)=>mapped(history,a,b,loads[i].pressure,minute));
  if(sources.some(x=>!x)||!eq(sources,q.control?.mappingSeals))continue;
  return {origin:'candidate-thousand-current-first-gate-preparation-v1',phenotypeSeal:phenotype.seal,
   parallelSeal:row.seal,mappingSeals:sources,completedMinute:q.completedMinute,learningBonus:2,
   noCurrentParallelFlowOrCombatBonus:true};
 }
 return null;
}
module.exports=Object.freeze({MAP,PARALLEL,PRIVATE,BRANCHES,LIMITS,applicable,scope,plan,heatAt,mapped,thermalLimit,anatomyMode,strikePreparation});
