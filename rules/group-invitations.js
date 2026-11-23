'use strict';
// A real player can make a freeform offer to an actually local existing NPC.
// The NPC decides separately, and a refusal or hesitation is an actual
// response, not permission for player-authored assent or automatic rank.
const E=require('../engine.js'),C=require('./core'),W=require('./world'),
 Health=require('./unified'),Realm=require('../world/simulation'),
 G=require('../world/emergent-groups'),Agency=require('../world/group-member-agency'),
 People=require('../world/person-presence'),A=require('../world/atlas'),
 Places=require('../world/lived-places');
const MINUTES=18;
function fields(p,allowed,needed=allowed){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).some(k=>!allowed.includes(k))||
  needed.some(k=>!Object.hasOwn(p,k)))
  throw Error('A personal membership conversation accepts only the actual NPC, group, and player-authored proposal; NPC decisions cannot be supplied');
}
function phrase(s){
 if(typeof s!=='string'||s.trim().length<10||s.length>900||
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(s))
  throw Error('A genuine personal offer needs a readable freeform proposal');
 return s.trim();
}
// Candidate v2: natural NPC speech is GM-owned, not decided by an extra
// membership/willingness die. The actual answer is already in a current
// typed story witness. This action only records its consequential group
// state and preserves the independently consenting person's exact words.
// Invalid sources must not charge time or edit the group or RNG history.
const GM_INVITATION_RESPONSE='gm-witnessed-independent-group-response-v2';
function witnessedInvitation(s,p={}){
 return C.atomic(s,trial=>witnessedInvitationCore(trial,p));
}
function witnessedInvitationCore(s,p={}){
 fields(p,['groupId','npcId','proposal','witnessIndex']);
 if(!Number.isInteger(p.witnessIndex)||p.witnessIndex<0)
  throw Error('An original GM-witnessed independent NPC response is required');
 const proposal=phrase(p.proposal),w=Realm.peek(s),
  time=s.world.minutes,day=Math.floor(time/1440),
  e=G.lookup(w,p.groupId),
  npc=People.resolve(w,p.npcId,s.world.location,day,time%1440),
  original=s.log?.[p.witnessIndex],q=original?.details;
 if(!e||e.origin!=='player-declaration'||e.founder.name!==s.player?.name||
  !npc||npc.location!==s.world.location||
  e.additionalMembers.some(m=>m.actorId===npc.actorId&&m.active!==false)||
  (original&&(e.invitations||[]).some(x=>
   x.npcId===p.npcId&&x.originalGmResponseHash===G.hash(original))))
  throw Error('A real founder, current independent local individual and unspent group invitation required');
 // Unlike v1's once-per-day random invitation, an actual new GM-witnessed
 // response can follow changed circumstances even on the same day. Its
 // original source must be distinct; replaying the same response is barred.
 if(s.battle||s.encounter||s.table?.combatants?.player?.status&&
  s.table.combatants.player.status!=='ok')
  throw Error('A currently unresolved physical conflict prevents a considered group invitation');
 const signedShift=npc.presence?.hash??null;
 if(!original||original.type!=='story'||
  typeof original.text!=='string'||original.text.trim().length<12||
  original.text.length>900||original.day!==E.day(s)||
  original.time!==E.clock(s)||
  q?.origin!==GM_INVITATION_RESPONSE||
  q.groupId!==e.id||q.groupOriginHash!==e.originHash||
  q.actorId!==npc.actorId||q.npcId!==p.npcId||
  q.location!==s.world.location||q.worldMinute!==time||
  q.originalShiftHash!==signedShift||q.proposal!==proposal||
  !['accepted','considering','declined'].includes(q.decision)||
  q.independentlyResponded===false||q.independentlyResponded!==true||
  q.notCompelledByPlayerOrEngine!==true||
  q.noEngineConsentOrWillingnessRoll!==true)
  throw Error('The actual personally witnessed independent response, site, proposal and present person must be source-established');
 const priorRng=s.rngState;
 const now=day,placeProof=Places.originalSiteProof(s),
  details={origin:'witnessed-independent-group-membership-v2',
   groupId:e.id,groupOriginHash:e.originHash,founder:e.founder.name,
   npcId:p.npcId,npcName:npc.name,actorId:npc.actorId,
   presence:npc.presence??null,
   location:s.world.location,day:now,minutes:0,
   ...(placeProof?{placeProof}:{}),
   proposal,decision:q.decision,
   personallyConsenting:q.decision==='accepted',
   membershipScope:'nonexclusive voluntary membership',
   inheritedPowerGranted:false,formalOfficeGranted:false,
   response:original.text,originalGmResponse:structuredClone(original),
   originalGmResponseHash:G.hash(original),
   noAdditionalNpcConsentRoll:true,noCannedDialogue:true,
   noArtificialConversationTime:true};
 C.event(s,'story',
  'The association records '+npc.name+'\'s independently witnessed response to the invitation.',
  details);
 const witness=structuredClone(s.log.at(-1)),w1=Realm.ensure(s),
  group=G.lookup(w1,p.groupId),
  agency=Agency.ensure(w1);
 if(!group||group.originHash!==e.originHash)
  throw Error('Original group identity changed while witnessing an invitation');
 group.invitations||=[];
 group.invitations.push({day:now,npcId:p.npcId,actorId:npc.actorId,
  npcName:npc.name,proposal,decision:q.decision,response:original.text,
  witnessHash:G.hash(witness),originalGmResponseHash:G.hash(original),
  source:'GM-witnessed independent in-person NPC response'});
 const recordId=Agency._debug.logDecision(w1,agency,group,now,p.npcId,
  q.decision,{witnessHash:G.hash(witness),realOffer:true,
   independentlyDecided:true,originalResponseHash:G.hash(original),
   noNpcConsentRngSpent:true});
 let joined=false;
 if(q.decision==='accepted'){
  const accepted=G.admitMemberFromEvidence(w1,group.id,{
   actorId:npc.actorId,name:npc.name,origin:Agency.ORIGIN,witness});
  joined=accepted.joined;
  group.additionalMembers.find(x=>x.actorId===npc.actorId).joinedDay=now;
 }
 if(!G.validate(group,w1))
  throw Error('Signed independent group answer must preserve the original association ledger');
 if(s.rngState!==priorRng||s.world.minutes!==time)
  throw Error('Recording genuine GM-owned consent cannot consume an engine roll or invented conversation time');
 return {discussed:true,groupId:group.id,npcId:p.npcId,npcName:npc.name,
  proposal,heard:original.text,decision:q.decision,joined,
  knownMembers:group.members,minutes:0,eventId:recordId,
  noRerolledConsentOrNpcWillingness:true,noArtificialDialogueCost:true,
  noCompulsoryMembership:true,noEmploymentOrKinshipPowerInferred:true};
}
function invitation(s,p={}){
 if(s?.mechanicsVersion===2)return witnessedInvitation(s,p);
 fields(p,['groupId','npcId','proposal']);
 const original=Realm.peek(s),day=Math.floor(s.world.minutes/1440),
  npc=People.resolve(original,p.npcId,s.world.location,day),
  proposal=phrase(p.proposal);
 if(!npc||npc.location!==s.world.location)
  throw Error('An actual established individual must be present in the same real scene to hear the proposal');
 if(s.battle||s.encounter)
  throw Error('Resolve the actual urgent encounter before a considered social invitation');
 if(s.table?.combatants?.player?.status&&
  s.table.combatants.player.status!=='ok')
  throw Error('An incapacitated character cannot complete a considered in-person invitation');
 const existing=G.lookup(original,p.groupId);
 if(!existing||existing.origin!=='player-declaration'||
  existing.founder.name!==s.player.name)
  throw Error('Only a genuinely formed player-led group can invite an independent participant through this conversation');
 if(existing.additionalMembers.some(m=>m.actorId===npc.actorId&&m.active!==false))
  throw Error('This person is already independently recorded as a member');
 if((existing.invitations||[]).some(x=>x.npcId===p.npcId&&x.day===day))
  throw Error('This individual has already answered an association invitation today; a different real discussion can continue without rerolling assent');
 const placeProof=Places.originalSiteProof(s),old=s.world.minutes;
 if(!People.resolve(original,p.npcId,s.world.location,
    Math.floor((old+MINUTES)/1440)))
  throw Error('The real person cannot remain physically available for the full proposed conversation');
 E.advance(s,MINUTES);W.finalizeTime(s,old);
 Health.sync(s,{source:'legacy'});
 const w=Realm.ensure(s),e=G.lookup(w,p.groupId),
  agency=Agency.ensure(w);
 if(!e||e.founder.name!==s.player.name)
  throw Error('The invited group must still genuinely exist after elapsed time');
 const decision=Agency.evaluate(w,agency,e,npc,proposal,
  Number(s.npcMemory?.[npc.name]||0));
 const answer=decision.decision==='accepted'?
  'I agree to join as a voluntary participant, while keeping my own professional and personal responsibilities.':
  decision.decision==='considering'?
   'I will consider the idea, but I have not agreed to become a member.':
   'I do not agree to join this organisation at present.';
 const now=Math.floor(s.world.minutes/1440),
  details={origin:'witnessed-independent-group-membership',
   groupId:e.id,groupOriginHash:e.originHash,founder:e.founder.name,
   npcId:p.npcId,npcName:npc.name,actorId:npc.actorId,
   presence:npc.presence,
   location:s.world.location,day:now,minutes:MINUTES,
   ...(placeProof?{placeProof}:{}),
   proposal,decision:decision.decision,
   personallyConsenting:decision.decision==='accepted',
   membershipScope:'nonexclusive voluntary membership',
   inheritedPowerGranted:false,formalOfficeGranted:false,
   response:answer};
 C.event(s,'story',s.player.name+' offers '+npc.name+
  ' a freely described place in '+e.charter.name+
  '. '+npc.name+' replies: “'+answer+'”',details);
 const witness=structuredClone(s.log[s.log.length-1]),
  witnessHash=G.hash(witness);
 e.invitations||=[];
 e.invitations.push({day:now,npcId:p.npcId,actorId:npc.actorId,npcName:npc.name,
  proposal,decision:decision.decision,response:answer,
  witnessHash,source:'independent in-person NPC response'});
 const recordId=Agency._debug.logDecision(w,agency,e,now,p.npcId,
  decision.decision,{witnessHash,realOffer:true,
   independentlyDecided:true,context:{
    priorDeclines:decision.previousDeclines,
    localStability:decision.actualCountryStability,
    sourceNpcGoal:npc.goal}});
 let joined=false;
 if(decision.decision==='accepted'){
  const accepted=G.admitMemberFromEvidence(w,e.id,{
   actorId:npc.actorId,name:npc.name,origin:Agency.ORIGIN,witness});
  joined=accepted.joined;
  e.additionalMembers.find(x=>x.actorId===npc.actorId).joinedDay=now;
 }
 return {discussed:true,groupId:e.id,npcId:p.npcId,npcName:npc.name,
  proposal,heard:answer,decision:decision.decision,
  joined,knownMembers:e.members,minutes:MINUTES,
  eventId:recordId,
  noCompulsoryFees:true,noCompulsoryGuild:true,
  noAutomaticKinship:true,noLegallyBindingOffice:true,
  noSecretTechniqueGranted:true};
}
function status(s,p={}){
 fields(p,['groupId']);
 if(typeof p.groupId!=='string')throw Error('An actual group ID is required');
 return Agency.privateStatus(s,Realm.peek(s),p.groupId);
}

