'use strict';
// Named background professionals can now have independently scheduled,
// physically verifiable local duties. A public professional listing never
// itself means somebody is available for a personal conversation.
const Crypto=require('node:crypto'),Atlas=require('./atlas'),
 Engine=require('../engine.js'),Emergent=require('./emergent-people'),
 Kin=require('./origin-relatives');
const SOURCE='Independent local duty itinerary of an established named professional';
const hash=v=>Crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
function seed(w){
 return {version:1,rngState:((w.worldSeed^0x3bf416a5)>>>0)||0x12345678,
  period:-1,roster:{},history:[]};
}
function ensure(w){
 if(w.personPresence===undefined)w.personPresence=seed(w);
 const t=w.personPresence;
 if(t.version!==1||!Number.isInteger(t.period)||
  !t.roster||typeof t.roster!=='object'||!Array.isArray(t.history))
  throw Error('A persistent individual duty roster is required');
 return t;
}
function draw(t){
 let x=t.rngState>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
 t.rngState=(x>>>0)||0x12345678;
 return t.rngState/4294967296;
}
function locations(polity){
 return Object.keys(Engine.LOCATIONS).filter(loc=>
  Atlas.R[Atlas.LOCATION_REGION[loc]]?.polity===polity);
}
function plan(w,day){
 const t=ensure(w),period=Math.floor(day/30);
 if(t.period>=period)return t;
 if(!Number.isInteger(day)||day<0)throw Error('A genuine world day is necessary for person scheduling');
 const next={};
 for(const n of Object.values(w.notables||{})){
  const ins=w.institutions?.[n.institution],options=locations(n.polity);
  // A named person can only be placed at a real supported local game site
  // within their own polity, and only with a functioning employer.
  if(!n.id||!n.name||!options.length||!ins||
   ins.status!=='active'||n.injuryMonths>0)continue;
  // The scheduling decision belongs to an independent persistent world RNG.
  // Some professionals genuinely have no public-facing duty this period.
  if(draw(t)<.22)continue;
  let sites=options;
  if(n.profession==='civic representative'&&options.includes('crossing'))
   sites=['crossing'];
  const place=sites[Math.floor(draw(t)*sites.length)];
  const fromDay=day+1+Math.floor(draw(t)*8),
   throughDay=fromDay+2+Math.floor(draw(t)*5);
  const witness={source:SOURCE,actorId:'notable:'+n.id,
   npcId:'notable:'+n.id,name:n.name,profession:n.profession,
   polity:n.polity,institution:n.institution,
   location:place,scheduledAtDay:day,fromDay,throughDay};
  next[n.id]={...witness,hash:hash(witness)};
 }
 t.period=period;t.roster=next;
 t.history.push({period,scheduledDay:day,
  actualNamedAssignments:Object.keys(next).length,
  witnessHashes:Object.values(next).map(x=>x.hash)});
 if(t.history.length>24)t.history.shift();
 return t;
}
function verified(w,shift){
 if(!shift||shift.source!==SOURCE)return false;
 const n=w.notables?.[shift.npcId?.slice(8)];
 if(!n||shift.npcId!=='notable:'+n.id||
   shift.actorId!==shift.npcId||shift.name!==n.name||
   shift.polity!==n.polity||shift.profession!==n.profession||
   shift.institution!==n.institution||
   !Engine.LOCATIONS[shift.location]||
   Atlas.R[Atlas.LOCATION_REGION[shift.location]]?.polity!==n.polity||
   !Number.isInteger(shift.scheduledAtDay)||shift.scheduledAtDay<0||
   !Number.isInteger(shift.fromDay)||!Number.isInteger(shift.throughDay)||
   shift.fromDay<=shift.scheduledAtDay||
   shift.throughDay<shift.fromDay||shift.throughDay-shift.fromDay>6)return false;
 const {hash:seal,...body}=shift;
 return hash(body)===seal;
}
function identity(w,id){
 if(typeof id!=='string')return null;
 if(Object.hasOwn(Engine.NPCS,id)){
  const n=Engine.NPCS[id];
  return {id,name:n.name,actorId:'npc:'+id,
   location:n.location,profession:n.profession,
   goal:n.goal,topic:n.topic,source:'engine-local-npc'};
 }
 if(id.startsWith('emergent:')){
  const p=w.emergentPeople?.people?.[id.slice('emergent:'.length)];
  if(!Emergent.verify(w,p)||p.actorId!==id)return null;
  return {id,name:p.name,actorId:id,profession:p.profession,
   goal:p.purpose,topic:p.profession,polity:p.polity,
   source:'independently-generated-lived-person'};
 }
 if(id.startsWith('origin-kin:'))return Kin.identity(w,id);
 if(!id.startsWith('notable:'))return null;
 const n=w.notables?.[id.slice(8)];
 if(!n||id!=='notable:'+n.id)return null;
 return {id,name:n.name,actorId:id,profession:n.profession,
  goal:n.life?.goal||n.profession,topic:n.mentoring||n.profession,
  polity:n.polity,institution:n.institution,
  source:'independent-professional-roster'};
}
function resolve(w,id,location,day,minute){
 const n=identity(w,id),place=w.livedPlaces?.places?.[location];
 if(!n||!Number.isInteger(day)||
  !(Engine.LOCATIONS[location]||place&&require('./lived-places').verifyPlace(place)))return null;
 if(n.source==='engine-local-npc')
  return n.location===location?{...n,presence:null}:null;
 if(n.source==='seeded-independent-family-person'){
  const shift=Kin.presence(w,id,location,day);
  return shift?{...n,location,presence:shift}:null;
 }
 if(n.source==='independently-generated-lived-person'){
  const shift=Emergent.presence(w,id,location,day,minute);
  return shift?{...n,location,presence:shift}:null;
 }
 const shift=w.personPresence?.roster?.[id.slice(8)];
 if(!verified(w,shift)||shift.location!==location||
  day<shift.fromDay||day>shift.throughDay||
  w.institutions?.[n.institution]?.status!=='active')return null;
 return {...n,location,presence:structuredClone(shift)};
}
function proof(w,id,location,day,shift,minute){
 if(id in Engine.NPCS)return !shift&&
  Engine.NPCS[id].location===location;
 if(id?.startsWith('origin-kin:'))return !!(shift&&
  Kin.presence(w,id,location,day)?.hash===shift.hash);
 if(id?.startsWith('emergent:'))return !!(shift&&
  Emergent.presence(w,id,location,day,minute)?.hash===shift.hash);
 return !!(shift&&verified(w,shift)&&shift.npcId===id&&
  shift.location===location&&
  shift.fromDay<=day&&day<=shift.throughDay);
}
// A saved action uses the individual's actual signed attendance at its own
// minute, not the current schedule or the location of first Combat entry.
// A visitor's shift is derived from the original journey, never a second
// residence or invented assignment. Ordinary historical shift seals keep
// their original six-day source checks.
function historicalEmergentShift(person,shift,site,minute){
 if(!person||!shift||!Number.isInteger(minute)||minute<0)return false;
 const day=Math.floor(minute/1440),{hash:seal,...source}=shift;
 if(seal!==hash(source)||shift.actorId!==person.actorId||
  shift.originHash!==person.originHash||shift.location!==site||
  !Number.isInteger(shift.fromDay)||shift.fromDay>day||shift.throughDay<day||
  shift.throughDay-shift.fromDay!==5||shift.scheduledAtDay!==shift.fromDay)return false;
 const General=require('../rules/independent-person-travel');
 if(shift.source===General.ARRIVAL)
  return General.historicalArrivalPresence(person,shift,site,minute);
 const Aid=require('../rules/tactical-wild-patient-aid-journey');
 if(shift.source===Aid.ARRIVAL)
  return Aid.arrivalPresence(person,minute,site)?.hash===seal;
 const Journey=require('../rules/independent-sapient-terrestrial-journey');
 if(shift.source===Journey.VISITOR)
  return Journey.visitorPresence(person,minute,site)?.hash===seal;
 if(shift.source!==Emergent.SHIFT)return false;
 if(!person.originalSapientTerrestrialJourneys?.length)return true;
 const position=Journey.position(person,minute);
 if(position?.invalid||position?.inTransit)return false;
 if(!position?.arrived)return true;
 const home=person.originalSapientTerrestrialJourneys.find(x=>x.source.departed)?.source.from;
 return position.location===site&&site===home&&day>Math.floor(position.arrivalMinute/1440);
}
// The original static named physician has no emergent personal RNG ledger.
// A stable, source-salted independent *individual professional response*
// is replayable without hijacking the player's d20 or inventing a new person.
// Hearing an inquiry cannot be treated as accepting a wildlife case.
const WILD_PATIENT_PHYSICIAN='original-local-physician-independent-inquiry-response-v2';
function verifyWildPatientPhysicianResponse(w,q){
 const clinician=Engine.NPCS[q?.physicianId];
 if(!w||q?.origin!==WILD_PATIENT_PHYSICIAN||
  clinician?.location!=='academy'||
  clinician.profession!=='Origin-pattern physician'||
  q.physicianName!==clinician.name||
  q.originalSpecialty!==clinician.profession||
  q.worldSeed!==w.worldSeed||
  !/^[0-9a-f]{64}$/.test(q.requestSeal||'')||
  !/^[0-9a-f]{64}$/.test(q.originalArrivalSeal||'')||
  !Number.isInteger(q.minute)||q.minute<0||
  typeof q.willingToHearInquiry!=='boolean'||
  q.hasWildlifeEmergencyQualificationEstablished!==false||
  q.noTreatmentConsentResourcesTransportOrReferral!==true||
  q.clinicianChoiceType!=='only-willingness-to-hear-a-medical-inquiry')
  return false;
 const digest=hash({origin:WILD_PATIENT_PHYSICIAN,
  worldSeed:w.worldSeed,physicianId:q.physicianId,
  doctorSpecialty:clinician.profession,requestSeal:q.requestSeal,
  originalArrivalSeal:q.originalArrivalSeal,minute:q.minute});
 const draw=parseInt(digest.slice(0,8),16)/4294967296;
 return q.individualChoiceDigest===digest&&
  q.willingToHearInquiry===(draw<.63);
}
function considerWildPatientPhysicianInquiry(w,physicianId,requestSeal,originalArrivalSeal,minute){
 const doctor=Engine.NPCS[physicianId];
 if(!doctor||doctor.location!=='academy'||
  doctor.profession!=='Origin-pattern physician'||
  !/^[0-9a-f]{64}$/.test(requestSeal||'')||
  !/^[0-9a-f]{64}$/.test(originalArrivalSeal||'')||
  !Number.isInteger(minute)||minute<0||!Number.isInteger(w?.worldSeed))
  throw Error('A real original named physician, arrived individual and request source are necessary');
 const digest=hash({origin:WILD_PATIENT_PHYSICIAN,
  worldSeed:w.worldSeed,physicianId,
  doctorSpecialty:doctor.profession,requestSeal,
  originalArrivalSeal,minute});
 const source={origin:WILD_PATIENT_PHYSICIAN,physicianId,
  physicianName:doctor.name,originalSpecialty:doctor.profession,
  worldSeed:w.worldSeed,requestSeal,originalArrivalSeal,minute,
  clinicianChoiceType:'only-willingness-to-hear-a-medical-inquiry',
  individualChoiceDigest:digest,
  willingToHearInquiry:parseInt(digest.slice(0,8),16)/4294967296<.63,
  hasWildlifeEmergencyQualificationEstablished:false,
  noTreatmentConsentResourcesTransportOrReferral:true};
 if(!verifyWildPatientPhysicianResponse(w,source))
  throw Error('Original physician willingness cannot replay');
 return {willingToHearInquiry:source.willingToHearInquiry,source};
}

