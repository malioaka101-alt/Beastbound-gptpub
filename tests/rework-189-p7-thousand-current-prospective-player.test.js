'use strict';
// Dedicated prospective catalogue VIII test only. The original finite
// registry alone is expanded inside this disposable test process, not
// in the repository or any live campaign. Real genotype, original
// character owner, actual checks and source receipts; no fabricated Gate.
const A=require('node:assert/strict'),Fs=require('node:fs'),Module=require('node:module'),Crypto=require('node:crypto');
const path=require.resolve('../rules/congenital-origins');
A.equal(require.cache[path],undefined);
const src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7]);';
A.equal(src.split(anchor).length,2);
const m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
try{m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);'),path);m.loaded=true;}
catch(e){delete require.cache[path];throw e;}
const N=require('../scripts/new-campaign'),P=require('../rules/congenital-phenotype'),D=require('../rules/disciplines'),
 Early=require('../rules/meridian-early-capability'),U=require('../rules/unified'),C=require('../rules/core'),
 PC=require('../rules/meridian-player-circulation'),T=require('../rules/meridian-thousand-current'),E=require('../engine');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 opts={seed:912433101,slug:'p7_thousand_current_80353',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:8};
A.throws(()=>N.create(opts),/isolated development/);
const s=N.createIsolatedCandidate(opts).state,origin=s.player.capabilityProfile.congenitalOrigin,phen=P.playerProfile(s),id=phen.source.actorId;
A.equal(origin.latentVariant.templateId,'thousand-current-meridian');
A.equal(phen.loci.find(x=>x.templateId==='thousand-current-meridian').expression,'expressed');
A.equal(s.player.meridian.stage,0);A.equal(s.player.meridian.gates.length,0);A.equal(s.player.qi,14);A.equal(s.player.maxQi,14);
const obs='Actual tissue-supported paired return branch, bounded local pressure, separate concurrent returns and measured local thermal support are observed.';
function witness(application,branchDemands,extra={}){
 C.event(s,'story',obs,{origin:PC.WITNESS,actorId:id,location:s.world.location,application,branchDemands,
  pressure:Math.max(...branchDemands.map(x=>x.pressure)),actualCirculationObservation:obs,actualPressureLimit:obs,
  controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true,noNewGateOrReserve:true,
  actualLocalThermalObservation:obs,actualBranchMappingObservation:obs,actualSimultaneousBranchObservation:obs,...extra});
 return {witnessIndex:s.log.length-1};
}
const lower=[{branch:'lower',pressure:2}],middle=[{branch:'middle',pressure:2}],parallel=[...lower,...middle];
function rejects(application,loads,extra={}){
 const args=witness(application,loads,extra),before=JSON.stringify(s);
 A.throws(()=>PC.work(s,args),/Bounded measured circulation|One original structural circulation/);
 A.equal(JSON.stringify(s),before);
}
rejects(T.MAP,lower);
// Original action chain copied from the already verified Deep-Basin
// native source trajectory. This candidate uses ordinary nightly intake.
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const high=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===20)return seed;throw Error('test seed')})(),
 low=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===1)return seed;throw Error('test seed')})();
function fund(qi=0,sta=1){for(let i=0;i<30&&(s.player.qi<qi||s.player.stamina<sta);i++){
 const before=s.player.qi,cap=s.player.maxQi;U.sleep(s,{hours:8});A.equal(s.player.qi,Math.min(cap,before+10));
 }A.ok(s.player.qi>=qi&&s.player.stamina>=sta);}
for(const [target,points] of [['foundation',40],['awakening',72]]){
 let ready=false;
 for(let i=0;i<180;i++){fund();s.rngState=high;
  const out=D.practice(s,{system:'meridian',method:i%2?'tissue':'breath',minutes:15});
  if(out.progress===points&&Early.preparation(s,s.table.disciplineTraining.meridian,target).methods.length>=2){ready=true;break;}}
 A.equal(ready,true);s.rngState=high;
 const before=s.player.qi,rite=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
 A.equal(rite.check.success,true);A.equal(s.player.qi,before);
}
for(let i=1;i<=108;i++){
 let result;for(let tries=0;tries<100;tries++){
  const before=s.player.qi;s.rngState=high;result=D.gatePractice(s,{minutes:15});A.equal(s.player.qi,before);
  if(result.opened)break;
 }A.equal(result.opened.number,i);
}
A.equal(Early.permanent(s).earnedGates.length,108);

A.equal(s.player.meridian.stage,3);
const gates=JSON.stringify(s.player.meridian.gates),capacity=s.player.maxQi,flow=s.player.meridian.flow;
A.ok(flow>=4);A.equal(s.player.meridian.dantianSea,undefined);
fund(20,4);
rejects(T.PARALLEL,parallel);
rejects(T.MAP,lower,{gate:1});
function act(application,loads,roll=high){
 const args=witness(application,loads),before=s.player.qi,sta=s.player.stamina,minute=s.world.minutes;
 s.rngState=roll;const rng={rngState:roll};C.die(rng,20);
 const out=PC.work(s,args);
 A.equal(s.rngState,rng.rngState);A.equal(s.player.qi,before-out.qiSpent);
 A.equal(s.player.stamina,sta-out.staminaSpent);A.equal(s.world.minutes,minute+15);
 A.equal(s.player.maxQi,capacity);A.equal(s.player.meridian.flow,flow);
 A.equal(JSON.stringify(s.player.meridian.gates),gates);A.equal(s.player.meridian.stage,3);
 return {out,row:s.table.meridianStructuralCirculation.at(-1)};
}
const first=act(T.MAP,lower);A.equal(first.out.check.success,true);A.equal(first.out.qiSpent,3);
 A.equal(first.row.source.control.heatAfter,4);
rejects(T.PARALLEL,parallel);
const second=act(T.MAP,middle);A.equal(second.out.check.success,true);A.equal(second.row.source.control.heatAfter,8);
const simultaneous=act(T.PARALLEL,parallel);A.equal(simultaneous.out.check.success,true);
A.equal(simultaneous.out.qiSpent,6);A.equal(simultaneous.out.staminaSpent,2);
A.deepEqual(simultaneous.row.source.control.mappingSeals,[first.row.seal,second.row.seal]);
A.equal(simultaneous.row.source.control.aggregatePressure,4);A.equal(simultaneous.row.source.control.heatAfter,18);
rejects(T.PARALLEL,parallel);
const original=JSON.parse(JSON.stringify(s));A.equal(PC.verify(original).length,3);
for(const field of ['heatAdded','mappingSeals']){
 const forged=structuredClone(original),row=forged.table.meridianStructuralCirculation.at(-1);
 row.source.control[field]=field==='heatAdded'?0:[];row.seal=hash(row.source);
 A.throws(()=>PC.verify(forged),/anatomy or resource proof differs/);
}
const beforeNight=s.player.qi;U.sleep(s,{hours:8});A.equal(s.player.qi,Math.min(capacity,beforeNight+10));
A.ok(T.heatAt(PC.verify(s),phen.seal,s.world.minutes)<=2);
s.player.attributes.wis=20;
const fail=act(T.PARALLEL,parallel,low);A.equal(fail.out.check.degree,'severe failure');
A.equal(fail.row.source.control.heatAdded,10);A.equal(PC.verify(s).length,4);
A.equal(s.player.meridian.dantianSea,undefined);A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('Prospective source-born Thousand-Current actual 108 Gates, separate maps, concurrent original return, aggregate resources, heat refusal/cooling, severe failure, tamper replay PASS');
