'use strict';
const crownFieldAssessment=process.argv.includes('--hollow-crown-field');
const crownAssessment=crownFieldAssessment||process.argv.includes('--hollow-crown');
if(crownAssessment){
 // Only this disposable process admits prospective IX. Production registry unchanged.
 const Fs=require('node:fs'),Module=require('node:module'),path=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
 require('node:assert/strict').equal(src.split(anchor).length,2);const m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9]);'),path);m.loaded=true;
}
// No synthetic Core, Circle, Mana, ranks or prior practice. Original independent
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
 const s=require('../scripts/new-campaign').createIsolatedCandidate({seed:941011,slug:'candidate_autonomous_arcane',mode:'guided',age:18,path:'undecided',...(crownAssessment?{constitutionCatalogueVersion:9}:{})}).state;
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
 // Search distinct possible founding identities, before any training or
 // life rolls, by original rarity only. Materialize singular candidates
 // through the original people founder, not by assigning an anatomy.
 // The counter skips unused alternate fixture identities, not world births.
 const Crypto=require('node:crypto'),Origins=require('../rules/congenital-origins'),H=require('../rules/arcane-hollow-crown'),
  digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const template=crownAssessment?People._debug.make(w,people,0,demand).birthSource:null,founderStart=people.counter;
 for(let i=0;i<(crownAssessment?12000000:250);i++){
  if(crownAssessment){
   const id='person_'+(founderStart+i+1),originHash=digest({...template,id});
   if(Origins.rarity({seed:w.worldSeed,actorId:'emergent:'+id,originHash})!=='singular')continue;
   people.counter=founderStart+i;
  }
  const c=People._debug.make(w,people,0,demand);
  if(crownAssessment&&!H.npcAnatomy(s,c))continue;
  const chance=Math.min(94,
   ({curious:71,steady:82,independent:68,reserved:77})[c.personality]+
   (c.fatigue>=50?9:0));
  const attrs=c.mechanicalFoundation.baselineAttributes,
   potential=c.mechanicalFoundation.unassessedPotential;
  if(attrs.con>=(crownAssessment?8:11)&&attrs.int>=(crownAssessment?11:15)&&
    1+Math.floor(next(c.rngState)/4294967296*100)<=chance){
   const score=4*attrs.int+6*potential.manaCoreArchitecture+
    4*potential.physicalAdaptation+4*potential.comprehension+
    (c.personality==='curious'?5:0);
   if(score>best){p=c;best=score;}
   if(crownAssessment&&attrs.int>=14&&attrs.con>=10){p=c;break;}
  }
 }
 A.ok(p,'Only a source-born adult with a genuinely independently accepted safe-shelter night qualifies');
 if(crownAssessment){A.ok(H.npcAnatomy(s,p));A.equal(p.originalArcaneCore,undefined);console.log('P7 actual independent source-born Hollow-Crown founder: '+JSON.stringify({actorId:p.actorId,phenotypeSeal:H.npcAnatomy(s,p).seal,attributes:p.mechanicalFoundation.baselineAttributes}));}
 p.shift=People.shift(p,0,w);
 s.world.location=People.siteFor(p.regionId);
 s.chatRuntime||={};
 const present=p.name+' is an uninjured, unarmed, unarmoured adult here at '+
  s.world.location+', physically witnessed in this present scene.';
 s.chatRuntime.scene='An independent present adult can be examined: '+present;
 Lives.enroll(s,{actorId:p.actorId,interests:['arcane'],
  motivation:'Independent interest in genuine Arcane preparation without any promised instruction or inheritance',
  witness:present});
 const link=Unified.linkWitnessedHuman(s,{npcId:p.actorId,witness:present});
 A.equal(link.created,true);
 const combatant=Combat.get(s,link.id);
 // The optional joint assessment starts a second genuine resident BEFORE
 // either develops power. No imported body, forced study or modified dice.
 // Selection is on pre-training fitness and aptitude alone in this disposable
 // assessment, not a search through alternative combat outcomes.
 let peerId=null;
 if(crownFieldAssessment){
  const Phenotype=require('../rules/congenital-phenotype');
  let peer=null;
  for(let i=0;i<80;i++){
   const candidate=People._debug.make(w,people,0,demand),a=candidate.mechanicalFoundation.baselineAttributes,
    aptitude=candidate.mechanicalFoundation.unassessedPotential;
   if(!H.npcAnatomy(s,candidate)&&a.int>=14&&a.con>=10&&aptitude.manaCoreArchitecture>=5&&
    Phenotype.externalConduit(candidate.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed){peer=candidate;break;}
  }
  A.ok(peer,'A second source-born compatible ordinary resident is needed');
  peer.shift=People.shift(peer,0,w);peerId=peer.actorId;
  const witness=peer.name+' is an uninjured, unarmed, unarmoured adult here at '+s.world.location+', with a separately witnessed interest in Arcane practice.';
  s.chatRuntime.scene=witness;
  Lives.enroll(s,{actorId:peerId,interests:['arcane'],motivation:'An independent resident pursuing personal Arcane understanding and practical skills',witness});
  A.equal(Unified.linkWitnessedHuman(s,{npcId:peerId,witness}).created,true);
  A.equal(peer.originalArcaneCore,undefined);
 }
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
 return {s,p,combatant,peerId};
}


const Early=require('../rules/independent-original-discipline-preparation');
const {s,p,combatant,peerId}=born(),skill=structuredClone(s.player.skills.arcana),
 playerArcane=structuredClone(s.player.arcane),baseStamina=combatant.maxStamina;
