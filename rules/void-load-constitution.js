'use strict';
// A lost ordinary external Mana conduit, not a lost Mana reserve or
// automatic spatial organ. Original Anchor/Fold owners prove the latter.
const P=require('./congenital-phenotype'),E=require('../engine');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function eligible(p){return P.voidLoad(p)&&p.loci.filter(x=>x.expression==='expressed').length===1;}
function adjustment(p,witness,minute,actorId){
 const d=witness?.details,v=d?.voidLoadInterference;
 if(v===undefined)return 0;
 if(!Number.isSafeInteger(minute)||minute<0||witness.type!=='story'||witness.day!==E.day({world:{minutes:minute}})||
  witness.time!==E.clock({world:{minutes:minute}})||d.actorId!==actorId||!actorId||
  d.difficultyContexts!==undefined||!v||Object.keys(v).sort().join('|')!=='actualAlternateOrganObservation|actualConduitResponse|actualFieldObservation|actualLocalInterferenceObservation|noEnergyTransferOrOtherMitigation|sourceChannel'||
  v.sourceChannel!=='ordinary-external-mana'||!prose(v.actualFieldObservation)||!prose(v.actualLocalInterferenceObservation)||
  !prose(v.actualAlternateOrganObservation)||v.noEnergyTransferOrOtherMitigation!==true)
  throw Error('Fresh actual external Mana interference and earned spatial interface observation required');
 // This narrow comparison concerns only an actual field that would couple
 // through a normal external Mana conduit. Ordinary coupling costs -2;
 // absent coupling avoids that penalty, never bonuses ordinary clear paths.
 if(eligible(p)&&v.actualConduitResponse==='absent-coupling')return 0;
 if(P.externalConduit(p,'ordinary-external-mana').allowed&&v.actualConduitResponse==='observed-coupling')return -2;
 throw Error('Original conduit anatomy and witnessed local interference do not reconcile');
}
module.exports=Object.freeze({eligible,adjustment});