/*
 * Existing founder can ask an ACTUALLY present consenting group member
 * about one freely described real work opportunity. The original member
 * decides independently; acceptance does not produce instant work.
 * A later original monthly member-work result may be associated with it.
 */
// Isolated v2: an actually present voluntary member has already answered
// a founder's open-ended task request in the GM's real conversation. Record
// that answer in the original task ledger; do not roll agreement again.
// Pure dialogue remains prose and never needs this action without a task.
function witnessedDirectTaskRequest(s,p={}){
 return C.atomic(s,trial=>witnessedDirectTaskRequestCore(trial,p));
}
function witnessedDirectTaskRequestCore(s,p={}){
 fields(p,['groupId','npcId','task','untilDay','witnessIndex']);
 const task=phrase(p.task),now=s.world.minutes,
  day=Math.floor(now/1440),w=Realm.peek(s),
  e=G.lookup(w,p.groupId),
  npc=People.resolve(w,p.npcId,s.world.location,day,now%1440),
  member=e?.additionalMembers?.find(x=>
   x.actorId===npc?.actorId&&x.active!==false),
  site=Places.location(s),scene=s.log?.[p.witnessIndex],q=scene?.details;
 if(!Number.isInteger(p.witnessIndex)||p.witnessIndex<0||
  !e||e.origin!=='player-declaration'||e.founder.name!==s.player?.name||
  !member||!npc||npc.name!==member.name||
  !site||A.R[site.regionId]?.polity!==e.polity||
  !Number.isInteger(p.untilDay)||p.untilDay<day||p.untilDay>10000000||
  s.battle||s.encounter||s.table?.combatants?.player?.status&&
    s.table.combatants.player.status!=='ok')
  throw Error('An actually present consenting group member and an unexpired optional task are required before source-backed work discussion');
 const presenceHash=npc.presence?G.hash(npc.presence):null;
 if(!scene||scene.type!=='story'||
  typeof scene.text!=='string'||scene.text.trim().length<15||
  scene.text.length>900||scene.day!==E.day(s)||
  scene.time!==E.clock(s)||
  q?.origin!==G.GM_MEMBER_TASK_RESPONSE||
  q.groupId!==e.id||q.groupOriginHash!==e.originHash||
  q.memberActorId!==member.actorId||
  q.memberConsentHash!==member.hash||
  q.npcId!==p.npcId||
  q.task!==task||q.untilDay!==p.untilDay||
  q.location!==s.world.location||q.worldMinute!==now||
  q.originalPresenceHash!==presenceHash||
  !['accepted','considering','declined'].includes(q.decision)||
  q.independentlyResponded!==true||
  q.notCompelledByPlayerOrEngine!==true||
  q.noEngineWillingnessRoll!==true)
  throw Error('An original individually witnessed member answer to this exact optional task is required; do not choose NPC consent in action parameters');
 const t=Agency.ensure(w),before=t.rngState,
  sourceHash=G.hash(scene),
  id='group_task_'+G.hash({groupId:e.id,
   memberActorId:member.actorId,task,
   minute:now,gmResponseHash:sourceHash}).slice(0,22),
  partial={groupStatusAtOffer:e.status,
   groupCompletedEfforts:e.completedEfforts,
   groupFailedEfforts:e.failedEfforts},
  placeProof=Places.originalSiteProof(s);
 const details={origin:G.VOLUNTARY_TASK,id,
  groupId:e.id,groupOriginHash:e.originHash,
  founder:e.founder.name,issuerActorId:'player',issuerWasPresent:true,
  memberActorId:member.actorId,memberConsentHash:member.hash,
  memberName:member.name,npcId:p.npcId,
  place:s.world.location,regionId:site.regionId,day,minute:now,
  ...(placeProof?{placeProof}:{}),
  untilDay:p.untilDay,task,minutes:0,...partial,
  acceptChance:null,draw:null,
  agencyBefore:before,agencyAfter:before,decision:q.decision,
  gmFirstDirectMemberResponse:true,
  originalGmResponse:structuredClone(scene),
  originalGmResponseHash:sourceHash,
  originalPresenceHash:presenceHash,
  noAdditionalNpcConsentRoll:true,
  noCompulsoryWork:true,noAutomaticPayOrStatus:true,
  noNewWorkResult:true,noNewGroupFundsSpent:true};
 C.event(s,'story',
  'The existing association records the member\'s own previously witnessed response to an optional task without authoring new work or consent.',details);
 const rw=Realm.ensure(s),group=G.lookup(rw,e.id),
  recorded=G.recordVoluntaryTask(rw,e.id,structuredClone(s.log.at(-1)));
 Agency._debug.logDecision(rw,Agency.ensure(rw),group,day,p.npcId,q.decision,{
  source:'gm-witnessed-independent-original-direct-member-task-v2',
  originalResponseHash:sourceHash,taskId:recorded.taskId,
  noCompelledWorkOrAdditionalNpcConsentRoll:true});
 if(Agency.ensure(rw).rngState!==before||s.world.minutes!==now)
  throw Error('Recording original member consent must not charge another willingness die or imaginary conversation time');
 return {discussed:true,groupId:e.id,npcId:p.npcId,
  taskId:recorded.taskId,task,
  decision:q.decision,heard:scene.text,
  memberAccepted:recorded.accepted,minutes:0,
  untilDay:p.untilDay,noAdditionalNpcConsentRoll:true,
  noAutomaticWork:true,noGuaranteedSuccess:true,
  noForcedDuty:true,noMemberFees:true,
  noNewMoneyOrLegalOffice:true};
}
function taskRequest(s,p={}){
 if(s?.mechanicsVersion===2)return witnessedDirectTaskRequest(s,p);
 fields(p,['groupId','npcId','task','untilDay']);
 const task=phrase(p.task),w0=Realm.peek(s),
  startDay=Math.floor(s.world.minutes/1440),
  npc=People.resolve(w0,p.npcId,s.world.location,startDay),
  e0=G.lookup(w0,p.groupId),
  m0=e0?.additionalMembers?.find(x=>x.actorId===npc?.actorId&&x.active!==false);
 if(!e0||e0.origin!=='player-declaration'||
  e0.founder.name!==s.player?.name||
  !m0||!npc||npc.name!==m0.name||
  npc.location!==s.world.location)
  throw Error('A real group founder must actually speak to a presently consenting member before proposing their own work');
 if(typeof p.task!=='string'||p.task.trim().length<30||p.task.length>750)
  throw Error('A work invitation must describe a real open-ended task, not force a preselected duty');
 if(!Number.isInteger(p.untilDay)||p.untilDay<startDay||
  p.untilDay>10000000)
  throw Error('A real nonretroactive task expiry day is required, without inventing a permanent compulsory obligation');
 if(s.battle||s.encounter||
  s.table?.combatants?.player?.status&&
   s.table.combatants.player.status!=='ok')
  throw Error('An immediate encounter or incapacitation prevents a considered voluntary work conversation');
 if((e0.voluntaryTasks||[]).some(x=>x.memberActorId===m0.actorId&&x.day===startDay))
  throw Error('A real member already considered a group task today; no repeated consent roll');
 const oldMinute=s.world.minutes;
 if(!People.resolve(w0,p.npcId,s.world.location,
  Math.floor((oldMinute+MINUTES)/1440)))
  throw Error('The original real person must remain present for the conversation');
 E.advance(s,MINUTES);W.finalizeTime(s,oldMinute);
 Health.sync(s,{source:'legacy'});
 const w=Realm.ensure(s),e=G.lookup(w,p.groupId),
  now=Math.floor(s.world.minutes/1440),
  member=e?.additionalMembers?.find(x=>
   x.actorId===m0.actorId&&x.hash===m0.hash&&x.active!==false),
  regionId=Places.location(s)?.regionId,placeProof=Places.originalSiteProof(s);
 if(!e||!member||!regionId||
  require('../world/atlas').R[regionId]?.polity!==e.polity||
  p.untilDay<now||
  (e.voluntaryTasks||[]).some(x=>x.memberActorId===m0.actorId&&x.day===now))
  throw Error('The original local voluntary membership is not available for this work conversation');
 const t=Agency.ensure(w),before=t.rngState,
  id='group_task_'+G.hash({
   groupId:e.id,npcId:p.npcId,task,
   minute:s.world.minutes,logIndex:s.log.length}).slice(0,22);
 const partial={groupStatusAtOffer:e.status,
  groupCompletedEfforts:e.completedEfforts,
  groupFailedEfforts:e.failedEfforts},
  acceptChance=G.voluntaryTaskChance(partial),
  draw=Agency.draw(t),
  decision=draw<acceptChance?'accepted':
   draw<Math.min(.92,acceptChance+.25)?'considering':'declined';
 const note=decision==='accepted'?
  'I can try to help with that work, but I make no promise that it will be done or succeed.':
  decision==='considering'?
  'I need to consider that work; do not count me as having agreed.':
  'I decline that task. My membership does not oblige me to do it.';
 const details={origin:G.VOLUNTARY_TASK,id,
  groupId:e.id,groupOriginHash:e.originHash,
  founder:e.founder.name,issuerActorId:'player',issuerWasPresent:true,
  memberActorId:member.actorId,memberConsentHash:member.hash,
  memberName:member.name,npcId:p.npcId,
  place:s.world.location,regionId,day:now,
  ...(placeProof?{placeProof}:{}),
  untilDay:p.untilDay,task,minutes:MINUTES,
  ...partial,acceptChance,draw,
  agencyBefore:before,agencyAfter:t.rngState,decision,
  noCompulsoryWork:true,noAutomaticPayOrStatus:true,
  noNewWorkResult:true,noNewGroupFundsSpent:true};
 C.event(s,'story',s.player.name+' asks '+npc.name+
  ' about voluntary association work. '+npc.name+
  ' decides independently: “'+note+'”',details);
 const result=G.recordVoluntaryTask(w,e.id,
  structuredClone(s.log[s.log.length-1]));
 Agency._debug.logDecision(w,t,e,now,p.npcId,decision,{
  taskId:result.taskId,originalWitnessHash:
   G.hash(s.log[s.log.length-1]),noForcedMemberDuty:true});
 return {discussed:true,groupId:e.id,npcId:p.npcId,
  taskId:result.taskId,task,
  decision,heard:note,minutes:MINUTES,
  untilDay:p.untilDay,
  noAutomaticWork:true,noGuaranteedSuccess:true,
  noForcedDuty:true,noMemberFees:true,
  noNewMoneyOrLegalOffice:true};
}

