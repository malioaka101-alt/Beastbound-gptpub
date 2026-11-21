'use strict';
// The original human birth resolver has no live birth owner yet.
// Three generations of controlled, distinct biological origin fixtures.
// Ancestor evidence is supplied privately, not by a player request.
const A=require('node:assert/strict'),H=require('../world/origin-heredity'),G=require('../rules/grouped-potential');
const seed=189;
function founder(id){
 const bio={id,originSourceHash:H.hash({id,source:'controlled biological founder'}),
  physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),
  systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),
  bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}};
 return {bio,profile:G.founder({seed,actorId:id,originHash:bio.originSourceHash})};
}
const ancestry=new Map();
function birth(id,parents,evidence=ancestry){
 const sorted=parents.slice().sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
 const source={origin:'recorded-human-birth-v1',childId:id,
  parentIds:sorted.map(p=>p.bio.id),sourceHashes:sorted.map(p=>p.bio.originSourceHash),
  birthWitnessHash:H.hash({id,parents:sorted.map(p=>p.bio.id)})};
 const args={seed,source,parents:sorted.map(p=>p.bio),
  groupedParents:sorted.map(p=>({id:p.bio.id,profile:p.profile})),ancestry:evidence};
 const result=H.groupedHumanBirth(args);
 const profile=result.groupedPotential;
 const bio={id,originSourceHash:result.pattern.birthSourceHash,
  physical:result.pattern.physical,systemAptitude:result.pattern.systemAptitude,
  bloodline:result.pattern.bloodline};
 return {bio,profile,args,source,parents:sorted.map(p=>p.profile)};
}
function remember(child){ancestry.set(child.bio.id,{birth:child.source,parents:child.parents});}
const one=birth('first_generation_a',[founder('a'),founder('b')]);remember(one);
const two=birth('first_generation_b',[founder('c'),founder('d')]);remember(two);
const three=birth('second_generation',[one,two]);remember(three);
const four=birth('third_generation',[three,founder('e')]);remember(four);
A.equal(four.profile.source.kind,'human-birth');
A.deepEqual(four.profile.source.parents.map(p=>p.actorId),four.source.parentIds);
A.ok(Object.values(four.profile.provenance).every(p=>['parental','independent-prior'].includes(p)));
A.deepEqual(H.groupedHumanBirth(four.args).groupedPotential,four.profile);
const identity={seed,actorId:four.bio.id,originHash:four.bio.originSourceHash};
A.ok(G.verifyBirth(JSON.parse(JSON.stringify(four.profile)),identity,four.source,four.parents,ancestry));
A.equal(G.verifyBirth(four.profile,identity,four.source,four.parents),false,'checksum alone cannot verify inherited parent');
const missing=new Map(ancestry);missing.delete(one.bio.id);
A.equal(G.verifyBirth(four.profile,identity,four.source,four.parents,missing),false);
const wrong=new Map(ancestry);
wrong.set(one.bio.id,{...wrong.get(one.bio.id),birth:{...one.source,birthWitnessHash:'f'.repeat(64)}});
A.equal(G.verifyBirth(four.profile,identity,four.source,four.parents,wrong),false);
const tampered=new Map(ancestry);
tampered.set(three.bio.id,{birth:three.source,parents:three.parents.map((p,i)=>i===0?{...p,anchors:{...p.anchors,soul:0}}:p)});
A.equal(G.verifyBirth(four.profile,identity,four.source,four.parents,tampered),false);
const disguise=G.founder({seed,actorId:three.bio.id,originHash:three.bio.originSourceHash});
const replacement=four.parents.map(p=>p.source.actorId===three.bio.id?disguise:p);
A.throws(()=>G.fromBirth(identity,four.source,replacement,ancestry),/unverified grouped biological parent/);
A.throws(()=>G.fromBirth(identity,four.source,four.parents.map(p=>p.source.actorId===three.bio.id?null:p),ancestry),/cannot be treated as unavailable/);
A.throws(()=>G.fromBirth(identity,four.source,four.parents,{}),/ancestry evidence/);
A.throws(()=>G.fromBirth(identity,four.source,four.parents,new Map(Array.from({length:8193},(_,i)=>[i,null]))),/oversized/);
// Replay with reordered caller inputs retains original source and exact result.
A.deepEqual(H.groupedHumanBirth({...four.args,parents:four.args.parents.slice().reverse(),
 groupedParents:four.args.groupedParents.slice().reverse()}).groupedPotential,four.profile);
for(const child of [one,two,three,four]){
 A.equal(Object.keys(child.profile.potential).length,14);
 A.equal(Object.keys(child.profile.anchors).length,6);
 A.ok(!Object.hasOwn(child.profile,'ranks')&&!Object.hasOwn(child.profile,'techniques'));
}
console.log('P1 multigenerational H1 PASS: three generations, four birth records, full source replay, missing/tampered ancestor and false founder rejected');
