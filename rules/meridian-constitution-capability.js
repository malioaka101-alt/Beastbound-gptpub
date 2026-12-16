'use strict';
// Stage IX candidate replay; original constitution owner performs actual work.
const Crypto=require('node:crypto'),Web=require('./meridian-web-capability'),
 R=require('./capability-response'),Law=require('./meridian-shared-original-advanced');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=(x,a=12,b=900)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b,
 need=(x,m)=>{if(!x)throw Error('Original candidate Constitution '+m);};
const SOURCE='source-earned-individual-meridian-constitution-v1',
 OBSERVE='witnessed-human-constitutional-tissue-examination-v1',
 PRACTICE='witnessed-original-constitutional-adaptation-v1',
 FORM='witnessed-individual-transcendent-constitution-integration-v1',
 CARE='witnessed-constitution-metabolic-maintenance-v1',
 fields=['name','physicalTransformation','metabolicLimit','maintenance','injuryBoundary','individualConsequence','lifespanLimit'];
function root(domain,domainId,tissueId){
 const f=domain?.formed;
 need(f&&f.domainId===domainId&&f.root.interfaceId===tissueId,'same actually formed individual Domain and integrated tissue required');
 return {domainFormationSeal:f.sourceSeal,domainCompletedMinute:f.completedMinute,domainId,domainPlanSeal:f.planSeal,
  tissueId,tissueSeal:f.root.interfaceSeal,route:f.root.route,phenotypeSeal:f.root.phenotypeSeal};
}
function profile(s,web){
 const q=require('./meridian-shared-original-sea').qualities(s.player.meridian.gates);
 const ordinary=require('./build').meridianProfile(9,{meridians:12,gatesP:q.perfect,gatesS:q.sound,gatesF:q.flawed,
  seaRings:1,extraordinary:web.formed.extraordinary,webComplete:true,intentDepth:1});
 return s.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=7?
  require('./meridian-shared-original-sea').containmentFor(s,'player',ordinary):ordinary;
}
function mapProof(s,domain,x){
 const b=x.candidate,d=x.witness?.details,r=root(domain,x.domainId,x.tissueId);
 need(b&&eq(b.root,r)&&x.domainHash===r.domainPlanSeal&&x.tissueHash===r.tissueSeal&&
  int(x.minute,r.domainCompletedMinute,s.world.minutes)&&Web.witness(s,x.witness,OBSERVE,x.minute,b.location)&&
  x.witnessHash===hash(x.witness)&&d.constitutionId===x.id&&d.constitutionRootHash===hash(r)&&
  d.constitutionPlan&&eq(Object.fromEntries(fields.map(k=>[k,d.constitutionPlan[k]])),Object.fromEntries(fields.map(k=>[k,x[k]])))&&
  prose(d.examinedAlteration,24,850)&&prose(d.independentLimit,24,850)&&prose(d.metabolicBurden,24,850)&&
  d.automaticImmortality!==true&&x.noFreeHumanEvolution===true,'exact observed change, same individual and finite metabolic boundary required');
}
function check(s,a,f,domain,kind,formed){
 const b=a.candidate,d=a.witness?.details,origin=kind==='practice'?PRACTICE:kind==='form'?FORM:CARE,
  r=root(domain,f.source.domainId,f.source.tissueId);
 need(b&&a.id===f.id&&eq(b.root,r)&&b.planSeal===f.seal&&
  int(a.minute,kind==='care'?formed.completedMinute:f.source.minute,s.world.minutes)&&
  int(a.minutes,kind==='form'?30:15,480)&&a.minute+a.minutes<=s.world.minutes&&
  int(b.constitution,1,30)&&int(b.stabilityBefore,kind==='care'?1:55,100)&&
  Web.witness(s,a.witness,origin,a.minute,b.location)&&a.witnessHash===hash(a.witness)&&
  d.constitutionId===a.id&&d.planSeal===f.seal&&d.constitutionRootHash===hash(r)&&
  d.noAutomaticImmortalityOrEvolution===true,'actual individual, same-scene evidence or chronological source differs');
 if(kind==='practice')need(prose(d.tissueChange,24,850)&&prose(d.metabolicCost,24,850),'measured adaptation and metabolism required');
 else if(kind==='form')need(prose(d.sustainedPhysiology,24,850)&&prose(d.counterEvidence,24,850)&&prose(d.observedTradeoff,24,850),'independent functional formation and limit required');
 else need(prose(d.physicalMaintenance,24,850)&&prose(d.observedLimit,24,850),'real physical maintenance and limiting conditions required');
 const law=kind==='care'?Law.maintenance({minutes:a.minutes},s,'player'):Law.law(9,{kind,stability:b.stabilityBefore,minutes:a.minutes}),
  loss=kind!=='form'&&a.check?.degree==='severe failure'?2:0,
  result=Web.check(s,{...a,startedMinute:a.minute,checkEvent:a.rollEvent,checkEventHash:a.rollEventHash},law,
   Math.floor((b.constitution-10)/2)+2*b.rank+law.stabilityModifier,law.qiSpent,law.staminaSpent,loss);
 if(kind!=='form')need(a.stabilityLoss===loss,'pressure result differs');
 return {result,loss};
}
function verify(s,web,domain){
 const stage=s.player.meridian.stage,net=s.table?.powerPhysiology?.meridian?.advancedNetwork,
  forms=net?.constitutions,tests=net?.constitutionTests,care=net?.constitutionCare;
 if(!forms&&!tests&&!care){need(stage<9,'actual individual formation missing');return null;}
 need(domain?.formed&&stage>=8&&stage<=9&&forms&&typeof forms==='object'&&!Array.isArray(forms)&&
  Object.keys(forms).length<=100&&Array.isArray(tests)&&tests.length<=4096&&Array.isArray(care)&&care.length<=4096,
  'actual prior domain and constitution archive required');
 const score=R.profile(s,'tissue').score,used=new Set(),intervals=[];let formed=null,burden=0;
 const row=z=>{need(z?.origin===SOURCE&&z.source?.origin===SOURCE&&z.seal===hash(z.source),'original receipt seal differs');return z.source;};
 const use=a=>{need(!used.has(a.witnessHash),'duplicate witness');used.add(a.witnessHash);};
 const deviation=(a,z,loss)=>{if(loss)need(s.table.powerPhysiology.meridian.deviationHistory?.some(y=>y.origin===SOURCE&&y.constitutionId===a.id&&y.minute===a.minute&&y.stabilityLoss===loss&&y.receiptHash===z.seal),'actual pressure deviation receipt missing');};
 for(const [id,f] of Object.entries(forms)){
  const x=row(f);need(id===f.id&&id===x.id&&/^[a-z][a-z0-9_-]{2,75}$/.test(id)&&
   fields.every(k=>prose(x[k],k==='name'?3:12,k==='name'?140:900))&&Array.isArray(f.attempts)&&f.attempts.length<=4096,'individual plan differs');
  mapProof(s,domain,x);use(x);
  let points=0,last=x.minute;
  for(const z of f.attempts){
   const a=row(z);need(a.minute>=last&&points<8000,'adaptation chronology differs');use(a);
   const {result,loss}=check(s,a,f,domain,'practice'),response=Web.response(points,8,result,score);
   need(a.candidate.score===score&&eq(a.candidate.response,response)&&a.earned===response.correction/1000&&a.progress===response.next/1000,'actual adaptation correction differs');
   deviation(a,z,loss);points=response.next;last=a.minute+a.minutes;intervals.push([a.minute,last]);
  }
  need(f.points===points/1000,'stored adaptation differs');
 }
 let lastTest=domain.formed.completedMinute;
 for(const z of tests){
  const a=row(z),f=forms[a.id];need(!formed&&f&&a.kind==='original-human-constitution-transformation'&&a.domainId===f.source.domainId&&a.minute>=lastTest&&
   a.pointsAtAttempt===8&&f.attempts.filter(x=>x.source.minute+x.source.minutes<=a.minute).at(-1)?.source.progress===8,'completed adaptation must precede formation');use(a);
  const {result}=check(s,a,f,domain,'form');need(a.formed===result.success,'actual formation outcome differs');
  if(result.success){const p=profile(s,web),b=a.candidate,c=a.capacity;
   need(c&&int(c.oldMax,b.qiBefore,100000)&&eq(c,{oldQi:b.qiBefore,newQi:b.qiAfter,oldMax:c.oldMax,newMax:Math.max(c.oldMax,p.qi),flow:p.flow,recovery:p.recovery}),'capacity or reserve differs');
   formed={sourceSeal:z.seal,completedMinute:a.minute+a.minutes,profile:p,constitutionId:f.id,planSeal:f.seal,root:b.root,quality:result.degree,formationStability:b.stabilityBefore};
  }else need(a.capacity===null,'failed formation cannot change capacity');
  lastTest=a.minute+a.minutes;intervals.push([a.minute,lastTest]);
 }
 let lastCare=formed?.completedMinute??0;
 for(const z of care){
  const a=row(z),f=forms[a.id];need(formed&&f&&a.id===formed.constitutionId&&a.kind==='original-individual-metabolic-maintenance'&&a.minute>=lastCare,'actual formed body must precede maintenance');use(a);
  const {result,loss}=check(s,a,f,domain,'care',formed),next=result.success?Math.max(0,burden-1):Math.min(10,burden+2);
  need(a.burdenBefore===burden&&a.burdenAfter===next,'metabolic burden differs');deviation(a,z,loss);
  burden=next;lastCare=a.minute+a.minutes;intervals.push([a.minute,lastCare]);
 }
 for(const z of [...(net.domainPulses||[]),...(net.domainTests||[])])intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const f of Object.values(net.domainPlans||{}))for(const z of f.attempts)intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const r of Object.values(net.routes||{}))for(const z of [...r.attempts,...r.care])intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const key of ['meridianWebSustainedPractice','meridianWebAlternatePractice','meridianSeaBurstPractice','meridianIntentGuardPractice','meridianPhysiqueSustainedPractice','meridianPhysiqueBurstPractice','meridianDomainSustainedPractice','meridianConstitutionBurstPractice'])
  for(const z of s.table[key]?.attempts||[])intervals.push([z.source.startedMinute,z.source.finishedMinute??z.source.startedMinute+z.source.minutes]);
 intervals.sort((a,b)=>a[0]-b[0]);let end=-1;
 for(const [start,finish] of intervals){need(start>=end&&finish>start,'overlapping actual domain, adaptation, technique or maintenance');end=finish;}
 need((stage===9)===!!formed,'current stage requires real individual formation');
 if(formed){const m=s.player.meridian,p=formed.profile;
  need(m.constitutionIntegration===1&&m.constitutionId===formed.constitutionId&&m.constitutionBurden===burden&&
   m.stableQiLimit===p.qi&&m.flow===p.flow&&m.recoveryRate===p.recovery&&s.player.maxQi>=p.qi,'current constitution physiology or maintenance differs');
  for(const f of Object.values(forms))need(f.source.minute<=formed.completedMinute&&f.attempts.every(z=>z.source.minute+z.source.minutes<=formed.completedMinute),'adaptation cannot be fabricated after formation');
 }
 return {formed,burden,plans:Object.values(forms).map(f=>({id:f.id,points:f.points})),noAutomaticEvolutionLongevityOrTechnique:true};
}
module.exports=Object.freeze({root,profile,mapProof,verify});
