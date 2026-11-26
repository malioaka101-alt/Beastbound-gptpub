'use strict';
// XVI: inherited pattern recognition and social transmission are
// independent. The physical manuscript owner owns every access right.
const P=require('./congenital-phenotype'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function sharedAt(h,minute){
 const history=h.lifeHistory;
 // A legacy household without a retained life baseline cannot prove
 // historical shared status. Do not infer a family archive retrospectively.
 if(!history||!Array.isArray(history.receipts))return false;
 const last=history.receipts.findLast(r=>r.source.day*1440<=minute);
 return (last?.source.nextStatus??history.baseline)==='shared';
}
function designate(s,asset,d,minute,live=false){
 if(d.kinArchive===undefined)return asset.kinArchive??null;
 const a=d.kinArchive,w=s.table?.realm,h=w?.emergentHouseholds?.households?.[a?.householdId];
 if(s.mechanicsVersion!==2||!(s.campaign?.constitutionCatalogueVersion>=16)||!Number.isSafeInteger(minute)||minute<0||!a||Object.keys(a).sort().join('|')!=='actualPreservationAgreement|householdId|noInheritedKnowledgeOrAccess|voluntaryFamilyPreservation'||
  !prose(a.actualPreservationAgreement)||a.voluntaryFamilyPreservation!==true||a.noInheritedKnowledgeOrAccess!==true||
  asset.kinArchive||asset.ownerId!==asset.authorId||d.fromId!==asset.authorId||d.toId===d.fromId||
  !h||!require('../world/emergent-households').valid(w,h)||h.source.foundedDay*1440>minute||!sharedAt(h,minute)||live&&h.status!=='shared'||
  !h.source.founders.some(f=>f.actorId===d.fromId&&f.originHash===asset.authorOriginHash)||
  !h.source.founders.some(f=>f.actorId===d.toId&&f.originHash===w.emergentPeople?.people?.[f.id]?.originHash)||d.bothFreelyAgree!==true||d.permanentPhysicalTransfer!==true||
  !asset.learnedSourceHash||!asset.creationSeal)
  throw Error('Actual voluntary transfer of an earned physical page within a verified family household required');
 return {version:1,householdId:h.id,householdSourceHash:h.sourceHash,originalAuthorId:asset.authorId,
  firstCustodianId:d.toId,originalCreationSeal:asset.creationSeal,learnedSourceHash:asset.learnedSourceHash,
  preservationMinute:minute,agreementHash:hash(a),noInheritedKnowledgeOrAccess:true};
}
// Called only after the original custody owner has verified the actual
// page and historical possession. No surname, blood or family membership
// creates access. A voluntary recipient outside the family can learn.
function recognition(s,asset,learnerId,minute,supervision=null){
 const a=asset?.kinArchive;
 if(!Number.isSafeInteger(minute)||minute<0||!a||a.version!==1||a.noInheritedKnowledgeOrAccess!==true||!Number.isSafeInteger(a.preservationMinute)||asset.ownerId!==(supervision?.custodianId??learnerId)||!asset.lastTransferSeal||asset.createdMinute>=minute||
  a.preservationMinute>minute||a.originalCreationSeal!==asset.creationSeal||a.learnedSourceHash!==asset.learnedSourceHash)
  return null;
 const phenotype=P.actorProfile(s,learnerId);
 if(!P.resonantKinArchive(phenotype))return null;
 // The source owner independently verifies custody and presence; the
 // phenotype cannot grant access, a new memory or an additional action.
 return {version:1,phenotypeSeal:phenotype.seal,archiveSourceHash:hash(a),manuscriptId:asset.id,
  creationSeal:asset.creationSeal,transferSeal:asset.lastTransferSeal,...(supervision?{supervisionHash:hash(supervision)}:{}),modifier:1,noAutomaticLearning:true,noAccessByAncestry:true};
}
module.exports=Object.freeze({designate,recognition});
