'use strict';
// #189 P2: modest calibrated ordinary/single-source player tasks. The
// paired compatibility owner remains the only route for the tested pair.
// Historical achievement is not an attack, maximum or current guarantee.
const Crypto=require('node:crypto'),C=require('./core'),E=require('../engine'),Q=require('./typed-quantity'),
 Pair=require('./passive-structural-compatibility'),Base=require('./individual-physical-baseline');
const ORIGIN='candidate-player-bounded-ordinary-physical-task-v2',
 WITNESS='gm-witnessed-player-bounded-ordinary-physical-task-v2',MINUTES=30,STA=2;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const systems=['meridian','arcane','soul','body','rift'];
function signatureAt(s,minute){
 const structures={},phys=s.table?.powerPhysiology||{};
 for(const k of systems){
  const rows=(phys[k]?.candidateRites||[]).filter(x=>x.source.started+180<=minute).map(x=>x.seal);
  if(k==='meridian'){
   rows.push(...(phys.meridian?.candidateFirstGate||[]).filter(x=>x.source.opened&&x.source.started+x.source.minutes<=minute).map(x=>x.seal));
   rows.push(...(s.table?.meridianSeaFormation?.candidateAttempts||[]).filter(x=>x.source.formedSea&&x.source.finished<=minute).map(x=>x.seal));
   rows.push(...(phys.meridian?.advancedNetwork?.transitions||[]).filter(x=>x.source.startedMinute+x.source.minutes<=minute).map(x=>x.seal));
   rows.push(...(phys.meridian?.advancedNetwork?.intentTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal));
   rows.push(...(phys.meridian?.advancedNetwork?.tissueTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal));
   rows.push(...(phys.meridian?.advancedNetwork?.domainTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal));
  }
  if(k==='rift'&&s.player.rift.anchorProof?.completedMinute<=minute)rows.push(hash(s.player.rift.anchorProof));
  if(rows.length)structures[k]=rows;
 }
 return {count:Object.keys(structures).length,signature:hash({baseline:s.player.capabilityProfile.physicalBaseline.seal,structures})};
}
function ageAt(s,minute){
 const l=s.player.livedYears,day=Math.floor(minute/1440);
 return l.age+(day>=l.nextBirthdayInDays?1+Math.floor((day-l.nextBirthdayInDays)/365):0);
}
function law(kind,attribute,rank){
 if(!['force','movement'].includes(kind)||!Number.isInteger(attribute)||attribute<1||attribute>30||!Number.isInteger(rank)||rank<0||rank>5)
  throw Error('Original individual physical task competence required');
 return {modifier:Math.floor((attribute-10)/2)+2*rank,dc:14};
}
function witness(event,s,minute,site,signature){
 const d=event?.details,id=s.player.capabilityProfile.grouped.source.actorId;
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day({world:{minutes:minute}})||event.time!==E.clock({world:{minutes:minute}})||
  d?.origin!==WITNESS||d.actorId!==id||d.location!==site||d.structureSignature!==signature||
  d.noActiveReinforcement!==true||d.noReserveConversion!==true||!['force','movement'].includes(d.kind))
  throw Error('Current calibrated ordinary player physical opportunity required');
 if(d.kind==='force'){
  const t=d.boundedForceTask;
  if(!t||Object.keys(t).sort().join('|')!=='apparatus|calibratedResistance|controlledContact|noAssistedOutput|noInjuryIntent'||
   !eq(t.calibratedResistance,Q.make('force','100'))||!prose(t.apparatus)||!prose(t.controlledContact)||t.noAssistedOutput!==true||t.noInjuryIntent!==true||d.boundedMovementTask!==undefined)
   throw Error('Ordinary bounded task requires calibrated 100 N resistance');
  return {kind:'force',task:t,demand:{force:t.calibratedResistance}};
 }
 const m=Pair.movementTask({channel:'speed',boundedMovementTask:d.boundedMovementTask});
 if(!m||d.boundedForceTask!==undefined||!eq(m.task.distance,Q.make('distance','2000'))||!eq(m.task.elapsed,Q.make('elapsed','4000000')))
  throw Error('Ordinary bounded movement requires calibrated 2m / 4s course');
 return {kind:'movement',task:m.task,demand:m.demand};
}
function reference(s,minute,demand){
 const age=ageAt(s,minute),b=Base.atAge(s.player.capabilityProfile.physicalBaseline.matureReference,age<=120?age:0);
 // Conservative fixed course bounded by unrefined model, not an
 // inferred adult maximum or a bonus for cultivated anatomy.
 if(!b||Object.keys(demand).some(k=>Q.compare(demand[k],b[k])>0))
  throw Error('Ordinary task exceeds age-specific conservative model');
 return {age,values:Object.fromEntries(Object.keys(demand).map(k=>[k,b[k]]))};
}
function read(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate physical task required');
 require('./character').candidatePhenotype(s);
 const rows=s.table?.candidateOrdinaryPhysicalTasks||[],latest={},used=new Set();
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid ordinary player physical history');
 const current=signatureAt(s,s.world.minutes);
 if(rows.length){
  // Verify actual current structure owners, not caller-provided labels.
  for(const k of systems)require('./'+k+'-early-capability').permanent(s);
 }
 let end=-1;
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==s.player.capabilityProfile.grouped.source.actorId||
   !Number.isSafeInteger(q.started)||q.started<0||q.started<end||q.started%1440<480||q.started%1440>1020||
   q.finished!==q.started+MINUTES||q.finished>s.world.minutes||!Object.hasOwn(E.LOCATIONS,q.location)||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||!Number.isInteger(q.rngBefore)||q.rngBefore<1||q.rngBefore>0xffffffff||
   !Number.isInteger(q.staminaBefore)||q.staminaBefore<STA||q.staminaAfter!==q.staminaBefore-STA)
   throw Error('Unverified ordinary player physical receipt');
  const historical=signatureAt(s,q.started);
  if(historical.count>1||q.signature!==historical.signature)throw Error('Ordinary task anatomy did not exist at assessment time');
  const t=witness(q.witness,s,q.started,q.location,q.signature),ref=reference(s,q.started,t.demand),
   baseLaw=law(t.kind,q.attribute,q.rank),context=q.contextualDifficulty,
   checkLaw=context?{...baseLaw,dc:context.dc}:baseLaw,
   rng={rngState:q.rngBefore},roll=C.die(rng),
   check={dice:[roll],...C.resolvedCheck(roll,checkLaw.modifier,checkLaw.dc,false)};
  if(context!==undefined){
   if(!context||Object.keys(context).sort().join('|')!=='baseDC|dc|evidence'||
    context.baseDC!==baseLaw.dc||
    require('./gm-contextual-dc').fixedProof(context.evidence,{
     minute:q.started,location:q.location,baseDC:baseLaw.dc,dc:context.dc})!==true)
    throw Error('Unverified actual GM difficulty for original physical task');
  }
  if(q.kind!==t.kind||!eq(q.demand,t.demand)||!eq(q.reference,ref)||!eq(q.law,checkLaw)||!eq(q.check,check)||
   q.rngAfter!==rng.rngState||q.completed!==check.success)
   throw Error('Inconsistent ordinary player physical task response');
  if(q.completed&&q.signature===current.signature){
   latest[t.kind]={sourceSeal:row.seal,location:q.location,completedMinute:q.finished,age:ref.age,historicalOnly:true,
    ordinaryBoundedOnly:true,...(t.kind==='force'?{resistance:structuredClone(t.demand.force),apparatus:t.task.apparatus,controlledContact:t.task.controlledContact,noMaximumOrDamageInference:true}:
     {distance:t.task.distance,elapsed:t.task.elapsed,demand:structuredClone(t.demand),course:t.task.course,stableFooting:t.task.stableFooting,clearRunout:t.task.clearRunout,noPeakOrBrakingInference:true})};
  }
  end=q.finished;used.add(q.witnessHash);
 }
 return {signature:current.signature,attemptCount:rows.length,latest};
}
function attempt(s,{witnessIndex,gmContext,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Original candidate ordinary task witness required');
 const Physical=require('./physical-capability'),view=Physical.readPlayer(s),p=s.player,c=s.table.combatants.player,
  started=s.world.minutes,location=s.world.location,prior=view.ordinaryTasks;
 if(view.unresolvedCompatibility.length||Object.keys(view.contributions).length>1||
  Physical.currentTaskBlockers(s,c,p.conditions||[]).length||started%1440<480||started%1440>1020||
  !Object.hasOwn(E.LOCATIONS,location)||prior.attemptCount>=4096)
  throw Error('Fit ordinary or single-source body and current daylight site required');
 const event=structuredClone(s.log[witnessIndex]),t=witness(event,s,started,location,prior.signature),witnessHash=hash(event);
 if((s.table.candidateOrdinaryPhysicalTasks||[]).some(x=>x.source.witnessHash===witnessHash))
  throw Error('Original physical opportunity already resolved');
 const ref=reference(s,started,t.demand),attribute=p.attributes[t.kind==='force'?'str':'dex'],rank=p.skills.survival.rank,
  baseLaw=law(t.kind,attribute,rank),
  evidence=gmContext===undefined?null:require('./gm-contextual-dc').witness(s,gmContext),
  context=evidence?{baseDC:baseLaw.dc,
   dc:require('./situational-difficulty').derive(baseLaw.dc,evidence.context).dc,
   evidence}:null,
  checkLaw=context?{...baseLaw,dc:context.dc}:baseLaw,
  rngBefore=s.rngState,staminaBefore=c.stamina,
  check=C.check(s,{...checkLaw,label:'Ordinary bounded physical '+t.kind+' task',risky:false});
 c.stamina-=STA;p.stamina=c.stamina;
 const source={origin:ORIGIN,actorId:view.actorId,signature:prior.signature,kind:t.kind,location,started,finished:started+MINUTES,
  witness:event,witnessHash,attribute,rank,law:checkLaw,...(context?{contextualDifficulty:context}:{}),rngBefore,rngAfter:s.rngState,staminaBefore,staminaAfter:c.stamina,
  demand:t.demand,reference:ref,check,completed:check.success};
 (s.table.candidateOrdinaryPhysicalTasks||=[]).push({source,seal:hash(source)});
 E.advance(s,MINUTES);require('./world').finalizeTime(s,started);require('./unified').sync(s,{source:'legacy'});
 read(s);
 return {check,completed:source.completed,minutes:MINUTES,staminaSpent:STA,noNewSkillOrPower:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,read,attempt,signatureAt,apply:(s,p)=>require('./player-local-physical-application').apply(s,p),readApplications:s=>require('./player-local-physical-application').read(s)});
