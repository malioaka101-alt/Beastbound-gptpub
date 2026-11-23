'use strict';
// Independent, source-grounded PROFESSIONAL competence for newly generated
// living people. Time only dates genuine work; it never awards experience.
// No automatic school fees, surnames, licences, magical disciplines, or
// player-centred promotions. Challenge and aptitude determine growth.
const Crypto=require('node:crypto'),Atlas=require('./atlas'),Core=require('../rules/core');
const ORIGIN='independent-person-earned-profession-v1',
 WORK='source-verified-person-work-v1',VERSION=1,
 TITLES=['Untrained','Novice','Trained','Expert','Master','Grandmaster'],
 THRESHOLDS=[0,10,25,50,100,200];
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const clamp=(n,a=0,b=100)=>Math.min(b,Math.max(a,n));
function draw(p){
 let x=p.rngState>>>0;
 if(!x)throw Error('Independent citizen has no genuine individual RNG');
 x^=x<<13;x^=x>>>17;x^=x<<5;
 p.rngState=(x>>>0)||0x91e10da5;
 return p.rngState/4294967296;
}
function innate(p){
 // Entirely individual seeded potential; never infer biological inheritance
 // in the absence of source-backed actual parents.
 return 1+(parseInt(hash('person-practice-aptitude|'+p.originHash+'|'+p.id).slice(0,8),16)%9);
}
function initial(p){
 const source={origin:ORIGIN,personId:p.id,actorId:p.actorId,
  personOriginHash:p.originHash,professionAtOrigin:p.birthSource.initialProfession,
  nativeRegion:p.birthSource.regionId,nonHereditaryEstimate:true};
 return {version:VERSION,origin:ORIGIN,source,sourceHash:hash(source),
  aptitude:innate(p),skillPoints:0,competenceRank:0,
  demonstratedMethods:{},qualityPoints:0,workCount:0,successes:0,
  promotions:[],workReceipts:[],authoredDuties:[],attestations:[],workOffers:[],peerGuidance:[],tradePayments:[],safetyIncidents:[],recognizedLicence:null,
  supernaturalSystemRanks:{},knownTechniques:[]};
}
function credibleAssistance(a){
 if(!a||typeof a.skill!=='string'||!/^[a-zA-Z][a-zA-Z0-9_-]{2,49}$/.test(a.skill)||
    !['success','strong','exceptional','setback','failure','severe failure'].includes(a.degree)||
    typeof a.success!=='boolean'||
    a.success!==['success','strong','exceptional'].includes(a.degree)||
    typeof a.checkEventHash!=='string'||!/^[a-f0-9]{64}$/.test(a.checkEventHash))
  return false;
 const value=a.success?(['strong','exceptional'].includes(a.degree)?2:1):0;
 return a.support===value;
}
function verifyVisitorServiceWork(p,r){
 const q=r?.source,v=q?.visitorService;
 if(q?.context!=='independent-visitor-merchant-service')
  return v===undefined;
 const d=p.career?.authoredDuties?.find(x=>x.id===q.task?.authoredDutyId),
  pos=require('../rules/independent-sapient-terrestrial-journey')
   .position(p,v?.minute);
 // Retiring a job later never erases genuinely completed prior work.
 return !!v&&!!d&&
  d.source?.visitorSite==='crossing'&&
  v.arrivalSeal===d.source.visitorArrivalSeal&&
  v.arrivalSeal===pos?.sourceHash&&pos?.arrived&&pos.location==='crossing'&&
  v.site==='crossing'&&v.actorId===p.actorId&&
  Number.isInteger(v.minute)&&Math.floor(v.minute/1440)===q.day&&
  /^[a-f0-9]{64}$/.test(v.agreementHash||'')&&
  /^[a-z][a-z0-9_-]{6,69}$/.test(v.agreementId||'')&&
  d.sourceHash===v.dutyHash&&q.regionId===d.regionId&&
  q.task.regionId===d.regionId&&q.task.domain==='trade'&&
  q.task.method===d.method&&q.task.authoredDutyId===d.id&&
  q.task.activeOfferId===undefined;
}
function verify(p){
 const c=p?.career;
 if(c===undefined)return true; // Backward-compatible prior living people.
 if(!c||c.version!==VERSION||c.origin!==ORIGIN||
  c.sourceHash!==hash(c.source)||c.source.origin!==ORIGIN||
  c.source.personId!==p.id||c.source.actorId!==p.actorId||
  c.source.personOriginHash!==p.originHash||
  c.source.professionAtOrigin!==p.birthSource.initialProfession||
  c.aptitude!==innate(p)||!Number.isInteger(c.skillPoints)||
  c.skillPoints<0||c.skillPoints>10000000||
  !Number.isInteger(c.qualityPoints)||c.qualityPoints<0||
  !Number.isInteger(c.competenceRank)||c.competenceRank<0||
  c.competenceRank>5||c.skillPoints<THRESHOLDS[c.competenceRank]||
  !Number.isInteger(c.workCount)||c.workCount<0||
  !Number.isInteger(c.successes)||c.successes<0||
  c.successes>c.workCount||
  !c.demonstratedMethods||typeof c.demonstratedMethods!=='object'||
  Array.isArray(c.demonstratedMethods)||
  Object.entries(c.demonstratedMethods).some(([k,v])=>
   !/^[a-z-]{4,40}$/.test(k)||!Number.isInteger(v)||v<1||v>c.successes)||
  !Array.isArray(c.workReceipts)||c.workReceipts.length>24||
  c.workReceipts.length>c.workCount||
  !Array.isArray(c.promotions)||c.promotions.length>5||
  c.promotions.some((r,i)=>r?.rank!==i+1||
   typeof r.receiptHash!=='string'||r.receiptHash.length!==64)||
  c.promotions.length!==c.competenceRank||
  c.recognizedLicence!==null||
  !c.supernaturalSystemRanks||Object.keys(c.supernaturalSystemRanks).length||
  !Array.isArray(c.knownTechniques)||c.knownTechniques.length||
  c.workReceipts.some(r=>!r||r.origin!==WORK||
   r.sourceHash!==hash(r.source)||
   r.source?.personId!==p.id||
   r.source?.personOriginHash!==p.originHash||
   r.source?.outcome?.success!==Boolean(r.source?.outcome?.success)||
   !Number.isInteger(r.source?.day)||
   typeof r.source?.task?.method!=='string'||
   (r.source?.context==='locally-assisted-duty'?
    !credibleAssistance(r.source.assistance):
    r.source?.assistance!==undefined||
     !['independent-duty','locally-witnessed-duty',
       'independent-visitor-merchant-service'].includes(r.source?.context))||
   !verifyVisitorServiceWork(p,r)))return false;
 // GM-authored work is part of this *same* independently earned career, not
 // an extra salary engine or permission to fabricate institutional authority.
 if(c.authoredDuties!==undefined&&
   (!Array.isArray(c.authoredDuties)||
    c.authoredDuties.some(d=>!verifyDuty(p,d))||
    new Set(c.authoredDuties.map(d=>d.id)).size!==c.authoredDuties.length))
  return false;
 if(c.attestations!==undefined &&
   (!Array.isArray(c.attestations) ||
    c.attestations.some(a=>!verifyAttestation(p,a)) ||
    new Set(c.attestations.map(a=>a.id)).size!==c.attestations.length))
  return false;
 if(c.workOffers!==undefined &&
   (!Array.isArray(c.workOffers) ||
    c.workOffers.some(x=>!verifyWorkOffer(p,x)) ||
    new Set(c.workOffers.map(x=>x.id)).size!==c.workOffers.length))
  return false;
 if(c.peerGuidance!==undefined&&
   (!Array.isArray(c.peerGuidance)||
    c.peerGuidance.some(e=>!verifyPeerGuidance(p,e))||
    new Set(c.peerGuidance.map(e=>e.id)).size!==c.peerGuidance.length))
  return false;
 if(c.tradePayments!==undefined&&
   (!Array.isArray(c.tradePayments)||
    c.tradePayments.some(x=>!verifyTradePayment(p,x))||
    new Set(c.tradePayments.map(x=>x.id)).size!==c.tradePayments.length||
    new Set(c.tradePayments.map(x=>x.source.workHash)).size!==c.tradePayments.length))
  return false;
 const received=(c.tradePayments||[]).reduce((n,x)=>n+x.amountScales,0);
 const spending=require('./independent-local-purchases').verifyPersonal(p);
 if(!spending.valid||!Number.isSafeInteger(received)||
  !Number.isSafeInteger(received+spending.receivedScales)||
  received+spending.receivedScales!==
    (p.cashScales??0)+spending.spentScales)return false;
 if(c.safetyIncidents!==undefined&&
  (!Array.isArray(c.safetyIncidents)||
   c.safetyIncidents.some(e=>!verifySafetyIncident(p,e))||
   new Set(c.safetyIncidents.map(e=>e.workHash)).size!==c.safetyIncidents.length))
  return false;
 return true;
}
function ensure(p){
 if(!p.career)p.career=initial(p);
 if(!verify(p))throw Error('Unverified citizen profession, promotion or fake magical rank');
 return p.career;
}