// GM-private, site-agnostic professional evidence. This never authors a
// person, profession, appointment, availability to help, conversation or
// licensed treatment; it only inspects an existing person's original work.
// The GM decides ordinary dialogue and willingness from the lived context.
function localMethodEvidence(s,{actorId,method,domain=null}={}){
 if(s?.mechanicsVersion!==2||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  typeof method!=='string'||typeof domain!=='string'&&domain!==null)
  throw Error('An original person, open career method and real world are required');
 const w=require('./simulation').peek(s),p=w?.emergentPeople?.
  people?.[actorId.slice('emergent:'.length)],
  site=s.world?.location,at=s.world?.minutes??-1,
  day=Math.floor(at/1440),minute=at%1440,
  present=p&&resolve(w,actorId,site,day,minute);
 if(!p||!Emergent.verify(w,p)||p.actorId!==actorId||
  !present?.presence||present.location!==site)
  return {privateToGM:true,currentlyPersonallyPresent:false,
   noRemoteWorkEvidenceOrPersonnelDisclosure:true,
   noAutomaticDialogueConsentOrSkill:true};
 const evidence=require('./person-careers').methodEvidence(p,{
  method,domain,day}),
  body=require('../rules/unified').currentNpcWoundCondition(s,actorId),
  blocked=p.status!=='active'||body?.workAndOrdinaryPracticeBlocked===true;
 // Source-verified presence and earned work are distinct from actual current
 // bodily capacity. Unknown/unlinked anatomy must not become free fitness.
 return {privateToGM:true,currentlyPersonallyPresent:true,actorId,
  actualOriginalPresenceSeal:present.presence.hash,
  originalMethodEvidence:evidence,
  blockedByOriginalCurrentWorkCondition:blocked,
  currentOriginalObservedCondition:body?.observed?.condition??null,
  unlinkedPhysicalCapacityNotAssumed:body===null,
  noAutomaticDecisionToHelpOrAcceptWork:true,
  noLicenceServiceContractOrMedicalEffectInferred:true};
}
// Exact original method + independently issued attestation at a real local
// place. Reuses existing Career evidence and the same local presence/condition
// read for ANY professional domain: medicine, construction, craft or research.
// This never authors a new medical procedure, licence, contract or agreement.
// Absent people yield no remote private evidence; unlinked bodies remain unknown.
function localScopedMethodEvidence(s,{actorId,method,domain,attestationId}={}){
 if(s?.mechanicsVersion!==2||typeof domain!=='string'||
  !domain.trim()||typeof method!=='string'||!method.trim()||
  typeof attestationId!=='string'||
  !/^[a-z][a-z0-9_-]{5,69}$/.test(attestationId))
  throw Error('A real original local method and exact independent attestation are required');
 const local=localMethodEvidence(s,{actorId,method,domain});
 if(!local.currentlyPersonallyPresent)return local;
 const w=require('./simulation').peek(s),
  p=w.emergentPeople.people[actorId.slice('emergent:'.length)],
  scoped=require('./person-careers').scopedMethodEvidence(p,{
   method,domain,attestationId,day:Math.floor(s.world.minutes/1440)});
 return {...local,originalScopedMethodEvidence:scoped,
  originalLocalEvidenceAvailable:scoped.demonstratedExactMethod&&
   scoped.independentlyAttestedExactMethod,
  noIndependentAgreementOrActualWorkResult:true,
  noInferredPatientOrMaterialCompatibility:true,
  noLegalLicenceOrClinicalOutcomeGranted:true};
}
function localStatus(s,w){
 const day=Math.floor(s.world.minutes/1440),location=s.world.location;
 // The already-established local conversation shift for authored daytime
 // professionals is 08:00–18:00. A map pin is not proof that a registrar,
 // anatomist or physician is physically available at midnight.
 const minute=s.world.minutes%1440,ordinaryDayShift=minute>=8*60&&minute<18*60;
 const native=ordinaryDayShift?Object.keys(Engine.NPCS).filter(id=>
  Engine.NPCS[id].location===location):[];
 const visiting=Object.keys(w.personPresence?.roster||{}).map(id=>
  'notable:'+id).filter(id=>resolve(w,id,location,day));
 const kin=ordinaryDayShift?Object.values(w.originKin?.people||{})
  .map(p=>p.actorId).filter(id=>resolve(w,id,location,day)):[];
 const localResidents=require('./settlement-foundations').localPeople(s,w);
 const created=Object.values(w.emergentPeople?.people||{})
  .map(p=>p.actorId).filter(id=>resolve(w,id,location,day,minute));
 return {location,day:day+1,
  people:[...native,...visiting,...kin,...created].map(id=>{
   const n=resolve(w,id,location,day,minute);
   return {npcId:id,name:n.name,profession:n.profession,
    actuallyPresent:true,meetingIsNotAssent:true};
  }).concat(localResidents),
  note:'Only people established at this actual scene appear. Public fame, a family name or a remote professional directory does not establish physical presence or permission to join.'};
}
module.exports={SOURCE,EMERGENT_SOURCE:Emergent.SHIFT,hash,seed,ensure,plan,verified,identity,resolve,proof,historicalEmergentShift,localMethodEvidence,localScopedMethodEvidence,localStatus,considerWildPatientPhysicianInquiry,verifyWildPatientPhysicianResponse};
