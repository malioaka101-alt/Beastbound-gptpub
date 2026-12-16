'use strict';
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 G=require('../rules/grouped-potential'),O=require('../rules/congenital-origins'),P=require('../rules/congenital-phenotype'),
 H=require('../world/origin-heredity'),N=require('../scripts/new-campaign'),Character=require('../rules/character'),
 People=require('../world/emergent-people'),Atlas=require('../world/atlas');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const templates=O.catalogue(2),old=O.catalogue(1);
A.equal(templates.length,24);A.equal(new Set(templates.map(t=>t.id)).size,24);
A.equal(new Set(templates.map(t=>t.locus)).size,24);A.ok(templates.every(t=>t.anatomy&&t.constraint&&t.requiredCopies===1));
A.equal(old.length,3);A.deepEqual(O.catalogue(3),templates);A.deepEqual(O.catalogue(4),templates);A.deepEqual(O.catalogue(5),templates);A.deepEqual(O.catalogue(6),templates);A.deepEqual(O.catalogue(7),templates);A.deepEqual(O.catalogue(8),templates);A.throws(()=>O.catalogue(O.CATALOGUE_VERSIONS.at(-1)+1),/Unsupported/);
// All consumers share this exact finite registry. Historical versions
// remain valid, and a new number is never accepted merely by comparison.
// Explicit release expectation: extend this literal only with an actual accepted registration.
A.deepEqual(O.CATALOGUE_VERSIONS,[1,2,3,4,5,6,7,8]);
for(const version of O.CATALOGUE_VERSIONS)for(const minimum of O.CATALOGUE_VERSIONS){
 A.equal(O.supportsCatalogue(version,minimum),version>=minimum);
 A.ok(P.rulesFor(version));
}
for(const version of [0,O.CATALOGUE_VERSIONS.at(-1)+1,99,'7',null,1.5]){
 A.equal(O.supportsCatalogue(version),false);
 A.throws(()=>O.catalogue(version),/Unsupported/);
 A.throws(()=>P.rulesFor(version),/Unsupported/);
}
A.equal(O.supportsCatalogue(5,0),false);
A.equal(Object.keys(P.rulesFor(6)).length,12);A.equal(Object.keys(P.rulesFor(7)).length,13);
A.deepEqual(Object.keys(P.rulesFor(7)).filter(k=>!P.rulesFor(6)[k]),['deep-basin-dantian']);
A.equal(Object.keys(P.rulesFor(8)).length,14);
A.deepEqual(Object.keys(P.rulesFor(8)).filter(k=>!P.rulesFor(7)[k]),['thousand-current-meridian']);
for(const [id,rule] of Object.entries(P.rulesFor(7)))A.deepEqual(P.rulesFor(8)[id],rule);
// A newly admitted version adds exactly its original calibration and never rewrites a previous version.
const expectedAdditions=[['hollow-crown-core'],['quiet-horizon-soul'],['mirror-thread-anatomy'],['twin-current-identity'],['tidal-marrow'],['lantern-blood'],['hollow-scale-membrane'],['resonant-kin-archive'],['twin-organ-covenant','twin-organ-covenant-sensor'],['void-load-constitution']];
for(const v of O.CATALOGUE_VERSIONS.filter(v=>v>=9)){
 const previous=P.rulesFor(v-1),current=P.rulesFor(v);
 A.deepEqual(Object.keys(current).filter(k=>!previous[k]),expectedAdditions[v-9]);
 for(const [id,rule] of Object.entries(previous))A.deepEqual(current[id],rule);
 A.equal(O.catalogue(v).length,24);A.equal(O.geneticLoci(v).length,v>=17?25:24);
}
A.equal(O.supportsCatalogue(19),false);A.throws(()=>P.rulesFor(19),/Unsupported/);
const opts={seed:18973,slug:'p7_constitution_test',mode:'guided',age:24,path:'undecided',startLocation:'crossing'};
const legacy=N.createIsolatedCandidate(opts).state,s=N.createIsolatedCandidate({...opts,constitutionCatalogueVersion:2}).state;
A.equal(legacy.player.capabilityProfile.congenitalOrigin.source.catalogueVersion,1);
A.equal(s.player.capabilityProfile.congenitalOrigin.source.catalogueVersion,2);
A.equal(s.table.realm.constitutionCatalogueVersion,2);
A.equal(Character.candidatePhenotype(s).loci.length,24);A.equal(Character.candidatePhenotype(legacy).loci.length,3);
A.throws(()=>N.create({...opts,constitutionCatalogueVersion:2}),/isolated development/);
const snapshot=JSON.stringify(s.player.capabilityProfile),rng=s.rngState;
A.deepEqual(Character.candidatePhenotype(JSON.parse(JSON.stringify(s))),s.player.capabilityProfile.congenitalPhenotype);
A.equal(JSON.stringify(s.player.capabilityProfile),snapshot);A.equal(s.rngState,rng);
const w=s.table.realm,people=People.ensure(w),region=Atlas.regions.find(r=>People.siteFor(r.id)==='crossing');
Object.assign(w.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});
Object.assign(w.countries[region.polity],{prosperity:75,stability:78});
const p=People._debug.make(w,people,Math.floor(s.world.minutes/1440),People.sourceDemand(w,region));
A.equal(p.birthSource.constitutionCatalogueVersion,2);A.equal(p.mechanicalFoundation.congenitalPhenotype.loci.length,24);
A.equal(People.verify(w,p),true);
const wrong=structuredClone(p);wrong.mechanicalFoundation.congenitalPhenotype.loci.pop();A.equal(People.verify(w,wrong),false);
function founder(id,version){
 const bio={id,originSourceHash:hash({id,version}),physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),
  systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}};
 const identity={seed:189,actorId:id,originHash:bio.originSourceHash},g=G.founder(identity),o=O.founder(identity,g,version);
 return {bio,g,o,identity};
}
const a=founder('parent-a',1),b=founder('parent-b',2),parents=[a,b];
const source={origin:'recorded-human-birth-v1',childId:'p7-child',parentIds:parents.map(x=>x.bio.id),
 sourceHashes:parents.map(x=>x.bio.originSourceHash),birthWitnessHash:hash('controlled-birth'),constitutionCatalogueVersion:2};
