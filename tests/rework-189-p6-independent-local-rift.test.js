'use strict';
// Controlled earlier Sense/Anchor, presence, life and world finalization.
// Actual original Fold/Weave witness, pressure, Core, local owner and shared timeline.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 E=require('../engine'),Core=require('../rules/core'),Law=require('../rules/rift-shared-original-local-spatial-law'),
 Exterior=require('../rules/rift-shared-original-exterior-sense'),Skills=require('../rules/independent-candidate-skills'),
 Fold=require('../rules/rift-fold-step'),Weave=require('../rules/rift-boundary-weaving'),Pocket=require('../rules/rift-pocket-architecture'),Adapt=require('../rules/rift-adaptation'),DomainPC=require('../rules/rift-boundary-domain'),Build=require('../rules/build'),Projection=require('../rules/rift-early-capability');
const Mastery=require('../rules/scoped-capability-mastery');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
const actorId='emergent:person_1',id='person_1',left='Measured exterior stone on the left side',right='Measured exterior stone on the right side',end='Measured exterior stone beside the low marker';
function fixture(version=2,advanced=false,domainTrials=false){
 const p={id,actorId,originHash:'origin',name:'Test subject',status:'active',ageBand:'adult, exact birthday not established',personality:'steady',fatigue:0,rngState:1,shift:{hash:'shift'},mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:domainTrials?30:20,con:20}}};
 const base={actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:120,skillBefore:{},check:{success:true,degree:'exceptional'}};
 const earlier=Array.from({length:4},(_,day)=>row({...base,day,startMinute:day*1440+600,target:'sense',outcome:day===3?'breakthrough':'practice'}));
 const anchor=row({...base,day:4,startMinute:6360,completedAfter:true,candidate:{}});
 delete anchor.source.skillBefore;anchor.seal=hash(anchor.source);
 p.originalEarlyDisciplinePreparation={rift:{sessions:earlier}};
 p.originalRiftExteriorAnchor={completed:true,attempts:[anchor],anchor:{location:'ruins',integrity:80}};
 const w={worldSeed:15,mythic:{riftglass_vault:{phase:'quiet',charge:50,seal:80}},ecosystems:{riftglass:{pressure:30}},emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{actual:true}}}};
 const body={status:'ok',stamina:domainTrials?160:advanced?100:20,maxStamina:domainTrials?160:advanced?100:20,wounds:[0,0,0],npcOrigin:{actorId,seal:'body',location:'ruins'}};
 const s={mechanicsVersion:version,world:{location:'ruins',minutes:7800},rngState:777,player:{stamina:99},table:{realm:w,combatants:{npc_person_1:body}},log:[],chatRuntime:{scene:p.name},bag:{moss_crystal:3,ironbloom:3},pocketStock:{},debits:[]};
 const ctrl={history:true},dailyProofs=new Map();
 const get=()=>s.table.realm.emergentPeople.people[id],phys=()=>s.table.combatants.npc_person_1;
 const clock={...E,advance:(state,min)=>state.world.minutes+=min};
 let owner,walker,domain,Mana,applications;const route={routeId:'measured_route',boundaryId:'riftglass_wardline',planeId:'other_plane',entryCoordinate:'entry',arrivalCoordinate:'arrival',returnCoordinate:'return',openMinute:0,closesMinute:20000,witnessHash:'route-hash',witness:{type:'story',text:'Actual selected measured route'}};
 const shiftFor=day=>{const q={actorId,originHash:p.originHash,location:'ruins',fromDay:day,throughDay:day+5,scheduledAtDay:day};return {...q,hash:hash(q)};};
 const custody={POCKET_TRANSFER:'witnessed-independent-original-pocket-material-transfer-v1',canConsume:(s,p,g)=>Object.entries(g).every(([k,v])=>(s.bag[k]||0)>=v),consume:(s,p,g,k,w)=>{for(const [item,n] of Object.entries(g))s.bag[item]-=n;const q={actorId,goods:g,kind:k,witnessHash:hash(w),minute:s.world.minutes},seal=hash(q);s.debits.push({...q,seal});return seal;},debitProof:(s,p,seal,g,k,w,m)=>s.debits.some(x=>x.seal===seal&&x.kind===k&&x.witnessHash===w&&x.minute===m&&JSON.stringify(x.goods)===JSON.stringify(g)),pocketContents:(s,p,id)=>s.pocketStock[id]||{},canMovePocket:(s,p,space,d)=>d.direction==='store'?(s.bag[d.item]||0)>=d.units&&Object.values(s.pocketStock[space.pocketId]||{}).reduce((n,v)=>n+v,0)+d.units<=space.capacity:(s.pocketStock[space.pocketId]?.[d.item]||0)>=d.units,movePocket:(s,p,space,w)=>{const d=w.details,k=d.item,n=d.units,stock=(s.pocketStock[space.pocketId]||={}),sign=d.direction==='store'?1:-1;stock[k]=(stock[k]||0)+sign*n;s.bag[k]=(s.bag[k]||0)-sign*n;const q={pocketSeal:space.sourceSeal,witnessHash:hash(w),minute:s.world.minutes},seal=hash(q);s.debits.push({...q,seal});return seal;},pocketTransferProof:(s,p,seal,ps,w,m)=>s.debits.some(x=>x.seal===seal&&x.pocketSeal===ps&&x.witnessHash===w&&x.minute===m)};
 const pages=new Map(),custodyProof={independentStudyOptions:function*(_s,actor,id,mode,minute){const x=pages.get(actor.actorId);if(x&&x.available<=minute&&x.proof.techniqueId===id&&x.proof.variationMode===mode)yield x.proof;},independentStudyGuidance(_s,actor,id,mode,minute,claim){const x=[...this.independentStudyOptions(_s,actor,id,mode,minute)][0];return x&&JSON.stringify(x)===JSON.stringify(claim)?x:null;}};
 const deps={'./congenital-origins':require('../rules/congenital-origins'),'./congenital-phenotype':require('../rules/congenital-phenotype'),'../engine':clock, './situational-difficulty':require('../rules/situational-difficulty'),'./core':Core,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./unified':{currentNpcWoundCondition:()=>({combatantId:'npc_person_1'})},'./world':{finalizeTime:()=>{}},
 './independent-original-rift-exterior-anchor-two':{verify:()=>true},'./rift-fold-step':Fold,'./rift-boundary-weaving':Weave,'./rift-shared-original-exterior-sense':Exterior,'./rift-shared-original-local-spatial-law':Law,
 './independent-original-discipline-preparation':{chance:()=>59,candidateUsedDay:p=>Math.max(-1,...[...(p.originalRiftLocalSpatial?.sessions||[]),...(p.originalRiftLocalSpatial?.transfers||[]),...(p.originalRiftRealmJourney?.rows||[]),...(p.originalRiftBoundaryDomains?.rows||[])].map(x=>x.source.day))},'../world/simulation':{peek:s=>s.table.realm},'../world/emergent-people':{verify:()=>true},'../world/independent-person-lives':{verifyEntry:()=>true},'../world/person-presence':{resolve:(_w,_a,_s,d,_m)=>({presence:advanced?shiftFor(d):{hash:'shift'}}),historicalEmergentShift:(_p,sh)=>ctrl.history&&(advanced?sh.actorId===actorId:sh.hash==='shift')},
 '../world/cosmology-ledger':{peek:()=>({boundaries:{riftglass_wardline:{siteId:'riftglass_vault',visibility:'public',noProvenPassage:true}}}),validate:()=>true},'./scoped-capability-mastery':Mastery,'./rift-weave-capability':require('../rules/rift-weave-capability'),'./rift-domain-capability':require('../rules/rift-domain-capability'),'./rift-adaptation-capability':require('../rules/rift-adaptation-capability'),'./rift-pocket-architecture':Pocket,'./rift-adaptation':Adapt,'./independent-material-custody':custody,'./independent-original-rift-realm-walking':{awayDuring:(...a)=>walker.awayDuring(...a)},
 './independent-candidate-skills':{...Skills,verifySources:(s,p)=>owner.verify(s,p)&&(!walker||walker.verify(s,p))&&(!domain||domain.verify(s,p))&&(!applications||applications.verify(s,p))}};
 const m={exports:{}},src=Fs.readFileSync(require.resolve('../rules/independent-original-rift-local-spatial'),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);
 owner=m.exports;
 const wm={exports:{}},ws=Fs.readFileSync(require.resolve('../rules/independent-original-rift-realm-walking'),'utf8'),wd={...deps,'./rift-realm-walking':{ROUTE:'route',route:()=>({q:route,rec:{seal:'route-seal'}})},'./independent-original-rift-local-spatial':owner};
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+ws+'\n})')(k=>{if(!Object.hasOwn(wd,k))throw Error('Unexpected '+k);return wd[k];},wm,wm.exports,structuredClone);walker=wm.exports;
 function loadOwner(path,extra){const m={exports:{}},code=Fs.readFileSync(require.resolve(path),'utf8');Vm.runInThisContext('(function(require,module,exports,structuredClone){'+code+'\n})')(k=>{if(!Object.hasOwn(extra,k))throw Error('Unexpected '+k);return extra[k];},m,m.exports,structuredClone);return m.exports;}
 // Controlled earlier Arcane architecture, but actual external receipt validation and debit.
 // Controlled physical-night source boundary; actual original successor
 // recovery, chronological replay and reciprocal Mana debit are not mocked.
 const nights=new Map(),H=loadOwner('../rules/independent-later-reserve-handoff',{'node:crypto':Crypto,'./build':Build,'../world/independent-meridian-night-qi':{verifiedNight:(_s,p,q)=>q.actorId===p.actorId&&q.sourceKind==='offscreen'&&nights.has(q.originalNightSeal)&&JSON.stringify(q.originalNightSource)===JSON.stringify(nights.get(q.originalNightSeal))&&q.completedMinute===q.originalNightSource.endMinute&&q.completedDay===q.originalNightSource.completedDay}});
 const matrixVerify=(s,p)=>{const m=p.originalArcaneMatrix;if(!m)return true;let balance=35,last=m.sessions[0].source.completedMinute;const seen=new Set();for(const row of m.sessions.slice(1)){const q=row.source;if(q.origin===H.NIGHT){if(row.seal!==hash(q)||!H.validNight(s,p,'arcane',q,last,seen,balance,35,12))return false;balance=q.after;last=q.completedMinute;}else{if(!Mana.validRow(s,p,row,'matrix',3,balance,35,last,100))return false;balance=q.manaAfter;last=q.endMinute;}}return m.manaRemaining===balance;};
 function restMatrix(){
  const p=get(),r=p.originalArcaneMatrix,day=Math.floor(s.world.minutes/1440)+1;
  s.world.minutes=day*1440;
  const n=row({actorId:p.actorId,completedDay:day,endMinute:s.world.minutes,actualMinutes:480});
  nights.set(n.seal,n.source);
  const args={system:'arcane',record:r,balanceKey:'manaRemaining',capacity:35,rate:12,verify:matrixVerify},before=r.manaRemaining;
  const out=H.recover(s,p,n,'offscreen',args);
  A.equal(out?.actualRestored,Math.min(35,before+12)-before);
  A.equal(H.recover(s,p,n,'offscreen',args),null);return out;
 }
 const matrix={verify:matrixVerify,privateStatus:(s,p)=>{if(!matrixVerify(s,p))throw Error('invalid Arcane debit');return {verifiedArcaneCircle:3,currentMana:p.originalArcaneMatrix.manaRemaining,coreStability:100};}};
 Mana=loadOwner('../rules/independent-arcane-external-mana',{'node:crypto':Crypto,'./build':Build,'./rift-boundary-domain':DomainPC,'./independent-original-arcane-matrix-three':matrix});
 applications=loadOwner('../rules/independent-original-rift-anchor-applications',{...deps,'./technique-architecture':loadOwner('../rules/technique-architecture',{'./build':Build,'./independent-material-custody':custodyProof}),'./independent-original-rift-sense-observation':{readingRows:(_s,p)=>structuredClone(p.originalRiftMeasuredSense?.controlledReadings||[])},'./independent-original-rift-realm-walking':walker,'../world/independent-original-power-days':{opportunityEvidence:ctx=>structuredClone(dailyProofs.get(ctx.workDay)),verifyEvidence:(_s,_p,q)=>q.originalShiftHash===q.offscreenOpportunity.originalShiftProof.hash&&q.originalSceneHash===hash(q.offscreenOpportunity)&&JSON.stringify(q.offscreenOpportunity)===JSON.stringify(dailyProofs.get(q.day))}});
 domain=loadOwner('../rules/independent-original-rift-boundary-domain',{...deps,'./rift-boundary-domain':DomainPC,'./independent-original-rift-realm-walking':walker,'./independent-original-rift-local-spatial':owner,'./independent-arcane-external-mana':Mana,'./independent-original-higher-architectures':{usedDay:()=>false}});
 function choose(kind){for(let seed=1;seed<100000;seed++){const z={rngState:seed},c=Core.die(z,100),d=Core.die(z,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='injury'?1:20)){get().rngState=seed;return;}}throw Error('fixture seed');}
 function witness(kind='fold',from=left,to=right,overrides={}){
  const prose='A real controlled measurement of this local exterior spatial geometry.';
  const details=kind==='fold'?{origin:Fold.WITNESS,anchorId:'riftglass_exterior_wardline',fromObservedPosition:from,toObservedPosition:to,lineOfEffectMeasurement:prose,independentObstructionTest:prose,energyAndPhysicalLimit:prose,measuredPressureCountertest:prose,measuredDistanceMetres:4,safeRangeMetres:8,lineOfEffectClear:true,crossesSealedBoundary:false,crossesWorldLocation:false,segmentId:'test_segment'}:
   {origin:Weave.WITNESS,boundaryId:'riftglass_wardline',segmentId:'test_segment',mode:'reinforce',areaSquareMetres:4,supportMinutes:30,originalSpatialFabric:prose,observedLocalChange:prose,independentPressureCountertest:prose,actualEnergyLimit:prose,crossesBoundary:false,opensPortal:false,globalSealChanged:false};
  s.log.push({type:'story',day:E.day(s),time:E.clock(s),text:prose,details:{...details,actorId,location:'ruins',...overrides}});
  return {actorId,witnessIndex:s.log.length-1};
 }
 const rows=()=>get().originalRiftLocalSpatial.sessions;
 function event(origin,details){const prose='Test subject actually witnessed a controlled individual operation and its measured physical limits.';s.log.push({type:'story',text:prose,day:E.day(s),time:E.clock(s),details:{origin,actorId,location:'ruins',...details}});return {actorId,witnessIndex:s.log.length-1};}
 // Use the actual custody and teaching owners, with the same declared
 // controlled presence/world tick boundaries as the Rift applications.
 function transmissionOwners(){
  const material=loadOwner('../rules/independent-material-custody',{
   'node:crypto':Crypto,'../engine':clock,'./core':Core,'./unified':{...require('../rules/unified'),...deps['./unified']},'./world':deps['./world'],
   '../world/simulation':deps['../world/simulation'],'../world/emergent-people':{...deps['../world/emergent-people'],originalItemGiftChance:require('../world/emergent-people').originalItemGiftChance},
   '../world/person-presence':deps['../world/person-presence'],'./independent-original-rift-anchor-applications':applications,
   './independent-original-basic-techniques':{},'./independent-original-qi-strike':{}});
  const mentor=loadOwner('../rules/self-taught-basic-techniques',{
   'node:crypto':Crypto,'../engine.js':clock,'./core':Core,'./build':Build,'./world':deps['./world'],'./unified':deps['./unified'],'./earned-practice':{},'./combat':deps['./combat'],
   '../world/simulation':deps['../world/simulation'],'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],
   './independent-original-basic-techniques':{},'./independent-original-qi-strike':{},'./independent-material-custody':material});
  return {material,mentor};
 }
 return {s,get,phys,owner,choose,witness,rows,ctrl,anchor,walker,route,event,custody,domain,Mana,matrixVerify,applications,dailyProofs,pages,shiftFor,restMatrix,transmissionOwners};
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

