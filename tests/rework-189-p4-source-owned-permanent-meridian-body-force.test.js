'use strict';
// #189 candidate-only: passive original Meridian/Body anatomy may support
// present force above the old conservative 100 N test boundary, but only
// after original source-owner proof AND fresh witnessed loaded contact.
// No stage multiplier, active Qi amplification, extra roll, unlimited
// physical strength or bypass of actual injured tissue is permitted.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),
 Q=require('../rules/typed-quantity'),
 Task=require('../rules/player-bounded-physical-task'),
 Physical=require('../rules/physical-capability'),
 Body=require('../rules/body-early-capability'),
 Meridian=require('../rules/meridian-early-capability'),
 Force=require('../rules/tactical-physical-force'),
 Material=require('../rules/tactical-material-response'),
 Super=require('../rules/tactical-supernatural'),
 Cover=require('../rules/tactical-cover'),
 Site=require('../rules/tactical-material-continuity');
const sha=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const n=(kind,x)=>Q.make(kind,String(x)),work=x=>n('impact-work',x);
const currentObservation='The exact previously measured copperwood face remains physically present, and the observed individual actually has a supported clear limb-to-wood loaded contact path.';
const bodilyObservation='The practitioner places their actual hand and forearm into the established wooden face with presently observed stable joint alignment and no concealed tool.';
function fixture(system='body',measured=160){
 const seal=sha('source-owned-individual-foundation-' +system),
  s={mechanicsVersion:2,world:{location:'forest',minutes:4000},
   player:{
    rift:{},capabilityProfile:{physicalBaseline:{seal}},
    mana:8,qi:8,stamina:8,conditions:[],
    age:22
   },
   table:{
    powerPhysiology:{
     [system]:{candidateRites:[{
      source:{started:1000,target:system==='body'?'cycle1':'foundation'},
      seal:sha('earned-'+system+'-rite-1')}]}
    },
    combatants:{player:{ward:null}}
   },
   battle:{mode:'tactical-v2',playerCover:null,tacticalMaterials:{}}
  },
  relative=system==='body'?
   Body.relative([{source:{cycle:'Muscle-Tendon Cycle',
    check:{degree:'exceptional'}}}]):
   Meridian.relative('Perfect'),
  owned=system==='body'?relative:{
   version:2,system:'meridian',earnedEarlyStructures:['foundation'],
   relativePermille:relative,
   independentOfCurrentQi:true
  },
  reference=Physical.scale('force',n('force',80),owned.relativePermille.force),
  force=n('force',measured),
  sig=Task.signatureAt(s,s.world.minutes).signature,
  proof={
   actorId:'source-player-'+system,
   structureSignature:sig,
   observedBoundedForce:force,
   modelledForceReference:reference,
   actualLocalLoadObservation:'The local spring and timber resistance genuinely support this observed, bounded single-force contact without extrapolating the actor’s maximum.',
   forceApplicationObservation:'This existing anatomical limb and adjacent tissue are seen carrying the stated loaded force through the individual current measured interface.',
   noActiveReinforcement:true,noMaximumInferred:true
  },
  physical={
   actorId:proof.actorId,
   unresolvedCompatibility:[],
   contributions:{[system]:owned},
   modelledNotMeasured:true,
   supportedIntrinsicRelative:owned.relativePermille,
   modelledBaseline:{force:n('force',80)},
   modelledIntrinsic:{force:reference},
   condition:{status:'ok',wounds:[0,0,0],conditions:[],
    canonicalCombatConditions:[],originalWoundPenalty:0}
  };
 const source={
  origin:Material.ORIGIN,site:'forest',observedAtMinute:3900,
  materialSourceId:'earlier_copperwood_face',
  currentSurfaceMaterialObservation:'This individually calibrated wooden face is still fixed at its actual original forest site with a finite outer timber structure.',
  fractureCalibrationObservation:'The measured primary timber and independently supported secondary rooted frame were observed before the current force transfer.',
  primaryWorkCapacity:work(300),
  secondaryWorkCapacity:work(600),
  actualIndependentSecondaryStop:true,
  noOtherBodiesOrFragmentsHit:true
 };
 const first=Material.resolve(source,work(20),{location:'forest',now:4000});
 s.battle.tacticalMaterials[source.materialSourceId]=Material.record(first);
 const witness={
  origin:Super.SURFACE_WITNESS,techniqueId:'qi_strike',
  originalMaterialAssessment:source,
  materialSourceHash:sha(source),
  targetDistance:n('distance',400),
  actuallySameExistingNonlivingFeature:true,
  currentMaterialAndTechniqueLineObservation:currentObservation,
  noAutomaticDamageTransferOrFragmentHit:true,
  noSecondTargetOrReaction:true,
  qiContact:{
   force,structuralForceProof:proof,
   loadedStroke:n('distance',2),transferPermille:1000,
   actualBodyToSurfaceContactObservation:bodilyObservation,
   noQiDamageToImpactWorkConversion:true
  }
 };
 return {system,s,owned,physical,proof,reference,force,source,first,witness};
}
function surface(f){
 return Super.actualSurface(f.s,{materialTechniqueTarget:f.witness},
  'qi_strike',400n,f.physical);
}
test('verified early Body muscle-tendon constitution supports finite physical work, with no active Qi force multiplier',()=>{
 const f=fixture(),prior=JSON.stringify(f.s),
  from=Force.physicalSource(f.s,f.physical,f.force,f.proof),
  z=surface(f);
 A.equal(f.owned.relativePermille.force,4000,
  'Actual Body first-cycle ideal physiology, not a universal Body rank bonus');
 A.equal(f.reference.value,'320');
 A.equal(from.force,160n);
 A.equal(from.source.origin,Force.PASSIVE);
 A.equal(from.source.system,'body');
 A.equal(from.source.noNewActiveQiAmplification,true);
 A.equal(from.source.passiveOnly,true);
 A.equal(Force.verifyArchivedSource(f.force,f.proof,from.source),true);
 A.equal(z.id,f.source.materialSourceId,
  'Do not confuse the actual wall identity with Qi Strike technique ID');
 A.deepEqual(z.structuralForceSource,from.source);
 A.equal(z.work.value,'320');
 A.equal(z.result.primaryRemainingAfter.value,'0');
 A.equal(z.result.secondaryRemainingAfter.value,'560');
 A.equal(z.result.primaryFace,'fractured');
 A.equal(JSON.stringify(f.s),prior,
  'Original force verification must not roll, spend Qi, or mutate scene and barrier');
});
test('independently earned Meridian Foundation scales its own body, not Body-cycle rank or active reinforcement',()=>{
 const f=fixture('meridian',140),
  proof=Force.physicalSource(f.s,f.physical,f.force,f.proof),
  z=surface(f);
 A.equal(f.owned.relativePermille.force,2000);
 A.equal(f.reference.value,'160');
 A.equal(proof.source.system,'meridian');
 A.equal(z.work.value,'280');
 A.equal(z.result.primaryRemainingAfter.value,'0');
 A.equal(z.result.secondaryRemainingAfter.value,'600');
 A.equal(z.result.primaryFace,'fractured');
 A.equal(Force.verifyArchivedSource(f.force,f.proof,proof.source),true);
});
test('missing, unsupported, injured, overlapping or shifted anatomy does not grant force from original Qi wound damage',()=>{
 const f=fixture();
 const missing=structuredClone(f);
 delete missing.witness.qiContact.structuralForceProof;
 A.throws(()=>surface(missing),/genuine larger permanent anatomical force/);
 const unsafe=structuredClone(f);
 unsafe.physical.condition.wounds[0]=1;
 A.throws(()=>surface(unsafe),
  /injury-safe loaded contact/);
 const mixed=structuredClone(f);
 mixed.physical.contributions.meridian={
  system:'meridian',relativePermille:Meridian.relative('Perfect'),
  earnedEarlyStructures:['foundation']};
 A.throws(()=>surface(mixed),
  /single-source Meridian or Body structure/);
 const forged=structuredClone(f);
 forged.witness.qiContact.structuralForceProof.structureSignature='f'.repeat(64);
 A.throws(()=>surface(forged),
  /Actual bounded load witness/);
 const beyond=fixture('meridian',170);
 A.throws(()=>surface(beyond),
  /Bounded action exceeds the original earned structural force reference/);
 const expanded=structuredClone(f);
 expanded.s.table.powerPhysiology.body.candidateRites.push({
  source:{started:1600,target:'cycle2'},
  seal:sha('unexpected-new-structure')});
 A.throws(()=>surface(expanded),
  /Actual bounded load witness/,
  'A source identity from before new anatomy is not permission to reuse the old structure signature');
 const after=Force.physicalSource(f.s,f.physical,f.force,f.proof).source;
 const altered=structuredClone(after);
 altered.originalIndividualModelReference=n('force',900);
 A.equal(Force.verifyArchivedSource(f.force,f.proof,altered),false);
 A.equal(Force.verifyArchivedSource(f.force,{...f.proof,
  noActiveReinforcement:false},after),false);
 A.equal(Force.verifyArchivedSource(n('force',80),undefined,undefined),true);
 A.equal(Force.verifyArchivedSource(n('force',140),undefined,undefined),false);
});
function fabricatedBattle(f){
 const z=surface(f),
  before=structuredClone(f.s.battle.tacticalMaterials),
  after={[f.source.materialSourceId]:Material.record(z.result)},
  result={origin:Super.SURFACE,techniqueId:'qi_strike',
   featureId:z.id,sourceHash:z.sourceHash,
   originalPermanentForceSource:z.structuralForceSource,
   originalBoundedPhysicalWork:z.work,
   materialResponse:z.result,
   noBeastBodyOrSecondTargetHit:true,
   noInventedMagicalForceOrFragments:true},
  battle={mode:'tactical-v2',terrain:'forest',
   tacticalOpening:{source:{location:'forest'}},
   tacticalActions:{initial:{
    coverStart:null,wardStart:{source:null,ward:null,expires:null},
    partnerRound:1,tacticalMaterialsStart:before
   },rows:[{source:{
    index:1,intent:'qi_strike_surface',
    witness:{details:{materialTechniqueTarget:f.witness}},
    result:{
     position:{steps:1},
     materialTechniqueContact:result
    }
   }}]},
   playerCover:null,tacticalMaterials:after
  };
 return {battle,before,after,z};
}
test('archived permanent tissue proof and finite measured material must survive each real later encounter',()=>{
 const f=fixture(),c=fabricatedBattle(f),
  q={battle:c.battle,started:4000};
 A.equal(Cover.verifyArchivedChain(q),true);
 const invalid=structuredClone(q);
 invalid.battle.tacticalActions.rows[0].source.result.materialTechniqueContact.
  originalPermanentForceSource.originalEarnedRelativeForcePermille=99999;
 A.equal(Cover.verifyArchivedChain(invalid),false);
 const bogus=structuredClone(q);
 bogus.battle.tacticalActions.rows[0].source.witness.details.materialTechniqueTarget.qiContact.
  structuralForceProof.noActiveReinforcement=false;
 A.equal(Cover.verifyArchivedChain(bogus),false);
 const initial={started:4000,battle:{mode:'tactical-v2',
  tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{tacticalMaterialsStart:{}},
   rows:[{source:{
    witness:{details:{obstruction:{
     materialAssessment:f.source
    }}},
    result:{obstruction:{materialResponse:f.first,
     barrierAbsorbed:work(20)}}
   }}]},
  tacticalMaterials:c.before}},
  later={started:4000,battle:c.battle},
  s={mechanicsVersion:2,table:{
   tacticalEncounterHistory:[initial,later].map(source=>({
    source,seal:sha(source)}))
  }};
 A.deepEqual(Site.all(s).forest,c.after);
 const repaired=structuredClone(s);
 repaired.table.tacticalEncounterHistory[1].source.battle.tacticalMaterials=
  structuredClone(c.before);
 repaired.table.tacticalEncounterHistory[1].seal=
  sha(repaired.table.tacticalEncounterHistory[1].source);
 A.throws(()=>Site.all(repaired),
  /cannot regenerate|without an actual source-resolved contact/,
  'A signed but unsupported later encounter cannot restore consumed timber');
});
