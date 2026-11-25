'use strict';
// Fixed source-born isolated test identities; no runtime reroll.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),
 P=require('../rules/congenital-phenotype'),C=require('../rules/core'),D=require('../rules/disciplines'),
 Rift=require('../rules/first-stage-senses'),Anchor=require('../rules/rift-anchors'),
 Law=require('../rules/rift-shared-original-exterior-sense'),Cap=require('../rules/rift-early-capability'),
 W=require('../rules/world'),Arc=require('../rules/arcane-structural-control');
const opts={seed:912433101,mode:'guided',homeRegion:'riftglass',age:18,path:'undecided',startLocation:'ruins',constitutionCatalogueVersion:2};
const make=(slug,id)=>{
 const s=N.createIsolatedCandidate({...opts,slug}).state,p=P.playerProfile(s);
 A.equal(p.loci.find(x=>x.templateId===id).expression,'expressed');
 A.equal(s.player.rift.step,0);return s;
};
const glass=make('p7_function_18123','glassroot-circulation'),prism=make('p7_function_195621','prismatic-core'),
 seam=make('p7_function_28300','seam-listener'),far=make('p7_function_10487','far-anchor-nerves');
const ordinary=N.createIsolatedCandidate({...opts,slug:'p7_ordinary_baseline'}).state;
for(const [pressure,delta] of [[1,2],[2,0],[3,-2]]){
 A.equal(P.glassrootControl(P.playerProfile(glass),{application:'gate'},pressure),delta);
 A.equal(P.glassrootControl(P.playerProfile(ordinary),{application:'gate'},pressure),0);
 A.equal(P.glassrootControl(P.playerProfile(glass),{application:'qi-strike'},pressure),0);
}
const arcScope={application:'dual',stage:2,aptitude:'concurrentMana',formationSeal:'controlled-earned-dual-scope'};
for(const [load,mode,delta] of [[1,'basic',2],[2,'adapted',2],[2,'integrated',0],[3,'basic',-2]]){
 const e={load,mode,order:[],interference:'baseline'},before=JSON.stringify(prism),
  spec=Arc.plan(prism,arcScope,e,[],prism.world.minutes,20,2,90),
  baseline=Arc.plan(ordinary,arcScope,e,[],ordinary.world.minutes,20,2,90);
 A.equal(spec.modifier-baseline.modifier,delta);
 A.equal(spec.essentialMana,baseline.essentialMana);A.equal(spec.staminaSpent,baseline.staminaSpent);
 A.equal(spec.dc,baseline.dc);A.equal(JSON.stringify(prism),before);
}
A.equal(P.prismaticControl(P.playerProfile(prism),{application:'core'},{load:1,mode:'basic'}),0);
// Actual earned first stage, not a synthetic rank grant. Strong controlled
// mundane ability only, same original practice/check and resource owner.
function prepare(s){
 s.player.attributes.int=30;s.player.skills.arcana.rank=5;
 for(let i=0;i<180;i++){
  D.practice(s,{system:'rift',method:i%2?'orientation':'boundaries',minutes:15});
  if(Cap.preparation(s,s.table.disciplineTraining.rift,'sense').ready)return;
 }
 A.fail('Actual Rift practice reaches readiness');
}
function learn(s){
 prepare(s);
 for(let i=0;i<12;i++){
  const out=D.breakthrough(s,{system:'rift',insightSpent:Math.min(2,s.player.insightPoints)});
  if(out.check.success)return;
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!Cap.preparation(s,s.table.disciplineTraining.rift,'sense').ready)prepare(s);
 }
 A.fail('Actual Rift Sense breakthrough');
}
function pressure(s,phase){
 const w=s.table.realm;Object.assign(w.mythic.riftglass_vault,{phase,charge:40,seal:80});
 w.ecosystems.riftglass.pressure=20;
}
for(const [s,id] of [[seam,'seam-listener'],[far,'far-anchor-nerves']]){
 A.throws(()=>Rift.senseRift(s),/actually earn/);
 learn(s);
 pressure(s,'quiet');
 const minute=s.world.minutes,sta=s.player.stamina;
 const measured=Rift.senseRift(s);
 A.equal(measured.check.modifier,20+(id==='seam-listener'?2:0));
 A.equal(s.world.minutes,minute+12);A.equal(s.player.stamina,sta-2);
 A.ok(measured.success);A.ok(Rift.verifyRiftReading(s,s.table.perceptionPractice.riftAttempts.at(-1)));
 if(id==='seam-listener'){
  pressure(s,'unstable');const unstable=Rift.senseRift(s);
  A.equal(unstable.check.modifier,18);
  A.ok(Rift.verifyRiftReading(s,s.table.perceptionPractice.riftAttempts.at(-1)));
  const bad=structuredClone(s);bad.table.perceptionPractice.riftAttempts.at(-1).evidence.check.modifier++;
  A.equal(Rift.verifyRiftReading(bad,bad.table.perceptionPractice.riftAttempts.at(-1)),false);
 }else{
  let anchor;for(let i=0;i<15;i++){anchor=Anchor.mark(s,{focus:'integrated',minutes:15});if(anchor.formed)break;}
  A.ok(anchor?.formed);const start=s.world.minutes,stamina=s.player.stamina;
  const oriented=Anchor.orient(s);A.equal(oriented.check.modifier,22);
  A.equal(s.world.minutes,start+10);A.equal(s.player.stamina,stamina-1);A.ok(oriented.success);
  A.ok(Anchor.orientationEvidence(s,s.table.riftOrientation,s.world.minutes,s.table.riftOrientation.boundarySampleHash));
  pressure(s,'unstable');const impaired=Anchor.orient(s);A.equal(impaired.check.modifier,18);
  A.ok(Anchor.orientationMastery(s).length);
 }
 A.equal(s.player.rift.step,id==='seam-listener'?1:2);
}
console.log('P7 actual source-born Glassroot, Prismatic, Seam and Far-Anchor scoped tradeoffs; actual paid Rift Sense/Anchor checks and replay PASS');

