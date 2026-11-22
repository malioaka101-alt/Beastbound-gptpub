'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const K=require('../rules/tactical-cover'),Q=require('../rules/typed-quantity');
const witness={origin:K.WITNESS,site:'forest',kind:'copperwood trunks',
 source:'Engine-established copperwood trunks in Copperwood Verge',
 lateralTravel:Q.make('distance','700')};
const base=()=>({battle:{mode:'tactical-v2',terrain:'forest',tacticalOpening:{
 source:{location:'forest'}},tacticalActions:{initial:{coverStart:null,partnerRound:1},rows:[]},
 playerCover:null}});
function row(index,intent,coverEvent,details={}){
 return {source:{index,intent,witness:{details},result:{
  position:{steps:index},...(coverEvent?{coverEvent}:{})}}};
}
test('cover exists only after one genuine sourced occupation and a completed action',()=>{
 const q=base(),r={origin:K.ORIGIN,action:'take_cover',site:'forest',
  kind:witness.kind,source:witness.source,lateralTravel:witness.lateralTravel,
  effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true};
 q.battle.tacticalActions.rows=[row(1,'take_cover',r,{coverOpportunity:witness})];
 q.battle.playerCover={kind:witness.kind,source:witness.source,location:'forest',
  terrain:'forest',establishedRound:1};
 A.equal(K.verifyArchivedChain({battle:q.battle}),true);
 q.battle.playerCover.establishedRound=0;
 A.equal(K.verifyArchivedChain({battle:q.battle}),false);
});
test('leaving real cover removes defence and no other action may invent cover',()=>{
 const q=base(),r={origin:K.ORIGIN,action:'take_cover',site:'forest',
  kind:witness.kind,source:witness.source,lateralTravel:witness.lateralTravel,
  effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true};
 q.battle.tacticalActions.rows=[
  row(1,'take_cover',r,{coverOpportunity:witness}),
  row(2,'withdraw',null,{})];
 A.equal(K.verifyArchivedChain({battle:q.battle}),true);
 q.battle.tacticalActions.rows.push(row(3,'guard',r,{}));
 A.equal(K.verifyArchivedChain({battle:q.battle}),false);
});
