'use strict';
// Actual original Riftglass exterior from fresh isolated actor, with
// controlled competent mundane attributes; no earned-skill claim.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/rift-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core'),Sens=require('../rules/first-stage-senses'),Anchor=require('../rules/rift-anchors');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_rift_early',mode:'guided',
 homeRegion:'riftglass',age:18,path:'undecided',startLocation:'ruins'}).state;
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
const baseline=P.permanent(s);A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
const initial=P.environment(s);A.equal(initial.siteId,'riftglass_vault');
const outside=structuredClone(s);outside.world.location='crossing';
const outsideBefore=JSON.stringify(outside);
A.throws(()=>D.practice(outside,{system:'rift',method:'boundaries',minutes:15}),/suitable existing practice environment/);
A.equal(JSON.stringify(outside),outsideBefore);
// Same source-born individual, actual local Sense practice with a
// genuinely difficult or favourable contextual observation.
{
 const base=structuredClone(s);
 base.chatRuntime.scene='The observed outer markings are clear and stable, but intermittent distracting local resonance obscures the finer boundaries.';
 const context=(level,quote)=>({version:2,kind:'adjust',observation:'The current actual witnessed exterior affects the uncertainty of this original practice.',factors:[{axis:'interference',level,source:'scene',quote,reason:'The actual present condition changes the difficulty of resolving the existing boundary exercise.'}]});
 const a=structuredClone(base),b=structuredClone(base),args={system:'rift',method:'boundaries',minutes:15};
 const easy=D.practice(a,{...args,gmContext:context('major-advantage','outer markings are clear and stable')}),
 hard=D.practice(b,{...args,gmContext:context('extreme-obstacle','intermittent distracting local resonance obscures the finer boundaries')});
 A.equal(easy.check.roll,hard.check.roll);A.equal(hard.check.dc-easy.check.dc,32);
 A.equal(a.world.minutes,b.world.minutes);A.equal(a.player.stamina,b.player.stamina);
 P.preparation(a,a.table.disciplineTraining.rift,'sense');P.preparation(b,b.table.disciplineTraining.rift,'sense');
 console.log('Project-wide actual contextual Rift practice PASS: '+JSON.stringify({easy:easy.check.dc,hard:hard.check.dc,roll:easy.check.roll,easyEarned:easy.earned,hardEarned:hard.earned}));
}
const check=C.resolvedCheck(18,20,14),facets={boundary:0,orientation:0};
const practical=P.response(s,'sense','orientation',0,check,facets),theory=P.response(s,'sense','anchor-theory',0,check,facets);
A.ok(practical.correction>theory.correction);
let sessions=0,failed=0;
function prepare(){
 for(let i=0;i<180;i++){
  const before=s.world.minutes,stock=s.player.stamina;
  const out=D.practice(s,{system:'rift',method:i%2?'orientation':'boundaries',minutes:15});sessions++;
  A.equal(s.world.minutes,before+15);A.equal(s.player.stamina,stock-1);A.equal(out.check.modifier,20);
  A.deepEqual(P.permanent(s),baseline);
  if(P.preparation(s,s.table.disciplineTraining.rift,'sense').ready)return;
 }
 A.fail('Actual Rift practice reaches readiness');
}
prepare();
const corrupted=structuredClone(s);corrupted.table.disciplineTraining.rift.candidateSessions[0].source.snapshot.charge=-1;
A.throws(()=>P.preparation(corrupted,corrupted.table.disciplineTraining.rift,'sense'),/Unverified original Rift preparation/);
let success=false;
for(let i=0;i<12;i++){
 const out=D.breakthrough(s,{system:'rift',insightSpent:Math.min(2,s.player.insightPoints)});
 if(out.check.success){success=true;break;}
 failed++;
 W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
 if(!P.preparation(s,s.table.disciplineTraining.rift,'sense').ready)prepare();
}
A.ok(success);A.equal(s.player.rift.step,1);
const sense=P.permanent(s);A.deepEqual(sense.earnedEarlyStructures,['sense']);
A.ok(sense.relativePermille.sense>1000);
const before=JSON.stringify(s);
A.throws(()=>Anchor.mark(s,{focus:'integrated',minutes:15}),/genuinely successful personally measured/);
A.equal(JSON.stringify(s),before);
let reading;
for(let i=0;i<5;i++){reading=Sens.senseRift(s);if(reading.success)break;}
A.ok(reading.success);A.equal(reading.noVaultEntry,true);
const observed=s.table.perceptionPractice.riftAttempts.at(-1);A.equal(Sens.verifyRiftReading(s,observed),true);
const badReading=structuredClone(s);badReading.table.perceptionPractice.riftAttempts.at(-1).evidence.snapshot.day++;
A.equal(Sens.verifyRiftReading(badReading,badReading.table.perceptionPractice.riftAttempts.at(-1)),false);
A.throws(()=>Anchor.mark(badReading,{focus:'integrated',minutes:15}),/genuinely successful personally measured/);
const Cap=require('../rules/rift-anchor-capability'),Response=require('../rules/capability-response');
const score=Response.profile(s,'spatialBearing').score;
// Deterministic law calibration, not rolls or additional character attempts.
const ordinaryCheck=C.resolvedCheck(10,10,18),exceptionalCheck=C.resolvedCheck(20,20,18),
 failedCheck=C.resolvedCheck(2,0,18);
const low=Cap.grow(Cap.empty(),false,'bearing',ordinaryCheck,1000),
 high=Cap.grow(Cap.empty(),false,'bearing',ordinaryCheck,9000);
A.ok(high.next.bearing>low.next.bearing);
A.equal(high.next.resonance,0);A.equal(high.next.stability,0);
A.equal(high.formed,false);
A.deepEqual(Cap.grow(Cap.empty(),false,'integrated',failedCheck,9000).next,Cap.empty());
for(const aptitude of [1000,5000,9000]){
 const direct=Cap.grow(Cap.empty(),false,'integrated',exceptionalCheck,aptitude);
 A.equal(direct.formed,true);
 A.deepEqual(direct.next,{bearing:2000,resonance:2000,stability:2000});
 let current=Cap.empty(),joined=false,done=false;
 for(let i=0;i<180&&!done;i++){
  const x=Cap.grow(current,joined,'integrated',ordinaryCheck,aptitude);
  current=x.next;joined=x.integrated;done=x.formed;
 }
 A.ok(done,'ordinary successful work remains a path at every aptitude');
}
let anchor,attempts=0;
for(;attempts<10;attempts++){
 const minute=s.world.minutes,stock=s.player.stamina;
 anchor=Anchor.mark(s,{focus:attempts===0?'bearing':'integrated',minutes:15});
 A.equal(s.world.minutes,minute+15);A.equal(s.player.stamina,stock-3);
 A.equal(anchor.capabilityResponse.score,score);
 const work=s.table.riftAnchorWork;
 A.equal(Cap.replay(s,work).formed,anchor.formed);
 A.deepEqual(Cap.displayed(anchor.capabilityResponse.next),anchor.axes);
 if(attempts===0){
  const bad=structuredClone(s);
  bad.table.riftAnchorWork.candidateAxes.bearing++;
  const stopped=JSON.stringify(bad);
  A.throws(()=>Anchor.mark(bad,{focus:'integrated',minutes:15}),/Candidate Anchor work differs/);
  A.equal(JSON.stringify(bad),stopped);
 }
 if(anchor.formed)break;
 A.deepEqual(P.permanent(s),sense);
}
A.ok(anchor?.formed);A.equal(s.player.rift.step,2);

const Fold=require('../rules/rift-fold-step'),Anchors=Anchor,Realm=require('../world/simulation');
function observe(s,from,to,metres=4,pattern,segment='mastery_exterior_span'){
 C.event(s,'story','A real local geometric surveyor witnesses the original human Fold Step line-of-effect and the independent physical countertest.',{
  origin:Fold.WITNESS,location:s.world.location,segmentId:segment,...(pattern?{referencePattern:pattern}:{}),
  anchorId:Anchors.SITE,fromObservedPosition:from,
  toObservedPosition:to,measuredDistanceMetres:metres,
  safeRangeMetres:Math.min(12,metres+1),
  lineOfEffectClear:true,crossesSealedBoundary:false,
  crossesWorldLocation:false,
  lineOfEffectMeasurement:'The physically present exterior stone path remains visibly unobstructed between these two measured short-distance positions.',
  independentObstructionTest:'A separate wall-side sightline and existing physical ward test would interrupt the fold before sealed or blocked geometry.',
  energyAndPhysicalLimit:'Original Stamina, Arcane handling, spatial orientation and severe shear risk constrain this actual human displacement.',
  measuredPressureCountertest:'Independent survey shows actual changing ward pressure could overwhelm safe local folding without permitting portal travel.'});
 return s.log.length-1;
}
const origin='At the surveyed south exterior milestone beside the Riftglass wardline',
 destination='At the nearby unobstructed north exterior milestone on the same safe public path';
