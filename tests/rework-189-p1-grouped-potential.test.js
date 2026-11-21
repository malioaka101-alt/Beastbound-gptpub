'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const G=require('../rules/grouped-potential'),F=require('./fixtures/rework-189-isolated-state');
const id={seed:189,actorId:'fixture:189:founder',originHash:'a'.repeat(64)};
const p=G.founder(id);
A.deepEqual(p.anchors,{meridian:6,arcane:6,soul:6,physiqueEvolution:7,bloodlineBeast:4,comprehensionMastery:6});
A.deepEqual(p.potential,{meridianBreadth:6,gateStability:7,manaCoreArchitecture:5,elementalAffinity:6,
 soulDepth:7,soulResilience:7,physicalAdaptation:7,evolutionaryPlasticity:7,traitIntegration:5,
 bloodlineExpression:3,lineageCompatibility:5,synchronisation:4,comprehension:7,techniqueCreativity:6});
A.deepEqual(G.founder({...id}),p,'stable canonical identity');
A.equal(G.verifyFounder(JSON.parse(JSON.stringify(p)),id),true);
A.equal(Object.isFrozen(p)&&Object.isFrozen(p.potential)&&Object.isFrozen(p.anchors),true);
A.equal(G.verifyFounder({...p,potential:{...p.potential,meridianBreadth:9}},id),false);
A.equal(G.verifyFounder({...p,anchors:{...p.anchors,arcane:9}},id),false);
A.equal(G.verifyFounder(p,{...id,actorId:'fixture:189:other'}),false);
A.equal(G.verifyFounder(p,{...id,originHash:'b'.repeat(64)}),false);
A.equal(G.verifyFounder(p,{...id,seed:190}),false);
for(const bad of [null,{}, {...id,seed:0},{...id,seed:'189'},{...id,seed:0x100000000},
 {...id,actorId:'x\n'},{...id,actorId:'a|b'},{...id,originHash:'a'.repeat(64)+'\n'},
 {...id,name:'Renamed person'},{...id,anchors:{arcane:9}}])A.throws(()=>G.founder(bad),/Stable original actor identity/);
const s=F.newIsolatedV2(189),before=JSON.stringify(s),rng=s.rngState;
const counts=Array(9).fill(0),seals=new Set();
let pairs=0,opposite=0,total=0;
for(let i=0;i<3000;i++){
 const x={seed:189,actorId:'fixture:founder_'+i,originHash:C.createHash('sha256').update('founder:'+i).digest('hex')};
 const q=G.founder(x);seals.add(q.seal);
 A.equal(Object.keys(q.potential).length,14);
 for(const [group,fields] of Object.entries(G.GROUPS)){
  const anchor=q.anchors[group];A.ok(Number.isInteger(anchor)&&anchor>=1&&anchor<=9);counts[anchor-1]++;
  for(const field of fields){const v=q.potential[field];A.ok(Number.isInteger(v)&&v>=1&&v<=9&&Math.abs(v-anchor)<=2);total++;}
  for(let k=0;k<fields.length;k++)for(let j=k+1;j<fields.length;j++){
   const a=q.potential[fields[k]],b=q.potential[fields[j]];
   if(Math.min(a,b)<=2&&Math.max(a,b)>=8)opposite++;
   pairs++;A.ok(Math.abs(a-b)<=4);
  }
 }
}
A.equal(seals.size,3000);A.equal(opposite,0);A.equal(total,42000);
const n=18000;
for(let i=0;i<9;i++)A.ok(Math.abs(counts[i]/n-G.ANCHOR[i]/100)<0.02,'deterministic sample within two percentage points');
A.equal(JSON.stringify(s),before,'generation has no actor side effect');
A.equal(s.rngState,rng,'no game dice consumed');
console.log('P1 founder potential PASS: golden vector, source seal, tamper rejection, 3000 profiles / '+n+' anchors / '+total+' fields / '+pairs+' sibling pairs; histogram '+JSON.stringify(counts));
