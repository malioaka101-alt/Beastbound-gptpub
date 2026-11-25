'use strict';
// #189 P2: source-owned Body I/II preparation and relative physiology.
// Tissue functions are separate; no additional HP/wounds or supernatural
// stock. Alternate cycle dependencies and actual load integration remain
// future work, not a claim that all cycles must use this early order.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const SPEC=Object.freeze({
 cycle1:Object.freeze({name:'Muscle-Tendon Cycle',fields:Object.freeze(['muscle','tendon']),limit:75000,
  change:'Completed Cycle I Muscle-Tendon refinement; earned tissue structure and stamina capacity; candidate relative physiology'}),
 cycle2:Object.freeze({name:'Bone-Marrow Cycle',fields:Object.freeze(['bone','marrow']),limit:90000,
  change:'Completed Cycle II Bone-Marrow refinement; earned skeletal and marrow structure; candidate relative physiology'})
});
function spec(target){if(!Object.hasOwn(SPEC,target))throw Error('Original early Body target required');return SPEC[target];}
function checked(c){
 if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||!Number.isInteger(c.modifier)||!Number.isInteger(c.dc))throw Error('Invalid original Body check');
 const expected=Core.resolvedCheck(c.roll,c.modifier,c.dc);
 if(Object.keys(expected).some(k=>c[k]!==expected[k]))throw Error('Inconsistent original Body check');
}
function empty(sp){return Object.fromEntries(sp.fields.map(k=>[k,0]));}
function response(s,target,method,previous,check,facets,actorId='player'){
 const sp=spec(target);checked(check);
 if(![...sp.fields,'recovery'].includes(method)||!facets||Object.keys(facets).length!==2||
  sp.fields.some(k=>!Number.isSafeInteger(facets[k])||facets[k]<0||facets[k]>sp.limit)||
  previous!==sp.fields.reduce((n,k)=>n+facets[k],0))throw Error('Original Body preparation required');
 const score=R.profile(s,'tissue',actorId).score;
 // Recovery work can refine previously loaded tissue preparation, not
 // establish unworked tissue, heal canonical wounds or substitute for sleep.
 const facet=method==='recovery'?sp.fields.filter(k=>facets[k]>0&&facets[k]<sp.limit)
  .sort((a,b)=>facets[a]-facets[b])[0]||null:method;
 const left=facet===null?0:sp.limit-facets[facet],q=check.success?[0,600,850,1000][check.progress]:0,
  relevance=method==='recovery'?500:1000;
 const gain=!q||!left?0:method!=='recovery'&&left<=check.progress*1000?left:
  Math.min(left,Math.max(1,R.correction(left,score,q,relevance,1000)));
 const after=facet===null?{...facets}:{...facets,[facet]:facets[facet]+gain};
 return {previous,next:previous+gain,correction:gain,ready:sp.fields.every(k=>after[k]===sp.limit),
  facets:after,facet,qualityPermille:q,relevancePermille:relevance,unit:'milli-preparation-point'};
}
function replay(s,target,rows,limit=s.world.minutes){
 const sp=spec(target);
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid candidate Body preparation evidence');
 let next=0,last=-1,facets=empty(sp);const methods=new Set();
 for(const row of rows){
  const a=row?.source;
  if(!a||row.seal!==hash(a)||a.target!==target||!Number.isInteger(a.started)||a.started<last||
   !Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||a.started+a.minutes>limit||
   a.staminaSpent!==Math.ceil(a.minutes/120))throw Error('Unverified original Body preparation receipt');
  require('./gm-contextual-dc').verifyPractice(a,target==='cycle2'?14:12);
  const expected=response(s,target,a.method,next,a.check,facets);
  if(JSON.stringify(expected)!==JSON.stringify(a.response))throw Error('Inconsistent Body correction receipt');
  if(a.check.success)methods.add(a.method);
  next=expected.next;facets=expected.facets;last=a.started+a.minutes;
 }
 return {next,facets,methods:[...methods],ready:sp.fields.every(k=>facets[k]===sp.limit&&methods.has(k)),last};
}
function preparation(s,record,target){
 const p=replay(s,target,record.candidateSessions||[]);
 if(record.points!==p.next/1000)throw Error('Original Body preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,started}){
 checked(check);
 if(!check.success||!preparation(s,record,target).ready)throw Error('Successful original Body rite required');
 const source={target,check,started,cycle:spec(target).name,preparation:structuredClone(record.candidateSessions)};
 return {source,seal:hash(source)};
}
function earlyProofs(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Body physiology required');
 require('./character').candidatePhenotype(s);
 const cycles=s.player.body?.cycles,rows=s.table?.powerPhysiology?.body?.candidateRites||[];
 if(!Array.isArray(cycles)||!Array.isArray(rows)||rows.length!==Math.min(2,cycles.length))
  throw Error('Original earned early Body rites required');
 const targets=['cycle1','cycle2'];let prior=-1;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],x=r?.source,sp=spec(targets[i]);
  if(!x||r.seal!==hash(x)||x.target!==targets[i]||x.cycle!==sp.name||cycles[i]!==sp.name||
   !Number.isInteger(x.started)||x.started<prior||x.started+180>s.world.minutes||!x.check.success)
   throw Error('Invalid original Body rite');
  checked(x.check);
  const p=replay(s,x.target,x.preparation,x.started);
  if(!p.ready||x.preparation[0].source.started<prior)throw Error('Unverified earned Body anatomy');
  const h=s.table.disciplineTraining?.body?.history?.find(h=>h.target===x.target);
  if(!h||h.quality!==x.check.degree||h.change!==sp.change)throw Error('Missing original Body history');
  prior=x.started+180;
 }
 return rows;
}
function permanent(s){
 const rows=earlyProofs(s);
 const base=relative(rows),cycles=s.player.body.cycles;
 if(cycles.length<=2)return base;
 const D=require('./disciplines'),N=require('./body-nerve-sense'),P=require('./body-living-physiques'),proof=s.player.body.organAdaptation;
 if(!proof?.candidateEarlySeals||D.organEarned(s)?.cycle!==3||!N.verify(s)||!P.verify(s))throw Error('Actual native higher Body physiology required');
 const attempt=s.table.organCycleWork.attempts.at(-1),quality=({exceptional:1000,strong:850,success:650})[attempt.degree];
 if(!quality)throw Error('Actual successful native Organ quality required');
 organProjection(base,quality);
 const organSeal=hash(proof),branches=[];
 const neural=s.table.bodyRefinement?.neural;
 if(neural?.transition)branches.push({seal:neural.transition.seal,source:{cycle:4,minute:neural.transition.source.minute,minutes:neural.transition.source.minutes,check:neural.transition.source.check,organSourceHash:neural.source.organHash}});
 for(const rec of Object.values(s.table.bodyRefinement?.living?.cycles||{}))if(rec.transition)branches.push({seal:rec.transition.seal,source:{cycle:rec.source.cycle,minute:rec.transition.source.minute,minutes:rec.transition.source.minutes,check:rec.transition.source.check,organSourceHash:rec.source.organHash,supportingProof:rec.source.supportingProof}});
 branches.sort((a,b)=>a.source.minute-b.source.minute);
 let last=proof.completedMinute;
 for(const row of branches){const q=row.source;if(q.minute<last||q.minute+q.minutes>s.world.minutes)throw Error('Actual completed native Body branch chronology required');last=q.minute+q.minutes;}
 if(branches.length)projectBranches(base,branches,organSeal);
 if(JSON.stringify(base.earnedEarlyStructures)!==JSON.stringify(cycles))throw Error('Actual Body branches differ from completed cycles');
 return {...base,sourceSeal:branches.at(-1)?.seal||organSeal,intermediateStages:P.intermediates(s)};

}
function relative(rows){
 // D14 ideal relative envelopes; separate signed increments preserve
 // original tissue quality. Permanent strength does not mean free healing,
 // full exertion with empty Stamina or guaranteed physical durability.
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const base=[1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
 first=[4000,1750,2500,750,4000,3000,2000,1200,1400,900],
 second=[18000,3500,8750,500,40000,6000,4000,1800,2200,780];
 const q=r=>({exceptional:1000,strong:850,success:650})[r?.source.check.degree]||0;
 const relativePermille=Object.fromEntries(keys.map((k,i)=>[k,base[i]+Math.trunc((first[i]-base[i])*q(rows[0])/1000)+Math.trunc((second[i]-first[i])*q(rows[1])/1000)]));
 return {version:2,system:'body',earnedEarlyStructures:rows.map(r=>r.source.cycle),relativePermille,
  absoluteMeasurements:null,notASecondWoundOrResourcePool:true,actualConditionStillApplies:true};
}
function permanentNpc(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-original-discipline-preparation').verify(s,p))
  throw Error('Original independently earned Body proof required');
 if(!p.originalEarlyDisciplinePreparation?.body?.sessions.some(x=>x.source.outcome==='breakthrough'))return null;
 const owner=require('./independent-original-body-cycle-two');
 if(!owner.verify(s,p)||!require('./independent-original-body-organ-cycle-three').verify(s,p))throw Error('Unverified independent Body refinement proof');
 if(!require('./independent-original-body-nerve-sense-four').verify(s,p)||!require('./independent-original-body-living-physiques').verify(s,p))throw Error('Unverified independent higher Body proof');
 return historicalNpc(p,s.world.minutes);
}
function historicalNpc(p,minute){
 const completed=x=>require('./independent-physical-projection').completed(x,minute);
 const row=p.originalEarlyDisciplinePreparation?.body?.sessions.find(x=>x.source.outcome==='breakthrough'&&completed(x));
 if(!row)return null;
 const second=p.originalBodyCycleTwo?.completed?p.originalBodyCycleTwo.sessions.find(x=>x.seal===p.originalBodyCycleTwo.originalCycleTwoSourceHash&&completed(x)):null;
 const rows=[{source:{...row.source,cycle:row.source.effect.completedCycle}}];
 if(second)rows.push({source:{...second.source,cycle:'Bone-Marrow Cycle'}});
 const third=organAt(p,minute),base=relative(rows);
 if(third){const q=third.source;if(!second||q.originalCycleTwoSourceHash!==second.seal||!require('./body-shared-original-organ-cycle-three').formed(q.organsAfter,q.integratedAfter)||!q.check?.success)throw Error('Actual integrated Organ Cycle and completed predecessor required');
  const quality=({exceptional:1000,strong:850,success:650})[q.check.degree];if(!quality)throw Error('Original successful Organ formation quality required');
  // D14 II→III signed increments on the existing quality-scaled baseline; other channels await source calibration.
  organProjection(base,quality);}
 const later=branchesAt(p,minute);if(later.length){if(!third)throw Error('Actual Organ Cycle required before higher Body branches');projectBranches(base,later,third.seal);}
 return {...base,intermediateStages:require('./body-functional-depth').intermediates(p,minute),sourceSeal:later.at(-1)?.seal||third?.seal||second?.seal||row.seal,privateToGM:true};
}
// Read-only relative Body-cycle law for auditing source-owned force;
// this pure ratio grants neither a completed rite nor any ability.
function organProjection(base,quality){const delta={force:82000,speed:5875,latency:-250,impactTolerance:460000};for(const [k,v] of Object.entries(delta))base.relativePermille[k]+=Math.trunc(v*quality/1000);base.earnedEarlyStructures.push('Organ Cycle');base.organFormationQuality=quality;base.laterCalibration='candidate-D14-signed-increment-v1';return base;}
function organAt(p,minute){return p.originalBodyOrganCycleThree?.sessions?.find(x=>x.seal===p.originalBodyOrganCycleThree.originalCycleThreeSourceHash&&x.source.origin==='source-earned-independent-original-body-organ-cycle-three-v1'&&x.source.completedAfter===true&&require('./independent-physical-projection').completed(x,minute));}
const branchNames={4:'Nerve-Sense Cycle',5:'Blood-Essence Cycle',6:'Adaptive Physique Cycle',7:'Evolved Physique Cycle'};
function branchesAt(p,minute){return [...(p.originalBodyNerveSenseFour?.sessions||[]),...(p.originalBodyLivingPhysiques?.sessions||[])].filter(x=>{const q=x.source;return q.kind==='form'&&q.accepted&&q.check?.success&&q.after.completed&&!q.before.completed&&Number.isSafeInteger(q.minute)&&Number.isSafeInteger(q.actualMinutes)&&q.minute+q.actualMinutes<=minute;}).sort((a,b)=>a.source.minute-b.source.minute);}
function projectBranches(base,rows,organSeal){const original={...base.relativePermille},seen={},refs={4:[8000,12000,.8,100000],5:[30000,5000,3,300000],6:[50000,9000,1.5,3000000],7:[1000000000,1000000,.01,100000000000000]},root=[100,75,50,500];
 for(const row of rows){const q=row.source,cycle=q.cycle??4,quality=({exceptional:1000,strong:850,success:650})[q.check.degree];if(!refs[cycle]||!quality||seen[cycle]||q.organSourceHash!==organSeal)throw Error('Actual individual higher Body formation required');
  const v=base.relativePermille,ref=refs[cycle];if(cycle===7&&(!seen[4]||!seen[5]||!seen[6]||q.supportingProof?.nerve!==seen[4]||q.supportingProof?.blood!==seen[5]||q.supportingProof?.adaptive!==seen[6]))throw Error('Evolved Physique requires actual three branches');
  const from=cycle===7?[50000,12000,.8,3000000]:root;
  for(const [k,j,scale] of [['force',0,1000],['speed',1,125],['impactTolerance',3,1000]]){const gain=Math.trunc((ref[j]-from[j])*scale*quality/1000),value=(cycle===7?v[k]:original[k])+gain;v[k]=Math.max(v[k],Math.min(Number.MAX_SAFE_INTEGER,value));}
  const latency=(cycle===7?v.latency:original.latency)*(1-(1-ref[2]/from[2])*quality/1000);v.latency=Math.min(v.latency,Math.max(1,Math.ceil(latency)));
  seen[cycle]=row.seal;base.earnedEarlyStructures.push(branchNames[cycle]);}
 base.laterCalibration='candidate-D14-body-compatible-branch-envelope-v1';base.branchFormationSources=seen;return base;}
module.exports=Object.freeze({branchesAt,branchNames,projectBranches,organAt,earlyProofs,SPEC,response,preparation,recordPractice,rite,relative,permanent,permanentNpc,historicalNpc});
