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


test('five discipline handoffs expose only own scalar consequences and genuine structural and plane deltas',()=>{
 const fake={attempted:true,success:true,check:{roll:20,dc:17,success:true,degree:'exceptional',npcSecrets:{thought:'private'}},mastery:{degree:7,name:'Integrated control',sourceSeals:['private']},staminaSpent:2,manaSpent:3,qiSpent:4,minutes:12,publicObservation:'Known local disturbance',comparisonObservation:'Measured contrast',sourceSnapshotHash:'hidden',witness:{hidden:true},privateNPC:{name:'private'}};
 for(const owner of ['meridian.circulationWork','arcane.structuralControl','soul.selfStabilize','body.physiqueWork','rift.sense']){
  const out=H.observedFromOriginalOwner(owner,fake);A.equal(out.staminaSpent,2);A.equal(out.check.roll,20);A.equal(out.check.npcSecrets,undefined);A.equal(out.privateNPC,undefined);A.equal(out.witness,undefined);A.equal(out.sourceSnapshotHash,undefined);A.equal(out.mastery?.sourceSeals,undefined);
 }
 A.equal(H.observedFromOriginalOwner('rift.npcSense',fake),null);
 A.equal(H.observedFromOriginalOwner('soul.npcSelfStabilize',fake),null);
 A.equal(H.observedFromOriginalOwner('rift.sense',{publicObservation:{private:'hidden'}}),null);
 const s=state();Object.assign(s.player,{meridian:{stage:2},arcane:{circles:3},soul:{phase:1},body:{cycles:['Muscle Cycle']},rift:{step:6}});
 const before=H.snapshot(s);s.world.planeId='liminal';s.player.rift.step=7;s.player.body.cycles.push('Tendon Cycle');
 const out=H.between(before,H.snapshot(s),{mode:'rule',sourceOwner:'rift.realmEnter',originalRuleResult:{crossed:true,currentPlaneId:'liminal',returnNotGuaranteed:true}});
 A.deepEqual(out.confirmedPlayerKnownChanges.find(x=>x.kind==='physical-plane'),{kind:'physical-plane',from:'mortal',to:'liminal'});
 A.deepEqual(out.confirmedPlayerKnownChanges.find(x=>x.system==='rift'),{kind:'own-discipline-structure',system:'rift',before:6,after:7});
 A.deepEqual(out.confirmedPlayerKnownChanges.find(x=>x.system==='body').before,['Muscle Cycle']);
 A.equal(out.confirmedObservedOriginalEffects.returnNotGuaranteed,true);A.equal(out.noAdditionalRollOrWorldTick,true);
});
