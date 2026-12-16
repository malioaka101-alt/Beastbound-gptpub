'use strict';
// #189 P3 temporary, actively supervised local physical containment.
// Not a beast ownership or social arrangement. The encounter remains
// active; independent intentions, physical capacity, escape and release
// are still real. No offscreen confinement is assumed from this slice.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),H=require('./unified');
const n=(q,k)=>{if(q?.kind!==k)throw Error('Typed existing enclosure and current support required');return Q.validate(q);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const cond=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function resolve(s,{position,intent,decision,index,extent,separation,gap,pe,be,d,physical,p,b,weapon}){
 const z=d.containmentCalibration,active=position.containment;
 if(weapon||!z||!prose(z.existingEnclosureObservation)||!prose(z.originalMechanismObservation)||
  !prose(z.currentAnimalSupportObservation)||!prose(z.clearInteriorAndExteriorObservation)||
  typeof z.enclosureId!=='string'||!/^[a-z][a-z0-9_-]{4,60}$/.test(z.enclosureId)||
  z.existingAnchoredGateAndContinuousWalls!==true||z.noCrushingClosingIntersection!==true||
  z.playerRemainsOutsideEnclosure!==true||z.noActivePowerOrAssistedBeastMovement!==true||
  z.noOwnerOrConsentChange!==true||z.animalHasBreathingRoomAndSafeFooting!==true||
  (intent==='capture'?!!active:!active))
  throw Error('Actual existing safe enclosure, supervised current containment and original mechanism required');
 const gate=n(z.gatePlane,'distance'),rear=n(z.rearBoundary,'distance'),lever=n(z.operatorReach,'distance'),
  resistance=n(z.operatingResistance,'force'),force=n(z.playerOperatingForce,'force'),
  support=n(z.gateSupportedForce,'force'),beastForce=n(z.currentBeastContactForce,'force');
 if(gate<=pe||rear<=gate+2n*be||rear>45000n||lever>500n||!resistance||resistance>100n||
  !force||force>100n||force>n(physical.modelledBaseline.force,'force')||
  !support||!beastForce||support>10000n||beastForce>10000n||
  n(z.gateOperatingTime,'elapsed')!==1000000n||
  position.extent&&!eq(position.extent,Q.make('distance',extent)))
  throw Error('Unsupported witnessed enclosure geometry or mechanical capacity');
 const original={enclosureId:z.enclosureId,location:s.world.location,gatePlane:z.gatePlane,rearBoundary:z.rearBoundary,gateSupportedForce:z.gateSupportedForce};
 if(active&&(!eq(active.enclosure,original)||z.gateCurrentlyLatched!==true)||!active&&z.gateCurrentlyLatched!==false)
  throw Error('Existing containment mechanism cannot be changed retrospectively');
 const near=gate+be,far=rear-be;
 if(separation<near||separation>far||gap<500n)
  throw Error('The actual beast is not inside the original enclosure');
 const pc=intent==='maintain_containment'?0:1;
 const enemyAction=b.stamina<1?'exhausted':decision.plan==='attack'?'approach':decision.plan==='retreat'?'retreat':'hold',
  bc=['approach','retreat'].includes(enemyAction)?1:0;
 if(p.stamina<pc||b.stamina<bc)
  throw Error('Insufficient actual containment action effort');
 let em=enemyAction==='approach'?-1000n:enemyAction==='retreat'?1000n:0n;
 let barrierTest=null;
 // Only an already stationary local barrier push is supported at the
 // boundary. Do not convert an approaching collision into a free stop.
 if(active&&intent==='maintain_containment'&&enemyAction==='approach'&&separation===near&&z.stationarySafeGatePush===true){
  em=0n;
  if(beastForce>support)throw Error('Gate failure requires the actual material breach and injury owner');
  barrierTest={animalAttemptedContact:true,barrierHeld:true,actualDemand:Q.make('force',beastForce),supportedResistance:Q.make('force',support),noImpactOrAutomaticObedience:true};
 }
 const end=separation+em;
 if(end<near||end>far||end-extent<0n)
  throw Error('Committed animal motion intersects an unsupported enclosure boundary');
 if(intent==='capture'&&support<beastForce)throw Error('Current enclosure capacity cannot support this calibrated animal contact');
 // Gate closes/opens before the end of the interval while body surfaces
 // remain clear of its swept region, as witnessed. The latch can fail.
 const rngBefore=s.rngState;p.stamina-=pc;b.stamina-=bc;
 let check=null,latched=!!active;
 if(intent==='capture'||intent==='release_containment'){
  if(force>=resistance){
   check=C.check(s,{modifier:Math.floor((s.player.attributes.dex-10)/2)+2*C.int(s.player.skills.survival.rank,'Survival rank',0,5),
    dc:14,difficultyContext:require('./situational-difficulty').forActor(d,'operation'),label:'Operate the supported enclosure latch',risky:false});
   if(check.success)latched=intent==='capture';
  }
 }
 const elapsed=Q.add(position.elapsed,Q.make('elapsed','4000000'));
 const containment=latched?{enclosure:original,establishedAt:active?.establishedAt??Q.add(position.elapsed,Q.make('elapsed','1000000')),
  lastSupportedAt:elapsed,supervisedOnly:true,noPartnershipOrOwnership:true}:null;
 const outcomes={player:Combat.harm(s,p,0),beast:Combat.harm(s,b,0)};H.sync(s);
 const beast=s.beasts[s.battle.beastId];
 if(!beast||beast.owner!==null||beast.consent||s.player.partnerIds.includes(beast.id))
  throw Error('Containment is no authority over a partnership or owned beast');
 return {intent,decision,enemyAction,contactAt:Q.make('elapsed','1000000'),
  playerAction:{attempted:pc>0,reachable:pc>0,check},beastAction:{attempted:bc>0,reachable:!!barrierTest,check:null},
  captureEvent:{kind:latched?(active?'containment-maintained':'physical-capture'):active?'containment-released':'capture-not-established',
   closedGate:latched,actualBarrierTest:barrierTest,supervisedOnly:true,encounterStillActive:true,
   noConsentOwnershipTrustOrProgressionChanged:true},
  outcomes,playerCost:pc,beastCost:bc,after:{player:cond(p),beast:cond(b)},rngBefore,rngAfter:s.rngState,
  position:{separation:Q.make('distance',end),elapsed,extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:false,surfaceClearance:Q.make('distance',end-extent),containment},
  objective:null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({resolve});
