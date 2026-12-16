'use strict';
// #177 disposable original owner verification: Arcane Core preparation,
// Soul Phase-I preparation, Body tissue cycle-I and Rift sensing.
// Neither ordinary life familiarity nor a sealed practice check creates
// the distinct actual power-system milestone, mana, techniques or items.
const A=require('node:assert/strict'),
 Crypto=require('node:crypto'),E=require('../engine.js'),
 Rules=require('../rules'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),
 Lives=require('../world/independent-person-lives'),
 Atlas=require('../world/atlas'),Core=require('../rules/core'),
 Combat=require('../rules/combat'),
 Disc=require('../rules/disciplines'),
 Early=require('../rules/independent-original-discipline-preparation'),
 Potential=require('../rules/potential-mechanics'),
 Foundation=require('../world/person-mechanical-foundations');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function fixture(system,accepted,seed,candidate=false,other='craft'){
 const s=candidate?require('../scripts/new-campaign').createIsolatedCandidate({seed,slug:accepted?'candidate_arcane_accept':'candidate_arcane_decline',mode:'guided',age:18,path:'undecided'}).state:E.newGame({seed,name:'Disposable '+system+' living practitioner'}),
  w=Realm.ensure(s),roster=People.ensure(w),
  region=Atlas.regions.find(x=>People.siteFor(x.id)&&
   (system==='rift'?People.siteFor(x.id)==='ruins':
    People.siteFor(x.id)!=='ruins'));
 A.ok(region,'A real original practice location exists');
 const eco=w.ecosystems[region.id],host=w.countries[region.polity];
 Object.assign(eco,{quality:75,pressure:16,water:75,forage:80});
 Object.assign(host,{prosperity:75,stability:78});
 const demand=People.sourceDemand(w,region);
 A.ok(demand,'An original local economic reason exists for this adult');
 let p;
 for(let i=0;i<100;i++){
  const q=People._debug.make(w,roster,0,demand),
   chance=({curious:66,steady:59,independent:51,reserved:39})[q.personality]-
    (q.fatigue>=55?15:0);
  if(q.mechanicalFoundation.baselineAttributes.con>=7&&
   (Core.die({rngState:q.rngState},100)<=chance)===accepted){
   p=q;break;
  }
 }
 A.ok(p,'Real independent individual choice available');
 p.shift=People.shift(p,0,w);
 s.world.location=People.siteFor(p.regionId);
 s.world.minutes=600;s.chatRuntime||={};
 const witness=p.name+' is an uninjured, unarmed, unarmoured adult here at '+s.world.location+', directly witnessed in the original current scene without an invented teacher or rank.';
 s.chatRuntime.scene='The adult considers real personal '+system+' preparation. '+witness;
 A.equal(Lives.enroll(s,{actorId:p.actorId,
  interests:[system,other],
  motivation:'Independently motivated to explore real '+system+' preparation along with ordinary livelihood',
  witness}).established,true);
 const body=candidate?require('../rules/unified').linkWitnessedHuman(s,{npcId:p.actorId,witness}):Rules.act(s,{system:'health',operation:'linkWitnessedHuman',
  params:{npcId:p.actorId,witness}});
 A.equal(body.created,true);
 return {s,w,p,body:Combat.get(s,body.id)};
}
const attempt=(s,p,system,extra={})=>Rules.act(s,{
 system:'discipline',operation:'npcEarlyPreparation',
 params:{actorId:p.actorId,system,...extra}});
