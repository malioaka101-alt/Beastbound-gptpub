'use strict';
const A=require('node:assert/strict'),Crypto=require('node:crypto'),T=require('../rules/meridian-thousand-current'),
 P=require('../rules/congenital-phenotype'),O=require('../rules/congenital-origins'),
 Shared=require('../rules/independent-meridian-circulation');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 phenotype={source:{calibrationVersion:8},loci:[{templateId:'thousand-current-meridian',expression:'expressed'}],seal:hash('controlled immutable phenotype boundary')},
 proof=n=>({gate:n,quality:'Perfect',sourceSeals:[hash('actual gate fixture '+n)],baseDC:13}),
 obs='Observed real paired return fibres and supported local heat clearance in this bounded exercise.';
const request=(application,branchDemands)=>({application,branchDemands,pressure:Math.max(...branchDemands.map(x=>x.pressure)),
 noNewGateOrReserve:true,noExternalEffect:true,actualLocalThermalObservation:obs,actualBranchMappingObservation:obs,actualSimultaneousBranchObservation:obs});
const a=request(T.MAP,[{branch:'lower',pressure:2}]),b=request(T.MAP,[{branch:'middle',pressure:2}]),
 c=request(T.PARALLEL,[{branch:'lower',pressure:2},{branch:'middle',pressure:2}]),
 sa=T.scope(phenotype,a,proof),sb=T.scope(phenotype,b,proof),sc=T.scope(phenotype,c,proof),
 energy={flow:10,currentQi:20,maxQi:366,staminaBefore:20,maxStamina:20},history=[];
A.ok(sa&&sb&&sc);A.equal(sc.branches.length,2);A.deepEqual(sc.branches.map(x=>x.gates),[[1,2],[37,38]]);
A.equal(T.scope({...phenotype,loci:[]},a,proof),null);
A.equal(T.scope({...phenotype,loci:[...phenotype.loci,{templateId:'glassroot-circulation',expression:'expressed'}]},a,proof),null);
A.equal(T.scope({...phenotype,source:{calibrationVersion:7}},a,proof),null);
A.equal(T.scope(phenotype,a,n=>n===108?null:proof(n)),null);
A.equal(T.scope(phenotype,a,n=>n===2?{...proof(n),quality:'Flawed'}:proof(n)),null);
A.equal(T.scope(phenotype,c,n=>n===37?{...proof(n),sourceSeals:proof(1).sourceSeals}:proof(n)),null);
A.equal(T.scope(phenotype,request(T.PARALLEL,[{branch:'lower',pressure:1},{branch:'lower',pressure:1}]),proof),null);
A.equal(T.scope(phenotype,request(T.MAP,[{branch:'lower',pressure:3}]),proof),null);
A.equal(T.scope(phenotype,{...a,pressureSequence:[1,2,1]},proof),null);
A.equal(T.scope(phenotype,{...a,actualLocalThermalObservation:''},proof),null);
A.equal(Shared.structuralPlan(sc,c,0,energy,history),null);
const snapshot=JSON.stringify(energy);
function attempt(scope,d,start,success=true,accepted=true){
 const sp=Shared.structuralPlan(scope,d,start,energy,history);A.ok(sp);
 const q={scope,witness:{details:d},accepted,check:accepted?{success}:null,startMinute:start,completedMinute:start+(accepted?15:5),staminaBefore:energy.staminaBefore,maxStamina:energy.maxStamina,control:sp.control};
 const row={source:q,seal:hash(q)};history.push(row);return {sp,row};
}
const one=attempt(sa,a,0);A.equal(one.sp.qiSpent,3);A.equal(one.sp.staminaSpent,1);A.equal(one.sp.control.heatAfter,4);
A.equal(T.plan(sc,c,15,energy,history),null);
const two=attempt(sb,b,15);A.equal(two.sp.control.heatAfter,8);
A.equal(T.plan(sc,c,30,{flow:3},history),null);
A.equal(T.plan(sc,c,30,{...energy,staminaBefore:7},history),null,'Existing thermal burden cannot exceed reduced physiological headroom');
A.equal(T.thermalLimit(12,20,2),18);A.equal(T.thermalLimit(7,20,2),12);A.equal(T.thermalLimit(6,20,2),6);
A.equal(T.thermalLimit(1,20,2),null);A.equal(T.thermalLimit(21,20,1),null);
const combined=attempt(sc,c,30);A.equal(combined.sp.qiSpent,6);A.equal(combined.sp.staminaSpent,2);
A.deepEqual(combined.sp.control.mappingSeals,[one.row.seal,two.row.seal]);
A.equal(combined.sp.control.aggregatePressure,4);A.equal(combined.sp.control.heatAfter,18);A.equal(combined.sp.control.thermalLimit,18);
A.equal(T.plan(sc,c,45,energy,history),null);
const prepared=T.strikePreparation(phenotype,history,45);
A.equal(prepared.learningBonus,2);A.equal(prepared.parallelSeal,combined.row.seal);
A.deepEqual(prepared.mappingSeals,[one.row.seal,two.row.seal]);
A.equal(T.strikePreparation(phenotype,history,44),null);
A.equal(T.strikePreparation({...phenotype,seal:hash('other identity')},history,45),null);
A.equal(T.heatAt(history,phenotype.seal,345),8);
A.equal(T.plan(sc,c,345,{...energy,staminaBefore:7},history),null);
A.equal(T.plan(sc,c,345,{flow:10},history),null,'Actual original condition required');
const refused=attempt(sc,c,345,true,false);A.equal(refused.sp.control.heatAfter,18);
A.equal(T.heatAt(history,phenotype.seal,350),8);
const failure=attempt(sc,c,350,false);A.equal(failure.sp.control.heatAfter,18);
A.equal(T.plan(sc,c,965,energy,history),null,'Failed concurrent return invalidates each mapping');
A.equal(T.strikePreparation(phenotype,history,965),null);
attempt(sa,a,965);attempt(sb,b,980);A.ok(T.plan(sc,c,995,energy,history));
// Exercise the third actual branch and asymmetric concurrent pressure.
// Earlier lower/middle mapping must not confer high-branch support.
const high=request(T.MAP,[{branch:'high',pressure:1}]),
 highPair=request(T.PARALLEL,[{branch:'high',pressure:1},{branch:'lower',pressure:2}]),
 sh=T.scope(phenotype,high,proof),sp=T.scope(phenotype,highPair,proof);
