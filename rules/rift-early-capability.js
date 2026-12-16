'use strict';
// #189 P2 original Rift Sense. Source-owned local field and orientation
// preparation only. Theory cannot replace actual spatial work.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response'),Law=require('./rift-shared-original-exterior-sense');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const METHODS=Object.freeze({boundaries:'boundary',orientation:'orientation','anchor-theory':'orientation'});
const empty=()=>({boundary:0,orientation:0});
const LIMIT=25000;
function checked(c){
 if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||!Number.isInteger(c.modifier)||!Number.isInteger(c.dc))throw Error('Invalid original Rift check');
 const expected=Core.resolvedCheck(c.roll,c.modifier,c.dc);
 if(Object.keys(expected).some(k=>c[k]!==expected[k]))throw Error('Inconsistent original Rift check');
}
function environment(s){
 if(s.world.location!=='ruins'||s.encounter||s.battle)throw Error('Actual Riftglass exterior anomaly required');
 return Law.snapshot(require('../world/simulation').peek(s),Math.floor(s.world.minutes/1440));
}
function response(s,target,method,previous,check,facets,actorId='player'){
 checked(check);
 if(target!=='sense'||!Object.hasOwn(METHODS,method)||!facets||
  Object.keys(facets).length!==2||Object.keys(empty()).some(k=>!Number.isSafeInteger(facets[k])||facets[k]<0||facets[k]>LIMIT)||
  previous!==facets.boundary+facets.orientation)throw Error('Original Rift preparation required');
 const score=R.profile(s,'spatialBearing',actorId).score,facet=METHODS[method],left=LIMIT-facets[facet];
 const q=check.success?[0,600,850,1000][check.progress]:0;
 const relevance=method==='anchor-theory'?500:1000;
 const gain=!q?0:method!=='anchor-theory'&&left<=check.progress*1000?left:Math.min(left,Math.max(1,R.correction(left,score,q,relevance,1000)));
 const after={...facets,[facet]:facets[facet]+gain};
 return {previous,next:previous+gain,correction:gain,ready:after.boundary===LIMIT&&after.orientation===LIMIT,
  facet,facets:after,qualityPermille:q,unit:'milli-preparation-point'};
}
function replay(s,target,rows,limit=s.world.minutes){
 if(target!=='sense'||!Array.isArray(rows)||rows.length>4096)throw Error('Invalid candidate Rift preparation evidence');
 let next=0,last=-1,facets=empty();const methods=new Set();
 for(const row of rows){
  const a=row?.source;
  if(!a||row.seal!==hash(a)||a.target!==target||!Object.hasOwn(METHODS,a.method)||
   !Number.isInteger(a.started)||a.started<last||!Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||
   a.started+a.minutes>limit||a.staminaSpent!==Math.ceil(a.minutes/120)||a.snapshot?.worldSeed!==s.table.realm.worldSeed||a.snapshot?.day!==Math.floor(a.started/1440))throw Error('Unverified original Rift preparation receipt');
  Law.risk(a.snapshot);
  require('./gm-contextual-dc').verifyPractice(a,12);
  const expected=response(s,target,a.method,next,a.check,facets);
  if(JSON.stringify(expected)!==JSON.stringify(a.response))throw Error('Inconsistent Rift correction receipt');
  if(a.check.success)methods.add(a.method);
  next=expected.next;facets=expected.facets;last=a.started+a.minutes;
 }
 return {next,facets,methods:[...methods],ready:facets.boundary===LIMIT&&facets.orientation===LIMIT&&methods.has('boundaries')&&methods.has('orientation'),last};
}
function preparation(s,record,target){
 const p=replay(s,target,record.candidateSessions||[]);
 if(record.points!==p.next/1000)throw Error('Original Rift preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,snapshot,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,snapshot,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,started,snapshot}){
 checked(check);
 if(!check.success||!preparation(s,record,target).ready)throw Error('Successful original Rift rite required');
 Law.risk(snapshot);
 const source={target,check,started,snapshot,preparation:structuredClone(record.candidateSessions)};
 return {source,seal:hash(source)};
}
function permanent(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Rift physiology required');
 require('./character').candidatePhenotype(s);
 const r=s.player.rift,rows=s.table?.powerPhysiology?.rift?.candidateRites||[];
 if(!r||!Number.isInteger(r.step)||r.step<0||r.step>8||!Array.isArray(rows)||rows.length!==Math.min(1,r.step))
  throw Error('Original earned Rift Sense rite required');
 let q=0,anchor=null;
 if(rows.length){
  const row=rows[0],x=row?.source;
  if(!x||row.seal!==hash(x)||x.target!=='sense'||!Number.isInteger(x.started)||x.started+180>s.world.minutes||
   !x.check.success||x.snapshot?.worldSeed!==s.table.realm.worldSeed||x.snapshot?.day!==Math.floor(x.started/1440))
   throw Error('Invalid original Rift rite');
  Law.risk(x.snapshot);checked(x.check);
  if(!replay(s,'sense',x.preparation,x.started).ready||r.sense?.notTeleportation!==true||
   r.sense?.requires!=='Nearby anomaly or measured weak boundary')
   throw Error('Original Rift Sense structure required');
  const h=s.table.disciplineTraining?.rift?.history?.find(x=>x.target==='sense');
  if(!h||h.quality!==x.check.degree||h.change!=='Step I Rift Sense; bounded sensitivity to anomalies')
   throw Error('Missing original Rift history');
  q=({exceptional:1000,strong:850,success:650})[x.check.degree];
 }
 // This is the verified I–II prefix, not a grant of later physical projection.
 if(r.step>=2)anchor=require('./rift-anchors').earned(s);
 return relative(rows,q,anchor);
}
function relative(rows,q,anchor=null){
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const ideal=[1250,1125,1250,775,1500,1500,1200,1400,1800,970],
 second=[2000,1375,1750,625,3000,2000,1500,2000,3500,900];
 const relativePermille=Object.fromEntries(keys.map((k,i)=>[k,1000+Math.trunc((ideal[i]-1000)*q/1000)+
  (anchor?Math.trunc((second[i]-ideal[i])*anchor.integrity/100):0)]));
 return {version:2,system:'rift',earnedEarlyStructures:[...rows.map(x=>x.source.target),...(anchor?['anchor']:[])],
  relativePermille,absoluteMeasurements:null,noTeleportation:true,notASecondWoundOrResourcePool:true};
}
// For off-screen actions sample the actual living field when the day is
// resolved, not a fictional earlier player visit. Witnessed work samples now.
function npcSnapshot(s,p,day,offscreen=false){
 if(p.regionId!=='riftglass'||(!offscreen&&s.world.location!=='ruins'))throw Error('Actual independent Riftglass exterior required');
 return Law.snapshot(require('../world/simulation').peek(s),day+(offscreen?1:0));
}
function verifyNpcSnapshot(s,p,q){
 if(q.system!=='rift'||!q.accepted)return q.candidateSpatialSnapshot===undefined;
 const v=q.candidateSpatialSnapshot,off=q.offscreenOpportunity;
 try{
  return !!v&&(off?(off.sourceRegionId==='riftglass'&&off.privatePhysicalSite==='ruins'):true)&&
   v.worldSeed===s.table.realm.worldSeed&&v.day===q.day+(off?1:0)&&
   !!Law.risk(v);
 }catch{return false;}
}
function permanentNpc(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-original-discipline-preparation').verify(s,p))
  throw Error('Original independently earned Rift proof required');
 if(!p.originalEarlyDisciplinePreparation?.rift?.sessions.some(x=>x.source.outcome==='breakthrough'))return null;
 if(!require('./independent-original-rift-sense-observation').verify(s,p))throw Error('Unverified independent exterior measurement');
 const owner=require('./independent-original-rift-exterior-anchor-two');
 if(!owner.verify(s,p)||!require('./independent-original-rift-local-spatial').verify(s,p))throw Error('Unverified independent local Rift proof');
 if(p.originalRiftRealmJourney&&!require('./independent-original-rift-realm-walking').verify(s,p))throw Error('Unverified original realm travel');
 if(p.originalRiftBoundaryDomains&&!require('./independent-original-rift-boundary-domain').verify(s,p))throw Error('Unverified original Boundary Domain');
 return historicalNpc(p,s.world.minutes);
}
function historicalNpc(p,minute){
 const completed=x=>require('./independent-physical-projection').completed(x,minute);
 const row=p.originalEarlyDisciplinePreparation?.rift?.sessions.find(x=>x.source.outcome==='breakthrough'&&completed(x));
 if(!row)return null;
 const q=({exceptional:1000,strong:850,success:650})[row.source.check.degree];
 const a=p.originalRiftExteriorAnchor,formed=a?.completed&&completed(a.attempts.at(-1))?a.anchor:null;
 const base=relative([row],q,formed),{fold,weave,pocket,adaptation,walk,domain}=localAt(p,minute);
 if(fold){if(!formed||fold.source.anchorSeal!==a.attempts.at(-1).seal||fold.source.minute<a.attempts.at(-1).source.startMinute+a.attempts.at(-1).source.actualMinutes)throw Error('Actual original Fold predecessor required');
  extendLocal(base,fold,'fold',[3000,875,-225,7000]);}
 if(weave){if(!fold||weave.source.anchorSeal!==fold.source.anchorSeal||weave.source.minute<fold.source.minute+fold.source.actualMinutes)throw Error('Actual original Fold before Weaving required');
  extendLocal(base,weave,'weave',[15000,2750,-200,70000]);}
 if(pocket){if(!weave||pocket.source.anchorSeal!==weave.source.anchorSeal)throw Error('Original Weave required before Pocket');extendAdvanced(base,pocket,'pocket',[80000,8750,40/15,520000],40,15);}
 if(adaptation){if(!pocket||adaptation.source.anchorSeal!==pocket.source.anchorSeal)throw Error('Original Pocket required before adaptation');extendAdvanced(base,adaptation,'adaptation',[1100000,61250,0,11400000],15,4);}
 if(walk){if(!adaptation||walk.source.adaptationSourceSeal!==adaptation.seal)throw Error('Original adaptation required before realm travel');extendAdvanced(base,walk,'realm-walking',[28800000,800000,0,1488000000],4,.7);}
 if(domain){if(!walk||domain.source.walkSeal!==walk.seal||domain.source.minute<walk.source.minute+walk.source.actualMinutes)throw Error('Original Realm Walking required before Domain');extendAdvanced(base,domain,'boundary-domain',[2970000000,17875000,0,2998500000000],.7,.06);}
 return {...base,sourceSeal:domain?.seal??walk?.seal??adaptation?.seal??pocket?.seal??weave?.seal??fold?.seal??(formed?a.attempts.at(-1).seal:row.seal),privateToGM:true};
}
// Pure projection; current caller must replay the actual local spatial owner.
function localAt(p,minute){const rows=p.originalRiftLocalSpatial?.sessions||[],first=(kind,from,to)=>rows.find(x=>{const q=x.source;return q.origin==='source-earned-independent-original-local-spatial-action-v1'&&q.kind===kind&&q.accepted===true&&q.check?.success===true&&q.before?.step===from&&q.after?.step===to&&Number.isSafeInteger(q.minute)&&Number.isSafeInteger(q.actualMinutes)&&q.actualMinutes>0&&q.minute+q.actualMinutes<=minute;});const walk=p.originalRiftRealmJourney?.rows?.find(x=>x.source.kind==='enter'&&x.source.accepted&&x.source.check?.success&&x.source.minute+x.source.actualMinutes<=minute);const domain=p.originalRiftBoundaryDomains?.rows?.find(x=>x.source.kind==='domain'&&x.source.accepted&&x.source.check?.success&&x.source.stepBefore===7&&x.source.stepAfter===8&&x.source.minute+x.source.actualMinutes<=minute);return {fold:first('fold',2,3),weave:first('weave',3,4),pocket:first('pocket',4,5),adaptation:first('adaptation',5,6),walk,domain};}
function extendLocal(base,row,label,deltas){const quality=({exceptional:1000,strong:850,success:650})[row.source.check.degree];if(!quality)throw Error('Original successful spatial structure quality required');
 for(const [i,k] of ['force','speed','latency','impactTolerance'].entries())base.relativePermille[k]+=Math.trunc(deltas[i]*quality/1000);
 base.earnedEarlyStructures.push(label);base.laterCalibration='candidate-D14-signed-increment-v1';}
function extendAdvanced(base,row,label,deltas,lo,hi){const quality=({exceptional:1000,strong:850,success:650})[row.source.check.degree];if(!quality)throw Error('Original spatial formation required');for(const [i,k] of ['force','speed','latency','impactTolerance'].entries())if(k!=='latency')base.relativePermille[k]+=Math.trunc(deltas[i]*quality/1000);base.relativePermille.latency=Math.max(1,Math.ceil(base.relativePermille.latency*(1-(1-hi/lo)*quality/1000)));base.earnedEarlyStructures.push(label);base.laterCalibration='candidate-D14-higher-rift-four-channel-v1';}
module.exports=Object.freeze({localAt,environment,response,preparation,recordPractice,rite,permanent,permanentNpc,historicalNpc,npcSnapshot,verifyNpcSnapshot});
