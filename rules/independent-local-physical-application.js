'use strict';
// GM-private candidate: an independent person's voluntary witnessed local
// movement. Reuses actual original early source, local trajectory and
// shared world clock. No player clone, invented date of birth, new skill,
// forced consent, offscreen travel or advancement. Initial mundane /
// early single Meridian only; other structures require reconciliation.
const Q=require('./typed-quantity'),P=require('./physical-capability'),Base=require('./individual-physical-baseline'),
 L=require('./player-local-physical-application'),Clock=require('./shared-world-clock'),Core=require('./core'),
 E=require('../engine'),Crypto=require('node:crypto');
const ORIGIN='candidate-independent-local-movement-v2',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function relativeAt(p,minute){
 const hist=require('./independent-bounded-force').structuresAt(p,minute),contributions=require('./independent-physical-projection').at(p,minute),
  keys=Object.keys(hist);
 if(keys.length>1)throw Error('Independent mixed discipline movement requires original physiological reconciliation');
 const projected=Object.fromEntries(Object.entries(contributions).map(([k,x])=>[k,{sourceSeal:x.sourceSeal,earnedEarlyStructures:x.earnedEarlyStructures}]));
 if(!eq(projected,hist))throw Error('Independent historical physical source disagrees with original structure history');
 return {structures:hist,relative:P.envelope(Object.values(contributions).map(x=>x.relativePermille))};
}
function ageModel(p,w,minute,previous=null,keys=['speed','acceleration']){
 // Range is an actual GM-private observation, not a generated birth date.
 // Compare previous observations after allowing integer-year ageing at
 // unknown birthday; never silently replace a known disjoint age range.
 if(!w||Object.keys(w).sort().join('|')!=='actualAgeEvidenceObservation|maxYears|minYears'||
  !prose(w.actualAgeEvidenceObservation)||!Number.isInteger(w.minYears)||!Number.isInteger(w.maxYears)||
  w.minYears<18||w.maxYears>120||w.minYears>w.maxYears)
  throw Error('Actual supported adult age interval required; exact age is not invented');
 let minYears=w.minYears,maxYears=w.maxYears;
 if(previous){
  const days=Math.floor(minute/1440)-Math.floor(previous.minute/1440),
   lo=previous.minYears+Math.floor(days/365),hi=previous.maxYears+Math.ceil(days/365);
  if(days<0||w.maxYears<lo||w.minYears>hi)throw Error('Independent age evidence conflicts with earlier known interval');
  minYears=Math.max(minYears,lo);maxYears=Math.min(maxYears,hi);
 }
 if(!Array.isArray(keys)||!keys.length||new Set(keys).size!==keys.length||keys.some(k=>!['speed','acceleration','force','endurance'].includes(k)))throw Error('Unsupported independent physical reference channels');
 const mature=p.mechanicalFoundation.physicalBaseline.matureReference,
  ranges=Object.fromEntries(keys.map(k=>[k,{min:null,max:null}]));
 for(let y=minYears;y<=maxYears;y++){
  const b=Base.atAge(mature,y);
  for(const k of keys){const v=Q.validate(b[k]),r=ranges[k];if(r.min===null||v<r.min)r.min=v;if(r.max===null||v>r.max)r.max=v;}
 }
 const h=relativeAt(p,minute),baseline={},model={},upper={};
 for(const k of keys){
  baseline[k]=Q.make(P.KINDS[k],ranges[k].min);
  model[k]=P.scale(k,baseline[k],h.relative[k]);upper[k]=P.scale(k,Q.make(P.KINDS[k],ranges[k].max),h.relative[k]);
 }
 return {actorId:p.actorId,ageRange:{minYears,maxYears,minute},exactAge:null,
  foundationSeal:p.mechanicalFoundation.seal,structures:h.structures,relative:h.relative,
  baseline,model,upper,modelledNotMeasured:true,privateToGM:true};
}
function opportunity(s,p,w,minute,site,presence,previousAge){
 const d=w?.details;
 if(!['movement','force','lift'].includes(d?.kind)||d.localQiAmplification!==undefined||d.episodeElapsed===undefined||d.independentPresenceHash!==presence.hash||
  !prose(d.independentVoluntaryOpportunityObservation)||d.noAssumedConsent!==true)
  throw Error('Actual independent unassisted local physical opportunity required');
 const t=L.witness(s,w,p.actorId,minute,site),ref=ageModel(p,d.independentAgeRange,minute,previousAge,t.keys);
 const expressed=p.mechanicalFoundation.congenitalPhenotype?.loci?.some(l=>l.expression==='expressed');
 if(expressed&&(!t.groundSupport||t.keys.length!==1||t.keys[0]!=='force'||Object.keys(ref.structures).length||
  !require('./congenital-phenotype').rootwardOnly(require('./congenital-phenotype').actorProfile(s,p.actorId))))
  throw Error('Independent expressed anatomy requires its supported local physiological scope');
 if(t.ballistic||!eq(t.interval,d.episodeElapsed))
  throw Error('Independent physical work requires its actual operation interval');
 return {d,t,ref,result:L.solve(t,ref,null)};
}
function sourceActor(s,actorId){
 const view=P.readNpc(s,actorId),world=require('../world/simulation').peek(s),
  p=world.emergentPeople.people[actorId.slice(9)],body=s.table.combatants['npc_'+p.id];
 const groundOnly=!view.supportedIntrinsicRelative&&Object.keys(view.contributions).length===0&&
  require('./congenital-phenotype').rootwardOnly(require('./congenital-phenotype').actorProfile(s,actorId));
 if((!view.supportedIntrinsicRelative&&!groundOnly)||
  !p.mechanicalFoundation.physicalBaseline||p.ageBand!=='adult, exact birthday not established')
  throw Error('Actual independent single-source adult physiology required');
 return {world,p,body,view,groundOnly};
}
function read(s,actorId){
 const {p,body}=sourceActor(s,actorId),rows=s.table.independentLocalPhysicalApplications||[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid independent local application history');
 Clock.read(s);const objects=L.objectHistory(s);
 let last=-1,previousAge=null,previous=null,latest=null;const used=new Set();
 for(const row of rows.filter(x=>x?.source?.actorId===actorId)){
  const x=row.source,d=x.witness?.details,sh=x.presence;
  if(row.seal!==hash(x)||x.origin!==ORIGIN||x.individualOriginHash!==p.originHash||
   x.foundationSeal!==p.mechanicalFoundation.seal||x.combatEntrySeal!==body.npcOrigin.seal||
   x.previous!==previous||!Number.isSafeInteger(x.started)||x.started<last||
   !Number.isSafeInteger(x.finished)||x.finished>s.world.minutes||x.witnessHash!==hash(x.witness)||
   !sh||sh.actorId!==actorId||sh.originHash!==p.originHash||sh.location!==x.location||
   sh.fromDay>Math.floor(x.started/1440)||sh.throughDay<Math.floor(x.started/1440)||
   sh.hash!==hash(Object.fromEntries(Object.entries(sh).filter(([k])=>k!=='hash')))||used.has(d?.applicationId)||
   x.personality!==p.personality||!Number.isInteger(x.rngBefore)||x.rngBefore<1||x.rngBefore>0xffffffff||
   !Number.isInteger(x.staminaBefore)||x.staminaBefore<1||x.noNewSkillOrPower!==true)
   throw Error('Unverified independent movement source history');
  const t=opportunity(s,p,x.witness,x.started,x.location,sh,previousAge),
   random={rngState:x.rngBefore},choice=Core.die(random,100),
   chance=require('./independent-original-discipline-preparation').chance({personality:x.personality,fatigue:x.fatigue}),
   accepted=choice<=chance,
   sustained=t.t.sustained?L.sustainedPlan(t.d,t.t,t.ref,null,x.sustained?.maxStamina):null,
   cost=sustained?.staminaSpent??1;
  if((sustained?!eq(x.sustained,sustained)||x.staminaBefore>sustained.maxStamina:x.sustained!==undefined)||x.staminaBefore<cost||!eq(x.reference,t.ref)||x.choice!==choice||x.chance!==chance||x.rngAfter!==random.rngState||
   x.accepted!==accepted||x.staminaAfter!==x.staminaBefore-(accepted?cost:0)||
   !eq(x.result,accepted?t.result:null)||
   (accepted?!eq(x.elapsed,d.episodeElapsed)||x.clockOrdinal===undefined:
    x.clockOrdinal!==undefined||x.elapsed!==undefined||x.carryBefore!==undefined||x.carryAfter!==undefined||x.finished!==x.started))
   throw Error('Inconsistent independent movement choice, capability or resource receipt');
  previousAge=t.ref.ageRange;previous=row.seal;last=x.finished;used.add(d.applicationId);
  if(accepted&&d.kind==='movement')latest={to:d.to,location:x.location,sourceSeal:row.seal,historicalOnly:true};
 }
 return {previousAge,previous,latest,used,objects,privateToGM:true};
}
function apply(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Original independent actor and witnessed opportunity required');
 const trial=structuredClone(s),{world,p,body,view,groundOnly}=sourceActor(trial,actorId),
  started=trial.world.minutes,location=trial.world.location,prior=read(trial,actorId),
  presence=require('../world/person-presence').resolve(world,actorId,location,Math.floor(started/1440),started%1440)?.presence,
  life=world.independentPersonLives?.people?.[p.id];
 if(!presence||presence.hash!==p.shift?.hash||body.npcOrigin.location!==location||p.status!=='active'||
  !life||!require('../world/independent-person-lives').verifyEntry(world,life)||
  P.currentTaskBlockers(trial,body,body.conditions||[],1).length||body.ward||body.candidateMeridianReinforcement||
  body.candidateBurstCharge||(trial.table.independentLocalPhysicalApplications||[]).length>=4096)
  throw Error('Actual fit present independent individual required');
 const event=structuredClone(trial.log[witnessIndex]),t=opportunity(trial,p,event,started,location,presence,prior.previousAge),d=t.d;
 const objectKey=t.result.objectId?location+'|'+d.localSceneId+'|'+t.result.objectId:null;
 if(objectKey){L.verifyObjectOwners(trial,actorId);if(!L.matchesObject(prior.objects[objectKey],t.t,d))throw Error('Changed original object position, identity or known mass');}
 if(prior.used.has(d.applicationId))throw Error('Already resolved independent opportunity');
 if(!eq(t.ref.relative,groundOnly?P.envelope([]):view.supportedIntrinsicRelative))throw Error('Historical independent anatomy disagrees with current verified owner');
 const sustained=L.sustainedPlan(d,t.t,t.ref,null,body.maxStamina),cost=sustained?.staminaSpent??1;
 if(body.stamina<cost)throw Error('Actual independent endurance insufficient');
 const rngBefore=p.rngState,chance=require('./independent-original-discipline-preparation').chance(p),
  choice=Core.die(p,100),accepted=choice<=chance,staminaBefore=body.stamina,
  timing=accepted?Clock.plan(trial,d.episodeElapsed):null;
 if(!eq(Clock.read(trial).carry,d.worldSubMinute))throw Error('Stale independent local opportunity');
 if(accepted)body.stamina-=cost;
 const source={origin:ORIGIN,actorId,individualOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatEntrySeal:body.npcOrigin.seal,
  previous:prior.previous,started,finished:started+(timing?.minutes??0),location,presence:structuredClone(presence),
  witness:event,witnessHash:hash(event),reference:t.ref,personality:p.personality,fatigue:p.fatigue,rngBefore,rngAfter:p.rngState,
  choice,chance,accepted,staminaBefore,staminaAfter:body.stamina,result:accepted?t.result:null,noNewSkillOrPower:true,
  ...(sustained?{sustained}:{}),
  ...(timing?{clockOrdinal:timing.clockOrdinal,elapsed:timing.elapsed,carryBefore:timing.carryBefore,carryAfter:timing.carryAfter}:{})};
 (trial.table.independentLocalPhysicalApplications||=[]).push({source,seal:hash(source)});
 if(timing){trial.table.tacticalClockCarry=timing.carryAfter;E.advance(trial,timing.minutes);require('./world').finalizeTime(trial,started);}
 read(trial,actorId);Object.assign(s,trial);
 // No hidden stats, exact age, source math, or private roll in observed result.
 return {accepted,completed:accepted,...(accepted?{from:d.from,to:d.to,distance:t.result.distance,elapsed:t.interval,...(t.result.objectId?{objectId:t.result.objectId,objectName:t.result.objectName}:{}),...(t.result.usefulMechanicalWork?{usefulMechanicalWork:t.result.usefulMechanicalWork}:{})}:{}),noNewSkillOrPower:true};
}
module.exports=Object.freeze({ORIGIN,relativeAt,ageModel,read,apply});
