'use strict';
// No synthetic Foundation points, ranks, meridians, Gates, Qi, prior combat
// body or stage receipts. One truly generated independent person's original
// daily decisions, one genuinely witnessed voluntary first safe night, and
// the EXISTING Meridian source owners alone may advance this individual.
// A long calendar is NOT a guarantee of a breakthrough.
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
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_foundation',mode:'guided',age:18,path:'undecided'}).state;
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
   const score=4*attrs.wis+6*potential.meridianBreadth+
    4*potential.physicalAdaptation+4*potential.gateStability+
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
 Lives.enroll(s,{actorId:p.actorId,interests:['meridian'],
  motivation:'Independent interest in genuine Meridian preparation without any promised instruction or inheritance',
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

// Long required acceptance: do not alter actual autonomous days or assign
// training, skills, recovery, consent, rolls or a prior stage.
const {s,p,combatant}=born(),skill=structuredClone(s.player.skills.cultivation),
 stage=s.player.meridian.stage,base= combatant.maxStamina;
let days=0,done=false;
for(let i=0;i<36&&!done;i++){
 const start=s.world.minutes;
 E.advance(s,30*1440);World.finalizeTime(s,start);days+=30;
 A.equal(Disc.verifyNpcMeridian(s,p),true);
 A.equal(Power.verifyNights(s,p),true);
 A.equal(s.player.meridian.stage,stage);
 done=p.meridianTraining?.earnedStage===1;
}
const record=p.meridianTraining;
A.ok(done,'Actual autonomous candidate Foundation must be earned within assessment: '+JSON.stringify({days,skill:record?.candidateSkill,points:record?.points,rows:record?.sessions.length,condition:combatant.status,wounds:combatant.wounds}));
const success=record.sessions.find(x=>x.source.outcome==='breakthrough').source;
A.equal(success.staminaBefore,success.staminaAfter);
A.equal(success.maxStaminaAfter,success.maxStaminaBefore+Build.meridianProfile(1).bonuses.stamina);
A.equal(combatant.maxStamina,base+Build.meridianProfile(1).bonuses.stamina+(p.originalFirstPowerMilestones?.body?2:0));
A.ok(record.candidateSkill.rank>=1);
A.ok(record.sessions.every(x=>x.source.offscreenOpportunity?.dailyProof));
 // The genuine early Foundation day must remain source-checkable after
 // ordinary history truncation; a re-sealed false archived action is not
 // made real merely by replacing its hash.
 {
  const life=Realm.peek(s).independentPersonLives.people[p.id],
   row=record.sessions.find(x=>x.source.offscreenOpportunity.independentLifeDay<life.history[0].source.day);
  A.ok(row,'Genuine retired Foundation day required');
  A.equal(Power.verifyEvidence(s,p,row.source),true);
  const h=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
  for(const falsify of [
   proof=>{proof.action='rest'},
   proof=>{proof.actorId='emergent:person_999999'},
   proof=>{proof.rngAfter=proof.rngBefore},
   proof=>{proof.day++}
  ]){
   const q=structuredClone(row.source),x=q.offscreenOpportunity;falsify(x.dailyProof);
   x.independentDailySourceHash=h(x.dailyProof);q.originalSceneHash=h(x);
   A.equal(Power.verifyEvidence(s,p,q),false);
  }
  const q=structuredClone(row.source);delete q.offscreenOpportunity.dailyProof;q.originalSceneHash=h(q.offscreenOpportunity);
  A.equal(Power.verifyEvidence(s,p,q),false);
  console.log('P2 retired autonomous Foundation day source PASS: actual archived activity, resealed wrong action/actor/RNG/date and absent daily proof rejected');
 }
// The next stage may already have begun during the final 30-day sample.
A.ok(!p.originalMeridianLadder||p.originalMeridianLadder.stage===1||p.originalMeridianLadder.stage===2);
A.deepEqual(p.knownTechniques,[]);
A.deepEqual(s.player.skills.cultivation,skill);
const snapshot=JSON.stringify(s);
A.equal(Disc.verifyNpcMeridian(s,p),true);A.equal(JSON.stringify(s),snapshot);
const tampered=structuredClone(s),other=Realm.peek(tampered).emergentPeople.people[p.id];
other.meridianTraining.candidateSkill.xp++;
A.equal(Disc.verifyNpcMeridian(tampered,other),false);
console.log('P2 autonomous candidate Foundation PASS: '+JSON.stringify({days,skill:record.candidateSkill,quality:record.foundationQuality,practice:record.sessions.filter(x=>x.source.accepted&&x.source.origin.endsWith('practice-v1')).length,riteAttempts:record.sessions.filter(x=>x.source.origin.endsWith('rite-v1')).length}));

// Continue exactly the same life. No new founder, prior skills or staged
// receipts; actual world opportunities and recovery remain authoritative.
const Phys=require('../rules/physical-capability'),M=require('../rules/meridian-early-capability');
const foundationView=Phys.readNpc(s,p.actorId);
A.equal(foundationView.exactAge,null);
A.equal(foundationView.operationalCapabilities,null);
A.equal(foundationView.contributions.meridian.relativePermille.force>=M.relative(record.foundationQuality).force,true);
// Separate continuation of the same genuinely earned Foundation.
// Preserve the unmodified autonomous chain below. A practical local
// opportunity need not wait for a random daily activity selection.
// The human remains free to accept/refuse; no chosen method or check.
{
 const branch=structuredClone(s),person=Realm.peek(branch).emergentPeople.people[p.id],
  body=branch.table.combatants['npc_'+p.id],Core=require('../rules/core'),Presence=require('../world/person-presence'),
  Early=require('../rules/independent-original-discipline-preparation');
 let offers=0,attempts=0,positive=0,refused=0;
 for(let i=0;i<240&&person.originalMeridianLadder?.stage!==2;i++){
  const day=Math.floor(branch.world.minutes/1440),at=day*1440+600;
  if(branch.world.minutes<at){const before=branch.world.minutes;E.advance(branch,at-before);World.finalizeTime(branch,before);}
  const here=Presence.resolve(Realm.peek(branch),person.actorId,branch.world.location,day,branch.world.minutes%1440)?.presence,
   t=person.originalMeridianLadder?.awakening;
  if(branch.world.minutes%1440<=900&&here?.hash===person.shift?.hash&&person.status==='active'&&body.status==='ok'&&
   body.stamina>=1&&body.wounds.every(x=>x===0)&&Early.candidateUsedDay(person)<day&&(!t||t.cooldownUntil<=day)&&
   !person.history.some(h=>h.day===day&&h.type==='independent-life'&&h.choice==='livelihood-work')){
   const ready=t?.points===Disc.KEYS.meridian.tracks.awakening[0]&&Object.keys(t.methods).length>=2&&t.successfulMethods.length>=2;
   Core.event(branch,'story','The individual is offered a quiet private opportunity to practise primary meridian mapping or undertake the prepared rite.',{
    origin:Disc.NPC_DISCIPLINE_WITNESS,actorId:person.actorId,system:'meridian',target:'awakening',action:ready?'rite':'practice'});
   const args={actorId:person.actorId,witnessIndex:branch.log.length-1},minute=branch.world.minutes,rng=branch.rngState,stock=body.stamina,
    before=JSON.stringify(branch);
   A.throws(()=>Ladder.witnessed(branch,{...args,roll:20}));A.equal(JSON.stringify(branch),before);
   if(offers===0){const wrong=structuredClone(branch);wrong.log[args.witnessIndex].details.actorId='emergent:person_999999';const frozen=JSON.stringify(wrong);A.throws(()=>Ladder.witnessed(wrong,args),/genuine current witnessed/);A.equal(JSON.stringify(wrong),frozen);}
   const result=Ladder.witnessed(branch,args);offers++;
   const row=person.originalMeridianLadder.awakening.sessions.at(-1),q=row.source;
   A.equal(q.gmSceneWitness.details.actorId,person.actorId);A.equal(q.offscreenOpportunity,undefined);
   A.equal(branch.world.minutes,minute+q.actualMinutes);A.equal(branch.rngState,rng);
   A.equal(body.stamina,stock-(q.origin===Ladder.PREP&&q.accepted?1:0));
   A.equal(result.actualOriginalCheck,q.accepted);if(q.accepted)attempts++;else refused++;
   if(q.origin===Ladder.PREP&&q.check?.success)positive++;
   A.equal(Disc.verifyNpcMeridian(branch,person),true);
   const frozen=JSON.stringify(branch);A.throws(()=>Ladder.witnessed(branch,args),/Unused independent|Foundation before Awakening/);A.equal(JSON.stringify(branch),frozen);
  }
  if(person.originalMeridianLadder?.stage===2)break;
  const before=branch.world.minutes;E.advance(branch,(day+1)*1440+30-before);World.finalizeTime(branch,before);
 }
 A.ok(attempts&&positive,'Actual positive witnessed Awakening preparation required: '+JSON.stringify({offers,attempts,positive,refused}));
 A.equal(person.originalMeridianLadder?.stage,2,'Actual witnessed-path Awakening required: '+JSON.stringify({offers,attempts,positive,refused,points:person.originalMeridianLadder?.awakening.points,region:person.regionId,wounds:body.wounds}));
 const actual=person.originalMeridianLadder.awakening.sessions.find(x=>x.source.origin===Ladder.RITE&&x.source.outcome==='breakthrough');
 A.ok(actual.source.gmSceneWitness,'The demonstrated alternative must use the same owner through a witnessed rite');
 A.equal(actual.source.energyAfter.currentQi,0);
 const bad=structuredClone(branch),bp=Realm.peek(bad).emergentPeople.people[p.id],row=bp.originalMeridianLadder.awakening.sessions.find(x=>x.source.gmSceneWitness),
  h=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
 row.source.gmSceneWitness.details.actorId='emergent:person_999999';row.source.originalSceneHash=h(row.source.gmSceneWitness);row.seal=h(row.source);
 A.equal(Disc.verifyNpcMeridian(bad,bp),false);
 console.log('P2 practical witnessed Awakening PASS: '+JSON.stringify({offers,attempts,positive,refused,day:actual.source.day,degree:actual.source.check.degree,noFreeQi:true}));
}
let nextDays=0;
for(let i=0;i<60&&p.originalMeridianLadder?.stage!==2;i++){
 const start=s.world.minutes;
 E.advance(s,30*1440);World.finalizeTime(s,start);nextDays+=30;
 A.equal(Disc.verifyNpcMeridian(s,p),true);
 A.equal(Power.verifyNights(s,p),true);
}
const ladder=p.originalMeridianLadder;
A.ok(ladder?.stage===2,'Actual independent Awakening required: '+JSON.stringify({nextDays,skill:ladder?.awakening.candidateSkill,points:ladder?.awakening.points,rows:ladder?.awakening.sessions.length,condition:combatant.status,wounds:combatant.wounds}));
A.equal(ladder.primaryMapped,12);A.equal(ladder.awareness,12);
A.equal(ladder.awakening.sessions.at(-1).source.energyAfter.currentQi,0);
A.ok(ladder.energy.maxQi>0);A.ok(ladder.energy.currentQi<=ladder.energy.maxQi);
A.equal(combatant.maxStamina,base+Build.meridianProfile(1).bonuses.stamina+(p.originalFirstPowerMilestones?.body?2:0));
A.ok(ladder.awakening.candidateSkill.rank>=record.candidateSkill.rank);
const earned=ladder.awakening.sessions.at(-1),viewBefore=JSON.stringify(s),view=Phys.readNpc(s,p.actorId);
A.equal(JSON.stringify(s),viewBefore);
const alreadyOpened=p.originalMeridianGates?.gates?.[0]||null;
A.deepEqual(view.contributions.meridian.earnedEarlyStructures,alreadyOpened?['foundation','awakening','gate-1']:['foundation','awakening']);
A.equal(view.contributions.meridian.sourceSeal,alreadyOpened?alreadyOpened.sourceHash:earned.seal);
A.deepEqual(view.contributions.meridian.relativePermille,M.relative(record.foundationQuality,earned.source.check.degree,alreadyOpened?.quality??null));
A.equal(view.operationalCapabilities,null);
A.ok((p.originalMeridianGates?.gates?.length||0)<=1);
A.deepEqual(s.player.skills.cultivation,skill);
const bad=structuredClone(s),badPerson=Realm.peek(bad).emergentPeople.people[p.id];
badPerson.originalMeridianLadder.energy.currentQi++;
A.equal(Disc.verifyNpcMeridian(bad,badPerson),false);
console.log('P2 autonomous candidate Awakening PASS: '+JSON.stringify({nextDays,skill:ladder.awakening.candidateSkill,primaryMapped:ladder.primaryMapped,maxQi:ladder.energy.maxQi,currentQi:ladder.energy.currentQi,quality:earned.source.check.degree,relative: view.contributions.meridian.relativePermille}));

let gateDays=0;
for(let i=0;i<36&&!p.originalMeridianGates?.gates?.length;i++){
 const start=s.world.minutes;
 E.advance(s,30*1440);World.finalizeTime(s,start);gateDays+=30;
 A.equal(Disc.verifyNpcMeridian(s,p),true);
}
const gateState=p.originalMeridianGates;
A.equal(gateState?.gates?.length,1,'Actual first individual Gate must be earned: '+JSON.stringify({gateDays,work:gateState?.gateWork,rows:gateState?.sessions.length}));
const gate=gateState.gates[0],receipt=gateState.sessions.find(x=>x.seal===gate.sourceHash).source;
A.equal(gate.number,1);A.equal(gate.band,'Lower');
A.equal(receipt.candidateResponse.complete,true);
A.equal(receipt.energyBefore.currentQi,receipt.energyAfter.currentQi);
A.equal(receipt.originalForceChoice,false);
A.equal(receipt.originalSkillRankBonus,2*ladder.awakening.candidateSkill.rank);
A.equal(combatant.maxStamina,base+Build.meridianProfile(1).bonuses.stamina+(p.originalFirstPowerMilestones?.body?2:0));
const finalBefore=JSON.stringify(s),final=Phys.readNpc(s,p.actorId);
A.equal(JSON.stringify(s),finalBefore);
A.deepEqual(final.contributions.meridian.earnedEarlyStructures,['foundation','awakening','gate-1']);
A.equal(final.contributions.meridian.sourceSeal,gate.sourceHash);
A.deepEqual(final.contributions.meridian.relativePermille,M.relative(record.foundationQuality,earned.source.check.degree,gate.quality));
A.equal(final.operationalCapabilities,null);
const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
fp.originalMeridianGates.sessions.find(x=>x.seal===gate.sourceHash).source.candidateResponse.next=2999;
A.equal(Disc.verifyNpcMeridian(forged,fp),false);
console.log('P2 autonomous candidate first Gate PASS: '+JSON.stringify({gateDays,quality:gate.quality,acceptedPractice:gateState.sessions.filter(x=>x.source.accepted).length,qiBefore:receipt.energyBefore.currentQi,qiAfter:receipt.energyAfter.currentQi,relative:final.contributions.meridian.relativePermille}));

// The same earned reserve is recovered by actual personally accepted
// nights from Awakening onwards, under one owner at a time. The first Gate
// may add no capacity (e.g. Sound quality); a full reserve must not create
// fake positive post-Gate recovery just to satisfy a test.
A.ok(receipt.energyAfter.maxQi>0);
let recoveryDays=0;
for(let i=0;i<12&&gateState.energy.currentQi<gateState.energy.maxQi;i++){
 const start=s.world.minutes;
 E.advance(s,15*1440);World.finalizeTime(s,start);recoveryDays+=15;
 A.equal(Disc.verifyNpcMeridian(s,p),true);
 A.equal(Power.verifyNights(s,p),true);
}
const Night=require('../world/independent-meridian-night-qi'),Crypto=require('node:crypto');
const beforeJournal=ladder.rests||[],inJournal=gateState.rests||[];
const nights=[...beforeJournal,...inJournal];
A.ok(nights.length>0,'Actual positive reserve recovery is required');
A.equal(gateState.energy.currentQi,gateState.energy.maxQi);
let current=0,previousEnd=earned.source.startMinute+earned.source.actualMinutes;
const daysSeen=new Set(),firstAttempt=gateState.sessions[0].source.startMinute;
for(const row of nights){
 const q=row.source;
 A.equal(q.origin,Night.ORIGIN);
 A.ok(q.completedMinute-480>=previousEnd);
 A.equal(daysSeen.has(q.completedDay),false);daysSeen.add(q.completedDay);
 if(beforeJournal.includes(row))A.ok(q.completedMinute<=firstAttempt);
 else A.ok(q.completedMinute-480>=firstAttempt);
 A.equal(q.energyBefore.currentQi,current);
 A.equal(q.restoredQi,Math.min(Night.RECOVER,q.energyBefore.maxQi-current));
 A.ok(q.restoredQi>0);
 current+=q.restoredQi;
 A.equal(q.energyAfter.currentQi,current);
 previousEnd=q.completedMinute;
}
A.equal(ladder.energy.currentQi,beforeJournal.reduce((sum,x)=>sum+x.source.restoredQi,0));
A.equal(gateState.energy.currentQi,current);
const preOpening=nights.filter(x=>x.source.completedMinute<=receipt.startMinute);
A.ok(preOpening.length>0,'A real pre-opening recovery must be observed in this independent life');
A.equal(receipt.energyBefore.currentQi,preOpening.reduce((sum,x)=>sum+x.source.restoredQi,0));
A.equal(gateState.gates.length,1);
A.equal(gateState.gates[0].sourceHash,gate.sourceHash);
A.deepEqual(s.player.skills.cultivation,skill);
A.equal(s.player.meridian.stage,stage);
const replayBefore=JSON.stringify(s);
A.equal(Disc.verifyNpcMeridian(s,p),true);
A.equal(JSON.stringify(s),replayBefore);
const tamperedRest=structuredClone(s),tp=Realm.peek(tamperedRest).emergentPeople.people[p.id];
const changedRest=tp.originalMeridianLadder.rests?.[0]||tp.originalMeridianGates.rests[0];
changedRest.source.restoredQi++;
changedRest.seal=Crypto.createHash('sha256').update(JSON.stringify(changedRest.source)).digest('hex');
A.equal(Disc.verifyNpcMeridian(tamperedRest,tp),false);
console.log('P2 autonomous candidate Awakening and Gate recovery PASS: '+JSON.stringify({recoveryDays,verifiedPositiveNights:nights.length,preGateJournalNights:beforeJournal.length,preOpeningNights:preOpening.length,openingQi:receipt.energyAfter.currentQi,currentQi:current,maxQi:gateState.energy.maxQi,noAdditionalGate:true}));
