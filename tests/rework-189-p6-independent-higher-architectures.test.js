'use strict';
// Controlled Third structures, witnesses, life/site/night/cosmology evidence.
// Real original higher owner, check/strain laws, skill, response, handoff and projection.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 E=require('../engine'),Core=require('../rules/core'),Build=require('../rules/build'),Law=require('../rules/higher-architecture-shared-original-law'),
 Skills=require('../rules/independent-candidate-skills'),Projection=require('../rules/independent-later-physical-projection'),
 Dynamic=require('../rules/arcane-dynamic-architecture'),Arcane=require('../rules/arcane-higher-circles'),Soul=require('../rules/soul-higher-architecture');
const Depth=require('../rules/arcane-architecture-depth'),Identity=require('../rules/soul-identity-depth');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function load(path,deps){const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;}
function fixture(system,{intelligence=20}={}){
 const arc=system==='arcane',id='person_1',actorId='emergent:'+id,key=arc?'originalArcaneHigherArchitecture':'originalSoulHigherArchitecture',priorKey=arc?'originalArcaneMatrix':'originalSoulLatticeThree';
 const p={id,actorId,originHash:'origin',name:'Fixture',personality:'steady',fatigue:0,rngState:1,status:'active',ageBand:'adult, exact birthday not established',mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:20,wis:20}}};
 p.birthSource={id,day:0,mechanicalFoundationVersion:2};p.originHash=hash(p.birthSource);
 const base={actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:60,skillBefore:{},check:{success:true,degree:'exceptional'}};
 p.originalEarlyDisciplinePreparation={[system]:{sessions:Array.from({length:5},(_,day)=>row({...base,day,startMinute:day*1440+600}))}};
 const origin=arc?'source-earned-independent-original-arcane-matrix-three-v1':'source-earned-independent-original-soul-lattice-three-v1',formation=row({origin,actorId,individualOriginHash:p.originHash,day:5,startMinute:5*1440+600,actualMinutes:60,accepted:true,stageAfter:3});
 p[priorKey]=arc?{completed:true,candidateHandoff:{actual:true},sessions:[formation],manaRemaining:35,coreStability:100}:{formed:true,candidateHandoff:{actual:true},sessions:[formation],originalFormationSourceHash:formation.seal,reserveRemaining:28,maxReserve:28,soulStability:100};
 const body={status:'ok',stamina:300,maxStamina:300,wounds:[0,0,0],npcOrigin:{actorId,seal:'body'}};
 const s={mechanicsVersion:2,world:{location:'crossing',minutes:7*1440+600},rngState:777,player:{mana:99,soulReserve:99},table:{realm:{emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{interests:[system]}}}},combatants:{npc_person_1:body}},log:[]};
 const Foundation=require('../world/person-mechanical-foundations');s.table.realm.worldSeed=17;s.table.realm.mechanicsVersion=2;
 const fixtureFoundation=actor=>{const f=Foundation.build(s.table.realm,actor);f.baselineAttributes.int=intelligence;f.baselineAttributes.wis=20;return f;};
 p.mechanicalFoundation=fixtureFoundation(p);
 const Tissue=load('../rules/independent-arcane-tissue-source',{'../world/person-mechanical-foundations':{verify:(_w,actor)=>JSON.stringify(actor.mechanicalFoundation)===JSON.stringify(fixtureFoundation(actor))},'./meridian-physique-capability':require('../rules/meridian-physique-capability')});
 const get=()=>s.table.realm.emergentPeople.people[id],phys=()=>s.table.combatants.npc_person_1;
 const Night=load('../rules/independent-later-reserve-handoff',{'node:crypto':Crypto,'./build':Build,'../world/independent-meridian-night-qi':{verifiedNight:(_s,_p,q)=>q.originalNightSource?.endMinute===q.completedMinute}});
 const R=load('../rules/capability-response',{'./potential-mechanics':{readForActor:()=>({available:true,score:9})}});
 const Web=load('../rules/meridian-web-capability',{'node:crypto':Crypto,'./core':Core,'../engine':E,'./capability-response':R,'./meridian-shared-original-web':require('../rules/meridian-shared-original-web')});
 const ref={planeId:'mortal',domain:'origin-pattern'},actualLaw=Arcane.originalLaw(s,ref),topology={nodes:['anchor-a','anchor-b','anchor-c'],edges:[['anchor-a','anchor-b'],['anchor-a','anchor-c'],['anchor-b','anchor-c']],interfaceNode:'anchor-a'};
 let owner,EarlyNight;const ctrl={history:true};
 const pages=new Map(),custody={independentStudyOptions:function*(_s,actor,id,mode,minute){const x=pages.get(actor.actorId);if(x&&x.available<=minute&&x.proof.techniqueId===id&&x.proof.variationMode===mode)yield x.proof;},independentStudyGuidance(_s,actor,id,mode,minute,claim){const x=[...this.independentStudyOptions(_s,actor,id,mode,minute)][0];return x&&JSON.stringify(x)===JSON.stringify(claim)?x:null;}};
 const Tech=load('../rules/technique-architecture',{'./build':Build,'./potential-mechanics':{...require('../rules/potential-mechanics'),readForActor:(state,k,id)=>({available:true,score:state.table.realm.emergentPeople.people[id.slice(9)].mechanicalFoundation.unassessedPotential[k]})},'./independent-material-custody':custody});
 const deps={'./congenital-origins':require('../rules/congenital-origins'),'node:crypto':Crypto,'./technique-architecture':Tech, './situational-difficulty':require('../rules/situational-difficulty'),'../engine':{...E,advance:(s,min)=>s.world.minutes+=min},'./core':Core,'./build':Build,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./unified':{currentNpcWoundCondition:()=>({})},'./world':{finalizeTime:()=>{}},
 './independent-original-discipline-preparation':{chance:()=>59,candidateUsedDay:p=>Math.max(5,p[key]?.sessions?.findLast(x=>[owner.ORIGIN,'candidate-independent-arcane-structural-control-v1'].includes(x.source.origin))?.source.day??-1)},
 './first-stage-senses':require('../rules/first-stage-senses'),'./independent-original-arcane-matrix-three':{ORIGIN:origin,verify:()=>true},'./independent-original-soul-lattice-three':{verify:()=>true},
 './independent-arcane-tissue-source':Tissue,'./arcane-dynamic-architecture':Dynamic,'./arcane-higher-circles':Arcane,'./soul-higher-architecture':Soul,'./soul-ethical-applications':require('../rules/soul-ethical-applications'),'./higher-architecture-shared-original-law':Law,
 '../world/simulation':{peek:s=>s.table.realm},'../world/emergent-people':{verify:()=>true},'../world/independent-person-lives':{verifyEntry:()=>true},'../world/person-presence':{resolve:()=>({presence:{hash:'shift'}}),historicalEmergentShift:()=>ctrl.history},'../world/lived-places':{location:()=>({biome:'settlement'})},
 './arcane-architecture-depth':Depth,'./soul-identity-depth':Identity,'./independent-later-reserve-handoff':Night,'./capability-response':R,'./meridian-web-capability':Web,'./independent-candidate-skills':{...Skills,verifySources:(s,p)=>{if(system==='arcane'&&!p.originalArcaneMatrix&&p.originalArcaneCore){const r=p.originalEarlyDisciplinePreparation.arcane,verified=EarlyNight.replay(s,p,r);return !!verified&&verified.currentMana===p.originalArcaneCore.currentMana&&!(s.fixtureRejectEarlyReplay&&r.manaRests?.some(x=>x.source.origin===Control.ORIGIN));}return owner.verify(s,p,system);}},'../world/independent-original-power-days':{},'./independent-original-basic-techniques':{ORIGIN:'study',rows:()=>[]},'./independent-arcane-external-mana':{ORIGIN:'external'}};
 const dailyProofs=new Map(),offscreen={
  opportunityEvidence:ctx=>structuredClone(dailyProofs.get(ctx.workDay)),
  verifyEvidence:(_s,_p,q)=>JSON.stringify(q.offscreenOpportunity)===JSON.stringify(dailyProofs.get(q.day))&&q.originalShiftHash==='shift'&&q.originalSceneHash===hash(q.offscreenOpportunity)
 };
 const Shared=load('../rules/arcane-structural-control',{'./congenital-origins':require('../rules/congenital-origins'),'./congenital-phenotype':require('../rules/congenital-phenotype'),'./core':Core,'../engine':E,'./capability-response':R,'./higher-architecture-shared-original-law':Law,'./build':Build,'./arcane-architecture-depth':Depth,'./scoped-capability-mastery':require('../rules/scoped-capability-mastery'),'node:crypto':Crypto,'./arcane-higher-circles':Arcane});
 const Station=load('../world/arcane-field-research-sites',{'../engine':E,'../rules/core':Core,'./lived-places':require('../world/lived-places'),'./emergent-people':deps['../world/emergent-people'],'./simulation':deps['../world/simulation'],'node:crypto':Crypto});
 const Field=load('../rules/independent-arcane-field-opportunities',{'../world/arcane-field-research-sites':Station,'../engine':E,'./core':Core,'../world/lived-places':require('../world/lived-places'),'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],'../world/simulation':deps['../world/simulation'],'node:crypto':Crypto});
 deps['./independent-arcane-field-opportunities']=Field;
 const PersonalClinical=load('../world/arcane-personal-clinical-research',{'../engine':E,'../rules/core':Core,'./lived-places':require('../world/lived-places'),'./emergent-people':deps['../world/emergent-people'],'./person-presence':deps['../world/person-presence'],'./simulation':deps['../world/simulation'],'../rules/independent-arcane-tissue-source':Tissue,get '../rules/independent-arcane-tissue-opportunities'(){return Clinical;},'node:crypto':Crypto});
 const Clinical=load('../rules/independent-arcane-tissue-opportunities',{'../world/arcane-personal-clinical-research':PersonalClinical,'../engine':E,'./core':Core,'../world/lived-places':require('../world/lived-places'),'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],'../world/simulation':deps['../world/simulation'],'./independent-arcane-tissue-source':Tissue,'node:crypto':Crypto});
 deps['./independent-arcane-tissue-opportunities']=Clinical;
 const AstralReference=load('../world/arcane-astral-research-references',{'../engine':E,'../rules/core':Core,'./lived-places':require('../world/lived-places'),'./emergent-people':deps['../world/emergent-people'],'./person-presence':deps['../world/person-presence'],'./simulation':deps['../world/simulation'],'../rules/arcane-higher-circles':Arcane,'node:crypto':Crypto});
 const Astral=load('../rules/independent-arcane-astral-opportunities',{'../world/arcane-astral-research-references':AstralReference,'../engine':E,'./core':Core,'../world/lived-places':require('../world/lived-places'),'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],'../world/simulation':deps['../world/simulation'],'./arcane-higher-circles':Arcane,'node:crypto':Crypto});
 deps['./independent-arcane-astral-opportunities']=Astral;
 const LawReference=load('../world/arcane-law-research-references',{'../engine':E,'../rules/core':Core,'./lived-places':require('../world/lived-places'),'./emergent-people':deps['../world/emergent-people'],'./person-presence':deps['../world/person-presence'],'./simulation':deps['../world/simulation'],'../rules/arcane-higher-circles':Arcane,'node:crypto':Crypto});
 const LocalLaw=load('../rules/independent-arcane-law-opportunities',{'../world/arcane-law-research-references':LawReference,'../engine':E,'./core':Core,'../world/lived-places':require('../world/lived-places'),'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],'../world/simulation':deps['../world/simulation'],'./arcane-higher-circles':Arcane,'node:crypto':Crypto});
 deps['./independent-arcane-law-opportunities']=LocalLaw;
 const NetworkReference=load('../world/arcane-network-research-references',{'../engine':E,'../rules/core':Core,'./lived-places':require('../world/lived-places'),'./emergent-people':deps['../world/emergent-people'],'./person-presence':deps['../world/person-presence'],'./simulation':deps['../world/simulation'],'../rules/arcane-higher-circles':Arcane,'node:crypto':Crypto});
 const Network=load('../rules/independent-arcane-network-opportunities',{'../world/arcane-network-research-references':NetworkReference,'../engine':E,'./core':Core,'../world/lived-places':require('../world/lived-places'),'../world/emergent-people':deps['../world/emergent-people'],'../world/person-presence':deps['../world/person-presence'],'../world/simulation':deps['../world/simulation'],'./arcane-higher-circles':Arcane,'node:crypto':Crypto});
 deps['./independent-arcane-network-opportunities']=Network;
 deps['../world/independent-original-power-days']=offscreen;
 const Control=load('../rules/independent-arcane-structural-control',{'../world/independent-arcane-night-mana':{replay:(...a)=>EarlyNight.replay(...a)},'../world/person-presence':deps['../world/person-presence'],'./independent-arcane-field-opportunities':Field,'./independent-arcane-astral-opportunities':Astral,'./independent-arcane-law-opportunities':LocalLaw,'./independent-arcane-network-opportunities':Network,'../world/lived-places':require('../world/lived-places'),'../world/independent-original-power-days':offscreen,'./independent-original-discipline-preparation':deps['./independent-original-discipline-preparation'],'./independent-candidate-skills':deps['./independent-candidate-skills'],get './independent-original-higher-architectures'(){return owner;},'./independent-arcane-tissue-source':Tissue,'./arcane-structural-control':Shared,'./arcane-architecture-depth':Depth,'./arcane-higher-circles':Arcane,'./core':Core,'../engine':E,'./higher-architecture-shared-original-law':Law,'node:crypto':Crypto});
 EarlyNight=load('../world/independent-arcane-night-mana',{'node:crypto':Crypto,'../rules/build':Build,'./independent-meridian-night-qi':{verifiedNight:()=>true},'../rules/independent-arcane-structural-control':Control,'../rules/independent-original-arcane-circle-two':require('../rules/independent-original-arcane-circle-two')});
 deps['./independent-arcane-structural-control']=Control;
 deps['./independent-soul-body-application-mastery']=require('../rules/independent-soul-body-application-mastery');
 owner=load('../rules/independent-original-higher-architectures',deps);
 function choose(kind){for(let i=1;i<100000;i++){const z={rngState:i},c=Core.die(z,100),d=Core.die(z,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='injury'?1:20)){get().rngState=i;return;}}throw Error('fixture seed');}
 function witness(stage,kind,extra={}){
  const o=arc?(stage===4?Dynamic:Arcane):Soul,sp=o.SPEC?.[stage],prose='Actual controlled evidence of a bounded independent architecture and physical countertest.';
  const details={origin:o[{map:'MAP',practice:'PRACTICE',repair:'REPAIR',form:stage===4&&arc?'BREAKTHROUGH':'TEST'}[kind]],actorId,location:'crossing',[arc?'circle':'phase']:stage};
  for(const k of ['design','channelInteraction','interference','safety','observedChannelResponse','knownCountertest','channelTest','failureLimit','actualDamage','method','changedDuringCasting','interferenceCounter','channelModel','countertest','measuredResponse','resistance','examinedFailure','restorativeGeometry','independentCountertest','limitObserved','identityBoundary','ethicalLimit','repairMethod','observedResponse','independentBoundary','diagnosis','recoveryMethod','actualFunction','identityPreservation','selfMaintenance',...(sp?.sourceFields||sp?.sources||[])])details[k]=prose;
  if(arc){const spec=Depth.SPEC[stage],scope={channels:Build.arcaneProfile(stage-1).channels,[spec.scope]:spec.scope==='radiusMetres'?4:'fixture_'+stage};details.architectureScope=scope;details.architectureComponent=Object.keys(spec.components).find(k=>(status()?.stages.find(x=>x.stage===stage)?.architecture?.components[k]??0)<spec.components[k]);details.componentCountertest=prose;details.confirmedComponents=Object.keys(spec.components);details.integrationCountertest=prose;}
  if(arc&&stage===6){
   details.architectureScope.tissueId='neural-peripheral';
   Object.assign(details,{anatomySource:{kind:'ordinary',tissueKey:'neural:peripheral'},priorFormationSeal:status()?.stages.find(x=>x.stage===5)?.sourceHash,actualExistingTissueAndManaCompatibility:true,noNewTraitOrganOrExternalConduit:true,noBypassOfCongenitalRestrictions:true,actualNerveOrSensoryResponse:prose,biologicalOverloadLimit:prose});
  }
  if(arc&&stage===7){
   const layer=require('../world/cosmology-ledger').seed().planes.spirit;
   details.architectureScope.layerId=layer.id;
   Object.assign(details,{astralLayerOriginHash:layer.originHash,identityActorId:actorId,
    priorFormationSeal:status()?.stages.find(x=>x.stage===6)?.sourceHash,
    noTransitOrSoulControl:true,noAutomaticAstralEffect:true,actualLocalLayerResponse:prose,actualIdentityBoundary:prose,actualSafeDisconnection:prose});
  }
  if(arc&&stage===8){
   const radius=4;details.architectureScope.lawScopeId='law-'+hash({lawSeal:actualLaw.seal,site:'crossing',radius}).slice(0,32);
   Object.assign(details,{lawRef:ref,lawSeal:actualLaw.seal,lawAreaRadiusMetres:radius,priorFormationSeal:status()?.stages.find(x=>x.stage===7)?.sourceHash,noLawRewriteOrAutomaticSpell:true,lawManifestation:prose,observedLawLimit:prose,actualEnergySupplyBoundary:prose,actualLocalCounterexample:prose});
  }
  if(arc&&stage===9){
   details.architectureScope.networkId='network-'+hash({site:'crossing',topology}).slice(0,32);
   Object.assign(details,{networkTopology:topology,priorFormationSeal:status()?.stages.find(x=>x.stage===8)?.sourceHash,actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,physicalNetwork:prose,feedbackIsolation:prose,networkIsolation:prose,actualCouplingResponse:prose,actualCollapseBoundary:prose,actualSafeWithdrawal:prose,actualAccessAndEnergyLimit:prose});
  }
  if(!arc){const spec=Identity.SPEC[stage],record=status()?.stages.find(x=>x.stage===stage)?.identity;details.identityScope={selfOrigin:p.originHash,[spec.scope]:'fixture_'+stage,...(stage===6?{rangeMetres:5}:{})};details.noOtherIdentityAccess=true;details.identityOperation=spec.steps[record?.completed.length??0];details.identityCountertest=prose;details.confirmedOperations=spec.steps;details.returnToSelfEvidence=prose;}
  Object.assign(details,{kind:sp?.kind,existingChannels:Build.arcaneProfile(stage-1).channels,nonSentient:true,measuredRangeMetres:5,...(arc&&stage===8&&kind==='map'?{lawRef:ref,lawSeal:actualLaw.seal}:{}),...extra});
  s.log.push({type:'story',text:prose,day:E.day(s),time:E.clock(s),details});return {actorId,witnessIndex:s.log.length-1};
 }
 function status(){return owner.privateStatus(s,get(),system);}
 function act(stage,kind,choice='success',extra={}){choose(choice);return owner.work(s,witness(stage,kind,extra),system);}
 function tomorrow(){const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=day*1440;const night=row({actorId,completedDay:day,endMinute:s.world.minutes});const before=status()?.currentEnergy;
  const result=owner.afterCandidateNight(s,get(),night,system,'offscreen');if(result)A.equal(status().currentEnergy,before+result.actualOriginalEnergyRestored);
  s.world.minutes+=600;}
 const rows=()=>get()[key].sessions;
 return {s,get,phys,owner,act,tomorrow,status,rows,witness,choose,ctrl,formation,priorKey,key,Control,Shared,EarlyNight,dailyProofs,pages,Tech,Field,Clinical,Tissue,Astral,LocalLaw,Network,Station,PersonalClinical,AstralReference,LawReference,NetworkReference};
}
for(const system of ['arcane','soul'])test('candidate '+system+' higher formations conserve energy and historical capability',()=>{
 const f=fixture(system),{s,get,phys,owner,act,tomorrow,status,rows,witness,choose,formation,priorKey,key,ctrl}=f,arc=system==='arcane',prior=JSON.stringify(get()[priorKey]);
 choose('success');const bad=witness(5,'map');let snapshot=JSON.stringify(s);A.throws(()=>owner.work(s,bad,system),/predecessor/);A.equal(JSON.stringify(s),snapshot);
 A.equal(act(4,'map','refuse').independentlyAccepted,false);A.equal(status().earnedStage,3);A.equal(phys().stamina,300);A.equal(status().currentEnergy,arc?35:28);
 tomorrow();const m=act(4,'map');A.equal(m.elapsedMinutes,5);A.equal(rows().at(-1).source.skillBefore,undefined);
 if(!arc){const frozen=JSON.stringify(s),r=status().stages.find(x=>x.stage===4).formationReadiness;A.equal(r.nextOperation,'selfPattern');A.equal(r.personalDayAvailable,false);A.equal(r.requiresIndependentDecision,true);A.equal(JSON.stringify(s),frozen);}
 let before=JSON.stringify(s),w=witness(4,'practice');before=JSON.stringify(s);A.throws(()=>owner.work(s,w,system),/unused safe/);A.equal(JSON.stringify(s),before);
 tomorrow();choose('success');w=witness(4,'practice');before=JSON.stringify(s);ctrl.history=false;A.throws(()=>owner.work(s,w,system),/failed replay|source/);A.equal(JSON.stringify(s),before);ctrl.history=true;
 for(let stage=4;stage<=(arc?9:7);stage++){
  if(stage>4){tomorrow();if(arc&&stage===6){
   for(const extra of [{anatomySource:{kind:'ordinary',tissueKey:'imaginary:organ'}},{actualExistingTissueAndManaCompatibility:false},{noBypassOfCongenitalRestrictions:false},{biologicalOverloadLimit:''}]){
    const w=witness(6,'map',extra),snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,system),/predecessor/);A.equal(JSON.stringify(s),snap);
   }
  }if(arc&&stage===7){
   for(const extra of [{identityActorId:'player'},{astralLayerOriginHash:'forged'},{noTransitOrSoulControl:false},{priorFormationSeal:'foreign'},{actualSafeDisconnection:''}]){
    const w=witness(7,'map',extra),snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,system),/predecessor/);A.equal(JSON.stringify(s),snap);
   }
  }if(arc&&stage>=8){
   const cases=stage===8?[{lawSeal:'false'},{lawAreaRadiusMetres:0},{noLawRewriteOrAutomaticSpell:false},{actualEnergySupplyBoundary:''},{actualLocalCounterexample:''}]:
    [{actualExistingNetwork:false},{noAutomaticNetworkControlOrEnergyDraw:false},{actualCollapseBoundary:''},{actualAccessAndEnergyLimit:''},{networkTopology:{nodes:['anchor-a','anchor-b','anchor-c'],edges:[['anchor-a','anchor-b'],['anchor-b','anchor-c']],interfaceNode:'anchor-a'}}];
   for(const extra of cases){const w=witness(stage,'map',extra),snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,system),/predecessor/);A.equal(JSON.stringify(s),snap);}
  }
   A.equal(act(stage,'map').independentlyAccepted,true);}
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();if(!arc)tomorrow();if(arc&&stage>=7&&i===0){
   const bad=witness(stage,'practice',stage===7?{identityActorId:'another-actor'}:stage===8?{lawAreaRadiusMetres:5}:{networkTopology:{nodes:['anchor-a','anchor-b','anchor-c'],edges:[['anchor-a','anchor-b'],['anchor-a','anchor-c'],['anchor-b','anchor-c']],interfaceNode:'anchor-b'}}),snap=JSON.stringify(s);A.throws(()=>owner.work(s,bad,system),/predecessor/);A.equal(JSON.stringify(s),snap);
  }const prev=status().currentEnergy;const method=['embodied-rehearsal','intuitive-attunement','reflective-analysis'][i%3],phrase='Actual independently witnessed bounded identity operation and safe return to the same self.';const v=act(stage,'practice','success',arc?{}:{identityApproach:{method,observedResponse:phrase,returnLimit:phrase}}),q=rows().at(-1).source;if(!arc)A.equal(q.candidateResponse.individualApproach.method,method);A.equal(v.independentlyAccepted,true);if(arc)A.equal(q.candidateResponse.totalNext/1000,q.after.points);else A.equal(q.after.points,q.after.identity.completed.length*2);if(arc){A.equal(q.after.architecture.components[q.candidateResponse.component],q.candidateResponse.next/1000);}A.equal(status().currentEnergy,prev-q.energySpent);}
  tomorrow();if(!arc){tomorrow();tomorrow();}const result=act(stage,'form'),last=rows().at(-1);
  A.equal(result.formed,true);A.equal(status().earnedStage,stage);A.equal(Projection.higher(get(),system,last.source.minute+last.source.actualMinutes-1).length,stage-4);
  const completed=Projection.higher(get(),system,s.world.minutes);A.equal(completed.length,stage-3);A.equal(completed.at(-1).seal,last.seal);A.equal(owner.verify(s,get(),system),true);
  const projection=Projection.extendHigher({sourceSeal:formation.seal,earnedEarlyStructures:['third'],relativePermille:{force:arc?8000:10000,speed:arc?2500:3125,latency:arc?375:250,impactTolerance:arc?12000:20000}},completed,system);
  A.equal(projection.sourceSeal,last.seal);A.ok(projection.relativePermille.latency>=1);A.ok(projection.relativePermille.force>(arc?8000:10000));
 }
 A.equal(JSON.stringify(get()[priorKey]),prior);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(s.player.soulReserve,99);
 if(arc){A.deepEqual(status().intermediateStages.map(x=>x.name),['Circle-Lattice Stabilisation','Field-Matrix Coherence','Astral Circuit Synthesis']);const stages=status().intermediateStages;for(const x of stages)A.equal(Depth.intermediates(get(),x.completedMinute-1).some(v=>v.name===x.name),false);}
 if(!arc){A.ok(status().stages.every(x=>x.formationReadiness.formed&&x.individualApproaches.length===3));A.deepEqual(status().intermediateStages.map(x=>x.name),['Inner Pattern Consolidation','Sanctuary Resonance Integration']);for(const x of status().intermediateStages)A.equal(Identity.intermediates(get(),x.completedMinute-1).some(y=>y.name===x.name),false);}
 A.equal(status().capacity,arc?210:110);A.equal(status().earnedStage,arc?9:7);
 const badP=structuredClone(get());badP[key].candidateHandoff.energy++;A.equal(owner.verify(s,badP,system),false);
 const forged=structuredClone(get()),q=forged[key].sessions.find(x=>x.source.kind==='practice');q.source.candidateResponse.next++;q.seal=hash(q.source);A.equal(owner.verify(s,forged,system),false);
});

