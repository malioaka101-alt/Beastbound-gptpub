'use strict';
// #189 P3 first narrow movement slice. Four seconds, 1m, rest to
// rest triangular velocity profile. No contact, turn-based free strike,
// unmeasured peak speed, impact inference, global microscopic ticks or
// fake unconditional escape. Only direct observed supported open lanes.
// Keep sub-minute combat time local until a supported world-time boundary.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),Q=require('./typed-quantity'),
 Combat=require('./combat'),Agency=require('./combat-agency');
const WITNESS='gm-witnessed-tactical-open-lane-v2',ORIGIN='candidate-tactical-movement-v2',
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
function law(intent,plan,separation,playerStamina,enemyStamina){
 if(!intents.includes(intent)||!['attack','hold','retreat'].includes(plan)||!Number.isInteger(playerStamina)||!Number.isInteger(enemyStamina))
  throw Error('Original movement choices and current stamina required');
 const p=intent==='approach'?-D:intent==='yield_space'?D:0n,
  e=plan==='attack'?-D:plan==='retreat'?D:0n;
 const costP=p===0n?0:1,costE=e===0n?0:1;
 // The independent attack plan may begin an approach, but this narrow
 // resolver cannot cross into possible contact or declare a hit.
 if(separation+p+e<2000n||separation>17000n+28n*D||playerStamina<costP||enemyStamina<costE)
  throw Error('Contact, exhaustion or extended movement requires another supported tactical resolution');
 return {playerDisplacement:Q.make('distance',p<0n?-p:p),playerDirection:p<0n?'toward':p>0n?'away':'stationary',
  beastDisplacement:Q.make('distance',e<0n?-e:e),beastDirection:e<0n?'toward':e>0n?'away':'stationary',
  separation:Q.make('distance',separation+p+e),playerCost:costP,enemyCost:costE,
  elapsed:Q.make('elapsed',T),motionDemand:demand,noContactOrAttack:true};
}
function fit(c){return c?.status==='ok'&&Array.isArray(c.wounds)&&c.wounds.every(n=>n===0)&&!c.conditions?.length&&Combat.penalty(c)===0;}
function read(s,opening){
 const f=s.battle,rows=f.tacticalMovement||[],p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(!Array.isArray(rows)||rows.length>MAX||f.round!==rows.length+1||
  !Number.isInteger(opening.playerStamina)||!Number.isInteger(opening.enemyStamina)||
  opening.playerStamina<0||opening.enemyStamina<0)
  throw Error('Invalid tactical movement chronology');
 let separation=Q.validate(opening.separation),elapsed=0n,ps=opening.playerStamina,bs=opening.enemyStamina;
 const used=new Set();
 for(let i=0;i<rows.length;i++){
  const row=rows[i],q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.openingSeal!==f.tacticalOpening.seal||q.index!==i+1||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||q.playerBefore!==ps||q.beastBefore!==bs)
   throw Error('Unverified tactical movement receipt');
  evidence(s,q.witness,opening,i+1,elapsed,separation);
  // Reuse the exact deterministic original independent decision. Within
  // this no-contact slice no wounds or status transitions are permitted.
  const projected={...s,battle:{...f,round:i+1}};
  const chosen=Agency.choose(projected);
  if(!eq(chosen,q.independentDecision))throw Error('Unverified original tactical independent decision');
  const result=law(q.intent,chosen.plan,separation,ps,bs);
  if(!eq(result,q.result))throw Error('Unverified tactical movement geometry or expense');
  separation=Q.validate(result.separation);elapsed+=T;ps-=result.playerCost;bs-=result.enemyCost;used.add(q.witnessHash);
 }
 if(p.stamina!==ps||b.stamina!==bs||s.player.stamina!==ps||
  (rows.length&&(!fit(p)||!fit(b)||s.player.conditions?.length)))
  throw Error('Tactical movement does not match canonical physical condition');
 return {steps:rows.length,separation:Q.make('distance',separation),elapsed:Q.make('elapsed',elapsed)};
}
function step(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||Object.keys(extra).length||
  !intents.includes(intent)||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual isolated movement intent and current witness required');
 const f=s.battle,o=f.tacticalOpening.source,view=require('./encounter').sceneStatus(s).tactical,
  physical=require('./physical-capability').readPlayer(s),p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(view.movementSteps>=MAX||!fit(p)||!fit(b)||s.player.conditions?.length||
  physical.unresolvedCompatibility.length||!physical.modelledBaseline||
  Q.compare(demand.speed,physical.modelledBaseline.speed)>0||
  Q.compare(demand.acceleration,physical.modelledBaseline.acceleration)>0)
  throw Error('Current condition or physical movement support unresolved');
 const elapsed=Q.validate(view.elapsed),separation=Q.validate(view.separation),index=view.movementSteps+1,
  witness=structuredClone(s.log[witnessIndex]),witnessHash=hash(witness);
 evidence(s,witness,o,index,elapsed,separation);
 if((f.tacticalMovement||[]).some(x=>x.source.witnessHash===witnessHash))throw Error('Original movement opportunity already resolved');
 // No uncertainty about this specifically witnessed gentle clear-lane
 // movement; no redundant D20. The existing enemy decision comes first.
 const independentDecision=Agency.choose(s),result=law(intent,independentDecision.plan,separation,p.stamina,b.stamina);
 const source={origin:ORIGIN,openingSeal:f.tacticalOpening.seal,index,witness,witnessHash,intent,independentDecision,
  playerBefore:p.stamina,beastBefore:b.stamina,result};
 // Postvalidation occurs on a private clone, preserving rejection atomicity.
 const trial=structuredClone(s),tf=trial.battle,tp=Combat.get(trial,'player'),tb=Combat.get(trial,tf.enemyId);
 tp.stamina-=result.playerCost;tb.stamina-=result.enemyCost;require('./unified').sync(trial);
 (tf.tacticalMovement||=[]).push({source,seal:hash(source)});tf.round++;
 C.event(trial,'combat','Both individuals complete their supported movement or hold position; no contact occurs.',{
  separation:result.separation,elapsed:Q.make('elapsed',elapsed+T),playerDirection:result.playerDirection,beastDirection:result.beastDirection});
 const after=require('./encounter').sceneStatus(trial).tactical;
 Object.assign(s,trial);
 return {resolved:true,tactical:after,playerDirection:result.playerDirection,beastDirection:result.beastDirection,playerStaminaSpent:result.playerCost,noAttackOrDamage:true};
}
module.exports=Object.freeze({WITNESS,read,step});
