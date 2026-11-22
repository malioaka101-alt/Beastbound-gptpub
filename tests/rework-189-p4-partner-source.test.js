'use strict';
const A=require('node:assert/strict'),E=require('../engine'),R=require('../rules'),
 Support=require('../rules/tactical-partner-support');
function fixture(){
 const s=E.newGame({seed:82006,name:'Real Partner Source Fixture',path:'undecided'});
 s.player.attributes.cha=30;s.player.attributes.wis=30;
 s.player.skills.beastcraft.rank=5;s.player.skills.contractLore={rank:5,xp:0};
 s.beasts.fox={id:'fox',name:'Copper Fox',species:'fenfox',evolutionStage:'Base',
  individualGrade:'Common',sapience:1,mood:'attentive',location:'crossing',
  needs:{hunger:10,fatigue:0},condition:100,personalityTags:['affiliative'],
  relationship:'wild',contractGradeAssessment:{
   grade:1,species:'fenfox',evolutionStage:'Base',individualGrade:'Common',
   worldMinute:s.world.minutes,source:'Original licensed individual examination before voluntary negotiation'}};
 s.encounter={beastId:'fox',observed:true,approaches:0,threat:false};
 R.bonds.register(s,{beastId:'fox',start:'unfamiliar'});
 const b=R.bonds.fromSave(s,'fox');b.trust=65;b.respect=60;b.willingness=70;
 return s;
}
const op=(s,k,args)=>R.act(s,{system:'bond',operation:k,params:args});
const s=fixture(),original=E.exportGame(s);
A.deepEqual(Support.assess(s),[]);A.deepEqual(Support.publicPresence(s),[]);
A.equal(E.exportGame(s),original);
const offer=op(s,'consentOffer',{beastId:'fox',depth:'light'});
A.equal(offer.accepted,true,'Original animal chose acceptance in this seeded source fixture');
const seal=op(s,'seal',{beastId:'fox',depth:'light'});
A.equal(seal.sealed,true);A.equal(s.beasts.fox.relationship,'reciprocal partner');
const snap=E.exportGame(s),rng=s.rngState,time=s.world.minutes;
const ready=Support.assess(s),visible=Support.publicPresence(s);
A.equal(ready.length,1);A.equal(ready[0].beastId,'fox');
A.equal(ready[0].noAutomaticCombatEffect,true);
A.deepEqual(visible,[{beastId:'fox',name:'Copper Fox',observedPresence:true,assistance:'not established'}]);
A.equal(E.exportGame(s),snap);A.equal(s.rngState,rng);A.equal(s.world.minutes,time);
for(const [name,mutate] of [
 ['hungry',x=>{x.beasts.fox.needs.hunger=90;}],
 ['injured',x=>{x.beasts.fox.injuries=['fresh injury'];}],
 ['frightened',x=>{x.beasts.fox.mood='terrified';}],
 ['fractured',x=>{x.table.bondRecords.fox.fractured=true;}],
 ['invalid-consent',x=>{x.beasts.fox.contractConsentEvidence.used=false;}],
 ['withdrawn-consent',x=>{x.beasts.fox.consent=false;}],
 ['not-a-pet',x=>{x.beasts.fox.sapience=3;}],
 ['not-here',x=>{x.beasts.fox.location='fen';}]
]){
 const x=structuredClone(s);mutate(x);
 A.deepEqual(Support.assess(x),[],name);
 if(name==='not-here')A.deepEqual(Support.publicPresence(x),[]);
 else A.equal(Support.publicPresence(x)[0].assistance,'not established');
}
console.log('P4 original reciprocal partner source audit PASS: real independent contract; co-presence distinct from willingness; actual welfare changes readiness; no free bonus, RNG, time, technique, combatant or compelled assistance');
