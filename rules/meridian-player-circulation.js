'use strict';
// Player adapter to the SAME bounded structural pressure/mastery law as
// independent practitioners. Original player anatomy and resource owners
// remain authoritative; no synthetic NPC, second reserve or learned art.
const Crypto=require('node:crypto'),C=require('./core'),E=require('../engine'),Shared=require('./independent-meridian-circulation'),
 Early=require('./meridian-early-capability'),G=require('./meridian-shared-original-gates'),
 Sea=require('./meridian-shared-original-sea'),Web=require('./meridian-web-capability'),
 W=require('./meridian-shared-original-web'),Advanced=require('./meridian-shared-original-advanced');
const ORIGIN='candidate-player-meridian-structural-circulation-v2',WITNESS='gm-witnessed-player-meridian-structural-circulation-v2',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const actor=s=>s.player.capabilityProfile?.grouped?.source?.actorId;
function gate(s,root,n,minute){
 if(!int(n,1,108))return null;
 const p=s.table.powerPhysiology.meridian,g=root.earnedGates[n-1],
  rows=n===1?p.candidateFirstGate:n<=36?p.candidateLowerGates[n]:p.candidateBandGates[n],
  r=rows?.at(-1);
 if(!int(n,1,108)||!g||!r||!eq(r.source.opened,g)||r.source.started+r.source.minutes>minute)return null;
 return {application:'gate',gate:n,quality:g.quality,sourceSeals:[r.seal],baseDC:G.gateSpec(n).actualDC+(g.quality==='Flawed'?2:0)};
}
function route(s,root,id,minute){
 const proof=Web.routeProof(s,root.earnedWeb,id,minute),r=s.table.powerPhysiology.meridian.advancedNetwork.routes[id],
  d=r.source,gs=d.gates.map(n=>gate(s,root,n,minute));
 if(gs.some(x=>!x))return null;
 const law=W.pressure({load:d.load,segments:d.segments.length,flawed:gs.filter(x=>x.quality==='Flawed').length,seaPurity:root.earnedSea.purity,minutes:15});
 return {application:'route',routeId:id,gates:d.gates,segments:d.segments,
  sourceSeals:[proof.webFormationSeal,proof.mapSeal,proof.completionSeal,...gs.flatMap(x=>x.sourceSeals)],baseDC:law.dc};
}
function scope(s,root,d,minute){
 if(!int(d?.pressure,1,3))return null;
 // A witnessed exercise belongs to exactly one original source. A
 // differently labelled anatomy claim must not be silently ignored.
 // Keep historical receipts compatible: the v2 trial witness previously
 // included an unused Sea reference for non-Sea operations, so restrict
 // new work at its entry point rather than invalidating recorded history.
 if(['thousand-current-map','thousand-current-parallel'].includes(d.application)){
  if(root.earnedGates.length!==108||!require('./congenital-origins').supportsCatalogue(s.campaign?.constitutionCatalogueVersion,8))return null;
  return require('./meridian-thousand-current').scope(require('./congenital-phenotype').playerProfile(s),d,n=>gate(s,root,n,minute));
 }
 if(d.application==='gate')return gate(s,root,d.gate,minute);
 if(d.application==='gate-weave')return Shared.gateWeave(d,root.earnedGates,n=>gate(s,root,n,minute));
 if(d.application==='sea'){
  const a=root.earnedSea;
  if(!a||a.completedMinute>minute||d.seaFormationSeal!==a.sourceSeal||!prose(d.actualReservoirDrawAndReturnObservation)||d.noNewQiOrReserveExpansion!==true)return null;
  const gs=root.earnedGates.map(g=>gate(s,root,g.number,minute));if(gs.length!==108||gs.some(x=>!x))return null;
  const law=Sea.working({...Sea.qualities(root.earnedGates),foundationQuality:s.table.powerPhysiology.meridian.foundationQuality,stability:a.formationStability,minutes:15});
  return {application:'sea',dantian:'lower',rings:a.rings,purity:a.purity,density:a.density,
   sourceSeals:[a.sourceSeal,...gs.flatMap(x=>x.sourceSeals)],baseDC:law.actualDC};
 }
 if(d.application==='route')return route(s,root,d.routeId,minute);
 if(['circuit','synthesis'].includes(d.application)){
  if(!prose(d.actualConnectedReturnObservation)||d.noParallelFlowOrNewPassage!==true)return null;
  const legs=Web.circuitProof(s,root.earnedWeb,d.circuitLegs,minute).legs,
   first=legs.reduce((a,b,i)=>b.routeId.localeCompare(legs[a].routeId)<0?i:a,0),
   canonical=[...legs.slice(first),...legs.slice(0,first)],
   scopes=canonical.map(x=>route(s,root,x.routeId,minute));
  if(scopes.some(x=>!x))return null;
  const a={application:'circuit',routeIds:canonical.map(x=>x.routeId),legs:canonical,
   sourceSeals:[...new Set(scopes.flatMap(x=>x.sourceSeals))],baseDC:Math.max(...scopes.map(x=>x.baseDC))+2};
  return d.application==='synthesis'?Shared.synthesis(d,a,scopes):a;
 }
 // Player formation receipts differ from independent formation receipts.
 // Reuse their actual verified route/tissue/plan roots, not fabricated NPC
 // structures. Resonance is a separately verified interstitial.
 const stages={intent:[6,root.earnedIntent],physique:[7,root.earnedPhysique],resonance:[7,root.earnedPhysique],domain:[8,root.earnedDomain],constitution:[9,root.earnedConstitution]},
  entry=stages[d.application];
 if(!entry)return null;
 const [stage,record]=entry,a=record?.formed;
 if(!a||a.completedMinute>minute||d.advancedFormationSeal!==a.sourceSeal||
  !prose(d.actualAdvancedControlObservation)||d.noNewStructureOrExternalEffect!==true)return null;
 const id=a.routeId??a.root?.route?.routeId;
 if(id!==d.routeId)return null;
 const local=route(s,root,id,minute),r=s.table.powerPhysiology.meridian.advancedNetwork.routes[id],extra={};
 if(!local)return null;
 if(stage===6){if(!prose(d.actualIntentContinuityObservation)||d.noSeparateIntentProjection!==true)return null;}
 if(stage===7){
  const tissue=a.root.anatomy.tissueKey;
  if(d.tissue!==tissue||!prose(d.actualLivingTissueResponseObservation)||d.noTissueGrowthOrHealing!==true)return null;
  extra.tissue=tissue;
  if(d.application==='resonance'){
   const resonance=record.resonance;
   if(!resonance||resonance.completedMinute>minute||resonance.physiqueSeal!==a.sourceSeal||
    resonance.routeSeal!==r.seal||resonance.tissue!==tissue||d.resonanceSeal!==resonance.sourceSeal||
    !prose(d.actualResonantReturnObservation))return null;
   extra.resonanceSeal=resonance.sourceSeal;
  }
 }
 if(stage===8){
  if(d.radiusMetres!==a.radiusMetres||!eq(d.environment,a.environment)||!prose(d.actualBoundaryStabilityObservation)||
   d.noPeopleTerritoryOrEnvironmentControlled!==true||d.location!==a.environment?.site)return null;
  Object.assign(extra,{radiusMetres:a.radiusMetres,environment:a.environment});
 }
 if(stage===9){
  if(!prose(d.actualMetabolicRegulationObservation)||d.noHealingOrImmortalityClaim!==true||d.constitutionPlanSeal!==a.planSeal)return null;
  extra.constitutionPlanSeal=a.planSeal;
 }
 const law=Advanced.law(stage,{kind:'practice',load:r.source.load,radius:stage===8?a.radiusMetres:3,stability:a.formationStability,minutes:15});
 return {application:d.application,stage,routeId:id,...extra,sourceSeals:[...new Set([a.sourceSeal,a.formSeal??a.interfaceSeal??a.planSeal,...local.sourceSeals,...(extra.resonanceSeal?[extra.resonanceSeal]:[])])],
  baseDC:law.dc,attribute:law.attribute,baseQi:law.qiSpent,baseStamina:law.staminaSpent};
}
function witness(s,w,minute,site){
 const d=w?.details,clock={world:{minutes:minute}};
 return w?.type==='story'&&d?.origin===WITNESS&&d.actorId===actor(s)&&d.location===site&&
 w.day===E.day(clock)&&w.time===E.clock(clock)&&prose(w.text)&&prose(d.actualCirculationObservation)&&
 prose(d.actualPressureLimit)&&prose(d.controlledReturnObservation)&&d.controlledReturn===true&&d.noExternalEffect===true;
}
function exclusiveScope(d){
 if(!d)return false;
 const sourceKeys=['gate','weaveGates','routeId','seaFormationSeal','circuitLegs','advancedFormationSeal','resonanceSeal','tissue','radiusMetres','environment','constitutionPlanSeal','branchDemands'];
 const allowed={
  'thousand-current-map':['branchDemands'],'thousand-current-parallel':['branchDemands'],
  gate:['gate'],'gate-weave':['weaveGates'],synthesis:['circuitLegs'],sea:['seaFormationSeal'],route:['routeId'],circuit:['circuitLegs'],
  intent:['routeId','advancedFormationSeal'],physique:['routeId','advancedFormationSeal','tissue'],resonance:['routeId','advancedFormationSeal','tissue','resonanceSeal'],
  domain:['routeId','advancedFormationSeal','radiusMetres','environment'],
  constitution:['routeId','advancedFormationSeal','constitutionPlanSeal']
 }[d.application];
 return Array.isArray(allowed)&&sourceKeys.every(k=>d[k]===undefined||allowed.includes(k));
}
function bodyReady(s){
 const p=s.player,b=s.table?.combatants?.player;
 return !s.battle&&!s.encounter&&!s.table?.activeTacticalPursuit&&!!b&&b.status==='ok'&&
  eq(b.wounds,[0,0,0])&&!b.ward&&!b.candidateMeridianReinforcement&&!p.conditions?.length&&
  p.stamina===b.stamina&&int(p.meridian.stability,35,100);
}
// Readiness is not mastery. Preserve earned history even when current
// injury, disconnected anatomy, location or an empty reserve prevents
// another exercise. This is a read-only view of the original owners.
function scopeAvailability(s,root,history,profile){
 const a=profile.scope,previous=history.findLast(x=>eq(x.source.scope,a)),minute=s.world.minutes;
 let current=null;
 try{
  current=scope(s,root,{...previous.source.witness.details,location:s.world.location},minute);
 }catch{
  // The root and history were already replayed. routeProof can reject a
  // currently disconnected/unsafe route without erasing its earlier proof.
 }
 const anatomyReady=!!current&&eq(current,a),healthy=bodyReady(s),p=s.player;
 const pressureOptions=[];
 if(anatomyReady&&healthy){
  for(let pressure=1;pressure<=3;pressure++){
   const d=a.application.startsWith('thousand-current-')?{...previous.source.witness.details,pressure,branchDemands:a.branches.map(b=>({branch:b.branch,pressure}))}:{application:a.application,pressure};
   const plan=Shared.structuralPlan(current,d,minute,{flow:p.meridian.flow,staminaBefore:p.stamina,maxStamina:s.table.combatants.player.maxStamina,...(a.application.startsWith('thousand-current-')?{combatEpisodes:combatEpisodes(s,minute)}:{})},history);
   if(plan)pressureOptions.push({pressure,qiRequired:plan.qiSpent,staminaRequired:plan.staminaSpent,
    affordable:p.qi>=plan.qiSpent&&p.stamina>=plan.staminaSpent});
  }
 }
 return {application:a.application,sourceSeals:a.sourceSeals,anatomyReady,bodyReady:healthy,
  pressureOptions,canAttempt:pressureOptions.some(x=>x.affordable),noSuccessGuaranteed:true};
}
function rows(s){return s.table?.meridianStructuralCirculation??[];}
function combatEpisodes(s,minute){return require('./meridian-thousand-current-combat').episodes(s.table?.tacticalEncounterHistory??[],minute);}
function verify(s,root=Early.permanent(s)){
 const list=rows(s);if(!Array.isArray(list)||list.length>480)throw Error('Invalid player structural circulation archive');
 const history=[],seen=new Set();let end=0;
 for(const row of list){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==ORIGIN||x.actorId!==actor(s)||!int(x.startMinute,end,s.world.minutes)||
   x.completedMinute!==x.startMinute+15||x.completedMinute>s.world.minutes||x.accepted!==true||
   !witness(s,x.witness,x.startMinute,x.site)||x.witnessHash!==hash(x.witness)||seen.has(x.witnessHash))
   throw Error('Player structural circulation source or chronology differs');
  const a=scope(s,root,x.witness.details,x.startMinute),sp=Shared.structuralPlan(a,x.witness.details,x.startMinute,{flow:x.flow,staminaBefore:x.staminaBefore,maxStamina:x.maxStamina,...(a?.application.startsWith('thousand-current-')?{combatEpisodes:combatEpisodes(s,x.startMinute)}:{})},history);
  if(!a||!eq(a,x.scope)||!sp||!eq(sp.control,x.control)||!int(x.flow,1,100000)||
   !int(x.attribute,1,30)||!int(x.skillBefore?.rank,0,5)||!int(x.skillBefore?.xp,0,10000000)||
   !int(x.rngBefore,1,0xffffffff)||!int(x.qiBefore,sp.qiSpent,100000)||!int(x.staminaBefore,sp.staminaSpent,100000)||
   x.qiSpent!==sp.qiSpent||x.staminaSpent!==sp.staminaSpent||
   x.staminaAfter!==x.staminaBefore-sp.staminaSpent||!eq(x.woundsBefore,[0,0,0]))
   throw Error('Player structural circulation anatomy or resource proof differs');
  const rng={rngState:x.rngBefore},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,Math.floor((x.attribute-10)/2)+2*x.skillBefore.rank+
    require('./congenital-phenotype').circulationControl(require('./congenital-phenotype').playerProfile(s),a,x.witness.details),sp.dc)},
   skill=structuredClone(x.skillBefore);
  E.applySkillPractice(skill,check.success?2:1,Math.floor(x.startMinute/8640));
  const leak=Sea.containmentLeak(s,x.actorId,a,x.witness.details.pressure,check,x.qiBefore,sp.qiSpent);
  if(!eq(leak,x.containmentLeak)||x.qiAfter!==x.qiBefore-sp.qiSpent-(leak?.actualLoss??0))
   throw Error('Player structural circulation resource proof differs (containment return)');
  if(!eq(check,x.check)||x.rngAfter!==rng.rngState||!eq(skill,x.skillAfter)||
   x.rollHash!==hash(x.rollEvent)||x.rollEvent?.type!=='roll'||!eq(x.rollEvent.details,check)||
   x.rollEvent.day!==x.witness.day||x.rollEvent.time!==x.witness.time||
   !eq(x.woundsAfter,check.degree==='severe failure'?[1,0,0]:[0,0,0]))
   throw Error('Player structural circulation actual check or consequence differs');
  history.push(row);seen.add(x.witnessHash);end=x.completedMinute;
 }
 return history;
}
function status(s){
 if(s.mechanicsVersion!==2)throw Error('Candidate structural circulation required');
 // Early.permanent already replays this archive when present.
 const root=Early.permanent(s),history=rows(s),scopes=[];
 for(const r of history)if(!scopes.some(x=>eq(x,r.source.scope)))scopes.push(r.source.scope);
 const profiles=scopes.map(a=>Shared.mastery(history,a,s.world.minutes));
 return {profiles,availability:profiles.map(p=>scopeAvailability(s,root,history,p)),interstitials:Shared.interstitials(history,s.world.minutes,root.earnedPhysique?.resonance),noStageOrTechnique:true};
}
function work(s,{witnessIndex,...extra}={}){
 return C.atomic(s,t=>{
  if(t.mechanicsVersion!==2||Object.keys(extra).length||!int(witnessIndex,0,t.log.length-1)||t.battle||t.encounter||t.table?.activeTacticalPursuit)
   throw Error('Safe witnessed player structural circulation required');
  const root=Early.permanent(t),history=verify(t,root),p=t.player,b=t.table?.combatants?.player,
   minute=t.world.minutes,site=t.world.location,w=structuredClone(t.log[witnessIndex]);
  if(!witness(t,w,minute,site)||history.length>=480||history.some(x=>x.source.witnessHash===hash(w))||
   minute<(history.at(-1)?.source.completedMinute??0))throw Error('Current unique structural circulation witness required');
  if(!exclusiveScope(w.details))throw Error('One original structural circulation scope required');
  const a=scope(t,root,w.details,minute);
  if(a?.application.startsWith('thousand-current-')&&combatEpisodes(t,minute).length)require('./tactical-actions').clockCarry(t);
  const sp=Shared.structuralPlan(a,w.details,minute,{flow:p.meridian.flow,staminaBefore:b?.stamina,maxStamina:b?.maxStamina,...(a?.application.startsWith('thousand-current-')?{combatEpisodes:combatEpisodes(t,minute)}:{})},history);
  if(!sp||!bodyReady(t)||!int(b.stamina,sp.staminaSpent,100000)||!int(p.qi,sp.qiSpent,100000))
   throw Error('Bounded measured circulation, earned structure and sufficient actual Qi and Stamina required');
  const x={origin:ORIGIN,actorId:actor(t),site,startMinute:minute,completedMinute:minute+15,accepted:true,
   witness:w,witnessHash:hash(w),scope:a,flow:p.meridian.flow,control:sp.control,
   attribute:C.int(p.attributes[a.attribute??'wis'],'Original structural attribute',1,30),
   skillBefore:structuredClone(p.skills.cultivation),rngBefore:t.rngState,qiBefore:p.qi,qiSpent:sp.qiSpent,
   staminaBefore:b.stamina,staminaSpent:sp.staminaSpent,woundsBefore:[...b.wounds],
   ...(a.application.startsWith('thousand-current-')?{maxStamina:b.maxStamina}:{})};
  p.qi-=sp.qiSpent;b.stamina-=sp.staminaSpent;p.stamina=b.stamina;
  x.check=C.check(t,{modifier:Math.floor((x.attribute-10)/2)+2*x.skillBefore.rank+
   require('./congenital-phenotype').circulationControl(require('./congenital-phenotype').playerProfile(t),a,w.details),dc:sp.dc,label:'Original bounded Meridian structural circulation'});
  x.rollEvent=structuredClone(t.log.at(-1));x.rollHash=hash(x.rollEvent);x.rngAfter=t.rngState;
  require('./earned-practice').award(t,{skill:'cultivation',check:x.check,risky:true});x.skillAfter=structuredClone(p.skills.cultivation);
  if(x.check.degree==='severe failure')require('./combat').harm(t,b,2);
  const leak=Sea.containmentLeak(t,x.actorId,a,w.details.pressure,x.check,x.qiBefore,sp.qiSpent);
  if(leak!==undefined){x.containmentLeak=leak;p.qi-=leak.actualLoss;}
  x.qiAfter=p.qi;x.staminaAfter=b.stamina;x.woundsAfter=[...b.wounds];
  const row={source:x,seal:hash(x)};(t.table.meridianStructuralCirculation||=[]).push(row);
  E.advance(t,15);require('./world').finalizeTime(t,minute);require('./unified').sync(t,{source:'legacy'});
  verify(t);
  return {check:x.check,qiSpent:x.qiSpent,...(leak?{containmentQiLost:leak.actualLoss}:{}),staminaSpent:x.staminaSpent,elapsedMinutes:15,mastery:Shared.mastery(rows(t),a,t.world.minutes),noStageOrTechnique:true};
 });
}
module.exports=Object.freeze({ORIGIN,WITNESS,scope,verify,status,work});
