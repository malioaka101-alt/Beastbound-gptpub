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
const ORIGIN='original-independent-civic-practice-v1';
function spec(p,jobId,minutes,rank,penalty){
 const job=Lore.J[jobId];
 if(!job||!['ordinary','specialist-observation'].includes(job.source)||job.energy||
  !int(minutes,job.minutes,480)||!int(rank,0,5)||!int(penalty,0,20))return null;
 return {skill:job.skill,dc:job.dc,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes[job.attribute]-10)/2)+2*rank-penalty,
  stamina:Math.max(job.stamina,Math.ceil(minutes/60)),minutes};
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details,job=Lore.J[q.jobId];
 return job&&w?.type==='story'&&prose(w.text)&&w.day===q.day+1&&
  w.time===E.clock({world:{minutes:q.minute}})&&q.site===job.location&&
  d?.origin===ORIGIN&&d.actorId===p.actorId&&d.location===q.site&&d.jobId===q.jobId&&
  prose(d.actualMethod)&&prose(d.existingPhysicalWorksite)&&prose(d.observedDifficulty)&&
  d.noImaginaryPatientOrEmployment===true;
}
function checkFrom(rng,sp){
 const roll=C.die(rng,20),naturalBonus=C.naturalAdjustment(roll),total=roll+sp.modifier+naturalBonus,
  margin=total-sp.dc,degree=C.degree(margin,true);
 return {dice:[roll],roll,modifier:sp.modifier,dc:sp.dc,total,margin,degree,success:margin>=0,progress:C.progress(degree),naturalBonus};
}
function replay(s,p,cutoff=Infinity){
 const rows=p.originalCivicPractice||[],skills={},used=new Set();
 if(!Array.isArray(rows))return null;
 let end=-1,day=-1;
 for(const row of rows){
  const q=row?.source;if(q?.minute>=cutoff)break;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.identityOriginHash!==p.originHash||q.combatSeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !int(q.minute,end+1,s.world.minutes)||!int(q.day,day+1)||q.day!==Math.floor(q.minute/1440)||
   !witnessValid(p,q)||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!eq(q.wounds,[0,0,0]))return null;
  const job=Lore.J[q.jobId],v=skills[job.skill]||{rank:0,xp:0},
   sp=spec(p,q.jobId,q.minutes,v.rank,0),rng={rngState:q.rngBefore};
  if(!sp||!eq(q.law,sp)||q.staminaBefore<sp.stamina||
   q.minute%1440<480||q.minute%1440+q.minutes>1080||
   C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance)||!eq(q.skillBefore,v))return null;
  const check=q.accepted?checkFrom(rng,sp):null,pp=check?check.success?2:1:0;
  if(check){E.applySkillPractice(v,pp,Math.floor(q.day/6));skills[job.skill]=v;}
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.ppAwarded!==pp||
   !eq(q.skillAfter,v)||q.staminaAfter!==q.staminaBefore-(q.accepted?sp.stamina:0)||
   q.elapsedMinutes!==(q.accepted?sp.minutes:5)||q.minute+q.elapsedMinutes>s.world.minutes)return null;
  end=q.minute+q.elapsedMinutes;day=q.day;used.add(q.witnessHash);
 }
 return skills;
}
function privateStatus(s,p){
 const skills=replay(s,p);if(!skills)throw Error('Original civic practice history altered');
 return {skills,completedAttempts:(p.originalCivicPractice||[]).filter(x=>x.source.accepted).length,
  noAutomaticEmploymentOrLicence:true,privateToGM:true};
}
function practice(s,{actorId,witnessIndex,minutes,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Original independent civic practice witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  witness=structuredClone(s.log[witnessIndex]),job=Lore.J[witness?.details?.jobId],
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440);
 if(!p||!People.verify(w,p)||!present?.presence||p.status!=='active'||
  p.ageBand!=='adult, exact birthday not established'||body?.npcOrigin?.actorId!==actorId||
  body.status!=='ok'||body.wounds.some(x=>x!==0)||s.battle||s.encounter||
  !job||job.location!==site||require('./independent-original-higher-architectures').usedDay(p,day))
  throw Error('Present fit adult with established local ordinary practicum and unused day required');
 const skills=replay(s,p);if(!skills)throw Error('Original civic practice history altered');
 const before=skills[job.skill]||{rank:0,xp:0},
  law=spec(p,job.id,minutes,before.rank,Combat.penalty(body)),rows=p.originalCivicPractice||[],
  q={origin:ORIGIN,actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
   minute,day,site,jobId:job.id,minutes,law,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
   skillBefore:structuredClone(before),staminaBefore:body.stamina,wounds:[...body.wounds]};
 if(!law||!witnessValid(p,q)||body.stamina<law.stamina||minute%1440<480||minute%1440+minutes>1080||
  rows.some(x=>x.source.witnessHash===q.witnessHash)||rows.at(-1)?.source.day>=day)
  throw Error('Actual paid ordinary local work and fresh witnessed practicum required');
 q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;q.chance=Early.chance(p);
 q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;q.check=null;
 const after=structuredClone(before);q.ppAwarded=0;
 if(q.accepted){
  q.check=C.check(s,{modifier:law.modifier,dc:law.dc,independentRngOwner:p,privateDisplay:true,label:p.name+' original civic practicum'});
  q.ppAwarded=q.check.success?2:1;E.applySkillPractice(after,q.ppAwarded,Math.floor(day/6));body.stamina-=law.stamina;
 }
 q.skillAfter=after;q.staminaAfter=body.stamina;q.rngAfter=p.rngState;q.elapsedMinutes=q.accepted?minutes:5;
 rows.push({source:q,seal:hash(q)});p.originalCivicPractice=rows;
 E.advance(s,q.elapsedMinutes);W.finalizeTime(s,minute);
 if(!replay(s,p))throw Error('Original independent civic skill practice failed replay');
 return {actorId,independentlyAccepted:q.accepted,observedSuccess:!!q.check?.success,
  elapsedMinutes:q.elapsedMinutes,noAutomaticEmploymentOrLicence:true};
}
function rankAt(s,p,skill,minute){const v=replay(s,p,minute);return v?v[skill]?.rank||0:null;}
module.exports={ORIGIN,spec,practice,privateStatus,rankAt};
