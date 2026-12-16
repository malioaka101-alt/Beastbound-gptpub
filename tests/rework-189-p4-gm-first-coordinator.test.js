'use strict';
// Candidate v2 GM-first: source-own one coordinator mandate, separate offer
// and recipient replies, and a single original voluntary group-task receipt.
// No public gameplay dispatcher, choice die, invented wages or work action.
const test=require('node:test'),A=require('node:assert/strict'),
 New=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 GroupRules=require('../rules/emergent-groups'),
 Invitations=require('../rules/group-invitations'),
 People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),
 Groups=require('../world/emergent-groups'),
 Agency=require('../world/group-member-agency'),
 World=require('../world/simulation'),Core=require('../rules/core'),
 Engine=require('../engine');

const task='Voluntarily inspect the existing river-level notebooks together and share only observed crossing data with neighbours, without promising success.';
const scope='Coordinate optional on-site river survey notes with independent fellow members, without compelling attendance or claiming control of their work.';

function make(mandateAnswer='accepted'){
 const s=New.createIsolatedCandidate({
  seed:984581,slug:'rework_189_original_coordinator_v2',
  mode:'guided',age:25,path:'undecided',startLocation:'crossing'}).state,
  scene='Nerra Reed and Pael Brook are both independently present at Morrowfen Crossing, checking public river-level notebooks together by the open table.';
 Opening.apply(s,{locationId:'crossing',scene,
  focus:'Independent local river observations and voluntary group discussion',
  weather:'Clear morning light',hour:9,minute:0});
 const people=['Nerra Reed','Pael Brook'].map(name=>People.registerGM(s,{
  name,profession:'Independent riverside observations worker',
  purpose:'Make practical, source-backed observations of the local river while remaining free to choose optional community participation.',
  personality:'Independent and thoughtful, willing to accept or refuse any local invitation.',
  background:'A local worker with practical notebooks, individual responsibility and no assumed appointment to any association.',
  witness:scene}));
 const formed=GroupRules.form(s,{
  name:'Morrowfen Open River Notes Circle',kind:'informal voluntary river observation association',
  purpose:'Share actually documented river observations while preserving independent personal participation and no compulsory work.'});
 const proposal='Would you join this ordinary river observation circle voluntarily, without giving up any independent decisions about future work?';
 const originals=[];
 for(const p of people){
  const w=World.peek(s),e=Groups.lookup(w,formed.id),day=Math.floor(s.world.minutes/1440),
   onSite=Presence.resolve(w,p.npcId,s.world.location,day,s.world.minutes%1440);
  A.ok(onSite);
  const before=s.world.minutes,rng=Agency.ensure(w).rngState;
  Core.event(s,'story',
   p.name+' independently accepts this informal invitation but retains the right to refuse all later work or appointments.',{
    origin:Invitations.GM_INVITATION_RESPONSE,
    groupId:e.id,groupOriginHash:e.originHash,
    actorId:p.npcId,npcId:p.npcId,proposal,decision:'accepted',
    location:s.world.location,worldMinute:s.world.minutes,
    originalShiftHash:onSite.presence?.hash??null,
    independentlyResponded:true,notCompelledByPlayerOrEngine:true,
    noEngineConsentOrWillingnessRoll:true});
  const answer=structuredClone(s.log.at(-1)),result=Invitations.invitation(s,{
   groupId:formed.id,npcId:p.npcId,proposal,witnessIndex:s.log.length-1});
  A.equal(result.joined,true);
  A.equal(result.minutes,0);
  A.equal(s.world.minutes,before);
  A.equal(Agency.ensure(World.peek(s)).rngState,rng);
  originals.push(answer);
 }
 const w=World.peek(s),e=Groups.lookup(w,formed.id),
  coordinator=people[0],member=e.additionalMembers.find(m=>m.actorId===coordinator.npcId),
  onSite=Presence.resolve(w,coordinator.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  day=Math.floor(s.world.minutes/1440),untilDay=day+6,
  firstRng=Agency.ensure(w).rngState;
 A.ok(member);
 Core.event(s,'story',
  coordinator.name+' independently accepts a limited, temporary organisational coordination responsibility but does not claim authority to compel any member.',{
  origin:Groups.GM_COORDINATION_RESPONSE,
  groupId:e.id,groupOriginHash:e.originHash,
  memberActorId:coordinator.npcId,memberConsentHash:member.hash,
  scope,untilDay,location:s.world.location,worldMinute:s.world.minutes,
  originalPresenceHash:onSite.presence?Groups.hash(onSite.presence):null,
  decision:mandateAnswer,independentlyResponded:true,
  notCompelledByPlayerOrEngine:true,noExtraNpcConsentDie:true});
 const beforeMandate=JSON.stringify(s);
 A.throws(()=>Invitations.witnessedCoordinatorMandate(s,{
  groupId:e.id,npcId:coordinator.npcId,scope,untilDay,
  witnessIndex:s.log.length-1,accepted:true}),/accepts only|actual|original/);
 A.equal(JSON.stringify(s),beforeMandate,'The caller may not select a coordinator decision');
 const role=Invitations.witnessedCoordinatorMandate(s,{
  groupId:e.id,npcId:coordinator.npcId,scope,untilDay,
  witnessIndex:s.log.length-1});
 A.equal(role.agreed,mandateAnswer==='accepted');
 A.equal(role.noAdditionalConsentRoll,true);
 const current=World.peek(s),group=Groups.lookup(current,e.id);
 A.equal(Agency.ensure(current).rngState,firstRng);
 A.equal(Groups.coordinatorStatus(current,e.id,{day}).mandateId,
  mandateAnswer==='accepted'?role.id:null);
 A.equal(Groups.validate(group,current),true);
 return {s,formed,people,role,day,firstRng};
}
function answer(s,{groupId,role,issuer,recipient,taskText=task,untilDay,issuerDecision='offered',recipientDecision='accepted'}){
 const w=World.peek(s),e=Groups.lookup(w,groupId),
  members=[issuer,recipient].map(p=>e.additionalMembers.find(m=>m.actorId===p.npcId)),
  day=Math.floor(s.world.minutes/1440),now=s.world.minutes,
  originals=[];
 for(let i=0;i<2;i++){
  if(i===1&&issuerDecision==='declined')break;
  const person=i===0?issuer:recipient,member=members[i],
   local=Presence.resolve(w,person.npcId,s.world.location,day,now%1440),
   decision=i===0?issuerDecision:recipientDecision;
  A.ok(local);
  Core.event(s,'story',
   person.name+' independently '+(i===0?
    (decision==='offered'?'offers to ask another member about optional local work.':'decides not to offer another person this task.') :
    (decision==='accepted'?'agrees to consider this optional task without promising success.':
     'declines or delays this optional task without surrendering membership.')),{
   origin:i===0?Groups.GM_COORDINATOR_ISSUER:Groups.GM_COORDINATOR_RECIPIENT,
   groupId,groupOriginHash:e.originHash,
   mandateId:role.id,mandateSourceHash:e.coordinationMandates.at(-1).sourceHash,
   actorId:person.npcId,memberConsentHash:member.hash,
   originalPresenceHash:local.presence?Groups.hash(local.presence):null,
   recipientActorId:recipient.npcId,task:taskText,untilDay,
   location:s.world.location,worldMinute:now,decision,
   independentlyResponded:true,notCompelledByPlayerOrEngine:true,
   noEngineWillingnessRoll:true});
  originals.push({index:s.log.length-1,event:structuredClone(s.log.at(-1))});
 }
 return originals;
}
test('independent coordinator and separate member answers enter the original voluntary ledger with no new decision rolls',()=>{
 const t=make(),{s,formed,people,role,day}=t,
  w=World.peek(s),e=Groups.lookup(w,formed.id),original=JSON.stringify(s);
 const base={groupId:formed.id,coordinatorNpcId:people[0].npcId,
  memberNpcId:people[1].npcId,task,untilDay:day+4};
 A.throws(()=>Invitations.coordinatorTaskRequest(s,base),
  /accepts only|issuerWitnessIndex|genuinely present/);
 A.equal(JSON.stringify(s),original);
 const [first,second]=answer(s,{groupId:formed.id,role,issuer:people[0],
  recipient:people[1],untilDay:day+4});
 const oldTime=s.world.minutes,oldRng=s.rngState,
  npcAgency=Agency.ensure(w).rngState,
  funds=e.funds,taskCount=e.voluntaryTasks.length;
 const result=Invitations.coordinatorTaskRequest(s,{
  ...base,issuerWitnessIndex:first.index,
  recipientWitnessIndex:second.index});
 A.equal(result.issuerAgreed,true);
 A.equal(result.memberAccepted,true);
 A.equal(result.decision,'accepted');
 A.equal(result.minutes,0);
 A.equal(s.world.minutes,oldTime);
 A.equal(s.rngState,oldRng);
 const fresh=World.peek(s),group=Groups.lookup(fresh,formed.id);
 A.equal(Agency.ensure(fresh).rngState,npcAgency);
 A.equal(group.funds,funds);
 A.equal(group.voluntaryTasks.length,taskCount+1);
 const row=group.voluntaryTasks.at(-1),q=row.witness.details;
 A.equal(q.gmFirstCoordinatorResponses,true);
 A.equal(q.originalIssuerResponseHash,Groups.hash(first.event));
 A.equal(q.originalRecipientResponseHash,Groups.hash(second.event));
 A.equal(q.issuerChance,null);
 A.equal(q.issuerDraw,null);
 A.equal(q.recipientDraw,null);
 A.equal(q.agencyBefore,q.agencyAfter);
 A.equal(Groups.verifyVoluntaryTask(group,row),true);
 A.equal(Groups.validate(group,fresh),true);
 A.equal(Groups.eligibleVoluntaryTask(group,people[1].npcId,day),null);
 A.equal(Groups.eligibleVoluntaryTask(group,people[1].npcId,day+1)?.id,row.id);
 const committed=JSON.stringify(s);
 A.throws(()=>Invitations.coordinatorTaskRequest(s,{
  ...base,issuerWitnessIndex:first.index,recipientWitnessIndex:second.index}),
  /already|witnessed|consent/);
 A.equal(JSON.stringify(s),committed,
  'Repeating a source may not expend another actor choice or duplicate group task history');
 for(const field of ['issuer','recipient','result']){
  const fake=structuredClone(s),world=World.peek(fake),
   bad=world.emergentGroups.entries[formed.id],
   details=bad.voluntaryTasks.at(-1).witness.details;
  if(field==='issuer')details.originalIssuerResponse.details.decision='declined';
  if(field==='recipient')details.originalRecipientResponse.details.decision='declined';
  if(field==='result')details.decision='declined';
  A.equal(Groups.validate(bad,world),false,
   'Even re-sealed or rewritten individual consent may not alter the original response');
 }
 A.throws(()=>Engine.exportGame(s),/Unsupported mechanics version|migration/);
});
test('coordinator can decline to offer and a member never acquires an invented response or work obligation',()=>{
 const t=make(),{s,formed,people,role,day}=t,
  base={groupId:formed.id,coordinatorNpcId:people[0].npcId,
   memberNpcId:people[1].npcId,task,untilDay:day+4},
  [issuer]=answer(s,{groupId:formed.id,role,issuer:people[0],
   recipient:people[1],untilDay:day+4,issuerDecision:'declined'});
 const before=s.world.minutes,rng=Agency.ensure(World.peek(s)).rngState;
 const r=Invitations.coordinatorTaskRequest(s,{
  ...base,issuerWitnessIndex:issuer.index});
 A.equal(r.issuerAgreed,false);
 A.equal(r.decision,'not-offered');
 A.equal(r.memberAccepted,false);
 A.equal(s.world.minutes,before);
 const group=Groups.lookup(World.peek(s),formed.id),q=group.voluntaryTasks[0].witness.details;
 A.equal(Agency.ensure(World.peek(s)).rngState,rng);
 A.equal(q.originalRecipientResponse,null);
 A.equal(q.originalRecipientResponseHash,null);
 A.equal(Groups.validate(group,World.peek(s)),true);
 A.equal(Groups.eligibleVoluntaryTask(group,people[1].npcId,day+1),null);
});

test('refusing a coordinator mandate conveys no office; a new genuine personal answer can later accept it without another draw',()=>{
 const t=make('declined'),{s,formed,people,role,day}=t,
  w=World.peek(s),group=Groups.lookup(w,formed.id);
 A.equal(role.agreed,false);
 A.equal(group.coordinationMandates[0].agreed,false);
 A.equal(Groups.coordinatorStatus(w,formed.id,{day}).mandateId,null);
 const base={groupId:formed.id,coordinatorNpcId:people[0].npcId,
  memberNpcId:people[1].npcId,task,untilDay:day+4};
 const [offer,memberAnswer]=answer(s,{groupId:formed.id,role,
  issuer:people[0],recipient:people[1],untilDay:day+4});
 const previously=JSON.stringify(s);
 A.throws(()=>Invitations.coordinatorTaskRequest(s,{
  ...base,issuerWitnessIndex:offer.index,recipientWitnessIndex:memberAnswer.index}),
  /current coordinator|optional|bounded task|separate voluntary member/);
 A.equal(JSON.stringify(s),previously,'A declined mandate never grants task-ordering power');
 const current=World.peek(s),e=Groups.lookup(current,formed.id),
  member=e.additionalMembers.find(m=>m.actorId===people[0].npcId),
  here=Presence.resolve(current,people[0].npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  before=s.world.minutes,agency=Agency.ensure(current).rngState;
 Core.event(s,'story',
  'After a separate unpressured conversation, Nerra now independently accepts the limited coordination mandate but still cannot oblige any other member.',{
   origin:Groups.GM_COORDINATION_RESPONSE,
   groupId:formed.id,groupOriginHash:e.originHash,
   memberActorId:people[0].npcId,memberConsentHash:member.hash,
   scope,untilDay:day+6,location:s.world.location,
   worldMinute:s.world.minutes,
   originalPresenceHash:here.presence?Groups.hash(here.presence):null,
   decision:'accepted',independentlyResponded:true,
   notCompelledByPlayerOrEngine:true,noExtraNpcConsentDie:true});
 const accepted=Invitations.witnessedCoordinatorMandate(s,{
  groupId:formed.id,npcId:people[0].npcId,scope,untilDay:day+6,
  witnessIndex:s.log.length-1});
 A.equal(accepted.agreed,true);
 A.notEqual(accepted.id,role.id,'The changed response is a distinct actual source');
 const latest=World.peek(s),currentGroup=Groups.lookup(latest,formed.id);
 A.equal(currentGroup.coordinationMandates.length,2);
 A.equal(currentGroup.coordinationMandates[0].agreed,false);
 A.equal(currentGroup.coordinationMandates[1].agreed,true);
 A.equal(Groups.coordinatorStatus(latest,formed.id,{day}).mandateId,accepted.id);
 A.equal(Groups.validate(currentGroup,latest),true);
 A.equal(s.world.minutes,before);
 A.equal(Agency.ensure(latest).rngState,agency,
  'A genuine changed personal response needs no fresh automated consent draw');
 const forged=structuredClone(s),fw=World.peek(forged),
  bad=fw.emergentGroups.entries[formed.id];
 bad.coordinationMandates[0].source.originalGmCoordinatorResponse.details.decision='accepted';
 A.equal(Groups.validate(bad,fw),false,'A false re-labelled earlier refusal is not valid authority');
});
