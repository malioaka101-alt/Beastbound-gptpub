'use strict';
// #189 isolated v2: an actually witnessed institutional offer and a genuine
// original teaching opportunity are NOT additional NPC willingness dice.
// Both actors remain autonomous; original career evidence, bodily condition,
// safety, historical source receipts and later practical work stay separate.
const test=require('node:test'),A=require('node:assert/strict'),
 N=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Career=require('../world/person-careers'),
 Realm=require('../world/simulation'),
 Core=require('../rules/core'),
 G=require('../world/emergent-groups'),
 Invitations=require('../rules/group-invitations'),
 GroupRules=require('../rules/emergent-groups'),
 Civic=require('../rules/world-practice'),
 Atlas=require('../world/atlas'),
 Engine=require('../engine');
const sceneText='Marra Finch and Orlen Reed are both independently present at the forest field record table, carefully working on their individual practical notes.';
function prepared(seed){
 const s=N.createIsolatedCandidate({seed,
  slug:'rework_189_source_professions_'+seed,
  mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
 Opening.apply(s,{locationId:'forest',scene:sceneText,
  focus:'Ordinary independent professions and source-grounded optional cooperation',
  weather:'Dry morning light',hour:9,minute:0});
 const found=['Marra Finch','Orlen Reed'].map(name=>People.registerGM(s,{
  name,profession:'Ordinary forest observations and materials worker',
  purpose:'Record real practical observations and remain free to choose whether to undertake specific work or teach an existing method.',
  personality:'Methodical and independent, cautious about unfamiliar obligations or promises.',
  background:'An established ordinary worker whose practical choices and experience must remain individually verified.',
  witness:sceneText}));
 const w=Realm.peek(s);
 return {s,w,ids:found.map(p=>p.npcId)};
}
function worker(w,id){const p=w.emergentPeople.people[id.slice('emergent:'.length)];A.ok(p);return p;}
test('real original institutional work offer records independently witnessed acceptance or refusal without another worker die or invented employment',()=>{
 const {s,w,ids}=prepared(985410),day=0,
  playerRng=s.rngState,originalMinutes=s.world.minutes;
 const replies=[];
 for(let i=0;i<2;i++){
  const p=worker(w,ids[i]),decision=i===0?'accepted':'declined',
   official=Object.values(w.notables||{}).find(x=>
    x.polity===p.polity&&w.institutions[x.institution]?.status==='active');
  A.ok(official,'An actual institution and its source-owned official are required');
  const dutyId='original_optional_field_duty_'+i,
   offerId='original_optional_field_offer_'+i,
   risk=Atlas.R[p.regionId].dangers[0],
   scope='An ordinary time-limited local field observation task, subject to a specific independent worker choice',
   plan='The worker may stop this task when a specific physical hazard is observed and report their condition.';
  Career.authorDuty(w,p,{
   id:dutyId,role:'Local materials and recorded field observation worker',
   method:'forest-record-survey',domain:'trade',
   institutionId:official.institution,day,
   goal:'Describe the existing local forest observation record using real fieldwork without inventing a result',
   witness:'A real independently present institutional officer describes an existing bounded practical opportunity.'});
  Core.event(s,'story',
   'An actual institution official discusses the optional recorded field duty with '+p.name+' without promising employment or payment.',{
    origin:'gm-witnessed-current-institutional-work-offer-v2',
    actorId:p.actorId,offerId,dutyId,officerId:official.id,
    endDay:day+5,risk,safetyPlan:plan,agreedScope:scope,
    location:s.world.location});
  const issuer=structuredClone(s.log.at(-1)),witnessIndex=s.log.length-1;
  Core.event(s,'story',
   p.name+' independently '+(decision==='accepted'?
    'accepts the limited task only under the stated risk and safety conditions, without a promised wage.':
    'declines the optional task while retaining existing profession and rights.'),{
     origin:Career.GM_PROFESSIONAL_WORK_RESPONSE,
     actorId:p.actorId,personOriginHash:p.originHash,
     offerId,dutyId,issuerId:official.institution,
     issuerEventHash:Career._debug.hash(issuer),
     location:s.world.location,worldMinute:s.world.minutes,
     decision,independentlyResponded:true,
     notCompelledByPlayerOrEngine:true,noEngineWillingnessRoll:true});
  const reply=structuredClone(s.log.at(-1)),
   workerWitnessIndex=s.log.length-1,
   beforeRng=p.rngState,workCount=p.career.workCount,
   params={id:offerId,dutyId,issuerId:official.institution,
    witnessId:official.id,startDay:day,endDay:day+5,
    risk,safetyPlan:plan,agreedScope:scope,
    issuerOfferWitness:issuer.text,
    originalIssuerOffer:issuer,originalWorkerResponse:reply,
    originalWorldMinute:s.world.minutes};
  A.throws(()=>Career.offerDuty(w,p,{...params,workerAccepted:true}),
   /cannot be assigned|chosen acceptance|salary/);
  A.equal(p.rngState,beforeRng);
  const result=Career.offerDuty(w,p,params);
  A.equal(result.accepted,decision==='accepted');
  A.equal(result.noPromisedWage,true);
  A.equal(p.rngState,beforeRng);
  A.equal(p.career.workCount,workCount);
  A.equal(Career.verify(p),true);
  A.equal(p.career.workOffers[0].source.workerDraw,null);
  A.equal(p.career.workOffers[0].source.willingness,null);
  A.equal(p.career.workOffers[0].source.originalGmWorkerResponseHash,
   Career._debug.hash(reply));
  A.throws(()=>Career.offerDuty(w,p,params),/distinct day|autonomous locally eligible worker/);
  replies.push({p,decision,witnessIndex,workerWitnessIndex});
 }
 A.equal(s.rngState,playerRng);
 A.equal(s.world.minutes,originalMinutes);
 const refusal=replies[1].p,forged=structuredClone(refusal);
 forged.career.workOffers[0].source.originalGmWorkerResponse.details.decision='accepted';
 A.equal(Career.verify(forged),false,
  'A signed refusal cannot be relabelled as institutional employment');
 const rewrittenSafety=structuredClone(replies[0].p);
 rewrittenSafety.career.workOffers[0].source.originalGmIssuerOffer.details.risk=
  'another-hazard-never-agreed';
 A.equal(Career.verify(rewrittenSafety),false,
  'An exact original risk and its real safety plan cannot be rewritten under an accepted source');
 const legitimate=replies[0].p;
 A.throws(()=>Civic.recognisedOffer(s,{
  actorId:legitimate.actorId,
  witnessIndex:replies[0].witnessIndex,
  workerWitnessIndex:replies[0].workerWitnessIndex}),
 /recognised work|current co-present officer|matching local duty/,
 'An ordinary witnessed local offer must not become a fabricated publicly recognised professional report');
 A.throws(()=>Engine.exportGame(s),/Unsupported mechanics version|migration/,
  'Candidate source receipts cannot be released as live v1 campaign saves');
});
function groupMembers(s,ids){
 const f=GroupRules.form(s,{
  name:'Genuine Morrowfen Forest Field Note Circle',
  kind:'informal voluntary practical research association',
  purpose:'Share observed, original field methods while preserving each independent worker’s decision about every separate request.'});
 const proposal='Would you freely join a local ordinary record-sharing group without giving up any rights to decline separate teaching or work?';
 for(const id of ids){
  const w=Realm.peek(s),e=G.lookup(w,f.id),p=worker(w,id),
   present=Presence.resolve(w,id,s.world.location,0,s.world.minutes%1440);
  A.ok(present?.presence);
  Core.event(s,'story',p.name+' independently accepts voluntary membership, without promising to teach, work, or surrender private information.',{
   origin:Invitations.GM_INVITATION_RESPONSE,groupId:f.id,
   groupOriginHash:e.originHash,actorId:id,npcId:id,
   proposal,decision:'accepted',location:s.world.location,
   worldMinute:s.world.minutes,originalShiftHash:present.presence.hash,
   independentlyResponded:true,notCompelledByPlayerOrEngine:true,
   noEngineConsentOrWillingnessRoll:true});
  const result=Invitations.invitation(s,{
   groupId:f.id,npcId:id,proposal,witnessIndex:s.log.length-1});
  A.equal(result.joined,true);
 }
 A.equal(G.validate(G.lookup(Realm.peek(s),f.id),Realm.peek(s)),true);
 return f.id;
}
function peerChoice(s,{learner,teacher,groupId,method,refusal=false,guideId}){
 const id=guideId;
 Core.event(s,'story',
  learner.name+' and '+teacher.name+' independently witness a possible shared-group explanation of existing original field records without any guaranteed learning or restricted method.',{
   origin:'gm-witnessed-voluntary-affiliated-peer-guidance-v1',
   actorId:learner.actorId,teacherId:teacher.actorId,
   location:s.world.location,voluntaryLearningOpportunity:true,
   unrestrictedMethodOnly:true,method,guidanceId:id,
   affiliationKind:'group',affiliationId:groupId});
 const opportunity=structuredClone(s.log.at(-1)),offerIndex=s.log.length-1;
 const response=(person,source,decision)=>{
  Core.event(s,'story',person.name+' independently '+(decision==='accepted'?
   'accepts the bounded opportunity to participate in ordinary peer guidance without a guaranteed result.':
   'declines this particular optional professional learning arrangement.'),{
   origin:source,actorId:person.actorId,
   learnerId:learner.actorId,teacherId:teacher.actorId,
   guidanceId:id,method,location:s.world.location,
   worldMinute:s.world.minutes,
   opportunityHash:Career._debug.hash(opportunity),
   decision,independentlyResponded:true,
   notCompelledByPlayerOrEngine:true,noEngineWillingnessRoll:true});
  return {index:s.log.length-1,event:structuredClone(s.log.at(-1))};
 };
 const l=response(learner,Career.GM_PEER_LEARNER_RESPONSE,
  refusal?'declined':'accepted');
 const t=refusal?null:response(teacher,Career.GM_PEER_TEACHER_RESPONSE,'accepted');
 const args={actorId:learner.actorId,teacherId:teacher.actorId,
  witnessIndex:offerIndex,learnerWitnessIndex:l.index,
  ...(t?{teacherWitnessIndex:t.index}:{})};
 return {...args,originalOpportunity:opportunity,originalLearner:l.event,
  originalTeacher:t?.event??null};
}
function peerAction(x){
 return {actorId:x.actorId,teacherId:x.teacherId,
  witnessIndex:x.witnessIndex,
  learnerWitnessIndex:x.learnerWitnessIndex,
  ...(x.teacherWitnessIndex===undefined?{}:
   {teacherWitnessIndex:x.teacherWitnessIndex})};
}
test('same original earned method, real group affiliation, separate learner and mentor choices: source-verified guidance only, no free practice',()=>{
 const {s,ids}=prepared(985411),groupId=groupMembers(s,ids),
  w=Realm.peek(s),learner=worker(w,ids[0]),teacher=worker(w,ids[1]),
  day=0,method='forest-record-survey';
 Career.authorDuty(w,teacher,{
  id:'original_evidenced_peer_survey',role:'Original practical forest record and field survey worker',
  method,domain:'ecology',institutionId:null,day,
  goal:'Prepare verified observations of existing forest ground conditions using an ordinary practical field survey',
  witness:'An actually present independent forest worker has an existing practical duty with limited original scope.'});
 let documented=false;
 for(let n=0;n<14&&!documented;n++){
  Career.work(w,teacher,day);
  documented=!!teacher.career.workReceipts.find(x=>
   x.source?.task?.method===method&&x.source?.outcome?.success);
 }
 A.equal(documented,true,'The teacher must first earn the actual original method');
 A.equal(Career.verify(teacher),true);
 const beforeMinute=s.world.minutes,playerRng=s.rngState,
  beforeLearnerRng=learner.rngState,beforeTeacherRng=teacher.rngState,
  beforeSkill=learner.career.skillPoints,beforeWork=learner.career.workCount,
  beforeLearnerFatigue=learner.fatigue,beforeTeacherFatigue=teacher.fatigue;
 const agreement=peerChoice(s,{learner,teacher,groupId,method,
  guideId:'real_general_peer_guidance_v2_01'});
 const result=Civic.affiliatedGuidance(s,peerAction(agreement));
 A.equal(result.accepted,true);
 A.equal(result.noGuaranteedLearning,true);
 A.equal(result.noRankOrSpellGranted,true);
 const cur=Realm.peek(s),l=worker(cur,ids[0]),t=worker(cur,ids[1]);
 A.equal(Career.verify(l),true);
 A.equal(Career.verify(t),true);
 A.equal(l.rngState,beforeLearnerRng);
 A.equal(t.rngState,beforeTeacherRng);
 A.equal(l.career.workCount,beforeWork);
 A.equal(l.career.skillPoints,beforeSkill);
 A.equal(l.fatigue,Math.min(100,beforeLearnerFatigue+2));
 A.equal(t.fatigue,Math.min(100,beforeTeacherFatigue+2));
 A.deepEqual(l.career.knownTechniques,[],
  'One actual accepted lesson cannot create a new supernatural technique');
 A.equal(s.rngState,playerRng);
 A.equal(s.world.minutes,beforeMinute);
 const record=l.career.peerGuidance.at(-1),q=record.source;
 A.equal(q.gmFirstPeerGuidance,true);
 A.equal(q.teacherChoice,null);
 A.equal(q.learnerChoice.draw,null);
 A.equal(q.willingness,null);
 A.equal(q.learnerChoice.accepted,true);
 A.equal(q.originalGmOpportunityHash,
  Career._debug.hash(agreement.originalOpportunity));
 A.equal(q.originalGmLearnerReplyHash,
  Career._debug.hash(agreement.originalLearner));
 A.equal(q.originalGmTeacherReplyHash,
  Career._debug.hash(agreement.originalTeacher));
 A.equal(Career.peerGuidanceStatus(l,{day})[0].status,'accepted');
 const after=JSON.stringify(s);
 A.throws(()=>Civic.affiliatedGuidance(s,peerAction(agreement)),
  /genuinely present|teachable|original|required/);
 A.equal(JSON.stringify(s),after,
  'The same personal agreement cannot grant another original teaching receipt');
 const fake=structuredClone(l);
 fake.career.peerGuidance[0].source.originalGmTeacherReply.details.decision='declined';
 A.equal(Career.verify(fake),false,'Rewriting the actual mentor answer must invalidate one-use guidance');
 const revisedOffer=structuredClone(l);
 revisedOffer.career.peerGuidance[0].source.originalGmOpportunityHash='0'.repeat(64);
 A.equal(Career.verify(revisedOffer),false,
  'A witnessed opportunity cannot be replaced after individual assent');
});
test('learner refusal is not a teacher refusal or an automatic teaching/skill result',()=>{
 const {s,ids}=prepared(985412),groupId=groupMembers(s,ids),
  w=Realm.peek(s),learner=worker(w,ids[0]),teacher=worker(w,ids[1]),
  day=0,method='forest-record-survey';
 Career.authorDuty(w,teacher,{
  id:'original_declined_peer_survey',role:'Original forest record survey worker',
  method,domain:'ecology',institutionId:null,day,
  goal:'Record genuine field observations from the forest without granting another person an automatic skill',
  witness:'A genuinely present independent forest worker maintains an authored, ordinary and source-grounded task.'});
 let documented=false;
 for(let n=0;n<14&&!documented;n++){
  Career.work(w,teacher,day);
  documented=teacher.career.workReceipts.some(x=>
   x.source?.task?.method===method&&x.source?.outcome?.success);
 }
 A.equal(documented,true);
 const beforeMinute=s.world.minutes,learnerRng=learner.rngState,
  teacherRng=teacher.rngState,skills=learner.career.skillPoints,
  fatigue=learner.fatigue;
 const refusal=peerChoice(s,{learner,teacher,groupId,method,
  refusal:true,guideId:'real_declined_peer_guidance_v2_01'});
 const result=Civic.affiliatedGuidance(s,peerAction(refusal));
 A.equal(result.accepted,false);
 const cur=Realm.peek(s),l=worker(cur,ids[0]),t=worker(cur,ids[1]);
 A.equal(l.rngState,learnerRng);
 A.equal(t.rngState,teacherRng);
 A.equal(l.fatigue,fatigue);
 A.equal(l.career.skillPoints,skills);
 A.equal(s.world.minutes,beforeMinute);
 A.equal(l.career.peerGuidance.at(-1).source.originalGmTeacherReply,null);
 A.equal(l.career.peerGuidance.at(-1).source.teacherChoice,null);
 A.equal(Career.verify(l),true);
 A.equal(Career.verify(t),true);
 A.equal(Career.peerGuidanceStatus(l,{day})[0].status,'declined');
 const tampered=structuredClone(l);
 tampered.career.peerGuidance.at(-1).source.originalGmLearnerReply.details.decision='accepted';
 A.equal(Career.verify(tampered),false);
});
