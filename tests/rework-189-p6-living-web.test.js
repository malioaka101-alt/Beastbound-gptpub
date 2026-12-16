'use strict';
// Controlled original action owner + real deterministic Core and source
// verifier. The actual prior full-Gate/Sea actor and world are fixtures.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),
 Crypto=require('node:crypto'),C=require('../rules/core'),E=require('../engine'),
 Build=require('../rules/build'),Law=require('../rules/meridian-shared-original-web'),
 SeaLaw=require('../rules/meridian-shared-original-sea'),R=require('../rules/capability-response');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function owner(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})',{})(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unknown controlled dependency '+k);
  return deps[k];},m,m.exports,structuredClone);return m.exports;
}
function seed(wanted){let n=1;while(C.die({rngState:n})!==wanted)n++;return n;}
function fixture(score=5000){
 const gates=Array.from({length:108},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality:'Sound'})),
  sea={sourceSeal:'a'.repeat(64),completedMinute:700,purity:3,profile:Build.meridianProfile(4,{gatesS:108,seaRings:1})},
  m={stage:4,gates,stability:95,stableQiLimit:sea.profile.qi,flow:sea.profile.flow,recoveryRate:sea.profile.recovery,
   dantianSea:{rings:1,density:3,purity:3,formedAtMinute:685,source:'Controlled original Sea formation fixture'}},
  state={mechanicsVersion:2,world:{minutes:1440,location:'forest'},rngState:seed(20),log:[],
   player:{meridian:m,qi:100,maxQi:sea.profile.qi,stamina:80,conditions:[],attributes:{wis:30,con:30},
    skills:{cultivation:{rank:5},medicine:{rank:5}},capabilityProfile:{grouped:{source:{actorId:'actor_web_test'}}}},
   table:{combatants:{player:{status:'ok',stamina:80,wounds:[0,0,0],ward:null}},
    meridianSeaFormation:{points:5,formedAtMinute:685,attempts:[{formed:true,minute:685,progress:5}]},
    disciplineTraining:{meridian:{history:[{target:'foundation',change:'Stage I Foundation Tempering; controlled'},{target:'awakening',change:'Stage II Meridian Awakening; controlled'}]}},
    powerPhysiology:{meridian:{primaryMapped:12,gateRecords:gates.map(x=>({...x,day:1})),
     transitions:[36,72,108].map(gate=>({gate,day:1,quality:'Sound',source:'Actual controlled original Gate band transition'})),deviationHistory:[]}}}};
 const Web=owner('../rules/meridian-web-capability',{'./core':C,'../engine':E,'./capability-response':{...R,profile:()=>({score})},
  './meridian-shared-original-web':Law,'node:crypto':Crypto,'./meridian-shared-original-sea':SeaLaw,'./build':Build});
 const Intent=owner('../rules/meridian-intent-capability',{'node:crypto':Crypto,'./core':C,'../engine':E,'./meridian-web-capability':Web,
  './capability-response':{...R,profile:()=>({score})},'./meridian-shared-original-advanced':require('../rules/meridian-shared-original-advanced'),
  './meridian-shared-original-sea':SeaLaw,'./build':Build});
 const phenotype={seal:'b'.repeat(64),loci:[{templateId:'iron-reed-tendons',expression:'expressed',structure:'elastic-tendon-weave'},
  {templateId:'facet-sight-membrane',expression:'dormant',structure:null}]};
 const Phys=owner('../rules/meridian-physique-capability',{'node:crypto':Crypto,'../engine':E,'./meridian-web-capability':Web,
  './capability-response':{...R,profile:()=>({score})},'./meridian-shared-original-advanced':require('../rules/meridian-shared-original-advanced'),
  './meridian-shared-original-sea':SeaLaw,'./build':Build,'./character':{candidatePhenotype:()=>phenotype}});
 const early={permanent:s=>{const web=Web.verify(s,sea),intent=Intent.verify(s,web);return {earnedGates:structuredClone(s.player.meridian.gates),earnedSea:sea,earnedWeb:web,earnedIntent:intent,earnedPhysique:Phys.verify(s,web,intent)};}},
  original=owner('../rules/meridian-living-anatomy',{'node:crypto':Crypto,'../engine.js':{day:E.day,clock:E.clock,advance:(s,n)=>{s.world.minutes+=n;}},
   './core':C,'./build':Build,'./meridian-shared-original-web':Law,'./meridian-early-capability':early,
   './meridian-web-capability':Web,'./capability-response':{profile:()=>({score})},'./earned-practice':{award:()=>({})},
   './world':{finalizeTime:()=>{}}});
 const observation='Actual controlled individual circulation route anatomy and physically supported return flow are witnessed here.';
 function witness(origin,details){C.event(state,'story',observation,{origin,actorId:'actor_web_test',location:'forest',...details});return state.log.length-1;}
 function map(id,segments,gates=[1],extra={}){
  const route={name:id,principle:observation,interference:observation,pressureRisk:observation,treatmentPath:observation,
   load:1,segments,gates,dantian:'lower',...extra};
  const index=witness(original.MAP,{routeId:id,subject:'original-individual-meridian-anatomy',seaFormationSeal:sea.sourceSeal,
   candidateRoute:route,noInventedAnatomyOrAutomaticIntegration:true});
  return original.mapRoute(state,{id,...route,witnessIndex:index});
 }
 const net=()=>state.table.powerPhysiology.meridian.advancedNetwork;
 function work(routeId,wanted=20){state.rngState=seed(wanted);return original.work(state,{routeId,minutes:15});}
 function care(routeId,wanted=20,consent=true){
  const injuryHash=net().routes[routeId].injuries.at(-1).seal;
  const index=witness(original.TREAT,{routeId,injuryHash,diagnosis:observation,treatment:observation,actualConsentedOrSelfCare:consent});
  state.rngState=seed(wanted);return original.treat(state,{routeId,witnessIndex:index,minutes:15});
 }
 function integrate(wanted=20){
  const ids=Object.keys(net().routes).sort(),index=witness(original.TRANSITION,{routeIds:ids,seaFormationSeal:sea.sourceSeal,returnFlow:observation,stressResponse:observation,physicalBasis:observation});
  state.rngState=seed(wanted);return original.completeWeb(state,{witnessIndex:index,minutes:30});
 }
 return {state,Web,original,sea,map,work,care,integrate,net,early,witness,observation,Intent,Phys};
}
const seg=(kind,number)=>({kind,number});
test('actual original check corrections distinguish potential and preserve failure without calendar reward',()=>{
 const f=fixture(),ordinary=C.resolvedCheck(15,3,17),failure=C.resolvedCheck(1,0,17);
 A.ok(f.Web.response(0,8,ordinary,9000).next>f.Web.response(0,8,ordinary,1000).next);
 A.equal(f.Web.response(1200,8,failure,9000).next,1200);
 A.equal(f.Web.response(7500,8,ordinary,1000).next,8000);
});
test('witnessed mapping cannot grant formed channels or duplicate actual branches',()=>{
 const f=fixture();f.map('route_a',[seg('extraordinary',1)]);
 A.equal(f.net().routes.route_a.integrity,0);A.equal(f.original.coverage(f.state).integrated.extraordinary,0);
 A.throws(()=>f.map('route_b',[seg('extraordinary',1)]),/conflicting routes/);
 A.throws(()=>f.map('route_c',[seg('major',1)],[1],{dantian:'upper'}),/lower-Dantian/);
 A.equal(Object.keys(f.net().routes).length,1);A.equal(f.state.player.qi,100);
});
test('severe pressure deviation blocks new work, requires genuine consented recovery and retains exact cost',()=>{
 const f=fixture();f.map('route_a',[seg('extraordinary',1)]);
 f.state.player.attributes.wis=10;f.state.player.skills.cultivation.rank=0;
 const failed=f.work('route_a',1);A.equal(failed.check.degree,'severe failure');A.equal(failed.earned,0);
 A.equal(f.state.player.qi,97);A.equal(f.state.player.stamina,78);A.equal(f.state.player.meridian.stability,93);
 A.throws(()=>f.work('route_a'),/clinical recovery/);
 f.state.player.attributes.wis=30;f.state.player.skills.cultivation.rank=5;
 A.throws(()=>f.care('route_a',20,false),/consented/);
 const healed=f.care('route_a');A.equal(healed.clinicalRecovery,true);
 A.equal(healed.unresolvedDeviations,0);A.equal(f.state.player.meridian.stability,95);
 A.equal(f.state.player.stamina,f.state.table.combatants.player.stamina);
 A.equal(f.work('route_a').completed,true);A.equal(f.original.coverage(f.state).integrated.extraordinary,1);
});
test('real disconnected or incomplete routes do not form a Web; healthy connected network does with no free Qi',()=>{
 const disconnected=fixture();disconnected.map('route_a',[seg('extraordinary',1),seg('major',1)],[1]);
 disconnected.map('route_b',[seg('minor',1)],[2]);disconnected.work('route_a');disconnected.work('route_b');
 A.equal(disconnected.original.spanning(disconnected.state).ready,false);
 A.throws(()=>disconnected.integrate(),/connected Gate-to-Gate/);
 const f=fixture();f.map('route_a',[seg('extraordinary',1),seg('major',1)],[1,2]);f.map('route_b',[seg('minor',1)],[2,3]);
 A.equal(f.original.spanning(f.state).ready,false);f.work('route_a');f.work('route_b');
 const before=f.state.player.qi,old=f.state.player.maxQi,out=f.integrate();
 A.equal(out.formed,true);A.equal(f.state.player.meridian.stage,5);A.equal(f.state.player.qi,before-9);
 A.equal(f.state.player.maxQi,old+5);A.equal(f.state.player.meridian.flow,14);A.equal(f.state.player.meridian.recoveryRate,30);
 A.equal(f.original.coverage(f.state).complete,false);const formed=f.Web.verify(f.state,f.sea).formed;
 f.map('route_c',[seg('extraordinary',2)],[2]);f.work('route_c');
 A.deepEqual(f.Web.verify(f.state,f.sea).formed,formed);A.equal(f.state.player.maxQi,old+5);
 A.equal(f.Web.verify(f.state,f.sea).coverage.extraordinary,2);
 const beforeDisconnected=f.Web.verify(f.state,f.sea);
 f.map('route_d',[seg('extraordinary',3)],[108]);f.work('route_d');
 const afterDisconnected=f.Web.verify(f.state,f.sea);
 A.equal(afterDisconnected.coverage.extraordinary,3);A.equal(afterDisconnected.connectedCoverage.extraordinary,2);
 A.deepEqual(afterDisconnected.connectedCoverage,beforeDisconnected.connectedCoverage);
 A.deepEqual(afterDisconnected.connectedRouteIds,['route_a','route_b','route_c']);
 A.equal(afterDisconnected.healthyGateConnections.some(x=>x.a==='route_d'||x.b==='route_d'),false);
 const dry=structuredClone(f.state);dry.player.qi=0;A.deepEqual(f.Web.verify(dry,f.sea),f.Web.verify(f.state,f.sea));
 const forged=structuredClone(f.state),r=forged.table.powerPhysiology.meridian.advancedNetwork.routes.route_a.attempts[0];
 r.source.candidate.qiAfter++;r.seal=hash(r.source);
 A.throws(()=>f.Web.verify(forged,f.sea),/resource or pressure/);
});
test('failed original integration retains the stage, cost and no reserve growth; resealed future network cannot be forged',()=>{
 const f=fixture();f.map('route_a',[seg('extraordinary',1),seg('major',1),seg('minor',1)]);
 f.work('route_a');f.state.player.attributes.wis=10;f.state.player.skills.cultivation.rank=0;
 const qi=f.state.player.qi,max=f.state.player.maxQi,out=f.integrate(1);
 A.equal(out.formed,false);A.equal(f.state.player.meridian.stage,4);A.equal(f.state.player.qi,qi-9);A.equal(f.state.player.maxQi,max);
 const forged=structuredClone(f.state);forged.player.meridian.stage=5;
 A.throws(()=>f.Web.verify(forged,f.sea),/completed network transition/);
});

