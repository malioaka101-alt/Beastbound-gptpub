'use strict';
// Read-only original owner views, no new mastery ledger or inferred stage.
function read(s,system){
 if(s.mechanicsVersion!==2)return null;
 const p=s.player;
 if(system==='meridian'){const v=require('./meridian-player-circulation').status(s);return {intermediateStages:v.interstitials,scopedMastery:v.profiles,scopedReadiness:v.availability};}
 if(system==='arcane'){const root=require('./arcane-early-capability').permanent(s),v=require('./arcane-structural-control').status(s);return {intermediateStages:[root.circleLattice?.earned,root.fieldMatrix,root.astralCircuit].filter(Boolean),scopedMastery:v.profiles,scopedReadiness:v.availability,interstitialMastery:v.interstitialMastery,supportedMasteryApplications:v.supportedApplications};}
 if(system==='soul'){const phase=p.soul.phase||0,applications=phase>=4?require('./soul-ethical-applications').status(s):null;return {intermediateStages:phase>=3?require('./soul-higher-architecture').intermediates(s):[],scopedMastery:applications?.scopedMastery||[],functionalScopes:{threading:phase>=1?require('./soul-threading').status(s):null,personalStructures:phase>=3?require('./soul-higher-architecture').status(s).stages:[],perception:phase>=1?require('./first-stage-senses').soulStatus(s).verifiedApplications:[],personalImprints:applications?.personalImprints||[],priorSelfHealingAttempts:applications?.priorSelfHealingAttempts||0,priorBoundedDomainAttempts:applications?.priorBoundedDomainAttempts||0}};}
 if(system==='body'){const ready=p.body.cycles.includes('Organ Cycle'),v=ready?require('./body-living-physiques').status(s):null;return {intermediateStages:v?.intermediateStages||[],scopedMastery:v?.scopedMastery||[],functionalScopes:{organIntegration:p.body.cycles.length>=2?require('./disciplines').organStatus(s):null,specialisations:v?.specialisations||[],adaptiveExpression:v?.currentAdaptiveExpression||null,constitutionMaintenance:v?.constitutionMaintenance||null}};}
 if(system==='rift'){
  const step=p.rift.step||0,v=step>=3?require('./rift-fold-step').status(s):null,
   weave=step>=4?require('./rift-boundary-weaving').status(s):null,
   domain=step>=8?require('./rift-boundary-domain').status(s):null,
   pocket=step>=5?require('./rift-pocket-architecture').status(s):null,
   adapt=step>=5?require('./rift-adaptation').status(s):null,
   walk=step>=7?require('./rift-realm-walking').status(s):null;
  const Construction=require('./rift-weave-capability'),weaves=weave?.constructionScopes||[],domains=domain?.constructionScopes||[];
  return {intermediateStages:[...(v?.intermediateStages||[]),...(pocket?.intermediateStages||[]),...(step>=6?require('./rift-adaptation').intermediates(s):[])],
   scopedMastery:[...require('./first-stage-senses').riftMastery(s),...(step>=2?require('./rift-anchors').orientationMastery(s):[]),...(v?.scopedMastery||[]),...Construction.masteryScopes(weaves),...(pocket?.scopedMastery||[]),...(adapt?require('./rift-adaptation-capability').mastery(s.table?.realm?.riftAdaptation?.attempts||[],s.world.minutes,domain?s.table.realm.riftDomains?.attempts||[]:[]):[]),...(walk?.scopedMastery||[]),...Construction.masteryScopes(domains,'domain')],functionalScopes:{boundaryWeaving:weaves,boundaryDomains:domains,pockets:pocket?.constructionScopes||[],realmWalking:walk?.routeScope||null,
    adaptation:adapt?.functionalExposure?{established:adapt.functionalExposure.formations.length>0,completedExposureCount:adapt.functionalExposure.tested.length}:null}};
 }
 return null;
}
module.exports=Object.freeze({read});
