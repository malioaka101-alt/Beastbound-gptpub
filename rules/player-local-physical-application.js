'use strict';
// Actual local work and movement in the original ordinary physical-task
// domain. No mandatory training, combat, extra roll or 100N/2m fixture.
// The world still records whole minutes: this adapter resolves a witnessed
// complete one-or-more-minute episode including its real setup/settling,
// with a separately timed single physical operation. Subminute-only world
// actions require the shared clock extension, not a fictional extra delay.
const Q=require('./typed-quantity'),P=require('./physical-capability'),M=require('./tactical-intrinsic-motion'),
 A=require('./tactical-local-qi-amplification'),E=require('../engine'),Crypto=require('node:crypto');
const ORIGIN='candidate-original-local-physical-application-v2',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 label=x=>typeof x==='string'&&x.trim().length>=1&&x.length<=160,
 id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{4,80}$/.test(x),
 n=(x,k)=>{if(x?.kind!==k)throw Error('Actual typed local physical quantity required');return Q.validate(x);};
function signature(s,minute){
 const old=require('./player-bounded-physical-task').signatureAt(s,minute),
  phys=s.table?.powerPhysiology?.meridian,
  gates=Object.values({...phys?.candidateLowerGates,...phys?.candidateBandGates}).flat().filter(x=>x.source.opened&&x.source.started+x.source.minutes<=minute).map(x=>x.seal),
  constitution=(phys?.advancedNetwork?.constitutionTests||[]).filter(x=>x.source.formed&&x.source.minute+x.source.minutes<=minute).map(x=>x.seal);
 return hash({original:old.signature,gates,constitution});
}
function witness(s,w,actorId,minute,site){
 const d=w?.details,clock={world:{minutes:minute}};
 if(w?.type!=='story'||!prose(w.text)||w.day!==E.day(clock)||w.time!==E.clock(clock)||
  d?.origin!==ORIGIN||d.actorId!==actorId||d.location!==site||!Object.hasOwn(E.LOCATIONS,site)||
  !id(d.applicationId)||!id(d.localSceneId)||!label(d.from)||!label(d.to)||d.from===d.to||
  !['movement','force'].includes(d.kind)||!Number.isSafeInteger(d.episodeMinutes)||d.episodeMinutes<1||
  d.episodeMinutes>480||!prose(d.actualEpisodeAndTimeObservation)||!prose(d.actualBodyAndSupportObservation)||
  !prose(d.actualSafeCompletionObservation)||d.unopposedCertainSupportedOperation!==true||
  d.noNewSkillPowerRewardOrSecondEffect!==true||d.elapsed?.kind!=='elapsed'||n(d.elapsed,'elapsed')!==0n)
  throw Error('Actual current local noncombat opportunity with complete observed world-time episode required');
 if(d.kind==='movement'){
  const t=d.localMovement;
  if(!t||d.localExertion!==undefined||d.playerAction!==undefined||!prose(t.clearPathObservation)||
   !prose(t.footingAndBrakingObservation)||t.unassistedRestToRest!==true||
   Object.keys(t).sort().join('|')!=='clearPathObservation|distance|elapsed|footingAndBrakingObservation|unassistedRestToRest')
   throw Error('Actual clear rest-to-rest movement required');
  const required=M.demand(t.distance,t.elapsed);
  if(n(t.elapsed,'elapsed')>BigInt(d.episodeMinutes)*60000000n||n(t.elapsed,'elapsed')>4000000n)
   throw Error('Sustained movement or episode timing requires its own supported law');
  return {keys:['speed','acceleration'],required,interval:t.elapsed,intent:'advance',result:{distance:t.distance,from:d.from,to:d.to}};
 }
 const t=d.localExertion;
 if(!t||d.localMovement!==undefined||!id(t.objectId)||!label(t.objectName)||
  !prose(t.loadAndContactObservation)||!prose(t.destinationAndSupportObservation)||
  t.actualPermissionAndNoOtherBodyAffected!==true||t.singleControlledLoadedStroke!==true||
  t.noFractureProjectileOrUnresolvedHazard!==true||t.actualConstantAlignedResistance!==true||n(t.force,'force')<=0n||n(t.distance,'distance')<=0n||
  n(t.elapsed,'elapsed')<=0n||n(t.elapsed,'elapsed')>4000000n||
  (d.localQiAmplification?!eq(d.playerAction,{force:t.force}):d.playerAction!==undefined))
  throw Error('Actual single safe supported nonliving load displacement required; sustained or hazardous work needs its owner');
 return {keys:['force'],required:{force:t.force},interval:t.elapsed,intent:'local_exertion',
  result:{objectId:t.objectId,objectName:t.objectName,from:d.from,to:d.to,distance:t.distance,
   usefulMechanicalWork:Q.make('impact-work',n(t.force,'force')*n(t.distance,'distance'))}};
}
function historicalBaseline(s,ref,minute,keys){
 const life=s.player.livedYears,day=Math.floor(minute/1440),age=life.age+(day>=life.nextBirthdayInDays?1+Math.floor((day-life.nextBirthdayInDays)/365):0),
  base=age>=3&&age<=120?require('./individual-physical-baseline').atAge(s.player.capabilityProfile.physicalBaseline.matureReference,age):null;
 return ref.age===age&&!!base&&keys.every(k=>eq(ref.baseline[k],base[k]));
}
function solve(t,ref,active){
 const model=active?(active.channel==='movement'?active.amplified:{force:active.amplified}):ref.model;
 if(t.keys.some(k=>Q.compare(t.required[k],model[k])>0))throw Error('Current supported local physical reference insufficient');
 return {...t.result,operationElapsed:t.interval};
}
function read(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate physical application required');
 const actorId=s.player.capabilityProfile.grouped.source.actorId,rows=s.table.localPhysicalApplications||[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid local physical application history');
 let previous=null,last=-1;const used=new Set(),objects={},locations={};
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==ORIGIN||x.actorId!==actorId||x.previous!==previous||
   !Number.isSafeInteger(x.started)||x.started<last||!Number.isSafeInteger(x.finished)||x.finished>s.world.minutes||
   x.witnessHash!==hash(x.witness)||x.signature!==signature(s,x.started))
   throw Error('Unverified local physical application receipt');
  const t=witness(s,x.witness,actorId,x.started,x.location),d=x.witness.details,active=x.amplification,
   objectKey=t.result.objectId?x.location+'|'+d.localSceneId+'|'+t.result.objectId:null;
  if(used.has(d.applicationId)||x.finished!==x.started+d.episodeMinutes||
   !P.verifyIntrinsicChannels(x.reference,actorId,t.keys)||!historicalBaseline(s,x.reference,x.started,t.keys)||
   !eq(x.required,t.required)||!eq(x.result,solve(t,x.reference,active))||
   !Number.isSafeInteger(x.staminaBefore)||x.staminaBefore<1||x.staminaAfter!==x.staminaBefore-1||
   !Number.isSafeInteger(x.qiBefore)||x.qiBefore<0||
   x.qiAfter!==x.qiBefore-(active?.qiSpent??0)||x.qiAfter<0||
   x.noCheckOrProgression!==true||
   (d.localQiAmplification?!active||!eq(active.reference,x.reference)||!A.verifyLocalSource(s,active,d,t.intent,actorId,x.started,x.qiBefore):active!==null)||
   (objectKey&&objects[objectKey]&&objects[objectKey].to!==d.from))
   throw Error('Inconsistent original local work, position or resource history');
  if(objectKey)objects[objectKey]={objectId:t.result.objectId,objectName:t.result.objectName,to:d.to,sourceSeal:row.seal};
  else locations[x.location+'|'+d.localSceneId]={to:d.to,sourceSeal:row.seal,historicalOnly:true};
  previous=row.seal;last=x.finished;used.add(d.applicationId);
 }
 return {rows,used,objects,locations,previous};
}
function apply(s,{witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Original witnessed isolated physical application required');
 const trial=structuredClone(s),p=trial.player,c=trial.table.combatants?.player,started=trial.world.minutes,location=trial.world.location,
  prior=read(trial),view=P.readPlayer(trial);
 if(prior.rows.length>=4096||!c||c.stamina!==p.stamina||P.currentTaskBlockers(trial,c,p.conditions||[],1).length||
  view.unresolvedCompatibility.length||c.ward||c.candidateMeridianReinforcement)
  throw Error('Current supported individual body and unopposed local situation required');
 const event=structuredClone(trial.log[witnessIndex]),t=witness(trial,event,view.actorId,started,location),d=event.details,
  objectKey=t.result.objectId?location+'|'+d.localSceneId+'|'+t.result.objectId:null;
 if(prior.used.has(d.applicationId)||objectKey&&prior.objects[objectKey]&&prior.objects[objectKey].to!==d.from)
  throw Error('Already committed opportunity or changed original object position');
 const reference=P.intrinsicChannels(view,t.keys),
  amplification=d.localQiAmplification?A.prepare(trial,view,d,t.intent,c,d.elapsed):null,
  result=solve(t,reference,amplification),qiBefore=p.qi,staminaBefore=c.stamina;
 A.spend(trial,amplification);c.stamina--;p.stamina=c.stamina;
 const source={origin:ORIGIN,actorId:view.actorId,location,started,finished:started+d.episodeMinutes,
  previous:prior.previous,signature:signature(trial,started),witness:event,witnessHash:hash(event),
  reference,required:t.required,amplification,result,qiBefore,qiAfter:p.qi,staminaBefore,staminaAfter:c.stamina,noCheckOrProgression:true};
 (trial.table.localPhysicalApplications||=[]).push({source,seal:hash(source)});
 E.advance(trial,d.episodeMinutes);require('./world').finalizeTime(trial,started);require('./unified').sync(trial,{source:'legacy'});
 read(trial);Object.assign(s,trial);
 return {completed:true,kind:d.kind,...result,elapsedMinutes:d.episodeMinutes,qiSpent:amplification?.qiSpent??0,
  staminaSpent:1,check:null,noNewSkillOrPower:true,localSiteUnchanged:true};
}
module.exports=Object.freeze({ORIGIN,signature,witness,solve,read,apply});
