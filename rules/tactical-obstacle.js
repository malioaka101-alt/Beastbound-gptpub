'use strict';
// #189 P3: one narrow, supported static obstacle contact at the midpoint
// of the committed gentle gait. Remaining player trajectory is stopped,
// not replayed; the independently committed separated beast gait continues.
const Q=require('./typed-quantity'),Combat=require('./combat'),H=require('./unified'),Impact=require('./tactical-impact');
const n=(q,k)=>{if(q?.kind!==k)throw Error('Exact typed obstacle geometry required');return Q.validate(q);};
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function resolve(s,{position,index,decision,enemyAction,pm,em,pc,bc,extent,separation,gap,d,physical,p,b,weapon}){
 const z=d.obstruction;
 if(weapon||!z||!prose(z.obstacleObservation)||!prose(z.supportAndStopObservation)||!prose(z.separateBeastLaneObservation)||
  z.fixedAnchoredBarrier!==true||z.noReboundOrFurtherBodyMotion!==true||z.noActiveReinforcement!==true||
  z.fullRemainingBeastLaneClear!==true||n(z.playerSurfaceTravelToContact,'distance')!==500n||
  n(z.contactTime,'elapsed')!==2000000n||gap<2000n||enemyAction==='strike'||pm!==-500n||
  gap+pm+em<500n)
  throw Error('Actual supported midpoint obstacle contact and independent clear lane required');
 const mass=n(z.playerEffectiveMass,'mass'),v=500n;
 if(mass<1000n||mass>1000000n||mass*v*v%2000000n!==0n)
  throw Error('Unsupported exact obstacle energy calibration');
 const energy=mass*v*v/2000000n,partition=z.absorbedEnergyPermille;
 if(!partition||Object.keys(partition).sort().join('|')!=='barrier|player'||
  Object.values(partition).some(x=>!Number.isInteger(x)||x<0||x>1000)||partition.player+partition.barrier!==1000||
  energy*BigInt(partition.player)%1000n)
  throw Error('Obstacle kinetic energy partition must conserve');
 const work=energy*BigInt(partition.player)/1000n,
  barrierWork=energy-work,
  Material=require('./tactical-material-response'),
  prior=z.materialAssessment===undefined?null:
   s.battle.tacticalMaterials?.[z.materialAssessment.materialSourceId]??null,
  material=z.materialAssessment===undefined?null:
   Material.resolve(z.materialAssessment,Q.make('impact-work',barrierWork),{
    location:s.world.location,now:s.world.minutes,previous:prior
   }),
  steps=Impact.tissue(z.playerTissue,work);
 if(p.wounds[0]||b.wounds[0]||p.stamina<pc||b.stamina<bc)
  throw Error('Unsupported repeated obstacle injury or movement expense');
 const rngBefore=s.rngState;p.stamina-=pc;b.stamina-=bc;
 const outcomes={player:Combat.harm(s,p,steps),beast:Combat.harm(s,b,0)};
 if(s.rngState!==rngBefore||p.status!=='ok'||b.status!=='ok')throw Error('Unsupported higher obstacle injury');
 H.sync(s);
 if(material){
  (s.battle.tacticalMaterials||={})[material.featureId]=Material.record(material);
 }
 const cond=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 const end=separation+pm+em,elapsed=Q.add(position.elapsed,Q.make('elapsed','4000000'));
 return {intent:'obstructed_advance',decision,enemyAction,contactAt:Q.make('elapsed','2000000'),
  playerAction:{attempted:false,reachable:false,check:null},beastAction:{attempted:false,reachable:false,check:null},
  obstruction:{kind:'anchored-obstacle-contact',contactAt:Q.make('elapsed','2000000'),incomingSpeed:Q.make('speed',v),
   plannedPlayerTravel:Q.make('distance','1000'),actualPlayerTravel:Q.make('distance','500'),
   remainingPlayerTravelCancelled:Q.make('distance','500'),incomingKineticWork:Q.make('impact-work',energy),
   playerAbsorbed:Q.make('impact-work',work),barrierAbsorbed:Q.make('impact-work',energy-work),
   playerVelocityAfter:Q.make('speed','0'),beastCompletedIndependentGait:true,noExtraRoll:true,
   ...(material?{materialResponse:material,noUniversalBarrierInvulnerability:true}:{})},
  outcomes,playerCost:pc,beastCost:bc,after:{player:cond(p),beast:cond(b)},rngBefore,rngAfter:s.rngState,
  position:{separation:Q.make('distance',end),elapsed,extent:Q.make('distance',extent),ended:false,steps:index,contactEstablished:false,surfaceClearance:Q.make('distance',end-extent)},
  objective:null,noFuturePursuitGuarantee:true};
}
// The original precise work-transfer ledger is PRIVATE mechanical evidence.
// A player may see that a surface was struck, fractured and/or still
// stopped them, but not the invisible exact energy of a measured wall.
function observed(result){
 if(!result||result.kind!=='anchored-obstacle-contact'||
  result.beastCompletedIndependentGait!==true||
  result.noExtraRoll!==true)
  throw Error('Only an actual resolved original physical obstruction may be narrated');
 const material=result.materialResponse;
 return {observedActualContact:true,
  playerMovementStoppedAtTheObstacle:true,
  otherWildIndividualContinuedIndependentMotion:true,
  ...(material?{
   observedSurfaceState:{
    face:material.primaryFace,
    // Already witnessed bodily stop supports this observation; it says
    // nothing about the remaining unobserved structural energy capacity.
    supportHeldDuringThisImpact:true,
    visiblyFractured:material.materialFailure===true,
    noAutomaticGapOrFurtherCollapse:true
   }
  }:{surfaceCondition:'not independently assessed'}),
  noHiddenMaterialCapacityOrExactEnergyDisclosed:true,
  noUnmeasuredFollowupCollisionInferred:true};
}
module.exports=Object.freeze({resolve,observed});
