'use strict';
// Shared local form laws and receipt-derived description, not another
// technique ledger. Native owners retain all actual effects and costs.
const B=require('./build'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const safeInt=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
function localFormLaw(root,mode,properties){
 const arc=root.system==='arcane';
 if(root.techniqueId==='arcane_ward'){
  if(!arc||!properties||Object.keys(properties).join('|')!=='duration'||!(root.developmentBasis==='formed-architecture'?['1min','10min','1hour']:['10min','1hour']).includes(properties.duration))throw Error('Actual supported finite protective composition required');
  const original=require('./arcane-ward').FORM,formula=B.spellCost({...original,duration:properties.duration}),base=B.spellCost(original);
  return {resource:'mana',skill:'arcana',attribute:'int',energy:formula.mana,stamina:1,baseDC:15+B.effectGrade(0,{trivial:true})+Math.max(0,formula.complexity-base.complexity),mode,
   extraEnergy:formula.mana-base.mana,modifierDelta:0,damageDelta:0,extraStamina:0,properties:{...properties},formula,
   wardDurationMicroseconds:properties.duration==='1min'?'60000000':properties.duration==='10min'?'600000000':'3600000000',classification:{family:'defensive',delivery:'self-field',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
 }
  if(!['arcane','meridian'].includes(root.system)||!properties||Object.keys(properties).sort().join('|')!=='damage|precision'||!safeInt(properties.damage,4,9)||typeof properties.precision!=='boolean')throw Error('Actual bounded composed strike properties required');
  // Combine existing source cost laws and the already exercised precision
  // delivery surcharge. This is not arbitrary magnitude or a new spell tier.
  const original=arc?require('./arcane-spark').FORM:require('./meridian-qi-strike').FORM,
   form={...original,damage:properties.damage},formula=arc?B.spellCost(form):null,
   base=arc?B.spellCost(original).mana:B.qiTechniqueCost(original),
   raw=arc?formula.mana:B.qiTechniqueCost(form),precisionCost=properties.precision?(arc?1:2):0,
   energy=raw+precisionCost;
  if(!arc&&energy<base)throw Error('Current First-Gate contact owner does not yet support a lower-than-original Qi debit');
  if(arc&&formula.minCircle===null)throw Error('Composed formula is outside supported Circle architecture');
  return {resource:arc?'mana':'qi',skill:arc?'arcana':'cultivation',attribute:arc?'int':'wis',energy,stamina:1,
   baseDC:15+B.effectGrade(0,{trivial:true})+Math.max(0,(arc?formula.complexity:raw)-(arc?B.spellCost(original).complexity:base)),mode,
   extraEnergy:energy-base,modifierDelta:properties.precision?1:0,damageDelta:properties.damage-original.damage,extraStamina:properties.precision?1:0,
   properties:{...properties},...(arc?{formula}:{}),classification:{family:'offensive',delivery:'local-single-contact',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
}
function arcaneRoot(s,id,verifiedRoot){
 if(s.mechanicsVersion!==2||!['arcane_spark','arcane_ward'].includes(id))throw Error('Actual candidate local Arcane effect owner required');
 const p=verifiedRoot??require('./arcane-early-capability').permanent(s),first=s.table?.powerPhysiology?.arcane?.candidateRites?.[1];
 if(!p.earnedEarlyStructures.includes('circle1')||first?.source.target!=='circle1')throw Error('Actual formed First Circle architecture required');
 return {techniqueId:id,learnedSeal:first.seal,learnedMinute:first.source.started+180,system:'arcane',developmentBasis:'formed-architecture'};
}
function assertArcaneCapacity(s,root,law,minute,live,verifiedRoot){
 if(!eq(root,arcaneRoot(s,root.techniqueId,verifiedRoot))||!safeInt(minute,root.learnedMinute,s.world.minutes))throw Error('Original formed architecture and chronology required');
 const p=verifiedRoot??require('./arcane-early-capability').permanent(s),history=[{completedMinute:root.learnedMinute},...['earnedSecond','earnedMatrix','earnedFourth','earnedFifth','earnedSixth','earnedSeventh','earnedEighth','earnedNinth'].map(k=>p[k])];
 let stage=0;
 for(const f of history){if(!f||f.completedMinute>minute)break;stage++;}
 if(!require('./creation-design').arcaneCompositionFits(stage,law))throw Error('Actual historical Circle capability cannot support original formula');
 if(live&&!require('./congenital-phenotype').externalConduit(require('./character').candidatePhenotype(s),'ordinary-external-mana').allowed)
  throw Error('Actual external Mana conduit required');
 return stage;
}
// A carrier is never a granted learned Spark or Ward; exact original
// earned design proof is required whenever an actual action uses it.
function carrier(s,id,proof){
 if(proof?.developmentBasis!=='formed-architecture'||proof.techniqueId!==id)throw Error('Exact earned original formula required');
 const e=require('./creation-design').earnedPersonal(s,proof.id),v=e.candidateVariation,root=e.characterBasis.source;
 if(root.developmentBasis!=='formed-architecture'||root.techniqueId!==id||v.sourceSeal!==proof.sourceSeal)throw Error('Exact earned original formula required');
 assertArcaneCapacity(s,root,v.law,s.world.minutes,true);
 const modifier=Math.floor((s.player.attributes.int-10)/2)+2*s.player.skills.arcana.rank;
 return {techniqueId:id,route:'original-authored-formula',source:'Personally demonstrated original formula '+proof.id+' using verified formed Arcane architecture',modifier,castingDC:12,manaCost:2,
  ...(id==='arcane_spark'?{damage:6,offM:0,nonlethal:true}:{wardSteps:3,wardMagnitude:0})};
}
function describe({id,name,system,root,law,seal,minute}){
 return {identity:{id,name,system,developmentBasis:root.developmentBasis??'retained-source',carrier:root.techniqueId,foundationSeal:root.learnedSeal},
  function:law.classification?.family??'original-strike-variation',properties:structuredClone(law.properties??null),
  grade:law.classification?.effectGrade??null,complexity:law.formula?.complexity??null,mastery:null,rarity:null,prestige:null,
  requirements:{resource:law.resource,sourceVerified:true,minimumCircle:law.formula?.minCircle??null,load:law.formula?.load??null},
  development:{sourceSeal:seal,completedMinute:minute,practiceEnergy:law.energy,practiceStamina:law.stamina},
  execution:{additionalEnergy:law.extraEnergy,additionalStamina:law.extraStamina??null,activationEnergy:law.activationEnergy??(law.formula?law.formula.mana+(law.properties?.precision?1:0):null)},notAProgressionRank:true};
}
// The existing grouped potential scores and established modifier bands
// apply to the uncertainty of practical technique development, not damage,
// reserve size, rank eligibility, or a second check. The two intellectual
// axes have different weights for reconstruction and invention.
const disciplinePotential=Object.freeze({meridian:'gateStability',arcane:'manaCoreArchitecture',soul:'soulDepth',body:'physicalAdaptation',rift:'evolutionaryPlasticity'});
function aptitudeWeights(system,kind){
 if(!Object.hasOwn(disciplinePotential,system)||!['acquisition','invention'].includes(kind))throw Error('Original technique discipline and learning mode required');
 return {[disciplinePotential[system]]:500,comprehension:kind==='acquisition'?300:200,techniqueCreativity:kind==='invention'?300:200};
}
function aptitudeFromFields(system,kind,fields){
 const weights=aptitudeWeights(system,kind),p=require('./potential-mechanics');let weighted=0;
 const values={};
 for(const [k,w] of Object.entries(weights)){if(!safeInt(fields[k],1,9))throw Error('Actual individual technique aptitude required');values[k]=fields[k];weighted+=fields[k]*w;}
 return {version:1,system,kind,fields:values,weighted,modifier:p.bonus(Math.round(weighted/1000)),noStageCap:true};
}
function aptitude(s,system,kind,actorId='player'){
 if(s.mechanicsVersion!==2)throw Error('Candidate technique aptitude required');
 if(actorId==='player')require('./character').candidatePhenotype(s);
 const P=require('./potential-mechanics'),fields={};
 for(const k of Object.keys(aptitudeWeights(system,kind))){const a=P.readForActor(s,k,actorId);if(!a.available)throw Error('Actual original potential source required');fields[k]=a.score;}
 return aptitudeFromFields(system,kind,fields);
}
// Original legacy receipts have no aptitude field. New independent
// technique checks bind the same grouped aptitude as player creation.
function learningEvidence(s,p,system,kind){
 if(!p?.mechanicalFoundation?.unassessedPotential||!Object.keys(aptitudeWeights(system,kind)).every(k=>Object.hasOwn(p.mechanicalFoundation.unassessedPotential,k)))return null;
 return aptitude(s,system,kind,p.actorId);
}
function learningModifier(s,p,system,kind,claim){
 if(claim===undefined)return 0;
 if(!kind)throw Error('Unexpected technique aptitude on ordinary execution');
 const actual=learningEvidence(s,p,system,kind);
 if(!actual||JSON.stringify(actual)!==JSON.stringify(claim))throw Error('Altered individual technique aptitude evidence');
 return actual.modifier;
}
// Native sensory reconstruction uses the same already-owned exact physical
// page as Arcane learning. The native owner still resolves the attempt.
// Replay supplies the claimed page; never replace a historical claim with
// a different available manuscript or treat ownership as learned power.
function techniqueGuidance(s,p,id,mode,minute,properties,claimed){
 const custody=require('./independent-material-custody');
 if(claimed!==undefined){
  const proof=custody.independentStudyGuidance(s,p,id,mode,minute,claimed);
  return proof&&eq(proof,claimed)&&eq(proof.composition,properties)?proof:null;
 }
 for(const proof of custody.independentStudyOptions(s,p,id,mode,minute))
  if(eq(proof.composition,properties))return proof;
 return null;
}
function sensoryGuidance(s,p,id,minute,properties,claimed){return techniqueGuidance(s,p,id,'composed',minute,properties,claimed);}
module.exports=Object.freeze({techniqueGuidance,sensoryGuidance,localFormLaw,arcaneRoot,assertArcaneCapacity,carrier,describe,aptitude,aptitudeFromFields,aptitudeWeights,learningEvidence,learningModifier});