const Q=require('../rules/typed-quantity'),Gates=require('../rules/meridian-shared-original-gates'),
 q=(k,n)=>Q.make(k,String(n));
function circuitFixture(){
 const f=fixture(),s=f.state;
 f.map('route_a',[seg('extraordinary',1),seg('major',1)],[1,2]);
 f.map('route_b',[seg('minor',1)],[1,2]);
 f.work('route_a');f.work('route_b');f.integrate();
 f.map('route_c',[seg('extraordinary',2)],[1,3]);
 f.map('route_d',[seg('major',2)],[1,3]);
 f.work('route_c');f.work('route_d');
 const primary=[{routeId:'route_a',enterGate:1,exitGate:2},{routeId:'route_b',enterGate:2,exitGate:1}],
  alternate=[{routeId:'route_c',enterGate:1,exitGate:3},{routeId:'route_d',enterGate:3,exitGate:1}],
  D={forActor:()=>undefined,derive:dc=>({dc})},
  health={sync:x=>{x.player.stamina=x.table.combatants.player.stamina;}},
  Delivery=owner('../rules/meridian-physique-delivery',{'node:crypto':Crypto,'./meridian-web-capability':f.Web}),
  qiOwner={attackProfile:x=>{if(!x.table.meridianTechniques?.qi_strike)throw Error('Actual learned contact carrier required');return {techniqueId:'qi_strike',qiCost:3,damage:8,offM:0,nonlethal:true,modifier:0,source:'Controlled actual learned First-Gate contact carrier fixture'};}},
  learning=owner('../rules/meridian-sustained-reinforcement',{'node:crypto':Crypto,'./core':C,
   '../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},
   './world':{finalizeTime:()=>{}},'./typed-quantity':Q,'./meridian-early-capability':f.early,
   './meridian-shared-original-gates':Gates,'./meridian-shared-original-web':Law,
   './meridian-web-capability':f.Web,'./situational-difficulty':D,'./meridian-physique-delivery':Delivery,
   './meridian-qi-strike':qiOwner,'./meridian-shared-original-sea':SeaLaw,'./meridian-shared-original-advanced':require('../rules/meridian-shared-original-advanced'),
   './earned-practice':{award:()=>({noExtraRoll:true})},'./unified':health});
 function study(form,legs,wanted=20){
  const web=f.early.permanent(s).earnedWeb;
  const i=f.witness(form.WITNESS,{techniqueId:form.ID,originalGateStart:1,originalGateEnd:108,
   actualUnassistedOrConsentedInstruction:true,noGuaranteedSuccessOrInstantCirculation:true,
   observedIndividualRoute:f.observation,actualBodyPressureTolerance:f.observation,actualSafetyAndReversibleFailurePlan:f.observation,
   webFormationSeal:web.formed.sourceSeal,webCircuit:legs,
   actualDirectedReturnFlowObservation:f.observation,actualVoluntaryStopObservation:f.observation,
   noAutomaticReroutingInjuryRepairOrSecondTechnique:true});
  s.rngState=seed(wanted);
  return form.practice(s,{witnessIndex:i,minutes:15});
 }
 return {...f,learning,primary,alternate,study,D,health,Delivery,qiOwner};
}
test('separate directed Web and alternate circuit learning: actual one-check cost, route-disjoint history, no free technique or duplicate mastery',()=>{
 const f=circuitFixture(),s=f.state,{web,webAlternate}=f.learning;
 A.equal(web.learned(s),null);A.throws(()=>web.combatProfile(s),/independently earned/);
 A.throws(()=>f.study(webAlternate,f.alternate),/separately learned primary/);
 const wrong=structuredClone(f.primary);wrong[1].exitGate=4;
 A.throws(()=>f.study(web,wrong),/directed circuit/);
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 const before=s.player.qi,fail=f.study(web,f.primary,1);
 A.equal(fail.learned,false);A.equal(s.player.qi,before-10);A.equal(s.player.meridian.stability,93);
 A.equal(web.learned(s),null);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 const old=s.player.qi,stamina=s.player.stamina,start=s.world.minutes;
 A.equal(f.study(web,f.primary).learned,true);A.equal(s.player.qi,old-10);A.equal(s.player.stamina,stamina-1);
 A.equal(web.verifyAt(s,start+15).root.legs.length,2);
 A.throws(()=>web.verifyAt(s,start),/precede/);
 A.equal(web.combatProfile(s).magnitude,3);A.equal(web.combatProfile(s).qiCost,10);
 A.throws(()=>f.study(webAlternate,f.primary),/route-disjoint/);
 A.equal(f.study(webAlternate,f.alternate).learned,true);
 A.ok(web.combatProfile(s).sourceHash!==webAlternate.combatProfile(s).sourceHash);
 A.equal(webAlternate.verifyAt(s,s.world.minutes).root.primaryLessonSeal,web.learned(s).attemptSeal);
 A.equal(f.learning.full.learned(s),null);
 const forged=structuredClone(s),r=forged.table.meridianWebSustainedPractice.attempts[0];
 r.source.webStudy.staminaAfter++;r.seal=hash(r.source);
 A.throws(()=>web.learned(forged),/historical body/);
});
test('actual tactical Web activation, independent opponent hit, focused magnitude-three hold, release and separately paid alternate activation',()=>{
 const f=circuitFixture(),s=f.state,{web,webAlternate}=f.learning;
 f.study(web,f.primary);f.study(webAlternate,f.alternate);
 const Combat=require('../rules/combat');
 s.battle={mode:'tactical-v2',enemyId:'beast:demo'};
 s.player.mana=8;s.player.qi=24;
 const p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8}),
  b=Combat.makeCombatant({name:'Opponent',toughness:10,defense:12,stamina:8,sapience:3});
 b.attackModifier=20;s.table.combatants={player:p,'beast:demo':b};s.player.stamina=p.stamina;
 const Tactical=owner('../rules/tactical-meridian-reinforcement',{'./typed-quantity':Q,'./core':C,
  './combat':Combat,'./unified':f.health,'./meridian-sustained-reinforcement':f.learning,
  './tactical-native-visibility':{preflight:()=>({chosen:false})},
  './situational-difficulty':f.D,'./tactical-cover':{bonus:()=>0}});
 let pos={elapsed:q('elapsed',0)},index=0,archive=null;
 function attempt(form,intent,plan='hold',steps=3){
  const proof=form.verifyAt(s,s.world.minutes),d={verifiedTechniqueId:form.ID,
   currentLearnedTechniqueLineObservation:f.observation,actualLocalTargetAndResistanceObservation:f.observation,
   currentPressureAndBodyToleranceObservation:f.observation,actualCurrentDirectedWebFlowObservation:f.observation,
   noInventedLongRangeOrDamageConversion:true,noAutomaticReroutingInjuryRepairOrSecondTechnique:true,
   webCircuitSourceHash:proof.sourceHash,elapsed:pos.elapsed};
  const result=Tactical.resolve(s,{position:pos,intent,d,index:index+1,extent:1000n,separation:1000n,gap:0n,
   physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p,b,
   ba:{reach:500n,steps,work:q('impact-work',30),transmitted:q('impact-work',30)},decision:{plan,nonlethal:true}});
  archive=Tactical.archivedStep(archive,{source:{intent,witness:{details:d},result}});
  pos=result.position;index++;return result;
 }
 const activated=attempt(web,'reinforce_activate');
 A.equal(s.player.qi,14);A.equal(p.stamina,7);A.equal(activated.maintainedMeridian.genuinelyPreventedSteps,0);
 A.ok(p.candidateMeridianReinforcement);
 A.throws(()=>attempt(webAlternate,'reinforce_hold'),/Previously maintained/);
 s.rngState=seed(18);
 const held=attempt(web,'reinforce_hold','attack');
 A.equal(held.maintainedMeridian.genuinelyPreventedSteps,3);A.deepEqual(p.wounds,[0,0,0]);
 A.equal(s.player.qi,14);A.equal(p.stamina,6);
 const released=attempt(web,'reinforce_release');A.equal(released.maintainedMeridian.afterState,null);
 A.equal(p.candidateMeridianReinforcement,undefined);A.equal(s.player.qi,14);
 const alt=attempt(webAlternate,'reinforce_activate');
 A.equal(s.player.qi,4);A.equal(alt.maintainedMeridian.techniqueId,webAlternate.ID);
 A.equal(s.player.mana,8);
 // A last effort still pays Stamina even when independent contact occurs;
 // cannot sustain concentration on a zero-Stamina body or go negative.
 p.stamina=1;s.player.stamina=1;s.rngState=seed(18);
 const exhausted=attempt(webAlternate,'reinforce_hold','attack');
 A.equal(p.stamina,0);A.equal(exhausted.maintainedMeridian.afterState,null);
 A.equal(archive,null);
});

