'use strict';
// P4 source-owned prismatic light manifestation, confined to the
// ORIGINAL innate Prism Flicker of one unowned wild Glasswing Skimmer.
// No inferred offensive damage, kinetic work, blindness, persistent light, or
// human spell acquisition. The original species cost remains five.
const Crypto=require('node:crypto'),E=require('../engine'),
 D=require('./situational-difficulty');
const ORIGIN='gm-witnessed-native-prism-flicker-readiness-v2',
 SPECIES='glasswing',EFFECT='light',
 OBSERVED_EFFECT='brief wing-reflected prismatic light crosses the current short casting line';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function assess(s,b,a){
 const n=a?.nativeTechnique,def=E.SPECIES?.[SPECIES]?.ability,
  sight=s.battle?.beastId===b?.id?s.battle.originalSpace?.sourceEvent:
   [...(s.log||[])].reverse().find(x=>x.type==='encounter'&&x.details?.origin==='engine-local-wildlife-encounter'&&x.details.beastId===b?.id);
 if(!n||Object.keys(n).sort().join('|')!=='abilityName|beastId|effect|observedAtMinute|observedNativePreparation|origin|sightingHash|species'||
  n.origin!==ORIGIN||n.species!==SPECIES||n.beastId!==b?.id||n.abilityName!=='Prism Flicker'||n.effect!==EFFECT||
  !sight||sight.type!=='encounter'||sight.details?.origin!=='engine-local-wildlife-encounter'||
  sight.details.beastId!==b.id||sight.details.species!==b.species||
  sight.details.location!==s.world.location||n.sightingHash!==hash(sight)||
  !Number.isInteger(n.observedAtMinute)||n.observedAtMinute!==a.worldMinute||
  !prose(n.observedNativePreparation)||b?.species!==SPECIES||
  !Array.isArray(b.techniques)||!b.techniques.includes(def?.name)||
  !def||def.name!==n.abilityName||def.effect!==n.effect||def.cost!==5||def.power!==4||
  !Number.isInteger(b.energy)||!Number.isInteger(b.maxEnergy)||b.energy<0||b.energy>b.maxEnergy||
  b.owner||s.player.partnerIds?.includes(b.id)||b.relationship!=='wild'||
  !Number.isInteger(b.sapience)||b.sapience>2||a.sapience>2||
  a.behavior?.style!=='cautious'||a.behavior?.nonlethal!==true||
  a.beastId!==b.id||a.species!==b.species||a.evolutionStage!==b.evolutionStage||
  !E.LOCATIONS[s.world.location]?.spawns?.includes(b.species))
  throw Error('Original wild individual Prism Flicker and real native energy required');
 return {origin:ORIGIN,abilityName:def.name,effect:def.effect,energyCost:def.cost,
  originalAuthoredPower:def.power,assessmentHash:hash(n)};
}
function choice(s,decision){
 const f=s.battle,b=s.beasts?.[f?.beastId],a=b?.combatAssessment;
 if(a?.nativeTechnique===undefined)return {chosen:false};
 const source=assess(s,b,a);
 const expected=require('./combat-agency').choose(s);
 if(JSON.stringify(expected)!==JSON.stringify(decision))
  throw Error('Native technique choice cannot be supplied by the player');
 if(f?.mode!=='tactical-v2'||f.beastId!==b.id||
  f.tacticalOpening?.source?.assessmentSeal!==hash({stats:a.stats,behavior:f.enemyBehavior,
   source:a.source,worldMinute:a.worldMinute,nativeTechnique:a.nativeTechnique})||
  a.used!==true||a.usedAtMinute!==f.tacticalOpening.source.started)
  throw Error('Prism Flicker was not source-established before the encounter');
 // An individual defensive response. Pure per-actor/round draw, not a
 // second combat roll, response to the player's hit, or a guaranteed
 // technique from merely belonging to the species.
 const chosen=decision.plan==='hold'&&b.energy>=source.energyCost&&
  Crypto.createHash('sha256').update([s.seed,b.id,f.startedAt,f.round,
   'independent-defensive-native-prism-v2'].join('|')).digest()[0]%2===0;
 return {...source,chosen,action:'prism-flicker'};
}
function preflight(s,decision,d){
 const selected=choice(s,decision);
 if(!selected.chosen){
  if(d?.nativePrismWitness!==undefined)
   throw Error('A GM witness cannot force an independently unchosen native technique');
  return selected;
 }
 const w=d?.nativePrismWitness,context=D.forActor(d,'player'),
  factor=context?.factors?.find(x=>x.axis==='visibility');
 if(!w||Object.keys(w).sort().join('|')!=='effectBeforeNextSpellContact|locallyObservedLightAndSightline|noBlindnessOrDamageOrExtraDurationAssumed|originalNativePrismObserved'||
  !prose(w.locallyObservedLightAndSightline)||w.originalNativePrismObserved!==true||
  w.effectBeforeNextSpellContact!==true||w.noBlindnessOrDamageOrExtraDurationAssumed!==true||
  !context||!factor||!['minor-obstacle','substantial-obstacle','major-obstacle'].includes(factor.level)||
  !prose(factor.reason)||!prose(context.observation))
  throw Error('Current witnessed native prismatic light manifestation, visible interference and timing required');
 const b=s.beasts[s.battle.beastId],refinement=require('./native-technique-practice').live(s,b,context);
 return {...selected,visibilityContext:context,...(refinement?{refinement}:{})};
}
function commit(s,pick){
 if(!pick.chosen)throw Error('No independently chosen native prismatic light action to resolve');
 const b=s.beasts[s.battle.beastId],source=assess(s,b,b.combatAssessment);
 if(source.assessmentHash!==pick.assessmentHash||b.energy<source.energyCost)
  throw Error('No actual individual source-owned energy for Prism Flicker');
 const refinement=require('./native-technique-practice').assertLive(s,b,pick.visibilityContext,pick.refinement),cost=refinement?.energyCost??source.energyCost;
 const before=b.energy;b.energy-=cost;
 return {internal:{origin:ORIGIN,abilityName:source.abilityName,effect:EFFECT,
  originalAuthoredPower:source.originalAuthoredPower,beastId:b.id,
  sightingHash:b.combatAssessment.nativeTechnique.sightingHash,energyBefore:before,
  energySpent:cost,energyAfter:b.energy,...(refinement?{refinement}:{}),noPhysicalDamageInferred:true,
  noAdditionalCombatRoll:true,visibilityContext:pick.visibilityContext},
 public:{abilityName:source.abilityName,observedEffect:OBSERVED_EFFECT,
  noAutomaticDamageOrCompelledBond:true}};
}
module.exports=Object.freeze({ORIGIN,OBSERVED_EFFECT,assess,choice,preflight,commit});
