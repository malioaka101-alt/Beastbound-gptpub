'use strict';
// #189 P3 actual elapsed pin objective, not a control-point bar.
// The original local arena owner supplies presence, consent, current
// physical condition, action commitment, the independent person's RNG,
// and the existing clock and canonical bodies. Only supported contact
// and measured restraint/escape interfaces; no binding/ownership.
const C=require('./core'),Q=require('./typed-quantity'),Combat=require('./combat'),H=require('./unified'),Impact=require('./tactical-impact');
const T=4000000n,CONTACT=1000000n;
const n=(q,k)=>{if(q?.kind!==k)throw Error('Typed local grapple force and interface proof required');return Q.validate(q);};
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function resolve(s,f,policy,pos,intent,decision,d,physical,person,a,b,index,motion){
 const enemy=decision.action,h=pos.hold,holder=h?.holder??null,cal=d.pinCalibration;
 if(!cal||!prose(cal.gripAndLeverageObservation)||!prose(cal.safeGroundAndReleaseObservation)||
  cal.onlySupportedControlledContact!==true||cal.noChokeOrJointInjury!==true||cal.refereeCanReleaseAtPin!==true||
  n(cal.gentleLocalWork,'impact-work')>10n||
  Impact.tissue(cal.playerTissue,n(cal.gentleLocalWork,'impact-work'))!==0||
  Impact.tissue(cal.opponentTissue,n(cal.gentleLocalWork,'impact-work'))!==0)
  throw Error('Actual calibrated safe continuous control and release witness required');
 const force={player:n(cal.playerHoldForce,'force'),opponent:n(cal.opponentHoldForce,'force')},
  resistance={player:n(cal.playerHoldResistance,'force'),opponent:n(cal.opponentHoldResistance,'force')},
  escape={player:n(cal.playerEscapeForce,'force'),opponent:n(cal.opponentEscapeForce,'force')};
 if([force.opponent,escape.opponent,...Object.values(resistance)].some(x=>x<=0n||x>100n))
  throw Error('Unsupported actual local grappling force');
 const Load=require('./tactical-physical-force');
 Load.validate(s,physical,cal.playerHoldForce,cal.playerHoldExtendedSupport);
 Load.validate(s,physical,cal.playerEscapeForce,cal.playerEscapeExtendedSupport);
 if(holder==='player'&&!['maintain','release'].includes(intent)||
  holder==='opponent'&&intent!=='escape'||
  !holder&&!['advance','yield','guard','grapple'].includes(intent))
  throw Error('Held bodies must resolve actual maintenance, escape or release before another action');
 if(holder&&!(holder==='player'?['escape'].includes(enemy):['maintain','release'].includes(enemy)))
  throw Error('Independent committed control response does not match actual hold');
 const modP=Math.floor((s.player.attributes.str-10)/2)+2*s.player.skills.combat.rank,
  modN=Math.floor((person.mechanicalFoundation.baselineAttributes.str-10)/2),
  check=(who,againstGuard=false,label='Controlled contact')=>who==='player'?
   C.check(s,{modifier:modP,dc:Math.min(100,b.defense+(againstGuard?2:0)),difficultyContext:require('./situational-difficulty').forActor(d,'player'),label,risky:false}):
   C.check(s,{modifier:modN,dc:Math.min(100,a.defense+(againstGuard?2:0)),difficultyContext:require('./situational-difficulty').forActor(d,'opponent'),label,risky:false,privateDisplay:true,independentRngOwner:person});
 let pc=pos.playerCentre,nc=pos.opponentCentre,hold=h?structuredClone(h):null,
  result=null,playerCheck=null,opponentCheck=null,dt=T,outcome=null;
 const elapsed=n(pos.elapsed,'elapsed');
 a.stamina--;b.stamina--;
 if(holder){
  const target=holder==='player'?'opponent':'player',release=holder==='player'?intent==='release':enemy==='release';
  if(!h.startedAt||n(h.heldDuration,'elapsed')!==elapsed-n(h.startedAt,'elapsed')||n(h.heldDuration,'elapsed')>=BigInt(policy.holdDurationMicroseconds))
   throw Error('Original uninterrupted hold chronology required');
  let escaped=false,feasibility='voluntary-release';
  const remaining=BigInt(policy.holdDurationMicroseconds)-n(h.heldDuration,'elapsed');
  if(!release&&remaining>=CONTACT){
   // The weaker party cannot defeat actual measured restraint capacity
   // merely because a natural 20 was rolled. A sufficient physical gap
   // has a deterministic outcome; comparable forces need one real check.
   if(escape[target]>=2n*force[holder]){escaped=true;feasibility='escape-force-dominates';}
   else if(2n*escape[target]<force[holder]){feasibility='escape-physically-unsupported';}
   else {
    feasibility='contested';
    const q=check(target,false,'Break the supported hold');
    if(target==='player')playerCheck=q;else opponentCheck=q;
    escaped=q.success;
   }
  }
  if(!release&&remaining<CONTACT)feasibility='referee-completion-precedes-escape';
  if(release||escaped){
   hold=null;result={kind:release?'released':'escaped',holder,target,feasibility,contactAt:Q.make('elapsed',CONTACT)};
  }else{
   // Escape was committed at 1s, before the next supported completion
   // if it is not already due sooner. The referee resolves the exact
   // duration, not an extra free remaining turn after the objective.
   dt=remaining<T?remaining:T;
   hold={holder,startedAt:h.startedAt,heldDuration:Q.make('elapsed',n(h.heldDuration,'elapsed')+dt)};
   result={kind:'maintained',holder,target,feasibility};
   if(dt===remaining)outcome={kind:'pin',winner:holder};
  }
 }else{
  const {pm,nm,gap}=motion(pos,f,intent,enemy);
  pc+=pm;nc+=nm;
  // Grasp requires actual facing body contact at the event. A future
  // chance after movement is not a free earlier grip.
  const pPossible=intent==='grapple'&&gap===0&&pm===0&&nm===0&&force.player>=resistance.opponent,
   nPossible=enemy==='grapple'&&gap===0&&pm===0&&nm===0&&force.opponent>=resistance.player;
  if(pPossible)playerCheck=check('player',enemy==='guard','Establish a supported grip');
  if(nPossible)opponentCheck=check('opponent',intent==='guard','Independent supported grip');
  const pEffective=playerCheck?.success?force.player-resistance.opponent:0n,
   nEffective=opponentCheck?.success?force.opponent-resistance.player:0n;
  if(pEffective!==nEffective){
   const owner=pEffective>nEffective?'player':'opponent';
   hold={holder:owner,startedAt:Q.make('elapsed',elapsed+CONTACT),heldDuration:Q.make('elapsed',T-CONTACT)};
   result={kind:'established',holder:owner,contactAt:Q.make('elapsed',CONTACT)};
  }else result={kind:'no-hold',playerPhysicallyPossible:pPossible,opponentPhysicallyPossible:nPossible};
 }
 Combat.harm(s,a,0);Combat.harm(s,b,0);H.sync(s);
 const next={playerCentre:pc,opponentCentre:nc,playerPoints:0,opponentPoints:0,elapsed:Q.make('elapsed',elapsed+dt),hold};
 const L=policy.laneMillimetres,pg=f.geometry.playerSupportHalfWidth,bg=f.geometry.opponentSupportHalfWidth;
 if(!outcome){
  const outsideP=pc+pg<=0||pc-pg>=L,outsideN=nc+bg<=0||nc-bg>=L;
  if(outsideP||outsideN)outcome={kind:'boundary-exit',winner:outsideP&&outsideN?'draw':outsideP?'opponent':'player'};
  else if(index===policy.maxExchanges)outcome={kind:'time-limit',winner:'draw'};
 }
 return {decision,intent,position:next,playerCheck,opponentCheck,playerCost:1,opponentCost:1,
  actionDuration:Q.make('elapsed',dt),holdEvent:result,outcome,noNewWounds:true,
  ...(outcome?{refereeReleasedControl:true,noCaptureOrForcedAgreement:true}:{})};
}
module.exports=Object.freeze({resolve});
