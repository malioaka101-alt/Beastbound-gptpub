'use strict';
// #189: original early Meridian owner replay. Private candidate preparation
// evidence only, not an alternative action engine or a new physiology owner.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function checked(check){
 if(!check||!Number.isInteger(check.roll)||check.roll<1||check.roll>20||
 !Number.isInteger(check.modifier)||!Number.isInteger(check.dc)||
 JSON.stringify(Core.resolvedCheck(check.roll,check.modifier,check.dc))!==
 JSON.stringify(Object.fromEntries(Object.keys(Core.resolvedCheck(check.roll,check.modifier,check.dc)).map(k=>[k,check[k]]))))
 throw Error('Inconsistent original Meridian check receipt');
}
function targetLength(target){if(target==='foundation')return 40;if(target==='awakening')return 72;throw Error('Unsupported early Meridian target');}
function replay(s,target,receipts){
 const length=targetLength(target),score=R.profile(s,'fineGate').score;
 if(!Array.isArray(receipts)||receipts.length>4096)throw Error('Invalid candidate Meridian preparation evidence');
 let next=0,last=-1;const methods=new Set();
 for(const row of receipts){
  const {source,seal}=row;
  if(!source||seal!==hash(source)||source.target!==target||!['breath','tissue','circulation'].includes(source.method)||
   !Number.isInteger(source.started)||source.started<last||source.started>s.world.minutes||
   !Number.isInteger(source.minutes)||source.minutes<15||source.minutes>480||
   source.staminaSpent!==Math.ceil(source.minutes/120))
   throw Error('Unverified original Meridian preparation receipt');
  require('./gm-contextual-dc').verifyPractice(source,target==='foundation'?12:13);
  checked(source.check);
  const response=R.earlyMeridian(next,length,source.check,score);
  if(JSON.stringify(response)!==JSON.stringify(source.response))throw Error('Inconsistent Meridian correction receipt');
  if(source.check.success)methods.add(source.method);
  next=response.next;last=source.started+source.minutes;
 }
 return {next,methods:[...methods],ready:next===length*1000};
}
function preparation(s,record,target){
 const rows=record.candidateSessions||[];
 const p=replay(s,target,rows);
 if(record.points!==p.next/1000)throw Error('Original Meridian preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,quality,started}){
 checked(check);
 if(!check.success)throw Error('Successful original rite required');
 const prep=preparation(s,record,target);
 if(!prep.ready||prep.methods.length<2)throw Error('Original Meridian preparation is incomplete');
 const source={target,check,quality,started,preparation:structuredClone(record.candidateSessions)};
 return {source,seal:hash(source)};
}
// First Gate source is the existing original gatePractice check and its
// accumulated correction, not a stage count. Unforced lower-Gate deviation
// never reduces progress under the original law (only Mild is possible).
function gateEvidence(s,receipts,foundationQuality,gateNumber=1){
 const score=R.profile(s,'fineGate').score;
 if(!Number.isInteger(gateNumber)||gateNumber<1||gateNumber>36)
  throw Error('Original supported Lower Meridian Gate index required');
 if(!Array.isArray(receipts)||receipts.length>4096)
  throw Error('Invalid first Gate evidence');
 let next=0,last=-1,opened=null;
 for(const row of receipts){
  const {source,seal}=row;
  if(opened||!source||seal!==hash(source)||source.gate!==gateNumber||
   !Number.isInteger(source.started)||source.started<last||source.started+source.minutes>s.world.minutes||
   !Number.isInteger(source.minutes)||source.minutes<15||source.minutes>480)
   throw Error('Unverified original first Gate receipt');
  checked(source.check);
  if(source.check.dc!==
   require('./meridian-shared-original-gates').gateSpec(gateNumber).actualDC)
   throw Error('Incorrect original individual Lower Gate check difficulty or transition threshold');
  const response=R.firstGate(next,source.check,score);
  if(JSON.stringify(source.response)!==JSON.stringify(response))
   throw Error('Inconsistent first Gate correction receipt');
  const expected=response.complete?{number:gateNumber,band:'Lower',
   quality:require('./meridian-shared-original-gates').gateQuality(source.check.degree,foundationQuality,false)}:null;
  if(JSON.stringify(source.opened)!==JSON.stringify(expected))
   throw Error('Inconsistent first Gate structural outcome');
  opened=expected;next=response.next;last=source.started+source.minutes;
 }
 return {next,opened,last};
}
function gateReceipt({gate=1,started,minutes,check,response,opened}){
 checked(check);
 if(!Number.isInteger(gate)||gate<1||gate>36)
  throw Error('Actual individual Lower Meridian Gate receipt required');
 const source={gate,started,minutes,check,response,opened};
 return {source,seal:hash(source)};
}
// Single immutable D14 calibration for both PC and NPC earned receipts.
function relative(foundation=null,awakening=null,gate=null){
 const scores={Perfect:1000,Firm:850,Sound:650},rites={exceptional:1000,strong:850,success:650},grades={Perfect:1000,Sound:850,Flawed:400};
 if((foundation!==null&&!Object.hasOwn(scores,foundation))||
  (awakening!==null&&(!foundation||!Object.hasOwn(rites,awakening)))||
  (gate!==null&&(!awakening||!Object.hasOwn(grades,gate))))throw Error('Original earned Meridian structural quality required');
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const base=[1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
 f=[2000,1250,1500,850,2000,2000,1300,1100,1200,950],
 a=[4000,1875,2500,650,5000,3000,1800,1300,1500,850],
 lower=[12000,3125,5000,500,20000,5000,2500,1600,2000,750];
 const q1=scores[foundation]||0,q2=rites[awakening]||0,fraction=Math.floor((grades[gate]||0)/36);
 return Object.fromEntries(keys.map((k,i)=>[k,base[i]+Math.trunc((f[i]-base[i])*q1/1000)+
  Math.trunc((a[i]-f[i])*q2/1000)+Math.trunc((lower[i]-a[i])*fraction/1000)]));
}
function permanent(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Meridian physiology required');
 require('./character').candidatePhenotype(s);
 const phys=s.table?.powerPhysiology?.meridian,stage=s.player.meridian.stage,rows=phys?.candidateRites||[];
 if(!Array.isArray(rows)||rows.length>2||!Number.isInteger(stage)||stage<0||stage>3||
   rows.length!==Math.min(stage,2))throw Error('Original earned early Meridian rites required');
 const expected=['foundation','awakening'];
 for(let i=0;i<rows.length;i++){
  const {source,seal}=rows[i];
  if(!source||seal!==hash(source)||source.target!==expected[i]||
   !Number.isInteger(source.started)||source.started>s.world.minutes)throw Error('Invalid original Meridian rite');
  checked(source.check);
  const p=replay(s,source.target,source.preparation);
  if(!source.check.success||!p.ready||p.methods.length<2)throw Error('Unverified earned Meridian anatomy');
  if(i===0&&(source.quality!==phys.foundationQuality||
    source.quality!==(source.check.degree==='exceptional'?'Perfect':source.check.degree==='strong'?'Firm':'Sound')))
   throw Error('Foundation structure quality conflicts with original rite');
  if(i===1&&(source.quality!==source.check.degree||phys.primaryMapped!==12))
   throw Error('Original twelve Primary Meridians required');
  const h=s.table.disciplineTraining?.meridian?.history?.find(x=>x.target===source.target);
  if(!h||h.quality!==source.check.degree)throw Error('Missing original Meridian history');
 }
 // Relative to this individual's unrefined body, not a generic adult
 // baseline in SI units. D14's reference ratios; quality scales increments,
 // not the person's whole body. No automatic health, energy or skill grant.
 const quality=rows.length?phys.foundationQuality:null,
 q2=rows.length===2?rows[1].source.quality:null;
 // One actual Gate, not all Lower Gates. Preserve the separate earlier
 // quality increments; D14 lower-band endpoint minus ideal Awakening.
 const gateRows=phys?.candidateFirstGate||[],
  g=gateEvidence(s,gateRows,phys?.foundationQuality),
  gates=s.player.meridian.gates||[],
  records=phys?.gateRecords||[],
  subsequent=phys?.candidateLowerGates||{};
 if(stage===3){
  if(gates.length<1||gates.length>36||records.length!==gates.length||!g.opened||
   JSON.stringify(gates[0])!==JSON.stringify(g.opened)||
   JSON.stringify({number:records[0].number,band:records[0].band,quality:records[0].quality})!==JSON.stringify(g.opened))
   throw Error('Original earned first Gate anatomy required');
 }else if(g.opened||gates.length||records.length)
  throw Error('First Gate anatomy conflicts with Meridian stage');
 if(!subsequent||typeof subsequent!=='object'||Array.isArray(subsequent)||
  Object.keys(subsequent).some(k=>!/^([2-9]|[12][0-9]|3[0-6])$/.test(k)||
    Number(k)>gates.length))
  throw Error('Candidate subsequent Lower Gate evidence cannot add phantom anatomy');
 let priorEnd=g.last;
 for(let number=2;number<=gates.length;number++){
  const rowsForGate=subsequent[number],
   recorded=gateEvidence(s,rowsForGate,phys.foundationQuality,number);
  if(!recorded.opened||
   !Number.isInteger(records[number-1]?.day)||
   records[number-1].day<1||
   records[number-1].day>require('../engine').day(s)||
   JSON.stringify(gates[number-1])!==JSON.stringify(recorded.opened)||
   JSON.stringify({number:records[number-1].number,
    band:records[number-1].band,quality:records[number-1].quality})!==
    JSON.stringify(recorded.opened)||
   rowsForGate[0].source.started<priorEnd)
   throw Error('Unverified original subsequent ordered Lower Gate anatomical completion');
  priorEnd=recorded.last;
 }
 const next=gates.length+1;
 if(subsequent[next]!==undefined){
  const unfinished=gateEvidence(s,subsequent[next],phys.foundationQuality,next);
  if(unfinished.opened)throw Error('Unapplied earned Lower Gate would contradict original anatomy');
  if(s.table.meridianGateTraining?.gate!==next||
   s.table.meridianGateTraining?.candidatePreparation!==unfinished.next)
   throw Error('Current unfinished Lower Gate preparation differs from signed original work');
 }
 if(stage!==3&&Object.keys(subsequent).length)
  throw Error('Candidate Lower Gate evidence requires the actually awakened stage');
 // D14's earlier first-Gate response is a physiological envelope only;
 // no extra N/J or peak strength is manufactured from 2–36 Gate count.
 const relativePermille=relative(quality,q2,stage===3?g.opened.quality:null);
 return {version:2,system:'meridian',earnedEarlyStructures:rows.map(r=>r.source.target),
  relativePermille,absoluteMeasurements:null,earnedGates:stage===3?structuredClone(gates):[],
  independentOfCurrentQi:true,notASecondWoundOrResourcePool:true};
}
module.exports=Object.freeze({preparation,recordPractice,rite,permanent,gateEvidence,gateReceipt,relative});