/*
 * A founder can initiate one real local conversation, but cannot select
 * either independent NPC's answer. The already accepted volunteer coordinator
 * first freely decides whether to issue an open-ended invitation; only then
 * can the second actual member freely consider it. Neither decision creates
 * completed work, a salary, a government office or treasury control.
 */
// A v2 coordinator has to FIRST personally accept the limited office in
// an original current GM conversation. This rule binds the source witness
// to the real scene log, existing member and present actor before delegating
// to the same original association mandate owner. No new legal power.
function witnessedCoordinatorMandate(s,p={}){
 if(s?.mechanicsVersion!==2)
  throw Error('Original v1 coordinator mandate mechanics remain the historical source');
 return C.atomic(s,trial=>witnessedCoordinatorMandateCore(trial,p));
}
function witnessedCoordinatorMandateCore(s,p={}){
 fields(p,['groupId','npcId','scope','untilDay','witnessIndex']);
 const scope=typeof p.scope==='string'?p.scope.trim():'',
  moment=s.world.minutes,day=Math.floor(moment/1440),
  w=Realm.peek(s),e=G.lookup(w,p.groupId),
  candidate=People.resolve(w,p.npcId,s.world.location,day,moment%1440),
  member=e?.additionalMembers?.find(x=>
   x.actorId===candidate?.actorId&&x.active!==false),
  site=Places.location(s),
  event=s.log?.[p.witnessIndex],q=event?.details,
  active=e?G.coordinatorStatus(w,e.id,{day}):null,
  presenceSeal=candidate?.presence?G.hash(candidate.presence):null;
 if(!Number.isInteger(p.witnessIndex)||p.witnessIndex<0||
  !e||e.origin!=='player-declaration'||e.founder.name!==s.player?.name||
  !candidate||!member||!site||
  A.LOCATION_REGION[s.world.location]!==site.regionId||
  A.R[site.regionId]?.polity!==e.polity||
  active?.mandateId!==null||s.battle||s.encounter||
  !Number.isInteger(p.untilDay)||p.untilDay<day||p.untilDay>10000000||
  scope.length<38||scope.length>520)
  throw Error('Only an existing local voluntary member may personally accept or decline a bounded, noncompulsory coordinator mandate');
 if(!event||event.type!=='story'||typeof event.text!=='string'||
  event.text.trim().length<45||event.text.length>600||
  event.day!==E.day(s)||event.time!==E.clock(s)||
  q?.origin!==G.GM_COORDINATION_RESPONSE||
  q.groupId!==e.id||q.groupOriginHash!==e.originHash||
  q.memberActorId!==member.actorId||q.memberConsentHash!==member.hash||
  q.scope!==scope||q.untilDay!==p.untilDay||
  q.location!==s.world.location||q.worldMinute!==moment||
  q.originalPresenceHash!==presenceSeal||
  !['accepted','declined'].includes(q.decision)||
  q.independentlyResponded!==true||
  q.notCompelledByPlayerOrEngine!==true||
  q.noExtraNpcConsentDie!==true)
  throw Error('Coordinator willingness must already be individually established in the actual GM scene, not invented by a group appointment action');
 const agency=Agency.ensure(w),rng=agency.rngState,
  id='group_coordination_'+G.hash({
   groupId:e.id,memberActorId:member.actorId,
   source:G.hash(event),scope,untilDay:p.untilDay}).slice(0,24);
 const result=G.offerCoordination(Realm.ensure(s),{
  id,groupId:e.id,memberActorId:member.actorId,
  regionId:site.regionId,place:s.world.location,
  startDay:day,untilDay:p.untilDay,scope,
  meetingWitness:event.text,gmWitness:structuredClone(event)});
 if(Agency.ensure(Realm.peek(s)).rngState!==rng||
  s.world.minutes!==moment)
  throw Error('Actually witnessed coordinator consent must not consume a random answer or artificial dialogue time');
 C.event(s,'story',
  'The voluntary group records a real independently witnessed limited coordinator response without granting an office, salary or command over members.',{
   origin:G.COORDINATION,roleId:result.id,
   groupId:e.id,memberActorId:member.actorId,
   gmResponseHash:G.hash(event),decision:q.decision,
   originalCoordinationSource:
    G.lookup(Realm.peek(s),e.id).coordinationMandates.at(-1).sourceHash,
   noExtraConsentRoll:true,noWorkOrSalary:true,
   worldMinute:moment});
 return {...result,originalGmResponseHash:G.hash(event),
  noAdditionalConsentRoll:true,noWorkPerformed:true,
  noLegalOfficeOrTreasuryCommand:true};
}

