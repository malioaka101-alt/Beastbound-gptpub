'use strict';
// #189 isolated candidate P4: original learned Arcane and Meridian
// profiles are NOT a common damage-to-joule source. Original Spark may
// form against a visible finite barrier, but without independently
// demonstrated structure work cannot erase the wall. Original Qi Strike
// may meet nonliving material using separately measured ordinary body
// force and real Qi (not "eight damage = eight joules").
// All sites, witnesses, material and history are deliberately disposable.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 Q=require('../rules/typed-quantity'),
 Material=require('../rules/tactical-material-response'),
 Super=require('../rules/tactical-supernatural'),
 Cover=require('../rules/tactical-cover'),
 Continuity=require('../rules/tactical-material-continuity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 work=n=>Q.make('impact-work',String(n)),
 quantity=(kind,n)=>Q.make(kind,String(n));
const observed='This is the same original source-measured old copperwood log, still unoccupied by living bodies and locally reachable from the present actual forest lane.';
const a=()=>({
 origin:Material.ORIGIN,site:'forest',observedAtMinute:1000,
 materialSourceId:'copperwood_surface_a1',
 currentSurfaceMaterialObservation:'One previously measured copperwood face and its supporting root frame remain physically present at this exact forest site.',
 fractureCalibrationObservation:'Actual finite and independently supported face and root resistance was observed before this further contact.',
 actualIndependentSecondaryStop:true,
 noOtherBodiesOrFragmentsHit:true,
 primaryWorkCapacity:work(100),secondaryWorkCapacity:work(240)
});
function base(){
 const material=a(),
  earlier=Material.resolve(material,work(30),{
   location:'forest',now:1000}),
  before=Material.record(earlier),
  state={mechanicsVersion:2,
   world:{location:'forest',minutes:1000},
   player:{mana:9,qi:9,stamina:8},
   rngState:118,
   table:{combatants:{player:{ward:null}}},
   battle:{mode:'tactical-v2',playerCover:null,
    tacticalMaterials:{[material.materialSourceId]:before}}},
  physical={modelledBaseline:{
   force:quantity('force',80),
   speed:quantity('speed',500),
   acceleration:quantity('acceleration',250)},
   unresolvedCompatibility:[]};
 return {state,material,earlier,before,physical};
}
function witness(state,material,techniqueId){
 const spark=techniqueId==='arcane_spark';
 return {origin:Super.SURFACE_WITNESS,techniqueId,
  originalMaterialAssessment:structuredClone(material),
  materialSourceHash:hash(material),
  targetDistance:quantity('distance',spark?800:400),
  actuallySameExistingNonlivingFeature:true,
  currentMaterialAndTechniqueLineObservation:observed,
  noAutomaticDamageTransferOrFragmentHit:true,
  noSecondTargetOrReaction:true,
  ...(spark?{sparkLine:{
   actualUnblockedArcaneLine:true,
   noMechanicalImpactWorkOrGuaranteedScorch:true}}:{
   qiContact:{
    force:quantity('force',40),loadedStroke:quantity('distance',2),
    transferPermille:1000,
    actualBodyToSurfaceContactObservation:
     'The actual original hand and forearm can reach this exposed wooden face without passing through solid material or moving another body.',
    noQiDamageToImpactWorkConversion:true}})
 };
}
test('a learned Spark may only contact a real source-owned nonliving obstacle; spell damage never becomes material work',()=>{
 const {state,material,physical}=base();
 const w=witness(state,material,'arcane_spark'),
  before=JSON.stringify(state.battle.tacticalMaterials);
 const z=Super.actualSurface(state,{materialTechniqueTarget:w},
  'arcane_spark',400n,physical);
 A.equal(z.sourceHash,hash(material));
 A.equal(z.work,null);
 A.equal(z.result,undefined);
 A.equal(JSON.stringify(state.battle.tacticalMaterials),before);
 A.throws(()=>Super.actualSurface(state,{
  materialTechniqueTarget:{...w,sparkLine:{
   actualUnblockedArcaneLine:false,
   noMechanicalImpactWorkOrGuaranteedScorch:true}}},
  'arcane_spark',400n,physical),/Original Spark/);
 A.throws(()=>Super.actualSurface(state,{
  materialTechniqueTarget:{...w,materialSourceHash:'a'.repeat(64)}},
  'arcane_spark',400n,physical),/previously measured material target/);
 A.throws(()=>Super.actualSurface(state,{
  materialTechniqueTarget:{...w,targetDistance:quantity('distance',1100)}},
  'arcane_spark',400n,physical),/previously measured material target/);
 A.throws(()=>Super.actualSurface({...state,battle:{
  ...state.battle,playerCover:{kind:'unknown cover'}}},{
   materialTechniqueTarget:w},'arcane_spark',400n,physical),
  /previously measured material target/,
  'One cannot claim both the original physical cover occupation and an unsupported surface-attack line');
});
test('independent Qi anatomical work is bounded by actual base force, not original eight wound damage',()=>{
 const {state,material,physical,before}=base(),w=witness(state,material,'qi_strike');
 const z=Super.actualSurface(state,{materialTechniqueTarget:w},
  'qi_strike',400n,physical);
 A.equal(z.work.value,'80');
 A.equal(z.result.originalReceived.value,'80');
 A.equal(z.result.primaryRemainingBefore.value,'70');
 A.equal(z.result.primaryRemainingAfter.value,'0');
 A.equal(z.result.secondaryRemainingAfter.value,'230');
 A.equal(z.result.primaryFace,'fractured');
 A.equal(JSON.stringify(state.battle.tacticalMaterials[material.materialSourceId]),
  JSON.stringify(before),'A preflight cannot charge original Qi or change measured material');
 A.throws(()=>Super.actualSurface(state,{materialTechniqueTarget:{
  ...w,qiContact:{...w.qiContact,force:quantity('force',130)}}},
  'qi_strike',400n,physical),
 /Unsupported current bounded combat force|Unmeasured Qi amplification/,
 'Qi wound damage does not create a new stronger physical body force');
 A.throws(()=>Super.actualSurface(state,{materialTechniqueTarget:{
  ...w,qiContact:{...w.qiContact,transferPermille:1001}}},
  'qi_strike',400n,physical),/physical material contact/);
 A.throws(()=>Super.actualSurface(state,{materialTechniqueTarget:{
  ...w,qiContact:{...w.qiContact,force:quantity('force',80),
   loadedStroke:quantity('distance',20)}}},
  'qi_strike',400n,physical),/Secondary support fails/,
 'If the original physical support ends, do not invent followup fragment or victim contact');
});
function row(index,intent,witness,result){
 return {source:{index,intent,witness:{details:witness},
  result:{position:{steps:index},...result}}};
}
function archive(techniqueId){
 const {state,material,before,physical}=base(),
  w=witness(state,material,techniqueId),
  spark=techniqueId==='arcane_spark',intent=spark?
   'cast_spark_surface':'qi_strike_surface',
  z=Super.actualSurface(state,{materialTechniqueTarget:w},
   techniqueId,400n,physical),
  contact={origin:Super.SURFACE,techniqueId,
   sourceHash:hash(material),featureId:material.materialSourceId,
   noBeastBodyOrSecondTargetHit:true,
   noInventedMagicalForceOrFragments:true,
   ...(spark?{noMaterialDamageInferred:true}:{
    originalBoundedPhysicalWork:z.work,
    materialResponse:z.result})},
  after=spark?structuredClone(state.battle.tacticalMaterials):
   {[material.materialSourceId]:Material.record(z.result)},
  battle={mode:'tactical-v2',terrain:'forest',
   tacticalOpening:{source:{location:'forest'}},
   tacticalActions:{initial:{coverStart:null,partnerRound:1,
    wardStart:{source:null,ward:null,expires:null},
    tacticalMaterialsStart:structuredClone(state.battle.tacticalMaterials)},
    rows:[row(1,intent,{materialTechniqueTarget:w},{
     materialTechniqueContact:contact})]},
   tacticalMaterials:after,playerCover:null};
 return {battle,material,before,after};
}
test('authentic original source replay: Spark leaves the measured wall intact; Qi changes only the actual bounded physical material',()=>{
 const spark=archive('arcane_spark'),qi=archive('qi_strike');
 A.equal(Cover.verifyArchivedChain({battle:spark.battle,started:1000}),true);
 A.equal(Cover.verifyArchivedChain({battle:qi.battle,started:1000}),true);
 A.deepEqual(spark.battle.tacticalMaterials,
  spark.battle.tacticalActions.initial.tacticalMaterialsStart);
 A.notDeepEqual(qi.battle.tacticalMaterials,
  qi.battle.tacticalActions.initial.tacticalMaterialsStart);
 const fraud=structuredClone(spark);
 fraud.battle.tacticalMaterials[spark.material.materialSourceId].primaryRemaining=work(0);
 A.equal(Cover.verifyArchivedChain({battle:fraud.battle,started:1000}),false,
  'An archived Arcane contact cannot erase wooden matter with an assumed Mana-to-impact conversion');
 const forceForgery=structuredClone(qi);
 forceForgery.battle.tacticalActions.rows[0].source.result.materialTechniqueContact.
  materialResponse.primaryRemainingAfter=work(10);
 A.equal(Cover.verifyArchivedChain({battle:forceForgery.battle,started:1000}),false);
});
test('a later encounter inherits the actual original finite physical Qi damage, not merely a signed claim',()=>{
 const {state,material,earlier}=base(),
  q=archive('qi_strike'),
  first={battle:{mode:'tactical-v2',
   tacticalOpening:{source:{location:'forest'}},
   tacticalActions:{initial:{tacticalMaterialsStart:{}},
    rows:[{source:{
     witness:{details:{obstruction:{materialAssessment:material}}},
     result:{obstruction:{materialResponse:earlier,barrierAbsorbed:work(30)}}}}]},
   tacticalMaterials:{[material.materialSourceId]:Material.record(earlier)}}},
  second={battle:q.battle};
 const history=[{started:1000,...first},{started:1000,...second}]
  .map(source=>({source,seal:hash(source)})),
  s={mechanicsVersion:2,table:{tacticalEncounterHistory:history}};
 A.deepEqual(Continuity.all(s).forest,q.after);
 A.deepEqual(Continuity.at(s,'forest'),q.after);
 const falseRepair=structuredClone(s);
 falseRepair.table.tacticalEncounterHistory[1].source.battle.tacticalMaterials=
  structuredClone(q.battle.tacticalActions.initial.tacticalMaterialsStart);
 falseRepair.table.tacticalEncounterHistory[1].seal=
  hash(falseRepair.table.tacticalEncounterHistory[1].source);
 A.throws(()=>Continuity.all(falseRepair),
  /cannot regenerate|without an actual source-resolved contact|independently of its original measured impact/);
});
// The following intentionally controlled owner stubs execute the exact
// current tactical-supernatural.js source and test its resource/turn branch.
// They do NOT certify the full original Node engine or replace actual
// source-owned campaign construction and learned-record verification.
function isolatedOwner({success=true}={}){
 const input=Fs.readFileSync(require.resolve('../rules/tactical-supernatural'),'utf8'),
  clone=x=>structuredClone(x),loaded={exports:{}};
 const Core={
  check(s,{modifier=0,dc=12}={}){
   s.rngState++;
   return {roll:success?11:7,modifier,dc,
    margin:success?1:-3,degree:success?'success':'setback',
    success,progress:success?1:0,total:success?13:9,
    naturalBonus:0,dice:[success?11:7]};
  }};
 const Combat={
  penalty:()=>0,observedCombatant:c=>({condition:'no observed wound'}),
  harm:(s,c,steps=0)=>({result:'no effect',status:c.status})};
 const Native={preflight:()=>({chosen:false}),commit:()=>{throw Error('Independent native choice not asserted in this unit test')}};
 const source=p=>{
  if(p==='./typed-quantity')return Q;
  if(p==='./core')return Core;
  if(p==='./combat')return Combat;
  if(p==='./unified')return {sync:()=>{}};
  if(p==='./tactical-material-response')return Material;
  if(p==='./tactical-physical-force')return require('../rules/tactical-physical-force');
  if(p==='./tactical-native-visibility')return Native;
  if(p==='./situational-difficulty')return {
   forActor:()=>undefined,derive:x=>({dc:x})};
  if(p==='node:crypto')return Crypto;
  if(p==='./arcane-spark')return {attackProfile:()=>({
   techniqueId:'arcane_spark',nonlethal:true,offM:0,damage:6,
   castingDC:12,manaCost:2,modifier:2,
   source:'A separately learned, and individually attested original First-Circle Arcane Spark source'})};
  if(p==='./meridian-qi-strike')return {attackProfile:()=>({
   techniqueId:'qi_strike',nonlethal:true,offM:0,damage:8,
   qiCost:3,modifier:2,
   source:'An independently learned original Lower Gate Meridian Qi Strike source'}),
   // The independent Gate anatomy and lesson are separately tested;
   // this narrowly isolated material owner verifies its Qi accounting.
   tacticalPulse:s=>({source:{qiCost:3,qiBefore:s.player.qi,
    qiAfter:s.player.qi-3,oneOriginalContactOnly:true},seal:'controlled-fixture'})};
  throw Error('Unrecognised original unit dependency '+p);
 };
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+input+'\n})',
  {},{filename:'tactical-supernatural.js'})(source,loaded,loaded.exports,clone);
 return loaded.exports;
}
function scopedAction(base,techniqueId){
 const {state,material,physical}=base,
  p={status:'ok',stamina:7,wounds:[0,0,0],ward:null,
   defense:11,dyingRounds:null,moraleChecked:false},
  b={status:'ok',stamina:6,wounds:[0,0,0],
   attackModifier:2,defense:10,dyingRounds:null,moraleChecked:false},
  d={verifiedTechniqueId:techniqueId,
   materialTechniqueTarget:witness(state,material,techniqueId),
   currentLearnedTechniqueLineObservation:'The actually earned individual technique is prepared against this single observed finite material feature.',
   actualLocalTargetAndResistanceObservation:'The actual existing nonliving material lies in a supported close strike or casting lane, separate from the independently moving beast.',
   noInventedLongRangeOrDamageConversion:true},
  context={position:{elapsed:quantity('elapsed',0),containment:null},
   intent:techniqueId==='arcane_spark'?'cast_spark_surface':'qi_strike_surface',
   d,index:1,extent:1000n,separation:1700n,gap:700n,
   physical,p,b,ba:{reach:500n,steps:1,work:work(20),
    transmitted:work(10)},decision:{plan:'hold',nonlethal:true}};
 state.table.combatants.player=p;
 return {state,p,b,context};
}
test('material actions preserve original separate Arcane/Qi costs and one four-second action; no body or beast is injured by targeting nonliving cover',()=>{
 const source=isolatedOwner();
 for(const kind of ['arcane_spark','qi_strike']){
  const baseState=base(),{state,p,b,context}=scopedAction(baseState,kind),
   past=structuredClone(state.battle.tacticalMaterials),
   oldMana=state.player.mana,oldQi=state.player.qi,
   originalRng=state.rngState;
  const done=source.resolveMaterial(state,context);
  A.equal(done.materialTechniqueContact.techniqueId,kind);
  A.equal(done.playerCost,1);
  A.equal(done.beastCost,0);
  A.equal(done.outcomes.player.result,'no effect');
  A.equal(done.outcomes.beast.result,'no effect');
  A.equal(done.position.elapsed.value,'4000000');
  A.equal(p.stamina,6);
  if(kind==='arcane_spark'){
   A.equal(oldMana-state.player.mana,2);
   A.equal(oldQi-state.player.qi,0);
   A.deepEqual(state.battle.tacticalMaterials,past);
   A.equal(state.rngState-originalRng,1);
   A.equal(done.materialTechniqueContact.actuallyFormedArcaneContact,true);
  }else{
   A.equal(oldQi-state.player.qi,3);
   A.equal(oldMana-state.player.mana,0);
   A.notDeepEqual(state.battle.tacticalMaterials,past);
   A.equal(state.rngState,originalRng,
    'A proved static nonliving bodily material contact does not invent a second d20');
  }
 }
 const noFormation=isolatedOwner({success:false}),
  b=base(),{state,context}=scopedAction(b,'arcane_spark'),
  before=structuredClone(state.battle.tacticalMaterials);
 const f=noFormation.resolveMaterial(state,context);
 A.equal(f.materialTechniqueContact.actuallyFormedArcaneContact,false);
 A.equal(f.materialTechniqueContact.resourceSpent,1,
  'Original First-Circle Arcane setback expends only the original half-Mana');
 A.equal(state.player.mana,8);
 A.deepEqual(state.battle.tacticalMaterials,before);
});