test('Pocket V, Adaptation VI, Realm Walking VII and all three connected intermediate proofs',()=>{
 const {s,get,phys,owner,choose,witness,walker,route,event,custody,rows,domain,Mana,matrixVerify}=fixture(2,true);
 const prose='An independently measured local physical structure with known response, supply and safety limits.';
 const doFold=(from,to)=>{choose('success');return owner.fold(s,witness('fold',from,to));};
 doFold(left,right);A.equal(owner.intermediates(s,get()).length,0);
 doFold(right,left);A.equal(owner.intermediates(s,get())[0].name,'Anchored Fold Stabilisation');
 choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:360}),minutes:60}).success,true);
 const pocket=(extra={})=>event(Pocket.WITNESS,{boundaryId:'riftglass_wardline',segmentId:'test_segment',pocketId:'actual_pocket',capacityUnits:4,lifetimeHours:24,originalSpatialVolume:prose,originalStableAnchoring:prose,independentCollapseCountertest:prose,measuredEnergyAndMetabolicDemand:prose,ownershipAndMaterialProvenance:prose,accessAndRetrievalLimit:prose,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true,materials:{moss_crystal:1,ironbloom:1},...extra});
 choose('success');let bad=pocket({capacityUnits:9}),before=JSON.stringify(s);A.throws(()=>owner.pocket(s,bad),/geometry/);A.equal(JSON.stringify(s),before);
 choose('success');A.equal(owner.pocket(s,pocket()).success,true);const win=rows().at(-1);
 A.equal(s.bag.moss_crystal,2);A.equal(s.bag.ironbloom,2);A.equal(owner.privateStatus(s,get()).earnedStep,5);
 A.equal(Projection.localAt(get(),win.source.minute+179).pocket,undefined);A.equal(Projection.localAt(get(),s.world.minutes).pocket.seal,win.seal);
 const move=(direction,units=1)=>event(custody.POCKET_TRANSFER,{pocketId:'actual_pocket',direction,item:'moss_crystal',units});
 choose('success');A.equal(owner.transfer(s,move('store')).transferred,true);A.equal(s.bag.moss_crystal,1);A.equal(s.pocketStock.actual_pocket.moss_crystal,1);
 A.equal(owner.intermediates(s,get()).length,1);choose('success');A.equal(owner.transfer(s,move('retrieve')).transferred,true);
 A.equal(s.bag.moss_crystal,2);A.equal(s.pocketStock.actual_pocket.moss_crystal,0);A.equal(owner.intermediates(s,get())[1].name,'Boundary-Space Integration');
 const pc=owner.privateStatus(s,get()).pocketScopes[0];A.equal(pc.completedReturns.length,1);A.equal(pc.completedTransfers,2);A.equal(pc.completedWorkloads.length,1);A.equal(pc.completedWorkloads[0].peakUnits,1);A.equal(pc.heldUnits,0);A.equal(owner.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='pocket-construction-and-custody').degree,2);A.equal(pc.sourceSeal,win.seal);A.equal(pc.capacity,4);A.equal(owner.intermediates(s,get(),pc.completedReturns[0].completedMinute-1).length,1);
 const exposure=(focus)=>event(Adapt.WITNESS,{physiologicalExercise:{focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},boundaryId:'riftglass_wardline',environment:'spatial-pressure',measuredIndividualHumanResponse:prose,observedEnergyRegulation:prose,actualMetabolicSupply:prose,independentUnaidedBaseline:prose,independentShearCountertest:prose,recoveryObservation:prose,noSpeciesConversion:true,noPortalAccess:true,cannotNegateExtremePressure:true});
 choose('success');A.equal(owner.adaptation(s,exposure('body')).success,true);A.equal(owner.privateStatus(s,get()).earnedStep,5);A.equal(owner.privateStatus(s,get()).originalLocalPressureTolerance,0);
 s.table.realm.mythic.riftglass_vault.phase='surging';choose('success');A.equal(owner.adaptation(s,exposure('integrated')).success,true);A.equal(rows().at(-1).source.adaptationFormation.mechanism,'direct-integrated');A.equal(owner.privateStatus(s,get()).earnedStep,6);s.table.realm.mythic.riftglass_vault.phase='quiet';A.equal(owner.privateStatus(s,get()).originalLocalPressureTolerance,1);A.equal(owner.intermediates(s,get()).length,3);
 A.equal(owner.intermediates(s,get()).at(-1).name,'Realm-Pressure Harmonisation');A.deepEqual(owner.intermediates(s,get()).at(-1).sourceSeals,[rows().at(-1).seal]);
 const forgedAdapt=structuredClone(get()),changedAdapt=forgedAdapt.originalRiftLocalSpatial.sessions.at(-1);changedAdapt.source.adaptationFormation.risk=6;changedAdapt.seal=hash(changedAdapt.source);A.equal(owner.verify(s,forgedAdapt),false);A.equal(owner.privateStatus(s,get()).otherRealmImmunity,false);
 const walkWitness=kind=>({...event(walker.WITNESS,{routeId:route.routeId,kind,planeId:route.planeId,fromPlaneId:kind==='return'?route.planeId:'mortal',entryCoordinate:route.entryCoordinate,arrivalCoordinate:route.arrivalCoordinate,returnCoordinate:route.returnCoordinate,actualIndividualLegalPermission:prose,observedIndividualProtections:prose,measuredIndividualPosition:prose,privateToGM:true,noUniversalPortal:true,noProtectedVaultEntry:true,independentlyObservedForeignReturnApproach:prose}),routeId:route.routeId});
 choose('success');bad=walkWitness('enter');before=JSON.stringify(s);A.throws(()=>walker.enter(s,bad),/preparation/);A.equal(JSON.stringify(s),before);
 choose('success');A.equal(walker.prepare(s,walkWitness('prepare')).success,true);A.equal(walker.privateStatus(s,get()).earnedStep,6);
 choose('success');A.equal(walker.enter(s,walkWitness('enter')).success,true);const entry=walker.privateStatus(s,get());A.equal(entry.earnedStep,7);A.equal(entry.planeId,'other_plane');A.equal(walker.awayAt(get(),s.world.minutes),true);A.equal(s.world.location,'ruins');
 const current=Projection.historicalNpc(get(),s.world.minutes);A.equal(current.sourceSeal,entry.originalFirstEntrySeal);A.deepEqual(current.earnedEarlyStructures,['sense','anchor','fold','weave','pocket','adaptation','realm-walking']);A.ok(current.relativePermille.force>1000000);
 choose('success');A.equal(walker.returnToAnchor(s,walkWitness('return')).success,true);A.equal(walker.awayAt(get(),s.world.minutes),false);A.equal(walker.privateStatus(s,get()).earnedStep,7);
 const ownWalkRows=get().originalRiftRealmJourney.rows,ownEntry=ownWalkRows.find(x=>x.source.kind==='enter'&&x.source.check?.success).source;
 A.equal(ownEntry.walkAdaptationSupportProtocol,1);A.deepEqual(ownEntry.walkAdaptationSupport,require('../rules/rift-adaptation-capability').support(get().originalRiftLocalSpatial.sessions,ownEntry.minute,ownEntry.riskAdjustment,10));A.equal(ownEntry.check.dc,19+ownEntry.riskAdjustment-(ownEntry.walkAdaptationSupport?.controlDC??0));A.equal(ownWalkRows.at(-1).source.walkAdaptationSupport,undefined);
 {const bad=structuredClone(s),p=bad.table.realm.emergentPeople.people[get().id],r=p.originalRiftRealmJourney.rows.find(x=>x.source.kind==='enter'&&x.source.check?.success);r.source.walkAdaptationSupport={...r.source.walkAdaptationSupport,sourceSeal:'foreign'};r.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(r.source)).digest('hex');A.equal(walker.verify(bad,p),false);}
 const scope=walker.privateStatus(s,get()).routeScope;A.equal(scope.completedExcursions.length,1);A.equal(walker.privateStatus(s,get()).scopedMastery[0].degree,3);A.equal(walker.privateStatus(s,get()).scopedMastery[0].completedExcursions[0].returnSeal,scope.completedExcursions[0].returnSeal);A.equal(scope.entryWindowAvailable,true);A.equal(scope.returnWindowAvailable,false);A.equal(scope.testedDirections.enter.length,1);A.equal(scope.testedDirections.return.length,1);
 const late=structuredClone(s);late.world.minutes=route.closesMinute-10;const latePerson=late.table.realm.emergentPeople.people[get().id];A.equal(walker.privateStatus(late,latePerson).routeScope.entryWindowAvailable,false);
 const forgedTime=structuredClone(get()),forgedRow=forgedTime.originalRiftRealmJourney.rows.at(-1);forgedRow.source.plannedMinutes=5;forgedRow.seal=hash(forgedRow.source);A.equal(walker.verify(s,forgedTime),false);
 A.equal(owner.verify(s,get()),true);A.equal(walker.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);A.equal(s.table.realm.mythic.riftglass_vault.seal,80);
 A.equal(phys().stamina,63);const forged=structuredClone(get()),last=forged.originalRiftRealmJourney.rows.at(-1);last.source.skillAfter.xp++;last.seal=hash(last.source);A.equal(walker.verify(s,forged),false);
 // Candidate Domain must use the actual existing Arcane account, not a second pool.
 s.world.minutes=(Math.floor(s.world.minutes/1440)+1)*1440+600;
 const dw=(extra={})=>event(DomainPC.WITNESS,{boundaryId:'riftglass_wardline',domainId:'actual_domain',segmentId:'test_segment',mode:'reinforce',areaSquareMetres:4,durationMinutes:120,independentlyMeasuredFramework:prose,verifiedSourceEnergyPath:prose,realMetabolicSupport:prose,countermeasureAndDisruption:prose,independentRealmPressureLimit:prose,localAccessRights:prose,noRealmLawOverride:true,noProtectedBoundaryCrossing:true,noRemoteTravel:true,noUnboundedEffect:true,...extra});
 choose('success');bad=dw();before=JSON.stringify(s);A.throws(()=>domain.form(s,bad),/18 Mana/);A.equal(JSON.stringify(s),before);
 get().originalArcaneMatrix={sessions:[row({origin:'candidate-independent-later-verified-night-v1',completedMinute:s.world.minutes-60})],manaRemaining:35};
 choose('refuse');A.equal(domain.form(s,dw()).independentlyAccepted,false);A.equal(Mana.current(s,get()).mana,35);A.equal(phys().stamina,63);
 s.world.minutes+=1440;choose('success');A.equal(domain.form(s,dw()).success,true);
 const d=get().originalRiftBoundaryDomains.rows.at(-1),debit=get().originalArcaneMatrix.sessions.at(-1);
 A.equal(d.source.adaptationSupport,null);A.equal(d.source.tolerance,0);A.equal(d.source.check.dc,24);
 const badSupport=structuredClone(get()),badDomain=badSupport.originalRiftBoundaryDomains.rows.at(-1);badDomain.source.adaptationSupport={formationSeal:'foreign',sourceSeal:'foreign',testedRisk:6,testedMinutes:120,controlDC:1};badDomain.seal=hash(badDomain.source);A.equal(domain.verify(s,badSupport),false);
 A.equal(d.source.manaDebitSeal,debit.seal);A.equal(Mana.current(s,get()).mana,17);A.equal(phys().stamina,50);A.equal(s.bag.moss_crystal,0);A.equal(s.bag.ironbloom,1);
 A.equal(domain.privateStatus(s,get()).earnedStep,8);A.equal(domain.privateStatus(s,get()).activeDomains.length,1);
 A.equal(Projection.localAt(get(),d.source.minute+119).domain,undefined);A.equal(Projection.historicalNpc(get(),s.world.minutes).sourceSeal,d.seal);A.equal(Projection.historicalNpc(get(),s.world.minutes).earnedEarlyStructures.at(-1),'boundary-domain');
 A.equal(matrixVerify(s,get()),true);A.equal(domain.verify(s,get()),true);
 choose('success');A.equal(owner.fold(s,witness('fold',left,right)).success,true);A.equal(rows().at(-1).source.supportSeal,d.seal);A.equal(rows().at(-1).source.mitigation,2);
 s.table.realm.mythic.riftglass_vault.phase='unstable';choose('success');A.equal(owner.fold(s,witness('fold',right,left)).success,true);A.equal(rows().at(-1).source.riskAdjustment,6);A.equal(rows().at(-1).source.mitigation,0);
 s.table.realm.mythic.riftglass_vault.phase='quiet';s.world.minutes=d.source.minute+238;choose('success');A.equal(owner.fold(s,witness('fold',left,right)).success,true);A.equal(rows().at(-1).source.mitigation,0);A.equal(domain.privateStatus(s,get()).activeDomains.length,0);
 A.equal(domain.privateStatus(s,get()).constructionScopes[0].completed.length,1);
 const domainMastery=domain.privateStatus(s,get()).scopedMastery[0];A.equal(domainMastery.scope.stage,8);A.equal(domainMastery.scope.application,'boundary-domain-construction');A.equal(domainMastery.degree,2);A.deepEqual(domainMastery.sourceSeals,[d.seal]);
 const tamper=structuredClone(get());tamper.originalArcaneMatrix.sessions.at(-1).source.manaAfter++;A.equal(domain.verify(s,tamper),false);
 A.equal(s.player.stamina,99);A.equal(s.rngState,777);
});

