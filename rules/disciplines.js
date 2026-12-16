'use strict';
// Distinct, source-grounded early advancement procedures. The track lengths/DCs
// follow System Additions 18 and the supplied bb_progress.py reference vectors.
// Later stages are explicitly blocked pending their anatomical/ethical rules.
const C=require('./core'),E=require('../engine'),W=require('./world');
const U=require('./unified'),Combat=require('./combat'),Build=require('./build');
const Crypto=require('node:crypto');
const SoulThreads=require('./soul-threading');
const RiftAnchors=require('./rift-anchors');
const LivedPlaces=require('../world/lived-places');
const Potential=require('./potential-mechanics');
const Difficulty=require('./dynamic-difficulty');
const GM=require('./gm-contextual-dc');
const KEYS={
 meridian:{skill:'cultivation',attribute:'wis',focus:['breath','tissue','circulation'],tracks:{foundation:[40,12],awakening:[72,13]}},
 arcane:{skill:'arcana',attribute:'int',focus:['mana-attunement','core-geometry','formulae'],tracks:{core:[40,12],circle1:[100,12]}},
 soul:{skill:'cultivation',attribute:'wis',focus:['self-awareness','identity-ward','resonance'],tracks:{phase1:[100,12]}},
 body:{skill:'survival',attribute:'con',focus:['muscle','tendon','recovery','bone','marrow'],tracks:{cycle1:[150,12],cycle2:[180,14]}},
 rift:{skill:'arcana',attribute:'int',focus:['boundaries','orientation','anchor-theory'],tracks:{sense:[50,12]}}
};
const permitted=(s,system)=>s.world.location==='academy'||
  (system==='body'&&['forest','hills'].includes(s.world.location))||
  (system==='meridian'&&s.world.location==='forest')||
  (system==='rift'&&s.world.location==='ruins');
const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
// Early personal breathing, introspection, movement and core study require
// the practitioner's own body, not a named institution. Environmental Rift
// sensing, however, genuinely needs a nearby documented spatial anomaly.
const EVERYWHERE=Object.freeze(Object.keys(E.LOCATIONS));
const SELF_SITES=Object.freeze({
 meridian:EVERYWHERE,arcane:EVERYWHERE,
 soul:EVERYWHERE,body:EVERYWHERE,rift:['ruins']
});
function independentSite(s,system,{shortSession=false,independentPerson=false}={}){
 const site=s.world?.location,loc=LivedPlaces.location(s,site);
 // A GM-established settlement is as real as a fixed engine location.
 // Ordinary self-awareness, breathing and core-theory practice can occur
 // there; Rift sensing still needs an actual witnessed spatial anomaly.
 const supported=Object.hasOwn(E.LOCATIONS,site)?SELF_SITES[system]?.includes(site):
  loc?.sceneType==='settlement'&&['meridian','arcane','soul','body','rift'].includes(system);
 if(!loc||!supported)
  throw Error('This discipline requires a genuinely suitable existing practice environment; choose a different real location');
 if(s.battle||s.encounter)
  throw Error('An unresolved threat cannot be treated as an uneventful independent practice period');
 const c=s.table?.combatants?.player;
 if(!independentPerson&&c&&c.status!=='ok')
  throw Error('An incapacitated character cannot perform self-directed training');
 if(!shortSession&&s.player?.partnerIds?.length)
  throw Error('Sixday independent practice with animal partners needs real separately funded and witnessed care');
 return {site,name:loc.name,biome:loc.biome};
}
function independentSource(s,system,method,location){
 const loc=LivedPlaces.location(s,location);
 return 'Personal '+system+' '+method+' practice using the existing '+loc.name+
  ' environment and the practitioner\'s own recorded anatomy/energy';
}

// A witnessed explanation can improve practical understanding without
// implying the speaker has personally mastered the discipline. This is an
// optional contextual aid, NEVER a required teacher, fee, source of stage,
// or client-chosen success or bonus.
// A speaker's ACTUAL author-established profession and public topic are the
// evidence of what the explanation covers. Do not maintain a magic whitelist
// of two teacher names; new naturally encountered experts work if their real
// authored words/subject support the requested theory. An explicitly
// authored breadth list permits a non-practising polymath to know many fields.
const THEORY_TOPICS=Object.freeze({
 meridian:Object.freeze({profession:/\b(?:meridian|qi)\b/i,
  topic:/\b(?:gate|gates|meridian|circulation|qi|primary)\b/i}),
 arcane:Object.freeze({profession:/\b(?:arcane|mana|spell)\b/i,
  topic:/\b(?:mana|circle|circles|formula|formulae|casting)\b/i}),
 soul:Object.freeze({profession:/\b(?:soul|spirit|spiritual)\b/i,
  topic:/\b(?:soul|spirit|identity|resonance)\b/i}),
 body:Object.freeze({profession:/\b(?:body|physique|tissue)\b/i,
  topic:/\b(?:muscle|tendon|bone|marrow|organs|refinement)\b/i}),
 rift:Object.freeze({profession:/\b(?:rift|spatial|boundary)\b/i,
  topic:/\b(?:rift|boundary|anchor|fold|spatial)\b/i})
});
function relevantPublicTheory(npc,system){
 const rule=THEORY_TOPICS[system];
 if(!rule||typeof npc?.profession!=='string'||
    typeof npc?.topic!=='string'||npc.topic.trim().length<15)
  return false;
 const declared=Array.isArray(npc.publicExpertise)&&
  npc.publicExpertise.includes(system);
 return !!(rule.topic.test(npc.topic)&&
  (declared||rule.profession.test(npc.profession)));
}
function witnessedTheory(s,system,guideId,atMinute=s.world.minutes){
 if(guideId===undefined)return null;
 if(!Number.isSafeInteger(atMinute)||atMinute<0||atMinute>s.world.minutes)throw Error('Actual historical lesson time required');
 const npc=typeof guideId==='string'?E.NPCS[guideId]:null;
 if(!npc||!relevantPublicTheory(npc,system))
  throw Error('No source-backed relevant theoretical knowledge from that person is established');
 const loc=E.LOCATIONS[npc.location];
 // Once genuinely heard, theoretical understanding can travel with the
 // learner. A teacher does not need to remain physically nearby forever.
 const ledger=s.table?.npcConversations;
 // A genuine earlier professional explanation survives later unrelated
 // small talk. The *most recent conversation of any topic* is not proof of
 // teaching, nor may it erase the saved original sourced lesson.
 const row=ledger?.records?.slice().reverse().find(x=>
  x.npcId===guideId&&x.origin==='witnessed-npc-professional-topic'&&
  x.heard===npc.topic&&Number.isInteger(x.worldMinute)&&x.worldMinute<=atMinute);
 const source='Direct in-person professional conversation with '+npc.name+
  ' at '+loc.name;
 if(!row||row.heard!==npc.topic||row.name!==npc.name||
    row.profession!==npc.profession||row.location!==npc.location||
    row.source!==source||row.origin!=='witnessed-npc-professional-topic'||
    !Number.isInteger(row.day)||row.day<1||row.day>E.day(s)||
    !Number.isInteger(row.worldMinute)||row.worldMinute>s.world.minutes||
    typeof row.eventHash!=='string'||
    !/^[a-f0-9]{64}$/.test(row.eventHash)||
    ledger?.visits?.[guideId]?.[String(row.day)]!==row.eventHash)
  throw Error('An actual witnessed relevant professional explanation is required before using its theory');
 const found=s.log?.find(x=>x?.details?.origin==='engine-local-npc-conversation'&&
  x.details.npcId===guideId&&
  x.text===npc.name+', '+npc.profession+', says: “'+npc.topic+'”');
 const memorised=s.npcKnowledge?.[npc.name]?.some(x=>
  x.fact===npc.topic&&x.source===source&&x.day===row.day&&
  x.eventHash===row.eventHash);
 if(!memorised||!Number.isInteger(s.npcMemory?.[npc.name])||
   s.npcMemory[npc.name]<1)
  throw Error('The purported advice is not part of the learner\'s actual witnessed knowledge');
 if(found&&Crypto.createHash('sha256').update(JSON.stringify(found))
  .digest('hex')!==row.eventHash)
  throw Error('The saved theoretical explanation no longer matches its original witnessed dialogue');
 return {sourceId:guideId,kind:'witnessed-relevant-theory',source,
  witnessHash:row.eventHash,bonus:1,practitionerRankClaimed:false,
  aDemonstration:false,automaticLearning:false};
}
const completed=s=>Math.floor(s.world.minutes/1440);
function currentTarget(s,system){
 const p=s.player;
 switch(system){
  case 'meridian':return p.meridian.stage===0?'foundation':p.meridian.stage===1?'awakening':null;
  case 'arcane':return !p.arcane.coreIgnited?'core':p.arcane.circles===0?'circle1':null;
  case 'soul':return p.soul.phase===0?'phase1':null;
  case 'body':return p.body.cycles.length===0?'cycle1':
   p.body.cycles.length===1&&p.body.cycles[0]==='Muscle-Tendon Cycle'?'cycle2':null;
  case 'rift':return p.rift.step===0?'sense':null;
  default:return null;
 }
}
function methodsFor(system,target){
 if(system==='body')return target==='cycle1'?['muscle','tendon','recovery']:
   target==='cycle2'?['bone','marrow','recovery']:[];
 return KEYS[system]?.focus||[];
}
function state(s,system){
 if(!KEYS[system])throw Error('Unsupported discipline');
 s.table ||= {};s.table.disciplineTraining ||= {};
 const stored=s.table.disciplineTraining;
 stored[system] ||= {target:currentTarget(s,system),points:0,weeks:0,methods:{},cooldownUntil:0,complications:[],history:[]};
 if(!stored[system].target)throw Error(`${system} is beyond the current tested discipline ritual; advanced milestones need a distinct sourced procedure`);
 return stored[system];
}
// Arcane II is structural revision of an actually constructed First Circle,
// not a numerical reward for an existing Mana pool. A verbal blueprint is
// intent, not validation or an instant magical effect.
function firstArcaneArchitecture(s){
 const a=s.player?.arcane,history=s.table?.disciplineTraining?.arcane?.history;
 const core=history?.find(x=>x.target==='core'&&
  x.change==='Mana Core ignited, no Circle yet'),
  first=history?.find(x=>x.target==='circle1'&&
   typeof x.change==='string'&&x.change.startsWith('First Circle constructed; '));
 const profile=Build.arcaneProfile(1);
 if(!a||a.coreIgnited!==true||a.circles!==1||
  typeof a.geometry!=='string'||a.geometry.trim().length<10||
  !core||!first||!Number.isInteger(core.day)||core.day<1||
  !Number.isInteger(first.day)||first.day<core.day||
  first.day>E.day(s)||first.change!=='First Circle constructed; '+a.geometry||
  a.structuredMana!==profile.mana||a.channels!==profile.channels||
  a.maxComplexity!==profile.maxComplexity||
  !Number.isInteger(a.coreStability)||a.coreStability<0||
  a.coreStability>100)
  throw Error('Second Circle requires a genuinely earned, source-dated and internally consistent Mana Core and First Circle architecture');
 return {core,first,profile};
}
function arcaneCircleWork(s,params={}){return s.mechanicsVersion===2?C.atomic(s,t=>arcaneCircleWorkOriginal(t,params)):arcaneCircleWorkOriginal(s,params);}
function arcaneCircleWorkOriginal(s,params={}){
 const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
 const circleLaw=require('./arcane-shared-original-circle-two');
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).some(k=>!['design','minutes','route','guidanceId'].includes(k)))
  throw Error('Circle construction accepts only a genuine freeform design, session time and practice route, not chosen checks, ranks or effects');
 const {design,minutes=180,route='independent',guidanceId}=params;
 if(route!=='independent')throw Error('Second Circle currently supports source-verified independent architecture, not an invented tutor or school clearance');
 if(typeof design!=='string'||design.trim().length<20||design.length>500)
  throw Error('Describe a concrete dual-channel redesign of the existing Circle, not an automatic spell or a blank rank claim');
 C.int(minutes,'actual Arcane construction minutes',15,480);
 const self=independentSite(s,'arcane',{shortSession:true});
 const theory=witnessedTheory(s,'arcane',guidanceId);
 const {first}=firstArcaneArchitecture(s);
 const a=s.player.arcane;
 if(a.coreStability<40)throw Error('The Mana Core is too unstable for a structural redesign without real treatment');
 if(!Number.isInteger(s.player.mana)||s.player.mana<circleLaw.MANA_COST)
  throw Error('Two units of actual available Mana are required to attempt a dual-channel working');
 const old=s.table?.arcaneCircleRevision;
 if(old&&(old.target!==2||old.originalGeometry!==a.geometry||
  !Array.isArray(old.attempts)||!Number.isInteger(old.progress)||
  old.progress<0||old.progress>3))
  throw Error('The existing Second Circle revision record conflicts with the actual First Circle');
 const startMinute=s.world.minutes,from=a.geometry;
 const work=old||{target:2,originalGeometry:from,progress:0,attempts:[]};
 const designNote=design.trim();
 const candidate=s.mechanicsVersion===2?require('./arcane-early-capability'):null,
  snapshot=candidate?candidate.laterSnapshot(s,2,minutes,theory):null;
 const result=C.check(s,{modifier:modifier(s,'arcane')+
  circleLaw.stabilityBonus(a.coreStability)+(theory?.bonus||0),
  dc:circleLaw.DC,label:'Second Arcane Circle — dual-channel integration'});
 const rollEvent=candidate?structuredClone(s.log.at(-1)):null;
 const effort=circleLaw.earned(result);
 // Consume actual mana only after all material/anatomical prerequisites were
 // met. The check remains the sole source of success and complications.
 s.player.mana-=circleLaw.MANA_COST;
 work.progress+=effort;
 let backlash=false;
 if(result.degree==='severe failure'){
  backlash=true;a.coreStability=circleLaw.stabilityAfter(a.coreStability,result);
  U.ensurePlayer(s);Combat.harm(s,Combat.get(s,'player'),2);
  if(!candidate)U.sync(s,{source:'wounds'});
 }else if(result.success)a.coreStability=circleLaw.stabilityAfter(a.coreStability,result);
 const priorIndex=s.log.length-1,
  check=result,
  attempt={startedMinute:startMinute,location:self.site,design:designNote,
   firstGeometry:from,sourceDay:first.day,checkIndex:priorIndex,
   theoreticalGuidance:theory,result:check.degree,
   earnedIntegrity:effort,manaSpent:circleLaw.MANA_COST,
   stabilityAfter:a.coreStability};
 work.attempts.push(attempt);
 s.table||={};s.table.arcaneCircleRevision=work;
 let constructed=false;
 if(work.progress>=circleLaw.REQUIRED){
  const next=Build.arcaneProfile(2);
  // Capacity/profile upgrades do not teach new spells, copy beast traits,
  // reset spent mana or change independent Qi, Soul, Body or Rift stages.
  a.circles=2;
  a.structuredMana=next.mana;
  a.channels=next.channels;
  a.maxComplexity=next.maxComplexity;
  a.intake=next.intake;
  a.loadTolerance=next.loadTolerance;
  a.preparedCapacity=next.prepared;
  const oldMaximum=s.player.maxMana;
  s.player.maxMana=hollow?H.formedCapacity(hollow,2):Math.max(oldMaximum,next.mana);
  const witness={stage:'Second Circle — Dual Channeling',number:2,
   priorGeometry:from,integratedDesign:designNote,
   developedFromFirstCircleDay:first.day,completedMinute:startMinute+minutes,
   channelCount:next.channels,structuredMana:next.mana,
   originalSource:'first-circle-architecture-revision-v1',
   attemptCount:work.attempts.length,noNewSpellGranted:true};
  s.table.arcaneArchitecture||={};s.table.arcaneArchitecture.circle2=witness;
  s.table.disciplineTraining.arcane.history.push({
   day:E.day(s),target:'circle2',quality:check.degree,
   change:'Second Circle constructed; dual channels integrated from the original First Circle',
   witnessSource:witness.originalSource});
  work.progress=circleLaw.REQUIRED;work.completed=true;constructed=true;
 }
 if(candidate)candidate.laterRecord(s,snapshot,attempt,result,rollEvent,constructed);
 E.advance(s,minutes);W.finalizeTime(s,startMinute);
 if(candidate&&backlash)U.sync(s,{source:'wounds'});
 U.sync(s,{source:'legacy'});
 if(candidate)candidate.permanent(s);
 C.event(s,'progress',constructed?
  'The Second Arcane Circle is structurally integrated into two working channels.':
  backlash?'The Circle revision suffers genuine Arcane backlash.':
   'The original Circle geometry is being tested and revised.',{
   origin:'earned-second-circle-construction-v1',
   originalFirstCircle:from,location:self.site,
   design:designNote,elapsedMinutes:minutes,roll:check.roll,
   theoreticalGuidance:theory,
   earnedIntegrity:effort,integrityProgress:work.progress,
   constructed,backlash,manaSpent:circleLaw.MANA_COST,
   newSpells:0,noCompulsoryTeacher:true});
 return {system:'arcane',target:'circle2',route,
  constructed,progress:work.progress,required:circleLaw.REQUIRED,
  check,manaSpent:circleLaw.MANA_COST,minutes,backlash,coreStability:a.coreStability,
  newChannels:constructed?2:0,newSpellGranted:false,
  noAutomaticTechnique:true,noCompulsoryTeacher:true,tuitionTalons:0,
  theoreticalGuidance:theory};
}
function status(s){
 const systems={};
 for(const [system,spec] of Object.entries(KEYS)){
  const target=currentTarget(s,system),
   rec=s.table?.disciplineTraining?.[system],
   pair=target?spec.tracks[target]:null;
  const gateCount=system==='meridian'?s.player.meridian.gates?.length||0:0,
   seaReady=system==='meridian'&&s.player.meridian.stage===3&&gateCount===108,
   bodyThree=system==='body'&&s.player.body?.cycles?.length===2,
   soulTwo=system==='soul'&&s.player.soul?.phase===1,
   riftTwo=system==='rift'&&s.player.rift?.step===1,
   arcaneThree=system==='arcane'&&s.player.arcane.coreIgnited===true&&
    s.player.arcane.circles===2,
   arcaneTwo=system==='arcane'&&s.player.arcane.coreIgnited===true&&
    s.player.arcane.circles===1,
   gateAvailable=system==='meridian'&&s.player.meridian.stage>=2&&
    s.player.meridian.stage<=3&&gateCount<108,
   nextGate=gateCount+1,
   milestone=gateAvailable&&[36,72,108].includes(nextGate),
   gateDC=gateAvailable?(nextGate<=36?13:nextGate<=72?16:19)+
    (milestone?3:0):null;
  systems[system]={
   target:target||(gateAvailable?'Gate '+nextGate+'/108':seaReady?'Stage IV — Dantian Sea Formation':arcaneTwo?'Second Circle — Dual Channeling':arcaneThree?'Third Circle — Matrix Formation':bodyThree?'Cycle III — Organ Refinement':soulTwo?'Phase II — Soul Threading':riftTwo?'Step II — Anchor Marking':'advanced stage: procedure not implemented'),
   current:system==='meridian'?s.player.meridian.stage:
    system==='arcane'?(s.player.arcane.coreIgnited?'Core ignited':'No Core')+
     '; '+s.player.arcane.circles+' Circles':
    system==='body'?s.player.body.cycles.length:
    system==='soul'?s.player.soul.phase:s.player.rift.step,
   progress:target?(rec?.target===target?rec.points:0):
    gateAvailable&&s.table?.meridianGateTraining?.gate===nextGate?
     s.table.meridianGateTraining.progress:
    seaReady?s.table?.meridianSeaFormation?.points||0:
    arcaneThree?s.table?.arcaneMatrixRevision?.progress||0:
    arcaneTwo?s.table?.arcaneCircleRevision?.progress||0:
    bodyThree?Object.values(s.table?.organCycleWork?.systems||{}).reduce((n,x)=>n+x,0):
    soulTwo?Object.values(s.table?.soulThreadWork?.links||{}).reduce((n,x)=>n+x,0):
    riftTwo?Object.values(s.table?.riftAnchorWork?.axes||{}).reduce((n,x)=>n+x,0):0,
   required:pair?.[0]??(gateAvailable?
    nextGate<=36?3:nextGate<=72?5:8:seaReady?5:arcaneThree?6:arcaneTwo?4:bodyThree?8:soulTwo?6:riftTwo?6:null),
   dc:pair?.[1]??(seaReady?21:arcaneThree?20:arcaneTwo?17:bodyThree?17:soulTwo?16:riftTwo?18:gateDC),
   availableMethods:target?methodsFor(system,target):soulTwo?[...SoulThreads.FOCI]:riftTwo?[...RiftAnchors.FOCI]:[],
   nextEligibleDay:rec?.cooldownUntil||0,
   trainingRoutes:target||gateAvailable?['established','independent']:
    seaReady?['independent']:
    arcaneTwo||arcaneThree||bodyThree||soulTwo||riftTwo?['independent']:[],
   independentAvailableAtCurrentSite:!!(target||gateAvailable||seaReady||arcaneTwo||arcaneThree||bodyThree||soulTwo||riftTwo)&&
    (SELF_SITES[system].includes(s.world.location)||
     (LivedPlaces.location(s)?.sceneType==='settlement'&&system!=='rift')),
   potentialAptitude:Potential.discipline(s,system,target||'advanced',null),
   potentialCannotBlockStage:true,
   independentPracticeFeeTalons:0,
   independentPracticeDC:pair?pair[1]+2:seaReady?21:arcaneThree?20:arcaneTwo?17:bodyThree?17:soulTwo?16:riftTwo?18:gateDC,
   independentBreakthroughExtraDC:target?3:null,
   ...(target?{practiceSession:{
    minimumMinutes:15,maximumMinutes:480,
    staminaCost:'ceil(minutes / 120)',
    defaultRoute:'independent',noCompulsoryTeacher:true,
    noUniversalTuition:true,noMinimumCalendarDays:true,
    omittedMinutes:'legacy sixday course for existing callers'
   }}:{}),
   ...(riftTwo?{anchorWork:{
    site:'existing personally measured exterior Riftglass wardline',
    methods:[...RiftAnchors.FOCI],
    requiredPerAxis:2,integratedSpatialReference:true,
    sessionMinutes:{minimum:15,default:120,maximum:480},
    noCompulsoryTeacher:true,noFixedCalendarGate:true,
    noInstantTravel:true,noVaultAccess:true
   }}:{}),
   ...(soulTwo?{threadWork:{
    methods:[...SoulThreads.FOCI],
    requiredPerLink:2,integratedSoulBodyWork:true,
    reserveSpentPerAttempt:2,
    sessionMinutes:{minimum:15,default:120,maximum:480},
    noCompulsoryTeacher:true,noFixedCalendarGate:true,
    noFreeMindReadingOrContract:true
   }}:{}),
   ...(bodyThree?{organWork:{
    methods:[...ORGAN_FOCI],tissueIntegrityRequiredPerSystem:2,
    integratedBiologyNeeded:true,
    sessionMinutes:{minimum:15,default:120,maximum:480},
    noCompulsoryTeacher:true,noMandatoryAge:true,noFixedCalendarGate:true,
    noFreeQiManaOrEvolution:true
   }}:{}),
   ...(arcaneThree?{matrixWork:{
    goal:'Build a stable three-Circle resonance matrix, not a free compound spell',
    focusMethods:[...MATRIX_FOCI],requiredIntegrity:6,
    manaSpentPerAttempt:4,
    sessionMinutes:{minimum:15,default:180,maximum:480},
    noCompulsoryTeacher:true,noUniversalTuition:true,
    noFreeSpells:true
   }}:{}),
   ...(arcaneTwo?{circleWork:{
    goal:'Reconfigure the real First Circle for two stable mana channels',
    earnedIntegrityRequired:4,
    sessionMinutes:{minimum:15,default:180,maximum:480},
    manaSpentPerAttempt:2,noCompulsoryTeacher:true,
    optionalWitnessedTheory:true,noFreeSpellOnConstruction:true
   }}:{}),
   ...(seaReady?{dantianSeaWork:{
    methods:[...SEA_METHODS],requiredIntegrity:5,
    sessionMinutes:{minimum:15,default:120,maximum:480},
    qiSpentPerAttempt:8,noCompulsoryTeacher:true,
    noFreeTechnique:true
   }}:{}),
   ...(gateAvailable?{gatePractice:{
    nextGate,structuralTransition:milestone,
    sessionMinutes:{minimum:15,default:180,maximum:480},
    noCompulsoryTeacher:true,noUniversalTuition:true
   }}:{})
  };
 }
 return {systems,note:'Independent earned skills, physical Gates and Arcane Circles are different structures. No teacher, fee, elapsed age or preselected result unlocks a power.'};
}
function modifier(s,system){const sp=KEYS[system];const rank=s.player.skills?.[sp.skill]?.rank||0;return Math.floor((s.player.attributes[sp.attribute]-10)/2)+2*rank;}
// A shared ORIGINAL training modifier for the player and established
// individuals across the five distinct introductory power-system tracks.
// This is source-verified arithmetic, NOT a universal rank/level ladder,
// an eligibility grant, or a player-facing hidden NPC information command.
function originalActorTrainingProfile(s,{actorId='player',system,target,method}={}){
 const sp=KEYS[system];
 if(!sp||typeof target!=='string'||!Object.hasOwn(sp.tracks,target))
  throw Error('Existing original discipline and its authentic stage target required');
 if(method!==undefined&&method!==null&&
  !methodsFor(system,target).includes(method))
  throw Error('Training method is not in the original power-system stage');
 const potential=Potential.discipline(s,system,target,method,actorId);
 let attrs,rank=0,rankEstablished=false;
 if(actorId==='player'){
  attrs=s.player?.attributes;
  rank=s.player?.skills?.[sp.skill]?.rank||0;
  rankEstablished=true; // The saved player skill owner is authoritative.
 }else{
  const w=require('../world/simulation').peek(s),
   person=w?.emergentPeople?.people?.[actorId.slice('emergent:'.length)];
  if(!person||person.actorId!==actorId||
   !require('../world/emergent-people').verify(w,person)||
   !require('../world/person-mechanical-foundations').verify(w,person))
   throw Error('Original individual natural attributes need verified source');
  attrs=person.mechanicalFoundation.baselineAttributes;
  // An NPC's ordinary work, school or occupation cannot buy a formal
  // skill-rank bonus. Unestablished skills contribute no rank modifier.
  // This does NOT assert that the individual really possesses rank zero.
 }
 const attributeScore=attrs?.[sp.attribute];
 // Existing PC source-owner tests deliberately use exceptional WIS 30
 // in a high-end training fixture. Do not impose source-BORN NPC creation
 // bounds on an already established PC: preserve original PC arithmetic.
 // Independently generated adults still need their genuine 1-20 baseline.
 if(!Number.isFinite(attributeScore)||
  (actorId!=='player'&&
   (!Number.isInteger(attributeScore)||attributeScore<1||attributeScore>20))||
  !Number.isInteger(rank)||rank<0)
  throw Error('Original human natural attribute or verified rank is invalid');
 const naturalModifier=Math.floor((attributeScore-10)/2);
 return {actorId,system,target,method:method??null,
  originalRuleOwner:'rules/disciplines.js',
  originalAttribute:sp.attribute,naturalModifier,
  earnedSkillRankBonus:rankEstablished?rank*2:0,
  earnedSkillRankEstablished:rankEstablished,
  unverifiedNpcSkillNotInferred:actorId!=='player',
  potential,modifier:naturalModifier+(rankEstablished?rank*2:0)+
   potential.modifier,noStageOrTechniqueAwarded:true,
  ...(actorId==='player'?{}:{privateToGM:true})};
}

