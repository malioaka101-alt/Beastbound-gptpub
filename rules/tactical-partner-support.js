'use strict';
// P4: original consent, real co-presence and welfare precede ANY combat aid.
// Read-only: this is not a joint attack, warning, rank, magical benefit or
// automatic acceptance of danger. The GM may interpret, not compel.
const Agency=require('./beast-agency');
const colocated=(s,id)=>typeof id==='string'&&!!s.beasts?.[id]&&
 s.player?.partnerIds?.includes(id)&&s.beasts[id].away!==true&&
 s.beasts[id].location===s.world?.location;
function individual(s,id){
 if(!colocated(s,id))return null;
 const b=s.beasts[id],r=s.table?.bondRecords?.[id],c=b.contractConsentEvidence;
 // This first source path supports only S0/S1 voluntary animals; sapient
 // persons and protected minds need their own independent choice laws.
 if(!r||r.human!==s.player.name||r.beast!==b.name||r.sapience!==b.sapience||
  !Number.isInteger(b.sapience)||b.sapience<0||b.sapience>1||
  b.relationship!=='reciprocal partner'||b.consent!==true||
  r.fractured||!r.contract||!['light','standard','deep','covenant'].includes(r.contract.depth)||
  !c||c.origin!=='resolved-voluntary-animal-contract-offer'||
  c.beastId!==id||c.beastWilling!==true||c.used!==true||
  c.depth!==r.contract.depth||!Number.isInteger(c.worldMinute)||
  !Number.isInteger(c.sealedAtMinute)||c.worldMinute>c.sealedAtMinute||
  c.sealedAtMinute>s.world.minutes||typeof c.source!=='string'||c.source.length<25||
  !Number.isFinite(r.trust)||r.trust<0||r.trust>100||
  !Number.isFinite(r.respect)||r.respect<0||r.respect>100||
  !Number.isFinite(r.willingness)||r.willingness<0||r.willingness>100)return null;
 if(/hostile|terrified|panicked|fleeing|desperate|agitated/i.test(String(b.mood))||
  !b.needs||!Number.isFinite(b.needs.hunger)||!Number.isFinite(b.needs.fatigue)||
  b.needs.hunger<0||b.needs.hunger>=70||b.needs.fatigue<0||b.needs.fatigue>=70||
  !Number.isFinite(b.condition)||b.condition<60||b.condition>100||
  b.injuries?.length||b.conditions?.length)return null;
 return {beastId:id,disposition:Agency.profile(s,b).disposition,
  trust:r.trust,respect:r.respect,willingness:r.willingness,
  contractDepth:r.contract.depth,noAutomaticCombatEffect:true,
  noPromisedIntervention:true};
}
function assess(s){
 if(!s?.player||!s.world)return [];
 const ids=s.player.partnerIds??[];
 if(!Array.isArray(ids)||ids.length>256||ids.some(x=>typeof x!=='string')||
  new Set(ids).size!==ids.length)
  throw Error('Invalid original partner identity list');
 return ids.map(id=>individual(s,id)).filter(Boolean);
}
function publicPresence(s){
 const ids=s?.player?.partnerIds;
 if(!Array.isArray(ids))return [];
 // Physical nearby presence is NOT permission or proof that the animal
 // is healthy, has enough Energy, or will take a dangerous action.
 return ids.filter(id=>colocated(s,id)).map(id=>({
  beastId:id,name:s.beasts[id].name,observedPresence:true,
  assistance:'not established'}));
}
module.exports=Object.freeze({individual,assess,publicPresence});
