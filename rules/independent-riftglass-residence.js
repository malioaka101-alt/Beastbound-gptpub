'use strict';
// #189: a separately, actually established personal room OUTSIDE the
// Riftglass breach. The site name alone never grants housing. No fee,
// gift, transfer, new resource, travel or inferred third-party permission.
const Crypto=require('node:crypto'),E=require('../engine'),People=require('../world/emergent-people'),Realm=require('../world/simulation'),Presence=require('../world/person-presence');
const ORIGIN='candidate-witnessed-existing-riftglass-residence-v2',WITNESS='gm-witnessed-existing-riftglass-residence-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prose=x=>typeof x==='string'&&x.trim().length>=20&&x.length<=700;
function eventValid(event,p,minute,shift){
 const d=event?.details;
 return event?.type==='story'&&prose(event.text)&&event.day===Math.floor(minute/1440)+1&&event.time===E.clock({world:{minutes:minute}})&&
 d?.origin===WITNESS&&d.actorId===p.actorId&&d.individualOriginHash===p.originHash&&d.site==='ruins'&&d.minute===minute&&d.presenceHash===shift&&
 prose(d.existingPersonalRoomAndAccess)&&d.outsideSealedBreach===true&&d.noNewOwnershipPaymentOrPermission===true;
}
function verify(s,p){
 const r=p?.candidateRiftglassResidence;
 if(!r)return true;
 const q=r.source,b=s.table?.combatants?.['npc_'+p.id],w=Realm.peek(s),life=w?.independentPersonLives?.people?.[p.id];
 if(s.mechanicsVersion!==2||!q||r.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||q.combatEntrySeal!==b?.npcOrigin?.seal||
  q.site!=='ruins'||!Number.isInteger(q.minute)||q.minute<0||q.minute>s.world.minutes||!q.shift||q.shift.location!=='ruins'||q.shift.actorId!==p.actorId||q.shift.originHash!==p.originHash||
  q.shift.fromDay>Math.floor(q.minute/1440)||q.shift.throughDay<Math.floor(q.minute/1440)||q.shift.hash!==hash(Object.fromEntries(Object.entries(q.shift).filter(([k])=>k!=='hash')))||
  !People.verify(w,p)||!eventValid(q.event,p,q.minute,q.shift.hash)||!Array.isArray(r.decisions)||r.decisions.length>Math.floor((s.world.minutes-q.minute)/1440)+1)return false;
 if(r.decisions.length&&(!life||!require('../world/independent-person-lives').verifyEntry(w,life)))return false;
 const dailyHistory=new Map((life?.history||[]).map(x=>[x.source.day,x]));
 let last=q.minute;
 for(const row of r.decisions){
  const v=row?.source,choice=v?.choice;
  if(!v||row.seal!==hash(v)||v.residenceSeal!==r.seal||v.actorId!==p.actorId||!Number.isInteger(v.startMinute)||v.startMinute<last||v.startMinute%1440!==960||v.startMinute+480>s.world.minutes||
   !v.shift||v.shift.actorId!==p.actorId||v.shift.originHash!==p.originHash||v.shift.location!=='ruins'||v.shift.scheduledAtDay!==Math.floor(v.startMinute/1440)||v.shift.hash!==hash(Object.fromEntries(Object.entries(v.shift).filter(([k])=>k!=='hash')))||
   !People.verifyOriginalNightChoice(choice)||choice.actorId!==p.actorId||choice.individualOriginHash!==p.originHash||choice.location!=='ruins'||choice.startMinute!==v.startMinute||
   choice.originalCombatEntrySeal!==q.combatEntrySeal||choice.sourceShiftHash!==v.shift.hash||choice.sceneWitnessHash!==r.seal||v.choiceHash!==hash(choice)||v.noNewRoomOrResources!==true)return false;
  const day=Math.floor(v.startMinute/1440)+1,history=dailyHistory.get(day),daily=v.dailyProof;
  // Bind both accepted and declined sleep to the actual personal rest day.
  if(v.completedDay!==day||!/^[a-f0-9]{64}$/.test(v.dailySourceHash||'')||
   !daily||daily.origin!=='independent-person-daily-life-v1'||daily.actorId!==p.actorId||daily.identityHash!==p.originHash||daily.day!==day||daily.action!=='rest'||hash(daily)!==v.dailySourceHash||day<=life.introducedDay||day>life.lastDay||
   (history&&(history.seal!==v.dailySourceHash||history.source.action!=='rest'))||
   (!history&&life.history.length&&day>=life.history[0].source.day))return false;
  last=v.startMinute+480;
 }
 return true;
}
function register(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!Number.isInteger(witnessIndex)||s.world.location!=='ruins'||s.battle||s.encounter||s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))throw Error('An actual current Riftglass residence witness is required');
 if(typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||witnessIndex<0)throw Error('An actual current Riftglass residence witness is required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],minute=s.world.minutes,b=p&&s.table?.combatants?.['npc_'+p.id],event=s.log?.[witnessIndex];
 const seen=p&&Presence.resolve(w,actorId,'ruins',Math.floor(minute/1440),minute%1440)?.presence;
 if(!p||p.actorId!==actorId||p.regionId!=='riftglass'||p.candidateRiftglassResidence||!seen||seen.hash!==p.shift?.hash||!b?.npcOrigin?.seal||!People.verify(w,p)||!eventValid(event,p,minute,seen.hash))
  throw Error('No source-witnessed existing personal room and access at this exterior site');
 const source={origin:ORIGIN,actorId,individualOriginHash:p.originHash,combatEntrySeal:b.npcOrigin.seal,site:'ruins',minute,shift:structuredClone(seen),event:structuredClone(event)};
 p.candidateRiftglassResidence={source,seal:hash(source),decisions:[]};
 if(!verify(s,p))throw Error('Invalid existing residence provenance');
 return {recorded:true,sourceSeal:hash(source),noSleepOrNewResource:true};
}
function propose(s,ctx){
 const p=ctx.actor,r=p.candidateRiftglassResidence;
 if(s.mechanicsVersion!==2||!r||ctx.site!=='ruins'||ctx.dailyActivity?.action!=='rest')return null;
 if(!verify(s,p))throw Error('Original Riftglass residence proof was altered');
 const start=ctx.workDay*1440+960;
 if(start<r.source.minute||start<(r.decisions.at(-1)?.source.startMinute??-480)+480)return null;
 const day=ctx.workDay+1,life=Realm.peek(s)?.independentPersonLives?.people?.[p.id];
 if(!life||life.lastDay!==day||s.world.minutes!==day*1440||hash(ctx.dailyActivity)!==ctx.dailySourceHash||!life.history.some(x=>x.source.day===day&&x.seal===ctx.dailySourceHash&&x.source.action==='rest'))throw Error('A completed original personal rest day is required for residence sleep');
 const selected=People.considerOriginalOvernightSleep(Realm.peek(s),p,{startMinute:start,location:'ruins',sourceShiftHash:ctx.originalShiftHash,sceneWitnessHash:r.seal,originalCombatEntrySeal:ctx.body.npcOrigin.seal});
 const source={residenceSeal:r.seal,actorId:p.actorId,startMinute:start,completedDay:ctx.workDay+1,dailySourceHash:ctx.dailySourceHash,dailyProof:structuredClone(ctx.dailyActivity),shift:structuredClone(ctx.originalShift),choice:selected.source,choiceHash:selected.sourceHash,noNewRoomOrResources:true};
 const row={source,seal:hash(source)};r.decisions.push(row);
 if(!verify(s,p))throw Error('Original independently chosen lodging night failed replay');
 return {accepted:selected.source.accepted,decisionSeal:row.seal,residenceSeal:r.seal};
}
// One immediate immutable replay per batch. Never cache across world ticks,
// actions or mutations; verify all decisions including archived refusals.
function verifyNightBatch(s,p,proofs){
 const r=p?.candidateRiftglassResidence;
 if(!r||!Array.isArray(proofs)||!verify(s,p))return false;
 const bySeal=new Map(r.decisions.map(row=>[row.seal,row.source]));
 const seen=new Set();
 return proofs.every(q=>{
  if(!q||q.candidateResidenceSeal!==r.seal||seen.has(q.candidateResidenceDecisionSeal))return false;
  seen.add(q.candidateResidenceDecisionSeal);
  const v=bySeal.get(q.candidateResidenceDecisionSeal);
  return !!v&&v.choice.accepted===true&&v.startMinute===q.startMinute&&v.shift.hash===q.originalShiftHash&&v.dailySourceHash===q.independentDailySourceHash&&v.completedDay===q.completedDay;
 });
}
function verifiedNight(s,p,q){return verifyNightBatch(s,p,[q]);}
module.exports={ORIGIN,WITNESS,verify,register,propose,verifiedNight,verifyNightBatch};
