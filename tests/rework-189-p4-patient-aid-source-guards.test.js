'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 E=require('../engine'),N=require('../scripts/new-campaign'),
 People=require('../world/emergent-people'),
 Aid=require('../rules/tactical-wild-patient-aid-journey');
test('only real immediately linked aid facilities can be considered',()=>{
 A.deepEqual(Aid.destinations('forest'),['crossing']);
 A.deepEqual(Aid.destinations('fen'),['crossing']);
 A.deepEqual(Aid.destinations('hills'),[]);
 A.deepEqual(Aid.destinations('ruins'),[]);
 A.deepEqual(Aid.destinations('made_up_clinic'),[]);
});
test('independently sourced departure remains free to decline and source-verifiable',()=>{
 const original={
  origin:'independent-person-wild-patient-aid-departure-v2',
  personOriginHash:'a'.repeat(64),supportSeal:'b'.repeat(64),
  witnessHash:'c'.repeat(64),rngBefore:1,rngAfter:0,
  personality:'individual',status:'active',fatigue:10,
  priorWillingness:true,departed:false,
  notRecruitedOrGuaranteedTreatment:true,
  noMedicalProviderOrAnimalHandlingInferred:true};
 let seenYes=false,seenNo=false;
 for(const seed of [1,2,3,4,5,17,12345,21181798,987654321]){
  const q={...original,rngBefore:seed};
  const owner={rngState:seed};People._debug.draw(owner);
  q.rngAfter=owner.rngState;
  const chance=Math.max(.05,Math.min(.82,.55-q.fatigue/280));
  q.departed=q.rngAfter/4294967296<chance;
  seenYes||=q.departed;seenNo||=!q.departed;
  A.equal(People.verifyWildPatientAidDepartureChoice(q),true);
  A.equal(People.verifyWildPatientAidDepartureChoice({...q,departed:!q.departed}),false);
  A.equal(People.verifyWildPatientAidDepartureChoice({...q,
   priorWillingness:false}),false);
 }
 A.equal(seenYes,true);A.equal(seenNo,true);
});
test('draft journey refuses old play, chosen route/outcome and source-free patient',()=>{
 const old=E.newGame({seed:189011,name:'Unchanged Original',path:'undecided'});
 const unchanged=JSON.stringify(old);
 A.throws(()=>Aid.depart(old,{personId:'emergent:person_1',
  witnessIndex:0}),/genuinely witnessed/);
 A.equal(JSON.stringify(old),unchanged);
 const v=N.createIsolatedCandidate({seed:981001,
  slug:'p4_guard_only',mode:'guided',age:18,path:'undecided',
  startLocation:'forest'}).state;
 A.throws(()=>Aid.depart(v,{personId:'emergent:person_1',
  witnessIndex:0,to:'crossing'}),/genuinely witnessed/);
 A.throws(()=>Aid.depart(v,{personId:'emergent:person_1',
  witnessIndex:0,departed:true}),/genuinely witnessed/);
 A.equal(Aid.structure({actorId:'emergent:person_1',
  originalWildPatientAidJourneys:[{source:{origin:Aid.ORIGIN},seal:'fake'}]}),false);
 A.equal(Aid.position({originalWildPatientAidJourneys:[{source:{origin:Aid.ORIGIN},seal:'fake'}]},540).invalid,true);
});
