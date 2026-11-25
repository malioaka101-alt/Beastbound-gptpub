'use strict';
// One ORIGINAL companion species, its own finite Energy and actual line of
// contact. A native mist can obstruct sight; it creates no damage, joules,
// blindness, magical technique for the human, or extra duration.
const Crypto=require('node:crypto'),E=require('../engine'),D=require('./situational-difficulty');
const ORIGIN='candidate-independent-partner-glimmer-veil-v2',
 OBSERVED='A nearby companion fox releases brief mist across the observed opposing sightline',
 WITNESS='partnerMistWitness',COST=5;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function chosen(s,x,choice,intent){
 const a=E.SPECIES.fenfox?.ability;
 if(choice!=='alert'||intent!=='guard'||x?.species!=='fenfox'||
  !a||a.name!=='Glimmer Veil'||a.effect!=='mist'||a.cost!==5||a.power!==4||
  !x.techniques?.includes(a.name)||x.owner||
  !Number.isInteger(x.energy)||!Number.isInteger(x.maxEnergy)||x.energy<5||
  x.energy>x.maxEnergy)return false;
 return Crypto.createHash('sha256').update([s.seed,x.id,s.battle.tacticalOpening.seal,
  s.battle.round,'independent-partner-veil-v2'].join('|')).digest()[0]%2===0;
}
function preflight(s,b,choice,intent,d){
 const selected=chosen(s,b,choice,intent),w=d?.partnerMistWitness;
 if(!selected){
  if(w!==undefined)throw Error('A GM cannot force an independently unchosen partner veil');
  return null;
 }
 const ctx=D.forActor(d,'opponent'),v=ctx?.factors?.find(x=>x.axis==='visibility');
 if(!w||Object.keys(w).sort().join('|')!=='effectBeforeOpposingContact|locallyObservedMistAndSightline|noDamageOrExtraDurationAssumed|originalGlimmerVeilObserved'||
  w.effectBeforeOpposingContact!==true||w.originalGlimmerVeilObserved!==true||
  w.noDamageOrExtraDurationAssumed!==true||!prose(w.locallyObservedMistAndSightline)||
  !ctx||!prose(ctx.observation)||!v||!prose(v.reason)||
  !['minor-obstacle','substantial-obstacle','major-obstacle'].includes(v.level))
  throw Error('An independently chosen mist needs its witnessed opposing line and timing');
 const a=E.SPECIES.fenfox.ability,refinement=require('./native-technique-practice').live(s,b,ctx),cost=refinement?.energyCost??a.cost;
 return {origin:ORIGIN,beastId:b.id,species:b.species,abilityName:a.name,
  effect:a.effect,originalPower:a.power,abilityHash:hash(a),
  energyBefore:b.energy,energySpent:cost,energyAfter:b.energy-cost,...(refinement?{refinement}:{}),
  witnessHash:hash(w),visibilityContext:ctx,noDamageBlindnessOrDurationInferred:true,
  noAdditionalCombatRoll:true};
}
function commit(s,q){
 if(!q)return;
 const b=s.beasts?.[q.beastId],a=E.SPECIES.fenfox?.ability,
  refinement=require('./native-technique-practice').assertLive(s,b,q.visibilityContext,q.refinement),cost=refinement?.energyCost??a.cost;
 if(!b||!a||q.origin!==ORIGIN||b.species!=='fenfox'||b.energy<5||
  b.energy!==q.energyBefore||q.energySpent!==cost||
  q.energyAfter!==b.energy-cost||q.abilityHash!==hash(a))
  throw Error('Partner veil cannot consume unverified original Energy');
 b.energy-=cost;
}
module.exports=Object.freeze({ORIGIN,OBSERVED,WITNESS,COST,chosen,preflight,commit});