test('Scoped Fold mastery is earned under varied pressure, affects only supported route and never borrows future work',()=>{
 const {s,get,phys,owner,choose,witness,rows}=fixture(2,true);
 const fold=(from,to,extra={})=>{choose('success');return owner.fold(s,witness('fold',from,to,extra));};
 fold(left,right);A.equal(owner.privateStatus(s,get()).scopedMastery[0].degree,2);
 fold(right,left);A.equal(owner.privateStatus(s,get()).scopedMastery[0].degree,3);
 const first=rows().at(-1);A.equal(Mastery.foldScopes(rows(),first.source.minute+4)[0].degree,2);
 s.table.realm.mythic.riftglass_vault.phase='unstable';
 fold(left,right);fold(right,left);
 const earned=rows().at(-1),v=owner.privateStatus(s,get()).scopedMastery[0];
 A.equal(v.degree,5);A.equal(v.name,'Stabilised practice');A.equal(v.sourceSeals.length,4);A.equal(earned.source.masteryControl,undefined);A.equal(v.currentlyApplicable,true);
 const sta=phys().stamina;
 fold(left,right);const supported=rows().at(-1);A.equal(supported.source.masteryControl.controlDC,1);A.equal(supported.source.check.dc,22);A.equal(phys().stamina,sta-2);A.equal(supported.source.actualMinutes,5);
 fold(right,end);A.equal(rows().at(-1).source.masteryControl,undefined);A.equal(owner.privateStatus(s,get()).scopedMastery.length,2);
 fold(end,right);choose('injury');A.equal(owner.fold(s,witness('fold',right,left)).success,false);
 A.equal(owner.privateStatus(s,get()).scopedMastery[0].degree,5);A.equal(owner.privateStatus(s,get()).scopedMastery[0].currentlyApplicable,false);
 const bad=structuredClone(get());const q=bad.originalRiftLocalSpatial.sessions.find(x=>x.source.masteryControl);q.source.masteryControl.sourceSeals=[earned.seal];q.seal=hash(q.source);A.equal(owner.verify(s,bad),false);
 A.equal(owner.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
});

test('Fold mastery current control cannot use stale return cycles after adverse work or exceed tested pressure',()=>{
 const d={fromObservedPosition:left,toObservedPosition:right,segmentId:'test_segment',measuredDistanceMetres:4},scopeBase={kind:'fold',anchorSeal:'anchor',site:'ruins',accepted:true,actualMinutes:5,supportSeal:null,mitigation:0,before:{foldStrain:0},after:{foldStrain:0},woundsBefore:[0,0,0],woundsAfter:[0,0,0]};
 const mk=(minute,risk,back=false,success=true)=>row({...scopeBase,minute,riskAdjustment:risk,witness:{details:{...d,fromObservedPosition:back?right:left,toObservedPosition:back?left:right}},check:{success,degree:success?'strong':'failure'}});
 const rows=[mk(0,0),mk(5,0,true),mk(10,3),mk(15,3,true)],scope=Mastery.foldScope(rows[0].source);
 A.equal(Mastery.fold(rows,scope,20).degree,5);A.equal(Mastery.foldControl(rows,mk(20,6).source),null);
 rows.push(mk(20,6),mk(25,6,true));const expanded=Mastery.foldControl(rows,mk(30,6).source);
 A.equal(expanded.controlDC,1);A.ok(expanded.sourceSeals.includes(rows[5].seal));
 rows.push(mk(30,3,false,false),mk(35,3),mk(40,3,true));
 A.equal(Mastery.fold(rows,scope,45).degree,5);A.equal(Mastery.foldControl(rows,mk(45,3).source),null);
 rows.push(mk(45,0),mk(50,0,true));A.equal(Mastery.foldControl(rows,mk(55,3).source).controlDC,1);
 A.equal(Mastery.foldControl(rows,mk(55,6).source),null);
});

test('Higher Fold mastery uses actual alternate reference execution, own active Weave and tested variation',()=>{
 const {s,get,phys,owner,choose,witness,rows}=fixture(2,true),split={method:'split',markers:['Measured interior standing reference stone'],legMetres:[1,3]},distributed={method:'distributed',markers:['Measured interior standing reference stone','Measured second interior reference stone'],legMetres:[1,1,2]};
 const fold=(from,to,pattern)=>{choose('success');return owner.fold(s,witness('fold',from,to,pattern?{referencePattern:pattern}:{}));};
 const round=pattern=>{A.equal(fold(left,right,pattern).success,true);A.equal(fold(right,left,pattern).success,true);};
 const degree=()=>owner.privateStatus(s,get()).scopedMastery[0].degree;
 choose('success');let w=witness('fold',left,right,{referencePattern:split}),before=JSON.stringify(s);
 A.throws(()=>owner.fold(s,w),/reference pattern/);A.equal(JSON.stringify(s),before);
 round();s.table.realm.mythic.riftglass_vault.phase='unstable';round();A.equal(degree(),5);
 choose('success');w=witness('fold',left,right,{referencePattern:{...split,legMetres:[1,4]}});before=JSON.stringify(s);A.throws(()=>owner.fold(s,w),/reference pattern/);A.equal(JSON.stringify(s),before);
 round(split);A.equal(degree(),6);A.equal(rows().at(-1).source.referenceResolution.coordinationDC,1);
 const learned=owner.privateStatus(s,get()).scopedMastery[0].adapted[0];A.deepEqual(learned.pattern,split);
 choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:30}),minutes:60}).success,true);const weave=rows().at(-1);
 round(split);A.equal(degree(),7);A.equal(rows().at(-1).source.referenceResolution.ownWeaveSeal,weave.seal);A.equal(rows().at(-1).source.referenceResolution.coordinationDC,0);A.equal(rows().at(-1).source.masteryControl,undefined);
 s.world.minutes=weave.source.minute+90;s.table.realm.mythic.riftglass_vault.phase='quiet';round(distributed);A.equal(degree(),8);A.equal(rows().at(-1).source.referenceResolution.coordinationDC,2);
 s.table.realm.mythic.riftglass_vault.phase='unstable';round(distributed);A.equal(degree(),8);A.equal(rows().at(-1).source.referenceResolution.coordinationDC,2);
 round(distributed);A.equal(degree(),9);A.equal(rows().at(-1).source.referenceResolution.coordinationDC,0);
 const peak=owner.privateStatus(s,get()).scopedMastery[0],last=rows().at(-1);A.equal(peak.name,'Peak mastery');A.equal(peak.peakProof.length,4);
 A.equal(Mastery.foldScopes(rows(),last.source.minute+4)[0].degree,8);A.equal(owner.privateStatus(s,get()).earnedStep,4);
 A.equal(phys().stamina,68);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
 const forged=structuredClone(get()),q=forged.originalRiftLocalSpatial.sessions.find(x=>x.source.referenceResolution?.ownWeaveSeal);q.source.referenceResolution.ownWeaveSeal='forged';q.seal=hash(q.source);A.equal(owner.verify(s,forged),false);
 A.equal(owner.verify(s,get()),true);
});

test('actual independent weave support matches pressure and full action interval, reconstruction remains local',()=>{
 const {s,get,phys,owner,choose,witness,rows}=fixture(2,true);
 choose('success');A.equal(owner.fold(s,witness()).success,true);
 choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:30}),minutes:60}).success,true);
 const first=rows().at(-1);A.equal(first.source.weaveControl,null);
 s.table.realm.mythic.riftglass_vault.phase='unstable';choose('success');A.equal(owner.fold(s,witness('fold',right,left)).success,true);
 A.equal(first.source.riskAdjustment,0);A.equal(rows().at(-1).source.riskAdjustment,6);A.equal(rows().at(-1).source.mitigation,0);A.equal(rows().at(-1).source.supportSeal,null);
 s.table.realm.mythic.riftglass_vault.phase='quiet';s.world.minutes=first.source.minute+90-2;
 choose('success');A.equal(owner.fold(s,witness('fold',left,right)).success,true);A.equal(rows().at(-1).source.mitigation,0);
 choose('success');A.equal(owner.weave(s,{...witness('weave'),minutes:60}).success,true);
 const rebuilt=rows().at(-1);A.equal(rebuilt.source.weaveControl.sourceSeal,first.seal);A.equal(rebuilt.source.check.dc,18);
 const forged=structuredClone(get()),last=forged.originalRiftLocalSpatial.sessions.at(-1);last.source.weaveControl.sourceSeal='foreign';last.seal=hash(last.source);A.equal(owner.verify(s,forged),false);
 A.equal(owner.privateStatus(s,get()).constructionScopes[0].currentConstruction.length,2);
 A.equal(s.player.stamina,99);A.equal(owner.verify(s,get()),true);
});

test('Independent active original Anchor orientation and Sense share real choice, costs and pressure-limited single use',()=>{
 const {s,get,phys,choose,event,applications}=fixture(2,true);
 const use=k=>event(applications.WITNESS,{kind:k,privateToGM:true,noVaultOrPortal:true});
 choose('success');const start=s.world.minutes,stamina=phys().stamina;
 A.equal(applications.orient(s,use('orient')).success,true);A.equal(s.world.minutes,start+10);A.equal(phys().stamina,stamina-1);A.equal(applications.privateStatus(s,get()).orientationReady,true);
 choose('refuse');A.equal(applications.sense(s,use('sense')).independentlyAccepted,false);A.equal(phys().stamina,stamina-1);A.equal(applications.privateStatus(s,get()).orientationReady,true);
 choose('success');A.equal(applications.sense(s,use('sense')).success,true);
 const rows=get().originalRiftExteriorAnchor.applications;A.equal(rows.at(-1).source.supportSeal,rows[0].seal);A.equal(phys().stamina,stamina-3);A.equal(applications.privateStatus(s,get()).orientationReady,false);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
 const bad=structuredClone(get()),r=bad.originalRiftExteriorAnchor.applications.at(-1);r.source.supportSeal='foreign';r.seal=hash(r.source);A.equal(applications.verify(s,bad),false);
 choose('success');A.equal(applications.orient(s,use('orient')).success,true);s.table.realm.mythic.riftglass_vault.phase='unstable';
 choose('success');A.equal(applications.sense(s,use('sense')).success,true);A.equal(get().originalRiftExteriorAnchor.applications.at(-1).source.supportSeal,null);
 const foreign=structuredClone(s);foreign.world.planeId='liminal';const before=JSON.stringify(foreign);A.throws(()=>applications.orient(foreign,{actorId,witnessIndex:foreign.log.length-1}),/present/);A.equal(JSON.stringify(foreign),before);
 A.equal(applications.verify(s,get()),true);
});

