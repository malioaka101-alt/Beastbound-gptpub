'use strict';
// #189 P4: source-assessed original companion body occupies a witnessed
// short contact lane. A separate voluntary choice can interpose its own
// wound-model body, not a player defense bonus or automatically harmless aid.
// No moving collisions, timed double attacks, wards or distant interception.
const Crypto=require('node:crypto'),Provenance=require('./combat-provenance'),
 H=require('./unified'),Combat=require('./combat'),D=require('./situational-difficulty');
const ORIGIN='candidate-independent-physical-partner-interposition-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const field='partnerInterpositionWitness';
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],
 status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function prepare(s,event,intent){
 const w=event?.details?.[field];
 if(w===undefined)return null;
 const id=event?.details?.partnerOpportunity?.beastId,b=s.beasts?.[id];
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||intent!=='guard'||
  typeof id!=='string'||id===s.battle.beastId||!s.player.partnerIds?.includes(id)||
  !s.table?.bondRecords?.[id]||!b||b.location!==s.world.location||b.away===true)
  throw Error('Original local companion required for physical interception');
 const {stats}=Provenance.assessed(s,id,{allowUsed:true});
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
 if(kind!=='alert'||intent!=='guard'||!c||c.status!=='ok'||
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
 if(!choice(s,b,kind,intent))throw Error('GM cannot compel an unchosen physical companion interposition');
 if(!w||Object.keys(w).sort().join('|')!=='beastId|bodyBetweenHumanAndOpponent|contactLineStayedLocal|noCompelledInterposition|noUnresolvedCollisionOrDisplacement|observedOwnInjuryRisk|observedStationaryBlockingStance|opponentContactCouldReachActualBody'||
  w.beastId!==b.id||!prose(w.bodyBetweenHumanAndOpponent)||
  w.contactLineStayedLocal!==true||w.noCompelledInterposition!==true||
  w.noUnresolvedCollisionOrDisplacement!==true||
  w.observedOwnInjuryRisk!==true||w.observedStationaryBlockingStance!==true||
  w.opponentContactCouldReachActualBody!==true)
  throw Error('Witnessed supported stationary partner contact path and personal injury risk required');
 const c=Combat.get(s,'beast:'+b.id);
 return {origin:ORIGIN,beastId:b.id,combatantId:'beast:'+b.id,
  sourceAssessmentHash:hash(b.combatAssessment),witnessHash:hash(w),
  initialOwnCondition:body(c),independentlyChosen:true,
  noFreeHumanDefense:true,noAdditionalAttackRoll:true,
  noOtherThreatsAutomaticallyPrevented:true};
}
function contact(s,q,{intent,d,enemyAction,beastReachable,pm,em}){
 if(!q)return null;
 if(s.mechanicsVersion!==2||intent!=='guard'||enemyAction!=='strike'||
  !beastReachable||pm!==0n||em!==0n||d?.contactSchedule!==undefined||
  d?.partnerMistWitness!==undefined||d?.partnerPrismWitness!==undefined||
  hash(d?.[field])!==q.witnessHash)
  throw Error('A genuinely reachable stationary opposing contact is required for third-body intervention');
 const c=Combat.get(s,q.combatantId),b=s.beasts?.[q.beastId];
 if(!b||hash(b.combatAssessment)!==q.sourceAssessmentHash||
  c.status!=='ok'||c.stamina<1||c.wounds.some(x=>x>0)||
  JSON.stringify(body(c))!==JSON.stringify(q.initialOwnCondition))
  throw Error('Original vulnerable third body is no longer in the contact path');
 const before=body(c);c.stamina--;
 return {c,before,beastId:b.id,combatantId:q.combatantId,
  dc:D.derive(c.defense,D.forActor(d,'opponent')).dc};
}
module.exports=Object.freeze({ORIGIN,prepare,choice,preflight,contact,body});
