'use strict';
// Isolated prospective XIV. Real deterministic founder, real owned
// rations and native elapsed time; no production registration or migration.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13,14]);'),op);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),
 T=require('../rules/lantern-blood'),Work=require('../rules/candidate-metabolic-work'),Meal=require('../rules/candidate-meal-support'),
 U=require('../rules/unified'),Time=require('../rules/time-passage'),C=require('../rules/core'),Q=require('../rules/typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),q=(k,v)=>Q.make(k,String(v));
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:14};
const probe=N.createIsolatedCandidate({...opts,slug:'lantern_blood_probe'}).state,seed=probe.table.realm.worldSeed;
let selected=null;
for(let i=0;i<250000&&!selected;i++){
 const slug='p7_lantern_blood_'+i,id={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-14'])};
 if(O.rarity(id)!=='uncommon')continue;
 const g=G.founder(id),o=O.founder(id,g,14);
 if(o.latentVariant?.templateId!=='lantern-blood')continue;
 if(T.eligible(P.founder(id,g,o,14)))selected=slug;
}
A.ok(selected,'Actual deterministically expressed Lantern-Blood founder');
const s=N.createIsolatedCandidate({...opts,slug:selected}).state,p=P.playerProfile(s);
A.ok(T.eligible(p));A.equal(P.rulesFor(13)['lantern-blood'],undefined);A.equal(P.rulesFor(14)['tidal-marrow'],P.rulesFor(13)['tidal-marrow']);
const Scene=require('../rules/scene-check'),available=()=>Work.read(s).luminous.availableSubstrate.value,wait=n=>Time.wait(s,{minutes:n});
const phrase='Actual low bodily light is locally supported; the measured unobstructed nearby surface is visible and the circulation can cease safely.';
function witness(id,{minutes=5,ambientLight='dark',emissionSurface='exposed',distance=1000,opaqueBarrier=false,sceneCheckId=null,outward=true}={}){
 const line={distance:q('distance',distance),opaqueBarrier,surfaceObservation:phrase};
 C.event(s,'story',phrase,{origin:Work.LIGHT,actorId:p.source.actorId,location:s.world.location,intervalId:'light_'+id,minutes,sceneCheckId,ambientLight,emissionSurface,
 actualLuminousTissueObservation:phrase,actualLocalLightingObservation:phrase,actualMetabolicAndThermalSupport:true,noHiddenTargetsOrAutomaticDetection:true,localSightline:line,
 ...(outward?{witnessedOutwardSightline:line}:{})});return {witnessIndex:s.log.length-1};
}
function rejected(args,rx){const frozen=JSON.stringify(s);A.throws(()=>Work.light(s,args),rx);A.equal(JSON.stringify(s),frozen);}
A.equal(available(),'0');rejected(witness('empty'),/substrate or thermal headroom/);
// Disposable inventory fixture only; all later consumption is real.
s.player.inventory.clean_rations=4;const before=s.player.inventory.clean_rations;Meal.eat(s);A.equal(s.player.inventory.clean_rations,before-1);
A.equal(available(),'0');wait(29);A.equal(available(),'0');wait(1);A.equal(available(),'30000');
const rng=s.rngState,qi=s.player.qi,mana=s.player.mana,sta=s.player.stamina,minute=s.world.minutes;
const lit=Work.light(s,witness('exposed'));
A.equal(lit.substrateSpent.value,'5000');A.equal(lit.additionalHeat.value,'3750');A.equal(lit.emittedLight.value,'1250');A.equal(lit.localSightModifier,2);
A.equal(lit.visibleSignature,true);A.equal(lit.outwardVisibilitySupported,true);A.equal(s.world.minutes,minute+5);
A.equal(s.rngState,rng);A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);A.equal(s.player.stamina,sta);
const covered=Work.light(s,witness('covered',{emissionSurface:'covered'}));
A.equal(covered.localSightModifier,0);A.equal(covered.visibleSignature,false);A.equal(covered.substrateSpent.value,'5000');
const occluded=Work.light(s,witness('opaque',{opaqueBarrier:true}));A.equal(occluded.localSightModifier,0);A.equal(occluded.outwardVisibilitySupported,false);
const distant=Work.light(s,witness('distant',{distance:3001,minutes:1}));A.equal(distant.localSightModifier,0);
A.equal(Work.light(s,witness('ambient',{ambientLight:'lit',minutes:1})).localSightModifier,0);
rejected(witness('overdraw',{minutes:30}),/substrate or thermal headroom/);
wait(60);Meal.eat(s);wait(30);
const scene=Scene.prepare(s,{method:'reading',intent:'Examine the genuinely nearby visible surface for ordinary terrain details.'});
const args=witness('reading',{minutes:10,sceneCheckId:scene.checkId});
const old=s.world.minutes,base=Math.floor((s.player.attributes.wis-10)/2)+2*s.player.skills.survival.rank;
const reading=Scene.perform(s,{checkId:scene.checkId,lanternWitnessIndex:args.witnessIndex});
A.equal(reading.modifier,base+2);A.equal(reading.luminousSupport.substrateSpent.value,'10000');
A.equal(s.world.minutes,old+10);A.equal(s.table.sceneChecks[scene.checkId].used,true);
const snap=JSON.stringify(s);A.throws(()=>Scene.perform(s,{checkId:scene.checkId,lanternWitnessIndex:args.witnessIndex}));A.equal(JSON.stringify(s),snap);
A.deepEqual(Work.read(JSON.parse(snap)),Work.read(s));
const bad=structuredClone(s),row=bad.table.candidateMetabolicWork.find(x=>x.source.scene);
row.source.result.substrateSpent.value='0';row.seal=hash(row.source);A.throws(()=>Work.read(bad),/luminous expenditure/);
const missing=structuredClone(s);missing.table.candidateMetabolicWork=missing.table.candidateMetabolicWork.filter(x=>!x.source.scene);A.throws(()=>Work.read(missing),/Missing paid luminous reading/);
A.deepEqual(require('../rules/congenital-capability').readPlayer(s).channels.luminous.substrate,Work.read(s));
U.sleep(s,{hours:8});A.equal(available(),'0');A.equal(Work.read(s).accountedAdditionalHeat.value,'0');
const d=s.log[witness('heat').witnessIndex].details;
A.throws(()=>T.solve({remaining:30000n,headroom:749n},59251n,d,1),/thermal headroom/);
console.log('P7 prospective Lantern-Blood original meals, finite paid light, occlusion, native terrain check and replay PASS');
