'use strict';
// #177: original-source early discipline preparation for independently
// living adults. This is an NPC adapter to the SAME original discipline
// targets, difficulty, potential, body and check owners as the PC. It is
// not an alternate magical rank, energy, awakening or progress system.
const Crypto=require('node:crypto'),
 Core=require('./core'),Combat=require('./combat'),
 E=require('../engine'),W=require('./world'),
 Disc=require('./disciplines'),Potential=require('./potential-mechanics'),
 Difficulty=require('./dynamic-difficulty');
const ORIGIN='source-owned-independent-early-discipline-practice-v1';
const ARCANE_RITE='original-source-independent-arcane-mana-core-ignition-v1';
const ARCANE_CIRCLE='source-earned-original-independent-arcane-first-circle-v1';
const FIRST_OTHER_RITE='source-owned-independent-original-first-milestone-v1';
const TARGETS=Object.freeze({arcane:'core',soul:'phase1',body:'cycle1',rift:'sense'});
const METHODS=Object.freeze({
 arcane:Object.freeze(['mana-attunement','core-geometry','formulae']),
 soul:Object.freeze(['self-awareness','identity-ward','resonance']),
 body:Object.freeze(['muscle','tendon','recovery']),
 rift:Object.freeze(['boundaries','orientation','anchor-theory'])
});
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const cap=(x,hi)=>Math.min(hi,Math.max(0,x));
function chance(p){
 const base={curious:66,steady:59,independent:51,reserved:39}[p.personality];
 if(!Number.isInteger(base)||!Number.isFinite(p.fatigue)||p.fatigue<0||p.fatigue>100)
  throw Error('Unverified original independent person choice condition');
 return base-(p.fatigue>=55?15:0);
}
function trainingSpec(system,target=TARGETS[system]){
 if(!Object.hasOwn(TARGETS,system)||
  (target!==TARGETS[system]&&!(system==='arcane'&&target==='circle1')))
  throw Error('Only original early discipline and First Circle are supported');
 const original=Disc.KEYS[system]?.tracks?.[target];
 if(!original||original.length!==2)throw Error('Missing original power-system training source');
 return {target,methods:METHODS[system],required:original[0],baseDC:original[1]};
}
// Candidate readiness uses actual successful essential work, not mere attendance.
function candidateReady(r){
 if(r?.target==='phase1')return r.points===100&&r.candidateFacets?.selfPerception===50000&&r.candidateFacets?.selfStability===50000&&r.successfulMethods?.length>=2;
 if(r?.target==='cycle1')return r.points===150&&r.candidateFacets?.muscle===75000&&r.candidateFacets?.tendon===75000&&['muscle','tendon'].every(k=>r.successfulMethods?.includes(k));
 if(r?.target==='sense')return r.points===50&&r.candidateFacets?.boundary===25000&&r.candidateFacets?.orientation===25000&&['boundaries','orientation'].every(k=>r.successfulMethods?.includes(k));
 const essential={core:'mana-attunement',circle1:'core-geometry'}[r?.target];
 return !!essential&&r.points===Disc.KEYS.arcane.tracks[r.target][0]&&
  Array.isArray(r.successfulMethods)&&r.successfulMethods.includes(essential)&&r.successfulMethods.length>=2;
}
function candidatePractice(s,p,record,method,check,day){
 const before=structuredClone(record.candidateSkill);
 const isSoul=record.target==='phase1',isBody=['cycle1','cycle2'].includes(record.target),isRift=record.target==='sense';
 const response=isRift?require('./rift-early-capability').response(s,record.target,method,Math.round(record.points*1000),check,record.candidateFacets,p.actorId):isBody?require('./body-early-capability').response(s,record.target,method,Math.round(record.points*1000),check,record.candidateFacets,p.actorId):isSoul?require('./soul-early-capability').response(s,record.target,method,Math.round(record.points*1000),check,record.candidateFacets,p.actorId):require('./arcane-early-capability').response(s,record.target,method,
  Math.round(record.points*1000),check,p.actorId);
 if(isSoul||isBody||isRift)record.candidateFacets=response.facets;
 E.applySkillPractice(record.candidateSkill,check.success?2:1,Math.floor(day/6));
 if(check.success&&!record.successfulMethods.includes(method))record.successfulMethods.push(method);
 return {candidateResponse:response,skillBefore:before,skillAfter:structuredClone(record.candidateSkill)};
}
function candidateFields(system){return {candidateSkill:{rank:0,xp:0},successfulMethods:[],...(system==='soul'?{candidateFacets:require('./soul-early-capability').empty()}:system==='body'?{candidateFacets:{muscle:0,tendon:0}}:system==='rift'?{candidateFacets:{boundary:0,orientation:0}}:{})};}
function candidateMeridianDay(p){
 return Math.max(p.meridianTraining?.lastAttemptDay??-1,p.meridianTraining?.sessions?.at(-1)?.source?.day??-1,
  p.originalMeridianLadder?.awakening?.lastAttemptDay??-1,
  ...['originalMeridianGates','originalMeridianSea','originalMeridianWeb','originalMeridianAdvanced'].map(k=>p[k]?.rests?.findLast(x=>x.source.origin==='candidate-independent-meridian-scoped-circulation-v1'&&x.source.offscreenOpportunity!==undefined)?.source.day??-1),
  p.originalMeridianGates?.sessions?.at(-1)?.source?.day??-1,p.originalMeridianSea?.lastAttemptDay??-1,p.originalMeridianWeb?.sessions?.at(-1)?.source?.day??-1,p.originalMeridianAdvanced?.sessions?.at(-1)?.source?.day??-1);
}
function candidateUsedDay(p){
 return Math.max(p.originalEarlyDisciplinePreparation?.soul?.soulRests?.findLast(x=>x.source.origin==='candidate-independent-retained-early-soul-perception-v1')?.source.day??-1,p.originalEarlyDisciplinePreparation?.arcane?.manaRests?.findLast(x=>['candidate-independent-arcane-structural-control-v1','source-earned-independent-original-basic-arcane-study-v1'].includes(x.source.origin))?.source.day??-1,candidateMeridianDay(p),...Object.values(p.originalEarlyDisciplinePreparation||{}).map(r=>r.lastAttemptDay??-1),p.originalArcaneCircleTwo?.lastAttemptDay??-1,p.originalArcaneMatrix?.lastAttemptDay??-1,...['originalArcaneHigherArchitecture','originalSoulHigherArchitecture'].map(k=>p[k]?.sessions?.findLast(x=>['source-earned-independent-original-higher-architecture-v1','candidate-independent-arcane-structural-control-v1','source-earned-independent-soul-ethical-application-v1'].includes(x.source.origin))?.source.day??-1),p.originalSoulHigherArchitecture?.sessions?.findLast(x=>x.source.kind==='perception'&&x.source.offscreenOpportunity!==undefined)?.source.day??-1,p.originalSoulThreadTwo?.lastAttemptDay??-1,p.originalSoulLatticeThree?.lastAttemptDay??-1,p.originalBodyCycleTwo?.lastAttemptDay??-1,p.originalBodyOrganCycleThree?.lastAttemptDay??-1,p.originalBodyNerveSenseFour?.lastAttemptDay??-1,p.originalBodyLivingPhysiques?.lastAttemptDay??-1,p.originalBodyLivingPhysiques?.expressions?.at(-1)?.source?.day??-1,p.originalRiftMeasuredSense?.lastPracticeDay??-1,p.originalRiftMeasuredSense?.applications?.at(-1)?.source?.day??-1,p.originalRiftExteriorAnchor?.lastPracticeDay??-1,p.originalRiftExteriorAnchor?.applications?.at(-1)?.source?.day??-1,p.originalRiftLocalSpatial?.sessions?.at(-1)?.source?.day??-1,p.originalRiftLocalSpatial?.transfers?.at(-1)?.source?.day??-1,p.originalRiftRealmJourney?.rows?.at(-1)?.source?.day??-1,p.originalRiftBoundaryDomains?.rows?.at(-1)?.source?.day??-1,p.candidateBoundedForceTasks?.at(-1)?.source?.day??-1,p.originalOriginPatternResearch?.lastAttemptDay??-1,p.originalOriginIntegrations?.lastAttemptDay??-1,p.originalHumanEvolution?.rows?.at(-1)?.source?.day??-1,...['originalArcaneCircleTwo','originalArcaneMatrix','originalArcaneHigherArchitecture'].map(k=>p[k]?.sessions?.findLast(x=>(x.source.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='qi-mana-coherence')||x.source.origin==='source-earned-independent-original-basic-arcane-study-v1')?.source.day??-1));
}
// A historical learned-page source only needs the authentic First Circle
// formation and its reserve history through that exact successful study.
// Keep the full skill timeline for earlier rank reconstruction; never
// recursively validate a future reciprocal manuscript lesson.
function verify(s,p,arcaneThrough=null,methodThrough=null){
 // A historical manuscript's author needs the exact successful native
 // practice prefix, not future reciprocal study or reserve history.
 const methodSystem=methodThrough===null?null:Object.keys(p?.originalEarlyDisciplinePreparation||{}).find(k=>p.originalEarlyDisciplinePreparation[k].sessions?.some(r=>r.seal===methodThrough&&r.source.origin===ORIGIN&&r.source.check?.success&&r.source.authoredMethod));
 if(methodThrough!==null&&(s.mechanicsVersion!==2||arcaneThrough!==null||!methodSystem))return false;
 if(arcaneThrough!==null&&(s.mechanicsVersion!==2||typeof arcaneThrough!=='string'||
  !p?.originalEarlyDisciplinePreparation?.arcane?.manaRests?.some(x=>x.seal===arcaneThrough&&
   x.source?.origin==='source-earned-independent-original-basic-arcane-study-v1'&&x.source.learned===true)))return false;
 if(!p?.originalEarlyDisciplinePreparation)return p?.originalArcaneCore===undefined&&
  p?.originalFirstPowerMilestones===undefined;
 const w=s.table?.realm,entries=p.originalEarlyDisciplinePreparation;
 if(!w||!p.actorId||!require('../world/emergent-people').verify(w,p)||
  !require('../world/person-mechanical-foundations').verify(w,p)||
  !entries||typeof entries!=='object'||Array.isArray(entries)||
  Object.keys(entries).some(x=>!Object.hasOwn(TARGETS,x)))return false;
 let shared=null;try{shared=s.mechanicsVersion===2?require('./independent-candidate-skills').timeline(p):null;}catch{return false;}
 const condition=require('./unified').currentNpcWoundCondition(s,p.actorId),
  body=condition?Combat.get(s,condition.combatantId):null;
 if(!body?.npcOrigin?.seal)return false;
 for(const [system,r] of Object.entries(entries)){
  if(methodSystem&&system!==methodSystem)continue;
  const candidate=s.mechanicsVersion===2;
  if(candidate&&!((system==='arcane'&&['core','circle1','circle-one-earned'].includes(r?.target))||(system==='soul'&&['phase1','earned-first-milestone'].includes(r?.target))||(system==='body'&&['cycle1','earned-first-milestone'].includes(r?.target))||(system==='rift'&&['sense','earned-first-milestone'].includes(r?.target))))return false;
  const replayRecord=candidate?{...candidateFields(system),points:0}:null;
  const spec=trainingSpec(system),track=Disc.KEYS[system];
  if(!r||r.origin!==ORIGIN||
    !(r.target===spec.target||
     (system==='arcane'&&['circle1','circle-one-earned'].includes(r.target))||
     (system!=='arcane'&&r.target==='earned-first-milestone'))||
    !Array.isArray(r.sessions)||r.sessions.length>480||
    !Number.isInteger(r.lastAttemptDay)||r.lastAttemptDay<0||
    !Number.isInteger(r.cooldownUntil)||r.cooldownUntil<0||
    !(candidate?Number.isFinite(r.points)&&r.points===Math.round(r.points*1000)/1000:Number.isInteger(r.points))||r.points<0||r.points>(system==='arcane'?Disc.KEYS.arcane.tracks.circle1[0]:spec.required)||
    !r.methods||typeof r.methods!=='object'||Array.isArray(r.methods))
   return false;
  let points=0,methods={},lastDay=-1,cooldown=0,previousEnd=0,
   ignited=false,coreSourceHash=null,circleOne=false,circleSourceHash=null,
   otherMilestone=false,
   otherSourceHash=null,otherEffect=null;
  const prior=[];
  const sessions=methodSystem?r.sessions.slice(0,r.sessions.findIndex(x=>x.seal===methodThrough)+1):r.sessions;
  if(candidate){const offscreen=sessions.filter(x=>x?.source?.offscreenOpportunity!==undefined).map(x=>x.source);
   if(offscreen.length&&!require('../world/independent-original-power-days').verifyEvidenceBatch(s,p,offscreen))return false;}
  for(const row of sessions){
   const q=row?.source,
    active=trainingSpec(system,system==='arcane'&&ignited?'circle1':spec.target);
   if(candidate&&q)replayRecord.candidateSkill=shared.before(require('./independent-candidate-skills').groups[system],q.startMinute);
   if(!q||row.seal!==hash(q)||
    ![ORIGIN,ARCANE_RITE,ARCANE_CIRCLE,FIRST_OTHER_RITE].includes(q.origin)||
    q.actorId!==p.actorId||q.system!==system||q.target!==active.target||
    q.individualOriginHash!==p.originHash||
    q.originalFoundationSeal!==p.mechanicalFoundation.seal||
    q.originalCombatEntrySeal!==body.npcOrigin.seal||
    !/^[a-f0-9]{64}$/.test(q.originalShiftHash||'')||
    !/^[a-f0-9]{64}$/.test(q.originalSceneHash||'')||
    !Number.isInteger(q.startMinute)||q.startMinute<previousEnd||
    !Number.isInteger(q.day)||q.day!==Math.floor(q.startMinute/1440)||
    q.day<=lastDay||q.startMinute>s.world.minutes||
    !Number.isInteger(q.rngBefore)||q.rngBefore<1||
    !Number.isInteger(q.rngAfter)||q.rngAfter<1||
    !Number.isInteger(q.choiceD100)||q.choiceD100<1||q.choiceD100>100||
    !Number.isInteger(q.choiceChance)||q.choiceChance<1||q.choiceChance>100||
    !['curious','steady','reserved','independent'].includes(q.personalityAtAttempt)||
    !Number.isInteger(q.fatigueAtAttempt)||q.fatigueAtAttempt<0||q.fatigueAtAttempt>100||
    q.choiceChance!==chance({personality:q.personalityAtAttempt,
     fatigue:q.fatigueAtAttempt})||
    q.pointsBefore!==points||q.cooldownBefore!==cooldown||
    (q.origin===ORIGIN&&q.noAutomaticStageOrTechnique!==true)||
    q.originalSkillRankBonus!==(candidate?2*replayRecord.candidateSkill.rank:0)||typeof q.accepted!=='boolean')
    return false;
   if(circleOne||otherMilestone||candidate&&q.origin===FIRST_OTHER_RITE&&!['soul','body','rift'].includes(system))return false;
   if(candidate&&q.offscreenOpportunity!==undefined&&q.startMinute+q.actualMinutes>s.world.minutes)return false;
   // Neither a successful original Core ignition nor a completed distinct
   // Soul/Body/Rift milestone may be followed by more same-target prep.
   // Ordinary off-screen life can only open an ORIGINAL check if its
   // independently chosen day is genuinely source-replayed. Nearby PC
   // presence is neither required nor falsely claimed for that history.
   if(q.gmSceneWitness!==undefined&&
    (q.offscreenOpportunity!==undefined||
     !Disc.disciplineSceneWitness(q.gmSceneWitness,p.actorId,system,active.target,
      q.origin===ORIGIN?'practice':'rite',q.startMinute)||
     q.originalSceneHash!==hash(q.gmSceneWitness)))return false;
   if(!candidate&&q.offscreenOpportunity!==undefined&&
    !require('../world/independent-original-power-days')
     .verifyEvidence(s,p,q))return false;
   if(candidate&&!require('./rift-early-capability').verifyNpcSnapshot(s,p,q))return false;
   const roller={rngState:q.rngBefore};
   if(q.origin===ARCANE_RITE){
    if(system!=='arcane'||ignited)return false;
    const rite=require('./independent-original-arcane-core').replay(
     s,p,q,roller,{points,methods,cooldown,body,priorSuccess:ignited,
      candidateSkill:replayRecord?.candidateSkill,successfulMethods:replayRecord?.successfulMethods});
    if(!rite)return false;
    points=rite.points;methods=rite.methods;cooldown=rite.cooldown;
    if(candidate&&(rite.ignited||q.outcome==='backlash')){replayRecord.successfulMethods=[];prior.length=0;}
    if(rite.ignited){ignited=true;coreSourceHash=rite.coreSourceHash;
     prior.length=0;}
    lastDay=q.day;previousEnd=q.startMinute+q.actualMinutes;
    continue;
   }
   if(q.origin===ARCANE_CIRCLE){
    if(system!=='arcane'||!ignited)return false;
    const rite=require('./independent-original-arcane-core').replayCircle(
     s,p,q,roller,{points,methods,cooldown,body,coreSourceHash,
      priorSuccess:circleOne,candidateSkill:replayRecord?.candidateSkill,successfulMethods:replayRecord?.successfulMethods});
    if(!rite)return false;
    points=rite.points;methods=rite.methods;cooldown=rite.cooldown;
    if(candidate&&(rite.formed||q.outcome==='backlash')){replayRecord.successfulMethods=[];prior.length=0;}
    if(rite.formed){circleOne=true;circleSourceHash=rite.circleSourceHash;}
    lastDay=q.day;previousEnd=q.startMinute+q.actualMinutes;
    continue;
   }
   if(q.origin===FIRST_OTHER_RITE){
    if(system==='arcane')return false;
    const rite=require('./independent-original-first-milestones').replay(
     s,p,q,roller,{points,methods,cooldown,body,priorSuccess:otherMilestone,candidateSkill:replayRecord?.candidateSkill,successfulMethods:replayRecord?.successfulMethods,candidateFacets:replayRecord?.candidateFacets});
    if(!rite)return false;
    points=rite.points;methods=rite.methods;cooldown=rite.cooldown;
    if(candidate&&(rite.attained||q.outcome==='backlash')){replayRecord.successfulMethods=[];replayRecord.candidateFacets=candidateFields(system).candidateFacets;prior.length=0;}
    if(rite.attained){
     otherMilestone=true;otherSourceHash=rite.ownerSourceHash;
     otherEffect=rite.effect;
    }
    lastDay=q.day;previousEnd=q.startMinute+q.actualMinutes;
    continue;
   }
   if(Core.die(roller,100)!==q.choiceD100||
    q.accepted!==(q.choiceD100<=q.choiceChance))return false;
   if(q.accepted){
    const authored=q.authoredMethod===undefined?null:candidate&&require('./cultivation-methods').selectIndependent(s,p,system,active.target,sessions.slice(0,sessions.indexOf(row)),q.methodNumber,q.startMinute,q.authoredMethod);
    if(q.authoredMethod!==undefined&&(!authored||JSON.stringify(authored)!==JSON.stringify(q.authoredMethod)))return false;
    if(q.day<cooldown||q.actualMinutes!==120||q.staminaCost!==1||
     !Number.isInteger(q.staminaBefore)||q.staminaBefore<1||
     !Number.isInteger(q.maxStaminaAtAttempt)||q.maxStaminaAtAttempt<1||
     q.staminaBefore>q.maxStaminaAtAttempt||
     q.staminaAfter!==q.staminaBefore-1||
     q.methodNumber!==Core.die(roller,active.methods.length)||
     q.method!==(authored?.method??active.methods[q.methodNumber-1])||!q.check||
     q.check.roll!==Core.die(roller,20)||
     !(candidate?Number.isFinite(q.check.earned):Number.isInteger(q.check.earned))||q.check.earned<0)
     return false;
    const expectedDC=Difficulty.disciplinePractice(s,{
     system,method:q.method,record:{target:active.target,methods},
     baseDC:active.baseDC,independent:true,short:true,
     originalPhysicalOwner:{stamina:q.staminaBefore,
      maxStamina:q.maxStaminaAtAttempt},originalTrainingWitnesses:prior
    }).dc;
    const attr=p.mechanicalFoundation.baselineAttributes[track.attribute],
     apt=Potential.bonus(p.mechanicalFoundation.unassessedPotential[
      Potential.METHODS[system][q.method]]),
     mod=Math.floor((attr-10)/2)+(candidate?2*replayRecord.candidateSkill.rank:apt),
     margin=q.check.roll+mod+Core.naturalAdjustment(q.check.roll)-expectedDC,
     degree=Core.degree(margin);
    let candidateProof=null;
    if(candidate){
     replayRecord.points=points;replayRecord.target=active.target;
     candidateProof=candidatePractice(s,p,replayRecord,q.method,Core.resolvedCheck(q.check.roll,mod,expectedDC),q.day);
     if(Object.keys(candidateProof).some(k=>JSON.stringify(q[k])!==JSON.stringify(candidateProof[k])))return false;
    }
    const earned=candidate?candidateProof.candidateResponse.correction/1000:Core.progress(degree)+(margin>=0?Math.max(0,apt):0);
    if(q.check.dc!==expectedDC||q.check.modifier!==mod||
     q.check.degree!==degree||q.check.success!==(margin>=0)||
     q.check.earned!==earned||
     q.pointsAfter!==(candidate?candidateProof.candidateResponse.next/1000:cap(points+earned,active.required)))return false;
    if(degree==='severe failure'){
     if(q.complicationRoll!==Core.die(roller,20)||
      q.cooldownUntil!==(q.complicationRoll<=5?q.day+6:cooldown)||
      q.originalPhysicalInjury!==(q.complicationRoll<=3||
       q.complicationRoll===14||q.complicationRoll===15))
      return false;
    }else if(q.complicationRoll!==null||q.originalPhysicalInjury!==false||
     q.cooldownUntil!==cooldown)return false;
    points=q.pointsAfter;methods[q.method]=(methods[q.method]||0)+1;
    prior.push({system,target:active.target,method:q.method,minutes:120,
     startMinute:q.startMinute,eventHash:row.seal});
   }else{
    if(q.authoredMethod!==undefined||candidate&&['candidateResponse','skillBefore','skillAfter'].some(k=>Object.hasOwn(q,k)))return false;
    if(q.actualMinutes!==5||q.staminaCost!==0||
     q.method!==null||q.methodNumber!==null||q.check!==null||
     q.complicationRoll!==null||q.originalPhysicalInjury!==false||
     q.staminaBefore!==null||q.staminaAfter!==null||
     q.maxStaminaAtAttempt!==null||q.cooldownUntil!==cooldown||
     q.pointsAfter!==points)return false;
   }
   if(roller.rngState!==q.rngAfter)return false;
   cooldown=q.cooldownUntil;lastDay=q.day;
   previousEnd=q.startMinute+q.actualMinutes;
   if(methodSystem&&row.seal===methodThrough)return q.origin===ORIGIN&&q.accepted===true&&q.check.success===true&&!!q.authoredMethod&&previousEnd<=s.world.minutes;
  }
  if(methodSystem)return false;
  if(candidate&&(JSON.stringify(r.candidateSkill)!==JSON.stringify(replayRecord.candidateSkill)||JSON.stringify(r.successfulMethods)!==JSON.stringify(replayRecord.successfulMethods)||JSON.stringify(r.candidateFacets)!==JSON.stringify(replayRecord.candidateFacets)))return false;
  if(r.sessions.length===0||r.lastAttemptDay!==lastDay||
   r.points!==points||r.cooldownUntil!==cooldown||
   r.target!==(circleOne?'circle-one-earned':ignited?'circle1':
    otherMilestone?'earned-first-milestone':spec.target)||
   JSON.stringify(r.methods)!==JSON.stringify(methods))
   return false;
  if(system!=='arcane'){
   const milestone=p.originalFirstPowerMilestones?.[system];
   if(otherMilestone){
    const expected={originalSourceHash:otherSourceHash,...otherEffect};
    if(candidate&&system==='soul'){
     const reserve=require('../world/independent-soul-night-reserve').replay(s,p,r);
     if(!reserve||reserve.maxReserve!==expected.maxSoulReserve)return false;
     expected.soulReserve=reserve.currentReserve;
    }
    if(JSON.stringify(milestone)!==JSON.stringify(expected))
     return false;
   }else if(milestone!==undefined||candidate&&r.soulRests!==undefined)return false;
  }
  if(system==='arcane'){
   if(ignited){
    const Build=require('./build'),owner=require('./independent-original-arcane-core'),
     profile=Build.arcaneProfile(circleOne?1:0),
     expected={coreIgnited:true,circles:circleOne?1:0,
      geometry:circleOne?owner.circleGeometry(p):'seeded core',
      structuredMana:profile.mana,originalSourceHash:coreSourceHash,
      noLearnedSpells:true};
    if(circleOne){expected.originalCircleOneSourceHash=circleSourceHash;
     expected.channels=profile.channels;expected.maxComplexity=profile.maxComplexity;}
    if(candidate){
     const history=arcaneThrough===null?r:{...r,manaRests:r.manaRests.slice(0,r.manaRests.findIndex(x=>x.seal===arcaneThrough)+1)};
     const reserve=require('../world/independent-arcane-night-mana').replay(s,p,history);
     if(!reserve||arcaneThrough!==null&&reserve.currentMana!==history.manaRests.at(-1).source.manaAfter)return false;
     expected.currentMana=reserve.currentMana;
    }
    const recorded=arcaneThrough===null?p.originalArcaneCore:{...p.originalArcaneCore,currentMana:expected.currentMana};
    if(JSON.stringify(recorded)!==JSON.stringify(expected))
     return false;
   }else if(p.originalArcaneCore!==undefined||candidate&&r.manaRests!==undefined)return false;
  }
 }
 if(!entries.arcane&&p.originalArcaneCore!==undefined)return false;
 const next=p.originalFirstPowerMilestones;
 if(next!==undefined){
  if(!next||Array.isArray(next)||typeof next!=='object'||
   Object.keys(next).length===0||
   Object.keys(next).some(x=>!['soul','body','rift'].includes(x)||
    !entries[x]||entries[x].target!=='earned-first-milestone'))
   return false;
 }
 return true;
}
function privateStatus(s,actorId){
 if(typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Original private actor identity required');
 const w=require('../world/simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId.slice('emergent:'.length)];
 if(!p||p.actorId!==actorId||!require('../world/emergent-people').verify(w,p)||
  !verify(s,p))throw Error('Unverified original NPC discipline preparation');
 return {actorId,privateToGM:true,
  originalOwner:'rules/disciplines.js',
  actualPreparations:Object.fromEntries(Object.entries(p.originalEarlyDisciplinePreparation||{})
   .map(([system,r])=>[system,{target:r.target,earnedPreparationPoints:r.points,
    genuineSessionCount:r.sessions.filter(x=>x.source.origin===ORIGIN&&x.source.accepted).length,
    realMilestoneAttemptCount:r.sessions.filter(x=>[ARCANE_RITE,FIRST_OTHER_RITE]
     .includes(x.source.origin)).length,
    distinctSourceMethods:Object.keys(r.methods).length,
    originalTrainingThreshold:trainingSpec(system,system==='arcane'&&
      r.target!=='core'?'circle1':TARGETS[system]).required,
    milestoneAwarded:(system==='arcane'&&
      ['circle1','circle-one-earned'].includes(r.target))||
      r.target==='earned-first-milestone',
    physicalAndEthicalMilestoneStillRequired:!['circle1','circle-one-earned'].includes(r.target)&&
      r.target!=='earned-first-milestone'}])),
  verifiedArcaneCoreIgnition:!!p.originalArcaneCore?.coreIgnited,
   verifiedArcaneFirstCircle:p.originalArcaneCore?.circles===1,
  originalSourceEarnedFirstMilestones:structuredClone(
   p.originalFirstPowerMilestones||{}),
  ...(s.mechanicsVersion===2?{historicalPredecessorReserveOnly:{arcane:!!p.originalArcaneCircleTwo,soul:!!p.originalSoulThreadTwo}}:{}),
  noArcaneCircleOrUnearnedOtherStageOrTechnique:p.originalArcaneCore?.circles!==1,
   noFreeSpellOrTechniqueByCircle:true};
}
function practice(s,{actorId,system,witnessIndex,...untrusted}={}){
 if(Object.keys(untrusted).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Original independent NPC practice accepts actorId and discipline only; no chosen method, result, dice or costs');
 const candidate=s.mechanicsVersion===2;
 if(candidate&&!['arcane','soul','body','rift'].includes(system))throw Error('Candidate independent discipline requires its versioned source owner');
 // An original already-made personal decision cannot be disguised as a new
 // attempt just because that decision itself inflicted a real wound.
 // Verify the stored original source FIRST, then enforce no reroll before
 // the shared current physical capability/presence gate.
 const preliminary=require('../world/simulation').peek(s)
  ?.emergentPeople?.people?.[actorId.slice('emergent:'.length)];
 const today=Math.floor(s.world.minutes/1440);
 const circle=candidate&&system==='arcane'&&preliminary?.originalArcaneCore?.circles===0;
 const spec=trainingSpec(system,circle?'circle1':TARGETS[system]);
 if(preliminary?.actorId===actorId){
  if(preliminary.originalEarlyDisciplinePreparation&&!verify(s,preliminary))
   throw Error('Original individual early discipline proof was altered');
  const history=preliminary.originalEarlyDisciplinePreparation||{};
  if(Object.values(history).some(r=>r.lastAttemptDay>=today)||
   preliminary.meridianTraining?.lastAttemptDay>=today||candidate&&candidateUsedDay(preliminary)>=today)
   throw Error('This original person already chose whether to train today');
 }
 const ctx=Disc.originalActorSessionContext(s,{actorId,system,target:spec.target,witnessIndex,action:'practice'}),
  {person:p,combatant:body,day,minute,presence:present,sceneWitness}=ctx;
 if(!verify(s,p))throw Error('Original individual early discipline proof was altered');
 if(p.originalArcaneCore?.coreIgnited&&system==='arcane'&&!circle)
  throw Error('The original individual has already earned their Mana Core; separate Circle I practice requires its own source owner');
 if(p.originalFirstPowerMilestones?.[system])
  throw Error('The original individual has completed this first power-system milestone; next stage needs a separate source owner');
 const records=p.originalEarlyDisciplinePreparation||{};
 if(Object.values(records).some(r=>r.lastAttemptDay>=day)||
  p.meridianTraining?.lastAttemptDay>=day||candidate&&candidateUsedDay(p)>=day)
  throw Error('This original person already chose whether to train today');
 const old=records[system];
 if(candidate?candidateReady(old):old?.points>=spec.required)
  throw Error('Original stage preparation complete; the distinct real milestone is still required');
 if(old&&day<old.cooldownUntil)
  throw Error('Existing original physical training cooldown has not finished');
 if(body.stamina<1||body.status!=='ok')
  throw Error('An original living person requires real available Stamina to practise');
 if(minute<8*60||minute+120>18*60)
  throw Error('A complete original 120-minute daylight practice window is required');
 const record=old||{origin:ORIGIN,target:spec.target,points:0,methods:{},
  sessions:[],lastAttemptDay:-1,cooldownUntil:0,...(candidate?candidateFields(system):{})};
 if(record.sessions.length>=480)
  throw Error('Original chronological training journal needs review');
 const pointsBefore=record.points,cooldownBefore=record.cooldownUntil;
 const start=s.world.minutes,initialRng=p.rngState,startingStamina=body.stamina,
  choiceChance=chance(p),choiceD100=Core.die(p,100),
  accepted=choiceD100<=choiceChance;
 if(candidate)record.candidateSkill=require('./independent-candidate-skills').at(p,system,start);
 const rankBonus=candidate?2*record.candidateSkill.rank:0;let candidateProof=null;
 const spatial=candidate&&system==='rift'&&accepted?require('./rift-early-capability').npcSnapshot(s,p,day):undefined;
 let method=null,methodNumber=null,check=null,complicationRoll=null,authoredMethod=null,
  injury=false,spent=0,minutes=5,cooldown=record.cooldownUntil;
 if(accepted){
  methodNumber=Core.die(p,spec.methods.length);
  authoredMethod=candidate?require('./cultivation-methods').selectIndependent(s,p,system,spec.target,record.sessions,methodNumber,start):null;
  method=authoredMethod?.method??spec.methods[methodNumber-1];
  const resetAt=candidate?record.sessions.findLastIndex(x=>['backlash','ignited'].includes(x.source.outcome)):-1;
  const prior=record.sessions.slice(resetAt+1).filter(x=>x.source.accepted&&(!candidate||x.source.origin===ORIGIN&&x.source.target===spec.target)).map(row=>({
   system,target:spec.target,method:row.source.method,
   minutes:120,startMinute:row.source.startMinute,eventHash:row.seal}));
  const dc=Difficulty.disciplinePractice(s,{system,method,record,
   baseDC:spec.baseDC,independent:true,short:true,
   originalPhysicalOwner:body,originalTrainingWitnesses:prior}).dc;
  const training=Disc.originalActorTrainingProfile(s,{
   actorId,system,target:spec.target,method});
  spent=1;minutes=120;body.stamina-=1;
  const actual=Core.check(s,{modifier:candidate?training.naturalModifier+rankBonus:training.modifier,dc,
   label:p.name+' independent '+system+' '+spec.target+' '+method,
   independentRngOwner:p,privateDisplay:true});
  if(candidate)candidateProof=candidatePractice(s,p,record,method,actual,day);
  const earned=candidate?candidateProof.candidateResponse.correction/1000:actual.progress+(actual.success?
   Math.max(0,training.potential.modifier):0);
  check={roll:actual.roll,modifier:actual.modifier,dc:actual.dc,
   degree:actual.degree,success:actual.success,earned};
  record.points=candidate?candidateProof.candidateResponse.next/1000:cap(record.points+earned,spec.required);
  record.methods[method]=(record.methods[method]||0)+1;
  if(actual.degree==='severe failure'){
   complicationRoll=Core.die(p,20);
   injury=complicationRoll<=3||complicationRoll===14||complicationRoll===15;
   if(injury)Combat.harm(s,body,2);
   if(complicationRoll<=5)cooldown=day+6;
  }
 }
 const proof={origin:ORIGIN,actorId,system,target:spec.target,
  individualOriginHash:p.originHash,
  originalFoundationSeal:p.mechanicalFoundation.seal,
  originalCombatEntrySeal:body.npcOrigin.seal,
  originalShiftHash:present.presence.hash,
  originalSceneHash:hash(sceneWitness||s.chatRuntime.scene),
  ...(sceneWitness?{gmSceneWitness:sceneWitness}:{}),
  day,startMinute:start,actualMinutes:minutes,
  rngBefore:initialRng,rngAfter:p.rngState,
  personalityAtAttempt:p.personality,fatigueAtAttempt:p.fatigue,
  choiceD100,choiceChance,accepted,
  method,methodNumber,check,complicationRoll,...(authoredMethod?{authoredMethod}:{}),
  originalPhysicalInjury:injury,
  staminaCost:spent,staminaBefore:accepted?startingStamina:null,
  maxStaminaAtAttempt:accepted?body.maxStamina:null,
  staminaAfter:accepted?startingStamina-spent:null,
  pointsBefore,pointsAfter:record.points,
  cooldownBefore,cooldownUntil:cooldown,
  originalSkillRankBonus:rankBonus,...(candidateProof||{}),...(spatial?{candidateSpatialSnapshot:spatial}:{}),noAutomaticStageOrTechnique:true};
 const row={source:proof,seal:hash(proof)};
 record.sessions.push(row);record.cooldownUntil=cooldown;
 record.lastAttemptDay=day;
 p.originalEarlyDisciplinePreparation={...records,[system]:record};
 if(!verify(s,p))
  throw Error('Original independent discipline preparation failed exact source replay');
 E.advance(s,minutes);W.finalizeTime(s,start);
 Core.event(s,'progress',accepted?
  p.name+' undertakes an independent '+system+' preparation session.':
  p.name+' chooses not to undertake '+system+' preparation today.',{
  origin:ORIGIN,actorId,system,accepted,sourceHash:row.seal,
  noRankManaCorePhaseCycleRiftStepOrTechniqueAwarded:true,
  privateTrainingNumbersNotDisclosed:true});
 return {actorId,system,independentChoice:accepted?'practised':'declined',
  elapsedMinutes:minutes,actualOriginalCheck:accepted,
  stageOrTechniqueEarned:false,privateProgressNotDisclosed:true};
}
module.exports={ORIGIN,TARGETS,METHODS,chance,hash,verify,privateStatus,practice,candidateReady,candidatePractice,candidateFields,candidateMeridianDay,candidateUsedDay};
