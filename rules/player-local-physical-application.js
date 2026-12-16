'use strict';
// Actual local work and movement in the original ordinary physical-task
// domain. No mandatory training, combat, extra roll or 100N/2m fixture.
// Legacy whole-minute episodes remain readable. New exact episodes share
// the existing tactical fractional carry and only tick actual crossed
// world minutes. No fictitious setup/settling time is required.
const Q=require('./typed-quantity'),P=require('./physical-capability'),M=require('./tactical-intrinsic-motion'),
 A=require('./tactical-local-qi-amplification'),E=require('../engine'),Crypto=require('node:crypto');
const Vertical=()=>require('./local-vertical-physics'),Clock=()=>require('./shared-world-clock'),Sustain=()=>require('./meridian-sustained-local-work'),Travel=()=>require('./local-sustained-travel');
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
function episode(d){
 if(d.episodeElapsed!==undefined){
  const t=n(d.episodeElapsed,'elapsed');
  if(d.episodeMinutes!==undefined||t<=0n||t>480n*60000000n||
   n(d.worldSubMinute,'elapsed')>=60000000n)throw Error('Exact local episode and starting subminute required');
  return t;
 }
 if(d.worldSubMinute!==undefined||!Number.isSafeInteger(d.episodeMinutes)||d.episodeMinutes<1||d.episodeMinutes>480)
  throw Error('Actual witnessed whole-minute episode required');
 return BigInt(d.episodeMinutes)*60000000n;
}
function witness(s,w,actorId,minute,site){
 const d=w?.details,clock={world:{minutes:minute}};
 if(w?.type!=='story'||!prose(w.text)||w.day!==E.day(clock)||w.time!==E.clock(clock)||
  d?.origin!==ORIGIN||d.actorId!==actorId||d.location!==site||!Object.hasOwn(E.LOCATIONS,site)||
  !id(d.applicationId)||!id(d.localSceneId)||!label(d.from)||!label(d.to)||d.from===d.to||
  !['movement','force','jump','fall','lift'].includes(d.kind)||!prose(d.actualEpisodeAndTimeObservation)||!prose(d.actualBodyAndSupportObservation)||
  !prose(d.actualSafeCompletionObservation)||d.unopposedCertainSupportedOperation!==true||
  d.noNewSkillPowerRewardOrSecondEffect!==true||d.elapsed?.kind!=='elapsed'||n(d.elapsed,'elapsed')!==0n)
  throw Error('Actual current local noncombat opportunity with complete observed world-time episode required');
 const duration=episode(d),sustained=d.localSustained!==undefined,journey=d.localJourney!==undefined;
 const ground=d.localExertion?.groundedLoadTransfer;
 if(ground!==undefined&&(d.kind!=='force'||sustained||journey||d.localQiAmplification!==undefined))
  throw Error('Grounded transfer currently requires a single unassisted horizontal force operation');
 if(journey&&d.kind!=='movement')throw Error('Sustained travel belongs to its actual movement operation');
 if(sustained)Sustain().interval(d);
 if(['jump','fall'].includes(d.kind)){
  if(d.localExertion!==undefined||d.localMovement!==undefined||d.playerAction!==undefined||
   !d.localBallistic||d.kind==='fall'&&(d.localQiAmplification!==undefined||n(d.localBallistic.launchElapsed,'elapsed')!==0n)||
   d.kind==='jump'&&n(d.localBallistic.launchElapsed,'elapsed')===0n)
   throw Error('Original single ballistic operation required');
  const z=Vertical().trajectory(d.localBallistic);
  if(n(z.elapsed,'elapsed')>duration)throw Error('Actual airborne episode time insufficient');
  return {keys:['speed','acceleration','impactTolerance'],required:z.required,interval:z.elapsed,intent:'local_jump',
   ballistic:d.localBallistic,trajectory:z,result:{from:d.from,to:d.to,...z}};
 }
 if(d.localBallistic!==undefined)throw Error('Ballistic geometry belongs to its original jump or fall action');
 if(d.kind==='movement'){
  const t=d.localMovement;
  if(!t||d.localExertion!==undefined||d.playerAction!==undefined||!prose(t.clearPathObservation)||
   !prose(t.footingAndBrakingObservation)||t.unassistedRestToRest!==true||
   Object.keys(t).sort().join('|')!=='clearPathObservation|distance|elapsed|footingAndBrakingObservation|unassistedRestToRest')
   throw Error('Actual clear rest-to-rest movement required');
  if(journey){
   const g=Travel().geometry(d),carry=g.carry;
   return {keys:['speed','acceleration','force','endurance'],journey:true,sustained:true,required:g.required,interval:t.elapsed,intent:'local_travel',
    result:{distance:t.distance,from:d.from,to:d.to,travel:g,...(carry?{objectId:carry.objectId,objectName:carry.objectName}:{})}};
  }
  const required=M.demand(t.distance,t.elapsed);
  if(n(t.elapsed,'elapsed')>duration||n(t.elapsed,'elapsed')>4000000n)
   throw Error('Sustained movement or episode timing requires its own supported law');
  return {keys:['speed','acceleration'],required,interval:t.elapsed,intent:'advance',result:{distance:t.distance,from:d.from,to:d.to}};
 }
 const t=d.localExertion,vertical=d.kind==='lift'?Vertical().lift(t?.verticalLoad):null;
 if(d.kind==='force'&&t?.verticalLoad!==undefined||vertical&&(!eq(t.force,vertical.force)||!eq(t.distance,vertical.distance)||!eq(t.elapsed,vertical.elapsed)))
  throw Error('Vertical load force must follow actual mass, gravity and acceleration');
 if(!t||d.localMovement!==undefined||!id(t.objectId)||!label(t.objectName)||
  !prose(t.loadAndContactObservation)||!prose(t.destinationAndSupportObservation)||
  t.actualPermissionAndNoOtherBodyAffected!==true||t.singleControlledLoadedStroke!==true||
  t.noFractureProjectileOrUnresolvedHazard!==true||(!vertical&&t.actualConstantAlignedResistance!==true)||n(t.force,'force')<=0n||n(t.distance,'distance')<=0n||
  n(t.elapsed,'elapsed')<=0n||n(t.elapsed,'elapsed')>duration||(!sustained&&n(t.elapsed,'elapsed')>4000000n)||
  (d.localQiAmplification?!eq(d.playerAction,{force:t.force}):d.playerAction!==undefined))
  throw Error('Actual single safe supported nonliving load displacement required; sustained or hazardous work needs its owner');
 const groundSupport=ground===undefined?null:require('./congenital-phenotype').groundedSupport(
  require('./congenital-phenotype').actorProfile(s,actorId),ground);
 return {keys:sustained?['force','endurance']:['force'],sustained,required:{force:t.force},interval:t.elapsed,intent:'local_exertion',
  ...(groundSupport?{groundSupport}:{}),
  result:{objectId:t.objectId,objectName:t.objectName,from:d.from,to:d.to,distance:t.distance,
   usefulMechanicalWork:vertical?vertical.usefulMechanicalWork:Q.make('impact-work',n(t.force,'force')*n(t.distance,'distance')),...(vertical?{verticalLoad:vertical}:{})}};
}
function historicalBaseline(s,ref,minute,keys){
 const life=s.player.livedYears,day=Math.floor(minute/1440),age=life.age+(day>=life.nextBirthdayInDays?1+Math.floor((day-life.nextBirthdayInDays)/365):0),
  base=age>=3&&age<=120?require('./individual-physical-baseline').atAge(s.player.capabilityProfile.physicalBaseline.matureReference,age):null;
 return ref.age===age&&!!base&&keys.every(k=>eq(ref.baseline[k],base[k]));
}
// Rootward changes the interface, never the force of the body. Only the
// isolated unrefined body's age-adjusted force is available in this scope.
// Keep the ordinary all-channel projection and its safeguards untouched.
function localReference(s,view,t){
 if(!view.unresolvedCompatibility?.length)return P.intrinsicChannels(view,t.keys);
 if(view.unresolvedCompatibility.length!==1||view.unresolvedCompatibility[0]!=='congenital-anatomy-requires-coupling'||
  Object.keys(view.contributions).length!==0||!t.groundSupport||t.keys.length!==1||t.keys[0]!=='force'||
  !view.modelledBaseline||!require('./congenital-phenotype').rootwardOnly(require('./congenital-phenotype').actorProfile(s,view.actorId)))
  throw Error('Current supported individual body and unopposed local situation required');
 return P.intrinsicChannels({...view,unresolvedCompatibility:[],supportedIntrinsicRelative:P.envelope([]),
  modelledIntrinsic:view.modelledBaseline},t.keys);
}
function verifyScopedGroundReference(s,t,x){
 // Old catalogue/ordinary receipts require no new dependency. For versioned
 // Rootward births check even a receipt whose witness marker was stripped.
 if(!t.groundSupport&&!(s.campaign?.constitutionCatalogueVersion>=6))return true;
 const C=require('./congenital-phenotype'),p=C.actorProfile(s,x.actorId);
 if(!p?.loci?.some(l=>l.templateId==='rootward-lineage'&&l.expression==='expressed'))return true;
 if(!t.groundSupport||!C.rootwardOnly(p))return false;
 // The only supported expressed Rootward transaction is unrefined,
 // witnessed ground transfer. Replay cannot promote its receipt to
 // an arbitrary cultivated multiplier or substitute another body.
 return require('./player-bounded-physical-task').signatureAt(s,x.started).count===0&&
  t.keys.length===1&&t.keys[0]==='force'&&x.reference?.relative?.force===1000&&
  x.reference?.anatomyHash===hash({})&&eq(x.reference?.model,x.reference?.baseline);
}
function activeReference(ref,t){
 if(!t.ballistic&&!t.sustained)return ref;
 const {baseline,relative,model}=ref,keys=t.sustained&&!t.journey?['force']:['speed','acceleration'],pick=x=>Object.fromEntries(keys.map(k=>[k,x[k]]));
 return {...ref,baseline:pick(baseline),relative:pick(relative),model:pick(model)};
}
function solve(t,ref,active){
 const model=active?(active.channel==='movement'?active.amplified:{force:active.amplified}):ref.model;
 if(t.groundSupport&&Q.compare(t.required.force,t.groundSupport)>0)
  throw Error('Observed grounded interface or terrain cannot support this load transfer');
 if(Object.keys(t.required).some(k=>Q.compare(t.required[k],model[k])>0))throw Error('Current supported local physical reference insufficient');
 return {...t.result,...(t.ballistic?Vertical().landing(t.ballistic,t.trajectory,ref):{}),operationElapsed:t.interval};
}
function landingConsequence(s,c,result){
 if(result.landingSteps===undefined)return null;
 const before={stamina:c.stamina,wounds:[...c.wounds],status:c.status,boxes:[...c.boxes]},
  rngBefore=s.rngState,outcome=require('./combat').harm(s,c,result.landingSteps);
 if(s.rngState!==rngBefore)throw Error('Unresolved higher landing consequences require their original owner');
 return {before,outcome,after:{stamina:c.stamina,wounds:[...c.wounds],status:c.status}};
}
function verifyLanding(s,x){
 if(x.result.landingSteps===undefined)return x.landing===undefined;
 const z=x.landing,b=z?.before;
 if(!b||b.status!=='ok'||b.stamina!==x.staminaAfter||!Array.isArray(b.wounds)||b.wounds.length!==3||b.wounds.some(n=>n!==0)||
  !Array.isArray(b.boxes)||b.boxes.length!==3||b.boxes.some(n=>!Number.isInteger(n)||n<1))return false;
 const c={...structuredClone(b),sapience:null,ward:null},scratch={mechanicsVersion:2,rngState:1};
 return eq(z,landingConsequence(scratch,c,x.result));
}
function knownMass(t){return t.result.travel?.carry?.mass??t.result.verticalLoad?.mass??null;}
function matchesObject(prior,t,d){return !prior||(prior.to===d.from&&prior.objectName===t.result.objectName&&(!prior.mass||!knownMass(t)||eq(prior.mass,knownMass(t))));}
// Shared same-site object projection. Each actor's original owner still
// verifies its own receipts. No global object creation or relocation law.
function objectHistory(s){
 const rows=[...(s.table.localPhysicalApplications||[]),...(s.table.independentLocalPhysicalApplications||[]).filter(r=>r.source?.accepted===true)]
  .filter(r=>r.source?.result?.objectId);
 if(rows.some(r=>r.source.clockOrdinal!==undefined))Clock().read(s);
 rows.sort((a,b)=>a.source.started-b.source.started||
  (a.source.clockOrdinal??Number.MAX_SAFE_INTEGER)-(b.source.clockOrdinal??Number.MAX_SAFE_INTEGER)||
  a.source.finished-b.source.finished);
 const objects={},ends={};
 for(const row of rows){
  const x=row.source,d=x.witness?.details,t={result:x.result},key=x.location+'|'+d?.localSceneId+'|'+x.result.objectId,
   prior=objects[key],load=d?.localJourney?.carry??d?.localExertion;
  if(row.seal!==hash(x)||!id(d?.localSceneId)||!id(x.result.objectId)||!label(x.result.objectName)||
   x.result.objectId!==load?.objectId||x.result.objectName!==load?.objectName||x.result.from!==d.from||x.result.to!==d.to||
   !Number.isSafeInteger(x.started)||!Number.isSafeInteger(x.finished)||x.finished<x.started||x.finished>s.world.minutes||
   (ends[key]??-1)>x.started||!matchesObject(prior,t,d))
   throw Error('Inconsistent original local work, position or resource history: shared object identity, position or known mass');
  const mass=knownMass(t)??prior?.mass;
  objects[key]={objectId:t.result.objectId,objectName:t.result.objectName,to:d.to,sourceSeal:row.seal,...(mass?{mass}:{})};
  ends[key]=x.finished;
 }
 return objects;
}
// On transactions that affect objects, recheck the other original owners
// before trusting their contributions; read-only projections don't recurse.
function verifyObjectOwners(s,exclude){
 const ids=new Set((s.table.independentLocalPhysicalApplications||[]).filter(r=>r.source?.accepted&&r.source.result?.objectId).map(r=>r.source.actorId));
 for(const id of ids)if(id!==exclude)require('./independent-local-physical-application').read(s,id);
 if(exclude!==null&&(s.table.localPhysicalApplications||[]).some(r=>r.source?.result?.objectId))read(s);
}
function sustainedPlan(d,t,ref,active,maxStamina){return t.sustained?(t.journey?Travel():Sustain()).plan(d,ref,active,maxStamina):null;}
function read(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate physical application required');
 const actorId=s.player.capabilityProfile.grouped.source.actorId,rows=s.table.localPhysicalApplications||[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid local physical application history');
 if(rows.some(x=>x.source?.clockOrdinal!==undefined))Clock().read(s);
 let previous=null,last=-1;const used=new Set(),locations={};
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==ORIGIN||x.actorId!==actorId||x.previous!==previous||
   !Number.isSafeInteger(x.started)||x.started<last||!Number.isSafeInteger(x.finished)||x.finished>s.world.minutes||
   x.witnessHash!==hash(x.witness)||x.signature!==signature(s,x.started))
   throw Error('Unverified local physical application receipt');
  const t=witness(s,x.witness,actorId,x.started,x.location),d=x.witness.details,active=x.amplification,
   objectKey=t.result.objectId?x.location+'|'+d.localSceneId+'|'+t.result.objectId:null,
   sustained=t.sustained?(t.journey?Travel():Sustain()).plan(d,x.reference,active,x.sustained?.maxStamina):null;
  if((sustained?!eq(sustained,x.sustained):x.sustained!==undefined)||used.has(d.applicationId)||(d.episodeElapsed!==undefined?x.clockOrdinal===undefined||!eq(x.elapsed,d.episodeElapsed):x.clockOrdinal!==undefined||x.finished!==x.started+d.episodeMinutes)||
   !P.verifyIntrinsicChannels(x.reference,actorId,t.keys)||!historicalBaseline(s,x.reference,x.started,t.keys)||!verifyScopedGroundReference(s,t,x)||
   !eq(x.required,t.required)||!eq(x.result,solve(t,x.reference,active))||
   !Number.isSafeInteger(x.staminaBefore)||x.staminaBefore<(sustained?.staminaSpent??1)||x.staminaAfter!==x.staminaBefore-(sustained?.staminaSpent??1)||
   (sustained&&x.staminaBefore>sustained.maxStamina)||
   !Number.isSafeInteger(x.qiBefore)||x.qiBefore<0||
   x.qiAfter!==x.qiBefore-(sustained?.totalQi??active?.qiSpent??0)||x.qiAfter<0||
   x.noCheckOrProgression!==true||!verifyLanding(s,x)||
   (d.localQiAmplification?!active||!eq(active.reference,activeReference(x.reference,t))||!A.verifyLocalSource(s,active,d,t.intent,actorId,x.started,x.qiBefore):active!==null))
   throw Error('Inconsistent original local work, position or resource history');
  if(!objectKey||t.journey)locations[x.location+'|'+d.localSceneId]={to:d.to,sourceSeal:row.seal,historicalOnly:true};
  previous=row.seal;last=x.finished;used.add(d.applicationId);
 }
 return {rows,used,objects:objectHistory(s),locations,previous};
}
function apply(s,{witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Original witnessed isolated physical application required');
 const trial=structuredClone(s),p=trial.player,c=trial.table.combatants?.player,started=trial.world.minutes,location=trial.world.location,
  prior=read(trial),view=P.readPlayer(trial);
 if(prior.rows.length>=4096||!c||c.stamina!==p.stamina||P.currentTaskBlockers(trial,c,p.conditions||[],1).length||
  c.ward||c.candidateMeridianReinforcement||c.candidateBurstCharge)
  throw Error('Current supported individual body and unopposed local situation required');
 const event=structuredClone(trial.log[witnessIndex]),t=witness(trial,event,view.actorId,started,location),d=event.details,
  objectKey=t.result.objectId?location+'|'+d.localSceneId+'|'+t.result.objectId:null;
 if(objectKey)verifyObjectOwners(trial,null);
 if(prior.used.has(d.applicationId)||objectKey&&!matchesObject(prior.objects[objectKey],t,d))
  throw Error('Already committed opportunity or changed original object position, identity or known mass');
 const reference=localReference(trial,view,t),
  amplification=d.localQiAmplification?A.prepare(trial,view,d,t.intent,c,d.elapsed):null,
  result=solve(t,reference,amplification),qiBefore=p.qi,staminaBefore=c.stamina,
  timing=d.episodeElapsed!==undefined?Clock().plan(trial,d.episodeElapsed):null,minutes=timing?.minutes??d.episodeMinutes,
  sustained=t.sustained?(t.journey?Travel():Sustain()).plan(d,reference,amplification,c.maxStamina):null,
  staminaCost=sustained?.staminaSpent??1,qiCost=sustained?.totalQi??amplification?.qiSpent??0;
 if(staminaBefore<staminaCost||qiBefore<qiCost)throw Error('Actual sustained reserve or current endurance insufficient');
 if(timing&&!eq(timing.carryBefore,d.worldSubMinute))throw Error('Current exact world moment differs from witnessed opportunity');
 A.spend(trial,amplification);if(sustained)p.qi-=sustained.upkeepQi;c.stamina-=staminaCost;const paidStaminaAfter=c.stamina,landing=landingConsequence(trial,c,result);p.stamina=c.stamina;
 const source={origin:ORIGIN,actorId:view.actorId,location,started,finished:started+minutes,...(timing?{clockOrdinal:timing.clockOrdinal,elapsed:timing.elapsed,carryBefore:timing.carryBefore,carryAfter:timing.carryAfter}:{}),
  previous:prior.previous,signature:signature(trial,started),witness:event,witnessHash:hash(event),
  reference,required:t.required,amplification,result,...(sustained?{sustained}:{}),qiBefore,qiAfter:p.qi,staminaBefore,staminaAfter:paidStaminaAfter,...(landing?{landing}:{}),noCheckOrProgression:true};
 (trial.table.localPhysicalApplications||=[]).push({source,seal:hash(source)});
 if(timing)trial.table.tacticalClockCarry=timing.carryAfter;
 E.advance(trial,minutes);require('./world').finalizeTime(trial,started);require('./unified').sync(trial,{source:'legacy'});
 read(trial);Object.assign(s,trial);
 return {completed:true,kind:d.kind,...result,elapsedMinutes:minutes,...(timing?{elapsed:timing.elapsed,remainingSubMinute:timing.carryAfter}:{}),qiSpent:qiCost,...(sustained?{sustained}:{}),
  staminaSpent:staminaCost+(landing?paidStaminaAfter-landing.after.stamina:0),...(landing?{landingEffect:landing.outcome.result}:{}),check:null,noNewSkillOrPower:true,localSiteUnchanged:true};
}
module.exports=Object.freeze({ORIGIN,signature,witness,localReference,solve,sustainedPlan,objectHistory,matchesObject,verifyObjectOwners,read,apply});
