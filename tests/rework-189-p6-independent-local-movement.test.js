'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 Q=require('../rules/typed-quantity'),P=require('../rules/physical-capability'),Base=require('../rules/individual-physical-baseline'),
 Clock=require('../rules/shared-world-clock'),Core=require('../rules/core');
const q=(k,n)=>Q.make(k,String(n)),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 obs='Actual independent local opportunity, age evidence and supported clear movement are witnessed.';
function load(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;
}
function fixture(stage=false,rootward=false){
 const actorId='emergent:person_1',id='person_1',minute=600,
  p={id,actorId,name:'Independent person',originHash:'origin',personality:'steady',fatigue:0,rngState:1,status:'active',
   ageBand:'adult, exact birthday not established',mechanicalFoundation:{seal:'foundation',physicalBaseline:{matureReference:Base.reference({str:10,dex:12,con:10,int:10,wis:10,cha:10})}}},
  sh={actorId,originHash:'origin',location:'crossing',fromDay:0,throughDay:5};
 sh.hash=hash(sh);p.shift=sh;
 if(stage)p.meridianTraining={foundationQuality:'Firm',sessions:[{seal:'rite',source:{startMinute:500,actualMinutes:50,outcome:'breakthrough'}}]};
 const w={emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{id}}}},
  c={npcOrigin:{seal:'body',location:'crossing'},status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],boxes:[3,3,3]},
  s={mechanicsVersion:2,world:{minutes:minute,location:'crossing'},player:{stamina:9,qi:99},rngState:777,table:{realm:w,combatants:{npc_person_1:c}},log:[]};
 // Controlled identity/presence boundaries; genuine immutable independent
 // foundation and congenital owner. Fixed independently computed seed.
 if(rootward){
  Object.assign(w,{worldSeed:32997,mechanicsVersion:2,constitutionCatalogueVersion:6});
  p.birthSource={id,mechanicalFoundationVersion:2,constitutionCatalogueVersion:6,fixture:'rootward-contact'};
  p.originHash=hash(p.birthSource);sh.originHash=p.originHash;delete sh.hash;sh.hash=hash(sh);
  p.mechanicalFoundation=require('../world/person-mechanical-foundations').build(w,p);
  A.equal(require('../world/person-mechanical-foundations').verify(w,p),true);
  A.equal(require('../rules/congenital-phenotype').rootwardOnly(require('../rules/congenital-phenotype').actorProfile(s,actorId)),true);
 }
 const get=x=>x.table.realm.emergentPeople.people[id],E=require('../engine'),
  structures=require('../rules/independent-bounded-force').structuresAt;
 const Projection=require('../rules/independent-physical-projection');
 const phys={...P,readNpc:x=>{const contributions=Projection.at(get(x),x.world.minutes);
  return {contributions,supportedIntrinsicRelative:rootward||Object.keys(contributions).length>1?null:P.envelope(Object.values(contributions).map(c=>c.relativePermille))};}};
 const playerBase=Base.reference({str:10,dex:10,con:10,int:10,wis:10,cha:10});
 Object.assign(s.player,{maxStamina:9,rift:{},livedYears:{age:25,nextBirthdayInDays:300},capabilityProfile:{grouped:{source:{actorId:'test-player'}},physicalBaseline:{seal:'player-baseline',matureReference:playerBase}}});
 s.table.combatants.player=require('../rules/combat').makeCombatant({name:'Player',toughness:10,defense:12,stamina:9});
 const playerView={actorId:'test-player',contributions:{},condition:{status:'ok',age:25},unresolvedCompatibility:[],modelledNotMeasured:true,
  modelledBaseline:playerBase,modelledIntrinsic:playerBase,supportedIntrinsicRelative:P.envelope([])};
 const L=load('../rules/player-local-physical-application',{'./congenital-phenotype':require('../rules/congenital-phenotype'),'./typed-quantity':Q,'./physical-capability':{...P,readPlayer:()=>playerView},
  './tactical-intrinsic-motion':require('../rules/tactical-intrinsic-motion'),'./tactical-local-qi-amplification':{spend:()=>{}},'../engine':E,'node:crypto':Crypto,
  './shared-world-clock':Clock,'./local-vertical-physics':require('../rules/local-vertical-physics'),
  './local-sustained-travel':require('../rules/local-sustained-travel'),'./meridian-sustained-local-work':require('../rules/meridian-sustained-local-work'),
  './player-bounded-physical-task':require('../rules/player-bounded-physical-task'),'./individual-physical-baseline':Base,
  './world':{finalizeTime:()=>{}},'./unified':{sync:()=>{}},'./independent-local-physical-application':{read:(...args)=>N.read(...args)}});
 const N=load('../rules/independent-local-physical-application',{'./congenital-phenotype':require('../rules/congenital-phenotype'),'./typed-quantity':Q,'./physical-capability':phys,'./individual-physical-baseline':Base,
  './player-local-physical-application':L,'./shared-world-clock':Clock,'./core':Core,'../engine':E,'node:crypto':Crypto,
  './independent-bounded-force':{structuresAt:structures},'./independent-physical-projection':Projection,
  '../world/simulation':{peek:x=>x.table.realm},'../world/person-presence':{resolve:realm=>({presence:realm.emergentPeople.people[id].shift})},
  '../world/independent-person-lives':{verifyEntry:()=>true},'./independent-original-discipline-preparation':{chance:()=>59},
  './world':{finalizeTime:()=>{}}});
 function add(applicationId,from='gate',to='yard',distance=2000,age={minYears:25,maxYears:40,actualAgeEvidenceObservation:obs}){
  s.log.push({type:'story',text:obs,day:E.day(s),time:E.clock(s),details:{origin:L.ORIGIN,actorId,location:'crossing',applicationId,localSceneId:'yard_01',kind:'movement',from,to,
   elapsed:q('elapsed',0),episodeElapsed:q('elapsed',4000000),worldSubMinute:Clock.read(s).carry,
   actualEpisodeAndTimeObservation:obs,actualBodyAndSupportObservation:obs,actualSafeCompletionObservation:obs,
   unopposedCertainSupportedOperation:true,noNewSkillPowerRewardOrSecondEffect:true,
   localMovement:{distance:q('distance',distance),elapsed:q('elapsed',4000000),clearPathObservation:obs,footingAndBrakingObservation:obs,unassistedRestToRest:true},
   independentPresenceHash:sh.hash,independentVoluntaryOpportunityObservation:obs,noAssumedConsent:true,independentAgeRange:age}});
  return s.log.length-1;
 }
 return {s,N,L,actorId,get,add};
}
test('age interval uses individual baseline and historical original anatomy, not an invented exact age',()=>{
 const f=fixture(true),p=f.get(f.s),w={minYears:25,maxYears:65,actualAgeEvidenceObservation:obs};
 const early=f.N.ageModel(p,w,540),late=f.N.ageModel(p,w,600);
 A.equal(early.exactAge,null);A.equal(early.model.speed.value,'7920');A.equal(early.upper.speed.value,'8800');
 A.equal(late.model.speed.value,'9599');A.equal(late.structures.meridian.sourceSeal,'rite');
 const narrowed=f.N.ageModel(p,{...w,minYears:20,maxYears:30},600,late.ageRange);
 A.equal(narrowed.ageRange.minYears,25);A.equal(narrowed.ageRange.maxYears,30);
 A.throws(()=>f.N.ageModel(p,{...w,minYears:70,maxYears:80},600,late.ageRange),/conflicts/);
});
test('independent accepted or declined movement spends only own RNG, body and exact shared time',()=>{
 const f=fixture(),{s,N,actorId}=f;
 function choose(accept){for(let seed=1;seed<10000;seed++){const z={rngState:seed};if((Core.die(z,100)<=59)===accept){f.get(s).rngState=seed;return z.rngState;}}throw Error('fixture seed');}
 const expected=choose(true),idx=f.add('move_npc1'),z=N.apply(s,{actorId,witnessIndex:idx});
 A.equal(z.accepted,true);A.equal(z.completed,true);A.equal(z.distance.value,'2000');
 A.equal(s.rngState,777);A.equal(s.player.stamina,9);A.equal(s.player.qi,99);A.equal(f.get(s).rngState,expected);
 A.equal(s.table.combatants.npc_person_1.stamina,7);A.equal(s.world.minutes,600);A.equal(Clock.read(s).carry.value,'4000000');
 A.equal(N.read(s,actorId).latest.to,'yard');A.equal(z.reference,undefined);A.equal(z.choice,undefined);
 const next=choose(false),i=f.add('move_npc2','yard','shop'),refusal=N.apply(s,{actorId,witnessIndex:i});
 A.equal(refusal.accepted,false);A.equal(f.get(s).rngState,next);A.equal(s.table.combatants.npc_person_1.stamina,7);
 A.equal(Clock.read(s).carry.value,'4000000');A.equal(N.read(s,actorId).latest.to,'yard');A.equal(s.rngState,777);
 const before=JSON.stringify(s);A.throws(()=>N.apply(s,{actorId,witnessIndex:i}),/Already resolved/);A.equal(JSON.stringify(s),before);
 const j=f.add('move_npc3','yard','shop',999999),snapshot=JSON.stringify(s);
 A.throws(()=>N.apply(s,{actorId,witnessIndex:j}),/reference insufficient/);A.equal(JSON.stringify(s),snapshot);
 const bad=structuredClone(s),row=bad.table.independentLocalPhysicalApplications[0];row.source.reference.model.speed=q('speed',999999);row.seal=hash(row.source);
 A.throws(()=>N.read(bad,actorId),/Inconsistent independent/);
});

