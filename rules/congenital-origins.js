'use strict';
// #189 P1 congenital origin selection, not an actual phenotype or power grant.
// Source-owned founder only; biological birth/locus transmission and actual
// tissue expression/restrictions are separate future owners. No player action.
const Crypto=require('node:crypto'),G=require('./grouped-potential');
const DOMAIN='beastbound:congenital-origin:v2';
const RARITY=Object.freeze({none:998000,uncommon:1900,rare:95,singular:5});
// First three of D08's 24 design seeds. Only private latent pattern candidates.
// Catalogue version must be preserved when expanding; not a reroll mechanism.
const TEMPLATES=Object.freeze({
 uncommon:Object.freeze({id:'iron-reed-tendons',name:'Iron-Reed Tendons',
  locus:'tendon-elastic-weave',variant:'iron-reed',requiredCopies:1,
  anatomy:'Directional elastic tendon microstructure',
  constraint:'Finite directional deformation; vulnerable to cutting and crushing'}),
 rare:Object.freeze({id:'facet-sight-membrane',name:'Facet-Sight Membrane',
  locus:'mana-interface-membrane',variant:'facet-sight',requiredCopies:1,
  anatomy:'Mana-channel boundary-sensitive sensory interface',
  constraint:'Available signal, occlusion, range and sensory overload'}),
 singular:Object.freeze({id:'silent-furnace-physique',name:'Silent Furnace Physique',
  locus:'conduit-metabolic-architecture',variant:'silent-furnace',requiredCopies:1,
  anatomy:'Restricted ordinary external Qi/Mana pathways and exceptional metabolic tissue',
  constraint:'Restricted pathways and finite nutrition, heat, injury and fatigue'})
});
// D08 expanded source catalogue. Existing catalogue 1 is immutable.
const EXTENDED=Object.freeze([
 {
  "id": "thousand-current-meridian",
  "name": "Thousand-Current Meridian",
  "incidence": "rare",
  "locus": "constitution-thousand-current-meridian",
  "variant": "thousand-current-meridian",
  "requiredCopies": 1,
  "anatomy": "additional parallel, tissue-supported Qi flow channels; high distributed throughput and fine independent routing",
  "constraint": "aggregate fuel, branch pressure and metabolic heat; developmental mapping of real extra anatomy, not 108 standard gates opened for free. hereditary variant or genuine evolved tissue",
  "developmental": true
 },
 {
  "id": "glassroot-circulation",
  "name": "Glassroot Circulation",
  "incidence": "uncommon",
  "locus": "constitution-glassroot-circulation",
  "variant": "glassroot-circulation",
  "requiredCopies": 1,
  "anatomy": "unusually thin precise Qi valves with minimal turbulent loss; extraordinarily delicate targeting, tiny micro-circulation corrections",
  "constraint": "vulnerable to sudden high pressure and physical shock; low safe instantaneous throughput; inherited structure",
  "developmental": true
 },
 {
  "id": "storm-vein-alternation",
  "name": "Storm-Vein Alternation",
  "incidence": "rare",
  "locus": "constitution-storm-vein-alternation",
  "variant": "storm-vein-alternation",
  "requiredCopies": 1,
  "anatomy": "paired conductive paths can alternate rapidly, reducing local phase collision during burst",
  "constraint": "phases must alternate, sustained simultaneous high output overloads; rare lineage organ; no free speed/damage",
  "developmental": true
 },
 {
  "id": "deep-basin-dantian",
  "name": "Deep-Basin Dantian",
  "incidence": "uncommon",
  "locus": "constitution-deep-basin-dantian",
  "variant": "deep-basin-dantian",
  "requiredCopies": 1,
  "anatomy": "larger congenital lower containment potential, low leakage; exceptional reserve when filled",
  "constraint": "slower initial compression/intake and increased maintenance, limited actual outward flow; dormant family phenotype",
  "developmental": true
 },
 {
  "id": "prismatic-core",
  "name": "Prismatic Core",
  "incidence": "rare",
  "locus": "constitution-prismatic-core",
  "variant": "prismatic-core",
  "requiredCopies": 1,
  "anatomy": "actual core geometry supports independently isolated Mana modes, later compound elemental architecture",
  "constraint": "occupies extra core volume, complex feedback at interfaces; actual affinities/source needed, doesn't learn spells; inherited core variant",
  "developmental": true
 },
 {
  "id": "echo-lattice-core",
  "name": "Echo-Lattice Core",
  "incidence": "rare",
  "locus": "constitution-echo-lattice-core",
  "variant": "echo-lattice-core",
  "requiredCopies": 1,
  "anatomy": "self-reinforcing geometric response stores recent successfully operated pattern fragments for quicker reconstruction",
  "constraint": "only actual experienced compatible fragment, finite interference/decay, no missing formula, no perfect copy; congenital lattice variant",
  "developmental": true
 },
 {
  "id": "hollow-crown-core",
  "name": "Hollow-Crown Core",
  "incidence": "singular",
  "locus": "constitution-hollow-crown-core",
  "variant": "hollow-crown-core",
  "requiredCopies": 1,
  "anatomy": "empty center with external concentric structure draws directly from supported ambient network instead of ordinary large reserve",
  "constraint": "limited detached stored Mana, weak in drained or isolated spaces, real coupling; rare alternative congenital anatomy",
  "developmental": true
 },
 {
  "id": "sovereign-soul-weave",
  "name": "Sovereign Soul Weave",
  "incidence": "rare",
  "locus": "constitution-sovereign-soul-weave",
  "variant": "sovereign-soul-weave",
  "requiredCopies": 1,
  "anatomy": "layered self-boundary with strong actual identity isolation and parallel self-regulation",
  "constraint": "reduced ease of external resonance and close soul links, serious feedback if layers collapse; rare inherited soul pattern",
  "developmental": true
 },
 {
  "id": "quiet-horizon-soul",
  "name": "Quiet Horizon Soul",
  "incidence": "uncommon",
  "locus": "constitution-quiet-horizon-soul",
  "variant": "quiet-horizon-soul",
  "requiredCopies": 1,
  "anatomy": "exceptionally low detectable soul emission and sensitivity to faint impulses",
  "constraint": "lower spontaneous output/poor broad communication, still actual signal and range, no invisibility; latent expression",
  "developmental": true
 },
 {
  "id": "mirror-thread-anatomy",
  "name": "Mirror-Thread Anatomy",
  "incidence": "uncommon",
  "locus": "constitution-mirror-thread-anatomy",
  "variant": "mirror-thread-anatomy",
  "requiredCopies": 1,
  "anatomy": "detects own thread changes during a real permitted contact and corrects own self-pattern efficiently",
  "constraint": "needs actual contact/resonant source, cannot read other mind or overwrite it, vulnerable to unfamiliar interference; inherited subtle anomaly",
  "developmental": true
 },
 {
  "id": "twin-current-identity",
  "name": "Twin-Current Identity",
  "incidence": "singular",
  "locus": "constitution-twin-current-identity",
  "variant": "twin-current-identity",
  "requiredCopies": 1,
  "anatomy": "distinct cooperating conscious-control pathways in same living identity, allows maintained second supported mental task",
  "constraint": "shared body/resources, coordination strain, no second autonomous person or extra turn, no mind-control resistance by title; rare constitutional structure",
  "developmental": true
 },
 {
  "id": "tidal-marrow",
  "name": "Tidal Marrow",
  "incidence": "uncommon",
  "locus": "constitution-tidal-marrow",
  "variant": "tidal-marrow",
  "requiredCopies": 1,
  "anatomy": "genuine slow storage and release of compatible metabolic/energetic compounds in marrow",
  "constraint": "refill requires actual food/energy/time, overheating and brittle load if depleted; inherited tissue",
  "developmental": true
 },
 {
  "id": "lantern-blood",
  "name": "Lantern-Blood",
  "incidence": "uncommon",
  "locus": "constitution-lantern-blood",
  "variant": "lantern-blood",
  "requiredCopies": 1,
  "anatomy": "circulation of compatible luminous energetic compounds, sustained low-light bodily output and local sensing",
  "constraint": "metabolically expensive, visible signature, finite substrate and heat; lineage organ",
  "developmental": true
 },
 {
  "id": "far-anchor-nerves",
  "name": "Far-Anchor Nerves",
  "incidence": "rare",
  "locus": "constitution-far-anchor-nerves",
  "variant": "far-anchor-nerves",
  "requiredCopies": 1,
  "anatomy": "exceptional genuine spatial bearing and orientation using available spatial references",
  "constraint": "severe disorientation under contradictory anchors, needs real geometry, no free portal or travel through barrier; congenital neurospatial structure",
  "developmental": true
 },
 {
  "id": "fold-shell-skin",
  "name": "Fold-Shell Skin",
  "incidence": "rare",
  "locus": "constitution-fold-shell-skin",
  "variant": "fold-shell-skin",
  "requiredCopies": 1,
  "anatomy": "outer tissue naturally tolerates specific short spatial shear patterns",
  "constraint": "not all pressure, limited exposure/recovery, cannot fold without actual route/skill; inherited or evolved",
  "developmental": true
 },
 {
  "id": "seam-listener",
  "name": "Seam-Listener",
  "incidence": "uncommon",
  "locus": "constitution-seam-listener",
  "variant": "seam-listener",
  "requiredCopies": 1,
  "anatomy": "detects subtle actual boundary tension/changes through a specific sensory organ",
  "constraint": "only relevant observable field, masking/noise and finite sensitivity, no hidden realm detection unless signal present; rare sense variant",
  "developmental": true
 },
 {
  "id": "rootward-lineage",
  "name": "Rootward Lineage",
  "incidence": "uncommon",
  "locus": "constitution-rootward-lineage",
  "variant": "rootward-lineage",
  "requiredCopies": 1,
  "anatomy": "compatible rooted beast-origin pattern increases grounded load transfer and soil-chemistry sensing",
  "constraint": "depends actual contact/terrain, poor unsupported movement benefit; inherited lineage",
  "developmental": true
 },
 {
  "id": "hollow-scale-membrane",
  "name": "Hollow-Scale Membrane",
  "incidence": "rare",
  "locus": "constitution-hollow-scale-membrane",
  "variant": "hollow-scale-membrane",
  "requiredCopies": 1,
  "anatomy": "reversible scale microstructure manages one defined heat/energy range",
  "constraint": "finite material tolerance and reversion load; incompatible with certain flex/respiration tissues; inherited or deliberate Origin",
  "developmental": true
 },
 {
  "id": "resonant-kin-archive",
  "name": "Resonant Kin Archive",
  "incidence": "uncommon",
  "locus": "constitution-resonant-kin-archive",
  "variant": "resonant-kin-archive",
  "requiredCopies": 1,
  "anatomy": "family preserves a verified actual pattern-recognition predisposition and separately safeguarded teaching tradition",
  "constraint": "no inherited learned memories or art; usable only when actual person gains source access/learns, archive rights distinct; actual inherited sense plus social inheritance",
  "developmental": true
 },
 {
  "id": "twin-organ-covenant",
  "name": "Twin-Organ Covenant",
  "incidence": "rare",
  "locus": "constitution-twin-organ-covenant",
  "variant": "twin-organ-covenant",
  "requiredCopies": 1,
  "anatomy": "compatible inherited organ pair produces complementary energy/sense outputs under shared demand",
  "constraint": "both occupy actual space, mutual feedback and metabolic bottleneck; actual two loci co-expression, unrelated pairs not guaranteed",
  "developmental": true
 },
 {
  "id": "void-load-constitution",
  "name": "Void-Load Constitution",
  "incidence": "singular",
  "locus": "constitution-void-load-constitution",
  "variant": "void-load-constitution",
  "requiredCopies": 1,
  "anatomy": "congenital restriction on one energetic conduit prevents some interference with alternate spatial/physical route",
  "constraint": "lost pathway is real, alternate ability still needs actual organ and energy; no free conversion of inaccessible reserve, rare specific restricted phenotype",
  "developmental": true
 }
].map(Object.freeze));
const CATALOGUE_TWO=Object.freeze([...Object.entries(TEMPLATES).map(([incidence,t])=>Object.freeze({...t,incidence})),...EXTENDED]);
// One version gate for founding, inheritance and all calibrated consumers.
// A version must be explicitly registered here; future versions never
// silently reinterpret the immutable genotype/phenotype of an old actor.
const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);
function supportsCatalogue(version,minimum=1){
 return Number.isInteger(minimum)&&minimum>=1&&CATALOGUE_VERSIONS.includes(version)&&version>=minimum;
}
function catalogue(version=1){
 if(!supportsCatalogue(version))throw Error('Unsupported congenital catalogue version');
 return version===1?Object.values(TEMPLATES):CATALOGUE_TWO;
}
// XVII adds a genuine second segregating locus, not a 25th design.
const TWIN_SECOND=Object.freeze({id:'twin-organ-covenant-sensor',locus:'constitution-twin-organ-covenant-sensor',variant:'twin-organ-covenant-sensor',requiredCopies:1});
function geneticLoci(version){const t=catalogue(version);return version>=17?[...t,TWIN_SECOND]:t;}
function ambientTemplate(x,incidence,version){
 if(version===1)return TEMPLATES[incidence]||null;
 const options=catalogue(version).filter(t=>t.incidence===incidence);
 return options.length?options[fixedDraw(x,'catalogue-two:'+incidence,options.length)]:null;
}
const digest=x=>Crypto.createHash('sha256').update(x,'utf8').digest();
const hash=x=>digest(JSON.stringify(x)).toString('hex');
function category(n){
 if(!Number.isSafeInteger(n)||n<0||n>=1000000)throw Error('Invalid congenital origin draw');
 return n<5?'singular':n<100?'rare':n<2000?'uncommon':'none';
}
function rarity(identity){
 const {seed,actorId,originHash}=identity;
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff||
  typeof actorId!=='string'||!/^[a-zA-Z0-9:_-]{1,160}(?![\s\S])/.test(actorId)||
  typeof originHash!=='string'||!/^[a-f0-9]{64}(?![\s\S])/.test(originHash))
  throw Error('Original congenital identity required');
 for(let retry=0;retry<128;retry++){
  const v=digest(JSON.stringify([DOMAIN,String(seed),actorId,originHash,'ambient-rarity',retry])).readUInt32BE(0);
  if(v<4294000000)return category(v%1000000);
 }
 throw Error('Congenital origin sampling exhausted');
}
function founder(identity,grouped,catalogueVersion=1){
 if(!G.verifyFounder(grouped,identity))
  throw Error('Verified original human founding profile required for congenital origin');
 catalogue(catalogueVersion);
 const incidence=rarity(identity),template=ambientTemplate(identity,incidence,catalogueVersion);
 const source={origin:DOMAIN,kind:'human-founder-pattern',catalogueVersion,
  actorId:identity.actorId,individualOriginHash:identity.originHash,
  groupedSourceSeal:grouped.seal,worldSeedHash:grouped.source.worldSeedHash};
 // This records source-bound inherited-pattern material for later actual
 // developmental resolution. It does not claim an expressed usable organ,
 // damage or disabled channels yet. "none" means no ambient anomaly only.
 const record={version:2,source,incidence,latentVariant:template?{
  templateId:template.id,locus:template.locus,copies:['ordinary',template.variant],
  developmentalState:'phenotype-unestablished'}:null};
 // One rare origin may establish both linked developmental variants;
 // meiosis subsequently transmits each locus independently. No second
 // ambient rarity draw and no assumption that either organ expresses.
 if(catalogueVersion>=17&&template?.id==='twin-organ-covenant')record.secondaryVariant={templateId:TWIN_SECOND.id,locus:TWIN_SECOND.locus,copies:['ordinary',TWIN_SECOND.variant],developmentalState:'phenotype-unestablished'};
 return {...record,seal:hash(record)};
}
function verifyFounder(record,identity,grouped,catalogueVersion=1){
 try{return JSON.stringify(record)===JSON.stringify(founder(identity,grouped,catalogueVersion));}
 catch{return false;}
}

