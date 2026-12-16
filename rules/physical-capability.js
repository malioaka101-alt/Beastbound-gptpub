'use strict';
// #189 P2 read-only integration of original early structural owners.
// The D14 overlapping envelope is a ceiling for multi-source anatomy,
// not permission to combine incompatible tissues. No measured absolute
// baseline currently exists for these actors; never use adult test vectors.
const Character=require('./character'),Q=require('./typed-quantity');
const CHANNELS=Object.freeze(['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence']);
const LOWER=new Set(['latency','senescence']);
const KINDS=Object.freeze({force:'force',speed:'speed',acceleration:'acceleration',latency:'elapsed',impactTolerance:'impact-work',endurance:'elapsed'});
const OWNERS=Object.freeze({
 meridian:()=>require('./meridian-early-capability'),
 arcane:()=>require('./arcane-early-capability'),
 soul:()=>require('./soul-early-capability'),
 body:()=>require('./body-early-capability'),
 rift:()=>require('./rift-early-capability')
});
function envelope(vectors){
 if(!Array.isArray(vectors)||vectors.length>5)throw Error('Invalid physical source vectors');
 const out=Object.fromEntries(CHANNELS.map(k=>[k,1000]));
 for(const v of vectors){
  if(!v||Object.keys(v).length!==CHANNELS.length||CHANNELS.some(k=>!Number.isSafeInteger(v[k])||v[k]<=0))
   throw Error('Invalid relative physiological source');
  for(const k of CHANNELS)out[k]=LOWER.has(k)?Math.min(out[k],v[k]):Math.max(out[k],v[k]);
 }
 return out;
}
// Exact dimensional conversion, ONLY for a separately verified individual
// baseline and applicable supported channel. Pure calibration function;
// does not accept player submissions or install measurements into a state.
function scale(channel,baseline,permille){
 if(!Object.hasOwn(KINDS,channel)||baseline?.kind!==KINDS[channel]||
   !Number.isSafeInteger(permille)||permille<=0)throw Error('Invalid source physical channel');
 const n=Q.validate(baseline);
 // More force/speed/work rounds down; shorter latency rounds up to avoid
 // inventing faster responses than supported by the exact rational value.
 const scaled=channel==='latency'?(n*BigInt(permille)+999n)/1000n:n*BigInt(permille)/1000n;
 return Q.make(baseline.kind,scaled);
}
// The same current body gates both player and independent human task
// preflight. No speculative conversion of wounds into a force multiplier.
function scaleIntrinsic(baseline,reference){
 if(!baseline||!reference||!Number.isSafeInteger(reference.latencyPpm)||reference.latencyPpm<1||reference.latencyPpm>1000000||
  reference.relativePermille?.latency!==Math.ceil(reference.latencyPpm/1000))throw Error('Original exact relative intrinsic projection required');
 return Object.fromEntries(Object.entries(baseline).map(([k,v])=>[k,k==='latency'?
  Q.make('elapsed',(Q.validate(v)*BigInt(reference.latencyPpm)+999999n)/1000000n):scale(k,v,reference.relativePermille[k])]));
}
// One shared compact source reference for the original action owners.
function intrinsicChannels(physical,keys){
 if(!physical||physical.unresolvedCompatibility?.length||!physical.modelledBaseline||!physical.modelledIntrinsic||
  !physical.supportedIntrinsicRelative||physical.condition?.status!=='ok'||physical.modelledNotMeasured!==true||
  typeof physical.actorId!=='string'||!physical.actorId||!Array.isArray(keys)||!keys.length||new Set(keys).size!==keys.length||
  keys.some(k=>!Object.hasOwn(KINDS,k)))throw Error('Actual current individual intrinsic physical reference required');
 const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
  baseline=Object.fromEntries(keys.map(k=>[k,physical.modelledBaseline[k]])),
  relative=Object.fromEntries(keys.map(k=>[k,physical.supportedIntrinsicRelative[k]])),
  model=Object.fromEntries(keys.map(k=>[k,physical.modelledIntrinsic[k]])),
  exact=keys.includes('latency')?physical.advancedReference?.latencyPpm??relative.latency*1000:null,
  ref={actorId:physical.actorId,age:physical.condition.age,baseline,relative,model,
   ...(exact!==null?{latencyPpm:exact}:{}),anatomyHash:hash(physical.contributions),modelledNotMeasured:true};
 if(!verifyIntrinsicChannels(ref,physical.actorId,keys))throw Error('Exact original intrinsic physical reference required');
 return ref;
}
function verifyIntrinsicChannels(ref,actorId,keys){
 if(!ref||ref.actorId!==actorId||ref.modelledNotMeasured!==true||!Number.isInteger(ref.age)||ref.age<3||ref.age>120||
  !/^[a-f0-9]{64}$/.test(ref.anatomyHash||'')||!ref.baseline||!ref.relative||!ref.model||
  [ref.baseline,ref.relative,ref.model].some(x=>Object.keys(x).sort().join('|')!==[...keys].sort().join('|'))||
  (keys.includes('latency')?(!Number.isSafeInteger(ref.latencyPpm)||ref.latencyPpm<1||ref.latencyPpm>1000000||
    ref.relative.latency!==Math.ceil(ref.latencyPpm/1000)):ref.latencyPpm!==undefined))return false;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 return keys.every(k=>k==='latency'?ref.baseline[k]?.kind==='elapsed'&&eq(ref.model[k],
  Q.make('elapsed',(Q.validate(ref.baseline[k])*BigInt(ref.latencyPpm)+999999n)/1000000n)):
  eq(ref.model[k],scale(k,ref.baseline[k],ref.relative[k])));
}
function currentTaskBlockers(s,c,conditions=[],minimumStamina=2){
 const blockers=[];
 if(c.status!=='ok')blockers.push('not-currently-able-to-act');
 if(c.stamina<minimumStamina)blockers.push('insufficient-task-stamina');
 if(c.wounds.some(n=>n>0)||conditions.length||c.conditions?.length||require('./combat').penalty(c)>0)
  blockers.push('local-functional-condition-unresolved');
 if(s.battle||s.encounter)blockers.push('active-encounter');
 if(s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  blockers.push('foreign-environment-unresolved');
 return blockers;
}
function boundedForceReadiness(s,c,p,evidence){
 const blockers=currentTaskBlockers(s,c,p.conditions||[]);
 if(!evidence)blockers.push('no-current-structurally-applicable-force-evidence');
 else if(evidence.location!==s.world.location)blockers.push('different-environment-needs-new-support-evidence');
 return {priorDemonstration:evidence?structuredClone(evidence):null,
  bodyAndRecordedSitePermitNewTest:blockers.length===0,blockers,
  currentApparatusAndSupportWitnessRequired:true,newActualCheckRequired:true,
  guaranteedForce:null,noAttackOrMaximumInference:true};
}
function boundedMovementReadiness(s,c,p,evidence){
 const blockers=currentTaskBlockers(s,c,p.conditions||[]);
 if(!evidence)blockers.push('no-current-structurally-applicable-movement-evidence');
 else if(evidence.location!==s.world.location)blockers.push('different-environment-needs-new-support-evidence');
 return {priorDemonstration:evidence?structuredClone(evidence):null,
  bodyAndRecordedSitePermitNewTest:blockers.length===0,blockers,
  currentCourseFootingAndRunoutWitnessRequired:true,newActualCheckRequired:true,
  guaranteedSpeed:null,guaranteedAcceleration:null,noPeakOrBrakingInference:true};
}
function readPlayer(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate physical capability required');
 const phenotype=Character.candidatePhenotype(s),p=s.player,c=s.table?.combatants?.player;
 if(p.humanEvolution?.recognitions!==undefined&&!require('./independent-original-human-evolution').verifyPlayer(s))
  throw Error('Original recognized permanent human anatomy history is invalid');
 if(!c||!Array.isArray(c.wounds)||c.wounds.length!==3||c.wounds.some(n=>!Number.isInteger(n)||n<0)||
  !Number.isInteger(c.stamina)||!Number.isInteger(c.maxStamina)||c.maxStamina<0||c.stamina<0||c.stamina>c.maxStamina||
  c.stamina!==p.stamina||c.maxStamina!==p.maxStamina||
  !Array.isArray(c.boxes)||c.boxes.length!==3||c.boxes.some(n=>!Number.isInteger(n)||n<1)||
  c.wounds.some((n,i)=>n>c.boxes[i])||
  !['ok','dead','dying','incapacitated','knocked_out','fled'].includes(c.status))
  throw Error('Original current canonical condition required');
 const contributions={},ownerProfiles={};
 for(const [system,owner] of Object.entries(OWNERS)){
  const profile=owner().permanent(s);ownerProfiles[system]=profile;
  if(profile.earnedEarlyStructures.length)contributions[system]=profile;
 }
 const systems=Object.keys(contributions);
 const ceiling=envelope(Object.values(contributions).map(x=>x.relativePermille));
 const blockers=[];
 if(systems.length>1)blockers.push('overlapping-structures-require-compatibility');
 // The isolated VIII return fibres supplement local Qi routing only.
 // They neither replace the ordinary musculoskeletal interface nor
 // multiply any passive reference. Reconcile only the exact verified
 // phenotype with an ordinary body or its sole earned Meridian owner;
 // keep every mixed constitution/discipline/form blocker intact.
 const isolatedReturns=s.campaign?.constitutionCatalogueVersion>=8&&
  require('./meridian-thousand-current').anatomyMode(phenotype)==='isolated'&&
  systems.every(k=>k==='meridian');
 // Hollow-Crown changes Mana containment and delivery, not the
 // ordinary load-bearing body. Only isolated verified IX anatomy with
 // no unrelated discipline is reconciled; no extra passive multiplier.
 const isolatedCrown=s.campaign?.constitutionCatalogueVersion>=9&&
  require('./arcane-hollow-crown').eligible(phenotype)&&systems.every(k=>k==='arcane');
 const isolatedTwin=s.campaign?.constitutionCatalogueVersion>=12&&require('./twin-current-maintenance').eligible(phenotype)&&systems.every(k=>k==='meridian');
 if(phenotype.loci.some(x=>x.expression==='expressed')&&!isolatedReturns&&!isolatedCrown&&!isolatedTwin)blockers.push('congenital-anatomy-requires-coupling');
 if((p.origin?.phase??0)>0||p.origin?.stableTraits?.length||p.origin?.candidate)blockers.push('origin-structures-require-coupling');
 // A verified recognition is a description of existing anatomy, not an
 // additional structure. Keep independent mixed/Origin/condition blockers.
 if(((p.humanEvolution?.stage??0)>0&&p.humanEvolution.recognitions===undefined)||p.humanEvolution?.traits?.length)blockers.push('evolved-form-requires-source-reconciliation');
 if(p.partnerIds?.some(id=>(s.beasts?.[id]?.syncStage??0)>=9))blockers.push('joint-evolution-requires-source-reconciliation');
 // No arbitrary inference from wound severity into specific tissue damage.
 // Current source is aggregate wounds; keep exact observed facts and deny
 // full operational projection until the relevant local condition is known.
 const condition={status:c.status,wounds:[...c.wounds],stamina:c.stamina,maxStamina:c.maxStamina,
  age:p.age,conditions:structuredClone(p.conditions||[]),
  canonicalCombatConditions:structuredClone(c.conditions||[]),
  originalWoundPenalty:require('./combat').penalty(c),
  remainingStaminaPermille:c.maxStamina?Math.floor(c.stamina*1000/c.maxStamina):0};
 const foundation=p.capabilityProfile.physicalBaseline;
 // Character.candidatePhenotype already verified the original source and
 // actual age; this is a modelled envelope, NEVER a measurement.
 const baseline=require('./individual-physical-baseline').atAge(foundation.matureReference,p.age<=120?p.age:0);
 const modelledEarlyIntrinsic=baseline&&!blockers.length?Object.fromEntries(Object.entries(baseline).map(([k,v])=>[k,scale(k,v,ceiling[k])])):null;
 // The exact single-source advanced envelope is an individually age-scaled
 // candidate, not a measurement or an assumed mixed-path compatibility.
 const advancedReference=systems.length===1&&systems[0]==='meridian'&&!blockers.length?contributions.meridian.candidateIntrinsicReference??null:null;
 const modelledAdvancedIntrinsic=baseline&&advancedReference?scaleIntrinsic(baseline,advancedReference):null,
  modelledIntrinsic=modelledAdvancedIntrinsic??modelledEarlyIntrinsic;
 // Compatibility for the exact two earned paths on individual tested
 // channels. Unknown other channels remain unknown, not zero or additive.
 const passiveCompatibility=require('./passive-structural-compatibility').readAfterOwners(s,ownerProfiles);
 const onlyPair=systems.length===2&&systems.includes('meridian')&&systems.includes('arcane');
 const supportedPartialRelative=onlyPair&&blockers.every(x=>x==='overlapping-structures-require-compatibility')?
  Object.fromEntries(passiveCompatibility.verifiedChannels.map(k=>[k,ceiling[k]])):{};
 const modelledPartialIntrinsic=baseline?Object.fromEntries(Object.entries(supportedPartialRelative)
  .filter(([k])=>Object.hasOwn(KINDS,k)).map(([k,v])=>[k,scale(k,baseline[k],v)])):{};
 const operationalBlockers=['no-witnessed-absolute-individual-baseline','current-functional-support-unresolved',...blockers];
 if(!baseline)operationalBlockers.push('age-specific-reference-unavailable');
 if(c.status!=='ok')operationalBlockers.push('not-currently-able-to-act');
 if(c.stamina===0)operationalBlockers.push('no-current-stamina');
 const injuryUnresolved=c.wounds.some(n=>n>0)||condition.conditions.length||
  condition.canonicalCombatConditions.length||condition.originalWoundPenalty>0;
 if(injuryUnresolved)operationalBlockers.push('local-functional-condition-unresolved');
 // Only a provisional equal-relative-workload reference. Stamina
 // fraction scales remaining modeled endurance; it does not certify
 // output duration or change burst force, speed, injury or reserve.
 const remainingEnduranceReference=modelledIntrinsic&&c.status==='ok'&&!injuryUnresolved?
  Q.make('elapsed',Q.validate(modelledIntrinsic.endurance)*BigInt(condition.remainingStaminaPermille)/1000n):null;
 const ordinaryTasks=require('./player-bounded-physical-task').read(s);
 const pairForceEvidence=onlyPair&&blockers.every(x=>x==='overlapping-structures-require-compatibility')&&passiveCompatibility.latest.force?.boundedForceEvidence?.age===p.age?passiveCompatibility.latest.force.boundedForceEvidence:null;
 const pairMovementEvidence=onlyPair&&blockers.every(x=>x==='overlapping-structures-require-compatibility')&&passiveCompatibility.latest.speed?.boundedMovementEvidence?.age===p.age?passiveCompatibility.latest.speed.boundedMovementEvidence:null;
 const forceEvidence=pairForceEvidence||(!blockers.length&&ordinaryTasks.latest.force?.age===p.age?ordinaryTasks.latest.force:null);
 const movementEvidence=pairMovementEvidence||(!blockers.length&&ordinaryTasks.latest.movement?.age===p.age?ordinaryTasks.latest.movement:null);
 const mundaneExperience=require('./mundane-physical-experience').read(s);
 const congenital=require('./congenital-capability').readPlayer(s);
 return {version:2,actorId:p.capabilityProfile.grouped.source.actorId,source:'original-early-structural-owners',
  contributions,overlapEnvelopePermille:advancedReference?.relativePermille??ceiling,
  ...(advancedReference?{earlyOverlapEnvelopePermille:ceiling}:{}),
  supportedIntrinsicRelative:!blockers.length?(advancedReference?.relativePermille??ceiling):null,
  unresolvedCompatibility:blockers,condition,
  modelledBaseline:baseline,modelledIntrinsic,modelledEarlyIntrinsic,modelledAdvancedIntrinsic,advancedReference,modelledNotMeasured:true,
  passiveCompatibility,ordinaryTasks,supportedPartialRelative,modelledPartialIntrinsic,
  verifiedFunctionalEvidence:{...(forceEvidence?{force:forceEvidence}:{}),...(movementEvidence?{movement:movementEvidence}:{})},
  boundedForceReadiness:boundedForceReadiness(s,c,p,forceEvidence),
  boundedMovementReadiness:boundedMovementReadiness(s,c,p,movementEvidence),
  congenital,...(isolatedReturns?{constitutionalPhysicalCompatibility:{phenotypeSeal:phenotype.seal,
   mode:'isolated-local-qi-returns',noAdditionalPassivePhysicalMultiplier:true,noUnmappedActiveRouting:true}}:{}),
  ...(isolatedCrown?{constitutionalPhysicalCompatibility:{phenotypeSeal:phenotype.seal,mode:'isolated-external-mana-containment',noAdditionalPassivePhysicalMultiplier:true,noUnmappedActiveRouting:true}}:{}),
  ...(isolatedTwin?{constitutionalPhysicalCompatibility:{phenotypeSeal:phenotype.seal,mode:'isolated-conscious-control-pathways',noAdditionalPassivePhysicalMultiplier:true,noUnmappedActiveRouting:true}}:{}),
  mundaneExperience,remainingEnduranceReference,notAnActualSustainableDuration:true,
  absoluteMeasurements:null,operationalCapabilities:null,operationalBlockers,
  noResourceOrWoundMutation:true,noUniversalStageOrAptitudeMultiplier:true};
}
// Private independent Foundation read: same actual relative calibration,
// no invented date of birth, no legacy combat bonus or player clone.
function readNpc(s,actorId){
 if(s?.mechanicsVersion!==2||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Isolated candidate independent physical source required');
 const w=require('../world/simulation').peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)];
 if(!p||p.actorId!==actorId||!require('../world/emergent-people').verify(w,p)||
  !require('../world/person-mechanical-foundations').verify(w,p)||p.mechanicalFoundation.version!==2)
  throw Error('Original independent biological foundation required');
 const condition=require('./unified').currentNpcWoundCondition(s,actorId);
 if(!condition||!require('./independent-candidate-skills').verifySources(s,p))throw Error('Original independent physical condition and cultivation proof required');
 if(Object.keys(p.originalEarlyDisciplinePreparation||{}).some(k=>!['arcane','soul','body','rift'].includes(k))||
  Object.keys(p.originalFirstPowerMilestones||{}).some(k=>!['soul','body','rift'].includes(k))||p.originalRiftFoldStep||p.originalHumanEvolution||p.practicedDisciplines?.length||p.knownTechniques?.length)
  throw Error('Independent later or additional structures need candidate physiological reconciliation');
 const contribution=require('./independent-physical-projection').meridianAt(p,s.world.minutes);
 const arcane=require('./arcane-early-capability').permanentNpc(s,p);
 const soul=require('./soul-early-capability').permanentNpc(s,p);
 const bodyContribution=require('./body-early-capability').permanentNpc(s,p);
 const rift=require('./rift-early-capability').permanentNpc(s,p);
 const contributions={...(contribution?{meridian:contribution}:{}),...(arcane?{arcane}:{}),...(soul?{soul}:{}),...(bodyContribution?{body:bodyContribution}:{}),...(rift?{rift}:{})};
 const ceiling=envelope(Object.values(contributions).map(x=>x.relativePermille)),body=s.table.combatants[condition.combatantId],
  phenotype=p.mechanicalFoundation.congenitalPhenotype,
  expressed=phenotype.loci.some(x=>x.expression==='expressed');
 if(!require('./independent-riftglass-field-refuge').verify(s,p))throw Error('Unverified independent field Survival proof');
 const earnedSkills=require('./independent-candidate-skills').timeline(p).read();
 const forceTasks=require('./independent-bounded-force').read(s,p,contributions);
 const independentPairEligible=!expressed&&require('./independent-bounded-force').eligiblePair(contributions)===true;
 const functionalEvidence=!expressed&&(Object.keys(contributions).length<=1||independentPairEligible)?{...(forceTasks.latest?{force:forceTasks.latest}:{}),...(forceTasks.latestMovement?{movement:forceTasks.latestMovement}:{})}:{};
 const presence=require('../world/person-presence').resolve(w,actorId,s.world.location,Math.floor(s.world.minutes/1440),s.world.minutes%1440)?.presence;
 const taskBlockers=currentTaskBlockers(s,body);
 if(!presence||presence.hash!==p.shift?.hash||p.status!=='active'||body.npcOrigin.location!==s.world.location)taskBlockers.push('independent-current-presence-unresolved');
 return {version:2,actorId,contributions,earnedSkills,
  overlapEnvelopePermille:ceiling,supportedIntrinsicRelative:expressed||Object.keys(contributions).length>1?null:ceiling,
  matureReference:structuredClone(p.mechanicalFoundation.physicalBaseline.matureReference),
  ageBand:p.ageBand,exactAge:null,modelledBaseline:null,modelledIntrinsic:null,
  absoluteMeasurements:null,operationalCapabilities:null,privateToGM:true,
  physicalTaskConditionBlockers:currentTaskBlockers(s,body),
  verifiedFunctionalEvidence:functionalEvidence,
  functionalTaskReadiness:Object.fromEntries(['force','movement'].map(k=>{
   const b=[...taskBlockers],e=functionalEvidence[k];
   if(!e)b.push('no-current-structurally-applicable-evidence');
   else if(e.location!==s.world.location)b.push('different-environment-needs-new-support-evidence');
   return [k,{bodyAndRecordedSitePermitNewOpportunity:!b.length,blockers:b,
    independentDecisionRequired:true,newActualCheckRequired:true,actualOutputGuaranteed:false}];
  })),
  independentPairEligible,independentForceTasks:forceTasks,
  condition:{status:body.status,wounds:[...body.wounds],stamina:body.stamina,maxStamina:body.maxStamina,
   originalWoundPenalty:require('./combat').penalty(body)},
  noResourceOrWoundMutation:true};
}
module.exports=Object.freeze({CHANNELS,KINDS,envelope,scale,scaleIntrinsic,intrinsicChannels,verifyIntrinsicChannels,currentTaskBlockers,readPlayer,readNpc,
 independentLocalMovement:(s,args)=>require('./independent-local-physical-application').apply(s,args),
 independentLocalMovementHistory:(s,actorId)=>require('./independent-local-physical-application').read(s,actorId),
 independentLocalPhysicalApplication:(s,args)=>require('./independent-local-physical-application').apply(s,args)});
