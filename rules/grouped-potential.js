'use strict';
// #189 P1: deterministic human founder potential. Internal source primitive,
// NOT a new public action, stage grant, migration or biological birth owner.
// Only verified identity sources may install a record once owner integration
// is enabled; no live caller is wired here yet. V1 stays with its own owners.
const Crypto=require('node:crypto');
const DOMAIN='beastbound:grouped-potential:v2';
const GROUPS=Object.freeze(Object.fromEntries(Object.entries({
 meridian:['meridianBreadth','gateStability'],
 arcane:['manaCoreArchitecture','elementalAffinity'],
 soul:['soulDepth','soulResilience'],
 physiqueEvolution:['physicalAdaptation','evolutionaryPlasticity','traitIntegration'],
 bloodlineBeast:['bloodlineExpression','lineageCompatibility','synchronisation'],
 comprehensionMastery:['comprehension','techniqueCreativity']
}).map(([key,fields])=>[key,Object.freeze(fields)])));
const ANCHOR=Object.freeze([2,5,10,17,26,19,12,7,2]);
const OFFSET=Object.freeze([3,22,50,22,3]);
const digest=x=>Crypto.createHash('sha256').update(x,'utf8').digest();
const hex=x=>digest(x).toString('hex');
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&
 Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
function identity(x){
 if(!exact(x,['seed','actorId','originHash'])||
  !Number.isSafeInteger(x.seed)||x.seed<1||x.seed>0xffffffff||
  typeof x.actorId!=='string'||!/^[a-zA-Z0-9:_-]{1,160}(?![\s\S])/.test(x.actorId)||
  typeof x.originHash!=='string'||!/^[a-f0-9]{64}(?![\s\S])/.test(x.originHash))
  throw Error('Stable original actor identity, origin hash and unsigned seed required');
 return {seed:x.seed,actorId:x.actorId,originHash:x.originHash};
}
// Fixed canonical UTF-8 JSON tuple, stable identity independent of display name.
// Domain separation + rejection avoids modulo bias. No game RNG, no clock,
// no display name, no retry chosen by caller and no integer coercion.
function uniform(x,label,n){
 const max=0x100000000,limit=Math.floor(max/n)*n;
 for(let retry=0;retry<128;retry++){
  const bytes=digest(JSON.stringify([DOMAIN,String(x.seed),x.actorId,x.originHash,label,retry]));
  const value=bytes.readUInt32BE(0);
  if(value<limit)return value%n;
 }
 throw Error('Deterministic rejection sampler exhausted');
}
function pick(x,label,weights){
 let r=uniform(x,label,100);
 for(let i=0;i<weights.length;i++){
  if(r<weights[i])return i;
  r-=weights[i];
 }
 throw Error('Invalid fixed potential distribution');
}
function founder(originalIdentity){
 const x=identity(originalIdentity),anchors={},potential={};
 for(const [group,fields] of Object.entries(GROUPS)){
  const a=1+pick(x,'group:'+group+':prior',ANCHOR);
  anchors[group]=a;
  for(const field of fields){
   const offset=pick(x,'field:'+group+':'+field+':offset',OFFSET)-2;
   potential[field]=Math.max(1,Math.min(9,a+offset));
  }
 }
 const source=Object.freeze({origin:DOMAIN,kind:'human-founder',actorId:x.actorId,
  individualOriginHash:x.originHash,worldSeedHash:hex(String(x.seed))});
 const record={version:2,source,anchors:Object.freeze(anchors),potential:Object.freeze(potential)};
 return Object.freeze({...record,seal:hex(JSON.stringify(record))});
}
function verifyFounder(record,originalIdentity){
 try{return JSON.stringify(record)===JSON.stringify(founder(originalIdentity));}
 catch{return false;}
}

// H1 birth-only derivation. The original biological owner must first verify
// the birth and supply the two parent provenance records in source order.
// Each supplied founder is independently regenerated; missing earlier-version
// or absent grouped evidence is recorded as unavailable, NEVER as a low score.
// Inherited-v2 parent verification will be added with the actual birth owner;
// refuse unsupported records instead of accepting a caller's claimed anchor.
function fromBirth(originalIdentity,birth,parents){
 const x=identity(originalIdentity);
 if(!birth||birth.origin!=='recorded-human-birth-v1'||
  birth.childId!==x.actorId||hex(JSON.stringify(birth))!==x.originHash||
  !Array.isArray(birth.parentIds)||birth.parentIds.length!==2||
  new Set(birth.parentIds).size!==2||birth.parentIds.includes(x.actorId)||
  !Array.isArray(birth.sourceHashes)||birth.sourceHashes.length!==2||
  !Array.isArray(parents)||parents.length!==2)
  throw Error('Verified two-parent biological birth source required');
 const evidence=birth.parentIds.map((id,i)=>{
  const p=parents[i],hash=birth.sourceHashes[i];
  const parent=identity({seed:x.seed,actorId:id,originHash:hash});
  if(p===null)return {actorId:id,originHash:hash,groupedSeal:null,anchors:null};
  if(!verifyFounder(p,parent))
   throw Error('Unsupported or unverified grouped biological parent record');
  return {actorId:id,originHash:hash,groupedSeal:p.seal,anchors:p.anchors};
 });
 const anchors={},potential={},provenance={};
 for(const [group,fields] of Object.entries(GROUPS)){
  const both=evidence.every(p=>p.anchors!==null);
  const inherited=both&&uniform(x,'group:'+group+':heredity-mode',100)>=45;
  const a=inherited?Math.max(1,Math.min(9,
   Math.floor((evidence[0].anchors[group]+evidence[1].anchors[group]+1)/2)+
   pick(x,'group:'+group+':inherited-offset',[5,20,50,20,5])-2)):
   1+pick(x,'group:'+group+':prior',ANCHOR);
  anchors[group]=a;
  provenance[group]=!both?'prior-missing-parent-anchors':inherited?'parental':'independent-prior';
  for(const field of fields){
   const offset=pick(x,'field:'+group+':'+field+':offset',OFFSET)-2;
   potential[field]=Math.max(1,Math.min(9,a+offset));
  }
 }
 const source=Object.freeze({origin:DOMAIN,kind:'human-birth',actorId:x.actorId,
  individualOriginHash:x.originHash,worldSeedHash:hex(String(x.seed)),
  parents:Object.freeze(evidence.map(({actorId,originHash,groupedSeal})=>
   Object.freeze({actorId,originHash,groupedSeal})))});
 const record={version:2,source,anchors:Object.freeze(anchors),
  potential:Object.freeze(potential),provenance:Object.freeze(provenance)};
 return Object.freeze({...record,seal:hex(JSON.stringify(record))});
}
function verifyBirth(record,originalIdentity,birth,parents){
 try{return JSON.stringify(record)===JSON.stringify(fromBirth(originalIdentity,birth,parents));}
 catch{return false;}
}
module.exports=Object.freeze({GROUPS,ANCHOR,OFFSET,founder,verifyFounder,fromBirth,verifyBirth});
