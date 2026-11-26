'use strict';
// Controlled earlier earned Gate/Sea and life/night proofs; actual original Web, Core,
// shared response, Build, skill timeline, Qi recovery and structural projection.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 C=require('../rules/core'),B=require('../rules/build'),G=require('../rules/meridian-shared-original-gates'),
 W=require('../rules/meridian-shared-original-web'),Skills=require('../rules/independent-candidate-skills'),Projection=require('../rules/independent-physical-projection');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function load(path,deps){const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;}
const {fixture}=require('./rework-189-meridian-controlled-fixture');
test('original candidate Web formation uses exact Sea balance and original connected coverage',()=>{
 const f=fixture(),{s,p,body,owner,daily,rest,Night}=f,sea=JSON.stringify(p.originalMeridianSea);
 A.equal(daily('refuse').accepted,false);const r=p.originalMeridianWeb;
 A.equal(r.energy.currentQi,22);A.equal(body.stamina,20);A.equal(r.candidateHandoff.energy.currentQi,22);
 for(let i=0;i<3;i++)A.equal(daily().originalActionType,'map');
 A.deepEqual(r.routes.map(x=>x.kind),['extraordinary','major','minor']);A.deepEqual(r.routes.map(x=>x.segments.length),[2,3,6]);A.equal(new Set(r.routes.flatMap(x=>x.gates)).size,3);
 for(let i=0;i<3;i++)A.equal(daily().originalActionType,'work');
 A.deepEqual(r.routes.map(x=>x.integrity),[3,2,2]);A.equal(r.energy.currentQi,7);A.equal(body.stamina,13);
 A.equal(W.spanning(r.routes,r.stability).ready,true);A.equal(rest().restoredQi,10);A.equal(r.energy.currentQi,17);
 const frozenNight=JSON.stringify(r.rests.at(-1));
 const result=daily(),last=r.sessions.at(-1);A.equal(JSON.stringify(r.rests.at(-1)),frozenNight);A.equal(result.formed,true);A.equal(r.stage,5);
 A.equal(r.energy.currentQi,7);A.equal(r.energy.maxQi,376);A.equal(r.energy.flow,14);A.equal(r.energy.recovery,30);A.equal(body.stamina,9);
 A.deepEqual(last.source.formationCoverage,{extraordinary:2,major:3,minor:6});
 A.equal(last.source.originalSkillRankBonus,2);A.equal(r.completedAtMinute,last.source.startMinute+120);
 A.equal(Projection.webAt(p,r.completedAtMinute-1),undefined);
 A.equal(Projection.meridianAt(p,r.completedAtMinute-1).relativePermille.force,960000);
 const physical=Projection.meridianAt(p,r.completedAtMinute);A.equal(physical.relativePermille.force,1650000);A.equal(physical.sourceSeal,last.seal);
 A.equal(physical.earnedEarlyStructures.at(-1),'meridian-web');
 A.deepEqual(physical.intermediateStages.map(x=>x.name),['Gate-Weave Consolidation','Living Circulation Synthesis']);A.equal(physical.intermediateStages[0].sourceSeals.length,109);A.equal(Projection.meridianAt(p,r.completedAtMinute-1).intermediateStages.length,1);
 const legs=last.source.candidateCircuit.legs;A.equal(legs.every((x,i)=>x.exitGate===legs[(i+1)%3].enterGate),true);A.equal(new Set(legs.map(x=>x.enterGate)).size,3);
 const fake=structuredClone(p);fake.originalMeridianWeb.sessions.at(-1).source.candidateCircuit.legs[0].exitGate=1;fake.originalMeridianWeb.sessions.at(-1).seal=hash(fake.originalMeridianWeb.sessions.at(-1).source);A.equal(owner.verify(s,fake),false);A.equal(JSON.stringify(p.originalMeridianSea),sea);
 A.equal(Night.active(p,true)[0],'web');A.equal(rest().restoredQi,10);A.equal(r.energy.currentQi,17);
 A.equal(owner.verify(s,p),true);A.equal(daily(),null);A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(s.log.length,0);
 const bad=structuredClone(p);bad.originalMeridianWeb.candidateHandoff.energy.currentQi++;A.equal(owner.verify(s,bad),false);
 const wrong=structuredClone(p),q=wrong.originalMeridianWeb.sessions.at(-1);q.source.formationCoverage.extraordinary++;q.seal=hash(q.source);A.equal(owner.verify(s,wrong),false);
});
test('Web pressure deviation requires actual independently accepted self-care, no free skill or reserve',()=>{
 const f=fixture(),{s,p,body,owner,daily}=f;for(let i=0;i<3;i++)daily();
 A.equal(daily('injury').originalActionType,'work');const r=p.originalMeridianWeb;
 A.equal(r.routes[0].integrity,0);A.equal(r.routes[0].injuries.length,1);A.equal(r.stability,92);A.equal(r.energy.currentQi,16);
 A.equal(daily('refuse').originalActionType,'care');A.equal(r.routes[0].injuries[0].healed,false);A.equal(body.stamina,17);
 const pp=Skills.timeline(p).read().cultivation.xp;
 A.equal(daily().originalSelfCareSucceeded,true);A.equal(r.routes[0].injuries[0].healed,true);A.equal(r.stability,94);
 A.equal(r.energy.currentQi,16);A.equal(body.stamina,16);A.equal(Skills.timeline(p).read().cultivation.xp,pp);A.equal(owner.verify(s,p),true);
 A.equal(daily().originalActionType,'work');A.equal(r.routes[0].integrity,3);A.equal(owner.verify(s,p),true);
});

test('candidate original Stage VI–IX chain retains single reserve and distinct formations',()=>{
 const f=fixture(true),{s,p,body,ctx,daily,rest,Advanced,Night}=f;
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);
 rest();const web=JSON.stringify(p.originalMeridianWeb),prior=Projection.meridianAt(p,s.world.minutes);
 const before=body.stamina;daily('refuse');A.equal(p.originalMeridianAdvanced.energy.currentQi,17);A.equal(body.stamina,before);
 A.equal(p.originalMeridianAdvanced.candidateHandoff.energy.currentQi,17);
 A.equal(p.originalMeridianAdvanced.sessions[0].source.skillAfter,undefined);
 const formed=[],costs=[];let attempts=0;
 while(p.originalMeridianAdvanced.stage<9&&attempts++<24){
  rest();const result=daily(),r=p.originalMeridianAdvanced,q=r.sessions.at(-1).source;
  A.equal(Advanced.verify(s,p),true);
  A.equal(q.energyAfter.currentQi,q.energyBefore.currentQi-q.qiSpent);
  if(q.action==='practice')A.equal(q.candidateResponse.next/1000,q.pointsAfter);
  if(result.formed){const stage=r.stage,receipt=r.sessions.at(-1),a=r.achieved[stage];
   formed.push(stage);costs.push(q.qiSpent);A.equal(a.completedMinute,q.startMinute+q.actualMinutes);
   A.equal(a.originalPreviousStageHash,stage===6?p.originalMeridianWeb.originalStageFiveSourceHash:r.achieved[stage-1].originalSourceHash);
   const early=Projection.meridianAt(p,a.completedMinute-1),late=Projection.meridianAt(p,a.completedMinute);
   A.equal(late.sourceSeal,receipt.seal);A.equal(early.sourceSeal,a.originalPreviousStageHash);
   A.equal(late.relativePermille.force>early.relativePermille.force,true);
   A.equal(late.earnedEarlyStructures.at(-1),'meridian-'+['intent','physique','domain','constitution'][stage-6]);
  }
 }
 const r=p.originalMeridianAdvanced;
 A.deepEqual(formed,[6,7,8,9]);A.deepEqual(costs,[10,12,7,10]);
 A.equal(r.energy.maxQi,696);A.equal(r.energy.flow,30);A.equal(r.energy.recovery,80);A.equal(r.originalConstitutionBurden,0);
 A.equal(r.achieved[8].radiusMetres,3);A.equal(r.achieved[8].environmentalBiome,'settlement');
 A.equal(r.achieved[7].originalTissue,'ordinary living fascia');
 const resonance=r.achieved[7].resonance,rr=r.sessions.find(x=>x.seal===resonance.sourceSeal);A.equal(rr.source.action,'resonance');A.equal(resonance.physiqueSeal,r.achieved[7].originalSourceHash);A.equal(resonance.flow,20);A.equal(resonance.qiSpent,5);A.equal(resonance.staminaSpent,3);A.equal(Projection.meridianAt(p,resonance.completedMinute-1).intermediateStages.length,2);A.equal(Projection.meridianAt(p,resonance.completedMinute).intermediateStages.at(-1).name,'Constitutional Resonance');A.equal(Projection.meridianAt(p,resonance.completedMinute).sourceSeal,resonance.physiqueSeal);
 A.equal(r.achieved[9].originalTissue,'individual bounded metabolic adaptation');
 A.equal(JSON.stringify(p.originalMeridianWeb),web);A.equal(Night.active(p,true)[0],'advanced');
 A.equal(Projection.meridianAt(p,s.world.minutes).relativePermille.force>prior.relativePermille.force,true);
 rest();daily('injury');A.equal(p.originalMeridianAdvanced.originalConstitutionBurden,2);
 const failed=p.originalMeridianAdvanced.sessions.at(-1).source;A.equal(failed.stabilityLoss,2);A.equal(failed.qiSpent,3);
 rest();daily();A.equal(p.originalMeridianAdvanced.originalConstitutionBurden,1);
 A.equal(p.originalMeridianAdvanced.sessions.at(-1).source.action,'care');A.equal(Advanced.verify(s,p),true);
 A.equal(s.rngState,777);A.equal(s.player.qi,99);A.equal(s.log.length,0);
 const bad=structuredClone(p);bad.originalMeridianAdvanced.candidateHandoff.energy.currentQi++;A.equal(Advanced.verify(s,bad),false);
 const altered=structuredClone(p),q=altered.originalMeridianAdvanced.sessions.find(x=>x.source.action==='practice');q.source.candidateResponse.next++;q.seal=hash(q.source);A.equal(Advanced.verify(s,altered),false);
 const forged=structuredClone(p);forged.originalMeridianAdvanced.achieved[9].completedMinute--;A.equal(Advanced.verify(s,forged),false);
});

test('Actual scoped circulation pays current Qi, earns local control and cannot transfer it across anatomy',()=>{
 const f=fixture(true),{s,p,body,owner,daily,rest,Circulation}=f;
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,phys=()=>s.table.combatants.npc_person_1,energy=()=>get().originalMeridianWeb.energy.currentQi;
 const witness=(application,pressure,extra={})=>{const prose='A measured personal bounded circulation exercise with observed return and pressure limits.';s.log.push({type:'story',text:prose,day:require('../engine').day(s),time:require('../engine').clock(s),details:{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application,pressure,...(application==='gate'?{gate:1}:{routeId:'route_minor'}),actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,...extra}});return {actorId:p.actorId,witnessIndex:s.log.length-1};};
 const choose=k=>{for(let seed=1;seed<100000;seed++){const z={rngState:seed},d=C.die(z,100),c=C.die(z,20);if(k==='refuse'?d>59:d<=59&&c===(k==='injury'?1:20)){get().rngState=seed;return;}}throw Error('fixture seed');};
 const act=(kind,pressure,choice='success',extra={})=>{choose(choice);return Circulation.work(s,witness(kind,pressure,extra));};
 const initial=energy(),sta=phys().stamina;
 choose('success');let w=witness('gate',4),snap=JSON.stringify(s);A.throws(()=>Circulation.work(s,w),/Bounded/);A.equal(JSON.stringify(s),snap);
 A.equal(act('gate',1,'refuse').independentlyAccepted,false);A.equal(energy(),initial);
 A.equal(act('gate',1).qiSpent,2);A.equal(Circulation.profiles(get(),s.world.minutes)[0].degree,2);
 A.equal(act('gate',2).qiSpent,3);const m=Circulation.profiles(get(),s.world.minutes)[0];A.equal(m.degree,5);A.equal(m.verifiedPressure,2);
 A.equal(act('gate',2).qiSpent,2);const benefit=Circulation.rows(get()).at(-1);A.equal(benefit.source.control.overheadSaved,1);A.equal(Circulation.profiles(get(),benefit.source.startMinute)[0].degree,5);
 A.equal(act('route',1).qiSpent,2);A.equal(Circulation.profiles(get(),s.world.minutes).length,2);
 A.equal(act('gate',3).qiSpent,4);A.equal(energy(),initial-13);A.equal(phys().stamina,sta-5);
 const bad=structuredClone(get()),q=bad.originalMeridianWeb.rests.find(x=>x.source.control);q.source.control.sourceSeals=['invented'];q.seal=hash(q.source);A.equal(owner.verify(s,bad),false);
 A.equal(owner.verify(s,get()),true);A.equal(get().originalMeridianWeb.stage,5);A.equal(s.player.qi,99);A.equal(s.rngState,777);
 A.equal(act('route',2).qiSpent,3);A.equal(Circulation.profiles(get(),s.world.minutes)[1].degree,5);
 const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440;
 const night=row({actorId:p.actorId,completedDay:day,endMinute:s.world.minutes,noAdditionalPlayerTimeOrFreePower:true});
 (get().originalOffscreenCombatNights||=[]).push(night);A.equal(f.Night.afterNight(s,get(),night).restoredQi,10);
 const gateProof=JSON.stringify(get().originalMeridianGates);
 A.equal(act('route',2).qiSpent,2);A.equal(act('gate',1,'injury').success,false);
 A.equal(phys().wounds[0],1);const m2=Circulation.profiles(get(),s.world.minutes);
 A.equal(m2[0].degree,5);A.equal(m2[0].currentlyApplicable,false);A.equal(m2[1].currentlyApplicable,true);
 choose('success');w=witness('gate',1);snap=JSON.stringify(s);A.throws(()=>Circulation.work(s,w),/uninjured/);A.equal(JSON.stringify(s),snap);
 // Controlled external physical recovery, not free healing by this owner.
 phys().wounds[0]=0;A.equal(act('gate',1).qiSpent,2);A.equal(act('gate',2).qiSpent,3);
 A.equal(Circulation.profiles(get(),s.world.minutes)[0].currentlyApplicable,true);
 A.equal(act('gate',1).qiSpent,1);A.equal(energy(),2);A.equal(JSON.stringify(get().originalMeridianGates),gateProof);
 A.equal(owner.verify(s,get()),true);A.equal(get().originalMeridianWeb.stage,5);A.equal(s.player.qi,99);A.equal(s.rngState,777);
});

