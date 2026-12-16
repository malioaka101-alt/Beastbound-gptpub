'use strict';
// Foundation-first, reusable causal individual creation and lived experience.
// These are newly emerging *individual agents*, not a simulated census.
// No compulsory family, teacher, caste, sex, magic rank or institutional place.
const Crypto=require('node:crypto'),Atlas=require('./atlas'),
 Engine=require('../engine.js'),Careers=require('./person-careers'),
 Mechanics=require('./person-mechanical-foundations');
const ORIGIN='causal-world-person-v1',GM_ORIGIN='gm-witnessed-lived-person-v1',SHIFT='emergent-local-work-presence-v1';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const clamp=(n,a=0,b=100)=>Math.min(b,Math.max(a,n));
const DAY=1440,MINUTES=14;
function draw(t){
 let x=t.rngState>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
 t.rngState=(x>>>0)||0x91e10da5;
 return t.rngState/4294967296;
}
// A personally present, autonomous individual may respond to a real
// spoken wildlife-patient report. This is the SAME person's persisted
// life RNG, never a fresh player check or an automatic promise of help.
// Natural-language GM personality descriptions remain intact. The limited
// response calibration buckets are not compulsory character identities.
function patientResponseStyle(p){
 if(!p||typeof p.personality!=='string'||!p.personality.trim())
  throw Error('An existing individual personality source is required');
 return ['curious','steady','independent','reserved'].includes(p.personality)?
  p.personality:'individual';
}
function patientReportBase(style){
 return {curious:.62,steady:.71,independent:.43,reserved:.35,individual:.50}[style];
}
function patientSupportBase(style){
 return {curious:.48,steady:.64,independent:.34,reserved:.27,individual:.46}[style];
}
const WILD_PATIENT_REPORT='independent-person-witnessed-wild-patient-report-v2';
function verifyWildPatientReportChoice(q){
 if(!q||q.origin!==WILD_PATIENT_REPORT||
  !/^[0-9a-f]{64}$/.test(q.personOriginHash||'')||
  !/^[0-9a-f]{64}$/.test(q.reportHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter!==nextRng(q.rngBefore)||
  !['curious','steady','independent','reserved','individual'].includes(q.personality)||
  !['active','recovering','relocated'].includes(q.status)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  typeof q.acknowledged!=='boolean'||
  q.actualSpokenReportHeard!==true||
  q.noMedicalCommitmentOrProfessionInferred!==true||
  q.noAutomaticTravelTreatmentOrRecruitedAid!==true)
  return false;
 const base=patientReportBase(q.personality),
  probability=Math.max(.06,Math.min(.78,base-q.fatigue/330));
 return q.acknowledged===(q.status==='active'&&q.fatigue<=85&&
  q.rngAfter/4294967296<probability);
}
function considerWildPatientReport(w,p,reportHash){
 if(!/^[0-9a-f]{64}$/.test(reportHash||'')||!verify(w,p)||
  !Number.isInteger(p.rngState)||p.rngState<1)
  throw Error('An actual source-owned individual and reported patient encounter required');
 const rngBefore=p.rngState,personality=patientResponseStyle(p),
  fatigue=p.fatigue,status=p.status;
 draw(p);
 const q={origin:WILD_PATIENT_REPORT,personOriginHash:p.originHash,
  reportHash,rngBefore,rngAfter:p.rngState,
  personality,fatigue,status,acknowledged:false,
  actualSpokenReportHeard:true,
  noMedicalCommitmentOrProfessionInferred:true,
  noAutomaticTravelTreatmentOrRecruitedAid:true};
 const base=patientReportBase(personality),
  probability=Math.max(.06,Math.min(.78,base-fatigue/330));
 q.acknowledged=status==='active'&&fatigue<=85&&
  p.rngState/4294967296<probability;
 if(!verifyWildPatientReportChoice(q))
  throw Error('Person report choice does not replay from original individual source');
 return {acknowledged:q.acknowledged,source:q};
}

// A request for practical help is a NEW independent decision, never a
// reinterpretation of acknowledging an earlier report. Even a willing answer
// means interest in seeking assistance, not a clinician or a completed rescue.
const WILD_PATIENT_SUPPORT='independent-person-voluntary-wild-patient-support-v2';
function verifyWildPatientSupportChoice(q){
 if(!q||q.origin!==WILD_PATIENT_SUPPORT||
  !/^[0-9a-f]{64}$/.test(q.personOriginHash||'')||
  !/^[0-9a-f]{64}$/.test(q.requestHash||'')||
  !/^[0-9a-f]{64}$/.test(q.originalReportSeal||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter!==nextRng(q.rngBefore)||
  !['curious','steady','independent','reserved','individual'].includes(q.personality)||
  !['active','recovering','relocated'].includes(q.status)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  typeof q.priorAcknowledgment!=='boolean'||
  typeof q.willingToSeekAssistance!=='boolean'||
  q.requestedAction!=='seek-qualified-local-assistance'||
  q.priorReportActuallyHeard!==true||
  q.noClinicianSkillOrFutureServiceInferred!==true||
  q.noPatientMovementMedicalAidOrForcedLabour!==true)
  return false;
 const base=patientSupportBase(q.personality);
 const chance=Math.max(.04,Math.min(.71,base+
  (q.priorAcknowledgment?.07:0)-q.fatigue/250));
 return q.willingToSeekAssistance===(q.status==='active'&&q.fatigue<=75&&
  q.rngAfter/4294967296<chance);
}
function considerWildPatientSupport(w,p,requestHash,originalReportSeal,priorAcknowledgment){
 if(!/^[0-9a-f]{64}$/.test(requestHash||'')||
  !/^[0-9a-f]{64}$/.test(originalReportSeal||'')||
  typeof priorAcknowledgment!=='boolean'||!verify(w,p)||
  !Number.isInteger(p.rngState)||p.rngState<1)
  throw Error('Actual person, historical heard report and current request are required');
 const rngBefore=p.rngState,personality=patientResponseStyle(p),
  fatigue=p.fatigue,status=p.status;
 draw(p);
 const q={origin:WILD_PATIENT_SUPPORT,personOriginHash:p.originHash,
  requestHash,originalReportSeal,rngBefore,rngAfter:p.rngState,
  personality,fatigue,status,priorAcknowledgment,
  requestedAction:'seek-qualified-local-assistance',
  willingToSeekAssistance:false,priorReportActuallyHeard:true,
  noClinicianSkillOrFutureServiceInferred:true,
  noPatientMovementMedicalAidOrForcedLabour:true};
 const base=patientSupportBase(personality);
 const chance=Math.max(.04,Math.min(.71,base+
  (priorAcknowledgment?.07:0)-fatigue/250));
 q.willingToSeekAssistance=status==='active'&&fatigue<=75&&
  p.rngState/4294967296<chance;
 if(!verifyWildPatientSupportChoice(q))
  throw Error('Independent patient assistance decision failed source replay');
 return {willingToSeekAssistance:q.willingToSeekAssistance,source:q};
}

// A previously willing listener may STILL independently decline a real
// physical aid-seeking journey. This is another one-time decision, using
// their own original life RNG; it never appoints a medical provider.
const WILD_PATIENT_DEPARTURE='independent-person-wild-patient-aid-departure-v2';
function patientDepartureChance(style,fatigue){
 const base={curious:.66,steady:.73,independent:.48,reserved:.37,individual:.55}[style];
 return Math.max(.05,Math.min(.82,base-fatigue/280));
}
function verifyWildPatientAidDepartureChoice(q){
 if(!q||q.origin!==WILD_PATIENT_DEPARTURE||
  !/^[0-9a-f]{64}$/.test(q.personOriginHash||'')||
  !/^[0-9a-f]{64}$/.test(q.supportSeal||'')||
  !/^[0-9a-f]{64}$/.test(q.witnessHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !['curious','steady','independent','reserved','individual'].includes(q.personality)||
  !['active','recovering','relocated'].includes(q.status)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  q.priorWillingness!==true||typeof q.departed!=='boolean'||
  q.notRecruitedOrGuaranteedTreatment!==true||
  q.noMedicalProviderOrAnimalHandlingInferred!==true)return false;
 const chance=patientDepartureChance(q.personality,q.fatigue);
 return q.departed===(q.status==='active'&&q.fatigue<70&&
  q.rngAfter/4294967296<chance);
}
function considerWildPatientAidDeparture(w,p,supportSeal,witnessHash){
 if(!verify(w,p)||!/^([0-9a-f]{64})$/.test(supportSeal||'')||
  !/^([0-9a-f]{64})$/.test(witnessHash||''))
  throw Error('Genuine original person, willing-support receipt and physical departure witness required');
 const before=p.rngState,style=patientResponseStyle(p),fatigue=p.fatigue,status=p.status;
 draw(p);
 const q={origin:WILD_PATIENT_DEPARTURE,personOriginHash:p.originHash,
  supportSeal,witnessHash,rngBefore:before,rngAfter:p.rngState,
  personality:style,status,fatigue,priorWillingness:true,
  departed:status==='active'&&fatigue<70&&
   p.rngState/4294967296<patientDepartureChance(style,fatigue),
  notRecruitedOrGuaranteedTreatment:true,
  noMedicalProviderOrAnimalHandlingInferred:true};
 if(!verifyWildPatientAidDepartureChoice(q))
  throw Error('The original independent person departure decision cannot replay');
 return {departed:q.departed,source:q};
}

// A genuine witnessed local field practitioner remains a person. Their
// noncontact observation answer is a new individual choice, not a clinical
// licence, a mandatory dispatch or a second roll of the player's dice.
const WILD_PATIENT_FIELD_REPLY='independent-wild-patient-field-observer-reply-v2';
function verifyWildPatientFieldReplyChoice(q){
 if(!q||q.origin!==WILD_PATIENT_FIELD_REPLY||
  !/^[0-9a-f]{64}$/.test(q.responderOriginHash||'')||
  !/^[0-9a-f]{64}$/.test(q.requestHash||'')||
  !/^[0-9a-f]{64}$/.test(q.originalAttestationSeal||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !['curious','steady','independent','reserved','individual'].includes(q.personality)||
  !['active','recovering','relocated'].includes(q.status)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  typeof q.willingToShareObservations!=='boolean'||
  q.actualScopedNoncontactFieldworkVerified!==true||
  q.noWildlifeEmergencyLicenceTreatmentTransportOrDispatch!==true)
  return false;
 const base={curious:.68,steady:.65,independent:.43,reserved:.33,individual:.54}[q.personality],
  probability=Math.max(.06,Math.min(.80,base-q.fatigue/330));
 return q.willingToShareObservations===(q.status==='active'&&q.fatigue<75&&
  q.rngAfter/4294967296<probability);
}
function considerWildPatientFieldReply(w,p,requestHash,originalAttestationSeal){
 if(!verify(w,p)||!/^([0-9a-f]{64})$/.test(requestHash||'')||
  !/^([0-9a-f]{64})$/.test(originalAttestationSeal||''))
  throw Error('The actual source-owned field practitioner and earned attestation are required');
 const rngBefore=p.rngState,personality=patientResponseStyle(p),
  fatigue=p.fatigue,status=p.status;
 draw(p);
 const base={curious:.68,steady:.65,independent:.43,reserved:.33,individual:.54}[personality],
  probability=Math.max(.06,Math.min(.80,base-fatigue/330));
 const q={origin:WILD_PATIENT_FIELD_REPLY,responderOriginHash:p.originHash,
  requestHash,originalAttestationSeal,rngBefore,rngAfter:p.rngState,
  personality,status,fatigue,
  willingToShareObservations:status==='active'&&fatigue<75&&
   p.rngState/4294967296<probability,
  actualScopedNoncontactFieldworkVerified:true,
  noWildlifeEmergencyLicenceTreatmentTransportOrDispatch:true};
 if(!verifyWildPatientFieldReplyChoice(q))
  throw Error('Original independent field observer reply failed source replay');
 return {willingToShareObservations:q.willingToShareObservations,source:q};
}

// A second existing linked leg is NOT covered by agreeing to the first.
// An already arrived, genuinely active individual makes a separate choice.
// No new power, human Stamina or medical expertise is issued by this choice.
const WILD_PATIENT_CONTINUATION='individual-aid-seeking-next-original-terrestrial-leg-v2';
function continuationProbability(style,fatigue){
 const base={curious:.61,steady:.70,independent:.43,reserved:.31,individual:.51}[style];
 return Math.max(.04,Math.min(.78,base-fatigue/280));
}
function verifyWildPatientAidContinuationChoice(q){
 if(!q||q.origin!==WILD_PATIENT_CONTINUATION||
  !/^[0-9a-f]{64}$/.test(q.personOriginHash||'')||
  !/^[0-9a-f]{64}$/.test(q.originalFirstLegSeal||'')||
  !/^[0-9a-f]{64}$/.test(q.originalPresenceHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !['curious','steady','independent','reserved','individual'].includes(q.personality)||
  !['active','recovering','relocated'].includes(q.status)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  typeof q.departed!=='boolean'||q.noAppointedClinicianOrRescue!==true||
  q.separateIndependentChoice===true&&q.firstLegAlreadyArrived!==true)
  return false;
 if(q.separateIndependentChoice!==true||q.firstLegAlreadyArrived!==true)
  return false;
 return q.departed===(q.status==='active'&&q.fatigue<70&&
  q.rngAfter/4294967296<continuationProbability(q.personality,q.fatigue));
}
function considerWildPatientAidContinuation(w,p,originalFirstLegSeal,originalPresenceHash){
 if(!verify(w,p)||!/^([0-9a-f]{64})$/.test(originalFirstLegSeal||'')||
  !/^([0-9a-f]{64})$/.test(originalPresenceHash||''))
  throw Error('Real independent person, first actually arrived leg and original visitor shift required');
 const rngBefore=p.rngState,personality=patientResponseStyle(p),
  fatigue=p.fatigue,status=p.status;
 draw(p);
 const q={origin:WILD_PATIENT_CONTINUATION,personOriginHash:p.originHash,
  originalFirstLegSeal,originalPresenceHash,rngBefore,rngAfter:p.rngState,
  personality,status,fatigue,separateIndependentChoice:true,
  firstLegAlreadyArrived:true,
  departed:status==='active'&&fatigue<70&&
   p.rngState/4294967296<continuationProbability(personality,fatigue),
  noAppointedClinicianOrRescue:true};
 if(!verifyWildPatientAidContinuationChoice(q))
  throw Error('Independent next-leg willingness did not replay');
 return {departed:q.departed,source:q};
}

// Reuse the SAME independently living person's RNG and actual conditions
// when a verified local public invitation asks whether they are interested.
// This is NOT entry consent, future attendance, service, sponsorship or
// a performance. The original public-event source belongs to its caller.
const PUBLIC_INVITE='independent-person-public-activity-interest-v1';
function nextRng(n){
 let x=n>>>0;
 x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)||0x91e10da5;
}
function verifyPublicInvitationChoice(q){
 if(!q||q.origin!==PUBLIC_INVITE||
  !/^[a-f0-9]{64}$/.test(q.personOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.activityHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  !['active','recovering','relocated'].includes(q.status)||
  !['curious','steady','independent','reserved'].includes(q.personality)||
  typeof q.interested!=='boolean'||q.notRegistration!==true)
  return false;
 const base=q.personality==='curious'?.67:q.personality==='independent'?.48:
  q.personality==='reserved'?.43:.57,
  chance=Math.max(.08,Math.min(.75,base-q.fatigue/350));
 return q.interested===(q.status==='active'&&q.fatigue<=76&&
  q.rngAfter/4294967296<chance);
}
function considerPublicInvitation(w,p,activityHash){
 if(!/^[a-f0-9]{64}$/.test(activityHash||'')||!verify(w,p)||
  !Number.isInteger(p.rngState)||p.rngState<1)
  throw Error('A source-backed public invitation and genuine living individual are necessary');
 const rngBefore=p.rngState,fatigue=p.fatigue,status=p.status,
  personality=p.personality;
 // Advance this individual's original RNG ONCE, not the player's dice and
 // not a shared deterministic decree that every citizen must participate.
 draw(p);
 const q={origin:PUBLIC_INVITE,personOriginHash:p.originHash,
  activityHash,rngBefore,rngAfter:p.rngState,fatigue,status,personality,
  interested:false,notRegistration:true};
 const base=personality==='curious'?.67:personality==='independent'?.48:
  personality==='reserved'?.43:.57,
  chance=Math.max(.08,Math.min(.75,base-fatigue/350));
 q.interested=status==='active'&&fatigue<=76&&p.rngState/4294967296<chance;
 if(!verifyPublicInvitationChoice(q))
  throw Error('The independent person invitation decision cannot be reconstructed');
 return {interested:q.interested,source:q};
}
// Actual entry is a later individual decision, not a retroactive
// conversion of interest into consent. The original person's RNG is owned
// only by that person; there is no new tournament RNG.
const PUBLIC_ENTRY='independent-person-open-public-event-entry-v1';
function verifyPublicEventEntryChoice(q){
 if(!q||q.origin!==PUBLIC_ENTRY||
  !/^[a-f0-9]{64}$/.test(q.personOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.eventAdmissionHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !Number.isFinite(q.fatigue)||q.fatigue<0||q.fatigue>100||
  !['active','recovering','relocated'].includes(q.status)||
  !['curious','steady','independent','reserved'].includes(q.personality)||
  typeof q.consentsToEnter!=='boolean'||
  q.noCompulsoryEntry!==true||q.noOfficialRankOrPrize!==true)
  return false;
 const base=q.personality==='curious'?.64:
  q.personality==='steady'?.60:
  q.personality==='independent'?.43:.35;
 const chance=Math.max(.07,Math.min(.76,base-q.fatigue/300));
 return q.consentsToEnter===(q.status==='active'&&q.fatigue<76&&
  q.rngAfter/4294967296<chance);
}
function considerPublicEventEntry(w,p,eventAdmissionHash){
 if(!/^[a-f0-9]{64}$/.test(eventAdmissionHash||'')||
  !verify(w,p)||!Number.isInteger(p.rngState)||p.rngState<1)
  throw Error('Only a verified independent present person and real public entry terms may be considered');
 const rngBefore=p.rngState,personality=patientResponseStyle(p),
  fatigue=p.fatigue,status=p.status;
 draw(p);
 const base=personality==='curious'?.64:
  personality==='steady'?.60:
  personality==='independent'?.43:.35;
 const chance=Math.max(.07,Math.min(.76,base-fatigue/300));
 const q={origin:PUBLIC_ENTRY,personOriginHash:p.originHash,
  eventAdmissionHash,rngBefore,rngAfter:p.rngState,
  personality,fatigue,status,consentsToEnter:
  status==='active'&&fatigue<76&&p.rngState/4294967296<chance,
  noCompulsoryEntry:true,noOfficialRankOrPrize:true};
 if(!verifyPublicEventEntryChoice(q))
  throw Error('The independent person event entry choice cannot be verified');
 return {consentsToEnter:q.consentsToEnter,source:q};
}
// Isolated v2 sports choices belong to the same living individual's RNG.
const PHYSICAL_CONTEST='independent-physical-contest-action-v2';
function physicalContestAction(context,rng,fatigue,status){
 if(status!=='active'||context.stamina<=1||fatigue>=76)return 'surrender';
 const x=rng/4294967296;
 if(context.kind==='disarm')return context.gapMillimetres>0?(x<.80?'advance':'guard'):(x<.78?'disarm':x<.92?'guard':'yield');
 if(context.kind==='pin'){
  if(context.holder==='player')return x<.92?'escape':'surrender';
  if(context.holder==='opponent')return x<.90?'maintain':'release';
  if(context.gapMillimetres>0)return x<.80?'advance':'guard';
  return x<.65?'grapple':x<.87?'guard':'yield';
 }
 if(context.gapMillimetres>500)return x<.72?'advance':x<.90?'guard':'yield';
 return x<.57?(context.kind==='ring-out'?'shove':'touch'):x<.80?'guard':x<.95?'yield':'advance';
}
function validPhysicalContestContext(c){
 return !!(c&&Object.keys(c).sort().join('|')==='entrySeal|gapMillimetres|holder|kind|round|stamina'&&
  /^[a-f0-9]{64}$/.test(c.entrySeal||'')&&['ring-out','first-touch','points','pin','disarm'].includes(c.kind)&&['none','player','opponent'].includes(c.holder)&&
  (c.kind==='pin'||c.holder==='none')&&
  Number.isInteger(c.round)&&c.round>=1&&c.round<=12&&Number.isInteger(c.gapMillimetres)&&c.gapMillimetres>=0&&
  Number.isInteger(c.stamina)&&c.stamina>=0);
}
function verifyPhysicalContestChoice(q){
 return !!(q&&q.origin===PHYSICAL_CONTEST&&/^[a-f0-9]{64}$/.test(q.personOriginHash||'')&&
  validPhysicalContestContext(q.context)&&Number.isInteger(q.rngBefore)&&q.rngBefore>0&&q.rngBefore<=0xffffffff&&
  q.rngAfter===nextRng(q.rngBefore)&&Number.isFinite(q.fatigue)&&q.fatigue>=0&&q.fatigue<=100&&
  ['active','recovering','relocated'].includes(q.status)&&
  q.action===physicalContestAction(q.context,q.rngAfter,q.fatigue,q.status)&&q.noCompulsoryParticipation===true);
}
function considerPhysicalContestAction(w,p,context){
 if(w.mechanicsVersion!==2||!verify(w,p)||!validPhysicalContestContext(context))
  throw Error('Original independent contest participant and actual tactical context required');
 const rngBefore=p.rngState;draw(p);
 const source={origin:PHYSICAL_CONTEST,personOriginHash:p.originHash,context:structuredClone(context),
  rngBefore,rngAfter:p.rngState,fatigue:p.fatigue,status:p.status,
  action:physicalContestAction(context,p.rngState,p.fatigue,p.status),noCompulsoryParticipation:true};
 if(!verifyPhysicalContestChoice(source))throw Error('Original independent physical contest choice cannot be reconstructed');
 return source;
}
// A professional does not become an event judge by being nearby or by
// possessing a career label. A real qualified peer can freely refuse even
// a narrowly scoped original-work benchmark, using their OWN living RNG.
const PUBLIC_WORK_REVIEW='independent-person-local-work-evidence-review-v1';
function verifyPublicWorkReviewChoice(q){
 if(!q||q.origin!==PUBLIC_WORK_REVIEW||
  !/^[a-f0-9]{64}$/.test(q.personOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.reviewRequestHash||'')||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter!==nextRng(q.rngBefore)||
  !Number.isFinite(q.fatigue)||q.fatigue<0||q.fatigue>100||
  !['active','recovering','relocated'].includes(q.status)||
  !['curious','steady','independent','reserved'].includes(q.personality)||
  typeof q.willing!=='boolean'||q.noCompulsoryJudging!==true)return false;
 const base=q.personality==='curious'?.64:
  q.personality==='steady'?.62:
  q.personality==='independent'?.49:.38;
 const chance=Math.max(.08,Math.min(.76,base-q.fatigue/300));
 return q.willing===(q.status==='active'&&q.fatigue<76&&
  q.rngAfter/4294967296<chance);
}
function considerPublicWorkReview(w,p,reviewRequestHash){
 if(!/^[a-f0-9]{64}$/.test(reviewRequestHash||'')||
  !verify(w,p)||!Number.isInteger(p.rngState)||p.rngState<1)
  throw Error('Only an original present professional can consider a real local peer review');
 const before=p.rngState,personality=p.personality,fatigue=p.fatigue,status=p.status;
 draw(p);
 const base=personality==='curious'?.64:
  personality==='steady'?.62:
  personality==='independent'?.49:.38;
 const chance=Math.max(.08,Math.min(.76,base-fatigue/300));
 const source={origin:PUBLIC_WORK_REVIEW,personOriginHash:p.originHash,
  reviewRequestHash,rngBefore:before,rngAfter:p.rngState,
  fatigue,status,personality,
  willing:status==='active'&&fatigue<76&&p.rngState/4294967296<chance,
  noCompulsoryJudging:true};
 if(!verifyPublicWorkReviewChoice(source))
  throw Error('A local professional review decision failed individual source verification');
 return {willing:source.willing,source};
}
function seed(w){
 return {version:1,rngState:((w.worldSeed^0x4bc771ae)>>>0)||0x91e10da5,
  counter:0,lastSixday:-1,people:{},history:[]};
}
function ensure(w){
 if(w.emergentPeople===undefined)w.emergentPeople=seed(w);
 const t=w.emergentPeople;
 if(t?.version!==1||!Number.isInteger(t.counter)||t.counter<0||
  !Number.isInteger(t.lastSixday)||!Number.isInteger(t.rngState)||
  !t.people||typeof t.people!=='object'||Array.isArray(t.people)||
  !Array.isArray(t.history))throw Error('The independent people ledger is invalid');
 return t;
}
function sourceDemand(w,reg){
 const host=w.countries?.[reg.polity],eco=w.ecosystems?.[reg.id],
  polity=Atlas.P[reg.polity];
 if(!host||!eco||!polity||!['quality','pressure','water','forage'].every(k=>
   Number.isFinite(eco[k])&&eco[k]>=0&&eco[k]<=100)||
   !Number.isFinite(host.stability)||!Number.isFinite(host.prosperity)||
   !Array.isArray(reg.goods)||!reg.goods.length)return null;
 // These are concrete local needs, not a hard-coded roster of professions.
 const deficit=eco.quality<48||eco.pressure>64;
 const care=host.stability<46;
 const shortages=eco.forage<43||eco.water<43;
 const good=reg.goods[Math.floor((w.worldSeed+reg.id.length)%reg.goods.length)];
 const demand=deficit?'habitat-care':care?'community-relief':
  shortages?'local-provisioning':host.prosperity>47?'livelihood-work':null;
 if(!demand)return null;
 return {kind:demand,regionId:reg.id,polity:reg.polity,
  language:polity.language,good,localName:reg.name,
  evidence:{ecological:{quality:eco.quality,pressure:eco.pressure,
   water:eco.water,forage:eco.forage},
   civic:{stability:host.stability,prosperity:host.prosperity},
   regionalGoods:reg.goods.slice(),regionBiome:reg.biome}};
}
function role(d){
 const good=d.good.replace(/_/g,' ');
 switch(d.kind){
  case 'habitat-care':return {profession:d.localName+' habitat worker',
   purpose:'Reduce ecological harm and monitor habitat changes around '+d.localName};
  case 'community-relief':return {profession:good+' relief organiser',
   purpose:'Coordinate everyday '+good+' needs through real local cooperation'};
  case 'local-provisioning':return {profession:good+' supply worker',
   purpose:'Find safe supplies of '+good+' under local scarcity'};
  default:return {profession:good+' craft and trade worker',
   purpose:'Develop a sustainable livelihood around '+good+' and local trade'};
 }
}
function name(t,language,region){
 const starts=['b','br','c','d','f','g','h','j','k','l','m','n','p','r','s','sh','t','th','v','w','z'],
  vowels=['a','e','i','o','u','ae','ia','ei','ou','ai'],
  tails=['n','r','s','l','m','v','th','nd','ra','en','in','os','a','e'];
 const salt=Crypto.createHash('sha256').update(language+'|'+region).digest()[0];
 const a=starts[(Math.floor(draw(t)*starts.length)+salt)%starts.length],
  b=vowels[Math.floor(draw(t)*vowels.length)],
  c=tails[Math.floor(draw(t)*tails.length)];
 return (a+b+c).replace(/^./,x=>x.toUpperCase());
}
function supportedSite(w,id,regionId){
 const place=Engine.LOCATIONS[id];
 if(place)return Atlas.LOCATION_REGION[id]===regionId;
 const gm=w.livedPlaces?.places?.[id];
 return !!(gm&&gm.regionId===regionId&&
  require('./lived-places').verifyPlace(gm));
}
function gmFounding(w,p){
 if(p.origin!==GM_ORIGIN)return true;
 const b=p.birthSource;
 return b.origin===GM_ORIGIN&&b.name===p.name&&
  b.initialProfession===p.profession&&
  b.purpose===p.purpose&&b.personality===p.personality&&
  b.locationId===p.homeLocationId&&
  supportedSite(w,b.locationId,b.regionId)&&
  typeof b.background==='string'&&b.background.length>=15&&
  typeof b.witness==='string'&&b.witness.length>=20&&
  Number.isInteger(b.worldMinute)&&b.worldMinute>=0&&
  b.worldMinute>=b.day*1440&&b.worldMinute<(b.day+1)*1440&&
  p.birthSource.need==='gm-witnessed-occupation'&&
  p.birthSource.nonAssumedConsent===true&&
  p.birthSource.noInventedFundsOrRanks===true&&
  (b.historicalJournal===undefined||
   (typeof b.historicalJournal==='string'&&b.historicalJournal.length>=24&&
    Number.isInteger(b.historicalJournalDay)&&b.historicalJournalDay>=0&&
    b.historicalJournalDay<b.day&&b.retroactiveProgressDenied===true))&&
  (b.historicalJourneyHash===undefined||
   (/^[a-f0-9]{64}$/.test(b.historicalJourneyHash)&&
    Number.isInteger(b.historicalJourneyMinute)&&
    b.historicalJourneyMinute>=0&&b.historicalJourneyMinute<b.worldMinute&&
    b.retroactiveProgressDenied===true))&&
  (b.witnessedJourneyHash===undefined||
   /^[a-f0-9]{64}$/.test(b.witnessedJourneyHash));
}
function verify(w,p){
 if(!p||![ORIGIN,GM_ORIGIN].includes(p.origin)||typeof p.id!=='string'||
  p.actorId!=='emergent:'+p.id||p.originHash!==hash(p.birthSource)||
  p.birthSource?.origin!==p.origin||p.birthSource?.id!==p.id||
  !gmFounding(w,p)||
  (p.birthSource?.mechanicalFoundationVersion!==undefined&&
   ![1,2].includes(p.birthSource.mechanicalFoundationVersion))||
  (p.birthSource?.mechanicalFoundationVersion===2&&w.mechanicsVersion!==2)||
  (p.birthSource?.constitutionCatalogueVersion!==undefined&&
   (!require('../rules/congenital-origins').supportsCatalogue(p.birthSource.constitutionCatalogueVersion,2)||p.birthSource.mechanicalFoundationVersion!==2||w.constitutionCatalogueVersion!==p.birthSource.constitutionCatalogueVersion))||
  ([1,2].includes(p.birthSource?.mechanicalFoundationVersion)&&!Mechanics.verify(w,p))||
  !Atlas.R[p.birthSource.regionId]||!Atlas.P[p.birthSource.polity]||
  Atlas.R[p.birthSource.regionId].polity!==p.birthSource.polity||
  !Number.isInteger(p.birthSource.day)||p.birthSource.day<0||
  typeof p.name!=='string'||p.name.length<4||
  !['active','recovering','relocated'].includes(p.status)||
  !Number.isInteger(p.lastTickDay)||p.lastTickDay<p.birthSource.day||
  !Atlas.R[p.regionId]||!Array.isArray(p.history)||
  p.history.length>24||
  !Number.isFinite(p.funds)||p.funds<0||p.funds>100||
  !Number.isInteger(p.cashScales??0)||p.cashScales<0||
  p.cashScales>1000000000||
  !Number.isFinite(p.fatigue)||p.fatigue<0||p.fatigue>100||
  !Number.isInteger(p.rngState)||p.rngState<1||
  !Careers.verify(p)||
  !require('../rules/independent-sapient-terrestrial-journey').structure(p)||
  (w.mechanicsVersion===2&&(
   (p.originalWildPatientAidJourneys!==undefined&&
    !require('../rules/tactical-wild-patient-aid-journey').structure(p))||
   (p.originalWildPatientFieldContact!==undefined||
    p.originalWildPatientFieldContacts!==undefined)&&
    !require('../rules/tactical-wild-patient-field-contact').structure(p)||
   !require('../rules/independent-person-travel').structure(p)))||
  typeof p.profession!=='string'||p.profession.length<5||
  typeof p.purpose!=='string'||p.purpose.length<15)return false;
 return true;
}
function make(w,t,day,d){
 const id='person_'+(++t.counter),work=role(d);
 const language=d.language,nm=name(t,language,d.regionId);
 const origin={origin:ORIGIN,id,regionId:d.regionId,polity:d.polity,
  day,need:d.kind,demandEvidenceHash:hash(d),
  initialProfession:work.profession,localGoods:d.evidence.regionalGoods,
  language,nonAssumedKinship:true,noInheritedRanks:true,
  mechanicalFoundationVersion:w.mechanicsVersion===2?2:1,
  ...(w.mechanicsVersion===2&&require('../rules/congenital-origins').supportsCatalogue(w.constitutionCatalogueVersion,2)?{constitutionCatalogueVersion:w.constitutionCatalogueVersion}:{})};
 const personalSeed=(Crypto.createHash('sha256').update(
  w.worldSeed+'|'+id+'|'+hash(origin)+'|life-v1').digest().readUInt32BE(0))||0x91e10da5;
 const p={id,actorId:'emergent:'+id,origin:ORIGIN,
  birthSource:origin,originHash:hash(origin),
  name:nm+' of '+d.localName,
  regionId:d.regionId,polity:d.polity,language,
  profession:work.profession,purpose:work.purpose,
  status:'active',ageBand:'adult, exact birthday not established',
  family:null,ancestry:null,inheritance:null,
  practicedDisciplines:[],knownTechniques:[],
  funds:10+Math.floor(draw(t)*23),cashScales:0,
  fatigue:Math.floor(draw(t)*16),
  competence:1,personality:['reserved','curious','steady','independent'][
   Math.floor(draw(t)*4)],
  rngState:personalSeed,lastTickDay:day,shift:null,
  history:[{day,type:'life-start',regionId:d.regionId,
   cause:d.kind,demandEvidenceHash:origin.demandEvidenceHash,observed:false}]};
 p.career=Careers._debug.initial(p);
 p.mechanicalFoundation=Mechanics.build(w,p);
 if(!verify(w,p))throw Error('Cannot create an inconsistent living individual');
 t.people[id]=p;
 t.history.push({day,kind:'emergence',personId:id,
  originHash:p.originHash,regionId:d.regionId});
 if(t.history.length>120)t.history.shift();
 return p;
}

function registerGM(s,p={}){
 const keys=['name','profession','purpose','personality','background','witness'];
 const historic=['witnessedPlaceId','witnessedMinute'];
 const prior=['journalWitness','historicalPlaceId'];
 const journeyPrior=['journeyWitness','historicalPlaceId'];
 const supplied=Object.keys(p||{}).sort().join('|');
 if(!p||typeof p!=='object'||Array.isArray(p)||
  (supplied!==keys.sort().join('|')&&
   supplied!==[...keys,...historic].sort().join('|')&&
   supplied!==[...keys,...prior].sort().join('|')&&
   supplied!==[...keys,...journeyPrior].sort().join('|')))
  throw Error('A witnessed GM individual needs a name, profession, purpose, personality, background and actual scene basis; never chosen stats or consent');
 const good=(x,min,max)=>typeof x==='string'&&x.trim().length>=min&&x.trim().length<=max;
 if(!good(p.name,4,80)||!good(p.profession,5,120)||
  !good(p.purpose,15,500)||!good(p.personality,4,160)||
  !good(p.background,15,800)||!good(p.witness,20,800))
  throw Error('A complete plausible witnessed individual biography and circumstance is required');
 const historical=p.journalWitness!==undefined;
 const historicalJourney=p.journeyWitness!==undefined;
 const journal=s.chatRuntime?.journal?.find(entry=>
  historical&&typeof p.journalWitness==='string'&&
  entry.text.includes(p.journalWitness)&&
  entry.text.toLowerCase().includes(p.name.toLowerCase()));
 const completed=s.table?.realm?.livedPlaces?.journeys||[];
 const originalJourney=historicalJourney&&typeof p.journeyWitness==='string'?
  completed.find(j=>{
   const {hash:seal,...body}=j;
   return j.to===p.historicalPlaceId&&j.describedRoute?.includes(p.journeyWitness)&&
    j.describedRoute.toLowerCase().includes(p.name.toLowerCase())&&
    j.endMinute<s.world.minutes&&j.hazardsAlreadyResolved===true&&
    seal===hash(body);
  }):null;
 if(s.campaign?.openingState!=='authored'||!s.chatRuntime?.scene||
  !(journal||originalJourney||
    s.chatRuntime.scene.toLowerCase().includes(p.name.trim().toLowerCase())||
    s.chatRuntime.scene.includes(p.witness.trim())))
  throw Error('A GM individual can only be established after they were actually introduced in the current recorded scene');
 if(s.encounter||s.battle)throw Error('A new unproven NPC identity cannot be inserted mid-encounter');
 const current=require('./lived-places').location(s);
 if(!current||!Atlas.R[current.regionId])
  throw Error('A GM individual must be witnessed at a genuine established location');
 const w=require('./simulation').ensure(s),t=ensure(w);
 let site=current,at=s.world.minutes,witnessedJourneyHash;
 if(historicalJourney){
  const original=s.table?.realm?.livedPlaces?.places?.[p.historicalPlaceId];
  if(!originalJourney||!original||
   !require('./lived-places').verifyPlace(original)||
   original.regionId!==current.regionId||
   Math.floor(originalJourney.endMinute/DAY)>=Math.floor(at/DAY))
   throw Error('Historical acquaintance needs an original signed completed journey before today');
  site=original;
 }
 if(historical){
  const original=s.table?.realm?.livedPlaces?.places?.[p.historicalPlaceId];
  const travelled=s.table?.realm?.livedPlaces?.journeys?.some(j=>
   j.to===p.historicalPlaceId&&
   Math.floor(j.endMinute/DAY)===journal?.day-1);
  if(!journal||!original||!require('./lived-places').verifyPlace(original)||
   !travelled||original.regionId!==current.regionId||
   !Number.isInteger(journal.day)||journal.day<1||
   journal.day-1>=Math.floor(at/DAY))
   throw Error('Earlier acquaintance requires a real dated player journal and original travelled place');
  site=original;
 }
 if(p.witnessedPlaceId!==undefined){
   // A recent scene can be checkpointed after the player has physically
   // departed. Require the exact already-recorded journey, not GM teleport.
   if(typeof p.witnessedPlaceId!=='string'||
     !Number.isInteger(p.witnessedMinute)||p.witnessedMinute<0||
     Math.floor(p.witnessedMinute/DAY)!==Math.floor(at/DAY))
     throw Error('Past witnessed introduction needs an exact same-day time and place');
   const prior=require('./lived-places').location(s,p.witnessedPlaceId);
   const journey=w.livedPlaces?.journeys?.find(j=>
     j.from===p.witnessedPlaceId&&j.to===s.world.location&&
     j.startMinute===p.witnessedMinute&&j.endMinute===at&&
     j.hazardsAlreadyResolved===true);
   if(!prior||!journey||prior.regionId!==current.regionId)
     throw Error('A past local encounter must be anchored to the original completed journey');
   site=prior;at=p.witnessedMinute;witnessedJourneyHash=journey.hash;
 }
 if(Object.values(t.people).some(x=>x.name.toLowerCase()===p.name.trim().toLowerCase()&&
   x.regionId===site.regionId))
  throw Error('An established individual with that identity already exists here');
 const id='person_'+(++t.counter),day=Math.floor(at/DAY),
  polity=Atlas.R[site.regionId].polity,language=Atlas.P[polity].language;
 const b={origin:GM_ORIGIN,id,regionId:site.regionId,polity,day,
  worldMinute:at,locationId:site.id,name:p.name.trim(),
  ...(witnessedJourneyHash?{witnessedJourneyHash}:{}),
  ...(historical?{historicalJournal:p.journalWitness,
   historicalJournalDay:journal.day-1,retroactiveProgressDenied:true}:{}),
  ...(historicalJourney?{historicalJourneyHash:originalJourney.hash,
   historicalJourneyMinute:originalJourney.endMinute,retroactiveProgressDenied:true}:{}),
  initialProfession:p.profession.trim(),purpose:p.purpose.trim(),
  personality:p.personality.trim(),background:p.background.trim(),
  witness:p.witness.trim(),language,need:'gm-witnessed-occupation',
  nonAssumedKinship:true,nonAssumedConsent:true,
  noInventedFundsOrRanks:true,mechanicalFoundationVersion:w.mechanicsVersion===2?2:1,
   ...(w.mechanicsVersion===2&&require('../rules/congenital-origins').supportsCatalogue(w.constitutionCatalogueVersion,2)?{constitutionCatalogueVersion:w.constitutionCatalogueVersion}:{})};
 const sourceHash=hash(b);
 const rngState=Crypto.createHash('sha256')
  .update(w.worldSeed+'|'+id+'|'+sourceHash+'|life-v1').digest().readUInt32BE(0)||0x91e10da5;
 const actor={id,actorId:'emergent:'+id,origin:GM_ORIGIN,
  birthSource:b,originHash:sourceHash,
  name:b.name,profession:b.initialProfession,purpose:b.purpose,
  personality:b.personality,language,homeLocationId:b.locationId,
  regionId:b.regionId,polity,status:'active',
  ageBand:'not established',family:null,ancestry:null,inheritance:null,
  practicedDisciplines:[],knownTechniques:[],
  // An unknown GM-authored purse never becomes free tangible currency.
  funds:0,cashScales:0,fatigue:0,competence:1,
  rngState,lastTickDay:day,shift:null,
  history:[{day,type:'gm-witnessed-life-start',regionId:b.regionId,
   sourceHash,observed:true}]};
 actor.career=Careers._debug.initial(actor);
 actor.mechanicalFoundation=Mechanics.build(w,actor);
 actor.shift=shift(actor,day,w);
 if(!actor.shift||!verify(w,actor))
  throw Error('The new GM individual lacks a valid witnessed local life and independent schedule');
 t.people[id]=actor;
 t.history.push({day,kind:'gm-witnessed-emergence',personId:id,
  originHash:sourceHash,regionId:b.regionId});
 if(t.history.length>120)t.history.shift();
 require('../rules/core').event(s,'story','A personally witnessed individual is recorded: '+actor.name,{
  source:GM_ORIGIN,personId:id,actorId:actor.actorId,
  sourceHash,location:site.id,noContractOrConsent:true,
  noFreeRankOrGoods:true,noInventedBackstoryForOtherActors:true});
 return {registered:true,npcId:actor.actorId,name:actor.name,
  profession:actor.profession,location:site.id,day,
  noAssumedConsent:true,noFreeMoneyOrPower:true,
  usesExistingLivingPersonLedger:true};
}
// An established GM person already has the ORIGINAL independent career
// engine, but cannot independently work until at least one real duty is
// sourced. This records an observed professional possibility; it does not
// perform work, guarantee a job, appoint a teacher or issue a wage.
function authorWitnessedDuty(s,params={}){
 const keys=['npcId','id','role','method','goal','domain','witness'];
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).sort().join('|')!==keys.sort().join('|'))
  throw Error('A witnessed person duty needs only the existing person, genuine practical method, role, goal, domain and original scene quotation; no invented wage, power or outcome');
 const {npcId,id,role,method,goal,domain,witness}=params;
 const w=require('./simulation').peek(s),
  p=typeof npcId==='string'&&npcId.startsWith('emergent:')?
   w?.emergentPeople?.people?.[npcId.slice('emergent:'.length)]:null,
  scene=s.chatRuntime?.scene||'',
  day=Math.floor(s.world.minutes/DAY);
 if(s.campaign?.openingState!=='authored'||!p||p.origin!==GM_ORIGIN||
    !verify(w,p)||p.actorId!==npcId||
    !scene.includes(p.name)||typeof witness!=='string'||
    witness.length<24||!scene.includes(witness)||
    !presence(w,npcId,s.world.location,day)||
    s.encounter||s.battle)
  throw Error('An actually introduced, personally present GM worker and original witnessed professional scene are required; no remote job or forced availability');
 const result=Careers.authorDuty(w,p,{id,role,method,goal,domain,
  effect:null,institutionId:null,day,witness,observedSceneDay:day});
 return {...result,npcId:p.actorId,person:p.name,
  originalCareerOwner:true,noCompletedWork:true,noEmployerOrTeachingLicence:true,
  noNewMoneyOrTimeOrDice:true};
}
function retireWitnessedDuty(s,params={}){
 const keys=['npcId','id','reason'];
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).sort().join('|')!==keys.sort().join('|'))
  throw Error('Retire only an original known work duty with a genuinely witnessed change, not a chosen wage or personal outcome');
 const {npcId,id,reason}=params,w=require('./simulation').peek(s),
  p=typeof npcId==='string'&&npcId.startsWith('emergent:')?
   w?.emergentPeople?.people?.[npcId.slice('emergent:'.length)]:null,
  scene=s.chatRuntime?.scene||'',day=Math.floor(s.world.minutes/DAY);
 if(s.campaign?.openingState!=='authored'||!p||p.origin!==GM_ORIGIN||
    !verify(w,p)||p.actorId!==npcId||
    !scene.includes(p.name)||typeof reason!=='string'||
    reason.trim().length<20||!scene.includes(reason)||
    s.encounter||s.battle)
  throw Error('A real GM worker, unchanged original identity and directly established source for a later duty change are needed');
 return {...Careers.retireDuty(w,p,{id,day,reason}),
  npcId:p.actorId,noInventedDismissalOrWages:true,
  noWorkOrTimeOrDice:true};
}
function witnessedDutyStatus(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).join('|')!=='npcId'||
    typeof params.npcId!=='string')
  throw Error('Inspect only the already known witnessed worker, not a new or remote workforce');
 const w=require('./simulation').peek(s),id=params.npcId,
  p=id.startsWith('emergent:')?
   w?.emergentPeople?.people?.[id.slice('emergent:'.length)]:null;
 if(!p||p.origin!==GM_ORIGIN||!verify(w,p)||p.actorId!==id)
  return {known:false};
 return {known:true,npcId:p.actorId,name:p.name,
  witnessedDuties:Careers.authoredDutyStatus(p),
  noPrivateCompetenceOrNewWorkExposed:true,
  noAutomaticEmploymentOrTeachingLicence:true};
}

