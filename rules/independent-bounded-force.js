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
// The original discipline owners have already independently replayed
// these receipts at the capability boundary. Reconstruct the structures
// actually completed BEFORE a physical assessment, not today's anatomy.
// Do not let a resealed historical task borrow a later breakthrough.
function structuresAt(p,minute){
 const completed=row=>row&&Number.isSafeInteger(row.source.startMinute)&&
  Number.isSafeInteger(row.source.actualMinutes)&&row.source.startMinute+row.source.actualMinutes<=minute;
 const early=(system,outcomes)=>(p.originalEarlyDisciplinePreparation?.[system]?.sessions||[]).filter(x=>completed(x)&&outcomes.includes(x.source.outcome));
 const found={};
 const foundation=p.meridianTraining?.sessions?.find(x=>x.source.outcome==='breakthrough'&&completed(x));
 if(foundation){
  const awakening=p.originalMeridianLadder?.awakening?.sessions?.find(x=>x.source.outcome==='breakthrough'&&completed(x));
  const gates=awakening?(p.originalMeridianGates?.gates||[]).filter(g=>p.originalMeridianGates.sessions.some(x=>x.seal===g.sourceHash&&completed(x))):[];
  const sea=p.originalMeridianSea?.attempts.find(x=>completed(x)&&x.source.formed===true&&x.source.stageAfter===4);
  const web=require('./independent-physical-projection').webAt(p,minute);
  const advanced=require('./independent-physical-projection').advancedAt(p,minute);
  found.meridian={sourceSeal:advanced.at(-1)?.seal??web?.seal??sea?.seal??gates.at(-1)?.sourceHash??awakening?.seal??foundation.seal,earnedEarlyStructures:['foundation',...(awakening?['awakening']:[]),...gates.map(g=>'gate-'+g.number),...(sea?['dantian-sea']:[]),...(web?['meridian-web']:[]),...advanced.map(x=>'meridian-'+['intent','physique','domain','constitution'][x.source.target-6])]};
 }
 const arc=early('arcane',['ignited','circle-formed']);
 const Later=require('./independent-later-physical-projection'),circle=Later.arcane(p,minute),thread=Later.soul(p,minute),matrix=Later.matrix(p,minute),lattice=Later.lattice(p,minute);
 const higherArc=Later.higher(p,'arcane',minute),higherSoul=Later.higher(p,'soul',minute);
 if(arc.length)found.arcane={sourceSeal:higherArc.at(-1)?.seal??matrix?.seal??circle?.seal??arc.at(-1).seal,earnedEarlyStructures:[...arc.map(x=>x.source.target),...(circle?['circle2']:[]),...(matrix?['circle3']:[]),...higherArc.map(x=>Later.label('arcane',x.source.stage))]};
 const soul=early('soul',['breakthrough'])[0];
 if(soul)found.soul={sourceSeal:higherSoul.at(-1)?.seal??lattice?.seal??thread?.seal??soul.seal,earnedEarlyStructures:[soul.source.target,...(thread?['phase2-threading']:[]),...(lattice?['phase3-lattice']:[]),...higherSoul.map(x=>Later.label('soul',x.source.stage))]};
 const body=early('body',['breakthrough'])[0];
 if(body){
  const second=p.originalBodyCycleTwo?.sessions?.find(x=>x.seal===p.originalBodyCycleTwo.originalCycleTwoSourceHash&&completed(x));
  const third=require('./body-early-capability').organAt(p,minute);
  const B=require('./body-early-capability'),later=B.branchesAt(p,minute);
  found.body={sourceSeal:(later.at(-1)||third||second||body).seal,earnedEarlyStructures:[body.source.effect.completedCycle,...(second?['Bone-Marrow Cycle']:[]),...(third?['Organ Cycle']:[]),...later.map(x=>B.branchNames[x.source.cycle??4])]};
 }
 const rift=early('rift',['breakthrough'])[0];
 if(rift){
  const anchor=p.originalRiftExteriorAnchor?.completed&&p.originalRiftExteriorAnchor.attempts.at(-1);
  const formed=completed(anchor);
  const {fold,weave,pocket,adaptation,walk,domain}=require('./rift-early-capability').localAt(p,minute);
  found.rift={sourceSeal:domain?.seal??walk?.seal??adaptation?.seal??pocket?.seal??weave?.seal??fold?.seal??(formed?anchor.seal:rift.seal),earnedEarlyStructures:[rift.source.target,...(formed?['anchor']:[]),...(fold?['fold']:[]),...(weave?['weave']:[]),...(pocket?['pocket']:[]),...(adaptation?['adaptation']:[]),...(walk?['realm-walking']:[]),...(domain?['boundary-domain']:[])]};
 }
 return found;
}
function eligiblePair(structures){
 return Object.keys(structures).length===2&&structures.meridian?.earnedEarlyStructures.includes('awakening')&&
  structures.arcane?.earnedEarlyStructures.includes('circle1')===true;
}
function pairedWitness(d,p,historical){
 const paired=Object.keys(historical).length>1;
 if(!paired){
  if(d.pairedCompatibility!==undefined)throw Error('No genuine paired anatomy for independent countertest');
  return null;
 }
 const t=d.pairedCompatibility;
 if(!eligiblePair(historical)||!t||Object.keys(t).sort().join('|')!=='individualArcaneReference|individualMeridianReference|interferenceCountertest|observedInteraction|sharedSupportLimit|structureSignature'||
  t.structureSignature!==signature(p,historical)||!prose(t.individualMeridianReference)||!prose(t.individualArcaneReference)||
  !prose(t.interferenceCountertest)||!prose(t.sharedSupportLimit)||!['compatible','interfering'].includes(t.observedInteraction))
  throw Error('Actual independent Meridian Awakening and First Circle paired countertest required');
 return t;
}
function taskLaw(p,kind,minute,paired){
 const Skills=require('./independent-candidate-skills'),a=p.mechanicalFoundation.baselineAttributes;
 if(paired)return require('./passive-structural-compatibility').spec(kind==='force'?'force':'speed',a.wis,a.int,Skills.at(p,'cultivation',minute).rank,Skills.at(p,'arcana',minute).rank);
 return {modifier:Math.floor((a[kind==='force'?'str':'dex']-10)/2)+2*Skills.at(p,'survival',minute).rank,dc:14,minutes:MINUTES,stamina:STA};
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
 if(rows.length&&current!==signature(p,structuresAt(p,s.world.minutes)))throw Error('Independent current anatomy disagrees with original completed structures');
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
  const historical=structuresAt(p,q.startMinute);
  if(q.structureSignature!==signature(p,historical))
   throw Error('Independent bounded task anatomy did not exist at assessment time');
  const {d,kind,motion}=witness(q.witness,p,q.startMinute,q.location,sh.hash),
   rng={rngState:q.rngBefore},choice=Core.die(rng,100),chance=require('./independent-original-discipline-preparation').chance({personality:q.personality,fatigue:q.fatigue}),
   paired=pairedWitness(d,p,historical),law=taskLaw(p,kind,q.startMinute,paired);
  let check=null;
  if(q.accepted){const roll=Core.die(rng);check={dice:[roll],...Core.resolvedCheck(roll,law.modifier,law.dc,false)};}
  if((q.kind??'force')!==kind||(kind==='movement'?!eq(q.movementDemand,motion.demand):q.movementDemand!==undefined))
   throw Error('Inconsistent independent bounded movement receipt');
  if(q.choice!==choice||q.chance!==chance||q.accepted!==(choice<=chance)||q.rngAfter!==rng.rngState||
   !eq(q.check,check)||q.completed!==(check?.success===true&&(!paired||paired.observedInteraction==='compatible'))||
   (paired?!eq(q.pairedLaw,law):q.pairedLaw!==undefined))
   throw Error('Inconsistent independent bounded force response');
  // For a paired task, an actual accepted adverse retest withdraws only
  // this channel's applicability. A refusal supplies no new physical evidence.
  if(paired&&q.accepted&&!q.completed&&q.structureSignature===current){if(kind==='force')latest=null;else latestMovement=null;}
  if(q.completed&&q.structureSignature===current&&kind==='force')
   latest={resistance:structuredClone(RESISTANCE),sourceSeal:row.seal,location:q.location,completedMinute:q.startMinute+q.actualMinutes,
    apparatus:d.apparatus,controlledContact:d.controlledContact,historicalOnly:true,noMaximumOrDamageInference:true,...(paired?{pairedBoundedOnly:true}: {})};
  if(q.completed&&q.structureSignature===current&&kind==='movement')
   latestMovement={distance:structuredClone(motion.task.distance),elapsed:structuredClone(motion.task.elapsed),demand:structuredClone(motion.demand),
    course:motion.task.course,stableFooting:motion.task.stableFooting,clearRunout:motion.task.clearRunout,
    sourceSeal:row.seal,location:q.location,completedMinute:q.startMinute+q.actualMinutes,historicalOnly:true,noPeakOrBrakingInference:true,...(paired?{pairedBoundedOnly:true}: {})};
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
  start%1440<480||start%1440>900||view.supportedIntrinsicRelative===null&&!view.independentPairEligible||
  Physical.currentTaskBlockers(s,body).length||previous.attemptCount>=4096||
  require('./independent-original-discipline-preparation').candidateUsedDay(p)>=day||
  (p.originalRiftglassFieldRest?.attempts||[]).some(r=>r.source.day===day))
  throw Error('Fit present independent adult and unused physical decision day required');
 if(previous.structureSignature!==signature(p,structuresAt(p,start)))
  throw Error('Current independent anatomy has not been chronologically established');
 const event=structuredClone(s.log[witnessIndex]),{d,kind,motion}=witness(event,p,start,site,present.hash),
  paired=pairedWitness(d,p,structuresAt(p,start)),law=taskLaw(p,kind,start,paired);
 const rngBefore=p.rngState,staminaBefore=body.stamina,fatigue=p.fatigue,
  chance=require('./independent-original-discipline-preparation').chance(p),choice=Core.die(p,100),accepted=choice<=chance;
 let check=null;
 if(accepted){
  check=Core.check(s,{modifier:law.modifier,dc:law.dc,label:p.name+' independently attempts a bounded physical '+kind+' task',risky:false,privateDisplay:true,independentRngOwner:p});
  body.stamina-=STA;
 }
 const q={origin:ORIGIN,kind,...(paired?{pairedLaw:law}:{}),...(motion?{movementDemand:motion.demand}:{}),actorId,individualOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatEntrySeal:body.npcOrigin.seal,
  structureSignature:previous.structureSignature,day,startMinute:start,actualMinutes:accepted?MINUTES:5,location:site,shift:structuredClone(present),
  witness:event,witnessHash:hash(event),personality:p.personality,fatigue,chance,choice,accepted,rngBefore,rngAfter:p.rngState,
  staminaBefore,staminaAfter:body.stamina,check,completed:check?.success===true&&(!paired||paired.observedInteraction==='compatible')};
 (p.candidateBoundedForceTasks||=[]).push({source:q,seal:hash(q)});
 E.advance(s,q.actualMinutes);require('./world').finalizeTime(s,start);
 read(s,p,view.contributions);
 return {accepted,completed:q.completed,minutes:q.actualMinutes,staminaSpent:accepted?STA:0,privateToGM:true,noNewSkillOrPower:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,MOVEMENT,read,attempt,eligiblePair,structuresAt});
