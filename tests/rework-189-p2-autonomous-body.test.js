'use strict';
// No synthetic Body cycle, tissue or prior practice. Original independent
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
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_body',mode:'guided',age:18,path:'undecided'}).state;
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
  if(attrs.con>=15&&
    1+Math.floor(next(c.rngState)/4294967296*100)<=chance){
   const score=4*attrs.con+6*potential.physicalAdaptation+
    4*potential.evolutionaryPlasticity+4*potential.traitIntegration+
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
 Lives.enroll(s,{actorId:p.actorId,interests:['body'],
  motivation:'Independent interest in genuine Body preparation without any promised instruction or inheritance',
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
const {s,p,combatant}=born(),skill=structuredClone(s.player.skills.survival),
 playerBody=structuredClone(s.player.body),baseline=structuredClone(combatant),
 birth=structuredClone(p.mechanicalFoundation.baselineAttributes);
let days=0;
for(let i=0;i<160&&!p.originalFirstPowerMilestones?.body;i++){
 const start=s.world.minutes;
 E.advance(s,30*1440);World.finalizeTime(s,start);days+=30;
 A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
 A.deepEqual(s.player.skills.survival,skill);A.deepEqual(s.player.body,playerBody);
 if(i%12===11){const r=p.originalEarlyDisciplinePreparation?.body;
  console.log('P2 autonomous Body sample '+JSON.stringify({days,points:r?.points,facets:r?.candidateFacets,skill:r?.candidateSkill,rows:r?.sessions.length,wounds:combatant.wounds}));}
}
const record=p.originalEarlyDisciplinePreparation?.body,milestone=p.originalFirstPowerMilestones?.body;
A.ok(milestone,'Actual independent Muscle-Tendon refinement required: '+JSON.stringify({days,points:record?.points,facets:record?.candidateFacets,skill:record?.candidateSkill,rows:record?.sessions.length}));
A.equal(Early.verify(s,p),true);
const rite=record.sessions.find(x=>x.source.outcome==='breakthrough');
A.ok(rite);A.equal(milestone.originalSourceHash,rite.seal);
A.equal(milestone.completedCycle,'Muscle-Tendon Cycle');
A.equal(milestone.naturalStrengthIncrease,0);
A.equal(milestone.maxStaminaAfter,milestone.maxStaminaBefore+2);
A.equal(milestone.staminaAfter,milestone.staminaBefore);
A.equal(milestone.offMAfter,milestone.offMBefore);
A.equal(combatant.offM,baseline.offM);
A.equal(combatant.maxStamina,baseline.maxStamina+2+(p.originalBodyOrganCycleThree?.completed?2:0)+(p.meridianTraining?.earnedStage===1?Build.meridianProfile(1).bonuses.stamina:0));
A.deepEqual(p.mechanicalFoundation.baselineAttributes,birth);
A.ok(!p.originalBodyCycleTwo?.completed||p.originalBodyCycleTwo.originalCycleTwoSourceHash);
const work=record.sessions.slice(record.sessions.findLastIndex(x=>x.source.outcome==='backlash')+1).filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted);
A.deepEqual(work.at(-1).source.candidateResponse.facets,{muscle:75000,tendon:75000});
const snapshot=JSON.stringify(s),view=require('../rules/physical-capability').readNpc(s,p.actorId);
A.equal(JSON.stringify(s),snapshot);
A.equal(view.contributions.body.earnedEarlyStructures[0],'Muscle-Tendon Cycle');
A.equal(view.contributions.body.sourceSeal,p.originalBodyOrganCycleThree?.originalCycleThreeSourceHash||p.originalBodyCycleTwo?.originalCycleTwoSourceHash||rite.seal);
A.equal(view.contributions.body.actualConditionStillApplies,true);
A.equal(view.operationalCapabilities,null);
const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
fp.originalFirstPowerMilestones.body.staminaAfter++;A.equal(Early.verify(forged,fp),false);
const altered=structuredClone(s),ap=Realm.peek(altered).emergentPeople.people[p.id];
ap.originalEarlyDisciplinePreparation.body.candidateSkill.xp++;A.equal(Early.verify(altered,ap),false);
console.log('P2 autonomous candidate Body Cycle I PASS: '+JSON.stringify({days,day:rite.source.day,degree:rite.source.check.degree,skill:record.candidateSkill,staminaBefore:milestone.staminaBefore,staminaAfter:milestone.staminaAfter,maxBefore:milestone.maxStaminaBefore,maxAfter:milestone.maxStaminaAfter,relative:view.contributions.body.relativePermille,actualPractices:record.sessions.filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted).length,noLegacyForceStack:true}));

const Two=require('../rules/independent-original-body-cycle-two');
let nextDays=0;
for(let i=0;i<160&&!p.originalBodyCycleTwo?.completed;i++){
 const start=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,start);nextDays+=30;
 A.equal(Early.verify(s,p),true);A.equal(Two.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
 A.deepEqual(s.player.skills.survival,skill);A.deepEqual(s.player.body,playerBody);
 if(i%12===11){const r=p.originalBodyCycleTwo;
  console.log('P2 autonomous Body II sample '+JSON.stringify({nextDays,points:r?.points,facets:r?.candidateFacets,skill:r?.candidateSkill,rows:r?.sessions.length}));}
}
const second=p.originalBodyCycleTwo;
A.ok(second?.completed,'Actual independent Bone-Marrow refinement required: '+JSON.stringify({nextDays,points:second?.points,facets:second?.candidateFacets,rows:second?.sessions.length}));
A.equal(Two.verify(s,p),true);
A.equal(second.originalCycleOneSourceHash,rite.seal);
const riteTwo=second.sessions.find(x=>x.seal===second.originalCycleTwoSourceHash);
A.ok(riteTwo.source.startMinute>=rite.source.startMinute+rite.source.actualMinutes);
A.equal(riteTwo.source.toughnessAfter,riteTwo.source.toughnessBefore);
A.equal(riteTwo.source.seriousBoxAfter,riteTwo.source.seriousBoxBefore);
const firstWorkTwo=second.sessions.find(x=>x.source.candidateResponse).source;
A.deepEqual(firstWorkTwo.skillBefore,require('../rules/independent-candidate-skills').at(p,'body',firstWorkTwo.startMinute));
A.equal(combatant.toughness,baseline.toughness);A.deepEqual(combatant.boxes,baseline.boxes);
A.equal(combatant.offM,baseline.offM);A.deepEqual(p.mechanicalFoundation.baselineAttributes,birth);
const result=require('../rules/physical-capability').readNpc(s,p.actorId);
A.deepEqual(result.contributions.body.earnedEarlyStructures,['Muscle-Tendon Cycle','Bone-Marrow Cycle',...(p.originalBodyOrganCycleThree?.completed?['Organ Cycle']:[])]);
A.equal(result.contributions.body.sourceSeal,p.originalBodyOrganCycleThree?.originalCycleThreeSourceHash||riteTwo.seal);
const bad=structuredClone(s),badP=Realm.peek(bad).emergentPeople.people[p.id];
badP.originalBodyCycleTwo.candidateSkill.xp++;A.equal(Two.verify(bad,badP),false);
console.log('P2 autonomous candidate Body Cycle II PASS: '+JSON.stringify({nextDays,day:riteTwo.source.day,degree:riteTwo.source.check.degree,skill:second.candidateSkill,relative:result.contributions.body.relativePermille,noLegacyToughnessStack:true}));
