'use strict';
// Genuine original GM person + engine animal + paid search + two independent
// social choices on an isolated v2 candidate. The prior combat wound itself
// is a CONTROLLED test precondition, not a claimed earned field attack.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 N=require('../scripts/new-campaign'),E=require('../engine'),
 Opening=require('../scripts/gm-campaign-opening'),
 People=require('../world/emergent-people'),
 Realm=require('../world/simulation'),
 Presence=require('../world/person-presence'),
 Wild=require('../world/wild-lives'),U=require('../rules/unified'),
 C=require('../rules/core'),Combat=require('../rules/combat'),
 World=require('../rules/world'),
 Report=require('../rules/tactical-wild-patient-report'),
 Support=require('../rules/tactical-wild-patient-support'),
 Aid=require('../rules/tactical-wild-patient-aid-journey'),
 Continuation=require('../rules/tactical-wild-patient-aid-continuation'),
 ClinicContact=require('../rules/tactical-wild-patient-clinician-inquiry'),
 FieldContact=require('../rules/tactical-wild-patient-field-contact'),
 Career=require('../world/person-careers'),
 LivedPlaces=require('../world/lived-places'),Travel=require('../rules/travel-shared-original-law');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fullWitness='Ronan Fenwell crosses the woodland footpath carrying a worn satchel and pauses beside the dry copperwood stumps.';
const fieldWitness='Tera Fenwatch is working openly at the Lumenfall Annex field observation records desk and makes no promises about animal treatment.';
const fieldIdentity={name:'Tera Fenwatch',
 profession:'Noncontact wildlife field observer',
 purpose:'Keep sound records of personally witnessed wild animals without touching or pretending to diagnose them.',
 personality:'Careful with unproven requests, independently deciding whether to share only source-known field facts.',
 background:'Has ordinary observational experience but no assumed emergency veterinary licence or patient handling capacity.',
 witness:fieldWitness};
const identity={name:'Ronan Fenwell',
 profession:'Seasonal woodland path tender',
 purpose:'Keep the familiar woodland path accessible for neighbours and animals when practical work is available.',
 personality:'Talks quickly about details he has actually seen but will not promise to take charge of a stranger.',
 background:'Has done ordinary seasonal path clearing and watches the local coppice without specialist medical training.',
 witness:fullWitness};
