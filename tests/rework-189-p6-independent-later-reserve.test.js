'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 Core=require('../rules/core'),Build=require('../rules/build'),Skills=require('../rules/independent-candidate-skills');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function row(source){return {source,seal:hash(source)};}
function load(path,deps,hostObjects=false){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 const wrapped='(function(require,module,exports,structuredClone){'+src+'\n})';
 // The custody owner's plain-object guard must see the same host realm
 // for both receipt object literals and structuredClone results.
 (hostObjects?Vm.runInThisContext(wrapped):Vm.runInNewContext(wrapped))(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;
}
function fixture(system,available=4){
 const arc=system==='arcane',actorId='emergent:person_1',originHash='origin',id='person_1',
  p={id,actorId,originHash,personality:'steady',fatigue:0,rngState:1,mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:20,wis:20}}},
  body={status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],npcOrigin:{seal:'body'}},
  s={mechanicsVersion:2,world:{minutes:2880},rngState:777,player:{mana:99,soul:{reserve:99}},table:{combatants:{npc_person_1:body}},log:[]};
 const earlier=row({actorId,individualOriginHash:originHash,day:0,startMinute:600,actualMinutes:180,accepted:true,target:arc?'circle1':'phase1',outcome:arc?'circle-formed':'breakthrough'}),
  rest=row({completedMinute:1440,completedDay:1,restored:available}),cap=arc?Build.arcaneProfile(1).mana:Build.soulProfile(1,{will:5}).soulReserve;
 p.originalEarlyDisciplinePreparation={[system]:{sessions:[earlier],lastAttemptDay:0,[arc?'manaRests':'soulRests']:[rest]}};
 if(arc)p.originalArcaneCore={circles:1,originalCircleOneSourceHash:earlier.seal,geometry:'original individual geometry',currentMana:available,structuredMana:cap};
 else p.originalFirstPowerMilestones={soul:{kind:'soul-phase-one',phase:1,originalSourceHash:earlier.seal,soulReserve:available,maxSoulReserve:cap,perceptionRangeMetres:Build.soulProfile(1,{will:5}).perceptionRangeMetres}};
 const earlierSnapshot=()=>JSON.stringify({early:p.originalEarlyDisciplinePreparation,core:p.originalArcaneCore,first:p.originalFirstPowerMilestones}),
  early={verify:()=>true,chance:()=>59,candidateUsedDay:actor=>Math.max(0,actor.originalArcaneCircleTwo?.lastAttemptDay??-1,actor.originalSoulThreadTwo?.lastAttemptDay??-1,actor.originalArcaneMatrix?.lastAttemptDay??-1,actor.originalSoulLatticeThree?.lastAttemptDay??-1)},
  night={verifiedNight:(state,actor,q)=>q.actorId===actorId&&q.originalCombatEntrySeal==='body'&&q.completedMinute<=state.world.minutes&&['offscreen','witnessed'].includes(q.sourceKind)&&
   q.originalNightSeal==='original-night-'+q.completedMinute};
 const H=load('../rules/independent-later-reserve-handoff',{'node:crypto':Crypto,'./build':Build,'../world/independent-meridian-night-qi':night});
 let Perception;const proofDays=new Map();
 const common={'./independent-retained-early-soul-perception':{validRow:(...a)=>Perception.validRow(...a)},'node:crypto':Crypto,'./core':Core,'./combat':{harm:(_s,c)=>{c.wounds[0]++;}},'./build':Build,
  './independent-original-discipline-preparation':early,'./independent-later-reserve-handoff':H,
  '../world/independent-original-power-days':{opportunityEvidence:ctx=>structuredClone(proofDays.get(ctx.workDay)??{actual:true,privatePhysicalSite:'crossing'}),verifyEvidence:(_s,_p,q)=>q.origin!=='candidate-independent-retained-early-soul-perception-v1'||JSON.stringify(q.offscreenOpportunity)===JSON.stringify(proofDays.get(q.day))},
  './independent-original-basic-techniques':require('../rules/independent-original-basic-techniques'),'./independent-arcane-external-mana':require('../rules/independent-arcane-external-mana')};
 const owner=arc?load('../rules/independent-original-arcane-circle-two',{...common,'./arcane-shared-original-circle-two':require('../rules/arcane-shared-original-circle-two')}):
  load('../rules/independent-original-soul-thread-two',{...common,'./soul-shared-original-threading':require('../rules/soul-shared-original-threading')});
 const third=arc?load('../rules/independent-original-arcane-matrix-three',{...common,
  './independent-original-arcane-circle-two':owner,'./arcane-shared-original-matrix':require('../rules/arcane-shared-original-matrix')}):
  load('../rules/independent-original-soul-lattice-three',{...common,'./independent-original-soul-thread-two':owner,
   './soul-shared-original-threading':require('../rules/soul-shared-original-threading'),'./soul-shared-original-resonance-lattice':require('../rules/soul-shared-original-resonance-lattice'),
   './first-stage-senses':{ownSoulPerceptionSpec:(wis)=>({dc:12,modifier:Math.floor((wis-10)/2)+2,reserveCost:2,minutes:6})}});
 const recovery=arc?load('../world/independent-arcane-night-mana',{'node:crypto':Crypto,'../rules/build':Build,'./independent-meridian-night-qi':night,'../rules/independent-original-arcane-circle-two':owner,'../rules/independent-original-arcane-matrix-three':third}):
  load('../world/independent-soul-night-reserve',{'../rules/independent-original-discipline-preparation':early,'../rules/independent-retained-early-soul-perception':{validRow:(...a)=>Perception.validRow(...a)},'node:crypto':Crypto,'./independent-meridian-night-qi':night,'../rules/independent-original-soul-thread-two':owner,'../rules/independent-original-soul-lattice-three':third});
 if(!arc)Perception=load('../rules/independent-retained-early-soul-perception',{...common,'./first-stage-senses':require('../rules/first-stage-senses'),'../world/person-presence':{historicalEmergentShift:()=>true},'../world/lived-places':{location:()=>({biome:'settlement'})},'./independent-candidate-skills':{...Skills,verifySources:(state,a)=>{try{Skills.timeline(a);return recovery.replay(state,a,a.originalEarlyDisciplinePreparation.soul)?.currentReserve===a.originalFirstPowerMilestones.soul.soulReserve&&owner.verify(state,a)&&third.verify(state,a);}catch{return false;}}}});
 const ctx={actor:p,body,workDay:1,site:'crossing',originalShiftHash:'shift'};
 function choose(accepted){
  for(let seed=1;seed<100000;seed++){const z={rngState:seed},choice=Core.die(z,100),roll=Core.die(z,20);if(accepted?choice<=59&&roll===20:choice>59){p.rngState=seed;return;}}throw Error('fixture seed');
 }
 return {s,p,body,ctx,owner,third,recovery,H,arc,choose,earlierSnapshot,Perception,proofDays,record:()=>arc?p.originalArcaneCircleTwo:p.originalSoulThreadTwo};
}
test('candidate Second Circle and Thread use original checks and exactly one verified earlier reserve',()=>{
 for(const k of ['arcane','soul']){
  const f=fixture(k),{s,p,body,ctx,owner,arc}=f,before=f.earlierSnapshot();f.choose(true);
  const result=owner.afterDaily(s,ctx),r=f.record();
  A.equal(r.completed,true);A.equal(r.candidateHandoff.balance,4);A.equal(r.candidateHandoff.minute,2040);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,2);A.equal(r.sessions.length,1);A.equal(r.sessions[0].source.check.roll,20);
  A.equal(r.sessions[0].source.check.degree,'exceptional');A.equal(arc?result.actualManaSpent:result.originalSoulReserveSpent,2);
  A.equal(body.stamina,arc?8:7);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(s.player.soul.reserve,99);
  A.equal(f.earlierSnapshot(),before);A.equal(owner.verify(s,p),true);A.equal(owner.afterDaily(s,ctx),null);
  A.equal(s.world.minutes,2880);A.equal(s.log.length,0);
  const beforeRecovery=JSON.stringify(r);
  const rejected={seal:'original-night-2150',source:{endMinute:2150,completedDay:1}};
  A.throws(()=>f.recovery.afterNight(s,p,rejected),/chronology/);A.equal(JSON.stringify(r),beforeRecovery);
  const night={seal:'original-night-2880',source:{endMinute:2880,completedDay:2}};
  const restored=f.recovery.afterNight(s,p,night),maximum=arc?Build.arcaneProfile(2).mana:r.maxReserve,after=Math.min(maximum,2+(arc?12:3));
  A.equal(arc?restored.actualOriginalManaRestored:restored.originalSoulReserveRestored,after-2);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,after);A.equal(f.earlierSnapshot(),before);A.equal(f.recovery.afterNight(s,p,night),null);
  s.world.minutes=4380;const next={sourceHash:'original-night-4380',result:{endedMinute:4380}};
  const witnessed=f.recovery.afterWitnessedNight(s,p,next);A.equal(arc?witnessed.actualOriginalManaRestored:witnessed.originalSoulReserveRestored,Math.min(maximum,after+(arc?12:3))-after);A.equal(arc?r.manaRemaining:r.reserveRemaining,Math.min(maximum,after+(arc?12:3)));
  A.equal(owner.verify(s,p),true);A.equal(f.earlierSnapshot(),before);
  const tampered=structuredClone(p),bad=arc?tampered.originalArcaneCircleTwo:tampered.originalSoulThreadTwo;
  bad.candidateHandoff.balance++;A.equal(owner.verify(s,tampered),false);
  const old=structuredClone(p);old.originalEarlyDisciplinePreparation[k][arc?'manaRests':'soulRests'][0].source.completedMinute=3000;
  A.equal(owner.verify(s,old),false);
  const overlap=structuredClone(p);overlap.originalEarlyDisciplinePreparation.body={sessions:[row({actorId:p.actorId,individualOriginHash:p.originHash,day:1,startMinute:2400,actualMinutes:60,accepted:true})]};
  A.throws(()=>Skills.timeline(overlap),/Duplicate or overlapping/);
 }
});
test('candidate refusal and insufficient reserve do not create free progress or additional cost',()=>{
 for(const k of ['arcane','soul']){
  const low=fixture(k,1);A.equal(low.owner.afterDaily(low.s,low.ctx),null);A.equal(low.record(),undefined);
  const f=fixture(k),{s,p,body,ctx,owner,arc}=f;f.choose(false);const before=f.earlierSnapshot();
  const result=owner.afterDaily(s,ctx),r=f.record();
  A.equal(r.completed,false);A.equal(r.sessions[0].source.accepted,false);A.equal(r.sessions[0].source.check,null);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,4);A.equal(body.stamina,8);A.equal(f.earlierSnapshot(),before);
  A.equal(owner.verify(s,p),true);A.equal(owner.afterDaily(s,ctx),null);A.equal(r.sessions.length,1);
  A.equal(s.rngState,777);A.equal(s.world.minutes,2880);
 }
});

test('actual candidate Phase III Matrix and Lattice progress from the same independently earned Phase II reserve',()=>{
 for(const k of ['arcane','soul']){
  const f=fixture(k),{s,p,body,ctx,owner,third,arc}=f,earlier=f.earlierSnapshot();
  body.stamina=body.maxStamina=20;
  f.choose(true);owner.afterDaily(s,ctx);A.equal(f.record().completed,true);
  function night(day){s.world.minutes=day*1440;return f.recovery.afterNight(s,p,{seal:'original-night-'+s.world.minutes,source:{endMinute:s.world.minutes,completedDay:day}});}
  night(2);const phaseTwo=JSON.stringify(f.record()),balance=arc?f.record().manaRemaining:f.record().reserveRemaining;
  const actions=arc?['matrix']:['design','practice','practice','countertest','form'];
  const results=[];
  for(let i=0;i<actions.length;i++){
   ctx.workDay=i+2;s.world.minutes=(ctx.workDay+1)*1440;
   f.choose(true);const result=third.afterDaily(s,ctx);results.push(result);
   const r=arc?p.originalArcaneMatrix:p.originalSoulLatticeThree,q=r.sessions.at(-1).source;
   A.equal(q.accepted,true);A.equal(arc?'matrix':q.kind,actions[i]);
   A.equal(r.candidateHandoff.balance,balance);A.equal(r.candidateHandoff.minute,3480);
   A.equal(third.verify(s,p),true);A.equal(JSON.stringify(f.record()),phaseTwo);A.equal(f.earlierSnapshot(),earlier);
   A.equal(third.afterDaily(s,ctx),null);
   if(i<actions.length-1)night(ctx.workDay+1);
  }
  const r=arc?p.originalArcaneMatrix:p.originalSoulLatticeThree,last=r.sessions.at(-1);
  A.equal(arc?r.completed:r.formed,true);
  A.equal(arc?r.progress:r.points,arc?6:5);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,last.source[arc?'manaAfter':'reserveAfter']);
  A.equal(arc?last.source.manaSpent:last.source.reserveSpent,4);
  A.equal(arc?r.matrixIntegrity:r.earnedProof.latticeIntegrity,arc?82:1);
  A.equal(body.stamina,arc?18:11);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(s.player.soul.reserve,99);
  const later=require('../rules/independent-later-physical-projection'),at=arc?later.matrix:later.lattice,formationMinute=last.source.startMinute+last.source.actualMinutes;
  A.equal(at(p,formationMinute-1),undefined);A.equal(at(p,formationMinute).seal,last.seal);
  const base={sourceSeal:f.record().sessions[0].seal,earnedEarlyStructures:[arc?'circle2':'phase2-threading'],relativePermille:{force:3000,speed:1625,latency:500,impactTolerance:4000,endurance:1000}},
   projected=later.extendThird(base,last,k);
  A.equal(projected.relativePermille.force,3000+(arc?5000:7000)*projected.laterFormationQuality/100);
  A.equal(projected.relativePermille.endurance,1000);
  const invalid=structuredClone(last);invalid.source[arc?'originalSecondCircleSourceHash':'originalThreadSourceHash']='another';
  A.throws(()=>later.extendThird(base,invalid,k),/predecessor/);
  const oldBalance=arc?r.manaRemaining:r.reserveRemaining;night(ctx.workDay+1);
  const capacity=arc?Build.arcaneProfile(3).mana:r.maxReserve;
  A.equal(arc?r.manaRemaining:r.reserveRemaining,Math.min(capacity,oldBalance+(arc?12:3)));
  A.equal(JSON.stringify(f.record()),phaseTwo);A.equal(f.earlierSnapshot(),earlier);
  A.equal(third.verify(s,p),true);A.equal(f.recovery.afterNight(s,p,{seal:'original-night-'+s.world.minutes,source:{endMinute:s.world.minutes,completedDay:ctx.workDay+1}}),null);
  const bad=structuredClone(p);(arc?bad.originalArcaneMatrix:bad.originalSoulLatticeThree).candidateHandoff.balance++;
  A.equal(third.verify(s,bad),false);Skills.timeline(p);
 }
});


