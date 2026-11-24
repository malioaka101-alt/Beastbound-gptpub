'use strict';
// #189 P2 original Core / First Circle candidate structures. No spell
// licensing, energy stock grant or second body/wounds owner. Geometry is
// original resolved architecture evidence, not a general spell parser.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response'),Build=require('./build');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const TARGETS=Object.freeze({
 core:Object.freeze({length:40,essential:'mana-attunement',response:'spellReconstruction'}),
 circle1:Object.freeze({length:100,essential:'core-geometry',response:'spellReconstruction'})
});
const METHODS=['mana-attunement','core-geometry','formulae'];
function spec(target){if(!Object.hasOwn(TARGETS,target))throw Error('Original early Arcane target required');return TARGETS[target];}
function checked(c){
 if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||!Number.isInteger(c.modifier)||!Number.isInteger(c.dc))throw Error('Invalid original Arcane check');
 const expected=Core.resolvedCheck(c.roll,c.modifier,c.dc);
 if(Object.keys(expected).some(k=>c[k]!==expected[k]))throw Error('Inconsistent original Arcane check');
}
function response(s,target,method,previous,check,actorId='player'){
 const sp=spec(target);checked(check);
 if(!METHODS.includes(method)||!Number.isSafeInteger(previous)||previous<0||previous>sp.length*1000)throw Error('Original Arcane preparation required');
 const score=R.profile(s,sp.response,actorId).score,left=sp.length*1000-previous;
 // Formula study improves understanding, but cannot by itself demonstrate
 // the necessary actual attunement / architectural work. Separate evidence
 // of the relevant successful method remains essential at the rite.
 const q=check.success?[0,600,850,1000][check.progress]:0;
 const relevance=method==='formulae'?500:method===sp.essential?1000:750;
 const corrected=R.correction(left,score,q,relevance,1000);
 const gain=!q?0:method===sp.essential&&left<=check.progress*1000?left:Math.min(left,Math.max(1,corrected));
 return {previous,next:previous+gain,correction:gain,ready:previous+gain===sp.length*1000,
  qualityPermille:q,relevancePermille:relevance,unit:'milli-preparation-point'};
}
function replay(s,target,rows,limit=s.world.minutes){
 const sp=spec(target);if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid candidate Arcane preparation evidence');
 let next=0,last=-1;const methods=new Set();
 for(const row of rows){
  const a=row?.source;
  if(!a||row.seal!==hash(a)||a.target!==target||!METHODS.includes(a.method)||
   !Number.isInteger(a.started)||a.started<last||!Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||
   a.started+a.minutes>limit||a.staminaSpent!==Math.ceil(a.minutes/120))throw Error('Unverified original Arcane preparation receipt');
  require('./gm-contextual-dc').verifyPractice(a,12);
  const expected=response(s,target,a.method,next,a.check);
  if(JSON.stringify(expected)!==JSON.stringify(a.response))throw Error('Inconsistent Arcane correction receipt');
  if(a.check.success)methods.add(a.method);
  next=expected.next;last=a.started+a.minutes;
 }
 return {next,methods:[...methods],ready:next===sp.length*1000&&methods.has(sp.essential)&&methods.size>=2,last};
}
function preparation(s,record,target){
 const p=replay(s,target,record.candidateSessions||[]);
 if(record.points!==p.next/1000)throw Error('Original Arcane preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,started,geometry}){
 checked(check);
 if(!check.success||!preparation(s,record,target).ready)throw Error('Successful original Arcane rite required');
 const source={target,check,started,geometry,preparation:structuredClone(record.candidateSessions)};
 return {source,seal:hash(source)};
}
function permanent(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Arcane physiology required');
 require('./character').candidatePhenotype(s);
 const a=s.player.arcane,rows=s.table?.powerPhysiology?.arcane?.candidateRites||[];
 if(!a||(a.coreIgnited!==undefined&&typeof a.coreIgnited!=='boolean')||![0,1].includes(a.circles)||a.circles&&!a.coreIgnited||
  !Array.isArray(rows)||rows.length!==(a.coreIgnited?1+a.circles:0))throw Error('Original earned early Arcane rites required');
 const targets=['core','circle1'];let prior=-1;
 for(let i=0;i<rows.length;i++){
  const row=rows[i],x=row?.source;
  if(!x||row.seal!==hash(x)||x.target!==targets[i]||!Number.isInteger(x.started)||
   x.started<prior||x.started+180>s.world.minutes||!x.check.success)throw Error('Invalid original Arcane rite');
  checked(x.check);
  const p=replay(s,x.target,x.preparation,x.started);
  if(!p.ready||x.preparation[0].source.started<prior)throw Error('Unverified earned Arcane anatomy');
  const h=s.table.disciplineTraining?.arcane?.history?.find(h=>h.target===x.target);
  if(!h||h.quality!==x.check.degree||h.change!==(i?'First Circle constructed; '+x.geometry:'Mana Core ignited, no Circle yet'))
   throw Error('Missing original Arcane history');
  if(i===0&&x.geometry!=='seeded core'||i===1&&(typeof x.geometry!=='string'||x.geometry.trim().length<10||x.geometry!==a.geometry))
   throw Error('Original Arcane geometry mismatch');
  prior=x.started+180;
 }
 if(rows.length){
  const b=Build.arcaneProfile(a.circles);
  if(a.structuredMana!==b.mana||(!a.circles&&a.geometry!=='seeded core')||
   (a.circles&&(a.channels!==b.channels||a.maxComplexity!==b.maxComplexity)))
   throw Error('Original Arcane capacity or channels conflict with earned structure');
 }
 return relativeFromRites(rows);
}
// Identical permanent structural response for PC and independently earned NPC rites.
function relativeFromRites(rows){
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const base=[1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
 core=[2000,1250,1250,850,2000,2000,1300,1200,1200,950],
 first=[3000,1625,2000,700,4000,3000,1600,1800,1500,850];
 const q=x=>({exceptional:1000,strong:850,success:650})[x?.source.check.degree]||0;
 const relativePermille=Object.fromEntries(keys.map((k,i)=>[k,base[i]+Math.trunc((core[i]-base[i])*q(rows[0])/1000)+Math.trunc((first[i]-core[i])*q(rows[1])/1000)]));
 return {version:2,system:'arcane',earnedEarlyStructures:rows.map(x=>x.source.target),relativePermille,
  absoluteMeasurements:null,independentOfCurrentMana:true,notASecondWoundOrResourcePool:true};
}
function permanentNpc(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-original-discipline-preparation').verify(s,p))
  throw Error('Original independently earned Arcane proof required');
 if(p.originalArcaneCircleTwo!==undefined&&!require('./independent-original-arcane-circle-two').verify(s,p))throw Error('Unverified independent Second Circle proof');
 if(p.originalArcaneMatrix!==undefined&&!require('./independent-original-arcane-matrix-three').verify(s,p))throw Error('Unverified independent Matrix proof');
 if(p.originalArcaneHigherArchitecture&&!require('./independent-original-higher-architectures').verify(s,p,'arcane'))throw Error('Unverified original higher architecture');
 return historicalNpc(p,s.world.minutes);
}
function historicalNpc(p,minute){
 const rows=(p.originalEarlyDisciplinePreparation?.arcane?.sessions||[]).filter(x=>['ignited','circle-formed'].includes(x.source.outcome)&&require('./independent-physical-projection').completed(x,minute));
 if(!rows.length)return null;
 const base={...relativeFromRites(rows),sourceSeal:rows.at(-1).seal,privateToGM:true},Later=require('./independent-later-physical-projection');
 return {...Later.extendHigher(Later.extendThird(Later.extend(base,Later.arcane(p,minute),'arcane',rows.at(-1).seal),Later.matrix(p,minute),'arcane'),Later.higher(p,'arcane',minute),'arcane'),intermediateStages:require('./arcane-architecture-depth').intermediates(p,minute)};
}
module.exports=Object.freeze({response,preparation,recordPractice,rite,permanent,permanentNpc,historicalNpc,relativeFromRites});
