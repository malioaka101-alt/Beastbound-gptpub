'use strict';
// Controlled original form and consent boundary; exercise actual shared
// original evolution check/transition. No claim of a native biological
// opportunity or actual human clinical recognition from these fixtures.
const A=require('node:assert/strict'),E=require('../engine'),P=require('../rules/progress'),
 H=require('../rules/independent-original-human-evolution');
const phrase='Controlled precommitted viable new anatomy and actual supported capability for a disposable original evolution resolver test.';
function fixture(candidate,energy=0,hp=12,hidden=false){
 const s=E.newGame({name:'Disposable form continuity',seed:41912,path:'undecided'});
 if(candidate)s.mechanicsVersion=2;
 const b={id:'fox',name:'Test Fox',species:'fenfox',speciesGrade:'Common',individualGrade:'Common',
  evolutionStage:'Base',hp,maxHp:30,energy,maxEnergy:20,level:6,techniques:['Old Organ Method','Retained Method'],
  consent:true,sapience:1,condition:100,mood:'relaxed',needs:{hunger:10,fatigue:10},injuries:[],conditions:[],
  location:s.world.location,relationship:'mutual partner'};
 s.beasts.fox=b;s.player.partnerIds=['fox'];
 const ability=name=>({name,effect:'A measured supported form response',cost:'2 Essence',limit:'Requires its actual organ and local supply',source:phrase});
 P.register(s,{beastId:b.id,branchId:'newform',kind:hidden?'hidden':'normal',grade:1,requiredYears:0,potential:5,gradeCeiling:1,
  documented:true,conditions:[{label:'Actual supported viable anatomical profile',known:!hidden,met:!hidden}],
  eventStats:{vigor:20,will:20,basis:phrase},
  formProfile:{species:'fenfox',formName:'New Form',speciesGrade:'Common',individualGrade:'Common',size:'Small',
   anatomy:['Reworked tendon structure','Stable compatible respiratory structure'],magicalOrgans:['Reworked compatible native membrane'],
   abilities:[ability('Retained Method'),ability('New Method')],needs:{diet:'Compatible natural diet',habitat:'Compatible native habitat',care:'Normal biological recovery'},
   levelCap:30,maxHp:50,maxEnergy:32}});
 return {s,b,r:P.get(s,'fox/newform')};
}
const execute=({s,r})=>P.evolutionEvent(s,r,{source:phrase,beastWilling:true});
for(const energy of [0,7,20]){
 const f=fixture(true,energy),out=execute(f);A.ok(f.r.evolved);A.equal(out.rolls.length,1);
 A.equal(f.b.hp,12);A.equal(f.b.energy,energy);A.equal(f.b.maxHp,50);A.equal(f.b.maxEnergy,32);
 A.deepEqual(f.b.techniques,['Retained Method','New Method']);
 A.deepEqual(f.b.evolutionHistory[0].old.techniques,['Old Organ Method','Retained Method']);
 A.deepEqual(f.b.evolutionHistory[0].usableTechniqueNames,['Retained Method','New Method']);
 A.equal(f.b.evolutionHistory[0].formCapabilityProtocol,2);
}
const invalid=fixture(true,0,0),before=JSON.stringify(invalid.s);
A.throws(()=>execute(invalid),/living current health/);A.equal(JSON.stringify(invalid.s),before);
// Hidden branch uncertainty never permits a nonviable or actively wounded
// body to pay catalysts or draw an evolution die. Compare the whole save.
for(const [change,reason] of [
 [f=>{f.b.hp=0;},/living current health/],
 [f=>{f.b.energy=-1;},/current beast energy/],
 [f=>{f.b.energy=f.b.maxEnergy+1;},/current beast energy/],
 [f=>{f.s.encounter={beastId:f.b.id};},/during combat/],
 [f=>{f.s.table.combatants||={};f.s.table.combatants['beast:'+f.b.id]={wounds:[1,0,0],status:'ok'};},/Wounded beast/]
]){
 const f=fixture(true,7,12,true);f.s.player.inventory.moss_crystal=1;change(f);
 const before=JSON.stringify(f.s);
 A.throws(()=>P.evolutionEvent(f.s,f.r,{source:phrase,beastWilling:true,care:{catalysts:['moss_crystal']}}),reason);
 A.equal(JSON.stringify(f.s),before);
}
// Unknown conditions are still uncertain for a viable, willing beast;
// the original resolver rolls once, pays the catalyst once and stalls.
const hidden=fixture(true,7,12,true);hidden.s.player.inventory.moss_crystal=1;
const hiddenOut=P.evolutionEvent(hidden.s,hidden.r,{source:phrase,beastWilling:true,care:{catalysts:['moss_crystal']}});
A.equal(hiddenOut.outcome,'stalled');A.equal(hiddenOut.rolls.length,1);
A.equal(hidden.r.evolved,undefined);A.equal(hidden.b.energy,7);A.equal(hidden.s.player.inventory.moss_crystal,undefined);
const old=fixture(false,0);execute(old);A.equal(old.b.energy,32);
A.deepEqual(old.b.techniques,['Old Organ Method','Retained Method','New Method']);
A.equal(old.b.evolutionHistory[0].formCapabilityProtocol,undefined);
// Original biological owner establishes specialisation; these are only
// the final eligibility-law contrasts, not actual evolved people.
const first={system:'origin',kind:'stable-trait',seal:'trait-a'},
 second={system:'origin',kind:'stable-trait',seal:'trait-b'},
 soul={system:'soul',kind:'living-soul-architecture',seal:'soul-c'},
 spent=new Set();
