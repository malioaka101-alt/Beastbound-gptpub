'use strict';
// Test-only prospective IX registry; genuine deterministic founder.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto');
const path=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);const Module=require('node:module'),m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9]);'),path);m.loaded=true;
const N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),P=require('../rules/arcane-early-capability'),H=require('../rules/arcane-hollow-crown'),U=require('../rules/unified'),C=require('../rules/core');
const opts={seed:912433101,slug:'p7_hollow_crown_12143',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:9};
A.throws(()=>N.create(opts),/isolated development/);
const s=N.createIsolatedCandidate(opts).state,p=H.playerAnatomy(s),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
A.ok(p);A.equal(s.player.capabilityProfile.congenitalOrigin.latentVariant.templateId,'hollow-crown-core');
A.equal(s.player.maxMana,24);A.equal(P.permanent(s).hollowCrown.formed,false);
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
let high;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===20){high=i;break;}A.ok(high);
const obs='The original concentric external core geometry and reduced detached retention are observed, with controlled release and no ambient draw.';
function earn(target,methods,geometry){
 let ready=false;
 for(let i=0;i<200;i++){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  s.rngState=high;const out=D.practice(s,{system:'arcane',method:methods[i%methods.length],minutes:15});
  A.equal(out.target,target);
  if(P.preparation(s,s.table.disciplineTraining.arcane,target).ready){ready=true;break;}
 }
 A.ok(ready);
 const before=JSON.stringify(s);A.throws(()=>D.breakthrough(s,{system:'arcane',...(geometry?{geometry}:{})}),/formation and safe release/);A.equal(JSON.stringify(s),before);
 C.event(s,'story',obs,{origin:H.FORM,actorId:p.source.actorId,location:s.world.location,target,
 actualExternalConcentricGeometry:obs,actualDetachedRetention:obs,actualSafeReleaseObservation:obs,noAmbientEnergyDraw:true,noAutomaticCoupling:true});
 const mana=s.player.mana,started=s.world.minutes;s.rngState=high;
 const out=D.breakthrough(s,{system:'arcane',hollowCrownWitnessIndex:s.log.length-1,...(geometry?{geometry}:{})});
 A.equal(out.check.success,true);A.equal(s.world.minutes,started+180);A.equal(s.player.maxMana,6);A.equal(s.player.mana,Math.min(mana,6));
 const row=s.table.powerPhysiology.arcane.candidateRites.at(-1);A.equal(row.source.hollowCrownFormation.dispersedMana,Math.max(0,mana-6));
 A.equal(P.permanent(s).hollowCrown.formed,true);A.equal(P.permanent(s).hollowCrown.detachedCapacity,6);
}
earn('core',['mana-attunement','formulae']);
A.equal(s.player.arcane.circles,0);A.equal(s.player.arcane.structuredMana,5);
earn('circle1',['core-geometry','formulae'],'External concentric first circle with isolated return geometry');
A.equal(s.player.arcane.circles,1);A.equal(s.player.arcane.structuredMana,15);
const copy=JSON.parse(JSON.stringify(s));A.deepEqual(P.permanent(copy),P.permanent(s));
const bad=structuredClone(s),row=bad.table.powerPhysiology.arcane.candidateRites[0];row.source.hollowCrownFormation.dispersedMana++;row.seal=hash(row.source);
A.throws(()=>P.permanent(bad),/reserve proof differs/);
const full=structuredClone(s);full.player.maxMana=24;A.throws(()=>P.permanent(full),/detached reserve differs/);
console.log('P7 prospective source-born Hollow-Crown original core and First Circle formation, detached reserve and replay PASS');
// Actual detached progression through the original later owners. The test
// uses the prior source-born founder, original checks and controlled seed.
const Stock=require('../world/hollow-crown-ambient-supply'),Build=require('../rules/build');
const unchangedStock=JSON.stringify(s.table[Stock.KEY]);
const dual='Two external concentric channels maintain separate return geometry with controlled isolation of the existing Crown.';
const matrix='Three external concentric channels form a resonant matrix with individually bounded return geometry and measured feedback isolation.';
U.sleep(s,{hours:8});A.equal(s.player.mana,6);
const before2=s.world.minutes;s.rngState=high;
const r2=D.arcaneCircleWork(s,{design:dual,minutes:15});
A.equal(r2.constructed,true);A.equal(r2.check.roll,20);A.equal(r2.manaSpent,2);
A.equal(s.world.minutes,before2+15);A.equal(s.player.mana,4);A.equal(s.player.maxMana,6);
A.equal(s.player.arcane.structuredMana,Build.arcaneProfile(2).mana);
A.equal(s.player.arcane.channels,2);A.ok(P.permanent(s).earnedSecond);
const before3=s.world.minutes;s.rngState=high;
const r3=D.matrixWork(s,{design:matrix,focus:'integrated',minutes:15});
A.equal(r3.formed,true);A.equal(r3.check.roll,20);A.equal(r3.manaSpent,4);A.equal(r3.staminaSpent,1);
A.equal(s.world.minutes,before3+15);A.equal(s.player.mana,0);A.equal(s.player.maxMana,8);
A.equal(s.player.arcane.structuredMana,Build.arcaneProfile(3).mana);A.equal(s.player.arcane.channels,3);
A.ok(P.permanent(s).earnedMatrix);A.equal(P.permanent(s).hollowCrown.detachedCapacity,8);
A.equal(JSON.stringify(s.table[Stock.KEY]),unchangedStock);
const after3=JSON.parse(JSON.stringify(s));A.deepEqual(P.permanent(after3),P.permanent(s));
// Alter both archived max and spendable values while resealing; history
// must still derive its capacity from the actual prior earned architecture.
const forgedLater=structuredClone(s),later=forgedLater.table.powerPhysiology.arcane.candidateLater[0];
later.source.maxManaBefore=24;later.source.manaBefore=24;later.source.manaAfter=22;later.seal=hash(later.source);
A.throws(()=>P.permanent(forgedLater),/resource or formation proof differs/);
const invalidNight=structuredClone(s);invalidNight.player.maxMana=35;
const invalidSnapshot=JSON.stringify(invalidNight);A.throws(()=>U.sleep(invalidNight,{hours:8}),/detached reserve differs/);
A.equal(JSON.stringify(invalidNight),invalidSnapshot);
// The constitution is not an artificial Circle III ceiling. Original
// later architecture owners must still earn every structural change;
// formation changes capacity, never fills the new empty reserve.
{
 const z=structuredClone(s),Dynamic=require('../rules/arcane-dynamic-architecture'),
  scope={channels:3,patternId:'crown_external_dynamic'},root=P.permanent(z);
 const observation='The existing external concentric three-channel architecture is reconfigured with individually bounded feedback and controlled return.';
 const frozen=JSON.stringify(z);
 A.throws(()=>Dynamic.map(z,{design:observation,channelInteraction:observation,interference:observation,safety:observation,witnessIndex:0}),/source witness|physical|original|local/i);
 A.equal(JSON.stringify(z),frozen);
 C.event(z,'story',observation,{origin:Dynamic.MAP,actorId:p.source.actorId,location:z.world.location,
  matrixFormationSeal:root.earnedMatrix.sourceSeal,existingChannels:3,architectureScope:scope,
  observedChannelResponse:observation,knownCountertest:observation});
 A.equal(Dynamic.map(z,{design:observation,channelInteraction:observation,interference:observation,safety:observation,witnessIndex:z.log.length-1}).mapped,true);
 for(const component of ['matrixFeedback','dynamicReconfiguration']){
  for(let j=0;j<30&&z.table.arcaneArchitecture.dynamicFourth.architecture.components[component]<3;j++){
   if(z.player.mana<3||z.player.stamina<2)U.sleep(z,{hours:8});
   const designSeal=z.table.arcaneArchitecture.dynamicFourth.sourceHash;
   C.event(z,'story',observation,{origin:Dynamic.PRACTICE,actorId:p.source.actorId,location:z.world.location,
    designSeal,architectureScope:scope,architectureComponent:component,componentCountertest:observation,
    channelTest:observation,failureLimit:observation});
   z.rngState=high;A.equal(Dynamic.work(z,{witnessIndex:z.log.length-1,minutes:15}).check.success,true);
  }
  A.equal(z.table.arcaneArchitecture.dynamicFourth.architecture.components[component],3);
 }
 U.sleep(z,{hours:8});A.equal(z.player.mana,8);
 C.event(z,'story',observation,{origin:Dynamic.BREAKTHROUGH,actorId:p.source.actorId,location:z.world.location,
  designSeal:z.table.arcaneArchitecture.dynamicFourth.sourceHash,architectureScope:scope,
  confirmedComponents:['matrixFeedback','dynamicReconfiguration'],integrationCountertest:observation,
  changedDuringCasting:observation,interferenceCounter:observation});
 z.rngState=high;const formed=Dynamic.complete(z,{witnessIndex:z.log.length-1,minutes:30});
 A.equal(formed.formed,true);A.equal(z.player.arcane.circles,4);A.equal(z.player.maxMana,12);
 A.equal(z.player.mana,0);A.equal(z.player.arcane.structuredMana,Build.arcaneProfile(4).mana);
 A.ok(P.permanent(z).earnedFourth);A.equal(P.permanent(z).hollowCrown.detachedCapacity,12);
 A.equal(JSON.stringify(z.table[Stock.KEY]),unchangedStock);
 A.deepEqual(P.permanent(JSON.parse(JSON.stringify(z))),P.permanent(z));
 const bad=structuredClone(z);bad.player.maxMana=Build.arcaneProfile(4).mana;
 A.throws(()=>P.permanent(bad),/detached reserve differs/);
 A.deepEqual([4,5,6,7,8,9].map(stage=>H.formedCapacity(p,stage)),[12,16,21,29,39,52]);
 console.log('P7 Hollow-Crown native Fourth Circle formation and later detached capacity calibration PASS');
}
U.sleep(s,{hours:8});A.equal(s.player.mana,8);A.equal(s.player.maxMana,8);
A.equal(JSON.stringify(s.table[Stock.KEY]),unchangedStock);
A.deepEqual(P.permanent(JSON.parse(JSON.stringify(s))),P.permanent(s));
console.log('P7 Hollow-Crown original Circle II/III detached progression, capped actual night recovery and historical capacity rejection PASS');

