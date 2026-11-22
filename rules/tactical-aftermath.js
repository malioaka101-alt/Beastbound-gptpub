'use strict';
// An ordinary fight can stop without killing or claiming a corpse. The
// actual incapacitated/fleeing creature remains at its canonical condition.
// Only the able player's witnessed physical withdrawal closes this scene.
const E=require('../engine'),Q=require('./typed-quantity'),Combat=require('./combat'),
 H=require('./unified'),Crypto=require('node:crypto');
const WITNESS='gm-witnessed-tactical-aftermath-withdrawal-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const n=(q,k)=>{if(q?.kind!==k)throw Error('Actual typed aftermath separation required');return Q.validate(q);};
function resolve(s,pos,event,index,prior){
 const f=s.battle,o=f.tacticalOpening.source,d=event?.details,p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(!pos?.aftermath||pos.ended||index!==pos.steps+1||index>32||!pos.extent||
  p.status!=='ok'||p.stamina<1||!['fled','incapacitated','knocked_out','dead'].includes(b.status)||
  p.ward||p.conditions?.length||s.player.conditions?.length||
  event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==WITNESS||d.actorId!==o.actorId||d.beastId!==o.beastId||d.openingSeal!==f.tacticalOpening.seal||
  d.location!==o.location||d.index!==index||!eq(d.elapsed,pos.elapsed)||!eq(d.separation,pos.separation)||d.conditionSeal!==hash(prior)||
  !prose(d.currentPlayerFunctionObservation)||!prose(d.currentOpponentObservation)||!prose(d.clearDepartureLaneObservation)||
  d.actualCurrentConditionSupportsOneMetreStep!==true||d.noPursuitDuringInterval!==true||
  d.separateStationaryOpponentReference!==true||d.noExternalMovementTreatmentOrLoot!==true)
  throw Error('Actual able injured-or-uninjured player, nonpursuing opponent and supported local aftermath withdrawal required');
 const physical=require('./physical-capability').readPlayer(s);
 if(physical.unresolvedCompatibility.length||!physical.modelledBaseline||n(physical.modelledBaseline.speed,'speed')<500n||
   n(physical.modelledBaseline.acceleration,'acceleration')<250n)
  throw Error('Unresolved current aftermath movement capability');
 // Preserve one known local exit rather than allowing a new closer
 // boundary to be chosen after victory. A repeated exit can be assessed
 // again only if the earlier geometry actually allows this same route.
 const original=f.tacticalActions.rows.slice(0,pos.steps).reverse().find(r=>r.source?.witness?.details?.disengagementSeparation!==undefined);
 const establishedExit=original?.source?.witness?.details?.disengagementSeparation;
 if(!eq(d.disengagementSeparation,establishedExit))throw Error('Original local disengagement boundary changed');
 const exit=n(d.disengagementSeparation,'distance'),before=n(pos.separation,'distance'),extent=n(pos.extent,'distance');
 if(exit<=extent||exit>45000n||before<extent||before+1000n>45000n)
  throw Error('Unsupported measured local departure boundary');
 const rngBefore=s.rngState;p.stamina--;H.sync(s);
 const end=before+1000n,elapsed=Q.add(pos.elapsed,Q.make('elapsed','4000000')),ended=end>=exit,
  condition=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
 const aftermath={...pos.aftermath,localContactEnded:ended,dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true};
 return {intent:'aftermath_withdraw',enemyAction:'no-observed-pursuit',decision:null,
  playerAction:{attempted:true,reachable:true,check:null},beastAction:{attempted:false,reachable:false,check:null},
  outcomes:{player:Combat.harm(s,p,0),beast:Combat.harm(s,b,0)},playerCost:1,beastCost:0,
  after:{player:condition(p),beast:condition(b)},rngBefore,rngAfter:s.rngState,aftermath,
  position:{separation:Q.make('distance',end),elapsed,extent:pos.extent,ended,steps:index,
   contactEstablished:false,surfaceClearance:Q.make('distance',end-extent),aftermath},
  objective:ended?'local-disengagement':null,noFuturePursuitGuarantee:true};
}
module.exports=Object.freeze({WITNESS,resolve});