function gmStatus(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).some(k=>k!=='npcId'))throw Error('Only a known GM individual may be inspected');
 const w=require('./simulation').peek(s),t=w.emergentPeople?.people||{};
 const entries=Object.values(t).filter(q=>q.origin===GM_ORIGIN&&
  (p.npcId===undefined||q.actorId===p.npcId));
 if(p.npcId!==undefined&&!entries.length)return {known:false};
 return {people:entries.map(q=>{
  if(!verify(w,q))throw Error('GM individual source was altered');
  const shift=presence(w,q.actorId,s.world.location,Math.floor(s.world.minutes/1440),s.world.minutes%DAY);
  return {npcId:q.actorId,name:q.name,profession:q.profession,
   personallyIntroducedAt:q.birthSource.locationId,
   observedHere:!!shift,
   noGuaranteedAvailabilityOrConsent:true};
 })};
}

function siteFor(regionId){
 const reg=Atlas.R[regionId];
 if(!reg)return null;
 return (reg.loc||[]).find(loc=>
  Engine.LOCATIONS[loc]&&Atlas.LOCATION_REGION[loc]===regionId)||null;
}
function individualSite(w,p){
 if(p.origin===GM_ORIGIN&&p.regionId===p.birthSource.regionId&&
  supportedSite(w,p.homeLocationId,p.regionId))
  return p.homeLocationId;
 return siteFor(p.regionId);
}
function shift(p,day,w=null){
 const site=w?individualSite(w,p):siteFor(p.regionId);
 if(!site||p.status!=='active')return null;
 const body={source:SHIFT,npcId:p.actorId,actorId:p.actorId,
  personId:p.id,name:p.name,profession:p.profession,polity:p.polity,
  originHash:p.originHash,location:site,
  scheduledAtDay:day,fromDay:day,throughDay:day+5};
 return {...body,hash:hash(body)};
}
// A witnessed introduction establishes an individual, not a permanent fixture.
// Later attendance is stable per person/day, not rerolled when Maddoc visits.
function gmOnSite(p,day){
 if(day===p.birthSource.day)return p.birthSource.historicalJournal===undefined&&
  p.birthSource.historicalJourneyHash===undefined;
 if(day<p.birthSource.day)return false;
 const digest=Crypto.createHash('sha256').update(
  p.originHash+'|'+day+'|ordinary-local-attendance-v1').digest();
 const n=digest.readUInt32BE(0)/4294967296;
 // Workplaces are visited more often than incidental sites, but never always.
 const livelihood=/handler|worker|craft|surveyor|farmer|repair/i.test(p.profession);
 return n<(livelihood?.57:.42);
}
function presence(w,id,location,day,minute){
 if(typeof id!=='string'||!id.startsWith('emergent:')||
  !Number.isInteger(day))return null;
 const p=w.emergentPeople?.people?.[id.slice('emergent:'.length)];
 if(!verify(w,p)||p.actorId!==id||p.status!=='active')return null;
 const visitor=require('../rules/independent-sapient-terrestrial-journey'),
  queryMinute=minute===undefined?day*1440:day*1440+minute,
  visiting=visitor.position(p,queryMinute);
 const generalTravel=require('../rules/independent-person-travel'),
  routePosition=w.mechanicsVersion===2?generalTravel.position(p,queryMinute):null;
 if(routePosition?.invalid||routePosition?.inTransit)return null;
 if(routePosition?.arrived){
  if(routePosition.location!==location)return null;
  return generalTravel.arrivalPresence(p,queryMinute,location);
 }
 const patientAid=require('../rules/tactical-wild-patient-aid-journey'),
  aidPosition=w.mechanicsVersion===2&&p.originalWildPatientAidJourneys?
   patientAid.position(p,queryMinute):null;
 if(aidPosition?.invalid||aidPosition?.inTransit)return null;
 if(aidPosition?.arrived){
  if(aidPosition.location!==location)return null;
  return patientAid.arrivalPresence(p,queryMinute,location);
 }
 if(visiting?.invalid||visiting?.inTransit)return null;
 if(visiting?.arrived){
  if(visiting.location!==location)return null;
  const first=(p.originalSapientTerrestrialJourneys||[]).find(x=>x.source.departed),
   home=first?.source.from,
   afterRealHomecoming=visiting.location===home&&
    day>Math.floor(visiting.arrivalMinute/1440);
  // The signed homecoming day itself never creates a completed paid shift.
  // Ordinary attendance may resume only on a LATER original day, with the
  // same independent source person, actual work shift and normal ecology.
  if(!afterRealHomecoming)return visitor.visitorPresence(p,queryMinute,location);
 }
 if(!supportedSite(w,location,p.regionId))return null;
 if(p.originalRiftRealmJourney){const walk=require('../rules/independent-original-rift-realm-walking');
  if(minute===undefined?walk.awayDuring(p,day*1440,(day+1)*1440):walk.awayAt(p,day*1440+minute))return null;
 }
 const sh=p.shift;
 if(p.origin===GM_ORIGIN&&(!gmOnSite(p,day)||
  minute!==undefined&&(minute<8*60||minute>=18*60)))return null;
 if(!sh||sh.source!==SHIFT||sh.npcId!==id||
  sh.actorId!==id||sh.personId!==p.id||sh.name!==p.name||
  sh.profession!==p.profession||sh.originHash!==p.originHash||
  sh.location!==location||sh.polity!==p.polity||
  sh.fromDay>day||sh.throughDay<day||
  sh.throughDay-sh.fromDay!==5||
  sh.scheduledAtDay!==sh.fromDay||sh.fromDay>p.lastTickDay||
  individualSite(w,p)!==location)return null;
 const {hash:seal,...body}=sh;
 return hash(body)===seal?structuredClone(sh):null;
}
function live(w,p,day,s=null){
 if(!verify(w,p))throw Error('Unverified independent person cannot act');
 if(p.lastTickDay>=day)return;
 // A general original journey never creates invisible home-shift earnings.
 // This applies regardless of why the individual chose to travel.
 if(w.mechanicsVersion===2&&
  require('../rules/independent-person-travel').awayFromHome(p,day*1440)){
  p.lastTickDay=day;p.shift=shift(p,day,w);
  p.history.push({day,type:'independent-life',
   choice:'verified-person-route-no-assumed-home-work-or-return',observed:false});
  if(p.history.length>24)p.history.shift();
  return;
 }
 // A historical patient-aid departure never creates invisible home-shift earnings or
 // unobserved teleportation back to the original workplace.
 if(w.mechanicsVersion===2&&p.originalWildPatientAidJourneys&&
  require('../rules/tactical-wild-patient-aid-journey').awayFromHome(p,day*1440)){
  p.lastTickDay=day;p.shift=shift(p,day,w);
  p.history.push({day,type:'independent-life',
   choice:'patient-aid-journey-no-assumed-home-work-or-return',observed:false});
  if(p.history.length>24)p.history.shift();
  return;
 }
 if(require('../rules/independent-sapient-terrestrial-journey').awayDuring(p,p.lastTickDay*1440,day*1440)){
  p.lastTickDay=day;p.shift=shift(p,day,w);
  p.history.push({day,type:'independent-life',choice:'verified-independent-terrestrial-visitor-absence-from-home-work',regionId:p.regionId,observed:false});
  if(p.history.length>24)p.history.shift();return;
 }
 if(p.originalRiftRealmJourney&&require('../rules/independent-original-rift-realm-walking').awayDuring(p,p.lastTickDay*1440,day*1440)){
  // No simultaneous mortal work, wages, relocation or inferred foreign rest.
  p.lastTickDay=day;p.shift=shift(p,day,w);
  p.history.push({day,type:'independent-life',choice:'foreign-realm-absence-no-assumed-duty',regionId:p.regionId,observed:false});
  if(p.history.length>24)p.history.shift();return;
 }
 // Same physical person, same original wound record. Ordinary fatigue
 // recovery must never erase real wounds or permit work after death.
 const combatCondition=s?
  require('../rules/unified').currentNpcWoundCondition(s,p.actorId):null,
  combatBlocked=!!combatCondition?.workAndOrdinaryPracticeBlocked;
 const eco=w.ecosystems[p.regionId],host=w.countries[p.polity],
  region=Atlas.R[p.regionId];
 if(!eco||!host)throw Error('Living people require actual home ecology and polity');
 const x=p.status==='recovering'||combatBlocked?null:draw(p),pressure=eco.pressure>74||eco.quality<28||
  host.stability<28;
 let choice,jobOutcome=null;
 if(combatBlocked){
  // Only the ORIGINAL clinical/wound owner can clear injuries. Existing
  // normal rest may ease ordinary fatigue but cannot heal wound boxes.
  if(!combatCondition.terminal){
   p.fatigue=clamp(p.fatigue-20);
   // Independent occupational recovery and canonical wounds are distinct.
   // In v2 a completed sixday may finish the original fatigue recovery
   // even while a wound STILL prohibits every job/practice. Otherwise
   // recovering status blocks the actual personal-room sleep owner forever.
   // This does not restore Stamina, clear a wound, issue a working shift,
   // simulate travel or draw another die. V1 history stays unchanged.
   if(s.mechanicsVersion===2&&p.status==='recovering'&&p.fatigue<=55)
    p.status='active';
  }
  choice=combatCondition.terminal?'original-combat-death-no-activity':
   'rest-from-original-combat-condition';
 }else if(p.status==='recovering'){
  // The original real-work strain uses the SAME fatigue and presence state.
  // It heals with actual elapsed sixday world time, not an invented clinic,
  // second injury pool, mandatory fixed course or automatic employment.
  p.fatigue=clamp(p.fatigue-22);
  if(p.fatigue<=55)p.status='active';
  choice='physical-recovery-from-work';
 }else if(p.fatigue>73){
  p.fatigue=clamp(p.fatigue-20);choice='rest-and-recover';
 }else if(pressure&&x<.40){
  const neighbors=(region.neighbors||[]).filter(n=>
   Atlas.R[n]&&Atlas.R[n].polity===p.polity&&
   w.ecosystems?.[n]?.quality>eco.quality);
  if(neighbors.length){
   const next=neighbors[Math.floor(draw(p)*neighbors.length)];
   p.regionId=next;p.status='relocated';choice='voluntarily-relocate';
  }else{p.funds=clamp(p.funds-2);choice='seek-safe-work';}
 }else if(p.origin===GM_ORIGIN&&
   !(p.career?.authoredDuties||[]).some(d=>d.status==='available'&&d.regionId===p.regionId)){
  // GM-authored work is a possibility, not permission to give them a
  // randomly chosen profession or unproved paid work on a time tick.
  p.fatigue=clamp(p.fatigue-2);choice='independent-unverified-priorities';
 }else if(host.prosperity>40&&x<.72){
  // Work actually resolves against the local problem with the person's own
  // skill, potential and independent RNG. Simply reaching another sixday
  // creates NO professional PP, experience, rank, Circle or magical technique.
  jobOutcome=Careers.work(w,p,day);
  choice='livelihood-work';
 }else{
  p.funds=clamp(p.funds-1);
  p.fatigue=clamp(p.fatigue-3);
  choice='independent-priorities';
 }
 if(p.status==='relocated'&&choice!=='voluntarily-relocate')
  p.status='active';
 p.lastTickDay=day;
 p.shift=combatBlocked?null:shift(p,day,w);
 p.history.push({day,type:'independent-life',choice,
  ...(combatBlocked?{originalCombatantId:combatCondition.combatantId,
   originalCombatantEntrySeal:combatCondition.originalEntrySeal,
   originalWoundWorkBlocked:true}:{}),
  regionId:p.regionId,
  ...(jobOutcome?{professionalWorkHash:jobOutcome.receiptHash,
   actualResult:jobOutcome.success?'completed':'attempted'}:{}),
  observed:false});
 if(p.history.length>24)p.history.shift();
}
// Combat decisions belong to the SAME autonomous person as their original
// career and everyday choices. One independent personal RNG draw, not a player
// directive, determines whether the adult voluntarily risks interposing when
// the independently acting beast has already committed to attack.
// An offered purchased weapon is not a new friendship, following order,
// licence, rank or promise to fight. Reuse the ORIGINAL personal choice stream
// to accept/decline this real item while its witnessed offer still exists.
const WEAPON_GIFT_CHOICE='original-independent-person-mundane-weapon-gift-choice-v1';
function giftChance(personality,fatigue){
 if(!['reserved','curious','steady','independent'].includes(personality)||
  !Number.isInteger(fatigue)||fatigue<0||fatigue>100)
  throw Error('The original independent person has no valid current choice condition');
 return Math.max(.08,Math.min(.65,
  (personality==='curious'?.52:personality==='steady'?.41:
   personality==='independent'?.31:.23)-
  (fatigue>=60?.16:fatigue>=35?.07:0)));
}
function verifyOriginalWeaponGiftChoice(q){
 if(!q||q.origin!==WEAPON_GIFT_CHOICE||
  !/^emergent:person_[0-9]+$/.test(q.actorId||'')||
  !/^[a-f0-9]{64}$/.test(q.personOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.originalPurchasedAssetRoot||'')||
  !/^[a-f0-9]{64}$/.test(q.sourceShiftHash||'')||
  typeof q.item!=='string'||!/^[a-z_]{3,60}$/.test(q.item)||
  !Number.isInteger(q.minute)||q.minute<0||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !Number.isInteger(q.fatigueAtOffer)||
  !['reserved','curious','steady','independent'].includes(q.personalityAtOffer)||
  typeof q.accepted!=='boolean'||
  q.noCompulsoryFighting!==true||
  q.noLearnedTechniqueOrSupernaturalPower!==true)return false;
 try{
  return q.chance===giftChance(q.personalityAtOffer,q.fatigueAtOffer)&&
   q.accepted===(q.rngAfter/4294967296<q.chance);
 }catch{return false;}
}
function considerOriginalWeaponGift(w,p,{item,originalPurchasedAssetRoot,sourceShiftHash,minute}={}){
 if(!verify(w,p)||p.status!=='active'||
  !/^[a-f0-9]{64}$/.test(originalPurchasedAssetRoot||'')||
  !/^[a-f0-9]{64}$/.test(sourceShiftHash||'')||
  !/^[a-z_]{3,60}$/.test(item||'')||
  !Number.isInteger(minute)||minute<0)
  throw Error('An actually present, individually living person needs a real paid item before consenting');
 const rngBefore=p.rngState,drawn=draw(p),
  chance=giftChance(p.personality,p.fatigue);
 const source={origin:WEAPON_GIFT_CHOICE,actorId:p.actorId,
  personOriginHash:p.originHash,item,originalPurchasedAssetRoot,
  sourceShiftHash,minute,rngBefore,rngAfter:p.rngState,
  personalityAtOffer:p.personality,fatigueAtOffer:p.fatigue,chance,
  accepted:drawn<chance,noCompulsoryFighting:true,
  noLearnedTechniqueOrSupernaturalPower:true};
 if(!verifyOriginalWeaponGiftChoice(source))
  throw Error('The original individual item offer decision failed exact replay');
 return {source,sourceHash:hash(source)};
}
// An individual can decide to use an actual PREVIOUSLY PURCHASED mundane
// weapon only after its original item-owner/consent sources verify ownership
// and an on-scene witness establishes that the weapon is already readied.
// This is one bounded independent decision, not a class/weapon skill grant.
// Same independent person's original RNG decides whether to take a
// physically witnessed safe overnight rest. The original Combat owner
// handles ALL eventual Stamina and Light-wound recovery, not this module.
const ORIGINAL_NIGHT_SLEEP='original-independent-human-witnessed-night-sleep-v1';
function originalNightChance(personality,fatigue){
 const base={curious:71,steady:82,independent:68,reserved:77}[personality];
 if(!Number.isInteger(base)||!Number.isInteger(fatigue)||fatigue<0||fatigue>100)
  throw Error('Original individual sleep intent lacks a current real personality or fatigue');
 return Math.min(94,base+(fatigue>=50?9:0));
}
function verifyOriginalNightChoice(q){
 if(!q||q.origin!==ORIGINAL_NIGHT_SLEEP||
  !/^emergent:person_[0-9]+$/.test(q.actorId||'')||
  !/^[a-f0-9]{64}$/.test(q.individualOriginHash||'')||
  !/^[a-f0-9]{64}$/.test(q.originalCombatEntrySeal||'')||
  !/^[a-f0-9]{64}$/.test(q.sourceShiftHash||'')||
  !/^[a-f0-9]{64}$/.test(q.sceneWitnessHash||'')||
  !['curious','steady','independent','reserved'].includes(q.personality)||
  !Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100||
  !Number.isInteger(q.startMinute)||q.startMinute<0||
  !Number.isInteger(q.day)||q.day!==Math.floor(q.startMinute/1440)||
  typeof q.location!=='string'||!q.location||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.rngAfter)||q.rngAfter<1||
  q.rngAfter!==nextRng(q.rngBefore)||
  !Number.isInteger(q.roll)||q.roll<1||q.roll>100||
  !Number.isInteger(q.chance)||q.chance!==originalNightChance(q.personality,q.fatigue)||
  typeof q.accepted!=='boolean'||
  q.noForcedRestOrInferredHousing!==true||
  q.noAutomaticMedicalCareOrPower!==true)
  return false;
 return q.roll===1+Math.floor(q.rngAfter/4294967296*100)&&
  q.accepted===(q.roll<=q.chance);
}
function considerOriginalOvernightSleep(w,p,details={}){
 const {startMinute,sourceShiftHash,sceneWitnessHash,originalCombatEntrySeal,location}=details;
 if(!verify(w,p)||p.status!=='active'||
  !Number.isInteger(startMinute)||startMinute<0||
  !/^[a-f0-9]{64}$/.test(sourceShiftHash||'')||
  !/^[a-f0-9]{64}$/.test(sceneWitnessHash||'')||
  !/^[a-f0-9]{64}$/.test(originalCombatEntrySeal||'')||
  typeof location!=='string'||!location)
  throw Error('An authentic living individual and witnessed original sleeping place are required');
 const before=p.rngState,roll=1+Math.floor(draw(p)*100),
  chance=originalNightChance(p.personality,p.fatigue),
  source={origin:ORIGINAL_NIGHT_SLEEP,actorId:p.actorId,
   individualOriginHash:p.originHash,
   originalCombatEntrySeal,sourceShiftHash,sceneWitnessHash,
   startMinute,day:Math.floor(startMinute/1440),location,
   personality:p.personality,fatigue:p.fatigue,
   rngBefore:before,rngAfter:p.rngState,roll,chance,
   accepted:roll<=chance,
   noForcedRestOrInferredHousing:true,
   noAutomaticMedicalCareOrPower:true};
 if(!verifyOriginalNightChoice(source))
  throw Error('Original independent overnight intent failed personal choice replay');
 return {source,sourceHash:hash(source)};
}
function chooseOriginalArmedBeastStrike(s,actorId,techniqueId=null){
 const w=require('./simulation').peek(s),p=w?.emergentPeople?.
  people?.[actorId?.slice('emergent:'.length)],
  f=s.battle;
 if(!p||p.actorId!==actorId||!verify(w,p)||
  !f||f.mode!=='wounds-v1'||f.enemyId!=='beast:'+f.beastId||
  !f.enemyBehavior||s.encounter)
  throw Error('Only a real independent person facing the original wild beast may decide');
 const Gear=require('../rules/equipment'),
  Health=require('../rules/unified'),
  Combat=require('../rules/combat'),
  source=techniqueId===null?Gear.verifiedIndependentWeapon(s,actorId):null,
  spell=techniqueId==='qi_strike'?require('../rules/independent-original-qi-strike').profile(s,p):
   ['arcane_spark','arcane_ward'].includes(techniqueId)?require('../rules/independent-original-basic-techniques').profile(s,p,techniqueId):null,
  condition=Health.currentNpcWoundCondition(s,actorId),
  human=condition&&Combat.get(s,condition.combatantId);
 if((!source&&!spell)||!human||condition.workAndOrdinaryPracticeBlocked||
  p.status!=='active'||p.fatigue>75||
  p.ageBand!=='adult, exact birthday not established')
  throw Error('An independently armed adult must be actually fit and equipped for this choice');
 const day=Math.floor(s.world.minutes/DAY),
  minute=s.world.minutes%DAY,
  seen=require('./person-presence').resolve(
   w,actorId,s.world.location,day,minute),
  weaponText=source?.item.replace(/_/g,' '),
  ward=techniqueId==='arcane_ward';
 if(!seen?.presence||seen.presence.hash!==p.shift?.hash||
  seen.presence.originHash!==p.originHash||
  human.npcOrigin?.location!==s.world.location||
  !s.chatRuntime?.scene?.includes(
   spell?p.name+(ward?' prepares Arcane Ward to interpose beside the player':techniqueId==='qi_strike'?' prepares Qi Strike beside the player':' prepares Arcane Spark beside the player'):
    p.name+' holds the '+weaponText+' ready beside the player')||(ward&&human.ward?.steps>0))
  throw Error('A current witnessed already-readied genuine weapon is required for independent human strike');
 const before=p.rngState,choice=draw(p),chance=Math.max(.08,Math.min(.72,
   (p.personality==='curious'?.46:p.personality==='steady'?.38:
    p.personality==='independent'?.32:.20)+
   (f.enemyBehavior.style==='predatory'?.10:0)-
   (p.fatigue>=50?.14:0))),
  attacks=choice<chance,
  body={origin:'original-armed-individual-beast-strike-choice-v1',
   actorId,originalPersonOriginHash:p.originHash,
   physicalEntrySeal:human.npcOrigin.seal,
   originalPaidWeaponSourceHash:source?.originalSourceHash??null,
   ...(spell?{techniqueId,originalTechniqueSourceHash:spell.source,
    ...(spell.preparedVariation?{preparedVariation:spell.preparedVariation,staminaAtChoice:human.stamina}:{}),
    personality:p.personality,fatigue:p.fatigue,predatoryThreat:f.enemyBehavior.style==='predatory',
    ...(ward?{protectiveInterposition:true}:{})}:{}),
   beastId:f.beastId,battleStartedAt:f.startedAt,round:f.round,
   worldMinute:s.world.minutes,sceneLocation:s.world.location,
   personalRngBefore:before,personalRngAfter:p.rngState,
   originalPersonalDraw:choice,sourceChance:chance,
   choseStrike:attacks,noForcedAllyOrPlayerControlledDamage:true};
 const decisionSourceHash=hash(body);
 require('../rules/core').event(s,'combat',
  attacks?p.name+' independently commits to '+(ward?'interpose with Arcane Ward.':techniqueId==='qi_strike'?'use Qi Strike.':spell?'cast Arcane Spark.':'strike with the witnessed weapon.'):
   p.name+(ward?' chooses not to interpose.':' chooses not to attack.'),{
   origin:body.origin,actorId,...(spell?{techniqueId}:{weapon:source.item}),round:f.round,
   choseStrike:attacks,decisionSourceHash,
   noPlayerControlOfCombatChoice:true});
 return {actorId,combatantId:condition.combatantId,
  choosesStrike:attacks,weaponSource:source,...(spell?{techniqueId,decision:body}:{}),
  choiceSourceHash:decisionSourceHash};
}
function chooseEmergencyInterposition(s,actorId){
 const w=require('./simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId?.slice('emergent:'.length)];
 if(!p||p.actorId!==actorId||!verify(w,p)||
  p.birthSource?.mechanicalFoundationVersion!==1)
  throw Error('An original independently verified living person must decide');
 const f=s.battle;
 if(!f||f.mode!=='wounds-v1'||!f.beastId||
  f.enemyId!=='beast:'+f.beastId||
  s.encounter)
  throw Error('An established current independent beast threat is required');
 const Health=require('../rules/unified'),
  Combat=require('../rules/combat'),
  condition=Health.currentNpcWoundCondition(s,actorId),
  c=condition&&Combat.get(s,condition.combatantId);
 if(!condition||!c||condition.workAndOrdinaryPracticeBlocked||
  p.status!=='active'||p.fatigue>75||p.ageBand!=='adult, exact birthday not established')
  throw Error('The independently present adult is not physically able to intervene');
 const day=Math.floor(s.world.minutes/DAY),minute=s.world.minutes%DAY,
  present=require('./person-presence').resolve(
   w,actorId,s.world.location,day,minute);
 if(!present?.presence||present.presence.hash!==p.shift?.hash||
  present.presence.originHash!==p.originHash||
  c.npcOrigin?.location!==s.world.location||
  !s.chatRuntime?.scene?.includes(p.name+' stands beside the player'))
  throw Error('The person must actually be present and witnessed at this dangerous scene');
 const before=p.rngState,roll=draw(p),
  chance=Math.max(.08,Math.min(.55,
   .32+(f.enemyBehavior?.style==='predatory'?.13:0)-
   (p.fatigue>=50?.12:0))),
  interposes=roll<chance,
  source={origin:'original-independent-human-defensive-interposition-v1',
   actorId,individualOriginHash:p.originHash,
   physicalEntrySeal:c.npcOrigin.seal,
   dangerBeastId:f.beastId,dangerStartedAt:f.startedAt,round:f.round,
   worldMinute:s.world.minutes,location:s.world.location,
   independentRngBefore:before,independentRngAfter:p.rngState,
   choiceDraw:roll,threshold:chance,
   freelyChosen:interposes,
   noObligatedAllyOrPartnership:true,noExtraBeastAttack:true};
 const proofHash=hash(source);
 // This witness belongs to the existing combat event stream. No party,
 // friendship, supernatural level or parallel NPC combat ledger is created.
 require('../rules/core').event(s,'combat',
  interposes?p.name+' independently steps between the danger and the player.':
   p.name+' chooses not to enter the dangerous exchange.',{
   origin:source.origin,actorId,individualOriginHash:p.originHash,
   physicalEntrySeal:source.physicalEntrySeal,
   sourceHash:proofHash,round:f.round,
   chosenInterposition:interposes,sourcePrivateToGM:true});
 return {actorId,combatantId:condition.combatantId,
  chosenInterposition:interposes,sourceHash:proofHash,
  actualChoice:source};
}
function sixday(s,w,day){
 if(!Number.isInteger(day)||day<0)throw Error('A real completed sixday is required for individual person lives');
 const t=ensure(w);
 if(t.lastSixday>=day)return {created:0,updated:0};
 let updated=0;
 for(const p of Object.values(t.people)){live(w,p,day,s);updated++;}
 // An emerging person has a local economic/ecological cause. Select across
 // ALL supported regions independently of the player's location. This is
 // not a fixed population count; it models key individuals whose actions
 // become materially relevant in world history.
 const reg=Atlas.regions[Math.floor(draw(t)*Atlas.regions.length)],
  d=sourceDemand(w,reg);
 let created=0;
 if(d){
  const local=Object.values(t.people).filter(x=>
   x.regionId===reg.id&&x.status!=='recovering').length;
  const economicScope=clamp((w.countries[reg.polity].prosperity+
   w.ecosystems[reg.id].pressure)/30,1,9);
  // This scales meaningful new key-person emergence to continuing local
  // needs, but NEVER declares a region full or caps its population/roles.
  // More active workers make another similarly situated arrival less likely.
  const need=Math.max(1,Math.round(economicScope+
   (d.kind==='habitat-care'?2:0))),
   likelihood=clamp((d.kind==='habitat-care'?.87:.68)*
    (need/(need+local*.6)),.06,.92);
  if(draw(t)<likelihood){
   const p=make(w,t,day,d);p.shift=shift(p,day,w);created=1;
  }
 }
 t.lastSixday=day;
 return {created,updated};
}
function heardStatus(s,w){
 const records=s.table?.emergentConversations?.records||[];
 if(!Array.isArray(records))throw Error('Invalid personally witnessed conversation history');
 return {knownPeople:records.slice(-25).map(r=>({
  npcId:r.npcId,name:r.name,profession:r.profession,
  lastMetAt:r.location,day:r.day,heard:r.heard,
  ...(r.question?{asked:r.question,answerKind:r.answerKind}:{} )
 })),note:'Only what was witnessed personally is known. An absent person’s location, finances, personal choices and heritage remain private.'};
}
// Compose a *person's* bounded public answer from actual existing biography,
// working circumstances, region and culture. Their polity is background,
// NOT a template for belief, ethics, temperament or automatic agreement.
function localReply(s,p,question){
 const q=question.toLowerCase(),home=Atlas.R[p.birthSource.regionId],
  culture=Atlas.C[Atlas.P[p.birthSource.polity]?.culture],
  loc=require('./lived-places').location(s);
 const voice={
  reserved:'I can tell you this much. ',
  curious:'What brought you to ask? ',
  steady:'Here is what I know. ',
  independent:'I can speak for myself, at least. '
 }[p.personality]||'';
 const lowerFirst=x=>x[0].toLowerCase()+x.slice(1);
 if(/\b(?:road|roads|route|routes|path|paths|directions|where can i go)\b/.test(q))
  return {kind:'public-routes',spoken:voice+
   (loc.exits?.length?'The known paths from '+loc.name+' lead to '+
    loc.exits.map(id=>Engine.LOCATIONS[id]?.name).filter(Boolean).join(', ')+
    '. A road is not a promise of safe passage.':
    'I cannot substantiate a particular route out of '+loc.name+' yet.'),
   source:'Public routes of the currently witnessed local scene'};
 if(/\b(?:language|tongue|speech|dialect)\b/.test(q))
  return {kind:'individual-language',spoken:voice+
   'The language recorded in the place where my work began is '+p.language+
   '. That tells you nothing certain about another person.',
   source:'Individual established spoken language and origin'};
 if(/\b(?:custom|customs|tradition|traditions|culture|festival|home|homeland|from originally)\b/.test(q)&&
    home&&culture)
  return {kind:'home-culture',spoken:voice+
   'Around '+home.name+', '+lowerFirst(culture.customs)+' '+
   'That is a regional custom, not a rule for how every person there thinks.',
   source:'Published regional customs of '+culture.name+' and this person’s established place of origin'};
 if(/\b(?:work|working|job|profession|livelihood|task|need|needs|concern|concerns|craft|trade|help)\b/.test(q))
  return {kind:'individual-work',spoken:voice+
   'My work here is '+p.profession+'. I am trying to '+
   lowerFirst(p.purpose).replace(/[.!?]+$/,'')+
   '. That is the work I can speak for, not an offer or a promise.',
   source:'This individual’s causally established occupation and present purpose'};
 if(/\b(?:weather|rain|mist|wind)\b/.test(q))
  return {kind:'observed-weather',spoken:voice+
   'From here, the weather is '+s.world.weather+'.',
   source:'Actually observable local weather at the active scene'};
 return {kind:'unverified',spoken:voice+
  'I would rather not give you an answer I cannot substantiate. You can ask what I have actually seen here.',
  source:'No individual witnessed evidence supports a specific answer'};
}
function meet(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).sort().join('|')!=='npcId|question'||
  typeof params.npcId!=='string'||typeof params.question!=='string'||
  params.question.trim().length<5||params.question.length>600)
  throw Error('An in-person conversation requires a real local person and a player-authored question, not chosen answers or consent');
 if(s.battle||s.encounter)throw Error('Resolve actual immediate encounters before a considered local conversation');
 if(s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok')
  throw Error('An incapacitated character cannot hold this conversation');
 const w=require('./simulation').peek(s),now=Math.floor(s.world.minutes/DAY),
  sh=presence(w,params.npcId,s.world.location,now,s.world.minutes%DAY),
  p=w.emergentPeople?.people?.[params.npcId.slice(9)];
 if(!sh||!p||!verify(w,p))
  throw Error('That person is not independently witnessed as available at the current scene');
 const records=s.table?.emergentConversations?.records||[];
 if(!Array.isArray(records))
  throw Error('Invalid personally witnessed conversation history');
 const question=params.question.trim(),today=records.filter(r=>
  r.npcId===p.actorId&&r.day===now);
 if(s.table?.emergentConversations?.lastByDay?.[p.id]===now&&!today.length)
  throw Error('An earlier conversation has no intact witness; cannot reroll the person’s decision');
 const repeated=today.find(r=>r.question===question);
 if(repeated)
  return {met:true,npcId:p.actorId,name:p.name,profession:p.profession,
   spoke:repeated.spoke??true,heard:repeated.heard,
   answerKind:repeated.answerKind||'earlier-witnessed',
   message:p.name+' already gave this answer; no new exchange occurred.',
   alreadyAsked:true,minutes:0,noRoll:true,
   noAutomaticTeaching:true,noContract:true,noCompulsoryFees:true};
 const recent=today.at(-1);
 // A new subject is legitimate; it is not a new roll to coerce someone who
 // already declined the same meeting. The existing direct witness owns consent.
 let earlierAgreed=recent?.spoke;
 if(recent&&typeof earlierAgreed!=='boolean'){
  const event=s.log.find(e=>hash(e)===recent.eventHash&&
   e.details?.origin==='emergent-person-local-conversation');
  earlierAgreed=event?.details?.independentlyAgreed;
  if(typeof earlierAgreed!=='boolean')
   throw Error('Earlier individual conversation has no valid independent decision witness');
 }
 if(recent&&earlierAgreed===false)
  return {met:true,npcId:p.actorId,name:p.name,profession:p.profession,
   spoke:false,heard:recent.heard,answerKind:'declined',
   message:p.name+' has already declined further conversation under these circumstances.',
   alreadyDeclined:true,minutes:0,noRoll:true,
   noAutomaticTeaching:true,noContract:true,noCompulsoryFees:true};
 const duration=recent?6:MINUTES,minute=s.world.minutes%DAY;
 if(minute<8*60||minute+duration>18*60)
  throw Error('The person is not currently available for a conversation during this witnessed shift');
 const strained=p.fatigue>66||w.countries[p.polity].stability<27,
  cooperative=recent?true:draw(p)<(strained?.38:.74),
  grounded=cooperative?localReply(s,p,question):null,
  heard=grounded?.spoken||
   'I have responsibilities to attend to and cannot discuss this just now.',
  answerKind=grounded?.kind||'declined';
 const old=s.world.minutes,Core=require('../rules/core'),
  Time=require('../rules/world'),Health=require('../rules/unified');
 Engine.advance(s,duration);Time.finalizeTime(s,old);
 Health.sync(s,{source:'legacy'});
 const witnessed={origin:'emergent-person-local-conversation',
  npcId:p.actorId,personId:p.id,name:p.name,profession:p.profession,
  presence:sh,location:s.world.location,day:now,
  question,answerKind,answerSource:grounded?.source||null,
  independentlyAgreed:cooperative,
  minutes:duration,noInferredKinship:true,noFreePower:true,
  noInventedCultureOrBelief:true,noContract:true};
 Core.event(s,'story',p.name+' responds to a local question: “'+heard+'”',witnessed);
 const entry={npcId:p.actorId,name:p.name,profession:p.profession,
  location:s.world.location,day:now,heard,question,answerKind,
  spoke:cooperative,eventHash:hash(s.log.at(-1)),sourceHash:p.originHash};
 s.table.emergentConversations||={lastByDay:{},records:[]};
 s.table.emergentConversations.lastByDay[p.id]=now;
 s.table.emergentConversations.records.push(entry);
 if(s.table.emergentConversations.records.length>100)
  s.table.emergentConversations.records.shift();
 p.history.push({day:now,type:'personally-witnessed-player-meeting',
  outcome:cooperative?'spoke':'declined',location:s.world.location,
  eventHash:entry.eventHash});
 if(p.history.length>24)p.history.shift();
 return {met:true,npcId:p.actorId,name:p.name,profession:p.profession,
  spoke:cooperative,heard,answerKind,
  message:p.name+' says: “'+heard+'”',
  minutes:duration,noAutomaticTeaching:true,noContract:true,
  noCompulsoryFees:true,noInheritedStatus:true};
}
// Candidate v2: ordinary consent to show/work is GM portrayal. Only the
// actual performed task is mechanical and may need an original Career.work
// check. No dice, time charge or profession menu simply for asking.
const GM_WORK_OBSERVATION='gm-witnessed-independent-professional-work-v2';
function witnessOriginalLocalWork(s,params={}){
 if(s?.mechanicsVersion!==2||!params||typeof params!=='object'||
  Array.isArray(params)||Object.keys(params).sort().join('|')!=='npcId|witnessIndex'||
  typeof params.npcId!=='string'||!Number.isInteger(params.witnessIndex)||
  params.witnessIndex<0||s.encounter||s.battle)
  throw Error('Original current GM-witnessed person work, not a chosen demonstration or success, required');
 const old=s.world.minutes,day=Math.floor(old/DAY),
  w=require('./simulation').peek(s),
  p=w?.emergentPeople?.people?.[params.npcId.slice('emergent:'.length)],
  sh=presence(w,params.npcId,s.world.location,day),
  present=p&&require('./person-presence').resolve(w,p.actorId,s.world.location,day,old%DAY),
  witness=s.log?.[params.witnessIndex],d=witness?.details;
 if(!p||!verify(w,p)||p.status!=='active'||p.actorId!==params.npcId||
  !sh||!present?.presence||
  require('../rules/unified').currentNpcWoundCondition(s,p.actorId)?.workAndOrdinaryPracticeBlocked||
  p.fatigue>85)
  throw Error('The actually working independent person must be genuinely present and physically capable');
 if(witness?.type!=='story'||typeof witness.text!=='string'||
  witness.text.trim().length<30||witness.day!==Engine.day(s)||
  witness.time!==Engine.clock(s)||
  d?.origin!==GM_WORK_OBSERVATION||d.actorId!==p.actorId||
  d.personOriginHash!==p.originHash||d.shiftHash!==sh.hash||
  d.location!==s.world.location||d.worldMinute!==old||
  d.independentlyChoseToWork!==true||d.notCompelledByPlayerOrEngine!==true||
  d.noAutomaticWageOrQualification!==true)
  throw Error('Only an actually witnessed independently chosen professional work attempt may resolve original mechanics');
 const original=structuredClone(s),trial=structuredClone(s),
  world=require('./simulation').peek(trial),
  person=world.emergentPeople.people[p.id],
  result=Careers.work(world,person,day,'locally-witnessed-duty'),
  publicWork=Careers.publicWitness(result);
 const Time=require('../rules/world'),U=require('../rules/unified'),
  Core=require('../rules/core'),minutes=30;
 Engine.advance(trial,minutes);Time.finalizeTime(trial,old);U.sync(trial,{source:'legacy'});
 const source={origin:GM_WORK_OBSERVATION,actorId:person.actorId,
  personOriginHash:person.originHash,originalWitnessHash:hash(witness),
  originalWorkHash:result.receiptHash,
  location:s.world.location,minuteBefore:old,minuteAfter:trial.world.minutes,
  originalWorkSucceeded:result.success,
  noWillingnessRollOrPlayerSkillAward:true,noWageOrLicence:true};
 Core.event(trial,'story','The independent worker completes an actual observed work attempt; its outcome is recorded through the original profession mechanics.',{
  ...source,noInstantPromotionOrJobAssigned:true});
 trial.table||={};trial.table.personWorkWitnesses||={records:[]};
 trial.table.personWorkWitnesses.records.push({
  npcId:person.actorId,name:person.name,profession:person.profession,
  day,site:s.world.location,observed:publicWork,
  witnessHash:hash(trial.log.at(-1)),personOriginHash:person.originHash,
  actualLocalPresence:sh.hash});
 if(trial.table.personWorkWitnesses.records.length>100)
  trial.table.personWorkWitnesses.records.shift();
 person.history.push({day,type:'gm-witnessed-independent-professional-work',
  outcome:result.success?'completed':'attempted',observedWorkHash:result.receiptHash,
  location:s.world.location,originalWitnessHash:hash(witness)});
 if(person.history.length>24)person.history.shift();
 if(trial.rngState!==original.rngState||
  trial.world.minutes!==old+minutes||
  !verify(world,person)||!Careers.verify(person))
  throw Error('Original professional work source or independent actor dice cannot be conserved');
 Object.assign(s,trial);
 return {witnessed:true,actorId:person.actorId,
  originalWorkResult:publicWork,minutes,
  originalWorkReceiptHash:result.receiptHash,
  noWorkerWillingnessDie:true,noAutomaticLicenceWageOrPromotion:true};
}
function observeLocalWork(s,params={}){
 if(s?.mechanicsVersion===2)return witnessOriginalLocalWork(s,params);
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).join('|')!=='npcId'||
  typeof params.npcId!=='string')
  throw Error('Only a genuinely present individual may be observed; the player cannot choose rank, results, actions or competence');
 if(s.encounter||s.battle||
  (s.table?.combatants?.player?.status&&
   s.table.combatants.player.status!=='ok'))
  throw Error('Immediate danger or incapacity prevents a calm witnessed work session');
 const day=Math.floor(s.world.minutes/DAY),
  minute=s.world.minutes%DAY;
 if(minute<8*60||minute>17*60+30)
  throw Error('A currently active local shift is needed for observing work');
 const w=require('./simulation').peek(s),
  shift=presence(w,params.npcId,s.world.location,day),
  p=w.emergentPeople?.people?.[params.npcId.slice('emergent:'.length)];
 if(!shift||!p||!verify(w,p))
  throw Error('An actual locally present independent person is required; no remote profession can be summoned');
 if(require('../rules/unified').currentNpcWoundCondition(s,p.actorId)?.
  workAndOrdinaryPracticeBlocked)
  throw Error('Original combat wounds or incapacity prevent demonstrated professional work');
 const willing=p.fatigue<=75&&draw(p)<(p.personality==='independent'?.58:.78),
  observed=willing?Careers.work(w,p,day,'locally-witnessed-duty'):null,
  publicWork=observed?Careers.publicWitness(observed):{
   day,work:null,goal:null,visibleOutcome:'The person freely chooses not to demonstrate work now.',
   reportedEffects:{environmental:false,civic:false,trade:false},
   noInferredFormalRank:true,noInferredMagicOrFamilyKnowledge:true
  };
 const minutes=willing?30:8,old=s.world.minutes,
  C=require('../rules/core'),Time=require('../rules/world'),
  Health=require('../rules/unified');
 Engine.advance(s,minutes);Time.finalizeTime(s,old);Health.sync(s,{source:'legacy'});
 const witness={origin:'local-independent-person-work-witness-v1',
  npcId:p.actorId,name:p.name,profession:p.profession,
  presenceHash:shift.hash,personOriginHash:p.originHash,
  localWorkSourceHash:observed?.receiptHash||null,
  day,location:shift.location,minutes,freelyAgreed:willing,
  observed:publicWork,noPrivateCareerRank:true,
  noTechniqueLearned:true,noCompulsoryContract:true};
 C.event(s,'story',p.name+(willing?' undertakes practical local work.':
  ' declines to demonstrate work.'),witness);
 s.table.personWorkWitnesses||={records:[]};
 const rec={npcId:p.actorId,name:p.name,profession:p.profession,
  day,site:shift.location,observed:publicWork,
  witnessHash:hash(s.log.at(-1)),personOriginHash:p.originHash,
  actualLocalPresence:shift.hash};
 s.table.personWorkWitnesses.records.push(rec);
 if(s.table.personWorkWitnesses.records.length>100)
  s.table.personWorkWitnesses.records.shift();
 p.history.push({day,type:'local-work-encounter',
  outcome:willing?(observed.success?'completed':'attempted'):'declined',
  observedWorkHash:observed?.receiptHash||null,
  location:shift.location,witnessHash:rec.witnessHash});
 if(p.history.length>24)p.history.shift();
 return {witnessed:true,person:p.name,npcId:p.actorId,
  freelyAgreed:willing,observed:publicWork,minutes,
  doesNotRevealPrivateRank:true,noFreeTeaching:true,noForcedWork:true};
}
function witnessedWorkStatus(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).some(k=>k!=='npcId')||
  (params.npcId!==undefined&&typeof params.npcId!=='string'))
  throw Error('Work memories are read-only and never reveal an unwitnessed person’s private rank, aptitude or location');
 const items=s.table?.personWorkWitnesses?.records||[];
 if(!Array.isArray(items))throw Error('Invalid personal witnessed work record');
 return {personallyWitnessedWork:items.filter(x=>!params.npcId||
   x.npcId===params.npcId).slice(-30).map(x=>({
    npcId:x.npcId,name:x.name,profession:x.profession,
    day:x.day,site:x.site,observed:structuredClone(x.observed)
   })),
  note:'Only real locally witnessed work is shown. Private expertise, aptitude, remote activity, earning a legal licence or personal ancestry are not player-known.'};
}
// A witnessed proposal is an offer to work together, not employment by fiat.
// A genuine person can accept or refuse, and either side can later stop.
// Candidate-v2 general GM-first professional cooperation receipt.
// The GM has already portrayed the worker's *own* acceptance/refusal in
// normal freeform dialogue. Code records ONLY a formal work-agreement
// source where later original assisted work actually requires the proof.
// No NPC personality keyword, response lottery, automatic wage, teacher,
// salary, promotion, professional qualification, or extra dialogue clock.
const GM_WORK_AGREEMENT='gm-witnessed-independent-local-work-agreement-v2';
function witnessLocalWorkAgreement(s,params={}){
 if(s?.mechanicsVersion!==2||!params||typeof params!=='object'||
  Array.isArray(params)||
  Object.keys(params).sort().join('|')!=='npcId|purpose|witnessIndex'||
  typeof params.npcId!=='string'||typeof params.purpose!=='string'||
  params.purpose.trim().length<10||params.purpose.length>240||
  !Number.isInteger(params.witnessIndex)||params.witnessIndex<0||
  s.battle||s.encounter||
  (s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok'))
  throw Error('Real independently witnessed local work agreement, never a chosen NPC response, required');
 const minute=s.world.minutes,day=Math.floor(minute/DAY),
  w=require('./simulation').peek(s),
  person=w?.emergentPeople?.people?.[params.npcId.slice('emergent:'.length)],
  shift=presence(w,params.npcId,s.world.location,day),
  event=s.log?.[params.witnessIndex],d=event?.details,
  purpose=params.purpose.trim();
 if(!person||person.actorId!==params.npcId||
  !verify(w,person)||person.status!=='active'||
  !shift||!require('./person-presence').resolve(w,person.actorId,s.world.location,day,minute%DAY)?.presence||
  require('../rules/unified').currentNpcWoundCondition(s,person.actorId)?.workAndOrdinaryPracticeBlocked)
  throw Error('A real healthy independent worker must already be physically present');
 if(event?.type!=='story'||typeof event.text!=='string'||
  event.text.trim().length<30||event.day!==Engine.day(s)||
  event.time!==Engine.clock(s)||
  d?.origin!==GM_WORK_AGREEMENT||d.actorId!==person.actorId||
  d.personOriginHash!==person.originHash||d.shiftHash!==shift.hash||
  d.location!==s.world.location||d.worldMinute!==minute||
  d.purpose!==purpose||typeof d.acceptedIndependently!=='boolean'||
  d.notCompelledByPlayerOrEngine!==true||d.noAutomaticWageOrJob!==true)
  throw Error('Only the GM-established individual response in the current real scene can authorize a work agreement');
 const ledger=s.table?.localWorkProposals;
 if(ledger&&(!ledger.records||!ledger.byShift||
  typeof ledger.records!=='object'||Array.isArray(ledger.records)||
  typeof ledger.byShift!=='object'||Array.isArray(ledger.byShift)))
  throw Error('Original witnessed work agreement history must be intact');
 const key=person.id+'|'+shift.hash+'|'+hash(purpose.toLowerCase()),
  existing=Object.values(ledger?.records||{}).filter(x=>
   x.npcId===person.actorId&&x.shiftHash===shift.hash),
  id='work_offer_'+person.id+'_'+minute+'_'+params.witnessIndex;
 if(ledger?.byShift?.[key]||ledger?.records?.[id]||
  existing.some(x=>x.state==='accepted'))
  throw Error('An actually established same-shift agreement cannot be silently rerolled or overwritten');
 const accepted=d.acceptedIndependently;
 const record={id,npcId:person.actorId,personId:person.id,
  name:person.name,personOriginHash:person.originHash,
  shiftHash:shift.hash,day,location:s.world.location,purpose,
  accepted,state:accepted?'accepted':'declined',
  eventHash:hash(event),createdAtMinute:minute,
  fulfilledAtMinute:null,workReceiptHash:null};
 s.table||={};
 s.table.localWorkProposals||={records:{},byShift:{}};
 s.table.localWorkProposals.records[id]=record;
 s.table.localWorkProposals.byShift[key]=id;
 person.history.push({day,type:'gm-witnessed-independent-work-agreement',
  outcome:record.state,location:s.world.location,offerId:id,
  eventHash:record.eventHash});
 if(person.history.length>24)person.history.shift();
 return {privateToGM:true,recorded:true,offerId:id,actorId:person.actorId,
  independentlyAccepted:accepted,originalWitnessHash:record.eventHash,
  elapsedMinutes:0,workerDecisionRngSpent:0,
  noAutomaticWageLicenceSkillOrFurtherCooperation:true};
}
function proposeLocalWork(s,params={}){
 if(s?.mechanicsVersion===2)return witnessLocalWorkAgreement(s,params);
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).sort().join('|')!=='npcId|purpose'||
    typeof params.npcId!=='string'||typeof params.purpose!=='string'||
    params.purpose.trim().length<10||params.purpose.length>240)
  throw Error('A local work proposal needs a real person and an original practical purpose, not a chosen response or wage');
 if(s.encounter||s.battle||
   (s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok'))
  throw Error('Immediate danger or incapacity prevents a considered work proposal');
 const old=s.world.minutes,day=Math.floor(old/DAY),minute=old%DAY;
 if(minute<8*60||minute>17*60+12)
  throw Error('This worker must have enough actual time left in their established shift for the proposed work');
 const w=require('./simulation').peek(s),
  shift=presence(w,params.npcId,s.world.location,day),
  p=w.emergentPeople?.people?.[params.npcId.slice('emergent:'.length)];
 if(!shift||!p||!verify(w,p)||p.status!=='active')
  throw Error('The individual is not actively present at this actual work scene');
 if(require('../rules/unified').currentNpcWoundCondition(s,p.actorId)?.
  workAndOrdinaryPracticeBlocked)
  throw Error('Original combat wounds or incapacity prevent offering active work now');
 const existing=s.table?.localWorkProposals;
 if(existing&&(!existing.records||!existing.byShift||
    typeof existing.records!=='object'||typeof existing.byShift!=='object'||
    Array.isArray(existing.records)||Array.isArray(existing.byShift)))
  throw Error('Invalid existing personal work offer ledger');
 // A changed genuine purpose may be discussed without waiting arbitrary
 // days. The identical unchanged proposal cannot be rerolled; recent
 // requests reduce the worker's willingness to entertain still more offers.
 const purpose=params.purpose.trim(),
  key=p.id+'|'+shift.hash+'|'+hash(purpose.toLowerCase()),
  prior=Object.values(existing?.records||{}).filter(o=>
    o.npcId===p.actorId&&o.shiftHash===shift.hash),
  active=prior.find(o=>o.state==='accepted');
 if(active)throw Error('This worker already has an accepted unfinished work offer; honour or withdraw the existing intention before proposing a different task');
 if(existing?.byShift?.[key])
  throw Error('This worker has already considered the same unchanged proposal in this real shift; repeating it cannot reroll acceptance');
 const pressure=Math.min(.55,prior.length*.16),
  chance=Math.max(.02,(p.personality==='independent'?.51:
   p.personality==='reserved'?.58:.74)-pressure),
  accepted=p.fatigue<=75&&draw(p)<chance;
 const id='work_offer_'+p.id+'_'+old,minutes=8;
 const Time=require('../rules/world'),U=require('../rules/unified'),
  C=require('../rules/core');
 Engine.advance(s,minutes);Time.finalizeTime(s,old);U.sync(s,{source:'legacy'});
 const message=accepted?
  p.name+' accepts a limited invitation to work together on the present shift; no ongoing contract or payment is implied.':
  p.name+' declines the proposed cooperation; their choice stands.';
 const witness={origin:'locally-witnessed-voluntary-work-offer-v1',
  offerId:id,npcId:p.actorId,personOriginHash:p.originHash,shiftHash:shift.hash,
  day,location:s.world.location,purpose,accepted,minutes,
  noInventedPay:true,noFutureCompulsion:true};
 C.event(s,'story',message,witness);
 const record={id,npcId:p.actorId,personId:p.id,name:p.name,
  personOriginHash:p.originHash,shiftHash:shift.hash,
  day,location:s.world.location,purpose,accepted,
  state:accepted?'accepted':'declined',eventHash:hash(s.log.at(-1)),
  createdAtMinute:old,fulfilledAtMinute:null,workReceiptHash:null};
 s.table||={};s.table.localWorkProposals||={records:{},byShift:{}};
 const ledger=s.table.localWorkProposals;
 if(!ledger.records||!ledger.byShift||typeof ledger.records!=='object'||
    Array.isArray(ledger.records)||Array.isArray(ledger.byShift))
  throw Error('Invalid existing personal work offer ledger');
 ledger.records[id]=record;ledger.byShift[key]=id;
 p.history.push({day,type:'local-voluntary-work-proposal',outcome:record.state,
  location:s.world.location,offerId:id,eventHash:record.eventHash});
 if(p.history.length>24)p.history.shift();
 return {offered:true,offerId:id,npcId:p.actorId,name:p.name,
  accepted,state:record.state,purpose,minutes,message,
  noWagesAgreed:true,noOngoingCompulsion:true};
}
function currentOffer(s,id,npcId){
 const rec=s.table?.localWorkProposals?.records?.[id];
 if(!rec||rec.id!==id||rec.npcId!==npcId||
    rec.state!=='accepted'||rec.accepted!==true)
  throw Error('A still-accepted, genuinely witnessed work offer is required');
 const ev=s.log.find(e=>
  (e.details?.origin==='locally-witnessed-voluntary-work-offer-v1'||
   e.details?.origin===GM_WORK_AGREEMENT)&&
  (e.details?.offerId===id||
   e.details?.origin===GM_WORK_AGREEMENT&&hash(e)===rec.eventHash));
 if(!ev||hash(ev)!==rec.eventHash||
    (ev.details.origin===GM_WORK_AGREEMENT?
     (ev.details.actorId!==rec.npcId||
      ev.details.worldMinute!==rec.createdAtMinute||
      ev.details.acceptedIndependently!==true||
      ev.details.notCompelledByPlayerOrEngine!==true||
      ev.details.noAutomaticWageOrJob!==true):
     ev.details.npcId!==rec.npcId||ev.details.day!==rec.day||
      ev.details.accepted!==true)||
    ev.details.personOriginHash!==rec.personOriginHash||
    ev.details.shiftHash!==rec.shiftHash||
    ev.details.location!==rec.location||
    ev.details.purpose!==rec.purpose||
    !Number.isInteger(rec.createdAtMinute)||rec.createdAtMinute>s.world.minutes)
  throw Error('This work agreement lacks its original independent acceptance witness');
 return rec;
}
function withdrawLocalWork(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).join('|')!=='offerId'||typeof params.offerId!=='string')
  throw Error('Only an actual personal work offer may be withdrawn');
 const rec=s.table?.localWorkProposals?.records?.[params.offerId];
 if(!rec||rec.state!=='accepted')throw Error('Only an existing unfulfilled voluntary work offer may be withdrawn');
 currentOffer(s,rec.id,rec.npcId);
 rec.state='withdrawn';
 const C=require('../rules/core');
 C.event(s,'story','You withdraw your own willingness to take this task. This does not claim the worker has received a message.',{
  origin:'player-withdrew-local-work-intention-v1',offerId:rec.id,
  npcId:rec.npcId,day:Math.floor(s.world.minutes/DAY),
  noInventedNotification:true,noPenaltyOrPay:true});
 return {withdrawn:true,offerId:rec.id,
  message:'Your work commitment is withdrawn; no payment or penalty is fabricated.',
  workerNotNecessarilyInformed:true};
}
function localWorkOffersStatus(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>k!=='npcId')||
    (params.npcId!==undefined&&typeof params.npcId!=='string'))
  throw Error('Personal work offers are read-only and cannot reveal remote private choices');
 const records=s.table?.localWorkProposals?.records||{};
 if(!records||typeof records!=='object'||Array.isArray(records))
  throw Error('Invalid saved work offer records');
 const now=Math.floor(s.world.minutes/DAY),location=s.world.location;
 return {knownWorkOffers:Object.values(records).filter(r=>!params.npcId||
   r.npcId===params.npcId).slice(-40).map(r=>({
    offerId:r.id,name:r.name,npcId:r.npcId,purpose:r.purpose,
    location:r.location,day:r.day,accepted:r.accepted,
    state:r.state==='accepted'&&(r.day!==now||r.location!==location)?
      'not currently actionable':r.state,
    completedWork:r.state==='completed'
  })),
  note:'These are only witnessed proposals, not paid employment, permanent consent or a guarantee of a present shift.'};
}

