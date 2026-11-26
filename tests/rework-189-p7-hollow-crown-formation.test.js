'use strict';
// Test-only prospective IX registry; genuine deterministic founder.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto');
const path=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);const Module=require('node:module'),m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9]);'),path);m.loaded=true;
const N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),P=require('../rules/arcane-early-capability'),H=require('../rules/arcane-hollow-crown'),U=require('../rules/unified'),C=require('../rules/core');
const opts={seed:912433101,slug:'p7_hollow_crown_12143',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:9};
A.throws(()=>N.create(opts),/isolated development/);
const s=N.createIsolatedCandidate(opts).state,p=H.playerAnatomy(s),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
A.ok(p);A.equal(s.player.capabilityProfile.congenitalOrigin.latentVariant.templateId,'hollow-crown-core');
A.equal(s.player.maxMana,24);A.equal(P.permanent(s).hollowCrown.formed,false);
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
let high;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===20){high=i;break;}A.ok(high);
const obs='The original concentric external core geometry and reduced detached retention are observed, with controlled release and no ambient draw.';
function earn(target,methods,geometry){
 let ready=false;
 for(let i=0;i<200;i++){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  s.rngState=high;const out=D.practice(s,{system:'arcane',method:methods[i%methods.length],minutes:15});
  A.equal(out.target,target);
  if(P.preparation(s,s.table.disciplineTraining.arcane,target).ready){ready=true;break;}
 }
 A.ok(ready);
 const before=JSON.stringify(s);A.throws(()=>D.breakthrough(s,{system:'arcane',...(geometry?{geometry}:{})}),/formation and safe release/);A.equal(JSON.stringify(s),before);
 C.event(s,'story',obs,{origin:H.FORM,actorId:p.source.actorId,location:s.world.location,target,
 actualExternalConcentricGeometry:obs,actualDetachedRetention:obs,actualSafeReleaseObservation:obs,noAmbientEnergyDraw:true,noAutomaticCoupling:true});
 const mana=s.player.mana,started=s.world.minutes;s.rngState=high;
 const out=D.breakthrough(s,{system:'arcane',hollowCrownWitnessIndex:s.log.length-1,...(geometry?{geometry}:{})});
 A.equal(out.check.success,true);A.equal(s.world.minutes,started+180);A.equal(s.player.maxMana,6);A.equal(s.player.mana,Math.min(mana,6));
 const row=s.table.powerPhysiology.arcane.candidateRites.at(-1);A.equal(row.source.hollowCrownFormation.dispersedMana,Math.max(0,mana-6));
 A.equal(P.permanent(s).hollowCrown.formed,true);A.equal(P.permanent(s).hollowCrown.detachedCapacity,6);
}
earn('core',['mana-attunement','formulae']);
A.equal(s.player.arcane.circles,0);A.equal(s.player.arcane.structuredMana,5);
earn('circle1',['core-geometry','formulae'],'External concentric first circle with isolated return geometry');
A.equal(s.player.arcane.circles,1);A.equal(s.player.arcane.structuredMana,15);
const copy=JSON.parse(JSON.stringify(s));A.deepEqual(P.permanent(copy),P.permanent(s));
const bad=structuredClone(s),row=bad.table.powerPhysiology.arcane.candidateRites[0];row.source.hollowCrownFormation.dispersedMana++;row.seal=hash(row.source);
A.throws(()=>P.permanent(bad),/reserve proof differs/);
const full=structuredClone(s);full.player.maxMana=24;A.throws(()=>P.permanent(full),/detached reserve differs/);
const before=JSON.stringify(s);A.throws(()=>D.arcaneCircleWork(s,{design:'A genuine later dual channel external concentric geometry',minutes:15}),/Later Hollow-Crown/);A.equal(JSON.stringify(s),before);
console.log('P7 prospective source-born Hollow-Crown original core and First Circle formation, detached reserve and replay PASS');