test('Scoped Gate and route circulation earns all nine degrees from actual pressure patterns, not time or technique grants',()=>{
 const f=fixture(true),{s,p,body,owner,daily,rest,Circulation,Night}=f;
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,phys=()=>s.table.combatants.npc_person_1,r=()=>get().originalMeridianWeb,
  energy=()=>r().energy.currentQi,prose='The practitioner observes the original passage, controlled return and every bounded internal pressure transition.';
 const seaSeal=get().originalMeridianSea.attempts.at(-1).seal;
 const circuit=r().sessions.find(x=>x.seal===r().originalStageFiveSourceHash).source.candidateCircuit,routeIds=circuit.legs.map(x=>x.routeId);
 const witness=(application,pressure,extra={})=>{
  C.event(s,'story',prose,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application,pressure,
   ...(application==='gate'?{gate:1}:application==='route'?{routeId:'route_minor'}:application==='sea'?{seaFormationSeal:seaSeal,actualReservoirDrawAndReturnObservation:prose,noNewQiOrReserveExpansion:true}:application==='gate-weave'?{weaveGates:[1,37,73],actualThreeBandTransitionObservation:prose,noInventedConnectingPassage:true}:{circuitRouteIds:routeIds,actualConnectedReturnObservation:prose,noParallelFlowOrNewPassage:true}),actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,...extra});
  return {actorId:p.actorId,witnessIndex:s.log.length-1};
 };
 const form=(sequence,independent=false)=>({pressureSequence:sequence,actualPressureTransitionObservation:prose,
  unassistedPressureTransitions:true,noAdditionalAnatomyOrExternalOutput:true,
  ...(independent?{independentlyDesignedPressureSequence:true,actualIndependentPressureDesignObservation:prose}:{})});
 const prepared={operation:{version:2,observation:prose,factors:[{axis:'preparation',level:'minor-advantage',reason:'Actual familiar preparation supports the same bounded personal pressure return.'}]}};
 const context={operation:{version:2,observation:prose,factors:[...prepared.operation.factors,{axis:'precision',level:'minor-obstacle',reason:'A changed observed fine-control requirement challenges the same internal circulation pattern.'},{axis:'timing',level:'minor-advantage',reason:'An actual uninterrupted timing window supports this individual controlled return.'}]}};
 const choose=(die=20)=>{for(let seed=1;seed<100000;seed++){const rng={rngState:seed},d=C.die(rng,100),roll=C.die(rng,20);if(d<=59&&roll===die){get().rngState=seed;return;}}throw Error('fixture seed');};
 function fund(cost){while(energy()<cost){
  const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440;
  const night=row({actorId:p.actorId,completedDay:day,endMinute:s.world.minutes,noAdditionalPlayerTimeOrFreePower:true});
  (get().originalOffscreenCombatNights||=[]).push(night);A.equal(Night.afterNight(s,get(),night).restoredQi,10);
 }}
 const act=(kind,pressure,extra={},die=20)=>{
  fund((extra.pressureSequence?.reduce((a,b)=>a+b,0)??pressure)*(['circuit','synthesis','gate-weave'].includes(kind)?3:1)+1);choose(die);
  const before=energy(),sta=phys().stamina,minute=s.world.minutes,result=Circulation.work(s,witness(kind,pressure,extra)),
   rec=Circulation.rows(get()).at(-1);
  A.equal(result.independentlyAccepted,true);A.equal(energy(),before-rec.source.qiSpent);A.equal(phys().stamina,sta-1);
  A.equal(s.world.minutes,minute+15);A.equal(owner.verify(s,get()),true);return rec;
 };
 const profile=kind=>Circulation.profiles(get(),s.world.minutes).find(x=>x.scope.application===kind);
 const originalGates=JSON.stringify(get().originalMeridianGates),originalStage=r().stage;
 for(const kind of ['gate','route']){
  choose();const w=witness(kind,2,form([1,2,1])),snap=JSON.stringify(s);
  A.throws(()=>Circulation.work(s,w),/Bounded/);A.equal(JSON.stringify(s),snap);
  act(kind,1);act(kind,2);A.equal(profile(kind).degree,5);
  const a=act(kind,2,form([1,2,1]));A.equal(a.source.qiSpent,4);A.equal(profile(kind).degree,6);
  A.equal(profile(kind).adaptationSourceSeals.includes(a.seal),true);
  const b=act(kind,3,form([1,3,2,3,1]));A.equal(b.source.qiSpent,11);A.equal(profile(kind).degree,7);
  A.equal(profile(kind).integrationSourceSeals.includes(b.seal),true);
  const pattern={...form([1,2,1,3,2,1],true),difficultyContexts:prepared},c=act(kind,3,pattern);
  A.equal(c.source.qiSpent,10);A.equal(c.source.check.degree,'exceptional',kind+' initial innovation');A.equal(profile(kind).degree,8);A.equal(profile(kind).innovationSourceSeals.includes(c.seal),true);
  const same=act(kind,3,pattern);A.equal(profile(kind).degree,8);
  const peak=act(kind,3,{...pattern,difficultyContexts:context});
  A.equal(peak.source.check.degree,'exceptional',kind+' changed-condition result');A.equal(profile(kind).degree,9,kind+' peak proof');A.deepEqual(profile(kind).peakProof,[c.seal,peak.seal]);
  A.equal(Circulation.profiles(get(),peak.source.startMinute).find(x=>x.scope.application===kind).degree,8);
  A.equal(profile(kind).verifiedPressure,3);A.equal(profile(kind).currentlyApplicable,true);
  A.equal(peak.source.check.degree,'exceptional');A.ok(peak.source.check.dc>=c.source.check.dc);
  A.equal(profile(kind).noStageOrTechnique,true);
  const altered=structuredClone(get()),last=altered.originalMeridianWeb.rests.at(-1);
  last.source.witness.details.pressureSequence[1]=3;last.source.witnessHash=hash(last.source.witness);last.seal=hash(last.source);
  A.equal(owner.verify(s,altered),false);
  // Neither changing the pattern's label nor borrowing another passage's
  // previous evidence can establish current mastery.
  choose();const invalid=witness(kind,3,form([1,3,2])),prior=JSON.stringify(s);
  A.throws(()=>Circulation.work(s,invalid),/Bounded/);A.equal(JSON.stringify(s),prior);
 }
 // Circuit mastery is separate, even after two local scopes reach IX.
 A.equal(profile('circuit'),undefined);
 fund(7);choose();let bad=witness('circuit',2,{circuitRouteIds:[routeIds[0],routeIds[2],routeIds[1]]}),snapshot=JSON.stringify(s);
 A.throws(()=>Circulation.work(s,bad),/Bounded/);A.equal(JSON.stringify(s),snapshot);
 bad=witness('circuit',2,{noParallelFlowOrNewPassage:false});snapshot=JSON.stringify(s);
 A.throws(()=>Circulation.work(s,bad),/Bounded/);A.equal(JSON.stringify(s),snapshot);
 const support={operation:{version:2,observation:prose,factors:[{axis:'preparation',level:'substantial-advantage',reason:'Actual prepared private circulation environment reduces avoidable disturbance across the already integrated passages.'}]}};
 const c1=act('circuit',1,{difficultyContexts:support});
 A.equal(c1.source.qiSpent,4);A.equal(profile('circuit').degree,2);
 const rotated=[...routeIds.slice(1),routeIds[0]];
 const c2=act('circuit',2,{circuitRouteIds:rotated,difficultyContexts:support});
 A.equal(c2.source.qiSpent,7);A.equal(profile('circuit').degree,5);
 A.deepEqual(c2.source.scope,c1.source.scope);
 A.deepEqual(profile('circuit').scope.legs,circuit.legs);
 const adapted=act('circuit',2,{...form([1,2,1]),difficultyContexts:support});
 A.equal(adapted.source.qiSpent,12);A.equal(profile('circuit').degree,6);
 const integrated=act('circuit',3,{...form([1,3,2,3,1]),difficultyContexts:support});
 A.equal(integrated.source.qiSpent,31);A.equal(profile('circuit').degree,7);
 const design={...form([1,2,1,3,2,1],true),difficultyContexts:support};
 const innovation=act('circuit',3,design);
 A.equal(innovation.source.qiSpent,30);A.equal(profile('circuit').degree,8);
 const changed={operation:{...support.operation,factors:[...support.operation.factors,
  {axis:'precision',level:'minor-obstacle',reason:'An observed finer return requirement challenges the same original connected path.'},
  {axis:'timing',level:'minor-advantage',reason:'An observed uninterrupted timing window supports actual personal control.'}]}};
 const peakCircuit=act('circuit',3,{...design,difficultyContexts:changed});
 A.equal(peakCircuit.source.check.degree,'exceptional');A.equal(profile('circuit').degree,9);
 A.deepEqual(profile('circuit').peakProof,[innovation.seal,peakCircuit.seal]);
 A.equal(profile('circuit').noStageOrTechnique,true);
 A.equal(profile('circuit').verifiedPressure,3);A.equal(profile('circuit').currentlyApplicable,true);
 const alteredCircuit=structuredClone(get()),lastCircuit=alteredCircuit.originalMeridianWeb.rests.at(-1);
 lastCircuit.source.witness.details.circuitRouteIds=[routeIds[0],routeIds[2],routeIds[1]];
 lastCircuit.source.witnessHash=hash(lastCircuit.source.witness);lastCircuit.seal=hash(lastCircuit.source);
 A.equal(owner.verify(s,alteredCircuit),false);
 // Named interstitials are separate functional scope proofs. No peak
 // prerequisite or calendar gate; a genuine success establishes the entry.
 for(const [kind,details] of [['gate-weave',{}],['synthesis',{actualNetworkSynthesisObservation:prose,noNewNetworkOrReserve:true}]]){
  A.equal(profile(kind),undefined);
  const one=act(kind,1,{...details,difficultyContexts:support});
  A.equal(one.source.qiSpent,4);A.equal(profile(kind).degree,2);
  const two=act(kind,2,{...details,difficultyContexts:support});
  A.equal(two.source.qiSpent,7);A.equal(profile(kind).degree,5);
  A.equal(act(kind,2,{...details,...form([1,2,1]),difficultyContexts:support}).source.qiSpent,12);
  A.equal(profile(kind).degree,6);
  A.equal(act(kind,3,{...details,...form([1,3,2,3,1]),difficultyContexts:support}).source.qiSpent,31);
  A.equal(profile(kind).degree,7);
  A.equal(act(kind,3,{...details,...design}).source.qiSpent,30);A.equal(profile(kind).degree,8);
  A.equal(act(kind,3,{...details,...design,difficultyContexts:changed}).source.qiSpent,30);A.equal(profile(kind).degree,9);
 }
 const milestones=Circulation.interstitials(Circulation.rows(get()),s.world.minutes);
 A.deepEqual(milestones.map(x=>x.after),[3,5]);A.ok(milestones.every(x=>x.scopes[0].degree===9));
 A.equal(milestones[0].scopes[0].scope.sourceSeals.length,108);
 choose();const invalidWeave=witness('gate-weave',1,{weaveGates:[1,2,73]}),beforeWeave=JSON.stringify(s);
 A.throws(()=>Circulation.work(s,invalidWeave),/Bounded/);A.equal(JSON.stringify(s),beforeWeave);

 // The formed Sea is still the same anatomical source after the Web
 // takes over the active reserve. Draw/return mastery is not storage growth.
 const seaBefore=JSON.stringify(get().originalMeridianSea),capacity=r().energy.maxQi,flow=r().energy.flow,recovery=r().energy.recovery;
 A.equal(profile('sea'),undefined);
 choose();let badSea=witness('sea',1,{seaFormationSeal:'invented'}),badState=JSON.stringify(s);
 A.throws(()=>Circulation.work(s,badSea),/Bounded/);A.equal(JSON.stringify(s),badState);
 badSea=witness('sea',1,{noNewQiOrReserveExpansion:false});badState=JSON.stringify(s);
 A.throws(()=>Circulation.work(s,badSea),/Bounded/);A.equal(JSON.stringify(s),badState);
 const sea1=act('sea',1,{difficultyContexts:support});A.equal(sea1.source.qiSpent,2);A.equal(profile('sea').degree,2);
 A.equal(sea1.source.scope.dantian,'lower');A.equal(sea1.source.scope.sourceSeals.length,109);
 A.equal(sea1.source.scope.sourceSeals[0],seaSeal);
 const sea2=act('sea',2,{difficultyContexts:support});A.equal(sea2.source.qiSpent,3);A.equal(profile('sea').degree,5);
 const seaAdapt=act('sea',2,{...form([1,2,1]),difficultyContexts:support});
 A.equal(seaAdapt.source.qiSpent,4);A.equal(profile('sea').degree,6);
 const seaIntegrate=act('sea',3,{...form([1,3,2,3,1]),difficultyContexts:support});
 A.equal(seaIntegrate.source.qiSpent,11);A.equal(profile('sea').degree,7);
 const seaDesign=act('sea',3,design);A.equal(seaDesign.source.qiSpent,10);A.equal(profile('sea').degree,8);
 const seaPeak=act('sea',3,{...design,difficultyContexts:changed});
 A.equal(seaPeak.source.check.degree,'exceptional');A.equal(profile('sea').degree,9);
 A.deepEqual(profile('sea').peakProof,[seaDesign.seal,seaPeak.seal]);
 A.equal(JSON.stringify(get().originalMeridianSea),seaBefore);
 A.equal(r().energy.maxQi,capacity);A.equal(r().energy.flow,flow);A.equal(r().energy.recovery,recovery);
 const alteredSea=structuredClone(get()),lastSea=alteredSea.originalMeridianWeb.rests.at(-1);
 lastSea.source.witness.details.seaFormationSeal='invented';lastSea.source.witnessHash=hash(lastSea.source.witness);lastSea.seal=hash(lastSea.source);
 A.equal(owner.verify(s,alteredSea),false);
 const before=profile('gate');A.equal(before.degree,9);
 const fail=act('gate',3,form([1,3,2,3,1]),1);A.equal(fail.source.check.success,false);
 A.equal(profile('gate').degree,9);A.equal(profile('gate').currentlyApplicable,false);
 A.equal(profile('route').degree,9);A.equal(profile('route').currentlyApplicable,true);
 A.equal(profile('circuit').degree,9);A.equal(profile('circuit').currentlyApplicable,true);
 A.equal(profile('sea').degree,9);A.equal(profile('sea').currentlyApplicable,true);
 A.equal(JSON.stringify(get().originalMeridianGates),originalGates);A.equal(r().stage,originalStage);
 A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(owner.verify(s,get()),true);
 // Separate gate within the same independently owned actual anatomy.
 // No borrowed control from the already mastered Gate 1.
 // Recover fixture physical condition explicitly, as earlier controlled
 // scenario did: this is not a resource or healing grant by circulation.
 if(phys().wounds.some(n=>n>0))phys().wounds=[0,0,0];
 const gateTwo=()=>Circulation.profiles(get(),s.world.minutes).find(x=>x.scope.application==='gate'&&x.scope.gate===2);
 A.equal(gateTwo(),undefined);
 const compound={...form([1,2,1,3,2,1]),gate:2,compoundReturnDemonstration:true,actualDistinctReturnCountertests:prose,difficultyContexts:support};
 fund(11);for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng,100)>59){get().rngState=seed;break;}}
 const refusedMana=energy(),refusedBody=phys().stamina,refusedMinute=s.world.minutes,refused=Circulation.work(s,witness('gate',3,compound));
 A.equal(refused.independentlyAccepted,false);A.equal(refused.qiSpent,0);A.equal(energy(),refusedMana);A.equal(phys().stamina,refusedBody);A.equal(s.world.minutes,refusedMinute+5);A.equal(gateTwo(),undefined);
 const direct=act('gate',3,compound);A.equal(direct.source.check.degree,'exceptional');A.equal(direct.source.qiSpent,11);A.equal(gateTwo().degree,6);A.deepEqual(gateTwo().currentSourceSeals,[direct.seal]);
 A.equal(gateTwo().currentlyApplicable,true);A.equal(gateTwo().verifiedPressure,3);
 const connected=act('gate',3,{...form([1,3,2,3,1]),gate:2,difficultyContexts:support});
 A.equal(connected.source.qiSpent,10);A.equal(gateTwo().degree,7);A.equal(gateTwo().integrationSourceSeals.includes(connected.seal),true);
 const alteredCompound=structuredClone(get()),compoundRow=alteredCompound.originalMeridianWeb.rests.find(x=>x.seal===direct.seal);
 compoundRow.source.witness.details.pressureSequence[2]=3;compoundRow.source.witnessHash=hash(compoundRow.source.witness);compoundRow.seal=hash(compoundRow.source);A.equal(owner.verify(s,alteredCompound),false);
 A.equal(r().stage,originalStage);A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(owner.verify(s,get()),true);
 console.log('P6 scoped Gate, Sea, route and connected circuit mastery through degree IX and independent compound acquisition PASS');
});

