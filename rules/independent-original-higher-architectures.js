'use strict';
// Witnessed independent extensions of the ORIGINAL Arcane and Soul owners.
// Shared receipt plumbing is not a shared rank ladder. Each owner retains
// separate geometry, prerequisites, check law, resource and injury outcomes.
const Crypto=require('node:crypto'),E=require('../engine'),Core=require('./core'),
 Build=require('./build'),Combat=require('./combat'),Health=require('./unified'),
 World=require('./world'),Early=require('./independent-original-discipline-preparation'),
 Matrix=require('./independent-original-arcane-matrix-three'),
 Lattice=require('./independent-original-soul-lattice-three'),
 Dynamic=require('./arcane-dynamic-architecture'),Arcane=require('./arcane-higher-circles'),
 Soul=require('./soul-higher-architecture'),Law=require('./higher-architecture-shared-original-law'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Lives=require('../world/independent-person-lives'),Presence=require('../world/person-presence'),
 Places=require('../world/lived-places');
const ORIGIN='source-earned-independent-original-higher-architecture-v1',
 NIGHT='source-earned-independent-higher-architecture-night-v1',
 APPLICATION='source-earned-independent-soul-ethical-application-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 prose=(v,a=25)=>typeof v==='string'&&v.trim().length>=a&&v.length<=900;
const keys={arcane:'originalArcaneHigherArchitecture',soul:'originalSoulHigherArchitecture'};
function prior(s,p,system){
 if(system==='arcane'){
  const r=p?.originalArcaneMatrix;
  if(!r?.completed||!Matrix.verify(s,p))return null;
  const win=r.sessions.find(x=>x.source.origin===Matrix.ORIGIN&&x.source.stageAfter===3);
  if(!win)return null;
  return {seal:win.seal,energy:r.manaRemaining,capacity:require('./arcane-hollow-crown').npcCapacity(s,p,3),
   stability:r.coreStability,history:r.sessions,stage:3};
 }
 if(system==='soul'){
  const r=p?.originalSoulLatticeThree;
  if(!r?.formed||!Lattice.verify(s,p))return null;
  const win=r.sessions.find(x=>x.seal===r.originalFormationSourceHash);
  if(!win)return null;
  return {seal:win.seal,energy:r.reserveRemaining,capacity:r.maxReserve,
   stability:r.soulStability,history:r.sessions,stage:3};
 }
 return null;
}
const endOf=q=>q.completedMinute??q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
const H=require('./independent-later-reserve-handoff');
function seed(s,p,system,base,minute){const r=system==='arcane'?p.originalArcaneMatrix:p.originalSoulLatticeThree;
 if(!r?.candidateHandoff||!int(minute,0,s.world.minutes)||base.history.some(x=>!int(endOf(x.source),0,minute)))return null;
 return {origin:'candidate-independent-frozen-third-architecture-v1',actorId:p.actorId,system,minute,formationSeal:base.seal,predecessorSeal:hash(r),energy:base.energy,capacity:base.capacity,stability:base.stability,noSecondReserve:true};}
function correction(s,p,system,stage,points,check,record=null,witness=null){
 if(system==='soul'&&record?.identity){const R=require('./capability-response'),score=R.profile(s,'soulThread',p.actorId).score;
  return Identity.response(stage,record.identity,witness,check,score,R.correction);}
 if(system==='arcane'&&record?.architecture){const score=require('./capability-response').profile(s,Depth.aptitude(stage,witness.architectureComponent),p.actorId).score;
  return Depth.correction(stage,record.architecture,witness,check,score,require('./meridian-web-capability').response);}const kind=system==='soul'?'soulThread':stage===6?'tissue':'concurrentMana';
 const score=require('./capability-response').profile(s,kind,p.actorId).score;
 return require('./meridian-web-capability').response(Math.round(points*1000),6,check,score);}
const Depth=require('./arcane-architecture-depth'),Identity=require('./soul-identity-depth');
const skillName=system=>system==='arcane'?'arcana':'cultivation';
function owner(system,stage){return system==='soul'?Soul:stage===4?Dynamic:Arcane;}
function operation(system,stage,origin){
 const o=owner(system,stage);
 return origin===o.MAP?'map':origin===o.PRACTICE?'practice':
  origin===o.REPAIR?'repair':origin===(o.BREAKTHROUGH||o.TEST)?'form':null;
}
// Advanced formations must use the same established sources as the player.
// The accepted map's source is reused for every subsequent operation.
function advancedArcaneSource(s,p,state,q,history){
 if(![6,7,8,9].includes(q.stage))return true;
 try{
  const source=x=>{if(x.stage===6&&x.architectureExercise?.protocol==='source-earned-personal-sixth-research-v1')return x.architectureExercise.access.anatomy;if(x.stage===7&&x.architectureExercise?.protocol==='source-earned-local-seventh-research-v1')return x.architectureExercise.access.layer;if(x.stage===8&&x.architectureExercise?.protocol==='source-earned-local-eighth-research-v1')return x.architectureExercise.access.law;if(x.stage===9&&x.architectureExercise?.protocol==='source-earned-local-ninth-research-v1')return x.architectureExercise.access.network;const d=x.witness.details;return x.stage===6?require('./independent-arcane-tissue-source').proof(s,p,d,x.minute):x.stage===7?Arcane.astralProof(s,d,x.minute,p.actorId):x.stage===8?Arcane.lawProof(s,d,x.minute,x.site,d.lawRef):Arcane.networkProof(s,d,x.minute,x.site);};
  const d=q.witness.details,proof=source(q);
  if(d.priorFormationSeal!==state.predecessor)return false;
  if(q.kind==='map')return true;
  const map=history.find(x=>x.seal===state.stages[q.stage]?.mapSeal);
  return !!map&&map.source.site===q.site&&eq(proof,source(map.source));
 }catch{return false;}
}
function witnessValid(s,p,q){
 const w=q.witness,d=w?.details,system=q.system,stage=q.stage,
  kind=q.kind,site=Places.location(s,q.site);
 if(!site||w?.type!=='story'||typeof w.text!=='string'||!w.text.trim()||
  w.day!==q.day+1||w.time!==E.clock({world:{minutes:q.minute}})||
  d?.actorId!==p.actorId||d.location!==q.site||
  (system==='arcane'?d.circle!==stage:d.phase!==stage)||
  operation(system,stage,d.origin)!==kind)return false;
 if(system==='arcane'&&stage===4){
  if(kind==='map')return d.existingChannels===3&&prose(d.design,30)&&
   ['channelInteraction','interference','safety','observedChannelResponse','knownCountertest'].every(k=>prose(d[k]));
  if(kind==='practice')return prose(d.channelTest,20)&&prose(d.failureLimit,20);
  if(kind==='repair')return prose(d.actualDamage)&&prose(d.method);
  return kind==='form'&&prose(d.changedDuringCasting)&&prose(d.interferenceCounter);
 }
 if(system==='arcane'){
  const sp=Arcane.SPEC[stage];if(!sp)return false;
  if(kind==='map'){
   if(d.kind!==sp.kind||d.existingChannels!==Build.arcaneProfile(stage-1).channels||
    !prose(d.design,30)||!['channelModel','interference','safety'].every(k=>prose(d[k]))||
    ![...sp.sourceFields,'countertest'].every(k=>prose(d[k],24)))return false;
   if(stage===8){
    try{const law=Arcane.originalLaw(s,d.lawRef);return !!law&&d.lawSeal===law.seal&&q.lawHash===hash(law);}
    catch{return false;}
   }
   return d.lawRef===undefined&&q.lawHash===null;
  }
  if(kind==='practice')return prose(d.measuredResponse,24)&&prose(d.resistance,24);
  if(kind==='repair')return prose(d.examinedFailure,24)&&prose(d.restorativeGeometry,24);
  return kind==='form'&&prose(d.independentCountertest,24)&&prose(d.limitObserved,24);
 }
 const sp=Soul.SPEC[stage];if(!sp)return false;
 if(kind==='map')return d.kind===sp.kind&&prose(d.design,28)&&
  ['identityBoundary','ethicalLimit','interference','repairMethod',...sp.sources,'countertest'].every(k=>prose(d[k]))&&
  (stage!==4||d.nonSentient===true)&&(stage!==6||int(d.measuredRangeMetres,1,100000))&&
  (stage!==7||prose(d.selfMaintenance));
 if(kind==='practice')return prose(d.observedResponse)&&prose(d.independentBoundary);
 if(kind==='repair')return prose(d.diagnosis)&&prose(d.recoveryMethod);
 return kind==='form'&&['actualFunction','failureLimit','identityPreservation'].every(k=>prose(d[k]));
}
function mode(p,system,stage,kind,minutes,stability,rank=0){
 if(kind==='map')return {dc:null,energy:0,stamina:0,modifier:0};
 const a=p.mechanicalFoundation.baselineAttributes;
 return system==='arcane'?(stage===4?Law.arcaneFourth(kind,minutes,a.int,rank,stability):
  Law.arcaneHigher(Arcane.SPEC[stage],kind,minutes,a.int,rank,stability)):
  Law.soulHigher(Soul.SPEC[stage],kind,minutes,a.wis,rank,stability);
}
const checkRecord=Core.compactCheckRecord;
// A genuinely earned Matrix and repeated successful regulation provide
// the basis for an individual internal Fourth Circle research plan. The
// plan is a prescribed test, never a fabricated witnessed observation.
function fourthResearch(s,p,state,minute){
 if(state.stage!==3)return null;
 const Control=require('./independent-arcane-structural-control'),
  scope=Control.earlyScopes(p,3,minute).find(x=>x.application==='matrix'),
  m=scope&&Control.allProfiles(p,[],minute).find(x=>eq(x.scope,scope));
 if(!m||m.degree<3||!m.sourceSeals?.length)return null;
 const r=state.stages[4],architectureScope={channels:3,patternId:'dynamic-'+hash({actorId:p.actorId,formationSeal:scope.formationSeal,geometry:scope.architectureScope}).slice(0,32)};
 if(r&&!eq(r.architecture?.scope,architectureScope))return null;
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,4,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[4].components).find(k=>r.architecture.components[k]<Depth.SPEC[4].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-internal-fourth-research-v1',kind,architectureScope,
  matrixFormationSeal:scope.formationSeal,matrixMasterySeals:[...m.sourceSeals],
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[4].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// Each Fifth Circle research day needs its own dated, measured, authorised local survey.
function fifthResearch(s,p,state,q,history){
 if(state.stage!==4)return null;
 if(!p.originalArcaneFieldOpportunities?.length&&!s.table?.realm?.arcaneFieldResearchStations?.length)return null;
 const access=require('./independent-arcane-field-opportunities').at(s,p,q);
 if(!access)return null;
 const Control=require('./independent-arcane-structural-control'),formation=history.find(x=>x.seal===state.stages[4]?.formationSeal),
  m=formation&&Control.allProfiles(p,history,q.minute).find(x=>x.scope.application==='dynamic'&&x.scope.formationSeal===formation.seal&&x.degree>=3);
 if(!m)return null;
 const r=state.stages[5],architectureScope={channels:Build.arcaneProfile(4).channels,radiusMetres:access.radiusMetres};
 if(r&&(!eq(r.architecture?.scope,architectureScope)||history.find(x=>x.seal===r.mapSeal)?.source.site!==q.site))return null;
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,5,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[5].components).find(k=>r.architecture.components[k]<Depth.SPEC[5].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-authorised-fifth-research-v1',kind,architectureScope,
  dynamicFormationSeal:formation.seal,dynamicMasterySeals:[...m.sourceSeals],access,
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[5].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// A compatible, actually examined individual tissue and repeatable Field
// regulation are necessary. Never infer tissue compatibility from rank.
function sixthResearch(s,p,state,q,history){
 if(state.stage!==5||!p.originalArcaneTissueOpportunities?.length&&!s.table?.realm?.arcanePersonalClinicalResearch?.length)return null;
 const access=require('./independent-arcane-tissue-opportunities').at(s,p,q);
 if(!access)return null;
 const formation=history.find(x=>x.seal===state.stages[5]?.formationSeal),
  m=formation&&require('./independent-arcane-structural-control').allProfiles(p,history,q.minute).find(x=>x.scope.application==='field'&&x.scope.formationSeal===formation.seal&&x.degree>=3);
 if(!m)return null;
 const r=state.stages[6],architectureScope={channels:Build.arcaneProfile(5).channels,tissueId:access.anatomy.tissueKey.replace(/:/g,'-')};
 if(r){
  const map=history.find(x=>x.seal===r.mapSeal)?.source;
  if(!map||!eq(r.architecture?.scope,architectureScope)||map.site!==q.site||
   !eq(map.architectureExercise?.access?.anatomy,access.anatomy))return null;
 }
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,6,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[6].components).find(k=>r.architecture.components[k]<Depth.SPEC[6].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-personal-sixth-research-v1',kind,architectureScope,
  fieldFormationSeal:formation.seal,fieldMasterySeals:[...m.sourceSeals],access,
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[6].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// Genuine local observation of the same established layer and self identity.
// Prior living regulation is capability evidence, not a right to transit.
function seventhResearch(s,p,state,q,history){
 if(state.stage!==6||!p.originalArcaneAstralOpportunities?.length&&!s.table?.realm?.arcaneAstralResearchReferences?.length)return null;
 const access=require('./independent-arcane-astral-opportunities').at(s,p,q);
 if(!access)return null;
 const formation=history.find(x=>x.seal===state.stages[6]?.formationSeal),
  m=formation&&require('./independent-arcane-structural-control').allProfiles(p,history,q.minute).find(x=>x.scope.application==='living'&&x.scope.formationSeal===formation.seal&&x.degree>=3);
 if(!m)return null;
 const r=state.stages[7],architectureScope={channels:Build.arcaneProfile(6).channels,layerId:access.layer.layerId};
 if(r){
  const map=history.find(x=>x.seal===r.mapSeal)?.source;
  if(!map||!eq(r.architecture?.scope,architectureScope)||map.site!==q.site||
   !eq(map.architectureExercise?.access?.layer,access.layer))return null;
 }
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,7,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[7].components).find(k=>r.architecture.components[k]<Depth.SPEC[7].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-local-seventh-research-v1',kind,architectureScope,
  livingFormationSeal:formation.seal,livingMasterySeals:[...m.sourceSeals],access,
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[7].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// A genuine connected Astral regulation record, not disconnected
// rehearsal, is the candidate prerequisite for local Law research.
function eighthResearch(s,p,state,q,history){
 if(state.stage!==7||!p.originalArcaneLawOpportunities?.length&&!s.table?.realm?.arcaneLawResearchReferences?.length)return null;
 const access=require('./independent-arcane-law-opportunities').at(s,p,q);
 if(!access)return null;
 const formation=history.find(x=>x.seal===state.stages[7]?.formationSeal),
  m=formation&&require('./independent-arcane-structural-control').allProfiles(p,history,q.minute).find(x=>x.scope.application==='astral'&&!x.scope.isolatedRehearsal&&x.scope.formationSeal===formation.seal&&x.degree>=3);
 if(!m)return null;
 const r=state.stages[8],architectureScope={channels:Build.arcaneProfile(7).channels,lawScopeId:access.law.lawScopeId};
 if(r){
  const map=history.find(x=>x.seal===r.mapSeal)?.source;
  if(!map||!eq(r.architecture?.scope,architectureScope)||map.site!==q.site||
   !eq(map.architectureExercise?.access?.law,access.law))return null;
 }
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,8,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[8].components).find(k=>r.architecture.components[k]<Depth.SPEC[8].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-local-eighth-research-v1',kind,architectureScope,
  astralFormationSeal:formation.seal,astralMasterySeals:[...m.sourceSeals],access,
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[8].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// World Circuit is a bounded interface to an existing local network.
// Connected Law control, not isolated rehearsal, establishes repeatability.
function ninthResearch(s,p,state,q,history){
 if(state.stage!==8||!p.originalArcaneNetworkOpportunities?.length&&!s.table?.realm?.arcaneNetworkResearchReferences?.length)return null;
 const access=require('./independent-arcane-network-opportunities').at(s,p,q);
 if(!access)return null;
 const formation=history.find(x=>x.seal===state.stages[8]?.formationSeal),
  m=formation&&require('./independent-arcane-structural-control').allProfiles(p,history,q.minute).find(x=>x.scope.application==='law'&&!x.scope.isolatedRehearsal&&x.scope.formationSeal===formation.seal&&x.degree>=3);
 if(!m)return null;
 const r=state.stages[9],architectureScope={channels:Build.arcaneProfile(8).channels,networkId:access.network.networkId};
 if(r){
  const map=history.find(x=>x.seal===r.mapSeal)?.source;
  if(!map||!eq(r.architecture?.scope,architectureScope)||map.site!==q.site||
   !eq(map.architectureExercise?.access?.network,access.network))return null;
 }
 const kind=!r?'map':r.strain>2?'repair':r.points===6?'form':'practice';
 if(!eligible('arcane',state,9,kind))return null;
 const component=kind==='practice'?Object.keys(Depth.SPEC[9].components).find(k=>r.architecture.components[k]<Depth.SPEC[9].components[k]):null;
 if(kind==='practice'&&!component)return null;
 return {protocol:'source-earned-local-ninth-research-v1',kind,architectureScope,
  lawFormationSeal:formation.seal,lawMasterySeals:[...m.sourceSeals],access,
  ...(component?{architectureComponent:component}:{}),
  ...(kind==='form'?{confirmedComponents:Object.keys(Depth.SPEC[9].components)}:{}),
  noWitnessOrExternalEffect:true};
}
// Internal work is a proposed operation, not a synthetic story witness.
// Forge needs an actual previously mapped non-sentient compatible matrix.
// Domain still needs real external resistance and an actual final countertest.
// Sanctuary and Living Architecture can start from the verified own pattern.
function privateSoulPlan(p,state,q,history){
 const stage=q.stage,sp=Identity.SPEC[stage],r=state.stages[stage];
 if(!sp||stage!==state.stage+1)return null;
 const priorForm=stage>4?history.find(x=>x.seal===state.predecessor&&x.source.kind==='form'&&x.source.accepted&&x.source.check?.success):null;
 if(stage>4&&(!priorForm||!Identity.ready(stage-1,priorForm.source.after?.identity)))return null;
 const map=r&&history.find(x=>x.seal===r.mapSeal&&x.source.kind==='map'&&x.source.accepted);
 if(r&&!map)return null;
 if([4,6].includes(stage)&&(!map||map.source.site!==q.site||map.source.witness?.details?.noOtherIdentityAccess!==true))return null;
 if(stage===4&&(map.source.witness.details.nonSentient!==true||!prose(map.source.witness.details.nonSentientMatrix)||!prose(map.source.witness.details.vesselCompatibility)))return null;
 if(stage===6&&(!prose(map.source.witness.details.independentResistance)||!int(map.source.witness.details.measuredRangeMetres,1,100000)))return null;
 const identityScope=r?.identity?.scope??{selfOrigin:p.originHash,[sp.scope]:'self-'+hash({actorId:p.actorId,predecessor:state.predecessor,stage}).slice(0,32)};
 const kind=!r?'map':r.strain>2?'repair':Identity.ready(stage,r.identity)?'form':'practice';
 if(!eligible('soul',state,stage,kind))return null;
 const identityOperation=kind==='practice'?sp.steps[r.identity.completed.length]:null;
 // No imaginary fresh field resistance or independent formation observer.
 if(stage===6&&(kind==='form'||identityOperation==='contestedResistance'))return null;
 return {protocol:'source-owned-private-soul-identity-operation-v1',kind,identityScope:structuredClone(identityScope),
  predecessorSeal:state.predecessor,mapSeal:map?.seal??null,priorOwnPatternSeal:priorForm?.seal??null,
  ...(identityOperation?{identityOperation}:{}),...(kind==='form'?{confirmedOperations:[...sp.steps]}:{}),
  noOtherIdentityAccess:true,noWitnessOrExternalEffect:true};
}
function privateResearchPlan(s,p,state,q,history){
 if(q.system==='soul')return privateSoulPlan(p,state,q,history);
 return q.stage===4?fourthResearch(s,p,state,q.minute):q.stage===5?fifthResearch(s,p,state,q,history):q.stage===6?sixthResearch(s,p,state,q,history):q.stage===7?seventhResearch(s,p,state,q,history):q.stage===8?eighthResearch(s,p,state,q,history):q.stage===9?ninthResearch(s,p,state,q,history):null;
}
function privateResearchEvidence(s,p,state,q,Offscreen,history){
 return s.mechanicsVersion===2&&(q.system==='arcane'?[4,5,6,7,8,9].includes(q.stage):q.system==='soul'&&[4,5,6,7].includes(q.stage))&&q.witness===undefined&&q.lawHash===null&&
 q.minute===q.day*1440+600&&s.world.minutes>=(q.day+1)*1440&&
 q.offscreenOpportunity?.privatePhysicalSite===q.site&&eq(q.offscreenOpportunity.originalShiftProof,q.shift)&&
 q.originalSceneHash===hash(q.offscreenOpportunity)&&q.witnessHash===q.originalSceneHash&&
 Offscreen.verifyEvidence(s,p,q)===true&&eq(privateResearchPlan(s,p,state,q,history),q.architectureExercise)&&
 q.kind===q.architectureExercise?.kind&&q.plannedMinutes===({map:0,practice:60,repair:60,form:90}[q.kind]);
}
function eligible(system,state,stage,kind){
 if(stage!==state.stage+1||stage>(system==='arcane'?9:7))return false;
 const r=state.stages[stage],limit=system==='soul'?40:stage===4?45:35;
 if(state.stability<limit&&(kind!=='repair'||system==='arcane'&&stage===4))return false;
 if(kind==='map')return !r;
 if(!r)return false;
 if(kind==='practice')return (r.identity?!Identity.ready(stage,r.identity):r.points<6)&&r.strain<5;
 if(kind==='repair')return r.strain>0;
 return kind==='form'&&(r.identity?Identity.ready(stage,r.identity):r.points===6)&&r.strain<=2;
}
function snapshot(state,stage){const r=state.stages[stage];return {
 stage:state.stage,energy:state.energy,capacity:state.capacity,stability:state.stability,
 points:r?.points??null,strain:r?.strain??null,...(r?.architecture?{architecture:structuredClone(r.architecture)}:{}),...(r?.identity?{identity:structuredClone(r.identity)}:{})};}
function advanceState(s,p,system,state,q,check,seal){
 if(!q.accepted)return false;
 if(q.kind==='map'){state.stages[q.stage]={points:0,strain:0,mapSeal:seal,formationSeal:null,...(system==='arcane'&&q.candidateSkillRank!==undefined?{architecture:Depth.initial(q.stage,q.witness?.details??q.architectureExercise,Build.arcaneProfile(q.stage-1).channels)}:{}),...(system==='soul'&&q.candidateSkillRank!==undefined?{identity:Identity.initial(q.stage,q.witness?.details??q.architectureExercise,p)}:{})};return false;}
 const r=state.stages[q.stage],sp=mode(p,system,q.stage,q.kind,q.plannedMinutes,state.stability,q.candidateSkillRank??0);
 state.energy-=sp.energy;
 const changed=system==='arcane'?Law.arcaneState(q.stage,q.kind,r.points,r.strain,state.stability,check):
  Law.soulState(q.kind,r.points,r.strain,state.stability,check);
 r.points=q.candidateResponse?(r.architecture?Depth.apply(r.architecture,q.candidateResponse):r.identity?Identity.apply(q.stage,r.identity,q.candidateResponse):q.candidateResponse.next/1000):changed.points;r.strain=changed.strain;state.stability=changed.stability;
 if(q.kind==='form'&&check.success){
  state.stage=q.stage;r.formationSeal=seal;state.predecessor=seal;
  const cap=system==='arcane'?require('./arcane-hollow-crown').npcCapacity(s,p,q.stage):
   Build.soulProfile(q.stage,{will:Math.floor((p.mechanicalFoundation.baselineAttributes.wis-10)/2)}).soulReserve;
  state.capacity=Math.max(state.capacity,cap);
 }
 return changed.wound;
}
// Applications live in the same existing higher Soul journal, so their
// actual reserve and stability are inherited by later formation and rest.
function applicationKind(origin){
 const A=require('./soul-ethical-applications');
 return origin===A.HEAL?'healing':origin===A.MEMORY?'imprint':
  origin===A.FIELD?'pulse':origin===A.REVOKE?'revoke':null;
}
const ApplicationMastery=require('./independent-soul-body-application-mastery');
const PERCEPTION='gm-witnessed-independent-own-soul-perception-v1';
// Actual Phase III+ self sensing retains the verified Threading support.
// No new art, foreign signature, advancement points or additional reserve.
// Only the native own-pattern application is supported here. Other
// individuals' perceptions, imprints and repair need their own sources.
function perceptionComposition(q,history,learned){
 const d=q.witness?.details,request=d?.precisionComposition;
 if(q.perceptionProtocol===4){
  if(!q.offscreenOpportunity||q.witness!==undefined||learned||!q.manuscriptGuidance)return false;
  const prior=history.findLast(x=>x.source.origin===APPLICATION&&x.source.kind==='perception'&&x.source.ownPatternObserved===true&&
   (x.source.offscreenOpportunity?(x.source.day+1)*1440:x.source.minute+x.source.actualMinutes)<=q.minute);
  return prior?{mode:'develop',sourceSeal:prior.seal,properties:{scope:'self',precision:true}}:false;
 }
 if(q.perceptionProtocol===3){
  if(!q.offscreenOpportunity||q.witness!==undefined||!int(q.rngBefore,1,4294967295)||q.rngBefore%3!==0)return false;
  const properties={scope:'self',precision:true};
  if(learned)return learned.learnedAtMinute<=q.minute&&eq(learned.composition,properties)?{mode:'use',sourceSeal:learned.originalSourceHash,properties}:false;
  const prior=history.findLast(x=>x.source.origin===APPLICATION&&x.source.kind==='perception'&&x.source.ownPatternObserved===true&&
   (x.source.offscreenOpportunity?(x.source.day+1)*1440:x.source.minute+x.source.actualMinutes)<=q.minute);
  return prior?{mode:'develop',sourceSeal:prior.seal,properties}:false;
 }
 if(request===undefined)return null;
 if(q.offscreenOpportunity!==undefined||!request||Object.keys(request).sort().join('|')!=='mode|properties|sourceSeal'||
  !['develop','use'].includes(request.mode)||typeof request.sourceSeal!=='string')return false;
 let law;try{law=require('./first-stage-senses').soulPrecisionComposition(request.properties);}catch{return false;}
 if(law.properties.scope!=='self'||!law.properties.precision)return false;
 if(request.mode==='develop'){
  if(learned||!history.some(x=>x.seal===request.sourceSeal&&x.source.origin===APPLICATION&&x.source.kind==='perception'&&x.source.ownPatternObserved===true&&
   (x.source.offscreenOpportunity?(x.source.day+1)*1440:x.source.minute+x.source.actualMinutes)<=q.minute)||
   !prose(d.actualModification)||!prose(d.actualCountertest)||!prose(d.actualFailureLimit))return false;
 }else if(!learned||learned.originalSourceHash!==request.sourceSeal||learned.learnedAtMinute>q.minute||!eq(learned.composition,law.properties))return false;
 return {mode:request.mode,sourceSeal:request.sourceSeal,properties:law.properties};
}
function perceptionSpec(p,rank,composition=null,learning=0){
 const Sense=require('./first-stage-senses'),own=Sense.ownSoulPerceptionSpec(p.mechanicalFoundation.baselineAttributes.wis,rank,true,p.mechanicalFoundation.congenitalPhenotype),
  law=composition?Sense.soulPrecisionComposition(composition.properties):null;
 return {dc:composition?.mode==='develop'?Math.max(own.dc,law.baseDC):own.dc,
  modifier:own.modifier+(composition?.mode==='use'?law.modifierDelta:0)+learning,reserve:own.reserveCost+(law?.extraEnergy??0),stamina:law?.extraStamina??0,minutes:own.minutes};
}
function perceptionEvidence(s,p,state,q){
 if(s.mechanicsVersion!==2||state.stage<3||q.kind!=='perception'||![1,2,3,4].includes(q.perceptionProtocol)||
  q.phase!==state.stage||q.formationSeal!==state.predecessor||q.plannedMinutes!==6||
  q.noOtherIdentityAccess!==true||q.skillBefore!==undefined||q.skillAfter!==undefined||
  !int(q.candidateSkillRank,0,5)||!Places.location(s,q.site))return false;
 if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+q.actualMinutes))return false;
 if(q.offscreenOpportunity!==undefined){
  return q.witness===undefined&&q.minute===q.day*1440+600&&s.world.minutes>=(q.day+1)*1440&&
   q.offscreenOpportunity.privatePhysicalSite===q.site&&eq(q.shift,q.offscreenOpportunity.originalShiftProof)&&
   q.originalSceneHash===hash(q.offscreenOpportunity)&&q.witnessHash===q.originalSceneHash&&
   require('../world/independent-original-power-days').verifyEvidence(s,p,q)===true;
 }
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&prose(w.text,16)&&w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===PERCEPTION&&d.actorId===p.actorId&&d.location===q.site&&d.formationSeal===state.predecessor&&
  d.selfOnly===true&&d.noOtherIdentityAccess===true&&q.witnessHash===hash(w);
}
function perceptionCheck(roll,sp){return Core.resolvedCheck(roll,sp.modifier,sp.dc,false);}
function perceptionRow(s,p,state,q){
 const sp=perceptionSpec(p,q.candidateSkillRank,q.precisionComposition,(q.techniqueAptitude?.modifier??0)+(q.manuscriptGuidance?.bonus??0)),rng={rngState:p.rngState},chance=Early.chance(p),choice=Core.die(rng,100),accepted=choice<=chance,
  check=accepted?perceptionCheck(Core.die(rng,20),sp):null;
 return {...q,rngBefore:p.rngState,rngAfter:rng.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,accepted,check,
  actualMinutes:accepted?sp.minutes:5,energyBefore:state.energy,energyAfter:state.energy-(accepted?sp.reserve:0),
  stabilityBefore:state.stability,stabilityAfter:state.stability,staminaBefore:q.staminaBefore,staminaAfter:q.staminaBefore-(accepted?sp.stamina:0),
  ownPatternObserved:!!check?.success};
}

function applicationPlan(s,p,state,q,history){
 const A=require('./soul-ethical-applications'),d=q.witness?.details,kind=q.kind,
  phase={healing:4,imprint:5,revoke:5,pulse:6}[kind];
 if(!phase||state.stage<phase||applicationKind(d?.origin)!==kind||
  q.witness.type!=='story'||!prose(q.witness.text,16)||
  d.actorId!==p.actorId||d.location!==q.site||
  q.witness.day!==q.day+1||q.witness.time!==E.clock({world:{minutes:q.minute}})||
  !int(q.plannedMinutes,kind==='pulse'?5:kind==='revoke'?5:15,kind==='pulse'?60:kind==='revoke'?5:480))return null;
 if(kind==='healing'&&(state.stability>=100||d.injuryBefore!==state.stability||
  !prose(d.observedInjury,24)||!prose(d.treatmentLimit,24)))return null;
 if(kind==='imprint'||kind==='revoke'){
  if(typeof q.imprintId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(q.imprintId))return null;
  const prior=history.find(x=>x.source.origin===APPLICATION&&x.source.kind==='imprint'&&x.source.imprintId===q.imprintId&&x.source.accepted);
  if(kind==='imprint'){
   if(prior||q.memory?.type!=='story'||q.memory.details?.actorId!==p.actorId||
    q.memoryHash!==hash(q.memory)||d.memoryHash!==q.memoryHash||d.personallyWitnessed!==true||
    !prose(d.selfConsent,24)||!prose(d.privacyBoundary,24)||!prose(q.summary,15)||q.summary.length>350)return null;
  }else if(!prior?.source.check?.success||q.originalImprintSeal!==prior.seal||
   history.some(x=>x.source.origin===APPLICATION&&x.source.kind==='revoke'&&x.source.imprintId===q.imprintId&&x.source.accepted)||
   d.imprintId!==q.imprintId||s.mechanicsVersion===2&&d.voluntarySelfWithdrawal!==true)return null;
 }
 if(kind==='pulse'){
  const map=history.find(x=>x.seal===state.stages[6]?.mapSeal),
   radius=map?.source.witness?.details?.measuredRangeMetres;
  if(!int(radius,1,100000)||!int(q.radius,1,radius)||d.radiusMetres!==q.radius||
   !prose(d.independentCounter,24)||!prose(d.personalBoundary,24))return null;
 }
 if(s.mechanicsVersion===2){
  const formation=state.stages[phase],form=history.find(x=>x.seal===formation?.formationSeal);
  if(!form?.source.check?.success||!formation.identity?.scope||
   q.formationSeal!==form.seal||!eq(q.identityScope,formation.identity.scope)||
   d.formationSeal!==q.formationSeal||!eq(d.identityScope,q.identityScope)||
   d.noOtherIdentityAccess!==true||d.noExternalSoulPower!==true||
   !int(q.candidateSkillRank,0,100))return null;
 }
 const sp=A.applicationSpec(kind,q.plannedMinutes,q.radius,p.mechanicalFoundation.baselineAttributes.wis,q.candidateSkillRank??0,s.mechanicsVersion===2?p.mechanicalFoundation.congenitalPhenotype:null);
 if(q.masteryProtocol!==undefined){
  if(s.mechanicsVersion!==2||kind!=='pulse'||![1,2,3].includes(q.masteryProtocol)||q.masteryProtocol===3&&ApplicationMastery.protocol(q.witness)!==3)return null;
  if(ApplicationMastery.variation(q,'soul')===false)return null;
  const variant=q.masteryProtocol===3?ApplicationMastery.resolveVariant(history,q,'soul'):q.masteryProtocol===2?ApplicationMastery.soulAdaptation(history,q):undefined;
  if(q.masteryProtocol>1&&!variant)return null;
  const control=variant?null:ApplicationMastery.soulControl(history,q);
  return {...sp,dc:sp.dc-(control?.controlDC??0)+(variant?.coordinationDC??0),masteryControl:control,adaptationResolution:variant};
 }
 return sp;
}
function applyApplication(state,q,sp,check,p){
 if(!q.accepted)return;
 state.energy-=sp.reserve;
 if(q.kind==='healing')state.stability=require('./soul-ethical-applications').stabilized(state.stability,check,require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,4)?p.mechanicalFoundation.congenitalPhenotype:null);
}
function replay(s,p,system,base,through=null){
 const r=p?.[keys[system]],body=s.table?.combatants?.['npc_'+p?.id];
 if(through!==null&&(s.mechanicsVersion!==2||typeof through!=='string'||
  !r?.sessions?.some(x=>x.seal===through&&(system==='arcane'&&x.source?.origin==='source-earned-independent-original-basic-arcane-study-v1'&&x.source.learned===true||
   system==='soul'&&x.source?.origin===APPLICATION&&x.source.kind==='perception'&&x.source.precisionComposition?.mode==='develop'&&x.source.ownPatternObserved===true))))return null;
 if(!base||!body?.npcOrigin?.seal)return null;
 const state={stage:base.stage,energy:base.energy,capacity:base.capacity,
  stability:base.stability,predecessor:base.seal,stages:{},lastDay:-1,lastEnd:endOf(base.history.at(-1).source)};
 if(!int(state.lastEnd)||state.energy>state.capacity)return null;
 if(r===undefined)return state;
 const candidate=s.mechanicsVersion===2,root=candidate?seed(s,p,system,base,r.candidateHandoff?.minute):null;
 if(candidate?(!root||!eq(root,r.candidateHandoff)||r.sessions?.[0]?.source.minute!==root.minute):r.candidateHandoff!==undefined)return null;
 let timeline=null;try{if(candidate)timeline=require('./independent-candidate-skills').timeline(p);}catch{return null;}
 if(candidate)state.lastEnd=root.minute;
 const restDays=new Set();
 if(r?.origin!==ORIGIN||r.system!==system||r.priorSeal!==base.seal||
  !Array.isArray(r.sessions)||!r.sessions.length||r.sessions.length>960)return null;
 const used=new Set(),nights=new Set(base.history.filter(x=>x.source.originalNightSourceHash).map(x=>x.source.originalNightSourceHash));
 const Offscreen=require('../world/independent-original-power-days'),
  Study=require('./independent-original-basic-techniques'),studies=system==='arcane'?Study.rows(p,'matrix'):[];
 const history=[];
 for(const row of r.sessions){
  const q=row?.source,External=require('./independent-arcane-external-mana');
  if(candidate&&q?.origin===H.NIGHT){if(row.seal!==hash(q)||!H.validNight(s,p,system,q,state.lastEnd,restDays,state.energy,state.capacity,system==='arcane'?12:3))return null;
   state.energy=q.after;state.lastEnd=q.completedMinute;continue;}
  if(candidate&&q?.origin==='candidate-independent-arcane-structural-control-v1'){
   const Control=require('./independent-arcane-structural-control');
   if(system!=='arcane'||row.seal!==hash(q)||q.system!==system||q.kind!=='control'||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
    q.combatSeal!==body.npcOrigin.seal||!int(q.minute,state.lastEnd,s.world.minutes)||q.started!==q.minute||
    q.day!==Math.floor(q.minute/1440)||!int(q.day,state.lastDay+1)||q.minute%1440<480||q.minute%1440+15>1080||
    !Places.location(s,q.site)||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
    q.witnessHash!==hash(q.witness??q.offscreenOpportunity)||used.has(q.witnessHash)||!int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
    !eq(q.woundsBefore,[0,0,0])||!eq(q.woundsAfter,q.woundsBefore)||
    !Control.replay(s,p,state,q,history,timeline.before('arcana',q.minute),Early.chance({personality:q.personality,fatigue:q.fatigue}))||
    q.completedMinute>s.world.minutes)return null;
   state.lastDay=q.day;state.lastEnd=q.completedMinute;used.add(q.witnessHash);history.push(row);continue;
  }
  if(candidate&&q?.origin!==ORIGIN&&!(system==='soul'&&q?.origin===APPLICATION)&&!(system==='arcane'&&(q?.origin===Study.ORIGIN||q?.origin===External.ORIGIN&&[External.PURPOSE,External.SPARK,External.WARD,'qi-mana-coherence','qi-mana-ward-calibration'].includes(q.purpose))))return null;
  if(q?.origin===Study.ORIGIN){
   if(system!=='arcane'||!Study.verifyRow(s,p,row,'higher',state.stage,state.energy,state.capacity,state.lastEnd,studies))return null;
   studies.push(row);state.energy=q.manaAfter;state.lastEnd=q.endMinute;
   if(through===row.seal)return state;
   continue;
  }
  if(q?.origin==='source-owned-independent-professional-energy-v1'){
   if(system!=='soul'||!require('./independent-original-civic-practice').validEnergy(s,p,row,'soul','higher',state.energy,state.capacity,state.lastEnd))return null;
   state.energy=q.after;state.lastEnd=q.completedMinute;continue;
  }
  if(q?.origin===External.ORIGIN){
   if(system!=='arcane'||!External.validRow(s,p,row,'higher',state.stage,state.energy,state.capacity,state.lastEnd,state.stability))return null;
   state.energy=q.manaAfter;state.lastEnd=q.endMinute;continue;
  }
  if(!q||row.seal!==hash(q)||q.actorId!==p.actorId||q.system!==system||
   q.identityOriginHash!==p.originHash||q.combatSeal!==body.npcOrigin.seal)return null;
  if(q.origin===NIGHT){
   const night=q.originalNight;
   if(!night||nights.has(night.seal)||q.originalNightSourceHash!==night.seal||
    q.endMinute!==night.source?.endMinute||!int(q.endMinute,state.lastEnd+1,s.world.minutes)||
    !Offscreen.verifyNights(s,p,[night])||q.energyBefore!==state.energy||
    q.capacity!==state.capacity||q.energyAfter!==Math.min(state.capacity,state.energy+(system==='arcane'?12:3))||
    q.energyAfter<=state.energy)return null;
   nights.add(night.seal);state.energy=q.energyAfter;state.lastEnd=q.endMinute;continue;
  }
  if(candidate&&q.origin===APPLICATION&&q.kind==='perception'){
   if(system!=='soul'||!int(q.minute,state.lastEnd,s.world.minutes)||!int(q.day,state.lastDay+(q.offscreenOpportunity?1:0))||q.day!==Math.floor(q.minute/1440)||
    !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||used.has(q.witnessHash)||!int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
    q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||q.candidateSkillRank!==timeline.before('cultivation',q.minute).rank||
    !int(q.staminaBefore)||!eq(q.woundsBefore,[0,0,0])||!eq(q.woundsAfter,q.woundsBefore)||!perceptionEvidence(s,p,state,q))return null;
   const composition=perceptionComposition(q,history,state.learnedPerception);
   if(composition===false||(composition?!(q.offscreenOpportunity?[3,4].includes(q.perceptionProtocol):q.perceptionProtocol===2)||!eq(q.precisionComposition,composition):q.perceptionProtocol!==1||q.precisionComposition!==undefined))return null;
   let learning=0;const guided=q.perceptionProtocol===4;
   if(guided){
    const proof=require('./technique-architecture').sensoryGuidance(s,p,'soul_perception',q.minute,composition.properties,q.manuscriptGuidance);
    if(!proof)return null;learning=proof.bonus;
   }else if(q.manuscriptGuidance!==undefined)return null;
   if(q.techniqueAptitude!==undefined)try{learning+=require('./technique-architecture').learningModifier(s,p,'soul',composition?.mode==='develop'?(guided?'acquisition':'invention'):null,q.techniqueAptitude);}catch{return null;}
   const sp=perceptionSpec(p,q.candidateSkillRank,composition,learning),rng={rngState:q.rngBefore},choice=Core.die(rng,100),accepted=choice<=q.chance,
    check=accepted?perceptionCheck(Core.die(rng,20),sp):null;
   if(state.energy<sp.reserve||q.staminaBefore<sp.stamina||q.energyBefore!==state.energy||q.energyAfter!==state.energy-(accepted?sp.reserve:0)||q.stabilityBefore!==state.stability||q.stabilityAfter!==state.stability||
    q.choice!==choice||q.accepted!==accepted||!eq(q.check,check)||q.rngAfter!==rng.rngState||q.actualMinutes!==(accepted?sp.minutes:5)||q.minute+q.actualMinutes>s.world.minutes||
    q.staminaAfter!==q.staminaBefore-(accepted?sp.stamina:0)||q.ownPatternObserved!==!!check?.success)return null;
   state.energy=q.energyAfter;state.lastDay=q.day;state.lastEnd=q.minute+q.actualMinutes;
   if(composition?.mode==='develop'&&check?.success)state.learnedPerception={originalSourceHash:row.seal,learnedAtMinute:guided?(q.day+1)*1440:state.lastEnd,composition:composition.properties};
   used.add(q.witnessHash);history.push(row);if(through===row.seal)return state;continue;
  }
  if(q.origin===APPLICATION){
   if(system!=='soul'||!int(q.minute,state.lastEnd,s.world.minutes)||
    !int(q.day,state.lastDay+(candidate&&q.kind==='revoke'?0:1))||q.day!==Math.floor(q.minute/1440)||
    !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
    q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
    !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
    q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
    q.energyBefore!==state.energy||q.stabilityBefore!==state.stability||
    !int(q.staminaBefore)||!int(q.staminaAfter))return null;
   const skill=candidate?timeline.before('cultivation',q.minute):null;
   if(candidate?q.candidateSkillRank!==skill.rank:q.candidateSkillRank!==undefined)return null;
   const sp=applicationPlan(s,p,state,q,history),rng={rngState:q.rngBefore};
   if(!sp||!eq(q.masteryControl,sp.masteryControl)||!eq(q.adaptationResolution,sp.adaptationResolution)||state.energy<sp.reserve||q.staminaBefore<sp.stamina||
    (candidate&&q.kind==='revoke'?(q.choice!==null||q.accepted!==true):(q.choice!==Core.die(rng,100)||q.accepted!==(q.choice<=q.chance))))return null;
   const check=q.accepted&&sp.dc!==null?checkRecord(Core.die(rng,20),sp):null;
   if(candidate&&check){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillBefore,before)||!eq(q.skillAfter,skill))return null;}else if(q.skillBefore!==undefined||q.skillAfter!==undefined)return null;
   applyApplication(state,q,sp,check,p);
   if(!eq(q.check,check)||q.rngAfter!==rng.rngState||
    q.energyAfter!==state.energy||q.stabilityAfter!==state.stability||
    q.staminaAfter!==q.staminaBefore-(q.accepted?sp.stamina:0)||
    q.actualMinutes!==(q.accepted?q.plannedMinutes:5)||q.minute+q.actualMinutes>s.world.minutes||
    q.sustainedUntil!==(q.kind==='pulse'&&check?.success?q.minute+q.actualMinutes:null))return null;
   state.lastDay=q.day;state.lastEnd=q.minute+q.actualMinutes;used.add(q.witnessHash);
   history.push(row);continue;
  }
  const sh=q.shift,privateResearch=q.offscreenOpportunity!==undefined;
  if(q.origin!==ORIGIN||q.noAutomaticArtOrExternalPower!==true||
   !int(q.stage,4,system==='arcane'?9:7)||!int(q.minute,state.lastEnd,s.world.minutes)||
   !int(q.day,state.lastDay+1)||q.day!==Math.floor(q.minute/1440)||
   q.predecessor!==state.predecessor||q.mapSeal!==(state.stages[q.stage]?.mapSeal??null)||
   !eligible(system,state,q.stage,q.kind)||!eq(q.before,snapshot(state,q.stage))||
   (privateResearch?!privateResearchEvidence(s,p,state,q,Offscreen,history):
    q.architectureExercise!==undefined||candidate&&system==='arcane'&&(!Depth.valid(q.stage,q.kind,q.witness?.details,state.stages[q.stage]?.architecture,Build.arcaneProfile(q.stage-1).channels)||!advancedArcaneSource(s,p,state,q,history)))||
   (candidate&&system==='soul'&&!privateResearch&&!Identity.valid(q.stage,q.kind,q.witness?.details,state.stages[q.stage]?.identity,p))||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   (!privateResearch&&(!witnessValid(s,p,q)||q.witnessHash!==hash(q.witness)))||used.has(q.witnessHash)||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   (q.kind==='map'?q.plannedMinutes!==0:!int(q.plannedMinutes,q.kind==='form'?30:15,480))||
   q.minute%1440<480||q.minute%1440+Math.max(5,q.plannedMinutes)>1080||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||q.maxAfter!==q.maxBefore||
   !eq(q.woundsBefore,[0,0,0]))return null;
  const skill=candidate?timeline.before(skillName(system),q.minute):null,rank=candidate?skill.rank:0;
  if(candidate?(q.candidateSkillRank!==rank||(!q.accepted||q.kind==='map')&&(q.skillBefore!==undefined||q.skillAfter!==undefined)||(!q.accepted||q.kind!=='practice')&&q.candidateResponse!==undefined):q.candidateSkillRank!==undefined||q.candidateResponse!==undefined)return null;
  const rng={rngState:q.rngBefore},sp=mode(p,system,q.stage,q.kind,q.plannedMinutes,state.stability,rank);
  if(q.situationalProtocol!==undefined)sp.dc=require('./situational-difficulty').witnessed(sp.dc,q,candidate);
  if(q.choice!==Core.die(rng,100)||q.accepted!==(q.choice<=q.chance)||
   state.energy<sp.energy||q.staminaBefore<sp.stamina)return null;
  const check=q.accepted&&q.kind!=='map'?checkRecord(Core.die(rng,20),sp):null;
  if(candidate&&check){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillBefore,before)||!eq(q.skillAfter,skill))return null;
   if(q.kind==='practice'&&!eq(q.candidateResponse,correction(s,p,system,q.stage,state.stages[q.stage].points,Core.resolvedCheck(check.roll,sp.modifier,sp.dc),state.stages[q.stage],q.witness?.details??q.architectureExercise)))return null;}
  const spent=q.accepted?sp.stamina:0,injury=advanceState(s,p,system,state,q,check,row.seal);
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.staminaSpent!==spent||
   q.energySpent!==(q.accepted?sp.energy:0)||q.staminaAfter!==q.staminaBefore-spent||
   !eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||!eq(q.after,snapshot(state,q.stage))||
   q.actualMinutes!==(q.accepted?(candidate&&q.kind==='map'?5:q.plannedMinutes):5)||q.minute+q.actualMinutes>s.world.minutes)return null;
  state.lastDay=q.day;state.lastEnd=q.minute+q.actualMinutes;used.add(q.witnessHash);history.push(row);
 }
 return state;
}
function verify(s,p,system,through=null){
 if(!keys[system])return false;
 if(p?.[keys[system]]===undefined)return through===null;
 try{return replay(s,p,system,prior(s,p,system),through)!==null;}catch{return false;}
}
function usedDay(p,day){
 return !!p.originalRiftExteriorAnchor?.applications?.some(x=>x.source.offscreenOpportunity!==undefined&&x.source.day>=day)||
  ['originalMeridianGates','originalMeridianSea','originalMeridianWeb','originalMeridianAdvanced'].some(k=>p[k]?.rests?.some(x=>x.source.origin==='candidate-independent-meridian-scoped-circulation-v1'&&x.source.offscreenOpportunity!==undefined&&x.source.day>=day))||
  (p.originalEarlyDisciplinePreparation?.arcane?.manaRests||[]).some(x=>x.source.origin==='candidate-independent-arcane-structural-control-v1'&&x.source.day>=day)||[p.meridianTraining,p.originalMeridianLadder?.awakening,p.originalMeridianGates,
  p.originalMeridianSea,p.originalMeridianWeb,p.originalMeridianAdvanced,
  p.originalArcaneCircleTwo,p.originalArcaneMatrix,p.originalSoulThreadTwo,p.originalSoulLatticeThree,
  p.originalBodyCycleTwo,p.originalBodyOrganCycleThree,p.originalBodyNerveSenseFour,p.originalBodyLivingPhysiques,
  p.originalRiftMeasuredSense,p.originalRiftExteriorAnchor,p.originalOriginPatternResearch,p.originalOriginIntegrations,...Object.values(p.originalEarlyDisciplinePreparation||{})]
  .some(r=>r?.lastAttemptDay>=day)||
  Object.values(keys).some(k=>p[k]?.sessions?.some(x=>[ORIGIN,APPLICATION,'candidate-independent-arcane-structural-control-v1'].includes(x.source.origin)&&x.source.day>=day))||
  require('./independent-original-basic-techniques').rows(p).some(x=>x.source.day>=day)||
  require('./independent-original-qi-strike').rows(p).some(x=>x.source.day>=day)||
  require('./independent-original-cross-coherence').usedDay(p,day)||
  !!p.originalCivicPractice?.some(x=>x.source.day>=day)||
  !!p.originalSharedPairMethods?.some(x=>x.source.day>=day)||
  !!p.originalHumanEvolution?.rows?.some(x=>x.source.day>=day)||
  !!p.originalRiftBoundaryDomains?.rows?.some(x=>x.source.day>=day)||
  !!p.originalBondInteractions?.some(x=>['drill','sync'].includes(x.source.approach)&&x.source.day>=day);
}
function work(s,{actorId,witnessIndex,minutes,...extra}={},system){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(extra).length||!keys[system]||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))
  throw Error('Only actual independent actor, fresh architecture witness and duration are accepted');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  start=s.world.minutes,day=Math.floor(start/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,start%1440),
  witness=structuredClone(s.log[witnessIndex]),stage=system==='arcane'?witness.details?.circle:witness.details?.phase;
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||!life.interests.includes(system)||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!present?.presence||
  body?.npcOrigin?.actorId!==actorId||!Health.currentNpcWoundCondition(s,actorId)||
  body.status!=='ok'||body.wounds.some(x=>x!==0)||body.stamina<1||s.battle||s.encounter||
  !int(stage,4,system==='arcane'?9:7))
  throw Error('Present independent uninjured adult and actual architecture observation required');
 const base=prior(s,p,system),state=base&&replay(s,p,system,base);
 if(!state)throw Error('Genuinely formed and source-verified original Third architecture required');
 if(candidate&&!require('./independent-candidate-skills').verifySources(s,p))throw Error('Original independent candidate skill and structure sources required');
 const root=candidate&&!p[keys[system]]?seed(s,p,system,base,start):null;
 if(candidate&&!p[keys[system]]&&!root)throw Error('Actual frozen Third architecture handoff required');
 const kind=operation(system,stage,witness.details?.origin),
  planned=kind==='map'?0:minutes??(kind==='form'?90:60),
  r=p[keys[system]]||{origin:ORIGIN,system,priorSeal:base.seal,...(root?{candidateHandoff:root}:{}),sessions:[]},
  witnessHash=hash(witness);
 let lawHash=null;
 if(system==='arcane'&&stage===8&&kind==='map'){
  const law=Arcane.originalLaw(s,witness.details.lawRef);lawHash=law?hash(law):null;
 }
 const q={origin:ORIGIN,system,stage,kind,actorId,identityOriginHash:p.originHash,
  combatSeal:body.npcOrigin.seal,minute:start,day,site,shift:structuredClone(present.presence),
  predecessor:state.predecessor,mapSeal:state.stages[stage]?.mapSeal??null,
  witness,witnessHash,lawHash,plannedMinutes:planned,before:snapshot(state,stage),
  noAutomaticArtOrExternalPower:true};
 if(!eligible(system,state,stage,kind)||!witnessValid(s,p,q)||
  (candidate&&system==='arcane'&&(!Depth.valid(stage,kind,witness.details,state.stages[stage]?.architecture,Build.arcaneProfile(stage-1).channels)||!advancedArcaneSource(s,p,state,q,r.sessions)))||
  (candidate&&system==='soul'&&!Identity.valid(stage,kind,witness.details,state.stages[stage]?.identity,p))||
  (candidate?Early.candidateUsedDay(p)>=day:usedDay(p,day))||state.lastEnd>start||r.sessions.length>=960||
  r.sessions.some(x=>x.source.witnessHash===witnessHash)||
  (kind==='map'?minutes!==undefined&&minutes!==0:!int(planned,kind==='form'?30:15,480))||
  start%1440<480||start%1440+Math.max(5,planned)>1080)
  throw Error('Original predecessor, fresh witnessed architecture and unused safe personal discipline day required');
 const skill=candidate?require('./independent-candidate-skills').at(p,system,start):null,rank=candidate?skill.rank:0;
 if(candidate)q.candidateSkillRank=rank;
 const sp=mode(p,system,stage,kind,planned,state.stability,rank);
 if(candidate&&witness.details?.difficultyContexts!==undefined){
  const D=require('./situational-difficulty');Object.assign(q,D.protocol(witness.details,candidate));sp.dc=D.witnessed(sp.dc,q,candidate);
 }
 if(state.energy<sp.energy||body.stamina<sp.stamina)throw Error('Actual original energy and Combat Stamina required');
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds];
 let check=null;
 if(accepted&&kind!=='map'){
  const c=Core.check(s,{modifier:sp.modifier,dc:sp.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original '+system+' '+stage+' '+kind});
  check=checkRecord(c.roll,sp);body.stamina-=sp.stamina;
  if(candidate){q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,c.success?2:1,Math.floor(day/6));q.skillAfter=structuredClone(skill);if(kind==='practice')q.candidateResponse=correction(s,p,system,stage,state.stages[stage].points,c,state.stages[stage],witness.details);}
 }
 Object.assign(q,{rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,
  chance,choice,accepted,check,actualMinutes:accepted?(candidate&&kind==='map'?5:planned):5,staminaBefore,staminaSpent:accepted?sp.stamina:0,
  energySpent:accepted?sp.energy:0,staminaAfter:body.stamina,maxBefore,maxAfter:body.maxStamina,woundsBefore});
 // Receipt seal is referenced only by future actions, never by its own snapshot.
 const injury=advanceState(s,p,system,state,q,check,null);
 if(injury)Combat.harm(s,body,2);
 q.woundsAfter=[...body.wounds];q.after=snapshot(state,stage);
 r.sessions.push({source:q,seal:hash(q)});p[keys[system]]=r;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,start);
 if(!verify(s,p,system))throw Error('Original independent higher architecture failed replay');
 return {actorId,system,attemptedStage:stage,independentlyAccepted:accepted,
  formed:kind==='form'&&!!check?.success,elapsedMinutes:q.actualMinutes,noAutomaticArtOrExternalPower:true};
}
// The already elapsed independent practice day supplies the real opportunity.
// No player scene, public roll, extra time, or second reserve is created.
function afterDaily(s,ctx,system='arcane'){
 const p=ctx.actor,b=ctx.body,day=ctx.workDay,minute=day*1440+600,
  Skills=require('./independent-candidate-skills'),Offscreen=require('../world/independent-original-power-days');
 if(s.mechanicsVersion!==2||!(system==='arcane'?p.originalArcaneMatrix?.completed:p.originalSoulLatticeThree?.formed)||s.world.minutes!==(day+1)*1440||
  ctx.dailyActivity?.action!=='practice'||ctx.dailyActivity?.focus!==system||ctx.condition?.workAndOrdinaryPracticeBlocked||
  b?.status!=='ok'||b.wounds.some(x=>x!==0)||b.stamina<1||Early.candidateUsedDay(p)>=day)return null;
 if(!Skills.verifySources(s,p))throw Error('Original independent Fourth research sources required');
 const base=prior(s,p,system),state=base&&replay(s,p,system,base),old=p[keys[system]];
 if(!state||state.lastEnd>minute||state.lastDay>=day||old?.sessions.length>=960)return null;
 const stage=state.stage+1;if(stage<4||stage>(system==='arcane'?9:7))return null;
 const x=Offscreen.opportunityEvidence(ctx,system),h=hash(x),
  exercise=privateResearchPlan(s,p,state,{system,stage,day,minute,site:ctx.site,offscreenOpportunity:x},old?.sessions||[]);
 if(!exercise)return null;
 const kind=exercise.kind,planned={map:0,practice:60,repair:60,form:90}[kind],
  root=!old?seed(s,p,system,base,minute):null;
 if(!old&&!root)return null;
 const r=old||{origin:ORIGIN,system,priorSeal:base.seal,candidateHandoff:root,sessions:[]},
  skill=Skills.at(p,system,minute),
  sp=mode(p,system,stage,kind,planned,state.stability,skill.rank);
 if(state.energy<sp.energy||b.stamina<Math.max(1,sp.stamina)||!Skills.timeline(p).available(minute,minute+Math.max(5,planned)))return null;
 const q={origin:ORIGIN,system,stage,kind,actorId:p.actorId,identityOriginHash:p.originHash,combatSeal:b.npcOrigin.seal,
  minute,day,site:ctx.site,shift:structuredClone(ctx.originalShift),predecessor:state.predecessor,mapSeal:state.stages[stage]?.mapSeal??null,
  offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,witnessHash:h,architectureExercise:exercise,
  lawHash:null,plannedMinutes:planned,before:snapshot(state,stage),noAutomaticArtOrExternalPower:true,candidateSkillRank:skill.rank};
 if(!privateResearchEvidence(s,p,state,q,Offscreen,r.sessions)||r.sessions.some(x=>x.source.witnessHash===h))return null;
 const rng={rngState:p.rngState},chance=Early.chance(p),choice=Core.die(rng,100),accepted=choice<=chance,
  check=accepted&&kind!=='map'?checkRecord(Core.die(rng,20),sp):null,spent=accepted?sp.stamina:0;
 if(check){q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(day/6));q.skillAfter=skill;
  if(kind==='practice')q.candidateResponse=correction(s,p,system,stage,state.stages[stage].points,Core.resolvedCheck(check.roll,sp.modifier,sp.dc),state.stages[stage],exercise);}
 Object.assign(q,{rngBefore:p.rngState,rngAfter:rng.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,accepted,check,
  actualMinutes:accepted&&kind!=='map'?planned:5,staminaBefore:b.stamina,staminaSpent:spent,energySpent:accepted?sp.energy:0,
  staminaAfter:b.stamina-spent,maxBefore:b.maxStamina,maxAfter:b.maxStamina,woundsBefore:[...b.wounds]});
 const bodyBefore=system==='soul'?structuredClone(b):null,logBefore=system==='soul'?structuredClone(s.log):null;
 const injury=advanceState(s,p,system,state,q,check,null);
 try{
  b.stamina=q.staminaAfter;
  if(injury)Combat.harm(s,b,2,{privateDisplay:true});
  q.woundsAfter=[...b.wounds];q.after=snapshot(state,stage);
  r.sessions.push({source:q,seal:hash(q)});p[keys[system]]=r;p.rngState=q.rngAfter;
  if(!verify(s,p,system)||!Skills.verifySources(s,p))throw Error('Private higher research failed source replay');
 }catch(e){
  if(r.sessions.at(-1)?.source===q)r.sessions.pop();if(!old)delete p[keys[system]];p.rngState=q.rngBefore;
  if(bodyBefore){for(const k of Object.keys(b))delete b[k];Object.assign(b,bodyBefore);s.log=logBefore;}else b.stamina=q.staminaBefore;
  throw e;
 }
 return {kind:system==='soul'?'soul-private-identity-progression':stage===4?'arcane-fourth-research':stage===5?'arcane-fifth-research':stage===6?'arcane-sixth-research':stage===7?'arcane-seventh-research':stage===8?'arcane-eighth-research':'arcane-ninth-research',system,independentlyAccepted:accepted,actualOriginalCheck:!!check,formed:kind==='form'&&!!check?.success,
  ...(system==='arcane'?{actualManaSpent:q.energySpent}:{actualReserveSpent:q.energySpent}),actualStaminaSpent:spent,noAdditionalTime:true,noPlayerKnowledge:true};
}
// This operation is an independent opportunity: the actor may decline
// before a mechanical check. Accepted work debits the existing higher owner.
function controlWork(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))
  throw Error('Actual independent Arcane control witness required');
 const Control=require('./independent-arcane-structural-control'),Skills=require('./independent-candidate-skills'),
 w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
 life=w?.independentPersonLives?.people?.[p?.id],minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
 present=p&&Presence.resolve(w,actorId,site,day,minute%1440),witness=structuredClone(s.log[witnessIndex]),higher=p?.[keys.arcane];
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||!life.interests.includes('arcane')||
 p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!present?.presence||!p.originalArcaneCore&&!higher||
 body?.npcOrigin?.actorId!==actorId||!Health.currentNpcWoundCondition(s,actorId)||body.status!=='ok'||body.wounds.some(x=>x!==0)||
 s.battle||s.encounter||s.table?.activeTacticalPursuit||!Places.location(s,site)||Early.candidateUsedDay(p)>=day||minute%1440<480||minute%1440+15>1080)
 throw Error('Present independent safe practitioner and unused personal opportunity required');
 if(!Skills.verifySources(s,p))throw Error('Original independent Arcane control history or witness unavailable');
 const account=higher?null:Control.earlierAccount(s,p),state=higher?replay(s,p,'arcane',prior(s,p,'arcane')):account?.state,history=higher?higher.sessions:account?.history;
 if(!state||!history||state.lastEnd>minute||history.length>=(higher?960:480)||history.some(x=>x.source.witnessHash===hash(witness)))
 throw Error('Original independent Arcane control history or witness unavailable');
 const skill=Skills.at(p,'arcane',minute),q={origin:Control.ORIGIN,system:'arcane',kind:'control',actorId,identityOriginHash:p.originHash,
 combatSeal:body.npcOrigin.seal,minute,started:minute,day,site,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
 candidateSkillRank:skill.rank,energyBefore:state.energy,stabilityBefore:state.stability,woundsBefore:[...body.wounds]};
 const ctx=Control.plan(s,p,state,q,history,skill);
 if(!ctx||!Control.witnessed(p,q)||body.stamina<ctx.plan.staminaSpent)
 throw Error('Actual earned independent Arcane scope and resources required');
 const funding=witness.details?.hollowCrown===undefined?null:require('./arcane-hollow-crown').npcControlFunding(s,p,state,q,ctx),
  personal=funding?.mode==='draw'?funding.debit.source.detachedSpent:ctx.plan.manaSpent;
 if(state.energy<personal)throw Error('Actual earned independent Arcane scope and resources required');
 Object.assign(q,ctx,{rngBefore:p.rngState,personality:p.personality,fatigue:p.fatigue,chance:Early.chance(p),staminaBefore:body.stamina});
 q.choice=Core.die(p,100);q.accepted=q.choice<=q.chance;q.check=null;
 if(q.accepted){
  const c=Core.check(s,{modifier:ctx.plan.modifier,dc:ctx.plan.dc,independentRngOwner:p,privateDisplay:true,label:p.name+' original Arcane structural control'});
  q.check=checkRecord(c.roll,ctx.plan);q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,c.success?2:1,Math.floor(day/6));q.skillAfter=skill;
  body.stamina-=ctx.plan.staminaSpent;
 }
 const after=q.accepted?Law.arcaneState(ctx.scope.stage,'practice',0,0,state.stability,q.check):{stability:state.stability,strain:0};
 Object.assign(q,{rngAfter:p.rngState,actualMinutes:q.accepted?15:5,staminaAfter:body.stamina,energyAfter:state.energy-(q.accepted?personal:0),
 stabilityAfter:after.stability,localStrain:after.strain,woundsAfter:[...body.wounds]});
 q.completedMinute=minute+q.actualMinutes;if(q.accepted&&funding)q.hollowCrownFunding=funding;
 if(!q.accepted&&funding?.mode==='draw')q.hollowCrownPreflight=require('./arcane-hollow-crown').stockCursor(s);
 history.push({source:q,seal:hash(q)});if(account)account.commit(q);
 if(q.accepted&&funding?.mode==='draw')require('./arcane-hollow-crown').commitFunding(s,funding);
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 const actual=Realm.peek(s).emergentPeople.people[p.id];
 if(!(higher?verify(s,actual,'arcane'):Skills.verifySources(s,actual)))throw Error('Original independent Arcane structural control failed replay');
 return {actorId,independentlyAccepted:q.accepted,completed:!!q.check?.success,elapsedMinutes:q.actualMinutes,privateToGM:true,noNewStageOrTechnique:true,
  ...(q.accepted&&funding?{hollowCrown:{mode:funding.mode,personalManaSpent:personal,ambientManaSpent:ctx.plan.manaSpent-personal,...(funding.mode==='calibrate'?{couplingDemonstrated:!!q.check?.success}:{})}}:{})};
}
function application(s,{actorId,witnessIndex,minutes,id,summary,memoryIndex,radius,...extra}={},kind){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1))throw Error('Original individual Soul application needs a fresh actual witness');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  r=p?.[keys.soul],start=s.world.minutes,day=Math.floor(start/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,start%1440),witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !r||!present?.presence||body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||s.battle||s.encounter||
  !Places.location(s,site)||(candidate?kind!=='revoke'&&Early.candidateUsedDay(p)>=day:usedDay(p,day))||candidate&&(s.table?.activeTacticalPursuit||body.wounds.some(x=>x!==0)))throw Error('Original present earned Soul practitioner and unused personal day required');
 if(candidate&&!require('./independent-candidate-skills').verifySources(s,p))throw Error('Original candidate Soul sources required');
 const state=replay(s,p,'soul',prior(s,p,'soul'));
 if(!state||state.lastEnd>start||r.sessions.length>=960||
  r.sessions.some(x=>x.source.witnessHash===hash(witness)))throw Error('Original Soul source or application slot unavailable');
 const plannedMinutes=minutes??({healing:60,imprint:45,pulse:10,revoke:5}[kind]),
  q={origin:APPLICATION,system:'soul',kind,actorId,identityOriginHash:p.originHash,
   combatSeal:body.npcOrigin.seal,minute:start,day,site,shift:structuredClone(present.presence),
   witness,witnessHash:hash(witness),plannedMinutes,energyBefore:state.energy,stabilityBefore:state.stability,
   ...(kind==='imprint'||kind==='revoke'?{imprintId:id}:{}),
   ...(kind==='pulse'?{radius}:{}),};
 if(kind==='imprint'){
  if(!int(memoryIndex,0,witnessIndex-1))throw Error('An earlier personally witnessed original memory is required');
  q.memory=structuredClone(s.log[memoryIndex]);q.memoryHash=hash(q.memory);q.summary=summary;
 }
 if(kind==='revoke')q.originalImprintSeal=r.sessions.find(x=>x.source.origin===APPLICATION&&
  x.source.kind==='imprint'&&x.source.imprintId===id&&x.source.accepted)?.seal;
 if(candidate){const phase={healing:4,imprint:5,revoke:5,pulse:6}[kind],formation=state.stages[phase];
  q.formationSeal=formation?.formationSeal;q.identityScope=structuredClone(formation?.identity?.scope);q.candidateSkillRank=require('./independent-candidate-skills').at(p,'soul',start).rank;if(kind==='pulse')q.masteryProtocol=ApplicationMastery.protocol(witness);
 }
 const sp=applicationPlan(s,p,state,q,r.sessions);
 if(!sp||state.energy<sp.reserve||body.stamina<sp.stamina||
  start%1440+plannedMinutes>1440)throw Error('Actual original Soul application prerequisites, time and resources required');
 if(q.masteryProtocol){q.masteryControl=sp.masteryControl;if(q.masteryProtocol>1)q.adaptationResolution=sp.adaptationResolution;}
 const rngBefore=p.rngState,chance=Early.chance(p),choice=candidate&&kind==='revoke'?null:Core.die(p,100),accepted=choice===null||choice<=chance,
  staminaBefore=body.stamina;
 let check=null;
 if(accepted&&sp.dc!==null){
  const roll=Core.check(s,{modifier:sp.modifier,dc:sp.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original personal Soul '+kind});
  check=checkRecord(roll.roll,sp);body.stamina-=sp.stamina;
  if(candidate){const skill=require('./independent-candidate-skills').at(p,'soul',start);q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(day/6));q.skillAfter=skill;}
 }
 Object.assign(q,{rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,
  chance,choice,accepted,check,actualMinutes:accepted?plannedMinutes:5,staminaBefore,staminaAfter:body.stamina});
 applyApplication(state,q,sp,check,p);
 q.energyAfter=state.energy;q.stabilityAfter=state.stability;
 q.sustainedUntil=kind==='pulse'&&check?.success?start+q.actualMinutes:null;
 r.sessions.push({source:q,seal:hash(q)});
 E.advance(s,q.actualMinutes);World.finalizeTime(s,start);
 if(!verify(s,p,'soul'))throw Error('Original independent Soul application failed replay');
 return {actorId,kind,independentlyAccepted:accepted,completed:accepted&&(sp.dc===null||check?.success),
  elapsedMinutes:q.actualMinutes,noOtherPersonsMemoryOrSoulAccess:true,privateToGM:true};
}
// Use the existing Third-to-Higher reserve handoff, including when the
// first application precedes any Fourth formation. No second balance.
function performPerception(s,p,body,{minute,site,shift,witness,offscreenOpportunity,originalShiftHash},offscreen=false){
 const Skills=require('./independent-candidate-skills'),base=prior(s,p,'soul'),old=p[keys.soul],state=base&&replay(s,p,'soul',base),
  day=Math.floor(minute/1440);
 if(!state||state.lastEnd>minute||old?.sessions.length>=960||!Skills.verifySources(s,p)||
  !Skills.timeline(p).available(minute,minute+6)||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  (offscreen&&(Early.candidateUsedDay(p)>=day||state.lastDay>=day)))return null;
 const root=!old?seed(s,p,'soul',base,minute):null;
 if(!old&&!root)return null;
 const rank=Skills.at(p,'soul',minute).rank;
 let composition=perceptionComposition({minute,witness,offscreenOpportunity},old?.sessions||[],state.learnedPerception),protocol=composition?2:1;
 if(composition===false)return null;
 // Use an existing independent choice seed, not a second decision roll.
 // Return to ordinary perception if the optional expression is unaffordable.
 let guidance=null;
 if(offscreen&&!state.learnedPerception&&old?.sessions.some(x=>x.source.kind==='perception'&&x.source.ownPatternObserved===true)){
  const proof=require('./technique-architecture').sensoryGuidance(s,p,'soul_perception',minute,{scope:'self',precision:true});
  if(proof){
   const candidate=perceptionComposition({minute,offscreenOpportunity,perceptionProtocol:4,manuscriptGuidance:proof},old.sessions,state.learnedPerception);
   if(candidate){const trial=perceptionSpec(p,rank,candidate);if(state.energy>=trial.reserve&&body.stamina>=trial.stamina){composition=candidate;protocol=4;guidance=proof;}}
  }
 }
 if(!guidance&&offscreen&&p.rngState%3===0&&p.mechanicalFoundation?.unassessedPotential?.comprehension!==undefined){
  const candidate=perceptionComposition({minute,offscreenOpportunity,perceptionProtocol:3,rngBefore:p.rngState},old?.sessions||[],state.learnedPerception);
  if(candidate){const trial=perceptionSpec(p,rank,candidate);if(state.energy>=trial.reserve&&body.stamina>=trial.stamina){composition=candidate;protocol=3;}}
 }
 const aptitude=composition?.mode==='develop'&&p.mechanicalFoundation?.unassessedPotential?.comprehension!==undefined?require('./technique-architecture').learningEvidence(s,p,'soul',guidance?'acquisition':'invention'):null;
 const sp=perceptionSpec(p,rank,composition,(aptitude?.modifier??0)+(guidance?.bonus??0));
 if(state.energy<sp.reserve||body.stamina<sp.stamina)return null;
 const r=old||{origin:ORIGIN,system:'soul',priorSeal:base.seal,candidateHandoff:root,sessions:[]},
  q={origin:APPLICATION,system:'soul',kind:'perception',perceptionProtocol:protocol,...(guidance?{manuscriptGuidance:guidance}:{}),...(composition?{precisionComposition:composition}:{}),...(aptitude?{techniqueAptitude:aptitude}:{}),actorId:p.actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
   minute,day,site,shift:structuredClone(shift),plannedMinutes:sp.minutes,phase:state.stage,formationSeal:state.predecessor,noOtherIdentityAccess:true,
   candidateSkillRank:rank,staminaBefore:body.stamina,woundsBefore:[...body.wounds],woundsAfter:[...body.wounds],
   ...(offscreen?{offscreenOpportunity,originalShiftHash,originalSceneHash:hash(offscreenOpportunity),witnessHash:hash(offscreenOpportunity)}:{witness,witnessHash:hash(witness)})};
 if(r.sessions.some(x=>x.source.witnessHash===q.witnessHash))return null;
 const source=perceptionRow(s,p,state,q);
 // On a witnessed action the interval is not complete yet; the replay
 // after the real time advance validates it. Offscreen time already elapsed.
 if(!perceptionEvidence(s,p,state,source))return null;
 const before=p.rngState,staminaBefore=body.stamina;
 r.sessions.push({source,seal:hash(source)});p[keys.soul]=r;p.rngState=source.rngAfter;body.stamina=source.staminaAfter;
 if(!offscreen){E.advance(s,source.actualMinutes);World.finalizeTime(s,minute);}
 try{if(!verify(s,p,'soul')||!Skills.verifySources(s,p))throw Error('Independent Soul perception failed source replay');}
 catch(e){r.sessions.pop();if(!old)delete p[keys.soul];p.rngState=before;body.stamina=staminaBefore;throw e;}
 return {actorId:p.actorId,kind:'original-own-soul-perception',independentlyAccepted:source.accepted,completed:source.ownPatternObserved,
  elapsedMinutes:source.actualMinutes,actualReserveSpent:source.energyBefore-source.energyAfter,noAdditionalTime:offscreen,privateToGM:true,noOtherIdentityAccess:true,
  ...(composition?{precisionComposition:composition.properties,developed:composition.mode==='develop'&&source.ownPatternObserved,activated:composition.mode==='use'&&source.accepted,actualStaminaSpent:source.staminaBefore-source.staminaAfter}:{})};
}
function perceive(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))throw Error('Actual individual Soul perception witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,present=p&&Presence.resolve(w,actorId,site,day,minute%1440);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!present?.presence||
  body?.npcOrigin?.actorId!==actorId||s.battle||s.encounter||s.world.planeId&&s.world.planeId!=='mortal'||s.table?.activeTacticalPursuit||minute%1440+6>1440)
  throw Error('Actual present independent Soul practitioner required');
 const result=performPerception(s,p,body,{minute,site,shift:present.presence,witness:structuredClone(s.log[witnessIndex])});
 if(!result)throw Error('Verified Soul structure, fresh personal witness, reserve and available interval required');
 return result;
}
function afterSoulDaily(s,ctx){
 const p=ctx.actor,day=ctx.workDay;
 if(s.mechanicsVersion!==2||!p.originalSoulLatticeThree?.formed||s.world.minutes!==(day+1)*1440||
  ctx.dailyActivity?.action!=='practice'||ctx.dailyActivity?.focus!=='soul'||ctx.condition?.workAndOrdinaryPracticeBlocked||
  !ctx.body?.npcOrigin?.seal)return null;
 const advanced=afterDaily(s,ctx,'soul');if(advanced)return advanced;
 const x=require('../world/independent-original-power-days').opportunityEvidence(ctx,'soul');
 return performPerception(s,p,ctx.body,{minute:day*1440+600,site:ctx.site,shift:ctx.originalShift,offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash},true);
}
function afterCandidateNight(s,p,night,system,sourceKind){
 const r=p?.[keys[system]];if(!r)return null;
 const state=replay(s,p,system,prior(s,p,system));if(!state)throw Error('Original higher candidate architecture required');
 if(state.energy>=state.capacity||r.sessions.length>=960)return null;
 const q=H.stamp(s,p,system,night,sourceKind);if(!q)throw Error('Actual verified personal night required');
 Object.assign(q,{before:state.energy,capacity:state.capacity,after:Math.min(state.capacity,state.energy+(system==='arcane'?12:3))});
 r.sessions.push({source:q,seal:hash(q)});try{if(!verify(s,p,system))throw Error('Candidate higher architecture night failed replay');}catch(e){r.sessions.pop();throw e;}
 const restored=q.after-q.before;return {actualOriginalEnergyRestored:restored,...(system==='arcane'?{actualOriginalManaRestored:restored}:{originalSoulReserveRestored:restored}),noFreeReplenishment:true};}
