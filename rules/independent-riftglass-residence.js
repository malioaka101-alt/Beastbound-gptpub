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
  !People.verify(w,p)||!eventValid(q.event,p,q.minute,q.shift.hash)||!Array.isArray(r.decisions)||r.decisions.length>1440)return false;
 if(r.decisions.length&&(!life||!require('../world/independent-person-lives').verifyEntry(w,life)))return false;
 let last=q.minute;
 for(const row of r.decisions){
  const v=row?.source,choice=v?.choice;
  if(!v||row.seal!==hash(v)||v.residenceSeal!==r.seal||v.actorId!==p.actorId||!Number.isInteger(v.startMinute)||v.startMinute<last||v.startMinute%1440!==960||v.startMinute+480>s.world.minutes||
   !v.shift||v.shift.actorId!==p.actorId||v.shift.originHash!==p.originHash||v.shift.location!=='ruins'||v.shift.scheduledAtDay!==Math.floor(v.startMinute/1440)||v.shift.hash!==hash(Object.fromEntries(Object.entries(v.shift).filter(([k])=>k!=='hash')))||
   !People.verifyOriginalNightChoice(choice)||choice.actorId!==p.actorId||choice.individualOriginHash!==p.originHash||choice.location!=='ruins'||choice.startMinute!==v.startMinute||
   choice.originalCombatEntrySeal!==q.combatEntrySeal||choice.sourceShiftHash!==v.shift.hash||choice.sceneWitnessHash!==r.seal||v.choiceHash!==hash(choice)||v.noNewRoomOrResources!==true)return false;
  const day=Math.floor(v.startMinute/1440)+1,history=life.history.find(x=>x.source.day===day);
  // Bind both accepted and declined sleep to the actual personal rest day.
  if(v.completedDay!==day||!/^[a-f0-9]{64}$/.test(v.dailySourceHash||'')||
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
 if(s.mechanicsVersion!==2||!r||ctx.site!=='ruins'||ctx.dailyActivity?.action!=='rest'||r.decisions.length>=1440)return null;
 if(!verify(s,p))throw Error('Original Riftglass residence proof was altered');
 const start=ctx.workDay*1440+960;
 if(start<r.source.minute||r.decisions.some(x=>x.source.startMinute===start))return null;
 const selected=People.considerOriginalOvernightSleep(Realm.peek(s),p,{startMinute:start,location:'ruins',sourceShiftHash:ctx.originalShiftHash,sceneWitnessHash:r.seal,originalCombatEntrySeal:ctx.body.npcOrigin.seal});
 const source={residenceSeal:r.seal,actorId:p.actorId,startMinute:start,completedDay:ctx.workDay+1,dailySourceHash:ctx.dailySourceHash,shift:structuredClone(ctx.originalShift),choice:selected.source,choiceHash:selected.sourceHash,noNewRoomOrResources:true};
 const row={source,seal:hash(source)};r.decisions.push(row);
 if(!verify(s,p))throw Error('Original independently chosen lodging night failed replay');
 return {accepted:selected.source.accepted,decisionSeal:row.seal,residenceSeal:r.seal};
}
function verifiedNight(s,p,q){
 const r=p.candidateRiftglassResidence;
 if(!r||q.candidateResidenceSeal!==r.seal||!verify(s,p))return false;
 const row=r.decisions.find(x=>x.seal===q.candidateResidenceDecisionSeal);
 return !!row&&row.source.choice.accepted===true&&row.source.startMinute===q.startMinute&&row.source.shift.hash===q.originalShiftHash&&row.source.dailySourceHash===q.independentDailySourceHash&&row.source.completedDay===q.completedDay;
}
module.exports={ORIGIN,WITNESS,verify,register,propose,verifiedNight};
