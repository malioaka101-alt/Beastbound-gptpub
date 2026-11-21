'use strict';
// This is a LOCAL ORIGINAL LAW parity fixture, never an in-world generated
// wound. A genuine later independent person first-aid action must source its
// actual injury, prior owned item, personal willingness and true location.
const A=require('node:assert/strict'),E=require('../engine.js'),
 H=require('../rules/unified'),Combat=require('../rules/combat');
const s=E.newGame({seed:117733,path:'undecided'});
H.ensurePlayer(s);
const player=s.table.combatants.player;
const guestId='npc_test_private_living_human';
Combat.register(s,{id:guestId,name:'Disposable original Combat unit-test adult',
 toughness:player.toughness,defense:player.defense,
 vigor:player.vigor,will:player.will,
 stamina:player.maxStamina,boxes:[...player.boxes]});
const other=Combat.get(s,guestId);
A.ok(player.boxes[0]>=2);
const beforeMinutes=s.world.minutes,beforeBalm=s.player.inventory.healing_balm;
A.equal(beforeBalm,1,'Original starting physical balm stock is exactly one');
for(const c of [player,other])c.wounds=[2,1,0];
const guest=Combat.completedLightBalm(s,guestId);
A.equal(guest.oneOriginalLightBoxTreated,true);
A.equal(guest.noTimeOrMaterialsChangedHere,true);
A.deepEqual(other.wounds,[1,1,0]);
A.equal(s.world.minutes,beforeMinutes);
A.equal(s.player.inventory.healing_balm,beforeBalm);
const original=H.balm(s);
A.equal(original.treated,'Light wound');
A.equal(original.used,'healing_balm');
A.deepEqual(player.wounds,other.wounds,
 'Original player and individual NPC use the SAME Combat-owned one-Light-box effect');
A.equal(player.wounds[1],1,'Original balm does NOT heal Serious wounds');
A.equal(player.wounds[2],0);
A.equal(s.world.minutes,beforeMinutes+10);
// Unified.applyItems deletes a depleted inventory key; an absent stack
// represents zero physical items, not a missing debit or a free refill.
A.equal(s.player.inventory.healing_balm??0,beforeBalm-1);
A.equal(Object.hasOwn(s.player.inventory,'healing_balm'),false);
A.throws(()=>Combat.completedLightBalm(s,'absent_npc'),/not found/);
for(const c of [player,other])c.wounds=[0,1,0];
A.throws(()=>Combat.completedLightBalm(s,guestId),/actual original Light wound/);
A.deepEqual(other.wounds,[0,1,0],
 'An attempt to cure Serious injury as a Light injury must fail without mutation');
A.throws(()=>H.balm(s),/No healing balm in the bag/,
 'Original saved player stock, not a free medicine refill, blocks further care');
A.deepEqual(player.wounds,[0,1,0]);
const replay=E.importGame(E.exportGame(s));
A.deepEqual(Combat.get(replay,guestId).wounds,other.wounds);
A.deepEqual(replay.table.combatants.player.wounds,player.wounds);
console.log('ORIGINAL COMBAT LIGHT BALM PARITY PASS: one owned player item and ten minutes, no other wound-box healing or second diagnosis');