// Candidate v2 coordinator and recipient speak as autonomous individuals.
// The GM's two actually recorded answers are source inputs, not caller
// selected success flags. This reuses the ONE original voluntary-task ledger.
// The historical v1 two-draw response owner remains unchanged.
function witnessedCoordinatorTask(s,p={}){
 return C.atomic(s,trial=>witnessedCoordinatorTaskCore(trial,p));
}
function witnessedCoordinatorTaskCore(s,p={}){
 fields(p,['groupId','coordinatorNpcId','memberNpcId','task','untilDay',
  'issuerWitnessIndex','recipientWitnessIndex'],
  ['groupId','coordinatorNpcId','memberNpcId','task','untilDay',
   'issuerWitnessIndex']);
 const task=phrase(p.task),minute=s.world.minutes,day=Math.floor(minute/1440),
  place=s.world.location,w=Realm.peek(s),e=G.lookup(w,p.groupId),
  active=e?G.coordinatorStatus(w,e.id,{day}):null,
  mandate=e?.coordinationMandates?.find(x=>x.id===active?.mandateId),
  issuer=People.resolve(w,p.coordinatorNpcId,place,day,minute%1440),
  recipient=People.resolve(w,p.memberNpcId,place,day,minute%1440),
  issuerMember=e?.additionalMembers?.find(x=>
   x.actorId===issuer?.actorId&&x.active!==false),
  recipientMember=e?.additionalMembers?.find(x=>
   x.actorId===recipient?.actorId&&x.active!==false),
  site=Places.location(s),issuerEvent=s.log?.[p.issuerWitnessIndex],
  recipientEvent=p.recipientWitnessIndex===undefined?null:
   s.log?.[p.recipientWitnessIndex],first=issuerEvent?.details,
  second=recipientEvent?.details;
 if(!Number.isInteger(p.issuerWitnessIndex)||p.issuerWitnessIndex<0||
  p.recipientWitnessIndex!==undefined&&
   (!Number.isInteger(p.recipientWitnessIndex)||p.recipientWitnessIndex<0)||
  !e||e.origin!=='player-declaration'||e.founder.name!==s.player?.name||
  !mandate?.agreed||mandate.id!==active.mandateId||
  mandate.memberActorId!==issuerMember?.actorId||
  !issuer||!recipient||!issuerMember||!recipientMember||
  issuerMember.actorId===recipientMember.actorId||
  !site||A.R[site.regionId]?.polity!==e.polity||
  mandate.untilDay<day||
  !Number.isInteger(p.untilDay)||p.untilDay<day||
  p.untilDay>10000000||task.trim().length<30||task.length>750||
  s.battle||s.encounter||s.table?.combatants?.player?.status&&
  s.table.combatants.player.status!=='ok')
  throw Error('Only a real local current coordinator and separate voluntary member may independently discuss an optional, bounded task');
 const issuerPresenceHash=issuer.presence?G.hash(issuer.presence):null,
  recipientPresenceHash=recipient.presence?G.hash(recipient.presence):null;
 const valid=(event,details,origin,actorId,seal,presenceSeal)=>
  event?.type==='story'&&typeof event.text==='string'&&
  event.text.trim().length>=15&&event.text.length<=900&&
  event.day===E.day(s)&&event.time===E.clock(s)&&
  details?.origin===origin&&details.groupId===e.id&&
  details.groupOriginHash===e.originHash&&
  details.mandateId===mandate.id&&
  details.mandateSourceHash===mandate.sourceHash&&
  details.actorId===actorId&&details.memberConsentHash===seal&&
  details.originalPresenceHash===presenceSeal&&
  details.recipientActorId===recipientMember.actorId&&
  details.task===task&&details.untilDay===p.untilDay&&
  details.location===place&&details.worldMinute===minute&&
  details.independentlyResponded===true&&
  details.notCompelledByPlayerOrEngine===true&&
  details.noEngineWillingnessRoll===true;
 if(!valid(issuerEvent,first,G.GM_COORDINATOR_ISSUER,
   issuerMember.actorId,issuerMember.hash,issuerPresenceHash)||
   !['offered','declined'].includes(first.decision))
  throw Error('The original coordinator must independently choose whether to offer this exact task');
 const issuerAgreed=first.decision==='offered';
 if(issuerAgreed?
   (!valid(recipientEvent,second,G.GM_COORDINATOR_RECIPIENT,
    recipientMember.actorId,recipientMember.hash,recipientPresenceHash)||
    !['accepted','considering','declined'].includes(second.decision)):
   recipientEvent!==null)
  throw Error('Only an actual separate member answer after the coordinator voluntarily offered the work may be recorded');
 const decision=issuerAgreed?second.decision:'not-offered',
  t=Agency.ensure(w),rngBefore=t.rngState,
  scopeOverlap=Math.min(4,Agency._debug.common(mandate.scope,task)),
  context={scopeOverlap,groupStatusAtOffer:e.status,
   groupCompletedEfforts:e.completedEfforts,
   groupFailedEfforts:e.failedEfforts},
  issuerSource=G.hash(issuerEvent),
  recipientSource=recipientEvent?G.hash(recipientEvent):null,
  id='group_coordtask_'+G.hash({groupId:e.id,mandateId:mandate.id,
   recipientActorId:recipientMember.actorId,minute,task,
   issuerSource,recipientSource}).slice(0,23),
  originalSite=Places.originalSiteProof(s);
 const details={origin:G.COORDINATOR_TASK,id,
  groupId:e.id,groupOriginHash:e.originHash,
  originalFounder:e.founder.name,
  mandateId:mandate.id,mandateSourceHash:mandate.sourceHash,
  issuerActorId:issuerMember.actorId,issuerMembershipHash:issuerMember.hash,
  issuerName:issuerMember.name,issuerNpcId:p.coordinatorNpcId,
  memberActorId:recipientMember.actorId,memberConsentHash:recipientMember.hash,
  memberName:recipientMember.name,npcId:p.memberNpcId,
  issuerPresenceHash,recipientPresenceHash,
  issuerWasPresent:true,recipientWasPresent:true,founderWasPresent:true,
  place,regionId:site.regionId,day,minute,minutes:0,
  ...(originalSite?{placeProof:originalSite}:{}),
  untilDay:p.untilDay,roleScope:mandate.scope,task,...context,
  issuerChance:null,issuerDraw:null,issuerAgreed,
  recipientChance:null,recipientDraw:null,decision,
  agencyBefore:rngBefore,agencyAfter:rngBefore,
  gmFirstCoordinatorResponses:true,
  originalIssuerResponse:structuredClone(issuerEvent),
  originalRecipientResponse:recipientEvent?structuredClone(recipientEvent):null,
  originalIssuerResponseHash:issuerSource,
  originalRecipientResponseHash:recipientSource,
  noAdditionalNpcConsentRoll:true,noCompulsoryWork:true,
  noAutomaticPayOrStatus:true,noNewWorkResult:true,
  noNewGroupFundsSpent:true,noPublicOfficeOrTreasuryPower:true,
  noPlayerSelectedNpcAnswers:true};
 C.event(s,'story','The voluntary association records the two independently established responses about a possible task, without creating work or a compulsory obligation.',details);
 const result=G.recordVoluntaryTask(Realm.ensure(s),e.id,
  structuredClone(s.log.at(-1)));
 Agency._debug.logDecision(Realm.ensure(s),t,e,day,p.memberNpcId,
  decision,{source:'original-two-independent-gm-response-coordinator-task-v2',
   coordinatorActorId:issuerMember.actorId,
   issuerAgreed,taskId:result.taskId,issuerResponseHash:issuerSource,
   recipientResponseHash:recipientSource,noAdditionalNpcConsentRoll:true});
 if(t.rngState!==rngBefore||s.world.minutes!==minute)
  throw Error('GM-authored independently volunteered work cannot consume a second NPC consent die or imaginary dialogue time');
 return {discussed:true,groupId:e.id,
  coordinatorActorId:issuerMember.actorId,
  memberActorId:recipientMember.actorId,taskId:result.taskId,
  issuerAgreed,decision,memberAccepted:result.accepted,
  minutes:0,untilDay:p.untilDay,noCompulsoryWork:true,
  noGuaranteedWork:true,noInventedFundsOrPower:true,
  noAdditionalNpcConsentRoll:true};
}
function coordinatorTaskRequest(s,p={}){
 if(s?.mechanicsVersion===2)return witnessedCoordinatorTask(s,p);
 fields(p,['groupId','coordinatorNpcId','memberNpcId','task','untilDay']);
 const task=phrase(p.task),w0=Realm.peek(s),
  startDay=Math.floor(s.world.minutes/1440),
  place=s.world.location,
  e0=G.lookup(w0,p.groupId),
  coordinator=e0?G.coordinatorStatus(w0,e0.id,{day:startDay}):null,
  issuer=People.resolve(w0,p.coordinatorNpcId,place,startDay),
  recipient=People.resolve(w0,p.memberNpcId,place,startDay),
  issuerMember=e0?.additionalMembers?.find(x=>
   x.active!==false&&x.actorId===issuer?.actorId),
  recipientMember=e0?.additionalMembers?.find(x=>
   x.active!==false&&x.actorId===recipient?.actorId),
  role=e0?.coordinationMandates?.find(x=>x.id===coordinator?.mandateId);
 if(!e0||e0.origin!=='player-declaration'||
  e0.founder.name!==s.player?.name||
  !role||!role.agreed||
  coordinator.actorId!==issuerMember?.actorId||
  !issuer||!recipient||!issuerMember||!recipientMember||
  issuerMember.actorId===recipientMember.actorId||
  ![issuer,recipient].every(x=>x.location===place))
  throw Error('A genuine currently serving voluntary coordinator and a different consenting member must both actually be present');
 if(typeof p.task!=='string'||p.task.trim().length<30||p.task.length>750)
  throw Error('A real freely described work opportunity is needed, not a fixed mandated task');
 if(!Number.isInteger(p.untilDay)||p.untilDay<startDay||
  p.untilDay>10000000)
  throw Error('The proposed optional opportunity needs an actual later expiry day');
 if(s.battle||s.encounter||
  s.table?.combatants?.player?.status&&
   s.table.combatants.player.status!=='ok')
  throw Error('An urgent encounter prevents this considered voluntary group discussion');
 if((e0.voluntaryTasks||[]).some(x=>
  x.memberActorId===recipientMember.actorId&&x.day===startDay))
  throw Error('This person has already considered an optional association work request today');
 const endDay=Math.floor((s.world.minutes+20)/1440);
 if(role.untilDay<endDay||p.untilDay<endDay||
  !People.resolve(w0,p.coordinatorNpcId,place,endDay)||
  !People.resolve(w0,p.memberNpcId,place,endDay))
  throw Error('Both actual members and their voluntarily accepted coordination must last through the conversation');
 const beforeMinute=s.world.minutes;
 E.advance(s,20);W.finalizeTime(s,beforeMinute);
 Health.sync(s,{source:'legacy'});
 const w=Realm.ensure(s),e=G.lookup(w,p.groupId),
  day=Math.floor(s.world.minutes/1440),minute=s.world.minutes,
  actualIssuer=People.resolve(w,p.coordinatorNpcId,place,day),
  actualRecipient=People.resolve(w,p.memberNpcId,place,day),
  active=e?G.coordinatorStatus(w,e.id,{day}):null,
  actualRole=e?.coordinationMandates?.find(x=>x.id===role.id);
 if(!e||!actualIssuer||!actualRecipient||
  active.mandateId!==role.id||
  actualRole?.sourceHash!==role.sourceHash||
  !e.additionalMembers.some(x=>
   x.active!==false&&x.actorId===issuerMember.actorId&&
   x.hash===issuerMember.hash)||
  !e.additionalMembers.some(x=>
   x.active!==false&&x.actorId===recipientMember.actorId&&
   x.hash===recipientMember.hash))
  throw Error('The original limited mandate and both distinct actual consenting people must remain present');
 const t=Agency.ensure(w),agencyBefore=t.rngState,
  scopeOverlap=Math.min(4,Agency._debug.common(actualRole.scope,task)),
  context={scopeOverlap,groupStatusAtOffer:e.status,
   groupCompletedEfforts:e.completedEfforts,
   groupFailedEfforts:e.failedEfforts},
  issuerChance=G.coordinatorTaskOfferChance(context),
  issuerDraw=Agency.draw(t),issuerAgreed=issuerDraw<issuerChance,
  recipientChance=issuerAgreed?G.voluntaryTaskChance(context):null,
  recipientDraw=issuerAgreed?Agency.draw(t):null,
  decision=!issuerAgreed?'not-offered':
   recipientDraw<recipientChance?'accepted':
   recipientDraw<Math.min(.92,recipientChance+.25)?
    'considering':'declined';
 const id='group_coordtask_'+G.hash({
  groupId:e.id,mandateId:role.id,
  recipientActorId:recipientMember.actorId,minute,task}).slice(0,23);
 const regionId=A.LOCATION_REGION[place];
 if(!A.R[regionId]||A.R[regionId].polity!==e.polity)
  throw Error('A local jurisdiction cannot be inferred from a fictional place');
 const details={origin:G.COORDINATOR_TASK,id,
  groupId:e.id,groupOriginHash:e.originHash,
  originalFounder:e.founder.name,
  mandateId:role.id,mandateSourceHash:role.sourceHash,
  issuerActorId:issuerMember.actorId,
  issuerMembershipHash:issuerMember.hash,
  issuerName:issuerMember.name,issuerNpcId:p.coordinatorNpcId,
  memberActorId:recipientMember.actorId,
  memberConsentHash:recipientMember.hash,
  memberName:recipientMember.name,npcId:p.memberNpcId,
  issuerPresenceHash:actualIssuer.presence?
   G.hash(actualIssuer.presence):null,
  recipientPresenceHash:actualRecipient.presence?
   G.hash(actualRecipient.presence):null,
  issuerWasPresent:true,recipientWasPresent:true,founderWasPresent:true,
  place,regionId,day,minute,minutes:20,
  untilDay:p.untilDay,roleScope:role.scope,task,...context,
  issuerChance,issuerDraw,issuerAgreed,
  recipientChance,recipientDraw,decision,
  agencyBefore,agencyAfter:t.rngState,
  noCompulsoryWork:true,noAutomaticPayOrStatus:true,
  noNewWorkResult:true,noNewGroupFundsSpent:true,
  noPublicOfficeOrTreasuryPower:true,
  noPlayerSelectedNpcAnswers:true};
 C.event(s,'story',
  s.player.name+' asks whether the existing volunteer coordinator '+
  issuerMember.name+' wishes to discuss a possible task with '+
  recipientMember.name+'. The coordinator independently '+
  (issuerAgreed?'makes the optional request':'does not offer the task')+
  (issuerAgreed?'; the other member independently responds '+decision+'.':'.'),
  details);
 const result=G.recordVoluntaryTask(w,e.id,
  structuredClone(s.log.at(-1)));
 Agency._debug.logDecision(w,t,e,day,p.memberNpcId,decision,{
  source:'witnessed-original-independent-coordinator-work-request',
  coordinatorActorId:issuerMember.actorId,
  issuerAgreed,taskId:result.taskId,
  sourceHash:G.hash(s.log.at(-1)),
  noCompelledWorkOrNewGroupMoney:true});
 return {discussed:true,groupId:e.id,
  coordinatorActorId:issuerMember.actorId,
  memberActorId:recipientMember.actorId,
  taskId:result.taskId,task,issuerAgreed,
  decision,memberAccepted:result.accepted,
  minutes:20,untilDay:p.untilDay,
  noCompulsoryWork:true,noGuaranteedWork:true,
  noInventedFundsOrPower:true};
}

