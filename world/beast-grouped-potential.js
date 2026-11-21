'use strict';
// #189 P1: private candidate species-specific founder potential.
// A temperament, grade, intelligence label or first sight is not an acquired
// ability. Only two original anatomy-supported plans are enabled in this slice.
const Crypto=require('node:crypto'),Bestiary=require('./bestiary');
const Human=require('../rules/grouped-potential');
const DOMAIN='beastbound:beast-grouped-potential:v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const groups=Object.freeze(Object.fromEntries(Object.entries({
 somatic:['growth','adaptability','recovery'],
 originEvolution:['patternPlasticity','organIntegration','lineageExpression'],
 nativeAbility:['nativePotency','nativeControl','nativeEfficiency'],
 perceptionLearning:['sensoryAptitude','learning','memory'],
 resonantCompatibility:['communication','resonance','feedbackTolerance']
}).map(([k,v])=>[k,Object.freeze(v)])));
const plans=Object.freeze({
 fenfox:Object.freeze({organ:'Mist gland',family:'Vulpiridae',focus:'mist-sensory adaptation',
  priors:Object.freeze({perceptionLearning:Object.freeze([1,4,8,14,25,22,15,8,3])})}),
 stonehare:Object.freeze({organ:'Stone-responsive tendon',family:'Leporidae',focus:'elastic-force locomotion',
  priors:Object.freeze({somatic:Object.freeze([1,3,7,14,24,23,16,9,3]),
   nativeAbility:Object.freeze([1,4,8,13,23,22,17,9,3])})})
});
function plan(s,species){
 if(typeof species!=='string'||!Object.hasOwn(plans,species))
  throw Error('Species-specific potential requires an authored applicable biological plan');
 const p=plans[species],reg=s?.table?.realm?.speciesBiology;
 if(s?.mechanicsVersion!==2||s.table.realm.mechanicsVersion!==2||!reg)
  throw Error('Only fresh isolated v2 world may use grouped beast potential');
 Bestiary.bioValidate(reg);
 const bio=reg.species['authored:'+species],canonical=Bestiary.bioDefaultSeed().species['authored:'+species];
 if(!bio||!canonical||bio.originHash!==canonical.originHash||
  bio.taxonomy.family!==p.family||!bio.organs.some(o=>o.name===p.organ))
  throw Error('Original native organ and species biology source required');
 return {p,bio};
}
function uniform(seed,id,sourceHash,label,n=100){
 const limit=Math.floor(4294967296/n)*n;
 for(let retry=0;retry<128;retry++){
  const value=Crypto.createHash('sha256').update(JSON.stringify(
   [DOMAIN,String(seed),id,sourceHash,label,retry]),'utf8').digest().readUInt32BE(0);
  if(value<limit)return value%n;
 }
 throw Error('Beast potential deterministic sampling exhausted');
}
function pick(seed,id,sourceHash,label,weights){
 let r=uniform(seed,id,sourceHash,label);
 for(let i=0;i<weights.length;i++){if(r<weights[i])return i;r-=weights[i];}
 throw Error('Invalid species-specific probability weights');
}
function founder(s,b){
 const life=b?.individualLife,src=life?.source,seed=s?.table?.realm?.worldSeed;
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff||!life||life.version!==1||
  src?.origin!=='engine-local-wildlife-encounter'||src.potentialVersion!==2||
  life.beastId!==b.id||src.beastId!==b.id||
  typeof b.id!=='string'||!/^beast_[0-9]+(?![\s\S])/.test(b.id)||
  src.species!==life.species||life.sourceHash!==hash(src))
  throw Error('A fresh original source-owned native individual is required');
 const {p,bio}=plan(s,life.species),anchors={},potential={};
 for(const [group,fields] of Object.entries(groups)){
  const a=1+pick(seed,b.id,life.sourceHash,'group:'+group,p.priors[group]||Human.ANCHOR);
  anchors[group]=a;
  for(const field of fields){
   const offset=pick(seed,b.id,life.sourceHash,'field:'+group+':'+field,Human.OFFSET)-2;
   potential[field]=Math.min(9,Math.max(1,a+offset));
  }
 }
 const source={origin:DOMAIN,kind:'native-founder',actorId:b.id,
  individualLifeHash:life.sourceHash,worldSeedHash:Crypto.createHash('sha256').update(String(seed),'utf8').digest('hex'),
  originalSpecies:life.species,biologyHash:bio.originHash,planVersion:1};
 const record={version:2,source,anchors,potential};
 return {...record,seal:hash(record)};
}
function verify(s,b){
 try{return JSON.stringify(b.groupedPotential)===JSON.stringify(founder(s,b));}
 catch{return false;}
}
function supported(species){return typeof species==='string'&&Object.hasOwn(plans,species);}
module.exports=Object.freeze({groups,plans,supported,founder,verify});