// An open-ended assignment of real local work, authored by the GM after a
// scene/world source. An offered duty is not a forced career, wage, licence,
// personal skill, employer consent, or pre-decided dice result.
const DUTY='gm-source-authored-person-work-v1';
const METHOD=/^[a-z][a-z-]{3,39}$/;
// A profession's GM-authored domain is an OPEN identifier, not a catalogue.
// Only the original three proven effect bridges are allowed to change world
// ecology, polity stability or ordinary traded goods. Other sourced work
// performs the SAME genuine check, earns ordinary professional practice and
// livelihood, and explicitly has no invented clinical/beast/magic outcome.
// New specialised physical effects require a separately verified original
// world adapter, never permission from an unrestricted domain string.
function verifyVisitorDuty(p,q){
 if(q.visitorSite===undefined)
  return q.visitorArrivalSeal===undefined&&q.visitorMinute===undefined;
 const Visit=require('../rules/independent-sapient-terrestrial-journey'),
  pos=Visit.position(p,q.visitorMinute);
 return q.visitorSite==='crossing'&&
  q.regionId===Atlas.LOCATION_REGION[q.visitorSite]&&
  q.regionId!==p.birthSource.regionId&&
  Number.isInteger(q.visitorMinute)&&q.visitorMinute>=0&&
  Math.floor(q.visitorMinute/1440)===q.day&&
  pos?.arrived&&pos.location===q.visitorSite&&
  pos.sourceHash===q.visitorArrivalSeal&&
  /^[a-f0-9]{64}$/.test(q.visitorArrivalSeal||'');
}
function verifyDuty(p,d){
 const q=d?.source;
 if(!d||d.origin!==DUTY||d.sourceHash!==hash(q)||
   q?.origin!==DUTY||q.personId!==p.id||q.actorId!==p.actorId||
   q.personOriginHash!==p.originHash||q.id!==d.id||
   q.role!==d.role||q.method!==d.method||q.goal!==d.goal||
   q.domain!==d.domain||q.effect!==d.effect||
   q.institutionId!==d.institutionId||
   q.regionId!==d.regionId||q.day!==d.openedDay||
   !verifyVisitorDuty(p,q)||
   Atlas.R[d.regionId]?.polity!==q.originalPolity||
   !/^[a-z][a-z0-9_-]{3,60}$/.test(d.id)||
   !METHOD.test(d.method)||
   typeof d.domain!=='string'||!METHOD.test(d.domain)||
   typeof d.role!=='string'||d.role.trim().length<6||d.role.length>130||
   typeof d.goal!=='string'||d.goal.trim().length<12||d.goal.length>250||
   typeof q.witness!=='string'||q.witness.length<24||q.witness.length>500||
   !Atlas.R[d.regionId]||!Atlas.P[q.originalPolity]||
   !Number.isInteger(d.openedDay)||d.openedDay<p.birthSource.day||
   d.openedDay>10000000||
   (d.institutionId!==null&&(!Atlas.I[d.institutionId]||
    Atlas.I[d.institutionId].polity!==q.originalPolity))||
   ![null,'habitat-repair','water-management'].includes(d.effect)||
   (d.effect!==null&&d.domain!=='ecology')||
   !['available','retired'].includes(d.status)||
   !Array.isArray(d.workProofHashes)||
   d.workProofHashes.some(h=>typeof h!=='string'||!/^[a-f0-9]{64}$/.test(h)))
  return false;
 if(d.status==='retired'){
  const e=d.ending;
  if(!e||e.hash!==hash(e.source)||e.source.origin!=='gm-recorded-duty-retirement-v1'||
    e.source.id!==d.id||e.source.personId!==p.id||
    e.source.priorDutySourceHash!==d.sourceHash||
    !Number.isInteger(e.source.day)||e.source.day<d.openedDay||
    typeof e.source.reason!=='string'||e.source.reason.length<20)
   return false;
 }else if(d.ending!==null)return false;
 return true;
}
function authorDuty(w,p,{id,role,method,goal,domain,effect=null,
 institutionId=null,day,witness,observedSceneDay=null,
 visitorSite=null,visitorMinute=null}={},verifiedWorld=null){
 const c=ensure(p);
 if(c.authoredDuties===undefined)c.authoredDuties=[]; // Backfill prior valid lives.
 const Visit=require('../rules/independent-sapient-terrestrial-journey'),
  loc=visitorSite===null?null:
   visitorSite==='crossing'?Atlas.LOCATION_REGION[visitorSite]:null,
  sourcePosition=visitorSite&&Number.isInteger(visitorMinute)?
   Visit.position(p,visitorMinute):null,
  authorizedVisitor=!!(verifiedWorld&&
   verifiedWorld.world?.minutes===visitorMinute&&
   require('./simulation').peek(verifiedWorld)===w&&
   w.emergentPeople?.people?.[p.id]===p&&
   Visit.verify(verifiedWorld,p)&&loc&&loc!==p.regionId&&
   sourcePosition?.arrived&&sourcePosition.location===visitorSite&&
   Math.floor(visitorMinute/1440)===day&&
   require('./emergent-people').presence(w,p.actorId,visitorSite,day,
    visitorMinute%1440)?.arrivedBy===sourcePosition.sourceHash),
  regionId=authorizedVisitor?loc:p.regionId,
  polity=Atlas.R[regionId]?.polity;
 if((visitorSite!==null&&!authorizedVisitor)||
   (visitorSite===null&&visitorMinute!==null))
  throw Error('Only a truly signed and presently situated individual visitor may accept a witnessed foreign market duty');
 if(!w||!w.ecosystems?.[regionId]||!w.countries?.[polity]||
   !Number.isInteger(day)||day<p.birthSource.day||
  (day>w.lastTickDay&&observedSceneDay!==day)||
   !Array.isArray(c.authoredDuties)||c.authoredDuties.some(d=>d.id===id)||
   typeof witness!=='string'||witness.trim().length<24||
   (institutionId!==null&&(!Atlas.I[institutionId]||
     Atlas.I[institutionId].polity!==polity||
     w.institutions?.[institutionId]?.status!=='active')))
  throw Error('An original local worker, established source and real existing employer are required');
 const source={origin:DUTY,personId:p.id,actorId:p.actorId,
  personOriginHash:p.originHash,id,role,method,goal,domain,effect,
  regionId,originalPolity:polity,institutionId,day,witness,
  ...(authorizedVisitor?{visitorSite,visitorMinute,
   visitorArrivalSeal:sourcePosition.sourceHash}:{})};
 const duty={id,origin:DUTY,role,method,goal,domain,effect,institutionId,
  regionId,openedDay:day,status:'available',ending:null,
  workProofHashes:[],source,sourceHash:hash(source)};
 if(!verifyDuty(p,duty))throw Error('Invalid authored work or unsupported effect; cannot create a free power or job');
 c.authoredDuties.push(duty);
 if(!verify(p))throw Error('Authored work would break original living-career integrity');
 return {id,role,method,goal,domain,available:true,
  independentlyChosenWorkStillRequired:true,
  noLicenceOrGuaranteedWage:true,noAutomaticSkill:true};
}
function retireDuty(w,p,{id,day,reason}={}){
 const c=ensure(p),d=c.authoredDuties?.find(x=>x.id===id);
 if(!d||d.status!=='available'||!Number.isInteger(day)||
   day<d.openedDay||day>w?.lastTickDay||
   typeof reason!=='string'||reason.trim().length<20)
  throw Error('An existing job and real sourced change are needed to retire a duty');
 const source={origin:'gm-recorded-duty-retirement-v1',
  id,personId:p.id,priorDutySourceHash:d.sourceHash,day,reason};
 d.ending={source,hash:hash(source)};
 d.status='retired';
 if(!verify(p))throw Error('Work history cannot be erased or silently reassigned');
 return {id,retired:true,priorWorkRetained:d.workProofHashes.length,
  noInventedDismissalPayout:true};
}
function authoredDutyStatus(p){
 if(!verify(p))throw Error('Cannot inspect forged career history');
 return (p.career?.authoredDuties||[]).map(d=>({
  id:d.id,role:d.role,method:d.method,goal:d.goal,domain:d.domain,
  institutionId:d.institutionId,regionId:d.regionId,status:d.status,
  verifiedCompletedWork:d.workProofHashes.length,
  noAutoWageOrQualification:true
 }));
}


const ATTEST='verified-person-practical-attestation-v1';
const REVOKE_ATTEST='verified-person-practical-revocation-v1';
function verifyAttestation(p,a){
 const q=a?.source,r=q?.work;
 if(!a || a.origin!==ATTEST || a.sourceHash!==hash(q) ||
  q?.origin!==ATTEST || q.id!==a.id || q.personId!==p.id ||
  q.personOriginHash!==p.originHash ||
  q.issuerId!==a.issuerId || q.witnessId!==a.witnessId ||
  q.witnessName!==a.witnessName || q.method!==a.method ||
  q.scope!==a.scope || q.issuedDay!==a.issuedDay ||
  q.expiresDay!==a.expiresDay ||
  !/^[a-z][a-z0-9_-]{5,69}$/.test(a.id) ||
  !Atlas.I[a.issuerId] ||
  typeof a.witnessId!=='string' ||
  typeof a.witnessName!=='string' || a.witnessName.length<4 ||
  !METHOD.test(a.method) ||
  typeof a.scope!=='string' || a.scope.trim().length<12 ||
  a.scope.length>240 ||
  typeof q.witness!=='string' || q.witness.trim().length<30 ||
  q.witness.length>500 ||
  !Number.isInteger(a.issuedDay) || a.issuedDay<p.birthSource.day ||
  (a.expiresDay!==null &&
   (!Number.isInteger(a.expiresDay) || a.expiresDay<a.issuedDay)) ||
  q.issuerPolity!==Atlas.I[a.issuerId].polity ||
  !r || q.workHash!==hash(r) ||
  r.origin!==WORK || r.personId!==p.id ||
  r.personOriginHash!==p.originHash ||
  r.task?.method!==a.method || r.outcome?.success!==true ||
  !Number.isInteger(r.day) || r.day>a.issuedDay ||
  !p.career?.demonstratedMethods?.[a.method] ||
  !['issued','revoked'].includes(a.status))return false;
 if(a.status==='issued')return a.revocation===null;
 const z=a.revocation?.source;
 return !!z && a.revocation.hash===hash(z) &&
  z.origin===REVOKE_ATTEST && z.id===a.id &&
  z.priorSourceHash===a.sourceHash &&
  z.personId===p.id && z.issuerId===a.issuerId &&
  Number.isInteger(z.day) && z.day>=a.issuedDay &&
  typeof z.reason==='string' && z.reason.trim().length>=20;
}
function issueAttestation(w,p,{id,issuerId,witnessId,method,scope,
 day,witness,expiresDay=null}={}){
 const c=ensure(p);
 if(c.attestations===undefined)c.attestations=[];
 const issuer=Atlas.I[issuerId],officer=w?.notables?.[witnessId];
 if(!issuer || !officer || officer.institution!==issuerId ||
  issuer.polity!==p.polity ||
  w.institutions?.[issuerId]?.status!=='active' ||
  !w.countries?.[p.polity] ||
  !Number.isInteger(day) || day<p.birthSource.day || day>w.lastTickDay ||
  c.attestations.some(a=>a.id===id))
  throw Error('A real active institution, affiliated witness and original worker are required');
 const receipt=c.workReceipts.slice().reverse().find(x=>
  x.source?.task?.method===method &&
  x.source?.outcome?.success===true && x.source?.day<=day);
 if(!receipt || !c.demonstratedMethods[method])
  throw Error('A genuinely successful previously recorded work check is required');
 const q={origin:ATTEST,id,personId:p.id,personOriginHash:p.originHash,
  issuerId,issuerPolity:issuer.polity,witnessId,witnessName:officer.name,
  method,scope,issuedDay:day,expiresDay,witness,
  workHash:receipt.sourceHash,work:structuredClone(receipt.source)};
 const a={origin:ATTEST,id,issuerId,witnessId,witnessName:officer.name,
  method,scope,issuedDay:day,expiresDay,status:'issued',revocation:null,
  source:q,sourceHash:hash(q)};
 if(!verifyAttestation(p,a))
  throw Error('An earned attestation must have its original observed decision and genuine scope');
 c.attestations.push(a);
 if(!verify(p))throw Error('Original personal career cannot accept this attestation');
 return {id,issuerId,method,earnedWorkHash:receipt.sourceHash,
  noFormalLicenceImplied:true,noMagicOrEmploymentGranted:true};
}
function revokeAttestation(w,p,{id,day,reason}={}){
 const c=ensure(p),a=c.attestations?.find(x=>x.id===id);
 if(!a || a.status!=='issued' || !Number.isInteger(day) ||
  day<a.issuedDay || day>w?.lastTickDay ||
  typeof reason!=='string' || reason.trim().length<20)
  throw Error('A real earlier attestation and recorded withdrawal are required');
 const q={origin:REVOKE_ATTEST,id,priorSourceHash:a.sourceHash,
  personId:p.id,issuerId:a.issuerId,day,reason};
 a.revocation={source:q,hash:hash(q)};
 a.status='revoked';
 if(!verify(p))throw Error('Withdrawal cannot rewrite the earlier earned work');
 return {id,revoked:true,originalWorkRetained:true,noSkillRankLost:true};
}
function attestationStatus(p,{day}={}){
 if(!verify(p) || !Number.isInteger(day) || day<0)
  throw Error('Valid personal career and actual world day are required');
 return (p.career?.attestations||[]).map(a=>({
  id:a.id,issuerId:a.issuerId,method:a.method,scope:a.scope,
  issuedDay:a.issuedDay,expiresDay:a.expiresDay,
  status:a.status==='revoked'?'revoked':
   a.expiresDay!==null&&day>a.expiresDay?'expired':'issued',
  verifiedWorkHash:a.source.workHash,
  noGlobalLicenceOrMagicUnlock:true
 }));
}


/*
 * Real, voluntary local assignments: issue a source-grounded institution
 * opportunity to ONE actual person; that person uses their own RNG to choose
 * independently. Only an actual original work action may fulfill the offer.
 * All numbers are local physical/livelihood evidence, not a wage conversion.
 */
