'use strict';
// The second current maintains one already paid, learned focus. The
// ordinary contact owner still resolves the primary action and opponent.
const P=require('./congenital-phenotype'),Q=require('./typed-quantity'),R=require('./tactical-meridian-reinforcement');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const STEP=4000000n,UPKEEP=1,COORDINATION=1;
function eligible(p){
 return P.twinCurrent(p)&&p.loci.filter(x=>x.expression==='expressed').length===1;
}
function plan(phenotype,held,d,intent,body){
 const w=d?.twinCurrent;
 if(w===undefined)return null;
 if(!w||typeof w!=='object'||Array.isArray(w)||conflicting(d))throw Error('Actual distinct supported Twin-Current tasks required');
 if(!eligible(phenotype)||!held||![R.ID,R.FULL_ID].includes(held.techniqueId)||
  !['strike','guard'].includes(intent)||w.heldTechniqueId!==held.techniqueId||
  w.heldSourceHash!==held.gateSourceHash||!prose(w.actualDistinctControlObservation)||
  !prose(w.actualCoordinationLoadObservation)||w.noSecondPhysicalAction!==true||
  Object.keys(w).sort().join('|')!=='actualCoordinationLoadObservation|actualDistinctControlObservation|heldSourceHash|heldTechniqueId|noSecondPhysicalAction'||
  body.status!=='ok'||!Array.isArray(body.wounds)||body.wounds.length!==3||body.wounds.some(x=>x!==0)||!Number.isSafeInteger(body.stamina)||body.stamina<1+UPKEEP+COORDINATION||
  held.origin!==R.ORIGIN||held.magnitude!==(held.techniqueId===R.ID?1:2)||held.qiSpent!==(held.techniqueId===R.ID?3:6)||
  !Number.isSafeInteger(held.maintainedActions)||held.maintainedActions<0||held.maintainedActions>=32||!eq(held.keptUntil,d.elapsed))
  throw Error('Twin-Current requires two compatible supported tasks, continuous learned focus and shared actual Stamina');
 return {phenotypeSeal:phenotype.seal,initialState:structuredClone(held),primaryIntent:intent,upkeep:UPKEEP,coordination:COORDINATION,noExtraActionOrReserve:true};
}
function conflicting(d){
 return ['localQiAmplification','localMovement','contactSchedule','partnerOpportunity','partnerInterpositionWitness','physicalCoverInterception','independentArcaneContactOpportunity','independentQiContactOpportunity','verifiedTechniqueId','standardScope','preparedBurst','chargeOperation','thousandCurrentRouting','materialTechniqueTarget','currentInjuredFunction','personalVariation','obstruction','containmentCalibration','intentGuardResponse','hollowCrown','coverOpportunity','nonhostilityCue','parleyEvidence'].some(k=>d[k]!==undefined)||
 d.beastAction?.targetTissue?.intrinsicLocalTolerance!==undefined;
}
function prepare(s,p,d,intent,position,companion){
 if(d.twinCurrent===undefined)return null;
 if(companion||s.battle.playerCover||s.player.equippedWeapon||p.ward||position.containment||
 conflicting(d))
  throw Error('Twin-Current does not bypass unsupported simultaneous body or technique interfaces');
 const held=R.validHeld(p,position.elapsed),result=plan(P.playerProfile(s),held,d,intent,p);
 if(!result)throw Error('Actual Twin-Current contact witness required');
 return result;
}
function prevented(plan,steps){return plan?Math.min(plan.initialState.magnitude,steps):0;}
function finish(plan,steps,after,elapsed){
 if(!plan||!Number.isSafeInteger(steps)||steps<0||steps>5||Q.validate(elapsed)!==Q.validate(plan.initialState.keptUntil)+STEP)throw Error('Twin-Current must share one original interval');
 const afterState=after.status==='ok'&&after.stamina>0&&!after.wounds.some(x=>x>0)?
 {...plan.initialState,keptUntil:structuredClone(elapsed),maintainedActions:plan.initialState.maintainedActions+1}:null;
 return {...plan,originalSteps:steps,preventedSteps:prevented(plan,steps),afterState};
}
function archive(s,previous,row,before){
 const r=row.source,d=r.witness.details,x=r.result;
 if(d.twinCurrent===undefined||x.twinCurrent===undefined)throw Error('Missing original Twin-Current witness or result');
 const p=plan(P.playerProfile(s),previous,d,r.intent,before);
 if(!p||x.maintainedMeridian!==undefined||x.partnerResponse!==undefined||x.partnerAction!==undefined||x.wardEvent!==undefined||x.localQiAmplification!==undefined||x.playerAction?.attempted!==(r.intent==='strike'))throw Error('Original Twin-Current action cannot add a second owner');
 const t=d.beastAction,work=Q.validate(t.force)*Q.validate(t.loadedStroke)*BigInt(t.transferPermille);
 if(work%1000n)throw Error('Twin-Current original work cannot be fractional');
 const steps=x.beastAction.check?.success?require('./tactical-impact').tissue(t.targetTissue,work/1000n,{field:true}):0;
 const expected=finish(p,steps,x.after.player,x.position.elapsed),residual=steps-expected.preventedSteps,
  remaining=before.stamina-(1+UPKEEP+COORDINATION),woundIndex=residual===1&&remaining===0?0:residual>=2?Math.min(5,residual)-2:null,
  expectedWounds=before.wounds.map((n,i)=>n+(i===woundIndex?1:0));
 if(!eq(expected,x.twinCurrent)||x.playerCost!==1+UPKEEP+COORDINATION||x.learnedTechnique!==undefined||
  x.after.player.stamina!==before.stamina-x.playerCost-(x.outcomes.player.staminaLost??0)||
  x.outcomes.player.status!==x.after.player.status||
  !eq(x.after.player.wounds,x.outcomes.player.wounds??before.wounds)||
  !eq(x.after.player.wounds,expectedWounds)||
  (residual===0&&(x.outcomes.player.result!=='no effect'||x.after.player.status!=='ok'))||
  (residual===1&&remaining>0&&(x.outcomes.player.result!=='Strain'||x.outcomes.player.staminaLost!==1||x.after.player.status!=='ok'))||
  (woundIndex!==null&&x.outcomes.player.staminaLost!==undefined))
  throw Error('Unverified Twin-Current actual shared expense or defense continuity');
 return expected.afterState;
}
module.exports=Object.freeze({eligible,plan,prepare,prevented,finish,archive});