test('Arcane scoped feedback cannot be replaced with repeated or out-of-scope work',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,witness,choose}=fixture('arcane');
 const scope={channels:3,patternId:'fixture_4'};
 choose('success');let w=witness(4,'map',{architectureScope:{...scope,channels:4}}),snap=JSON.stringify(s);
 A.throws(()=>owner.work(s,w,'arcane'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'map').independentlyAccepted,true);
 tomorrow();choose('success');w=witness(4,'practice',{architectureScope:{...scope,patternId:'different_pattern'}});snap=JSON.stringify(s);
 A.throws(()=>owner.work(s,w,'arcane'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'practice','refuse').independentlyAccepted,false);A.equal(status().stages[0].points,0);
 A.equal(status().intermediateStages.length,0);A.equal(rows().at(-1).source.skillAfter,undefined);
 tomorrow();const before=status().currentEnergy,sta=phys().stamina;
 A.equal(act(4,'practice','injury').independentlyAccepted,true);
 A.equal(status().currentEnergy,before-3);A.equal(phys().stamina,sta-2);A.equal(status().stages[0].points,0);A.equal(status().stages[0].strain,3);A.equal(status().stability,94);
 tomorrow();A.equal(act(4,'repair').independentlyAccepted,true);A.equal(status().stages[0].strain,1);
 tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);
 const f=status().stages[0].architecture.components;A.equal(f.matrixFeedback,3);A.equal(f.dynamicReconfiguration,0);
 A.equal(status().intermediateStages.length,1);A.equal(status().earnedStage,3);
 A.equal(status().intermediateStages[0].mastery.degree,2);A.equal(status().intermediateStages[0].mastery.currentlyApplicable,false);
 tomorrow();choose('success');w=witness(4,'practice',{architectureComponent:'matrixFeedback'});snap=JSON.stringify(s);
 A.throws(()=>owner.work(s,w,'arcane'),/predecessor/);A.equal(JSON.stringify(s),snap);
 choose('success');w=witness(4,'form');snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,'arcane'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'practice').independentlyAccepted,true);tomorrow();
 A.equal(act(4,'form').formed,true);A.equal(status().earnedStage,4);
 const forged=structuredClone(get()),q=forged.originalArcaneHigherArchitecture.sessions.find(x=>x.source.candidateResponse?.complete);
 q.source.candidateResponse.scope.channels=2;q.seal=hash(q.source);A.equal(owner.verify(s,forged,'arcane'),false);
});

test('Soul ordered self-pattern work cannot substitute foreign identity, skip withdrawal or duplicate a completed operation',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,witness,choose}=fixture('soul');
 choose('success');let w=witness(4,'map',{identityScope:{selfOrigin:'other',vesselId:'fixture_4'}}),snap=JSON.stringify(s);
 A.throws(()=>owner.work(s,w,'soul'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'map').independentlyAccepted,true);tomorrow();
 choose('success');w=witness(4,'practice',{identityOperation:'withdrawAndRestore'});snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,'soul'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'practice','refuse').independentlyAccepted,false);A.equal(status().stages[0].identity.remainingMismatch,1000);A.equal(rows().at(-1).source.skillAfter,undefined);
 tomorrow();const before=status().currentEnergy,sta=phys().stamina;A.equal(act(4,'practice','injury').independentlyAccepted,true);A.equal(status().currentEnergy,before-3);A.equal(phys().stamina,sta-2);A.equal(phys().wounds[0],1);A.equal(status().stages[0].strain,3);A.equal(status().stages[0].identity.completed.length,0);
 tomorrow();choose('success');w=witness(4,'repair');snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,'soul'),/uninjured/);A.equal(JSON.stringify(s),snap);
 phys().wounds[0]=0;A.equal(act(4,'repair').independentlyAccepted,true);A.equal(status().stages[0].strain,1);
 tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);A.deepEqual(status().stages[0].identity.completed,['selfPattern']);
 tomorrow();choose('success');w=witness(4,'practice',{identityOperation:'selfPattern'});snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,'soul'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'practice').independentlyAccepted,true);tomorrow();choose('success');w=witness(4,'form');snap=JSON.stringify(s);A.throws(()=>owner.work(s,w,'soul'),/predecessor/);A.equal(JSON.stringify(s),snap);
 A.equal(act(4,'practice').independentlyAccepted,true);tomorrow();tomorrow();A.equal(act(4,'form').formed,true);A.equal(status().intermediateStages[0].name,'Inner Pattern Consolidation');
 const bad=structuredClone(get()),q=bad.originalSoulHigherArchitecture.sessions.find(x=>x.source.candidateResponse?.complete);q.source.candidateResponse.scope.selfOrigin='other';q.seal=hash(q.source);A.equal(owner.verify(s,bad,'soul'),false);
});
test('candidate Soul self-applications use exact earned formation, reserve, skill and voluntary withdrawal',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose}=fixture('soul',{intelligence:30}),Ethics=require('../rules/soul-ethical-applications');
 for(let stage=4;stage<=6;stage++){
  if(stage>4)tomorrow();A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<12&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const phrase='Actual personal soul response, voluntary self-owned identity and bounded countertest with no external power.';
 const scope=(phase)=>{const r=status().stages.find(x=>x.stage===phase);return {formationSeal:r.sourceHash,identityScope:r.identity.scope,noOtherIdentityAccess:true,noExternalSoulPower:true};};
 function witness(origin,phase,details={}){
  Core.event(s,'story',phrase,{origin,actorId:get().actorId,location:s.world.location,...scope(phase),...details});
  return {actorId:get().actorId,witnessIndex:s.log.length-1};
 }
 function use(kind,args){
  const before=status().currentEnergy,stock=phys().stamina,clock=s.world.minutes,rng=s.rngState;
  const result=owner.application(s,args,kind),q=get().originalSoulHigherArchitecture.sessions.at(-1).source;
  A.equal(q.origin,owner.APPLICATION);A.equal(status().currentEnergy,before-(q.energyBefore-q.energyAfter));
  A.equal(phys().stamina,stock-(q.staminaBefore-q.staminaAfter));A.equal(s.world.minutes,clock+q.actualMinutes);A.equal(s.rngState,rng);
  A.equal(owner.verify(s,get(),'soul'),true);return {result,q};
 }
 tomorrow();choose('success');let args=witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase,formationSeal:'foreign'}),frozen=JSON.stringify(s);
 A.throws(()=>owner.application(s,{...args,radius:2},'pulse'));A.equal(JSON.stringify(s),frozen);
 args=witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase});
 const pulse=use('pulse',{...args,radius:2});A.equal(pulse.result.completed,true);A.ok(pulse.q.skillAfter);
 A.equal(status().scopedMastery[0].degree,2);
 frozen=JSON.stringify(s);A.throws(()=>owner.application(s,{...args,radius:2},'pulse'));A.equal(JSON.stringify(s),frozen);
 tomorrow();tomorrow();choose('success');
 const variant=use('pulse',{...witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase}),radius:2,minutes:20});
 A.equal(variant.result.completed,true);A.equal(status().scopedMastery[0].degree,5);A.equal(variant.q.masteryControl,null);
 tomorrow();tomorrow();choose('success');
 const controlled=use('pulse',{...witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase}),radius:2,minutes:10});
 A.equal(controlled.q.masteryControl.controlDC,1);A.equal(controlled.q.check.dc,16);
 A.equal(controlled.q.energyBefore-controlled.q.energyAfter,4);
 const badControl=structuredClone(get()),changed=badControl.originalSoulHigherArchitecture.sessions.at(-1);
 changed.source.masteryControl.sourceSeals=['foreign'];changed.seal=hash(changed.source);A.equal(owner.verify(s,badControl,'soul'),false);
 const adaptationFrom=controlled.q.masteryControl.sourceSeals[0],other='A distinct independently measured source of resistance interferes with the same bounded personal Domain.';
 tomorrow();tomorrow();choose('success');
 let trial=witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:other,personalBoundary:phrase,adaptationFrom:'foreign'});
 let snapshot=JSON.stringify(s);A.throws(()=>owner.application(s,{...trial,radius:2},'pulse'));A.equal(JSON.stringify(s),snapshot);
 trial=witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:other,personalBoundary:phrase,adaptationFrom});
 const adapted=use('pulse',{...trial,radius:2,minutes:10});A.equal(adapted.result.completed,true);A.equal(adapted.q.adaptationResolution.coordinationDC,1);A.equal(adapted.q.check.dc,18);
 A.equal(status().scopedMastery.find(x=>x.scope.counter===phrase).degree,6);
 tomorrow();tomorrow();choose('success');
 const repeat=use('pulse',{...witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:other,personalBoundary:phrase,adaptationFrom}),radius:2,minutes:10});
 A.equal(repeat.q.adaptationResolution.coordinationDC,0);A.equal(repeat.q.check.dc,17);A.equal(repeat.q.energyBefore-repeat.q.energyAfter,4);
 const badVariant=structuredClone(get()),vr=badVariant.originalSoulHigherArchitecture.sessions.at(-1);vr.source.adaptationResolution.priorVariantSeals=['foreign'];vr.seal=hash(vr.source);A.equal(owner.verify(s,badVariant,'soul'),false);
 const patternWitness=(pattern)=>({controlPattern:pattern,bothConditionsMeasured:true,actualCombinedCondition:phrase,actualIndependentCountertest:phrase,actualSelfBoundedControl:phrase,independentlyDesignedControl:true});
 const adaptedSeal=rows().find(x=>x.source===adapted.q)?.seal??rows().find(x=>x.source.witnessHash===adapted.q.witnessHash).seal;
 const coupled={method:'coupled',adaptationSeal:adaptedSeal,measuredMinutes:5,phases:[{focus:'both',minutes:5}]};
 function combined(pattern){tomorrow();tomorrow();choose('success');return use('pulse',{...witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase,...patternWitness(pattern)}),radius:2,minutes:pattern.measuredMinutes});}
 const integrated=combined(coupled);A.equal(integrated.q.adaptationResolution.coordinationDC,2);A.equal(status().scopedMastery.find(x=>x.scope.counter===phrase).degree,7);
 const integrationSeal=rows().find(x=>x.source.witnessHash===integrated.q.witnessHash).seal;
 const feedback={method:'feedback',adaptationSeal:adaptedSeal,integrationSeal,design:'Personally devised phased spiritual feedback method, measured response switching and safe correction.',measuredMinutes:5,phases:[{focus:'primary',minutes:1},{focus:'both',minutes:3},{focus:'secondary',minutes:1}]};
 const invented=combined(feedback);A.equal(invented.q.adaptationResolution.coordinationDC,3);A.equal(status().scopedMastery.find(x=>x.scope.counter===phrase).degree,8);
 const peak=combined({...feedback,measuredMinutes:10,phases:[{focus:'primary',minutes:2},{focus:'both',minutes:6},{focus:'secondary',minutes:2}]});
 A.equal(peak.q.check.degree,'exceptional');A.equal(peak.q.adaptationResolution.peakSourceSeals.length,1);A.equal(status().scopedMastery.find(x=>x.scope.counter===phrase).degree,9);
 A.equal(peak.q.energyBefore-peak.q.energyAfter,4);A.equal(owner.verify(s,get(),'soul'),true);
 const falsePeak=structuredClone(get()),fp=falsePeak.originalSoulHigherArchitecture.sessions.at(-1);fp.source.adaptationResolution.peakSourceSeals=['foreign'];fp.seal=hash(fp.source);A.equal(owner.verify(s,falsePeak,'soul'),false);
 tomorrow();choose('success');Core.event(s,'story',phrase,{actorId:get().actorId});const memoryIndex=s.log.length-1;
 args=witness(Ethics.MEMORY,5,{memoryHash:hash(s.log[memoryIndex]),personallyWitnessed:true,selfConsent:phrase,privacyBoundary:phrase});
 const imprint=use('imprint',{...args,id:'personal_imprint',summary:phrase,memoryIndex});A.equal(imprint.result.completed,true);
 const rng=get().rngState;
 args=witness(Ethics.REVOKE,5,{imprintId:'personal_imprint',voluntarySelfWithdrawal:true});
 const revoked=use('revoke',{...args,id:'personal_imprint'});A.equal(revoked.result.completed,true);A.equal(revoked.q.check,null);A.equal(revoked.q.choice,null);A.equal(get().rngState,rng);
 const forged=structuredClone(get()),bad=forged.originalSoulHigherArchitecture.sessions.find(x=>x.source.origin===owner.APPLICATION&&x.source.kind==='pulse');
 bad.source.identityScope.selfOrigin='foreign';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'soul'),false);
 const local='A separate actually observed local resistance within the same self-owned field and measured radius.';
 for(const [method,degree] of [['steady-field',2],['steady-field',3],['feedback-correction',5]]){
  tomorrow();tomorrow();choose('success');const boundedVariation={method,observedDemand:phrase,safeLimit:phrase};
  const out=use('pulse',{...witness(Ethics.FIELD,6,{radiusMetres:2,independentCounter:local,personalBoundary:phrase,boundedVariation}),radius:2,minutes:10});
  A.equal(out.result.completed,true);A.equal(out.q.energyBefore-out.q.energyAfter,4);A.equal(status().scopedMastery.find(x=>x.scope.counter===local).degree,degree);
 }
 A.equal(status().scopedMastery.find(x=>x.scope.counter===local).currentlyApplicable,true);const freeze=JSON.stringify(s),ready=status().scopedReadiness.find(x=>x.scope.counter===local);A.equal(ready.historicalMastery,5);A.equal(ready.currentControl,true);A.equal(ready.sameLocalSite,true);A.equal(ready.testedEnvelopes[0].reserveRequired,4);A.equal(ready.requiresIndependentDecision,true);A.equal(JSON.stringify(s),freeze);
 const stock=phys().stamina;phys().stamina=0;const depleted=status().scopedReadiness.find(x=>x.scope.counter===local);A.equal(depleted.historicalMastery,5);A.equal(depleted.physicalReady,false);A.ok(depleted.testedEnvelopes.every(x=>!x.affordable));phys().stamina=stock;A.equal(s.player.soulReserve,99);A.equal(s.rngState,777);
 console.log('P6 candidate Soul self-owned pulse, alternate application mastery, imprint and voluntary same-day revocation PASS');
});