const WORK_OFFER='individual-source-work-offer-v1';
const GM_PROFESSIONAL_WORK_RESPONSE='gm-witnessed-independent-professional-worker-answer-v2';
function originalWorkerOfferAnswer(p,q){
 const offer=q?.originalGmIssuerOffer,ev=q?.originalGmWorkerResponse,
  a=offer?.details,d=ev?.details;
 return !!offer&&!!ev&&offer.type==='story'&&ev.type==='story'&&
  hash(offer)===q.originalGmIssuerOfferHash&&
  hash(ev)===q.originalGmWorkerResponseHash&&
  typeof offer.text==='string'&&offer.text===q.issuerOfferWitness&&
  typeof ev.text==='string'&&ev.text.trim().length>=15&&ev.text.length<=900&&
  offer.day===q.startDay+1&&ev.day===offer.day&&
  ev.time===offer.time&&
  ['gm-witnessed-recognised-professional-opportunity-v1',
   'gm-witnessed-current-institutional-work-offer-v2'].includes(a?.origin)&&
  a.actorId===p.actorId&&a.offerId===q.id&&
  a.dutyId===q.dutyId&&a.officerId===q.issuerWitnessId&&
  a.endDay===q.endDay&&a.risk===q.risk&&
  a.safetyPlan===q.safetyPlan&&a.agreedScope===q.agreedScope&&
  a.location===d?.location&&
  d.origin===GM_PROFESSIONAL_WORK_RESPONSE&&
  d.actorId===p.actorId&&d.personOriginHash===p.originHash&&
  d.offerId===q.id&&d.dutyId===q.dutyId&&
  d.issuerId===q.issuerId&&d.issuerEventHash===hash(offer)&&
  d.worldMinute===q.originalWorldMinute&&
  Number.isInteger(d.worldMinute)&&d.worldMinute>=0&&
  Math.floor(d.worldMinute/1440)===q.startDay&&
  ['accepted','declined'].includes(d.decision)&&
  d.independentlyResponded===true&&d.notCompelledByPlayerOrEngine===true&&
  d.noEngineWillingnessRoll===true;
}
const OFFER_END='individual-work-offer-ending-v1';
const workerChance=(aptitude,fatigue,pressure)=>
 Math.min(.85,Math.max(.18,.55+(aptitude-5)*.025-
 (fatigue>60?.15:0)-(pressure>70?.08:0)));
function recognisedOfferSource(p,q){
 if(q.recognitionSeal===undefined)return true;
 const r=p.originalCivicReviews?.find(x=>x.seal===q.recognitionSeal),a=r?.source,
  duty=p.career?.authoredDuties?.find(x=>x.id===q.dutyId);
 const method=require('../rules/world-practice').recognisedMethod(r?.report?.jobId);
 return !!a&&r.seal===hash(a)&&a.actorId===p.actorId&&a.accepted===true&&
  a.institution===q.issuerId&&a.day+2<=q.startDay&&!!method&&duty?.method===method&&
  r.report.receiptHash===a.reportHash&&r.report.id===a.reportId;
}
function verifyWorkOffer(p,o){
 const q=o?.source, c=p.career,
  gmFirst=q?.gmFirstProfessionalOffer===true;
 if(!o||o.origin!==WORK_OFFER||o.sourceHash!==hash(q)||
  q?.origin!==WORK_OFFER||q.id!==o.id||q.personId!==p.id||
  q.personOriginHash!==p.originHash||
  q.dutyId!==o.dutyId||q.dutyHash!==o.dutyHash||
  q.issuerId!==o.issuerId||q.issuerWitnessId!==o.issuerWitnessId||
  q.dutyRegion!==o.regionId||q.startDay!==o.startDay||
  q.endDay!==o.endDay||q.risk!==o.risk||
  q.safetyPlan!==o.safetyPlan||q.agreedScope!==o.agreedScope||
  !/^[a-z][a-z0-9_-]{5,69}$/.test(o.id)||
  !Number.isInteger(o.startDay)||o.startDay<p.birthSource.day||
  !Number.isInteger(o.endDay)||o.endDay<o.startDay||
  !Atlas.I[o.issuerId]||Atlas.I[o.issuerId].polity!==Atlas.R[o.regionId]?.polity||
  typeof o.issuerWitnessId!=='string'||o.issuerWitnessId.length<3||
  !Atlas.R[o.regionId]||
  !Atlas.R[o.regionId].dangers.includes(o.risk)||
  typeof o.safetyPlan!=='string'||o.safetyPlan.trim().length<25||
  o.safetyPlan.length>350||
  typeof o.agreedScope!=='string'||o.agreedScope.trim().length<20||
  o.agreedScope.length>350||
  typeof q.issuerOfferWitness!=='string'||
  q.issuerOfferWitness.trim().length<32||
  q.issuerOfferWitness.length>550||
  !Number.isInteger(q.fatigueAtDecision)||q.fatigueAtDecision<0||
  q.fatigueAtDecision>100||
  !Number.isInteger(q.pressureAtDecision)||q.pressureAtDecision<0||
  q.pressureAtDecision>100||
  (gmFirst?
   (q.workerDraw!==null||q.willingness!==null||
    q.noExtraNpcConsentDie!==true||!originalWorkerOfferAnswer(p,q)):
   (typeof q.workerDraw!=='number'||q.workerDraw<0||q.workerDraw>=1||
    q.willingness!==workerChance(c.aptitude,q.fatigueAtDecision,q.pressureAtDecision)))||
  o.accepted!==(gmFirst?q.originalGmWorkerResponse.details.decision==='accepted':
   q.workerDraw<q.willingness)||
  !c.authoredDuties?.some(d=>d.id===o.dutyId&&d.sourceHash===o.dutyHash&&
    d.regionId===o.regionId&&d.institutionId===o.issuerId)||
  !recognisedOfferSource(p,q)||
  !Array.isArray(o.attemptedWork)||
  o.attemptedWork.some(e=>e?.hash!==hash(e.source)||
   e.source?.personId!==p.id||e.source?.personOriginHash!==p.originHash||
   e.source?.task?.authoredDutyId!==o.dutyId||
   e.source?.task?.activeOfferId!==o.id||
   !Number.isInteger(e.source?.day)||e.source.day<o.startDay||
   e.source.day>o.endDay)||
  !['accepted','declined','ended'].includes(o.status))
  return false;
 if(!o.accepted)
  return o.status==='declined'&&o.ending===null&&o.attemptedWork.length===0;
 if(o.status==='ended'){
  const v=o.ending?.source;
  return !!v && o.ending.hash===hash(v) &&
   v.origin===OFFER_END&&v.id===o.id&&v.personId===p.id&&
   v.priorSourceHash===o.sourceHash&&
   v.issuerId===o.issuerId&&
   Number.isInteger(v.day)&&v.day>=o.startDay&&
   ['worker','issuer'].includes(v.initiatedBy)&&
   typeof v.reason==='string'&&v.reason.trim().length>=25;
 }
 return o.status==='accepted'&&o.ending===null;
}
function offerDuty(w,p,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
   Object.keys(params).some(k=>!['id','dutyId','issuerId','witnessId',
    'startDay','endDay','risk','safetyPlan','agreedScope',
    'issuerOfferWitness','recognitionSeal',
    'originalIssuerOffer','originalWorkerResponse','originalWorldMinute'].includes(k)))
  throw Error('A worker cannot be assigned a chosen acceptance, salary, rank or decision');
 const {id,dutyId,issuerId,witnessId,startDay,endDay,risk,safetyPlan,
  agreedScope,issuerOfferWitness,recognitionSeal,
  originalIssuerOffer,originalWorkerResponse,originalWorldMinute}=params;
 const c=ensure(p),d=c.authoredDuties?.find(x=>x.id===dutyId);
 if(c.workOffers===undefined)c.workOffers=[];
 const officer=w?.notables?.[witnessId],issuer=w?.institutions?.[issuerId],
  ecology=w?.ecosystems?.[p.regionId];
 if(!d||d.status!=='available'||d.regionId!==p.regionId||
  d.institutionId!==issuerId||
  !officer||officer.institution!==issuerId||
  issuer?.status!=='active'||!ecology||!Number.isInteger(startDay)||
  startDay<p.birthSource.day||startDay>w.lastTickDay||
  !Number.isInteger(endDay)||endDay<startDay||
  c.workOffers.some(x=>x.id===id ||
    (x.dutyId===dutyId&&x.issuerId===issuerId&&x.startDay===startDay)||
    (recognitionSeal!==undefined&&x.source.recognitionSeal===recognitionSeal)))
  throw Error('An actual institution offer, distinct day and autonomous locally eligible worker are required');
 if(w.mechanicsVersion!==2&&(originalIssuerOffer!==undefined||
  originalWorkerResponse!==undefined||originalWorldMinute!==undefined))
  throw Error('The original historical professional decision input cannot be substituted');
 const fatigueAtDecision=p.fatigue,pressureAtDecision=ecology.pressure,
  gmFirst=w.mechanicsVersion===2,
  willingness=gmFirst?null:workerChance(c.aptitude,fatigueAtDecision,pressureAtDecision);
 if(gmFirst&&(!originalIssuerOffer||!originalWorkerResponse||
   !Number.isInteger(originalWorldMinute)))
  throw Error('A genuine personally witnessed independent worker answer to an existing local professional offer is required');
 // Validate the authored offer *before* consuming the worker's one decision.
 const provisional={id,origin:WORK_OFFER,dutyId,dutyHash:d.sourceHash,
  issuerId,issuerWitnessId:witnessId,regionId:d.regionId,
  startDay,endDay,risk,safetyPlan,agreedScope,accepted:false,
  status:'declined',ending:null,attemptedWork:[]};
 const prelim={origin:WORK_OFFER,id,personId:p.id,
  personOriginHash:p.originHash,dutyId,dutyHash:d.sourceHash,
  issuerId,issuerWitnessId:witnessId,dutyRegion:d.regionId,
  startDay,endDay,risk,safetyPlan,agreedScope,
  issuerOfferWitness,fatigueAtDecision,pressureAtDecision,willingness,
  ...(gmFirst?{gmFirstProfessionalOffer:true,
   originalGmIssuerOffer:structuredClone(originalIssuerOffer),
   originalGmIssuerOfferHash:hash(originalIssuerOffer),
   originalGmWorkerResponse:structuredClone(originalWorkerResponse),
   originalGmWorkerResponseHash:hash(originalWorkerResponse),
   originalWorldMinute,noExtraNpcConsentDie:true}:{}),
  ...(recognitionSeal!==undefined?{recognitionSeal}:{})};
 const preview={...prelim,workerDraw:gmFirst?null:0.99},
  pretend={...provisional,
   ...(gmFirst?{
    accepted:originalWorkerResponse.details?.decision==='accepted',
    status:originalWorkerResponse.details?.decision==='accepted'?'accepted':'declined'}:{}),
   source:preview,sourceHash:hash(preview)};
 if(!verifyWorkOffer(p,pretend))
  throw Error('A real risk, written safety measure and witnessed offer are required before worker consent');
 const workerDraw=gmFirst?null:draw(p),
  accepted=gmFirst?originalWorkerResponse.details.decision==='accepted':
   workerDraw<willingness;
 const q={...prelim,workerDraw},o={...provisional,accepted,
  status:accepted?'accepted':'declined',source:q,sourceHash:hash(q)};
 c.workOffers.push(o);
 if(!verify(p))throw Error('The independent decision failed original career verification');
 return {id,accepted,decision:accepted?'accepted':'declined',
  risk,documentedSafetyPlan:true,scope:agreedScope,
  noCompulsoryEmployment:true,noPromisedWage:true,noForcedCooperation:true};
}
function endWorkOffer(w,p,{id,day,initiatedBy,reason}={}){
 const c=ensure(p),o=c.workOffers?.find(a=>a.id===id);
 if(!o||o.status!=='accepted'||
  !Number.isInteger(day)||day<o.startDay||day>w?.lastTickDay||
  !['worker','issuer'].includes(initiatedBy)||
  typeof reason!=='string'||reason.trim().length<25)
  throw Error('An existing active voluntary offer and witnessed ending are required');
 const q={origin:OFFER_END,id,personId:p.id,
  priorSourceHash:o.sourceHash,issuerId:o.issuerId,day,
  initiatedBy,reason};
 o.ending={source:q,hash:hash(q)};o.status='ended';
 if(!verify(p))throw Error('An ending must not delete genuine earlier work');
 return {id,ended:true,attemptedWorkRetained:o.attemptedWork.length,
  noAutomaticWageOrPunishment:true};
}
function workOfferStatus(p,{day}={}){
 if(!verify(p)||!Number.isInteger(day)||day<0)
  throw Error('Work offer inspection requires a valid career and world date');
 return (p.career?.workOffers||[]).map(o=>({
  id:o.id,dutyId:o.dutyId,issuerId:o.issuerId,
  scope:o.agreedScope,risk:o.risk,safetyPlan:o.safetyPlan,
  status:o.status==='accepted'&&day>o.endDay?'expired':o.status,
  actualWorkAttempts:o.attemptedWork.length,
  ...(o.source.recognitionSeal?{recognisedProfessionalWork:true}:{}),
  noPromisedWage:true,noLicenceGranted:true
 }));
}


