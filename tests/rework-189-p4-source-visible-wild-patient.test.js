'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),W=require('../rules/tactical-wildlife-condition');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function state(){
 const encounter={type:'encounter',details:{origin:'engine-local-wildlife-encounter',
  beastId:'wild_one',location:'forest',distanceMetres:5}};
 const space={beastId:'wild_one',location:'forest',sourceEvent:encounter,
  sourceEventHash:hash(encounter)};
 const start={origin:'candidate-tactical-encounter-opening-v2',
  beastId:'wild_one',location:'forest',originalSpaceHash:hash(space)};
 return {mechanicsVersion:2,world:{location:'forest',minutes:480},
  player:{partnerIds:[]},
  beasts:{wild_one:{id:'wild_one',name:'Individually witnessed',
   relationship:'wild',owner:null,away:false}},
  table:{combatants:{'beast:wild_one':{name:'Individually witnessed',
   wounds:[0,1,0],boxes:[3,2,1],stamina:4,maxStamina:9,status:'ok'}}},
  battle:{mode:'tactical-v2',beastId:'wild_one',originalSpace:space,
   tacticalOpening:{source:start,seal:hash(start)}}};
}
test('an original witnessed local animal reveals coarse injury, not hidden body',()=>{
 const s=state(),r=W.publicLocal(s,{beastId:'wild_one'});
 A.equal(r.observed,true);A.equal(r.observedCondition,'visibly hurt');
 A.equal(r.noExactWoundBoxesHiddenAnatomyDiagnosisOrForcedConsent,true);
 A.equal(Object.hasOwn(r,'wounds'),false);
});
test('a remembered individual without current encounter proves no current presence',()=>{
 const s=state();s.battle=null;
 const r=W.publicLocal(s,{beastId:'wild_one'});
 A.equal(r.observed,false);A.equal(r.presenceNotConfirmed,true);
});
test('source tampering or a different true location cannot grant remote observation',()=>{
 const s=state();s.battle.originalSpace.sourceEvent.details.location='ruins';
 A.equal(W.publicLocal(s,{beastId:'wild_one'}).observed,false);
 const t=state();t.beasts.wild_one.location='ruins';
 A.equal(W.publicLocal(t,{beastId:'wild_one'}).observed,false);
});
