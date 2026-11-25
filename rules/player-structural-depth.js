'use strict';
// Read-only original owner views, no new mastery ledger or inferred stage.
function read(s,system){
 if(s.mechanicsVersion!==2)return null;
 const p=s.player;
 if(system==='meridian'){const v=require('./meridian-player-circulation').status(s);return {intermediateStages:v.interstitials,scopedMastery:v.profiles,scopedReadiness:v.availability};}
 if(system==='arcane'){const root=require('./arcane-early-capability').permanent(s),v=require('./arcane-structural-control').status(s);return {intermediateStages:[root.circleLattice?.earned,root.fieldMatrix,root.astralCircuit].filter(Boolean),scopedMastery:v.profiles,interstitialMastery:v.interstitialMastery,supportedMasteryApplications:v.supportedApplications};}
 if(system==='soul'){const phase=p.soul.phase||0;return {intermediateStages:phase>=3?require('./soul-higher-architecture').intermediates(s):[],scopedMastery:phase>=4?require('./soul-ethical-applications').status(s).scopedMastery||[]:[]};}
 if(system==='body'){const ready=p.body.cycles.includes('Organ Cycle'),v=ready?require('./body-living-physiques').status(s):null;return {intermediateStages:v?.intermediateStages||[],scopedMastery:v?.scopedMastery||[]};}
 if(system==='rift'){const step=p.rift.step||0,v=step>=3?require('./rift-fold-step').status(s):null;return {intermediateStages:[...(v?.intermediateStages||[]),...(step>=5?require('./rift-pocket-architecture').intermediates(s):[]),...(step>=6?require('./rift-adaptation').intermediates(s):[])],scopedMastery:v?.scopedMastery||[]};}
 return null;
}
module.exports=Object.freeze({read});