// Private catalogue-v1 diploid transmission. Unknown parental copies stay
// unknown. Catalogue v1 only has the original three latent founder variants;
// do not invent other loci, linkage or phenotype from a family name.
function fixedDraw(x,label,n){
 const limit=Math.floor(4294967296/n)*n;
 for(let retry=0;retry<128;retry++){
  const v=digest(JSON.stringify([DOMAIN,String(x.seed),x.actorId,x.originHash,label,retry])).readUInt32BE(0);
  if(v<limit)return v%n;
 }
 throw Error('Congenital transmission sampling exhausted');
}
function eligibility(copies,variant,requiredCopies){
 if(!Array.isArray(copies)||copies.length!==2||typeof variant!=='string'||variant==='ordinary'||
  ![1,2].includes(requiredCopies)||!copies.every(c=>c===null||c==='ordinary'||c===variant))
  throw Error('Invalid diploid locus');
 const count=copies.filter(c=>c===variant).length,unknown=copies.filter(c=>c===null).length;
 return count>=requiredCopies?'genetically-eligible':count+unknown>=requiredCopies?'unresolved':
  count?'carrier-only':unknown?'unresolved':'ordinary';
}
function fromBirth(identity,birth,grouped,groupedParents,constitutionalParents,ancestry=new Map(),constitutionalAncestry=new Map()){
 if(!G.verifyBirth(grouped,identity,birth,groupedParents,ancestry))
  throw Error('Original grouped biological birth source required');
 if(!(constitutionalAncestry instanceof Map)||constitutionalAncestry.size>8192)
  throw Error('Invalid constitutional ancestry evidence');
 const ctx={ancestry,constitutionalAncestry,active:new Set(),cache:new Map(),visits:0};
 return deriveBirth(identity,birth,grouped,groupedParents,constitutionalParents,ctx);
}
function deriveBirth(x,birth,grouped,gParents,cParents,ctx){
 if(ctx.active.has(x.actorId)||ctx.active.size>=128||++ctx.visits>8192)
  throw Error('Cyclic or excessive constitutional ancestry');
 if(!Array.isArray(cParents)||cParents.length!==2)
  throw Error('Two constitutional parent records or explicit unavailable evidence required');
 const catalogueVersion=birth.constitutionCatalogueVersion??1,templates=geneticLoci(catalogueVersion);
 ctx.active.add(x.actorId);
 try{
  const evidence=birth.parentIds.map((id,i)=>{
   const parent={seed:x.seed,actorId:id,originHash:birth.sourceHashes[i]},gp=gParents[i],cp=cParents[i];
   const entry=ctx.ancestry.get(id),ce=ctx.constitutionalAncestry.get(id);
   if(ctx.active.has(id))throw Error('Cyclic constitutional ancestry');
   const cacheKey=JSON.stringify([id,parent.originHash,gp?.seal??null,cp]);
   if(ctx.cache.has(id)){
    const prior=ctx.cache.get(id);
    if(prior.key!==cacheKey)throw Error('Inconsistent constitutional parent evidence');
    return prior.evidence;
   }
   let expected;
   if(gp===null){
    if(cp!==null||entry||ce)throw Error('Unavailable parent cannot claim constitutional evidence');
    expected=null;
   }else if(entry){
    if(!ce||!Array.isArray(ce.parents))throw Error('Original inherited constitutional evidence required');
    expected=deriveBirth(parent,entry.birth,gp,entry.parents,ce.parents,ctx);
   }else{
    const parentVersion=cp?.source?.catalogueVersion??1;
    if(ce||parentVersion>catalogueVersion||!verifyFounder(cp,parent,gp,parentVersion))throw Error('Unverified constitutional founder');
    expected=founder(parent,gp,parentVersion);
   }
   if(expected?.source.catalogueVersion>catalogueVersion||JSON.stringify(cp)!==JSON.stringify(expected))throw Error('Unverified constitutional parent');
   const e={actorId:id,originHash:parent.originHash,seal:expected?.seal??null,record:expected};
   ctx.cache.set(id,{key:cacheKey,evidence:e});return e;
  });
  const loci={};
  for(const template of templates){
   const copies=evidence.map((e,i)=>{
    if(!e.record||!geneticLoci(e.record.source.catalogueVersion).some(t=>t.locus===template.locus))return null;
    const alleles=e.record.source.kind==='human-founder-pattern'?
     e.record.latentVariant?.locus===template.locus?e.record.latentVariant.copies:e.record.secondaryVariant?.locus===template.locus?e.record.secondaryVariant.copies:['ordinary','ordinary']:
     e.record.loci[template.locus].copies;
    return alleles[fixedDraw(x,'transmission:'+template.locus+':'+i,2)];
   });
   loci[template.locus]={templateId:template.id,copies,requiredCopies:template.requiredCopies,
    eligibility:eligibility(copies,template.variant,template.requiredCopies),
    developmentalState:'phenotype-unestablished'};
  }
  // One new ambient draw, not a roll per locus. A new variant is only placed
  // into a verified ordinary pair; never overwrite inherited/unknown copies.
  const incidence=rarity(x),template=ambientTemplate(x,incidence,catalogueVersion);
  let ambientStatus=template?'ineligible-existing-or-unknown-locus':'none';
  if(template){
   const locus=loci[template.locus];
   if(locus.copies.every(c=>c==='ordinary')){
    locus.copies[fixedDraw(x,'ambient-copy:'+template.locus,2)]=template.variant;
    locus.eligibility=eligibility(locus.copies,template.variant,template.requiredCopies);
    ambientStatus='new-latent-variant';
    if(catalogueVersion>=17&&template.id==='twin-organ-covenant'){
     const second=loci[TWIN_SECOND.locus];
     if(second.copies.every(c=>c==='ordinary')){
      second.copies[fixedDraw(x,'ambient-copy:'+TWIN_SECOND.locus,2)]=TWIN_SECOND.variant;
      second.eligibility=eligibility(second.copies,TWIN_SECOND.variant,1);
     }
    }
   }
  }
  const source={origin:DOMAIN,kind:'human-birth-pattern',catalogueVersion,
   actorId:x.actorId,individualOriginHash:x.originHash,groupedSourceSeal:grouped.seal,
   worldSeedHash:grouped.source.worldSeedHash,
   parents:evidence.map(({actorId,originHash,seal})=>({actorId,originHash,seal}))};
  const record={version:2,source,incidence,ambientStatus,loci};
  return {...record,seal:hash(record)};
 }finally{ctx.active.delete(x.actorId);}
}
function verifyBirth(record,identity,birth,grouped,gParents,cParents,ancestry,constitutionalAncestry){
 try{return JSON.stringify(record)===JSON.stringify(fromBirth(identity,birth,grouped,gParents,cParents,ancestry,constitutionalAncestry));}
 catch{return false;}
}
module.exports=Object.freeze({RARITY,TEMPLATES,CATALOGUE_VERSIONS,supportsCatalogue,catalogue,geneticLoci,category,rarity,founder,verifyFounder,eligibility,fromBirth,verifyBirth});