function intentFixture(){
 const f=circuitFixture(),s=f.state,law=require('../rules/meridian-shared-original-advanced');
 const original=owner('../rules/meridian-living-intent',{'node:crypto':Crypto,'./core':C,
  '../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},'./build':Build,
  './meridian-living-anatomy':f.original,'./meridian-early-capability':f.early,
  './meridian-intent-capability':f.Intent,'./meridian-web-capability':f.Web,
  './meridian-shared-original-advanced':law,'./capability-response':{profile:()=>({score:5000})},
  './earned-practice':{award:()=>({noExtraRoll:true})},'./world':{finalizeTime:()=>{}}});
 const intentId='guard_return',routeId='route_a',obs=f.observation;
 const form={name:'Guard return',movement:obs,principle:obs,automaticSignal:obs,limit:obs,interference:obs};
 function map(route=routeId){
  const w=f.witness(original.OBSERVE,{intentId,routeId:route,webFormationSeal:f.early.permanent(s).earnedWeb.formed.sourceSeal,
   intentForm:form,observedResponse:obs,trainingOrigin:obs,noAutomaticMindDamageOrTechnique:true});
  return original.map(s,{id:intentId,routeId:route,...form,witnessIndex:w});
 }
 function attempt(kind,wanted=20,stop=true){
  const f0=f.net().intentForms[intentId],d={intentId,routeId:f0.source.routeId,formSeal:f0.seal,noAutomaticMindDamageOrTechnique:true,
   bodilyFeedback:obs,voluntaryAction:obs,responseWithoutPrompt:obs,controllableStop:obs,pressureCountertest:obs,
   noUnboundedAutomaticAction:stop};
  const w=f.witness(kind==='practice'?original.PRACTICE:original.EMBODY,d);s.rngState=seed(wanted);
  return original[kind](s,{id:intentId,witnessIndex:w,minutes:kind==='practice'?15:30});
 }
 return {...f,intent:original,mapIntent:map,attempt,intentId};
}
test('Living Intent maps only connected actual anatomy, then earns potential-sensitive practice before embodiment',()=>{
 const f=intentFixture(),s=f.state;
 f.map('route_isolated',[seg('minor',2)],[108]);f.work('route_isolated');
 A.throws(()=>f.mapIntent('route_isolated'),/healthy connected/);
 A.equal(f.mapIntent().mapped,true);
 A.equal(f.net().intentForms[f.intentId].points,0);
 A.throws(()=>f.attempt('embody'),/earned successful/);
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 const qi=s.player.qi,st=s.player.stamina,bad=f.attempt('practice',1);
 A.equal(bad.earned,0);A.equal(bad.stabilityLost,2);A.equal(s.player.qi,qi-3);A.equal(s.player.stamina,st-2);
 A.equal(s.player.stamina,s.table.combatants.player.stamina);
 A.equal(s.player.meridian.stage,5);A.equal(s.player.meridian.stability,93);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 const success=f.attempt('practice');A.ok(success.earned>3);A.equal(s.player.meridian.stage,5);
 f.attempt('practice');A.equal(f.net().intentForms[f.intentId].points,6);
 A.throws(()=>f.attempt('embody',20,false),/interruption/);
 const old=s.player.maxQi,before=s.player.qi,at=s.world.minutes;
 const roll=f.attempt('embody');A.equal(roll.formed,true);A.equal(s.player.meridian.stage,6);
 A.equal(s.player.maxQi,old+10);A.equal(s.player.qi,before-7);
 A.equal(s.player.meridian.flow,16);A.equal(s.player.meridian.recoveryRate,35);A.equal(s.player.meridian.intentDepth,1);
 const result=f.early.permanent(s).earnedIntent.formed;
 A.equal(result.completedMinute,at+30);A.equal(result.noAutomaticCombatAction,true);
 A.equal(result.voluntaryStopEstablished,true);
 A.equal(f.intent.status(s).embodied,true);
 const dry=structuredClone(s);dry.player.qi=0;A.deepEqual(f.early.permanent(dry).earnedIntent,f.early.permanent(s).earnedIntent);
 const altered=structuredClone(s),r=altered.table.powerPhysiology.meridian.advancedNetwork.intentTests[0];
 r.source.candidate.qiAfter++;r.seal=hash(r.source);
 A.throws(()=>f.early.permanent(altered),/resource or pressure/);
});
test('failed embodiment pays actual cost, does not advance, and previously learned Web forms persist after successful Stage VI',()=>{
 const f=intentFixture(),s=f.state;
 f.study(f.learning.web,f.primary);
 f.study(f.learning.webAlternate,f.alternate);
 const prior=f.learning.web.combatProfile(s),alt=f.learning.webAlternate.combatProfile(s);
 f.mapIntent();f.attempt('practice');f.attempt('practice');
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 const qi=s.player.qi,max=s.player.maxQi,bad=f.attempt('embody',1);
 A.equal(bad.formed,false);A.equal(s.player.meridian.stage,5);A.equal(s.player.qi,qi-7);A.equal(s.player.maxQi,max);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 A.equal(f.attempt('embody').formed,true);A.equal(s.player.meridian.stage,6);
 A.equal(f.learning.web.combatProfile(s).sourceHash,prior.sourceHash);
 A.equal(f.learning.webAlternate.combatProfile(s).sourceHash,alt.sourceHash);
 A.equal(f.learning.web.combatProfile(s).qiCost,10);A.equal(f.learning.web.combatProfile(s).originalQiFlow,16);
 const forged=structuredClone(s),net=forged.table.powerPhysiology.meridian.advancedNetwork;
 net.intentTests.pop();A.throws(()=>f.early.permanent(forged),/lacks actual embodiment/);
});

