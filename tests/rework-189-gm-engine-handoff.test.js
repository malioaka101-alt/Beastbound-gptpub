'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const H=require('../scripts/gm-engine-handoff');
const state=()=>({mechanicsVersion:2,world:{minutes:120,location:'forest'},
 player:{stamina:12,mana:9,qi:5,coins:21.25,
  inventory:{marsh_reed:2,healing_balm:1}},
 table:{combatants:{player:{status:'ok',wounds:[0,0,0]}}}});
test('the GM receives only confirmed owned consequences, no new dice or NPC mindreading',()=>{
 const s=state(),before=H.snapshot(s);
 s.world.minutes+=3;s.world.location='crossing';
 s.player.stamina-=2;s.player.inventory.marsh_reed--;
 s.table.combatants.player.wounds[0]++;
 const out=H.between(before,H.snapshot(s),{mode:'rule',sourceOwner:'world.travelTo'});
 A.equal(out.confirmedPlayerKnownChanges.find(x=>x.kind==='time').elapsedMinutes,3);
 A.equal(out.confirmedPlayerKnownChanges.find(x=>x.kind==='location').to,'crossing');
 A.equal(out.confirmedPlayerKnownChanges.find(x=>x.kind==='resource'&&x.name==='stamina').delta,-2);
 A.equal(out.confirmedPlayerKnownChanges.find(x=>x.kind==='owned-inventory').delta,-1);
 A.deepEqual(out.confirmedPlayerKnownChanges.find(x=>x.kind==='original-player-wounds').after,[1,0,0]);
 A.equal(out.noAdditionalRollOrWorldTick,true);
 A.equal(JSON.stringify(out).includes('npcSecrets'),false);
});
test('unchanged body and resources have no fabricated consequence',()=>{
 const s=state(),out=H.between(H.snapshot(s),H.snapshot(s),{mode:'act'});
 A.deepEqual(out.confirmedPlayerKnownChanges,[]);
});
test('the bridge rejects a negative source clock, never making up elapsed time',()=>{
 const s=state(),a=H.snapshot(s);s.world.minutes--;
 A.throws(()=>H.between(a,H.snapshot(s),{mode:'rule'}),/going backwards/);
});
