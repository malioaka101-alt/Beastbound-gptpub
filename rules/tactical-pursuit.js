'use strict';
// #189 P4 post-disengagement ecology: whether the ORIGINAL independently
// acting combatant follows into an actually observed local open lane.
// No automatic pursuit, guaranteed escape, re-rolled combat or safe shelter.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Q=require('./typed-quantity'),H=require('./unified'),Combat=require('./combat'),
 Clock=require('./world'),Actions=require('./tactical-actions');
const ORIGIN='source-owned-original-wildlife-pursuit-after-disengagement-v2',
 WITNESS='gm-witnessed-original-wildlife-post-contact-trace-v2',
 ROUTE='gm-witnessed-pursuit-route-and-cover-v2',
 ESCAPE='source-owned-independent-post-contact-pursuit-route-v2',
 REENTRY='source-owned-same-individual-wildlife-re-engagement-v2',
 REENTRY_WITNESS='gm-witnessed-real-following-wildlife-re-engagement-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const qty=(v,k)=>{if(v?.kind!==k)throw Error('Original typed pursuit distance and speed required');return Q.validate(v);};
function history(s){
 const rows=s.table?.tacticalPursuitHistory||[],seen=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Unverified ecological pursuit history');
 for(const row of rows){
  const r=row?.source;
  if(!r||row.seal!==hash(r)||![ORIGIN,ESCAPE,REENTRY].includes(r.origin)||
   r.witnessHash!==hash(r.witness)||
   r.witness?.details?.origin!==(r.origin===ORIGIN?WITNESS:r.origin===ESCAPE?ROUTE:REENTRY_WITNESS)||
   !s.table?.tacticalEncounterHistory?.some(x=>x.seal===r.originalEncounterSeal)||
   r.noGuaranteedSafety!==true||r.noNewDiceForChoice!==true||
   seen.has(r.witnessHash))
   throw Error('Altered source-owned independent pursuit evidence');
  seen.add(r.witnessHash);
 }
 return rows;
}
// The individual wild animal's decision, not player withdrawal, determines
// whether a current companion pickup is physically free of that pursuit.
// History is source-verifiable and clearance is local only, never a promise.
function localThreatResolution(s,encounterSeal,atMinute=s.world?.minutes){
 if(s?.mechanicsVersion!==2||typeof encounterSeal!=='string'||
  !Number.isSafeInteger(atMinute)||atMinute<0)throw Error('Real local encounter and minute required');
 const archive=s.table?.tacticalEncounterHistory?.find(x=>x.seal===encounterSeal);
 if(archive?.source?.outcome!=='local-disengagement'||
  archive.source.finished>atMinute)
  throw Error('No original completed wild encounter for current local threat');
 const all=history(s).filter(x=>x.source.originalEncounterSeal===encounterSeal),
  observed=all.find(x=>x.source.origin===ORIGIN),
  released=all.findLast(x=>x.source.origin===ESCAPE&&
   x.source.escaped===true&&x.source.minuteAfter<=atMinute);
 if(!observed||observed.source.worldMinute>atMinute||
  observed.source.beastId!==archive.source.battle?.beastId)
  throw Error('The original wild animal has not actually been observed deciding pursuit');
 const separation=released?.source.originalPursuitSeal===observed.seal,
  notFollowing=observed.source.independentReaction!=='pursue';
 if(!separation&&!notFollowing||
  s.table?.activeTacticalPursuit?.originalEncounterSeal===encounterSeal)
  throw Error('The original independent wild opponent remains a local threat');
 const row=separation?released:observed;
 return {encounterSeal,beastId:observed.source.beastId,evidenceSeal:row.seal,
  evidenceMinute:separation?row.source.minuteAfter:row.source.worldMinute,
  disposition:separation?'covered-local-separation':'observed-individual-non-pursuit',
  localOnly:true,noFutureSafetyGuaranteed:true};
}
function verifyLocalThreatReceipt(s,proof,minute){
 if(!proof||proof.localOnly!==true||proof.noFutureSafetyGuaranteed!==true||
  !Number.isSafeInteger(minute)||!Number.isSafeInteger(proof.evidenceMinute)||
  proof.evidenceMinute>minute)throw Error('Original local threat receipt invalid');
 const r=history(s).find(x=>x.seal===proof.evidenceSeal),q=r?.source;
 if(!q||q.originalEncounterSeal!==proof.encounterSeal||q.beastId!==proof.beastId||
  (proof.disposition==='covered-local-separation'?
   q.origin!==ESCAPE||q.escaped!==true||q.minuteAfter!==proof.evidenceMinute:
   proof.disposition!=='observed-individual-non-pursuit'||
   q.origin!==ORIGIN||q.independentReaction==='pursue'||
   q.worldMinute!==proof.evidenceMinute))
  throw Error('Original wild animal response cannot support claimed local pickup');
 return true;
}
function initial(s){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('A genuine closed mortal-world encounter required');
 Actions.clockCarry(s);
 const archive=s.table?.tacticalEncounterHistory?.at(-1),
  q=archive?.source,original=q?.battle?.tacticalOpening?.source,
  b=s.beasts?.[q?.battle?.beastId],
  c=s.table?.combatants?.[q?.battle?.enemyId];
 if(!archive||q.outcome!=='local-disengagement'||!original||
  s.world.location!==original.location||s.world.minutes<q.finished||
  s.world.minutes-q.finished>5||!b||!c||
  !q.battle.enemyBehavior||b.away===true)
  throw Error('No authentic original living local opponent after completed withdrawal');
 if(history(s).some(x=>x.source.originalEncounterSeal===archive.seal&&x.source.origin===ORIGIN))
  throw Error('Original wildlife pursuit decision already taken for this contact');
 return {archive,q,b,c};
}
function disposition(q,c){
 if(['dead','dying','incapacitated','knocked_out','fled'].includes(c.status)||c.stamina<1)
  return {canFollow:false,style:q.battle.enemyBehavior.style};
 const style=q.battle.enemyBehavior.style;
 if(!['territorial','defensive','cautious','predatory'].includes(style))
  throw Error('Original individual opponent temperament not established');
 return {canFollow:true,style};
}
function decision(s,archive,b,c,style,interval){
 const draw=Crypto.createHash('sha256').update([s.seed,b.id,archive.seal,
  style,String(interval),'independent-post-disengagement-pursuit-v2'].join('|')).digest()[0]%100;
 const propensity={territorial:43,defensive:22,cautious:12,predatory:67}[style];
 const decline=c.wounds[2]>0?70:c.wounds[1]>0?30:c.wounds[0]>0?10:0;
 return draw<Math.max(3,propensity-decline)?'pursue':
  draw<Math.max(3,propensity-decline)+20?'observe':'withdraw';
}
function status(s){
 const active=s.table?.activeTacticalPursuit;
 return active?{active:true,opponentId:active.beastId,
  observedDanger:'The established wild opponent continues in the local route',
  next:'world.pursuitRoute or combat.begin with an actual source witness',
  noGuaranteedEscape:true,noFreshOpponentOrFreeWoundReset:true}:
  {active:false,remainingThreatNotAssumedCleared:true,
   next:'world.pursuitObserve after real local disengagement'};
}
function observe(s,{witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Original current independent wildlife observation required');
 const {archive,q,b,c}=initial(s),event=s.log?.[witnessIndex],d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(s)||event.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'actualUninterruptedLocalSightline|beastId|currentOriginalOpponentObservation|originalEncounterSeal|origin|sameAnimalAtObservedLocation|witnessedDistance|worldMinute'||
  d.origin!==WITNESS||d.beastId!==b.id||d.originalEncounterSeal!==archive.seal||
  d.worldMinute!==s.world.minutes||d.sameAnimalAtObservedLocation!==true||
  d.actualUninterruptedLocalSightline!==true||
  !prose(d.currentOriginalOpponentObservation))
  throw Error('Prior individual wild opponent must actually be observed, not assumed following');
 const distance=qty(d.witnessedDistance,'distance');
 if(distance<2000n||distance>45000n||distance%1000n!==0n)
  throw Error('Original local pursuit separation unsupported by this witnessed field model');
 const original=disposition(q,c),will=original.canFollow?
  decision(s,archive,b,c,original.style,0):'unable';
 const before=s.rngState,source={origin:ORIGIN,originalEncounterSeal:archive.seal,
  beastId:b.id,witness:structuredClone(event),witnessHash:hash(event),
  observedStatus:c.status,originalBehaviourStyle:original.style,
  independentReaction:will,canFollow:original.canFollow,
  worldMinute:s.world.minutes,noGuaranteedSafety:true,noNewDiceForChoice:true};
 const row={source,seal:hash(source)};
 (s.table.tacticalPursuitHistory||=[]).push(row);
 if(will==='pursue'){
  s.table.activeTacticalPursuit={beastId:b.id,originalEncounterSeal:archive.seal,
   decisionSeal:row.seal,step:0,location:s.world.location};
  // Existing original travel and clinical gates must continue to see a
  // real unresolved nearby animal; do not offer a fictitious safe corridor.
  s.encounter={beastId:b.id,observed:true,approaches:0,
   threat:true,distanceMetres:Number(distance/1000n),
   source:'source-owned-post-disengagement-continued-wildlife'};
 }
 if(s.rngState!==before)throw Error('Pursuit temperament cannot invent a die');
 C.event(s,'beast',will==='pursue'?
  'The original wild opponent independently follows along the observed local retreat lane.':
  'The original wild opponent does not follow during the witnessed interval.',{
  origin:ORIGIN,beastId:b.id,observedReaction:will,noFutureSafetyInferred:true});
 return {observedReaction:will,active:will==='pursue',
  sourceSeal:row.seal,noNewCombatAttackOrTime:true,noFutureSafetyGuaranteed:true};
}
function route(s,{witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s?.mechanicsVersion!==2||s.battle)
  throw Error('Original unresolved wildlife pursuit route required');
 const active=s.table?.activeTacticalPursuit,enc=s.encounter,
  b=s.beasts?.[active?.beastId],c=s.table?.combatants?.['beast:'+active?.beastId],
  pc=s.table?.combatants?.player;
 if(!active||!b||!c||!pc||enc?.beastId!==b.id||
  active.location!==s.world.location||active.step>=3||
  pc.status!=='ok'||pc.stamina<2||pc.wounds.some(x=>x>0)||
  pc.conditions?.length||s.player.conditions?.length)
  throw Error('No original witnessed escape-capable human or still unresolved local follower');
 const event=s.log?.[witnessIndex],d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(s)||event.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'actualUnobstructedHumanRoute|beastId|currentFootingAndCoverObservation|humanTravelDistance|humanVerifiedSpeed|localCoverInterruptsDirectSight|noUnresolvedThirdBodyCollision|observedAnimalTrailingCues|origin|originalPursuitSeal|worldMinute'||
  d.origin!==ROUTE||d.beastId!==b.id||
  d.originalPursuitSeal!==active.decisionSeal||
  d.worldMinute!==s.world.minutes||
  d.actualUnobstructedHumanRoute!==true||
  d.noUnresolvedThirdBodyCollision!==true||
  !prose(d.currentFootingAndCoverObservation)||!prose(d.observedAnimalTrailingCues))
  throw Error('Real current grounded escape geometry and sightline are required');
 const length=qty(d.humanTravelDistance,'distance'),
  speed=qty(d.humanVerifiedSpeed,'speed'),
  p=require('./physical-capability').readPlayer(s);
 if(length<1n||length>30000n||speed<1n||
  length>speed*60n||!p.verifiedFunctionalEvidence?.movement||
  !p.modelledBaseline?.speed||speed>qty(p.modelledBaseline.speed,'speed'))
  throw Error('Actual individual can not establish the witnessed escape distance');
 const archive=s.table.tacticalEncounterHistory.find(x=>x.seal===active.originalEncounterSeal),
  style=archive.source.battle.enemyBehavior.style,
  behavior=disposition(archive.source,c),
  follow=behavior.canFollow?
   decision(s,archive,b,c,style,active.step+1):'unable',
  cover=d.localCoverInterruptsDirectSight===true,
  escaped=cover&&follow!=='pursue',
  old=s.world.minutes,rng=s.rngState,before=pc.stamina;
 pc.stamina-=2;E.advance(s,1);Clock.finalizeTime(s,old);H.sync(s,{source:'wounds'});
 if(pc.stamina!==before-2)throw Error('Original pursuit movement costs altered');
 const source={origin:ESCAPE,originalEncounterSeal:active.originalEncounterSeal,
  beastId:b.id,witness:structuredClone(event),witnessHash:hash(event),
  originalPursuitSeal:active.decisionSeal,step:active.step+1,
  independentReaction:follow,observedCover:cover,escaped,
  minuteBefore:old,minuteAfter:s.world.minutes,staminaBefore:before,staminaAfter:pc.stamina,
  noGuaranteedSafety:true,noNewDiceForChoice:true};
 const row={source,seal:hash(source)};
 (s.table.tacticalPursuitHistory||=[]).push(row);
 if(escaped){s.table.activeTacticalPursuit=null;s.encounter=null;}
 else {active.step++;if(active.step>=3)active.requiresNewPhysicalEncounter=true;}
 C.event(s,'beast',escaped?
  'The actual independently chosen wild response and the witnessed broken sightline allow local disengagement.':
  'The observed opponent remains a present local danger; the route does not secure escape.',{
  origin:ESCAPE,sourceSeal:row.seal,worldMinute:s.world.minutes,observedReaction:follow,
  localSeparationAchieved:escaped,futureSafetyGuaranteed:false});
 return {locallyEscaped:escaped,observedReaction:follow,
  sourceSeal:row.seal,minuteSpent:1,staminaSpent:2,
  noFuturePursuitGuarantee:true,
  ...(active.step>=3&&!escaped?{requiresActualNewPhysicalEncounter:true}:{})};
}
function reentryProof(s,id){
 const active=s.table?.activeTacticalPursuit,
  row=active?.reentrySeal&&history(s).find(x=>x.seal===active.reentrySeal),
  q=row?.source,c=s.table?.combatants?.['beast:'+id],
  original=s.table?.tacticalEncounterHistory?.find(x=>x.seal===active?.originalEncounterSeal),
  w=q?.witness?.details;
 if(s.mechanicsVersion!==2||!active||active.beastId!==id||
  !row||q?.origin!==REENTRY||q.originalEncounterSeal!==active.originalEncounterSeal||
  q.beastId!==id||q.minute!==s.world.minutes||
  q.originalOpponentWoundsHash!==hash(c?.wounds)||
  q.originalOpponentStatus!==c?.status||
  !original||original.source?.battle?.beastId!==id||
  !['ok'].includes(c?.status)||c.stamina<1||
  q.witnessHash!==hash(q.witness)||
  w?.priorPursuitSeal!==active.decisionSeal||
  w?.beastId!==id||w?.worldMinute!==s.world.minutes||
  s.encounter?.beastId!==id||
  s.encounter?.source!=='source-owned-post-disengagement-continued-wildlife'||
  s.encounter?.distanceMetres!==q.distanceMetres)
  throw Error('No genuinely re-encountered original living pursuer and retained current wounds');
 return true;
}
function reengage(s,{beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof beastId!=='string'||
  !Number.isInteger(witnessIndex)||witnessIndex<0||
  s?.mechanicsVersion!==2||s.battle)
  throw Error('Only original same wild individual and newly witnessed close pursuit are permitted');
 // An invalid witness or failed entry cannot mutate original pursuit,
 // current world state, prior wound boxes or original RNG.
 const trial=structuredClone(s),active=trial.table?.activeTacticalPursuit,
  patient=trial.table?.combatants?.['beast:'+beastId],
  ev=trial.log?.[witnessIndex],d=ev?.details;
 if(!active||active.beastId!==beastId||
  active.reentrySeal||active.location!==trial.world.location||
  trial.encounter?.source!=='source-owned-post-disengagement-continued-wildlife'||
  trial.encounter?.beastId!==beastId||
  !patient||patient.status!=='ok'||patient.stamina<1||
  !trial.beasts?.[beastId]||trial.beasts[beastId].away===true||
  (trial.beasts[beastId].location!==undefined&&
   trial.beasts[beastId].location!==trial.world.location)||
  ev?.type!=='story'||!prose(ev.text)||
  ev.day!==E.day(trial)||ev.time!==E.clock(trial)||
  !d||Object.keys(d).sort().join('|')!==
   'actuallyObservedSameWildOpponent|beastId|currentMutualPhysicalThreatObservation|noUnwitnessedNewAttackOrActor|observedSeparation|origin|priorPursuitSeal|worldMinute'||
  d.origin!==REENTRY_WITNESS||d.beastId!==beastId||
  d.priorPursuitSeal!==active.decisionSeal||
  d.worldMinute!==trial.world.minutes||
  d.actuallyObservedSameWildOpponent!==true||
  d.noUnwitnessedNewAttackOrActor!==true||
  !prose(d.currentMutualPhysicalThreatObservation))
  throw Error('Genuinely observed same free individual wild pursuer required');
 const distance=qty(d.observedSeparation,'distance');
 if(distance<2000n||distance>17000n||distance%1000n!==0n)
  throw Error('Physical re-engagement must occupy supported original witnessed range');
 const archive=trial.table.tacticalEncounterHistory.find(x=>x.seal===active.originalEncounterSeal),
  actor=trial.beasts[beastId],a=actor.combatAssessment;
 if(!archive||archive.source.battle?.beastId!==beastId||
  !a||a.used!==true||
  archive.source.battle?.enemyBehavior?.style!==a.behavior?.style)
  throw Error('Re-engagement cannot create another animal profile or replace original independent behaviour');
 const before={wounds:[...patient.wounds],stamina:patient.stamina,
  status:patient.status,rng:trial.rngState};
 const source={origin:REENTRY,originalEncounterSeal:active.originalEncounterSeal,
  originalPursuitSeal:active.decisionSeal,beastId,minute:trial.world.minutes,
  witness:structuredClone(ev),witnessHash:hash(ev),
  distanceMetres:Number(distance/1000n),originalOpponentWoundsHash:hash(patient.wounds),
  originalOpponentStatus:patient.status,noNewDiceForChoice:true,
  noGuaranteedSafety:true,noNewWildlifeOrRestoredCondition:true};
 const row={source,seal:hash(source)};
 (trial.table.tacticalPursuitHistory||=[]).push(row);
 active.reentrySeal=row.seal;
 trial.encounter.distanceMetres=source.distanceMetres;
 // This is a real fresh EVENT from a witnessed, independently existing
 // previously encountered organism, not a synthetic second creature.
 C.event(trial,'encounter','The same pursuing wild creature remains bodily present in the witnessed renewed contact.',{
  origin:'engine-local-wildlife-encounter',beastId,
  location:trial.world.location,species:actor.species,
  distanceMetres:source.distanceMetres,
  originalPursuitSeal:active.decisionSeal,
  reentryReceiptSeal:row.seal,noNewAnimal:true});
 reentryProof(trial,beastId);
 const Provenance=require('./combat-provenance'),Encounter=require('./encounter'),
  assessed=Provenance.assessed(trial,beastId,{allowUsed:true});
 const result=Encounter.begin(trial,{
  beastId,...assessed.stats,source:assessed.a.source.trim()});
 trial.battle.enemyBehavior=assessed.behavior;
 assessed.a.used=true;assessed.a.usedAtMinute=trial.world.minutes;
 const after=trial.table.combatants['beast:'+beastId];
 if(after.status!==before.status||after.stamina!==before.stamina||
  JSON.stringify(after.wounds)!==JSON.stringify(before.wounds)||
  trial.rngState!==before.rng)
  throw Error('Original wild opponent wound, stamina and randomness cannot reset on re-entry');
 trial.table.activeTacticalPursuit=null;
 Encounter.sceneStatus(trial);
 history(trial);
 Object.assign(s,trial);
 return {...result,reengagedOriginalOpponent:true,originalBeastId:beastId,
  opponentWoundsUnchanged:true,opponentStaminaUnchanged:true,
  worldMinutesSpent:0,receiptSeal:row.seal,
  noExtraAttackRollOrSummonedCreature:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,ROUTE,ESCAPE,REENTRY,REENTRY_WITNESS,
 status,observe,route,history,decision,reentryProof,reengage,localThreatResolution,verifyLocalThreatReceipt});
