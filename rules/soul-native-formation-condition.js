'use strict';
// Use historical formation condition, not current reserves. Original
// resolved check only; no extra check or RNG draw.
const Core=require('./core'),Lattice=require('./soul-shared-original-resonance-lattice'),Higher=require('./higher-architecture-shared-original-law');
function capture(s){return {wisdom:s.player.attributes.wis??10,rank:s.player.skills?.cultivation?.rank||0,stability:s.player.soul.stability};}
const range=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function valid(a,spec){
 const b=a.formationCondition,c=a.check;
 if(!b||Object.keys(b).sort().join('|')!=='rank|stability|wisdom'||!range(b.wisdom,1,50)||!range(b.rank,0,100)||!range(b.stability,1,100)||
  !c||!range(c.roll,1,20)||a.willAtFormation!==Math.floor((b.wisdom-10)/2))return false;
 const mode=spec?Higher.soulHigher(spec,'form',a.minutes,b.wisdom,b.rank,b.stability):{dc:Lattice.FORMATION_DC,modifier:Lattice.formationModifier(a.willAtFormation,b.rank,b.stability),energy:Lattice.FORMATION_RESERVE,stamina:Lattice.formationStamina(a.minutes)};
 const expected=Core.resolvedCheck(c.roll,mode.modifier,mode.dc);
 return a.reserveSpent===mode.energy&&a.staminaSpent===mode.stamina&&Object.keys(expected).every(k=>c[k]===expected[k])&&a.formed===c.success;
}
module.exports=Object.freeze({capture,valid});
