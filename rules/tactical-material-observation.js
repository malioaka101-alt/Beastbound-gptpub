'use strict';
// P4: player-known historical *appearance*, not an omniscient
// structural health scan. Combat material law owns all work/capacities.
// A previous visible strike was personally experienced, but doesn't
// certify future safety, passages, repair, collapse or strangers' plans.
const Crypto=require('node:crypto'),Continuity=require('./tactical-material-continuity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const V2='tactical-v2';
function at(s,site){
 if(s?.mechanicsVersion!==2||typeof site!=='string'||!site||
  !s.world||!s.table)return {originalEncounterTraces:[],
   noPrivateStructuralCapacity:true,noCurrentSafetyGuaranteed:true};
 const recorded=Continuity.all(s),known=recorded[site]||{},
  traces=new Map(),history=s.table.tacticalEncounterHistory||[];
 for(const row of history){
  const q=row?.source,b=q?.battle;
  if(!q||row.seal!==hash(q))throw Error('Unsealed original material encounter');
  if(b?.mode!==V2||b?.tacticalOpening?.source?.location!==site||
   b?.tacticalActions?.initial?.tacticalMaterialsStart===undefined)continue;
  for(const action of b.tacticalActions.rows||[]){
   const material=action?.source?.result?.obstruction?.materialResponse;
   if(!material)continue;
   if(action.seal!==hash(action.source)||typeof material.featureId!=='string'||
    material.sourceHash!==known[material.featureId]?.sourceHash)
    throw Error('Previous physical contact is not the original known surface');
   traces.set(material.featureId,{
    featureId:material.featureId,originallyWitnessedSurface:true,
    originallyWitnessedLocation:site,
    lastVisibleFace:material.primaryFace,
    visiblyFracturedDuringContact:material.materialFailure===true,
    lastWitnessedMinute:q.started,
    noCurrentGapOrRouteInferred:true,
    noExactWorkStrengthOrUnwitnessedRepairsReported:true});
  }
 }
 // During this actual current fight a committed action can also leave
 // a personally witnessed trace, even before the battle has closed.
 const battle=s.battle;
 if(battle?.mode===V2&&battle.tacticalOpening?.source?.location===site){
  for(const action of battle.tacticalActions?.rows||[]){
   const m=action.source?.result?.obstruction?.materialResponse;
   if(!m)continue;
   if(action.seal!==hash(action.source)||
    m.sourceHash!==battle.tacticalMaterials?.[m.featureId]?.sourceHash)
    throw Error('Current physical observation lacks original material source');
   traces.set(m.featureId,{
    featureId:m.featureId,originallyWitnessedSurface:true,
    originallyWitnessedLocation:site,lastVisibleFace:m.primaryFace,
    visiblyFracturedDuringContact:m.materialFailure===true,
    lastWitnessedMinute:s.world.minutes,
    noCurrentGapOrRouteInferred:true,
    noExactWorkStrengthOrUnwitnessedRepairsReported:true});
  }
 }
 return {originalEncounterTraces:[...traces.values()].sort((a,b)=>
   a.featureId.localeCompare(b.featureId)).slice(0,50),
  previousContactNotAFreshInspection:true,
  otherFeaturesNotAssessed:true,noPrivateStructuralCapacity:true,
  noCurrentSafetyGuaranteed:true,
  noIndependentlyObservedRepairOrCollapseInferred:true};
}
module.exports=Object.freeze({at});