let days=0;
// Sample exact individual days near First Circle completion, not an
// arbitrary 30-day window after formation. Otherwise the real actor may
// already have spent Mana or declined a legitimate Second Circle attempt.
let lastReported=0,lastChecked=0;
const assessmentHorizon=crownAssessment?5400:3600;
while(days<assessmentHorizon&&p.originalArcaneCore?.circles!==1){
 const start=s.world.minutes,rec=p.originalEarlyDisciplinePreparation?.arcane;
 const stride=rec?.target==='circle1'&&rec.points>=75?1:Math.min(30,assessmentHorizon-days);
 E.advance(s,stride*1440);World.finalizeTime(s,start);days+=stride;
 if(days-lastChecked>=30||p.originalArcaneCore?.circles===1){
  A.equal(Early.verify(s,p),true);A.equal(Power.verifyNights(s,p),true);
  A.deepEqual(s.player.skills.arcana,skill);A.deepEqual(s.player.arcane,playerArcane);lastChecked=days;
  if(days-lastReported>=360||p.originalArcaneCore?.circles===1){
   const r=p.originalEarlyDisciplinePreparation?.arcane;
   console.log('P2 autonomous Arcane sample '+JSON.stringify({days,target:r?.target,points:r?.points,skill:r?.candidateSkill,rows:r?.sessions.length,wounds:combatant.wounds}));
   lastReported=days;
  }
 }
}
const record=p.originalEarlyDisciplinePreparation?.arcane;
A.ok(p.originalArcaneCore?.coreIgnited,'Actual candidate independent Core required: '+JSON.stringify({days,points:record?.points,skill:record?.candidateSkill,rows:record?.sessions.length}));
A.equal(Early.verify(s,p),true);
const core=record.sessions.find(x=>x.source.outcome==='ignited');
A.ok(core);A.equal(core.source.structuredManaAfter,Build.arcaneProfile(0).mana);
A.equal(core.source.originalSourceHash,undefined);
A.equal(p.originalArcaneCore.originalSourceHash,core.seal);
console.log('P2 autonomous candidate Arcane Core PASS: '+JSON.stringify({day:core.source.day,degree:core.source.check.degree,capacity:core.source.structuredManaAfter}));
if(crownAssessment){const H=require('../rules/arcane-hollow-crown');A.deepEqual(core.source.hollowCrownFormation,H.npcFormation(s,p,0));A.equal(core.source.hollowCrownFormation.detachedCapacity,1);console.log('P7 actual independent original Hollow-Crown Core detached anatomy PASS');}
A.equal(p.originalArcaneCore.circles,1,'Actual candidate independent First Circle required: '+JSON.stringify({days,target:record.target,points:record.points,skill:record.candidateSkill,rows:record.sessions.length}));
const circle=record.sessions.find(x=>x.source.outcome==='circle-formed');
A.ok(circle);A.equal(circle.source.originalPriorCoreSourceHash,core.seal);
A.ok(circle.source.startMinute>=core.source.startMinute+core.source.actualMinutes);
A.equal(p.originalArcaneCore.originalCircleOneSourceHash,circle.seal);
A.equal(p.originalArcaneCore.structuredMana,Build.arcaneProfile(1).mana);
A.ok(p.originalArcaneCore.currentMana>=0&&p.originalArcaneCore.currentMana<=p.originalArcaneCore.structuredMana);
A.equal(p.originalArcaneCore.channels,1);
A.equal(p.originalArcaneCircleTwo,undefined);
A.equal(combatant.maxStamina,baseStamina+(p.meridianTraining?.earnedStage===1?Build.meridianProfile(1).bonuses.stamina:0)+(p.originalFirstPowerMilestones?.body?2:0));
A.deepEqual(p.knownTechniques,[]);
const snapshot=JSON.stringify(s);A.equal(Early.verify(s,p),true);A.equal(JSON.stringify(s),snapshot);
const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id];
fp.originalArcaneCore.currentMana++;A.equal(Early.verify(forged,fp),false);
const f2=structuredClone(s),fp2=Realm.peek(f2).emergentPeople.people[p.id];
fp2.originalEarlyDisciplinePreparation.arcane.candidateSkill.xp++;A.equal(Early.verify(f2,fp2),false);
const recovered=record.manaRests||[];
A.ok(recovered.length>0,'Actual positive Mana recovery must occur');
if(crownAssessment){
 const H=require('../rules/arcane-hollow-crown'),Night=require('../world/independent-arcane-night-mana');
 A.deepEqual(core.source.hollowCrownFormation,H.npcFormation(s,p,0));A.deepEqual(circle.source.hollowCrownFormation,H.npcFormation(s,p,1));
 A.equal(Night.replay(s,p,record).maxMana,H.npcCapacity(s,p,1));A.ok(p.originalArcaneCore.currentMana<=H.npcCapacity(s,p,1));
 A.ok(recovered.filter(x=>x.source.origin===Night.ORIGIN).every(x=>x.source.manaAfter<=x.source.capacity));
}else A.equal(p.originalArcaneCore.currentMana,recovered.reduce((n,x)=>n+x.source.restoredMana,0));
A.ok(recovered.some(x=>x.source.completedMinute<=circle.source.startMinute),'Actual Mana before Circle construction required');
const Physical=require('../rules/physical-capability'),beforeRead=JSON.stringify(s),view=Physical.readNpc(s,p.actorId);
A.equal(JSON.stringify(s),beforeRead);
A.deepEqual(view.contributions.arcane.earnedEarlyStructures,['core','circle1']);
A.equal(view.contributions.arcane.sourceSeal,circle.seal);
A.equal(view.operationalCapabilities,null);
const badNight=structuredClone(s),bp=Realm.peek(badNight).emergentPeople.people[p.id],row=crownAssessment?bp.originalEarlyDisciplinePreparation.arcane.manaRests.find(x=>x.source.origin===require('../world/independent-arcane-night-mana').ORIGIN):bp.originalEarlyDisciplinePreparation.arcane.manaRests[0];
row.source.restoredMana++;row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
A.equal(Early.verify(badNight,bp),false);
console.log('P2 autonomous candidate Arcane First Circle PASS: '+JSON.stringify({days,day:circle.source.day,degree:circle.source.check.degree,skill:record.candidateSkill,capacity:p.originalArcaneCore.structuredMana,currentMana:p.originalArcaneCore.currentMana,verifiedPositiveNights:recovered.length,relative:view.contributions.arcane.relativePermille,actualPractices:record.sessions.filter(x=>x.source.origin===Early.ORIGIN&&x.source.accepted).length,noFreeSpell:true}));

