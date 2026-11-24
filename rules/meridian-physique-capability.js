'use strict';
// Stage VII candidate verification; original physique-integration action
// owner remains responsible for all real work, tests, time and resources.
const E=require('../engine'),Web=require('./meridian-web-capability'),R=require('./capability-response'),
 Law=require('./meridian-shared-original-advanced'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=(x,a=12,b=900)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b,
 need=(x,m)=>{if(!x)throw Error('Original candidate Physique-Meridian '+m);};
const SOURCE='individually-earned-physique-meridian-integration-v1',OBSERVE='witnessed-existing-human-tissue-source-v1',
 PRACTICE='witnessed-tissue-circulation-adaptation-v1',EMBODY='witnessed-whole-body-physique-network-integration-v1',
 fields=['tissue','existingAnatomy','organResponse','adaptationMethod','metabolicCost','injuryRisk','limit'];
// Conservative canonical ordinary interfaces. A named tissue is not a
// new organ or a source of lineage abilities. Congenital structures must
// match a real expressed locus from the verified character owner.
const ordinary=Object.freeze(['muscle:trunk','muscle:left-arm','muscle:right-arm','muscle:left-leg','muscle:right-leg',
 'tendon:left-arm','tendon:right-arm','tendon:left-leg','tendon:right-leg','bone:trunk','bone:left-arm','bone:right-arm',
 'bone:left-leg','bone:right-leg','organ:heart','organ:lungs','organ:liver','organ:kidneys','neural:peripheral','neural:central',
 'vascular:systemic','skin:trunk','skin:left-arm','skin:right-arm','skin:left-leg','skin:right-leg']);
function anatomy(s,source){
 need(source&&typeof source==='object'&&!Array.isArray(source),'specific existing tissue source required');
 if(source.kind==='ordinary'){
  need(Object.keys(source).sort().join('|')==='kind|tissueKey'&&ordinary.includes(source.tissueKey),'bounded ordinary tissue identity required');
  return {kind:'ordinary',tissueKey:source.tissueKey,noCreatedOrgan:true};
 }
 need(source.kind==='congenital'&&Object.keys(source).sort().join('|')==='kind|templateId'&&typeof source.templateId==='string','actual ordinary or expressed congenital source required');
 const phenotype=require('./character').candidatePhenotype(s),locus=phenotype.loci.find(x=>x.templateId===source.templateId);
 need(locus?.expression==='expressed'&&typeof locus.structure==='string'&&locus.structure.length>0,'congenital tissue must be actually expressed, not merely inherited or dormant');
 return {kind:'congenital',tissueKey:'congenital:'+locus.templateId,templateId:locus.templateId,
  structure:locus.structure,phenotypeSeal:phenotype.seal,noNewTraitOrConduit:true};
}
function profile(s,web){
 const q=require('./meridian-shared-original-sea').qualities(s.player.meridian.gates);
 return require('./build').meridianProfile(7,{meridians:12,gatesP:q.perfect,gatesS:q.sound,gatesF:q.flawed,
  seaRings:1,extraordinary:web.formed.extraordinary,webComplete:true,intentDepth:1});
}
function root(s,web,intent,routeId,intentId,minute,source){
 const formed=intent?.formed;
 need(formed&&formed.completedMinute<=minute&&formed.intentId===intentId&&formed.routeId===routeId,
  'actual embodied intent must govern this specific connected tissue route');
 return {intentFormationSeal:formed.sourceSeal,intentCompletedMinute:formed.completedMinute,intentFormSeal:formed.formSeal,
  route:Web.routeProof(s,web,routeId,minute),anatomy:anatomy(s,source)};
}
function mapProof(s,web,intent,x){
 const d=x.witness?.details;
 need(x&&x.noSpecialLineageOrganGranted===true&&
  eq(x.candidateRoot,root(s,web,intent,x.routeId,x.intentId,x.minute,d?.anatomySource))&&
  x.routeHash===x.candidateRoot.route.mapSeal&&x.intentHash===x.candidateRoot.intentFormSeal&&
  Web.witness(s,x.witness,OBSERVE,x.minute,d?.location)&&x.witnessHash===hash(x.witness)&&
  d.interfaceId===x.id&&d.routeId===x.routeId&&d.intentId===x.intentId&&d.intentFormationSeal===x.candidateRoot.intentFormationSeal&&
  d.tissueInterface&&eq(Object.fromEntries(fields.map(k=>[k,d.tissueInterface[k]])),Object.fromEntries(fields.map(k=>[k,x[k]])))&&
  prose(d.examination,25,800)&&prose(d.tissueResponse,20,800)&&d.evolvedPowerClaim!==true&&
  d.actualExistingTissueAndRouteCompatibility===true&&d.noNewTraitOrganOrExternalConduit===true,
  'exact current examined tissue and embodied route witness required');
 return true;
}
function check(s,a,f,web,intent,kind){
 const b=a.candidate,d=a.witness?.details;
 need(b&&a.id===f.id&&a.routeId===f.source.routeId&&int(a.minute,f.source.minute,s.world.minutes)&&
  int(a.minutes,kind==='practice'?15:30,480)&&a.minute+a.minutes<=s.world.minutes&&
  eq(b.root,root(s,web,intent,a.routeId,f.source.intentId,a.minute,f.source.witness.details.anatomySource))&&
  b.interfaceSeal===f.seal&&Web.witness(s,a.witness,kind==='practice'?PRACTICE:EMBODY,a.minute,b.location)&&
  a.witnessHash===hash(a.witness)&&d.interfaceId===a.id&&d.routeId===a.routeId&&d.interfaceSeal===f.seal&&
  d.noNewTraitOrganOrExternalConduit===true&&int(b.constitution,1,30)&&int(b.stabilityBefore,55,100),
  'historical tissue, current physical witness or constitution differs');
 if(kind==='practice')need(prose(d.adaptation,20,800)&&prose(d.welfareCountertest,20,800),'actual welfare countertest required');
 else need(['crossBodyResponse','materialCost','failureBoundary'].every(k=>prose(d[k],24,900))&&
  d.actualSustainedWholeBodyReturnFlow===true,'actual whole-body response and failure boundary required');
 const r=s.table.powerPhysiology.meridian.advancedNetwork.routes[a.routeId],
  law=Law.law(7,{kind,load:r.source.load,stability:b.stabilityBefore,minutes:a.minutes}),
  loss=kind==='practice'&&a.check?.degree==='severe failure'?law.severePracticeStabilityLoss:0,
  result=Web.check(s,{...a,startedMinute:a.minute,checkEvent:a.rollEvent,checkEventHash:a.rollEventHash},law,
   Math.floor((b.constitution-10)/2)+2*b.rank+law.stabilityModifier,law.qiSpent,law.staminaSpent,loss);
 return {result,loss};
}
function verify(s,web,intent){
 const stage=s.player.meridian.stage,net=s.table?.powerPhysiology?.meridian?.advancedNetwork,
  maps=net?.tissueInterfaces,tests=net?.tissueTests;
 if(!maps&&!tests){need(stage<7,'actual integrated tissue receipt missing');return null;}
 need(intent?.formed&&stage>=6&&stage<=9&&maps&&typeof maps==='object'&&!Array.isArray(maps)&&
  Object.keys(maps).length<=100&&Array.isArray(tests)&&tests.length<=4096,'actual Stage VI origin and tissue archive required');
 const score=R.profile(s,'tissue').score,used=new Set(),tissues=new Set(),intervals=[];let formed=null;
 for(const [id,f] of Object.entries(maps)){
  const x=f?.source;
  need(f?.origin===SOURCE&&x?.origin===SOURCE&&f.seal===hash(x)&&f.id===id&&x.id===id&&
   /^[a-z][a-z0-9_-]{2,75}$/.test(id)&&int(x.minute,intent.formed.completedMinute,s.world.minutes)&&
   fields.every(k=>prose(x[k],k==='tissue'?4:k==='existingAnatomy'?20:12,k==='tissue'?180:900))&&
   Array.isArray(f.attempts)&&f.attempts.length<=4096,'individual tissue map differs');
  mapProof(s,web,intent,x);
  const key=x.candidateRoot.anatomy.tissueKey;
  need(!used.has(x.witnessHash)&&!tissues.has(key),'duplicate tissue identity or mapping witness');
  used.add(x.witnessHash);tissues.add(key);let points=0,last=x.minute;
  for(const rec of f.attempts){
   const a=rec?.source;
   need(rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&a.minute>=last&&points<6000&&
    !used.has(a.witnessHash),'tissue practice chronology or witness differs');
   const {result,loss}=check(s,a,f,web,intent,'practice'),delta=Web.response(points,6,result,score);
   need(a.candidate.score===score&&eq(a.candidate.response,delta)&&a.earned===delta.correction/1000&&
    a.progress===delta.next/1000&&a.stabilityLoss===loss,'actual tissue correction or pressure differs');
   if(loss)need(s.table.powerPhysiology.meridian.deviationHistory?.some(y=>y.origin===SOURCE&&y.interfaceId===id&&y.minute===a.minute&&y.stabilityLoss===loss&&y.receiptHash===rec.seal),'actual tissue deviation missing');
   points=delta.next;last=a.minute+a.minutes;intervals.push([a.minute,last]);used.add(a.witnessHash);
  }
  need(f.points===points/1000,'stored tissue preparation differs');
 }
 let lastTest=intent.formed.completedMinute;
 for(const rec of tests){
  const a=rec?.source,f=maps[a?.id];
  need(!formed&&rec?.origin===SOURCE&&a?.origin===SOURCE&&rec.seal===hash(a)&&f&&
   a.kind==='whole-body-physique-integration'&&a.minute>=lastTest&&!used.has(a.witnessHash)&&
   a.pointsAtAttempt===6&&f.attempts.filter(x=>x.source.minute+x.source.minutes<=a.minute).at(-1)?.source.progress===6,
   'actual completed tissue preparation must precede whole-body test');
  const {result}=check(s,a,f,web,intent,'form');
  need(a.formed===result.success,'actual integration outcome differs');
  if(result.success){
   const p=profile(s,web),b=a.candidate,c=a.capacity;
   need(c&&int(c.oldMax,b.qiBefore,100000)&&eq(c,{oldQi:b.qiBefore,newQi:b.qiAfter,oldMax:c.oldMax,
    newMax:Math.max(c.oldMax,p.qi),flow:p.flow,recovery:p.recovery}),'capacity or actual Qi conservation differs');
   formed={sourceSeal:rec.seal,completedMinute:a.minute+a.minutes,profile:p,interfaceId:f.id,interfaceSeal:f.seal,
    routeId:f.source.routeId,root:b.root,formationStability:b.stabilityBefore,quality:result.degree,
    noNewTraitOrganOrExternalConduit:true,noAutomaticTissueTechnique:true};
  }else need(a.capacity===null,'failed test cannot grant capacity');
  lastTest=a.minute+a.minutes;intervals.push([a.minute,lastTest]);used.add(a.witnessHash);
 }
 for(const r of Object.values(net.routes))for(const z of [...r.attempts,...r.care])intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const z of net.integrationAttempts)intervals.push([z.source.startedMinute,z.source.startedMinute+z.source.minutes]);
 for(const f of Object.values(net.intentForms||{}))for(const z of f.practices)intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const z of net.intentTests||[])intervals.push([z.source.minute,z.source.minute+z.source.minutes]);
 for(const key of ['meridianWebSustainedPractice','meridianWebAlternatePractice','meridianSeaBurstPractice','meridianIntentGuardPractice','meridianPhysiqueSustainedPractice','meridianPhysiqueBurstPractice'])for(const z of s.table[key]?.attempts||[])
  intervals.push([z.source.startedMinute,z.source.finishedMinute??z.source.startedMinute+z.source.minutes]);
 intervals.sort((a,b)=>a[0]-b[0]);let end=-1;
 for(const [start,finish] of intervals){need(start>=end&&finish>start,'overlapping actual anatomy, technique or tissue work');end=finish;}
 need((stage>=7)===!!formed,'current stage lacks actual tissue integration');
 if(formed){
  const m=s.player.meridian,p=formed.profile;
  need(m.physiqueIntegration===1&&m.intentDepth===1&&(stage!==7||m.stableQiLimit===p.qi&&m.flow===p.flow&&m.recoveryRate===p.recovery&&s.player.maxQi>=p.qi),'current integrated physiology differs');
  for(const f of Object.values(maps))need(f.source.minute<=formed.completedMinute&&
   f.attempts.every(z=>z.source.minute+z.source.minutes<=formed.completedMinute),'Stage VI tissue practice cannot be retroactively added after formation');
 }
 return {formed,interfaces:Object.values(maps).map(f=>({id:f.id,routeId:f.source.routeId,points:f.points,tissueKey:f.source.candidateRoot.anatomy.tissueKey})),
  noFreeTraitOrTechnique:true};
}
function structuralReference(previous,physique){
 const lo=[50000000,750000,6250000,10,1000000000,250000,60000,30000,50000,120],
 hi=[500000000,3125000,37500000,3,100000000000,600000,150000,80000,150000,60],
 quality={success:650,strong:850,exceptional:1000}[physique.formed.quality],
 fraction=Math.min(quality,physique.formed.formationStability*10);
 return {...previous,source:'D14 candidate relative tissue-integrated structural calibration',physiqueQualityPermille:fraction,
  relativePermille:Object.fromEntries(Object.entries(previous.relativePermille).map(([k,x],j)=>[k,x+Math.trunc((hi[j]-lo[j])*fraction/1000)]))};
}
module.exports=Object.freeze({ordinary,anatomy,root,mapProof,verify,profile,structuralReference});