test('Distinct earned advanced Meridian structures support scoped internal control without promotion or technique grants',()=>{
 const f=fixture(true),{s,p,body,owner,daily,rest,Circulation,Night,Advanced}=f;
 // Controlled fixture capacity for a complete multi-scope test, not a
 // change to native stamina progression or its original formation law.
 body.stamina=body.maxStamina=250;
 p.mechanicalFoundation.baselineAttributes.con=18;
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);
 let steps=0;while((p.originalMeridianAdvanced?.stage??5)<9&&steps++<40){rest();daily();}
 A.equal(p.originalMeridianAdvanced.stage,9);A.equal(Advanced.verify(s,p),true);
 rest();p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,phys=()=>s.table.combatants.npc_person_1,
  r=()=>get().originalMeridianAdvanced,energy=()=>r().energy.currentQi,
  prose='Actual observed local regulation follows the original formed structure and returns the bounded pressure without external output.';
 const immutable=JSON.stringify(r().achieved),stage=r().stage,capacity=r().energy.maxQi,flow=r().energy.flow,recovery=r().energy.recovery,
  burden=r().originalConstitutionBurden,stability=r().stability;
 const specs={intent:{stage:6,actualIntentContinuityObservation:prose,noSeparateIntentProjection:true},
  physique:{stage:7,actualLivingTissueResponseObservation:prose,noTissueGrowthOrHealing:true},
  resonance:{stage:7,actualLivingTissueResponseObservation:prose,noTissueGrowthOrHealing:true,actualResonantReturnObservation:prose},
  domain:{stage:8,actualBoundaryStabilityObservation:prose,noPeopleTerritoryOrEnvironmentControlled:true},
  constitution:{stage:9,actualMetabolicRegulationObservation:prose,noHealingOrImmortalityClaim:true}};
 const support={operation:{version:2,observation:prose,factors:[{axis:'preparation',level:'major-advantage',reason:'Actual established private preparation permits the bounded original structural control exercise.'}]}};
 const changed={operation:{...support.operation,factors:[...support.operation.factors,{axis:'precision',level:'minor-obstacle',reason:'The observed finer pressure return presents a changed control demand within the same formed structure.'},{axis:'timing',level:'minor-advantage',reason:'The observed uninterrupted period supports completion of that same bounded work.'}]}};
 const form=(sequence,independent=false)=>({pressureSequence:sequence,actualPressureTransitionObservation:prose,unassistedPressureTransitions:true,noAdditionalAnatomyOrExternalOutput:true,...(independent?{independentlyDesignedPressureSequence:true,actualIndependentPressureDesignObservation:prose}:{})});
 const choose=(die=20)=>{for(let seed=1;seed<100000;seed++){const z={rngState:seed},d=C.die(z,100),roll=C.die(z,20);if(d<=59&&roll===die){get().rngState=seed;return;}}throw Error('fixture seed');};
 function fund(cost){while(energy()<cost){
  const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440;
  const night=row({actorId:p.actorId,completedDay:day,endMinute:s.world.minutes,noAdditionalPlayerTimeOrFreePower:true});
  (get().originalOffscreenCombatNights||=[]).push(night);A.equal(Night.afterNight(s,get(),night).restoredQi,10);
 }}
 const witness=(kind,pressure,extra={})=>{
  const {stage,...details}=specs[kind],a=r().achieved[stage],route=get().originalMeridianWeb.routes.find(x=>x.originalMapSourceHash===a.originalRouteHash);
  C.event(s,'story',prose,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application:kind,pressure,
   routeId:route.id,advancedFormationSeal:a.originalSourceHash,actualAdvancedControlObservation:prose,noNewStructureOrExternalEffect:true,
   ...details,...(['physique','resonance','constitution'].includes(kind)?{tissue:a.originalTissue}:{}),
   ...(kind==='resonance'?{resonanceSeal:a.resonance.sourceSeal}:{}),
   ...(kind==='domain'?{radiusMetres:a.radiusMetres,environmentBiome:a.environmentalBiome}:{}),
   actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,
   difficultyContexts:support,...extra});return {actorId:p.actorId,witnessIndex:s.log.length-1};
 };
 const profile=kind=>Circulation.profiles(get(),s.world.minutes).find(x=>x.scope.application===kind);
 const law=require('../rules/meridian-shared-original-advanced');
 for(const kind of Object.keys(specs)){
  const a=r().achieved[specs[kind].stage],route=get().originalMeridianWeb.routes.find(x=>x.originalMapSourceHash===a.originalRouteHash),
   base=law.law(specs[kind].stage,{kind:'practice',load:route.load,radius:kind==='domain'?a.radiusMetres:3,stability:a.formationStability,minutes:15});
  A.equal(profile(kind),undefined);
  fund(base.qiSpent+3);choose();
  const bad=witness(kind,1,{advancedFormationSeal:'invented'}),before=JSON.stringify(s);
  A.throws(()=>Circulation.work(s,bad),/Bounded/);A.equal(JSON.stringify(s),before);
  if(kind==='domain'||kind==='resonance'||kind==='physique'||kind==='constitution'){
   const wrong=witness(kind,1,kind==='domain'?{radiusMetres:a.radiusMetres+1}:kind==='resonance'?{resonanceSeal:'invented'}:{tissue:'unearned tissue'}),snap=JSON.stringify(s);
   A.throws(()=>Circulation.work(s,wrong),/Bounded/);A.equal(JSON.stringify(s),snap);
  }
  function act(pressure,extra={},saved=0){
   const cost=base.qiSpent+(extra.pressureSequence?.reduce((x,y)=>x+y,0)??pressure)-saved;
   fund(cost);choose();const qi=energy(),sta=phys().stamina,minute=s.world.minutes,args=witness(kind,pressure,extra);
   const expectedModifier=Math.floor((get().mechanicalFoundation.baselineAttributes[base.attribute]-10)/2)+2*Skills.at(get(),'meridian',minute).rank;
   const result=Circulation.work(s,args),rec=Circulation.rows(get()).at(-1);
   A.equal(result.independentlyAccepted,true);A.equal(result.success,true);
   A.equal(rec.source.check.modifier,expectedModifier);A.equal(rec.source.qiSpent,cost);A.equal(energy(),qi-cost);
   A.equal(phys().stamina,sta-base.staminaSpent);A.equal(s.world.minutes,minute+15);A.equal(Advanced.verify(s,get()),true);
   A.equal(rec.source.scope.baseDC,base.dc);A.equal(rec.source.scope.attribute,base.attribute);
   return rec;
  }
  act(1);A.equal(profile(kind).degree,2);act(2);A.equal(profile(kind).degree,5);
  act(2,form([1,2,1]),1);A.equal(profile(kind).degree,6);
  act(3,form([1,3,2,3,1]));A.equal(profile(kind).degree,7);
  const design=form([1,2,1,3,2,1],true),innovation=act(3,design,1);
  A.equal(profile(kind).degree,8);
  const peak=act(3,{...design,difficultyContexts:changed},1);
  A.equal(peak.source.check.degree,'exceptional');A.equal(profile(kind).degree,9);
  A.deepEqual(profile(kind).peakProof,[innovation.seal,peak.seal]);A.equal(profile(kind).noStageOrTechnique,true);
  A.equal(profile(kind).scope.sourceSeals.includes(a.originalSourceHash),true);
  A.equal(JSON.stringify(r().achieved),immutable);
  const forged=structuredClone(get()),last=forged.originalMeridianAdvanced.rests.at(-1);
  last.source.witness.details.advancedFormationSeal='invented';last.source.witnessHash=hash(last.source.witness);last.seal=hash(last.source);
  A.equal(Advanced.verify(s,forged),false);
 }
 A.equal(r().stage,stage);A.equal(r().energy.maxQi,capacity);A.equal(r().energy.flow,flow);A.equal(r().energy.recovery,recovery);
 A.equal(r().originalConstitutionBurden,burden);A.equal(r().stability,stability);
 A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(Advanced.verify(s,get()),true);
 console.log('P6 five distinct advanced structural control scopes through degree IX PASS');
});