function guardResponseFixture(){
 const f=intentFixture(),s=f.state;
 f.study(f.learning.web,f.primary);f.study(f.learning.webAlternate,f.alternate);
 f.mapIntent();f.attempt('practice');f.attempt('practice');f.attempt('embody');
 const Response=owner('../rules/meridian-intent-response',{'node:crypto':Crypto,'./core':C,
  '../engine':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},
  './meridian-web-capability':f.Web,'./meridian-shared-original-advanced':require('../rules/meridian-shared-original-advanced'),
  './typed-quantity':Q,'./meridian-early-capability':f.early,'./meridian-sustained-reinforcement':f.learning,
  './earned-practice':{award:()=>({noExtraRoll:true})},'./world':{finalizeTime:()=>{}}});
 const web=f.learning.web,obs=f.observation;
 function studyResponse(wanted=20){
  const x=Response.root(s,web.ID,s.world.minutes),w=f.witness(Response.WITNESS,{intentResponseRootHash:hash(x),
   techniqueId:web.ID,intentId:x.intentId,actualObservedSignal:obs,actualControlledActivation:obs,
   actualInterruptionAndStop:obs,actualPressureFeedback:obs,actualUnassistedOrConsentedInstruction:true,noExtraActionOrFreeEnergy:true});
  s.rngState=seed(wanted);return Response.practice(s,{techniqueId:web.ID,witnessIndex:w,minutes:15});
 }
 function cue(overrides={}){
  const p=Response.verifyAt(s,web.ID,s.world.minutes);
  return {origin:Response.CUE,lessonSeal:p.lessonSeal,rootHash:p.rootHash,intentId:p.root.intentId,techniqueId:web.ID,
   signal:p.root.signal,authorisedOneActivationAndFallback:true,noHiddenIntentOrExtraAction:true,visibleMatchingCue:true,
   interrupted:false,currentCueAndInterferenceObservation:obs,lead:q('elapsed',1000000),...overrides};
 }
 return {...f,Response,web,studyResponse,cue};
}
test('actual separately learned embodied guard expression binds one real route and learned technique, with cost, failure and chronology',()=>{
 const f=guardResponseFixture(),s=f.state,R=f.Response;
 A.throws(()=>R.verifyAt(s,f.web.ID,s.world.minutes),/independent learned response/);
 A.throws(()=>R.root(s,f.learning.webAlternate.ID,s.world.minutes),/embodied route/);
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 let qi=s.player.qi,sta=s.player.stamina;
 const bad=f.studyResponse(1);A.equal(bad.learned,false);A.equal(bad.stabilityLost,2);
 A.equal(s.player.qi,qi-10);A.equal(s.player.stamina,sta-2);
 A.deepEqual(R.rows(s),{});
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 qi=s.player.qi;const before=s.world.minutes,expected={rngState:seed(20)};C.die(expected);
 A.equal(f.studyResponse().learned,true);A.equal(s.player.qi,qi-10);A.equal(s.rngState,expected.rngState);
 A.throws(()=>R.verifyAt(s,f.web.ID,before),/independent learned response/);
 const proof=R.verifyAt(s,f.web.ID,s.world.minutes);A.equal(proof.learnedMinute,before+15);
 A.equal(proof.root.routeId,'route_a');
 const forged=structuredClone(s),rec=forged.table.meridianIntentGuardPractice.attempts[0];
 rec.source.candidate.qiAfter++;rec.seal=hash(rec.source);
 A.throws(()=>R.rows(forged),/resource or pressure/);
});
test('embodied cue timing gives no early protection for hidden, interrupted, late, distant or unsupported native contact',()=>{
 const f=guardResponseFixture();f.studyResponse();const R=f.Response,p=R.verifyAt(f.state,f.web.ID,f.state.world.minutes);
 const plan={plan:'strike',reached:true},w=f.cue();
 A.equal(R.evaluate(w,p,plan).early,true);
 A.equal(R.evaluate(f.cue({lead:q('elapsed',999999)}),p,plan).early,false);
 A.equal(R.evaluate(f.cue({visibleMatchingCue:false,lead:q('elapsed',0)}),p,plan).early,false);
 A.equal(R.evaluate(f.cue({interrupted:true}),p,plan).early,false);
 A.equal(R.evaluate(w,p,{plan:'approach',reached:false}).early,false);
 A.equal(R.evaluate(w,p,{...plan,native:true}).early,false);
 A.throws(()=>R.evaluate(f.cue({lead:q('elapsed',4000001)}),p,plan),/outside/);
 A.throws(()=>R.evaluate(f.cue({signal:'made-up cue'}),p,plan),/preauthorised/);
});
test('actual tactical embodied guard uses original contact and ten Qi, not an extra action, and archives exact timing',()=>{
 const f=guardResponseFixture(),s=f.state,R=f.Response,web=f.web;
 f.studyResponse();
 const Combat=require('../rules/combat');
 s.battle={mode:'tactical-v2',enemyId:'beast:demo'};s.player.qi=20;s.player.mana=8;
 const p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8}),
  b=Combat.makeCombatant({name:'Opponent',toughness:10,defense:12,stamina:8,sapience:3});
 b.attackModifier=20;s.table.combatants={player:p,'beast:demo':b};s.player.stamina=p.stamina;
 const Tactical=owner('../rules/tactical-meridian-reinforcement',{'./typed-quantity':Q,'./core':C,
  './combat':Combat,'./unified':f.health,'./meridian-sustained-reinforcement':f.learning,
  './meridian-intent-response':R,'./tactical-native-visibility':{preflight:()=>({chosen:false})},
  './situational-difficulty':f.D,'./tactical-cover':{bonus:()=>0}});
 function action(x,overrides={}){
  const pp=x.table.combatants.player,bb=x.table.combatants['beast:demo'],elapsed=q('elapsed',0),
   d={verifiedTechniqueId:web.ID,currentLearnedTechniqueLineObservation:f.observation,
   actualLocalTargetAndResistanceObservation:f.observation,currentPressureAndBodyToleranceObservation:f.observation,
   actualCurrentDirectedWebFlowObservation:f.observation,noInventedLongRangeOrDamageConversion:true,
   noAutomaticReroutingInjuryRepairOrSecondTechnique:true,webCircuitSourceHash:web.verifyAt(x,x.world.minutes).sourceHash,
   elapsed,intentGuardResponse:f.cue(overrides)};
  x.rngState=seed(18);
  const result=Tactical.resolve(x,{position:{elapsed},intent:'reinforce_activate',d,index:1,extent:1000n,separation:1000n,gap:0n,
   physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p:pp,b:bb,
   ba:{reach:500n,steps:3,work:q('impact-work',30),transmitted:q('impact-work',30)},decision:{plan:'attack',nonlethal:true}});
  return {source:{intent:'reinforce_activate',witness:{details:d},result}};
 }
 const late=structuredClone(s),before=s.world.minutes,expected={rngState:seed(18)};C.die(expected);
 const row=action(s),m=row.source.result.maintainedMeridian;
 A.equal(m.intentResponse.early,true);A.equal(m.genuinelyPreventedSteps,3);
 A.equal(s.player.qi,10);A.equal(s.player.mana,8);A.equal(p.stamina,7);A.deepEqual(p.wounds,[0,0,0]);
 A.equal(s.rngState,expected.rngState);A.equal(Q.validate(row.source.result.position.elapsed),4000000n);
 A.deepEqual(R.verifyArchived(s,row,before),m.intentResponse);
 A.ok(Tactical.archivedStep(null,row));
 const forged=structuredClone(row);forged.source.result.maintainedMeridian.intentResponse.early=false;
 A.throws(()=>R.verifyArchived(s,forged,before),/archived cue timing/);
 const missed=action(late,{interrupted:true}),mm=missed.source.result.maintainedMeridian;
 A.equal(mm.intentResponse.early,false);A.equal(mm.genuinelyPreventedSteps,0);
 A.equal(late.player.qi,10);A.equal(mm.afterState,null);
 A.ok(late.table.combatants.player.wounds.some(x=>x>0));
});

