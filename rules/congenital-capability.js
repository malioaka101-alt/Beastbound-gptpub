'use strict';
// #189: private, source-verified congenital capability projection.
// Descriptor and conditional upper envelopes, not an actual contact,
// nutritional assessment, cast, wound resolution or new resource owner.
const Character=require('./character'),P=require('./congenital-phenotype'),Q=require('./typed-quantity');
function readPlayer(s){
 const phenotype=Character.candidatePhenotype(s);
 const f=s.player.capabilityProfile.physicalBaseline;
 const baseline=require('./individual-physical-baseline').atAge(f.matureReference,s.player.age<=120?s.player.age:0);
 const p=s.table?.combatants?.player;
 if(!p||!Array.isArray(p.wounds)||p.wounds.length!==3||p.wounds.some(x=>!Number.isInteger(x)||x<0)||
  p.stamina!==s.player.stamina||!Number.isInteger(p.stamina)||p.stamina<0)
  throw Error('Original current congenital host condition required');
 const expressed=phenotype.loci.filter(x=>x.expression==='expressed').map(x=>x.templateId);
 const channels={};
 if(expressed.includes('iron-reed-tendons')){
  // Exact original phenotype law: express the conditional coefficient,
  // not a generic body durability multiplier. No supported work cap
  // inferred from global impact tolerance.
  const sample=P.tendonCapture(phenotype,{work:Q.make('impact-work',1000n),
   supportWork:Q.make('impact-work',1000n),loading:'aligned-tension',tissue:1000,alignment:1000});
  channels.tendon={idealCapturePermille:Number(Q.validate(sample.absorbed)),supportedLoading:'aligned-tension',
   supportedWorkCap:null,actualCapture:null,doesNotApplyToCutOrCrush:true,
   missing:['local-tendon-condition','contact-load-and-alignment','actual-structural-work-cap']};
 }
 if(expressed.includes('facet-sight-membrane')){
  const sig={signal:500,interference:0,occluded:false,tissue:1000};
  if(!P.manaBoundary(phenotype,{...sig,distance:Q.make('distance',3000n)}).detected||
   P.manaBoundary(phenotype,{...sig,distance:Q.make('distance',3001n)}).detected)
   throw Error('Original membrane range law changed; reconcile projection');
  channels.manaBoundary={idealRangeLimit:Q.make('distance',3000n),actualDetection:null,
   noGenericSensoryMultiplier:true,missing:['actual-mana-signal','distance-and-occlusion','interference','local-membrane-condition']};
 }
 if(expressed.includes('silent-furnace-physique')){
  const f=baseline?.force||null;
  const bound=f?P.metabolicForce(phenotype,{baseline:f,nutrition:1000,tissue:1000,thermalHeadroom:1000}):null;
  const meal=require('./candidate-meal-support').read(s);
  // Recency is only partial evidence, not the nutrition parameter. Never
  // promote this ceiling to current force without local tissue/heat/budget.
  channels.metabolic={unrefinedReference:f,idealUnrefinedForceCeiling:bound?.force||null,
   recentConsumedFoodSupport:meal,
   extraMetabolicAllocation:require('./candidate-metabolic-work').read(s),
   actualForce:null,sustainedWork:null,noCultivationMultiplierStacked:true,
   missing:['actual-nutrition','local-metabolic-tissue-condition','thermal-headroom','general-metabolic-work-budget']};
 }
 if(expressed.includes('tidal-marrow')){
  const T=require('./tidal-marrow'),eligible=T.eligible(phenotype);
  channels.marrow={isolatedSupportedAnatomy:eligible,storage:eligible?require('./candidate-metabolic-work').read(s):null,
   actualForce:null,actualBoneInjuryTolerance:null,noAutomaticRefillOrPassiveForceGrant:true,
   missing:eligible?['actual-local-skeletal-support','actual-compatible-load','general-metabolic-budget']:['mixed-anatomy-reconciliation']};
 }
 if(expressed.includes('lantern-blood')){
  const L=require('./lantern-blood'),eligible=L.eligible(phenotype);
  channels.luminous={isolatedSupportedAnatomy:eligible,substrate:eligible?require('./candidate-metabolic-work').read(s):null,
   actualOngoingEmission:false,actualDetection:null,privateVisibilityNotInferred:true,
   missing:eligible?['actual-local-light-path','actual-paid-emission-interval']:['mixed-anatomy-reconciliation']};
 }
 if(expressed.includes('hollow-scale-membrane')){
  const H=require('./hollow-scale-membrane'),eligible=H.eligible(phenotype);
  channels.membrane={isolatedSupportedAnatomy:eligible,thermalAccount:eligible?require('./candidate-metabolic-work').read(s):null,
   actualLocalTolerance:null,actualPassiveProtection:null,noAutomaticTransformation:true,
   missing:eligible?['actual-local-scale-material-tolerance','actual-compatible-flex-respiration','actual-heat-sink']:['mixed-anatomy-reconciliation']};
 }
 if(expressed.includes('resonant-kin-archive'))channels.patternRecognition={
  supportedAcquisition:'actual-preserved-page-with-verified-ownership-or-permitted-supervision',
  conditionalAdditionalLearningModifier:1,actualLearnedMethod:null,actualArchiveRights:null,
  noInheritedLearnedMemoryOrMastery:true,noAutomaticAccess:true};
 if(expressed.some(x=>x==='twin-organ-covenant'||x==='twin-organ-covenant-sensor')){
  const T=require('./twin-organ-covenant'),eligible=T.eligible(phenotype);
  channels.coupledOrgans={outputExpressed:expressed.includes('twin-organ-covenant'),sensorExpressed:expressed.includes('twin-organ-covenant-sensor'),isolatedCompatiblePair:eligible,
   sharedMetabolism:eligible?require('./candidate-metabolic-work').read(s):null,actualSignal:null,actualDetection:null,noPassiveSensingOrReserveGrant:true,
   missing:eligible?['actual-local-contact','separate-organ-space','shared-feedback-limit']:['co-expression-or-mixed-anatomy-reconciliation']};
 }
 if(P.voidLoad(phenotype))channels.voidLoad={restrictedConduit:'ordinary-external-mana',available:false,
  isolatedSpatialCompatibility:require('./void-load-constitution').eligible(phenotype),actualAlternateOrgan:null,actualSpatialCapability:null,
  supportedContext:'earned-local-fold-with-witnessed-mana-conduit-interference',noReserveConversion:true,noAutomaticSpatialPower:true};
 return {version:2,actorId:phenotype.source.actorId,sourcePhenotypeSeal:phenotype.seal,
  expressedTemplates:expressed,channels,conduits:{
   qi:P.externalConduit(phenotype,'ordinary-external-qi').allowed,
   mana:P.externalConduit(phenotype,'ordinary-external-mana').allowed},
  knownCondition:{status:p.status,stamina:p.stamina,wounds:[...p.wounds]},
  noActualOutputGranted:true,privateToGM:true};
}
module.exports=Object.freeze({readPlayer});