// The one actor/session evidence gate for future original Meridian, Arcane,
// Soul, Body and Rift owner actions.  Arithmetic alone is NOT proof that a
// person is nearby, physically well, free to act or interested in this art.
// This pure GM-private view makes those original prerequisites reusable without
// choosing an NPC's action, drawing dice, awarding progress or advancing time.
// A GM story event establishes the actual opportunity, not the NPC's answer.
// No special name spelling, dialogue template, scene mirroring or caller roll.
const NPC_DISCIPLINE_WITNESS='gm-witnessed-original-discipline-opportunity-v1';
function disciplineSceneWitness(ev,actorId,system,target,action,minute){
 return ev?.type==='story'&&typeof ev.text==='string'&&!!ev.text.trim()&&
  ev.day===Math.floor(minute/1440)+1&&ev.time===E.clock({world:{minutes:minute}})&&
  ev.details?.origin===NPC_DISCIPLINE_WITNESS&&ev.details.actorId===actorId&&
  ev.details.system===system&&ev.details.target===target&&ev.details.action===action;
}
function originalActorSessionContext(s,{actorId='player',system,target,method,witnessIndex,action}={}){
 const training=originalActorTrainingProfile(s,{actorId,system,target,method});
 if(actorId==='player'){
  if(currentTarget(s,system)!==target)
   throw Error('Player discipline stage must match the original current anatomy');
  return {actorId,system,target,training,
   currentStamina:s.player.stamina,maxStamina:s.player.maxStamina,
   person:null,life:null,combatant:null,presence:null,
   noDecisionOrProgressAwarded:true,privateNpcInformation:false};
 }
 if(typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Only an existing source-established independent human is supported');
 const Realm=require('../world/simulation'),
  People=require('../world/emergent-people'),
  Lives=require('../world/independent-person-lives'),
  Presence=require('../world/person-presence'),
  Foundation=require('../world/person-mechanical-foundations'),
  w=Realm.peek(s),
  id=actorId.slice('emergent:'.length),
  p=w?.emergentPeople?.people?.[id],
  life=w?.independentPersonLives?.people?.[id];
 if(!p||p.actorId!==actorId||!People.verify(w,p)||
  !Foundation.verify(w,p)||!life||!Lives.verifyEntry(w,life)||
  !life.interests.includes(system)||(witnessIndex===undefined&&life.focus!==system)||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established')
  throw Error('Genuine current original independent '+system[0].toUpperCase()+system.slice(1)+' interest and physically active adult are required');
 const condition=U.currentNpcWoundCondition(s,actorId);
 if(!condition||condition.workAndOrdinaryPracticeBlocked)
  throw Error('Unresolved original combat injury or missing physical condition prevents actual independent practice or rite');
 const combatant=Combat.get(s,condition.combatantId);
 const site=independentSite(s,system,{shortSession:true,independentPerson:true});
 const day=Math.floor(s.world.minutes/1440),
  minute=s.world.minutes%1440,
  present=Presence.resolve(w,actorId,s.world.location,day,minute);
 const sceneWitness=witnessIndex===undefined?null:
  Number.isInteger(witnessIndex)&&witnessIndex>=0?s.log?.[witnessIndex]:null;
 if(witnessIndex!==undefined&&!disciplineSceneWitness(sceneWitness,actorId,system,target,action,s.world.minutes))
  throw Error('A genuine current witnessed independent discipline opportunity for this actor is required');
 if(!present?.presence||present.presence.hash!==p.shift?.hash||
  present.presence.originHash!==p.originHash||
  combatant.npcOrigin?.location!==s.world.location||
  (!sceneWitness&&(typeof s.chatRuntime?.scene!=='string'||
   !s.chatRuntime.scene.includes(p.name))))
  throw Error('An actually present, witnessed independent human is required for a real discipline session');
 if(s.mechanicsVersion===2)require('./independent-candidate-skills').assertCrossOwnerSources(s,p,system);
 return {actorId,system,target,training,
  person:p,life,w,condition,combatant,site,day,minute,
  presence:present,sceneWitness:sceneWitness?structuredClone(sceneWitness):null,currentStamina:combatant.stamina,
  maxStamina:combatant.maxStamina,
  noDecisionOrProgressAwarded:true,privateNpcInformation:true};
}
// A GM can examine the engine's actual baseline and own factors BEFORE any
// roleplay-sensitive judgment. No dice, training, time or hidden source claims.
function difficultyPreview(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>!['system','method','minutes','route','partTime'].includes(k)))
  throw Error('Discipline preview accepts the actual system, method, session length and route only');
 const {system,method,minutes,route='independent',partTime=false}=p;
 if(!KEYS[system])throw Error('Unknown discipline');
 const target=currentTarget(s,system);
 if(!target||!methodsFor(system,target).includes(method))
  throw Error('Requested method is not available for the actual discipline stage');
 if(!['established','independent'].includes(route)||typeof partTime!=='boolean')
  throw Error('Original practice route and part-time intent required');
 if(minutes!==undefined)C.int(minutes,'actual practice minutes',15,480);
 const independent=route==='independent';
 if(independent)independentSite(s,system,{shortSession:minutes!==undefined});
 else if(!permitted(s,system))throw Error('No established practice location');
 const recorded=s.table?.disciplineTraining?.[system],
  record=recorded||{target,methods:{},sessionMinutes:0};
 if(record.target!==target)throw Error('Training stage ledger mismatch');
 const dc=Difficulty.disciplinePractice(s,{system,method,record,
   baseDC:KEYS[system].tracks[target][1],independent,
   short:minutes!==undefined});
 return {owner:'discipline.practice',system,target,method,route,partTime,
   baseDC:dc.baseDC,computedDC:dc.dc,factors:dc.factors,
   actualMinutes:minutes===undefined?8640:minutes,
   estimatedStaminaCost:minutes===undefined?null:Math.ceil(minutes/120),
   witnessedScene:s.chatRuntime?.scene||null,
   noRollOccurred:true,noProgressGranted:true,
   note:'The original stage, anatomy, prerequisites, resources and earned practice still govern; a GM may cite actual scene context when resolving the future single original check'};
}
function practice(s,{system,method,partTime=false,source,route=source===undefined?'independent':'established',guidanceId,minutes,gmContext}={}){
 // Legacy callers still choose a sixday course by omitting minutes. A
 // deliberate 15–480-minute attempt is equally real: actual effort, fatigue,
 // proof and engine roll determine progress, not an imposed school calendar.
 const short=minutes!==undefined;
 if(short)C.int(minutes,'actual practice session minutes',15,480);
 const spec=KEYS[system];if(!spec)throw Error('Unknown discipline');
 const chosenTarget=currentTarget(s,system);
 if(!methodsFor(system,chosenTarget).includes(method))
  throw Error('Method does not belong to the current biological or spiritual stage');
 if(!['established','independent'].includes(route))throw Error('Choose an actual supported practice route');
 if(typeof partTime!=='boolean')throw Error('Part-time practice must be explicitly true or false');
 const self=route==='independent'?independentSite(s,system,{shortSession:short}):null;
 if(!self&&!permitted(s,system))throw Error('No established safe practice setting here');
 if(!self&&(typeof source!=='string'||source.trim().length<12))
  throw Error('Record a concrete training situation or instructor');
 if(self&&source!==undefined)
  throw Error('Independent training sources come from the actual local environment, not a caller-authored teacher or manual');
 const theory=witnessedTheory(s,system,guidanceId);
 const fatigue=short?Math.ceil(minutes/120):0;
 if(short&&(!Number.isInteger(s.player.stamina)||
    s.player.stamina<fatigue))
  throw Error('This real practice session requires available Stamina to sustain the effort');
 const candidate=s.mechanicsVersion===2&&['meridian','arcane','soul','body','rift'].includes(system);
 const Early=candidate?(system==='meridian'?require('./meridian-early-capability'):system==='arcane'?require('./arcane-early-capability'):system==='soul'?require('./soul-early-capability'):system==='body'?require('./body-early-capability'):require('./rift-early-capability')):null,
  Response=candidate?require('./capability-response'):null;
 if(candidate&&(!short||partTime||route!=='independent'||gmContext!==undefined&&gmContext.version!==2))
  throw Error('Candidate early '+system+' work currently supports full short independent sessions');
 if(candidate)Early.permanent(s);
 const spatialSnapshot=candidate&&system==='rift'?Early.environment(s):undefined;
 const record=state(s,system),target=currentTarget(s,system);
 const prep=candidate?Early.preparation(s,record,target):null;
 const response=candidate&&system==='meridian'?Response.profile(s,'fineGate'):null;
 if(record.target!==target)throw Error('Training target does not match current anatomy; finish or reconcile earlier stage');
 if(completed(s)<record.cooldownUntil)throw Error('Physical/spiritual recovery is not yet complete');
 // The old established sixday course retains its known tuition. A brief
 // practice visit or conversation is not automatically a purchased lesson
 // and cannot claim the course's preparatory advantage merely by naming it.
 const actorTraining=originalActorTrainingProfile(s,{system,target,method});
 const aptitude=actorTraining.potential;
 const [length,dc]=spec.tracks[target],
  fee=self||short?0:(partTime?1:2),
  difficulty=GM.adjust(s,Difficulty.disciplinePractice(s,{
   system,method,record,baseDC:dc,independent:!!self,short}),
   gmContext,{owner:'discipline.practice',min:5,max:35}),
  actualDC=difficulty.dc;
 if(s.player.coins<fee)throw Error('Cannot pay for the selected instruction and materials');
 const actualMinutes=short?minutes:6*1440;
 const learnedSource=self?independentSource(s,system,method,self.site):source;
 const startMinute=s.world.minutes;
 if(self){
  C.event(s,'world','The practitioner begins genuine independent '+system+' '+method+' work at '+self.name+'.',{
   origin:'verified-independent-discipline-practice',system,target,method,
   location:self.site,biome:self.biome,source:learnedSource,
   actualDC,difficulty,feeTalons:0,startMinute,timeDays:actualMinutes/1440,partTime
  });
  s.table||={};s.table.independentTraining||=[];
  s.table.independentTraining.push({
   system,target,method,location:self.site,startMinute,days:actualMinutes/1440,
   ...(short?{minutes:actualMinutes}:{}),
   source:learnedSource,eventIndex:s.log.length-1,
   eventHash:require('node:crypto').createHash('sha256')
    .update(JSON.stringify(s.log[s.log.length-1])).digest('hex')
  });
 }
 s.player.coins-=fee;
 if(short){
  s.player.stamina-=fatigue;
  if(s.table?.combatants?.player)
   s.table.combatants.player.stamina=s.player.stamina;
 }
 const check=C.check(s,{modifier:actorTraining.modifier-(candidate?aptitude.modifier:0)+(theory?.bonus||0),dc:actualDC,label:`${system} ${target} — ${method}`});
 // High aptitude improves useful progress after a genuine successful check.
 // Low aptitude makes the check harder but never forbids reaching the target.
 const capability=candidate?(system==='meridian'?Response.earlyMeridian(prep.next,length,check,response.score):Early.response(s,target,method,prep.next,check,prep.facets)):null;
 const earned=candidate?capability.correction/1000:(check.progress+(check.success?Math.max(0,aptitude.modifier):0))*(partTime?0.5:1);
 record.points=candidate?capability.next/1000:cap(record.points+earned,0,length);
 if(candidate)Early.recordPractice(record,{target,method,started:startMinute,minutes,staminaSpent:fatigue,check,response:capability,snapshot:spatialSnapshot,...(difficulty.gmContext?.version===2?{contextualDifficulty:{gmContext:difficulty.gmContext,originalDifficulty:difficulty.originalDifficulty,dc:actualDC}}:{})});
 if(short){
  record.sessions=(record.sessions||0)+1;
  record.sessionMinutes=(record.sessionMinutes||0)+minutes;
 }else record.weeks++;
 record.methods[method]=(record.methods[method]||0)+1;
 if(check.roll===20)s.player.insightPoints=(s.player.insightPoints||0)+1;
 let complication=null;
 if(check.degree==='severe failure'){
  const d=C.die(s),kind=d<=3?'strain injury':d<=5?'overtraining':d<=7?'resource shortage':d<=9?(self?'poor self-correction':'teacher interruption'):d<=13?'bad habit':d<=15?'discipline backlash':d<=17?'beast-related obligation':d<=19?'unexpected insight':'new opportunity';
  complication={roll:d,kind};record.complications.push({day:E.day(s),kind});
  if(d<=3||d===14||d===15){U.ensurePlayer(s);Combat.harm(s,Combat.get(s,'player'),2);U.sync(s,{source:'wounds'});}
  if(d<=5)record.cooldownUntil=completed(s)+6;
  if(d===18||d===19)s.player.insightPoints=(s.player.insightPoints||0)+1;
 }
 // Use the existing ordinary skill ledger once, from this exact resolved
 // candidate practice check. No aptitude bonus to PP, additional roll or
 // second currency. Failed attempts can teach without forming anatomy.
 const skillPractice=candidate?require('./earned-practice').award(s,{skill:spec.skill,check,risky:true}):null;
 if(short){E.advance(s,minutes);W.finalizeTime(s,startMinute);}
 else W.advance(s,6);
 U.sync(s,{source:'legacy'});
 C.event(s,'progress',`${system} practice: ${method}; ${earned} training points.`,{
  system,target,earned,complication,route,source:learnedSource,actualDC,difficulty,
  theoreticalGuidance:theory,potentialAptitude:aptitude,location:s.world.location,
  elapsedMinutes:actualMinutes,staminaSpent:fatigue,...(candidate?{capabilityResponse:capability,skillPractice}: {})
 });
 return {system,target,method,check,earned,progress:record.points,required:length,
  complication,difficulty,timeDays:actualMinutes/1440,elapsedMinutes:actualMinutes,
  staminaSpent:fatigue,feeTalons:fee,route,source:learnedSource,
  theoreticalGuidance:theory,potentialAptitude:aptitude,...(candidate?{capabilityResponse:capability,skillPractice}: {})};
}
function staminaGain(s,n){
 const c=s.table?.combatants?.player;if(!c)throw Error('Wound model required before changing body stamina');
 s.player.maxStamina+=n;s.player.stamina+=n;c.maxStamina+=n;c.stamina+=n;
}
function meridianQi(s){
 const m=s.player.meridian,phys=s.table?.powerPhysiology?.meridian;
 const grades=phys?.gateRecords||[],P=grades.filter(g=>g.quality==='Perfect').length,
  S=grades.filter(g=>g.quality==='Sound').length,F=grades.filter(g=>g.quality==='Flawed').length;
 const profile=s.mechanicsVersion===2&&m.stage===4?
  require('./meridian-sea-capability').profile(m.gates,s):
  Build.meridianProfile(m.stage,{meridians:12,gatesP:P,gatesS:S,gatesF:F,seaRings:m.dantianSea?.rings||0});
 m.stableQiLimit=profile.qi;m.flow=profile.flow;m.recoveryRate=profile.recovery;
 if(profile.qi>s.player.maxQi){const diff=profile.qi-s.player.maxQi;s.player.maxQi=profile.qi;if(s.mechanicsVersion!==2)s.player.qi+=diff;}
 return profile;
}
function breakthrough(s,{system,source,insightSpent=0,geometry=null,route=source===undefined?'independent':'established',guidanceId,hollowCrownWitnessIndex}={}){
 const spec=KEYS[system];if(!spec)throw Error('Unknown discipline');
 if(!['established','independent'].includes(route))throw Error('Choose an actual supported breakthrough approach');
 // This candidate rite is an actual three-hour interval, not a sixday
 // training absence. Preserve long-session partner care and v1 policy.
 const self=route==='independent'?independentSite(s,system,{shortSession:s.mechanicsVersion===2}):null;
 if(!self&&!permitted(s,system))throw Error('No established safe rite location');
 if(!self&&(typeof source!=='string'||source.trim().length<18))
  throw Error('A witnessed breakthrough rite and its setting are required');
 if(self&&source!==undefined)
  throw Error('Independent breakthrough preparation is based on the real site and anatomy, not caller-written evidence');
 const theory=witnessedTheory(s,system,guidanceId);
 const candidate=s.mechanicsVersion===2&&['meridian','arcane','soul','body','rift'].includes(system),
  Early=candidate?(system==='meridian'?require('./meridian-early-capability'):system==='arcane'?require('./arcane-early-capability'):system==='soul'?require('./soul-early-capability'):system==='body'?require('./body-early-capability'):require('./rift-early-capability')):null;
 if(candidate&&route!=='independent')throw Error('Candidate early rite currently supports independent work');
 if(candidate)Early.permanent(s);
 const spatialSnapshot=candidate&&system==='rift'?Early.environment(s):undefined;
 const record=state(s,system),target=currentTarget(s,system);
 if(hollowCrownWitnessIndex!==undefined&&!(candidate&&system==='arcane'))throw Error('Only original candidate Hollow-Crown formation accepts this witness');
 const hollowCrown=candidate&&system==='arcane'?require('./arcane-hollow-crown').formationWitness(s,target,hollowCrownWitnessIndex):null;
 if(record.target!==target)throw Error('Stage changed without reconciling the track');
 if(completed(s)<record.cooldownUntil)throw Error('Breakthrough is still on recovery cooldown');
 const prep=candidate?Early.preparation(s,record,target):null;
 if(candidate&&(!prep.ready||prep.methods.length<2))throw Error('Original '+(system==='meridian'?'Meridian':system==='arcane'?'Arcane':system==='soul'?'Soul':system==='body'?'Body':'Rift')+' preparation is incomplete');
 const [length,dc]=spec.tracks[target];if(record.points<length)throw Error(`Incomplete ${target} training track`);
 if(Object.keys(record.methods).filter(k=>record.methods[k]>0).length<2)throw Error('At least two distinct training methods are needed before this milestone');
 C.int(insightSpent,'Insight spent',0,2);
 if((s.player.insightPoints||0)<insightSpent)throw Error('Not enough earned Insight');
 if(system==='arcane'&&target==='circle1'&&(!geometry||typeof geometry!=='string'||geometry.trim().length<10))throw Error('First Circle requires an established structural geometry');
 if(system==='arcane'&&target==='core'&&s.player.arcane.circles!==0)throw Error('Mana Core condition inconsistent');
 if(candidate&&system==='soul'&&Build.soulProfile(1,{will:Math.floor((s.player.attributes.wis-10)/2)}).soulReserve<1)throw Error('Positive supported Soul capacity required');
 const fee=self?0:(system==='arcane'?5:3);
 if(s.player.coins<fee)throw Error('Selected rite preparations and safeguards not funded');
 const actorTraining=originalActorTrainingProfile(s,{system,target});
 const aptitude=actorTraining.potential;
 const actualDC=dc+2+(self?3:0);
 const riteSource=self?independentSource(s,system,target,self.site):source;
 if(self){
  C.event(s,'world','A self-directed '+system+' '+target+' breakthrough is attempted at '+self.name+' using the practised anatomy and accumulated training.',{
   origin:'verified-independent-breakthrough',system,target,
   source:riteSource,location:self.site,startMinute:s.world.minutes,
   feeTalons:0,actualDC,insightSpent,potentialAptitude:aptitude
  });
 }
 s.player.coins-=fee;s.player.insightPoints-=insightSpent;
 const riteStarted=s.world.minutes;
 const check=C.check(s,{modifier:actorTraining.modifier-(candidate?aptitude.modifier:0)+2*insightSpent+(theory?.bonus||0),dc:actualDC,
  label:`${system} ${target} breakthrough`});
 let outcome,change=null;
 if(check.success){
  if(system==='meridian'){
   if(target==='foundation'){
    const quality=check.degree==='exceptional'?'Perfect':check.degree==='strong'?'Firm':'Sound';
    s.player.meridian.stage=1;s.player.meridian.foundation=20;staminaGain(s,2);
    if(candidate){s.player.stamina-=2;s.table.combatants.player.stamina-=2;}
    (s.table.powerPhysiology ||= {}).meridian={foundationQuality:quality,primaryMapped:0,gateRecords:[],deviationHistory:[]};
    if(candidate)s.table.powerPhysiology.meridian.candidateRites=[Early.rite(s,record,{target,check,quality,started:riteStarted})];
    change='Stage I Foundation Tempering; '+quality+' structural foundation';
   }else{
    s.player.meridian.stage=2;s.player.meridian.awareness=12;
    s.table.powerPhysiology ||= {};s.table.powerPhysiology.meridian ||= {gateRecords:[],deviationHistory:[]};
    s.table.powerPhysiology.meridian.primaryMapped=12;meridianQi(s);
    if(candidate)s.table.powerPhysiology.meridian.candidateRites.push(Early.rite(s,record,{target,check,quality:check.degree,started:riteStarted}));
    change='Stage II Meridian Awakening; all 12 Primary Meridians consciously mapped';
   }
  }else if(system==='arcane'){
   if(target==='core'){s.player.arcane.coreIgnited=true;s.player.arcane.geometry='seeded core';s.player.arcane.structuredMana=Build.arcaneProfile(0).mana;change='Mana Core ignited, no Circle yet';}
   else{s.player.arcane.circles=1;s.player.arcane.geometry=geometry.trim().slice(0,100);const c=Build.arcaneProfile(1);s.player.arcane.structuredMana=c.mana;s.player.arcane.channels=c.channels;s.player.arcane.maxComplexity=c.maxComplexity;change='First Circle constructed; '+s.player.arcane.geometry;}
   if(candidate){
    const a=s.player.arcane;
    const phys=(s.table.powerPhysiology||={}).arcane||={};
    const receipt=hollowCrown?require('./arcane-hollow-crown').formationReceipt(s,target,hollowCrown,s.player.mana,s.player.maxMana):null;
    (phys.candidateRites||=[]).push(Early.rite(s,record,{target,check,started:riteStarted,geometry:a.geometry,hollowCrownFormation:receipt}));
    // Ordinary architecture preserves reserve; unsupported detached stock
    // disperses without credit to the environment.
    if(receipt){s.player.maxMana=receipt.maxAfter;s.player.mana=receipt.manaAfter;}
    else s.player.maxMana=Math.max(s.player.maxMana,a.structuredMana);
   }
  }else if(system==='soul'){
   const will=Math.floor((s.player.attributes.wis-10)/2),profile=Build.soulProfile(1,{will});
   const previousReserve=s.player.soul.reserve??0;
   const receipt=candidate?Early.rite(s,record,{target,check,started:riteStarted,will}):null;
   s.player.soul.phase=1;
   s.player.soul.reserve=candidate?Math.min(previousReserve,profile.soulReserve):profile.soulReserve;
   s.player.soul.maxReserve=profile.soulReserve;s.player.soul.perceptionRange=profile.perceptionRangeMetres;
   if(candidate)((s.table.powerPhysiology||={}).soul||={}).candidateRites=[receipt];
   change='Phase I Soul Perception; first stable perception';
  }
  else if(system==='body'){
    U.ensurePlayer(s);
    if(candidate){
     const receipt=Early.rite(s,record,{target,check,started:riteStarted});
     const phys=(s.table.powerPhysiology||={}).body||={};
     s.player.body.cycles.push(Early.SPEC[target].name);
     (phys.candidateRites||=[]).push(receipt);
     if(target==='cycle1'){
      staminaGain(s,2);
      s.player.stamina-=2;s.table.combatants.player.stamina-=2;
     }
     // Candidate physiology is the relative source for future combat
     // projection. Do not apply old abstract force/Toughness/box bonuses
     // on top of it. Preserve existing actual wounds and reserve.
     change=Early.SPEC[target].change;
    }else if(target==='cycle1'){
     s.player.body.cycles.push('Muscle-Tendon Cycle');staminaGain(s,2);
     s.table.combatants.player.offM=Math.max(s.table.combatants.player.offM,1);
     s.player.attributes.str+=1;
     if(s.player.capabilityProfile)s.player.capabilityProfile.domains.physical.strength.current=Math.min(20,s.player.capabilityProfile.domains.physical.strength.current+1);
     change='Completed Cycle I Muscle-Tendon refinement; +2 stamina, Might +1, M1 natural force';
    }else if(target==='cycle2'){
     if(s.player.body.cycles.length!==1||s.player.body.cycles[0]!=='Muscle-Tendon Cycle')
      throw Error('Bone-Marrow refining requires an authentically completed Muscle-Tendon Cycle');
     s.player.body.cycles.push('Bone-Marrow Cycle');
     const c=s.table.combatants.player;
     const cycleTwoLaw=require('./body-shared-original-cycle-two');
     c.toughness+=cycleTwoLaw.toughGain;
     c.boxes[1]+=cycleTwoLaw.seriousBoxGain;
     change='Completed Cycle II Bone-Marrow refinement; +1 Toughness, +1 Serious wound box';
    }
   }
  else if(system==='rift'){
   const receipt=candidate?Early.rite(s,record,{target,check,started:riteStarted,snapshot:spatialSnapshot}):null;
   s.player.rift.step=1;s.player.rift.sense={scope:'boundary weakness and spatial pressure only',requires:'Nearby anomaly or measured weak boundary',notTeleportation:true};
   if(candidate)((s.table.powerPhysiology||={}).rift||={}).candidateRites=[receipt];
   change='Step I Rift Sense; bounded sensitivity to anomalies';
  }
  record.history.push({day:E.day(s),target,quality:check.degree,change});record.points=0;record.methods={};record.target=currentTarget(s,system);
  if(candidate)delete record.candidateSessions;
  outcome='breakthrough';
 }else{
  if(check.degree==='setback'){record.cooldownUntil=completed(s)+12;outcome='stalled; two sixdays of recovery';}
  else if(check.degree==='failure'){record.cooldownUntil=completed(s)+24;outcome='stalled; four sixdays of recovery';}
  else{
   record.cooldownUntil=completed(s)+30;if(candidate)require('./cultivation-methods').retainDiscarded(s,system,record);record.points=candidate?0:Math.floor(record.points*0.75);if(candidate){record.candidateSessions=[];record.methods={};}outcome='backlash; specialised medical review and a further rite required';
   U.ensurePlayer(s);Combat.harm(s,Combat.get(s,'player'),2);U.sync(s,{source:'wounds'});
   record.complications.push({day:E.day(s),kind:'breakthrough backlash',system,target});
  }
 }
 E.advance(s,180);W.finalizeTime(s,s.world.minutes-180);U.sync(s,{source:'legacy'});
 C.event(s,'progress',`${system} ${target}: ${outcome}${change?'; '+change:''}.`,{
  system,target,outcome,change,route,source:riteSource,actualDC,
  theoreticalGuidance:theory
 });
 return {system,target,outcome,change,check,route,source:riteSource,
  feeTalons:fee,minutes:180,retryAfterDay:record.cooldownUntil||null,
  theoreticalGuidance:theory};
}
// The 108-Gate path remains the same anatomy at every site. A character
// may work alone with their own real meridians; a teacher or tuition is not
// a general prerequisite. Distinct regional materials and actual injuries
// can matter without making an academy the sole progression route.
function gatePractice(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
   Object.keys(params).some(k=>!['force','source','route','metMilestone','minutes','guidanceId'].includes(k))||
   (params.metMilestone!==undefined&&params.metMilestone!==false))
  throw Error('Gate milestones come from verified prior anatomy and engine checks, never a caller-supplied transition rite or result');
 const {force=false,source,route=source===undefined?'independent':'established',minutes=180,guidanceId}=params;
 // This is real, freely chosen work duration, not an unlock clock. A gifted
 // practitioner can make an exceptional advance in one genuine session.
 C.int(minutes,'actual Gate practice minutes',15,480);
 if(typeof force!=='boolean')throw Error('Forced current must be a genuine declared choice');
 if(!['independent','established'].includes(route))
  throw Error('Choose a genuine independent or established practice route');
 const self=route==='independent'?independentSite(s,'meridian',{shortSession:true}):null;
 if(!self&&!permitted(s,'meridian'))throw Error('No established safe meridian practice setting');
 if(!self&&(typeof source!=='string'||source.trim().length<16))
  throw Error('A concrete existing assisted Gate-practice setting is required');
 if(self&&source!==undefined)
  throw Error('Independent Gate work uses real established anatomy and location, not a caller-authored teacher or manual');
 if(!self&&(s.battle||s.encounter||
   (s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok')))
  throw Error('Immediate danger or incapacity prevents sixday Meridian practice');
 const p=s.player.meridian;
 if(p.stage<2)throw Error('Must awaken all Primary Meridians before touching the 108 Gates');
 if(p.stage>3)throw Error('Stage IV+ Gate work requires the dedicated advanced Meridian procedure');
 const phys=s.table?.powerPhysiology?.meridian;
 if(!phys||phys.primaryMapped!==12||
    !['Perfect','Firm','Sound','Thin','Cracked'].includes(phys.foundationQuality)||
    !Array.isArray(phys.gateRecords))
  throw Error('Twelve authenticated Primary Meridian routes and a real Foundation record are needed');
 const gates=p.gates||[];
 if(!Array.isArray(gates)||gates.length!==phys.gateRecords.length||
   gates.some((g,i)=>{
    const r=phys.gateRecords[i],band=i<36?'Lower':i<72?'Middle':'High';
    return !r||g.number!==i+1||r.number!==i+1||
     g.band!==band||r.band!==band||
     !['Perfect','Sound','Flawed'].includes(g.quality)||
     r.quality!==g.quality||!Number.isInteger(r.day)||
     r.day<0||r.day>E.day(s);
   }))
  throw Error('A verified sequence of prior Gate openings is required before a transition rite; no claimed Gate count can replace individual evidence');
 const next=gates.length+1;
 if(next>108)throw Error('All 108 Gates are already open');
 const originalLaw=require('./meridian-shared-original-gates'),
  {transition,band,points:pts,baseDC:dc,actualDC}=originalLaw.gateSpec(next),
  gradeBonus=originalLaw.foundationBonus(phys.foundationQuality);
 const theory=witnessedTheory(s,'meridian',guidanceId);
 const candidate=s.mechanicsVersion===2;
 // Original Gate 1–108 keeps its specific band length, genuine pressure,
 // transition difficulty, established or independent source, and one
 // historical d20. Candidate work provides an individually replayable
 // correction without a universal calendar lock. Forced circulation is
 // still gated in v2 pending full forced deviation physiology.
 if(candidate&&force)
  throw Error('Candidate forced-pressure opening needs distinct originally observed injury and failure support');
 const Response=candidate?require('./capability-response'):null,
  Early=candidate?require('./meridian-early-capability'):null,
  response=candidate?Response.profile(s,'fineGate'):null;
 // The complete earned sequence uses the actual prior rites. Older
 // controlled prerequisite fixtures still exercise the opening owner but
 // cannot project permanent anatomy without the earned rite evidence.
 if(candidate&&phys.candidateRites)Early.permanent(s);
 const gateEvidence=candidate?Early.gateEvidence(s,
  next===1?phys.candidateFirstGate||[]:
   next<=36?phys.candidateLowerGates?.[next]||[]:
    phys.candidateBandGates?.[next]||[],phys.foundationQuality,next):null;
 const stage=s.table.meridianGateTraining||{gate:next,progress:0,forced:false};
 if(stage.gate!==next||!Number.isInteger(stage.progress)||stage.progress<0||
   typeof stage.forced!=='boolean')
  throw Error('Unreconciled current Gate training');
 const actualSource=self?independentSource(s,'meridian','gate-'+next,self.site):source;
 // The structural boundary is real: its check is harder, but does NOT
 // require a pre-selected true flag, universal price or specific teacher.
 const previous=candidate?(stage.candidatePreparation??0):0;
 const preparationCeiling=pts===3?2700:Math.floor(pts*900);
 if(candidate&&(!Number.isInteger(previous)||previous<0||
  previous>preparationCeiling||
  stage.progress!==Math.floor(previous/1000)||
  stage.forced||gateEvidence.opened||gateEvidence.next!==previous))
  throw Error('Candidate Gate preparation record conflicts with original owner');
 s.table.meridianGateTraining=stage;
 const aptitude=Potential.read(s,'gateStability');
 const roll=C.check(s,{modifier:modifier(s,'meridian')+gradeBonus+(candidate?0:aptitude.modifier)+(theory?.bonus||0),
  dc:actualDC,label:'Gate '+next+' ('+band+(transition?', structural transition':'')+')'});
 const capability=candidate?(pts===3?
  Response.firstGate(previous,roll,response.score):
  Response.bandGate(previous,roll,response.score,pts)):null;
 let gain=candidate?Math.floor(capability.next/1000)-stage.progress:
  roll.progress+(roll.success?Math.max(0,aptitude.modifier):0),severe=roll.degree==='severe failure'||(force&&roll.margin<=-5);
 if(force){gain+=roll.success?2:1;stage.forced=true;}
 stage.progress+=gain;
 if(candidate)stage.candidatePreparation=capability.next;
 let deviation=null,mitigation=null,conAtTime=null;
 if(severe){
  const base=band==='Lower'?0:band==='Middle'?1:2;
  if(candidate&&next>36)conAtTime=s.player.attributes.con;
  mitigation=C.check(s,{modifier:Math.floor((s.player.attributes.con-10)/2),
   dc:15,label:'Resist Qi deviation, Gate '+next});
  const severity=cap(base+(force&&band==='High'?1:0)-
   (mitigation.success?1:0),0,4);
  deviation=['Mild','Moderate','Severe','Critical','Catastrophic'][severity];
  phys.deviationHistory||=[];
  phys.deviationHistory.push({gate:next,day:E.day(s),severity:deviation});
  if(severity>=2){
   U.ensurePlayer(s);Combat.harm(s,Combat.get(s,'player'),severity>=3?3:2);
   U.sync(s,{source:'wounds'});
   if(candidate){
    stage.candidatePreparation=Math.floor(stage.candidatePreparation*.75);
    stage.progress=Math.floor(stage.candidatePreparation/1000);
   }else stage.progress=Math.floor(stage.progress*.75);
  }
 }
 let opened=null;
 if(stage.progress>=pts){
  const quality=originalLaw.gateQuality(roll.degree,phys.foundationQuality,stage.forced);
  opened={number:next,band,quality};
  p.gates ||= [];p.gates.push(opened);
  phys.gateRecords.push({...opened,day:E.day(s)});
  if(transition){
   phys.transitions||=[];
   phys.transitions.push({gate:next,day:E.day(s),quality,
    route,source:actualSource});
  }
  p.stage=3;meridianQi(s);
  stage.gate=next+1;stage.progress=0;stage.forced=false;
  if(candidate)delete stage.candidatePreparation;
 }
 const startMinute=s.world.minutes;
 if(candidate){
  const receipt=Early.gateReceipt({
   gate:next,started:startMinute,minutes,check:roll,response:capability,opened,
   ...(next>36?{pressure:{
    severity:deviation,mitigation:mitigation?structuredClone(mitigation):null,
    conAtTime,postPreparation:stage.gate===next?
     stage.candidatePreparation:capability.next}}:{})});
  if(next===1)(phys.candidateFirstGate||=[]).push(receipt);
  else if(next<=36)((phys.candidateLowerGates||={})[next]||=[]).push(receipt);
  else ((phys.candidateBandGates||={})[next]||=[]).push(receipt);
 }
 E.advance(s,minutes);W.finalizeTime(s,startMinute);
 U.sync(s,{source:'legacy'});
 C.event(s,'progress',opened?
   'Opened Meridian Gate '+next+' ('+opened.quality+')':
   'Prepared Gate '+next+' ('+stage.progress+'/'+pts+')',{
    gate:next,band,roll:roll.roll,opened,deviation,transition,
    route,source:actualSource,site:s.world.location,actualDC,
    compulsoryTeacher:false,tuitionTalons:0,
    theoreticalGuidance:theory,potentialAptitude:aptitude,practiceMinutes:minutes,
    ...(candidate?{capabilityResponse:{...capability,score:response.score,unit:'milli-preparation-point',legacyAptitudeBonusApplied:false}}:{})
   });
 return {gate:next,band,points:gain,required:pts,
  progress:opened?pts:stage.progress,opened,deviation,check:roll,
  route,source:actualSource,transition,actualDC,
  minutes,actualElapsedDays:minutes/1440,
  tuitionTalons:0,theoreticalGuidance:theory,potentialAptitude:aptitude,
  ...(candidate?{capabilityResponse:{...capability,score:response.score,unit:'milli-preparation-point',legacyAptitudeBonusApplied:false}}:{})};
}

// Stage IV begins after the actual 108-Gate anatomy, not after a claimed
// count, player-written teacher statement, chosen DC or generic power rank.
// Existing Stage III sources retain their original history; no migration
// guesses old completed gates or awards a higher stage from stored Qi.
function seaPrerequisites(s){
 const p=s.player?.meridian,phys=s.table?.powerPhysiology?.meridian;
 if(!p||p.stage!==3)throw Error('Dantian Sea formation requires genuine Stage III completion');
 if(!phys||phys.primaryMapped!==12||
    !['Perfect','Firm','Sound','Thin','Cracked'].includes(phys.foundationQuality)||
    !Array.isArray(phys.gateRecords)||!Array.isArray(p.gates)||
    phys.gateRecords.length!==108||p.gates.length!==108)
  throw Error('All 108 individually recorded, anatomically consistent Meridian Gates are required');
 const history=s.table?.disciplineTraining?.meridian?.history||[];
 // Candidate Stage-IV entry must not trust an imported 108-number
 // array alone. Verify every original candidate independently signed
 // Foundation/Awakening/Gate 1–108 practice check and pressure outcome.
 // The legacy v1 Sea prerequisite/path stays byte-for-byte equivalent.
 if(s.mechanicsVersion===2){
  const actual=require('./meridian-early-capability').permanent(s);
  if(actual.earnedGates.length!==108||
   JSON.stringify(actual.earnedGates)!==JSON.stringify(p.gates))
   throw Error('Dantian Sea needs all 108 genuinely earned and source-replayed individual Meridian Gates');
 }
 if(!history.some(h=>h.target==='foundation'&&
      typeof h.change==='string'&&h.change.startsWith('Stage I Foundation Tempering; ')&&
      Number.isInteger(h.day)&&h.day>=1&&h.day<=E.day(s))||
    !history.some(h=>h.target==='awakening'&&
      typeof h.change==='string'&&h.change.startsWith('Stage II Meridian Awakening; ')&&
      Number.isInteger(h.day)&&h.day>=1&&h.day<=E.day(s)))
   throw Error('The original earned Foundation and Primary Awakening records must exist');
 let perfect=0,flawed=0,lastDay=0;
 for(let i=0;i<108;i++){
  const a=p.gates[i],b=phys.gateRecords[i],
    band=i<36?'Lower':i<72?'Middle':'High';
  if(!a||!b||a.number!==i+1||b.number!==i+1||
     a.band!==band||b.band!==band||
     !['Perfect','Sound','Flawed'].includes(a.quality)||
     b.quality!==a.quality||
     !Number.isInteger(b.day)||b.day<1||
     b.day<lastDay||b.day>E.day(s))
   throw Error('Meridian Gate provenance is missing, unordered or incompatible with the current anatomy');
  lastDay=b.day;
  if(a.quality==='Perfect')perfect++;
  if(a.quality==='Flawed')flawed++;
 }
 for(const gate of [36,72,108]){
  const receipt=phys.transitions?.find(t=>t.gate===gate);
  const actual=phys.gateRecords[gate-1];
  if(!receipt||receipt.day!==actual.day||
     receipt.quality!==actual.quality||
     !['independent','established'].includes(receipt.route)||
     typeof receipt.source!=='string'||receipt.source.length<16)
   throw Error('The Lower, Middle and High Gate transitions require their original saved source receipts');
 }
 if(!Number.isInteger(p.stability)||p.stability<1||p.stability>100)
  throw Error('Dantian Sea work requires a recorded, viable circulation stability');
 if(s.battle||s.encounter||s.table?.combatants?.player?.status&&
    s.table.combatants.player.status!=='ok')
  throw Error('No high-pressure Dantian formation during combat, immediate danger or incapacity');
 return {perfect,flawed,foundationQuality:phys.foundationQuality};
}
const SEA_METHODS=require('./meridian-shared-original-sea').METHODS;
function seaStatus(s){
 const m=s.player.meridian,sea=m.dantianSea;
 if(m.stage>=4){
  if(s.mechanicsVersion===2)require('./meridian-early-capability').permanent(s);
  return {stage:m.stage,formed:!!sea,
  sea:sea?{rings:sea.rings,density:sea.density,purity:sea.purity,
    stability:sea.stability,source:sea.source}:null,
  note:'Structural Dantian capacity is not a free learned technique, human evolution or another discipline'};}
 let readiness=false,reason=null,quality=null;
 try{quality=seaPrerequisites(s);readiness=true;}catch(e){reason=e.message;}
 const work=s.table?.meridianSeaFormation;
 return {stage:m.stage,formed:false,ready:readiness,
  ...(reason?{reason}:{}),progress:work?.points||0,required:5,
  availableMethods:[...SEA_METHODS],
  noCompulsoryTeacher:true,noMinimumCalendarDays:true,
  earned108Gates:readiness?108:m.gates?.length||0,
  ...(readiness?{foundationQuality:quality.foundationQuality}:{}),
  note:'One attempted Stage IV formation is earned through a genuine independent check, with paid Qi/Stamina/time and setbacks. No free technique'};
}
function seaWork(s,params={}){
 if(s.mechanicsVersion===2)return C.atomic(s,t=>seaWorkOriginal(t,params));
 return seaWorkOriginal(s,params);
}
function seaWorkOriginal(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!['method','minutes','guidanceId','approach'].includes(k)))
  throw Error('Dantian formation accepts only an actual method, duration, optional witnessed theory and descriptive approach; no chosen stage, dice, bonus or result');
 const {method,minutes=120,guidanceId,approach}=params;
 if(!SEA_METHODS.includes(method))throw Error('Choose a physically credible Dantian compression, circulation, stabilisation or integrated method');
 C.int(minutes,'actual Dantian formation minutes',15,480);
 if(approach!==undefined&&
    (typeof approach!=='string'||approach.trim().length<8||approach.length>240))
  throw Error('An optional Dantian approach must describe an actual attempt, not a claimed result');
 const quality=seaPrerequisites(s);
 const self=independentSite(s,'meridian',{shortSession:true});
 if(s.mechanicsVersion===2){const c=s.table?.combatants?.player;
  if(!c||c.status!=='ok'||c.ward||c.stamina!==s.player.stamina)
   throw Error('Actual original unwarded Dantian circulation body required');}
 const theory=witnessedTheory(s,'meridian',guidanceId);
 const seaLaw=require('./meridian-shared-original-sea'),
  plan=seaLaw.working({perfect:quality.perfect,flawed:quality.flawed,
   foundationQuality:quality.foundationQuality,
   stability:s.player.meridian.stability,minutes},s,'player'),
  energySpent=plan.qiSpent,staminaSpent=plan.staminaSpent;
 if(s.player.qi<energySpent||s.player.stamina<staminaSpent)
  throw Error('Dantian Sea formation requires '+energySpent+' available Qi and real Stamina');
 const record=s.table.meridianSeaFormation ||= {
  points:0,attempts:[],formedAtMinute:null
 };
 if(record.formedAtMinute!==null||s.player.meridian.dantianSea)
  throw Error('Dantian Sea already exists; the same formation cannot be awarded twice');
 if(!(s.mechanicsVersion===2?Number.isSafeInteger(Math.round(record.points*1000))&&Number.isFinite(record.points):Number.isInteger(record.points))||record.points<0||record.points>5||
    !Array.isArray(record.attempts)||record.attempts.length>500)
  throw Error('Invalid Stage IV work ledger; no roll may be made');
 const candidate=s.mechanicsVersion===2,Sea=candidate?require('./meridian-sea-capability'):null,
  now=s.world.minutes,oldCurrentQi=s.player.qi,
  proof=candidate?{origin:Sea.ORIGIN,gateRoot:Sea.root(s),actorId:s.player.capabilityProfile.grouped.source.actorId,
   method,started:now,finished:now+minutes,minutes,location:s.world.location,
   wis:s.player.attributes.wis,rank:s.player.skills.cultivation.rank,
   score:require('./capability-response').profile(s,'fineGate').score,
   stabilityBefore:s.player.meridian.stability,rngBefore:s.rngState,
   qiBefore:s.player.qi,staminaBefore:s.player.stamina,theory:theory||null,plan}:null,
  baseMod=modifier(s,'meridian'),
  foundationBonus=plan.foundationBonus,
  gateBonus=plan.gateBonus,dc=plan.actualDC;
 // The user's wording names how they attempt the work but cannot set DC,
 // talent, output, difficulty, quality or another character's permission.
 s.player.qi-=energySpent;
 s.player.stamina-=staminaSpent;
 if(s.table?.combatants?.player)
  s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:baseMod+foundationBonus+gateBonus+
   (theory?.bonus||0),dc,label:'Stage IV Dantian Sea '+method});
 const candidateResponse=candidate?Sea.response(Math.round(record.points*1000),check,proof.score):null,
  earned=candidate?candidateResponse.correction/1000:seaLaw.progress(check.degree,check.progress);
 if(candidate){Object.assign(proof,{check:structuredClone(check),response:candidateResponse,
  rngAfterCheck:s.rngState,qiAfter:s.player.qi,staminaAfter:s.player.stamina});
  require('./earned-practice').award(s,{skill:'cultivation',check,risky:true});}
 record.points=candidate?candidateResponse.next/1000:Math.min(5,record.points+earned);
 let backlash=null,pressure=null;
 if(check.degree==='severe failure'){
  backlash='Qi pressure injury';
  s.player.meridian.stability=Math.max(1,s.player.meridian.stability-4);
  U.ensurePlayer(s);
  const body=Combat.get(s,'player'),before=candidate?structuredClone(body):null,
   rngBefore=s.rngState,harm=Combat.harm(s,body,2);
  if(candidate)pressure={bodyBefore:before,bodyAfter:structuredClone(body),
   rngBefore,rngAfter:s.rngState,harm:structuredClone(harm)};
  U.sync(s,{source:'wounds'});
 }
 let formed=false,profile=null;
 if(record.points>=5){
  const {purity,density}=seaLaw.formation({perfect:quality.perfect,
   flawed:quality.flawed,stability:s.player.meridian.stability});
  s.player.meridian.stage=4;
  s.player.meridian.dantianSea={
   rings:1,density,purity,stability:s.player.meridian.stability,
   source:'Self-directed formation from 108 saved Gates, three witnessed transitions and an original Dantian check',
   formedAtMinute:now
  };
  s.player.meridian.dantianDensity=density;
  const spentCurrent=s.player.qi;
  profile=meridianQi(s);
  // Newly earned storage capacity must not conjure an instantly full sea.
  s.player.qi=spentCurrent;
  record.formedAtMinute=now;
  formed=true;
 }
 const result={minute:now,method,source:independentSource(s,'meridian','dantian-sea',self.site),
  roll:check.roll,degree:check.degree,earned,
  ...(approach?{approach:approach.trim().slice(0,240)}:{}),
  progress:record.points,formed};
 record.attempts.push(result);
 if(candidate){Object.assign(proof,{stabilityAfter:s.player.meridian.stability,
  pressureInjurySteps:backlash?2:0,pressure,result:structuredClone(result),
  formedSea:formed?structuredClone(s.player.meridian.dantianSea):null,
  formedProfile:formed?structuredClone(profile):null});
  (record.candidateAttempts||=[]).push(Sea.seal(proof));}
 E.advance(s,minutes);W.finalizeTime(s,now);
 if(candidate)require('./meridian-early-capability').permanent(s);
 U.sync(s,{source:'legacy'});
 C.event(s,'progress',formed?
  'Stage IV Dantian Sea formed; a single structural sea ring now exists.':
  'Stage IV Dantian Sea work '+record.points+'/5',{
   origin:'stage-iv-earned-dantian-sea-v1',
   method,originalCheck:check,record:result,formed,
   qiSpent:oldCurrentQi-s.player.qi,staminaSpent,
   ...(formed?{sea:s.player.meridian.dantianSea,
    capacity:s.player.maxQi,
    learnedTechnique:false,humanEvolutionAwarded:false}:{}),
   backlash
  });
 return {system:'meridian',stage:s.player.meridian.stage,
  target:'Dantian Sea Formation',method,check,earned,
  progress:record.points,required:5,formed,
  qiSpent:energySpent,staminaSpent,minutes,
  route:'independent',feeTalons:0,backlash,
  ...(candidate?{candidateResponse}:{}),
  ...(profile?{profile:{qiCapacity:s.player.maxQi,flow:profile.flow,
    recovery:profile.recovery,seaRings:1,learnedTechnique:false}}:{})
 };
}


