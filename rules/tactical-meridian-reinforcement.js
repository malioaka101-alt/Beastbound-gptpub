'use strict';
// Candidate P4: one actually LEARNED 36-Gate defensive Qi form.
// Activation pays the source-profile 3 Qi. Maintaining it is an actual
// focused four-second action costing one real Stamina; its one original
// magnitude reduces at most ONE genuinely landed wound step, not raw
// joules or the independent opponent roll. It never stacks with Ward,
// another action, a different active form or free perpetual recovery.
// A wounded, incapacitated or exhausted body cannot retain the focus.
const Q=require('./typed-quantity'),C=require('./core'),
 Combat=require('./combat'),Health=require('./unified');
const ID='lower_gate_sustained_reinforcement',
 ORIGIN='source-learned-meridian-lower-gate-maintained-defense-v2',
 T=4000000n,actions=['reinforce_activate','reinforce_hold','reinforce_release'];
const FULL_ID='full_gate_sustained_reinforcement';
const WEB_ID='web_sustained_reinforcement',WEB_ALT_ID='web_alternate_sustained_reinforcement';
const PHYS_ID='physique_sustained_reinforcement',DOMAIN_ID='domain_sustained_reinforcement',
 isPhysique=id=>id===PHYS_ID,isDomain=id=>id===DOMAIN_ID,isTissue=id=>isPhysique(id)||isDomain(id);