for(const system of ['arcane','soul','body','rift']){
 for(const accepted of [true,false]){
  const {s,p,body}=fixture(system,accepted,
   919005+['arcane','soul','body','rift'].indexOf(system)*100+(accepted?1:2));
  const before=E.exportGame(s),playerRng=s.rngState,coins=s.player.coins,
   pcStamina=s.player.stamina,personRng=p.rngState,
   minute=s.world.minutes,startingStamina=body.stamina;
  const original=Disc.originalActorSessionContext(s,{
   actorId:p.actorId,system,target:Early.TARGETS[system]});
  A.equal(original.noDecisionOrProgressAwarded,true);
  A.equal(original.training.earnedSkillRankBonus,0);
  A.equal(E.exportGame(s),before);
  A.throws(()=>attempt(s,p,system,{method:'selected-by-gm'}),
   /no chosen method/);
  A.equal(E.exportGame(s),before);
  const life=Realm.peek(s).independentPersonLives.people[p.id];
  life.focus='craft'; // Test a different focus with unchanged standing interest.
  s.chatRuntime.scene='The courtyard is quiet.';
  Core.event(s,'story','They consider the exercises for today.',{
   origin:'gm-witnessed-original-discipline-opportunity-v1',actorId:p.actorId,
   system,target:Early.TARGETS[system],action:'practice'});
  const witnessIndex=s.log.length-1,opportunityState=E.exportGame(s);
  A.throws(()=>attempt(s,p,system,{witnessIndex:-1}),/discipline opportunity/);
  A.equal(E.exportGame(s),opportunityState);
  const result=attempt(s,p,system,{witnessIndex});
  A.equal(result.independentChoice,accepted?'practised':'declined');
  A.equal(result.actualOriginalCheck,accepted);
  A.equal(result.stageOrTechniqueEarned,false);
  A.equal(result.elapsedMinutes,accepted?120:5);
  A.equal(s.world.minutes,minute+(accepted?120:5));
  A.equal(s.rngState,playerRng);
  A.equal(s.player.coins,coins);A.equal(s.player.stamina,pcStamina);
  A.equal(body.stamina,startingStamina-(accepted?1:0));
  A.equal(E.exportGame(s).includes('source-owned-independent-early-discipline-practice-v1'),true);
  A.deepEqual(p.knownTechniques,[]);
  A.deepEqual(p.practicedDisciplines,[]);
  const record=p.originalEarlyDisciplinePreparation[system],
   row=record.sessions[0],q=row.source,track=Disc.KEYS[system].tracks[Early.TARGETS[system]];
  A.equal(record.target,Early.TARGETS[system]);
  A.equal(q.originalSkillRankBonus,0);
  A.equal(q.gmSceneWitness.details.actorId,p.actorId);
  A.equal(q.originalSceneHash,hash(q.gmSceneWitness));
  A.equal(life.focus,'craft');
  A.equal(q.rngBefore,personRng);
  A.equal(q.accepted,accepted);
  A.equal(record.sessions.length,1);
  A.equal(record.points<=track[0],true);
  A.equal(Early.verify(s,p),true);
  A.equal(Foundation.gmDossier(Realm.peek(s),p.actorId,s).earnedEvidence
   .originalOtherDisciplinePreparation.actualPreparations[system]
   .milestoneAwarded,false);
  const after=E.exportGame(s),rng=p.rngState;
  A.throws(()=>attempt(s,p,system),/already chose whether to train today/);
  A.equal(E.exportGame(s),after);
  A.equal(p.rngState,rng);
  const mismatched=E.importGame(after),mp=Realm.peek(mismatched).emergentPeople.people[p.id],
   wrong=mp.originalEarlyDisciplinePreparation[system].sessions[0];
  wrong.source.gmSceneWitness.details.action='rite';
  wrong.source.originalSceneHash=hash(wrong.source.gmSceneWitness);wrong.seal=hash(wrong.source);
  A.equal(Early.verify(mismatched,mp),false);
  const replay=E.importGame(after),rp=Realm.peek(replay)
   .emergentPeople.people[p.id];
  A.equal(Early.verify(replay,rp),true);
  A.deepEqual(Early.privateStatus(replay,p.actorId),
   Early.privateStatus(s,p.actorId));
  A.deepEqual(rp.originalEarlyDisciplinePreparation,
   p.originalEarlyDisciplinePreparation);
  if(accepted){
   A.ok(Early.METHODS[system].includes(q.method));
   A.equal(q.method,Early.METHODS[system][q.methodNumber-1]);
   A.equal(q.check.dc,14,'Original independent brief DC 12+2');
   const aptitude=Potential.bonus(p.mechanicalFoundation
    .unassessedPotential[Potential.METHODS[system][q.method]]);
   A.equal(q.check.modifier,
    Math.floor((p.mechanicalFoundation.baselineAttributes[
     Disc.KEYS[system].attribute]-10)/2)+aptitude);
   A.equal(q.check.earned,Core.progress(q.check.degree)+
    (q.check.success?Math.max(0,aptitude):0));
   const forged=E.importGame(after),fp=Realm.peek(forged)
    .emergentPeople.people[p.id],fr=fp.originalEarlyDisciplinePreparation[system].sessions[0];
   fr.source.check.dc=2;
   fr.seal=hash(fr.source);
   A.equal(Early.verify(forged,fp),false,
    'Re-sealing a forged cheap DC cannot change the original check');
   A.throws(()=>attempt(forged,fp,system),/proof was altered/);
   const last=s.log.findLast(x=>x.details?.privateNaturalStatsNotDisclosed===true);
   A.ok(last);
   A.equal(Object.hasOwn(last.details,'roll'),false);
  }else{
   A.equal(q.check,null);
   A.equal(q.method,null);
   A.equal(q.staminaCost,0);
   A.equal(record.points,0);
   const onlyChoice={rngState:personRng};
   Core.die(onlyChoice,100);
   A.equal(p.rngState,onlyChoice.rngState);
  }
 }
}
{
 const {s,p,body}=fixture('arcane',true,919839);
 Combat.harm(s,body,2);
 const original=E.exportGame(s),rng=p.rngState;
 A.throws(()=>attempt(s,p,'arcane'),/Unresolved original combat injury/);
 A.equal(E.exportGame(s),original);A.equal(p.rngState,rng);
}
{
 const {s,p}=fixture('soul',true,919840);
 const life=Realm.peek(s).independentPersonLives.people[p.id];
 life.focus='craft';
 const original=E.exportGame(s),rng=p.rngState;
 A.throws(()=>attempt(s,p,'soul'),/original independent Soul interest/);
 A.equal(E.exportGame(s),original);A.equal(p.rngState,rng);
}
{
 const s=E.newGame({seed:919841,name:'Old save without human Arcane preparation'});
 A.equal(Early.verify(s,{originalEarlyDisciplinePreparation:undefined}),true);
 A.ok(!s.table?.realm);
}
console.log('Original NPC Arcane/Soul/Body/Rift practice: four source owners, independent choice/check, real body cost/time/wounds, checked method/aptitude, private sealed replay, no stage or spell PASS');

 // Candidate first preparation on the SAME original witnessed actor and
 // condition owners. No preassigned aptitude, Arcane rank, stage or roll.
