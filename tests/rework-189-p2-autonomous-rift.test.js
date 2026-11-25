'use strict';
// No synthetic Rift Step, boundary reading, shelter or prior practice. Original independent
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
function born(withResidence=false,habitatCare=false){
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_rift',mode:'guided',age:18,path:'undecided'}).state;
 const w=Realm.ensure(s),people=People.ensure(w);
 const region=Atlas.regions.find(r=>{
  const place=People.siteFor(r.id);
  return r.id==='riftglass'&&place==='ruins';
 });
 A.ok(region);
 const eco=w.ecosystems[region.id],polity=w.countries[region.polity];
 // Distinct founding economic context, not a repair applied after a
 // failed outcome. A stressed but still viable outpost has real demand
 // for local habitat workers. The existing source-born cohort then acts
 // under the original work, ecology, livelihood and relocation rules.
 Object.assign(eco,{quality:75,pressure:habitatCare?65:15,water:75,forage:80});
 Object.assign(polity,{prosperity:75,stability:78});
 const demand=People.sourceDemand(w,region);
 A.equal(demand.kind,habitatCare?'habitat-care':'livelihood-work');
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
 return {s,p,combatant,foundingDemand:demand.kind};
}


const Early=require('../rules/independent-original-discipline-preparation'),
 Sense=require('../rules/independent-original-rift-sense-observation'),
 Field=require('../rules/independent-riftglass-field-refuge'),
 Recover=require('../rules/independent-original-riftglass-one-recover'),
 Law=require('../rules/rift-shared-original-exterior-sense');
