'use strict';
// Shared-law contract only. Synthetic prefixes do not establish live spells.
const A=require('node:assert/strict'),Self=require('../rules/self-taught-basic-techniques'),
 Study=require('../rules/independent-original-basic-techniques'),Build=require('../rules/build');
A.equal(Self.DAYS,12);
for(const id of ['arcane_spark','arcane_ward']){
 const {spec,t}=Study.formula(id);
 A.equal(spec.mana,2);A.equal(spec.castingDC,12);A.equal(t.dc,14);
 A.deepEqual(spec,Build.spellCost(require(id==='arcane_spark'?'../rules/arcane-spark':'../rules/arcane-ward').FORM));
}
const prefix=[];
A.equal(Study.plan(prefix,10,2).techniqueId,'arcane_spark');
for(let i=1;i<=12;i++){
 const next=Study.plan(prefix,10+i*2,2);
 if(i>1)A.equal(next.techniqueId,prefix[0].source.techniqueId);
 A.equal(next.studyDay,i);
 prefix.push({source:{...next,day:10+i*2,check:i===12?{success:true}:null,learned:i===12}});
 A.equal(Study.plan(prefix,10+i*2,2),null);
}
A.equal(Study.plan(prefix,40,2).techniqueId,'arcane_ward');
const p={mechanicalFoundation:{baselineAttributes:{int:10}}};
A.equal(Study.practical(p,'arcane_spark',14,0).success,true);
A.equal(Study.practical(p,'arcane_ward',13,0).success,false);
A.equal(Study.practical(p,'arcane_spark',1,0).degree,'severe failure');
A.equal(Study.verifyRow({},p,{source:{origin:Study.ORIGIN}},'second',1,0,12,0,[]),false);
A.deepEqual(Study.privateStatus({},p),[]);
A.throws(()=>Study.profile({},p,'arcane_spark'),/No verified/);
const Mana=require('../rules/independent-arcane-external-mana');
A.equal(Mana.sparkCost(10,0,0),1); // original setback consumes half
A.equal(Mana.sparkCost(7,0,0),2);
A.equal(Mana.sparkCost(12,0,0),2);
A.equal(Mana.sparkCost(14,0,3),1);
A.equal(Mana.sparkCost(1,0,0),2);
A.throws(()=>Mana.prepareSpark({},'npc_person_1',{}),/Original independently chosen/);
const Ward=require('../rules/arcane-ward'),c={stamina:4};
A.deepEqual(Ward.applyCast(c,{success:true,degree:'success'},2),{manaSpent:2,backlash:false});
A.deepEqual(c.ward,{steps:3,magnitude:0});
const failed={stamina:4};
A.deepEqual(Ward.applyCast(failed,{success:false,degree:'setback'},2),{manaSpent:1,backlash:false});
A.deepEqual(Ward.applyCast(failed,{success:false,degree:'severe failure'},2),{manaSpent:2,backlash:true});
A.equal(failed.stamina,3);A.equal(failed.ward,undefined);
A.throws(()=>Ward.castIndependent({},{}),/Original independently chosen/);
const Qi=require('../rules/independent-original-qi-strike');
A.equal(Self.TYPES.qi_strike.dc,15);
A.equal(Build.qiTechniqueCost(require('../rules/meridian-qi-strike').FORM),3);
A.equal(Qi.nextDay([],1),1);
A.equal(Qi.nextDay([{source:{day:2,studyDay:12,learned:false}}],7),null);
A.equal(Qi.nextDay([{source:{day:2,studyDay:12,learned:false}}],8),1);
A.equal(Qi.nextDay([{source:{day:2,studyDay:12,learned:true}}],100),null);
A.equal(Qi.practical({mechanicalFoundation:{baselineAttributes:{wis:10}}},15,0).success,true);
A.throws(()=>Qi.profile({},{}),/No verified/);
A.throws(()=>Qi.prepareStrike({},'npc_person_1',{}),/Original independently chosen/);
A.equal(Qi.replayStrike({}, {}, {}, 'gates', {currentQi:12}, 0),null);
console.log('Original basic Arcane course parity and unearned ability rejection PASS; actual longitudinal acquisition separately required');

const CombatAgency=require('../rules/combat-agency');
A.equal(CombatAgency.battleStartMinute('Day 1, 08:00',481),480);
A.equal(CombatAgency.battleStartMinute('Day 2, 00:00',1440),1440);
A.equal(CombatAgency.battleStartMinute('Day 2, 00:00',1439),null);
A.equal(CombatAgency.battleStartMinute('Day 1, 24:00',1440),null);
A.equal(CombatAgency.battleStartMinute(480,481),null);