test('earned independent Meridian foundation supports an actual faster movement without changing player or inventing a power',()=>{
 const ordinary=fixture(),advanced=fixture(true);
 const i=ordinary.add('run_npc1','gate','yard',20000),before=JSON.stringify(ordinary.s);
 A.throws(()=>ordinary.N.apply(ordinary.s,{actorId:ordinary.actorId,witnessIndex:i}),/reference insufficient/);
 A.equal(JSON.stringify(ordinary.s),before);
 const {s,N,actorId}=advanced,p=advanced.get(s);
 for(let seed=1;seed<10000;seed++){const random={rngState:seed};if(Core.die(random,100)<=59){p.rngState=seed;break;}}
 // Mix an earlier controlled local player clock receipt with the
 // independent NPC action, without pretending a real player move here.
 const timing=Clock.plan(s,q('elapsed',58000000)),source={started:600,finished:600,clockOrdinal:timing.clockOrdinal,
 elapsed:timing.elapsed,carryBefore:timing.carryBefore,carryAfter:timing.carryAfter,
 witness:{details:{episodeElapsed:timing.elapsed,worldSubMinute:timing.carryBefore}}};
 s.table.localPhysicalApplications=[{source,seal:hash(source)}];s.table.tacticalClockCarry=timing.carryAfter;
 const j=advanced.add('run_npc2','gate','yard',20000),z=N.apply(s,{actorId,witnessIndex:j});
 A.equal(z.accepted,true);A.equal(z.distance.value,'20000');A.equal(s.world.minutes,601);
 A.equal(Clock.read(s).carry.value,'2000000');A.equal(Clock.read(s).nextOrdinal,3);
 A.equal(s.player.qi,99);A.equal(s.rngState,777);
 A.equal(N.read(s,actorId).latest.to,'yard');
 const wrong=advanced.add('run_npc3','yard','shop',2000,{minYears:65,maxYears:70,actualAgeEvidenceObservation:obs}),snap=JSON.stringify(s);
 A.throws(()=>N.apply(s,{actorId,witnessIndex:wrong}),/conflicts/);A.equal(JSON.stringify(s),snap);
});