// Third Arcane Circle: a true three-Circle resonant matrix is a redesign of
// two earned channels, NOT a renamed Meridian Gate, a purchased school rank,
// or automatic access to compound spells. Preserve the original Core, first
// geometry and all earlier known formulae.
const MATRIX_SOURCE='earned-third-circle-matrix-formation-v1';
const MATRIX_FOCI=Object.freeze([
 'resonance','cross-coupling','formula-feedback','integrated'
]);
const matrixHash=x=>Crypto.createHash('sha256')
 .update(JSON.stringify(x)).digest('hex');
function secondCircleEvidence(s){
 const a=s.player?.arcane,profile=Build.arcaneProfile(2);
 const history=s.table?.disciplineTraining?.arcane?.history||[];
 const core=history.find(h=>h.target==='core'&&
  h.change==='Mana Core ignited, no Circle yet');
 const first=history.find(h=>h.target==='circle1'&&
  typeof h.change==='string'&&h.change.startsWith('First Circle constructed; '));
 const second=history.find(h=>h.target==='circle2'&&
  h.change==='Second Circle constructed; dual channels integrated from the original First Circle');
 const work=s.table?.arcaneCircleRevision,proof=s.table?.arcaneArchitecture?.circle2;
 const attempts=work?.attempts;
 const last=Array.isArray(attempts)?attempts.at(-1):null;
 if(!a||a.coreIgnited!==true||
    typeof a.geometry!=='string'||a.geometry.trim().length<10||
    !Number.isInteger(a.coreStability)||a.coreStability<0||a.coreStability>100||
    !core||!first||!second||
    ![core,first,second].every(h=>Number.isInteger(h.day)&&h.day>=1&&h.day<=E.day(s))||
    !(core.day<=first.day&&first.day<=second.day)||
    first.change!=='First Circle constructed; '+a.geometry||
    second.witnessSource!=='first-circle-architecture-revision-v1'||
    work?.target!==2||work.originalGeometry!==a.geometry||
    work.progress!==4||work.completed!==true||
    !Array.isArray(attempts)||attempts.length<1||
    proof?.stage!=='Second Circle — Dual Channeling'||proof.number!==2||
    proof.priorGeometry!==a.geometry||
    proof.integratedDesign!==last?.design||
    proof.developedFromFirstCircleDay!==first.day||
    proof.originalSource!=='first-circle-architecture-revision-v1'||
    proof.noNewSpellGranted!==true||proof.channelCount!==2||
    proof.structuredMana!==profile.mana||
    proof.attemptCount!==attempts.length||
    !Number.isInteger(proof.completedMinute)||
    proof.completedMinute>s.world.minutes||
    proof.completedMinute-last.startedMinute<15||
    proof.completedMinute-last.startedMinute>480||
    second.quality!==last.result||
    attempts.some(x=>!Number.isInteger(x.startedMinute)||
      x.startedMinute<0||x.startedMinute>s.world.minutes||
      x.manaSpent!==2||x.sourceDay!==first.day||
      x.firstGeometry!==a.geometry||
      !['success','strong','exceptional','setback','failure','severe failure'].includes(x.result)||
      x.earnedIntegrity!==(x.result==='exceptional'?4:
       x.result==='strong'?3:x.result==='success'?2:0))||
    attempts.reduce((n,x)=>n+x.earnedIntegrity,0)<4)
  throw Error('The Third Circle needs the genuinely earned First/Second Circle source chain and original dual-channel design');
 return {a,profile,first,second,work,proof};
}
function thirdPrerequisites(s){
 const chain=secondCircleEvidence(s),a=chain.a,p=chain.profile;
 if(a.circles!==2||a.channels!==p.channels||
    a.structuredMana!==p.mana||
    a.maxComplexity!==p.maxComplexity||
    a.intake!==p.intake||
    a.loadTolerance!==p.loadTolerance||
    a.preparedCapacity!==p.prepared)
  throw Error('Matrix work needs a currently intact Second Circle, not a claimed higher Circle or legacy Mana reserve');
 if(a.coreStability<45)
  throw Error('The existing Mana Core is too unstable for a three-Circle matrix');
 if(s.table?.arcaneArchitecture?.circle3||a.matrixGeometry)
  throw Error('An existing Third Circle cannot be duplicated');
 return chain;
}
function verifyThirdCircle(s){
 const chain=secondCircleEvidence(s),a=chain.a;
 const p=Build.arcaneProfile(3);
 const work=s.table?.arcaneMatrixRevision,proof=s.table?.arcaneArchitecture?.circle3;
 const attempts=work?.attempts,last=Array.isArray(attempts)?attempts.at(-1):null;
 if(a.circles!==3||a.channels!==p.channels||a.structuredMana!==p.mana||
    a.maxComplexity!==p.maxComplexity||a.intake!==p.intake||
    a.loadTolerance!==p.loadTolerance||a.preparedCapacity!==p.prepared||
    !Number.isInteger(a.matrixIntegrity)||a.matrixIntegrity<40||
    a.matrixIntegrity>100||
    work?.target!==3||work.progress!==6||work.completed!==true||
    work.secondCircleHash!==matrixHash(chain.proof)||
    !Array.isArray(attempts)||attempts.length===0||
    attempts.some(x=>!Number.isInteger(x.startedMinute)||
      x.startedMinute<0||x.startedMinute>s.world.minutes||
      x.manaSpent!==4||x.staminaSpent<1||
      !MATRIX_FOCI.includes(x.focus)||
      !['success','strong','exceptional','setback','failure','severe failure'].includes(x.degree)||
      x.earned!==(x.degree==='exceptional'?6:
       x.degree==='strong'?3:x.degree==='success'?2:0))||
    attempts.reduce((n,x)=>n+x.earned,0)<6||
    proof?.stage!=='Third Circle — Matrix Formation'||
    proof.number!==3||proof.source!==MATRIX_SOURCE||
    proof.secondCircleHash!==work.secondCircleHash||
    proof.matrixGeometry!==a.matrixGeometry||
    proof.matrixGeometry!==last?.design||
    proof.integrity!==a.matrixIntegrity||
    proof.channels!==p.channels||proof.structuredMana!==p.mana||
    proof.noAutomaticSpells!==true||proof.earnedFromSecondCircleDay!==chain.second.day||
    !Number.isInteger(proof.completedMinute)||
    proof.completedMinute>s.world.minutes||
    proof.completedMinute-last.startedMinute<15||
    proof.completedMinute-last.startedMinute>480)
  throw Error('Third Circle Matrix Formation lacks consistent original earned structural evidence');
 return {stage:proof.stage,number:3,channels:p.channels,integrity:a.matrixIntegrity,
  first:chain.first,second:chain.second,proof};
}
function matrixStatus(s){
 const a=s.player?.arcane||{},work=s.table?.arcaneMatrixRevision;
 if(a.circles>=3){
  try{const verified=verifyThirdCircle(s);return {
   formed:true,verified:true,stage:verified.stage,
   integrity:verified.integrity,channels:verified.channels,
   noAutomaticSpells:true};}
  catch(e){return {formed:false,verified:false,reason:e.message,
   noAutomaticSpells:true};}
 }
 let available=true,reason=null;
 try{thirdPrerequisites(s);}catch(e){available=false;reason=e.message;}
 return {formed:false,ready:available,progress:work?.progress||0,required:6,
  focusMethods:[...MATRIX_FOCI],noMandatoryTeacher:true,noAutomaticSpells:true,
  ...(reason?{reason}:{}),
  note:'Earn a stable third resonance layer; no compound spell or formula is granted by rank alone'};
}
function matrixWork(s,params={}){return s.mechanicsVersion===2?C.atomic(s,t=>matrixWorkOriginal(t,params)):matrixWorkOriginal(s,params);}
function matrixWorkOriginal(s,params={}){
 const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
 const matrixLaw=require('./arcane-shared-original-matrix');
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!['design','focus','minutes','guidanceId','route'].includes(k)))
  throw Error('Matrix work accepts only genuine geometry design, focus, duration, optional witnessed theory and route; not chosen checks, ranks or spells');
 const {design,focus='integrated',minutes=180,route='independent',guidanceId}=params;
 if(route!=='independent')
  throw Error('The Third Circle currently has only a verified self-directed architecture route; no invented compulsory academy');
 if(!MATRIX_FOCI.includes(focus))
  throw Error('The Circle matrix needs real resonance, cross-coupling, formula feedback or integrated work');
 if(typeof design!=='string'||design.trim().length<30||design.length>500)
  throw Error('Describe the three interacting Circle geometries and feedback, not a rank declaration');
 C.int(minutes,'actual matrix construction minutes',15,480);
 const self=independentSite(s,'arcane',{shortSession:true});
 const chain=thirdPrerequisites(s);
 const theory=witnessedTheory(s,'arcane',guidanceId);
 const a=chain.a,manaSpent=matrixLaw.MANA_COST,staminaSpent=matrixLaw.staminaCost(minutes);
 if(!Number.isInteger(s.player.mana)||s.player.mana<manaSpent||
    !Number.isInteger(s.player.stamina)||s.player.stamina<staminaSpent)
  throw Error('Matrix work requires four real Mana and physical Stamina');
 const previous=s.table?.arcaneMatrixRevision;
 const secondCircleHash=matrixHash(chain.proof);
 if(previous&&(previous.target!==3||previous.secondCircleHash!==secondCircleHash||
    !Number.isInteger(previous.progress)||previous.progress<0||
    previous.progress>6||previous.completed===true||
    !Array.isArray(previous.attempts)||previous.attempts.length>500))
  throw Error('Third Circle work must extend the same witnessed Second Circle, never replace its source');
 const record=previous||{target:3,secondCircleHash,progress:0,
  attempts:[],completed:false};
 const start=s.world.minutes,designNote=design.trim();
 const coreMod=matrixLaw.stabilityBonus(a.coreStability);
 const candidate=s.mechanicsVersion===2?require('./arcane-early-capability'):null,
  snapshot=candidate?candidate.laterSnapshot(s,3,minutes,theory):null;
 const check=C.check(s,{modifier:modifier(s,'arcane')+coreMod+(theory?.bonus||0),
  dc:matrixLaw.DC,label:'Third Circle — resonant matrix '+focus});
 const rollEvent=candidate?structuredClone(s.log.at(-1)):null;
 const earned=matrixLaw.earned(check);
 s.player.mana-=manaSpent;s.player.stamina-=staminaSpent;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 let backlash=false;
 if(check.degree==='severe failure'){
  backlash=true;a.coreStability=matrixLaw.stabilityAfter(a.coreStability,check);
  U.ensurePlayer(s);Combat.harm(s,Combat.get(s,'player'),2);
  if(!candidate)U.sync(s,{source:'wounds'});
 }else if(check.success)a.coreStability=matrixLaw.stabilityAfter(a.coreStability,check);
 record.progress=Math.min(matrixLaw.REQUIRED,record.progress+earned);
 const entry={startedMinute:start,location:self.site,focus,design:designNote,
  degree:check.degree,roll:check.roll,earned,manaSpent,staminaSpent};
 record.attempts.push(entry);
 s.table.arcaneMatrixRevision=record;
 let formed=false;
 if(record.progress>=matrixLaw.REQUIRED){
  const next=Build.arcaneProfile(3);
  const integrity=matrixLaw.integrity(check.margin,record.attempts.length,a.coreStability);
  a.circles=3;a.channels=next.channels;a.structuredMana=next.mana;
  a.maxComplexity=next.maxComplexity;a.intake=next.intake;
  a.loadTolerance=next.loadTolerance;a.preparedCapacity=next.prepared;
  a.matrixGeometry=designNote;a.matrixIntegrity=integrity;
  s.player.maxMana=hollow?H.formedCapacity(hollow,3):Math.max(s.player.maxMana,next.mana);
  const proof={stage:'Third Circle — Matrix Formation',number:3,
   source:MATRIX_SOURCE,secondCircleHash,
   earnedFromSecondCircleDay:chain.second.day,
   matrixGeometry:designNote,integrity,channels:next.channels,
   structuredMana:next.mana,completedMinute:start+minutes,
   noAutomaticSpells:true};
  s.table.arcaneArchitecture.circle3=proof;
  s.table.disciplineTraining.arcane.history.push({
   day:E.day(s),target:'circle3',quality:check.degree,
   change:'Third Circle constructed; the three-Circle resonance matrix is stable',
   witnessSource:MATRIX_SOURCE});
  record.progress=matrixLaw.REQUIRED;record.completed=true;formed=true;
 }
 if(candidate)candidate.laterRecord(s,snapshot,entry,check,rollEvent,formed);
 E.advance(s,minutes);W.finalizeTime(s,start);
 if(candidate&&backlash)U.sync(s,{source:'wounds'});
 U.sync(s,{source:'legacy'});if(candidate)candidate.permanent(s);
 C.event(s,'progress',formed?
  'The third Mana Circle settles into a verified stable resonance matrix.':
  backlash?'Unstable matrix feedback strains the Mana Core.':
  'Three-Circle resonance work continues.',{
   source:MATRIX_SOURCE,design:designNote,focus,site:self.site,
   originalCheck:check,earned,progress:record.progress,formed,backlash,
   manaSpent,staminaSpent,minutes,noAutomaticSpell:true,
   ...(formed?{matrixIntegrity:a.matrixIntegrity,channels:a.channels}: {})
 });
 return {system:'arcane',target:'circle3',formed,progress:record.progress,
  required:matrixLaw.REQUIRED,focus,check,backlash,minutes,manaSpent,staminaSpent,
  route,feeTalons:0,coreStability:a.coreStability,
  ...(formed?{matrixIntegrity:a.matrixIntegrity,channels:a.channels}:{}),
  noAutomaticSpell:true,independent:true};
}


