'use strict';
// #189 P2: independently chosen, bounded ordinary resistance task.
// Same body/check/choice and typed physical units as the existing owners.
// Unknown exact age never becomes an invented adult absolute baseline.
const Crypto=require('node:crypto'),Core=require('./core'),E=require('../engine'),Q=require('./typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ORIGIN='candidate-independent-bounded-force-v2',WITNESS='gm-witnessed-independent-bounded-force-opportunity-v2';
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const RESISTANCE=Q.make('force','100'),STA=2,MINUTES=30;
const MOVEMENT='gm-witnessed-independent-bounded-movement-opportunity-v2';
function signature(p,contributions){
 return hash({foundation:p.mechanicalFoundation.seal,structures:Object.entries(contributions).map(([k,v])=>[k,v.sourceSeal,v.earnedEarlyStructures])});
}
function witness(w,p,minute,site,shift){
 const d=w?.details;
 if(w?.type!=='story'||!prose(w.text)||w.day!==E.day({world:{minutes:minute}})||w.time!==E.clock({world:{minutes:minute}})||
  ![WITNESS,MOVEMENT].includes(d?.origin)||d.actorId!==p.actorId||d.individualOriginHash!==p.originHash||d.location!==site||d.presenceHash!==shift||
  d.noActiveReinforcement!==true||d.noAssistedOutput!==true||d.noInjuryIntent!==true)
  throw Error('Current witnessed independent calibrated 100 N task required');
 if(d.origin===WITNESS){
  if(!eq(d.calibratedResistance,RESISTANCE)||!prose(d.apparatus)||!prose(d.controlledContact)||d.boundedMovementTask!==undefined)
   throw Error('Current witnessed independent calibrated 100 N task required');
  return {d,kind:'force',motion:null};
 }
 // A modest common controlled course, NOT a mature-adult baseline.
 // Until an individual's exact age/absolute support is established do
 // not authorize arbitrary high-demand NPC courses.
 const motion=require('./passive-structural-compatibility').movementTask({channel:'speed',boundedMovementTask:d.boundedMovementTask});
 if(!motion||!eq(motion.task.distance,Q.make('distance','2000'))||!eq(motion.task.elapsed,Q.make('elapsed','4000000'))||d.calibratedResistance!==undefined)
  throw Error('Independent calibrated movement requires the bounded 2m / 4s course');
 return {d,kind:'movement',motion};
}
function read(s,p,contributions){
 const rows=p.candidateBoundedForceTasks||[],current=signature(p,contributions),used=new Set();
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid independent bounded force history');
 let prior=-1,latest=null,latestMovement=null;
 for(const row of rows){
  const q=row?.source,sh=q?.shift;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
   q.foundationSeal!==p.mechanicalFoundation.seal||q.combatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !Number.isSafeInteger(q.startMinute)||q.startMinute<0||q.day!==Math.floor(q.startMinute/1440)||q.day<=prior||
   q.startMinute%1440<480||q.startMinute%1440>900||
   q.actualMinutes!==(q.accepted?MINUTES:5)||q.startMinute+q.actualMinutes>s.world.minutes||
   typeof q.accepted!=='boolean'||!Object.hasOwn(E.LOCATIONS,q.location)||!sh||sh.actorId!==p.actorId||sh.originHash!==p.originHash||
   sh.location!==q.location||sh.fromDay>q.day||sh.throughDay<q.day||
   sh.hash!==hash(Object.fromEntries(Object.entries(sh).filter(([k])=>k!=='hash')))||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||!/^[a-f0-9]{64}$/.test(q.structureSignature)||
   !Number.isInteger(q.rngBefore)||q.rngBefore<1||q.rngBefore>0xffffffff||
   !Number.isInteger(q.staminaBefore)||q.staminaBefore<STA||q.staminaAfter!==q.staminaBefore-(q.accepted?STA:0)||
   q.personality!==p.personality||!Number.isInteger(q.fatigue)||q.fatigue<0||q.fatigue>100)
   throw Error('Unverified independent bounded force receipt');
  const {d,kind,motion}=witness(q.witness,p,q.startMinute,q.location,sh.hash),
   rng={rngState:q.rngBefore},choice=Core.die(rng,100),chance=require('./independent-original-discipline-preparation').chance({personality:q.personality,fatigue:q.fatigue}),
   skill=require('./independent-candidate-skills').at(p,'survival',q.startMinute),
   modifier=Math.floor((p.mechanicalFoundation.baselineAttributes[kind==='force'?'str':'dex']-10)/2)+2*skill.rank;
  let check=null;
  if(q.accepted){const roll=Core.die(rng);check={dice:[roll],...Core.resolvedCheck(roll,modifier,14,false)};}
  if((q.kind??'force')!==kind||(kind==='movement'?!eq(q.movementDemand,motion.demand):q.movementDemand!==undefined))
   throw Error('Inconsistent independent bounded movement receipt');
  if(q.choice!==choice||q.chance!==chance||q.accepted!==(choice<=chance)||q.rngAfter!==rng.rngState||
   !eq(q.check,check)||q.completed!==(check?.success===true))
   throw Error('Inconsistent independent bounded force response');
  if(q.completed&&q.structureSignature===current&&kind==='force')
   latest={resistance:structuredClone(RESISTANCE),sourceSeal:row.seal,location:q.location,completedMinute:q.startMinute+q.actualMinutes,
    apparatus:d.apparatus,controlledContact:d.controlledContact,historicalOnly:true,noMaximumOrDamageInference:true};
  if(q.completed&&q.structureSignature===current&&kind==='movement')
   latestMovement={distance:structuredClone(motion.task.distance),elapsed:structuredClone(motion.task.elapsed),demand:structuredClone(motion.demand),
    course:motion.task.course,stableFooting:motion.task.stableFooting,clearRunout:motion.task.clearRunout,
    sourceSeal:row.seal,location:q.location,completedMinute:q.startMinute+q.actualMinutes,historicalOnly:true,noPeakOrBrakingInference:true};
  used.add(q.witnessHash);prior=q.day;
 }
 return {latest,latestMovement,attemptCount:rows.length,structureSignature:current,exactAge:null,privateToGM:true};
}
function attempt(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only original independent physical task actor and witness required');
 const Physical=require('./physical-capability'),view=Physical.readNpc(s,actorId),
  w=require('../world/simulation').peek(s),p=w.emergentPeople.people[actorId.slice(9)],
  body=s.table.combatants['npc_'+p.id],life=w.independentPersonLives?.people?.[p.id],
  start=s.world.minutes,day=Math.floor(start/1440),site=s.world.location,
  present=require('../world/person-presence').resolve(w,actorId,site,day,start%1440)?.presence,
  previous=read(s,p,view.contributions);
 if(!present||present.hash!==p.shift?.hash||body.npcOrigin.location!==site||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !life||!require('../world/independent-person-lives').verifyEntry(w,life)||
  start%1440<480||start%1440>900||view.supportedIntrinsicRelative===null||
  Physical.currentTaskBlockers(s,body).length||previous.attemptCount>=4096||
  require('./independent-original-discipline-preparation').candidateUsedDay(p)>=day||
  (p.originalRiftglassFieldRest?.attempts||[]).some(r=>r.source.day===day))
  throw Error('Fit present independent adult and unused physical decision day required');
 const event=structuredClone(s.log[witnessIndex]),{kind,motion}=witness(event,p,start,site,present.hash);
 const rngBefore=p.rngState,staminaBefore=body.stamina,fatigue=p.fatigue,
  chance=require('./independent-original-discipline-preparation').chance(p),choice=Core.die(p,100),accepted=choice<=chance;
 let check=null;
 if(accepted){
  const skill=view.earnedSkills.survival,modifier=Math.floor((p.mechanicalFoundation.baselineAttributes[kind==='force'?'str':'dex']-10)/2)+2*skill.rank;
  check=Core.check(s,{modifier,dc:14,label:p.name+' independently attempts a bounded physical '+kind+' task',risky:false,privateDisplay:true,independentRngOwner:p});
  body.stamina-=STA;
 }
 const q={origin:ORIGIN,kind,...(motion?{movementDemand:motion.demand}:{}),actorId,individualOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatEntrySeal:body.npcOrigin.seal,
  structureSignature:previous.structureSignature,day,startMinute:start,actualMinutes:accepted?MINUTES:5,location:site,shift:structuredClone(present),
  witness:event,witnessHash:hash(event),personality:p.personality,fatigue,chance,choice,accepted,rngBefore,rngAfter:p.rngState,
  staminaBefore,staminaAfter:body.stamina,check,completed:check?.success===true};
 (p.candidateBoundedForceTasks||=[]).push({source:q,seal:hash(q)});
 E.advance(s,q.actualMinutes);require('./world').finalizeTime(s,start);
 read(s,p,view.contributions);
 return {accepted,completed:q.completed,minutes:q.actualMinutes,staminaSpent:accepted?STA:0,privateToGM:true,noNewSkillOrPower:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,MOVEMENT,read,attempt});