test('Independent Rift sensory composition uses actual prior reading, own paid acquisition and exact later activation',()=>{
 const {s,get,phys,choose,event,applications,transmissionOwners}=fixture(2,true);
 const properties={scope:'boundary',precision:true},phrase='The practitioner deliberately compares controlled boundary sensing with the original reading and tests its actual limits.';
 const use=(mode,sourceSeal,prop=properties)=>event(applications.WITNESS,{kind:'sense',privateToGM:true,noVaultOrPortal:true,
  ...(mode?{precisionComposition:{mode,sourceSeal,properties:prop},actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase}:{})});
 const rejected=args=>{const before=JSON.stringify(s);A.throws(()=>applications.sense(s,args),/sensory composition|Stamina/);A.equal(JSON.stringify(s),before);};
 rejected(use('use','foreign'));choose('success');A.equal(applications.sense(s,use()).success,true);
 const base=get().originalRiftExteriorAnchor.applications.at(-1),before=phys().stamina;
 rejected(use('develop','foreign'));rejected(use('develop',base.seal,{scope:'remote',precision:true}));
 choose('refuse');A.equal(applications.sense(s,use('develop',base.seal)).developed,false);A.equal(phys().stamina,before);A.equal(applications.privateStatus(s,get()).learnedPrecision,undefined);
 choose('success');const developedAt=s.world.minutes,result=applications.sense(s,use('develop',base.seal));
 A.equal(result.developed,true);A.equal(result.actualStaminaSpent,3);A.equal(s.world.minutes,developedAt+Exterior.READ_MINUTES);A.equal(phys().stamina,before-3);
 const earned=get().originalRiftExteriorAnchor.applications.at(-1),known=applications.privateStatus(s,get()).learnedPrecision;
 A.deepEqual(known,{originalSourceHash:earned.seal,learnedAtMinute:s.world.minutes,composition:properties});
 A.equal(earned.source.check.modifier,base.source.check.modifier);A.equal(earned.source.check.dc,16);
 A.equal(applications.historicalLearned(s,get(),known.learnedAtMinute-1,earned.seal),null);
 A.deepEqual(applications.historicalLearned(s,get(),known.learnedAtMinute,earned.seal),known);
 rejected(use('develop',base.seal));rejected(use('use',base.seal));
 choose('success');const used=applications.sense(s,use('use',earned.seal));
 A.equal(used.activated,true);A.equal(used.actualStaminaSpent,3);A.equal(phys().stamina,before-6);
 const active=get().originalRiftExteriorAnchor.applications.at(-1);A.equal(active.source.check.modifier,base.source.check.modifier+1);A.equal(active.source.check.dc,base.source.check.dc);
 A.equal(s.rngState,777);A.equal(s.player.stamina,99);A.equal(applications.verify(s,get()),true);
 const reload=JSON.parse(JSON.stringify(s));A.deepEqual(applications.privateStatus(reload,reload.table.realm.emergentPeople.people[id]).learnedPrecision,known);
 const forged=structuredClone(get()),r=forged.originalRiftExteriorAnchor.applications.at(-1);r.source.precisionComposition.sourceSeal=base.seal;r.seal=hash(r.source);A.equal(applications.verify(s,forged),false);
 // The actual learned independent form is now transmissible. No written
 // method, consent, material or receiver ability is invented by custody.
 const {material,mentor}=transmissionOwners(),learner='player:fixture';
 s.player.capabilityProfile={grouped:{source:{actorId:learner}}};s.player.inventory={marsh_reed:1};s.table.combatants.player={status:'ok'};
 const reply=(seal=earned.seal)=>{const e=event(mentor.MENTOR_WITNESS,{teacherId:actorId,learnerId:learner,techniqueId:'rift_sense',variationMode:'composed',learnedSourceHash:seal,
  decision:'accepted',medium:'dry-demonstration',actualExplanation:phrase,actualCorrection:phrase,independentTeacherReply:phrase,noActivePowerOrPaidWork:true,noAutomaticLearningOrRedistribution:true});return s.log[e.witnessIndex];};
 const readAt=s.world.minutes,teaching=mentor.mentorKnowledge(s,'rift_sense','composed',readAt,reply());
 A.deepEqual(teaching.composition,properties);A.equal(teaching.learnedSourceHash,earned.seal);A.equal(teaching.bonus,1);
 A.throws(()=>mentor.mentorKnowledge(s,'rift_sense','composed',readAt,reply(base.seal)),/no verified prior/);
 const chance=require('../world/emergent-people').originalItemGiftChance(get().personality,get().fatigue);
 for(let seed=1;seed<100000;seed++){const rng={rngState:seed};Core.die(rng,100);if(rng.rngState/4294967296<chance){get().rngState=seed;break;}}
 A.equal(material.offer(s,event(material.OFFER,{items:{marsh_reed:1}})).accepted,true);
 A.equal(s.player.inventory.marsh_reed,undefined);
 const write=seal=>event(material.MANUSCRIPT_WRITE,{decision:'accepted',techniqueId:'rift_sense',variationMode:'composed',learnedSourceHash:seal,
  actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});
 const wrong=write(base.seal),frozen=JSON.stringify(s);A.throws(()=>material.manuscriptAction(s,wrong),/learned source failed replay/);A.equal(JSON.stringify(s),frozen);
 const stock=phys().stamina,madeAt=s.world.minutes,made=material.manuscriptAction(s,write(earned.seal));
 A.equal(made.created,true);A.equal(made.page,undefined);A.equal(phys().stamina,stock-1);A.equal(s.world.minutes,madeAt+30);
 A.equal(material.held(s,get()).marsh_reed,undefined);
 const asset=material.ownedManuscript(s,actorId,actorId,made.manuscriptId);A.deepEqual(asset.composition,properties);
 const transfer=material.manuscriptAction(s,event(material.MANUSCRIPT_TRANSFER,{decision:'accepted',manuscriptId:asset.id,fromId:actorId,toId:learner,actualHandoff:phrase,independentOwnerReply:phrase,bothFreelyAgree:true,permanentPhysicalTransfer:true,noCopyOrAutomaticLearning:true}));
 A.equal(transfer.playerNowOwns,true);A.equal(transfer.noAutomaticLearning,true);
 const read=event(material.MANUSCRIPT_READ,{medium:'owned-manuscript',teacherId:actorId,learnerId:learner,techniqueId:'rift_sense',variationMode:'composed',manuscriptId:asset.id,originalCreationSeal:asset.creationSeal,actualReading:phrase,noAutomaticLearningOrRedistribution:true});
 const guidance=mentor.mentorFromIndex(s,'rift_sense','composed',s.world.minutes,read.witnessIndex);
 A.deepEqual(guidance.composition,properties);A.equal(guidance.learnedSourceHash,earned.seal);A.equal(guidance.noAutomaticLearning,true);A.equal(s.player.rift,undefined);
 const saved=JSON.parse(JSON.stringify(s));A.equal(material.verify(saved,saved.table.realm.emergentPeople.people[id]),true);
 A.deepEqual(mentor.replayMentor(saved,'rift_sense','composed',s.world.minutes,guidance,'ruins'),guidance);
});
 
test('Independent retained Rift Sense reads actual private day boundary after Anchor and Fold without another tick or free mastery',()=>{
 const {s,get,phys,owner,choose,event,witness,applications,dailyProofs,shiftFor}=fixture(2,true);
 get().regionId='riftglass';choose('success');A.equal(owner.fold(s,witness()).success,true);
 const anchorBefore=JSON.stringify(get().originalRiftExteriorAnchor.attempts),localBefore=JSON.stringify(get().originalRiftLocalSpatial);
 function daily(kind='success',site='ruins'){
  const p=get(),day=Math.floor(s.world.minutes/1440)+1,shift=shiftFor(day),proof={day,sourceRegionId:'riftglass',privatePhysicalSite:site,originalShiftProof:shift};
  dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;choose(kind);
  const ctx={actor:p,body:phys(),workDay:day,site,originalShift:shift,originalShiftHash:shift.hash,dailyActivity:{action:'practice',focus:'rift'},condition:{}};
  const time=s.world.minutes,sta=phys().stamina,skill=Skills.timeline(p).read(),log=JSON.stringify(s.log),result=applications.afterDaily(s,ctx);
  if(result){A.equal(phys().stamina,sta-result.actualStaminaSpent);A.equal(applications.afterDaily(s,ctx),null);A.equal(applications.verify(s,p),true);}
  A.equal(s.world.minutes,time);A.equal(JSON.stringify(s.log),log);A.deepEqual(Skills.timeline(p).read(),skill);A.equal(s.rngState,777);A.equal(s.player.stamina,99);return result;
 }
 A.equal(daily('success','crossing'),null);A.equal(daily('refuse').independentlyAccepted,false);
 s.table.realm.mythic.riftglass_vault.phase='unstable';A.equal(daily().success,true);
 const readings=applications.privateStatus(s,get()).completedReadings,q=get().originalRiftExteriorAnchor.applications.at(-1).source;
 A.equal(q.pressure.day,q.day+1);A.equal(q.sampledMinute,s.world.minutes);A.equal(q.check.dc,17);A.equal(q.witness,undefined);A.equal(q.supportSeal,null);A.equal(readings.at(-1).privateDaily,true);A.equal(readings.at(-1).sampledMinute,q.sampledMinute);
 A.equal(owner.privateStatus(s,get()).earnedStep,3);A.equal(JSON.stringify(get().originalRiftLocalSpatial),localBefore);A.equal(JSON.stringify(get().originalRiftExteriorAnchor.attempts),anchorBefore);
 const bad=structuredClone(get()),r=bad.originalRiftExteriorAnchor.applications.at(-1);r.source.sampledMinute--;r.seal=hash(r.source);A.equal(applications.verify(s,bad),false);
 const foreign=structuredClone(get()),f=foreign.originalRiftExteriorAnchor.applications.at(-1);f.source.offscreenOpportunity.sourceRegionId='other';f.source.originalSceneHash=hash(f.source.offscreenOpportunity);f.source.witnessHash=f.source.originalSceneHash;f.seal=hash(f.source);A.equal(applications.verify(s,foreign),false);
});

