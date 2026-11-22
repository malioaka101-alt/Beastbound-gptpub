'use strict';
// Reuse the player's published ordinary professional practice and skill
// progression, without replacing the existing employment/career owner.
const E=require('../engine'),C=require('./core'),Lore=require('../world/renown-and-practice'),
 People=require('../world/emergent-people'),Realm=require('../world/simulation'),
 Presence=require('../world/person-presence'),Early=require('./independent-original-discipline-preparation'),
 Combat=require('./combat'),W=require('./world'),
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ORIGIN='original-independent-civic-practice-v1',MARTIAL='original-independent-martial-practice-v1';
function martialSpec(p,action,rank){
 if(!action||!['str','dex'].includes(action.attribute)||!int(rank,0,5))return null;
 return {skill:'combat',...require('./specialist-weapon-intent').trainingSpec(p.mechanicalFoundation.baselineAttributes[action.attribute],rank)};
}
function weaponAt(s,p,minute){
 const q=p.mundaneWeapon?.source;
 if(!q||q.worldMinute>=minute)return null;
 return require('./equipment').verifiedIndependentWeapon(s,p.actorId);
}
const POWER_SOURCES=['arcane-matrix','body-organ','meridian-gate','soul-thread','rift-anchor','origin-map','willing-partnership'];
const ENERGY='source-owned-independent-professional-energy-v1';
const qiOwners={gates:'originalMeridianGates',sea:'originalMeridianSea',web:'originalMeridianWeb',advanced:'originalMeridianAdvanced'};
const soulOwners={thread:'originalSoulThreadTwo',lattice:'originalSoulLatticeThree',higher:'originalSoulHigherArchitecture'};
function pairSource(s,p,job,minute,d,record=null){
 const Arr=require('./independent-sapient-arrangements'),Recognition=require('./independent-original-bond-pair'),
  Pair=require('./independent-original-bond-interactions'),Person=require('../world/sapient-beast-persons'),
  b=s.beasts?.[d?.beastId],pair=Pair.currentAt(s,p,d?.pairSeal,minute),
  arr=p.originalSapientArrangements?.find(x=>x.seal===d?.arrangementHash),
  contact=record?.contact??b?.sapientLife?.history?.filter(x=>x.type==='personally-witnessed-contact'&&
   x.willingness===true&&x.location===job.location&&int(x.minute,Math.max(0,minute-60),minute)).at(-1);
 if(!b?.sapientLife||!Person.verify(b)||!pair||pair.base.source.beastId!==b.id||
  pair.bond.fractured||pair.bond.trust<40||pair.bond.respect<30||pair.last>minute||
  arr?.source.beastId!==b.id||!Recognition.revision(arr,minute,d.arrangementRevision)||
  !contact||contact.willingness!==true||contact.location!==job.location||
  !int(contact.minute,Math.max(0,minute-60),minute)||!Person.contactProof(b,contact)||
  d.contactHash!==hash(contact))return null;
 const welfare=record?.welfare??{condition:b.condition,mood:b.mood,relationship:b.relationship,
  needs:{hunger:b.needs?.hunger,fatigue:b.needs?.fatigue},injuries:structuredClone(b.injuries||[])};
 if(!Arr.safe(welfare)||welfare.injuries?.length)return null;
 if(!record&&(b.away===true||b.location!==job.location||b.owner!==null||s.player.partnerIds?.includes(b.id)||
  s.encounter?.beastId!==b.id||s.encounter?.threat))return null;
 return {kind:job.source,seal:pair.base.seal,beastId:b.id,personSeal:b.sapientLife.sourceHash,
  arrangementHash:arr.seal,arrangementRevision:d.arrangementRevision,contact:structuredClone(contact),welfare:structuredClone(welfare)};
}
function powerSource(s,p,job,minute,live=false,d=null,record=null){
 if(job.source==='origin-map')return require('./independent-original-origin-research').localMapProof(s,p,d?.sourceId,minute,job.location);
 if(job.source==='willing-partnership')return pairSource(s,p,job,minute,d,live?null:record);
 if(job.source==='meridian-gate'){
  const g=p.originalMeridianGates?.gates?.[0];
  if(!g||g.number!==1||g.band!=='Lower'||!['Sound','Perfect','Flawed'].includes(g.quality)||
   g.day>=Math.floor(minute/1440)||typeof g.sourceHash!=='string'||
   (live&&!require('./independent-original-qi-strike').available(s,p)))return null;
  return {kind:job.source,seal:g.sourceHash};
 }
 if(job.source==='soul-thread'){
  const Thread=require('./independent-original-soul-thread-two'),r=p.originalSoulThreadTwo,
   win=r?.sessions?.find(x=>x.source.origin===Thread.ORIGIN&&x.source.completedAfter===true);
  if(!win||win.seal!==hash(win.source)||win.source.startMinute+win.source.actualMinutes>minute||
   live&&!Thread.verify(s,p))return null;
  return {kind:job.source,seal:win.seal};
 }
 if(job.source==='rift-anchor'){
  const Anchor=require('./independent-original-rift-exterior-anchor-two'),r=p.originalRiftExteriorAnchor,
   win=r?.attempts?.find(x=>x.source.completedAfter===true);
  if(!r?.completed||r.anchor?.location!==job.location||!win||win.seal!==hash(win.source)||
   win.source.startMinute+win.source.actualMinutes>minute||!Anchor.verify(s,p))return null;
  return {kind:job.source,seal:win.seal};
 }
 if(job.source==='arcane-matrix'){
  const Matrix=require('./independent-original-arcane-matrix-three'),r=p.originalArcaneMatrix,
   win=r?.sessions?.find(x=>x.source.origin===Matrix.ORIGIN&&x.source.stageAfter===3);
  if(!win||win.seal!==hash(win.source)||win.source.startMinute+win.source.actualMinutes>minute||
   (live&&!Matrix.verify(s,p)))return null;
  return {kind:job.source,seal:win.seal};
 }
 if(job.source==='body-organ'){
  const Body=require('./independent-original-body-organ-cycle-three'),r=p.originalBodyOrganCycleThree,
   win=r?.sessions?.find(x=>x.seal===r.originalCycleThreeSourceHash);
  if(!win||win.seal!==hash(win.source)||win.source.completedAfter!==true||
   win.source.startMinute+win.source.actualMinutes>minute||!Body.verify(s,p))return null;
  return {kind:job.source,seal:win.seal};
 }
 return null;
}
function spec(p,jobId,minutes,rank,penalty,power=null){
 const job=Lore.J[jobId];
 if(!job||(!['ordinary','specialist-observation','restricted-archive-study'].includes(job.source)&&
  (!POWER_SOURCES.includes(job.source)||power?.kind!==job.source))||
  (job.energy&&!['mana','qi','soul'].includes(job.energy))||
  !int(minutes,job.minutes,480)||!int(rank,0,5)||!int(penalty,0,20))return null;
 return {skill:job.skill,dc:job.dc,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes[job.attribute]-10)/2)+2*rank-penalty,
  stamina:Math.max(job.stamina,Math.ceil(minutes/60)),minutes};
}
// A completed personal choice can support a real ordinary practicum at
// the actual local source. No fabricated observer, patient or teacher.
function autonomousJob(site,focus,action){
 // Solo footwork and controlled weapon forms only, no imaginary sparring
 // partner or public combat. The actual paid weapon is checked separately.
 if(focus==='martial'&&action==='practice'&&['crossing','academy'].includes(site))return 'martial';
 if(!['practice','study'].includes(action)||focus!=='academic')return null;
 return site==='crossing'?'ferry_route_survey':site==='academy'?'lumenfall_clinic_quality':null;
}
function autonomousEvidence(s,p,q){
 const a=q.dailyActivity,life=s.table?.realm?.independentPersonLives?.people?.[p.id];
 if(!a||!life||!require('../world/independent-person-lives').verifyEntry(s.table.realm,life)||
  a.origin!=='independent-person-daily-life-v1'||a.actorId!==p.actorId||a.identityHash!==p.originHash||
  a.day!==q.day+1||a.day>life.lastDay||!life.interests.includes(a.focus)||
  q.witnessHash!==hash(a)||q.minute!==q.day*1440+600||
  autonomousJob(q.site,a.focus,a.action)!==q.jobId||q.origin!==(q.jobId==='martial'?MARTIAL:ORIGIN)||q.witness!==null||
  q.minutes!==(q.jobId==='martial'?require('./specialist-weapon-intent').trainingSpec(10,0).minutes:Lore.J[q.jobId]?.minutes)||q.choice!==null||q.chance!==null||q.accepted!==true)return false;
 const found=life.history.find(x=>x.source.day===a.day);
 return found?found.seal===q.witnessHash&&eq(found.source,a):
  !!life.history.length&&a.day<life.history[0].source.day;
}
function energyRows(p,energy){
 const keys=energy==='qi'?qiOwners:soulOwners,field=energy==='qi'?'rests':'sessions';
 return Object.values(keys).flatMap(k=>p[k]?.[field]||[]);
}
function energyProof(p,a){
 const job=Lore.J[a.jobId],row=job&&energyRows(p,job.energy).find(x=>x.seal===a.energyDebitSeal),q=row?.source;
 return !!q&&row.seal===hash(q)&&q.origin===ENERGY&&q.energy===job.energy&&q.actorId===p.actorId&&
  q.minute===a.minute&&q.completedMinute===a.minute+a.elapsedMinutes&&q.witnessHash===a.witnessHash&&
  q.powerSeal===a.powerSource?.seal&&q.amount===job.energyCost;
}
function validEnergy(s,p,row,energy,owner,before,capacity,previousEnd){
 const q=row?.source,a=p.originalCivicPractice?.find(x=>x.source.energyDebitSeal===row.seal),job=Lore.J[a?.source?.jobId];
 return !!q&&row.seal===hash(q)&&q.origin===ENERGY&&q.energy===energy&&q.owner===owner&&
  q.actorId===p.actorId&&q.identityOriginHash===p.originHash&&q.combatSeal===s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal&&
  int(q.minute,previousEnd,s.world.minutes)&&int(q.completedMinute,q.minute+60,s.world.minutes)&&
  q.completedMinute-q.minute<=480&&q.completedDay===Math.floor(q.completedMinute/1440)&&
  q.capacity===capacity&&q.before===before&&int(before,1,capacity)&&q.amount===1&&q.after===before-1&&
  !!a&&a.seal===hash(a.source)&&a.source.accepted===true&&job?.energy===energy&&energyProof(p,a.source);
}
function energyPreflight(s,p,a,energy){
 if(energy==='mana')return require('./independent-arcane-external-mana').civicPreflight(s,p,a);
 if(energy==='qi'){
  const Qi=require('./independent-original-qi-strike'),v=Qi.available(s,p);
  if(!v||v.r.energy.currentQi<1||Qi.lastEnd(v.r)>a.minute||(v.r.rests||[]).length>=480)return null;
  return {energy,owner:v.owner,r:v.r,before:v.r.energy.currentQi,capacity:v.r.energy.maxQi};
 }
 if(energy==='soul'){
  const owner=p.originalSoulHigherArchitecture?'higher':p.originalSoulLatticeThree?'lattice':'thread',
   r=p[soulOwners[owner]],mod=require(owner==='higher'?'./independent-original-higher-architectures':
    owner==='lattice'?'./independent-original-soul-lattice-three':'./independent-original-soul-thread-two');
  if(!r||!mod.verify(s,p,...(owner==='higher'?['soul']:[])))return null;
  const v=owner==='higher'?mod.privateStatus(s,p,'soul'):null,
   before=v?v.currentEnergy:r.reserveRemaining,capacity=v?v.capacity:r.maxReserve,last=r.sessions.at(-1)?.source,
   end=last?(last.completedMinute??last.endMinute??(last.startMinute+last.actualMinutes)):0;
  if(!int(before,1,capacity)||!int(end,0,a.minute)||r.sessions.length>=(owner==='higher'?960:480))return null;
  return {energy,owner,r,before,capacity};
 }
 return null;
}
function debitEnergy(p,a,ctx){
 const {energy,owner,r,before,capacity}=ctx,source={origin:ENERGY,energy,owner,actorId:p.actorId,
  identityOriginHash:p.originHash,combatSeal:a.combatSeal,minute:a.minute,
  completedMinute:a.minute+a.elapsedMinutes,completedDay:Math.floor((a.minute+a.elapsedMinutes)/1440),
  witnessHash:a.witnessHash,powerSeal:a.powerSource.seal,before,capacity,amount:1,after:before-1};
 const seal=hash(source);
 if(energy==='qi'){(r.rests||=[]).push({source,seal});r.energy={...r.energy,currentQi:source.after};}
 else {r.sessions.push({source,seal});if(owner!=='higher')r.reserveRemaining=source.after;}
 return seal;
}
function witnessValid(p,q){
 if(q.origin===MARTIAL){
  const w=q.witness,d=w?.details;
  return w?.type==='story'&&prose(w.text)&&w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
   d?.origin===MARTIAL&&d.actorId===p.actorId&&d.location===q.site&&d.weaponSourceHash===q.weaponSourceHash&&
   d.attackId===q.actionId&&prose(d.actualMethod)&&prose(d.physicalTrainingTarget)&&prose(d.observedDifficulty)&&
   prose(d.safeCountermovement)&&d.noImaginaryOpponentOrLearnedIntent===true;
 }
 const w=q.witness,d=w?.details,job=Lore.J[q.jobId];
 return job&&w?.type==='story'&&prose(w.text)&&w.day===q.day+1&&
  w.time===E.clock({world:{minutes:q.minute}})&&q.site===job.location&&
  d?.origin===ORIGIN&&d.actorId===p.actorId&&d.location===q.site&&d.jobId===q.jobId&&
  prose(d.actualMethod)&&prose(d.existingPhysicalWorksite)&&prose(d.observedDifficulty)&&
  d.noImaginaryPatientOrEmployment===true&&
  (!POWER_SOURCES.includes(job.source)||
   d.individualPowerSourceSeal===q.powerSource?.seal&&prose(d.actualMeasuredPowerApplication)&&
   d.noNewAbilityOrCompletedRescue===true)&&
  (job.source!=='origin-map'||d.sourceId===q.powerSource?.sourceId&&prose(d.noninvasiveEcologicalMethod)&&d.noSampleAcquisition===true)&&
  (job.source!=='willing-partnership'||d.beastId===q.powerSource?.beastId&&prose(d.actualReciprocalSignals)&&
   prose(d.unconditionalRightToRefuse)&&d.noCompelledInteraction===true);
}
function checkFrom(rng,sp){
 const roll=C.die(rng,20);
 return {dice:[roll],...C.resolvedCheck(roll,sp.modifier,sp.dc)};
}
// Public named school practice is independent experimentation, not
// permission to a private archive. Prior rows MUST have been replayed by
// this original civic owner in chronological order.
function schoolContext(job,schoolId,verifiedRows,minute){
 const school=Lore.T[schoolId];
 if(!school||!job||job.source==='restricted-archive-study'||
  school.common!==job.method)return null;
 const W=require('./world-practice'),ordinary=verifiedRows.filter(r=>
  r.source.jobId===job.id&&r.source.origin===ORIGIN&&r.source.accepted&&
  r.source.check?.success===true&&r.source.schoolApplication===undefined&&
  r.source.minute+r.source.elapsedMinutes<=minute);
 const selected=W.selectSchoolWork(ordinary,r=>r.source.check);
 if(!selected.length)return null;
 return {origin:W.SCHOOL_SOURCE,traditionId:school.id,
  ...W.SCHOOL_APPLICATION,originalWorkSeals:selected.map(r=>r.seal),
  privateTeachingClaimed:false};
}
function schoolLaw(sp,context,job,minutes){
 if(!sp||!context||minutes<job.minutes+context.extraMinutes)return null;
 return {...sp,modifier:sp.modifier+context.bonus,stamina:sp.stamina+context.extraStamina};
}
function replay(s,p,cutoff=Infinity){
 const rows=p.originalCivicPractice||[],skills={},used=new Set();
 if(!Array.isArray(rows))return null;
 const appliedGuidance=new Set(),archiveUses=new Set(),verifiedRows=[];
 let end=-1,day=-1;
 for(const row of rows){
  const q=row?.source;if(q?.minute>=cutoff||q?.minute+q?.elapsedMinutes>cutoff)break;
  if(!q||row.seal!==hash(q)||![ORIGIN,MARTIAL].includes(q.origin)||q.actorId!==p.actorId||
   q.identityOriginHash!==p.originHash||q.combatSeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !int(q.minute,end+1,s.world.minutes)||!int(q.day,day+1)||q.day!==Math.floor(q.minute/1440)||
   (q.dailyActivity?!autonomousEvidence(s,p,q):!witnessValid(p,q)||q.witnessHash!==hash(q.witness))||used.has(q.witnessHash)||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   (!q.dailyActivity&&q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue}))||
   !int(q.staminaBefore,1)||!eq(q.wounds,[0,0,0]))return null;
  const martial=q.origin===MARTIAL,weapon=martial?weaponAt(s,p,q.minute):null,job=martial?{skill:'combat'}:Lore.J[q.jobId];
  if(!job||martial&&(!weapon||weapon.originalSourceHash!==q.weaponSourceHash||weapon.actualMundaneAction.id!==q.actionId))return null;
  const power=martial?null:powerSource(s,p,job,q.minute,false,q.witness?.details,q.powerSource);
  if(!eq(q.powerSource??null,power)||(POWER_SOURCES.includes(job.source)&&!power))return null;
  if(job.source==='restricted-archive-study'){
   const access=require('./social-fabric').archiveStudyAccess(s,p,q.witness,q.minute);
   if(!access||!eq(access,q.archiveAccess)||archiveUses.has(access.letterId)||q.dailyActivity)return null;
   if(q.accepted)archiveUses.add(access.letterId);
  }else if(q.archiveAccess!==undefined)return null;
  if(job.energy==='mana'){
   if(q.accepted?!require('./independent-arcane-external-mana').civicDebitProof(p,q):q.energyDebitSeal!==undefined)return null;
  }else if(['qi','soul'].includes(job.energy)){
   if(q.accepted?!energyProof(p,q):q.energyDebitSeal!==undefined)return null;
  }else if(q.energyDebitSeal!==undefined)return null;
  const v=skills[job.skill]||{rank:0,xp:0},rng={rngState:q.rngBefore};
  let sp=martial?martialSpec(p,weapon.actualMundaneAction,v.rank):spec(p,q.jobId,q.minutes,v.rank,0,power);
  const schoolId=q.witness?.details?.schoolId;
  if(schoolId!==undefined){
   const context=schoolContext(job,schoolId,verifiedRows,q.minute);
   if(!context||!eq(context,q.schoolApplication)||q.dailyActivity||martial||q.peerGuidanceHash!==undefined)return null;
   sp=schoolLaw(sp,context,job,q.minutes);
  }else if(q.schoolApplication!==undefined)return null;
  if(q.peerGuidanceHash!==undefined){
   const guide=require('../world/person-careers').civicGuidance(p,job,q.site,q.day,q.peerGuidanceHash,true);
   if(!sp||!guide||q.dailyActivity||q.peerGuidanceBonus!==1||appliedGuidance.has(q.peerGuidanceHash)||
    (q.accepted&&(guide.status!=='used'||guide.used?.hash!==row.seal)))return null;
   sp.modifier+=1;if(q.accepted)appliedGuidance.add(q.peerGuidanceHash);
  }else if(q.peerGuidanceBonus!==undefined)return null;
  if(q.contextualDifficulty!==undefined){
   const x=q.contextualDifficulty,GM=require('./gm-contextual-dc');
   if(q.dailyActivity||!sp||!x||
    Object.keys(x).sort().join('|')!=='baseDC|dc|evidence'||
    x.baseDC!==sp.dc||
    GM.fixedProof(x.evidence,{minute:q.minute,location:q.site,
     baseDC:sp.dc,dc:x.dc})!==true)return null;
   sp={...sp,dc:x.dc};
  }else if(q.witness?.details?.gmContext!==undefined)return null;
  if(!sp||q.minutes!==sp.minutes||!eq(q.law,sp)||q.staminaBefore<sp.stamina||
   q.minute%1440<480||q.minute%1440+q.minutes>1080||
   (!q.dailyActivity&&C.die(rng,100)!==q.choice)||!eq(q.skillBefore,v))return null;
  if(!q.dailyActivity){
   const humanAccepted=q.choice<=q.chance,paired=job.source==='willing-partnership';
   if(paired&&humanAccepted){
    const b=s.beasts[power.beastId],choice=q.beastChoice,disposition=require('./beast-agency').profile(s,b).disposition;
    if(!choice||choice.disposition!==disposition||!eq(choice,require('./beast-social-arrangements').sapientChoice({rngState:choice.rngBefore},disposition)))return null;
   }else if(q.beastChoice!=null)return null;
   if(q.accepted!==(humanAccepted&&(!paired||q.beastChoice?.outcome==='accepted')))return null;
  }
  const check=q.accepted?checkFrom(rng,sp):null,pp=check?check.success?2:1:0;
  if(check){E.applySkillPractice(v,pp,Math.floor(q.day/6));skills[job.skill]=v;}
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.ppAwarded!==pp||
   !eq(q.skillAfter,v)||q.staminaAfter!==q.staminaBefore-(q.accepted?sp.stamina:0)||
   q.elapsedMinutes!==(q.accepted?sp.minutes:5)||q.minute+q.elapsedMinutes>s.world.minutes)return null;
  end=q.minute+q.elapsedMinutes;day=q.day;used.add(q.witnessHash);verifiedRows.push(row);
 }
 return skills;
}
// Only an expressly public practicum that the individual actually chose
// and successfully completed may leave the private personal skill ledger.
// Protected individual patterns and reciprocal signals require separate
// disclosure rights; they cannot be published by this route.
function mayPublish(q){
 const job=Lore.J[q?.jobId],d=q?.witness?.details;
 return !!job&&q.origin===ORIGIN&&q.accepted===true&&q.check?.success===true&&
  !['origin-map','willing-partnership','restricted-archive-study'].includes(job.source)&&
  d?.voluntaryPublicFieldNote===true&&d.noPrivateMedicalOrPersonalDisclosure===true&&
  prose(d.independentPublicPurpose)&&prose(d.actualPublicFinding)&&
  d.actualPublicFinding.length<=350;
}
function publicReportEvidence(s,p,seal){
 const row=p?.originalCivicPractice?.find(x=>x.seal===seal),q=row?.source;
 if(!mayPublish(q)||row.seal!==hash(q)||q.minute+q.elapsedMinutes>s.world.minutes||
  !replay(s,p,q.minute+q.elapsedMinutes))return null;
 return {actorId:p.actorId,creator:p.name,jobId:q.jobId,sourceSeal:row.seal,
  startedMinute:q.minute,minutes:q.elapsedMinutes,staminaSpent:q.staminaBefore-q.staminaAfter,
  energy:Lore.J[q.jobId].energy,energySpent:Lore.J[q.jobId].energyCost,
  check:{success:true,degree:q.check.degree},finding:q.witness.details.actualPublicFinding.trim()};
}
function privateStatus(s,p){
 const skills=replay(s,p);if(!skills)throw Error('Original civic practice history altered');
 const schools=(p.originalCivicPractice||[]).filter(x=>x.source.schoolApplication&&x.source.check?.success).map(x=>({
  traditionId:x.source.schoolApplication.traditionId,sourceHash:x.seal,completedMinute:x.source.minute+x.source.elapsedMinutes}));
 return {skills,completedAttempts:(p.originalCivicPractice||[]).filter(x=>x.source.accepted).length,
  ...(schools.length?{originalPublicSchoolApplications:schools}:{}),
  noAutomaticEmploymentOrLicence:true,privateToGM:true};
}
function practice(s,{actorId,witnessIndex,minutes,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Original independent civic practice witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  witness=structuredClone(s.log[witnessIndex]),martial=witness?.details?.origin===MARTIAL,
  weapon=martial&&p?weaponAt(s,p,minute):null,job=martial?{skill:'combat',id:'martial',location:site}:Lore.J[witness?.details?.jobId],
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440);
 if(!p||!People.verify(w,p)||!present?.presence||p.status!=='active'||
  p.ageBand!=='adult, exact birthday not established'||body?.npcOrigin?.actorId!==actorId||
  body.status!=='ok'||body.wounds.some(x=>x!==0)||s.battle||(s.encounter&&job?.source!=='willing-partnership')||
  !job||job.location!==site||martial&&(!weapon||!E.LOCATIONS[site]||s.world.planeId&&s.world.planeId!=='mortal')||require('./independent-original-higher-architectures').usedDay(p,day))
  throw Error('Present fit adult with established local ordinary practicum and unused day required');
 const skills=replay(s,p);if(!skills)throw Error('Original civic practice history altered');
 const before=skills[job.skill]||{rank:0,xp:0},power=martial?null:powerSource(s,p,job,minute,true,witness?.details),
  law=martial?martialSpec(p,weapon.actualMundaneAction,before.rank):spec(p,job.id,minutes,before.rank,Combat.penalty(body),power),rows=p.originalCivicPractice||[],
  q={origin:martial?MARTIAL:ORIGIN,actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
   minute,day,site,jobId:job.id,minutes,law,...(power?{powerSource:power}:{}),...(martial?{weaponSourceHash:weapon.originalSourceHash,actionId:weapon.actualMundaneAction.id}:{}),shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
   skillBefore:structuredClone(before),staminaBefore:body.stamina,wounds:[...body.wounds]};
 if(job.source==='restricted-archive-study'){
  const access=require('./social-fabric').archiveStudyAccess(s,p,witness,minute);
  if(!access||rows.some(x=>x.source.accepted&&x.source.archiveAccess?.letterId===access.letterId)||
   witness.details.peerGuidanceHash!==undefined)throw Error('An unused authentic supervised archive invitation and actual provided study material are required');
  q.archiveAccess=access;
 }
 const schoolId=witness?.details?.schoolId;
 if(schoolId!==undefined){
  const context=schoolContext(job,schoolId,rows,minute);
  const paid=schoolLaw(law,context,job,minutes);
  if(!paid||martial||witness.details.peerGuidanceHash!==undefined)
   throw Error('Public school experimentation requires a matching established method, genuine prior successful personal work and additional actual practice; no private teaching or stacked guidance');
  Object.assign(law,paid);q.schoolApplication=context;
 }
 const guidanceSeal=witness?.details?.peerGuidanceHash;
 const guide=guidanceSeal===undefined?null:require('../world/person-careers').civicGuidance(p,job,site,day,guidanceSeal);
 if(guidanceSeal!==undefined){
  if(!guide||!law)throw Error('Actual unused matching voluntary peer guidance required');
  law.modifier+=1;q.peerGuidanceHash=guide.sourceHash;q.peerGuidanceBonus=1;
 }
 if(!law||minutes!==law.minutes||!witnessValid(p,q)||body.stamina<law.stamina||minute%1440<480||minute%1440+minutes>1080||
  rows.some(x=>x.source.witnessHash===q.witnessHash)||rows.at(-1)?.source.day>=day)
  throw Error('Actual paid ordinary local work and fresh witnessed practicum required');
 // Independent personal participation is decided by its real actor.
 // The GM only witnesses actual contextual task constraints pre-roll.
 if(witness?.details?.gmContext!==undefined){
  if(s.mechanicsVersion!==2)throw Error('Historical v1 civic law must remain untouched');
  const GM=require('./gm-contextual-dc'),
   evidence=GM.witness(s,witness.details.gmContext),
   baseDC=law.dc,
   dc=require('./situational-difficulty').derive(baseDC,evidence.context).dc;
  q.contextualDifficulty={baseDC,dc,evidence};
  law.dc=dc;
 }
 const energy=job.energy?energyPreflight(s,p,q,job.energy):null;
 if(job.energy&&!energy)throw Error('Actual original energy and unused professional expenditure required');
 q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;q.chance=Early.chance(p);
 q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;q.check=null;
 if(job.source==='willing-partnership'){
  const b=s.beasts[power.beastId];
  q.beastChoice=q.accepted?require('./beast-social-arrangements').sapientChoice(b.sapientLife,require('./beast-agency').profile(s,b).disposition):null;
  q.accepted=q.accepted&&q.beastChoice?.outcome==='accepted';
 }
 const after=structuredClone(before);q.ppAwarded=0;
 if(q.accepted){
  q.check=C.check(s,{modifier:law.modifier,dc:law.dc,independentRngOwner:p,privateDisplay:true,label:p.name+(martial?' original martial practicum':' original civic practicum')});
  q.ppAwarded=q.check.success?2:1;E.applySkillPractice(after,q.ppAwarded,Math.floor(day/6));body.stamina-=law.stamina;
 }
 q.skillAfter=after;q.staminaAfter=body.stamina;q.rngAfter=p.rngState;q.elapsedMinutes=q.accepted?minutes:5;
 if(q.accepted&&energy)q.energyDebitSeal=job.energy==='mana'?require('./independent-arcane-external-mana').civicDebit(p,q,energy):debitEnergy(p,q,energy);
 const row={source:q,seal:hash(q)};rows.push(row);p.originalCivicPractice=rows;
 if(guide&&q.accepted)require('../world/person-careers').retainCivicGuidance(p,guide,row);
 E.advance(s,q.elapsedMinutes);W.finalizeTime(s,minute);
 if(!replay(s,p))throw Error('Original independent civic skill practice failed replay');
 if(energy&&job.energy==='mana'&&!require('./independent-arcane-external-mana').current(s,p))throw Error('Original professional Mana expenditure failed replay');
 if(energy&&job.energy==='qi'&&!require('./independent-original-qi-strike').available(s,p))throw Error('Original professional Qi expenditure failed replay');
 if(energy&&job.energy==='soul'&&!require('./independent-original-bond-contract-law').soulAt(s,p,s.world.minutes))throw Error('Original professional Soul expenditure failed replay');
 const report=mayPublish(q)?require('./world-practice').publishIndependent(s,p,row.seal):null;
 return {actorId,independentlyAccepted:q.accepted,observedSuccess:!!q.check?.success,
  ...(report?{publicFieldReport:report.id}:{}),
  elapsedMinutes:q.elapsedMinutes,noAutomaticEmploymentOrLicence:true,
  ...(q.archiveAccess?{restrictedStudy:true,noPrivateMaterialDisclosed:true,noTraitOrTechniqueGranted:true}:{}),
  ...(q.schoolApplication?{publicSchoolExperiment:true,personallyAppliedPublicMethod:!!q.check?.success,noPrivateTeachingOrMembership:true}:{}),
  ...(job.source==='willing-partnership'?{mutuallyAccepted:q.accepted,noAutomaticBondOrSync:true}:{})};
}
function afterDaily(s,ctx){
 const p=ctx.actor,body=ctx.body,day=ctx.workDay,site=ctx.site,minute=day*1440+600,
  jobId=autonomousJob(site,ctx.dailyActivity.focus,ctx.dailyActivity.action),martial=jobId==='martial',
  weapon=martial?weaponAt(s,p,minute):null,
  job=martial?(weapon?{skill:'combat',minutes:require('./specialist-weapon-intent').trainingSpec(10,0).minutes}:null):Lore.J[jobId];
 if(!job||ctx.condition.workAndOrdinaryPracticeBlocked||body.wounds.some(x=>x!==0)||
  s.world.minutes!==(day+1)*1440||body.npcOrigin.worldMinute>minute||
  require('./independent-original-higher-architectures').usedDay(p,day))return null;
 const rows=p.originalCivicPractice||[],skills=replay(s,p);
 if(!skills)throw Error('Original independent skill history altered');
 const before=skills[job.skill]||{rank:0,xp:0},law=martial?martialSpec(p,weapon.actualMundaneAction,before.rank):spec(p,jobId,job.minutes,before.rank,0);
 if(!law||body.stamina<law.stamina||rows.at(-1)?.source.day>=day)return null;
 const q={origin:martial?MARTIAL:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,
  combatSeal:body.npcOrigin.seal,minute,day,site,jobId,minutes:job.minutes,law,
  ...(martial?{weaponSourceHash:weapon.originalSourceHash,actionId:weapon.actualMundaneAction.id}:{}),
  shift:structuredClone(ctx.originalShift),witness:null,witnessHash:ctx.dailySourceHash,
  dailyActivity:structuredClone(ctx.dailyActivity),skillBefore:structuredClone(before),
  staminaBefore:body.stamina,wounds:[...body.wounds],rngBefore:p.rngState,
  personality:p.personality,fatigue:p.fatigue,chance:null,choice:null,accepted:true};
 if(!autonomousEvidence(s,p,q)||!Presence.historicalEmergentShift(p,q.shift,site,minute))return null;
 // The independent life already chose this action. Only its actual
 // practice die is required; no second choice, no extra world time.
 q.check=checkFrom(p,law);
 const after=structuredClone(before);q.ppAwarded=q.check.success?2:1;
 E.applySkillPractice(after,q.ppAwarded,Math.floor(day/6));
 body.stamina-=law.stamina;q.skillAfter=after;q.staminaAfter=body.stamina;
 q.rngAfter=p.rngState;q.elapsedMinutes=law.minutes;
 rows.push({source:q,seal:hash(q)});p.originalCivicPractice=rows;
 if(!replay(s,p))throw Error('Original autonomous ordinary practice failed replay');
 return {kind:q.origin,system:job.skill,actualOriginalCheck:true};
}
function schoolApplication(s,p,schoolId,minute=s.world.minutes){
 if(!Lore.T[schoolId]||!replay(s,p,minute))return null;
 const r=(p.originalCivicPractice||[]).filter(x=>x.source.schoolApplication?.traditionId===schoolId&&
  x.source.check?.success===true&&x.source.minute+x.source.elapsedMinutes<=minute).at(-1);
 return r?{schoolId,sourceHash:r.seal,completedMinute:r.source.minute+r.source.elapsedMinutes}:null;
}
function archiveTheory(s,p,seal,minute){
 const row=p?.originalCivicPractice?.find(r=>r.seal===seal),q=row?.source,
  job=Lore.ARCHIVE_STUDY;
 if(!q||q.jobId!==job.id||q.accepted!==true||q.check?.success!==true||
  q.minute+q.elapsedMinutes>minute||!replay(s,p,q.minute+q.elapsedMinutes))return null;
 return {studyHash:seal,methodId:job.restrictedId,completedMinute:q.minute+q.elapsedMinutes};
}
function rankAt(s,p,skill,minute){const v=replay(s,p,minute);return v?v[skill]?.rank||0:null;}
module.exports={ORIGIN,MARTIAL,ENERGY,mayPublish,publicReportEvidence,validEnergy,energyProof,spec,martialSpec,practice,privateStatus,rankAt,autonomousJob,afterDaily,archiveTheory,schoolApplication};
