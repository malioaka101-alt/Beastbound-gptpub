'use strict';
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 G=require('../rules/grouped-potential'),C=require('../rules/congenital-origins');
const make=i=>({seed:189,actorId:'fixture:congenital:'+i,
 originHash:Crypto.createHash('sha256').update('origin:'+i).digest('hex')});
const cases=[[0,'none',null],[106,'uncommon','iron-reed-tendons'],
 [4552,'rare','facet-sight-membrane'],[16391,'singular','silent-furnace-physique']];
for(const [i,incidence,template] of cases){
 const id=make(i),grouped=G.founder(id),record=C.founder(id,grouped);
 A.equal(record.incidence,incidence);A.equal(record.latentVariant?.templateId??null,template);
 A.equal(record.latentVariant?.developmentalState??null,template?'phenotype-unestablished':null);
 A.equal(record.latentVariant?.copies.length??0,template?2:0);
 A.ok(C.verifyFounder(JSON.parse(JSON.stringify(record)),id,grouped));
 A.deepEqual(C.founder(id,grouped),record);
 A.equal(record.source.groupedSourceSeal,grouped.seal);
 A.equal(Object.hasOwn(record,'abilities'),false);A.equal(Object.hasOwn(record,'phenotype'),false);
 A.equal(C.verifyFounder({...record,incidence:'forged'},id,grouped),false);
 A.throws(()=>C.founder(make(i+1),grouped),/Verified original human founding profile/);
 if(template)A.equal(C.verifyFounder({...record,latentVariant:{...record.latentVariant,developmentalState:'expressed'}},id,grouped),false);
}
const exact={none:0,uncommon:0,rare:0,singular:0};
for(let n=0;n<1000000;n++)exact[C.category(n)]++;
A.deepEqual(exact,C.RARITY);
for(const n of [-1,1000000,0.5,'0',NaN])A.throws(()=>C.category(n),/Invalid congenital origin draw/);
const counts={none:0,uncommon:0,rare:0,singular:0};
for(let i=0;i<300000;i++)counts[C.rarity(make(i))]++;
A.deepEqual(counts,{none:299395,uncommon:570,rare:32,singular:3},'independently checked SHA256 reference sample');
console.log('P1 congenital origin PASS: exact million-way distribution; 300000 identity sample '+JSON.stringify(counts)+'; deterministic golden rare patterns, no expressed phenotype or granted power');
