'use strict';
// D20 isolated math fixtures; no simulated birth, phenotype or apparition.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),S=require('../rules/supreme-constitution-calibration'),O=require('../rules/congenital-origins');
const all=S.CATALOGUE.map(x=>x.id),x=i=>({seed:912433101,actorId:'fixture:birth_'+i,birthSourceHash:Crypto.createHash('sha256').update('calibration-fixture:'+i).digest('hex')});
A.equal(all.length,8);A.equal(new Set(S.CATALOGUE.map(x=>x.apparition)).size,8);
A.equal(S.assess(x(1)).status,'uncalibrated-population');
A.equal(S.assess(x(1),{compatibleBirthsPerGeneration:100}).status,'no-compatible-template');
const spec={compatibleBirthsPerGeneration:1,compatibleTemplates:all};
const q=S.assess(x(1),spec);A.equal(q.status,'candidate-selection');
A.deepEqual(S.assess(x(1),{...spec,compatibleTemplates:[...all].reverse()}),q);
A.deepEqual(S.assess(JSON.parse(JSON.stringify(x(1))),spec),q);
A.equal(q.noBirthCreated,true);A.equal(q.noPhenotypeOrApparitionCreated,true);
A.equal(S.assess(x(1),{...spec,compatibleTemplates:[all[5]]}).selected,all[5]);
for(const n of [0,-1,1.5,Infinity,Number.MAX_SAFE_INTEGER+1])A.throws(()=>S.assess(x(1),{...spec,compatibleBirthsPerGeneration:n}),/demographic/);
A.throws(()=>S.assess({...x(1),actorId:'invalid id'},spec),/identity/);
A.throws(()=>S.assess({...x(1),birthSourceHash:'fake'},spec),/identity/);
A.throws(()=>S.assess({...x(1),chosen:true},spec),/identity/);
A.throws(()=>S.assess(x(1),{...spec,compatibleTemplates:[all[0],all[0]]}),/distinct/);
A.throws(()=>S.assess(x(1),{...spec,compatibleTemplates:['unregistered']}),/distinct/);
const counts=Object.fromEntries(all.map(id=>[id,0]));let selected=0;
const sample={compatibleBirthsPerGeneration:100,compatibleTemplates:all};
for(let i=0;i<100000;i++){const y=S.assess(x(i),sample);if(y.selected){selected++;counts[y.selected]++;}}
A.ok(selected>=850&&selected<=1150,'Broad deterministic distribution sanity check (expect 1000)');
A.ok(Object.values(counts).every(n=>n>=75&&n<=175),'All eight represented without per-template incidence draws');
A.equal(S.assess(x(1),{...spec,compatibleBirthsPerGeneration:50000000}).scope,'isolated-mathematical-calibration-only');
A.equal(S.assess(x(1),{...spec,compatibleBirthsPerGeneration:Number.MAX_SAFE_INTEGER}).scope,'isolated-mathematical-calibration-only');
// Supreme designs must remain outside all currently supported original versions.
for(const v of O.CATALOGUE_VERSIONS){A.ok(O.geneticLoci(v).every(t=>!all.includes(t.id)));}
A.equal(O.catalogue(8).length,24);A.equal(O.supportsCatalogue(19),false);
A.deepEqual(O.RARITY,{none:998000,uncommon:1900,rare:95,singular:5});
console.log('D20 isolated deterministic calibration PASS: '+JSON.stringify({sample:100000,denominator:100,selected,counts,noActualBirths:true,originalRegistryUnchanged:true}));
