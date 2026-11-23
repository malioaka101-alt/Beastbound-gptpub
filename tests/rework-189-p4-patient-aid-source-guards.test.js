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

test('a witnessed GM profession cannot bypass an unknown adult physical body',()=>{
 const Opening=require('../scripts/gm-campaign-opening'),
  Core=require('../rules/core'),U=require('../rules/unified');
 const s=N.createIsolatedCandidate({seed:981002,
  slug:'p4_original_age_guard',mode:'guided',age:18,
  path:'undecided',startLocation:'forest'}).state,
  witnessed='Rina Groveward speaks from the forest trail with her own errands and no agreement to rescue wildlife.';
 Opening.apply(s,{locationId:'forest',scene:witnessed+
  ' The early woodland path is clear and a traveller is passing by.',
  focus:'Observe ordinary woodland life',weather:'Cool and dry',
  hour:9,minute:0});
 const person=People.registerGM(s,{name:'Rina Groveward',
  profession:'Local woodland maintenance worker',
  purpose:'Keep an ordinary public trail passable through routine independent maintenance.',
  personality:'Pragmatic about uncertain requests, at ease with old neighbours.',
  background:'Works between the woodland and nearby settled paths; actual age remains unverified.',
  witness:witnessed});
 const w=require('../world/simulation').peek(s),
  p=w.emergentPeople.people[person.npcId.slice(9)];
 A.equal(p.ageBand,'not established');
 const physical='Rina Groveward stands unarmed and unarmoured without visible injury, but her original source has not established adulthood.';
 Core.event(s,'story',physical,{
  origin:'gm-witnessed-original-human-physical-baseline-v1',
  actorId:p.actorId,individualOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,
  originalShiftHash:p.shift.hash,location:'forest',
  worldMinute:s.world.minutes,
  actuallyEstablishedUninjured:true,
  actuallyEstablishedUnarmed:true,
  actuallyEstablishedUnarmoured:true});
 A.throws(()=>U.linkWitnessedHuman(s,{npcId:p.actorId,witness:physical}),
  /actual adult physical body/);
 A.equal(s.table.combatants['npc_'+p.id],undefined);
});


