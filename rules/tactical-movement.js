'use strict';
// #189 P3 first narrow movement slice. Four seconds, 1m, rest to
// rest triangular velocity profile. No contact, turn-based free strike,
// unmeasured peak speed, impact inference, global microscopic ticks or
// fake unconditional escape. Only direct observed supported open lanes.
// Keep sub-minute combat time local until a supported world-time boundary.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),Q=require('./typed-quantity'),
 Combat=require('./combat'),Agency=require('./combat-agency');
const WITNESS='gm-witnessed-tactical-open-lane-v2',ORIGIN='candidate-tactical-movement-v2',
 RESUME='gm-witnessed-tactical-remaining-lane-v2',CONTINUATION='candidate-tactical-movement-continuation-v2',
 T=4000000n,D=1000n,MAX=14;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 intents=['approach','yield_space','hold'];
// Symmetric acceleration/deceleration over T/2 each. This is a
// specified gentle gait, not a body's maximum acceleration or braking.
const demand=Object.freeze({speed:Q.make('speed','500'),acceleration:Q.make('acceleration','250')});
function evidence(s,event,opening,index,elapsed,separation){
 const d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==WITNESS||d.actorId!==opening.actorId||d.beastId!==opening.beastId||
  d.location!==opening.location||d.openingSeal!==s.battle.tacticalOpening.seal||d.step!==index||
  !eq(d.elapsed,Q.make('elapsed',elapsed))||!eq(d.separation,Q.make('distance',separation))||
  !prose(d.playerLane)||!prose(d.beastLane)||!prose(d.observedBeastLocomotionSupport)||
  d.clearSeparateOneMetreLanes!==true||d.stableFooting!==true||d.unassistedRestToRest!==true)
  throw Error('Current witnessed clear lanes and actual individual locomotion support required');
 return d;
}
function law(intent,plan,separation,playerStamina,enemyStamina,d){
 if(!intents.includes(intent)||!['attack','hold','retreat'].includes(plan)||!Number.isInteger(playerStamina)||!Number.isInteger(enemyStamina))
  throw Error('Original movement choices and current stamina required');
 const p=intent==='approach'?-D:intent==='yield_space'?D:0n,
  e=plan==='attack'?-D:plan==='retreat'?D:0n;
 const costP=p===0n?0:1,costE=e===0n?0:1;
 if(separation<2000n||separation>17000n+28n*D||playerStamina<costP||enemyStamina<costE)
  throw Error('Contact, exhaustion or extended movement requires another supported tactical resolution');
 // A near-contact boundary is explicitly witnessed for THIS encounter.
 // It is not a universal reach, body radius, hit condition or collision.
 // The existing full gait remains exact 1m, 4s. An event stops the
 // resolver (not the bodies) at the first supported threshold crossing.
 let time=T,pp=p,ee=e,pending=null;
 if(p+e<0n&&separation+p+e<=2000n){
  const boundary=d?.nearContactBoundary;
  if(separation<=2000n||!boundary||!eq(boundary.separation,Q.make('distance','2000'))||
   !prose(boundary.observedClearance)||boundary.noContactAtBoundary!==true)
   throw Error('Actual witnessed near-contact boundary required before closing further');
  const gap=separation-2000n;
  // Current source-generated range is integer metres and previous
  // uninterrupted steps are integer metres. Hence reachable crossing
  // times for this narrow law are exact midpoint or endpoint only.
  if(gap===1000n&&p===-D&&e===-D){time=T/2n;pp=p/2n;ee=e/2n;}
  else if(separation+p+e!==2000n)throw Error('Unsupported fractional interception requires a broader trajectory law');
  const partial=time<T;
  const velocity=Q.make('speed',partial?'500':'0');
  pending={kind:'near-contact-boundary',separation:Q.make('distance','2000'),
   remainingCommittedTime:Q.make('elapsed',T-time),
   playerVelocity:{direction:pp===0n||!partial?'stationary':'toward',speed:pp===0n?Q.make('speed','0'):velocity},
   beastVelocity:{direction:ee===0n||!partial?'stationary':'toward',speed:ee===0n?Q.make('speed','0'):velocity},
   playerUncompletedDisplacement:Q.make('distance',pp-p),beastUncompletedDisplacement:Q.make('distance',ee-e),
   movementInterrupted:partial,contactEstablished:false,requiresContinuation:true};
 }
 return {playerDisplacement:Q.make('distance',pp<0n?-pp:pp),playerDirection:pp<0n?'toward':pp>0n?'away':'stationary',
  beastDisplacement:Q.make('distance',ee<0n?-ee:ee),beastDirection:ee<0n?'toward':ee>0n?'away':'stationary',
  separation:Q.make('distance',separation+pp+ee),playerCost:costP,enemyCost:costE,
  elapsed:Q.make('elapsed',time),motionDemand:demand,noContactOrAttack:true,...(pending?{pending}: {})};
}
// Resolve only the exact already committed midpoint deceleration.
 // Body extents are scene-observed geometry, NOT mass, attack damage,
 // maximum reach, or a caller-selected contact result.
