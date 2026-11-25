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
function replay(s,target,receipts,limit=s.world.minutes){
 const length=targetLength(target),score=R.profile(s,'fineGate').score;
 if(!Array.isArray(receipts)||receipts.length>4096)throw Error('Invalid candidate Meridian preparation evidence');
 let next=0,last=-1;const methods=new Set();
 for(const row of receipts){
  const {source,seal}=row;
  if(!source||seal!==hash(source)||source.target!==target||!['breath','tissue','circulation'].includes(source.method)||
   !Number.isInteger(source.started)||source.started<last||source.started<0||source.started+source.minutes>limit||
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
 return {next,methods:[...methods],ready:next===length*1000,last};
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
 if(!Number.isInteger(gateNumber)||gateNumber<1||gateNumber>108)
  throw Error('Original supported Meridian Gate index 1–108 required');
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
  const Gates=require('./meridian-shared-original-gates'),
   spec=Gates.gateSpec(gateNumber),
   response=gateNumber<=36?R.firstGate(next,source.check,score):
    R.bandGate(next,source.check,score,spec.points);
  if(JSON.stringify(source.response)!==JSON.stringify(response))
   throw Error('Inconsistent original individual Gate correction receipt');
  const expected=response.complete?{number:gateNumber,band:spec.band,
   quality:Gates.gateQuality(source.check.degree,foundationQuality,false)}:null;
  if(JSON.stringify(source.opened)!==JSON.stringify(expected))
   throw Error('Inconsistent original Gate structural outcome');
  if(gateNumber>36){
   const pressure=source.pressure;
   if(!pressure||typeof pressure!=='object'||Array.isArray(pressure)||
    Object.keys(pressure).sort().join('|')!==
      'conAtTime|mitigation|postPreparation|severity')
    throw Error('Every Middle/High original pressure attempt requires its own signed clinical/pressure outcome');
   let severity=null;
   if(source.check.degree==='severe failure'){
    checked(pressure.mitigation);
    if(!Number.isInteger(pressure.conAtTime)||pressure.conAtTime<1||
     pressure.conAtTime>30||pressure.mitigation.dc!==15||
     pressure.mitigation.modifier!==
      Math.floor((pressure.conAtTime-10)/2))
     throw Error('Original Qi-pressure resistance must be an actual, individually resolved Constitution check');
    const base=spec.band==='Middle'?1:2,
     score=Math.max(0,base-(pressure.mitigation.success?1:0));
    severity=['Mild','Moderate','Severe'][score];
    if(!s.table?.powerPhysiology?.meridian?.deviationHistory?.some(x=>
     x.gate===gateNumber&&
     x.day===1+Math.floor(source.started/1440)&&
     x.severity===severity))
     throw Error('Actual recorded Meridian deviation must survive subsequent Gate source replay');
   }else if(pressure.mitigation!==null||pressure.conAtTime!==null)
    throw Error('A Meridian band cannot invent a second Qi-pressure check without severe original failure');
   if(pressure.severity!==severity||
    pressure.postPreparation!==
      (severity==='Severe'?Math.floor(response.next*75/100):response.next))
    throw Error('Original Middle/High pressure mitigation or lost preparation was altered');
   next=pressure.postPreparation;
  }else{
   if(source.pressure!==undefined)
    throw Error('Earlier original Lower-Gate receipts do not require a forged higher-band pressure reaction');
   next=response.next;
  }
  opened=expected;last=source.started+source.minutes;
 }
 return {next,opened,last};
}
function gateReceipt({gate=1,started,minutes,check,response,opened,pressure}){
 checked(check);
 if(!Number.isInteger(gate)||gate<1||gate>108)
  throw Error('Actual individual original Meridian Gate 1–108 receipt required');
 if((gate<=36&&pressure!==undefined)||(gate>36&&pressure===undefined))
  throw Error('The original band-specific Qi pressure receipt must match the actual Gate');
 const source={gate,started,minutes,check,response,opened,
  ...(gate>36?{pressure:structuredClone(pressure)}:{})};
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
 if(!Array.isArray(rows)||rows.length>2||!Number.isInteger(stage)||stage<0||stage>9||
   rows.length!==Math.min(stage,2))throw Error('Original earned early Meridian rites required');
 const expected=['foundation','awakening'];let riteEnd=0;
 for(let i=0;i<rows.length;i++){
  const {source,seal}=rows[i];
  if(!source||seal!==hash(source)||source.target!==expected[i]||
   !Number.isInteger(source.started)||source.started<riteEnd||source.started+180>s.world.minutes)throw Error('Invalid original Meridian rite');
  checked(source.check);
  const p=replay(s,source.target,source.preparation,source.started);
  if(!source.check.success||!p.ready||p.methods.length<2||source.preparation[0].source.started<riteEnd)throw Error('Unverified earned Meridian anatomy');
  if(i===0&&(source.quality!==phys.foundationQuality||
    source.quality!==(source.check.degree==='exceptional'?'Perfect':source.check.degree==='strong'?'Firm':'Sound')))
   throw Error('Foundation structure quality conflicts with original rite');
  if(i===1&&(source.quality!==source.check.degree||phys.primaryMapped!==12))
   throw Error('Original twelve Primary Meridians required');
  const h=s.table.disciplineTraining?.meridian?.history?.find(x=>x.target===source.target);
  if(!h||h.quality!==source.check.degree)throw Error('Missing original Meridian history');
  riteEnd=source.started+180;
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
  subsequent=phys?.candidateLowerGates||{},
  bandWork=phys?.candidateBandGates||{},
  getRows=number=>number<=36?subsequent[number]:bandWork[number];
 if(gateRows.length&&(!rows[1]||gateRows[0].source.started<riteEnd))throw Error('Original Gate work requires completed Awakening');
 if(stage>=3){
  if(gates.length<1||gates.length>108||records.length!==gates.length||!g.opened||
   JSON.stringify(gates[0])!==JSON.stringify(g.opened)||
   JSON.stringify({number:records[0].number,band:records[0].band,quality:records[0].quality})!==JSON.stringify(g.opened))
   throw Error('Original earned first Gate anatomy required');
 }else if(g.opened||gates.length||records.length)
  throw Error('First Gate anatomy conflicts with Meridian stage');
 const acceptable=(map,min,max)=>map&&typeof map==='object'&&!Array.isArray(map)&&
  Object.keys(map).every(k=>/^[1-9][0-9]*$/.test(k)&&
   Number(k)>=min&&Number(k)<=max&&Number(k)<=gates.length+1&&
   Array.isArray(map[k]));
 if(!acceptable(subsequent,2,36)||!acceptable(bandWork,37,108))
  throw Error('Candidate Lower/Middle/High Gate evidence cannot add phantom or future anatomy');
 let priorEnd=g.last;
 for(let number=2;number<=gates.length;number++){
  const rowsForGate=getRows(number),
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
   throw Error('Unverified original subsequent ordered Meridian Gate anatomical completion');
  priorEnd=recorded.last;
 }
 const next=gates.length+1;
 if(next<=108&&getRows(next)!==undefined){
  const rowsForGate=getRows(next),
   unfinished=gateEvidence(s,rowsForGate,phys.foundationQuality,next);
  if(unfinished.opened||rowsForGate[0].source.started<priorEnd)
   throw Error('Unapplied original Gate outcome or out-of-order in-progress source');
  if(s.table.meridianGateTraining?.gate!==next||
   s.table.meridianGateTraining?.candidatePreparation!==unfinished.next)
   throw Error('Current unfinished Meridian Gate preparation differs from signed original work');
 }
 if(stage<3&&(Object.keys(subsequent).length||Object.keys(bandWork).length))
  throw Error('Candidate later Gate evidence requires actually awakened Meridian anatomy');
 // D14's genuine first-Gate bodily reference remains the existing
 // source-backed early physiology envelope; later quality and opened
 // Middle/High Gates affect Qi flow/capacity through their own ORIGINAL
 // rules, never an unearned universal Newton multiplier.
 const relativePermille=relative(quality,q2,stage>=3?g.opened.quality:null),
  sea=(stage>=4||s.table?.meridianSeaFormation)?
   require('./meridian-sea-capability').verify(s,{gates,gateFinishedMinute:priorEnd}):null,
  web=require('./meridian-web-capability').verify(s,sea),
  intent=require('./meridian-intent-capability').verify(s,web),
  physique=require('./meridian-physique-capability').verify(s,web,intent),
  domain=require('./meridian-domain-capability').verify(s,web,physique),
  constitution=require('./meridian-constitution-capability').verify(s,web,domain),
  seaReference=sea?require('./meridian-sea-capability').structuralReference(quality,q2,gates,sea):null,
  webReference=web?.formed?require('./meridian-web-capability').structuralReference(seaReference,web):seaReference,
  intentReference=intent?.formed?require('./meridian-intent-capability').structuralReference(webReference,intent):webReference,
  physiqueReference=physique?.formed?require('./meridian-physique-capability').structuralReference(intentReference,physique):intentReference,
  intrinsicReference=stage>=3&&gates.length>1?require('./meridian-structural-calibration').project({foundation:quality,awakening:q2,gates,sea,web,intent,physique,domain,constitution}):null;
 const result={version:2,system:'meridian',earnedEarlyStructures:rows.map(r=>r.source.target),
  relativePermille,absoluteMeasurements:null,earnedGates:stage>=3?structuredClone(gates):[],
  ...(intrinsicReference?{candidateIntrinsicReference:intrinsicReference}:{}),
  ...(sea?{earnedSea:sea,modelledAdvancedStructuralReference:domain?.formed?
   require('./meridian-domain-capability').structuralReference(physiqueReference,domain):physiqueReference,
   advancedPhysicalCalibrationPending:true}:{}),
  ...(web?{earnedWeb:web}:{}),
  ...(intent?{earnedIntent:intent}:{}),
  ...(physique?{earnedPhysique:physique}:{}),
  ...(domain?{earnedDomain:domain}:{}),
  ...(constitution?{earnedConstitution:constitution}:{}),
  independentOfCurrentQi:true,notASecondWoundOrResourcePool:true};
 if(s.table?.meridianStructuralCirculation!==undefined)require('./meridian-player-circulation').verify(s,result);
 return result;
}
module.exports=Object.freeze({preparation,recordPractice,rite,permanent,gateEvidence,gateReceipt,relative});
