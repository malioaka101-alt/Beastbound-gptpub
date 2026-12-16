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
// A bounded sensory expression of the existing local measurement, not a
// new spatial ability. Both authors and native readers use these terms.
function precisionComposition(p){
 if(!p||Object.keys(p).sort().join('|')!=='precision|scope'||p.scope!=='boundary'||p.precision!==true)
  throw Error('Actual bounded Rift sensory composition required');
 return {properties:{scope:'boundary',precision:true},extraStamina:1,modifierDelta:1,baseDC:16};
}
// Read only normalized, source-owner-verified completed original readings.
// Pressure is the actual local sample classification, never an invented
// skill rank. Receipt identity and the single-use anchor source are distinct.
function readingMastery(rows,minute){
 const DEGREES=['Not established','Awareness','Reliable basics','Repeatability','Applied fluency','Stabilised practice','Adaptation','Integrated control','Independent innovation','Peak mastery'];
 if(!Number.isSafeInteger(minute))return [];
 const order={contained:0,elevated:1,unstable:2},seen=new Set(),spent=new Set(),observations=[],adaptations=[],integrations=[],innovations=[],peaks=[];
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
  const x={sourceSeal:r.seal,completedMinute:r.end,evidencedMinute:r.at,pressure:r.pressure,phase:r.phase,strong:['strong','exceptional'].includes(r.check.degree),supportSeal:r.supportSeal??null,...(r.firstMeasurement===true?{firstMeasurement:true}:{})};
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
  const lower=x.strong&&priorDegree>=5&&clean.find(y=>y.strong&&order[y.pressure]<order[x.pressure]);
  const harder=lower&&clean.every(y=>y.firstMeasurement===true||order[y.pressure]<order[x.pressure]);
  // High-first learners can adapt to a genuinely different disturbance
  // at their already demonstrated maximum; identical repetition is not proof.
  const changed=lower&&VALID_PHASES.includes(x.phase)&&clean.some(y=>y.strong&&y.pressure===x.pressure&&VALID_PHASES.includes(y.phase))&&
   clean.every(y=>order[y.pressure]<=order[x.pressure]&&(y.pressure!==x.pressure||y.phase!==x.phase));
  if(harder||changed){
   const proof={sourceSeal:r.seal,pressure:x.pressure,completedMinute:r.at,sourceSeals:[...new Set([...currentSourceSeals,r.seal])],...(harder?{}:{alternative:'changed-maximum-disturbance'})};
   adaptations.push(proof);raise(6,proof.sourceSeals,r.at);
  }
  // Later strong genuinely supported reading at the already adapted
  // difficulty, or the adapted reading itself, integrates Anchor II.
  const previous=adaptations.findLast(y=>y.completedMinute>(lastAdverse??-1)&&order[y.pressure]>=order[x.pressure]&&y.completedMinute<=r.at);
  if(currentDegree>=6&&x.strong&&x.supportSeal&&previous&&order[previous.pressure]===order[x.pressure]){
   const proof={sourceSeal:r.seal,orientationSeal:x.supportSeal,completedMinute:r.at,sourceSeals:[...new Set([...previous.sourceSeals,x.supportSeal,r.seal])]};
   integrations.push(proof);raise(7,proof.sourceSeals,r.at);
  }
  const d=r.comparison;
  if(d?.purpose==='innovation'&&priorDegree>=7&&x.strong&&x.supportSeal){
   const base=integrations.find(y=>y.sourceSeal===d.referenceSeal&&y.completedMinute>(lastAdverse??-1));
   if(base){const proof={sourceSeal:r.seal,referenceSeal:d.referenceSeal,designId:d.designId,completedMinute:r.at,sourceSeals:[...new Set([...base.sourceSeals,r.seal,x.supportSeal])]};innovations.push(proof);raise(8,proof.sourceSeals,r.at);}
  }else if(d?.purpose==='countertest'&&priorDegree>=8&&r.check.degree==='exceptional'&&!x.supportSeal){
   const base=innovations.find(y=>y.sourceSeal===d.referenceSeal&&y.designId===d.designId&&y.completedMinute>(lastAdverse??-1));
   if(base){const proof={sourceSeal:r.seal,referenceSeal:d.referenceSeal,designId:d.designId,completedMinute:r.at,sourceSeals:[...new Set([...base.sourceSeals,r.seal])]};peaks.push(proof);raise(9,proof.sourceSeals,r.at);}
  }
  clean.push(x);
 }
 return seen.size?[{scope:{stage:1,application:'exterior-boundary-reading',siteId:SITE_ID,location:LOCATION},degree,name:DEGREES[degree],sourceSeals,currentDegree,currentSourceSeals,completedMinute,lastAdverse,observations,adaptations,integrations,innovations,peaks,noAdditionalNumericalBenefit:true,noVaultOrPortal:true}]:[];
}
// Explicit individual comparative practice using actual earlier readings,
// not a chosen sensed answer. A different local disturbance at the same
// severity must really be present. No raw world counters are public.
function comparisonPlan(rows,minute,snapshot,request,supportSeal){
 if(request===undefined)return null;
 if(!request||Object.keys(request).sort().join('|')!=='designId|purpose|referenceSeal'||
  typeof request.designId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(request.designId)||
  typeof request.referenceSeal!=='string'||!['innovation','countertest'].includes(request.purpose))return false;
 const history=readingMastery(rows,minute)[0],base=rows.find(r=>r.seal===request.referenceSeal&&r.at<=minute);
 if(!history||!base||!VALID_PHASES.includes(base.phase)||base.phase===snapshot.phase||base.pressure!==risk(snapshot))return false;
 const clean=x=>x.completedMinute>(history.lastAdverse??-1);
 if(request.purpose==='innovation'){
  if(history.currentDegree<7||!supportSeal||!history.integrations.some(x=>x.sourceSeal===base.seal&&clean(x))||history.innovations.some(x=>x.designId===request.designId))return false;
 }else{
  const innovation=history.innovations.find(x=>x.sourceSeal===base.seal&&x.designId===request.designId&&clean(x)),original=rows.find(x=>x.seal===innovation?.referenceSeal);
  if(history.currentDegree<8||supportSeal||!innovation||!original||original.phase===snapshot.phase)return false;
 }
 return {...request,method:'comparative-local-disturbance',noHiddenRoute:true};
}
const comparisonObservation=(plan,check)=>plan&&check?.success?
 'The local field has a distinct disturbance pattern at a comparable level of pressure to the chosen earlier reading.':null;