test('Private Rift sensory invention and reuse follow actual practice opportunity, changed disturbance, finite stamina and sample availability',()=>{
 const {s,get,phys,choose,event,applications,dailyProofs,shiftFor}=fixture(2,true);
 get().regionId='riftglass';
 choose('success');A.equal(applications.sense(s,event(applications.WITNESS,{kind:'sense',privateToGM:true,noVaultOrPortal:true})).success,true);
 const baseline=get().originalRiftExteriorAnchor.applications.at(-1),startStock=phys().stamina;
 function daily(phase,choice='success'){
  const p=get(),day=Math.floor(s.world.minutes/1440)+1,shift=shiftFor(day);
  s.table.realm.mythic.riftglass_vault.phase=phase;
  dailyProofs.set(day,{day,sourceRegionId:'riftglass',privatePhysicalSite:'ruins',originalShiftProof:shift});
  s.world.minutes=(day+1)*1440;choose(choice);
  const ctx={actor:p,body:phys(),workDay:day,site:'ruins',originalShift:shift,originalShiftHash:shift.hash,dailyActivity:{action:'practice',focus:'rift'},condition:{}};
  const time=s.world.minutes,log=JSON.stringify(s.log),stock=phys().stamina,result=applications.afterDaily(s,ctx);
  A.ok(result);A.equal(s.world.minutes,time);A.equal(JSON.stringify(s.log),log);A.equal(phys().stamina,stock-result.actualStaminaSpent);
  A.equal(applications.afterDaily(s,ctx),null);A.equal(applications.verify(s,p),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
  return {result,row:p.originalRiftExteriorAnchor.applications.at(-1)};
 }
 const unchanged=daily('quiet');A.equal(unchanged.result.actualStaminaSpent,2);A.equal(unchanged.result.developed,undefined);
 const refused=daily('unstable','refuse');A.equal(refused.result.developed,false);A.equal(refused.result.actualStaminaSpent,0);A.equal(applications.privateStatus(s,get()).learnedPrecision,undefined);
 const developed=daily('unstable');A.equal(developed.result.developed,true);A.equal(developed.result.actualStaminaSpent,3);
 A.equal(developed.row.source.precisionComposition.sourceSeal,unchanged.row.seal);A.equal(developed.row.source.check.modifier,baseline.source.check.modifier);
 const learned=applications.privateStatus(s,get()).learnedPrecision;
 A.equal(learned.learnedAtMinute,developed.row.source.sampledMinute);
 A.equal(applications.historicalLearned(s,get(),learned.learnedAtMinute-1,developed.row.seal),null);
 A.deepEqual(applications.historicalLearned(s,get(),learned.learnedAtMinute,developed.row.seal),learned);
 const active=daily('surging');A.equal(active.result.activated,true);A.equal(active.result.actualStaminaSpent,3);A.equal(active.row.source.check.modifier,baseline.source.check.modifier+1);
 A.equal(active.row.source.precisionComposition.sourceSeal,developed.row.seal);
 const ordinary=daily('quiet');A.equal(ordinary.result.activated,undefined);A.equal(ordinary.result.actualStaminaSpent,2);
 A.equal(phys().stamina,startStock-10);
 phys().stamina=2;const fallback=daily('unstable');A.equal(fallback.result.activated,undefined);A.equal(fallback.result.actualStaminaSpent,2);
 const reload=JSON.parse(JSON.stringify(s));A.deepEqual(applications.privateStatus(reload,reload.table.realm.emergentPeople.people[id]).learnedPrecision,learned);
 const forged=structuredClone(get()),r=forged.originalRiftExteriorAnchor.applications.find(x=>x.seal===active.row.seal);
 r.source.precisionComposition.sourceSeal=baseline.seal;r.seal=hash(r.source);A.equal(applications.verify(s,forged),false);
});

test('Early Rift Sense personal methods use the same application owner and survive actual later Anchor formation',()=>{
 const {s,get,phys,choose,event,applications,anchor,dailyProofs,shiftFor}=fixture(2,true);
 // Controlled earlier first reading and later Anchor formation boundary,
 // just as the existing fixture controls the original formation owner.
 delete get().originalRiftExteriorAnchor;
 const reading={seal:'verified-first-reading',minute:6360,end:6372,at:7200,pressure:'contained',phase:'quiet',check:{success:true,degree:'strong'},firstMeasurement:true};
 get().originalRiftMeasuredSense={successfulReading:{sourceHash:reading.seal,worldMinute:reading.at},controlledReadings:[reading]};
 get().regionId='riftglass';
 const use=(kind,properties)=>event(applications.WITNESS,{kind,privateToGM:true,noVaultOrPortal:true,...properties});
 const args=use('orient'),before=JSON.stringify(s);A.throws(()=>applications.orient(s,args),/earned Sense or Anchor/);A.equal(JSON.stringify(s),before);
 const daily=(phase)=>{const p=get(),day=Math.floor(s.world.minutes/1440)+1,shift=shiftFor(day);
  s.table.realm.mythic.riftglass_vault.phase=phase;dailyProofs.set(day,{day,sourceRegionId:'riftglass',privatePhysicalSite:'ruins',originalShiftProof:shift});
  s.world.minutes=(day+1)*1440;choose('success');
  return applications.afterDaily(s,{actor:p,body:phys(),workDay:day,site:'ruins',originalShift:shift,originalShiftHash:shift.hash,dailyActivity:{action:'practice',focus:'rift'},condition:{}});};
 A.equal(daily('quiet'),null);
 const stock=phys().stamina;A.equal(daily('unstable').developed,true);A.equal(phys().stamina,stock-3);
 const learned=applications.privateStatus(s,get()).learnedPrecision;
 A.equal(get().originalRiftExteriorAnchor,undefined);A.equal(applications.privateStatus(s,get()).orientationReady,false);
 A.equal(daily('unstable').activated,true);A.equal(daily('unstable'),null);
 const early=get().originalRiftMeasuredSense.applications;A.equal(early.length,2);A.equal(early[0].source.senseSeal,reading.seal);A.equal(early[0].source.anchorSeal,null);
 const formation=structuredClone(anchor),day=Math.floor(s.world.minutes/1440);
 formation.source.day=day;formation.source.startMinute=day*1440+600;formation.seal=hash(formation.source);
 get().originalRiftExteriorAnchor={completed:true,attempts:[formation],anchor:{location:'ruins',integrity:80}};
 s.world.minutes=(day+1)*1440;choose('success');
 const result=applications.sense(s,use('sense',{precisionComposition:{mode:'use',sourceSeal:learned.originalSourceHash,properties:learned.composition}}));
 A.equal(result.activated,true);A.equal(get().originalRiftExteriorAnchor.applications.length,1);A.equal(get().originalRiftMeasuredSense.applications.length,2);
 A.deepEqual(applications.privateStatus(s,get()).learnedPrecision,learned);
 A.equal(applications.verify(s,get()),true);A.ok(Skills.timeline(get()).usedDisciplineDay(early[0].source.day));
 const bad=structuredClone(get()),r=bad.originalRiftMeasuredSense.applications[0];r.source.senseSeal='foreign';r.seal=hash(r.source);A.equal(applications.verify(s,bad),false);
 const oldProtocol=structuredClone(get()),old=oldProtocol.originalRiftMeasuredSense.applications[0];old.source.privateProtocol=1;delete old.source.precisionComposition;old.seal=hash(old.source);A.equal(applications.verify(s,oldProtocol),false);
});
 
test('Private retained discipline decisions share one daily slot across Meridian, Soul and Rift without blocking separate witnessed intervals',()=>{
 const p={actorId,originHash:'origin'},day=8,start=day*1440+600,
  make=(origin,kind,minute,identity,offscreen,extra={})=>row({origin,kind,actorId,[identity]:'origin',day,actualMinutes:5,accepted:false,...(identity==='identityOriginHash'?{minute,candidateSkillRank:0}:{startMinute:minute}),...(offscreen?{offscreenOpportunity:{actual:true}}:{}),...extra});
 const sense=make('candidate-independent-earned-rift-anchor-application-v1','sense',start,'identityOriginHash',true),
  soul=make('source-earned-independent-soul-ethical-application-v1','perception',start+20,'identityOriginHash',true),
  qi=make('candidate-independent-meridian-scoped-circulation-v1','control',start+40,'individualOriginHash',true);
 p.originalRiftExteriorAnchor={applications:[sense]};A.equal(Skills.timeline(p).usedDisciplineDay(day),true);
 p.originalSoulHigherArchitecture={sessions:[soul]};A.throws(()=>Skills.timeline(p),/Duplicate or overlapping/);
 delete p.originalRiftExteriorAnchor;p.originalMeridianWeb={rests:[qi]};A.throws(()=>Skills.timeline(p),/Duplicate or overlapping/);
 delete p.originalSoulHigherArchitecture;p.originalRiftExteriorAnchor={applications:[sense]};A.throws(()=>Skills.timeline(p),/Duplicate or overlapping/);
 const witnessSense=make('candidate-independent-earned-rift-anchor-application-v1','sense',start,'identityOriginHash',false),
  witnessSoul=make('source-earned-independent-soul-ethical-application-v1','perception',start+20,'identityOriginHash',false);
 p.originalRiftExteriorAnchor.applications=[witnessSense];p.originalSoulHigherArchitecture={sessions:[witnessSoul]};
 A.equal(Skills.timeline(p).usedDisciplineDay(day),true);A.deepEqual(Skills.timeline(p).read(),{arcana:{rank:0,xp:0},cultivation:{rank:0,xp:0},survival:{rank:0,xp:0}});
 delete p.originalMeridianWeb;A.equal(Skills.timeline(p).usedDisciplineDay(day),false);
});
test('Pocket integration allocates each returned unit only once, supports split returns and rejects expired or foreign evidence',()=>{
 const build={pocketId:'actual',sourceSeal:'build',capacity:8,opened:100,expiresAt:200};
 const m=(sourceSeal,minute,direction,units,item='moss_crystal',pocketSeal='build')=>({sourceSeal,minute,direction,units,item,pocketSeal});
 const moves=[m('a',100,'store',3),m('b',105,'retrieve',1),m('c',110,'store',2),m('d',115,'retrieve',2)];
 const before=Law.pocketScope(build,moves,119);A.equal(before.completedReturns.length,0);
 const split=Law.pocketScope(build,moves,120);A.equal(split.completedReturns.length,1);
 A.deepEqual(split.completedReturns[0],{storeSeal:'a',retrieveSeal:'d',completedMinute:120,returnedUnits:3,retrievals:[{retrieveSeal:'b',units:1,completedMinute:110},{retrieveSeal:'d',units:2,completedMinute:120}]});
 const next=Law.pocketScope(build,[...moves,m('e',120,'retrieve',2)],125);
 A.deepEqual(next.completedReturns.map(x=>x.storeSeal),['a','c']);A.equal(next.completedReturns[1].retrieveSeal,'e');
 const crossed=Law.pocketScope(build,[m('f',100,'store',1),m('g',105,'store',2),m('h',110,'retrieve',3)],115);
 A.equal(crossed.completedReturns.length,2);A.equal(crossed.completedReturns[0].retrievals[0].units,1);A.equal(crossed.completedReturns[1].retrievals[0].units,2);
 const invalid=Law.pocketScope(build,[m('f',100,'store',1),m('wrong',105,'retrieve',1,'ironbloom'),m('foreign',110,'retrieve',1,'moss_crystal','other'),m('expired',198,'retrieve',1)],210);
 A.equal(invalid.completedReturns.length,0);A.equal(invalid.completedTransfers,1);
});

test('Independent witnessed Weave construction design is replayed by the original owner and rejects foreign design without cost',()=>{
 const {s,get,phys,owner,choose,witness,rows}=fixture(2,true);
 choose('success');A.equal(owner.fold(s,witness()).success,true);choose('success');A.equal(owner.weave(s,{...witness('weave'),minutes:60}).success,true);const base=rows().at(-1);
 s.world.minutes+=30;
 const design={purpose:'innovation',method:'partitioned-flow',designId:'local_design',baseSeal:base.seal,cells:[{id:'left_cell',area:2},{id:'right_cell',area:2}],independentDesign:'Original individually measured partitioned local flow geometry.',countertest:'Observed independent local failure limits for the two cells.'};
 choose('success');let w=witness('weave',left,right,{constructionDesign:{...design,baseSeal:'foreign'}}),before=JSON.stringify(s);
 A.throws(()=>owner.weave(s,{...w,minutes:60}),/reference pattern/);A.equal(JSON.stringify(s),before);
 choose('success');const stamina=phys().stamina,time=s.world.minutes;
 A.equal(owner.weave(s,{...witness('weave',left,right,{constructionDesign:design}),minutes:60}).success,true);
 const win=rows().at(-1);A.equal(win.source.constructionDesignResolution.baseSeal,base.seal);A.equal(win.source.constructionDesignProtocol,1);A.equal(phys().stamina,stamina-4);A.equal(s.world.minutes,time+60);A.equal(owner.verify(s,get()),true);
 A.ok(owner.privateStatus(s,get()).constructionScopes[0].mastery.degree<8);
 const bad=structuredClone(get()),r=bad.originalRiftLocalSpatial.sessions.at(-1);r.source.constructionDesignResolution.cells[0].area++;r.seal=hash(r.source);A.equal(owner.verify(s,bad),false);
});

test('Independent original Weave construction earns complete I–IX on actual scoped work and changed-duration countertest',()=>{
 const {s,get,phys,owner,choose,witness,rows}=fixture(2,true);
 choose('success');A.equal(owner.fold(s,witness()).success,true);
 function build(duration,phase,design){
  s.table.realm.mythic.riftglass_vault.phase=phase;
  choose('success');const before=phys().stamina,now=s.world.minutes;
  A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:duration,...(design?{constructionDesign:design}:{})}),minutes:60}).success,true);
  A.equal(phys().stamina,before-4);A.equal(s.world.minutes,now+60);return rows().at(-1);
 }
 function wait(r){s.world.minutes=r.source.minute+r.source.actualMinutes+r.source.witness.details.supportMinutes;}
 const view=()=>owner.privateStatus(s,get()).constructionScopes[0].mastery;
 let r=build(30,'quiet');A.equal(view().degree,2);wait(r);
 r=build(60,'quiet');A.equal(view().degree,5);wait(r);
 const adaptive=build(60,'surging');A.equal(adaptive.source.riskAdjustment,3);A.equal(view().degree,6);
 choose('success');A.equal(owner.fold(s,witness('fold',right,left)).success,true);const consumer=rows().at(-1);
 A.equal(consumer.source.supportSeal,adaptive.seal);A.equal(view().degree,7);wait(adaptive);
 const pattern={purpose:'innovation',method:'partitioned-flow',designId:'independent_partition',baseSeal:adaptive.seal,cells:[{id:'left_cell',area:2},{id:'right_cell',area:2}],independentDesign:'Actual individually devised local spatial partitions with shared flow.',countertest:'Actual measured local separate partition control and failure limit.'};
 const innovation=build(30,'surging',pattern);A.equal(view().degree,8);wait(innovation);
 const peak=build(60,'surging',{...pattern,purpose:'countertest',baseSeal:innovation.seal,countertest:'Actual longer sustained independent countertest of the same partitions.'});
 A.equal(peak.source.check.degree,'exceptional');A.equal(view().degree,9);
 A.deepEqual(view().peaks[0].sourceSeals,[adaptive.seal,consumer.seal,innovation.seal,peak.seal]);
 const mastered=owner.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='boundary-weave-construction');
 A.equal(mastered.degree,9);A.equal(owner.verify(s,get()),true);A.equal(owner.privateStatus(s,get()).earnedStep,4);
 A.equal(s.rngState,777);A.equal(s.player.stamina,99);
});

