'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Wild=require('../rules/tactical-wildlife-condition'),
 Lives=require('../world/wild-lives');
test('a prior ID without a real local wildlife encounter is not a medical locator',()=>{
 const s={mechanicsVersion:2,world:{location:'forest'},
  beasts:{wild_one:{id:'wild_one',name:'Living wild one',
   relationship:'wild',owner:null,away:false}},
  player:{partnerIds:[]},
  table:{combatants:{'beast:wild_one':{name:'Living wild one',
   wounds:[1,0,0],boxes:[3,2,1],stamina:7,maxStamina:8,status:'ok'}}}};
 A.equal(Lives.currentVerifiedWild(s,'wild_one'),false);
 A.equal(Wild.publicLocal(s,{beastId:'wild_one'}).observed,false);
});
test('a caller cannot declare its own wildlife presence through parameters',()=>{
 A.throws(()=>Wild.publicLocal({mechanicsVersion:2},
  {beastId:'wild_one',currentlyPresent:true}),/originally witnessed/);
});
