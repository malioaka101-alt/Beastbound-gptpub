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
module.exports=Object.freeze({RARITY,TEMPLATES,category,rarity,founder,verifyFounder});
