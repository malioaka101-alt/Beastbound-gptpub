'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Q=require('../rules/typed-quantity'),Cover=require('../rules/tactical-cover');
const work=n=>Q.make('impact-work',String(n));
const link={featureId:'copperwood_01',sourceHash:'a'.repeat(64),
 actuallySamePhysicalFeature:true,noAssumedRepairOrNewFeature:true,
 directObservedRelation:'This is exactly the same original copperwood surface previously hit in front of the player.'};
const state=(p,s)=>({mechanicsVersion:2,world:{location:'crossing'},
 battle:{mode:'tactical-v2',round:5,playerCover:{
  location:'crossing',kind:'copperwood trunks',
  source:'Engine-established copperwood trunks in Copperwood Verge',
  establishedRound:3,materialLink:link},
  tacticalMaterials:{[link.featureId]:{sourceHash:link.sourceHash,
   primaryFace:p?'intact':'fractured',
   primaryRemaining:work(p),secondaryRemaining:work(s)}}}});
test('intact source-linked cover supplies only established modest exposure',()=>{
 const st=state(100,800);
 A.equal(Cover.verifiedMaterialLink(st,link),true);
 A.equal(Cover.protectedExposure(st,link),2);
});
test('fractured original face cannot offer unbroken protection',()=>{
 A.equal(Cover.protectedExposure(state(0,700),link),1);
 A.equal(Cover.protectedExposure(state(0,0),link),0);
});
test('an unverified material identity cannot grant structural credit',()=>{
 const st=state(100,700);
 A.equal(Cover.verifiedMaterialLink(st,{...link,sourceHash:'b'.repeat(64)}),false);
});
