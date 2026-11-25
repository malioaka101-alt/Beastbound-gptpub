'use strict';
// Controlled original form and consent boundary; exercise actual shared
// original evolution check/transition. No claim of a native biological
// opportunity or actual human clinical recognition from these fixtures.
const A=require('node:assert/strict'),E=require('../engine'),P=require('../rules/progress'),
 H=require('../rules/independent-original-human-evolution');
const phrase='Controlled precommitted viable new anatomy and actual supported capability for a disposable original evolution resolver test.';
function fixture(candidate,energy=0,hp=12){
 const s=E.newGame({name:'Disposable form continuity',seed:41912,path:'undecided'});
 if(candidate)s.mechanicsVersion=2;
 const b={id:'fox',name:'Test Fox',species:'fenfox',speciesGrade:'Common',individualGrade:'Common',
  evolutionStage:'Base',hp,maxHp:30,energy,maxEnergy:20,level:6,techniques:['Old Organ Method','Retained Method'],
  consent:true,sapience:1,condition:100,mood:'relaxed',needs:{hunger:10,fatigue:10},injuries:[],conditions:[],
  location:s.world.location,relationship:'mutual partner'};
 s.beasts.fox=b;s.player.partnerIds=['fox'];
 const ability=name=>({name,effect:'A measured supported form response',cost:'2 Essence',limit:'Requires its actual organ and local supply',source:phrase});
 P.register(s,{beastId:b.id,branchId:'newform',kind:'normal',grade:1,requiredYears:0,potential:5,gradeCeiling:1,
  documented:true,conditions:[{label:'Actual supported viable anatomical profile',known:true,met:true}],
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
