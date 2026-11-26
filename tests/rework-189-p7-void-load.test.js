'use strict';
// Prospective XVIII; only this native regression admits the staged registry.
const Fs=require('node:fs'),Module=require('node:module'),Crypto=require('node:crypto');
const op=require.resolve('../rules/congenital-origins'),raw=Fs.readFileSync(op,'utf8'),marker='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
if(raw.split(marker).length!==2)throw Error('Original finite production registry changed');
const mod=new Module(op,module);mod.filename=op;mod.paths=module.paths;require.cache[op]=mod;
mod._compile(raw.replace(marker,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]);'),op);mod.loaded=true;
// Actual original Riftglass exterior from fresh isolated actor, with
// controlled competent mundane attributes; no earned-skill claim.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/rift-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core'),Sens=require('../rules/first-stage-senses'),Anchor=require('../rules/rift-anchors');
const s=N.createIsolatedCandidate({seed:912433101,slug:'p7_void_load_1042327',constitutionCatalogueVersion:18,mode:'guided',
 homeRegion:'riftglass',age:18,path:'undecided',startLocation:'ruins'}).state;
const CP=require('../rules/congenital-phenotype'),V=require('../rules/void-load-constitution'),O=require('../rules/congenital-origins');
const phenotype=CP.playerProfile(s),actorId=phenotype.source.actorId;
A.ok(V.eligible(phenotype),'Original singular expressed founder required');
A.equal(O.catalogue(18).length,24);A.equal(O.geneticLoci(18).length,25);
A.equal(CP.rulesFor(17)['void-load-constitution'],undefined);
A.equal(CP.rulesFor(18)['twin-organ-covenant'],CP.rulesFor(17)['twin-organ-covenant']);
A.equal(s.player.rift.step,0);A.equal(CP.externalConduit(phenotype,'ordinary-external-mana').allowed,false);
A.equal(CP.externalConduit(phenotype,'ordinary-external-qi').allowed,true);
A.throws(()=>require('../rules/arcane-spark').attackProfile(s,'arcane_spark'),/external Mana conduit/);
A.throws(()=>require('../rules/arcane-ward').profile(s,'arcane_ward'),/external Mana conduit/);
// Actual original hereditary adapter; no biological live-birth event claimed.
const G=require('../rules/grouped-potential'),H=require('../world/origin-heredity'),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const seed=s.table.realm.worldSeed,founder={seed,actorId,originHash:hash(['beastbound:player-founding:v2','p7_void_load_1042327','912433101','constitution-catalogue-18'])};
function parent(identity){
 const g=G.founder(identity),o=O.founder(identity,g,18);
 return {g,o,bio:{id:identity.actorId,originSourceHash:identity.originHash,physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}}};
}
const parents=[parent(founder),parent({seed,actorId:'fixture:void_other',originHash:hash('ordinary-parent')})].sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
let expressedChild=null,ordinaryChild=null;
for(let i=0;i<200&&(!expressedChild||!ordinaryChild);i++){
 const source={origin:'recorded-human-birth-v1',childId:'void_child_'+i,parentIds:parents.map(a=>a.bio.id),sourceHashes:parents.map(a=>a.bio.originSourceHash),birthWitnessHash:hash(['void-child',i]),constitutionCatalogueVersion:18};
 const args={seed,source,parents:parents.map(a=>a.bio),groupedParents:parents.map(a=>({id:a.bio.id,profile:a.g})),constitutionalParents:parents.map(a=>({id:a.bio.id,record:a.o})),ancestry:new Map(),constitutionalAncestry:new Map()};
 const result=H.groupedHumanBirth(args);
 if(V.eligible(result.congenitalPhenotype))expressedChild={result,args};
 if(!CP.voidLoad(result.congenitalPhenotype)&&CP.externalConduit(result.congenitalPhenotype,'ordinary-external-mana').allowed)ordinaryChild={result,args};
}
A.ok(expressedChild&&ordinaryChild);A.deepEqual(H.groupedHumanBirth(expressedChild.args),expressedChild.result);
A.equal(CP.externalConduit(expressedChild.result.congenitalPhenotype,'ordinary-external-mana').allowed,false);
for(const k of ['techniques','mastery','rift','mana','qi'])for(const x of [expressedChild.result.congenitalOrigin,expressedChild.result.congenitalPhenotype])A.equal(Object.hasOwn(x,k),false);
const preStudy=JSON.stringify(s);A.throws(()=>require('../rules/arcane-spark').learn(s),/external Mana conduit/);
A.throws(()=>require('../rules/arcane-ward').study(s),/external Mana conduit/);A.equal(JSON.stringify(s),preStudy);
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
const baseline=P.permanent(s);A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
const initial=P.environment(s);A.equal(initial.siteId,'riftglass_vault');
const outside=structuredClone(s);outside.world.location='crossing';
const outsideBefore=JSON.stringify(outside);
A.throws(()=>D.practice(outside,{system:'rift',method:'boundaries',minutes:15}),/suitable existing practice environment/);
A.equal(JSON.stringify(outside),outsideBefore);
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
const phrase='Measured ordinary external Mana field couples to a normal outward conduit and introduces local phase interference in the separately earned spatial organ.';
const observation={sourceChannel:'ordinary-external-mana',actualFieldObservation:phrase,actualLocalInterferenceObservation:phrase,
 actualAlternateOrganObservation:phrase,actualConduitResponse:'absent-coupling',noEnergyTransferOrOtherMitigation:true};