test('independent exertion shares the actual player object history, load mass and exact clock',()=>{
 const f=fixture(true),{s,L,N,actorId}=f,key='crossing|yard_01|stone_block';
 function choose(accept=true){for(let seed=1;seed<10000;seed++){const z={rngState:seed};if((Core.die(z,100)<=59)===accept){f.get(s).rngState=seed;return;}}throw Error('fixture seed');}
 function stroke(id,from,to,force,seconds=1,player=false){
  const i=f.add(id,from,to),d=s.log[i].details;delete d.localMovement;
  Object.assign(d,{kind:'force',episodeElapsed:q('elapsed',seconds*1000000),localExertion:{
   objectId:'stone_block',objectName:'Stone block',force:q('force',force),distance:q('distance',500),elapsed:q('elapsed',seconds*1000000),
   loadAndContactObservation:obs,destinationAndSupportObservation:obs,actualPermissionAndNoOtherBodyAffected:true,singleControlledLoadedStroke:true,
   noFractureProjectileOrUnresolvedHazard:true,actualConstantAlignedResistance:true}});
  if(player){d.actorId='test-player';delete d.independentPresenceHash;delete d.independentAgeRange;delete d.independentVoluntaryOpportunityObservation;delete d.noAssumedConsent;}
  return i;
 }
 const first=L.apply(s,{witnessIndex:stroke('player_stroke','north','middle',300,1,true)});
 A.equal(first.usefulMechanicalWork.value,'150000');A.equal(s.player.stamina,8);
 choose();const second=N.apply(s,{actorId,witnessIndex:stroke('npc_stroke','middle','south',600)});
 A.equal(second.usefulMechanicalWork.value,'300000');A.equal(N.read(s,actorId).objects[key].to,'south');
 A.equal(L.read(s).objects[key].to,'south');A.equal(s.player.stamina,8);A.equal(s.table.combatants.npc_person_1.stamina,7);
 const stale=stroke('stale_player','middle','west',300,1,true),before=JSON.stringify(s);
 A.throws(()=>L.apply(s,{witnessIndex:stale}),/changed original object position/);A.equal(JSON.stringify(s),before);
 choose(false);const denied=N.apply(s,{actorId,witnessIndex:stroke('npc_declines','south','west',600)});
 A.equal(denied.accepted,false);A.equal(L.read(s).objects[key].to,'south');A.equal(s.table.combatants.npc_person_1.stamina,7);
 choose();const idx=stroke('npc_lift','south','raised',515,2),d=s.log[idx].details;
 d.kind='lift';d.localExertion.verticalLoad={mass:q('mass',50000),rise:q('distance',500),elapsed:q('elapsed',2000000),
  actualMassAndVerticalLoadSupportObservation:obs,actualMortalGravityAndNegligibleDragObservation:obs,restToRestVerticalLoad:true};
 const lift=N.apply(s,{actorId,witnessIndex:idx});A.equal(lift.usefulMechanicalWork.value,'245000');
 A.equal(L.read(s).objects[key].mass.value,'50000');A.equal(N.read(s,actorId).latest,null);
 choose();const w=stroke('npc_long','raised','loading area',600,120);
 s.log[w].details.localSustained={activationElapsed:q('elapsed',0),actualContinuousLoadAndTissueSupportObservation:obs,
  actualContinuousFlowAndHeatSupportObservation:obs,actualControlledCessationObservation:obs,noPersistentEffectOrSecondTechnique:true};
 const sustained=N.apply(s,{actorId,witnessIndex:w});A.equal(sustained.usefulMechanicalWork.value,'300000');
 A.equal(s.table.combatants.npc_person_1.stamina,5);A.equal(L.read(s).objects[key].mass.value,'50000');
 function carry(id,mass){
  const i=f.add(id,'loading area','shed',118000),d=s.log[i].details;
  d.episodeElapsed=q('elapsed',120000000);d.localMovement.elapsed=d.episodeElapsed;
  d.localJourney={activationElapsed:q('elapsed',0),rampElapsed:q('elapsed',2000000),
   actualContinuousGaitAndSurfaceObservation:obs,actualContinuousTissueAndHeatObservation:obs,actualStartCruiseBrakeAndEndObservation:obs,
   noExternalMotionOrPersistentEffect:true,carry:{objectId:'stone_block',objectName:'Stone block',mass:q('mass',mass),actualMassGripAndSupportedLoadObservation:obs,
    actualMortalGravityAndLevelPathObservation:obs,actualPermissionAndPlacementObservation:obs,nonlivingLoadSupportedThroughout:true}};
  return i;
 }
 choose();const wrong=carry('npc_wrong_mass',40000),snap=JSON.stringify(s);A.throws(()=>N.apply(s,{actorId,witnessIndex:wrong}),/known mass/);A.equal(JSON.stringify(s),snap);
 const done=N.apply(s,{actorId,witnessIndex:carry('npc_carry',50000)});A.equal(done.distance.value,'118000');
 A.equal(L.read(s).objects[key].to,'shed');A.equal(N.read(s,actorId).latest.to,'shed');
 A.equal(s.table.combatants.npc_person_1.stamina,4);A.equal(s.world.minutes,604);A.equal(Clock.read(s).carry.value,'4000000');
 const last=L.apply(s,{witnessIndex:stroke('player_last','shed','store',300,1,true)});
 A.equal(last.completed,true);A.equal(N.read(s,actorId).objects[key].to,'store');A.equal(N.read(s,actorId).latest.to,'shed');
 A.equal(s.player.stamina,7);A.equal(s.player.qi,99);A.equal(s.rngState,777);
 const forged=structuredClone(s),row=forged.table.independentLocalPhysicalApplications.find(x=>x.source.witness.details.applicationId==='npc_lift');
 row.source.result.usefulMechanicalWork=q('impact-work',1);row.seal=hash(row.source);
 A.throws(()=>N.read(forged,actorId),/Inconsistent independent/);
});