/* Optional individually witnessed peer instruction. Not a paid teacher,
   automatic skill, qualification, apprenticeship contract or power system.
   The previously known task remains the learner's OWN genuine d20 work. */
const PEER='independently-witnessed-peer-guidance-v1';
const GM_PEER_LEARNER_RESPONSE='gm-witnessed-independent-peer-learner-answer-v2',
 GM_PEER_TEACHER_RESPONSE='gm-witnessed-independent-peer-teacher-answer-v2';
function verifiedGmPeerReplies(q){
 const offer=q?.originalGmOpportunity,
  learner=q?.originalGmLearnerReply,teacher=q?.originalGmTeacherReply,
  premise=offer?.details,ld=learner?.details,td=teacher?.details,
  choice=q?.learnerChoice;
 const same=(ev,d,origin,actorId)=>ev?.type==='story'&&
  typeof ev.text==='string'&&ev.text.trim().length>=15&&
  ev.text.length<=900&&ev.day===offer.day&&ev.time===offer.time&&
  d?.origin===origin&&d.actorId===actorId&&
  d.learnerId==='emergent:'+q.learnerId&&
  d.teacherId==='emergent:'+q.teacherId&&
  d.guidanceId===q.id&&d.method===q.method&&
  d.location===q.place&&d.worldMinute===q.originalGmMinute&&
  d.opportunityHash===q.originalGmOpportunityHash&&
  d.independentlyResponded===true&&
  d.notCompelledByPlayerOrEngine===true&&
  d.noEngineWillingnessRoll===true;
 if(offer?.type!=='story'||offer.day!==q.day+1||
  typeof offer.text!=='string'||offer.text!==q.witness||
  hash(offer)!==q.originalGmOpportunityHash||
  !['gm-witnessed-voluntary-recognised-peer-guidance-v1',
   'gm-witnessed-voluntary-affiliated-peer-guidance-v1'].includes(premise?.origin)||
  premise.actorId!=='emergent:'+q.learnerId||
  premise.teacherId!=='emergent:'+q.teacherId||
  premise.guidanceId!==q.id||premise.location!==q.place||
  !Number.isInteger(q.originalGmMinute)||q.originalGmMinute<0||
  Math.floor(q.originalGmMinute/1440)!==q.day||
  !same(learner,ld,GM_PEER_LEARNER_RESPONSE,'emergent:'+q.learnerId)||
  hash(learner)!==q.originalGmLearnerReplyHash||
  !['accepted','declined'].includes(ld.decision)||
  choice?.accepted!==(ld.decision==='accepted')||
  choice.rngBefore!==choice.rngAfter||
  !Number.isInteger(choice.rngBefore)||choice.rngBefore<1||
  choice.draw!==null||choice.willingness!==null||
  q.teacherRngBefore!==q.teacherRngAfter||
  q.teacherChoice!==null||q.willingness!==null||
  q.noAdditionalPeerConsentDice!==true)return false;
 if(ld.decision==='declined')
  return teacher===null&&q.originalGmTeacherReplyHash===null;
 return same(teacher,td,GM_PEER_TEACHER_RESPONSE,'emergent:'+q.teacherId)&&
  hash(teacher)===q.originalGmTeacherReplyHash&&
  ['accepted','declined'].includes(td.decision);
}
const peerChance=fatigue=>Math.min(.75,Math.max(.20,.62-(fatigue>65?.20:fatigue>40?.10:0)));
function peerStep(seed){
 let x=seed>>>0;
 x^=x<<13;x^=x>>>17;x^=x<<5;
 const rngState=(x>>>0)||0x91e10da5;
 return {rngState,draw:rngState/4294967296};
}
// The existing one-use guidance owner supports a separate learner decision
// for newly witnessed bilateral instruction; legacy receipts are unchanged.
function bilateralPeerChoice(q){
 const l=q.learnerChoice;
 if(!l||!Number.isInteger(l.rngBefore)||l.rngBefore<1||l.rngBefore>0xffffffff||
  l.willingness!==peerChance(q.learnerFatigueBefore))return false;
 const next=peerStep(l.rngBefore);
 return l.rngAfter===next.rngState&&l.draw===next.draw&&l.accepted===(l.draw<l.willingness);
}
function verifyPeerGuidance(p,e){
 const q=e?.source,pr=q?.teacherWork,
  gmFirst=q?.gmFirstPeerGuidance===true;
 if(!e||e.origin!==PEER||e.sourceHash!==hash(q)||
  q?.origin!==PEER||e.id!==q.id||
  q.learnerId!==p.id||q.learnerOriginHash!==p.originHash||
  q.teacherId!==e.teacherId||q.teacherOriginHash!==e.teacherOriginHash||
  q.method!==e.method||q.day!==e.day||
  !/^[a-z][a-z0-9_-]{5,69}$/.test(e.id)||
  !METHOD.test(e.method)||
  e.teacherId===p.id||
  typeof q.place!=='string'||q.place.length<2||
  typeof q.teacherShiftHash!=='string'||q.teacherShiftHash.length!==64||
  typeof q.learnerShiftHash!=='string'||q.learnerShiftHash.length!==64||
  !Number.isInteger(q.validThroughDay)||q.validThroughDay<q.day||
  !Number.isInteger(e.day)||e.day<p.birthSource.day||
  typeof q.witness!=='string'||q.witness.trim().length<30||
  q.witness.length>480||
  !pr||q.teacherWorkHash!==hash(pr)||
  pr.origin!==WORK||pr.personId!==e.teacherId||
  pr.personOriginHash!==e.teacherOriginHash||
  pr.task?.method!==e.method||pr.outcome?.success!==true||
  !Number.isInteger(pr.day)||pr.day>e.day||
  !Number.isInteger(q.teacherRngBefore)||q.teacherRngBefore<1||
  !Number.isInteger(q.teacherRngAfter)||q.teacherRngAfter<1||
  (q.learnerChoice!==undefined&&
   (gmFirst?!verifiedGmPeerReplies(q):!bilateralPeerChoice(q)))||
  (gmFirst&&q.learnerChoice===undefined)||
  (q.affiliation!==undefined&&(!q.learnerChoice||!['household','group'].includes(q.affiliation?.kind)||
   typeof q.affiliation.id!=='string'||!['originHash','learnerProof','teacherProof'].every(k=>/^[a-f0-9]{64}$/.test(q.affiliation[k]||''))))||
  (gmFirst?
   (q.teacherRngBefore!==q.teacherRngAfter||q.teacherChoice!==null):
   (q.learnerChoice?.accepted===false?
    q.teacherRngBefore!==q.teacherRngAfter||q.teacherChoice!==null:
    peerStep(q.teacherRngBefore).rngState!==q.teacherRngAfter||
     q.teacherChoice!==peerStep(q.teacherRngBefore).draw))||
  !Number.isInteger(q.teacherFatigueBefore)||q.teacherFatigueBefore<0||
  q.teacherFatigueBefore>100||
  !Number.isInteger(q.learnerFatigueBefore)||q.learnerFatigueBefore<0||
  q.learnerFatigueBefore>100||
  q.willingness!==(gmFirst?null:peerChance(q.teacherFatigueBefore))||
  e.accepted!==(gmFirst?
   (q.learnerChoice.accepted&&
    q.originalGmTeacherReply?.details?.decision==='accepted'):
   ((q.learnerChoice?.accepted??true)&&q.teacherChoice<q.willingness))||
  !['declined','accepted','used'].includes(e.status))return false;
 if(!e.accepted)return e.status==='declined'&&e.used===null&&
  q.teacherFatigueAfter===q.teacherFatigueBefore&&
  q.learnerFatigueAfter===q.learnerFatigueBefore;
 if(q.teacherFatigueAfter!==clamp(q.teacherFatigueBefore+2)||
  q.learnerFatigueAfter!==clamp(q.learnerFatigueBefore+2))
  return false;
 if(e.status==='accepted')return e.used===null;
 const receipt=e.used?.source;
 if(receipt?.origin==='original-independent-civic-practice-v1'){
  const job=require('./renown-and-practice').J[receipt.jobId];
  return e.status==='used'&&e.used.hash===hash(receipt)&&
   q.learnerChoice?.accepted===true&&receipt.accepted===true&&!!receipt.check&&
   receipt.actorId===p.actorId&&receipt.identityOriginHash===p.originHash&&
   !!job&&['ordinary','specialist-observation'].includes(job.source)&&
   job.method.replace(/_/g,'-')===e.method&&receipt.site===q.place&&
   receipt.peerGuidanceHash===e.sourceHash&&receipt.peerGuidanceBonus===1&&
   Number.isInteger(receipt.day)&&receipt.day>=e.day&&receipt.day<=q.validThroughDay&&
   p.originalCivicPractice?.some(x=>x.seal===e.used.hash&&hash(x.source)===e.used.hash);
 }
 return e.status==='used'&&!!receipt&&
  e.used.hash===hash(receipt)&&
  receipt.origin===WORK&&receipt.personId===p.id&&
  receipt.personOriginHash===p.originHash&&
  receipt.task?.method===e.method&&
  receipt.peerGuidanceHash===e.sourceHash&&
  receipt.peerGuidanceBonus===1&&
  Number.isInteger(receipt.day)&&receipt.day>=e.day&&
  receipt.day<=q.validThroughDay;
}
// Context is resolved from existing relationship owners, not supplied as permission.
function affiliatedContext(w,learner,teacher,kind,id,day){
 if(kind==='household'){
  const h=w.emergentHouseholds?.households?.[id];
  if(!h||!require('./emergent-households').valid(w,h)||h.source.foundedDay>day||
   ![learner,teacher].every(p=>h.source.founders.some(f=>f.actorId===p.actorId&&f.originHash===p.originHash)))
   return null;
  return {kind,id,originHash:h.sourceHash,learnerProof:h.sourceHash,teacherProof:h.sourceHash};
 }
 if(kind==='group'){
  const G=require('./emergent-groups'),g=G.lookup(w,id);
  if(!g||g.foundedDay>day)return null;
  const active=p=>{
   const a=G.individualAffiliations(w,p.actorId,day).find(x=>x.groupId===id);
   return a?.founder?g.originHash:a?.memberships.filter(m=>m.active).at(-1)?.sourceHash;
  };
  const learnerProof=active(learner),teacherProof=active(teacher);
  return learnerProof&&teacherProof?{kind,id,originHash:g.originHash,learnerProof,teacherProof}:null;
 }
 return null;
}
function affiliatedGuidanceEvidence(w,p){
 const rows=[];
 for(const e of p.career?.peerGuidance||[]){
  if(!e.source.affiliation)continue;
  const a=e.source.affiliation,t=w.emergentPeople?.people?.[e.teacherId];
  const actual=t&&t.actorId==='emergent:'+e.teacherId&&t.originHash===e.teacherOriginHash&&
   affiliatedContext(w,p,t,a.kind,a.id,e.day);
  if(!verifyPeerGuidance(p,e)||!actual||hash(actual)!==hash(a))
   throw Error('Original affiliated instruction history is not verified');
  rows.push({id:e.id,teacherId:e.teacherId,method:e.method,day:e.day,kind:a.kind,
   affiliationId:a.id,status:e.status,noInheritedPowerOrPrivateArchiveAccess:true});
 }
 return rows;
}
function observePeerGuidance(w,learner,teacher,params={},bilateral=false,affiliation=null,
 gmReplies=null){
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).some(k=>!['id','method','day','witness'].includes(k)))
  throw Error('Instruction cannot choose mentor consent, skill gain or a successful check');
 const {id,method,day,witness}=params;
 const c=ensure(learner),tc=ensure(teacher);
 const People=require('./emergent-people');
 const location=learner?.shift?.location;
 const lp=People.presence(w,learner.actorId,location,day),
  tp=People.presence(w,teacher.actorId,location,day);
 const teacherWork=tc.workReceipts.slice().reverse().find(r=>
  r.source?.task?.method===method&&r.source?.outcome?.success===true&&
  r.source.day<=day);
 if(!lp||!tp||teacher.id===learner.id||
  !Number.isInteger(day)||day<0||day>w.lastTickDay||
  !teacherWork||!tc.demonstratedMethods[method]||
  learner.fatigue>85||teacher.fatigue>85||
  typeof witness!=='string'||witness.trim().length<30||witness.length>480||
  !/^[a-z][a-z0-9_-]{5,69}$/.test(id)||
  (c.peerGuidance||[]).some(x=>x.id===id||
   x.teacherId===teacher.id&&x.method===method&&x.day===day))
  throw Error('Two genuinely present autonomous workers and a source-proven teachable method are required');
 const context=affiliation&&affiliatedContext(w,learner,teacher,affiliation.kind,affiliation.id,day);
 if(affiliation&&(!bilateral||!context))throw Error('An established shared affiliation and optional bilateral instruction are required');
 if(affiliation&&require('./renown-and-practice').RESTRICTED_METHODS.some(r=>r.id.replace(/_/g,'-')===method))
  throw Error('A shared affiliation cannot authorise restricted archive instruction');
 if(w.mechanicsVersion!==2&&gmReplies!==null)
  throw Error('Historical original peer willingness requires its own original personal source');
 const gmFirst=w.mechanicsVersion===2,
  teacherRngBefore=teacher.rngState,
  teacherFatigueBefore=teacher.fatigue,
  learnerFatigueBefore=learner.fatigue,
  willingness=gmFirst?null:peerChance(teacherFatigueBefore);
 if(gmFirst&&(!bilateral||!gmReplies?.opportunity||
  !gmReplies?.learner||gmReplies?.teacher===undefined||
  !Number.isInteger(gmReplies.minute)))
  throw Error('Actual source-witnessed learner and teacher choices are required; an opportunity alone is not consent');
 // Both real people decide once; a refusing learner does not consume
 // the teacher's RNG. Existing legacy guidance keeps its original law.
 let learnerChoice;
 if(bilateral){
  if(gmFirst){
   const value=gmReplies.learner?.details?.decision;
   if(!['accepted','declined'].includes(value)||
    (value==='accepted'?!gmReplies.teacher:gmReplies.teacher!==null))
    throw Error('An independently declined learner cannot produce an invented teacher agreement');
   learnerChoice={rngBefore:learner.rngState,rngAfter:learner.rngState,
    willingness:null,draw:null,accepted:value==='accepted'};
  }else{
   const rngBefore=learner.rngState,willingness=peerChance(learnerFatigueBefore),
    choice=draw(learner);
   learnerChoice={rngBefore,rngAfter:learner.rngState,willingness,draw:choice,accepted:choice<willingness};
  }
 }
 const teacherChoice=gmFirst?null:
  learnerChoice?.accepted===false?null:draw(teacher),
  accepted=gmFirst?
   learnerChoice.accepted&&gmReplies.teacher?.details?.decision==='accepted':
   (learnerChoice?.accepted??true)&&teacherChoice<willingness;
 if(accepted){
  teacher.fatigue=clamp(teacher.fatigue+2);
  learner.fatigue=clamp(learner.fatigue+2);
 }
 const q={origin:PEER,id,learnerId:learner.id,
  learnerOriginHash:learner.originHash,teacherId:teacher.id,
  teacherOriginHash:teacher.originHash,
  method,day,place:location,learnerShiftHash:lp.hash,
  teacherShiftHash:tp.hash,validThroughDay:Math.min(lp.throughDay,tp.throughDay),
  witness,teacherWorkHash:teacherWork.sourceHash,
  teacherWork:structuredClone(teacherWork.source),
  teacherRngBefore,teacherRngAfter:teacher.rngState,teacherChoice,
  teacherFatigueBefore,teacherFatigueAfter:teacher.fatigue,
  learnerFatigueBefore,learnerFatigueAfter:learner.fatigue,willingness,
  ...(gmFirst?{gmFirstPeerGuidance:true,
   originalGmOpportunity:structuredClone(gmReplies.opportunity),
   originalGmOpportunityHash:hash(gmReplies.opportunity),
   originalGmLearnerReply:structuredClone(gmReplies.learner),
   originalGmLearnerReplyHash:hash(gmReplies.learner),
   originalGmTeacherReply:gmReplies.teacher?
    structuredClone(gmReplies.teacher):null,
   originalGmTeacherReplyHash:gmReplies.teacher?
    hash(gmReplies.teacher):null,
   originalGmMinute:gmReplies.minute,
   noAdditionalPeerConsentDice:true}:{}),
  ...(bilateral?{learnerChoice}: {}),...(context?{affiliation:context}:{})};
 const e={id,origin:PEER,method,teacherId:teacher.id,
  teacherOriginHash:teacher.originHash,day,accepted,
  status:accepted?'accepted':'declined',used:null,source:q,
  sourceHash:hash(q)};
 if(c.peerGuidance===undefined)c.peerGuidance=[];
 c.peerGuidance.push(e);
 if(!verify(learner)||!verify(teacher))
  throw Error('An individual teaching decision must remain original and independently witnessed');
 return {id,accepted,status:e.status,method,
  ...(bilateral?{learnerAccepted:learnerChoice.accepted,teacherAccepted:learnerChoice.accepted?accepted:null}:{}),
  noGuaranteedLearning:true,noCompulsoryTeacher:true,
  noRankOrSpellGranted:true,noWageOrContract:true};
}
function civicGuidance(p,job,site,day,seal,historical=false){
 if(!seal||!job||!['ordinary','specialist-observation'].includes(job.source))return null;
 const e=p.career?.peerGuidance?.find(x=>x.sourceHash===seal);
 if(!e||!e.accepted||e.source.learnerChoice?.accepted!==true||
  e.method!==job.method.replace(/_/g,'-')||e.source.place!==site||
  e.day>day||e.source.validThroughDay<day||
  (!historical&&e.status!=='accepted')||!verifyPeerGuidance(p,e))return null;
 return e;
}
function retainCivicGuidance(p,e,row){
 if(!e||e.status!=='accepted'||row.source.peerGuidanceHash!==e.sourceHash||
  row.source.accepted!==true||row.source.peerGuidanceBonus!==1||
  row.seal!==hash(row.source))throw Error('An actual matching accepted civic work check is required for guidance use');
 e.status='used';e.used={source:structuredClone(row.source),hash:row.seal};
 if(!verifyPeerGuidance(p,e))throw Error('Original guidance use failed verification');
}
// Longitudinal evidence is a projection of actual lessons and later work,
// not a new relationship rank or an automatic apprenticeship contract.
function mentorshipEvidence(p){
 if(!verify(p))throw Error('Invalid original career guidance');
 const groups=new Map();
 for(const e of p.career?.peerGuidance||[]){
  if(!e.source.learnerChoice)continue;
  const key=e.teacherId+':'+e.method,v=groups.get(key)||{teacherId:e.teacherId,method:e.method,
   acceptedSessions:0,declinedSessions:0,appliedSessions:0,days:[]};
  if(e.accepted){v.acceptedSessions++;v.days.push(e.day);}else v.declinedSessions++;
  if(e.status==='used')v.appliedSessions++;
  groups.set(key,v);
 }
 return [...groups.values()].map(v=>({...v,distinctAcceptedDays:new Set(v.days).size,
  noAutomaticApprenticeshipOrFamilyMembership:true}));
}
function peerGuidanceStatus(p,{day}={}){
 if(!verify(p)||!Number.isInteger(day)||day<0)
  throw Error('A valid living worker and current day are needed');
 return (p.career?.peerGuidance||[]).map(e=>({
  id:e.id,method:e.method,teacherId:e.teacherId,
  status:e.status==='accepted'&&day>e.source.validThroughDay?'expired':e.status,
  appliedTo:e.used?.hash||null,
  noSkillAwarded:true
 }));
}


