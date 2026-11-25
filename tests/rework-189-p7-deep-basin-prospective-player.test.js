'use strict';
// Explicit test-only prospective registry. Do not install a runtime
// bypass, alter the repository registry, or create a playable campaign.
// Load the actual origin module with ONLY its finite version list expanded
// in this isolated process, then exercise the actual source owners and
// deterministic phenotype/birth derivation with no mocked genotype.
const A=require('node:assert/strict'),Fs=require('node:fs'),Module=require('node:module'),Crypto=require('node:crypto');
const path=require.resolve('../rules/congenital-origins');
A.equal(require.cache[path],undefined);
const source=Fs.readFileSync(path,'utf8'),old='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6]);';
A.equal(source.split(old).length,2,'Prospective-only finite version boundary must be explicit');
const original=new Module(path,module);original.filename=path;original.paths=module.paths;
require.cache[path]=original;
try{original._compile(source.replace(old,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7]);'),path);original.loaded=true;}
catch(e){delete require.cache[path];throw e;}
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),H=require('../world/origin-heredity'),
 P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),E=require('../engine'),
 D=require('../rules/disciplines'),Early=require('../rules/meridian-early-capability'),U=require('../rules/unified'),
 C=require('../rules/core'),Sea=require('../rules/meridian-shared-original-sea'),PC=require('../rules/meridian-player-circulation'),
 Build=require('../rules/build');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 opts={seed:912433101,slug:'p7_deep_basin_11706',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:7};
A.throws(()=>N.create(opts),/isolated development/);
const s=N.createIsolatedCandidate(opts).state,cp=s.player.capabilityProfile,phen=P.playerProfile(s);
A.equal(cp.congenitalOrigin.latentVariant.templateId,'deep-basin-dantian');
A.equal(phen.loci.find(x=>x.templateId==='deep-basin-dantian').expression,'expressed');
A.equal(Sea.deepBasinActor(s),true);
A.equal(s.player.meridian.stage,0);A.equal(s.player.meridian.gates.length,0);A.equal(s.player.meridian.dantianSea,undefined);
const ordinaryVersion=N.createIsolatedCandidate({...opts,constitutionCatalogueVersion:6}).state;
A.equal(Sea.deepBasinActor(ordinaryVersion),false);
A.equal(ordinaryVersion.player.qi,14);A.equal(s.player.qi,ordinaryVersion.player.qi);A.equal(s.player.maxQi,ordinaryVersion.player.maxQi);
A.equal(P.rulesFor(6)['deep-basin-dantian'],undefined);
// Actual biparental inheritance with source-derived founder profiles.
const id=cp.grouped.source.actorId,seed=s.table.realm.worldSeed,originHash=cp.congenitalOrigin.source.individualOriginHash;
const bio=(id,originSourceHash)=>({id,originSourceHash,physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),
 systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),bloodline:{id:'prospective-deep-basin-lineage',strength:50,expression:'dormant'}});
const second={seed,actorId:'fixture:ordinary-parent',originHash:hash('deep-basin-ordinary-parent')},secondGrouped=G.founder(second),secondOrigin=O.founder(second,secondGrouped,7);
A.equal(secondOrigin.latentVariant,null);
const parents=[bio(id,originHash),bio(second.actorId,second.originHash)].sort((a,b)=>a.id.localeCompare(b.id)),groups=[{id,profile:cp.grouped},{id:second.actorId,profile:secondGrouped}],
 origins=[{id,record:cp.congenitalOrigin},{id:second.actorId,record:secondOrigin}];