function rite(seal,startMinute,target,outcome,degree='exceptional',extra={}){
 return {seal,source:{startMinute,actualMinutes:10,target,outcome,check:{degree},...extra}};
}
function discipline(person,k){
 if(k==='arcane')person.originalEarlyDisciplinePreparation={arcane:{sessions:[
  rite('core',400,'core','ignited'),rite('circle',500,'circle1','circle-formed','strong')]}};
 if(k==='soul')person.originalEarlyDisciplinePreparation={soul:{sessions:[rite('soul',500,'phase1','breakthrough')]}};
 if(k==='body'){
  person.originalEarlyDisciplinePreparation={body:{sessions:[rite('muscle',400,'cycle1','breakthrough','strong',{effect:{completedCycle:'Muscle-Tendon Cycle'}})]}};
  person.originalBodyCycleTwo={completed:true,originalCycleTwoSourceHash:'bone',sessions:[rite('bone',500,'cycle2','breakthrough','success')]};
 }
 if(k==='rift'){
  person.originalEarlyDisciplinePreparation={rift:{sessions:[rite('sense',400,'sense','breakthrough','strong')]}};
  person.originalRiftExteriorAnchor={completed:true,anchor:{integrity:80},attempts:[rite('anchor',500,'anchor','breakthrough')]};
 }
}
test('historical independent single-discipline physiology preserves each original structure and quality law',()=>{
 const Project=require('../rules/independent-physical-projection'),w={minYears:25,maxYears:40,actualAgeEvidenceObservation:obs};
 for(const [k,force,early] of [['arcane',2850,2000],['soul',1500,1000],['body',12650,3550],['rift',1812,1212]]){
  const f=fixture(),p=f.get(f.s);discipline(p,k);
  const prior=Project.at(p,450),now=Project.at(p,600);
  A.equal(prior[k]?.relativePermille.force??1000,early);A.equal(now[k].relativePermille.force,force);
  const ref=f.N.ageModel(p,w,600,null,['force','endurance']);
  A.equal(ref.model.force.value,String(Math.floor(400*force/1000)));
  A.equal(Object.keys(ref.structures).join(','),k);A.equal(ref.exactAge,null);
  for(let seed=1;seed<10000;seed++){const random={rngState:seed};if(Core.die(random,100)<=59){p.rngState=seed;break;}}
  const idx=f.add('move_'+k,'gate','yard',2000),z=f.N.apply(f.s,{actorId:f.actorId,witnessIndex:idx});
  A.equal(z.completed,true);A.equal(f.N.read(f.s,f.actorId).latest.to,'yard');
  A.equal(f.s.player.qi,99);A.equal(f.s.rngState,777);
 }
 const mixed=fixture(true);discipline(mixed.get(mixed.s),'soul');
 A.throws(()=>mixed.N.ageModel(mixed.get(mixed.s),w,600),/mixed discipline/);
});
test('independent ordered Gate quality extends the same calibration, without lending later Gates to earlier actions',()=>{
 const Project=require('../rules/independent-physical-projection'),Cal=require('../rules/meridian-structural-calibration'),
  Gate=require('../rules/meridian-shared-original-gates'),f=fixture(true),p=f.get(f.s),
  w={minYears:25,maxYears:40,actualAgeEvidenceObservation:obs};
 p.originalMeridianLadder={awakening:{sessions:[rite('awake',560,'awakening','breakthrough','strong')]}};
 const gates=Array.from({length:108},(_,i)=>({number:i+1,band:Gate.gateSpec(i+1).band,quality:i%2===0?'Perfect':'Sound',sourceHash:'gate_'+(i+1)}));
 p.originalMeridianGates={gates,sessions:gates.map((g,i)=>rite(g.sourceHash,580+10*i,'gate','opened'))};
 const first=Project.meridianAt(p,590),second=Project.meridianAt(p,600),full=Project.meridianAt(p,2000);
 A.equal(first.earnedGates.length,1);A.equal(second.earnedGates.length,2);A.equal(full.earnedGates.length,108);
 A.equal(first.relativePermille.force,require('../rules/meridian-early-capability').relative('Firm','strong','Perfect').force);
 A.equal(second.relativePermille.force,Cal.project({foundation:'Firm',awakening:'strong',gates:gates.slice(0,2)}).relativePermille.force);
 A.equal(full.relativePermille.force,Cal.project({foundation:'Firm',awakening:'strong',gates}).relativePermille.force);
 A.equal(f.N.ageModel(p,w,600,null,['force']).structures.meridian.sourceSeal,'gate_2');
 A.equal(f.N.ageModel(p,w,590,null,['force']).structures.meridian.sourceSeal,'gate_1');
 const broken=structuredClone(p);broken.originalMeridianGates.gates[1].number=3;
 A.throws(()=>Project.meridianAt(broken,600),/individually recorded order/);
});

