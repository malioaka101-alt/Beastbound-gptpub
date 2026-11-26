'use strict';
// Verified learned basic strike in an isolated wilderness tactical encounter.
// Authored damage uses the original wound law: never infer N, J or maximum.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),H=require('./unified');
const T=4000000n,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding=null}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !prose(d.currentLearnedTechniqueLineObservation)||!prose(d.actualLocalTargetAndResistanceObservation)||
  d.clearSupportedLocalTechniqueLine!==true||d.noInventedLongRangeOrDamageConversion!==true||
  d.contactSchedule!==undefined||d.obstruction!==undefined||d.containmentCalibration!==undefined||
  position.containment||p.status!=='ok'||b.status!=='ok')
  throw Error('An actual supported local supernatural technique line is required');
 const constitution=intent==='constitution_burst',physique=intent==='physique_burst',burst=intent==='sea_burst'||physique||constitution,
  Burst=burst?(constitution?require('./meridian-sea-burst').constitution:physique?require('./meridian-sea-burst').physique:require('./meridian-sea-burst')):null,
  price=constitution?60:physique?30:12,magnitude=constitution?6:physique?5:3,
  id=burst?Burst.ID:intent==='cast_spark'?'arcane_spark':intent==='qi_strike'?'qi_strike':null;
 if(id==='arcane_spark'&&s.campaign?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(require('./congenital-phenotype').playerProfile(s)))throw Error('Original Void-Load external Mana conduit is absent');
 if(!id||d.verifiedTechniqueId!==id||d.playerAction!==undefined||p.stamina<1||
  burst&&(d.physicalCoverInterception!==undefined||d.partnerInterpositionWitness!==undefined||d.materialTechniqueTarget!==undefined))
  throw Error('One source-authenticated learned basic technique required');
 const charge=d.chargeOperation===undefined?null:require('./meridian-retained-burst').preflight(s,p,d,intent,position.elapsed),
  charging=charge&&charge.mode!=='release',
  selected=d.personalVariation===undefined?null:require('./creation-design').tacticalVariationProof(s,d,intent,s.battle.tacticalOpening.source.started),
  baseAbility=charge?charge.ability:burst?Burst.attackProfile(s):id==='arcane_spark'?(selected?.developmentBasis==='formed-architecture'?require('./technique-architecture').carrier(s,id,selected):selected?.formula||d.hollowCrown!==undefined?require('./self-taught-basic-techniques').directKnowledgeProfile(s,id):require('./arcane-spark').attackProfile(s,id)):
  require('./meridian-qi-strike').attackProfile(s,id);
 if(baseAbility.techniqueId!==id||baseAbility.nonlethal!==true||baseAbility.offM!==(burst?magnitude:0)||!prose(baseAbility.source)||
  (id==='arcane_spark'?(baseAbility.manaCost!==2||baseAbility.castingDC!==12||baseAbility.damage!==6):
   (baseAbility.qiCost!==(burst?price:3)||baseAbility.damage!==8)))
  throw Error('Original learned source, resource and wound budget changed');
 if(!burst&&d.preparedBurst!==undefined)throw Error('Prepared burst requires its original learned contact carrier');
 const variation=d.personalVariation===undefined?null:require('./creation-design').tacticalVariation(s,d,intent,baseAbility,p),
  routing=d.thousandCurrentRouting===undefined?null:require('./meridian-thousand-current-combat').prepare(s,{intent,d,index,position,p,baseAbility}),
  ability=routing?{...baseAbility,modifier:baseAbility.modifier+routing.source.modifierDelta,qiCost:baseAbility.qiCost+routing.source.extraQi}:variation?.profile??baseAbility,
  extraQi=routing?.source.extraQi??(variation&&id==='qi_strike'?variation.proof.extraEnergy:0),playerCost=1+(routing?.source.extraStamina??variation?.proof.extraStamina??0);
 if(variation&&(charge||burst))throw Error('Personal variation cannot be combined with a different retained power');
 const seaPulse=burst&&!charge?Burst.pulse(s,{ability,elapsed:position.elapsed,witness:d,gap}):null;
 const qiPulse=id==='qi_strike'?require('./meridian-qi-strike').tacticalPulse(s,{
  ability:baseAbility,elapsed:position.elapsed,witness:d}):null;
 const Native=require('./tactical-native-visibility'),native=Native.preflight(s,decision,d);
 const enemyAction=native.chosen?native.action:decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
   decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach';
 if(charge&&native.chosen)throw Error('Native charge interruption needs its original timing owner');
 if(seaPulse?.source.prepared&&(enemyAction!=='hold'||native.chosen))
  throw Error('Prepared contact timing with an independently moving or attacking opponent needs the original interruption owner');
 const em=enemyAction==='retreat'?1000n:enemyAction==='approach'?-1000n:0n,
  bc=['strike','approach','retreat'].includes(enemyAction)?1:0,
  enemyReached=enemyAction==='strike'&&gap<=ba.reach;
 // This witnessed fixture has a bounded one-metre actual surface interface.
 // "Close" elsewhere requires its own genuinely verified range.
 if(gap<0n||(charge?.mode==='release'&&gap>500n)||(!charging&&gap+em/8n>(burst?500n:1000n))||gap+em<0n||separation+em>45000n||
  b.stamina<bc||Q.validate(physical.modelledBaseline.speed)<500n||
  Q.validate(physical.modelledBaseline.acceleration)<250n)
  throw Error('Actually reachable local technique and physical action required');
 const D=require('./situational-difficulty'),pContext=D.forActor(d,'player'),
  bContext=D.forActor(d,'opponent'),
  coverBonus=require('./tactical-cover').bonus(s),
  beastDC=D.derive(Math.min(100,p.defense+coverBonus),bContext).dc;
 const payment=id==='arcane_spark'&&d.hollowCrown!==undefined?require('./arcane-hollow-crown').tacticalPayment(s,d,intent,index,ability.manaCost,recordedFunding):null;
 const beforeMana=s.player.mana,beforeQi=s.player.qi,rngBefore=s.rngState;
 p.stamina-=playerCost;b.stamina-=bc;
 // An already committed local animal contact is checked first; a later
 // supernatural wound never cancels that simultaneous independent response.
 const beastCheck=enemyReached?C.check(s,{modifier:b.attackModifier-Combat.penalty(b),
  dc:beastDC,label:'Independent nearby animal contact',risky:false,privateDisplay:true}):null;
 const coverBlock=require('./tactical-cover').interceptContact(s,{
  d,opponentCheck:beastCheck,uncoveredDC:D.derive(
   Math.min(100,p.defense),bContext).dc,transmitted:ba.transmitted});
 const nativeResult=native.chosen?Native.commit(s,native):null;
 if(charge)s.player.qi-=charge.qiSpent;
 else if(id==='qi_strike'||burst)s.player.qi-=ability.qiCost;
 const attackArgs={targetId:s.battle.enemyId,attackerId:'player',
  modifier:ability.modifier,damage:ability.damage,offM:ability.offM,nonlethal:true,
  ...(id==='arcane_spark'?{castingDC:ability.castingDC,manaCost:ability.manaCost}:{}),
  ...((nativeResult?native.visibilityContext:pContext)?{difficultyContext:nativeResult?native.visibilityContext:pContext}:{})};
 const spell=charging?{hit:false}:payment?Combat.candidatePlayerArcaneContact(s,attackArgs,payment):Combat.attack(s,attackArgs),funding=payment?.receipt();
 const hitPlayer=Combat.harm(s,p,beastCheck?.success?ba.steps:0,{
  nonlethal:decision.nonlethal,criticalContext:D.forActor(d,'playerCritical'),
  moraleContext:D.forActor(d,'playerMorale')});
 const hitBeast=spell.hit?(spell.wound??{result:'no effect',status:b.status}):Combat.harm(s,b,0);
 const retainedBurst=charge?require('./meridian-retained-burst').commit(s,p,charge,charging&&beastCheck?.success===true):null;
 const spent=id==='arcane_spark'?beforeMana-s.player.mana+(funding?.debit.source.ambientSpent??0):beforeQi-s.player.qi;
 if(!Number.isInteger(spent)||spent<0||spent>(id==='arcane_spark'?ability.manaCost:burst?price:ability.qiCost)||
  (charge&&(spent!==charge.qiSpent||beforeMana!==s.player.mana))||
  (seaPulse&&(spent!==price||s.player.qi!==seaPulse.source.qiAfter||beforeMana!==s.player.mana))||
  (qiPulse&&(spent!==qiPulse.source.qiCost+extraQi||
   s.player.qi!==qiPulse.source.qiAfter-extraQi)))
  throw Error('Actual active power expense and real first-Gate circulation did not conserve');
 H.sync(s);
 const halted=p.status!=='ok'||b.status!=='ok',
  aftermath=halted?{playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
   dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 const condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 return {intent,decision,enemyAction,
  ...(funding?{hollowCrownFunding:funding}:{}),...(routing?{thousandCurrentRouting:routing}:{}),...(qiPulse?{meridianActiveCirculation:qiPulse}:{}),
  ...(seaPulse?{seaBurstPulse:seaPulse}:{}),...(retainedBurst?{retainedBurst}:{}),
  ...(coverBlock?{coverMaterialInterception:coverBlock}:{}),
  ...(nativeResult?{nativeAbility:nativeResult.internal,observedNativeAbility:nativeResult.public}:{}),
  learnedTechnique:{techniqueId:id,source:ability.source,...(variation?{personalVariation:variation.proof}:{}),...(charging?{retainedChargeOperation:charge.mode,noAttack:true}:{originalAuthoredDamage:ability.damage,originalWoundLaw:true}),
   noPhysicalForceOrImpactEnergyInferred:true,
   ...(burst&&!charging?{originalOffensiveMagnitude:magnitude,oneContactBurst:true}:{}),
   actualResource:id==='arcane_spark'?'mana':'qi',resourceSpent:spent,hit:spell.hit===true,fizzle:spell.fizzle??null},
  playerAction:charging?{attempted:true,reachable:true,check:null}:{attempted:true,reachable:true,check:{roll:spell.roll,hit:spell.hit===true,
   ...(spell.fizzle?{fizzle:spell.fizzle}:{})},originalAttack:spell},
  beastAction:{attempted:enemyAction==='strike',reachable:enemyReached,check:beastCheck},
  supportedWork:{beast:ba.work,noPlayerMagicalImpactWorkInferred:true},
  transmitted:{player:beastCheck?.success?ba.transmitted:Q.make('impact-work','0'),beast:Q.make('impact-work','0')},
  outcomes:{player:hitPlayer,beast:hitBeast},playerCost,beastCost:bc,
  rngBefore,rngAfter:s.rngState,after:{player:condition(p),beast:condition(b)},
  position:{separation:Q.make('distance',separation+em),elapsed:Q.add(position.elapsed,Q.make('elapsed',T)),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:separation+em===extent,surfaceClearance:Q.make('distance',separation+em-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:null,noFuturePursuitGuarantee:true};
}

// This is not a replacement magical-material energy conversion. It is
// the original learned technique owner applied to one ALREADY MEASURED,
// actually present nonliving material feature. Original Spark owns cast
// success, Mana and possible fizzle, but its existing bodily damage
// formula never licenses an invented structural work capacity. Original
// Qi Strike can physically contact the barrier ONLY via a separately
// bounded and witnessed human force+stroke, never "8 damage = 8 joules".
const SURFACE='original-v2-authored-technique-to-real-material-contact',
 SURFACE_WITNESS='gm-witnessed-authentic-learned-technique-material-lane-v2';
function actualSurface(s,d,id,gap,physical){
 const q=d?.materialTechniqueTarget,
  M=require('./tactical-material-response'),
  Crypto=require('node:crypto'),
  w=s.battle?.tacticalMaterials,
  a=q?.originalMaterialAssessment,
  prior=w?.[a?.materialSourceId],
  hash=a?Crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex'):null,
  spark=id==='arcane_spark',
  expected=['actuallySameExistingNonlivingFeature','currentMaterialAndTechniqueLineObservation',
   'materialSourceHash','noAutomaticDamageTransferOrFragmentHit',
   'noSecondTargetOrReaction','originalMaterialAssessment','origin',
   'techniqueId','targetDistance',
   ...(spark?['sparkLine']:['qiContact'])].sort().join('|');
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !q||Object.keys(q).sort().join('|')!==expected||
  q.origin!==SURFACE_WITNESS||q.techniqueId!==id||
  q.actuallySameExistingNonlivingFeature!==true||
  q.noAutomaticDamageTransferOrFragmentHit!==true||
  q.noSecondTargetOrReaction!==true||
  !prose(q.currentMaterialAndTechniqueLineObservation)||
  !a||a.origin!==M.ORIGIN||
  a.site!==s.world.location||
  !Number.isSafeInteger(a.observedAtMinute)||
  a.observedAtMinute<0||a.observedAtMinute>s.world.minutes||
  !prior||q.materialSourceHash!==hash||prior.sourceHash!==hash||
  !['intact','fractured'].includes(prior.primaryFace)||
  Q.validate(prior.primaryRemaining)===0n&&
   Q.validate(prior.secondaryRemaining)===0n||
  q.targetDistance?.kind!=='distance'||
  Q.validate(q.targetDistance)>(spark?1000n:500n)||
  Q.validate(q.targetDistance)<1n||
  gap<0n||
  s.battle.playerCover!==null&&s.battle.playerCover!==undefined||
  d.obstruction!==undefined||d.contactSchedule!==undefined||
  d.coverOpportunity!==undefined||
  d.physicalCoverInterception!==undefined||
  d.partnerInterpositionWitness!==undefined||
  d.containmentCalibration!==undefined||
  d.playerAction!==undefined||
  d.clearSupportedLocalTechniqueLine!==undefined)
  throw Error('An actual reachable previously measured material target and distinct one-technique source line are required');
 if(spark){
  const z=q.sparkLine;
  if(!z||Object.keys(z).sort().join('|')!==
   'actualUnblockedArcaneLine|noMechanicalImpactWorkOrGuaranteedScorch'||
   z.actualUnblockedArcaneLine!==true||
   z.noMechanicalImpactWorkOrGuaranteedScorch!==true||
   q.qiContact!==undefined)
   throw Error('Original Spark can be observed reaching the material surface, not treated as physical joules');
  return {id:a.materialSourceId,a,prior,sourceHash:hash,work:null};
 }
 const x=q.qiContact;
 if(!x||Object.keys(x).sort().join('|')!==
  ['actualBodyToSurfaceContactObservation','force','loadedStroke',
   'noQiDamageToImpactWorkConversion','transferPermille',
   ...(x?.structuralForceProof===undefined?[]:['structuralForceProof'])]
   .sort().join('|')||
  !prose(x.actualBodyToSurfaceContactObservation)||
  x.noQiDamageToImpactWorkConversion!==true||
  !Number.isInteger(x.transferPermille)||x.transferPermille<1||
  x.transferPermille>1000||
  x.force?.kind!=='force'||x.loadedStroke?.kind!=='distance')
  throw Error('An original Qi technique is only physical material contact with independently established actual body work');
 // A Qi strike is still a different learned technique with its own exact
 // reserve cost; this verifies the independently witnessed PHYSICAL work.
 // For >100 N the original permanent Meridian/Body owner, signed structure,
 // injury state and new loaded witness all need to agree. This does not
 // represent an extra active Qi reinforcement source.
 const originalForce=Q.validate(x.force);
 if((originalForce>100n)!==(x.structuralForceProof!==undefined))
  throw Error('Only genuine larger permanent anatomical force needs its own original current structural source');
 const bound=require('./tactical-physical-force').physicalSource(
   s,physical,x.force,x.structuralForceProof),
  force=bound.force,stroke=Q.validate(x.loadedStroke);
 if(stroke<1n||stroke>20n)
  throw Error('Unsupported actually measured Qi Strike contact displacement');
 const total=force*stroke*BigInt(x.transferPermille);
 if(total%1000n!==0n||total<1000n)
  throw Error('Original Qi material contact cannot infer fractional or unsupported physical work');
 const input=Q.make('impact-work',total/1000n),
  result=M.resolve(a,input,{
   location:s.world.location,now:s.world.minutes,previous:prior});
 return {id:a.materialSourceId,a,prior,sourceHash:hash,work:input,result,
  ...(bound.source?{structuralForceSource:bound.source}:{})};
}
function resolveMaterial(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding=null}){
 const spark=intent==='cast_spark_surface',
  id=spark?'arcane_spark':intent==='qi_strike_surface'?'qi_strike':null;
 if(!id||s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  d?.verifiedTechniqueId!==id||
  position.containment||p.status!=='ok'||b.status!=='ok'||p.ward||
  p.stamina<1||!prose(d.currentLearnedTechniqueLineObservation)||
  !prose(d.actualLocalTargetAndResistanceObservation)||
  d.noInventedLongRangeOrDamageConversion!==true)
  throw Error('Actual learned current source-backed Arcane or Qi material action required');
 const ability=spark?(d.hollowCrown!==undefined?require('./self-taught-basic-techniques').directKnowledgeProfile(s,id):require('./arcane-spark').attackProfile(s,id)):
  require('./meridian-qi-strike').attackProfile(s,id);
 if(ability.techniqueId!==id||ability.offM!==0||ability.nonlethal!==true||
  !prose(ability.source)||
  (spark?(ability.manaCost!==2||ability.castingDC!==12||ability.damage!==6):
   (ability.qiCost!==3||ability.damage!==8)))
  throw Error('The authentic separately learned technique and its resource budget are required');
 const qiPulse=!spark?require('./meridian-qi-strike').tacticalPulse(s,{
  ability,elapsed:position.elapsed,witness:d}):null;
 const target=actualSurface(s,d,id,gap,physical),
  Native=require('./tactical-native-visibility'),
  native=Native.preflight(s,decision,d),
  plan=native.chosen?native.action:
   decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
   decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach',
  em=plan==='retreat'?1000n:plan==='approach'?-1000n:0n,
  cost=['strike','approach','retreat'].includes(plan)?1:0,
  reached=plan==='strike'&&gap<=ba.reach;
 if(gap+em<0n||separation+em>45000n||b.stamina<cost||
  Q.validate(physical.modelledBaseline.speed)<500n||
  Q.validate(physical.modelledBaseline.acceleration)<250n)
  throw Error('Actual independent beast physical response to the material technique cannot be supported');
 const payment=spark&&d.hollowCrown!==undefined?require('./arcane-hollow-crown').tacticalPayment(s,d,intent,index,ability.manaCost,recordedFunding):null;
 const D=require('./situational-difficulty'),
  dc=D.derive(p.defense,D.forActor(d,'opponent')).dc,
  rng=s.rngState,oldMana=s.player.mana,oldQi=s.player.qi;
 p.stamina--;b.stamina-=cost;
 const enemy=reached?C.check(s,{
  modifier:b.attackModifier-Combat.penalty(b),dc,
  label:'Independent creature action while material technique is attempted',
  risky:false,privateDisplay:true}):null;
 const nativeResult=native.chosen?Native.commit(s,native):null;
 let cast=null,spent=0;
 if(spark){
  cast=C.check(s,{
   modifier:ability.modifier,dc:ability.castingDC,
   label:'Actually learned First-Circle Spark against a real material surface',
   risky:false,difficultyContext:D.forActor(d,'operation')});
  spent=cast.success?2:cast.degree==='setback'?1:2;
  if(payment)payment.pay(spent);
  else {if(s.player.mana<spent)throw Error('Cannot spend original learned Arcane Mana a second time');s.player.mana-=spent;}
 }else{
  spent=ability.qiCost;
  if(s.player.qi<spent)throw Error('Actual original Qi was already exhausted');
  s.player.qi-=spent;
  (s.battle.tacticalMaterials||={})[target.id]=
   require('./tactical-material-response').record(target.result);
 }
 const effect=Combat.harm(s,p,enemy?.success?ba.steps:0,{
  nonlethal:decision.nonlethal,
  criticalContext:D.forActor(d,'playerCritical'),
  moraleContext:D.forActor(d,'playerMorale')}),
  unchangedBeast=Combat.harm(s,b,0);
 const funding=payment?.receipt();
 if(oldMana-s.player.mana+(funding?.debit.source.ambientSpent??0)!==(spark?spent:0)||
  oldQi-s.player.qi!==(spark?0:spent)||
  (qiPulse&&(spent!==qiPulse.source.qiCost||
   s.player.qi!==qiPulse.source.qiAfter)))
  throw Error('Original Arcane and Meridian resource cost or one-contact active circulation conservation failed');
 H.sync(s);
 const arrested=p.status!=='ok'||b.status!=='ok',
  aftermath=arrested?{
   playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
   dangerCleared:false,noAutomaticDeathOrLoot:true,
   noAutomaticTreatment:true}:null;
 const body=c=>({
  stamina:c.stamina,wounds:[...c.wounds],status:c.status,
  dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 return {intent,decision,enemyAction:plan,
  ...(funding?{hollowCrownFunding:funding}:{}),...(qiPulse?{meridianActiveCirculation:qiPulse}:{}),
  ...(nativeResult?{
   nativeAbility:nativeResult.internal,
   observedNativeAbility:nativeResult.public}:{}),
  materialTechniqueContact:{
   origin:SURFACE,techniqueId:id,featureId:target.id,
   sourceHash:target.sourceHash,
   originalLearnedTechniqueSource:ability.source,
   originalAuthoredWoundDamage:ability.damage,
   originalResource:spark?'mana':'qi',
   resourceSpent:spent,
   ...(spark?{
    actuallyFormedArcaneContact:cast.success,
    castingCheck:{roll:cast.roll,success:cast.success,degree:cast.degree,
     modifier:cast.modifier,dc:cast.dc,margin:cast.margin},
    originalCastingDC:ability.castingDC,
    noMaterialDamageInferred:true}:{
    originalBoundedPhysicalWork:target.work,
    materialResponse:target.result,
    ...(target.structuralForceSource?
     {originalPermanentForceSource:target.structuralForceSource}:{}),
    exactContactWithoutSecondD20:true,
    noQiWoundDamageToPhysicalWork:true}),
   noBeastBodyOrSecondTargetHit:true,
   noInventedMagicalForceOrFragments:true},
  learnedTechnique:{techniqueId:id,source:ability.source,
   originalAuthoredDamage:ability.damage,originalWoundLawNotUsedOnStone:true,
   actualResource:spark?'mana':'qi',resourceSpent:spent,
   noPhysicalForceOrImpactEnergyInferred:spark,
   ...(spark?{hit:cast.success,fizzle:cast.success?null:cast.degree}:{
    hit:true,fizzle:null})},
  playerAction:{attempted:true,reachable:true,
   check:spark?cast:null,
   nonlivingSourceTarget:true},
  beastAction:{attempted:plan==='strike',reachable:reached,check:enemy},
  supportedWork:{beast:ba.work,noMagicalImpactWorkConjured:true},
  transmitted:{player:enemy?.success?ba.transmitted:
   Q.make('impact-work','0'),beast:Q.make('impact-work','0')},
  outcomes:{player:effect,beast:unchangedBeast},
  playerCost:1,beastCost:cost,
  rngBefore:rng,rngAfter:s.rngState,
  after:{player:body(p),beast:body(b)},
  position:{separation:Q.make('distance',separation+em),
   elapsed:Q.add(position.elapsed,Q.make('elapsed',4000000n)),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:separation+em===extent,
   surfaceClearance:Q.make('distance',separation+em-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),
  objective:null,noFuturePursuitGuarantee:true};
}

module.exports=Object.freeze({resolve,SURFACE,SURFACE_WITNESS,actualSurface,resolveMaterial});
