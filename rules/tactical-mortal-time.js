'use strict';
// Isolated P3 candidate, not a universal physiological or clinical law.
// One explicitly supported pre-contact acute collapse model. No v1 round
// conversion, no post-hit choice of deadline, no timer inferred from grade.
// Persist timing in the original tactical receipt, not a second health pool.
const Q=require('./typed-quantity'),Combat=require('./combat'),E=require('../engine'),
 H=require('./unified'),C=require('./core'),Crypto=require('node:crypto');
const WITNESS='gm-witnessed-untreated-mortal-interval-v2',
 MODEL='candidate-acute-unarrested-collapse-30s-v2', HORIZON=30000000n,
 AID_WITNESS='gm-witnessed-local-manual-mortal-arrest-v2',AID_DURATION=8000000n;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function elapsed(q){if(q?.kind!=='elapsed')throw Error('Exact elapsed time required');return Q.validate(q);}
function calibration(t,steps){
 const m=t?.mortalTimingCalibration;
 if(m===undefined)return null;
 if(!m||Object.keys(m).some(k=>!['kind','localPhysiologyObservation','noAutomaticStabilisation','manualArrestObservation'].includes(k))||
  (m.manualArrestObservation!==undefined&&!prose(m.manualArrestObservation))||
  m.kind!==MODEL||steps!==5||t.fatalRiskIndependentlySupported!==true||
  !prose(t.fatalRiskObservation)||!prose(m.localPhysiologyObservation)||m.noAutomaticStabilisation!==true)
  throw Error('Prospective supported acute Mortal wound timing calibration required');
 return m.kind;
}
function begin(d,pos,events,outcomes){
 const timing={};
 for(const [target,attacker] of [['player','beast'],['beast','player']]){
  if(outcomes[target]?.result!=='Mortal wound')continue;
  const t=d[attacker+'Action'].targetTissue;
  if(t.mortalTimingCalibration?.kind!==MODEL)continue;
  const at=events?events.eventSequence.find(x=>x.actor===attacker&&x.result==='Mortal wound')?.at:Q.make('elapsed','1000000');
  const onset=Q.add(pos.elapsed,at);
  timing[target]={model:MODEL,onset,deadline:Q.make('elapsed',elapsed(onset)+HORIZON),sourceTissue:hash(t),
   ...(t.mortalTimingCalibration.manualArrestObservation?{manualArrestSource:hash(t.mortalTimingCalibration.manualArrestObservation)}:{})};
 }
 return Object.keys(timing).length?timing:null;
}
function resolve(s,pos,event,index,prior,timing){
 const f=s.battle,o=f.tacticalOpening.source,d=event?.details,
  p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId),bodies={player:p,beast:b};
 if(s.mechanicsVersion!==2||!pos?.aftermath||pos.ended||index!==pos.steps+1||index>32||
  !pos.extent||event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==WITNESS||d.actorId!==o.actorId||d.beastId!==o.beastId||d.openingSeal!==f.tacticalOpening.seal||
  d.location!==o.location||d.index!==index||!eq(d.elapsed,pos.elapsed)||!eq(d.separation,pos.separation)||
  d.conditionSeal!==hash(prior)||!prose(d.currentPatientObservation)||!prose(d.currentLocalSafetyObservation)||
  d.noFurtherContactMovementCareOrExternalIntervention!==true||
  !timing)
  throw Error('Current untreated Mortal aftermath with prospective timing and witnessed unchanged local circumstances required');
 const active=Object.keys(bodies).filter(k=>bodies[k].status==='dying');
 if(!active.length)throw Error('No unresolved dying participant');
 const start=elapsed(pos.elapsed),requested=elapsed(d.observationInterval);
 if(requested<1n||requested>HORIZON)throw Error('Unsupported bounded untreated observation interval');
 let end=start+requested;
 for(const k of active){
  const t=timing[k];
  if(!t||t.model!==MODEL||elapsed(t.deadline)-elapsed(t.onset)!==HORIZON||
   elapsed(t.onset)>start||elapsed(t.deadline)<=start)throw Error('Unresolved prospective Mortal injury timing');
  const deadline=elapsed(t.deadline);
  if(deadline<end)end=deadline;
 }
 const rng=s.rngState,outcomes={},condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 for(const k of Object.keys(bodies)){
  outcomes[k]=active.includes(k)&&end===elapsed(timing[k].deadline)?
   Combat.completeCandidateMortal(s,bodies[k],{at:Q.make('elapsed',end),deadline:timing[k].deadline}):
   Combat.harm(s,bodies[k],0);
 }
 H.sync(s);
 const aftermath={...pos.aftermath,playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
  nextResolution:p.status==='dead'?'terminal-player-aftermath':p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
  dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true};
 // A deceased player cannot make another active decision. Do not discard
 // an unresolved simultaneous casualty merely to close the player's scene.
 const ended=p.status==='dead'&&b.status!=='dying';
 return {intent:'aftermath_observe',enemyAction:'no-observed-intervention',decision:null,
  playerAction:{attempted:false,reachable:false,check:null},beastAction:{attempted:false,reachable:false,check:null},
  outcomes,playerCost:0,beastCost:0,after:{player:condition(p),beast:condition(b)},
  rngBefore:rng,rngAfter:s.rngState,mortalTiming:structuredClone(timing),aftermath,
  position:{separation:pos.separation,elapsed:Q.make('elapsed',end),extent:pos.extent,ended,steps:index,
   contactEstablished:pos.contactEstablished,surfaceClearance:pos.surfaceClearance,aftermath},
  objective:ended?'terminal-player':null,noFuturePursuitGuarantee:true};
}
// Bounded fantasy local reversible response, not real-world medical
// advice or a treatment law for every Mortal wound. A prospectively
// supported nonconsumptive intervention may use hands alone.
function aid(s,pos,event,index,prior,timing){
 const f=s.battle,o=f.tacticalOpening.source,d=event?.details,p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId),t=timing?.beast;
 const gap=pos?.extent&&pos?.separation?Q.subtract(pos.separation,pos.extent):null;
 if(s.mechanicsVersion!==2||!pos?.aftermath||pos.ended||index!==pos.steps+1||index>32||
  p.status!=='ok'||p.stamina<1||p.ward||p.conditions?.length||s.player.conditions?.length||b.status!=='dying'||
  !Number.isInteger(b.sapience)||b.sapience>2||
  t?.model!==MODEL||typeof t.manualArrestSource!=='string'||!gap||gap.kind!=='distance'||Q.validate(gap)>800n||
  event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==AID_WITNESS||d.actorId!==o.actorId||d.beastId!==o.beastId||d.openingSeal!==f.tacticalOpening.seal||
  d.location!==o.location||d.index!==index||!eq(d.elapsed,pos.elapsed)||!eq(d.separation,pos.separation)||
  d.conditionSeal!==hash(prior)||d.manualArrestSource!==t.manualArrestSource||
  !prose(d.currentReversibleResponseObservation)||!prose(d.actualHandReachAndFunctionObservation)||
  !prose(d.patientAndLocalThreatObservation)||d.oneFreeHandAndSupportedLocalAccess!==true||
  d.noFurtherHostilityMovementOrExternalCare!==true||d.noConsumableOrLearnedPowerRequiredByThisLocalMethod!==true)
  throw Error('Actual prospective supported emergency intervention and current reachable nonhostile patient required');
 const start=elapsed(pos.elapsed),deadline=elapsed(t.deadline);
 if(deadline-elapsed(t.onset)!==HORIZON||elapsed(t.onset)>start||deadline<=start)
  throw Error('Unresolved prospective Mortal injury timing');
 const D=require('./situational-difficulty'),context=D.forActor(d,'operation');
 D.derive(15,context);
 const rank=C.int(s.player.skills.medicine.rank,'actual Medicine rank',0,5),
  wis=C.int(s.player.attributes.wis,'actual Wisdom',1,30),
  modifier=Math.floor((wis-10)/2)+2*rank-Combat.penalty(p),rng=s.rngState;
 p.stamina--;
 // An already started attempt carries its exertion. Completion at or
 // after the fatal endpoint cannot roll to undo that earlier event.
 const late=start+AID_DURATION>=deadline,end=late?deadline:start+AID_DURATION,at=Q.make('elapsed',end);
 let check=null,outcome;
 if(late)outcome=Combat.completeCandidateMortal(s,b,{at,deadline:t.deadline});
 else {
  check=C.check(s,{modifier,dc:15,label:'Local emergency Medicine intervention',risky:false,difficultyContext:context});
  outcome=check.success?Combat.stabilizeCandidateMortal(s,b,{at,deadline:t.deadline,check}):
   {result:'emergency intervention unsuccessful; Mortal deterioration continues',status:b.status};
 }
 H.sync(s);
 const condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked}),
  aftermath={...pos.aftermath,playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
   nextResolution:'opponent-aftermath',dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true};
 return {intent:'aftermath_aid',enemyAction:'no-observed-hostility',decision:null,
  playerAction:{attempted:true,reachable:true,check},beastAction:{attempted:false,reachable:false,check:null},
  outcomes:{player:Combat.harm(s,p,0),beast:outcome},playerCost:1,beastCost:0,
  after:{player:condition(p),beast:condition(b)},rngBefore:rng,rngAfter:s.rngState,
  mortalTiming:structuredClone(timing),emergencyAid:{attempted:true,completed:!late,stabilised:!!check?.success,
   interruptedByFatalEndpoint:late,elapsed:Q.make('elapsed',end-start),noWoundHealingOrBond:true},aftermath,
  position:{separation:pos.separation,elapsed:at,extent:pos.extent,ended:false,steps:index,
   contactEstablished:pos.contactEstablished,surfaceClearance:pos.surfaceClearance,aftermath},
  objective:null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({WITNESS,MODEL,AID_WITNESS,calibration,begin,resolve,aid});
