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
// A founder is independently regenerated. A previously inherited parent
// must be re-derived through the original ancestry evidence, not merely an
// asserted checksum. The private biological owner supplies a Map of
// actorId -> {birth,parents} for earlier births. It is not a persisted parallel
// pedigree and must never be accepted from a player request. Absence/null
// remains a source-owner decision, not a substitute for a failed verification.
// Bound verification work and fail closed on cycles or oversized evidence.
function fromBirth(originalIdentity,birth,parents,ancestry=new Map()){
 if(!(ancestry instanceof Map)||ancestry.size>8192)
  throw Error('Invalid or oversized original ancestry evidence');
 const ctx={ancestry,active:new Set(),verified:new Map(),identities:new Map(),visits:0};
 return deriveBirth(identity(originalIdentity),birth,parents,ctx);
}
function deriveBirth(x,birth,parents,ctx){
 if(ctx.active.has(x.actorId)||ctx.active.size>=128)
  throw Error('Cyclic or excessive biological ancestry evidence');
 bindIdentity(ctx,x);
 ctx.active.add(x.actorId);
 try{return deriveBirthBody(x,birth,parents,ctx);}
 finally{ctx.active.delete(x.actorId);}
}
function bindIdentity(ctx,x){
 if(ctx.identities.has(x.actorId)&&ctx.identities.get(x.actorId)!==x.originHash)
  throw Error('Inconsistent original identity in biological ancestry');
 ctx.identities.set(x.actorId,x.originHash);
}
function verifiedParent(p,parent,ctx){
 bindIdentity(ctx,parent);
 if(ctx.active.has(parent.actorId))throw Error('Cyclic biological ancestry evidence');
 const historical=ctx.verified.get(parent.actorId);
 if(historical){
  if(historical!==JSON.stringify(p))
   throw Error('Inconsistent grouped biological parent record');
  return;
 }
 if(++ctx.visits>8192)throw Error('Excessive biological ancestry evidence');
 if(p===null){
  if(ctx.ancestry.has(parent.actorId))
   throw Error('Recorded birth evidence cannot be treated as unavailable');
 }else if(ctx.ancestry.has(parent.actorId)){
  const entry=ctx.ancestry.get(parent.actorId);
  if(!exact(entry,['birth','parents'])||
   p?.source?.kind!=='human-birth'||
   JSON.stringify(p)!==JSON.stringify(deriveBirth(parent,entry.birth,entry.parents,ctx)))
   throw Error('Unsupported or unverified grouped biological parent record');
 }else if(!verifyFounder(p,parent)){
  throw Error('Unsupported or unverified grouped biological parent record');
 }
 ctx.verified.set(parent.actorId,JSON.stringify(p));
}
function deriveBirthBody(x,birth,parents,ctx){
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
  verifiedParent(p,parent,ctx);
  if(p===null)return {actorId:id,originHash:hash,groupedSeal:null,anchors:null};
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
function verifyBirth(record,originalIdentity,birth,parents,ancestry){
 try{return JSON.stringify(record)===JSON.stringify(fromBirth(originalIdentity,birth,parents,ancestry));}
 catch{return false;}
}
module.exports=Object.freeze({GROUPS,ANCHOR,OFFSET,founder,verifyFounder,fromBirth,verifyBirth});
