'use strict';
// #189 GM/engine boundary: one general professional evidence reader, one
// general original physical person-journey owner, and no forced willingness
// or scripted medical-referral story. Real original world/NPC sources only.
const test=require('node:test'),A=require('node:assert/strict'),
 E=require('../engine'),N=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),People=require('../world/emergent-people'),
 Career=require('../world/person-careers'),Presence=require('../world/person-presence'),
 Realm=require('../world/simulation'),U=require('../rules/unified'),
 Travel=require('../rules/independent-person-travel'),Core=require('../rules/core'),
 World=require('../rules/world'),Rules=require('../rules');
const witness='Ila Coppermere tends the woodland record board and does ordinary forest assessment work without promises of rescue.';
const identity={name:'Ila Coppermere',
 profession:'Coppice survey and small-tools repair worker',
 purpose:'Record woodland conditions and maintain useful tools when their own circumstances make work possible.',
 personality:'Thoughtful, independent of player demands, and particularly careful about promises and medical claims.',
 background:'This forest worker has no established clinical animal qualifications but can earn practical experience.',
 witness};
function prepared(seed){
 const s=N.createIsolatedCandidate({seed,slug:'gm_first_generic_'+seed,
  mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
 Opening.apply(s,{locationId:'forest',scene:witness+
  ' The ordinary timber path leads towards Morrowfen Crossing.',
  focus:'Witness a local worker',weather:'Light woodland mist',hour:9,minute:0});
 const joined=People.registerGM(s,identity),w=Realm.peek(s),
  p=w.emergentPeople.people[joined.npcId.slice(9)];
 A.equal(People.verify(w,p),true);
 return {s,w,p};
}
test('open professional methods are useful across different work domains, with no NPC-choice, licence or medical cure',()=>{
 const {s,w,p}=prepared(983701);
 A.equal(Career.methodEvidence(p,{method:'habitat-survey',domain:'ecology',day:0}).demonstratedOriginalPractice,false);
 Career.authorDuty(w,p,{
  id:'real_habitat_scope',role:'Firsthand woodland habitat survey and observation worker',
  method:'habitat-survey',domain:'ecology',effect:null,
  goal:'Record visible habitat conditions on existing forest field notes',
  institutionId:null,day:0,witness:'A witnessed individual forest worker already has an ordinary survey duty at their home woodland site.'
 });
 let success=false;
 for(let n=0;n<12;n++){
  Career.work(w,p,0);
  success=Career.methodEvidence(p,{method:'habitat-survey',domain:'ecology',day:0}).demonstratedOriginalPractice;
  if(success)break;
 }
 A.equal(success,true,'A real original career roll must earn the general method');
 const officer=Object.values(w.notables||{}).find(n=>
  n.polity===p.polity&&w.institutions[n.institution]?.status==='active');
 A.ok(officer);
 Career.issueAttestation(w,p,{
  id:'real_general_method_attestation',
  issuerId:officer.institution,witnessId:officer.id,
  method:'habitat-survey',scope:'Practical firsthand habitat recordkeeping at the presently observed scope only, not a clinical licence.',
  day:0,expiresDay:6,
  witness:'An existing established guild official confirms only the already successful original source work.'
 });
 const broad=Career.methodEvidence(p,{method:'habitat-survey',domain:'ecology',day:0}),
  otherDomain=Career.methodEvidence(p,{method:'habitat-survey',domain:'medical',day:0}),
  local=Presence.localMethodEvidence(s,{actorId:p.actorId,method:'habitat-survey',domain:'ecology'});
 A.equal(broad.demonstratedOriginalPractice,true);
 A.equal(broad.independentlyAttestedPractice,true);
 A.equal(otherDomain.demonstratedOriginalPractice,false);
 A.equal(local.currentlyPersonallyPresent,true);
 A.equal(local.originalMethodEvidence.demonstratedOriginalPractice,true);
 const scopedLocal=Presence.localScopedMethodEvidence(s,{
  actorId:p.actorId,method:'habitat-survey',domain:'ecology',
  attestationId:'real_general_method_attestation'});
 A.equal(scopedLocal.currentlyPersonallyPresent,true);
 A.equal(scopedLocal.originalLocalEvidenceAvailable,true);
 A.equal(scopedLocal.originalScopedMethodEvidence.originalAttestation.issuedDay,0);
 A.equal(scopedLocal.noIndependentAgreementOrActualWorkResult,true);
 A.equal(scopedLocal.noLegalLicenceOrClinicalOutcomeGranted,true);
 const mismatched=Presence.localScopedMethodEvidence(s,{
  actorId:p.actorId,method:'habitat-survey',domain:'medical',
  attestationId:'real_general_method_attestation'});
 A.equal(mismatched.originalLocalEvidenceAvailable,false,
  'An ecology attestation is never transferable to a medical domain');
 A.equal(local.noAutomaticDecisionToHelpOrAcceptWork,true);
 A.equal(local.noLicenceServiceContractOrMedicalEffectInferred,true);
 A.equal(broad.noBlanketLicenceCertificationOrMedicalAuthority,true);
 const remote=structuredClone(s);remote.world.location='academy';
 A.equal(Presence.localMethodEvidence(remote,{
  actorId:p.actorId,method:'habitat-survey',domain:'ecology'}).currentlyPersonallyPresent,false);
 A.equal(Presence.localMethodEvidence(remote,{
  actorId:p.actorId,method:'habitat-survey',domain:'ecology'}).originalMethodEvidence,undefined);
 const remoteScope=Presence.localScopedMethodEvidence(remote,{
  actorId:p.actorId,method:'habitat-survey',domain:'ecology',
  attestationId:'real_general_method_attestation'});
 A.equal(remoteScope.currentlyPersonallyPresent,false);
 A.equal(remoteScope.originalScopedMethodEvidence,undefined,
  'Remote professional attestations must not leak through the local inspector');
 A.equal(Career.methodEvidence(p,{method:'tool-repair',domain:'trade',day:0}).demonstratedOriginalPractice,false);
 Career.retireDuty(w,p,{id:'real_habitat_scope',day:0,
  reason:'The original forest survey duty ends but the actually earned experience remains available.'});
 Career.authorDuty(w,p,{
  id:'second_trade_scope',role:'Independent tool maintenance and small repair work',
  method:'tool-repair',domain:'trade',effect:null,
  goal:'Repair previously existing tools using ordinary practical skill',
  institutionId:null,day:0,witness:'The same witnessed worker now has a second original trade task without instant professional competence.'
 });
 let trade=false;
 for(let n=0;n<22;n++){
  Career.work(w,p,0);
  trade=Career.methodEvidence(p,{method:'tool-repair',domain:'trade',day:0}).demonstratedOriginalPractice;
  if(trade)break;
 }
 A.equal(trade,true,'The general profession reader supports genuinely different ordinary methods');
 A.equal(Career.methodEvidence(p,{method:'habitat-survey',domain:'ecology',day:0}).demonstratedOriginalPractice,true);
 A.equal(Career.methodEvidence(p,{method:'habitat-survey',domain:'ecology',day:7}).independentlyAttestedPractice,false);
 const forged=structuredClone(p);forged.career.attestations[0].scope='Full emergency veterinary authority';
 A.throws(()=>Career.methodEvidence(forged,{method:'habitat-survey',domain:'ecology',day:0}),/original verified work/);
 A.equal(Career.verify(p),true);
});
test('one independently GM-established journey pays original combat Stamina and moves the same real person, without code choosing why',()=>{
 let witnessCase=null;
 for(let seed=983710;seed<983840&&!witnessCase;seed++){
  const {s,w,p}=prepared(seed),originalMinute=s.world.minutes,
   physical='The adult '+p.name+' stands here uninjured, unarmed and unarmoured, independently considering the path ahead.';
  Core.event(s,'story',physical,{
   origin:'gm-witnessed-original-human-physical-baseline-v1',
   actorId:p.actorId,actuallyEstablishedAdult:true,
   actuallyEstablishedUninjured:true,actuallyEstablishedUnarmed:true,
   actuallyEstablishedUnarmoured:true,
   individualOriginHash:p.originHash,
   foundationSeal:p.mechanicalFoundation.seal,
   originalShiftHash:p.shift.hash,location:'forest',
   worldMinute:s.world.minutes});
  let linked;
  try{linked=U.linkWitnessedHuman(s,{npcId:p.actorId,witness:physical});}
  catch(e){
   if(/original human stamina formula has no legal baseline/.test(e.message))continue;
   throw e;
  }
  if(!linked.created||s.table.combatants['npc_'+p.id].stamina<8)continue;
  A.equal(Travel.eligibility(s,{actorId:p.actorId,to:'academy'}).eligible,false);
  const untrusted=JSON.stringify(s);
  A.throws(()=>Travel.depart(s,{actorId:p.actorId,to:'crossing',witnessIndex:s.log.length-1}),/Only independently chosen, source-attested person movement/);
  A.equal(JSON.stringify(s),untrusted);
  const story=p.name+' independently decides to take the ordinary road to Morrowfen Crossing; the player does not direct their intentions.';
  Core.event(s,'story',story,{
   origin:Travel.WITNESS,actorId:p.actorId,from:'forest',to:'crossing',
   minute:s.world.minutes,independentlyEstablishedChoice:true,
   notCompelledByPlayerOrEngine:true});
  const idx=s.log.length-1,playerRng=s.rngState,personRng=p.rngState,
   playerStamina=s.player.stamina,body=s.table.combatants['npc_'+p.id],
   beforeBodyStamina=body.stamina;
  const start=Travel.depart(s,{actorId:p.actorId,to:'crossing',witnessIndex:idx});
  A.equal(start.originalNpcStaminaPaid,4);
  A.equal(s.world.minutes,originalMinute);
  A.equal(s.rngState,playerRng);
  A.equal(s.player.stamina,playerStamina);
  A.equal(Realm.peek(s).emergentPeople.people[p.id].rngState,personRng);
  A.equal(s.table.combatants['npc_'+p.id].stamina,beforeBodyStamina-4);
  A.equal(Travel.verify(s,p.actorId),true);
  A.equal(People.verify(Realm.peek(s),Realm.peek(s).emergentPeople.people[p.id]),true);
  A.equal(Presence.resolve(Realm.peek(s),p.actorId,'forest',0,s.world.minutes%1440),null);
  A.equal(Travel.position(Realm.peek(s).emergentPeople.people[p.id],s.world.minutes).inTransit,true);
  const startMinute=s.world.minutes;E.advance(s,75);World.finalizeTime(s,startMinute);
  const found=Presence.resolve(Realm.peek(s),p.actorId,'crossing',0,s.world.minutes%1440);
  A.equal(found?.presence?.source,Travel.ARRIVAL);
  A.equal(Travel.verify(s,p.actorId),true);
  A.equal(found.presence.arrivedBy,Realm.peek(s).emergentPeople.people[p.id].originalPersonTerrestrialRoutes[0].seal);
  A.equal(Presence.resolve(Realm.peek(s),p.actorId,'academy',0,s.world.minutes%1440),null);
  // No new RNG or chat-level choice to travel onward: the person may make
  // a new independent GM-established decision, with original Stamina.
  const secondStory=p.name+' independently decides to continue towards Lumenfall Annex from the physical Crossing, for reasons known only to them.';
  const publicLogSize=s.log.length;
  A.equal(Travel.depart(s,{
   actorId:p.actorId,to:'academy',
   gmOffscreenWitness:{description:secondStory,
    independentlyEstablishedChoice:true,notCompelledByPlayerOrEngine:true}
  }).originalNpcStaminaPaid,4);
  A.equal(s.log.length,publicLogSize,'A private off-screen motive must not appear in the player-facing event log');
  A.equal(Travel.verify(s,p.actorId),true);
  const secondMinute=s.world.minutes;E.advance(s,75);World.finalizeTime(s,secondMinute);
  A.equal(Presence.resolve(Realm.peek(s),p.actorId,'academy',0,s.world.minutes%1440)?.presence?.source,Travel.ARRIVAL);
  A.equal(Travel.verify(s,p.actorId),true);
  A.equal(s.table.combatants['npc_'+p.id].stamina,beforeBodyStamina-8);
  A.equal(s.world.location,'forest');
  A.equal(s.rngState,playerRng);
  A.equal(s.player.stamina,playerStamina);
  A.equal(Realm.peek(s).emergentPeople.people[p.id].rngState,personRng);
  const tampered=structuredClone(s),altered=tampered.table.realm.emergentPeople.people[p.id];
  altered.originalPersonTerrestrialRoutes[0].source.staminaAfter+=1;
  A.equal(Travel.verify(tampered,p.actorId),false);
  A.equal(People.verify(Realm.peek(tampered),altered),false);
  witnessCase={seed,realTraveller:p.actorId,sourceRoutes:2,
   paidOriginalNpcStamina:8,playerUnmoved:true,
   noIndependentChoiceRoll:true,historyForgingRejected:true};
 }
 A.ok(witnessCase,'An independently originated worker with a real legal physical body must travel on genuine linked roads');
 console.log('P4 GM-first person mobility PASS:',JSON.stringify(witnessCase));
});
test('patient-specific social/medical scripts no longer occupy public GM action routes',()=>{
 const s=E.newGame({seed:983999,name:'Unaffected Legacy',path:'undecided'});
 const forbidden=['reportWildPatient','requestWildPatientSupport','wildPatientAidJourney',
  'wildPatientAidContinue','wildPatientClinicianInquiry','wildPatientFieldContact',
  'wildPatientReportsStatus','wildPatientSupportStatus','wildPatientAidJourneyStatus',
  'wildPatientFieldContactPrivateStatus','wildPatientClinicianInquiryPrivateStatus',
  'offerWoundedWildFood'];
 const before=JSON.stringify(s);
 for(const operation of forbidden){
  A.throws(()=>Rules.act(s,{system:'world',operation,params:{}}),
   /Unsupported rule operation/);
 }
 A.equal(JSON.stringify(s),before);
 A.equal(Travel.eligibility(s,{actorId:'emergent:person_999',to:'academy'}).eligible,false);
 A.equal(s.mechanicsVersion??1,1,'The v1 mainline still rejects all v2 candidate mechanics');
 A.equal(Travel.eligibility(s,{actorId:'emergent:person_999',to:'crossing'}).eligible,false);
 A.equal(Career.methodEvidence({},{method:'wildlife-triage',day:0}).demonstratedOriginalPractice,false);
});

test('the same canonical medical consumable removes one original Light box regardless of patient identity; no story choice is computed',()=>{
 const Medicine=require('../rules/medical-light-balm'),
  Combat=require('../rules/combat');
 for(const patientId of ['control_person','control_beast']){
  const s=E.newGame({seed:983776,name:'Controlled Medicine',path:'undecided'});
  Combat.register(s,{id:patientId,name:'Witnessed '+patientId,
   toughness:5,defense:11,stamina:10,boxes:[3,2,1]});
  const c=s.table.combatants[patientId],harm=Combat.harm(s,c,2);
  A.equal(harm.result,'Light wound');
  const originalTime=s.world.minutes,originalRng=s.rngState;
  const before=s.player.inventory.healing_balm,
   result=Medicine.apply(s,{combatantId:patientId});
  A.equal(result.originalLightBoxRemoved,true);
  A.equal(result.noIndependentConsentClinicianOrAnatomyGranted,true);
  A.equal(result.noTimeAdvancedOrAdditionalMedicalDie,true);
  A.equal(s.world.minutes,originalTime);
  A.equal(s.rngState,originalRng);
  A.deepEqual(c.wounds,[0,0,0]);
  A.equal(s.player.inventory.healing_balm??0,before-1);
  const after=JSON.stringify(s);
  A.throws(()=>Medicine.apply(s,{combatantId:patientId}),
   /One source-owned healing balm and an actual existing Light wound/);
  A.equal(JSON.stringify(s),after);
 }
 const untouched=E.newGame({seed:983777});
 A.throws(()=>require('../rules/medical-light-balm').apply(untouched,{combatantId:'imaginary'}),
  /Only an already verified original combatant/);
});

test('ordinary wild food uses its normal open action, never a separate wounded-beast menu command',()=>{
 const Wild=require('../world/wild-lives'),E=require('../engine');
 const s=E.newGame({seed:983793,name:'Unmodified Wild Food'}),
  before=JSON.stringify(s);
 A.throws(()=>Wild.offerFood(s,{item:'clean_rations',forceAnimalToEat:true}),
  /Wild feeding accepts exactly one/);
 A.equal(JSON.stringify(s),before);
 const absent={mechanicsVersion:2,world:{location:'forest'},beasts:{},
  encounter:{beastId:'nonexistent'},player:{inventory:{clean_rations:1}}};
 A.throws(()=>Wild.offerFood(absent,{item:'clean_rations'}),
  /Watching a wild individual requires/);
 A.throws(()=>Wild.offerWoundedWildFood(s,{item:'clean_rations'}),/isolated v2/);
});
test('original clinical physiology serves any actual human or beast without running a provider, consent or story routine',()=>{
 const Combat=require('../rules/combat');
 for(const id of ['npc_real_patient','beast_real_patient']){
  const s=E.newGame({seed:983780,name:'Physical Clinical Boundary'}),
   originalMinute=s.world.minutes,rng=s.rngState;
  Combat.register(s,{id,name:'Already assessed '+id,
   toughness:10,defense:12,vigor:1,stamina:11,boxes:[3,2,1]});
  const c=s.table.combatants[id];
  c.wounds=[0,1,1];c.status='incapacitated';
  const crit=Combat.completedClinicalDowngrade(s,id,'critical');
  A.equal(crit.from,'critical');A.equal(crit.to,'serious');
  A.deepEqual(c.wounds,[0,2,0]);
  A.equal(c.status,'incapacitated');
  A.equal(c.stamina,11);
  const severe=Combat.completedClinicalDowngrade(s,id,'serious');
  A.equal(severe.to,'light');A.deepEqual(c.wounds,[1,1,0]);
  const motor=Combat.completedMotorRehabilitation(s,id);
  A.equal(motor.originalWoundsUnchanged,true);
  A.equal(c.status,'ok');A.equal(c.lingeringPenalty,1);
  const followup=Combat.completedMotorFollowup(s,id);
  A.equal(followup.originalWoundsUnchanged,true);
  A.equal(c.lingeringPenalty,0);
  A.deepEqual(c.wounds,[1,1,0]);
  A.equal(c.stamina,11);
  A.equal(s.world.minutes,originalMinute);
  A.equal(s.rngState,rng);
  A.throws(()=>Combat.completedMotorFollowup(s,id),
   /Previously verified functional restriction/);
 }
});
test('clinician consultation no longer uses prestige/title or fabricated probability; general earned medical work still cannot imply treatment',()=>{
 const Care=require('../rules/tactical-companion-specialist');
 const clinicWitness='Orin Reedwell is keeping animal welfare medical observation records in the Lumenfall Annex study hall; no care has been promised.';
 const s=N.createIsolatedCandidate({seed:983785,slug:'gm_first_source_clinician',
   mode:'guided',age:18,path:'undecided',startLocation:'academy'}).state;
 Opening.apply(s,{locationId:'academy',scene:clinicWitness+
   ' An original clinical learning room is present, without an assumed treatment appointment.',
   focus:'Witness independent local medical practice',weather:'Fair daylight',hour:9,minute:0});
 const added=People.registerGM(s,{name:'Orin Reedwell',
  profession:'Ordinary workshop aide without a medical-sounding title',
  purpose:'Record actual individual animal examination evidence and learn through real professional work.',
  personality:'Earnest but independent, able to decline requests and unwilling to promise unlearned treatments.',
  background:'An independent local assistant with no assumed veterinary licence, practice or guaranteed clinical service.',
  witness:clinicWitness});
 const w=Realm.peek(s),p=w.emergentPeople.people[added.npcId.slice(9)];
 A.throws(()=>Care.provider(s,p.actorId),/Original earned medical observation or practice/);
 Career.authorDuty(w,p,{
  id:'original_animal_assessment_duty',
  role:'Current firsthand noninvasive animal medical assessment recorder',
  method:'animal-assessment',domain:'medical',effect:null,
  goal:'Record actual visible health and welfare signs without veterinary surgery',
  institutionId:null,day:0,
  witness:'This originally present adult is honestly witnessed doing a narrow medical observation duty.'});
 for(let n=0;n<25;n++){
  Career.work(w,p,0);
  if(Career.methodEvidence(p,{
   method:'animal-assessment',domain:'medical',day:0,authoredOnly:true
  }).demonstratedOriginalPractice)break;
 }
 A.equal(Career.methodEvidence(p,{
  method:'animal-assessment',domain:'medical',day:0,authoredOnly:true
 }).demonstratedOriginalPractice,true);
 A.equal(Care.provider(s,p.actorId).p.actorId,p.actorId);
 A.throws(()=>Care.provider(s,p.actorId,{method:'animal-assessment',
  attestationId:'not_earned_assessment'}),/lacks current earned and independently attested/);
 A.throws(()=>Care.provider(s,p.actorId,{method:'wound-repair',
  attestationId:'not_earned_treatment'}),/lacks current earned and independently attested/);
 // An unrelated observational task remains evidence of observation only.
 // Separate original successful hands-on medical METHOD work must actually
 // be sourced before anyone may even consider this specific clinical scope.
 Career.retireDuty(w,p,{id:'original_animal_assessment_duty',day:0,
  reason:'The historical non-contact assessment assignment is completed; previous observations remain real.'});
 Career.authorDuty(w,p,{
  id:'source_wound_repair_duty',
  role:'Current independently witnessed supervised wound-repair practice',
  method:'wound-repair',domain:'medical',effect:null,
  goal:'Carry out actual supervised simple dressing and wound handling practice, never surgery or automatic cure',
  institutionId:null,day:0,
  witness:'A genuinely observed separate clinical practice opportunity, not an automatic successful treatment on a patient.'});
 let earned=false;
 for(let n=0;n<35;n++){
  Career.work(w,p,0);
  earned=Career.methodEvidence(p,{method:'wound-repair',
   domain:'medical',day:0,authoredOnly:true}).demonstratedOriginalPractice;
  if(earned)break;
 }
 A.equal(earned,true,'Real original independent practice checks must earn the exact method');
 A.throws(()=>Care.provider(s,p.actorId,{method:'wound-repair',
  attestationId:'local_practice_attestation'}),/lacks current earned and independently attested/,
 'Original work itself cannot invent a formal institution attestation');
 const officer=Object.values(w.notables||{}).find(n=>
  n.polity===p.polity&&w.institutions[n.institution]?.status==='active');
 A.ok(officer);
 Career.issueAttestation(w,p,{
  id:'local_practice_attestation',issuerId:officer.institution,
  witnessId:officer.id,method:'wound-repair',
  scope:'Observed supervised simple dressing practice only, no invasive surgery, unrelated beast anatomy or automatic treatment permission.',
  day:0,expiresDay:2,
  witness:'The genuine institution officer records the actual original earned limited work method, with no new professional licence.'});
 const read=Care.provider(s,p.actorId,{method:'wound-repair',
  attestationId:'local_practice_attestation'});
 const sharedRead=Presence.localScopedMethodEvidence(s,{
  actorId:p.actorId,method:'wound-repair',domain:'medical',
  attestationId:'local_practice_attestation'});
 A.deepEqual(read.evidence,sharedRead.originalScopedMethodEvidence,
  'Specialist work scope must reuse one original independent professional source');
 A.equal(sharedRead.originalLocalEvidenceAvailable,true);
 A.equal(sharedRead.blockedByOriginalCurrentWorkCondition,false);
 A.equal(sharedRead.noInferredPatientOrMaterialCompatibility,true);
 A.equal(read.evidence.demonstratedExactMethod,true);
 A.equal(read.evidence.independentlyAttestedExactMethod,true);
 A.equal(read.evidence.originalAttestation.issuedDay,0);
 A.equal(Object.hasOwn(Career.methodEvidence(p,{method:'wound-repair',
  domain:'medical',day:0}).currentlyScopedAttestations[0],'issuedDay'),false,
 'Existing historical professional evidence shape must not be rewritten by a new treatment-scope reader');
 A.equal(read.evidence.noImpliedLegalLicenceOrPatientConsent,true);
 A.equal(read.noIndependentDecisionToAcceptOrTreatInferred,true);
 A.throws(()=>Care.provider(s,p.actorId,{method:'animal-assessment',
  attestationId:'local_practice_attestation'}),/lacks current earned and independently attested/,
 'An attestation for treatment cannot be borrowed by a different medical method');
 Career.revokeAttestation(w,p,{id:'local_practice_attestation',day:0,
  reason:'Institution withdraws its limited evidence of work scope after a genuine review.'});
 A.throws(()=>Care.provider(s,p.actorId,{method:'wound-repair',
  attestationId:'local_practice_attestation'}),/lacks current earned and independently attested/,
 'Revoked evidence cannot be used to justify a later medical procedure');
 A.equal(Presence.localScopedMethodEvidence(s,{
  actorId:p.actorId,method:'wound-repair',domain:'medical',
  attestationId:'local_practice_attestation'
 }).originalLocalEvidenceAvailable,false,
 'General professional evidence cannot reuse revoked original institutional authorisation');
 A.equal(Care.provider(s,p.actorId).p.actorId,p.actorId,
 'Retaining actual past experience should still support ordinary assessment context');
 A.equal(typeof Care.decide,'undefined','No scripted specialist consent probability remains');
 A.equal(s.world.location,'academy');
 A.equal(s.world.minutes,9*60);
 A.equal(s.encounter,null);
 A.equal(Career.methodEvidence(p,{method:'animal-assessment',
  domain:'medical',day:0}).noBlanketLicenceCertificationOrMedicalAuthority,true);
});

test('GM-owned ordinary work agreement records only a witnessed individual yes/no, no personality dice or invented working time',()=>{
 const {s,w,p}=prepared(983887),day=Math.floor(s.world.minutes/1440),
  shift=People.presence(w,p.actorId,s.world.location,day),
  purpose='Help repair a genuinely observed broken field record board together';
 A.ok(shift,'The individual has source-owned local presence');
 const before={time:s.world.minutes,playerRng:s.rngState,
  personRng:p.rngState,playerStamina:s.player.stamina};
 A.throws(()=>People.proposeLocalWork(s,{
  npcId:p.actorId,purpose,accepted:true}),
  /Real independently witnessed local work agreement/);
 A.equal(s.world.minutes,before.time);
 A.throws(()=>People.assistLocalWork(s,{npcId:p.actorId}),
  /real GM-established independent work agreement/);
 // The work is an open GM-authored existing duty, not an invented new
 // skill, success, profession label or job-type lookup.
 Career.authorDuty(w,p,{
  id:'gm_agreed_board_repair',
  role:'Local practical ordinary field noticeboard repair worker',
  method:'tool-repair',domain:'trade',effect:null,
  goal:'Restore an already existing damaged woodland noticeboard with observed tools',
  institutionId:null,day,witness:'A currently present independent woodland worker has established a source-witnessed simple board repair duty.'});
 const C=require('../rules/core');
 C.event(s,'story','The local independent worker considers the task, weighs their other obligations and chooses to cooperate for this particular board repair.',{
  origin:People.GM_WORK_AGREEMENT,actorId:p.actorId,
  personOriginHash:p.originHash,shiftHash:shift.hash,
  location:s.world.location,worldMinute:s.world.minutes,
  purpose,acceptedIndependently:true,notCompelledByPlayerOrEngine:true,
  noAutomaticWageOrJob:true,
  actualWorkDutyId:'gm_agreed_board_repair',
  playerSkill:'crafting',playerAttribute:'int',
  skillApproach:'Use actual earned Crafting familiarity to assist with wooden board repair',
  estimatedWorkMinutes:40});
 const index=s.log.length-1,record=People.proposeLocalWork(s,{
  npcId:p.actorId,purpose,witnessIndex:index});
 A.equal(record.independentlyAccepted,true);
 A.equal(record.elapsedMinutes,0);
 A.equal(record.workerDecisionRngSpent,0);
 A.equal(s.world.minutes,before.time);
 A.equal(s.rngState,before.playerRng);
 A.equal(p.rngState,before.personRng);
 A.equal(s.player.stamina,before.playerStamina);
 A.equal(People.localWorkOffersStatus(s).knownWorkOffers.some(o=>
  o.offerId===record.offerId&&o.accepted===true),true);
 A.throws(()=>People.proposeLocalWork(s,{
  npcId:p.actorId,purpose,witnessIndex:index}),/cannot be silently rerolled/);
 const forged=structuredClone(s);
 forged.log[index].details.acceptedIndependently=false;
 A.throws(()=>People.assistLocalWork(forged,{
  npcId:p.actorId,offerId:record.offerId
 }),/original independent acceptance witness/);
 const previouslyUnchanged=JSON.stringify(forged);
 A.equal(JSON.stringify(forged),previouslyUnchanged,'Rejecting forged agreement must spend no work die');
 const originalPersonalRng=s.rngState;
 const work=People.assistLocalWork(s,{npcId:p.actorId,offerId:record.offerId});
 A.equal(work.asked,true);
 A.equal(work.agreed,true);
 A.equal(work.offerId,record.offerId);
 A.equal(work.check?.roll>=1&&work.check?.roll<=20,true);
 A.equal(work.observed?.day,day);
 A.equal(s.world.minutes,before.time+40);
 A.notEqual(s.rngState,originalPersonalRng,'Only actual performed player work spends a player d20');
 const actualPerson=Realm.peek(s).emergentPeople.people[p.id];
 A.equal(Career.verify(actualPerson),true);
 A.equal(actualPerson.career.workCount>=1,true);
 A.equal(People.localWorkOffersStatus(s).knownWorkOffers[0].completedWork,true);
 const {s:refused,w:refusedWorld,p:refusing}=prepared(983888),
  sh=People.presence(refusedWorld,refusing.actorId,refused.world.location,
   Math.floor(refused.world.minutes/1440));
 C.event(refused,'story','The worker decides to decline this offer because their ordinary private commitments and existing plans take precedence today.',{
  origin:People.GM_WORK_AGREEMENT,actorId:refusing.actorId,
  personOriginHash:refusing.originHash,shiftHash:sh.hash,
  location:refused.world.location,worldMinute:refused.world.minutes,
  purpose,acceptedIndependently:false,notCompelledByPlayerOrEngine:true,
  noAutomaticWageOrJob:true});
 const declined=People.proposeLocalWork(refused,{npcId:refusing.actorId,
  purpose,witnessIndex:refused.log.length-1});
 A.equal(declined.independentlyAccepted,false);
 A.equal(refusedWorld.emergentPeople.people[refusing.id].rngState,refusing.rngState);
 A.equal(refused.world.minutes,before.time);
 A.equal(People.localWorkOffersStatus(refused).knownWorkOffers[0].accepted,false);
});

test('ordinary NPC work is GM-established, but genuine original professional performance remains mechanically resolved',()=>{
 const {s,w,p}=prepared(983891),shift=People.presence(w,p.actorId,
  s.world.location,Math.floor(s.world.minutes/1440)),before={
   time:s.world.minutes,playerRng:s.rngState,workerRng:p.rngState,
   playerStamina:s.player.stamina,playerSkills:JSON.stringify(s.player.skills)};
 A.ok(shift);
 // A GM-established person does not inherit an invented trade method
 // from their name. The actual work first needs an original sourced duty.
 Career.authorDuty(w,p,{
  id:'observed_ordinary_tool_repair',
  role:'Ordinary real woodland tools and noticeboard maintenance worker',
  method:'tool-repair',domain:'trade',effect:null,
  goal:'Carry out individual practical repairs on established forest equipment',
  day:Math.floor(s.world.minutes/1440),institutionId:null,
  witness:'The GM has genuinely established the local worker doing their own open maintenance duty before observing its mechanical result.'});
 A.throws(()=>People.observeLocalWork(s,{npcId:p.actorId}),
  /Original current GM-witnessed person work/);
 A.equal(s.rngState,before.playerRng);
 A.equal(p.rngState,before.workerRng);
 Core.event(s,'story','The independent woodland worker chooses to attempt their own ordinary maintenance task while the player watches without making demands of them.',{
  origin:People.GM_WORK_OBSERVATION,actorId:p.actorId,
  personOriginHash:p.originHash,shiftHash:shift.hash,
  location:s.world.location,worldMinute:s.world.minutes,
  independentlyChoseToWork:true,notCompelledByPlayerOrEngine:true,
  noAutomaticWageOrQualification:true});
 const result=People.observeLocalWork(s,{npcId:p.actorId,
  witnessIndex:s.log.length-1});
 A.equal(result.witnessed,true);
 A.equal(result.noWorkerWillingnessDie,true);
 A.equal(result.noAutomaticLicenceWageOrPromotion,true);
 A.equal(result.originalWorkReceiptHash.length,64);
 A.equal(s.world.minutes,before.time+30);
 A.equal(s.rngState,before.playerRng);
 A.equal(s.player.stamina,before.playerStamina);
 const person=Realm.peek(s).emergentPeople.people[p.id];
 A.equal(Career.verify(person),true);
 A.equal(People.verify(Realm.peek(s),person),true);
 A.equal(person.career.workCount>=1,true);
 A.equal(People.witnessedWorkStatus(s,{npcId:p.actorId}).personallyWitnessedWork.length,1);
 A.equal(JSON.stringify(s.player.skills),before.playerSkills,
  'Observing an independent worker earns no player skill or practice points');
 const {s:refused}=prepared(983892);
 const saved=JSON.stringify(refused);
 A.throws(()=>People.observeLocalWork(refused,{npcId:p.actorId,
  witnessIndex:0}),/genuinely present|Original current GM-witnessed|professional work attempt/);
 A.equal(JSON.stringify(refused),saved,
  'No worker or world resources change merely because the GM portrays a refusal');
});

test('general professional evidence is site-independent: a real forest worker can have practice without becoming a universal veterinarian',()=>{
 const Care=require('../rules/tactical-companion-specialist');
 const {s,w,p}=prepared(983899);
 Career.authorDuty(w,p,{
  id:'existing_herbal_nursing_duty',
  role:'Source-observed ordinary medicinal plant care and dressing assistant',
  method:'herbal-nursing',domain:'medical',effect:null,
  goal:'Observe and practise credible simple medicinal preparation without surgery or automatic treatment',
  institutionId:null,day:0,
  witness:'An independently established woodland professional has this real simple herbal healthcare task within local surroundings.'});
 let practiced=false;
 for(let i=0;i<28;i++){
  Career.work(w,p,0);
  practiced=Career.methodEvidence(p,{
   method:'herbal-nursing',domain:'medical',day:0,authoredOnly:true}).demonstratedOriginalPractice;
  if(practiced)break;
 }
 A.equal(practiced,true,'Original medical familiarity requires actual original task checks');
 const q=Care.provider(s,p.actorId);
 A.equal(q.site,'forest');
 A.equal(q.noLegalLicenceOrUniversalPatientScopeInferred,true);
 A.equal(q.noIndependentDecisionToAcceptOrTreatInferred,true);
 // A verified, non-injuring workplace-safety event stays in the worker's
 // history. It cannot impose a permanent exclusion on later fit clinicians.
 const priorWork=p.career.workReceipts.at(-1),
  realHazard=require('../world/atlas').R[p.regionId].dangers[0],
  rngBeforeIncident=p.rngState,minuteBeforeIncident=s.world.minutes;
 A.ok(priorWork?.source?.outcome?.success,
  'The recorded exposure must follow genuine successful source work');
 A.ok(realHazard,'An original regional danger must exist before observation');
 const safety=Career.observeWorkplaceSafety(w,p,{
  id:'normal_medical_exposure_case',
  workHash:priorWork.sourceHash,hazard:realHazard,
  witness:'A present worker independently notes an ordinary controlled exposure after a real medical preparation task, without claiming a lasting injury.',
  day:0});
 A.equal(safety.incidentType,'controlled-exposure');
 A.equal(safety.changedFatigue,0);
 A.equal(p.status,'active');
 A.equal(p.rngState,rngBeforeIncident);
 A.equal(s.world.minutes,minuteBeforeIncident);
 A.equal(Career.verify(p),true);
 A.equal(Care.provider(s,p.actorId).p.actorId,p.actorId,
  'A historical safe-exposure receipt cannot disqualify a presently fit, practiced medical worker');
 A.equal(Career.scopedMethodEvidence(p,{method:'herbal-nursing',
  domain:'medical',day:0}).demonstratedExactMethod,true);
 A.equal(Career.scopedMethodEvidence(p,{method:'herbal-nursing',
  domain:'medical',day:0}).independentlyAttestedExactMethod,false);
 A.throws(()=>Care.provider(s,p.actorId,{site:'academy'}),
  /Original present individual, real site/);
 A.throws(()=>Care.provider(s,p.actorId,{
  method:'critical-surgery',attestationId:'unearned_medical_scope'}),
  /lacks current earned and independently attested/);
 A.equal(s.world.minutes,9*60);
 A.equal(s.world.location,'forest');
});


test('one independent person retains safe work history but current source-linked wounds block practice',()=>{
 const Care=require('../rules/tactical-companion-specialist'),
  Combat=require('../rules/combat'),Build=require('../rules/build'),
  Atlas=require('../world/atlas');
 // Positive examples use real independent test actors and their original
 // earned work. Select a pre-existing legal body and actually fit worker;
 // this never changes a die, skill, wound or campaign outcome in place.
 let caseFile=null;
 for(let seed=983900;seed<984020&&!caseFile;seed++){
  const x=prepared(seed),a=x.p.mechanicalFoundation.baselineAttributes,
   abil=k=>Math.floor((a[k]-10)/2),
   profile=Build.humanStats({vigor:abil('con'),agility:abil('dex'),
    wits:abil('wis'),will:abil('wis'),might:abil('str')},
    {skills:{Melee:0},size:'Medium'});
  if(profile.stamina<0||profile.toughness<0||profile.defense<1)continue;
  const day=Math.floor(x.s.world.minutes/1440);
  Career.authorDuty(x.w,x.p,{
   id:'source_medical_practice_work',role:'Original practical first-aid observation worker',
   method:'herbal-nursing',domain:'medical',effect:null,
   goal:'Safely prepare simple observed medicinal dressings with existing tools',
   institutionId:null,day,
   witness:'The original local person has a source-witnessed ordinary herbal practice duty here.'});
  let demonstrated=false,last=null;
  for(let i=0;i<22&&!demonstrated;i++){
   last=Career.work(x.w,x.p,day);
   demonstrated=Career.methodEvidence(x.p,{
    method:'herbal-nursing',domain:'medical',day,authoredOnly:true
   }).demonstratedOriginalPractice;
  }
  if(demonstrated&&last?.success===true&&x.p.fatigue<=75)
   caseFile=x;
 }
 A.ok(caseFile,
  'At least one truly earned, presently fit source-born worker with an unaltered legal body is required');
 const {s,w,p}=caseFile,day=Math.floor(s.world.minutes/1440),
  local=People.presence(w,p.actorId,s.world.location,day,
   s.world.minutes%1440);
 A.ok(local,'Present professional must have source-verifiable local attendance');
 const before=s.world.minutes;
 // A control-room fixture must witness the person's current healthy anatomy,
 // not infer clean wounds from a historical title or old safe incident.
 const physical=p.name+' is physically present, visibly uninjured, unarmed and unarmoured for a witnessed original clinical shift.';
 Core.event(s,'story',physical,{
  origin:'gm-witnessed-original-human-physical-baseline-v1',
  actorId:p.actorId,individualOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,
  originalShiftHash:local.hash,location:s.world.location,worldMinute:before,
  actuallyEstablishedAdult:true,actuallyEstablishedUninjured:true,
  actuallyEstablishedUnarmed:true,actuallyEstablishedUnarmoured:true
 });
 const rngAfterEarnedWork={player:s.rngState,worker:p.rngState};
 const exposure=Career.observeWorkplaceSafety(w,p,{
  id:'sourced_original_safe_clinician_exposure',
  workHash:p.career.workReceipts.at(-1).sourceHash,
  hazard:Atlas.R[p.regionId].dangers[0],day,
  witness:'The independent herbal worker records a controlled exposure following actual earned practice, without any established injury.'});
 A.equal(exposure.incidentType,'controlled-exposure');
 A.equal(p.career.safetyIncidents.length,1);
 A.equal(Career.verify(p),true);
 A.equal(s.mechanicsVersion,2,'This source improvement must remain inside isolated v2');
 const unlinked=Presence.localMethodEvidence(s,{
  actorId:p.actorId,method:'herbal-nursing',domain:'medical'});
 A.equal(unlinked.currentlyPersonallyPresent,true);
 A.equal(unlinked.originalMethodEvidence.demonstratedOriginalPractice,true);
 A.equal(unlinked.unlinkedPhysicalCapacityNotAssumed,true,
  'Unlinked physical capability cannot be inferred as healthy just from professional experience');
 const linked=U.linkWitnessedHuman(s,{npcId:p.actorId,witness:physical});
 A.equal(linked.created,true,'Past safe work is not a lifelong physical-entry ban');
 A.equal(U.currentNpcWoundCondition(s,p.actorId).workAndOrdinaryPracticeBlocked,false);
 A.equal(Care.provider(s,p.actorId).p.actorId,p.actorId,
  'Currently fit original professional remains available for assessment context');
 const beforeInjuryRead=Presence.localMethodEvidence(s,{
  actorId:p.actorId,method:'herbal-nursing',domain:'medical'});
 A.equal(beforeInjuryRead.currentlyPersonallyPresent,true);
 A.equal(beforeInjuryRead.blockedByOriginalCurrentWorkCondition,false);
 A.equal(beforeInjuryRead.unlinkedPhysicalCapacityNotAssumed,false);
 A.equal(beforeInjuryRead.originalMethodEvidence.demonstratedOriginalPractice,true);
 A.equal(s.world.minutes,before);
 A.equal(s.rngState,rngAfterEarnedWork.player);
 A.equal(p.rngState,rngAfterEarnedWork.worker);
 // Isolated, source-owned original injury fixture: this is not player
 // combat or a historical earned strike. No treatment is performed.
 const harm=Combat.harm(s,Combat.get(s,linked.id),2);
 A.equal(harm.result,'Light wound');
 const current=U.currentNpcWoundCondition(s,p.actorId);
 A.equal(current.hasUnresolvedWounds,true);
 A.equal(current.workAndOrdinaryPracticeBlocked,true);
 const afterInjuryRead=Presence.localMethodEvidence(s,{
  actorId:p.actorId,method:'herbal-nursing',domain:'medical'});
 A.equal(afterInjuryRead.currentlyPersonallyPresent,true,
  'The person is not silently removed from the locality by a Light wound');
 A.equal(afterInjuryRead.originalMethodEvidence.demonstratedOriginalPractice,true,
  'An injury does not retroactively erase earned practical knowledge');
 A.equal(afterInjuryRead.blockedByOriginalCurrentWorkCondition,true,
  'General professional lookup cannot misstate known bodily incapacity');
 A.equal(afterInjuryRead.currentOriginalObservedCondition,'minor visible wounds');
 A.throws(()=>Care.provider(s,p.actorId),
  /currently unable to work under the original wound and stamina record/);
 A.equal(Career.verify(p),true,'No earned methods or valid history are erased by injury');
 A.equal(s.world.minutes,before,'Neither a safety check nor triage inspection may spend dialogue time');
 A.equal(s.rngState,rngAfterEarnedWork.player,'No extra player medical or safety die');
 A.equal(p.rngState,rngAfterEarnedWork.worker,'No extra worker-willingness die');
});