for(const accepted of [true,false]){
 const {s,p,body}=fixture('arcane',accepted,accepted?921104:921105,true);
 const minute=s.world.minutes,stock=body.stamina,playerRng=s.rngState,personRng=p.rngState,skill=structuredClone(s.player.skills.arcana);
 const out=Early.practice(s,{actorId:p.actorId,system:'arcane'});
 A.equal(out.independentChoice,accepted?'practised':'declined');
 A.equal(s.world.minutes,minute+(accepted?120:5));
 A.equal(body.stamina,stock-(accepted?1:0));
 A.equal(s.rngState,playerRng);A.notEqual(p.rngState,personRng);
 A.deepEqual(s.player.skills.arcana,skill);
 A.equal(Early.verify(s,p),true);
 const record=p.originalEarlyDisciplinePreparation.arcane,row=record.sessions[0],q=row.source;
 A.equal(q.originalSkillRankBonus,0);
 A.equal(p.originalArcaneCore,undefined);
 const physical=require('../rules/physical-capability').readNpc(s,p.actorId);
 A.equal(physical.contributions.arcane,undefined);
 A.deepEqual(p.knownTechniques,[]);
 if(accepted){
  const result=Core.resolvedCheck(q.check.roll,q.check.modifier,q.check.dc);
  A.equal(q.check.modifier,Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2));
  A.deepEqual(q.candidateResponse,require('../rules/arcane-early-capability').response(s,'core',q.method,0,result,p.actorId));
  A.equal(record.points,q.candidateResponse.next/1000);
  A.equal(record.candidateSkill.xp,result.success?2:1);
 }else{A.equal(record.points,0);A.deepEqual(record.candidateSkill,{rank:0,xp:0});}
 const snapshot=JSON.stringify(s);A.equal(Early.verify(s,p),true);A.equal(JSON.stringify(s),snapshot);
 const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
 fp.originalEarlyDisciplinePreparation.arcane.candidateSkill.xp++;
 A.equal(Early.verify(forged,fp),false);
 A.throws(()=>require('../rules/independent-original-arcane-core').practice(s,{actorId:p.actorId}),/already (made|chose)|cannot be rerolled|requires.*points|milestone requires/);
 A.equal(JSON.stringify(s),snapshot);
}
console.log('P2 candidate independent Arcane preparation PASS: natural own aptitude and learned skill, personal choice, one actual check on acceptance, no legacy rite or free Core');