function taskStatus(s,p={}){
 fields(p,['groupId']);
 if(typeof p.groupId!=='string')
  throw Error('A real founded group ID is required for historical member tasks');
 const w=Realm.peek(s),e=G.lookup(w,p.groupId),
  regionId=Places.location(s)?.regionId,
  here=A.R[regionId]?.polity;
 if(!e||e.origin!=='player-declaration'||
  e.founder.name!==s.player?.name||
  here!==e.polity)
  throw Error('Only the actual local founder can see the group members’ privately witnessed work answers');
 return {groupId:e.id,
  tasks:G.voluntaryTaskStatus(w,e.id,{day:Math.floor(s.world.minutes/1440)}),
  note:'Independent member responses are real; a request cannot force labor, funds, a task outcome, an office or a contract.'};
}

// Connect the ORIGINAL independently chosen bounded group responsibility
// to real, physically present consenting members, including GM-established
// places. This does not hire a worker, move an asset or complete service.
// A new GM-first v2 response belongs to the member's actual conversation.
// It is not a second role-consent lottery or a fabricated work assignment.
// The original group source owner signs its existing INTERNAL_ROLE ledger.
function witnessedResponsibility(s,p={}){
 fields(p,['groupId','npcId','title','scope','untilDay','recognisedReportId','witnessIndex'],
  ['groupId','npcId','title','scope','untilDay','witnessIndex']);
 if(!Number.isInteger(p.witnessIndex)||p.witnessIndex<0)
  throw Error('An actually witnessed independent group role response is required');
 const title=typeof p.title==='string'?p.title.trim():'',
  scope=typeof p.scope==='string'?p.scope.trim():'',
  minute=s.world.minutes,day=Math.floor(minute/1440),place=s.world.location,
  w=Realm.peek(s),group=G.lookup(w,p.groupId),site=Places.location(s),
  person=People.resolve(w,p.npcId,place,day,minute%1440),
  member=group?.additionalMembers?.find(m=>
   m.actorId===person?.actorId&&m.active!==false),
  reply=s.log?.[p.witnessIndex],q=reply?.details;
 if(title.length<7||title.length>110||scope.length<35||scope.length>530||
  !Number.isInteger(p.untilDay)||p.untilDay<day||p.untilDay>10000000||
  !group||group.origin!=='player-declaration'||
  group.founder.name!==s.player?.name||!member||
  !site||A.R[site.regionId]?.polity!==group.polity||
  !person||person.actorId!==member.actorId||person.name!==member.name||
  s.battle||s.encounter||s.table?.combatants?.player?.status&&
  s.table.combatants.player.status!=='ok')
  throw Error('A real temporary role requires an active voluntary member, same actual site and able founder');
 if(!reply||reply.type!=='story'||typeof reply.text!=='string'||
  reply.text.trim().length<12||reply.text.length>900||
  reply.day!==E.day(s)||reply.time!==E.clock(s)||
  q?.origin!==G.GM_ROLE_RESPONSE||
  q.groupId!==group.id||q.groupOriginHash!==group.originHash||
  q.memberActorId!==member.actorId||q.memberConsentHash!==member.hash||
  q.roleTitle!==title||q.scope!==scope||
  q.untilDay!==p.untilDay||q.place!==place||
  q.worldMinute!==minute||
  q.originalShiftHash!==(person.presence?G.hash(person.presence):null)||
  !['accepted','declined'].includes(q.decision)||
  q.independentlyResponded!==true||
  q.notCompelledByPlayerOrEngine!==true||
  q.noEngineRoleConsentRoll!==true)
  throw Error('Only an original personally witnessed member choice on this exact role is mechanically valid');
 const report=p.recognisedReportId;
 if(report!==undefined){
  const recognised=G.recognisedRoleProof(w,member.actorId,report,day,site.regionId),
   actor=w.emergentPeople?.people?.[member.actorId.slice(9)];
  if(!recognised||!actor||
   !require('./world-practice').professionalRecognition(s,actor).some(x=>
    x.reportId===report&&x.acknowledged&&x.publicFromDay<=day))
   throw Error('A real separately recognised public report is required, never title prestige alone');
 }
 const siteProof=Places.originalSiteProof(s),
  id='group_role_'+G.hash({groupId:group.id,
   memberActorId:member.actorId,title,scope,minute}).slice(0,24),
  witnessedOffer=s.player.name+' asks '+member.name+' at '+place+
   ' to consider the specific freely described responsibility "'+title+
   '" without employment, mandatory service or assumed completion.',
  beforeRng=Agency.ensure(w).rngState;
 const result=G.proposeVoluntaryRole(Realm.ensure(s),{
  id,groupId:group.id,memberActorId:member.actorId,
  title,scope,startDay:day,untilDay:p.untilDay,
  regionId:site.regionId,place,witness:witnessedOffer,
  ...(report!==undefined?{recognisedReportId:report}:{}),
  ...(siteProof?{siteMinute:minute,placeProof:siteProof}:{}),
  gmResponseWitness:structuredClone(reply)});
 if(Agency.ensure(Realm.peek(s)).rngState!==beforeRng||
  s.world.minutes!==minute)
  throw Error('GM-owned group role decision cannot spend an extra NPC draw or dialogue clock');
 C.event(s,'story',
  'The existing voluntary association records '+member.name+
  "'s independently witnessed answer concerning the limited group responsibility.",{
   origin:G.INTERNAL_ROLE,roleId:id,groupId:group.id,
   originalRoleResponseHash:G.hash(reply),
   memberActorId:member.actorId,roleSourceHash:
    G.lookup(Realm.peek(s),group.id).internalRoles.at(-1).sourceHash,
   place,day,minutes:0,independentChoice:result.status,
   noNewWorkOrMemberDues:true,noExtraConsentRoll:true});
 return {...result,npcId:p.npcId,title,scope,untilDay:p.untilDay,
  actualMinutes:0,noExtraNpcConsentRoll:true,noAutomaticEmployment:true,
  noNewResourcesOrFacility:true,noCompulsoryWork:true};
}
function offerResponsibility(s,p={}){
 if(s?.mechanicsVersion===2)
  return C.atomic(s,trial=>witnessedResponsibility(trial,p));
 fields(p,['groupId','npcId','title','scope','untilDay','recognisedReportId'],['groupId','npcId','title','scope','untilDay']);
 const title=typeof p.title==='string'?p.title.trim():'',
  scope=typeof p.scope==='string'?p.scope.trim():'',
  place=s.world.location,old=s.world.minutes,
  day=Math.floor(old/1440),endDay=Math.floor((old+MINUTES)/1440);
 if(title.length<7||title.length>110||scope.length<35||scope.length>530||
  !Number.isInteger(p.untilDay)||p.untilDay<endDay||p.untilDay>10000000)
  throw Error('Offer a real temporary practical responsibility, actual scope and future end day; never a salary, consent or chosen work result');
 if(s.encounter||s.battle||
  s.table?.combatants?.player?.status&&
   s.table.combatants.player.status!=='ok')
  throw Error('A dangerous encounter or incapacity prevents a considered in-person responsibility discussion');
 const w0=Realm.peek(s),e0=G.lookup(w0,p.groupId),
  member=e0?.additionalMembers?.find(x=>
   x.active!==false&&x.witness?.details?.npcId===p.npcId),
  person=member?People.resolve(w0,p.npcId,place,day):null,
  site=Places.location(s);
 if(!e0||e0.origin!=='player-declaration'||
  e0.founder.name!==s.player?.name||!member||!person||
  person.name!==member.name||person.actorId!==member.actorId||
  !site||A.R[site.regionId]?.polity!==e0.polity||
  !People.resolve(w0,p.npcId,place,endDay))
  throw Error('Only a real local founder and a genuinely present, freely joined member can discuss their bounded responsibilities');
 if((e0.internalRoles||[]).some(x=>
   x.memberActorId===member.actorId&&x.title===title&&
   x.startDay===endDay))
  throw Error('The same member has already considered this exact responsibility today');
 const recognition=p.recognisedReportId===undefined?null:
  G.recognisedRoleProof(w0,member.actorId,p.recognisedReportId,day,site.regionId);
 if(p.recognisedReportId!==undefined){
  const actor=w0.emergentPeople?.people?.[member.actorId.slice(9)];
  if(!recognition||!actor||!require('./world-practice').professionalRecognition(s,actor).some(x=>x.reportId===p.recognisedReportId&&x.acknowledged&&x.publicFromDay<=day)||
   (e0.internalRoles||[]).some(x=>x.memberActorId===member.actorId&&x.source.recognisedWork?.reviewSeal===recognition.reviewSeal))
   throw Error('A genuinely acknowledged unused public local report is required before proposing this role');
 }
 const originalSite=Places.originalSiteProof(s);
 E.advance(s,MINUTES);W.finalizeTime(s,old);
 Health.sync(s,{source:'legacy'});
 const w=Realm.ensure(s),e=G.lookup(w,p.groupId),
  currentDay=Math.floor(s.world.minutes/1440),
  current=People.resolve(w,p.npcId,place,currentDay),
  m=e?.additionalMembers?.find(x=>x.actorId===member.actorId&&
   x.active!==false&&x.hash===member.hash);
 if(!e||!m||!current||current.actorId!==m.actorId)
  throw Error('The member must still freely belong and actually be present after the original conversation time');
 const id='group_role_'+G.hash({groupId:e.id,
  memberActorId:m.actorId,title,scope,minute:s.world.minutes}).slice(0,24),
  witness=s.player.name+' asks '+m.name+' in person at '+place+
   ' to consider the temporary practical responsibility "'+title+
   '". Their agreement, continued membership and later work are not assumed.';
 const result=G.proposeVoluntaryRole(w,{id,groupId:e.id,
  memberActorId:m.actorId,title,scope,startDay:currentDay,
  untilDay:p.untilDay,regionId:site.regionId,place,witness,
  ...(recognition?{recognisedReportId:recognition.reportId}:{}),
  ...(originalSite?{siteMinute:s.world.minutes,placeProof:originalSite}:{})});
 C.event(s,'story',s.player.name+' asks '+m.name+' whether they would voluntarily take responsibility as '+
  title+'. '+(result.agreed?m.name+' accepts the limited responsibility.':
   m.name+' declines the responsibility without penalty.'),{
  origin:G.INTERNAL_ROLE,roleId:id,groupId:e.id,
  memberActorId:m.actorId,roleSourceHash:e.internalRoles.at(-1).sourceHash,
  place,day:currentDay,minutes:MINUTES,independentChoice:result.status,
  noWorkPerformed:true,noWagesOrAccreditation:true,
  noPropertyOrCompulsoryService:true});
 return {...result,npcId:p.npcId,title,scope,
  untilDay:p.untilDay,actualMinutes:MINUTES,
  originalMemberResponsibilityOwner:true,noAutomaticEmployment:true,
  noNewResourcesOrFacility:true};
}
function responsibilityStatus(s,p={}){
 fields(p,['groupId']);
 const w=Realm.peek(s),e=G.lookup(w,p.groupId),
  site=Places.location(s);
 if(!e||e.origin!=='player-declaration'||
  e.founder.name!==s.player?.name||
  A.R[site?.regionId]?.polity!==e.polity)
  throw Error('Only a real local founder can inspect their own privately witnessed volunteer responsibilities');
 return {groupId:e.id,responsibilities:
  G.voluntaryRoleStatus(w,e.id,{day:Math.floor(s.world.minutes/1440)}),
  note:'These are individual independent time-limited practical responsibilities, not paid contracts, owned facilities, completed work, qualifications or control over others.'};
}

