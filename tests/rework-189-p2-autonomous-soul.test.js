'use strict';
// No synthetic Soul Phase, reserve, ranks or prior practice. Original independent
// personal days, real shelter choice, original practice and rite owners only.
// A long calendar is not a guarantee of attainment.
const A=require('node:assert/strict'),E=require('../engine.js'),
 Rules=require('../rules'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Atlas=require('../world/atlas'),
 Lives=require('../world/independent-person-lives'),
 Unified=require('../rules/unified'),World=require('../rules/world'),
 Combat=require('../rules/combat'),Disc=require('../rules/disciplines'),
 Build=require('../rules/build'),
 Ladder=require('../world/independent-meridian-ladder'),
 Gates=require('../world/independent-meridian-gates'),
 Power=require('../world/independent-original-power-days');
function next(n){n>>>=0;n^=n<<13;n^=n>>>17;n^=n<<5;
 return (n>>>0)||0x91e10da5;}
function born(){
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_soul',mode:'guided',age:18,path:'undecided'}).state;
 const w=Realm.ensure(s),people=People.ensure(w);
 const region=Atlas.regions.find(r=>{
  const place=People.siteFor(r.id);
  return !!place&&E.LOCATIONS[place]?.biome==='settlement';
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
  if(attrs.con>=11&&attrs.wis>=15&&
    1+Math.floor(next(c.rngState)/4294967296*100)<=chance){
   const score=4*attrs.wis+6*potential.soulDepth+
    4*potential.physicalAdaptation+4*potential.soulResilience+
    (c.personality==='curious'?5:0);
   if(score>best){p=c;best=score;}
  }
 }
 A.ok(p,'Only a source-born adult with a genuinely independently accepted safe-shelter night qualifies');
 p.shift=People.shift(p,0,w);
 s.world.location=People.siteFor(p.regionId);
 s.chatRuntime||={};
 const present=p.name+' is an uninjured, unarmed, unarmoured adult here at '+
  s.world.location+', physically witnessed in this present scene.';
 s.chatRuntime.scene='An independent present adult can be examined: '+present;
 Lives.enroll(s,{actorId:p.actorId,interests:['soul'],
  motivation:'Independent interest in genuine Soul preparation without any promised instruction or inheritance',
  witness:present});
 const link=Unified.linkWitnessedHuman(s,{npcId:p.actorId,witness:present});
 A.equal(link.created,true);
 const combatant=Combat.get(s,link.id);
 A.equal(!!p.meridianTraining,false);
 A.equal(!!p.originalMeridianLadder,false);
 A.equal(!!p.originalMeridianGates,false);
 A.equal(Unified.verifyNpcNightHistory(s,p.actorId),true);
 const early=s.world.minutes;
 E.advance(s,16*60+30-early);World.finalizeTime(s,early);
 const shelter=p.name+
  ' voluntarily settles into a personally witnessed safe room for sleep at home, for eight continuous hours.';
 s.chatRuntime.scene="The safe room and the person's choice are directly witnessed: "+shelter;
 const rest=Unified.witnessedNpcNightSleep(s,{actorId:p.actorId,witness:shelter});
 A.equal(rest.freelyAccepted,true);
 A.equal(rest.elapsedMinutes,480);
 A.equal(p.originalOvernightRestDecisions[0].source.accepted,true);
 A.equal(rest.originalSourceBoundQiRestored,0,
  'An unawakened adult has no Meridian Qi to recover');
 return {s,p,combatant};
}


const Early=require('../rules/independent-original-discipline-preparation');
const {s,p,combatant}=born(),skill=structuredClone(s.player.skills.cultivation),
 playerSoul=structuredClone(s.player.soul);
let days=0,witnessedReady=null;
while(days<3600&&!p.originalFirstPowerMilestones?.soul){
 const start=s.world.minutes,prepared=p.originalEarlyDisciplinePreparation?.soul;
 // Observe daily near genuine readiness to retain a disposable alternative
 // historical state for the separately witnessed route, not a live reroll.
 const step=prepared?.points>=90?1:Math.min(30,3600-days);
 E.advance(s,step*1440);World.finalizeTime(s,start);days+=step;
 if(!witnessedReady&&Early.candidateReady(p.originalEarlyDisciplinePreparation?.soul)&&!p.originalFirstPowerMilestones?.soul)
  witnessedReady=structuredClone(s);
 A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
 A.deepEqual(s.player.skills.cultivation,skill);A.deepEqual(s.player.soul,playerSoul);
 if(days%360===0){const r=p.originalEarlyDisciplinePreparation?.soul;
  console.log('P2 autonomous Soul sample '+JSON.stringify({days,points:r?.points,facets:r?.candidateFacets,skill:r?.candidateSkill,rows:r?.sessions.length,wounds:combatant.wounds}));}
}
const record=p.originalEarlyDisciplinePreparation?.soul,phase=p.originalFirstPowerMilestones?.soul;
A.ok(phase,'Actual candidate independent Soul Perception required: '+JSON.stringify({days,points:record?.points,facets:record?.candidateFacets,skill:record?.candidateSkill,rows:record?.sessions.length}));
A.equal(Early.verify(s,p),true);
const rite=record.sessions.find(x=>x.source.outcome==='breakthrough');
A.ok(rite);A.equal(phase.originalSourceHash,rite.seal);
A.equal(phase.phase,1);A.equal(rite.source.effect.soulReserve,0);A.ok(phase.maxSoulReserve>0);
let recoveryDays=0;
for(let i=0;i<12&&phase.soulReserve<phase.maxSoulReserve;i++){
 const start=s.world.minutes;E.advance(s,15*1440);World.finalizeTime(s,start);recoveryDays+=15;
 A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
}
const rests=record.soulRests||[];A.ok(rests.length>0);A.equal(phase.soulReserve,phase.maxSoulReserve);
A.equal(phase.soulReserve,rests.reduce((n,x)=>n+x.source.restoredReserve,0));
A.equal(new Set(rests.map(x=>x.source.completedDay)).size,rests.length);
A.equal(phase.perceptionRangeMetres,10);A.equal(phase.noUnlearnedSoulArt,true);
A.equal(p.originalSoulThreadTwo,undefined);
const work=record.sessions.slice(record.sessions.findLastIndex(x=>x.source.outcome==='backlash')+1).filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted);
A.deepEqual(work.at(-1).source.candidateResponse.facets,{selfPerception:50000,selfStability:50000});
const snapshot=JSON.stringify(s),view=require('../rules/physical-capability').readNpc(s,p.actorId);
A.equal(JSON.stringify(s),snapshot);
A.deepEqual(view.contributions.soul.earnedEarlyStructures,['phase1']);
A.equal(view.contributions.soul.noMindreading,true);
A.equal(view.contributions.soul.sourceSeal,rite.seal);
A.equal(view.operationalCapabilities,null);
const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
fp.originalFirstPowerMilestones.soul.soulReserve++;A.equal(Early.verify(forged,fp),false);
const altered=structuredClone(s),ap=Realm.peek(altered).emergentPeople.people[p.id];
ap.originalEarlyDisciplinePreparation.soul.candidateSkill.xp++;A.equal(Early.verify(altered,ap),false);
const badNight=structuredClone(s),bp=Realm.peek(badNight).emergentPeople.people[p.id],row=bp.originalEarlyDisciplinePreparation.soul.soulRests[0];
row.source.restoredReserve++;row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
A.equal(Early.verify(badNight,bp),false);
console.log('P2 autonomous candidate Soul Phase I PASS: '+JSON.stringify({days,day:rite.source.day,degree:rite.source.check.degree,skill:record.candidateSkill,maxReserve:phase.maxSoulReserve,currentReserve:phase.soulReserve,recoveryDays,verifiedPositiveNights:rests.length,perception:phase.perceptionRangeMetres,relative:view.contributions.soul.relativePermille,actualPractices:record.sessions.filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted).length,noMindreading:true}));