// Golden, independently calculated founding identities for catalogue 3.
// No prior character identity is re-rolled or migrated. These exercises
// are controlled scope inputs to the original shared check law.
{
 const v3=(slug,id)=>{const s=N.createIsolatedCandidate({...opts,slug,constitutionCatalogueVersion:3}).state;
  A.equal(s.table.realm.constitutionCatalogueVersion,3);
  A.equal(P.playerProfile(s).loci.find(x=>x.templateId===id).expression,'expressed');return s;};
 const storm=v3('p7_v3_275669','storm-vein-alternation'),echo=v3('p7_v3_353796','echo-lattice-core');
 const sp=P.playerProfile(storm),ep=P.playerProfile(echo),scope={application:'circuit'},seq={pressure:3,pressureSequence:[1,3,1],unassistedPressureTransitions:true,noAdditionalAnatomyOrExternalOutput:true};
 A.equal(P.circulationControl(sp,scope,seq),2);A.equal(P.circulationControl(sp,scope,{pressure:3}),-2);
 A.equal(P.circulationControl(sp,scope,{...seq,pressureSequence:[1,2,3,1]}),0);
 A.equal(P.circulationControl(sp,{application:'gate'},seq),0);
 A.equal(P.circulationControl(P.playerProfile(ordinary),scope,seq),0);
 const e={load:1,mode:'basic',order:['resting-junction','channel-one','resting-junction'],interference:'baseline'},
  minute=echo.world.minutes,prior=[{seal:'controlled-own-fragment',source:{scope:arcScope,exercise:e,completedMinute:minute-1,started:minute-16,check:{success:true,degree:'success'}}}];
 const baseline=Arc.plan(echo,arcScope,e,[],minute,20,2,90),current=Arc.plan(echo,arcScope,e,prior,minute,20,2,90);
 A.equal(current.modifier-baseline.modifier,2);A.equal(current.essentialMana,baseline.essentialMana);A.equal(current.manaSpent,baseline.manaSpent);A.equal(current.staminaSpent,baseline.staminaSpent);
 A.equal(P.echoControl(ep,arcScope,e,prior,minute+1440),0);
 A.equal(P.echoControl(ep,arcScope,{...e,interference:'ambient-shift'},prior,minute),0);
 A.equal(P.echoControl(ep,{...arcScope,formationSeal:'foreign'},e,prior,minute),0);
 A.equal(P.echoControl(ep,arcScope,e,[...prior,{source:{...prior[0].source,check:{success:false}}}],minute),0);
 A.equal(P.echoControl(ep,arcScope,e,prior,minute-2),0);
 A.equal(P.echoControl(P.playerProfile(prism),arcScope,e,prior,minute),0);
 const saved=JSON.parse(JSON.stringify(echo));A.deepEqual(P.playerProfile(saved),ep);
 const altered=structuredClone(echo);altered.campaign.constitutionCatalogueVersion=2;
 A.throws(()=>P.playerProfile(altered),/catalogue|verified/);
 const People=require('../world/emergent-people'),Atlas=require('../world/atlas'),w=echo.table.realm,roster=People.ensure(w),region=Atlas.regions.find(r=>People.siteFor(r.id)==='crossing');
 Object.assign(w.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});Object.assign(w.countries[region.polity],{prosperity:75,stability:78});
 const person=People._debug.make(w,roster,Math.floor(echo.world.minutes/1440),People.sourceDemand(w,region));
 A.equal(person.birthSource.constitutionCatalogueVersion,3);A.equal(People.verify(w,person),true);
 A.deepEqual(P.actorProfile(echo,person.actorId),person.mechanicalFoundation.congenitalPhenotype);
}

