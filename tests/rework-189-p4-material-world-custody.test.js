'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),
 Crypto=require('node:crypto'),Q=require('../rules/typed-quantity'),
 State=require('../rules/tactical-material-continuity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fixture=()=>{
 const material={sourceHash:'a'.repeat(64),
  primaryCapacity:Q.make('impact-work','1000'),
  secondaryCapacity:Q.make('impact-work','2000'),
  primaryRemaining:Q.make('impact-work','0'),
  secondaryRemaining:Q.make('impact-work','900'),primaryFace:'fractured'};
 const battle={mode:'tactical-v2',
  tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{tacticalMaterialsStart:{}},rows:[
   {source:{result:{obstruction:{materialResponse:{featureId:'stone_face'}}}}}
  ]},
  tacticalMaterials:{stone_face:material}};
 const src={battle},row={source:src,seal:hash(src)};
 return {state:{mechanicsVersion:2,table:{tacticalEncounterHistory:[row]}},material};
};
test('original ended fight leaves physical stone damage at same site, not everywhere',()=>{
 const {state,material}=fixture();
 assert.deepEqual(State.at(state,'forest'),{stone_face:material});
 assert.deepEqual(State.at(state,'fen'),{});
});
test('next locally finished fight cannot regenerate a previously fractured wall',()=>{
 const {state}=fixture();
 const b={mode:'tactical-v2',tacticalOpening:{source:{location:'forest'}},
  tacticalActions:{initial:{tacticalMaterialsStart:{}},rows:[]},
  tacticalMaterials:{}};
 const q={battle:b};state.table.tacticalEncounterHistory.push({source:q,seal:hash(q)});
 assert.throws(()=>State.at(state,'forest'),/cannot erase/);
});