/*
 * A first real same-unit compensation bridge, not a fictional payroll.
 * A real named stock-owning provisioner may pay a present worker once for
 * an actually successful trade service. The seller's existing finite Scales
 * float decreases by exactly the worker's new Scales holding. Both durable
 * sources point to one authentic ORIGINAL personal work receipt.
 * This is source-witnessed merchant remuneration, NOT a salary or conversion
 * from guild budget points, personal abstract livelihood, or player Talons.
 */
const TRADE_PAYMENT='actual-provisioner-trade-work-payment-v1';
function verifyTradePayment(p,e){
 const q=e?.source,work=q?.work;
 return !!e&&e.origin===TRADE_PAYMENT&&e.sourceHash===hash(q)&&
  q?.origin===TRADE_PAYMENT&&e.id===q.id&&
  e.amountScales===q.amountScales&&e.workerId===p.id&&
  q.workerId===p.id&&q.workerOriginHash===p.originHash&&
  q.sellerId==='otto'&&q.sellerLocation==='crossing'&&
  q.sourceCurrency==='Scales'&&
  q.regionId==='morrowfen_basin'&&
  typeof q.sellerName==='string'&&q.sellerName.length>5&&
  typeof q.witness==='string'&&q.witness.trim().length>=45&&
  q.witness.length<=600&&q.witness.includes(q.sellerName)&&
  Number.isInteger(q.day)&&q.day>=p.birthSource.day&&
  Number.isInteger(q.amountScales)&&q.amountScales>=1&&
  q.amountScales<=100000000&&
  Core.conservedScales({sourceBefore:q.sellerBeforeScales,
   sourceAfter:q.sellerAfterScales,targetBefore:q.workerBeforeScales,
   targetAfter:q.workerAfterScales,amount:q.amountScales})&&
  typeof q.workHash==='string'&&q.workHash===hash(work)&&
  work?.origin===WORK&&work.personId===p.id&&
  work.personOriginHash===p.originHash&&
  work.regionId===q.regionId&&work.task?.domain==='trade'&&
  work.outcome?.success===true&&Number.isInteger(work.day)&&
  work.day<=q.day&&
  e.workHash===q.workHash;
}
function payVerifiedTradeWork(w,p,{workHash,amountScales,day,witness}={},sourceWorld=null){
 const c=ensure(p),vendor=w?.localProvisioner,
  seller=require('../engine.js').NPCS.otto;
 if(!vendor||vendor.origin!=='established-reedmarch-provisions-v1'||
  vendor.sellerNpcId!=='otto'||vendor.seller!==seller?.name||
  vendor.location!=='crossing'||vendor.regionId!=='morrowfen_basin'||
  seller.location!=='crossing'||seller.profession!=='Beast provisioner'||
  p.status!=='active'||
  !Number.isInteger(day)||
  (sourceWorld?(
   p.regionId===vendor.regionId||
   require('./simulation').peek(sourceWorld)!==w||
   day!==Math.floor(sourceWorld.world?.minutes/1440)||
   day<w.lastTickDay||day>=w.lastTickDay+6):
   day!==w.lastTickDay)||
  !Number.isInteger(amountScales)||amountScales<1||
  !Number.isInteger(vendor.fundsScales)||
  amountScales>vendor.fundsScales||
  !Number.isInteger(p.cashScales??0)||
  !Array.isArray(vendor.laborPayments??[])||
  typeof witness!=='string'||witness.trim().length<45||
  witness.length>600||!witness.includes(vendor.seller))
  throw Error('A genuinely witnessed seller-funded local work transfer in existing Scales is required');
 const People=require('./emergent-people');
 const visitorPay=p.regionId!==vendor.regionId,
  position=visitorPay?require('../rules/independent-sapient-terrestrial-journey')
   .position(p,sourceWorld?.world?.minutes):null;
 if(visitorPay&&(!sourceWorld||
   require('./simulation').peek(sourceWorld)!==w||
   w.emergentPeople?.people?.[p.id]!==p||
   sourceWorld.world.minutes%1440<8*60||
   sourceWorld.world.minutes%1440>=18*60||
   Math.floor(sourceWorld.world.minutes/1440)!==day||
   !require('../rules/independent-sapient-terrestrial-journey')
    .verify(sourceWorld,p)||
   !position?.arrived||position.location!==vendor.location))
  throw Error('Only the actual source-present and original journey-verified visiting employee may receive local merchant compensation');
 if(!People.presence(w,p.actorId,vendor.location,day,
   visitorPay?sourceWorld.world.minutes%1440:undefined))
  throw Error('The real worker must actually attend the living market shift');
 const completed=c.workReceipts.find(r=>r.sourceHash===workHash);
 if(visitorPay&&(!completed||completed.source.context!=='independent-visitor-merchant-service'||
   completed.source.visitorService?.site!==vendor.location||
   completed.source.visitorService?.arrivalSeal!==position.sourceHash||
   completed.source.visitorService?.actorId!==p.actorId))
  throw Error('A foreign visitor payment requires the same actual visitor original work proof');
 if(!completed||completed.source?.outcome?.success!==true||
  completed.source?.task?.domain!=='trade'||
  completed.source?.regionId!==vendor.regionId||
  completed.source?.day>day||
  (c.tradePayments||[]).some(e=>e.workHash===workHash)||
  (vendor.laborPayments||[]).some(e=>e.workHash===workHash))
  throw Error('Pay only one real source-confirmed successful local service, never a fictional or double-paid job');
 const workerBeforeScales=p.cashScales??0;
 const q={origin:TRADE_PAYMENT,
  id:'service-payment-'+workHash.slice(0,48),day,
  sellerId:vendor.sellerNpcId,sellerName:vendor.seller,
  sellerLocation:vendor.location,regionId:vendor.regionId,
  sourceCurrency:'Scales',workerId:p.id,workerOriginHash:p.originHash,
  workHash,work:structuredClone(completed.source),
  amountScales,witness,
  sellerBeforeScales:vendor.fundsScales,
  sellerAfterScales:vendor.fundsScales-amountScales,
  workerBeforeScales,workerAfterScales:workerBeforeScales+amountScales};
 const row={id:q.id,origin:TRADE_PAYMENT,workerId:p.id,workHash,
  amountScales,source:q,sourceHash:hash(q)};
 if(!verifyTradePayment(p,row)||
  q.workerAfterScales>1000000000)
  throw Error('The original signed compensation proof is invalid');
 // Preflight personal career and merchant history BEFORE writing the transfer.
 const preview=structuredClone(p);
 preview.cashScales=q.workerAfterScales;
 preview.career.tradePayments||=[];
 preview.career.tradePayments.push(structuredClone(row));
 if(!verify(preview))throw Error('This real payment would not survive character verification');
 p.cashScales=q.workerAfterScales;
 c.tradePayments||=[];
 c.tradePayments.push(row);
 vendor.fundsScales=q.sellerAfterScales;
 vendor.laborPayments||=[];
 vendor.laborPayments.push(structuredClone(row));
 vendor.history.push({day,kind:'actual-verified-work-remuneration',
  workerId:p.id,workHash,paidScales:amountScales,
  remainingScales:vendor.fundsScales,sourceHash:row.sourceHash});
 if(vendor.history.length>80)vendor.history.shift();
 return {id:row.id,workerId:p.id,payerId:'otto',
  paidScales:amountScales,originalWorkHash:workHash,
  sellerRemainingScales:vendor.fundsScales,
  workerBalanceScales:p.cashScales,
  abstractLivelihoodUnchanged:true,noNewMoneyCreated:true,
  noUniversalWageOrGuildSalary:true};
}
function verifyLocalTradePayments(w){
 const vendor=w?.localProvisioner;
 const rows=vendor?.laborPayments||[];
 if(!Array.isArray(rows))return false;
 const people=w?.emergentPeople?.people||{};
 const seen=new Set();
 for(const e of rows){
  const p=people[e?.workerId];
  if(!p||!verify(p)||!verifyTradePayment(p,e)||
   seen.has(e.workHash)||
   !p.career?.tradePayments?.some(x=>x.sourceHash===e.sourceHash&&
     x.id===e.id&&x.workHash===e.workHash&&
     JSON.stringify(x)===JSON.stringify(e)))return false;
  seen.add(e.workHash);
 }
 for(const p of Object.values(people)){
  if((p.career?.tradePayments||[]).some(x=>
   !rows.some(y=>y.id===x.id&&y.sourceHash===x.sourceHash&&
     y.workerId===p.id)))return false;
 }
 return true;
}
function tradePaymentStatus(p){
 if(!verify(p))throw Error('An unverified worker cannot claim salary history');
 return (p.career?.tradePayments||[]).map(x=>({
  id:x.id,day:x.source.day,payerId:x.source.sellerId,
  amountScales:x.amountScales,sourceWorkHash:x.workHash,
  historicNotRecurringSalary:true}));
}