function physiqueFixture(){
 const f=guardResponseFixture(),s=f.state,law=require('../rules/meridian-shared-original-advanced');
 f.studyResponse();
 // Controlled reserve fixture, not a reward from forming Stage VI.
 s.player.qi=100;
 const ownerPhys=owner('../rules/meridian-physique-integration',{'node:crypto':Crypto,'./core':C,
  '../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},'./build':Build,
  './meridian-living-anatomy':f.original,'./meridian-living-intent':f.intent,'./meridian-early-capability':f.early,
  './meridian-physique-capability':f.Phys,'./meridian-web-capability':f.Web,
  './meridian-shared-original-advanced':law,'./capability-response':{profile:()=>({score:5000})},
  './earned-practice':{award:()=>({noExtraRoll:true})},'./world':{finalizeTime:()=>{}},'./meridian-sustained-reinforcement':f.learning});
 const obs=f.observation,defaultId='tissue_arm';
 function register(anatomySource={kind:'ordinary',tissueKey:'muscle:left-arm'},id=defaultId,routeId='route_a'){
  const tissueInterface={tissue:'Existing examined tissue',existingAnatomy:obs,organResponse:obs,adaptationMethod:obs,
   metabolicCost:obs,injuryRisk:obs,limit:obs};
  const intent=f.early.permanent(s).earnedIntent.formed,
   w=f.witness(ownerPhys.OBSERVE,{interfaceId:id,routeId,intentId:f.intentId,intentFormationSeal:intent.sourceSeal,
    tissueInterface,anatomySource,examination:obs,tissueResponse:obs,
    actualExistingTissueAndRouteCompatibility:true,noNewTraitOrganOrExternalConduit:true});
  return ownerPhys.register(s,{id,routeId,intentId:f.intentId,...tissueInterface,witnessIndex:w});
 }
 function attempt(kind,wanted=20,valid=true,id=defaultId){
  const x=f.net().tissueInterfaces[id],w=f.witness(kind==='work'?ownerPhys.PRACTICE:ownerPhys.EMBODY,
   {interfaceId:id,routeId:x.source.routeId,interfaceSeal:x.seal,noNewTraitOrganOrExternalConduit:true,
   adaptation:obs,welfareCountertest:obs,crossBodyResponse:obs,materialCost:obs,failureBoundary:obs,
   actualSustainedWholeBodyReturnFlow:valid});
  s.rngState=seed(wanted);return ownerPhys[kind](s,{id,witnessIndex:w,minutes:kind==='work'?15:30});
 }
 return {...f,ownerPhys,register,attemptTissue:attempt,defaultId};
}
test('tissue mapping uses actual embodied route and unique ordinary or expressed congenital structure, not invented or dormant organ',()=>{
 const f=physiqueFixture(),s=f.state;
 A.throws(()=>f.register({kind:'ordinary',tissueKey:'organ:dragon-core'}),/bounded ordinary/);
 A.throws(()=>f.register({kind:'congenital',templateId:'facet-sight-membrane'}),/actually expressed/);
 A.throws(()=>f.register({kind:'ordinary',tissueKey:'organ:heart'},'wrong_route','route_b'),/intent-integrated/);
 const qi=s.player.qi;
 A.equal(f.register().registered,true);
 A.throws(()=>f.register({kind:'ordinary',tissueKey:'muscle:left-arm'},'duplicate_arm'),/duplicate tissue/);
 A.equal(f.register({kind:'congenital',templateId:'iron-reed-tendons'},'iron_tissue').registered,true);
 const x=f.net().tissueInterfaces.iron_tissue;
 A.equal(x.source.candidateRoot.anatomy.structure,'elastic-tendon-weave');
 A.equal(x.source.candidateRoot.anatomy.noNewTraitOrConduit,true);
 A.equal(x.points,0);A.equal(s.player.qi,qi);A.equal(s.player.meridian.stage,6);
});
test('Stage VII paid tissue corrections use Constitution, actual RNG, welfare and separate formation; no free Qi or ability',()=>{
 const f=physiqueFixture(),s=f.state;f.register();
 A.throws(()=>f.attemptTissue('finish'),/not completed/);
 s.player.attributes.con=10;s.player.skills.cultivation.rank=0;
 const qi=s.player.qi,sta=s.player.stamina,bad=f.attemptTissue('work',1);
 A.equal(bad.earned,0);A.equal(bad.stabilityLoss,2);A.equal(s.player.qi,qi-4);A.equal(s.player.stamina,sta-3);
 A.equal(s.player.meridian.stability,93);
 s.player.attributes.con=30;s.player.skills.cultivation.rank=5;
 const success=f.attemptTissue('work');A.ok(success.earned>3);A.equal(success.check.modifier,22);
 f.attemptTissue('work');A.equal(f.net().tissueInterfaces[f.defaultId].points,6);
 A.throws(()=>f.attemptTissue('finish',20,false),/return-flow/);
 s.player.attributes.con=10;s.player.skills.cultivation.rank=0;
 const old=s.player.maxQi,before=s.player.qi,failed=f.attemptTissue('finish',1);
 A.equal(failed.formed,false);A.equal(s.player.qi,before-9);A.equal(s.player.maxQi,old);A.equal(s.player.meridian.stage,6);
 s.player.attributes.con=30;s.player.skills.cultivation.rank=5;
 const now=s.player.qi,st=s.player.stamina,minute=s.world.minutes,expected={rngState:seed(20)};C.die(expected);
 A.equal(f.attemptTissue('finish').formed,true);A.equal(s.rngState,expected.rngState);
 A.equal(s.player.meridian.stage,7);A.equal(s.player.maxQi,old+60);A.equal(s.player.qi,now-9);
 A.equal(s.player.stamina,st-4);A.equal(s.table.combatants.player.stamina,s.player.stamina);
 A.equal(s.player.meridian.flow,20);A.equal(s.player.meridian.recoveryRate,45);
 const formed=f.early.permanent(s).earnedPhysique.formed;
 A.equal(formed.completedMinute,minute+30);A.equal(formed.noAutomaticTissueTechnique,true);
 A.equal(formed.profile.reinforcement.magnitude,4);A.equal(formed.profile.reinforcement.cost,15);
 A.equal(formed.profile.burst.magnitude,5);A.equal(formed.profile.burst.cost,30);
 A.equal(f.ownerPhys.status(s).integrated,true);
 const web=f.learning.web.combatProfile(s);
 A.equal(web.magnitude,3);A.equal(web.qiCost,10);A.equal(web.originalQiFlow,20);
 A.equal(f.Response.verifyAt(s,f.web.ID,s.world.minutes).root.routeId,'route_a');
 const dry=structuredClone(s);dry.player.qi=0;A.deepEqual(f.early.permanent(dry).earnedPhysique,f.early.permanent(s).earnedPhysique);
 const forged=structuredClone(s),rec=forged.table.powerPhysiology.meridian.advancedNetwork.tissueTests.at(-1);
 rec.source.candidate.qiAfter++;rec.seal=hash(rec.source);
 A.throws(()=>f.early.permanent(forged),/resource or pressure/);
});

