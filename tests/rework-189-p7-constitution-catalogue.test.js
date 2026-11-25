'use strict';
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 G=require('../rules/grouped-potential'),O=require('../rules/congenital-origins'),P=require('../rules/congenital-phenotype'),
 H=require('../world/origin-heredity'),N=require('../scripts/new-campaign'),Character=require('../rules/character'),
 People=require('../world/emergent-people'),Atlas=require('../world/atlas');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const templates=O.catalogue(2),old=O.catalogue(1);
A.equal(templates.length,24);A.equal(new Set(templates.map(t=>t.id)).size,24);
A.equal(new Set(templates.map(t=>t.locus)).size,24);A.ok(templates.every(t=>t.anatomy&&t.constraint&&t.requiredCopies===1));
A.equal(old.length,3);A.throws(()=>O.catalogue(3),/Unsupported/);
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