// Actual local cooperative work, not automatic employment or payment.
// The worker decides independently whether to accept a practical helper.
function assistLocalWorkCore(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!['npcId','offerId'].includes(k))||
    typeof params.npcId!=='string'||
    (params.offerId!==undefined&&typeof params.offerId!=='string'))
  throw Error('Work assistance names only a real present person and optionally their witnessed offer, never consent, pay, skill, DC or outcome');
 // The GM's ordinary narrative cooperation needs no source call. If the
 // group attempts actual work with effects, never draw a worker-consent
 // lottery merely because a specific original job adapter has no result.
 if(s.mechanicsVersion===2&&params.offerId===undefined)
  throw Error('Candidate cooperative work needs the real GM-established independent work agreement, not an automatic NPC consent roll');
 const verifiedAgreement=s.mechanicsVersion===2?
  currentOffer(s,params.offerId,params.npcId):null;
 if(s.encounter||s.battle||
    (s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok'))
  throw Error('Immediate danger or incapacity prevents ordinary cooperative work');
 const current=s.world.minutes,day=Math.floor(current/DAY),minute=current%DAY;
 if(minute<8*60||minute>17*60+20)
  throw Error('An individually established local work shift is required during real work hours');
 const w=require('./simulation').peek(s),
  shift=presence(w,params.npcId,s.world.location,day),
  p=w.emergentPeople?.people?.[params.npcId.slice('emergent:'.length)];
 if(!shift||!p||!verify(w,p)||p.status!=='active')
  throw Error('Only an active, individually present local worker can consider assistance');
 if(require('../rules/unified').currentNpcWoundCondition(s,p.actorId)?.
  workAndOrdinaryPracticeBlocked)
  throw Error('Original combat wounds or incapacity prevent cooperative professional work');
 if(s.table?.localWorkAssistance?.lastByDay?.[p.id]===day)
  throw Error('The same task and shift have already received a work-help attempt; a distinct real task needs its own scene');
 const need=p.birthSource.need,
  baselineSkill=need==='habitat-care'||need==='local-provisioning'?'survival':
    need==='community-relief'?'diplomacy':
    need==='livelihood-work'?'crafting':null;
 const gmEvent=verifiedAgreement&&s.mechanicsVersion===2?
  s.log.find(e=>hash(e)===verifiedAgreement.eventHash):null,
  actualIntent=gmEvent?.details,
  selectedDutyId=s.mechanicsVersion===2?actualIntent?.actualWorkDutyId:null,
  skill=s.mechanicsVersion===2?actualIntent?.playerSkill:baselineSkill,
  attribute=s.mechanicsVersion===2?actualIntent?.playerAttribute:
   baselineSkill==='survival'?'wis':baselineSkill==='diplomacy'?'cha':'int',
  taskLabel=s.mechanicsVersion===2?actualIntent?.skillApproach:
   need.replace(/-/g,' '),
  timeCost=s.mechanicsVersion===2?actualIntent?.estimatedWorkMinutes:40;
 if(s.mechanicsVersion===2){
  const duty=p.career?.authoredDuties?.find(d=>d.id===selectedDutyId);
  if(!gmEvent||actualIntent.origin!==GM_WORK_AGREEMENT||
   typeof selectedDutyId!=='string'||!duty||
   duty.status!=='available'||duty.regionId!==p.regionId||
   typeof skill!=='string'||!Object.hasOwn(s.player.skills||{},skill)||
   typeof attribute!=='string'||
   !['str','dex','con','int','wis','cha'].includes(attribute)||
   typeof taskLabel!=='string'||taskLabel.trim().length<18||
   taskLabel.length>280||
   !Number.isInteger(timeCost)||timeCost<1||timeCost>240||
   s.world.minutes%DAY+timeCost>DAY)
   throw Error('The GM-agreed work needs an actual originally authorised duty, established character skill/approach and physically plausible time; no fixed job menu substitutes');
 }else if(!skill)throw Error('The independently established type of local work is not supported');
 const C=require('../rules/core'),Time=require('../rules/world'),
  U=require('../rules/unified'),Practice=require('../rules/earned-practice');
 const sta=C.int(s.player.stamina,'current work Stamina',0,10000),
  health=s.table?.combatants?.player;
 if(sta<4||(health&&health.stamina<4))
  throw Error('Four actual Stamina is required for a practical shared task');
 const eco=w.ecosystems?.[p.regionId],host=w.countries?.[p.polity];
 if(!eco||!host||![eco.quality,eco.pressure,eco.water,eco.forage,host.stability].every(Number.isFinite))
  throw Error('Actual local ecology and civic conditions are required for shared work');
 const score=C.int(s.player.attributes?.[attribute],'actual '+attribute,1,30),
  rank=C.int(s.player.skills?.[skill]?.rank,'earned '+skill+' skill',0,5);
 if(!Careers.verify(p))throw Error('Independent worker career must be genuine');
 const offer=verifiedAgreement||(params.offerId===undefined?null:currentOffer(s,params.offerId,p.actorId));
 if(offer&&(offer.day!==day||offer.location!==s.world.location||
    offer.shiftHash!==shift.hash||offer.personOriginHash!==p.originHash))
  throw Error('The accepted offer is no longer supported by the same genuine present shift');
 const agrees=offer? p.fatigue<=75:
    p.fatigue<=75&&draw(p)<
    (p.personality==='independent'?.51:p.personality==='reserved'?.58:.74);
 const duration=agrees?timeCost:5;
 let check=null,observed=null,practice=null,workReceiptHash=null,support=0;
 if(agrees){
  const difficulty=12+(eco.pressure>69?3:eco.quality<38?2:0)+
    (eco.water<40||eco.forage<40?2:0)+(host.stability<40?2:0);
  check=C.check(s,{modifier:Math.floor((score-10)/2)+2*rank,
   dc:difficulty,label:'Assist '+p.name+' with real '+taskLabel+' work'});
  const proof={skill,degree:check.degree,success:check.success,
   rollEventHash:hash(s.log.at(-1))};
  const result=Careers.work(w,p,day,'locally-assisted-duty',proof,null,selectedDutyId);
  support=result.assistanceBonus;
  observed=Careers.publicWitness(result);
  workReceiptHash=result.receiptHash;
  practice=Practice.award(s,{skill,check,risky:true});
  s.player.stamina-=4;
 }
 Engine.advance(s,duration);
 Time.finalizeTime(s,current);
 U.sync(s,{source:'legacy'});
 s.table||={};
 s.table.localWorkAssistance||={lastByDay:{},records:[]};
 s.table.localWorkAssistance.lastByDay[p.id]=day;
 if(offer){
  offer.state=agrees?'completed':'worker_unavailable';
  offer.fulfilledAtMinute=s.world.minutes;
  offer.workReceiptHash=workReceiptHash;
 }
 const message=agrees?
  p.name+' freely agrees to work together on the current task. Both contribute their own effort.':
  p.name+' declines help during this shift; the refusal is respected.';
 const witnessed={origin:'witnessed-local-cooperative-work-v1',
  npcId:p.actorId,personOriginHash:p.originHash,shiftHash:shift.hash,
  day,location:s.world.location,minutes:duration,agreed:agrees,
  playerSkill:agrees?skill:null,
  playerCheck:check?{roll:check.roll,total:check.total,dc:check.dc,degree:check.degree}:null,
  independentWorkHash:workReceiptHash,support,
  noUncontractedPayment:true,noAssumedOngoingConsent:true};
 C.event(s,'story',message,witnessed);
 const rec={npcId:p.actorId,name:p.name,profession:p.profession,
  day,site:s.world.location,agreed:agrees,skill:agrees?skill:null,
  ownResult:check?.degree||null,observed,
  witnessHash:hash(s.log.at(-1)),personOriginHash:p.originHash,
  independentWorkHash:workReceiptHash};
 s.table.localWorkAssistance.records.push(rec);
 if(s.table.localWorkAssistance.records.length>100)
  s.table.localWorkAssistance.records.shift();
 p.history.push({day,type:'personally-witnessed-work-cooperation',
  result:agrees?'worked-together':'declined',location:s.world.location,
  witnessHash:rec.witnessHash});
 if(p.history.length>24)p.history.shift();
 return {asked:true,agreed:agrees,npcId:p.actorId,name:p.name,
  skill:agrees?skill:null,check,observed,practice,
  assistanceBonus:support,minutes:duration,message,
  ...(offer?{offerId:offer.id,agreementHonoured:agrees}:{}),
  noUncontractedPay:true,noAutomaticRankOrContract:true,
  noControlOfIndependentWorker:true};
}
function assistLocalWork(s,params={}){
 // Only the isolated candidate adopts the GM-source original transaction.
 // Existing live v1 worker-response/professional receipts remain unchanged.
 if(s?.mechanicsVersion===2)
  return require('../rules/core').atomic(s,trial=>assistLocalWorkCore(trial,params));
 return assistLocalWorkCore(s,params);
}
function assistanceStatus(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>k!=='npcId')||
    (params.npcId!==undefined&&typeof params.npcId!=='string'))
  throw Error('Assistance records are read-only player-known memories, not employment offers');
 const records=s.table?.localWorkAssistance?.records||[];
 if(!Array.isArray(records))throw Error('Invalid personally witnessed work-assistance ledger');
 return {personallyAssistedWork:records.filter(x=>
    !params.npcId||x.npcId===params.npcId).slice(-30).map(x=>({
     npcId:x.npcId,name:x.name,profession:x.profession,
     day:x.day,site:x.site,agreed:x.agreed,
     skill:x.skill,ownResult:x.ownResult,
     observed:x.observed?structuredClone(x.observed):null
    })),
  note:'Only work personally attempted is shown; signed employment, private aptitude, wages and hidden competence cannot be invented.'};
}

