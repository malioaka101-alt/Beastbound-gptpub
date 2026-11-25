'use strict';
// Original independent human-founder anatomy, never the player's phenotype.
// Nonhuman body plans require their own verified owner; do not invent organs.
const Foundation=require('../world/person-mechanical-foundations'),Physique=require('./meridian-physique-capability');
const prose=x=>typeof x==='string'&&x.trim().length>=24&&x.length<=900;
const need=x=>{if(!x)throw Error('Actual independent tissue and biological overload source required');};
function anatomy(s,p,source,minute){
 const w=s.table?.realm,f=p?.mechanicalFoundation,phenotype=f?.congenitalPhenotype;
 need(s.mechanicsVersion===2&&w&&f?.version===2&&Foundation.verify(w,p)&&
  phenotype?.source?.kind==='human-founder-pattern'&&phenotype.source.actorId===p.actorId&&
  phenotype.source.individualOriginHash===p.originHash&&
  (p.birthSource.species===undefined||p.birthSource.species==='human')&&
  Number.isSafeInteger(minute)&&minute>=Math.max(p.birthSource.day*1440,p.birthSource.worldMinute??0)&&minute<=s.world.minutes&&
  source&&typeof source==='object'&&!Array.isArray(source));
 const root={actorId:p.actorId,individualOriginHash:p.originHash,foundationSeal:f.seal,phenotypeSeal:phenotype.seal};
 if(source.kind==='ordinary'){
  need(Object.keys(source).sort().join('|')==='kind|tissueKey'&&Physique.ordinary.includes(source.tissueKey));
  return {...root,kind:'ordinary',tissueKey:source.tissueKey,noCreatedOrgan:true};
 }
 need(source.kind==='congenital'&&Object.keys(source).sort().join('|')==='kind|templateId'&&typeof source.templateId==='string');
 const locus=phenotype.loci.find(x=>x.templateId===source.templateId);
 need(locus?.expression==='expressed'&&typeof locus.structure==='string'&&locus.structure.length>0);
 return {...root,kind:'congenital',tissueKey:'congenital:'+locus.templateId,templateId:locus.templateId,structure:locus.structure,noNewTraitOrConduit:true};
}
function proof(s,p,d,minute){
 const a=anatomy(s,p,d?.anatomySource,minute);
 need(d.architectureScope?.tissueId===a.tissueKey.replace(/:/g,'-')&&
  d.actualExistingTissueAndManaCompatibility===true&&d.noNewTraitOrganOrExternalConduit===true&&
  d.noBypassOfCongenitalRestrictions===true&&prose(d.actualNerveOrSensoryResponse)&&prose(d.biologicalOverloadLimit));
 return a;
}
module.exports=Object.freeze({anatomy,proof});
