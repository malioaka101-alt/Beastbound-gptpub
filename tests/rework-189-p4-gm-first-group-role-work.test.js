'use strict';
// #189 isolated v2: accepted voluntary responsibility does not force work.
// The GM independently establishes an actual person's choice to attempt a
// sourced duty; exactly one original Career.work check may then be attributed
// to that person's existing group role without a consent lottery or second die.
const test=require('node:test'),A=require('node:assert/strict'),
 New=require('../scripts/new-campaign'),Opening=require('../scripts/gm-campaign-opening'),
 GroupRules=require('../rules/emergent-groups'),
 Invitations=require('../rules/group-invitations'),
 People=require('../world/emergent-people'),
 G=require('../world/emergent-groups'),Agency=require('../world/group-member-agency'),
 Presence=require('../world/person-presence'),Engine=require('../engine'),
 Career=require('../world/person-careers'),Core=require('../rules/core'),
 Realm=require('../world/simulation');

const siteId='willow_role_v2_hall';
function scene(memberAnswer='accepted',roleAnswer='accepted'){
 const s=New.createIsolatedCandidate({seed:927422,slug:'rework_189_role_gm_first_v2',
  mode:'guided',age:25,path:'undecided',startLocation:'crossing'}).state;
 const sight='Talia Meadow is beside the real canal record table at Willow Role Hall, checking a working river chart independently of the player.';
 Opening.apply(s,{place:{placeId:siteId,name:'Willow Role Hall',
  regionId:s.campaign.origin.birthRegionId,
  description:'A covered riverside common hall with original open records, a wooden table and a public entrance.',
  kind:'ordinary riverside gathering hall',sceneType:'settlement',
  culture:'Members may share genuine river records or decline without any obligation to earn a rank.'},
  scene:sight,focus:'Voluntary group work and ordinary living professions',
  weather:'Cool river mist',hour:10,minute:0});
 // Candidate v2 remains deliberately rejected by the public Rules.act and
 // live save export. Exercise only the genuine original source owners on an
 // isolated constructor; NEVER turn on a public v2 game dispatcher.
 const act=(op,params)=>{
  if(op==='introduceWitnessedPerson')return People.registerGM(s,params);
  if(op==='authorWitnessedPersonDuty')return People.authorWitnessedDuty(s,params);
  if(op==='formGroup')return GroupRules.form(s,params);
  if(op==='inviteGroupMember')return Invitations.invitation(s,params);
  if(op==='offerGroupResponsibility')return Invitations.offerResponsibility(s,params);
  if(op==='groupTaskRequest')return Invitations.taskRequest(s,params);
  if(op==='groupTasksStatus')return Invitations.taskStatus(s,params);
  if(op==='observeGroupRoleWork')return Invitations.observeResponsibilityWork(s,params);
  if(op==='groupRoleWorkStatus')return Invitations.responsibilityWorkStatus(s,params);
  throw Error('Unexpected source action in isolated v2 regression');
 };
 const npc=act('introduceWitnessedPerson',{
  name:'Talia Meadow',profession:'Independent canal surveyor',
  purpose:'Maintain accurate local river records through genuine independent observation and work.',
  personality:'Patient and careful about promises, including the right to decline a request.',
  background:'An established ordinary records worker without assumed magical mastery or employment.',
  witness:'Talia Meadow is seen recording river levels at the actual riverside gathering hall.'});
 const duty=act('authorWitnessedPersonDuty',{npcId:npc.npcId,
  id:'willow_v2_ordinary_survey',role:'Independent riverside surveyor',
  method:'canal-survey',domain:'trade',
  goal:'Prepare genuine practical observations about the local canal levels',
  witness:sight});
 const formed=act('formGroup',{name:'Willow Role Observation Circle',
  kind:'informal voluntary recordkeeping group',
  purpose:'Share original canal observations without involuntary labour or assumed professional qualifications.'});
 const w=Realm.peek(s),group=G.lookup(w,formed.id),
  current=Presence.resolve(w,npc.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  proposal='Would you freely join this local record circle, keeping your independent work and right to refuse requests?',
  beforeResponseMinute=s.world.minutes,originalAgencyRng=Agency.ensure(w).rngState;
 A.ok(current,'Actual original present worker is required for membership');
 Core.event(s,'story',
  memberAnswer==='accepted'?
   'Talia independently decides to join the river observation circle, but keeps her freedom to refuse any subsequent assignment.':
   'Talia explains in her own words that she will not join the circle now; her independent professional work will continue.',{
   origin:Invitations.GM_INVITATION_RESPONSE,
   groupId:formed.id,groupOriginHash:group.originHash,
   actorId:npc.npcId,npcId:npc.npcId,
   proposal,decision:memberAnswer,
   location:s.world.location,worldMinute:s.world.minutes,
   originalShiftHash:current.presence?.hash??null,
   independentlyResponded:true,notCompelledByPlayerOrEngine:true,
   noEngineConsentOrWillingnessRoll:true});
 const originalAnswer=structuredClone(s.log.at(-1));
 const invitation=act('inviteGroupMember',{groupId:formed.id,npcId:npc.npcId,
  proposal,witnessIndex:s.log.length-1});
 A.equal(invitation.joined,memberAnswer==='accepted');
 A.equal(invitation.decision,memberAnswer);
 A.equal(invitation.heard,originalAnswer.text);
 A.equal(invitation.minutes,0);
 A.equal(s.world.minutes,beforeResponseMinute);
 A.equal(Agency.ensure(Realm.peek(s)).rngState,originalAgencyRng,
  'A GM-owned response must not draw another NPC consent random number');
 A.equal(G.validate(G.lookup(Realm.peek(s),formed.id),Realm.peek(s)),true);
 if(memberAnswer!=='accepted')return {s,act,npc,duty,groupId:formed.id,
  roleId:null,originalAnswer,originalAgencyRng};
 // Member-role agreement is separately GM-witnessed in candidate v2,
 // rather than relying on a second NPC-consent lottery or predetermined menu.
 const active=G.lookup(Realm.peek(s),formed.id),
  member=active.additionalMembers.find(m=>m.actorId===npc.npcId),
  present=Presence.resolve(Realm.peek(s),npc.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  title='Voluntary water records steward',
  scope='Independently prepare available public canal observations while preserving the right to refuse work or end participation.',
  roleMinute=s.world.minutes,roleRng=Agency.ensure(Realm.peek(s)).rngState;
 A.ok(member&&present);
 Core.event(s,'story',
  roleAnswer==='accepted'?
   'Talia freely accepts the temporary responsibility to keep river observations while retaining independent control over her labour.':
   'Talia freely declines the temporary records responsibility but retains ordinary voluntary membership.',{
   origin:G.GM_ROLE_RESPONSE,
   groupId:active.id,groupOriginHash:active.originHash,
   memberActorId:member.actorId,memberConsentHash:member.hash,
   roleTitle:title,scope,untilDay:4,place:s.world.location,
   worldMinute:s.world.minutes,
   originalShiftHash:present.presence?G.hash(present.presence):null,
   decision:roleAnswer,independentlyResponded:true,
   notCompelledByPlayerOrEngine:true,noEngineRoleConsentRoll:true});
 const originalRoleAnswer=structuredClone(s.log.at(-1));
 const role=act('offerGroupResponsibility',{groupId:formed.id,npcId:npc.npcId,
  title,scope,untilDay:4,witnessIndex:s.log.length-1});
 A.equal(role.agreed,roleAnswer==='accepted');
 A.equal(role.actualMinutes,0);
 A.equal(role.noExtraNpcConsentRoll,true);
 A.equal(s.world.minutes,roleMinute);
 A.equal(Agency.ensure(Realm.peek(s)).rngState,roleRng,
  'Actual role willingness was GM-owned, without an extra independent NPC role die');
 const roleLedger=G.lookup(Realm.peek(s),formed.id);
 A.equal(G.validate(roleLedger,Realm.peek(s)),true);
 A.deepEqual(roleLedger.internalRoles.at(-1).source.originalGmRoleResponse,originalRoleAnswer);
 const p=Realm.peek(s).emergentPeople.people[npc.npcId.slice('emergent:'.length)];
 return {s,act,npc,duty,groupId:formed.id,roleId:role.id,p,
  originalAnswer,originalRoleAnswer,originalAgencyRng};
}

test('a witnessed independent v2 career check enters a voluntary role exactly once without extra consent RNG',()=>{
 const {s,act,npc,duty,groupId,roleId,p}=scene(),w=Realm.peek(s),
  day=Math.floor(s.world.minutes/1440),
  shift=People.presence(w,npc.npcId,s.world.location,day);
 A.ok(shift);
 const start=s.world.minutes,playerRng=s.rngState,workerRng=p.rngState,
  coins=s.player.coins,groupFunds=G.lookup(w,groupId).funds,
  workCount=p.career.workCount;
 A.throws(()=>act('observeGroupRoleWork',{groupId,roleId,npcId:npc.npcId}),
  /GM-witnessed independent decision|witnessIndex|accepts only/);
 A.equal(s.world.minutes,start);
 A.equal(p.rngState,workerRng);
 const refusal=structuredClone(s);
 Core.event(refusal,'story','Talia considers the survey request but independently decides not to attempt this work at the present moment.',{
  origin:People.GM_WORK_OBSERVATION,actorId:npc.npcId,
  personOriginHash:p.originHash,shiftHash:shift.hash,location:s.world.location,
  worldMinute:start,independentlyChoseToWork:false,
  notCompelledByPlayerOrEngine:true,noAutomaticWageOrQualification:true});
 const beforeRefusal=JSON.stringify(refusal);
 A.throws(()=>Invitations.observeResponsibilityWork(refusal,{
  groupId,roleId,npcId:npc.npcId,witnessIndex:refusal.log.length-1}),
  /independently chosen professional work|GM-witnessed|genuinely present/);
 A.equal(JSON.stringify(refusal),beforeRefusal,
  'A declined work request must not spend dice, advance time or create a role receipt');
 const witnessedText='Talia independently chooses to carry out the established canal survey now, working from actual notes; her own competence determines the result.';
 Core.event(s,'story',witnessedText,{
  origin:People.GM_WORK_OBSERVATION,actorId:npc.npcId,
  personOriginHash:p.originHash,shiftHash:shift.hash,
  location:s.world.location,worldMinute:start,
  independentlyChoseToWork:true,notCompelledByPlayerOrEngine:true,
  noAutomaticWageOrQualification:true});
 const witnessIndex=s.log.length-1,realDecision=structuredClone(s.log[witnessIndex]),
  report=act('observeGroupRoleWork',{groupId,roleId,npcId:npc.npcId,witnessIndex});
 A.equal(report.roleWorkRecorded,true);
 A.equal(report.noWorkerWillingnessDie,true);
 A.equal(report.noAdditionalRollOrTime,true);
 A.equal(report.minutes,30);
 A.equal(s.world.minutes,start+30);
 A.equal(s.player.coins,coins);
 A.equal(s.rngState,playerRng);
 const after=Realm.peek(s),person=after.emergentPeople.people[p.id],group=G.lookup(after,groupId);
 A.equal(person.career.workCount,workCount+1);
 A.notEqual(person.rngState,workerRng,
  'Only actually attempted original independent work spends the worker RNG');
 A.equal(group.funds,groupFunds);
 A.equal(group.roleWork.length,1);
 const row=group.roleWork[0],q=row.source;
 A.deepEqual(q.originalGmWorkWitness,realDecision);
 A.equal(q.originalEvent.details.originalWitnessHash,G.hash(realDecision));
 A.equal(q.originalEvent.details.originalWorkHash,q.workReceiptHash);
 A.equal(q.originalCareerReceipt.source.task.authoredDutyId,duty.id);
 A.equal(G.verifyRoleWork(group,row,after),true);
 A.equal(G.validate(group,after),true);
 A.equal(Career.verify(person),true);
 A.equal(act('groupRoleWorkStatus',{groupId,roleId}).witnessedRoleWork.length,1);
 const stored=JSON.stringify(s);
 A.throws(()=>act('observeGroupRoleWork',{groupId,roleId,npcId:npc.npcId,witnessIndex}),
  /GM-witnessed|actual|already|not a selected|work/);
 A.equal(JSON.stringify(s),stored,
  'Replaying the same scene cannot spend a second worker die or duplicate a signed work receipt');
 // The old story log may rotate without erasing the signed work decision.
 const pruned=structuredClone(s);
 pruned.table.personWorkWitnesses.records=[];
 A.equal(G.validate(G.lookup(Realm.peek(pruned),groupId),Realm.peek(pruned)),true);
 for(const tamper of ['choice','work','shift']){
  const fake=structuredClone(s),fw=Realm.peek(fake),
   q=fw.emergentGroups.entries[groupId].roleWork[0].source;
  if(tamper==='choice')q.originalGmWorkWitness.details.independentlyChoseToWork=false;
  if(tamper==='work')q.originalEvent.details.originalWorkHash='0'.repeat(64);
  if(tamper==='shift')q.originalShift.location='false-location';
  A.equal(G.validate(fw.emergentGroups.entries[groupId],fw),false,tamper);
 }
 A.equal(s.mechanicsVersion,2);
});

test('GM first member consent records the actual answer without extra time, RNG, or forced association',()=>{
 const declined=scene('declined'),
  s=declined.s,group=G.lookup(Realm.peek(s),declined.groupId);
 A.equal(group.members,1);
 A.equal(group.additionalMembers.length,0);
 A.equal(group.invitations.length,1);
 A.equal(group.invitations[0].decision,'declined');
 A.equal(Agency.ensure(Realm.peek(s)).rngState,declined.originalAgencyRng);
 const invalidBefore=JSON.stringify(s);
 A.throws(()=>declined.act('inviteGroupMember',{
  groupId:declined.groupId,npcId:declined.npc.npcId,
  proposal:group.invitations[0].proposal,witnessIndex:1000000}),
  /source-established|unspent group invitation/,
  'Missing GM response must be rejected, not hashed as a fabricated fact');
 A.equal(JSON.stringify(s),invalidBefore,
  'An absent witness must not consume time, consent RNG, funds or membership');
 const after=JSON.stringify(s);
 A.throws(()=>declined.act('inviteGroupMember',{
  groupId:declined.groupId,npcId:declined.npc.npcId,
  proposal:group.invitations[0].proposal,
  witnessIndex:s.log.length-2}),/unspent group invitation|current independent local/);
 A.equal(JSON.stringify(s),after,'The same NPC answer must not be rewritten by rerolling it');
 // A DIFFERENT sincerely witnessed response, to a genuinely revised
 // proposal, need not wait an artificial next-day invitation lottery.
 const revisedProposal='Would you join only for sharing your own source-owned river observations, with no assignment, transfer of property, or compulsory work?',
  here=Presence.resolve(Realm.peek(s),declined.npc.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  revisedGroup=G.lookup(Realm.peek(s),declined.groupId),
  changedMinute=s.world.minutes,changedAgency=Agency.ensure(Realm.peek(s)).rngState;
 Core.event(s,'story',
  'After the founder clarifies there is no compulsory assignment or loss of rights over her notes, Talia independently changes her answer and agrees to voluntary participation.',{
   origin:Invitations.GM_INVITATION_RESPONSE,
   groupId:revisedGroup.id,groupOriginHash:revisedGroup.originHash,
   actorId:declined.npc.npcId,npcId:declined.npc.npcId,
   proposal:revisedProposal,decision:'accepted',
   location:s.world.location,worldMinute:s.world.minutes,
   originalShiftHash:here.presence?.hash??null,
   independentlyResponded:true,notCompelledByPlayerOrEngine:true,
   noEngineConsentOrWillingnessRoll:true});
 const changed=declined.act('inviteGroupMember',{
  groupId:declined.groupId,npcId:declined.npc.npcId,
  proposal:revisedProposal,witnessIndex:s.log.length-1});
 A.equal(changed.joined,true);
 A.equal(revisedGroup.invitations.length,1,
  'The earlier object is a snapshot after atomic replacement, not a live second ledger');
 const updatedGroup=G.lookup(Realm.peek(s),declined.groupId);
 A.equal(updatedGroup.invitations.length,2);
 A.equal(updatedGroup.invitations[0].decision,'declined');
 A.equal(updatedGroup.invitations[1].decision,'accepted');
 A.equal(updatedGroup.members,2);
 A.equal(s.world.minutes,changedMinute);
 A.equal(Agency.ensure(Realm.peek(s)).rngState,changedAgency,
  'A genuinely revised conversation remains a dialogue choice, not a new willingness roll');
 A.equal(G.validate(updatedGroup,Realm.peek(s)),true);
 const joined=scene('accepted'),real=G.lookup(Realm.peek(joined.s),joined.groupId);
 A.equal(real.members,2);
 A.equal(real.additionalMembers[0].witness.details.originalGmResponseHash,
  G.hash(joined.originalAnswer));
 const wrong=structuredClone(joined.s),
  w=Realm.peek(wrong),target=w.emergentGroups.entries[joined.groupId];
 target.additionalMembers[0].witness.details.originalGmResponse.details.decision='declined';
 A.equal(G.validate(target,w),false,
  'Changing an independently witnessed acceptance into a private refusal must invalidate membership');
 A.equal(joined.s.mechanicsVersion,2);
 const badRole=structuredClone(joined.s),badWorld=Realm.peek(badRole),
  badGroup=badWorld.emergentGroups.entries[joined.groupId];
 badGroup.internalRoles[0].source.originalGmRoleResponse.details.decision='declined';
 A.equal(G.validate(badGroup,badWorld),false,
  'Forging a later refusal over an independently accepted temporary role is rejected');
 const refusedRole=scene('accepted','declined'),
  refusedGroup=G.lookup(Realm.peek(refusedRole.s),refusedRole.groupId);
 A.equal(refusedGroup.members,2);
 A.equal(refusedGroup.internalRoles[0].agreed,false);
 A.equal(G.validate(refusedGroup,Realm.peek(refusedRole.s)),true);
 const refusedState=JSON.stringify(refusedRole.s);
 A.throws(()=>refusedRole.act('observeGroupRoleWork',{
  groupId:refusedRole.groupId,roleId:refusedRole.roleId,npcId:refusedRole.npc.npcId,
  witnessIndex:0}),/freely accepted|genuinely present|unexpired group role/);
 A.equal(JSON.stringify(refusedRole.s),refusedState,
  'A voluntary member who declined a role cannot be compelled to work that role');
 A.throws(()=>Engine.exportGame(joined.s),/Unsupported mechanics version|migration/,
  'Candidate group consent must never be exported as a playable live campaign');
});


test('GM-first direct group task uses already spoken independent member answer, original task ledger, and no added consent/time',()=>{
 // Deliberately use a member who DID NOT accept a separate group role.
 // Being part of a voluntary circle is sufficient to hear a task request;
 // being a member never compels an answer or successful work.
 const {s,act,npc,groupId,p}=scene('accepted','declined'),
  w=Realm.peek(s),group=G.lookup(w,groupId),
  member=group.additionalMembers.find(x=>x.actorId===npc.npcId),
  here=Presence.resolve(w,npc.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  task='Would you voluntarily compare the actual canal-level readings in your own notebook, and share any confirmed measurements without promising completion or paid work?',
  day=Math.floor(s.world.minutes/1440),untilDay=day+4,
  params={groupId,npcId:npc.npcId,task,untilDay},
  time=s.world.minutes,playerRng=s.rngState,
  npcRng=Agency.ensure(w).rngState,workerRng=p.rngState,
  money=s.player.coins,funds=group.funds,work=p.career.workCount;
 A.ok(member&&here?.presence);
 const before=JSON.stringify(s);
 A.throws(()=>act('groupTaskRequest',params),/accepts only|witnessIndex/);
 A.equal(JSON.stringify(s),before);
 A.throws(()=>act('groupTaskRequest',{...params,witnessIndex:99999}),
  /individually witnessed|optional task|consenting group member/);
 A.equal(JSON.stringify(s),before);
 Core.event(s,'story',
  'Talia independently accepts this optional request to share real river measurements that she has already recorded, without promising that any new survey work will be completed.',{
  origin:G.GM_MEMBER_TASK_RESPONSE,
  groupId,groupOriginHash:group.originHash,
  memberActorId:member.actorId,memberConsentHash:member.hash,
  npcId:npc.npcId,task,untilDay,
  location:s.world.location,worldMinute:s.world.minutes,
  originalPresenceHash:G.hash(here.presence),
  decision:'accepted',
  independentlyResponded:true,notCompelledByPlayerOrEngine:true,
  noEngineWillingnessRoll:true});
 const spoken=structuredClone(s.log.at(-1));
 const r=act('groupTaskRequest',{...params,witnessIndex:s.log.length-1});
 A.equal(r.decision,'accepted');
 A.equal(r.heard,spoken.text);
 A.equal(r.memberAccepted,true);
 A.equal(r.minutes,0);
 A.equal(r.noAdditionalNpcConsentRoll,true);
 const newW=Realm.peek(s),e=G.lookup(newW,groupId),row=e.voluntaryTasks.at(-1);
 A.equal(row.decision,'accepted');
 A.equal(row.origin,G.VOLUNTARY_TASK);
 A.equal(row.witness.details.originalGmResponseHash,G.hash(spoken));
 A.equal(row.witness.details.draw,null);
 A.equal(row.witness.details.acceptChance,null);
 A.equal(row.witness.details.agencyBefore,row.witness.details.agencyAfter);
 A.equal(G.verifyVoluntaryTask(e,row),true);
 A.equal(G.validate(e,newW),true);
 A.equal(G.eligibleVoluntaryTask(e,npc.npcId,day),null,
  'An agreement is not work already performed');
 A.equal(G.eligibleVoluntaryTask(e,npc.npcId,day+1)?.id,row.id);
 A.equal(e.funds,funds);A.equal(s.player.coins,money);
 const currentWorker=newW.emergentPeople.people[p.id];
 A.equal(currentWorker.career.workCount,work);
 A.equal(currentWorker.rngState,workerRng);
 A.equal(s.rngState,playerRng);A.equal(s.world.minutes,time);
 A.equal(Agency.ensure(newW).rngState,npcRng);
 const saved=JSON.stringify(s);
 A.throws(()=>act('groupTaskRequest',{...params,
  witnessIndex:s.log.findIndex(x=>G.hash(x)===G.hash(spoken))}),
  /already|witness|task/);
 A.equal(JSON.stringify(s),saved,'No second dice, time or task receipt on exact replay');
 for(const kind of ['answer','identity','place','evidence','forged-id']){
  const fake=structuredClone(s),fw=Realm.peek(fake),
   e2=fw.emergentGroups.entries[groupId],f=e2.voluntaryTasks[0].witness.details;
  if(kind==='answer')f.originalGmResponse.details.decision='declined';
  if(kind==='identity')f.originalGmResponse.details.memberActorId='emergent:pretender';
  if(kind==='place')f.originalGmResponse.details.location='false-place';
  if(kind==='evidence')f.originalGmResponseHash='0'.repeat(64);
  if(kind==='forged-id'){
   // Rehash BOTH the entire task witness and the row, simulating an
   // attacker who attempts to create a second accepted task from the
   // same original person and response by renaming the receipt only.
   f.id='group_task_forged_identity_001';
   e2.voluntaryTasks[0].id=f.id;
   e2.voluntaryTasks[0].witnessHash=G.hash(e2.voluntaryTasks[0].witness);
  }
  A.equal(G.validate(e2,fw),false,kind+' cannot alter independent agreement source');
 }
 A.equal(s.mechanicsVersion,2);
});

test('direct member task refusal is respected and a genuinely new answer can occur without an arbitrary next-day reroll',()=>{
 const {s,act,npc,groupId}=scene('accepted','declined'),
  w=Realm.peek(s),group=G.lookup(w,groupId),
  member=group.additionalMembers.find(x=>x.actorId===npc.npcId),
  here=Presence.resolve(w,npc.npcId,s.world.location,
   Math.floor(s.world.minutes/1440),s.world.minutes%1440),
  task='Would you voluntarily review the existing canal notes without any obligation to share new observations or complete a project?',
  revisedTask='Would you instead voluntarily contribute only the already verified notebook measurements, keeping independent ownership and without further work or payment?',
  day=Math.floor(s.world.minutes/1440),untilDay=day+3,
  initialTime=s.world.minutes,rng=Agency.ensure(w).rngState,
  playerRng=s.rngState;
 const speak=(t,decision,line)=>{
  Core.event(s,'story',line,{
   origin:G.GM_MEMBER_TASK_RESPONSE,groupId,
   groupOriginHash:G.lookup(Realm.peek(s),groupId).originHash,
   memberActorId:member.actorId,memberConsentHash:member.hash,
   npcId:npc.npcId,task:t,untilDay,location:s.world.location,
   worldMinute:s.world.minutes,originalPresenceHash:G.hash(here.presence),
   decision,independentlyResponded:true,
   notCompelledByPlayerOrEngine:true,noEngineWillingnessRoll:true});
  return act('groupTaskRequest',{
   groupId,npcId:npc.npcId,task:t,untilDay,witnessIndex:s.log.length-1});
 };
 const decline=speak(task,'declined',
  'Talia independently declines the requested extra canal work, retaining her ordinary membership without any penalty.');
 A.equal(decline.decision,'declined');
 A.equal(G.eligibleVoluntaryTask(G.lookup(Realm.peek(s),groupId),npc.npcId,day+1),null);
 const reconsider=speak(revisedTask,'accepted',
  'After a separate, unpressured clarification, Talia independently agrees to share only already verified measurements without accepting any new work.');
 A.equal(reconsider.decision,'accepted');
 const e=G.lookup(Realm.peek(s),groupId);
 A.equal(e.voluntaryTasks.length,2);
 A.deepEqual(e.voluntaryTasks.map(x=>x.decision),['declined','accepted']);
 A.equal(G.verifyVoluntaryTask(e,e.voluntaryTasks[0]),true);
 A.equal(G.verifyVoluntaryTask(e,e.voluntaryTasks[1]),true);
 A.equal(G.eligibleVoluntaryTask(e,npc.npcId,day+1)?.id,e.voluntaryTasks[1].id);
 A.equal(G.validate(e,Realm.peek(s)),true);
 A.equal(s.world.minutes,initialTime);
 A.equal(s.rngState,playerRng);
 A.equal(Agency.ensure(Realm.peek(s)).rngState,rng);
});