test('Independent Domain I–IX conserves paid construction and actual successor reserve recovery across repeated source-owned operations',()=>{
 const {s,get,phys,owner,choose,witness,rows,walker,route,event,domain,Mana,matrixVerify,restMatrix}=fixture(2,true,true);
 const prose='Actual independently witnessed local geometry with measured physical failure limits and individual protections.';
 s.bag={moss_crystal:11,ironbloom:6};
 choose('success');A.equal(owner.fold(s,witness()).success,true);
 choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:360}),minutes:60}).success,true);
 choose('success');A.equal(owner.pocket(s,event(Pocket.WITNESS,{boundaryId:'riftglass_wardline',segmentId:'test_segment',pocketId:'actual_pocket',capacityUnits:4,lifetimeHours:24,originalSpatialVolume:prose,originalStableAnchoring:prose,independentCollapseCountertest:prose,measuredEnergyAndMetabolicDemand:prose,ownershipAndMaterialProvenance:prose,accessAndRetrievalLimit:prose,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true,materials:{moss_crystal:1,ironbloom:1}})).success,true);
 function expose(focus,phase,minutes,design){
  s.table.realm.mythic.riftglass_vault.phase=phase;choose('success');
  const w=event(Adapt.WITNESS,{physiologicalExercise:{focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},boundaryId:'riftglass_wardline',environment:'spatial-pressure',measuredIndividualHumanResponse:prose,observedEnergyRegulation:prose,actualMetabolicSupply:prose,independentUnaidedBaseline:prose,independentShearCountertest:prose,recoveryObservation:prose,noSpeciesConversion:true,noPortalAccess:true,cannotNegateExtremePressure:true,...(design?{regulationDesign:design}:{})});
  const before=s.world.minutes,sta=phys().stamina;
  A.equal(owner.adaptation(s,{...w,minutes}).success,true);A.equal(s.world.minutes,before+minutes);A.equal(phys().stamina,sta-(3+Math.ceil(minutes/90)));return rows().at(-1);
 }
 expose('body','quiet',60);expose('energy','quiet',60);
 const integrated=expose('integrated','surging',120);A.equal(owner.privateStatus(s,get()).scopedMastery.find(x=>x.scope.stage===6).degree,6);
 A.equal(owner.privateStatus(s,get()).earnedStep,6);s.table.realm.mythic.riftglass_vault.phase='quiet';
 const travel=kind=>({...event(walker.WITNESS,{routeId:route.routeId,kind,planeId:route.planeId,fromPlaneId:kind==='return'?route.planeId:'mortal',entryCoordinate:route.entryCoordinate,arrivalCoordinate:route.arrivalCoordinate,returnCoordinate:route.returnCoordinate,actualIndividualLegalPermission:prose,observedIndividualProtections:prose,measuredIndividualPosition:prose,privateToGM:true,noUniversalPortal:true,noProtectedVaultEntry:true,independentlyObservedForeignReturnApproach:prose}),routeId:route.routeId});
 choose('success');A.equal(walker.prepare(s,travel('prepare')).success,true);
 choose('success');A.equal(walker.enter(s,travel('enter')).success,true);
 choose('success');A.equal(walker.returnToAnchor(s,travel('return')).success,true);A.equal(walker.awayAt(get(),s.world.minutes),false);
 s.world.minutes=(Math.floor(s.world.minutes/1440)+1)*1440+600;
 get().originalArcaneMatrix={sessions:[row({origin:'candidate-independent-later-verified-night-v1',completedMinute:s.world.minutes-60})],manaRemaining:35};
 const segment='independent_domain_span',view=()=>domain.privateStatus(s,get()).constructionScopes[0].mastery;
 let count=0,restored=0,spent=0;
 function construct(duration,phase,design){
  while(Mana.current(s,get()).mana<18){const r=restMatrix();restored+=r.actualRestored;}
  const day=Math.floor(s.world.minutes/1440);
  if(count>0){const previous=get().originalRiftBoundaryDomains.rows.at(-1).source.day;if(day<=previous)s.world.minutes=(previous+1)*1440+600;else s.world.minutes=day*1440+600;}
  s.table.realm.mythic.riftglass_vault.phase=phase;
  const w=event(DomainPC.WITNESS,{boundaryId:'riftglass_wardline',domainId:'actual_partition_domain_'+(++count),segmentId:segment,mode:'reinforce',areaSquareMetres:4,durationMinutes:duration,independentlyMeasuredFramework:prose,verifiedSourceEnergyPath:prose,realMetabolicSupport:prose,countermeasureAndDisruption:prose,independentRealmPressureLimit:prose,localAccessRights:prose,noRealmLawOverride:true,noProtectedBoundaryCrossing:true,noRemoteTravel:true,noUnboundedEffect:true,...(design?{constructionDesign:design}:{})});
  choose('success');const start=s.world.minutes,sta=phys().stamina,mana=Mana.current(s,get()).mana,goods=structuredClone(s.bag);
  A.equal(domain.form(s,w).success,true);spent+=18;
  A.equal(s.world.minutes,start+120);A.equal(phys().stamina,sta-13);A.equal(Mana.current(s,get()).mana,mana-18);
  A.equal(s.bag.moss_crystal,goods.moss_crystal-2);A.equal(s.bag.ironbloom,goods.ironbloom-1);
  const r=get().originalRiftBoundaryDomains.rows.at(-1);A.equal(r.source.manaDebitSeal,get().originalArcaneMatrix.sessions.at(-1).seal);
  A.equal(matrixVerify(s,get()),true);A.equal(domain.verify(s,get()),true);return r;
 }
 construct(60,'quiet');A.equal(view().degree,2);
 construct(120,'quiet');A.equal(view().degree,5);
 const adaptive=construct(120,'surging');A.equal(adaptive.source.risk,3);A.equal(view().degree,6);
 choose('success');A.equal(owner.fold(s,witness('fold',right,left,{segmentId:segment})).success,true);
 const support=rows().at(-1);A.equal(support.source.supportSeal,adaptive.seal);A.equal(support.source.mitigation,2);A.equal(view().degree,7);
 const design={purpose:'innovation',method:'partitioned-flow',designId:'independent_domain_design',baseSeal:adaptive.seal,cells:[{id:'east_cell',area:2},{id:'west_cell',area:2}],independentDesign:'Personally measured coordinated cells in an original bounded local Domain.',countertest:'Actual local measured partition control and separate failure countertest.'};
 const innovation=construct(60,'surging',design);A.equal(view().degree,8);
 const peak=construct(120,'surging',{...design,purpose:'countertest',baseSeal:innovation.seal,countertest:'Actual increased duration independent test of the same local partitions.'});
 A.equal(peak.source.check.degree,'exceptional');A.equal(view().degree,9);A.deepEqual(view().peaks[0].sourceSeals,[adaptive.seal,support.seal,innovation.seal,peak.seal]);
 A.equal(spent,90);A.equal(Mana.current(s,get()).mana,35+restored-spent);A.deepEqual(s.bag,{moss_crystal:0,ironbloom:0});
 const r=domain.privateStatus(s,get());A.equal(r.earnedStep,8);A.equal(r.scopedMastery[0].degree,9);A.equal(r.scopedMastery[0].noGlobalSpatialControl,true);
 A.equal(r.adaptationMastery[0].degree,7);
 const personal={purpose:'innovation',method:'phased-regulation',designId:'independent_phased_regulation',baseSeal:integrated.seal,bodyMinutes:30,energyMinutes:30,integratedMinutes:30,observation:prose,countertest:'Actual measured phased physiological and energetic control within one integrated exposure.'};
 const personalRow=expose('integrated','surging',90,personal);A.equal(domain.privateStatus(s,get()).adaptationMastery[0].degree,8);
 const masteryPeak=expose('integrated','surging',120,{...personal,purpose:'countertest',baseSeal:personalRow.seal,integratedMinutes:60,countertest:'Actual longer integrated phase of the same measured physiological allocation.'});
 const full=domain.privateStatus(s,get()).adaptationMastery[0];A.equal(masteryPeak.source.check.degree,'exceptional');A.equal(full.degree,9);A.equal(full.peaks[0].sourceSeal,masteryPeak.seal);
 const alteredPerson=structuredClone(get()),alteredRow=alteredPerson.originalRiftLocalSpatial.sessions.at(-1);alteredRow.source.regulationDesignResolution.energyMinutes++;alteredRow.seal=hash(alteredRow.source);A.equal(owner.verify(s,alteredPerson),false);
 for(const field of ['manaDebitSeal','materialDebitSeal']){
  const bad=structuredClone(get()),history=bad.originalRiftBoundaryDomains.rows,last=history.at(-1);
  last.source[field]=history[0].source[field];last.seal=hash(last.source);A.equal(domain.verify(s,bad),false);
 }
 A.equal(s.player.stamina,99);A.equal(s.rngState,777);A.equal(domain.verify(s,get()),true);A.equal(owner.verify(s,get()),true);
});

test('Pocket mastery derives from conserved complete workloads, varied paid builds and adapted full capacity, not transfer fragments',()=>{
 const builds=[],moves=[];
 function build(id,start,capacity,risk,success=true,segmentId='span'){
  const q={kind:'pocket-construction',minute:start,minutes:180,segmentId,pocketId:id,capacity,lifetime:24,riskAdjustment:risk,weaveEnvelopeProtocol:1,weaveSourceSeal:'weave_'+id,check:{success,degree:success?'exceptional':'failure'}};
  const r={seal:id,source:q};builds.push(r);return r;
 }
 function move(id,minute,direction,units,item='moss_crystal'){
  const r={sourceSeal:'move_'+moves.length,pocketSeal:id,minute,direction,units,item};moves.push(r);return r;
 }
 function view(minute){
  const scopes=builds.filter(x=>x.source.check.success&&x.source.minute+180<=minute).map(x=>Law.pocketScope({pocketId:x.seal,sourceSeal:x.seal,capacity:x.source.capacity,opened:x.source.minute+180,expiresAt:x.source.minute+180+1440},moves,minute));
  return Law.pocketMastery(builds,scopes,minute).find(x=>x.scope.segmentId==='span');
 }
 build('a',0,2,0);A.equal(view(180).degree,2);
 move('a',180,'store',2);move('a',185,'retrieve',1);A.equal(view(190).completedWorkloads.length,0);
 move('a',190,'retrieve',1);A.equal(view(195).completedWorkloads.length,1);A.equal(view(195).degree,2);
 move('a',195,'store',1);move('a',200,'retrieve',1);A.equal(view(205).degree,4);
 build('b',210,3,0);move('b',390,'store',3);move('b',395,'retrieve',3);A.equal(view(400).degree,5);
 build('c',405,3,3);move('c',585,'store',2);move('c',590,'store',1,'ironbloom');move('c',595,'retrieve',2);move('c',600,'retrieve',1,'ironbloom');
 A.equal(view(604).degree,5);const peak=view(605);A.equal(peak.degree,7);A.equal(peak.integrations[0].constructionSeal,'c');A.ok(peak.integrations[0].sourceSeals.includes('weave_c'));
 build('foreign',610,8,6,true,'other_span');A.equal(view(790).degree,7);
 move('c',610,'store',1);A.equal(view(2024).currentDegree,7);A.equal(view(2025).currentDegree,0);A.equal(view(2025).degree,7);
 build('failed',2100,3,3,false);A.equal(view(2280).degree,7);A.equal(view(2280).currentDegree,0);
 A.equal(view(2280).noAdditionalNumericalBenefit,true);
});

test('Personal pocket design requires exact prior source and full mixed-load return; changed envelope earns IX',()=>{
 const builds=[],moves=[];
 function build(id,start,capacity,risk,lifetime=24,design){
  const q={kind:'pocket-construction',minute:start,minutes:180,segmentId:'span',capacity,lifetime,riskAdjustment:risk,weaveEnvelopeProtocol:1,weaveSourceSeal:'weave_'+id,check:{success:true,degree:'exceptional'},witness:{details:{segmentId:'span',capacityUnits:capacity,lifetimeHours:lifetime,...(design?{storageDesign:design}:{})}}};
  if(design){const proof=Law.pocketDesign(builds,q);A.ok(proof);q.storageDesignProtocol=1;q.storageDesignResolution=proof;}
  builds.push({seal:id,source:q});
 }
 function work(id,start,a,b=0){
  for(const [i,[direction,item,units]] of [...[['store','moss_crystal',a]],...(b?[['store','ironbloom',b]]:[]),['retrieve','moss_crystal',a],...(b?[['retrieve','ironbloom',b]]:[])].entries())moves.push({sourceSeal:id+'_'+start+'_'+i,pocketSeal:id,minute:start+i*5,direction,item,units});
 }
 function view(minute){return Law.pocketMastery(builds,builds.filter(x=>x.source.minute+180<=minute).map(x=>Law.pocketScope({pocketId:x.seal,sourceSeal:x.seal,capacity:x.source.capacity,opened:x.source.minute+180,expiresAt:x.source.minute+180+x.source.lifetime*60},moves,minute)),minute)[0];}
 build('a',0,2,0);work('a',180,2);build('b',200,3,0);work('b',380,3);build('c',400,3,3);work('c',580,2,1);A.equal(view(600).degree,7);
 const design={purpose:'innovation',method:'separated-loads',designId:'personal_load',baseSeal:'c',allocation:{moss_crystal:2,ironbloom:1},observation:'Individually measured separated material load control and access paths.',countertest:'Actual measured local mixed material retrieval and storage stability.'};
 build('d',620,3,3,24,design);work('d',800,3);A.equal(view(810).degree,7);work('d',815,2,1);A.equal(view(835).degree,8);
 const peak={...design,purpose:'countertest',baseSeal:'d',countertest:'Actual independent longer lifetime countertest of the same storage design.'};
 A.equal(Law.pocketDesign(builds,{minute:850,riskAdjustment:3,witness:{details:{segmentId:'span',capacityUnits:3,lifetimeHours:24,storageDesign:peak}}}),false);
 build('e',850,3,3,48,peak);work('e',1030,2,1);A.equal(view(1050).degree,8);work('e',2470,2,1);A.equal(view(2489).degree,8);A.equal(view(2490).degree,9);A.equal(view(2490).peaks[0].constructionSeal,'e');
});

