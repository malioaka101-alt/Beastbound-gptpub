'use strict';
// A previously wounded truly independent creature keeps its ONE canonical
// Combat wound body while ordinary ecology advances. Its other legacy
// condition/HP fields cannot silently override original injury or imply
// death/healing. This gives ecology only supported functional limits.
const C=require('./core');
function read(s,beast){
 if(s?.mechanicsVersion!==2||!beast?.id)return null;
 const combat=s.table?.combatants?.['beast:'+beast.id];
 if(!combat)return null;
 if(combat.name!==beast.name||
  !Array.isArray(combat.wounds)||combat.wounds.length!==3||
  !Array.isArray(combat.boxes)||combat.boxes.length!==3||
  combat.wounds.some((v,i)=>!Number.isInteger(v)||v<0||
   !Number.isInteger(combat.boxes[i])||combat.boxes[i]<1||
   v>combat.boxes[i])||
  !['ok','fled','dead','dying','incapacitated','knocked_out'].includes(combat.status))
  throw Error('Original individual wild creature has an invalid canonical wound record');
 C.int(combat.stamina,'original wild creature exertion',0,10000);
 const terminal=combat.status==='dead',
  immobile=['dying','incapacitated','knocked_out'].includes(combat.status),
  locallyLimited=!terminal&&!immobile&&
   (combat.wounds[1]>0||combat.wounds[2]>0||combat.stamina===0);
 return {beastId:beast.id,canonicalCondition:combat.status,
  terminal,immobile,locallyLimited,
  canOriginalHabitatRelocate:!terminal&&!immobile&&!locallyLimited,
  canOriginalLivingEncounter:!terminal&&!immobile,
  canPerformGenericHealthyRoutine:!terminal&&!immobile&&!locallyLimited,
  actualWoundsPresent:combat.wounds.some(v=>v>0),
  noAutomaticHealingOrAnatomicalRetcon:true};
}
// A historic animal sighting is not a remote health or whereabouts feed.
// Only a current original sealed battlefield or independently witnessed
// same-animal pursuit permits a coarse visible Combat condition.
const digest=x=>require('node:crypto').createHash('sha256')
 .update(JSON.stringify(x)).digest('hex');
function publicLocal(s,{beastId,...extras}={}){
 if(Object.keys(extras).length||s?.mechanicsVersion!==2||
  typeof beastId!=='string'||!/^[a-z][a-z0-9_-]{1,60}$/.test(beastId))
  throw Error('A current originally witnessed wild individual is required');
 const b=s.beasts?.[beastId],c=s.table?.combatants?.['beast:'+beastId],
  loc=s.world?.location,opening=s.battle?.tacticalOpening,
  pursuit=s.table?.activeTacticalPursuit;
 const battle=s.battle?.mode==='tactical-v2'&&
  s.battle.beastId===beastId&&opening?.source?.beastId===beastId&&
  opening.source.location===loc&&opening.seal===digest(opening.source);
 let followed=false;
 if(pursuit?.beastId===beastId&&pursuit.location===loc&&
  s.encounter?.beastId===beastId&&
  s.encounter.source==='source-owned-post-disengagement-continued-wildlife'){
  const row=(s.table?.tacticalPursuitHistory||[]).find(x=>
   x.seal===pursuit.decisionSeal),q=row?.source;
  followed=!!(q&&row.seal===digest(q)&&
   q.origin===require('./tactical-pursuit').ORIGIN&&
   q.beastId===beastId&&q.originalEncounterSeal===pursuit.originalEncounterSeal&&
   q.independentReaction==='pursue'&&q.worldMinute<=s.world.minutes&&
   s.table?.tacticalEncounterHistory?.some(x=>x.seal===pursuit.originalEncounterSeal&&
    x.source?.battle?.beastId===beastId));
 }
 if(!b||!c||b.owner||s.player.partnerIds?.includes(beastId)||
  b.away===true||(b.location!==undefined&&b.location!==loc)||
  (!battle&&!followed))
  return {observed:false,presenceNotConfirmed:true,
   noRemoteLocationMedicalConditionOrSurvivalInferred:true};
 read(s,b);
 return {observed:true,beastId,location:loc,
  observedCondition:require('./combat').observedCombatant(c).condition,
  currentSource:battle?'original-tactical-contact':'original-local-pursuit',
  noExactWoundBoxesHiddenAnatomyDiagnosisOrForcedConsent:true,
  noAdditionalTimeDiceOrIndependentChoice:true};
}
module.exports=Object.freeze({read,publicLocal});