// Soul perception and stability are distinct, not replaceable by Arcane work.
for(const accepted of [true,false]){
 const {s,p,body}=fixture('soul',accepted,accepted?921204:921205,true);
 const stock=body.stamina,prng=s.rngState,minute=s.world.minutes,skill=structuredClone(s.player.skills.cultivation);
 const out=Early.practice(s,{actorId:p.actorId,system:'soul'});
 A.equal(out.independentChoice,accepted?'practised':'declined');
 A.equal(s.world.minutes,minute+(accepted?120:5));
 A.equal(body.stamina,stock-(accepted?1:0));A.equal(s.rngState,prng);
 A.deepEqual(s.player.skills.cultivation,skill);
 const r=p.originalEarlyDisciplinePreparation.soul,q=r.sessions[0].source;
 A.equal(Early.verify(s,p),true);
 A.equal(p.originalFirstPowerMilestones,undefined);
 A.equal(require('../rules/physical-capability').readNpc(s,p.actorId).contributions.soul,undefined);
 if(accepted){
  const resolved=Core.resolvedCheck(q.check.roll,q.check.modifier,q.check.dc);
  A.equal(q.check.modifier,Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2));
  const expected=require('../rules/soul-early-capability').response(s,'phase1',q.method,0,resolved,{selfPerception:0,selfStability:0},p.actorId);
  A.deepEqual(q.candidateResponse,expected);A.deepEqual(r.candidateFacets,expected.facets);
  A.equal(r.candidateSkill.xp,resolved.success?2:1);
 }else{A.equal(r.points,0);A.deepEqual(r.candidateFacets,{selfPerception:0,selfStability:0});}
 const before=JSON.stringify(s);A.equal(Early.verify(s,p),true);A.equal(JSON.stringify(s),before);
 const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
 fp.originalEarlyDisciplinePreparation.soul.candidateFacets.selfPerception++;
 A.equal(Early.verify(forged,fp),false);
 A.throws(()=>require('../rules/independent-original-first-milestones').practice(s,{actorId:p.actorId,system:'soul'}),/already (made|chose)|cannot be rerolled|requires.*points|milestone requires/);
 A.equal(JSON.stringify(s),before);
}
console.log('P2 candidate independent Soul preparation PASS: distinct source faculties, independently chosen work, no unsolicited perception or free reserve');