test('Spirit-Thread Tempering reads the historical actual integrated links and safe stop receipt, not mere Phase II title',()=>{
 const thread=row({startMinute:10,actualMinutes:120,accepted:true,completedAfter:true,integratedAfter:true,linksAfter:{mind:2,body:2,resonance:2}});
 const counter=row({startMinute:150,actualMinutes:120,kind:'countertest',accepted:true,check:{success:true},originalThreadSourceHash:thread.seal,formationCountertest:{identityBoundaryStopVerified:true}});
 const p={originalSoulThreadTwo:{sessions:[thread]},originalSoulLatticeThree:{sessions:[counter]}};
 A.equal(Identity.intermediates(p,269).length,0);A.equal(Identity.intermediates(p,270)[0].name,'Spirit-Thread Tempering');A.deepEqual(Identity.intermediates(p,270)[0].sourceSeals,[thread.seal,counter.seal]);
 const bad=structuredClone(p);bad.originalSoulLatticeThree.sessions[0].source.originalThreadSourceHash='bad';A.equal(Identity.intermediates(bad,270).length,0);
 const broken=structuredClone(p);broken.originalSoulThreadTwo.sessions[0].source.linksAfter.body=1;A.equal(Identity.intermediates(broken,270).length,0);
});


test('independent IV and V scoped structural control uses actual choices, original Mana and independent mastery',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,Shared,dailyProofs,Field,Astral,LocalLaw,Network}=fixture('arcane');
 const prose='Actual observed bounded response and separate safe return under measured architectural interference.';
 for(const stage of [4,5,6,7,8,9]){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<12&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
  for(const application of stage===4?['dynamic','lattice']:stage===5?['field','fieldMatrix']:stage===6?['living']:stage===7?['astral','astralCircuit']:stage===8?['law']:['network']){
  const formed=status().stages.find(x=>x.stage===stage),base=stage===4?3:stage,sp=Shared.DEFINITIONS[application],
   bridge=sp.bridge?status().intermediateStages.find(x=>x.name===(stage===4?'Circle-Lattice Stabilisation':stage===5?'Field-Matrix Coherence':'Astral Circuit Synthesis')):null,
   sourceSeal=bridge?bridge.sourceSeals.at(-1):formed.sourceHash,scope=bridge?bridge.scope:formed.architecture.scope;
  if(bridge){
   const frozen=JSON.stringify(s);A.equal(bridge.mastery.degree,2);A.equal(bridge.mastery.currentlyApplicable,false);
   A.deepEqual(bridge.mastery.sourceSeals,bridge.sourceSeals);A.equal(JSON.stringify(s),frozen);
   A.equal(Shared.mastery([],bridge.mastery.scope,bridge.completedMinute-1).degree,0);
  }
  function witness(mode,load,order,interference='baseline',extra={}){
   const details={origin:Control.WITNESS,actorId:get().actorId,location:s.world.location,application,formationSeal:sourceSeal,
    architectureScope:scope,mode,load,controlOrder:order,interference,unassisted:true,noNewStructureSpellOrExternalEffect:true,
    actualCountertest:prose,actualLoadBoundary:prose,actualAdaptation:prose,actualConcurrentControl:prose,actualSafeIsolation:prose,actualIndependentDesign:prose,
    actualFieldWithdrawal:prose,measuredRadiusMetres:scope.radiusMetres,
    ...(stage===6?{anatomySource:{kind:'ordinary',tissueKey:'neural:peripheral'},actualExistingTissueAndManaCompatibility:true,noNewTraitOrganOrExternalConduit:true,noBypassOfCongenitalRestrictions:true,actualNerveOrSensoryResponse:prose,biologicalOverloadLimit:prose,noNewTraitOrganOrHealing:true,actualRoleResponses:prose,actualRestorationToBaseline:prose}:{}),
    ...(stage===7?{astralLayerOriginHash:require('../world/cosmology-ledger').seed().planes.spirit.originHash,identityActorId:get().actorId,noTransitOrSoulControl:true,noAutomaticAstralEffect:true,actualIdentityContinuityThroughout:prose,actualDisconnectedState:prose,actualRoleResponses:prose,actualRestorationToBaseline:prose,actualChangedStructuralCondition:prose,actualCombinedFailureCountertest:prose}:{}),
    ...(stage>=8?{actualRoleResponses:prose,actualRestorationToBaseline:prose,actualChangedStructuralCondition:prose,actualCombinedFailureCountertest:prose}:{}),
    ...(stage===8?{lawRef:{planeId:'mortal',domain:'origin-pattern'},lawSeal:Arcane.originalLaw(s,{planeId:'mortal',domain:'origin-pattern'}).seal,lawAreaRadiusMetres:4,noLawRewriteOrAutomaticSpell:true,actualBoundedModelComparison:prose,actualNoEffectBeyondLimit:prose}:{}),
    ...(stage===9?{networkTopology:rows().find(x=>x.seal===sourceSeal).source.witness.details.networkTopology,actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,actualIsolatedInterfaceState:prose,actualNoUnaccountedDraw:prose}:{}),
    ...(bridge?{bridgeSourceSeals:bridge.sourceSeals,matrixFormationSeal:bridge.sourceSeals[0],noDuplicateStructureOrBenefit:true,actualRoleResponses:prose,actualRestorationToBaseline:prose,actualCoupledComponentResponse:prose,actualIndependentReturnCountertest:prose}:{}),
    ...Object.fromEntries(Shared.DEFINITIONS[application].observations.map(k=>[k,prose])),...extra};
   Core.event(s,'story',prose,details);return {actorId:get().actorId,witnessIndex:s.log.length-1};
  }
  const basic=sp.roles?[sp.roles[0],sp.roles[1],sp.roles[0]]:[1,2,1],integrated=sp.roles?[...sp.roles,sp.roles[0]]:stage===4?[1,2,3,1]:[1,2,3,4,1],independent=sp.roles?[sp.roles[0],...sp.roles.slice(1).reverse(),sp.roles[0]]:stage===4?[1,3,2,1]:[1,4,3,2,1];
  tomorrow();choose('success');const wrong=witness('basic',1,basic,'baseline',{formationSeal:'invented'});
  const before=JSON.stringify(s);A.throws(()=>owner.controlWork(s,wrong),/Actual earned independent Arcane scope/);A.equal(JSON.stringify(s),before);
  if(stage===6){const denied=witness('basic',1,basic,'baseline',{anatomySource:{kind:'ordinary',tissueKey:'organ:heart'}}),snap=JSON.stringify(s);A.throws(()=>owner.controlWork(s,denied),/Actual independent tissue/);A.equal(JSON.stringify(s),snap);}
  if(stage===7){const denied=witness('basic',1,basic,'baseline',{identityActorId:'player'}),snap=JSON.stringify(s);A.throws(()=>owner.controlWork(s,denied),/established spiritual or astral layer/);A.equal(JSON.stringify(s),snap);}
  if(stage===8||stage===9){const denied=witness('basic',1,basic,'baseline',stage===8?{lawAreaRadiusMetres:5}:{actualExistingNetwork:false}),snap=JSON.stringify(s);A.throws(()=>owner.controlWork(s,denied),/established local supernatural law|existing local Mana network/);A.equal(JSON.stringify(s),snap);}
  if(bridge){const denied=witness('basic',1,basic,'baseline',{bridgeSourceSeals:['wrong']});const snap=JSON.stringify(s);A.throws(()=>owner.controlWork(s,denied),/Actual earned independent Arcane scope/);A.equal(JSON.stringify(s),snap);}
  choose('refuse');const mana=status().currentEnergy,sta=phys().stamina,rng={rngState:get().rngState};Core.die(rng,100);
  const refusal=owner.controlWork(s,witness('basic',1,basic));A.equal(refusal.independentlyAccepted,false);A.equal(refusal.elapsedMinutes,5);
  A.equal(get().rngState,rng.rngState);A.equal(status().currentEnergy,mana);A.equal(phys().stamina,sta);
  A.equal(status().scopedMastery.some(x=>x.scope.application===application),false);
  if(bridge)A.equal(status().intermediateStages.find(x=>x.name===bridge.name).mastery.degree,2);
  const second=witness('basic',1,basic),same=JSON.stringify(s);A.throws(()=>owner.controlWork(s,second),/unused personal opportunity/);A.equal(JSON.stringify(s),same);
  function practice(mode,load,order,interference,degree){
   tomorrow();choose('success');const energy=status().currentEnergy,stamina=phys().stamina,minute=s.world.minutes,rng={rngState:get().rngState};
   Core.die(rng,100);Core.die(rng,20);
   const result=owner.controlWork(s,witness(mode,load,order,interference)),q=rows().at(-1).source;
   A.equal(result.independentlyAccepted,true);A.equal(q.check.success,true);A.equal(q.plan.essentialMana,base);A.equal(status().currentEnergy,energy-q.plan.manaSpent);
   A.equal(phys().stamina,stamina-2);A.equal(s.world.minutes,minute+15);A.equal(get().rngState,rng.rngState);A.equal(s.rngState,777);
   A.equal(status().scopedMastery.find(x=>x.scope.application===application).degree,degree);
  }
  practice('basic',1,basic,'baseline',2);practice('basic',1,basic,'baseline',3);
  practice('basic',3,basic,'baseline',5);practice('adapted',2,integrated,'ambient-shift',6);
  practice('integrated',3,integrated,'baseline',7);practice('independent',3,independent,'ambient-shift',8);
  // Peak requires exceptional check rather than assuming the maximum die grants it.
  tomorrow();choose('success');owner.controlWork(s,witness('independent',3,independent,'interruption'));
  const peak=status().scopedMastery.find(x=>x.scope.application===application),last=rows().at(-1).source;
  A.equal(peak.degree,last.check.degree==='exceptional'&&rows().filter(x=>x.source.origin===Control.ORIGIN&&x.source.scope.application===application&&x.source.exercise.mode==='independent').every(x=>x.source.check.degree==='exceptional')?9:8);
  A.equal(peak.currentlyApplicable,true);
  if(bridge){const m=status().intermediateStages.find(x=>x.name===bridge.name).mastery;A.equal(m.degree,peak.degree);A.deepEqual(m.sourceSeals.slice(0,bridge.sourceSeals.length),bridge.sourceSeals);}
  const altered=structuredClone(get()),receipt=altered.originalArcaneHigherArchitecture.sessions.at(-1);receipt.source.energyAfter++;receipt.seal=hash(receipt.source);
  A.equal(owner.verify(s,altered,'arcane'),false);
  A.equal(s.player.mana,99);A.equal(s.player.soulReserve,99);A.equal(status().earnedStage,stage);
  // An adverse real check must not erase historical mastery or leave
  // a previously mastered architecture permanently unable to recover.
  tomorrow();choose('injury');owner.controlWork(s,witness('basic',3,basic));
  const failed=rows().at(-1).source;A.equal(failed.check.success,false);
  const profile=()=>status().scopedMastery.find(x=>x.scope.application===application);
  A.equal(profile().degree,peak.degree);A.equal(profile().stableLoad,0);A.equal(profile().currentlyApplicable,false);
  for(const load of [1,2,3]){
   tomorrow();const day=Math.floor(s.world.minutes/1440),actorId=get().actorId,region=require('../world/lived-places').verifiedSiteRegion('crossing',null);
   if(stage===5&&load===3){
    s.world.minutes=day*1440+540;
    Core.event(s,'story',prose,{origin:Field.WITNESS,actorId,location:'crossing',measuredRadiusMetres:scope.radiusMetres,permissionThroughMinute:day*1440+690,
     actualLocalSurvey:true,explicitVoluntarySitePermission:true,isolatedFromOthers:true,personalManaOnly:true,
     actualMeasuredBoundary:prose,actualAmbientReference:prose,actualInterferenceCountertest:prose,actualPermissionAndAuthority:prose,actualSafeWithdrawal:prose,
     authorisedConnectedControlLoad:3,actualLoadEnvelopeVerified:true,actualLoadEnvelope:prose,actualLoadVariationCountertest:prose,actualReturnAtAllThreeLoads:prose});
    A.ok(Field.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
   }
   if(stage>=7){
    const mod={7:Astral,8:LocalLaw,9:Network}[stage],formationRow=rows().find(x=>x.source.stage===stage&&x.source.kind==='form'&&x.source.check?.success);
    s.world.minutes=day*1440+540;
    Core.event(s,'story',prose,{...formationRow.source.witness.details,origin:mod.WITNESS,actorId,location:'crossing',permissionThroughMinute:day*1440+690,
     voluntaryPersonalObservation:true,explicitVoluntarySitePermission:true,personalManaOnly:true,selfIdentityOnly:true,isolatedFromOthers:true,
     actualPermissionAndAuthority:prose,actualSafeWithdrawal:prose,actualIdentityCountertest:prose,
     authorisedConnectedControlLoad:load===3?3:2,actualLoadEnvelopeVerified:true,actualLoadEnvelope:prose,actualLoadVariationCountertest:prose,actualReturnAtBothLoads:prose,actualReturnAtAllThreeLoads:prose});
    A.ok(mod.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
   }
   choose('success');const actor=get(),body=phys(),shift={hash:'shift'};
   dailyProofs.set(day,{origin:'controlled-ceiling-recovery-fixture',privatePhysicalSite:'crossing',sourceRegionId:region,originalShiftProof:shift,day,actorId});
   const ctx={actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
   s.world.minutes=(day+1)*1440;
   const reserve=status().currentEnergy,stock=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log);
   A.ok(Control.afterDaily(s,ctx));const q=rows().at(-1).source;
   A.equal(q.controlProtocol,load===3?Control.FULL_RECOVERY_PROTOCOL:Control.RECOVERY_PROTOCOL);A.equal(q.scope.application,application);A.equal(q.exercise.mode,'basic');A.equal(q.exercise.load,load);
   A.equal(q.sourceBasis.adverseMinute,failed.completedMinute);A.equal(q.plan.command,0);
   A.equal(status().currentEnergy,reserve-q.plan.manaSpent);A.equal(body.stamina,stock-q.plan.staminaSpent);
   A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(owner.verify(s,actor,'arcane'),true);
   A.equal(Control.afterDaily(s,ctx),null);A.equal(profile().degree,peak.degree);
   A.equal(profile().currentlyApplicable,load>=2);A.equal(profile().stableLoad,load>=2?load:0);
   if(load===3){A.equal(q.sourceBasis.previousStableLoad,3);A.deepEqual(q.sourceBasis.previousControlSeals,peak.controlSeals);A.equal(q.sourceBasis.authorisation?.maximum,stage===5||stage>=7?3:undefined);const tampered=structuredClone(actor),last=tampered.originalArcaneHigherArchitecture.sessions.at(-1);last.source.sourceBasis.previousControlSeals=['foreign'];last.seal=hash(last.source);A.equal(owner.verify(s,tampered,'arcane'),false);}
   const forged=structuredClone(actor),bad=forged.originalArcaneHigherArchitecture.sessions.at(-1);bad.source.sourceBasis.adverseMinute--;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
  console.log('P6 independent '+application+' scoped control verified through degree '+peak.degree+' and full adverse load-three recovery PASS');
  }
 }
 A.equal(status().scopedMastery.length,9);A.equal(owner.verify(s,get(),'arcane'),true);
});


test('actual independent founder tissue source accepts expressed, rejects dormant, foreign or unsupported anatomy',()=>{
 const Foundation=require('../world/person-mechanical-foundations'),Tissue=require('../rules/independent-arcane-tissue-source'),Origins=require('../rules/congenital-origins');
 const birthSource={id:'person_2',day:0,mechanicalFoundationVersion:2},p={actorId:'emergent:person_2',birthSource,originHash:hash(birthSource)};
 const s={mechanicsVersion:2,world:{minutes:100},table:{realm:{mechanicsVersion:2,worldSeed:1}}},w=s.table.realm;
 const build=seed=>{w.worldSeed=seed;p.mechanicalFoundation=Foundation.build(w,p);};
 build(1);
 const ordinary=Tissue.anatomy(s,p,{kind:'ordinary',tissueKey:'neural:peripheral'},100);
 A.equal(ordinary.actorId,p.actorId);A.equal(ordinary.foundationSeal,p.mechanicalFoundation.seal);
 A.throws(()=>Tissue.anatomy(s,p,{kind:'ordinary',tissueKey:'organ:invented'},100),/Actual independent tissue/);
 const found={};
 for(let seed=1;seed<=30000&&(!found.expressed||!found.dormant);seed++){
  if(Origins.rarity({seed,actorId:p.actorId,originHash:p.originHash})==='none')continue;
  build(seed);for(const l of p.mechanicalFoundation.congenitalPhenotype.loci)if(['expressed','dormant'].includes(l.expression)&&!found[l.expression])found[l.expression]={seed,templateId:l.templateId};
 }
 A.ok(found.expressed&&found.dormant);
 build(found.expressed.seed);
 const input={kind:'congenital',templateId:found.expressed.templateId},verified=Tissue.anatomy(s,p,input,100);
 A.equal(verified.kind,'congenital');A.equal(verified.phenotypeSeal,p.mechanicalFoundation.congenitalPhenotype.seal);
 const forged=structuredClone(p);forged.mechanicalFoundation.congenitalPhenotype.loci[0].structure='invented';
 A.throws(()=>Tissue.anatomy(s,forged,input,100),/Actual independent tissue/);
 build(found.dormant.seed);
 A.throws(()=>Tissue.anatomy(s,p,{kind:'congenital',templateId:found.dormant.templateId},100),/Actual independent tissue/);
 const other=structuredClone(p);other.birthSource.species='nonhuman';other.originHash=hash(other.birthSource);other.mechanicalFoundation=Foundation.build(w,other);
 A.throws(()=>Tissue.anatomy(s,other,{kind:'ordinary',tissueKey:'neural:peripheral'},100),/Actual independent tissue/);
 console.log('P6 actual independent founder ordinary and expressed congenital tissue source PASS; dormant, altered and unsupported species rejected');
});


test('earned higher internal regulation uses the existing reserve and authentic private opportunity',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,priorKey,key}=fixture('arcane');
 A.equal(act(4,'map').independentlyAccepted,true);
 for(let i=0;i<6&&status().stages[0].points<6;i++){tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);}
 tomorrow();A.equal(act(4,'form').formed,true);
 const frozen=JSON.stringify(get()[priorKey]),formed=JSON.stringify(status().stages),seen=new Set();
 for(let i=0;i<6;i++){
  tomorrow();choose('success');
  const day=Math.floor(s.world.minutes/1440),actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-higher-day-fixture',privatePhysicalSite:'crossing',originalShiftProof:shift,day,actorId:actor.actorId});
  s.world.minutes=(day+1)*1440;
  const ctx={actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}},
   balance=status().currentEnergy,stamina=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log),rng={rngState:actor.rngState};
  Core.die(rng,100);Core.die(rng,20);
  const result=Control.afterDaily(s,ctx),q=rows().at(-1).source;
  A.ok(result);A.equal(q.controlProtocol,Control.ISOLATED_PROTOCOL);
  A.ok(['dynamic','lattice'].includes(q.scope.application));seen.add(q.scope.application);
  A.equal(q.witness,undefined);A.equal(q.check.success,true);
  A.equal(status().currentEnergy,balance-q.plan.manaSpent);A.equal(body.stamina,stamina-q.plan.staminaSpent);
  A.equal(actor.rngState,rng.rngState);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(s.player.mana,99);A.equal(s.rngState,777);A.equal(JSON.stringify(actor[priorKey]),frozen);
  A.equal(status().earnedStage,4);A.equal(JSON.stringify(status().stages),formed);A.equal(owner.verify(s,actor,'arcane'),true);
  A.equal(Control.afterDaily(s,ctx),null);
  const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);
  bad.source.scope.formationSeal='foreign';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
 }
 A.equal(seen.size,2);
 // At this point no new source-dependent scopes existed. The original V3
 // protocol remains verifiable for the earlier internal-only receipts.
 const first=rows().find(r=>r.source.controlProtocol===Control.ISOLATED_PROTOCOL);
 first.source.controlProtocol=Control.HIGHER_PROTOCOL;first.seal=hash(first.source);
 A.equal(owner.verify(s,get(),'arcane'),true);
 first.source.controlProtocol=Control.SOURCE_PROTOCOL;first.seal=hash(first.source);
 A.equal(owner.verify(s,get(),'arcane'),true);
 console.log('P6 controlled autonomous Dynamic Architecture and Circle-Lattice regulation PASS');
});


