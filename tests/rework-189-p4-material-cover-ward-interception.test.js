'use strict';
// #189 P4: the SAME original measured finite material is physically hit
// on the ONE source-resolved opponent check which misses a genuinely
// covered body only because of that original occupied physical barrier.
// Neither a learned Ward nor another patient must receive the same hit.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),
 Q=require('../rules/typed-quantity'),
 Material=require('../rules/tactical-material-response'),
 Cover=require('../rules/tactical-cover'),
 Continuity=require('../rules/tactical-material-continuity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const work=x=>Q.make('impact-work',String(x));
const observation='The single original copperwood trunk is exactly across the current independent animal’s physical attack lane, not another distant tree, and the human stays behind it.';
const a=()=>({origin:Material.ORIGIN,materialSourceId:'copperwood_01',
 site:'forest',observedAtMinute:100,
 primaryWorkCapacity:work(100),secondaryWorkCapacity:work(110),
 currentSurfaceMaterialObservation:'The already measured copperwood trunk is an actual finite primary face, not a fresh magical wall.',
 fractureCalibrationObservation:'The original trunk and its separately grounded root structure each have measured finite remaining contact capacities.',
 actualIndependentSecondaryStop:true,
 noOtherBodiesOrFragmentsHit:true});
function fixture(){
 const source=a(),
  initial=Material.resolve(source,work(30),{location:'forest',now:1000}),
  previous=Material.record(initial),
  link={featureId:source.materialSourceId,sourceHash:previous.sourceHash,
   actuallySamePhysicalFeature:true,noAssumedRepairOrNewFeature:true,
   directObservedRelation:'This is the exact original measured and damaged copperwood trunk that remains between the two combatants.'},
  state={mechanicsVersion:2,world:{location:'forest',minutes:1000},
   table:{combatants:{player:{ward:{steps:2,magnitude:0},
    wardSource:'arcane_ward'}}},
   battle:{mode:'tactical-v2',playerCover:{materialLink:link},
    tacticalMaterials:{[source.materialSourceId]:previous}}},
  d={physicalCoverInterception:{
   origin:Cover.INTERCEPT_WITNESS,
   originalMaterialAssessment:source,
   actuallySamePreviouslyDamagedFeature:true,
   currentIndependentPhysicalContactLane:observation,
   noDoubleWardOrWoundResult:true,
   noUnobservedFragmentsOrNewTarget:true
  }};
 return {source,initial,previous,link,state,d};
}
function tryContact(state,d,check,received=40,uncoveredDC=10){
 return Cover.interceptContact(state,{d,opponentCheck:check,
  uncoveredDC,transmitted:work(received)});
}
test('one original missed beast strike hits the measured cover, not the current Ward or patient',()=>{
 const {state,d,previous}=fixture(),
  ward=structuredClone(state.table.combatants.player.ward),
  check={roll:11,total:11,dc:12,success:false},
  result=tryContact(state,d,check);
 A.equal(result.origin,Cover.INTERCEPT);
 A.equal(result.physicalCoverOnly,true);
 A.equal(result.noWardStepOrHumanWoundFromThisMiss,true);
 A.equal(result.noSecondOpponentRollOrResource,true);
 A.equal(result.materialResponse.originalReceived.value,'40');
 A.equal(result.materialResponse.primaryRemainingBefore.value,'70');
 A.equal(result.materialResponse.primaryRemainingAfter.value,'30');
 A.equal(result.materialResponse.secondaryRemainingAfter.value,'110');
 A.equal(result.materialResponse.primaryFace,'intact');
 A.deepEqual(state.table.combatants.player.ward,ward);
 A.equal(state.battle.tacticalMaterials.copperwood_01.primaryRemaining.value,'30');
 A.equal(previous.primaryRemaining.value,'70');
 const next=tryContact(state,d,{roll:10,total:10,dc:12,success:false},45);
 A.equal(next.materialResponse.primaryFace,'fractured');
 A.equal(next.materialResponse.primaryRemainingAfter.value,'0');
 A.equal(next.materialResponse.secondaryRemainingAfter.value,'95');
 A.equal(Cover.protectedExposure(state,state.battle.playerCover.materialLink),1,
  'Only the actually surviving secondary structure provides modest partial cover');
 A.deepEqual(state.table.combatants.player.ward,ward,
  'The same stopped contact cannot spend the real Arcane Ward absorption pool');
});
test('a genuine opponent miss or penetrating hit is not converted into invented material damage',()=>{
 const {state,d}=fixture(),before=JSON.stringify(state.battle.tacticalMaterials);
 A.equal(tryContact(state,d,{roll:9,total:9,dc:12,success:false}),null);
 A.equal(JSON.stringify(state.battle.tacticalMaterials),before);
 A.equal(tryContact(state,d,{roll:18,total:18,dc:12,success:true}),null);
 A.equal(JSON.stringify(state.battle.tacticalMaterials),before);
 A.equal(tryContact(state,d,null),null);
 A.equal(JSON.stringify(state.battle.tacticalMaterials),before);
});
test('only real, original source-identical physical cover intercepts; overflow and forged repair reject with no mutation',()=>{
 const {state,d}=fixture(),before=JSON.stringify(state.battle.tacticalMaterials),
  check={roll:11,total:11,dc:12,success:false};
 A.throws(()=>tryContact(state,{},check),
  /already witnessed identical physical lane/);
 A.throws(()=>tryContact(state,{physicalCoverInterception:{
  ...d.physicalCoverInterception,actuallySamePreviouslyDamagedFeature:false}},check),
  /original occupied and measured physical barrier/);
 A.throws(()=>tryContact(state,{physicalCoverInterception:{
  ...d.physicalCoverInterception,originalMaterialAssessment:{
   ...d.physicalCoverInterception.originalMaterialAssessment,
   primaryWorkCapacity:work(9999)}}},check),
  /original occupied and measured physical barrier/);
 A.throws(()=>tryContact(state,d,check,10000),
  /Secondary support fails/);
 A.equal(JSON.stringify(state.battle.tacticalMaterials),before,
  'A physically unsupported fragment/collision must not silently spend or reset original barrier capacity');
 const fake=structuredClone(state);
 fake.battle.tacticalMaterials.copperwood_01.primaryRemaining=work(99999);
 A.throws(()=>tryContact(fake,d,check),
  /Material capacity may not regenerate/);
});
function makeRow(index,intent,details,result){
 return {source:{index,intent,witness:{details},result:{
  position:{steps:index},...result}}};
}
function battleAfterContact(){
 const {source,initial,link,state,d}=fixture(),
  original=structuredClone(state.battle.tacticalMaterials),
  witness={origin:Cover.WITNESS,site:'forest',
   kind:'copperwood trunks',
   source:'Engine-established copperwood trunks in Copperwood Verge',
   lateralTravel:Q.make('distance','700'),
   actuallyTraversableLateralLane:true,
   noThirdBodyContactOrAutomaticShelter:true,
   currentCoverAndEnemySightlineObservation:
    'The individual moves into the actual narrow covered lane behind this specific previously measured copperwood trunk.',
   materialLink:link},
  occupied={kind:witness.kind,source:witness.source,
   location:'forest',terrain:'forest',establishedRound:1,
   materialLink:link},
  coverResult={origin:Cover.ORIGIN,action:'take_cover',
   site:'forest',kind:witness.kind,source:witness.source,
   lateralTravel:witness.lateralTravel,materialLink:link,
   effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true},
  roll={roll:11,total:11,dc:12,success:false},
  contact=tryContact(state,d,roll,40,10),
  after=structuredClone(state.battle.tacticalMaterials),
  sourceAction={force:Q.make('force','40'),
   loadedStroke:Q.make('distance','1'),transferPermille:1000},
  rows=[
   makeRow(1,'take_cover',{coverOpportunity:witness},{
    coverEvent:coverResult}),
   makeRow(2,'guard',{...d,beastAction:sourceAction},{
    beastAction:{check:roll},
    outcomes:{player:{result:'no effect'}},
    coverMaterialInterception:contact})
  ],
  battle={mode:'tactical-v2',terrain:'forest',
   tacticalOpening:{source:{location:'forest'}},
   tacticalActions:{initial:{
    coverStart:null,partnerRound:1,wardStart:{
     source:null,ward:null,expires:null},
    tacticalMaterialsStart:original},rows},
   playerCover:occupied,tacticalMaterials:after};
 return {battle,source,initial,original,after,roll};
}
test('archived take-cover and genuine independent contact preserve one original damaged wall, including across encounters',()=>{
 const {battle,initial,original,after}=battleAfterContact(),
  archive={started:1000,battle};
 A.equal(Cover.verifyArchivedChain(archive),true);
 const forgery=structuredClone(archive);
 forgery.battle.tacticalActions.rows[1].source.result.coverMaterialInterception.
  materialResponse.primaryRemainingAfter=work(99);
 A.equal(Cover.verifyArchivedChain(forgery),false);
 const noRealLane=structuredClone(archive);
 delete noRealLane.battle.tacticalActions.rows[1].source.witness.details.physicalCoverInterception;
 A.equal(Cover.verifyArchivedChain(noRealLane),false);
 const reset=structuredClone(archive);
 reset.battle.tacticalMaterials=structuredClone(original);
 A.equal(Cover.verifyArchivedChain(reset),false,
  'An original physically damaged wall must not regenerate after an exchange');
 const first={started:1000,battle:{mode:'tactical-v2',
  tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{tacticalMaterialsStart:{}},
   rows:[{source:{
    witness:{details:{obstruction:{materialAssessment:a()}}},
    result:{obstruction:{materialResponse:initial,
     barrierAbsorbed:work(30)}}}}]},
  tacticalMaterials:original}},
  second={started:1000,battle},entries=[];
 for(const q of [first,second])entries.push({source:q,seal:hash(q)});
 const s={mechanicsVersion:2,table:{tacticalEncounterHistory:entries}};
 A.deepEqual(Continuity.all(s).forest,after);
 const reversed=structuredClone(s);
 reversed.table.tacticalEncounterHistory[1].source.battle.tacticalMaterials=original;
 reversed.table.tacticalEncounterHistory[1].seal=
  hash(reversed.table.tacticalEncounterHistory[1].source);
 A.throws(()=>Continuity.all(reversed),
  /uncontacted material feature|cannot regenerate|physically supported capacity|subsequent encounter cannot erase|no original source type/,
  'Original cross-battle source continuity must reject a forged repaired material endpoint');
});
