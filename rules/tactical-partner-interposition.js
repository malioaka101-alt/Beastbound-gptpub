'use strict';
// #189 P4: source-assessed original companion body occupies a witnessed
// short contact lane. A separate voluntary choice can interpose its own
// wound-model body, not a player defense bonus or automatically harmless aid.
// No moving collisions, timed double attacks, wards or distant interception.
// A second supported case uses the ORIGINAL action clock's first-second
// 125mm displacement and a separate individual pre-observed 125mm lateral
// crossing. It is NOT a general dash, contact collision or party formation.
const Crypto=require('node:crypto'),Provenance=require('./combat-provenance'),
 H=require('./unified'),Combat=require('./combat'),D=require('./situational-difficulty'),
 Q=require('./typed-quantity'),Impact=require('./tactical-impact');
const ORIGIN='candidate-independent-physical-partner-interposition-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const field='partnerInterpositionWitness',
 SHARED='original-three-body-stationary-contact-distribution-v2',
 MOTION='original-observed-individual-lateral-step-v2',TRAVEL=125n,
 ONE_SECOND=1000000n;
const dist=x=>{if(x?.kind!=='distance')throw Error('Actual typed third-body distance required');return Q.validate(x);};
const at=x=>{if(x?.kind!=='elapsed')throw Error('Actual typed third-body event time required');return Q.validate(x);};
function actualMotionEvidence(s,b){
 const x=b?.companionMotionEvidence;
 if(!x||Object.keys(x).sort().join('|')!=='beastId|evolutionStage|firstSecondObservedTravel|locallyObservedLateralControl|noExternalImpulse|observedAtMinute|origin|originalBodySupport|species'||
  x.origin!==MOTION||x.beastId!==b.id||x.species!==b.species||
  x.evolutionStage!==b.evolutionStage||!Number.isInteger(x.observedAtMinute)||
  x.observedAtMinute<0||x.observedAtMinute>s.world.minutes||
  !prose(x.locallyObservedLateralControl)||!prose(x.originalBodySupport)||
  x.noExternalImpulse!==true||dist(x.firstSecondObservedTravel)<TRAVEL)
  throw Error('No authentic individual source-observed lateral mobility for companion motion');
 return x;
}
function laneMotion(s,b,w){
 const m=w?.movingContact,source=actualMotionEvidence(s,b);
 if(!m||Object.keys(m).sort().join('|')!=='contactAt|initialLateralOffset|noOtherBodiesOrCollision|noSimultaneousContact|observedIndependentLateralStep|observedSameLocalSupport|observedUnimpededExitFromContact|opponentFirstSecondReach|partnerAtContactLateralOffset|playerFirstSecondTravel|sourceHash|threeBodyGeometry'||
  m.sourceHash!==hash(source)||at(m.contactAt)!==ONE_SECOND||
  dist(m.initialLateralOffset)!==TRAVEL||
  dist(m.partnerAtContactLateralOffset)!==0n||
  dist(m.playerFirstSecondTravel)!==TRAVEL||
  dist(m.opponentFirstSecondReach)<TRAVEL||
  m.noOtherBodiesOrCollision!==true||m.noSimultaneousContact!==true||
  !prose(m.observedIndependentLateralStep)||!prose(m.observedSameLocalSupport)||
  !prose(m.observedUnimpededExitFromContact))
  throw Error('Unsupported moving third-body first-second lane and contact timing');
 const geometry=require('./tactical-partner-geometry').resolve(m.threeBodyGeometry);
 return {model:MOTION,sourceHash:hash(source),geometry,initialLateralOffset:Q.make('distance',TRAVEL),
  at:Q.make('elapsed',ONE_SECOND),lateralTravel:Q.make('distance',TRAVEL),
  playerTravelAtContact:Q.make('distance',TRAVEL),
  lateralOffsetAtContact:Q.make('distance','0'),
  afterContactPosition:'requires a new witnessed location, not automatically guarded',
  noCollisionOrUnresolvedImpulse:true};
}
// A single original opposing contact can load BOTH real patient bodies
// through a witnessed stationary brace, and the ground. Actual transmitted
// work is conserved: it is never copied at full strength to each patient.
function sharedWork(w,originalWork,originalHumanTissue,originalBeast){
 const z=w?.sharedContact;
 if(!z)return null;
 if(w.movingContact!==undefined||!z||
  Object.keys(z).sort().join('|')!==
   'actualSharedBodyLoad|groundSupportObservation|noSecondAttackOrUnresolvedCentreImpulse|observedDirectLoadPath|origin|workPermille'||
  z.origin!==SHARED||z.actualSharedBodyLoad!==true||
  z.noSecondAttackOrUnresolvedCentreImpulse!==true||
  !prose(z.groundSupportObservation)||!prose(z.observedDirectLoadPath)||
  !z.workPermille||
  Object.keys(z.workPermille).sort().join('|')!=='ground|partner|player'||
  Object.values(z.workPermille).some(x=>!Number.isInteger(x)||x<0||x>1000)||
  Object.values(z.workPermille).reduce((a,b)=>a+b,0)!==1000)
  throw Error('A single stationary shared-body source and energy-conserving contact load required');
 const work=Q.validate(originalWork),shares={};
 for(const k of ['partner','player','ground']){
  const raw=work*BigInt(z.workPermille[k]);
  if(raw%1000n)throw Error('Original shared patient work has unresolved fractional transmission');
  shares[k]=Q.make('impact-work',raw/1000n);
 }
 const own=recipientSeverity(originalBeast,shares.partner);
 const humanSteps=Impact.tissue(originalHumanTissue,Q.validate(shares.player),{field:true});
 if(humanSteps>4)throw Error('Unresolved player Mortal shared-contact timing');
 return {origin:SHARED,sourceHash:hash(z),playerSeverity:humanSteps,
  ownSeverity:own.ownSeverity,tissueSourceHash:own.tissueSourceHash,
  transmitted:shares,oneContactOnly:true,noMultipleFullEnergyHits:true};
}
// Redirected work must be evaluated on the original individual recipient's
// assessed tissue, NOT the intended human target's local wound threshold.
function recipientSeverity(beast,work){
 const tissue=beast?.combatAssessment?.interceptionTissue;
 if(!tissue||work?.kind!=='impact-work')
  throw Error('Prior individual companion contact-tissue assessment required');
 const steps=Impact.tissue(tissue,Q.validate(work),{field:true});
 // A third patient's Mortal clock and physical aftermath are not yet owned.
 if(steps>4)throw Error('Companion Mortal contact requires independent patient timing and aftermath');
 return {ownSeverity:steps,tissueSourceHash:hash(tissue)};
}
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],
 status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function prepare(s,event,intent){
 const w=event?.details?.[field];
 if(w===undefined)return null;
 const id=event?.details?.partnerOpportunity?.beastId,b=s.beasts?.[id];
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !['guard','withdraw'].includes(intent)||
  typeof id!=='string'||id===s.battle.beastId||!s.player.partnerIds?.includes(id)||
  !s.table?.bondRecords?.[id]||!b||b.location!==s.world.location||b.away===true)
  throw Error('Original local companion required for physical interception');
 const {stats}=Provenance.assessed(s,id,{allowUsed:true});
 recipientSeverity(b,Q.make('impact-work','0'));
 if(w.movingContact!==undefined)actualMotionEvidence(s,b);
 if(b.owner||b.gmWild||b.hp!==b.maxHp||b.combatAssessment?.nativeTechnique!==undefined)
  throw Error('Original engine-local non-warded unconverted companion anatomy required');
 H.ensureBeast(s,{beastId:id,...stats});
 const c=Combat.get(s,'beast:'+id);
 if(c.status!=='ok'||c.stamina<1||c.wounds.some(x=>x>0)||
  c.ward||c.conditions?.length||c.reactionUsed)
  throw Error('Actually able uninjured companion wound-model body required');
 return c;
}
function choice(s,b,kind,intent){
 const c=s.table?.combatants?.['beast:'+b?.id];
 if(kind!=='alert'||!['guard','withdraw'].includes(intent)||!c||c.status!=='ok'||
  c.stamina<1||c.wounds.some(x=>x>0)||c.conditions?.length||
  c.ward||c.reactionUsed||b.needs?.hunger>=70||
  b.needs?.fatigue>=70||b.condition<60||
  b.injuries?.length||b.conditions?.length)return false;
 return Crypto.createHash('sha256').update([s.seed,b.id,
  s.battle.tacticalOpening.seal,s.battle.round,
  'individual-independent-physical-interposition-v2'].join('|')).digest()[0]%3===0;
}
function preflight(s,b,kind,intent,d,native){
 const w=d?.[field];
 if(w===undefined)return null;
 if(native)throw Error('One companion cannot simultaneously manifest native cover and physically interpose');
 if(intent==='withdraw'&&w?.movingContact===undefined)
  throw Error('Withdraw cannot reuse stationary partner interception without real motion evidence');
 if(intent==='guard'&&w?.movingContact!==undefined)
  throw Error('Guard cannot silently borrow moving interposition timing');
 if(!choice(s,b,kind,intent))throw Error('GM cannot compel an unchosen physical companion interposition');
 if(!w||Object.keys(w).sort().join('|')!==(w.movingContact===undefined?
  'beastId|bodyBetweenHumanAndOpponent|contactLineStayedLocal|noCompelledInterposition|noUnresolvedCollisionOrDisplacement|observedOwnInjuryRisk|observedStationaryBlockingStance|opponentContactCouldReachActualBody'+(w.sharedContact===undefined?'':'|sharedContact'):
  'beastId|bodyBetweenHumanAndOpponent|contactLineStayedLocal|movingContact|noCompelledInterposition|noUnresolvedCollisionOrDisplacement|observedOwnInjuryRisk|observedStationaryBlockingStance|opponentContactCouldReachActualBody')||
  (w.sharedContact!==undefined&&w.movingContact!==undefined)||
  w.beastId!==b.id||!prose(w.bodyBetweenHumanAndOpponent)||
  w.contactLineStayedLocal!==true||w.noCompelledInterposition!==true||
  w.noUnresolvedCollisionOrDisplacement!==true||
  w.observedOwnInjuryRisk!==true||
  w.observedStationaryBlockingStance!==(w.movingContact===undefined)||
  w.opponentContactCouldReachActualBody!==true)
  throw Error('Witnessed supported stationary partner contact path and personal injury risk required');
 if(w.sharedContact!==undefined)
  sharedWork(w,Q.make('impact-work','0'),
   d?.beastAction?.targetTissue,b);
 const c=Combat.get(s,'beast:'+b.id),
  motion=w.movingContact===undefined?null:laneMotion(s,b,w);
 if(motion&&c.stamina<2)throw Error('Insufficient real companion Stamina for moving interposition');
 return {origin:ORIGIN,beastId:b.id,combatantId:'beast:'+b.id,
  sourceAssessmentHash:hash(b.combatAssessment),witnessHash:hash(w),
  initialOwnCondition:body(c),independentlyChosen:true,
  ...(motion?{motion}:{}),
  noFreeHumanDefense:true,noAdditionalAttackRoll:true,
  noOtherThreatsAutomaticallyPrevented:true};
}
function contact(s,q,{intent,d,enemyAction,beastReachable,pm,em,receivedWork}){
 if(!q)return null;
 if(s.mechanicsVersion!==2||!['guard','withdraw'].includes(intent)||enemyAction!=='strike'||
  !beastReachable||em!==0n||
  (intent==='guard'?pm!==0n||q.motion!==undefined:
    pm!==1000n||!q.motion||!d?.[field]?.movingContact)||
  d?.contactSchedule!==undefined||
  d?.partnerMistWitness!==undefined||d?.partnerPrismWitness!==undefined||
  hash(d?.[field])!==q.witnessHash)
  throw Error('A genuinely reachable stationary opposing contact is required for third-body intervention');
 const c=Combat.get(s,q.combatantId),b=s.beasts?.[q.beastId];
 if(!b||hash(b.combatAssessment)!==q.sourceAssessmentHash||
  c.status!=='ok'||c.stamina<(q.motion?2:1)||c.wounds.some(x=>x>0)||
  JSON.stringify(body(c))!==JSON.stringify(q.initialOwnCondition))
  throw Error('Original vulnerable third body is no longer in the contact path');
 const motion=q.motion?laneMotion(s,b,d[field]):null;
 if(motion)require('./tactical-partner-geometry').resolve(
  d[field].movingContact.threeBodyGeometry,{
   separation:dist(d.separation),
   reach:dist(d.beastAction?.reachBeyondSurface)
  });
 if(motion&&dist(d.beastAction?.reachBeyondSurface)!==
    dist(d[field].movingContact.opponentFirstSecondReach))
  throw Error('Moving third-body contact must use the real opposing source reach');
 if(!!q.motion!==!!motion||q.motion&&JSON.stringify(motion)!==JSON.stringify(q.motion))
  throw Error('Third-body moving contact cannot be reconstructed from original source');
 const shared=sharedWork(d[field],receivedWork,d?.beastAction?.targetTissue,b),
  exposure=shared??recipientSeverity(b,receivedWork);
 const before=body(c),cost=motion?2:1;c.stamina-=cost;
 return {c,before,beastId:b.id,combatantId:q.combatantId,
  ownStaminaCost:cost,...exposure,...(motion?{motion}:{}),
  dc:D.derive(c.defense,D.forActor(d,'opponent')).dc};
}
module.exports=Object.freeze({ORIGIN,SHARED,prepare,choice,preflight,contact,body,laneMotion,recipientSeverity,sharedWork});