test('Candidate First-Gate Qi Strike is personally demonstrated without the legacy course or free combat grant',()=>{
 const f=fixture(true),{s,p,body,owner,daily,rest,Circulation,QiOwner}=f;
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,phys=()=>s.table.combatants.npc_person_1,energy=()=>get().originalMeridianWeb.energy.currentQi;
 const prose='Observed controlled contact with a harmless practice surface and bounded Qi return.';
 const witness=(extra={})=>{s.log.push({type:'story',text:prose,day:require('../engine').day(s),time:require('../engine').clock(s),details:{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application:'qi-strike',pressure:1,gate:1,techniqueId:'qi_strike',actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,noLivingTargetOrDamage:true,actualControlledContactObservation:prose,actualReinforcementObservation:prose,noSustainedReinforcementOrSecondTechnique:true,...extra}});return {actorId:p.actorId,witnessIndex:s.log.length-1};};
 const choose=k=>{for(let seed=1;seed<100000;seed++){const z={rngState:seed},d=C.die(z,100),c=C.die(z,20);if(k==='refuse'?d>59:d<=59&&c===(k==='injury'?1:20)){get().rngState=seed;return;}}throw Error('fixture seed');};
 const initial=energy(),stamina=phys().stamina,stage=get().originalMeridianWeb.stage;
 choose('success');let w=witness({noLivingTargetOrDamage:false}),snap=JSON.stringify(s);A.throws(()=>Circulation.work(s,w),/Bounded/);A.equal(JSON.stringify(s),snap);
 choose('refuse');const refused=Circulation.work(s,witness());A.equal(refused.independentlyAccepted,false);A.equal(refused.learned,false);A.equal(energy(),initial);A.equal(phys().stamina,stamina);
 A.deepEqual(QiOwner.privateStatus(s,get()),[]);
 choose('injury');const failed=Circulation.work(s,witness());A.equal(failed.learned,false);A.equal(failed.qiSpent,3);A.equal(phys().wounds[0],1);A.equal(energy(),initial-3);A.deepEqual(QiOwner.privateStatus(s,get()),[]);
 // Controlled external wound recovery, not a free cure by the technique.
 phys().wounds[0]=0;
 get().mechanicalFoundation.unassessedPotential={gateStability:9,comprehension:9,techniqueCreativity:9};
 const difficultyContexts={operation:{version:2,observation:'Observed familiar safe practice surface without interruption.',factors:[{axis:'preparation',level:'minor-advantage',reason:'Actual familiar prepared surface supports the same contact pattern.'}]}};
 choose('success');const before=s.world.minutes,result=Circulation.work(s,witness({difficultyContexts}));A.equal(result.learned,true);A.equal(result.qiSpent,3);A.equal(result.elapsedMinutes,15);A.equal(s.world.minutes,before+15);A.equal(energy(),initial-6);A.equal(phys().stamina,stamina-2);
 const learned=Circulation.rows(get()).at(-1);A.equal(learned.source.scope.techniqueId,'qi_strike');A.equal(learned.source.control,null);A.equal(learned.source.scope.sourceSeals[0],get().originalMeridianGates.gates[0].sourceHash);A.equal(Circulation.profiles(get(),s.world.minutes).length,0);
 A.equal(learned.source.check.dc,12);A.equal(learned.source.techniqueAptitude.modifier,2);
 A.equal(learned.source.check.modifier,5+2*learned.source.candidateSkillRank+2);
 const fakeAptitude=structuredClone(get()),fakeRow=fakeAptitude.originalMeridianWeb.rests.at(-1);
 fakeRow.source.techniqueAptitude.modifier=99;fakeRow.seal=hash(fakeRow.source);A.equal(owner.verify(s,fakeAptitude),false);
 const known=QiOwner.privateStatus(s,get());A.equal(known.length,1);
 A.deepEqual(QiOwner.historicalLearned(s,get(),s.world.minutes,learned.seal),known[0]);
 A.equal(QiOwner.historicalLearned(s,get(),s.world.minutes-1,learned.seal),null);
 A.equal(QiOwner.historicalLearned(s,fakeAptitude,s.world.minutes,fakeRow.seal),null);
 A.equal(known[0].originalSourceHash,learned.seal);A.equal(known[0].learnedAtMinute,s.world.minutes);A.equal(known[0].privateToGM,true);A.equal(known[0].combatReady,false);A.throws(()=>QiOwner.profile(s,get()),/not yet connected/);
 // Preflight is a private read, not an actual attack or additional learning.
 get().mechanicalFoundation.congenitalPhenotype={loci:[]};
 const unchanged=JSON.stringify(s),contact=QiOwner.candidateContactProfile(s,p.actorId);
 A.equal(contact.source,learned.seal);A.equal(contact.actorId,p.actorId);A.equal(contact.combatantId,'npc_person_1');A.equal(contact.owner,'web');
 A.equal(contact.qiCost,3);A.equal(contact.damage,8);A.equal(contact.modifier,5+2*Skills.at(get(),'meridian',s.world.minutes).rank);
 A.equal(contact.combatReady,false);A.equal(contact.requiresActualTacticalCommit,true);A.equal(contact.privateToGM,true);A.equal(JSON.stringify(s),unchanged);
 A.throws(()=>QiOwner.candidateContactProfile(s,'emergent:person_99'),/active independent human/);
 get().fixtureAbsent=true;A.throws(()=>QiOwner.candidateContactProfile(s,p.actorId),/presence/);delete get().fixtureAbsent;
 get().mechanicalFoundation.congenitalPhenotype.loci=[{templateId:'silent-furnace-physique',expression:'expressed'}];
 A.throws(()=>QiOwner.candidateContactProfile(s,p.actorId),/external Qi conduit/);get().mechanicalFoundation.congenitalPhenotype.loci=[];
 const currentBody=phys(),oldSta=currentBody.stamina;currentBody.stamina=0;A.throws(()=>QiOwner.candidateContactProfile(s,p.actorId),/active independent human/);currentBody.stamina=oldSta;
 const priorStatus=currentBody.status;currentBody.status='knocked_out';A.throws(()=>QiOwner.candidateContactProfile(s,p.actorId),/active independent human/);currentBody.status=priorStatus;
 const entry=currentBody.npcOrigin.actorId;currentBody.npcOrigin.actorId='emergent:person_99';A.throws(()=>QiOwner.candidateContactProfile(s,p.actorId),/active independent human/);currentBody.npcOrigin.actorId=entry;
 // A Light wound does not itself reject the read; local function remains for the tactical owner.
 currentBody.wounds[0]=1;A.equal(QiOwner.candidateContactProfile(s,p.actorId).combatReady,false);currentBody.wounds[0]=0;
 A.equal(JSON.stringify(s),unchanged);
 // Controlled original encounter scene position; actual contact preflight and shared clock.
 const Q=require('../rules/typed-quantity'),Clock=require('../rules/shared-world-clock'),distance=x=>Q.make('distance',String(x)),elapsed=x=>Q.make('elapsed',String(x));
 const opening=row({started:s.world.minutes,location:'crossing'}),openingMinute=s.world.minutes;
 s.battle={mode:'tactical-v2',beastId:'fixture',enemyId:'beast:fixture',tacticalOpening:opening};
 s.fixturePosition={separation:distance(3000),extent:distance(700),elapsed:elapsed(56000000),ended:false};
 const opportunity={actorId:p.actorId,originalPresenceHash:contact.shiftHash,originalCombatEntrySeal:contact.originalEntrySeal,learnedTechniqueSource:contact.source,targetId:'beast:fixture',actorCentre:distance(4400),actorBodyExtent:distance(300),actualClearFarSideContactLine:true,noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:prose};
 const event={type:'story',text:prose,day:require('../engine').day(s),time:require('../engine').clock(s),details:{origin:'gm-witnessed-tactical-mundane-action-v2',openingSeal:opening.seal,beastId:'fixture',location:'crossing',index:1,elapsed:s.fixturePosition.elapsed,separation:s.fixturePosition.separation,playerForwardExtent:distance(300),beastForwardExtent:distance(400),independentQiContactOpportunity:opportunity}};
 s.log.push(event);const index=s.log.length-1,snapWindow=JSON.stringify(s),window=QiOwner.candidateContactWindow(s,p.actorId,index);
 A.equal(window.clearance.value,'700');A.equal(window.targetId,'beast:fixture');A.equal(window.interval.start.minute,openingMinute);A.equal(window.interval.start.subMinute.value,'56000000');A.equal(window.interval.end.minute,openingMinute+1);A.equal(window.interval.end.subMinute.value,'0');A.equal(window.interval.elapsed.value,'4000000');A.equal(window.combatReady,false);A.equal(JSON.stringify(s),snapWindow);
 opportunity.actorCentre=distance(5000);A.throws(()=>QiOwner.candidateContactWindow(s,p.actorId,index),/outside/);
 opportunity.actorCentre=distance(3500);A.throws(()=>QiOwner.candidateContactWindow(s,p.actorId,index),/intersects/);
 opportunity.actorCentre=distance(4400);opportunity.targetId='player';A.throws(()=>QiOwner.candidateContactWindow(s,p.actorId,index),/source-bound/);
 opportunity.targetId='beast:fixture';event.details.elapsed=elapsed(52000000);A.throws(()=>QiOwner.candidateContactWindow(s,p.actorId,index),/committed encounter position/);
 event.details.elapsed=s.fixturePosition.elapsed;A.equal(JSON.stringify(s),snapWindow);
 const x=Clock.window(openingMinute,elapsed(59000000),elapsed(0),elapsed(4000000)),y=Clock.window(openingMinute,elapsed(59000000),elapsed(4000000),elapsed(8000000));
 A.equal(x.end.minute,openingMinute+1);A.equal(x.end.subMinute.value,'3000000');A.deepEqual(x.end,y.start);A.equal(Clock.comparePoints(x.end,y.end),-1);A.equal(y.end.subMinute.value,'7000000');A.throws(()=>Clock.window(openingMinute,elapsed(0),elapsed(4000000),elapsed(4000000)),/Positive/);
 // Actual personal choice law: same opportunity cannot change its decision
 // before commit; a refusal consumes no combat resources or player die.
 s.battle.enemyBehavior={style:'predatory'};
 const originalSeed=get().rngState,personal=get(),choiceSeed=accepted=>{
  for(let seed=1;seed<100000;seed++){const rng={rngState:seed};C.die(rng,100);if((rng.rngState/4294967296<.38+.10)===accepted)return seed;}
  throw Error('fixture seed');
 };
 for(const accepted of [true,false]){
  personal.rngState=choiceSeed(accepted);const beforeChoice=JSON.stringify(s),r=QiOwner.candidateChoice(s,p.actorId,index),q=r.source;
  A.equal(q.accepted,accepted);A.equal(q.chance,.38+.10);A.equal(q.rngBefore,personal.rngState);
  const rng={rngState:personal.rngState};C.die(rng,100);A.equal(q.rngAfter,rng.rngState);A.equal(q.draw,rng.rngState/4294967296);
  A.deepEqual(QiOwner.candidateChoice(s,p.actorId,index),r);A.equal(QiOwner.verifyCandidateChoice(r,window,personal,s.battle.enemyBehavior,personal.rngState),true);
  A.equal(JSON.stringify(s),beforeChoice);
  for(const key of ['accepted','rngAfter','chance','draw']){
   const bad=structuredClone(r);bad.source[key]=key==='accepted'?!q.accepted:key==='rngAfter'?q.rngAfter+1:0;bad.seal=hash(bad.source);
   A.equal(QiOwner.verifyCandidateChoice(bad,window,personal,s.battle.enemyBehavior,personal.rngState),false);
  }
  A.equal(QiOwner.verifyCandidateChoice(r,window,personal,{style:'defensive'},personal.rngState),false);
  A.equal(QiOwner.verifyCandidateChoice(r,window,personal,s.battle.enemyBehavior,personal.rngState+1),false);
 }
 personal.rngState=originalSeed;delete s.battle.enemyBehavior;
 A.throws(()=>QiOwner.candidateChoice(s,p.actorId,index),/opponent behaviour/);
 s.log.pop();delete s.battle;delete s.fixturePosition;A.equal(JSON.stringify(s),unchanged);
 {
 // Actual shared attack, personal reserve, and original replay, on a
 // controlled encounter snapshot (no invented earlier world generation).
 const Combat=require('../rules/combat'),Agency=require('../rules/combat-agency'),fight=structuredClone(s);
 const fp=()=>fight.table.realm.emergentPeople.people.person_1,fr=()=>fp().originalMeridianWeb,fb=()=>fight.table.combatants.npc_person_1;
 fight.table.combatants.npc_person_1={...Combat.makeCombatant({name:'Independent',toughness:10,defense:12,vigor:2,will:2,sapience:3,stamina:phys().maxStamina}),...structuredClone(phys())};
 fight.table.combatants['beast:fixture']=Combat.makeCombatant({name:'Stationary beast',toughness:12,defense:18,vigor:2,will:2,sapience:3,stamina:30,boxes:[8,4,2]});
 fight.battle={mode:'tactical-v2',beastId:'fixture',enemyId:'beast:fixture',tacticalOpening:opening,round:1,startedAt:require('../engine').clock(fight),enemyBehavior:{style:'predatory',nonlethal:true}};
 const profile=QiOwner.candidateContactProfile(fight,p.actorId);
 let seedFound=false;
 for(let seed=1;seed<300000;seed++){const z={rngState:seed};C.die(z,100);if(z.rngState/4294967296>=.48)continue;const roll1=C.die(z,20);if(roll1===1||roll1===20||roll1+profile.modifier<18)continue;C.die(z,100);if(z.rngState/4294967296>=.48)continue;const roll2=C.die(z,20);if(roll2===20||roll2!==1&&roll2+profile.modifier>=18)continue;C.die(z,100);if(z.rngState/4294967296<.48)continue;fp().rngState=seed;seedFound=true;break;}
 A.equal(seedFound,true);
 let holdFound=false;
 for(let seed=1;seed<100000;seed++){fight.seed=seed;let ok=true;for(let round=1;round<=3;round++){fight.battle.round=round;if(Agency.choose(fight).plan!=='hold')ok=false;}if(ok){holdFound=true;break;}}
 A.equal(holdFound,true);fight.battle.round=1;
 const initial={independentQiParticipant:QiOwner.personalSnapshot(fight,p.actorId),independentQiCarry:elapsed(0)};
 fight.battle.tacticalActions={initial,rows:[]};
 const firstEnergy=fr().energy.currentQi,firstSta=fb().stamina,firstRng=fight.rngState;
 let pos={separation:distance(3000),extent:distance(700),elapsed:elapsed(0),ended:false};
 for(let i=1;i<=3;i++){
  const ev=structuredClone(event);ev.details.index=i;ev.details.elapsed=pos.elapsed;
  const originalPersonal=fp().rngState,expectedPersonal={rngState:originalPersonal};C.die(expectedPersonal,100);if(i!==3)C.die(expectedPersonal,20);
  const rec=QiOwner.resolveCandidateContact(fight,ev,pos,i),end=Q.add(pos.elapsed,elapsed(4000000)),z=rec.source;
  A.equal(z.decision.source.accepted,i!==3);A.equal(z.qiSpent,i===3?0:3);A.equal(z.staminaSpent,i===3?0:1);
  A.equal(z.attack?.hit??null,i===3?null:i===1);A.equal(fp().rngState,expectedPersonal.rngState);
  A.equal(fr().energy.currentQi,firstEnergy-3*Math.min(i,2));A.equal(fb().stamina,firstSta-Math.min(i,2));A.equal(fight.rngState,firstRng);
  const source={index:i,openingSeal:opening.seal,intent:'guard',witness:ev,witnessHash:hash(ev),result:{enemyAction:'hold',independentQiContact:rec,position:{elapsed:end}}};
  fight.battle.tacticalActions.rows.push(row(source));fight.battle.round++;
  A.equal(owner.verify(fight,fp()),true);pos={...pos,elapsed:end};
 }
 A.equal(fight.player.qi,99);A.equal(fight.world.minutes,s.world.minutes);
 A.equal(fr().rests.at(-1).source.completedMinute,fr().rests.at(-2).source.completedMinute);
 const restored=QiOwner.restoreParticipant(fight,initial.independentQiParticipant);
 A.equal(restored.table.realm.emergentPeople.people.person_1.rngState,initial.independentQiParticipant.rng);
 A.equal(restored.table.realm.emergentPeople.people.person_1.originalMeridianWeb.energy.currentQi,firstEnergy);
 A.equal(QiOwner.sameParticipant(fight,fight,initial.independentQiParticipant),true);
 A.equal(QiOwner.sameParticipant(restored,fight,initial.independentQiParticipant),false);
 const active=fight.battle;fight.table.tacticalEncounterHistory=[row({battle:active,openingSeal:opening.seal})];fight.battle=null;
 A.equal(owner.verify(fight,fp()),true);
 let prior=null;for(const r of active.tacticalActions.rows)prior=QiOwner.verifyArchivedContact(fight,active,r,prior);
 A.equal(prior.energy.currentQi,firstEnergy-6);
 const archive=fight.table.tacticalEncounterHistory[0];archive.seal='altered';A.equal(owner.verify(fight,fp()),false);archive.seal=hash(archive.source);
 A.equal(f.Night.replayUntil(fight,fp(),fr().rests,fr().rests.length-1,Infinity,fr().rests.at(-1).source.energyBefore,openingMinute+2,'web'),null);
 const last=fr().rests.at(-1),old=last.source.energyAfter.currentQi;last.source.energyAfter.currentQi++;last.seal=hash(last.source);
 A.equal(owner.verify(fight,fp()),false);last.source.energyAfter.currentQi=old;last.seal=hash(last.source);
 A.equal(owner.verify(fight,fp()),true);
 }
 // Generated wildlife and actual original exchange/request/closure. Only the
 // earlier independent learning/identity owner is controlled by the fixture.
 {
 const N=require('../scripts/new-campaign'),E=require('../engine'),World=require('../rules/world'),H=require('../rules/unified'),
  Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),Request=require('../rules/tactical-request'),
  Provenance=require('../rules/combat-provenance'),Agency=require('../rules/combat-agency'),Combat=require('../rules/combat'),
  Physical=require('../rules/physical-capability');
 let z=null,retreatScene=null,attackScene=null,fragileScene=null;
 for(let seed=941101;seed<941501;seed++){
  const x=N.createIsolatedCandidate({seed,slug:'p6_independent_contact_'+seed,mode:'guided',age:25,path:'undecided',startLocation:'forest'}).state;
  // Advance the genuine world before installing the explicitly controlled
  // earlier independent-person source, never overwrite a live campaign.
  const old=x.world.minutes;E.advance(x,s.world.minutes-old);World.finalizeTime(x,old);H.sync(x,{source:'legacy'});
  const previous=x.world.minutes;A.equal(E.exploreIsolatedCandidate(x).ok,true);World.finalizeTime(x,previous);H.sync(x,{source:'legacy'});
  if(x.encounter.patientOnly||x.encounter.distanceMetres>10||Physical.readPlayer(x).unresolvedCompatibility.length)continue;
  const wild=x.beasts[x.encounter.beastId];wild.sapience=1;
  wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,sapience:1,worldMinute:x.world.minutes,
   source:'The original wild animal has an individually witnessed durable body and cautious local response.',
   stats:{toughness:8,defense:12,stamina:20,vigor:2,will:2,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[8,4,2]},
   behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:'An independently cautious animal may pause, watch or withdraw from the original contact.'},used:false};
  const unopened=structuredClone(x);Provenance.begin(x,{beastId:wild.id});
  const firstPlan=Agency.choose(x).plan;
  if(!['hold','retreat','attack'].includes(firstPlan))continue;
  x.battle.round++;const next=Agency.choose(x).plan;x.battle.round--;
  if(next==='attack')continue;
  if(firstPlan==='hold'&&!z)z=x;
  if(firstPlan==='retreat'&&!retreatScene)retreatScene=x;
  if(firstPlan==='attack'&&unopened.encounter.distanceMetres===2&&!attackScene){
   attackScene=x;const a=unopened.beasts[wild.id].combatAssessment.stats;a.toughness=0;a.vigor=-10;a.boxes=[1,1,1];
   Provenance.begin(unopened,{beastId:wild.id});fragileScene=unopened;
  }
  if(z&&retreatScene&&attackScene)break;
 }
 A.ok(z&&retreatScene&&attackScene&&fragileScene,'Generated wild encounters with actual hold or retreat then independent nonpursuit');
 const actor=structuredClone(get()),id=actor.id,aid=actor.actorId;
 actor.mechanicalFoundation.physicalBaseline={matureReference:require('../rules/individual-physical-baseline').reference({str:10,dex:10,con:20,int:10,wis:20,cha:10})};
 // The controlled original Web owner and actual learned source are retained
 // exactly. No claim that a natural prior anatomy or presence was generated.
 for(const scene of [z,retreatScene,attackScene,fragileScene]){
 scene.table.realm.emergentPeople.people[id]=structuredClone(actor);
 scene.table.combatants['npc_'+id]={...Combat.makeCombatant({name:'Independent',toughness:10,defense:12,vigor:2,will:2,sapience:3,stamina:phys().maxStamina}),...structuredClone(phys())};
 }
 const live=()=>z.table.realm.emergentPeople.people[id],reserve=()=>live().originalMeridianWeb.energy.currentQi,body=()=>z.table.combatants['npc_'+id];
 const qiPath=require.resolve('../rules/independent-original-qi-strike');require(qiPath);const realQi=require.cache[qiPath].exports;
 require.cache[qiPath].exports=QiOwner;
 try{
  const original=structuredClone(z);
  for(const scenario of ['hit','miss','refusal','approach-hit','approach-refusal','retreat-hit','retreat-refusal','joint-motion-hit','joint-motion-refusal','concurrent-hit','concurrent-refusal','early-hit','late-hit','interrupt-hit']){
  const joint=scenario.startsWith('joint-motion-'),moving=joint||scenario.startsWith('approach-'),expectedHit=scenario.endsWith('hit'),refused=scenario.endsWith('refusal');
  const retreating=joint||scenario.startsWith('retreat-');
  const concurrent=['concurrent','early','late','interrupt'].some(k=>scenario.startsWith(k+'-')),interrupt=scenario==='interrupt-hit',early=scenario==='early-hit'||interrupt,late=scenario==='late-hit';
  z=structuredClone(interrupt?fragileScene:concurrent?attackScene:retreating?retreatScene:original);
  // Controlled personal seeds select test branches, not a substituted roll.
  const profile=QiOwner.candidateContactProfile(z,aid);
  let selected=false;
  for(let seed=1;seed<100000;seed++){
   const rng={rngState:seed};C.die(rng,100);const accepted=rng.rngState/4294967296<.38,roll=C.die(rng,20),margin=roll+profile.modifier-12;
   const matches=refused?!accepted:accepted&&(interrupt?roll===20:expectedHit?roll>1&&roll<20&&margin>=5&&margin<=9:roll===1||roll!==20&&margin<0);
   if(matches){live().rngState=seed;selected=true;break;}
  }
  A.equal(selected,true);
  const initialQi=reserve(),initialSta=body().stamina,playerQi=z.player.qi,
   started=z.world.minutes,worldRng=z.rngState,base=Encounter.sceneStatus(z).tactical;
  const mundane={force:Q.make('force','100'),loadedStroke:distance(20),reachBeyondSurface:distance(500),transferPermille:500,
   individualActionCalibration:prose,contactSurfaceObservation:prose,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
   targetTissue:{contactRegion:prose,localCalibration:prose,lightWoundReference:Q.make('impact-work','20000')}};
  const exit=Q.add(base.separation,distance(1000));
  function action(intent,includeNPC){
   const v=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source;
   const d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,
    openingSeal:z.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(z),
    currentBodyAndLaneObservation:prose,exitBoundaryObservation:prose,restToRestClearLongitudinalLanes:true,
    supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
    playerForwardExtent:distance(500),beastForwardExtent:distance(concurrent?1100:750),disengagementSeparation:exit,playerAction:mundane,beastAction:mundane};
   if(z.table.combatants[z.battle.enemyId].wounds.some(n=>n>0))d.currentInjuredFunction={
    playerFunctionalObservation:prose,beastFunctionalObservation:prose,
    currentLocalMotionAndContactSupported:true,noHealingOrRestoredFunctionAssumed:true};
   if(includeNPC)d.independentQiContactOpportunity={actorId:aid,originalPresenceHash:profile.shiftHash,
    originalCombatEntrySeal:profile.originalEntrySeal,learnedTechniqueSource:profile.source,targetId:z.battle.enemyId,
    actorCentre:Q.add(v.separation,distance(concurrent?1900:joint?3250:retreating?2450:moving?2350:1550)),actorBodyExtent:distance(300),actualClearFarSideContactLine:true,
    noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:prose,
    ...(moving?{approach:{distance:distance(800),clearPathObservation:prose,footingAndBrakingObservation:prose,unassistedRestToRest:true}}:{}),
    ...(retreating?{movingTargetContact:{actualClearRetreatLaneObservation:prose,contactOnlyAtCompletedTrajectory:true,noEarlyContactOrImpulse:true}}:{}),
    ...(concurrent?{concurrentContact:{contactAt:elapsed(late?2000000:1000000),ordinaryContactAt:elapsed(early?2000000:1000000),bothCommittedBeforeContact:true,stationarySeparateInterfaces:true,currentTimingObservation:prose}}:{})};
   C.event(z,'story',prose,d);return {intent,witnessIndex:z.log.length-1};
  }
  const args=action(concurrent&&!early&&!late?'strike':'guard',true);
  C.event(z,'story','The independently visible local situation remains unchanged as the player guards.',{});
  const request={requestId:'p6-independent-contact-'+scenario,expectedRevision:Request.revision(z),operation:'exchange',args};
  // A changed personal RNG invalidates an as-yet uncommitted request.
  const changed=structuredClone(z);changed.table.realm.emergentPeople.people[id].rngState++;
  const snapshot=JSON.stringify(changed);A.throws(()=>Request.run(changed,request),/Stale tactical/);A.equal(JSON.stringify(changed),snapshot);
  if(moving){
   const invalid=structuredClone(z);invalid.log[args.witnessIndex].details.independentQiContactOpportunity.approach.distance=distance(9999);
   const before=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/approach exceeds/);A.equal(JSON.stringify(invalid),before);
   const overlap=structuredClone(z);overlap.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(1300));
   const beforeOverlap=JSON.stringify(overlap);A.throws(()=>Encounter.exchange(overlap,args),/intersect/);A.equal(JSON.stringify(overlap),beforeOverlap);
  }
  if(retreating){
   const invalid=structuredClone(z);invalid.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(1550));
   const before=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/intersect/);A.equal(JSON.stringify(invalid),before);
   const distant=structuredClone(z);distant.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(4050));
   const far=JSON.stringify(distant);A.throws(()=>Encounter.exchange(distant,args),/outside/);A.equal(JSON.stringify(distant),far);
  }
  const out=Request.run(z,request),after=JSON.stringify(z);
  const cost=refused?0:3,sta=refused?0:moving?2:1;
  A.equal(out.observedIndependentQiContact.accepted,!refused);A.equal(out.observedIndependentQiContact.hit,expectedHit);
  if(moving){const receipt=z.battle.tacticalActions.rows[0].source.result.independentQiContact.source,w=receipt.decision.source.window;
   A.equal(w.initialClearance.value,joint?'2200':'1300');A.equal(w.clearance.value,joint?'400':'500');A.equal(w.approach.elapsed.value,'3000000');
   A.equal(w.approach.contactAt.value,'4000000');A.deepEqual(receipt.actorCentreAfter,refused?w.actorCentre:w.contactCentre);
   A.equal(out.observedIndependentQiContact.approached,!refused);A.deepEqual(out.observedIndependentQiContact.actualMovement,refused?null:distance(800));
  }
  if(retreating){const row=z.battle.tacticalActions.rows[0].source.result,w=row.independentQiContact.source.decision.source.window;
   A.equal(w.initialClearance.value,joint?'2200':'1400');A.equal(w.clearance.value,'400');A.equal(w.targetMotion.contactAt.value,'4000000');
   A.deepEqual(row.position.separation,Q.add(base.separation,distance(1000)));A.equal(row.beastCost,1);
   A.equal(out.observedIndependentQiContact.contactAfterOpponentMovement,true);
  }
  A.equal(reserve(),initialQi-cost);A.equal(body().stamina,initialSta-sta);
  if(interrupt){A.equal(z.table.combatants[z.battle.enemyId].status,'knocked_out');A.equal(out.interrupted.actor,'beast');A.equal(out.opponentReached,true);A.equal(z.battle.tacticalActions.rows[0].source.result.beastAction.check,null);}
  else A.equal(z.table.combatants[z.battle.enemyId].wounds[0],expectedHit?1:0);
  if(concurrent){const row=z.battle.tacticalActions.rows[0].source.result,seq=row.independentContactSequence;
   A.equal(seq.find(x=>x.actor==='independent').at.value,late?'2000000':'1000000');
   A.equal(seq.find(x=>x.actor==='beast').at.value,early?'2000000':'1000000');
   A.equal(row.simultaneousDefenseOrder,early||late?null:'independent-then-ordinary');
   A.equal(owner.verify(z,live()),true);
  }
  A.equal(z.player.qi,playerQi);if(!concurrent)A.equal(z.rngState,worldRng);A.equal(z.world.minutes,started);
  A.equal(out.tactical.elapsed.value,'4000000');A.deepEqual(Request.run(z,request),out);A.equal(JSON.stringify(z),after);
  if(interrupt){console.log('P6 generated concurrent earlier incapacity interruption PASS');continue;}
  const leave=action('withdraw',false),closed=Request.run(z,{requestId:'p6-independent-close-'+scenario,expectedRevision:Request.revision(z),operation:'exchange',args:leave});
  A.equal(closed.ended,true);A.equal(z.battle,null);A.equal(Actions.clockCarry(z).value,'8000000');
  A.equal(z.world.minutes,started);A.equal(reserve(),initialQi-cost);A.equal(owner.verify(z,live()),true);
  const final=JSON.stringify(z);A.deepEqual(Request.run(z,request),out);A.equal(JSON.stringify(z),final);
  console.log('P6 generated wildlife actual independent contact request and closure PASS: '+JSON.stringify({scenario,hit:out.observedIndependentQiContact.hit,qiSpent:cost,staminaSpent:sta,elapsed:'8000000',noDoubleRequest:true}));
  }
 }finally{require.cache[qiPath].exports=realQi;}
 }
 // Human-only duel and group: distinct, separately earned earlier owners.
 {
 const Field=require('../rules/tactical-independent-field'),Request=require('../rules/tactical-request'),Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),
  Combat=require('../rules/combat'),N=require('../scripts/new-campaign'),E=require('../engine'),World=require('../rules/world'),H=require('../rules/unified');
 function learnedOther(personId){
  const f=fixture(true,personId),{p,s,body,daily,rest,choose,Circulation}=f;
  for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
  p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
  s.table.realm={emergentPeople:{people:{[personId]:p}},independentPersonLives:{people:{[personId]:{actual:true}}}};
  choose('success');C.event(s,'story',prose,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application:'qi-strike',pressure:1,gate:1,techniqueId:'qi_strike',actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,noLivingTargetOrDamage:true,actualControlledContactObservation:prose,actualReinforcementObservation:prose,noSustainedReinforcementOrSecondTechnique:true});
  A.equal(Circulation.work(s,{actorId:p.actorId,witnessIndex:s.log.length-1}).learned,true);
  const individual=s.table.realm.emergentPeople.people[personId];individual.mechanicalFoundation.congenitalPhenotype={loci:[]};
  return {p:individual,b:s.table.combatants['npc_'+personId]};
 }
 const a={p:structuredClone(get()),b:structuredClone(phys())},b=learnedOther('person_2'),c=learnedOther('person_3');
 const qiPath=require.resolve('../rules/independent-original-qi-strike');require(qiPath);const realQi=require.cache[qiPath].exports;
 require.cache[qiPath].exports=QiOwner;
 try{
 for(const scenario of ['duel','group','group-refusal','interrupted-duel']){
  const interrupt=scenario==='interrupted-duel',people=scenario.startsWith('group')?[a,b,c]:[a,b],z=N.createIsolatedCandidate({seed:789123,slug:'p6_human_'+scenario.replace('-','_'),mode:'guided',age:25,path:'undecided',startLocation:'forest'}).state;
  const old=z.world.minutes;E.advance(z,s.world.minutes-old);World.finalizeTime(z,old);H.sync(z,{source:'legacy'});
  const originalPlayer=JSON.stringify(z.table.combatants.player),playerQi=z.player.qi,initialMinute=z.world.minutes,initialWorldRng=z.rngState,
   coords=[[1000,1000],[2200,1000],[1600,2000]],spent={};
  for(let i=0;i<people.length;i++){
   const t=people[i],p=structuredClone(t.p),id=p.id;
   z.table.realm.emergentPeople.people[id]=p;
   z.table.combatants['npc_'+id]={...Combat.makeCombatant({name:'Human '+i,toughness:interrupt&&i===1?0:8,defense:12,vigor:interrupt&&i===1?-10:2,will:2,sapience:3,stamina:t.b.maxStamina,boxes:interrupt&&i===1?[1,1,1]:[8,4,2]}),...structuredClone(t.b)};
   const actor=z.table.combatants['npc_'+id];spent[id]={qi:p.originalMeridianWeb.energy.currentQi,sta:actor.stamina};
   const profile=QiOwner.candidateContactProfile(z,p.actorId);
   for(let seed=1;seed<100000;seed++){const rng={rngState:seed};C.die(rng,100);const accepted=rng.rngState/4294967296<.38,roll=C.die(rng,20),margin=roll+profile.modifier-12;
    if(scenario==='group-refusal'&&i===2?!accepted:accepted&&(interrupt&&i===0?roll===20:roll>1&&roll<20&&margin>=5&&margin<=9)){p.rngState=seed;break;}}
  }
  const entry=people.map((t,i)=>{const p=QiOwner.candidateContactProfile(z,t.p.actorId);return {actorId:p.actorId,centre:{x:distance(coords[i][0]),y:distance(coords[i][1])},extent:distance(300),originalPresenceHash:p.shiftHash,originalCombatEntrySeal:p.originalEntrySeal,learnedTechniqueSource:p.source};});
  C.event(z,'story',prose,{origin:Field.ENTRY,location:z.world.location,participants:entry,actualConflictObservation:prose,allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
  const request={requestId:'human-open-'+scenario,operation:'begin-independent',expectedRevision:Request.revision(z),args:{witnessIndex:z.log.length-1}};
  const opened=Request.run(z,request);A.equal(opened.noPlayerParticipation,true);A.equal(opened.participants.length,people.length);
  const opportunity=(i)=>({actorId:entry[i].actorId,targetActorId:entry[(i+1)%entry.length].actorId,contactAt:elapsed(interrupt&&i===1?2000000:1000000),currentLocalContactObservation:prose,noAssumedConsentOrFutureMovement:true});
  const witness=(ending=false)=>{const view=Encounter.sceneStatus(z);C.event(z,'story',prose,{origin:Field.WITNESS,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,index:z.battle.rows.length+1,elapsed:view.elapsed,conditionSeal:Field.witnessCondition(z),currentLocalSituationObservation:prose,noUnresolvedParticipantAction:true,...(ending?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:prose,noFutureSafetyGuarantee:true}:{stationaryUnobstructedLocalInterfaces:true,opportunities:entry.map((_,i)=>opportunity(i))})});return {intent:ending?'end_independent':'observe_independent',witnessIndex:z.log.length-1};};
  const args=witness(),req={requestId:'human-contact-'+scenario,operation:'exchange',expectedRevision:Request.revision(z),args};
  const bad=structuredClone(z);bad.log[args.witnessIndex].details.opportunities[0].targetActorId='emergent:person_99';
  const badState=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/contact required/);A.equal(JSON.stringify(bad),badState);
  const out=Request.run(z,req),frozen=JSON.stringify(z);A.equal(out.observedContacts.length,people.length);
  A.equal(out.observedContacts.filter(x=>x.accepted).length,scenario==='group-refusal'?2:people.length);A.equal(out.observedContacts.filter(x=>x.hit).length,interrupt?1:scenario==='group-refusal'?2:people.length);
  if(interrupt){A.equal(out.observedContacts[1].interrupted,true);A.equal(z.table.combatants.npc_person_2.status,'knocked_out');}
  for(const t of people){const id=t.p.id,p=z.table.realm.emergentPeople.people[id];const refused=scenario==='group-refusal'&&id==='person_3';A.equal(p.originalMeridianWeb.energy.currentQi,spent[id].qi-(refused?0:3));
   A.equal(owner.verify(z,p),true);const incoming=z.battle.rows[0].source.result.contacts.find(x=>x.source.decision.source.window.targetId==='npc_'+id)?.source.attack;
   const brace=interrupt&&id==='person_2'?3:0;A.equal(incoming?.braced??false,brace>0);
   A.equal(z.table.combatants['npc_'+id].stamina,spent[id].sta-(refused?0:1)-brace);}
  A.equal(JSON.stringify(z.table.combatants.player),originalPlayer);A.equal(z.player.qi,playerQi);
  if(!interrupt)A.equal(z.rngState,initialWorldRng);
  A.equal(z.world.minutes,initialMinute);A.equal(out.elapsed.value,'4000000');
  A.deepEqual(Request.run(z,req),out);A.equal(JSON.stringify(z),frozen);
  const closeArgs=witness(true),closed=Request.run(z,{requestId:'human-close-'+scenario,operation:'exchange',expectedRevision:Request.revision(z),args:closeArgs});
  A.equal(closed.ended,true);A.equal(z.battle,null);A.equal(Actions.clockCarry(z).value,'5000000');
  A.equal(z.world.minutes,initialMinute);for(const t of people)A.equal(owner.verify(z,z.table.realm.emergentPeople.people[t.p.id]),true);
  const archived=JSON.stringify(z);A.deepEqual(Request.run(z,req),out);A.equal(JSON.stringify(z),archived);
  const altered=structuredClone(z),archive=altered.table.tacticalEncounterHistory.at(-1),contact=archive.source.battle.rows[0].source.result.contacts[0];contact.source.energyAfter.currentQi++;contact.seal=hash(contact.source);archive.source.battle.rows[0].seal=hash(archive.source.battle.rows[0].source);archive.seal=hash(archive.source);A.throws(()=>Actions.clockCarry(altered),/Unverified/);
  console.log('P6 actual human-only tactical transaction PASS: '+JSON.stringify({scenario,participants:people.length,hits:out.observedContacts.filter(x=>x.hit).length,interrupted:out.observedContacts.filter(x=>x.interrupted).length,elapsed:closed.elapsed.value}));
 }
 }finally{require.cache[qiPath].exports=realQi;}
 }
 A.equal(owner.verify(s,get()),true);A.equal(get().originalMeridianWeb.stage,stage);A.equal(s.player.qi,99);A.equal(s.rngState,777);
 const altered=structuredClone(get()),q=altered.originalMeridianWeb.rests.at(-1);q.source.scope.techniqueId='invented';q.seal=hash(q.source);A.equal(owner.verify(s,altered),false);A.throws(()=>QiOwner.privateStatus(s,altered),/failed replay/);
 choose('success');w=witness();snap=JSON.stringify(s);A.throws(()=>Circulation.work(s,w),/Bounded/);A.equal(JSON.stringify(s),snap);
});

