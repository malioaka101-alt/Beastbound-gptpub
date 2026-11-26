'use strict';
// #177: a real independent Mana Core ignition by an already prepared,
// individually sourced human. PC and NPC use the ORIGINAL Arcane core law:
// 40 actual points / two original methods, base DC 12 + 2 rite + 3 alone,
// one original check, 180 minutes, original cooldown and severe Light wound.
// This grants no Circle, learned spell, casting formula, technique or bond.
const Crypto=require('node:crypto'),
 Core=require('./core'),Combat=require('./combat'),
 E=require('../engine'),World=require('./world'),
 Disc=require('./disciplines'),Build=require('./build'),
 Early=require('./independent-original-discipline-preparation'),
 Potential=require('./potential-mechanics');
const ORIGIN='original-source-independent-arcane-mana-core-ignition-v1';
const CIRCLE='source-earned-original-independent-arcane-first-circle-v1';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const chance=p=>{
 const c={curious:66,steady:59,independent:51,reserved:39}[p.personality];
 if(!Number.isInteger(c)||!Number.isInteger(p.fatigue)||p.fatigue<0||p.fatigue>100)
  throw Error('Original independent Arcane decision requires a genuine personality and fatigue');
 return c-(p.fatigue>=55?15:0);
};
const DC=()=>Disc.KEYS.arcane.tracks.core[1]+2+3;
const originalMana=()=>Build.arcaneProfile(0).mana;
// A first-circle pattern comes from this individual's original human
// foundation, not a claimed teacher, gifted formula or free spell.
const circleGeometry=p=>'individual first-circle mana channel '+p.originHash.slice(0,24);
function replay(s,p,q,roller,{points,methods,cooldown,body,priorSuccess,candidateSkill,successfulMethods}={}){
 const candidate=s.mechanicsVersion===2;
 if(candidate&&!Early.candidateReady({target:'core',points,successfulMethods}))return null;
 if(priorSuccess||
  q.origin!==ORIGIN||q.system!=='arcane'||q.target!=='core'||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
  q.originalFoundationSeal!==p.mechanicalFoundation.seal||
  q.originalCombatEntrySeal!==body.npcOrigin?.seal||
  !/^[a-f0-9]{64}$/.test(q.originalShiftHash||'')||
  !/^[a-f0-9]{64}$/.test(q.originalSceneHash||'')||
  q.noCircleSpellOrTechniqueGranted!==true||
  q.originalSkillRankBonus!==(candidate?2*candidateSkill.rank:0)||
  points!==Disc.KEYS.arcane.tracks.core[0]||
  Object.keys(methods).filter(k=>methods[k]>0).length<2||
  q.pointsBefore!==points||q.distinctMethodsBefore!==Object.keys(methods).length||
  q.cooldownBefore!==cooldown||q.day<cooldown||
  // This original source-owned rite is a real witnessed daylight three-hour
  // procedure, never a backdated midnight rite made from a forged receipt.
  !Number.isInteger(q.startMinute)||
  q.startMinute%1440<8*60||q.startMinute%1440+180>18*60||
  q.originalRiteDC!==DC()||
  q.originalPotentialDimension!==Potential.PRIMARY.arcane.core||
  q.originalPotentialBonus!==Potential.bonus(
   p.mechanicalFoundation.unassessedPotential[Potential.PRIMARY.arcane.core])||
  q.insightSpent!==0||q.feeTalons!==0||
  q.choiceChance!==chance({personality:q.personalityAtAttempt,fatigue:q.fatigueAtAttempt})||
  q.choiceD100!==Core.die(roller,100)||
  q.accepted!==(q.choiceD100<=q.choiceChance))
  return null;
 let expected,afterPoints=points,afterMethods={...methods},end=cooldown,ignited=false;
 if(!q.accepted){
  if(q.actualMinutes!==5||q.check!==null||
   q.outcome!=='declined'||q.cooldownUntil!==cooldown||
   q.structuredManaAfter!==null||q.geometryAfter!==null||
   q.originalPhysicalBacklash!==false||
   q.woundsBefore!==null||q.woundsAfter!==null)
   return null;
 }else{
  const natural=Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2),
   modifier=natural+(candidate?2*candidateSkill.rank:q.originalPotentialBonus),roll=Core.die(roller,20),
   margin=roll+modifier+Core.naturalAdjustment(roll)-DC(),
   degree=Core.degree(margin),successful=margin>=0;
  if(q.actualMinutes!==180||!q.check||q.check.roll!==roll||
   q.check.modifier!==modifier||q.check.dc!==DC()||
   q.check.success!==successful||q.check.degree!==degree||
   !Array.isArray(q.woundsBefore)||!Array.isArray(q.woundsAfter)||
   q.woundsBefore.length!==3||q.woundsAfter.length!==3||
   q.woundsBefore.some(x=>x!==0)||
   q.woundsAfter.some(x=>!Number.isInteger(x)||x<0))
   return null;
  if(successful){
   ignited=true;afterPoints=0;afterMethods={};
   expected='ignited';
   if(q.structuredManaAfter!==originalMana()||
    q.geometryAfter!=='seeded core'||
    q.originalPhysicalBacklash!==false||
    q.woundsBefore.some((x,i)=>x!==q.woundsAfter[i]))
    return null;
  }else if(degree==='setback'){
   end=q.day+12;expected='stalled';
  }else if(degree==='failure'){
   end=q.day+24;expected='stalled';
  }else{
   end=q.day+30;afterPoints=candidate?0:Math.floor(points*.75);if(candidate)afterMethods={};
   expected='backlash';
  }
  if(!successful){
   if(q.structuredManaAfter!==null||q.geometryAfter!==null||
    q.originalPhysicalBacklash!==(degree==='severe failure'))
    return null;
   // Only an actual severe failure may cause an original Light wound.
   // Its historical before/after is recorded by the Combat owner; ordinary
   // later healing must not retroactively delete this genuine consequence.
   if(degree==='severe failure'){
    // The original Combat.harm(s,human,2) on this uninjured, Medium human
    // resolves exactly one Light wound; no extra dice or invented category.
    if(q.woundsAfter[0]!==1||q.woundsAfter[1]!==0||
     q.woundsAfter[2]!==0)return null;
   }else if(q.woundsBefore.some((x,i)=>x!==q.woundsAfter[i]))
    return null;
  }
  if(JSON.stringify(q.hollowCrownFormation)!==JSON.stringify(ignited?(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcFormation(s,p,0):undefined):undefined))return null;
 if(q.outcome!==expected||q.cooldownUntil!==end)
   return null;
 }
 if(q.pointsAfter!==afterPoints||
  JSON.stringify(q.methodsAfter)!==JSON.stringify(afterMethods)||
  roller.rngState!==q.rngAfter)
  return null;
 return {points:afterPoints,methods:afterMethods,cooldown:end,
  ignited,coreSourceHash:ignited?hash(q):null};
}
// Canonical ORIGINAL Arcane Core is a single source-earned individual event,
// not a GM assignable circle or saved ordinary-study familiarity.
function practice(s,{actorId,witnessIndex,...untrusted}={}){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(untrusted).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Original independent Arcane rite accepts only an authentic actorId, never result, dice, stage, fee or consent');
 const w=require('../world/simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId.slice('emergent:'.length)],
  r=p?.originalEarlyDisciplinePreparation?.arcane,
  today=Math.floor(s.world.minutes/1440);
 if(!p||!Early.verify(s,p))
  throw Error('Original independent Arcane source or preparation has been altered');
 const circle=candidate&&p.originalArcaneCore?.coreIgnited===true;
 if(p.originalArcaneCore?.coreIgnited&&(!candidate||p.originalArcaneCore.circles!==0))
  throw Error('This person has already earned their original Arcane Mana Core');
 const target=circle?'circle1':'core',dc=Disc.KEYS.arcane.tracks[target][1]+5;
 const origin=circle?CIRCLE:ORIGIN;
 // The past original decision must not become a new opportunity just
 // because an actual failed rite reduced preparation or inflicted a wound.
 if(r?.lastAttemptDay>=today||
  p.meridianTraining?.lastAttemptDay>=today||candidate&&Early.candidateUsedDay(p)>=today||
  Object.values(p.originalEarlyDisciplinePreparation||{}).
   some(x=>x!==r&&x.lastAttemptDay>=today))
  throw Error('An independent original discipline or rite decision cannot be rerolled today');
 if(!r||r.target!==target||(candidate?!Early.candidateReady(r):r.points!==Disc.KEYS.arcane.tracks.core[0]||Object.keys(r.methods).filter(k=>r.methods[k]>0).length<2))
  throw Error(circle?'First Circle requires genuine geometric preparation and two successful methods':'Arcane Core ignition requires 40 genuine points and two distinct original methods');
 if(today<r.cooldownUntil)
  throw Error('Original Arcane tissue and energy recovery cooldown prevents an ignition attempt');
 if(r.sessions.length>=480)
  throw Error('Original source-owned Arcane training journal must be reconciled before a rite');
 const ctx=Disc.originalActorSessionContext(s,{
  actorId,system:'arcane',target,witnessIndex,action:'rite'}),
  {combatant:c,minute,presence:present,sceneWitness}=ctx;
 if(c.status!=='ok'||c.stamina<1||c.wounds.some(x=>x!==0))
  throw Error('The original Arcane rite requires a physically capable, uninjured practitioner');
 if(minute<8*60||minute+180>18*60)
  throw Error('A genuine uninterrupted three-hour daylight Arcane ignition is required');
 if(!sceneWitness&&!s.chatRuntime?.scene?.includes(p.name+(circle?' begins a prepared Arcane First Circle formation rite':' begins a prepared Arcane Mana Core ignition rite')))
  throw Error('Current scene must witness this particular person preparing the original Mana Core rite');
 const start=s.world.minutes,beforeRng=p.rngState,
  choiceChance=chance(p),choiceD100=Core.die(p,100),
  accepted=choiceD100<=choiceChance,
  training=Disc.originalActorTrainingProfile(s,{
   actorId,system:'arcane',target}),
  bodyWounds=[...c.wounds],
  methodsBefore={...r.methods},beforePoints=r.points,
  beforeCooldown=r.cooldownUntil;
 let check=null,outcome='declined',minutes=5,
  nextPoints=r.points,nextMethods=r.methods,cooldown=r.cooldownUntil,
  currentMana=null,geometry=null,injury=false,channels=null,maxComplexity=null;
 if(candidate)r.candidateSkill=require('./independent-candidate-skills').at(p,'arcane',start);
 const rankBonus=candidate?2*r.candidateSkill.rank:0,priorMana=candidate?(p.originalArcaneCore?.currentMana??0):null;
 if(accepted){
  minutes=180;
  const actual=Core.check(s,{modifier:candidate?training.naturalModifier+rankBonus:training.modifier,dc,
   label:p.name+' independently ignites an original Arcane Mana Core',
   independentRngOwner:p,privateDisplay:true});
  check={roll:actual.roll,modifier:actual.modifier,
   dc:actual.dc,degree:actual.degree,success:actual.success};
  if(actual.success){
   outcome=circle?'circle-formed':'ignited';currentMana=circle?Build.arcaneProfile(1).mana:originalMana();geometry=circle?circleGeometry(p):'seeded core';
   if(circle){const profile=Build.arcaneProfile(1);channels=profile.channels;maxComplexity=profile.maxComplexity;}
   nextPoints=0;nextMethods={};
  }else if(actual.degree==='setback'){
   outcome='stalled';cooldown=today+12;
  }else if(actual.degree==='failure'){
   outcome='stalled';cooldown=today+24;
  }else{
   outcome='backlash';cooldown=today+30;
   nextPoints=candidate?0:Math.floor(nextPoints*.75);if(candidate)nextMethods={};
   Combat.harm(s,c,2);injury=true;
  }
 }
 const source={origin,actorId,system:'arcane',target,
  individualOriginHash:p.originHash,
  originalFoundationSeal:p.mechanicalFoundation.seal,
  originalCombatEntrySeal:c.npcOrigin.seal,
  originalShiftHash:present.presence.hash,
  originalSceneHash:hash(sceneWitness||s.chatRuntime.scene),
  ...(sceneWitness?{gmSceneWitness:sceneWitness}:{}),
  startMinute:start,day:today,actualMinutes:minutes,
  rngBefore:beforeRng,rngAfter:p.rngState,
  personalityAtAttempt:p.personality,fatigueAtAttempt:p.fatigue,
  choiceD100,choiceChance,accepted,
  originalRiteDC:dc,originalSkillRankBonus:rankBonus,
  originalPotentialDimension:training.potential.dimension,
  originalPotentialBonus:training.potential.modifier,
  pointsBefore:beforePoints,distinctMethodsBefore:Object.keys(methodsBefore).length,
  pointsAfter:nextPoints,methodsAfter:{...nextMethods},
  cooldownBefore:beforeCooldown,cooldownUntil:cooldown,
  check,outcome,structuredManaAfter:currentMana,geometryAfter:geometry,
  ...(['ignited','circle-formed'].includes(outcome)&&(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9&&require('./arcane-hollow-crown').npcAnatomy(s,p))?{hollowCrownFormation:(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcFormation(s,p,circle?1:0):undefined)}:{}),
  originalPhysicalBacklash:injury,
  woundsBefore:accepted?bodyWounds:null,
  woundsAfter:accepted?[...c.wounds]:null,
  insightSpent:0,feeTalons:0,
  ...(circle?{noLearnedSpellOrTechniqueGranted:true,originalPriorCoreSourceHash:p.originalArcaneCore.originalSourceHash,channelsAfter:channels,maxComplexityAfter:maxComplexity}:{noCircleSpellOrTechniqueGranted:true})};
 r.sessions.push({source,seal:hash(source)});
 r.points=nextPoints;r.methods=nextMethods;r.cooldownUntil=cooldown;
 r.lastAttemptDay=today;
 if(candidate&&['ignited','circle-formed','backlash'].includes(outcome))r.successfulMethods=[];
 if(outcome==='circle-formed'){
  r.target='circle-one-earned';p.originalArcaneCore={coreIgnited:true,circles:1,geometry,structuredMana:currentMana,originalSourceHash:p.originalArcaneCore.originalSourceHash,noLearnedSpells:true,originalCircleOneSourceHash:hash(source),channels,maxComplexity};
 }else if(outcome==='ignited'){
  r.target='circle1';
  p.originalArcaneCore={coreIgnited:true,circles:0,
   geometry:'seeded core',structuredMana:currentMana,
   originalSourceHash:hash(source),noLearnedSpells:true};
 }
 if(candidate&&['ignited','circle-formed'].includes(outcome))p.originalArcaneCore.currentMana=priorMana;
 if(!Early.verify(s,p))
  throw Error('Original independent Arcane ignition failed complete source replay');
 E.advance(s,minutes);World.finalizeTime(s,start);
 Core.event(s,'progress',outcome==='declined'?
  p.name+' independently declines the prepared Arcane ignition rite.':
  outcome==='ignited'?
  p.name+' completes a genuine Arcane Mana Core ignition without constructing a Circle.':
  outcome==='circle-formed'?p.name+' completes a genuine First Circle without acquiring an unlearned spell.':
  p.name+' attempts an Arcane Mana Core ignition with genuine physical consequences.',{
   origin:ORIGIN,actorId,originalSourceHash:hash(source),
   privateOriginalDiceAndAptitude:true,observedOutcome:outcome,
   noFreeCircleOrSpell:true});
 return {actorId,independentChoice:accepted?'attempted':'declined',
  observedOutcome:outcome,
  verifiedOriginalCoreGMOnly:outcome==='ignited',
  playerKnownExactCore:false,elapsedMinutes:minutes,
  actualOriginalCheck:accepted,realBacklash:injury,
  ...(candidate?{noUnlearnedSpellOrTechniqueAwarded:true,verifiedFirstCircleGMOnly:outcome==='circle-formed'}:{noCircleSpellOrTechniqueAwarded:true})};
}

// Stage I First Circle uses the existing player breakthrough DC, Core
// progress/degree, body and aptitude after 100 genuine post-Core points and
// two distinct original methods. One source-verified voluntary decision,
// one die, exact physical backlash, no automatic learned spell.
function replayCircle(s,p,q,roller,{points,methods,cooldown,body,
 coreSourceHash,priorSuccess=false,candidateSkill,successfulMethods}={}){
 const candidate=s.mechanicsVersion===2;
 if(candidate&&!Early.candidateReady({target:'circle1',points,successfulMethods}))return null;
 const required=Disc.KEYS.arcane.tracks.circle1[0],
  dc=Disc.KEYS.arcane.tracks.circle1[1]+5,
  aptitude=Potential.bonus(p.mechanicalFoundation.unassessedPotential[
   Potential.PRIMARY.arcane.circle1]),
  next=Build.arcaneProfile(1);
 if(priorSuccess||!coreSourceHash||
  q.origin!==CIRCLE||q.system!=='arcane'||q.target!=='circle1'||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
  q.originalFoundationSeal!==p.mechanicalFoundation.seal||
  q.originalCombatEntrySeal!==body?.npcOrigin?.seal||
  q.originalPriorCoreSourceHash!==coreSourceHash||
  !/^[a-f0-9]{64}$/.test(q.originalShiftHash||'')||
  !/^[a-f0-9]{64}$/.test(q.originalSceneHash||'')||
  q.noLearnedSpellOrTechniqueGranted!==true||
  q.originalSkillRankBonus!==(candidate?2*candidateSkill.rank:0)||points!==required||
  Object.keys(methods).filter(k=>methods[k]>0).length<2||
  q.pointsBefore!==points||
  q.distinctMethodsBefore!==Object.keys(methods).length||
  q.cooldownBefore!==cooldown||q.day<cooldown||
  q.originalRiteDC!==dc||
  q.originalPotentialDimension!==Potential.PRIMARY.arcane.circle1||
  q.originalPotentialBonus!==aptitude||
  q.insightSpent!==0||q.feeTalons!==0||
  q.choiceChance!==chance({personality:q.personalityAtAttempt,
   fatigue:q.fatigueAtAttempt})||
  q.choiceD100!==Core.die(roller,100)||
  q.accepted!==(q.choiceD100<=q.choiceChance))
  return null;
 let progress=points,methodsAfter={...methods},
  end=cooldown,formed=false,outcome='declined';
 if(!q.accepted){
  if(q.actualMinutes!==5||q.check!==null||
   q.woundsBefore!==null||q.woundsAfter!==null||
   q.originalPhysicalBacklash!==false||
   q.structuredManaAfter!==null||q.geometryAfter!==null||
   q.channelsAfter!==null||q.maxComplexityAfter!==null)
   return null;
 }else{
  const mod=Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+
   (candidate?2*candidateSkill.rank:aptitude),roll=Core.die(roller,20),
   margin=roll+mod+Core.naturalAdjustment(roll)-dc,
   degree=Core.degree(margin),success=margin>=0;
  if(q.actualMinutes!==180||!q.check||
   q.check.roll!==roll||q.check.modifier!==mod||
   q.check.dc!==dc||q.check.success!==success||
   q.check.degree!==degree||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   q.woundsBefore.some(x=>x!==0)||
   !Array.isArray(q.woundsAfter)||q.woundsAfter.length!==3)
   return null;
  if(success){
   formed=true;outcome='circle-formed';progress=0;methodsAfter={};
   if(q.structuredManaAfter!==next.mana||
    q.geometryAfter!==circleGeometry(p)||
    q.channelsAfter!==next.channels||
    q.maxComplexityAfter!==next.maxComplexity||
    q.originalPhysicalBacklash!==false||
    q.woundsAfter.some(x=>x!==0))return null;
  }else{
   outcome=degree==='setback'||degree==='failure'?'stalled':'backlash';
   if(degree==='setback')end=q.day+12;
   else if(degree==='failure')end=q.day+24;
   else{end=q.day+30;progress=candidate?0:Math.floor(points*.75);if(candidate)methodsAfter={};}
   if(q.structuredManaAfter!==null||q.geometryAfter!==null||
    q.channelsAfter!==null||q.maxComplexityAfter!==null||
    q.originalPhysicalBacklash!==(degree==='severe failure')||
    JSON.stringify(q.woundsAfter)!==JSON.stringify(
     degree==='severe failure'?[1,0,0]:[0,0,0]))
    return null;
  }
 }
 if(JSON.stringify(q.hollowCrownFormation)!==JSON.stringify(formed?(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcFormation(s,p,1):undefined):undefined))return null;
 if(q.outcome!==outcome||q.cooldownUntil!==end||
  q.pointsAfter!==progress||
  JSON.stringify(q.methodsAfter)!==JSON.stringify(methodsAfter)||
  roller.rngState!==q.rngAfter)return null;
 return {points:progress,methods:methodsAfter,cooldown:end,
  formed,circleSourceHash:formed?hash(q):null};
}

module.exports={ORIGIN,CIRCLE,hash,chance,replay,replayCircle,circleGeometry,practice};