test('earned local Field and Living Lattice exercises bind historical site and existing personal anatomy',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,priorKey}=fixture('arcane');
 const Places=require('../world/lived-places'),region=Places.verifiedSiteRegion('crossing',null),seen=new Set();
 for(let stage=4;stage<=6;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const frozen=JSON.stringify(get()[priorKey]),formed=JSON.stringify(status().stages);
 function daily(site='crossing'){
  tomorrow();choose('success');
  const day=Math.floor(s.world.minutes/1440),actor=get(),body=phys(),shift={hash:'shift'};
  const proof={origin:'controlled-higher-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId};
  dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;
  const ctx={actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
  const balance=status().currentEnergy,stamina=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log);
  const result=Control.afterDaily(s,ctx);if(!result)return null;
  const q=rows().at(-1).source;A.equal(q.controlProtocol,Control.ISOLATED_PROTOCOL);
  A.equal(q.witness,undefined);A.equal(q.check.success,true);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(status().currentEnergy,balance-q.plan.manaSpent);A.equal(body.stamina,stamina-q.plan.staminaSpent);
  A.equal(JSON.stringify(actor[priorKey]),frozen);A.equal(JSON.stringify(status().stages),formed);
  A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(owner.verify(s,actor,'arcane'),true);
  if(q.sourceBasis){
   const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);
   bad.source.sourceBasis.formationSeal='foreign';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
  return q;
 }
 for(let i=0;i<16&&seen.size<3;i++){
  const q=daily();A.ok(q);
  if(['field','fieldMatrix'].includes(q.scope.application)){
   A.equal(q.sourceBasis.kind,'historically-measured-local-boundary');A.equal(q.sourceBasis.site,'crossing');A.equal(q.sourceBasis.radiusMetres,4);
   A.equal(q.sourceBasis.noCurrentAmbientMeasurementOrExternalDraw,true);A.equal(q.exercise.mode,'basic');seen.add(q.scope.application);
   const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
   bad.source.site='foreign';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
  if(q.scope.application==='living'){
   A.equal(q.sourceBasis.kind,'revalidated-existing-personal-tissue');A.equal(q.sourceBasis.anatomy.actorId,get().actorId);
   A.equal(q.sourceBasis.anatomy.tissueKey,'neural:peripheral');A.equal(q.sourceBasis.noNewOrganTraitHealingOrConduit,true);seen.add('living');
   const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
   bad.source.sourceBasis.anatomy.tissueKey='organ:invented';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
 }
 A.equal(seen.size,3,'All three new source-bound applications must be exercised');
 console.log('P6 controlled local Field, Field-Matrix and personal Living Lattice autonomous regulation PASS');
});


test('isolated Astral, law and network rehearsals never grant connected application mastery',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,priorKey}=fixture('arcane');
 const Places=require('../world/lived-places'),region=Places.verifiedSiteRegion('crossing',null),seen=new Set(),targets=['astral','astralCircuit','law','network'];
 for(let stage=4;stage<=9;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const frozen=JSON.stringify(get()[priorKey]),formed=JSON.stringify(status().stages);
 const orders={astral:['disconnected','identity-boundary','disconnected'],astralCircuit:['disconnected','isolated-return','disconnected'],
  law:['inactive-model','energy-boundary','inactive-model'],network:['isolated-interface','feedback-isolation','isolated-interface']};
 function daily(){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-higher-day-fixture',privatePhysicalSite:'crossing',sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId});
  s.world.minutes=(day+1)*1440;const balance=status().currentEnergy,sta=body.stamina,log=JSON.stringify(s.log),clock=s.world.minutes;
  const result=Control.afterDaily(s,{actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}});
  A.ok(result);const q=rows().at(-1).source;
  A.equal(q.controlProtocol,Control.ISOLATED_PROTOCOL);A.equal(q.check.success,true);A.equal(q.witness,undefined);
  A.equal(status().currentEnergy,balance-q.plan.manaSpent);A.equal(body.stamina,sta-q.plan.staminaSpent);A.equal(s.world.minutes,clock);
  A.equal(JSON.stringify(s.log),log);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(JSON.stringify(actor[priorKey]),frozen);A.equal(JSON.stringify(status().stages),formed);
  if(targets.includes(q.scope.application)){
   seen.add(q.scope.application);A.equal(q.scope.isolatedRehearsal,true);A.deepEqual(q.exercise.order,orders[q.scope.application]);
   A.equal(q.sourceBasis.kind,'isolated-historical-architecture-rehearsal');A.equal(q.sourceBasis.noLiveConnectionOrExternalEffect,true);A.equal(q.sourceBasis.noExternalAccessPermissionOrDraw,true);
   A.equal(q.plan.command,0);A.equal(q.exercise.load,1);
   const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);
   delete bad.source.scope.isolatedRehearsal;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
  A.equal(owner.verify(s,actor,'arcane'),true);
 }
 const rehearsals=()=>status().scopedMastery.filter(m=>m.scope.isolatedRehearsal);
 for(let i=0;i<50&&!(rehearsals().length===4&&rehearsals().every(m=>m.degree===3));i++)daily();
 A.equal(seen.size,4);A.equal(rehearsals().length,4);A.ok(rehearsals().every(m=>m.degree===3&&!m.currentlyApplicable&&m.stableLoad===0));
 A.equal(status().scopedMastery.some(m=>targets.includes(m.scope.application)&&!m.scope.isolatedRehearsal),false);
 A.equal(status().intermediateStages.find(m=>m.name==='Astral Circuit Synthesis').mastery.degree,2);
 console.log('P6 controlled four isolated higher rehearsal scopes through III, no coupled mastery transfer PASS');
});


test('Fifth research consumes only fresh measured authorised field opportunities and original component checks',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,Field}=fixture('arcane');
 A.equal(act(4,'map').independentlyAccepted,true);
 for(let i=0;i<6&&status().stages[0].points<6;i++){tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);}
 tomorrow();A.equal(act(4,'form').formed,true);
 const Places=require('../world/lived-places'),region=Places.verifiedSiteRegion('crossing',null);
 const phrase='Actual witnessed field survey measured a safe isolated reference, bounded voluntary permission and withdrawal.';
 function dayContext(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-field-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 // Earn actual Dynamic regulation with original receipts before research.
 for(let i=0;i<10&&!status().scopedMastery.some(m=>m.scope.application==='dynamic'&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=dayContext(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='dynamic'&&m.degree>=3));
 tomorrow();let day=Math.floor(s.world.minutes/1440),ctx=dayContext(day);
 s.world.minutes=(day+1)*1440;const denied=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),denied);
 let formed=false;const seen=new Set();
 for(let i=0;i<24&&!formed;i++){
  tomorrow();day=Math.floor(s.world.minutes/1440);s.world.minutes=day*1440+540;
  const actorId=get().actorId,d={origin:Field.WITNESS,actorId,location:'crossing',measuredRadiusMetres:4,permissionThroughMinute:day*1440+690,
   actualLocalSurvey:true,explicitVoluntarySitePermission:true,isolatedFromOthers:true,personalManaOnly:true,
   actualMeasuredBoundary:phrase,actualAmbientReference:phrase,actualInterferenceCountertest:phrase,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase};
  Core.event(s,'story',phrase,{...d,explicitVoluntarySitePermission:false});
  const invalid=JSON.stringify(s);A.throws(()=>Field.record(s,{actorId,witnessIndex:s.log.length-1}),/permission/i);A.equal(JSON.stringify(s),invalid);
  Core.event(s,'story',phrase,d);const result=Field.record(s,{actorId,witnessIndex:s.log.length-1});A.ok(result.opportunitySeal);
  const source=get().originalArcaneFieldOpportunities.at(-1);
  A.equal(Field.verify(s,get()),true);
  const frozen=JSON.stringify(s);A.throws(()=>Field.record(s,{actorId,witnessIndex:s.log.length-1}),/permission/i);A.equal(JSON.stringify(s),frozen);
  choose(i===0?'refuse':'success');ctx=dayContext(day);s.world.minutes=(day+1)*1440;
  const oldEnergy=status().currentEnergy,oldStamina=phys().stamina,oldLog=JSON.stringify(s.log),clock=s.world.minutes;
  const research=owner.afterDaily(s,ctx);A.ok(research);const q=rows().at(-1).source;
  A.equal(q.stage,5);A.equal(q.witness,undefined);A.equal(q.architectureExercise.access.opportunitySeal,source.seal);
  A.equal(status().currentEnergy,oldEnergy-q.energySpent);A.equal(phys().stamina,oldStamina-q.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),oldLog);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);bad.source.architectureExercise.access.radiusMetres++;bad.seal=hash(bad.source);
  A.equal(owner.verify(s,forged,'arcane'),false);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=research.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,5);A.deepEqual([...seen],['fieldBoundary','ambientCoupling','feedbackIsolation']);
 A.ok(status().intermediateStages.some(m=>m.name==='Field-Matrix Coherence'));
 console.log('P6 controlled authorised autonomous Fifth Circle original formation and dated access PASS');
});


for(const standing of [false,true])test(standing?'standing clinical reference enables voluntary personal Sixth research without repeated examinations':'Sixth research uses original personal tissue, voluntary examination, and paid component checks',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,Clinical,Tissue,PersonalClinical}=fixture('arcane');
 for(let stage=4;stage<=5;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  phrase='A witnessed voluntary examination of the actual individual tissue, compatible Mana response, overload limit and safe disconnection.';
 function context(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-clinical-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId,originalShiftHash:'shift',independentDailySourceHash:hash({actorId:actor.actorId,day}),dailyProof:{action:'practice',focus:'arcane'}});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 for(let i=0;i<18&&!status().scopedMastery.some(m=>m.scope.application==='field'&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='field'&&m.degree>=3));
 tomorrow();let day=Math.floor(s.world.minutes/1440),ctx=context(day);
 s.world.minutes=(day+1)*1440;let frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 const seen=new Set();let formed=false,referenceSeal;
 if(standing){
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId,d={origin:PersonalClinical.WITNESS,actorId,location:'crossing',firstDay:day+1,lastDay:day+30,
   voluntaryPersonalExamination:true,voluntaryStandingSelfPracticeConsent:true,explicitLocalSitePermission:true,selfOnly:true,personalManaOnly:true,actualClinicalCountertest:phrase,actualSafeDisconnection:phrase,actualSelfPracticeLimits:phrase,actualAuthorityAndVoluntaryAccess:phrase,
   anatomySource:{kind:'ordinary',tissueKey:'neural:peripheral'},architectureScope:{channels:Build.arcaneProfile(5).channels,tissueId:'neural-peripheral'},actualExistingTissueAndManaCompatibility:true,noNewTraitOrganOrExternalConduit:true,noBypassOfCongenitalRestrictions:true,actualNerveOrSensoryResponse:phrase,biologicalOverloadLimit:phrase};
  Core.event(s,'story',phrase,{...d,voluntaryStandingSelfPracticeConsent:false});frozen=JSON.stringify(s);A.throws(()=>PersonalClinical.record(s,{actorId,witnessIndex:s.log.length-1}),/voluntary clinical/);A.equal(JSON.stringify(s),frozen);
  Core.event(s,'story',phrase,d);referenceSeal=PersonalClinical.record(s,{actorId,witnessIndex:s.log.length-1}).referenceSeal;A.ok(referenceSeal);A.equal(PersonalClinical.verify(s),true);
  A.throws(()=>PersonalClinical.record(s,{actorId,witnessIndex:s.log.length-1}),/bounded voluntary/);
 }
 for(let i=0;i<24&&!formed;i++){
  tomorrow();day=Math.floor(s.world.minutes/1440);s.world.minutes=day*1440+540;
  const actorId=get().actorId;let source;
  if(!standing){const d={origin:Clinical.WITNESS,actorId,location:'crossing',consentThroughMinute:day*1440+690,
   voluntaryPersonalExamination:true,selfOnly:true,personalManaOnly:true,actualClinicalCountertest:phrase,actualSafeDisconnection:phrase,
   anatomySource:{kind:'ordinary',tissueKey:'neural:peripheral'},architectureScope:{channels:Build.arcaneProfile(5).channels,tissueId:'neural-peripheral'},
   actualExistingTissueAndManaCompatibility:true,noNewTraitOrganOrExternalConduit:true,noBypassOfCongenitalRestrictions:true,actualNerveOrSensoryResponse:phrase,biologicalOverloadLimit:phrase};
  for(const change of [{voluntaryPersonalExamination:false},{selfOnly:false},{consentThroughMinute:day*1440+620},{anatomySource:{kind:'ordinary',tissueKey:'organ:invented'}}]){
   Core.event(s,'story',phrase,{...d,...change});frozen=JSON.stringify(s);
   A.throws(()=>Clinical.record(s,{actorId,witnessIndex:s.log.length-1}),/tissue|overload/i);A.equal(JSON.stringify(s),frozen);
  }
  Core.event(s,'story',phrase,d);A.ok(Clinical.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  source=get().originalArcaneTissueOpportunities.at(-1);
  A.equal(Clinical.verify(s,get()),true);frozen=JSON.stringify(s);
  A.throws(()=>Clinical.record(s,{actorId,witnessIndex:s.log.length-1}),/tissue/i);A.equal(JSON.stringify(s),frozen);
  }
  choose(i===0?'refuse':'success');ctx=context(day);s.world.minutes=(day+1)*1440;
  const energy=status().currentEnergy,stamina=phys().stamina,clock=s.world.minutes,log=JSON.stringify(s.log),
   result=owner.afterDaily(s,ctx);A.ok(result);
  const q=rows().at(-1).source;A.equal(q.stage,6);A.equal(q.witness,undefined);
  if(standing){A.equal(q.architectureExercise.access.clinicalReference.referenceSeal,referenceSeal);A.equal(q.architectureExercise.access.noNewDailyClinicalObservation,true);A.equal(get().originalArcaneTissueOpportunities,undefined);}else A.equal(q.architectureExercise.access.opportunitySeal,source.seal);A.equal(q.architectureExercise.access.anatomy.actorId,actorId);
  A.equal(q.architectureExercise.access.anatomy.tissueKey,'neural:peripheral');
  A.equal(status().currentEnergy,energy-q.energySpent);A.equal(phys().stamina,stamina-q.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
  bad.source.architectureExercise.access.anatomy.tissueKey='organ:invented';bad.seal=hash(bad.source);
  A.equal(owner.verify(s,forged,'arcane'),false);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,6);A.deepEqual([...seen],['tissueInterface','nerveRouting','overloadControl']);
 if(standing){
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId; s.world.minutes=day*1440+540;
  Core.event(s,'story',phrase,{origin:PersonalClinical.CLOSE,actorId,location:'crossing',referenceSeal,actualConsentWithdrawalOrSiteClosure:true,actualWithdrawalBasis:phrase});
  A.equal(PersonalClinical.withdraw(s,{referenceSeal,witnessIndex:s.log.length-1}).withdrawn,true);A.equal(owner.verify(s,get(),'arcane'),true);
  ctx=context(day);s.world.minutes=(day+1)*1440;const q={day,minute:day*1440+600,site:'crossing',offscreenOpportunity:dailyProofs.get(day)};A.equal(PersonalClinical.at(s,get(),q),null);
 }
 const before=JSON.stringify(status().stages);
 for(let i=0;i<12&&!status().scopedMastery.some(m=>m.scope.application==='living');i++){
  tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='living'&&m.scope.anatomy.tissueKey==='neural:peripheral'));
 A.equal(JSON.stringify(status().stages),before);
 const transformed=structuredClone(get());transformed.originalHumanEvolution={rows:[{source:{kind:'recognition',accepted:true,minute:s.world.minutes-10,actualMinutes:5}}]};
 A.equal(Clinical.founderSupportedAt(transformed,s.world.minutes),false);
 A.equal(Clinical.founderSupportedAt(transformed,s.world.minutes-20),true);
 console.log(standing?'P6 controlled standing personal clinical Sixth formation, voluntary withdrawal and historical replay PASS':'P6 controlled voluntary autonomous Sixth Circle and post-formation personal tissue regulation PASS');
});