if(crownAssessment){
 const H=require('../rules/arcane-hollow-crown'),Control=require('../rules/independent-arcane-structural-control'),Skills=require('../rules/independent-candidate-skills'),Higher=require('../rules/independent-original-higher-architectures'),Stock=require('../world/hollow-crown-ambient-supply'),C=require('../rules/core'),Presence=require('../world/person-presence');
 const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
  observation='This is an actual local connected Mana network with a finite separately witnessed interface, controlled safe withdrawal and no storage of external Mana.';
 const id=p.actorId,who=()=>Realm.peek(s).emergentPeople.people[id.slice(9)],site=s.world.location,
  topology={nodes:['alpha','beta','gamma'],edges:[['alpha','beta'],['alpha','gamma'],['beta','gamma']],interfaceNode:'alpha'},networkId='network-'+hash({site,topology}).slice(0,32);
 let calibration=null,delivery=null,offers=0;
 for(let day=0;day<120&&!delivery;day++){
  const start=s.world.minutes,nextDay=(Math.floor(start/1440)+1)*1440+600;
  E.advance(s,nextDay-start);World.finalizeTime(s,start);
  const actor=who(),d=Math.floor(s.world.minutes/1440),body=s.table.combatants['npc_'+actor.id],account=Control.earlierAccount(s,actor);
  if(!account||account.state.stage<1||account.state.energy<2||body.status!=='ok'||body.wounds.some(Boolean)||body.stamina<1||
   Early.candidateUsedDay(actor)>=d||!Presence.resolve(Realm.peek(s),id,site,d,600)?.presence)continue;
  const scope=Control.earlyScopes(actor,account.state.stage,s.world.minutes).find(x=>x.application==='first');if(!scope)continue;
  const previous=Stock.read(s).sites.get(site),remaining=previous?.remaining??6;
  C.event(s,'story',observation,{origin:H.WITNESS,location:site,networkTopology:topology,architectureScope:{networkId},
   actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,physicalNetwork:observation,feedbackIsolation:observation,networkIsolation:observation,
   actualCouplingResponse:observation,actualCollapseBoundary:observation,actualSafeWithdrawal:observation,actualAccessAndEnergyLimit:observation,
   availableAmbientMana:remaining,interfaceDeliveryLimit:3,validThroughMinute:s.world.minutes+60,noInferredReplenishment:true,
   actualAvailableEnergyObservation:observation,actualInterfaceDeliveryObservation:observation});
  const win=Stock.observe(s,{witnessIndex:s.log.length-1}).source.window,mode=calibration?'draw':'calibrate',before=Control.earlierAccount(s,who()).state.energy;
  C.event(s,'story',observation,{origin:Control.WITNESS,actorId:id,location:site,application:'first',formationSeal:scope.formationSeal,architectureScope:scope.architectureScope,
   actualSingleChannelFlow:observation,actualSingleChannelReturn:observation,actualCoreIsolation:observation,noNewStructureSpellOrExternalEffect:true,
   controlOrder:['resting-channel','outflow','resting-channel'],actualRoleResponses:observation,actualRestorationToBaseline:observation,load:1,mode:'basic',
   actualCountertest:observation,actualLoadBoundary:observation,unassisted:true,interference:'baseline',
   hollowCrown:{mode,windowSeal:win.seal,actualInterfaceResponse:observation,actualSafeWithdrawal:observation,noAmbientStorage:true,
    ...(mode==='calibrate'?{measuredCouplingLimit:1,actualLoadCountertest:observation}:{})}});
  const request={actorId:id,witnessIndex:s.log.length-1},out=Higher.controlWork(s,request);offers++;
  A.equal(Skills.verifySources(s,who()),true);
  if(!out.independentlyAccepted){A.equal(Control.earlierAccount(s,who()).state.energy,before);A.equal(Stock.current(s).remaining,remaining);continue;}
  if(mode==='calibrate'){A.equal(Stock.current(s).remaining,remaining);if(out.completed)calibration=win.seal;}
  else{A.equal(out.hollowCrown.ambientManaSpent,1);A.equal(Stock.current(s).remaining,remaining-1);A.equal(Control.earlierAccount(s,who()).state.energy,before-out.hollowCrown.personalManaSpent);delivery=out;}
 }
 A.ok(calibration&&delivery,'Actual independent successful paid coupling and later shared stock expenditure required: '+JSON.stringify({offers,calibration,delivery}));
 const copy=JSON.parse(JSON.stringify(s)),cp=Realm.peek(copy).emergentPeople.people[id.slice(9)];A.equal(Skills.verifySources(copy,cp),true);
 const bad=structuredClone(copy),bp=Realm.peek(bad).emergentPeople.people[id.slice(9)],hist=[bp.originalEarlyDisciplinePreparation.arcane.manaRests,bp.originalArcaneCircleTwo?.sessions,bp.originalArcaneMatrix?.sessions].filter(Boolean),rows=hist.find(x=>x.some(r=>r.source.hollowCrownFunding?.mode==='draw'));
 rows.splice(rows.findIndex(r=>r.source.hollowCrownFunding?.mode==='draw'),1);A.equal(Skills.verifySources(bad,bp),false);
 A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
 console.log('P7 actual independent source-born Hollow-Crown original formation, detached recovery, voluntary local calibration and shared stock delivery PASS '+JSON.stringify({offers,delivery}));
  // Stock.observe/commitPrepared use Core.atomic: successful commits
  // replace nested state objects. Never verify a stale pre-stock actor
  // against the new stock journal.
  A.notEqual(who(),p,'Atomic stock commits replace the original object reference');
  A.equal(Skills.verifySources(s,p),false,'A stale pre-stock actor has no linked delivery history');
  const stockBefore=JSON.stringify(s.table[Stock.KEY]),advanceStart=s.world.minutes;
  E.advance(s,30*1440);World.finalizeTime(s,advanceStart);
  const continued=who(),later=Control.earlierAccount(s,continued);
  A.equal(Skills.verifySources(s,continued),true,'Current actor sources after ordinary post-delivery life');
  A.equal(Power.verifyNights(s,continued),true,'Current actor original nights after ordinary post-delivery life');
  A.equal(H.verifyNpcDeliveries(s,continued),true,'Original shared delivery remains linked after ordinary life');
  A.equal(JSON.stringify(s.table[Stock.KEY]),stockBefore,'Ordinary days cannot spend or replenish the observed stock');
  A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
  const resumed=JSON.parse(JSON.stringify(s)),rp=Realm.peek(resumed).emergentPeople.people[id.slice(9)];
  A.equal(Skills.verifySources(resumed,rp),true,'Post-delivery serialized actor replay');
  console.log('P7 source-born Hollow-Crown post-delivery ordinary life PASS '+JSON.stringify({elapsedDays:30,stage:later?.state.stage,detachedMana:later?.state.energy}));
  // Continue that SAME founder into independently selected basic technique
  // study, then test read-only eligibility at the original local interface.
  // Do not set a spell, refill reserve, move the actor, or choose a die.
  const Study=require('../rules/independent-original-basic-techniques'),
   Mana=require('../rules/independent-arcane-external-mana'),Field=require('../rules/independent-arcane-field');
  let learningDays=0,eligibility=null,learned=null,peerProfile=null;
  const Group=require('../rules/tactical-independent-field'),Q=require('../rules/typed-quantity');
  const getPeer=()=>peerId&&Realm.peek(s).emergentPeople.people[peerId.slice(9)];
  // No calendar requirement is imposed by the mechanics. The larger
  // optional joint trajectory is a bounded disposable assessment horizon.
  for(let i=0;i<(crownFieldAssessment?720:180)&&!eligibility;i++){
   const start=s.world.minutes,nextDay=(Math.floor(start/1440)+1)*1440+600;
   E.advance(s,nextDay-start);World.finalizeTime(s,start);learningDays++;
   const actor=who(),day=Math.floor(s.world.minutes/1440),body=s.table.combatants['npc_'+actor.id];
   if(learningDays%30===0)A.equal(Skills.verifySources(s,actor),true);
   const known=Study.rows(actor).filter(r=>r.source.learned===true&&r.source.variationMode===undefined&&
    (!crownFieldAssessment||r.source.techniqueId==='arcane_spark'));
   const account=Mana.techniqueAccount(s,actor)?.v;
   if(!account||!known.length||actor.status!=='active'||body?.status!=='ok'||body.stamina<1||
    !Presence.resolve(Realm.peek(s),id,site,day,600)?.presence)continue;
   const remaining=Stock.read(s).sites.get(site)?.remaining??0;
   if(remaining<1)continue;
   // The original selection law, not a manufactured cheap technique,
   // determines whether the learned form is currently affordable.
   learned=known.find(r=>Study.selectCastTerms(Study.rows(actor),r.source.techniqueId,s.world.minutes,
    account.stage,account.mana+1,true,null)?.source===r.seal);
   if(!learned)continue;
   if(crownFieldAssessment){
    const other=getPeer(),otherBody=s.table.combatants['npc_'+other?.id];
    if(!other||other.status!=='active'||otherBody?.status!=='ok'||otherBody.stamina<1||
     body.wounds.some(Boolean)||body.conditions?.length||otherBody.wounds.some(Boolean)||otherBody.conditions?.length||
     !Presence.resolve(Realm.peek(s),peerId,site,day,600)?.presence||
     !Skills.timeline(actor).available(s.world.minutes,s.world.minutes+1)||
     !Skills.timeline(other).available(s.world.minutes,s.world.minutes+1))continue;
    const reserve=Mana.techniqueAccount(s,other)?.v;
    if(!reserve)continue;
    const form=Study.selectCastTerms(Study.rows(other),'arcane_spark',s.world.minutes,reserve.stage,reserve.mana,true,null);
    if(!form)continue;
    peerProfile=Field.candidateContactProfile(s,peerId,undefined,form.source);
   }
   C.event(s,'story',observation,{origin:H.WITNESS,location:site,networkTopology:topology,architectureScope:{networkId},
    actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,physicalNetwork:observation,feedbackIsolation:observation,networkIsolation:observation,
    actualCouplingResponse:observation,actualCollapseBoundary:observation,actualSafeWithdrawal:observation,actualAccessAndEnergyLimit:observation,
    availableAmbientMana:remaining,interfaceDeliveryLimit:3,validThroughMinute:s.world.minutes+60,noInferredReplenishment:true,
    actualAvailableEnergyObservation:observation,actualInterfaceDeliveryObservation:observation});
   const window=Stock.observe(s,{witnessIndex:s.log.length-1}).source.window;
   const current=who(),detail={mode:'draw',windowSeal:window.seal,actualInterfaceResponse:observation,
    actualSafeWithdrawal:observation,noAmbientStorage:true};
   const prior=JSON.stringify(s),actual=Study.historicalLearned(s,current,learned.source.techniqueId,null,s.world.minutes,learned.seal);
   A.equal(actual?.originalSourceHash,learned.seal);
   const profile=Field.candidateContactProfile(s,id,undefined,learned.seal,detail,learned.source.techniqueId);
   A.equal(profile.source,learned.seal);A.equal(profile.requiresActualTacticalCommit,true);A.equal(profile.combatReady,false);
   A.equal(H.npcApplicationAccess(s,current,{stage:profile.stage,minute:s.world.minutes,site,d:detail}).potential,1);
   // The original field adapter must be able to reconstruct the real
   // founder's learned, present, paid source at the recorded stock prefix.
   // This proves opening eligibility, not the presence of an opponent,
   // willingness to cast or the result of a future tactical commitment.
   const openingSnapshot=Field.personalSnapshot(s,id,profile);
   A.deepEqual(openingSnapshot.ambientStockCursor,H.stockCursor(s));
   A.equal(Field.verifyGroupOpeningProfile(s,current,profile,openingSnapshot,s.world.minutes,site),true);
   const badPrefix=structuredClone(openingSnapshot);
   badPrefix.ambientStockCursor.previous='f'.repeat(64);
   A.equal(Field.verifyGroupOpeningProfile(s,current,profile,badPrefix,s.world.minutes,site),false);
   const wrongWindow=structuredClone(profile);wrongWindow.hollowCrown.windowSeal='f'.repeat(64);
   A.equal(Field.verifyGroupOpeningProfile(s,current,wrongWindow,openingSnapshot,s.world.minutes,site),false);
   const reloaded=JSON.parse(JSON.stringify(s)),reloadedActor=Realm.peek(reloaded).emergentPeople.people[id.slice(9)];
   A.equal(Field.verifyGroupOpeningProfile(reloaded,reloadedActor,profile,openingSnapshot,reloaded.world.minutes,site),true);
   A.throws(()=>Field.candidateContactProfile(s,id,undefined,'f'.repeat(64),detail,learned.source.techniqueId),/learned Arcane form/);
   A.equal(JSON.stringify(s),prior,'Read-only contact preflight cannot spend stock, roll or advance time');
   if(crownFieldAssessment){
    // Reacquire both people after Stock.observe's atomic replacement.
    const other=getPeer();A.equal(Skills.verifySources(s,other),true);
    peerProfile=Field.candidateContactProfile(s,peerId,undefined,peerProfile.source);
    const distance=n=>Q.make('distance',String(n)),elapsed=n=>Q.make('elapsed',String(n)),
     phrase='Two independently living practitioners are present in a controlled local training field, with a clear stationary contact lane and no required attack.',
     entries=[profile,peerProfile].map((a,j)=>({actorId:a.actorId,techniqueId:a.techniqueId,
      centre:{x:distance(1000+1200*j),y:distance(1000)},extent:distance(300),
      originalPresenceHash:a.shiftHash,originalCombatEntrySeal:a.originalEntrySeal,learnedTechniqueSource:a.source,
      ...(a.hollowCrown?{hollowCrown:a.hollowCrown}:{})}));
    const stockStart=H.stockCursor(s),beforeMana=Mana.techniqueAccount(s,who()).v.mana,
     beforePeerMana=Mana.techniqueAccount(s,getPeer()).v.mana,beforePeerRng=getPeer().rngState,
     startMinute=s.world.minutes,carryBefore=require('../rules/shared-world-clock').read(s).carry;
    C.event(s,'story',phrase,{origin:Group.ENTRY,location:site,participants:entries,actualConflictObservation:phrase,
     allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
    A.equal(Group.begin(s,{witnessIndex:s.log.length-1}).participants.length,2);
    function action(end=false){
     const view=Group.status(s);
     C.event(s,'story',phrase,{origin:Group.WITNESS,location:site,openingSeal:s.battle.tacticalOpening.seal,
      index:s.battle.rows.length+1,elapsed:view.elapsed,conditionSeal:Group.witnessCondition(s),
      currentLocalSituationObservation:phrase,noUnresolvedParticipantAction:true,
      ...(end?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:phrase,noFutureSafetyGuarantee:true}:
       {stationaryUnobstructedLocalInterfaces:true,opportunities:[{actorId:id,targetActorId:peerId,
        contactAt:elapsed(1000000),currentLocalContactObservation:phrase,noAssumedConsentOrFutureMovement:true,hollowCrown:detail}]})});
     return {intent:end?'end_independent':'observe_independent',witnessIndex:s.log.length-1};
    }
    const args=action(),result=Group.step(s,args),receipt=s.battle.rows[0].source.result.contacts[0],
     q=receipt.source,accepted=q.decision.source.accepted,funding=q.hollowCrownFunding;
    A.equal(result.observedContacts.length,1);A.equal(result.observedContacts[0].accepted,accepted);
    A.equal(Mana.techniqueAccount(s,getPeer()).v.mana,beforePeerMana);
    A.equal(getPeer().rngState,beforePeerRng,'No action or roll assigned to the observing peer');
    A.equal(s.world.minutes,startMinute);A.equal(result.elapsed.value,'4000000');
    if(accepted){
     A.ok(funding);A.equal(funding.debit.source.cost,q.amount);
     A.equal(funding.debit.source.ambientSpent+funding.debit.source.detachedSpent,q.amount);
     A.equal(Mana.techniqueAccount(s,who()).v.mana,beforeMana-funding.debit.source.detachedSpent);
     A.equal(Stock.current(s).remaining,remaining-funding.debit.source.ambientSpent);
     A.equal(H.stockCursor(s).count,stockStart.count+1);
    }else{
     A.equal(funding,undefined);A.equal(Mana.techniqueAccount(s,who()).v.mana,beforeMana);
     A.deepEqual(H.stockCursor(s),stockStart);
    }
    A.equal(Group.status(JSON.parse(JSON.stringify(s))).elapsed.value,'4000000');
    const close=Group.step(s,action(true));A.equal(close.ended,true);
    const total=Q.validate(carryBefore)+5000000n;
    A.equal(close.remainingSubMinute.value,(total%60000000n).toString());
    A.equal(s.world.minutes,startMinute+Number(total/60000000n));
    A.equal(Skills.verifySources(s,who()),true);A.equal(Skills.verifySources(s,getPeer()),true);
    A.equal(H.verifyNpcDeliveries(s,who()),true);
    const reload=JSON.parse(JSON.stringify(s)),rr=Realm.peek(reload).emergentPeople.people[id.slice(9)];
    A.equal(Skills.verifySources(reload,rr),true);require('../rules/tactical-actions').clockCarry(reload);
    console.log('P7 source-born independent field original decision and archive '+JSON.stringify({accepted,hit:q.attack?.hit??false,amount:q.amount,ambient:funding?.debit.source.ambientSpent??0}));
    // Genuine refusal is not failure of the system. It is also not proof
    // of a paid cast. Continue actual life to another distinct opportunity.
    if(!accepted)continue;
   }
   eligibility=profile;
  }
  A.ok(eligibility,'Actual independent learned basic form and present coupled cast eligibility required: '+JSON.stringify({
   learningDays,learned:Study.rows(who()).map(r=>({id:r.source.techniqueId,learned:r.source.learned,variation:r.source.variationMode})),
   remaining:Stock.read(s).sites.get(site)?.remaining}));
  A.equal(Skills.verifySources(s,who()),true);A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
  console.log('P7 source-born Hollow-Crown independently learned form and read-only coupled contact eligibility PASS '+JSON.stringify({
   learningDays,technique:eligibility.techniqueId,learnedAt:eligibility.learnedAtMinute,stage:eligibility.stage,source:eligibility.source}));
  // Explicit CLI mode is the prospective catalogue IX assessment,
  // not the ordinary catalogue mixed Meridian/Arcane trajectory below.
  // The existing default assessment remains unchanged and separately run.
  process.exit(0);
 }

 // Separate natural post-Matrix assessment: all original formations and
 // control opportunities must originate in ordinary personal-life days.
 // No witnessed control is offered; no rank, resources or choices are set.
 if(process.argv.includes('--autonomous-matrix-control')){
  const Control=require('../rules/independent-arcane-structural-control'),Skills=require('../rules/independent-candidate-skills'),crypto=require('node:crypto');
  let extraDays=0;
  const controlRows=()=>p.originalArcaneMatrix?.sessions.filter(r=>r.source.origin===Control.ORIGIN&&r.source.offscreenOpportunity)||[];
  // Assessment requires at least one genuinely successful exercise and
  // an actual repeated success in the same earned scope. Calendar alone
  // does not earn anything. This is a bounded test, not guaranteed growth.
  const repeated=()=>controlRows().some((r,i,all)=>r.source.check?.success&&all.slice(0,i).some(x=>x.source.check?.success&&JSON.stringify(x.source.scope)===JSON.stringify(r.source.scope)));
  while(extraDays<3600&&!repeated()){
   const start=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,start);extraDays+=30;
   A.equal(Skills.verifySources(s,p),true);A.equal(Power.verifyNights(s,p),true);
   A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
   if(extraDays%360===0||repeated())console.log('P6 natural Matrix control sample '+JSON.stringify({extraDays,second:p.originalArcaneCircleTwo?.integrity,third:p.originalArcaneMatrix?.progress,formed:p.originalArcaneMatrix?.completed===true,rows:controlRows().length,accepted:controlRows().filter(r=>r.source.accepted).length,successes:controlRows().filter(r=>r.source.check?.success).length}));
  }
  A.equal(p.originalArcaneMatrix?.completed,true,'Actual independent Matrix formation required');
  A.ok(repeated(),'Actual independently chosen, repeated successful post-Matrix basic control required');
  const view=Control.privateStatus(s,p);A.ok(view.scopedMastery.some(m=>m.degree>=3));
  const rows=controlRows();
  A.ok(rows.every(r=>r.source.witness===undefined&&r.source.actualMinutes===(r.source.accepted?15:5)&&r.source.energyBefore-r.source.energyAfter===(r.source.accepted?r.source.plan.manaSpent:0)&&r.source.staminaBefore-r.source.staminaAfter===(r.source.accepted?r.source.plan.staminaSpent:0)));
  const snapshot=JSON.stringify(s);A.equal(Control.privateStatus(s,p).privateToGM,true);A.equal(JSON.stringify(s),snapshot);
  const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id],bad=fp.originalArcaneMatrix.sessions.find(r=>r.source.origin===Control.ORIGIN);
  bad.source.offscreenOpportunity.dailyProof.focus='body';bad.source.witnessHash=crypto.createHash('sha256').update(JSON.stringify(bad.source.offscreenOpportunity)).digest('hex');bad.source.originalSceneHash=bad.source.witnessHash;
  bad.seal=crypto.createHash('sha256').update(JSON.stringify(bad.source)).digest('hex');
  A.equal(Skills.verifySources(forged,fp),false);
  console.log('P6 genuine autonomous post-Matrix regulation PASS '+JSON.stringify({extraDays,rows:rows.length,mastery:view.scopedMastery.map(m=>({scope:m.scope.application,degree:m.degree}))}));
  process.exit(0);
 }

 // Natural Fourth research: continue the same founder, never add a
 // witnessed practice, synthetic skill, reserve, geometry or chosen RNG.
 if(process.argv.includes('--autonomous-fourth-formation')||process.argv.includes('--autonomous-fifth-formation')){
  const Control=require('../rules/independent-arcane-structural-control'),Skills=require('../rules/independent-candidate-skills'),
   Higher=require('../rules/independent-original-higher-architectures'),crypto=require('node:crypto'),
   seal=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
  let extraDays=0,firstMatrixDay=null,frozenMatrix=null,lastReport=-360;
  const rows=()=>p.originalArcaneHigherArchitecture?.sessions.filter(r=>r.source.origin===Higher.ORIGIN)||[];
  const formed=()=>rows().find(r=>r.source.stage===4&&r.source.kind==='form'&&r.source.check?.success);
  while(extraDays<3600&&!formed()){
   const start=s.world.minutes;
   E.advance(s,30*1440);World.finalizeTime(s,start);extraDays+=30;
   A.equal(Skills.verifySources(s,p),true);A.equal(Power.verifyNights(s,p),true);
   A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
   if(p.originalArcaneMatrix?.completed&&firstMatrixDay===null)firstMatrixDay=p.originalArcaneMatrix.sessions.find(r=>r.source.stageAfter===3).source.day;
   if(p.originalArcaneHigherArchitecture){
    const current=JSON.stringify(p.originalArcaneMatrix);
    if(frozenMatrix===null)frozenMatrix=current;else A.equal(current,frozenMatrix);
   }
   if(extraDays-lastReport>=360||formed()){
    const view=p.originalArcaneMatrix?.completed?Control.privateStatus(s,p):null;
    console.log('P6 natural Fourth sample '+JSON.stringify({extraDays,firstMatrixDay,stage:view?.earnedStage,energy:view?.currentEnergy,stability:view?.stability,
     matrixMastery:view?.scopedMastery.find(m=>m.scope.application==='matrix')?.degree,
     fourth:view?.stages?.find(x=>x.stage===4),researchRows:rows().length,accepted:rows().filter(r=>r.source.accepted).length,successes:rows().filter(r=>r.source.check?.success).length,wounds:combatant.wounds}));
    lastReport=extraDays;
   }
  }
  A.ok(p.originalArcaneMatrix?.completed,'Actual natural Matrix required');
  const f=formed();A.ok(f,'Natural Fourth Circle formation must actually succeed within assessment horizon: '+JSON.stringify({extraDays,researchRows:rows().length}));
  const view=Higher.privateStatus(s,p,'arcane'),research=rows();
  A.equal(view.earnedStage,4);A.ok(view.scopedMastery.some(m=>m.scope.application==='matrix'&&m.degree>=3));
  A.ok(research.every(r=>r.source.stage===4&&r.source.witness===undefined&&r.source.offscreenOpportunity?.dailyProof?.focus==='arcane'&&r.source.architectureExercise?.protocol==='source-earned-internal-fourth-research-v1'&&r.source.energySpent===r.source.before.energy-r.source.after.energy));
  // Formation may increase capacity, but may not refill the original reserve.
  A.equal(f.source.after.energy,f.source.before.energy-f.source.energySpent);
  A.ok(research.some(r=>r.source.kind==='map'&&r.source.accepted));
  A.ok(research.some(r=>r.source.kind==='practice'&&r.source.candidateResponse?.component==='matrixFeedback'&&r.source.candidateResponse.complete));
  A.ok(research.some(r=>r.source.kind==='practice'&&r.source.candidateResponse?.component==='dynamicReconfiguration'&&r.source.candidateResponse.complete));
  A.equal(view.intermediateStages.some(m=>m.name==='Circle-Lattice Stabilisation'),true);
  A.equal(JSON.stringify(p.originalArcaneMatrix),frozenMatrix);
  const forged=structuredClone(s),fp=Realm.peek(forged).emergentPeople.people[p.id],bad=fp.originalArcaneHigherArchitecture.sessions.find(r=>r.source.architectureExercise);
  bad.source.architectureExercise.matrixFormationSeal='foreign';bad.seal=seal(bad.source);
  A.equal(Skills.verifySources(forged,fp),false);
  console.log('P6 genuine autonomous Fourth Circle formation PASS '+JSON.stringify({extraDays,firstMatrixDay,formationDay:f.source.day,degree:f.source.check.degree,capacity:view.capacity,energy:view.currentEnergy,researchRows:research.length,accepted:research.filter(r=>r.source.accepted).length}));
  if(process.argv.includes('--autonomous-fifth-formation')){
   // One already source-born practitioner, actual natural Fourth prefix.
   // Establish only a calibrated local installation and dated permission;
   // no GM-authored training, daily survey, choice, progress or roll.
   const Station=require('../world/arcane-field-research-sites'),Core=require('../rules/core'),
    actor=()=>Realm.peek(s).emergentPeople.people[p.id],body=()=>Combat.get(s,'npc_'+p.id),
    phrase='The existing local calibrated research installation has a four-metre measured boundary, isolated reference, safe withdrawal and voluntary exclusive access for the named practitioner.';
   let fifthDays=0,windows=0,lastEnd=-1,lastSite=null;
   const fifthRows=()=>actor().originalArcaneHigherArchitecture.sessions.filter(r=>r.source.origin===Higher.ORIGIN&&r.source.stage===5);
   const fifthForm=()=>fifthRows().find(r=>r.source.kind==='form'&&r.source.check?.success);
   while(fifthDays<1080&&!fifthForm()){
    const day=Math.floor(s.world.minutes/1440),a=actor(),site=People.shift(a,day,Realm.peek(s))?.location;
    // Do not relocate the actor or alter their life to keep access.
    // Renew only the established local permission at its actual expiry.
    if(day>=lastEnd&&site===s.world.location&&a.status==='active'&&body()?.status==='ok'){
     if(lastSite!==null)A.equal(site,lastSite);
     const before={rng:a.rngState,worldRng:s.rngState,minute:s.world.minutes,stamina:body().stamina,
      architecture:JSON.stringify(a.originalArcaneHigherArchitecture),player:JSON.stringify(s.player)};
     Core.event(s,'story',phrase,{origin:Station.WITNESS,actorId:a.actorId,location:site,radiusMetres:4,firstDay:day+1,lastDay:day+90,
      actualInstalledCalibratedReference:true,explicitStandingIndividualPermission:true,exclusiveMorningSlot:true,personalManaOnly:true,isolatedFromOthers:true,
      actualPhysicalInstallation:phrase,actualMeasuredBoundary:phrase,actualCalibratedAmbientReference:phrase,actualContestableInterferenceReference:phrase,
      actualAuthorityAndVoluntaryAccess:phrase,actualSafeWithdrawal:phrase});
     const result=Station.record(s,{actorId:a.actorId,witnessIndex:s.log.length-1});A.ok(result.stationSeal);
     A.equal(actor().rngState,before.rng);A.equal(s.rngState,before.worldRng);A.equal(s.world.minutes,before.minute);A.equal(body().stamina,before.stamina);
     A.equal(JSON.stringify(actor().originalArcaneHigherArchitecture),before.architecture);A.equal(JSON.stringify(s.player),before.player);
     windows++;lastEnd=result.lastDay;lastSite=site;
    }
    const start=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,start);fifthDays+=30;
    const current=actor();A.equal(Skills.verifySources(s,current),true);A.equal(Power.verifyNights(s,current),true);A.equal(Station.verify(s),true);
    A.deepEqual(s.player.arcane,playerArcane);A.deepEqual(s.player.skills.arcana,skill);
    A.equal(JSON.stringify(current.originalArcaneMatrix),frozenMatrix);A.equal(current.originalArcaneFieldOpportunities,undefined);
    const v=Higher.privateStatus(s,current,'arcane');
    if(fifthDays%90===0||fifthForm())console.log('P6 source-born standing Fifth sample '+JSON.stringify({fifthDays,windows,stage:v.earnedStage,energy:v.currentEnergy,stability:v.stability,
     dynamicMastery:v.scopedMastery.find(m=>m.scope.application==='dynamic')?.degree,fifth:v.stages.find(x=>x.stage===5),researchRows:fifthRows().length,wounds:body().wounds,site}));
   }
   const fifth=fifthForm(),current=actor(),v=Higher.privateStatus(s,current,'arcane');
   A.ok(fifth,'Actual source-born Fifth formation under established standing access required: '+JSON.stringify({fifthDays,windows,stage:v.earnedStage,rows:fifthRows().length,energy:v.currentEnergy,wounds:body().wounds}));
   A.equal(v.earnedStage,5);A.ok(v.scopedMastery.some(m=>m.scope.application==='dynamic'&&m.degree>=3));
   A.ok(fifthRows().every(r=>r.source.witness===undefined&&r.source.offscreenOpportunity?.dailyProof?.focus==='arcane'&&r.source.architectureExercise?.access?.stationReference&&r.source.energySpent===r.source.before.energy-r.source.after.energy));
   for(const component of ['fieldBoundary','ambientCoupling','feedbackIsolation'])A.ok(fifthRows().some(r=>r.source.candidateResponse?.component===component&&r.source.candidateResponse.complete));
   A.equal(v.intermediateStages.some(m=>m.name==='Field-Matrix Coherence'),true);
   const altered=structuredClone(s),ap=Realm.peek(altered).emergentPeople.people[p.id],bad=ap.originalArcaneHigherArchitecture.sessions.find(r=>r.source.stage===5&&r.source.architectureExercise);
   bad.source.architectureExercise.access.stationReference.stationSeal='foreign';bad.seal=seal(bad.source);
   A.equal(Skills.verifySources(altered,ap),false);
   console.log('P6 source-born standing Fifth formation PASS '+JSON.stringify({fifthDays,windows,formationDay:fifth.source.day,degree:fifth.source.check.degree,capacity:v.capacity,energy:v.currentEnergy,researchRows:fifthRows().length,accepted:fifthRows().filter(r=>r.source.accepted).length}));
  }
  process.exit(0);
 }

 // Optional bounded source-born mastery integration. Original unmodified
 // founder, personal RNG, ordinary days, real rites and nights. Offer
 // witnessed opportunities only when actual location/body/time permit.
 if(process.argv.includes('--structural-control-only')){
  const Control=require('../rules/independent-arcane-structural-control'),Shared=require('../rules/arcane-structural-control'),
   Higher=require('../rules/independent-original-higher-architectures'),Skills=require('../rules/independent-candidate-skills'),
   Presence=require('../world/person-presence'),Core=require('../rules/core'),crypto=require('node:crypto');
  const actorId=p.actorId,actor=()=>Realm.peek(s).emergentPeople.people[p.id],body=()=>Combat.get(s,'npc_'+p.id),
   prose='The present individual has an observed bounded safe personal architecture regulation opportunity with isolated return and measured load.';
  const accepted=new Set();let offers=0,refusals=0;
  for(let i=0;i<120&&accepted.size<2;i++){
   let day=Math.floor(s.world.minutes/1440),at=day*1440+600;
   if(s.world.minutes<at){const before=s.world.minutes;E.advance(s,at-before);World.finalizeTime(s,before);}
   const a=actor(),b=body(),here=Presence.resolve(Realm.peek(s),actorId,s.world.location,day,s.world.minutes%1440)?.presence;
   if(!a.originalArcaneHigherArchitecture&&a.status==='active'&&b?.status==='ok'&&b.wounds.every(x=>x===0)&&b.stamina>=1&&
    here?.hash===a.shift?.hash&&s.world.minutes%1440<=1065&&Early.candidateUsedDay(a)<day&&
    !a.history.some(h=>h.day===day&&h.type==='independent-life'&&h.choice==='livelihood-work')){
    const view=Control.privateStatus(s,a);
    if(view&&view.currentEnergy>=2&&view.stability>=45){
     const application=accepted.has('core')?'first':'core',scope=Control.earlyScopes(a,view.earnedStage,s.world.minutes).find(x=>x.application===application);
     if(scope){
      const roles=Shared.DEFINITIONS[application].roles,d={origin:Control.WITNESS,actorId,location:s.world.location,application,
       formationSeal:scope.formationSeal,architectureScope:scope.architectureScope,mode:'basic',load:1,controlOrder:[roles[0],roles[1],roles[0]],
       interference:'baseline',unassisted:true,noNewStructureSpellOrExternalEffect:true,actualRoleResponses:prose,actualRestorationToBaseline:prose,
       actualCountertest:prose,actualLoadBoundary:prose,...Object.fromEntries(Shared.DEFINITIONS[application].observations.map(k=>[k,prose]))};
      Core.event(s,'story',prose,d);
      const args={actorId,witnessIndex:s.log.length-1},before=JSON.stringify(s),invalid=structuredClone(s);
      invalid.log[args.witnessIndex].details.formationSeal='unearned-foreign-source';
      const frozen=JSON.stringify(invalid);A.throws(()=>Higher.controlWork(invalid,args));A.equal(JSON.stringify(invalid),frozen);
      A.equal(JSON.stringify(s),before);
      const start=s.world.minutes,account=Control.earlierAccount(s,a),energy=account.state.energy,stamina=b.stamina,
       playerSkill=JSON.stringify(s.player.skills.arcana),playerMana=s.player.mana,playerArch=JSON.stringify(s.player.arcane),rng={rngState:a.rngState};
      Core.die(rng,100);
      const result=Higher.controlWork(s,args);offers++;
      const after=actor(),receipt=Control.earlierAccount(s,after).history.at(-1),q=receipt.source;
      if(result.independentlyAccepted){Core.die(rng,20);if(q.check.success)accepted.add(application);}else refusals++;
      A.equal(after.rngState,rng.rngState);A.equal(s.world.minutes,start+q.actualMinutes);
      A.equal(Control.privateStatus(s,after).currentEnergy,energy-(q.accepted?q.plan.manaSpent:0));
      A.equal(body().stamina,stamina-(q.accepted?q.plan.staminaSpent:0));
      A.equal(s.player.mana,playerMana);A.equal(JSON.stringify(s.player.skills.arcana),playerSkill);A.equal(JSON.stringify(s.player.arcane),playerArch);
      A.equal(Skills.verifySources(s,after),true);
      const snapshot=JSON.stringify(s);A.equal(Control.privateStatus(s,after).privateToGM,true);A.equal(JSON.stringify(s),snapshot);
      const forged=structuredClone(s),fa=Realm.peek(forged).emergentPeople.people[p.id],bad=Control.earlierAccount(forged,fa).history.at(-1);
      bad.source.energyAfter++;bad.seal=crypto.createHash('sha256').update(JSON.stringify(bad.source)).digest('hex');
      A.equal(Skills.verifySources(forged,fa),false);
     }
    }
   }
   if(accepted.size===2)break;
   const start=s.world.minutes;E.advance(s,(day+1)*1440+30-start);World.finalizeTime(s,start);
  }
  console.log('P6 source-born Arcane control opportunity outcome '+JSON.stringify({offers,refusals,successfulScopes:[...accepted]}));
  A.equal(accepted.size,2,'Actual source-born Core and First Circle successful control required; no forced choice or synthetic receipt');
  console.log('P6 source-born independent early Arcane control and original reserve conservation PASS');
  process.exit(0);
 }

 // Preserve the above genuine single-path result. Continue the SAME
 // independent person's ordinary days, without adding an interest,
 // assigning a skill, altering a die, freezing residence or granting Qi.
 // A second path is not guaranteed just because a test wants it.
 {
  const Task=require('../rules/independent-bounded-force'),Core=require('../rules/core'),Q=require('../rules/typed-quantity'),
   Presence=require('../world/person-presence'),Skills=require('../rules/independent-candidate-skills');
  let extraDays=0;
  for(let i=0;i<120&&p.originalMeridianLadder?.stage!==2;i++){
   const before=s.world.minutes;E.advance(s,30*1440);World.finalizeTime(s,before);extraDays+=30;
   A.equal(Skills.verifySources(s,p),true);A.equal(Power.verifyNights(s,p),true);
   if(i%12===11)console.log('P2 independent mixed preparation sample '+JSON.stringify({extraDays,region:p.regionId,interests:Realm.peek(s).independentPersonLives.people[p.id].interests,foundation:p.meridianTraining?.points,stage:p.originalMeridianLadder?.stage,awakening:p.originalMeridianLadder?.awakening?.points,awakeningTarget:Disc.KEYS.meridian.tracks.awakening[0],awakeningMethods:p.originalMeridianLadder?.awakening?.successfulMethods,awakeningRows:p.originalMeridianLadder?.awakening?.sessions.length,wounds:combatant.wounds,stamina:combatant.stamina}));
  }
  // Preserve the observed autonomous boundary and continue through the
  // separately witnessed alternative. The prior 7200-day purely
  // autonomous run remains an independent test at its original revision.
  console.log('P2 mixed autonomous checkpoint '+JSON.stringify({extraDays,stage:p.originalMeridianLadder?.stage,points:p.originalMeridianLadder?.awakening?.points,region:p.regionId}));
  let witnessedDays=0,practiceOffers=0,practiceAccepted=0;
  if(p.originalMeridianLadder?.stage!==2){
   A.equal(p.meridianTraining?.earnedStage,1,'Actual independently earned mixed Foundation required before a witnessed Awakening opportunity');
   for(let i=0;i<720&&p.originalMeridianLadder?.stage!==2;i++){
    const day=Math.floor(s.world.minutes/1440),at=day*1440+600;
    if(s.world.minutes<at){const before=s.world.minutes;E.advance(s,at-before);World.finalizeTime(s,before);}
    const t=p.originalMeridianLadder?.awakening,here=Presence.resolve(Realm.peek(s),p.actorId,s.world.location,day,s.world.minutes%1440)?.presence;
    if(here&&here.hash===p.shift?.hash&&p.status==='active'&&combatant.status==='ok'&&combatant.stamina>=1&&combatant.wounds.every(x=>x===0)&&
     s.world.minutes%1440<=900&&Early.candidateUsedDay(p)<day&&(!t||t.cooldownUntil<=day)&&
     !p.history.some(h=>h.day===day&&h.type==='independent-life'&&h.choice==='livelihood-work')){
     const ready=t?.points===Disc.KEYS.meridian.tracks.awakening[0]&&Object.keys(t.methods).length>=2&&t.successfulMethods.length>=2;
     Core.event(s,'story','The independently established Arcane practitioner is offered an actual private opportunity to work on their existing primary Meridian development.',{
      origin:Disc.NPC_DISCIPLINE_WITNESS,actorId:p.actorId,system:'meridian',target:'awakening',action:ready?'rite':'practice'});
     const start=s.world.minutes,rng=s.rngState,stock=combatant.stamina,mana=p.originalArcaneCore.currentMana;
     const result=Ladder.witnessed(s,{actorId:p.actorId,witnessIndex:s.log.length-1});practiceOffers++;
     const q=p.originalMeridianLadder.awakening.sessions.at(-1).source;
     A.equal(result.actualOriginalCheck,q.accepted);if(q.accepted)practiceAccepted++;
     A.equal(s.rngState,rng);A.equal(s.world.minutes,start+q.actualMinutes);
     A.equal(combatant.stamina,stock-(q.origin===Ladder.PREP&&q.accepted?1:0));A.equal(p.originalArcaneCore.currentMana,mana);
     A.equal(Skills.verifySources(s,p),true);
    }
    if(p.originalMeridianLadder?.stage===2)break;
    const start=s.world.minutes;E.advance(s,(day+1)*1440+30-start);World.finalizeTime(s,start);witnessedDays++;
   }
  }
  console.log('P2 independent mixed practical opportunities '+JSON.stringify({witnessedDays,practiceOffers,practiceAccepted,stage:p.originalMeridianLadder?.stage,points:p.originalMeridianLadder?.awakening?.points}));
  const earned=Physical.readNpc(s,p.actorId);
  A.ok(earned.independentPairEligible,'Positive independently earned exact Meridian–Arcane pair required: '+JSON.stringify({extraDays,witnessedDays,practiceOffers,practiceAccepted,earned:Object.keys(earned.contributions),meridian:earned.contributions.meridian?.earnedEarlyStructures,region:p.regionId,wounds:combatant.wounds}));
  A.equal(earned.supportedIntrinsicRelative,null);
  A.equal(earned.operationalCapabilities,null);
  let positive=null,adverse=null,offers=0;
  for(let i=0;i<180&&(!positive||!adverse);i++){
   const day=Math.floor(s.world.minutes/1440),at=day*1440+600;
   if(s.world.minutes<at){const before=s.world.minutes;E.advance(s,at-before);World.finalizeTime(s,before);}
   const now=Physical.readNpc(s,p.actorId),here=Presence.resolve(Realm.peek(s),p.actorId,s.world.location,day,s.world.minutes%1440)?.presence;
   if(s.world.minutes%1440<=900&&here?.hash===p.shift?.hash&&p.status==='active'&&now.independentPairEligible&&
    !now.physicalTaskConditionBlockers.length&&Early.candidateUsedDay(p)<day){
    const details={origin:Task.WITNESS,actorId:p.actorId,individualOriginHash:p.originHash,location:s.world.location,presenceHash:here.hash,
     calibratedResistance:Q.make('force','100'),apparatus:'A calibrated stationary spring resistance instrument set to one hundred newtons.',
     controlledContact:'A controlled hand-pressure exercise with no striking or active energy reinforcement.',
     noActiveReinforcement:true,noAssistedOutput:true,noInjuryIntent:true,
     pairedCompatibility:{structureSignature:now.independentForceTasks.structureSignature,
      individualMeridianReference:'The actual awakened Meridian pathway is separately observed during unloaded posture.',
      individualArcaneReference:'The actual formed First Circle architecture is separately observed during unloaded posture.',
      interferenceCountertest:'Controlled contact is compared against both individual passive patterns without casting or reinforcement.',
      sharedSupportLimit:'The calibrated apparatus supports only the bounded test and no inference of full anatomical output.',
      observedInteraction:positive?'interfering':'compatible'}};
    Core.event(s,'story','The individual is offered a voluntary bounded paired passive resistance assessment.',details);
    const args={actorId:p.actorId,witnessIndex:s.log.length-1};
    if(offers===0){
     const bad=structuredClone(s);bad.log[args.witnessIndex].details.pairedCompatibility.structureSignature='f'.repeat(64);
     const frozen=JSON.stringify(bad);A.throws(()=>Task.attempt(bad,args),/paired countertest/);A.equal(JSON.stringify(bad),frozen);
    }
    const before=s.world.minutes,rng=s.rngState,stock=combatant.stamina,mana=p.originalArcaneCore.currentMana,meridian=JSON.stringify(p.originalMeridianLadder),earnedSkills=JSON.stringify(now.earnedSkills);
    const out=Task.attempt(s,args);offers++;
    A.equal(s.rngState,rng);A.equal(s.world.minutes,before+out.minutes);A.equal(combatant.stamina,stock-out.staminaSpent);
    A.equal(p.originalArcaneCore.currentMana,mana);A.equal(JSON.stringify(p.originalMeridianLadder),meridian);
    const read=Physical.readNpc(s,p.actorId);A.equal(JSON.stringify(read.earnedSkills),earnedSkills);A.equal(read.supportedIntrinsicRelative,null);A.equal(read.operationalCapabilities,null);
    if(!positive&&out.completed){positive=read.verifiedFunctionalEvidence.force;A.equal(positive.pairedBoundedOnly,true);}
    else if(positive&&out.accepted){A.equal(out.completed,false);A.equal(read.verifiedFunctionalEvidence.force,undefined);adverse=p.candidateBoundedForceTasks.at(-1);}
   }
   if(positive&&adverse)break;
   const before=s.world.minutes;E.advance(s,(day+1)*1440+30-before);World.finalizeTime(s,before);
  }
  A.ok(positive&&adverse,'Genuine independent paired bounded success and accepted interference required: '+JSON.stringify({offers,positive:!!positive,adverse:!!adverse}));
  console.log('P2 independent earned mixed passive force PASS: '+JSON.stringify({extraDays,witnessedDays,practiceOffers,practiceAccepted,offers,positive,interferenceDay:adverse.source.day,noReserveConversion:true,noFullEnvelope:true}));
 }
