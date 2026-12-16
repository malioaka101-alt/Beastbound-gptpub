'use strict';
// A genuinely learned First-Circle Ward in isolated tactical v2.
// Original three Ward steps, two Mana and one-minute expiry. Four-second
// actions do NOT shorten it to one exchange or invent joules.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),
 Ward=require('./arcane-ward'),H=require('./unified');
const ONE_MIN=60000000n,STEP=4000000n;
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function clear(c){c.ward=null;delete c.wardSource;delete c.candidateWardExpiresAt;}
function active(c,t){
 if(c.wardSource!=='arcane_ward'||c.candidateWardExpiresAt?.kind!=='elapsed'||
  !c.ward||!Number.isInteger(c.ward.steps)||c.ward.steps<0||c.ward.steps>3||
  c.ward.magnitude!==0||Q.validate(c.candidateWardExpiresAt)<=Q.validate(t))
  throw Error('A real active original Arcane Ward is required');
 return Q.validate(c.candidateWardExpiresAt);
}
// Shared original Ward effect and exact local expiry. Formation time is
// supplied by the existing event owner, never a new clock or check.
function formTimed(c,check,cost,formedAt,duration=ONE_MIN){
 const at=Q.validate(formedAt);
 if(formedAt.kind!=='elapsed'||typeof duration!=='bigint'||duration<=0n||c.status!=='ok'||c.ward?.steps>0)
  throw Error('Actual available timed Arcane Ward required');
 const effect=Ward.applyCast(c,check,cost);
 if(check.success)c.candidateWardExpiresAt=Q.make('elapsed',at+duration);
 return effect;
}
function expireAt(c,elapsed){
 if(c.wardSource!=='arcane_ward'||c.candidateWardExpiresAt===undefined)return false;
 if(c.candidateWardExpiresAt.kind!=='elapsed'||elapsed.kind!=='elapsed')throw Error('Original exact Ward expiry required');
 if(c.ward?.steps===0||Q.validate(c.candidateWardExpiresAt)<=Q.validate(elapsed)){clear(c);return true;}
 return false;
}
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision,recordedFunding=null}){
 const cast=intent==='cast_ward',hold=intent==='ward_hold',release=intent==='ward_release';
 if(cast&&s.campaign?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(require('./congenital-phenotype').playerProfile(s)))throw Error('Original Void-Load external Mana conduit is absent');
 if(s.mechanicsVersion!==2||!['cast_ward','ward_hold','ward_release'].includes(intent)||
  !prose(d.currentWardAndContactObservation)||d.verifiedTechniqueId!=='arcane_ward'||
  d.noOtherActivePowerOrArmour!==true||d.contactSchedule!==undefined||
  d.obstruction!==undefined||d.containmentCalibration!==undefined||
  position.containment||p.status!=='ok'||b.status!=='ok'||(cast&&p.ward?.steps>0))
  throw Error('Actual learned timed Ward and source-supported local combat required');
 const start=Q.validate(position.elapsed),end=start+STEP;
 if(!cast&&hold&&end>active(p,position.elapsed))
  throw Error('Timed original Ward expires during unsupported proposed action');
 if(release)active(p,position.elapsed);
 // All learned anatomy, reserve and original formula prerequisites are
 // checked BEFORE the autonomous opponent's real check consumes any RNG.
 const variation=cast&&d.personalVariation!==undefined?require('./creation-design').wardVariation(s,d):null,
  profile=cast?(variation?.profile??(d.hollowCrown!==undefined?require('./self-taught-basic-techniques').directKnowledgeProfile(s,'arcane_ward'):Ward.profile(s,'arcane_ward'))):null,
  duration=variation?BigInt(variation.proof.wardDurationMicroseconds):BigInt(p.ward?.authoredDuration??String(ONE_MIN));
 if(profile&&!variation&&(profile.manaCost!==2||profile.castingDC!==12||profile.wardSteps!==3||
   profile.wardMagnitude!==0||!prose(profile.source)))
   throw Error('Original learned Ward structure changed');
 const payment=cast&&d.hollowCrown!==undefined?require('./arcane-hollow-crown').tacticalPayment(s,d,intent,index,profile.manaCost,recordedFunding):null;
 const Native=require('./tactical-native-visibility'),native=Native.preflight(s,decision,d);
 const plan=native.chosen?native.action:decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
  decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach';
 const em=plan==='retreat'?1000n:plan==='approach'?-1000n:0n,
  cost=['strike','approach','retreat'].includes(plan)?1:0,
  reached=plan==='strike'&&gap<=ba.reach;
 if(gap<0n||gap+em<0n||separation+em>45000n||b.stamina<cost||
  Q.validate(physical.modelledBaseline.speed)<500n||
  Q.validate(physical.modelledBaseline.acceleration)<250n)
  throw Error('Unresolved native animal movement or contact during Ward action');
 const D=require('./situational-difficulty'),
  dc=D.derive(Math.min(100,p.defense+
   require('./tactical-cover').bonus(s)),D.forActor(d,'opponent')).dc,
  rng=s.rngState,beforeMana=s.player.mana;
 b.stamina-=cost;
 const enemy=reached?C.check(s,{modifier:b.attackModifier-Combat.penalty(b),dc,
  label:'Source-owned native contact against First-Circle Ward',risky:false,privateDisplay:true}):null;
 const coverBlock=require('./tactical-cover').interceptContact(s,{
  d,opponentCheck:enemy,
  uncoveredDC:D.derive(Math.min(100,p.defense),D.forActor(d,'opponent')).dc,
  transmitted:ba.transmitted});
 let check=null,spent=0,backlash=false;
 const nativeResult=native.chosen?Native.commit(s,native):null;
 if(cast){
  check=C.check(s,{modifier:profile.modifier,dc:profile.castingDC,
   label:'Genuine First-Circle Ward casting',risky:false,difficultyContext:D.forActor(d,'operation')});
  const result=formTimed(p,check,profile.manaCost,position.elapsed,duration);
  spent=result.manaSpent;backlash=result.backlash;if(payment)payment.pay(spent);else s.player.mana-=spent;
  if(check.success&&variation)p.ward.authoredDuration=String(duration);
 }else if(release)clear(p);
 const player=Combat.harm(s,p,enemy?.success?ba.steps:0,{nonlethal:decision.nonlethal,
  criticalContext:D.forActor(d,'playerCritical'),moraleContext:D.forActor(d,'playerMorale')});
 let expired=false;
 // The source-owned finite Ward also collapses when actual native contact
 // exhausts its remaining steps. A zero-step object cannot masquerade as
 // a living shield in another tactical action or archived cover transition.
 if(p.ward?.steps===0||
  hold&&p.candidateWardExpiresAt&&end===Q.validate(p.candidateWardExpiresAt)){
  clear(p);expired=true;
 }
 const funding=payment?.receipt();
 if(beforeMana-s.player.mana+(funding?.debit.source.ambientSpent??0)!==spent)throw Error('Actual Ward Mana conservation violated');
 H.sync(s);
 const aftermath=p.status!=='ok'||b.status!=='ok'?{
  playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
  nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
  dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 return {intent,decision,enemyAction:plan,
  ...(funding?{hollowCrownFunding:funding}:{}),...(coverBlock?{coverMaterialInterception:coverBlock}:{}),
  ...(nativeResult?{nativeAbility:nativeResult.internal,observedNativeAbility:nativeResult.public}:{}),
  wardEvent:{action:intent,cast:check?.success??false,resourceSpent:spent,backlash,
   remainingSteps:p.ward?.steps??0,active:!!p.ward,expired,
   absorbed:player.result==='Arcane Ward absorbed',durationMicroseconds:String(duration),
   noMechanicalForceOrJouleInferred:true},
  learnedTechnique:{techniqueId:'arcane_ward',actualResource:'mana',...(variation?{personalVariation:variation.proof}:{}),
   resourceSpent:spent,noPhysicalForceOrImpactEnergyInferred:true},
  playerAction:{attempted:true,reachable:true,check},
  beastAction:{attempted:plan==='strike',reachable:reached,check:enemy},
  supportedWork:{beast:ba.work,noMagicToJouleConversion:true},
  transmitted:{player:enemy?.success?ba.transmitted:Q.make('impact-work','0'),
   beast:Q.make('impact-work','0')},
  outcomes:{player,beast:Combat.harm(s,b,0)},playerCost:0,beastCost:cost,
  after:{player:condition(p),beast:condition(b)},rngBefore:rng,rngAfter:s.rngState,
  position:{separation:Q.make('distance',separation+em),elapsed:Q.make('elapsed',end),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:separation+em===extent,surfaceClearance:Q.make('distance',separation+em-extent),
   ...(aftermath?{aftermath}:{})},...(aftermath?{aftermath}:{}),
  objective:null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({resolve,formTimed,expireAt,clear});
