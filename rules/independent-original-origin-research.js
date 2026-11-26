'use strict';
// Original exact Beast-Origin Pattern Mapping, not ecological inference,
// separate clinical screening, never consent, seeding or a new inherited trait.
const E=require('../engine'),Core=require('./core'),Lineage=require('./beast-origin-lineage'),
 Potential=require('./potential-mechanics'),Early=require('./independent-original-discipline-preparation'),
 Higher=require('./independent-original-higher-architectures'),Health=require('./unified'),
 World=require('./world'),Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Lives=require('../world/independent-person-lives'),Presence=require('../world/person-presence');
const Difficulty=require('./situational-difficulty');
const ORIGIN='source-earned-independent-exact-origin-pattern-map-v1',
 SCREEN='source-earned-independent-exact-origin-compatibility-v1',
 hash=Lineage.hash,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 text=(v,n=25)=>typeof v==='string'&&v.trim().length>=n&&v.length<=900;
function source(s,p,id){
 try{
  const {z,q}=Lineage.gmSource(s,id,p.actorId);
  // No source registered for the player or another subject is assumed to
  // establish this person's biological pattern or consent.
  if(q.observation.details?.actorId!==p.actorId)return null;
  return {z,q};
 }catch{return null;}
}
function witnessValid(w,p,id,site,minute,axis=null){
 const d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&!!w.text.trim()&&
  w.day===Math.floor(minute/1440)+1&&w.time===E.clock({world:{minutes:minute}})&&
  d?.origin===(axis===null?Lineage.MAP:Lineage.SCREEN)&&(axis===null||d.axis===axis)&&d.actorId===p.actorId&&d.sourceId===id&&
  d.location===site&&text(d.measuredIndividualResponse)&&text(d.independentFailureLimit);
}
function mode(s,p,q,minutes,minute){
 const score=p.mechanicalFoundation.unassessedPotential.bloodlineExpression;
 return Lineage.mappingSpec(q.integrationLoad,minutes,p.mechanicalFoundation.baselineAttributes.int,require('./independent-original-civic-practice').rankAt(s,p,'research',minute),Potential.bonus(score));
}
// The original ordinary human anatomy is not an inferred traitless history.
// This first adapter requires a fresh individual clinical baseline observation
// of an actually unmodified subject. Changed or unknown Origin/Evolution
// anatomy needs its own source owner rather than a guessed default.
function clinicalAt(s,p,witness,minute){
 const d=witness?.details,b=E.HUMAN_ORIGIN_BASELINE;
 const evolution=require('./independent-original-human-evolution').historicalState(s,p,minute),
  integration=require('./independent-original-origin-integration').historicalState(s,p,minute);
 if(!evolution||!integration)return null;
 const anatomy={capacity:integration.capacity,load:integration.load,stableTraits:integration.stableTraits},
  changed=evolution.sourceSeal!==null||integration.sourceSeal!==null;
 if(!text(d?.independentBaselineMeasurement)||
  d.measuredHumanOriginCapacity!==anatomy.capacity||d.measuredHumanOriginLoad!==anatomy.load||
  d.measuredEvolutionStage!==evolution.stage||d.measuredEvolutionStability!==evolution.stability||
  !eq(d.measuredStableHumanOriginTraits,anatomy.stableTraits))return null;
 if(changed){
  if(d.observedCurrentModifiedAnatomy!==true||d.evolutionSourceSeal!==evolution.sourceSeal||
   d.originAnatomySourceSeal!==integration.sourceSeal||
   !text(d.measuredCurrentAnatomicalInteraction))return null;
 }else if(d.observedUnmodifiedOriginAndEvolution!==true)return null;
 if(!Early.verify(s,p)||!require('./disciplines').verifyNpcMeridian(s,p))return null;
 const ends=q=>q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
 const earlier=(row)=>row&&Number.isInteger(ends(row.source))&&ends(row.source)<=minute;
 const arcane=p.originalArcaneCore,core=arcane?.coreIgnited?
  p.originalEarlyDisciplinePreparation?.arcane?.sessions.find(x=>x.seal===arcane.originalSourceHash):null;
 if(arcane?.coreIgnited&&!core)return null;
 const meridian=p.meridianTraining?.sessions?.find(x=>x.source.earnedStageAfter===1);
 let soulStability=b.soulStability,soulProof=null;
 const Thread=require('./independent-original-soul-thread-two'),Lattice=require('./independent-original-soul-lattice-three');
 for(const [ledger,owner] of [[p.originalSoulThreadTwo,Thread],[p.originalSoulLatticeThree,Lattice]]){
  if(!ledger)continue;
  if(!owner.verify(s,p))return null;
  const row=ledger.sessions.filter(x=>x.source.origin===owner.ORIGIN&&earlier(x)).at(-1);
  if(row){soulStability=row.source.stabilityAfter;soulProof=row.seal;}
 }
 if(p.originalSoulHigherArchitecture){
  if(!Higher.verify(s,p,'soul'))return null;
  const row=p.originalSoulHigherArchitecture.sessions.filter(x=>[Higher.ORIGIN,Higher.APPLICATION].includes(x.source.origin)&&earlier(x)&&
   Number.isInteger(x.source.stabilityAfter??x.source.after?.stability)).at(-1);
  if(row){soulStability=row.source.stabilityAfter??row.source.after.stability;soulProof=row.seal;}
 }
 if(!int(soulStability,0,100)||d.measuredSoulStability!==soulStability)return null;
 const coreProof=earlier(core)?core.seal:null,meridianProof=earlier(meridian)?meridian.seal:null;
 return {origin:anatomy,evolutionStage:evolution.stage,
  evolutionStability:evolution.stability,soulStability,soulProof,
  externalThroughput:!!(coreProof||meridianProof),coreProof,meridianProof,
  observedUnmodifiedAnatomyOnly:!changed,
  ...(changed?{evolutionSourceSeal:evolution.sourceSeal,originAnatomySourceSeal:integration.sourceSeal}: {})};
}
// Rescreen only when actual biological conditions changed, not to reroll
// an already promising examination. Soul state remains its own axis.
function sameAnatomy(a,b){
 return !!a&&!!b&&eq(a.origin,b.origin)&&a.evolutionStage===b.evolutionStage&&
  a.evolutionStability===b.evolutionStability;
}
function clinicalMode(s,p,q,axis,minutes,risks,minute){
 const [attr,skill]=Lineage.METHODS[axis],dimension=Potential.ORIGIN_AXES[axis],
  aptitude=p.mechanicalFoundation.unassessedPotential[dimension];
 return {dimension,aptitude,spec:Lineage.screeningSpec(q.integrationLoad,minutes,p.mechanicalFoundation.baselineAttributes[attr],require('./independent-original-civic-practice').rankAt(s,p,skill,minute),Potential.bonus(aptitude),risks)};
}
const checkRecord=Core.compactCheckRecord;
function replay(s,p,cutoff=Infinity){
 const ledger=p?.originalOriginPatternResearch;
 if(ledger===undefined)return {};
 const body=s.table?.combatants?.['npc_'+p?.id],w=Realm.peek(s),life=w?.independentPersonLives?.people?.[p?.id];
 if(!body?.npcOrigin?.seal||!life||!People.verify(w,p)||!Lives.verifyEntry(w,life)||
  ledger?.origin!==ORIGIN||!Array.isArray(ledger.sessions)||!ledger.sessions.length||
  ledger.sessions.length>480)return null;
 const used=new Set(),state={};let lastDay=-1,lastEnd=0;
 for(const row of ledger.sessions){
  if(row?.source?.minute>=cutoff||row?.source?.minute+row?.source?.actualMinutes>cutoff)break;
  const q=row?.source,info=q&&source(s,p,q.sourceId),sh=q?.shift,screen=q?.origin===SCREEN,axis=screen?q.axis:null;
  if(!q||!info||![ORIGIN,SCREEN].includes(q.origin)||screen&&!Lineage.AXES.includes(axis)||row.seal!==hash(q)||q.actorId!==p.actorId||
   q.actorOriginHash!==p.originHash||q.foundationSeal!==p.mechanicalFoundation.seal||
   q.combatSeal!==body.npcOrigin.seal||q.sourceSeal!==info.z.seal||
   !int(q.minute,Math.max(lastEnd,info.q.minute),s.world.minutes)||!int(q.day,lastDay+1)||
   q.day!==Math.floor(q.minute/1440)||!int(q.plannedMinutes,15,480)||
   q.minute%1440<480||q.minute%1440+q.plannedMinutes>1080||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   !witnessValid(q.witness,p,q.sourceId,q.site,q.minute,axis)||q.witnessHash!==hash(q.witness)||
   !Lineage.witnessed(s,q.witness)||used.has(q.witnessHash)||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||
   (screen?q.noRightsTransferOrSeedingOrTrait!==true:q.aptitude!==p.mechanicalFoundation.unassessedPotential.bloodlineExpression||q.noRightsTransferOrClinicalCompatibilityOrTrait!==true))return null;
  const rec=state[q.sourceId]||{progress:0,sourceSeal:info.z.seal};
  if(rec.sourceSeal!==q.sourceSeal)return null;
  let spec,risks=null,clinical=null,clinicalLaw=null;
  if(screen){
   if(rec.progress!==3||q.mappingSeal!==rec.mappingSeal)return null;
   clinical=clinicalAt(s,p,q.witness,q.minute);if(!clinical||!eq(q.clinical,clinical)||
    rec.screens?.[axis]==='promising'&&sameAnatomy(rec.clinicalByAxis?.[axis],clinical))return null;
   risks=Lineage.screeningRisks(axis,info.q,clinical,q.witness.details);
   clinicalLaw=clinicalMode(s,p,info.q,axis,q.plannedMinutes,risks,q.minute);spec=clinicalLaw.spec;
   if(q.dimension!==clinicalLaw.dimension||q.aptitude!==clinicalLaw.aptitude||!eq(q.risks,risks))return null;
  }else{
   if(rec.progress>=3||q.progressBefore!==rec.progress)return null;
   spec=mode(s,p,info.q,q.plannedMinutes,q.minute);
   const annotation=require('./social-fabric').mappingAnnotation(s,p,q.witness,q.minute);
   if(!eq(annotation,q.annotationStudy??null))return null;
   if(annotation)spec.modifier+=annotation.bonus;
  }
  if(screen&&q.annotationStudy!==undefined)return null;
  spec.dc=Lineage.operationResistance(s,spec.dc,q);
  const rng={rngState:q.rngBefore};
  if(q.staminaBefore<spec.stamina||q.choice!==Core.die(rng,100)||q.accepted!==(q.choice<=q.chance))return null;
  const check=q.accepted?checkRecord(Core.die(rng,20),spec):null,
   earned=check?.success?Core.progress(check.degree):0,spent=q.accepted?spec.stamina:0;
  if(screen){
   const result=q.accepted?Lineage.screenResult(check,risks):'declined';
   if(q.result!==result)return null;
   if(q.accepted){(rec.screens||={})[axis]=result;(rec.clinicalByAxis||={})[axis]=clinical;}
  }else{
   rec.progress=Math.min(3,rec.progress+earned);
   if(rec.progress===3)rec.mappingSeal=row.seal;
   if(q.earned!==earned||q.progressAfter!==rec.progress)return null;
  }
  state[q.sourceId]=rec;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||
   q.staminaSpent!==spent||q.staminaAfter!==q.staminaBefore-spent||
   q.actualMinutes!==(q.accepted?q.plannedMinutes:5)||q.minute+q.actualMinutes>s.world.minutes)return null;
  used.add(q.witnessHash);lastDay=q.day;lastEnd=q.minute+q.actualMinutes;
 }
 return cutoff!==Infinity||ledger.lastAttemptDay===lastDay?state:null;
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function work(s,{actorId,sourceId,witnessIndex,minutes=90,axis=null,...extra}={},screen=false){
 if(Object.keys(extra).length||(screen?!Lineage.AXES.includes(axis):axis!==null)||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1)||!int(minutes,15,480))
  throw Error('Actual actor, registered exact Origin source, fresh witnessed map and duration only');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  wit=structuredClone(s.log[witnessIndex]),info=p&&source(s,p,sourceId);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||!info||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!present?.presence||
  body?.npcOrigin?.actorId!==actorId||!E.LOCATIONS[site]||s.battle||s.encounter||
  !Health.currentNpcWoundCondition(s,actorId)||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  !witnessValid(wit,p,sourceId,site,minute,axis))
  throw Error('A present original adult and their own GM-registered exact individual Origin source are required');
 const state=replay(s,p);if(state===null)throw Error('Original independent Origin research history was altered');
 const r=p.originalOriginPatternResearch||{origin:ORIGIN,sessions:[],lastAttemptDay:-1},
  prior=state[sourceId]?.progress||0,witnessHash=hash(wit);
 let spec,clinical=null,risks=null,clinicalLaw=null,annotation=null;
 if(screen){
  if(prior!==3)throw Error('Genuinely completed original mapping required');
  clinical=clinicalAt(s,p,wit,minute);
  if(state[sourceId]?.screens?.[axis]==='promising'&&sameAnatomy(state[sourceId].clinicalByAxis?.[axis],clinical))
   throw Error('Promising compatibility already measured for this anatomy');
  if(!clinical)throw Error('Fresh measured individual current Origin and Evolution anatomy and exact source-verified Soul condition required');
  risks=Lineage.screeningRisks(axis,info.q,clinical,wit.details);
  clinicalLaw=clinicalMode(s,p,info.q,axis,minutes,risks,minute);spec=clinicalLaw.spec;
 }else{
  spec=mode(s,p,info.q,minutes,minute);
  annotation=require('./social-fabric').mappingAnnotation(s,p,wit,minute);
  if(annotation)spec.modifier+=annotation.bonus;
 }
 if((!screen&&prior>=3)||r.sessions.length>=480||r.lastAttemptDay>=day||Higher.usedDay(p,day)||s.mechanicsVersion===2&&Early.candidateUsedDay(p)>=day||
  r.sessions.some(x=>x.source.witnessHash===witnessHash)||minute<info.q.minute||
  minute%1440<480||minute%1440+minutes>1080||body.stamina<spec.stamina)
  throw Error('A fresh paid independent mapping session and unused personal discipline day are required');
 const situational=Difficulty.protocol(wit.details,s.mechanicsVersion===2);
 spec.dc=Lineage.operationResistance(s,spec.dc,{...situational,witness:wit,minute});
 Lineage.archive(s,info.q.observation);Lineage.archive(s,wit);
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina;
 let check=null,spent=0,earned=0;
 if(accepted){
  const c=Core.check(s,{modifier:spec.modifier,dc:spec.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' exact original individual Origin '+(screen?axis+' compatibility':'mapping')});
  check=checkRecord(c.roll,spec);spent=spec.stamina;body.stamina-=spent;
  earned=check.success?Core.progress(check.degree):0;
 }
 const q={origin:screen?SCREEN:ORIGIN,actorId,actorOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,
  combatSeal:body.npcOrigin.seal,sourceId,sourceSeal:info.z.seal,minute,day,site,
  shift:structuredClone(present.presence),witness:wit,witnessHash,plannedMinutes:minutes,...situational,
  actualMinutes:accepted?minutes:5,rngBefore,rngAfter:p.rngState,personality:p.personality,
  fatigue:p.fatigue,chance,choice,accepted,check,
  ...(annotation?{annotationStudy:annotation}:{}),aptitude:screen?clinicalLaw.aptitude:p.mechanicalFoundation.unassessedPotential.bloodlineExpression,
  staminaBefore,maxBefore,staminaSpent:spent,staminaAfter:body.stamina,
  ...(screen?{axis,dimension:clinicalLaw.dimension,clinical,risks,mappingSeal:state[sourceId].mappingSeal,
   result:accepted?Lineage.screenResult(check,risks):'declined',noRightsTransferOrSeedingOrTrait:true}:
   {earned,progressBefore:prior,progressAfter:Math.min(3,prior+earned),noRightsTransferOrClinicalCompatibilityOrTrait:true})};
 r.sessions.push({source:q,seal:hash(q)});r.lastAttemptDay=day;p.originalOriginPatternResearch=r;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent Origin map evidence failed replay');
 return {actorId,independentlyAccepted:accepted,elapsedMinutes:q.actualMinutes,
  ...(screen?{axis,screeningOnly:true,seedingApproved:false,noNewTrait:true}:
   {mapped:q.progressAfter===3,noRightsTransferOrClinicalCompatibilityOrTrait:true,
    ...(annotation?{personalAnnotationContextApplied:accepted}: {})})};
}
function privateStatus(s,p){
 if(!p?.originalOriginPatternResearch)return null;
 const state=replay(s,p);if(!state)throw Error('Original independent Origin research invalid');
 return {privateToGM:true,patterns:Object.entries(state).map(([sourceId,r])=>({
  sourceId,sourceHash:r.sourceSeal,progress:r.progress,personallyMapped:r.progress===3,
  ...(r.screens?{compatibilityResults:{...r.screens},allFourPromising:Lineage.AXES.every(k=>r.screens[k]==='promising')}:{} )})),
  noRightsTransferOrSeedingOrTrait:true};
}
// Internal proof only: each actual compatibility axis is linked to its
// accepted original receipt and complete mapping. No public latent data.
function integrationProof(s,p,id,cutoff=Infinity){
 const state=replay(s,p,cutoff),info=source(s,p,id),r=state?.[id];
 if(!info||r?.progress!==3||!Lineage.AXES.every(k=>r.screens?.[k]==='promising'||
  (k==='energetic'&&info.q.energyMode==='metabolic'&&r.screens?.[k]==='caution')))return null;
 const screens={};
 // A subsequent candidate must be screened against the same current
 // already occupied anatomy. Earlier completed integrations keep their
 // original cutoff and are unaffected by later changes.
 if(r.clinicalByAxis&&Number.isFinite(cutoff)){
  const prior=require('./independent-original-origin-integration').historicalState(s,p,cutoff),
   evo=require('./independent-original-human-evolution').historicalState(s,p,cutoff);
  if(!prior||!evo)return null;
  const current={origin:{capacity:prior.capacity,load:prior.load,stableTraits:prior.stableTraits},
   evolutionStage:evo.stage,evolutionStability:evo.stability};
  if(!Lineage.AXES.every(axis=>sameAnatomy(r.clinicalByAxis[axis],current)))return null;
 }
 for(const axis of Lineage.AXES){
  const row=p.originalOriginPatternResearch.sessions.filter(x=>x.source.origin===SCREEN&&x.source.sourceId===id&&x.source.axis===axis&&x.source.accepted&&x.source.minute+x.source.actualMinutes<=cutoff).at(-1);
  if(!row||row.source.result!==r.screens[axis])return null;
  screens[axis]=row.seal;
 }
 return {mappingSeal:r.mappingSeal,screens,sourceSeal:info.z.seal};
}
function localMapProof(s,p,id,minute,site){
 const info=source(s,p,id),state=replay(s,p,minute),rec=state?.[id];
 if(!info||info.q.location!==site||rec?.progress!==3)return null;
 return {kind:'origin-map',seal:rec.mappingSeal,sourceId:id,sourceSeal:info.z.seal};
}
module.exports={ORIGIN,SCREEN,verify,localMapProof,work,screen:(s,p)=>work(s,p,true),privateStatus,integrationProof};
