'use strict';
// #189 P4: material failure is part of real location history. A finished
// actual encounter owns the source-verified damage; a future fight at
// that SAME physical site must inherit it, not reset the wall or
// overwrite another original feature. No invented automatic repairs.
const Crypto=require('node:crypto'),Material=require('./tactical-material-response');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function all(s){
 if(s?.mechanicsVersion!==2)return {};
 const histories=s.table?.tacticalEncounterHistory||[];
 if(!Array.isArray(histories)||histories.length>4096)
  throw Error('Original combat material source archive is invalid');
 const sites={};
 for(const row of histories){
  const q=row?.source,b=q?.battle,j=b?.tacticalActions,
   loc=b?.tacticalOpening?.source?.location;
  if(!q||row.seal!==hash(q))
   throw Error('A material site cannot inherit an unsealed battle archive');
  if(b?.mode!=='tactical-v2'||j?.initial?.tacticalMaterialsStart===undefined)
   continue;
  if(typeof loc!=='string'||!loc||
   !j.initial.tacticalMaterialsStart||
   typeof j.initial.tacticalMaterialsStart!=='object'||
   Array.isArray(j.initial.tacticalMaterialsStart))
   throw Error('An originally witnessed material location and foundation required');
  const before=sites[loc]||{},
   from=j.initial.tacticalMaterialsStart,
   after=b.tacticalMaterials||{};
  if(!eq(from,before)||!after||typeof after!=='object'||Array.isArray(after))
   throw Error('A subsequent encounter cannot erase previously fractured material at the same place');
  for(const [id,record] of Object.entries(after)){
   if(typeof id!=='string'||!record||
    Object.keys(record).sort().join('|')!==
     'primaryCapacity|primaryFace|primaryRemaining|secondaryCapacity|secondaryRemaining|sourceHash'||
    !['intact','fractured'].includes(record.primaryFace)||
    record.sourceHash?.length!==64)
    throw Error('Cross-encounter material state has no original source type');
   // Exact legitimate source-owned current work was established by the
   // canonical tactical action replay for this completed encounter.
   if(!b.tacticalActions.rows.some(x=>
    x.source?.result?.obstruction?.materialResponse?.featureId===id||
    x.source?.result?.coverMaterialInterception?.featureId===id||
    x.source?.result?.materialTechniqueContact?.materialResponse?.featureId===id)&&
    !eq(record,before[id]))
    throw Error('An uncontacted material feature cannot change between fights');
  }
  for(const id of Object.keys(before))
   if(!Object.hasOwn(after,id))
    throw Error('A physical material feature disappeared without real repair or destruction');
  // Reconstruct ORIGINAL finite material state from every archived real
  // contact. A signed action mentioning an obstacle cannot fabricate a
  // repair, a second hit or a larger remaining physical capacity.
  if(!Array.isArray(j.rows))
   throw Error('Original archived material action chronology required');
  const Q=require('./typed-quantity'),measured=structuredClone(before);
  for(const action of j.rows){
   const r=action?.source,d=r?.witness?.details,
    obstacle=r?.result?.obstruction?.materialResponse,
    cover=r?.result?.coverMaterialInterception?.materialResponse,
    technique=r?.result?.materialTechniqueContact?.materialResponse;
   if([obstacle,cover,technique].filter(Boolean).length>1)
    throw Error('One original action cannot charge two full material collisions');
   if(!obstacle&&!cover&&!technique)continue;
   const material=obstacle?d?.obstruction?.materialAssessment:
    cover?d?.physicalCoverInterception?.originalMaterialAssessment:
    d?.materialTechniqueTarget?.originalMaterialAssessment,
    id=material?.materialSourceId,previous=id?measured[id]??null:null;
   if(!material||!id||material.site!==loc)
    throw Error('Archived original contact lacks the true individually measured material');
   let incoming;
   if(obstacle)incoming=r.result.obstruction.barrierAbsorbed;
   else if(technique){
    const x=d?.materialTechniqueTarget?.qiContact;
    if(r.intent!=='qi_strike_surface'||x?.force?.kind!=='force'||
     !require('./tactical-physical-force').verifyArchivedSource(
      x.force,x.structuralForceProof,
      r.result?.materialTechniqueContact?.originalPermanentForceSource)||
     x.loadedStroke?.kind!=='distance'||
     !Number.isInteger(x.transferPermille)||x.transferPermille<1||
     x.transferPermille>1000)
     throw Error('Original Qi against physical material needs actually supported independent body work');
    const measured=Q.validate(x.force)*Q.validate(x.loadedStroke)*
     BigInt(x.transferPermille);
    if(measured<1000n||measured%1000n!==0n)
     throw Error('A Qi technique cannot create invented physical material energy');
    incoming=Q.make('impact-work',measured/1000n);
   }else{
    const p=d?.beastAction;
    if(p?.force?.kind!=='force'||p?.loadedStroke?.kind!=='distance'||
     !Number.isInteger(p.transferPermille)||p.transferPermille<0||
     p.transferPermille>1000)
     throw Error('Previously measured cover requires an actual independent beast physical contact');
    const transmitted=Q.validate(p.force)*Q.validate(p.loadedStroke)*
     BigInt(p.transferPermille);
    if(transmitted%1000n!==0n)
     throw Error('Original beast contact work may not be fractional');
    incoming=Q.make('impact-work',transmitted/1000n);
   }
   let original;
   try{original=Material.resolve(material,incoming,{
    location:loc,now:q.started,previous})}
   catch(e){throw Error('Archived barrier changed its physically supported capacity: '+e.message)}
   if(!eq(original,obstacle||cover||technique))
    throw Error('One archived barrier cannot change independently of its original measured impact');
   measured[id]=Material.record(original);
  }
  if(!eq(measured,after))
   throw Error('Archived material cannot regenerate or change without an actual source-resolved contact');
  sites[loc]=structuredClone(after);
 }
 return sites;
}
function at(s,location){
 if(s?.mechanicsVersion!==2||typeof location!=='string'||!location)
  throw Error('Original local candidate material source required');
 return structuredClone(all(s)[location]||{});
}
module.exports=Object.freeze({at,all});
