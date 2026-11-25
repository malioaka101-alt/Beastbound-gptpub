'use strict';
// Glasswing Skimmer's genuine original Prism Flicker: refracted short light,
// NOT a renamed Lanternfen Fox mist. A willing, separately acting individual
// may spend five of its own Energy when a source-observed flash crosses the
// immediate opposing sightline. No blindness, damage, sustained illumination,
// force, spell-learning, new combat roll, or permanent defense is inferred.
const Crypto=require('node:crypto'),E=require('../engine'),
 D=require('./situational-difficulty');
const ORIGIN='candidate-independent-partner-prism-flicker-v2',
 OBSERVED='The Glasswing Skimmer briefly reflects prismatic light across the opposing sightline',
 WITNESS='partnerPrismWitness',COST=5;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function chosen(s,b,independentResponse,intent){
 const a=E.SPECIES.glasswing?.ability;
 if(independentResponse!=='alert'||intent!=='guard'||b?.species!=='glasswing'||
  !a||a.name!=='Prism Flicker'||a.effect!=='light'||a.cost!==COST||a.power!==4||
  !Array.isArray(b.techniques)||!b.techniques.includes(a.name)||b.owner||
  !Number.isInteger(b.energy)||!Number.isInteger(b.maxEnergy)||b.energy<COST||
  b.energy>b.maxEnergy)return false;
 return Crypto.createHash('sha256').update([s.seed,b.id,s.battle.tacticalOpening.seal,
  s.battle.round,'independent-partner-prismatic-flash-v2'].join('|')).digest()[0]%2===0;
}
function preflight(s,b,kind,intent,d){
 const selected=chosen(s,b,kind,intent),w=d?.[WITNESS];
 if(!selected){
  if(w!==undefined)throw Error('A GM cannot force an independently unchosen partner Prism Flicker');
  return null;
 }
 const context=D.forActor(d,'opponent'),
  f=context?.factors?.find(x=>x.axis==='visibility');
 if(!w||Object.keys(w).sort().join('|')!=='effectBeforeOpposingContact|locallyObservedLightAndSightline|noBlindnessOrDamageOrExtraDurationAssumed|originalPrismFlickerObserved'||
  w.effectBeforeOpposingContact!==true||w.originalPrismFlickerObserved!==true||
  w.noBlindnessOrDamageOrExtraDurationAssumed!==true||!prose(w.locallyObservedLightAndSightline)||
  !context||!prose(context.observation)||!f||!prose(f.reason)||
  !['minor-obstacle','substantial-obstacle','major-obstacle'].includes(f.level))
  throw Error('Independently chosen Prism Flicker needs the actual short reflected light sightline and timing');
 const a=E.SPECIES.glasswing.ability,refinement=require('./native-technique-practice').live(s,b,context),cost=refinement?.energyCost??a.cost;
 return {origin:ORIGIN,beastId:b.id,species:b.species,abilityName:a.name,effect:a.effect,
  originalPower:a.power,abilityHash:hash(a),energyBefore:b.energy,
  energySpent:cost,energyAfter:b.energy-cost,...(refinement?{refinement}:{}),witnessHash:hash(w),
  visibilityContext:context,noBlindnessDamageOrDurationInferred:true,
  noAdditionalCombatRoll:true};
}
function commit(s,q){
 if(!q)return;
 const b=s.beasts?.[q.beastId],a=E.SPECIES.glasswing?.ability,
  refinement=require('./native-technique-practice').assertLive(s,b,q.visibilityContext,q.refinement),cost=refinement?.energyCost??a.cost;
 if(!b||!a||q.origin!==ORIGIN||b.species!=='glasswing'||
  b.energy!==q.energyBefore||b.energy<COST||q.energySpent!==cost||
  q.energyAfter!==b.energy-cost||q.abilityHash!==hash(a))
  throw Error('Original Glasswing prismatic protection cannot spend unsupported native Energy');
 b.energy-=cost;
}
module.exports=Object.freeze({ORIGIN,OBSERVED,WITNESS,COST,chosen,preflight,commit});