function afterNight(s,p,night,system){
 if(s.mechanicsVersion===2)return afterCandidateNight(s,p,night,system,'offscreen');
 const r=p?.[keys[system]];if(!r)return null;
 const state=replay(s,p,system,prior(s,p,system)),
  body=s.table?.combatants?.['npc_'+p.id],Offscreen=require('../world/independent-original-power-days');
 if(!state)throw Error('Original higher architecture source failed replay');
 if(!night||!Offscreen.verifyNights(s,p,[night])||r.sessions.length>=960||
  night.source.endMinute<=state.lastEnd||state.energy>=state.capacity)return null;
 const source={origin:NIGHT,system,actorId:p.actorId,identityOriginHash:p.originHash,
  combatSeal:body.npcOrigin.seal,originalNight:structuredClone(night),originalNightSourceHash:night.seal,
  endMinute:night.source.endMinute,energyBefore:state.energy,capacity:state.capacity,
  energyAfter:Math.min(state.capacity,state.energy+(system==='arcane'?12:3))};
 r.sessions.push({source,seal:hash(source)});
 if(!verify(s,p,system))throw Error('Original higher architecture recovery failed replay');
 const restored=source.energyAfter-source.energyBefore;
 return {actualOriginalEnergyRestored:restored,system,
  ...(system==='arcane'?{actualOriginalManaRestored:restored}:{originalSoulReserveRestored:restored}),
  noFreeReplenishment:true};
}
// Return the one existing, replayed reserve owner to the autonomous control
// route. Its sessions, not a writable second balance, are authoritative.
function arcaneControlAccount(s,p){
 if(s.mechanicsVersion!==2||!p?.[keys.arcane])return null;
 const state=replay(s,p,'arcane',prior(s,p,'arcane'));
 return state?{r:p[keys.arcane],history:p[keys.arcane].sessions,state}:null;
}
// A private preview is not an opportunity, a decision or an authorization.
// Reuse the actual higher owner predicates and resource law. A missing
// local combat body or presence cannot be interpreted as readiness.
function soulReadinessContext(s,p,state){
 const w=Realm.peek(s),minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  body=s.table?.combatants?.['npc_'+p.id],life=w?.independentPersonLives?.people?.[p.id],
  present=!!Presence.resolve(w,p.actorId,site,day,minute%1440)?.presence;
 const physicalReady=!!body&&body.npcOrigin?.actorId===p.actorId&&body.status==='ok'&&
  Array.isArray(body.wounds)&&body.wounds.every(x=>x===0)&&!!Health.currentNpcWoundCondition(s,p.actorId)&&body.stamina>=1;
 const safeNow=present&&physicalReady&&p.status==='active'&&p.ageBand==='adult, exact birthday not established'&&
  !!life&&Lives.verifyEntry(w,life)&&life.interests.includes('soul')&&!s.battle&&!s.encounter;
 return {minute,day,site,present,physicalReady,safeNow,stamina:body?.stamina??null,energy:state.energy,
  rank:require('./independent-candidate-skills').at(p,'soul',minute).rank,
  personalDayAvailable:Early.candidateUsedDay(p)<day,historyAvailable:state.lastEnd<=minute&&p[keys.soul].sessions.length<960};
}
function soulFormationReadiness(p,state,stage,r,c){
 const identity=r.identity;
 if(!identity)return null;
 const completedOperations=[...identity.completed];
 if(r.formationSeal)return {formed:true,completedOperations,nextOperation:null};
 const action=r.strain>=5||state.stability<40||Identity.ready(stage,identity)&&r.strain>2?'repair':Identity.ready(stage,identity)?'form':'practice',
  previewMinutes=action==='form'?30:15,sp=mode(p,'soul',stage,action,previewMinutes,state.stability,c.rank),
  windowAvailable=c.minute%1440>=480&&c.minute%1440+previewMinutes<=1080;
 return {formed:false,completedOperations,nextOperation:Identity.SPEC[stage].steps[identity.completed.length]??null,
  remainingMismatch:identity.remainingMismatch,action,previewMinutes,
  eligible:eligible('soul',state,stage,action),safeNow:c.safeNow,physicalReady:c.physicalReady,present:c.present,
  windowAvailable,personalDayAvailable:c.personalDayAvailable,historyAvailable:c.historyAvailable,
  reserveRequired:sp.energy,staminaRequired:sp.stamina,affordable:c.stamina!==null&&c.energy>=sp.energy&&c.stamina>=sp.stamina,
  requiresFreshWitness:true,requiresIndependentDecision:true,noSuccessGuaranteed:true};
}
function soulApplicationReadiness(p,state,profiles,c){
 const A=require('./soul-ethical-applications');
 return profiles.map(v=>({scope:structuredClone(v.scope),historicalMastery:v.degree,currentControl:v.currentlyApplicable,
  sameLocalSite:v.scope.site===c.site,physicalReady:c.physicalReady,present:c.present,personalDayAvailable:c.personalDayAvailable,
  safeNow:c.safeNow,requiresFreshWitness:true,requiresIndependentDecision:true,
  testedEnvelopes:v.tested.map(x=>{const sp=A.applicationSpec('pulse',x.minutes,x.radius,p.mechanicalFoundation.baselineAttributes.wis,c.rank,p.mechanicalFoundation.congenitalPhenotype);
   return {radius:x.radius,minutes:x.minutes,...(x.variation?{variation:x.variation}:{}),reserveRequired:sp.reserve,staminaRequired:sp.stamina,
    affordable:c.stamina!==null&&c.energy>=sp.reserve&&c.stamina>=sp.stamina,withinCurrentDay:c.minute%1440+x.minutes<=1440};}),
  noOtherIdentityAccess:true,noSuccessGuaranteed:true}));
}
function historicalSoulPerception(s,p,minute,seal){
 const learned=replay(s,p,'soul',prior(s,p,'soul'),seal)?.learnedPerception;
 return learned&&learned.originalSourceHash===seal&&int(minute,learned.learnedAtMinute,s.world.minutes)?structuredClone(learned):null;
}
function privateStatus(s,p,system){
 if(!p?.[keys[system]])return null;
 const state=replay(s,p,system,prior(s,p,system));
 if(!state)throw Error('Original higher architecture source altered');
 const soulCandidate=s.mechanicsVersion===2&&system==='soul',context=soulCandidate?soulReadinessContext(s,p,state):null,
  soulProfiles=soulCandidate?ApplicationMastery.soulProfiles(p[keys.soul].sessions,s.world.minutes):[];
 const bridgeMastery=s.mechanicsVersion===2&&system==='arcane'?require('./independent-arcane-structural-control').interstitialMastery(s,p,p[keys.arcane].sessions,s.world.minutes):[];
 return {privateToGM:true,system,earnedStage:state.stage,currentEnergy:state.energy,capacity:state.capacity,
  stability:state.stability,...(soulCandidate&&state.learnedPerception?{learnedPerception:state.learnedPerception}:{}),...(s.mechanicsVersion===2&&system==='arcane'?{scopedMastery:require('./independent-arcane-structural-control').allProfiles(p,p[keys.arcane].sessions,s.world.minutes)}:soulCandidate?{scopedMastery:soulProfiles,scopedReadiness:soulApplicationReadiness(p,state,soulProfiles,context)}:{}),...(s.mechanicsVersion===2?{intermediateStages:system==='arcane'?Depth.intermediates(p,s.world.minutes).map(m=>{const mastery=bridgeMastery.find(x=>x.scope.bridge.name===m.name);return {...m,...(mastery?{mastery}:{})};}):Identity.intermediates(p,s.world.minutes)}:{}),...(system==='soul'?{personalApplications:p[keys.soul].sessions.filter(x=>x.source.origin===APPLICATION).map(x=>({kind:x.source.kind,accepted:x.source.accepted,success:x.source.accepted&&(x.source.kind==='revoke'||!!x.source.check?.success),sourceHash:x.seal,minute:x.source.minute,imprintId:x.source.imprintId??null}))}:{}),stages:Object.entries(state.stages).map(([stage,r])=>({
   stage:Number(stage),name:system==='arcane'?Number(stage)===4?'Dynamic Architecture':Arcane.SPEC[stage].name:Soul.SPEC[stage].name,
   points:r.points,strain:r.strain,...(r.architecture?{architecture:structuredClone(r.architecture)}:{}),...(r.identity?{identity:structuredClone(r.identity),...(soulCandidate?{formationReadiness:soulFormationReadiness(p,state,Number(stage),r,context),individualApproaches:p[keys.soul].sessions.filter(x=>x.source.stage===Number(stage)&&x.source.accepted&&x.source.candidateResponse?.complete&&x.source.candidateResponse.individualApproach).map(x=>({operation:x.source.candidateResponse.operation,method:x.source.candidateResponse.individualApproach.method,completedMinute:endOf(x.source)}))}:{})}:{}),formed:!!r.formationSeal,sourceHash:r.formationSeal})),noAutomaticArtOrExternalPower:true};
}
module.exports={ORIGIN,NIGHT,APPLICATION,PERCEPTION,historicalSoulPerception,perceive:(s,p)=>Core.atomic(s,t=>perceive(t,p)),afterSoulDaily,verify,work:(s,p,k)=>s.mechanicsVersion===2?Core.atomic(s,t=>work(t,p,k)):work(s,p,k),afterNight,afterCandidateNight,privateStatus,arcaneControlAccount,afterDaily,usedDay,application:(s,p,k)=>s.mechanicsVersion===2?Core.atomic(s,t=>application(t,p,k)):application(s,p,k),controlWork:(s,p)=>Core.atomic(s,t=>controlWork(t,p))};
