'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {sourcedSpaceResponse:response}=require('../world/wild-lives')._debug;
test('incapacitated or terminal animal cannot voluntarily leave or yield by fiat',()=>{
 A.equal(response({terminal:false,immobile:true},null,.75,true),'unable_to_move');
 A.equal(response({terminal:true,immobile:false},null,.75,true),'unresponsive');
 A.throws(()=>response({terminal:false,immobile:true},.12,.75,true),/no locomotor choice/);
});
test('seriously injured but conscious animal cannot be awarded free escape',()=>{
 const wounded={terminal:false,immobile:false,canOriginalHabitatRelocate:false};
 A.equal(response(wounded,.01,.64,false),'hold');
 A.equal(response(wounded,.01,.64,true),'eased');
 A.equal(response(wounded,.98,.64,true),'hold');
});
test('real fully mobile independent wild response retains its choices',()=>{
 const healthy={terminal:false,immobile:false,canOriginalHabitatRelocate:true};
 A.equal(response(healthy,.02,.55,false),'withdraw');
 A.equal(response(healthy,.9,.55,false),'hold');
 A.equal(response(healthy,.5,.55,true),'eased');
});