test('independent later Circle and Thread completion adds only source-supported increments to historical physiology',()=>{
 const Project=require('../rules/independent-physical-projection'),w={minYears:25,maxYears:40,actualAgeEvidenceObservation:obs};
 for(const k of ['arcane','soul']){
  const f=fixture(),p=f.get(f.s);discipline(p,k);
  const arc=k==='arcane',target=arc?'circle2':'phase2-threading',
   partial=arc?{origin:'source-earned-independent-original-arcane-circle-two-v1',accepted:true,stageBefore:1,stageAfter:1,integrityAfter:2,coreStabilityAfter:91,originalFirstCircleSourceHash:'circle'}:
    {origin:'source-earned-independent-original-soul-threading-phase-two-v1',accepted:true,completedAfter:false,threadIntegrityAfter:null,originalSoulPerceptionSourceHash:'soul'},
   formed=arc?{...partial,stageAfter:2,integrityAfter:4,coreStabilityAfter:92}:
    {...partial,completedAfter:true,threadIntegrityAfter:80,linksAfter:{mind:2,body:2,resonance:2},integratedAfter:true},
   key=arc?'originalArcaneCircleTwo':'originalSoulThreadTwo';
  p[key]={completed:true,sessions:[rite('partial',530,target,'work','strong',partial),rite('formed',560,target,'work','strong',formed)]};
  const prior=Project.at(p,550)[k],current=Project.at(p,600)[k];
  A.equal(prior.sourceSeal,arc?'circle':'soul');A.equal(current.sourceSeal,'formed');
  A.equal(current.relativePermille.force,arc?3770:2700);
  A.equal(current.relativePermille.speed-prior.relativePermille.speed,arc?345:400);
  A.equal(current.relativePermille.latency-prior.relativePermille.latency,arc?-138:-220);
  A.equal(current.relativePermille.endurance,prior.relativePermille.endurance);
  A.equal(current.laterFormationQuality,arc?92:80);
  A.equal(f.N.ageModel(p,w,550,null,['force']).structures[k].sourceSeal,prior.sourceSeal);
  A.equal(f.N.ageModel(p,w,600,null,['force']).model.force.value,arc?'1508':'1080');
  for(let seed=1;seed<10000;seed++){const random={rngState:seed};if(Core.die(random,100)<=59){p.rngState=seed;break;}}
  const z=f.N.apply(f.s,{actorId:f.actorId,witnessIndex:f.add('later_'+k,'gate','yard',2000)});
  A.equal(z.completed,true);A.equal(f.N.read(f.s,f.actorId).latest.to,'yard');
  const bad=structuredClone(p);bad[key].sessions[1].source[arc?'originalFirstCircleSourceHash':'originalSoulPerceptionSourceHash']='other-person';
  A.throws(()=>Project.at(bad,600),/earlier completed source/);
  const invalid=structuredClone(p);if(arc)invalid[key].sessions[1].source.integrityAfter=3;else invalid[key].sessions[1].source.integratedAfter=false;
  A.throws(()=>Project.at(invalid,600),/formation integrity/);
 }
});