let success=null,deepSuccess=null,fieldSuccess=null,attempts=0,foundSearches=0;
for(let seed=980101;seed<980501&&!fieldSuccess;seed++){
 const atAcademy=seed>=980262;
 const s=N.createIsolatedCandidate({seed,slug:'p4_true_patient_'+seed,
  mode:'guided',age:18,path:'undecided',
  startLocation:atAcademy?'academy':'forest'}).state;
 Opening.apply(s,{locationId:atAcademy?'academy':'forest',
  scene:atAcademy?fieldWitness+
   ' The clinic and field records desk are present but provide no animal welfare service by themselves.':
   fullWitness+' The footpath is open and no creature has yet been located by either person.',
  focus:atAcademy?'Meet an independent record keeper':'Walk the original forest path',
  weather:'Clear cool woodland air',hour:9,minute:0});
 // CONTROLLED original precondition: the player first physically witnesses
 // an individual at the ACTUAL Academy, rather than demanding a synthetic
 // local worker from a region with no real ecological/economic demand.
 // They earn their noncontact original career method through real work rolls.
 // The player then follows TWO real 75-minute sealed original GM routes to the forest;
 // no GM person is invented remotely or teleported to the injury site.
 let responderId=null;
 if(atAcademy){
  const joinedField=People.registerGM(s,fieldIdentity),
   base=Realm.peek(s),
   worker=base.emergentPeople.people[joinedField.npcId.slice(9)];
  Career.authorDuty(base,worker,{
   id:'sourced_wildlife_field_record',role:'Noncontact wildlife field observer and routine record keeper',
   method:Career.WILD_PATIENT_FIELD_METHOD,domain:'medical',effect:null,
   goal:'Record visible signs of wildlife distress without approach, treatment or implied consent',
   institutionId:null,day:0,
   witness:'The currently witnessed original fieldworker has a legitimate sourced noncontact wildlife observation duty.'
  });
  for(let i=0;i<20;i++){
   Career.work(base,worker,0);
   if(Career.wildPatientFieldPractice(worker,{day:0})
     .provenNoncontactWildlifeFieldPractice)break;
  }
  const officer=Object.values(base.notables||{}).find(n=>
   n.polity===worker.polity&&base.institutions[n.institution]?.status==='active');
  if(Career.wildPatientFieldPractice(worker,{day:0})
     .provenNoncontactWildlifeFieldPractice&&officer){
   Career.issueAttestation(base,worker,{
    id:'patient_chain_field_scope',issuerId:officer.institution,
    witnessId:officer.id,method:Career.WILD_PATIENT_FIELD_METHOD,
    scope:'Proven noncontact wildlife observations only; no emergency treatment, transport or clinical responsibility.',
    day:0,expiresDay:3,
    witness:'An original named institution-affiliated person attests this independent successful noncontact wildlife work.'
   });
   if(Presence.resolve(base,worker.actorId,'academy',0,9*60)?.presence)
    responderId=worker.actorId;
  }
  const firstTrip=s.world.minutes,originalPlayerStamina=s.player.stamina;
  A.ok(E.LOCATIONS.academy.exits.includes('crossing'));
  A.ok(E.LOCATIONS.crossing.exits.includes('forest'));
  const toCrossing=LivedPlaces.travel(s,{
   destinationId:'crossing',minutes:Travel.legSpec('crossing').minutes,
   journey:'The GM has already witnessed the real settled road and resolved ordinary hazards between Lumenfall Annex and Morrowfen Crossing.',
   uncontested:true
  });
  A.equal(toCrossing.arrived,true);
  const toForest=LivedPlaces.travel(s,{
   destinationId:'forest',minutes:Travel.legSpec('forest').minutes,
   journey:'The GM has already witnessed a real safe crossing of the existing woodland path from Morrowfen Crossing to Copperwood Verge.',
   uncontested:true
  });
  A.equal(toForest.arrived,true);
  A.equal(s.world.location,'forest');
  A.equal(s.world.minutes-firstTrip,150);
  // The ORIGINAL GM journey owner advances real time and seals both
  // actual linked routes; it does not separately charge combat Stamina.
  // Never assert that an unimplemented v2 player-cost adapter has charged it.
  A.equal(s.player.stamina,originalPlayerStamina);
  // A fresh in-world GM observation after real travel, not a second opening
  // nor a remote creation of a local Ronan at the Academy.
  s.chatRuntime.scene=fullWitness+
   ' The original woodland footpath is now actually visible nearby.';
  C.event(s,'story',s.chatRuntime.scene,{
   origin:'gm-actually-witnessed-current-local-scene-v2',
   location:'forest',worldMinute:s.world.minutes,
   noInferredWildlifeOrNPCConsent:true});
 }
 const joined=People.registerGM(s,identity),personId=joined.npcId,
  world=Realm.peek(s),person=world.emergentPeople.people[personId.slice(9)];
 A.equal(People.verify(world,person),true);
 A.equal(People.patientResponseStyle(person),'individual');
 A.ok(Presence.resolve(world,personId,'forest',0,s.world.minutes)?.presence,
  'A genuinely sourced independent person is present before wildlife search');
 // A GM-known occupation does not establish age or healthy anatomy.
 // A separate, typed, personally witnessed adult/unarmed/uninjured source
 // is the actual original physical owner before the encounter begins.
 const originalPhysicalWitness='The adult '+person.name+
  ' stands on the same woodland path uninjured, unarmed and unarmoured; nothing about medical training is established.';
 C.event(s,'story',originalPhysicalWitness,{
  origin:'gm-witnessed-original-human-physical-baseline-v1',
  actorId:personId,actuallyEstablishedAdult:true,
  actuallyEstablishedUninjured:true,actuallyEstablishedUnarmed:true,
  actuallyEstablishedUnarmoured:true,
  individualOriginHash:person.originHash,
  foundationSeal:person.mechanicalFoundation.seal,
  originalShiftHash:person.shift.hash,location:'forest',
  worldMinute:s.world.minutes});
 let linked;
 try{linked=U.linkWitnessedHuman(s,{npcId:personId,witness:originalPhysicalWitness});}
 catch(error){
  // True original generated adults whose existing constitution cannot
  // form a legal wound-body baseline are not given a substitute body.
  if(/original human stamina formula has no legal baseline/.test(error.message))continue;
  throw error;
 }
 A.equal(linked.created,true);
 A.equal(s.table.combatants['npc_'+person.id].npcOrigin.originalTypedWitnessAdult,true);
 // Some actually recorded baseline bodies cannot afford this real linked
 // 4-Stamina trip. They are not compelled or silently given extra strength.
 if(s.table.combatants['npc_'+person.id].stamina<4)continue;
 // Strong Survival aptitude is a clearly controlled test-only capability,
 // not a free award earned during this encounter.
 s.player.attributes.wis=25;s.player.skills.survival.rank=5;
 const beforeEncounter=s.world.minutes,first=E.exploreIsolatedCandidate(s);
 World.finalizeTime(s,beforeEncounter);U.sync(s,{source:'legacy'});
 if(!first.ok||!s.encounter||s.encounter.threat)continue;
 const b=s.beasts[s.encounter.beastId];
 if(E.SPECIES[b.species]?.intelligence==='sapient')continue;
 // Source-confirm the individual and then allow genuine ecological withdrawal.
 const watched=Wild.watch(s);
 if(!watched.watched)continue;
 // The original animal range is now source-replayed after genuine
 // self-chosen repositioning; do not skip or overwrite such movement.
 if(watched.observedAction==='reposition')
  A.equal(Wild.currentVerifiedWild(s,b.id),true);
 if(s.encounter)Wild.giveSpace(s);
 if(s.encounter)continue; // Never clear a real live encounter by fixture fiat.
 if(b.location!=='forest'||!b.individualLife?.witnessed?.length)continue;
 attempts++;
 // Original individual's earlier injury is deliberately pre-established
 // in this controlled disposable fixture, not fabricated as a new player hit.
 b.sapience=1;
 const vessel=U.ensureBeast(s,{beastId:b.id,toughness:5,defense:12,
  vigor:0,will:0,stamina:8,boxes:[3,2,1],offM:0,durM:0,sapience:1});
 const patient=s.table.combatants[vessel.id];
 // Exercise the ORIGINAL wound owner; the nonlethal contact magnitude is a
 // controlled prior-incident precondition, not evidence of a new battle.
 const wound=Combat.harm(s,patient,4,{nonlethal:true});
 if(patient.status!=='knocked_out'&&patient.status!=='incapacitated')continue;
 if(patient.status==='incapacitated')continue; // nonlethal source required
 const originalWounds=[...patient.wounds],patientStatus=patient.status,
  beastIndividualRng=b.individualLife.rngState;
 const beforeSearch=s.world.minutes,firstCheckRng=s.rngState,
  tracked=Wild.track(s,{beastId:b.id});
 A.equal(tracked.searched,true);
 A.equal(tracked.minutes,Wild.TRACK_MINUTES);
 A.equal(s.world.minutes-beforeSearch,Wild.TRACK_MINUTES);
 A.notEqual(s.rngState,firstCheckRng,'Actual player search used the original one d20');
 if(!tracked.found||!tracked.patientSighting)continue;
 foundSearches++;
 A.equal(s.encounter.patientOnly,true);
 A.equal(b.individualLife.rngState,beastIndividualRng,
  'An unconscious animal cannot be rolled into a new encounter choice');
 A.equal(Wild.currentVerifiedWild(s,b.id),true);
 const patientSeal=s.encounter.patientWitnessSeal,searchBefore=s.world.minutes;
 C.event(s,'story','I found the same unconscious wild animal by the old path. Ronan, can you hear me describe where it lies?',{
  origin:Report.WITNESS,personId,beastId:b.id,site:'forest',
  patientWitnessSeal:patientSeal,worldMinute:searchBefore,
  actualAudibleDirectSpeech:true,actuallySharedMeaning:true,
  noUnwitnessedAidOrAgreement:true});
 const priorPlayerRng=s.rngState,priorPersonRng=person.rngState;
 const heard=Report.report(s,{personId,witnessIndex:s.log.length-1});
 A.equal(heard.reported,true);
 A.equal(s.world.minutes,searchBefore+2);
 A.equal(s.rngState,priorPlayerRng);
 A.notEqual(person.rngState,priorPersonRng);
 A.equal(Report.status(s).reports.length,1);
 const reported=s.encounter.patientReports[personId];
 A.equal(Report.verifyArchived(s,reported,personId,patientSeal),true);
 C.event(s,'story','Ronan, would you be willing to look for a qualified person nearby who could advise what help is safe?',{
  origin:Support.WITNESS,personId,beastId:b.id,site:'forest',
  patientWitnessSeal:patientSeal,originalReportSeal:reported.seal,
  worldMinute:s.world.minutes,directRequestAudiblyHeard:true,
  actualPracticalHelpAsked:true,noAssumedProviderOrPatientMovement:true});
 const beforeChoice=s.world.minutes,reportedPersonRng=person.rngState,
  offered=Support.request(s,{personId,witnessIndex:s.log.length-1});
 A.equal(offered.requested,true);
 A.equal(s.world.minutes,beforeChoice+2);
 A.notEqual(person.rngState,reportedPersonRng);
 A.equal(s.rngState,priorPlayerRng,'Second NPC choice cannot reuse the search die');
 A.deepEqual(patient.wounds,originalWounds);
 A.equal(patient.status,patientStatus);
 A.equal(s.encounter.patientWitnessSeal,patientSeal);
 A.equal(Support.status(s).requests.length,1);
 const response=s.encounter.patientSupportRequests[personId];
 A.equal(Support.verifyArchived(s,response,personId,patientSeal),true);
 A.equal(Support.status(s).requests[0].willingToSeekAssistance,
  offered.willingToSeekAssistance);
 A.equal(offered.noGuaranteedReferralJourneyMedicalCareOrBeastConsent,true);
 const repeatedTime=s.world.minutes,repeatedPersonRng=person.rngState,
  repeated=Support.request(s,{personId,witnessIndex:s.log.length-1});
 A.equal(repeated.repeated,true);
 A.equal(s.world.minutes,repeatedTime);
 A.equal(person.rngState,repeatedPersonRng);

 // This person is free to change their mind at the actual departure.
 // No GM-picked outcome or simulated player movement is permitted.
 if(!offered.willingToSeekAssistance)continue;
 const departWitness='The original woodland path is passable, and '+person.name+
  ' has a real choice whether to leave for the existing infirmary at Morrowfen Crossing.';
 C.event(s,'story',departWitness,{
  origin:Aid.WITNESS,personId,beastId:b.id,site:'forest',
  patientWitnessSeal:patientSeal,originalSupportSeal:response.seal,
  worldMinute:s.world.minutes,actualLocallyWitnessedDepartureOpportunity:true,
  noForcedJourneyOrRescue:true});
 const bodyBefore=s.table.combatants['npc_'+person.id].stamina,
  firstMinute=s.world.minutes,originalPlayerLocation=s.world.location,
  firstSearchRng=s.rngState,priorPatientBody=JSON.stringify(patient);
 const embarked=Aid.depart(s,{personId,witnessIndex:s.log.length-1});
 A.equal(embarked.attempted,true);
 A.equal(s.world.minutes,firstMinute,'The NPC departs now; the player does not automatically wait');
 A.equal(s.world.location,originalPlayerLocation);
 A.equal(s.rngState,firstSearchRng);
 A.equal(JSON.stringify(s.table.combatants['beast:'+b.id]),priorPatientBody);
 A.equal(Aid.status(s,{personId}).knownPersonallyWitnessedAidJourneys.length,1);
 const actual=Realm.peek(s).emergentPeople.people[personId.slice(9)];
 A.equal(Aid.verify(s,actual),true);
 const originalAidRng=actual.rngState;
 const same=Aid.depart(s,{personId,witnessIndex:s.log.length-1});
 A.equal(same.repeated,true);
 A.equal(actual.rngState,originalAidRng);
 if(!embarked.departed)continue;
 A.equal(embarked.routeFirstLegDestination,'crossing');
 A.equal(embarked.routeMinutes,75);
 A.equal(embarked.staminaPaidByIndividual,4);
 A.equal(s.table.combatants['npc_'+person.id].stamina,bodyBefore-4);
 A.equal(Aid.position(actual,firstMinute).inTransit,true);
 A.equal(Presence.resolve(Realm.peek(s),personId,'forest',
  Math.floor(firstMinute/1440),firstMinute%1440),null);
 A.equal(Presence.resolve(Realm.peek(s),personId,'crossing',
  Math.floor(firstMinute/1440),firstMinute%1440),null);
 // The test advances the original world clock as a controlled source-owned
 // fixture interval, not a free player action or an automatic rescue.
 const beforeArrival=s.world.minutes;
 E.advance(s,75);World.finalizeTime(s,beforeArrival);
 const at=s.world.minutes,visiting=Presence.resolve(Realm.peek(s),personId,
  'crossing',Math.floor(at/1440),at%1440);
 A.equal(Aid.position(actual,at).arrived,true);
 A.equal(visiting?.presence?.source,Aid.ARRIVAL);
 A.equal(Presence.historicalEmergentShift(actual,visiting.presence,'crossing',at),true);
 A.equal(Presence.resolve(Realm.peek(s),personId,'forest',
  Math.floor(at/1440),at%1440),null);
 A.equal(Aid.status(s,{personId}).knownPersonallyWitnessedAidJourneys[0]
  .currentlyPersonallyObservedAtDestination,false,
  'Player still at patient site has no live remote report of NPC arrival');
 const forged=structuredClone(s),pForged=forged.table.realm.emergentPeople.people[personId.slice(9)];
 pForged.originalWildPatientAidJourneys[0].source.independentChoice.departed=false;
 pForged.originalWildPatientAidJourneys[0].seal=
  hash(pForged.originalWildPatientAidJourneys[0].source);
 A.equal(Aid.structure(pForged),false,'Resealed altered agency cannot rewrite actual journey');
 const noResponderAssigned=true;

 const corrupt=structuredClone(s),bad=corrupt.encounter.patientSupportRequests[personId];
 bad.source.independentChoice.willingToSeekAssistance=
  !bad.source.independentChoice.willingToSeekAssistance;
 bad.seal=hash(bad.source); // Even an internally resealed forgery fails.
 A.throws(()=>Support.status(corrupt),/original heard-report or person source/);
 const falseCopy=structuredClone(s);
 falseCopy.encounter.patientSupportRequests[personId].source.originalReportSeal='0'.repeat(64);
 A.throws(()=>Support.status(falseCopy),/original heard-report or person source/);
 success={seed,wildSpecies:b.species,patientId:b.id,personId,
  firstLegMinutes:75,independentlyDeparted:true,
  originalNpcStaminaPaid:4,arrivalOnlyAfterWorldClock:true,
  originalPresenceReplayed:true,resealedDepartureForgeryRejected:true,
  noMedicalProviderOrPatientMove:true,
  searchMinutes:Wild.TRACK_MINUTES,conversationMinutes:4,
  originalSearchCheck:true,woundBodyUnchanged:true,
  independentlyChosenSupport:offered.willingToSeekAssistance,
  repeatNoReroll:true,resealedForgeryRejected:true};
 // A source-generated adult with at least 8 original Stamina may choose
 // two real paid original linked legs. Unfit people are never strengthened.
 if(bodyBefore>=8){
  const eligible=Continuation.eligibility(s,personId);
  A.equal(eligible.eligible,true,JSON.stringify(eligible));
  A.equal(eligible.nextLinkedSite,'academy');
  A.equal(eligible.originalHumanStaminaCost,4);
  const beforeNext=s.world.minutes,originalRng=actual.rngState,
   beforeBody=s.table.combatants['npc_'+person.id].stamina,
   beforeCreature=JSON.stringify(s.table.combatants['beast:'+b.id]);
  const next=Continuation.continueJourney(s,{personId});
  const nextPerson=Realm.peek(s).emergentPeople.people[personId.slice(9)];
  A.ok(nextPerson.originalWildPatientAidContinuation,'The original person ledger must persist the decision');
  A.equal(next.independentFreshDecision,true);
  A.equal(s.world.minutes,beforeNext);
  A.equal(s.world.location,'forest');
  A.equal(s.rngState,firstSearchRng);
  A.notEqual(nextPerson.rngState,originalRng);
  A.equal(JSON.stringify(s.table.combatants['beast:'+b.id]),beforeCreature);
  A.equal(Continuation.verify(s,nextPerson),true);
  const already=Continuation.continueJourney(s,{personId});
  A.equal(already.repeated,true);
  A.equal(s.world.minutes,beforeNext);
  if(next.departed){
   A.equal(next.nextRoute,'academy');
   A.equal(next.travelMinutes,75);
   A.equal(next.independentlyPaidStamina,4);
   A.equal(s.table.combatants['npc_'+person.id].stamina,beforeBody-4);
   A.equal(Aid.position(nextPerson,beforeNext).inTransit,true);
   A.equal(Presence.resolve(Realm.peek(s),personId,'crossing',
    Math.floor(beforeNext/1440),beforeNext%1440),null);
   A.equal(Presence.resolve(Realm.peek(s),personId,'academy',
    Math.floor(beforeNext/1440),beforeNext%1440),null);
   E.advance(s,75);World.finalizeTime(s,beforeNext);
   const end=s.world.minutes,arrived=Presence.resolve(Realm.peek(s),
    personId,'academy',Math.floor(end/1440),end%1440);
   A.equal(Aid.position(nextPerson,end).arrived,true);
   A.equal(arrived?.presence?.source,Aid.ARRIVAL);
   A.equal(Presence.historicalEmergentShift(nextPerson,arrived.presence,'academy',end),true);
   const doctor=Presence.resolve(Realm.peek(s),'vale','academy',
    Math.floor(end/1440),end%1440);
   A.equal(doctor?.profession,'Origin-pattern physician');
   A.equal(Aid.status(s,{personId}).knownPersonallyWitnessedAidJourneys[0]
    .currentlyPersonallyObservedAtDestination,false);
   A.equal(JSON.stringify(s.table.combatants['beast:'+b.id]),beforeCreature);
   const fake=structuredClone(s),person2=fake.table.realm.emergentPeople.people[personId.slice(9)];
   person2.originalWildPatientAidContinuation.source.independentChoice.departed=false;
   person2.originalWildPatientAidContinuation.seal=
    hash(person2.originalWildPatientAidContinuation.source);
   A.equal(Continuation.structure(person2),false);
   // The physician is real but has not yet agreed even to hear this
   // request, still less to treat a wild non-sapient patient's wounds.
   const gate=ClinicContact.readiness(s,personId);
   A.equal(gate.canInquire,true,JSON.stringify(gate));
   A.equal(gate.actualDoctorId,'vale');
   A.equal(gate.originalConversationMinutes,12);
   const lastPlayerMinute=s.world.minutes,
    lastPatientBody=JSON.stringify(s.table.combatants['beast:'+b.id]);
   const inquiry=ClinicContact.inquire(s,{personId});
   A.equal(inquiry.started,true);
   A.equal(inquiry.resultNotYetEarned,true);
   A.equal(s.world.minutes,lastPlayerMinute);
   A.equal(s.world.location,'forest');
   A.equal(ClinicContact.status(s,{personId}).conversationCompleted,false);
   A.equal(ClinicContact.status(s,{personId}).physicianIndependentlyWillingToHearInquiry,undefined);
   const requestPerson=Realm.peek(s).emergentPeople.people[personId.slice(9)],
    recorded=requestPerson.originalWildPatientPhysicianInquiry;
   A.equal(ClinicContact.verify(s,requestPerson),true);
   A.equal(ClinicContact.inquire(s,{personId}).repeated,true);
   E.advance(s,12);World.finalizeTime(s,lastPlayerMinute);
   A.equal(ClinicContact.status(s,{personId}).conversationCompleted,true);
   A.equal(typeof ClinicContact.status(s,{personId})
    .physicianIndependentlyWillingToHearInquiry,'boolean');
   A.equal(JSON.stringify(s.table.combatants['beast:'+b.id]),lastPatientBody);
   A.equal(s.world.location,'forest');
   A.equal(ClinicContact.verify(s,Realm.peek(s).emergentPeople.people[personId.slice(9)]),true);
   // No originally trained person was ever inserted by position/name fiat:
   // a separately living original academy worker can be asked ONLY when
   // the real career, locally signed attendance and now-matured physician
   // inquiry all independently hold. No veterinary service is invented.
   if(responderId){
    const gate=FieldContact.eligibility(s,personId,responderId);
    if(gate.eligible){
     const noScope=structuredClone(s),
      originalResponder=noScope.table.realm.emergentPeople.people[responderId.slice(9)];
     // A missing practical attestation cannot be replaced by the person's
     // medical-looking title or their past positive unlicensed work.
     originalResponder.career.attestations=[];
     A.equal(FieldContact.eligibility(noScope,personId,responderId).eligible,false);
     A.equal(FieldContact.eligibility(noScope,personId,responderId).reason,
      'no-original-earned-scoped-noncontact-field-practice');
     A.throws(()=>FieldContact.contact(noScope,{personId,responderId}),
      /no-original-earned-scoped-noncontact-field-practice/);
     const noRecipient=structuredClone(s);
     const now=noRecipient.world.minutes;
     A.equal(FieldContact.eligibility(noRecipient,personId,'emergent:person_999').eligible,false);
     A.equal(noRecipient.world.minutes,now);

     const beforeContact=s.world.minutes,originalPatientBody=
      JSON.stringify(s.table.combatants['beast:'+b.id]),
      originalPlayerRng=s.rngState;
     const resp=FieldContact.contact(s,{personId,responderId});
     A.equal(resp.requested,true);
     A.equal(resp.originalConversationMinutes,6);
     A.equal(s.world.minutes,beforeContact);
     A.equal(s.rngState,originalPlayerRng);
     A.equal(s.world.location,'forest');
     A.equal(FieldContact.status(s,{personId}).conversationCompleted,false);
     const freshVolunteer=Realm.peek(s).emergentPeople.people[personId.slice(9)];
     A.equal(FieldContact.verify(s,personId),true);
     A.equal(FieldContact.contact(s,{personId,responderId}).repeated,true);
     A.throws(()=>FieldContact.contact(s,{personId,
      responderId:'emergent:person_999'}),
      /cannot be reassigned to another person or rerolled/);
     E.advance(s,6);World.finalizeTime(s,beforeContact);
     const matured=FieldContact.status(s,{personId});
     A.equal(matured.conversationCompleted,true);
     A.equal(typeof matured.independentlyWillingToShareNoncontactObservations,'boolean');
     A.equal(JSON.stringify(s.table.combatants['beast:'+b.id]),originalPatientBody);
     A.equal(s.world.location,'forest');
     const altered=structuredClone(s),badVolunteer=
      altered.table.realm.emergentPeople.people[personId.slice(9)],
      bad=badVolunteer.originalWildPatientFieldContact;
     bad.source.independentResponse.willingToShareObservations=
      !bad.source.independentResponse.willingToShareObservations;
     bad.seal=hash(bad.source);
     A.equal(FieldContact.verify(altered,personId),false);
     A.equal(People.verify(Realm.peek(altered),badVolunteer),false);
     fieldSuccess={seed,personId,responderId,originalTwoLegPatient:true,
      actualFieldExpertEarnedAndPresent:true,
      independentVolunteerTwoLegStaminaPaid:8,
      noncontactInquiryMinutes:6,patientUnmoved:true,
      actualIndependentRefusalOrLimitedReply:true,
      forgedAnswerRejected:true,noVeterinaryRescueImplied:true};
    }
   }
   const corruptDoctor=structuredClone(s),
    forgedPerson=corruptDoctor.table.realm.emergentPeople.people[personId.slice(9)];
   forgedPerson.originalWildPatientPhysicianInquiry.source.professionalChoice
    .willingToHearInquiry=!recorded.source.professionalChoice.willingToHearInquiry;
   forgedPerson.originalWildPatientPhysicianInquiry.seal=
    hash(forgedPerson.originalWildPatientPhysicianInquiry.source);
   A.equal(ClinicContact.verify(corruptDoctor,forgedPerson),false);
   A.equal(People.verify(Realm.peek(corruptDoctor),forgedPerson),false,
    'The original individual source must reject even resealed false physician consent');
   deepSuccess={seed,secondLegActuallyChosen:true,secondLegMinutes:75,
    destination:'academy',physicianOnTrueDaytimeShift:true,
    originalHumanStaminaPaid:8,
    patientNeverRelocated:true,doesNotAssignRescue:true,
    laterOriginalPresenceActuallyVerified:true,
    physicianOriginalInquiryActuallyCompleted:true,
    actualInquiryMinutes:12,physicianReplySourceVerified:true,
    noWildlifeCaseAcceptanceOrTreatment:true};
  }
 }
}
A.ok(success,'The original independent wildlife search, real source-linked GM adult and real delayed aid-seeking departure must complete without guaranteeing a responder');
A.ok(deepSuccess,'The SAME original independently generated patient chain must reach a second self-chosen real 4-Stamina route without increasing human capability or assigning a physician');
A.ok(fieldSuccess,'An original separately proven independent field practitioner must be locally present and may decide a six-minute noncontact inquiry in the authentic injured-wildlife patient chain');
console.log('P4 full patient-to-real-field-practitioner conversation PASS:',JSON.stringify(fieldSuccess));
console.log('P4 two-stage independent aid journey PASS:',JSON.stringify(deepSuccess));
console.log('P4 original person and injured-wildlife search/report/support integrated source PASS:',
 JSON.stringify({...success,qualifiedWorlds:attempts,paidSearchVictories:foundSearches,
  controlledEarlierWoundExplicit:true,notARealRescue:true}));
