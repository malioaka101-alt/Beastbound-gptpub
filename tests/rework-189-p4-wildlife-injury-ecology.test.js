'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const W=require('../rules/tactical-wildlife-condition');
const beast={id:'wild_one',name:'Witnessed wild animal'};
const state=()=>({mechanicsVersion:2,table:{combatants:{
 'beast:wild_one':{name:beast.name,wounds:[0,0,0],boxes:[3,2,1],
  stamina:5,status:'ok'}}}});
test('an actual free adult with no original wound may use existing ecology',()=>{
 const q=W.read(state(),beast);
 A.equal(q.canOriginalHabitatRelocate,true);
 A.equal(q.canOriginalLivingEncounter,true);
});
test('serious real wounds restrict roaming but never create a new wound',()=>{
 const s=state();s.table.combatants['beast:wild_one'].wounds[1]=1;
 const q=W.read(s,beast);
 A.equal(q.canOriginalHabitatRelocate,false);
 A.equal(q.canOriginalLivingEncounter,true);
 A.equal(s.table.combatants['beast:wild_one'].wounds[1],1);
});
test('fallen or dead wildlife do not have an independent walking life',()=>{
 const s=state(),c=s.table.combatants['beast:wild_one'];
 c.status='incapacitated';
 A.equal(W.read(s,beast).canOriginalLivingEncounter,false);
 c.status='dead';
 A.equal(W.read(s,beast).terminal,true);
 A.equal(W.read(s,beast).canOriginalHabitatRelocate,false);
});
test('historical noncandidate wildlife profile cannot be reinterpreted',()=>{
 const s=state();s.mechanicsVersion=1;
 A.equal(W.read(s,beast),null);
});