for(const peak of [false,true])test(peak?'all four early Arcane scopes earn personal peak from exact fresh countertests after Matrix handoff':'all four independent early Arcane controls conserve the active reserve across original handoffs',()=>{
 // Controlled prior Core/First rites, presence, recovery and potential.
 // Actual post-formation action, checks, skill timeline, Mana replay,
 // Second/Third formation and frozen handoffs are not replaced.
 const E=require('../engine'),Law=require('../rules/higher-architecture-shared-original-law'),Depth=require('../rules/arcane-architecture-depth'),
 Arcane=require('../rules/arcane-higher-circles'),actorId='emergent:person_1',id='person_1',originHash='origin',
 p={id,actorId,originHash,name:'Test practitioner',personality:'steady',fatigue:0,status:'active',ageBand:'adult, exact birthday not established',rngState:1,mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:peak?30:20,wis:20}}},
 body={status:'ok',stamina:30,maxStamina:30,wounds:[0,0,0],npcOrigin:{actorId,seal:'body'}},
 s={mechanicsVersion:2,world:{location:'crossing',minutes:2040},rngState:777,player:{mana:99},log:[],table:{realm:{emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{interests:['arcane']}}}},combatants:{npc_person_1:body}}};
 const get=()=>s.table.realm.emergentPeople.people[id],phys=()=>s.table.combatants.npc_person_1,earlyRecord=()=>get().originalEarlyDisciplinePreparation.arcane;
 const rite=(target,day,geometry,outcome)=>row({actorId,individualOriginHash:originHash,day,startMinute:day*1440+600,actualMinutes:180,accepted:true,target,outcome,geometryAfter:geometry,check:{success:true,degree:'exceptional'}});
 const core=rite('core',0,'seeded core','ignited');
 p.originalEarlyDisciplinePreparation={arcane:{sessions:[core],lastAttemptDay:0,manaRests:[]}};
 p.originalArcaneCore={coreIgnited:true,circles:0,geometry:'seeded core',originalSourceHash:core.seal,structuredMana:Build.arcaneProfile(0).mana,currentMana:0};
 const early={chance:()=>59,candidateUsedDay:a=>Math.max(a.originalEarlyDisciplinePreparation.arcane.lastAttemptDay,a.originalEarlyDisciplinePreparation.arcane.manaRests.filter(x=>x.source.origin===Control.ORIGIN).at(-1)?.source.day??-1,a.originalArcaneCircleTwo?.lastAttemptDay??-1,a.originalArcaneMatrix?.lastAttemptDay??-1),verify:(state,a)=>Night.replay(state,a,a.originalEarlyDisciplinePreparation.arcane)?.currentMana===a.originalArcaneCore.currentMana};
 const presence={resolve:()=>({presence:{hash:'shift'}}),historicalEmergentShift:()=>true},places={location:()=>({biome:'settlement'})},night={verifiedNight:(_s,_p,q)=>q.originalNightSource?.endMinute===q.completedMinute};
 const R=load('../rules/capability-response',{'./potential-mechanics':{readForActor:()=>({available:true,score:9})}});
 const Shared=load('../rules/arcane-structural-control',{'./congenital-origins':require('../rules/congenital-origins'),'./congenital-phenotype':require('../rules/congenital-phenotype'),'./core':Core,'../engine':E,'./capability-response':R,'./higher-architecture-shared-original-law':Law,'./build':Build,'./arcane-architecture-depth':Depth,'./scoped-capability-mastery':require('../rules/scoped-capability-mastery'),'node:crypto':Crypto,'./arcane-higher-circles':Arcane,'./arcane-shared-original-circle-two':require('../rules/arcane-shared-original-circle-two'),'./arcane-shared-original-matrix':require('../rules/arcane-shared-original-matrix')});
 let Night,second,third,higher;
 // Controlled original day source fixture. The actual world-owner verifier is
 // exercised in the separate source-born assessment, not substituted here.
 const dailyProofs=new Map(),offscreen={
  opportunityEvidence:(ctx,kind)=>structuredClone(dailyProofs.get(ctx.workDay)),
  verifyEvidence:(_s,_p,q)=>JSON.stringify(q.offscreenOpportunity)===JSON.stringify(dailyProofs.get(q.day))&&
   q.originalShiftHash==='shift'&&q.originalSceneHash===hash(q.offscreenOpportunity)
 };
 const RealPlaces=require('../world/lived-places'),Field=load('../rules/independent-arcane-field-opportunities',{'../engine':E,'./core':Core,'../world/lived-places':RealPlaces,'../world/emergent-people':{verify:()=>true},'../world/person-presence':presence,'../world/simulation':{peek:state=>state.table.realm},'node:crypto':Crypto});
 const controlDeps={'./independent-arcane-field-opportunities':Field,'./arcane-architecture-depth':Depth,'../world/independent-original-power-days':offscreen,'./arcane-structural-control':Shared,'./core':Core,'../engine':E,'./higher-architecture-shared-original-law':Law,'node:crypto':Crypto,'../world/lived-places':places,'../world/person-presence':presence,'./independent-candidate-skills':{...Skills,verifySources:(state,a)=>verify(state,a)},'./independent-original-discipline-preparation':early};
 Object.defineProperty(controlDeps,'../world/independent-arcane-night-mana',{get:()=>Night});
 const Control=load('../rules/independent-arcane-structural-control',controlDeps);
 const handoffDeps={'node:crypto':Crypto,'./build':Build,'../world/independent-meridian-night-qi':night};Object.defineProperty(handoffDeps,'../world/independent-arcane-night-mana',{get:()=>Night});
 const H=load('../rules/independent-later-reserve-handoff',handoffDeps);
 const common={'node:crypto':Crypto,'./core':Core,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./build':Build,'./independent-original-discipline-preparation':early,'./independent-later-reserve-handoff':H,'../world/independent-original-power-days':{opportunityEvidence:()=>({actual:true}),verifyEvidence:()=>true},'./independent-original-basic-techniques':require('../rules/independent-original-basic-techniques'),'./independent-arcane-external-mana':require('../rules/independent-arcane-external-mana'),'./independent-arcane-structural-control':Control};
 second=load('../rules/independent-original-arcane-circle-two',{...common,'./arcane-shared-original-circle-two':require('../rules/arcane-shared-original-circle-two')});
 third=load('../rules/independent-original-arcane-matrix-three',{...common,'./independent-original-arcane-circle-two':second,'./arcane-shared-original-matrix':require('../rules/arcane-shared-original-matrix')});
 Night=load('../world/independent-arcane-night-mana',{'node:crypto':Crypto,'../rules/build':Build,'./independent-meridian-night-qi':night,'../rules/independent-original-arcane-circle-two':second,'../rules/independent-original-arcane-matrix-three':third,'../rules/independent-original-discipline-preparation':early,'../rules/independent-arcane-structural-control':Control});
 const verify=(state,a)=>early.verify(state,a)&&second.verify(state,a)&&third.verify(state,a);
 higher=load('../rules/independent-original-higher-architectures',{'./congenital-origins':require('../rules/congenital-origins'),...common,'../world/independent-original-power-days':offscreen,'./independent-original-basic-techniques':require('../rules/independent-original-basic-techniques'),'./capability-response':R,'./meridian-web-capability':require('../rules/meridian-web-capability'),'../engine':{...E,advance:(state,n)=>state.world.minutes+=n},'./unified':{currentNpcWoundCondition:()=>({})},'./world':{finalizeTime:()=>{}},'./independent-original-arcane-matrix-three':third,'./independent-original-soul-lattice-three':{},'./arcane-dynamic-architecture':{},'./arcane-higher-circles':Arcane,'./soul-higher-architecture':{},'./higher-architecture-shared-original-law':Law,'../world/simulation':{peek:state=>state.table.realm},'../world/emergent-people':{verify:()=>true},'../world/independent-person-lives':{verifyEntry:()=>true},'../world/person-presence':presence,'../world/lived-places':places,'./arcane-architecture-depth':Depth,'./soul-identity-depth':{},'./independent-soul-body-application-mastery':require('../rules/independent-soul-body-application-mastery'),'./independent-candidate-skills':{...Skills,verifySources:verify}});
 function choose(kind){for(let n=1;n<100000;n++){const rng={rngState:n},c=Core.die(rng,100),d=Core.die(rng,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='fail'?1:20)){get().rngState=n;return;}}throw Error('seed');}
 function nextDay(){const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440+600;phys().stamina=30;Night.afterNight(s,get(),{seal:'night-'+day,source:{endMinute:day*1440,completedDay:day}});}
 const prose='Witnessed individual architectural response and independent safe countertest under the supported load.';
 function offer(application,mode,load,order,interference,extra={}){
  const a=Control.earlyScopes(get(),Control.earlierAccount(s,get()).state.stage,s.world.minutes).find(x=>x.application===application);
  const d={origin:Control.WITNESS,actorId,location:'crossing',application,formationSeal:a.formationSeal,architectureScope:a.architectureScope,mode,load,controlOrder:order,interference,unassisted:true,noNewStructureSpellOrExternalEffect:true,
   actualRoleResponses:prose,actualRestorationToBaseline:prose,actualCountertest:prose,actualLoadBoundary:prose,actualAdaptation:prose,actualConcurrentControl:prose,actualSafeIsolation:prose,actualIndependentDesign:prose,...Object.fromEntries(Shared.DEFINITIONS[application].observations.map(k=>[k,prose])),...extra};
  Core.event(s,'story',prose,d);return {actorId,witnessIndex:s.log.length-1};
 }
 function train(application){
  const roles=Shared.DEFINITIONS[application].roles,basic=[roles[0],roles[1],roles[0]],integrated=[...roles,roles[0]],independent=[roles[0],...roles.slice(1).reverse(),roles[0]];
  nextDay();choose('success');const bad=offer(application,'basic',1,basic,'baseline',{formationSeal:'other'}),snapshot=JSON.stringify(s);
  A.throws(()=>higher.controlWork(s,bad),/Actual earned independent Arcane scope/);A.equal(JSON.stringify(s),snapshot);
  choose('refuse');let before=Control.earlierAccount(s,get()).state,sta=phys().stamina;
  A.equal(higher.controlWork(s,offer(application,'basic',1,basic,'baseline')).independentlyAccepted,false);
  A.equal(Control.earlierAccount(s,get()).state.energy,before.energy);A.equal(phys().stamina,sta);
  for(const [mode,load,order,interference] of [['basic',1,basic,'baseline'],['basic',1,basic,'baseline'],['basic',3,basic,'baseline'],['adapted',2,integrated,'ambient-shift'],['integrated',3,integrated,'baseline'],['independent',3,independent,'ambient-shift'],...(!peak?[['independent',3,independent,'interruption']]:[])]){
   nextDay();choose('success');before=Control.earlierAccount(s,get()).state;sta=phys().stamina;const rng={rngState:get().rngState};Core.die(rng,100);Core.die(rng,20);
   const result=higher.controlWork(s,offer(application,mode,load,order,interference)),account=Control.earlierAccount(s,get()),q=account.history.at(-1).source;
   A.equal(result.completed,true);A.equal(account.state.energy,before.energy-q.plan.manaSpent);A.equal(phys().stamina,sta-1);A.equal(get().rngState,rng.rngState);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(verify(s,get()),true);
  }
  const m=Control.allProfiles(get(),[],s.world.minutes).find(x=>x.scope.application===application);A.ok(m.degree>=8);if(peak)A.equal(m.degree,8);console.log('P6 independent early '+application+' scope verified through degree '+m.degree);
 }
 train('core');
 nextDay();const day=Math.floor(s.world.minutes/1440),first=rite('circle1',day,'individual single channel geometry','circle-formed');earlyRecord().sessions.push(first);earlyRecord().lastAttemptDay=day;Object.assign(get().originalArcaneCore,{circles:1,geometry:first.source.geometryAfter,structuredMana:Build.arcaneProfile(1).mana,originalCircleOneSourceHash:first.seal});s.world.minutes+=180;
 train('first');
 nextDay();choose('success');const oldEarly=JSON.stringify({early:earlyRecord(),core:get().originalArcaneCore}),energy=get().originalArcaneCore.currentMana,ctx={actor:get(),body:phys(),workDay:Math.floor(s.world.minutes/1440),site:'crossing',originalShiftHash:'shift'};s.world.minutes+=180;
 A.equal(second.afterDaily(s,ctx).completed,true);A.equal(get().originalArcaneCircleTwo.candidateHandoff.balance,energy);A.equal(JSON.stringify({early:earlyRecord(),core:get().originalArcaneCore}),oldEarly);
 train('dual');nextDay();choose('success');const oldSecond=JSON.stringify(get().originalArcaneCircleTwo),balance=get().originalArcaneCircleTwo.manaRemaining;
 Object.assign(ctx,{actor:get(),body:phys(),workDay:Math.floor(s.world.minutes/1440)});s.world.minutes+=180;A.equal(third.afterDaily(s,ctx).completed,true);A.equal(get().originalArcaneMatrix.candidateHandoff.balance,balance);
 // The actor has earned Matrix but has not yet exercised its scope.
 // Existing earlier scopes already have IX, so autonomous basic work
 // can only select the actual unpractised Matrix.
 function privateDay(kind,app='matrix',survey=null){
  nextDay();
  if(survey){const day=Math.floor(s.world.minutes/1440);s.world.minutes=day*1440+540;
   Core.event(s,'story',prose,{origin:Field.WITNESS,actorId,location:'crossing',measuredRadiusMetres:4,permissionThroughMinute:day*1440+690,actualLocalSurvey:true,explicitVoluntarySitePermission:true,isolatedFromOthers:true,personalManaOnly:true,actualMeasuredBoundary:prose,actualAmbientReference:prose,actualInterferenceCountertest:prose,actualPermissionAndAuthority:prose,actualSafeWithdrawal:prose,authorisedPersonalDesignCountertest:true,authorisedConnectedControlLoad:3,actualLoadEnvelopeVerified:true,actualLoadEnvelope:prose,actualReturnAtAllThreeLoads:prose,actualPersonalArchitectureResponse:prose,actualPersonalIsolationAndReturn:prose,actualConditionCountertest:prose,actualChangedStructuralCondition:prose,authorisedPlannedInterruption:true,actualSafeRestartCountertest:prose,actualMeasuredAmbientShift:true,actualAmbientShiftMeasurement:prose,...survey});
   A.ok(Field.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  }
  choose(kind);
  const day=Math.floor(s.world.minutes/1440),a=get(),b=phys(),shift={hash:'shift'},
   proof={origin:'controlled-original-day-fixture',privatePhysicalSite:'crossing',sourceRegionId:RealPlaces.verifiedSiteRegion('crossing',null),originalShiftProof:shift,day,actorId:a.actorId};
  dailyProofs.set(day,proof);
  const dayCtx={actor:a,body:b,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
  s.world.minutes=(day+1)*1440;
  const clock=s.world.minutes,rng={rngState:a.rngState},reserve=a.originalArcaneMatrix.manaRemaining,stamina=b.stamina,log=JSON.stringify(s.log);
  Core.die(rng,100);if(kind!=='refuse')Core.die(rng,20);
  const result=Control.afterDaily(s,dayCtx),q=a.originalArcaneMatrix.sessions.at(-1).source;
  A.ok(result);A.equal(q.scope.application,app);A.equal(q.witness,undefined);
  A.equal(q.accepted,kind!=='refuse');A.equal(a.rngState,rng.rngState);A.equal(s.world.minutes,clock);
  A.equal(a.originalArcaneMatrix.manaRemaining,reserve-(q.accepted?q.plan.manaSpent:0));
  A.equal(b.stamina,stamina-(q.accepted?q.plan.staminaSpent:0));A.equal(JSON.stringify(s.log),log);
  A.equal(s.player.mana,99);A.equal(s.rngState,777);A.equal(verify(s,a),true);
  A.equal(Control.afterDaily(s,dayCtx),null);
  const forged=structuredClone(a),row=forged.originalArcaneMatrix.sessions.at(-1);
  row.source.offscreenOpportunity.privatePhysicalSite='foreign';row.source.witnessHash=hash(row.source.offscreenOpportunity);row.source.originalSceneHash=row.source.witnessHash;row.seal=hash(row.source);
  A.equal(third.verify(s,forged),false);
  const badPlan=structuredClone(a),changed=badPlan.originalArcaneMatrix.sessions.at(-1);
  changed.source.exercise.load=q.exercise.load===3?2:3;changed.seal=hash(changed.source);
  A.equal(third.verify(s,badPlan),false);
  return q;
 }
 const mastery=()=>Control.allProfiles(get(),[],s.world.minutes).find(x=>x.scope.application==='matrix');
 privateDay('refuse');
 // Preserve a historical V1 receipt: the old basic protocol must remain
 // replayable and may not be reinterpreted as a later advanced exercise.
 const historic=get().originalArcaneMatrix.sessions.at(-1);
 delete historic.source.controlProtocol;historic.seal=hash(historic.source);
 A.equal(verify(s,get()),true);
 privateDay('success');privateDay('success');
 A.equal(mastery().degree,3);
 console.log('P6 controlled autonomous basic Arcane regulation, refusal, repeat and forged private opportunity PASS');
 let q=privateDay('success');
 A.equal(q.controlProtocol,Control.INTERNAL_PROTOCOL);A.equal(q.exercise.mode,'basic');A.equal(q.exercise.load,2);
 A.equal(mastery().degree,5);A.equal(mastery().stableLoad,2);
 q=privateDay('fail');
 A.equal(q.exercise.mode,'adapted');A.equal(q.exercise.interference,'interruption');A.equal(q.check.success,false);
 A.equal(mastery().degree,5);A.equal(mastery().currentlyApplicable,false);
 q=privateDay('success');A.equal(q.exercise.mode,'basic');A.equal(q.exercise.load,1);
 q=privateDay('success');A.equal(q.exercise.mode,'basic');A.equal(q.exercise.load,2);
 A.equal(mastery().currentlyApplicable,true);
 q=privateDay('success');A.equal(q.exercise.mode,'adapted');A.equal(q.exercise.interference,'interruption');A.equal(mastery().degree,6);
 q=privateDay('success');A.equal(q.exercise.mode,'integrated');A.equal(mastery().degree,7);
 q=privateDay('success');A.equal(q.controlProtocol,Control.PERSONAL_DESIGN_PROTOCOL);A.equal(q.exercise.mode,'basic');A.equal(q.exercise.load,3);A.equal(mastery().degree,7);A.equal(mastery().stableLoad,3);
 q=privateDay('success');A.equal(q.controlProtocol,Control.PERSONAL_DESIGN_PROTOCOL);A.equal(q.exercise.mode,'independent');A.equal(q.exercise.interference,'interruption');A.ok(q.sourceBasis.designSeal);A.equal(q.sourceBasis.noExternalConditionOrDraw,true);A.equal(mastery().degree,8);
 const forgedDesign=structuredClone(get()),design=forgedDesign.originalArcaneMatrix.sessions.at(-1);design.source.sourceBasis.designSeal='foreign';design.seal=hash(design.source);A.equal(third.verify(s,forgedDesign),false);
 nextDay();const finalDay=Math.floor(s.world.minutes/1440),finalActor=get(),finalBody=phys(),finalShift={hash:'shift'};
 dailyProofs.set(finalDay,{origin:'controlled-original-day-fixture',privatePhysicalSite:'crossing',originalShiftProof:finalShift,day:finalDay,actorId:finalActor.actorId});
 s.world.minutes=(finalDay+1)*1440;const unchanged=JSON.stringify(s);
 A.equal(Control.afterDaily(s,{actor:finalActor,body:finalBody,workDay:finalDay,site:'crossing',originalShift:finalShift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}}),null);
 A.equal(JSON.stringify(s),unchanged);
 console.log('P6 controlled autonomous internal variation, adverse reset, adaptation, integration, personal design and Degree VIII ceiling PASS');
 if(peak){
  for(const app of ['core','first','dual','matrix']){
   const account=Control.earlierAccount(s,get()),m=Control.allProfiles(get(),[],s.world.minutes).find(x=>x.scope.application===app);
   const first=Control.allProfiles(get(),[],s.world.minutes).find(x=>x.scope.application===app);A.equal(first.degree,8);
   const roles=Shared.DEFINITIONS[app].roles,order=[roles[0],...roles.slice(1).reverse(),roles[0]],designSeal=hash({actorId,scope:m.scope,order});
   const survey={personalDesignScope:m.scope,personalDesignSeal:designSeal,authorisedIndependentCondition:app==='matrix'?'ambient-shift':'interruption'};
   const receipt=privateDay('success',app,survey);A.equal(receipt.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);A.equal(receipt.sourceBasis.designSeal,designSeal);A.equal(receipt.check.degree,'exceptional');
   A.equal(Control.allProfiles(get(),[],s.world.minutes).find(x=>x.scope.application===app).degree,9);
   const forged=structuredClone(get()),bad=forged.originalArcaneMatrix.sessions.at(-1);bad.source.sourceBasis.designSeal='foreign';bad.seal=hash(bad.source);A.equal(third.verify(s,forged),false);
  }
  console.log('P6 controlled Core, First, Dual and Matrix exact personal countertests through IX PASS');
 }else train('matrix');A.equal(JSON.stringify(get().originalArcaneCircleTwo),oldSecond);A.equal(JSON.stringify({early:earlyRecord(),core:get().originalArcaneCore}),oldEarly);
 A.equal(Control.allProfiles(get(),[],s.world.minutes).length,4);A.equal(verify(s,get()),true);
 const bad=structuredClone(get());const last=bad.originalArcaneMatrix.sessions.at(-1);last.source.energyAfter++;last.seal=hash(last.source);A.equal(third.verify(s,bad),false);
 console.log('P6 independent early control original reserve handoffs and historical mastery PASS');
 // Actual original Matrix, earned control receipts and frozen reserve.
 // Only the external daily proof is controlled; the formation resolver,
 // skill, aptitude, structural component and original resource law are real.
 let previous=JSON.stringify(get().originalArcaneMatrix),formed=false;
 const seen=new Set();
 for(let i=0;i<24&&!formed;i++){
  const day=Math.floor(s.world.minutes/1440)+1,a=get(),b=phys(),shift={hash:'shift'};
  s.world.minutes=day*1440;b.stamina=30;
  const night={seal:'night-'+day,source:{endMinute:day*1440,completedDay:day}};
  if(a.originalArcaneHigherArchitecture)higher.afterCandidateNight(s,a,night,'arcane','offscreen');else{Night.afterNight(s,a,night);previous=JSON.stringify(a.originalArcaneMatrix);}
  s.world.minutes=(day+1)*1440;choose(i===0?'refuse':i===2?'fail':'success');
  dailyProofs.set(day,{origin:'controlled-fourth-day-fixture',privatePhysicalSite:'crossing',originalShiftProof:shift,day,actorId:a.actorId});
  const ctx={actor:a,body:b,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}},
   balance=a.originalArcaneHigherArchitecture?higher.privateStatus(s,a,'arcane').currentEnergy:a.originalArcaneMatrix.manaRemaining,
   stamina=b.stamina,log=JSON.stringify(s.log),clock=s.world.minutes,rng={rngState:a.rngState};
  const result=higher.afterDaily(s,ctx);A.ok(result);
  const q=a.originalArcaneHigherArchitecture.sessions.at(-1).source;
  Core.die(rng,100);if(q.check)Core.die(rng,20);
  A.equal(a.rngState,rng.rngState);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(q.witness,undefined);A.equal(q.architectureExercise.noWitnessOrExternalEffect,true);
  A.equal(higher.privateStatus(s,a,'arcane').currentEnergy,balance-q.energySpent);
  A.equal(b.stamina,stamina-q.staminaSpent);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(JSON.stringify(a.originalArcaneMatrix),previous);A.equal(higher.verify(s,a,'arcane'),true);
  A.equal(higher.afterDaily(s,ctx),null);
  const invalid=structuredClone(a),row=invalid.originalArcaneHigherArchitecture.sessions.at(-1);
  row.source.architectureExercise.matrixFormationSeal='foreign';row.seal=hash(row.source);A.equal(higher.verify(s,invalid,'arcane'),false);
  if(q.accepted)seen.add(q.kind);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(higher.privateStatus(s,get(),'arcane').earnedStage,4);
 A.ok(['map','practice','form','matrixFeedback','dynamicReconfiguration'].every(k=>seen.has(k)));
 A.equal(higher.privateStatus(s,get(),'arcane').intermediateStages.some(x=>x.name==='Circle-Lattice Stabilisation'),true);
 console.log('P6 controlled source-derived Fourth Circle research, genuine component checks and frozen Matrix reserve PASS');
});