// Anchor scope: real formation and orientation work, distinct from Sense.
// Successful bearing is not integration until used by a verified reading.
function anchorMastery(formation,orientations,readings,minute){
 if(!formation||typeof formation.seal!=='string'||!Number.isSafeInteger(formation.end)||formation.end>minute)return [];
 const order={contained:0,elevated:1,unstable:2},seen=new Set(),used=new Set(),bearings=[],adaptations=[],integrations=[],innovations=[],peaks=[];
 let degree=2,currentDegree=2,sourceSeals=[formation.seal],currentSourceSeals=[formation.seal],completedMinute=formation.end,lastAdverse=null,last=formation.end,clean=[];
 function raise(n,seals,at){if(n>degree){degree=n;sourceSeals=[...new Set([...sourceSeals,...seals])];completedMinute=at;}if(n>currentDegree){currentDegree=n;currentSourceSeals=[...new Set([...currentSourceSeals,...seals])];}}
 const events=[...orientations.map(x=>({...x,kind:'orient',at:x.end})),...readings.filter(x=>x.supportSeal).map(x=>({...x,kind:'reading'}))].sort((a,b)=>a.at-b.at||a.minute-b.minute);
 for(const r of events){
  if(!r||typeof r.seal!=='string'||seen.has(r.seal)||!Number.isSafeInteger(r.minute)||!Number.isSafeInteger(r.at)||r.minute<last||r.at>minute||!Object.hasOwn(order,r.pressure)||typeof r.check?.success!=='boolean')continue;
  seen.add(r.seal);last=r.at;
  if(r.kind==='reading'){
   const b=clean.find(x=>x.sourceSeal===r.supportSeal);
   if(!b||used.has(r.supportSeal))continue;used.add(r.supportSeal);
   if(r.check.success&&b.strong&&currentDegree>=6&&['strong','exceptional'].includes(r.check.degree)&&adaptations.some(x=>x.sourceSeal===b.sourceSeal&&x.completedMinute>(lastAdverse??-1))){
    const proof={orientationSeal:b.sourceSeal,readingSeal:r.seal,completedMinute:r.at,sourceSeals:[...new Set([...currentSourceSeals,b.sourceSeal,r.seal])]};integrations.push(proof);raise(7,proof.sourceSeals,r.at);
   }
   const d=b.design;
   if(r.check.success&&b.strong&&['strong','exceptional'].includes(r.check.degree)&&d?.purpose==='innovation'&&currentDegree>=7){
    const prior=integrations.find(x=>x.orientationSeal===d.referenceSeal&&x.completedMinute>(lastAdverse??-1));
    if(prior){const proof={orientationSeal:b.sourceSeal,readingSeal:r.seal,referenceSeal:d.referenceSeal,designId:d.designId,completedMinute:r.at,sourceSeals:[...new Set([...prior.sourceSeals,b.sourceSeal,r.seal])]};innovations.push(proof);raise(8,proof.sourceSeals,r.at);}
   }else if(r.check.degree==='exceptional'&&b.degree==='exceptional'&&d?.purpose==='countertest'&&currentDegree>=8){
    const prior=innovations.find(x=>x.orientationSeal===d.referenceSeal&&x.designId===d.designId&&x.completedMinute>(lastAdverse??-1));
    if(prior){const proof={orientationSeal:b.sourceSeal,readingSeal:r.seal,referenceSeal:d.referenceSeal,designId:d.designId,completedMinute:r.at,sourceSeals:[...new Set([...prior.sourceSeals,b.sourceSeal,r.seal])]};peaks.push(proof);raise(9,proof.sourceSeals,r.at);}
   }
   continue;
  }
  if(r.at!==r.minute+ORIENTATION_MINUTES)continue;
  if(!r.check.success){lastAdverse=r.at;currentDegree=0;currentSourceSeals=[];clean=[];continue;}
  const b={sourceSeal:r.seal,pressure:r.pressure,phase:r.phase,strong:['strong','exceptional'].includes(r.check.degree),degree:r.check.degree,completedMinute:r.at,...(r.bearingDesign?{design:r.bearingDesign}:{})},prior=currentDegree;
  bearings.push(b);raise(2,[formation.seal,r.seal],r.at);raise(3,[formation.seal,r.seal],r.at);
  const varied=clean.find(x=>x.pressure!==b.pressure);if(varied)raise(4,[varied.sourceSeal,b.sourceSeal],r.at);
  const stable=b.strong&&clean.find(x=>x.strong&&x.pressure!==b.pressure);if(stable)raise(5,[stable.sourceSeal,b.sourceSeal],r.at);
  const harder=b.strong&&prior>=5&&clean.length&&clean.every(x=>order[x.pressure]<order[b.pressure]);
  const changed=b.strong&&prior>=5&&VALID_PHASES.includes(b.phase)&&clean.some(x=>x.strong&&order[x.pressure]<order[b.pressure])&&
   clean.some(x=>x.strong&&x.pressure===b.pressure&&VALID_PHASES.includes(x.phase))&&
   clean.every(x=>order[x.pressure]<=order[b.pressure]&&(x.pressure!==b.pressure||x.phase!==b.phase));
  if(harder||changed){
   const proof={sourceSeal:b.sourceSeal,completedMinute:r.at,sourceSeals:[...new Set([...currentSourceSeals,b.sourceSeal])],...(harder?{}:{alternative:'changed-maximum-disturbance'})};adaptations.push(proof);raise(6,proof.sourceSeals,r.at);
  }
  clean.push(b);
 }
 return [{scope:{stage:2,application:'local-anchor-bearing',siteId:SITE_ID,location:LOCATION},degree,name:['Not established','Awareness','Reliable basics','Repeatability','Applied fluency','Stabilised practice','Adaptation','Integrated control','Independent innovation','Peak mastery'][degree],sourceSeals,currentDegree,currentSourceSeals,completedMinute,lastAdverse,bearings,adaptations,integrations,innovations,peaks,noAdditionalNumericalBenefit:true,noVaultOrPortal:true}];
}
// Develop a personal bearing by transferring a genuinely used reference
// to another actual disturbance pattern, then test it in a third pattern.
// A planned or unused orientation alone earns neither advanced degree.
// The original short lifetime, matching pressure sample and cost still apply.
function bearingPlan(formation,orientations,readings,minute,snapshot,request){
 if(request===undefined)return null;
 if(!request||Object.keys(request).sort().join('|')!=='designId|purpose|referenceSeal'||
  typeof request.designId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(request.designId)||
  typeof request.referenceSeal!=='string'||!['innovation','countertest'].includes(request.purpose))return false;
 const h=anchorMastery(formation,orientations,readings,minute)[0],base=h?.bearings.find(x=>x.sourceSeal===request.referenceSeal);
 if(!h||!base||!VALID_PHASES.includes(base.phase)||base.phase===snapshot.phase||base.pressure!==risk(snapshot))return false;
 const clean=x=>x.completedMinute>(h.lastAdverse??-1);
 if(request.purpose==='innovation'){
  if(h.currentDegree<7||!h.integrations.some(x=>x.orientationSeal===base.sourceSeal&&clean(x))||h.innovations.some(x=>x.designId===request.designId))return false;
 }else{
  const prev=h.innovations.find(x=>x.orientationSeal===base.sourceSeal&&x.designId===request.designId&&clean(x)),original=h.bearings.find(x=>x.sourceSeal===prev?.referenceSeal);
  if(h.currentDegree<8||!prev||!original||original.phase===snapshot.phase)return false;
 }
 return {...request,method:'cross-disturbance-bearing',noExtendedLifetime:true,noHiddenRoute:true};
}
module.exports=Object.freeze({precisionComposition,readingMastery,comparisonPlan,comparisonObservation,anchorMastery,bearingPlan,SITE_ID,LOCATION,READ_MINUTES,STAMINA_COST,
 VALID_PHASES,OBSERVATIONS,digest,snapshot,risk,dc,observation,orientationDC,ORIENTATION_MINUTES,ORIENTATION_STAMINA,ORIENTATION_LIFETIME,ORIENTATION_BONUS});