function chooseStrong(){for(let i=1;i<1024;i++){const seed=(Math.imul(i,2654435761)>>>0)||1,a={rngState:seed};if(C.die(a,20)===20){s.rngState=seed;return;}}A.fail('Controlled fixture seed not found');}
function pressure(phase){const w=Realm.peek(s);Object.assign(w.mythic.riftglass_vault,{phase,charge:phase==='quiet'?10:95,seal:phase==='quiet'?90:10});w.ecosystems.riftglass.pressure=phase==='quiet'?5:95;}
function attempt(from,to,pattern){chooseStrong();const index=observe(s,from,to,4,pattern),before=s.world.minutes,stock=s.player.stamina,rng=s.rngState;
 const result=Fold.fold(s,{witnessIndex:index});A.equal(result.success,true);A.equal(s.world.minutes,before+5);A.equal(s.player.stamina,Math.min(s.player.maxStamina,stock-2+5*(Math.floor(s.world.minutes/1440)-Math.floor(before/1440))));A.notEqual(s.rngState,rng);A.equal(Fold.verify(s),true);
 const receipt=s.table.riftFoldSteps.attempts.at(-1);A.equal(receipt.source.masteryProtocol,pattern?2:1);return receipt;}
pressure('quiet');attempt(origin,destination);attempt(destination,origin);
A.equal(Fold.status(s).scopedMastery[0].degree,3);
pressure('unstable');attempt(origin,destination);const formed=attempt(destination,origin);
A.equal(Fold.status(s).scopedMastery[0].degree,5);A.equal(formed.source.masteryControl,null);
const controlled=attempt(origin,destination);A.equal(controlled.source.masteryControl.controlDC,1);A.equal(controlled.source.dc,22);
const bad=structuredClone(s);const row=bad.table.riftFoldSteps.attempts.at(-1);row.source.masteryControl.sourceSeals=['foreign'];row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');A.equal(Fold.verify(bad),false);
A.equal(s.player.rift.step,3);
console.log('P6 actual isolated candidate player Fold I–V: original earned Anchor and four real controlled route movements; fifth uses only historical control, original stamina and actual time');

const split={method:'split',markers:['Measured interior standing reference stone'],legMetres:[1,3]},
 distributed={method:'distributed',markers:['Measured interior standing reference stone','Measured second interior reference stone'],legMetres:[1,1,2]};
function round(pattern){attempt(origin,destination,pattern);return attempt(destination,origin,pattern);}
function degree(){return Fold.status(s).scopedMastery[0].degree;}
attempt(destination,origin);
chooseStrong();let index=observe(s,origin,destination,4,{...split,legMetres:[1,4]}),snapshot=JSON.stringify(s);
A.throws(()=>Fold.fold(s,{witnessIndex:index}),/reference pattern/);A.equal(JSON.stringify(s),snapshot);
round(split);A.equal(degree(),6);
const Weave=require('../rules/rift-boundary-weaving'),phrase='Actual measured local physical boundary layer and independent bounded pressure countertest of the same public exterior span.';
C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'mastery_exterior_span',mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:30,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false});
chooseStrong();const woven=Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45});A.equal(woven.success,true);
pressure('unstable');const integrated=round(split);A.equal(degree(),7);A.equal(integrated.source.referenceResolution.ownWeaveSeal,s.player.rift.weaveProof.firstSuccessSeal);
let tampered=structuredClone(s),changed=tampered.table.riftFoldSteps.attempts.at(-1);changed.source.referenceResolution.ownWeaveSeal='foreign';changed.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(changed.source)).digest('hex');A.equal(Fold.verify(tampered),false);
// Long test uses actual original sleep in a GM-witnessed sheltered exterior
// field camp, not an assigned Stamina refill or an expired active weave.
const wait=woven.activeUntil-s.world.minutes;E.advance(s,wait);W.finalizeTime(s,woven.activeUntil-wait);
function recoverForTrials(min=12){
 for(let i=0;i<4&&s.player.stamina<min;i++){
  const now=s.world.minutes,id='mastery_test_shelter';
  s.table.sleepShelters||={};
  s.table.sleepShelters[id]={id,name:'Surveyed dry sheltered exterior field camp',location:s.world.location,
   knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,
   source:'Controlled GM-witnessed secure dry field shelter outside the sealed vault for this test, with no claim of guaranteed future weather.'};
  const result=U.sleep(s,{hours:8,shelterId:id});A.equal(s.world.minutes,now+480);
  A.equal(s.player.stamina,s.table.combatants.player.stamina);
  if(!result.restInterrupted)A.equal(result.stamina,s.player.stamina);
 }
 A.ok(s.player.stamina>=min,'Actual original completed sleep must support remaining paid movements');
}
recoverForTrials();pressure('quiet');
round(distributed);A.equal(degree(),8);
pressure('unstable');round(distributed);A.equal(degree(),9);
A.equal(Fold.status(s).scopedMastery[0].peakProof.length,4);A.equal(s.player.rift.step,4);A.equal(Fold.verify(s),true);A.equal(Weave.verify(s),true);
console.log('P6 player Fold alternate measured reference execution, own Weave IV integration, distributed innovation and peak replication PASS');

