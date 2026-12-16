'use strict';
// Candidate Stage V verification. Original living-anatomy owns all real
// mapping, checks, costs, time, wound deviations, care and completion.
const C=require('./core'),E=require('../engine'),R=require('./capability-response'),Law=require('./meridian-shared-original-web'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=(x,a=12,b=950)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b;
const ORIGIN='meridian-living-web-original-route-v1',MAP='personally-observed-meridian-route-mapping-v1',
 TREAT='witnessed-meridian-clinical-repair-v1',TRANSITION='personally-witnessed-integrated-meridian-web-v1';
const requireTrue=(x,m)=>{if(!x)throw Error('Original candidate Web '+m);};
function response(previous,target,check,score){
 requireTrue(int(target,2,20)&&int(previous,0,target*1000-1)&&int(check?.progress,0,3)&&check.success===(check.progress>0),'correction inputs required');
 const left=target*1000-previous,q=[0,600,850,1000][check.progress],
  gain=check.success?Math.min(left,check.progress*1000+R.correction(left,score,q,1000,1000)):0;
 return {previous,next:previous+gain,correction:gain,complete:previous+gain===target*1000};
}
function actor(s){return s.player.capabilityProfile.grouped.source.actorId;}
function snapshot(s,rank){
 const p=s.player,c=s.table?.combatants?.player;
 requireTrue(c&&c.status==='ok'&&c.stamina===p.stamina&&!c.ward&&!c.candidateMeridianReinforcement,'current canonical unwarded body required');
 return {actorId:actor(s),location:s.world.location,stabilityBefore:p.meridian.stability,
  rngBefore:s.rngState,qiBefore:p.qi,staminaBefore:p.stamina,
  wisdom:p.attributes.wis,rank:p.skills[rank].rank};
}
function finish(s,b){return {...b,rngAfter:s.rngState,qiAfter:s.player.qi,staminaAfter:s.player.stamina,stabilityAfter:s.player.meridian.stability};}
function witness(s,e,origin,minute,location){
 return e?.type==='story'&&e.details?.origin===origin&&e.details.actorId===actor(s)&&
  e.details.location===location&&e.day===E.day({world:{minutes:minute}})&&e.time===E.clock({world:{minutes:minute}})&&prose(e.text,12,900);
}
function mapProof(s,d,sea){
 const x=d.witness?.details,fields=['name','principle','interference','pressureRisk','treatmentPath','load','segments','gates','dantian'];
 const actual=Object.fromEntries(fields.map(k=>[k,d[k]]));
 requireTrue(witness(s,d.witness,MAP,d.createdMinute,x?.location)&&d.witnessHash===hash(d.witness)&&
  x.routeId===d.routeId&&x.subject==='original-individual-meridian-anatomy'&&x.seaFormationSeal===sea.sourceSeal&&
  x.candidateRoute&&eq(Object.fromEntries(fields.map(k=>[k,x.candidateRoute[k]])),actual)&&x.noInventedAnatomyOrAutomaticIntegration===true&&
  int(d.createdMinute,sea.completedMinute,s.world.minutes)&&d.dantian==='lower','mapped anatomy requires the exact witnessed lower-Dantian route and actual Sea');
 return true;
}
function check(s,a,law,mod,qi,sta,loss,restore=0,minMinutes=15){
 const b=a.candidate,minute=a.startedMinute;
 requireTrue(b&&b.actorId===actor(s)&&typeof b.location==='string'&&
  int(minute,0,s.world.minutes)&&int(a.minutes,minMinutes,480)&&minute+a.minutes<=s.world.minutes&&
  int(b.wisdom,1,30)&&int(b.rank,0,5)&&int(b.stabilityBefore,1,100)&&
  int(b.rngBefore,1,0xffffffff)&&int(b.qiBefore,qi,100000)&&int(b.staminaBefore,sta,100000)&&
  b.qiAfter===b.qiBefore-qi&&b.staminaAfter===b.staminaBefore-sta&&
  b.stabilityAfter===Math.min(100,Math.max(1,b.stabilityBefore-loss)+restore)&&
  (qi?a.qiSpent===qi:a.qiSpent===undefined)&&a.staminaSpent===sta,'check chronology, resource or pressure proof differs');
 const rng={rngState:b.rngBefore},die=C.die(rng),expected={dice:[die],...C.resolvedCheck(die,mod,law.dc)};
 requireTrue(eq(a.check,expected)&&a.roll===die&&b.rngAfter===rng.rngState&&
  a.checkEvent?.type==='roll'&&a.checkEvent.day===E.day({world:{minutes:minute}})&&a.checkEvent.time===E.clock({world:{minutes:minute}})&&eq(a.checkEvent.details,expected)&&
  (a.checkEventHash??a.originalCheckHash)===hash(a.checkEvent),'actual check or RNG receipt differs');
 return expected;
}
function row(r,origin){requireTrue(r?.origin===origin&&r.source?.origin===origin&&r.seal===hash(r.source),'receipt seal differs');return r.source;}
function profile(s,n){
 const q=require('./meridian-shared-original-sea').qualities(s.player.meridian.gates);
 const ordinary=require('./build').meridianProfile(5,{meridians:12,gatesP:q.perfect,gatesS:q.sound,gatesF:q.flawed,seaRings:1,extraordinary:n,webComplete:true});
 return s.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=7?
  require('./meridian-shared-original-sea').containmentFor(s,'player',ordinary):ordinary;
}
function at(route,minute){
 const x=route.source;
 if(x.createdMinute>minute)return null;
 const work=route.attempts.filter(r=>r.source.startedMinute+r.source.minutes<=minute),
  injuries=route.injuries.filter(r=>r.source.startedMinute<minute),
  healed=new Set(route.care.filter(r=>r.source.check.success&&r.source.startedMinute+r.source.minutes<=minute).map(r=>r.source.injuryHash));
 return {id:route.id,sourceHash:route.seal,integrity:work.at(-1)?.source.newIntegrity||0,
  required:route.required,segments:x.segments,gates:x.gates,
  injuries:injuries.map(r=>({healed:healed.has(r.seal)}))};
}
function blueprint(list){return list.map(r=>({id:r.id,sourceHash:r.sourceHash,integrated:r.integrity,required:r.required,
 unresolved:r.injuries.filter(x=>!x.healed).length})).sort((a,b)=>a.id.localeCompare(b.id));}
function verify(s,sea){
 const stage=s.player.meridian.stage,net=s.table?.powerPhysiology?.meridian?.advancedNetwork;
 if(!net){requireTrue(stage<5,'completed connected network missing');return null;}
 requireTrue(sea&&stage>=4&&stage<=9&&net.origin===ORIGIN&&net.routes&&!Array.isArray(net.routes)&&
  Array.isArray(net.history)&&net.history.length===0&&Array.isArray(net.integrationAttempts)&&net.integrationAttempts.length<=4096&&Array.isArray(net.transitions)&&
  Object.keys(net).every(k=>['origin','routes','history','integrationAttempts','transitions','intentForms','intentTests','tissueInterfaces','tissueTests','domainPlans','domainTests','domainPulses','constitutions','constitutionTests','constitutionCare'].includes(k)),'network structure or prior Sea differs');
 const routes=Object.values(net.routes),score=R.profile(s,'fineGate').score,used=new Set(),segments=new Set(),intervals=[];
 requireTrue(routes.length<=100,'route scope exceeded');
 for(const [id,r] of Object.entries(net.routes)){
  const z=row(r,ORIGIN);
  requireTrue(id===r.id&&id===z.routeId&&/^[a-z][a-z0-9_-]{2,75}$/.test(id)&&prose(z.name,3,160)&&
   ['principle','interference','pressureRisk','treatmentPath'].every(k=>prose(z[k]))&&
   int(z.load,1,9)&&Array.isArray(z.segments)&&z.segments.length>=1&&z.segments.length<=12&&
   Array.isArray(z.gates)&&z.gates.length>=1&&z.gates.length<=24&&new Set(z.gates).size===z.gates.length&&
   z.gates.every(n=>int(n,1,108))&&r.required===Law.required(z.segments.length,z.load)&&
   Array.isArray(r.attempts)&&r.attempts.length<=4096&&Array.isArray(r.injuries)&&Array.isArray(r.care)&&r.care.length<=4096,'mapped individual route invalid');
  mapProof(s,z,sea);requireTrue(!used.has(z.witnessHash),'mapping witness reused');used.add(z.witnessHash);
  for(const seg of z.segments){const k=seg.kind+':'+seg.number;
   requireTrue(Object.hasOwn(Law.SEGMENTS,seg.kind)&&int(seg.number,1,Law.SEGMENTS[seg.kind])&&!segments.has(k),'duplicate or nonexistent anatomical segment');segments.add(k);}
  let integrity=0,last=z.createdMinute;const injuryExpected=[],timeline=[];
  for(const rec of r.attempts){
   const a=row(rec,ORIGIN),b=a.candidate;
   requireTrue(b&&a.routeId===id&&rec.routeId===id&&a.startedMinute>=last&&integrity<r.required*1000&&b.stabilityBefore>=35,'route work sequence differs');
   const law=Law.pressure({load:z.load,segments:z.segments.length,flawed:z.gates.filter(n=>s.player.meridian.gates[n-1].quality==='Flawed').length,seaPurity:sea.purity,minutes:a.minutes}),
    loss=a.check?.degree==='severe failure'?1+Math.ceil(z.load/3):0,
    result=check(s,a,law,Math.floor((b.wisdom-10)/2)+2*b.rank+law.modifierPurity,law.qiSpent,law.staminaSpent,loss),
    delta=response(integrity,r.required,result,score);
   requireTrue(b.score===score&&eq(b.response,delta)&&a.earned===delta.correction/1000&&a.newIntegrity===delta.next/1000&&
    (loss?eq(a.setback,{type:'route-pressure-deviation',stabilityLoss:loss,needsGenuineClinicalRecovery:true}):a.setback===null),'route correction or setback differs');
   if(loss)injuryExpected.push({minute:a.startedMinute,loss,checkHash:hash(result)});
   integrity=delta.next;last=a.startedMinute+a.minutes;intervals.push([a.startedMinute,last]);timeline.push({start:a.startedMinute,end:last,kind:'work',loss});
  }
  requireTrue(r.integrity===integrity/1000&&r.injuries.length===injuryExpected.length,'integrity or pressure injury count differs');
  for(let j=0;j<r.injuries.length;j++){const a=row(r.injuries[j],ORIGIN),x=injuryExpected[j];
   requireTrue(a.routeId===id&&a.startedMinute===x.minute&&a.stabilityLoss===x.loss&&a.checkHash===x.checkHash&&
    s.table.powerPhysiology.meridian.deviationHistory?.some(v=>v.receiptHash===r.injuries[j].seal&&v.routeId===id&&v.stabilityLoss===x.loss&&v.minute===x.minute),'actual pressure deviation source missing');}
  const cared=new Set();
  for(const rec of r.care){
   const a=row(rec,TREAT),b=a.candidate,injury=r.injuries.find(v=>v.seal===a.injuryHash);
   requireTrue(b&&injury&&a.routeId===id&&a.startedMinute>=injury.source.startedMinute&&
    a.originalLoss===injury.source.stabilityLoss&&!cared.has(a.injuryHash)&&
    witness(s,a.witness,TREAT,a.startedMinute,b.location)&&a.witnessHash===hash(a.witness)&&!used.has(a.witnessHash)&&
    a.witness.details.routeId===id&&a.witness.details.injuryHash===a.injuryHash&&
    prose(a.witness.details.diagnosis,18,700)&&prose(a.witness.details.treatment,18,700)&&
    a.witness.details.actualConsentedOrSelfCare===true,'clinical source or chronology differs');
   used.add(a.witnessHash);
   const law=Law.care({load:z.load,stabilityLoss:a.originalLoss,minutes:a.minutes,medicineRank:b.rank}),
    restored=a.check?.success?law.stabilityRecoveredOnSuccess:0;
   const result=check(s,a,law,Math.floor((b.wisdom-10)/2)+law.medicineBonus,0,law.staminaSpent,0,restored);
   requireTrue(a.stabilityRecovered===restored,'clinical recovery differs');
   if(result.success)cared.add(a.injuryHash);
   const end=a.startedMinute+a.minutes;intervals.push([a.startedMinute,end]);timeline.push({start:a.startedMinute,end,kind:'care',injury:a.injuryHash,success:result.success});
  }
  const pending=new Set();
  for(const event of timeline.sort((a,b)=>a.start-b.start)){
   if(event.kind==='work'){requireTrue(pending.size===0,'injured route cannot undergo new pressured work');if(event.loss)pending.add(r.injuries.find(v=>v.source.startedMinute===event.start).seal);}
   else {requireTrue(pending.has(event.injury),'care precedes actual injury or duplicates successful care');if(event.success)pending.delete(event.injury);}
  }
 }
 let formed=null;
 for(const rec of net.integrationAttempts){
  const a=row(rec,ORIGIN),b=a.candidate;
  requireTrue(!formed&&b&&a.kind==='stage-v-integrated-network-test'&&a.minutes>=30&&
   a.startedMinute>=sea.completedMinute&&witness(s,a.witness,TRANSITION,a.startedMinute,b.location)&&
   a.witnessHash===hash(a.witness)&&!used.has(a.witnessHash)&&a.witness.details.seaFormationSeal===sea.sourceSeal&&
   prose(a.witness.details.returnFlow,24,850)&&prose(a.witness.details.stressResponse,24,850)&&prose(a.witness.details.physicalBasis,24,850),'integrated return-flow witness differs');
  used.add(a.witnessHash);
  const historical=routes.map(r=>at(r,a.startedMinute)).filter(Boolean),spanning=Law.spanning(historical,b.stabilityBefore),bp=blueprint(historical);
  requireTrue(spanning.ready&&spanning.extraordinary===a.extraordinary&&eq(bp,a.routes)&&a.routeHash===hash(bp)&&
   eq(bp.map(x=>x.id),a.witness.details.routeIds),'historical connected healthy spanning graph differs');
  const law=Law.integration({routes:bp.length,extraordinary:a.extraordinary,stability:b.stabilityBefore,minutes:a.minutes}),
   result=check(s,a,law,Math.floor((b.wisdom-10)/2)+2*b.rank+law.modifierStability,law.qiSpent,law.staminaSpent,0);
  requireTrue(a.formed===result.success&&a.stageBefore===4&&a.stageAfter===(result.success?5:4)&&
   a.checkEventHash===hash(a.checkEvent)&&a.checkEvent?.type==='roll'&&eq(a.checkEvent.details,result),'network transition check differs');
  intervals.push([a.startedMinute,a.startedMinute+a.minutes]);
  if(result.success){
   const p=profile(s,a.extraordinary),c=a.capacity;
   requireTrue(c&&int(c.oldMax,b.qiBefore,100000)&&eq(c,{oldMax:c.oldMax,newMax:Math.max(c.oldMax,p.qi),oldQi:b.qiBefore,newQi:b.qiAfter,flow:p.flow,recovery:p.recovery}),'network capacity or free reserve differs');
   formed={sourceSeal:rec.seal,completedMinute:a.startedMinute+a.minutes,profile:p,extraordinary:a.extraordinary,
    initialRouteIds:bp.map(x=>x.id),integrationStability:b.stabilityBefore,seaFormationSeal:sea.sourceSeal};
  }else requireTrue(a.capacity===null,'failed network test cannot grant capacity');
 }
 intervals.sort((a,b)=>a[0]-b[0]);let end=sea.completedMinute;
 for(const [start,finish] of intervals){requireTrue(start>=end,'overlapping original training, treatment or integration intervals');end=finish;}
 requireTrue((stage>=5)===!!formed&&net.transitions.length===(formed?1:0)&&
  (!formed||eq(net.transitions[0],net.integrationAttempts.at(-1))),'completed network transition differs');
 if(formed&&stage===5){const m=s.player.meridian,p=formed.profile;
  requireTrue(m.stableQiLimit===p.qi&&m.flow===p.flow&&m.recoveryRate===p.recovery&&s.player.maxQi>=p.qi,'actual current network capacity differs');}
 // Actual healthy completed segments, not assumed all 116, and connected
 // alternate circuits are evidence for later separately learned operation.
 const covered={extraordinary:0,major:0,minor:0};
 const healthy=routes.map(r=>at(r,s.world.minutes)).filter(r=>r.integrity===r.required&&!r.injuries.some(x=>!x.healed));
 for(const r of healthy)for(const x of r.segments)covered[x.kind]++;
 const connected=topology(healthy,formed?.initialRouteIds||[]);
 return {formed,coverage:covered,healthyRouteIds:healthy.map(x=>x.id).sort(),connectedCoverage:connected.coverage,
  connectedRouteIds:connected.ids,healthyGateConnections:connected.edges,
  noAutomaticReroutingOrTechnique:true};
}
// Only actual healthy routes connected to the original demonstrated
// web contribute to its modelled structural increment. Shared gates
// describe topology, NOT proof of directional transfer or safe bypass.
function topology(healthy,anchors){
 const ids=new Set(anchors.filter(id=>healthy.some(r=>r.id===id))),edges=[];
 for(let i=0;i<healthy.length;i++)for(let j=i+1;j<healthy.length;j++){
  const a=healthy[i],b=healthy[j],gates=a.gates.filter(n=>b.gates.includes(n)).sort((x,y)=>x-y);
  if(gates.length)edges.push({a:a.id,b:b.id,gates});
 }
 let changed=true;
 while(changed){changed=false;for(const e of edges){
  if(ids.has(e.a)!==ids.has(e.b)){ids.add(e.a);ids.add(e.b);changed=true;}
 }}
 const coverage={extraordinary:0,major:0,minor:0};
 for(const r of healthy)if(ids.has(r.id))for(const x of r.segments)coverage[x.kind]++;
 return {ids:[...ids].sort(),coverage,edges:edges.filter(e=>ids.has(e.a)&&ids.has(e.b))};
}
// Requires the caller's already fully replayed original Web. A circuit
// is a *directed* closed sequence through distinct actual integrated
// routes and Gates; mere adjacency is not a circulation demonstration.
// Return the historical root without consulting current reserve.
function routeProof(s,web,routeId,minute=s.world.minutes){
 const formed=web?.formed;
 requireTrue(formed&&int(minute,formed.completedMinute,s.world.minutes),'formed Web must predate individual route operation');
 const net=s.table.powerPhysiology.meridian.advancedNetwork,
  healthy=Object.values(net.routes).map(r=>at(r,minute)).filter(r=>r&&r.integrity===r.required&&!r.injuries.some(x=>!x.healed)),
  connected=topology(healthy,formed.initialRouteIds),r=net.routes[routeId];
 requireTrue(r&&connected.ids.includes(routeId),'actual healthy connected route required');
 const complete=r.attempts.find(z=>z.source.newIntegrity===r.required&&z.source.startedMinute+z.source.minutes<=minute);
 requireTrue(complete,'actual completed individual route source required');
 return {webFormationSeal:formed.sourceSeal,routeId,mapSeal:r.seal,completionSeal:complete.seal,
  completedMinute:complete.source.startedMinute+complete.source.minutes};
}
function circuitProof(s,web,legs,minute=s.world.minutes){
 const formed=web?.formed;
 requireTrue(formed&&int(minute,formed.completedMinute,s.world.minutes)&&Array.isArray(legs)&&legs.length>=2&&legs.length<=8,'actual formed Web and bounded directed closed circuit required');
 const net=s.table.powerPhysiology.meridian.advancedNetwork,
  healthy=Object.values(net.routes).map(r=>at(r,minute)).filter(r=>r&&r.integrity===r.required&&!r.injuries.some(x=>!x.healed)),
  connected=topology(healthy,formed.initialRouteIds),ids=new Set(),gates=new Set(),sources=[];
 for(let j=0;j<legs.length;j++){
  const x=legs[j],next=legs[(j+1)%legs.length],r=net.routes[x?.routeId];
  requireTrue(x&&Object.keys(x).sort().join('|')==='enterGate|exitGate|routeId'&&
   r&&connected.ids.includes(x.routeId)&&!ids.has(x.routeId)&&int(x.enterGate,1,108)&&int(x.exitGate,1,108)&&
   x.enterGate!==x.exitGate&&!gates.has(x.enterGate)&&x.exitGate===next?.enterGate&&
   r.source.gates.includes(x.enterGate)&&r.source.gates.includes(x.exitGate),'directed circuit must traverse real healthy connected unique routes and return to its actual starting Gate');
  ids.add(x.routeId);gates.add(x.enterGate);
  const complete=r.attempts.find(z=>z.source.newIntegrity===r.required&&z.source.startedMinute+z.source.minutes<=minute);
  requireTrue(complete,'circuit lacks actual completed route source');
  sources.push({routeId:r.id,mapSeal:r.seal,completionSeal:complete.seal,
   completedMinute:complete.source.startedMinute+complete.source.minutes,
   enterGate:x.enterGate,exitGate:x.exitGate});
 }
 return {webFormationSeal:formed.sourceSeal,webCompletedMinute:formed.completedMinute,
  startGate:legs[0].enterGate,legs:sources,noSafeBypassOrThroughputInferred:true};
}
function structuralReference(seaReference,web){
 const lo=[1000000,43750,175000,90,5000000,50000,12000,6000,9000,300],hi=[6000000,187500,1000000,35,50000000,100000,25000,12000,20000,200];
 const fraction=Math.min(web.formed.integrationStability*10,
  Math.floor(1000*(web.connectedCoverage.extraordinary/8+web.connectedCoverage.major/36+web.connectedCoverage.minor/72)/3));
 return {...seaReference,source:'D14 candidate relative Web structural calibration',webQualityPermille:fraction,
  relativePermille:Object.fromEntries(Object.entries(seaReference.relativePermille).map(([k,v],j)=>[k,v+Math.trunc((hi[j]-lo[j])*fraction/1000)]))};
}
module.exports=Object.freeze({response,snapshot,finish,witness,mapProof,verify,profile,structuralReference,topology,circuitProof,routeProof,check});