function deliveryFixture(anatomy={kind:'ordinary',tissueKey:'muscle:left-arm'}){
 const f=physiqueFixture(),s=f.state;
 f.register(anatomy);f.attemptTissue('work');f.attemptTissue('work');f.attemptTissue('finish');
 s.player.qi=100;s.player.stamina=50;s.table.combatants.player.stamina=50;
 // Earlier carrier and Sea formation are controlled foundations; the
 // actual prior Sea burst learning is resolved by the original owner.
 s.table.meridianTechniques={qi_strike:{techniqueId:'qi_strike',route:'independent',learnedAtMinute:500}};
 s.table.meridianSeaFormation.candidateAttempts=[{seal:f.sea.sourceSeal,source:{formedSea:{rings:1},finished:f.sea.completedMinute}}];
 s.table.powerPhysiology.meridian.foundationQuality='Sound';
 const obs=f.observation;
 function deliveryLine(root){
  return {tissueDeliveryRootHash:hash(root),tissueInterfaceSeal:root.interfaceSeal,
   actualDeliveredTissueKey:root.tissueKey,actualLocalDeliveryAndReturnFlowObservation:obs,
   actualLocalPressureAndToleranceObservation:obs,noAutomaticWholeBodyProtectionOrNewTrait:true,
   actualContactCarrierRegion:root.region,actualIntegratedContactCarrierObservation:obs,
   actualContactRegionObservation:obs,observedIncomingContactRegion:root.region,
   ...(root.advanced?{advancedFormationSeal:root.advanced.constitutionFormationSeal??root.advanced.domainFormationSeal,
    priorIntegratedLessonSeal:root.advanced.priorLessonSeal,actualAdvancedDeliveryAndLimitingObservation:obs,
    noExternalFieldOrAutomaticTransformation:true}:{})};
 }
 function study(form,wanted=20,legs=f.primary){
  const active=form.activeSource(s,legs),root=active.webRoot??active.burstRoot,d=root.tissueDelivery;
  const w=f.witness(form.WITNESS,{techniqueId:form.ID,originalGateStart:1,originalGateEnd:108,
   actualUnassistedOrConsentedInstruction:true,noGuaranteedSuccessOrInstantCirculation:true,
   observedIndividualRoute:obs,actualBodyPressureTolerance:obs,actualSafetyAndReversibleFailurePlan:obs,
   ...(active.webRoot?{webFormationSeal:root.webFormationSeal,webCircuit:legs,actualDirectedReturnFlowObservation:obs,
    actualVoluntaryStopObservation:obs,noAutomaticReroutingInjuryRepairOrSecondTechnique:true}:
    {seaFormationSeal:root.seaFormationSeal,carrierLessonHash:root.carrierLessonHash,actualContainedReleaseObservation:obs,
     noProjectionOrSecondTechnique:true}),...(d?deliveryLine(d):{})});
  s.rngState=seed(wanted);return form.practice(s,{witnessIndex:w,minutes:15});
 }
 return {...f,studyDelivery:study,deliveryLine};
}
test('independent Stage VII tissue reinforcement and burst require real integrated local anatomy and separate paid mastery',()=>{
 const f=deliveryFixture(),s=f.state,{physique,physiqueBurst,burst}=f.learning;
 A.equal(physique.learned(s),null);A.equal(physiqueBurst.learned(s),null);
 A.throws(()=>physique.combatProfile(s),/independently earned/);
 A.throws(()=>physiqueBurst.activeSource(s),/separately learned prior/);
 A.throws(()=>f.studyDelivery(physique,20,f.alternate),/original learned delivery circuit/);
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 let qi=s.player.qi,sta=s.player.stamina;
 const bad=f.studyDelivery(physique,1);A.equal(bad.learned,false);A.equal(bad.stabilityLoss,2);
 A.equal(s.player.qi,qi-15);A.equal(s.player.stamina,sta-1);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 qi=s.player.qi;let now=s.world.minutes;
 A.equal(f.studyDelivery(physique).learned,true);A.equal(s.player.qi,qi-15);
 A.throws(()=>physique.verifyAt(s,now),/must precede/);
 A.equal(physique.combatProfile(s).magnitude,4);A.equal(physique.combatProfile(s).qiCost,15);
 A.equal(f.studyDelivery(burst).learned,true);
 qi=s.player.qi;now=s.world.minutes;
 const expected={rngState:seed(20)};C.die(expected);
 A.equal(f.studyDelivery(physiqueBurst).learned,true);A.equal(s.rngState,expected.rngState);
 A.equal(s.player.qi,qi-30);A.equal(physiqueBurst.verifyAt(s,s.world.minutes).root.tissueDelivery.region,'left-arm');
 A.throws(()=>physiqueBurst.verifyAt(s,now),/must precede/);
 s.player.qi=50;
 A.equal(physiqueBurst.combatProfile(s).magnitude,5);A.equal(physiqueBurst.combatProfile(s).qiCost,30);
 A.equal(burst.combatProfile(s).magnitude,3);A.equal(f.learning.web.combatProfile(s).magnitude,3);
 A.deepEqual(f.ownerPhys.status(s).learnedTissueTechniques,[physique.ID,physiqueBurst.ID]);
 const forged=structuredClone(s),rec=forged.table.meridianPhysiqueBurstPractice.attempts[0];
 rec.source.burstStudy.staminaAfter++;rec.seal=hash(rec.source);
 A.throws(()=>physiqueBurst.learned(forged),/study source differs/);
 const organ=deliveryFixture({kind:'ordinary',tissueKey:'organ:heart'});
 A.throws(()=>organ.learning.physique.activeSource(organ.state,organ.primary),/contact-supporting/);
});
function exerciseTissueDefence(f,form,price,magnitude){
 const s=f.state;
 const Combat=require('../rules/combat');
 s.battle={mode:'tactical-v2',enemyId:'beast:demo'};s.player.qi=40;s.player.mana=8;
 const p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8}),
  b=Combat.makeCombatant({name:'Opponent',toughness:10,defense:12,stamina:8,sapience:3});
 b.attackModifier=20;s.table.combatants={player:p,'beast:demo':b};s.player.stamina=p.stamina;
 const Tactical=owner('../rules/tactical-meridian-reinforcement',{'./typed-quantity':Q,'./core':C,
  './combat':Combat,'./unified':f.health,'./meridian-sustained-reinforcement':f.learning,
  './meridian-physique-delivery':f.Delivery,'./tactical-native-visibility':{preflight:()=>({chosen:false})},
  './situational-difficulty':f.D,'./tactical-cover':{bonus:()=>0}});
 function action(x,pos,intent,region,plan){
  const proof=form.verifyAt(x,x.world.minutes),
   d={verifiedTechniqueId:form.ID,currentLearnedTechniqueLineObservation:f.observation,
   actualLocalTargetAndResistanceObservation:f.observation,currentPressureAndBodyToleranceObservation:f.observation,
   actualCurrentDirectedWebFlowObservation:f.observation,noInventedLongRangeOrDamageConversion:true,
   noAutomaticReroutingInjuryRepairOrSecondTechnique:true,webCircuitSourceHash:proof.sourceHash,elapsed:pos.elapsed,
   ...f.deliveryLine(proof.root.tissueDelivery),observedIncomingContactRegion:region};
  x.rngState=seed(18);
  const result=Tactical.resolve(x,{position:pos,intent,d,index:(pos.steps||0)+1,extent:1000n,separation:1000n,gap:0n,
   physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},
   p:x.table.combatants.player,b:x.table.combatants['beast:demo'],
   ba:{reach:500n,steps:magnitude,work:q('impact-work',30),transmitted:q('impact-work',30)},decision:{plan,nonlethal:true}});
  return {source:{intent,witness:{details:d},result}};
 }
 const first=action(s,{elapsed:q('elapsed',0)},'reinforce_activate',null,'hold'),pos=first.source.result.position;
 A.equal(first.source.result.maintainedMeridian.genuinelyPreventedSteps,0);A.equal(s.player.qi,40-price);
 const unmatched=structuredClone(s);
 let archive=Tactical.archivedStep(null,first);
 const matched=action(s,pos,'reinforce_hold','left-arm','attack'),m=matched.source.result.maintainedMeridian;
 A.equal(m.genuinelyPreventedSteps,magnitude);A.deepEqual(p.wounds,[0,0,0]);A.equal(s.player.qi,40-price);
 archive=Tactical.archivedStep(archive,matched);A.ok(archive);
 const miss=action(unmatched,pos,'reinforce_hold','trunk','attack'),mm=miss.source.result.maintainedMeridian;
 A.equal(mm.tissueDelivery.matched,false);A.equal(mm.genuinelyPreventedSteps,0);A.equal(mm.afterState,null);
 A.ok(unmatched.table.combatants.player.wounds.some(v=>v>0));
 const release=action(s,matched.source.result.position,'reinforce_release',null,'hold');
 A.equal(Tactical.archivedStep(archive,release),null);A.equal(s.player.qi,40-price);
 A.equal(Q.validate(release.source.result.position.elapsed),12000000n);
}
test('Stage VII maintained local defence protects only actual matched independent contact; activation and unmatched contact remain exposed',()=>{
 const f=deliveryFixture(),form=f.learning.physique;f.studyDelivery(form);exerciseTissueDefence(f,form,15,4);
});
function exerciseTissueBurst(f,form,price,magnitude,intent){
 const s=f.state;
 const Combat=owner('../rules/combat',{'./core':C,'./world':{},
  './personal-aspect':{defensiveEffect:()=>({defense:0,toughness:0})},'./independent-original-pair-methods':{defensiveEffect:()=>({defense:0,toughness:0})}});
 const calls=[],combat={...Combat,attack:(x,args)=>{calls.push(args);return Combat.attack(x,args);}};
 const B=owner('../rules/meridian-sea-burst',{'./meridian-sustained-reinforcement':f.learning,'./typed-quantity':Q,
  'node:crypto':Crypto,'./meridian-qi-strike':f.qiOwner,'./meridian-early-capability':f.early,'./meridian-physique-delivery':f.Delivery});
 const Super=owner('../rules/tactical-supernatural',{'./typed-quantity':Q,'./core':C,'./combat':combat,'./unified':f.health,
  './meridian-sea-burst':B,'./tactical-native-visibility':{preflight:()=>({chosen:false})},
  './situational-difficulty':f.D,'./tactical-cover':{bonus:()=>0,interceptContact:()=>null}});
 s.battle={mode:'tactical-v2',enemyId:'beast:demo'};s.player.qi=price+15;s.player.mana=8;
 const p=Combat.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8}),
  b=Combat.makeCombatant({name:'Opponent',toughness:10,defense:12,stamina:8,durM:5,sapience:3});
 s.table.combatants={player:p,'beast:demo':b};s.player.stamina=p.stamina;
 const proof=form.verifyAt(s,s.world.minutes),obs=f.observation,elapsed=q('elapsed',0),
  d={verifiedTechniqueId:form.ID,currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,
  currentSeaPressureAndReleaseObservation:obs,clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,
  noProjectionOrSecondTechnique:true,seaFormationSeal:proof.root.seaFormationSeal,carrierLessonHash:proof.root.carrierLessonHash,
  elapsed,separation:q('distance',1200),playerForwardExtent:q('distance',500),beastForwardExtent:q('distance',500),
  ...f.deliveryLine(proof.root.tissueDelivery)};
 const args={position:{elapsed},intent,d,index:1,extent:1000n,separation:1200n,gap:200n,
  physical:{modelledBaseline:{speed:q('speed',500),acceleration:q('acceleration',250)}},p,b,
  ba:{reach:500n,steps:1,work:q('impact-work',15),transmitted:q('impact-work',10)},decision:{plan:'hold',nonlethal:true}};
 const Adapter=intent==='constitution_burst'?B.constitution:B.physique,profile=Adapter.attackProfile(s);
 A.throws(()=>Adapter.pulse(s,{ability:profile,elapsed,witness:{...d,actualContactCarrierRegion:'right-arm'},gap:200n}),/carrier source/);
 A.throws(()=>Adapter.pulse(s,{ability:profile,elapsed,witness:d,gap:501n}),/supported release/);
 s.rngState=seed(14);const expected={rngState:s.rngState};C.die(expected);
 const result=Super.resolve(s,args);
 A.equal(calls.length,1);A.equal(calls[0].damage,8);A.equal(calls[0].offM,magnitude);
 A.equal(s.rngState,expected.rngState);A.equal(s.player.qi,15);A.equal(s.player.mana,8);
 A.equal(result.learnedTechnique.resourceSpent,price);A.equal(result.learnedTechnique.originalOffensiveMagnitude,magnitude);
 A.equal(result.learnedTechnique.hit,true);A.equal(result.meridianActiveCirculation,undefined);
 const row={source:{intent,witness:{details:d},result}};
 A.equal(Q.validate(result.position.elapsed),4000000n);
 A.equal(Adapter.verifyArchived(s,row,price+15,s.world.minutes),true);
 const forged=structuredClone(row);forged.source.result.seaBurstPulse.source.root.tissueDelivery.region='right-arm';
 forged.source.result.seaBurstPulse.seal=hash(forged.source.result.seaBurstPulse.source);
 A.throws(()=>Adapter.verifyArchived(s,forged,price+15,s.world.minutes),/personally earned/);
}
test('actual Stage VII one-contact burst pays 30 Qi through original Combat.attack and verifies historical integrated tissue',()=>{
 const f=deliveryFixture(),form=f.learning.physiqueBurst;f.studyDelivery(f.learning.burst);f.studyDelivery(form);exerciseTissueBurst(f,form,30,5,'physique_burst');
});

