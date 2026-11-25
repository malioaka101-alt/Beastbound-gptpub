'use strict';
// Candidate Stage VI receipts; the existing living-intent action owner
// still resolves the real practice, embodiment, expenditure and time.
const C=require('./core'),E=require('../engine'),Web=require('./meridian-web-capability'),
 R=require('./capability-response'),Law=require('./meridian-shared-original-advanced'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=(x,a=12,b=850)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b,
 need=(x,m)=>{if(!x)throw Error('Original candidate Living Intent '+m);};
const SOURCE='earned-living-meridian-intent-v1',OBSERVE='witnessed-individual-meridian-intent-form-v1',
 PRACTICE='witnessed-individual-intent-repetition-v1',EMBODY='witnessed-living-intent-automatic-response-v1',
 keys=['name','movement','principle','automaticSignal','limit','interference'];
function profile(s,web){
 const q=require('./meridian-shared-original-sea').qualities(s.player.meridian.gates);
 const ordinary=require('./build').meridianProfile(6,{meridians:12,gatesP:q.perfect,gatesS:q.sound,gatesF:q.flawed,seaRings:1,
  extraordinary:web.formed.extraordinary,webComplete:true,intentDepth:1});
 return s.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=7?
  require('./meridian-shared-original-sea').containmentFor(s,'player',ordinary):ordinary;
}
function root(s,web,routeId,minute){
 return Web.routeProof(s,web,routeId,minute);
}
function formProof(s,web,x){
 const d=x.witness?.details;
 need(x&&x.noNewTechnique===true&&x.routeSourceHash===x.candidateRoot?.mapSeal&&
  eq(x.candidateRoot,root(s,web,x.routeId,x.createdMinute))&&
  Web.witness(s,x.witness,OBSERVE,x.createdMinute,d?.location)&&x.witnessHash===hash(x.witness)&&
  d.intentId===x.id&&d.routeId===x.routeId&&d.webFormationSeal===x.candidateRoot.webFormationSeal&&
  d.intentForm&&eq(Object.fromEntries(keys.map(k=>[k,d.intentForm[k]])),Object.fromEntries(keys.map(k=>[k,x[k]])))&&
  prose(d.observedResponse,20,800)&&prose(d.trainingOrigin,20,800)&&
  d.noAutomaticMindDamageOrTechnique===true,'mapped movement must bind actual witnessed connected route and voluntary individual response');
 return true;
}
function validateCheck(s,a,f,web,kind){
 const b=a.candidate,d=a.witness?.details,minute=a.minute;
 need(b&&a.id===f.id&&a.routeId===f.source.routeId&&int(minute,f.source.createdMinute,s.world.minutes)&&
  int(a.minutes,kind==='practice'?15:30,480)&&minute+a.minutes<=s.world.minutes&&
  eq(b.root,root(s,web,a.routeId,minute))&&b.formSeal===f.seal&&
  Web.witness(s,a.witness,kind==='practice'?PRACTICE:EMBODY,minute,b.location)&&
  a.witnessHash===hash(a.witness)&&d.intentId===a.id&&d.routeId===a.routeId&&d.formSeal===f.seal&&
  d.noAutomaticMindDamageOrTechnique===true&&int(b.stabilityBefore,55,100),'actual individual practice witness, historical route or stability differs');
 if(kind==='practice')need(prose(d.bodilyFeedback,20,800)&&prose(d.voluntaryAction,20,800),'physical feedback required');
 else need(['responseWithoutPrompt','controllableStop','pressureCountertest'].every(k=>prose(d[k],24,800))&&
  d.noUnboundedAutomaticAction===true,'automatic response, pressure limits and voluntary interruption required');
 const route=s.table.powerPhysiology.meridian.advancedNetwork.routes[a.routeId],
  law=Law.law(6,{kind,load:route.source.load,stability:b.stabilityBefore,minutes:a.minutes}),
  loss=kind==='practice'&&a.check?.degree==='severe failure'?law.severePracticeStabilityLoss:0,
  check=Web.check(s,{...a,startedMinute:minute},law,Math.floor((b.wisdom-10)/2)+2*b.rank+law.stabilityModifier,
   law.qiSpent,law.staminaSpent,loss);
 return {check,loss};
}
function verify(s,web){
 const stage=s.player.meridian.stage,net=s.table?.powerPhysiology?.meridian?.advancedNetwork,
 forms=net?.intentForms,tests=net?.intentTests;
 if(!forms&&!tests){need(stage<6,'embodiment proof missing');return null;}
 need(web?.formed&&stage>=5&&stage<=9&&forms&&typeof forms==='object'&&!Array.isArray(forms)&&
  Object.keys(forms).length<=100&&Array.isArray(tests)&&tests.length<=4096,'actual Stage V origin and intent history required');
 const score=R.profile(s,'fineGate').score,used=new Set(),intervals=[];
 let formed=null;
 for(const [id,f] of Object.entries(forms)){
  const x=f?.source;
  need(f?.origin===SOURCE&&x?.origin===SOURCE&&f.seal===hash(x)&&f.id===id&&x.id===id&&
   /^[a-z][a-z0-9_-]{2,75}$/.test(id)&&int(x.createdMinute,web.formed.completedMinute,s.world.minutes)&&
   keys.every(k=>prose(x[k],k==='name'?3:12,k==='name'?140:850))&&
   Array.isArray(f.practices)&&f.practices.length<=4096,'individual form source differs');
  formProof(s,web,x);need(!used.has(x.witnessHash),'duplicate form witness');used.add(x.witnessHash);
  let points=0,last=x.createdMinute;
  for(const rec of f.practices){
   const a=rec?.source;
   need(rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&a.minute>=last&&points<6000&&
    !used.has(a.witnessHash),'practice sequence or witness reuse differs');
   const {check,loss}=validateCheck(s,a,f,web,'practice'),delta=Web.response(points,6,check,score);
   need(a.candidate.score===score&&eq(a.candidate.response,delta)&&a.earned===delta.correction/1000&&
    a.total===delta.next/1000&&a.stabilityLost===loss,'actual potential correction or pressure differs');
   if(loss){
    need(s.table.powerPhysiology.meridian.deviationHistory?.some(x=>x.origin===SOURCE&&x.intentId===id&&
     x.minute===a.minute&&x.stabilityLoss===loss&&x.receiptHash===rec.seal),'actual intent deviation missing');
   }
   points=delta.next;last=a.minute+a.minutes;intervals.push([a.minute,last]);used.add(a.witnessHash);
  }
  need(f.points===points/1000,'stored intent preparation differs');
 }
 let lastTest=web.formed.completedMinute;
 for(const rec of tests){
  const a=rec?.source,f=forms[a?.id];
  need(!formed&&rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&f&&
   a.kind==='living-intent-embodiment-check'&&a.minute>=lastTest&&!used.has(a.witnessHash)&&
   a.pointsAtAttempt===6&&f.practices.filter(x=>x.source.minute+x.source.minutes<=a.minute).at(-1)?.source.total===6,
   'embodiment requires earned completed prior practice');
  const {check}=validateCheck(s,a,f,web,'form');
  need(a.formed===check.success,'actual embodiment check differs');
  if(check.success){
   const p=profile(s,web),b=a.candidate,c=a.capacity;
   need(c&&int(c.oldMax,b.qiBefore,100000)&&eq(c,{oldQi:b.qiBefore,newQi:b.qiAfter,oldMax:c.oldMax,
    newMax:Math.max(c.oldMax,p.qi),flow:p.flow,recovery:p.recovery}),'actual capacity or reserve conservation differs');
   formed={sourceSeal:rec.seal,completedMinute:a.minute+a.minutes,profile:p,intentId:f.id,formSeal:f.seal,
    routeId:f.source.routeId,routeRoot:b.root,depth:1,formationStability:b.stabilityBefore,quality:check.degree,
    noAutomaticCombatAction:true,voluntaryStopEstablished:true};
  }else need(a.capacity===null,'failed embodiment cannot grant capacity');
  lastTest=a.minute+a.minutes;intervals.push([a.minute,lastTest]);used.add(a.witnessHash);
 }
 // Separate anatomy and intent work cannot be booked into the same time.
 for(const r of Object.values(net.routes))for(const z of [...r.attempts,...r.care])intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const z of net.integrationAttempts)intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const key of ['meridianWebSustainedPractice','meridianWebAlternatePractice'])for(const z of s.table[key]?.attempts||[])intervals.push([z.source.startedMinute,z.source.finishedMinute]);
 intervals.sort((a,b)=>a[0]-b[0]);let end=-1;
 for(const [start,finish] of intervals){need(start>=end,'overlapping anatomical work and intent practice');end=finish;}
 need((stage>=6)===!!formed,'current stage lacks actual embodiment');
 if(formed){
  const p=formed.profile,m=s.player.meridian;
  need(m.intentDepth===1&&(stage!==6||m.stableQiLimit===p.qi&&m.flow===p.flow&&m.recoveryRate===p.recovery&&s.player.maxQi>=p.qi),'current embodied intent capacity differs');
  for(const f of Object.values(forms))need(f.source.createdMinute<=formed.completedMinute&&
   f.practices.every(z=>z.source.minute+z.source.minutes<=formed.completedMinute),'original Stage V intent practice cannot be fabricated after embodiment');
 }
 return {formed,forms:Object.values(forms).map(f=>({id:f.id,routeId:f.source.routeId,points:f.points,formSeal:f.seal})),
  noFreeTechniqueOrUnboundedAutomation:true};
}
function structuralReference(previous,intent){
 const lo=[6000000,187500,1000000,35,50000000,100000,25000,12000,20000,200],
 hi=[50000000,750000,6250000,10,1000000000,250000,60000,30000,50000,120],
 quality={success:650,strong:850,exceptional:1000}[intent.formed.quality],
 fraction=Math.min(quality,intent.formed.formationStability*10);
 return {...previous,source:'D14 candidate relative embodied intent structural calibration',
  intentQualityPermille:fraction,relativePermille:Object.fromEntries(Object.entries(previous.relativePermille).map(([k,x],j)=>[k,x+Math.trunc((hi[j]-lo[j])*fraction/1000)]))};
}
module.exports=Object.freeze({root,formProof,verify,profile,structuralReference});
