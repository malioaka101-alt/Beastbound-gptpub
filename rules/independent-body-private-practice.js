'use strict';
const Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function evidence(s,p,q,Offscreen){
 return s.mechanicsVersion===2&&q.system==='body'&&q.witness===undefined&&
  q.minute===q.day*1440+600&&s.world.minutes>=(q.day+1)*1440&&
  q.offscreenOpportunity?.privatePhysicalSite===q.site&&eq(q.offscreenOpportunity.originalShiftProof,q.shift)&&
  q.originalSceneHash===hash(q.offscreenOpportunity)&&q.witnessHash===q.originalSceneHash&&Offscreen.verifyEvidence(s,p,q)===true;
}
function available(s,ctx,Early,Skills){
 const p=ctx.actor,b=ctx.body,day=ctx.workDay;
 return s.mechanicsVersion===2&&p.originalBodyOrganCycleThree?.completed&&s.world.minutes===(day+1)*1440&&
  ctx.dailyActivity?.action==='practice'&&ctx.dailyActivity?.focus==='body'&&!ctx.condition?.workAndOrdinaryPracticeBlocked&&
  b?.npcOrigin?.seal&&b.status==='ok'&&b.stamina>=1&&b.wounds.every(x=>x===0)&&
  Early.candidateUsedDay(p)<day&&Skills.verifySources(s,p);
}
// Only a real previously mapped exercise is planned; receipt has no story
// witness or fictitious completed observation. The original check resolves it.
function stamp(ctx,Offscreen){
 const x=Offscreen.opportunityEvidence(ctx,'body'),h=hash(x);
 return {system:'body',day:ctx.workDay,minute:ctx.workDay*1440+600,site:ctx.site,shift:structuredClone(ctx.originalShift),
  offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,witnessHash:h};
}
function rollback(body,snapshot){for(const k of Object.keys(body))delete body[k];Object.assign(body,snapshot);}
module.exports={hash,eq,evidence,available,stamp,rollback};
