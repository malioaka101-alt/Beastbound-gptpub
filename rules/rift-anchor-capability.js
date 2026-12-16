'use strict';
// #189 P2: actual original local Anchor II axes, in milli-axis preparation
// units. Original exceptional integrated solution still completes all three
// axes, independent of aptitude. No new anchor, geometry or spatial route.
const Core=require('./core'),Law=require('./rift-shared-original-anchor-law'),Sense=require('./rift-shared-original-exterior-sense'),R=require('./capability-response');
const LIMIT=2000,empty=()=>Object.fromEntries(Law.AXES.map(k=>[k,0]));
function grow(axes,integrated,focus,check,score){
 if(!axes||Object.keys(axes).length!==3||Law.AXES.some(k=>!Number.isInteger(axes[k])||axes[k]<0||axes[k]>LIMIT)||
  typeof integrated!=='boolean'||!Law.FOCI.includes(focus))throw Error('Invalid candidate Anchor axes');
 if(!check||!Number.isInteger(check.roll)||check.roll<1||check.roll>20||!Number.isInteger(check.modifier)||!Number.isInteger(check.dc))
  throw Error('Invalid original Anchor check');
 const expected=Core.resolvedCheck(check.roll,check.modifier,check.dc);
 if(Object.keys(expected).some(k=>expected[k]!==check[k]))throw Error('Inconsistent original Anchor check');
 R.rate(R.R,score);
 const next={...axes},q=check.success?[0,600,850,1000][check.progress]:0;
 if(q)for(const k of focus==='integrated'?Law.AXES:[focus]){
  const left=LIMIT-next[k];
  const gain=check.degree==='exceptional'||left<=check.progress*200?left:
   Math.min(left,Math.max(1,R.correction(left,score,q,1000,1000)));
  next[k]+=gain;
 }
 const joined=integrated||check.success&&focus==='integrated';
 return {previous:{...axes},next,integrated:joined,
  formed:joined&&Law.AXES.every(k=>next[k]===LIMIT),
  earned:Law.gain(check.degree),score,unit:'milli-axis-preparation'};
}
function displayed(axes){return Object.fromEntries(Law.AXES.map(k=>[k,Math.floor(axes[k]/1000)]));}
function replay(s,work){
 const score=R.profile(s,'spatialBearing').score;
 if(!work||!Array.isArray(work.attempts)||work.attempts.length>500)
  throw Error('Invalid candidate Anchor evidence');
 let axes=empty(),integrated=false,last=work.originalObservation.worldMinute,strain=0,final=null;
 for(const row of work.attempts){
  const x=row.candidate;
  if(final?.formed||!x||!Number.isInteger(row.minute)||row.minute<last||
   !Number.isInteger(row.minutes)||row.minutes<15||row.minutes>480||row.minute+row.minutes>s.world.minutes||
   row.staminaSpent!==Law.staminaCost(row.minutes)||row.readingHash!==work.readingHash||
   row.siteId!==Sense.SITE_ID||x.snapshot?.worldSeed!==s.table.realm.worldSeed||
   x.snapshot?.day!==Math.floor(row.minute/1440)||x.check?.dc!==Law.dc(x.snapshot)||
   x.check?.roll!==row.roll||x.check?.degree!==row.degree||x.strainBefore!==strain)
   throw Error('Unverified candidate Anchor work');
  final=grow(axes,integrated,row.focus,x.check,score);
  const after=Law.strainAfter(strain,x.check.degree,x.check.success);
  if(JSON.stringify(final)!==JSON.stringify(x.response)||x.strainAfter!==after||row.gained!==final.earned)
   throw Error('Inconsistent candidate Anchor response');
  axes=final.next;integrated=final.integrated;last=row.minute+row.minutes;strain=after;
 }
 if(JSON.stringify(work.candidateAxes)!==JSON.stringify(axes)||
  JSON.stringify(work.axes)!==JSON.stringify(displayed(axes))||work.integrated!==integrated||
  !!work.completed!==!!final?.formed||(!work.completed&&(s.player.rift.anchorStrain||0)!==strain))
  throw Error('Candidate Anchor work differs from recorded correction');
 return {axes:displayed(axes),integrated,formed:!!final?.formed,last,strain,
  integrity:final?.formed?Law.integrity(work.attempts.at(-1).candidate.check.margin,strain):null};
}
module.exports=Object.freeze({empty,grow,displayed,replay});
