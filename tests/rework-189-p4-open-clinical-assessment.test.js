'use strict';
// #189 v2 GM-first bounded actual clinical observation, not a healing spell,
// compulsory academy referral, invented patient consent or new wound ledger.
const test=require('node:test'),A=require('node:assert/strict'),
 N=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 People=require('../world/emergent-people'),
 Career=require('../world/person-careers'),
 Presence=require('../world/person-presence'),
 Realm=require('../world/simulation'),
 H=require('../rules/unified'),
 Combat=require('../rules/combat'),
 Core=require('../rules/core'),
 Clinic=require('../rules/clinic-care'),
 Engine=require('../engine');
const scene='Lena Harrow is visibly working independently at the woodland care table, while the adult Orrin Vale is here beside her and free to accept or refuse an examination.';
function tryPrepared(seed){
 const s=N.createIsolatedCandidate({seed,
  slug:'original_open_clinical_'+seed,mode:'guided',
  age:20,path:'undecided',startLocation:'forest'}).state;
 Opening.apply(s,{locationId:'forest',scene,
  focus:'An ordinary independently consenting local medical worker and injured patient',
  weather:'Clear afternoon light',hour:9,minute:0});
 const healer=People.registerGM(s,{
  name:'Lena Harrow',profession:'Independent woodland practical medical observation worker',
  purpose:'Observe actual wounds only within earned original professional practice, without promising any cure.',
  personality:'Careful, independently professional and resistant to pressure to claim an unearned result.',
  background:'A practical local worker who can earn specific medical assessment through her own original work.',
  witness:scene});
 const patient=People.registerGM(s,{
  name:'Orrin Vale',profession:'Independent woodland field notes worker',
  purpose:'Carry out independent forest recordkeeping, choose personal medical care and avoid unearned promises.',
  personality:'Cautious and independently willing to speak for their own decisions.',
  background:'An adult physically present worker with no automatically generated medical history.',
  witness:scene});
 const w=Realm.peek(s),doc=w.emergentPeople.people[healer.npcId.slice(9)],
  p=w.emergentPeople.people[patient.npcId.slice(9)];
 Career.authorDuty(w,doc,{
  id:'actual_medical_observation_duty',
  role:'Independent local clinical wound and physical assessment worker',
  method:Clinic.LIGHT_METHOD,domain:'medical',institutionId:null,
  goal:'Observe existing physical wound evidence without diagnosing a hidden disease or granting a treatment licence',
  day:0,witness:'A real local worker has an ordinary previously witnessed medical assessment duty and must genuinely earn the specific work method.'
 });
 let earned=false;
 for(let k=0;k<12;k++){
  Career.work(w,doc,0);
  earned=Career.methodEvidence(doc,{
   method:Clinic.LIGHT_METHOD,domain:'medical',day:0})
   .demonstratedOriginalPractice;
  if(earned)break;
 }
 if(!earned||doc.fatigue>75)
  throw Error('Fixture clinician did not earn local medical observation before genuine fatigue limits');
 const physical='Orrin Vale is genuinely an adult, presently uninjured, unarmed and unarmoured in the real forest scene; their body has not been mechanically inferred from a profession.';
 Core.event(s,'story',physical,{
  origin:'gm-witnessed-original-human-physical-baseline-v1',
  actorId:patient.npcId,actuallyEstablishedAdult:true,
  actuallyEstablishedUninjured:true,
  actuallyEstablishedUnarmed:true,
  actuallyEstablishedUnarmoured:true,
  individualOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,
  originalShiftHash:Presence.resolve(w,patient.npcId,'forest',0,s.world.minutes%1440).presence.hash,
  location:s.world.location,worldMinute:s.world.minutes});
 const linked=H.linkWitnessedHuman(s,{npcId:patient.npcId,witness:physical});
 A.equal(linked.created,true);
 const body=Combat.get(s,linked.id);
 A.equal(body.status,'ok');
 Combat.harm(s,body,2);
 A.equal(body.wounds[0],1,'Only the original Combat owner may establish an actual Light wound');
 A.equal(H.currentNpcWoundCondition(s,patient.npcId).hasUnresolvedWounds,true);
 return {s,healerId:healer.npcId,patientId:patient.npcId};
}
function prepared(seed){
 // Disposable test source discovery: not a user-world NPC re-roll. Reject
 // genuinely incompatible adult physical baselines and actual unearned
 // local clinical practice rather than inventing useful stats or methods.
 for(let n=seed;n<seed+60;n++){
  try{return tryPrepared(n);}
  catch(e){
   if(/original human stamina formula has no legal baseline|Fixture clinician did not earn local medical observation/.test(e.message))
    continue;
   throw e;
  }
 }
 throw Error('No original lawful clinical practitioner and adult body fixture could be source-established');
}
function signedAssessment(s,healerId,patientId,{minutes=12,
 patientAgreed=true,clinicianAgreed=true}={}){
 const w=Realm.peek(s),doctor=w.emergentPeople.people[healerId.slice(9)],
  clinician=Presence.resolve(w,healerId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  p=Presence.resolve(w,patientId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  linked=H.currentNpcWoundCondition(s,patientId),
  observed=Combat.observedCombatant(Combat.get(s,linked.combatantId));
 A.ok(clinician?.presence&&p?.presence);
 Core.event(s,'story',
  'Lena independently agrees to assess Orrin while Orrin independently agrees to an ordinary non-invasive observation of the present Light wound; no treatment, cure or new appointment has been promised.',{
   origin:Clinic.GM_ASSESSMENT,
   patientId,clinicianId:healerId,location:s.world.location,
   worldMinute:s.world.minutes,
   patientSourceSeal:linked.originalEntrySeal,
   patientPresenceSeal:p.presence.hash,
   clinicianOriginHash:doctor.originHash,
   clinicianPresenceSeal:clinician.presence.hash,
   observedPhysicalCondition:observed.condition,
   actualMinutes:minutes,
   patientActuallyAgreed:patientAgreed,
   clinicianActuallyAgreed:clinicianAgreed,
   notCompelledByPlayerOrEngine:true,noTreatmentOrOutcomeChosen:true});
 return s.log.length-1;
}
test('original earned clinician can assess an actual source-linked injured person at a real open site without compulsory clinic journey, healing or extra consent roll',()=>{
 const {s,healerId,patientId}=prepared(985601),
  w=Realm.peek(s),doctor=w.emergentPeople.people[healerId.slice(9)],
  patient=w.emergentPeople.people[patientId.slice(9)];
 A.equal(s.world.location,'forest');
 const before=JSON.stringify(s),noSource={
  patientId,clinicianId:healerId,witnessIndex:99999};
 A.throws(()=>Clinic.assessCurrentPatient(s,noSource),
  /genuinely prior-witnessed|independently consenting/);
 A.equal(JSON.stringify(s),before,
  'Unwitnessed patient care may not invent time, funds, medicine or work');
 const witnessIndex=signedAssessment(s,healerId,patientId),start=s.world.minutes,
  playerRng=s.rngState,doctorRng=doctor.rngState,patientRng=patient.rngState,
  initial=structuredClone(s.table.combatants['npc_'+patient.id]),
  patientWork=patient.career.workCount,docWork=doctor.career.workCount,
  coins=s.player.coins,items=structuredClone(s.player.inventory);
 const r=Clinic.assessCurrentPatient(s,{
  patientId,clinicianId:healerId,witnessIndex});
 A.equal(r.assessed,true);
 A.equal(r.elapsedMinutes,12);
 A.equal(r.noAutomaticTreatmentOrDiagnosis,true);
 A.equal(s.world.minutes,start+12);
 A.equal(s.world.location,'forest');
 const after=s.table.combatants['npc_'+patient.id];
 A.deepEqual(after.wounds,initial.wounds);
 A.equal(after.status,initial.status);
 A.equal(after.stamina,initial.stamina);
 A.equal(s.player.coins,coins);
 A.deepEqual(s.player.inventory,items);
 A.equal(s.rngState,playerRng);
 const now=Realm.peek(s);
 A.equal(now.emergentPeople.people[doctor.id].rngState,doctorRng);
 A.equal(now.emergentPeople.people[patient.id].rngState,patientRng);
 A.equal(now.emergentPeople.people[doctor.id].career.workCount,docWork);
 A.equal(now.emergentPeople.people[patient.id].career.workCount,patientWork);
 A.equal(Clinic.verifyAssessments(s).length,1);
 A.equal(Clinic.verifyAssessments(s)[0].seal,r.sourceSeal);
 A.equal(s.table.clinicCare,undefined,
  'The old academy/Dr Vael fixed clinic case is not an admission prerequisite');
 const saved=JSON.stringify(s);
 A.throws(()=>Clinic.assessCurrentPatient(s,{patientId,
  clinicianId:healerId,witnessIndex}),/genuinely prior-witnessed|independently consenting/);
 A.equal(JSON.stringify(s),saved,'The same clinical observation cannot be applied twice');
 const f=structuredClone(s);
 f.table.sourceClinicalAssessments[0].source.woundsAfter[0]=0;
 A.throws(()=>Clinic.verifyAssessments(f),/clinical observation|Clinical observation/);
 A.throws(()=>Engine.exportGame(s),/Unsupported mechanics version|migration/);
});
test('a real person may decline examination, and unrelated healthy condition cannot be rewritten as present injury',()=>{
 const {s,healerId,patientId}=prepared(985602);
 const notAgreed=signedAssessment(s,healerId,patientId,{patientAgreed:false});
 const before=JSON.stringify(s);
 A.throws(()=>Clinic.assessCurrentPatient(s,{
  patientId,clinicianId:healerId,witnessIndex:notAgreed}),
 /genuinely prior-witnessed|independently consenting/);
 A.equal(JSON.stringify(s),before);
 const fake=structuredClone(s);
 fake.table.combatants['npc_'+patientId.slice(9)].wounds[0]=0;
 A.throws(()=>Clinic.assessCurrentPatient(fake,{
  patientId,clinicianId:healerId,witnessIndex:notAgreed}),
 /genuine unresolved Combat wound|conscious original patient/);
 A.equal(Clinic.verifyAssessments(s).length,0);
 const remote=structuredClone(s);
 remote.world.location='academy';
 A.throws(()=>Clinic.assessCurrentPatient(remote,{
  patientId,clinicianId:healerId,witnessIndex:notAgreed}),
 /actually present|physically fit|present independent|current site/);
 A.equal(s.world.location,'forest');
});


function attestActualHumanBalm(s,clinicianId){
 const w=Realm.peek(s),doc=w.emergentPeople.people[clinicianId.slice(9)],
  officer=Object.values(w.notables||{}).find(n=>
   n.polity===doc.polity&&w.institutions[n.institution]?.status==='active');
 A.ok(officer,'A genuine independently established public medical attestation issuer is needed');
 const id='source_human_balm_attestation_9856';
 Career.issueAttestation(w,doc,{
  id,issuerId:officer.institution,witnessId:officer.id,
  method:Clinic.LIGHT_METHOD,
  scope:'An original practical and limited human Light-wound balm-application method, not advanced surgery or blanket veterinary authority.',
  day:0,expiresDay:5,
  witness:'An established original institution officer attests only this worker’s actually demonstrated original balm application method.'
 });
 A.equal(Career.scopedMethodEvidence(doc,{
  method:Clinic.LIGHT_METHOD,domain:'medical',
  attestationId:id,day:0}).independentlyAttestedExactMethod,true);
 return id;
}
function signedLightCare(s,clinicianId,patientId,attestationId,{consent=true}={}){
 const w=Realm.peek(s),doc=w.emergentPeople.people[clinicianId.slice(9)],
  clinician=Presence.resolve(w,clinicianId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  patient=Presence.resolve(w,patientId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  body=H.currentNpcWoundCondition(s,patientId),
  observed=Combat.observedCombatant(Combat.get(s,body.combatantId));
 A.ok(clinician?.presence&&patient?.presence);
 Core.event(s,'story',
  'Lena independently agrees to apply one physical dose of previously owned balm to Orrin’s actual Light wound while Orrin consents to this narrow treatment, not surgery or other healing.',{
   origin:Clinic.GM_LIGHT_CARE,patientId,clinicianId,
   location:s.world.location,worldMinute:s.world.minutes,
   patientSourceSeal:body.originalEntrySeal,
   patientPresenceSeal:patient.presence.hash,
   clinicianOriginHash:doc.originHash,
   clinicianPresenceSeal:clinician.presence.hash,
   method:Clinic.LIGHT_METHOD,attestationId,
   originalCondition:observed.condition,actualMinutes:15,
   patientActuallyConsented:consent,
   clinicianIndependentlyAccepted:true,
   playerActuallyProvidedBalm:true,
   noOtherWoundOrStatusChosen:true,
   notCompelledByPlayerOrEngine:true});
 return s.log.length-1;
}
test('original nonretrofitted Light balm treatment conserves one real item, correct human wound transition, current independent clinician and world time',()=>{
 const {s,healerId,patientId}=prepared(985611),
  attestationId=attestActualHumanBalm(s,healerId),
  minute=s.world.minutes,coins=s.player.coins,
  balm=s.player.inventory.healing_balm,
  doc=Realm.peek(s).emergentPeople.people[healerId.slice(9)],
  workerRng=doc.rngState,
  id='npc_'+patientId.slice(9),
  prior=structuredClone(Combat.get(s,id));
 A.equal(Clinic.verifyAssessments(s).length,0,
  'No mandatory academy consultation, hospital course or scripted referral was introduced');
 const args={patientId,clinicianId:healerId,attestationId,
  witnessIndex:999999};
 const initial=JSON.stringify(s);
 A.throws(()=>Clinic.completeWitnessedLightCare(s,args),
  /actually witnessed|source-qualified|physical|original/);
 A.equal(JSON.stringify(s),initial,'Unwitnessed care cannot spend a physical item or change a wound');
 const idx=signedLightCare(s,healerId,patientId,attestationId);
 const result=Clinic.completeWitnessedLightCare(s,{...args,witnessIndex:idx});
 A.equal(result.completed,true);
 A.equal(result.originalTreatment,'Light wound');
 A.equal(result.actualBalmUnitsUsed,1);
 A.equal(result.noAutomaticOtherWoundRecovery,true);
 A.equal(s.world.minutes,minute+15);
 A.equal(s.player.coins,coins);
 A.equal(s.player.inventory.healing_balm,balm-1);
 const now=Combat.get(s,id);
 A.equal(now.wounds[0],prior.wounds[0]-1);
 A.equal(now.wounds[1],prior.wounds[1]);
 A.equal(now.wounds[2],prior.wounds[2]);
 A.equal(now.status,prior.status);
 A.equal(now.stamina,prior.stamina);
 A.equal(Realm.peek(s).emergentPeople.people[healerId.slice(9)].rngState,workerRng);
 A.equal(Clinic.verifyLightCare(s).length,1);
 A.equal(Clinic.verifyLightCare(s)[0].seal,result.sourceSeal);
 A.equal(Clinic.verifyAssessments(s).length,0,
  'An actually witnessed immediate care plan need not falsely claim a separate clinic admission');
 const before=JSON.stringify(s);
 A.throws(()=>Clinic.completeWitnessedLightCare(s,{...args,witnessIndex:idx}),
  /Light wound|actually witnessed|current patient|conscious original patient|unresolved Combat wound/);
 A.equal(JSON.stringify(s),before);
 for(const key of ['wound','stock','method','original-witness']){
  const fake=structuredClone(s),q=fake.table.sourceClinicalLightCare[0].source;
  if(key==='wound')q.woundsAfter[0]++;
  if(key==='stock')q.actualBalmAfter++;
  if(key==='method')q.method='unearned-field-surgery';
  if(key==='original-witness')q.witness.details.patientActuallyConsented=false;
  A.throws(()=>Clinic.verifyLightCare(fake),/Original evidence/);
 }
 A.throws(()=>Engine.exportGame(s),/Unsupported mechanics version|migration/);
});
test('no material, no earned medical attestation or a refusing patient cannot trigger an original human cure',()=>{
 const {s,healerId,patientId}=prepared(985612),
  attestationId=attestActualHumanBalm(s,healerId);
 const bad=signedLightCare(s,healerId,patientId,attestationId,{consent:false}),
  args={patientId,clinicianId:healerId,attestationId,witnessIndex:bad},
  initial=JSON.stringify(s);
 A.throws(()=>Clinic.completeWitnessedLightCare(s,args),
  /actually witnessed|source-qualified|physical/);
 A.equal(JSON.stringify(s),initial);
 // A subsequent separate and genuinely witnessed answer is affirmative,
 // but it still cannot conjure a physical unit of medicine.
 const agreed=signedLightCare(s,healerId,patientId,attestationId);
 const missing=structuredClone(s);
 delete missing.player.inventory.healing_balm;
 const missingBefore=JSON.stringify(missing);
 A.throws(()=>Clinic.completeWitnessedLightCare(missing,{
  ...args,witnessIndex:agreed}),/real previously owned healing_balm/);
 A.equal(JSON.stringify(missing),missingBefore,
  'Even an actual consensual plan must be atomic when supply is absent');
 const fakeMethod=structuredClone(s);
 A.throws(()=>Clinic.completeWitnessedLightCare(fakeMethod,{
  ...args,attestationId:'unearned_other_method_001'}),
  /original practitioner|attested|genuine|independently/);
 // A genuine issued occupational attestation for a different scope
 // does NOT authorise clinical application merely because its written
 // method label is similar. Do not forge or hand-edit an attestation.
 const world=Realm.peek(s),actualDoctor=world.emergentPeople.people[healerId.slice(9)],
  officer=Object.values(world.notables||{}).find(x=>
   x.polity===actualDoctor.polity&&world.institutions[x.institution]?.status==='active');
 const narrowerId='original_balm_materials_only_9856';
 Career.issueAttestation(world,actualDoctor,{
  id:narrowerId,issuerId:officer.institution,witnessId:officer.id,
  method:Clinic.LIGHT_METHOD,
  scope:'Only laboratory demonstration of applying existing substances to nonliving test materials; no clinical anatomy or actual patient care.',
  day:0,expiresDay:5,
  witness:'An original public officer signs only a limited witnessed materials demonstration and not a living patient treatment right.'});
 const different=signedLightCare(s,healerId,patientId,narrowerId);
 const insufficient=JSON.stringify(s);
 A.throws(()=>Clinic.completeWitnessedLightCare(s,{
  ...args,attestationId:narrowerId,witnessIndex:different}),
  /earned original exact medical balm method|attestation/);
 A.equal(JSON.stringify(s),insufficient,
  'A real but non-patient attestation cannot grant human tissue competence or spend materials');
 A.equal(Clinic.verifyLightCare(s).length,0);
 A.throws(()=>Clinic.completeWitnessedLightCare(s,{
  ...args,patientId:'beast:nonexistent',
  witnessIndex:agreed}),/identified original beast patient|source patient/,
  'Human balm competence must never create a species-agnostic animal cure');
});
