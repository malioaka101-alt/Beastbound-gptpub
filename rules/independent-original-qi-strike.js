'use strict';
// First-Gate self-study uses the existing Meridian Qi owner and the same
// original twelve-day course, practical check, resource and fatigue law.
const Crypto=require('node:crypto'),C=require('./core'),Build=require('./build'),
 Self=require('./self-taught-basic-techniques'),Combat=require('./combat'),
 Night=require('../world/independent-meridian-night-qi');
const ORIGIN='source-earned-independent-original-qi-strike-study-v1',
 KEYS={gates:'originalMeridianGates',sea:'originalMeridianSea',
  web:'originalMeridianWeb',advanced:'originalMeridianAdvanced'},
 ID='qi_strike',T=Self.TYPES[ID],STRIKE='source-earned-independent-original-qi-strike-combat-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(n)&&n>=a&&n<=b,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rows(p){
 return Object.values(KEYS).flatMap(k=>(p?.[k]?.rests||[]).filter(x=>x.source?.origin===ORIGIN));
}
function nextDay(history,day){
 const last=history.at(-1)?.source;
 if(!last)return 1;
 if(last.day>=day||last.learned)return null;
 if(last.studyDay<Self.DAYS)return last.studyDay+1;
 return day-last.day>=6?1:null;
}
function practical(p,roll,penalty){
 const modifier=Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)-penalty,
  margin=roll+modifier+C.naturalAdjustment(roll)-T.dc;
 return {roll,modifier,dc:T.dc,margin,degree:C.degree(margin),success:margin>=0};
}
function endOf(q){return (q?.completedMinute??q?.endMinute??(q?.startMinute+q?.actualMinutes))||0;}
function lastEnd(r){
 return Math.max(endOf((r.sessions||r.attempts||[]).at(-1)?.source),
  endOf(r.rests?.at(-1)?.source));
}
function gate(p){
 const g=p?.originalMeridianGates?.gates?.[0];
 return p?.originalMeridianLadder?.primaryMapped===12&&g?.number===1&&g.band==='Lower'&&
  ['Sound','Perfect','Flawed'].includes(g.quality)?g:null;
}
function available(s,p){
 const g=gate(p),selected=Night.active(p,s.mechanicsVersion===2);
 if(!g||!selected)return null;
 const [owner,r]=selected;
 if(!require('../world/independent-meridian-'+owner).verify(s,p))
  throw Error('Original independent Meridian Qi history failed replay');
 return {g,owner,r};
}
function dailyValid(s,p,q){
 const d=q.dailyActivity,x=q.offscreenOpportunity;
 if(!d||!x||d.origin!=='independent-person-daily-life-v1'||
  d.actorId!==p.actorId||d.identityHash!==p.originHash||d.day!==q.day+1||
  d.action!=='study'||d.focus!=='meridian'||hash(d)!==x.independentDailySourceHash||
  !int(d.rngBefore,1,0xffffffff)||!int(d.rngAfter,1,0xffffffff))return false;
 const rng={rngState:d.rngBefore};C.die(rng,100);C.die(rng,100);C.die(rng,100);
 return rng.rngState===d.rngAfter&&
  require('../world/independent-original-power-days').verifyStudyEvidence(s,p,q)&&
  require('../world/lived-places').location(s,x.privatePhysicalSite)?.biome==='settlement';
}
function replayStudy(s,p,row,owner,energy,previousEnd){
 const q=row?.source,g=gate(p),body=s.table?.combatants?.['npc_'+p.id];
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.system!=='meridian'||q.techniqueId!==ID||
  !owner||q.owner!==owner||!g||q.gateSource!==g.sourceHash||q.day<=g.day||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
  !body?.npcOrigin||q.originalCombatEntrySeal!==body.npcOrigin.seal||
  !int(q.day)||q.completedDay!==q.day||q.startMinute!==q.day*1440+600||
  q.startMinute<previousEnd||q.actualMinutes!==120||q.completedMinute!==q.startMinute+120||
  q.completedMinute>s.world.minutes||!dailyValid(s,p,q)||
  !int(q.rngBefore,1,0xffffffff)||!int(q.rngAfter,1,0xffffffff)||
  !int(q.woundPenalty,0,1)||!int(q.staminaBefore,1)||!eq(q.woundsBefore,[0,0,0])||
  !eq(q.energyBefore,energy))return null;
 const history=rows(p).filter(x=>x.source.completedMinute<q.completedMinute);
 const same=rows(p).filter(x=>x.source.day===q.day);
 if(same.length>1||nextDay(history,q.day)!==q.studyDay)return null;
 const rng={rngState:q.rngBefore},final=q.studyDay===Self.DAYS,
  check=final?practical(p,C.die(rng,20),q.woundPenalty):null,
  cost=final?T.energyCost:0,after={...energy,currentQi:energy.currentQi-cost};
 if(energy.currentQi<cost||q.qiSpent!==cost||!eq(q.energyAfter,after)||
  !eq(q.check,check)||q.rngAfter!==rng.rngState||q.learned!==!!check?.success||
  q.staminaAfter!==q.staminaBefore-(check?.degree==='severe failure'?1:0))return null;
 return after;
}
function afterDaily(s,ctx){
 const p=ctx.actor,b=ctx.body;
 if(ctx.dailyActivity.action!=='study'||ctx.dailyActivity.focus!=='meridian'||
  !ctx.life.interests.includes('meridian')||ctx.loc.biome!=='settlement'||
  ctx.condition.workAndOrdinaryPracticeBlocked||b.status!=='ok'||b.stamina<1||
  b.wounds.some(x=>x!==0)||
  require('./independent-original-higher-architectures').usedDay(p,ctx.workDay))return null;
 const v=available(s,p);
 if(!v||ctx.workDay<=v.g.day)return null;
 const {owner,r,g}=v,day=ctx.workDay,startMinute=day*1440+600,
  studyDay=nextDay(rows(p),day),final=studyDay===Self.DAYS,cost=final?T.energyCost:0;
 if(!studyDay||lastEnd(r)>startMinute||(r.rests||[]).length>=480||
  r.energy.currentQi<cost)return null;
 const e=require('../world/independent-original-power-days').opportunityEvidence(ctx,'meridian'),
  rngBefore=p.rngState,staminaBefore=b.stamina,woundPenalty=Combat.penalty(b),
  energyBefore=structuredClone(r.energy),woundsBefore=[...b.wounds];
 let check=null;
 if(final){
  const log=s.log.slice();
  try{
   const roll=C.check(s,{modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)-woundPenalty,
    dc:T.dc,label:'Independent original Qi Strike practical',independentRngOwner:p,privateDisplay:true});
   check=practical(p,roll.roll,woundPenalty);
   if(check.degree==='severe failure')b.stamina=Math.max(0,b.stamina-1);
  }finally{s.log.splice(0,s.log.length,...log);}
 }
 const source={origin:ORIGIN,owner,actorId:p.actorId,individualOriginHash:p.originHash,
  system:'meridian',techniqueId:ID,gateSource:g.sourceHash,originalCombatEntrySeal:b.npcOrigin.seal,
  originalShiftHash:ctx.originalShiftHash,originalSceneHash:hash(e),offscreenOpportunity:e,
  dailyActivity:structuredClone(ctx.dailyActivity),day,completedDay:day,startMinute,actualMinutes:120,
  completedMinute:startMinute+120,studyDay,rngBefore,rngAfter:p.rngState,
  staminaBefore,staminaAfter:b.stamina,woundPenalty,woundsBefore,energyBefore,
  qiSpent:cost,energyAfter:{...energyBefore,currentQi:energyBefore.currentQi-cost},
  check,learned:!!check?.success};
 const row={source,seal:hash(source)};
 if(!replayStudy(s,p,row,owner,energyBefore,lastEnd(r)))throw Error('Original Qi Strike study failed replay');
 (r.rests||=[]).push(row);r.energy=source.energyAfter;
 return {kind:'original-basic-technique-study',system:'meridian',techniqueId:ID,
  studyDay,learned:source.learned,actualQiSpent:cost,originalSourceHash:row.seal,noPlayerKnowledge:true};
}
// v2 capability route: the actual canonical basic form is demonstrated
// through the existing witnessed circulation owner. Legacy courses and
// their histories remain untouched; no automatic combat action is enabled.
function candidateSpecification(){
 const form=require('./meridian-qi-strike').FORM,qiCost=Build.qiTechniqueCost(form);
 if(qiCost!==T.energyCost||form.damage!==8||form.rng!=='close'||form.area!=='single'||form.projectionM!==0||form.riders!==0)
  throw Error('Original First-Gate Qi Strike form differs from the established source');
 return {techniqueId:ID,qiCost,baseDC:T.dc,damage:form.damage,range:'close',nonlethal:true};
}
function candidateStatus(s,p){
 if(s?.mechanicsVersion!==2||!p)return null;
 const Circulation=require('./independent-meridian-circulation'),learned=Circulation.rows(p).find(x=>
  x.source.scope?.application==='qi-strike'&&x.source.accepted&&x.source.check?.success&&x.source.completedMinute<=s.world.minutes);
 if(!learned)return null;
 const v=available(s,p);
 if(!v)throw Error('Candidate Qi Strike requires verified original Meridian history');
 return {...candidateSpecification(),originalSourceHash:learned.seal,
  learnedAtMinute:learned.source.completedMinute,privateToGM:true,
  combatReady:false,noAutomaticStageOrCombatGrant:true};
}
// Internal candidate tactical participant preflight. This is deliberately
// read-only: an actual tactical owner must still establish geometry, personal
// choice, committed timing, debit, roll and replay. Never use as v1 profile.
function candidateContactProfile(s,actorId){
 if(s?.mechanicsVersion!==2||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Actual candidate independent human required');
 const realm=require('../world/simulation').peek(s),p=realm?.emergentPeople?.people?.[actorId.slice(9)],
  id='npc_'+actorId.slice(9),b=s.table?.combatants?.[id],minute=s.world.minutes,site=s.world.location;
 if(!p||p.actorId!==actorId||p.status!=='active'||!b||b.npcOrigin?.actorId!==actorId||
  !require('./unified').currentNpcWoundCondition(s,actorId)||b.status!=='ok'||!int(b.stamina,1))
  throw Error('Actual active independent human body required');
 const presence=require('../world/person-presence').resolve(realm,actorId,site,Math.floor(minute/1440),minute%1440)?.presence;
 if(!presence||presence.actorId!==actorId||presence.originHash!==p.originHash||presence.location!==site)
  throw Error('Current actual independent participant presence required');
 const learned=candidateStatus(s,p),v=learned&&Night.active(p,true);
 if(!learned||!v||v[1].energy.currentQi<learned.qiCost)
  throw Error('Verified learned individual Qi Strike and sufficient current Qi required');
 const phenotype=p.mechanicalFoundation?.congenitalPhenotype;
 if(!phenotype||!require('./congenital-phenotype').externalConduit(phenotype,'ordinary-external-qi').allowed)
  throw Error('Original congenital physiology lacks the ordinary external Qi conduit');
 const Skills=require('./independent-candidate-skills');
 if(!Skills.verifySources(s,p))throw Error('Original individual skill history failed replay');
 const rank=C.int(Skills.at(p,'meridian',minute).rank,'earned independent Cultivation rank',0,5),
  wisdom=C.int(p.mechanicalFoundation.baselineAttributes.wis,'original independent Wisdom',1,30);
 return {actorId,combatantId:id,site,minute,shiftHash:presence.hash,originalShift:structuredClone(presence),originalEntrySeal:b.npcOrigin.seal,
  individualOriginHash:p.originHash,techniqueId:ID,source:learned.originalSourceHash,
  learnedAtMinute:learned.learnedAtMinute,owner:v[0],qiCost:learned.qiCost,damage:learned.damage,offM:0,
  modifier:Math.floor((wisdom-10)/2)+2*rank,nonlethal:true,privateToGM:true,
  requiresActualTacticalCommit:true,combatReady:false};
}
// First supported independent contact opportunity in an existing field
// encounter: an actually present third human on the far side of the
// original animal, on a witnessed clear stationary longitudinal line.
// No action or consent is inferred. Moving targets and human-v-human
// encounters require their own committed trajectory/participant owner.
function candidateContactWindow(s,actorId,witnessIndex){
 if(!int(witnessIndex,0))throw Error('Original witness index required');
 const pos=require('./encounter').sceneStatus(s).tactical?.actionPosition;
 return contactWindowAt(s,actorId,s.log?.[witnessIndex],pos,(s.battle?.tacticalActions?.rows?.length??0)+1);
}
// An actual bounded rest-to-rest approach occupies the first three seconds
// of the existing four-second interval. The last second is the single
// learned contact. Use the conservative whole adult age range rather than
// inventing an exact age or another capability multiplier.
function approachProof(p,q,minute){
 if(q.approach===undefined)return null;
 const m=q.approach,Q=require('./typed-quantity'),Motion=require('./tactical-intrinsic-motion'),
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!m||Object.keys(m).sort().join('|')!=='clearPathObservation|distance|footingAndBrakingObservation|unassistedRestToRest'||
  m.distance?.kind!=='distance'||!prose(m.clearPathObservation)||!prose(m.footingAndBrakingObservation)||
  m.unassistedRestToRest!==true||p.ageBand!=='adult, exact birthday not established')
  throw Error('Actual supported independent approach required');
 const travel=Q.validate(m.distance);
 if(travel<1n||travel>1000n)throw Error('Bounded independent approach exceeds the current local lane budget');
 const elapsed=Q.make('elapsed','3000000'),required=Motion.demand(m.distance,elapsed),
  reference=require('./independent-local-physical-application').ageModel(p,{
   minYears:18,maxYears:120,actualAgeEvidenceObservation:'The original living adult identity supports only the conservative whole adult interval.'
  },minute);
 if(['speed','acceleration'].some(k=>Q.compare(required[k],reference.model[k])>0))
  throw Error('Independent approach exceeds the supported individual movement reference');
 return {distance:m.distance,elapsed,required,reference,contactAt:Q.make('elapsed','4000000'),
  noExtraWorldTime:true,noActivePowerOrImpactInference:true};
}
// A retreating animal follows the original ordinary four-second gait.
// On this far-side lane its retreat brings it towards the stationary
// individual. Contact occurs only at the completed rest-to-rest endpoint;
// no early interception, damage-induced trajectory change or forced plan.
function targetMotionProof(q,plan,centre){
 if(q.movingTargetContact===undefined)return null;
 const m=q.movingTargetContact,Q=require('./typed-quantity'),
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!m||Object.keys(m).sort().join('|')!=='actualClearRetreatLaneObservation|contactOnlyAtCompletedTrajectory|noEarlyContactOrImpulse'||
  !prose(m.actualClearRetreatLaneObservation)||m.contactOnlyAtCompletedTrajectory!==true||
  m.noEarlyContactOrImpulse!==true||plan!=='retreat')
  throw Error('Actual independently committed retreat and stationary endpoint contact required');
 return {action:'retreat',distance:Q.make('distance','1000'),elapsed:Q.make('elapsed','4000000'),
  targetCentreAfter:Q.add(centre,Q.make('distance','1000')),contactAt:Q.make('elapsed','4000000'),
  noEarlyInterceptionOrExtraTime:true};
}
// Existing ordinary contact time is one second. A separately witnessed
// independent contact may share it, follow it, or precede a two-second
// beast-only strike. No conversion of Qi into physical impulse.
function concurrentProof(q,enemyAction,intent){
 if(q.concurrentContact===undefined)return null;
 const x=q.concurrentContact,Q=require('./typed-quantity'),prose=v=>typeof v==='string'&&v.trim().length>=25&&v.length<=900;
 if(!x||Object.keys(x).sort().join('|')!=='bothCommittedBeforeContact|contactAt|currentTimingObservation|ordinaryContactAt|stationarySeparateInterfaces'||
  x.bothCommittedBeforeContact!==true||x.stationarySeparateInterfaces!==true||!prose(x.currentTimingObservation)||
  x.contactAt?.kind!=='elapsed'||x.ordinaryContactAt?.kind!=='elapsed'||
  !['1000000','2000000'].includes(x.contactAt.value)||!['1000000','2000000'].includes(x.ordinaryContactAt.value)||
  Q.validate(x.contactAt)<1n||Q.validate(x.ordinaryContactAt)<1n||
  !['hold','strike'].includes(enemyAction)||!['guard','strike','weapon_strike'].includes(intent)||
  (enemyAction==='hold'&&intent==='guard')||q.approach!==undefined||q.movingTargetContact!==undefined||
  (x.ordinaryContactAt.value==='2000000'&&(x.contactAt.value!=='1000000'||intent!=='guard'||enemyAction!=='strike')))
  throw Error('Actual supported concurrent stationary attack timing required');
 return {contactAt:x.contactAt,ordinaryContactAt:x.ordinaryContactAt,enemyAction,intent,
  bothCommittedBeforeContact:true,noRetroactiveCancellation:true};
}
function contactWindowAt(s,actorId,e,pos,index,combatContext=null){
 const a=candidateContactProfile(s,actorId),f=s.battle,
  d=e?.details,q=d?.independentQiContactOpportunity,
  opening=f?.tacticalOpening,E=require('../engine'),Q=require('./typed-quantity'),
  Clock=require('./shared-world-clock');
 if(!int(index,1)||f?.mode!=='tactical-v2'||!opening||opening.seal!==hash(opening.source)||
  e?.type!=='story'||e.day!==E.day(s)||e.time!==E.clock(s)||
  d?.origin!=='gm-witnessed-tactical-mundane-action-v2'||d.openingSeal!==opening.seal||
  d.beastId!==f.beastId||d.location!==a.site||opening.source.location!==a.site||
  opening.source.started!==a.minute||d.index!==index||
  !q||q.actorId!==actorId||q.originalPresenceHash!==a.shiftHash||
  q.originalCombatEntrySeal!==a.originalEntrySeal||q.learnedTechniqueSource!==a.source||
  q.targetId!==f.enemyId||q.targetId!=='beast:'+f.beastId||
  q.actualClearFarSideContactLine!==true||q.noAssumedConsentOrFutureMovement!==true||
  typeof q.currentLocalContactObservation!=='string'||q.currentLocalContactObservation.trim().length<25||
  q.currentLocalContactObservation.length>900)
  throw Error('Current source-bound independent stationary contact opportunity required');
 if(!pos||pos.ended||pos.aftermath||pos.containment||!eq(d.elapsed,pos.elapsed)||!eq(d.separation,pos.separation))
  throw Error('Current committed encounter position required');
 const n=(v,k)=>{if(v?.kind!==k)throw Error('Exact typed independent contact geometry required');return Q.validate(v);};
 const pe=n(d.playerForwardExtent,'distance'),be=n(d.beastForwardExtent,'distance'),
  sep=n(pos.separation,'distance'),centre=n(q.actorCentre,'distance'),extent=n(q.actorBodyExtent,'distance');
 if(pe<=0n||be<=0n||extent<=0n||extent>1500n||sep<pe+be||
  (pos.extent&&n(pos.extent,'distance')!==pe+be)||centre>45000n||centre<sep+be+extent)
  throw Error('Independent participant intersects the established encounter body or lies outside the supported lane');
 const p=require('../world/simulation').peek(s).emergentPeople.people[actorId.slice(9)],
  approach=approachProof(p,q,a.minute),travel=approach?n(approach.distance,'distance'):0n,
  motion=targetMotionProof(q,q.movingTargetContact===undefined?null:require('./combat-agency').choose(s).plan,pos.separation),
  concurrent=concurrentProof(q,combatContext?.enemyAction,combatContext?.intent),
  gap=centre-extent-sep-be,finalGap=gap-travel-(motion?1000n:0n);
 if(finalGap<0n)throw Error('Independent contact trajectory would intersect the target');
 if(finalGap>1000n)throw Error('Independent Qi Strike is outside the original one-metre local contact budget');
 if(q.difficultyContext!==undefined)require('./situational-difficulty').validate(q.difficultyContext);
 const end=Q.add(pos.elapsed,Q.make('elapsed','4000000')),
  interval=Clock.window(opening.source.started,Clock.read(s).carry,pos.elapsed,end);
 return {actorId,combatantId:a.combatantId,targetId:q.targetId,openingSeal:opening.seal,
  witnessHash:hash(e),index:d.index,actorCentre:q.actorCentre,actorBodyExtent:q.actorBodyExtent,
  targetCentre:pos.separation,targetBodyExtent:d.beastForwardExtent,
  clearance:Q.make('distance',finalGap),interval,profile:a,privateToGM:true,
  ...(approach?{approach,contactCentre:Q.make('distance',centre-travel),initialClearance:Q.make('distance',gap),...(motion?{targetMotion:motion}:{})}:motion?{targetMotion:motion,initialClearance:Q.make('distance',gap)}:concurrent?{concurrent}:{stationaryOpportunityOnly:true}),requiresActualIndependentCommitAndTargetTiming:true,combatReady:false};
}
const CANDIDATE_CHOICE='source-owned-independent-tactical-qi-choice-v2';
// A private decision transition, not a command. The same original person,
// source, event, interval and personal RNG produce the same answer until
// that event is actually committed by the tactical owner.
function candidateChoice(s,actorId,witnessIndex){return choiceFor(s,candidateContactWindow(s,actorId,witnessIndex));}
function choiceFor(s,window,behavior=s.battle.enemyBehavior){
 const actorId=window.actorId,p=require('../world/simulation').peek(s).emergentPeople.people[actorId.slice(9)],
  style=behavior?.style;
 if(!['territorial','defensive','cautious','predatory'].includes(style)&&!(style==='human-conflict'&&s.battle.mode==='tactical-independent-v2'&&window.independentField===true))
  throw Error('Original current opponent behaviour required for independent choice');
 const decision=require('./combat-agency').individualStrikeChoice({
  personality:p.personality,fatigue:p.fatigue,predatoryThreat:style==='predatory',rngBefore:p.rngState});
 const source={origin:CANDIDATE_CHOICE,window,individualOriginHash:p.originHash,
  personality:p.personality,fatigue:p.fatigue,opponentBehaviorHash:hash(behavior),
  predatoryThreat:style==='predatory',...decision,
  noForcedAllyOrPlayerControlledDamage:true,noActualAttackOrResourceDebit:true};
 return {source,seal:hash(source)};
}
// Replaying an already captured choice must not consult later current
// fatigue or RNG. The enclosing action journal authenticates its opening
// snapshot, witness, and chronological personal RNG endpoint.
function verifyCandidateChoice(row,window,person,behavior,rngBefore){
 const q=row?.source;
 if(!q||row.seal!==hash(q)||q.origin!==CANDIDATE_CHOICE||!eq(q.window,window)||
  q.individualOriginHash!==person.originHash||q.personality!==person.personality||
  q.fatigue!==person.fatigue||q.opponentBehaviorHash!==hash(behavior)||
  q.predatoryThreat!==(behavior.style==='predatory')||q.rngBefore!==rngBefore||
  q.noForcedAllyOrPlayerControlledDamage!==true||q.noActualAttackOrResourceDebit!==true)return false;
 try{
  const d=require('./combat-agency').individualStrikeChoice({personality:q.personality,fatigue:q.fatigue,
   predatoryThreat:q.predatoryThreat,rngBefore});
  return eq(q,{origin:CANDIDATE_CHOICE,window,individualOriginHash:person.originHash,
   personality:person.personality,fatigue:person.fatigue,opponentBehaviorHash:hash(behavior),
   predatoryThreat:behavior.style==='predatory',...d,
   noForcedAllyOrPlayerControlledDamage:true,noActualAttackOrResourceDebit:true});
 }catch{return false;}
}
const CANDIDATE_CONTACT='source-earned-independent-tactical-qi-contact-v2';
function personalSnapshot(s,actorId){
 const a=candidateContactProfile(s,actorId),p=require('../world/simulation').peek(s).emergentPeople.people[actorId.slice(9)],
  r=p[KEYS[a.owner]];
 return {actorId,individualOriginHash:p.originHash,owner:a.owner,rng:p.rngState,
  body:structuredClone(s.table.combatants[a.combatantId]),energy:structuredClone(r.energy),
  restCount:(r.rests||[]).length,restSeal:r.rests?.at(-1)?.seal??null};
}
// Internal action owned by the tactical journal. Call only on the original
// transaction scratch, after the shared stationary guard/hold preflight.
// The enclosing event commits time; neither this owner nor replay ticks it.
function prepareCandidateContact(s,event,pos,index,actualEnemyAction='hold',intent='guard'){
 const d=event?.details,q=d?.independentQiContactOpportunity,actorId=q?.actorId,
  f=s.battle,snapshot=f?.tacticalActions?.initial?.independentQiParticipant;
 if(!snapshot||snapshot.actorId!==actorId||
  f.tacticalActions.rows.slice(0,index-1).some(x=>!x.source.result.independentQiContact)||
  (q?.concurrentContact===undefined?actualEnemyAction!==(q?.movingTargetContact===undefined?'hold':'retreat'):
   !['hold','strike'].includes(actualEnemyAction))||
  require('./combat-agency').choose(s).plan!==(actualEnemyAction==='strike'?'attack':actualEnemyAction))
  throw Error('Original stationary independent contact commitment required');
 const window=contactWindowAt(s,actorId,event,pos,index,{enemyAction:actualEnemyAction,intent}),decision=choiceFor(s,window),
  a=window.profile,p=require('../world/simulation').peek(s).emergentPeople.people[actorId.slice(9)],
  r=p[KEYS[a.owner]],body=s.table.combatants[a.combatantId],target=s.table.combatants[window.targetId],
  Clock=require('./shared-world-clock');
 if(snapshot.individualOriginHash!==p.originHash||snapshot.owner!==a.owner||
  !target||target.status!=='ok'||body.conditions?.length||
  (window.approach&&(body.wounds.some(n=>n>0)||body.stamina<2))||
  (body.wounds.some(n=>n>0)&&!(typeof q.currentFunctionalObservation==='string'&&q.currentFunctionalObservation.trim().length>=25&&q.currentFunctionalObservation.length<=900&&q.noRestoredFunctionAssumed===true))||
  (r.rests||[]).length>=480||r.energy.currentQi<a.qiCost||
  !require('./independent-candidate-skills').timeline(p).available(window.interval.start.minute,window.interval.end.minute+1))
  throw Error('Actual individual contact condition, available interval and finite Qi required');
 const prior=r.rests?.at(-1)?.source;
 if(prior?.origin===CANDIDATE_CONTACT?
   Clock.comparePoints(prior.decision.source.window.interval.end,window.interval.start)>0:
   lastEnd(r)>window.interval.start.minute)
  throw Error('Overlapping original independent Qi commitment');
 const previous=f.tacticalActions.rows[index-2]?.source?.result?.independentQiContact?.source;
 if(previous&&(!eq(previous.actorCentreAfter??previous.decision.source.window.actorCentre,window.actorCentre)||
  !eq(previous.decision.source.window.actorBodyExtent,window.actorBodyExtent)))
  throw Error('Stationary independent participant cannot change its established position');
 const source={origin:CANDIDATE_CONTACT,owner:a.owner,actorId,individualOriginHash:p.originHash,
  gateSource:gate(p).sourceHash,completedMinute:window.interval.end.minute,completedDay:Math.floor(window.interval.end.minute/1440),
  decision,behavior:structuredClone(f.enemyBehavior),energyBefore:structuredClone(r.energy),
  actorBefore:structuredClone(body),targetBefore:structuredClone(target),worldRngBefore:s.rngState,
  difficultyContext:q.difficultyContext??null,qiSpent:decision.source.accepted?a.qiCost:0,
  staminaSpent:decision.source.accepted?1+(window.approach?1:0):0,
  ...(window.approach?{actorCentreAfter:decision.source.accepted?window.contactCentre:window.actorCentre}: {})};
 const commitment={source,r,p,body,target,window,a,q,actorId};commitPersonalCost(commitment);return commitment;
}
// The same finite personal reserve owner pays every field technique start.
function commitPersonalCost(t){
 const {source,r,p,body}=t;
 if(p.rngState!==source.decision.source.rngBefore||!eq(r.energy,source.energyBefore)||body.stamina!==source.actorBefore.stamina)
  throw Error('Personal combat start no longer matches original commitment');
 p.rngState=source.decision.source.rngAfter;
 if(source.qiSpent){r.energy.currentQi-=source.qiSpent;body.stamina-=source.staminaSpent;}
}
function prepareGroupContact(s,window,opportunity,snapshot){
 const a=window.profile,actorId=a.actorId,p=require('../world/simulation').peek(s).emergentPeople.people[actorId.slice(9)],
  r=p[KEYS[a.owner]],body=s.table.combatants[a.combatantId],target=s.table.combatants[window.targetId],
  Clock=require('./shared-world-clock'),behavior={style:'human-conflict',targetId:window.targetId,nonlethal:true},
  decision=choiceFor(s,window,behavior);
 if(s.battle?.mode!=='tactical-independent-v2'||window.independentField!==true||
  !snapshot||snapshot.actorId!==actorId||snapshot.individualOriginHash!==p.originHash||snapshot.owner!==a.owner||
  !target||target.status!=='ok'||body.status!=='ok'||body.conditions?.length||
  (body.wounds.some(n=>n>0)&&!(typeof opportunity.currentFunctionalObservation==='string'&&opportunity.currentFunctionalObservation.trim().length>=25&&opportunity.noRestoredFunctionAssumed===true))||
  (r.rests||[]).length>=480||r.energy.currentQi<a.qiCost||
  !require('./independent-candidate-skills').timeline(p).available(window.interval.start.minute,window.interval.end.minute+1))
  throw Error('Actual available independent human contact required');
 const prior=r.rests?.at(-1)?.source;
 if(prior?.origin===CANDIDATE_CONTACT?Clock.comparePoints(prior.decision.source.window.interval.end,window.interval.start)>0:lastEnd(r)>window.interval.start.minute)
  throw Error('Overlapping original independent Qi commitment');
 const source={origin:CANDIDATE_CONTACT,owner:a.owner,actorId,individualOriginHash:p.originHash,gateSource:gate(p).sourceHash,
  completedMinute:window.interval.end.minute,completedDay:Math.floor(window.interval.end.minute/1440),decision,behavior,
  energyBefore:structuredClone(r.energy),actorBefore:structuredClone(body),targetAtCommit:structuredClone(target),
  difficultyContext:opportunity.difficultyContext??null,qiSpent:decision.source.accepted?a.qiCost:0,staminaSpent:decision.source.accepted?1:0};
 return {source,r,p,body,target,window,a,q:opportunity,actorId};
}
function groupCheck(s,t){
 const {source,body,target,window,a,actorId,q}=t;
 source.checkActorBefore=structuredClone(body);source.checkTargetBefore=structuredClone(target);
 const interrupted=!!(source.qiSpent&&(body.status!=='ok'||target.status!=='ok'));
 if(interrupted)source.interruptedBeforeContact=true;
 source.attackPrepared=source.qiSpent&&!interrupted?Combat.candidateQiContact(s,{actorId,targetId:window.targetId,modifier:a.modifier,
  ...(q.difficultyContext===undefined?{}:{difficultyContext:q.difficultyContext})},true):null;
 source.rngAfter=t.p.rngState;
}
function finishGroupContact(s,t){
 const {source,r,body,target}=t;
 source.targetBefore=structuredClone(target);source.worldRngBefore=s.rngState;
 source.attack=source.attackPrepared?Combat.applyCandidateQiContact(s,source.attackPrepared):null;
 source.worldRngAfter=s.rngState;source.actorAfterStamina=source.actorBefore.stamina-source.staminaSpent;
 source.targetAfter=structuredClone(target);source.energyAfter=structuredClone(r.energy);
 const receipt={source,seal:hash(source)};(r.rests||=[]).push(receipt);return receipt;
}
function verifyGroupOpeningProfile(s,p,a,snapshot,minute,site){
 try{
 const learned=require('./independent-meridian-circulation').rows(p).find(x=>x.seal===a.source&&x.source.scope?.application==='qi-strike'&&x.source.accepted&&x.source.check?.success&&x.source.completedMinute===a.learnedAtMinute),
 spec=candidateSpecification(),rank=require('./independent-candidate-skills').at(p,'meridian',minute).rank,
 r=p[KEYS[a.owner]],prior=snapshot.restCount?r?.rests?.[snapshot.restCount-1]?.seal:null;
 return !!learned&&a.minute===minute&&a.site===site&&a.learnedAtMinute<=minute&&
  a.actorId===p.actorId&&a.individualOriginHash===p.originHash&&a.combatantId==='npc_'+p.id&&
  a.shiftHash===a.originalShift.hash&&require('../world/person-presence').historicalEmergentShift(p,a.originalShift,site,minute)&&
  a.originalEntrySeal===snapshot.body.npcOrigin?.seal&&snapshot.body.status==='ok'&&
  snapshot.owner===a.owner&&int(snapshot.rng,1,0xffffffff)&&!!r&&int(snapshot.restCount,0,r.rests?.length??0)&&
  snapshot.restSeal===prior&&int(snapshot.energy.currentQi,spec.qiCost,snapshot.energy.maxQi)&&
  int(snapshot.body.stamina,1,snapshot.body.maxStamina)&&a.qiCost===spec.qiCost&&a.damage===spec.damage&&a.offM===0&&a.nonlethal===true&&
  a.modifier===Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)+2*rank&&
  require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-qi').allowed;
 }catch{return false;}
}
function replayGroupContact(s,p,row,owner,energy,priorEnd){
 try{
 const q=row.source,w=q.decision.source.window,a=w.profile,Q=require('./typed-quantity'),Clock=require('./shared-world-clock'),
  Field=require('./tactical-independent-field'),link=Field.linkedContact(s,row);
 if(!link||row.seal!==hash(q)||q.origin!==CANDIDATE_CONTACT||q.owner!==owner||q.actorId!==p.actorId||
  q.individualOriginHash!==p.originHash||q.gateSource!==gate(p)?.sourceHash||a.actorId!==p.actorId||
  a.individualOriginHash!==p.originHash||a.owner!==owner||a.originalEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
  q.completedMinute!==w.interval.end.minute||q.completedDay!==Math.floor(q.completedMinute/1440)||
  Clock.comparePoints(w.interval.start,priorEnd)<0||w.interval.elapsed?.value!=='4000000'||
  !require('../world/person-presence').historicalEmergentShift(p,a.originalShift,a.site,a.minute)||
  a.shiftHash!==a.originalShift.hash||a.learnedAtMinute>a.minute||
  !eq(q.behavior,{style:'human-conflict',targetId:w.targetId,nonlethal:true})||
  !eq(q.energyBefore,energy)||!verifyCandidateChoice(q.decision,w,{originHash:p.originHash,personality:p.personality,fatigue:q.decision.source.fatigue},q.behavior,q.decision.source.rngBefore))return null;
 const learned=require('./independent-meridian-circulation').rows(p).find(x=>x.seal===a.source&&x.source.scope?.application==='qi-strike'&&x.source.accepted&&x.source.check?.success&&x.source.completedMinute===a.learnedAtMinute);
 const spec=candidateSpecification(),rank=require('./independent-candidate-skills').at(p,'meridian',a.minute).rank;
 if(!learned||a.qiCost!==spec.qiCost||a.damage!==spec.damage||a.offM!==0||a.nonlethal!==true||
  a.modifier!==Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)+2*rank||
  !require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-qi').allowed)return null;
 const op=link.event.details.opportunities.find(x=>x.actorId===p.actorId);
 if(!op||!eq(Field.window(link.f,link.event,link.index,a,op),w)||!eq(q.difficultyContext,op.difficultyContext??null))return null;
 const spend=q.decision.source.accepted?spec.qiCost:0,sta=spend?1:0,after={...energy,currentQi:energy.currentQi-spend};
 if(energy.currentQi<spec.qiCost||q.qiSpent!==spend||q.staminaSpent!==sta||!eq(q.energyAfter,after)||
  q.actorBefore.npcOrigin?.seal!==a.originalEntrySeal||q.actorBefore.status!=='ok'||
  !int(q.actorBefore.stamina,1,q.actorBefore.maxStamina)||q.actorAfterStamina!==q.actorBefore.stamina-sta||
  !int(q.worldRngBefore,1,0xffffffff))return null;
 const copy={actorId:p.actorId,rngState:q.decision.source.rngAfter},
  scratch={mechanicsVersion:2,world:{minutes:a.minute,location:a.site},log:[],rngState:q.worldRngBefore,player:{},
   battle:{mode:'tactical-independent-v2',tacticalOpening:link.f.tacticalOpening},
   table:{realm:{emergentPeople:{people:{[p.id]:copy}}},combatants:{[a.combatantId]:structuredClone(q.checkActorBefore),[w.targetId]:structuredClone(q.checkTargetBefore)}}};
 const interrupted=!!(spend&&(q.checkActorBefore.status!=='ok'||q.checkTargetBefore.status!=='ok'));
 if(interrupted?q.interruptedBeforeContact!==true:q.interruptedBeforeContact!==undefined)return null;
 const prepared=spend&&!interrupted?Combat.candidateQiContact(scratch,{actorId:p.actorId,targetId:w.targetId,modifier:a.modifier,
  ...(q.difficultyContext===null?{}:{difficultyContext:q.difficultyContext})},true):null;
 if(!eq(prepared,q.attackPrepared))return null;
 scratch.table.combatants[w.targetId]=structuredClone(q.targetBefore);
 const attack=prepared?Combat.applyCandidateQiContact(scratch,prepared):null;
 return eq(q.attack,attack)&&eq(q.targetAfter,scratch.table.combatants[w.targetId])&&q.rngAfter===copy.rngState&&
  q.worldRngAfter===scratch.rngState?after:null;
 }catch{return null;}
}
function finishCandidateContact(s,prepared){
 const {source,r,p,body,target,window,a,q,actorId}=prepared;
 // A later contact cannot strike a target already incapacitated by a
 // prior event. Actual committed costs and choice draw remain spent.
 source.targetBefore=structuredClone(target);source.worldRngBefore=s.rngState;
 const interrupted=!!(window.concurrent&&source.qiSpent&&target.status!=='ok');
 if(interrupted)source.interruptedBeforeContact=true;
 source.attack=source.qiSpent&&!interrupted?Combat.candidateQiContact(s,{actorId,targetId:window.targetId,modifier:a.modifier,
  ...(q.difficultyContext===undefined?{}:{difficultyContext:q.difficultyContext})}):null;
 source.rngAfter=p.rngState;source.worldRngAfter=s.rngState;
 source.actorAfterStamina=body.stamina;source.targetAfter=structuredClone(target);source.energyAfter=structuredClone(r.energy);
 const receipt={source,seal:hash(source)};
 (r.rests||=[]).push(receipt);
 return receipt;
}
function resolveCandidateContact(s,event,pos,index,enemyAction='hold',intent='guard'){
 return finishCandidateContact(s,prepareCandidateContact(s,event,pos,index,enemyAction,intent));
}
// The personal reserve journal is linked to the exact original active or
// archived encounter row, not to a caller-invented isolated expenditure.
function linkedContact(s,row){
 const w=row?.source?.decision?.source?.window;if(!w)return null;
 const battles=[s.battle,...(s.table?.tacticalEncounterHistory||[]).filter(x=>x?.source?.openingSeal===w.openingSeal&&x.seal===hash(x.source)).map(x=>x.source.battle)].filter(Boolean),
  matches=battles.filter(b=>b.tacticalOpening?.seal===w.openingSeal);
 if(matches.length!==1)return null;
 const f=matches[0],entry=f.tacticalActions?.rows?.[w.index-1],z=entry?.source;
 if(f.tacticalOpening.seal!==hash(f.tacticalOpening.source)||!z||entry.seal!==hash(z)||z.witnessHash!==hash(z.witness)||z.index!==w.index||z.openingSeal!==w.openingSeal||z.intent!==(w.concurrent?.intent??'guard')||
  z.result?.enemyAction!==(w.concurrent?.enemyAction??(w.targetMotion?'retreat':'hold'))||z.witnessHash!==w.witnessHash||
  !eq(z.result.independentQiContact,row)||!eq(z.witness.details.elapsed,
   require('./typed-quantity').subtract(z.result.position.elapsed,w.interval.elapsed)))return null;
 return {f,z};
}
function replayCandidateContact(s,p,row,owner,energy,priorEnd){
 if(row?.source?.decision?.source?.window?.independentField===true)return replayGroupContact(s,p,row,owner,energy,priorEnd);
 try{
 const q=row?.source,w=q?.decision?.source?.window,a=w?.profile,
  link=linkedContact(s,row),Clock=require('./shared-world-clock'),Q=require('./typed-quantity');
 if(!q||row.seal!==hash(q)||q.origin!==CANDIDATE_CONTACT||q.owner!==owner||!link||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||q.gateSource!==gate(p)?.sourceHash||
  a?.actorId!==p.actorId||a.individualOriginHash!==p.originHash||a.owner!==owner||
  a.originalEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
  q.completedMinute!==w.interval.end.minute||q.completedDay!==Math.floor(q.completedMinute/1440)||
  Clock.comparePoints(w.interval.start,priorEnd)<0||
  w.interval.elapsed?.value!=='4000000'||Clock.comparePoints(w.interval.end,w.interval.start)<=0||
  !require('../world/person-presence').historicalEmergentShift(p,a.originalShift,a.site,a.minute)||
  a.shiftHash!==a.originalShift.hash||a.learnedAtMinute>a.minute||
  !eq(q.behavior,link.f.enemyBehavior)||!eq(q.difficultyContext,link.z.witness.details.independentQiContactOpportunity.difficultyContext??null)||
  !eq(q.energyBefore,energy)||!verifyCandidateChoice(q.decision,w,{originHash:p.originHash,personality:p.personality,fatigue:q.decision.source.fatigue},q.behavior,q.decision.source.rngBefore))return null;
 const learned=require('./independent-meridian-circulation').rows(p).find(x=>x.seal===a.source&&x.source.scope?.application==='qi-strike'&&x.source.accepted&&x.source.check?.success&&x.source.completedMinute===a.learnedAtMinute);
 const spec=candidateSpecification(),rank=require('./independent-candidate-skills').at(p,'meridian',a.minute).rank;
 if(!learned||a.qiCost!==spec.qiCost||a.damage!==spec.damage||a.offM!==0||a.nonlethal!==true||
  a.modifier!==Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)+2*rank||
  !require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-qi').allowed)return null;
 const d=link.z.witness.details,opp=d.independentQiContactOpportunity;
 const approach=approachProof(p,opp,a.minute),travel=approach?Q.validate(approach.distance):0n,
  motion=targetMotionProof(opp,link.z.result.enemyAction,w.targetCentre),
  concurrent=concurrentProof(opp,link.z.result.enemyAction,link.z.intent),
  gap=Q.validate(w.actorCentre)-Q.validate(w.actorBodyExtent)-Q.validate(w.targetCentre)-Q.validate(w.targetBodyExtent),finalGap=gap-travel-(motion?1000n:0n);
 if(approach?(!eq(w.approach,approach)||!eq(w.contactCentre,Q.make('distance',Q.validate(w.actorCentre)-travel))||
  !eq(w.initialClearance,Q.make('distance',gap))||w.stationaryOpportunityOnly!==undefined||
  !eq(q.actorCentreAfter,q.decision.source.accepted?w.contactCentre:w.actorCentre)||q.actorBefore.wounds.some(n=>n>0)):
  (w.approach!==undefined||q.actorCentreAfter!==undefined||
   (motion?(!eq(w.targetMotion,motion)||w.stationaryOpportunityOnly!==undefined||!eq(w.initialClearance,Q.make('distance',gap))||
    !eq(link.z.result.position.separation,motion.targetCentreAfter)||link.z.result.decision?.plan!=='retreat'||link.z.result.beastCost!==1):
    (w.targetMotion!==undefined||(concurrent?(!eq(w.concurrent,concurrent)||w.stationaryOpportunityOnly!==undefined):
     (w.concurrent!==undefined||w.stationaryOpportunityOnly!==true))))))return null;
 if(opp.actorId!==a.actorId||opp.targetId!==w.targetId||opp.originalPresenceHash!==a.shiftHash||
  opp.originalCombatEntrySeal!==a.originalEntrySeal||opp.learnedTechniqueSource!==a.source||
  !eq(opp.actorCentre,w.actorCentre)||!eq(opp.actorBodyExtent,w.actorBodyExtent)||
  !eq(d.separation,w.targetCentre)||!eq(d.beastForwardExtent,w.targetBodyExtent)||
  finalGap<0n||finalGap>1000n||!eq(w.clearance,Q.make('distance',finalGap)))return null;
 const expectedInterval=Clock.window(a.minute,link.f.tacticalActions.initial.independentQiCarry,
  link.z.witness.details.elapsed,link.z.result.position.elapsed);
 if(!eq(expectedInterval,w.interval))return null;
 if(motion&&(!eq(w.targetMotion,motion)||!eq(link.z.result.position.separation,motion.targetCentreAfter)||link.z.result.decision?.plan!=='retreat'||link.z.result.beastCost!==1))return null;
 if(!motion&&w.targetMotion!==undefined)return null;
 const spend=q.decision.source.accepted?spec.qiCost:0,sta=spend?1+(approach?1:0):0,after={...energy,currentQi:energy.currentQi-spend};
 if(energy.currentQi<spec.qiCost||q.qiSpent!==spend||q.staminaSpent!==sta||!eq(q.energyAfter,after)||
  q.actorBefore.npcOrigin?.seal!==a.originalEntrySeal||q.actorBefore.status!=='ok'||
  !int(q.actorBefore.stamina,approach?2:1,q.actorBefore.maxStamina)||q.actorAfterStamina!==q.actorBefore.stamina-sta||
  !int(q.worldRngBefore,1,0xffffffff))return null;
 const copy={actorId:p.actorId,rngState:q.decision.source.rngAfter},
  scratch={mechanicsVersion:2,world:{minutes:a.minute,location:a.site},log:[],rngState:q.worldRngBefore,
   player:{},battle:{mode:'tactical-v2',enemyId:w.targetId,beastId:link.f.beastId},
   table:{realm:{emergentPeople:{people:{[p.id]:copy}}},combatants:{[a.combatantId]:structuredClone(q.actorBefore),[w.targetId]:structuredClone(q.targetBefore)}}};
 scratch.table.combatants[a.combatantId].stamina-=sta;
 const interrupted=!!(concurrent&&spend&&q.targetBefore.status!=='ok');
 if(interrupted?q.interruptedBeforeContact!==true:q.interruptedBeforeContact!==undefined)return null;
 if(concurrent){const seq=link.z.result.independentContactSequence;
  if(!Array.isArray(seq)||!seq.some(x=>x.actor==='independent'&&eq(x.at,concurrent.contactAt)&&x.result===(interrupted?'interrupted before contact':q.attack?.wound?.result??(spend?'miss':'declined'))))return null;
 }
 const attack=spend&&!interrupted?Combat.candidateQiContact(scratch,{actorId:p.actorId,targetId:w.targetId,modifier:a.modifier,
  ...(q.difficultyContext===null?{}:{difficultyContext:q.difficultyContext})}):null;
 return eq(q.attack,attack)&&eq(q.targetAfter,scratch.table.combatants[w.targetId])&&q.rngAfter===copy.rngState&&
  q.worldRngAfter===scratch.rngState?after:null;
 }catch{return null;}
}
function restoreParticipant(s,snapshot){
 const id=snapshot?.actorId?.slice(9),realm=s.table?.realm,p=realm?.emergentPeople?.people?.[id],
  key=KEYS[snapshot?.owner],r=p?.[key],body=s.table?.combatants?.['npc_'+id];
 if(!p||p.actorId!==snapshot.actorId||p.originHash!==snapshot.individualOriginHash||
  !r||!body||body.npcOrigin?.seal!==snapshot.body?.npcOrigin?.seal||
  !int(snapshot.rng,1,0xffffffff)||!int(snapshot.restCount,0,r.rests?.length??0)||
  (snapshot.restCount?r.rests[snapshot.restCount-1]?.seal:null)!==snapshot.restSeal)
  throw Error('Unverified independent tactical opening participant');
 const person=structuredClone(p),owner=person[key];
 person.rngState=snapshot.rng;
 owner.energy=structuredClone(snapshot.energy);
 if(owner.rests!==undefined)owner.rests=owner.rests.slice(0,snapshot.restCount);
 return {...s,table:{...s.table,realm:{...realm,emergentPeople:{...realm.emergentPeople,
  people:{...realm.emergentPeople.people,[id]:person}}},combatants:{...s.table.combatants,['npc_'+id]:structuredClone(snapshot.body)}}};
}
function sameParticipant(a,b,snapshot){
 const id=snapshot.actorId.slice(9),key=KEYS[snapshot.owner],
  left=a.table.realm.emergentPeople.people[id],right=b.table.realm.emergentPeople.people[id];
 return left.rngState===right.rngState&&eq(left[key],right[key])&&
  eq(a.table.combatants['npc_'+id],b.table.combatants['npc_'+id]);
}
function verifyArchivedContact(s,battle,row,prior){
 const q=row.source?.result?.independentQiContact,opportunity=row.source?.witness?.details?.independentQiContactOpportunity;
 if(!q&&!opportunity)return prior;
 const snap=battle.tacticalActions.initial.independentQiParticipant;
 if(!q||!opportunity||!snap||q.source.actorId!==snap.actorId||row.source.intent!==(q.source.decision.source.window.concurrent?.intent??'guard'))
  throw Error('Archived independent contact requires its actual participant and event');
 const id=snap.actorId.slice(9),p=s.table?.realm?.emergentPeople?.people?.[id],
  before=prior??{energy:snap.energy,rng:snap.rng,stamina:snap.body.stamina,
   end:{minute:battle.tacticalOpening.source.started,subMinute:battle.tacticalActions.initial.independentQiCarry}};
 if(!p||!eq(q.source.energyBefore,before.energy)||q.source.decision.source.rngBefore!==before.rng||
  (before.centre!==undefined&&!eq(q.source.decision.source.window.actorCentre,before.centre))||
  q.source.actorBefore.stamina!==before.stamina||!eq(q.source.actorBefore.npcOrigin,snap.body.npcOrigin)||
  !(p[KEYS[snap.owner]]?.rests||[]).some(x=>eq(x,q))||
  !replayCandidateContact(s,p,q,snap.owner,before.energy,before.end))
  throw Error('Unverified archived independent contact and expenditure');
 return {energy:q.source.energyAfter,rng:q.source.rngAfter,stamina:q.source.actorAfterStamina,
  end:q.source.decision.source.window.interval.end,centre:q.source.actorCentreAfter??q.source.decision.source.window.actorCentre};
}
function privateStatus(s,p){
 if(s.mechanicsVersion===2){const learned=candidateStatus(s,p);return learned?[learned]:[];}
 if(!available(s,p))return [];
 return rows(p).filter(x=>x.source.learned).map(x=>({techniqueId:ID,
  originalSourceHash:x.seal,learnedAtMinute:x.source.completedMinute,privateToGM:true}));
}
function profile(s,p){
 if(s.mechanicsVersion===2)throw Error('Candidate independent Qi Strike combat is not yet connected to the original tactical owner');
 const learned=privateStatus(s,p)[0],v=available(s,p),
  form=require('./meridian-qi-strike').FORM,qiCost=Build.qiTechniqueCost(form);
 if(!learned||!v||v.r.energy.currentQi<qiCost)throw Error('No verified learned independent Qi Strike and sufficient Qi');
 return {techniqueId:ID,source:learned.originalSourceHash,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2),
  damage:form.damage,offM:form.projectionM,qiCost,nonlethal:true};
}
function decisionValid(s,p,d,minute){
 const b=s.table?.combatants?.['npc_'+p.id];
 if(!d||d.origin!=='original-armed-individual-beast-strike-choice-v1'||
  d.techniqueId!==ID||d.actorId!==p.actorId||d.originalPersonOriginHash!==p.originHash||
  d.physicalEntrySeal!==b?.npcOrigin?.seal||d.originalPaidWeaponSourceHash!==null||
  d.choseStrike!==true||d.worldMinute!==minute||!int(d.round,1)||require('./combat-agency').battleStartMinute(d.battleStartedAt,minute)===null||
  typeof d.beastId!=='string'||!int(d.fatigue,0,75)||d.personality!==p.personality||
  typeof d.predatoryThreat!=='boolean'||!int(d.personalRngBefore,1,0xffffffff))return false;
 const chance=Math.max(.08,Math.min(.72,
  (p.personality==='curious'?.46:p.personality==='steady'?.38:
   p.personality==='independent'?.32:.20)+(d.predatoryThreat?.10:0)-(d.fatigue>=50?.14:0)));
 const rng={rngState:d.personalRngBefore};C.die(rng,100);
 return rng.rngState===d.personalRngAfter&&d.originalPersonalDraw===rng.rngState/4294967296&&
  d.sourceChance===chance&&d.originalPersonalDraw<chance;
}
function replayStrike(s,p,row,owner,energy,previousEnd){
 const q=row?.source,g=gate(p),d=q?.decision;
 if(!q||row.seal!==hash(q)||q.origin!==STRIKE||q.owner!==owner||!g||
  q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
  q.gateSource!==g.sourceHash||!int(q.completedMinute,previousEnd+1,s.world.minutes)||
  q.completedDay!==Math.floor(q.completedMinute/1440)||
  !decisionValid(s,p,d,q.completedMinute)||q.decisionHash!==hash(d)||
  !require('../world/person-presence').historicalEmergentShift(p,q.shift,d.sceneLocation,q.completedMinute)||
  !eq(q.energyBefore,energy)||energy.currentQi<T.energyCost||
  q.rngBefore!==d.personalRngAfter||!int(q.roll,1,20))return null;
 const learned=rows(p).find(x=>x.source.learned&&x.seal===d.originalTechniqueSourceHash&&
  x.source.completedMinute<q.completedMinute);
 if(!learned)return null;
 const duplicates=Object.values(KEYS).flatMap(k=>p[k]?.rests||[])
  .filter(x=>x.source.origin===STRIKE&&x.source.completedMinute===q.completedMinute);
 if(duplicates.length>1)return null;
 const rng={rngState:q.rngBefore},roll=C.die(rng,20),
  after={...energy,currentQi:energy.currentQi-T.energyCost};
 return q.roll===roll&&q.rngAfter===rng.rngState&&q.qiSpent===T.energyCost&&
  eq(q.energyAfter,after)?after:null;
}
function prepareStrike(s,id,choice){
 if(!s?.battle||!s.world||typeof id!=='string'||!/^npc_person_[0-9]+$/.test(id)||!choice?.decision)
  throw Error('Original independently chosen Qi Strike required');
 const p=require('../world/simulation').peek(s)?.emergentPeople?.people?.[id.slice(4)],
  d=choice.decision,f=s.battle;
 if(!p||choice.actorId!==p.actorId||choice.combatantId!==id||choice.choosesStrike!==true||
  d.beastId!==f.beastId||d.round!==f.round||d.battleStartedAt!==f.startedAt||
  choice.choiceSourceHash!==hash(d)||!decisionValid(s,p,d,s.world.minutes)||
  d.personalRngAfter!==p.rngState||
  !s.chatRuntime?.scene?.includes(p.name+' prepares Qi Strike beside the player'))
  throw Error('Original independently chosen Qi Strike required');
 const action=profile(s,p),v=available(s,p);
 if(lastEnd(v.r)>=s.world.minutes||(v.r.rests||[]).length>=480||
  d.originalTechniqueSourceHash!==action.source)
  throw Error('No unused original Qi Strike source slot');
 return {...v,p,action,decision:d,rngBefore:p.rngState};
}
function recordStrike(s,ctx,roll){
 const {r,owner,g,p,decision,rngBefore}=ctx,minute=s.world.minutes,
  energyBefore=structuredClone(r.energy),energyAfter={...energyBefore,currentQi:energyBefore.currentQi-T.energyCost};
 const source={origin:STRIKE,owner,actorId:p.actorId,individualOriginHash:p.originHash,gateSource:g.sourceHash,
  completedMinute:minute,completedDay:Math.floor(minute/1440),decision,decisionHash:hash(decision),
  shift:structuredClone(p.shift),rngBefore,rngAfter:p.rngState,roll,
  energyBefore,energyAfter,qiSpent:T.energyCost};
 const row={source,seal:hash(source)};
 if(!replayStrike(s,p,row,owner,energyBefore,lastEnd(r)))throw Error('Original Qi Strike expenditure failed replay');
 (r.rests||=[]).push(row);r.energy=energyAfter;
}
module.exports={ORIGIN,STRIKE,rows,nextDay,practical,replayStudy,replayStrike,afterDaily,privateStatus,
 profile,lastEnd,available,prepareStrike,recordStrike,candidateSpecification,candidateStatus,candidateContactProfile,candidateContactWindow,candidateChoice,verifyCandidateChoice,CANDIDATE_CONTACT,personalSnapshot,prepareGroupContact,verifyGroupOpeningProfile,commitPersonalCost,groupCheck,finishGroupContact,replayGroupContact,prepareCandidateContact,finishCandidateContact,resolveCandidateContact,replayCandidateContact,restoreParticipant,sameParticipant,verifyArchivedContact};