const isWeb=id=>id===WEB_ID||id===WEB_ALT_ID,isDirected=id=>isWeb(id)||isTissue(id);
function spec(id){return id===ID?{magnitude:1,cost:3}:id===FULL_ID?{magnitude:2,cost:6}:isWeb(id)?{magnitude:3,cost:10}:isPhysique(id)?{magnitude:4,cost:15}:isDomain(id)?{magnitude:5,cost:22}:null;}
const matches=x=>!!spec(x?.techniqueId)&&x.magnitude===spec(x.techniqueId).magnitude&&x.qiSpent===spec(x.techniqueId).cost;
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const snapshot=p=>p?.candidateMeridianReinforcement?
 structuredClone(p.candidateMeridianReinforcement):null;
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,
 dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function restore(p,source){
 if(source!==null&&(!source||source.origin!==ORIGIN||
  !matches(source)||source.startedAt?.kind!=='elapsed'||
  source.keptUntil?.kind!=='elapsed'||
  Q.validate(source.keptUntil)<Q.validate(source.startedAt)||
  !Number.isInteger(source.maintainedActions)||
  source.maintainedActions<0||source.maintainedActions>32))
  throw Error('Source-owned maintained reinforcement snapshot required');
 if(source===null)delete p.candidateMeridianReinforcement;
 else p.candidateMeridianReinforcement=structuredClone(source);
}
function validHeld(p,elapsed){
 const x=p?.candidateMeridianReinforcement;
 if(!x||x.origin!==ORIGIN||!matches(x)||
  x.keptUntil?.kind!=='elapsed'||
  Q.validate(x.keptUntil)!==Q.validate(elapsed)||
  p.status!=='ok'||p.wounds.some(v=>v>0)||
  p.ward)
  throw Error('Real source-learned uninterrupted living Meridian defensive circulation must still be maintained');
 return x;
}
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !actions.includes(intent)||p.status!=='ok'||b.status!=='ok'||
  p.ward||position.containment||p.wounds.some(v=>v>0)||
  p.stamina<0||!prose(d.currentLearnedTechniqueLineObservation)||
  !prose(d.actualLocalTargetAndResistanceObservation)||
  !prose(d.currentPressureAndBodyToleranceObservation)||
  !spec(d.verifiedTechniqueId)||
  d.noInventedLongRangeOrDamageConversion!==true||
  d.contactSchedule!==undefined||d.obstruction!==undefined||
  d.containmentCalibration!==undefined||d.playerAction!==undefined||
  d.materialTechniqueTarget!==undefined||
  d.physicalCoverInterception!==undefined||
  d.partnerInterpositionWitness!==undefined)
  throw Error('Only a real current learned individual sustained circulation and independent attack line qualify');
 const activate=intent==='reinforce_activate',
  hold=intent==='reinforce_hold',
  release=intent==='reinforce_release',
  current=activate?null:validHeld(p,position.elapsed);
 if(activate&&snapshot(p))throw Error('Already active Meridian reinforcement may not be stacked or reset for free');
 const id=d.verifiedTechniqueId,selected=spec(id),
  original=require('./meridian-sustained-reinforcement'),
  owner=id===ID?original:id===FULL_ID?original.full:original.forTechnique(id),
  profile=activate?owner.combatProfile(s):null,
  start=Q.validate(position.elapsed),end=start+T,
  mana=s.player.mana,qi=s.player.qi,oldRng=s.rngState;
 if(activate&&(profile.magnitude!==selected.magnitude||profile.qiCost!==selected.cost||
  p.stamina<1||s.player.qi<profile.qiCost)||
  hold&&p.stamina<1)
  throw Error('Actual original ongoing Qi circulation cost or physical effort is unavailable');
 if(current&&!activate&&
  (current.techniqueId!==id||!current.gateSourceHash||current.maintainedActions>=32&&(!isDirected(id)||!release)))
  throw Error('Previously maintained real Meridian source or current tactical interval is exhausted');
 const tissue=isTissue(id),web=isDirected(id),webProof=web?owner.verifyAt(s,s.world.minutes):null;
 if(web&&(d.webCircuitSourceHash!==webProof.sourceHash||!prose(d.actualCurrentDirectedWebFlowObservation)||
  d.noAutomaticReroutingInjuryRepairOrSecondTechnique!==true||current&&current.gateSourceHash!==webProof.sourceHash||
  !release&&s.player.meridian.stability<60))
  throw Error('Current learned directed Web circuit and actual pressure tolerance required');
 if(d.intentGuardResponse!==undefined&&(!activate||!isWeb(id)||![6,7,8,9].includes(s.player.meridian.stage)))throw Error('Living Intent response only supports one actual Web activation');
 const responseProof=d.intentGuardResponse!==undefined?require('./meridian-intent-response').verifyAt(s,id,s.world.minutes):null;
 const Native=require('./tactical-native-visibility'),
  native=Native.preflight(s,decision,d),
  plan=native.chosen?native.action:
   decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
   decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach',
  em=plan==='retreat'?1000n:plan==='approach'?-1000n:0n,
  beastCost=['strike','approach','retreat'].includes(plan)?1:0,
  reached=plan==='strike'&&gap<=ba.reach;
 if(gap<0n||gap+em<0n||separation+em>45000n||
  b.stamina<beastCost||
  Q.validate(physical.modelledBaseline.speed)<500n||
  Q.validate(physical.modelledBaseline.acceleration)<250n)
  throw Error('Original independent beast position or present physical body does not support this maintained Qi action');
 const intentResponse=responseProof?require('./meridian-intent-response').evaluate(d.intentGuardResponse,responseProof,{plan,reached,native:!!native.chosen}):null;
 const tissueDelivery=tissue?require('./meridian-physique-delivery').defence(d,webProof.root.tissueDelivery,{reached,native:!!native.chosen}):null;
 if(!tissue&&d.tissueDeliveryRootHash!==undefined)throw Error('Tissue delivery requires its independently learned integrated form');
 const D=require('./situational-difficulty'),
  beastDC=D.derive(Math.min(100,p.defense+
   require('./tactical-cover').bonus(s)),D.forActor(d,'opponent')).dc;
 b.stamina-=beastCost;
 const enemy=reached?C.check(s,{
  modifier:b.attackModifier-Combat.penalty(b),
  dc:beastDC,label:'Independent original animal contact during actual sustained Qi practice',
  risky:false,privateDisplay:true}):null;
 const nativeResult=native.chosen?Native.commit(s,native):null;
 const beforeCondition=body(p);
 // Pay Web effort before contact so a Strain cannot drive Stamina below zero.
 if(web&&(activate||hold))p.stamina--;
 // Ordinary activation does not retroactively cancel a committed hit.
 // Only an independently mastered, timely witnessed Stage VI cue can
 // establish that same paid defence earlier within the original interval.
 const actuallyReached=enemy?.success===true,
  originalSteps=actuallyReached?ba.steps:0,
  prevented=(hold||intentResponse?.early===true)&&actuallyReached&&(!tissue||tissueDelivery.matched)?Math.min(selected.magnitude,originalSteps):0,
  playerResult=Combat.harm(s,p,Math.max(0,originalSteps-prevented),{
   nonlethal:decision.nonlethal,
   criticalContext:D.forActor(d,'playerCritical'),
   moraleContext:D.forActor(d,'playerMorale')});
 if(activate){
  if(!web)p.stamina--;
  s.player.qi-=selected.cost;
  if(p.status==='ok'&&!p.wounds.some(v=>v>0)&&(!web||p.stamina>0))
   p.candidateMeridianReinforcement={origin:ORIGIN,techniqueId:id,
    magnitude:selected.magnitude,qiSpent:selected.cost,gateSourceHash:profile.sourceHash,
    learnedAtMinute:profile.learnedAtMinute,
    startedAt:Q.make('elapsed',end),keptUntil:Q.make('elapsed',end),
    maintainedActions:0,
    noWardOrExtraAttack:true,noAutomaticJoulesOrImmunity:true};
 }else if(hold){
  if(!web)p.stamina--;
  if(p.status==='ok'&&!p.wounds.some(v=>v>0)&&(!web||p.stamina>0)){
   p.candidateMeridianReinforcement={
    ...current,keptUntil:Q.make('elapsed',end),
    maintainedActions:current.maintainedActions+1};
  }else delete p.candidateMeridianReinforcement;
 }else delete p.candidateMeridianReinforcement;
 // An interrupted activation/hold is not a free retry. The already
 // committed Qi, Stamina and independent contact remain authoritative.
 const afterState=snapshot(p);
 if(mana!==s.player.mana||qi-s.player.qi!==(activate?selected.cost:0))
  throw Error('Sustained Meridian reinforcement must conserve exact original Qi and untouched Mana');
 Health.sync(s);
 const stopped=p.status!=='ok'||b.status!=='ok',
  aftermath=stopped?{
   playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
   dangerCleared:false,noAutomaticDeathOrLoot:true,
   noAutomaticTreatment:true}:null;
 return {intent,decision,enemyAction:plan,
  ...(nativeResult?{nativeAbility:nativeResult.internal,
   observedNativeAbility:nativeResult.public}:{}),
  maintainedMeridian:{
   origin:ORIGIN,action:intent,techniqueId:id,
   gateSourceHash:activate?profile.sourceHash:current.gateSourceHash,
   initialState:current?structuredClone(current):null,
   ...(web?{webCircuitSourceHash:webProof.sourceHash,webLearnedMinute:webProof.learnedAtMinute}:{}),
   ...(intentResponse?{intentResponse}:{}),
   ...(tissueDelivery?{tissueDelivery}:{}),
   afterState,qiSpent:activate?selected.cost:0,
   actualOriginalIndependentContact:actuallyReached,
   originalPhysicalWoundSteps:originalSteps,
   genuinelyPreventedSteps:prevented,
   noWardStepsOrExtraHit:true,
   noMaterialForceFromAuthoredWoundDamage:true,
   concentrationEndsIfActualWoundedOrUnable:true},
  learnedTechnique:{techniqueId:id,actualResource:'qi',
   resourceSpent:activate?selected.cost:0,
   noPhysicalForceOrImpactEnergyInferred:true,
   noActiveQiStrikeDamage:true},
  playerAction:{attempted:true,reachable:true,check:null},
  beastAction:{attempted:plan==='strike',reachable:reached,check:enemy},
  supportedWork:{beast:ba.work,noMagicalImpactWorkConjured:true},
  transmitted:{player:actuallyReached?ba.transmitted:
   Q.make('impact-work','0'),beast:Q.make('impact-work','0')},
  outcomes:{player:playerResult,beast:Combat.harm(s,b,0)},
  playerCost:activate||hold?1:0,beastCost,
  rngBefore:oldRng,rngAfter:s.rngState,after:{
   player:body(p),beast:body(b)},
  position:{separation:Q.make('distance',separation+em),
   elapsed:Q.make('elapsed',end),extent:Q.make('distance',extent),
   ended:false,steps:index,contactEstablished:separation+em===extent,
   surfaceClearance:Q.make('distance',separation+em-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:null,
  noFuturePursuitGuarantee:true};
}

// Archive replays the original one-action state transitions. This is not
// a second RNG or treatment owner; it validates the original source
// commitment after the proper tactical real-body simulation has resolved.
function archivedStep(previous,row){
 const r=row?.source,m=r?.result?.maintainedMeridian,
  intent=r?.intent,actual=actions.includes(intent),selected=spec(m?.techniqueId);
 if(!actual){
  if(m!==undefined||previous!==null)
   throw Error('A maintained living Meridian defense cannot persist through an unrelated free action');
  return null;
 }
 if(!m||m.origin!==ORIGIN||m.action!==intent||!selected||
  (m.techniqueId===FULL_ID||isDirected(m.techniqueId))&&r.witness?.details?.verifiedTechniqueId!==m.techniqueId||
  isDirected(m.techniqueId)&&(m.webCircuitSourceHash!==m.gateSourceHash||r.witness?.details?.webCircuitSourceHash!==m.gateSourceHash||
    !Number.isInteger(m.webLearnedMinute)||!prose(r.witness?.details?.actualCurrentDirectedWebFlowObservation)||
    r.witness?.details?.noAutomaticReroutingInjuryRepairOrSecondTechnique!==true||m.afterState&&m.afterState.learnedAtMinute!==m.webLearnedMinute)||
  (m.intentResponse!==undefined||r.witness?.details?.intentGuardResponse!==undefined)&&
   (intent!=='reinforce_activate'||!isWeb(m.techniqueId)||!m.intentResponse||!r.witness?.details?.intentGuardResponse||
    m.intentResponse.noAdditionalActionOrEnergy!==true||m.intentResponse.techniqueId!==m.techniqueId||typeof m.intentResponse.early!=='boolean')||
  (isTissue(m.techniqueId)?(!m.tissueDelivery||typeof m.tissueDelivery.matched!=='boolean'||m.tissueDelivery.noWholeBodyOrForceConversion!==true):m.tissueDelivery!==undefined)||
  m.noWardStepsOrExtraHit!==true||
  m.noMaterialForceFromAuthoredWoundDamage!==true||
  m.concentrationEndsIfActualWoundedOrUnable!==true||
  !/^[a-f0-9]{64}$/.test(m.gateSourceHash||'')||
  m.qiSpent!==(intent==='reinforce_activate'?selected.cost:0)||
  r.result.learnedTechnique?.techniqueId!==m.techniqueId||
  r.result.learnedTechnique?.actualResource!=='qi'||
  r.result.learnedTechnique.resourceSpent!==m.qiSpent||
  r.result.playerCost!==(intent==='reinforce_release'?0:1)||
  !Number.isInteger(m.originalPhysicalWoundSteps)||
  m.originalPhysicalWoundSteps<0||
  !Number.isInteger(m.genuinelyPreventedSteps)||
  m.genuinelyPreventedSteps<0||m.genuinelyPreventedSteps>selected.magnitude||
  m.actualOriginalIndependentContact!==
   (r.result.beastAction?.check?.success===true)||
  m.genuinelyPreventedSteps!==
   ((intent==='reinforce_hold'||m.intentResponse?.early===true)&&m.actualOriginalIndependentContact&&(!isTissue(m.techniqueId)||m.tissueDelivery.matched)?
    Math.min(selected.magnitude,m.originalPhysicalWoundSteps):0)||
  m.afterState!==null&&
   (m.afterState?.origin!==ORIGIN||m.afterState.techniqueId!==m.techniqueId||!matches(m.afterState)||
    m.afterState.gateSourceHash!==m.gateSourceHash||
    m.afterState.noWardOrExtraAttack!==true||
    m.afterState.noAutomaticJoulesOrImmunity!==true))
  throw Error('Unverified original 36-Gate sustained defense action and physical contact');
 if(intent==='reinforce_activate'){
  if(previous!==null||m.initialState!==null||
   m.afterState!==null&&
    (m.afterState.maintainedActions!==0||
     !m.afterState.startedAt||!m.afterState.keptUntil||
     Q.validate(m.afterState.startedAt)!==
      Q.validate(r.result.position.elapsed)||
     Q.validate(m.afterState.keptUntil)!==
      Q.validate(r.result.position.elapsed)))
   throw Error('Archived original sustained Qi activation cannot stack or start before its real action');
 }else{
  if(!previous||JSON.stringify(previous)!==JSON.stringify(m.initialState)||
   previous.techniqueId!==m.techniqueId||previous.gateSourceHash!==m.gateSourceHash||
   Q.validate(previous.keptUntil)!==
    Q.validate(r.witness?.details?.elapsed))
   throw Error('A real preceding continuously maintained original Gate-36 state is required');
  if(intent==='reinforce_release'){
   if(m.afterState!==null||m.genuinelyPreventedSteps!==0)
    throw Error('Original voluntary release is not another hidden defensive hit');
  }else if(m.afterState&&
   (m.afterState.maintainedActions!==previous.maintainedActions+1||
    Q.validate(m.afterState.startedAt)!==Q.validate(previous.startedAt)||
    Q.validate(m.afterState.keptUntil)!==
     Q.validate(r.result.position.elapsed)))
   throw Error('A maintained technique cannot extend its own duration or skip upkeep');
 }
 if(m.afterState!==null&&
  (r.result.after.player.status!=='ok'||
   r.result.after.player.wounds.some(x=>x>0)||isDirected(m.techniqueId)&&r.result.after.player.stamina<=0))
  throw Error('Original pressure focus cannot remain on a body already injured or out of action');
 return m.afterState?structuredClone(m.afterState):null;
}

module.exports=Object.freeze({ID,FULL_ID,WEB_ID,WEB_ALT_ID,PHYS_ID,DOMAIN_ID,isWeb,isPhysique,isDomain,isTissue,isDirected,ORIGIN,actions,snapshot,restore,validHeld,resolve,archivedStep});
