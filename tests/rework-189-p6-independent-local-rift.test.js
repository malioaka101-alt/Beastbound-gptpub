'use strict';
// Controlled earlier Sense/Anchor, presence, life and world finalization.
// Actual original Fold/Weave witness, pressure, Core, local owner and shared timeline.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 E=require('../engine'),Core=require('../rules/core'),Law=require('../rules/rift-shared-original-local-spatial-law'),
 Exterior=require('../rules/rift-shared-original-exterior-sense'),Skills=require('../rules/independent-candidate-skills'),
 Fold=require('../rules/rift-fold-step'),Weave=require('../rules/rift-boundary-weaving'),Projection=require('../rules/rift-early-capability');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
const actorId='emergent:person_1',id='person_1',left='Measured exterior stone on the left side',right='Measured exterior stone on the right side',end='Measured exterior stone beside the low marker';
function fixture(version=2){
 const p={id,actorId,originHash:'origin',name:'Test subject',status:'active',ageBand:'adult, exact birthday not established',personality:'steady',fatigue:0,rngState:1,shift:{hash:'shift'},mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:20,con:20}}};
 const base={actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:120,skillBefore:{},check:{success:true,degree:'exceptional'}};
 const earlier=Array.from({length:4},(_,day)=>row({...base,day,startMinute:day*1440+600,target:'sense',outcome:day===3?'breakthrough':'practice'}));
 const anchor=row({...base,day:4,startMinute:6360,completedAfter:true,candidate:{}});
 delete anchor.source.skillBefore;anchor.seal=hash(anchor.source);
 p.originalEarlyDisciplinePreparation={rift:{sessions:earlier}};
 p.originalRiftExteriorAnchor={completed:true,attempts:[anchor],anchor:{location:'ruins',integrity:80}};
 const w={worldSeed:15,mythic:{riftglass_vault:{phase:'quiet',charge:50,seal:80}},ecosystems:{riftglass:{pressure:30}},emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{actual:true}}}};
 const body={status:'ok',stamina:20,maxStamina:20,wounds:[0,0,0],npcOrigin:{actorId,seal:'body'}};
 const s={mechanicsVersion:version,world:{location:'ruins',minutes:7800},rngState:777,player:{stamina:99},table:{realm:w,combatants:{npc_person_1:body}},log:[]};
 const ctrl={history:true};
 const get=()=>s.table.realm.emergentPeople.people[id],phys=()=>s.table.combatants.npc_person_1;
 const clock={...E,advance:(state,min)=>state.world.minutes+=min};
 let owner;
 const deps={'../engine':clock,'./core':Core,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./unified':{currentNpcWoundCondition:()=>({combatantId:'npc_person_1'})},'./world':{finalizeTime:()=>{}},
 './independent-original-rift-exterior-anchor-two':{verify:()=>true},'./rift-fold-step':Fold,'./rift-boundary-weaving':Weave,'./rift-shared-original-exterior-sense':Exterior,'./rift-shared-original-local-spatial-law':Law,
 './independent-original-discipline-preparation':{chance:()=>59},'../world/simulation':{peek:s=>s.table.realm},'../world/emergent-people':{verify:()=>true},'../world/independent-person-lives':{verifyEntry:()=>true},'../world/person-presence':{resolve:(_w,_a,_s,_d,_m)=>({presence:{hash:'shift'}}),historicalEmergentShift:(_p,sh)=>ctrl.history&&sh.hash==='shift'},
 '../world/cosmology-ledger':{peek:()=>({boundaries:{riftglass_wardline:{siteId:'riftglass_vault',visibility:'public',noProvenPassage:true}}}),validate:()=>true},'./rift-pocket-architecture':{},'./rift-adaptation':{},'./independent-material-custody':{},
 './independent-candidate-skills':{...Skills,verifySources:(s,p)=>owner.verify(s,p)}};
 const m={exports:{}},src=Fs.readFileSync(require.resolve('../rules/independent-original-rift-local-spatial'),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);
 owner=m.exports;
 function choose(kind){for(let seed=1;seed<100000;seed++){const z={rngState:seed},c=Core.die(z,100),d=Core.die(z,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='injury'?1:20)){get().rngState=seed;return;}}throw Error('fixture seed');}
 function witness(kind='fold',from=left,to=right,overrides={}){
  const prose='A real controlled measurement of this local exterior spatial geometry.';
  const details=kind==='fold'?{origin:Fold.WITNESS,anchorId:'riftglass_exterior_wardline',fromObservedPosition:from,toObservedPosition:to,lineOfEffectMeasurement:prose,independentObstructionTest:prose,energyAndPhysicalLimit:prose,measuredPressureCountertest:prose,measuredDistanceMetres:4,safeRangeMetres:8,lineOfEffectClear:true,crossesSealedBoundary:false,crossesWorldLocation:false,segmentId:'test_segment'}:
   {origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'test_segment',mode:'reinforce',areaSquareMetres:4,supportMinutes:30,originalSpatialFabric:prose,observedLocalChange:prose,independentPressureCountertest:prose,actualEnergyLimit:prose,crossesBoundary:false,opensPortal:false,globalSealChanged:false};
  s.log.push({type:'story',day:E.day(s),time:E.clock(s),text:prose,details:{...details,actorId,location:'ruins',...overrides}});
  return {actorId,witnessIndex:s.log.length-1};
 }
 const rows=()=>get().originalRiftLocalSpatial.sessions;
 return {s,get,phys,owner,choose,witness,rows,ctrl,anchor};
}
test('actual witnessed candidate Fold and Weave share historical Arcana, actual time, support and permanent progression',()=>{
 const f=fixture(),{s,get,phys,owner,choose,witness,rows}=f,initial=s.world.minutes;
 A.equal(Skills.at(get(),'rift',initial).rank,1);
 const missing=witness('weave');let before=JSON.stringify(s);
 A.throws(()=>owner.weave(s,missing),/prerequisite/);A.equal(JSON.stringify(s),before);
 choose('refuse');const refused=owner.fold(s,witness());A.equal(refused.independentlyAccepted,false);A.equal(phys().stamina,20);A.equal(owner.privateStatus(s,get()).earnedStep,2);
 A.equal(Skills.at(get(),'rift',s.world.minutes).xp,0);A.equal(s.world.minutes,initial+5);
 choose('success');const first=owner.fold(s,witness()),fold=rows().at(-1);
 A.equal(first.success,true);A.equal(first.observedLocalPosition,right);A.equal(phys().stamina,18);A.equal(fold.source.check.modifier,7);A.equal(fold.source.check.dc,17);
 A.equal(owner.privateStatus(s,get()).earnedStep,3);A.equal(Projection.localAt(get(),fold.source.minute+4).fold,undefined);
 A.equal(Projection.localAt(get(),fold.source.minute+5).fold.seal,fold.seal);
 const firstProjection=Projection.historicalNpc(get(),s.world.minutes);
 A.deepEqual(firstProjection.earnedEarlyStructures,['sense','anchor','fold']);A.equal(firstProjection.relativePermille.force,4850);
 A.equal(firstProjection.relativePermille.speed,2200);A.equal(firstProjection.relativePermille.latency,430);A.equal(firstProjection.relativePermille.impactTolerance,9700);
 choose('success');const woven=owner.weave(s,{...witness('weave'),minutes:60}),weave=rows().at(-1);
 A.equal(woven.observedBoundaryChange,true);A.equal(phys().stamina,14);A.equal(weave.source.check.dc,19);A.equal(owner.privateStatus(s,get()).earnedStep,4);
 A.equal(Projection.localAt(get(),weave.source.minute+59).weave,undefined);
 const lastProjection=Projection.historicalNpc(get(),s.world.minutes);
 A.equal(lastProjection.relativePermille.force,19850);A.equal(lastProjection.relativePermille.speed,4950);A.equal(lastProjection.relativePermille.latency,230);A.equal(lastProjection.relativePermille.impactTolerance,79700);
 A.deepEqual(lastProjection.earnedEarlyStructures,['sense','anchor','fold','weave']);A.equal(lastProjection.sourceSeal,weave.seal);
 A.equal(lastProjection.noTeleportation,true);A.equal(lastProjection.relativePermille.endurance,firstProjection.relativePermille.endurance);
 choose('success');const second=owner.fold(s,witness('fold',right,end)),repeat=rows().at(-1);
 A.equal(second.observedLocalPosition,end);A.equal(repeat.source.supportSeal,weave.seal);A.equal(repeat.source.check.dc,16);A.equal(phys().stamina,12);
 A.equal(Projection.historicalNpc(get(),s.world.minutes).sourceSeal,weave.seal);
 A.equal(Skills.at(get(),'rift',s.world.minutes).xp,6);A.equal(owner.verify(s,get()),true);
 A.equal(s.world.minutes,initial+75);A.equal(s.rngState,777);A.equal(s.player.stamina,99);A.equal(s.world.location,'ruins');A.equal(s.table.realm.mythic.riftglass_vault.seal,80);
 A.equal(owner.privateStatus(s,get()).activeWeaves.length,1);s.world.minutes=weave.source.minute+90;A.equal(owner.privateStatus(s,get()).activeWeaves.length,0);
 const tampered=structuredClone(get()),bad=tampered.originalRiftLocalSpatial.sessions.at(-1);bad.source.skillAfter.xp++;bad.seal=hash(bad.source);A.equal(owner.verify(s,tampered),false);
 const forged=structuredClone(get());const fake=forged.originalRiftLocalSpatial.sessions.at(-1);fake.source.minute=fold.source.minute;fake.seal=hash(fake.source);A.throws(()=>Skills.timeline(forged),/overlapping/);
});
test('source gates, failure and late rollback; legacy retains original rank law',()=>{
 const f=fixture(),{s,get,phys,owner,choose,witness,ctrl}=f;
 const invalid=witness('fold',left,right,{crossesSealedBoundary:true});let before=JSON.stringify(s);
 A.throws(()=>owner.fold(s,invalid),/geometry/);A.equal(JSON.stringify(s),before);
 choose('success');const valid=witness();before=JSON.stringify(s);ctrl.history=false;
 A.throws(()=>owner.fold(s,valid),/failed source replay/);A.equal(JSON.stringify(s),before);ctrl.history=true;
 s.table.realm.mythic.riftglass_vault.phase='unstable';choose('injury');
 const failed=owner.fold(s,witness());A.equal(failed.success,false);A.equal(failed.observableInjury,true);A.equal(failed.observedLocalPosition,left);
 A.equal(phys().stamina,18);A.deepEqual(phys().wounds,[1,0,0]);A.equal(owner.privateStatus(s,get()).foldStrain,6);A.equal(owner.privateStatus(s,get()).earnedStep,2);
 A.equal(Skills.at(get(),'rift',s.world.minutes).xp,1);A.equal(owner.verify(s,get()),true);
 before=JSON.stringify(s);A.throws(()=>owner.pocket(s,{}),/measured local geometry/);A.equal(JSON.stringify(s),before);
 const old=fixture(1);old.choose('success');const result=old.owner.fold(old.s,old.witness());A.equal(result.success,true);
 A.equal(old.rows().at(-1).source.check.modifier,5);A.equal(old.rows().at(-1).source.candidateSkillRank,undefined);A.equal(old.owner.verify(old.s,old.get()),true);
});