// A separate, explicitly disposable counterfactual from an actually earned
// readiness point. The autonomous result above is unchanged and is never
// reclassified as a witnessed rite. No chosen die, grant, or edited body.
A.ok(witnessedReady,'Genuine pre-rite preparation checkpoint is required');
{
 const branch=witnessedReady,person=Realm.peek(branch).emergentPeople.people[p.id],
  body=Combat.get(branch,'npc_'+person.id),First=require('../rules/independent-original-first-milestones'),
  Presence=require('../world/person-presence'),Core=require('../rules/core'),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
 let attempted=0,refused=0,formed=null;
 const playerSoulBefore=structuredClone(branch.player.soul),playerSkillBefore=structuredClone(branch.player.skills.cultivation);
 for(let i=0;i<120&&!person.originalFirstPowerMilestones?.soul;i++){
  const day=Math.floor(branch.world.minutes/1440),when=day*1440+600;
  if(branch.world.minutes<when){const before=branch.world.minutes;E.advance(branch,when-before);World.finalizeTime(branch,before);}
  const preparation=person.originalEarlyDisciplinePreparation.soul,
   here=Presence.resolve(Realm.peek(branch),person.actorId,branch.world.location,day,branch.world.minutes%1440);
  if(branch.world.minutes%1440<=900&&here?.presence?.hash===person.shift?.hash&&person.status==='active'&&body.status==='ok'&&!body.wounds.some(x=>x>0)&&body.stamina>=1&&
   Early.candidateReady(preparation)&&preparation.cooldownUntil<=day&&Early.candidateUsedDay(person)<day){
   const before=branch.world.minutes,rng=branch.rngState,minute=before,
    stock=body.stamina;
   Core.event(branch,'story','The prepared practitioner is physically present and has a genuine uninterrupted opportunity for the original Soul Perception rite.',{
    origin:'gm-witnessed-original-discipline-opportunity-v1',actorId:person.actorId,system:'soul',target:'phase1',action:'rite'});
   const out=First.practice(branch,{actorId:person.actorId,system:'soul',witnessIndex:branch.log.length-1});
   const row=preparation.sessions.at(-1),q=row.source;
   A.equal(q.startMinute,minute);A.equal(q.gmSceneWitness.details.action,'rite');
   A.equal(q.offscreenOpportunity,undefined);A.equal(branch.rngState,rng);
   A.equal(branch.world.minutes,before+out.elapsedMinutes);
   A.equal(body.stamina,stock);A.equal(Early.verify(branch,person),true);
   A.deepEqual(branch.player.soul,playerSoulBefore);A.deepEqual(branch.player.skills.cultivation,playerSkillBefore);
   if(q.accepted)attempted++;else refused++;
   const same=JSON.stringify(branch);A.throws(()=>First.practice(branch,{actorId:person.actorId,system:'soul',witnessIndex:branch.log.length-1}));A.equal(JSON.stringify(branch),same);
   if(q.outcome==='breakthrough'){formed=row;break;}
  }
  const before=branch.world.minutes,nextDay=(day+1)*1440+30;
  E.advance(branch,nextDay-before);World.finalizeTime(branch,before);
 }
 A.ok(formed,'Positive witnessed Soul rite remains unproven: '+JSON.stringify({attempted,refused,autonomousCompletion:!!person.originalFirstPowerMilestones?.soul}));
 A.equal(person.originalFirstPowerMilestones.soul.originalSourceHash,formed.seal);
 A.equal(person.originalFirstPowerMilestones.soul.soulReserve,0);
 const view=require('../rules/physical-capability').readNpc(branch,person.actorId);
 A.deepEqual(view.contributions.soul.earnedEarlyStructures,['phase1']);
 A.equal(view.contributions.soul.sourceSeal,formed.seal);
 const bad=structuredClone(branch),bp=Realm.peek(bad).emergentPeople.people[p.id],row=bp.originalEarlyDisciplinePreparation.soul.sessions.find(x=>x.seal===formed.seal);
 row.source.gmSceneWitness.details.actorId='emergent:person_999999';
 row.source.originalSceneHash=hash(row.source.gmSceneWitness);row.seal=hash(row.source);
 A.equal(Early.verify(bad,bp),false);
 console.log('P2 genuinely witnessed candidate Soul rite PASS: '+JSON.stringify({day:formed.source.day,degree:formed.source.check.degree,attempted,refused,noFreeReserve:true}));
}

 // Genuine earned Soul Phase I actor: separate chronological voluntary
 // opportunities, no stat edits, no chosen RNG, no same-day retry.
 {
  const Task=require('../rules/independent-bounded-force'),Q=require('../rules/typed-quantity'),Core=require('../rules/core'),
   Physical=require('../rules/physical-capability'),Presence=require('../world/person-presence');
  let force=null,movement=null,offered=0;
  for(let i=0;i<120&&(!force||!movement);i++){
   const day=Math.floor(s.world.minutes/1440),at=day*1440+600;
   if(s.world.minutes<at){const before=s.world.minutes;E.advance(s,at-before);World.finalizeTime(s,before);}
   const here=Presence.resolve(Realm.peek(s),p.actorId,s.world.location,day,s.world.minutes%1440)?.presence;
   const view=Physical.readNpc(s,p.actorId);
   if(s.world.minutes%1440<=900&&here?.hash===p.shift?.hash&&p.status==='active'&&view.supportedIntrinsicRelative!==null&&
    !view.physicalTaskConditionBlockers.length&&Early.candidateUsedDay(p)<day){
    const kind=force?'movement':'force',witness={origin:force?Task.MOVEMENT:Task.WITNESS,actorId:p.actorId,individualOriginHash:p.originHash,location:s.world.location,presenceHash:here.hash,
     noActiveReinforcement:true,noAssistedOutput:true,noInjuryIntent:true,...(force?{boundedMovementTask:{course:'A measured two metre lane with a marked endpoint.',stableFooting:'Dry firm level ground with no loose stones or obstacles.',clearRunout:'A clear additional lane for gradual ordinary deceleration.',distance:Q.make('distance','2000'),elapsed:Q.make('elapsed','4000000'),fromRestConstantRamp:true,noAssistedOutput:true,noInjuryIntent:true}}:{calibratedResistance:Q.make('force','100'),apparatus:'A calibrated fixed spring instrument set at one hundred newtons.',controlledContact:'Controlled hand pressure against the stationary instrument.'})};
    Core.event(s,'story','The present Soul practitioner is offered a voluntary controlled physical task.',witness);
    const rng=s.rngState,stock=combatant.stamina,minute=s.world.minutes,skills=structuredClone(view.earnedSkills);
    const out=Task.attempt(s,{actorId:p.actorId,witnessIndex:s.log.length-1});offered++;
    A.equal(s.rngState,rng);A.equal(s.world.minutes,minute+out.minutes);A.equal(combatant.stamina,stock-out.staminaSpent);
    const post=Physical.readNpc(s,p.actorId);A.deepEqual(post.earnedSkills,skills);A.equal(post.contributions.soul.sourceSeal,rite.seal);
    if(out.completed){if(kind==='force')force=post.verifiedFunctionalEvidence.force;else movement=post.verifiedFunctionalEvidence.movement;}
   }
   if(force&&movement)break;
   const before=s.world.minutes;E.advance(s,(day+1)*1440+30-before);World.finalizeTime(s,before);
  }
  A.ok(force&&movement,'Actual independent Soul practitioner force and movement successes required: '+JSON.stringify({offered,force:!!force,movement:!!movement}));
  A.deepEqual(force.resistance,Q.make('force','100'));
  A.deepEqual(movement.demand,{speed:Q.make('speed','1000'),acceleration:Q.make('acceleration','250')});
  const latest=Physical.readNpc(s,p.actorId),before=JSON.stringify(s);
  A.equal(latest.independentPairEligible,false);
  A.equal(latest.functionalTaskReadiness.force.actualOutputGuaranteed,false);
  A.equal(latest.functionalTaskReadiness.movement.independentDecisionRequired,true);
  A.equal(JSON.stringify(s),before);
  const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id],
   row=fp.candidateBoundedForceTasks.find(x=>x.source.completed),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
  row.source.structureSignature=hash({foundation:fp.mechanicalFoundation.seal,structures:[]});
  row.seal=hash(row.source);
  A.throws(()=>Physical.readNpc(forged,fp.actorId),/anatomy did not exist at assessment time/);
  const exhausted=structuredClone(s);exhausted.table.combatants['npc_'+p.id].stamina=0;
  const tired=Physical.readNpc(exhausted,p.actorId);
  A.deepEqual(tired.verifiedFunctionalEvidence,latest.verifiedFunctionalEvidence);
  A.ok(tired.functionalTaskReadiness.force.blockers.includes('insufficient-task-stamina'));
  A.ok(tired.functionalTaskReadiness.movement.blockers.includes('insufficient-task-stamina'));
  console.log('P2 attained independent Soul physical tasks PASS: '+JSON.stringify({offered,force,movement,exactAge:null,noPlayerProgress:true}));
 }

 // The prior genuine Soul route contains actual old daily records,
 // not newly invented history or generic proof hashes.
 {
  const life=Realm.peek(s).independentPersonLives.people[p.id],
   row=p.originalEarlyDisciplinePreparation.soul.sessions.find(x=>x.source.offscreenOpportunity?.independentLifeDay<life.history[0].source.day);
  A.ok(row,'Actual retired Soul day required');
  A.equal(Power.verifyEvidence(s,p,row.source),true);
  const forged=structuredClone(row.source),h=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
  forged.offscreenOpportunity.dailyProof.focus='arcane';
  forged.offscreenOpportunity.independentDailySourceHash=h(forged.offscreenOpportunity.dailyProof);
  forged.originalSceneHash=h(forged.offscreenOpportunity);
  A.equal(Power.verifyEvidence(s,p,forged),false);
  console.log('P2 retired autonomous Soul day source PASS: distinct original focus retained');
 }