test('Independent Pocket I–IX uses original paid construction, exact capacity, real material transfers and personal design replay',()=>{
 const {s,get,phys,owner,choose,witness,rows,event,custody}=fixture(2,true,true);
 const prose='Actual individually measured bounded pocket geometry and material control with independent countertest.',segment='independent_pocket_mastery';
 s.bag={moss_crystal:9,ironbloom:9};
 choose('success');A.equal(owner.fold(s,witness()).success,true);
 let count=0,lastWeaveEnd=0;
 const view=()=>owner.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='pocket-construction-and-custody'&&x.scope.segmentId===segment);
 function construct(capacity,phase,allocation,design){
  if(s.world.minutes<lastWeaveEnd)s.world.minutes=lastWeaveEnd;
  s.table.realm.mythic.riftglass_vault.phase=phase;
  choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{segmentId:segment,supportMinutes:360}),minutes:60}).success,true);
  const weave=rows().at(-1);lastWeaveEnd=s.world.minutes+360;
  const pocketId='mastery_pocket_'+(++count),details={boundaryId:'riftglass_wardline',segmentId:segment,pocketId,capacityUnits:capacity,lifetimeHours:24,originalSpatialVolume:prose,originalStableAnchoring:prose,independentCollapseCountertest:prose,measuredEnergyAndMetabolicDemand:prose,ownershipAndMaterialProvenance:prose,accessAndRetrievalLimit:prose,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true,materials:{moss_crystal:1,ironbloom:1},...(design?{storageDesign:design}:{})};
  if(design){
   choose('success');const invalid=event(Pocket.WITNESS,{...details,storageDesign:{...design,baseSeal:'foreign'}}),before=JSON.stringify(s);
   A.throws(()=>owner.pocket(s,invalid),/reference pattern/);A.equal(JSON.stringify(s),before);
  }
  const w=event(Pocket.WITNESS,details);choose('success');const now=s.world.minutes,sta=phys().stamina,bag=structuredClone(s.bag);
  A.equal(owner.pocket(s,w).success,true);A.equal(s.world.minutes,now+180);A.equal(phys().stamina,sta-6);A.equal(s.bag.moss_crystal,bag.moss_crystal-1);A.equal(s.bag.ironbloom,bag.ironbloom-1);
  const built=rows().at(-1);A.equal(built.source.supportSeal,weave.seal);
  const original=structuredClone(s.bag);
  for(const direction of ['store','retrieve'])for(const [item,units] of Object.entries(allocation)){
   choose('success');const start=s.world.minutes,stock=phys().stamina;
   A.equal(owner.transfer(s,event(custody.POCKET_TRANSFER,{pocketId,direction,item,units})).transferred,true);A.equal(s.world.minutes,start+5);A.equal(phys().stamina,stock-1);
  }
  A.deepEqual(s.bag,original);A.ok(Object.values(s.pocketStock[pocketId]).every(n=>n===0));A.equal(owner.verify(s,get()),true);
  return built;
 }
 construct(2,'quiet',{moss_crystal:2});A.equal(view().degree,2);
 construct(3,'quiet',{moss_crystal:3});A.equal(view().degree,5);
 const adapted=construct(3,'surging',{moss_crystal:2,ironbloom:1});A.equal(view().degree,7);
 const design={purpose:'innovation',method:'separated-loads',designId:'independent_mixed_load',baseSeal:adapted.seal,allocation:{moss_crystal:2,ironbloom:1},observation:prose,countertest:'Actual mixed material control under personally measured original storage design.'};
 const innovation=construct(3,'surging',design.allocation,design);A.equal(view().degree,8);
 const peak=construct(4,'surging',{moss_crystal:2,ironbloom:2},{...design,purpose:'countertest',baseSeal:innovation.seal,allocation:{moss_crystal:2,ironbloom:2},countertest:'Actual measured greater simultaneous material load under the same original storage design.'});
 A.equal(peak.source.check.degree,'exceptional');A.equal(view().degree,9);A.equal(view().peaks[0].constructionSeal,peak.seal);A.deepEqual(s.bag,{moss_crystal:4,ironbloom:4});
 A.equal(owner.privateStatus(s,get()).earnedStep,5);
 const forged=structuredClone(get()),altered=forged.originalRiftLocalSpatial.sessions.at(-1);altered.source.storageDesignResolution.allocation.ironbloom++;altered.seal=hash(altered.source);A.equal(owner.verify(s,forged),false);
 A.equal(s.player.stamina,99);A.equal(s.rngState,777);
});

test('Adaptation scoped mastery requires actual integrated exposure, changed pressure and exact completed Domain use',()=>{
 const Cap=require('../rules/rift-adaptation-capability'),rows=[];
 function exposure(seal,minute,focus,risk,minutes=60,formed=false,success=true){
  const ex={focus,sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},q={kind:'adaptation',minute,actualMinutes:minutes,plannedMinutes:minutes,riskAdjustment:risk,accepted:true,check:{success,degree:success?'exceptional':'failure'},adaptationExercise:ex,witness:{details:{physiologicalExercise:ex}},woundsBefore:[0,0,0],woundsAfter:[0,0,0]};
  if(formed)q.adaptationFormation={mechanism:'direct-integrated',sourceSeals:[],risk,minutes};
  rows.push({seal,source:q});
 }
 exposure('a',0,'body',0);A.equal(Cap.mastery(rows,60)[0].degree,2);
 exposure('b',60,'energy',0);A.equal(Cap.mastery(rows,120)[0].degree,5);
 exposure('c',120,'integrated',3,120,true);A.equal(Cap.mastery(rows,240)[0].degree,6);
 const support=Cap.support(rows,250,3,120),consumer={seal:'domain',source:{kind:'domain',minute:250,actualMinutes:120,risk:3,accepted:true,check:{success:true},adaptationSupport:support}};
 A.equal(Cap.mastery(rows,369,[consumer])[0].degree,6);A.equal(Cap.mastery(rows,370,[consumer])[0].degree,7);
 for(const patch of [{risk:6},{minute:200},{adaptationSupport:{...support,sourceSeal:'foreign'}},{actualMinutes:121},{check:{success:false}}])A.equal(Cap.mastery(rows,400,[{...consumer,source:{...consumer.source,...patch}}])[0].degree,6);
 const personal={purpose:'innovation',method:'phased-regulation',designId:'personal_regulation',baseSeal:'c',bodyMinutes:20,energyMinutes:20,integratedMinutes:20,observation:'Personally measured phased biological and energy regulation allocation.',countertest:'Actual measured integrated exposure with the personally designed allocation.'};
 function designTrial(seal,minute,minutes,design){
  exposure(seal,minute,'integrated',3,minutes);
  const q=rows.at(-1).source;q.witness.details.regulationDesign=design;
  const proof=Cap.regulationDesign(rows.slice(0,-1),q);A.ok(proof);q.regulationDesignProtocol=1;q.regulationDesignResolution=proof;
 }
 A.equal(Cap.regulationDesign(rows,{minute:400,plannedMinutes:60,riskAdjustment:3,witness:{details:{physiologicalExercise:rows[2].source.adaptationExercise,regulationDesign:{...personal,bodyMinutes:21}}}}),false);
 designTrial('innovation',400,60,personal);A.equal(Cap.mastery(rows,460,[consumer])[0].degree,8);A.equal(Cap.mastery(rows,460,[])[0].degree,6);
 designTrial('peak',470,90,{...personal,purpose:'countertest',baseSeal:'innovation',integratedMinutes:50,countertest:'Actual independently measured longer integrated regulation phase and pressure workload.'});
 A.equal(Cap.mastery(rows,559,[consumer])[0].degree,8);A.equal(Cap.mastery(rows,560,[consumer])[0].degree,9);
 exposure('failure',600,'integrated',3,60,false,false);
 const adverse=Cap.mastery(rows,660,[consumer])[0];A.equal(adverse.degree,9);A.equal(adverse.currentDegree,0);A.equal(Cap.support(rows,660,3,120),null);
 A.equal(adverse.noAdditionalNumericalBenefit,true);
});


test('Independent Realm Walking I–IX uses real owner crossings, voluntary decisions and measured directional peak',()=>{
 const {s,get,phys,owner,choose,witness,rows,event,walker,route}=fixture(2,true,true);
 const prose='Actual individually measured local geometry and physiological response within the original boundary.';
 choose('success');A.equal(owner.fold(s,witness()).success,true);
 choose('success');A.equal(owner.weave(s,{...witness('weave',left,right,{supportMinutes:360}),minutes:60}).success,true);
 const pocket=event(Pocket.WITNESS,{boundaryId:'riftglass_wardline',segmentId:'test_segment',pocketId:'walk_test_pocket',capacityUnits:2,lifetimeHours:24,originalSpatialVolume:prose,originalStableAnchoring:prose,independentCollapseCountertest:prose,measuredEnergyAndMetabolicDemand:prose,ownershipAndMaterialProvenance:prose,accessAndRetrievalLimit:prose,noLivingStorage:true,noPortalTransit:true,noRealmEntry:true,materials:{moss_crystal:1,ironbloom:1}});
 choose('success');A.equal(owner.pocket(s,pocket).success,true);
 const pressure=phase=>{s.table.realm.mythic.riftglass_vault.phase=phase;};
 const exposure=()=>event(Adapt.WITNESS,{physiologicalExercise:{focus:'integrated',sameIndividual:true,unassisted:true,verifiedRecoveryBoundary:true},boundaryId:'riftglass_wardline',environment:'spatial-pressure',measuredIndividualHumanResponse:prose,observedEnergyRegulation:prose,actualMetabolicSupply:prose,independentUnaidedBaseline:prose,independentShearCountertest:prose,recoveryObservation:prose,noSpeciesConversion:true,noPortalAccess:true,cannotNegateExtremePressure:true});
 pressure('surging');choose('success');A.equal(owner.adaptation(s,exposure()).success,true);
 pressure('unstable');choose('success');A.equal(owner.adaptation(s,exposure()).success,true);
 A.equal(owner.privateStatus(s,get()).earnedStep,6);
 A.ok(require('../rules/rift-adaptation-capability').support(rows(),s.world.minutes,6,10));
 const view=()=>walker.privateStatus(s,get()).scopedMastery[0];
 const action=(kind,design)=>({...event(walker.WITNESS,{routeId:route.routeId,kind,planeId:route.planeId,fromPlaneId:kind==='return'?route.planeId:'mortal',entryCoordinate:route.entryCoordinate,arrivalCoordinate:route.arrivalCoordinate,returnCoordinate:route.returnCoordinate,actualIndividualLegalPermission:prose,observedIndividualProtections:prose,measuredIndividualPosition:prose,privateToGM:true,noUniversalPortal:true,noProtectedVaultEntry:true,independentlyObservedForeignReturnApproach:prose,...(design?{passageDesign:design}:{})}),routeId:route.routeId});
 pressure('quiet');choose('success');const initial=s.world.minutes,stock=phys().stamina;
 A.equal(walker.prepare(s,{...action('prepare'),minutes:45}).success,true);A.equal(s.world.minutes,initial+45);A.equal(phys().stamina,stock-4);A.equal(view().degree,2);
 function cross(enterPhase,returnPhase,expected,design){
  pressure(enterPhase);const from=s.world.minutes,stamina=phys().stamina;
  const request=design?{...design,returnByMinute:from+30}:undefined;
  choose('success');A.equal(walker.enter(s,action('enter',request)).success,true);
  const entry=get().originalRiftRealmJourney.rows.at(-1);
  A.equal(s.world.minutes,from+10);A.equal(phys().stamina,stamina-5);A.equal(walker.awayAt(get(),s.world.minutes),true);
  A.ok(entry.source.walkAdaptationSupport);A.equal(entry.source.check.degree,'exceptional');A.ok(view().degree<expected);
  pressure(returnPhase);choose('success');A.equal(walker.returnToAnchor(s,action('return')).success,true);
  A.equal(s.world.minutes,from+20);A.equal(phys().stamina,stamina-9);A.equal(walker.awayAt(get(),s.world.minutes),false);
  A.equal(view().degree,expected);A.equal(walker.verify(s,get()),true);return entry;
 }
 cross('quiet','quiet',3);cross('surging','surging',5);const integrated=cross('unstable','unstable',7);
 const design={method:'directional-pressure-plan',purpose:'innovation',designId:'independent_directional_method',baseEntrySeal:integrated.seal,entryRisk:3,returnRisk:6,observation:prose,countertest:'Complete a real asymmetric crossing and return within the originally measured route.'};
 pressure('surging');choose('refuse');const refusedStart=s.world.minutes,refusedStock=phys().stamina;
 const refusal=walker.enter(s,action('enter',{...design,returnByMinute:refusedStart+30}));A.equal(refusal.independentlyAccepted,false);A.equal(s.world.minutes,refusedStart+5);A.equal(phys().stamina,refusedStock);A.equal(view().degree,7);
 const innovation=cross('surging','unstable',8,design);
 const peak=cross('unstable','unstable',9,{...design,purpose:'countertest',baseEntrySeal:innovation.seal,entryRisk:6,countertest:'Repeat the same actual individual method under a greater measured departure pressure.'});
 A.equal(view().peaks[0].entrySeal,peak.seal);A.equal(view().integrations[0].entrySeal,integrated.seal);A.equal(view().completedExcursions.length,5);A.equal(walker.privateStatus(s,get()).earnedStep,7);
 const forged=structuredClone(get()),r=forged.originalRiftRealmJourney.rows.find(x=>x.seal===peak.seal);r.source.walkPassageDesignResolution.returnByMinute++;r.seal=hash(r.source);A.equal(walker.verify(s,forged),false);
 A.equal(s.player.stamina,99);A.equal(s.rngState,777);A.equal(s.world.location,'ruins');A.equal(owner.verify(s,get()),true);
});