test('Independent elapsed Meridian practice exercises earned Gate control without second time or reserve',()=>{
 const {s,p,body,ctx,owner,daily,rest,Circulation,choose}=fixture(true);
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 const r=p.originalMeridianWeb,gateProof=JSON.stringify(p.originalMeridianGates);
 function privateDay(kind='success'){
  choose(kind);ctx.originalShift={hash:'shift'};ctx.dailyActivity={action:'practice',focus:'meridian'};ctx.condition={};
  s.world.minutes=(ctx.workDay+1)*1440;
  const clock=s.world.minutes,qi=r.energy.currentQi,sta=body.stamina,log=JSON.stringify(s.log);
  const result=Circulation.afterDaily(s,ctx);A.ok(result);A.equal(r.energy.currentQi,qi-result.actualQiSpent);A.equal(body.stamina,sta-result.actualStaminaSpent);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(owner.verify(s,p),true);A.equal(Circulation.afterDaily(s,ctx),null);
  ctx.workDay++;return result;
 }
 A.equal(privateDay('refuse').independentlyAccepted,false);A.equal(privateDay().success,true);A.equal(privateDay().success,true);
 A.equal(Circulation.profiles(p,s.world.minutes)[0].degree,5);rest();
 A.equal(privateDay().success,true);A.equal(Circulation.profiles(p,s.world.minutes)[0].degree,6);rest();
 A.equal(privateDay().success,true);A.equal(Circulation.profiles(p,s.world.minutes)[0].degree,7);
 const q=Circulation.rows(p).at(-1).source;A.equal(q.witness,undefined);A.equal(q.scope.application,'gate');A.equal(q.scope.gate,1);A.equal(q.privateExercise.independentlyDesignedPressureSequence,undefined);
 const bad=structuredClone(p),b=bad.originalMeridianWeb.rests.find(x=>x.source.privateExercise);b.source.privateExercise.gate=108;b.seal=hash(b.source);A.equal(owner.verify(s,bad),false);
 A.equal(JSON.stringify(p.originalMeridianGates),gateProof);A.equal(s.rngState,777);A.equal(s.player.qi,99);A.equal(r.stage,5);
});

test('Advanced private Meridian control rotates earned Intent, Physique, Resonance, Domain and Constitution without new projection',()=>{
 const {s,p,body,ctx,daily,rest,Advanced,Circulation,choose}=fixture(true);
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);
 for(let i=0;i<36&&p.originalMeridianAdvanced?.stage!==9;i++){rest();daily();}
 const r=p.originalMeridianAdvanced;A.equal(r.stage,9);
 const frozen=JSON.stringify(r.achieved),prior=JSON.stringify(p.originalMeridianWeb);
 function privateDay(site='crossing',kind='success'){
  // Controlled fit body in the test; actual production recovery remains
  // independently source-owned. Qi replenishment uses the original night.
  body.stamina=body.maxStamina;rest();choose(kind);
  ctx.site=site;ctx.originalShift={hash:'shift'};ctx.dailyActivity={action:'practice',focus:'meridian'};ctx.condition={};
  s.world.minutes=(ctx.workDay+1)*1440;
  const minute=s.world.minutes,stock=r.energy.currentQi,sta=body.stamina,log=JSON.stringify(s.log),result=Circulation.afterDaily(s,ctx);
  A.ok(result);A.equal(s.world.minutes,minute);A.equal(r.energy.currentQi,stock-result.actualQiSpent);A.equal(body.stamina,sta-result.actualStaminaSpent);
  A.equal(JSON.stringify(s.log),log);A.equal(Advanced.verify(s,p),true);A.equal(Circulation.afterDaily(s,ctx),null);ctx.workDay++;return Circulation.rows(p).at(-1);
 }
 const actual=[];
 for(let i=0;i<5;i++)actual.push(privateDay().source.scope.application);
 A.deepEqual(actual,['intent','physique','resonance','domain','constitution']);
 const domain=Circulation.rows(p).find(x=>x.source.scope.application==='domain');
 A.equal(domain.source.privateExercise.radiusMetres,r.achieved[8].radiusMetres);A.equal(domain.source.witness,undefined);
 for(let i=0;i<5;i++)A.notEqual(privateDay('other').source.scope.application,'domain');
 const fake=structuredClone(p),row=fake.originalMeridianAdvanced.rests.find(x=>x.source.scope?.application==='domain');
 row.source.privateExercise.radiusMetres++;row.seal=hash(row.source);A.equal(Advanced.verify(s,fake),false);
 A.equal(JSON.stringify(r.achieved),frozen);A.equal(JSON.stringify(p.originalMeridianWeb),prior);A.equal(r.stage,9);A.equal(r.originalConstitutionBurden,0);A.equal(s.rngState,777);A.equal(s.player.qi,99);
});

test('A genuinely held basic Qi Strike page informs the original paid learning check, not combat or rank',()=>{
 const {s,p,body,owner,daily,rest,Circulation,QiOwner,pages}=fixture(true);
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,phys=()=>s.table.combatants.npc_person_1;
 const page={authorId:'emergent:person_2',authorOriginHash:'author',manuscriptId:'page',creationSeal:'create',transferSeal:'transfer',learnedSourceHash:'learned',techniqueId:'qi_strike',variationMode:null,bonus:1};
 pages.set(p.actorId,{available:s.world.minutes,proof:page});
 const prose='Observed controlled contact with a harmless practice surface and bounded Qi return.';
 const attempt=()=>{C.event(s,'story',prose,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application:'qi-strike',pressure:1,gate:1,techniqueId:'qi_strike',actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,noLivingTargetOrDamage:true,actualControlledContactObservation:prose,actualReinforcementObservation:prose,noSustainedReinforcementOrSecondTechnique:true});return Circulation.work(s,{actorId:p.actorId,witnessIndex:s.log.length-1});};
 for(let seed=1;seed<100000;seed++){const z={rngState:seed},d=C.die(z,100),roll=C.die(z,20);if(d<=59&&roll===20){get().rngState=seed;break;}}
 const energy=get().originalMeridianWeb.energy.currentQi,stock=phys().stamina,stage=get().originalMeridianWeb.stage;
 A.deepEqual(QiOwner.privateStatus(s,get()),[]);
 const result=attempt(),learned=Circulation.rows(get()).at(-1);
 A.equal(result.learned,true);A.equal(result.qiSpent,3);A.equal(phys().stamina,stock-1);A.equal(get().originalMeridianWeb.energy.currentQi,energy-3);
 A.equal(get().originalMeridianWeb.stage,stage);A.deepEqual(learned.source.manuscriptGuidance,page);
 A.equal(learned.source.check.modifier,5+2*learned.source.candidateSkillRank+1);
 A.equal(QiOwner.historicalLearned(s,get(),s.world.minutes,learned.seal).originalSourceHash,learned.seal);
 const forged=structuredClone(get()),bad=forged.originalMeridianWeb.rests.at(-1);bad.source.manuscriptGuidance.transferSeal='foreign';bad.seal=hash(bad.source);
 A.equal(owner.verify(s,forged),false);A.equal(QiOwner.historicalLearned(s,forged,s.world.minutes,bad.seal),null);
 A.equal(owner.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.qi,99);
});