// Continue the SAME native candidate with genuinely earned I–IV, real
// protected construction V, then integrated VI. No version switch.
{
 const Design=require('../rules/creation-design'),F=require('../rules/functional-technique-composition'),z=structuredClone(s);
 const seed=()=>{for(let i=1;i<1024;i++){const n=Math.imul(i,2654435761)>>>0;if(C.die({rngState:n},20)===20){z.rngState=n;return;}}A.fail('fixture seed');};
 for(let i=0;i<4&&z.player.stamina<12;i++){const now=z.world.minutes,id='composition_test_shelter';z.table.sleepShelters||={};z.table.sleepShelters[id]={id,name:'Surveyed dry sheltered exterior field camp',location:z.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry field shelter outside the sealed vault for this test, with no claim of guaranteed future weather.'};U.sleep(z,{hours:8,shelterId:id});}A.ok(z.player.stamina>=12);
 const mk=(properties,fn,range,area,duration)=>{
  const d=Design.draft(z,{title:'Individually measured '+fn,purpose:'Develop an individually controlled local spatial method using established anatomy and measured conditions.',medium:'technique',system:'rift',function:fn,magnitude:0,range,area,duration,novelty:'novel',functionalProperties:properties}),rec=z.table.creationDesigns.records[d.id],root=F.root(z,rec.proposal);
  C.event(z,'story',phrase,{origin:Design.VARIANT_WITNESS,location:z.world.location,actorId:z.player.capabilityProfile.grouped.source.actorId,designId:d.id,designSourceHash:rec.sourceHash,learnedSeal:root.learnedSeal,mode:'composed',functionalProperties:properties,actualPracticeMinutes:5,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
  seed();
  A.equal(Design.developPersonal(z,{id:d.id,witnessIndex:z.log.length-1,minutes:5,approach:phrase}).developed,true);
  return {id:d.id,sourceSeal:Design.earnedPersonal(z,d.id).candidateVariation.sourceSeal};
 };
 const w=mk({effect:'rift_weave',limits:{mode:'reinforce',maxAreaSquareMetres:4,maxSupportMinutes:60}},'ward','close','3m','1hour'),
  f=mk({effect:'rift_fold',limits:{maxDistanceMetres:4,support:'weave-assisted'}},'move','close','single','instant');
 C.event(z,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'composed_span',mode:'reinforce',location:z.world.location,areaSquareMetres:4,supportMinutes:60,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false,personalFunctionalDesign:w});
 let ix=z.log.length-1;
 seed();const built=Design.usePersonal(z,{id:w.id,witnessIndex:ix,minutes:45});A.equal(built.success,true);A.equal(built.personalFunctionalComposition.sourceSeal,w.sourceSeal);
 ix=observe(z,z.table.riftFoldSteps.currentPosition,destination===z.table.riftFoldSteps.currentPosition?origin:destination,4,undefined,'composed_span');
 z.log[ix].details.personalFunctionalDesign=f;
 const wrong=structuredClone(z);wrong.log[ix].details.measuredDistanceMetres=5;wrong.log[ix].details.safeRangeMetres=6;const frozen=JSON.stringify(wrong);
 A.throws(()=>Design.usePersonal(wrong,{id:f.id,witnessIndex:ix}),/composition envelope/);A.equal(JSON.stringify(wrong),frozen);
 seed();const moved=Design.usePersonal(z,{id:f.id,witnessIndex:ix});A.equal(moved.success,true);A.equal(moved.localBoundarySupport,1);A.equal(moved.personalFunctionalComposition.sourceSeal,f.sourceSeal);
 A.equal(Fold.verify(JSON.parse(JSON.stringify(z))),true);A.equal(Weave.verify(z),true);
 const bad=structuredClone(z),row=bad.table.riftFoldSteps.attempts.at(-1);row.source.personalFunctionalComposition.properties.limits.maxDistanceMetres=12;row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');A.equal(Fold.verify(bad),false);
}
const Pocket=require('../rules/rift-pocket-architecture'),Adapt=require('../rules/rift-adaptation');
recoverForTrials(22);pressure('quiet');
C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'mastery_exterior_span',mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:360,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false});
chooseStrong();A.equal(Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45}).success,true);pressure('quiet');
// Controlled disposable pre-owned construction inputs, not progression rewards.
s.player.inventory.ironbloom=1;s.player.inventory.moss_crystal=1;
C.event(s,'story',phrase,{origin:Pocket.WITNESS,boundaryId:'riftglass_wardline',segmentId:'mastery_exterior_span',pocketId:'native_adaptation_pocket',location:s.world.location,capacityUnits:2,lifetimeHours:24,materials:{ironbloom:1,moss_crystal:1},originalSpatialVolume:phrase,originalStableAnchoring:phrase,independentCollapseCountertest:phrase,measuredEnergyAndMetabolicDemand:phrase,ownershipAndMaterialProvenance:phrase,accessAndRetrievalLimit:phrase,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true});
chooseStrong();A.equal(Pocket.build(s,{witnessIndex:s.log.length-1,minutes:180}).success,true);A.equal(s.player.rift.step,5);A.equal(Pocket.verify(s),true);A.equal(s.player.inventory.ironbloom||0,0);
// Actual owned item custody; no new item is granted by pocket creation.
const item=Object.keys(s.player.inventory).find(k=>s.player.inventory[k]>0&&Object.hasOwn(E.RESOURCES,k));A.ok(item);
A.equal(Pocket.transfer(s,{pocketId:'native_adaptation_pocket',direction:'store',item,units:1}).success,true);
A.equal(Pocket.intermediates(s).length,0);
A.equal(Pocket.transfer(s,{pocketId:'native_adaptation_pocket',direction:'retrieve',item,units:1}).success,true);
A.equal(Pocket.intermediates(s)[0].name,'Boundary-Space Integration');
const pocketLedger=s.table.realm.riftPockets,firstPocket=pocketLedger.attempts[0],moves=pocketLedger.transfers;
A.equal(Pocket.status(s).constructionScopes[0].completedReturns.length,1);A.equal(Pocket.status(s).constructionScopes[0].completedTransfers,2);A.equal(Pocket.status(s).constructionScopes[0].completedWorkloads[0].peakUnits,1);A.equal(Pocket.status(s).constructionScopes[0].completedWorkloads[0].fullLoads.length,0);A.equal(Pocket.status(s).scopedMastery[0].degree,2);
A.equal(firstPocket.source.pocketPressureProtocol,1);A.equal(moves[0].source.pocketSourceSeal,firstPocket.seal);
const phash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
for(const edit of [x=>{x.pocketSourceSeal='foreign';},x=>{x.minute=moves[0].source.minute;},x=>{x.minutes=6;},x=>{x.minute=s.world.minutes;}]){const bad=structuredClone(s),r=bad.table.realm.riftPockets.transfers.at(-1);edit(r.source);r.seal=phash(r.source);A.equal(Pocket.verify(bad),false);}
const badPressure=structuredClone(s),bp=badPressure.table.realm.riftPockets.attempts[0];bp.source.pressureSourceHash='foreign';bp.seal=phash(bp.source);A.equal(Pocket.verify(badPressure),false);
A.equal(Pocket.intermediates(s,moves[1].source.minute+4).length,0);
recoverForTrials(16);s.player.attributes.con=30;
function work(focus,phase,minutes=60,design){
 pressure(phase);if(phase==='surging'){const w=Realm.peek(s);w.mythic.riftglass_vault.seal=80;}
 chooseStrong();C.event(s,'story',phrase,{origin:Adapt.WITNESS,location:s.world.location,boundaryId:'riftglass_wardline',environment:'spatial-pressure',physiologicalExercise:{focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},measuredIndividualHumanResponse:phrase,observedEnergyRegulation:phrase,actualMetabolicSupply:phrase,independentUnaidedBaseline:phrase,independentShearCountertest:phrase,recoveryObservation:phrase,noSpeciesConversion:true,noPortalAccess:true,cannotNegateExtremePressure:true,...(design?{regulationDesign:design}:{})});
 const now=s.world.minutes,stock=s.player.stamina,out=Adapt.expose(s,{witnessIndex:s.log.length-1,minutes});
 A.equal(out.success,true);A.equal(s.world.minutes,now+minutes);A.equal(s.player.stamina,Math.min(s.player.maxStamina,stock-(3+Math.ceil(minutes/90))+5*(Math.floor(s.world.minutes/1440)-Math.floor(now/1440))));A.equal(Adapt.verify(s),true);return out;
}
work('body','quiet');work('body','quiet');A.equal(s.player.rift.step,5);
work('integrated','surging');A.equal(s.player.rift.step,6);
const adaptation=s.table.realm.riftAdaptation.attempts.at(-1);A.equal(adaptation.source.pressureProtocol,1);A.equal(Adapt.status(s).scopedMastery[0].degree,6);A.equal(adaptation.source.adaptationFormation.mechanism,'direct-integrated');A.equal(Adapt.status(s).functionalExposure.formations[0].seal,adaptation.seal);
const local=work('integrated','quiet');A.equal(local.check.dc,17);
const badAdapt=structuredClone(s),rowAdapt=badAdapt.table.realm.riftAdaptation.attempts[2];rowAdapt.source.adaptationFormation.sourceSeals=['foreign'];rowAdapt.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(rowAdapt.source)).digest('hex');A.equal(Adapt.verify(badAdapt),false);
A.equal(Anchor.earned(s).id,Anchor.SITE);A.equal(Fold.verify(s),true);A.equal(Weave.verify(s),true);A.equal(Pocket.verify(s),true);
console.log('P6 native isolated player Rift I–VI actual progression with functional adaptation, conserved costs and replay PASS');