test('second aid leg requires original physical arrival, a real adjacent clinician and unspent human capacity',()=>{
 const Continue=require('../rules/tactical-wild-patient-aid-continuation');
 A.equal(Continue.originalClinicDestination('crossing'),'academy');
 A.equal(Continue.originalClinicDestination('forest'),null);
 A.equal(Continue.originalClinicDestination('ruins'),null);
 const s=N.createIsolatedCandidate({seed:981020,slug:'p4_malformed_second_leg',
  mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
 A.deepEqual(Continue.eligibility(s,'emergent:person_1').eligible,false);
 A.throws(()=>Continue.continueJourney(s,{personId:'emergent:person_1'}),
  /blocked: no-genuine-original-patient-aid-first-leg/);
 A.throws(()=>Continue.continueJourney(s,{personId:'emergent:person_1',to:'academy'}),
  /actual independent person/);
 A.throws(()=>Continue.continueJourney(s,{personId:'emergent:person_1',departed:true}),
  /actual independent person/);
 A.equal(Continue.structure({actorId:'emergent:person_1',
  originalWildPatientAidContinuation:{source:{origin:Continue.ORIGIN},seal:'fake'}}),false);
 A.equal(Continue.position({originalWildPatientAidContinuation:{
  source:{origin:Continue.ORIGIN},seal:'fake'}},600).invalid,true);
});

test('fresh second-leg decision uses real person RNG and supports both departure and refusal',()=>{
 const P=require('../world/emergent-people');
 let accepted=false,declined=false;
 for(const seed of [1,2,3,5,7,123,98191,2631431,2138765421]){
  const s={rngState:seed};P._debug.draw(s);
  const chance=Math.max(.04,Math.min(.78,.51-8/280));
  const q={origin:'individual-aid-seeking-next-original-terrestrial-leg-v2',
   personOriginHash:'a'.repeat(64),originalFirstLegSeal:'b'.repeat(64),
   originalPresenceHash:'c'.repeat(64),
   rngBefore:seed,rngAfter:s.rngState,personality:'individual',
   status:'active',fatigue:8,separateIndependentChoice:true,
   firstLegAlreadyArrived:true,departed:s.rngState/4294967296<chance,
   noAppointedClinicianOrRescue:true};
  A.equal(P.verifyWildPatientAidContinuationChoice(q),true);
  A.equal(P.verifyWildPatientAidContinuationChoice({...q,departed:!q.departed}),false);
  A.equal(P.verifyWildPatientAidContinuationChoice({...q,
   originalFirstLegSeal:'nothing'}),false);
  accepted ||= q.departed;declined ||= !q.departed;
 }
 A.equal(accepted,true);A.equal(declined,true);
});


test('original named physician choice is deterministic, independent and not a wildlife treatment licence',()=>{
 const Doctor=require('../world/person-presence'),
  named=E.NPCS.vale,
  inputs=[3,5,11,19,23,52,1823,191018,198691],
  firstSeal='a'.repeat(64),request='b'.repeat(64);
 A.equal(named.location,'academy');
 A.equal(named.profession,'Origin-pattern physician');
 let yes=false,no=false;
 for(const seed of inputs){
  const world={worldSeed:seed};
  const response=Doctor.considerWildPatientPhysicianInquiry(world,'vale',request,firstSeal,780);
  A.equal(Doctor.verifyWildPatientPhysicianResponse(world,response.source),true);
  A.equal(response.source.hasWildlifeEmergencyQualificationEstablished,false);
  A.equal(response.source.noTreatmentConsentResourcesTransportOrReferral,true);
  A.equal(Doctor.verifyWildPatientPhysicianResponse(world,{
   ...response.source,willingToHearInquiry:!response.willingToHearInquiry
  }),false);
  yes||=response.willingToHearInquiry;
  no||=!response.willingToHearInquiry;
 }
 A.equal(yes,true);A.equal(no,true);
 A.throws(()=>Doctor.considerWildPatientPhysicianInquiry({worldSeed:1},
  'otto',request,firstSeal,780),/real original named physician/);
});
test('offscreen medical inquiry rejects v1, missing arrival and injected doctor choices',()=>{
 const Clinic=require('../rules/tactical-wild-patient-clinician-inquiry');
 const s=N.createIsolatedCandidate({seed:981030,
  slug:'p4_physical_doctor_guard',mode:'guided',age:18,
  path:'undecided',startLocation:'forest'}).state;
 A.equal(Clinic.readiness(s,'emergent:person_1').canInquire,false);
 A.throws(()=>Clinic.inquire(s,{personId:'emergent:person_1'}),
  /original-second-independently-arrived-journey-required/);
 A.throws(()=>Clinic.inquire(s,{personId:'emergent:person_1',
  physicianId:'vale'}),/real independent original person/);
 A.throws(()=>Clinic.inquire(s,{personId:'emergent:person_1',
  physicianWilling:true}),/real independent original person/);
 A.equal(Clinic.structure({actorId:'emergent:person_1',
  originalWildPatientPhysicianInquiry:{source:{origin:Clinic.ORIGIN},
   seal:'fabrication'}}),false);
});


test('a real field practitioner may freely decline noncontact observations, with original individual replay',()=>{
 const P=require('../world/emergent-people');
 let willing=false,refused=false;
 for(const seed of [1,3,7,32,123,98191,2631431,2138765421]){
  const owned={rngState:seed};
  P._debug.draw(owned);
  const chance=Math.max(.06,Math.min(.80,.54-10/330)),
   q={origin:'independent-wild-patient-field-observer-reply-v2',
    responderOriginHash:'a'.repeat(64),requestHash:'b'.repeat(64),
    originalAttestationSeal:'c'.repeat(64),
    rngBefore:seed,rngAfter:owned.rngState,
    personality:'individual',status:'active',fatigue:10,
    willingToShareObservations:owned.rngState/4294967296<chance,
    actualScopedNoncontactFieldworkVerified:true,
    noWildlifeEmergencyLicenceTreatmentTransportOrDispatch:true};
  A.equal(P.verifyWildPatientFieldReplyChoice(q),true);
  A.equal(P.verifyWildPatientFieldReplyChoice({...q,
   willingToShareObservations:!q.willingToShareObservations}),false);
  A.equal(P.verifyWildPatientFieldReplyChoice({...q,
   originalAttestationSeal:'unproved'}),false);
  willing||=q.willingToShareObservations;
  refused||=!q.willingToShareObservations;
 }
 A.ok(willing&&refused,'Some original independent observers must decline while others agree to discuss observations');
});
test('no field practitioner, no mature doctor inquiry, no conversation or patient movement',()=>{
 const Field=require('../rules/tactical-wild-patient-field-contact');
 const s=N.createIsolatedCandidate({seed:983900,slug:'p4_no_fabricated_field_observer',
  mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state,
  before=JSON.stringify(s);
 A.equal(Field.eligibility(s,'emergent:person_1','emergent:person_2').eligible,false);
 A.throws(()=>Field.contact(s,{personId:'emergent:person_1',
  responderId:'emergent:person_2'}),/original-clinician-inquiry-must-actually-mature/);
 A.throws(()=>Field.contact(s,{personId:'emergent:person_1',
  responderId:'emergent:person_1'}),/distinct original people/);
 A.throws(()=>Field.contact(s,{personId:'emergent:person_1',
  responderId:'emergent:person_2',forceYes:true}),/existing distinct original people/);
 A.equal(JSON.stringify(s),before);
 const anonymous={actorId:'emergent:person_1',originHash:'a'.repeat(64),
  originalWildPatientFieldContact:{source:{origin:Field.ORIGIN},seal:'fake'}};
 A.equal(Field.structure(anonymous),false);
 const nonmember={actorId:'emergent:person_2',originHash:'b'.repeat(64),
  originalWildPatientFieldContacts:[{source:{origin:Field.ORIGIN},seal:'fake'}]};
 A.equal(Field.structure(nonmember),false);
});