test('staged Deep-Basin independent original Web through IX preserves the reserve and pays actual metabolic maintenance',()=>{
 const f=fixture(true,'person_1',true),{s,p,body,ctx,daily,rest,Advanced,Night}=f;
 const active=()=>Night.active(p,true)?.[1];
 const tick=(kind='success')=>{
  const before=active().energy.currentQi,z=daily(kind),r=active();
  if(z){const q=r.sessions.at(-1).source;A.equal(q.energyBefore.currentQi,before);A.equal(q.energyAfter.currentQi,before-q.qiSpent);}
  const missing=r.energy.maxQi-r.energy.currentQi,night=rest();
  A.equal(night?.restoredQi??0,Math.min(6,missing));
  return z;
 };
 const stages=[],capacities=[];
 for(let i=0;i<90&&(p.originalMeridianAdvanced?.stage??p.originalMeridianWeb?.stage??4)<9;i++){
  const z=tick();if(z?.formed){const r=active();stages.push(r.stage);capacities.push(r.energy.maxQi);}
 }
 A.deepEqual(stages,[5,6,7,8,9]);
 // Original Stage V–IX fixture has a single Extraordinary segment; actual
 // final ordinary capacity is 696, not 696 multiplied by prior capacity.
 A.equal(capacities.at(-1),1044);A.equal(active().energy.flow,30);
 A.equal(active().energy.recovery,80);A.equal(Advanced.verify(s,p),true);
 A.equal(active().originalConstitutionBurden,0);
 while(active().energy.currentQi<5)tick('refuse');
 tick('injury');const failed=active().sessions.at(-1).source;
 A.equal(failed.action,'care');A.equal(failed.qiSpent,5);A.equal(failed.stabilityLoss,2);
 A.equal(active().originalConstitutionBurden,2);
 tick('success');const done=active().sessions.at(-1).source;
 A.equal(done.action,'care');A.equal(done.qiSpent,5);A.equal(active().originalConstitutionBurden,1);
 A.equal(Advanced.verify(s,p),true);A.equal(s.rngState,777);A.equal(s.player.qi,99);A.equal(s.log.length,0);
 const bad=structuredClone(p),q=bad.originalMeridianAdvanced.sessions.at(-1);
 q.source.qiSpent=3;q.seal=hash(q.source);A.equal(Advanced.verify(s,bad),false);
});


