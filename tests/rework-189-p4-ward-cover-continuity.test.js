'use strict';
// Isolated #189: the original, previously cast Arcane Ward can accompany
// a genuinely supported lateral cover move. Physical occupancy, finite
// remaining Ward steps and its original one-minute clock are independent.
const test=require('node:test'),A=require('node:assert/strict'),
 Q=require('../rules/typed-quantity'),
 Cover=require('../rules/tactical-cover');
const elapsed=n=>Q.make('elapsed',String(n)),
 distance=n=>Q.make('distance',String(n));
const expiry=elapsed(60000000);
const actualWard=(steps=3,until=expiry)=>({
 wardSource:'arcane_ward',
 ward:{steps,magnitude:0},
 candidateWardExpiresAt:until
});
const current=elapsed(4000000),
 details=()=>({
 originalActiveWardDuringMotion:true,
 noUnverifiedActivePowerOrArmour:true
}),lane=()=>({
 origin:Cover.WITNESS,site:'forest',
 kind:'copperwood trunks',
 source:'Engine-established copperwood trunks in Copperwood Verge',
 lateralTravel:distance(700),
 actuallyTraversableLateralLane:true,
 noThirdBodyContactOrAutomaticShelter:true,
 currentCoverAndEnemySightlineObservation:
  'The existing tree covers only the observed part of this real lane; the caster crosses it with the previously established Ward visible.',
 originalActiveWardDuringMotion:true
});
test('a genuinely cast finite Ward crosses sourced cover without new cast, attack, or Mana and with original expiry intact',()=>{
 const original=actualWard(),old=JSON.stringify(original),
  witness=details(),opportunity=lane(),
  move=Cover.originalWardMotion(original,{elapsed:current},witness,opportunity);
 A.equal(move.origin,Cover.WARD_MOTION);
 A.equal(move.stepsBefore,3);
 A.deepEqual(move.originalExpiry,expiry);
 A.equal(move.expiresAtEnd,false);
 A.equal(move.noNewManaOrWardCast,true);
 A.equal(JSON.stringify(original),old,'Preflight must be pure and consume no supernatural resources');
 A.equal(Cover.originalWardMotion({ward:null},{elapsed:current},{},{}),null);
 A.throws(()=>Cover.originalWardMotion(original,{elapsed:current},
  {...witness,noUnverifiedActivePowerOrArmour:undefined},opportunity),
  /First-Circle Ward|authentic active/);
 A.throws(()=>Cover.originalWardMotion(original,{elapsed:current},
  {...witness,noArmourWardWeaponOrActivePower:true},opportunity),
  /First-Circle Ward|authentic active/);
 A.throws(()=>Cover.originalWardMotion(original,{elapsed:current},
  witness,{...opportunity,originalActiveWardDuringMotion:undefined}),
  /First-Circle Ward|authentic active/);
});
test('a made-up, exhausted, expired, or non-Arcane shield cannot grant movement protection',()=>{
 A.throws(()=>Cover.originalWardMotion(
  {ward:null},{elapsed:current},details(),lane()),
  /No active original Arcane Ward/);
 A.throws(()=>Cover.originalWardMotion(
  actualWard(3,elapsed(7000000)),{elapsed:current},details(),lane()),
  /expires within the unresolved/);
 A.throws(()=>Cover.originalWardMotion(
  {...actualWard(),wardSource:'unverified-household-ward'},
  {elapsed:current},details(),lane()),/authentic active First-Circle Ward/);
 A.throws(()=>Cover.originalWardMotion(
  {...actualWard(),ward:{steps:5,magnitude:0}},
  {elapsed:current},details(),lane()),/authentic active First-Circle Ward/);
 const atEnd=Cover.originalWardMotion(
  actualWard(2,elapsed(8000000)),{elapsed:current},details(),lane());
 A.equal(atEnd.expiresAtEnd,true,
  'A Ward reaching its exact original expiry after four real seconds cannot protect another action');
});
function originalCast(){
 return {source:{index:1,intent:'cast_ward',witness:{
  details:{elapsed:elapsed(0)}},result:{
  position:{steps:1,elapsed:elapsed(4000000)},
  wardEvent:{action:'cast_ward',cast:true,resourceSpent:2,
   remainingSteps:3,active:true,expired:false},
  learnedTechnique:{techniqueId:'arcane_ward',resourceSpent:2}
 }}};
}
function coverRow(index,intent,stepsBefore,stepsAfter,{hit=false,end=false}={}){
 const from=elapsed((index-1)*4000000),p=actualWard(stepsBefore),
  opportunity=lane(),d={...details(),coverOpportunity:opportunity,elapsed:from},
  source=Cover.originalWardMotion(p,{elapsed:from},d,opportunity),
  wardContinuity={...source,stepsAfter,
   absorbedRealContact:hit,expired:end||stepsAfter===0},
  observed={origin:Cover.ORIGIN,action:intent,
   site:'forest',kind:opportunity.kind,source:opportunity.source,
   lateralTravel:opportunity.lateralTravel,wardContinuity,
   effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true};
 return {source:{index,intent,witness:{details:d},result:{
  position:{steps:index,elapsed:elapsed(index*4000000)},
  outcomes:{player:{result:hit?'Arcane Ward absorbed':'no effect'}},
  coverEvent:observed
 }}};
}
function fight(rows,occupied=null){
 return {battle:{mode:'tactical-v2',terrain:'forest',
  tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{
   coverStart:null,partnerRound:1,
   wardStart:{source:null,ward:null,expires:null},
   tacticalMaterialsStart:{}
  },rows},playerCover:occupied
 }};
}
test('archived cover movement traces the original successful Arcane cast and conserved Ward steps through both directions',()=>{
 const cast=originalCast(),taken=coverRow(2,'take_cover',3,2,{hit:true}),
  left=coverRow(3,'leave_cover',2,2),
  scene=fight([cast,taken,left]);
 A.equal(Cover.verifyArchivedChain(scene),true);
 A.equal(Cover.verifyArchivedChain(fight([cast,taken],{
  kind:'copperwood trunks',
  source:'Engine-established copperwood trunks in Copperwood Verge',
  location:'forest',terrain:'forest',establishedRound:2
 })),true);
 const changed=structuredClone(scene);
 changed.battle.tacticalActions.rows[1].source.result.coverEvent.wardContinuity.stepsAfter=3;
 A.equal(Cover.verifyArchivedChain(changed),false,
  'An actual original blocked hit must consume Ward steps, not create a free full shield');
 const falseSource=structuredClone(scene);
 falseSource.battle.tacticalActions.rows[1].source.witness.details.coverOpportunity.originalActiveWardDuringMotion=false;
 A.equal(Cover.verifyArchivedChain(falseSource),false);
 const forged=structuredClone(scene);
 forged.battle.tacticalActions.rows.shift();
 forged.battle.tacticalActions.rows.forEach((r,i)=>{
  r.source.index=i+1;r.source.result.position.steps=i+1;
 });
 A.equal(Cover.verifyArchivedChain(forged),false,
  'A re-labelled source cannot invent the original earlier spell cast');
 const extraLife=structuredClone(scene);
 extraLife.battle.tacticalActions.rows[2].source.result.coverEvent.wardContinuity.originalExpiry=elapsed(120000000);
 A.equal(Cover.verifyArchivedChain(extraLife),false,
  'Archived movement cannot extend the real one-minute Ward');
});
