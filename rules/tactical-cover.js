'use strict';
// #189: real verified local terrain cover. A lateral movement occupies a
// physical feature; no invented teleports, force/joule conversion or
// retroactive cancellation of a previously chosen animal attack.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),
 H=require('./unified'),D=require('./situational-difficulty');
const ORIGIN='original-v2-physical-cover-occupation',
 WITNESS='gm-witnessed-real-covered-body-lane-v2';
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const qty=(q,k)=>{if(q?.kind!==k)throw Error('Original typed cover distance required');return Q.validate(q)};
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,
 dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function identity(s){return require('./encounter').supportedCover(s);}
function bonus(s,position='stationary'){
 const held=s.battle?.playerCover;
 if(!held||position!=='stationary')return 0;
 const actual=identity(s);
 if(s.mechanicsVersion!==2||s.battle.mode!=='tactical-v2'||!actual||
  held.location!==actual.location||held.kind!==actual.kind||
  held.source!==actual.source||held.establishedRound>=s.battle.round)
  throw Error('Only truly occupied current original cover can help defense');
 return 2;
}
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision}){
 const enter=intent==='take_cover',leave=intent==='leave_cover',
  actual=identity(s),w=d?.coverOpportunity,held=s.battle?.playerCover;
 if(!actual||!['take_cover','leave_cover'].includes(intent)||!w||
  Object.keys(w).sort().join('|')!==
  'actuallyTraversableLateralLane|currentCoverAndEnemySightlineObservation|kind|lateralTravel|noThirdBodyContactOrAutomaticShelter|origin|site|source'||
  w.origin!==WITNESS||w.site!==s.world.location||
  w.kind!==actual.kind||w.source!==actual.source||
  w.actuallyTraversableLateralLane!==true||
  w.noThirdBodyContactOrAutomaticShelter!==true||
  !prose(w.currentCoverAndEnemySightlineObservation)||
  d.obstruction!==undefined||d.contactSchedule!==undefined||
  d.containmentCalibration!==undefined||d.verifiedTechniqueId!==undefined||
  d.threeBodyCollision!==undefined||d.partnerInterpositionWitness!==undefined||
  position.containment||p.ward||p.status!=='ok'||b.status!=='ok'||
  (enter&&held)||(leave&&!held))
  throw Error('Actual currently accessible and unoccupied bodily cover required');
 const lateral=qty(w.lateralTravel,'distance');
 if(lateral<1n||lateral>1000n||
  !physical.verifiedFunctionalEvidence?.movement||
  !physical.modelledBaseline?.speed||
  qty(physical.modelledBaseline.speed,'speed')*4n<lateral)
  throw Error('The character cannot actually move along the witnessed lateral cover lane');
 const Native=require('./tactical-native-visibility'),native=Native.preflight(s,decision,d),
  action=native.chosen?native.action:
    decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
    decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach',
  em=action==='retreat'?1000n:action==='approach'?-1000n:0n,
  cost=['strike','approach','retreat'].includes(action)?1:0,
  end=separation+em,
  reachable=action==='strike'&&gap<=ba.reach;
 if(end<extent||end>45000n||p.stamina<1||b.stamina<cost)
  throw Error('Current independent enemy movement, contact or Stamina cannot be supported');
 const rng=s.rngState;
 p.stamina--;b.stamina-=cost;
 const check=reachable?C.check(s,{modifier:b.attackModifier-Combat.penalty(b),
  dc:D.derive(p.defense,D.forActor(d,'opponent')).dc,
  label:'Independent opponent contact during cover relocation',
  risky:false,privateDisplay:true}):null;
 const manifested=native.chosen?Native.commit(s,native):null;
 const result=Combat.harm(s,p,check?.success?ba.steps:0,{
  nonlethal:decision.nonlethal,
  criticalContext:D.forActor(d,'playerCritical'),
  moraleContext:D.forActor(d,'playerMorale')});
 const other=Combat.harm(s,b,0);
 H.sync(s);
 if(enter)s.battle.playerCover={...actual,establishedRound:s.battle.round};
 else s.battle.playerCover=null;
 const aftermath=p.status!=='ok'||b.status!=='ok'?{
  playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
  nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
  dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 return {intent,decision,enemyAction:action,
  ...(manifested?{nativeAbility:manifested.internal,
   observedNativeAbility:manifested.public}:{}),
  coverEvent:{origin:ORIGIN,action:intent,kind:actual.kind,source:actual.source,
   site:actual.location,lateralTravel:w.lateralTravel,
   effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true},
  playerAction:{attempted:false,reachable:false,check:null},
  beastAction:{attempted:action==='strike',reachable,check},
  supportedWork:{beast:ba.work,noInferredMagicalImpactWork:true},
  transmitted:{player:check?.success?ba.transmitted:Q.make('impact-work','0'),
   beast:Q.make('impact-work','0')},
  outcomes:{player:result,beast:other},playerCost:1,beastCost:cost,
  after:{player:body(p),beast:body(b)},rngBefore:rng,rngAfter:s.rngState,
  position:{separation:Q.make('distance',end),
   elapsed:Q.add(position.elapsed,Q.make('elapsed','4000000')),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:end===extent,
   surfaceClearance:Q.make('distance',end-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:null,noFuturePursuitGuarantee:true};
}
// The old player-cover source is a physically verified location receipt.
// The new tactical contact chain must not claim cover before actual
// occupancy, carry it through body movement, or forge it in archive.
function verifyArchivedChain(q){
 const battle=q?.battle,rows=battle?.tacticalActions?.rows,
  j=battle?.tacticalActions,location=battle?.tacticalOpening?.source?.location;
 if(battle?.mode!=='tactical-v2'||!Array.isArray(rows)||!j)return false;
 let held=structuredClone(j.initial.coverStart??null);
 if(held!==null)return false; // v2 original tactical openings begin unoccupied
 let round=j.initial.partnerRound;
 if(!Number.isInteger(round)||round<1)return false;
 for(const row of rows){
  const r=row?.source,intent=r?.intent,d=r?.witness?.details,
   event=r?.result?.coverEvent;
  if(!r||r.index<1||r.result?.position?.steps!==r.index)return false;
  if(['take_cover','leave_cover'].includes(intent)){
   if(!event||!d?.coverOpportunity||
    d.coverOpportunity.origin!==WITNESS||
    d.coverOpportunity.site!==location||
    d.coverOpportunity.kind!==event.kind||
    d.coverOpportunity.source!==event.source||
    event.origin!==ORIGIN||event.site!==location||
    event.action!==intent||
    JSON.stringify(d.coverOpportunity.lateralTravel)!==
     JSON.stringify(event.lateralTravel)||
    event.effectiveFromFollowingRound!==true||
    event.noUnbreakableProtectionOrSafeExit!==true||
    (intent==='take_cover'&&held!==null)||
    (intent==='leave_cover'&&held===null))return false;
   if(intent==='take_cover')
    held={kind:event.kind,source:event.source,location,terrain:battle.terrain,
     establishedRound:round};
   else held=null;
  }else if(event!==undefined||d?.coverOpportunity!==undefined)return false;
  if(['advance','withdraw','obstructed_advance','three_body_contact'].includes(intent))
   held=null;
  round++;
 }
 return JSON.stringify(held)===JSON.stringify(battle.playerCover??null);
}
module.exports=Object.freeze({ORIGIN,WITNESS,identity,bonus,resolve,verifyArchivedChain});
