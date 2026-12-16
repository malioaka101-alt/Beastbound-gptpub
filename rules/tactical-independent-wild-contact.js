'use strict';
// Shared witnessed wildlife contact geometry. The discipline owner supplies
// its independently verified profile; this module cannot learn a technique,
// decide consent, spend resources, or commit an encounter action.
const Crypto=require('node:crypto'),E=require('../engine'),Q=require('./typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function geometry(s,actorId,e,pos,index,a,q){
 const f=s.battle,d=e?.details,opening=f?.tacticalOpening;
 if(!Number.isSafeInteger(index)||index<1||f?.mode!=='tactical-v2'||!opening||opening.seal!==hash(opening.source)||
  e?.type!=='story'||e.day!==E.day(s)||e.time!==E.clock(s)||
  d?.origin!=='gm-witnessed-tactical-mundane-action-v2'||d.openingSeal!==opening.seal||
  d.beastId!==f.beastId||d.location!==a.site||opening.source.location!==a.site||
  opening.source.started!==a.minute||d.index!==index||
  !q||q.actorId!==actorId||q.originalPresenceHash!==a.shiftHash||
  q.originalCombatEntrySeal!==a.originalEntrySeal||q.learnedTechniqueSource!==a.source||
  q.targetId!==f.enemyId||q.targetId!=='beast:'+f.beastId||
  q.actualClearFarSideContactLine!==true||q.noAssumedConsentOrFutureMovement!==true||
  typeof q.currentLocalContactObservation!=='string'||q.currentLocalContactObservation.trim().length<25||
  q.currentLocalContactObservation.length>900)
  throw Error('Current source-bound independent stationary contact opportunity required');
 if(!pos||pos.ended||pos.aftermath||pos.containment||!eq(d.elapsed,pos.elapsed)||!eq(d.separation,pos.separation))
  throw Error('Current committed encounter position required');
 const n=(v,k)=>{if(v?.kind!==k)throw Error('Exact typed independent contact geometry required');return Q.validate(v);};
 const pe=n(d.playerForwardExtent,'distance'),be=n(d.beastForwardExtent,'distance'),
  sep=n(pos.separation,'distance'),centre=n(q.actorCentre,'distance'),extent=n(q.actorBodyExtent,'distance');
 if(pe<=0n||be<=0n||extent<=0n||extent>1500n||sep<pe+be||
  (pos.extent&&n(pos.extent,'distance')!==pe+be)||centre>45000n||centre<sep+be+extent)
  throw Error('Independent participant intersects the established encounter body or lies outside the supported lane');
 return {d,opening,n,centre,extent,sep,be,gap:centre-extent-sep-be};
}
// A retreating animal follows the original ordinary four-second gait.
// On this far-side lane its retreat brings it towards the stationary
// individual. Contact occurs only at the completed rest-to-rest endpoint;
// no early interception, damage-induced trajectory change or forced plan.
function targetMotionProof(q,plan,centre){
 if(q.movingTargetContact===undefined)return null;
 const m=q.movingTargetContact,Q=require('./typed-quantity'),
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!m||Object.keys(m).sort().join('|')!=='actualClearRetreatLaneObservation|contactOnlyAtCompletedTrajectory|noEarlyContactOrImpulse'||
  !prose(m.actualClearRetreatLaneObservation)||m.contactOnlyAtCompletedTrajectory!==true||
  m.noEarlyContactOrImpulse!==true||plan!=='retreat')
  throw Error('Actual independently committed retreat and stationary endpoint contact required');
 return {action:'retreat',distance:Q.make('distance','1000'),elapsed:Q.make('elapsed','4000000'),
  targetCentreAfter:Q.add(centre,Q.make('distance','1000')),contactAt:Q.make('elapsed','4000000'),
  noEarlyInterceptionOrExtraTime:true};
}
// An actual bounded rest-to-rest approach occupies the first three seconds
// of the existing four-second interval. The last second is the single
// learned contact. Use the conservative whole adult age range rather than
// inventing an exact age or another capability multiplier.
function approachProof(p,q,minute){
 if(q.approach===undefined)return null;
 const m=q.approach,Q=require('./typed-quantity'),Motion=require('./tactical-intrinsic-motion'),
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!m||Object.keys(m).sort().join('|')!=='clearPathObservation|distance|footingAndBrakingObservation|unassistedRestToRest'||
  m.distance?.kind!=='distance'||!prose(m.clearPathObservation)||!prose(m.footingAndBrakingObservation)||
  m.unassistedRestToRest!==true||p.ageBand!=='adult, exact birthday not established')
  throw Error('Actual supported independent approach required');
 const travel=Q.validate(m.distance);
 if(travel<1n||travel>1000n)throw Error('Bounded independent approach exceeds the current local lane budget');
 const elapsed=Q.make('elapsed','3000000'),required=Motion.demand(m.distance,elapsed),
  reference=require('./independent-local-physical-application').ageModel(p,{
   minYears:18,maxYears:120,actualAgeEvidenceObservation:'The original living adult identity supports only the conservative whole adult interval.'
  },minute);
 if(['speed','acceleration'].some(k=>Q.compare(required[k],reference.model[k])>0))
  throw Error('Independent approach exceeds the supported individual movement reference');
 return {distance:m.distance,elapsed,required,reference,contactAt:Q.make('elapsed','4000000'),
  noExtraWorldTime:true,noActivePowerOrImpactInference:true};
}
// Existing ordinary contact time is one second. A separately witnessed
// independent contact may share it, follow it, or precede a two-second
// beast-only strike. No conversion of Qi into physical impulse.
function concurrentProof(q,enemyAction,intent){
 if(q.concurrentContact===undefined)return null;
 const x=q.concurrentContact,Q=require('./typed-quantity'),prose=v=>typeof v==='string'&&v.trim().length>=25&&v.length<=900;
 if(!x||Object.keys(x).sort().join('|')!=='bothCommittedBeforeContact|contactAt|currentTimingObservation|ordinaryContactAt|stationarySeparateInterfaces'||
  x.bothCommittedBeforeContact!==true||x.stationarySeparateInterfaces!==true||!prose(x.currentTimingObservation)||
  x.contactAt?.kind!=='elapsed'||x.ordinaryContactAt?.kind!=='elapsed'||
  !['1000000','2000000'].includes(x.contactAt.value)||!['1000000','2000000'].includes(x.ordinaryContactAt.value)||
  Q.validate(x.contactAt)<1n||Q.validate(x.ordinaryContactAt)<1n||
  !['hold','strike'].includes(enemyAction)||!['guard','strike','weapon_strike'].includes(intent)||
  (enemyAction==='hold'&&intent==='guard')||q.approach!==undefined||q.movingTargetContact!==undefined||
  (x.ordinaryContactAt.value==='2000000'&&(x.contactAt.value!=='1000000'||intent!=='guard'||enemyAction!=='strike')))
  throw Error('Actual supported concurrent stationary attack timing required');
 return {contactAt:x.contactAt,ordinaryContactAt:x.ordinaryContactAt,enemyAction,intent,
  bothCommittedBeforeContact:true,noRetroactiveCancellation:true};
}
// Typed relative endpoint projection, independent of discipline or named
// action. Positive displacements close the initial clearance; negative
// displacements open it. Each motion must already be authorized by its
// actual trajectory owner. This is geometry, not motion permission.
function endpointClearance(initial,displacements,reach){
 const n=(v)=>{if(v?.kind!=='distance')throw Error('Typed contact distance required');return Q.validate(v);};
 if(!Array.isArray(displacements))throw Error('Actual contact displacement list required');
 const start=n(initial),limit=n(reach);
 let end=start;
 for(const x of displacements){
  if(!x||typeof x.closing!=='boolean')throw Error('Actual relative contact direction required');
  end+=(x.closing?-1n:1n)*n(x.distance);
 }
 return {intersects:end<0n,reachable:end>=0n&&end<=limit,clearance:end<0n?null:Q.make('distance',end)};
}
// One shared contact window for both current discipline owners. Their
// existing validated local reach is passed in, not a global spell range.
// Preserve field order and receipt shape so old verified histories replay.
function window(s,{actorId,event,pos,index,profile,person,opportunity,carry,enemyAction,intent,reach,intersectionError,rangeError}){
 const {opening,gap,centre}=geometry(s,actorId,event,pos,index,profile,opportunity),
  approach=approachProof(person,opportunity,profile.minute),
  motion=targetMotionProof(opportunity,enemyAction,pos.separation),
  concurrent=concurrentProof(opportunity,enemyAction,intent),
  initialClearance=Q.make('distance',gap),
  endpoint=endpointClearance(initialClearance,[...(approach?[{distance:approach.distance,closing:true}]:[]),
   ...(motion?[{distance:motion.distance,closing:true}]:[])],reach);
 if(endpoint.intersects)throw Error(intersectionError);
 if(!endpoint.reachable)throw Error(rangeError);
 if(opportunity.difficultyContext!==undefined)require('./situational-difficulty').validate(opportunity.difficultyContext);
 const interval=require('./shared-world-clock').window(opening.source.started,carry,pos.elapsed,Q.add(pos.elapsed,Q.make('elapsed','4000000')));
 return {actorId,combatantId:profile.combatantId,targetId:opportunity.targetId,openingSeal:opening.seal,
  witnessHash:hash(event),index:event.details.index,actorCentre:opportunity.actorCentre,actorBodyExtent:opportunity.actorBodyExtent,
  targetCentre:pos.separation,targetBodyExtent:event.details.beastForwardExtent,clearance:endpoint.clearance,interval,profile,privateToGM:true,
  ...(approach?{approach,contactCentre:Q.make('distance',centre-Q.validate(approach.distance)),initialClearance,...(motion?{targetMotion:motion}:{})}:motion?{targetMotion:motion,initialClearance}:concurrent?{concurrent}:{stationaryOpportunityOnly:true}),requiresActualIndependentCommitAndTargetTiming:true,combatReady:false};
}
// Shared compatibility check for existing wildlife adapter envelopes. The
// discipline-specific differences are explicit capabilities, not separate
// per-scenario execution engines. Do not expand this list as a gameplay menu.
function compatibleInterface({opportunity,intent,enemyAction,pm,em,companion,cover,details,allowOrdinaryPlayerStrike=false,extraConflicts=[]}){
 const concurrent=opportunity.concurrentContact!==undefined,moving=opportunity.movingTargetContact!==undefined;
 const actionCompatible=concurrent?
  (allowOrdinaryPlayerStrike?['guard','strike','weapon_strike'].includes(intent)&&['hold','strike'].includes(enemyAction):intent==='guard'&&enemyAction==='strike')&&em===0n:
  intent==='guard'&&(moving?enemyAction==='retreat'&&em===1000n:enemyAction==='hold'&&em===0n);
 return actionCompatible&&pm===0n&&!companion&&!cover&&
  !['contactSchedule','obstruction','localMovement','localQiAmplification','physicalCoverInterception','humanWarningOpportunity','partnerOpportunity','partnerInterpositionWitness','standardScope',...extraConflicts].some(k=>details[k]!==undefined);
}
module.exports=Object.freeze({geometry,targetMotionProof,approachProof,concurrentProof,endpointClearance,window,compatibleInterface});
