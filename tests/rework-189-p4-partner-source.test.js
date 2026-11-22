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
// Risk and welfare change the *specific possible action*; they do not
// magically erase agency or make all forms of warning physically impossible.
for(const [name,mutate,flag] of [
 ['hungry',x=>{x.beasts.fox.needs.hunger=90;},'carePriority'],
 ['injured',x=>{x.beasts.fox.injuries=['fresh injury'];},'injuriesPresent'],
 ['frightened',x=>{x.beasts.fox.mood='terrified';},'distressed'],
 ['fatigued',x=>{x.beasts.fox.needs.fatigue=92;},'carePriority']
]){
 const x=structuredClone(s);mutate(x);
 const outcome=Support.assess(x);
 A.equal(outcome.length,1,name);
 A.equal(outcome[0].welfareContext[flag],true,name);
 A.equal(outcome[0].noPromisedIntervention,true,name);
 A.equal(outcome[0].noAutomaticCombatEffect,true,name);
 A.equal(Support.publicPresence(x)[0].assistance,'not established');
}
for(const [name,mutate] of [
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
// Pure independent choice on an explicitly isolated *preflight* envelope.
// Actual tactical effects still belong to the original encounter/action owner.
{
 const current=structuredClone(s);current.mechanicsVersion=2;
 const opening='e'.repeat(64);
 current.battle={mode:'tactical-v2',beastId:'another_wild_beast',round:1,
  tacticalOpening:{seal:opening,source:{location:current.world.location,started:current.world.minutes,beastId:'another_wild_beast'}}};
 const event={type:'story',details:{origin:'gm-witnessed-tactical-mundane-action-v2',
  openingSeal:opening,index:1,partnerOpportunity:{beastId:'fox',
   currentNearFieldObservation:'The actual animal is personally observed beside the player within this particular short contact area.',
   heardOrSeenLocalDanger:'The companion can see the independently encountered danger from its own present physical viewpoint.',
   noCompelledAssistance:true,noAutomaticProtectionOrDamage:true,observedDuringCurrentInterval:true}}};
 const snapshot=JSON.stringify(current),rng=current.rngState;
 const decision=Support.response(current,event,1);
 A.ok(['alert','watch','hold'].includes(decision.response));
 A.equal(decision.noAutomaticCombatBonus,true);
 A.equal(decision.noAdditionalRollTimeOrResource,true);
 const initial={partnerSources:Support.sources(current),partnerRound:1};
 A.equal(Support.verifyArchivedResponse(decision,event,current.battle.tacticalOpening,1,initial),true);
 A.deepEqual(Support.response(current,event,1),decision);
 const rephrased=structuredClone(event);
 rephrased.details.partnerOpportunity.currentNearFieldObservation='The same existing animal is clearly observable on this precisely established near field.';
 A.equal(Support.response(current,rephrased,1).response,decision.response);
 const fake=structuredClone(event);fake.details.partnerOpportunity.beastId='unmet_pet';
 A.throws(()=>Support.response(current,fake,1),/authentic and locally witnessed/);
 const coercion=structuredClone(event);coercion.details.partnerOpportunity.noCompelledAssistance=false;
 A.throws(()=>Support.response(current,coercion,1),/Current witnessed individual partner/);
 const altered={...decision,response:decision.response==='watch'?'alert':'watch'};
 A.equal(Support.verifyArchivedResponse(altered,event,current.battle.tacticalOpening,1,initial),false);
 const wrong=structuredClone(initial);
 wrong.partnerSources.rows[0].beast.contractConsentEvidence.used=false;
 A.equal(Support.verifyArchivedResponse(decision,event,current.battle.tacticalOpening,1,wrong),false);
 const plausibleForgery=structuredClone(decision);
 plausibleForgery.response=decision.response==='alert'?'hold':'alert';
 plausibleForgery.observedSignal=plausibleForgery.response==='alert'?
  'An independently acting companion sounds a warning, without identifying the danger.':
  'The companion holds back and does not join the encounter.';
 A.equal(Support.verifyArchivedResponse(plausibleForgery,event,current.battle.tacticalOpening,1,initial),false);
 const absent=structuredClone(current);absent.beasts.fox.away=true;
 A.throws(()=>Support.response(absent,event,1),/authentic and locally witnessed/);
 const distressed=structuredClone(current);distressed.beasts.fox.mood='terrified';
 A.ok(['alert','watch','hold'].includes(Support.response(distressed,event,1).response));
 A.equal(JSON.stringify(current),snapshot);A.equal(current.rngState,rng);
}
console.log('P4 original reciprocal partner source audit PASS: real independent contract; co-presence distinct from willingness; actual welfare informs independent readiness without a universal veto; no free bonus, RNG, time, technique, combatant or compelled assistance');