const counts={expressed:0,dormant:0,ordinary:0};
for(let i=0;i<80;i++){
 const childId='deep_basin_child_'+i,source={origin:'recorded-human-birth-v1',childId,parentIds:parents.map(x=>x.id),sourceHashes:parents.map(x=>x.originSourceHash),birthWitnessHash:H.hash({childId,day:100}),constitutionCatalogueVersion:7},
  args={seed,source,parents,groupedParents:groups,constitutionalParents:origins},result=H.groupedHumanBirth(args),
  locus=result.congenitalOrigin.loci['constitution-deep-basin-dantian'],
  expression=result.congenitalPhenotype.loci.find(x=>x.templateId==='deep-basin-dantian');
 A.deepEqual(H.groupedHumanBirth(args),result);
 if(i===0){
  A.throws(()=>H.groupedHumanBirth({...args,source:{...source,parentIds:source.parentIds.slice().reverse(),sourceHashes:source.sourceHashes.slice().reverse()}}),/invented biological parents/);
  const forged=structuredClone(origins);forged[0].record.incidence='forged';
  A.throws(()=>H.groupedHumanBirth({...args,constitutionalParents:forged}),/Unverified constitutional founder/);
 }
 A.equal(expression.geneticEligibility,locus.eligibility);
 if(locus.eligibility==='ordinary')counts.ordinary++;
 else{A.equal(locus.eligibility,'genetically-eligible');A.ok(['expressed','dormant'].includes(expression.expression));counts[expression.expression]++;}
 A.equal(result.congenitalOrigin.abilities,undefined);
}
A.ok(counts.expressed>0&&counts.dormant>0&&counts.ordinary>0);
console.log('Prospective genuine source-born Deep-Basin founder and controlled biparental expression PASS '+JSON.stringify(counts));
// Competent starting mundane stats and deterministic test seeds only.
// Original actions own every actual roll, resource, stage and time.
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const high=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===20)return seed;throw Error('test seed')})(),
 low=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===1)return seed;throw Error('test seed')})();
function fund(qi=0,sta=1){for(let i=0;i<30&&(s.player.qi<qi||s.player.stamina<sta);i++){
 const before=s.player.qi,cap=s.player.maxQi;U.sleep(s,{hours:8});A.equal(s.player.qi,Math.min(cap,before+6));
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
fund(12,2);
const ordinary=Build.meridianProfile(4,{meridians:12,gatesP:s.player.meridian.gates.filter(g=>g.quality==='Perfect').length,
 gatesS:s.player.meridian.gates.filter(g=>g.quality==='Sound').length,gatesF:s.player.meridian.gates.filter(g=>g.quality==='Flawed').length,seaRings:1});
let result;
for(let i=0;i<20;i++){
 fund(12,2);const before=s.player.qi;s.rngState=high;result=D.seaWork(s,{method:'integrated',minutes:15});
 A.equal(result.qiSpent,12);A.equal(s.player.qi,before-12);if(result.formed)break;
}
A.equal(result.formed,true);
const earned=Early.permanent(s).earnedSea;
A.equal(earned.profile.qi,Math.floor(ordinary.qi*1.5));A.equal(earned.profile.flow,Math.max(2,ordinary.flow));
A.equal(s.player.maxQi,earned.profile.qi);A.equal(s.player.meridian.stableQiLimit,earned.profile.qi);
// Use competent but non-maximal current Wisdom for the return countertest:
// with +20 the original natural 1 at DC24 is failure, not severe failure.
// Historical formation receipts retain their actual recorded attributes.
s.player.attributes.wis=20;
fund(8,2);
const obs='Actual bounded lower Dantian draw, pressure limit and controlled return exercise witnessed in a safe private place.';
function witness(){
 C.event(s,'story',obs,{origin:PC.WITNESS,actorId:id,location:s.world.location,application:'sea',pressure:3,seaFormationSeal:earned.sourceSeal,
 actualReservoirDrawAndReturnObservation:obs,noNewQiOrReserveExpansion:true,actualCirculationObservation:obs,actualPressureLimit:obs,
 controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true});
 return {witnessIndex:s.log.length-1};
}
s.rngState=high;let before=s.player.qi,good=PC.work(s,witness());A.equal(good.check.success,true);
A.equal(good.containmentQiLost,0);A.equal(s.player.qi,before-good.qiSpent);
fund(8,2);s.rngState=low;before=s.player.qi;
const failed=PC.work(s,witness());A.equal(failed.check.degree,'severe failure');A.equal(failed.containmentQiLost,2);
A.equal(s.player.qi,before-failed.qiSpent-2);A.equal(PC.verify(s).at(-1).source.containmentLeak.actualLoss,2);
const tamper=structuredClone(s),row=tamper.table.meridianStructuralCirculation.at(-1);
row.source.containmentLeak.actualLoss=1;row.source.qiAfter++;row.seal=hash(row.source);
A.throws(()=>PC.verify(tamper),/containment return/);
A.equal(Sea.deepBasinActor(JSON.parse(JSON.stringify(s))),true);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('Prospective source-born player original foundation, awakening, 108 Gates, Sea, night and bounded return PASS');
