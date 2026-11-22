'use strict';
// One text-RPG combat exchange: a player intent and an independently committed
// NPC/beast plan are resolved together, never after the GM sees a favourable die.
const Crypto=require('node:crypto');
const E=require('../engine.js'), C=require('./core'), H=require('./unified'), Combat=require('./combat'), Agency=require('./combat-agency'), PlayerAttack=require('./player-combat-action'), WeaponIntent=require('./specialist-weapon-intent'), Spark=require('./arcane-spark'), QiStrike=require('./meridian-qi-strike'), ArcaneWard=require('./arcane-ward'),DualArcane=require('./arcane-dual-channel'),Creation=require('./creation-design'),Aspect=require('./personal-aspect');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
// A measured starting separation belongs to the ORIGINAL lived wildlife
// encounter, not a caller-selected arena grid. Keep the first observation
// for an honest GM scene; later rounds have no invented exact metre count.
function originalSpace(s,beastId){
 const distance=s.encounter?.distanceMetres;
 if(distance===undefined)return null; // Older saved encounters have no reading.
 if(!Number.isInteger(distance)||distance<2||distance>17)
  throw Error('Encounter separation must have the original engine-measured range');
 const source=[...(s.log||[])].reverse().find(e=>e.type==='encounter'&&
  e.details?.origin==='engine-local-wildlife-encounter'&&
  e.details.beastId===beastId&&e.details.location===s.world.location);
 if(!source||source.details.distanceMetres!==distance||
  source.details.species!==s.beasts?.[beastId]?.species)
  throw Error('A measured combat distance requires its original local encounter observation');
 return {origin:'original-engine-wildlife-encounter-distance',
  beastId,location:s.world.location,distanceMetres:distance,
  sourceEvent:structuredClone(source),sourceEventHash:hash(source)};
}
function inspectSpace(s,fight){
 const x=fight.originalSpace;
 if(x===undefined)return null; // Existing combat saves continue unchanged.
 const e=x?.sourceEvent;
 if(!x||x.origin!=='original-engine-wildlife-encounter-distance'||
  x.beastId!==fight.beastId||x.location!==s.world.location||
  !Number.isInteger(x.distanceMetres)||x.distanceMetres<2||
  x.distanceMetres>17||x.sourceEventHash!==hash(e)||
  e?.type!=='encounter'||e.details?.origin!=='engine-local-wildlife-encounter'||
  e.details.beastId!==x.beastId||e.details.location!==x.location||
  e.details.distanceMetres!==x.distanceMetres||
  e.details.species!==s.beasts?.[x.beastId]?.species)
  throw Error('The original encounter separation or place was altered');
 const matching=(s.log||[]).filter(a=>a.type==='encounter'&&
  a.details?.origin==='engine-local-wildlife-encounter'&&
  a.details.beastId===x.beastId&&a.details.location===x.location);
 // A real beast may be re-encountered at the same site. Older true
 // sightings are not tampering with the most recent original observation.
 const latest=matching.at(-1);
 if((latest&&hash(latest)!==x.sourceEventHash)||
  (!latest&&(s.log||[]).length<90))
  throw Error('The original observed encounter range no longer matches the actual scene');
 return x;
}
const COVER=Object.freeze({
 forest:{kind:'copperwood trunks',source:'Engine-established copperwood trunks in Copperwood Verge'},
 ruins:{kind:'ward-stone masonry',source:'Engine-established ward-stone masonry at Riftglass Outpost'}
});
function supportedCover(s){
 const loc=E.LOCATIONS[s.world?.location]||require('../world/lived-places').location(s);
 if(!loc)return null;
 const cover=COVER[loc.biome];
 return cover?{kind:cover.kind,source:cover.source,
  location:s.world.location,terrain:loc.biome}:null;
}
function inspectCover(s,fight){
 const loc=E.LOCATIONS[s.world?.location]||require('../world/lived-places').location(s);
 if(!loc||fight.terrain!==loc.biome)
  throw Error('Combat terrain no longer matches the independently established local scene');
 const held=fight.playerCover;
 if(held==null)return null;
 const verified=COVER[loc.biome];
 if(!verified||typeof held!=='object'||Array.isArray(held)||
   Object.keys(held).some(x=>!['kind','source','location','terrain','establishedRound','materialLink'].includes(x))||
   (held.materialLink!==undefined&&
    !require('./tactical-cover').verifiedMaterialLink(s,held.materialLink))||
   held.kind!==verified.kind||held.source!==verified.source||
   held.location!==s.world.location||held.terrain!==loc.biome||
   !Number.isInteger(held.establishedRound)||held.establishedRound<1||
   held.establishedRound>=fight.round)
  throw Error('Cover must be a previously occupied, source-established obstacle in the actual combat terrain');
 return held;
}
// Authentic initial separation, not yet a trajectory, range to contact,
 // line of sight, arena boundary or measured enemy output. Later P3
 // exchanges will own geometry updates; never fall back to v1 damage.