A.deepEqual(sh.branches[0].gates,[73,74]);
A.equal(T.plan(sp,highPair,2000,energy,history),null);
const third=attempt(sh,high,2000);
const asymmetric=attempt(sp,highPair,2015);
A.equal(asymmetric.sp.qiSpent,5);
A.equal(asymmetric.sp.staminaSpent,2);
A.equal(asymmetric.sp.control.aggregatePressure,3);
A.equal(asymmetric.sp.control.heatAdded,7);
A.equal(asymmetric.sp.control.mappingSeals[0],third.row.seal);
const stronger=request(T.PARALLEL,[{branch:'high',pressure:2},{branch:'lower',pressure:2}]);
A.equal(T.plan(T.scope(phenotype,stronger,proof),stronger,3000,energy,history),null);
const altered=structuredClone(history);altered[0].source.control.heatAdded=0;
A.throws(()=>T.heatAt(altered,phenotype.seal,995),/accounted heat differs/);
A.equal(JSON.stringify(energy),snapshot);A.equal(Shared.structuralPlan(sc,c,995,energy,history,true),null);
A.equal(O.supportsCatalogue(8),true);A.equal(O.supportsCatalogue(9),false);A.equal(P.rulesFor(7)['thousand-current-meridian'],undefined);A.ok(P.rulesFor(8)['thousand-current-meridian']);
console.log('P7 staged Thousand-Current shared original structural plan PASS: distinct anatomy, prior maps, simultaneous aggregate Qi/Stamina, finite pressure/heat/cooling, refusal, failed mapping invalidation and old catalogue unchanged');

// Controlled thermal and resource projection, not a committed attack.
{
 const M=require('../rules/meridian-thousand-current-combat'),Q=require('../rules/typed-quantity');
 const d={thousandCurrentRouting:{supportBranch:'middle',actualParallelDeliveryObservation:obs,noSecondContactOrTechnique:true}},
  body={flow:10,maxStamina:20,baseModifier:10},h=history.slice(0,3),minute=345,elapsed=Q.make('elapsed',0n),lesson=hash('controlled original lesson');
 const p=M.plan(phenotype,h,[],minute,[],body,d,elapsed,20,20,lesson);
 A.equal(p.source.heatBefore,8);A.equal(p.source.heatAfter,12);A.equal(p.source.qiAfter,15);A.equal(p.source.staminaAfter,18);
 const step={source:{result:{thousandCurrentRouting:p},witness:{details:d}}};step.seal=hash(step.source);
 const next=M.plan(phenotype,h,[],minute,[step],body,d,Q.make('elapsed',4000000n),15,18,lesson);
 A.equal(next.source.heatBefore,12);A.equal(next.source.heatAfter,16);
 A.throws(()=>M.plan(phenotype,h,[],minute,[step,{source:{result:{thousandCurrentRouting:next}}}],body,d,elapsed,10,16,lesson),/thermal headroom/);
 const enc={source:{started:minute,finished:minute,battle:{tacticalActions:{rows:[step]}}}};enc.seal=hash(enc.source);
 const episodes=M.episodes([enc],minute);A.equal(T.heatAt(h,phenotype.seal,minute,episodes),12);
 A.equal(T.heatAt(h,phenotype.seal,minute+30,episodes),11);
 A.throws(()=>M.plan(phenotype,h,[],minute,[],body,{...d,personalVariation:{}},elapsed,20,20,lesson),/compatible/);
 A.throws(()=>M.plan(phenotype,h,[],minute,[],body,d,elapsed,4,20,lesson),/sufficient original Qi/);
 A.throws(()=>M.plan(phenotype,h,[],minute,[],body,d,elapsed,20,4,lesson),/thermal headroom/);
}