const args={seed:189,source,parents:parents.map(x=>x.bio),groupedParents:parents.map(x=>({id:x.bio.id,profile:x.g})),
 constitutionalParents:parents.map(x=>({id:x.bio.id,record:x.o}))};
const child=H.groupedHumanBirth(args);
A.equal(Object.keys(child.congenitalOrigin.loci).length,24);A.equal(child.congenitalPhenotype.loci.length,24);
for(const t of templates.filter(t=>!old.some(q=>q.id===t.id))){
 const l=child.congenitalOrigin.loci[t.locus];A.equal(l.copies[0],null);
 const v=child.congenitalPhenotype.loci.find(q=>q.templateId===t.id);
 A.equal(v.functionalCalibration,P.RULES[t.id]?'original-functional-channel':'pending-specific-owner');
 if(!P.RULES[t.id]){A.equal(v.structure,null);A.notEqual(v.expression,'expressed');}
}
A.deepEqual(H.groupedHumanBirth(args),child);
A.throws(()=>H.groupedHumanBirth({...args,source:{...source,constitutionCatalogueVersion:1}}),/constitutional founder|constitutional parent/);
A.equal(O.verifyFounder(b.o,b.identity,b.g),false);A.equal(O.verifyFounder(b.o,b.identity,b.g,2),true);
A.equal(P.founder(b.identity,b.g,b.o,2).loci.length,24);
console.log('P7 24 versioned congenital seeds, native candidate founding, legacy unknown loci and controlled biological inheritance PASS (only implemented functions may express)');

// Genuine original player and independent foundations; the grouped law
// is private and does not express a dormant congenital organ or award rank.
{
 const Potential=require('../rules/potential-mechanics'),I=require('../rules/beast-origin-integration'),Evolution=require('../rules/independent-original-human-evolution');
 const before=JSON.stringify(s),identityBefore=JSON.stringify(p.mechanicalFoundation);
 for(const stage of [3,4,5,6,7,8,'evolution']){
  for(const actor of ['player',p.actorId]){
   const proof=Potential.biologicalAptitude(s,stage,actor),weights=Potential.BIOLOGICAL_WEIGHTS[stage];
   A.equal(proof.score,Math.round(Object.entries(weights).reduce((sum,[k,v])=>sum+Potential.readForActor(s,k,actor).score*v,0)/100));
   A.equal(proof.modifier,Potential.bonus(proof.score));A.equal(proof.noStageCap,true);
   if(stage!=='evolution'){
    const baseline=I.stageSpec(stage,1,12,2,0),actual=I.stageSpec(stage,1,12,2,proof.modifier);
    A.equal(actual.modifier-baseline.modifier,proof.modifier);
    A.equal(actual.dc,baseline.dc);A.equal(actual.cost,baseline.cost);A.equal(actual.minimum,baseline.minimum);
   }else{
    const baseline=Evolution.spec(0,100,12,2),actual=Evolution.spec(0,100,12,2,proof);
    A.equal(actual.modifier-baseline.modifier,proof.modifier);A.deepEqual(actual.groupedAptitude,proof);A.deepEqual(actual.materials,baseline.materials);
    A.equal(actual.minutes,baseline.minutes);A.equal(actual.dc,baseline.dc);
   }
  }
 }
 A.equal(JSON.stringify(s),before);A.equal(JSON.stringify(p.mechanicalFoundation),identityBefore);
 const bad=structuredClone(s);bad.player.capabilityProfile.congenitalPhenotype.seal='foreign';
 A.throws(()=>Potential.biologicalAptitude(bad,3),/phenotype is not verified/);
 A.throws(()=>Potential.biologicalAptitude(legacy,9),/Original biological operation/);
}