pressure('quiet');chooseStrong();
const idx=observe(s,origin,destination);Object.assign(s.log[idx].details,{actorId,voidLoadInterference:observation});
const w=s.log[idx],foldBefore=JSON.stringify(s),start=s.world.minutes,sta=s.player.stamina,mana=s.player.mana,qi=s.player.qi;
A.equal(V.adjustment(phenotype,w,start,actorId),0);
const normal=structuredClone(w);normal.details.voidLoadInterference.actualConduitResponse='observed-coupling';
A.equal(V.adjustment(null,normal,start,actorId),-2);
A.equal(V.adjustment(null,{details:{}},start,actorId),0);
A.throws(()=>V.adjustment(phenotype,normal,start,actorId),/reconcile/);
A.throws(()=>V.adjustment(phenotype,w,start+1,actorId),/Fresh/);
const bad=structuredClone(s);bad.log[idx].details.voidLoadInterference.noEnergyTransferOrOtherMitigation=false;const frozen=JSON.stringify(bad);
A.throws(()=>Fold.fold(bad,{witnessIndex:idx}),/interference/);A.equal(JSON.stringify(bad),frozen);A.equal(JSON.stringify(s),foldBefore);
const result=Fold.fold(s,{witnessIndex:idx});A.equal(result.success,true);A.equal(result.step,3);
A.equal(result.check.modifier,20);A.equal(s.world.minutes,start+5);
A.equal(s.player.stamina,Math.min(s.player.maxStamina,sta-2+5*(Math.floor(s.world.minutes/1440)-Math.floor(start/1440))));
A.equal(s.player.mana,mana);A.equal(s.player.qi,qi);
A.equal(Fold.verify(JSON.parse(JSON.stringify(s))),true);
const tampered=structuredClone(s),row=tampered.table.riftFoldSteps.attempts.at(-1);row.source.voidLoadAdjustment=2;row.seal=Crypto.createHash('sha256').update(JSON.stringify(row.source)).digest('hex');A.equal(Fold.verify(tampered),false);
const missing=structuredClone(s),row2=missing.table.riftFoldSteps.attempts.at(-1);delete row2.source.voidLoadAdjustment;row2.seal=Crypto.createHash('sha256').update(JSON.stringify(row2.source)).digest('hex');A.equal(Fold.verify(missing),false);
console.log('Prospective XVIII: actual source-born restriction, original learned Anchor and paid Fold, no reserve conversion and historical tamper refusal PASS');
