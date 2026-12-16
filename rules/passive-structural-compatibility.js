'use strict';
// #189 P2: first bounded passive compatibility test, Meridian + Arcane.
// Only the channel actually tested can use the non-stacking envelope.
// Active Qi/Mana coherence remains its original separate paid procedure.
const Crypto=require('node:crypto'),C=require('./core'),E=require('../engine'),
 U=require('./unified'),W=require('./world'),Q=require('./typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const SOURCE='candidate-passive-meridian-arcane-countertest-v2';
const CHANNELS=Object.freeze(['force','processing','sense','speed']);
const MINUTES=30,STA=2;
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function structures(s,ownerProfiles){
 const m=ownerProfiles?ownerProfiles.meridian:require('./meridian-early-capability').permanent(s),a=ownerProfiles?ownerProfiles.arcane:require('./arcane-early-capability').permanent(s);
 const phys=s.table.powerPhysiology||{},mr=phys.meridian?.candidateRites||[],ar=phys.arcane?.candidateRites||[],
 gates=(phys.meridian?.candidateFirstGate||[]).filter(x=>x.source.opened);
 const sea=m.earnedSea?[m.earnedSea.sourceSeal]:[];
 if(m.earnedWeb?.formed)sea.push(m.earnedWeb.formed.sourceSeal);
 if(m.earnedIntent?.formed)sea.push(m.earnedIntent.formed.sourceSeal);
 if(m.earnedPhysique?.formed)sea.push(m.earnedPhysique.formed.sourceSeal);
 if(m.earnedDomain?.formed)sea.push(m.earnedDomain.formed.sourceSeal);
 return {m,a,signature:hash({meridian:[...mr.map(x=>x.seal),...sea],gates:gates.map(x=>x.seal),arcane:ar.map(x=>x.seal)})};
}
// Called ONLY after the original current Meridian and Arcane owners
// have replayed their real receipts. Earlier task support is reconstructed
// from the successful completed structures at that task's actual minute.
function structuresAt(s,minute){
 const phys=s.table.powerPhysiology||{},
  mr=(phys.meridian?.candidateRites||[]).filter(x=>x.source.started+180<=minute),
  ar=(phys.arcane?.candidateRites||[]).filter(x=>x.source.started+180<=minute),
  gates=(phys.meridian?.candidateFirstGate||[]).filter(x=>x.source.opened&&x.source.started+x.source.minutes<=minute);
 return {m:{earnedEarlyStructures:mr.map(x=>x.source.target),relativePermille:require('./meridian-early-capability').relative(mr[0]?.source.quality??null,mr[1]?.source.quality??null,gates.at(-1)?.source.opened.quality??null)},
  a:require('./arcane-early-capability').relativeFromRites(ar),
  signature:hash({meridian:[...mr.map(x=>x.seal),...(s.table?.meridianSeaFormation?.candidateAttempts||[]).filter(x=>x.source.formedSea&&x.source.finished<=minute).map(x=>x.seal),...(phys.meridian?.advancedNetwork?.transitions||[]).filter(x=>x.source.startedMinute+x.source.minutes<=minute).map(x=>x.seal),...(phys.meridian?.advancedNetwork?.intentTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal),...(phys.meridian?.advancedNetwork?.tissueTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal),...(phys.meridian?.advancedNetwork?.domainTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal)],gates:gates.map(x=>x.seal),arcane:ar.map(x=>x.seal)})};
}
function spec(channel,wis,int,cul,arc){
 if(!CHANNELS.includes(channel)||![wis,int].every(x=>Number.isInteger(x)&&x>=1&&x<=30)||
  ![cul,arc].every(x=>Number.isInteger(x)&&x>=0&&x<=5))
  throw Error('Original paired structural test law required');
 return {modifier:Math.floor((Math.min(wis,int)-10)/2)+2*Math.min(cul,arc),dc:14,minutes:MINUTES,stamina:STA};
}
// Bounded manually performed resistance test: not maximum force,
// damage, lifting mass or sustained full-power duration.
function forceTask(d){
 if(d.boundedForceTask===undefined)return null;
 const t=d.boundedForceTask;
 if(d.channel!=='force'||!t||Object.keys(t).sort().join('|')!=='apparatus|calibratedResistance|controlledContact|noAssistedOutput|noInjuryIntent'||
  t.calibratedResistance?.kind!=='force'||Q.validate(t.calibratedResistance)<=0n||
  !prose(t.apparatus)||!prose(t.controlledContact)||t.noAssistedOutput!==true||t.noInjuryIntent!==true)
  throw Error('Actual calibrated bounded passive force task required');
 return t;
}
// Controlled constant-acceleration ramp from rest, not arbitrary travel
// inferred from timestamps. A witnessed calibrated course specifies the
// ramp, clear runout, footing and separate safe deceleration. Completion
// proves only the prescribed task, not peak sprint or braking ability.
function movementTask(d){
 if(d.boundedMovementTask===undefined)return null;
 const t=d.boundedMovementTask;
 if(d.channel!=='speed'||!t||Object.keys(t).sort().join('|')!=='clearRunout|course|distance|elapsed|fromRestConstantRamp|noAssistedOutput|noInjuryIntent|stableFooting'||
  t.distance?.kind!=='distance'||t.elapsed?.kind!=='elapsed'||!prose(t.course)||!prose(t.clearRunout)||!prose(t.stableFooting)||
  t.fromRestConstantRamp!==true||t.noAssistedOutput!==true||t.noInjuryIntent!==true)
  throw Error('Actual calibrated bounded movement task required');
 const distance=Q.validate(t.distance),elapsed=Q.validate(t.elapsed);
 // The first narrow test is straight-line, within a real controlled site,
 // not a shortcut for cross-region movement or a subsecond combat tick.
 if(distance<1000n||distance>100000n||elapsed<1000000n||elapsed>30000000n)
  throw Error('Bounded movement course outside supported extent or duration');
 const ceil=(n,d)=>(n+d-1n)/d;
 return {task:t,demand:{speed:Q.make('speed',ceil(2n*distance*1000000n,elapsed)),
  acceleration:Q.make('acceleration',ceil(2n*distance*1000000000000n,elapsed*elapsed))}};
}
function movementReference(s,p,age){
 const baseline=require('./individual-physical-baseline').atAge(s.player.capabilityProfile.physicalBaseline.matureReference,age);
 if(!baseline)throw Error('Age-specific individual movement reference unavailable');
 const scale=require('./physical-capability').scale;
 return Object.fromEntries(['speed','acceleration'].map(k=>[k,scale(k,baseline[k],Math.max(p.m.relativePermille[k],p.a.relativePermille[k]))]));
}
function forceReference(s,p,age){
 const baseline=require('./individual-physical-baseline').atAge(s.player.capabilityProfile.physicalBaseline.matureReference,age);
 if(!baseline)throw Error('Age-specific individual force reference unavailable');
 return require('./physical-capability').scale('force',baseline.force,Math.max(p.m.relativePermille.force,p.a.relativePermille.force));
}
function compatibleSource(s,proof,w,minute,location,actorId){
 const d=w?.details;
 if(w?.type!=='story'||!prose(w.text)||w.day!==E.day({world:{minutes:minute}})||
  w.time!==E.clock({world:{minutes:minute}})||d?.origin!==SOURCE||
  d.actorId!==actorId||d.location!==location||d.structureSignature!==proof||
  !CHANNELS.includes(d.channel)||!prose(d.individualMeridianReference)||
  !prose(d.individualArcaneReference)||!prose(d.actualJointTask)||
  !prose(d.interferenceCountertest)||!prose(d.sharedSupportLimit)||
  !['compatible','interfering'].includes(d.observedInteraction)||
  d.noActiveReinforcement!==true||d.noReserveConversion!==true)
  throw Error('Actual witnessed individual and combined passive channel countertest required');
 forceTask(d);const motion=movementTask(d);
 if(d.channel==='speed'&&!motion)throw Error('Calibrated movement task required for speed countertest');
 return d;
}
function readWithStructures(s,p,ownersAlreadyVerified=false){
 const a=require('./character').candidatePhenotype(s),
  actorId=a.source.actorId,rows=s.table?.candidatePassiveCompatibility||[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid original compatibility history');
 const used=new Set(),latest={};let last=-1;
 // Pair evidence is exact-two-source evidence, never a hidden third
 // body's support. Reconcile the other actual owners before examining
 // the historical structure count if a pair journal exists.
 const all=require('./player-bounded-physical-task').signatureAt;
 if(rows.length&&!ownersAlreadyVerified)for(const k of ['soul','body','rift'])require('./'+k+'-early-capability').permanent(s);
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.actorId!==actorId||!Number.isInteger(x.started)||x.started<last||
   x.finished!==x.started+MINUTES||x.finished>s.world.minutes||
   !Object.hasOwn(E.LOCATIONS,x.location)||x.witnessHash!==hash(x.witness)||used.has(x.witnessHash)||
   !/^[a-f0-9]{64}$/.test(x.signature)||!Number.isInteger(x.rngBefore)||x.rngBefore<1||x.rngBefore>0xffffffff||
   !Number.isInteger(x.staminaBefore)||x.staminaBefore<STA||x.staminaAfter!==x.staminaBefore-STA)
   throw Error('Unverified original passive compatibility receipt');
  const historical=structuresAt(s,x.started);
  if(all(s,x.started).count!==2||x.signature!==historical.signature||!historical.m.earnedEarlyStructures.includes('awakening')||!historical.a.earnedEarlyStructures.includes('circle1'))
   throw Error('Original paired anatomy did not exist at assessment time');
  const d=compatibleSource(s,x.signature,x.witness,x.started,x.location,actorId),
   law=spec(d.channel,x.wis,x.int,x.cul,x.arc),rng={rngState:x.rngBefore},roll=C.die(rng);
  const check={dice:[roll],...C.resolvedCheck(roll,law.modifier,law.dc,false)};
  if(!eq(check,x.check)||rng.rngState!==x.rngAfter||!eq(law,x.law)||
   x.accepted!==(check.success&&d.observedInteraction==='compatible'))
   throw Error('Inconsistent original passive compatibility response');
  const task=forceTask(d);
  if(task){
   const life=s.player.livedYears,day=Math.floor(x.started/1440);
   const age=life.age+(day>=life.nextBirthdayInDays?1+Math.floor((day-life.nextBirthdayInDays)/365):0);
   if(!x.forceTask||x.forceTask.age!==age||!eq(x.forceTask.resistance,task.calibratedResistance)||
    x.forceTask.reference?.kind!=='force'||Q.compare(x.forceTask.resistance,x.forceTask.reference)>0||
    x.forceTask.completed!==x.accepted||x.forceTask.noMaximumOrDamageInference!==true||
    !eq(x.forceTask.reference,forceReference(s,historical,age)))
    throw Error('Inconsistent original bounded force receipt');
  }else if(x.forceTask!==undefined)throw Error('Unwitnessed bounded force receipt');
  const motion=movementTask(d);
  if(motion){
   const life=s.player.livedYears,day=Math.floor(x.started/1440),
    age=life.age+(day>=life.nextBirthdayInDays?1+Math.floor((day-life.nextBirthdayInDays)/365):0),m=x.movementTask;
   if(!m||m.age!==age||!eq(m.demand,motion.demand)||!eq(m.distance,motion.task.distance)||!eq(m.elapsed,motion.task.elapsed)||
    !m.reference||['speed','acceleration'].some(k=>m.reference[k]?.kind!==k||Q.compare(m.demand[k],m.reference[k])>0)||
    m.completed!==x.accepted||m.noPeakOrBrakingInference!==true||
    !eq(m.reference,movementReference(s,historical,age)))
    throw Error('Inconsistent original bounded movement receipt');
  }else if(x.movementTask!==undefined)throw Error('Unwitnessed bounded movement receipt');
  if(x.signature===p.signature)latest[d.channel]={accepted:x.accepted,
   sourceSeal:row.seal,quality:check.degree,observedInteraction:d.observedInteraction,boundedOnly:!!(task||motion),
   ...(task&&x.accepted?{boundedForceEvidence:{resistance:structuredClone(x.forceTask.resistance),age:x.forceTask.age,
    location:x.location,completedMinute:x.finished,sourceSeal:row.seal,
    apparatus:task.apparatus,controlledContact:task.controlledContact,
    historicalOnly:true,noMaximumOrDamageInference:true}}:{}),
   ...(motion&&x.accepted?{boundedMovementEvidence:{distance:structuredClone(x.movementTask.distance),elapsed:structuredClone(x.movementTask.elapsed),
    demand:structuredClone(motion.demand),age:x.movementTask.age,location:x.location,completedMinute:x.finished,sourceSeal:row.seal,
    course:motion.task.course,stableFooting:motion.task.stableFooting,clearRunout:motion.task.clearRunout,
    historicalOnly:true,noPeakOrBrakingInference:true}}:{})};
  used.add(x.witnessHash);last=x.finished;
 }
 const eligible=all(s,s.world.minutes).count===2&&p.m.earnedEarlyStructures.includes('awakening')&&p.a.earnedEarlyStructures.includes('circle1');
 const channels=eligible?Object.keys(latest).filter(k=>latest[k].accepted&&!latest[k].boundedOnly&&k!=='speed'):[];
 // The ramp is bounded functional evidence only, NOT proof that the full
 // theoretical speed or acceleration envelope is compatible at all loads.
 return {eligible,signature:p.signature,verifiedChannels:channels,latest,attemptCount:rows.length,
  noActiveOutputOrReserveConversion:true,noNewRankOrGeneralCompatibility:true};
}
function read(s){return readWithStructures(s,structures(s));}
// Internal same-snapshot handoff from readPlayer after ALL five owners
// have verified their actual records. Not a Rules request parameter.
function readAfterOwners(s,profiles){return readWithStructures(s,structures(s,profiles),true);}
function attempt(s,{witnessIndex,...extra}={}){
 const proof=structures(s),prior=readWithStructures(s,proof),c=s.table.combatants?.player,
  minute=s.world.minutes,location=s.world.location,actorId=s.player.capabilityProfile.grouped.source.actorId;
 if(Object.keys(extra).length||!prior.eligible||prior.attemptCount>=4096||
  !Number.isInteger(witnessIndex)||!Object.hasOwn(E.LOCATIONS,location)||s.battle||s.encounter||
  c?.status!=='ok'||c.stamina!==s.player.stamina||c.stamina<STA||
  c.wounds.some(n=>n>0)||c.conditions?.length||s.player.conditions?.length)
  throw Error('Fit individual with actual earned Meridian Awakening and First Circle required');
 if(structuresAt(s,minute).signature!==proof.signature)throw Error('Current paired anatomy not chronologically established');
 const w=structuredClone(s.log[witnessIndex]),d=compatibleSource(s,proof.signature,w,minute,location,actorId),
  witnessHash=hash(w);
 if((s.table.candidatePassiveCompatibility||[]).some(r=>r.source.witnessHash===witnessHash))
  throw Error('This original passive countertest has already been resolved');
 const Physical=require('./physical-capability'),view=Physical.readPlayer(s),age=s.player.age;
 if(Physical.currentTaskBlockers(s,c,s.player.conditions||[],STA).length)
  throw Error('Current physical and environmental condition does not permit the bounded functional test');
 if(Object.keys(view.contributions).length!==2||!view.contributions.meridian||!view.contributions.arcane||
  view.unresolvedCompatibility.some(k=>k!=='overlapping-structures-require-compatibility'))
  throw Error('Exact two-structure passive functional task required');
 const task=forceTask(d),motion=movementTask(d);let bounded=null,movement=null;
 if(task||motion){
  if(task){
   const reference=forceReference(s,proof,age);
   if(Q.compare(task.calibratedResistance,reference)>0)throw Error('Calibrated resistance exceeds supported candidate reference');
   bounded={age,resistance:structuredClone(task.calibratedResistance),reference,noMaximumOrDamageInference:true};
  }else{
   const reference=movementReference(s,proof,age);
   if(['speed','acceleration'].some(k=>Q.compare(motion.demand[k],reference[k])>0))
    throw Error('Calibrated movement exceeds supported candidate reference');
   movement={age,distance:structuredClone(motion.task.distance),elapsed:structuredClone(motion.task.elapsed),
    demand:motion.demand,reference,noPeakOrBrakingInference:true};
  }
 }
 const wis=s.player.attributes.wis,int=s.player.attributes.int,
  cul=s.player.skills.cultivation.rank,arc=s.player.skills.arcana.rank,
  law=spec(d.channel,wis,int,cul,arc),rngBefore=s.rngState,staminaBefore=s.player.stamina,
  check=C.check(s,{modifier:law.modifier,dc:law.dc,label:'Original passive '+d.channel+' compatibility countertest',risky:false}),
  rngAfter=s.rngState;
 s.player.stamina-=STA;c.stamina=s.player.stamina;
 E.advance(s,MINUTES);W.finalizeTime(s,minute);U.sync(s,{source:'legacy'});
 const source={actorId,signature:proof.signature,location,started:minute,finished:s.world.minutes,
  witness:w,witnessHash,wis,int,cul,arc,law,rngBefore,rngAfter,check,
  staminaBefore,staminaAfter:s.player.stamina,accepted:check.success&&d.observedInteraction==='compatible',
  ...(bounded?{forceTask:{...bounded,completed:check.success&&d.observedInteraction==='compatible'}}:{}),
  ...(movement?{movementTask:{...movement,completed:check.success&&d.observedInteraction==='compatible'}}:{})};
 (s.table.candidatePassiveCompatibility||=[]).push({source,seal:hash(source)});
 return {check,compatible:source.accepted,channel:d.channel,minutes:MINUTES,staminaSpent:STA,status:read(s)};
}
module.exports=Object.freeze({SOURCE,CHANNELS,spec,structures,read,readAfterOwners,attempt,movementTask});