for(const standing of [false,true])test(standing?'standing astral reference enables original Seventh research and connected baseline':'Seventh research uses dated local astral access, own identity and paid original component checks',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,Astral,AstralReference}=fixture('arcane');
 for(let stage=4;stage<=6;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  layer=require('../world/cosmology-ledger').seed().planes.spirit,
  phrase='A witnessed local astral response with individual identity safeguards, voluntary permission and safe disconnection.';
 function context(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-astral-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId,originalShiftHash:'shift',independentDailySourceHash:hash({actorId:actor.actorId,day}),dailyProof:{action:'practice',focus:'arcane'}});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 for(let i=0;i<24&&!status().scopedMastery.some(m=>m.scope.application==='living'&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='living'&&m.degree>=3));
 tomorrow();let day=Math.floor(s.world.minutes/1440),ctx=context(day);
 s.world.minutes=(day+1)*1440;let frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 const seen=new Set();let formed=false,referenceSeal;
 if(standing){
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId,d={origin:AstralReference.WITNESS,actorId,location:'crossing',firstDay:day+1,lastDay:day+30,
   actualInstalledBoundedAstralReference:true,voluntaryPersonalObservation:true,voluntaryStandingObservationConsent:true,explicitLocalSitePermission:true,exclusiveMorningSlot:true,personalManaOnly:true,selfIdentityOnly:true,
   noTransitOrSoulControl:true,noAutomaticAstralEffect:true,actualPhysicalReference:phrase,actualIdentityCountertest:phrase,actualObservationLimits:phrase,actualAuthorityAndVoluntaryAccess:phrase,
   architectureScope:{channels:Build.arcaneProfile(6).channels,layerId:layer.id},astralLayerOriginHash:layer.originHash,identityActorId:actorId,actualLocalLayerResponse:phrase,actualIdentityBoundary:phrase,actualSafeDisconnection:phrase};
  for(const change of [{voluntaryStandingObservationConsent:false},{identityActorId:'emergent:foreign'},{astralLayerOriginHash:'forged'},{noTransitOrSoulControl:false}]){Core.event(s,'story',phrase,{...d,...change});frozen=JSON.stringify(s);A.throws(()=>AstralReference.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);}
  Core.event(s,'story',phrase,d);referenceSeal=AstralReference.record(s,{actorId,witnessIndex:s.log.length-1}).referenceSeal;A.ok(referenceSeal);A.equal(AstralReference.verify(s),true);
  A.throws(()=>AstralReference.record(s,{actorId,witnessIndex:s.log.length-1}));
 }
 for(let i=0;i<24&&!formed;i++){
  tomorrow();day=Math.floor(s.world.minutes/1440);s.world.minutes=day*1440+540;
  const actorId=get().actorId;let source;
  if(!standing){const d={origin:Astral.WITNESS,actorId,location:'crossing',permissionThroughMinute:day*1440+690,
   voluntaryPersonalObservation:true,explicitVoluntarySitePermission:true,personalManaOnly:true,selfIdentityOnly:true,
   noTransitOrSoulControl:true,noAutomaticAstralEffect:true,actualPermissionAndAuthority:phrase,actualIdentityCountertest:phrase,
   architectureScope:{channels:Build.arcaneProfile(6).channels,layerId:layer.id},astralLayerOriginHash:layer.originHash,identityActorId:actorId,
   actualLocalLayerResponse:phrase,actualIdentityBoundary:phrase,actualSafeDisconnection:phrase};
  for(const change of [{explicitVoluntarySitePermission:false},{selfIdentityOnly:false},{permissionThroughMinute:day*1440+620},{identityActorId:'emergent:foreign'},{astralLayerOriginHash:'forged'},{noTransitOrSoulControl:false}]){
   Core.event(s,'story',phrase,{...d,...change});frozen=JSON.stringify(s);
   A.throws(()=>Astral.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  }
  Core.event(s,'story',phrase,d);A.ok(Astral.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  source=get().originalArcaneAstralOpportunities.at(-1);
  A.equal(Astral.verify(s,get()),true);frozen=JSON.stringify(s);
  A.throws(()=>Astral.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  }
  choose(i===0?'refuse':'success');ctx=context(day);s.world.minutes=(day+1)*1440;
  const energy=status().currentEnergy,stamina=phys().stamina,clock=s.world.minutes,log=JSON.stringify(s.log),
   result=owner.afterDaily(s,ctx);A.ok(result);
  const q=rows().at(-1).source;A.equal(q.stage,7);A.equal(q.witness,undefined);
  if(standing){A.equal(q.architectureExercise.access.astralReference.referenceSeal,referenceSeal);A.equal(q.architectureExercise.access.noNewDailyAstralObservation,true);A.equal(get().originalArcaneAstralOpportunities,undefined);}else A.equal(q.architectureExercise.access.opportunitySeal,source.seal);A.equal(q.architectureExercise.access.layer.identityActorId,actorId);
  A.equal(q.architectureExercise.access.layer.layerId,layer.id);
  A.equal(status().currentEnergy,energy-q.energySpent);A.equal(phys().stamina,stamina-q.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
  bad.source.architectureExercise.access.layer.identityActorId='emergent:foreign';bad.seal=hash(bad.source);
  A.equal(owner.verify(s,forged,'arcane'),false);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,7);A.deepEqual([...seen],['astralLink','identityBoundary','safeDisconnection']);
 A.ok(status().intermediateStages.some(m=>m.name==='Astral Circuit Synthesis'));
 if(standing){
  const apps=['astral','astralCircuit'],profile=app=>status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);
  for(let i=0;i<8&&!apps.every(app=>profile(app)?.degree===3);i++){
   tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);s.world.minutes=(day+1)*1440;
   A.ok(Control.afterDaily(s,ctx));const q=rows().at(-1).source;A.equal(q.controlProtocol,Control.CONNECTED_PROTOCOL);A.equal(q.sourceBasis.access.astralReference.referenceSeal,referenceSeal);A.equal(q.exercise.load,1);
  }
  for(const app of apps)A.equal(profile(app)?.degree,3);
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId;s.world.minutes=day*1440+540;
  Core.event(s,'story',phrase,{origin:AstralReference.CLOSE,actorId,location:'crossing',referenceSeal,actualConsentWithdrawalOrSiteClosure:true,actualWithdrawalBasis:phrase});
  A.equal(AstralReference.withdraw(s,{referenceSeal,witnessIndex:s.log.length-1}).withdrawn,true);A.equal(owner.verify(s,get(),'arcane'),true);
  ctx=context(day);s.world.minutes=(day+1)*1440;A.equal(AstralReference.at(s,get(),{day,minute:day*1440+600,site:'crossing',offscreenOpportunity:dailyProofs.get(day)}),null);
 }
 for(let i=0;i<16&&!['astral','astralCircuit'].every(app=>status().scopedMastery.some(m=>m.scope.application===app&&m.scope.isolatedRehearsal));i++){
  tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(['astral','astralCircuit'].every(app=>status().scopedMastery.some(m=>m.scope.application===app&&m.scope.isolatedRehearsal)));
 A.equal(status().scopedMastery.some(m=>['astral','astralCircuit'].includes(m.scope.application)&&!m.scope.isolatedRehearsal),standing);
 console.log(standing?'P6 controlled standing Astral Seventh formation, connected III and withdrawal replay PASS':'P6 controlled voluntary autonomous Seventh Circle and isolated Astral Circuit regulation PASS');
});


for(const standing of [false,true])test(standing?'standing law reference enables original Eighth research and connected baseline':'Eighth research requires connected Astral mastery and fresh authorised original law manifestation',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,Shared,dailyProofs,key,LocalLaw,LawReference}=fixture('arcane');
 for(let stage=4;stage<=7;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  layer=require('../world/cosmology-ledger').seed().planes.spirit,
  ref={planeId:'mortal',domain:'origin-pattern'},law=Arcane.originalLaw(s,ref),radius=4,
  lawScopeId='law-'+hash({lawSeal:law.seal,site:'crossing',radius}).slice(0,32),
  phrase='Actual bounded local manifestation and energy countertest with voluntary site permission, isolated operation and safe withdrawal.';
 function context(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-law-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId,originalShiftHash:'shift',independentDailySourceHash:hash({actorId:actor.actorId,day}),dailyProof:{action:'practice',focus:'arcane'}});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 function opportunity(day){
  s.world.minutes=day*1440+540;
  const actorId=get().actorId,d={origin:LocalLaw.WITNESS,actorId,location:'crossing',permissionThroughMinute:day*1440+690,
   voluntaryPersonalObservation:true,explicitVoluntarySitePermission:true,personalManaOnly:true,isolatedFromOthers:true,
   noLawRewriteOrAutomaticSpell:true,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase,
   architectureScope:{channels:Build.arcaneProfile(7).channels,lawScopeId},lawRef:ref,lawSeal:law.seal,lawAreaRadiusMetres:radius,
   lawManifestation:phrase,observedLawLimit:phrase,actualEnergySupplyBoundary:phrase,actualLocalCounterexample:phrase};
  for(const change of [{explicitVoluntarySitePermission:false},{permissionThroughMinute:day*1440+620},{lawSeal:'forged'},{lawAreaRadiusMetres:0},{noLawRewriteOrAutomaticSpell:false},{actualLocalCounterexample:''}]){
   Core.event(s,'story',phrase,{...d,...change});const frozen=JSON.stringify(s);
   A.throws(()=>LocalLaw.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  }
  Core.event(s,'story',phrase,d);A.ok(LocalLaw.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  const source=get().originalArcaneLawOpportunities.at(-1),frozen=JSON.stringify(s);
  A.equal(LocalLaw.verify(s,get()),true);
  A.throws(()=>LocalLaw.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  return source;
 }
 // Isolated repeatability cannot stand in for a live original application.
 for(let i=0;i<32&&!status().scopedMastery.some(m=>m.scope.application==='astral'&&m.scope.isolatedRehearsal&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='astral'&&m.scope.isolatedRehearsal&&m.degree>=3));
 tomorrow();let day=Math.floor(s.world.minutes/1440);opportunity(day);
 let ctx=context(day);s.world.minutes=(day+1)*1440;let frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 // Earn the distinct connected scope with the original witnessed owner.
 for(let i=0;i<2;i++){
  tomorrow();choose('success');const formed=status().stages.find(x=>x.stage===7),
   actorId=get().actorId,application='astral',sp=Shared.DEFINITIONS[application];
  Core.event(s,'story',phrase,{origin:Control.WITNESS,actorId,location:'crossing',application,
   formationSeal:formed.sourceHash,architectureScope:formed.architecture.scope,mode:'basic',load:1,
   controlOrder:[sp.roles[0],sp.roles[1],sp.roles[0]],interference:'baseline',unassisted:true,noNewStructureSpellOrExternalEffect:true,
   actualCountertest:phrase,actualLoadBoundary:phrase,actualIdentityContinuityThroughout:phrase,actualDisconnectedState:phrase,actualRoleResponses:phrase,actualRestorationToBaseline:phrase,
   astralLayerOriginHash:layer.originHash,identityActorId:actorId,noTransitOrSoulControl:true,noAutomaticAstralEffect:true,
   ...Object.fromEntries(sp.observations.map(k=>[k,phrase]))});
  A.equal(owner.controlWork(s,{actorId,witnessIndex:s.log.length-1}).completed,true);
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='astral'&&!m.scope.isolatedRehearsal&&m.degree>=3));
 tomorrow();day=Math.floor(s.world.minutes/1440);ctx=context(day);s.world.minutes=(day+1)*1440;frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 const seen=new Set();let formed=false,referenceSeal;
 if(standing){
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId,d={origin:LawReference.WITNESS,actorId,location:'crossing',firstDay:day+1,lastDay:day+30,
   actualInstalledBoundedLawReference:true,voluntaryPersonalObservation:true,voluntaryStandingObservationConsent:true,explicitLocalSitePermission:true,exclusiveMorningSlot:true,personalManaOnly:true,isolatedFromOthers:true,noLawRewriteOrAutomaticSpell:true,
   actualPhysicalReference:phrase,actualLocalCounterexample:phrase,actualSafeWithdrawal:phrase,actualObservationLimits:phrase,actualAuthorityAndVoluntaryAccess:phrase,
   architectureScope:{channels:Build.arcaneProfile(7).channels,lawScopeId},lawRef:ref,lawSeal:law.seal,lawAreaRadiusMetres:radius,lawManifestation:phrase,observedLawLimit:phrase,actualEnergySupplyBoundary:phrase};
  for(const change of [{voluntaryStandingObservationConsent:false},{lawSeal:'foreign'},{lawAreaRadiusMetres:radius+1},{noLawRewriteOrAutomaticSpell:false},{actualLocalCounterexample:''}]){Core.event(s,'story',phrase,{...d,...change});frozen=JSON.stringify(s);A.throws(()=>LawReference.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);}
  Core.event(s,'story',phrase,d);referenceSeal=LawReference.record(s,{actorId,witnessIndex:s.log.length-1}).referenceSeal;A.ok(referenceSeal);A.equal(LawReference.verify(s),true);A.throws(()=>LawReference.record(s,{actorId,witnessIndex:s.log.length-1}));
 }
 for(let i=0;i<24&&!formed;i++){
  tomorrow();day=Math.floor(s.world.minutes/1440);const source=standing?null:opportunity(day);
  choose(i===0?'refuse':'success');ctx=context(day);s.world.minutes=(day+1)*1440;
  const energy=status().currentEnergy,stamina=phys().stamina,clock=s.world.minutes,log=JSON.stringify(s.log),result=owner.afterDaily(s,ctx);A.ok(result);
  const q=rows().at(-1).source;A.equal(q.stage,8);A.equal(q.witness,undefined);
  if(standing){A.equal(q.architectureExercise.access.lawReference.referenceSeal,referenceSeal);A.equal(q.architectureExercise.access.noNewDailyLawObservation,true);}else A.equal(q.architectureExercise.access.opportunitySeal,source.seal);A.equal(q.architectureExercise.access.law.lawScopeId,lawScopeId);
  A.equal(q.architectureExercise.access.law.lawSeal,law.seal);
  A.equal(status().currentEnergy,energy-q.energySpent);A.equal(phys().stamina,stamina-q.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
  bad.source.architectureExercise.access.law.lawSeal='foreign';bad.seal=hash(bad.source);
  A.equal(owner.verify(s,forged,'arcane'),false);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,8);A.deepEqual([...seen],['lawManifestation','lawLimit']);
 if(standing){
  const profile=()=>status().scopedMastery.find(m=>m.scope.application==='law'&&!m.scope.isolatedRehearsal);
  for(let i=0;i<5&&profile()?.degree!==3;i++){
   tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);s.world.minutes=(day+1)*1440;
   A.ok(Control.afterDaily(s,ctx));const q=rows().at(-1).source;A.equal(q.controlProtocol,Control.CONNECTED_PROTOCOL);A.equal(q.sourceBasis.access.lawReference.referenceSeal,referenceSeal);A.equal(q.exercise.load,1);
  }
  A.equal(profile()?.degree,3);
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId;s.world.minutes=day*1440+540;
  Core.event(s,'story',phrase,{origin:LawReference.CLOSE,actorId,location:'crossing',referenceSeal,actualConsentWithdrawalOrSiteClosure:true,actualWithdrawalBasis:phrase});
  A.equal(LawReference.withdraw(s,{referenceSeal,witnessIndex:s.log.length-1}).withdrawn,true);A.equal(owner.verify(s,get(),'arcane'),true);
  ctx=context(day);s.world.minutes=(day+1)*1440;A.equal(LawReference.at(s,get(),{day,minute:day*1440+600,site:'crossing',offscreenOpportunity:dailyProofs.get(day)}),null);
 }
 for(let i=0;i<20&&!status().scopedMastery.some(m=>m.scope.application==='law'&&m.scope.isolatedRehearsal);i++){
  tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='law'&&m.scope.isolatedRehearsal));
 A.equal(status().scopedMastery.some(m=>m.scope.application==='law'&&!m.scope.isolatedRehearsal),standing);
 console.log(standing?'P6 controlled standing Law Eighth formation, connected III and withdrawal replay PASS':'P6 controlled authorised autonomous Eighth Circle and distinct Law rehearsal PASS');
});