function domainFixture(){
 const f=deliveryFixture(),s=f.state,obs=f.observation,law=require('../rules/meridian-shared-original-advanced'),
  places={location:(x,id=x.world.location)=>({forest:{id:'forest',biome:'forest',regionId:'woodlands'},ridge:{id:'ridge',biome:'mountain',regionId:'highlands'}}[id]??null)},
  character={candidatePhenotype:x=>({seal:'c'.repeat(64),loci:[],restricted:x.player.fixtureRestricted===true})},
  congenital={externalConduit:p=>({allowed:!p.restricted})},
  cap=owner('../rules/meridian-domain-capability',{'node:crypto':Crypto,'./meridian-web-capability':f.Web,
   './capability-response':{...R,profile:()=>({score:5000})},'./meridian-shared-original-advanced':law,
   '../world/lived-places':places,'./character':character,'./congenital-phenotype':congenital,
   './meridian-shared-original-sea':SeaLaw,'./build':Build});
 const prior=f.early.permanent;
 f.early.permanent=x=>{const a=prior(x);return {...a,earnedDomain:cap.verify(x,a.earnedWeb,a.earnedPhysique)};};
 const D=owner('../rules/meridian-living-domain',{'node:crypto':Crypto,'../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},
  './core':C,'./build':Build,'./meridian-living-anatomy':f.original,'./meridian-physique-integration':f.ownerPhys,
  '../world/lived-places':places,'./meridian-early-capability':f.early,'./meridian-domain-capability':cap,
  './meridian-shared-original-advanced':law,'./meridian-web-capability':f.Web,'./capability-response':{profile:()=>({score:5000})},
  './earned-practice':{award:()=>({noExtraRoll:true})},'./world':{finalizeTime:()=>{}}});
 const id='returning_field',routeId='route_a',tissueId=f.defaultId;
 function root(){const a=f.early.permanent(s);return cap.root(s,a.earnedWeb,a.earnedPhysique,routeId,tissueId,s.world.minutes);}
 function witness(origin,details){
  C.event(s,'story',obs,{origin,actorId:'actor_web_test',location:s.world.location,domainId:id,routeId,tissueId,
   biome:places.location(s)?.biome,domainRootHash:hash(root()),noControlOfOtherBeingsOrAutomaticDamage:true,...details});return s.log.length-1;
 }
 function map(radius=10,override={}){
  const domainPlan={name:'Returning field',principle:obs,environment:obs,counter:obs,collapse:obs,limit:obs,radius};
  const w=witness(D.MAP,{radiusMetres:radius,physicalMeasurement:obs,environmentSupport:obs,domainPlan,...override});
  return D.map(s,{id,routeId,tissueId,...domainPlan,witnessIndex:w});
 }
 function action(kind,wanted=20,override={},minutes=kind==='practice'?15:kind==='form'?30:5){
  const plan=f.net().domainPlans[id],origin=kind==='practice'?D.PRACTICE:kind==='form'?D.FORM:D.PULSE;
  const w=witness(origin,{radiusMetres:plan.source.radius,planSeal:plan.seal,counterPressure:obs,observedCollapse:obs,
   environmentCounter:obs,measuredBoundary:obs,independentBoundary:obs,ambientSupport:obs,...override});
  s.rngState=seed(wanted);return D[kind](s,{id,witnessIndex:w,minutes});
 }
 return {...f,domain:D,cap,mapDomain:map,domainAction:action,domainId:id};
}
test('Stage VIII mapping requires real integrated tissue, local range and compatible external conduit',()=>{
 const f=domainFixture(),s=f.state;
 A.throws(()=>f.mapDomain(96),/physically measured/);
 A.throws(()=>f.mapDomain(10,{biome:'ocean'}),/physically measured/);
 A.throws(()=>f.mapDomain(10,{noControlOfOtherBeingsOrAutomaticDamage:false}),/exact witnessed/);
 s.player.fixtureRestricted=true;A.throws(()=>f.mapDomain(),/external Qi field/);delete s.player.fixtureRestricted;
 const qi=s.player.qi;A.equal(f.mapDomain().mapped,true);A.equal(s.player.qi,qi);
 A.equal(f.net().domainPlans[f.domainId].points,0);A.equal(f.domain.status(s).active,false);
 A.throws(()=>f.domainAction('form'),/genuinely earned/);
 s.world.location='ridge';A.throws(()=>f.domainAction('practice'),/tied to a real local environment/);
});
test('Stage VIII genuine preparation and separate formation preserve prior technique and exact resources',()=>{
 const f=domainFixture(),s=f.state;
 f.studyDelivery(f.learning.physique);f.studyDelivery(f.learning.burst);f.studyDelivery(f.learning.physiqueBurst);
 s.player.qi=100;f.mapDomain();
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 let qi=s.player.qi,sta=s.player.stamina;
 const bad=f.domainAction('practice',1);A.equal(bad.backlash,2);A.equal(bad.points,0);
 A.equal(s.player.qi,qi-5);A.equal(s.player.stamina,sta-3);A.equal(s.player.meridian.stability,93);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 A.ok(f.domainAction('practice').points>3);A.equal(f.domainAction('practice').points,6);
 s.world.location='ridge';A.throws(()=>f.domainAction('form'),/current healthy local/);s.world.location='forest';
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 const old=s.player.maxQi;qi=s.player.qi;
 A.equal(f.domainAction('form',1).formed,false);A.equal(s.player.qi,qi-10);A.equal(s.player.maxQi,old);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;qi=s.player.qi;sta=s.player.stamina;
 const at=s.world.minutes,expected={rngState:seed(20)};C.die(expected);
 A.equal(f.domainAction('form').formed,true);A.equal(s.rngState,expected.rngState);A.equal(s.player.meridian.stage,8);
 A.equal(s.player.maxQi,old+100);A.equal(s.player.qi,qi-10);A.equal(s.player.stamina,sta-4);
 A.equal(s.player.stamina,s.table.combatants.player.stamina);A.equal(s.player.meridian.flow,25);A.equal(s.player.meridian.recoveryRate,60);
 const proof=f.early.permanent(s).earnedDomain.formed;A.equal(proof.completedMinute,at+30);A.equal(proof.radiusMetres,10);
 A.equal(f.domain.status(s).active,false);A.equal(f.domain.status(s).formed,true);
 A.equal(f.learning.physique.combatProfile(s).magnitude,4);A.equal(f.learning.physiqueBurst.combatProfile(s).magnitude,5);
 A.equal(f.learning.domain.learned(s),null);
 A.throws(()=>f.learning.domain.combatProfile(s),/independently earned/);
 const higher=f.learning.domain,priorQi=s.player.qi,priorMinute=s.world.minutes,priorStamina=s.player.stamina;
 A.equal(f.studyDelivery(higher).learned,true);
 A.equal(s.player.qi,priorQi-22);A.equal(s.player.stamina,priorStamina-1);
 A.equal(s.world.minutes,priorMinute+15);
 A.equal(higher.combatProfile(s).magnitude,5);A.equal(higher.combatProfile(s).qiCost,22);
 A.equal(higher.verifyAt(s,s.world.minutes).root.tissueDelivery.advanced.stage,8);
 A.throws(()=>higher.verifyAt(s,priorMinute),/must precede/);
 A.equal(f.learning.physique.combatProfile(s).originalQiFlow,25);A.equal(f.Response.verifyAt(s,f.web.ID,s.world.minutes).root.routeId,'route_a');
 const forged=structuredClone(s),r=forged.table.powerPhysiology.meridian.advancedNetwork.domainTests.at(-1);r.source.candidate.qiAfter++;r.seal=hash(r.source);
 A.throws(()=>f.early.permanent(forged),/resource or pressure/);
 exerciseTissueDefence(f,higher,22,5);
});
test('Stage VIII paid finite pulses collapse or expire, require current support at changed site, and do not control another actor',()=>{
 const f=domainFixture(),s=f.state;f.mapDomain();f.domainAction('practice');f.domainAction('practice');f.domainAction('form');
 let qi=s.player.qi,sta=s.player.stamina,at=s.world.minutes;
 const success=f.domainAction('pulse');A.equal(success.sustained,true);A.equal(success.active,false);A.equal(success.endedMinute,at+5);
 A.equal(s.player.qi,qi-5);A.equal(s.player.stamina,sta-2);A.equal(f.domain.status(s).lastPulse.active,false);
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;qi=s.player.qi;
 A.equal(f.domainAction('pulse',1).collapsed,true);A.equal(s.player.qi,qi-5);
 A.equal(f.domain.status(s).lastPulse.sustained,false);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;s.world.location='ridge';
 A.throws(()=>f.domainAction('pulse',20,{ambientSupport:''}),/new locally witnessed/);
 A.throws(()=>f.domainAction('pulse',20,{radiusMetres:11}),/new locally witnessed/);
 A.equal(f.domainAction('pulse',20,{},10).sustained,true);A.equal(f.domain.status(s).lastPulse.location,'ridge');
 const saved=structuredClone(s),a=saved.table.powerPhysiology.meridian.advancedNetwork.domainPulses.at(-1);
 a.source.sustainedUntil+=10;a.seal=hash(a.source);A.throws(()=>f.early.permanent(saved),/pulse outcome or expiry/);
 s.player.meridian.stability=54;A.throws(()=>f.domainAction('pulse'),/current healthy local/);
});

