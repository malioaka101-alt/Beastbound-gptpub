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
   player:{meridian:m,qi:100,maxQi:sea.profile.qi,stamina:80,conditions:[],attributes:{wis:30},
    skills:{cultivation:{rank:5},medicine:{rank:5}},capabilityProfile:{grouped:{source:{actorId:'actor_web_test'}}}},
   table:{combatants:{player:{status:'ok',stamina:80,wounds:[0,0,0],ward:null}},
    meridianSeaFormation:{points:5,formedAtMinute:685,attempts:[{formed:true,minute:685,progress:5}]},
    disciplineTraining:{meridian:{history:[{target:'foundation',change:'Stage I Foundation Tempering; controlled'},{target:'awakening',change:'Stage II Meridian Awakening; controlled'}]}},
    powerPhysiology:{meridian:{primaryMapped:12,gateRecords:gates.map(x=>({...x,day:1})),
     transitions:[36,72,108].map(gate=>({gate,day:1,quality:'Sound',source:'Actual controlled original Gate band transition'})),deviationHistory:[]}}}};
 const Web=owner('../rules/meridian-web-capability',{'./core':C,'../engine':E,'./capability-response':{...R,profile:()=>({score})},
  './meridian-shared-original-web':Law,'node:crypto':Crypto,'./meridian-shared-original-sea':SeaLaw,'./build':Build});
 const early={permanent:s=>({earnedSea:sea,earnedWeb:Web.verify(s,sea)})},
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
 return {state,Web,original,sea,map,work,care,integrate,net};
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
