'use strict';
// #189 P4: a genuinely present independent human MAY notice the same
// animal and independently warn. No human appears from a roster listing,
// gains unseen knowledge, becomes a combatant or spends someone else's die.
const Crypto=require('node:crypto'),E=require('../engine'),
 Realm=require('../world/simulation'),Presence=require('../world/person-presence'),
 People=require('../world/emergent-people');
const ORIGIN='original-individual-present-human-wildlife-warning-v2',
 WITNESS='gm-witnessed-independent-human-warning-opportunity-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function choose(seed,actorId,originHash,round,personality,fatigue,openingSeal){
 const score={curious:44,steady:68,independent:36,reserved:24}[personality];
 if(score===undefined||!Number.isInteger(fatigue)||fatigue<0||fatigue>100)
  throw Error('Actual independent person temperament and current fatigue required');
 const draw=Crypto.createHash('sha256').update([
  seed,actorId,originHash,openingSeal,round,
  'original-independent-human-visible-wildlife-warning-v2'].join('|')).digest()[0]%100;
 return draw<Math.max(4,score-Math.floor(fatigue/3))?'warn':'silent';
}
function respond(s,event,index){
 const d=event?.details?.humanWarningOpportunity;
 if(d===undefined)return null;
 const f=s.battle,opening=f?.tacticalOpening,personId=d?.actorId;
 if(s.mechanicsVersion!==2||f?.mode!=='tactical-v2'||!opening||
  event?.type!=='story'||event.day!==E.day(s)||event.time!==E.clock(s)||
  f.round<1||!Number.isInteger(index)||index<1||
  !d||Object.keys(d).sort().join('|')!==
   'actualSharedSightline|actorId|currentVisibleWildlifeObservation|noAssumedPrivateKnowledgeOrConsent|noForcedWarningOrIntervention|originalPresenceHash|sameOriginalWildBeastObserved'||
  !/^emergent:person_[0-9]+$/.test(personId||'')||
  d.actualSharedSightline!==true||d.sameOriginalWildBeastObserved!==true||
  d.noAssumedPrivateKnowledgeOrConsent!==true||
  d.noForcedWarningOrIntervention!==true||
  !prose(d.currentVisibleWildlifeObservation)||
  event.details.openingSeal!==opening.seal||
  event.details.beastId!==f.beastId||
  event.details.location!==s.world.location)
  throw Error('A current local individual bystander opportunity, not forced aid, required');
 const realm=Realm.peek(s),p=realm?.emergentPeople?.people?.[personId.slice(9)];
 if(!p||!People.verify(realm,p)||p.actorId!==personId||
  p.status!=='active'||p.fatigue>85)
  throw Error('Original living bystander is not independently able to give a warning');
 const day=Math.floor(s.world.minutes/1440),minute=s.world.minutes%1440,
  present=Presence.resolve(realm,personId,s.world.location,day,minute);
 if(!present?.presence||present.presence.hash!==d.originalPresenceHash||
  present.presence.originHash!==p.originHash)
  throw Error('The individual bystander has no original observed co-presence in this interval');
 const reaction=choose(s.seed,personId,p.originHash,f.round,
  p.personality,p.fatigue,opening.seal);
 return {origin:ORIGIN,actorId:personId,personOriginHash:p.originHash,
  originalShift:structuredClone(present.presence),
  individualPersonality:p.personality,currentFatigue:p.fatigue,
  openingSeal:opening.seal,index,round:f.round,location:s.world.location,
  witnessHash:hash(event),opportunityHash:hash(d),
  independentResponse:reaction,
  actuallyWarned:reaction==='warn',
  noCombatBonusOrRecruitedFighter:true,
  noPrivateFutureKnowledgeOrConsent:true,noAdditionalRngOrWorldTime:true};
}
function verifyArchived(q,event,opening,seed,index,startingRound){
 if(q===null||q===undefined)
  return event?.details?.humanWarningOpportunity===undefined;
 const d=event?.details?.humanWarningOpportunity;
 if(!q||!d||q.origin!==ORIGIN||q.witnessHash!==hash(event)||
  q.opportunityHash!==hash(d)||q.openingSeal!==opening?.seal||
  q.index!==index||!Number.isInteger(startingRound)||startingRound<1||
  q.round!==startingRound+index-1||
  q.location!==opening.source.location||q.actorId!==d.actorId||
  q.originalShift?.hash!==d.originalPresenceHash||
  q.originalShift?.originHash!==q.personOriginHash||
  q.independentResponse!==choose(seed,q.actorId,q.personOriginHash,
   q.round,q.individualPersonality,q.currentFatigue,q.openingSeal)||
  q.actuallyWarned!==(q.independentResponse==='warn')||
  q.noCombatBonusOrRecruitedFighter!==true||
  q.noPrivateFutureKnowledgeOrConsent!==true||
  q.noAdditionalRngOrWorldTime!==true)return false;
 return true;
}
function publicResult(q){
 return q?.actuallyWarned?{warningHeard:true,
  observedSpeaker:'An actually present independent person',
  originalWitnessedActorId:q.actorId,
  warning:'A person calls out about the visibly present wild animal.',
  noCompelledFightingOrHiddenKnowledge:true}:null;
}
module.exports=Object.freeze({ORIGIN,WITNESS,respond,verifyArchived,publicResult,choose});
