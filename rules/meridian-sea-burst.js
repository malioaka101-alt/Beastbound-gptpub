'use strict';
// Stage IV contact burst adapter. Original Build owns magnitude and Qi;
// original learned Qi Strike owns carrier damage; Combat.attack owns
// the actual attack, resistance, reactions, wounds and independent RNG.
const Learn=require('./meridian-sustained-reinforcement').burst,
 Q=require('./typed-quantity'),Crypto=require('node:crypto');
const ID=Learn.ID,ORIGIN='source-earned-dantian-sea-one-contact-burst-v2',
 T=4000000n,hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function attackProfile(s){
 const profile=Learn.combatProfile(s),base=require('./meridian-qi-strike').attackProfile(s,'qi_strike');
 return {...base,techniqueId:ID,qiCost:profile.qiCost,offM:profile.magnitude,
  source:'Independently learned Dantian Sea compression released through the original learned Qi Strike contact carrier',
  burstSourceHash:profile.sourceHash,burstRoot:profile.burstRoot,learnedAtMinute:profile.learnedAtMinute};
}
function line(d){
 return d?.verifiedTechniqueId===ID&&d.clearSupportedLocalTechniqueLine===true&&
  d.noInventedLongRangeOrDamageConversion===true&&
  d.noProjectionOrSecondTechnique===true&&prose(d.currentLearnedTechniqueLineObservation)&&
  prose(d.actualLocalTargetAndResistanceObservation)&&prose(d.currentSeaPressureAndReleaseObservation);
}
function pulse(s,{ability,elapsed,witness,gap}={}){
 const p=s.table?.combatants?.player;
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||!line(witness)||
  !p||p.status!=='ok'||p.ward||p.candidateMeridianReinforcement||p.stamina<1||
  p.wounds.some(n=>n>0)||s.player.conditions?.length||s.player.qi<12||
  elapsed?.kind!=='elapsed'||typeof gap!=='bigint'||gap<0n||gap>500n||
  ability?.techniqueId!==ID||ability.damage!==8||ability.offM!==3||ability.qiCost!==12)
  throw Error('Actual healthy independently learned Sea contact burst and current supported release required');
 const expected=attackProfile(s);
 if(!eq(ability,expected)||witness.seaFormationSeal!==expected.burstRoot.seaFormationSeal||
  witness.carrierLessonHash!==expected.burstRoot.carrierLessonHash)
  throw Error('Current individual Dantian burst and original carrier source required');
 const source={origin:ORIGIN,techniqueId:ID,sourceHash:ability.burstSourceHash,
  root:ability.burstRoot,learnedAtMinute:ability.learnedAtMinute,
  witnessHash:hash(witness),elapsed:structuredClone(elapsed),
  expiresAfterAction:Q.make('elapsed',Q.validate(elapsed)+T),
  gap:Q.make('distance',gap),qiBefore:s.player.qi,qiCost:12,qiAfter:s.player.qi-12,
  originalCarrierDamage:8,originalMagnitude:3,oneContactOnly:true,
  noForceEnergyOrSustainedProtection:true};
 return {source,seal:hash(source)};
}
function verifyArchived(s,row,remainingQi,started){
 const r=row?.source,m=r?.result,x=m?.seaBurstPulse?.source,d=r?.witness?.details;
 if(!x||r.intent!=='sea_burst'||m.seaBurstPulse.seal!==hash(x)||x.origin!==ORIGIN||
  x.techniqueId!==ID||!line(d)||x.witnessHash!==hash(d)||
  !eq(x.elapsed,d.elapsed)||x.elapsed?.kind!=='elapsed'||
  !eq(x.expiresAfterAction,m.position.elapsed)||Q.validate(x.expiresAfterAction)!==Q.validate(x.elapsed)+T||
  x.gap?.kind!=='distance'||Q.validate(x.gap)>500n||
  Q.validate(x.gap)!==Q.validate(d.separation)-Q.validate(d.playerForwardExtent)-Q.validate(d.beastForwardExtent)||
  x.qiBefore!==remainingQi||!Number.isInteger(remainingQi)||remainingQi<12||x.qiCost!==12||x.qiAfter!==remainingQi-12||
  x.originalCarrierDamage!==8||x.originalMagnitude!==3||x.oneContactOnly!==true||
  x.noForceEnergyOrSustainedProtection!==true||
  m.learnedTechnique?.techniqueId!==ID||m.learnedTechnique.actualResource!=='qi'||
  m.learnedTechnique.resourceSpent!==12||m.learnedTechnique.originalAuthoredDamage!==8||
  m.learnedTechnique.originalOffensiveMagnitude!==3||m.playerCost!==1||
  m.learnedTechnique.hit!==(m.playerAction?.originalAttack?.hit===true)||
  m.meridianActiveCirculation!==undefined||m.maintainedMeridian!==undefined||m.materialTechniqueContact!==undefined)
  throw Error('Unverified original archived Sea contact burst, duration or finite reserve');
 const lesson=Learn.learned(s),original=require('./meridian-early-capability').permanent(s);
 if(!lesson||lesson.gateSourceHash!==x.sourceHash||lesson.learnedAtMinute!==x.learnedAtMinute||
  x.learnedAtMinute>started||original.earnedSea?.sourceSeal!==x.root?.seaFormationSeal||
  x.root?.seaFormationSeal!==d.seaFormationSeal||x.root?.carrierLessonHash!==d.carrierLessonHash||
  hash(x.root)!==x.sourceHash)
  throw Error('Archived Sea burst requires its personally earned Sea and carrier lesson before the encounter');
 return true;
}
module.exports=Object.freeze({ID,ORIGIN,attackProfile,pulse,verifyArchived});