test('prospective Deep-Basin witnessed Sea failed return charges only actual bounded leakage and replays',()=>{
 const f=fixture(true,'person_1',true),{s,p,body,daily,rest,owner,Circulation,choose}=f;
 for(let i=0;i<20&&p.originalMeridianWeb?.stage!==5;i++){daily();rest();}
 A.equal(p.originalMeridianWeb.stage,5);
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;
 s.world.location='crossing';s.table.realm.independentPersonLives={people:{person_1:{actual:true}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,energy=()=>get().originalMeridianWeb.energy.currentQi,
  b=()=>s.table.combatants.npc_person_1;
 const obs='A bounded actual lower Dantian draw and controlled return exercise with witnessed pressure and reserve limits.';
 const witness=(pressure)=>{const x=get();s.log.push({type:'story',text:obs,day:require('../engine').day(s),time:require('../engine').clock(s),details:{origin:Circulation.WITNESS,actorId:x.actorId,location:'crossing',application:'sea',pressure,seaFormationSeal:x.originalMeridianSea.attempts[0].seal,
  actualReservoirDrawAndReturnObservation:obs,noNewQiOrReserveExpansion:true,actualCirculationObservation:obs,actualPressureLimit:obs,controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true}});return {actorId:x.actorId,witnessIndex:s.log.length-1};};
 choose('refuse');const before=energy(),rejected=Circulation.work(s,witness(3));A.equal(rejected.independentlyAccepted,false);A.equal(energy(),before);A.equal(rejected.containmentQiLost,undefined);
 // The fixture choose closure retains the same original person before
 // atomic replacement; select the actual current actor's test seed.
 function select(roll){for(let seed=1;seed<100000;seed++){const z={rngState:seed};if(C.die(z,100)<=59&&C.die(z,20)===roll){get().rngState=seed;return;}}throw Error('fixture seed');}
 select(20);const q=energy(),good=Circulation.work(s,witness(3));A.equal(good.success,true);A.equal(good.containmentQiLost,0);A.equal(energy(),q-good.qiSpent);
 select(1);const q2=energy(),sta=b().stamina,failed=Circulation.work(s,witness(3));
 A.equal(failed.success,false);A.equal(failed.containmentQiLost,2);A.equal(energy(),q2-failed.qiSpent-2);A.equal(b().stamina,sta-1);
 const row0=get().originalMeridianWeb.rests.at(-1);A.equal(row0.source.check.degree,'severe failure');A.equal(row0.source.containmentLeak.ordinaryLoss,3);A.equal(owner.verify(s,get()),true);
 const bad=structuredClone(get()),rr=bad.originalMeridianWeb.rests.at(-1);rr.source.containmentLeak.actualLoss=1;rr.source.energyAfter.currentQi++;rr.seal=hash(rr.source);
 A.equal(owner.verify(s,bad),false);
 const missing=structuredClone(get()),mm=missing.originalMeridianWeb.rests.at(-1);delete mm.source.containmentLeak;mm.seal=hash(mm.source);A.equal(owner.verify(s,missing),false);
 A.equal(s.rngState,777);A.equal(s.player.qi,99);
});


test('prospective Thousand-Current independent witnessed return uses actual decision, paid check, heat and replay',()=>{
 const f=fixture(true,'person_1',false,true),{s,p,body,owner,daily,rest,Circulation,Night}=f,
  T=require('../rules/meridian-thousand-current');
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const get=()=>s.table.realm.emergentPeople.people.person_1,b=()=>s.table.combatants.npc_person_1,
  active=()=>get().originalMeridianWeb,stock=()=>active().energy.currentQi;
 const phenotype=get().mechanicalFoundation.congenitalPhenotype,
  gates=JSON.stringify(get().originalMeridianGates),stage=active().stage,capacity=active().energy.maxQi,flow=active().energy.flow,
  lower=[{branch:'lower',pressure:2}],middle=[{branch:'middle',pressure:2}],parallel=[...lower,...middle];
 const obs='Witnessed local paired return fibres, measured pressure, controlled circulation and local thermal support.';
 function witness(application,branchDemands,extra={}){
  C.event(s,'story',obs,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application,branchDemands,
   pressure:Math.max(...branchDemands.map(x=>x.pressure)),actualCirculationObservation:obs,actualPressureLimit:obs,
   controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true,noNewGateOrReserve:true,
   actualLocalThermalObservation:obs,actualBranchMappingObservation:obs,actualSimultaneousBranchObservation:obs,...extra});
  return {actorId:p.actorId,witnessIndex:s.log.length-1};
 }
 function reject(application,loads,extra={}){
  const args=witness(application,loads,extra),before=JSON.stringify(s);
  A.throws(()=>Circulation.work(s,args),/Bounded measured circulation/);A.equal(JSON.stringify(s),before);
 }
 function select(accept,roll=20){
  for(let seed=1;seed<100000;seed++){
   const rng={rngState:seed},decision=C.die(rng,100),die=C.die(rng,20);
   if(accept?decision<=59&&die===roll:decision>59){get().rngState=seed;return;}
  }throw Error('Controlled independent test seed missing');
 }
 function act(application,loads,accept=true,roll=20){
  select(accept,roll);const before=stock(),sta=b().stamina,minute=s.world.minutes,
   rng={rngState:get().rngState};C.die(rng,100);if(accept)C.die(rng,20);
  const result=Circulation.work(s,witness(application,loads)),q=Circulation.rows(get()).at(-1);
  A.equal(result.independentlyAccepted,accept);A.equal(q.source.rngAfter,rng.rngState);
  A.equal(get().rngState,rng.rngState);A.equal(s.rngState,777);A.equal(s.player.qi,99);
  A.equal(s.world.minutes,minute+(accept?15:5));A.equal(stock(),before-result.qiSpent);
  A.equal(b().stamina,sta-(accept?loads.length:0));A.equal(q.source.check===null,!accept);
  A.equal(active().energy.maxQi,capacity);A.equal(active().energy.flow,flow);
  A.equal(active().stage,stage);A.equal(JSON.stringify(get().originalMeridianGates),gates);
  A.equal(owner.verify(s,get()),true);return {result,q};
 }
 reject(T.PARALLEL,parallel);reject(T.MAP,lower,{gate:1});
 const refusal=act(T.MAP,lower,false);A.equal(refusal.result.qiSpent,0);
 A.equal(T.heatAt(Circulation.rows(get()),phenotype.seal,s.world.minutes),0);
 const a=act(T.MAP,lower);A.equal(a.result.success,true);A.equal(a.result.qiSpent,3);
 A.equal(a.q.source.control.heatAfter,4);reject(T.PARALLEL,parallel);
 const m=act(T.MAP,middle);A.equal(m.result.success,true);A.equal(m.q.source.control.heatAfter,8);
 const c=act(T.PARALLEL,parallel);A.equal(c.result.success,true);A.equal(c.result.qiSpent,6);
 A.deepEqual(c.q.source.control.mappingSeals,[a.q.seal,m.q.seal]);A.equal(c.q.source.control.heatAfter,18);
 reject(T.PARALLEL,parallel);
 // A prospective actor is not permitted to exercise offscreen by merely
 // relabelling a witness. No registration or natural-life claim in this test.
 A.equal(Circulation.anatomy(get(),s.log.at(-1).details,s.world.minutes,'web',true),null);
 for(const field of ['heatAdded','mappingSeals','thermalLimit']){
  const forged=structuredClone(get()),rr=forged.originalMeridianWeb.rests.at(-1);
  rr.source.control[field]=field==='mappingSeals'?[]:0;rr.seal=hash(rr.source);
  A.equal(owner.verify(s,forged),false);
 }
 const foreign=structuredClone(get());foreign.mechanicalFoundation.congenitalPhenotype.seal=hash('foreign phenotype');
 A.equal(owner.verify(s,foreign),false);
 const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440;
 const night=row({actorId:p.actorId,completedDay:day,endMinute:s.world.minutes,noAdditionalPlayerTimeOrFreePower:true});
 (get().originalOffscreenCombatNights||=[]).push(night);
 const prior=stock();A.equal(Night.afterNight(s,get(),night).restoredQi,10);A.equal(stock(),prior+10);
 A.equal(T.heatAt(Circulation.rows(get()),phenotype.seal,s.world.minutes),0);
 // Controlled exhausted body, not a claimed extra exercise.
 const ready=b().stamina;b().stamina=3;
 reject(T.PARALLEL,parallel,{thermalLimit:18,maxStamina:3});
 b().stamina=ready;
 // Actual original independently accepted technique-learning check;
 // previous concurrent work was already paid, no second roll or action.
 select(true);
 const attemptMinute=s.world.minutes,qi=stock(),sta=b().stamina;
 const args=witness('qi-strike',[{branch:'lower',pressure:1}],{branchDemands:undefined,gate:1,techniqueId:'qi_strike',
  noLivingTargetOrDamage:true,actualControlledContactObservation:obs,actualReinforcementObservation:obs,
  noSustainedReinforcementOrSecondTechnique:true,useThousandCurrentPreparation:true});
 // JSON-safe witness: omit irrelevant branchDemands entirely.
 delete s.log[args.witnessIndex].details.branchDemands;
 const learned=Circulation.work(s,args),lesson=Circulation.rows(get()).at(-1);
 A.equal(learned.learned,true);A.equal(lesson.source.control.parallelSeal,c.q.seal);
 A.equal(lesson.source.control.learningBonus,2);A.equal(lesson.source.check.modifier,5+2*lesson.source.candidateSkillRank+2);
 A.equal(stock(),qi-3);A.equal(b().stamina,sta-1);A.equal(s.world.minutes,attemptMinute+15);
 A.equal(s.rngState,777);A.equal(s.player.qi,99);A.equal(owner.verify(s,get()),true);
 const forgedLesson=structuredClone(get()),lr=forgedLesson.originalMeridianWeb.rests.at(-1);
 lr.source.control.learningBonus=3;lr.seal=hash(lr.source);A.equal(owner.verify(s,forgedLesson),false);
 // Controlled genuine stationary contact owner; all earlier local maps,
 // technique, personal reserve and decision are real fixture receipts.
 {
  const fight=structuredClone(s),Q=require('../rules/typed-quantity'),Combat=require('../rules/combat'),Agency=require('../rules/combat-agency'),M=require('../rules/meridian-thousand-current-combat'),Qi=f.QiOwner,
   fp=()=>fight.table.realm.emergentPeople.people.person_1,fr=()=>fp().originalMeridianWeb,fb=()=>fight.table.combatants.npc_person_1,
   distance=n=>Q.make('distance',String(n)),elapsed=n=>Q.make('elapsed',String(n));
  fight.table.combatants.npc_person_1={...Combat.makeCombatant({name:'Independent',toughness:10,defense:12,vigor:2,will:2,sapience:3,stamina:b().maxStamina}),...structuredClone(b())};
  fight.table.combatants['beast:fixture']=Combat.makeCombatant({name:'Stationary beast',toughness:12,defense:18,vigor:2,will:2,sapience:3,stamina:30,boxes:[8,4,2]});
  const opening=row({started:fight.world.minutes,location:'crossing'});
  fight.battle={mode:'tactical-v2',beastId:'fixture',enemyId:'beast:fixture',tacticalOpening:opening,round:1,startedAt:require('../engine').clock(fight),enemyBehavior:{style:'predatory',nonlethal:true}};
  const profile=Qi.candidateContactProfile(fight,p.actorId);
  let seedFound=false;
  for(let seed=1;seed<300000;seed++){const z={rngState:seed};C.die(z,100);if(z.rngState/4294967296>=.48)continue;const die=C.die(z,20);if(die===1||die===20||die+profile.modifier+2<18)continue;C.die(z,100);if(z.rngState/4294967296<.48)continue;fp().rngState=seed;seedFound=true;break;}
  A.equal(seedFound,true);
  let holdFound=false;for(let seed=1;seed<100000;seed++){fight.seed=seed;let ok=true;for(let round=1;round<=2;round++){fight.battle.round=round;if(Agency.choose(fight).plan!=='hold')ok=false;}if(ok){holdFound=true;break;}}
  A.equal(holdFound,true);fight.battle.round=1;
  const initial={independentQiParticipant:Qi.personalSnapshot(fight,p.actorId),independentQiCarry:elapsed(0)};
  fight.battle.tacticalActions={initial,rows:[]};
  const stock=fr().energy.currentQi,sta=fb().stamina,wrng=fight.rngState;
  let pos={separation:distance(3000),extent:distance(700),elapsed:elapsed(0),ended:false};
  for(let i=1;i<=2;i++){
   const opportunity={actorId:p.actorId,originalPresenceHash:profile.shiftHash,originalCombatEntrySeal:profile.originalEntrySeal,learnedTechniqueSource:profile.source,targetId:'beast:fixture',actorCentre:distance(4400),actorBodyExtent:distance(300),actualClearFarSideContactLine:true,noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:obs};
   const ev={type:'story',text:obs,day:require('../engine').day(fight),time:require('../engine').clock(fight),details:{origin:'gm-witnessed-tactical-mundane-action-v2',openingSeal:opening.seal,beastId:'fixture',location:'crossing',index:i,elapsed:pos.elapsed,separation:pos.separation,playerForwardExtent:distance(300),beastForwardExtent:distance(400),independentQiContactOpportunity:opportunity}};
   const expected={rngState:fp().rngState};C.die(expected,100);if(i===1)C.die(expected,20);
   const rec=Qi.resolveCandidateContact(fight,ev,pos,i),end=Q.add(pos.elapsed,elapsed(4000000)),z=rec.source;
   A.equal(z.decision.source.accepted,i===1);A.equal(z.qiSpent,i===1?5:0);A.equal(z.staminaSpent,i===1?2:0);
   if(i===1){A.equal(z.constitutionalRouting.parallelSeal,c.q.seal);A.equal(z.constitutionalRouting.heatAdded,4);A.equal(z.attack.hit,true);}
   else {A.equal(z.constitutionalRouting,undefined);A.equal(z.attack,null);}
   A.equal(fp().rngState,expected.rngState);A.equal(fr().energy.currentQi,stock-5);A.equal(fb().stamina,sta-2);A.equal(fight.rngState,wrng);
   const source={index:i,openingSeal:opening.seal,intent:'guard',witness:ev,witnessHash:hash(ev),result:{enemyAction:'hold',independentQiContact:rec,position:{elapsed:end}}};
   fight.battle.tacticalActions.rows.push(row(source));fight.battle.round++;A.equal(owner.verify(fight,fp()),true);pos={...pos,elapsed:end};
  }
  const active=fight.battle;fight.table.tacticalEncounterHistory=[row({battle:active,openingSeal:opening.seal})];fight.battle=null;
  let prev=null;for(const r of active.tacticalActions.rows)prev=Qi.verifyArchivedContact(fight,active,r,prev);
  A.equal(prev.energy.currentQi,stock-5);A.equal(fight.player.qi,99);
  const episodes=M.independentEpisodes(fp(),fight.world.minutes);A.equal(episodes.length,1);A.equal(episodes[0].heatAfter,4);
  A.equal(T.heatAt(Circulation.rows(fp()),phenotype.seal,fight.world.minutes,episodes),4);
  const original=active.tacticalActions.rows[0].source.result.independentQiContact,edited=structuredClone(original);
  edited.source.constitutionalRouting.modifierDelta=3;edited.seal=hash(edited.source);
  const index=fr().rests.findIndex(x=>x.seal===original.seal);fr().rests[index]=edited;active.tacticalActions.rows[0].source.result.independentQiContact=edited;
  active.tacticalActions.rows[0].seal=hash(active.tacticalActions.rows[0].source);fight.table.tacticalEncounterHistory[0].seal=hash(fight.table.tacticalEncounterHistory[0].source);
  A.equal(owner.verify(fight,fp()),false);
 }
 // Prospective VIII: generated wildlife and actual exchange/request/closure.
 // Earlier independent anatomy and presence remain controlled fixture boundaries.
 {
 const prose=obs,phys=b,QiOwner=f.QiOwner,Q=require('../rules/typed-quantity'),distance=n=>Q.make('distance',String(n)),elapsed=n=>Q.make('elapsed',String(n));
 const N=require('../scripts/new-campaign'),E=require('../engine'),World=require('../rules/world'),H=require('../rules/unified'),
  Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),Request=require('../rules/tactical-request'),
  Provenance=require('../rules/combat-provenance'),Agency=require('../rules/combat-agency'),Combat=require('../rules/combat'),
  Physical=require('../rules/physical-capability');
 let z=null,retreatScene=null,attackScene=null,fragileScene=null;
 for(let seed=941101;seed<942101;seed++){
  const x=N.createIsolatedCandidate({seed,slug:'p7_thousand_contact_'+seed,mode:'guided',age:25,path:'undecided',startLocation:'forest'}).state;
  // Advance the genuine world before installing the explicitly controlled
  // earlier independent-person source, never overwrite a live campaign.
  const old=x.world.minutes;E.advance(x,s.world.minutes-old);World.finalizeTime(x,old);H.sync(x,{source:'legacy'});
  const previous=x.world.minutes;A.equal(E.exploreIsolatedCandidate(x).ok,true);World.finalizeTime(x,previous);H.sync(x,{source:'legacy'});
  if(x.encounter.patientOnly||x.encounter.distanceMetres>10||Physical.readPlayer(x).unresolvedCompatibility.length)continue;
  const wild=x.beasts[x.encounter.beastId];wild.sapience=1;
  wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,sapience:1,worldMinute:x.world.minutes,
   source:'The original wild animal has an individually witnessed durable body and cautious local response.',
   stats:{toughness:8,defense:12,stamina:20,vigor:2,will:2,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[8,4,2]},
   behavior:{style:'predatory',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:'An independently predatory animal may attack, pause, or withdraw from the observed local contact.'},used:false};
  const unopened=structuredClone(x);Provenance.begin(x,{beastId:wild.id});
  const firstPlan=Agency.choose(x).plan;
  if(!['hold','retreat','attack'].includes(firstPlan))continue;
  x.battle.round++;const next=Agency.choose(x).plan;x.battle.round--;
  if(next==='attack')continue;
  if(firstPlan==='hold'&&!z)z=x;
  if(firstPlan==='retreat'&&!retreatScene)retreatScene=x;
  if(firstPlan==='attack'&&unopened.encounter.distanceMetres===2&&!attackScene){
   attackScene=x;const a=unopened.beasts[wild.id].combatAssessment.stats;a.toughness=0;a.vigor=-10;a.boxes=[1,1,1];
   Provenance.begin(unopened,{beastId:wild.id});fragileScene=unopened;
  }
  if(z&&retreatScene&&attackScene)break;
 }
 A.ok(z&&retreatScene&&attackScene&&fragileScene,'Generated wild encounters with actual hold or retreat then independent nonpursuit');
 const actor=structuredClone(get()),id=actor.id,aid=actor.actorId;
 actor.mechanicalFoundation.physicalBaseline={matureReference:require('../rules/individual-physical-baseline').reference({str:10,dex:10,con:20,int:10,wis:20,cha:10})};
 // The controlled original Web owner and actual learned source are retained
 // exactly. No claim that a natural prior anatomy or presence was generated.
 for(const scene of [z,retreatScene,attackScene,fragileScene]){
 scene.table.realm.emergentPeople.people[id]=structuredClone(actor);
 scene.table.combatants['npc_'+id]={...Combat.makeCombatant({name:'Independent',toughness:10,defense:12,vigor:2,will:2,sapience:3,stamina:phys().maxStamina}),...structuredClone(phys())};
 }
 const live=()=>z.table.realm.emergentPeople.people[id],reserve=()=>live().originalMeridianWeb.energy.currentQi,body=()=>z.table.combatants['npc_'+id];
 const qiPath=require.resolve('../rules/independent-original-qi-strike');require(qiPath);const realQi=require.cache[qiPath].exports;
 require.cache[qiPath].exports=QiOwner;
 try{
  const original=structuredClone(z);
  for(const scenario of ['approach-hit','approach-refusal','joint-motion-hit','joint-motion-refusal','retreat-hit','retreat-refusal','concurrent-hit','concurrent-refusal','early-hit','late-hit','interrupt-hit']){
  const joint=scenario.startsWith('joint-motion-'),moving=joint||scenario.startsWith('approach-'),expectedHit=scenario.endsWith('hit'),refused=scenario.endsWith('refusal');
  const retreating=joint||scenario.startsWith('retreat-');
  const concurrent=['concurrent','early','late','interrupt'].some(k=>scenario.startsWith(k+'-')),interrupt=scenario==='interrupt-hit',early=scenario==='early-hit'||interrupt,late=scenario==='late-hit';
  z=structuredClone(interrupt?fragileScene:concurrent?attackScene:retreating?retreatScene:original);
  // Controlled personal seeds select test branches, not a substituted roll.
  const profile=QiOwner.candidateContactProfile(z,aid);
  let selected=false;
  for(let seed=1;seed<100000;seed++){
   const rng={rngState:seed};C.die(rng,100);const accepted=rng.rngState/4294967296<.48,roll=C.die(rng,20),margin=roll+profile.modifier+2-12;
   const matches=refused?!accepted:accepted&&(interrupt?roll===20:expectedHit?roll>1&&roll<20&&margin>=5&&margin<=9:roll===1||roll!==20&&margin<0);
   if(matches){live().rngState=seed;selected=true;break;}
  }
  A.equal(selected,true);
  const initialQi=reserve(),initialSta=body().stamina,playerQi=z.player.qi,
   started=z.world.minutes,worldRng=z.rngState,base=Encounter.sceneStatus(z).tactical;
  const mundane={force:Q.make('force','100'),loadedStroke:distance(20),reachBeyondSurface:distance(500),transferPermille:500,
   individualActionCalibration:prose,contactSurfaceObservation:prose,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
   targetTissue:{contactRegion:prose,localCalibration:prose,lightWoundReference:Q.make('impact-work','20000')}};
  const exit=Q.add(base.separation,distance(1000));
  function action(intent,includeNPC){
   const v=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source;
   const d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,
    openingSeal:z.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(z),
    currentBodyAndLaneObservation:prose,exitBoundaryObservation:prose,restToRestClearLongitudinalLanes:true,
    supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
    playerForwardExtent:distance(500),beastForwardExtent:distance(concurrent?1100:750),disengagementSeparation:exit,playerAction:mundane,beastAction:mundane};
   if(z.table.combatants[z.battle.enemyId].wounds.some(n=>n>0))d.currentInjuredFunction={
    playerFunctionalObservation:prose,beastFunctionalObservation:prose,
    currentLocalMotionAndContactSupported:true,noHealingOrRestoredFunctionAssumed:true};
   if(includeNPC)d.independentQiContactOpportunity={actorId:aid,originalPresenceHash:profile.shiftHash,
    originalCombatEntrySeal:profile.originalEntrySeal,learnedTechniqueSource:profile.source,targetId:z.battle.enemyId,
    actorCentre:Q.add(v.separation,distance(concurrent?1900:joint?3250:retreating?2450:moving?2350:1550)),actorBodyExtent:distance(300),actualClearFarSideContactLine:true,
    noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:prose,
    ...(moving?{approach:{distance:distance(800),clearPathObservation:prose,footingAndBrakingObservation:prose,unassistedRestToRest:true}}:{}),
    ...(retreating?{movingTargetContact:{actualClearRetreatLaneObservation:prose,contactOnlyAtCompletedTrajectory:true,noEarlyContactOrImpulse:true}}:{}),
    ...(concurrent?{concurrentContact:{contactAt:elapsed(late?2000000:1000000),ordinaryContactAt:elapsed(early?2000000:1000000),bothCommittedBeforeContact:true,stationarySeparateInterfaces:true,currentTimingObservation:prose}}:{})};
   C.event(z,'story',prose,d);return {intent,witnessIndex:z.log.length-1};
  }
  const args=action(concurrent&&!early&&!late?'strike':'guard',true);
  C.event(z,'story','The independently visible local situation remains unchanged as the player guards.',{});
  const request={requestId:'p7-thousand-contact-'+scenario,expectedRevision:Request.revision(z),operation:'exchange',args};
  // A changed personal RNG invalidates an as-yet uncommitted request.
  const changed=structuredClone(z);changed.table.realm.emergentPeople.people[id].rngState++;
  const snapshot=JSON.stringify(changed);A.throws(()=>Request.run(changed,request),/Stale tactical/);A.equal(JSON.stringify(changed),snapshot);
  if(moving){
   const invalid=structuredClone(z);invalid.log[args.witnessIndex].details.independentQiContactOpportunity.approach.distance=distance(9999);
   const before=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/approach exceeds/);A.equal(JSON.stringify(invalid),before);
   const overlap=structuredClone(z);overlap.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(1300));
   const beforeOverlap=JSON.stringify(overlap);A.throws(()=>Encounter.exchange(overlap,args),/intersect/);A.equal(JSON.stringify(overlap),beforeOverlap);
  }
  if(retreating){
   const invalid=structuredClone(z);invalid.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(1550));
   const before=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/intersect/);A.equal(JSON.stringify(invalid),before);
   const distant=structuredClone(z);distant.log[args.witnessIndex].details.independentQiContactOpportunity.actorCentre=Q.add(base.separation,distance(4050));
   const far=JSON.stringify(distant);A.throws(()=>Encounter.exchange(distant,args),/outside/);A.equal(JSON.stringify(distant),far);
  }
  const out=Request.run(z,request),after=JSON.stringify(z);
  const cost=refused?0:5,sta=refused?0:moving?3:2;
  const personal=z.battle.tacticalActions.rows[0].source.result.independentQiContact.source;
  A.equal(personal.constitutionalRouting?.heatAdded,refused?undefined:4);A.equal(personal.constitutionalRouting?.parallelSeal,refused?undefined:c.q.seal);
  A.equal(out.observedIndependentQiContact.accepted,!refused);A.equal(out.observedIndependentQiContact.hit,expectedHit);
  if(moving){const receipt=z.battle.tacticalActions.rows[0].source.result.independentQiContact.source,w=receipt.decision.source.window;
   A.equal(w.initialClearance.value,joint?'2200':'1300');A.equal(w.clearance.value,joint?'400':'500');A.equal(w.approach.elapsed.value,'3000000');
   A.equal(w.approach.contactAt.value,'4000000');A.deepEqual(receipt.actorCentreAfter,refused?w.actorCentre:w.contactCentre);
   A.equal(out.observedIndependentQiContact.approached,!refused);A.deepEqual(out.observedIndependentQiContact.actualMovement,refused?null:distance(800));
  }
  if(retreating){const row=z.battle.tacticalActions.rows[0].source.result,w=row.independentQiContact.source.decision.source.window;
   A.equal(w.initialClearance.value,joint?'2200':'1400');A.equal(w.clearance.value,'400');A.equal(w.targetMotion.contactAt.value,'4000000');
   A.deepEqual(row.position.separation,Q.add(base.separation,distance(1000)));A.equal(row.beastCost,1);
   A.equal(out.observedIndependentQiContact.contactAfterOpponentMovement,true);
  }
  A.equal(reserve(),initialQi-cost);A.equal(body().stamina,initialSta-sta);
  if(interrupt){A.equal(z.table.combatants[z.battle.enemyId].status,'knocked_out');A.equal(out.interrupted.actor,'beast');A.equal(out.opponentReached,true);A.equal(z.battle.tacticalActions.rows[0].source.result.beastAction.check,null);}
  else A.equal(z.table.combatants[z.battle.enemyId].wounds[0],expectedHit?1:0);
  if(concurrent){const row=z.battle.tacticalActions.rows[0].source.result,seq=row.independentContactSequence;
   A.equal(seq.find(x=>x.actor==='independent').at.value,late?'2000000':'1000000');
   A.equal(seq.find(x=>x.actor==='beast').at.value,early?'2000000':'1000000');
   A.equal(row.simultaneousDefenseOrder,early||late?null:'independent-then-ordinary');
   A.equal(owner.verify(z,live()),true);
  }
  A.equal(z.player.qi,playerQi);if(!concurrent)A.equal(z.rngState,worldRng);A.equal(z.world.minutes,started);
  A.equal(out.tactical.elapsed.value,'4000000');A.deepEqual(Request.run(z,request),out);A.equal(JSON.stringify(z),after);
  if(interrupt){console.log('P7 Thousand-Current generated earlier incapacity interruption PASS');continue;}
  const leave=action('withdraw',false),closed=Request.run(z,{requestId:'p7-thousand-close-'+scenario,expectedRevision:Request.revision(z),operation:'exchange',args:leave});
  A.equal(closed.ended,true);A.equal(z.battle,null);A.equal(Actions.clockCarry(z).value,'8000000');
  A.equal(z.world.minutes,started);A.equal(reserve(),initialQi-cost);A.equal(owner.verify(z,live()),true);
  const M=require('../rules/meridian-thousand-current-combat'),heat=M.independentEpisodes(live(),z.world.minutes);
  A.equal(heat.length,refused?0:1);if(!refused)A.equal(heat[0].heatAfter,4);
  const final=JSON.stringify(z);A.deepEqual(Request.run(z,request),out);A.equal(JSON.stringify(z),final);
  console.log('P7 Thousand-Current generated wildlife actual independent contact request and closure PASS: '+JSON.stringify({scenario,hit:out.observedIndependentQiContact.hit,qiSpent:cost,staminaSpent:sta,elapsed:'8000000',noDoubleRequest:true}));
  }
 }finally{require.cache[qiPath].exports=realQi;}
 }
 // Prospective VIII in actual human-only group owner; ordinary peers retain independent costs.
 {
 const prose=obs,phys=b,QiOwner=f.QiOwner,Q=require('../rules/typed-quantity'),distance=n=>Q.make('distance',String(n)),elapsed=n=>Q.make('elapsed',String(n));
 const Field=require('../rules/tactical-independent-field'),Request=require('../rules/tactical-request'),Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),
  Combat=require('../rules/combat'),N=require('../scripts/new-campaign'),E=require('../engine'),World=require('../rules/world'),H=require('../rules/unified');
 function learnedOther(personId){
  const f=fixture(true,personId),{p,s,body,daily,rest,choose,Circulation}=f;
  for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
  p.status='active';p.ageBand='adult, exact birthday not established';body.npcOrigin.actorId=p.actorId;s.world.location='crossing';
  s.table.realm={emergentPeople:{people:{[personId]:p}},independentPersonLives:{people:{[personId]:{actual:true}}}};
  choose('success');C.event(s,'story',prose,{origin:Circulation.WITNESS,actorId:p.actorId,location:'crossing',application:'qi-strike',pressure:1,gate:1,techniqueId:'qi_strike',actualCirculationObservation:prose,actualPressureLimit:prose,controlledReturnObservation:prose,controlledReturn:true,noExternalEffect:true,noLivingTargetOrDamage:true,actualControlledContactObservation:prose,actualReinforcementObservation:prose,noSustainedReinforcementOrSecondTechnique:true});
  A.equal(Circulation.work(s,{actorId:p.actorId,witnessIndex:s.log.length-1}).learned,true);
  const individual=s.table.realm.emergentPeople.people[personId];individual.mechanicalFoundation.congenitalPhenotype={loci:[]};
  return {p:individual,b:s.table.combatants['npc_'+personId]};
 }
 const constitutional={p:structuredClone(get()),b:structuredClone(phys())},peerTwo=learnedOther('person_2'),peerThree=learnedOther('person_3');
 const qiPath=require.resolve('../rules/independent-original-qi-strike');require(qiPath);const realQi=require.cache[qiPath].exports;
 require.cache[qiPath].exports=QiOwner;
 try{
 for(const scenario of ['duel','group','group-refusal','interrupted-duel']){
  const interrupt=scenario==='interrupted-duel',people=scenario.startsWith('group')?[constitutional,peerTwo,peerThree]:[constitutional,peerTwo],z=N.createIsolatedCandidate({seed:789123,slug:'p7_thousand_human_'+scenario.replace('-','_'),mode:'guided',age:25,path:'undecided',startLocation:'forest'}).state;
  const old=z.world.minutes;E.advance(z,s.world.minutes-old);World.finalizeTime(z,old);H.sync(z,{source:'legacy'});
  const originalPlayer=JSON.stringify(z.table.combatants.player),playerQi=z.player.qi,initialMinute=z.world.minutes,initialWorldRng=z.rngState,
   coords=[[1000,1000],[2200,1000],[1600,2000]],spent={};
  for(let i=0;i<people.length;i++){
   const t=people[i],p=structuredClone(t.p),id=p.id;
   z.table.realm.emergentPeople.people[id]=p;
   z.table.combatants['npc_'+id]={...Combat.makeCombatant({name:'Human '+i,toughness:interrupt&&i===1?0:8,defense:12,vigor:interrupt&&i===1?-10:2,will:2,sapience:3,stamina:t.b.maxStamina,boxes:interrupt&&i===1?[1,1,1]:[8,4,2]}),...structuredClone(t.b)};
   const actor=z.table.combatants['npc_'+id];spent[id]={qi:p.originalMeridianWeb.energy.currentQi,sta:actor.stamina};
   const profile=QiOwner.candidateContactProfile(z,p.actorId);
   for(let seed=1;seed<100000;seed++){const rng={rngState:seed};C.die(rng,100);const accepted=rng.rngState/4294967296<.38,roll=C.die(rng,20),margin=roll+profile.modifier+(i===0?2:0)-12;
    if(scenario==='group-refusal'&&i===2?!accepted:accepted&&(interrupt&&i===0?roll===20:roll>1&&roll<20&&margin>=5&&margin<=9)){p.rngState=seed;break;}}
  }
  const entry=people.map((t,i)=>{const p=QiOwner.candidateContactProfile(z,t.p.actorId);return {actorId:p.actorId,centre:{x:distance(coords[i][0]),y:distance(coords[i][1])},extent:distance(300),originalPresenceHash:p.shiftHash,originalCombatEntrySeal:p.originalEntrySeal,learnedTechniqueSource:p.source};});
  C.event(z,'story',prose,{origin:Field.ENTRY,location:z.world.location,participants:entry,actualConflictObservation:prose,allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
  const request={requestId:'human-open-'+scenario,operation:'begin-independent',expectedRevision:Request.revision(z),args:{witnessIndex:z.log.length-1}};
  const opened=Request.run(z,request);A.equal(opened.noPlayerParticipation,true);A.equal(opened.participants.length,people.length);
  const opportunity=(i)=>({actorId:entry[i].actorId,targetActorId:entry[(i+1)%entry.length].actorId,contactAt:elapsed(interrupt&&i===1?2000000:1000000),currentLocalContactObservation:prose,noAssumedConsentOrFutureMovement:true});
  const witness=(ending=false)=>{const view=Encounter.sceneStatus(z);C.event(z,'story',prose,{origin:Field.WITNESS,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,index:z.battle.rows.length+1,elapsed:view.elapsed,conditionSeal:Field.witnessCondition(z),currentLocalSituationObservation:prose,noUnresolvedParticipantAction:true,...(ending?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:prose,noFutureSafetyGuarantee:true}:{stationaryUnobstructedLocalInterfaces:true,opportunities:entry.map((_,i)=>opportunity(i))})});return {intent:ending?'end_independent':'observe_independent',witnessIndex:z.log.length-1};};
  const args=witness(),req={requestId:'human-contact-'+scenario,operation:'exchange',expectedRevision:Request.revision(z),args};
  const bad=structuredClone(z);bad.log[args.witnessIndex].details.opportunities[0].targetActorId='emergent:person_99';
  const badState=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/contact required/);A.equal(JSON.stringify(bad),badState);
  const out=Request.run(z,req),frozen=JSON.stringify(z);A.equal(out.observedContacts.length,people.length);
  A.equal(out.observedContacts.filter(x=>x.accepted).length,scenario==='group-refusal'?2:people.length);A.equal(out.observedContacts.filter(x=>x.hit).length,interrupt?1:scenario==='group-refusal'?2:people.length);
  if(interrupt){A.equal(out.observedContacts[1].interrupted,true);A.equal(z.table.combatants.npc_person_2.status,'knocked_out');}
  for(const t of people){const id=t.p.id,p=z.table.realm.emergentPeople.people[id];const refused=scenario==='group-refusal'&&id==='person_3';const routed=id==='person_1'&&!refused;A.equal(p.originalMeridianWeb.energy.currentQi,spent[id].qi-(refused?0:routed?5:3));
   const contact=z.battle.rows[0].source.result.contacts.find(x=>x.source.actorId===p.actorId).source;
   A.equal(contact.constitutionalRouting?.heatAdded,routed?4:undefined);
   A.equal(owner.verify(z,p),true);const incoming=z.battle.rows[0].source.result.contacts.find(x=>x.source.decision.source.window.targetId==='npc_'+id)?.source.attack;
   const brace=interrupt&&id==='person_2'?3:0;A.equal(incoming?.braced??false,brace>0);
   A.equal(z.table.combatants['npc_'+id].stamina,spent[id].sta-(refused?0:routed?2:1)-brace);}
  A.equal(JSON.stringify(z.table.combatants.player),originalPlayer);A.equal(z.player.qi,playerQi);
  if(!interrupt)A.equal(z.rngState,initialWorldRng);
  A.equal(z.world.minutes,initialMinute);A.equal(out.elapsed.value,'4000000');
  A.deepEqual(Request.run(z,req),out);A.equal(JSON.stringify(z),frozen);
  const closeArgs=witness(true),closed=Request.run(z,{requestId:'human-close-'+scenario,operation:'exchange',expectedRevision:Request.revision(z),args:closeArgs});
  A.equal(closed.ended,true);A.equal(z.battle,null);A.equal(Actions.clockCarry(z).value,'5000000');
  A.equal(z.world.minutes,initialMinute);for(const t of people)A.equal(owner.verify(z,z.table.realm.emergentPeople.people[t.p.id]),true);
  const heat=require('../rules/meridian-thousand-current-combat').independentEpisodes(z.table.realm.emergentPeople.people.person_1,z.world.minutes);
  A.equal(heat.length,1);A.equal(heat[0].heatAfter,4);
  const archived=JSON.stringify(z);A.deepEqual(Request.run(z,req),out);A.equal(JSON.stringify(z),archived);
  const altered=structuredClone(z),archive=altered.table.tacticalEncounterHistory.at(-1),contact=archive.source.battle.rows[0].source.result.contacts[0];contact.source.energyAfter.currentQi++;contact.seal=hash(contact.source);archive.source.battle.rows[0].seal=hash(archive.source.battle.rows[0].source);archive.seal=hash(archive.source);A.throws(()=>Actions.clockCarry(altered),/Unverified/);
  console.log('P7 Thousand-Current actual human-only tactical transaction PASS: '+JSON.stringify({scenario,participants:people.length,hits:out.observedContacts.filter(x=>x.hit).length,interrupted:out.observedContacts.filter(x=>x.interrupted).length,elapsed:closed.elapsed.value}));
 }
 }finally{require.cache[qiPath].exports=realQi;}
 }
 const failure=act(T.PARALLEL,parallel,true,1);A.equal(failure.result.success,false);
 A.equal(failure.q.source.check.degree,'severe failure');A.equal(failure.result.observableInjury,true);
 A.equal(b().wounds[0],1);A.equal(failure.q.source.control.heatAdded,10);
 A.equal(T.plan(c.q.source.scope,c.q.source.witness.details,s.world.minutes+600,{flow},Circulation.rows(get())),null);
 A.equal(require('../rules/congenital-origins').supportsCatalogue(8),true);A.equal(require('../rules/congenital-origins').supportsCatalogue(9),false);
});