for(const standing of [false,true])test(standing?'standing network reference enables original Ninth research and connected baseline':'Ninth research requires connected Law mastery and fresh authorised original network topology',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,Shared,dailyProofs,key,Network,NetworkReference}=fixture('arcane');
 for(let stage=4;stage<=8;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  layer=require('../world/cosmology-ledger').seed().planes.spirit,
  ref={planeId:'mortal',domain:'origin-pattern'},law=Arcane.originalLaw(s,ref),radius=4,
  lawScopeId='law-'+hash({lawSeal:law.seal,site:'crossing',radius}).slice(0,32),
  topology={nodes:['anchor-a','anchor-b','anchor-c'],edges:[['anchor-a','anchor-b'],['anchor-a','anchor-c'],['anchor-b','anchor-c']],interfaceNode:'anchor-a'},
  networkId='network-'+hash({site:'crossing',topology}).slice(0,32),
  phrase='Actual bounded local network coupling and collapse countertest with voluntary site permission, isolated operation and safe withdrawal.';
 function context(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-network-day-fixture',privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,day,actorId:actor.actorId,originalShiftHash:'shift',independentDailySourceHash:hash({actorId:actor.actorId,day}),dailyProof:{action:'practice',focus:'arcane'}});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 function opportunity(day){
  s.world.minutes=day*1440+540;
  const actorId=get().actorId,d={origin:Network.WITNESS,actorId,location:'crossing',permissionThroughMinute:day*1440+690,
   voluntaryPersonalObservation:true,explicitVoluntarySitePermission:true,personalManaOnly:true,isolatedFromOthers:true,
   noAutomaticNetworkControlOrEnergyDraw:true,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase,
   architectureScope:{channels:Build.arcaneProfile(8).channels,networkId},networkTopology:topology,actualExistingNetwork:true,
   ...Object.fromEntries(Shared.DEFINITIONS.network.observations.map(k=>[k,phrase]))};
  for(const change of [{explicitVoluntarySitePermission:false},{permissionThroughMinute:day*1440+620},{actualExistingNetwork:false},{networkTopology:{...topology,edges:[['anchor-a','anchor-b'],['anchor-b','anchor-c']]}},{noAutomaticNetworkControlOrEnergyDraw:false},{actualCollapseBoundary:''}]){
   Core.event(s,'story',phrase,{...d,...change});const frozen=JSON.stringify(s);
   A.throws(()=>Network.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  }
  Core.event(s,'story',phrase,d);A.ok(Network.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  const source=get().originalArcaneNetworkOpportunities.at(-1),frozen=JSON.stringify(s);
  A.equal(Network.verify(s,get()),true);
  A.throws(()=>Network.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);
  return source;
 }
 // Isolated repeatability cannot stand in for a live original application.
 for(let i=0;i<32&&!status().scopedMastery.some(m=>m.scope.application==='law'&&m.scope.isolatedRehearsal&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='law'&&m.scope.isolatedRehearsal&&m.degree>=3));
 tomorrow();let day=Math.floor(s.world.minutes/1440);opportunity(day);
 let ctx=context(day);s.world.minutes=(day+1)*1440;let frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 // Earn the distinct connected scope with the original witnessed owner.
 for(let i=0;i<2;i++){
  tomorrow();choose('success');const formed=status().stages.find(x=>x.stage===8),
   actorId=get().actorId,application='law',sp=Shared.DEFINITIONS[application];
  Core.event(s,'story',phrase,{origin:Control.WITNESS,actorId,location:'crossing',application,
   formationSeal:formed.sourceHash,architectureScope:formed.architecture.scope,mode:'basic',load:1,
   controlOrder:[sp.roles[0],sp.roles[1],sp.roles[0]],interference:'baseline',unassisted:true,noNewStructureSpellOrExternalEffect:true,
   actualCountertest:phrase,actualLoadBoundary:phrase,actualIdentityContinuityThroughout:phrase,actualDisconnectedState:phrase,actualRoleResponses:phrase,actualRestorationToBaseline:phrase,
   lawRef:ref,lawSeal:law.seal,lawAreaRadiusMetres:radius,noLawRewriteOrAutomaticSpell:true,actualBoundedModelComparison:phrase,actualNoEffectBeyondLimit:phrase,
   ...Object.fromEntries(sp.observations.map(k=>[k,phrase]))});
  A.equal(owner.controlWork(s,{actorId,witnessIndex:s.log.length-1}).completed,true);
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='law'&&!m.scope.isolatedRehearsal&&m.degree>=3));
 tomorrow();day=Math.floor(s.world.minutes/1440);ctx=context(day);s.world.minutes=(day+1)*1440;frozen=JSON.stringify(s);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(JSON.stringify(s),frozen);
 const seen=new Set();let formed=false,referenceSeal;
 if(standing){
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId,d={origin:NetworkReference.WITNESS,actorId,location:'crossing',firstDay:day+1,lastDay:day+30,
   actualInstalledBoundedNetworkReference:true,voluntaryPersonalObservation:true,voluntaryStandingObservationConsent:true,explicitLocalSitePermission:true,exclusiveMorningSlot:true,personalManaOnly:true,isolatedFromOthers:true,noAutomaticNetworkControlOrEnergyDraw:true,
   actualPhysicalReference:phrase,actualCollapseBoundary:phrase,actualSafeWithdrawal:phrase,actualObservationLimits:phrase,actualAuthorityAndVoluntaryAccess:phrase,
   architectureScope:{channels:Build.arcaneProfile(8).channels,networkId},networkTopology:topology,actualExistingNetwork:true,...Object.fromEntries(Shared.DEFINITIONS.network.observations.map(k=>[k,phrase]))};
  for(const change of [{voluntaryStandingObservationConsent:false},{actualExistingNetwork:false},{networkTopology:{...topology,edges:[['anchor-a','anchor-b'],['anchor-b','anchor-c']]}},{noAutomaticNetworkControlOrEnergyDraw:false},{actualCollapseBoundary:''}]){Core.event(s,'story',phrase,{...d,...change});frozen=JSON.stringify(s);A.throws(()=>NetworkReference.record(s,{actorId,witnessIndex:s.log.length-1}));A.equal(JSON.stringify(s),frozen);}
  Core.event(s,'story',phrase,d);referenceSeal=NetworkReference.record(s,{actorId,witnessIndex:s.log.length-1}).referenceSeal;A.ok(referenceSeal);A.equal(NetworkReference.verify(s),true);A.throws(()=>NetworkReference.record(s,{actorId,witnessIndex:s.log.length-1}));
 }
 for(let i=0;i<24&&!formed;i++){
  tomorrow();day=Math.floor(s.world.minutes/1440);const source=standing?null:opportunity(day);
  choose(i===0?'refuse':'success');ctx=context(day);s.world.minutes=(day+1)*1440;
  const energy=status().currentEnergy,stamina=phys().stamina,clock=s.world.minutes,log=JSON.stringify(s.log),result=owner.afterDaily(s,ctx);A.ok(result);
  const q=rows().at(-1).source;A.equal(q.stage,9);A.equal(q.witness,undefined);
  if(standing){A.equal(q.architectureExercise.access.networkReference.referenceSeal,referenceSeal);A.equal(q.architectureExercise.access.noNewDailyNetworkSurvey,true);}else A.equal(q.architectureExercise.access.opportunitySeal,source.seal);A.equal(q.architectureExercise.access.network.networkId,networkId);
  A.deepEqual(q.architectureExercise.access.network.topology,topology);
  A.equal(status().currentEnergy,energy-q.energySpent);A.equal(phys().stamina,stamina-q.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged[key].sessions.at(-1);
  bad.source.architectureExercise.access.network.networkId='foreign';bad.seal=hash(bad.source);
  A.equal(owner.verify(s,forged,'arcane'),false);
  if(q.candidateResponse?.complete)seen.add(q.candidateResponse.component);
  if(i===0)A.equal(q.accepted,false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,9);A.deepEqual([...seen],['networkCoupling','feedbackIsolation','collapseContainment']);
 if(standing){
  const profile=()=>status().scopedMastery.find(m=>m.scope.application==='network'&&!m.scope.isolatedRehearsal);
  for(let i=0;i<5&&profile()?.degree!==3;i++){
   tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);s.world.minutes=(day+1)*1440;
   A.ok(Control.afterDaily(s,ctx));const q=rows().at(-1).source;A.equal(q.controlProtocol,Control.CONNECTED_PROTOCOL);A.equal(q.sourceBasis.access.networkReference.referenceSeal,referenceSeal);A.equal(q.exercise.load,1);
  }
  A.equal(profile()?.degree,3);
  tomorrow();day=Math.floor(s.world.minutes/1440);const actorId=get().actorId;s.world.minutes=day*1440+540;
  Core.event(s,'story',phrase,{origin:NetworkReference.CLOSE,actorId,location:'crossing',referenceSeal,actualConsentWithdrawalOrSiteClosure:true,actualWithdrawalBasis:phrase});
  A.equal(NetworkReference.withdraw(s,{referenceSeal,witnessIndex:s.log.length-1}).withdrawn,true);A.equal(owner.verify(s,get(),'arcane'),true);
  ctx=context(day);s.world.minutes=(day+1)*1440;A.equal(NetworkReference.at(s,get(),{day,minute:day*1440+600,site:'crossing',offscreenOpportunity:dailyProofs.get(day)}),null);
 }
 for(let i=0;i<20&&!status().scopedMastery.some(m=>m.scope.application==='network'&&m.scope.isolatedRehearsal);i++){
  tomorrow();choose('success');day=Math.floor(s.world.minutes/1440);ctx=context(day);
  s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='network'&&m.scope.isolatedRehearsal));
 A.equal(status().scopedMastery.some(m=>m.scope.application==='network'&&!m.scope.isolatedRehearsal),standing);
 console.log(standing?'P6 controlled standing Network Ninth formation, connected III and withdrawal replay PASS':'P6 controlled authorised autonomous Ninth Circle and distinct World Circuit rehearsal PASS');
});


test('fresh authorised connected practice earns separate upper application mastery without a new witnessed control action',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,Shared,dailyProofs,key,Astral,LocalLaw,Network}=fixture('arcane',{intelligence:30});
 for(let stage=4;stage<=9;stage++){
  if(stage>4)tomorrow();
  A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  phrase='Actual bounded observation of the established interface, voluntary local permission, isolation and safe withdrawal.';
 const forms=Object.fromEntries([7,8,9].map(stage=>[stage,rows().find(r=>r.source.stage===stage&&r.source.kind==='form'&&r.source.check?.success)]));
 const owners={7:Astral,8:LocalLaw,9:Network};
 function day(stage,choice='success',withAccess=true,loadProof=false,advancedMode=null,peakCondition=null){
  tomorrow();const day=Math.floor(s.world.minutes/1440),actorId=get().actorId;
  if(withAccess){
   s.world.minutes=day*1440+540;const mod=owners[stage],d={...forms[stage].source.witness.details,origin:mod.WITNESS,actorId,location:'crossing',
    permissionThroughMinute:day*1440+690,voluntaryPersonalObservation:true,explicitVoluntarySitePermission:true,personalManaOnly:true,
    selfIdentityOnly:true,isolatedFromOthers:true,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase,actualIdentityCountertest:phrase,...(loadProof?{authorisedConnectedControlLoad:2,actualLoadEnvelopeVerified:true,actualLoadEnvelope:phrase,actualLoadVariationCountertest:phrase,actualReturnAtBothLoads:phrase}:{}),...(advancedMode?{authorisedConnectedExercises:[advancedMode],actualCombinedRoleEnvelopeVerified:true,actualCombinedRoleEnvelope:phrase,actualCombinedFailureCountertest:phrase,actualSafeCombinedReturn:phrase,authorisedPlannedInterruption:true,actualInterruptionBoundary:phrase,actualSafeRestartCountertest:phrase}:{}),...(peakCondition?{authorisedConnectedControlLoad:3,actualLoadEnvelopeVerified:true,actualLoadEnvelope:phrase,actualLoadVariationCountertest:phrase,actualReturnAtAllThreeLoads:phrase,authorisedIndependentDesignExperiment:true,actualNovelDesignTestBoundary:phrase,actualCombinedFailureCountertest:phrase,actualSafeCombinedReturn:phrase,authorisedIndependentCondition:peakCondition,actualChangedStructuralCondition:phrase,actualConditionCountertest:phrase,authorisedPlannedInterruption:true,actualSafeRestartCountertest:phrase,actualMeasuredAmbientShift:true,actualAmbientShiftMeasurement:phrase}:{})};
   Core.event(s,'story',phrase,d);A.ok(mod.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  }
  choose(choice);const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-connected-day-fixture',privatePhysicalSite:'crossing',sourceRegionId:region,originalShiftProof:shift,day,actorId});
  const ctx={actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
  s.world.minutes=(day+1)*1440;const balance=status().currentEnergy,sta=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log),rng={rngState:actor.rngState};
  const result=Control.afterDaily(s,ctx);A.ok(result);const q=rows().at(-1).source;
  A.equal(q.witness,undefined);A.equal(q.accepted,choice!=='refuse');Core.die(rng,100);if(q.accepted)Core.die(rng,20);
  A.equal(actor.rngState,rng.rngState);A.equal(status().currentEnergy,balance-(q.accepted?q.plan.manaSpent:0));
  A.equal(body.stamina,sta-(q.accepted?q.plan.staminaSpent:0));A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(s.player.mana,99);A.equal(s.rngState,777);A.equal(owner.verify(s,actor,'arcane'),true);A.equal(Control.afterDaily(s,ctx),null);
  if(withAccess&&q.controlProtocol!==Control.ISOLATED_PROTOCOL){
   A.equal(q.controlProtocol,peakCondition?Control.INNOVATION_PROTOCOL:advancedMode?Control.INTEGRATED_PROTOCOL:loadProof?Control.VARIED_PROTOCOL:Control.CONNECTED_PROTOCOL);A.equal(q.scope.isolatedRehearsal,undefined);
   A.equal(q.sourceBasis.kind,peakCondition?'fresh-authorised-connected-independent-design':advancedMode?'fresh-authorised-connected-advanced-control':loadProof?'fresh-authorised-connected-load-variation':'fresh-authorised-connected-baseline');A.equal(q.sourceBasis.noNewSpellTransitRewriteOwnershipOrExternalDraw,true);
   if(peakCondition){A.equal(q.exercise.load,3);A.equal(q.sourceBasis.innovationAuthorisation.maximum,3);A.equal(q.exercise.mode,peakCondition==='load'?'basic':'independent');A.equal(q.exercise.interference,peakCondition==='load'?'baseline':peakCondition);if(peakCondition!=='load')A.ok(q.sourceBasis.innovationAuthorisation.designSeal);A.ok(q.plan.command>0||peakCondition==='load');const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.innovationAuthorisation.maximum=4;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);}else{A.equal(q.exercise.mode,advancedMode??'basic');A.equal(q.exercise.load,loadProof?2:1);if(advancedMode){A.ok(q.plan.command>0);A.equal(q.exercise.interference,advancedMode==='adapted'?'interruption':'baseline');A.equal(q.sourceBasis.advancedAuthorisation.mode,advancedMode);const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.advancedAuthorisation.mode='independent';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);}else A.equal(q.plan.command,0);}
   if(loadProof&&!peakCondition){A.equal(q.sourceBasis.loadAuthorisation.maximum,2);const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.loadAuthorisation.maximum=3;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);}
   const bad=structuredClone(actor),row=bad[key].sessions.at(-1);row.source.sourceBasis.access.opportunitySeal='foreign';row.seal=hash(row.source);
   A.equal(owner.verify(s,bad,'arcane'),false);
  }else A.ok(![Control.CONNECTED_PROTOCOL,Control.VARIED_PROTOCOL,Control.INTEGRATED_PROTOCOL,Control.INNOVATION_PROTOCOL].includes(q.controlProtocol));
  return q;
 }
 const formed=JSON.stringify(status().stages);
 A.equal(day(7,'refuse').scope.application,'astral');
 day(7,'success',false);
 for(const [stage,apps] of [[7,['astral','astralCircuit']],[8,['law']],[9,['network']]]){
  for(let i=0;i<4&&!apps.every(app=>status().scopedMastery.some(m=>m.scope.application===app&&!m.scope.isolatedRehearsal&&m.degree===3));i++)day(stage);
  for(const app of apps){
   const m=status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);
   A.equal(m?.degree,3);A.equal(m.currentlyApplicable,false);A.equal(m.stableLoad,0);
  }
  day(stage,'success',false);
  for(let i=0;i<apps.length;i++)day(stage,'success',true,true);
  for(const app of apps){const m=status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);A.equal(m.degree,5);A.equal(m.stableLoad,2);A.equal(m.currentlyApplicable,true);}
  // An ordinary load envelope is not permission to interrupt or integrate.
  const denied=day(stage,'success',true,true);A.equal(denied.controlProtocol,Control.ISOLATED_PROTOCOL);
  for(let i=0;i<apps.length;i++)A.equal(day(stage,'success',true,true,'adapted').controlProtocol,Control.INTEGRATED_PROTOCOL);
  for(const app of apps)A.equal(status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal).degree,6);
  for(let i=0;i<apps.length;i++)A.equal(day(stage,'success',true,true,'integrated').controlProtocol,Control.INTEGRATED_PROTOCOL);
  for(const app of apps){const m=status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);A.equal(m.degree,7);A.equal(m.stableLoad,2);}
  A.equal(day(stage,'success',true,true,'integrated').controlProtocol,Control.ISOLATED_PROTOCOL);
  for(let i=0;i<apps.length;i++)A.equal(day(stage,'success',true,false,null,'load').controlProtocol,Control.INNOVATION_PROTOCOL);
  for(const app of apps){const m=status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);A.equal(m.degree,7);A.equal(m.stableLoad,3);}
  const designs=new Map();for(let i=0;i<apps.length;i++){const q=day(stage,'success',true,false,null,'interruption');A.equal(q.controlProtocol,Control.INNOVATION_PROTOCOL);A.equal(q.check.degree,'exceptional',JSON.stringify({stage,scope:q.scope.application,check:q.check,plan:q.plan}));designs.set(q.scope.application,q.sourceBasis.innovationAuthorisation.designSeal);}
  for(const app of apps)A.equal(status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal).degree,8);
  A.equal(day(stage,'success',true,false,null,'interruption').controlProtocol,Control.ISOLATED_PROTOCOL);
  for(let i=0;i<apps.length;i++){const q=day(stage,'success',true,false,null,'ambient-shift');A.equal(q.controlProtocol,Control.INNOVATION_PROTOCOL);A.equal(q.sourceBasis.innovationAuthorisation.designSeal,designs.get(q.scope.application));}
  for(const app of apps){const m=status().scopedMastery.find(m=>m.scope.application===app&&!m.scope.isolatedRehearsal);A.equal(m.degree,9);A.equal(m.stableLoad,3);}
  A.equal(day(stage,'success',true,false,null,'ambient-shift').controlProtocol,Control.ISOLATED_PROTOCOL);
 }
 A.equal(JSON.stringify(status().stages),formed);
 console.log('P6 controlled fresh authorised connected Astral, Circuit, Law and World Circuit repeatability, variation, adaptation, integration and exceptional independent design through IX PASS');
});