A.equal(Fold.intermediates(s)[0].name,'Anchored Fold Stabilisation');
A.deepEqual(Adapt.intermediates(s)[0].sourceSeals,[adaptation.seal]);
A.equal(Adapt.scopedSupport(s,s.world.minutes,0,120),null);
recoverForTrials(24);
const Walk=require('../rules/rift-realm-walking'),Domain=require('../rules/rift-boundary-domain'),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Independent disposable fork of the same genuinely earned native I–VI
// history. Control external pressure and dice only, never a free crossing,
// reserve refill, new route after entry, or direct mastery write.
{
 const t=structuredClone(s),baseline=JSON.stringify(s),routeId='native_advanced_liminal_route';
 const pressureAt=phase=>{const w=Realm.peek(t);Object.assign(w.mythic.riftglass_vault,{phase,charge:phase==='quiet'?10:95,seal:phase==='unstable'?10:80});w.ecosystems.riftglass.pressure=phase==='quiet'?5:95;};
 function strong(){for(let k=1;k<1024;k++){const seed=(Math.imul(k,2654435761)>>>0)||1,a={rngState:seed};if(C.die(a,20)===20){t.rngState=seed;return;}}A.fail('controlled seed not found');}
 function rest(min){
  for(let k=0;k<4&&t.player.stamina<min;k++){
   const now=t.world.minutes,id='advanced_walk_test_shelter';
   t.table.sleepShelters||={};
   t.table.sleepShelters[id]={id,name:'Surveyed dry sheltered exterior camp',location:t.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry field shelter outside the sealed vault for this test.'};
   A.equal(t.world.planeId||'mortal','mortal');U.sleep(t,{hours:8,shelterId:id});A.equal(t.world.minutes,now+480);
  }
  A.ok(t.player.stamina>=min);
 }
 const view=()=>Walk.status(t).scopedMastery[0];
 rest(13);pressureAt('unstable');strong();
 C.event(t,'story',phrase,{origin:Adapt.WITNESS,location:t.world.location,boundaryId:'riftglass_wardline',environment:'spatial-pressure',physiologicalExercise:{focus:'integrated',sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},measuredIndividualHumanResponse:phrase,observedEnergyRegulation:phrase,actualMetabolicSupply:phrase,independentUnaidedBaseline:phrase,independentShearCountertest:phrase,recoveryObservation:phrase,noSpeciesConversion:true,noPortalAccess:true,cannotNegateExtremePressure:true});
 A.equal(Adapt.expose(t,{witnessIndex:t.log.length-1,minutes:60}).success,true);
 A.ok(Adapt.scopedSupport(t,t.world.minutes,6,10));rest(13);
 pressureAt('quiet');
 C.event(t,'story',phrase,{origin:Walk.ROUTE,routeId,location:t.world.location,boundaryId:'riftglass_wardline',planeId:'liminal',actualOpeningWitnessed:true,arrivalMeasured:true,returnPassageMeasured:true,protectedVaultEntry:false,noUniversalPortal:true});
 const witness=structuredClone(t.log.at(-1)),open=t.world.minutes;
 const route={origin:Walk.ROUTE,routeId,boundaryId:'riftglass_wardline',planeId:'liminal',entryLocation:'ruins',openMinute:open,closesMinute:open+10000,entryCoordinate:phrase,arrivalCoordinate:phrase,returnCoordinate:phrase,originalPhysicalOpening:phrase,independentArrivalSurvey:phrase,independentReturnSurvey:phrase,legalProtectionAuthority:phrase,energyAndShearProtections:phrase,foreignRealmPressureLimits:phrase,witness,witnessHash:hash(witness)};
 Realm.ensure(t).riftRouteSources||={};Realm.ensure(t).riftRouteSources[routeId]={origin:Walk.ROUTE,source:route,seal:hash(route)};
 strong();const start=t.world.minutes,stock=t.player.stamina;A.equal(Walk.prepare(t,{routeId,minutes:45}).prepared,true);
 A.equal(t.world.minutes,start+45);A.equal(t.player.stamina,Math.min(t.player.maxStamina,stock-4+5*(Math.floor(t.world.minutes/1440)-Math.floor(start/1440))));A.equal(view().degree,2);
 function cross(enterPhase,returnPhase,expected,design){
  rest(9);pressureAt(enterPhase);strong();const from=t.world.minutes,stamina=t.player.stamina,mana=t.player.mana,rows=t.table.realm.riftWalk.attempts.length;
  const request=design?{...design,returnByMinute:from+30}:undefined;
  const entered=Walk.enter(t,{routeId,...(request?{passageDesign:request}:{})});A.equal(entered.crossed,true);A.equal(t.world.minutes,from+10);A.equal(t.world.planeId,'liminal');
  A.equal(t.player.stamina,Math.min(t.player.maxStamina,stamina-5+5*(Math.floor(t.world.minutes/1440)-Math.floor(from/1440))));A.equal(t.table.realm.riftWalk.attempts.length,rows+1);
  const e=t.table.realm.riftWalk.attempts.at(-1);A.ok(e.source.walkAdaptationSupport);A.equal(e.source.check.degree,'exceptional');
  A.ok(view().degree<expected);pressureAt(returnPhase);strong();const backStart=t.world.minutes,backStock=t.player.stamina;
  const returned=Walk.returnToAnchor(t,{routeId});A.equal(returned.returned,true);A.equal(t.world.minutes,backStart+10);A.equal(t.world.planeId,'mortal');
  A.equal(t.player.stamina,Math.min(t.player.maxStamina,backStock-4+5*(Math.floor(t.world.minutes/1440)-Math.floor(backStart/1440))));A.equal(t.player.mana,mana);
  A.equal(t.table.realm.riftWalk.attempts.length,rows+2);A.equal(view().degree,expected);A.equal(Walk.verify(t),true);return e;
 }
 cross('quiet','quiet',3);cross('surging','surging',5);const integrated=cross('unstable','unstable',7);
 const design={method:'directional-pressure-plan',purpose:'innovation',designId:'native_directional_method',baseEntrySeal:integrated.seal,entryRisk:3,returnRisk:6,observation:'Measured separate pressures at the original exterior for departure and return.',countertest:'Complete a real asymmetric excursion and return within the measured opening.'};
 const innovation=cross('surging','unstable',8,design);
 const peak=cross('unstable','unstable',9,{...design,purpose:'countertest',baseEntrySeal:innovation.seal,entryRisk:6,countertest:'Complete the same personally designed excursion under greater departure pressure.'});
 A.equal(view().peaks[0].entrySeal,peak.seal);A.equal(view().integrations[0].entrySeal,integrated.seal);A.equal(view().completedExcursions.length,5);
 A.equal(require('../rules/player-structural-depth').read(t,'rift').scopedMastery.find(x=>x.scope.application==='selected-realm-traversal').degree,9);
 A.equal(t.player.rift.step,7);A.equal(Adapt.verify(t),true);
 const forged=structuredClone(t),r=forged.table.realm.riftWalk.attempts.find(x=>x.seal===peak.seal);r.source.walkPassageDesignResolution.returnByMinute++;r.seal=hash(r.source);A.equal(Walk.verify(forged),false);
 A.equal(JSON.stringify(s),baseline);
 console.log('P6 actual native selected passage mastery I–IX, paid crossings, real recovery, directional innovation and peak replay PASS');
}
const routeId='native_liminal_measured_route';
pressure('quiet');C.event(s,'story',phrase,{origin:Walk.ROUTE,routeId,location:s.world.location,boundaryId:'riftglass_wardline',planeId:'liminal',actualOpeningWitnessed:true,arrivalMeasured:true,returnPassageMeasured:true,protectedVaultEntry:false,noUniversalPortal:true});
const w=structuredClone(s.log.at(-1)),start=s.world.minutes;
const route={origin:Walk.ROUTE,routeId,boundaryId:'riftglass_wardline',planeId:'liminal',entryLocation:'ruins',openMinute:start,closesMinute:start+480,entryCoordinate:phrase,arrivalCoordinate:phrase,returnCoordinate:phrase,originalPhysicalOpening:phrase,independentArrivalSurvey:phrase,independentReturnSurvey:phrase,legalProtectionAuthority:phrase,energyAndShearProtections:phrase,foreignRealmPressureLimits:phrase,witness:w,witnessHash:hash(w)};
Realm.ensure(s).riftRouteSources||={};Realm.ensure(s).riftRouteSources[routeId]={origin:Walk.ROUTE,source:route,seal:hash(route)};
chooseStrong();A.equal(Walk.prepare(s,{routeId,minutes:45}).prepared,true);
{const before=JSON.stringify(s);A.throws(()=>Walk.enter(s,{routeId,passageDesign:{method:'directional-pressure-plan'}}),/personally measured passage plan/);A.equal(JSON.stringify(s),before);}
chooseStrong();A.equal(Walk.enter(s,{routeId}).crossed,true);
let snapshotInside=JSON.stringify(s);A.throws(()=>Adapt.expose(s,{witnessIndex:s.log.length-1,minutes:60}),/physically present/);A.equal(JSON.stringify(s),snapshotInside);
// Actual foreign arrival, plus a deliberately aliased exterior location in a disposable negative fixture.
// An identically named location cannot establish presence on the original plane.
A.equal(Fold.status(s).ready,false);A.ok(Pocket.status(s).pockets.every(x=>!x.accessible));
const alias=structuredClone(s);alias.world.location='ruins';A.notEqual(alias.world.planeId,'mortal');
const aliasBefore=JSON.stringify(alias);A.equal(Fold.status(alias).ready,false);A.ok(Pocket.status(alias).pockets.length>0);A.ok(Pocket.status(alias).pockets.every(x=>!x.accessible));
A.throws(()=>Fold.fold(alias,{witnessIndex:alias.log.length-1}),/stable scene|physical/);
A.throws(()=>Pocket.build(alias,{witnessIndex:alias.log.length-1,minutes:180}),/physically present/);
A.throws(()=>Pocket.transfer(alias,{pocketId:Pocket.status(alias).pockets[0].id,direction:'retrieve',item:'moss_crystal',units:1}),/physically present/);
A.equal(JSON.stringify(alias),aliasBefore);A.equal(JSON.stringify(s),snapshotInside);
chooseStrong();A.equal(Walk.returnToAnchor(s,{routeId}).returned,true);A.equal(s.player.rift.step,7);
const walkView=Walk.status(s).routeScope;A.equal(walkView.completedExcursions.length,1);A.equal(Walk.status(s).scopedMastery[0].degree,3);A.equal(Walk.status(s).scopedMastery[0].completedExcursions[0].returnSeal,walkView.completedExcursions[0].returnSeal);A.equal(walkView.entryWindowAvailable,true);A.equal(walkView.returnWindowAvailable,false);
const walkRows=s.table.realm.riftWalk.attempts;A.equal(walkRows.length,3);A.ok(walkRows.every(x=>x.source.walkProtocol===1));
const walkEntry=walkRows[1].source;A.equal(walkEntry.walkAdaptationSupportProtocol,1);A.deepEqual(walkEntry.walkAdaptationSupport,require('../rules/rift-adaptation-capability').support(s.table.realm.riftAdaptation.attempts,walkEntry.minute,walkEntry.riskAdjustment,10));
A.equal(walkEntry.dc,19+walkEntry.riskAdjustment-(walkEntry.walkAdaptationSupport?.controlDC??0));A.equal(walkRows[2].source.walkAdaptationSupport,undefined);
{const bad=structuredClone(s),r=bad.table.realm.riftWalk.attempts[1];r.source.walkAdaptationSupport={...r.source.walkAdaptationSupport,sourceSeal:'foreign'};r.seal=hash(r.source);A.equal(Walk.verify(bad),false);}
for(const patch of [a=>{a.minutes=5;},a=>{a.riskSourceHash='foreign';},a=>{a.routeSourceSeal='foreign';},a=>{a.pressureSnapshot.day++;}]){
 const bad=structuredClone(s),r=bad.table.realm.riftWalk.attempts.at(-1);patch(r.source);r.seal=hash(r.source);A.equal(Walk.verify(bad),false);
}
const tooLate=structuredClone(s);tooLate.world.minutes=route.closesMinute-10;const lateBefore=JSON.stringify(tooLate);A.equal(Walk.status(tooLate).routeScope.entryWindowAvailable,false);A.throws(()=>Walk.enter(tooLate,{routeId}),/closed/);A.equal(JSON.stringify(tooLate),lateBefore);
recoverForTrials(22);work('integrated','surging',120);A.equal(s.player.rift.step,7);
const support=Adapt.scopedSupport(s,s.world.minutes,3,120);A.ok(support);
A.equal(Adapt.scopedSupport(s,s.world.minutes,6,120),null);
recoverForTrials(20);pressure('surging');Realm.peek(s).mythic.riftglass_vault.seal=80;
// Existing original reserve and pre-owned construction materials. No extra Mana grant.
A.ok(s.player.mana>=18);s.player.inventory.moss_crystal=2;s.player.inventory.ironbloom=1;
C.event(s,'story',phrase,{origin:Domain.WITNESS,location:s.world.location,boundaryId:'riftglass_wardline',domainId:'native_measured_domain',segmentId:'mastery_exterior_span',mode:'reinforce',areaSquareMetres:4,durationMinutes:120,independentlyMeasuredFramework:phrase,verifiedSourceEnergyPath:phrase,realMetabolicSupport:phrase,countermeasureAndDisruption:phrase,independentRealmPressureLimit:phrase,localAccessRights:phrase,noRealmLawOverride:true,noProtectedBoundaryCrossing:true,noRemoteTravel:true,noUnboundedEffect:true});
chooseStrong();const mana=s.player.mana,stock=s.player.stamina,minute=s.world.minutes;
const result=Domain.form(s,{witnessIndex:s.log.length-1});A.equal(result.success,true);A.equal(result.check.dc,26);A.equal(s.player.mana,mana-18);A.equal(s.player.stamina,Math.min(s.player.maxStamina,stock-13+5*(Math.floor(s.world.minutes/1440)-Math.floor(minute/1440))));A.equal(s.player.rift.step,8);
const domainRow=s.table.realm.riftDomains.attempts.at(-1);A.equal(require('../rules/player-structural-depth').read(s,'rift').scopedMastery.find(x=>x.scope.application==='physiological-spatial-adaptation').degree,7);A.deepEqual(domainRow.source.adaptationSupport,support);A.equal(domainRow.source.domainControl,null);
 A.equal(Domain.scopedSupport(s,'mastery_exterior_span',s.world.minutes,5,3).sourceSeal,domainRow.seal);
 A.equal(Domain.scopedSupport(s,'mastery_exterior_span',s.world.minutes,5,6).mitigation,0);
 A.equal(Domain.scopedSupport(s,'mastery_exterior_span',domainRow.source.activeUntil-2,5,0).mitigation,0);
 pressure('quiet');const priorPos=s.table.riftFoldSteps.currentPosition;const otherPos=priorPos===origin?destination:origin;
 const supportedFold=attempt(priorPos,otherPos);A.equal(supportedFold.source.domainMitigation,2);A.equal(supportedFold.source.domainReceiptSeal,domainRow.seal);
 pressure('unstable');const unsupportedFold=attempt(otherPos,priorPos);A.equal(unsupportedFold.source.domainMitigation,0);
 const alteredFold=structuredClone(s),af=alteredFold.table.riftFoldSteps.attempts.at(-1);af.source.domainMitigation=2;af.source.domainReceiptSeal=domainRow.seal;af.seal=hash(af.source);A.equal(Fold.verify(alteredFold),false);
const forgedDomain=structuredClone(s),d=forgedDomain.table.realm.riftDomains.attempts.at(-1);d.source.adaptationSupport.sourceSeal='foreign';d.seal=hash(d.source);A.equal(Domain.verify(forgedDomain),false);
A.equal(Domain.verify(s),true);A.equal(Walk.verify(s),true);A.equal(Adapt.verify(s),true);
A.equal(Fold.verify(s),true);A.equal(Pocket.verify(s),true);
A.deepEqual([Fold.intermediates(s)[0].name,Pocket.intermediates(s)[0].name,Adapt.intermediates(s)[0].name],['Anchored Fold Stabilisation','Boundary-Space Integration','Realm-Pressure Harmonisation']);
const ranked=require('../rules/rank-depth').status(s).systems.rift,over=require('../rules/power-overview').read(s).rift;A.equal(ranked.additionalMiddleStages.filter(x=>x.attained).length,3);A.deepEqual(ranked.additionalMiddleStages.map(x=>x.evidence),over.intermediateStages);A.ok(ranked.scopedMastery.some(x=>x.degree===9));A.equal(ranked.withinStageMasteryDegree,null);
console.log('P6 native isolated player Rift I–VIII plus three intermediates and matched original Domain pressure support PASS');

recoverForTrials(12);pressure('quiet');
const beforeWeave=s.world.minutes;
C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'mastery_exterior_span',mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:60,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false});
chooseStrong();const rebuilt=Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45});A.equal(rebuilt.success,true);A.equal(s.player.rift.step,8);A.equal(s.world.minutes,beforeWeave+45);
const patch=s.table.realm.boundaryWeaves.attempts.at(-1);A.equal(patch.source.stepBefore,4);A.equal(patch.source.stepAfter,4);A.ok(patch.source.weaveControl);A.equal(rebuilt.check.dc,18);
A.equal(Weave.scopedSupport(s,'mastery_exterior_span',s.world.minutes,5,0).sourceSeal,patch.seal);
A.equal(Weave.scopedSupport(s,'mastery_exterior_span',s.world.minutes,5,6).mitigation,0);
A.equal(Weave.scopedSupport(s,'mastery_exterior_span',s.world.minutes+58,5,0).mitigation,0);
A.equal(Weave.scopedSupport(s,'other_segment',s.world.minutes,5,0).mitigation,0);
A.equal(Weave.verify(s),true);A.equal(Pocket.verify(s),true);A.equal(Domain.verify(s),true);A.equal(Fold.verify(s),true);
const badWeave=structuredClone(s),badPatch=badWeave.table.realm.boundaryWeaves.attempts.at(-1);badPatch.source.weaveControl.sourceSeal='foreign';badPatch.seal=hash(badPatch.source);A.equal(Weave.verify(badWeave),false);
console.log('P6 native higher Rift can reconstruct original IV without demotion; actual pressure, full interval and source-bound construction PASS');

