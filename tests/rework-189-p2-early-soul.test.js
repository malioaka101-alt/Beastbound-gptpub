'use strict';
// Genuine original Phase I practice and rite from a fresh isolated actor.
// Mundane competence is a controlled precondition, not an earned skill.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/soul-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_soul_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const baseline=P.permanent(s);A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
const check=C.resolvedCheck(18,20,14);
const first=P.response(s,'phase1','self-awareness',0,check,{selfPerception:0,selfStability:0});
A.ok(first.facets.selfPerception>0);A.equal(first.facets.selfStability,0);
const ward=P.response(s,'phase1','identity-ward',first.next,check,first.facets);
A.equal(ward.facets.selfPerception,first.facets.selfPerception);A.ok(ward.facets.selfStability>0);
A.throws(()=>P.response(s,'phase1','read-mind',0,check,{selfPerception:0,selfStability:0}),/Original Soul preparation/);
function session(method){
 if(s.player.stamina<=1)U.sleep(s,{hours:8});
 const minute=s.world.minutes,stock=s.player.stamina;
 const out=D.practice(s,{system:'soul',method,minutes:15});
 A.equal(out.target,'phase1');A.equal(s.world.minutes,minute+15);A.equal(s.player.stamina,stock-1);
 A.equal(out.check.modifier,20);A.equal(out.capabilityResponse.next/1000,out.progress);
 A.deepEqual(P.permanent(s),baseline,'preparation is not spiritual awakening');
 return out;
}
let sessions=0,failed=0;
function prepare(){
 // Repeated practical introspection alone cannot establish stable resonance.
 for(let i=0;i<120;i++){
  const out=session('self-awareness');sessions++;
  if(out.capabilityResponse.facets.selfPerception===50000)break;
 }
 const r=s.table.disciplineTraining.soul,prep=P.preparation(s,r,'phase1');
 A.equal(prep.facets.selfPerception,50000);A.ok(prep.facets.selfStability<50000);
 A.equal(prep.ready,false);
 const stopped=JSON.stringify(s);
 A.throws(()=>D.breakthrough(s,{system:'soul'}),/Original Soul preparation is incomplete/);
 A.equal(JSON.stringify(s),stopped);
 // Resonance is a valid alternative to identity-ward practice.
 for(let i=0;i<120;i++){
  session('resonance');sessions++;
  if(P.preparation(s,r,'phase1').ready)return;
 }
 A.fail('Real self-resonance work must reach readiness');
}
prepare();
const damaged=structuredClone(s);
damaged.table.disciplineTraining.soul.candidateSessions[0].source.response.facets.selfPerception++;
A.throws(()=>P.preparation(damaged,damaged.table.disciplineTraining.soul,'phase1'),/Unverified original Soul preparation/);
let achieved=false;
for(let i=0;i<12;i++){
 const minute=s.world.minutes,stock=s.player.soul.reserve??0;
 const out=D.breakthrough(s,{system:'soul',insightSpent:Math.min(2,s.player.insightPoints)});
 A.equal(s.world.minutes,minute+180);
 if(out.check.success){
  A.equal(out.outcome,'breakthrough');A.equal(s.player.soul.reserve,stock);achieved=true;break;
 }
 failed++;
 A.equal(s.player.soul.phase,0);
 const stopped=JSON.stringify(s);A.throws(()=>D.breakthrough(s,{system:'soul'}),/recovery cooldown/);A.equal(JSON.stringify(s),stopped);
 W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
 if(!P.preparation(s,s.table.disciplineTraining.soul,'phase1').ready)prepare();
}
A.ok(achieved);A.equal(s.player.soul.phase,1);A.equal(s.player.soul.perceptionRange,10);
A.ok(s.player.soul.maxReserve>0);
const profile=P.permanent(s);
A.deepEqual(profile.earnedEarlyStructures,['phase1']);A.ok(profile.relativePermille.sense>1000);
A.ok(profile.relativePermille.force>1000);A.equal(profile.noMindreading,true);
const empty=structuredClone(s);empty.player.soul.reserve=0;A.deepEqual(P.permanent(empty),profile);
const forged=structuredClone(s);forged.player.soul.perceptionRange=100;
A.throws(()=>P.permanent(forged),/capacity or perception conflicts/);
const missing=structuredClone(s);delete missing.table.powerPhysiology.soul.candidateRites;
A.throws(()=>P.permanent(missing),/Original earned early Soul rite/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Soul PASS: '+sessions+' actual sessions, '+failed+' failed rites; separate awareness and stability, genuine Phase I and lasting relative physiology '+JSON.stringify(profile.relativePermille));

// The same genuinely earned Phase I supports a noncombat personal
// sensory expression without a forced Threading stage or progress track.
{
 const x=structuredClone(s),Design=require('../rules/creation-design'),Senses=require('../rules/first-stage-senses');
 for(let i=0;i<8&&(x.player.soul.reserve<3||x.player.stamina<3);i++)U.sleep(x,{hours:8});
 A.ok(x.player.soul.reserve>=3);A.ok(x.player.stamina>=3);
 const properties={scope:'self',precision:true},plan=Design.draft(x,{title:'Inner Quiet',purpose:'Refine the original self perception to concentrate on the personally witnessed own resonance.',medium:'technique',system:'soul',function:'sense',magnitude:0,range:'self',area:'single',duration:'instant',novelty:'novel',senseProperties:properties});
 const record=x.table.creationDesigns.records[plan.id],phrase='The original own Soul pattern is isolated with an actual safe return and a harmless limited precision countertest.';
 C.event(x,'story',phrase,{origin:Design.VARIANT_WITNESS,actorId:x.player.capabilityProfile.grouped.source.actorId,location:x.world.location,designId:plan.id,designSourceHash:record.sourceHash,learnedSeal:P.earlyProofs(x).rows[0].seal,mode:'composed',senseProperties:properties,actualPracticeMinutes:8,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
 for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===20){x.rngState=seed;break;}
 const reserve=x.player.soul.reserve,minute=x.world.minutes,trial=Design.developPersonal(x,{id:plan.id,witnessIndex:x.log.length-1,minutes:8,approach:phrase});
 A.equal(trial.developed,true);A.equal(trial.noProgressTrack,true);A.equal(x.player.soul.reserve,reserve-1);A.equal(x.world.minutes,minute+8);A.equal(x.player.soul.phase,1);
 for(let i=0;i<8&&(x.player.soul.reserve<3||x.player.stamina<2);i++)U.sleep(x,{hours:8});
 A.ok(x.player.soul.reserve>=3);
 const energy=x.player.soul.reserve,result=Design.usePersonal(x,{id:plan.id});
 A.equal(result.personalExpressionBonus,1);A.equal(result.energySpent,3);A.equal(result.nearbyLifeSign,false);A.equal(x.player.soul.reserve,energy-3);
 const reading=x.table.perceptionPractice.soulAttempts.at(-1);A.equal(Senses.verifySoulReading(JSON.parse(JSON.stringify(x)),reading),true);
 const m=Design.personalStatus(x,{id:plan.id}).expressions[0].techniqueArchitecture.mastery;
 A.equal(m.degree,2);A.equal(m.actualUses,1);A.equal(m.successfulUses,Number(result.success));
 const snapshot=JSON.stringify(x);
 A.deepEqual(Design.personalStatus(JSON.parse(snapshot),{id:plan.id}).expressions[0].techniqueArchitecture.mastery,m);A.equal(JSON.stringify(x),snapshot);
 const altered=structuredClone(reading);altered.personalComposition.precision=false;A.equal(Senses.verifySoulReading(x,altered),false);
 const invalid=JSON.parse(JSON.stringify(x));invalid.table.perceptionPractice.soulAttempts.at(-1).personalComposition.precision=false;
 A.equal(Design.personalStatus(invalid,{id:plan.id}).expressions[0].techniqueArchitecture.mastery,null);
 console.log('P6 original Phase I authored sensory composition and actual noncombat activation PASS');
}
module.exports={freshNativeSoulOne:()=>structuredClone(s)};
