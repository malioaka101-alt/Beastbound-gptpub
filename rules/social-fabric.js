'use strict';
// Public household charters and slow correspondence. Never invent an audience,
// kinship, aristocratic title, awakened bloodline or friendly NPC decision.
const Crypto=require('node:crypto');
const E=require('../engine.js'),C=require('./core'),
 W=require('./world'),H=require('./unified'),
 Atlas=require('../world/atlas'),Houses=require('../world/social-houses'),Realm=require('../world/simulation');
const OPEN=8*60,CLOSE=18*60,READ=15,POST=12,COLLECT=8;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const publicHouse=h=>({
 id:h.id,name:h.name,kind:h.kind,
 polity:Atlas.P[h.polity].name,publicRole:h.role,duty:h.duty,
 politicalStatus:h.politicalStatus
});
const localPolity=s=>Atlas.R[Atlas.LOCATION_REGION[s.world?.location]]?.polity||null;
function exact(p,keys){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>!keys.includes(k))||
    keys.some(k=>!Object.hasOwn(p,k)))
  throw Error('Only an actual known household and supported civic action can be requested; titles, replies, bloodlines and favour cannot be caller-selected');
}
function civic(s,mins){
 const registrar=E.NPCS.elira;
 if(!registrar||registrar.location!=='crossing'||
    registrar.profession!=='Guild registrar'||
    s.world?.location!=='crossing'||
    Atlas.P[localPolity(s)]?.id!=='reedmarch')
  throw Error('This first civic correspondence route exists at the actual Morrowfen Crossing guild registrar');
 if(s.battle||s.encounter)
  throw Error('An active wildlife threat or battle cannot be converted into a peaceful guild appointment');
 const health=s.table?.combatants?.player;
 if(health&&health.status!=='ok')
  throw Error('An incapacitated character cannot conduct an unsupervised legal appointment');
 const minute=s.world.minutes%1440;
 if(minute<OPEN||minute+mins>CLOSE)
  throw Error('The existing guild registrar operates during actual daytime appointment hours');
 return registrar;
}
function ledger(s){
 s.table||={};
 s.table.socialFabric||={inquiries:[],letters:[]};
 const l=s.table.socialFabric;
 if(!Array.isArray(l.inquiries)||!Array.isArray(l.letters))
  throw Error('Invalid household social history must be reconciled, not guessed');
 return l;
}
function status(s,p={}){
 exact(p,[]);
 const local=localPolity(s);
 const own=s.player?.family&&typeof s.player.family==='object'?
  {...s.player.family}:null;
 const w=Realm.peek(s),day=Math.floor(s.world.minutes/1440);
 const entries=Houses.catalog(w,{publicOnly:true,day}).filter(h=>h.polity===local).map(publicHouse);
 const l=s.table?.socialFabric;
 const known=Array.isArray(l?.inquiries)?l.inquiries.map(rec=>{
  const h=Houses.lookup(w,rec.houseId);
  return h?{
   houseId:h.id,name:h.name,consultedDay:rec.day,
   elder:h.elder,relative:h.relative,relation:h.relation,
   publiclyDeclaredDispute:h.dispute,recordedTradition:h.heritage,
   kinshipToPlayer:'unverified'
  }:null;
 }).filter(Boolean).slice(-30):[];
 const mail=Array.isArray(l?.letters)?l.letters.filter(m=>!m.applicantActorId).map(m=>({
  letterId:m.letterId,houseId:m.houseId,purpose:m.purpose,
  state:m.state==='held_at_registry'&&s.world.location!=='crossing'?
   'reply awaiting pickup at Morrowfen guild':m.state,
  postedDay:Math.floor(m.postedAtMinute/1440)+1,
  // A response is not known until the player ACTUALLY collects it.
  response:m.state==='collected'?m.response:null,
  responseDay:m.state==='collected'?m.responseDay:null
 })).slice(-25):[];
 return {polity:Atlas.P[local]?.name||'unregistered',
   government:Atlas.P[local]?.government||null,
   familyBackground:own,localPublicHouses:entries,
   emergingGroups:Realm.publicEmergentGroups(s).groups,knownCharters:known,letters:mail,
   earnedCivicRegard:Object.fromEntries(Object.entries(l?.civicRegard||{}).filter(([id])=>
    known.some(x=>x.houseId===id))),
   note:'Public notice and personal acquaintance differ from kinship, membership, office, hereditary power or an offered private audience.'};
}
function inquire(s,p={}){
 exact(p,['houseId']);
 const h=Houses.lookup(Realm.peek(s),p.houseId,{
  publishedOnly:true,day:Math.floor(s.world.minutes/1440)});
 if(!h||h.polity!==localPolity(s)||h.polity!=='reedmarch')
  throw Error('The household must be an actual locally filed publicly accessible lineage, not a distant or invented clan');
 const npc=civic(s,READ),t=s.table?.socialFabric,
  today=E.day(s);
 if(t?.inquiries?.some(x=>x.houseId===h.id&&x.day===today))
  throw Error('The same public family charter has already been examined today');
 const start=s.world.minutes;
 E.advance(s,READ);W.finalizeTime(s,start);H.sync(s,{source:'legacy'});
 C.event(s,'story',(h.source==='New Beastbound regional household authoring linked to existing world/atlas.js political charter'?
  'A filed public household charter': 'A self-declared published association notice')+
  ' for '+h.name+' is consulted at the Morrowfen guild desk.',{
  origin:'witnessed-public-household-charter',
  houseId:h.id,polity:h.polity,registrar:npc.name,location:'crossing',
  elder:h.elder,relative:h.relative,relation:h.relation,
  publicDuty:h.duty,readMinutes:READ
 });
 const ev=s.log[s.log.length-1],l=ledger(s),eventHash=hash(ev);
 l.inquiries.push({houseId:h.id,day:today,worldMinute:s.world.minutes,
  eventIndex:s.log.length-1,eventHash,
  source:h.source});
 if(l.inquiries.length>90)l.inquiries.splice(0,l.inquiries.length-90);
 return {consulted:true,house:publicHouse(h),elder:h.elder,
  relative:h.relative,relation:h.relation,
  dispute:h.dispute,tradition:h.heritage,
  source:h.source==='New Beastbound regional household authoring linked to existing world/atlas.js political charter'? 'actual Morrowfen guild public registry':'actual self-declared locally published association notice',
  minutes:READ,knowledgeOnly:true,noAutomaticKinship:true,
  noGrantedRank:true,noAutomaticBloodline:true};
}
function lastWitness(s,h){
 const l=s.table?.socialFabric,visits=l?.inquiries;
 const inquiry=Array.isArray(visits)?[...visits].reverse().find(x=>x.houseId===h.id):null;
 if(!inquiry||!Number.isInteger(inquiry.worldMinute)||
   s.world.minutes-inquiry.worldMinute>30*1440||
   !Number.isInteger(inquiry.eventIndex)||inquiry.eventIndex<0||
   inquiry.eventIndex>=s.log.length||
   typeof inquiry.eventHash!=='string'||inquiry.eventHash.length!==64)
  throw Error('A recent actually witnessed charter consultation is required before contacting this household');
 const ev=s.log[inquiry.eventIndex];
 if(ev?.type!=='story'||ev.details?.origin!=='witnessed-public-household-charter'||
   ev.details.houseId!==h.id||ev.details.polity!==h.polity||
   ev.details.registrar!==E.NPCS.elira.name||
   ev.details.publicDuty!==h.duty||hash(ev)!==inquiry.eventHash)
  throw Error('Household charter provenance cannot be verified against the original local registrar event');
 return inquiry;
}
function request(s,p={}){
 exact(p,['houseId','purpose']);
 const h=Houses.lookup(Realm.peek(s),p.houseId,{
  publishedOnly:true,day:Math.floor(s.world.minutes/1440)});
 if(!h||h.polity!=='reedmarch'||h.polity!==localPolity(s))
  throw Error('Only real Reedmarch household charters accessible through the local guild can receive this request');
 const own=Realm.peek(s).emergentGroups?.entries?.[h.id];
 if(own?.origin==='player-declaration'&&own.founder.name===s.player.name)
  throw Error('A letter to your own newly founded group cannot manufacture an independent reply from yourself');
 if(!['request_history','offer_service','request_audience','request_archive_consultation'].includes(p.purpose)||
  p.purpose==='request_archive_consultation'&&!Houses.archiveSpec(h.id))
  throw Error('A concrete supported public inquiry purpose is required, not a caller-authored favourable response');
 civic(s,POST);
 const src=lastWitness(s,h);
 const existing=s.table?.socialFabric?.letters||[];
 if(existing.some(x=>!x.applicantActorId&&x.houseId===h.id&&s.world.minutes-x.postedAtMinute<30*1440))
  throw Error('The family has already received an inquiry in the last thirty in-world days; it is not obliged to answer daily');
 const start=s.world.minutes,letterId='house_mail_'+h.id+'_'+start;
 E.advance(s,POST);W.finalizeTime(s,start);H.sync(s,{source:'legacy'});
 C.event(s,'story','A public '+p.purpose.replace(/_/g,' ')+' note is filed for '+h.name+' without claiming any promise or accepted audience.',{
  origin:'registered-household-letter',houseId:h.id,letterId,
  purpose:p.purpose,location:'crossing',minutes:POST,
  witnessedCharterHash:src.eventHash
 });
 const ev=s.log[s.log.length-1],l=ledger(s);
 l.letters.push({letterId,houseId:h.id,purpose:p.purpose,
  state:'sent',postedAtMinute:start,nextReplyDay:Math.floor(start/1440)+6,
  source:'Witnessed local guild registrar correspondence about a known public household',
  eventHash:hash(ev),charterHash:src.eventHash,
  ...(p.purpose==='request_archive_consultation'?{archiveRequestEvent:structuredClone(ev)}:{})});
 return {registered:true,letterId,houseId:h.id,purpose:p.purpose,
  minutes:POST,replyPending:true,guaranteedResponse:false,
  guaranteedMembership:false,automaticAuthority:false};
}
function collect(s,p={}){
 exact(p,['letterId']);
 civic(s,COLLECT);
 const letters=s.table?.socialFabric?.letters;
 const m=Array.isArray(letters)?letters.find(x=>!x.applicantActorId&&x.letterId===p.letterId):null;
 if(!m||m.state!=='held_at_registry'||!m.response||
    !Houses.lookup(Realm.peek(s),m.houseId)||
    !Number.isInteger(m.responseDay)||m.responseDay<0||
    !Number.isInteger(m.postedAtMinute)||m.responseDay<Math.floor(m.postedAtMinute/1440)+6)
  throw Error('An independently delivered, uncollected real household response must exist');
 const report=m.purpose==='field_report',archive=m.purpose==='request_archive_consultation';
 if(archive&&(!verifyArchiveRequest(s,m)||!Houses.archiveReplyValid(m)))throw Error('The original restricted archive response is not authenticated');
 const ev=s.log.find(x=>
  (x.details?.origin===(report?'registered-source-witnessed-family-fieldwork':'registered-household-letter'))&&
  x.details.letterId===m.letterId&&x.details.houseId===m.houseId);
 if((!archive&&(!ev||hash(ev)!==m.eventHash))||(archive&&ev&&hash(ev)!==m.eventHash))
  throw Error('This claimed correspondence has no matching original player letter');
 if(report){
  if(m.source!=='Witnessed noninvasive field report submitted to a chartered local household'||
     !m.evidenceCheckId||s.table?.socialFabric?.reportsUsed?.[m.evidenceCheckId]!==m.letterId||
     !['accepted','declined'].includes(m.review)||
     ev.details?.checkId!==m.evidenceCheckId||
     ev.details?.originalTerrainHash!==m.evidenceSceneHash||
     ev.details?.originalCheckHash!==m.evidenceRollHash)
   throw Error('This family review lacks its authentic public fieldwork report and independent decision');
  const proof=require('./social-service').proof(s,m.evidenceCheckId,m.houseId);
  if(proof.rollHash!==m.evidenceRollHash||
     proof.a.eventHash!==m.evidenceSceneHash||
     proof.a.location!==m.habitat||
     proof.f.degree!==m.degree)
   throw Error('The field report no longer matches its actually completed survey or legal local habitat');
 }
 const old=s.world.minutes;
 E.advance(s,COLLECT);W.finalizeTime(s,old);H.sync(s,{source:'legacy'});
 m.state='collected';m.collectedAtMinute=s.world.minutes;
 let civicRegardGained=0;
 if(report&&m.review==='accepted'){
  const l=ledger(s);l.civicRegard||={};
  const prior=C.int(l.civicRegard[m.houseId]||0,'earned documented local household regard',0,4);
  l.civicRegard[m.houseId]=Math.min(4,prior+1);
  civicRegardGained=l.civicRegard[m.houseId]-prior;
 }
 C.event(s,'story','The guild registrar delivers the independent reply filed by '+Houses.lookup(Realm.peek(s),m.houseId).name+'.',{
  origin:'witnessed-household-reply',letterId:m.letterId,
  houseId:m.houseId,response:m.response,responseDay:m.responseDay
 });
 if(archive){const ev=structuredClone(s.log.at(-1));m.archiveCollection={event:ev,eventHash:hash(ev)};}
 return {collected:true,letterId:m.letterId,houseId:m.houseId,
  purpose:m.purpose,response:m.response,
  receivedAfterWorldDays:m.responseDay-Math.floor(m.postedAtMinute/1440),
  minutes:COLLECT,civicRegardGained,
  recognizedService:report?m.review==='accepted':null,
  ...(archive?{archiveInvitation:archiveView(m,Math.floor(s.world.minutes/1440))}:{}),
  noRankGranted:true,noAutomaticMembership:true,noInventedAudience:true};
}
// Same correspondence owner, with individual rather than player applicants.
const NPC_ARCHIVE='gm-witnessed-independent-archive-inquiry-v1';
function verifyArchiveRequest(s,m){
 const spec=Houses.archiveSpec(m?.houseId),ev=m?.archiveRequestEvent,d=ev?.details,
  posted=m?.postedAtMinute,day=Math.floor(posted/1440);
 if(!spec||!ev||!Number.isInteger(posted)||posted<0||m.purpose!=='request_archive_consultation'||
  m.nextReplyDay!==day+6||m.eventHash!==hash(ev)||ev.type!=='story'||ev.day!==day+1)return false;
 if(!m.applicantActorId)return d?.origin==='registered-household-letter'&&
  d.letterId===m.letterId&&d.houseId===spec.house&&d.purpose===m.purpose&&
  d.location==='crossing'&&d.witnessedCharterHash===m.charterHash;
 if(!/^emergent:person_[0-9]+$/.test(m.applicantActorId))return false;
 const p=Realm.peek(s)?.emergentPeople?.people?.[m.applicantActorId.slice(9)],q=m.archiveApplicant;
 if(!p||p.actorId!==m.applicantActorId||!q?.source||q.sourceHash!==hash(q.source))return false;
 const v=q.source;
 if(d?.origin!==NPC_ARCHIVE||d.actorId!==p.actorId||d.houseId!==spec.house||
  d.location!=='crossing'||v.actorId!==p.actorId||v.originHash!==p.originHash||
  v.minute!==posted||v.witnessHash!==m.eventHash||v.personality!==p.personality||
  m.letterId!=='archive_'+p.id+'_'+posted||
  !require('../world/person-presence').historicalEmergentShift(p,v.shift,'crossing',posted))return false;
 return verifyArchiveChoice(v)&&(v.accepted||m.state==='declined');
}
function verifyArchiveChoice(v){
 const Early=require('./independent-original-discipline-preparation');
 if(!Number.isInteger(v.rngBefore)||v.rngBefore<1||v.rngBefore>0xffffffff||
  !Number.isInteger(v.fatigue)||v.fatigue<0||v.fatigue>100||
  !['curious','steady','independent','reserved'].includes(v.personality))return false;
 const replay={rngState:v.rngBefore},roll=C.die(replay,100),chance=Early.chance(v);
 return v.rngAfter===replay.rngState&&v.choice===roll&&v.chance===chance&&
  v.accepted===(roll<=chance);
}
function archiveView(m,day){
 const d=m.archiveReply?.source?.decision;
 return {methodId:Houses.archiveSpec(m.houseId).id,
  status:!d?m.state:d.accepted?(m.state!=='collected'?'reply-awaiting-collection':
   day>d.validThroughDay?'expired':'invited-to-arrange-reading'):'declined',
  scope:m.state==='collected'?d?.scope||null:null,
  validThroughDay:m.state==='collected'?d?.validThroughDay??null:null,
  noPrivateContentsOrSkillGranted:true};
}
function npcArchiveRequest(s,p={}){
 exact(p,['actorId','witnessIndex']);
 civic(s,POST);
 const w=Realm.peek(s),a=w?.emergentPeople?.people?.[p.actorId?.slice(9)],
  ev=Number.isInteger(p.witnessIndex)?s.log[p.witnessIndex]:null,d=ev?.details,
  minute=s.world.minutes,day=Math.floor(minute/1440),
  presence=a&&require('../world/person-presence').resolve(w,a.actorId,'crossing',day,minute%1440)?.presence;
 if(!a||a.actorId!==p.actorId||!presence||!require('../world/emergent-people').verify(w,a)||
  H.currentNpcWoundCondition(s,a.actorId)?.workAndOrdinaryPracticeBlocked||
  !Houses.archiveSpec(d?.houseId)||ev.type!=='story'||ev.day!==day+1||ev.time!==E.clock(s)||
  d.origin!==NPC_ARCHIVE||d.actorId!==a.actorId||d.location!=='crossing'||
  (s.table?.socialFabric?.letters||[]).some(x=>x.applicantActorId===a.actorId&&x.houseId===d.houseId&&minute-x.postedAtMinute<30*1440))
  throw Error('An actual present independent applicant and fresh witnessed restricted archive inquiry are required');
 const v={actorId:a.actorId,originHash:a.originHash,minute,shift:structuredClone(presence),
  witnessHash:hash(ev),personality:a.personality,fatigue:a.fatigue,rngBefore:a.rngState,
  chance:require('./independent-original-discipline-preparation').chance(a)};
 v.choice=C.die(a,100);v.rngAfter=a.rngState;v.accepted=v.choice<=v.chance;
 const letterId='archive_'+a.id+'_'+minute,row={letterId,houseId:d.houseId,purpose:'request_archive_consultation',
  applicantActorId:a.actorId,postedAtMinute:minute,nextReplyDay:day+6,state:v.accepted?'sent':'declined',
  source:'Witnessed local guild registrar correspondence about a known public household',
  eventHash:hash(ev),archiveRequestEvent:structuredClone(ev),archiveApplicant:{source:v,sourceHash:hash(v)}};
 if(!verifyArchiveRequest(s,row))throw Error('Original archive applicant decision failed replay');
 ledger(s).letters.push(row);
 E.advance(s,v.accepted?POST:5);W.finalizeTime(s,minute);H.sync(s,{source:'legacy'});
 return {actorId:a.actorId,letterId,independentlyApplied:v.accepted,noPrivateArchiveAccessOrSkill:true};
}
const PICKUP='gm-witnessed-independent-archive-pickup-v1';
function npcArchiveCollect(s,p={}){
 exact(p,['actorId','letterId','witnessIndex']);civic(s,COLLECT);
 const w=Realm.peek(s),a=w?.emergentPeople?.people?.[p.actorId?.slice(9)],m=s.table?.socialFabric?.letters?.find(x=>x.letterId===p.letterId&&x.applicantActorId===p.actorId),
  minute=s.world.minutes,day=Math.floor(minute/1440),ev=s.log[p.witnessIndex],d=ev?.details,
  presence=a&&require('../world/person-presence').resolve(w,a.actorId,'crossing',day,minute%1440)?.presence;
 if(!a||!presence||!m||m.state!=='held_at_registry'||!verifyArchiveRequest(s,m)||!Houses.archiveReplyValid(m)||
  H.currentNpcWoundCondition(s,a.actorId)?.workAndOrdinaryPracticeBlocked||
  ev?.type!=='story'||ev.day!==day+1||ev.time!==E.clock(s)||d.origin!==PICKUP||
  d.actorId!==a.actorId||d.letterId!==m.letterId||d.location!=='crossing'||
  m.archivePickup?.some(x=>Math.floor(x.source.minute/1440)===day))
  throw Error('An actual present independent applicant and their uncollected authenticated reply are required');
 const v={actorId:a.actorId,minute,shift:structuredClone(presence),witness:structuredClone(ev),witnessHash:hash(ev),
  personality:a.personality,fatigue:a.fatigue,rngBefore:a.rngState,chance:require('./independent-original-discipline-preparation').chance(a)};
 v.choice=C.die(a,100);v.rngAfter=a.rngState;v.accepted=v.choice<=v.chance;
 m.archivePickup||=[];m.archivePickup.push({source:v,sourceHash:hash(v)});
 E.advance(s,v.accepted?COLLECT:5);W.finalizeTime(s,minute);H.sync(s,{source:'legacy'});
 if(v.accepted){m.state='collected';m.collectedAtMinute=s.world.minutes;}
 return {actorId:a.actorId,independentlyCollected:v.accepted,noPrivateReplyDisclosed:true};
}
function npcArchiveStatus(s,a){
 const rows=(s.table?.socialFabric?.letters||[]).filter(x=>x.applicantActorId===a.actorId);
 return rows.map(m=>{
  const picks=m.archivePickup||[],seen=new Set();let collected=false;
  if(!['sent','declined','held_at_registry','collected'].includes(m.state)||
   (m.state==='declined')===!!m.archiveApplicant?.source?.accepted||
   (!['held_at_registry','collected'].includes(m.state)&&(m.archiveReply||picks.length)))
   throw Error('Original independent archive correspondence state altered');
  for(const row of picks){
   const v=row.source,d=v?.witness?.details,day=Math.floor(v?.minute/1440);
   if(collected||row.sourceHash!==hash(v)||!verifyArchiveChoice(v)||v.actorId!==a.actorId||
    v.personality!==a.personality||v.witnessHash!==hash(v.witness)||
    d?.origin!==PICKUP||d.actorId!==a.actorId||d.letterId!==m.letterId||d.location!=='crossing'||
    day<m.responseDay||seen.has(day)||
    !require('../world/person-presence').historicalEmergentShift(a,v.shift,'crossing',v.minute))
    throw Error('Original independent archive pickup history altered');
   seen.add(day);collected=v.accepted;
  }
  if(!verifyArchiveRequest(s,m)||(['held_at_registry','collected'].includes(m.state)&&!Houses.archiveReplyValid(m))||
   collected!==(m.state==='collected')||collected&&m.collectedAtMinute!==picks.at(-1).source.minute+COLLECT)
   throw Error('Original independent archive correspondence altered');
  return {letterId:m.letterId,houseId:m.houseId,...archiveView(m,Math.floor(s.world.minutes/1440)),
   privateToGM:true,noAutomaticKinshipOrInheritance:true};
 });
}
// The invitation only authorises arranging a visit. A live supervised
// reading needs actual provided material and a fresh GM scene witness.
// Its subject is ordinary research, never an Origin map or a new trait.
function archiveStudyAccess(s,p,witness,minute){
 const d=witness?.details,job=require('../world/renown-and-practice').ARCHIVE_STUDY,
  actorId=p?.actorId||'player',day=Math.floor(minute/1440),
  m=s.table?.socialFabric?.letters?.find(x=>x.letterId===d?.archiveLetterId&&
   (x.applicantActorId||'player')===actorId),
  decision=m?.archiveReply?.source?.decision;
 if(!m||!Number.isInteger(minute)||minute<0||!decision?.accepted||
  !verifyArchiveRequest(s,m)||!Houses.archiveReplyValid(m)||m.state!=='collected'||
  !Number.isInteger(m.collectedAtMinute)||m.collectedAtMinute>minute||day>decision.validThroughDay||
  witness?.type!=='story'||witness.day!==day+1||witness.time!==E.clock({world:{minutes:minute}})||
  d?.origin!=='original-independent-civic-practice-v1'||d.actorId!==actorId||d.jobId!==job.id||
  d.location!==job.location||d.archiveMethodId!==job.restrictedId||d.archiveHouseId!==m.houseId||
  d.supervisingRegistrarId!=='elira'||E.NPCS.elira.location!==job.location||
  d.houseProvidedSupervisedTeachingExtract!==true||d.noPatientRecordsOrCopying!==true||
  d.voluntaryPublicFieldNote===true||typeof d.actualMethod!=='string'||d.actualMethod.trim().length<25||
  typeof d.existingPhysicalWorksite!=='string'||d.existingPhysicalWorksite.trim().length<25||
  typeof d.observedDifficulty!=='string'||d.observedDifficulty.trim().length<25||
  d.noImaginaryPatientOrEmployment!==true)return null;
 if(p){
  try{npcArchiveStatus(s,p);}catch{return null;}
 }else{
  const collection=m.archiveCollection,ev=collection?.event;
  if(!ev||collection.eventHash!==hash(ev)||ev.type!=='story'||
   ev.details?.origin!=='witnessed-household-reply'||ev.details.letterId!==m.letterId||
   ev.details.houseId!==m.houseId||ev.details.response!==m.response||
   ev.details.responseDay!==m.responseDay||
   ev.day!==Math.floor(m.collectedAtMinute/1440)+1||
   ev.time!==E.clock({world:{minutes:m.collectedAtMinute}}))return null;
 }
 return {letterId:m.letterId,replyHash:m.archiveReply.sourceHash,
  methodId:job.restrictedId,materialWitnessHash:hash(witness),scope:decision.scope};
}
function archiveStudy(s,p={}){
 exact(p,['witnessIndex']);const job=require('../world/renown-and-practice').ARCHIVE_STUDY;
 civic(s,job.minutes);
 const minute=s.world.minutes,ev=Number.isInteger(p.witnessIndex)?s.log[p.witnessIndex]:null,
  access=archiveStudyAccess(s,null,ev,minute),m=s.table?.socialFabric?.letters?.find(x=>x.letterId===access?.letterId),
  player=s.player,body=s.table?.combatants?.player;
 if(!access||!m||m.archiveStudy||!Number.isInteger(player.stamina)||player.stamina<job.stamina||
  body&&body.stamina<job.stamina)throw Error('An unused authentic supervised archive invitation and actual provided study material are required');
 const rank=C.int(player.skills.research.rank,'actual research rank',0,5),
  attr=C.int(player.attributes.int,'actual intelligence',1,30),
  modifier=Math.floor((attr-10)/2)+2*rank-(body?require('./combat').penalty(body):0);
 const rngBefore=s.rngState,check=C.check(s,{dc:job.dc,modifier,label:job.name}),
  rollEvent=structuredClone(s.log.at(-1));
 player.stamina-=job.stamina;if(body)body.stamina=player.stamina;
 const pp=check.success?2:1;E.skillGain(s,'research',pp);
 const source={access,witness:structuredClone(ev),minute,check:structuredClone(check),
  rngBefore,rngAfter:s.rngState,rank,attr,penalty:body?require('./combat').penalty(body):0,
  rollEvent,rollEventHash:hash(rollEvent),
  researchPractice:pp,minutes:job.minutes,staminaSpent:job.stamina};
 m.archiveStudy={source,sourceHash:hash(source)};
 E.advance(s,job.minutes);W.finalizeTime(s,minute);H.sync(s,{source:'legacy'});
 return {studied:true,check,researchPractice:pp,minutes:job.minutes,
  staminaSpent:job.stamina,noTraitOrTechniqueGranted:true,noRedistribution:true};
}
// Reuse successful private study receipts as personal theoretical knowledge.
// Expired reading permission cannot grant a new visit, but knowledge actually
// understood does not disappear with the invitation. No private page is copied.
function playerArchiveTheory(s,seal,minute){
 const m=s.table?.socialFabric?.letters?.find(x=>!x.applicantActorId&&x.archiveStudy?.sourceHash===seal),
  row=m?.archiveStudy,q=row?.source,job=require('../world/renown-and-practice').ARCHIVE_STUDY;
 if(!q||row.sourceHash!==hash(q)||q.access?.letterId!==m.letterId||
  !Number.isInteger(q.minute)||q.minute+job.minutes>minute||
  q.minutes!==job.minutes||q.staminaSpent!==job.stamina||q.researchPractice!==2||
  q.check?.success!==true||!q.rollEvent||q.rollEventHash!==hash(q.rollEvent)||
  q.rollEvent.type!=='roll'||hash(q.rollEvent.details)!==hash(q.check)||
  !Number.isInteger(q.rngBefore)||q.rngBefore<1||q.rngBefore>0xffffffff||
  !Number.isInteger(q.rank)||q.rank<0||q.rank>5||!Number.isInteger(q.attr)||q.attr<1||q.attr>30||
  !Number.isInteger(q.penalty)||q.penalty<0||q.penalty>20||
  JSON.stringify(archiveStudyAccess(s,null,q.witness,q.minute))!==JSON.stringify(q.access))return null;
 const rng={rngState:q.rngBefore},roll=C.die(rng,20),
  modifier=Math.floor((q.attr-10)/2)+2*q.rank-q.penalty,
  naturalBonus=C.naturalAdjustment(roll),total=roll+modifier+naturalBonus,margin=total-job.dc;
 const check={dice:[roll],roll,modifier,dc:job.dc,total,margin,degree:C.degree(margin),
  success:margin>=0,progress:C.progress(C.degree(margin)),naturalBonus};
 if(rng.rngState!==q.rngAfter||hash(check)!==hash(q.check))return null;
 return {studyHash:seal,methodId:job.restrictedId,completedMinute:q.minute+job.minutes};
}
function mappingAnnotation(s,p,witness,minute){
 const d=witness?.details,seal=d?.archiveStudyHash;
 if(seal===undefined)return null;
 if(typeof seal!=='string'||!/^[a-f0-9]{64}$/.test(seal)||
  typeof d.annotationApplication!=='string'||d.annotationApplication.trim().length<25||
  d.annotationApplication.length>900||d.actorId!==(p?.actorId||'player')||
  d.origin!==require('./beast-origin-lineage').MAP||
  witness.day!==Math.floor(minute/1440)+1||witness.time!==E.clock({world:{minutes:minute}}))
  throw Error('Applicable personally understood annotation study and a fresh actual mapping method required');
 const theory=p?require('./independent-original-civic-practice').archiveTheory(s,p,seal,minute):
  playerArchiveTheory(s,seal,minute);
 if(!theory)throw Error('No successful prior personal supervised annotation study supports this mapping');
 // This particular benefit is evidence/countertest interpretation. It is
 // neither a universal mentor bonus nor a bonus to anatomical compatibility.
 return {...theory,bonus:1};
}
module.exports={status,inquire,request,collect,civic,lastWitness,ledger,verifyArchiveRequest,
 npcArchiveRequest,npcArchiveCollect,npcArchiveStatus,NPC_ARCHIVE,PICKUP,archiveStudyAccess,archiveStudy,playerArchiveTheory,mappingAnnotation};
