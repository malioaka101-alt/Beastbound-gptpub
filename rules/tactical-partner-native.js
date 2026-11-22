'use strict';
// Only original catalogue species whose different physical visibility effects
// are actually attested. Dispatch never confers a new technique by species,
// consent, Sync level, player command, or a chosen extra-die bonus.
const Mist=require('./tactical-partner-veil'),Prism=require('./tactical-partner-prism');
const LAWS=Object.freeze({fenfox:Mist,glasswing:Prism});
const FIELDS=Object.freeze(['partnerMistWitness','partnerPrismWitness']);
function lawForBeast(b){return LAWS[b?.species]??null;}
function lawForOrigin(origin){
 return Object.values(LAWS).find(l=>l.ORIGIN===origin)??null;
}
function preflight(s,b,kind,intent,d){
 const law=lawForBeast(b);
 for(const field of FIELDS)if(d?.[field]!==undefined&&field!==(law?.WITNESS??(law===Mist?'partnerMistWitness':null)))
  throw Error('One native species cannot impersonate another witnessed protective effect');
 return law?law.preflight(s,b,kind,intent,d):null;
}
function commit(s,q){
 if(q===undefined||q===null)return;
 const law=lawForOrigin(q.origin);
 if(!law||s.beasts?.[q.beastId]?.species!==(law===Mist?'fenfox':'glasswing'))
  throw Error('Unknown or mismatched partner native protection source');
 return law.commit(s,q);
}
function published(q){
 const law=lawForOrigin(q?.origin);
 if(!law)throw Error('Unsupported partner native public observation');
 return {abilityName:q.abilityName,observedEffect:law.OBSERVED,
  originalEnergySpent:q.energySpent,noInferredDamageBlindnessOrExtraDuration:true};
}
module.exports=Object.freeze({preflight,commit,published,lawForOrigin});
