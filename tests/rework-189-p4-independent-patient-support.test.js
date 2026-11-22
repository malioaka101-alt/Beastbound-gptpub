'use strict';
// Candidate-only checks: original individual response parity, no player-selected
// result, no v1 activation and no unfounded clinical or transport inference.
const test=require('node:test'),A=require('node:assert/strict'),
 People=require('../world/emergent-people'),
 Support=require('../rules/tactical-wild-patient-support'),
 E=require('../engine');
const base=()=>({
 origin:'independent-person-voluntary-wild-patient-support-v2',
 personOriginHash:'a'.repeat(64),requestHash:'b'.repeat(64),
 originalReportSeal:'c'.repeat(64),
 rngBefore:12345,rngAfter:0,personality:'steady',fatigue:14,
 status:'active',priorAcknowledgment:true,
 requestedAction:'seek-qualified-local-assistance',
 willingToSeekAssistance:false,priorReportActuallyHeard:true,
 noClinicianSkillOrFutureServiceInferred:true,
 noPatientMovementMedicalAidOrForcedLabour:true
});
const decision=(q)=>{
 const t={rngState:q.rngBefore};People._debug.draw(t);
 q.rngAfter=t.rngState;
 const base={curious:.48,steady:.64,independent:.34,reserved:.27,individual:.46}[q.personality];
 const chance=Math.max(.04,Math.min(.71,base+(q.priorAcknowledgment?.07:0)-q.fatigue/250));
 q.willingToSeekAssistance=q.status==='active'&&q.fatigue<=75&&
  q.rngAfter/4294967296<chance;
 return q;
};
test('independent practical response is a second verifiable individual choice',()=>{
 const q=base();
 A.equal(People.verifyWildPatientSupportChoice(q),false);
 decision(q);
 A.equal(People.verifyWildPatientSupportChoice(q),true);
 A.equal(typeof q.willingToSeekAssistance,'boolean');
 A.equal(q.noClinicianSkillOrFutureServiceInferred,true);
 A.equal(q.noPatientMovementMedicalAidOrForcedLabour,true);
 const forgery={...q,willingToSeekAssistance:!q.willingToSeekAssistance};
 A.equal(People.verifyWildPatientSupportChoice(forgery),false);
 A.equal(People.verifyWildPatientSupportChoice({...q,rngAfter:q.rngAfter+1}),false);
 A.equal(People.verifyWildPatientSupportChoice({...q,
  requestedAction:'treat-critical-patient'}),false);
 A.equal(People.verifyWildPatientSupportChoice({...q,
  noClinicianSkillOrFutureServiceInferred:false}),false);
});
test('heard acknowledgment does not force acceptance; fatigue, personality and response matter',()=>{
 const a=decision({...base(),rngBefore:21181798});
 const b=decision({...base(),rngBefore:21181798,priorAcknowledgment:false});
 A.equal(People.verifyWildPatientSupportChoice(a),true);
 A.equal(People.verifyWildPatientSupportChoice(b),true);
 A.equal(a.willingToSeekAssistance,true);
 A.equal(b.willingToSeekAssistance,false);
 const refused=decision({...base(),rngBefore:12345});
 const accepted=decision({...base(),rngBefore:987654321});
 A.equal(refused.willingToSeekAssistance,false);
 A.equal(accepted.willingToSeekAssistance,true);
 const fatigued=decision({...base(),fatigue:89});
 A.equal(fatigued.willingToSeekAssistance,false);
 A.equal(People.verifyWildPatientSupportChoice(fatigued),true);
 A.equal(People.verifyWildPatientSupportChoice({...a,priorAcknowledgment:false}),false);
 A.equal(People.verifyWildPatientSupportChoice({...fatigued,
  willingToSeekAssistance:true}),false);
});
test('no v1 response, source-free help request, fake patient or selected result',()=>{
 const old=E.newGame({seed:18901,name:'Old Witness',path:'undecided'});
 const before=JSON.stringify(old);
 A.deepEqual(Support.status(old),{activePatientEncounter:false,requests:[]});
 A.throws(()=>Support.request(old,{personId:'emergent:person_1',
  witnessIndex:0}),/able player/);
 A.equal(JSON.stringify(old),before);
 const candidate={mechanicsVersion:2,world:{location:'forest',minutes:480},
  log:[],encounter:{patientOnly:true,beastId:'beast_1'},table:{}};
 A.throws(()=>Support.request(candidate,{personId:'emergent:person_1',
  witnessIndex:0}),/able player/);
 A.throws(()=>Support.request(candidate,{personId:'emergent:person_1',
  witnessIndex:0,willingToSeekAssistance:true}),/able player/);
 A.throws(()=>Support.status(candidate,{override:true}),/read-only/);
 A.deepEqual(Support.status(candidate),
  {activePatientEncounter:true,requests:[],readOnlyNoSecondChoiceOrTime:true});
});

test('personality prose is preserved; non-archetype identity has a neutral, replayable response calibration',()=>{
 const freeform={personality:'Practical, forgets formalities, and refuses to claim expertise he lacks.'};
 A.equal(People.patientResponseStyle(freeform),'individual');
 A.equal(freeform.personality,'Practical, forgets formalities, and refuses to claim expertise he lacks.');
 for(const seed of [12345,21181798,987654321]){
  const q=decision({...base(),rngBefore:seed,personality:'individual'});
  A.equal(People.verifyWildPatientSupportChoice(q),true);
  A.equal(People.verifyWildPatientSupportChoice({...q,
   willingToSeekAssistance:!q.willingToSeekAssistance}),false);
 }
 A.equal(People.patientResponseStyle({personality:'steady'}),'steady');
});
