'use strict';
// #189 P2 original Phase I: self-awareness and stable self-resonance.
// Two separately prepared facets of the existing Phase I, not new phases,
// soul fragments, another person's feelings, or technical Soul Engineering.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response'),Build=require('./build');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const METHODS=Object.freeze({'self-awareness':'selfPerception','identity-ward':'selfStability',resonance:'selfStability'});
const empty=()=>({selfPerception:0,selfStability:0});
const LIMIT=50000;
function checked(c){
 if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||!Number.isInteger(c.modifier)||!Number.isInteger(c.dc))throw Error('Invalid original Soul check');
 const expected=Core.resolvedCheck(c.roll,c.modifier,c.dc);
 if(Object.keys(expected).some(k=>c[k]!==expected[k]))throw Error('Inconsistent original Soul check');
}
function response(s,target,method,previous,check,facets,actorId='player'){
 checked(check);
 if(target!=='phase1'||!Object.hasOwn(METHODS,method)||!facets||
  Object.keys(facets).length!==2||Object.keys(empty()).some(k=>!Number.isSafeInteger(facets[k])||facets[k]<0||facets[k]>LIMIT)||
  previous!==facets.selfPerception+facets.selfStability)throw Error('Original Soul preparation required');
 const score=R.profile(s,'soulThread',actorId).score,facet=METHODS[method],left=LIMIT-facets[facet];
 const q=check.success?[0,600,850,1000][check.progress]:0;
 const gain=!q?0:left<=check.progress*1000?left:Math.min(left,Math.max(1,R.correction(left,score,q,1000,1000)));
 const after={...facets,[facet]:facets[facet]+gain};
 return {previous,next:previous+gain,correction:gain,ready:after.selfPerception===LIMIT&&after.selfStability===LIMIT,
  facet,facets:after,qualityPermille:q,unit:'milli-preparation-point'};
}
function replay(s,target,rows,limit=s.world.minutes){
 if(target!=='phase1'||!Array.isArray(rows)||rows.length>4096)throw Error('Invalid candidate Soul preparation evidence');
 let next=0,last=-1,facets=empty();const methods=new Set();
 for(const row of rows){
  const a=row?.source;
  if(!a||row.seal!==hash(a)||a.target!==target||!Object.hasOwn(METHODS,a.method)||
   !Number.isInteger(a.started)||a.started<last||!Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||
   a.started+a.minutes>limit||a.staminaSpent!==Math.ceil(a.minutes/120))throw Error('Unverified original Soul preparation receipt');
  require('./gm-contextual-dc').verifyPractice(a,12);
  const expected=response(s,target,a.method,next,a.check,facets);
  if(JSON.stringify(expected)!==JSON.stringify(a.response))throw Error('Inconsistent Soul correction receipt');
  if(a.check.success)methods.add(a.method);
  next=expected.next;facets=expected.facets;last=a.started+a.minutes;
 }
 return {next,facets,methods:[...methods],ready:facets.selfPerception===LIMIT&&facets.selfStability===LIMIT,last};
}
function preparation(s,record,target){
 const p=replay(s,target,record.candidateSessions||[]);
 if(record.points!==p.next/1000)throw Error('Original Soul preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,started,will}){
 checked(check);
 if(!check.success||!preparation(s,record,target).ready)throw Error('Successful original Soul rite required');
 const b=Build.soulProfile(1,{will});
 if(b.soulReserve<1)throw Error('Positive supported Soul capacity required');
 const source={target,check,started,will,maxReserve:b.soulReserve,perceptionRange:b.perceptionRangeMetres,
  preparation:structuredClone(record.candidateSessions)};
 return {source,seal:hash(source)};
}
function earlyProofs(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Soul physiology required');
 require('./character').candidatePhenotype(s);
 const so=s.player.soul,rows=s.table?.powerPhysiology?.soul?.candidateRites||[];
 if(!so||!Number.isInteger(so.phase)||so.phase<0||so.phase>7||!Array.isArray(rows)||rows.length!==Math.min(1,so.phase))
  throw Error('Original earned early Soul rite required');
 let q=0;
 if(rows.length){
  const row=rows[0],x=row?.source;
  if(!x||row.seal!==hash(x)||x.target!=='phase1'||!Number.isInteger(x.started)||
   x.started+180>s.world.minutes||!x.check.success)throw Error('Invalid original Soul rite');
  checked(x.check);
  const p=replay(s,'phase1',x.preparation,x.started),b=Build.soulProfile(1,{will:x.will});
  if(!p.ready||b.soulReserve!==x.maxReserve||b.perceptionRangeMetres!==x.perceptionRange||
   (so.phase===1?(so.maxReserve!==x.maxReserve||so.perceptionRange!==x.perceptionRange):(so.maxReserve<x.maxReserve||so.perceptionRange<x.perceptionRange))||
   !Number.isInteger(so.reserve)||so.reserve<0||so.reserve>so.maxReserve)
   throw Error('Original Soul capacity or perception conflicts with earned structure');
  const h=s.table.disciplineTraining?.soul?.history?.find(h=>h.target==='phase1');
  if(!h||h.quality!==x.check.degree||h.change!=='Phase I Soul Perception; first stable perception')
   throw Error('Missing original Soul history');
  q=({exceptional:1000,strong:850,success:650})[x.check.degree];
 }
 return {rows,quality:q};
}
function permanent(s){
 const {rows,quality}=earlyProofs(s);
 const phase=s.player.soul.phase,base=relative(rows,quality);
 if(phase<=1)return base;
 const Thread=require('./soul-threading'),Lattice=require('./soul-resonance-lattice'),High=require('./soul-higher-architecture'),Later=require('./independent-later-physical-projection'),Formation=require('./soul-native-formation-condition');
 const thread=Thread.nativePrefix(s),proof=s.player.soul.threadProof,root=rows[0];
 if(!thread||thread.perceptionSeal!==root.seal||Thread.earned(s).phase!==2)throw Error('Actual native Soul Thread physical provenance required');
 let result=Later.applySecond({...base,sourceSeal:root.seal},'soul',proof.integrity,thread.seal);
 if(phase===2)return result;
 const record=s.table.soulArchitecture?.lattice,lattice=record?.transitions?.find(x=>x.source.formed);
 if(!record||record.source.nativeThreadSeal!==thread.seal||!lattice||!Lattice.verify(s)||record.source.projectionProtocol!==1||!Formation.valid(lattice.source)||
  lattice.source.minute<thread.completedMinute||lattice.source.minute+lattice.source.minutes>s.world.minutes)throw Error('Actual native Soul Lattice formation condition required');
 result=Later.applyThird(result,'soul',lattice.source.formationCondition.stability,lattice.seal);
 let last=lattice.source.minute+lattice.source.minutes;
 if(phase>=4&&!High.verify(s))throw Error('Actual original higher Soul formation proof required');
 for(let stage=4;stage<=phase;stage++){
  const rec=s.table.soulArchitecture.higher.records[stage],row=rec?.transition,q=row?.source;
  if(!q||rec.source.projectionProtocol!==1||rec.source.predecessor!==result.sourceSeal||rec.source.minute<last||q.minute<last||q.minute+q.minutes>s.world.minutes||!Formation.valid(q,High.SPEC[stage]))throw Error('Actual native higher Soul formation condition required');
  const quality=Math.min(({exceptional:1000,strong:850,success:650})[q.check.degree]||0,q.formationCondition.stability*10);
  result=Later.applyHigher(result,'soul',stage,quality,row.seal);last=q.minute+q.minutes;
 }
 return {...result,intermediateStages:High.intermediates(s)};

}
function relative(rows,q){
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const ideal=[1500,1125,1250,775,1500,2000,1400,1500,2000,930];
 const relativePermille=Object.fromEntries(keys.map((k,i)=>[k,1000+Math.trunc((ideal[i]-1000)*q/1000)]));
 return {version:2,system:'soul',earnedEarlyStructures:rows.map(r=>r.source.target),relativePermille,
  absoluteMeasurements:null,independentOfCurrentSoulReserve:true,noMindreading:true,
  notASecondWoundOrResourcePool:true};
}
function permanentNpc(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-original-discipline-preparation').verify(s,p))
  throw Error('Original independently earned Soul proof required');
 if(p.originalSoulThreadTwo!==undefined&&!require('./independent-original-soul-thread-two').verify(s,p))throw Error('Unverified independent Soul Thread proof');
 if(p.originalSoulLatticeThree!==undefined&&!require('./independent-original-soul-lattice-three').verify(s,p))throw Error('Unverified independent Lattice proof');
 if(p.originalSoulHigherArchitecture&&!require('./independent-original-higher-architectures').verify(s,p,'soul'))throw Error('Unverified original higher architecture');
 return historicalNpc(p,s.world.minutes);
}
function historicalNpc(p,minute){
 const row=p.originalEarlyDisciplinePreparation?.soul?.sessions.find(x=>x.source.outcome==='breakthrough'&&require('./independent-physical-projection').completed(x,minute));
 if(!row)return null;
 const q=({exceptional:1000,strong:850,success:650})[row.source.check.degree];
 const base={...relative([row],q),sourceSeal:row.seal,privateToGM:true},Later=require('./independent-later-physical-projection');
 return {...Later.extendHigher(Later.extendThird(Later.extend(base,Later.soul(p,minute),'soul',row.seal),Later.lattice(p,minute),'soul'),Later.higher(p,'soul',minute),'soul'),intermediateStages:require('./soul-identity-depth').intermediates(p,minute)};
}
module.exports=Object.freeze({response,preparation,recordPractice,rite,earlyProofs,permanent,permanentNpc,historicalNpc,empty});