/*
 * Real occupational safety is a sourced AFTERMATH of one existing work roll.
 * It does NOT reroll the same job, automatically wound someone who accepted
 * a risky job, grant a free clinical cure, or make everyone join an employer.
 * Workplace observations and fatigue are in the original worker's career.
 */
const SAFETY='original-workplace-hazard-followup-v1';
function safetyEffect(work){
 const fail=!work.outcome.success,
  difficult=work.margin<=-6;
 return fail&&difficult?8:fail?0:0;
}
function safetyClass(work){
 return work.outcome.success?'controlled-exposure':
  work.margin<=-6?'work-related-strain':'near-miss';
}
function verifySafetyIncident(p,e){
 const q=e?.source,job=q?.work;
 if(!e||e.origin!==SAFETY||e.sourceHash!==hash(q)||
  q?.origin!==SAFETY||q.id!==e.id||q.personId!==p.id||
  q.personOriginHash!==p.originHash||
  q.workHash!==e.workHash||q.hazard!==e.hazard||
  q.regionId!==e.regionId||q.day!==e.day||
  !/^[a-z][a-z0-9_-]{5,79}$/.test(e.id)||
  !Number.isInteger(e.day)||e.day<p.birthSource.day||
  !Atlas.R[e.regionId]||
  !Atlas.R[e.regionId].dangers.includes(e.hazard)||
  typeof q.witness!=='string'||q.witness.trim().length<35||
  q.witness.length>520||
  typeof q.actualSite!=='string'||q.actualSite.length<2||
  typeof q.shiftHash!=='string'||q.shiftHash.length!==64||
  !job||job.origin!==WORK||hash(job)!==q.workHash||
  job.personId!==p.id||job.personOriginHash!==p.originHash||
  job.regionId!==e.regionId||job.day!==e.day||
  !Number.isInteger(job.margin)||!Number.isInteger(job.roll)||
  !Number.isInteger(job.after?.fatigue)||
  !Number.isInteger(q.fatigueBefore)||q.fatigueBefore<0||
  q.fatigueBefore>100||
  q.fatigueBefore!==job.after.fatigue||
  q.impact!==safetyEffect(job)||
  q.incidentType!==safetyClass(job)||
  e.incidentType!==q.incidentType||
  q.fatigueAfter!==clamp(q.fatigueBefore+q.impact)||
  q.statusBefore!=='active'||
  q.statusAfter!==(q.impact>0&&q.fatigueAfter>=80?'recovering':'active')||
  q.acceptedOfferHash!==null&&
   !(p.career?.workOffers||[]).some(o=>
     o.sourceHash===q.acceptedOfferHash&&
     o.accepted&&o.dutyId===job.task?.authoredDutyId&&
     o.id===job.task?.activeOfferId&&o.risk===e.hazard&&
     o.attemptedWork.some(a=>a.hash===q.workHash))||
  q.acceptedOfferHash===null&&job.task?.activeOfferId!==undefined)
  return false;
 return true;
}
function observeWorkplaceSafety(w,p,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
  Object.keys(params).some(k=>
   !['id','workHash','hazard','witness','day'].includes(k)))
  throw Error('A risk event cannot be ordered with a chosen injury, medical result or worker penalty');
 const {id,workHash,hazard,witness,day}=params;
 const c=ensure(p),r=c.workReceipts.find(x=>x.sourceHash===workHash),
  job=r?.source,reg=Atlas.R[p.regionId];
 const presence=require('./emergent-people').presence;
 const sh=presence(w,p.actorId,p.shift?.location,day);
 const o=job?.task?.activeOfferId&&c.workOffers?.find(x=>x.id===job.task.activeOfferId);
 if(!sh||!reg||p.status!=='active'||reg.id!==job?.regionId||
  !Number.isInteger(day)||day!==w?.lastTickDay||job.day!==day||
  !r||r.sourceHash!==hash(r.source)||
  !Array.isArray(reg.dangers)||!reg.dangers.includes(hazard)||
  (o&&(!o.accepted||o.status!=='accepted'||o.risk!==hazard||
    !o.attemptedWork.some(a=>a.hash===workHash)))||
  (job.task?.activeOfferId&&!o)||
  p.fatigue!==job.after?.fatigue||
  (c.safetyIncidents||[]).some(x=>x.workHash===workHash)||
  typeof witness!=='string'||witness.trim().length<35||
  witness.length>520)
  throw Error('A real present worker, original work outcome, independently witnessed regional hazard and current fatigue are required');
 const before=p.fatigue,impact=safetyEffect(job),
  after=clamp(before+impact),
  kind=safetyClass(job),
  next=impact>0&&after>=80?'recovering':'active';
 const source={origin:SAFETY,id,personId:p.id,
  personOriginHash:p.originHash,workHash,
  work:structuredClone(job),regionId:reg.id,day,hazard,
  witness,actualSite:sh.location,shiftHash:sh.hash,
  acceptedOfferHash:o?.sourceHash||null,
  fatigueBefore:before,fatigueAfter:after,impact,
  incidentType:kind,statusBefore:p.status,statusAfter:next};
 const e={id,origin:SAFETY,workHash,hazard,regionId:reg.id,day,
  incidentType:kind,source,sourceHash:hash(source)};
 if(!verifySafetyIncident(p,e))
  throw Error('A recorded workplace aftermath must have a genuine physical source');
 const preview=structuredClone(p);
 preview.status=next;preview.fatigue=after;
 preview.career.safetyIncidents||=[];
 preview.career.safetyIncidents.push(structuredClone(e));
 if(!verify(preview))
  throw Error('The source-confirmed work safety consequence cannot be safely committed');
 p.status=next;p.fatigue=after;
 c.safetyIncidents||=[];
 c.safetyIncidents.push(e);
 if(next==='recovering')p.shift=null; // A person requiring rest cannot keep a work shift.
 return {id,incidentType:kind,originalWorkHash:workHash,
  changedFatigue:impact,currentFatigue:after,recovering:next==='recovering',
  noExtraWorkRoll:true,noArbitraryWound:true,noAutomaticClinicBill:true};
}
function workplaceSafetyStatus(p){
 if(!verify(p))throw Error('A corrupted worker cannot report historical work safety');
 return (p.career?.safetyIncidents||[]).map(x=>({
  id:x.id,day:x.day,hazard:x.hazard,regionId:x.regionId,
  observedType:x.incidentType,originalWorkHash:x.workHash,
  recordedFatigueImpact:x.source.impact,noInferredClinicalDiagnosis:true
 }));
}