module.exports={ORIGIN,GM_ORIGIN,SHIFT,originalItemGiftChance:giftChance,considerOriginalOvernightSleep,verifyOriginalNightChoice,chooseOriginalArmedBeastStrike,chooseEmergencyInterposition,considerOriginalWeaponGift,verifyOriginalWeaponGiftChoice,registerGM,authorWitnessedDuty,retireWitnessedDuty,witnessedDutyStatus,gmStatus,considerPublicInvitation,verifyPublicInvitationChoice,
 considerWildPatientReport,verifyWildPatientReportChoice,considerWildPatientSupport,verifyWildPatientSupportChoice,patientResponseStyle,considerWildPatientAidDeparture,verifyWildPatientAidDepartureChoice,considerWildPatientAidContinuation,verifyWildPatientAidContinuationChoice,considerWildPatientFieldReply,verifyWildPatientFieldReplyChoice,considerPublicEventEntry,verifyPublicEventEntryChoice,considerPhysicalContestAction,verifyPhysicalContestChoice,considerPublicWorkReview,verifyPublicWorkReviewChoice,seed,ensure,sourceDemand,verify,siteFor,shift,
 presence,sixday,heardStatus,meet,GM_WORK_OBSERVATION,witnessOriginalLocalWork,observeLocalWork,witnessedWorkStatus,
 GM_WORK_AGREEMENT,witnessLocalWorkAgreement,proposeLocalWork,withdrawLocalWork,localWorkOffersStatus,
 assistLocalWork,assistanceStatus,_debug:{draw,role,make,live,name,hash}};
