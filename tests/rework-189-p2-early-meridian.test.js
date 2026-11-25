'use strict';
// Actual original practice and successful rites from zero supernatural
// stages, with controlled competent starting mundane stats. No claimed
// earned prior skill or natural novice balance result from this fixture.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),E=require('../engine'),
 D=require('../rules/disciplines'),P=require('../rules/meridian-early-capability'),
 U=require('../rules/unified'),R=require('../rules/capability-response'),W=require('../rules/world');
const options={seed:912433101,slug:'rework_meridian_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'};
const s=N.createIsolatedCandidate(options).state;
A.equal(s.player.meridian.stage,0);
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const baseline=P.permanent(s);
A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
A.equal(baseline.absoluteMeasurements,null);
const profile=R.profile(s,'fineGate');
function prepare(target,length){
 let out,attempts=0;
 for(;attempts<180;attempts++){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  const before=s.world.minutes,stamina=s.player.stamina;
  out=D.practice(s,{system:'meridian',method:attempts%2?'tissue':'breath',minutes:15});
  A.equal(out.target,target);A.equal(s.world.minutes,before+15);
  A.equal(out.staminaSpent,1);A.equal(s.player.stamina,stamina-1);
  A.equal(out.check.modifier,20);
  A.equal(out.capabilityResponse.next/1000,out.progress);
  A.equal(s.player.meridian.stage,target==='foundation'?0:1);
  if(out.progress===length&&P.preparation(s,s.table.disciplineTraining.meridian,target).methods.length>=2)break;
 }
 A.ok(attempts<180,'real original work reaches readiness');
 const record=s.table.disciplineTraining.meridian;
 A.equal(P.preparation(s,record,target).ready,true);
 const bad=structuredClone(s);bad.table.disciplineTraining.meridian.points-=1;
 A.throws(()=>P.preparation(bad,bad.table.disciplineTraining.meridian,target),/differs from recorded work/);
 const changed=structuredClone(s);changed.table.disciplineTraining.meridian.candidateSessions[0].source.response.next++;
 A.throws(()=>P.preparation(changed,changed.table.disciplineTraining.meridian,target),/Unverified original Meridian preparation/);
 return attempts+1;
}
// A failed original rite is a real outcome, not a failed test. Keep
// the same character and RNG, observe every specified cooldown and
// repeat genuine preparation if the actual backlash removed it.
function earn(target,length){
 let sessions=prepare(target,length),attempts=0,failed=0;
 for(;attempts<12;attempts++){
  const qiBefore=s.player.qi,staminaBefore=s.player.stamina,minute=s.world.minutes;
  const out=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
  A.equal(s.world.minutes,minute+180);
  if(out.check.success){
   A.equal(out.outcome,'breakthrough');
   A.equal(s.player.qi,qiBefore,'new capacity does not fill current Qi');
   A.equal(s.player.stamina,staminaBefore,'new capacity does not refill current Stamina');
   return {sessions,attempts:attempts+1,failed,out};
  }
  failed++;
  A.notEqual(out.outcome,'breakthrough');
  const rec=s.table.disciplineTraining.meridian;
  A.equal(rec.target,target);
  A.equal(s.player.meridian.stage,target==='foundation'?0:1);
  A.ok(Number.isInteger(out.retryAfterDay)&&out.retryAfterDay>Math.floor(s.world.minutes/1440));
  const stopped=JSON.stringify(s);
  A.throws(()=>D.breakthrough(s,{system:'meridian'}),/recovery cooldown/);
  A.equal(JSON.stringify(s),stopped);
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!P.preparation(s,rec,target).ready)sessions+=prepare(target,length);
 }
 A.fail('Original rites must eventually succeed in the fixed controlled trajectory');
}
const f=earn('foundation',40),foundationSessions=f.sessions,foundation=f.out;
A.equal(foundation.outcome,'breakthrough');
A.equal(s.player.meridian.stage,1);
const first=P.permanent(s);
A.deepEqual(first.earnedEarlyStructures,['foundation']);
A.ok(first.relativePermille.force>1000&&first.relativePermille.latency<1000);
const maxBefore=s.player.maxQi;
const a=earn('awakening',72),awakeningSessions=a.sessions,awakening=a.out;
A.equal(awakening.outcome,'breakthrough');
A.equal(s.player.meridian.stage,2);
A.equal(s.table.powerPhysiology.meridian.primaryMapped,12);
A.ok(f.failed>=1,'fixed trajectory preserves the genuine initially stalled Foundation rite');
A.ok(s.player.maxQi>maxBefore);
const second=P.permanent(s);
A.deepEqual(second.earnedEarlyStructures,['foundation','awakening']);
{
 const z=structuredClone(s),M=require('../rules/cultivation-methods'),before=z.world.minutes,
  p=M.learn(z,{system:'meridian',target:'foundation',order:['breath','tissue'],name:'Foundation circulation procedure'}),
  a=M.learn(z,{system:'meridian',target:'awakening',order:['tissue','breath'],name:'Awakening circulation adaptation',adaptedFrom:p.id});
 A.equal(a.route,'adapted');A.equal(z.world.minutes,before);A.deepEqual(P.permanent(z),second);A.equal(M.status(z).methods.length,2);
}
A.ok(second.relativePermille.force>first.relativePermille.force);
const empty=structuredClone(s);empty.player.qi=0;
A.deepEqual(P.permanent(empty),second,'lasting anatomy survives an empty reserve');
const forged=structuredClone(s);forged.table.powerPhysiology.meridian.candidateRites[0].source.quality='Cracked';
A.throws(()=>P.permanent(forged),/Invalid original Meridian rite/);
const ranksOnly=structuredClone(s);delete ranksOnly.table.powerPhysiology.meridian.candidateRites;
A.throws(()=>P.permanent(ranksOnly),/Original earned early Meridian rites/);
// The same original actor, with genuinely earned earlier rites, can now
// open the first Gate. No prepared-stage fixture or new RNG owner.
let gate,gateAttempts=0;
for(;gateAttempts<100;gateAttempts++){
 const before=s.world.minutes,qi=s.player.qi;
 gate=D.gatePractice(s,{minutes:15});
 A.equal(s.world.minutes,before+15);
 A.equal(s.player.qi,qi,'Gate capacity does not refill Qi');
 if(gate.opened)break;
 const partially=P.permanent(s);
 A.deepEqual(partially.relativePermille,second.relativePermille,'preparation is not opened anatomy');
}
A.ok(gate?.opened,'original first Gate opens after earned prior rites');
const third=P.permanent(s);
A.equal(s.player.meridian.stage,3);
A.deepEqual(third.earnedGates,[gate.opened]);
A.ok(third.relativePermille.force>second.relativePermille.force);
A.ok(third.relativePermille.latency<second.relativePermille.latency);
const exhausted=structuredClone(s);exhausted.player.qi=0;
A.deepEqual(P.permanent(exhausted),third);
const wrongGate=structuredClone(s);wrongGate.table.powerPhysiology.meridian.candidateFirstGate[0].source.response.next++;
A.throws(()=>P.permanent(wrongGate),/Unverified original first Gate receipt/);
const missingGate=structuredClone(s);delete missingGate.table.powerPhysiology.meridian.candidateFirstGate;
A.throws(()=>P.permanent(missingGate),/Original earned first Gate anatomy required/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
// P4/P6: the SAME actual opened-Gate practitioner branches into the original
// twelve-day route and the capability demonstration route. Both use a
// genuine source-generated wild encounter, same wound/action owners and
// independent movement. No generated anatomy or extra roll.
for(const route of ['independent','capability']){
 const Qi=require('../rules/meridian-qi-strike'),Places=require('../world/lived-places'),
  Encounter=require('../rules/encounter'),Provenance=require('../rules/combat-provenance'),
  Agency=require('../rules/combat-agency'),Actions=require('../rules/tactical-actions'),
  Request=require('../rules/tactical-request'),Q=require('../rules/typed-quantity'),C=require('../rules/core');
 const trained=structuredClone(s);
 if(route==='capability'&&(trained.player.stamina<2||trained.player.qi<6))U.sleep(trained,{hours:8});
 const qiBefore=trained.player.qi,start=trained.world.minutes,staminaBefore=trained.player.stamina;
 let study;
 if(route==='capability'){
  const actorId=trained.player.capabilityProfile.grouped.source.actorId;
  C.event(trained,'story','The practitioner deliberately demonstrates a single controlled First-Gate contact at a safe established practice surface.',{
   origin:Qi.WITNESS,actorId,location:trained.world.location,techniqueId:'qi_strike',gate:1,
   actualControlledContactObservation:'The observed practice surface permits one harmless measured Qi-reinforced contact.',
   actualReinforcementObservation:'The practitioner directs the actual first opened Lower Gate into a single bounded contact form.',
   actualPressureLimit:'The chosen ordinary surface and controlled return allow the practitioner to stop before excessive pressure.',
   controlledReturn:true,noLivingTargetOrDamage:true,actualUnassistedOrConsentedInstruction:true,noSustainedReinforcementOrSecondTechnique:true
  });
  // The same learner's authored local professional conversation offers
  // relevant theoretical knowledge, not a bestowed technique or teacher rank.
  {
   const pupil=structuredClone(trained);
   const original=structuredClone(pupil.log.at(-1));
   const forged={route,witnessIndex:pupil.log.length-1,guidanceId:'sera'},frozen=JSON.stringify(pupil);
   A.throws(()=>Qi.learn(pupil,forged),/actual witnessed relevant/);A.equal(JSON.stringify(pupil),frozen);
   if(pupil.world.location!=='academy')Places.travel(pupil,{destinationId:'academy',minutes:75,journey:'The known route to the local teaching annex is traversed without a new hazard in this isolated assessment.',uncontested:true});
   const m=pupil.world.minutes%1440,wait=m<480?480-m:m>=1080?1440-m+480:0;
   if(wait)require('../rules/time-passage').wait(pupil,{minutes:wait});
   const heard=require('../rules/npc-conversations').converse(pupil,{npcId:'sera'});
   A.equal(heard.noRoll,true);A.equal(heard.spoken,E.NPCS.sera.topic);A.equal(E.NPCS.sera.stage,undefined);
   for(let i=0;i<8&&(pupil.player.qi<3||pupil.player.stamina<2);i++)U.sleep(pupil,{hours:8});
   C.event(pupil,'story',original.text,{...original.details,location:pupil.world.location});
   const args={route,witnessIndex:pupil.log.length-1},solo=structuredClone(pupil),minute=pupil.world.minutes;
   for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===20){pupil.rngState=solo.rngState=seed;break;}}
   const one=Qi.learn(pupil,{...args,guidanceId:'sera'}),two=Qi.learn(solo,args);
   A.equal(one.check.roll,two.check.roll);A.equal(one.check.modifier,two.check.modifier+1);A.equal(one.theoreticalGuidance.automaticLearning,false);
   A.equal(one.learned,true);A.equal(two.learned,true);A.equal(pupil.world.minutes,minute+15);A.equal(pupil.player.qi,solo.player.qi);
   A.equal(Qi.candidateLearned(pupil).route,'capability');
   const tampered=structuredClone(pupil);tampered.npcKnowledge[E.NPCS.sera.name][0].fact='Invented knowledge';
   A.throws(()=>Qi.candidateLearned(tampered),/not part of the learner/);
   const lesson=pupil.table.npcConversations.records.find(x=>x.npcId==='sera');
   A.throws(()=>require('../rules/disciplines').witnessedTheory(pupil,'meridian','sera',lesson.worldMinute-1),/actual witnessed relevant/);
  }
  // Existing public school practice is a practical source, not an
  // institutional membership or a magical technique license.
  {
   const student=structuredClone(trained),Civic=require('../rules/world-practice'),original=structuredClone(student.log.at(-1));
   if(student.world.location!=='crossing')Places.travel(student,{destinationId:'crossing',minutes:75,journey:'The existing nearby settlement road is traversed without new hazards in this isolated source assessment.',uncontested:true});
   function ready(qi,sta){for(let i=0;i<8&&(student.player.qi<qi||student.player.stamina<sta);i++)U.sleep(student,{hours:8});A.ok(student.player.qi>=qi&&student.player.stamina>=sta);}
   function high(z){for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===20){z.rngState=seed;return;}}throw Error('No controlled high draw');}
   ready(1,4);high(student);
   const job={id:'reedbank_qi_flow',minutes:60,approach:'Measure the local embankment and perform a safe bounded circulation inspection through the actual opened Lower Gate.'};
   const work=Civic.practice(student,job);A.ok(work.success);A.ok(['strong','exceptional'].includes(work.check.degree));
   ready(1,4);high(student);const trainedSchool=Civic.practice(student,{...job,minutes:75,schoolId:'gate_rope_lift'});
   A.equal(trainedSchool.personallyPractisedMethod,true);
   A.equal(Civic.earnedSchoolApplication(student,'gate_rope_lift'),true);
   const proof=student.table.realm.culturalPractice.schoolProofs.gate_rope_lift;
   ready(3,2);const choice={traditionId:'gate_rope_lift',originalReportHash:proof.report.receiptHash,actualApplicationObservation:'The previously demonstrated safe gate-return and load-control practice informs this harmless contact rehearsal without projecting extra force.'};
   C.event(student,'story',original.text,{...original.details,location:student.world.location,schoolApplication:choice});
   const args={route,witnessIndex:student.log.length-1};
   const falseSource=structuredClone(student);falseSource.log[args.witnessIndex].details.schoolApplication.originalReportHash='0'.repeat(64);
   const frozen=JSON.stringify(falseSource);A.throws(()=>Qi.learn(falseSource,args),/prior personal school practice/);A.equal(JSON.stringify(falseSource),frozen);
   const solo=structuredClone(student);delete solo.log[args.witnessIndex].details.schoolApplication;
   high(student);solo.rngState=student.rngState;
   const one=Qi.learn(student,args),two=Qi.learn(solo,args);
   A.equal(one.learned,true);A.equal(two.learned,true);A.equal(one.check.roll,two.check.roll);A.equal(one.check.modifier,two.check.modifier+1);
   A.equal(one.schoolGuidance.traditionId,'gate_rope_lift');A.equal(one.schoolGuidance.noAutomaticLearning,true);A.equal(student.player.qi,solo.player.qi);
   A.equal(Qi.candidateLearned(student).route,'capability');
   // The original report is retained in the learning receipt itself, not
   // another school rank, and survives the rolling civic journal.
   student.table.realm.culturalPractice.reports=[];A.equal(Qi.candidateLearned(student).route,'capability');
   const forged=structuredClone(student),attempt=forged.table.meridianQiStrikeStudy.candidateAttempts.at(-1);
   attempt.source.school.report.receipt.check.roll=1;attempt.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(attempt.source)).digest('hex');
   A.throws(()=>Qi.candidateLearned(forged),/prior personal school practice/);
  }
  study=Qi.learn(trained,{route,witnessIndex:trained.log.length-1});
  A.equal(trained.world.minutes,start+15);A.equal(trained.player.stamina,staminaBefore-1);
  A.equal(Qi.candidateLearned(trained).route,'capability');
  A.equal(Qi.status(trained).known,true);
 }else{
  study=Qi.learn(trained,{route});
  A.equal(trained.world.minutes,start+12*1440);
 }
 A.equal(study.learned,true);A.equal(trained.player.qi,qiBefore-3);
 const learned=Qi.attackProfile(trained,'qi_strike');A.equal(learned.damage,8);A.equal(learned.qiCost,3);
 let personalVariation=null;
 {const D=require('../rules/creation-design'),B=require('../rules/build');
  for(const damage of [8,9])for(const precision of [false,true]){const l=D.variantLaw({system:'meridian'},'composed',{damage,precision});A.equal(l.energy,B.qiTechniqueCost({...require('../rules/meridian-qi-strike').FORM,damage})+(precision?2:0));A.equal(l.damageDelta,damage-8);A.equal(l.modifierDelta,precision?1:0);}
  A.throws(()=>D.variantLaw({system:'meridian'},'composed',{damage:4,precision:false}),/lower-than-original/);
 }
 if(route==='capability'){
  const Design=require('../rules/creation-design'),t=structuredClone(trained),base=Qi.candidateLearned(t);
  if(t.player.stamina<4||t.player.qi<5)U.sleep(t,{hours:8});
  const draft=Design.draft(t,{title:'Measured Lower Gate Palm',purpose:'Refine the personally learned bounded contact while preserving real Qi flow and pressure limits.',medium:'technique',system:'meridian',function:'strike',magnitude:0,range:'close',area:'single',duration:'instant',novelty:'variant',target:'impact'});
  const obs='A harmless controlled contact shows the modified force delivery and tests the safe return through the actually opened Lower Gate.';
  const observe=(context)=>{C.event(t,'story',obs,{origin:Design.VARIANT_WITNESS,actorId:t.player.capabilityProfile.grouped.source.actorId,location:t.world.location,
   designId:draft.id,designSourceHash:t.table.creationDesigns.records[draft.id].sourceHash,learnedSeal:base.attemptSeal,mode:'impact',noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,
   actualModification:obs,actualCountertest:obs,actualFailureLimit:obs,...(context?{difficultyContexts:{operation:context}}:{})});
   return {id:draft.id,minutes:15,witnessIndex:t.log.length-1,approach:'Test a controlled change in contact delivery against a harmless surface.'};};
  const context={version:2,observation:'A temporarily unstable and poorly accessible practice surface makes the original task more difficult without changing learned anatomy.',factors:[
   {axis:'precision',level:'major-obstacle',reason:'The harmless shifting surface makes the intended precise contact difficult to repeat.'},
   {axis:'preparation',level:'major-obstacle',reason:'The bounded test must be attempted without the previously prepared contact support.'}]};
  // Force an actual unsuccessful uncertain check through contextual difficulty
  // in a disposable alternative; no success, technique, or free progress.
  const alternative=structuredClone(t);
  const args=observe(context);for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===1){t.rngState=seed;break;}}
  const failed=Design.developPersonal(t,args);A.equal(failed.developed,false);A.equal(failed.energySpent,5);A.equal(Design.personalStatus(t,{id:draft.id}).expressions[0].completed,false);
  A.throws(()=>Design.earnedPersonal(t,draft.id),/not been successfully demonstrated/);
  // Re-use the actual pre-experiment alternative rather than healing by fiat.
  Object.assign(t,alternative);const good=observe(null);for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===20){t.rngState=seed;break;}}
  const reserve=t.player.qi,time=t.world.minutes,sta=t.player.stamina;
  const out=Design.developPersonal(t,good);A.equal(out.developed,true);A.equal(out.energySpent,5);A.equal(t.player.qi,reserve-5);A.equal(t.player.stamina,sta-1);A.equal(t.world.minutes,time+15);
  A.equal(t.player.meridian.stage,3);A.equal(t.player.meridian.gates.length,1);
  const earned=Design.earnedPersonal(t,draft.id);A.equal(earned.signatureMode,'impact');A.equal(earned.candidateVariation.learnedSeal,base.attemptSeal);A.equal(earned.candidateVariation.executionAvailable,true);
  personalVariation={designId:draft.id,sourceSeal:earned.candidateVariation.sourceSeal,actualModifiedDeliveryObservation:'The same bounded contact uses the personally practised modified delivery and returns through the existing Lower Gate.'};
  for(let i=0;i<8&&(t.player.qi<5||t.player.stamina<3);i++)U.sleep(t,{hours:8});
  A.ok(t.player.qi>=5&&t.player.stamina>=3);Object.assign(trained,t);
 }

 let z=null,attempts=0;
 for(let day=0;day<60&&!z;day++){
  const x=structuredClone(trained);
  if(day)require('../rules/time-passage').wait(x,{minutes:day*1440});
  Places.travel(x,{destinationId:'forest',minutes:75,journey:'The already established adjacent forest footpath is crossed without new unresolved dangers in the independent fixture.',uncontested:true});
  const before=x.world.minutes;A.equal(E.exploreIsolatedCandidate(x).ok,true);W.finalizeTime(x,before);U.sync(x,{source:'legacy'});attempts++;
  if(x.encounter.distanceMetres!==2)continue;
  const b=x.beasts[x.encounter.beastId],id=b.id;b.sapience=1;
  b.combatAssessment={beastId:id,species:b.species,evolutionStage:b.evolutionStage,sapience:1,
   worldMinute:x.world.minutes,source:'Actually observed locally encountered wild animal individual wound and temperament assessment.',
   stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[3,2,1]},
   behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
    source:'Independently observed woodland animal has a cautious individual response pattern.'},used:false};
  Provenance.begin(x,{beastId:id});
  if(Agency.choose(x).plan==='attack')continue;
  z=x;
 }
 A.ok(z,'Actual sourced near-field wild encounter with nonintersecting independent movement required');
 function witness(x){
  const v=Encounter.sceneStatus(x).tactical,o=x.battle.tacticalOpening.source;
  C.event(x,'story','The real First-Gate reinforcement is initiated at a verified local woodland animal near-field interface.',{
   origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:x.world.location,
   openingSeal:x.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,
   elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(x),
   currentBodyAndLaneObservation:'Two independently functioning bodies remain supported within the observed short local lane.',
   exitBoundaryObservation:'A genuine short forest exit boundary lies beyond the present ordinary supported path.',
   restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noUnverifiedActivePowerOrArmour:true,
   playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),
   disengagementSeparation:Q.make('distance','5000'),verifiedTechniqueId:'qi_strike',
   currentLearnedTechniqueLineObservation:'The actually learned First-Gate technique has an open current short-range line at this surface.',
   actualLocalTargetAndResistanceObservation:'The observed independent wild animal remains inside a witnessed bounded physical contact interface.',
   clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,
   beastAction:{force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
    reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
    individualActionCalibration:'Supported low-force animal action grounded in the local individual observed anatomy.',
    contactSurfaceObservation:'The wild animal has a physically verified short accessible natural contact interface.',
    noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
    targetTissue:{contactRegion:'Actual near-field player contact interface.',
     localCalibration:'Current source-calibrated mundane natural low-energy contact threshold of the individual.',
     lightWoundReference:Q.make('impact-work','20000')}}});
  return {intent:'qi_strike',witnessIndex:x.log.length-1};
 }
 const originalWild=structuredClone(z);
 const args=witness(z),qi=z.player.qi,mana=z.player.mana,stamina=z.player.stamina;
 const forged=structuredClone(z);delete forged.table.meridianTechniques.qi_strike;
 const snapshot=JSON.stringify(forged);A.throws(()=>Encounter.exchange(forged,args));A.equal(JSON.stringify(forged),snapshot);
 const request={requestId:'p4-p6-earned-qi-'+route,expectedRevision:Request.revision(z),operation:'exchange',args};
 const out=Request.run(z,request),saved=JSON.stringify(z);
 A.deepEqual(Request.run(z,request),out);A.equal(JSON.stringify(z),saved);
 A.equal(out.learnedTechnique.techniqueId,'qi_strike');A.equal(out.learnedTechnique.resourceSpent,3);
 A.equal(out.learnedTechnique.noPhysicalForceOrImpactEnergyInferred,true);
 A.equal(z.player.qi,qi-3);A.equal(z.player.mana,mana);A.equal(z.player.stamina,stamina-1);
 A.equal(out.tactical.elapsed.value,'4000000');
 if(route==='capability'){
  A.equal(Qi.candidateLearned(z).route,'capability');
  const modified=structuredClone(originalWild),modifiedArgs=witness(modified),Design=require('../rules/creation-design');
  modified.log[modifiedArgs.witnessIndex].details.personalVariation=personalVariation;
  const reserve=modified.player.qi,sta=modified.player.stamina,req={requestId:'p6-actual-personal-qi-001',expectedRevision:Request.revision(modified),operation:'exchange',args:modifiedArgs};
  const changed=Request.run(modified,req),committed=JSON.stringify(modified);
  A.deepEqual(Request.run(modified,req),changed);A.equal(JSON.stringify(modified),committed);
  A.equal(changed.learnedTechnique.personalVariation.mode,'impact');A.equal(changed.learnedTechnique.originalAuthoredDamage,9);
  A.equal(changed.learnedTechnique.resourceSpent,5);A.equal(modified.player.qi,reserve-5);A.equal(modified.player.stamina,sta-2);
  A.equal(changed.playerCheck.roll,out.playerCheck.roll);A.equal(changed.tactical.elapsed.value,out.tactical.elapsed.value);
  const receipt=modified.battle.tacticalActions.rows[0],src=receipt.source;
  A.equal(Qi.verifyTacticalPulse(src.result.meridianActiveCirculation,src.witness.details,src.witness.details.elapsed,3),true);
  A.equal(Design.verifyArchivedVariation(modified,receipt,modified.battle.tacticalOpening.source.started).sourceSeal,personalVariation.sourceSeal);
  const forgedVariation=structuredClone(originalWild),bad=witness(forgedVariation);forgedVariation.log[bad.witnessIndex].details.personalVariation={...personalVariation,damageDelta:90};
  const frozen=JSON.stringify(forgedVariation);A.throws(()=>Encounter.exchange(forgedVariation,bad),/witnessed exact personal strike/);A.equal(JSON.stringify(forgedVariation),frozen);
  const archived=z.battle.tacticalActions.rows.at(-1).source;
  A.equal(Qi.verifyTacticalPulse(archived.result.meridianActiveCirculation,archived.witness.details,archived.witness.details.elapsed,3),true);
  const tampered=structuredClone(originalWild);
  tampered.table.meridianQiStrikeStudy.candidateAttempts[0].source.qiAfter++;
  const a=witness(tampered),snapshot=JSON.stringify(tampered);
  A.throws(()=>Encounter.exchange(tampered,a),/altered/);A.equal(JSON.stringify(tampered),snapshot);
 }
 const changed=structuredClone(z);changed.player.qi++;
 A.throws(()=>Encounter.sceneStatus(changed),/canonical wound and RNG|reserves|Tactical actions/);
 const empty=structuredClone(trained);empty.player.qi=0;
 A.throws(()=>Qi.attackProfile(empty,'qi_strike'),/Qi/);
 // Distinct real exposed/timing conditions use this technique's one
 // original player attack check. Never let the caller select a raw DC.
 {
  const easy=structuredClone(originalWild),hard=structuredClone(originalWild);
  const easyArgs=witness(easy),hardArgs=witness(hard);
  easy.log[easyArgs.witnessIndex].details.difficultyContexts={player:{
   version:2,observation:'The actual local animal is stationary and unguarded at this already physically reachable first-Gate contact surface.',
   factors:[{axis:'target-exposure',level:'decisive-advantage',reason:'The animal remains fully exposed during the supported genuinely learned short Meridian reinforcement.'}]}};
  hard.log[hardArgs.witnessIndex].details.difficultyContexts={player:{
   version:2,observation:'The independent beast presents a moving exposed contact surface and a genuinely narrowing action window at this original location.',
   factors:[{axis:'target-exposure',level:'extreme-obstacle',reason:'The actual locally witnessed moving animal repeatedly shifts away from the small valid reinforcement impact region.'},
    {axis:'timing',level:'major-obstacle',reason:'This precise independent movement has a materially shorter supported interception interval.'}]}};
  const raw=structuredClone(hard);raw.log[hardArgs.witnessIndex].details.difficultyContexts.player.dc=35;
  const before=JSON.stringify(raw);A.throws(()=>Encounter.exchange(raw,hardArgs));A.equal(JSON.stringify(raw),before);
  const a=Encounter.exchange(easy,easyArgs),b=Encounter.exchange(hard,hardArgs);
  A.equal(a.playerCheck.roll,b.playerCheck.roll);
  if(route==='independent'){A.equal(a.playerCheck.hit,true);A.equal(b.playerCheck.hit,false);}else A.ok(!b.playerCheck.hit||a.playerCheck.hit,'higher contextual resistance cannot improve success on the same roll');
  A.equal(a.learnedTechnique.resourceSpent,3);A.equal(b.learnedTechnique.resourceSpent,3);
  A.equal(easy.player.qi,originalWild.player.qi-3);A.equal(hard.player.qi,originalWild.player.qi-3);
  console.log('P4 actual Qi Strike contextual combat PASS: '+JSON.stringify({
   sameRoll:a.playerCheck.roll,exposedHit:a.playerCheck.hit,difficultMiss:b.playerCheck.hit,
   actualQiBoth:3,noRawDC:true,oneOriginalRoll:true}));
 }
 console.log('P4 genuine Lower Gate Qi Strike actual source combat PASS: '+JSON.stringify({
  route,days:study.studyDays??null,minutes:study.elapsedMinutes??null,sourceGeneratedEncounters:attempts,roll:out.playerCheck.roll,
  hit:out.playerCheck.hit,qiSpent:out.learnedTechnique.resourceSpent,unchangedMana:true,
  oneOriginalWoundLaw:true,noInventedForce:true,requestRetryExact:true}));
}


