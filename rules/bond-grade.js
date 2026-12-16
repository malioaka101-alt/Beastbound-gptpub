'use strict';
// An actual field exam can reveal a numeric individual Grade only if an
// independent Grade calibration was already established in the beast's
// sealed world record. Rarity is NOT mapped to numerical Grade.
const E=require('../engine.js'),C=require('./core'),BD=require('./bonds'),Agency=require('./beast-agency');
const MINUTES=120,COOLDOWN=6*1440,PRICE=1;
const Crypto=require('node:crypto'),CALIBRATION='witnessed-individual-capability-calibration-v1';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Standardised demonstrated capability units, not rarity, level or potential.
// Each test measures sustainable effective performance against a common baseline.
// Grade doubles in capability units at each band; the strongest two domains
// establish the effective tier, so one isolated talent does not set whole Grade.
const DOMAINS=['force','durability','mobility','nativeOutput','control'];
function measuredGrade(readings){
 if(!readings||Object.keys(readings).length!==DOMAINS.length||
  !DOMAINS.every(k=>Number.isFinite(readings[k])&&readings[k]>=0&&readings[k]<=1000000))
  throw Error('Five actual standardised capability readings required');
 const values=DOMAINS.map(k=>readings[k]).sort((a,b)=>b-a);
 return Math.min(9,Math.max(1,1+Math.floor(Math.log2(Math.max(1,(values[0]+values[1])/2)))));
}
function verifyCalibration(s,b,x){
 const q=x.measurement,w=q?.witness,d=w?.details;
 if(!q||x.seal!==hash(q)||q.beastId!==b.id||q.species!==b.species||
  q.form!==b.evolutionStage||q.minute!==x.worldMinute||
  q.lifeHash!==(b.sapientLife||b.individualLife)?.sourceHash||
  !q.lifeHash||!['crossing','academy'].includes(q.site)||
  w?.type!=='story'||w.time!==E.clock({world:{minutes:q.minute}})||
  w.day!==Math.floor(q.minute/1440)+1||d?.origin!==CALIBRATION||
  d.beastId!==b.id||d.actorId!==q.actorId||d.site!==q.site||
  d.voluntaryMeasuredTestsCompleted!==true||d.nonInvasive!==true||
  typeof d.examiner!=='string'||d.examiner.trim().length<3||
  !DOMAINS.every(k=>typeof d.evidence?.[k]==='string'&&d.evidence[k].trim().length>=20)||
  !q.humanChoice?.accepted||q.beastChoice?.outcome!=='accepted')return false;
 try{return x.grade===measuredGrade(d.readings);}catch{return false;}
}
// GM-only completion of a real witnessed assay. No caller-selected Grade.
// The witness describes measured performance, not an inferred species profile.
function calibrateIndependent(s,{actorId,beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex))throw Error('Exact individuals and actual measurement witness required');
 const ready=require('./independent-original-beast-grade-preflight').calibrationSiteReadiness(s,{actorId,beastId});
 const b=s.beasts?.[beastId],p=require('../world/simulation').peek(s)?.emergentPeople?.people?.[actorId.slice(9)];
 const w=structuredClone(s.log?.[witnessIndex]),d=w?.details,minute=s.world.minutes;
 if(!ready.calibrationSiteEligible||!p||!b?.sapientLife||b.gradeCalibration?.origin===CALIBRATION||
  d?.origin!==CALIBRATION||d.actorId!==actorId||d.beastId!==beastId||d.site!==ready.site||
  d.voluntaryMeasuredTestsCompleted!==true||d.nonInvasive!==true||
  w.type!=='story'||w.day!==Math.floor(minute/1440)+1||w.time!==E.clock(s)||
  typeof d.examiner!=='string'||d.examiner.trim().length<3||
  !DOMAINS.every(k=>typeof d.evidence?.[k]==='string'&&d.evidence[k].trim().length>=20))
  throw Error('Actual facility, fresh witnessed measured performance and safe voluntary assay required');
 const grade=measuredGrade(d.readings);
 const q={beastId,actorId,species:b.species,form:b.evolutionStage,minute,site:ready.site,
  lifeHash:b.sapientLife.sourceHash,witness:w};
 q.humanChoice=require('./independent-sapient-arrangements').humanChoice(p,hash(w));
 q.beastChoice=q.humanChoice.accepted?require('./beast-social-arrangements').sapientChoice(b.sapientLife,Agency.profile(s,b).disposition):null;
 if(!q.humanChoice.accepted||q.beastChoice?.outcome!=='accepted')return {calibrated:false,declined:true,privateToGM:true};
 const x={origin:CALIBRATION,grade,worldMinute:minute,species:b.species,evolutionStage:b.evolutionStage,
  individualGrade:b.individualGrade,source:'Accredited witnessed five-domain individual capability assay',measurement:q,seal:hash(q)};
 if(!verifyCalibration(s,b,x))throw Error('Invalid measured individual calibration');
 b.gradeCalibration=x;
 return {calibrated:true,privateToGM:true,notFormalCertification:true};
}
function gradeReference(s,b){
 const x=b.gradeCalibration;
 if(!x||!Number.isInteger(x.grade)||x.grade<1||x.grade>9||
    !Number.isInteger(x.worldMinute)||x.worldMinute<0||x.worldMinute>s.world.minutes||
    typeof x.source!=='string'||x.source.trim().length<18||
    x.species!==b.species||x.evolutionStage!==b.evolutionStage||
    x.individualGrade!==b.individualGrade)
  throw Error('A pre-established independent numeric Grade calibration for this individual and current form is required');
 if(x.origin===CALIBRATION){if(!verifyCalibration(s,b,x))throw Error('Invalid measured individual Grade calibration');}
 else if(b.sapientLife||s.mechanicsVersion===2)
  throw Error('Independent sapient numeric Grade requires a verified original individual measurement and accredited rubric; a typed calibration is not source proof');
 return x;
}
function examSpec(grade,wis,rank){
 C.int(grade,'original individual numeric Grade',1,9);
 C.int(wis,'earned Wisdom',1,30);C.int(rank,'earned Beastcraft',0,5);
 return {dc:12+2*grade,modifier:Math.floor((wis-10)/2)+2*rank,
  feeTalons:PRICE,feeScales:100,minutes:MINUTES,cooldownMinutes:COOLDOWN};
}
function assessment(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>k!=='beastId'))
  throw Error('Only the beastId may be given; Grade, result, assessor and rolls are not caller-selected');
 const id=p.beastId,b=s.beasts?.[id];
 if(typeof id!=='string'||!b)throw Error('Unknown individual beast for Grade examination');
 const bond=BD.fromSave(s,id);
 if(s.battle)throw Error('Grade examination is not available during combat');
 if(!['crossing','academy'].includes(s.world.location))
  throw Error('A recognised examination facility is required for a Grade evaluation');
 if(s.encounter?.beastId!==id&&!s.player.partnerIds?.includes(id)||
    b.away===true||(b.location&&b.location!==s.world.location))
  throw Error('Individual beast must be physically present for its Grade examination');
 if(!Number.isInteger(b.sapience)||b.sapience!==bond.sapience||b.sapience>=2)
  throw Error('Protected and sapient beings need independent guardian or informed examination consent');
 if(bond.fractured||bond.willingness<30||
    /hostile|agitated|terrified|panicked|fearful/i.test(String(b.mood||''))||
    ['captured','forced','coerced'].includes(String(b.relationship||'').toLowerCase()))
  throw Error('The beast must be freely cooperative and calm for a noninvasive Grade examination');
 if(!Agency.evaluate(s,b,bond,'grade_exam').possible)
  throw Error('The beast independently declines examination or needs welfare care first');
 const calibration=gradeReference(s,b);
 const existing=b.contractGradeAssessment;
 if(existing&&existing.origin!=='source-paid-independent-original-numeric-beast-grade-exam-v1'&&existing.grade===calibration.grade&&
    existing.species===b.species&&existing.evolutionStage===b.evolutionStage&&
    existing.individualGrade===b.individualGrade)
  throw Error('This individual already has a current numeric Grade assessment');
 const last=b.gradeExamLastMinute;
 if(last!==undefined){
  C.int(last,'last Grade examination minute',0);
  if(s.world.minutes-last<COOLDOWN)throw Error('A failed Grade evaluation cannot be repeated until another sixday');
 }
 if(!Number.isFinite(s.player.coins)||s.player.coins<PRICE)
  throw Error('One Talon in examination materials is required');
 const rank=C.int(s.player.skills?.beastcraft?.rank??0,'recorded Beastcraft rank',0,5);
 const wis=C.int(s.player.attributes?.wis,'recorded Wisdom',1,30);
 const {modifier,dc}=examSpec(calibration.grade,wis,rank);
 s.player.coins=Number((s.player.coins-PRICE).toFixed(2));
 const checkedAtMinute=s.world.minutes;
 const check=C.check(s,{modifier,dc,label:'Individual beast Grade examination'});
 Agency.remember(s,b);
 b.gradeExamLastMinute=checkedAtMinute;
 E.advance(s,MINUTES);
 b.gradeExaminations||=[];
 const result={worldMinute:s.world.minutes,facility:s.world.location,
  outcome:check.success?'verified':'inconclusive',check:{roll:check.roll,dc:check.dc,degree:check.degree}};
 b.gradeExaminations.push(result);
 b.gradeExaminations=b.gradeExaminations.slice(-20);
 if(!check.success){
  C.event(s,'beast','The examination is inconclusive; no individual numeric Grade can be certified.',{beastId:id});
  return {completed:true,verified:false,grade:null,check,feeTalons:PRICE,minutes:MINUTES};
 }
 const grade=calibration.grade,source='Individual Grade '+grade+
  ' verified at '+s.world.location+' after d20 '+check.roll+' vs DC '+dc+
  ', against prior independent calibration: '+calibration.source.trim().slice(0,120);
 b.contractGradeAssessment={grade,species:b.species,evolutionStage:b.evolutionStage,
  individualGrade:b.individualGrade,worldMinute:s.world.minutes,source,
  origin:'observed-independent-grade-exam',facility:s.world.location,
  calibrationMinute:calibration.worldMinute,examCheck:{roll:check.roll,dc}};
 C.event(s,'beast','The completed examination confirms an individual numeric Grade '+grade+' for '+b.name+'.',
  {beastId:id,grade,source});
 return {completed:true,verified:true,grade,check,feeTalons:PRICE,minutes:MINUTES,
  source,notSpeciesRarity:true};
}
function status(s,p={}){
 if(typeof p.beastId!=='string'||!s.beasts?.[p.beastId])
  throw Error('Unknown individual beast for Grade status');
 const b=s.beasts[p.beastId],a=b.contractGradeAssessment,
  privatelyExamined='source-paid-independent-original-numeric-beast-grade-exam-v1',
  knownAttempts=(b.gradeExaminations||[]).filter(x=>x.origin!==privatelyExamined).length;
 if(!a||a.origin===privatelyExamined)return {assessed:false,examAttempts:knownAttempts};
 const current=a.species===b.species&&a.evolutionStage===b.evolutionStage&&
  a.individualGrade===b.individualGrade;
 return {assessed:current,grade:current?a.grade:null,
  source:current?a.source:null,examAttempts:knownAttempts};
}
module.exports={measuredGrade,calibrateIndependent,verifyCalibration,CALIBRATION,assessment,status,examSpec,gradeReference};
