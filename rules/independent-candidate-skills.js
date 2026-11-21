'use strict';
const Crypto=require('node:crypto'),E=require('../engine');
const groups=Object.freeze({arcane:'arcana',rift:'arcana',meridian:'cultivation',soul:'cultivation',body:'survival'});
const names=Object.freeze(['arcana','cultivation','survival']);
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const zero=()=>({rank:0,xp:0});
function timeline(p){
 const rows=[],decisions=[];
 function add(list,skill,kind){
  for(const row of list||[]){
   const q=row?.source;
   if(!q)throw Error('Missing candidate skill source');
   const proof=kind==='field'?q.candidateSurvivalSkillBefore!==undefined:kind==='anchor'?q.candidate!==undefined:q.skillBefore!==undefined;
   // Declined rites, non-PP readings and Gate work still consume a
   // discipline decision. An actor cannot hide a second same-day choice
   // merely by removing its skill fields.
   const end=q.startMinute+(kind==='field'?q.scoutMinutes:q.actualMinutes);
   if(row.seal!==hash(q)||q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
    !Number.isSafeInteger(q.day)||!Number.isSafeInteger(q.startMinute)||q.startMinute<0||
    q.day!==Math.floor(q.startMinute/1440)||!Number.isSafeInteger(end)||end<=q.startMinute||
    kind!=='field'&&typeof q.accepted!=='boolean')
    throw Error('Invalid candidate discipline decision receipt');
   decisions.push({kind,start:q.startMinute,end,day:q.day,seal:row.seal});
   if(!proof)continue;
   if(typeof q.check?.success!=='boolean'||kind!=='field'&&q.accepted!==true||
     ['gate','sense'].includes(kind))throw Error('Invalid candidate practice receipt');
   rows.push({skill,start:q.startMinute,end,day:q.day,pp:q.check.success?2:1,seal:row.seal});
  }
 }
 for(const [system,r] of Object.entries(p.originalEarlyDisciplinePreparation||{})){
  if(!groups[system])throw Error('Unsupported candidate skill owner');
  add(r.sessions,groups[system],'early');
 }
 add(p.meridianTraining?.sessions,'cultivation','foundation');
 add(p.originalMeridianLadder?.awakening?.sessions,'cultivation','awakening');
 add(p.originalMeridianGates?.sessions,'cultivation','gate');
 add(p.originalBodyCycleTwo?.sessions,'survival','cycle2');
 add(p.originalRiftMeasuredSense?.attempts,'arcana','sense');
 add(p.originalRiftExteriorAnchor?.attempts,'arcana','anchor');
 add(p.originalRiftglassFieldRest?.attempts,'survival','field');
 // One original discipline decision per actor per day, even if declined
 // or no PP awarded. Mundane refuge surveys are separate physical work:
 // they may coexist on the same day only at genuinely separate times.
 decisions.sort((a,b)=>a.start-b.start);
 const occupied=new Set(),disciplineDays=new Set();let lastDecisionEnd=-1;
 for(const d of decisions){
  if(occupied.has(d.seal)||d.start<lastDecisionEnd||
   d.kind!=='field'&&disciplineDays.has(d.day))
   throw Error('Duplicate or overlapping independent discipline decision');
  occupied.add(d.seal);lastDecisionEnd=d.end;
  if(d.kind!=='field')disciplineDays.add(d.day);
 }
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
