'use strict';
// Exactly the source-established Riftglass exterior original Rift Sense
// law, shared by player and independently acting living human sources.
// Sensory measurement is not an Anchor, Fold, portal, location permit,
// spatial travel or spell. It requires a LIVE observed original site.
const Crypto=require('node:crypto');
const SITE_ID='riftglass_vault',LOCATION='ruins',READ_MINUTES=12,STAMINA_COST=2;
const VALID_PHASES=Object.freeze(['quiet','fading','surging','unstable']);
const OBSERVATIONS=Object.freeze({
 unstable:'Strongly irregular boundary pressure; maintaining distance from the sealed vault is prudent.',
 elevated:'Elevated, shifting spatial pressure along the known exterior wards.',
 contained:'The existing exterior ward line feels comparatively contained at this moment.',
 failure:'The surrounding spatial pressure cannot be interpreted reliably.'
});
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function snapshot(w,day){
 const site=w?.mythic?.riftglass_vault,eco=w?.ecosystems?.riftglass;
 if(!site||!eco||!VALID_PHASES.includes(site.phase)||
  !Number.isInteger(site.charge)||site.charge<0||site.charge>100||
  !Number.isInteger(site.seal)||site.seal<0||site.seal>100||
  !Number.isInteger(eco.pressure)||eco.pressure<0||eco.pressure>100||
  !Number.isInteger(w.worldSeed)||!Number.isInteger(day)||day<0)
  throw Error('A source-established living Riftglass exterior spatial reading is required');
 return {siteId:SITE_ID,phase:site.phase,charge:site.charge,
  seal:site.seal,ecosystemPressure:eco.pressure,
  worldSeed:w.worldSeed,day};
}
function risk(v){
 if(!v||v.siteId!==SITE_ID||!VALID_PHASES.includes(v.phase)||
  !Number.isInteger(v.charge)||v.charge<0||v.charge>100||
  !Number.isInteger(v.seal)||v.seal<0||v.seal>100||
  !Number.isInteger(v.ecosystemPressure)||
  v.ecosystemPressure<0||v.ecosystemPressure>100||
  !Number.isInteger(v.worldSeed)||!Number.isInteger(v.day)||v.day<0)
  throw Error('Source-sealed Riftglass pressure snapshot is invalid');
 return v.phase==='unstable'||v.seal<35?'unstable':
  v.phase==='surging'||v.charge>72||v.ecosystemPressure>73?'elevated':'contained';
}
const dc=v=>({unstable:17,elevated:15,contained:13})[risk(v)];
const observation=(v,success)=>success?OBSERVATIONS[risk(v)]:OBSERVATIONS.failure;
const orientationDC=v=>({unstable:18,elevated:15,contained:12})[risk(v)];
const ORIENTATION_MINUTES=10,ORIENTATION_STAMINA=1,ORIENTATION_LIFETIME=60,ORIENTATION_BONUS=2;
// Read only normalized, source-owner-verified completed original readings.
// Pressure is the actual local sample classification, never an invented
// skill rank. Receipt identity and the single-use anchor source are distinct.
function readingMastery(rows,minute){
 const DEGREES=['Not established','Awareness','Reliable basics','Repeatability','Applied fluency','Stabilised practice','Adaptation','Integrated control','Independent innovation','Peak mastery'];
 if(!Number.isSafeInteger(minute))return [];
 const order={contained:0,elevated:1,unstable:2},seen=new Set(),spent=new Set(),observations=[],adaptations=[],integrations=[];
 let degree=0,currentDegree=0,sourceSeals=[],currentSourceSeals=[],completedMinute=null,lastAdverse=null,lastEnd=-1,lastAt=-1,clean=[];
 function raise(n,seals,at){
  if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];completedMinute=at;}
  if(n>currentDegree){currentDegree=n;currentSourceSeals=[...new Set([...currentSourceSeals,...seals])];}
 }
 for(const r of rows){
  if(!r||typeof r.seal!=='string'||seen.has(r.seal)||!Number.isSafeInteger(r.minute)||!Number.isSafeInteger(r.end)||!Number.isSafeInteger(r.at)||
   r.end!==r.minute+READ_MINUTES||r.minute<lastEnd||r.at<r.end||r.at<lastAt||r.at>minute||
   !Object.hasOwn(order,r.pressure)||typeof r.check?.success!=='boolean'||!['exceptional','strong','success','setback','failure','severe failure'].includes(r.check.degree))continue;
  if(r.supportSeal!==null&&r.supportSeal!==undefined&&(typeof r.supportSeal!=='string'||spent.has(r.supportSeal)))continue;
  seen.add(r.seal);lastEnd=r.end;lastAt=r.at;if(r.supportSeal)spent.add(r.supportSeal);
  const x={sourceSeal:r.seal,completedMinute:r.end,evidencedMinute:r.at,pressure:r.pressure,strong:['strong','exceptional'].includes(r.check.degree),supportSeal:r.supportSeal??null};
  raise(1,[r.seal],r.at);
  if(!r.check.success){lastAdverse=r.at;currentDegree=0;currentSourceSeals=[];clean=[];continue;}
  observations.push(x);
  const priorDegree=currentDegree;
  raise(2,[r.seal],r.at);
  if(clean.length)raise(3,[clean[0].sourceSeal,r.seal],r.at);
  const different=clean.find(y=>y.pressure!==x.pressure);
  if(different)raise(4,[different.sourceSeal,r.seal],r.at);
  const stable=x.strong&&clean.find(y=>y.strong&&y.pressure!==x.pressure);
  if(stable)raise(5,[stable.sourceSeal,r.seal],r.at);
  const harder=x.strong&&priorDegree>=5&&clean.find(y=>y.strong&&order[y.pressure]<order[x.pressure])&&clean.every(y=>order[y.pressure]<order[x.pressure]);
  if(harder){
   const proof={sourceSeal:r.seal,pressure:x.pressure,completedMinute:r.at,sourceSeals:[...new Set([...currentSourceSeals,r.seal])]};
   adaptations.push(proof);raise(6,proof.sourceSeals,r.at);
  }
  // Later strong genuinely supported reading at the already adapted
  // difficulty, or the adapted reading itself, integrates Anchor II.
  const previous=adaptations.findLast(y=>y.completedMinute>(lastAdverse??-1)&&order[y.pressure]>=order[x.pressure]&&y.completedMinute<=r.at);
  if(currentDegree>=6&&x.strong&&x.supportSeal&&previous&&order[previous.pressure]===order[x.pressure]){
   const proof={sourceSeal:r.seal,orientationSeal:x.supportSeal,completedMinute:r.at,sourceSeals:[...new Set([...previous.sourceSeals,x.supportSeal,r.seal])]};
   integrations.push(proof);raise(7,proof.sourceSeals,r.at);
  }
  clean.push(x);
 }
 return seen.size?[{scope:{stage:1,application:'exterior-boundary-reading',siteId:SITE_ID,location:LOCATION},degree,name:DEGREES[degree],sourceSeals,currentDegree,currentSourceSeals,completedMinute,lastAdverse,observations,adaptations,integrations,noAdditionalNumericalBenefit:true,noVaultOrPortal:true}]:[];
}
module.exports=Object.freeze({readingMastery,SITE_ID,LOCATION,READ_MINUTES,STAMINA_COST,
 VALID_PHASES,OBSERVATIONS,digest,snapshot,risk,dc,observation,orientationDC,ORIENTATION_MINUTES,ORIENTATION_STAMINA,ORIENTATION_LIFETIME,ORIENTATION_BONUS});