// Canon §23: Organ Cycle is a biological transformation, not Meridian Stage III,
// a universal character rank, or mere elapsed training. The functional
// systems represented here are heart, lungs, liver and kidneys; integrated
// work includes their coordination with other organs. Exceptional integrated
// practice can advance several tissues in the SAME genuine check.
const OrganLaw=require('./body-shared-original-organ-cycle-three');
const ORGAN_NAMES=OrganLaw.ORGANS,ORGAN_FOCI=OrganLaw.FOCI;
const ORGAN_ORIGIN='earned-body-organ-cycle-iii-v1';
const organDigest=x=>Crypto.createHash('sha256')
 .update(JSON.stringify(x)).digest('hex');
const organPoints=OrganLaw.empty;
function organPrerequisites(s){
 const p=s.player,body=p?.body,h=s.table?.disciplineTraining?.body?.history||[];
 if(!body||!Array.isArray(body.cycles)||body.cycles.length!==2||
    body.cycles[0]!=='Muscle-Tendon Cycle'||body.cycles[1]!=='Bone-Marrow Cycle')
  throw Error('Organ Cycle needs genuinely completed Muscle-Tendon and Bone-Marrow physiology');
 const candidate=s.mechanicsVersion===2,early=candidate?require('./body-early-capability'):null;
 if(candidate&&early.earlyProofs(s).length!==2)throw Error('Actual native Cycle I and II rite sources required');
 const first=h.find(x=>x?.target==='cycle1'&&
   x.change===(candidate?early.SPEC.cycle1.change:'Completed Cycle I Muscle-Tendon refinement; +2 stamina, Might +1, M1 natural force'));
 const second=h.find(x=>x?.target==='cycle2'&&
   x.change===(candidate?early.SPEC.cycle2.change:'Completed Cycle II Bone-Marrow refinement; +1 Toughness, +1 Serious wound box'));
 if(!first||!second||!Number.isInteger(first.day)||!Number.isInteger(second.day)||
    first.day<1||second.day<first.day||second.day>E.day(s))
  throw Error('Earlier Body refinement requires its original earned, dated Cycle I and II records');
 const c=s.table?.combatants?.player;
 if(!c||s.table.healthModel!=='wounds-v1'||!Number.isInteger(c.toughness)||
    !Array.isArray(c.boxes)||c.boxes.length!==3)
  throw Error('Organ stress requires a consistent existing wound-model physiology');
 if(s.battle||s.encounter||c.status!=='ok')
  throw Error('Organ remodelling cannot proceed during immediate danger or incapacity');
 return {first,second};
}
function organEarned(s){
 const body=s.player?.body,work=s.table?.organCycleWork,
  proof=body?.organAdaptation,
  h=s.table?.disciplineTraining?.body?.history||[],
  final=h.find(x=>x?.target==='cycle3'&&
    x.change==='Completed Cycle III Organ refinement; integrated heart, lungs, liver and kidneys');
 if(!body||body.cycles?.[2]!=='Organ Cycle'||
    body.cycles.length<3||!work?.completed||!proof||!final||
    final.witnessSource!==ORGAN_ORIGIN||
    !Array.isArray(work.attempts)||work.attempts.length<1||
    !Number.isInteger(final.day)||final.day<1||final.day>E.day(s)||
    proof.originalSource!==ORGAN_ORIGIN||
    proof.attemptsHash!==organDigest(work.attempts)||
    !Number.isInteger(proof.completedMinute)||
    proof.completedMinute>s.world.minutes)
  throw Error('The Organ Cycle needs its original verified tissue-work history');
 if(proof.candidateEarlySeals!==undefined){
  if(s.mechanicsVersion!==2||JSON.stringify(proof.candidateEarlySeals)!==JSON.stringify(require('./body-early-capability').earlyProofs(s).map(x=>x.seal)))throw Error('Original Organ foundation rite provenance differs');
 }
 const native=proof.candidateOrganProtocol===1;
 if(proof.candidateOrganProtocol!==undefined&&!native||native&&!proof.candidateEarlySeals)return false;
 let last=native?require('./body-early-capability').earlyProofs(s).at(-1).source.started+180:0;
 const reconstructed=organPoints();
 let integrated=false;
 for(const x of work.attempts){
  if(!ORGAN_FOCI.includes(x.focus)||!Number.isInteger(x.minute)||
     x.minute<0||x.minute>s.world.minutes||
     !Number.isInteger(x.minutes)||x.minutes<15||x.minutes>480||
     !['success','strong','exceptional','setback','failure','severe failure'].includes(x.degree)||
     x.earned!==(x.degree==='exceptional'?3:
      x.degree==='strong'?2:x.degree==='success'?1:0))
   throw Error('Invalid earned organ refinement attempt');
  if(native){const c=x.originalCheck;if(!c||x.minute<last||x.minute+x.minutes>s.world.minutes||c.roll!==x.originalRoll||c.degree!==x.degree||c.dc!==OrganLaw.DC||Object.keys(C.resolvedCheck(c.roll,c.modifier,c.dc)).some(k=>c[k]!==C.resolvedCheck(c.roll,c.modifier,c.dc)[k])||OrganLaw.formed(reconstructed,integrated))throw Error('Original native organ check or chronology differs');last=x.minute+x.minutes;}
  if(x.earned){
   if(x.focus==='integrated'){
    integrated=true;
    for(const organ of ORGAN_NAMES)
     reconstructed[organ]=Math.min(2,reconstructed[organ]+
      (x.degree==='exceptional'?2:1));
   }else reconstructed[x.focus]=Math.min(2,
      reconstructed[x.focus]+x.earned);
  }
 }
 if(!integrated||ORGAN_NAMES.some(k=>reconstructed[k]<2)||
    ORGAN_NAMES.some(k=>proof.systems?.[k]!==reconstructed[k])||
    proof.completedMinute<work.attempts.at(-1).minute+
      work.attempts.at(-1).minutes)
  throw Error('Organ Cycle is not an integrated, witnessed full-body transformation');
 if(native&&proof.completedMinute!==last)throw Error('Original native Organ completion minute differs');
 return {cycle:3,systems:structuredClone(reconstructed),source:ORGAN_ORIGIN};
}
function organIntermediates(s,minute=s.world.minutes){
 const proof=s.player?.body?.organAdaptation;
 if(s.mechanicsVersion!==2||!proof?.candidateEarlySeals)return [];
 organEarned(s);
 if(proof.completedMinute>minute)return [];
 const bone=require('./body-early-capability').earlyProofs(s)[1];
 const methods=['bone','marrow'].map(k=>bone.source.preparation.find(x=>x.source.method===k&&x.source.check.success&&x.source.response.correction>0));
 if(!methods.every(Boolean))return [];
 return [{name:'Marrow-Tissue Harmonisation',after:2,completedMinute:proof.completedMinute,
 sourceSeals:[...methods.map(x=>x.seal),bone.seal,organDigest(proof)],scope:{boneMarrowMethods:['bone','marrow'],organSupport:structuredClone(proof.systems)},noAdditionalCapacity:true}];
}
function organStatus(s){
 if(s.player?.body?.cycles?.includes('Organ Cycle')){
  try{return {earned:true,...organEarned(s),...(s.mechanicsVersion===2?{intermediateStages:organIntermediates(s)}:{})};}
  catch(e){return {earned:false,reason:e.message};}
 }
 let ready=true,reason=null;
 try{organPrerequisites(s);}catch(e){ready=false;reason=e.message;}
 const work=s.table?.organCycleWork,systems=work?.systems||organPoints();
 return {earned:false,ready,focusMethods:[...ORGAN_FOCI],
  systems:Object.fromEntries(ORGAN_NAMES.map(k=>[k,systems[k]||0])),
  requiredPerSystem:2,
  integratedMethodNeeded:true,
  noCompulsoryTeacher:true,noMinimumCalendarDays:true,
  ...(reason?{reason}:{}),
  note:'Whole-body Organ Cycle, not a single organ skill or a Meridian rank'};
}
function organWork(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!['focus','minutes','approach','guidanceId'].includes(k)))
  throw Error('Organ refinement accepts genuine organ focus, duration, descriptive approach and witnessed optional theory; not chosen anatomy, bonuses or outcomes');
 const {focus='integrated',minutes=120,approach,guidanceId}=params;
 if(!ORGAN_FOCI.includes(focus))
  throw Error('Select heart, lungs, liver, kidneys or integrated organ work');
 C.int(minutes,'actual organ work minutes',15,480);
 if(approach!==undefined&&(typeof approach!=='string'||
   approach.trim().length<8||approach.length>240))
  throw Error('Describe actual tissue work, not an awarded constitution');
 organPrerequisites(s);
 const self=independentSite(s,'body',{shortSession:true});
 const theory=witnessedTheory(s,'body',guidanceId);
 const fatigue=OrganLaw.staminaCost(minutes),p=s.player;
 if(!Number.isInteger(p.stamina)||p.stamina<fatigue)
  throw Error('Organ adaptation requires available Stamina for real exertion');
 const old=s.table?.organCycleWork;
 if(old&&(old.completed||!old.systems||!Array.isArray(old.attempts)||
   old.attempts.length>500||ORGAN_NAMES.some(k=>
    !Number.isInteger(old.systems[k])||old.systems[k]<0||old.systems[k]>2)||
   typeof old.integrated!=='boolean'))
  throw Error('Existing Organ Cycle work is inconsistent with recorded tissue adaptation');
 const work=old||{systems:organPoints(),integrated:false,attempts:[],completed:false};
 const start=s.world.minutes;
 p.stamina-=fatigue;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=p.stamina;
 const check=C.check(s,{modifier:modifier(s,'body')+
  (theory?.bonus||0),dc:OrganLaw.DC,
  label:'Organ Cycle III — '+focus+' adaptation'});
 const grown=OrganLaw.grow(work.systems,work.integrated,focus,check.degree);
 const earned=grown.earned;
 work.systems=grown.organs;work.integrated=grown.integrated;
 let setback=null;
 if(check.degree==='severe failure'){
  setback='organ strain';
  U.ensurePlayer(s);
  Combat.harm(s,Combat.get(s,'player'),2);
  U.sync(s,{source:'wounds'});
 }
 const record={minute:start,minutes,focus,degree:check.degree,
  originalRoll:check.roll,earned,...(s.mechanicsVersion===2?{originalCheck:structuredClone(check)}:{}),
  site:self.site,
  ...(approach?{approach:approach.trim()}:{}),
  source:independentSource(s,'body','organ-'+focus,self.site)};
 work.attempts.push(record);
 s.table.organCycleWork=work;
 let completedCycle=false;
 if(OrganLaw.formed(work.systems,work.integrated)){
  const c=s.table.combatants.player;
  p.body.cycles.push('Organ Cycle');
  staminaGain(s,OrganLaw.STAMINA_GAIN);
  c.toughness+=OrganLaw.TOUGHNESS_GAIN;c.boxes[2]+=OrganLaw.CRITICAL_BOX_GAIN;
  p.body.organAdaptation={
   systems:structuredClone(work.systems),originalSource:ORGAN_ORIGIN,
   completedMinute:start+minutes,attemptsHash:organDigest(work.attempts),...(s.mechanicsVersion===2?{candidateEarlySeals:require('./body-early-capability').earlyProofs(s).map(x=>x.seal),...(work.attempts.every(x=>x.originalCheck)?{candidateOrganProtocol:1}:{})}:{})};
  s.table.disciplineTraining.body.history.push({
   day:E.day(s),target:'cycle3',quality:check.degree,
   change:'Completed Cycle III Organ refinement; integrated heart, lungs, liver and kidneys',
   witnessSource:ORGAN_ORIGIN});
  work.completed=true;completedCycle=true;
 }
 E.advance(s,minutes);W.finalizeTime(s,start);U.sync(s,{source:'legacy'});
 C.event(s,'progress',completedCycle?
  'Body Organ Cycle III integrated across heart, lungs, liver and kidneys.':
  'Body Organ Cycle III '+focus+' work tested.',{
   origin:ORGAN_ORIGIN,record,originalCheck:check,
   tissueProgress:structuredClone(work.systems),integrated:work.integrated,
   completedCycle,staminaSpent:fatigue,setback,
   ...(completedCycle?{staminaCapacityAdded:2,toughnessAdded:1,
    criticalWoundBoxAdded:1,noQiOrManaUnlock:true}:{})
  });
 return {system:'body',target:'cycle3',focus,check,earned,
  systems:structuredClone(work.systems),integrated:work.integrated,
  completed:completedCycle,staminaSpent:fatigue,minutes,
  feeTalons:0,route:'independent',setback,
  noMandatoryTeacher:true,noAutomaticOtherPower:true};
}

