'use strict';
// P4 species-local visibility owner. Dispatch is limited to the two
// ORIGINAL catalogue species and their DIFFERENT witnessed mechanisms:
// Lanternfen Fox Glimmer Veil (mist), Glasswing Skimmer Prism Flicker
// (brief refracted light). Neither authored "power" is a damage/joule law.
const Mist=require('./tactical-native-mist'),Prism=require('./tactical-native-prism');
const RULES=Object.freeze({
 fenfox:Object.freeze({owner:Mist,origin:Mist.ORIGIN,abilityName:'Glimmer Veil',action:'glimmer-veil',species:'fenfox',effect:'mist',cost:5,power:4,observedEffect:Mist.OBSERVED_EFFECT}),
 glasswing:Object.freeze({owner:Prism,origin:Prism.ORIGIN,abilityName:'Prism Flicker',action:'prism-flicker',species:'glasswing',effect:'light',cost:5,power:4,observedEffect:Prism.OBSERVED_EFFECT})
});
function member(s){const id=s.battle?.beastId;return s.beasts?.[id];}
function byBeast(b,a){
 if(!a?.nativeTechnique)return null;
 const rule=RULES[b?.species];
 if(!rule)throw Error('A current source-supported individual native ability is required');
 return rule;
}
function assess(s,b,a){
 const law=byBeast(b,a);
 if(!law)throw Error('An original individual native technique assessment is required');
 return law.owner.assess(s,b,a);
}
function choice(s,decision){
 const b=member(s),law=byBeast(b,b?.combatAssessment);
 return law?law.owner.choice(s,decision):{chosen:false};
}
function preflight(s,decision,d){
 const b=member(s),law=byBeast(b,b?.combatAssessment);
 if(!law){
  if(d?.nativeMistWitness!==undefined||d?.nativePrismWitness!==undefined)
   throw Error('A GM witness cannot force an independently unchosen native technique');
  return {chosen:false};
 }
 if(law.species==='fenfox'&&d?.nativePrismWitness!==undefined||
    law.species==='glasswing'&&d?.nativeMistWitness!==undefined)
  throw Error('One species native manifestation cannot impersonate another');
 return law.owner.preflight(s,decision,d);
}
function commit(s,pick){
 const b=member(s),law=byBeast(b,b?.combatAssessment);
 if(!law||pick?.origin!==law.origin||pick?.action!==law.action)
  throw Error('Only the original independently chosen native species mechanism can spend Energy');
 return law.owner.commit(s,pick);
}
// Preserve original species-specific visibility evidence during archived replay.
function verifyArchivedWitness(law,details,context){
 const field=law?.species==='fenfox'?'nativeMistWitness':law?.species==='glasswing'?'nativePrismWitness':null,
  w=field&&details?.[field],f=context?.factors?.find(x=>x.axis==='visibility'),
  prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
 if(!field||!w||!f||!['minor-obstacle','substantial-obstacle','major-obstacle'].includes(f.level)||
   !prose(f.reason)||!prose(context.observation))
  throw Error('Unverified archived native witnessed visibility interference');
 if(field==='nativeMistWitness'){
  if(Object.keys(w).sort().join('|')!=='effectBeforeNextSpellContact|locallyObservedMistAndSightline|noDamageOrExtraDurationAssumed|originalNativeMistObserved'||
   w.originalNativeMistObserved!==true||w.effectBeforeNextSpellContact!==true||
   w.noDamageOrExtraDurationAssumed!==true||!prose(w.locallyObservedMistAndSightline)||details.nativePrismWitness!==undefined)
   throw Error('Unverified archived native witnessed visibility interference');
 }else if(Object.keys(w).sort().join('|')!=='effectBeforeNextSpellContact|locallyObservedLightAndSightline|noBlindnessOrDamageOrExtraDurationAssumed|originalNativePrismObserved'||
   w.originalNativePrismObserved!==true||w.effectBeforeNextSpellContact!==true||
   w.noBlindnessOrDamageOrExtraDurationAssumed!==true||!prose(w.locallyObservedLightAndSightline)||details.nativeMistWitness!==undefined)
   throw Error('Unverified archived native witnessed visibility interference');
 return true;
}
function archived(origin){
 if(typeof origin!=='string')return null;
 const law=Object.values(RULES).find(x=>x.origin===origin);
 if(!law)return null;
 const {owner,...withoutOwner}=law;
 return withoutOwner;
}
module.exports=Object.freeze({assess,choice,preflight,commit,archived,verifyArchivedWitness});