// Candidate progression must not stop after one gate. Opening all LOWER
// meridians uses the same original one-Gate-at-a-time engine check, with
// source-audited later signatures and no fabricated superior force.
{
 const Build=require('../rules/build'),
  candidate=structuredClone(s),firstSigned=structuredClone(candidate.table.powerPhysiology.meridian.candidateFirstGate),
  initialQi=candidate.player.qi;
 let actualChecks=0,attempted=0;
 for(let required=2;required<=36;required++){
  let achieved=null;
  for(let attempt=0;attempt<85;attempt++){
   const oldMinutes=candidate.world.minutes,oldQi=candidate.player.qi;
   const r=D.gatePractice(candidate,{minutes:15});
   attempted++;actualChecks++;
   A.equal(candidate.world.minutes,oldMinutes+15);
   A.equal(candidate.player.qi,oldQi,'Gate opening never grants Qi refill');
   A.equal(r.check.dc,required===36?16:13,
    'Original Lower Gate 36 requires its real transition difficulty');
   A.equal(r.gate,required);
   if(r.opened){achieved=r;break;}
  }
  A.ok(achieved,'Each original Lower Gate must be actually opened, not time-awarded');
  A.equal(achieved.opened.number,required);
  A.equal(candidate.player.meridian.gates.length,required);
  A.deepEqual(candidate.table.powerPhysiology.meridian.candidateFirstGate,
   firstSigned,'Later Gate work cannot alter the original first Gate');
  const earned=P.permanent(candidate);
  A.equal(earned.earnedGates.length,required);
  A.deepEqual(earned.earnedGates.at(-1),achieved.opened);
  A.deepEqual(earned.relativePermille,third.relativePermille,
   'Original first-Gate D14 body envelope does not invent relative physical force from additional uncalibrated Gates');
  if(required===2){
   const forged=structuredClone(candidate);
   forged.table.powerPhysiology.meridian.candidateLowerGates[2][0].source.check.roll=1;
   A.throws(()=>P.permanent(forged),
    /Unverified original first Gate receipt|Inconsistent original Meridian check receipt/);
   const missing=structuredClone(candidate);
   delete missing.table.powerPhysiology.meridian.candidateLowerGates[2];
   A.throws(()=>P.permanent(missing),
    /Invalid first Gate evidence|Unverified original subsequent ordered Lower Gate anatomical completion/);
   const fake=structuredClone(candidate);
   fake.player.meridian.gates.push({number:3,band:'Lower',quality:'Perfect'});
   fake.table.powerPhysiology.meridian.gateRecords.push({
    number:3,band:'Lower',quality:'Perfect',day:E.day(fake)});
   A.throws(()=>P.permanent(fake),
    /Unverified original subsequent ordered Lower Gate anatomical completion|Invalid first Gate evidence/);
  }
  if(required<36)A.equal(Build.meridianProfile(3,{
    gatesP:candidate.player.meridian.gates.filter(x=>x.quality==='Perfect').length,
    gatesS:candidate.player.meridian.gates.filter(x=>x.quality==='Sound').length,
    gatesF:candidate.player.meridian.gates.filter(x=>x.quality==='Flawed').length
   }).reinforcement,null);
 }
 A.equal(candidate.player.meridian.stage,3);
 A.equal(candidate.table.powerPhysiology.meridian.gateRecords.length,36);
 A.equal(candidate.table.powerPhysiology.meridian.transitions.at(-1).gate,36);
 const earned=P.permanent(candidate),
  counts=require('../rules/meridian-shared-original-gates').verifiedGates(earned.earnedGates),
  profile=Build.meridianProfile(3,{gatesP:counts.Perfect,gatesS:counts.Sound,gatesF:counts.Flawed});
 A.deepEqual(profile.reinforcement,{magnitude:1,cost:3});
 A.equal(profile.flow,4);
 A.equal(candidate.player.qi,initialQi,'Actual Gate construction conserves present energy pool');
 // Actual earned Lower-Gate physiology qualifies for study, but the
 // Middle Gate is now independently reachable through another actual
 // original source-owned check rather than a fake rank or timer.
 // Gate 36 is a real physiological PRECONDITION, not the separately
 // taught and source-proven sustained defensive circulation.
 const Sustain=require('../rules/meridian-sustained-reinforcement'),
  C=require('../rules/core');
 A.equal(Sustain.foundation(candidate).profile.reinforcement.magnitude,1);
 A.equal(Sustain.learned(candidate),null);
 const beforeLearn=JSON.stringify(candidate);
 A.throws(()=>Sustain.combatProfile(candidate),/independently earned/);
 A.equal(JSON.stringify(candidate),beforeLearn);
 // The source-owned night restores genuinely spent Qi. Neither Gate
 // 36 nor an advanced profile may instantly refill the current reserve.
 if(candidate.player.qi<6){
  const minuteBeforeRest=candidate.world.minutes,low=candidate.player.qi;
  const rest=U.sleep(candidate,{hours:8});
  A.equal(rest.restInterrupted,false);
  A.equal(candidate.world.minutes,minuteBeforeRest+480);
  A.ok(candidate.player.qi>low);
 }
 C.event(candidate,'story',
  'The original thirty-six Lower Gates are deliberately circulated through the individual body as a witnessed first sustained defensive form, with real failure tolerance and no guaranteed mastery.',{
   origin:Sustain.WITNESS,
   actorId:candidate.player.capabilityProfile.grouped.source.actorId,
   location:candidate.world.location,techniqueId:Sustain.ID,
   originalGateStart:1,originalGateEnd:36,
   observedIndividualRoute:'All 12 mapped Primaries and the actual originally opened thirty-six Lower Gate branches carry one controlled, local, independently observed pressure circuit.',
   actualBodyPressureTolerance:'The individual actually demonstrates stable physical breathing and tendon tolerance against the current low-intensity circulating pressure.',
   actualSafetyAndReversibleFailurePlan:'A real clear safety perimeter and immediate voluntary release allow the practitioner to end a failed circulation without assuming an impossible injury-free guarantee.',
   actualUnassistedOrConsentedInstruction:true,
   noGuaranteedSuccessOrInstantCirculation:true});
 const noteIndex=candidate.log.length-1,
  initialQiForLearn=candidate.player.qi,
  initialMinuteForLearn=candidate.world.minutes,
  studied=Sustain.practice(candidate,{witnessIndex:noteIndex,minutes:15});
 A.equal(studied.learned,true);
 A.equal(studied.qiSpent,3);
 A.equal(candidate.world.minutes,initialMinuteForLearn+15);
 A.equal(candidate.player.qi,initialQiForLearn-3);
 A.equal(Sustain.learned(candidate).id,Sustain.ID);
 A.equal(Sustain.combatProfile(candidate).magnitude,1);
 A.equal(Sustain.combatProfile(candidate).qiCost,3);
 const falseLearn=structuredClone(candidate);
 falseLearn.table.meridianSustainedPractice.attempts[0].source.qiAfter++;
 A.throws(()=>Sustain.learned(falseLearn),
  /source-owned sustained-circulation attempts were altered/);
 const rankOnly=structuredClone(candidate);
 rankOnly.player.meridian.gates.splice(1);
 A.throws(()=>Sustain.combatProfile(rankOnly),
  /Lower Gate|subsequent|Meridian|Original earned first Gate anatomy/);
 // Continue the SAME genuinely trained individual through the original
 // Middle and High Gate bands, using one original check at a time.
 let highBandChecks=0;
 for(let required=37;required<=108;required++){
  let achieved=null;
  for(let attempt=0;attempt<90;attempt++){
   const minute=candidate.world.minutes,qi=candidate.player.qi,
    result=D.gatePractice(candidate,{minutes:15}),
    spec=require('../rules/meridian-shared-original-gates').gateSpec(required);
   highBandChecks++;
   A.equal(candidate.world.minutes,minute+15);
   A.equal(candidate.player.qi,qi,
    'Opening even Gate 108 changes capacity, not presently owned Qi');
   A.equal(result.actualDC,spec.actualDC);
   A.equal(result.required,spec.points);
   A.equal(result.band,spec.band);
   if(result.opened){achieved=result;break;}
  }
  A.ok(achieved,'A genuine band Gate can be reached without a wall-clock progression award');
  A.equal(achieved.opened.number,required);
  A.equal(achieved.opened.band,required<=72?'Middle':'High');
  const actual=P.permanent(candidate);
  A.equal(actual.earnedGates.length,required);
  A.deepEqual(actual.relativePermille,third.relativePermille,
   'High-Gate Qi capability does not invent absolute body force');
  A.equal(Sustain.learned(candidate).id,Sustain.ID,
   'Previously studied lower-band form remains personally learned');
  A.equal(Sustain.activeSource(candidate).sourceHash,
   Sustain.learned(candidate).gateSourceHash,
   'The original 36-Gate lesson must not be rewritten by later openings');
  if([37,72,73,108].includes(required)){
   A.equal(achieved.actualDC,required===72?19:required===108?22:
    required===73?19:16);
   if(required===72||required===108)
    A.equal(candidate.table.powerPhysiology.meridian.transitions.at(-1).gate,required);
   const forged=structuredClone(candidate);
   const first=forged.table.powerPhysiology.meridian.candidateBandGates[required][0];
   // The archived actual roll may already be 1. Ensure the tamper test
   // always changes the original source without changing its seal.
   first.source.check.roll=first.source.check.roll===1?2:1;
   A.throws(()=>P.permanent(forged),
    /Unverified original first Gate receipt|Inconsistent original Meridian check receipt/);
  }
 }
 const complete=P.permanent(candidate),finalCounts=
  require('../rules/meridian-shared-original-gates').verifiedGates(complete.earnedGates),
  finalProfile=Build.meridianProfile(3,{
   gatesP:finalCounts.Perfect,gatesS:finalCounts.Sound,gatesF:finalCounts.Flawed});
 A.equal(complete.earnedGates.length,108);
 A.deepEqual(finalProfile.reinforcement,{magnitude:2,cost:6});
 A.equal(D.seaStatus(candidate).ready,true,
  'The original Stage-IV Sea must unlock only after every genuine Gate 1–108');
 const fakeSea=structuredClone(candidate);
 const highSource=fakeSea.table.powerPhysiology.meridian.candidateBandGates[108][0];
 highSource.source.check.roll=1;
 A.equal(D.seaStatus(fakeSea).ready,false,
  'A forged High-Gate check must not cross the original Stage-IV threshold');
 const unchangedSea=JSON.stringify(fakeSea);
 A.throws(()=>D.seaWork(fakeSea,{method:'compression',minutes:15}),
  /Unverified original first Gate receipt|Inconsistent original Meridian check receipt/);
 A.equal(JSON.stringify(fakeSea),unchangedSea,
  'Unverified Stage-IV entry cannot spend an original 8 Qi or world time');
 A.equal(Sustain.combatProfile(candidate).magnitude,1,
  'Gate 108 does not automatically master a new six-Qi sustained art');
 A.equal(Sustain.combatProfile(candidate).qiCost,3);
 A.throws(()=>D.gatePractice(candidate,{minutes:15}),/All 108 Gates/,
  'The original 108-Gate structure has an actual finite final boundary');
 // Stage III-only Gate-Weave: real original 108-Gate anatomy, no Sea
 // or Web. Use a disposable branch of the actual source-born character.
 {
  const PC=require('../rules/meridian-player-circulation'),Core=require('../rules/core'),z=structuredClone(candidate),
   obs='The actual opened Lower, Middle and High passages respond to sequential pressure and controlled return without an invented connecting route.';
  const oldGates=JSON.stringify(z.player.meridian.gates),oldMax=z.player.maxQi,oldFlow=z.player.meridian.flow;
  for(let j=0;(z.player.qi<4||z.player.stamina<1)&&j<20;j++)U.sleep(z,{hours:8});
  A.ok(z.player.qi>=4&&z.player.stamina>=1);
  for(let seed=1;seed<100000;seed++)if(Core.die({rngState:seed},20)===20){z.rngState=seed;break;}
  Core.event(z,'story',obs,{origin:PC.WITNESS,actorId:z.player.capabilityProfile.grouped.source.actorId,location:z.world.location,
   application:'gate-weave',pressure:1,weaveGates:[1,37,73],actualThreeBandTransitionObservation:obs,noInventedConnectingPassage:true,
   actualCirculationObservation:obs,actualPressureLimit:obs,controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true,
   difficultyContexts:{operation:{version:2,observation:obs,factors:[{axis:'preparation',level:'major-advantage',reason:'Actual familiar prepared and quiet practice setting supports the bounded sequential return.'}]}}});
  const qi=z.player.qi,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};Core.die(rng,20);
  const result=PC.work(z,{witnessIndex:z.log.length-1});
  A.equal(result.check.success,true);A.equal(result.qiSpent,4);A.equal(z.player.qi,qi-4);A.equal(z.player.stamina,sta-1);
  A.equal(z.rngState,rng.rngState);A.equal(z.world.minutes,m+15);A.equal(z.player.meridian.stage,3);
  A.equal(JSON.stringify(z.player.meridian.gates),oldGates);A.equal(z.player.maxQi,oldMax);A.equal(z.player.meridian.flow,oldFlow);
  const roots=P.permanent(z);A.equal(roots.earnedSea,undefined);A.equal(roots.earnedWeb,undefined);
  const middle=PC.status(z).interstitials;A.equal(middle.length,1);A.equal(middle[0].after,3);A.equal(middle[0].scopes[0].degree,2);
  console.log('P6 Stage III-only Gate-Weave source-born acquisition PASS');
 }
 // Continue the same original full-Gate actor into an actual Stage IV Sea.
 const Sea=require('../rules/meridian-sea-capability');
 let seaResult=null;
 for(let i=0;i<20;i++){
  if(candidate.player.qi<12||candidate.player.stamina<2)U.sleep(candidate,{hours:8});
  const qi=candidate.player.qi,minute=candidate.world.minutes;
  const M=require('../rules/cultivation-methods'),known=M.status(candidate,{system:'meridian'}).methods.find(m=>m.target==='sea');
  const demonstrated=candidate.table.meridianSeaFormation?.candidateAttempts?.some(r=>r.source.check.success);
  if(known||demonstrated){
   const method=known??M.learn(candidate,{system:'meridian',target:'sea',order:['integrated'],name:'Retained integrated reservoir work'});
   seaResult=M.practice(candidate,{id:method.id,minutes:15});
  }else seaResult=D.seaWork(candidate,{method:'integrated',minutes:15});
  A.equal(seaResult.qiSpent,8);A.equal(candidate.world.minutes,minute+15);
  A.equal(candidate.player.qi,qi-8,'Sea formation never refills current Qi');
  if(seaResult.formed)break;
 }
 A.ok(seaResult?.formed,'Actual original Sea formation completes');
 A.equal(candidate.player.meridian.stage,4);
 const earnedSea=P.permanent(candidate).earnedSea;
 {const M=require('../rules/cultivation-methods');if(!M.status(candidate,{system:'meridian'}).methods.some(m=>m.target==='sea'))M.learn(candidate,{system:'meridian',target:'sea',order:['integrated'],name:'Retained integrated reservoir work'});
 A.equal(M.status(candidate,{system:'meridian'}).methods.find(m=>m.target==='sea').compatibleNow,false);}
 A.equal(earnedSea.rings,1);A.equal(earnedSea.profile.qi,candidate.player.meridian.stableQiLimit);
 A.deepEqual(earnedSea.profile.burst,{magnitude:3,cost:12});
 A.equal(Sustain.learned(candidate).id,Sustain.ID);
 if(candidate.player.qi<3)U.sleep(candidate,{hours:8});
 A.equal(Sustain.combatProfile(candidate).qiCost,3);
 A.equal(Sustain.full.learned(candidate),null);
 const forgedSea=structuredClone(candidate);forgedSea.player.meridian.dantianSea.density++;
 A.throws(()=>P.permanent(forgedSea),/Dantian Sea anatomy/);
 const forgedAttempt=structuredClone(candidate);forgedAttempt.table.meridianSeaFormation.candidateAttempts[0].source.qiAfter++;
 A.throws(()=>P.permanent(forgedAttempt),/Dantian Sea attempt/);
 const dry=structuredClone(candidate);dry.player.qi=0;
 A.deepEqual(P.permanent(dry),P.permanent(candidate),'Permanent Sea structure survives empty Qi reserve');
 // Original player parity: use the actual complete 108-Gate and Sea
 // chain, not a fabricated NPC anatomy or copied resource pool.
 {
 const PC=require('../rules/meridian-player-circulation'),Rules=require('../rules'),Core=require('../rules/core'),Crypto=require('node:crypto'),
  z=structuredClone(candidate),prose='Actual bounded circulation is witnessed through the original opened passage, controlled pressure and voluntary return.';
 const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const formation=JSON.stringify(z.player.meridian.dantianSea),gates=JSON.stringify(z.player.meridian.gates),
  capacity=z.player.maxQi,flow=z.player.meridian.flow,known=JSON.stringify(z.table.meridianTechniques);
 const support={operation:{version:2,observation:prose,factors:[{axis:'preparation',level:'major-advantage',reason:'A genuinely prepared and familiar private exercise setting supports the same bounded pressure return.'}]}};
 const changed={operation:{...support.operation,factors:[...support.operation.factors,{axis:'precision',level:'minor-obstacle',reason:'A finer observed pressure-return tolerance challenges the original exercise.'},{axis:'timing',level:'minor-advantage',reason:'The observed uninterrupted period supports the same voluntary return.'}]}};
 const form=(sequence,independent=false)=>({pressureSequence:sequence,actualPressureTransitionObservation:prose,unassistedPressureTransitions:true,noAdditionalAnatomyOrExternalOutput:true,...(independent?{independentlyDesignedPressureSequence:true,actualIndependentPressureDesignObservation:prose}:{})});
 function fund(cost,sta=1){for(let j=0;(z.player.qi<cost||z.player.stamina<sta)&&j<20;j++)U.sleep(z,{hours:8});A.ok(z.player.qi>=cost&&z.player.stamina>=sta);}
 function witness(application,pressure,extra={}){
  Core.event(z,'story',prose,{origin:PC.WITNESS,actorId:z.player.capabilityProfile.grouped.source.actorId,location:z.world.location,
   application,pressure,...(application==='gate'?{gate:1}:application==='sea'?{seaFormationSeal:earnedSea.sourceSeal,actualReservoirDrawAndReturnObservation:prose,noNewQiOrReserveExpansion:true}:{}),
   actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,
   difficultyContexts:support,...extra});return {witnessIndex:z.log.length-1};
 }
 function act(kind,pressure,extra={},saved=0){
  const cost=(extra.pressureSequence?.reduce((a,b)=>a+b,0)??pressure)+1-saved;fund(cost);
  // Select a deterministic test seed, then run the actual original check.
  for(let seed=1;seed<100000;seed++){if(Core.die({rngState:seed},20)===20){z.rngState=seed;break;}}
  const args=witness(kind,pressure,extra),q=z.player.qi,sta=z.player.stamina,minute=z.world.minutes,rng={rngState:z.rngState};Core.die(rng,20);
  const out=PC.work(z,args);
  A.equal(out.check.success,true);A.equal(out.qiSpent,cost);A.equal(z.player.qi,q-cost);
  A.equal(z.player.stamina,sta-1);A.equal(z.table.combatants.player.stamina,z.player.stamina);
  A.equal(z.world.minutes,minute+15);A.equal(z.rngState,rng.rngState);
  const now=PC.status(z).profiles.find(x=>x.scope.application===kind);
  A.deepEqual(now,out.mastery);return out;
 }
 // Separate authentic Sea/Gate branch: direct multi-return exercise is
 // not a new rank, and must pay the complete circulated pressure.
 const initial=structuredClone(z);
 const compound={...form([1,2,1,3,2,1]),compoundReturnDemonstration:true,actualDistinctReturnCountertests:prose};
 const direct=act('gate',3,compound);A.equal(direct.check.degree,'exceptional');A.equal(direct.mastery.degree,6);
 A.equal(direct.qiSpent,11);A.equal(direct.mastery.currentlyApplicable,true);A.equal(direct.mastery.verifiedPressure,3);
 A.equal(act('gate',3,form([1,3,2,3,1]),1).mastery.degree,7);
 const invalidCompound=witness('gate',3,{...compound,pressureSequence:[1,2,3,2,3,1]}),invalidBefore=JSON.stringify(z);
 A.throws(()=>PC.work(z,invalidCompound),/Bounded/);A.equal(JSON.stringify(z),invalidBefore);
 // Re-enter the untouched source-born test branch for original sequence.
 for(const k of Object.keys(z))delete z[k];Object.assign(z,initial);
 for(const kind of ['gate','sea']){
  A.equal(act(kind,1).mastery.degree,2);A.equal(act(kind,2).mastery.degree,5);
  A.equal(act(kind,2,form([1,2,1]),1).mastery.degree,6);
  A.equal(act(kind,3,form([1,3,2,3,1])).mastery.degree,7);
  const design=form([1,2,1,3,2,1],true);
  A.equal(act(kind,3,design,1).mastery.degree,8);
  A.equal(act(kind,3,{...design,difficultyContexts:changed},1).mastery.degree,9);
 }
 A.equal(JSON.stringify(z.player.meridian.gates),gates);A.equal(JSON.stringify(z.player.meridian.dantianSea),formation);
 A.equal(z.player.maxQi,capacity);A.equal(z.player.meridian.flow,flow);A.equal(JSON.stringify(z.table.meridianTechniques),known);
 fund(3);const bad=witness('sea',1,{seaFormationSeal:'invented'}),before=JSON.stringify(z);
 A.throws(()=>PC.work(z,bad),/Bounded/);A.equal(JSON.stringify(z),before);
 const altered=structuredClone(z),last=altered.table.meridianStructuralCirculation.at(-1);
 last.source.qiAfter++;last.seal=digest(last.source);A.throws(()=>P.permanent(altered),/resource proof differs/);
 A.equal(PC.status(z).profiles.length,2);
 console.log('P6 actual full-Gate and Sea player scoped mastery through IX PASS');

 // Only one of the two original acquisition trajectories needs the full
 // additional Stage V chain. Use the same source-born 108 Gates and Sea.
 {
  const WebOwner=require('../rules/meridian-living-anatomy'),WebCap=require('../rules/meridian-web-capability');
  const seed20=()=>{for(let n=1;n<100000;n++)if(Core.die({rngState:n},20)===20){z.rngState=n;return;}A.fail('No deterministic test seed');};
  const actorId=z.player.capabilityProfile.grouped.source.actorId;
  const scene=(origin,details)=>{Core.event(z,'story',prose,{origin,actorId,location:z.world.location,...details});return z.log.length-1;};
  const routes=[
   {id:'scoped_lower',segments:[{kind:'extraordinary',number:1}],gates:[1,2]},
   {id:'scoped_middle',segments:[{kind:'major',number:1}],gates:[2,3]},
   {id:'scoped_return',segments:[{kind:'minor',number:1}],gates:[3,1]}
  ];
  for(const {id,segments,gates:routeGates} of routes){
   const candidateRoute={name:id,principle:prose,interference:prose,pressureRisk:prose,treatmentPath:prose,load:1,segments,gates:routeGates,dantian:'lower'};
   const i=scene(WebOwner.MAP,{routeId:id,subject:'original-individual-meridian-anatomy',seaFormationSeal:earnedSea.sourceSeal,candidateRoute,noInventedAnatomyOrAutomaticIntegration:true});
   A.equal(WebOwner.mapRoute(z,{id,...candidateRoute,witnessIndex:i}).mapped,true);
   let completed=false;
   for(let j=0;j<8&&!completed;j++){
    fund(3,2);seed20();const q=z.player.qi,sta=z.player.stamina,m=z.world.minutes;
    const out=WebOwner.work(z,{routeId:id,minutes:15});
    A.equal(out.check.success,true);A.equal(z.player.qi,q-3);A.equal(z.player.stamina,sta-2);A.equal(z.world.minutes,m+15);
    completed=out.completed;
   }
   A.equal(completed,true,'Every mapped route must actually be integrated');
  }
  fund(9,3);seed20();
  const wi=scene(WebOwner.TRANSITION,{routeIds:routes.map(x=>x.id).sort(),seaFormationSeal:earnedSea.sourceSeal,returnFlow:prose,stressResponse:prose,physicalBasis:prose});
  const beforeWeb=z.player.qi,web=WebOwner.completeWeb(z,{witnessIndex:wi,minutes:30});
  A.equal(web.formed,true);A.equal(z.player.qi,beforeWeb-9);A.equal(z.player.meridian.stage,5);
  const earnedWeb=P.permanent(z).earnedWeb,webSeal=earnedWeb.formed.sourceSeal;
  const legs=[{routeId:'scoped_lower',enterGate:1,exitGate:2},{routeId:'scoped_middle',enterGate:2,exitGate:3},{routeId:'scoped_return',enterGate:3,exitGate:1}];
  A.equal(WebCap.circuitProof(z,earnedWeb,legs).legs.length,3);
  const cap=z.player.maxQi,webFlow=z.player.meridian.flow,network=JSON.stringify(z.table.powerPhysiology.meridian.advancedNetwork);
  const local={routeId:'scoped_lower'},circuit={circuitLegs:legs,actualConnectedReturnObservation:prose,noParallelFlowOrNewPassage:true};
  function practice(kind,pressure,scope,pattern={},saved=0){
   const traversals=['circuit','synthesis','gate-weave'].includes(kind)?legs.length:1,cost=(pattern.pressureSequence?.reduce((a,b)=>a+b,0)??pressure)*traversals+1-saved;
   fund(cost);seed20();const args=witness(kind,pressure,{...scope,...pattern}),q=z.player.qi,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};Core.die(rng,20);
   const out=PC.work(z,args);
   A.equal(out.check.success,true);A.equal(out.qiSpent,cost);A.equal(z.player.qi,q-cost);
   A.equal(z.player.stamina,sta-1);A.equal(z.table.combatants.player.stamina,z.player.stamina);A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
   A.equal(out.noStageOrTechnique,true);return out.mastery;
  }
  // Original Gate and Sea mastery cannot be applied to a newly formed route.
  for(const [kind,scope] of [['route',local],['circuit',circuit]]){
   A.equal(practice(kind,1,scope).degree,2);A.equal(practice(kind,2,scope).degree,5);
   A.equal(practice(kind,2,scope,form([1,2,1]),1).degree,6);
   A.equal(practice(kind,3,scope,form([1,3,2,3,1])).degree,7);
   const design=form([1,2,1,3,2,1],true);
   A.equal(practice(kind,3,scope,design,1).degree,8);
   A.equal(practice(kind,3,scope,{...design,difficultyContexts:changed},1).degree,9);
  }
  const weave={weaveGates:[1,37,73],actualThreeBandTransitionObservation:prose,noInventedConnectingPassage:true};
  const synthesis={...circuit,actualNetworkSynthesisObservation:prose,noNewNetworkOrReserve:true};
  for(const [kind,scope] of [['gate-weave',weave],['synthesis',synthesis]]){
   const initial=PC.status(z);
   A.equal(initial.profiles.some(x=>x.scope.application===kind),false);
   A.equal(practice(kind,1,scope).degree,2);A.equal(practice(kind,2,scope).degree,5);
   A.equal(practice(kind,2,scope,form([1,2,1]),1).degree,6);
   A.equal(practice(kind,3,scope,form([1,3,2,3,1])).degree,7);
   const design=form([1,2,1,3,2,1],true);
   A.equal(practice(kind,3,scope,design,1).degree,8);
   A.equal(practice(kind,3,scope,{...design,difficultyContexts:changed},1).degree,9);
  }
  const earnedMiddle=PC.status(z).interstitials;
  A.deepEqual(earnedMiddle.map(x=>x.after),[3,5]);
  A.equal(earnedMiddle[0].scopes[0].scope.sourceSeals.length,108);
  A.ok(earnedMiddle.every(x=>x.scopes[0].degree===9));
  const wrongWeave=witness('gate-weave',1,{...weave,weaveGates:[1,2,73]}),wrongWeaveBefore=JSON.stringify(z);
  A.throws(()=>PC.work(z,wrongWeave),/Bounded/);A.equal(JSON.stringify(z),wrongWeaveBefore);
  const wrongSynth=witness('synthesis',1,{...synthesis,noNewNetworkOrReserve:false}),wrongSynthBefore=JSON.stringify(z);
  A.throws(()=>PC.work(z,wrongSynth),/Bounded/);A.equal(JSON.stringify(z),wrongSynthBefore);
  const statuses=PC.status(z).profiles;
  A.equal(statuses.length,6);A.ok(statuses.every(x=>x.degree===9));
  // Same directed circuit rotated to a different start is one scope,
  // not a way to create a second independent mastery record.
  const rotated={...circuit,circuitLegs:[...legs.slice(1),legs[0]]};
  A.equal(practice('circuit',1,rotated,{},1).degree,9);
  A.equal(PC.status(z).profiles.length,6);
  fund(10);
  const broken=structuredClone(legs);broken[1].exitGate=4;
  const badCircuit=witness('circuit',1,{...circuit,circuitLegs:broken}),before=JSON.stringify(z);
  A.throws(()=>PC.work(z,badCircuit),/directed circuit/);A.equal(JSON.stringify(z),before);
  const dry=structuredClone(z);dry.player.qi=0;
  const badResource=witness('route',1,local);
  // Reuse the current valid witness on the otherwise identical dry copy.
  dry.log=structuredClone(z.log);const dryWithWitness=JSON.stringify(dry);
  A.throws(()=>PC.work(dry,badResource),/sufficient actual Qi/);A.equal(JSON.stringify(dry),dryWithWitness);
  A.equal(P.permanent(z).earnedWeb.formed.sourceSeal,webSeal);
  A.equal(JSON.stringify(z.table.powerPhysiology.meridian.advancedNetwork),network);
  A.equal(z.player.maxQi,cap);A.equal(z.player.meridian.flow,webFlow);
  A.equal(JSON.stringify(z.player.meridian.gates),gates);A.equal(JSON.stringify(z.player.meridian.dantianSea),formation);
  A.equal(JSON.stringify(z.table.meridianTechniques),known);
  console.log('P6 actual player connected Web and circuit scoped mastery through IX: route, directed return, rotated identity, exact expenditure and atomic rejection PASS');

  // Continue the original player into VI–IX via their actual formation
  // owners. The high Constitution is a controlled test precondition,
  // not an earned body enhancement or a natural progression claim.
  z.player.attributes.con=30;
  const Adv=require('../rules/meridian-shared-original-advanced'),
   Intent=require('../rules/meridian-living-intent'),Phys=require('../rules/meridian-physique-integration'),
   Domain=require('../rules/meridian-living-domain'),DCap=require('../rules/meridian-domain-capability'),
   Constitution=require('../rules/meridian-transcendent-constitution'),CCap=require('../rules/meridian-constitution-capability');
  const routeId=local.routeId,intentId='scoped_intent',tissueId='scoped_tissue',domainId='scoped_domain',constitutionId='scoped_constitution',
   tissueKey='muscle:left-arm',radius=3,net=()=>z.table.powerPhysiology.meridian.advancedNetwork;
  const paid=(stage,kind,fn)=>{
   const minutes=kind==='form'?30:15,law=Adv.law(stage,{kind,load:1,radius,stability:z.player.meridian.stability,minutes});
   fund(law.qiSpent,law.staminaSpent);seed20();
   const qi=z.player.qi,stamina=z.player.stamina,minute=z.world.minutes,rng={rngState:z.rngState};Core.die(rng,20);
   const out=fn(minutes);
   A.equal(out.check.success,true);A.equal(z.player.qi,qi-law.qiSpent);A.equal(z.player.stamina,stamina-law.staminaSpent);
   A.equal(z.table.combatants.player.stamina,z.player.stamina);A.equal(z.world.minutes,minute+minutes);A.equal(z.rngState,rng.rngState);
   return out;
  };
  const earnFormation=(stage,record,owner,practiceMethod,formMethod,makeWitness,id)=>{
   for(let j=0;j<8&&record().points<Adv.POINTS[stage];j++)
    paid(stage,'practice',minutes=>owner[practiceMethod](z,{id,witnessIndex:makeWitness(false),minutes}));
   A.equal(record().points,Adv.POINTS[stage]);
   A.equal(paid(stage,'form',minutes=>owner[formMethod](z,{id,witnessIndex:makeWitness(true),minutes})).formed,true);
   A.equal(z.player.meridian.stage,stage);
  };
  const intentForm={name:'Voluntary return',movement:prose,principle:prose,automaticSignal:prose,limit:prose,interference:prose};
  A.equal(Intent.map(z,{id:intentId,routeId,...intentForm,witnessIndex:scene(Intent.OBSERVE,{intentId,routeId,webFormationSeal:webSeal,intentForm,
   observedResponse:prose,trainingOrigin:prose,noAutomaticMindDamageOrTechnique:true})}).mapped,true);
  earnFormation(6,()=>net().intentForms[intentId],Intent,'practice','embody',formed=>scene(formed?Intent.EMBODY:Intent.PRACTICE,{intentId,routeId,
   formSeal:net().intentForms[intentId].seal,noAutomaticMindDamageOrTechnique:true,bodilyFeedback:prose,voluntaryAction:prose,
   responseWithoutPrompt:prose,controllableStop:prose,pressureCountertest:prose,noUnboundedAutomaticAction:true}),intentId);
  const intent=P.permanent(z).earnedIntent.formed;
  const tissueInterface={tissue:'Existing left arm muscle',existingAnatomy:prose,organResponse:prose,adaptationMethod:prose,metabolicCost:prose,injuryRisk:prose,limit:prose};
  A.equal(Phys.register(z,{id:tissueId,routeId,intentId,...tissueInterface,witnessIndex:scene(Phys.OBSERVE,{interfaceId:tissueId,routeId,intentId,
   intentFormationSeal:intent.sourceSeal,tissueInterface,anatomySource:{kind:'ordinary',tissueKey},examination:prose,tissueResponse:prose,
   actualExistingTissueAndRouteCompatibility:true,noNewTraitOrganOrExternalConduit:true})}).registered,true);
  earnFormation(7,()=>net().tissueInterfaces[tissueId],Phys,'work','finish',formed=>scene(formed?Phys.EMBODY:Phys.PRACTICE,{interfaceId:tissueId,routeId,
   interfaceSeal:net().tissueInterfaces[tissueId].seal,noNewTraitOrganOrExternalConduit:true,adaptation:prose,welfareCountertest:prose,
   crossBodyResponse:prose,materialCost:prose,failureBoundary:prose,actualSustainedWholeBodyReturnFlow:true}),tissueId);
  const physique=P.permanent(z).earnedPhysique.formed;

  const Resonance=require('../rules/meridian-physique-capability');
  const resonanceDetails={physiqueSeal:physique.sourceSeal,interfaceSeal:physique.interfaceSeal,routeId,tissue:tissueKey,
   actualResonantReturnObservation:prose,actualTissueFeedbackObservation:prose,actualVoluntaryStopObservation:prose,actualPressureBoundaryObservation:prose,
   noNewTraitOrWholeBodyPower:true,noHealingOrImmortalityClaim:true};
  const resonanceWitness=(x,override={})=>{
   Core.event(x,'story',prose,{origin:Resonance.RESONANCE_WITNESS,actorId:x.player.capabilityProfile.grouped.source.actorId,
    location:x.world.location,...resonanceDetails,...override});
   return {witnessIndex:x.log.length-1};
  };
  const resonanceScope={routeId,tissue:tissueKey,advancedFormationSeal:physique.sourceSeal,resonanceSeal:'invented',
   actualAdvancedControlObservation:prose,noNewStructureOrExternalEffect:true,actualLivingTissueResponseObservation:prose,
   noTissueGrowthOrHealing:true,actualResonantReturnObservation:prose};
  fund(4,3);
  const unearned=witness('resonance',1,resonanceScope),unearnedBefore=JSON.stringify(z);
  A.throws(()=>PC.work(z,unearned),/Bounded/);A.equal(JSON.stringify(z),unearnedBefore);
  const badResonance=resonanceWitness(z,{tissue:'invented'}),badResonanceBefore=JSON.stringify(z);
  A.throws(()=>Resonance.resonanceWork(z,badResonance),/resonance witness/);A.equal(JSON.stringify(z),badResonanceBefore);
  // Independently controlled negative branch retains the paid failure;
  // it does not replace the original successful trajectory or reroll it.
  const failedResonance=structuredClone(z);failedResonance.player.attributes.con=10;failedResonance.player.skills.cultivation.rank=0;
  for(let n=1;n<100000;n++)if(Core.die({rngState:n},20)===1){failedResonance.rngState=n;break;}
  const failedQi=failedResonance.player.qi,failedSta=failedResonance.player.stamina,failedMinute=failedResonance.world.minutes,
   failedStability=failedResonance.player.meridian.stability;
  const failed=Resonance.resonanceWork(failedResonance,resonanceWitness(failedResonance));
  A.equal(failed.earned,false);A.equal(failed.check.degree,'severe failure');A.equal(failedResonance.player.qi,failedQi-4);
  A.equal(failedResonance.player.stamina,failedSta-3);A.equal(failedResonance.world.minutes,failedMinute+60);
  A.equal(failedResonance.player.meridian.stability,failedStability-2);
  A.equal(P.permanent(failedResonance).earnedPhysique.resonance,undefined);
  fund(4,3);seed20();
  const resonanceQi=z.player.qi,resonanceSta=z.player.stamina,resonanceMinute=z.world.minutes,
   resonanceMax=z.player.maxQi,resonanceFlow=z.player.meridian.flow,resonanceNetwork=JSON.stringify(net()),resonanceRng={rngState:z.rngState};
  Core.die(resonanceRng,20);
  const earnedResonance=Resonance.resonanceWork(z,resonanceWitness(z));
  A.equal(earnedResonance.earned,true);A.equal(z.player.qi,resonanceQi-4);A.equal(z.player.stamina,resonanceSta-3);
  A.equal(z.table.combatants.player.stamina,z.player.stamina);A.equal(z.world.minutes,resonanceMinute+60);A.equal(z.rngState,resonanceRng.rngState);
  A.equal(z.player.meridian.stage,7);A.equal(z.player.maxQi,resonanceMax);A.equal(z.player.meridian.flow,resonanceFlow);
  A.equal(JSON.stringify(net()),resonanceNetwork);
  const resonance=P.permanent(z).earnedPhysique.resonance;
  A.equal(resonance.completedMinute,resonanceMinute+60);A.equal(resonance.tissue,tissueKey);A.deepEqual(Phys.status(z).constitutionalResonance,resonance);
  const repeated=resonanceWitness(z),repeatBefore=JSON.stringify(z);
  A.throws(()=>Resonance.resonanceWork(z,repeated),/already earned resonance/);A.equal(JSON.stringify(z),repeatBefore);
  const alteredResonance=structuredClone(z),rr=alteredResonance.table.meridianConstitutionalResonance.at(-1);
  rr.source.candidate.qiAfter++;rr.seal=digest(rr.source);
  A.throws(()=>P.permanent(alteredResonance),/resource or pressure/);
  console.log('P6 original player Constitutional Resonance: one paid demonstration, actual separate failure, no duplicate or free capacity PASS');

  // A genuine restrictive phenotype must not be overridden for the test.
  // Stage VIII/IX require an actual eligible external conduit.
  const phenotype=require('../rules/character').candidatePhenotype(z);
  const domainAllowed=require('../rules/congenital-phenotype').externalConduit(phenotype,'ordinary-external-qi').allowed;
  let domain=null,constitution=null;
  if(domainAllowed){
   const domainPlan={name:'Bounded return field',principle:prose,environment:prose,counter:prose,collapse:prose,limit:prose,radius};
   const domainRoot=()=>{const root=P.permanent(z);return DCap.root(z,root.earnedWeb,root.earnedPhysique,routeId,tissueId,z.world.minutes);};
   const domainWitness=(origin,details)=>scene(origin,{domainId,routeId,tissueId,biome:DCap.environment(z,z.world.location).biome,
    domainRootHash:digest(domainRoot()),radiusMetres:radius,noControlOfOtherBeingsOrAutomaticDamage:true,...details});
   A.equal(Domain.map(z,{id:domainId,routeId,tissueId,...domainPlan,witnessIndex:domainWitness(Domain.MAP,{domainPlan,physicalMeasurement:prose,environmentSupport:prose})}).mapped,true);
   earnFormation(8,()=>net().domainPlans[domainId],Domain,'practice','form',formed=>domainWitness(formed?Domain.FORM:Domain.PRACTICE,
    {planSeal:net().domainPlans[domainId].seal,counterPressure:prose,observedCollapse:prose,environmentCounter:prose,measuredBoundary:prose}),domainId);
   domain=P.permanent(z).earnedDomain.formed;
   const constitutionPlan={name:'Individual return metabolism',physicalTransformation:prose,metabolicLimit:prose,maintenance:prose,
    injuryBoundary:prose,individualConsequence:prose,lifespanLimit:prose};
   const constitutionRoot=()=>CCap.root(P.permanent(z).earnedDomain,domainId,tissueId);
   const constitutionWitness=(origin,details)=>scene(origin,{constitutionId,constitutionRootHash:digest(constitutionRoot()),...details});
   A.equal(Constitution.map(z,{id:constitutionId,domainId,tissueId,...constitutionPlan,witnessIndex:constitutionWitness(Constitution.OBSERVE,
    {constitutionPlan,examinedAlteration:prose,independentLimit:prose,metabolicBurden:prose})}).mapped,true);
   earnFormation(9,()=>net().constitutions[constitutionId],Constitution,'practice','form',formed=>constitutionWitness(formed?Constitution.FORM:Constitution.PRACTICE,
    {planSeal:net().constitutions[constitutionId].seal,noAutomaticImmortalityOrEvolution:true,tissueChange:prose,metabolicCost:prose,
     sustainedPhysiology:prose,counterEvidence:prose,observedTradeoff:prose}),constitutionId);
   constitution=P.permanent(z).earnedConstitution.formed;
  }else{
   console.log('P6 actual player phenotype forbids ordinary external Qi: VIII/IX positive acceptance remains outstanding for an eligible independent fixture');
  }
  const advancedScopes=[
   ['intent',6,intent,{actualIntentContinuityObservation:prose,noSeparateIntentProjection:true}],
   ['physique',7,physique,{tissue:tissueKey,actualLivingTissueResponseObservation:prose,noTissueGrowthOrHealing:true}],
   ['resonance',7,physique,{tissue:tissueKey,actualLivingTissueResponseObservation:prose,noTissueGrowthOrHealing:true,resonanceSeal:resonance.sourceSeal,actualResonantReturnObservation:prose}],
   ...(domain?[['domain',8,domain,{radiusMetres:radius,environment:domain.environment,actualBoundaryStabilityObservation:prose,noPeopleTerritoryOrEnvironmentControlled:true}]]:[]),
   ...(constitution?[['constitution',9,constitution,{constitutionPlanSeal:constitution.planSeal,actualMetabolicRegulationObservation:prose,noHealingOrImmortalityClaim:true}]]:[])
  ];
  const originalNetwork=JSON.stringify(net()),originalCapacity=z.player.maxQi,originalFlow=z.player.meridian.flow,
   originalEvolution=JSON.stringify(z.player.humanEvolution),originalStage=z.player.meridian.stage;
  for(const [kind,stage,formation,details] of advancedScopes){
   const scope={routeId,advancedFormationSeal:formation.sourceSeal,actualAdvancedControlObservation:prose,noNewStructureOrExternalEffect:true,...details};
   const law=Adv.law(stage,{kind:'practice',load:1,radius,stability:formation.formationStability,minutes:15});
   function advance(pressure,pattern={},saved=0){
    const load=pattern.pressureSequence?.reduce((a,b)=>a+b,0)??pressure,cost=load+law.qiSpent-saved;
    fund(cost,law.staminaSpent);seed20();
    const args=witness(kind,pressure,{...scope,...pattern}),qi=z.player.qi,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};Core.die(rng,20);
    const result=PC.work(z,args);
    A.equal(result.check.success,true);A.equal(result.qiSpent,cost);A.equal(result.staminaSpent,law.staminaSpent);
    A.equal(z.player.qi,qi-cost);A.equal(z.player.stamina,sta-law.staminaSpent);A.equal(z.table.combatants.player.stamina,z.player.stamina);
    A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);A.equal(result.noStageOrTechnique,true);
    A.equal(result.mastery.scope.attribute,law.attribute);A.equal(result.mastery.scope.baseDC,law.dc);
    return result.mastery.degree;
   }
   A.equal(advance(1),2);A.equal(advance(2),5);A.equal(advance(2,form([1,2,1]),1),6);
   A.equal(advance(3,form([1,3,2,3,1])),7);
   const design=form([1,2,1,3,2,1],true);
   A.equal(advance(3,design,1),8);A.equal(advance(3,{...design,difficultyContexts:changed},1),9);
   const wrong={...scope,advancedFormationSeal:'invented'};
   const args=witness(kind,1,wrong),before=JSON.stringify(z);
   A.throws(()=>PC.work(z,args),/Bounded/);A.equal(JSON.stringify(z),before);
   console.log('P6 source-born advanced player structural '+kind+' degree IX: genuine formation, original paid exercise, one check and no free effect PASS');
  }
  A.equal(PC.status(z).profiles.length,6+advancedScopes.length);
  A.deepEqual(PC.status(z).interstitials.map(x=>x.after),[3,5,7]);
  const ranked=require('../rules/rank-depth').status(z).systems.meridian;
  A.ok(ranked.additionalMiddleStages.every(x=>x.attained));A.equal(ranked.expandedLadderWaypoints,12);
  const beforeOverview=JSON.stringify(z),overview=require('../rules/power-overview').read(z).meridian;A.deepEqual(overview.intermediateStages,PC.status(z).interstitials);A.equal(JSON.stringify(z),beforeOverview);
  A.equal(ranked.earnedStage,domainAllowed?9:7);A.equal(z.player.meridian.gates.length,108);
  const wrongRite=structuredClone(z),rite=wrongRite.table.powerPhysiology.meridian.candidateRites[1];rite.source.started=rite.source.preparation[0].source.started;rite.seal=digest(rite.source);A.throws(()=>P.permanent(wrongRite),/Meridian preparation receipt|Invalid original Meridian rite/);
  const full=P.permanent(z);A.equal(full.candidateIntrinsicReference.modelledOnly,true);A.equal(full.candidateIntrinsicReference.independentOfCurrentQi,true);
  console.log('P6 verified connected Meridian stages '+ranked.earnedStage+'/9 and bridges '+ranked.additionalMiddleStages.filter(x=>x.attained).length+'/3; actual 108 Gates, intrinsic source replay and common progression view PASS');
  A.ok(PC.status(z).profiles.every(x=>x.degree===9));
  A.equal(JSON.stringify(net()),originalNetwork);A.equal(z.player.maxQi,originalCapacity);A.equal(z.player.meridian.flow,originalFlow);
  A.equal(z.player.meridian.stage,originalStage);A.equal(JSON.stringify(z.player.humanEvolution),originalEvolution);
  A.equal(JSON.stringify(z.table.meridianTechniques),known);
  // Earned IX is historical; present body, site and reserves decide whether
  // the next bounded exercise is available. Status must be read-only.
  const liveBefore=JSON.stringify(z),live=PC.status(z);A.equal(JSON.stringify(z),liveBefore);
  A.equal(live.availability.length,live.profiles.length);
  const exhaustedNow=structuredClone(z);exhaustedNow.player.qi=0;
  const exhaustedStatus=PC.status(exhaustedNow);
  A.deepEqual(exhaustedStatus.profiles,live.profiles);
  A.ok(exhaustedStatus.availability.every(x=>!x.canAttempt&&x.anatomyReady));
  const injuredNow=structuredClone(z);injuredNow.table.combatants.player.wounds[0]=1;
  const injuredStatus=PC.status(injuredNow);
  A.deepEqual(injuredStatus.profiles,live.profiles);
  A.ok(injuredStatus.availability.every(x=>!x.bodyReady&&!x.canAttempt));
  if(domain){
   const displaced=structuredClone(z);displaced.world.location=z.world.location==='forest'?'crossing':'forest';
   const remote=PC.status(displaced);
   A.deepEqual(remote.profiles,live.profiles);
   A.equal(remote.availability.find(x=>x.application==='domain').anatomyReady,false);
   A.equal(remote.availability.find(x=>x.application==='domain').canAttempt,false);
   A.equal(remote.availability.find(x=>x.application==='intent').anatomyReady,true);
  }
  fund(3);
  const ambiguous=witness('gate',1,{routeId}),ambiguityBefore=JSON.stringify(z);
  A.throws(()=>PC.work(z,ambiguous),/One original structural circulation scope/);
  A.equal(JSON.stringify(z),ambiguityBefore);
  const wrongScope=structuredClone(z),receipt=wrongScope.table.meridianStructuralCirculation.at(-1);
  receipt.source.scope.sourceSeals[0]='invented';receipt.seal=digest(receipt.source);
  A.throws(()=>P.permanent(wrongScope),/anatomy or resource proof differs/);

 }

 }
 console.log('Actual Stage IV original Sea: '+JSON.stringify(earnedSea));
 console.log('P2 authentic Middle and High Gates through all 108: '+JSON.stringify({
  realBandChecks:highBandChecks,
  highestIndividuallyVerifiedGate:complete.earnedGates.at(-1).number,
  original108GateReinforcement:finalProfile.reinforcement,
  stillLearnedFirstTier:Sustain.combatProfile(candidate).magnitude
 }));
 console.log('P2 original individual Lower Gates 2–36 reached through real Gate rolls: '+JSON.stringify({
  gates:earned.earnedGates.length,checks:actualChecks,attempts:attempted,
  profile:profile.reinforcement,transitionGate:36,originalFirstGateUnchanged:true
 }));
}

console.log('P2 first Gate after genuinely earned rites: '+(gateAttempts+1)+' actual attempts; '+JSON.stringify(third.relativePermille));
console.log('P2 actual early Meridian PASS: '+foundationSessions+' foundation and '+awakeningSessions+ ' awakening sessions; '+(f.failed+a.failed)+' legitimate failed rites retained; both genuine successful rites, relative physiology and empty reserve preservation; score '+profile.score+'; '+JSON.stringify(second.relativePermille));