// Preserve a separate unassisted wilderness case; no automatic residence.
{
 const wild=born(),minute=wild.s.world.minutes;
 E.advance(wild.s,120*1440);World.finalizeTime(wild.s,minute);
 A.equal(wild.p.candidateRiftglassResidence,undefined);
 A.equal(Field.verify(wild.s,wild.p),true);A.equal(Recover.verify(wild.s,wild.p),true);A.equal(Power.verifyNights(wild.s,wild.p),true);
 const rows=wild.p.originalOffscreenCombatNights||[];A.ok(rows.every(x=>Field.verifiedNight(wild.s,wild.p,x.source)));
 console.log('P2 unsupported wilderness control '+JSON.stringify({stamina:wild.combatant.stamina,surveys:wild.p.originalRiftglassFieldRest?.attempts.length||0,nights:rows.length,noAutomaticLodging:true}));
}
// Preserve the actual prior supported resident's relocation. Do not
// erase their decisions, change their birth context, or insist that they
// stay. Once they are elsewhere the old room cannot produce any nights.
{
 const original=born(true),{s,p,combatant}=original;
 let days=0;
 while(days<1440&&p.regionId==='riftglass'){
  const before=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,before);days+=30;
  A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
 }
 A.notEqual(p.regionId,'riftglass','Original independent relocation negative control required');
 const former={region:p.regionId,points:p.originalEarlyDisciplinePreparation.rift.points,
  roomDecisions:p.candidateRiftglassResidence.decisions.length,nightCount:p.originalOffscreenCombatNights.length};
 const before=s.world.minutes;E.advance(s,120*1440);World.finalizeTime(s,before);
 A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
 A.equal(p.candidateRiftglassResidence.decisions.length,former.roomDecisions);
 A.equal(p.originalOffscreenCombatNights.length,former.nightCount);
 A.equal(p.originalEarlyDisciplinePreparation.rift.points,former.points);
 A.equal(p.originalFirstPowerMilestones?.rift,undefined);
 console.log('P2 original Riftglass resident relocation control PASS: '+JSON.stringify({days,former,region:p.regionId,stamina:combatant.stamina,noRemoteRoom:true,noForcedReturn:true}));
}
// Independent separate founding scenario: a genuine habitat-care economy.
// No repeated edits to pressure, quality, worker decisions or the person's
// residence. Existing professional work can really repair the environment.
const {s,p,combatant,foundingDemand}=born(true,true),skill=structuredClone(s.player.skills.arcana),playerRift=structuredClone(s.player.rift);
A.equal(foundingDemand,'habitat-care');
const initialPopulation=Object.values(Realm.peek(s).emergentPeople.people).filter(q=>q.birthSource.regionId==='riftglass'&&q.birthSource.need==='habitat-care').length;
A.ok(initialPopulation>0);
console.log('P2 supported Rift founding local economy '+JSON.stringify({foundingDemand,initialPopulation,ecology:Realm.peek(s).ecosystems.riftglass.quality,pressure:Realm.peek(s).ecosystems.riftglass.pressure}));
let days=0;
for(let i=0;i<160&&!p.originalRiftMeasuredSense?.successfulReading;i++){
 const start=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,start);days+=30;
 for(const owner of [Early,Sense,Field,Recover])A.equal(owner.verify(s,p),true);
 A.equal(Power.verifyNights(s,p),true);
 A.deepEqual(s.player.skills.arcana,skill);A.deepEqual(s.player.rift,playerRift);
 if(i%12===11){const r=p.originalEarlyDisciplinePreparation?.rift;
  console.log('P2 autonomous Rift sample '+JSON.stringify({days,points:r?.points,facets:r?.candidateFacets,skill:r?.candidateSkill,rows:r?.sessions.length,stamina:combatant.stamina,wounds:combatant.wounds,surveys:p.originalRiftglassFieldRest?.attempts.length,nights:p.originalOffscreenCombatNights?.length,personStatus:p.status,region:p.regionId,personFatigue:p.fatigue,lifeFocus:Realm.peek(s).independentPersonLives.people[p.id].focus,restDecisions:p.candidateRiftglassResidence.decisions.length,ecologyQuality:Realm.peek(s).ecosystems.riftglass.quality,ecologyPressure:Realm.peek(s).ecosystems.riftglass.pressure,habitatWorkers:Object.values(Realm.peek(s).emergentPeople.people).filter(q=>q.regionId==='riftglass'&&q.birthSource.need==='habitat-care').length}));}
 // A genuine resident can still accept a later rest even at zero stamina.
}
const r=p.originalEarlyDisciplinePreparation?.rift,step=p.originalFirstPowerMilestones?.rift;
A.ok(r,'Actual Rift practice required');
const surveys=p.originalRiftglassFieldRest?.attempts||[],nights=p.originalOffscreenCombatNights||[];
A.equal((p.originalOvernightRestDecisions||[]).length,0);
const Residence=require('../rules/independent-riftglass-residence');
A.equal(Residence.verify(s,p),true);A.ok(nights.length>0);
const decisions=p.candidateRiftglassResidence.decisions;
A.ok(decisions.some(x=>!x.source.choice.accepted),'Actual independent refusal must remain possible in the supported life');
for(const row of decisions.filter(x=>!x.source.choice.accepted)) A.ok(!nights.some(n=>n.source.candidateResidenceDecisionSeal===row.seal));
const rejected=structuredClone(s),rp=Realm.peek(rejected).emergentPeople.people[p.id],recent=rp.candidateRiftglassResidence.decisions.findLast(x=>x.source.completedDay>=Realm.peek(rejected).independentPersonLives.people[p.id].history[0].source.day);
if(recent){recent.source.dailySourceHash='f'.repeat(64);recent.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(recent.source)).digest('hex');A.equal(Residence.verify(rejected,rp),false);}
A.equal(Residence.verifyNightBatch(s,p,nights.map(row=>row.source)),true);
A.equal(Residence.verifyNightBatch(s,p,[nights[0].source,nights[0].source]),false);
const archived=decisions.find(row=>row.source.completedDay<Realm.peek(s).independentPersonLives.people[p.id].history[0].source.day);
A.ok(archived,'Supported long life retains actual archived rest-day source');
const archivedBad=structuredClone(s),ab=Realm.peek(archivedBad).emergentPeople.people[p.id],ar=ab.candidateRiftglassResidence.decisions.find(row=>row.seal===archived.seal);
ar.source.dailyProof.action='practice';ar.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(ar.source)).digest('hex');
A.equal(Residence.verify(archivedBad,ab),false);
A.equal(surveys.length,0);
const changed=structuredClone(s),cp=Realm.peek(changed).emergentPeople.people[p.id];
cp.candidateRiftglassResidence.source.event.details.site='invented';A.equal(Residence.verify(changed,cp),false);
let known=null,fieldSkill={rank:0,xp:0};
for(const row of surveys){const q=row.source;A.equal(q.candidateOrdinarySurvivalSurvey,true);A.equal(q.originalReadingSourceHash,null);
 A.equal(q.candidatePriorTerrainSurveyHash,known?.seal||null);A.equal(q.scoutStaminaSpent,known?1:3);
 fieldSkill=require('../rules/independent-candidate-skills').at(p,'survival',q.startMinute);
 A.deepEqual(q.candidateSurvivalSkillBefore,fieldSkill);E.applySkillPractice(fieldSkill,q.check.success?2:1,Math.floor(q.day/6));
 A.deepEqual(q.candidateSurvivalSkillAfter,fieldSkill);known=row;
}
if(surveys.length){A.deepEqual(p.originalRiftglassFieldRest.candidateSurvivalSkill,fieldSkill);
 const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
 fp.originalRiftglassFieldRest.candidateSurvivalSkill.xp++;A.equal(Field.verify(forged,fp),false);}
