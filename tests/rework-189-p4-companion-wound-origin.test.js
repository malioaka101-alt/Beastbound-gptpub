'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const Contact=require('../rules/tactical-companion-contact');
test('original filled Light/Critical wound is tied to exact after-body',()=>{
 const one={effect:{result:'Light wound',status:'ok',wounds:[1,0,0]},
  after:{wounds:[1,0,0],status:'ok'}};
 A.equal(Contact.verifiedWound(one),true);
 A.equal(Contact.verifiedWound({...one,after:{wounds:[0,0,0],status:'ok'}}),false);
});
test('Mortal original is actual dying endpoint without fabricated wound box',()=>{
 const dying={effect:{result:'Mortal wound',status:'dying'},
  after:{wounds:[1,2,1],status:'dying',dyingRounds:3}};
 A.equal(Contact.verifiedWound(dying),true);
 A.equal(Contact.verifiedWound({...dying,
  after:{wounds:[1,2,1],status:'ok',dyingRounds:null}}),false);
});
