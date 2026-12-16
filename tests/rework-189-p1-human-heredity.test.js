'use strict';
// Controlled source fixtures only; the original live human-birth owner is
// still absent. Test H1 through the original Origin Pattern source resolver.
const A=require('node:assert/strict'),H=require('../world/origin-heredity'),G=require('../rules/grouped-potential');
const seed=189;
function parent(id){
 const bio={id,originSourceHash:H.hash({id,source:'biological origin fixture'}),
  physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),
  systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),
  bloodline:{id:'fixture-river-lineage',strength:50,expression:'dormant'}};
 const profile=G.founder({seed,actorId:id,originHash:bio.originSourceHash});
 return {bio,profile};
}
const high=[],low=[];
for(let i=0;i<3000&&(high.length<2||low.length<2);i++){
 const p=parent('human_parent_'+String(i).padStart(4,'0'));
 if(p.profile.anchors.meridian===9&&high.length<2)high.push(p);
 if(p.profile.anchors.meridian===2&&low.length<2)low.push(p);
}
A.equal(high.length,2);A.equal(low.length,2);
function evidence(parents,n){
 const sorted=parents.slice().sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
 const source={origin:'recorded-human-birth-v1',childId:'human_child_'+n,
  parentIds:sorted.map(p=>p.bio.id),sourceHashes:sorted.map(p=>p.bio.originSourceHash),
  birthWitnessHash:H.hash({day:100,n,parents:sorted.map(p=>p.bio.id)})};
 return {seed,source,parents:sorted.map(p=>p.bio),groupedParents:sorted.map(p=>({id:p.bio.id,profile:p.profile}))};
}
const arg=evidence(high,'first'),before=JSON.stringify(arg);
const first=H.groupedHumanBirth(arg);
const childId={seed,actorId:arg.source.childId,originHash:H.hash(arg.source)};
A.deepEqual(first.pattern,H.inherit({kind:'human',source:arg.source,parents:arg.parents}));
A.equal(first.groupedPotential.source.kind,'human-birth');
A.equal(first.groupedPotential.source.individualOriginHash,first.pattern.birthSourceHash);
A.equal(G.verifyBirth(first.groupedPotential,childId,arg.source,arg.groupedParents.map(p=>p.profile)),true);
A.deepEqual(H.groupedHumanBirth({...arg,parents:arg.parents.slice().reverse(),groupedParents:arg.groupedParents.slice().reverse()}),first);
A.equal(JSON.stringify(arg),before);
A.notDeepEqual(H.groupedHumanBirth(evidence(high,'second')).groupedPotential,first.groupedPotential);
const fallback=H.groupedHumanBirth({...arg,groupedParents:arg.groupedParents.map((p,i)=>({...p,profile:i===0?null:p.profile}))});
A.deepEqual(fallback.groupedPotential.anchors,G.founder(childId).anchors);
A.deepEqual(fallback.groupedPotential.potential,G.founder(childId).potential);
A.ok(Object.values(fallback.groupedPotential.provenance).every(v=>v==='prior-missing-parent-anchors'));
A.deepEqual(fallback.groupedPotential.source.parents.map(p=>p.actorId),arg.source.parentIds);
A.equal(fallback.groupedPotential.source.parents[0].groupedSeal,null);
A.deepEqual(fallback.pattern,first.pattern,'missing grouped evidence never erases real biological origin');
A.equal(G.verifyBirth({...first.groupedPotential,anchors:{...first.groupedPotential.anchors,meridian:0}},childId,arg.source,arg.groupedParents.map(p=>p.profile)),false);
for(const source of [{...arg.source,origin:'adoptive-family-charter'},{...arg.source,parentIds:[arg.source.parentIds[0],'stranger']},{...arg.source,sourceHashes:['b'.repeat(64),arg.source.sourceHashes[1]]}])
 A.throws(()=>H.groupedHumanBirth({...arg,source}));
A.throws(()=>H.groupedHumanBirth({...arg,groupedParents:[arg.groupedParents[0],{id:'stranger',profile:arg.groupedParents[1].profile}]}),/recorded biological parents/);
A.throws(()=>H.groupedHumanBirth({...arg,groupedParents:arg.groupedParents.map((p,i)=>i===0?{...p,profile:{...p.profile,anchors:{...p.profile.anchors,meridian:1}}}:p)}),/unverified grouped biological parent/);
A.throws(()=>H.groupedHumanBirth({...arg,groupedParents:arg.groupedParents.map((p,i)=>i===0?{...p,profile:low[0].profile}:p)}),/unverified grouped biological parent/);
let highSum=0,lowSum=0,inherited=0,independent=0,high8=0,low8=0;
const n=1800;
for(let i=0;i<n;i++){
 const a=H.groupedHumanBirth(evidence(high,'high_'+i)).groupedPotential,
 b=H.groupedHumanBirth(evidence(low,'low_'+i)).groupedPotential;
 highSum+=a.anchors.meridian;lowSum+=b.anchors.meridian;
 high8+=Number(a.anchors.meridian>=8);low8+=Number(b.anchors.meridian>=8);
 for(const p of [a,b]){
  for(const [group,fields] of Object.entries(G.GROUPS)){
   const k=p.anchors[group];A.ok(k>=1&&k<=9);
   for(const f of fields)A.ok(Math.abs(k-p.potential[f])<=2);
   if(p.provenance[group]==='parental')inherited++;else independent++;
  }
 }
}
A.ok(highSum/n>lowSum/n+2,'real parental effect');
A.ok(high8>low8*5,'strong but not guaranteed high aptitude');
A.ok(Math.abs(inherited/(inherited+independent)-.55)<.025,'H1 inheritance mode distribution');
console.log('P1 H1 biological fixture PASS: '+(2*n)+' offspring, high mean '+(highSum/n).toFixed(3)+', low mean '+(lowSum/n).toFixed(3)+', high8 '+high8+', low8 '+low8+', inherited modes '+inherited+'/'+(inherited+independent));