// Fixed independently derived catalogue-4 source. No live reroll.
{
 const s=N.createIsolatedCandidate({...opts,slug:'p7_v4_351049',constitutionCatalogueVersion:4}).state,p=P.playerProfile(s);
 A.equal(p.loci.find(x=>x.templateId==='sovereign-soul-weave').expression,'expressed');
 const Soul=require('../rules/soul-ethical-applications'),Sync=require('../rules/bond-synchronisation');
 for(const before of [40,65,98]){
  A.equal(Soul.stabilized(before,{success:true},p),Math.min(100,before+(before>=65?3:2)));
  A.equal(Soul.stabilized(before,{success:false,degree:'severe failure'},p),Math.max(1,before-(before<65?2:1)));
  A.equal(Soul.stabilized(before,{success:false,degree:'failure'},p),before);
  A.equal(Soul.stabilized(before,{success:true},P.playerProfile(prism)),Math.min(100,before+2));
 }
 for(let target=1;target<=10;target++){
  const b=Sync.practiceSpec(target,12,2,35,1),q=Sync.practiceSpec(target,12,2,35,1,p);
  A.deepEqual(q,{...b,modifier:b.modifier+(target>=3?-2:0)});
 }
 A.equal(s.player.soul.phase,0);
 A.throws(()=>Soul.stabilize(s,{witnessIndex:0}),/earned safe original/);
 A.deepEqual(P.playerProfile(JSON.parse(JSON.stringify(s))),p);
 A.equal(P.rulesFor(3)['sovereign-soul-weave'],undefined);
 A.equal(P.rulesFor(2)['storm-vein-alternation'],undefined);
}

// Fixed independently derived original founding source (catalogue 5).
{
 const fold=N.createIsolatedCandidate({...opts,slug:'p7_v5_29642',constitutionCatalogueVersion:5}).state,f=P.playerProfile(fold);
 A.equal(f.loci.find(x=>x.templateId==='fold-shell-skin').expression,'expressed');
 const severe={degree:'severe failure',success:false};
 for(const risk of [0,3,6])for(const distance of [1,4,5,12]){
  A.equal(P.foldStrain(f,severe,distance,risk),distance<=4&&risk<6?3:6);
  A.equal(P.foldStrain(P.playerProfile(prism),severe,distance,risk),6);
  A.equal(P.foldStrain(f,{degree:'failure',success:false},distance,risk),0);
 }
 A.deepEqual(P.playerProfile(JSON.parse(JSON.stringify(fold))),f);
 A.equal(P.rulesFor(4)['fold-shell-skin'],undefined);
}

