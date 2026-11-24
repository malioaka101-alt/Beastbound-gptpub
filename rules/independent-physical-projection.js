'use strict';
// Pure historical projection from independently replayed original source
// journals. Caller must verify original actor/owner records. No rank
// multiplier, new physiology, borrowed player record or mixed stacking.
const completed=(row,minute)=>row&&Number.isSafeInteger(row.source.startMinute)&&
 Number.isSafeInteger(row.source.actualMinutes)&&row.source.startMinute+row.source.actualMinutes<=minute;
function meridianAt(p,minute){
 const rec=p.meridianTraining,foundation=rec?.sessions?.find(x=>completed(x,minute)&&x.source.outcome==='breakthrough');
 if(!foundation)return null;
 const awakening=p.originalMeridianLadder?.awakening?.sessions?.find(x=>completed(x,minute)&&x.source.outcome==='breakthrough'),
  gates=(p.originalMeridianGates?.gates||[]).filter(g=>p.originalMeridianGates.sessions.some(x=>x.seal===g.sourceHash&&completed(x,minute)));
 if(gates.length&&!awakening)throw Error('Original historical Awakening required before Gates');
 const q=rec.foundationQuality,degree=awakening?.source.check.degree??null,
  relativePermille=gates.length>1?require('./meridian-structural-calibration').project({foundation:q,awakening:degree,gates}).relativePermille:
   require('./meridian-early-capability').relative(q,degree,gates[0]?.quality??null);
 return {version:2,system:'meridian',earnedEarlyStructures:['foundation',...(awakening?['awakening']:[]),...gates.map(g=>'gate-'+g.number)],
  relativePermille,earnedGates:gates.map(({number,band,quality})=>({number,band,quality})),
  sourceSeal:gates.at(-1)?.sourceHash??awakening?.seal??foundation.seal,
  independentOfCurrentQi:true,notASecondWoundOrResourcePool:true};
}
function at(p,minute){
 const m=meridianAt(p,minute),a=require('./arcane-early-capability').historicalNpc(p,minute),
  b=require('./body-early-capability').historicalNpc(p,minute),s=require('./soul-early-capability').historicalNpc(p,minute),
  r=require('./rift-early-capability').historicalNpc(p,minute);
 return {...(m?{meridian:m}:{}),...(a?{arcane:a}:{}),...(s?{soul:s}:{}),...(b?{body:b}:{}),...(r?{rift:r}:{})};
}
module.exports=Object.freeze({completed,meridianAt,at});