test('Rift Sense mastery uses actual observation availability, adverse history and single-use support',()=>{
 const L=require('../rules/rift-shared-original-exterior-sense'),rows=[];
 function add(seal,minute,pressure,supportSeal=null,at=minute+12,success=true){rows.push({seal,minute,end:minute+12,at,pressure,supportSeal,check:{success,degree:success?'exceptional':'failure'}});}
 const view=(minute=1000)=>L.readingMastery(rows,minute)[0];
 add('one',0,'contained');A.equal(view(11),undefined);A.equal(view(12).degree,2);
 add('two',12,'contained');A.equal(view().degree,3);
 add('three',24,'elevated');A.equal(view().degree,5);
 add('four',36,'unstable',null,60);A.equal(view(59).degree,5);A.equal(view(60).degree,6);
 add('five',60,'unstable','own_anchor');A.equal(view(72).degree,7);
 add('duplicate',72,'unstable','own_anchor');A.equal(view().integrations.length,1);A.equal(view().observations.length,5);
 add('failure',84,'unstable',null,96,false);A.equal(view().degree,7);A.equal(view().currentDegree,0);
 A.equal(view().noAdditionalNumericalBenefit,true);
});
test('Independent original retained Rift Sense earns I–VII with actual personal choices and paid owner operations',()=>{
 const {s,get,phys,choose,event,applications}=fixture(2,true,true),use=(k,comparison)=>event(applications.WITNESS,{kind:k,privateToGM:true,noVaultOrPortal:true,...(comparison?{comparison}:{})});
 const view=()=>applications.privateStatus(s,get()).scopedMastery[0],initial=phys().stamina;
 function read(phase,orientation=false,comparison){
  s.table.realm.mythic.riftglass_vault.phase=phase;if(comparison)s.table.realm.mythic.riftglass_vault.seal=10;
  if(orientation){choose('success');A.equal(applications.orient(s,use('orient')).success,true);}
  choose('success');const now=s.world.minutes,stock=phys().stamina;A.equal(applications.sense(s,use('sense',comparison)).success,true);
  A.equal(s.world.minutes,now+12);A.equal(phys().stamina,stock-2);A.equal(applications.verify(s,get()),true);
 }
 read('quiet');A.equal(view().degree,2);
 choose('refuse');const stock=phys().stamina;A.equal(applications.sense(s,use('sense')).independentlyAccepted,false);A.equal(phys().stamina,stock);A.equal(view().degree,2);
 read('quiet');A.equal(view().degree,3);
 read('surging');A.equal(view().degree,5);
 read('unstable');A.equal(view().degree,6);
 read('unstable',true);A.equal(view().degree,7);A.equal(view().integrations.length,1);
 A.equal(phys().stamina,initial-11);
 const design={purpose:'innovation',designId:'individual_comparison',referenceSeal:view().integrations[0].sourceSeal};
 read('fading',true,design);A.equal(view().degree,8);read('surging',false,{...design,purpose:'countertest',referenceSeal:view().innovations[0].sourceSeal});A.equal(view().degree,9);
 A.equal(s.rngState,777);A.equal(s.player.stamina,99);
 const bad=structuredClone(get()),r=bad.originalRiftExteriorAnchor.applications.at(-1);r.source.supportSeal='foreign';r.seal=hash(r.source);A.equal(applications.verify(s,bad),false);
});


test('Independent Anchor II bearing I–IX uses real orientation, changed pressure and a single supported reading',()=>{
 const {s,get,phys,choose,event,applications}=fixture(2,true,true),use=(k,design)=>event(applications.WITNESS,{kind:k,privateToGM:true,noVaultOrPortal:true,...(design?{bearingDesign:design}:{})});
 const view=()=>applications.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='local-anchor-bearing'),initial=phys().stamina;
 A.equal(view().degree,2);
 for(const [phase,degree] of [['quiet',3],['surging',5],['unstable',6]]){
  s.table.realm.mythic.riftglass_vault.phase=phase;choose('success');const now=s.world.minutes;A.equal(applications.orient(s,use('orient')).success,true);A.equal(s.world.minutes,now+10);A.equal(view().degree,degree);
 }
 choose('success');A.equal(applications.sense(s,use('sense')).success,true);A.equal(view().degree,7);A.equal(view().integrations.length,1);A.equal(phys().stamina,initial-5);
 A.equal(applications.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
 function bearing(phase,design,expected){
  Object.assign(s.table.realm.mythic.riftglass_vault,{phase,seal:10});choose('success');
  const bad=use('orient',{...design,referenceSeal:'foreign'}),before=JSON.stringify(s);A.throws(()=>applications.orient(s,bad),/integrated bearing/);A.equal(JSON.stringify(s),before);
  const stock=phys().stamina;A.equal(applications.orient(s,use('orient',design)).success,true);A.equal(view().degree,expected-1);
  choose('success');A.equal(applications.sense(s,use('sense')).success,true);A.equal(view().degree,expected);A.equal(phys().stamina,stock-3);
 }
 const design={purpose:'innovation',designId:'individual_bearing',referenceSeal:view().integrations[0].orientationSeal};bearing('fading',design,8);bearing('surging',{...design,purpose:'countertest',referenceSeal:view().innovations[0].orientationSeal},9);
 const forged=structuredClone(get()),r=forged.originalRiftExteriorAnchor.applications.findLast(x=>x.source.bearingDesign);r.source.bearingDesign.referenceSeal='foreign';r.seal=hash(r.source);A.equal(applications.verify(s,forged),false);
 A.equal(phys().stamina,initial-11);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
});


test('Early Rift high-first learners adapt to a distinct maximum-pressure disturbance, never identical repetition',()=>{
 const L=Exterior,rows=[],add=(seal,minute,pressure,phase)=>rows.push({seal,minute,end:minute+12,at:minute+12,pressure,phase,check:{success:true,degree:'exceptional'},supportSeal:null});
 add('first',0,'unstable','unstable');add('low',12,'contained','quiet');A.equal(L.readingMastery(rows,24)[0].degree,5);
 add('repeat',24,'unstable','unstable');A.equal(L.readingMastery(rows,36)[0].degree,5);
 add('different',36,'unstable','fading');const v=L.readingMastery(rows,48)[0];A.equal(v.degree,6);A.equal(v.adaptations[0].alternative,'changed-maximum-disturbance');
 const form={seal:'formation',end:0},orientations=rows.map(x=>({...x,end:x.minute+10}));A.equal(L.anchorMastery(form,orientations.slice(0,3),[],36)[0].degree,5);
 A.equal(L.anchorMastery(form,orientations,[],48)[0].degree,6);
});
test('Independent early Rift high-first acquisition uses original paid personal decisions at distinct pressure patterns',()=>{
 const {s,get,phys,choose,event,applications}=fixture(2,true,true),use=k=>event(applications.WITNESS,{kind:k,privateToGM:true,noVaultOrPortal:true});
 const read=()=>applications.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='exterior-boundary-reading'),bearing=()=>applications.privateStatus(s,get()).scopedMastery.find(x=>x.scope.application==='local-anchor-bearing'),stock=phys().stamina;
 function task(phase,seal,expectedRead,expectedBearing){
  Object.assign(s.table.realm.mythic.riftglass_vault,{phase,seal});choose('success');const start=s.world.minutes;
  A.equal(applications.orient(s,use('orient')).success,true);choose('success');A.equal(applications.sense(s,use('sense')).success,true);
  A.equal(s.world.minutes,start+22);A.equal(read().degree,expectedRead);A.equal(bearing().degree,expectedBearing);
 }
 task('unstable',80,2,3);task('quiet',80,5,5);task('unstable',80,5,5);task('fading',10,7,7);
 A.equal(phys().stamina,stock-12);A.equal(s.player.stamina,99);A.equal(s.rngState,777);A.equal(applications.verify(s,get()),true);
});

const externalContext=level=>({operation:{version:2,observation:'Actual local time constraints alter the uncertainty of this otherwise feasible operation.',factors:[{axis:'time-pressure',level,reason:'The observed available work window makes precise execution more or less demanding.'}]}});
test('Independent Rift uses the same measured geometry and paid check under distinct external time conditions',()=>{
 const {s,get,owner,choose,witness,rows}=fixture(),baseline=structuredClone(s);
 const run=level=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(baseline));choose('success');
  owner.fold(s,witness('fold',left,right,{difficultyContexts:externalContext(level)}));return structuredClone(rows().at(-1).source);};
 const easy=run('minor-advantage'),hard=run('substantial-obstacle');
 A.equal(easy.situationalProtocol,1);A.equal(hard.check.dc-easy.check.dc,11);A.equal(easy.choice,hard.choice);A.equal(easy.check.roll,hard.check.roll);A.equal(easy.staminaSpent,hard.staminaSpent);
 A.equal(owner.verify(s,get()),true);
 const forged=structuredClone(get()),r=forged.originalRiftLocalSpatial.sessions.at(-1);r.source.situationalProtocol=2;r.seal=hash(r.source);A.equal(owner.verify(s,forged),false);
});

test('Independent Rift reconstructs compatible acquired sensory knowledge without requiring a changed disturbance',()=>{
 const {s,get,phys,choose,event,applications,dailyProofs,shiftFor,pages}=fixture(2,true);
 get().regionId='riftglass';
 choose('success');A.equal(applications.sense(s,event(applications.WITNESS,{kind:'sense',privateToGM:true,noVaultOrPortal:true})).success,true);
 const baseline=get().originalRiftExteriorAnchor.applications.at(-1);
 const proof={authorId:'emergent:person_2',authorOriginHash:'fixture-author',manuscriptId:'fixture-page',creationSeal:'page',transferSeal:'transfer',learnedSourceHash:'teacher-source',techniqueId:'rift_sense',variationMode:'composed',composition:{scope:'boundary',precision:true},bonus:1};
 pages.set(get().actorId,{available:s.world.minutes,proof});
 function daily(choice){
  const p=get(),day=Math.floor(s.world.minutes/1440)+1,shift=shiftFor(day);
  dailyProofs.set(day,{day,sourceRegionId:'riftglass',privatePhysicalSite:'ruins',originalShiftProof:shift});
  s.world.minutes=(day+1)*1440;choose(choice);
  const stock=phys().stamina,clock=s.world.minutes,log=JSON.stringify(s.log);
  const out=applications.afterDaily(s,{actor:p,body:phys(),workDay:day,site:'ruins',originalShift:shift,originalShiftHash:shift.hash,dailyActivity:{action:'practice',focus:'rift'},condition:{}});
  A.ok(out);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(phys().stamina,stock-out.actualStaminaSpent);
  return out;
 }
 A.equal(daily('refuse').developed,false);A.equal(applications.privateStatus(s,get()).learnedPrecision,undefined);
 const learned=daily('success'),earned=get().originalRiftExteriorAnchor.applications.at(-1);
 A.equal(learned.developed,true);A.equal(learned.actualStaminaSpent,3);A.equal(earned.source.privateProtocol,3);
 A.deepEqual(earned.source.manuscriptGuidance,proof);A.equal(earned.source.check.modifier,baseline.source.check.modifier+1);
 A.equal(applications.historicalLearned(s,get(),s.world.minutes-1,earned.seal),null);
 A.ok(applications.historicalLearned(s,get(),s.world.minutes,earned.seal));
 const forged=structuredClone(get()),last=forged.originalRiftExteriorAnchor.applications.at(-1);
 last.source.manuscriptGuidance.transferSeal='foreign';last.seal=hash(last.source);A.equal(applications.verify(s,forged),false);
 A.equal(applications.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
});
