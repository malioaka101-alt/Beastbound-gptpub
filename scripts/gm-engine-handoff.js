'use strict';
// #189: compact GM <- engine consequence handoff, NOT a storyteller.
// Input is the state actually read before and after ONE authoritative
// transaction. No dice, narrative invention, GM voice, secret rosters,
// implicit NPC consent, source-free time or private character knowledge.
// Ordinary dialogue/known facts do not need this or a GitHub request.
const safe=x=>Number.isSafeInteger(x)?x:null;
function snapshot(s){
 if(s?.mechanicsVersion!==2||!s.player||!s.world)
  throw Error('Only actual source-owned candidate v2 state supports a GM handoff');
 const p=s.player,w=s.world,c=s.table?.combatants?.player,
  bag=p.inventory&&typeof p.inventory==='object'&&!Array.isArray(p.inventory)?
   p.inventory:{};
 const inventory=Object.fromEntries(Object.entries(bag)
  .filter(([id,n])=>typeof id==='string'&&Number.isSafeInteger(n)&&n>=0)
  .sort(([a],[b])=>a.localeCompare(b)));
 const coins=Math.round(p.coins*100);
 return {
  worldMinute:safe(w.minutes),place:typeof w.location==='string'?w.location:null,
  playerResources:{stamina:safe(p.stamina),mana:safe(p.mana),qi:safe(p.qi),
   coinsScales:Number.isSafeInteger(coins)?coins:null},
  inventory,
  originalWounds:c&&Array.isArray(c.wounds)&&c.wounds.length===3&&
   c.wounds.every(n=>Number.isInteger(n)&&n>=0)?[...c.wounds]:null,
  originalCombatStatus:typeof c?.status==='string'?c.status:null
 };
}
function between(before,after,{mode,sourceOwner=null}={}){
 if(!before||!after||!['act','rule','check'].includes(mode))
  throw Error('A real single original outcome mode and prior/current visible state required');
 if(before.worldMinute===null||after.worldMinute===null||
  after.worldMinute<before.worldMinute)
  throw Error('A narrative handoff cannot mask the original world clock going backwards');
 const changes=[];
 if(after.worldMinute!==before.worldMinute)
  changes.push({kind:'time',elapsedMinutes:after.worldMinute-before.worldMinute,
   currentMinute:after.worldMinute});
 if(after.place!==before.place)
  changes.push({kind:'location',from:before.place,to:after.place});
 for(const [name,b] of Object.entries(before.playerResources)){
  const a=after.playerResources[name];
  if(a!==b){
   if(a===null||b===null)continue;
   changes.push({kind:'resource',name,previous:b,current:a,delta:a-b});
  }
 }
 for(const item of [...new Set([...Object.keys(before.inventory),...Object.keys(after.inventory)])].sort()){
  const b=before.inventory[item]??0,a=after.inventory[item]??0;
  if(a!==b)changes.push({kind:'owned-inventory',item,previous:b,current:a,delta:a-b});
 }
 if(before.originalWounds&&after.originalWounds&&
  before.originalWounds.some((v,i)=>v!==after.originalWounds[i]))
  changes.push({kind:'original-player-wounds',before:before.originalWounds,
   after:after.originalWounds});
 if(before.originalCombatStatus!==after.originalCombatStatus)
  changes.push({kind:'original-player-condition',
   from:before.originalCombatStatus,to:after.originalCombatStatus});
 return {
  source:'one-verified-v2-original-turn',
  mode,
  ...(sourceOwner?{originalRuleOwner:sourceOwner}:{}),
  confirmedPlayerKnownChanges:changes,
  otherConsequences:'Use the actual original rule output and source record for any additional effects; no hidden NPC/animal state inferred here',
  gmRole:'Freely narrate established circumstances and independent personalities; write fresh immersive prose rather than reading this ledger aloud',
  mechanicalBoundary:'Never narrate an unverified check, elapsed minute, cure, consent, possession, advancement, private NPC knowledge or outcome',
  playerIntent:'Natural freeform language is not limited to this or any other engine action catalogue',
  noAdditionalRollOrWorldTick:true
 };
}
module.exports=Object.freeze({snapshot,between});
