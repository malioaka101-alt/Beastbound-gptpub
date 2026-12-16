'use strict';
// Reuse an already verified ordinary field-calibration receipt rather
// than demand a newly authored physics worksheet on every exchange.
// New observations, changed wounds/condition, range boundaries, special
// interactions and exhausted scope require a new scene assessment.
const Q=require('./typed-quantity'),E=require('../engine'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ordinary=['strike','weapon_strike','guard','advance','withdraw'];
function scope(d){
 const q=d?.standardScope;if(q===undefined)return null;
 const conditionBound=q?.untilContextChanges===true;
 if(!q||Object.keys(q).sort().join('|')!==(conditionBound?'maxSeparation|minSeparation|observation|ordinaryContextRemainsApplicable|untilContextChanges':'maxAdditionalActions|maxSeparation|minSeparation|observation|ordinaryContextRemainsApplicable')||
  (!conditionBound&&(!Number.isInteger(q.maxAdditionalActions)||q.maxAdditionalActions<1||q.maxAdditionalActions>6))||
  q.minSeparation?.kind!=='distance'||q.maxSeparation?.kind!=='distance'||
  Q.validate(q.minSeparation)>Q.validate(q.maxSeparation)||Q.validate(q.maxSeparation)>45000n||
  !prose(q.observation)||q.ordinaryContextRemainsApplicable!==true||
  ['contactSchedule','obstruction','containmentCalibration','nativeMistWitness','nativePrismWitness','verifiedTechniqueId','humanWarningOpportunity','nonhostilityCue','parleyEvidence','localQiAmplification','chargeOperation','preparedBurst','personalVariation','thousandCurrentRouting'].some(k=>d[k]!==undefined)||
  (d.playerAction?.extendedForceSupport!==undefined&&!(conditionBound&&d.playerAction.extendedForceSupport.advancedMeridianProjection===true))||d.beastAction?.extendedForceSupport!==undefined||
  (d.localMovement!==undefined&&!conditionBound)||(d.beastAction?.targetTissue?.intrinsicLocalTolerance!==undefined&&!conditionBound)||
  d.playerAction?.targetTissue?.fieldInjuryCalibration!==undefined||d.beastAction?.targetTissue?.fieldInjuryCalibration!==undefined||
  d.restToRestClearLongitudinalLanes!==true)
  throw Error('Bounded reusable ordinary combat assessment required');
 return q;
}
// Reuse a wound-specific functional assessment only while the very
// same established injuries persist. A changed wound, status, current
// limb support or observed circumstance requires fresh GM context.
function supportsCondition(d,current){
 const wounded=current.player.wounds.some(x=>x!==0)||current.beast.wounds.some(x=>x!==0);
 const z=d.currentInjuredFunction;
 return wounded?!!z&&eq(z.playerWounds,current.player.wounds)&&eq(z.beastWounds,current.beast.wounds):z===undefined;
}
function basis(rows){
 for(let i=rows.length-1;i>=0;i--){
  const r=rows[i];
  if(r.source.standardBasis===undefined)return r.source.witness?.details?.standardScope?r:null;
 }
 return null;
}
function derive(s,pos,intent,index,rows,current){
 const origin=basis(rows),src=origin?.source,d=src?.witness?.details,q=scope(d);
 if(!origin||!q||!ordinary.includes(intent)||!ordinary.includes(src.intent)||pos.containment||
  index-src.index<1||(!q.untilContextChanges&&index-src.index>q.maxAdditionalActions)||
  (d.localMovement!==undefined&&intent!==src.intent)||
  pos.separation?.kind!=='distance'||Q.validate(pos.separation)<Q.validate(q.minSeparation)||Q.validate(pos.separation)>Q.validate(q.maxSeparation)||
  !eq(current.player.wounds,src.result.after.player.wounds)||!eq(current.beast.wounds,src.result.after.beast.wounds)||
  current.player.status!=='ok'||current.beast.status!=='ok'||current.player.stamina<(q.untilContextChanges?1:2)||(!q.untilContextChanges&&current.beast.stamina<2)||
  current.player.stamina>src.result.after.player.stamina||current.beast.stamina>src.result.after.beast.stamina||
  !supportsCondition(d,current)||
  d.location!==s.world.location||d.openingSeal!==s.battle.tacticalOpening.seal)
  throw Error('Ordinary combat scope changed or exhausted; current scene assessment required');
 // This is a derived input record, not a fabricated new GM observation.
 // Existing source details and original evidence stay immutable.
 return {basisSeal:origin.seal,witness:{day:E.day(s),time:E.clock(s),type:'story',
  text:src.witness.text,details:{...structuredClone(d),index,elapsed:structuredClone(pos.elapsed),
  separation:structuredClone(pos.separation),conditionSeal:hash(current)}}};
}
module.exports=Object.freeze({scope,supportsCondition,derive});