// The original Meridian Foundation track (40 points, DC 12, breath/tissue/
// circulation methods, 120-minute physical session, real check) can also
// belong to an INDIVIDUAL living adult. It stays inside THIS discipline
// owner, not a generic NPC powers/XP engine. No stage, Qi or ability is
// awarded by a preparatory session or ordinary daily study.
const NPC_MERIDIAN='original-independent-meridian-foundation-practice-v1';
const NPC_MERIDIAN_RITE='original-independent-meridian-foundation-stage-one-rite-v1';
const npcHash=v=>Crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const npcMethods=KEYS.meridian.focus;
function npcSessionChance(p){
 const byPersonality={curious:66,steady:59,independent:51,reserved:39};
 const base=byPersonality[p?.personality];
 if(!Number.isInteger(base)||!Number.isInteger(p.fatigue)||
  p.fatigue<0||p.fatigue>100)
  throw Error('Original individual cannot make a training choice from invalid personal condition');
 return Math.max(10,base-(p.fatigue>=55?15:0));
}
// Private, deterministic check of the same original C.die/C.degree and
// aptitude/track progress. It does not roll against or modify live state.
function verifyNpcMeridian(s,person){
 const rec=person?.meridianTraining;
 if(rec===undefined)return true;
 const candidate=s.mechanicsVersion===2;
 let skill={rank:0,xp:0};const successfulMethods=new Set();
 let shared=null;try{shared=candidate?require('./independent-candidate-skills').timeline(person):null;}catch{return false;}
 const score=candidate?require('./capability-response').profile(s,'fineGate',person.actorId).score:null;
 if(!rec||rec.origin!==NPC_MERIDIAN||
  !['foundation','awakening'].includes(rec.target)||
  (rec.earnedStage!==undefined&&rec.earnedStage!==1)||
  rec.stageAtStart!==0||!(candidate?Number.isSafeInteger(Math.round(rec.points*1000))&&rec.points===Math.round(rec.points*1000)/1000:Number.isInteger(rec.points))||
  rec.points<0||rec.points>KEYS.meridian.tracks.foundation[0]||
  !rec.methods||typeof rec.methods!=='object'||Array.isArray(rec.methods)||
  Object.keys(rec.methods).some(k=>!npcMethods.includes(k)||
   !Number.isInteger(rec.methods[k])||rec.methods[k]<1)||
  !Array.isArray(rec.sessions)||rec.sessions.length<1||
  rec.sessions.length>480||!Number.isInteger(rec.lastAttemptDay)||
  rec.lastAttemptDay<0||!Number.isInteger(rec.cooldownUntil)||
  rec.cooldownUntil<0)
  return false;
 const w=require('../world/simulation').peek(s);
 if(!w||!person||person.actorId!=='emergent:'+person.id||
  !require('../world/emergent-people').verify(w,person)||
  !require('../world/person-mechanical-foundations').verify(w,person))
  return false;
 const combatant=s.table?.combatants?.['npc_'+person.id];
 if(!combatant?.npcOrigin||
  combatant.npcOrigin.actorId!==person.actorId)return false;
 let points=0,lastDay=-1,lastMinute=-1,lastPracticeDay=-1,
  lastRiteDay=-1,earntStage=0,quality=null,cooldown=0,previousEnd=-1;
 // The Stage I entry maximum is immutable ORIGINAL human anatomy. Reading
 // it back from a *current* combat body would invalidate every honest later
 // Stage II–IX Stamina bonus and strand a trained independent NPC forever.
 const a=person.mechanicalFoundation.baselineAttributes,
  abilities={vigor:Math.floor((a.con-10)/2),
   agility:Math.floor((a.dex-10)/2),
   wits:Math.floor((a.wis-10)/2),
   will:Math.floor((a.wis-10)/2),
   might:Math.floor((a.str-10)/2)},
  originalHuman=Build.humanStats(abilities,{skills:{Melee:0},
   size:'Medium'}),
  methods={},priorAcceptedWitnesses=[],
  firstMaximum=originalHuman.stamina;
 // The independent ORIGINAL Body Muscle–Tendon cycle can be earned before
 // or after Meridian preparation. Its separate already-verified +2 Stamina
 // must be honoured at the historical minute of EACH Meridian receipt.
 // Never treat another distinct power as invalid anatomy or invent a bonus.
 const bodyMilestone=person.originalFirstPowerMilestones?.body,
  bodyProof=bodyMilestone?person.originalEarlyDisciplinePreparation?.body?.
   sessions?.find(x=>x.seal===bodyMilestone.originalSourceHash):null;
 if(bodyMilestone&&(!bodyProof||
  !require('./independent-original-discipline-preparation').verify(s,person)||
  bodyMilestone.kind!=='body-muscle-tendon-cycle-one'||
  bodyMilestone.maxStaminaAfter!==bodyMilestone.maxStaminaBefore+2))
  return false;
 // Higher Body cycles also change the SAME physical reserve. Reconstruct
 // their gains at the historical completion time, never from today's body.
 // Every referenced receipt must first pass its own original source owner.
 const gains=[];
 if(bodyProof)gains.push({minute:bodyProof.source.startMinute+bodyProof.source.actualMinutes,amount:2});
 const organ=person.originalBodyOrganCycleThree,nerve=person.originalBodyNerveSenseFour,
  living=person.originalBodyLivingPhysiques;
 if(organ&&!require('./independent-original-body-organ-cycle-three').verify(s,person))return false;
 if(nerve&&!require('./independent-original-body-nerve-sense-four').verify(s,person))return false;
 if(living&&!require('./independent-original-body-living-physiques').verify(s,person))return false;
 if(organ?.completed){
  const q=organ.sessions.find(x=>x.seal===organ.originalCycleThreeSourceHash)?.source;
  if(!q||!q.completedAfter)return false;
  gains.push({minute:q.startMinute+q.actualMinutes,
   amount:require('./body-shared-original-organ-cycle-three').STAMINA_GAIN});
 }
 if(nerve?.completed){
  const q=nerve.sessions.find(x=>x.seal===nerve.completionSourceHash)?.source;
  if(!q||!q.accepted||q.kind!=='form'||!q.check?.success)return false;
  gains.push({minute:q.minute+q.actualMinutes,amount:require('./body-shared-original-nerve-sense').STAMINA_GAIN});
 }
 for(const [cycle,r] of Object.entries(living?.cycles||{})){
  if(!r.completed)continue;
  const q=living.sessions.find(x=>x.seal===r.formationSourceHash)?.source,
   amount=require('./body-shared-original-living-physique').SPEC[cycle]?.bonus;
  if(!q||q.cycle!==Number(cycle)||q.kind!=='form'||!q.accepted||!q.check?.success||!Number.isInteger(amount))return false;
  gains.push({minute:q.minute+q.actualMinutes,amount});
 }
 // A gain is available from the end of its completed original action,
 // including an immediately subsequent action at that exact minute.
 const bodyEarnedBefore=time=>gains.reduce((n,g)=>n+(g.minute<=time?g.amount:0),0);
 if(!combatant.npcOrigin.originalUnarmouredHumanBaseline||
  firstMaximum<1||
  combatant.maxStamina<firstMaximum+bodyEarnedBefore(s.world.minutes+1)+
   (rec.earnedStage===1?Build.meridianProfile(1).bonuses.stamina:0))
  return false;
 for(const row of rec.sessions){
  const q=row?.source;
  if(candidate&&q)skill=shared.before('cultivation',q.startMinute);
  if(q?.gmSceneWitness!==undefined&&
   (q.offscreenOpportunity!==undefined||
    !disciplineSceneWitness(q.gmSceneWitness,person.actorId,'meridian','foundation',
     q.origin===NPC_MERIDIAN_RITE?'rite':'practice',q.startMinute)||
    q.originalSceneHash!==npcHash(q.gmSceneWitness)))return false;
  if(q?.offscreenOpportunity!==undefined&&
   !require('../world/independent-original-power-days').
    verifyEvidence(s,person,q))return false;
  if(q?.origin===NPC_MERIDIAN_RITE){
   if(candidate&&(successfulMethods.size<2||q.originalSkillRankBonus!==2*skill.rank))return false;
   // An actual rite shares the SAME chronological discipline journal as
   // ordinary Foundation training; history cannot overwrite earned points.
   if(row.seal!==npcHash(q)||earntStage!==0||
    q.actorId!==person.actorId||
    q.individualOriginHash!==person.originHash||
    q.originalCombatEntrySeal!==combatant.npcOrigin.seal||
    q.originalFoundationSeal!==person.mechanicalFoundation.seal||
    q.target!=='foundation'||q.noInventedTrainingRank!==true||
    q.noFreeQiOrLearnedTechnique!==true||
    q.insightSpent!==0||q.feeTalons!==0||
    q.pointsBefore!==points||points<KEYS.meridian.tracks.foundation[0]||
    q.distinctMethodsBefore!==Object.keys(methods).length||
    q.distinctMethodsBefore<2||
    !Number.isInteger(q.day)||q.day<lastDay||
    q.day<=lastRiteDay||
    !Number.isInteger(q.startMinute)||q.startMinute<previousEnd||
    Math.floor(q.startMinute/1440)!==q.day||
    !/^[a-f0-9]{64}$/.test(q.originalShiftHash||'')||
    !/^[a-f0-9]{64}$/.test(q.originalSceneHash||'')||
    !Number.isInteger(q.rngBefore)||q.rngBefore<1||
    !Number.isInteger(q.rngAfter)||q.rngAfter<1||
    !Number.isInteger(q.choiceD100)||q.choiceD100<1||
    q.choiceD100>100||q.personalityAtAttempt!==person.personality||
    !Number.isInteger(q.fatigueAtAttempt)||q.fatigueAtAttempt<0||
    q.fatigueAtAttempt>100||
    q.choiceChance!==npcSessionChance({
     personality:q.personalityAtAttempt,fatigue:q.fatigueAtAttempt})||
    typeof q.accepted!=='boolean'||
    q.cooldownBefore!==cooldown||q.day<cooldown||
    q.staminaCost!==0||q.originalRiteDC!==
     KEYS.meridian.tracks.foundation[1]+2+3)
    return false;
   const roller={rngState:q.rngBefore};
   if(C.die(roller,100)!==q.choiceD100||
    q.accepted!==(q.choiceD100<=q.choiceChance))return false;
   const aptDimension=Potential.PRIMARY.meridian.foundation,
    apt=Potential.bonus(
     person.mechanicalFoundation.unassessedPotential[aptDimension]),
    originalWis=Math.floor((
     person.mechanicalFoundation.baselineAttributes.wis-10)/2);
   if(q.originalAptitudeDimension!==aptDimension||
    q.originalAptitudeBonus!==apt)return false;
   if(q.accepted){
    if(q.actualMinutes!==180||
     !q.check||q.check.roll!==C.die(roller,20)||
     q.check.modifier!==(candidate?originalWis+2*skill.rank:originalWis+apt)||
     q.check.dc!==q.originalRiteDC||
     !Number.isInteger(q.maxStaminaBefore)||
     q.maxStaminaBefore!==firstMaximum+bodyEarnedBefore(q.startMinute)||
     !Number.isInteger(q.staminaBefore)||q.staminaBefore<1||
     q.staminaBefore>q.maxStaminaBefore||
     !Array.isArray(q.woundsBefore)||
     q.woundsBefore.length!==3||
     q.woundsBefore.some(v=>v!==0))
     return false;
    const margin=q.check.roll+q.check.modifier+
     C.naturalAdjustment(q.check.roll)-q.check.dc,
     degree=C.degree(margin),
     successful=margin>=0,
     expectedCooldown=successful?cooldown:
      q.day+(degree==='setback'?12:
       degree==='failure'?24:30),
     expectedPoints=successful?0:degree==='severe failure'?
      (candidate?0:Math.floor(points*.75)):points,
     expectedQuality=successful?
      (degree==='exceptional'?'Perfect':
       degree==='strong'?'Firm':'Sound'):null,
     staminaBenefit=successful?Build.meridianProfile(1).bonuses.stamina:0;
    if(q.check.degree!==degree||
     q.check.success!==successful||
     q.outcome!==(successful?'breakthrough':
      degree==='severe failure'?'backlash':'stalled')||
     q.cooldownUntil!==expectedCooldown||
     q.pointsAfter!==expectedPoints||
     q.earnedStageAfter!==(successful?1:0)||
     q.foundationQuality!==expectedQuality||
     q.foundationIntegrityAfter!==(successful?20:null)||
     q.maxStaminaAfter!==q.maxStaminaBefore+staminaBenefit||
     q.staminaAfter!==q.staminaBefore+(candidate?0:staminaBenefit)||
     !Array.isArray(q.woundsAfter)||
     JSON.stringify(q.woundsAfter)!==
      JSON.stringify(degree==='severe failure'?[1,0,0]:[0,0,0]))
     return false;
    points=expectedPoints;cooldown=expectedCooldown;
    if(candidate&&(successful||degree==='severe failure')){successfulMethods.clear();for(const method of Object.keys(methods))delete methods[method];priorAcceptedWitnesses.length=0;}
    if(successful){
     earntStage=1;quality=expectedQuality;
     for(const method of Object.keys(methods))delete methods[method];
    }
   }else{
    if(q.actualMinutes!==5||q.check!==null||
     q.maxStaminaBefore!==null||q.maxStaminaAfter!==null||
     q.staminaBefore!==null||q.staminaAfter!==null||
     q.woundsBefore!==null||q.woundsAfter!==null||
     q.pointsAfter!==points||q.cooldownUntil!==cooldown||
     q.earnedStageAfter!==0||q.foundationQuality!==null||
     q.foundationIntegrityAfter!==null||
     q.outcome!=='declined')return false;
   }
   if(q.rngAfter!==roller.rngState)return false;
   lastDay=q.day;lastRiteDay=q.day;
   lastMinute=q.startMinute;previousEnd=q.startMinute+q.actualMinutes;
   continue;
  }
  if(!q||row.seal!==npcHash(q)||earntStage!==0||

   q.origin!==NPC_MERIDIAN||q.actorId!==person.actorId||
   q.individualOriginHash!==person.originHash||
   q.originalCombatEntrySeal!==combatant.npcOrigin.seal||
   q.originalFoundationSeal!==person.mechanicalFoundation.seal||
   q.target!=='foundation'||q.originalSkillRankBonus!==(candidate?2*skill.rank:0)||
   q.noAutomaticRankOrStage!==true||
   !Number.isInteger(q.day)||q.day<0||q.day<lastDay||
   q.day<cooldown||q.day<=lastPracticeDay||
   !Number.isInteger(q.startMinute)||q.startMinute<0||
   q.startMinute<previousEnd||Math.floor(q.startMinute/1440)!==q.day||
   !/^[a-f0-9]{64}$/.test(q.originalShiftHash||'')||
   !/^[a-f0-9]{64}$/.test(q.originalSceneHash||'')||
   !Number.isInteger(q.rngBefore)||q.rngBefore<1||
   !Number.isInteger(q.rngAfter)||q.rngAfter<1||
   !Number.isInteger(q.choiceD100)||q.choiceD100<1||q.choiceD100>100||
   !Number.isInteger(q.choiceChance)||q.choiceChance<1||q.choiceChance>100||
   typeof q.accepted!=='boolean'||q.personalityAtAttempt!==person.personality||
   !Number.isInteger(q.fatigueAtAttempt)||q.fatigueAtAttempt<0||
   q.fatigueAtAttempt>100||
   q.choiceChance!==npcSessionChance({
    personality:q.personalityAtAttempt,fatigue:q.fatigueAtAttempt})||
   q.pointsBefore!==points||
   !Number.isInteger(q.actualMinutes)||q.actualMinutes<5||q.actualMinutes>120)
   return false;
  const roller={rngState:q.rngBefore};
  if(C.die(roller,100)!==q.choiceD100||
   q.accepted!==(q.choiceD100<=q.choiceChance))
   return false;
  if(q.accepted){
   if(q.actualMinutes!==120||q.staminaCost!==1||
    !Number.isInteger(q.staminaBefore)||q.staminaBefore<1||
    q.staminaAfter!==q.staminaBefore-1||
    !npcMethods.includes(q.method)||q.methodNumber!==C.die(roller,3)||
    q.method!==npcMethods[q.methodNumber-1]||
    !q.check||!Number.isInteger(q.check.roll)||
    !Number.isInteger(q.check.dc)||
    !Number.isInteger(q.check.modifier)||
    !(candidate?Number.isFinite(q.check.earned)&&q.check.earned>=0:Number.isInteger(q.check.earned))||
    q.check.roll!==C.die(roller,20))
    return false;
   // Recompute the actual original DC and real method bonus, rather
   // than trusting a receipt that could claim free progress at DC 2.
   if(!Number.isInteger(q.maxStaminaAtAttempt)||
    q.maxStaminaAtAttempt<1||
    q.staminaBefore>q.maxStaminaAtAttempt||
    q.maxStaminaAtAttempt!==firstMaximum+bodyEarnedBefore(q.startMinute))
    return false;
   const expectedDC=Difficulty.disciplinePractice(s,{
    system:'meridian',method:q.method,
    record:{target:'foundation',methods},
    baseDC:KEYS.meridian.tracks.foundation[1],
    independent:true,short:true,
    originalPhysicalOwner:{stamina:q.staminaBefore,maxStamina:q.maxStaminaAtAttempt},
    originalTrainingWitnesses:priorAcceptedWitnesses}).dc;
   const originalWis=Math.floor((
    person.mechanicalFoundation.baselineAttributes.wis-10)/2),
    apt=Potential.bonus(person.mechanicalFoundation.unassessedPotential[
     Potential.METHODS.meridian[q.method]]);
   if(q.check.dc!==expectedDC||
    q.check.modifier!==(candidate?originalWis+2*skill.rank:originalWis+apt))return false;
   const margin=q.check.roll+q.check.modifier+
    C.naturalAdjustment(q.check.roll)-q.check.dc,
    degree=C.degree(margin);
   const resolved=C.resolvedCheck(q.check.roll,q.check.modifier,q.check.dc);
   const correction=candidate?require('./capability-response').earlyMeridian(Math.round(points*1000),40,resolved,score):null;
   if(q.check.degree!==degree||q.check.success!==(margin>=0)||
    q.check.earned!==(candidate?correction.correction/1000:C.progress(degree)+(margin>=0?Math.max(0,apt):0)))return false;
   if(candidate){
    const before=structuredClone(skill);
    E.applySkillPractice(skill,resolved.success?2:1,Math.floor(q.day/6));
    if(JSON.stringify(q.candidateResponse)!==JSON.stringify(correction)||
     JSON.stringify(q.skillBefore)!==JSON.stringify(before)||
     JSON.stringify(q.skillAfter)!==JSON.stringify(skill))return false;
    if(resolved.success)successfulMethods.add(q.method);
   }
   if(degree==='severe failure'){
    if(q.complicationRoll!==C.die(roller,20))return false;
    if(q.cooldownUntil!==
     (q.complicationRoll<=5?q.day+6:cooldown))return false;
   }else if(q.complicationRoll!==null||q.cooldownUntil!==cooldown)
    return false;
   cooldown=q.cooldownUntil;
   points=candidate?correction.next/1000:Math.min(KEYS.meridian.tracks.foundation[0],
    points+q.check.earned);
   methods[q.method]=(methods[q.method]||0)+1;
   priorAcceptedWitnesses.push({system:'meridian',target:'foundation',
    method:q.method,minutes:120,startMinute:q.startMinute,
    eventHash:row.seal});
  }else if(q.actualMinutes!==5||q.method!==null||
   q.methodNumber!==null||q.check!==null||
   q.staminaCost!==0||q.maxStaminaAtAttempt!==null||
   q.staminaBefore!==null||
   q.staminaAfter!==null||q.complicationRoll!==null||
   q.cooldownUntil!==cooldown)return false;
  if(q.pointsAfter!==points||roller.rngState!==q.rngAfter)
   return false;
  lastDay=q.day;lastPracticeDay=q.day;lastMinute=q.startMinute;
  previousEnd=q.startMinute+q.actualMinutes;
 }
 // The awakening ledger shares this same historical physical body. Its
 // own replay validates dice, costs and methods, but does not independently
 // derive the previous maximum from the original Body and Foundation gains.
 // Check the capacity at each paid preparation/rite, never today's maximum.
 if(person.originalMeridianLadder!==undefined){
  const sessions=person.originalMeridianLadder?.awakening?.sessions;
  if(earntStage!==1||!Array.isArray(sessions))return false;
  const foundationBonus=Build.meridianProfile(1).bonuses.stamina;
  for(const row of sessions){
   const q=row?.source;
   if(!q||!Number.isInteger(q.startMinute)||q.startMinute<previousEnd)return false;
   if(!q.accepted)continue;
   const expected=firstMaximum+foundationBonus+bodyEarnedBefore(q.startMinute);
   const actual=q.target==='awakening'&&q.origin==='original-independent-meridian-awakening-practice-v1'?
    q.maxStaminaAtAttempt:q.maxStaminaBefore;
   if(actual!==expected)return false;
  }
 }
 return (!candidate||(JSON.stringify(rec.candidateSkill)===JSON.stringify(skill)&&JSON.stringify(rec.successfulMethods)===JSON.stringify([...successfulMethods])))&&rec.points===points&&rec.lastAttemptDay===lastPracticeDay&&
  rec.cooldownUntil===cooldown&&
  rec.target===(earntStage===1?'awakening':'foundation')&&
  (rec.earnedStage===undefined?earntStage===0:rec.earnedStage===earntStage)&&
  (rec.foundationQuality===undefined?quality===null:
   rec.foundationQuality===quality)&&
  (rec.foundationIntegrity===undefined?earntStage===0:
   rec.foundationIntegrity===(earntStage===1?20:0))&&
  JSON.stringify(rec.methods)===JSON.stringify(methods)&&
  // Each later ORIGINAL source verifier already recursively confirms every
  // physically prerequisite earlier actor record. Verify only the deepest
  // actually earned owner, instead of replaying 108 Gates five separate
  // times per ordinary world tick. No absent stage can be assumed.
  (person.originalMeridianAdvanced?
   require('../world/independent-meridian-advanced').verify(s,person):
   person.originalMeridianWeb?
    require('../world/independent-meridian-web').verify(s,person):
   person.originalMeridianSea?
    require('../world/independent-meridian-sea').verify(s,person):
   person.originalMeridianGates?
    require('../world/independent-meridian-gates').verify(s,person):
   require('../world/independent-meridian-ladder').verify(s,person));
}
function npcMeridianPrivateStatus(s,actorId){
 const w=require('../world/simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId?.slice('emergent:'.length)];
 if(!p||p.actorId!==actorId||
  !require('../world/emergent-people').verify(w,p))
  throw Error('Original independent human identity not verified');
 if(!verifyNpcMeridian(s,p))
  throw Error('Original individual Meridian training proof was altered');
 // A saved *claim* of Meridian advancement cannot be a source of truth.
 // Verify the deepest actually present original NPC owner's entire
 // chronological source (and its earlier prerequisites) ONCE here. This
 // private reader feeds both the GM actor dossier and real Combat anatomy.
 // Partly mapped stages still have to verify before the preceding completed
 // stage may be presented, and no client can bypass source verification by
 // reading stage numbers alone.
 const presentOwner=p.originalMeridianAdvanced?
  '../world/independent-meridian-advanced':
  p.originalMeridianWeb?'../world/independent-meridian-web':
  p.originalMeridianSea?'../world/independent-meridian-sea':
  p.originalMeridianGates?'../world/independent-meridian-gates':
  p.originalMeridianLadder?'../world/independent-meridian-ladder':null;
 if(presentOwner&&!require(presentOwner).verify(s,p))
  throw Error('Original individual Meridian stage source failed full owner replay');
 const rec=p.meridianTraining,
  ladder=p.originalMeridianLadder,
  gateWork=p.originalMeridianGates,
  sea=p.originalMeridianSea,
  web=p.originalMeridianWeb,
  advanced=p.originalMeridianAdvanced,
  stage=advanced?.stage>=6?advanced.stage:
   web?.stage===5?5:sea?.stage===4?4:gateWork?.stage===3?3:
   ladder?.stage===2?2:rec?.earnedStage===1?1:null;
 return {actorId,originalOwner:'rules/disciplines.js',
  originalMeridianStageEarned:stage,
  ...(s.mechanicsVersion===2?{intermediateStages:require('./independent-meridian-intermediates').at(p,s.world.minutes),scopedMastery:require('./independent-meridian-circulation').profiles(p,s.world.minutes),candidateLearnedTechniques:require('./independent-original-qi-strike').privateStatus(s,p)}:{}),
  originalStageTwoPrimaryMeridians:
   stage>=2?ladder.primaryMapped:null,
  originalStageThreeOpenedGates:stage>=3?gateWork.gates.length:null,
  originalStageFourSea:stage>=4?
   structuredClone(sea.sea):null,
  originalStageFiveWebRoutes:stage>=5?
   structuredClone(web.routes):null,
  originalAdvancedStages:stage>=6?
   structuredClone(advanced.achieved):null,
  originalAdvancedCurrentTrack:stage>=6?
   structuredClone(advanced.track):null,
  originalStageFiveSourceHash:stage>=5?
   web.originalStageFiveSourceHash:null,
  originalStageFourSourceHash:stage>=4?
   sea.attempts.at(-1).seal:null,
  originalStageThreeIndividualGates:stage>=3?
   structuredClone(gateWork.gates):null,
  originalStageTwoQiProfile:stage>=2?
   structuredClone(stage>=6?advanced.energy:
    stage===5?web.energy:stage===4?sea.energy:
     stage===3?gateWork.energy:ladder.energy):null,
  originalAwakeningTrainingPoints:ladder?.awakening?.points??null,
  originalAwakeningRiteSourceHash:stage>=2?
   ladder.originalStageTwoSourceHash:null,
  originalStageOneFoundationQuality:rec?.foundationQuality??null,
  originalFoundationIntegrity:rec?.foundationIntegrity??null,
  originalMeridianTrainingTarget:rec?.target??'foundation',
  originalFoundationPracticeReceipts:rec?.sessions.filter(
   x=>x.source.origin===NPC_MERIDIAN).length??0,
  originalRiteAttempts:rec?.sessions.filter(
   x=>x.source.origin===NPC_MERIDIAN_RITE).length??0,
  actualFoundationPracticePoints:rec?.points??0,
  requiredOriginalFoundationPoints:KEYS.meridian.tracks.foundation[0],
  distinctActualMethods:Object.keys(rec?.methods||{}).length,
  originalRiteEligible:!!rec&&rec.earnedStage!==1&&
   rec.points>=KEYS.meridian.tracks.foundation[0]&&
   Object.keys(rec.methods).length>=2&&
   (s.mechanicsVersion!==2||rec.successfulMethods.length>=2)&&
   Math.floor(s.world.minutes/1440)>=rec.cooldownUntil,
  originalBreakthroughPerformed:rec?.earnedStage===1,
  ...(s.mechanicsVersion===2?{candidateSkill:structuredClone(rec?.candidateSkill||{rank:0,xp:0}),successfulMethods:[...(rec?.successfulMethods||[])]}:{}),
  noUnverifiedQiOrLearnedTechnique:true,privateToGM:true};
}
// This scene operation can OFFER practice, but does not FORCE the person.
// The caller may identify the present adult, never choose a method, dice,
// progress, aptitude, formal breakthrough or the NPC's voluntary choice.
function npcMeridianPractice(s,{actorId,witnessIndex,...untrusted}={}){
 if(Object.keys(untrusted).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Only an original independently living actor may be offered real Meridian practice; no chosen roll or method');
 const ctx=originalActorSessionContext(s,{
  actorId,system:'meridian',target:'foundation',witnessIndex,action:'practice'});
 const {person:p,combatant:body,site,day,minute,presence:present,sceneWitness}=ctx;
 if(!verifyNpcMeridian(s,p))
  throw Error('Original individual Meridian training proof was altered');
 if(body.stamina<1)throw Error('An original individual needs real physical Stamina for a 120-minute Meridian session');
 if(minute+120>=1440||minute<8*60||minute+120>18*60)
  throw Error('Actual independent Meridian practice requires a complete safe daylight session');
 const rec=p.meridianTraining,candidate=s.mechanicsVersion===2;
 if(rec?.earnedStage===1)
  throw Error('This independent person already earned Meridian Stage I; Foundation practice cannot grant a second stage');
 if(rec?.sessions?.some(row=>row.source.origin===NPC_MERIDIAN_RITE&&
    row.source.day===day))
  throw Error('A completed independent rite decision cannot be rerolled as another practice today');
 if(rec&&rec.lastAttemptDay>=day)
  throw Error('This person already made their independent Meridian choice today; no reroll');
 if(rec&&rec.points>=KEYS.meridian.tracks.foundation[0]&&(!candidate||rec.successfulMethods.length>=2))
  throw Error('Original Foundation practice is complete; only a genuine separate rite can advance the stage');
 if(rec&&day<rec.cooldownUntil)
  throw Error('Original individual Meridian strain cooldown has not finished');
 const target=rec||{origin:NPC_MERIDIAN,target:'foundation',
  stageAtStart:0,points:0,methods:{},sessions:[],
  lastAttemptDay:-1,cooldownUntil:0,...(candidate?{candidateSkill:{rank:0,xp:0},successfulMethods:[]}: {})};
 if(target.sessions.length>=480)
  throw Error('Original personal session journal must be reviewed before continuing');
 if(candidate&&require('./independent-original-discipline-preparation').candidateUsedDay(p)>=day)throw Error('This person already made their independent discipline choice today; no reroll');
 if(candidate)target.candidateSkill=require('./independent-candidate-skills').at(p,'meridian',s.world.minutes);
 const pointsBefore=target.points,skillBefore=candidate?structuredClone(target.candidateSkill):null;
 let candidateResponse=null;
 const chance=npcSessionChance(p),start=s.world.minutes,
  rngBefore=p.rngState,physicalBefore=body.stamina,
  decision=C.die(p,100),accepted=decision<=chance;
 let method=null,methodNumber=null,check=null,earned=0,
  actualDC=null,complicationRoll=null,spent=0;
 let newCooldown=target.cooldownUntil,minutes=5;
 if(accepted){
  methodNumber=C.die(p,3);method=npcMethods[methodNumber-1];
  const reset=candidate?target.sessions.findLastIndex(x=>x.source.origin===NPC_MERIDIAN_RITE&&x.source.outcome==='backlash'):-1;
  const prior=target.sessions.slice(reset+1).filter(x=>x.source.origin===NPC_MERIDIAN&&
    x.source.accepted).map(x=>({
   system:'meridian',target:'foundation',method:x.source.method,
   minutes:120,startMinute:x.source.startMinute,eventHash:x.seal}));
  const dc=Difficulty.disciplinePractice(s,{system:'meridian',method,
   record:target,baseDC:KEYS.meridian.tracks.foundation[1],
   independent:true,short:true,originalPhysicalOwner:body,
   originalTrainingWitnesses:prior});
  actualDC=dc.dc;spent=1;minutes=120;
  body.stamina-=1;
  const training=originalActorTrainingProfile(s,{actorId,
   system:'meridian',target:'foundation',method}),
   aptitude=training.potential.modifier;
  const actual=C.check(s,{modifier:candidate?training.naturalModifier+2*skillBefore.rank:training.modifier,dc:actualDC,
   label:p.name+' Meridian Foundation '+method,
   independentRngOwner:p,privateDisplay:true});
  if(candidate){
   const score=require('./capability-response').profile(s,'fineGate',actorId).score;
   candidateResponse=require('./capability-response').earlyMeridian(Math.round(pointsBefore*1000),40,actual,score);
   earned=candidateResponse.correction/1000;
   E.applySkillPractice(target.candidateSkill,actual.success?2:1,Math.floor(day/6));
   if(actual.success&&!target.successfulMethods.includes(method))target.successfulMethods.push(method);
  }else earned=actual.progress+(actual.success?Math.max(0,aptitude):0);
  check={roll:actual.roll,dc:actual.dc,modifier:actual.modifier,
   degree:actual.degree,success:actual.success,earned};
  if(actual.degree==='severe failure'){
   complicationRoll=C.die(p,20);
   if(complicationRoll<=3||complicationRoll===14||complicationRoll===15)
    Combat.harm(s,body,2);
   if(complicationRoll<=5)newCooldown=day+6;
  }
  target.points=candidate?candidateResponse.next/1000:Math.min(KEYS.meridian.tracks.foundation[0],target.points+earned);
  target.methods[method]=(target.methods[method]||0)+1;
 }
 const proof={origin:NPC_MERIDIAN,actorId,
  individualOriginHash:p.originHash,
  originalFoundationSeal:p.mechanicalFoundation.seal,
  originalCombatEntrySeal:body.npcOrigin.seal,
  originalShiftHash:present.presence.hash,
  originalSceneHash:npcHash(sceneWitness||s.chatRuntime.scene),
  ...(sceneWitness?{gmSceneWitness:sceneWitness}:{}),
  target:'foundation',originalSkillRankBonus:candidate?2*skillBefore.rank:0,
  ...(candidate&&accepted?{candidateResponse,skillBefore,skillAfter:structuredClone(target.candidateSkill)}:{}),
  startMinute:start,day,rngBefore,rngAfter:p.rngState,
  choiceD100:decision,choiceChance:chance,accepted,
  personalityAtAttempt:p.personality,fatigueAtAttempt:p.fatigue,
  actualMinutes:minutes,method,methodNumber,
  staminaCost:spent,staminaBefore:accepted?physicalBefore:null,
  maxStaminaAtAttempt:accepted?body.maxStamina:null,
  staminaAfter:accepted?physicalBefore-spent:null,
  check,complicationRoll,pointsBefore,
  pointsAfter:target.points,cooldownUntil:newCooldown,
  noAutomaticRankOrStage:true};
 const row={source:proof,seal:npcHash(proof)};
 target.sessions.push(row);target.cooldownUntil=newCooldown;
 target.lastAttemptDay=day;p.meridianTraining=target;
 if(!verifyNpcMeridian(s,p))
  throw Error('Original independent Meridian training failed exact proof replay');
 E.advance(s,minutes);W.finalizeTime(s,start);
 C.event(s,'progress',accepted?
  p.name+' completes an independent Meridian Foundation practice session.':
  p.name+' chooses not to undertake Meridian training today.',{
   origin:NPC_MERIDIAN,actorId,accepted,sourceHash:row.seal,
   noPowerOrRankAwarded:true,privateTrainingNumbersNotDisclosed:true});
 return {actorId,independentChoice:accepted?'practised':'declined',
  observed:accepted?'actual physical Foundation preparation':'chose not to train',
  elapsedMinutes:minutes,actualOriginalCheck:accepted,
  stageOrTechniqueEarned:false,
  privateProgressNotDisclosed:true};
}
// The exact original Stage I FOUNDATION TEMPERING breakthrough: 40 actual
// practice points, two source-earned methods, independent DC 12+2+3 = 17,
// one real check, three hours and original setback/backlash consequences.
// Unlike routine progress, this milestone may actually give Stage I.
function npcMeridianStageOneRite(s,{actorId,witnessIndex,...untrusted}={}){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(untrusted).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Only a real independent actor can be offered a Meridian Foundation rite; never select its dice, result, stage or consent');
 // Preserve the original rite's precedence: genuine earned preparation
 // and recovery cooldown are checked BEFORE the physical condition gate.
 // A previous backlash therefore cannot be reclassified as a new attempt.
 const preliminary=require('../world/simulation').peek(s)
  ?.emergentPeople?.people?.[actorId.slice('emergent:'.length)];
 if(!preliminary||!verifyNpcMeridian(s,preliminary))
  throw Error('Original individual Meridian Foundation history is not source verified');
 const rec=preliminary.meridianTraining,
  required=KEYS.meridian.tracks.foundation[0],
  day=Math.floor(s.world.minutes/1440);
 if(!rec||rec.points!==required||
  Object.keys(rec.methods).filter(k=>rec.methods[k]>0).length<2||candidate&&rec.successfulMethods.length<2)
  throw Error('Original Stage I requires 40 genuinely earned Foundation points and two different methods');
 if(rec.earnedStage===1||rec.target!=='foundation')
  throw Error('An actually completed Stage I rite cannot award the same stage again');
 if(day<rec.cooldownUntil)
  throw Error('Real Meridian recovery cooldown prevents this rite');
 if(rec.sessions.some(row=>row.source.origin===NPC_MERIDIAN_RITE&&
   row.source.day===day))
  throw Error('The independently resolved rite decision cannot be rerolled today');
 if(candidate&&require('./independent-original-discipline-preparation').candidateUsedDay(preliminary)>=day)throw Error('An independent discipline decision cannot be rerolled today');
 if(rec.sessions.length>=480)
  throw Error('The existing original training journal must be reconciled before a rite');
 const ctx=originalActorSessionContext(s,{
  actorId,system:'meridian',target:'foundation',witnessIndex,action:'rite'});
 const {person:p,combatant:c,site,minute,presence:present,sceneWitness}=ctx;
 if(c.status!=='ok'||c.stamina<1||c.wounds.some(n=>n!==0))
  throw Error('The original human must be physically capable of an uninterrupted rite');
 if(minute<8*60||minute+180>18*60)
  throw Error('The original 180-minute Meridian rite requires real uninterrupted daylight');
 if(!sceneWitness&&!s.chatRuntime?.scene?.includes(
   p.name+' begins a prepared Meridian Foundation rite'))
  throw Error('A genuine current witnessed prepared Foundation rite and present individual are required');
 const start=s.world.minutes,initialRng=p.rngState,
  chance=npcSessionChance(p),choice=C.die(p,100),
  accepted=choice<=chance,
  dc=KEYS.meridian.tracks.foundation[1]+2+3,
  actorTraining=originalActorTrainingProfile(s,{
   actorId,system:'meridian',target:'foundation'}),
  dimension=actorTraining.potential.dimension,
  aptitude=actorTraining.potential.modifier,
  originalWis=actorTraining.naturalModifier,
  beforePoints=rec.points,distinct=Object.keys(rec.methods).length,
  initialMax=c.maxStamina,initialStamina=c.stamina,
  initialWounds=[...c.wounds],oldCooldown=rec.cooldownUntil;
 if(candidate)rec.candidateSkill=require('./independent-candidate-skills').at(p,'meridian',start);
 let check=null,outcome='declined',newCooldown=oldCooldown,
  quality=null,foundation=null,minutes=5;
 if(accepted){
  minutes=180;
  const actual=C.check(s,{modifier:candidate?originalWis+2*rec.candidateSkill.rank:actorTraining.modifier,dc,
   label:p.name+' independent Meridian Foundation rite',
   independentRngOwner:p,privateDisplay:true});
  check={roll:actual.roll,modifier:actual.modifier,dc:actual.dc,
   degree:actual.degree,success:actual.success};
  if(actual.success){
   quality=actual.degree==='exceptional'?'Perfect':
    actual.degree==='strong'?'Firm':'Sound';
   foundation=20;
   const sourceBonus=Build.meridianProfile(1).bonuses.stamina;
   c.maxStamina+=sourceBonus;if(!candidate)c.stamina+=sourceBonus;
   rec.earnedStage=1;rec.foundationQuality=quality;
   rec.foundationIntegrity=foundation;
   rec.target='awakening';rec.points=0;rec.methods={};if(candidate)rec.successfulMethods=[];
   outcome='breakthrough';
  }else if(actual.degree==='setback'){
   newCooldown=day+12;outcome='stalled';
  }else if(actual.degree==='failure'){
   newCooldown=day+24;outcome='stalled';
  }else{
   newCooldown=day+30;rec.points=candidate?0:Math.floor(rec.points*.75);
   if(candidate){rec.methods={};rec.successfulMethods=[];}
   // Original failed rite: a genuine Light wound and lost preparation,
   // not an invented permanent curse or a forced stage.
   Combat.harm(s,c,2);
   outcome='backlash';
  }
 }
 const proof={origin:NPC_MERIDIAN_RITE,actorId,
  individualOriginHash:p.originHash,
  originalCombatEntrySeal:c.npcOrigin.seal,
  originalFoundationSeal:p.mechanicalFoundation.seal,
  originalShiftHash:present.presence.hash,
  originalSceneHash:npcHash(sceneWitness||s.chatRuntime.scene),
  ...(sceneWitness?{gmSceneWitness:sceneWitness}:{}),
  originalAptitudeDimension:dimension,originalAptitudeBonus:aptitude,
  ...(candidate?{originalSkillRankBonus:2*rec.candidateSkill.rank}:{}),
  originalRiteDC:dc,target:'foundation',
  pointsBefore:beforePoints,pointsAfter:rec.points,
  distinctMethodsBefore:distinct,
  day,startMinute:start,actualMinutes:minutes,
  rngBefore:initialRng,rngAfter:p.rngState,
  personalityAtAttempt:p.personality,fatigueAtAttempt:p.fatigue,
  choiceD100:choice,choiceChance:chance,accepted,
  check,outcome,cooldownBefore:oldCooldown,
  cooldownUntil:newCooldown,
  earnedStageAfter:rec.earnedStage===1?1:0,
  foundationQuality:quality,foundationIntegrityAfter:foundation,
  staminaCost:0,staminaBefore:accepted?initialStamina:null,
  staminaAfter:accepted?c.stamina:null,
  maxStaminaBefore:accepted?initialMax:null,
  maxStaminaAfter:accepted?c.maxStamina:null,
  woundsBefore:accepted?initialWounds:null,
  woundsAfter:accepted?[...c.wounds]:null,
  feeTalons:0,insightSpent:0,
  noInventedTrainingRank:true,noFreeQiOrLearnedTechnique:true};
 rec.cooldownUntil=newCooldown;
 rec.sessions.push({source:proof,seal:npcHash(proof)});
 if(!verifyNpcMeridian(s,p))
  throw Error('Original NPC Foundation rite and exact earned milestone failed replay');
 E.advance(s,minutes);W.finalizeTime(s,start);
 C.event(s,'progress',
  accepted?(outcome==='breakthrough'?
   p.name+' completes their prepared Meridian rite; a change in breathing and bearing is visible.':
   p.name+' finishes a prepared Foundation rite with real physical consequences.'):
   p.name+' chooses not to undertake the prepared Foundation rite today.',{
   origin:NPC_MERIDIAN_RITE,actorId,choice:accepted?'attempted':'declined',
   originalRiteSourceHash:rec.sessions.at(-1).seal,
   observedOutcome:outcome,
   verifiedExactStageMustRemainGMPrivate:true,
   privateAptitudeAndDiceNotDisclosed:true,noGrantedTechniqueOrQi:true});
 return {actorId,independentChoice:accepted?'attempted':'declined',
  observedOutcome:outcome,
  verifiedOriginalStageGMOnly:outcome==='breakthrough'?1:null,
  playerKnownExactStage:false,
  elapsedMinutes:minutes,actualOriginalCheck:accepted,
  realBacklash:outcome==='backlash',
  privateDiceAndPotentialNotDisclosed:true,
  noFreeQiOrTechnique:true};
}
module.exports={MATRIX_FOCI,witnessedTheory,originalActorTrainingProfile,originalActorSessionContext,disciplineSceneWitness,NPC_DISCIPLINE_WITNESS,npcMeridianStageOneRite,npcMeridianPractice,npcMeridianPrivateStatus,verifyNpcMeridian,difficultyPreview,KEYS,currentTarget,status,practice,breakthrough,gatePractice,arcaneCircleWork,seaStatus,seaWork,matrixStatus,matrixWork,verifyThirdCircle,organStatus,organWork,organEarned,organIntermediates};