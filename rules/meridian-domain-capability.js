'use strict';
// Stage VIII source replay. The original living-domain owner alone
// maps, practises, forms, rolls, expends, advances and maintains a field.
const Web=require('./meridian-web-capability'),R=require('./capability-response'),
 Law=require('./meridian-shared-original-advanced'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,prose=(x,a=12,b=850)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b,
 need=(x,m)=>{if(!x)throw Error('Original candidate Living Domain '+m);};
const SOURCE='earned-individual-living-meridian-domain-v1',MAP='witnessed-local-meridian-domain-boundary-v1',
 PRACTICE='witnessed-individual-domain-counterpractice-v1',FORM='witnessed-limited-domain-formation-v1',
 PULSE='witnessed-contestable-domain-maintenance-v1',fields=['name','principle','environment','counter','collapse','limit','radius'];
function environment(s,site){
 const place=require('../world/lived-places').location(s,site);
 need(place&&typeof place.biome==='string'&&place.biome.length>0,'actual established environmental location required');
 return {site,biome:place.biome,regionId:place.regionId??null};
}
function radiusLimit(flow,stability){return Math.max(2,Math.floor(flow*stability/20));}
function root(s,web,phys,routeId,tissueId,minute){
 const f=phys?.formed;
 need(f&&f.completedMinute<=minute&&f.interfaceId===tissueId&&f.routeId===routeId,
  'actual successfully integrated tissue must support the local field');
 const route=Web.routeProof(s,web,routeId,minute);
 need(eq(route,f.root.route),'current connected tissue route differs');
 const phenotype=require('./character').candidatePhenotype(s);
 need(require('./congenital-phenotype').externalConduit(phenotype,'ordinary-external-qi').allowed,
  'ordinary external Qi field is not supported by the existing constitution');
 return {physiqueFormationSeal:f.sourceSeal,physiqueCompletedMinute:f.completedMinute,interfaceId:tissueId,
  interfaceSeal:f.interfaceSeal,tissueKey:f.root.anatomy.tissueKey,route,phenotypeSeal:phenotype.seal,
  noAutomaticEnvironmentalOwnership:true};
}
function profile(s,web){
 const q=require('./meridian-shared-original-sea').qualities(s.player.meridian.gates);
 const ordinary=require('./build').meridianProfile(8,{meridians:12,gatesP:q.perfect,gatesS:q.sound,gatesF:q.flawed,
  seaRings:1,extraordinary:web.formed.extraordinary,webComplete:true,intentDepth:1});
 return s.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=7?
  require('./meridian-shared-original-sea').containmentFor(s,'player',ordinary):ordinary;
}
function mapProof(s,web,phys,x){
 const d=x.witness?.details,b=x.candidate;
 need(b&&int(b.stability,55,100)&&b.flow===phys.formed.profile.flow&&
  eq(b.root,root(s,web,phys,x.routeId,x.tissueId,x.minute))&&x.routeHash===b.root.route.mapSeal&&x.tissueHash===b.root.interfaceSeal&&
  eq(b.environment,environment(s,x.location))&&x.biome===b.environment.biome&&
  Web.witness(s,x.witness,MAP,x.minute,x.location)&&x.witnessHash===hash(x.witness)&&
  d.domainId===x.id&&d.routeId===x.routeId&&d.tissueId===x.tissueId&&d.domainRootHash===hash(b.root)&&
  d.domainPlan&&eq(Object.fromEntries(fields.map(k=>[k,d.domainPlan[k]])),Object.fromEntries(fields.map(k=>[k,x[k]])))&&
  d.radiusMetres===x.radius&&d.biome===x.biome&&int(x.radius,1,radiusLimit(b.flow,b.stability))&&
  prose(d.physicalMeasurement,24,800)&&prose(d.environmentSupport,24,800)&&
  d.noControlOfOtherBeingsOrAutomaticDamage===true&&x.noControlOfOtherBeings===true,'exact witnessed local environmental boundary and integrated source required');
}
function pulseLaw(radius,minutes){return {dc:16+Math.ceil(radius/5),qiSpent:2+Math.ceil(minutes/5)+Math.ceil(radius/5),staminaSpent:1+Math.ceil(minutes/20)};}
function check(s,a,f,web,phys,kind,formed){
 const b=a.candidate,d=a.witness?.details,origin=kind==='practice'?PRACTICE:kind==='form'?FORM:PULSE;
 need(b&&a.id===f.id&&a.routeId===f.source.routeId&&
  int(a.minute,kind==='pulse'?formed.completedMinute:f.source.minute,s.world.minutes)&&
  int(a.minutes,kind==='pulse'?5:kind==='practice'?15:30,kind==='pulse'?60:480)&&a.minute+a.minutes<=s.world.minutes&&
  eq(b.root,root(s,web,phys,f.source.routeId,f.source.tissueId,a.minute))&&b.planSeal===f.seal&&
  Web.witness(s,a.witness,origin,a.minute,b.location)&&a.witnessHash===hash(a.witness)&&
  d.domainId===a.id&&d.routeId===a.routeId&&d.planSeal===f.seal&&d.domainRootHash===hash(b.root)&&
  d.radiusMetres===f.source.radius&&d.noControlOfOtherBeingsOrAutomaticDamage===true&&
  eq(b.environment,environment(s,b.location))&&d.biome===b.environment.biome&&int(b.stabilityBefore,55,100)&&
  f.source.radius<=radiusLimit(kind==='pulse'?formed.profile.flow:phys.formed.profile.flow,b.stabilityBefore),
  'actual same-scene environment, boundary or source differs');
 if(kind!=='pulse')need(b.location===f.source.location&&b.environment.biome===f.source.biome,'formation and practice must remain in the mapped environment');
 if(kind==='practice')need(prose(d.counterPressure,24,800)&&prose(d.observedCollapse,24,800),'actual counter pressure and collapse limits required');
 else if(kind==='form')need(prose(d.environmentCounter,24,850)&&prose(d.measuredBoundary,24,850),'actual environmental formation countertest required');
 else need(a.location===b.location&&a.biome===b.environment.biome&&a.radius===f.source.radius&&
  prose(d.environmentCounter,24,800)&&prose(d.independentBoundary,24,800)&&
  (b.location===f.source.location||prose(d.ambientSupport,24,800)),'actual local support and independent boundary required');
 const law=kind==='pulse'?pulseLaw(f.source.radius,a.minutes):Law.law(8,{kind,radius:f.source.radius,stability:b.stabilityBefore,minutes:a.minutes}),
  loss=kind==='practice'&&a.check?.degree==='severe failure'?law.severePracticeStabilityLoss:0,
  result=Web.check(s,{...a,startedMinute:a.minute,checkEvent:a.rollEvent,checkEventHash:a.rollEventHash},law,
   Math.floor((b.wisdom-10)/2)+2*b.rank+(kind==='pulse'?0:law.stabilityModifier),law.qiSpent,law.staminaSpent,loss,0,kind==='pulse'?5:15);
 return {result,loss};
}
function verify(s,web,phys){
 const stage=s.player.meridian.stage,net=s.table?.powerPhysiology?.meridian?.advancedNetwork,
  maps=net?.domainPlans,tests=net?.domainTests,pulses=net?.domainPulses;
 if(!maps&&!tests&&!pulses){need(stage<8,'actual bounded domain receipt missing');return null;}
 need(phys?.formed&&stage>=7&&stage<=9&&maps&&typeof maps==='object'&&!Array.isArray(maps)&&
  Object.keys(maps).length<=100&&Array.isArray(tests)&&tests.length<=4096&&Array.isArray(pulses)&&pulses.length<=4096,
  'actual Stage VII formation and domain archive required');
 const score=R.profile(s,'fineGate').score,used=new Set(),intervals=[];let formed=null;
 for(const [id,f] of Object.entries(maps)){
  const x=f?.source;
  need(f?.origin===SOURCE&&x?.origin===SOURCE&&f.seal===hash(x)&&f.id===id&&x.id===id&&
   /^[a-z][a-z0-9_-]{2,75}$/.test(id)&&int(x.minute,phys.formed.completedMinute,s.world.minutes)&&
   fields.filter(k=>k!=='radius').every(k=>prose(x[k],k==='name'?3:12,k==='name'?140:850))&&
   Array.isArray(f.attempts)&&f.attempts.length<=4096,'individual domain plan differs');
  mapProof(s,web,phys,x);need(!used.has(x.witnessHash),'duplicate map witness');used.add(x.witnessHash);
  let points=0,last=x.minute;
  for(const rec of f.attempts){
   const a=rec?.source;
   need(rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&a.minute>=last&&points<6000&&!used.has(a.witnessHash),
    'practice chronology or witness differs');
   const {result,loss}=check(s,a,f,web,phys,'practice'),delta=Web.response(points,6,result,score);
   need(a.candidate.score===score&&eq(a.candidate.response,delta)&&a.earned===delta.correction/1000&&
    a.progress===delta.next/1000&&a.backlash===loss,'actual potential correction or backlash differs');
   if(loss)need(s.table.powerPhysiology.meridian.deviationHistory?.some(y=>y.origin===SOURCE&&y.domainId===id&&y.minute===a.minute&&y.stabilityLoss===loss&&y.receiptHash===rec.seal),'actual domain deviation missing');
   points=delta.next;last=a.minute+a.minutes;intervals.push([a.minute,last]);used.add(a.witnessHash);
  }
  need(f.points===points/1000,'stored domain preparation differs');
 }
 let lastTest=phys.formed.completedMinute;
 for(const rec of tests){
  const a=rec?.source,f=maps[a?.id];
  need(!formed&&rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&f&&
   a.kind==='real-bounded-domain-formation'&&a.minute>=lastTest&&!used.has(a.witnessHash)&&
   a.pointsAtAttempt===6&&f.attempts.filter(x=>x.source.minute+x.source.minutes<=a.minute).at(-1)?.source.progress===6,
   'actual completed domain practice must precede formation');
  const {result}=check(s,a,f,web,phys,'form');
  need(a.formed===result.success,'actual domain formation outcome differs');
  if(result.success){
   const p=profile(s,web),b=a.candidate,c=a.capacity;
   need(c&&int(c.oldMax,b.qiBefore,100000)&&eq(c,{oldQi:b.qiBefore,newQi:b.qiAfter,oldMax:c.oldMax,newMax:Math.max(c.oldMax,p.qi),flow:p.flow,recovery:p.recovery}),
    'capacity or reserve conservation differs');
   formed={sourceSeal:rec.seal,completedMinute:a.minute+a.minutes,profile:p,domainId:f.id,planSeal:f.seal,root:b.root,
    radiusMetres:f.source.radius,formationStability:b.stabilityBefore,quality:result.degree,environment:b.environment,
    noAutomaticDamageOrControl:true};
  }else need(a.capacity===null,'failed formation cannot grant capacity');
  lastTest=a.minute+a.minutes;intervals.push([a.minute,lastTest]);used.add(a.witnessHash);
 }
 let lastPulse=formed?.completedMinute??0;
 for(const rec of pulses){
  const a=rec?.source,f=maps[a?.id];
  need(formed&&f&&f.id===formed.domainId&&rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&
   a.kind==='contestable-local-domain-pulse'&&a.minute>=lastPulse&&!used.has(a.witnessHash)&&a.candidate.formationSeal===formed.sourceSeal,
   'actual formed domain must precede each finite pulse');
  const {result}=check(s,a,f,web,phys,'pulse',formed);
  need(a.sustained===result.success&&a.sustainedUntil===(result.success?a.minute+a.minutes:null),'actual pulse outcome or expiry differs');
  lastPulse=a.minute+a.minutes;intervals.push([a.minute,lastPulse]);used.add(a.witnessHash);
 }
 for(const r of Object.values(net.routes))for(const z of [...r.attempts,...r.care])intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const z of net.integrationAttempts)intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const f of Object.values(net.intentForms||{}))for(const z of f.practices)intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const f of Object.values(net.tissueInterfaces||{}))for(const z of f.attempts)intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const z of [...(net.intentTests||[]),...(net.tissueTests||[])])intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const key of ['meridianWebSustainedPractice','meridianWebAlternatePractice','meridianSeaBurstPractice','meridianIntentGuardPractice','meridianPhysiqueSustainedPractice','meridianPhysiqueBurstPractice','meridianDomainSustainedPractice','meridianConstitutionBurstPractice'])
  for(const z of s.table[key]?.attempts||[])intervals.push([z.source.startedMinute,z.source.finishedMinute??z.source.startedMinute+z.source.minutes]);
 intervals.sort((a,b)=>a[0]-b[0]);let end=-1;
 for(const [start,finish] of intervals){need(start>=end&&finish>start,'overlapping actual anatomy, domain or technique work');end=finish;}
 need((stage>=8)===!!formed,'current stage lacks actual domain formation');
 if(formed){
  const m=s.player.meridian,p=formed.profile;
  need(m.domainIntegration===1&&(stage!==8||m.stableQiLimit===p.qi&&m.flow===p.flow&&m.recoveryRate===p.recovery&&s.player.maxQi>=p.qi),'current domain physiology differs');
  for(const f of Object.values(maps))need(f.source.minute<=formed.completedMinute&&f.attempts.every(z=>z.source.minute+z.source.minutes<=formed.completedMinute),'preformation practice cannot be fabricated after formation');
 }
 const last=pulses.at(-1)?.source;
 return {formed,plans:Object.values(maps).map(f=>({id:f.id,points:f.points,radiusMetres:f.source.radius})),
  lastPulse:last?{sustained:last.sustained,endedMinute:last.minute+last.minutes,location:last.location,radiusMetres:last.radius,active:false}:null,
  noPersistentFreeFieldOrControl:true};
}
function structuralReference(previous,domain){
 const lo=[500000000,3125000,37500000,3,100000000000,600000,150000,80000,150000,60],
 hi=[5000000000,12500000,250000000,1,10000000000000,1500000,400000,300000,500000,20],
 quality={success:650,strong:850,exceptional:1000}[domain.formed.quality],
 fraction=Math.min(quality,domain.formed.formationStability*10);
 return {...previous,source:'D14 candidate relative Living Domain structural calibration',domainQualityPermille:fraction,
  relativePermille:Object.fromEntries(Object.entries(previous.relativePermille).map(([k,x],j)=>[k,x+Math.trunc((hi[j]-lo[j])*fraction/1000)]))};
}
module.exports=Object.freeze({environment,radiusLimit,root,mapProof,pulseLaw,verify,profile,structuralReference});
