'use strict';
// One paid local application of the ORIGINAL learned tissue circulation.
// D14 illustrative candidate force/tolerance ratios, NOT magnitude-to-work,
// a new skill, a Qi/sec conversion, or an automatic rank benefit.
// Current original learner owns route, flow, stability and finite cost.
const Q=require('./typed-quantity'),P=require('./physical-capability'),
 Delivery=require('./meridian-physique-delivery'),Crypto=require('node:crypto');
const ORIGIN='candidate-original-learned-local-physical-amplification-v2',
 TIMED_ORIGIN='candidate-original-learned-local-physical-amplification-timed-v2',
 DeliveryBudget=require('./meridian-local-delivery-budget'),
 ratios=Object.freeze({force:1800,impactTolerance:1500}),
 // Independently calibrated locomotion channels; not inferred from force.
 movementRatios=Object.freeze({speed:1200,acceleration:1500}),
 channels=k=>k==='movement'?['speed','acceleration']:[k],
 prices=Object.freeze({physique_sustained_reinforcement:15,domain_sustained_reinforcement:22});
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function owner(id){if(!Object.hasOwn(prices,id))throw Error('Original learned integrated local circulation required');return require('./meridian-sustained-reinforcement').forTechnique(id);}
function law(d,intent,root,reference){
 const w=d?.localQiAmplification,region=root?.region,
  channel=['strike','weapon_strike','local_exertion'].includes(intent)?'force':intent==='guard'?'impactTolerance':
   ['advance','withdraw','local_jump','local_travel'].includes(intent)?'movement':null;
 if(!w||!channel||w.channel!==channel||!Object.hasOwn(prices,w.techniqueId)||
  (intent!=='local_travel'&&d.localJourney!==undefined)||(intent==='local_travel'&&d.localJourney===undefined)||(intent!=='local_jump'&&d.localBallistic!==undefined)||(intent!=='local_exertion'&&(d.localExertion!==undefined||d.localSustained!==undefined))||
  Object.keys(w).sort().join('|')!==(channel==='impactTolerance'?'actualLocalApplicationObservation|channel|contactRegion|delivery|noSecondTechniqueOrPersistentBonus|region|techniqueId':channel==='movement'?'actualLocalApplicationObservation|channel|delivery|locomotorSupportObservation|noSecondTechniqueOrPersistentBonus|region|techniqueId':'actualLocalApplicationObservation|channel|delivery|noSecondTechniqueOrPersistentBonus|region|techniqueId')||
  w.noSecondTechniqueOrPersistentBonus!==true||w.region!==region||
  !prose(w.actualLocalApplicationObservation)||!Delivery.line(w.delivery,root)||
  (channel==='force'&&!['left-arm','right-arm'].includes(region)))
  throw Error('Actual individually supported local application of the learned integrated circulation required');
 if(channel==='movement'){
  if(!['left-leg','right-leg'].includes(region)||!['muscle','tendon'].includes(root.tissueKey?.split(':')[0])||
   !prose(w.locomotorSupportObservation)||(intent==='local_jump'?!d.localBallistic:!d.localMovement)||d.playerAction!==undefined)
   throw Error('Actual integrated propulsive leg tissue, supported whole gait and clear movement required');
  const unamplified=reference.model,amplified=Object.fromEntries(channels(channel).map(k=>[k,P.scale(k,unamplified[k],movementRatios[k])]));
  return {channel,unamplified,amplified,ratioPermille:movementRatios,region};
 }
 const unamplified=reference.model[channel],amplified=P.scale(channel,unamplified,ratios[channel]);
 if(channel==='force'){
  const a=d.playerAction;
  if(a?.force?.kind!=='force'||a.extendedForceSupport!==undefined||Q.validate(a.force)<=0n||
   Q.compare(a.force,amplified)>0||(intent!=='local_exertion'&&Q.validate(a.force)>2000n))
   throw Error('Requested loaded contact exceeds current supported local force or existing contact adapter');
 }else{
  const t=d.beastAction?.targetTissue;
  if(t?.intrinsicLocalTolerance!==true||t.mortalTimingCalibration!==undefined||
   !prose(w.contactRegion)||t.contactRegion!==w.contactRegion)
   throw Error('Paid local resistance requires the actual matched incoming integrated region');
 }
 return {channel,unamplified,amplified,ratioPermille:ratios[channel],region,...(channel==='impactTolerance'?{contactRegion:w.contactRegion}:{})};
}
function prepare(s,physical,d,intent,p,elapsed){
 const w=d?.localQiAmplification;if(w===undefined)return null;
 const form=owner(w.techniqueId),ability=form.combatProfile(s),proof=form.verifyAt(s,s.world.minutes,{deliveryFlow:true}),
  root=proof.root.tissueDelivery,price=prices[w.techniqueId];
 if(s.mechanicsVersion!==2||p.status!=='ok'||p.ward||p.candidateMeridianReinforcement||p.candidateBurstCharge||
  p.stamina<1||p.wounds.some(x=>x>0)||s.player.conditions?.length||
  ability.techniqueId!==w.techniqueId||ability.sourceHash!==proof.sourceHash||
  !eq(ability.webRoot,proof.root)||ability.qiCost!==price||
  ability.learnedAtMinute!==proof.learnedAtMinute||
  !Number.isInteger(ability.originalQiFlow)||ability.originalQiFlow<14||ability.originalQiFlow!==proof.originalQiFlow||
  !Number.isInteger(s.player.qi)||s.player.qi<price)
  throw Error('Actual stable original learned circulation, supported flow and finite reserve required');
 const reference=P.intrinsicChannels(physical,channels(w.channel)),effect=law(d,intent,root,reference);
 const deliveryBudget=DeliveryBudget.budget(w.techniqueId,ability.originalQiFlow,DeliveryBudget.window(d,w.channel));
 return {origin:TIMED_ORIGIN,deliveryBudget,techniqueId:w.techniqueId,sourceHash:proof.sourceHash,
  learnedAtMinute:proof.learnedAtMinute,root:structuredClone(root),reference,witnessHash:hash(w),
  ...effect,elapsed:structuredClone(elapsed),qiBefore:s.player.qi,qiSpent:price,qiAfter:s.player.qi-price,
  originalQiFlow:ability.originalQiFlow,noQiPerSecondOrDamageConversion:true,
  oneActionOnly:true,noAdditionalRollOrPersistentMultiplier:true};
}
// Shared historical source check for the actual noncombat owner. It
// verifies an existing paid application, never creates a second action.
function verifyLocalSource(s,x,d,intent,actorId,minute,remainingQi){
 const w=d?.localQiAmplification;
 if(!w||!x||x.origin!==TIMED_ORIGIN||x.techniqueId!==w.techniqueId||
  !Object.hasOwn(prices,x.techniqueId)||x.witnessHash!==hash(w)||
  !P.verifyIntrinsicChannels(x.reference,actorId,channels(x.channel))||
  !eq(x.elapsed,d.elapsed)||!Number.isInteger(remainingQi)||x.qiBefore!==remainingQi||
  x.qiSpent!==prices[x.techniqueId]||x.qiAfter!==remainingQi-x.qiSpent||x.qiAfter<0||
  x.noQiPerSecondOrDamageConversion!==true||x.oneActionOnly!==true||
  x.noAdditionalRollOrPersistentMultiplier!==true)return false;
 const proof=owner(x.techniqueId).verifyAt(s,minute,{deliveryFlow:true});
 if(proof.originalQiFlow!==x.originalQiFlow||proof.sourceHash!==x.sourceHash||
  proof.learnedAtMinute!==x.learnedAtMinute||!eq(proof.root.tissueDelivery,x.root)||
  !DeliveryBudget.verify(x.deliveryBudget,x.techniqueId,x.originalQiFlow,d,x.channel))return false;
 const e=law(d,intent,x.root,x.reference);
 return Object.keys(e).every(k=>eq(e[k],x[k]));
}
function spend(s,x){
 if(!x)return;
 if(s.player.qi!==x.qiBefore||x.qiAfter!==x.qiBefore-x.qiSpent||x.qiAfter<0)
  throw Error('Actual local circulation reserve already changed');
 s.player.qi=x.qiAfter;
}
function tolerance(t,x){
 if(!x||x.channel!=='impactTolerance')return t;
 // Applied to the original local threshold AFTER intrinsic anatomy.
 return {...t,lightWoundReference:P.scale('impactTolerance',t.lightWoundReference,x.ratioPermille)};
}
function verifyArchived(s,row,remainingQi,started,actorId){
 const r=row?.source,d=r?.witness?.details,w=d?.localQiAmplification,x=r?.result?.localQiAmplification;
 if(w===undefined)return x===undefined;
 const timed=x?.origin===TIMED_ORIGIN;
 if(!x||(!timed&&x.origin!==ORIGIN)||(!timed&&x.deliveryBudget!==undefined)||x.techniqueId!==w.techniqueId||
  !Object.hasOwn(prices,x.techniqueId)||x.witnessHash!==hash(w)||
  !P.verifyIntrinsicChannels(x.reference,actorId,channels(x.channel))||
  !eq(x.elapsed,d.elapsed)||x.qiBefore!==remainingQi||
  !Number.isInteger(remainingQi)||x.qiSpent!==prices[x.techniqueId]||
  x.qiAfter!==remainingQi-x.qiSpent||x.qiAfter<0||
  !Number.isInteger(x.originalQiFlow)||x.originalQiFlow<14||
  x.noQiPerSecondOrDamageConversion!==true||x.oneActionOnly!==true||
  x.noAdditionalRollOrPersistentMultiplier!==true||
  r.result.learnedTechnique?.techniqueId!==x.techniqueId||
  r.result.learnedTechnique?.actualResource!=='qi'||r.result.learnedTechnique.resourceSpent!==x.qiSpent||
  r.result.playerCost!==1||!eq(r.result.position.elapsed,Q.add(d.elapsed,x.channel==='movement'?d.localMovement.elapsed:Q.make('elapsed','4000000'))))return false;
 const proof=owner(x.techniqueId).verifyAt(s,started,timed?{deliveryFlow:true}:undefined);
 if(timed&&(proof.originalQiFlow!==x.originalQiFlow||!DeliveryBudget.verify(x.deliveryBudget,x.techniqueId,x.originalQiFlow,d,x.channel)))return false;
 if(proof.sourceHash!==x.sourceHash||proof.learnedAtMinute!==x.learnedAtMinute||!eq(proof.root.tissueDelivery,x.root))return false;
 const effect=law(d,r.intent,x.root,x.reference);
 if(Object.keys(effect).some(k=>!eq(effect[k],x[k])))return false;
 const a=d.playerAction,b=d.beastAction;
 if(x.channel==='movement'){
  const motion=r.result.intrinsicMovement;
  if(!motion||motion.origin!==require('./tactical-intrinsic-motion').ACTIVE_ORIGIN||motion.amplificationHash!==hash(x)||
   !eq(motion.reference,x.reference)||!require('./tactical-intrinsic-motion').verifyArchived(row,actorId)||
   !eq(r.result.supportedWork?.player,Q.make('impact-work','0')))return false;
 }else if(x.channel==='force'){
  const work=Q.validate(a.force)*Q.validate(a.loadedStroke),transmitted=work*BigInt(a.transferPermille);
  if(transmitted%1000n||!eq(r.result.supportedWork?.player,Q.make('impact-work',work))||
   !eq(r.result.transmitted?.beast,Q.make('impact-work',r.result.playerAction?.check?.success?transmitted/1000n:0n)))return false;
 }else{
  const local=r.result.supportedWork?.playerIntrinsicTolerance;
  if(!local||local.region!==x.contactRegion||!eq(local.reference,x.reference)||
   !eq(r.result.supportedWork?.amplifiedLocalThreshold,P.scale('impactTolerance',local.actualLocalThreshold,x.ratioPermille)))return false;
 }
 return true;
}
module.exports=Object.freeze({ORIGIN,TIMED_ORIGIN,prepare,spend,tolerance,verifyArchived,verifyLocalSource});
