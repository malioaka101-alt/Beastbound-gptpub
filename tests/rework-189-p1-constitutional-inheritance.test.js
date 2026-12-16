'use strict';
// Source-controlled biological fixture; no live human birth is claimed.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 H=require('../world/origin-heredity'),G=require('../rules/grouped-potential'),C=require('../rules/congenital-origins');
const seed=189;
const ancestry=new Map(),constitutionalAncestry=new Map(),biologicalAncestry=new Map();
function founder(i){
 const id='fixture:congenital:'+i,originSourceHash=Crypto.createHash('sha256').update('origin:'+i).digest('hex');
 const identity={seed,actorId:id,originHash:originSourceHash};
 const profile=G.founder(identity),record=C.founder(identity,profile);
 return {bio:{id,originSourceHash,physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),
  systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),
  bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}},profile,record};
}
function birth(id,parents){
 const p=parents.slice().sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
 const source={origin:'recorded-human-birth-v1',childId:id,parentIds:p.map(x=>x.bio.id),
  sourceHashes:p.map(x=>x.bio.originSourceHash),birthWitnessHash:H.hash({id,day:100})};
 const args={seed,source,parents:p.map(x=>x.bio),groupedParents:p.map(x=>({id:x.bio.id,profile:x.profile})),
  constitutionalParents:p.map(x=>({id:x.bio.id,record:x.record})),ancestry,constitutionalAncestry};
 const result=H.groupedHumanBirth(args);
 const bio={id,originSourceHash:result.pattern.birthSourceHash,physical:result.pattern.physical,
  systemAptitude:result.pattern.systemAptitude,bloodline:result.pattern.bloodline};
 return {bio,profile:result.groupedPotential,record:result.congenitalOrigin,args,
  source,gParents:p.map(x=>x.profile),cParents:p.map(x=>x.record)};
}
function remember(c){
 ancestry.set(c.bio.id,{birth:c.source,parents:c.gParents});
 constitutionalAncestry.set(c.bio.id,{parents:c.cParents});
 biologicalAncestry.set(c.bio.id,{source:c.source,parents:c.args.parents});
}
const a=founder(106),facet=founder(4552),silent=founder(16391),ordinary=founder(0);
A.equal(a.record.latentVariant.templateId,'iron-reed-tendons');
A.equal(facet.record.latentVariant.templateId,'facet-sight-membrane');
A.equal(silent.record.latentVariant.templateId,'silent-furnace-physique');
A.equal(ordinary.record.latentVariant,null);
let b;
for(let i=107;i<20000&&!b;i++){
 const id={seed,actorId:'fixture:congenital:'+i,originHash:Crypto.createHash('sha256').update('origin:'+i).digest('hex')};
 if(C.rarity(id)==='uncommon')b=founder(i);
}
A.ok(b,'second independently generated carrier');
const locus='tendon-elastic-weave',counts=[0,0,0];
for(let i=0;i<1600;i++){
 const c=birth('carrier_child_'+i,[a,b]);
 const l=c.record.loci[locus];
 A.equal(l.developmentalState,'phenotype-unestablished');
 const v=l.copies.filter(x=>x==='iron-reed').length;counts[v]++;
 A.equal(l.eligibility,v?'genetically-eligible':'ordinary');
 A.equal(Object.hasOwn(c.record,'abilities'),false);
}
for(const [i,p] of [.25,.5,.25].entries())A.ok(Math.abs(counts[i]/1600-p)<.045,'biparental diploid sampling');
A.equal(C.eligibility(['ordinary','iron-reed'],'iron-reed',2),'carrier-only');
A.equal(C.eligibility(['iron-reed','iron-reed'],'iron-reed',2),'genetically-eligible');
A.equal(C.eligibility([null,'iron-reed'],'iron-reed',2),'unresolved');
A.equal(C.eligibility(['ordinary','ordinary'],'iron-reed',1),'ordinary');
A.throws(()=>C.eligibility(['forged','ordinary'],'iron-reed',1),/Invalid diploid/);
let mixed;
for(let i=0;i<40&&!mixed;i++){
 const c=birth('mixed_child_'+i,[a,facet]);
 if(c.record.loci[locus].eligibility==='genetically-eligible'&&
  c.record.loci['mana-interface-membrane'].eligibility==='genetically-eligible')mixed=c;
}
A.ok(mixed,'two separate real source loci can coexist without granting powers');remember(mixed);
const next=birth('constitutional_grandchild',[mixed,silent]);remember(next);
const final=birth('constitutional_third_generation',[next,ordinary]);
const identity={seed,actorId:final.bio.id,originHash:final.bio.originSourceHash};
A.ok(C.verifyBirth(final.record,identity,final.source,final.profile,final.gParents,final.cParents,ancestry,constitutionalAncestry));
A.deepEqual(H.groupedHumanBirth(final.args).congenitalOrigin,final.record);
const bad=new Map(constitutionalAncestry);
bad.set(mixed.bio.id,{parents:mixed.cParents.map((p,i)=>i?{...p,incidence:'forged'}:p)});
A.equal(C.verifyBirth(final.record,identity,final.source,final.profile,final.gParents,final.cParents,ancestry,bad),false);
const missing=new Map(constitutionalAncestry);missing.delete(mixed.bio.id);
A.equal(C.verifyBirth(final.record,identity,final.source,final.profile,final.gParents,final.cParents,ancestry,missing),false);
const fallback=birth('unknown_legacy_parent',[a,{bio:ordinary.bio,profile:null,record:null}]);
A.ok(Object.values(fallback.record.loci).every(l=>l.copies.includes(null)));
A.equal(fallback.record.source.parents.find(x=>x.actorId===ordinary.bio.id).seal,null);
const noClaim={...fallback.args,constitutionalParents:fallback.args.constitutionalParents.map(p=>p.id===ordinary.bio.id?{...p,record:ordinary.record}:p)};
A.throws(()=>H.groupedHumanBirth(noClaim),/Unavailable parent/);
A.throws(()=>H.groupedHumanBirth({...final.args,constitutionalParents:[{id:'adoptive-parent',record:ordinary.record},final.args.constitutionalParents[1]]}),/actual biological parents/);
// Replay all three ancestry components from the original birth inputs,
// not merely the grouped/genetic seals. The founder physical values and
// birth witnesses here remain explicit controlled fixtures.
const full={...final.args,biologicalAncestry};
const result=H.replayRecordedHumanBirth(full);
A.deepEqual(result,H.groupedHumanBirth(final.args));
A.equal(H.verifyRecordedHumanBirth(JSON.parse(JSON.stringify(result)),full),true);
A.deepEqual(H.replayRecordedHumanBirth({...full,parents:[...full.parents].reverse()}),result);
const sourceBefore=JSON.stringify(full.source),parentsBefore=JSON.stringify(full.parents);
const altered=structuredClone(result);altered.pattern.physical.resilience++;
A.equal(H.verifyRecordedHumanBirth(altered,full),false);
const forgedPhenotype=structuredClone(result);forgedPhenotype.congenitalPhenotype.seal='0'.repeat(64);
A.equal(H.verifyRecordedHumanBirth(forgedPhenotype,full),false);
const omit=new Map(biologicalAncestry);omit.delete(mixed.bio.id);
A.throws(()=>H.replayRecordedHumanBirth({...full,biologicalAncestry:omit}),/same recorded birth/);
const changed=structuredClone(full.parents);
changed.find(p=>p.id===next.bio.id).physical.resilience=0;
if(changed.find(p=>p.id===next.bio.id).physical.resilience===next.bio.physical.resilience)changed.find(p=>p.id===next.bio.id).physical.resilience=100;
A.throws(()=>H.replayRecordedHumanBirth({...full,parents:changed}),/differs from original birth replay/);
const older=new Map(biologicalAncestry),olderRecord=structuredClone(older.get(next.bio.id));
const predecessor=olderRecord.parents.find(p=>p.id===mixed.bio.id);
predecessor.systemAptitude.soul=predecessor.systemAptitude.soul===100?0:100;
older.set(next.bio.id,olderRecord);
A.throws(()=>H.replayRecordedHumanBirth({...full,biologicalAncestry:older}),/differs from original birth replay/);
const swapped=new Map(biologicalAncestry);swapped.set(next.bio.id,{...swapped.get(next.bio.id),source:{...next.source,birthWitnessHash:'f'.repeat(64)}});
A.throws(()=>H.replayRecordedHumanBirth({...full,biologicalAncestry:swapped}),/same recorded birth/);
const unrelated=new Map(biologicalAncestry);unrelated.set('unrelated',biologicalAncestry.get(mixed.bio.id));
A.throws(()=>H.replayRecordedHumanBirth({...full,biologicalAncestry:unrelated}),/Unrelated/);
A.throws(()=>H.replayRecordedHumanBirth({...full,source:{...full.source,birthWitnessHash:'bad'}}),/birth identity/);
A.throws(()=>H.replayRecordedHumanBirth({...full,source:{...full.source,childId:full.source.parentIds[0]}}),/birth identity/);
A.equal(JSON.stringify(full.source),sourceBefore);A.equal(JSON.stringify(full.parents),parentsBefore);
const unknown=H.replayRecordedHumanBirth({...fallback.args,ancestry:new Map(),constitutionalAncestry:new Map(),biologicalAncestry:new Map()});
A.ok(Object.values(unknown.congenitalOrigin.loci).every(l=>l.copies.includes(null)));
console.log('Strict complete birth replay PASS: inherited Origin Pattern, grouped potential, genotype and phenotype; missing, conflicting and forged ancestry rejected; no actual live birth.');
console.log('P1 constitutional inheritance PASS: 1600 carrier offspring '+JSON.stringify(counts)+'; generic recessive eligibility, two independent loci, three generations, explicit unknown copies and tamper rejection; no phenotype granted');
