'use strict';
const Crypto=require('node:crypto'),E=require('../engine');
const groups=Object.freeze({arcane:'arcana',rift:'arcana',meridian:'cultivation',soul:'cultivation',body:'survival'});
const names=Object.freeze(['arcana','cultivation','survival']);
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const zero=()=>({rank:0,xp:0});
function timeline(p){
 const rows=[];
 function add(list,skill,kind){
  for(const row of list||[]){
   const q=row?.source;
   if(!q)throw Error('Missing candidate skill source');
   const proof=kind==='field'?q.candidateSurvivalSkillBefore!==undefined:kind==='anchor'?q.candidate!==undefined:q.skillBefore!==undefined;
   if(!proof)continue;
   const end=q.startMinute+(kind==='field'?q.scoutMinutes:q.actualMinutes);
   if(row.seal!==hash(q)||q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
    !Number.isSafeInteger(q.day)||!Number.isSafeInteger(q.startMinute)||q.startMinute<0||
    q.day!==Math.floor(q.startMinute/1440)||!Number.isSafeInteger(end)||end<=q.startMinute||
    typeof q.check?.success!=='boolean'||kind!=='field'&&q.accepted!==true)
    throw Error('Invalid candidate practice receipt');
   rows.push({skill,start:q.startMinute,end,day:q.day,pp:q.check.success?2:1,seal:row.seal});
  }
 }
 for(const [system,r] of Object.entries(p.originalEarlyDisciplinePreparation||{})){
  if(!groups[system])throw Error('Unsupported candidate skill owner');
  add(r.sessions,groups[system],'early');
 }
 add(p.meridianTraining?.sessions,'cultivation','foundation');
 add(p.originalMeridianLadder?.awakening?.sessions,'cultivation','awakening');
 add(p.originalBodyCycleTwo?.sessions,'survival','cycle2');
 add(p.originalRiftExteriorAnchor?.attempts,'arcana','anchor');
 add(p.originalRiftglassFieldRest?.attempts,'survival','field');
 rows.sort((a,b)=>a.start-b.start);
 const streams=Object.fromEntries(names.map(k=>[k,[]])),state=Object.fromEntries(names.map(k=>[k,zero()]));
 const seen=new Set();let lastEnd=-1;
 for(const q of rows){
  if(seen.has(q.seal)||q.start<lastEnd)throw Error('Duplicate or overlapping independent practice');
  seen.add(q.seal);lastEnd=q.end;
  E.applySkillPractice(state[q.skill],q.pp,Math.floor(q.day/6));
  streams[q.skill].push({end:q.end,value:structuredClone(state[q.skill])});
 }
 return {before(skill,minute){
  if(!names.includes(skill))throw Error('Unknown candidate shared skill');
  const stream=streams[skill];let lo=0,hi=stream.length;
  while(lo<hi){const m=(lo+hi)>>1;if(stream[m].end<=minute)lo=m+1;else hi=m;}
  return structuredClone(lo?stream[lo-1].value:zero());
 },read:()=>structuredClone(state)};
}
function at(p,system,minute){return timeline(p).before(groups[system]||system,minute);}
module.exports=Object.freeze({groups,timeline,at});
