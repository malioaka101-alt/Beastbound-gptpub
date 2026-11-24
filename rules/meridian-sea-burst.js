'use strict';
// Stage IV contact burst adapter. Original Build owns magnitude and Qi;
// original learned Qi Strike owns carrier damage; Combat.attack owns
// the actual attack, resistance, reactions, wounds and independent RNG.
const Learning=require('./meridian-sustained-reinforcement'),
 Q=require('./typed-quantity'),Crypto=require('node:crypto');
const T=4000000n,hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function create(Learn,physical=false,constitutional=false){
const ID=Learn.ID,ORIGIN=constitutional?'source-earned-constitution-one-contact-burst-v2':physical?'source-earned-physique-one-contact-burst-v2':'source-earned-dantian-sea-one-contact-burst-v2',PRICE=constitutional?60:physical?30:12,MAGNITUDE=constitutional?6:physical?5:3,INTENT=constitutional?'constitution_burst':physical?'physique_burst':'sea_burst';
function attackProfile(s){
 const profile=Learn.combatProfile(s),base=require('./meridian-qi-strike').attackProfile(s,'qi_strike');
 return {...base,techniqueId:ID,qiCost:profile.qiCost,offM:profile.magnitude,
  source:constitutional?'Independently learned individual constitutional arm tissue compression released through the original learned Qi Strike contact carrier':physical?'Independently learned integrated arm tissue compression released through the original learned Qi Strike contact carrier':'Independently learned Dantian Sea compression released through the original learned Qi Strike contact carrier',
  burstSourceHash:profile.sourceHash,burstRoot:profile.burstRoot,learnedAtMinute:profile.learnedAtMinute};
}
function line(d){
 return d?.verifiedTechniqueId===ID&&d.clearSupportedLocalTechniqueLine===true&&
  d.noInventedLongRangeOrDamageConversion===true&&
  d.noProjectionOrSecondTechnique===true&&prose(d.currentLearnedTechniqueLineObservation)&&
  prose(d.actualLocalTargetAndResistanceObservation)&&prose(d.currentSeaPressureAndReleaseObservation);
}
function sourceLine(d,ability){
 return line(d)&&d.seaFormationSeal===ability.burstRoot?.seaFormationSeal&&
 d.carrierLessonHash===ability.burstRoot?.carrierLessonHash&&(!physical||require('./meridian-physique-delivery').burstLine(d,ability.burstRoot.tissueDelivery));
}
function verifyChargeRoot(s,x,d,minute){
 const lesson=Learn.learned(s),original=require('./meridian-early-capability').permanent(s);
 return !!lesson&&lesson.gateSourceHash===x.sourceHash&&lesson.learnedAtMinute===x.learnedAtMinute&&x.learnedAtMinute<=minute&&
 original.earnedSea?.sourceSeal===x.root?.seaFormationSeal&&hash(x.root)===x.sourceHash&&sourceLine(d,{burstRoot:x.root})&&
 (!physical||eq(Learn.verifyAt(s,minute).root,x.root));
}
function pulse(s,{ability,elapsed,witness,gap}={}){
 const p=s.table?.combatants?.player;
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||!line(witness)||
  !p||p.status!=='ok'||p.ward||p.candidateMeridianReinforcement||p.stamina<1||
  p.wounds.some(n=>n>0)||s.player.conditions?.length||s.player.qi<PRICE||
  elapsed?.kind!=='elapsed'||typeof gap!=='bigint'||gap<0n||gap>500n||
  ability?.techniqueId!==ID||ability.damage!==8||ability.offM!==MAGNITUDE||ability.qiCost!==PRICE)
  throw Error('Actual healthy independently learned Sea contact burst and current supported release required');
 const expected=attackProfile(s);
 if(!eq(ability,expected)||witness.seaFormationSeal!==expected.burstRoot.seaFormationSeal||
  witness.carrierLessonHash!==expected.burstRoot.carrierLessonHash||physical&&!require('./meridian-physique-delivery').burstLine(witness,expected.burstRoot.tissueDelivery))
  throw Error('Current individual Dantian burst and original carrier source required');
 const prepared=witness.preparedBurst===undefined?null:require('./meridian-prepared-burst').plan(ID,Learn.combatProfile(s).originalQiFlow,witness.preparedBurst);
 const source={origin:ORIGIN,techniqueId:ID,sourceHash:ability.burstSourceHash,
  ...(prepared?{prepared}:{}),
  root:ability.burstRoot,learnedAtMinute:ability.learnedAtMinute,
  witnessHash:hash(witness),elapsed:structuredClone(elapsed),
  expiresAfterAction:Q.make('elapsed',Q.validate(elapsed)+T),
  gap:Q.make('distance',gap),qiBefore:s.player.qi,qiCost:PRICE,qiAfter:s.player.qi-PRICE,
  originalCarrierDamage:8,originalMagnitude:MAGNITUDE,oneContactOnly:true,
  noForceEnergyOrSustainedProtection:true};
 return {source,seal:hash(source)};
}
function verifyArchived(s,row,remainingQi,started){
 const r=row?.source,m=r?.result,x=m?.seaBurstPulse?.source,d=r?.witness?.details;
 if(!x||r.intent!==INTENT||m.seaBurstPulse.seal!==hash(x)||x.origin!==ORIGIN||
  x.techniqueId!==ID||!line(d)||x.witnessHash!==hash(d)||
  !eq(x.elapsed,d.elapsed)||x.elapsed?.kind!=='elapsed'||
  !eq(x.expiresAfterAction,m.position.elapsed)||Q.validate(x.expiresAfterAction)!==Q.validate(x.elapsed)+T||
  x.gap?.kind!=='distance'||Q.validate(x.gap)>500n||
  Q.validate(x.gap)!==Q.validate(d.separation)-Q.validate(d.playerForwardExtent)-Q.validate(d.beastForwardExtent)||
  x.qiBefore!==remainingQi||!Number.isInteger(remainingQi)||remainingQi<PRICE||x.qiCost!==PRICE||x.qiAfter!==remainingQi-PRICE||
  x.originalCarrierDamage!==8||x.originalMagnitude!==MAGNITUDE||x.oneContactOnly!==true||
  x.noForceEnergyOrSustainedProtection!==true||
  m.learnedTechnique?.techniqueId!==ID||m.learnedTechnique.actualResource!=='qi'||
  m.learnedTechnique.resourceSpent!==PRICE||m.learnedTechnique.originalAuthoredDamage!==8||
  m.learnedTechnique.originalOffensiveMagnitude!==MAGNITUDE||m.playerCost!==1||
  m.learnedTechnique.hit!==((m.originalAttack??m.playerAction?.originalAttack)?.hit===true)||
  m.meridianActiveCirculation!==undefined||m.maintainedMeridian!==undefined||m.materialTechniqueContact!==undefined)
  throw Error('Unverified original archived Sea contact burst, duration or finite reserve');
 const lesson=Learn.learned(s),original=require('./meridian-early-capability').permanent(s);
 if(d.preparedBurst!==undefined){
  const P=require('./meridian-prepared-burst');
  if(m.enemyAction!=='hold'||m.nativeAbility!==undefined||!P.verify(ID,P.historicalFlow(original,started),d.preparedBurst,x.prepared))
   throw Error('Unverified original prepared burst timing or independent contact');
 }else if(x.prepared!==undefined)throw Error('Prepared burst requires its actual original witness');
 if(!lesson||lesson.gateSourceHash!==x.sourceHash||lesson.learnedAtMinute!==x.learnedAtMinute||
  x.learnedAtMinute>started||original.earnedSea?.sourceSeal!==x.root?.seaFormationSeal||
  x.root?.seaFormationSeal!==d.seaFormationSeal||x.root?.carrierLessonHash!==d.carrierLessonHash||
  hash(x.root)!==x.sourceHash||physical&&(!eq(Learn.verifyAt(s,started).root,x.root)||!require('./meridian-physique-delivery').burstLine(d,x.root.tissueDelivery)))
  throw Error('Archived Sea burst requires its personally earned Sea and carrier lesson before the encounter');
 return true;
}
return Object.freeze({ID,ORIGIN,attackProfile,pulse,verifyArchived,sourceLine,verifyChargeRoot});
}
module.exports=Object.freeze({...create(Learning.burst),physique:create(Learning.physiqueBurst,true),
 ...(Learning.constitutionBurst?{constitution:create(Learning.constitutionBurst,true,true)}:{})});
