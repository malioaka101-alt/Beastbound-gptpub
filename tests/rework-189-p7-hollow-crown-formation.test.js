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
console.log('P7 prospective source-born Hollow-Crown original core and First Circle formation, detached reserve and replay PASS');
// Actual detached progression through the original later owners. The test
// uses the prior source-born founder, original checks and controlled seed.
const Stock=require('../world/hollow-crown-ambient-supply'),Build=require('../rules/build');
const unchangedStock=JSON.stringify(s.table[Stock.KEY]);
const dual='Two external concentric channels maintain separate return geometry with controlled isolation of the existing Crown.';
const matrix='Three external concentric channels form a resonant matrix with individually bounded return geometry and measured feedback isolation.';
U.sleep(s,{hours:8});A.equal(s.player.mana,6);
const before2=s.world.minutes;s.rngState=high;
const r2=D.arcaneCircleWork(s,{design:dual,minutes:15});
A.equal(r2.constructed,true);A.equal(r2.check.roll,20);A.equal(r2.manaSpent,2);
A.equal(s.world.minutes,before2+15);A.equal(s.player.mana,4);A.equal(s.player.maxMana,6);
A.equal(s.player.arcane.structuredMana,Build.arcaneProfile(2).mana);
A.equal(s.player.arcane.channels,2);A.ok(P.permanent(s).earnedSecond);
const before3=s.world.minutes;s.rngState=high;
const r3=D.matrixWork(s,{design:matrix,focus:'integrated',minutes:15});
A.equal(r3.formed,true);A.equal(r3.check.roll,20);A.equal(r3.manaSpent,4);A.equal(r3.staminaSpent,1);
A.equal(s.world.minutes,before3+15);A.equal(s.player.mana,0);A.equal(s.player.maxMana,8);
A.equal(s.player.arcane.structuredMana,Build.arcaneProfile(3).mana);A.equal(s.player.arcane.channels,3);
A.ok(P.permanent(s).earnedMatrix);A.equal(P.permanent(s).hollowCrown.detachedCapacity,8);
A.equal(JSON.stringify(s.table[Stock.KEY]),unchangedStock);
const after3=JSON.parse(JSON.stringify(s));A.deepEqual(P.permanent(after3),P.permanent(s));
// Alter both archived max and spendable values while resealing; history
// must still derive its capacity from the actual prior earned architecture.
const forgedLater=structuredClone(s),later=forgedLater.table.powerPhysiology.arcane.candidateLater[0];
later.source.maxManaBefore=24;later.source.manaBefore=24;later.source.manaAfter=22;later.seal=hash(later.source);
A.throws(()=>P.permanent(forgedLater),/resource or formation proof differs/);
const invalidNight=structuredClone(s);invalidNight.player.maxMana=35;
const invalidSnapshot=JSON.stringify(invalidNight);A.throws(()=>U.sleep(invalidNight,{hours:8}),/detached reserve differs/);
A.equal(JSON.stringify(invalidNight),invalidSnapshot);
const exhausted=structuredClone(s),frozen=JSON.stringify(exhausted);
A.throws(()=>require('../rules/arcane-dynamic-architecture').map(exhausted,{design:matrix,channelInteraction:matrix,interference:matrix,safety:matrix,witnessIndex:0}),/Later Hollow-Crown/);
A.equal(JSON.stringify(exhausted),frozen);
U.sleep(s,{hours:8});A.equal(s.player.mana,8);A.equal(s.player.maxMana,8);
A.equal(JSON.stringify(s.table[Stock.KEY]),unchangedStock);
A.deepEqual(P.permanent(JSON.parse(JSON.stringify(s))),P.permanent(s));
console.log('P7 Hollow-Crown original Circle II/III detached progression, capped actual night recovery and historical capacity rejection PASS');
