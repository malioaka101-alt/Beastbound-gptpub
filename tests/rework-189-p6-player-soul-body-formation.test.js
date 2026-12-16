'use strict';
const A=require('node:assert/strict'),C=require('../rules/core'),U=require('../rules/unified'),D=require('../rules/disciplines'),
 Thread=require('../rules/soul-threading'),Lattice=require('../rules/soul-resonance-lattice'),High=require('../rules/soul-higher-architecture'),Identity=require('../rules/soul-identity-depth'),
 Phys=require('../rules/body-living-physiques'),Nerve=require('../rules/body-nerve-sense'),Depth=require('../rules/body-functional-depth');
const phrase='Actual witnessed original individual source function under measured bounded physical or spiritual load, with a separate safe failure and recovery countertest.';
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
function choose(s){for(let i=1;i<1024;i++){const seed=Math.imul(i,2654435761)>>>0,p={rngState:seed};if(C.die(p,20)===20){s.rngState=seed;return;}}A.fail('fixture seed');}
function witness(s,origin,details){C.event(s,'story',phrase,{origin,location:s.world.location,...details});return s.log.length-1;}
function rest(s,stamina=8,reserve=0){for(let n=0;(s.player.stamina<stamina||(s.player.soul.reserve||0)<reserve)&&n<40;n++)U.sleep(s,{hours:8});A.ok(s.player.stamina>=stamina&&(s.player.soul.reserve||0)>=reserve);}
{
 const s=require('./rework-189-p2-early-soul.test').freshNativeSoulOne();
 for(let i=0;i<12&&s.player.soul.phase<2;i++){rest(s,4,2);choose(s);Thread.work(s,{focus:'integrated',minutes:15,approach:phrase});}
 A.equal(s.player.soul.phase,2);A.ok(Thread.nativePrefix(s));A.equal(Lattice.intermediates(s).length,0);
 const Soul=require('../rules/soul-early-capability'),Physical=require('../rules/physical-capability');let projected=Soul.permanent(s);A.deepEqual(projected.earnedEarlyStructures,['phase1','phase2-threading']);A.ok(projected.relativePermille.force>1500);
 const brokenThread=structuredClone(s);brokenThread.player.soul.threadProof.candidatePerceptionSeal='foreign';A.equal(Thread.nativePrefix(brokenThread),null);
 let ix=witness(s,Lattice.MAP,{observedSelfResonance:phrase,identityCountertest:phrase});
 Lattice.plan(s,{name:'Native original personal lattice',resonancePattern:phrase,identityBoundary:phrase,communicationLimit:phrase,interference:phrase,repairMethod:phrase,witnessIndex:ix});
 for(let i=0;i<12;i++){rest(s,4,2);choose(s);ix=witness(s,Lattice.PRACTICE,{observedFeedback:phrase,voluntaryStop:phrase});const out=Lattice.practice(s,{witnessIndex:ix,minutes:15});if(out.progress>=out.needed)break;}
 rest(s,6,4);choose(s);ix=witness(s,Lattice.FORM,{independentResponse:phrase,identityBoundaryProof:phrase});const untested=JSON.stringify(s);A.throws(()=>Lattice.complete(s,{witnessIndex:ix,minutes:90}),/same-thread voluntary identity stop/);A.equal(JSON.stringify(s),untested);
 ix=witness(s,Lattice.FORM,{independentResponse:phrase,identityBoundaryProof:phrase,identityStopVerified:true,noOtherIdentityAccess:true,threadSeal:Thread.nativePrefix(s).seal});A.equal(Lattice.complete(s,{witnessIndex:ix,minutes:90}).formed,true);
 const third=Soul.permanent(s),formation=s.table.soulArchitecture.lattice.transitions.find(x=>x.source.formed).source;A.equal(third.relativePermille.force,projected.relativePermille.force+70*formation.formationCondition.stability);projected=third;
 A.equal(Lattice.intermediates(s)[0].name,'Spirit-Thread Tempering');A.equal(Lattice.intermediates(s,s.world.minutes-1).length,0);
 for(let phase=4;phase<=7;phase++){
  const sp=High.SPEC[phase],law=Identity.SPEC[phase],scope={selfOrigin:s.player.capabilityProfile.grouped.individualOriginHash,[law.scope]:'native_soul_'+phase,...(phase===6?{rangeMetres:3}:{})};
  const base={phase,identityScope:scope,noOtherIdentityAccess:true},sources=Object.fromEntries(sp.sources.map(k=>[k,phrase]));
  ix=witness(s,High.MAP,{...base,kind:sp.kind,countertest:phrase,...sources,nonSentient:true,measuredRangeMetres:3,selfMaintenance:phrase});
  High.map(s,{phase,design:phrase,identityBoundary:phrase,ethicalLimit:phrase,interference:phrase,repairMethod:phrase,witnessIndex:ix});A.deepEqual(Soul.permanent(s),projected);
  rest(s,6,sp.cost);ix=witness(s,High.PRACTICE,{...base,identityOperation:law.steps[1],identityCountertest:phrase,observedResponse:phrase,independentBoundary:phrase});let old=JSON.stringify(s);
  A.throws(()=>High.practice(s,{phase,witnessIndex:ix,minutes:15}),/next self-identity/);A.equal(JSON.stringify(s),old);
  const methods=['embodied-rehearsal','intuitive-attunement','reflective-analysis'];
  for(const operation of law.steps){rest(s,6,sp.cost);choose(s);const method=methods[law.steps.indexOf(operation)],identityApproach={method,observedResponse:phrase,returnLimit:phrase};
   const statusBefore=High.status(s).stages.find(x=>x.phase===phase).formationReadiness;A.equal(statusBefore.nextOperation,operation);A.equal(statusBefore.requiresFreshWitness,true);
   ix=witness(s,High.PRACTICE,{...base,identityOperation:operation,identityCountertest:phrase,observedResponse:phrase,independentBoundary:phrase,identityApproach});
   const now=s.world.minutes,reserve=s.player.soul.reserve,out=High.practice(s,{phase,witnessIndex:ix,minutes:15});A.equal(out.capabilityResponse.complete,true);A.equal(out.capabilityResponse.individualApproach.method,method);A.equal(s.player.soul.reserve,reserve-sp.cost);A.equal(s.world.minutes,now+15);A.equal(High.verify(s),true);}
  rest(s,8,sp.cost+3);choose(s);ix=witness(s,High.TEST,{...base,confirmedOperations:law.steps,returnToSelfEvidence:phrase,actualFunction:phrase,failureLimit:phrase,identityPreservation:phrase});
  A.equal(High.complete(s,{phase,witnessIndex:ix,minutes:90}).formed,true);A.equal(s.player.soul.phase,phase);A.equal(High.verify(s),true);
  A.deepEqual(High.status(s).stages.find(x=>x.phase===phase).individualApproaches.map(x=>x.method),methods);
  const next=Soul.permanent(s);A.ok(next.relativePermille.force>projected.relativePermille.force);A.equal(next.sourceSeal,s.table.soulArchitecture.higher.records[phase].transition.seal);projected=next;
 }
 A.deepEqual(High.intermediates(s).map(x=>x.name),['Spirit-Thread Tempering','Inner Pattern Consolidation','Sanctuary Resonance Integration']);
 const bad=structuredClone(s),r=bad.table.soulArchitecture.higher.records[4].attempts[0];r.source.candidateResponse.correction--;r.seal=hash(r.source);A.equal(High.verify(bad),false);
 const frozen=JSON.stringify(s),view=Soul.permanent(s);A.equal(JSON.stringify(s),frozen);A.equal(view.earnedEarlyStructures.length,7);A.ok(view.relativePermille.force>1000000000);
 const empty=structuredClone(s);empty.player.soul.reserve=0;empty.player.soul.stability=40;A.deepEqual(Soul.permanent(empty),view);
 const combined=Physical.readPlayer(s);A.deepEqual(combined.contributions.soul.relativePermille,view.relativePermille);
 const rank=require('../rules/rank-depth').status(s).systems.soul,over=require('../rules/power-overview').read(s).soul;A.equal(rank.additionalMiddleStages.filter(x=>x.attained).length,3);A.deepEqual(rank.additionalMiddleStages.map(x=>x.evidence),over.intermediateStages);A.equal(rank.withinStageMasteryDegree,null);
 A.equal(over.functionalScopes.threading.earned,true);A.equal(over.functionalScopes.personalStructures.length,4);
 const altered=structuredClone(s),rec=altered.table.soulArchitecture.higher.records[7],receipt=rec.tests.at(-1);receipt.source.formationCondition.stability=1;receipt.seal=hash(receipt.source);rec.transition=structuredClone(receipt);A.equal(High.verify(altered),false);A.throws(()=>Soul.permanent(altered),/higher Soul formation proof/);
 const Sense=require('../rules/first-stage-senses');rest(s,5,2);choose(s);
 const senseMinute=s.world.minutes,reserve=s.player.soul.reserve,read=Sense.perceive(s);
 A.equal(read.success,true);A.equal(read.phase,7);A.equal(read.threadConcentrationBonus,2);A.equal(s.player.soul.reserve,reserve-2);A.equal(s.world.minutes,senseMinute+6);
 const reading=s.table.perceptionPractice.soulAttempts.at(-1);A.equal(Sense.verifySoulReading(s,reading),true);A.equal(Sense.soulStatus(s).verifiedApplications.at(-1).threadSupport,true);
 const fake=structuredClone(s);delete fake.table.powerPhysiology.soul.candidateRites;const fakeBefore=JSON.stringify(fake);A.throws(()=>Sense.perceive(fake),/Original earned early Soul rite/);A.equal(JSON.stringify(fake),fakeBefore);
 const alteredRead=structuredClone(reading);alteredRead.evidence.structureSeal='foreign';A.equal(Sense.verifySoulReading(s,alteredRead),false);
 A.equal(require('../rules/rank-depth').status(s).systems.soul.functionalScopes.perception.at(-1).success,true);
 const Ethics=require('../rules/soul-ethical-applications'),counter='Actual bounded local resistance to the same self-only spiritual field under two distinct regulation demands.';
 const pulseView=()=>Ethics.status(s).scopedMastery.find(x=>x.scope.counter===counter);
 for(const [method,degree] of [['steady-field',2],['steady-field',3],['feedback-correction',5]]){
  rest(s,5,5);choose(s);const start=s.world.minutes,stock=s.player.soul.reserve;
  const args=witness(s,Ethics.FIELD,{radiusMetres:2,independentCounter:counter,personalBoundary:phrase,boundedVariation:{method,observedDemand:phrase,safeLimit:phrase}});
  const out=Ethics.pulse(s,{witnessIndex:args,radius:2,minutes:10});A.equal(out.sustained,true);A.equal(s.world.minutes,start+10);A.equal(s.player.soul.reserve,stock-out.reserveSpent);
  A.equal(pulseView().degree,degree);A.equal(Ethics.verify(s),true);
 }
 A.equal(pulseView().currentlyApplicable,true);A.equal(s.player.soul.phase,7);
 {
  const Design=require('../rules/creation-design'),F=require('../rules/functional-technique-composition');
  const z=structuredClone(s);
  for(const [properties,fn,range,area,duration] of [[{effect:'soul_stabilize',limits:{maxMinutes:30,minInstability:2}},'mend','self','single','10min'],[{effect:'soul_pulse',limits:{maxMinutes:10,maxRadiusMetres:2}},'ward','self','3m','10min']]){
   rest(z,8,8);const d=Design.draft(z,{title:'Personal '+fn+' expression',purpose:'Refine the actual established spiritual function within a measured limit and return.',medium:'technique',system:'soul',function:fn,magnitude:0,range,area,duration,novelty:'novel',functionalProperties:properties}),r=z.table.creationDesigns.records[d.id],root=F.root(z,r.proposal);
   choose(z);let ix=witness(z,Design.VARIANT_WITNESS,{actorId:z.player.capabilityProfile.grouped.source.actorId,designId:d.id,designSourceHash:r.sourceHash,learnedSeal:root.learnedSeal,mode:'composed',functionalProperties:properties,actualPracticeMinutes:7,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
   A.equal(Design.developPersonal(z,{id:d.id,witnessIndex:ix,minutes:7,approach:phrase}).developed,true);
   const mark={id:d.id,sourceSeal:Design.earnedPersonal(z,d.id).candidateVariation.sourceSeal};rest(z,8,8);choose(z);
   if(fn==='mend'){
    // Controlled existing injury only; actual treatment and costs remain native.
    z.player.soul.stability=95;ix=witness(z,Ethics.HEAL,{injuryBefore:95,observedInjury:phrase,treatmentLimit:phrase,personalFunctionalDesign:mark});
    const out=Design.usePersonal(z,{id:d.id,witnessIndex:ix,minutes:15});A.equal(out.stabilityAfter,97);A.equal(out.reserveSpent,2);A.equal(out.personalFunctionalComposition.sourceSeal,mark.sourceSeal);
   }else{
    ix=witness(z,Ethics.FIELD,{radiusMetres:2,independentCounter:counter,personalBoundary:phrase,personalFunctionalDesign:mark});
    const out=Design.usePersonal(z,{id:d.id,witnessIndex:ix,radius:2,minutes:10});A.equal(out.sustained,true);A.equal(out.personalFunctionalComposition.sourceSeal,mark.sourceSeal);
   }
   A.equal(Ethics.verify(JSON.parse(JSON.stringify(z))),true);
  }
 }
 console.log('P6 native isolated Soul I–VII, all three bridges, alternate application control and intrinsic physical projection PASS '+JSON.stringify(view.relativePermille));
}
{
 const s=require('./rework-189-p2-early-body.test').freshNativeBodyTwo();
 const badEarly=structuredClone(s);badEarly.table.powerPhysiology.body.candidateRites[0].source.check.roll=1;const stopped=JSON.stringify(badEarly);
 A.throws(()=>D.organWork(badEarly,{focus:'integrated',minutes:15,approach:phrase}),/Invalid original Body rite/);A.equal(JSON.stringify(badEarly),stopped);
 for(let i=0;i<12&&!s.player.body.cycles.includes('Organ Cycle');i++){rest(s,5);choose(s);D.organWork(s,{focus:'integrated',minutes:15,approach:phrase});}
 A.ok(s.player.body.cycles.includes('Organ Cycle'));A.equal(D.organEarned(s).cycle,3);A.equal(D.organIntermediates(s)[0].name,'Marrow-Tissue Harmonisation');A.equal(D.organIntermediates(s,s.world.minutes-1).length,0);A.deepEqual(s.player.body.organAdaptation.candidateEarlySeals,s.table.powerPhysiology.body.candidateRites.map(x=>x.seal));
 {
  const Design=require('../rules/creation-design'),Aspect=require('../rules/personal-aspect');
  for(const properties of [{defense:1,toughness:0,durationMinutes:1},{defense:0,toughness:1,durationMinutes:2}]){
   const z=structuredClone(s);rest(z,6);const d=Design.draft(z,{title:'Personally shaped organ expression',purpose:'Coordinate the established organs for a bounded protective bearing and return.',medium:'aspect-form',system:'body',function:'ward',magnitude:0,range:'self',area:'single',duration:properties.durationMinutes===1?'1min':'10min',novelty:'novel',bodyProperties:properties}),r=z.table.creationDesigns.records[d.id],actor=z.player.capabilityProfile.grouped.source.actorId;
   rest(z,6);choose(z);const ix=witness(z,Design.VARIANT_WITNESS,{actorId:actor,designId:d.id,designSourceHash:r.sourceHash,learnedSeal:hash(z.player.body.organAdaptation),mode:'composed',bodyProperties:properties,actualPracticeMinutes:6,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
   const practice=Design.developPersonal(z,{id:d.id,witnessIndex:ix,minutes:6,approach:phrase});A.equal(practice.developed,true);A.equal(practice.energySpent,0);A.equal(practice.staminaSpent,1);
   const form=Design.earnedPersonal(z,d.id);A.deepEqual(form.properties,properties);
   // The same physical source-owned page works for an actual non-Arcane composition.
   {const page=structuredClone(z),M=require('../rules/independent-material-custody');rest(page,3);page.player.inventory.marsh_reed=1;
    const write=(seal,techniqueId='body_organ_aspect')=>{C.event(page,'story',page.player.name+' records the personally learned organ method on a physical reed leaf.',{origin:M.MANUSCRIPT_WRITE,location:page.world.location,actorId:actor,decision:'accepted',techniqueId,variationMode:'composed',designId:d.id,learnedSourceHash:seal,actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});return {actorId:actor,witnessIndex:page.log.length-1};};
    const bad=write(form.candidateVariation.sourceSeal,'rift_sense'),frozen=JSON.stringify(page);A.throws(()=>M.manuscriptAction(page,bad),/learned source failed replay/);A.equal(JSON.stringify(page),frozen);
    const args=write(form.candidateVariation.sourceSeal),made=M.manuscriptAction(page,args);A.equal(made.created,true);A.equal(page.player.inventory.marsh_reed||0,0);
    const owned=M.ownedManuscript(page,actor,actor,made.manuscriptId);A.ok(owned);A.deepEqual(owned.composition,properties);A.equal(owned.techniqueId,'body_organ_aspect');A.equal(owned.learnedSourceHash,form.candidateVariation.sourceSeal);
    A.deepEqual(M.ownedManuscript(JSON.parse(JSON.stringify(page)),actor,actor,made.manuscriptId),owned);
   }
   rest(z,4);choose(z);const out=Design.usePersonal(z,{id:d.id});A.equal(out.activated,true);A.equal(out.durationMinutes,properties.durationMinutes);A.deepEqual(Aspect.defensiveEffect(z,'player'),{defense:properties.defense,toughness:properties.toughness});
   const saved=JSON.parse(JSON.stringify(z));A.equal(Aspect.status(saved).active,true);saved.table.personalAspect.endsMinute++;A.equal(Aspect.status(saved).usable,false);
  }
 }
 const Body=require('../rules/body-early-capability');let prior=Body.permanent(s);A.equal(prior.earnedEarlyStructures.length,3);A.ok(prior.relativePermille.force>18000);
 for(const cycle of [6,5,7]){
  if(cycle===7){
   let ix=witness(s,Nerve.MAP,{clinicalObservation:phrase,independentCountertest:phrase});
   Nerve.map(s,{name:'Native original neural control',systems:[{id:'afferent',tissue:phrase,actualFunction:phrase},{id:'motor',tissue:phrase,actualFunction:phrase}],metabolicLimit:phrase,injuryLimit:phrase,recovery:phrase,witnessIndex:ix});
   for(let i=0;i<12;i++){rest(s,5);choose(s);ix=witness(s,Nerve.PRACTICE,{measuredResponse:phrase,fatigueLimit:phrase});const out=Nerve.practice(s,{focus:'integrated',witnessIndex:ix,minutes:15});if(out.integrated&&Object.values(out.systems).every(x=>x===2))break;}
   rest(s,6);choose(s);ix=witness(s,Nerve.FORM,{fullBodyResponse:phrase,independentFailureLimit:phrase});A.equal(Nerve.finish(s,{witnessIndex:ix,minutes:90}).formed,true);A.equal(Nerve.intermediates(s)[0].name,'Sense-Organ Integration');
  }
  const sp=Phys.SPEC[cycle],law=Depth.SPEC[cycle],scope={[law.scope]:'native_body_'+cycle,tissueId:'native_tissue_'+cycle};
  const base={physiologyScope:scope,noUnownedEnergyOrSpeciesChange:true},sources=Object.fromEntries(sp.sources.map(k=>[k,phrase]));
  let ix=witness(s,Phys.MAP,{cycle,...base,...sources,independentCountertest:phrase});
  Phys.map(s,{cycle,id:'native_body_cycle_'+cycle,method:phrase,actualTissues:phrase,metabolicSupport:phrase,failureLimit:phrase,reversion:phrase,witnessIndex:ix});
  rest(s,sp.energy+2);ix=witness(s,Phys.WORK,{cycle,...base,biologicalTrial:law.recovery,observedLoadMinutes:15,actualLoadResponse:phrase,recoveryLimit:phrase,observedBodyResponse:phrase,physicalLimit:phrase});let old=JSON.stringify(s);
  A.throws(()=>Phys.work(s,{cycle,witnessIndex:ix,minutes:15}),/next local load/);A.equal(JSON.stringify(s),old);
  for(const biologicalTrial of [law.load,law.recovery]){
   rest(s,sp.energy+2);choose(s);const extended=cycle===6&&biologicalTrial===law.recovery,minutes=extended?30:15;
   const ready=Phys.status(s).specialisations.find(x=>x.cycle===cycle).formationReadiness;A.equal(ready.nextTrial,biologicalTrial);
   ix=witness(s,Phys.WORK,{cycle,...base,biologicalTrial,observedLoadMinutes:minutes,actualLoadResponse:phrase,recoveryLimit:phrase,observedBodyResponse:phrase,physicalLimit:phrase,...(extended?{extendedRecoveryObservation:phrase,actualRestorationCountertest:phrase}:{})});
   const now=s.world.minutes,out=Phys.work(s,{cycle,witnessIndex:ix,minutes});A.equal(out.capabilityResponse.complete,true);A.equal(s.world.minutes,now+minutes);A.equal(Phys.verify(s),true);
   if(extended){A.equal(out.capabilityResponse.extendedRecovery.loadMinutes,15);A.equal(out.capabilityResponse.extendedRecovery.recoveryMinutes,30);}
  }
  rest(s,sp.energy+2);choose(s);ix=witness(s,Phys.FORM,{cycle,...base,combinedLoadRecoveryCountertest:phrase,integratedFunction:phrase,failureCounter:phrase,metabolicTradeoff:phrase});
  A.equal(Phys.complete(s,{cycle,witnessIndex:ix,minutes:90}).formed,true);A.equal(Phys.verify(s),true);
  const next=Body.permanent(s);A.ok(next.relativePermille.force>=prior.relativePermille.force);A.equal(next.branchFormationSources[cycle],s.table.bodyRefinement.living.cycles[cycle].transition.seal);prior=next;
 }
 A.equal(s.player.body.cycles.length,7);A.deepEqual(Phys.intermediates(s).map(x=>x.name),['Marrow-Tissue Harmonisation','Sense-Organ Integration','Blood-Essence Consolidation']);
 const frozen=JSON.stringify(s);const view=Body.permanent(s);A.equal(JSON.stringify(s),frozen);A.deepEqual(view.earnedEarlyStructures,s.player.body.cycles);A.ok(view.relativePermille.force>1000000000);const empty=structuredClone(s);empty.player.stamina=0;empty.table.combatants.player.stamina=0;A.deepEqual(Body.permanent(empty),view);
 const bad=structuredClone(s),r=bad.table.bodyRefinement.living.cycles[5].attempts[0];r.source.candidateResponse.adaptationPermille--;r.seal=hash(r.source);A.equal(Phys.verify(bad),false);
 const rank=require('../rules/rank-depth').status(s).systems.body,over=require('../rules/power-overview').read(s).body;A.equal(rank.additionalMiddleStages.filter(x=>x.attained).length,3);A.deepEqual(rank.additionalMiddleStages.map(x=>x.evidence),over.intermediateStages);A.equal(rank.withinStageMasteryDegree,null);
 A.equal(over.functionalScopes.organIntegration.earned,true);
 rest(s,5);s.player.inventory.clean_rations=2;choose(s);
 const ix=witness(s,Phys.SUSTAIN,{cycle:7,actualMetabolicDemand:phrase,independentFailureLimit:phrase,observedFoodCompatibility:phrase,supportedMinutes:120});
 const now=s.world.minutes,stock=s.player.stamina,max=s.player.maxStamina,out=Phys.sustain(s,{witnessIndex:ix,minutes:15});
 A.equal(out.confirmed,true);A.equal(s.player.inventory.clean_rations,1);A.equal(s.player.stamina,stock-2);A.equal(s.player.maxStamina,max);A.equal(s.world.minutes,now+15);
 A.equal(Phys.status(s).constitutionMaintenance.currentlyObserved,true);A.equal(Phys.status(s).constitutionMaintenance.confirmedCareAttempts,1);
 const upkeep=s.table.bodyRefinement.living.cycles[7].upkeep[0];A.equal(upkeep.source.formationSeal,s.table.bodyRefinement.living.cycles[7].transition.seal);
 const dup=JSON.stringify(s);A.throws(()=>Phys.sustain(s,{witnessIndex:ix,minutes:15}));A.equal(JSON.stringify(s),dup);
 for(const change of [q=>{q.formationSeal='foreign';},q=>{q.minute=s.world.minutes;},q=>{q.minute=s.table.bodyRefinement.living.cycles[7].transition.source.minute;},q=>{q.sourceStrain++;}]){const forged=structuredClone(s),r=forged.table.bodyRefinement.living.cycles[7].upkeep[0];change(r.source);r.seal=hash(r.source);A.equal(Phys.verify(forged),false);}
 const elapsed=structuredClone(s);elapsed.world.minutes=upkeep.source.maintainedUntil+1;A.equal(Phys.status(elapsed).constitutionMaintenance.currentlyObserved,false);A.equal(elapsed.player.body.cycles.length,7);
 A.equal(require('../rules/rank-depth').status(s).systems.body.functionalScopes.constitutionMaintenance.confirmedCareAttempts,1);
 const environment='Actual same local physiological environment with distinct resting and controlled-tension demands.',bodyView=()=>Phys.status(s).scopedMastery.find(x=>x.scope.environment===environment);
 for(const [method,degree] of [['resting-control',2],['resting-control',3],['controlled-tension',5]]){
  rest(s,6);if(Phys.status(s).currentAdaptiveExpression?.cooldownRemaining)U.sleep(s,{hours:8});choose(s);
  const variation={method,observedDemand:phrase,safeLimit:phrase},details={cycle:6,environmentObserved:environment,safeReversionCounter:phrase,safeMinutes:20,boundedVariation:variation};
  const start=s.world.minutes,stock=s.player.stamina,assume=Phys.assume(s,{witnessIndex:witness(s,Phys.ASSUME,details),minutes:20});
  A.equal(assume.formed,true);A.equal(s.world.minutes,start+1);A.equal(s.player.stamina,stock-assume.staminaSpent);
  const activation=s.table.bodyRefinement.living.cycles[6].expressions.at(-1),holdStart=s.world.minutes;
  require('../engine').advance(s,10);require('../rules/world').finalizeTime(s,holdStart);
  const rng=s.rngState,rev=Phys.release(s,{witnessIndex:witness(s,Phys.RELEASE,{cycle:6,observedReturn:phrase,independentFailureLimit:phrase,voluntarySelfWithdrawal:true,completedVariationSeal:activation.seal,observedBoundedVariation:variation,actualBoundedVariationCompleted:true,actualObservedControlReturn:phrase})});
  A.equal(rev.released,true);A.equal(s.rngState,rng);A.equal(bodyView().degree,degree);A.equal(Phys.verify(s),true);
  const release=s.table.bodyRefinement.living.cycles[6].expressions.at(-1),known={originalSourceHash:release.seal,learnedAtMinute:s.world.minutes,composition:{method}};
  A.deepEqual(Phys.historicalAdaptiveTechnique(s,s.world.minutes,release.seal),known);
  A.equal(Phys.historicalAdaptiveTechnique(s,s.world.minutes-1,release.seal),null);
  A.equal(Phys.historicalAdaptiveTechnique(s,s.world.minutes,activation.seal),null);
  if(degree===3)A.equal(activation.source.techniqueAptitude,undefined);
  else A.equal(activation.source.techniqueAptitude.kind,'invention');
  if(degree===5){
   // Actual original player authored page from completed safe return,
   // without a fabricated separate creation design or new physiology.
   const page=JSON.parse(JSON.stringify(s)),M=require('../rules/independent-material-custody'),actor=page.player.capabilityProfile.grouped.source.actorId;
   rest(page,3);page.player.inventory.marsh_reed=1;
   C.event(page,'story',page.player.name+' records the safely demonstrated adaptive control method on a physical reed leaf.',{origin:M.MANUSCRIPT_WRITE,location:page.world.location,actorId:actor,decision:'accepted',techniqueId:'body_adaptive_control',variationMode:'composed',learnedSourceHash:release.seal,actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});const ix=page.log.length-1;
   const out=M.manuscriptAction(page,{actorId:actor,witnessIndex:ix});A.equal(out.created,true);
   const owned=M.ownedManuscript(page,actor,actor,out.manuscriptId);
   A.deepEqual(owned.composition,{method});A.equal(owned.learnedSourceHash,release.seal);A.equal(page.player.inventory.marsh_reed||0,0);
  }
 }
 A.equal(bodyView().currentlyApplicable,true);A.equal(s.player.body.cycles.length,7);
 // Recognize actual already formed Body anatomy from this native trajectory.
 // No additional clinical/cultivation roll, reserve, time, or passive buff.
 {
  const E=require('../engine'),H=require('../rules/independent-original-human-evolution'),Physical=require('../rules/physical-capability');
  const z=structuredClone(s),sources=H.playerEvidence(z,z.world.minutes,true);
  const source=kind=>{const r=sources.find(x=>x.kind===kind);A.ok(r,'Actual original '+kind+' required');return r.seal;};
  const first=source('body-cycle-one'),refined=source('body-cycle-three'),neural=source('nerve-sense-physique'),adaptive=source('adaptive-physique');
  const plans=[[first],[refined],[neural],[adaptive,neural]];
  for(let stage=0;stage<plans.length;stage++){
   if(stage){const start=z.world.minutes;E.advance(z,1);require('../rules/world').finalizeTime(z,start);}
   const selected=plans[stage],ix=witness(z,H.ADVANCED,{actorId:'player',targetStage:stage+1,
    anatomySourceSeals:selected,primaryAnatomySourceSeal:selected[0],permanentAnatomy:phrase,demonstratedFunction:phrase,
    independentClinicalCountertest:phrase,metabolicConsequences:phrase,failureLimit:phrase,
    observedIntegratedFunction:phrase,noAutomaticRankConversion:true,noCompelledTransformation:true});
   const snapshot=()=>JSON.stringify({resources:[z.player.stamina,z.player.maxStamina,z.player.health,z.player.maxHealth,z.player.mana,z.player.qi],
    inventory:z.player.inventory,body:z.player.body,combat:z.table.combatants.player,rng:z.rngState,minute:z.world.minutes,
    projection:Physical.readPlayer(z).modelledIntrinsic});
   const before=snapshot(),result=H.recognizePlayer(z,{witnessIndex:ix});
   A.equal(result.stage,stage+1);A.equal(result.stageName,E.STAGES[stage+1]);A.equal(snapshot(),before);
   A.equal(H.verifyPlayer(JSON.parse(JSON.stringify(z))),true);
  }
  const before=JSON.stringify(z);
  const bad=structuredClone(z),ix=witness(bad,H.ADVANCED,{actorId:'player',targetStage:5,
    anatomySourceSeals:[source('evolved-physique'),adaptive],primaryAnatomySourceSeal:source('evolved-physique'),
    permanentAnatomy:phrase,demonstratedFunction:phrase,independentClinicalCountertest:phrase,
    metabolicConsequences:phrase,failureLimit:phrase,observedIntegratedFunction:phrase,
    observedNonBaselineBodySoulProperty:phrase,noAutomaticRankConversion:true,noCompelledTransformation:true});
  const untouched=JSON.stringify(bad);
  A.throws(()=>H.recognizePlayer(bad,{witnessIndex:ix}),/previously formed|viable present/);
  A.equal(JSON.stringify(bad),untouched);A.equal(JSON.stringify(z),before);
  const invalid=structuredClone(z);invalid.player.humanEvolution.recognitions[3].source.evidence[0].seal='0'.repeat(64);
  invalid.player.humanEvolution.recognitions[3].seal=hash(invalid.player.humanEvolution.recognitions[3].source);
  A.throws(()=>Physical.readPlayer(invalid),/recognized permanent human anatomy/);
  console.log('P7 actual Body-only Awakened through Ascendant recognition: same native anatomy, no extra cost or passive bonus, body-soul boundary retained PASS');
 }

 console.log('P6 native isolated Body I–VII, paired functional trials, alternative application control, three bridges and shared intrinsic projection PASS');
}
