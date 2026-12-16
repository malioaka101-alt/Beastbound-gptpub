'use strict';
// ONE reusable canonical Light-wound consumable mechanic, not a scripted
// healer, appointment, species consent, clinic, narrative or NPC choice.
// Callers already establish present patient, anatomical compatibility,
// actual consent/handling, danger and receipt before this is called.
// This primitive only conserves one owned item and one real Light wound.
// Time and world ticks remain the caller's original operation.
const H=require('./unified'),Combat=require('./combat');
const ITEM='healing_balm';
function apply(s,{combatantId,...extra}={}){
 if(Object.keys(extra).length||typeof combatantId!=='string'||
  !s.table?.combatants?.[combatantId])
  throw Error('Only an already verified original combatant can receive original wound mechanics');
 const c=Combat.get(s,combatantId),stock=s.player?.inventory?.[ITEM];
 if(!Array.isArray(c.wounds)||c.wounds.length!==3||
  !Number.isInteger(c.wounds[0])||c.wounds[0]<1||
  !Number.isInteger(stock)||stock<1)
  throw Error('One source-owned healing balm and an actual existing Light wound are required');
 const plan=H.planItems(s,{[ITEM]:-1}),
  start=s.world.minutes,rng=s.rngState,
  before=[...c.wounds],oldStatus=c.status,oldStamina=c.stamina;
 H.applyItems(s,plan);
 const done=Combat.completedLightBalm(s,combatantId);
 if(s.world.minutes!==start||s.rngState!==rng||
  c.status!==oldStatus||c.stamina!==oldStamina||
  c.wounds[0]!==before[0]-1||c.wounds[1]!==before[1]||
  c.wounds[2]!==before[2]||(s.player.inventory[ITEM]??0)!==stock-1)
  throw Error('Original generic balm treatment violated wound, item, time or die conservation');
 return {combatantId,item:ITEM,consumed:1,
  woundsBefore:before,woundsAfter:[...c.wounds],
  itemBefore:stock,itemAfter:stock-1,
  originalLightBoxRemoved:done.oneOriginalLightBoxTreated,
  noIndependentConsentClinicianOrAnatomyGranted:true,
  noTimeAdvancedOrAdditionalMedicalDie:true};
}
module.exports=Object.freeze({ITEM,apply});
