'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),
 Q=require('../rules/typed-quantity'),Cover=require('../rules/tactical-cover'),
 GM=require('../scripts/gm-engine-handoff');
const originalSite=()=>({
 mechanicsVersion:2,world:{location:'forest',minutes:1000},
 player:{partnerIds:[],name:'One Traveller',stamina:8,mana:4,qi:3,
  coins:5,inventory:{}},beasts:{},table:{
  combatants:{player:{wounds:[0,0,0],status:'ok'}}}});
test('GM source handoff distinguishes original present companions from unconfirmed identities',()=>{
 const s=originalSite();
 s.player.partnerIds=['companion_one'];
 s.beasts.companion_one={id:'companion_one',name:'Known companion',away:false};
 let before=GM.snapshot(s);
 assert.equal(before.witnessedNearbyPartners.length,0);
 assert.deepEqual(before.unconfirmedPartnerPresenceIds,['companion_one']);
 s.beasts.companion_one.location='forest';
 const after=GM.snapshot(s);
 assert.equal(after.witnessedNearbyPartners.length,1);
 assert.equal(GM.between(before,after,{mode:'rule'}).currentlyWitnessedCompanions[0].name,'Known companion');
});
test('the exact established original damaged structure does not retain its full defensive cover bonus',()=>{
 const s=originalSite(),link={
  featureId:'copperwood_01',sourceHash:'a'.repeat(64),
  actuallySamePhysicalFeature:true,noAssumedRepairOrNewFeature:true,
  directObservedRelation:'This is exactly the same observed damaged source-owned copperwood trunk and its original supporting roots.'};
 s.battle={mode:'tactical-v2',round:4,playerCover:{
  kind:'copperwood trunks',source:'Engine-established copperwood trunks in Copperwood Verge',
  location:'forest',terrain:'forest',establishedRound:2,materialLink:link},
  tacticalMaterials:{copperwood_01:{
   sourceHash:link.sourceHash,primaryFace:'fractured',
   primaryRemaining:Q.make('impact-work','0'),
   secondaryRemaining:Q.make('impact-work','700')}}};
 assert.equal(Cover.bonus(s),1);
 s.battle.tacticalMaterials.copperwood_01.secondaryRemaining=Q.make('impact-work','0');
 assert.equal(Cover.bonus(s),0);
});
