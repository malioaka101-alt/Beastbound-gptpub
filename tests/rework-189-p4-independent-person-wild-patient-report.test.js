'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 People=require('../world/emergent-people');
test('original person report choice cannot mint player or provider promises',()=>{
 const q={origin:'independent-person-witnessed-wild-patient-report-v2',
  personOriginHash:'a'.repeat(64),reportHash:'b'.repeat(64),
  rngBefore:12345,rngAfter:0,personality:'steady',fatigue:14,
  status:'active',acknowledged:true,actualSpokenReportHeard:true,
  noMedicalCommitmentOrProfessionInferred:true,
  noAutomaticTravelTreatmentOrRecruitedAid:true};
 A.equal(People.verifyWildPatientReportChoice(q),false);
 q.rngAfter=People._debug.draw({rngState:12345})*4294967296;
 // Source requires the *actual* advanced RNG integer, not a float-only
 // made-up response. The exact-head final gate will exercise positive
 // independent-person and co-present-report chains.
 A.equal(People.verifyWildPatientReportChoice(q),false);
});