function continuationLaw(s,event,opening,parent,pending,elapsed,separation){
 const d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==RESUME||d.actorId!==opening.actorId||d.beastId!==opening.beastId||
  d.location!==opening.location||d.openingSeal!==s.battle.tacticalOpening.seal||
  d.interruptedReceipt!==parent.seal||!eq(d.elapsed,Q.make('elapsed',elapsed))||
  !eq(d.separation,Q.make('distance',separation))||!prose(d.bodyGeometryObservation)||
  !prose(d.brakingAndFootingObservation)||d.fixedFacingBodyExtents!==true||
  d.remainingLaneUnobstructed!==true||d.noActiveReinforcement!==true)
  throw Error('Actual remaining lane and body clearance witness required');
 if(!pending?.movementInterrupted||separation!==2000n||
  !eq(pending.remainingCommittedTime,Q.make('elapsed','2000000'))||
  !eq(pending.playerVelocity,{direction:'toward',speed:Q.make('speed','500')})||
  !eq(pending.beastVelocity,{direction:'toward',speed:Q.make('speed','500')})||
  !eq(pending.playerUncompletedDisplacement,Q.make('distance','500'))||
  !eq(pending.beastUncompletedDisplacement,Q.make('distance','500')))
  throw Error('Only actual symmetric midpoint deceleration is supported');
 const pe=d.playerForwardExtent,be=d.beastForwardExtent;
 if(pe?.kind!=='distance'||be?.kind!=='distance')throw Error('Typed observed forward body extents required');
 const p=Q.validate(pe),b=Q.validate(be),end=separation-1000n;
 if(p<=0n||b<=0n)throw Error('Positive observed forward body extents required');
 if(p+b>end)return require('./tactical-collision').onset(separation,p+b,d.collisionSupport);
 if(d.collisionSupport!==undefined)throw Error('Collision evidence cannot substitute for actual collision geometry');
 const gap=end-p-b;
 // Monotonic approach, no intersection before the endpoint. Both
 // velocities reach zero exactly at completion; never infer impact
 // force, damage, grapple, consent, or successful attack from touching.
 return {separation:Q.make('distance',end),elapsed:Q.make('elapsed',T/2n),
  playerDisplacement:Q.make('distance','500'),beastDisplacement:Q.make('distance','500'),
  playerVelocity:{direction:'stationary',speed:Q.make('speed','0')},
  beastVelocity:{direction:'stationary',speed:Q.make('speed','0')},
  surfaceClearance:Q.make('distance',gap),contactEstablished:gap===0n,
  playerCost:0,enemyCost:0,noImpactOrDamageInference:true,requiresCloseRangeResolution:true};
}
function fit(c){return c?.status==='ok'&&Array.isArray(c.wounds)&&c.wounds.every(n=>n===0)&&!c.conditions?.length&&Combat.penalty(c)===0;}
function read(s,opening){
 const f=s.battle,rows=f.tacticalMovement||[],p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(!Array.isArray(rows)||rows.length>MAX||f.round!==rows.length+1||
  !Number.isInteger(opening.playerStamina)||!Number.isInteger(opening.enemyStamina)||
  opening.playerStamina<0||opening.enemyStamina<0)
  throw Error('Invalid tactical movement chronology');
 let separation=Q.validate(opening.separation),elapsed=0n,ps=opening.playerStamina,bs=opening.enemyStamina,pending=null;
 const used=new Set();
 for(let i=0;i<rows.length;i++){
  const row=rows[i],q=row?.source;
  if(pending||!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.openingSeal!==f.tacticalOpening.seal||q.index!==i+1||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||q.playerBefore!==ps||q.beastBefore!==bs)
   throw Error('Unverified tactical movement receipt');
  const d=evidence(s,q.witness,opening,i+1,elapsed,separation);
  // Reuse the exact deterministic original independent decision. Within
  // this no-contact slice no wounds or status transitions are permitted.
  const projected={...s,battle:{...f,round:i+1}};
  const chosen=Agency.choose(projected);
  if(!eq(chosen,q.independentDecision))throw Error('Unverified original tactical independent decision');
  const result=law(q.intent,chosen.plan,separation,ps,bs,d);
  if(!eq(result,q.result))throw Error('Unverified tactical movement geometry or expense');
  separation=Q.validate(result.separation);elapsed+=Q.validate(result.elapsed);pending=result.pending||null;ps-=result.playerCost;bs-=result.enemyCost;used.add(q.witnessHash);
 }
 let closeRange=null;
 const continuation=f.tacticalContinuation;
 if(continuation!==undefined){
  const q=continuation?.source,parent=rows.at(-1);
  if(!pending||!parent||!q||continuation.seal!==hash(q)||q.origin!==CONTINUATION||
   q.openingSeal!==f.tacticalOpening.seal||q.interruptedReceipt!==parent.seal||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash))
   throw Error('Unverified interrupted movement continuation');
  closeRange=continuationLaw(s,q.witness,opening,parent,pending,elapsed,separation);
  if(!eq(closeRange,q.result))throw Error('Unverified remaining movement geometry');
  separation=Q.validate(closeRange.separation);elapsed+=Q.validate(closeRange.elapsed);pending=null;
 }
 const impact=require('./tactical-impact').read(s,opening,closeRange,Q.make('elapsed',elapsed),ps,bs);
 if(!impact&&(p.stamina!==ps||b.stamina!==bs||s.player.stamina!==ps||
  (rows.length&&(!fit(p)||!fit(b)||s.player.conditions?.length))))
  throw Error('Tactical movement does not match canonical physical condition');
 return {steps:rows.length,separation:Q.make('distance',separation),elapsed:Q.make('elapsed',elapsed),pending,closeRange,impact};
}
function step(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||Object.keys(extra).length||
  !intents.includes(intent)||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual isolated movement intent and current witness required');
 const f=s.battle,o=f.tacticalOpening.source,view=require('./encounter').sceneStatus(s).tactical,
  physical=require('./physical-capability').readPlayer(s),p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(view.pendingContact)throw Error('Resolve the suspended near-contact event before another movement');
 if(view.closeRange)throw Error('Close-range physical resolution is required before another movement');
 if(view.movementSteps>=MAX||!fit(p)||!fit(b)||s.player.conditions?.length||
  physical.unresolvedCompatibility.length||!physical.modelledBaseline||
  Q.compare(demand.speed,physical.modelledBaseline.speed)>0||
  Q.compare(demand.acceleration,physical.modelledBaseline.acceleration)>0)
  throw Error('Current condition or physical movement support unresolved');
 const elapsed=Q.validate(view.elapsed),separation=Q.validate(view.separation),index=view.movementSteps+1,
  witness=structuredClone(s.log[witnessIndex]),witnessHash=hash(witness);
 const d=evidence(s,witness,o,index,elapsed,separation);
 if((f.tacticalMovement||[]).some(x=>x.source.witnessHash===witnessHash))throw Error('Original movement opportunity already resolved');
 // No uncertainty about this specifically witnessed gentle clear-lane
 // movement; no redundant D20. The existing enemy decision comes first.
 const independentDecision=Agency.choose(s),result=law(intent,independentDecision.plan,separation,p.stamina,b.stamina,d);
 const source={origin:ORIGIN,openingSeal:f.tacticalOpening.seal,index,witness,witnessHash,intent,independentDecision,
  playerBefore:p.stamina,beastBefore:b.stamina,result};
 // Postvalidation occurs on a private clone, preserving rejection atomicity.
 const trial=structuredClone(s),tf=trial.battle,tp=Combat.get(trial,'player'),tb=Combat.get(trial,tf.enemyId);
 tp.stamina-=result.playerCost;tb.stamina-=result.enemyCost;require('./unified').sync(trial);
 (tf.tacticalMovement||=[]).push({source,seal:hash(source)});tf.round++;
 C.event(trial,'combat',result.pending?'The movements reach the witnessed near-contact boundary; further action awaits physical resolution.':'Both individuals complete their supported movement or hold position; no contact occurs.',{
  separation:result.separation,elapsed:Q.make('elapsed',elapsed+Q.validate(result.elapsed)),playerDirection:result.playerDirection,beastDirection:result.beastDirection});
 const after=require('./encounter').sceneStatus(trial).tactical;
 Object.assign(s,trial);
 return {resolved:true,tactical:after,playerDirection:result.playerDirection,beastDirection:result.beastDirection,playerStaminaSpent:result.playerCost,noAttackOrDamage:true};
}
function resume(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||Object.keys(extra).length||
  intent!=='continue_motion'||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual interrupted motion continuation witness required');
 const f=s.battle,o=f.tacticalOpening.source,view=require('./encounter').sceneStatus(s).tactical;
 if(!view.pendingContact||f.tacticalContinuation!==undefined)
  throw Error('No unresolved interrupted motion to continue');
 const p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId),physical=require('./physical-capability').readPlayer(s);
 if(!fit(p)||!fit(b)||s.player.conditions?.length||physical.unresolvedCompatibility.length||
  !physical.modelledBaseline||Q.compare(demand.acceleration,physical.modelledBaseline.acceleration)>0)
  throw Error('Current remaining motion support unresolved');
 const parent=f.tacticalMovement.at(-1),elapsed=Q.validate(view.elapsed),separation=Q.validate(view.separation),
  witness=structuredClone(s.log[witnessIndex]),result=continuationLaw(s,witness,o,parent,view.pendingContact,elapsed,separation);
 const source={origin:CONTINUATION,openingSeal:f.tacticalOpening.seal,interruptedReceipt:parent.seal,witness,
  witnessHash:hash(witness),result};
 const trial=structuredClone(s);
 trial.battle.tacticalContinuation={source,seal:hash(source)};
 C.event(trial,'combat',result.collision?'The observed body surfaces meet before the committed movement finishes; impact and subsequent motion remain unresolved.':result.contactEstablished?'The committed approach finishes at rest, with the observed body surfaces just touching.':'The committed approach finishes at rest, with clearance between the observed bodies.',{
  separation:result.separation,surfaceClearance:result.surfaceClearance,elapsed:Q.make('elapsed',elapsed+Q.validate(result.elapsed)),
  contactEstablished:result.contactEstablished});
 const after=require('./encounter').sceneStatus(trial).tactical;
 Object.assign(s,trial);
 return {resolved:true,tactical:after,playerStaminaSpent:0,noNewIndependentDecision:true,noAttackOrDamage:true,
  ...(result.collision?{collisionPending:true}:{})};
}
module.exports=Object.freeze({WITNESS,RESUME,read,step,resume});