test('Retained early Soul perception conserves original Phase I, Thread and unformed Lattice reserve through verified handoffs',()=>{
 const f=fixture('soul'),{s,p,body,ctx,owner,third,recovery,Perception,proofDays}=f;
 const early=p.originalEarlyDisciplinePreparation.soul,first=p.originalFirstPowerMilestones.soul,root=early.sessions[0];
 root.source.effect={maxSoulReserve:first.maxSoulReserve,soulReserve:0};root.seal=hash(root.source);first.originalSourceHash=root.seal;early.soulRests=[];first.soulReserve=0;
 body.stamina=body.maxStamina=30;
 function night(day){s.world.minutes=day*1440;return recovery.afterNight(s,p,{seal:'original-night-'+s.world.minutes,source:{endMinute:s.world.minutes,completedDay:day}});}
 function daily(day,choice=true){
  s.world.minutes=(day+1)*1440;f.choose(choice);
  Object.assign(ctx,{workDay:day,originalShift:{hash:'shift'},dailyActivity:{action:'practice',focus:'soul'},condition:{}});
  proofDays.set(day,{day,privatePhysicalSite:'crossing',originalShiftProof:ctx.originalShift});
  const clock=s.world.minutes,sta=body.stamina,log=JSON.stringify(s.log),skill=Skills.timeline(p).read(),out=Perception.afterDaily(s,ctx);
  A.ok(out);A.equal(s.world.minutes,clock);A.equal(body.stamina,sta);A.equal(JSON.stringify(s.log),log);A.deepEqual(Skills.timeline(p).read(),skill);A.equal(Perception.afterDaily(s,ctx),null);
  A.equal(s.rngState,777);A.equal(s.player.soul.reserve,99);return out;
 }
 night(1);A.equal(daily(1,false).actualReserveSpent,0);night(2);const before=first.soulReserve;
 A.equal(daily(2).actualReserveSpent,2);A.equal(first.soulReserve,before-2);A.equal(early.soulRests.at(-1).source.phase,1);
 night(3);ctx.workDay=3;s.world.minutes=4*1440;f.choose(true);A.equal(owner.afterDaily(s,ctx).originalSoulReserveSpent,2);A.equal(f.record().completed,true);
 const frozen=JSON.stringify(early),r=f.record();night(4);const threadBalance=r.reserveRemaining;
 A.equal(daily(4).phase,2);A.equal(r.reserveRemaining,threadBalance-2);A.equal(r.sessions.at(-1).source.check.modifier,5+2+2*Skills.at(p,'soul',r.sessions.at(-1).source.minute).rank);
 A.equal(owner.verify(s,p),true);night(5);
 const frozenThread=JSON.stringify(r);ctx.workDay=5;s.world.minutes=6*1440;f.choose(true);A.ok(third.afterDaily(s,ctx));
 A.equal(p.originalSoulLatticeThree.mapped,true);night(6);const lattice=p.originalSoulLatticeThree,stock=lattice.reserveRemaining;
 A.equal(daily(6).phase,2);A.equal(lattice.reserveRemaining,stock-2);A.equal(lattice.formed,false);
 A.equal(third.verify(s,p),true);A.equal(JSON.stringify(early),frozen);A.equal(JSON.stringify(r),frozenThread);
 const bad=structuredClone(p),row=bad.originalSoulLatticeThree.sessions.at(-1);row.source.formationSeal='foreign';row.seal=hash(row.source);A.equal(third.verify(s,bad),false);
});


