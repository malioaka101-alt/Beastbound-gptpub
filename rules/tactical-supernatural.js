'use strict';
// Verified learned basic strike in an isolated wilderness tactical encounter.
// Authored damage uses the original wound law: never infer N, J or maximum.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),H=require('./unified');
const T=4000000n,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !prose(d.currentLearnedTechniqueLineObservation)||!prose(d.actualLocalTargetAndResistanceObservation)||
  d.clearSupportedLocalTechniqueLine!==true||d.noInventedLongRangeOrDamageConversion!==true||
  d.contactSchedule!==undefined||d.obstruction!==undefined||d.containmentCalibration!==undefined||
  position.containment||p.status!=='ok'||b.status!=='ok')
  throw Error('An actual supported local supernatural technique line is required');
 const id=intent==='cast_spark'?'arcane_spark':intent==='qi_strike'?'qi_strike':null;
 if(!id||d.verifiedTechniqueId!==id||d.playerAction!==undefined||p.stamina<1)
  throw Error('One source-authenticated learned basic technique required');
 const ability=id==='arcane_spark'?require('./arcane-spark').attackProfile(s,id):
  require('./meridian-qi-strike').attackProfile(s,id);
 if(ability.techniqueId!==id||ability.nonlethal!==true||ability.offM!==0||!prose(ability.source)||
  (id==='arcane_spark'?(ability.manaCost!==2||ability.castingDC!==12||ability.damage!==6):
   (ability.qiCost!==3||ability.damage!==8)))
  throw Error('Original learned source, resource and wound budget changed');
 const Native=require('./tactical-native-visibility'),native=Native.preflight(s,decision,d);
 const enemyAction=native.chosen?native.action:decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
   decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach';
 const em=enemyAction==='retreat'?1000n:enemyAction==='approach'?-1000n:0n,
  bc=['strike','approach','retreat'].includes(enemyAction)?1:0,
  enemyReached=enemyAction==='strike'&&gap<=ba.reach;
 // This witnessed fixture has a bounded one-metre actual surface interface.
 // "Close" elsewhere requires its own genuinely verified range.
 if(gap<0n||gap+em/8n>1000n||gap+em<0n||separation+em>45000n||
  b.stamina<bc||Q.validate(physical.modelledBaseline.speed)<500n||
  Q.validate(physical.modelledBaseline.acceleration)<250n)
  throw Error('Actually reachable local technique and physical action required');
 const D=require('./situational-difficulty'),pContext=D.forActor(d,'player'),
  bContext=D.forActor(d,'opponent'),
  coverBonus=require('./tactical-cover').bonus(s),
  beastDC=D.derive(Math.min(100,p.defense+coverBonus),bContext).dc;
 const beforeMana=s.player.mana,beforeQi=s.player.qi,rngBefore=s.rngState;
 p.stamina--;b.stamina-=bc;
 // An already committed local animal contact is checked first; a later
 // supernatural wound never cancels that simultaneous independent response.
 const beastCheck=enemyReached?C.check(s,{modifier:b.attackModifier-Combat.penalty(b),
  dc:beastDC,label:'Independent nearby animal contact',risky:false,privateDisplay:true}):null;
 const coverBlock=require('./tactical-cover').interceptContact(s,{
  d,opponentCheck:beastCheck,uncoveredDC:D.derive(
   Math.min(100,p.defense),bContext).dc,transmitted:ba.transmitted});
 const nativeResult=native.chosen?Native.commit(s,native):null;
 if(id==='qi_strike')s.player.qi-=ability.qiCost;
 const spell=Combat.attack(s,{targetId:s.battle.enemyId,attackerId:'player',
  modifier:ability.modifier,damage:ability.damage,offM:ability.offM,nonlethal:true,
  ...(id==='arcane_spark'?{castingDC:ability.castingDC,manaCost:ability.manaCost}:{}),
  ...((nativeResult?native.visibilityContext:pContext)?{difficultyContext:nativeResult?native.visibilityContext:pContext}:{})});
 const hitPlayer=Combat.harm(s,p,beastCheck?.success?ba.steps:0,{
  nonlethal:decision.nonlethal,criticalContext:D.forActor(d,'playerCritical'),
  moraleContext:D.forActor(d,'playerMorale')});
 const hitBeast=spell.hit?(spell.wound??{result:'no effect',status:b.status}):Combat.harm(s,b,0);
 const spent=id==='arcane_spark'?beforeMana-s.player.mana:beforeQi-s.player.qi;
 if(!Number.isInteger(spent)||spent<0||spent>(id==='arcane_spark'?2:3))
  throw Error('Actual active power expense did not conserve');
 H.sync(s);
 const halted=p.status!=='ok'||b.status!=='ok',
  aftermath=halted?{playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
   dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 const condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 return {intent,decision,enemyAction,
  ...(coverBlock?{coverMaterialInterception:coverBlock}:{}),
  ...(nativeResult?{nativeAbility:nativeResult.internal,observedNativeAbility:nativeResult.public}:{}),
  learnedTechnique:{techniqueId:id,source:ability.source,originalAuthoredDamage:ability.damage,
   originalWoundLaw:true,noPhysicalForceOrImpactEnergyInferred:true,
   actualResource:id==='arcane_spark'?'mana':'qi',resourceSpent:spent,hit:spell.hit===true,fizzle:spell.fizzle??null},
  playerAction:{attempted:true,reachable:true,check:{roll:spell.roll,hit:spell.hit===true,
   ...(spell.fizzle?{fizzle:spell.fizzle}:{})},originalAttack:spell},
  beastAction:{attempted:enemyAction==='strike',reachable:enemyReached,check:beastCheck},
  supportedWork:{beast:ba.work,noPlayerMagicalImpactWorkInferred:true},
  transmitted:{player:beastCheck?.success?ba.transmitted:Q.make('impact-work','0'),beast:Q.make('impact-work','0')},
  outcomes:{player:hitPlayer,beast:hitBeast},playerCost:1,beastCost:bc,
  rngBefore,rngAfter:s.rngState,after:{player:condition(p),beast:condition(b)},
  position:{separation:Q.make('distance',separation+em),elapsed:Q.add(position.elapsed,Q.make('elapsed',T)),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:separation+em===extent,surfaceClearance:Q.make('distance',separation+em-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({resolve});
