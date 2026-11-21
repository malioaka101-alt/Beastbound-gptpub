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
function founder(identity,grouped){
 if(!G.verifyFounder(grouped,identity))
  throw Error('Verified original human founding profile required for congenital origin');
 const incidence=rarity(identity),template=TEMPLATES[incidence]||null;
 const source={origin:DOMAIN,kind:'human-founder-pattern',catalogueVersion:1,
  actorId:identity.actorId,individualOriginHash:identity.originHash,
  groupedSourceSeal:grouped.seal,worldSeedHash:grouped.source.worldSeedHash};
 // This records source-bound inherited-pattern material for later actual
 // developmental resolution. It does not claim an expressed usable organ,
 // damage or disabled channels yet. "none" means no ambient anomaly only.
 const record={version:2,source,incidence,latentVariant:template?{
  templateId:template.id,locus:template.locus,copies:['ordinary',template.variant],
  developmentalState:'phenotype-unestablished'}:null};
 return {...record,seal:hash(record)};
}
function verifyFounder(record,identity,grouped){
 try{return JSON.stringify(record)===JSON.stringify(founder(identity,grouped));}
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
    if(ce||!verifyFounder(cp,parent,gp))throw Error('Unverified constitutional founder');
    expected=founder(parent,gp);
   }
   if(JSON.stringify(cp)!==JSON.stringify(expected))throw Error('Unverified constitutional parent');
   const e={actorId:id,originHash:parent.originHash,seal:expected?.seal??null,record:expected};
   ctx.cache.set(id,{key:cacheKey,evidence:e});return e;
  });
  const loci={};
  for(const template of Object.values(TEMPLATES)){
   const copies=evidence.map((e,i)=>{
    if(!e.record)return null;
    const alleles=e.record.source.kind==='human-founder-pattern'?
     e.record.latentVariant?.locus===template.locus?e.record.latentVariant.copies:['ordinary','ordinary']:
     e.record.loci[template.locus].copies;
    return alleles[fixedDraw(x,'transmission:'+template.locus+':'+i,2)];
   });
   loci[template.locus]={templateId:template.id,copies,requiredCopies:template.requiredCopies,
    eligibility:eligibility(copies,template.variant,template.requiredCopies),
    developmentalState:'phenotype-unestablished'};
  }
  // One new ambient draw, not a roll per locus. A new variant is only placed
  // into a verified ordinary pair; never overwrite inherited/unknown copies.
  const incidence=rarity(x),template=TEMPLATES[incidence]||null;
  let ambientStatus=template?'ineligible-existing-or-unknown-locus':'none';
  if(template){
   const locus=loci[template.locus];
   if(locus.copies.every(c=>c==='ordinary')){
    locus.copies[fixedDraw(x,'ambient-copy:'+template.locus,2)]=template.variant;
    locus.eligibility=eligibility(locus.copies,template.variant,template.requiredCopies);
    ambientStatus='new-latent-variant';
   }
  }
  const source={origin:DOMAIN,kind:'human-birth-pattern',catalogueVersion:1,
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
module.exports=Object.freeze({RARITY,TEMPLATES,category,rarity,founder,verifyFounder,eligibility,fromBirth,verifyBirth});