recoverForTrials(22);pressure('quiet');
C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'second_native_span',mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:360,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false});
chooseStrong();A.equal(Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45}).success,true);pressure('quiet');
s.player.inventory.ironbloom=1;s.player.inventory.moss_crystal=1;
C.event(s,'story',phrase,{origin:Pocket.WITNESS,boundaryId:'riftglass_wardline',segmentId:'second_native_span',pocketId:'second_native_pocket',location:s.world.location,capacityUnits:2,lifetimeHours:24,materials:{ironbloom:1,moss_crystal:1},originalSpatialVolume:phrase,originalStableAnchoring:phrase,independentCollapseCountertest:phrase,measuredEnergyAndMetabolicDemand:phrase,ownershipAndMaterialProvenance:phrase,accessAndRetrievalLimit:phrase,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true});
chooseStrong();A.equal(Pocket.build(s,{witnessIndex:s.log.length-1,minutes:180}).success,true);
const secondPocket=s.table.realm.riftPockets.attempts.at(-1);A.equal(secondPocket.source.stepBefore,5);A.equal(secondPocket.source.stepAfter,5);A.equal(s.player.rift.step,8);
recoverForTrials(8);pressure('quiet');chooseStrong();A.equal(Anchor.orient(s).success,true);
const token=s.table.riftOrientation;A.equal(token.protocol,1);A.equal(Anchor.orientationBonus(s,token.boundarySampleHash),2);
const forgedToken=structuredClone(s);forgedToken.table.riftOrientation.evidence.rollHash='foreign';A.equal(Anchor.orientationBonus(forgedToken,token.boundarySampleHash),0);
const aliasAnchor=structuredClone(s);aliasAnchor.world.planeId='liminal';const oldAlias=JSON.stringify(aliasAnchor);A.throws(()=>Anchor.orient(aliasAnchor),/mortal-plane/);A.equal(JSON.stringify(aliasAnchor),oldAlias);
chooseStrong();const oriented=Sens.senseRift(s);A.equal(oriented.orientationBonus,2);A.equal(s.table.riftOrientation.used,true);A.equal(Sens.verifyRiftReading(s,s.table.perceptionPractice.riftAttempts.at(-1)),true);
A.equal(Anchor.orientationBonus(s,token.boundarySampleHash),0);A.equal(s.player.rift.step,8);
const badPrefix=structuredClone(s);delete badPrefix.table.powerPhysiology.rift.candidateRites;const badPrefixBefore=JSON.stringify(badPrefix);A.throws(()=>Sens.senseRift(badPrefix),/Original earned Rift Sense rite/);A.equal(JSON.stringify(badPrefix),badPrefixBefore);
// Use an isolated fork of the actual earned I–VIII state; original paid
// readings, original orientation, no direct mastery or player reserve write.
{
 const t=structuredClone(s),baseline=JSON.stringify(s),senses=()=>Sens.riftMastery(t)[0],L=require('../rules/rift-shared-original-exterior-sense');
 const pressureAt=phase=>{const w=Realm.peek(t);Object.assign(w.mythic.riftglass_vault,{phase,charge:phase==='quiet'?10:95,seal:phase==='unstable'?10:80});w.ecosystems.riftglass.pressure=phase==='quiet'?5:95;};
 function strong(){for(let k=1;k<1024;k++){const seed=(Math.imul(k,2654435761)>>>0)||1,a={rngState:seed};if(C.die(a,20)===20){t.rngState=seed;return;}}A.fail('controlled seed not found');}
 function rest(min){for(let k=0;k<4&&t.player.stamina<min;k++){const now=t.world.minutes,id='reading_test_shelter';t.table.sleepShelters||={};t.table.sleepShelters[id]={id,name:'Surveyed dry sheltered exterior camp',location:t.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry exterior field shelter.'};U.sleep(t,{hours:8,shelterId:id});A.equal(t.world.minutes,now+480);}A.ok(t.player.stamina>=min);}
 function read(phase,orient=false,comparison){
  rest(3);pressureAt(phase);if(phase==='fading'||phase==='surging'&&comparison)Realm.peek(t).mythic.riftglass_vault.seal=10;
  if(orient){strong();A.equal(Anchor.orient(t).success,true);}
  strong();const start=t.world.minutes,stock=t.player.stamina,out=Sens.senseRift(t,comparison?{comparison}:{});
  A.equal(out.success,true);A.equal(out.orientationBonus,orient?2:0);A.equal(t.world.minutes,start+L.READ_MINUTES);
  A.equal(t.player.stamina,Math.min(t.player.maxStamina,stock-L.STAMINA_COST+5*(Math.floor(t.world.minutes/1440)-Math.floor(start/1440))));
  A.equal(Sens.verifyRiftReading(t,t.table.perceptionPractice.riftAttempts.at(-1)),true);
 }
 // Existing historical readings can establish early degrees; test
 // the new paid sequence from a disposable clean observation history
 // while preserving the original earned Anchor's checkpointed reading.
 t.table.perceptionPractice.riftAttempts=[];
 read('quiet');A.equal(senses().degree,2);
 read('quiet');A.equal(senses().degree,3);
 read('surging');A.equal(senses().degree,5);
 read('unstable');A.equal(senses().degree,6);
 read('unstable',true);A.equal(senses().degree,7);
 A.equal(senses().integrations.length,1);A.equal(t.player.rift.step,8);
 A.equal(require('../rules/player-structural-depth').read(t,'rift').scopedMastery.find(x=>x.scope.application==='exterior-boundary-reading').degree,7);
 const bad=structuredClone(t);bad.table.perceptionPractice.riftAttempts.at(-1).evidence.orientation.evidence.rollHash='foreign';
 A.equal(Sens.riftMastery(bad)[0].degree,6);
 const base=senses().integrations[0].sourceSeal,design={purpose:'innovation',designId:'native_comparison',referenceSeal:base};
 read('fading',true,design);A.equal(senses().degree,8);
 const peak={...design,purpose:'countertest',referenceSeal:senses().innovations[0].sourceSeal};
 read('surging',false,peak);A.equal(senses().degree,9);
 A.equal(t.table.perceptionPractice.riftAttempts.at(-1).comparisonObservation,L.comparisonObservation(peak,{success:true}));
 const forged=structuredClone(t);forged.table.perceptionPractice.riftAttempts.at(-1).evidence.comparison.referenceSeal='foreign';A.equal(Sens.riftMastery(forged)[0].degree,8);
 // Separate genuine Anchor workload. Formation is retained; a later
 // successful bearing under the adapted pressure must be consumed.
 const a=structuredClone(t),orientations=()=>Anchor.orientationMastery(a)[0];
 a.table.riftOrientationHistory=[];
 for(const phase of ['quiet','surging','unstable']){
  const w=Realm.peek(a);Object.assign(w.mythic.riftglass_vault,{phase,charge:10,seal:80});w.ecosystems.riftglass.pressure=5;
  if(a.player.stamina<3){const now=a.world.minutes,id='anchor_bearing_shelter';a.table.sleepShelters||={};a.table.sleepShelters[id]={id,name:'Surveyed sheltered exterior camp',location:a.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry exterior field shelter.'};U.sleep(a,{hours:8,shelterId:id});}
  for(let k=1;k<1024;k++){const seed=(Math.imul(k,2654435761)>>>0)||1,z={rngState:seed};if(C.die(z,20)===20){a.rngState=seed;break;}}
  A.equal(Anchor.orient(a).success,true);
 }
 A.equal(orientations().degree,6);
 for(let k=1;k<1024;k++){const seed=(Math.imul(k,2654435761)>>>0)||1,z={rngState:seed};if(C.die(z,20)===20){a.rngState=seed;break;}}
 A.equal(Sens.senseRift(a).orientationBonus,2);A.equal(orientations().degree,7);
 function bearing(phase,design,expected){
  if(a.player.stamina<3){const now=a.world.minutes,id='anchor_bearing_shelter';a.table.sleepShelters||={};a.table.sleepShelters[id]={id,name:'Surveyed sheltered exterior camp',location:a.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry exterior field shelter.'};U.sleep(a,{hours:8,shelterId:id});}
  const w=Realm.peek(a);Object.assign(w.mythic.riftglass_vault,{phase,charge:10,seal:10});w.ecosystems.riftglass.pressure=5;
  const choose=()=>{for(let k=1;k<1024;k++){const seed=(Math.imul(k,2654435761)>>>0)||1,z={rngState:seed};if(C.die(z,20)===20){a.rngState=seed;return;}}A.fail('seed');};
  choose();const before=JSON.stringify(a);A.throws(()=>Anchor.orient(a,{bearingDesign:{...design,referenceSeal:'foreign'}}),/personally demonstrated/);A.equal(JSON.stringify(a),before);
  A.equal(Anchor.orient(a,{bearingDesign:design}).success,true);A.equal(orientations().degree,expected-1);
  choose();A.equal(Sens.senseRift(a).orientationBonus,2);A.equal(orientations().degree,expected);
 }
 const bearingDesign={purpose:'innovation',designId:'native_bearing',referenceSeal:orientations().integrations[0].orientationSeal};
 bearing('fading',bearingDesign,8);
 bearing('surging',{...bearingDesign,purpose:'countertest',referenceSeal:orientations().innovations[0].orientationSeal},9);
 const corrupt=structuredClone(a),last=corrupt.table.riftOrientationHistory.at(-1);last.source.bearingDesign.referenceSeal='foreign';last.seal=hash(last.source);A.equal(Anchor.orientationMastery(corrupt)[0].degree,8);
 A.equal(JSON.stringify(s),baseline);
 console.log('P6 actual native Rift Sense I–VII paid pressure readings and single-use Anchor integration PASS');
}
const scopeView=require('../rules/player-structural-depth').read(s,'rift');A.equal(scopeView.functionalScopes.pockets.length,2);A.equal(scopeView.functionalScopes.realmWalking.completedExcursions.length,1);
A.equal(Pocket.verify(s),true);A.equal(Fold.verify(s),true);A.equal(Domain.verify(s),true);
const constructionView=Weave.status(s).constructionScopes.find(x=>x.segmentId==='second_native_span');A.ok(constructionView.mastery.degree>=2);A.equal(constructionView.mastery.noAdditionalNumericalBenefit,true);A.equal(Domain.status(s).constructionScopes.every(x=>x.mastery.degree>=1),true);
console.log('P6 actual native VIII Fold Domain pressure support and original V repeat construction without demotion PASS');

 {
 // Full native construction I–IX on an independent real segment. Actual
 // original rest, expiry, boundary condition and single construction checks.
 const nativeSegment='native_partition_span';
 function waitLayer(row){
  const now=s.world.minutes,until=row.source.activeUntil;
  if(until>now){E.advance(s,until-now);W.finalizeTime(s,now);}
 }
 function buildLayer(duration,phase,design){
  recoverForTrials(8);pressure(phase);if(phase==='surging')Realm.peek(s).mythic.riftglass_vault.seal=80;
  C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:nativeSegment,mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:duration,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false,...(design?{constructionDesign:design}:{})});
  chooseStrong();const start=s.world.minutes,out=Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45});
  A.equal(out.success,true);A.equal(s.world.minutes,start+45);return s.table.realm.boundaryWeaves.attempts.at(-1);
 }
 const nativeProfile=()=>Weave.status(s).constructionScopes.find(x=>x.segmentId===nativeSegment).mastery;
 let local=buildLayer(30,'quiet');A.equal(nativeProfile().degree,2);waitLayer(local);
 local=buildLayer(60,'quiet');A.equal(nativeProfile().degree,5);waitLayer(local);
 const adaptiveLayer=buildLayer(60,'surging');A.equal(adaptiveLayer.source.riskAdjustment,3);A.equal(nativeProfile().degree,6);
 pressure('surging');Realm.peek(s).mythic.riftglass_vault.seal=80;
 const pos=s.table.riftFoldSteps.currentPosition,dest=pos===origin?destination:origin;
 chooseStrong();A.equal(Fold.fold(s,{witnessIndex:observe(s,pos,dest,4,undefined,nativeSegment)}).success,true);
 const consumer=s.table.riftFoldSteps.attempts.at(-1);A.equal(consumer.source.weaveReceiptSeal,adaptiveLayer.seal);A.equal(nativeProfile().degree,7);waitLayer(adaptiveLayer);
 const personal={purpose:'innovation',method:'partitioned-flow',designId:'native_partition',baseSeal:adaptiveLayer.seal,cells:[{id:'left_cell',area:2},{id:'right_cell',area:2}],independentDesign:'Personally developed measured local spatial cells sharing one bounded flow.',countertest:'Actual bounded countertest of individual cell separation and flow.'};
 const innovation=buildLayer(30,'surging',personal);A.equal(nativeProfile().degree,8);waitLayer(innovation);
 const final=buildLayer(60,'surging',{...personal,purpose:'countertest',baseSeal:innovation.seal,countertest:'Independent longer sustained countertest of the same measured spatial cells.'});
 A.equal(final.source.check.degree,'exceptional');A.equal(nativeProfile().degree,9);
 A.equal(Weave.verify(s),true);A.equal(Fold.verify(s),true);A.equal(s.player.rift.step,8);
 const rankView=require('../rules/rank-depth').status(s).systems.rift,overviewView=require('../rules/power-overview').read(s).rift;
 A.deepEqual(rankView.scopedMastery,overviewView.scopedMastery);
 const m=rankView.scopedMastery.find(x=>x.scope.application==='boundary-weave-construction'&&x.scope.segmentId===nativeSegment);
 A.equal(m.degree,9);A.deepEqual(m.peaks[0].sourceSeals,[adaptiveLayer.seal,consumer.seal,innovation.seal,final.seal]);
 A.equal(rankView.withinStageMasteryDegree,null);A.ok(rankView.functionalScopes.boundaryDomains.length);
 const forged=structuredClone(s),altered=forged.table.realm.boundaryWeaves.attempts.at(-1);altered.source.constructionDesignResolution.baseSeal='foreign';altered.seal=hash(altered.source);
 A.equal(Weave.verify(forged),false);A.throws(()=>require('../rules/player-structural-depth').read(forged,'rift'));
 console.log('P6 native actual original Weave construction I–IX and unified source scoped mastery PASS');

}

{
// The same actual source-born player has already earned Rift I–VIII,
// returned from the measured journey, and completed native Weave I–IX.
// Materials below are explicitly controlled *test* holdings; construction
// consumes them through the original inventory owner on every attempt.
// No production acquisition or recovery is manufactured by this test.
const segment='native_domain_partition_span',budget={moss_crystal:10,ironbloom:5};
for(const [k,n] of Object.entries(budget))s.player.inventory[k]=n;
function prepareReserve(){
 for(let i=0;i<8&&(s.player.mana<18||s.player.stamina<15);i++){
  const now=s.world.minutes,id='domain_mastery_test_shelter';
  s.table.sleepShelters||={};
  s.table.sleepShelters[id]={id,name:'Surveyed dry exterior field shelter',location:s.world.location,knownToPlayer:true,safe:true,worldMinute:now,validUntilMinute:now+1440,source:'Controlled GM-witnessed secure dry exterior camp, subject to actual weather and interruption.'};
  const beforeMana=s.player.mana,result=U.sleep(s,{hours:8,shelterId:id});
  A.equal(s.world.minutes,now+480);
  if(!result.restInterrupted)A.equal(s.player.mana,Math.min(s.player.maxMana,beforeMana+12));
 }
 A.ok(s.player.mana>=18&&s.player.stamina>=15,'Original reserve and actual recovery must pay Domain cost');
}
let count=0;
function construct(duration,phase,design){
 prepareReserve();pressure(phase);if(phase==='surging')Realm.peek(s).mythic.riftglass_vault.seal=80;
 C.event(s,'story',phrase,{origin:Domain.WITNESS,location:s.world.location,boundaryId:'riftglass_wardline',domainId:'native_partition_domain_'+(++count),segmentId:segment,mode:'reinforce',areaSquareMetres:4,durationMinutes:duration,independentlyMeasuredFramework:phrase,verifiedSourceEnergyPath:phrase,realMetabolicSupport:phrase,countermeasureAndDisruption:phrase,independentRealmPressureLimit:phrase,localAccessRights:phrase,noRealmLawOverride:true,noProtectedBoundaryCrossing:true,noRemoteTravel:true,noUnboundedEffect:true,...(design?{constructionDesign:design}:{})});
 chooseStrong();const before=s.world.minutes,mana=s.player.mana,stamina=s.player.stamina,goods=Object.fromEntries(Object.keys(budget).map(k=>[k,s.player.inventory[k]||0]));
 const result=Domain.form(s,{witnessIndex:s.log.length-1});A.equal(result.success,true);A.equal(s.world.minutes,before+120);
 A.equal(s.player.mana,mana-18);A.equal(s.player.stamina,Math.min(s.player.maxStamina,stamina-13+5*(Math.floor(s.world.minutes/1440)-Math.floor(before/1440))));
 A.equal(s.player.inventory.moss_crystal||0,goods.moss_crystal-2);A.equal(s.player.inventory.ironbloom||0,goods.ironbloom-1);
 return s.table.realm.riftDomains.attempts.at(-1);
}
function expire(r){const start=s.world.minutes,end=r.source.activeUntil;if(end>start){E.advance(s,end-start);W.finalizeTime(s,start);}}
const scope=()=>Domain.status(s).constructionScopes.find(x=>x.segmentId===segment).mastery;
let first=construct(60,'quiet');A.equal(scope().degree,2);expire(first);
const varied=construct(120,'quiet');A.equal(scope().degree,5);expire(varied);
const adaptive=construct(120,'surging');A.equal(adaptive.source.riskAdjustment,3);A.equal(scope().degree,6);
pressure('surging');Realm.peek(s).mythic.riftglass_vault.seal=80;
const from=s.table.riftFoldSteps.currentPosition,to=from===origin?destination:origin;
chooseStrong();A.equal(Fold.fold(s,{witnessIndex:observe(s,from,to,4,undefined,segment)}).success,true);
const supported=s.table.riftFoldSteps.attempts.at(-1);A.equal(supported.source.domainReceiptSeal,adaptive.seal);A.equal(supported.source.domainMitigation,2);A.equal(scope().degree,7);expire(adaptive);
const design={purpose:'innovation',method:'partitioned-flow',designId:'native_domain_design',baseSeal:adaptive.seal,cells:[{id:'left_cell',area:2},{id:'right_cell',area:2}],independentDesign:'Personally devised bounded Domain with individually measured local flow cells.',countertest:'Actual observed local countertest of separate Domain cell failure and shared flow.'};
const innovation=construct(60,'surging',design);A.equal(scope().degree,8);expire(innovation);
const peak=construct(120,'surging',{...design,purpose:'countertest',baseSeal:innovation.seal,countertest:'Actual independent longer duration countertest of the personally devised Domain geometry.'});
A.equal(peak.source.check.degree,'exceptional');A.equal(scope().degree,9);A.deepEqual(scope().peaks[0].sourceSeals,[adaptive.seal,supported.seal,innovation.seal,peak.seal]);
A.equal(s.player.inventory.moss_crystal||0,0);A.equal(s.player.inventory.ironbloom||0,0);A.equal(s.player.rift.step,8);
A.equal(Domain.verify(s),true);A.equal(Fold.verify(s),true);A.equal(Weave.verify(s),true);
const unified=require('../rules/player-structural-depth').read(s,'rift'),record=unified.scopedMastery.find(x=>x.scope.application==='boundary-domain-construction'&&x.scope.segmentId===segment);
A.equal(record.degree,9);A.deepEqual(record.peaks,scope().peaks);
const forged=structuredClone(s),altered=forged.table.realm.riftDomains.attempts.at(-1);altered.source.constructionDesignResolution.cells[0].area++;altered.seal=hash(altered.source);
A.equal(Domain.verify(forged),false);
console.log('P6 native actual Domain I–IX with original repeated Mana, material and stamina costs, adapted support and peak countertest PASS');
}

{
// Native actual Pocket I–IX. Controlled pre-owned test inputs only;
// every original construction and transfer consumes its original cost.
const segment='native_pocket_mastery',view=()=>Pocket.status(s).scopedMastery.find(x=>x.scope.segmentId===segment);
s.player.inventory.moss_crystal=9;s.player.inventory.ironbloom=9;
let count=0,lastWeaveEnd=0;
function construct(capacity,phase,allocation,design){
 const old=s.world.minutes;
 if(old<lastWeaveEnd){E.advance(s,lastWeaveEnd-old);W.finalizeTime(s,old);}
 recoverForTrials(18);pressure(phase);if(phase==='surging')Realm.peek(s).mythic.riftglass_vault.seal=80;
 C.event(s,'story',phrase,{origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:segment,mode:'reinforce',location:s.world.location,areaSquareMetres:4,supportMinutes:360,originalSpatialFabric:phrase,observedLocalChange:phrase,independentPressureCountertest:phrase,actualEnergyLimit:phrase,crossesBoundary:false,opensPortal:false,globalSealChanged:false});
 chooseStrong();const woven=Weave.weave(s,{witnessIndex:s.log.length-1,minutes:45});A.equal(woven.success,true);lastWeaveEnd=woven.activeUntil;
 pressure(phase);if(phase==='surging')Realm.peek(s).mythic.riftglass_vault.seal=80;
 const pocketId='native_mastery_pocket_'+(++count),details={origin:Pocket.WITNESS,boundaryId:'riftglass_wardline',segmentId:segment,pocketId,location:s.world.location,capacityUnits:capacity,lifetimeHours:24,materials:{ironbloom:1,moss_crystal:1},originalSpatialVolume:phrase,originalStableAnchoring:phrase,independentCollapseCountertest:phrase,measuredEnergyAndMetabolicDemand:phrase,ownershipAndMaterialProvenance:phrase,accessAndRetrievalLimit:phrase,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true,...(design?{storageDesign:design}:{})};
 if(design){
  chooseStrong();C.event(s,'story',phrase,{...details,storageDesign:{...design,baseSeal:'foreign'}});const before=JSON.stringify(s);
  A.throws(()=>Pocket.build(s,{witnessIndex:s.log.length-1,minutes:180}),/personal storage design/);A.equal(JSON.stringify(s),before);
 }
 C.event(s,'story',phrase,details);chooseStrong();const now=s.world.minutes,sta=s.player.stamina,moss=s.player.inventory.moss_crystal,iron=s.player.inventory.ironbloom;
 A.equal(Pocket.build(s,{witnessIndex:s.log.length-1,minutes:180}).success,true);A.equal(s.world.minutes,now+180);A.equal(s.player.stamina,Math.min(s.player.maxStamina,sta-6+5*(Math.floor(s.world.minutes/1440)-Math.floor(now/1440))));A.equal(s.player.inventory.moss_crystal,moss-1);A.equal(s.player.inventory.ironbloom,iron-1);
 const built=s.table.realm.riftPockets.attempts.at(-1),stock={moss_crystal:s.player.inventory.moss_crystal,ironbloom:s.player.inventory.ironbloom};
 for(const direction of ['store','retrieve'])for(const [item,units] of Object.entries(allocation)){
  const start=s.world.minutes;A.equal(Pocket.transfer(s,{pocketId,direction,item,units}).success,true);A.equal(s.world.minutes,start+5);
 }
 A.equal(s.player.inventory.moss_crystal,stock.moss_crystal);A.equal(s.player.inventory.ironbloom,stock.ironbloom);A.deepEqual(s.table.realm.riftPockets.spaces[pocketId].contents,{});A.equal(Pocket.verify(s),true);return built;
}
construct(2,'quiet',{moss_crystal:2});A.equal(view().degree,2);
construct(3,'quiet',{moss_crystal:3});A.equal(view().degree,5);
const adapted=construct(3,'surging',{moss_crystal:2,ironbloom:1});A.equal(view().degree,7);
const design={purpose:'innovation',method:'separated-loads',designId:'native_mixed_load',baseSeal:adapted.seal,allocation:{moss_crystal:2,ironbloom:1},observation:phrase,countertest:'Actual independently measured mixed material access and retrieval control.'};
const innovation=construct(3,'surging',design.allocation,design);A.equal(view().degree,8);
const peak=construct(4,'surging',{moss_crystal:2,ironbloom:2},{...design,purpose:'countertest',baseSeal:innovation.seal,allocation:{moss_crystal:2,ironbloom:2},countertest:'Actual independently measured increased simultaneous load of the original mixed materials.'});
A.equal(peak.source.check.degree,'exceptional');A.equal(view().degree,9);A.equal(view().peaks[0].constructionSeal,peak.seal);
A.equal(s.player.inventory.moss_crystal,4);A.equal(s.player.inventory.ironbloom,4);A.equal(s.player.rift.step,8);
A.equal(require('../rules/player-structural-depth').read(s,'rift').scopedMastery.find(x=>x.scope.segmentId===segment&&x.scope.application==='pocket-construction-and-custody').degree,9);
const bad=structuredClone(s),altered=bad.table.realm.riftPockets.attempts.at(-1);altered.source.storageDesignResolution.allocation.ironbloom++;altered.seal=hash(altered.source);A.equal(Pocket.verify(bad),false);
console.log('P6 native original Pocket I–IX mixed load and changed capacity acceptance PASS');
}

{const bad=structuredClone(s),r=bad.table.realm.riftAdaptation.attempts.at(-1);r.source.pressureSnapshot.day++;r.seal=hash(r.source);A.equal(Adapt.verify(bad),false);}

{
// Native full physiological adaptation I–IX, using the earlier actual
// completed Domain support, not a fabricated or duplicated integration.
const view=()=>require('../rules/player-structural-depth').read(s,'rift').scopedMastery.find(x=>x.scope.application==='physiological-spatial-adaptation');
A.equal(view().degree,7);const integrated=view().integrations[0];
const personal={purpose:'innovation',method:'phased-regulation',designId:'native_phased_regulation',baseSeal:integrated.adaptationSeal,bodyMinutes:30,energyMinutes:30,integratedMinutes:30,observation:phrase,countertest:'Actual measured phased physiological and energetic regulation within the integrated exposure.'};
recoverForTrials(8);work('integrated','surging',90,personal);const innovation=s.table.realm.riftAdaptation.attempts.at(-1);A.equal(view().degree,8);
recoverForTrials(8);work('integrated','surging',120,{...personal,purpose:'countertest',baseSeal:innovation.seal,integratedMinutes:60,countertest:'Actual longer integrated phase within the same measured personal physiological allocation.'});
const peak=s.table.realm.riftAdaptation.attempts.at(-1);A.equal(peak.source.check.degree,'exceptional');A.equal(view().degree,9);A.equal(view().peaks[0].sourceSeal,peak.seal);
A.equal(Adapt.pressureTolerance(s),1);A.equal(s.player.rift.step,8);A.equal(Adapt.verify(s),true);A.equal(Domain.verify(s),true);
const forged=structuredClone(s),row=forged.table.realm.riftAdaptation.attempts.at(-1);row.source.regulationDesignResolution.bodyMinutes++;row.seal=hash(row.source);A.equal(Adapt.verify(forged),false);
console.log('P6 native original physiological adaptation I–IX paid integrated exposure and changed duration PASS');
}