function tacticalOpening(s,fight,space){
 const Q=require('./typed-quantity'),x=fight.tacticalOpening,q=x?.source;
 if(s.mechanicsVersion!==2||fight.mode!=='tactical-v2'||!space||!q||
  x.seal!==hash(q)||q.origin!=='candidate-tactical-encounter-opening-v2'||
  q.beastId!==fight.beastId||fight.enemyId!=='beast:'+fight.beastId||q.location!==s.world.location||q.started!==s.world.minutes||fight.startedAt!==E.clock(s)||
  q.originalSpaceHash!==hash(space)||q.actorId!==s.player.capabilityProfile.grouped.source.actorId||
  q.playerStructureSignature!==require('./player-bounded-physical-task').signatureAt(s,q.started).signature||
  JSON.stringify(q.separation)!==JSON.stringify(Q.make('distance',BigInt(space.distanceMetres)*1000n))||
  q.elapsed!== '0'||q.lineOfSight!==null||q.contactEstablished!==false||JSON.stringify(q.equippedMundaneSource??null)!==JSON.stringify(require('./tactical-actions').weaponSource(s)))
  throw Error('Unverified original tactical opening geometry');
 const {a,stats,behavior}=require('./combat-provenance').assessed(s,fight.beastId,{allowUsed:true});
 if(!a.used||a.usedAtMinute!==q.started||JSON.stringify(fight.enemyBehavior)!==JSON.stringify(behavior)||q.assessmentSeal!==hash({stats,behavior,source:a.source,worldMinute:a.worldMinute,...(a.nativeTechnique?{nativeTechnique:a.nativeTechnique}:{})}))
  throw Error('Unverified original tactical opening assessment');
 const Actions=require('./tactical-actions'),base=Actions.project(s),motion=require('./tactical-movement').read(base,q),actionPosition=Actions.read(s,base,motion);
 return {mode:'tactical-v2',separation:actionPosition?.separation??motion.separation,elapsed:actionPosition?.elapsed??(motion.impact?.postMotion?Q.add(motion.elapsed,motion.impact.postMotion.elapsed):motion.elapsed),actionPosition,
  contactEstablished:actionPosition?.steps?actionPosition.contactEstablished:motion.closeRange?.contactEstablished??false,lineOfSight:'not independently established',exchangeAvailable:false,mundaneActionAvailable:!!actionPosition&&!actionPosition.ended&&!actionPosition.aftermath,
  movementOpportunityAvailable:!fight.tacticalActions&&motion.steps<14&&!motion.pending&&!motion.closeRange,movementSteps:motion.steps,pendingContact:motion.pending,closeRange:motion.closeRange,
  impact:motion.impact?{transmissionResolved:true,postContactMotionResolved:!!motion.impact.postMotion,
   sharedVelocity:motion.impact.postMotion?.sharedVelocity??motion.impact.sharedVelocity,
   initialSharedVelocity:motion.impact.sharedVelocity,playerEffect:motion.impact.outcomes.player.result,beastEffect:motion.impact.outcomes.beast.result,
   ...(motion.impact.postMotion?{postMotion:motion.impact.postMotion}:{})}:null};
}
function sceneStatus(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Combat scene status is a read-only view; no caller-selected cover or enemy plans');
 const fight=s.battle,loc=E.LOCATIONS[s.world?.location]||require('../world/lived-places').location(s);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-arena-v2')return require('./tactical-arena').status(s);
 if(!fight)return {active:false,location:loc?.name||'Unknown'};
 const held=inspectCover(s,fight),space=inspectSpace(s,fight);
 const opening=fight.mode==='tactical-v2'?tacticalOpening(s,fight,space):null;
 return {active:true,round:fight.round,location:loc.name,terrain:fight.terrain,...(opening?{tactical:opening}:{}),
   cover:held?.kind||null,
   coverBonus:held?(fight.mode==='tactical-v2'?
    require('./tactical-cover').bonus(s):2):0,
   ...(held?.materialLink?{
    observedCoverIntegrity:(()=>{
     const rec=fight.tacticalMaterials?.[held.materialLink.featureId];
     return {primaryFace:rec.primaryFace,
      structurallySupported:require('./tactical-cover').protectedExposure(s,held.materialLink)>0,
      noHiddenRemainingWorkOrGuaranteedSafety:true};
    })()
   }:{}),
   playerPosition:held?'behind-verified-cover':'not-at-verified-cover',
   startingDistanceMetres:space?.distanceMetres??null,
   currentDistanceMetres:opening?Number(opening.separation.value)/1000:space&&fight.round===1?space.distanceMetres:null,
   preciseDistanceUnverified:opening?false:!space||fight.round>1,
   lineOfSight:'not independently established',
   cooperativeEffect:'requires a real independently acting ally and its own source',
   ...(s.mechanicsVersion===2?{observedNearbyPartners:require('./tactical-partner-support').publicPresence(s)}:{}),
   availableCover:!held?COVER[loc.biome]?.kind||null:null,
   note:'Only player-known cover and terrain; enemy decisions and hidden statistics remain sealed'};
}

