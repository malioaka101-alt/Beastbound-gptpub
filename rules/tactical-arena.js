'use strict';
// #189 P3 local candidate sport owner. A genuine dated notice, actual
// presence, separate independent admission AND action choices; a narrow
// measured longitudinal arena with safe runout, no official prize/rank.
// Same canonical stamina, wounds, checks and conserved tactical clock.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),Q=require('./typed-quantity'),
 H=require('./unified'),Combat=require('./combat'),Public=require('./public-competitions'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
 Clock=require('./tactical-actions'),Impact=require('./tactical-impact');
const ENTRY='gm-witnessed-local-arena-entry-v2',WITNESS='gm-witnessed-local-arena-action-v2',
 END='candidate-tactical-arena-completion-v2',ROW='candidate-tactical-arena-action-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function int(v,min,max){if(!Number.isInteger(v)||v<min||v>max)throw Error('Invalid measured local arena geometry');return v;}
function n(q,k){if(q?.kind!==k)throw Error('Typed arena physical calibration required');return Q.validate(q);}
function actor(s,id){
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[id?.slice(9)],c=s.table?.combatants?.['npc_'+p?.id];
 if(!p||p.actorId!==id||!People.verify(w,p)||!c||!H.currentNpcWoundCondition(s,id)||
  p.birthSource?.mechanicalFoundationVersion!==2||p.status!=='active'||p.fatigue>=76)
  throw Error('Actual source-born present adult and original canonical body required');
 return {w,p,c};
}
function body(c){return {stamina:c.stamina,wounds:[...c.wounds],status:c.status};}
function bodies(s,f){return {player:body(Combat.get(s,'player')),opponent:body(Combat.get(s,f.enemyId))};}
function fit(c){return c.status==='ok'&&c.wounds.every(x=>x===0)&&!c.ward&&!c.conditions?.length&&Combat.penalty(c)===0;}
function staticBody(c){
 const x=structuredClone(c);
 delete x.stamina;delete x.wounds;delete x.status;
 return x;
}
// Preserve only the originally verified inputs needed by this physical
// resolver, not an entire campaign clone or a frozen independent life.
function mechanics(s,p,a,b,v){
 return {playerAttributes:{str:s.player.attributes.str,dex:s.player.attributes.dex},
  combatRank:s.player.skills.combat.rank,
  individual:{actorId:p.actorId,originHash:p.originHash,fatigue:p.fatigue,status:p.status,
   baselineAttributes:{str:p.mechanicalFoundation.baselineAttributes.str,dex:p.mechanicalFoundation.baselineAttributes.dex}},
  playerBody:staticBody(a),opponentBody:staticBody(b),
  physical:{actorId:v.actorId,modelledBaseline:structuredClone(v.modelledBaseline),
   modelledIntrinsic:structuredClone(v.modelledIntrinsic),unresolvedCompatibility:structuredClone(v.unresolvedCompatibility)},
  signature:require('./player-bounded-physical-task').signatureAt(s,s.world.minutes).signature};
}
function verifyMechanics(s,q){
 const m=q.initial?.mechanics,v=m?.physical,p=m?.individual;
 if(!m||!v||!p||v.actorId!==s.player.capabilityProfile.grouped.source.actorId||
  !Array.isArray(v.unresolvedCompatibility)||v.unresolvedCompatibility.length||
  v.modelledBaseline?.force?.kind!=='force'||v.modelledIntrinsic?.force?.kind!=='force'||
  !Q.validate(v.modelledBaseline.force)||!Q.validate(v.modelledIntrinsic.force)||
  m.signature!==require('./player-bounded-physical-task').signatureAt(s,q.startMinute).signature||
  p.actorId!==q.actorId||p.originHash!==q.personOriginHash||p.status!=='active'||
  !Number.isInteger(p.fatigue)||p.fatigue<0||p.fatigue>=76||
  !Number.isInteger(m.combatRank)||m.combatRank<0||m.combatRank>5||
  ['str','dex'].some(k=>!Number.isInteger(m.playerAttributes?.[k])||m.playerAttributes[k]<1||m.playerAttributes[k]>30||
   !Number.isInteger(p.baselineAttributes?.[k])||p.baselineAttributes[k]<1||p.baselineAttributes[k]>20)||
  !m.playerBody||!m.opponentBody||m.opponentBody.npcOrigin?.seal!==q.entryBodySeal||
  [m.playerBody,m.opponentBody].some(c=>!Number.isInteger(c.defense)||c.defense<1||c.defense>100||
   !Number.isInteger(c.maxStamina)||c.maxStamina<2||!Array.isArray(c.boxes)||c.boxes.length!==3||
   c.boxes.some(x=>!Number.isInteger(x)||x<1)||c.conditions?.length||c.ward))
  throw Error('Original archived arena mechanical foundation required');
 return m;
}
function notice(s,id){
 const row=s.table?.competitionNotices?.['public_competition_'+id],policy=row?.source?.physicalContest;
 if(!row||!Public.validPhysicalContest(policy))throw Error('Original published typed local combat contest required');
 Public.verify(s,row);
 return {row,policy};
}
function equipmentTerms(d,policy){
 return policy.kind==='disarm'?d?.onePaidBluntTrainingWeaponOnly===true&&d?.opponentUnarmedUnarmouredNoActivePower===true&&d?.playerUnarmouredNoActivePower===true:d?.unarmedUnarmouredNoActivePower===true;
}
function equippedFor(s,policy){
 if(policy.kind!=='disarm')return s.player.equippedWeapon?false:null;
 const w=Clock.weaponSource(s);
 if(!w?.canNonlethal)throw Error('Actual paid equipped nonlethal training weapon required');
 return w;
}
function geometry(d,policy){
 const g=d.geometry;
 if(!g||g.unit!=='mm')throw Error('Observed longitudinal arena and support footprints required');
 const L=policy.laneMillimetres,p=int(g.playerCentre,0,L),b=int(g.opponentCentre,0,L),
  pe=int(g.playerBodyExtent,50,500),be=int(g.opponentBodyExtent,50,500),
  pf=int(g.playerSupportHalfWidth,50,400),bf=int(g.opponentSupportHalfWidth,50,400);
 if(p+pe+be>b||p-pf<0||p+pf>L||b-bf<0||b+bf>L)throw Error('Original arena participants must start inside separate supported footprints');
 return {unit:'mm',playerCentre:p,opponentCentre:b,playerBodyExtent:pe,opponentBodyExtent:be,
  playerSupportHalfWidth:pf,opponentSupportHalfWidth:bf};
}
function verifyEntryRecords(s,row,policy){
 const rows=row.candidateArenaEntries||[],seen=new Set();
 if(!Array.isArray(rows)||rows.length>100)throw Error('Invalid local arena admission history');
 for(const record of rows){
  const q=record?.source,d=q?.witness?.details,sh=q?.presence;
  if(!q||record.seal!==hash(q)||q.origin!=='candidate-arena-entry-v2'||q.eventId!==row.id||
   q.noticeHash!==row.sourceHash||seen.has(q.actorId)||typeof q.actorId!=='string'||
   !/^emergent:person_[0-9]+$/.test(q.actorId)||!(/^[a-f0-9]{64}$/).test(q.entryBodySeal)||
   q.noCompulsoryEntryOrOfficialRank!==true||q.accepted!==q.choice?.consentsToEnter||
   !People.verifyPublicEventEntryChoice(q.choice)||q.choice.personOriginHash!==q.personOriginHash||
   q.choice.eventAdmissionHash!==hash({notice:row.sourceHash,policy,arenaActor:q.actorId})||
   !row.interests.some(x=>x.actorId===q.actorId&&x.source.voluntarilyInterested)||
   !row.interests.some(x=>x.actorId==='player'&&x.source.voluntarilyInterested)||
   !sh||sh.actorId!==q.actorId||sh.originHash!==q.personOriginHash||sh.location!==row.venue||
   sh.hash!==hash(Object.fromEntries(Object.entries(sh).filter(([k])=>k!=='hash')))||
   !Number.isInteger(q.startMinute)||q.startMinute<row.source.scheduledAtMinute||
   q.entryMinute!==q.startMinute+5||q.entryMinute>row.source.scheduledAtMinute+60||q.entryMinute>s.world.minutes||
   sh.fromDay>Math.floor(q.startMinute/1440)||sh.throughDay<Math.floor(q.entryMinute/1440)||
   q.witnessHash!==hash(q.witness)||q.witness?.type!=='story'||!prose(q.witness.text)||
   q.witness.day!==E.day({world:{minutes:q.startMinute}})||q.witness.time!==E.clock({world:{minutes:q.startMinute}})||
   d?.origin!==ENTRY||d.eventId!==q.eventId||d.actorId!==q.actorId||d.noticeHash!==row.sourceHash||d.presenceHash!==sh.hash||
   d.location!==row.venue||!prose(d.localReferee)||!prose(d.measuredLaneAndSafeRunout)||
   d.bothInformedOfOriginalRules!==true||d.voluntaryEntryAndSurrender!==true||!equipmentTerms(d,policy)||
   !eq(geometry(d,policy),q.geometry)||!q.initial||q.initial.npcRng!==q.choice.rngAfter||
   (policy.kind==='disarm'?(!q.initial.weapon||q.initial.weapon.canNonlethal!==true||!eq(d.originalEquippedWeapon,q.initial.weapon)):(q.initial.weapon!==undefined))||
   !Number.isInteger(q.initial.rng)||q.initial.rng<1||q.initial.rng>0xffffffff||
   [q.initial.bodyPlayer,q.initial.bodyOpponent].some(c=>!c||c.status!=='ok'||!Number.isInteger(c.stamina)||c.stamina<2||
    !Array.isArray(c.wounds)||!eq(c.wounds,[0,0,0]))||
   (s.log.length<90&&!s.log.some(e=>hash(e)===q.witnessHash)))
   throw Error('Unverified original arena admission history');
  verifyMechanics(s,q);seen.add(q.actorId);
 }
 return true;
}
function begin(s,{eventId,npcId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||s.battle||s.encounter||
  !Number.isInteger(witnessIndex)||witnessIndex<0||typeof eventId!=='string'||typeof npcId!=='string'||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual local isolated contest entry and witness required');
 const {row,policy}=notice(s,eventId),{w,p,c}=actor(s,npcId),pc=Combat.get(s,'player'),
  presence=Presence.resolve(w,npcId,s.world.location,Math.floor(s.world.minutes/1440),s.world.minutes%1440)?.presence,
  ev=s.log[witnessIndex],d=ev?.details,minute=s.world.minutes,weapon=equippedFor(s,policy);
 if(s.world.location!==row.venue||minute<row.source.scheduledAtMinute||minute+5>row.source.scheduledAtMinute+60||
  minute%1440>=1434||(row.candidateArenaEntries||[]).some(x=>x.source.actorId===npcId)||
  !row.interests.some(x=>x.actorId==='player'&&x.source.voluntarilyInterested)||
  !row.interests.some(x=>x.actorId===npcId&&x.source.voluntarilyInterested)||
  !presence||presence.hash!==p.shift?.hash||c.npcOrigin.location!==s.world.location||
  !fit(pc)||!fit(c)||pc.stamina<2||c.stamina<2||weapon===false||p.mundaneWeapon||s.player.conditions?.length||
  ev?.type!=='story'||!prose(ev.text)||ev.day!==E.day(s)||ev.time!==E.clock(s)||
  d?.origin!==ENTRY||d.eventId!==eventId||d.noticeHash!==row.sourceHash||d.actorId!==npcId||d.presenceHash!==presence.hash||
  d.location!==s.world.location||!prose(d.localReferee)||!prose(d.measuredLaneAndSafeRunout)||
  d.bothInformedOfOriginalRules!==true||d.voluntaryEntryAndSurrender!==true||!equipmentTerms(d,policy)||(weapon&&!eq(d.originalEquippedWeapon,weapon)))
  throw Error('Real published terms, local presence, voluntary interest and measured safe arena required');
 verifyEntryRecords(s,row,policy);
 const g=geometry(d,policy),pv=require('./physical-capability').readPlayer(s),nv=require('./physical-capability').readNpc(s,npcId);
 if(pv.unresolvedCompatibility.length||!nv.supportedIntrinsicRelative)
  throw Error('Original participant physical sources need reconciliation');
 const trial=structuredClone(s),tr=notice(trial,eventId).row,{w:tw,p:tp}=actor(trial,npcId),
  choice=People.considerPublicEventEntry(tw,tp,hash({notice:row.sourceHash,policy,arenaActor:npcId})),
  source={origin:'candidate-arena-entry-v2',eventId,noticeHash:row.sourceHash,actorId:npcId,personOriginHash:p.originHash,
   entryBodySeal:c.npcOrigin.seal,presence:structuredClone(presence),startMinute:minute,entryMinute:minute+5,
   geometry:g,witness:structuredClone(ev),witnessHash:hash(ev),choice:choice.source,accepted:choice.consentsToEnter,
   initial:{bodyPlayer:body(pc),bodyOpponent:body(c),rng:s.rngState,npcRng:choice.source.rngAfter,mechanics:mechanics(s,p,pc,c,pv),...(weapon?{weapon}:{})},
   noCompulsoryEntryOrOfficialRank:true};
 const record={source,seal:hash(source)};
 (tr.candidateArenaEntries||=[]).push(record);
 E.advance(trial,5);require('./world').finalizeTime(trial,minute);H.sync(trial,{source:'legacy'});
 verifyEntryRecords(trial,tr,policy);
 C.event(trial,'combat',choice.consentsToEnter?'The independently present adult freely accepts the announced local contest.':'The independently present adult declines the announced local contest.',{eventId,actorId:npcId,accepted:choice.consentsToEnter,noOfficialRankOrPrize:true});
 if(choice.consentsToEnter){
  const f={mode:'tactical-arena-v2',eventId,enemyId:'npc_'+p.id,actorId:npcId,entrySeal:record.seal,
   startedMinute:trial.world.minutes,round:1,geometry:g,initial:structuredClone(source.initial),rows:[]};
  trial.battle=f;status(trial);
 }
 Object.assign(s,trial);
 return {started:choice.consentsToEnter,accepted:choice.consentsToEnter,elapsedMinutes:5,noOfficialRankOrPrize:true};
}
function entry(s,f){
 const {row,policy}=notice(s,f.eventId),rec=(row.candidateArenaEntries||[]).find(x=>x.seal===f.entrySeal),q=rec?.source,
  {p,c}=actor(s,f.actorId),d=q?.witness?.details,sh=q?.presence;
 if(!q||rec.seal!==hash(q)||q.origin!=='candidate-arena-entry-v2'||q.eventId!==f.eventId||
  q.noticeHash!==row.sourceHash||q.actorId!==f.actorId||q.personOriginHash!==p.originHash||q.entryBodySeal!==c.npcOrigin.seal||
  q.accepted!==true||q.choice?.consentsToEnter!==true||!People.verifyPublicEventEntryChoice(q.choice)||
  q.choice.personOriginHash!==p.originHash||q.choice.eventAdmissionHash!==hash({notice:row.sourceHash,policy,arenaActor:f.actorId})||
  q.witnessHash!==hash(q.witness)||d?.origin!==ENTRY||d.noticeHash!==row.sourceHash||!sh||sh.hash!==d.presenceHash||
  sh.hash!==hash(Object.fromEntries(Object.entries(sh).filter(([k])=>k!=='hash')))||sh.actorId!==p.actorId||
  sh.originHash!==p.originHash||sh.location!==row.venue||
  q.entryMinute!==q.startMinute+5||f.startedMinute!==q.entryMinute||s.world.minutes!==f.startedMinute||
  q.startMinute<row.source.scheduledAtMinute||q.entryMinute>row.source.scheduledAtMinute+60||
  q.witness.day!==E.day({world:{minutes:q.startMinute}})||q.witness.time!==E.clock({world:{minutes:q.startMinute}})||
  !eq(geometry(d,policy),q.geometry)||!eq(f.geometry,q.geometry)||s.world.location!==row.venue||
  f.enemyId!=='npc_'+p.id||!eq(f.initial,q.initial)||f.initial.npcRng!==q.choice.rngAfter||!eq(equippedFor(s,policy),q.initial.weapon??null))
  throw Error('Unverified original local arena entry or independent choice');
 verifyEntryRecords(s,row,policy);
 return {q,policy};
}
function position(f){return {playerCentre:f.geometry.playerCentre,opponentCentre:f.geometry.opponentCentre,playerPoints:0,opponentPoints:0,elapsed:Q.make('elapsed','0'),hold:null};}
function allowed(policy,intent){return ['advance','yield','guard','surrender','strike',...(policy.kind==='pin'?['grapple','maintain','escape','release']:policy.kind==='disarm'?['retain','release_weapon']:[policy.kind==='ring-out'?'shove':'touch'])].includes(intent);}
function motion(pos,f,a,b){
 let pm=a==='advance'?1000:a==='yield'?-1000:0,nm=b==='advance'?-1000:b==='yield'?1000:0;
 const gap=pos.opponentCentre-pos.playerCentre-f.geometry.playerBodyExtent-f.geometry.opponentBodyExtent;
 if(gap+nm-pm<0){
  // Reduce the committed approach to a shorter supported rest-to-rest
  // path. No interpenetration or arbitrary wound from a boundary.
  const free=gap+Math.max(0,nm)+Math.max(0,-pm);
  if(pm>0&&nm<0){pm=Math.ceil(free/2);nm=-Math.floor(free/2);}
  else if(pm>0)pm=free;else if(nm<0)nm=-free;
 }
 return {pm,nm,gap};
}
function actionLaw(s,f,policy,pos,intent,event,index,choice){
 const {p,w,c:b}=actor(s,f.actorId),a=Combat.get(s,'player'),d=event?.details,
  context={entrySeal:f.entrySeal,gapMillimetres:pos.opponentCentre-pos.playerCentre-f.geometry.playerBodyExtent-f.geometry.opponentBodyExtent,
   kind:policy.kind,holder:pos.hold?.holder??'none',round:index,stamina:b.stamina};
 if(!allowed(policy,intent)||!fit(a)||!fit(b)||!eq(equippedFor(s,policy),f.initial.weapon??null)||s.player.conditions?.length||
  event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==WITNESS||d.entrySeal!==f.entrySeal||d.round!==index||d.actorId!==p.actorId||
  d.location!==s.world.location||!eq(d.position,pos)||d.conditionSeal!==hash(bodies(s,f))||
  !prose(d.localRefereeObservation)||!prose(d.currentSupportObservation)||
  d.safeRunoutAndNoObstacles!==true||(policy.kind==='disarm'?d.oneTrainingWeaponNoReinforcement!==true:d.unarmedNoReinforcement!==true)||d.controlledContactNoOtherEffect!==true)
  throw Error('Current original judged arena geometry, condition and lawful action required');
 const physical=require('./physical-capability').readPlayer(s),npc=require('./physical-capability').readNpc(s,p.actorId);
 if(physical.unresolvedCompatibility.length||!physical.modelledBaseline||!npc.supportedIntrinsicRelative)
  throw Error('Original arena physical foundations unresolved');
 let decision;
 if(choice===undefined)decision=People.considerPhysicalContestAction(w,p,context);
 else {
  if(!People.verifyPhysicalContestChoice(choice)||choice.personOriginHash!==p.originHash||
   !eq(choice.context,context)||choice.rngBefore!==p.rngState||choice.fatigue!==p.fatigue||choice.status!==p.status)
   throw Error('Unverified independent arena action commitment');
  p.rngState=choice.rngAfter;decision=choice;
 }
 return resolveCommitted(s,f,policy,pos,intent,decision,d,physical,p,a,b,index);
}
function resolveCommitted(s,f,policy,pos,intent,decision,d,physical,p,a,b,index){
 const action=decision.action;
 if(intent==='surrender'||action==='surrender'){
  if(pos.hold&&(!prose(d.pinCalibration?.safeGroundAndReleaseObservation)||d.pinCalibration.refereeCanReleaseAtPin!==true))
   throw Error('Actual safe release of supported hold required for surrender');
  const outcome={kind:'surrender',winner:intent==='surrender'&&action==='surrender'?'draw':intent==='surrender'?'opponent':'player'};
  return {decision,intent,position:{...pos,elapsed:Q.add(pos.elapsed,Q.make('elapsed','1000000'))},outcome,
   playerCheck:null,opponentCheck:null,playerCost:0,opponentCost:0,noNewWounds:true,...(pos.hold?{refereeReleasedControl:true,noCaptureOrForcedAgreement:true}:{})};
 }
 if(a.stamina<1||b.stamina<1)throw Error('Insufficient actual contest stamina; surrender remains possible');
 if(intent==='strike'){
  const z=d.refereeInterception;
  if(pos.hold)throw Error('Held participants require actual supported release before another physical action');
  if(policy.prohibitedStrikeRule!=='disqualify-if-intercepted-before-contact'||!z||
   !prose(z.interventionObservation)||z.allCommittedContactInterrupted!==true||
   !eq(z.interceptionTime,Q.make('elapsed','500000'))||!eq(z.earliestContactTime,Q.make('elapsed','1000000')))
   throw Error('Prohibited action requires real referee intervention before physical contact');
  // Both committed starts cost their actual effort; neither action
  // reaches its contact event. No imaginary harmless strike or free roll.
  a.stamina--;b.stamina--;H.sync(s);
  const outcome={kind:'foul-disqualification',winner:'opponent'};
  return {decision,intent,position:{...pos,elapsed:Q.add(pos.elapsed,z.interceptionTime)},outcome,
   playerCheck:null,opponentCheck:null,playerCost:1,opponentCost:1,noNewWounds:true,
   interruptedBeforeContact:true,prohibitedStrikeRule:policy.prohibitedStrikeRule};
 }
 if(policy.kind==='disarm')return require('./tactical-disarm').resolve(s,f,policy,pos,intent,decision,d,physical,p,a,b,index,motion);
 if(policy.kind==='pin')return require('./tactical-pin').resolve(s,f,policy,pos,intent,decision,d,physical,p,a,b,index,motion);
 const {pm,nm,gap}=motion(pos,f,intent,action),kind=policy.kind;
 const actionName=kind==='ring-out'?'shove':'touch',reach=kind==='ring-out'?0:250;
 // Reach at one second of the committed gait: displacement / 8.
 const gapAt=8*gap+nm-pm;
 // Shoves need a grounded, stationary contact configuration. Moving
 // opponent may evade; no tracking force or magical reach is inferred.
 const playerPossible=intent===actionName&&gapAt<=8*reach&&(kind!=='ring-out'||(pm===0&&nm===0&&gap===0)),
  npcPossible=action===actionName&&gapAt<=8*reach&&(kind!=='ring-out'||(pm===0&&nm===0&&gap===0));
 const cal=d.contactCalibration;
 if(!cal||!prose(cal.originalLocalMaterialSupport)||!prose(cal.groundAndBodySupport))
  throw Error('Actual local contest contact response calibration required');
 // The first-touch law has known gentle contact work. Ring-out uses
 // actual directional force against witnessed local resistance and
 // effective inertia, never a damage-unit conversion.
 let shoveData=null;
 if(kind==='ring-out'){
  const fP=n(cal.playerForce,'force'),fN=n(cal.opponentForce,'force'),
   rP=n(cal.playerResistance,'force'),rN=n(cal.opponentResistance,'force'),
   mP=n(cal.playerEffectiveMass,'mass'),mN=n(cal.opponentEffectiveMass,'mass');
  require('./tactical-physical-force').validate(s,physical,cal.playerForce,cal.playerExtendedForceSupport);
  if(!fP||!fN||fN>100n||
   rP>100n||rN>100n||!mP||!mN||mP>1000000n||mN>1000000n||
   cal.supportedFollowThroughAndBraking!==true)
   throw Error('Unsupported calibrated arena force, inertia or ground resistance');
  shoveData={fP,fN,rP,rN,mP,mN};
 }else if(n(cal.gentleContactWork,'impact-work')!==10n)
  throw Error('Initial first-touch trial requires exact supported gentle contact work');
 const mod=Math.floor((s.player.attributes[kind==='ring-out'?'str':'dex']-10)/2)+2*s.player.skills.combat.rank,
  modNpc=Math.floor((p.mechanicalFoundation.baselineAttributes[kind==='ring-out'?'str':'dex']-10)/2);
 a.stamina--;b.stamina--;
 const playerCheck=playerPossible?C.check(s,{modifier:mod,dc:Math.min(100,b.defense+(action==='guard'?2:0)),difficultyContext:require('./situational-difficulty').forActor(d,'player'),label:'Local contest '+actionName,risky:false}):null,
  npcCheck=npcPossible?C.check(s,{modifier:modNpc,dc:Math.min(100,a.defense+(intent==='guard'?2:0)),difficultyContext:require('./situational-difficulty').forActor(d,'opponent'),label:'Independent local contact',privateDisplay:true,risky:false,independentRngOwner:p}):null;
 let pc=pos.playerCentre+pm,nc=pos.opponentCentre+nm,pointsP=pos.playerPoints,pointsN=pos.opponentPoints,shove=null;
 if(kind==='ring-out'&&shoveData){
  const {fP,fN,rP,rN,mP,mN}=shoveData,
   towardOpponent=playerCheck?.success?fP:0n,towardPlayer=npcCheck?.success?fN:0n,net=towardOpponent-towardPlayer;
  // 0.5s acceleration + 0.5s controlled braking; total distance a/4.
  // Require exact integer displacement, supported following motion,
  // narrow <=500mm stroke. Do not invent a free extra impulse.
  const resisting=net>0n?rN+(action==='guard'?20n:0n):rP+(intent==='guard'?20n:0n);
  const magnitude=net<0n?-net:net,force=magnitude>resisting?magnitude-resisting:0n,mass=net>0n?mN:mP;
  const numerator=force*1000000n,denominator=4n*mass;
  if(numerator%denominator!==0n||numerator/denominator>500n)throw Error('Unsupported fractional or extended arena shove');
  const distance=numerator/denominator,direction=net>0n?1:net<0n?-1:0;
  const work=magnitude*distance;
  // Local tissue transfer is independently calibrated, not immunity.
  // First supported sport route must result in actual no effect.
  const share=cal.tissueTransferPermille;
  if(!Number.isInteger(share)||share<0||share>1000||work*BigInt(share)%1000n)
   throw Error('Unsupported local shove tissue transfer');
  const transmitted=work*BigInt(share)/1000n;
  if(Impact.tissue(cal.playerTissue,transmitted)!==0||Impact.tissue(cal.opponentTissue,transmitted)!==0)
   throw Error('Unsafe sporting contact requires actual harm and adjudication owner');
  pc+=direction*Number(distance);nc+=direction*Number(distance);
  shove={direction:direction>0?'toward-opponent-boundary':direction<0?'toward-player-boundary':'none',
   netAppliedForce:Q.make('force',force),displacement:Q.make('distance',distance),contactWork:Q.make('impact-work',work),transmitted:Q.make('impact-work',transmitted)};
 }else if(kind!=='ring-out'){
  if(Impact.tissue(cal.playerTissue,10n)!==0||Impact.tissue(cal.opponentTissue,10n)!==0)
   throw Error('Unsafe gentle contact requires actual harm and adjudication owner');
  if(playerCheck?.success)pointsP++;if(npcCheck?.success)pointsN++;
 }
 // Contact law calls original no-effect owner. Do not mutate wound
 // boxes or claim sporting safety from a rule label alone.
 Combat.harm(s,a,0);Combat.harm(s,b,0);H.sync(s);
 const next={playerCentre:pc,opponentCentre:nc,playerPoints:pointsP,opponentPoints:pointsN,
  elapsed:Q.add(pos.elapsed,Q.make('elapsed','4000000')),hold:null};
 const L=policy.laneMillimetres,pg=f.geometry.playerSupportHalfWidth,bg=f.geometry.opponentSupportHalfWidth,
  outsideP=pc+pg<=0||pc-pg>=L,outsideN=nc+bg<=0||nc-bg>=L;
 let outcome=null;
 if(outsideP||outsideN)outcome={kind:kind==='ring-out'?'ring-out':'boundary-exit',winner:outsideP&&outsideN?'draw':outsideP?'opponent':'player'};
 else if(kind!=='ring-out'&&(pointsP>=policy.targetPoints||pointsN>=policy.targetPoints))
  outcome={kind,winner:pointsP===pointsN?'draw':pointsP>pointsN?'player':'opponent'};
 else if(index===policy.maxExchanges)outcome={kind:'time-limit',winner:pointsP===pointsN?'draw':pointsP>pointsN?'player':'opponent'};
 return {decision,intent,playerCheck,opponentCheck:npcCheck,playerCost:1,opponentCost:1,position:next,shove,outcome,noNewWounds:true};
}
function read(s){
 const f=s.battle;
 if(s.mechanicsVersion!==2||f?.mode!=='tactical-arena-v2'||!Array.isArray(f.rows)||f.round!==f.rows.length+1)
  throw Error('Original isolated local tactical arena required');
 const {policy,q}=entry(s,f),scratch=structuredClone(s),sf=scratch.battle,{p,c}=actor(scratch,f.actorId),a=Combat.get(scratch,'player');
 if(!eq(mechanics(s,p,a,c,require('./physical-capability').readPlayer(s)),q.initial.mechanics))throw Error('Current arena mechanical foundation differs from original entry');
 Object.assign(a,structuredClone(f.initial.bodyPlayer));Object.assign(c,structuredClone(f.initial.bodyOpponent));
 scratch.player.stamina=a.stamina;scratch.rngState=f.initial.rng;p.rngState=f.initial.npcRng;
 let pos=position(f),outcome=null,last=null,previous=f.entrySeal;
 for(let i=0;i<f.rows.length;i++){
  const row=f.rows[i],q=row?.source;
  if(outcome||!q||row.seal!==hash(q)||q.origin!==ROW||q.previous!==previous||q.round!==i+1||q.witnessHash!==hash(q.witness))
   throw Error('Unverified original arena action receipt');
  const result=actionLaw(scratch,sf,policy,pos,q.intent,q.witness,i+1,q.result.decision);
  if(!eq(result,q.result))throw Error('Unverified local arena geometry, independent decision or score');
  pos=result.position;outcome=result.outcome;last=result;previous=row.seal;
 }
 if(!eq(bodies(scratch,sf),bodies(s,f))||scratch.rngState!==s.rngState||p.rngState!==actor(s,f.actorId).p.rngState)
  throw Error('Original arena action costs or individual RNG changed');
 return {policy,pos,outcome,last};
}
function status(s){
 const f=s.battle,x=read(s);
 return {active:true,mode:f.mode,location:s.world.location,eventId:f.eventId,round:f.round,
  objective:x.policy.kind,laneMillimetres:x.policy.laneMillimetres,position:x.pos,
  outcome:x.outcome,player:Combat.publicCombatant(Combat.get(s,'player')),opponent:Combat.observedCombatant(Combat.get(s,f.enemyId)),
  noOfficialRankOrPrize:true};
}
function step(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-arena-v2'||Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))throw Error('Actual isolated arena intent and current witness required');
 const current=read(s);
 if(current.outcome)throw Error('Original local contest already concluded');
 const trial=structuredClone(s),f=trial.battle,witness=structuredClone(s.log[witnessIndex]),
  result=actionLaw(trial,f,current.policy,current.pos,intent,witness,f.round),
  src={origin:ROW,previous:f.rows.at(-1)?.seal??f.entrySeal,round:f.round,intent,witness,witnessHash:hash(witness),result};
 f.rows.push({source:src,seal:hash(src)});f.round++;
 const after=read(trial);
 let clock=null;
 if(after.outcome){
  const carry=Clock.clockCarry(trial),split=Clock.clockSplit(carry,after.pos.elapsed),
   source={origin:END,openingSeal:f.entrySeal,started:f.startedMinute,finished:f.startedMinute+split.minutes,
    clockOrdinal:require('./shared-world-clock').read(trial).nextOrdinal,elapsed:after.pos.elapsed,carryBefore:carry,carryAfter:split.remainder,battle:structuredClone(f),outcome:after.outcome,noOfficialRankOrPrize:true};
  if(result.droppedWeapon)require('./tactical-disarm').drop(trial,source,result.droppedWeapon);
  (trial.table.tacticalEncounterHistory||=[]).push({source,seal:hash(source)});
  trial.table.tacticalClockCarry=split.remainder;trial.battle=null;
  const old=trial.world.minutes;E.advance(trial,split.minutes);require('./world').finalizeTime(trial,old);H.sync(trial,{source:'legacy'});
  Clock.clockCarry(trial);clock={worldMinutes:split.minutes,remainingSubMinute:split.remainder};
 }
 C.event(trial,'combat',after.outcome?'The announced local physical contest concludes by its actual objective.':'The local contest continues after the resolved physical exchange.',{
  objective:current.policy.kind,outcome:after.outcome,playerPoints:after.pos.playerPoints,opponentPoints:after.pos.opponentPoints,noOfficialRankOrPrize:true});
 Object.assign(s,trial);
 return {resolved:true,ended:!!after.outcome,outcome:after.outcome,position:after.pos,playerCheck:result.playerCheck,
  observedOpponentAction:result.decision.action,shove:result.shove??null,holdEvent:result.holdEvent??null,disarmEvent:result.disarmEvent??null,droppedWeapon:result.droppedWeapon??null,noNewWounds:true,...(clock||{})};
}
// Read archived encounter-time support without rewriting later current
// bodies, RNG or calendars. Exact active mechanics were reconciled at
// closure; retain the original notice, entry and action receipt chain.
function verifyArchived(s,q){
 const f=q?.battle;
 if(!f||f.mode!=='tactical-arena-v2'||f.entrySeal!==q.openingSeal||f.startedMinute!==q.started||
  !Array.isArray(f.rows)||!f.rows.length||f.round!==f.rows.length+1||
  !eq(q.outcome,f.rows.at(-1).source.result.outcome))throw Error('Invalid archived local arena completion');
 const {row,policy}=notice(s,f.eventId);
 verifyEntryRecords(s,row,policy);
 const ent=(row.candidateArenaEntries||[]).find(x=>x.seal===f.entrySeal);
 if(!ent?.source.accepted||ent.source.actorId!==f.actorId||ent.source.entryMinute!==f.startedMinute||
  !eq(f.initial,ent.source.initial)||!eq(f.geometry,ent.source.geometry)||f.rows.length>policy.maxExchanges)
  throw Error('Archived arena completion requires original accepted entry');
 const m=verifyMechanics(s,ent.source),original=ent.source.initial,
  a={...structuredClone(m.playerBody),...structuredClone(original.bodyPlayer)},
  b={...structuredClone(m.opponentBody),...structuredClone(original.bodyOpponent)},
  p={...structuredClone(m.individual),mechanicalFoundation:{baselineAttributes:structuredClone(m.individual.baselineAttributes)},rngState:original.npcRng},
  scratch={mechanicsVersion:2,world:{minutes:f.startedMinute,location:row.venue},log:[],rngState:original.rng,
   player:{capabilityProfile:s.player.capabilityProfile,rift:s.player.rift,attributes:structuredClone(m.playerAttributes),
    skills:{combat:{rank:m.combatRank}},stamina:a.stamina},
   table:{healthModel:'wounds-v1',powerPhysiology:s.table.powerPhysiology,combatants:{player:a,[f.enemyId]:b}},battle:f};
 let previous=f.entrySeal,elapsed=Q.make('elapsed','0'),ended=false,pos=position(f);
 for(let i=0;i<f.rows.length;i++){
  const r=f.rows[i],z=r?.source;
  if(ended||!z||r.seal!==hash(z)||z.origin!==ROW||z.previous!==previous||z.round!==i+1||z.witnessHash!==hash(z.witness)||
   z.witness?.details?.entrySeal!==f.entrySeal||!People.verifyPhysicalContestChoice(z.result?.decision)||
   z.result.decision.context.entrySeal!==f.entrySeal||z.result.decision.context.round!==i+1)
   throw Error('Unverified archived arena commitment chain');
  const d=z.witness?.details,decision=z.result.decision,
   context={entrySeal:f.entrySeal,gapMillimetres:pos.opponentCentre-pos.playerCentre-f.geometry.playerBodyExtent-f.geometry.opponentBodyExtent,
    kind:policy.kind,holder:pos.hold?.holder??'none',round:i+1,stamina:b.stamina};
  if(!allowed(policy,z.intent)||!fit(a)||!fit(b)||z.witness?.type!=='story'||!prose(z.witness.text)||
   z.witness.day!==E.day(scratch)||z.witness.time!==E.clock(scratch)||
   d?.origin!==WITNESS||d.actorId!==f.actorId||d.round!==i+1||d.location!==row.venue||
   !eq(d.position,pos)||d.conditionSeal!==hash(bodies(scratch,f))||
   !prose(d.localRefereeObservation)||!prose(d.currentSupportObservation)||d.safeRunoutAndNoObstacles!==true||
   (policy.kind==='disarm'?d.oneTrainingWeaponNoReinforcement!==true:d.unarmedNoReinforcement!==true)||
   d.controlledContactNoOtherEffect!==true||!eq(decision.context,context)||decision.personOriginHash!==p.originHash||
   decision.rngBefore!==p.rngState||decision.fatigue!==p.fatigue||decision.status!==p.status)
   throw Error('Unverified archived arena witness or independent chronology');
  p.rngState=decision.rngAfter;
  const replay=resolveCommitted(scratch,f,policy,pos,z.intent,decision,d,m.physical,p,a,b,i+1);
  if(!eq(replay,z.result))throw Error('Unverified archived arena mechanical outcome');
  pos=replay.position;
  const dt=z.result.outcome?.kind==='surrender'?Q.make('elapsed','1000000'):z.result.outcome?.kind==='foul-disqualification'?Q.make('elapsed','500000'):
   ['pin','disarm'].includes(policy.kind)?z.result.actionDuration:Q.make('elapsed','4000000');
  if(n(dt,'elapsed')<=0n||n(dt,'elapsed')>4000000n)throw Error('Invalid archived arena event duration');
  elapsed=Q.add(elapsed,dt);
  if(!eq(z.result.position.elapsed,elapsed))throw Error('Unverified archived arena elapsed time');
  ended=!!z.result.outcome;previous=r.seal;
 }
 if(!ended||!eq(q.elapsed,elapsed))throw Error('Archived arena has no resolved original objective');
 if(policy.kind==='disarm')require('./tactical-disarm').verifyDrop(s,q);
 return true;
}
function witnessCondition(s){return hash(bodies(s,s.battle));}
module.exports=Object.freeze({ENTRY,WITNESS,begin,step,status,witnessCondition,verifyArchived,verifyEntryRecords});
