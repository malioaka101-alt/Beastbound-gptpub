'use strict';
// Candidate bounded self-circulation: uses existing Qi account, actual
// original anatomical evidence, individual choice, historical proficiency.
// Basic Qi Strike may be learned through witnessed demonstration or the
// actor's own retained study opportunity; no automatic combat activation.
const Crypto=require('node:crypto'),C=require('./core'),G=require('./meridian-shared-original-gates'),W=require('./meridian-shared-original-web');
const ORIGIN='candidate-independent-meridian-scoped-circulation-v1',WITNESS='witnessed-independent-meridian-scoped-circulation-v1';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keys={gates:'originalMeridianGates',sea:'originalMeridianSea',web:'originalMeridianWeb',advanced:'originalMeridianAdvanced'};
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const rows=p=>Object.values(keys).flatMap(k=>(p[k]?.rests||[]).filter(x=>x.source.origin===ORIGIN)).sort((a,b)=>a.source.completedMinute-b.source.completedMinute);
const end=q=>q.startMinute+q.actualMinutes;
// Advanced structural self-regulation uses the original earned formation,
// actual route/tissue/environment, and stage-specific working economics.
// These are bounded internal exercises, not new techniques or Domain effects.
const ADVANCED=Object.freeze({intent:6,physique:7,resonance:7,domain:8,constitution:9});
function advancedScope(p,d,minute,owner,privateMode=false){
 const stage=ADVANCED[d.application],r=p.originalMeridianAdvanced,a=r?.achieved?.[stage],
  form=r?.sessions?.find(x=>x.seal===a?.originalSourceHash),q=form?.source;
 if(owner!=='advanced'||!a||!form||form.seal!==hash(q)||!q.accepted||!q.formed||q.target!==stage||
  q.stageAfter!==stage||a.completedMinute!==end(q)||end(q)>minute||d.advancedFormationSeal!==form.seal||
  d.gate!==undefined||(!privateMode&&!prose(d.actualAdvancedControlObservation))||d.noNewStructureOrExternalEffect!==true)return null;
 const route=p.originalMeridianWeb?.routes?.find(x=>x.originalMapSourceHash===a.originalRouteHash);
 if(!route||d.routeId!==route.id||q.originalRouteHash!==a.originalRouteHash)return null;
 const local=anatomy(p,{application:'route',routeId:route.id,pressure:d.pressure},minute,owner);
 if(!local)return null;
 const extra={};
 if(d.application==='intent'){
  if((!privateMode&&!prose(d.actualIntentContinuityObservation))||d.noSeparateIntentProjection!==true)return null;
 }else if(d.application==='physique'||d.application==='resonance'){
  if(d.tissue!==a.originalTissue||(!privateMode&&!prose(d.actualLivingTissueResponseObservation))||d.noTissueGrowthOrHealing!==true)return null;
  extra.tissue=a.originalTissue;
  if(d.application==='resonance'){
   const x=a.resonance,rr=r.sessions.find(v=>v.seal===x?.sourceSeal),z=rr?.source;
   if(!x||!rr||rr.seal!==hash(z)||!z.accepted||!z.check?.success||z.action!=='resonance'||
    x.completedMinute!==end(z)||end(z)>minute||x.physiqueSeal!==form.seal||x.routeSeal!==a.originalRouteHash||
    x.tissue!==a.originalTissue||d.resonanceSeal!==x.sourceSeal||(!privateMode&&!prose(d.actualResonantReturnObservation)))return null;
   extra.resonanceSeal=x.sourceSeal;
  }
 }else if(d.application==='domain'){
  if(d.location!==a.physicalSite||d.radiusMetres!==a.radiusMetres||d.environmentBiome!==a.environmentalBiome||
   (!privateMode&&!prose(d.actualBoundaryStabilityObservation))||d.noPeopleTerritoryOrEnvironmentControlled!==true)return null;
  Object.assign(extra,{physicalSite:a.physicalSite,radiusMetres:a.radiusMetres,environmentalBiome:a.environmentalBiome});
 }else if(d.application==='constitution'){
  if(d.tissue!==a.originalTissue||(!privateMode&&!prose(d.actualMetabolicRegulationObservation))||d.noHealingOrImmortalityClaim!==true)return null;
  extra.tissue=a.originalTissue;
 }
 const law=require('./meridian-shared-original-advanced').law(stage,{kind:'practice',load:route.load,
  radius:stage===8?a.radiusMetres:3,stability:a.formationStability,minutes:15});
 return {application:d.application,stage,routeId:route.id,...extra,
  sourceSeals:[...new Set([form.seal,a.originalMapSourceHash,...local.sourceSeals,...(extra.resonanceSeal?[extra.resonanceSeal]:[])])],
  baseDC:law.dc,attribute:law.attribute,baseQi:law.qiSpent,baseStamina:law.staminaSpent};
}
// Consolidation is sequential control of real opened passages across all
// three bands. It does not invent a direct anatomical route before Web.
function gateWeave(d,gates,proof){
 if(!Array.isArray(gates)||gates.length!==108||!Array.isArray(d.weaveGates)||d.weaveGates.length!==3||
  !d.weaveGates.every((n,i)=>int(n,i*36+1,(i+1)*36))||
  !prose(d.actualThreeBandTransitionObservation)||d.noInventedConnectingPassage!==true)return null;
 const G=require('./meridian-shared-original-gates');
 G.verifiedGates(gates);
 const all=gates.map(g=>proof(g.number));
 if(all.some(x=>!x))return null;
 const selected=d.weaveGates.map(n=>all[n-1]);
 return {application:'gate-weave',stage:3,gates:[...d.weaveGates],
  qualities:selected.map(g=>g.quality),sourceSeals:all.flatMap(g=>g.sourceSeals),
  baseDC:Math.max(...selected.map(g=>g.baseDC))+2};
}
// Synthesis uses an actual closed circuit covering the extraordinary,
// major and minor networks. It is not another Web formation.
function synthesis(d,circuit,scopes){
 if(!circuit||!prose(d.actualNetworkSynthesisObservation)||d.noNewNetworkOrReserve!==true||
  !['extraordinary','major','minor'].every(kind=>scopes.some(x=>x.segments.some(v=>v.kind===kind))))return null;
 return {...circuit,application:'synthesis',stage:5};
}
function interstitials(history,minute,resonance=null){
 const names={'gate-weave':'Gate-Weave Consolidation',synthesis:'Living Circulation Synthesis'};
 const out=[];
 for(const row of history){
  const q=row.source,a=q.scope?.application;
  if(!Object.hasOwn(names,a)||!q.accepted||!q.check?.success||q.completedMinute>minute)continue;
  let item=out.find(x=>x.name===names[a]);
  if(!item){item={name:names[a],after:q.scope.stage,earnedMinute:q.completedMinute,sourceSeal:row.seal,scopes:[],noNewRankOrReserve:true};out.push(item);}
  if(!item.scopes.some(x=>eq(x.scope,q.scope)))item.scopes.push(mastery(history,q.scope,minute));
 }
 if(resonance&&resonance.completedMinute<=minute)out.push({name:'Constitutional Resonance',after:7,
  earnedMinute:resonance.completedMinute,sourceSeal:resonance.sourceSeal,
  scopes:history.filter(x=>x.source.scope?.application==='resonance'&&x.source.scope.resonanceSeal===resonance.sourceSeal&&x.source.accepted&&x.source.completedMinute<=minute)
   .map(x=>x.source.scope).filter((x,i,a)=>a.findIndex(y=>eq(x,y))===i).map(x=>mastery(history,x,minute)),noNewRankOrReserve:true});
 return out.sort((a,b)=>a.after-b.after);
}
function anatomy(p,d,minute,owner,privateMode=false){
 if(!d||!int(d.pressure,1,3))return null;
 if(['thousand-current-map','thousand-current-parallel'].includes(d.application)){
  if(!require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,8)||
   ['gate','weaveGates','routeId','seaFormationSeal','circuitRouteIds','advancedFormationSeal','resonanceSeal','tissue','radiusMetres','environmentBiome'].some(k=>d[k]!==undefined))return null;
  const gates=p.originalMeridianGates?.gates||[],sessions=p.originalMeridianGates?.sessions||[];
  if(gates.length!==108)return null;
  const proof=n=>{const g=gates[n-1],row=sessions.find(x=>x.seal===g?.sourceHash);
   return g&&row&&row.seal===hash(row.source)&&row.source.gateOpened&&row.source.gateNumber===n&&row.source.openedQuality===g.quality&&end(row.source)<=minute?
    {gate:n,quality:g.quality,sourceSeals:[g.sourceHash],baseDC:G.gateSpec(n).actualDC}:null;};
  return require('./meridian-thousand-current').scope(p.mechanicalFoundation?.congenitalPhenotype,d,proof,privateMode);
 }
 if(d.branchDemands!==undefined||!['gate','gate-weave','sea','route','circuit','synthesis','qi-strike',...Object.keys(ADVANCED)].includes(d.application))return null;
 if(!['circuit','synthesis'].includes(d.application)&&d.circuitRouteIds!==undefined)return null;
 if(d.application!=='gate-weave'&&d.weaveGates!==undefined)return null;
 if(d.application!=='sea'&&d.seaFormationSeal!==undefined)return null;
 if(Object.hasOwn(ADVANCED,d.application))return advancedScope(p,d,minute,owner,privateMode);
 if(d.advancedFormationSeal!==undefined||d.resonanceSeal!==undefined)return null;
 const gates=p.originalMeridianGates?.gates||[],sessions=p.originalMeridianGates?.sessions||[];
 const proof=n=>{const g=gates[n-1],row=sessions.find(x=>x.seal===g?.sourceHash);return g&&row&&row.source.gateOpened&&row.source.gateNumber===n&&row.source.openedQuality===g.quality&&end(row.source)<=minute?g:null;};
 if(d.application==='qi-strike'){
  if(d.gate!==1||d.routeId!==undefined||d.pressure!==1||p.originalMeridianLadder?.primaryMapped!==12)return null;
  const g=proof(1);if(!g)return null;
  const spec=require('./independent-original-qi-strike').candidateSpecification();
  return {application:'qi-strike',gate:1,quality:g.quality,sourceSeals:[g.sourceHash],techniqueId:spec.techniqueId,baseDC:spec.baseDC+(g.quality==='Flawed'?2:0)};
 }
 if(d.application==='gate-weave'){
  if(d.gate!==undefined||d.routeId!==undefined)return null;
  return gateWeave(d,gates,n=>{const g=proof(n);return g?{quality:g.quality,sourceSeals:[g.sourceHash],baseDC:G.gateSpec(n).actualDC+(g.quality==='Flawed'?2:0)}:null;});
 }
 if(d.application==='gate'){
  if(!int(d.gate,1,108)||d.routeId!==undefined)return null;const g=proof(d.gate);if(!g)return null;
  return {application:'gate',gate:d.gate,quality:g.quality,sourceSeals:[g.sourceHash],baseDC:G.gateSpec(d.gate).actualDC+(g.quality==='Flawed'?2:0)};
 }
 // The lower Dantian reservoir is an independent structural scope:
 // regulation of draw and controlled return, not opening more passages,
 // creating Qi, or raising reserve/flow by practising. Keep the original
 // formation source even when the active reserve has passed to Web/IX.
 if(d.application==='sea'){
  const r=p.originalMeridianSea,formation=r?.attempts?.find(x=>x.seal===d.seaFormationSeal),q=formation?.source,
   sea=r?.sea;
  if(!['sea','web','advanced'].includes(owner)||d.gate!==undefined||d.routeId!==undefined||
   !formation||formation.seal!==hash(q)||!q.accepted||!q.formed||q.stageAfter!==4||
   !eq(q.seaAfter,sea)||end(q)>minute||r.completedAtMinute!==end(q)||sea?.rings!==1||
   sea.formedAtMinute!==end(q)||gates.length!==108||!gates.every((_,i)=>proof(i+1))||
   q.originalStageThreeGateHash!==gates.at(-1)?.sourceHash||
   (!privateMode&&!prose(d.actualReservoirDrawAndReturnObservation))||d.noNewQiOrReserveExpansion!==true)return null;
  const Sea=require('./meridian-shared-original-sea'),quality=Sea.qualities(gates),
   law=Sea.working({...quality,foundationQuality:p.meridianTraining.foundationQuality,stability:sea.stability,minutes:15});
  return {application:'sea',dantian:'lower',rings:sea.rings,purity:sea.purity,density:sea.density,
   sourceSeals:[formation.seal,...gates.map(x=>x.sourceHash)],baseDC:law.actualDC};
 }
 if(!['web','advanced'].includes(owner)||d.gate!==undefined)return null;
 const w=p.originalMeridianWeb,form=w?.sessions?.find(x=>x.seal===w.originalStageFiveSourceHash);
 if(['circuit','synthesis'].includes(d.application)){
  const circuit=form?.source?.candidateCircuit,ids=d.circuitRouteIds;
  if(d.routeId!==undefined||!form?.source.formed||end(form.source)>minute||
   circuit?.kind!=='original-three-band-directed-return-circuit-v2'||circuit.legs?.length!==3||
   !Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||
   (!privateMode&&!prose(d.actualConnectedReturnObservation))||d.noParallelFlowOrNewPassage!==true)return null;
  const legs=circuit.legs,canonical=legs.map(x=>x.routeId);
  if(!canonical.some((_,i)=>eq(ids,[...canonical.slice(i),...canonical.slice(0,i)]))||
   new Set(legs.map(x=>x.enterGate)).size!==3||
   legs.some((x,i)=>x.exitGate!==legs[(i+1)%3].enterGate))return null;
  const scopes=canonical.map(routeId=>anatomy(p,{application:'route',pressure:d.pressure,routeId},minute,owner));
  if(scopes.some(x=>!x)||legs.some((x,i)=>!eq(scopes[i].gates,[x.enterGate,x.exitGate])||
   !eq(x.gateSources,scopes[i].gates.map(n=>proof(n)?.sourceHash))))return null;
  const a={application:'circuit',routeIds:canonical,legs:structuredClone(legs),
   sourceSeals:[...new Set([form.seal,...scopes.flatMap(x=>x.sourceSeals)])],
   baseDC:Math.max(...scopes.map(x=>x.baseDC))+2};
  return d.application==='synthesis'?synthesis(d,a,scopes):a;
 }
 const route=w?.routes?.find(x=>x.id===d.routeId);
 if(!form?.source.formed||end(form.source)>minute||!route||route.integrity<route.required||route.injuries.some(x=>!x.healed)||!route.integrationSourceHash||!route.gates.every(n=>proof(n)))return null;
 const leg=form.source.candidateCircuit?.legs.find(x=>x.routeId===route.id&&x.workSeal===route.integrationSourceHash);
 if(!leg)return null;
 const law=W.pressure({load:route.load,segments:route.segments.length,flawed:route.gates.filter(n=>gates[n-1].quality==='Flawed').length,seaPurity:p.originalMeridianSea.sea.purity,minutes:15});
 return {application:'route',routeId:route.id,gates:route.gates,segments:route.segments,sourceSeals:[form.seal,leg.mapSeal,leg.workSeal,...leg.gateSources],baseDC:law.dc};
}
// Bounded pressure-control work, not a new external technique. Every
// pulse contributes its own real reserve cost; all must pass through the
// same source-verified anatomy. The existing 1–3 pressure scope is NOT
// a universal limit on high-stage circulation.
function pattern(d,privateMode=false){
 const v=d?.pressureSequence,compound=d?.compoundReturnDemonstration;
 if(v===undefined)return compound===undefined?null:false;
 if(d.application==='qi-strike'||!Array.isArray(v)||v.length<3||v.length>6||
  !v.every(x=>int(x,1,3))||v[0]!==v.at(-1)||Math.max(...v)!==d.pressure||
  v.some((x,i)=>i>0&&x===v[i-1])||(!privateMode&&!prose(d.actualPressureTransitionObservation))||
  d.unassistedPressureTransitions!==true||d.noAdditionalAnatomyOrExternalOutput!==true||
  (d.independentlyDesignedPressureSequence===true&&!prose(d.actualIndependentPressureDesignObservation)))
  return false;
 const changes=v.slice(1).map((x,i)=>Math.sign(x-v[i])),
  reversals=changes.filter((x,i)=>i>0&&x!==changes[i-1]).length,
  symmetric=eq(v,[...v].reverse()),levels=new Set(v).size;
 // A fresh, witnessed compound workload can demonstrate two distinct
 // completed controlled returns within one actual paid session. It is
 // not a private scheduler shortcut or a caller-selected success.
 if(compound!==undefined&&(compound!==true||privateMode||!prose(d.actualDistinctReturnCountertests)||v[2]!==v[0]||v.length!==6||v[1]===v[3]||levels!==3||reversals<2||d.independentlyDesignedPressureSequence===true))return false;
 return {sequence:[...v],load:v.reduce((a,b)=>a+b,0),peak:Math.max(...v),levels,reversals,symmetric,
  independentlyDesigned:d.independentlyDesignedPressureSequence===true,...(compound?{compound:true}:{})};
}
const details=q=>q.witness?.details??q.privateExercise;
const rowPattern=q=>pattern(details(q),q.privateExercise!==undefined);
function mastery(history,scope,minute){
 let degree=0,seals=[],stable=[],adverse=-1,current=[],pressure=0,adaptations=[],integrations=[],innovations=[],peakProof=[];
 const raise=(n,r)=>{if(n>degree){degree=n;seals=[...new Set([...seals,...r.map(x=>x.seal)])];}};
 for(const row of history){const q=row.source;if(q.completedMinute>minute||!q.accepted||!eq(q.scope,scope))continue;
  raise(1,[row]);if(!q.check?.success){adverse=q.completedMinute;current=[];pressure=0;continue;}
  raise(2,[row]);const prior=stable.find(x=>details(x.source).pressure===details(q).pressure),varied=stable.find(x=>details(x.source).pressure!==details(q).pressure);
  if(prior||varied)raise(3,[prior||varied,row]);if(varied)raise(4,[varied,row]);
  const clean=['strong','exceptional'].includes(q.check.degree)&&(q.privateExercise!==undefined||details(q).controlledReturn===true);
  if(clean){const other=stable.find(x=>details(x.source).pressure!==details(q).pressure&&['strong','exceptional'].includes(x.source.check.degree));
   if(other)raise(5,[other,row]);
   const fresh=stable.find(x=>x.source.startMinute>=adverse&&details(x.source).pressure!==details(q).pressure&&['strong','exceptional'].includes(x.source.check.degree));
   if(fresh&&q.startMinute>=adverse){const tested=Math.max(details(q).pressure,details(fresh.source).pressure);if(tested>=pressure){pressure=tested;current=[fresh.seal,row.seal];}}
  }
  const form=rowPattern(q),fresh=x=>x.source.startMinute>=adverse;
  if(form?.compound&&clean&&q.check.degree==='exceptional'&&q.startMinute>=adverse){
   raise(5,[row]);raise(6,[row]);adaptations.push(row);
   if(form.peak>=pressure){pressure=form.peak;current=[row.seal];}
  }
  if(clean&&form&&degree>=5&&q.startMinute>=adverse){
   // Adaptation is a complete changed-pressure return, not another
   // counted single-pressure success. Higher proofs use earlier actual
   // same-scope patterns and preserve every source seal.
   const base=stable.find(x=>fresh(x)&&!rowPattern(x.source)&&['strong','exceptional'].includes(x.source.check.degree));
   if(base&&form.levels>=2&&form.reversals>=1){raise(6,[base,row]);adaptations.push(row);}
   const adapted=adaptations.find(x=>x!==row&&fresh(x)&&x.source.completedMinute<=q.startMinute&& !eq(rowPattern(x.source).sequence,form.sequence));
   if(degree>=6&&adapted&&form.levels===3&&form.reversals>=2){raise(7,[adapted,row]);integrations.push(row);}
   const integrated=integrations.find(x=>x!==row&&fresh(x)&&x.source.completedMinute<=q.startMinute);
   const known=stable.some(x=>eq(rowPattern(x.source)?.sequence,form.sequence));
   if(degree>=7&&integrated&&!known&&form.independentlyDesigned&&!form.symmetric&&form.levels===3&&form.reversals>=2){raise(8,[integrated,row]);innovations.push(row);}
   const tested=innovations.find(x=>x!==row&&fresh(x)&&x.source.completedMinute<=q.startMinute&&eq(rowPattern(x.source)?.sequence,form.sequence));
   const context=require('./situational-difficulty').forActor(details(q),'operation');
   const conditions=c=>(c?.factors??[]).map(x=>[x.axis,x.level]).filter(x=>x[1]!=='neutral').sort((a,b)=>a[0].localeCompare(b[0]));
   if(degree>=8&&tested&&form.independentlyDesigned&&form.peak===3&&q.check.degree==='exceptional'&&tested.source.check.degree==='exceptional'&&q.check.dc>=tested.source.check.dc&&
    !eq(conditions(require('./situational-difficulty').forActor(details(tested.source),'operation')),conditions(context))){
    raise(9,[tested,row]);peakProof=[tested.seal,row.seal];
   }
  }
  stable.push(row);
 }
 return {scope:structuredClone(scope),degree,sourceSeals:seals,currentSourceSeals:current,verifiedPressure:pressure,currentlyApplicable:degree>=5&&(current.length===2||current.length===1&&history.some(r=>r.seal===current[0]&&rowPattern(r.source)?.compound===true)),noStageOrTechnique:true,...(adaptations.length?{adaptationSourceSeals:adaptations.map(x=>x.seal)}:{}),...(integrations.length?{integrationSourceSeals:integrations.map(x=>x.seal)}:{}),...(innovations.length?{innovationSourceSeals:innovations.map(x=>x.seal)}:{}),...(peakProof.length?{peakProof}: {})};
}
function profiles(p,minute){const history=rows(p),scopes=[];for(const {source:q} of history)if(q.accepted&&q.scope.application!=='qi-strike'&&q.completedMinute<=minute&&!scopes.some(x=>eq(x,q.scope)))scopes.push(q.scope);return scopes.map(x=>mastery(history,x,minute));}
function plan(p,q,energy,history){
 const internal=q.privateExercise!==undefined,d=details(q),scope=anatomy(p,d,q.startMinute,q.owner,internal);
 if(!scope||!eq(scope,q.scope)||energy.flow<d.pressure)return null;
 if(scope.application==='qi-strike'){
  if(d.pressureSequence!==undefined)return null;
  if(history.some(x=>x.source.scope?.application==='qi-strike'&&x.source.accepted&&x.source.check?.success))return null;
  const spec=require('./independent-original-qi-strike').candidateSpecification(),D=require('./situational-difficulty');
  const requested=d.useThousandCurrentPreparation,eligible=Number.isInteger(p.birthSource?.constitutionCatalogueVersion)&&
   p.birthSource.constitutionCatalogueVersion>=8&&require('./congenital-origins').supportsCatalogue(p.birthSource.constitutionCatalogueVersion,8);
  if(requested!==undefined&&(requested!==true||!eligible))return null;
  const preparation=eligible&&(requested===true||internal)?require('./meridian-thousand-current').strikePreparation(p.mechanicalFoundation?.congenitalPhenotype,history,q.startMinute):null;
  if(requested===true&&!preparation)return null;
  return {dc:D.derive(scope.baseDC,D.forActor(d,'operation')).dc,qiSpent:spec.qiCost,staminaSpent:1,control:preparation||null};
 }
 return structuralPlan(scope,d,q.startMinute,{...energy,staminaBefore:q.staminaBefore,maxStamina:q.maxStamina,...(scope.application.startsWith('thousand-current-')?{combatEpisodes:require('./meridian-thousand-current-combat').independentEpisodes(p,q.startMinute)}:{})},history,internal);
}
function structuralPlan(scope,d,minute,energy,history,privateMode=false){
 if(!scope||scope.application!==d?.application||scope.application==='qi-strike'||!int(d.pressure,1,3)||energy.flow<d.pressure)return null;
 if(['thousand-current-map','thousand-current-parallel'].includes(scope.application))
  return require('./meridian-thousand-current').plan(scope,d,minute,energy,history,privateMode);
 const form=pattern(d,privateMode);if(form===false)return null;
 const v=mastery(history,scope,minute);if(form&&!form.compound&&(!v.currentlyApplicable||v.degree<5))return null;
 const traversals=['circuit','synthesis'].includes(scope.application)?scope.legs.length:scope.application==='gate-weave'?scope.gates.length:1,
  baseQi=(form?form.load:d.pressure)*traversals+(scope.baseQi??1),control=v.currentlyApplicable&&d.pressure<=v.verifiedPressure?{sourceSeals:v.currentSourceSeals,overheadSaved:1}:null;
 // Only one unit of local exercise overhead; actual circulated pressure
 // remains paid. No effect on other techniques, reserves or gate quality.
 const D=require('./situational-difficulty');
 return {dc:D.derive(scope.baseDC+d.pressure+(form?form.reversals:0),D.forActor(d,'operation')).dc,qiSpent:baseQi-(control?.overheadSaved??0),staminaSpent:scope.baseStamina??1,control};
}
// Prospective VIII private discovery uses the original practice interval,
// choice, reserve and check. A successful real map establishes only the
// corresponding branch/pressure. No scholarly prerequisite, free
// mastery, external effect, imaginary witness or additional scheduler.
function privateThousandPlan(p,owner,minute,energy,history,body){
 const version=p.birthSource?.constitutionCatalogueVersion;
 if(!Number.isInteger(version)||version<8||
  !require('./congenital-origins').supportsCatalogue(version,8))return null;
 const T=require('./meridian-thousand-current'),branches=['lower','middle','high'],
  pairs=[['lower','middle'],['high','lower'],['high','middle']];
 function candidate(application,names,pressure){
  const branchDemands=names.map(branch=>({branch,pressure})).sort((a,b)=>a.branch<b.branch?-1:a.branch>b.branch?1:0),
   exercise={application,branchDemands,pressure,protocol:T.PRIVATE,noNewGateOrReserve:true,noExternalEffect:true},
   scope=anatomy(p,exercise,minute,owner,true);
  if(!scope)return null;
  const price=structuralPlan(scope,exercise,minute,{...energy,staminaBefore:body.staminaBefore,maxStamina:body.maxStamina,combatEpisodes:require('./meridian-thousand-current-combat').independentEpisodes(p,minute)},history,true);
  return price&&price.qiSpent<=energy.currentQi?{scope,exercise,price}:null;
 }
 // A bounded set of actual low-pressure and then higher-pressure
 // opportunities. Existing valid mapping is retained and not ground out.
 // A failed relevant exercise invalidates only the implicated branches.
 // After the available local demonstrations, resume other original work.
 for(const pressure of [1,2]){
  for(const branch of branches){
   const x=candidate(T.MAP,[branch],pressure);
   if(x&&!T.mapped(history,x.scope,x.scope.branches[0],pressure,minute))return x;
  }
  for(const pair of pairs){
   const x=candidate(T.PARALLEL,pair,pressure);
   if(!x)continue;
   const demonstrated=history.some(({source:q})=>q.accepted&&q.check?.success&&q.completedMinute<=minute&&
    eq(q.scope,x.scope)&&eq(details(q).branchDemands,x.exercise.branchDemands)&&
    eq(q.control?.mappingSeals,x.price.control.mappingSeals));
   if(!demonstrated)return x;
  }
 }
 return null;
}
// Proposed private tests, not invented observations. Actual check establishes result.
function privatePlan(p,owner,minute,energy,history,site,region,version=1){
 const candidates=[1,37,73].map(gate=>({application:'gate',gate}));
 const sea=p.originalMeridianSea?.attempts?.find(x=>x.source.formed&&x.source.stageAfter===4);
 if(sea)candidates.push({application:'sea',seaFormationSeal:sea.seal,noNewQiOrReserveExpansion:true});
 const web=p.originalMeridianWeb,form=web?.sessions?.find(x=>x.seal===web.originalStageFiveSourceHash);
 for(const r of web?.routes||[])candidates.push({application:'route',routeId:r.id});
 if(form?.source.candidateCircuit?.legs)candidates.push({application:'circuit',circuitRouteIds:form.source.candidateCircuit.legs.map(x=>x.routeId),noParallelFlowOrNewPassage:true});
 if(version===2){
  if(owner!=='advanced')return null;
  candidates.length=0;
  const r=p.originalMeridianAdvanced;
  for(const [application,stage] of Object.entries(ADVANCED)){
   const a=r?.achieved?.[stage],form=r?.sessions?.find(x=>x.seal===a?.originalSourceHash),route=web?.routes?.find(x=>x.originalMapSourceHash===a?.originalRouteHash);
   if(!a||!form||!route||end(form.source)>minute)continue;
   const d={application,routeId:route.id,advancedFormationSeal:form.seal,noNewStructureOrExternalEffect:true};
   if(application==='intent')d.noSeparateIntentProjection=true;
   if(['physique','resonance'].includes(application)){d.tissue=a.originalTissue;d.noTissueGrowthOrHealing=true;}
   if(application==='resonance'){if(!a.resonance||a.resonance.completedMinute>minute)continue;d.resonanceSeal=a.resonance.sourceSeal;}
   if(application==='domain'){
    // A private boundary exercise is local to the exact earned site and
    // region. It neither projects a Domain nor invents external resistance.
    if(site!==a.physicalSite||region!==form.source.offscreenOpportunity?.sourceRegionId)continue;
    Object.assign(d,{location:site,radiusMetres:a.radiusMetres,environmentBiome:a.environmentalBiome,noPeopleTerritoryOrEnvironmentControlled:true});
   }
   if(application==='constitution')Object.assign(d,{tissue:a.originalTissue,noHealingOrImmortalityClaim:true});
   candidates.push(d);
  }
  // Alternate actual earned scopes before repeating one. Preserve all v1
  // selection history by applying this rule only to the new protocol.
  const latest=d=>history.findLast(x=>x.source.scope?.application===d.application)?.source.completedMinute??-1;
  candidates.sort((a,b)=>latest(a)-latest(b));
 }
 for(const basis of candidates){
  const scope=anatomy(p,{...basis,pressure:1},minute,owner,true);if(!scope)continue;
  const profile=mastery(history,scope,minute);
  if(profile.degree>=7&&profile.currentlyApplicable)continue;
  const prior=history.filter(x=>eq(x.source.scope,scope)&&x.source.accepted),adverse=prior.findLast(x=>!x.source.check?.success)?.source.completedMinute??-1,
   fresh=prior.filter(x=>x.source.startMinute>=adverse&&['strong','exceptional'].includes(x.source.check?.degree)&&!rowPattern(x.source));
  let exercise={...basis,protocol:version===2?'source-owned-private-meridian-advanced-v2':'source-owned-private-meridian-circulation-v1',pressure:fresh.some(x=>details(x.source).pressure===1)?2:1,noExternalEffect:true};
  if(profile.currentlyApplicable&&profile.degree>=5){
   const sequence=profile.degree===5?[1,2,1]:[1,3,2,1,2,1];
   exercise={...exercise,pressure:Math.max(...sequence),pressureSequence:sequence,unassistedPressureTransitions:true,noAdditionalAnatomyOrExternalOutput:true};
  }
  const price=structuralPlan(scope,exercise,minute,energy,history,true);
  if(price&&price.qiSpent<=energy.currentQi)return {scope,exercise,price};
 }
 return null;
}
// Study uses the same original Qi Strike anatomy, DC and paid practical
// resolution as a witnessed demonstration; no additional progression owner.
function privateTechniquePlan(p,owner,minute,energy,history){
 const exercise={application:'qi-strike',gate:1,pressure:1,protocol:'source-owned-private-qi-strike-study-v1',noExternalEffect:true};
 const scope=anatomy(p,exercise,minute,owner,true);
 if(!scope)return null;
 const price=plan(p,{owner,startMinute:minute,privateExercise:exercise,scope},energy,history);
 return price&&price.qiSpent<=energy.currentQi?{scope,exercise,price}:null;
}
function privateEvidence(s,p,q,energy,history){
 const x=q.offscreenOpportunity,study=q.privateExercise?.protocol==='source-owned-private-qi-strike-study-v1',Offscreen=require('../world/independent-original-power-days');
 if(q.system!=='meridian'||q.witness!==undefined||q.startMinute!==q.day*1440+600||s.world.minutes<(q.day+1)*1440||
  !x||x.privatePhysicalSite!==q.site||!eq(x.originalShiftProof,q.shift)||q.originalSceneHash!==hash(x)||q.witnessHash!==q.originalSceneHash||
  !(study?Offscreen.verifyStudyEvidence(s,p,q):Offscreen.verifyEvidence(s,p,q)))return false;
 if(study){
  if(require('../world/lived-places').location(s,q.site)?.biome!=='settlement')return false;
  const expected=privateTechniquePlan(p,q.owner,q.startMinute,energy,history);
  return !!expected&&eq(expected.exercise,q.privateExercise)&&eq(expected.scope,q.scope);
 }
 if(q.privateExercise?.protocol==='source-owned-private-thousand-current-v1'){
  const expected=privateThousandPlan(p,q.owner,q.startMinute,energy,history,{staminaBefore:q.staminaBefore,maxStamina:q.maxStamina});
  return !!expected&&eq(expected.exercise,q.privateExercise)&&eq(expected.scope,q.scope);
 }
 const version=q.privateExercise?.protocol==='source-owned-private-meridian-advanced-v2'?2:1;
 const expected=privatePlan(p,q.owner,q.startMinute,energy,history,q.site,x.sourceRegionId,version);
 return !!expected&&eq(expected.exercise,q.privateExercise)&&eq(expected.scope,q.scope);
}
function witnessValid(q,p){
 const w=q.witness,d=w?.details,E=require('../engine');
 return w?.type==='story'&&d?.origin===WITNESS&&d.actorId===p.actorId&&d.location===q.site&&
 w.day===E.day({world:{minutes:q.startMinute}})&&w.time===E.clock({world:{minutes:q.startMinute}})&&prose(w.text)&&
 prose(d.actualCirculationObservation)&&prose(d.actualPressureLimit)&&prose(d.controlledReturnObservation)&&d.controlledReturn===true&&d.noExternalEffect===true&&
 (d.application!=='qi-strike'||d.techniqueId==='qi_strike'&&d.noLivingTargetOrDamage===true&&
  prose(d.actualControlledContactObservation)&&prose(d.actualReinforcementObservation)&&
  d.noSustainedReinforcementOrSecondTechnique===true);
}
function constitutionalControl(s,p,q){
 // Already verified original actor; older fixtures and catalogue 1
 // have no expanded constitutional anatomy.
 return s.mechanicsVersion===2&&require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,2)?
  require('./congenital-phenotype').circulationControl(p.mechanicalFoundation.congenitalPhenotype,q.scope,details(q)):0;
}
function techniqueModifier(s,p,q){
 const basic=q.scope?.application==='qi-strike',preparation=basic&&q.control?.origin==='candidate-thousand-current-first-gate-preparation-v1'?q.control.learningBonus:0;
 if(q.techniqueAptitude===undefined&&q.manuscriptGuidance===undefined)return preparation;
 const T=require('./technique-architecture');
 let bonus=0;
 if(q.manuscriptGuidance!==undefined){
  const proof=basic&&T.techniqueGuidance(s,p,'qi_strike',null,q.startMinute,undefined,q.manuscriptGuidance);
  if(!proof)throw Error('Altered original Qi Strike manuscript guidance');bonus=proof.bonus;
 }
 return preparation+bonus+(q.techniqueAptitude===undefined?0:T.learningModifier(s,p,'meridian',basic?'acquisition':null,q.techniqueAptitude));
}
function markTechnique(s,p,q){
 if(q.scope?.application!=='qi-strike')return;
 const T=require('./technique-architecture'),guidance=T.techniqueGuidance(s,p,'qi_strike',null,q.startMinute,undefined);
 if(guidance)q.manuscriptGuidance=guidance;
 if(p.mechanicalFoundation?.unassessedPotential?.comprehension!==undefined){
  const proof=T.learningEvidence(s,p,'meridian','acquisition');
  if(proof)q.techniqueAptitude=proof;
 }
}
function containmentLoss(s,p,q,check,cost){
 // Keep the old VM and historical protocol dependency unchanged.
 return s.mechanicsVersion===2&&p.birthSource?.constitutionCatalogueVersion>=7&&q.scope?.application==='sea'?
  require('./meridian-shared-original-sea').containmentLeak(s,p.actorId,q.scope,details(q).pressure,check,q.energyBefore.currentQi,cost):undefined;
}
function replay(s,p,row,owner,energy,previousEnd){
 const q=row?.source,b=s.table?.combatants?.['npc_'+p.id];if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.owner!==owner||!keys[owner]||
 q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||q.originalCombatEntrySeal!==b?.npcOrigin?.seal||
 !int(q.startMinute,previousEnd,s.world.minutes)||q.day!==Math.floor(q.startMinute/1440)||q.completedDay!==Math.floor(q.completedMinute/1440)||
 q.completedMinute!==end(q)||q.completedMinute>s.world.minutes||
 (q.offscreenOpportunity===undefined?(q.privateExercise!==undefined||q.witnessHash!==hash(q.witness)||!witnessValid(q,p)):!privateEvidence(s,p,q,energy,rows(p).filter(x=>x.source.completedMinute<=q.startMinute)))||
 !require('../world/person-presence').historicalEmergentShift(p,q.shift,q.site,q.startMinute)||
 !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||q.chance!==require('../world/independent-offscreen-meridian').chance({personality:q.personality,fatigue:q.fatigue})||
 !eq(q.energyBefore,energy)||!int(q.staminaBefore,1,q.maxStamina)||!eq(q.woundsBefore,[0,0,0]))return null;
 if(['thousand-current-map','thousand-current-parallel'].includes(q.scope?.application)&&
  !eq(require('./congenital-phenotype').actorProfile(s,p.actorId),p.mechanicalFoundation?.congenitalPhenotype))return null;
 const history=rows(p).filter(x=>x.source.completedMinute<=q.startMinute);
 if(rows(p).filter(x=>x.source.witnessHash===q.witnessHash).length>1)return null;
 const sp=plan(p,q,energy,history);if(!sp||q.staminaBefore<sp.staminaSpent||energy.currentQi<sp.qiSpent||!eq(q.control,sp.control))return null;
 const skill=require('./independent-candidate-skills').timeline(p).before('cultivation',q.startMinute),rng={rngState:q.rngBefore},choice=C.die(rng,100),accepted=choice<=q.chance;
 if(q.choice!==choice||q.accepted!==accepted||q.actualMinutes!==(accepted?15:5)||q.candidateSkillRank!==skill.rank)return null;
 let learning;try{learning=techniqueModifier(s,p,q);}catch{return null;}
 const check=accepted?C.resolvedCheck(C.die(rng,20),Math.floor((p.mechanicalFoundation.baselineAttributes[q.scope.attribute??'wis']-10)/2)+2*skill.rank+constitutionalControl(s,p,q)+learning,sp.dc):null;
 const cost=accepted?sp.qiSpent:0,sta=accepted?sp.staminaSpent:0,
  leak=containmentLoss(s,p,q,check,cost),after={...energy,currentQi:energy.currentQi-cost-(leak?.actualLoss??0)};
 if(!eq(q.containmentLeak,leak))return null;
 if(accepted){if(!eq(q.skillBefore,skill))return null;require('../engine').applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillAfter,skill))return null;}
 else if(q.skillBefore!==undefined||q.skillAfter!==undefined)return null;
 return eq(q.check,check)&&q.rngAfter===rng.rngState&&q.qiSpent===cost&&eq(q.energyAfter,after)&&q.staminaAfter===q.staminaBefore-sta&&eq(q.woundsAfter,check?.degree==='severe failure'?[1,0,0]:[0,0,0])?after:null;
}
function afterDaily(s,ctx){
 const p=ctx.actor,b=ctx.body,day=ctx.workDay,minute=day*1440+600,
  Skills=require('./independent-candidate-skills'),Early=require('./independent-original-discipline-preparation'),Offscreen=require('../world/independent-original-power-days');
 const study=ctx.dailyActivity?.action==='study';
 if(s.mechanicsVersion!==2||s.world.minutes!==(day+1)*1440||(!study&&ctx.dailyActivity?.action!=='practice')||ctx.dailyActivity?.focus!=='meridian'||study&&ctx.loc?.biome!=='settlement'||
  ctx.condition?.workAndOrdinaryPracticeBlocked||!b?.npcOrigin?.seal||b.status!=='ok'||b.stamina<1||!eq(b.wounds,[0,0,0])||
  Early.candidateUsedDay(p)>=day||!Skills.timeline(p).available(minute,minute+15))return null;
 const selected=require('../world/independent-meridian-night-qi').active(p,true);
 if(!selected||!keys[selected[0]])return null;
 const [owner,r]=selected,verify=require('../world/independent-meridian-'+owner).verify,history=rows(p);
 const previous=Math.max((r.sessions||r.attempts||[]).at(-1)?.source?.startMinute===undefined?0:end((r.sessions||r.attempts).at(-1).source),r.rests?.at(-1)?.source.completedMinute??0);
 if(previous>minute||(r.rests||[]).length>=480||history.some(x=>x.source.offscreenOpportunity!==undefined&&x.source.day===day)||!verify(s,p)||!Skills.verifySources(s,p))return null;
 const x=Offscreen.opportunityEvidence(ctx,'meridian'),h=hash(x);
 const selectedPlan=study?privateTechniquePlan(p,owner,minute,r.energy,history):(privateThousandPlan(p,owner,minute,r.energy,history,{staminaBefore:b.stamina,maxStamina:b.maxStamina})??privatePlan(p,owner,minute,r.energy,history,ctx.site,x.sourceRegionId,2)??privatePlan(p,owner,minute,r.energy,history));if(!selectedPlan||b.stamina<selectedPlan.price.staminaSpent)return null;
 const {scope,exercise,price:sp}=selectedPlan,
  skill=Skills.at(p,'meridian',minute),rng={rngState:p.rngState},chance=require('../world/independent-offscreen-meridian').chance(p);
 const q={origin:ORIGIN,system:'meridian',owner,actorId:p.actorId,individualOriginHash:p.originHash,originalCombatEntrySeal:b.npcOrigin.seal,
  site:ctx.site,shift:structuredClone(ctx.originalShift),day,startMinute:minute,offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,witnessHash:h,
  privateExercise:exercise,scope,energyBefore:structuredClone(r.energy),personality:p.personality,fatigue:p.fatigue,chance,rngBefore:p.rngState,
  staminaBefore:b.stamina,maxStamina:b.maxStamina,woundsBefore:[...b.wounds],candidateSkillRank:skill.rank};
 if(history.some(x=>x.source.witnessHash===h)||!privateEvidence(s,p,q,r.energy,history))return null;
 markTechnique(s,p,q);
 q.choice=C.die(rng,100);q.accepted=q.choice<=chance;q.actualMinutes=q.accepted?15:5;q.completedMinute=minute+q.actualMinutes;q.completedDay=Math.floor(q.completedMinute/1440);
 q.control=sp.control;q.check=q.accepted?C.resolvedCheck(C.die(rng,20),Math.floor((p.mechanicalFoundation.baselineAttributes[scope.attribute??'wis']-10)/2)+2*skill.rank+constitutionalControl(s,p,q)+techniqueModifier(s,p,q),sp.dc):null;
 q.qiSpent=q.accepted?sp.qiSpent:0;
 if(q.accepted){q.skillBefore=structuredClone(skill);require('../engine').applySkillPractice(skill,q.check.success?2:1,Math.floor(day/6));q.skillAfter=skill;}
 const bodyBefore=structuredClone(b),logBefore=structuredClone(s.log),oldRests=r.rests;
 const leak=containmentLoss(s,p,q,q.check,q.qiSpent);
 if(leak!==undefined)q.containmentLeak=leak;
 q.rngAfter=rng.rngState;q.staminaAfter=b.stamina-(q.accepted?sp.staminaSpent:0);q.energyAfter={...r.energy,currentQi:r.energy.currentQi-q.qiSpent-(leak?.actualLoss??0)};
 try{
  b.stamina=q.staminaAfter;if(q.check?.degree==='severe failure')require('./combat').harm(s,b,2,{privateDisplay:true});q.woundsAfter=[...b.wounds];
  (r.rests||=[]).push({source:q,seal:hash(q)});r.energy=structuredClone(q.energyAfter);p.rngState=q.rngAfter;
  if(!verify(s,p)||!Skills.verifySources(s,p))throw Error('Private Meridian circulation failed original source replay');
 }catch(e){if(r.rests?.at(-1)?.source===q)r.rests.pop();if(!oldRests)delete r.rests;r.energy=q.energyBefore;p.rngState=q.rngBefore;for(const k of Object.keys(b))delete b[k];Object.assign(b,bodyBefore);s.log=logBefore;throw e;}
 return {kind:'meridian-private-scoped-circulation',system:'meridian',independentlyAccepted:q.accepted,actualOriginalCheck:!!q.check,success:!!q.check?.success,
  actualQiSpent:q.qiSpent,...(leak?{containmentQiLost:leak.actualLoss}:{}),actualStaminaSpent:q.staminaBefore-q.staminaAfter,noAdditionalTime:true,noPlayerKnowledge:true,
  ...(study?{techniqueId:'qi_strike',learned:!!q.check?.success,noAutomaticStageOrCombatGrant:true}:{noStageOrTechnique:true})};
}
function work(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1)||s.battle||s.encounter)throw Error('Actual candidate safe witnessed self-circulation required');
 const E=require('../engine'),World=require('./world'),Realm=require('../world/simulation'),Presence=require('../world/person-presence'),w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],b=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location;
 const present=p&&Presence.resolve(w,actorId,site,day,minute%1440);
 if(!p||!require('../world/emergent-people').verify(w,p)||!life||!require('../world/independent-person-lives').verifyEntry(w,life)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!present?.presence||b?.npcOrigin?.actorId!==actorId||b.status!=='ok'||!eq(b.wounds,[0,0,0])||!require('./unified').currentNpcWoundCondition(s,actorId))throw Error('Actual present uninjured independent practitioner required');
 const selected=require('../world/independent-meridian-night-qi').active(p,true);
 if(!selected||!keys[selected[0]])throw Error('Actually earned opened Meridian anatomy required');
 const [owner,r]=selected,verify=require('../world/independent-meridian-'+owner).verify,Skills=require('./independent-candidate-skills');
 if(!verify(s,p)||!Skills.verifySources(s,p)||!Skills.timeline(p).available(minute,minute+15))throw Error('Verified unoccupied original Meridian practice interval required');
 const witness=structuredClone(s.log[witnessIndex]),scope=anatomy(p,witness.details,minute,owner),history=rows(p),previous=Math.max((r.sessions||r.attempts||[]).at(-1)?.source?.startMinute===undefined?0:end((r.sessions||r.attempts).at(-1).source),r.rests?.at(-1)?.source.completedMinute??0);
 const q={origin:ORIGIN,owner,actorId,individualOriginHash:p.originHash,originalCombatEntrySeal:b.npcOrigin.seal,site,shift:structuredClone(present.presence),day,startMinute:minute,witness,witnessHash:hash(witness),scope,energyBefore:structuredClone(r.energy),personality:p.personality,fatigue:p.fatigue,chance:require('../world/independent-offscreen-meridian').chance(p),rngBefore:p.rngState,staminaBefore:b.stamina,maxStamina:b.maxStamina,woundsBefore:[...b.wounds]};
 const skill=Skills.at(p,'meridian',minute);q.candidateSkillRank=skill.rank;
 const sp=plan(p,q,r.energy,history);
 if(!sp||!witnessValid(q,p)||minute<previous||history.some(x=>x.source.witnessHash===q.witnessHash)||(r.rests||[]).length>=480||b.stamina<sp.staminaSpent||r.energy.currentQi<sp.qiSpent)throw Error('Bounded measured circulation, opened anatomy, actual flow and sufficient Qi required');
 markTechnique(s,p,q);
 q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;q.actualMinutes=q.accepted?15:5;q.completedMinute=minute+q.actualMinutes;q.completedDay=Math.floor(q.completedMinute/1440);q.control=sp.control;
 q.check=null;q.qiSpent=0;
 if(q.accepted){const result=C.check(s,{modifier:Math.floor((p.mechanicalFoundation.baselineAttributes[q.scope.attribute??'wis']-10)/2)+2*skill.rank+constitutionalControl(s,p,q)+techniqueModifier(s,p,q),dc:sp.dc,independentRngOwner:p,privateDisplay:true,label:'Original individual bounded Meridian circulation'});q.check=C.resolvedCheck(result.roll,result.modifier,result.dc);q.qiSpent=sp.qiSpent;b.stamina-=sp.staminaSpent;q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,q.check.success?2:1,Math.floor(day/6));q.skillAfter=structuredClone(skill);if(q.check.degree==='severe failure')require('./combat').harm(s,b,2);}
 const leak=containmentLoss(s,p,q,q.check,q.qiSpent);
 if(leak!==undefined)q.containmentLeak=leak;
 q.rngAfter=p.rngState;q.staminaAfter=b.stamina;q.woundsAfter=[...b.wounds];q.energyAfter={...r.energy,currentQi:r.energy.currentQi-q.qiSpent-(leak?.actualLoss??0)};
 (r.rests||=[]).push({source:q,seal:hash(q)});r.energy=structuredClone(q.energyAfter);
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original scoped circulation failed source replay');
 return {actorId,independentlyAccepted:q.accepted,success:!!q.check?.success,elapsedMinutes:q.actualMinutes,qiSpent:q.qiSpent,...(leak?{containmentQiLost:leak.actualLoss}:{}),observableInjury:!eq(q.woundsBefore,q.woundsAfter),
  ...(scope.application==='qi-strike'?{techniqueId:'qi_strike',learned:!!q.check?.success,noAutomaticStageOrCombatGrant:true}: {noStageOrTechnique:true})};
}
module.exports=Object.freeze({ORIGIN,WITNESS,rows,anatomy,afterDaily,gateWeave,synthesis,interstitials,pattern,mastery,profiles,structuralPlan,privateTechniquePlan,plan,replay,work:(s,p)=>C.atomic(s,t=>work(t,p))});
