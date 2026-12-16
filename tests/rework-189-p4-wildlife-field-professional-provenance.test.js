'use strict';
// Original profession work, not an arbitrary title or a clinician's prestige,
// must prove any noncontact wildlife field method. No animal treatment results.
const test=require('node:test'),A=require('node:assert/strict'),
 E=require('../engine'),N=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 People=require('../world/emergent-people'),
 Career=require('../world/person-careers'),
 Realm=require('../world/simulation'),
 Clinic=require('../rules/tactical-wild-patient-clinician-inquiry');
const originalWitness='Tera Fenwatch works beside the Lumenfall woodland record desk and records observations without approaching wild patients.';
function prepared(seed){
 const s=N.createIsolatedCandidate({seed,slug:'p4_earned_wild_field_'+seed,
  mode:'guided',age:18,path:'undecided',startLocation:'academy'}).state;
 Opening.apply(s,{locationId:'academy',scene:originalWitness+
  ' The room includes a ledger table with empty field observation sheets.',
  focus:'Observe ordinary record keeping',weather:'Cool and clear',
  hour:9,minute:0});
 const joined=People.registerGM(s,{name:'Tera Fenwatch',
  profession:'Field wildlife observer (training not yet proven)',
  purpose:'Keep accurate noncontact records of wild creatures without claiming diagnostic expertise.',
  personality:'Reflective, careful and reluctant to overstate what field records prove.',
  background:'A local observer with unknown original certifications or clinical experience.',
  witness:originalWitness});
 const w=Realm.peek(s),p=w.emergentPeople.people[joined.npcId.slice(9)];
 A.equal(People.verify(w,p),true);
 return {s,w,p};
}
test('profession label, physician title, aptitude and an unearned rank are not wildlife field experience',()=>{
 const {s,p}=prepared(983501);
 A.equal(Clinic.localFieldPractice(s,{actorId:p.actorId}).currentlyPersonallyObserved,true);
 const read=Career.wildPatientFieldPractice(p,{day:0});
 A.equal(read.provenNoncontactWildlifeFieldPractice,false);
 A.equal(read.independentlyAttestedPractice,false);
 A.deepEqual(read.actualSuccessReceipts,[]);
 A.equal(read.noEmergencyVeterinaryLicenceFromOrdinaryWork,true);
 A.equal(read.noWildBeastTreatmentOrTransportCompetenceInferred,true);
 A.equal(E.NPCS.vale.profession,'Origin-pattern physician');
 A.notEqual(E.NPCS.vale.profession,'Wildlife emergency veterinarian');
 A.throws(()=>Career.wildPatientFieldPractice(p,{day:-1}),/Actual person/);
});
test('a true original medical-domain wildlife field duty can acquire witnessed successful work and scoped institutional attestation, not a veterinary licence',()=>{
 let verified=null;
 for(let seed=983501;seed<983541&&!verified;seed++){
  const {s,w,p}=prepared(seed),day=0;
  Career.authorDuty(w,p,{
   id:'local_wild_observation',role:'Noncontact wildlife field observer and record keeper',
   method:Career.WILD_PATIENT_FIELD_METHOD,domain:'medical',effect:null,
   goal:'Observe and accurately record wildlife injury signs without touching a wild patient',
   institutionId:null,day,
   witness:'The local field observer has a real existing duty to record noncontact visible wildlife welfare signs.'
  });
  for(let attempt=0;attempt<6;attempt++){
   const prior=Career.wildPatientFieldPractice(p,{day});
   A.equal(prior.provenNoncontactWildlifeFieldPractice,
    prior.actualSuccessReceipts.length>0);
   Career.work(w,p,day);
   if(Career.wildPatientFieldPractice(p,{day}).provenNoncontactWildlifeFieldPractice)break;
  }
  const proof=Career.wildPatientFieldPractice(p,{day});
  if(!proof.provenNoncontactWildlifeFieldPractice)continue;
  const officer=Object.values(w.notables||{}).find(n=>n.polity===p.polity&&
   w.institutions?.[n.institution]?.status==='active');
  A.ok(officer,'The original local polity must have an active institutional officer');
  const r=Career.issueAttestation(w,p,{
   id:'wildlife_field_attestation',issuerId:officer.institution,
   witnessId:officer.id,method:Career.WILD_PATIENT_FIELD_METHOD,
   scope:'Observed noncontact wildlife field practice only, without emergency veterinary treatment or handling authority.',
   day,expiresDay:day+6,
   witness:'The existing named institutional witness confirms this individual previously completed real noncontact wildlife field observation.'
  });
  A.equal(r.noFormalLicenceImplied,true);
  A.equal(Career.verify(p),true);
  const attested=Career.wildPatientFieldPractice(p,{day});
  A.equal(attested.provenNoncontactWildlifeFieldPractice,true);
  A.equal(attested.independentlyAttestedPractice,true);
  A.equal(attested.currentlyScopedAttestations.length,1);
  A.equal(attested.noEmergencyVeterinaryLicenceFromOrdinaryWork,true);
  const local=Clinic.localFieldPractice(s,{actorId:p.actorId});
  A.equal(local.currentlyPersonallyObserved,true);
  A.equal(local.originalFieldPracticeSource.provenNoncontactWildlifeFieldPractice,true);
  A.equal(local.independentlyAttestedFieldMethod,true);
  A.equal(local.noEmergencyVeterinaryQualificationInferred,true);
  A.equal(local.noTreatingTransportingOrHandlingWildPatient,true);
  const remote=structuredClone(s);
  remote.world.location='forest';
  A.equal(Clinic.localFieldPractice(remote,{actorId:p.actorId}).currentlyPersonallyObserved,false);
  A.equal(Clinic.localFieldPractice(remote,{actorId:p.actorId}).originalFieldPracticeSource,undefined);
  A.equal(Clinic.localFieldPractice(remote,{actorId:p.actorId}).noRemoteProfessionOrPersonnelDisclosure,true);
  A.equal(attested.noWildBeastTreatmentOrTransportCompetenceInferred,true);
  // A normal old-age archive rotation must never erase a genuinely
  // successful historical method sealed inside its institution's original
  // attestation. These controlled original career calls do not represent
  // free player progression or a newly appointed animal clinician.
  Career.retireDuty(w,p,{id:'local_wild_observation',day,
   reason:'The independent local field observation duty closes while its original proven work remains in the archive.'});
  Career.authorDuty(w,p,{
   id:'other_habitat_duty',role:'Routine independent habitat survey recorder',
   method:'habitat-survey',domain:'ecology',effect:null,
   goal:'Record existing woodland habitat changes without treating any animal',
   institutionId:null,day,
   witness:'The worker now has a genuinely sourced unrelated habitat recording duty.'
  });
  for(let n=0;n<27;n++)Career.work(w,p,day);
  A.equal(p.career.workReceipts.length,24);
  A.equal(p.career.workReceipts.some(r=>
   r.source.task.method===Career.WILD_PATIENT_FIELD_METHOD),false);
  const archived=Career.wildPatientFieldPractice(p,{day});
  A.equal(archived.provenNoncontactWildlifeFieldPractice,true);
  A.equal(archived.independentlyAttestedPractice,true);
  A.equal(archived.actualSuccessReceipts.includes(r.earnedWorkHash),true);
  A.equal(Career.wildPatientFieldPractice(p,{day:7}).independentlyAttestedPractice,false,
   'Expired original scoped attestation is never a standing credential');
  const forged=structuredClone(p);
  forged.career.attestations[0].scope='Unlimited animal surgery and compulsory rescue';
  A.throws(()=>Career.wildPatientFieldPractice(forged,{day}),
   /original verified work/);
  Career.revokeAttestation(w,p,{id:'wildlife_field_attestation',day,
   reason:'The institutional field-observation authorization is withdrawn without erasing past work.'});
  A.equal(Career.wildPatientFieldPractice(p,{day}).independentlyAttestedPractice,false);
  A.equal(Clinic.localFieldPractice(s,{actorId:p.actorId}).independentlyAttestedFieldMethod,false);
  A.equal(Career.wildPatientFieldPractice(p,{day}).provenNoncontactWildlifeFieldPractice,true);
  verified={seed,workProofs:attested.actualSuccessReceipts.length,
   originalInstitution:officer.institution,realWorkAndAttestation:true,
   noVeterinaryCareGranted:true,expiryAndRevocationRespected:true};
 }
 A.ok(verified,'At least one original independently rolled medical-domain field observation must succeed with real institutional attestation');
 console.log('P4 original field competence owner source PASS:',JSON.stringify(verified));
});
test('unrelated original medical or ecology job methods never turn into wildlife triage',()=>{
 const {w,p}=prepared(983555);
 Career.authorDuty(w,p,{id:'ordinary_ecology_observation',
  role:'Local conservation recorder and ecology report worker',
  method:'habitat-survey',domain:'ecology',effect:null,
  goal:'Observe local habitat features with ordinary record-keeping procedures',
  institutionId:null,day:0,
  witness:'This independent individual has actually been witnessed doing ordinary habitat records.'
 });
 for(let i=0;i<3;i++)Career.work(w,p,0);
 A.equal(Career.verify(p),true);
 A.equal(Career.wildPatientFieldPractice(p,{day:0}).provenNoncontactWildlifeFieldPractice,false);
});
