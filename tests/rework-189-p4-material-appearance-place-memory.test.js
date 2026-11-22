'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Crypto=require('node:crypto'),
 Q=require('../rules/typed-quantity'),Read=require('../rules/tactical-material-observation');
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const work=n=>Q.make('impact-work',String(n));
function state(){
 const record={sourceHash:'a'.repeat(64),
  primaryCapacity:work(100),primaryFace:'fractured',primaryRemaining:work(0),
  secondaryCapacity:work(200),secondaryRemaining:work(150)};
 const material={sourceHash:record.sourceHash,featureId:'known_wall_01',
  primaryFace:'fractured',materialFailure:true,source:'original-witnessed-dual-structure-physical-barrier-v2'};
 const action={source:{result:{obstruction:{materialResponse:material}}}};
 action.seal=digest(action.source);
 const battle={mode:'tactical-v2',tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{tacticalMaterialsStart:{}},rows:[action]},
  tacticalMaterials:{known_wall_01:record}};
 const source={battle,started:480},row={source,seal:digest(source)};
 return {mechanicsVersion:2,world:{location:'forest',minutes:500},
  table:{tacticalEncounterHistory:[row]}};
}
test('the old contact is known but its exact structural strength stays private',()=>{
 const s=state(),v=Read.at(s,'forest');
 A.equal(v.originalEncounterTraces.length,1);
 A.equal(v.originalEncounterTraces[0].lastVisibleFace,'fractured');
 A.equal(JSON.stringify(v).includes('secondaryRemaining'),false);
 A.equal(v.noCurrentSafetyGuaranteed,true);
});
test('the same archive does not imply physical evidence at another location',()=>{
 const s=state();
 A.deepEqual(Read.at(s,'ruins').originalEncounterTraces,[]);
});