test('fresh field survey and explicit advanced permission enable Field and Field-Matrix integration',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,Field}=fixture('arcane',{intelligence:30});
 for(let stage=4;stage<=5;stage++){
  if(stage>4)tomorrow();A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),apps=['field','fieldMatrix'],
  phrase='Actual measured local field boundary and authorised combined role envelope with isolated personal Mana and safe return.';
 const profile=app=>status().scopedMastery.find(m=>m.scope.application===app);
 function day(mode=null,radius=4,allow=true,peakCondition=null){
  tomorrow();const day=Math.floor(s.world.minutes/1440),actorId=get().actorId;
  if(mode){
   s.world.minutes=day*1440+540;
   Core.event(s,'story',phrase,{origin:Field.WITNESS,actorId,location:'crossing',measuredRadiusMetres:radius,permissionThroughMinute:day*1440+690,
    actualLocalSurvey:true,explicitVoluntarySitePermission:true,isolatedFromOthers:true,personalManaOnly:true,
    actualMeasuredBoundary:phrase,actualAmbientReference:phrase,actualInterferenceCountertest:phrase,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase,
    authorisedConnectedControlLoad:2,actualLoadEnvelopeVerified:true,actualLoadEnvelope:phrase,actualLoadVariationCountertest:phrase,actualReturnAtBothLoads:phrase,
    authorisedConnectedExercises:allow?[mode]:[],actualCombinedRoleEnvelopeVerified:true,actualCombinedRoleEnvelope:phrase,
    actualCombinedFailureCountertest:phrase,actualSafeCombinedReturn:phrase,authorisedPlannedInterruption:true,actualInterruptionBoundary:phrase,actualSafeRestartCountertest:phrase,...(peakCondition?{authorisedConnectedControlLoad:3,actualReturnAtAllThreeLoads:phrase,authorisedIndependentDesignExperiment:allow,actualNovelDesignTestBoundary:phrase,authorisedIndependentCondition:peakCondition,actualChangedStructuralCondition:phrase,actualConditionCountertest:phrase,actualMeasuredAmbientShift:true,actualAmbientShiftMeasurement:phrase}:{})});
   A.ok(Field.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  }
  choose('success');const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-field-advanced-fixture',privatePhysicalSite:'crossing',sourceRegionId:region,originalShiftProof:shift,day,actorId});
  const ctx={actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
  s.world.minutes=(day+1)*1440;const balance=status().currentEnergy,sta=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log);
  const result=Control.afterDaily(s,ctx);if(!result)return null;
  const q=rows().at(-1).source;
  A.equal(status().currentEnergy,balance-q.plan.manaSpent);A.equal(body.stamina,sta-q.plan.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(owner.verify(s,actor,'arcane'),true);A.equal(Control.afterDaily(s,ctx),null);
  if(q.controlProtocol===Control.FIELD_ADVANCED_PROTOCOL){
   A.equal(q.exercise.mode,mode);A.equal(q.sourceBasis.access.radiusMetres,4);A.equal(q.sourceBasis.noExternalDrawOrExpandedRadiusOrNewSpell,true);
   const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.access.radiusMetres++;bad.seal=hash(bad.source);
   A.equal(owner.verify(s,forged,'arcane'),false);
  }
  if(q.controlProtocol===Control.FIELD_DESIGN_PROTOCOL){
   A.equal(q.sourceBasis.access.radiusMetres,4);A.equal(q.sourceBasis.noExternalDrawOrExpandedRadiusOrNewSpell,true);A.equal(q.sourceBasis.innovationAuthorisation.maximum,3);
   A.equal(q.exercise.load,3);A.equal(q.exercise.mode,peakCondition==='load'?'basic':'independent');
   if(peakCondition!=='load')A.equal(q.check.degree,'exceptional',JSON.stringify(q.check));
   const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.innovationAuthorisation.maximum=4;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  }
  return q;
 }
 for(let i=0;i<60&&!apps.every(a=>profile(a)?.degree===5);i++)A.ok(day());
 for(const a of apps)A.equal(profile(a)?.degree,5);
 const frozen=JSON.stringify(status().stages);
 A.notEqual(day('adapted',5)?.controlProtocol,Control.FIELD_ADVANCED_PROTOCOL);
 A.notEqual(day('adapted',4,false)?.controlProtocol,Control.FIELD_ADVANCED_PROTOCOL);
 for(let i=0;i<apps.length;i++)A.equal(day('adapted')?.controlProtocol,Control.FIELD_ADVANCED_PROTOCOL);
 for(const a of apps)A.equal(profile(a)?.degree,6);
 for(let i=0;i<apps.length;i++)A.equal(day('integrated')?.controlProtocol,Control.FIELD_ADVANCED_PROTOCOL);
 for(const a of apps)A.equal(profile(a)?.degree,7);
 A.notEqual(day('integrated')?.controlProtocol,Control.FIELD_ADVANCED_PROTOCOL);
 A.notEqual(day('peak',5,true,'load')?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);
 A.notEqual(day('peak',4,false,'load')?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);
 for(let i=0;i<apps.length;i++)A.equal(day('peak',4,true,'load')?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);
 for(const a of apps){A.equal(profile(a)?.degree,7);A.equal(profile(a)?.stableLoad,3);}
 const designs=new Map();for(let i=0;i<apps.length;i++){const q=day('peak',4,true,'interruption');A.equal(q?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);designs.set(q.scope.application,q.sourceBasis.innovationAuthorisation.designSeal);}
 for(const a of apps)A.equal(profile(a)?.degree,8);
 A.notEqual(day('peak',4,true,'interruption')?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);
 for(let i=0;i<apps.length;i++){const q=day('peak',4,true,'ambient-shift');A.equal(q?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);A.equal(q.sourceBasis.innovationAuthorisation.designSeal,designs.get(q.scope.application));}
 for(const a of apps){A.equal(profile(a)?.degree,9);A.equal(profile(a)?.stableLoad,3);}
 A.notEqual(day('peak',4,true,'ambient-shift')?.controlProtocol,Control.FIELD_DESIGN_PROTOCOL);
 A.equal(JSON.stringify(status().stages),frozen);
 console.log('P6 controlled fresh authorised Field and Field-Matrix adaptation, integration and independent design through IX PASS');
});


test('personal higher structural innovation requires exact design and real distinct-condition proof for IX',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,key,Field}=fixture('arcane',{intelligence:30});
 for(let stage=4;stage<=6;stage++){
  if(stage>4)tomorrow();A.equal(act(stage,'map').independentlyAccepted,true);
  for(let i=0;i<6&&status().stages.find(x=>x.stage===stage).points<6;i++){tomorrow();A.equal(act(stage,'practice').independentlyAccepted,true);}
  tomorrow();A.equal(act(stage,'form').formed,true);
 }
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),apps=['dynamic','lattice','living'],
  phrase='Actual measured local condition and exact personal design response with isolated personal Mana and safe return.';
 const profile=app=>status().scopedMastery.find(m=>m.scope.application===app);
 function day(app=null,change={}){
  tomorrow();const day=Math.floor(s.world.minutes/1440),actorId=get().actorId;
  if(app){
   const m=profile(app),design=rows().find(r=>r.source.controlProtocol===Control.PERSONAL_DESIGN_PROTOCOL&&r.source.scope.application===app&&r.source.exercise.mode==='independent'&&r.source.check?.success);
   A.ok(design);s.world.minutes=day*1440+540;
   Core.event(s,'story',phrase,{origin:Field.WITNESS,actorId,location:'crossing',measuredRadiusMetres:4,permissionThroughMinute:day*1440+690,
    actualLocalSurvey:true,explicitVoluntarySitePermission:true,isolatedFromOthers:true,personalManaOnly:true,
    actualMeasuredBoundary:phrase,actualAmbientReference:phrase,actualInterferenceCountertest:phrase,actualPermissionAndAuthority:phrase,actualSafeWithdrawal:phrase,
    authorisedPersonalDesignCountertest:true,authorisedConnectedControlLoad:3,actualLoadEnvelopeVerified:true,actualLoadEnvelope:phrase,actualReturnAtAllThreeLoads:phrase,
    personalDesignScope:m.scope,personalDesignSeal:design.source.sourceBasis.designSeal,
    actualPersonalArchitectureResponse:phrase,actualPersonalIsolationAndReturn:phrase,actualConditionCountertest:phrase,actualChangedStructuralCondition:phrase,
    authorisedIndependentCondition:'ambient-shift',actualMeasuredAmbientShift:true,actualAmbientShiftMeasurement:phrase,...change});
   A.ok(Field.record(s,{actorId,witnessIndex:s.log.length-1}).opportunitySeal);
  }
  choose('success');const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-personal-peak-fixture',privatePhysicalSite:'crossing',sourceRegionId:region,originalShiftProof:shift,day,actorId});
  const ctx={actor,body,workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
  s.world.minutes=(day+1)*1440;const energy=status().currentEnergy,sta=body.stamina,clock=s.world.minutes,log=JSON.stringify(s.log);
  const result=Control.afterDaily(s,ctx);if(!result)return null;const q=rows().at(-1).source;
  A.equal(status().currentEnergy,energy-q.plan.manaSpent);A.equal(body.stamina,sta-q.plan.staminaSpent);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(s.player.mana,99);A.equal(s.rngState,777);A.equal(owner.verify(s,actor,'arcane'),true);A.equal(Control.afterDaily(s,ctx),null);
  if(q.controlProtocol===Control.PERSONAL_PEAK_PROTOCOL){
   A.equal(q.scope.application,app);A.equal(q.exercise.load,3);A.equal(q.exercise.mode,'independent');A.equal(q.check.degree,'exceptional',JSON.stringify(q.check));
   A.equal(q.sourceBasis.noExternalDrawOrNewSpell,true);
   const forged=structuredClone(actor),bad=forged[key].sessions.at(-1);bad.source.sourceBasis.designSeal='foreign';bad.seal=hash(bad.source);
   A.equal(owner.verify(s,forged,'arcane'),false);
  }
  return q;
 }
 for(let i=0;i<90&&!apps.every(a=>profile(a)?.degree===8);i++)A.ok(day());
 for(const app of apps){A.equal(profile(app)?.degree,8);A.equal(profile(app)?.stableLoad,3);}
 const frozen=JSON.stringify(status().stages);
 A.notEqual(day('dynamic',{personalDesignSeal:'foreign'})?.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);
 A.notEqual(day('dynamic',{actualMeasuredAmbientShift:false})?.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);
 A.notEqual(day('dynamic',{authorisedPersonalDesignCountertest:false})?.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);
 for(const app of apps){
  A.equal(day(app)?.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);
  A.equal(profile(app)?.degree,9);
  A.notEqual(day(app)?.controlProtocol,Control.PERSONAL_PEAK_PROTOCOL);
 }
 A.equal(JSON.stringify(status().stages),frozen);
 console.log('P6 controlled personal Dynamic, Circle-Lattice and Living innovation and actual distinct-condition replication through IX PASS');
});


test('standing calibrated field station enables independently chosen Fifth research without repeated witnessed access',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control,dailyProofs,Station}=fixture('arcane');
 A.equal(act(4,'map').independentlyAccepted,true);
 for(let i=0;i<6&&status().stages[0].points<6;i++){tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);}
 tomorrow();A.equal(act(4,'form').formed,true);
 const region=require('../world/lived-places').verifiedSiteRegion('crossing',null),
  phrase='Actual installed calibrated local field reference, exclusive permission and safe withdrawal, no external energy draw.';
 function context(day,site='crossing'){
  const actor=get(),body=phys(),shift={hash:'shift'};
  dailyProofs.set(day,{origin:'controlled-station-day-fixture',actorId:actor.actorId,privatePhysicalSite:site,sourceRegionId:region,originalShiftProof:shift,
   originalShiftHash:'shift',independentDailySourceHash:hash({actorId:actor.actorId,day}),dailyProof:{action:'practice',focus:'arcane'},day});
  return {actor,body,workDay:day,site,originalShift:shift,originalShiftHash:'shift',condition:{},dailyActivity:{action:'practice',focus:'arcane'}};
 }
 for(let i=0;i<10&&!status().scopedMastery.some(m=>m.scope.application==='dynamic'&&m.degree>=3);i++){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);s.world.minutes=(day+1)*1440;A.ok(Control.afterDaily(s,ctx));
 }
 A.ok(status().scopedMastery.some(m=>m.scope.application==='dynamic'&&m.degree>=3));
 tomorrow();const day=Math.floor(s.world.minutes/1440),actorId=get().actorId,details={origin:Station.WITNESS,actorId,location:'crossing',
  radiusMetres:4,firstDay:day+1,lastDay:day+40,actualInstalledCalibratedReference:true,explicitStandingIndividualPermission:true,
  exclusiveMorningSlot:true,personalManaOnly:true,isolatedFromOthers:true,actualPhysicalInstallation:phrase,actualMeasuredBoundary:phrase,
  actualCalibratedAmbientReference:phrase,actualContestableInterferenceReference:phrase,actualAuthorityAndVoluntaryAccess:phrase,actualSafeWithdrawal:phrase};
 Core.event(s,'story',phrase,{...details,explicitStandingIndividualPermission:false});
 A.throws(()=>Station.record(s,{actorId,witnessIndex:s.log.length-1}),/bounded research window/);
 Core.event(s,'story',phrase,details);const {stationSeal}=Station.record(s,{actorId,witnessIndex:s.log.length-1});A.ok(stationSeal);
 A.throws(()=>Station.record(s,{actorId,witnessIndex:s.log.length-1}),/exclusive bounded/);
 A.equal(Station.verify(s),true);
 let formed=false;
 for(let i=0;i<24&&!formed;i++){
  tomorrow();choose(i===0?'refuse':'success');const day=Math.floor(s.world.minutes/1440),ctx=context(day);
  s.world.minutes=(day+1)*1440;const energy=status().currentEnergy,stamina=phys().stamina,log=JSON.stringify(s.log),clock=s.world.minutes;
  const q={minute:day*1440+600,day,site:'crossing',offscreenOpportunity:dailyProofs.get(day)};
  A.equal(Station.at(s,get(),{...q,site:'foreign'}),null);
  A.equal(Station.at(s,get(),{...q,offscreenOpportunity:{...q.offscreenOpportunity,dailyProof:{action:'study',focus:'arcane'}}}),null);
  const result=owner.afterDaily(s,ctx);A.ok(result);const x=rows().at(-1).source;
  A.equal(x.witness,undefined);A.equal(x.architectureExercise.access.stationReference.stationSeal,stationSeal);
  A.equal(x.architectureExercise.access.noNewAmbientMeasurementOrSuccessfulSurveyAssumed,true);
  A.equal(status().currentEnergy,energy-x.energySpent);A.equal(phys().stamina,stamina-x.staminaSpent);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.player.mana,99);A.equal(s.rngState,777);
  A.equal(owner.verify(s,get(),'arcane'),true);A.equal(owner.afterDaily(s,ctx),null);
  const forged=structuredClone(get()),bad=forged.originalArcaneHigherArchitecture.sessions.at(-1);
  bad.source.architectureExercise.access.stationReference.stationSeal='foreign';bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'arcane'),false);
  formed=result.formed;
 }
 A.equal(formed,true);A.equal(status().earnedStage,5);A.equal(get().originalArcaneFieldOpportunities,undefined);
 tomorrow();Core.event(s,'story',phrase,{origin:Station.CLOSE,stationSeal,location:'crossing',actualWithdrawalOrClosure:true,actualAuthorityAndReason:phrase});
 A.equal(Station.withdraw(s,{stationSeal,witnessIndex:s.log.length-1}).withdrawn,true);
 A.equal(Station.verify(s),true);A.equal(owner.verify(s,get(),'arcane'),true);
 const next=Math.floor(s.world.minutes/1440),ctx=context(next);s.world.minutes=(next+1)*1440;
 A.equal(Station.at(s,get(),{day:next,minute:next*1440+600,site:'crossing',offscreenOpportunity:dailyProofs.get(next)}),null);
 console.log('P6 controlled standing field station Fifth formation and historical withdrawal replay PASS');
});

test('Soul retained private own perception uses one authoritative reserve, including elapsed independent practice',()=>{
 const {s,get,phys,owner,choose,status,rows,formation,dailyProofs}=fixture('soul');
 function w(){Core.event(s,'story','Actual witnessed private own-pattern perception, without other soul access.',{origin:owner.PERCEPTION,actorId:get().actorId,location:s.world.location,formationSeal:formation.seal,selfOnly:true,noOtherIdentityAccess:true});return {actorId:get().actorId,witnessIndex:s.log.length-1};}
 choose('refuse');const prior=JSON.stringify(get().originalSoulLatticeThree),clock=s.world.minutes,stock=phys().stamina;
 A.equal(owner.perceive(s,w()).independentlyAccepted,false);A.equal(s.world.minutes,clock+5);A.equal(status().currentEnergy,28);
 choose('success');const args=w();A.equal(owner.perceive(s,args).completed,true);A.equal(status().currentEnergy,26);A.equal(s.world.minutes,clock+11);A.equal(phys().stamina,stock);
 A.equal(rows().at(-1).source.skillBefore,undefined);A.equal(rows().at(-1).source.formationSeal,formation.seal);
 const frozen=JSON.stringify(s);A.throws(()=>owner.perceive(s,args));A.equal(JSON.stringify(s),frozen);
 const wrong=structuredClone(get()),r=wrong.originalSoulHigherArchitecture.sessions.at(-1);r.source.formationSeal='foreign';r.seal=hash(r.source);A.equal(owner.verify(s,wrong,'soul'),false);
 const day=Math.floor(s.world.minutes/1440)+1;s.world.minutes=(day+1)*1440;choose('success');
 const shift={hash:'shift'},proof={privatePhysicalSite:'crossing',originalShiftProof:shift};dailyProofs.set(day,proof);
 const minute=s.world.minutes,result=owner.afterSoulDaily(s,{actor:get(),body:phys(),workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'soul'},condition:{}});
 A.equal(result.completed,true);A.equal(result.noAdditionalTime,true);A.equal(s.world.minutes,minute);A.equal(status().currentEnergy,24);A.equal(s.rngState,777);A.equal(s.player.soulReserve,99);A.equal(JSON.stringify(get().originalSoulLatticeThree),prior);
 A.equal(owner.verify(s,get(),'soul'),true);A.equal(owner.afterSoulDaily(s,{actor:get(),body:phys(),workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'soul'},condition:{}}),null);
});

