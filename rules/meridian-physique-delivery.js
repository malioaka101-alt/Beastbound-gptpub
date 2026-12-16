'use strict';
// Stage VII tissue-local delivery evidence only. Original sustained
// technique learner, tactical defence and Combat.attack own consequences.
const Crypto=require('node:crypto'),Web=require('./meridian-web-capability');
const GUARD='physique_sustained_reinforcement',BURST='physique_contact_burst',
 DOMAIN_GUARD='domain_sustained_reinforcement',CONSTITUTION_BURST='constitution_contact_burst',
 ORIGIN='source-earned-integrated-tissue-delivery-v2',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 need=(x,m)=>{if(!x)throw Error('Original integrated tissue delivery '+m);};
const regions=['trunk','left-arm','right-arm','left-leg','right-leg'];
function root(s,original,id,minute,prior,circuit=null,advancedPrior=null){
 const guard=id===GUARD||id===DOMAIN_GUARD,burst=id===BURST||id===CONSTITUTION_BURST;
 const f=original.earnedPhysique?.formed,anatomy=f?.root?.anatomy,
  [kind,region]=(anatomy?.tissueKey||'').split(':');
 need((guard||burst)&&f&&f.completedMinute<=minute&&
  anatomy.kind==='ordinary'&&['muscle','bone','tendon','skin'].includes(kind)&&regions.includes(region),
  'requires a completed ordinary contact-supporting integrated tissue');
 need(!burst||['left-arm','right-arm'].includes(region)&&kind!=='skin',
  'contact burst requires an actually integrated arm muscle, tendon or bone');
 const priorId=guard?'web_sustained_reinforcement':'dantian_sea_contact_burst';
 need(prior?.id===priorId&&prior.learnedAtMinute<=minute,
  'requires the separately learned prior technique before the new expression');
 const route=Web.routeProof(s,original.earnedWeb,f.routeId,minute);
 need(eq(route,f.root.route)&&
  (!guard||circuit&&circuit.legs.some(x=>x.routeId===f.routeId)&&hash(circuit)===prior.gateSourceHash),
  'integrated route must support the original learned delivery circuit');
 let advanced=null;
 if(id===DOMAIN_GUARD||id===CONSTITUTION_BURST){
  const domain=original.earnedDomain?.formed,constitution=original.earnedConstitution?.formed;
  need(domain&&domain.completedMinute<=minute&&domain.root.interfaceId===f.interfaceId&&
   domain.root.interfaceSeal===f.interfaceSeal&&eq(domain.root.route,route),
   'requires the same individually formed Domain and integrated route');
  const expected=guard?GUARD:BURST;
  need(advancedPrior?.id===expected&&advancedPrior.learnedAtMinute<=minute,
   'requires the separately learned prior integrated expression');
  if(!guard)need(constitution&&constitution.completedMinute<=minute&&
   constitution.root.domainFormationSeal===domain.sourceSeal&&constitution.root.tissueId===f.interfaceId&&
   constitution.root.tissueSeal===f.interfaceSeal&&eq(constitution.root.route,route),
   'requires the same actually transformed constitutional tissue');
  advanced={stage:guard?8:9,domainId:domain.domainId,domainFormationSeal:domain.sourceSeal,
   domainCompletedMinute:domain.completedMinute,radiusMetres:domain.radiusMetres,
   priorTechniqueId:expected,priorLessonSeal:advancedPrior.attemptSeal,priorSourceHash:advancedPrior.gateSourceHash,
   priorLearnedMinute:advancedPrior.learnedAtMinute,...(!guard?{constitutionId:constitution.constitutionId,
    constitutionFormationSeal:constitution.sourceSeal,constitutionCompletedMinute:constitution.completedMinute}:{}),
   noExternalFieldOrAutomaticTransformation:true};
 }
 return {origin:ORIGIN,techniqueId:id,formationSeal:f.sourceSeal,formedMinute:f.completedMinute,
  interfaceId:f.interfaceId,interfaceSeal:f.interfaceSeal,route,tissueKey:anatomy.tissueKey,region,
  priorTechniqueId:priorId,priorLessonSeal:prior.attemptSeal,priorSourceHash:prior.gateSourceHash,
  priorLearnedMinute:prior.learnedAtMinute,noNewOrganOrFreeTrait:true,...(advanced?{advanced}:{})};
}
function line(d,x){
 return d?.tissueDeliveryRootHash===hash(x)&&d.tissueInterfaceSeal===x.interfaceSeal&&
  d.actualDeliveredTissueKey===x.tissueKey&&prose(d.actualLocalDeliveryAndReturnFlowObservation)&&
  prose(d.actualLocalPressureAndToleranceObservation)&&d.noAutomaticWholeBodyProtectionOrNewTrait===true&&(!x.advanced||
   d.advancedFormationSeal===(x.advanced.constitutionFormationSeal??x.advanced.domainFormationSeal)&&
   d.priorIntegratedLessonSeal===x.advanced.priorLessonSeal&&
   prose(d.actualAdvancedDeliveryAndLimitingObservation)&&d.noExternalFieldOrAutomaticTransformation===true);
}
function defence(d,x,{reached,native}){
 need(line(d,x)&&Object.hasOwn(d,'observedIncomingContactRegion')&&
  (d.observedIncomingContactRegion===null||regions.includes(d.observedIncomingContactRegion))&&
  prose(d.actualContactRegionObservation),'actual local delivery and observed incoming contact region required');
 const matched=reached===true&&!native&&d.observedIncomingContactRegion===x.region;
 return {origin:ORIGIN,rootHash:hash(x),interfaceSeal:x.interfaceSeal,region:x.region,
  observedIncomingContactRegion:d.observedIncomingContactRegion,matched,
  noWholeBodyOrForceConversion:true};
}
function burstLine(d,x){
 return line(d,x)&&d.actualContactCarrierRegion===x.region&&
  prose(d.actualIntegratedContactCarrierObservation)&&d.noProjectionOrSecondTechnique===true;
}
module.exports=Object.freeze({GUARD,BURST,DOMAIN_GUARD,CONSTITUTION_BURST,ORIGIN,root,line,defence,burstLine});