// Source-link ONE real, independently chosen original career work check to
// a member's already accepted voluntary group responsibility, at the same
// genuinely visited physical site. No new work resolver or employee payroll.
function observeResponsibilityWork(s,p={}){
 // A meaningful v2 work change must be atomic with its group attribution.
 // The worker's genuine one original Career.work check is NEVER repeated
 // merely because a separate group linkage cannot be source-verified.
 if(s?.mechanicsVersion===2)
  return C.atomic(s,trial=>observeResponsibilityWorkCore(trial,p));
 return observeResponsibilityWorkCore(s,p); // Exact historical v1 behaviour.
}
function observeResponsibilityWorkCore(s,p={}){
 const v2=s?.mechanicsVersion===2;
 fields(p,v2?['groupId','roleId','npcId','witnessIndex']:
  ['groupId','roleId','npcId']);
 if(v2&&(!Number.isInteger(p.witnessIndex)||p.witnessIndex<0))
  throw Error('A real GM-witnessed independent decision to work is required, not a selected willingness result');
 const day=Math.floor(s.world.minutes/1440),w=Realm.peek(s),
  e=G.lookup(w,p.groupId),role=e?.internalRoles?.find(x=>x.id===p.roleId),
  member=e?.additionalMembers?.find(x=>
   x.actorId===p.npcId&&x.hash===role?.memberConsentHash&&
   (x.active!==false||x.departure?.day>day)),
  place=Places.location(s),personal=People.resolve(w,p.npcId,s.world.location,day),
  person=typeof p.npcId==='string'&&p.npcId.startsWith('emergent:')?
   w.emergentPeople?.people?.[p.npcId.slice('emergent:'.length)]:null;
 if(!e||e.origin!=='player-declaration'||
  e.founder.name!==s.player?.name||
  !place||A.R[place.regionId]?.polity!==e.polity||
  !role?.agreed||role.memberActorId!==p.npcId||
  day<role.startDay||day>role.untilDay||
  role.source.place!==s.world.location||
  !member||!personal?.presence||!person||
  person.origin!=='gm-witnessed-lived-person-v1'||
  !require('../world/person-careers').verify(person)||
  !person.career?.authoredDuties?.some(x=>
   x.status==='available'&&x.regionId===person.regionId))
  throw Error('A genuinely present GM professional with an authored duty must have freely accepted an unexpired group role at this exact place; no presumed employee, assignment or remote shift');
 const originalShift=structuredClone(personal.presence),
  beforeWorkCount=person.career.workCount,
  gmWitness=v2?structuredClone(s.log?.[p.witnessIndex]):undefined;
 // Candidate v2 worker intent is genuinely witnessed before the original
 // physical task. It cannot be inferred from role membership or the founder.
 const witnessed=require('../world/emergent-people').observeLocalWork(s,
  v2?{npcId:p.npcId,witnessIndex:p.witnessIndex}:{npcId:p.npcId});
 if(!v2&&!witnessed.freelyAgreed)
  return {...witnessed,groupId:e.id,roleId:role.id,
   roleWorkRecorded:false,noCompulsoryService:true,noGroupPayroll:true};
 const current=Realm.peek(s),worker=current.emergentPeople?.people?.[person.id],
  event=s.log.at(-1),observed=s.table?.personWorkWitnesses?.records?.at(-1),
  receipt=worker?.career?.workReceipts?.at(-1);
 const properWitness=v2?
  witnessed.witnessed===true&&
  witnessed.originalWorkReceiptHash===receipt?.sourceHash&&
  event?.details?.origin==='gm-witnessed-independent-professional-work-v2'&&
  event.details.originalWitnessHash===G.hash(gmWitness)&&
  event.details.originalWorkHash===receipt?.sourceHash&&
  event.details.noWillingnessRollOrPlayerSkillAward===true:
  event?.details?.origin==='local-independent-person-work-witness-v1'&&
  event.details.localWorkSourceHash===receipt?.sourceHash;
 if(!worker||worker.career.workCount!==beforeWorkCount+1||
  !receipt||!event||!properWitness||
  observed?.witnessHash!==G.hash(event)||
  observed.npcId!==p.npcId)
  throw Error('The original independent work owner did not confirm exactly one witnessed career receipt');
 const linked=G.retainOriginalRoleWork(current,e.id,{
  roleId:role.id,npcId:p.npcId,shift:originalShift,
  event:structuredClone(event),workReceipt:structuredClone(receipt),
  ...(v2?{originalGmWorkWitness:gmWitness}:{})});
 return {...witnessed,groupId:e.id,roleId:role.id,
  roleWorkRecorded:true,originalRoleWorkId:linked.serviceId,
  originalWorkHash:linked.originalWorkHash,
  noAdditionalRollOrTime:true,noGroupPayrollOrExtraTraining:true,
  noAssertionThatGroupProjectFinished:true};
}
function responsibilityWorkStatus(s,p={}){
 fields(p,['groupId','roleId'],['groupId']);
 const w=Realm.peek(s),e=G.lookup(w,p.groupId),
  site=Places.location(s);
 if(!e||e.origin!=='player-declaration'||
  e.founder.name!==s.player?.name||
  A.R[site?.regionId]?.polity!==e.polity)
  throw Error('Only the original local group founder may read independently witnessed private member service');
 return G.roleWorkStatus(w,e.id,{roleId:p.roleId});
}