// Independent Body practice works actual tissue, not generic progress.
for(const accepted of [true,false]){
 const {s,p,body}=fixture('body',accepted,accepted?921304:921305,true);
 const stock=body.stamina,prng=s.rngState,minute=s.world.minutes,skill=structuredClone(s.player.skills.survival);
 const out=Early.practice(s,{actorId:p.actorId,system:'body'});
 A.equal(out.independentChoice,accepted?'practised':'declined');
 A.equal(s.world.minutes,minute+(accepted?120:5));A.equal(body.stamina,stock-(accepted?1:0));A.equal(s.rngState,prng);
 A.deepEqual(s.player.skills.survival,skill);
 const r=p.originalEarlyDisciplinePreparation.body,q=r.sessions[0].source;
 A.equal(Early.verify(s,p),true);
 A.equal(p.originalFirstPowerMilestones,undefined);
 A.equal(require('../rules/physical-capability').readNpc(s,p.actorId).contributions.body,undefined);
 if(accepted){
  const resolved=Core.resolvedCheck(q.check.roll,q.check.modifier,q.check.dc);
  A.equal(q.check.modifier,Math.floor((p.mechanicalFoundation.baselineAttributes.con-10)/2));
  const expected=require('../rules/body-early-capability').response(s,'cycle1',q.method,0,resolved,{muscle:0,tendon:0},p.actorId);
  A.deepEqual(q.candidateResponse,expected);A.deepEqual(r.candidateFacets,expected.facets);
  A.equal(r.candidateSkill.xp,resolved.success?2:1);
 }else{A.equal(r.points,0);A.deepEqual(r.candidateFacets,{muscle:0,tendon:0});}
 const before=JSON.stringify(s);A.equal(Early.verify(s,p),true);A.equal(JSON.stringify(s),before);
 const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
 fp.originalEarlyDisciplinePreparation.body.candidateFacets.tendon++;
 A.equal(Early.verify(forged,fp),false);
 A.throws(()=>require('../rules/independent-original-first-milestones').practice(s,{actorId:p.actorId,system:'body'}),/already (made|chose)|cannot be rerolled|requires.*points|milestone requires/);
 A.equal(JSON.stringify(s),before);
}
console.log('P2 candidate independent Body preparation PASS: separate original tissue faculties, actual body cost, independent choice, no unearned physical transformation');

// Original exterior source is required even for early spatial practice.
for(const accepted of [true,false]){
 const {s,p,body}=fixture('rift',accepted,accepted?921404:921405,true);
 const stock=body.stamina,prng=s.rngState,minute=s.world.minutes,skill=structuredClone(s.player.skills.arcana);
 const out=Early.practice(s,{actorId:p.actorId,system:'rift'});
 A.equal(out.independentChoice,accepted?'practised':'declined');
 A.equal(s.world.minutes,minute+(accepted?120:5));
 A.equal(body.stamina,stock-(accepted?1:0));A.equal(s.rngState,prng);
 A.deepEqual(s.player.skills.arcana,skill);
 const r=p.originalEarlyDisciplinePreparation.rift,q=r.sessions[0].source;
 A.equal(Early.verify(s,p),true);
 A.equal(p.originalFirstPowerMilestones,undefined);
 A.equal(require('../rules/physical-capability').readNpc(s,p.actorId).contributions.rift,undefined);
 if(accepted){
  const resolved=Core.resolvedCheck(q.check.roll,q.check.modifier,q.check.dc);
  const expected=require('../rules/rift-early-capability').response(s,'sense',q.method,0,resolved,{boundary:0,orientation:0},p.actorId);
  A.deepEqual(q.candidateResponse,expected);A.deepEqual(r.candidateFacets,expected.facets);
  A.equal(q.candidateSpatialSnapshot.siteId,'riftglass_vault');
  A.equal(q.candidateSpatialSnapshot.day,q.day);
  const altered=structuredClone(s),ap=Realm.peek(altered).emergentPeople.people[p.id],row=ap.originalEarlyDisciplinePreparation.rift.sessions[0];
  row.source.candidateSpatialSnapshot.siteId='invented';row.seal=hash(row.source);
  A.equal(Early.verify(altered,ap),false);
 }else{A.equal(r.points,0);A.equal(q.candidateSpatialSnapshot,undefined);}
 const before=JSON.stringify(s);A.equal(Early.verify(s,p),true);A.equal(JSON.stringify(s),before);
 A.throws(()=>require('../rules/independent-original-first-milestones').practice(s,{actorId:p.actorId,system:'rift'}),/already (made|chose)|cannot be rerolled|requires.*points|milestone requires/);
 A.equal(JSON.stringify(s),before);
}
console.log('P2 candidate independent Rift preparation PASS: original exterior field, distinct boundary and orientation work, no free Sense or travel');

