'use strict';
// Isolated prospective XIII. Real deterministic founder, real owned
// rations and native elapsed time; no production registration or migration.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13]);'),op);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),
 T=require('../rules/tidal-marrow'),Work=require('../rules/candidate-metabolic-work'),Meal=require('../rules/candidate-meal-support'),
 U=require('../rules/unified'),Time=require('../rules/time-passage'),C=require('../rules/core'),Q=require('../rules/typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),q=(k,v)=>Q.make(k,String(v));
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:13};
const probe=N.createIsolatedCandidate({...opts,slug:'tidal_marrow_probe'}).state,seed=probe.table.realm.worldSeed;
let selected=null;
for(let i=0;i<250000&&!selected;i++){
 const slug='p7_tidal_marrow_'+i,id={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-13'])};
 if(O.rarity(id)!=='uncommon')continue;
 const g=G.founder(id),o=O.founder(id,g,13);
 if(o.latentVariant?.templateId!=='tidal-marrow')continue;
 if(T.eligible(P.founder(id,g,o,13)))selected=slug;
}
A.ok(selected,'Actual deterministically expressed Tidal Marrow founder');
const s=N.createIsolatedCandidate({...opts,slug:selected}).state,p=P.playerProfile(s);
A.ok(T.eligible(p));A.equal(P.rulesFor(12)['tidal-marrow'],undefined);A.equal(P.rulesFor(13)['twin-current-identity'],P.rulesFor(12)['twin-current-identity']);
const marrow=()=>Work.read(s).marrow,wait=n=>Time.wait(s,{minutes:n});
const qty=()=>Number(marrow().stored.value),phrase='The current local bone load and resistance are independently measured at this supported apparatus and a safe voluntary return remains possible.';
function witness(id,resistance=450,distance=100,filled=600){
 C.event(s,'story',phrase,{origin:Work.SOURCE,actorId:p.source.actorId,location:s.world.location,strokeId:'stroke_'+id,
  measuredUnrefinedForce:q('force',400),resistance:q('force',resistance),distance:q('distance',distance),
  actualUnrefinedAndSupported:true,actualLocalTissueFit:true,actualNutritionSupportsExtraWork:true,actualThermalSupport:true,unopposedControlledStroke:true,
  tidalMarrowLoad:{actualBoneLoadObservation:phrase,assessedFilledMarrowLimit:q('force',filled),skeletalLoadSupported:true}});
 return {witnessIndex:s.log.length-1};
}
function rejected(args,rx){const before=JSON.stringify(s);A.throws(()=>Work.stroke(s,args),rx);A.equal(JSON.stringify(s),before);}
function eat(){
 const ration=s.player.inventory.clean_rations??0,time=s.world.minutes,sta=s.player.stamina,qi=s.player.qi,mana=s.player.mana;
 Meal.eat(s);A.equal(s.player.inventory.clean_rations??0,ration-1);A.equal(s.world.minutes,time+15);
 A.equal(s.player.stamina,sta);A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);
}
A.equal(qty(),0);A.equal(marrow().depleted,true);
rejected(witness('unfed'),/allocation or thermal headroom insufficient/);
// The only controlled initial condition is the owned supply in the
// disposable test fixture; all consumption is through the actual owner.
s.player.inventory.clean_rations=4;
eat();A.equal(qty(),0);wait(29);A.equal(qty(),0);wait(1);A.equal(qty(),7500);
wait(90);A.equal(qty(),30000);A.equal(marrow().depleted,false);
eat();wait(120);A.equal(qty(),60000);eat();wait(120);A.equal(qty(),60000);
A.equal(marrow().unretained.value,'30000');A.equal(marrow().assimilated.value,'90000');
wait(360);A.equal(Meal.read(s).recentMealSupportPermille,0);A.equal(qty(),60000);
const qi=s.player.qi,mana=s.player.mana,sta=s.player.stamina,minute=s.world.minutes;
const one=Work.stroke(s,witness('one',450,100));
A.equal(one.additionalMechanicalWork.value,'5000');A.equal(one.allotmentSpent.value,'10000');A.equal(one.additionalHeat.value,'5000');
A.equal(qty(),50000);A.equal(s.player.stamina,sta-1);A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);A.equal(s.world.minutes,minute+1);
for(let i=0;i<4;i++){if(s.player.stamina<2)U.sleep(s,{hours:8});Work.stroke(s,witness('more_'+i));}
A.equal(qty(),10000);A.equal(marrow().retainedLoadPermille,750);
rejected(witness('brittle_ordinary',400,100,500),/depleted marrow skeletal load limit/);
const safe=Work.stroke(s,witness('light_ordinary',350,100,500));A.equal(safe.allotmentSpent.value,'0');A.equal(qty(),10000);
if(s.player.stamina<2)U.sleep(s,{hours:8});
Work.stroke(s,witness('last'));A.equal(qty(),0);
rejected(witness('overdraw'),/allocation or thermal headroom insufficient/);
const beforeRest=qty();U.sleep(s,{hours:8});A.equal(qty(),beforeRest);A.equal(Work.read(s).accountedAdditionalHeat.value,'0');
A.equal(marrow().assimilated.value,'90000');A.equal(marrow().spent.value,'60000');
eat();A.equal(qty(),0);wait(120);A.equal(qty(),30000);
A.deepEqual(Work.read(JSON.parse(JSON.stringify(s))),Work.read(s));
A.deepEqual(require('../rules/congenital-capability').readPlayer(s).channels.marrow.storage,Work.read(s));
const bad=structuredClone(s),row=bad.table.candidateMetabolicWork.find(x=>x.source.marrowProtocol===1);
row.source.result.marrow.after.value='60000';row.seal=hash(row.source);A.throws(()=>Work.read(bad),/metabolic expenditure/);
const missing=structuredClone(s);missing.table.candidateMeals.splice(0,1);A.throws(()=>Work.read(missing),/metabolic|marrow|ration/);
// Controlled heat boundary of the same work law, not a general
// temperature model. Paid work is rejected before crossing its headroom.
const bank=T.start([{source:{finished:0},seal:'a'},{source:{finished:0},seal:'b'}]);T.advance(bank,120);
const d=s.log[witness('heat').witnessIndex].details;
A.throws(()=>T.solve(bank,59999n,{headroom:1n},d),/thermal headroom insufficient/);
console.log('P7 prospective Tidal Marrow original consumed ration, delayed storage, cap/overflow, actual work/depletion, cooling and replay PASS');
