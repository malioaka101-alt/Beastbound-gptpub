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
 const seaRow=p.originalMeridianSea?.attempts.find(x=>completed(x,minute)&&x.source.formed===true&&x.source.stageAfter===4),
  sea=seaRow?{...seaRow.source.seaAfter,formationStability:seaRow.source.seaAfter.stability,profile:{flow:seaRow.source.energyAfter.flow}}:null;
 if(sea&&(gates.length!==108||seaRow.source.originalStageThreeGateHash!==gates.at(-1).sourceHash||sea.formedAtMinute!==seaRow.source.startMinute+seaRow.source.actualMinutes))throw Error('Actual historical Dantian Sea and complete Gate predecessor required');
 const webRow=webAt(p,minute),web=webRow?{formed:{integrationStability:webRow.source.stabilityBefore},connectedCoverage:webRow.source.formationCoverage}:null;
 if(web&&(!sea||webRow.source.originalStageFourSeaHash!==seaRow.seal||webRow.source.startMinute<sea.formedAtMinute||p.originalMeridianWeb.completedAtMinute!==webRow.source.startMinute+webRow.source.actualMinutes||!webRow.source.check?.success))throw Error('Actual historical connected Meridian Web and completed Sea required');
 const advanced=advancedAt(p,minute),forms={};let prior=webRow;
 for(const [i,row] of advanced.entries()){const q=row.source,key=['intent','physique','domain','constitution'][i];
  if(!prior||q.target!==6+i||q.originalEarlierStageHash!==prior.seal||q.startMinute<prior.source.startMinute+prior.source.actualMinutes||!q.check?.success)throw Error('Actual historical advanced Meridian predecessor required');
  forms[key]={formed:{quality:q.check.degree,formationStability:q.stabilityBefore}};prior=row;}
 const q=rec.foundationQuality,degree=awakening?.source.check.degree??null,
  relativePermille=gates.length>1?require('./meridian-structural-calibration').project({foundation:q,awakening:degree,gates,sea,web,...forms}).relativePermille:
   require('./meridian-early-capability').relative(q,degree,gates[0]?.quality??null);
 return {version:2,system:'meridian',earnedEarlyStructures:['foundation',...(awakening?['awakening']:[]),...gates.map(g=>'gate-'+g.number),...(sea?['dantian-sea']:[]),...(web?['meridian-web']:[]),...Object.keys(forms).map(k=>'meridian-'+k)],
  relativePermille,intermediateStages:require('./independent-meridian-intermediates').at(p,minute),earnedGates:gates.map(({number,band,quality})=>({number,band,quality})),
  sourceSeal:advanced.at(-1)?.seal??webRow?.seal??seaRow?.seal??gates.at(-1)?.sourceHash??awakening?.seal??foundation.seal,
  independentOfCurrentQi:true,notASecondWoundOrResourcePool:true};
}
function webAt(p,minute){return p.originalMeridianWeb?.sessions?.find(x=>completed(x,minute)&&x.source.origin==='autonomous-original-meridian-web-session-v1'&&x.source.formed===true&&x.source.stageAfter===5&&x.source.actionType==='integrate');}
function advancedAt(p,minute){return (p.originalMeridianAdvanced?.sessions||[]).filter(x=>completed(x,minute)&&x.source.origin==='original-independent-meridian-advanced-physical-session-v1'&&x.source.action==='form'&&x.source.formed===true&&x.source.stageAfter===x.source.target);}
function at(p,minute){
 const m=meridianAt(p,minute),a=require('./arcane-early-capability').historicalNpc(p,minute),
  b=require('./body-early-capability').historicalNpc(p,minute),s=require('./soul-early-capability').historicalNpc(p,minute),
  r=require('./rift-early-capability').historicalNpc(p,minute);
 return {...(m?{meridian:m}:{}),...(a?{arcane:a}:{}),...(s?{soul:s}:{}),...(b?{body:b}:{}),...(r?{rift:r}:{})};
}
module.exports=Object.freeze({completed,meridianAt,webAt,advancedAt,at});