A.equal(H.advancedEligible(3,[first,second],'trait-b',spent),false);
A.equal(H.advancedEligible(3,[first,second],'trait-b',spent,true),true);
A.equal(H.advancedEligible(4,[first,second],'trait-b',spent,true),false);
A.equal(H.advancedEligible(5,[first,second,soul],'trait-b',spent,true),true);
A.equal(H.advancedEligible(5,[first,second,soul],'trait-b',spent),false);
A.equal(H.advancedEligible(5,[first,second,soul],'trait-b',new Set(['trait-b']),true),false);
console.log('P7 shared original candidate beast form transition: no refill, no unsupported current technique, historical knowledge retained; specialized human recognition law contrast PASS');

// Shared eligibility law only; no synthetic actor or rank award.
// Distinct permanent functions are allowed within one discipline.
const earlyBody={system:'body',kind:'body-cycle-one',seal:'body-one'},
 refinedBody={system:'body',kind:'body-cycle-three',seal:'body-three'},
 nerve={system:'body',kind:'nerve-sense-physique',seal:'body-four'},
 adaptive={system:'body',kind:'adaptive-physique',seal:'body-six'},
 perception={system:'soul',kind:'soul-perception',seal:'soul-one'},
 lattice={system:'soul',kind:'soul-lattice',seal:'soul-three'};
const fresh=new Set();
A.equal(H.integratedEligible(0,[earlyBody],earlyBody.seal,fresh),true);
A.equal(H.integratedEligible(1,[earlyBody],earlyBody.seal,fresh),false);
A.equal(H.integratedEligible(1,[refinedBody],refinedBody.seal,fresh),true);
A.equal(H.integratedEligible(2,[refinedBody],refinedBody.seal,fresh),false);
A.equal(H.integratedEligible(2,[nerve],nerve.seal,fresh),true);
A.equal(H.integratedEligible(3,[nerve,adaptive],adaptive.seal,fresh),true);
A.equal(H.integratedEligible(3,[nerve,nerve],nerve.seal,fresh),false);
A.equal(H.integratedEligible(3,[nerve,earlyBody],nerve.seal,fresh),false);
A.equal(H.integratedEligible(4,[nerve,perception],nerve.seal,fresh),false);
A.equal(H.integratedEligible(4,[nerve,lattice],lattice.seal,fresh),true);
A.equal(H.integratedEligible(5,[adaptive,lattice],adaptive.seal,fresh),true);
A.equal(H.integratedEligible(5,[adaptive,lattice],adaptive.seal,new Set([adaptive.seal])),false);
console.log('P7 integrated human form law: seven forms, same-discipline functions, actual developed body and Soul, no compulsory third discipline or repeated primary PASS');