test('Stage IX distinct individual formation, real metabolic maintenance and earlier learned forms remain source-owned',()=>{
 const f=domainFixture(),s=f.state,obs=f.observation,
  law=require('../rules/meridian-shared-original-advanced');
 f.studyDelivery(f.learning.physique);f.studyDelivery(f.learning.burst);f.studyDelivery(f.learning.physiqueBurst);
 s.player.qi=100;f.mapDomain();f.domainAction('practice');f.domainAction('practice');f.domainAction('form');
 // Controlled prior Sea and phenotype; actual original Web through Domain actions above.
 const Cap=owner('../rules/meridian-constitution-capability',{'node:crypto':Crypto,
  './meridian-web-capability':f.Web,'./capability-response':{...R,profile:()=>({score:5000})},
  './meridian-shared-original-advanced':law,'./meridian-shared-original-sea':SeaLaw,'./build':Build});
 const prior=f.early.permanent;
 f.early.permanent=x=>{const a=prior(x);return {...a,earnedConstitution:Cap.verify(x,a.earnedWeb,a.earnedDomain)};};
 const G=owner('../rules/meridian-transcendent-constitution',{'node:crypto':Crypto,
  '../engine.js':{day:E.day,clock:E.clock,advance:(x,n)=>{x.world.minutes+=n;}},
  './core':C,'./build':Build,'./meridian-living-anatomy':f.original,
  './meridian-living-domain':f.domain,'./meridian-early-capability':f.early,
  './meridian-constitution-capability':Cap,'./meridian-web-capability':f.Web,
  './meridian-shared-original-advanced':law,'./capability-response':{profile:()=>({score:5000})},
  './earned-practice':{award:()=>({noExtraRoll:true})},'./world':{finalizeTime:()=>{}}});
 const id='individual_constitution',domainId=f.domainId,tissueId=f.defaultId,
  plan={name:'Individual returning circulation',physicalTransformation:obs,metabolicLimit:obs,
   maintenance:obs,injuryBoundary:obs,individualConsequence:obs,lifespanLimit:obs},
  root=Cap.root(f.early.permanent(s).earnedDomain,domainId,tissueId);
 function witness(origin,details){
  C.event(s,'story',obs,{origin,actorId:'actor_web_test',location:s.world.location,
   constitutionId:id,constitutionRootHash:hash(root),...details});return s.log.length-1;
 }
 function map(override={}){
  const w=witness(G.OBSERVE,{constitutionPlan:plan,examinedAlteration:obs,independentLimit:obs,metabolicBurden:obs,...override});
  return G.map(s,{id,domainId,tissueId,...plan,witnessIndex:w});
 }
 function action(kind,wanted=20,override={}){
  const record=f.net().constitutions[id],origin=kind==='practice'?G.PRACTICE:kind==='form'?G.FORM:G.CARE,
   w=witness(origin,{planSeal:record.seal,noAutomaticImmortalityOrEvolution:true,tissueChange:obs,
    metabolicCost:obs,sustainedPhysiology:obs,counterEvidence:obs,observedTradeoff:obs,
    physicalMaintenance:obs,observedLimit:obs,...override});
  s.rngState=seed(wanted);return G[kind](s,{id,witnessIndex:w,minutes:kind==='form'?30:15});
 }
 s.player.qi=Math.min(150,s.player.maxQi);s.player.stamina=80;s.table.combatants.player.stamina=80;
 const oldMax=s.player.maxQi,oldEvolution=s.player.humanEvolution;
 A.throws(()=>map({automaticImmortality:true}),/named constitutional power|finite metabolic/);
 A.equal(map().mapped,true);A.throws(()=>action('form'),/physically earned/);
 const before=s.player.qi;A.throws(()=>action('practice',20,{planSeal:'forged'}),/exact current/);
 A.equal(s.player.qi,before);
 s.player.attributes.con=10;s.player.skills.cultivation.rank=0;
 let qi=s.player.qi,sta=s.player.stamina;
 const failed=action('practice',1);A.equal(failed.points,0);A.equal(failed.stabilityLoss,2);
 A.equal(s.player.qi,qi-5);A.equal(s.player.stamina,sta-4);
 s.player.attributes.con=30;s.player.skills.cultivation.rank=5;
 let points=0;for(let j=0;j<8&&points<8;j++)points=action('practice').points;
 A.equal(points,8);A.equal(s.player.meridian.stage,8);
 s.player.attributes.con=10;s.player.skills.cultivation.rank=0;qi=s.player.qi;
 A.equal(action('form',1).formed,false);A.equal(s.player.maxQi,oldMax);A.equal(s.player.qi,qi-10);
 s.player.attributes.con=30;s.player.skills.cultivation.rank=5;qi=s.player.qi;sta=s.player.stamina;
 const expected={rngState:seed(20)};C.die(expected);
 A.equal(action('form').formed,true);A.equal(s.rngState,expected.rngState);
 A.equal(s.player.meridian.stage,9);A.equal(s.player.maxQi,oldMax+150);A.equal(s.player.qi,qi-10);
 A.equal(s.player.stamina,sta-5);A.equal(s.player.stamina,s.table.combatants.player.stamina);
 A.equal(s.player.meridian.flow,30);A.equal(s.player.meridian.recoveryRate,80);
 A.deepEqual(s.player.humanEvolution,oldEvolution);
 A.equal(f.learning.physique.combatProfile(s).magnitude,4);A.equal(f.learning.physique.combatProfile(s).qiCost,15);
 A.equal(f.domainAction('pulse').sustained,true);
 s.player.attributes.con=10;s.player.skills.cultivation.rank=0;qi=s.player.qi;
 A.equal(action('care',1).maintained,false);A.equal(G.status(s).burden,2);A.equal(s.player.qi,qi-3);
 s.player.attributes.con=30;s.player.skills.cultivation.rank=5;
 A.equal(action('care').maintained,true);A.equal(G.status(s).burden,1);
 const forged=structuredClone(s),rec=forged.table.powerPhysiology.meridian.advancedNetwork.constitutionCare.at(-1);
 rec.source.candidate.qiAfter++;rec.seal=hash(rec.source);
 A.throws(()=>f.early.permanent(forged),/resource or pressure/);
 A.equal(f.early.permanent(s).earnedConstitution.formed.constitutionId,id);
 const higher=f.learning.constitutionBurst;
 A.equal(higher.learned(s),null);
 A.throws(()=>higher.combatProfile(s),/independently earned/);
 // Controlled reserve for the isolated advanced learning checks, not a refill granted by the owner.
 s.player.qi=150;s.player.stamina=80;s.table.combatants.player.stamina=80;
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 const beforeBad=s.world.minutes;A.equal(f.studyDelivery(higher,1).learned,false);
 A.equal(s.player.qi,90);A.equal(s.world.minutes,beforeBad+15);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 const beforeGood=s.world.minutes;A.equal(f.studyDelivery(higher).learned,true);
 A.equal(s.player.qi,30);A.equal(s.world.minutes,beforeGood+15);
 const proof=higher.verifyAt(s,s.world.minutes);
 A.equal(proof.root.tissueDelivery.advanced.constitutionId,id);
 A.equal(proof.root.tissueDelivery.advanced.stage,9);
 A.throws(()=>higher.verifyAt(s,beforeGood),/must precede/);
 s.player.qi=60;A.equal(higher.combatProfile(s).magnitude,6);
 A.equal(higher.combatProfile(s).qiCost,60);
 A.equal(f.learning.physiqueBurst.combatProfile(s).magnitude,5);
 const altered=structuredClone(s),row=altered.table.meridianConstitutionBurstPractice.attempts.at(-1);
 row.source.burstStudy.root.tissueDelivery.advanced.constitutionId='other';row.seal=hash(row.source);
 A.throws(()=>higher.learned(altered),/burst study source differs/);
 A.equal(f.Response.verifyAt(s,f.web.ID,s.world.minutes).root.routeId,'route_a');
 exerciseTissueBurst(f,higher,60,6,'constitution_burst');
});
