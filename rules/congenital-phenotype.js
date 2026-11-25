'use strict';
// #189 P1 first congenital physiology slice. Catalogue 1; deterministic
// expression fixed at original founding/birth, separate from genotype.
// These are approved-design calibration candidates, not v1 mechanics.
// Do not treat this record as a learned ability or a current condition.
const Crypto=require('node:crypto'),C=require('./congenital-origins'),Q=require('./typed-quantity');
const DOMAIN='beastbound:congenital-phenotype:v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const RULES=Object.freeze({
 'iron-reed-tendons':Object.freeze({penetrance:800,structure:'elastic-tendon-weave',supportedChannel:'aligned-tensile-work'}),
 'facet-sight-membrane':Object.freeze({penetrance:600,structure:'mana-sensitive-membrane',supportedChannel:'available-mana-boundary-signal'}),
 'silent-furnace-physique':Object.freeze({penetrance:1000,structure:'restricted-external-conduits-and-metabolic-tissue',supportedChannel:'metabolic-mechanical-work'})
});
function expressDraw(id,template){
 for(let retry=0;retry<128;retry++){
  const v=Crypto.createHash('sha256').update(JSON.stringify([DOMAIN,String(id.seed),id.actorId,id.originHash,template,'penetrance',retry])).digest().readUInt32BE(0);
  if(v<4294967000)return v%1000;
 }
 throw Error('Fixed phenotype expression sampling exhausted');
}
function derive(id,origin){
 const catalogueVersion=origin.source.catalogueVersion,
  loci=C.catalogue(catalogueVersion).map(t=>{
  const copies=origin.source.kind==='human-founder-pattern'?
   origin.latentVariant?.locus===t.locus?origin.latentVariant.copies:['ordinary','ordinary']:
   origin.loci[t.locus].copies;
  const rule=RULES[t.id],eligible=C.eligibility(copies,t.variant,t.requiredCopies);
  // Uncalibrated structures remain latent, not invented adult function.
  const expressed=!!rule&&eligible==='genetically-eligible'&&expressDraw(id,t.id)<rule.penetrance;
  return {templateId:t.id,geneticEligibility:eligible,
   expression:eligible!=='genetically-eligible'?eligible:expressed?'expressed':'dormant',
   structure:expressed?rule.structure:null,
   ...(catalogueVersion===2?{functionalCalibration:rule?'original-functional-channel':'pending-specific-owner'}:{})};
 });
 const source={origin:DOMAIN,kind:origin.source.kind,actorId:id.actorId,
  individualOriginHash:id.originHash,genotypeSeal:origin.seal,calibrationVersion:catalogueVersion};
 const p={version:2,source,loci};
 return {...p,seal:hash(p)};
}
function founder(id,grouped,origin,catalogueVersion=1){
 if(!C.verifyFounder(origin,id,grouped,catalogueVersion))throw Error('Verified original congenital founder required');
 return derive(id,origin);
}
function birth(id,birthSource,grouped,origin,gParents,cParents,ancestry,cAncestry){
 if(!C.verifyBirth(origin,id,birthSource,grouped,gParents,cParents,ancestry,cAncestry))
  throw Error('Verified original congenital birth required');
 return derive(id,origin);
}
// Consumers must obtain the record through the verified character owner.
// No caller-facing action accepts a phenotype record or a condition factor.
function expressed(p,id){return p.loci.some(l=>l.templateId===id&&l.expression==='expressed');}
function factor(n,label){
 if(!Number.isSafeInteger(n)||n<0||n>1000)throw Error('Invalid '+label+' condition');
 return BigInt(n);
}
function quantity(q,kind){const n=Q.validate(q);if(q.kind!==kind)throw Error('Incompatible physical input');return n;}
// Local single-contact candidate: ONLY aligned tensile work; excess still
// reaches the ordinary injury resolver. No free return of absorbed energy.
function tendonCapture(p,{work,loading,supportWork,tissue=1000,alignment=1000}){
 const w=quantity(work,'impact-work'),support=quantity(supportWork,'impact-work'),
  health=factor(tissue,'tissue'),line=factor(alignment,'alignment');
 const cap=support*health/1000n;
 let absorbed=0n;
 if(expressed(p,'iron-reed-tendons')&&loading==='aligned-tension'){
  const candidate=w*350n*line*health/1000000000n;
  absorbed=candidate<cap?candidate:cap;
 }
 return {absorbed:Q.make('impact-work',absorbed),residual:Q.make('impact-work',w-absorbed),
  requiresOrdinaryLocalHarmResolution:true};
}
// Perception of an ACTUAL offered boundary signal; not magical omniscience.
// Signal values are owner-local per-mille calibration, not skill/rank.
function manaBoundary(p,{distance,signal,occluded,interference,tissue=1000}){
 const mm=quantity(distance,'distance'),strength=factor(signal,'signal'),
  noise=factor(interference,'interference'),health=factor(tissue,'tissue');
 if(typeof occluded!=='boolean')throw Error('Actual signal occlusion required');
 const active=expressed(p,'facet-sight-membrane')&&health>0n;
 const usable=(strength*health/1000n)-noise;
 const detected=active&&!occluded&&mm<=3000n&&usable>=100n;
 return {detected,overload:active&&!occluded&&mm<=3000n&&strength+noise>1500n,
  channel:detected?'mana-boundary':null,noInferredFormulaOrThought:true};
}
// Restriction applies to standard external conduits, not all disciplines,
// styles, inherent bodily capability or other actual learned channels.
function externalConduit(p,kind){
 if(!['ordinary-external-qi','ordinary-external-mana'].includes(kind))
  throw Error('Specific ordinary external conduit required');
 return {allowed:!expressed(p,'silent-furnace-physique'),kind};
}
function metabolicForce(p,{baseline,nutrition=1000,tissue=1000,thermalHeadroom=1000}){
 const n=quantity(baseline,'force'),food=factor(nutrition,'nutrition'),
  health=factor(tissue,'tissue'),heat=factor(thermalHeadroom,'thermal headroom');
 const bonus=expressed(p,'silent-furnace-physique')?n*food*health*heat/1000000000n:0n;
 return {force:Q.make('force',n+bonus),extra:Q.make('force',bonus),
  sustainedWorkStillRequiresActualMetabolicBudget:true};
}
module.exports=Object.freeze({RULES,founder,birth,tendonCapture,manaBoundary,externalConduit,metabolicForce});