function task(w,p,day=w.lastTickDay,visitorDuty=null,selectedDutyId=null){
 const workRegion=visitorDuty?.regionId||p.regionId,
  workPolity=Atlas.R[workRegion]?.polity,
  eco=w.ecosystems?.[workRegion],host=w.countries?.[workPolity],
  region=Atlas.R[workRegion];
 if(!eco||!host||!region||region.polity!==workPolity||
  ![eco.quality,eco.pressure,eco.water,eco.forage,host.stability,
   host.prosperity].every(Number.isFinite))
  throw Error('An independently lived profession requires actual current local conditions');
 const need=p.birthSource.need;
 // General functional job patterns adapt to what is *actually happening*
 // instead of assuming a fixed preauthored profession directory.
 const available=need==='habitat-care'?[
   {method:'habitat-survey',domain:'ecology',goal:'record local damage'},
   {method:'habitat-repair',domain:'ecology',goal:'reduce local environmental pressure'},
   {method:'water-management',domain:'ecology',goal:'improve practical water care'}
  ]:need==='community-relief'?[
   {method:'supply-coordination',domain:'civic',goal:'organise fair local goods access'},
   {method:'public-repair',domain:'civic',goal:'repair useful common infrastructure'},
   {method:'dispute-mediation',domain:'civic',goal:'reduce a local community dispute'}
  ]:need==='local-provisioning'?[
   {method:'supply-survey',domain:'trade',goal:'locate workable regional goods'},
   {method:'route-planning',domain:'trade',goal:'improve practical supply routes'},
   {method:'storage-care',domain:'trade',goal:'reduce supply spoilage'}
  ]:[
   {method:'goods-craft',domain:'trade',goal:'make useful local trade goods'},
   {method:'tool-repair',domain:'trade',goal:'maintain working equipment'},
   {method:'market-service',domain:'trade',goal:'serve local trade fairly'}
  ];
 // The same independently chosen real work engine can develop any number
 // of locally established duties. A role's founding never forces the worker
 // to take it; existing work and rest remain available.
 const c=ensure(p);
 for(const duty of c.authoredDuties||[]){
  if(duty.status==='available'&&
    (duty.regionId===p.regionId||
     visitorDuty?.id===duty.id&&visitorDuty.regionId===duty.regionId)&&
    (duty.institutionId===null||
      w.institutions?.[duty.institutionId]?.status==='active'))
   {
    const valid=c.workOffers?.filter(a=>a.dutyId===duty.id&&
      a.status==='accepted'&&a.startDay<=day&&a.endDay>=day);
    const active=valid?.at(-1);
    available.push({method:duty.method,goal:duty.goal,
      domain:duty.domain,effect:duty.effect,authoredDutyId:duty.id,
      ...(active?{activeOfferId:active.id}:{})});
   }
 }
 // A newly witnessed person cannot be assigned the original procedural
 // trade template merely because their actual profession is unfamiliar.
 // Only duties independently established in their own source are playable.
 const credible=selectedDutyId!==null?
  available.filter(d=>d.authoredDutyId===selectedDutyId):
  visitorDuty?
   available.filter(d=>d.authoredDutyId===visitorDuty.id):
  p.origin==='gm-witnessed-lived-person-v1'?
   available.filter(d=>d.authoredDutyId):available;
 if(!credible.length||visitorDuty&&credible.length!==1||
  selectedDutyId!==null&&credible.length!==1)
  throw Error('Only the exact originally agreed, source-verified independent visitor trade duty can be attempted');
 // Ordinary independent local duties still use their own task-selection RNG.
 // A separately ACCEPTED visitor agreement already names its exact task;
 // only an actual independent work choice and genuine d20 remain.
 const work=selectedDutyId!==null||visitorDuty?credible[0]:
  credible[Math.floor(draw(p)*credible.length)];
 const pressure=eco.pressure>69?3:eco.quality<38?2:0,
  scarcity=eco.water<40||eco.forage<40?2:0,
  instability=host.stability<40?2:0;
 return {...work,regionId:workRegion,polity:workPolity,
  localGood:region.goods[0],
  context:{quality:eco.quality,pressure:eco.pressure,
   water:eco.water,forage:eco.forage,stability:host.stability,
   prosperity:host.prosperity},
  difficulty:12+pressure+scarcity+instability};
}

/**
 * Current ordinary professional work capability, from the ORIGINAL
 * individually earned career owner. This is not a universal NPC skill,
 * a spellcasting modifier, a combatant, an invitation or proof of presence.
 * The actual job DC, individual decision, local conditions, innovation and
 * peer help remain with work(); this pure read never draws RNG or ticks time.
 */
function baseWorkReadiness(p,c){
 const aptitudeAdjustment=Math.floor((c.aptitude-5)/2),
  fatiguePenalty=p.fatigue>70?3:p.fatigue>45?1:0;
 return {earnedCompetenceRank:c.competenceRank,
  aptitudeAdjustment,fatiguePenalty,
  unassistedModifier:c.competenceRank*2+aptitudeAdjustment-fatiguePenalty};
}
function currentCapability(p){
 if(!p||!verify(p))
  throw Error('Cannot inspect current work ability without original career verification');
 if(!p.career)return null;
 const c=p.career,base=baseWorkReadiness(p,c),
  demonstratedMethods=Object.entries(c.demonstratedMethods).map(([method,count])=>({
   method,lifetimeRecordedSuccesses:count,
   recentVerifiedWork:c.workReceipts
    .filter(r=>r.source.task.method===method&&r.source.outcome.success)
    .map(r=>({day:r.source.day,receiptHash:r.sourceHash,
     degree:r.source.outcome.degree}))
  }));
 return {origin:'original-earned-professional-readiness-v1',
  owner:'world/person-careers.js',actorId:p.actorId,
  ...base,attemptedWork:c.workCount,successfulWork:c.successes,
  demonstratedMethods,
  currentFatigue:p.fatigue,independentWorkerStatus:p.status,
  presentlyWilling:null,locallyPresent:null,
  equipmentBonuses:null,injuryAdjustment:null,
  otherTaskBonusesNotApplied:true,originalDCNotPredetermined:true,
  noRollOccurred:true,noTimeOrResourcesSpent:true,
  noCultivationOrCombatPowerAward:true};
}