test('First Circle technique study pays the original early Mana reserve and survives the actual successor handoff',()=>{
 // Controlled formation, completed night and daily-life evidence only.
 // Real technique law, personal check replay, skill timeline, early Mana
 // replay and frozen successor handoff. Not autonomous population acceptance.
 const E=require('../engine'),Self=require('../rules/self-taught-basic-techniques'),
  External=require('../rules/independent-arcane-external-mana'),
  Circle=require('../rules/independent-original-arcane-circle-two'),
  p={id:'person_1',actorId:'emergent:person_1',originHash:'test-individual',mechanicalFoundation:{baselineAttributes:{int:20,wis:10}}},
  s={mechanicsVersion:2,world:{minutes:4*1440},table:{combatants:{npc_person_1:{npcOrigin:{seal:'body'}}}}};
 // Controlled prior formation now retains a real resolved-check shape for the
 // historical physical projection. This is fixture evidence, not an autonomous rite.
 const rite=(day,outcome,target)=>row({actorId:p.actorId,individualOriginHash:p.originHash,day,startMinute:day*1440+600,actualMinutes:60,accepted:true,outcome,target,check:Core.resolvedCheck(15,0,10)}),
  core=rite(0,'ignited','core'),first=rite(1,'circle-formed','circle1'),cap=Build.arcaneProfile(1).mana,
  stock=Math.min(cap,Circle.ORIGINAL_EIGHT_HOUR_MANA_RECOVERY);
 const r={sessions:[core,first],manaRests:[]};p.originalEarlyDisciplinePreparation={arcane:r};
 p.originalArcaneCore={coreIgnited:true,circles:1,originalSourceHash:core.seal,originalCircleOneSourceHash:first.seal,currentMana:stock,structuredMana:cap};
 const day=2,start=day*1440+600,end=start+120,daily={origin:'independent-person-daily-life-v1',actorId:p.actorId,identityHash:p.originHash,day:day+1,action:'study',focus:'arcane',rngBefore:17},
  lifeRng={rngState:daily.rngBefore};
 for(let i=0;i<3;i++)Core.die(lifeRng,100);daily.rngAfter=lifeRng.rngState;
 const opportunity={independentDailySourceHash:hash(daily),privatePhysicalSite:'crossing'},proofs=new Map([[day,opportunity]]);
 let Night,CustodyForStudy;
 const Study=load('../rules/independent-original-basic-techniques',{'node:crypto':Crypto,'./core':Core,'./build':Build,'./self-taught-basic-techniques':Self,'./combat':require('../rules/combat'),
   '../world/lived-places':{location:()=>({biome:'settlement'})},
   '../world/independent-original-power-days':{verifyStudyEvidence:(_s,_p,q)=>JSON.stringify(q.offscreenOpportunity)===JSON.stringify(proofs.get(q.day)),opportunityEvidence:ctx=>proofs.get(ctx.workDay)},
   './independent-original-higher-architectures':{usedDay:()=>false},
   './independent-material-custody':{independentStudyGuidance:(...args)=>CustodyForStudy?.independentStudyGuidance(...args)??null,independentStudyOptions:(...args)=>CustodyForStudy?.independentStudyOptions(...args)??[]},
   './independent-original-discipline-preparation':{verify:(state,a,seal)=>{
    const r=a.originalEarlyDisciplinePreparation.arcane,at=r.manaRests.findIndex(x=>x.seal===seal);
    return at>=0&&!!Night.replay(state,a,{...r,manaRests:r.manaRests.slice(0,at+1)});
   }},
   './creation-design':require('../rules/creation-design'),'./congenital-phenotype':{externalConduit:()=>({allowed:true})},
   './technique-architecture':{aptitude:(state,system,kind,actorId)=>require('../rules/technique-architecture').aptitudeFromFields(system,kind,state.table.realm.emergentPeople.people[actorId.slice(9)].mechanicalFoundation.unassessedPotential)},
   './independent-arcane-external-mana':{techniqueAccount:(state,actor)=>{const r=actor.originalEarlyDisciplinePreparation.arcane,v=Night.replay(state,actor,r);return v?{v:{owner:'early',stage:1,mana:v.currentMana,capacity:cap},r,history:r.manaRests,lastEnd:r.manaRests.at(-1)?.source.completedMinute??0}:null;},appendTechnique:External.appendTechnique},
   './arcane-spark':require('../rules/arcane-spark'),'./arcane-ward':require('../rules/arcane-ward'),'./independent-candidate-skills':Skills,'../engine':E});
 Night=load('../world/independent-arcane-night-mana',{'node:crypto':Crypto,'../rules/build':Build,'./independent-meridian-night-qi':{verifiedNight:()=>true},
  '../rules/independent-original-arcane-circle-two':Circle,'../rules/independent-original-basic-techniques':Study,'../rules/independent-arcane-external-mana':External});
 const night=(completedDay,before,restored)=>row({origin:Night.ORIGIN,actorId:p.actorId,individualOriginHash:p.originHash,originalCombatEntrySeal:'body',
  completedDay,completedMinute:completedDay*1440,structureSeal:first.seal,manaBefore:before,capacity:cap,restoredMana:restored,manaAfter:before+restored});
 r.manaRests.push(night(day,0,stock));A.equal(Night.replay(s,p,r).currentMana,stock);
 // Actual independent daily owner and reserve, with the earlier formation,
 // presence and exact already-authenticated custody proof controlled here.
 // Both local offensive and defensive families can be reconstructed directly.
 for(const [id,composition] of [['arcane_spark',{damage:5,precision:true}],['arcane_ward',{duration:'1min'}]]){
  const state=structuredClone(s),actor=structuredClone(p),body={npcOrigin:{seal:'body'},status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],boxes:[4,3,2]};
  state.table.combatants.npc_person_1=body;state.log=[];state.player={};state.rngState=777;
  const page={techniqueId:id,variationMode:'composed',composition,authorId:'controlled-other-author',manuscriptId:'controlled-owned-page',learnedSourceHash:'prior-earned-source',bonus:1};
  CustodyForStudy={independentStudyOptions:(_s,_p,tech,mode,minute)=>tech===id&&mode==='composed'&&minute>=start?[page]:[],
   independentStudyGuidance:(_s,_p,tech,mode,minute,claimed)=>tech===id&&mode==='composed'&&minute>=start&&(!claimed||JSON.stringify(claimed)===JSON.stringify(page))?page:null};
  A.equal(Study.architectureCompositionPlan([],day,daily.rngAfter,1,{techniqueId:'arcane_ward',composition:{duration:'1hour'}}),null);
  const planned=Study.architectureCompositionPlan([],day,daily.rngAfter,1,page);A.equal(planned.compositionProtocol,3);A.equal(planned.baseTechniqueSeal,null);
  for(let n=1;n<100000;n++){const rng={rngState:n};if(Study.practical(actor,id,Core.die(rng,20),0,0,'composed',1,composition,3).success){actor.rngState=n;break;}}
  const personalRng={rngState:actor.rngState};Core.die(personalRng,20);
  const out=Study.afterDaily(state,{actor,body,life:{interests:['arcane']},loc:{biome:'settlement'},condition:{workAndOrdinaryPracticeBlocked:false},workDay:day,dailyActivity:daily,originalShiftHash:'controlled'});
  A.ok(out);A.equal(out.learned,true);A.equal(actor.rngState,personalRng.rngState);A.equal(state.rngState,777);A.deepEqual(state.log,[]);
  const history=Study.rows(actor),receipt=history[0],q=receipt.source;
  A.equal(q.compositionProtocol,3);A.equal(q.baseTechniqueSeal,null);A.equal(q.manaSpent,q.variationLaw.energy);A.equal(body.stamina,7);
  A.equal(Night.replay(state,actor,actor.originalEarlyDisciplinePreparation.arcane).currentMana,stock-q.manaSpent);
  A.equal(Study.privateStatus(state,actor).length,0);A.equal(Study.historicalLearned(state,actor,id,'composed',end,receipt.seal).originalSourceHash,receipt.seal);
  A.equal(Study.architectureCompositionPlan(history,day+1,daily.rngAfter,1,page),null);
  const bad=structuredClone(receipt);bad.source.manuscriptGuidance.transferSeal='forged';bad.seal=hash(bad.source);A.equal(Study.verifyRow(state,actor,bad,'early',1,stock,cap,day*1440,[]),false);
  if(id==='arcane_spark'){
   const terms=Study.selectCastTerms(history,id,end,1,cap,true,{mode:'composed',source:receipt.seal,stamina:8});
   A.equal(terms.manaCost,q.manaSpent);A.equal(terms.damage,5);A.equal(terms.modifierDelta,1);
   A.equal(Study.selectCastTerms(history,id,end-1,1,cap,true,{mode:'composed',source:receipt.seal,stamina:8}),null);
   A.equal(Study.selectCastTerms(history,id,end,1,cap,true,{mode:'composed',source:'foreign',stamina:8}),null);
  }
  CustodyForStudy=undefined;
 }
 // Same original daily study, no manuscript or named base. Actual
 // native owner resolves original invention with controlled aptitude source.
 {
  const state=structuredClone(s),actor=structuredClone(p),body={npcOrigin:{seal:'body'},status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],boxes:[4,3,2]};
  state.table.combatants.npc_person_1=body;state.log=[];state.player={};state.rngState=777;
  actor.mechanicalFoundation.unassessedPotential={manaCoreArchitecture:9,comprehension:9,techniqueCreativity:9};
  state.table.realm={emergentPeople:{people:{person_1:actor}}};
  const activity={...daily};
  let plan;
  for(let seed=1;seed<100000;seed++){
   const rng={rngState:seed};for(let k=0;k<3;k++)Core.die(rng,100);
   const option=Study.autonomousCompositionPlan([],day,rng.rngState,1);
   if(option?.techniqueId==='arcane_spark'){activity.rngBefore=seed;activity.rngAfter=rng.rngState;plan=option;break;}
  }
  A.ok(plan);A.equal(plan.baseTechniqueSeal,null);A.equal(plan.compositionProtocol,4);
  const originalProof=proofs.get(day);proofs.set(day,{...originalProof,independentDailySourceHash:hash(activity)});
  for(let n=1;n<100000;n++){const rng={rngState:n};if(Study.practical(actor,plan.techniqueId,Core.die(rng,20),0,0,'composed',0,plan.composition,4,2).success){actor.rngState=n;break;}}
  const rng={rngState:actor.rngState};Core.die(rng,20);
  const out=Study.afterDaily(state,{actor,body,life:{interests:['arcane']},loc:{biome:'settlement'},condition:{workAndOrdinaryPracticeBlocked:false},workDay:day,dailyActivity:activity,originalShiftHash:'controlled'});
  A.ok(out?.learned);A.equal(actor.rngState,rng.rngState);A.equal(state.rngState,777);A.equal(state.log.length,0);
  const history=Study.rows(actor),receipt=history[0],q=receipt.source;
  A.equal(q.compositionProtocol,4);A.equal(q.techniqueAptitude.modifier,2);A.equal(q.manuscriptGuidance,undefined);
  A.equal(Study.privateStatus(state,actor).length,0);A.equal(Night.replay(state,actor,actor.originalEarlyDisciplinePreparation.arcane).currentMana,stock-q.manaSpent);
  const terms=Study.selectCastTerms(history,q.techniqueId,end,1,cap,true,{mode:'composed',source:receipt.seal,stamina:8});
  A.equal(terms.manaCost,q.manaSpent);A.equal(Study.autonomousCompositionPlan(history,day,activity.rngAfter,1),null);
  const bad=structuredClone(receipt);bad.source.techniqueAptitude.modifier=99;bad.seal=hash(bad.source);A.equal(Study.verifyRow(state,actor,bad,'early',1,stock,cap,day*1440,[]),false);
  proofs.set(day,originalProof);
 }
 const id=Study.plan([],day,daily.rngAfter,true).techniqueId,skillBefore=Skills.at(p,'arcane',start),cost=Study.formula(id).t.energyCost;
 let rngBefore=1,check,rngAfter;
 for(;rngBefore<100000;rngBefore++){const rng={rngState:rngBefore};check=Study.practical(p,id,Core.die(rng,20),0,skillBefore.rank);if(check.success){rngAfter=rng.rngState;break;}}
 A.ok(rngAfter);const skillAfter=structuredClone(skillBefore);E.applySkillPractice(skillAfter,2,Math.floor(day/6));
 const source={origin:Study.ORIGIN,owner:'early',stage:1,system:'arcane',actorId:p.actorId,individualOriginHash:p.originHash,
  originalFirstCircleSourceHash:first.seal,originalCombatEntrySeal:'body',capabilityProtocol:1,skillBefore,skillAfter,
  day,startMinute:start,endMinute:end,completedMinute:end,actualMinutes:120,dailyActivity:daily,offscreenOpportunity:opportunity,
  techniqueId:id,studyDay:1,rngBefore,rngAfter,staminaBefore:8,maxStaminaAtAttempt:8,staminaAfter:7,woundPenalty:0,woundsBefore:[0,0,0],
  manaBefore:stock,capacity:cap,manaSpent:cost,manaAfter:stock-cost,check,learned:true,noAutomaticStageOrSkillRank:true};
 const learned=row(source);A.equal(Study.verifyRow(s,p,learned,'early',1,stock,cap,day*1440,[]),true);
 r.manaRests.push(learned);p.originalArcaneCore.currentMana=source.manaAfter;
 A.equal(Night.replay(s,p,r).currentMana,stock-cost);
 A.deepEqual(Skills.at(p,'arcane',end),skillAfter);A.equal(Study.rows(p,'early')[0].seal,learned.seal);
 const altered=structuredClone(r);altered.manaRests[1]=row({...source,manaAfter:stock});A.equal(Night.replay(s,p,altered),null);
 const noCircle={...r,sessions:[core]};A.equal(Night.replay(s,p,noCircle),null);
 const overlap={...r,manaRests:[r.manaRests[0],row({...source,startMinute:start-1})]};A.equal(Night.replay(s,p,overlap),null);
 const restored=Math.min(Circle.ORIGINAL_EIGHT_HOUR_MANA_RECOVERY,cap-source.manaAfter);
 r.manaRests.push(night(day+1,source.manaAfter,restored));p.originalArcaneCore.currentMana+=restored;
 A.equal(Night.replay(s,p,r).currentMana,p.originalArcaneCore.currentMana);
 const H=require('../rules/independent-later-reserve-handoff'),handoff=H.seed(s,p,'arcane',s.world.minutes);
 A.ok(handoff);A.equal(handoff.balance,p.originalArcaneCore.currentMana);A.equal(H.validSeed(s,p,'arcane',handoff),true);
 const other=id==='arcane_spark'?'arcane_ward':'arcane_spark';
 A.equal(Study.plan(Study.rows(p,'early'),day+2,3,true,true).techniqueId,other);
 const firstSpark=id==='arcane_spark'?learned:row({...source,techniqueId:'arcane_spark'});
 const earlyOption=Study.plan([firstSpark],day+2,3,true);
 A.equal(earlyOption.techniqueId,'arcane_spark');A.equal(earlyOption.variationMode,'economy');A.equal(earlyOption.baseTechniqueSeal,firstSpark.seal);
 const frozen=JSON.stringify(p);A.equal(H.validSeed(s,p,'arcane',{...handoff,balance:handoff.balance+1}),false);A.equal(JSON.stringify(p),frozen);
 // Continue the same actual journal: a second basic form, then personally
 // chosen low-output formula study with its original budget and PP.
 function dailyAttempt(at,preferred,success){
  s.world.minutes=(at+1)*1440;const begin=at*1440+600,finish=begin+120;
  const prior=Study.rows(p,'early'),account=p.originalArcaneCore.currentMana;
  let life,next;for(let seed=1;seed<100000;seed++){
   const random={rngState:seed};for(let k=0;k<3;k++)Core.die(random,100);
   next=preferred==='composed'?Study.compositionPlan(prior,at,random.rngState,1):Study.plan(prior,at,random.rngState,true);
   if(next&&(next.variationMode??next.techniqueId)===preferred){
    life={...daily,day:at+1,rngBefore:seed,rngAfter:random.rngState};break;
   }
  }
  A.ok(life);const evidence={independentDailySourceHash:hash(life),privatePhysicalSite:'crossing'};proofs.set(at,evidence);
  const law=next.variationMode?require('../rules/creation-design').variantLaw({system:'arcane'},next.variationMode,next.composition):null,cost=law?.energy??Study.formula(next.techniqueId).t.energyCost,
   before=Skills.at(p,'arcane',begin),after=structuredClone(before);
  let q,rng;for(let seed=1;seed<100000;seed++){
   const random={rngState:seed};const check=Study.practical(p,next.techniqueId,Core.die(random,20),0,before.rank,next.variationMode,0,next.composition);
   if(check.success===success){q=check;rng={rngBefore:seed,rngAfter:random.rngState};break;}
  }
  A.ok(q);E.applySkillPractice(after,q.success?2:1,Math.floor(at/6));
  const receipt=row({...source,...next,...rng,...(law?{variationLaw:law}:{}),day:at,startMinute:begin,endMinute:finish,completedMinute:finish,
   dailyActivity:life,offscreenOpportunity:evidence,skillBefore:before,skillAfter:after,manaBefore:account,manaSpent:cost,manaAfter:account-cost,
   staminaAfter:8-1-(q.degree==='severe failure'?1:0),check:q,learned:q.success});
  A.equal(Study.verifyRow(s,p,receipt,'early',1,account,cap,at*1440,prior),true);
  r.manaRests.push(receipt);p.originalArcaneCore.currentMana=receipt.source.manaAfter;
  A.equal(Night.replay(s,p,r).currentMana,account-cost);return receipt;
 }
 function restore(at){const before=p.originalArcaneCore.currentMana,delta=Math.min(Circle.ORIGINAL_EIGHT_HOUR_MANA_RECOVERY,cap-before);
  r.manaRests.push(night(at,before,delta));p.originalArcaneCore.currentMana+=delta;}
 // Day 3's actual night receipt is already present.
 const second=dailyAttempt(day+1,other,true);A.equal(second.source.manaSpent,2);
 restore(day+2);
 const fail=dailyAttempt(day+2,'economy',false);A.equal(fail.source.manaSpent,1);A.equal(Study.privateVariations(s,p).length,0);
 restore(day+3);
 const success=dailyAttempt(day+3,'economy',true);
 const modes=Study.privateVariations(s,p);
 A.equal(Study.historicalLearned(s,p,'arcane_spark','economy',s.world.minutes,success.seal).originalSourceHash,success.seal);
 A.equal(Study.historicalLearned(s,p,'arcane_spark','economy',s.world.minutes,fail.seal),null);
 A.equal(Study.historicalLearned(s,p,'arcane_spark','economy',success.source.endMinute-1,success.seal),null);
 A.equal(modes.length,1);A.equal(modes[0].law.formula.mana,1);
 A.equal(modes[0].law.formula.castingDC,11);A.equal(modes[0].originalSourceHash,success.seal);
 A.equal(Study.privateStatus(s,p).length,2,'A variation is not a second copy of the ordinary learned spell');
 A.equal(Study.privateStatus(s,p).find(x=>x.techniqueId==='arcane_spark').originalSourceHash,success.source.baseTechniqueSeal);
 const incorrect=structuredClone(r);incorrect.manaRests.at(-1).source.baseTechniqueSeal='foreign';incorrect.manaRests.at(-1).seal=hash(incorrect.manaRests.at(-1).source);
 A.equal(Night.replay(s,p,incorrect),null);
 const successor=H.seed(s,p,'arcane',s.world.minutes);A.equal(H.validSeed(s,p,'arcane',successor),true);
 {
  const D=require('../rules/creation-design'),history=Study.rows(p),guide={techniqueId:'arcane_ward',composition:{duration:'10min'}};
  A.equal(Study.familyCompositionPlan(history,day+4,3,1,guide),null);
  const option=Study.familyCompositionPlan(history,day+4,3,2,guide);A.equal(option.techniqueId,'arcane_ward');A.deepEqual(option.composition,guide.composition);A.equal(option.compositionProtocol,2);
  const law=D.variantLaw({system:'arcane',techniqueId:option.techniqueId},option.variationMode,option.composition);A.equal(law.energy,3);A.equal(law.classification.family,'defensive');
  A.equal(Study.practical(p,option.techniqueId,20,0,0,'composed',0,option.composition).dc,law.baseDC);
  for(const stage of [1,2,3,4])for(const id of ['arcane_spark','arcane_ward'])for(const x of D.arcaneCompositionOptions(id,stage))A.equal(D.arcaneCompositionFits(stage,x.law),true);
   const learnedHistory=[...history,row({day:day+4,techniqueId:'arcane_ward',learned:true,variationMode:'composed',composition:guide.composition})];
   A.equal(Study.familyCompositionPlan(learnedHistory,day+5,3,2,guide),null);
   const secondGuide={techniqueId:'arcane_spark',composition:D.arcaneCompositionOptions('arcane_spark',2)[0].properties,manuscriptId:'second-owned-source'};
   const frozen=JSON.stringify(learnedHistory);
   const selection=Study.selectGuidedComposition(learnedHistory,day+5,3,2,[guide,secondGuide]);
   A.equal(selection.guidance,secondGuide);A.deepEqual(selection.next.composition,secondGuide.composition);
   A.equal(Study.selectGuidedComposition(learnedHistory,day+5,3,2,[guide]),null);
   A.equal(JSON.stringify(learnedHistory),frozen);
 }
 {
  const oldRows=r.manaRests.slice(),oldMana=p.originalArcaneCore.currentMana,oldMinute=s.world.minutes;
  restore(day+4);const original=dailyAttempt(day+4,'composed',true),law=original.source.variationLaw;
  A.equal(original.source.manaSpent,law.energy);A.equal(Study.historicalLearned(s,p,'arcane_spark','composed',s.world.minutes,original.seal).originalSourceHash,original.seal);
  const terms=Study.selectCastTerms(Study.rows(p),'arcane_spark',s.world.minutes,1,cap,true,{mode:'composed',stamina:8,source:original.seal});
  A.equal(terms.manaCost,law.energy);A.equal(terms.damage,6+law.damageDelta);A.equal(terms.modifierDelta,law.modifierDelta);A.deepEqual(terms.composition,law.properties);
  A.equal(Study.selectCastTerms(Study.rows(p),'arcane_spark',s.world.minutes,1,cap,true,{mode:'composed',stamina:8,source:'foreign'}),null);
  const history=Study.rows(p),q=original.source,other=history.find(x=>x.seal===q.baseTechniqueSeal),D=require('../rules/creation-design'),alternate=D.arcaneCompositionOptions('arcane_spark',1).find(x=>JSON.stringify(x.properties)!==JSON.stringify(q.composition)),second=row({...q,composition:alternate.properties,variationLaw:alternate.law});
  A.ok(other);const choices=[...history,second];
  A.equal(Study.selectCastTerms(choices,'arcane_spark',s.world.minutes,1,cap,true,{mode:'composed',stamina:8}),null);
  A.deepEqual(Study.selectCastTerms(choices,'arcane_spark',s.world.minutes,1,cap,true,{mode:'composed',stamina:8,source:second.seal}).composition,alternate.properties);
  const bad=structuredClone(r);bad.manaRests.at(-1).source.composition.damage=99;bad.manaRests.at(-1).seal=hash(bad.manaRests.at(-1).source);A.equal(Night.replay(s,p,bad),null);
  r.manaRests.splice(0,r.manaRests.length,...oldRows);p.originalArcaneCore.currentMana=oldMana;s.world.minutes=oldMinute;proofs.delete(day+4);
 }
 // Controlled person-presence boundary only; the teaching source is the
 // exact successful paid original NPC receipt above, verified by Night.
 const teacher=p,minute=s.world.minutes,learner='player-fixture',shift={source:'controlled-present-teacher',hash:'shift'};
 teacher.fatigue=0;s.world.location='crossing';s.player={capabilityProfile:{grouped:{source:{actorId:learner}}}};
 const Mentor=load('../rules/self-taught-basic-techniques',{'node:crypto':Crypto,'../engine.js':E,'./core':Core,'./build':Build,'./world':{},
  './unified':{currentNpcWoundCondition:()=>({workAndOrdinaryPracticeBlocked:false})},'./earned-practice':{},'./combat':{},
  '../world/simulation':{peek:()=>({emergentPeople:{people:{person_1:teacher}}})},'../world/emergent-people':{verify:(_w,a)=>a===teacher},
  '../world/person-presence':{resolve:(_w,id,site)=>id===teacher.actorId&&site==='crossing'?{presence:shift}:null,
   historicalEmergentShift:(a,z,site,at)=>a===teacher&&z.hash===shift.hash&&site==='crossing'&&at===minute},
  './independent-original-basic-techniques':Study,'./independent-original-qi-strike':{}});
 const phrase='The personally demonstrated lower output formula uses a harmless dry explanation of its verified construction and controlled return.';
 const reply={type:'story',day:E.day(s),time:E.clock(s),text:phrase,details:{origin:Mentor.MENTOR_WITNESS,teacherId:teacher.actorId,learnerId:learner,location:'crossing',
  techniqueId:'arcane_spark',variationMode:'economy',decision:'accepted',medium:'dry-demonstration',learnedSourceHash:success.seal,
  actualExplanation:phrase,actualCorrection:phrase,independentTeacherReply:phrase,noActivePowerOrPaidWork:true,noAutomaticLearningOrRedistribution:true}};
 const guided=Mentor.mentorKnowledge(s,'arcane_spark','economy',minute,reply);A.equal(guided.bonus,1);A.equal(guided.noAutomaticLearning,true);
 A.equal(Mentor.replayMentor(s,'arcane_spark','economy',minute,guided,'crossing').learnedSourceHash,success.seal);
 const refused=structuredClone(reply);refused.details.decision='declined';A.throws(()=>Mentor.mentorKnowledge(s,'arcane_spark','economy',minute,refused),/consenting teacher/);
 const falseClaim=structuredClone(reply);falseClaim.details.learnedSourceHash=second.seal;A.throws(()=>Mentor.mentorKnowledge(s,'arcane_spark','economy',minute,falseClaim),/no verified prior personal knowledge/);
 const manual=structuredClone(reply);manual.details.medium='supervised-manual';A.throws(()=>Mentor.mentorKnowledge(s,'arcane_spark','economy',minute,manual),/consenting teacher/);
 Object.assign(manual.details,{actualProvidedPage:phrase,teacherOwnAuthoredMethod:true,permissionForThisReading:true});
 const written=Mentor.mentorKnowledge(s,'arcane_spark','economy',minute,manual);A.equal(written.medium,'supervised-manual');A.equal(written.noRankOrInheritanceByName,true);
 const bad=structuredClone(written);bad.reply.details.permissionForThisReading=false;A.throws(()=>Mentor.replayMentor(s,'arcane_spark','economy',minute,bad,'crossing'),/consenting teacher/);
 A.throws(()=>Mentor.replayMentor(s,'arcane_spark','economy',minute,written,'academy'),/scene altered/);
 A.equal(s.rngState,undefined,'Reading verification does not make a player check'); 

 // Controlled presence and world-tick boundary, with actual paid learned
 // variation above and the original custody gift RNG/physical item owner.
 const t=structuredClone(s),U=require('../rules/unified'),People=require('../world/emergent-people');
 t.rngState=918273;t.player.name='Learner';t.player.inventory={marsh_reed:1};
 t.table.combatants.player={status:'ok'};t.log=[];
 const author=structuredClone(teacher);Object.assign(author,{name:'Tarin Reed',status:'active',ageBand:'adult, exact birthday not established',personality:'steady',fatigue:0});
 t.table.realm={emergentPeople:{people:{person_1:author}}};t.chatRuntime={scene:'Tarin Reed is present in the safe settlement workshop.'};
 Object.assign(t.table.combatants.npc_person_1,{status:'ok',stamina:8});
 const recipient={id:'person_2',actorId:'emergent:person_2',originHash:'controlled-recipient',name:'Mira Reed',status:'active',ageBand:'adult, exact birthday not established',fatigue:0},
  third={...recipient,id:'person_3',actorId:'emergent:person_3',originHash:'controlled-third',name:'Neri Vale'};
 t.table.realm.emergentPeople.people.person_2=recipient;t.table.realm.emergentPeople.people.person_3=third;
 const identity=a=>[author,recipient,third].some(x=>a.actorId===x.actorId&&a.originHash===x.originHash),
  sh={actorId:author.actorId,originHash:author.originHash,location:'crossing',fromDay:Math.floor(minute/1440),scheduledAtDay:Math.floor(minute/1440),throughDay:Math.floor(minute/1440)+5,source:'controlled-presence'};
 sh.hash=hash(sh);
 const current=state=>state.table.realm.emergentPeople.people.person_1,
  shifts=Object.fromEntries([author,recipient,third].map(a=>{const {hash:_,...rest}=sh,src={...rest,actorId:a.actorId,originHash:a.originHash};return [a.actorId,{...src,hash:hash(src)}];})),
  available={resolve:(_w,id)=>({presence:shifts[id]}),historicalEmergentShift:(a,z,site,at)=>identity(a)&&z.hash===shifts[a.actorId]?.hash&&site==='crossing'&&at>=minute&&at<minute+1440},
  realm={peek:state=>state.table.realm},physical={...U,currentNpcWoundCondition:()=>({workAndOrdinaryPracticeBlocked:false})};
 // Test-only source boundary for family preservation and expressed recognition.
 // Original learned author, custody, physical transfers and paid learning
 // remain the actual owners. Live household formation is tested separately.
 const kinPhenotype={seal:'controlled-expressed-kin-phenotype',loci:[{templateId:'resonant-kin-archive',expression:'expressed'}]},
  Kin=load('../rules/resonant-kin-archive',{'node:crypto':Crypto,
   './congenital-phenotype':{...require('../rules/congenital-phenotype'),actorProfile:(_s,id)=>id===learner||id===recipient.actorId?kinPhenotype:null},
   '../world/emergent-households':{valid:(_w,h)=>h.sourceHash===hash(h.source)}},true);
 const Custody=load('../rules/independent-material-custody',{'node:crypto':Crypto,'./resonant-kin-archive':Kin,'../engine':{...E,advance:(state,n)=>state.world.minutes+=n},
  './core':Core,'./unified':physical,'./world':{finalizeTime:()=>{}},'../world/simulation':realm,
  '../world/emergent-people':{verify:(_w,a)=>identity(a),originalItemGiftChance:People.originalItemGiftChance},'../world/person-presence':available,
  './independent-original-basic-techniques':Study,'./independent-original-qi-strike':{},
  './independent-original-discipline-preparation':{verify:(state,a,seal)=>{
   const r=a.originalEarlyDisciplinePreparation.arcane,at=r.manaRests.findIndex(x=>x.seal===seal);
   return at>=0&&!!Night.replay(state,a,{...r,manaRests:r.manaRests.slice(0,at+1)});
  }}},true);
 CustodyForStudy=Custody;
 const MentorOwned=load('../rules/self-taught-basic-techniques',{'node:crypto':Crypto,'../engine.js':E,'./core':Core,'./build':Build,'./world':{},
  './unified':physical,'./earned-practice':{},'./combat':{},'./independent-material-custody':Custody});
 const observe=(origin,details)=>{t.log.push({type:'story',day:E.day(t),time:E.clock(t),text:'Tarin Reed and the learner observe the actual local physical arrangement and decide freely.',details:{origin,actorId:author.actorId,location:'crossing',...details}});return t.log.length-1;};
 const action=i=>Custody.manuscriptAction(t,{actorId:author.actorId,witnessIndex:i});
 const write=()=>observe(Custody.MANUSCRIPT_WRITE,{decision:'accepted',techniqueId:'arcane_spark',variationMode:'economy',
  learnedSourceHash:success.seal,actualWrittenPage:phrase,actualToolsAndReed:'The author has a dry reed leaf and an ordinary local incision tool.',independentAuthorReply:'The author freely agrees to write their own learned lower output formula.',ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});
 let ix=write(),before=JSON.stringify(t);A.throws(()=>action(ix),/author-owned reed/);A.equal(JSON.stringify(t),before);
 const chance=People.originalItemGiftChance(author.personality,author.fatigue);
 for(let seed=1;seed<10000;seed++){const x={rngState:seed};Core.die(x,100);if(x.rngState/4294967296<chance){current(t).rngState=seed;break;}}
 ix=observe(Custody.OFFER,{items:{marsh_reed:1}});const gift=Custody.offer(t,{actorId:author.actorId,witnessIndex:ix});
 A.equal(gift.accepted,true);A.equal(t.player.inventory.marsh_reed,undefined);A.equal(Custody.held(t,current(t)).marsh_reed,1);
 ix=write();const writtenAt=t.world.minutes,worldRng=t.rngState,authorRng=current(t).rngState;
 const made=action(ix);A.equal(made.created,true);A.equal(made.playerNowOwns,false);A.equal(made.page,undefined);
 A.equal(Custody.held(t,current(t)).marsh_reed,undefined);A.equal(t.world.minutes,writtenAt+30);A.equal(t.table.combatants.npc_person_1.stamina,7);
 A.equal(current(t).rngState,authorRng);A.equal(t.rngState,worldRng);
 A.equal(Custody.manuscriptStatus(t,{authorId:author.actorId}).ownedManuscripts.length,0);
 const move=(fromId,toId,decision='accepted')=>observe(Custody.MANUSCRIPT_TRANSFER,{decision,manuscriptId:made.manuscriptId,fromId,toId,
  actualHandoff:'The single written reed leaf is physically handed over in the local workshop.',independentOwnerReply:'The current owner freely agrees to transfer the one actual written page.',
  bothFreelyAgree:true,permanentPhysicalTransfer:true,noCopyOrAutomaticLearning:true});
 ix=move(author.actorId,learner,'declined');before=JSON.stringify(t);A.equal(action(ix).accepted,false);A.equal(JSON.stringify(t),before);
 ix=move(author.actorId,learner);const handed=action(ix);A.equal(handed.playerNowOwns,true);A.equal(handed.page,phrase);
 const owned=Custody.manuscriptStatus(t,{authorId:author.actorId}).ownedManuscripts[0];A.equal(owned.id,made.manuscriptId);
 A.equal(Custody.verify(t,current(t)),true);A.equal(t.player.inventory.marsh_reed,undefined);
 before=JSON.stringify(t);A.throws(()=>action(ix),/current consenting|fresh original/i);A.equal(JSON.stringify(t),before);
 const read=()=>observe(Custody.MANUSCRIPT_READ,{medium:'owned-manuscript',teacherId:author.actorId,learnerId:learner,
  techniqueId:'arcane_spark',variationMode:'economy',manuscriptId:owned.id,originalCreationSeal:owned.creationSeal,
  actualReading:'The learner examines the actual owned written page and its bounded return geometry.',noAutomaticLearningOrRedistribution:true});
 ix=read();const readMinute=t.world.minutes,guidance=MentorOwned.mentorFromIndex(t,'arcane_spark','economy',readMinute,ix);
 A.equal(guidance.bonus,1);A.equal(guidance.learnedSourceHash,success.seal);A.equal(guidance.noAutomaticLearning,true);
 A.throws(()=>MentorOwned.mentorFromIndex(t,'arcane_ward',null,readMinute,ix),/exact method/);
 ix=move(learner,author.actorId);A.equal(action(ix).playerNowOwns,false);
 A.equal(Custody.manuscriptStatus(t,{authorId:author.actorId}).ownedManuscripts.length,0);
 A.equal(JSON.stringify(MentorOwned.replayMentor(t,'arcane_spark','economy',readMinute,guidance,'crossing')),JSON.stringify(guidance));
 ix=read();A.throws(()=>MentorOwned.mentorFromIndex(t,'arcane_spark','economy',t.world.minutes,ix),/not owned/);
 // Actual consecutive transfers between unrelated existing people. The
 // original author is not present for either later handoff.
 const transferAt=(fromId,toId,names)=>{
  t.chatRuntime.scene=names.join(' and ')+' meet at the local workshop.';
  const i=move(fromId,toId);t.log[i].text=names.join(' and ')+' observe the single physical written page and both freely agree to hand it over.';
  return i;
 };
 let kinCustody=null;
 // Fork the same real physical page and preserve it within a controlled
 // source household before a separate voluntary transfer to a learner.
 {
  const state=structuredClone(t),family={id:'household_1',status:'shared',lifeHistory:{baseline:'shared',receipts:[]},source:{foundedDay:Math.floor(minute/1440),founders:[author,recipient].map(p=>({id:p.id,actorId:p.actorId,originHash:p.originHash}))}};
  family.sourceHash=hash(family.source);state.campaign={...state.campaign,constitutionCatalogueVersion:16};state.table.realm.emergentHouseholds={households:{household_1:family}};
  const mark={householdId:family.id,actualPreservationAgreement:phrase,voluntaryFamilyPreservation:true,noInheritedKnowledgeOrAccess:true};
  function transfer(from,to,names,archive,decision='accepted'){
   state.chatRuntime.scene=names.join(' and ')+' meet at the local workshop.';
   Core.event(state,'story',state.chatRuntime.scene+' The physical manuscript is offered and both individuals decide freely.',{origin:Custody.MANUSCRIPT_TRANSFER,actorId:author.actorId,location:'crossing',decision,manuscriptId:owned.id,fromId:from,toId:to,actualHandoff:phrase,independentOwnerReply:phrase,bothFreelyAgree:true,permanentPhysicalTransfer:true,noCopyOrAutomaticLearning:true,...(archive?{kinArchive:archive}:{})});
   return {actorId:author.actorId,witnessIndex:state.log.length-1};
  }
  let args=transfer(author.actorId,recipient.actorId,[author.name,recipient.name],{...mark,householdId:'unknown_household'});
  const frozen=JSON.stringify(state);A.throws(()=>Custody.manuscriptAction(state,args),/verified family household/);A.equal(JSON.stringify(state),frozen);
  args=transfer(author.actorId,recipient.actorId,[author.name,recipient.name],mark,'declined');
  A.equal(Custody.manuscriptAction(state,args).accepted,false);
  A.equal(Custody.ownedManuscript(state,author.actorId,author.actorId,owned.id).kinArchive,undefined);
  const start=state.world.minutes;
  Custody.manuscriptAction(state,transfer(author.actorId,recipient.actorId,[author.name,recipient.name],mark));
  const held=Custody.ownedManuscript(state,author.actorId,recipient.actorId,owned.id);
  A.equal(held.kinArchive.householdSourceHash,family.sourceHash);
  A.equal(held.kinArchive.originalCreationSeal,owned.creationSeal);
  kinCustody=structuredClone(state.table.realm);
  A.equal(Custody.historicalOwnedManuscript(state,author.actorId,author.actorId,owned.id,start).kinArchive,undefined);
  const acquiredAt=state.world.minutes,guide=Custody.independentStudyGuidance(state,recipient,'arcane_spark','economy',acquiredAt);
  A.equal(guide.bonus,2);A.equal(guide.kinRecognition.modifier,1);A.equal(guide.kinRecognition.phenotypeSeal,kinPhenotype.seal);
  A.equal(Custody.independentStudyGuidance(state,third,'arcane_spark','economy',acquiredAt),null);
  A.equal(Custody.independentStudyGuidance(state,recipient,'arcane_spark','economy',acquiredAt,{...guide,bonus:3}),null);
  const native=Study.practical(author,'arcane_spark',10,0,0,'economy',guide.bonus);
  A.equal(native.modifier,Study.practical(author,'arcane_spark',10,0,0,'economy',1).modifier+1);
  const supervisedAt=state.world.minutes;
  function supervised(decision){
   Core.event(state,'story',recipient.name+' presents the original preserved page for one supervised reading.',{origin:Custody.MANUSCRIPT_READ,medium:'supervised-archive',teacherId:author.actorId,custodianId:recipient.actorId,learnerId:learner,location:'crossing',techniqueId:'arcane_spark',variationMode:'economy',manuscriptId:owned.id,originalCreationSeal:owned.creationSeal,actualReading:phrase,independentCustodianReply:phrase,decision,permissionForThisReading:true,noAutomaticLearningOrRedistribution:true});
   return state.log.length-1;
  }
  let wi=supervised('declined');A.throws(()=>MentorOwned.mentorFromIndex(state,'arcane_spark','economy',supervisedAt,wi),/voluntarily permitted/);
  wi=supervised('accepted');const supervisedProof=MentorOwned.mentorFromIndex(state,'arcane_spark','economy',supervisedAt,wi);
  A.equal(supervisedProof.bonus,2);A.equal(supervisedProof.supervision.custodianId,recipient.actorId);
  A.equal(Custody.manuscriptStatus(state,{authorId:author.actorId}).ownedManuscripts.length,0);
  A.equal(Custody.ownedManuscript(state,author.actorId,recipient.actorId,owned.id).id,owned.id);
  Custody.manuscriptAction(state,transfer(recipient.actorId,learner,[recipient.name]));
  A.deepEqual(MentorOwned.replayMentor(state,'arcane_spark','economy',supervisedAt,supervisedProof,'crossing'),supervisedProof);
  A.equal(Custody.independentStudyGuidance(state,recipient,'arcane_spark','economy',state.world.minutes),null);
  A.deepEqual(Custody.independentStudyGuidance(state,recipient,'arcane_spark','economy',acquiredAt,guide),guide);
  Core.event(state,'story',phrase,{origin:Custody.MANUSCRIPT_READ,medium:'owned-manuscript',teacherId:author.actorId,learnerId:learner,location:'crossing',techniqueId:'arcane_spark',variationMode:'economy',manuscriptId:owned.id,originalCreationSeal:owned.creationSeal,actualReading:phrase,noAutomaticLearningOrRedistribution:true});
  const playerGuide=MentorOwned.mentorFromIndex(state,'arcane_spark','economy',state.world.minutes,state.log.length-1);
  A.equal(playerGuide.bonus,2);A.equal(playerGuide.noAutomaticLearning,true);
  A.deepEqual(Custody.manuscriptStatus(JSON.parse(JSON.stringify(state)),{authorId:author.actorId}),Custody.manuscriptStatus(state,{authorId:author.actorId}));
 }
 ix=transferAt(author.actorId,recipient.actorId,[author.name,recipient.name]);
 A.equal(action(ix).playerNowOwns,false);
 const acquired=t.world.minutes;
 A.equal(Custody.ownedManuscript(t,author.actorId,recipient.actorId,owned.id).id,owned.id);
 A.equal(Custody.ownedManuscript(t,author.actorId,learner,owned.id),null);
 const studyProof=Custody.independentStudyGuidance(t,recipient,'arcane_spark','economy',acquired);
 A.equal(studyProof.bonus,1);A.equal(studyProof.manuscriptId,owned.id);
 A.deepEqual([...Custody.independentStudyOptions(t,recipient,'arcane_spark','economy',acquired)],[studyProof]);
 A.deepEqual([...Custody.independentStudyOptions(t,recipient,'arcane_spark','economy',acquired-1)],[]);
 A.equal(Custody.independentStudyGuidance(t,recipient,'arcane_spark','economy',acquired-1),null);
 A.equal(Custody.independentStudyGuidance(t,recipient,'arcane_ward',null,acquired),null);
 A.equal(Custody.independentStudyGuidance(t,third,'arcane_spark','economy',acquired),null);
 A.equal(Custody.independentStudyGuidance(t,recipient,'arcane_spark','economy',acquired,{...studyProof,transferSeal:'forged'}),null);
 const plain=Study.practical(author,'arcane_spark',10,0,0,'economy'),
  guidedCheck=Study.practical(author,'arcane_spark',10,0,0,'economy',studyProof.bonus);
 A.equal(guidedCheck.modifier,plain.modifier+1);A.equal(guidedCheck.dc,plain.dc);
 // Controlled future days with actual resolver, real original reserve
 // journal, personal RNG and shared skill. The daily activity and first
 // Circle rites remain the same explicitly controlled source boundary.
 {
  const state=structuredClone(t),a=state.table.realm.emergentPeople.people.person_2,
   body={npcOrigin:{seal:'body'},status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],boxes:[4,3,2]};
  state.table.combatants.npc_person_2=body;
  a.mechanicalFoundation={baselineAttributes:{int:20,wis:10}};
  a.rngState=100000;
  const actorRow=x=>row({...x.source,actorId:a.actorId,individualOriginHash:a.originHash}),
   newCore=actorRow(core),newFirst=actorRow(first),bookDay=Math.floor(acquired/1440)+1,
   history={sessions:[newCore,newFirst],manaRests:[]};
  a.originalEarlyDisciplinePreparation={arcane:history};
  a.originalArcaneCore={coreIgnited:true,circles:1,originalSourceHash:newCore.seal,originalCircleOneSourceHash:newFirst.seal,currentMana:stock,structuredMana:cap};
  const refill=(at,balance)=>row({origin:Night.ORIGIN,actorId:a.actorId,individualOriginHash:a.originHash,originalCombatEntrySeal:'body',
   completedDay:at,completedMinute:at*1440,structureSeal:newFirst.seal,manaBefore:balance,capacity:cap,
   restoredMana:Math.min(cap-balance,Circle.ORIGINAL_EIGHT_HOUR_MANA_RECOVERY),manaAfter:balance+Math.min(cap-balance,Circle.ORIGINAL_EIGHT_HOUR_MANA_RECOVERY)});
  history.manaRests.push(refill(bookDay,0));
  function resolveStudy(at,mode,subject=state){
   const state=subject,a=state.table.realm.emergentPeople.people.person_2,body=state.table.combatants.npc_person_2,history=a.originalEarlyDisciplinePreparation.arcane;
   state.world.minutes=(at+1)*1440;
   const prior=Study.rows(a),seeded={...daily,actorId:a.actorId,identityHash:a.originHash,day:at+1};
   for(let seed=1;seed<100000;seed++){
    const random={rngState:seed};for(let k=0;k<3;k++)Core.die(random,100);
    const chosen=Study.plan(prior,at,random.rngState,true);
    if(chosen&&(chosen.variationMode??chosen.techniqueId)===mode){seeded.rngBefore=seed;seeded.rngAfter=random.rngState;break;}
   }
   A.equal(Study.plan(prior,at,seeded.rngAfter,true).variationMode??Study.plan(prior,at,seeded.rngAfter,true).techniqueId,mode);
   proofs.set(at,{independentDailySourceHash:hash(seeded),privatePhysicalSite:'crossing'});
   const start=at*1440+600,rank=Skills.at(a,'arcane',start).rank;
   for(let seed=1;seed<100000;seed++){
    const random={rngState:seed},roll=Core.die(random,20);
    const unguided=Study.practical(a,mode==='arcane_ward'?'arcane_ward':'arcane_spark',roll,0,rank,mode==='economy'?'economy':undefined);
    if(mode==='economy'?unguided.margin===-1:unguided.success){a.rngState=seed;break;}
   }
   const rng=state.rngState,oldLog=JSON.stringify(state.log),before=a.originalArcaneCore.currentMana;
   const result=Study.afterDaily(state,{actor:a,body,life:{interests:['arcane']},loc:{biome:'settlement'},
    condition:{workAndOrdinaryPracticeBlocked:false},workDay:at,dailyActivity:seeded,originalShiftHash:'controlled'});
   A.ok(result);A.equal(result.learned,true);A.equal(state.rngState,rng);A.equal(JSON.stringify(state.log),oldLog);
   A.equal(a.originalArcaneCore.currentMana,before-result.actualManaSpent);
   return history.manaRests.at(-1);
  }
  const basic=resolveStudy(bookDay,'arcane_spark');A.equal(basic.source.manuscriptGuidance,undefined);
  const recovered=refill(bookDay+1,a.originalArcaneCore.currentMana);
  history.manaRests.push(recovered);a.originalArcaneCore.currentMana=recovered.source.manaAfter;
  const kinFork=structuredClone(state);
  kinFork.campaign={...kinFork.campaign,constitutionCatalogueVersion:16};
  kinFork.table.realm.emergentHouseholds=kinCustody.emergentHouseholds;
  kinFork.table.realm.emergentPeople.people.person_1.originalMaterialCustody=kinCustody.emergentPeople.people.person_1.originalMaterialCustody;
  const kinGuided=resolveStudy(bookDay+1,'economy',kinFork),kinActor=kinFork.table.realm.emergentPeople.people.person_2;
  A.equal(kinGuided.source.manuscriptGuidance.bonus,2);A.equal(kinGuided.source.manuscriptGuidance.kinRecognition.modifier,1);
  A.equal(kinGuided.source.check.margin,1);A.equal(kinGuided.source.manaSpent,1);
  A.equal(Night.replay(kinFork,kinActor,kinActor.originalEarlyDisciplinePreparation.arcane).currentMana,kinActor.originalArcaneCore.currentMana);
  const guided=resolveStudy(bookDay+1,'economy');
  A.equal(guided.source.manuscriptGuidance.manuscriptId,owned.id);
  A.equal(guided.source.check.margin,0);A.equal(guided.source.manaSpent,1);
  A.equal(Night.replay(state,a,history).currentMana,a.originalArcaneCore.currentMana);
  const forged={...history,manaRests:history.manaRests.slice(0,-1).concat(row({...guided.source,manuscriptGuidance:null}))};
  A.equal(Night.replay(state,a,forged),null);
  A.equal(Study.privateVariations(state,a)[0].originalSourceHash,guided.seal);
  const wardNight=refill(bookDay+2,a.originalArcaneCore.currentMana);
  history.manaRests.push(wardNight);a.originalArcaneCore.currentMana=wardNight.source.manaAfter;
  const learnedWard=resolveStudy(bookDay+2,'arcane_ward');
  A.equal(learnedWard.source.techniqueId,'arcane_ward');A.equal(learnedWard.source.learned,true);
  A.equal(Night.replay(state,a,history).currentMana,a.originalArcaneCore.currentMana);
  // Actual paid forms above and actual original early reserve replay are
  // used inside the real multi-participant field transaction. Formation,
  // daily proof and presence are the explicitly controlled boundaries.
  const Combat=require('../rules/combat'),Field=require('../rules/tactical-independent-field'),
   Q=require('../rules/typed-quantity'),Clock=require('../rules/shared-world-clock'),
   beforeField=state.world.minutes,fieldPerson=state.table.realm.emergentPeople.people.person_1;
  state.player.mana=99;state.player.stamina=8;state.player.qi=99;
  state.table.combatants.player=Combat.makeCombatant({name:'Observer',toughness:8,defense:12,vigor:2,will:2,sapience:3,stamina:8,boxes:[8,4,2]});
  for(const person of [fieldPerson,a]){
   person.personality='steady';person.fatigue=0;person.status='active';person.mechanicalFoundation.congenitalPhenotype={loci:[]};
   const bodyId='npc_'+person.id,origin=state.table.combatants[bodyId].npcOrigin;
   state.table.combatants[bodyId]={...Combat.makeCombatant({name:person.name,toughness:20,defense:12,vigor:2,will:2,sapience:3,stamina:8,boxes:[8,4,2]}),
    npcOrigin:{...origin,actorId:person.actorId}};
  }
  const fieldDay=Math.floor(beforeField/1440),fieldShifts=Object.fromEntries([fieldPerson,a].map(p=>{
   const src={actorId:p.actorId,originHash:p.originHash,location:'crossing',fromDay:fieldDay,throughDay:fieldDay+5,scheduledAtDay:fieldDay};
   return [p.actorId,{...src,hash:hash(src)}];}));
  // Controlled prior NPC presence at each witnessed test site; the
  // actual wildlife generation and encounter mechanics remain unmodified.
  const forestShifts=Object.fromEntries(Object.entries(fieldShifts).map(([id,v])=>{
   const {hash:_,...src}=v;src.location='forest';return [id,{...src,hash:hash(src)}];}));
  const shiftsAt=site=>site==='forest'?forestShifts:site==='crossing'?fieldShifts:{};
  const fieldPresence={resolve:(_w,id,site)=>({presence:shiftsAt(site)[id]}),
   historicalEmergentShift:(p,z,site,at)=>z.hash===shiftsAt(site)[p.actorId]?.hash&&at>=beforeField};
  const Arc=load('../rules/independent-arcane-field',{'node:crypto':Crypto,'./core':Core,'./combat':Combat,
   './independent-original-basic-techniques':Study,'./independent-arcane-external-mana':{
    ...External,techniqueAccount:(st,p)=>{const r=p.originalEarlyDisciplinePreparation.arcane,v=Night.replay(st,p,r);
     return v?{v:{owner:'early',stage:1,mana:v.currentMana,capacity:cap},r,history:r.manaRests,lastEnd:r.manaRests.at(-1)?.source.completedMinute??0}:null;}},
   './shared-world-clock':Clock,'../world/person-presence':fieldPresence,'./unified':physical,
   './congenital-phenotype':require('../rules/congenital-phenotype'),'./independent-candidate-skills':{...Skills,verifySources:(st,p)=>!!Night.replay(st,p,p.originalEarlyDisciplinePreparation.arcane)},
   './combat-agency':require('../rules/combat-agency'),'./build':Build,'./tactical-independent-field':Field,'./typed-quantity':Q,'./tactical-independent-wild-contact':require('../rules/tactical-independent-wild-contact'),
   './arcane-ward':require('../rules/arcane-ward'),'./tactical-ward':require('../rules/tactical-ward'),'./independent-original-cross-coherence':require('../rules/independent-original-cross-coherence')});
  const path=require.resolve('../rules/independent-arcane-field');require(path);const real=require.cache[path].exports;
  require.cache[path].exports=Arc;
  try{
   const people=[fieldPerson,a],energyBefore={},bodyBefore=JSON.stringify(state.table.combatants.player),worldRng=state.rngState;
   for(const [i,p] of people.entries()){
    energyBefore[p.actorId]=p.originalArcaneCore.currentMana;
    for(let seed=1;seed<100000;seed++){const rng={rngState:seed};Core.die(rng,100);
     const accepts=rng.rngState/4294967296<.38,roll=Core.die(rng,20);
     if(i===0?accepts&&roll===20:!accepts){p.rngState=seed;break;}}
   }
   const distance=v=>Q.make('distance',String(v)),elapsed=v=>Q.make('elapsed',String(v));
   // General relative endpoint law: arbitrary authorized motions compose
   // without a named combat situation or discipline-dependent result.
   const sharedContact=require('../rules/tactical-independent-wild-contact');
   for(const initial of [0,250,1000,2400])for(const closing of [0,200,900])for(const opening of [0,300]){
    const out=sharedContact.endpointClearance(distance(initial),[{distance:distance(closing),closing:true},{distance:distance(opening),closing:false}],distance(1200)),
     expected=initial-closing+opening;
    A.equal(out.intersects,expected<0);A.equal(out.reachable,expected>=0&&expected<=1200);
    A.deepEqual(out.clearance,expected<0?null:distance(expected));
   }
   A.throws(()=>sharedContact.endpointClearance(distance(10),[{distance:elapsed(5),closing:true}],distance(1000)),/Typed/);

   // Separate actual original application of the newly paid basic Ward.
   // Earlier formation is still the explicit controlled boundary of this
   // existing fixture; the study, original choices/checks and field are real.
   {
    const defensive=structuredClone(state),mage=defensive.table.realm.emergentPeople.people.person_1,
     guard=defensive.table.realm.emergentPeople.people.person_2;
    for(const person of [mage,guard])for(let seed=1;seed<100000;seed++){
     const rng={rngState:seed};Core.die(rng,100);const accepts=rng.rngState/4294967296<.38,roll=Core.die(rng,20);
     if(accepts&&roll===20){person.rngState=seed;break;}
    }
    const ap=Arc.candidateContactProfile(defensive,mage.actorId,'economy'),
     wp=Arc.candidateContactProfile(defensive,guard.actorId,undefined,learnedWard.seal,undefined,'arcane_ward'),
     initial=guard.originalArcaneCore.currentMana,originalMana=mage.originalArcaneCore.currentMana,
     entry=[ap,wp].map((x,i)=>({actorId:x.actorId,techniqueId:x.techniqueId,...(i===0?{preparedVariation:'economy'}:{}),
      centre:{x:distance(1000+1200*i),y:distance(1000)},extent:distance(300),originalPresenceHash:x.shiftHash,
      originalCombatEntrySeal:x.originalEntrySeal,learnedTechniqueSource:x.source}));
    Core.event(defensive,'story',phrase,{origin:Field.ENTRY,location:'crossing',participants:entry,actualConflictObservation:phrase,
     allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
    A.equal(Field.begin(defensive,{witnessIndex:defensive.log.length-1}).participants.length,2);
    const action=(ending=false,earlyThreat=false)=>{
     const v=Field.status(defensive),body=defensive.table.combatants['npc_'+guard.id];
     Core.event(defensive,'story',phrase,{origin:Field.WITNESS,location:'crossing',openingSeal:defensive.battle.tacticalOpening.seal,
      index:defensive.battle.rows.length+1,elapsed:v.elapsed,conditionSeal:Field.witnessCondition(defensive),
      currentLocalSituationObservation:phrase,noUnresolvedParticipantAction:true,
      ...(ending?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:phrase,noFutureSafetyGuarantee:true,
       ...(body.candidateWardExpiresAt?{wardReleases:[{actorId:guard.actorId,noCompelledRelease:true,actualVoluntaryReleaseObservation:phrase}]}:{})}:
       {stationaryUnobstructedLocalInterfaces:true,opportunities:entry.map((x,i)=>({actorId:x.actorId,targetActorId:entry[1-i].actorId,
        contactAt:elapsed(i===1||earlyThreat?1000000:2000000),currentLocalContactObservation:phrase,noAssumedConsentOrFutureMovement:true,
        ...(i===1?{actualProtectiveFormationObservation:phrase,noTransferToOtherBody:true}:{})}))})});
     return {intent:ending?'end_independent':'observe_independent',witnessIndex:defensive.log.length-1};
    };
    const early=action(false,true),frozen=JSON.stringify(defensive);
    A.throws(()=>Field.step(defensive,early),/earlier independent protective Ward/);A.equal(JSON.stringify(defensive),frozen);
    const resolved=Field.step(defensive,action()),actual=defensive.battle.rows[0].source.result.contacts.map(r=>r.source),
     [defense,attack]=actual;
    A.equal(resolved.observedContacts[0].wardFormed,true);A.equal(defense.purpose,External.WARD);
    A.equal(defense.wardEffect.after.candidateWardExpiresAt.value,'61000000');
    A.equal(defense.amount,2);A.equal(attack.amount,1);A.equal(attack.attack.hit,true);
    A.equal(attack.attack.ward.absorbed,true);A.equal(attack.attack.wound.result,'no effect');
    A.deepEqual(attack.targetAfter.wounds,attack.targetBefore.wounds);
    A.deepEqual(attack.checkTargetBefore,defense.wardEffect.after);
    const live=defensive.table.realm.emergentPeople.people;
    A.equal(Night.replay(defensive,live.person_2,live.person_2.originalEarlyDisciplinePreparation.arcane).currentMana,initial-2);
    A.equal(Night.replay(defensive,live.person_1,live.person_1.originalEarlyDisciplinePreparation.arcane).currentMana,originalMana-1);
    A.equal(Field.status(JSON.parse(JSON.stringify(defensive))).elapsed.value,'4000000');
    defensive.table.healthModel=require('../rules/unified').MODEL;
    const close=Field.step(defensive,action(true));A.equal(close.ended,true);
    A.equal(defensive.table.combatants.npc_person_2.candidateWardExpiresAt,undefined);
    A.equal(require('../rules/tactical-actions').clockCarry(JSON.parse(JSON.stringify(defensive))).value,'5000000');
    console.log('P7 actual paid independent Ward practical, earlier fractional formation, original later Spark absorption and closed field replay PASS (controlled earlier formation/presence)');
   }
   const participants=people.map((p,i)=>{const profile=Arc.candidateContactProfile(state,p.actorId,'economy');return {
    actorId:p.actorId,techniqueId:'arcane_spark',preparedVariation:'economy',centre:{x:distance(1000+1200*i),y:distance(1000)},
    extent:distance(300),originalPresenceHash:profile.shiftHash,originalCombatEntrySeal:profile.originalEntrySeal,learnedTechniqueSource:profile.source};});
   Core.event(state,'story',phrase,{origin:Field.ENTRY,location:'crossing',participants,actualConflictObservation:phrase,
    allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
   const opened=Field.begin(state,{witnessIndex:state.log.length-1});A.equal(opened.participants.length,2);
   const witness=(ending=false)=>{const v=Field.status(state);Core.event(state,'story',phrase,{origin:Field.WITNESS,location:'crossing',
    openingSeal:state.battle.tacticalOpening.seal,index:state.battle.rows.length+1,elapsed:v.elapsed,conditionSeal:Field.witnessCondition(state),
    currentLocalSituationObservation:phrase,noUnresolvedParticipantAction:true,...(ending?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:phrase,noFutureSafetyGuarantee:true}:
     {stationaryUnobstructedLocalInterfaces:true,opportunities:participants.map((p,i)=>({actorId:p.actorId,targetActorId:participants[1-i].actorId,contactAt:elapsed(1000000),currentLocalContactObservation:phrase,noAssumedConsentOrFutureMovement:true}))})});
    return {intent:ending?'end_independent':'observe_independent',witnessIndex:state.log.length-1};};
   // Preserve a pre-contact copy with genuinely learned and paid Arcane
   // forms. The second scenario adds an independently earned Qi Strike
   // from the existing controlled Gate/Sea fixture, not a fake adapter.
   const mixed=structuredClone(state);mixed.battle=null;mixed.log.pop();
   const qf=require('./rework-189-meridian-controlled-fixture').fixture(true,'person_4'),
    {s:qs,p:qp,body:qb,Circulation:QC,QiOwner:Qi,owner:QiWeb}=qf;
   for(let i=0;i<6;i++)qf.daily();qf.rest();A.equal(qf.daily().formed,true);qf.rest();
   qp.status='active';qp.ageBand='adult, exact birthday not established';qp.name='Controlled Meridian practitioner';
   qb.npcOrigin.actorId=qp.actorId;qs.world.location='crossing';
   qs.table.realm={emergentPeople:{people:{person_4:qp}},independentPersonLives:{people:{person_4:{actual:true}}}};
   qf.choose('success');
   Core.event(qs,'story',phrase,{origin:QC.WITNESS,actorId:qp.actorId,location:'crossing',application:'qi-strike',pressure:1,gate:1,techniqueId:'qi_strike',
    actualCirculationObservation:phrase,actualPressureLimit:phrase,controlledReturnObservation:phrase,controlledReturn:true,noExternalEffect:true,noLivingTargetOrDamage:true,
    actualControlledContactObservation:phrase,actualReinforcementObservation:phrase,noSustainedReinforcementOrSecondTechnique:true});
   A.equal(QC.work(qs,{actorId:qp.actorId,witnessIndex:qs.log.length-1}).learned,true);
   const qPerson=qs.table.realm.emergentPeople.people.person_4,qBody=qs.table.combatants.npc_person_4;
   qPerson.mechanicalFoundation.congenitalPhenotype={loci:[]};
   mixed.table.realm.emergentPeople.people.person_4=qPerson;
   mixed.table.combatants.npc_person_4={...Combat.makeCombatant({name:qPerson.name,toughness:20,defense:12,vigor:2,will:2,sapience:3,stamina:qBody.maxStamina,boxes:[8,4,2]}),npcOrigin:qBody.npcOrigin};
   // The joint witness takes place after both earned histories. Time and
   // presence are controlled setup boundaries, not autonomous generation.
   mixed.world.minutes=Math.max(mixed.world.minutes,qs.world.minutes);
   const qiPath=require.resolve('../rules/independent-original-qi-strike');require(qiPath);const realQi=require.cache[qiPath].exports;
   require.cache[qiPath].exports=Qi;
   try{
    const mage=mixed.table.realm.emergentPeople.people.person_1,profile=Qi.candidateContactProfile(mixed,qPerson.actorId);
    for(let seed=1;seed<100000;seed++){const rng={rngState:seed};Core.die(rng,100);
     const accepts=rng.rngState/4294967296<.38,roll=Core.die(rng,20);
     if(accepts&&roll>1&&roll<20&&roll+profile.modifier>=12){qPerson.rngState=seed;break;}}
    const mana=mage.originalArcaneCore.currentMana,qi=qPerson.originalMeridianWeb.energy.currentQi,
     player=JSON.stringify(mixed.player),worldRng=mixed.rngState,minute=mixed.world.minutes,
     mp=Arc.candidateContactProfile(mixed,mage.actorId,'economy');
    const entry=[mp,profile].map((x,i)=>({actorId:x.actorId,techniqueId:x.techniqueId,
     ...(i===0?{preparedVariation:'economy'}:{}),centre:{x:distance(1000+1200*i),y:distance(1000)},extent:distance(300),
     originalPresenceHash:x.shiftHash,originalCombatEntrySeal:x.originalEntrySeal,learnedTechniqueSource:x.source}));
    Core.event(mixed,'story',phrase,{origin:Field.ENTRY,location:'crossing',participants:entry,actualConflictObservation:phrase,
     allParticipantsActuallyPresent:true,noCompelledConsentOrAttack:true,stationaryUnobstructedLocalInterfaces:true});
    const Request=require('../rules/tactical-request'),revision=Request.revision(mixed),changedMana=structuredClone(mixed),changedQi=structuredClone(mixed);
    changedMana.table.realm.emergentPeople.people.person_1.originalArcaneCore.currentMana--;
    changedQi.table.realm.emergentPeople.people.person_4.originalMeridianWeb.energy.currentQi--;
    A.notEqual(Request.revision(changedMana),revision);A.notEqual(Request.revision(changedQi),revision);
    A.equal(Field.begin(mixed,{witnessIndex:mixed.log.length-1}).participants.length,2);
    const mw=(ending=false)=>{const v=Field.status(mixed);
     Core.event(mixed,'story',phrase,{origin:Field.WITNESS,location:'crossing',openingSeal:mixed.battle.tacticalOpening.seal,
      index:mixed.battle.rows.length+1,elapsed:v.elapsed,conditionSeal:Field.witnessCondition(mixed),currentLocalSituationObservation:phrase,
      noUnresolvedParticipantAction:true,...(ending?{noOngoingUnresolvedContact:true,currentSeparationOrCessationObservation:phrase,noFutureSafetyGuarantee:true}:
      {stationaryUnobstructedLocalInterfaces:true,opportunities:entry.map((x,i)=>({actorId:x.actorId,targetActorId:entry[1-i].actorId,
       contactAt:elapsed(1000000),currentLocalContactObservation:phrase,noAssumedConsentOrFutureMovement:true}))})});
     return {intent:ending?'end_independent':'observe_independent',witnessIndex:mixed.log.length-1};};
    const mixedOut=Field.step(mixed,mw());
    A.equal(mixedOut.observedContacts.length,2);A.equal(mixedOut.observedContacts.filter(x=>x.accepted).length,2);
    const [mr,qr]=mixed.battle.rows[0].source.result.contacts.map(x=>x.source);
    A.equal(mr.amount,1);A.equal(qr.qiSpent,profile.qiCost);
    A.equal(mr.decision.source.window.contactAt.value,qr.decision.source.window.contactAt.value);
    A.deepEqual(mr.checkTargetBefore,qr.checkActorBefore);A.deepEqual(qr.checkTargetBefore,mr.checkActorBefore);
    const checkMixed=st=>{
     const ppl=st.table.realm.emergentPeople.people;
     A.equal(Night.replay(st,ppl.person_1,ppl.person_1.originalEarlyDisciplinePreparation.arcane).currentMana,mana-1);
     A.equal(ppl.person_4.originalMeridianWeb.energy.currentQi,qi-profile.qiCost);
     A.equal(QiWeb.verify(st,ppl.person_4),true);
     A.equal(JSON.stringify(st.player),player);A.equal(st.world.minutes,minute);};
    checkMixed(mixed);A.equal(mixed.rngState,worldRng);
    A.equal(Field.status(JSON.parse(JSON.stringify(mixed))).elapsed.value,'4000000');
    mixed.table.healthModel=require('../rules/unified').MODEL;
    const mixedEnd=Field.step(mixed,mw(true));A.equal(mixedEnd.ended,true);A.equal(mixedEnd.remainingSubMinute.value,'5000000');
    const mixedReload=JSON.parse(JSON.stringify(mixed));
    A.equal(require('../rules/tactical-actions').clockCarry(mixedReload).value,'5000000');
    // Unified sync may normalise the observer record at closure; its
    // resources and both independent histories must still be unchanged.
    const peopleAfter=mixedReload.table.realm.emergentPeople.people;
    A.equal(Night.replay(mixedReload,peopleAfter.person_1,peopleAfter.person_1.originalEarlyDisciplinePreparation.arcane).currentMana,mana-1);
    A.equal(peopleAfter.person_4.originalMeridianWeb.energy.currentQi,qi-profile.qiCost);
    A.equal(QiWeb.verify(mixedReload,peopleAfter.person_4),true);
    A.equal(mixedReload.player.qi,99);A.equal(mixedReload.player.mana,99);A.equal(mixedReload.world.minutes,minute);
    console.log('P6 mixed original Qi and Arcane independent human field, same-time checks, distinct paid reserves and archived replay PASS');
   }finally{require.cache[qiPath].exports=realQi;}
   // Earned personal Arcane profile uses the exact same witnessed
   // wildlife geometry and fractional clock as the original Qi contact.
   // The beast opening and position here are controlled preflight inputs;
   // this test never asserts a committed wild cast or outcome.
   const ws=structuredClone(state),wa=Arc.candidateContactProfile(ws,people[0].actorId,'economy'),
    wo=row({started:ws.world.minutes,location:'crossing'});
   ws.battle={mode:'tactical-v2',beastId:'fixture',enemyId:'beast:fixture',tacticalOpening:wo};
   const wp={separation:distance(3000),extent:distance(700),elapsed:elapsed(56000000),ended:false},
    opp={actorId:wa.actorId,originalPresenceHash:wa.shiftHash,originalCombatEntrySeal:wa.originalEntrySeal,
     learnedTechniqueSource:wa.source,preparedVariation:'economy',targetId:'beast:fixture',actorCentre:distance(4400),actorBodyExtent:distance(300),
     actualClearFarSideContactLine:true,noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:phrase};
   const we={type:'story',text:phrase,day:require('../engine').day(ws),time:require('../engine').clock(ws),details:{
    origin:'gm-witnessed-tactical-mundane-action-v2',openingSeal:wo.seal,beastId:'fixture',location:'crossing',index:1,
    elapsed:wp.elapsed,separation:wp.separation,playerForwardExtent:distance(300),beastForwardExtent:distance(400),independentArcaneContactOpportunity:opp}};
   const frozenWild=JSON.stringify(ws),wildWindow=Arc.candidateWildContactWindow(ws,wa.actorId,we,wp,1);
   A.equal(wildWindow.clearance.value,'700');A.equal(wildWindow.profile.manaCost,1);
   A.equal(wildWindow.targetId,'beast:fixture');A.equal(wildWindow.interval.end.minute,ws.world.minutes+1);
   A.equal(wildWindow.interval.end.subMinute.value,'0');A.equal(wildWindow.combatReady,false);
   A.equal(JSON.stringify(ws),frozenWild);
   const badWild=(key,value,pattern)=>{const e=structuredClone(we);e.details.independentArcaneContactOpportunity[key]=value;
    A.throws(()=>Arc.candidateWildContactWindow(ws,wa.actorId,e,wp,1,key==='movingTargetContact'?'retreat':undefined),pattern);A.equal(JSON.stringify(ws),frozenWild);};
   badWild('actorCentre',distance(5000),/outside/);badWild('actorCentre',distance(3500),/intersects/);
   badWild('targetId','player',/source-bound/);badWild('learnedTechniqueSource','invented',/source-bound/);
   badWild('movingTargetContact',{},/retreat|stationary/);
   const stale=structuredClone(we);stale.details.elapsed=elapsed(52000000);
   A.throws(()=>Arc.candidateWildContactWindow(ws,wa.actorId,stale,wp,1),/committed encounter position/);
   A.equal(JSON.stringify(ws),frozenWild);
   // Actual original personal cast, finite Mana and historical replay on
   // controlled wildlife geometry/body; native action/closure test follows.
   const Wild=structuredClone(ws),wp0={...wp,elapsed:elapsed(0)},we0=structuredClone(we);
   we0.details.elapsed=wp0.elapsed;
   Wild.table.combatants['beast:fixture']=Combat.makeCombatant({name:'Wild test beast',toughness:20,defense:12,vigor:2,will:2,sapience:1,stamina:8,boxes:[8,4,2]});
   Wild.battle.enemyBehavior={style:'defensive',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20};Wild.battle.startedAt=Wild.world.minutes;
   Wild.battle.round=1;Wild.seed=1;
   const agency=require('../rules/combat-agency');
   while(agency.choose(Wild).plan!=='hold')Wild.seed++;
   for(const outcome of ['hit','refusal','fizzle','miss']){
    const st=structuredClone(Wild),p=st.table.realm.emergentPeople.people.person_1,profile=Arc.candidateContactProfile(st,p.actorId,'economy');
    const before=p.originalArcaneCore.currentMana,worldRng=st.rngState;
    // Keep the source-learned caster unchanged. A harder controlled target
    // distinguishes a correctly formed cast that misses from a fizzle.
    if(outcome==='miss')st.table.combatants['beast:fixture'].defense=40;
    let expectedRng=null,expectedSpend=null;
    for(let seed=1;seed<100000;seed++){
     const rng={rngState:seed};Core.die(rng,100);
     const accepted=rng.rngState/4294967296<.38,decisionRng=rng.rngState,roll=Core.die(rng,20),
      total=roll+profile.modifier-Combat.penalty(st.table.combatants.npc_person_1),
      margin=total+Core.naturalAdjustment(roll)-profile.castingDC;
     const matches=outcome==='refusal'?!accepted:accepted&&(outcome==='hit'?roll===20&&margin>=0:
      outcome==='fizzle'?margin<0:roll>1&&roll<20&&margin>=0&&total<40);
     if(matches){p.rngState=seed;expectedRng=accepted?rng.rngState:decisionRng;
      expectedSpend=!accepted?0:margin<0&&Core.degree(margin)==='setback'?Math.floor(profile.manaCost/2):profile.manaCost;break;}
    }
    A.notEqual(expectedRng,null,'Real personal RNG branch for '+outcome);
    const snap=Arc.personalSnapshot(st,p.actorId,profile);
    st.battle.tacticalActions={initial:{independentArcaneParticipant:snap,independentArcaneCarry:elapsed(0)},rows:[]};
    const receipt=Arc.resolveWildContact(st,we0,wp0,1),q=receipt.source;
    A.equal(q.decision.source.accepted,outcome!=='refusal');A.equal(q.attack?.hit??false,outcome==='hit');
    A.equal(!!q.attack?.fizzle,outcome==='fizzle');A.equal(q.amount,expectedSpend);
    A.equal(p.rngState,expectedRng);A.equal(p.originalArcaneCore.currentMana,before-q.amount);
    A.equal(st.player.mana,99);A.equal(st.rngState,worldRng);
    const source={index:1,openingSeal:wo.seal,witness:we0,witnessHash:hash(we0),intent:'guard',result:{enemyAction:'hold',position:{elapsed:elapsed(4000000)},independentArcaneContact:receipt}};
    st.battle.tacticalActions.rows.push(row(source));
    A.equal(Night.replay(st,p,p.originalEarlyDisciplinePreparation.arcane).currentMana,before-q.amount);
    const restored=Arc.restoreWildParticipant(st,snap);
    A.equal(restored.table.realm.emergentPeople.people.person_1.originalArcaneCore.currentMana,before);
    const forged=structuredClone(st),rec=forged.battle.tacticalActions.rows[0].source.result.independentArcaneContact;
    rec.source.amount++;rec.seal=hash(rec.source);forged.battle.tacticalActions.rows[0].seal=hash(forged.battle.tacticalActions.rows[0].source);
    A.equal(Night.replay(forged,forged.table.realm.emergentPeople.people.person_1,forged.table.realm.emergentPeople.people.person_1.originalEarlyDisciplinePreparation.arcane),null);
   }
   // Native generated wildlife, original action/request and closure.
   // Only prior independent human formation/presence and individual
   // wildlife appraisal are controlled, as in the Meridian acceptance.
   {
    const N=require('../scripts/new-campaign'),World=require('../rules/world'),H=require('../rules/unified'),
     Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),Request=require('../rules/tactical-request'),
     Provenance=require('../rules/combat-provenance'),Physical=require('../rules/physical-capability');
    let generated=null,retreatScene=null,attackScene=null;
    for(let seed=941101;seed<941501;seed++){
     const st=N.createIsolatedCandidate({seed,slug:'p6_arcane_wild_'+seed,mode:'guided',age:25,path:'undecided',startLocation:'forest'}).state;
     let old=st.world.minutes;E.advance(st,beforeField-old);World.finalizeTime(st,old);H.sync(st,{source:'legacy'});
     old=st.world.minutes;A.equal(E.exploreIsolatedCandidate(st).ok,true);World.finalizeTime(st,old);H.sync(st,{source:'legacy'});
     if(st.encounter.patientOnly||st.encounter.distanceMetres>10||Physical.readPlayer(st).unresolvedCompatibility.length)continue;
     const wild=st.beasts[st.encounter.beastId];wild.sapience=1;
     wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,sapience:1,worldMinute:st.world.minutes,
      source:'The original wild animal has an individually witnessed durable body and cautious local response.',
      stats:{toughness:20,defense:12,stamina:20,vigor:2,will:2,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[8,4,2]},
      behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:'An independently cautious animal may pause, watch or withdraw from the original contact.'},used:false};
     const openingDistance=st.encounter.distanceMetres;Provenance.begin(st,{beastId:wild.id});
     const first=agency.choose(st).plan;st.battle.round++;const second=agency.choose(st).plan;st.battle.round--;
     if(first==='hold'&&second!=='attack'&&!generated)generated=st;
     if(first==='retreat'&&second!=='attack'&&!retreatScene)retreatScene=st;
     if(first==='attack'&&second!=='attack'&&openingDistance===2&&!attackScene)attackScene=st;
     if(generated&&retreatScene&&attackScene)break;
    }
    A.ok(generated&&retreatScene&&attackScene,'Actual generated wildlife with hold, retreat or reachable attack and subsequent nonpursuit');
    const id='person_1',actorId=people[0].actorId,person=structuredClone(ws.table.realm.emergentPeople.people[id]);
    person.ageBand='adult, exact birthday not established';
    person.mechanicalFoundation.physicalBaseline={matureReference:require('../rules/individual-physical-baseline').reference({str:10,dex:10,con:20,int:20,wis:10,cha:10})};
    for(const scene of [generated,retreatScene,attackScene]){
     scene.table.realm.emergentPeople.people[id]=structuredClone(person);
     scene.table.combatants.npc_person_1=structuredClone(ws.table.combatants.npc_person_1);
    }
    for(const mode of ['hold','approach','retreat','joint','same','early','late'])for(const accepted of [true,false]){
     const moving=['retreat','joint'].includes(mode),approach=['approach','joint'].includes(mode),concurrent=['same','early','late'].includes(mode);
     const st=structuredClone(concurrent?attackScene:moving?retreatScene:generated),live=()=>st.table.realm.emergentPeople.people[id],
      profile=Arc.candidateContactProfile(st,actorId,'economy');
     let selected=false;
     for(let seed=1;seed<100000;seed++){
      const rng={rngState:seed};Core.die(rng,100);const accepts=rng.rngState/4294967296<.38,roll=Core.die(rng,20);
      if(accepted?accepts&&roll===20:!accepts){live().rngState=seed;selected=true;break;}
     }
     A.equal(selected,true);
     const mana=live().originalArcaneCore.currentMana,playerMana=st.player.mana,playerQi=st.player.qi,
      minute=st.world.minutes,worldRng=st.rngState,base=Encounter.sceneStatus(st).tactical,initialSta=st.table.combatants.npc_person_1.stamina,
      exit=Q.add(base.separation,distance(1000)),
      mundane={force:Q.make('force','100'),loadedStroke:distance(20),reachBeyondSurface:distance(500),transferPermille:500,
       individualActionCalibration:phrase,contactSurfaceObservation:phrase,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
       targetTissue:{contactRegion:phrase,localCalibration:phrase,lightWoundReference:Q.make('impact-work','20000')}};
     function action(intent,includeNPC){
      const v=Encounter.sceneStatus(st).tactical,o=st.battle.tacticalOpening.source;
      const d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:st.world.location,
       openingSeal:st.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,
       conditionSeal:Actions.witnessCondition(st),currentBodyAndLaneObservation:phrase,exitBoundaryObservation:phrase,
       restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
       noArmourWardWeaponOrActivePower:true,playerForwardExtent:distance(500),beastForwardExtent:distance(concurrent?1100:750),
       disengagementSeparation:exit,playerAction:mundane,beastAction:mundane};
      if(st.table.combatants[st.battle.enemyId].wounds.some(n=>n>0))d.currentInjuredFunction={
       playerFunctionalObservation:phrase,beastFunctionalObservation:phrase,currentLocalMotionAndContactSupported:true,noHealingOrRestoredFunctionAssumed:true};
      if(includeNPC)d.independentArcaneContactOpportunity={actorId,preparedVariation:'economy',
       originalPresenceHash:profile.shiftHash,originalCombatEntrySeal:profile.originalEntrySeal,learnedTechniqueSource:profile.source,
       targetId:st.battle.enemyId,actorCentre:Q.add(v.separation,distance((concurrent?1900:moving?2450:1550)+(approach?800:0))),actorBodyExtent:distance(300),
       actualClearFarSideContactLine:true,noAssumedConsentOrFutureMovement:true,currentLocalContactObservation:phrase,
       ...(moving?{movingTargetContact:{actualClearRetreatLaneObservation:phrase,contactOnlyAtCompletedTrajectory:true,noEarlyContactOrImpulse:true}}:{}),
       ...(approach?{approach:{distance:distance(800),clearPathObservation:phrase,footingAndBrakingObservation:phrase,unassistedRestToRest:true}}:{}),
       ...(concurrent?{concurrentContact:{contactAt:elapsed(mode==='late'?2000000:1000000),ordinaryContactAt:elapsed(mode==='early'?2000000:1000000),bothCommittedBeforeContact:true,stationarySeparateInterfaces:true,currentTimingObservation:phrase}}:{})};
      Core.event(st,'story',phrase,d);return {intent,witnessIndex:st.log.length-1};
     }
     const args=action('guard',true);
     Core.event(st,'story','The original visible local geometry remains unchanged while the observer guards.',{});
     const req={requestId:'p6-arcane-wild-'+mode+'-'+accepted,expectedRevision:Request.revision(st),operation:'exchange',args};
     const stale=structuredClone(st);stale.table.realm.emergentPeople.people[id].originalArcaneCore.currentMana--;
     const staleBefore=JSON.stringify(stale);A.throws(()=>Request.run(stale,req),/Stale tactical/);A.equal(JSON.stringify(stale),staleBefore);
     const invalid=structuredClone(st);invalid.log[args.witnessIndex].details.independentArcaneContactOpportunity.actorCentre=Q.add(base.separation,distance(5000));
     const invalidBefore=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/outside/);A.equal(JSON.stringify(invalid),invalidBefore);
     if(approach){const invalidMove=structuredClone(st);invalidMove.log[args.witnessIndex].details.independentArcaneContactOpportunity.approach.distance=distance(1001);
      const before=JSON.stringify(invalidMove);A.throws(()=>Encounter.exchange(invalidMove,args),/approach exceeds/);A.equal(JSON.stringify(invalidMove),before);}
     if(moving){
      const overlap=structuredClone(st);overlap.log[args.witnessIndex].details.independentArcaneContactOpportunity.actorCentre=Q.add(base.separation,distance(1550));
      const before=JSON.stringify(overlap);A.throws(()=>Encounter.exchange(overlap,args),/intersect/);A.equal(JSON.stringify(overlap),before);
      const early=structuredClone(st);early.log[args.witnessIndex].details.independentArcaneContactOpportunity.movingTargetContact.contactOnlyAtCompletedTrajectory=false;
      const earlyBefore=JSON.stringify(early);A.throws(()=>Encounter.exchange(early,args),/retreat|endpoint/);A.equal(JSON.stringify(early),earlyBefore);
     }
     const out=Request.run(st,req),after=JSON.stringify(st),spent=accepted?1:0;
     if(moving){const r=st.battle.tacticalActions.rows[0].source.result,w=r.independentArcaneContact.source.decision.source.window;
      A.equal(w.initialClearance.value,approach?'2200':'1400');A.equal(w.clearance.value,'400');A.equal(w.targetMotion.contactAt.value,'4000000');A.deepEqual(r.contactAt,w.targetMotion.contactAt);
      A.deepEqual(r.position.separation,Q.add(base.separation,distance(1000)));A.equal(r.beastCost,1);
      A.equal(out.observedIndependentArcaneContact.contactAfterOpponentMovement,true);}
     if(approach){const r=st.battle.tacticalActions.rows[0].source.result,q=r.independentArcaneContact.source,w=q.decision.source.window;
      A.equal(w.initialClearance.value,moving?'2200':'1300');A.equal(w.clearance.value,moving?'400':'500');A.equal(w.approach.elapsed.value,'3000000');
      A.deepEqual(r.contactAt,w.approach.contactAt);A.deepEqual(q.actorCentreAfter,accepted?w.contactCentre:w.actorCentre);
      A.equal(out.observedIndependentArcaneContact.approached,accepted);A.deepEqual(out.observedIndependentArcaneContact.actualMovement,accepted?distance(800):null);}
     A.equal(st.table.combatants.npc_person_1.stamina,initialSta-(approach&&accepted?1:0));
     A.equal(out.observedIndependentArcaneContact.accepted,accepted);A.equal(out.observedIndependentArcaneContact.hit,accepted);
     A.equal(out.observedIndependentArcaneContact.fizzle,false);
     A.equal(live().originalArcaneCore.currentMana,mana-spent);A.equal(st.player.mana,playerMana);A.equal(st.player.qi,playerQi);
     if(concurrent){const r=st.battle.tacticalActions.rows[0].source.result,seq=r.independentContactSequence;
      A.equal(seq.find(x=>x.actor==='independent').at.value,mode==='late'?'2000000':'1000000');
      A.equal(seq.find(x=>x.actor==='beast').at.value,mode==='early'?'2000000':'1000000');
      A.equal(r.simultaneousDefenseOrder,mode==='same'?'independent-then-ordinary':null);
      A.ok(r.beastAction.check);A.equal(r.playerAction.attempted,false);
     }else A.equal(st.rngState,worldRng);
     A.equal(st.world.minutes,minute);A.equal(out.tactical.elapsed.value,'4000000');
     A.equal(Night.replay(st,live(),live().originalEarlyDisciplinePreparation.arcane).currentMana,mana-spent);
     A.deepEqual(Request.run(st,req),out);A.equal(JSON.stringify(st),after);
     A.equal(Encounter.sceneStatus(JSON.parse(JSON.stringify(st))).tactical.elapsed.value,'4000000');
     const leave=action('withdraw',false),closed=Request.run(st,{requestId:'p6-arcane-wild-close-'+mode+'-'+accepted,expectedRevision:Request.revision(st),operation:'exchange',args:leave});
     A.equal(closed.ended,true);A.equal(st.battle,null);A.equal(st.world.minutes,minute);A.equal(Actions.clockCarry(st).value,'8000000');
     const reload=JSON.parse(JSON.stringify(st)),rp=reload.table.realm.emergentPeople.people[id];
     A.equal(Night.replay(reload,rp,rp.originalEarlyDisciplinePreparation.arcane).currentMana,mana-spent);
     A.equal(Actions.clockCarry(reload).value,'8000000');A.equal(reload.player.mana,playerMana);A.equal(reload.player.qi,playerQi);
     const final=JSON.stringify(st);A.deepEqual(Request.run(st,req),out);A.equal(JSON.stringify(st),final);
     console.log('P6 generated wildlife independent Arcane action, request, closure and replay PASS: '+JSON.stringify({mode,moving,approach,accepted,spent,elapsed:'8000000'}));
    }
   }
   const args=witness();
   // An ordinary opening did not establish an ambient Crown interface.
   // A later witness must not inject one before original choice or costs.
   const unsolicited=structuredClone(state);
   unsolicited.log[args.witnessIndex].details.opportunities[0].hollowCrown={
    mode:'draw',windowSeal:'f'.repeat(64),actualInterfaceResponse:phrase,
    actualSafeWithdrawal:phrase,noAmbientStorage:true};
   const untouched=JSON.stringify(unsolicited);
   A.throws(()=>Field.step(unsolicited,args),/ambient interface differs from the witnessed opening/);
   A.equal(JSON.stringify(unsolicited),untouched);
   // The existing committed ordinary field continues using its own
   // original terms; no second preflight or additional decision roll.
   const result=Field.step(state,args);
   A.equal(result.observedContacts.length,2);A.equal(result.observedContacts[0].accepted,true);A.equal(result.observedContacts[0].hit,true);
   A.equal(result.observedContacts[1].accepted,false);
   const receipts=state.battle.rows[0].source.result.contacts;
   A.equal(receipts[0].source.amount,1);A.equal(receipts[1].source.amount,0);
   A.equal(receipts[0].source.attackPrepared.kept,20);
   for(const [i,p] of people.entries()){
    const current=state.table.realm.emergentPeople.people[p.id],reserve=Night.replay(state,current,current.originalEarlyDisciplinePreparation.arcane);
    A.ok(reserve);A.equal(reserve.currentMana,energyBefore[p.actorId]-(i===0?1:0));
   }
   A.equal(state.player.mana,99);A.equal(state.player.qi,99);A.equal(state.world.minutes,beforeField);
   A.equal(state.rngState,worldRng);A.equal(JSON.stringify(state.table.combatants.player),bodyBefore);
   A.equal(Field.status(JSON.parse(JSON.stringify(state))).elapsed.value,'4000000');
   const forgedField=structuredClone(state),bad=forgedField.battle.rows[0].source.result.contacts[0];
   bad.source.amount=0;bad.seal=hash(bad.source);forgedField.battle.rows[0].seal=hash(forgedField.battle.rows[0].source);
   A.throws(()=>Field.status(forgedField),/Unverified/);
   // No integer-minute transition in this five-second scene. Exercise
   // the real shared clock closure and historical reserve owner, not a
   // manually fabricated archive. The pre-existing controlled NPC
   // formation/presence boundary remains the only fixture substitution.
   state.table.healthModel=require('../rules/unified').MODEL;
   const closed=Field.step(state,witness(true));A.equal(closed.ended,true);
   A.equal(state.battle,null);A.equal(state.world.minutes,beforeField);
   A.equal(closed.elapsed.value,'5000000');A.equal(closed.remainingSubMinute.value,'5000000');
   const archive=state.table.tacticalEncounterHistory.at(-1);
   A.equal(archive.source.outcome,'observed-cessation');
   const reload=JSON.parse(JSON.stringify(state));
   A.equal(require('../rules/tactical-actions').clockCarry(reload).value,'5000000');
   for(const [i,p] of people.entries()){
    const current=reload.table.realm.emergentPeople.people[p.id],reserve=Night.replay(reload,current,current.originalEarlyDisciplinePreparation.arcane);
    A.ok(reserve);A.equal(reserve.currentMana,energyBefore[p.actorId]-(i===0?1:0));
   }
   const badArchive=structuredClone(reload),badRow=badArchive.table.tacticalEncounterHistory.at(-1);
   badRow.source.finalCondition.npc_person_1.stamina++;badRow.seal=hash(badRow.source);
   A.throws(()=>require('../rules/tactical-actions').clockCarry(badArchive),/Unverified/);
   console.log('Actual paid original early Arcane forms use native independent human field, one personal cast, refusal, shared closure and archived replay PASS');
  }finally{require.cache[path].exports=real;}
 }

 ix=transferAt(recipient.actorId,third.actorId,[recipient.name,third.name]);A.equal(action(ix).playerNowOwns,false);
 A.equal(Custody.ownedManuscript(t,author.actorId,recipient.actorId,owned.id),null);
 A.equal(Custody.independentStudyGuidance(t,recipient,'arcane_spark','economy',t.world.minutes),null);
 A.equal(JSON.stringify(Custody.independentStudyGuidance(t,recipient,'arcane_spark','economy',acquired,studyProof)),JSON.stringify(studyProof));
 A.equal(Custody.ownedManuscript(t,author.actorId,recipient.actorId,owned.id,acquired).id,owned.id);
 A.equal(Custody.ownedManuscript(t,author.actorId,third.actorId,owned.id).creationSeal,owned.creationSeal);
 ix=transferAt(recipient.actorId,learner,[recipient.name]);before=JSON.stringify(t);
 A.throws(()=>action(ix),/current actual manuscript owner/);A.equal(JSON.stringify(t),before);
 ix=transferAt(third.actorId,learner,[third.name]);A.equal(action(ix).playerNowOwns,true);
 A.equal(Custody.manuscriptStatus(t,{authorId:author.actorId}).ownedManuscripts[0].id,owned.id);
 const badTransfer=structuredClone(t),lastTransfer=current(badTransfer).originalMaterialCustody.rows.at(-1);
 lastTransfer.source.participants[0].originHash='foreign';lastTransfer.seal=hash(lastTransfer.source);
 A.equal(Custody.verify(badTransfer,current(badTransfer)),false);
 const forged=structuredClone(t),forgedRow=current(forged).originalMaterialCustody.rows.find(x=>x.source.kind==='manuscript-write');
 forgedRow.source.witness.details.learnedSourceHash=second.seal;forgedRow.source.witnessHash=hash(forgedRow.source.witness);forgedRow.seal=hash(forgedRow.source);
 A.equal(Custody.verify(forged,current(forged)),false);
 const reload=JSON.parse(JSON.stringify(t));A.equal(Custody.verify(reload,current(reload)),true);
 A.equal(MentorOwned.replayMentor(reload,'arcane_spark','economy',readMinute,guidance,'crossing').transferSeal,guidance.transferSeal);
 A.equal(t.rngState,worldRng);A.equal(t.player.arcane,undefined);
 console.log('Actual paid original NPC learned form, finite reed gift, unique authored physical manuscript, voluntary transfer and historical optional reading guidance (controlled presence/world tick) PASS');
});
