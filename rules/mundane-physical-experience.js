'use strict';
// #189 P2: narrow mundane coordination from actual original footing
// challenges. No invented load, muscle hypertrophy, generic XP or rank.
// A demonstrated unassisted strong solution supports a later DIFFERENT
// original footing challenge at that particular established location.
const Crypto=require('node:crypto'),Core=require('./core'),E=require('../engine');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function eligible(s,a){
 return s.mechanicsVersion===2&&a.origin==='engine-local-scene'&&a.method==='footing'&&
  Object.hasOwn(E.LOCATIONS,a.location)&&s.player.age>=3;
}
function read(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate physical experience required');
 require('./character').candidatePhenotype(s);
 const actor=s.player.capabilityProfile.grouped.source.actorId,rows=s.table.mundaneFooting||[];
 if(!Array.isArray(rows)||rows.length>2048)throw Error('Invalid original mundane physical history');
 const demonstrated=new Set(),ids=new Set();let last=-1;
 for(const row of rows){
  const x=row?.source,a=s.table.sceneChecks?.[x?.id],loc=E.LOCATIONS[x?.location];
  if(!x||row.seal!==hash(x)||x.actorId!==actor||!a||!eligible(s,a)||!loc||
   ids.has(x.id)||a.used!==true||a.gmRuling||a.eventHash!==x.eventHash||
   a.location!==x.location||a.checkedAtMinute!==x.minute||a.minutes!==15||
   a.dc!==require('./scene-check').LOCAL_DC[loc.biome]||
   a.observationEvent?.details?.checkId!==x.id||hash(a.observationEvent)!==a.eventHash||
   s.table.sceneCheckEventsUsed?.[a.eventHash]!==x.id||
   !Number.isInteger(x.minute)||x.minute<last||x.minute+15>s.world.minutes||
   !Number.isInteger(x.dex)||x.dex<1||x.dex>30||!Number.isInteger(x.rank)||x.rank<0||x.rank>5||
   !Number.isInteger(x.rngBefore)||x.rngBefore<1||x.rngBefore>0xffffffff)
   throw Error('Unverified original mundane footing witness');
  const rng={rngState:x.rngBefore},roll=Core.die(rng);
  const bonus=demonstrated.has(x.location)?1:0;
  const expected={dice:[roll],...Core.resolvedCheck(roll,Math.floor((x.dex-10)/2)+2*x.rank+bonus,a.dc,false)};
  if(x.bonus!==bonus||rng.rngState!==x.rngAfter||!eq(expected,x.check))
   throw Error('Inconsistent original mundane footing response');
  if(!bonus&&['strong','exceptional'].includes(expected.degree))demonstrated.add(x.location);
  ids.add(x.id);last=x.minute+15;
 }
 return {demonstratedLocations:[...demonstrated],resolvedChallenges:rows.length,
  noStructuralForceGrant:true,noAdditionalPracticeCurrency:true};
}
function preflight(s,a,{ruling,tissueBonus,originBonus}){
 if(!eligible(s,a)||ruling||tissueBonus||originBonus)return null;
 const known=read(s);
 const c=s.table.combatants?.player;
 if(!c||c.status!=='ok'||c.stamina!==s.player.stamina||c.stamina<=0||c.wounds.some(n=>n>0))return null;
 if(known.resolvedChallenges>=2048)throw Error('Original mundane history requires reconciliation');
 return {actorId:s.player.capabilityProfile.grouped.source.actorId,id:a.checkId,location:a.location,
  eventHash:a.eventHash,minute:s.world.minutes,dex:s.player.attributes.dex,rank:s.player.skills.survival.rank,
  rngBefore:s.rngState,bonus:known.demonstratedLocations.includes(a.location)?1:0};
}
function commit(s,prepared,check,rngAfter){
 if(!prepared)return;
 const source={...prepared,check:structuredClone(check),rngAfter};
 (s.table.mundaneFooting||=[]).push({source,seal:hash(source)});
 read(s);
}
module.exports=Object.freeze({read,preflight,commit});