test('Personal Soul precision uses genuine own-pattern experience, independent choice and the original reserve and body',()=>{
 const {s,get,phys,owner,choose,status,rows,formation,Tech}=fixture('soul');
 const properties={scope:'self',precision:true},phrase='The practitioner tests a deliberately more precise own-pattern observation against the previously measured identity boundary.';
 function witness(mode,sourceSeal,prop=properties){
  Core.event(s,'story',phrase,{origin:owner.PERCEPTION,actorId:get().actorId,location:s.world.location,formationSeal:formation.seal,selfOnly:true,noOtherIdentityAccess:true,
   ...(mode?{precisionComposition:{mode,sourceSeal,properties:prop},actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase}:{})});
  return {actorId:get().actorId,witnessIndex:s.log.length-1};
 }
 function reject(args){const before=JSON.stringify(s);A.throws(()=>owner.perceive(s,args));A.equal(JSON.stringify(s),before);}
 const stock=phys().stamina;reject(witness('use','foreign'));choose('success');A.equal(owner.perceive(s,witness()).completed,true);
 const original=rows().at(-1),base=original.source.check.modifier;
 reject(witness('develop','foreign'));reject(witness('develop',original.seal,{scope:'present',precision:true}));
 choose('refuse');A.equal(owner.perceive(s,witness('develop',original.seal)).developed,false);A.equal(status().currentEnergy,26);A.equal(phys().stamina,stock);
 choose('success');const developed=owner.perceive(s,witness('develop',original.seal)),earned=rows().at(-1);
 A.equal(developed.developed,true);A.equal(developed.actualReserveSpent,3);A.equal(developed.actualStaminaSpent,1);A.equal(earned.source.check.modifier,base+Tech.aptitude(s,'soul','invention',get().actorId).modifier);
 A.equal(status().currentEnergy,23);A.equal(phys().stamina,stock-1);
 const learned=status().learnedPerception;A.deepEqual(learned,{originalSourceHash:earned.seal,learnedAtMinute:s.world.minutes,composition:properties});
 A.equal(owner.historicalSoulPerception(s,get(),learned.learnedAtMinute-1,earned.seal),null);
 A.deepEqual(owner.historicalSoulPerception(s,get(),learned.learnedAtMinute,earned.seal),learned);
 reject(witness('develop',original.seal));reject(witness('use',original.seal));choose('success');
 const use=owner.perceive(s,witness('use',earned.seal)),active=rows().at(-1);
 A.equal(use.activated,true);A.equal(use.actualReserveSpent,3);A.equal(use.actualStaminaSpent,1);A.equal(active.source.check.modifier,base+1);A.equal(active.source.check.dc,12);
 A.equal(status().currentEnergy,20);A.equal(phys().stamina,stock-2);A.equal(s.rngState,777);A.equal(s.player.soulReserve,99);
 A.equal(owner.verify(s,get(),'soul'),true);
 const forged=structuredClone(get()),bad=forged.originalSoulHigherArchitecture.sessions.at(-1);bad.source.precisionComposition.sourceSeal=original.seal;bad.seal=hash(bad.source);A.equal(owner.verify(s,forged,'soul'),false);
 const material=load('../rules/independent-material-custody',{'node:crypto':Crypto,'../engine':E,'./core':Core,'./unified':{},'./world':{},'../world/simulation':{},'../world/emergent-people':{},'../world/person-presence':{},'./independent-original-higher-architectures':owner});
 A.deepEqual(material.learnedManuscript(s,get(),'soul_perception','composed',s.world.minutes,earned.seal),learned);
 A.equal(material.learnedManuscript(s,get(),'soul_perception','composed',s.world.minutes,original.seal),null);
});

test('Soul independent private formation uses actual mapped Forge and self-derived Sanctuary; Domain needs external evidence',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,dailyProofs}=fixture('soul');
 const before=JSON.stringify(get().originalSoulLatticeThree);
 function daily(choice='success'){
  tomorrow();choose(choice);const day=Math.floor(s.world.minutes/1440),shift={hash:'shift'},proof={day,privatePhysicalSite:'crossing',originalShiftProof:shift};
  dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;
  const ctx={actor:get(),body:phys(),workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'soul'},condition:{}};
  const clock=s.world.minutes,log=JSON.stringify(s.log),energy=status()?.currentEnergy??28,stamina=phys().stamina;
  const out=owner.afterSoulDaily(s,ctx);A.ok(out);A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);
  A.equal(status().currentEnergy,energy-out.actualReserveSpent);A.equal(phys().stamina,stamina-(out.actualStaminaSpent??0));
  A.equal(owner.verify(s,get(),'soul'),true);A.equal(owner.afterSoulDaily(s,ctx),null);A.equal(s.rngState,777);return out;
 }
 const initial=daily();A.equal(initial.kind,'original-own-soul-perception');A.equal(status().earnedStage,3);
 tomorrow();A.equal(act(4,'map').independentlyAccepted,true);
 A.equal(daily('refuse').independentlyAccepted,false);A.equal(status().stages[0].points,0);
 for(let i=0;i<24&&status().earnedStage<5;i++)daily();
 A.equal(status().earnedStage,5);A.deepEqual(status().intermediateStages.map(x=>x.name),['Inner Pattern Consolidation','Sanctuary Resonance Integration']);
 const privateRows=rows().filter(x=>x.source.architectureExercise?.protocol==='source-owned-private-soul-identity-operation-v1');
 A.ok(privateRows.some(x=>x.source.stage===4&&x.source.kind==='form'&&x.source.check.success));
 A.ok(privateRows.some(x=>x.source.stage===5&&x.source.kind==='map'&&x.source.accepted));
 A.ok(privateRows.every(x=>x.source.witness===undefined));
 const last=privateRows.at(-1),bad=structuredClone(get()),r=bad.originalSoulHigherArchitecture.sessions.find(x=>x.seal===last.seal);r.source.architectureExercise.identityScope.selfOrigin='foreign';r.seal=hash(r.source);A.equal(owner.verify(s,bad,'soul'),false);
 const blocked=daily();A.equal(blocked.kind,'original-own-soul-perception');A.equal(status().earnedStage,5);
 tomorrow();A.equal(act(6,'map').independentlyAccepted,true);A.equal(daily().kind,'soul-private-identity-progression');
 for(let i=0;i<6&&!status().stages.find(x=>x.stage===6).identity.completed.includes('boundedPresence');i++)A.equal(daily().kind,'soul-private-identity-progression');
 A.equal(status().stages.find(x=>x.stage===6).identity.completed[0],'boundedPresence');
 A.equal(daily().kind,'original-own-soul-perception');A.equal(status().earnedStage,5);
 for(let i=0;i<6&&!status().stages.find(x=>x.stage===6).identity.completed.includes('contestedResistance');i++){tomorrow();A.equal(act(6,'practice').independentlyAccepted,true);}
 A.equal(status().stages.find(x=>x.stage===6).identity.completed[1],'contestedResistance');
 for(let i=0;i<6&&!status().stages.find(x=>x.stage===6).identity.completed.includes('releaseField');i++)A.equal(daily().kind,'soul-private-identity-progression');
 A.equal(status().stages.find(x=>x.stage===6).identity.completed[2],'releaseField');
 A.equal(daily().kind,'original-own-soul-perception');A.equal(status().earnedStage,5);
 tomorrow();tomorrow();A.equal(act(6,'form').formed,true);
 for(let i=0;i<36&&status().earnedStage<7;i++)daily();
 A.equal(status().earnedStage,7);A.ok(rows().some(x=>x.source.stage===7&&x.source.kind==='form'&&x.source.check?.success&&x.source.witness===undefined));
 A.equal(JSON.stringify(get().originalSoulLatticeThree),before);
});

test('Early private Arcane control uses real earned Core and First Circle geometry, never a Matrix title',()=>{
 const {s,get,Control,formation}=fixture('arcane');
 const p=get(),minute=s.world.minutes,day=Math.floor(minute/1440),core=row({startMinute:600,actualMinutes:60,outcome:'ignited',accepted:true,check:{success:true},geometryAfter:'actual-core-geometry'}),first=row({startMinute:2040,actualMinutes:60,outcome:'circle-formed',accepted:true,check:{success:true},geometryAfter:'actual-first-geometry'});
 p.originalEarlyDisciplinePreparation.arcane.sessions.push(core,first);
 p.originalArcaneCore={coreIgnited:true,circles:1,originalSourceHash:core.seal,originalCircleOneSourceHash:first.seal};
 const q={controlProtocol:Control.EARLY_DAILY_PROTOCOL,minute:day*1440+600,day,offscreenOpportunity:{}},state={stage:1,energy:30,stability:95,controlOwner:'early',stages:{}},skill={rank:2,xp:0};
 const work=Control.plan(s,p,state,q,[],skill);A.ok(work);A.equal(work.scope.formationSeal,core.seal);A.equal(work.scope.application,'core');
 A.equal(Control.plan(s,p,{...state,energy:0},q,[],skill),null);A.equal(Control.plan(s,p,{...state,stage:3},q,[],skill),null);
 const bad=structuredClone(p);delete bad.originalArcaneCore.originalSourceHash;delete bad.originalArcaneCore.originalCircleOneSourceHash;A.equal(Control.plan(s,bad,state,q,[],skill),null);
});

test('Controlled early Core actual private control uses verified night balance and restores the exact account on rejected replay',()=>{
 const {s,get,phys,Control,EarlyNight,dailyProofs,choose}=fixture('arcane');
 const p=get();delete p.originalArcaneMatrix;
 const r=p.originalEarlyDisciplinePreparation.arcane,core=row({actorId:p.actorId,individualOriginHash:p.originHash,day:5,startMinute:5*1440+600,actualMinutes:60,outcome:'ignited',accepted:true,check:{success:true},geometryAfter:'actual-core-geometry'});
 r.sessions.push(core);r.lastAttemptDay=5;
 const capacity=Build.arcaneProfile(0).mana,recovery=require('../rules/independent-original-arcane-circle-two').ORIGINAL_EIGHT_HOUR_MANA_RECOVERY,stock=Math.min(capacity,recovery);
 p.originalArcaneCore={coreIgnited:true,circles:0,originalSourceHash:core.seal,currentMana:stock,structuredMana:capacity};
 r.manaRests=[row({origin:EarlyNight.ORIGIN,actorId:p.actorId,individualOriginHash:p.originHash,originalCombatEntrySeal:phys().npcOrigin.seal,completedDay:6,completedMinute:6*1440,structureSeal:core.seal,manaBefore:0,capacity,restoredMana:stock,manaAfter:stock})];
 A.equal(EarlyNight.replay(s,p,r).currentMana,stock);
 const day=7,shift={hash:'shift'},proof={day,privatePhysicalSite:'crossing',originalShiftProof:shift};dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;choose('success');
 const ctx={actor:p,body:phys(),workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'arcane'},condition:{}};
 s.fixtureRejectEarlyReplay=true;const frozen=JSON.stringify(s);A.throws(()=>Control.afterDaily(s,ctx),/failed original source replay/);A.equal(JSON.stringify(s),frozen);delete s.fixtureRejectEarlyReplay;
 const minute=s.world.minutes,sta=phys().stamina,log=JSON.stringify(s.log),out=Control.afterDaily(s,ctx);
 A.ok(out);A.equal(out.actualOriginalCheck,true);A.equal(p.originalArcaneCore.currentMana,stock-out.actualManaSpent);A.equal(phys().stamina,sta-out.actualStaminaSpent);
 A.equal(r.manaRests.at(-1).source.controlProtocol,Control.EARLY_DAILY_PROTOCOL);A.equal(r.manaRests.at(-1).source.scope.formationSeal,core.seal);
 A.equal(EarlyNight.replay(s,p,r).currentMana,p.originalArcaneCore.currentMana);A.equal(Control.afterDaily(s,ctx),null);A.equal(s.world.minutes,minute);A.equal(JSON.stringify(s.log),log);A.equal(s.rngState,777);A.equal(s.player.mana,99);
 A.equal(r.manaRemaining,undefined);A.equal(r.coreStability,undefined);A.equal(r.lastAttemptDay,5);
});


test('Arcane independent compound acquisition and adverse recovery use original personal decisions and paid regulation',()=>{
 const {s,get,phys,owner,act,tomorrow,status,rows,choose,Control}=fixture('arcane',{intelligence:30});
 const prose='Actual measured personal distinct load returns, changed channel interference and isolation before safe restoration.';
 A.equal(act(4,'map').independentlyAccepted,true);
 for(let k=0;k<12&&status().stages.find(x=>x.stage===4).points<6;k++){tomorrow();A.equal(act(4,'practice').independentlyAccepted,true);}
 tomorrow();A.equal(act(4,'form').formed,true);
 const formed=status().stages.find(x=>x.stage===4),application='dynamic',scope=formed.architecture.scope;
 const witness=(mode,load,order,extra={})=>{Core.event(s,'story',prose,{origin:Control.WITNESS,actorId:get().actorId,location:s.world.location,application,formationSeal:formed.sourceHash,architectureScope:scope,mode,load,controlOrder:order,interference:'ambient-shift',unassisted:true,noNewStructureSpellOrExternalEffect:true,actualCountertest:prose,actualLoadBoundary:prose,actualAdaptation:prose,actualConcurrentControl:prose,actualSafeIsolation:prose,actualIndependentDesign:prose,actualLiveReconfiguration:prose,actualFeedbackIsolation:prose,actualControlledReturn:prose,...extra});return {actorId:get().actorId,witnessIndex:s.log.length-1};};
 const profile=()=>status().scopedMastery.find(x=>x.scope.application===application),order=[1,2,1,2,3,1],compound={compoundLoads:[1,3],actualDistinctLoadReturns:prose};
 tomorrow();choose('success');const bad=witness('integrated',3,order,{...compound,compoundLoads:[3,3]}),snap=JSON.stringify(s);A.throws(()=>owner.controlWork(s,bad),/Actual earned independent Arcane scope/);A.equal(JSON.stringify(s),snap);
 choose('refuse');const prior=status().currentEnergy,stock=phys().stamina,time=s.world.minutes,refusal=owner.controlWork(s,witness('integrated',3,order,compound));A.equal(refusal.independentlyAccepted,false);A.equal(status().currentEnergy,prior);A.equal(phys().stamina,stock);A.equal(s.world.minutes,time+5);A.equal(profile(),undefined);
 function paid(mode,load,path,extra={},choice='success'){
  tomorrow();choose(choice);const before=status().currentEnergy,stamina=phys().stamina,minute=s.world.minutes,rng={rngState:get().rngState};Core.die(rng,100);Core.die(rng,20);
  const result=owner.controlWork(s,witness(mode,load,path,extra)),row=rows().at(-1),q=row.source;
  A.equal(result.independentlyAccepted,true);A.equal(status().currentEnergy,before-q.plan.manaSpent);A.equal(phys().stamina,stamina-q.plan.staminaSpent);A.equal(s.world.minutes,minute+15);A.equal(get().rngState,rng.rngState);A.equal(owner.verify(s,get(),'arcane'),true);
  A.equal(q.plan.essentialMana,3);return row;
 }
 const direct=paid('integrated',3,order,compound);A.equal(direct.source.check.degree,'exceptional');A.equal(direct.source.plan.overheadMana,4);A.equal(profile().degree,6);A.deepEqual(profile().controlSeals,[direct.seal]);A.equal(profile().stableLoad,3);
 paid('integrated',3,[1,2,3,1]);A.equal(profile().degree,7);A.equal(profile().currentlyApplicable,true);
 // A failed original check removes present control, not earned history.
 const failed=paid('basic',3,[1,2,1],{},'injury');A.equal(failed.source.check.success,false);A.equal(profile().degree,7);A.equal(profile().currentlyApplicable,false);
 const recovered=paid('integrated',3,[1,3,1,3,2,1],compound);A.equal(recovered.source.check.degree,'exceptional');A.equal(recovered.source.plan.command,0);A.equal(profile().degree,7);A.equal(profile().currentlyApplicable,true);A.deepEqual(profile().controlSeals,[recovered.seal]);
 const forged=structuredClone(get()),r=forged.originalArcaneHigherArchitecture.sessions.find(x=>x.seal===direct.seal);r.source.exercise.compoundLoads=[3,3];r.seal=hash(r.source);A.equal(owner.verify(s,forged,'arcane'),false);
 A.equal(status().earnedStage,4);A.equal(s.player.mana,99);A.equal(s.rngState,777);
});

const externalContext=level=>({operation:{version:2,observation:'Actual local time constraints alter the uncertainty of this otherwise feasible operation.',factors:[{axis:'time-pressure',level,reason:'The observed available work window makes precise execution more or less demanding.'}]}});
for(const system of ['arcane','soul'])test('Independent '+system+' structural practice uses shared contextual resistance without changing decision or cost',()=>{
 const {s,get,owner,act,tomorrow,rows}=fixture(system);
 act(4,'map');tomorrow();const baseline=structuredClone(s);
 const run=level=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(baseline));
  act(4,'practice','success',{difficultyContexts:externalContext(level)});return structuredClone(rows().at(-1).source);};
 const easy=run('minor-advantage'),hard=run('substantial-obstacle');
 A.equal(easy.situationalProtocol,1);A.equal(hard.check.dc-easy.check.dc,11);
 A.equal(easy.choice,hard.choice);A.equal(easy.check.roll,hard.check.roll);A.equal(easy.energySpent,hard.energySpent);A.equal(easy.staminaSpent,hard.staminaSpent);
 A.equal(owner.verify(s,get(),system),true);
 const bad=structuredClone(get()),key=system==='arcane'?'originalArcaneHigherArchitecture':'originalSoulHigherArchitecture',r=bad[key].sessions.at(-1);r.source.situationalProtocol=2;r.seal=hash(r.source);A.equal(owner.verify(s,bad,system),false);
});

test('Independent Soul reconstructs an owned compatible technique through an actual paid personal check',()=>{
 const {s,get,phys,owner,choose,status,rows,tomorrow,dailyProofs,pages,Tech}=fixture('soul');
 function daily(){
  tomorrow();choose('success');const day=Math.floor(s.world.minutes/1440),shift={hash:'shift'};
  dailyProofs.set(day,{day,privatePhysicalSite:'crossing',originalShiftProof:shift});s.world.minutes=(day+1)*1440;
  return owner.afterSoulDaily(s,{actor:get(),body:phys(),workDay:day,site:'crossing',originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'soul'},condition:{}});
 }
 A.equal(daily().completed,true);A.equal(status().learnedPerception,undefined);
 // Controlled exact custody proof (the actual physical transfer owner is
 // separately exercised); practical check and reserve replay are real.
 const proof={authorId:'emergent:person_2',authorOriginHash:'fixture-author',manuscriptId:'fixture-page',creationSeal:'page',transferSeal:'transfer',learnedSourceHash:'teacher-source',techniqueId:'soul_perception',variationMode:'composed',composition:{scope:'self',precision:true},bonus:1};
 pages.set(get().actorId,{available:s.world.minutes,proof});
 const result=daily(),earned=rows().at(-1);
 A.equal(result.developed,true);A.equal(result.actualReserveSpent,3);A.equal(result.actualStaminaSpent,1);
 A.equal(earned.source.perceptionProtocol,4);A.deepEqual(earned.source.manuscriptGuidance,proof);
 A.equal(earned.source.techniqueAptitude.kind,'acquisition');
 A.equal(status().learnedPerception.learnedAtMinute,s.world.minutes);
 A.equal(owner.historicalSoulPerception(s,get(),s.world.minutes-1,earned.seal),null);
 A.ok(owner.historicalSoulPerception(s,get(),s.world.minutes,earned.seal));
 const forged=structuredClone(get()),last=forged.originalSoulHigherArchitecture.sessions.at(-1);
 last.source.manuscriptGuidance.transferSeal='foreign';last.seal=hash(last.source);A.equal(owner.verify(s,forged,'soul'),false);
 A.equal(owner.verify(s,get(),'soul'),true);A.equal(s.rngState,777);
});
