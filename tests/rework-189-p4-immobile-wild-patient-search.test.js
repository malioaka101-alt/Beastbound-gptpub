'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Wildlife=require('../world/wild-lives')._debug;
const can=Wildlife.possibleImmobilePatient;
const state=()=>({mechanicsVersion:2,world:{location:'forest'},
 player:{partnerIds:[]}});
const beast=()=>({id:'beast_one',species:'fenfox',location:'forest',
 relationship:'wild',owner:null});
const site={spawns:['fenfox']};
test('actual same-location unconscious patient is discoverable without animal movement',()=>{
 A.equal(can(state(),beast(),site,{
  immobile:true,terminal:false,canonicalCondition:'incapacitated'},false),true);
});
test('a mobile, dead or wrongly located creature is never a fake patient encounter',()=>{
 const s=state(),b=beast();
 A.equal(can(s,b,site,{immobile:false,terminal:false,canonicalCondition:'ok'}),false);
 A.equal(can(s,b,site,{immobile:false,terminal:true,canonicalCondition:'dead'}),false);
 A.equal(can(s,{...b,location:'ruins'},site,{
  immobile:true,terminal:false,canonicalCondition:'knocked_out'}),false);
});
test('unmeasured GM wildlife and live historical play cannot borrow wound body',()=>{
 A.equal(can(state(),beast(),site,{
  immobile:true,terminal:false,canonicalCondition:'knocked_out'},true),false);
 const s=state();s.mechanicsVersion=1;
 A.equal(can(s,beast(),site,{
  immobile:true,terminal:false,canonicalCondition:'knocked_out'}),false);
});
