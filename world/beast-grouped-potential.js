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
function derive(s,b,ctx){
 const life=b?.individualLife,src=life?.source,seed=s?.table?.realm?.worldSeed;
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff||!life||life.version!==1||
  !['engine-local-wildlife-encounter','independent-mammal-birth-v1'].includes(src?.origin)||src.potentialVersion!==2||
  life.beastId!==b.id||src.beastId!==b.id||
  typeof b.id!=='string'||!/^beast_[0-9]+(?![\s\S])/.test(b.id)||
  src.species!==life.species||life.sourceHash!==hash(src))
  throw Error('A fresh original source-owned native individual is required');
 const {p,bio}=plan(s,life.species),anchors={},potential={},provenance={};
 const born=src.origin==='independent-mammal-birth-v1';
 let parents=null;
 if(born){
  const r=b.wildBirth,o=r?.source;
  if(r?.origin!==src.origin||o?.origin!==src.origin||r.birthHash!==src.birthHash||
   r.birthHash!==hash(o)||o.beastId!==b.id||o.species!==life.species||o.bornDay!==src.initialDay||
   !Array.isArray(o.parentIds)||o.parentIds.length!==2||o.parentIds[0]>=o.parentIds[1]||
   o.parentIds.includes(b.id)||o.sourceHashes?.length!==2||
   b.originPattern?.birthSourceHash!==r.birthHash||
   JSON.stringify(b.originPattern?.parentIds)!==JSON.stringify(o.parentIds))
   throw Error('Original native biological birth identity required');
  parents=o.parentIds.map((id,i)=>{
   const parent=s.beasts?.[id],pl=parent?.individualLife;
   if(!parent||pl?.sourceHash!==o.sourceHashes[i]||pl.sourceHash!==hash(pl.source)||
    pl.beastId!==id||pl.species!==life.species||pl.source.initialDay>o.conceivedDay)
    throw Error('Original compatible native parent source required');
   if(pl.source.potentialVersion===undefined&&parent.groupedPotential===undefined)
    return {actorId:id,sourceHash:pl.sourceHash,seal:null,anchors:null};
   if(pl.source.potentialVersion!==2||!parent.groupedPotential)
    throw Error('Grouped native parent source missing');
   const actual=verified(s,parent,ctx);
   return {actorId:id,sourceHash:pl.sourceHash,seal:actual.seal,anchors:actual.anchors};
  });
 }
 for(const [group,fields] of Object.entries(groups)){
  const together=parents?.every(v=>v.anchors!==null);
  const inherited=together&&uniform(seed,b.id,life.sourceHash,'group:'+group+':heredity-mode')>=45;
  const prior=p.priors[group]||Human.ANCHOR;
  const a=inherited?Math.max(1,Math.min(9,Math.floor((parents[0].anchors[group]+parents[1].anchors[group]+1)/2)+
    pick(seed,b.id,life.sourceHash,'group:'+group+':inherited-offset',[5,20,50,20,5])-2)):
    1+pick(seed,b.id,life.sourceHash,'group:'+group,prior);
  anchors[group]=a;
  if(born)provenance[group]=!together?'prior-missing-parent-anchors':inherited?'parental':'independent-prior';
  for(const field of fields){
   const offset=pick(seed,b.id,life.sourceHash,'field:'+group+':'+field,Human.OFFSET)-2;
   potential[field]=Math.min(9,Math.max(1,a+offset));
  }
 }
 const source={origin:DOMAIN,kind:born?'native-birth':'native-founder',actorId:b.id,
  individualLifeHash:life.sourceHash,worldSeedHash:Crypto.createHash('sha256').update(String(seed),'utf8').digest('hex'),
  originalSpecies:life.species,biologyHash:bio.originHash,planVersion:1,
  ...(born?{birthHash:src.birthHash,parents:parents.map(({actorId,sourceHash,seal})=>({actorId,sourceHash,seal}))}:{})};
 const record={version:2,source,anchors,potential,...(born?{provenance}:{})};
 return {...record,seal:hash(record)};
}
function context(){return {active:new Set(),verified:new Map(),visits:0};}
function calculated(s,b,ctx){
 if(ctx.active.has(b.id)||ctx.active.size>=128||++ctx.visits>8192)
  throw Error('Cyclic or excessive native ancestry');
 ctx.active.add(b.id);
 try{return derive(s,b,ctx);}finally{ctx.active.delete(b.id);}
}
function verified(s,b,ctx){
 if(ctx.active.has(b.id))throw Error('Cyclic native ancestry');
 if(ctx.verified.has(b.id))return ctx.verified.get(b.id);
 const expected=calculated(s,b,ctx);
 if(JSON.stringify(b.groupedPotential)!==JSON.stringify(expected))
  throw Error('Unverified grouped native ancestor');
 ctx.verified.set(b.id,expected);return expected;
}
function founder(s,b){
 if(b?.individualLife?.source?.origin!=='engine-local-wildlife-encounter')
  throw Error('Original founder source required');
 return calculated(s,b,context());
}
// Called by wild-generations only after its original gestation proof.
function birth(s,b){
 if(b?.individualLife?.source?.origin!=='independent-mammal-birth-v1')
  throw Error('Original native birth source required');
 return calculated(s,b,context());
}
function verify(s,b){
 try{verified(s,b,context());return true;}catch{return false;}
}
function supported(species){return typeof species==='string'&&Object.hasOwn(plans,species);}
module.exports=Object.freeze({groups,plans,supported,founder,birth,verify});
