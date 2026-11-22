'use strict';
// #189 P4: actual simultaneous THREE BODY collinear impact. The existing
// tactical exchange owns time/wounds; this owner proves intersection,
// impulse, material loss and independent partner choice BEFORE consequence.
// Initial both outer bodies genuinely move toward the third stationary
// body; conserved total momentum is exactly zero, so no invented residual
// trajectory, grip, extra strike or automatic companion protection.
// This is a bounded physical law, not a universal collision solver.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),
 Combat=require('./combat'),Agency=require('./combat-agency'),
 Partner=require('./tactical-partner-support'),
 Provenance=require('./combat-provenance'),H=require('./unified'),
 Impact=require('./tactical-impact'),E=require('../engine');
const ORIGIN='original-source-three-body-impact-braking-v2',
 WITNESS='gm-witnessed-three-body-contact-braking-v2',
 US=1000000n,MAX_MASS=1000000n;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function n(q,k){if(q?.kind!==k)throw Error('Exact witnessed three-body physical quantity required');return Q.validate(q);}
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,
 dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function source(s,w){
 const id=w?.partnerId,b=s.beasts?.[id];
 if(typeof id!=='string'||id===s.battle?.beastId||
  !s.player.partnerIds?.includes(id)||!Partner.individual(s,id)||
  b?.location!==s.world.location||b.away===true)
  throw Error('An actual voluntary original separate local companion is required for three-body contact');
 const a=Provenance.assessed(s,id,{allowUsed:true});
 if(!a.stats||!b.combatAssessment?.interceptionTissue||
  !b.combatAssessment?.collisionBodyMass)
  throw Error('A real individual companion tissue, measured mass and combat assessment are required');
 const enemy=s.beasts?.[s.battle.beastId];
 if(!enemy?.combatAssessment?.collisionBodyMass)
  throw Error('The actually encountered original opponent requires its own measured mass');
 return {id,b,enemy,a};
}
function prepare(s,event,intent){
 const w=event?.details?.threeBodyCollision;
 if(w===undefined)return null;
 if(s?.mechanicsVersion!==2||intent!=='three_body_contact'||
  s.battle?.mode!=='tactical-v2'||event?.type!=='story'||
  s.table?.realm?.riftWalk?.active)
  throw Error('Original observed three-body tactical contact is required');
 const {id,a}=source(s,w);
 H.ensureBeast(s,{beastId:id,...a.stats});
 const c=Combat.get(s,'beast:'+id);
 if(c.status!=='ok'||c.stamina<2||c.ward||c.conditions?.length||
  c.reactionUsed||c.wounds.some(x=>x>0))
  throw Error('Actual local third body is not currently able to brace at contact');
 return {beastId:id,originalAssessmentHash:hash(s.beasts[id].combatAssessment)};
}
function individualChoice(s,b){
 const pair=Partner.individual(s,b.id);
 if(!pair||pair.welfareContext.carePriority||pair.welfareContext.distressed)
  return false;
 const draw=Crypto.createHash('sha256').update([s.seed,b.id,
  s.battle.tacticalOpening.seal,s.battle.round,
  'three-independent-bodies-voluntary-centre-contact-v2'].join('|')).digest()[0]%100;
 const chance=Math.min(72,Math.max(8,Math.floor(pair.trust/3)+
  Math.floor(pair.willingness/3)+Math.floor(pair.respect/6)));
 return draw<chance;
}
function law(w,position,companion,enemy){
 if(!w||Object.keys(w).sort().join('|')!==
  'allThreeBodiesContactAtSameTime|beastEffectiveMass|contactAt|currentThreeBodyForceObservation|enemyEffectiveMass|enemyRadius|enemyStart|enemyTissue|enemyTowardSpeed|noExternalImpulseOrAddedAttack|noGuardOrBarrierEnergyConversion|noUnobservedFourthBodyOrRotationalCoupling|opponentAssessmentHash|origin|partnerAssessmentHash|partnerEffectiveMass|partnerId|partnerRadius|partnerStart|playerEffectiveMass|playerRadius|playerStart|playerTissue|playerTowardSpeed'+(w.postImpactBraking===undefined?'':'|postImpactBraking')+'|sourceContactRegion|transmittedEnergyPermille'||
  w.origin!==WITNESS||w.allThreeBodiesContactAtSameTime!==true||
  w.noExternalImpulseOrAddedAttack!==true||
  w.noGuardOrBarrierEnergyConversion!==true||
  w.noUnobservedFourthBodyOrRotationalCoupling!==true||
  !prose(w.currentThreeBodyForceObservation)||
  w.partnerId!==companion.id||
  w.partnerAssessmentHash!==hash(companion.combatAssessment)||
  w.opponentAssessmentHash!==hash(enemy.combatAssessment)||
  w.sourceContactRegion!==companion.combatAssessment.interceptionTissue?.contactRegion||
  n(w.contactAt,'elapsed')!==US)
  throw Error('Source-owned simultaneous real three-body contact and original mass/tissue references required');
 const mp=n(w.playerEffectiveMass,'mass'),mb=n(w.partnerEffectiveMass,'mass'),
  me=n(w.enemyEffectiveMass,'mass');
 if(!eq(w.beastEffectiveMass,w.enemyEffectiveMass))
  throw Error('Redundant wild-animal mass contradicts its original assessed body');
 if([mp,mb,me].some(x=>x<1000n||x>MAX_MASS)||
  !eq(w.partnerEffectiveMass,companion.combatAssessment.collisionBodyMass)||
  !eq(w.enemyEffectiveMass,enemy.combatAssessment.collisionBodyMass))
  throw Error('Actual original individually measured three-body masses disagree');
 const px=n(w.playerStart,'distance'),cx=n(w.partnerStart,'distance'),
  ex=n(w.enemyStart,'distance'),
  rp=n(w.playerRadius,'distance'),rc=n(w.partnerRadius,'distance'),
  re=n(w.enemyRadius,'distance'),
  vp=n(w.playerTowardSpeed,'speed'),ve=n(w.enemyTowardSpeed,'speed');
 if([rp,rc,re].some(x=>x<1n||x>1500n)||
  [vp,ve].some(x=>x<1n||x>5000n)||
  !(px<cx&&cx<ex)||px+rp>=cx-rc||cx+rc>=ex-re||
  px+vp+rp!==cx-rc||ex-ve-re!==cx+rc||
  ex-px!==n(position.separation,'distance')||
  rp+re!==n(position.extent,'distance'))
  throw Error('Three bodies do not reach real simultaneous first-second contact');
 const initialNum=mp*vp*vp+me*ve*ve,den=2000000n,
  totalMass=mp+mb+me,momentum=mp*vp-me*ve,
  magnitude=momentum<0n?-momentum:momentum;
 if(initialNum%den||magnitude%totalMass)
  throw Error('Exact three-body kinetic energy or impulse is fractional');
 const velocity=magnitude/totalMass,residualNum=totalMass*velocity*velocity;
 if(residualNum%den)throw Error('Unresolved exact post-contact kinetic energy');
 const initialWork=initialNum/den,brakingWork=residualNum/den,
  energy=initialWork-brakingWork;
 if(energy<0n)throw Error('Inelastic source creates unphysical impact energy');
 let postMotion=null;
 if(velocity>0n){
  const z=w.postImpactBraking;
  if(!z||Object.keys(z).sort().join('|')!==
   'actualFreeCommonMotion|commonDisplacement|groundDissipatedWork|groundResistanceObservation|noAdditionalContactOrActivePower|observedBodySupport|supportedDeceleration'||
   z.actualFreeCommonMotion!==true||z.noAdditionalContactOrActivePower!==true||
   !prose(z.groundResistanceObservation)||!prose(z.observedBodySupport))
   throw Error('Unbalanced triple collision needs real original ground braking evidence');
  const a=n(z.supportedDeceleration,'acceleration');
  if(a<1n||a>10000n||(velocity*US)%a)
   throw Error('Unresolved original common braking acceleration or duration');
  const t=velocity*US/a,travelNum=velocity*t;
  if(t<1n||t>3000000n||travelNum%(2n*US))
   throw Error('Post-contact momentum cannot be stopped in original committed interval');
  const distance=travelNum/(2n*US);
  if(!eq(z.commonDisplacement,Q.make('distance',distance))||
   !eq(z.groundDissipatedWork,Q.make('impact-work',brakingWork)))
   throw Error('Actual braking ground work or body displacement is not conserved');
  postMotion={originalSharedSpeed:Q.make('speed',velocity),
   direction:momentum>0n?'toward-opponent-side':'toward-player-side',
   elapsed:Q.make('elapsed',t),
   commonDisplacement:Q.make('distance',distance),
   groundDissipation:Q.make('impact-work',brakingWork),
   finalSharedSpeed:Q.make('speed','0'),
   noAdditionalPatientImpactOrRestraint:true};
 }else if(w.postImpactBraking!==undefined)
  throw Error('Balanced contact has no second source of braking energy');
 const part=w.transmittedEnergyPermille;
 if(!part||Object.keys(part).sort().join('|')!=='enemy|ground|partner|player'||
  Object.values(part).some(x=>!Number.isInteger(x)||x<0||x>1000)||
  Object.values(part).reduce((a,b)=>a+b,0)!==1000)
  throw Error('Original impact patient and ground work must conserve');
 const transmitted={};
 for(const k of ['player','partner','enemy','ground']){
  const share=energy*BigInt(part[k]);
  if(share%1000n)throw Error('Fractional patient-specific original impact transmission');
  transmitted[k]=Q.make('impact-work',share/1000n);
 }
 const tissue={player:w.playerTissue,partner:companion.combatAssessment.interceptionTissue,enemy:w.enemyTissue};
 const steps={};
 for(const k of ['player','partner','enemy']){
  steps[k]=Impact.tissue(tissue[k],n(transmitted[k],'impact-work'),{field:true});
  if(steps[k]===5)throw Error('Actual three-body Mortal patient timing is not source-supported');
 }
 return {kind:ORIGIN,companionId:companion.id,
  sourceHash:hash(w),originalEnergy:Q.make('impact-work',initialWork),
   impactDissipation:Q.make('impact-work',energy),
   residualKineticEnergy:Q.make('impact-work',brakingWork),
  transmitted,steps,contactAt:w.contactAt,
   ...(postMotion?{postMotion}:{}),
  playerDisplacement:Q.make('distance',vp),
  opponentDisplacement:Q.make('distance',ve),
  partnerDisplacement:Q.make('distance','0'),
  remainingOriginalVelocity:Q.make('speed','0'),
  balancedTotalMomentum:momentum===0n,momentumConserved:true,
   simultaneousInelasticContact:true,
  noAdditionalAttackRoll:true,noFutureControlOrAutomaticTreatment:true};
}
function resolve(s,{position,event,index,p,b,weapon,physical,prior}){
 const w=event.details?.threeBodyCollision;
 if(weapon||!w||s.mechanicsVersion!==2||
  s.battle?.mode!=='tactical-v2'||position?.aftermath||
  !p||!b||p.status!=='ok'||b.status!=='ok'||
  p.stamina<2||b.stamina<1||p.ward||b.ward||
  p.wounds.some(x=>x>0)||b.wounds.some(x=>x>0)||
  p.conditions?.length||b.conditions?.length||
  physical.unresolvedCompatibility.length||
  !physical.modelledBaseline?.speed||
  n(physical.modelledBaseline.speed,'speed')<n(w.playerTowardSpeed,'speed'))
  throw Error('Actual uninjured original bodies and individually supported movement required for three-body impact');
 const participant=source(s,w),c=Combat.get(s,'beast:'+participant.id);
 if(c.status!=='ok'||c.stamina<2||c.conditions?.length||c.ward||
  c.wounds.some(x=>x>0)||!individualChoice(s,participant.b))
  throw Error('Companion did not independently choose the physically possible centre contact');
 const independentDecision=Agency.choose(s);
 if(independentDecision.plan!=='attack')
  throw Error('Original opponent did not independently commit to the approaching three-body contact');
 const geometry={separation:position.separation,
  extent:Q.add(event.details.playerForwardExtent,event.details.beastForwardExtent)};
 const physics=law(w,geometry,participant.b,participant.enemy),
  before=body(c),rngBefore=s.rngState;
 p.stamina-=2;b.stamina-=1;c.stamina-=2;
 // The three contacts occur at the same instant. Resolve all original
 // wound consequences from the same pre-impact geometry and one fixed
 // energy partition; no later attack check cancels another contact.
 const effects={
  player:Combat.harm(s,p,physics.steps.player,{nonlethal:false}),
  beast:Combat.harm(s,b,physics.steps.enemy,{nonlethal:false,privateDisplay:true}),
  partner:Combat.harm(s,c,physics.steps.partner,{nonlethal:false,privateDisplay:true})
 };
 H.sync(s);
 const remaining=Q.add(position.elapsed,Q.make('elapsed',
  US+(physics.postMotion?n(physics.postMotion.elapsed,'elapsed'):0n)));

 const centre=n(position.separation,'distance')-
  n(physics.playerDisplacement,'distance')-
  n(physics.opponentDisplacement,'distance');
 const gap=centre-n(geometry.extent,'distance'),
  aftermath=p.status!=='ok'||b.status!=='ok'?{
   playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
   dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 return {intent:'three_body_contact',decision:independentDecision,
  enemyAction:'independently-committed-collision',
  playerAction:{attempted:true,reachable:true,check:null},
  beastAction:{attempted:true,reachable:true,check:null},
  collision3:physics,companionCollision:{beastId:participant.id,
   combatantId:'beast:'+participant.id,before,after:body(c),
   effect:effects.partner,sourceAssessmentHash:hash(participant.b.combatAssessment),
   independentContact:true,staminaCost:2},
  outcomes:{player:effects.player,beast:effects.beast},
  playerCost:2,beastCost:1,after:{
   player:body(p),beast:body(b)
  },rngBefore,rngAfter:s.rngState,
  position:{separation:Q.make('distance',centre),elapsed:remaining,
   extent:geometry.extent,ended:false,steps:index,
   contactEstablished:false,surfaceClearance:Q.make('distance',gap),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),
  objective:null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,prepare,law,resolve,individualChoice,body,source});