// One real shared Cultivation skill across source-owned witnessed disciplines.
// Independent consent on the second day is genuine; even a refusal cannot
// erase previously earned competence or mint additional practice.
{
 const {s,p,body}=fixture('soul',true,921204,true,'meridian');
 const player=structuredClone(s.player.skills.cultivation);
 const out=Early.practice(s,{actorId:p.actorId,system:'soul'});
 A.equal(out.independentChoice,'practised');
 const shared=require('../rules/independent-candidate-skills');
 const soul=p.originalEarlyDisciplinePreparation.soul.sessions[0];
 const actual={rank:0,xp:0};E.applySkillPractice(actual,soul.source.check.success?2:1,0);
 A.deepEqual(shared.timeline(p).read().cultivation,actual);
 Core.event(s,'story','The present practitioner considers Meridian exercises.',{
  origin:'gm-witnessed-original-discipline-opportunity-v1',actorId:p.actorId,
  system:'meridian',target:'foundation',action:'practice'});
 A.throws(()=>Disc.npcMeridianPractice(s,{actorId:p.actorId,witnessIndex:s.log.length-1}),/already made|injury/);
 A.deepEqual(shared.timeline(p).read().cultivation,actual);
 A.equal(p.meridianTraining,undefined);
 // The next day is actually elapsed; no fabricated skill or stamina.
 const start=s.world.minutes;E.advance(s,1440+600-start);
 require('../rules/world').finalizeTime(s,start);
 A.equal(p.meridianTraining,undefined);
 A.equal(body.wounds.some(x=>x>0),false);
 Core.event(s,'story','They consider a new Meridian preparation session.',{
  origin:'gm-witnessed-original-discipline-opportunity-v1',actorId:p.actorId,
  system:'meridian',target:'foundation',action:'practice'});
 Disc.npcMeridianPractice(s,{actorId:p.actorId,witnessIndex:s.log.length-1});
 const q=p.meridianTraining.sessions[0].source;
 A.equal(q.originalSkillRankBonus,2*actual.rank);
 if(q.accepted){A.deepEqual(q.skillBefore,actual);E.applySkillPractice(actual,q.check.success?2:1,Math.floor(q.day/6));}
 A.deepEqual(p.meridianTraining.candidateSkill,actual);
 A.deepEqual(shared.timeline(p).read().cultivation,actual);
 A.equal(Early.verify(s,p),true);A.equal(Disc.verifyNpcMeridian(s,p),true);
 A.deepEqual(s.player.skills.cultivation,player);
 const snapshot=JSON.stringify(s),view=require('../rules/physical-capability').readNpc(s,p.actorId);
 A.equal(JSON.stringify(s),snapshot);A.deepEqual(view.earnedSkills.cultivation,actual);
 // Negative-only tamper fixture: re-seal a second non-PP decision on the
 // already occupied Soul day. Even non-overlapping hours cannot buy a reroll.
 const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id],row=fp.meridianTraining.sessions[0];
 row.source.day=soul.source.day;row.source.startMinute=soul.source.startMinute+soul.source.actualMinutes;
 row.source.actualMinutes=5;row.source.accepted=false;row.source.check=null;
 delete row.source.skillBefore;delete row.source.skillAfter;delete row.source.candidateResponse;
 row.seal=hash(row.source);
 A.throws(()=>shared.timeline(fp),/Duplicate or overlapping independent discipline decision/);
 A.equal(Early.verify(forged,fp),false);A.equal(Disc.verifyNpcMeridian(forged,fp),false);
 A.equal(JSON.stringify(s),snapshot);
 // A correctly hashed but mechanically false receipt may look valid to
 // chronology alone; it must never lend skill to a new witnessed action.
 const corrupt=structuredClone(s),cp=Realm.peek(corrupt).emergentPeople.people[p.id],wrong=cp.originalEarlyDisciplinePreparation.soul.sessions[0];
 wrong.source.skillAfter.xp+=9;wrong.seal=hash(wrong.source);
 A.deepEqual(shared.timeline(cp).read().cultivation,actual);
 A.equal(shared.verifySources(corrupt,cp),false);
 const frozen=JSON.stringify(corrupt);
 A.throws(()=>shared.assertCrossOwnerSources(corrupt,cp,'meridian'),/cross-owner cultivation history/);
 A.throws(()=>require('../rules/physical-capability').readNpc(corrupt,cp.actorId),/cultivation proof/);
 A.equal(JSON.stringify(corrupt),frozen);
 A.equal(shared.verifySources(s,p),true);
 console.log('P2 unified witnessed Cultivation PASS: '+JSON.stringify({soulAccepted:true,meridianAccepted:q.accepted,shared:actual,noDoubleDay:true}));
}

 // Actual independent bounded physical task on ordinary source-born adults.
 // Reuse the existing separate consent fixtures; neither chooses a check.
 for(const accepted of [true,false]){
  const {s,p,body}=fixture('body',accepted,accepted?921204:921205,true);
  const Task=require('../rules/independent-bounded-force'),Physical=require('../rules/physical-capability'),Q=require('../rules/typed-quantity');
  Core.event(s,'story','The present adult is offered a voluntary controlled physical assessment against a calibrated resistance.',{
   origin:Task.WITNESS,actorId:p.actorId,individualOriginHash:p.originHash,location:s.world.location,presenceHash:p.shift.hash,
   calibratedResistance:Q.make('force','100'),apparatus:'A fixed spring resistance instrument with a calibrated one hundred newton setting.',
   controlledContact:'The adult can apply controlled hand pressure to the stationary calibrated instrument.',
   noActiveReinforcement:true,noAssistedOutput:true,noInjuryIntent:true});
  const args={actorId:p.actorId,witnessIndex:s.log.length-1},start=s.world.minutes,stock=body.stamina,playerRng=s.rngState;
  // A single-source or ordinary individual cannot use a fabricated paired countertest.
  const badPair=structuredClone(s);badPair.log[args.witnessIndex].details.pairedCompatibility={structureSignature:'a'.repeat(64)};
  const frozenPair=JSON.stringify(badPair);A.throws(()=>Task.attempt(badPair,args),/No genuine paired anatomy/);A.equal(JSON.stringify(badPair),frozenPair);
  const before=JSON.stringify(s);A.throws(()=>Task.attempt(s,{...args,completed:true}));A.equal(JSON.stringify(s),before);
  const result=Task.attempt(s,args),row=p.candidateBoundedForceTasks[0];
  A.equal(result.accepted,accepted);A.equal(s.world.minutes,start+(accepted?30:5));A.equal(body.stamina,stock-(accepted?2:0));A.equal(s.rngState,playerRng);
  A.equal(result.completed,row.source.check?.success===true);
  const capability=Physical.readNpc(s,p.actorId);
  A.equal(capability.exactAge,null);A.equal(capability.operationalCapabilities,null);
  A.equal(!!capability.verifiedFunctionalEvidence.force,result.completed);
  A.deepEqual(capability.earnedSkills.survival,{rank:0,xp:0});
  A.deepEqual(p.originalEarlyDisciplinePreparation,undefined);
  const frozen=JSON.stringify(s);A.throws(()=>Task.attempt(s,args),/unused physical decision day/);A.equal(JSON.stringify(s),frozen);
  A.throws(()=>Early.practice(s,{actorId:p.actorId,system:'body'}),/already.*chose|already.*made|injury/);A.equal(JSON.stringify(s),frozen);
  const changed=structuredClone(s),cp=Realm.peek(changed).emergentPeople.people[p.id],cr=cp.candidateBoundedForceTasks[0];
  cr.source.completed=!cr.source.completed;cr.seal=hash(cr.source);
  A.throws(()=>Physical.readNpc(changed,p.actorId),/Inconsistent independent bounded force/);
  console.log('P2 independent bounded force task '+JSON.stringify({accepted,result:result.completed,actualTime:result.minutes,staminaSpent:result.staminaSpent,exactAge:null,noNewPP:true}));
 }

 // Movement uses the SAME original personal decision ledger, same cost,
 // exact ramp arithmetic, no new skill or fabricated mature baseline.
 {
  const {s,p,body}=fixture('body',true,921204,true);
  const Task=require('../rules/independent-bounded-force'),Physical=require('../rules/physical-capability'),Q=require('../rules/typed-quantity');
  const details={origin:Task.MOVEMENT,actorId:p.actorId,individualOriginHash:p.originHash,location:s.world.location,presenceHash:p.shift.hash,
   boundedMovementTask:{course:'A measured straight two metre controlled walking lane.',stableFooting:'Dry level ground without obstructions or loose stones.',
    clearRunout:'Clear additional space to decelerate gradually after the endpoint.',distance:Q.make('distance','2000'),elapsed:Q.make('elapsed','4000000'),fromRestConstantRamp:true,noAssistedOutput:true,noInjuryIntent:true},
   noActiveReinforcement:true,noAssistedOutput:true,noInjuryIntent:true};
  Core.event(s,'story','The adult is offered a voluntary controlled walking assessment on the marked lane.',{...details,boundedMovementTask:{...details.boundedMovementTask,distance:Q.make('distance','100000')}});
  const invalid=JSON.stringify(s);A.throws(()=>Task.attempt(s,{actorId:p.actorId,witnessIndex:s.log.length-1}),/bounded 2m/);A.equal(JSON.stringify(s),invalid);
  Core.event(s,'story','The adult is offered a voluntary controlled walking assessment on the marked lane.',details);
  const start=s.world.minutes,stock=body.stamina,rng=s.rngState,result=Task.attempt(s,{actorId:p.actorId,witnessIndex:s.log.length-1});
  A.equal(result.accepted,true);A.equal(s.world.minutes,start+30);A.equal(body.stamina,stock-2);A.equal(s.rngState,rng);
  const row=p.candidateBoundedForceTasks[0];
  A.deepEqual(row.source.movementDemand,{speed:Q.make('speed','1000'),acceleration:Q.make('acceleration','250')});
  const view=Physical.readNpc(s,p.actorId);A.equal(!!view.verifiedFunctionalEvidence.movement,result.completed);A.equal(view.exactAge,null);
  A.equal(view.operationalCapabilities,null);A.deepEqual(view.earnedSkills.survival,{rank:0,xp:0});
  const bad=structuredClone(s),bp=Realm.peek(bad).emergentPeople.people[p.id],br=bp.candidateBoundedForceTasks[0];
  br.source.movementDemand.acceleration=Q.make('acceleration','1');br.seal=hash(br.source);
  A.throws(()=>Physical.readNpc(bad,p.actorId),/Inconsistent independent bounded movement/);
  console.log('P2 independent bounded movement task '+JSON.stringify({accepted:result.accepted,completed:result.completed,demand:row.source.movementDemand,noAgeInference:true}));
 }