// Original bounded Arcane control is also the actual coupling demonstration
// and ambient expenditure owner. No additional die or separate training.
{
 const Control=require('../rules/arcane-structural-control'),E=require('../engine'),site=s.world.location,start=s.world.minutes;
 const topology={nodes:['alpha','beta','gamma'],edges:[['alpha','beta'],['alpha','gamma'],['beta','gamma']],interfaceNode:'alpha'};
 const networkId='network-'+hash({site,topology}).slice(0,32);
 const observation='Actual local connected Mana network and observed finite interface response, isolation and safe release during original bounded structural control.';
 C.event(s,'story',observation,{origin:H.WITNESS,location:site,networkTopology:topology,architectureScope:{networkId},
  actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,physicalNetwork:observation,feedbackIsolation:observation,networkIsolation:observation,
  actualCouplingResponse:observation,actualCollapseBoundary:observation,actualSafeWithdrawal:observation,actualAccessAndEnergyLimit:observation,
  availableAmbientMana:3,interfaceDeliveryLimit:3,validThroughMinute:start+60,noInferredReplenishment:true,
  actualAvailableEnergyObservation:observation,actualInterfaceDeliveryObservation:observation});
 const win=Stock.observe(s,{witnessIndex:s.log.length-1}).source.window;
 const root=P.permanent(s),formation=Control.formation(s,root,'first');
 // A later practitioner can still use their actual original first-circle
 // control. Its bounded cost is small enough for repeated same-window use.
 function witness(z,mode,extra={}){
  C.event(z,'story',observation,{origin:Control.WITNESS,actorId:p.source.actorId,location:z.world.location,
   application:'first',formationSeal:formation.sourceSeal,architectureScope:formation.scope,
   actualSingleChannelFlow:observation,actualSingleChannelReturn:observation,actualCoreIsolation:observation,
   noNewStructureSpellOrExternalEffect:true,controlOrder:['resting-channel','outflow','resting-channel'],
   actualRoleResponses:observation,actualRestorationToBaseline:observation,load:1,mode:'basic',actualCountertest:observation,
   actualLoadBoundary:observation,unassisted:true,interference:'baseline',
   hollowCrown:{mode,windowSeal:win.seal,actualInterfaceResponse:observation,actualSafeWithdrawal:observation,noAmbientStorage:true,
    ...(mode==='calibrate'?{measuredCouplingLimit:1,actualLoadCountertest:observation}:{}),...extra}});
  return {witnessIndex:z.log.length-1};
 }
 function reject(z,args,pattern){const before=JSON.stringify(z);A.throws(()=>Control.work(z,args),pattern);A.equal(JSON.stringify(z),before);}
 const fresh=structuredClone(s);reject(fresh,witness(fresh,'draw'),/earlier Hollow-Crown coupling/);
 const unsupported=structuredClone(s);reject(unsupported,witness(unsupported,'calibrate',{measuredCouplingLimit:99}),/measured safe limit/);
 // A failed original control check is not an earned coupling, even when
 // the site and observation were otherwise genuine.
 const failed=structuredClone(s);failed.player.attributes.int=1;failed.player.skills.arcana.rank=0;
 let low;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===1){low=i;break;}A.ok(low);
 failed.rngState=low;const failedCal=Control.work(failed,witness(failed,'calibrate'));
 A.equal(failedCal.check.success,false);A.equal(failedCal.hollowCrown.couplingDemonstrated,false);
 A.equal(Stock.current(failed).remaining,3);
 reject(failed,witness(failed,'draw'),/earlier Hollow-Crown coupling|safe canonical body/);
 const args=witness(s,'calibrate'),mana=s.player.mana,sta=s.player.stamina;s.rngState=high;
 const rng={rngState:high};C.die(rng,20);
 const cal=Control.work(s,args);
 A.equal(cal.check.success,true);A.equal(s.rngState,rng.rngState);A.equal(cal.hollowCrown.couplingDemonstrated,true);
 A.equal(cal.hollowCrown.ambientManaSpent,0);A.equal(s.player.mana,mana-cal.manaSpent);
 A.equal(s.player.stamina,sta-cal.staminaSpent);A.equal(s.world.minutes,start+15);A.equal(Stock.current(s).remaining,3);
 // Real ordinary personal control between two shared draws must not be
 // mistaken for a refill or an unexplained change in detached reserve.
 {
  const z=structuredClone(s);z.rngState=high;
  const first=Control.work(z,witness(z,'draw')),afterFirst=z.player.mana;
  const args=witness(z,'draw');delete z.log[args.witnessIndex].details.hollowCrown;
  z.rngState=high;const detached=Control.work(z,args),ordinary=z.table.arcaneArchitecture.candidateStructuralControl.at(-1);
  A.equal(z.player.mana,afterFirst-detached.manaSpent);A.equal(Stock.current(z).remaining,2);
  z.rngState=high;const last=Control.work(z,witness(z,'draw')),delivery=Stock.current(z).debits.at(-1).source;
  A.equal(first.hollowCrown.ambientManaSpent,1);A.equal(last.hollowCrown.ambientManaSpent,1);
  A.deepEqual(delivery.detachedBridge,[{sourceSeal:ordinary.seal,before:afterFirst,after:afterFirst-detached.manaSpent}]);
  A.equal(z.player.mana,delivery.detachedAfter);A.equal(Stock.current(z).remaining,1);
  A.deepEqual(P.permanent(JSON.parse(JSON.stringify(z))),P.permanent(z));
  const bad=structuredClone(z);bad.table.arcaneArchitecture.candidateStructuralControl.splice(-2,1);
  A.throws(()=>P.permanent(bad),/detached Mana|control source/);
  console.log('P7 Hollow-Crown actual ordinary detached expenditure between shared draws and reload PASS');
 }
 // A real original practical formula owner uses the same earned
 // interface and shared pool. Branch only the test fixture, not the world.
 {
  const Self=require('../rules/self-taught-basic-techniques'),z=structuredClone(s);
  function formula(t,id,extra={}){
   C.event(t,'story',observation,{origin:Self.WITNESS,actorId:p.source.actorId,location:t.world.location,techniqueId:id,
    noLivingTargetOrDamage:true,actualUnassistedOrConsentedInstruction:true,controlledReturn:true,
    actualFormulaObservation:observation,actualBoundedEffect:observation,actualFailureLimit:observation,
    hollowCrown:{mode:'draw',windowSeal:win.seal,actualInterfaceResponse:observation,actualSafeWithdrawal:observation,noAmbientStorage:true,...extra}});
   return {route:'capability',witnessIndex:t.log.length-1};
  }
  const noCoupling=structuredClone(fresh),noArgs=formula(noCoupling,'arcane_spark'),noState=JSON.stringify(noCoupling);
  A.throws(()=>Self.demonstrate(noCoupling,'arcane_spark',noArgs),/earlier Hollow-Crown coupling/);
  A.equal(JSON.stringify(noCoupling),noState);
  const mana=z.player.mana,stamina=z.player.stamina;z.rngState=high;
  const learned=require('../rules/arcane-spark').learn(z,formula(z,'arcane_spark'));
  A.equal(learned.learned,true);A.equal(learned.hollowCrown.ambientManaSpent,1);
  A.equal(learned.hollowCrown.personalManaSpent,1);A.equal(z.player.mana,mana-1);
  A.equal(z.player.stamina,stamina-1);A.equal(z.rngState,rng.rngState);A.equal(Stock.current(z).remaining,2);
  A.equal(Self.directKnowledgeProfile(z,'arcane_spark').manaCost,2);
  const second=Control.work(z,witness(z,'draw'));A.equal(second.hollowCrown.ambientManaSpent,1);A.equal(Stock.current(z).remaining,1);
  z.rngState=high;const ward=require('../rules/arcane-ward').study(z,formula(z,'arcane_ward'));
  A.equal(ward.learned,true);A.equal(ward.hollowCrown.ambientManaSpent,1);A.equal(Stock.current(z).remaining,0);
  A.equal(z.world.minutes,start+60);A.equal(Self.directKnowledgeProfile(z,'arcane_ward').wardSteps,3);
  A.deepEqual(P.permanent(JSON.parse(JSON.stringify(z))),P.permanent(z));
  const bad=structuredClone(z),entry=bad.table.selfTaughtBasic.candidateAttempts[0];
  entry.source.hollowCrownFunding.calibrationSeal='0'.repeat(64);entry.seal=hash(entry.source);
  A.throws(()=>P.permanent(bad),/funding altered|Hollow-Crown/);
  const missing=structuredClone(z);delete missing.table.selfTaughtBasic;
  A.throws(()=>P.permanent(missing),/no actual control action or application/);
  // Independent test branch from the actual successful calibration:
  // original formed-architecture formula development does not need a
  // named carrier; then a learned formula can be refined in a later
  // measured window without environmental regeneration.
  const Design=require('../rules/creation-design'),v=structuredClone(s),
   properties={damage:4,precision:false};
  const proposal={title:'Original Crown Needle',purpose:observation,medium:'technique',system:'arcane',function:'strike',magnitude:0,range:'close',area:'single',duration:'instant',novelty:'novel',developmentBasis:'formed-architecture',strikeProperties:properties};
  const d=Design.draft(v,proposal),record=v.table.creationDesigns.records[d.id];
  function modification(t,d,seal,window,props=properties){
   C.event(t,'story',observation,{origin:Design.VARIANT_WITNESS,actorId:p.source.actorId,location:t.world.location,designId:d.id,designSourceHash:t.table.creationDesigns.records[d.id].sourceHash,learnedSeal:seal,mode:'composed',
    strikeProperties:props,actualPracticeMinutes:7,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,
    actualModification:observation,actualCountertest:observation,actualFailureLimit:observation,
    hollowCrown:{mode:'draw',windowSeal:window.seal,actualInterfaceResponse:observation,actualSafeWithdrawal:observation,noAmbientStorage:true}});
   return {id:d.id,witnessIndex:t.log.length-1,minutes:7,approach:observation};
  }
  const vMana=v.player.mana;v.rngState=high;
  const invented=Design.developPersonal(v,modification(v,d,formation.sourceSeal,win));
  A.equal(invented.developed,true);A.equal(invented.hollowCrown.ambientManaSpent,1);
  A.equal(v.player.mana,vMana-invented.hollowCrown.personalManaSpent);A.equal(Stock.current(v).remaining,2);
  A.equal(v.table.arcaneTechniques?.arcane_spark,undefined);
  A.equal(Design.earnedPersonal(v,d.id).candidateVariation.law.properties.damage,4);
  const missingDesign=structuredClone(v);delete missingDesign.table.creationDesigns.records[d.id];
  A.throws(()=>P.permanent(missingDesign),/no actual control action or application/);
  const alteredDesign=structuredClone(v),dr=alteredDesign.table.creationDesigns.records[d.id].personalDevelopment.attempts[0];
  dr.source.hollowCrownFunding.calibrationSeal='0'.repeat(64);dr.seal=hash(dr.source);
  A.throws(()=>P.permanent(alteredDesign),/funding altered|Hollow-Crown/);
  // The learned route really consumes its known technique. Its existing
  // paid draft takes 35 minutes; wait until a fresh observed stock window
  // rather than silently extending an expired one.
  v.rngState=high;const learnedV=Self.demonstrate(v,'arcane_spark',formula(v,'arcane_spark'));
  A.equal(learnedV.learned,true);A.equal(Stock.current(v).remaining,1);
  const learnedSeal=Self.directLearned(v,'arcane_spark').attemptSeal;
  const learnedProposal={...proposal,title:'Personal Crown Needle',target:'composed'};delete learnedProposal.developmentBasis;
  const d2=Design.draft(v,learnedProposal);
  A.equal(Stock.current(v),null);
  const existing=v.table[Stock.KEY][0].source.witness.details;
  C.event(v,'story',observation,{...existing,availableAmbientMana:1,validThroughMinute:v.world.minutes+15});
  const w2=Stock.observe(v,{witnessIndex:v.log.length-1}).source.window;
  v.rngState=high;const adapted=Design.developPersonal(v,modification(v,d2,learnedSeal,w2));
  A.equal(adapted.developed,true);A.equal(adapted.hollowCrown.ambientManaSpent,1);A.equal(Stock.current(v).remaining,0);
  A.deepEqual(Design.earnedPersonal(JSON.parse(JSON.stringify(v)),d2.id),Design.earnedPersonal(v,d2.id));
  A.deepEqual(P.permanent(JSON.parse(JSON.stringify(v))),P.permanent(v));
  console.log('P7 Hollow-Crown original learned Spark and Ward practice and personally composed formula applications share finite stock PASS');
  // Actual source-born practitioner, original terrestrial journey and
  // source-generated close wild encounter. New site must be calibrated
  // locally, then reobserved without a stock refill.
  {
   const Places=require('../world/lived-places'),World=require('../rules/world'),Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),Q=require('../rules/typed-quantity'),Agency=require('../rules/combat-agency'),Provenance=require('../rules/combat-provenance'),Request=require('../rules/tactical-request');
   const field=structuredClone(z);
   // A personally invented one-Mana formula, using the same original
   // development owner and actual harmless practical test in settlement.
   U.sleep(field,{hours:8});
   const economy=Design.draft(field,{...proposal,title:'Crown economy formula'});
   const ea=modification(field,economy,formation.sourceSeal,win);
   delete field.log[ea.witnessIndex].details.hollowCrown;
   field.rngState=high;A.equal(Design.developPersonal(field,ea).developed,true);
   const eco=Design.earnedPersonal(field,economy.id);
   A.equal(eco.candidateVariation.law.formula.mana,1);
   U.sleep(field,{hours:8});
   A.equal(Places.travel(field,{destinationId:'forest',minutes:75,journey:observation,uncontested:true}).arrived,true);
   function forestWindow(t){
    const location=t.world.location,networkId='network-'+hash({site:location,topology}).slice(0,32);
    C.event(t,'story',observation,{...s.table[Stock.KEY][0].source.witness.details,location,architectureScope:{networkId},availableAmbientMana:6,interfaceDeliveryLimit:3,validThroughMinute:t.world.minutes+60});
    return Stock.observe(t,{witnessIndex:t.log.length-1}).source.window;
   }
   const firstWin=forestWindow(field);field.rngState=high;
   A.equal(Control.work(field,witness(field,'calibrate',{windowSeal:firstWin.seal})).check.success,true);
   A.equal(Places.travel(field,{destinationId:'crossing',minutes:75,journey:observation,uncontested:true}).arrived,true);
   U.sleep(field,{hours:8});
   let current,ready,preOpening,far,farWindow;
   // Separate disposable candidate futures, not rerolls of a live event.
   for(let seed=1;seed<=256&&(!ready||!far);seed++){
    const q=structuredClone(field);q.rngState=(seed*2654435761)>>>0;
    if(seed%17)require('../rules/time-passage').wait(q,{minutes:seed%17});
    A.equal(Places.travel(q,{destinationId:'forest',minutes:75,journey:observation,uncontested:true}).arrived,true);
    const winAtSite=forestWindow(q),old=q.world.minutes;if(!E.exploreIsolatedCandidate(q).ok)continue;
    World.finalizeTime(q,old);U.sync(q,{source:'legacy'});
    if((q.encounter.distanceMetres!==2&&q.encounter.distanceMetres<5)||E.SPECIES[q.beasts[q.encounter.beastId].species].intelligence==='sapient')continue;
    const animal=q.beasts[q.encounter.beastId],id=animal.id;animal.sapience=1;
    animal.combatAssessment={beastId:id,species:animal.species,evolutionStage:animal.evolutionStage,sapience:1,worldMinute:q.world.minutes,
     source:observation,stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[3,2,1]},
     behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:observation},used:false};
    // Controlled pre-opening reserve: insufficient alone, sufficient with
    // the demonstrated one-Mana interface. No temporary reserve credit.
    q.player.mana=1;q.rngState=high;
    const before=structuredClone(q);Provenance.begin(q,{beastId:id});if(Agency.choose(q).plan==='hold'){
     if(!ready&&before.encounter.distanceMetres===2){ready=q;preOpening=before;current=winAtSite;}
     if(!far&&before.encounter.distanceMetres>=5){far=q;farWindow=winAtSite;}
    }
   }
   A.ok(ready,'Actual source-generated local noncolliding wild encounter required');
   const contact={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
    individualActionCalibration:observation,contactSurfaceObservation:observation,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
    targetTissue:{contactRegion:observation,localCalibration:observation,lightWoundReference:Q.make('impact-work','20000')}};
   function action(t,intent,ambient=true,window=current){
    const v=Encounter.sceneStatus(t).tactical,o=t.battle.tacticalOpening.source,ward=intent.startsWith('ward_')||intent==='cast_ward',spark=['cast_spark','cast_spark_surface'].includes(intent),cast=ward||spark;
    C.event(t,'story',observation,{origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:t.world.location,openingSeal:t.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,
     elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(t),
     currentBodyAndLaneObservation:observation,exitBoundaryObservation:observation,restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
     ...(cast?{noUnverifiedActivePowerOrArmour:true}:{noArmourWardWeaponOrActivePower:true,playerAction:contact}),
     playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','3000'),beastAction:contact,
     ...(spark?{verifiedTechniqueId:'arcane_spark',currentLearnedTechniqueLineObservation:observation,actualLocalTargetAndResistanceObservation:observation,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true}:{}),
     ...(ward?{verifiedTechniqueId:'arcane_ward',currentWardAndContactObservation:observation,noOtherActivePowerOrArmour:true}:{}),
     ...(ambient&&['cast_spark','cast_spark_surface','cast_ward'].includes(intent)?{hollowCrown:{mode:'draw',windowSeal:window.seal,actualInterfaceResponse:observation,actualSafeWithdrawal:observation,noAmbientStorage:true}}:{})});
    return {intent,witnessIndex:t.log.length-1};
   }
   const spark=structuredClone(ready),args=action(spark,'cast_spark'),plain=structuredClone(ready),plainArgs=action(plain,'cast_spark',false),frozenPlain=JSON.stringify(plain);
   A.throws(()=>Encounter.exchange(plain,plainArgs),/Mana/);A.equal(JSON.stringify(plain),frozenPlain);
   const bad=structuredClone(spark);bad.log[args.witnessIndex].details.hollowCrown.windowSeal=firstWin.seal;
   const badState=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/window must cover/);A.equal(JSON.stringify(bad),badState);
   const req={requestId:'p7-hollow-crown-spark-001',expectedRevision:Request.revision(spark),operation:'exchange',args};
   const out=Request.run(spark,req),committed=JSON.stringify(spark);
   A.equal(out.playerCheck.roll,20);A.equal(out.learnedTechnique.resourceSpent,2);
   A.deepEqual(out.hollowCrown,{ambientManaSpent:1,personalManaSpent:1,noAmbientStorage:true});
   A.equal(spark.player.mana,0);A.equal(Stock.current(spark).remaining,5);
   A.deepEqual(Request.run(spark,req),out);A.equal(JSON.stringify(spark),committed);
   A.equal(Encounter.sceneStatus(JSON.parse(committed)).tactical.elapsed.value,'4000000');
   const corrupt=structuredClone(spark),cr=corrupt.battle.tacticalActions.rows[0];cr.source.result.hollowCrownFunding.interval.end.subMinute=Q.make('elapsed','5000000');cr.seal=hash(cr.source);
   A.throws(()=>P.permanent(corrupt),/tactical funding differs/);
   // A separate actual pre-opening controlled candidate with a low
   // learned casting modifier and an original setback roll. Full cost
   // feasibility still holds, but only the original one-Mana cost is due.
   const failed=structuredClone(preOpening);failed.player.attributes.int=10;failed.player.skills.arcana.rank=0;
   let setbackSeed;for(let n=1;n<1000000;n++)if(C.die({rngState:n},20)===10){setbackSeed=n;break;}A.ok(setbackSeed);
   failed.rngState=setbackSeed;Provenance.begin(failed,{beastId:failed.encounter.beastId});
   const setback=Encounter.exchange(failed,action(failed,'cast_spark'));
   A.equal(setback.playerCheck.roll,10);A.equal(setback.learnedTechnique.fizzle,'setback');
   A.equal(setback.learnedTechnique.resourceSpent,1);A.equal(setback.hollowCrown.personalManaSpent,0);
   A.equal(setback.hollowCrown.ambientManaSpent,1);A.equal(failed.player.mana,1);A.equal(Stock.current(failed).remaining,5);
   A.deepEqual(P.permanent(JSON.parse(JSON.stringify(failed))),P.permanent(failed));
   // The actual existing economy formula can fail with zero cost. Its
   // full-cost preflight is still required and no reserve is minted.
   const zero=structuredClone(preOpening);zero.player.attributes.int=10;zero.player.skills.arcana.rank=0;
   zero.player.mana=0;zero.rngState=setbackSeed;Provenance.begin(zero,{beastId:zero.encounter.beastId});
   const za=action(zero,'cast_spark');zero.log[za.witnessIndex].details.personalVariation={designId:economy.id,sourceSeal:eco.candidateVariation.sourceSeal,actualModifiedDeliveryObservation:observation};
   const zr=Encounter.exchange(zero,za);
   A.equal(zr.playerCheck.roll,10);A.equal(zr.learnedTechnique.fizzle,'setback');
   A.equal(zr.learnedTechnique.resourceSpent,0);A.equal(zr.hollowCrown.ambientManaSpent,0);
   A.equal(zero.player.mana,0);A.equal(Stock.current(zero).remaining,6);
   A.equal(Encounter.sceneStatus(JSON.parse(JSON.stringify(zero))).tactical.elapsed.value,'4000000');
   // Actual original obstacle contact establishes the physical material,
   // before a later original Spark application can address that surface.
   A.ok(far,'Actual separated independent animal encounter required');
   const Material=require('../rules/tactical-material-response'),Super=require('../rules/tactical-supernatural'),
    material={origin:Material.ORIGIN,site:'forest',observedAtMinute:far.world.minutes,materialSourceId:'crown_copperwood_face',
     currentSurfaceMaterialObservation:observation,fractureCalibrationObservation:observation,actualIndependentSecondaryStop:true,noOtherBodiesOrFragmentsHit:true,
     primaryWorkCapacity:Q.make('impact-work','50000'),secondaryWorkCapacity:Q.make('impact-work','50000')};
   const ma=action(far,'obstructed_advance',false),md=far.log[ma.witnessIndex].details;
   md.restToRestClearLongitudinalLanes=false;
   md.obstruction={obstacleObservation:observation,supportAndStopObservation:observation,separateBeastLaneObservation:observation,
    fixedAnchoredBarrier:true,noReboundOrFurtherBodyMotion:true,noActiveReinforcement:true,fullRemainingBeastLaneClear:true,
    playerSurfaceTravelToContact:Q.make('distance','500'),contactTime:Q.make('elapsed','2000000'),playerEffectiveMass:Q.make('mass','80000'),
    absorbedEnergyPermille:{player:0,barrier:1000},playerTissue:{contactRegion:observation,localCalibration:observation,lightWoundReference:Q.make('impact-work','20000')},materialAssessment:material};
   Encounter.exchange(far,ma);const matBefore=structuredClone(far.battle.tacticalMaterials);
   const sa=action(far,'cast_spark_surface',true,farWindow),sd=far.log[sa.witnessIndex].details;
   delete sd.clearSupportedLocalTechniqueLine;
   sd.materialTechniqueTarget={origin:Super.SURFACE_WITNESS,techniqueId:'arcane_spark',originalMaterialAssessment:material,materialSourceHash:hash(material),
    targetDistance:Q.make('distance','800'),actuallySameExistingNonlivingFeature:true,currentMaterialAndTechniqueLineObservation:observation,
    noAutomaticDamageTransferOrFragmentHit:true,noSecondTargetOrReaction:true,sparkLine:{actualUnblockedArcaneLine:true,noMechanicalImpactWorkOrGuaranteedScorch:true}};
   const sr=Encounter.exchange(far,sa);
   A.equal(sr.learnedTechnique.resourceSpent,2);A.equal(sr.hollowCrown.ambientManaSpent,1);
   A.deepEqual(far.battle.tacticalMaterials,matBefore);A.equal(Stock.current(far).remaining,5);
   A.equal(Encounter.sceneStatus(JSON.parse(JSON.stringify(far))).tactical.elapsed.value,'8000000');
   // Ward retains its original one-minute duration and original cost;
   // after actual release, ordinary physical departure archives the cast.
   const ward=structuredClone(ready),raised=Encounter.exchange(ward,action(ward,'cast_ward'));
   A.equal(raised.wardEvent.cast,true);A.equal(raised.wardEvent.durationMicroseconds,'60000000');
   A.equal(raised.hollowCrown.ambientManaSpent,1);A.equal(ward.player.mana,0);A.equal(Stock.current(ward).remaining,5);
   if(ward.table.combatants.player.ward)Encounter.exchange(ward,action(ward,'ward_release',false));
   for(let i=0;i<5&&ward.battle;i++)Encounter.exchange(ward,action(ward,'withdraw',false));
   A.equal(ward.battle,null);
   const archived=ward.table.tacticalEncounterHistory.at(-1);A.equal(archived.source.hollowCrownManaAfter,0);
   Actions.clockCarry(ward);A.deepEqual(P.permanent(JSON.parse(JSON.stringify(ward))),P.permanent(ward));
   const missing=structuredClone(ward);delete missing.table.tacticalEncounterHistory;
   A.throws(()=>P.permanent(missing),/no actual control action or application/);
   console.log('P7 Hollow-Crown actual source-born tactical Spark and Ward split expenditure, exact interval, request replay and closed archive PASS');
  }

 }
 const beforeDraw=s.player.mana;s.rngState=high;
 const draw=Control.work(s,witness(s,'draw'));
 A.equal(draw.check.success,true);A.equal(draw.hollowCrown.ambientManaSpent,1);
 A.equal(draw.hollowCrown.personalManaSpent,draw.manaSpent-1);
 A.equal(s.player.mana,beforeDraw-draw.hollowCrown.personalManaSpent);A.equal(s.player.maxMana,8);A.equal(Stock.current(s).remaining,2);
 A.equal(s.world.minutes,start+30);A.equal(s.rngState,rng.rngState);
 const saved=JSON.parse(JSON.stringify(s));A.deepEqual(P.permanent(saved),P.permanent(s));A.equal(Stock.current(saved).remaining,2);
 const corrupt=structuredClone(s),entry=corrupt.table.arcaneArchitecture.candidateStructuralControl.at(-1);
 entry.source.hollowCrownFunding.calibrationSeal='0'.repeat(64);entry.seal=hash(entry.source);
 A.throws(()=>P.permanent(corrupt),/control source|Hollow-Crown/);
 const orphan=structuredClone(s);orphan.table.arcaneArchitecture.candidateStructuralControl.pop();
 A.throws(()=>P.permanent(orphan),/no actual control action/);
 const removed=structuredClone(s);delete removed.table.arcaneArchitecture.candidateStructuralControl;
 A.throws(()=>P.permanent(removed),/no actual control action/);
 const forged=structuredClone(s);reject(forged,witness(forged,'draw',{measuredCouplingLimit:3}),/cannot set its own/);
 // The same genuine learned interface cannot draw after expiry.
 const expired=structuredClone(s);E.advance(expired,31);
 reject(expired,witness(expired,'draw'),/window must cover/);
 const repeat=Control.work(s,witness(s,'draw'));A.equal(repeat.hollowCrown.ambientManaSpent,1);
 A.equal(Stock.current(s).remaining,1);
 const final=Control.work(s,witness(s,'draw'));A.equal(final.hollowCrown.ambientManaSpent,1);
 A.equal(Stock.current(s).remaining,0);A.equal(s.world.minutes,start+60);
 A.deepEqual(P.permanent(JSON.parse(JSON.stringify(s))),P.permanent(s));
 // A fresh observation of the same physically drained network does not
 // refill it. The same actual learned interface can only use personal Mana.
 E.advance(s,1);const originalWindow=s.table[Stock.KEY][0].source.witness.details;
 C.event(s,'story',observation,{...originalWindow,availableAmbientMana:0,validThroughMinute:s.world.minutes+15});
 const empty=Stock.observe(s,{witnessIndex:s.log.length-1}).source.window;
 const drainedBefore=s.player.mana;s.rngState=high;
 const drained=Control.work(s,witness(s,'draw',{windowSeal:empty.seal}));
 A.equal(drained.hollowCrown.ambientManaSpent,0);A.equal(drained.hollowCrown.personalManaSpent,drained.manaSpent);
 A.equal(s.player.mana,drainedBefore-drained.manaSpent);A.equal(Stock.current(s).remaining,0);
 A.deepEqual(P.permanent(JSON.parse(JSON.stringify(s))),P.permanent(s));
 console.log('P7 Hollow-Crown original paid coupling control and direct joint stock expenditure PASS');
}