test('prospective Thousand-Current independent private discovery uses original daily choice, map and parallel return',()=>{
 const {s,p,body,ctx,owner,daily,rest,Circulation,choose}=fixture(true,'person_1',false,true),
  T=require('../rules/meridian-thousand-current');
 for(let i=0;i<6;i++)daily();rest();A.equal(daily().formed,true);rest();
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const r=p.originalMeridianWeb,stage=r.stage,capacity=r.energy.maxQi,flow=r.energy.flow,
  gates=JSON.stringify(p.originalMeridianGates),phenotype=p.mechanicalFoundation.congenitalPhenotype,
  originalPlayer=JSON.stringify(s.player),originalRng=s.rngState;
 function privateDay(kind='success'){
  choose(kind);ctx.originalShift={hash:'shift'};ctx.dailyActivity={action:'practice',focus:'meridian'};ctx.condition={};
  s.world.minutes=(ctx.workDay+1)*1440;
  const minute=s.world.minutes,qi=r.energy.currentQi,sta=body.stamina,log=JSON.stringify(s.log),
   rng={rngState:p.rngState};C.die(rng,100);if(kind!=='refuse')C.die(rng,20);
  const out=Circulation.afterDaily(s,ctx),receipt=Circulation.rows(p).at(-1),q=receipt.source;
  A.ok(out);A.equal(q.privateExercise.protocol,T.PRIVATE);A.equal(q.witness,undefined);
  A.equal(q.privateExercise.actualLocalThermalObservation,undefined);
  A.equal(q.privateExercise.actualBranchMappingObservation,undefined);
  A.equal(q.privateExercise.actualSimultaneousBranchObservation,undefined);
  A.equal(out.independentlyAccepted,kind!=='refuse');A.equal(out.actualOriginalCheck,kind!=='refuse');
  A.equal(out.noAdditionalTime,true);A.equal(out.noPlayerKnowledge,true);
  A.equal(s.world.minutes,minute);A.equal(JSON.stringify(s.log),log);
  A.equal(p.rngState,rng.rngState);A.equal(q.rngAfter,rng.rngState);
  A.equal(r.energy.currentQi,qi-out.actualQiSpent);A.equal(body.stamina,sta-out.actualStaminaSpent);
  A.equal(r.stage,stage);A.equal(r.energy.maxQi,capacity);A.equal(r.energy.flow,flow);
  A.equal(JSON.stringify(p.originalMeridianGates),gates);A.equal(JSON.stringify(s.player),originalPlayer);A.equal(s.rngState,originalRng);
  A.equal(owner.verify(s,p),true);A.equal(Circulation.afterDaily(s,ctx),null);
  ctx.workDay++;rest();return receipt;
 }
 const refusal=privateDay('refuse');A.equal(refusal.source.qiSpent,0);A.equal(refusal.source.staminaAfter,refusal.source.staminaBefore);
 A.equal(refusal.source.actualMinutes,5);A.equal(refusal.source.check,null);
 A.equal(T.heatAt(Circulation.rows(p),phenotype.seal,s.world.minutes),0);
 const a=privateDay(),m=privateDay(),h=privateDay();
 A.deepEqual([a,m,h].map(x=>x.source.privateExercise.branchDemands),['lower','middle','high'].map(branch=>[{branch,pressure:1}]));
 for(const x of [a,m,h]){A.equal(x.source.scope.application,T.MAP);A.equal(x.source.qiSpent,2);A.equal(x.source.check.success,true);A.equal(x.source.control.heatAdded,1);}
 const combined=privateDay(),q=combined.source;
 A.equal(q.scope.application,T.PARALLEL);A.deepEqual(q.privateExercise.branchDemands,[{branch:'lower',pressure:1},{branch:'middle',pressure:1}]);
 A.equal(q.qiSpent,4);A.equal(q.staminaBefore-q.staminaAfter,2);A.equal(q.check.success,true);
 A.deepEqual(q.control.mappingSeals,[a.seal,m.seal]);A.equal(q.control.heatAdded,4);A.equal(q.control.thermalLimit,18);
 A.equal(Circulation.anatomy(p,q.privateExercise,q.startMinute,'web'),null,'Private proposal cannot be relabelled as witnessed evidence');
 for(const field of ['branchDemands','protocol']){
  const forged=structuredClone(p),rr=forged.originalMeridianWeb.rests.find(x=>x.seal===combined.seal);
  if(field==='branchDemands')rr.source.privateExercise.branchDemands[0].pressure=2;else rr.source.privateExercise.protocol='invented';
  rr.seal=hash(rr.source);A.equal(owner.verify(s,forged),false);
 }
 A.equal(require('../rules/congenital-origins').supportsCatalogue(8),true);A.equal(require('../rules/congenital-origins').supportsCatalogue(9),false);
});


test('prospective VIII mixed Deep-Basin and Thousand-Current use one original reserve and only separated returns',()=>{
 const {s,p,body,ctx,owner,daily,rest,Circulation,choose}=fixture(true,'person_1',false,'mixed'),
  T=require('../rules/meridian-thousand-current');
 // Controlled earlier phenotype/Gates/Sea, actual Web formation, daily
 // decision, circulation and reserve replay. No source-born trajectory claim.
 for(let i=0;i<30&&p.originalMeridianWeb?.stage!==5;i++){daily();rest();}
 A.equal(p.originalMeridianWeb.stage,5);
 s.table.realm={emergentPeople:{people:{person_1:p}},independentPersonLives:{people:{person_1:{actual:true}}}};
 const r=p.originalMeridianWeb,capacity=r.energy.maxQi,flow=r.energy.flow,
  gates=JSON.stringify(p.originalMeridianGates),phen=p.mechanicalFoundation.congenitalPhenotype;
 A.equal(T.anatomyMode(phen),'deep-basin-shared');A.equal(capacity,564);A.equal(flow,14);
 const d={application:T.MAP,branchDemands:[{branch:'lower',pressure:1}],pressure:1,protocol:T.PRIVATE,noNewGateOrReserve:true,noExternalEffect:true};
 A.equal(Circulation.anatomy(p,d,s.world.minutes,'web',true),null);
 const both={...d,application:T.PARALLEL,branchDemands:[{branch:'high',pressure:1},{branch:'lower',pressure:1}]};
 A.equal(Circulation.anatomy(p,both,s.world.minutes,'web',true),null);
 function privateDay(){
  choose('success');ctx.originalShift={hash:'shift'};ctx.dailyActivity={action:'practice',focus:'meridian'};ctx.condition={};
  s.world.minutes=(ctx.workDay+1)*1440;const minute=s.world.minutes,qi=r.energy.currentQi,sta=body.stamina,
   log=JSON.stringify(s.log),rng={rngState:p.rngState};C.die(rng,100);C.die(rng,20);
  const result=Circulation.afterDaily(s,ctx),q=Circulation.rows(p).at(-1);
  A.ok(result?.success);A.equal(q.source.scope.anatomyMode,'deep-basin-shared');
  A.equal(q.source.privateExercise.protocol,T.PRIVATE);A.equal(q.source.witness,undefined);
  A.equal(r.energy.currentQi,qi-result.actualQiSpent);A.equal(body.stamina,sta-result.actualStaminaSpent);
  A.equal(p.rngState,rng.rngState);A.equal(s.world.minutes,minute);A.equal(JSON.stringify(s.log),log);
  A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(r.energy.maxQi,capacity);A.equal(r.energy.flow,flow);
  A.equal(r.stage,5);A.equal(JSON.stringify(p.originalMeridianGates),gates);A.equal(owner.verify(s,p),true);
  ctx.workDay++;const before=r.energy.currentQi,night=rest();
  A.equal(night.restoredQi,Math.min(6,capacity-before));A.equal(r.energy.currentQi,before+night.restoredQi);
  return q;
 }
 const middle=privateDay(),high=privateDay(),pair=privateDay();
 A.deepEqual(middle.source.privateExercise.branchDemands,[{branch:'middle',pressure:1}]);
 A.deepEqual(high.source.privateExercise.branchDemands,[{branch:'high',pressure:1}]);
 A.deepEqual(pair.source.privateExercise.branchDemands,[{branch:'high',pressure:1},{branch:'middle',pressure:1}]);
 A.equal(pair.source.qiSpent,4);A.equal(pair.source.control.thermalLimit,18);
 A.deepEqual(pair.source.control.mappingSeals,[high.seal,middle.seal]);
 const bad=structuredClone(p),q=bad.originalMeridianWeb.rests.find(x=>x.seal===pair.seal);
 q.source.scope.anatomyMode='isolated';q.seal=hash(q.source);A.equal(owner.verify(s,bad),false);
 A.equal(require('../rules/congenital-origins').supportsCatalogue(8),true);A.equal(require('../rules/congenital-origins').supportsCatalogue(9),false);
});
