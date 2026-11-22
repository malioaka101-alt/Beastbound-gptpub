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
module.exports=Object.freeze({read});