console.log('P2 autonomous Rift survival evidence '+JSON.stringify({days,surveys:surveys.length,acceptedNights:nights.length,stamina:combatant.stamina,points:r.points,step:step?.step||0,survivalSkill:fieldSkill,knownTerrainResurveys:surveys.filter(x=>x.source.candidatePriorTerrainSurveyHash).length}));
A.ok(step,'Actual source-born Step I required in independently sustained habitat-care scenario; a real environmental or exertion bottleneck must be reported, not bypassed');
const rite=r.sessions.find(x=>x.source.outcome==='breakthrough');
A.ok(rite);A.equal(step.originalSourceHash,rite.seal);A.equal(step.step,1);A.equal(step.sense.notTeleportation,true);
const work=r.sessions.slice(r.sessions.findLastIndex(x=>x.source.outcome==='backlash')+1).filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted);
A.deepEqual(work.at(-1).source.candidateResponse.facets,{boundary:25000,orientation:25000});
A.equal(rite.source.candidateSpatialSnapshot.siteId,Law.SITE_ID);
const measured=p.originalRiftMeasuredSense?.successfulReading;
A.ok(measured,'Actual successful independent exterior reading required');
const observation=p.originalRiftMeasuredSense.attempts.find(x=>x.seal===measured.sourceHash);
A.ok(observation.source.startMinute>=rite.source.startMinute+rite.source.actualMinutes);
A.equal(observation.source.check.dc,Law.dc(observation.source.readingSnapshot));
const firstScope=Sense.privateStatus(s,p).scopedMastery[0];A.equal(firstScope.degree,2);A.ok(firstScope.observations.some(x=>x.sourceSeal===measured.sourceHash));A.equal(Law.readingMastery(Sense.readingRows(s,p),measured.worldMinute-1).some(x=>x.sourceSeals.includes(measured.sourceHash)),false);
A.ok(!p.originalRiftExteriorAnchor?.completed||p.originalRiftExteriorAnchor.anchor);
A.deepEqual(p.knownTechniques,[]);
const snapshot=JSON.stringify(s),view=require('../rules/physical-capability').readNpc(s,p.actorId);
A.equal(JSON.stringify(s),snapshot);A.equal(view.contributions.rift.earnedEarlyStructures[0],'sense');
A.equal(view.contributions.rift.noTeleportation,true);A.equal(view.contributions.rift.sourceSeal,p.originalRiftExteriorAnchor?.completed?p.originalRiftExteriorAnchor.attempts.at(-1).seal:rite.seal);
const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id],row=fp.originalEarlyDisciplinePreparation.rift.sessions.find(x=>x.source.accepted);
row.source.candidateSpatialSnapshot.siteId='fake';row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
A.equal(Early.verify(forged,fp),false);
console.log('P2 autonomous candidate Rift Sense PASS: '+JSON.stringify({days,day:rite.source.day,degree:rite.source.check.degree,skill:r.candidateSkill,measuredDay:measured.day,relative:view.contributions.rift.relativePermille,actualPractices:work.length,surveys:surveys.length,verifiedNights:nights.length,noAnchorOrTravel:true}));

const Anchor=require('../rules/independent-original-rift-exterior-anchor-two');
let anchorDays=0;
for(let i=0;i<160&&!p.originalRiftExteriorAnchor?.completed;i++){
 const start=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,start);anchorDays+=30;
 for(const owner of [Early,Sense,Field,Recover,Anchor])A.equal(owner.verify(s,p),true);
 A.equal(Power.verifyNights(s,p),true);
 // No assumed outcome; allow actual later rest decisions.
}
const a=p.originalRiftExteriorAnchor;
A.ok(a?.completed,'Genuine Anchor II required; actual physical bottleneck '+JSON.stringify({anchorDays,stamina:combatant.stamina,axes:a?.candidateAxes,strain:a?.strain,attempts:a?.attempts.length}));
A.deepEqual(a.candidateAxes,{bearing:2000,resonance:2000,stability:2000});
A.equal(a.integrated,true);A.equal(a.anchor.noFoldStepVaultEntryOrPortalGranted,true);
A.equal(a.originalReadingSourceHash,measured.sourceHash);
const retained=require('../rules/independent-original-rift-anchor-applications').privateStatus(s,p).scopedMastery.find(x=>x.scope.application==='exterior-boundary-reading');A.ok(retained.observations.some(x=>x.sourceSeal===measured.sourceHash));
const firstAnchorWork=a.attempts.find(x=>x.source.candidate).source;
A.deepEqual(firstAnchorWork.candidate.skillBefore,require('../rules/independent-candidate-skills').at(p,'rift',firstAnchorWork.startMinute));
A.deepEqual(p.knownTechniques,[]);
const result=require('../rules/physical-capability').readNpc(s,p.actorId);
A.deepEqual(result.contributions.rift.earnedEarlyStructures,['sense','anchor']);
const bad=structuredClone(s),bp=Realm.peek(bad).emergentPeople.people[p.id];
bp.originalRiftExteriorAnchor.candidateAxes.bearing--;A.equal(Anchor.verify(bad,bp),false);
console.log('P2 autonomous candidate Rift Anchor PASS: '+JSON.stringify({anchorDays,integrity:a.anchorIntegrity,axes:a.candidateAxes,skill:a.candidateSkill,relative:result.contributions.rift.relativePermille,noTravel:true}));