function begin(s,p={}){
 if(s.mechanicsVersion===2&&p?.eventId!==undefined)return require('./tactical-arena').begin(s,p);
 if(s.battle)throw Error('An encounter is already in progress');
 if(!s.encounter||s.encounter.beastId!==p.beastId)throw Error('Combat may only begin against the currently established encountered beast');
 if(s.player.partnerIds?.includes(p.beastId))throw Error('Partner is not a hostile random opponent');
 // A previously recorded collapse cannot be bypassed by opening a fresh fight.
 // Check before any player/combatant initialization or encounter mutation.
 const existingPlayer=s.table?.combatants?.player;
 if(existingPlayer&&existingPlayer.status!=='ok')
  throw Error('Player is not able to initiate combat; witnessed external rescue is required');
 const space=originalSpace(s,p.beastId),candidate=s.mechanicsVersion===2;
 let opening=null;
 if(candidate){
  if(!space||s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
   throw Error('Original measured local separation required for tactical opening');
  const reentry=s.table?.activeTacticalPursuit?.reentrySeal!==undefined&&
    require('./tactical-pursuit').reentryProof(s,p.beastId)===true;
  const {a,stats,behavior}=require('./combat-provenance').assessed(s,p.beastId,{allowUsed:reentry});
  if(Object.keys(stats).some(k=>JSON.stringify(stats[k])!==JSON.stringify(p[k]))||p.source!==a.source.trim())
   throw Error('Original assessed beast profile required for tactical opening');
  const physical=require('./physical-capability').readPlayer(s);
  const q={origin:'candidate-tactical-encounter-opening-v2',actorId:physical.actorId,beastId:p.beastId,
   location:s.world.location,started:s.world.minutes,originalSpaceHash:hash(space),
   assessmentSeal:hash({stats,behavior,source:a.source,worldMinute:a.worldMinute,...(a.nativeTechnique?{nativeTechnique:a.nativeTechnique}:{})}),
   playerStructureSignature:require('./player-bounded-physical-task').signatureAt(s,s.world.minutes).signature,
   equippedMundaneSource:require('./tactical-actions').weaponSource(s),rngAtOpening:s.rngState,playerStamina:existingPlayer.stamina,enemyStamina:s.table.combatants['beast:'+p.beastId]?.stamina??stats.stamina,
   separation:require('./typed-quantity').make('distance',BigInt(space.distanceMetres)*1000n),
   elapsed:'0',lineOfSight:null,contactEstablished:false};
  opening={source:q,seal:hash(q)};
 }
 H.ensurePlayer(s);
 if(!p.source||typeof p.source!=='string'||p.source.length<10)throw Error('Beast stat provenance/observation required');
 C.int(p.attack,'beast attack modifier',-20,50);C.int(p.damage,'beast damage',0,100);
 const linked=H.ensureBeast(s,p);
 const enemy=s.table.combatants[linked.id];
 if(candidate&&enemy.status==='dead')throw Error('A deceased beast cannot be registered as an active opponent');
 enemy.attackModifier=p.attack;enemy.damage=p.damage;
 enemy.source=p.source.slice(0,180);
 const site=require('../world/lived-places').location(s);
 if(!site)throw Error('Combat must occur at an established physical site');
 s.battle={mode:candidate?'tactical-v2':'wounds-v1',...(opening?{tacticalOpening:opening}:{}),enemyId:linked.id,beastId:p.beastId,round:1,terrain:site.biome,
   objective:'survive, negotiate, restrain or disengage',startedAt:E.clock(s),
   ...(space?{originalSpace:space}:{})};
 s.encounter=null;
 C.event(s,'combat','A dangerous encounter becomes an active fight. Neither side has to fight to the death.',{beastId:p.beastId});
 return {started:true,enemy:Combat.observedCombatant(enemy),round:1,
  startingDistanceMetres:space?.distanceMetres??null,...(candidate?{mode:'tactical-v2',exchangeAvailable:false}:{})};
}
function exchange(s,p={}){
 const fight=s.battle;
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-arena-v2')return require('./tactical-arena').step(s,p);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&['strike','weapon_strike','guard','withdraw','advance','obstructed_advance','capture','maintain_containment','release_containment','aftermath_withdraw','aftermath_observe','aftermath_aid','cast_spark','qi_strike','cast_ward','ward_hold','ward_release','three_body_contact','signal_nonhostility','parley','take_cover','leave_cover'].includes(p?.intent))return require('./tactical-actions').step(s,p);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&fight.tacticalActions)throw Error('Current tactical action owner must resolve subsequent movement');
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&p?.intent==='settle_contact_motion')return require('./tactical-impact').settle(s,p);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&p?.intent==='resolve_contact')return require('./tactical-impact').resolve(s,p);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&p?.intent==='continue_motion')return require('./tactical-movement').resume(s,p);
 if(s.mechanicsVersion===2&&fight?.mode==='tactical-v2'&&['approach','yield_space','hold'].includes(p?.intent))
  return require('./tactical-movement').step(s,p);
 if(!fight||fight.mode!=='wounds-v1')throw Error('No canonical wound-model combat scene is active');
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!
   ['intent','attackId','techniqueId','nonlethal','playerBrace','personalDesignId','weaponFocusId'].includes(k)))
  throw Error('Player attack bonuses, damage, Qi spending, enemy plans and encounter DCs cannot be caller-selected');
 if(!['attack','cast','ward','dual_cast','technique','defend','recover','withdraw','parley','yield_space','take_cover','aspect','revert'].includes(p.intent))throw Error('Player intent required: attack, cast, ward, dual_cast, technique, defend, recover, withdraw, parley, yield_space or take_cover');
 if(p.playerBrace!==undefined&&![true,false,'auto'].includes(p.playerBrace))
  throw Error('Player bracing must be a real reaction choice');
 if(p.nonlethal!==undefined&&typeof p.nonlethal!=='boolean')
  throw Error('Nonlethal player intent must be Boolean');
 if(p.intent!=='attack'&&(p.attackId!==undefined||p.nonlethal!==undefined||p.weaponFocusId!==undefined))
  throw Error('Weapon action and nonlethal strike, including prepared physical focus, apply only to an actual attack intent');
 if(!['cast','ward','technique'].includes(p.intent)&&p.techniqueId!==undefined)
  throw Error('Only a real attack spell, defensive Ward or Meridian technique may name a previously learned technique');
 if(p.personalDesignId!==undefined&&!['cast','technique','aspect'].includes(p.intent))
  throw Error('A personal combat expression must be used through its exact original learned strike action, not a free action or dual cast');
 if(p.intent==='aspect'&&p.personalDesignId===undefined)
  throw Error('A narrated release requires an actually developed individual aspect source');
 if(p.intent==='aspect'&&p.techniqueId!==undefined)
  throw Error('A personal physique release is not a second spell or learned attack');
 // Refuse an already recorded collapse before cover, equipment or spell preflight.
 // Those checks must not mutate an unusable in-memory encounter on rejection.
 const recordedPlayer=s.table?.combatants?.player;
 if(recordedPlayer&&recordedPlayer.status!=='ok')
  throw Error('Player is not able to act; intervention or rescue must be adjudicated');
 const held=inspectCover(s,fight);
 inspectSpace(s,fight);
 if(p.intent==='take_cover'&&(!COVER[fight.terrain]||held))
  throw Error(held?'The player is already occupying this real cover':'This established terrain offers no verified solid cover in the current encounter');
 // Verify equipment, recorded damage and learned mundane ability before
 // initialising combat or touching the game's random stream.
 const action=p.intent==='attack'?PlayerAttack.profile(s,p.attackId):null;
 const weaponFocus=p.weaponFocusId===undefined?null:
  WeaponIntent.preflight(s,p.weaponFocusId,p.attackId);
 // Validate actual learned spell and Mana BEFORE independent enemy decisions
 // and all dice. A First Circle alone does not grant spells.
 const dual=p.intent==='dual_cast'?DualArcane.verify(s):null;
 const spell=['cast','dual_cast'].includes(p.intent)?
  Spark.attackProfile(s,dual?'arcane_spark':p.techniqueId):null;
 const meridian=p.intent==='technique'?QiStrike.attackProfile(s,p.techniqueId):null;
 // Validate the original design, completed personal work, native learned
 // profile AND extra energy/stamina before enemy decisions or any dice.
 const variation=p.personalDesignId===undefined||p.intent==='aspect'?null:
  Creation.combatPersonal(s,p.personalDesignId,p.intent,spell||meridian);
 const activeSpell=variation&&p.intent==='cast'?variation.profile:spell;
 const activeMeridian=variation&&p.intent==='technique'?variation.profile:meridian;
 if(p.intent==='aspect')Aspect.preflight(s,p.personalDesignId,{combat:true});
 if(p.intent==='revert'&&!Aspect.present(s))
  throw Error('No original living aspect is available to voluntarily release');
 const wardProfile=['ward','dual_cast'].includes(p.intent)?
  ArcaneWard.profile(s,dual?'arcane_ward':p.techniqueId):null;
 if(dual&&C.int(s.player.mana,'real available Mana',0,100000)<
    spell.manaCost+wardProfile.manaCost)
  throw Error('Two genuine simultaneous spells require their combined real Mana cost');
 // An already active field cannot be silently stacked or replenished. Check
 // this before the opponent's independent plan or either casting die.
 if(['ward','dual_cast'].includes(p.intent)&&
    s.table?.combatants?.player?.ward?.steps>0)
  throw Error('An active Ward already protects this caster; neither stacking nor replenishment is supported');
 if(action&&p.nonlethal===true&&!action.canNonlethal)
  throw Error('This established weapon profile does not allow nonlethal strikes');
 const isNonlethal=action?(p.nonlethal??action.canNonlethal):false;
 // Check capacity and credible communication before choosing the enemy's independent plan.
 const own=H.ensurePlayer(s),player=Combat.get(s,'player'),enemy=Combat.get(s,fight.enemyId);
 if(player.status!=='ok')throw Error('Player is not able to act; intervention or rescue must be adjudicated');
 if(enemy.status!=='ok'){s.battle=null;return {ended:true,reason:'Opponent no longer able to fight'};}
 if(p.intent==='parley'&&fight.enemyBehavior?.canCommunicate!==true)
  throw Error('Spoken parley requires a previously established credible communication channel; a wild animal cannot understand speech by fiat');
 // The enemy chooses independently before any player combat dice.
 const decision=Agency.choose(s),enemyPlan=decision.plan;
 // One nearby source-witnessed adult, if any, can make their OWN current
 // defensive choice before the first attack die. The beast's attack plan
 // and its single attack roll remain the original encounter owners.
 // A genuinely armed present person gets ONE independent current-strike
 // decision before the player's attack die. An armed bystander cannot then
 // roll a separate protective-reaction decision in this same round.
 const armedHumanChoice=Agency.chooseArmedHumanStrike(s,enemyPlan);
 const wardChoice=armedHumanChoice?.techniqueId==='arcane_ward'&&armedHumanChoice.choosesStrike===true;
 const PairMethods=require('./independent-original-pair-methods'),pairChoice=PairMethods.chooseCombat(s,armedHumanChoice,enemyPlan);
 const humanChoice=wardChoice?{actorId:armedHumanChoice.actorId,
  combatantId:armedHumanChoice.combatantId,chosenInterposition:true}:
  Agency.chooseHumanInterposition(s,enemyPlan,armedHumanChoice?.actorId||null);
 let ownResult=null,enemyResult=null;
 const atkOpts={attackerId:'player',targetId:fight.enemyId};
 // One actual minute of active-physique exertion costs physical Stamina.
 // This is charged before its defensive effect can protect against a real
 // opponent. If exhausted the aspect collapses, never bestows free armor.
 const aspectUpkeep=['aspect','revert'].includes(p.intent)?
   {spent:0,active:!!Aspect.present(s)}:Aspect.spendCombatUpkeep(s);
 // Moving to strike or withdraw means stepping out of previously occupied cover.
 if(['attack','cast','dual_cast','technique','withdraw'].includes(p.intent))fight.playerCover=null;
 if(p.intent==='aspect'){
  ownResult=Aspect.activate(s,p.personalDesignId,{combat:true});
  ownResult.action='personally developed physique release';
 }else if(p.intent==='revert'){
  ownResult=Aspect.revert(s,{combat:true});
  ownResult.action='voluntary aspect reversion';
 }else if(p.intent==='attack'){
  ownResult=Combat.attack(s,{...atkOpts,
   modifier:action.modifier+(weaponFocus?.bonus||0),damage:action.damage,
   offM:action.offM,brace:false,nonlethal:isNonlethal});
  if(weaponFocus){
   const earned=WeaponIntent.spend(s,weaponFocus,action.modifier,ownResult);
   ownResult.weaponIntent=earned;
   C.event(s,'combat',
    'The personally trained and equipped weapon form changes the existing single strike through real body effort.',{
     origin:WeaponIntent.SOURCE,formId:earned.formId,
     attackId:action.actionId,physicalModifier:earned.singlePhysicalAttackBonus,
     staminaSpent:earned.staminaSpent,noSecondAttackRoll:true,
     noExtraWeaponDamage:true});
  }
  ownResult.verifiedActionId=action.actionId;
  if(action.bodyRefinementM){
   ownResult.earnedBodyRefinementM=action.bodyRefinementM;
   C.event(s,'combat','The earned Muscle-Tendon refinement contributes its authentic natural force to this physical strike.',{
    origin:'source-earned-body-cycle-one-combat-force',
    cycle:'Muscle-Tendon Cycle',naturalOffenseMagnitude:action.bodyRefinementM,
    weaponActionId:action.actionId,noAdditionalDamageRoll:true});
  }
 }else if(p.intent==='cast'){
  if(variation){
   s.player.stamina-=variation.extraStamina;
   player.stamina-=variation.extraStamina;
  }
  ownResult=Combat.attack(s,{...atkOpts,modifier:activeSpell.modifier,
    damage:activeSpell.damage,offM:activeSpell.offM,brace:false,
    nonlethal:activeSpell.nonlethal,castingDC:activeSpell.castingDC,
    manaCost:activeSpell.manaCost});
  ownResult.verifiedTechniqueId=spell.techniqueId;
  ownResult.learnedTechniqueSource=spell.source;
  if(variation){
   ownResult.personalExpression={id:variation.id,name:variation.name,
    mode:variation.mode,sourceFacet:variation.sourceFacet,
    extraManaSpent:variation.extraEnergy,
    extraStaminaSpent:variation.extraStamina,noExtraAction:true};
   C.event(s,'combat','The original personally developed Arcane Spark variation is woven into the existing one-spell exchange.',{
    origin:'character-authored-creation-expression-v1',
    designId:variation.id,mode:variation.mode,
    sourceMilestone:variation.sourceMilestone,
    extraManaBudgeted:variation.extraEnergy,
    extraStaminaSpent:variation.extraStamina,noSecondRoll:true});
  }
 }else if(p.intent==='dual_cast'){
  ownResult=DualArcane.cast(s,player,atkOpts,wardProfile,spell,dual);
 }else if(p.intent==='ward'){
  ownResult=ArcaneWard.cast(s,player,wardProfile);
 }else if(p.intent==='technique'){
  // Honest source-attested Meridian reinforcement, with all Qi spent before
  // its one attack roll. Not a spell: no Arcane casting DC or Mana conversion.
  s.player.qi-=activeMeridian.qiCost;
  if(variation){
   s.player.stamina-=variation.extraStamina;
   player.stamina-=variation.extraStamina;
  }
  ownResult=Combat.attack(s,{...atkOpts,modifier:activeMeridian.modifier,
   damage:activeMeridian.damage,offM:activeMeridian.offM,brace:false,
   nonlethal:activeMeridian.nonlethal});
  ownResult.verifiedTechniqueId=meridian.techniqueId;
  ownResult.qiSpent=activeMeridian.qiCost;
  ownResult.learnedTechniqueSource=meridian.source;
  if(variation){
   ownResult.personalExpression={id:variation.id,name:variation.name,
    mode:variation.mode,sourceFacet:variation.sourceFacet,
    extraQiSpent:variation.extraEnergy,
    extraStaminaSpent:variation.extraStamina,noExtraAction:true};
   C.event(s,'combat','The practitioner applies the originally developed Qi Strike variation in the existing one-action exchange.',{
    origin:'character-authored-creation-expression-v1',
    designId:variation.id,mode:variation.mode,
    sourceMilestone:variation.sourceMilestone,
    extraQiSpent:variation.extraEnergy,
    extraStaminaSpent:variation.extraStamina,noSecondRoll:true});
  }
 }else if(p.intent==='take_cover'){
  const obstacle=COVER[fight.terrain];
  fight.playerCover={
   kind:obstacle.kind,source:obstacle.source,
   location:s.world.location,terrain:fight.terrain,establishedRound:fight.round
  };
  ownResult={takingCover:true,cover:obstacle.kind,coverBonus:2};
 }else if(p.intent==='defend'){
  ownResult={defending:true};
 }else if(p.intent==='recover'){
  // A real turn is spent regaining Stamina. The opponent's independent
  // response still resolves, and unearned Endurance never gives extra uses.
  ownResult={recovering:true,...Combat.recover(s,{id:'player',enduranceTrained:false})};
 }else if(p.intent==='yield_space'){
  // Releasing pressure does not confer speech, consent or control. An animal
  // independently committed to attack remains dangerous; one holding its
  // position may permit a nonthreatening separation.
  ownResult={givingSpace:true,nonverbal:true,disengaged:false,check:null};
  if(enemyPlan==='hold'){
   const wis=C.int(s.player.attributes?.wis,'actual Wisdom',1,30);
   const rank=C.int(s.player.skills?.beastcraft?.rank??0,'actual Beastcraft rank',0,5);
   const check=C.check(s,{modifier:Math.floor((wis-10)/2)+2*rank,
    dc:decision.withdrawalDC,label:'Yield space without provoking pursuit'});
   ownResult.check=check;ownResult.disengaged=check.success;
   if(check.success){
    s.battle=null;E.advance(s,2);H.sync(s,{source:'legacy'});
    C.event(s,'combat','The player gives ground without threatening the opponent; it holds position and lets the separation stand.',{
     origin:'witnessed-nonverbal-disengagement',beastId:fight.beastId,
     enemyCommittedPlan:enemyPlan,checkRoll:check.roll,noAnimalConsentAssumed:true});
    return {ended:true,reason:'Nonverbal separation',ownResult,
     enemyPlan,elapsedMinutes:2};
   }
  }
 }else if(p.intent==='withdraw'){
  const mod=Math.floor((s.player.attributes.dex-10)/2)+Math.min(5,s.player.skills.survival.rank)*2;
  const c=C.check(s,{modifier:mod,dc:decision.withdrawalDC,label:'Withdraw without pursuit'});
  ownResult={check:c,escaped:c.success};
  if(c.success){s.battle=null;E.advance(s,2);H.sync(s,{source:'legacy'});return {ended:true,reason:'Withdrawal succeeded',ownResult,elapsedMinutes:2};}
 }else{
  if(!decision.canCommunicate)throw Error('De-escalation requires a previously established credible communication channel; a wild animal cannot understand speech by fiat');
  const mod=Math.floor((s.player.attributes.cha-10)/2)+Math.min(5,s.player.skills.beastcraft.rank)*2;
  const c=C.check(s,{modifier:mod,dc:decision.parleyDC,label:'De-escalate a dangerous encounter'});
  ownResult={check:c,disengaged:c.success};
  if(c.success){s.battle=null;E.advance(s,2);H.sync(s,{source:'legacy'});return {ended:true,reason:'Mutual disengagement',ownResult,elapsedMinutes:2};}
 }
 // A person who ACTUALLY owns a source-verified readied weapon may act
 // independently through the original Combat.attack once in this exchange.
 // Exact damage and Offense Magnitude remain those of its original paid
 // appraisal; no career-based skill rank or supernatural force is invented.
 let independentHumanAttack=null,independentWard=null,combinedWard=false,independentPairAttack=null;
 if(wardChoice){
  if(enemy.status==='ok'&&player.status==='ok')independentWard=ArcaneWard.castIndependent(s,armedHumanChoice);
 }else if(armedHumanChoice?.choosesStrike===true&&enemy.status==='ok'&&['arcane_spark','qi_strike'].includes(armedHumanChoice.techniqueId)){
  const p=require('../world/simulation').peek(s).emergentPeople.people[armedHumanChoice.actorId.slice('emergent:'.length)],
   qi=armedHumanChoice.techniqueId==='qi_strike',
   spell=qi?require('./independent-original-qi-strike').profile(s,p):require('./independent-original-basic-techniques').profile(s,p,'arcane_spark'),
   original=Combat.attack(s,{attackerId:armedHumanChoice.combatantId,targetId:fight.enemyId,
    modifier:spell.modifier,damage:spell.damage,offM:spell.offM,nonlethal:spell.nonlethal,
    brace:false,...(qi?{independentQiChoice:armedHumanChoice}:{castingDC:spell.castingDC,manaCost:spell.manaCost,independentSparkChoice:armedHumanChoice})});
  independentHumanAttack={npcId:armedHumanChoice.actorId,techniqueId:spell.techniqueId,
   hit:original.hit,roll:original.roll,...(original.fizzle?{fizzle:true}:{}),
   observedOpponent:Combat.observedCombatant(enemy),noDisclosedPrivateCombatRankOrAttributes:true,
   actualOriginalWoundRoll:true,independentlyChosen:true};
 }else if(armedHumanChoice?.choosesStrike===true&&enemy.status==='ok'){
  const Profile=require('../world/person-mechanical-foundations'),
   w=require('../world/simulation').peek(s),
   individual=w.emergentPeople?.people?.[
    armedHumanChoice.actorId.slice('emergent:'.length)],
   physical=armedHumanChoice.weaponSource,
   action=physical.actualMundaneAction;
  if(!individual||!Profile.verify(w,individual)||
   !['str','dex'].includes(action.attribute))
   throw Error('Independent armed adult lacks original natural strength and paid action provenance');
  // The original player's already-earned Muscle–Tendon Cycle uses
  // +1 real current Strength and M1 non-additive natural force. Apply
  // EXACTLY that same law to this individual if (and only if) their own
  // genuine Body Cycle I rite replays against the same current wound body.
  // There remains ONE already-chosen action and ONE Combat.attack roll.
  const owned=require('./independent-original-body-combat').profile(s,{
   actorId:armedHumanChoice.actorId,
   combatantId:armedHumanChoice.combatantId,action});
  const original=Combat.attack(s,{
    attackerId:armedHumanChoice.combatantId,
    targetId:fight.enemyId,modifier:owned.modifier,
    damage:action.damage,offM:owned.offM,
    brace:false,nonlethal:action.canNonlethal});
  independentHumanAttack={npcId:armedHumanChoice.actorId,
   weaponItem:physical.item,originalActionId:action.id,
   originalPaidWeaponSourceHash:physical.originalSourceHash,
   hit:original.hit,roll:original.roll,
   observedOpponent:Combat.observedCombatant(enemy),
   noDisclosedPrivateCombatRankOrAttributes:true,
   actualOriginalWoundRoll:true,
   independentlyChosen:true};
 }
 if(independentWard&&pairChoice)combinedWard=PairMethods.resolveWardOverlap(s,pairChoice,independentWard);
 if(independentHumanAttack&&pairChoice)independentPairAttack=PairMethods.resolveDualStrike(s,pairChoice,independentHumanAttack);
 if(enemyPlan==='retreat'){
  // Independent NPC/beast intent; no automatic surrender or death.
  s.battle=null;enemyResult={retreated:true};
 }else if(enemyPlan==='attack'&&enemy.status==='ok'&&player.status==='ok'){
  const protectedPerson=humanChoice?.chosenInterposition===true?
   Combat.get(s,humanChoice.combatantId):null;
  const result=Combat.attack(s,{attackerId:fight.enemyId,
   targetId:protectedPerson?humanChoice.combatantId:'player',
   modifier:enemy.attackModifier,damage:enemy.damage,
   activeDefense:protectedPerson?combinedWard:p.intent==='defend',
   coverBonus:protectedPerson?0:fight.playerCover?2:0,
   brace:protectedPerson?'auto':p.playerBrace??'auto',
   nonlethal:decision.nonlethal});
  // The original damage and wound calculations remain internal. A player
  // observing another person's injuries does not receive their hidden
  // defense, stamina, wound-box values, rank or physical potential.
  enemyResult=protectedPerson?{
   hit:result.hit,interposed:true,
   npcId:humanChoice.actorId,
   observedHuman:Combat.observedCombatant(protectedPerson),
   originalBeastAttackResolved:true,
   privateStatsNotDisclosed:true}:result;
 }else enemyResult=enemy.status!=='ok'?{unableToContinue:true}:{heldPosition:true};
 E.advance(s,1);
 // A Ward with a sourced one-minute duration covers the current exchange's
 // independent enemy response, but cannot be stockpiled for later combats.
 if(p.intent==='ward')ownResult.expiry=ArcaneWard.expire(s,player,ownResult);
 if(p.intent==='dual_cast')ownResult.ward.expiry=ArcaneWard.expire(s,player,ownResult.ward);
 if(independentWard)ArcaneWard.expire(s,Combat.get(s,armedHumanChoice.combatantId),independentWard);
 // The wound pool is authoritative; E.advance only changes stamina on day boundaries.
 H.sync(s,{source:'wounds'});
 const defeated=player.status!=='ok';
 if(defeated){
  // A collapsed character cannot choose another combat action. Keep the
  // injury and autonomous opponent consequence; never silently rescue or heal.
  s.table||={};s.table.combatDefeats||=[];
  // A cautious/defensive animal that explicitly uses a nonlethal attack
  // withdraws once the adversary is unable to continue. Territorial or
  // predatory animals are NOT presumed to leave. This is a bounded
  // source-profiled post-defeat behaviour, not a player-selected retreat.
  const behavior=fight.enemyBehavior;
  const foeWithdraws=decision.nonlethal===true &&
   ['cautious','defensive'].includes(behavior?.style) &&
   enemyPlan==='attack'&&enemy.status==='ok';
  const incident={beastId:fight.beastId,round:fight.round,
   worldMinute:s.world.minutes,status:player.status,
   location:s.world.location,
   dangerCleared:foeWithdraws,
   opponentAftermath:foeWithdraws?'departed after nonlethal incapacitation':'not independently established as departed',
   opponentStyle:behavior?.style||null,
   source:'Engine-witnessed wound-combat exchange and independently recorded nonlethal opponent behaviour'};
  C.event(s,'injury','The character is '+player.status+
   '; the fight ends. '+(foeWithdraws?
    'The independently cautious/defensive beast leaves the motionless opponent.':
    'The opponent is not known to have left.')+
   ' Outside rescue is still required; no treatment has occurred.',
   {...incident,origin:'engine-wound-defeat'});
  incident.eventIndex=s.log.length-1;
  incident.eventHash=require('node:crypto').createHash('sha256').
   update(JSON.stringify(s.log[incident.eventIndex])).digest('hex');
  s.table.combatDefeats.push(incident);
  s.battle=null;
 }else if(enemy.status!=='ok'||enemyPlan==='retreat')s.battle=null;
 else {Combat.newRound(s,{ids:[...new Set(['player',fight.enemyId,
  ...(humanChoice?.chosenInterposition?[humanChoice.combatantId]:[]),
  ...(independentHumanAttack?[armedHumanChoice.combatantId]:[]),
  ...(independentPairAttack?['beast:'+independentPairAttack.beastId]:[])])]});
  fight.round++;}
 const r={ownResult,enemyResult,enemyPlan,
  ...(armedHumanChoice?{independentArmedHumanDecision:{
   npcId:armedHumanChoice.actorId,
   choseStrike:armedHumanChoice.choosesStrike,
   noCompulsoryCombatByEquippedHuman:true}}:{}),
  ...(independentHumanAttack?{independentHumanAttack}:{}),
  ...(independentWard?{independentWard:{npcId:armedHumanChoice.actorId,...independentWard}}:{}),
  ...(combinedWard?{combinedWardManifestation:{independentlyAccepted:true,sharedDefensiveTiming:true,
   ...(pairChoice?.aspectActive?{reciprocalAspect:'echo-balance and Ward geometry timing',temporary:true}: {})}}:{}),
  ...(independentPairAttack?{independentPairAttack}:{}),
  ...(humanChoice?{independentHumanChoice:{
   npcId:humanChoice.actorId,
   choseToInterpose:humanChoice.chosenInterposition,
   noForcedLoyaltyOrCompulsoryAlly:true}}:{}),
  aspectUpkeep,round:fight.round,elapsedMinutes:1,ended:!s.battle,
   defeated,rescueRequired:defeated,
   player:Combat.publicCombatant(player),opponent:Combat.observedCombatant(enemy)};
 C.event(s,'combat',`Exchange: ${p.intent} against ${enemyPlan}; ${r.ended?'the engagement ends':'the engagement continues'}.`,null);
 return r;
}
module.exports={begin,exchange,sceneStatus,supportedCover};