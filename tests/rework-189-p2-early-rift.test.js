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
{
 const z=structuredClone(s),Design=require('../rules/creation-design'),props={scope:'boundary',precision:true},phrase='The actual local boundary reading is refined by a carefully stabilised attention pattern and observed return at the same measured exterior.';
 for(let i=0;i<10&&z.player.stamina<6;i++)U.sleep(z,{hours:8});
 const d=Design.draft(z,{title:'Measured boundary attention',purpose:'Refine local measured spatial perception through individually demonstrated attention.',medium:'technique',system:'rift',function:'sense',magnitude:0,range:'self',area:'single',duration:'instant',novelty:'novel',senseProperties:props}),r=z.table.creationDesigns.records[d.id];
 const pick=()=>{for(let i=1;i<1024;i++){const seed=Math.imul(i,2654435761)>>>0;if(C.die({rngState:seed},20)===20){z.rngState=seed;return;}}};
 pick();C.event(z,'story',phrase,{origin:Design.VARIANT_WITNESS,location:z.world.location,actorId:z.player.capabilityProfile.grouped.source.actorId,designId:d.id,designSourceHash:r.sourceHash,learnedSeal:z.table.powerPhysiology.rift.candidateRites[0].seal,mode:'composed',senseProperties:props,actualPracticeMinutes:7,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
 A.equal(Design.developPersonal(z,{id:d.id,witnessIndex:z.log.length-1,minutes:7,approach:phrase}).developed,true);
 for(let i=0;i<10&&z.player.stamina<5;i++)U.sleep(z,{hours:8});
 pick();const stamina=z.player.stamina,read=Design.usePersonal(z,{id:d.id});A.equal(read.personalExpressionBonus,1);A.equal(read.staminaSpent,Sens.RIFT_STAMINA+1);A.equal(z.player.stamina,stamina-read.staminaSpent);A.equal(read.noTeleportation,true);
 const m=Design.personalStatus(z,{id:d.id}).expressions[0].techniqueArchitecture.mastery;
 A.equal(m.degree,2);A.equal(m.actualUses,1);A.equal(m.successfulUses,1);
 const saved=JSON.parse(JSON.stringify(z)),receipt=saved.table.perceptionPractice.riftAttempts.at(-1);A.equal(Sens.verifyRiftReading(saved,receipt),true);receipt.personalComposition.precision=false;A.equal(Sens.verifyRiftReading(saved,receipt),false);
}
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
const result=P.permanent(s);A.deepEqual(result.earnedEarlyStructures,['sense','anchor']);
A.ok(result.relativePermille.force>sense.relativePermille.force);
A.ok(result.relativePermille.sense>sense.relativePermille.sense);
A.equal(result.noTeleportation,true);
const detail=Cap.replay(s,s.table.riftAnchorWork);
A.equal(detail.integrity,anchor.integrity);
A.equal(detail.last,s.player.rift.anchorProof.completedMinute);
const tampered=structuredClone(s);
tampered.table.riftAnchorWork.attempts[0].candidate.response.next.bearing++;
// Rehashing original summary must not escape the actual response replay.
tampered.player.rift.anchorProof.attemptsHash=require('node:crypto').createHash('sha256')
 .update(JSON.stringify(tampered.table.riftAnchorWork.attempts)).digest('hex');
A.throws(()=>P.permanent(tampered),/Inconsistent candidate Anchor response/);
const missing=structuredClone(s);delete missing.table.powerPhysiology.rift.candidateRites;
A.throws(()=>P.permanent(missing),/Original earned Rift Sense rite/);
const damaged=structuredClone(s);damaged.table.riftAnchorWork.originalObservation.sourceSnapshotHash='f'.repeat(64);
A.throws(()=>P.permanent(damaged),/original Rift Sense measurement/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Rift PASS: '+sessions+' Sense sessions, '+failed+' failed rites, '+(attempts+1)+' original Anchor attempts; genuine local field, observation and anchor; '+JSON.stringify(result.relativePermille));

// Actual source-born residence registration, without a roll, time, healing or gift.
{
 const Rules=require('../rules'),Realm=require('../world/simulation'),People=require('../world/emergent-people'),Atlas=require('../world/atlas'),Lives=require('../world/independent-person-lives'),Unified=U,Combat=require('../rules/combat');
 function born(withResidence=false){
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_rift',mode:'guided',age:18,path:'undecided'}).state;
 const w=Realm.ensure(s),people=People.ensure(w);
 const region=Atlas.regions.find(r=>{
  const place=People.siteFor(r.id);
  return r.id==='riftglass'&&place==='ruins';
 });
 A.ok(region);
 const eco=w.ecosystems[region.id],polity=w.countries[region.polity];
 Object.assign(eco,{quality:75,pressure:15,water:75,forage:80});
 Object.assign(polity,{prosperity:75,stability:78});
 const demand=People.sourceDemand(w,region);
 // Select solely for *source-born* aptitude and physical fitness, before
 // any personal-world day or power check. This is a favourable but ordinary
 // real individual, NOT a fabricated stage, training point or chosen roll.
 // The witnessed eight-hour sleep is still independently decided by the
 // original owner; the fixture cannot make a declined night accepted.
 let p=null,best=-Infinity;
 for(let i=0;i<250;i++){
  const c=People._debug.make(w,people,0,demand);
  const chance=Math.min(94,
   ({curious:71,steady:82,independent:68,reserved:77})[c.personality]+
   (c.fatigue>=50?9:0));
  const attrs=c.mechanicalFoundation.baselineAttributes,
   potential=c.mechanicalFoundation.unassessedPotential;
  if(attrs.con>=12&&attrs.int>=14&&attrs.wis>=14){
   const score=4*attrs.int+4*attrs.wis+2*attrs.con+5*potential.comprehension+
    3*potential.techniqueCreativity+2*potential.evolutionaryPlasticity+
    (c.personality==='curious'?5:0);
   if(score>best){p=c;best=score;}
  }
 }
 A.ok(p,'Only a source-born adult with genuine favourable spatial and survival attributes qualifies');
 p.shift=People.shift(p,0,w);
 s.world.location=People.siteFor(p.regionId);
 s.chatRuntime||={};
 const present=p.name+' is an uninjured, unarmed, unarmoured adult here at '+
  s.world.location+', physically witnessed in this present scene.';
 s.chatRuntime.scene='An independent present adult can be examined: '+present;
 Lives.enroll(s,{actorId:p.actorId,interests:['rift'],
  motivation:'Independent interest in genuine Rift preparation without any promised instruction or inheritance',
  witness:present});
 const link=Unified.linkWitnessedHuman(s,{npcId:p.actorId,witness:present});
 A.equal(link.created,true);
 const combatant=Combat.get(s,link.id);
 A.equal(!!p.meridianTraining,false);
 A.equal(!!p.originalMeridianLadder,false);
 A.equal(!!p.originalMeridianGates,false);
 A.equal(Unified.verifyNpcNightHistory(s,p.actorId),true);
 // At the unprotected ruins no settlement night is fabricated.
 A.equal((p.originalOvernightRestDecisions||[]).length,0);
 A.equal((p.originalOffscreenCombatNights||[]).length,0);
 A.equal(p.originalFirstPowerMilestones,undefined);
 if(withResidence){
  const residence=require('../rules/independent-riftglass-residence'),Core=require('../rules/core');
  // Explicit authored scenario: this person already has a personally held
  // exterior room. Not inferred from the riftsurvey facility or a free grant.
  Core.event(s,'story','The resident shows the existing dry, ward-exterior private room they already occupy.',{origin:residence.WITNESS,actorId:p.actorId,individualOriginHash:p.originHash,site:'ruins',minute:s.world.minutes,presenceHash:p.shift.hash,existingPersonalRoomAndAccess:'Existing personal room with a secure door outside the protected breach; the resident already holds access.',outsideSealedBreach:true,noNewOwnershipPaymentOrPermission:true});
  const before=JSON.stringify(combatant),rng=p.rngState;
  A.equal(residence.register(s,{actorId:p.actorId,witnessIndex:s.log.length-1}).recorded,true);
  A.equal(JSON.stringify(combatant),before);A.equal(p.rngState,rng);
 }
 return {s,p,combatant};
}
 const {s:home,p:resident,combatant}=born(false),Residence=require('../rules/independent-riftglass-residence'),call=(state,params)=>Residence.register(state,params);
 const params={actorId:resident.actorId,witnessIndex:home.log.length};
 const snapshot=JSON.stringify(home);A.throws(()=>call(home,params),/source-witnessed/);A.equal(JSON.stringify(home),snapshot);
 C.event(home,'story','The resident shows their existing dry and secure private exterior room.',{origin:Residence.WITNESS,actorId:resident.actorId,individualOriginHash:resident.originHash,site:'ruins',minute:home.world.minutes,presenceHash:resident.shift.hash,existingPersonalRoomAndAccess:'Existing private room with a secure exterior door and already held access.',outsideSealedBreach:true,noNewOwnershipPaymentOrPermission:true});
 params.witnessIndex=home.log.length-1;
 const isolated=JSON.stringify(home);A.throws(()=>Rules.act(home,{system:'rift',operation:'npcExistingResidence',params}),/Unsupported mechanics version/);A.equal(JSON.stringify(home),isolated);
 const legacy=structuredClone(home);delete legacy.mechanicsVersion;const prior=JSON.stringify(legacy);A.throws(()=>Residence.register(legacy,params),/actual current/);A.equal(JSON.stringify(legacy),prior);
 for(const mutate of [x=>{x.world.location='crossing'},x=>{x.world.planeId='foreign'},x=>{x.log[params.witnessIndex].details.noNewOwnershipPaymentOrPermission=false},x=>{x.log[params.witnessIndex].details.outsideSealedBreach=false},x=>{x.log[params.witnessIndex].details.minute++},x=>{x.log[params.witnessIndex].details.presenceHash='f'.repeat(64)}]){const invalid=structuredClone(home);mutate(invalid);const before=JSON.stringify(invalid);A.throws(()=>call(invalid,params));A.equal(JSON.stringify(invalid),before);}
 const before=JSON.stringify(combatant),rng=resident.rngState,minute=home.world.minutes,player=JSON.stringify(home.player);A.equal(call(home,params).recorded,true);A.equal(JSON.stringify(combatant),before);A.equal(resident.rngState,rng);A.equal(home.world.minutes,minute);A.equal(JSON.stringify(home.player),player);A.equal(Residence.verify(home,resident),true);
 const sealed=JSON.stringify(home);A.throws(()=>call(home,params));A.equal(JSON.stringify(home),sealed);A.throws(()=>call(home,{...params,accepted:true}));A.equal(JSON.stringify(home),sealed);
 // Controlled dual-condition precondition: occupational fatigue/status
 // as produced by original safety owner, plus an actual Combat Light wound.
 // Do not synthesize power, sleep choices or an accepted recovery receipt.
 resident.status='recovering';resident.fatigue=65;resident.shift=null;
 Combat.harm(home,combatant,2);
 A.deepEqual(combatant.wounds,[1,0,0]);
 const beforeFatigueRng=resident.rngState,oldBody=JSON.stringify(combatant);
 const start=home.world.minutes;
 E.advance(home,6*1440);require('../rules/world').finalizeTime(home,start);
 A.equal(resident.status,'active');
 // The first sixday finishes occupational recovery, but the separate
 // sleep owner must resolve an independently accepted real later night.
 A.ok(resident.fatigue<=55);
 const nights=resident.originalOffscreenCombatNights||[];
 if(nights.length===0){A.equal(JSON.stringify(combatant),oldBody);A.equal(resident.rngState,beforeFatigueRng);A.equal(Unified.currentNpcWoundCondition(home,resident.actorId).workAndOrdinaryPracticeBlocked,true);}
 const Power=require('../world/independent-original-power-days');
 for(let i=0;i<30&&combatant.wounds[0];i++){
  const before=home.world.minutes;E.advance(home,1440);require('../rules/world').finalizeTime(home,before);
 }
 A.equal(combatant.wounds[0],0,'A real resident must be able to heal via actual independently accepted night after ordinary fatigue recovery');
 const recovered=resident.originalOffscreenCombatNights.find(x=>x.source.before.wounds[0]===1&&x.source.after.wounds[0]===0);
 A.ok(recovered);A.equal(Power.verifyNights(home,resident),true);
 // Resumption after genuine recovery is lawful, even inside the initial
 // sixday sample. Reject only practice before recovery, not afterward.
 const work=Object.values(resident.originalEarlyDisciplinePreparation||{}).flatMap(r=>r.sessions);
 A.ok(work.every(row=>row.source.startMinute>=recovered.source.endMinute),'No discipline decisions while still physically injured');
 A.equal(require('../rules/independent-original-discipline-preparation').verify(home,resident),true);
 A.equal(Residence.verifiedNight(home,resident,recovered.source),true);
 console.log('P2 combined occupational and wound recovery PASS: '+JSON.stringify({day:recovered.source.completedDay,stamina:recovered.source.after.stamina,independentNight:true,noFreeHeal:true}));
 console.log('P2 witnessed candidate residence owner and live version guard PASS: no free room, false permission, remote or stale witness, duplicate, player effect or caller-selected sleep');
}