// Catalogue 6: fixed independently derived founder, not live reroll.
// Exercise the original shared witness and solver (also used by independent
// local application). This is a controlled scope test, not a natural trajectory.
{
 const s=N.createIsolatedCandidate({...opts,slug:'p7_v6_16733',constitutionCatalogueVersion:6}).state,
  p=P.playerProfile(s),Q=require('../rules/typed-quantity'),L=require('../rules/player-local-physical-application'),
  Engine=require('../engine'),Physical=require('../rules/physical-capability');
 A.equal(p.loci.find(x=>x.templateId==='rootward-lineage').expression,'expressed');
 const force=n=>Q.make('force',BigInt(n)),elapsed=Q.make('elapsed',1000000n),
  contact={contact:'direct-sole',surface:'firm-rootable-soil',ordinaryContactLimit:force(40),terrainLimit:force(80),
   observation:'Direct sole contact on firm exposed soil with supported local horizontal transfer.'};
 A.deepEqual(P.groundedSupport(p,contact),force(50));
 A.deepEqual(P.groundedSupport(P.playerProfile(prism),contact),force(40));
 A.deepEqual(P.groundedSupport(p,{...contact,terrainLimit:force(43)}),force(43));
 A.deepEqual(P.groundedSupport(p,{...contact,contact:'mediated'}),force(40));
 A.deepEqual(P.groundedSupport(p,{...contact,contact:'detached'}),force(0));
 A.deepEqual(P.groundedSupport(p,{...contact,surface:'unstable-soil'}),force(40));
 A.throws(()=>P.groundedSupport(p,{...contact,terrainLimit:Q.make('distance',80n)}),/Incompatible physical input/);
 A.equal(P.rulesFor(5)['rootward-lineage'],undefined);
 A.deepEqual(P.playerProfile(JSON.parse(JSON.stringify(s))),p);
 const actorId=s.player.capabilityProfile.grouped.source.actorId;
 const event={type:'story',text:'A supported loaded stroke is witnessed on firm exposed soil.',
  day:Engine.day(s),time:Engine.clock(s),details:{origin:L.ORIGIN,actorId,location:s.world.location,
   applicationId:'rootward-stroke',localSceneId:'rootward-yard',from:'start',to:'finish',kind:'force',
   actualEpisodeAndTimeObservation:'A single controlled horizontal stroke is observed for one second.',
   actualBodyAndSupportObservation:'The actor is supported through direct sole contact on firm soil.',
   actualSafeCompletionObservation:'The controlled nonliving load remains supported and the path is clear.',
   unopposedCertainSupportedOperation:true,noNewSkillPowerRewardOrSecondEffect:true,
   elapsed:Q.make('elapsed',0n),episodeElapsed:elapsed,worldSubMinute:Q.make('elapsed',0n),
   localExertion:{objectId:'test-load',objectName:'Test load',force:force(45),distance:Q.make('distance',100n),elapsed,
    loadAndContactObservation:'The known horizontal resistance acts along the controlled stroke.',
    destinationAndSupportObservation:'The destination and supported path are independently observed.',
    actualPermissionAndNoOtherBodyAffected:true,singleControlledLoadedStroke:true,noFractureProjectileOrUnresolvedHazard:true,
    actualConstantAlignedResistance:true,groundedLoadTransfer:contact}}};
 const before=JSON.stringify(s),t=L.witness(s,event,actorId,s.world.minutes,s.world.location),
  view=Physical.readPlayer(s),reference=L.localReference(s,view,t);
 A.equal(view.supportedIntrinsicRelative,null);
 A.equal(view.modelledIntrinsic,null);
 A.throws(()=>Physical.intrinsicChannels(view,t.keys),/intrinsic physical reference required/);
 const unmarked=structuredClone(event);delete unmarked.details.localExertion.groundedLoadTransfer;
 A.throws(()=>L.localReference(s,view,L.witness(s,unmarked,actorId,s.world.minutes,s.world.location)),/supported individual body/);
 A.throws(()=>L.localReference(s,{...view,contributions:{meridian:{}}},t),/supported individual body/);
 A.throws(()=>L.localReference(s,{...view,unresolvedCompatibility:[...view.unresolvedCompatibility,'origin-structures-require-coupling']},t),/supported individual body/);
 A.deepEqual(t.groundSupport,force(50));
 A.equal(Q.compare(reference.model.force,force(45))>=0,true);
 A.deepEqual(L.solve(t,reference,null).usefulMechanicalWork,Q.make('impact-work',4500n));
 const unsupported=structuredClone(event);unsupported.details.localExertion.groundedLoadTransfer.contact='mediated';
 const u=L.witness(s,unsupported,actorId,s.world.minutes,s.world.location);
 A.throws(()=>L.solve(u,reference,null),/grounded interface/);
 A.throws(()=>L.solve(t,{model:{force:force(44)}},null),/physical reference insufficient/);
 A.equal(JSON.stringify(s),before);
 // Resolve the actual original local operation once on a fresh isolated
 // founder. No speculative roll and no extra independent force ledger.
 const Clock=require('../rules/shared-world-clock'),rngBefore=s.rngState,qiBefore=s.player.qi,
  staminaBefore=s.player.stamina,minuteBefore=s.world.minutes;
 event.details.worldSubMinute=Clock.read(s).carry;
 s.log.push(event);
 const result=L.apply(s,{witnessIndex:s.log.length-1});
 A.equal(result.completed,true);A.equal(result.staminaSpent,1);A.equal(result.check,null);
 A.equal(s.player.stamina,staminaBefore-1);A.equal(s.player.qi,qiBefore);
 A.equal(s.rngState,rngBefore);A.equal(s.world.minutes,minuteBefore);
 A.deepEqual(result.usefulMechanicalWork,Q.make('impact-work',4500n));
 const reloaded=JSON.parse(JSON.stringify(s));
 A.equal(L.read(reloaded).rows.length,1);
 A.deepEqual(Clock.read(reloaded).carry,elapsed);
 const forged=structuredClone(reloaded),row=forged.table.localPhysicalApplications[0];
 row.source.reference.relative.force=2000;
 row.source.reference.model.force=Q.make('force',Q.validate(row.source.reference.baseline.force)*2n);
 row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
 A.throws(()=>L.read(forged),/Inconsistent original local work/);
 const stripped=structuredClone(reloaded),strippedRow=stripped.table.localPhysicalApplications[0];
 delete strippedRow.source.witness.details.localExertion.groundedLoadTransfer;
 const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
 strippedRow.source.witnessHash=hash(strippedRow.source.witness);strippedRow.seal=hash(strippedRow.source);
 A.throws(()=>L.read(stripped),/Inconsistent original local work/);
 const snapshot=JSON.stringify(reloaded);
 A.throws(()=>L.apply(reloaded,{witnessIndex:reloaded.log.length-1}));
 A.equal(JSON.stringify(reloaded),snapshot);
}