/*
 * A founder can study a genuinely demonstrated ordinary professional method
 * at the real group's site. This is a witnessed independent learner practice
 * using the ORIGINAL mastery d20, not an extra teacher roll or a college
 * accreditation. The instructor already voluntarily worked and succeeded.
 */
function studyWitnessedGroupMethod(s,p={}){
 fields(p,['groupId','serviceId','skill','focus','minutes'],
  ['groupId','serviceId','skill','focus']);
 const Mastery=require('./mastery-lifepath'),Careers=require('../world/person-careers');
 const w=Realm.peek(s),e=G.lookup(w,p.groupId),
  row=e?.roleWork?.find(x=>x.id===p.serviceId),q=row?.source,
  role=e?.internalRoles?.find(x=>x.id===q?.roleId),
  site=Places.location(s),day=Math.floor(s.world.minutes/1440),
  teacher=q?.memberActorId?.startsWith('emergent:')?
   w?.emergentPeople?.people?.[q.personId]:null,
  job=q?.originalCareerReceipt?.source?.task,
  duty=teacher?.career?.authoredDuties?.find(d=>d.id===job?.authoredDutyId);
 if(!e||e.origin!=='player-declaration'||
   e.founder.name!==s.player?.name||!site||
   site.id!==q?.location||A.R[site.regionId]?.polity!==e.polity||
   !row||row.study!==undefined||!G.verifyRoleWork(e,row,w)||
   !role?.agreed||!q||q.day!==day||
   !teacher||!Careers.verify(teacher)||
   !job||q.originalCareerReceipt.source.outcome?.success!==true||
   !duty||duty.method!==job.method||duty.method!==p.skill||
   duty.domain!=='education'||
   !/teach|instruct|guide|demonstrat|mentor|coach/i.test(
    duty.role+' '+duty.goal)||
   typeof p.skill!=='string'||!Object.hasOwn(s.player.skills||{},p.skill))
  throw Error('Study needs this site, a recent genuinely successful original educational duty, and an unused consented member-work witness; no assumed teacher, facility or curriculum');
 // The worker's original demonstration exists already. A different
 // session or remote scholar cannot be manufactured by the study request.
 const work=q.originalCareerReceipt.source;
 const practice={path:'profession',skill:p.skill,
  focus:p.focus,minutes:p.minutes??60};
 Mastery.validateAction(s,practice); // No teacher/resource mutation on invalid work.
 const began=s.world.minutes;
 const studied=Mastery.practice(s,practice); // Exactly ONE original learner check.
 const mastery=Mastery.current(s,'profession',p.skill),
  event=mastery.record?.events?.at(-1);
 if(!event||event.fromMinute!==began||!event.checkHash)
  throw Error('The original learner mastery did not produce its actual source receipt');
 const source={origin:'witnessed-original-group-method-study-v1',
  groupId:e.id,serviceId:row.id,roleId:role.id,
  originalRoleHash:role.sourceHash,originalWorkHash:row.workReceiptHash,
  teacherId:q.memberActorId,learner:s.player.name,
  skill:p.skill,focus:p.focus,masteryKey:mastery.id,
  masteryCheckHash:event.checkHash,earnedProgress:studied.earnedProgress,
  masteryEvent:structuredClone(event),masteryEventHash:G.hash(event),
  fromMinute:began,throughMinute:s.world.minutes,
  noExtraTeacherRoll:true,noFreeRankOrTeachingLicence:true};
 row.study={source,sourceHash:G.hash(source)};
 if(!G.verifyRoleWork(e,row,Realm.peek(s)))
  throw Error('The original group work and learner practice sources did not reconcile');
 C.event(s,'progress','You practise the observed '+p.skill+
  ' method at '+site.name+' after its genuine local demonstration.',{
   origin:source.origin,groupId:e.id,serviceId:row.id,
   teacherId:q.memberActorId,originalWorkHash:row.workReceiptHash,
   masteryCheckHash:event.checkHash,noAdditionalTeacherRoll:true,
   noTeachingLicenceOrInstitutionalPay:true});
 return {...studied,groupId:e.id,serviceId:row.id,
  teacherId:q.memberActorId,originalWorkHash:row.workReceiptHash,
  witnessedStudy:true,noExtraTeacherRollOrWage:true,
  noAutomaticSkillRankOrAcademyAccreditation:true};
}

module.exports={GM_INVITATION_RESPONSE,invitation,status,taskRequest,witnessedCoordinatorMandate,coordinatorTaskRequest,taskStatus,offerResponsibility,responsibilityStatus,observeResponsibilityWork,responsibilityWorkStatus,studyWitnessedGroupMethod};
