'use strict';
// #189 P1 first congenital physiology slice. Catalogue 1; deterministic
// expression fixed at original founding/birth, separate from genotype.
// These are approved-design calibration candidates, not v1 mechanics.
// Do not treat this record as a learned ability or a current condition.
const Crypto=require('node:crypto'),C=require('./congenital-origins'),Q=require('./typed-quantity');
const DOMAIN='beastbound:congenital-phenotype:v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const RULES=Object.freeze({
 'glassroot-circulation':Object.freeze({penetrance:650,structure:'fine-low-turbulence-qi-valves',supportedChannel:'low-pressure-local-circulation'}),
 'prismatic-core':Object.freeze({penetrance:650,structure:'isolatable-mana-mode-geometry',supportedChannel:'earned-isolated-channel-regulation'}),
 'seam-listener':Object.freeze({penetrance:650,structure:'boundary-tension-sensitive-organ',supportedChannel:'actual-local-boundary-reading'}),
 'far-anchor-nerves':Object.freeze({penetrance:650,structure:'spatial-reference-sensitive-nerves',supportedChannel:'earned-local-anchor-bearing'}),
 'iron-reed-tendons':Object.freeze({penetrance:800,structure:'elastic-tendon-weave',supportedChannel:'aligned-tensile-work'}),
 'facet-sight-membrane':Object.freeze({penetrance:600,structure:'mana-sensitive-membrane',supportedChannel:'available-mana-boundary-signal'}),
 'silent-furnace-physique':Object.freeze({penetrance:1000,structure:'restricted-external-conduits-and-metabolic-tissue',supportedChannel:'metabolic-mechanical-work'})
});
// Catalogue 3 adds calibrated structures without changing a single
// previously founded catalogue-1/2 phenotype or inherited locus.
const RULES_THREE=Object.freeze({...RULES,
 'storm-vein-alternation':Object.freeze({penetrance:650,structure:'paired-conductive-pressure-responsive-pathways',supportedChannel:'earned-linked-circulation-transitions'}),
 'echo-lattice-core':Object.freeze({penetrance:650,structure:'short-lived-mana-pattern-response-lattice',supportedChannel:'recent-executed-compatible-regulation-pattern'})
});
const RULES_FOUR=Object.freeze({...RULES_THREE,
 'sovereign-soul-weave':Object.freeze({penetrance:650,structure:'layered-self-boundary-with-isolated-regulation',supportedChannel:'earned-self-stabilisation-and-restricted-close-resonance'})
});
const RULES_FIVE=Object.freeze({...RULES_FOUR,
 'fold-shell-skin':Object.freeze({penetrance:650,structure:'short-shear-tolerant-outer-tissue',supportedChannel:'bounded-local-fold-shear'})
});
const RULES_SIX=Object.freeze({...RULES_FIVE,
 'rootward-lineage':Object.freeze({penetrance:650,structure:'ground-coupled-load-transfer-tissue',supportedChannel:'bounded-direct-soil-contact'})
});
// Catalogue VII: isolated candidate Deep-Basin containment and return.
// Historical I–VI remain immutable. No live-campaign migration.
const RULES_SEVEN=Object.freeze({...RULES_SIX,
 'deep-basin-dantian':Object.freeze({penetrance:650,structure:'enlarged-low-leakage-lower-containment-tissue',supportedChannel:'earned-lower-dantian-containment-and-return'})
});
// Catalogue VIII: isolated candidate additional Qi return fibres.
// Earlier catalogue rules immutable; no live-campaign migration.
const RULES_EIGHT=Object.freeze({...RULES_SEVEN,
 'thousand-current-meridian':Object.freeze({penetrance:650,structure:'three-tissue-supported-parallel-return-branches',supportedChannel:'mapped-distinct-concurrent-local-circulation'})
});
// Staged IX only; finite registry still ends at VIII. Candidate penetrance
// and functional label become reachable only after the actual owner passes.
const RULES_NINE=Object.freeze({...RULES_EIGHT,
 'hollow-crown-core':Object.freeze({penetrance:650,structure:'empty-centre-external-concentric-mana-coupling',supportedChannel:'bounded-direct-ambient-network-delivery'})
});
// Prospective X retains every earlier expressed channel. Its registration
// is deliberately separate from this mechanical implementation.
const RULES_TEN=Object.freeze({...RULES_NINE,
 'quiet-horizon-soul':Object.freeze({penetrance:650,structure:'low-emission-sensitive-spiritual-interface',supportedChannel:'faint-local-resonance-and-restrained-outward-output'})
});
// Prospective XI extends X; no production registration until acceptance.
const RULES_ELEVEN=Object.freeze({...RULES_TEN,
 'mirror-thread-anatomy':Object.freeze({penetrance:650,structure:'contact-responsive-own-thread-sensing',supportedChannel:'permitted-resonant-contact-self-correction'})
});
// Prospective XII, retained earlier versions unchanged.
const RULES_TWELVE=Object.freeze({...RULES_ELEVEN,
 'twin-current-identity':Object.freeze({penetrance:650,structure:'cooperating-conscious-control-pathways',supportedChannel:'paid-secondary-maintenance-during-one-primary-action'})
});
// Prospective XIII; earlier expression records unchanged.
const RULES_THIRTEEN=Object.freeze({...RULES_TWELVE,
 'tidal-marrow':Object.freeze({penetrance:650,structure:'slow-metabolic-compound-marrow-storage',supportedChannel:'finite-food-derived-metabolic-work-and-depleted-load-tolerance'})
});
// Prospective XIV; historical calibration remains immutable.
const RULES_FOURTEEN=Object.freeze({...RULES_THIRTEEN,
 'lantern-blood':Object.freeze({penetrance:650,structure:'circulating-luminous-compounds-and-local-light-sensitive-tissue',supportedChannel:'paid-local-bioluminescence-and-bounded-sight'})
});
// Prospective XV, no production registration.
const RULES_FIFTEEN=Object.freeze({...RULES_FOURTEEN,
 'hollow-scale-membrane':Object.freeze({penetrance:650,structure:'reversible-local-scale-microstructure',supportedChannel:'bounded-thermal-transfer-and-paid-reversion'})
});
// Prospective XVI: inherited recognition, never inherited learned content.
const RULES_SIXTEEN=Object.freeze({...RULES_FIFTEEN,
 'resonant-kin-archive':Object.freeze({penetrance:650,structure:'inherited-pattern-recognition-interface',supportedChannel:'actual-family-preserved-pattern-reconstruction'})
});
const RULES_SEVENTEEN=Object.freeze({...RULES_SIXTEEN,
 'twin-organ-covenant':Object.freeze({penetrance:650,structure:'metabolic-output-organ',supportedChannel:'coupled-local-biological-output'}),
 'twin-organ-covenant-sensor':Object.freeze({penetrance:650,structure:'complementary-feedback-sensory-organ',supportedChannel:'coupled-local-signal-regulation'})
});
// Prospective XVIII. Ordinary external Mana conduction is absent, not a new reserve.
const RULES_EIGHTEEN=Object.freeze({...RULES_SEVENTEEN,
 'void-load-constitution':Object.freeze({penetrance:650,structure:'absent-ordinary-external-mana-conduit',supportedChannel:'local-spatial-fold-without-mana-conduit-interference'})
});
const rulesFor=(version=1)=>{
 if(!C.supportsCatalogue(version))throw Error('Unsupported congenital catalogue version');
 return version===18?RULES_EIGHTEEN:version===17?RULES_SEVENTEEN:version===16?RULES_SIXTEEN:version===15?RULES_FIFTEEN:version===14?RULES_FOURTEEN:version===13?RULES_THIRTEEN:version===12?RULES_TWELVE:version===11?RULES_ELEVEN:version===10?RULES_TEN:version===9?RULES_NINE:version===8?RULES_EIGHT:version===7?RULES_SEVEN:version===6?RULES_SIX:version===5?RULES_FIVE:version===4?RULES_FOUR:version===3?RULES_THREE:RULES;
};
// Grounded load is NOT muscle force. A real local contact must supply
// both ordinary interface capacity and independent terrain capacity.
// The inherited interface may transfer more force through direct firm
// rootable soil contact, but cannot strengthen the substrate or the body.
function groundedSupport(p,input){
 if(!input||Object.keys(input).sort().join('|')!=='contact|observation|ordinaryContactLimit|surface|terrainLimit'||
  !['direct-sole','mediated','detached'].includes(input.contact)||
  !['firm-rootable-soil','other-supported-surface','unstable-soil'].includes(input.surface)||
  typeof input.observation!=='string'||input.observation.trim().length<25||input.observation.length>900)
  throw Error('Actual bounded ground-contact and terrain observation required');
 const contact=quantity(input.ordinaryContactLimit,'force'),terrain=quantity(input.terrainLimit,'force');
 const active=expressed(p,'rootward-lineage')&&input.contact==='direct-sole'&&input.surface==='firm-rootable-soil';
 const interfaceLimit=input.contact==='detached'?0n:active?contact*1250n/1000n:contact;
 return Q.make('force',interfaceLimit<terrain?interfaceLimit:terrain);
}
// Short, locally measured exposure only. Severe failure still wounds.
function foldStrain(p,check,distance,risk){
 if(check.degree!=='severe failure')return 0;
 return expressed(p,'fold-shell-skin')&&Number.isInteger(distance)&&distance>=1&&distance<=4&&[0,3].includes(risk)?3:6;
}
function selfStability(p,before,check){
 if(!expressed(p,'sovereign-soul-weave'))return null;
 // The original self-owned therapy repairs a functioning layered
 // boundary more effectively; severe collapse under existing instability
 // is more consequential. Never additional Reserve or other-soul access.
 return check.success?Math.min(100,before+(before>=65?3:2)):
  check.degree==='severe failure'?Math.max(1,before-(before<65?2:1)):before;
}
// Native local perception: an ordinary known living signature is not a
// weak signal merely because the observer has this anatomy. Own subtle
// impulses and a genuinely present quiet emitter are the bounded inputs.
function quietHorizon(p){return expressed(p,'quiet-horizon-soul');}
function soulSensitivity(observer,emitter,scope){
 if(!['self','nearby','ordinary-nearby'].includes(scope))throw Error('Actual local Soul perception scope required');
 const weak=scope==='self'||scope==='nearby'&&quietHorizon(emitter);
 return (weak&&quietHorizon(observer)?2:0)-(scope==='nearby'&&quietHorizon(emitter)?2:0);
}
// Broad actively maintained output must overcome low spontaneous emission.
// The original field range, check, actual reserve and stamina still govern.
function soulOutputCost(p,radius){
 if(!Number.isSafeInteger(radius)||radius<1)throw Error('Actual bounded spiritual output radius required');
 return quietHorizon(p)?Math.ceil(radius/3):0;
}
function voidLoad(p){return expressed(p,'void-load-constitution');}
function twinOrgan(p){return expressed(p,'twin-organ-covenant')&&expressed(p,'twin-organ-covenant-sensor');}
function resonantKinArchive(p){return expressed(p,'resonant-kin-archive');}
function hollowScale(p){return expressed(p,'hollow-scale-membrane');}
function lanternBlood(p){return expressed(p,'lantern-blood');}
function tidalMarrow(p){return expressed(p,'tidal-marrow');}
function twinCurrent(p){return expressed(p,'twin-current-identity');}
function mirrorThread(p){return expressed(p,'mirror-thread-anatomy');}
// Only a supported, actually witnessed contact context supplied by the
// original pair owner may alter self-regulation. No second check or pool.
function mirrorThreadControl(p,contact){
 if(!mirrorThread(p)||!contact)return {modifier:0,humanFeedbackDelta:0};
 if(!['baseline','matched-pattern','unfamiliar-disturbance'].includes(contact.interference))
  throw Error('Actual Mirror-Thread interference assessment required');
 return contact.interference==='matched-pattern'&&contact.priorSeal?{modifier:2,humanFeedbackDelta:-1}:
  contact.interference==='unfamiliar-disturbance'?{modifier:-2,humanFeedbackDelta:1}:{modifier:0,humanFeedbackDelta:0};
}
function resonanceControl(p,target){
 // Ordinary coordination/recognition is unaffected. Actual shared energy
 // synchronisation and deeper links must overcome the isolated boundary.
 return expressed(p,'sovereign-soul-weave')&&target>=3?-2:0;
}
function expressDraw(id,template){
 for(let retry=0;retry<128;retry++){
  const v=Crypto.createHash('sha256').update(JSON.stringify([DOMAIN,String(id.seed),id.actorId,id.originHash,template,'penetrance',retry])).digest().readUInt32BE(0);
  if(v<4294967000)return v%1000;
 }
 throw Error('Fixed phenotype expression sampling exhausted');
}
function derive(id,origin){
 const catalogueVersion=origin.source.catalogueVersion,
  loci=C.geneticLoci(catalogueVersion).map(t=>{
  const copies=origin.source.kind==='human-founder-pattern'?
   origin.latentVariant?.locus===t.locus?origin.latentVariant.copies:origin.secondaryVariant?.locus===t.locus?origin.secondaryVariant.copies:['ordinary','ordinary']:
   origin.loci[t.locus].copies;
  const rule=rulesFor(catalogueVersion)[t.id],eligible=C.eligibility(copies,t.variant,t.requiredCopies);
  // Uncalibrated structures remain latent, not invented adult function.
  const expressed=!!rule&&eligible==='genetically-eligible'&&expressDraw(id,t.id)<rule.penetrance;
  return {templateId:t.id,geneticEligibility:eligible,
   expression:eligible!=='genetically-eligible'?eligible:expressed?'expressed':'dormant',
   structure:expressed?rule.structure:null,
   ...(catalogueVersion>=2?{functionalCalibration:rule?'original-functional-channel':'pending-specific-owner'}:{})};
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
// Reconcile only the actual, isolated Rootward ground-transfer interface.
// This is never permission to project other expressed anatomy or power.
function rootwardOnly(p){
 if(!C.supportsCatalogue(p?.source?.calibrationVersion,6)||!Array.isArray(p.loci))return false;
 const active=p.loci.filter(l=>l.expression==='expressed');
 return active.length===1&&active[0].templateId==='rootward-lineage';
}
function expressed(p,id){return !!p?.loci?.some(l=>l.templateId===id&&l.expression==='expressed');}
// These local laws are consumed only inside existing, source-verified
// exercises. No generic attribute/stat change, no extra reserve or roll.
// Fresh catalogue-2 development identities only: catalogue 1 unchanged.
function glassrootControl(p,scope,pressure){
 if(!expressed(p,'glassroot-circulation')||!['gate','gate-weave','route','circuit','synthesis'].includes(scope?.application))return 0;
 if(![1,2,3].includes(pressure))throw Error('Actual scoped circulation pressure required');
 return pressure===1?2:pressure===3?-2:0;
}
// An existing multi-passage circulation exercise can make use of the
// paired tissue response. It creates no passage, simultaneous flow or
// extra energy. The original witnessed sequence and anatomy are verified
// by the circulation owner before this local coefficient is applied.
function circulationControl(p,scope,details){
 const base=glassrootControl(p,scope,details.pressure);
 if(!expressed(p,'storm-vein-alternation')||!['gate-weave','route','circuit','synthesis'].includes(scope?.application))return base;
 const v=details.pressureSequence;
 if(details.pressure===3&&v===undefined)return base-2;
 if(Array.isArray(v)&&v.length>=3&&v[0]===v.at(-1)&&v.every((n,i)=>[1,3].includes(n)&&(!i||n!==v[i-1]))&&
  details.unassistedPressureTransitions===true&&details.noAdditionalAnatomyOrExternalOutput===true)return base+2;
 return base;
}
function echoControl(p,scope,exercise,rows,minute){
 if(!expressed(p,'echo-lattice-core')||!['first','dual','matrix','lattice','dynamic'].includes(scope?.application)||
  exercise.interference!=='baseline'||exercise.compoundLoads)return 0;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Latest own successful compatible fragment only, finite 24-hour
 // retention, not a learned spell, reserve, or automatic mastery.
 const last=rows.findLast(row=>eq(row.source.scope,scope)&&row.source.completedMinute<=minute);
 if(!last||!last.source.check?.success||minute-last.source.completedMinute>1440||
  !eq(last.source.exercise,exercise))return 0;
 return 2;
}
function prismaticControl(p,scope,exercise){
 if(!expressed(p,'prismatic-core')||!['dual','matrix','lattice'].includes(scope?.application))return 0;
 if(![1,2,3].includes(exercise?.load)||!['basic','adapted','integrated','independent'].includes(exercise.mode))
  throw Error('Actual earned Mana-channel control exercise required');
 // The architecture can isolate a genuinely earned mode; it cannot
 // prevent high-load feedback at its interfaces.
 if(exercise.load===3||exercise.compoundLoads)return -2;
 return ['basic','adapted'].includes(exercise.mode)?2:0;
}
function boundaryControl(p,kind,sample){
 if(!['sense','orient'].includes(kind))throw Error('Specific local boundary action required');
 const id=kind==='sense'?'seam-listener':'far-anchor-nerves';
 if(!expressed(p,id))return 0;
 const risk=require('./rift-shared-original-exterior-sense').risk(sample);
 // This sample is a real ward-line signal/reference, not an unknown site.
 // Strong irregularity can obscure the organ's finer response.
 return risk==='contained'?2:risk==='elevated'?0:-2;
}
// Read from the original verified immutable foundation, not a supplied
// phenotype or player-selected bonus. NPC callers already verify their
// foundation; PC retrieval validates its stable origin and full profile.
function playerProfile(s){
 return s?.mechanicsVersion===2&&C.supportsCatalogue(s.campaign?.constitutionCatalogueVersion,2)?
  require('./character').candidatePhenotype(s):null;
}
function actorProfile(s,actorId){
 if(actorId==='player'||actorId===s?.player?.capabilityProfile?.grouped?.source?.actorId)return playerProfile(s);
 if(s?.mechanicsVersion!==2||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))return null;
 const w=s.table?.realm,p=w?.emergentPeople?.people?.[actorId.slice(9)];
 if(!C.supportsCatalogue(p?.birthSource?.constitutionCatalogueVersion,2))return null;
 if(!require('../world/person-mechanical-foundations').verify(w,p))throw Error('Original congenital actor foundation required');
 return p.mechanicalFoundation.congenitalPhenotype;
}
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
 return {allowed:!expressed(p,'silent-furnace-physique')&&!(kind==='ordinary-external-mana'&&voidLoad(p)),kind};
}
function metabolicForce(p,{baseline,nutrition=1000,tissue=1000,thermalHeadroom=1000}){
 const n=quantity(baseline,'force'),food=factor(nutrition,'nutrition'),
  health=factor(tissue,'tissue'),heat=factor(thermalHeadroom,'thermal headroom');
 const bonus=expressed(p,'silent-furnace-physique')?n*food*health*heat/1000000000n:0n;
 return {force:Q.make('force',n+bonus),extra:Q.make('force',bonus),
  sustainedWorkStillRequiresActualMetabolicBudget:true};
}
module.exports=Object.freeze({RULES,rulesFor,founder,birth,tendonCapture,manaBoundary,externalConduit,metabolicForce,glassrootControl,circulationControl,echoControl,prismaticControl,boundaryControl,selfStability,resonanceControl,quietHorizon,soulSensitivity,soulOutputCost,mirrorThread,mirrorThreadControl,twinCurrent,tidalMarrow,lanternBlood,hollowScale,resonantKinArchive,twinOrgan,voidLoad,foldStrain,groundedSupport,rootwardOnly,playerProfile,actorProfile});