function work(w,p,day,context='independent-duty',assistance=null,visitorService=null,selectedDutyId=null){
 if(p.status==='recovering')throw Error('A recovering worker cannot be compelled into another work check');
 if(!Number.isInteger(day)||day<0||
   !['independent-duty','locally-witnessed-duty','locally-assisted-duty',
     'independent-visitor-merchant-service'].includes(context))
  throw Error('Independent real work requires an actual witnessed or world source');
 const visiting=context==='independent-visitor-merchant-service';
 if(visiting!==!!visitorService)
  throw Error('A visitor work check requires its exact separately accepted original merchant and physical visitor source');
 let visitorDuty=null,visitorProof=null;
 if(visiting){
  const s=visitorService.world,merchant=w?.localProvisioner,
   sourceMinute=s?.world?.minutes,
   q=merchant?.serviceTerms?.find(x=>
    x.id===visitorService.agreementId&&x.workerId===p.id&&
    x.accepted&&x.settlement===null),
   d=p.career?.authoredDuties?.find(x=>x.id===q?.source?.dutyId),
   Visit=require('../rules/independent-sapient-terrestrial-journey'),
   pos=Visit.position(p,sourceMinute);
  if(!s||require('./simulation').peek(s)!==w||
   w.emergentPeople?.people?.[p.id]!==p||
   !Visit.verify(s,p)||!q||!d||d.status!=='available'||
   d.source?.visitorSite!=='crossing'||
   d.source.visitorArrivalSeal!==pos?.sourceHash||
   !pos?.arrived||pos.location!=='crossing'||
   q.source.dutySourceHash!==d.sourceHash||
   q.source.workMethod!==d.method||d.domain!=='trade'||
   d.regionId!=='morrowfen_basin'||
   !Number.isInteger(sourceMinute)||Math.floor(sourceMinute/1440)!==day||
   day<w.lastTickDay||day>=w.lastTickDay+6||
   day<q.source.day||day>q.source.throughDay||
   sourceMinute%1440<8*60||sourceMinute%1440>=18*60||
   !require('./emergent-people').presence(w,p.actorId,'crossing',day,
     sourceMinute%1440)||
   (q.visitorAttempts||[]).some(x=>x.source.day===day)||
   require('../rules/unified').currentNpcWoundCondition(s,p.actorId)?.
    workAndOrdinaryPracticeBlocked)
   throw Error('Independent market service needs a presently fit visitor, accepted real work terms, original market hours and one original service check per day');
  visitorDuty=d;
  visitorProof={agreementId:q.id,agreementHash:q.sourceHash,
   dutyHash:d.sourceHash,actorId:p.actorId,
   site:'crossing',arrivalSeal:pos.sourceHash,minute:sourceMinute};
 }
 const assisted=context==='locally-assisted-duty';
 if((selectedDutyId!==null&&
   (!assisted||typeof selectedDutyId!=='string'||
    !/^[a-z][a-z0-9_-]{3,60}$/.test(selectedDutyId)))||
  (!assisted&&assistance!==null)||
    (assisted&&(!assistance||typeof assistance.skill!=='string'||
    !/^[a-zA-Z][a-zA-Z0-9_-]{2,49}$/.test(assistance.skill)||
     !['success','strong','exceptional','setback','failure','severe failure'].includes(assistance.degree)||
     typeof assistance.success!=='boolean'||
     assistance.success!==['success','strong','exceptional'].includes(assistance.degree)||
     typeof assistance.rollEventHash!=='string'||!/^[a-f0-9]{64}$/.test(assistance.rollEventHash))))
  throw Error('Cooperative work needs an actual separately resolved and witnessed player skill check');
 const support=assisted&&assistance.success?
   (['strong','exceptional'].includes(assistance.degree)?2:1):0;
 const c=ensure(p),job=task(w,p,day,visitorDuty,selectedDutyId),
  innovation=require('./independent-innovations').workBonus(w,p,job.method),
  local=w.ecosystems[job.regionId],
  polity=w.countries[job.polity],
  originalSkill=c.competenceRank,
  supportFromPeer=(c.peerGuidance||[]).slice().reverse().find(e=>
   e.accepted&&e.status==='accepted'&&
   e.method===job.method&&e.day<=day&&day<=e.source.validThroughDay),
  peerBonus=supportFromPeer?1:0,
  dc=job.difficulty+Math.floor(originalSkill/2),
  modifier=baseWorkReadiness(p,c).unassistedModifier+
   support+innovation.bonus+peerBonus,
  roll=1+Math.floor(draw(p)*20),
  total=roll+modifier+(roll===20?5:roll===1?-5:0),
  margin=total-dc,
  degree=margin>=10?'exceptional':margin>=5?'strong':
   margin>=0?'success':margin>=-5?'setback':'failure',
  success=margin>=0,
  // Harder genuine work teaches more; gifted individuals can make
  // exceptional progress in one accomplishment. None is tied to a day count.
  challengeFactor=job.difficulty>=18?2:1,
  giftFactor=c.aptitude>=9?3:c.aptitude>=7?2:1,
  earned=success?(degree==='exceptional'?7:degree==='strong'?4:2)*
   giftFactor*challengeFactor:0;
 const original={quality:local.quality,pressure:local.pressure,
  stability:polity.stability,funds:p.funds,fatigue:p.fatigue};
 if(success){
  p.funds=clamp(p.funds+(job.domain==='trade'?2:1));
  if(job.domain==='ecology'){
   if((job.effect||job.method)==='habitat-repair')
    local.pressure=clamp(local.pressure-1);
   else if((job.effect||job.method)==='water-management')
    local.quality=clamp(local.quality+1);
  }else if(job.domain==='civic')
   polity.stability=clamp(polity.stability+1);
  p.fatigue=clamp(p.fatigue+4);
 }else{
  p.fatigue=clamp(p.fatigue+3);
  if(job.domain==='trade')p.funds=clamp(p.funds-1);
 }
 c.workCount++;
 if(success){
  c.successes++;
  c.skillPoints+=earned;
  c.qualityPoints+=margin>=10?3:margin>=5?2:1;
  c.demonstratedMethods[job.method]=(c.demonstratedMethods[job.method]||0)+1;
 }
 const receiptSource={origin:WORK,personId:p.id,personOriginHash:p.originHash,
  day,context,regionId:job.regionId,profession:p.profession,task:job,
  ...(visitorProof?{visitorService:visitorProof}:{}),
  ...(innovation.methodId?{appliedLimitedMethodId:innovation.methodId,
   independentlyTestedMethodBonus:innovation.bonus}:{}),
  ...(supportFromPeer?{peerGuidanceHash:supportFromPeer.sourceHash,
   peerGuidanceBonus:peerBonus}:{}),
  ...(assisted?{assistance:{skill:assistance.skill,checkEventHash:assistance.rollEventHash,
   success:assistance.success,degree:assistance.degree,support}}:{}),
  before:original,roll,modifier,dc,total,margin,
  outcome:{success,degree,earned},
  after:{quality:local.quality,pressure:local.pressure,
   stability:polity.stability,funds:p.funds,fatigue:p.fatigue}};
 const receipt={origin:WORK,source:receiptSource,sourceHash:hash(receiptSource)};
 if(supportFromPeer){
  supportFromPeer.status='used';
  supportFromPeer.used={source:structuredClone(receiptSource),hash:receipt.sourceHash};
 }
 c.workReceipts.push(receipt);
 if(job.authoredDutyId){
  const selected=c.authoredDuties.find(d=>d.id===job.authoredDutyId);
  if(!selected||!verifyDuty(p,selected))
   throw Error('Source-authored work must still belong to the real worker');
  selected.workProofHashes.push(receipt.sourceHash);
  if(job.activeOfferId){
   const accepted=c.workOffers?.find(a=>a.id===job.activeOfferId&&
    a.dutyId===job.authoredDutyId&&a.status==='accepted'&&
    a.startDay<=day&&a.endDay>=day);
   if(!accepted)throw Error('An ended or invalid offer cannot claim contracted work');
   accepted.attemptedWork.push({hash:receipt.sourceHash,
    source:structuredClone(receipt.source)});
  }
 }
 if(c.workReceipts.length>24)c.workReceipts.shift();
 const methods=Object.keys(c.demonstratedMethods).length;
 while(c.competenceRank<5&&c.skillPoints>=THRESHOLDS[c.competenceRank+1]){
  const next=c.competenceRank+1;
  // Expert, Master and Grandmaster accomplishments need distinctive
  // *demonstrated* breadth and quality. No age, sixday-count or profession
  // title guarantees qualification, and arbitrary repeated low tasks fail.
  const qualityGate=next<=2||
   (next===3&&methods>=2&&c.qualityPoints>=12)||
   (next===4&&methods>=3&&['strong','exceptional'].includes(degree))||
   (next===5&&methods>=3&&degree==='exceptional');
  if(!qualityGate)break;
  c.competenceRank=next;
  c.promotions.push({rank:next,receiptHash:receipt.sourceHash,
   method:job.method,degree,provedCompetence:true,
   noFormalLicence:true,noMagicSystemUnlock:true});
 }
 if(!verify(p))throw Error('An independent work outcome failed source-proven rank verification');
 return {personId:p.id,day,context,receiptHash:receipt.sourceHash,
  taskMethod:job.method,goal:job.goal,domain:job.domain,
  success,degree,earnedPractice:earned,observedChange:{
   environmental:original.quality!==local.quality||
    original.pressure!==local.pressure,
   civic:original.stability!==polity.stability,
   trade:original.funds!==p.funds},
  privateCompetenceRank:c.competenceRank,
  ...(assisted?{assistanceBonus:support}:{}),
  ...(supportFromPeer?{oneOriginalWorkCheckPeerSupport:peerBonus}:{}),
  noTechniqueOrSpellLearned:true,noContractOrGuildRank:true};
}
// Reusable original-work evidence: medical care, agriculture, engineering,
// ecological observation, craft and future GM-authored professional methods
// use ONE competence reader. Its evidence is from the existing career owner,
// not from a job title, GM preference, invented licence or NPC personality.
// This is an inspection, NEVER a test roll or source of patient treatment.
function methodEvidence(p,{method,domain=null,day,
 authoredOnly=false,effectMustBeNull=false}={}){
 if(!Number.isInteger(day)||day<0||!verify(p))
  throw Error('Actual person, original verified work and source world day required');
 if(!METHOD.test(method||'')||
  (domain!==null&&!METHOD.test(domain))||
  typeof authoredOnly!=='boolean'||typeof effectMustBeNull!=='boolean')
  throw Error('Original career evidence needs one genuine open method and optional source domain');
 const c=p.career,duties=c?.authoredDuties||[],
  matched=duties.filter(d=>d.method===method&&
   (domain===null||d.domain===domain)&&
   (!effectMustBeNull||d.effect===null)),
  valid=(q,seal)=>{
   if(!q||q.origin!==WORK||q.personId!==p.id||
    q.personOriginHash!==p.originHash||
    q.task?.method!==method||
    (domain!==null&&q.task.domain!==domain)||
    q.outcome?.success!==true||!Number.isInteger(q.day)||
    q.day>day||seal!==hash(q))return false;
   const dutyId=q.task.authoredDutyId;
   if(dutyId===undefined)return !authoredOnly&&!effectMustBeNull;
   const d=matched.find(x=>x.id===dutyId);
   return !!(d&&d.workProofHashes.includes(seal)&&
    d.domain===q.task.domain&&d.method===q.task.method&&
    d.effect===q.task.effect);
  },
  recent=(c?.workReceipts||[]).filter(r=>
   r?.sourceHash===hash(r.source)&&valid(r.source,r.sourceHash)),
  historical=(c?.attestations||[]).filter(a=>
   a.method===method&&a.issuedDay<=day&&
   a.sourceHash===hash(a.source)&&
   a.source.workHash===hash(a.source.work)&&
   valid(a.source.work,a.source.workHash)),
  current=historical.filter(a=>a.status==='issued'&&
   (a.expiresDay===null||day<=a.expiresDay)),
  proofs=[...new Set([
   ...recent.map(r=>r.sourceHash),
   ...historical.map(a=>a.source.workHash)])],
  demonstrated=proofs.length>0&&
   (c?.demonstratedMethods?.[method]||0)>=proofs.length;
 return {privateToGM:true,actorId:p.actorId,method,domain,
  existingOriginalCareerRank:c?.competenceRank??null,
  actualSuccessReceipts:proofs,
  demonstratedOriginalPractice:demonstrated,
  currentlyScopedAttestations:current.map(a=>({
   id:a.id,issuerId:a.issuerId,originalScope:a.scope,
   sourceHash:a.sourceHash,earnedSuccessfulWorkHash:a.source.workHash,
   expiresDay:a.expiresDay})),
  independentlyAttestedPractice:demonstrated&&current.length>0,
  noBlanketLicenceCertificationOrMedicalAuthority:true,
  noAutomaticActionConsentCureOrTechnique:true,
  noPrestigeTitleAptitudeOrRankSubstitution:true};
}
// Method-by-method professional scope is general to EVERY profession.
// Exact signed successful work and a current same-method attestation can
// support a specific offered procedure; neither job title nor a different
// method (e.g. non-contact observation vs invasive care) can substitute.
// The original attestation is evidence of its stated scope, NOT a legal
// licence, blanket authority, permission, guaranteed success or a cure.
// Actual competency within that evidence remains a contextual GM judgment;
// an effect still needs its own original mechanical source and prerequisites.
function scopedMethodEvidence(p,{method,domain,day,attestationId=null}={}){
 if(domain===undefined||domain===null||
  (attestationId!==null&&
   (typeof attestationId!=='string'||!/^[a-z][a-z0-9_-]{5,69}$/.test(attestationId))))
  throw Error('Original method-scoped professional evidence needs one actual domain and optional signed attestation');
 const proof=methodEvidence(p,{method,domain,day,authoredOnly:true});
 const raw=attestationId===null?null:
  (p.career?.attestations||[]).find(a=>a.id===attestationId)||null,
  historical=proof.currentlyScopedAttestations.find(a=>a.id===attestationId)||null,
  match=raw&&historical?{...historical,issuedDay:raw.issuedDay}:null;
 return {...proof,requestedAttestationId:attestationId,
  originalAttestation:match,
  demonstratedExactMethod:proof.demonstratedOriginalPractice,
  independentlyAttestedExactMethod:!!match&&proof.demonstratedOriginalPractice,
  noUnobservedProcedureCompetenceGranted:true,
  noImpliedLegalLicenceOrPatientConsent:true,
  noClinicalEffectWithoutOriginalRule:true};
}

// Compatibility-only reader for earlier isolated P4 source test records.
// Future gameplay must use general methodEvidence, not a special wildlife
// dialogue/clinician workflow. A historical signed record must remain replayable.
const WILD_PATIENT_FIELD_METHOD='wildlife-triage';
function wildPatientFieldPractice(p,{day}={}){
 const general=methodEvidence(p,{method:WILD_PATIENT_FIELD_METHOD,
  domain:'medical',day,authoredOnly:true,effectMustBeNull:true});
 return {privateToGM:true,actorId:p.actorId,method:general.method,
  existingOriginalCareerRank:general.existingOriginalCareerRank,
  actualSuccessReceipts:general.actualSuccessReceipts,
  currentlyScopedAttestations:general.currentlyScopedAttestations,
  provenNoncontactWildlifeFieldPractice:general.demonstratedOriginalPractice,
  independentlyAttestedPractice:general.independentlyAttestedPractice,
  noEmergencyVeterinaryLicenceFromOrdinaryWork:true,
  noWildBeastTreatmentOrTransportCompetenceInferred:true,
  noAppearanceProfessionAptitudeOrRankShortcut:true};
}

function publicWitness(x){
 return {day:x.day,work:x.taskMethod,goal:x.goal,
  visibleOutcome:x.success?x.degree+' practical result':
   'The task did not achieve its intended effect',
  reportedEffects:x.observedChange,
  noInferredFormalRank:true,noInferredMagicOrFamilyKnowledge:true};
}
module.exports={ORIGIN,WORK,VERSION,TITLES,THRESHOLDS,DUTY,ATTEST,WORK_OFFER,GM_PROFESSIONAL_WORK_RESPONSE,GM_PEER_LEARNER_RESPONSE,GM_PEER_TEACHER_RESPONSE,WILD_PATIENT_FIELD_METHOD,wildPatientFieldPractice,methodEvidence,scopedMethodEvidence,ensure,verify,work,currentCapability,authorDuty,retireDuty,authoredDutyStatus,issueAttestation,revokeAttestation,attestationStatus,offerDuty,endWorkOffer,workOfferStatus,observePeerGuidance,peerGuidanceStatus,civicGuidance,retainCivicGuidance,mentorshipEvidence,affiliatedContext,affiliatedGuidanceEvidence,
 payVerifiedTradeWork,verifyLocalTradePayments,tradePaymentStatus,
 SAFETY,observeWorkplaceSafety,workplaceSafetyStatus,
 publicWitness,_debug:{draw,hash,innate,task,initial,bilateralPeerChoice}};