test('isolated source-sealed independent Rootward local stroke, voluntary refusal, restricted physiology and replay',()=>{
 const f=fixture(false,true),{s,N,actorId}=f;
 function choose(accept){for(let seed=1;seed<10000;seed++){const z={rngState:seed};if((Core.die(z,100)<=59)===accept){f.get(s).rngState=seed;return z.rngState;}}throw Error('fixture seed');}
 function stroke(name,from,to,contact='direct-sole',mark=true){
  const i=f.add(name,from,to),d=s.log[i].details,elapsed=q('elapsed',1000000);
  delete d.localMovement;Object.assign(d,{kind:'force',episodeElapsed:elapsed,localExertion:{
   objectId:'rootward-load',objectName:'Rootward load',force:q('force',45),distance:q('distance',100),elapsed,
   loadAndContactObservation:obs,destinationAndSupportObservation:obs,actualPermissionAndNoOtherBodyAffected:true,
   singleControlledLoadedStroke:true,noFractureProjectileOrUnresolvedHazard:true,actualConstantAlignedResistance:true,
   ...(mark?{groundedLoadTransfer:{contact,surface:'firm-rootable-soil',ordinaryContactLimit:q('force',40),terrainLimit:q('force',80),observation:obs}}:{})
  }});return i;
 }
 const bad=stroke('ground_unmarked','gate','yard','direct-sole',false),before=JSON.stringify(s);
 A.throws(()=>N.apply(s,{actorId,witnessIndex:bad}),/supported local physiological scope/);A.equal(JSON.stringify(s),before);
 const mediated=stroke('ground_mediated','gate','yard','mediated'),pre=JSON.stringify(s);
 A.throws(()=>N.apply(s,{actorId,witnessIndex:mediated}),/grounded interface/);A.equal(JSON.stringify(s),pre);
 const next=choose(true),i=stroke('ground_accepted','gate','yard'),done=N.apply(s,{actorId,witnessIndex:i});
 A.equal(done.accepted,true);A.deepEqual(done.usefulMechanicalWork,q('impact-work',4500));
 A.equal(done.reference,undefined);A.equal(done.choice,undefined);
 A.equal(f.get(s).rngState,next);A.equal(s.rngState,777);A.equal(s.player.stamina,9);A.equal(s.player.qi,99);
 A.equal(s.table.combatants.npc_person_1.stamina,7);A.equal(s.world.minutes,600);
 A.deepEqual(Clock.read(s).carry,q('elapsed',1000000));
 const decline=choose(false),j=stroke('ground_refused','yard','shop'),no=N.apply(s,{actorId,witnessIndex:j});
 A.equal(no.accepted,false);A.equal(f.get(s).rngState,decline);A.equal(s.table.combatants.npc_person_1.stamina,7);
 A.deepEqual(Clock.read(s).carry,q('elapsed',1000000));A.equal(N.read(s,actorId).used.size,2);
 const reloaded=JSON.parse(JSON.stringify(s));A.equal(N.read(reloaded,actorId).used.size,2);
 const forged=structuredClone(reloaded),row=forged.table.independentLocalPhysicalApplications[0];
 delete row.source.witness.details.localExertion.groundedLoadTransfer;
 row.source.witnessHash=hash(row.source.witness);row.seal=hash(row.source);
 A.throws(()=>N.read(forged,actorId),/supported local physiological scope/);
});
