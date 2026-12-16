'use strict';
// One source-owned full burst packet, retained only across consecutive
// explicit actions within the original isolated tactical encounter.
// Debit on preparation; no refund or duplicated debit on release.
// No extra magnitude, new skill, perpetual passive effect or free turn.
const Q=require('./typed-quantity'),P=require('./meridian-prepared-burst'),Crypto=require('node:crypto');
const ORIGIN='candidate-original-retained-contact-charge-v1',T=4000000n,
 ids={sea_burst:'dantian_sea_contact_burst',physique_burst:'physique_contact_burst',constitution_burst:'constitution_contact_burst'},
 prices={dantian_sea_contact_burst:12,physique_contact_burst:30,constitution_contact_burst:60},
 mags={dantian_sea_contact_burst:3,physique_contact_burst:5,constitution_contact_burst:6},
 modes=['prepare','hold','cancel','release'],hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function snapshot(p){return p?.candidateBurstCharge?structuredClone(p.candidateBurstCharge):null;}
function clear(p){delete p.candidateBurstCharge;}
function form(intent){const B=require('./meridian-sea-burst');return intent==='sea_burst'?B:intent==='physique_burst'?B.physique:intent==='constitution_burst'?B.constitution:null;}
function input(d,intent,prior,elapsed){
 const w=d?.chargeOperation,id=ids[intent],price=prices[id],mode=w?.mode;
 if(!id||!modes.includes(mode)||d.preparedBurst!==undefined||!prose(w.actualContainmentAndPressureObservation)||
  !prose(w.actualCurrentOperationObservation)||w.noExtraMagnitudeOrSecondTechnique!==true||
  Object.keys(w).sort().join('|')!=='actualContainmentAndPressureObservation|actualCurrentOperationObservation|mode|noExtraMagnitudeOrSecondTechnique'||
  (mode==='prepare'?prior!==null:!prior||prior.origin!==ORIGIN||prior.techniqueId!==id||prior.packetQi!==price||!eq(prior.keptUntil,elapsed)))
  throw Error('Actual consecutive original retained charge operation required');
 return {id,price,mode};
}
function prepPlan(id,flow){
 // Same exact original prepared-burst law, with 3s of the actual
 // 4s preparation action available to fill the packet. The remaining
 // second is supported stabilization, not an attack or a hidden release.
 const obs='Source checked continuous preparation and contained retention within this actual action.';
 const z=P.plan(id,flow,{preparationElapsed:Q.make('elapsed','3000000'),retentionElapsed:Q.make('elapsed','0'),
 releaseElapsed:Q.make('elapsed','1000000'),actualCompressionAndPressureSupportObservation:obs,
 actualContainedRetentionObservation:obs,actualReleaseAndContactObservation:obs,noExtraMagnitudeOrSecondTechnique:true});
 return {minimumPreparation:z.minimumPreparation,preparationWindow:Q.make('elapsed','3000000')};
}
function preflight(s,p,d,intent,elapsed){
 const prior=snapshot(p),{id,price,mode}=input(d,intent,prior,elapsed),B=form(intent);
 if(s.mechanicsVersion!==2||p.status!=='ok'||p.stamina<1||p.ward||p.candidateMeridianReinforcement||
  p.wounds.some(n=>n>0)||s.player.conditions?.length||!Number.isSafeInteger(s.player.qi)||s.player.qi<0||
  (mode==='prepare'&&s.player.qi<price))
  throw Error('Actual healthy individual and finite charge reserve required');
 // Re-read the original learned profile against the already debited
 // packet plus available reserve, only in a private read-only projection.
 // No actual player resource is restored and no attack is performed here.
 const view=prior?{...s,player:{...s.player,qi:s.player.qi+prior.packetQi}}:s,
  ability=B.attackProfile(view),root=ability.burstRoot;
 if(ability.techniqueId!==id||ability.qiCost!==price||ability.offM!==mags[id]||ability.damage!==8||
  !B.sourceLine(d,ability)||prior&&(!eq(prior.root,root)||prior.sourceHash!==ability.burstSourceHash||prior.learnedAtMinute!==ability.learnedAtMinute))
  throw Error('Original learned charge source or actual contact carrier changed');
 const flow=P.historicalFlow(require('./meridian-early-capability').permanent(s),s.world.minutes);
 return {origin:ORIGIN,mode,techniqueId:id,packetQi:price,root,sourceHash:ability.burstSourceHash,
  learnedAtMinute:ability.learnedAtMinute,flow,prior,elapsed,qiBefore:s.player.qi,
  qiSpent:mode==='prepare'?price:0,...(mode==='prepare'?{preparation:prepPlan(id,flow)}:{}),ability};
}
function transition(plan,after,interrupted){
 const {mode,techniqueId,packetQi,root,sourceHash,learnedAtMinute,prior,elapsed}=plan,
  keptUntil=Q.add(elapsed,Q.make('elapsed',T)),
  ended=mode==='cancel'||mode==='release'||interrupted||after.status!=='ok'||after.stamina<=0||after.wounds.some(n=>n>0),
  next=ended?null:{origin:ORIGIN,techniqueId,packetQi,root,sourceHash,learnedAtMinute,
    startedAt:prior?.startedAt??elapsed,keptUntil},
  dissipated=ended&&mode!=='release'?packetQi:0;
 return {next,dissipated,released:mode==='release'?packetQi:0,interrupted:mode!=='release'&&!!interrupted};
}
function commit(s,p,plan,interrupted){
 const {ability,...source}=plan,z=transition(source,p,interrupted);
 if(s.player.qi!==source.qiBefore-source.qiSpent)throw Error('Actual retained charge reserve failed conservation');
 clear(p);if(z.next)p.candidateBurstCharge=structuredClone(z.next);
 return {...source,...z,qiAfter:s.player.qi,noExtraMagnitudeOrFreeRefund:true};
}
function verifyStep(s,prior,row,remaining,minute){
 const r=row.source,m=r.result,d=r.witness.details,x=m.retainedBurst;
 if(d.chargeOperation===undefined){
  if(x!==undefined||!eq(m.dissipatedBurst??null,prior?{techniqueId:prior.techniqueId,packetQi:prior.packetQi,reason:'different-action'}:null))
   throw Error('Unverified retained burst cessation');
  return null;
 }
 const {id,price,mode}=input(d,r.intent,prior,d.elapsed),B=form(r.intent),
  original=require('./meridian-early-capability').permanent(s),flow=P.historicalFlow(original,minute);
 if(!x||x.origin!==ORIGIN||x.techniqueId!==id||x.mode!==mode||x.packetQi!==price||
  x.sourceHash!==hash(x.root)||!eq(x.prior,prior)||!eq(x.elapsed,d.elapsed)||x.flow!==flow||
  x.qiBefore!==remaining||x.qiSpent!==(mode==='prepare'?price:0)||x.qiAfter!==remaining-x.qiSpent||x.qiAfter<0||
  x.noExtraMagnitudeOrFreeRefund!==true||!eq(x.preparation,mode==='prepare'?prepPlan(id,flow):undefined)||
  !B.verifyChargeRoot(s,x,d,minute)||prior&&(!eq(x.root,prior.root)||x.sourceHash!==prior.sourceHash)||
  m.seaBurstPulse!==undefined||m.nativeAbility!==undefined||m.playerCost!==1||
  m.learnedTechnique?.techniqueId!==id||m.learnedTechnique.actualResource!=='qi'||m.learnedTechnique.resourceSpent!==x.qiSpent||
  !eq(m.position.elapsed,Q.add(d.elapsed,Q.make('elapsed',T)))||
  (mode==='release'?m.learnedTechnique.originalOffensiveMagnitude!==mags[id]||m.learnedTechnique.originalAuthoredDamage!==8||!m.playerAction?.originalAttack:
    m.playerAction?.originalAttack!==undefined||m.playerAction?.check!==null||m.outcomes?.beast?.result!=='no effect'))
  throw Error('Unverified original retained charge or release receipt');
 const z=transition(x,m.after.player,mode!=='release'&&m.beastAction?.check?.success===true);
 if(!eq(x.next,z.next)||x.dissipated!==z.dissipated||x.released!==z.released||x.interrupted!==z.interrupted)
  throw Error('Unverified retained charge transition');
 return z.next;
}
module.exports=Object.freeze({ORIGIN,snapshot,clear,preflight,commit,verifyStep});
