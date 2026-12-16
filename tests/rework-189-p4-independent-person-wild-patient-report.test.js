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
 const individual={rngState:12345};
 People._debug.draw(individual);
 q.rngAfter=individual.rngState;
 const probability=Math.max(.06,Math.min(.78,.71-q.fatigue/330));
 q.acknowledged=q.rngAfter/4294967296<probability;
 A.equal(People.verifyWildPatientReportChoice(q),true);
 q.acknowledged=!q.acknowledged;
 A.equal(People.verifyWildPatientReportChoice(q),false);
});
