'use strict';
// Actual original Arcane work from unignited Core. Competent mundane
// stats are controlled fixture preconditions, not earned skill or NPC claims.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/arcane-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_arcane_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
// Project-wide contextual assessment extends the existing original
// mundane and discipline owners. The exact same RNG produces different
// results only because genuine current difficulty changes.
// One actual witnessed scene is input, not a player-provided DC.
{
 const Scene=require('../rules/scene-check'),GM=require('../rules/gm-contextual-dc');
 const scene='The familiar dry courtyard provides a clear stable working surface, but intermittent nearby hammering breaks concentration.';
 const ctx=(level,axis='interference',quote='intermittent nearby hammering breaks concentration')=>({
  version:2,kind:'adjust',observation:'The actual current working circumstances substantially change this uncertain attempt.',
  factors:[{axis,level,source:'scene',quote,reason:'The directly witnessed current condition changes the specific task resistance and is not already in character attributes.'}]});
 const initial=structuredClone(s);initial.chatRuntime.scene=scene;
 const args={intent:'Read the actually visible marks on the courtyard ground',method:'reading'};
 const easy=structuredClone(initial),hard=structuredClone(initial),neutral=structuredClone(initial);
 const e=Scene.resolveLocal(easy,{...args,gmRuling:ctx('major-advantage','access','familiar dry courtyard provides a clear stable working surface')}),
  d=Scene.resolveLocal(hard,{...args,gmRuling:ctx('extreme-obstacle')}),n=Scene.resolveLocal(neutral,args);
 A.equal(e.check.roll,d.check.roll);A.equal(n.check.roll,d.check.roll);
 A.ok(d.check.dc-e.check.dc>=25);
 A.equal(easy.world.minutes,hard.world.minutes);A.equal(easy.world.minutes,neutral.world.minutes);
 const bad=structuredClone(initial),frozen=JSON.stringify(bad);
 A.throws(()=>Scene.resolveLocal(bad,{...args,gmRuling:ctx('major-obstacle','access','a nonexistent quoted observation')}),/quote an established scene/);
 A.equal(JSON.stringify(bad),frozen);
 const legacy={...structuredClone(initial),mechanicsVersion:1};
 A.throws(()=>GM.witness(legacy,ctx('major-obstacle')),/versioned GM contextual/);
 console.log('Project-wide actual contextual local action PASS: '+JSON.stringify({easy:e.check.dc,neutral:n.check.dc,hard:d.check.dc,roll:n.check.roll,noDoubleTime:true}));
 for(const [system,method] of [['arcane','mana-attunement'],['meridian','breath'],['soul','self-awareness'],['body','muscle']]){
  const easy=structuredClone(initial),hard=structuredClone(initial),args={system,method,minutes:15};
  const e=D.practice(easy,{...args,gmContext:ctx('major-advantage','access','familiar dry courtyard provides a clear stable working surface')}),
   d=D.practice(hard,{...args,gmContext:ctx('major-obstacle')});
  A.equal(e.check.roll,d.check.roll);A.equal(d.check.dc-e.check.dc,24);
  A.equal(easy.world.minutes,hard.world.minutes);A.equal(easy.player.stamina,hard.player.stamina);
  const owner=require('../rules/'+system+'-early-capability'),record=easy.table.disciplineTraining[system];
  owner.preparation(easy,record,e.target);
  const fake=structuredClone(easy),row=fake.table.disciplineTraining[system].candidateSessions[0];
  row.source.contextualDifficulty.gmContext.factors[0].quote='invented contextual fact';row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
  A.throws(()=>owner.preparation(fake,fake.table.disciplineTraining[system],e.target),/contextual difficulty source quote/);
  console.log('Project-wide actual contextual practice PASS: '+JSON.stringify({system,easy:e.check.dc,hard:d.check.dc,sameRoll:e.check.roll,easyEarned:e.earned,hardEarned:d.earned}));
 }
}
// Shared contextual resolution through actual ecology and material owners.
{
 const Habitat=require('../rules/habitat-survey'),Scene=require('../rules/scene-check'),Craft=require('../rules/field-crafting'),Production=require('../rules/physical-production-ledger');
 const scene='The unbroken visible tracks lie on clear ground, while falling leaves intermittently obscure the weaker impressions.';
 const context=(level,axis,quote)=>({version:2,kind:'adjust',observation:'The actual immediately witnessed circumstances substantially affect the current task difficulty.',factors:[{axis,level,source:'scene',quote,reason:'The particular observed factor changes this original task resistance instead of adding a free skill or output.'}]});
 const habitat=N.createIsolatedCandidate({seed:912433101,slug:'candidate_context_habitat',mode:'guided',age:18,path:'undecided',startLocation:'fen'}).state;
 habitat.chatRuntime.scene=scene;
 const prepared=Habitat.prepare(habitat),e=structuredClone(habitat),d=structuredClone(habitat),n=structuredClone(habitat);
 const easy=Scene.perform(e,{checkId:prepared.checkId,gmRuling:context('major-advantage','visibility','unbroken visible tracks lie on clear ground')}),
  hard=Scene.perform(d,{checkId:prepared.checkId,gmRuling:context('extreme-obstacle','visibility','falling leaves intermittently obscure the weaker impressions')}),
  neutral=Scene.perform(n,{checkId:prepared.checkId});
 A.equal(easy.roll,hard.roll);A.equal(hard.roll,neutral.roll);A.equal(easy.dc,2);A.equal(hard.dc,32);A.equal(e.world.minutes,d.world.minutes);
 A.equal(Habitat.historical(e,prepared.checkId).success,easy.success);
 A.equal(Habitat.historical(d,prepared.checkId).success,hard.success);
 const tampered=structuredClone(e);tampered.table.sceneChecks[prepared.checkId].gmRuling.factors[0].quote='invented historical source';tampered.table.habitatSurveyFindings[prepared.checkId].contextualDifficulty.evidence.factors[0].quote='invented historical source';
 A.throws(()=>Habitat.historical(tampered,prepared.checkId),/contextual difficulty source quote/);
 console.log('Project-wide actual contextual habitat investigation PASS: '+JSON.stringify({easy:easy.dc,neutral:neutral.dc,hard:hard.dc,roll:easy.roll,easySuccess:easy.success,hardSuccess:hard.success}));
 const material=structuredClone(s);
 // Explicit controlled fixture of original carried ingredients. The actual
 // recipe owner handles every consumed material, check, minute and output.
 material.player.inventory.marsh_reed=2;material.player.inventory.clean_rations=1;
 material.chatRuntime.scene='The prepared recipe has a clean stable work surface, but the available reeds require exceptional precision to separate the usable fibres.';
 const c1=structuredClone(material),c2=structuredClone(material),c3=structuredClone(material);
 const good=Craft.craft(c1,{gmContext:context('major-advantage','support','clean stable work surface')}),
  bad=Craft.craft(c2,{gmContext:context('extreme-obstacle','material-condition','available reeds require exceptional precision to separate the usable fibres')}),
  normal=Craft.craft(c3);
 A.equal(good.check.roll,bad.check.roll);A.equal(good.check.roll,normal.check.roll);A.equal(good.check.dc,2);A.equal(bad.check.dc,32);
 for(const x of [c1,c2,c3]){A.equal(x.player.inventory.marsh_reed??0,0);A.equal(x.player.inventory.clean_rations??0,0);A.equal(x.world.minutes,material.world.minutes+70);A.ok(Production.verify(x));}
 A.equal(c1.player.inventory.healing_balm??0,(material.player.inventory.healing_balm??0)+(good.succeeded?1:0));
 A.equal(c2.player.inventory.healing_balm??0,(material.player.inventory.healing_balm??0)+(bad.succeeded?1:0));
 console.log('Project-wide actual contextual material crafting PASS: '+JSON.stringify({easy:good.check.dc,neutral:normal.check.dc,hard:bad.check.dc,roll:good.check.roll,easyProduced:good.succeeded,hardProduced:bad.succeeded,actualInputsConserved:true}));
}
// Contextual wilderness search and original research owners. No raw DC,
// free shelter, new clue, fabricated investigator or repeat fieldwork roll.
{
 const Camp=require('../rules/wilderness-camp'),Guard=require('../rules/research-guard'),Research=require('../rules/research'),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const make=(slug,site)=>N.createIsolatedCandidate({seed:912433101,slug,mode:'guided',age:18,path:'undecided',startLocation:site}).state;
 const scene='The existing visible survey material has clear stable reference markings, although a separate disrupted arrangement obscures the evidence and requires difficult interpretation.';
 const context=(level,axis,quote)=>({version:2,kind:'adjust',observation:'The actual particular working conditions change the resistance of this original task.',factors:[{axis,level,source:'scene',quote,reason:'The current observed circumstance materially changes the actual task without granting skill, material or truth.'}]});
 const easy=context('decisive-advantage','access','clear stable reference markings'),hard=context('extreme-obstacle','information-quality','disrupted arrangement obscures the evidence');
 const field=make('candidate_context_shelter','forest');field.chatRuntime.scene=scene;
 const a=structuredClone(field),b=structuredClone(field),n=structuredClone(field),good=Camp.find(a,{gmContext:easy}),bad=Camp.find(b,{gmContext:hard}),neutral=Camp.find(n);
 A.equal(good.roll,bad.roll);A.equal(good.roll,neutral.roll);A.equal(good.dc,2);A.equal(bad.dc,neutral.dc+20);
 for(const state of [a,b,n]){A.equal(state.world.minutes,field.world.minutes+45);A.equal(state.player.stamina,field.player.stamina-3);}
 A.equal(good.found,true);A.ok(Camp.valid(a,a.table.sleepShelters[good.shelterId]));
 const forged=structuredClone(a),camp=forged.table.sleepShelters[good.shelterId];camp.contextualDifficulty.evidence.factors[0].quote='fabricated camp reference';
 camp.sourceEvent.details.contextualDifficulty=structuredClone(camp.contextualDifficulty);camp.sourceEventHash=hash(camp.sourceEvent);
 A.throws(()=>Camp.valid(forged,camp),/contextual difficulty source quote/);
 console.log('Project-wide actual contextual wilderness camp PASS: '+JSON.stringify({roll:good.roll,easy:good.dc,neutral:neutral.dc,hard:bad.dc,easyFound:good.found,hardFound:bad.found,actualTimeAndStamina:true}));
 const research=make('candidate_context_research','crossing');research.chatRuntime.scene=scene;
 const id='context_evolution_variant',truth={feasibility:'possible',requirements:['Original candidate observation of a locally known biological response','A distinct repeatable field observation'],acceptedHypotheses:['the witnessed response is repeatable']};
 research.table.researchPlans={[id]:{id,worldMinute:research.world.minutes,source:'Disposable GM-authored precommitted field research plan with bounded candidate truth.',parameters:{id,title:'Local biological response',kind:'evolution',skill:'survival',grade:1,novelty:'variant',truth}}};
 Guard.start(research,{id});
 const args={id,gmContext:easy},badArgs={id,gmContext:hard};
 function contrast(state,op,params={},compareTime=true){
  const yes=structuredClone(state),no=structuredClone(state),m=state.world.minutes,
   goodResult=Guard[op](yes,{...args,...params}),badResult=Guard[op](no,{...badArgs,...params}),
   e=Research.get(yes,id).contextualChecks.at(-1).source,c=Research.get(no,id).contextualChecks.at(-1).source;
  A.equal(e.check.roll,c.check.roll);A.ok(e.dc<c.dc);
  if(compareTime)A.equal(yes.world.minutes,no.world.minutes);
  A.ok(yes.world.minutes>=m);A.ok(Research.verifyContextualHistory(yes,Research.get(yes,id)));A.ok(Research.verifyContextualHistory(no,Research.get(no,id)));
  A.equal(yes.player.coins,no.player.coins);A.equal(Research.publicCard(Research.get(yes,id)).contextualChecks,undefined);
  console.log('Project-wide actual contextual research '+op+' PASS: '+JSON.stringify({roll:e.check.roll,easy:e.dc,hard:c.dc,easyDegree:e.check.degree,hardDegree:c.check.degree,actualTime:yes.world.minutes-m,goodResult,badResult}));
  return yes;
 }
 let current=contrast(research,'survey');
 const fake=structuredClone(current),rec=Research.get(fake,id).contextualChecks[0];rec.source.evidence.factors[0].quote='invented research source';rec.seal=hash(rec.source);
 A.throws(()=>Research.verifyContextualHistory(fake,Research.get(fake,id)),/contextual difficulty source quote/);
 current.table.researchMythSources={[id]:{local_record:{sourceId:'local_record',source:'Disposable already encountered specific local testimony on the bounded biological response.',sourceKind:'elder testimony',location:current.world.location,worldMinute:current.world.minutes,dc:15}}};
 current=contrast(current,'mythLead',{sourceId:'local_record'});
 current=contrast(current,'week');
 // Continue one actual supported project through the original research
 // thresholds; no manually assigned progress or pre-awarded proof.
 for(let i=0;i<8&&Research.get(current,id).progress<Research.get(current,id).track*.25;i++)Guard.week(current,args);
 A.ok(Research.get(current,id).progress>=Research.get(current,id).track*.25);
 current=contrast(current,'hypothesis',{hypothesis:'the witnessed response is repeatable'});
 for(let i=0;i<18&&Research.get(current,id).progress<Research.get(current,id).track;i++)Guard.week(current,args);
 A.equal(Research.get(current,id).progress,Research.get(current,id).track);
 const proved=contrast(current,'proof');
 A.equal(Research.get(proved,id).status,'proven');
 proved.table.researchReplicators={[id]:{local_field_researcher:{testerId:'local_field_researcher',source:'Disposable witnessed independent qualified tester and actual replication opportunity.',worldMinute:proved.world.minutes,skillRank:3,abilityScore:14}}};
 current=contrast(proved,'replication',{testerId:'local_field_researcher'});
 A.equal(Research.get(current,id).replications,1);
 // Fieldwork remains the prior original recorded check, not a new
 // contextual opportunity to reroll or change already resolved evidence.
 const frozen=JSON.stringify(current);A.throws(()=>Guard.fieldwork(current,{id,eventIndex:0,gmContext:easy}),/Unverified research truth/);A.equal(JSON.stringify(current),frozen);
}
const base=P.permanent(s);A.ok(Object.values(base.relativePermille).every(x=>x===1000));
const strong=C.resolvedCheck(18,20,14);
const practical=P.response(s,'core','mana-attunement',0,strong),
 theory=P.response(s,'core','formulae',0,strong);
A.ok(practical.correction>theory.correction);
function prepare(target,methods,length,state=s){
 for(let i=0;i<180;i++){
  if(state.player.stamina<=1)U.sleep(state,{hours:8});
  const minute=state.world.minutes,stock=state.player.stamina;
  const out=D.practice(state,{system:'arcane',method:methods[i%methods.length],minutes:15});
  A.equal(out.target,target);A.equal(state.world.minutes,minute+15);A.equal(state.player.stamina,stock-1);
  A.equal(out.check.modifier,20,'no duplicate aptitude modifier');
  A.equal(out.capabilityResponse.next/1000,out.progress);
  A.deepEqual(P.permanent(state).earnedEarlyStructures,target==='core'?[]:['core']);
  const rec=state.table.disciplineTraining.arcane;
  if(out.progress===length&&P.preparation(state,rec,target).ready)return i+1;
 }
 A.fail('Original Arcane work must reach readiness');
}
function earn(target,methods,length,geometry,state=s){
 let sessions=prepare(target,methods,length,state),failed=0;
 for(let i=0;i<12;i++){
  const before=state.world.minutes,mana=state.player.mana,stamina=state.player.stamina;
  const out=D.breakthrough(state,{system:'arcane',insightSpent:Math.min(2,state.player.insightPoints),...(geometry?{geometry}:{})});
  A.equal(state.world.minutes,before+180);
  if(out.check.success){
   A.equal(out.outcome,'breakthrough');A.equal(state.player.mana,mana);A.equal(state.player.stamina,stamina);
   return {sessions,failed};
  }
  failed++;const r=state.table.disciplineTraining.arcane;
  A.equal(r.target,target);
  const stopped=JSON.stringify(state);A.throws(()=>D.breakthrough(state,{system:'arcane',...(geometry?{geometry}:{})}),/recovery cooldown/);
  A.equal(JSON.stringify(state),stopped);
  W.advance(state,out.retryAfterDay-Math.floor(state.world.minutes/1440));
  if(!P.preparation(state,r,target).ready)sessions+=prepare(target,methods,length,state);
 }
 A.fail('Actual original Arcane rite never succeeded');
}

// Assess actual early-stage availability in independent disposable branches,
// not merely on an already completed IX architecture. Named sampling roles
// describe regulation observations, not additional channels.
function scopedArcaneFixture(state,application){
 const z=structuredClone(state),Control=require('../rules/arcane-structural-control'),Response=require('../rules/capability-response'),
  root=P.permanent(z),formation=Control.formation(z,root,application),sp=Control.DEFINITIONS[application],
  roles=sp.roles,base={core:1,first:1,dual:2,matrix:4,living:6,astral:7,law:8,network:9,lattice:3,fieldMatrix:5,astralCircuit:7}[application],sta=sp.stage>=4||sp.bridge?2:1,
  prose='The named actual regulation points are independently sampled, compared under bounded interference and restored to the resting baseline.';
 A.ok(formation);A.equal(Control.status(z).profiles.length,0);
 if(sp.bridge){
  const before=JSON.stringify(z),initial=Control.status(z).interstitialMastery.find(p=>p.scope.application===application);
  A.equal(initial.degree,2);A.equal(initial.currentlyApplicable,false);A.deepEqual(initial.sourceSeals,formation.bridge.sourceSeals);
  A.equal(JSON.stringify(z),before);A.equal(Control.mastery([],initial.scope,formation.completedMinute-1).degree,0);
 }
 const make=(target,mode,load,order,interference='baseline',extra={})=>{
  C.event(target,'story',prose,{origin:Control.WITNESS,actorId:target.player.capabilityProfile.grouped.source.actorId,
   location:target.world.location,application,formationSeal:formation.sourceSeal,architectureScope:formation.scope,
   mode,load,controlOrder:order,interference,actualRoleResponses:prose,actualRestorationToBaseline:prose,
   actualCountertest:prose,actualLoadBoundary:prose,actualAdaptation:prose,actualConcurrentControl:prose,
   actualSafeIsolation:prose,actualIndependentDesign:prose,unassisted:true,noNewStructureSpellOrExternalEffect:true,
   ...Object.fromEntries(sp.observations.map(k=>[k,prose])),
   ...(application==='living'?{anatomySource:{kind:'ordinary',tissueKey:formation.anatomy.tissueKey},noNewTraitOrganOrHealing:true}:{}),
   ...(['astral','astralCircuit'].includes(application)?{astralLayerOriginHash:formation.layer.layerOriginHash,identityActorId:formation.layer.identityActorId,noTransitOrSoulControl:true,noAutomaticAstralEffect:true,actualIdentityContinuityThroughout:prose,actualDisconnectedState:prose}:{}),
   ...(application==='law'?{lawSeal:formation.law.lawSeal,lawAreaRadiusMetres:formation.law.radiusMetres,noLawRewriteOrAutomaticSpell:true,actualBoundedModelComparison:prose,actualNoEffectBeyondLimit:prose}:{}),
   ...(application==='network'?{networkTopology:formation.network.topology,actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,actualIsolatedInterfaceState:prose,actualNoUnaccountedDraw:prose}:{}),
   ...(sp.bridge?{bridgeSourceSeals:formation.bridge.sourceSeals,noDuplicateStructureOrBenefit:true,
    matrixFormationSeal:formation.scope.matrixFormationSeal,measuredRadiusMetres:formation.scope.radiusMetres,
    actualCoupledComponentResponse:prose,actualIndependentReturnCountertest:prose}:{}),
   actualChangedStructuralCondition:prose,actualCombinedFailureCountertest:prose,...extra});
  return {witnessIndex:target.log.length-1};
 };
 const fund=(target,load,die=20)=>{
  for(let i=0;(target.player.mana<base+load||target.player.stamina<sta)&&i<20;i++)U.sleep(target,{hours:8});
  A.ok(target.player.mana>=base+load&&target.player.stamina>=sta);
  for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===die){target.rngState=seed;return;}
  A.fail('No deterministic named control seed');
 };
 const basic=[roles[0],roles[1],roles[0]],integrated=[...roles,roles[0]],independent=[roles[0],...roles.slice(1).reverse(),roles[0]];
 fund(z,1);
 const wrong=make(z,'basic',1,[roles[0],'invented-role',roles[0]]),frozen=JSON.stringify(z);
 A.throws(()=>Control.work(z,wrong),/Earned Arcane scope/);A.equal(JSON.stringify(z),frozen);
 if(application==='living'){
  const other=make(z,'basic',1,basic,'baseline',{anatomySource:{kind:'ordinary',tissueKey:'muscle:trunk'}}),before=JSON.stringify(z);
  A.throws(()=>Control.work(z,other),/Earned Arcane scope/);A.equal(JSON.stringify(z),before);
 }
 const invalid={
  lattice:[[{bridgeSourceSeals:['fake']},/Earned Arcane scope/],[{matrixFormationSeal:'wrong-matrix'},/Earned Arcane scope/],[{noDuplicateStructureOrBenefit:false},/Earned Arcane scope/]],
  fieldMatrix:[[{bridgeSourceSeals:['fake']},/Earned Arcane scope/],[{measuredRadiusMetres:(formation.scope.radiusMetres??0)+1},/Earned Arcane scope/],[{actualCoupledComponentResponse:''},/Earned Arcane scope/]],
  astralCircuit:[[{bridgeSourceSeals:['fake']},/Earned Arcane scope/],[{identityActorId:'wrong-actor'},/established spiritual or astral layer/],[{actualIndependentReturnCountertest:''},/Earned Arcane scope/]],
  astral:[[{identityActorId:'different-actor'},/established spiritual or astral layer/],[{noTransitOrSoulControl:false},/established spiritual or astral layer/],[{actualDisconnectedState:''},/Earned Arcane scope/]],
  law:[[{lawAreaRadiusMetres:(formation.law?.radiusMetres??0)+1},/established local supernatural law/],[{lawSeal:'wrong-source'},/established local supernatural law/],[{actualNoEffectBeyondLimit:''},/Earned Arcane scope/]],
  network:[[{actualExistingNetwork:false},/existing local Mana network/],[{actualNoUnaccountedDraw:''},/Earned Arcane scope/],[{networkTopology:{...formation.network?.topology,edges:[]}},/existing local Mana network/]]
 }[application]||[];
 for(const [extra,pattern] of invalid){
  const denied=make(z,'basic',1,basic,'baseline',extra),prior=JSON.stringify(z);
  A.throws(()=>Control.work(z,denied),pattern);A.equal(JSON.stringify(z),prior);
 }
 const originalManaMax=z.player.maxMana,originalCircle=z.player.arcane.circles,originalTechniques=JSON.stringify(z.table.arcaneTechniques),
 originalSoul=JSON.stringify(z.player.soul),originalRift=JSON.stringify(z.player.rift),originalPlane=z.world.planeId;
 const practice=(mode,load,order,interference,degree)=>{
  fund(z,load);const mana=z.player.mana,stamina=z.player.stamina,minute=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
  const result=Control.work(z,make(z,mode,load,order,interference));
  A.equal(result.mastery.degree,degree);A.equal(result.check.success,true);A.equal(z.player.mana,mana-result.manaSpent);
  A.equal(z.world.minutes,minute+15);
  const last=z.table.arcaneArchitecture.candidateStructuralControl.at(-1).source;
  A.equal(last.staminaBefore,stamina);A.equal(last.staminaAfter,stamina-sta);A.equal(last.rngAfter,rng.rngState);
  // Original daily world recovery and two market/ecology draws are not
  // extra training rewards or extra checks. Preserve the one paid receipt.
  const crossed=Math.floor((minute+15)/1440)>Math.floor(minute/1440);
  if(crossed){C.die(rng,20);C.die(rng,20);}
  A.equal(z.player.stamina,crossed?Math.min(z.player.maxStamina,stamina-sta+5):stamina-sta);
  A.equal(z.rngState,rng.rngState);
  A.equal(result.manaSpent,Response.cost(base,load,last.plan.score,last.plan.command));A.equal(last.plan.essentialMana,base);
 };
 if(application==='core'){
  const t=structuredClone(z),order=[...basic,...roles.slice(1),roles[0]],extra={compoundLoads:[1,3],actualDistinctLoadReturns:prose};
  fund(t,4);const bad=make(t,'integrated',3,order,'ambient-shift',{...extra,compoundLoads:[3,3]}),before=JSON.stringify(t);
  A.throws(()=>Control.work(t,bad),/Earned Arcane scope/);A.equal(JSON.stringify(t),before);
  const minute=t.world.minutes,mana=t.player.mana,out=Control.work(t,make(t,'integrated',3,order,'ambient-shift',extra));
  A.equal(out.check.degree,'exceptional');A.equal(out.mastery.degree,6);A.equal(out.mastery.stableLoad,3);A.equal(t.world.minutes,minute+15);
  const last=t.table.arcaneArchitecture.candidateStructuralControl.at(-1).source;
  A.equal(last.plan.overheadMana,4);A.equal(t.player.mana,mana-out.manaSpent);
  A.equal(out.manaSpent,Response.cost(base,4,last.plan.score,last.plan.command));
  fund(t,3);const integratedOut=Control.work(t,make(t,'integrated',3,integrated,'ambient-shift'));A.equal(integratedOut.mastery.degree,7);
  const beforeStatus=JSON.stringify(t),ready=Control.status(t).availability[0];
  A.equal(ready.historicalMastery,7);A.equal(ready.currentControl,true);A.equal(ready.scopeMatches,true);A.equal(ready.bodyReady,true);A.equal(ready.requiresFreshWitness,true);
  A.equal(ready.knownExercise.load,3);A.equal(ready.knownExercise.affordable,t.player.mana>=ready.knownExercise.manaRequired&&t.player.stamina>=ready.knownExercise.staminaRequired);
  A.equal(JSON.stringify(t),beforeStatus);
  const dry=structuredClone(t);dry.player.mana=0;
  const dryBefore=JSON.stringify(dry),dryView=Control.status(dry).availability[0];A.equal(dryView.historicalMastery,7);A.equal(dryView.knownExercise.affordable,false);A.equal(JSON.stringify(dry),dryBefore);
  A.equal(require('../rules/player-structural-depth').read(t,'arcane').scopedReadiness[0].historicalMastery,7);
 }
 practice('basic',1,basic,'baseline',2);practice('basic',1,basic,'baseline',3);
 practice('basic',3,basic,'baseline',5);
 practice('adapted',2,integrated,'ambient-shift',6);
 practice('integrated',3,integrated,'baseline',7);
 practice('independent',3,independent,'ambient-shift',8);
 practice('independent',3,independent,'interruption',9);
 const profile=Control.status(z).profiles[0];A.equal(profile.degree,9);
 const ranked=require('../rules/rank-depth').status(z).systems.arcane;
 A.equal(ranked.scopedMastery[0].degree,9);
 if(sp.bridge){
  A.equal(ranked.additionalMiddleStages.find(b=>b.name===formation.bridge.name).mastery.degree,9);
  A.deepEqual(profile.sourceSeals.slice(0,formation.bridge.sourceSeals.length),formation.bridge.sourceSeals);
 }
 A.equal(z.player.arcane.circles,originalCircle);A.equal(z.player.maxMana,originalManaMax);A.equal(JSON.stringify(z.table.arcaneTechniques),originalTechniques);
 A.deepEqual(P.permanent(z),root);
 A.equal(JSON.stringify(z.player.soul),originalSoul);A.equal(JSON.stringify(z.player.rift),originalRift);A.equal(z.world.planeId,originalPlane);
 const adverse=structuredClone(z);adverse.player.attributes.int=1;adverse.player.skills.arcana.rank=0;
 fund(adverse,3,1);const failure=Control.work(adverse,make(adverse,'basic',3,basic));
 A.equal(failure.check.success,false);A.equal(failure.mastery.degree,9);A.equal(failure.mastery.currentlyApplicable,false);
 const altered=structuredClone(z),row=altered.table.arcaneArchitecture.candidateStructuralControl.at(-1);
 row.source.manaAfter++;row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
 A.throws(()=>P.permanent(altered),/Arcane structural control source, check or resource proof/);
 console.log('P6 source-born Circle '+originalCircle+' '+application+' named structural control degree IX PASS: distinct roles, actual cost, no new architecture, adverse applicability and replay');
}

const ordinary=structuredClone(s),originalOrdinaryCombat=structuredClone(s);
const c=earn('core',['mana-attunement','formulae'],40);
A.equal(s.player.arcane.coreIgnited,true);A.equal(s.player.arcane.circles,0);
const core=P.permanent(s);A.deepEqual(core.earnedEarlyStructures,['core']);A.ok(core.relativePermille.force>1000);
scopedArcaneFixture(s,'core');
const geometry='A single closed triangular return with a balanced central Mana channel';
const first=earn('circle1',['core-geometry','mana-attunement','formulae'],100,geometry);
A.equal(s.player.arcane.circles,1);A.equal(s.player.arcane.geometry,geometry);A.equal(s.player.arcane.channels,1);
 // Real historical Core and Circle I practice supports cross-stage
 // adaptation; no new rank, Mana or elapsed time from retaining knowledge.
 {
  const z=structuredClone(s),M=require('../rules/cultivation-methods'),Custody=require('../rules/independent-material-custody'),actorId=z.player.capabilityProfile.grouped.source.actorId,
   coreRows=z.table.powerPhysiology.arcane.candidateRites[0].source.preparation,
   circleRows=z.table.powerPhysiology.arcane.candidateRites[1].source.preparation,
   shared=coreRows.find(r=>r.source.check.success&&circleRows.some(x=>x.source.check.success&&x.source.method===r.source.method)).source.method;
  const prior=M.learn(z,{system:'arcane',target:'core',order:[shared],name:'Retained core principle'});
  const before=z.world.minutes,energy=z.player.mana,rank=z.player.arcane.circles,rng=z.rngState;
  const next=M.learn(z,{system:'arcane',target:'circle1',order:[shared],name:'Adapted first circle principle',adaptedFrom:prior.id});
  A.equal(next.route,'adapted');A.equal(z.world.minutes,before);A.equal(z.player.mana,energy);A.equal(z.player.arcane.circles,rank);A.equal(z.rngState,rng);
  const retained=M.status(z).methods.find(x=>x.id===next.id);A.equal(retained.adaptedFrom,prior.id);
  const bad=structuredClone(z);bad.table.authoredCultivationMethods[1].source.adaptedFrom='not-earned';bad.table.authoredCultivationMethods[1].seal=require('node:crypto').createHash('sha256').update(JSON.stringify(bad.table.authoredCultivationMethods[1].source)).digest('hex');
  A.throws(()=>M.status(bad),/cross-stage method adaptation/);
  if(z.player.stamina<2)U.sleep(z,{hours:8});
  z.player.inventory.marsh_reed=1;
  const phrase='The practitioner inscribes the established native circulation and return procedure on a real reed leaf with its limitations.';
  const write=(seal)=>{C.event(z,'story',z.player.name+' records the actual retained cultivation method.',{origin:Custody.MANUSCRIPT_WRITE,actorId,location:z.world.location,decision:'accepted',techniqueId:M.MANUSCRIPT,variationMode:'composed',designId:next.id,learnedSourceHash:seal,actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});return {actorId,witnessIndex:z.log.length-1};};
  const badWrite=write('foreign-seal'),snapshot=JSON.stringify(z);A.throws(()=>Custody.manuscriptAction(z,badWrite));A.equal(JSON.stringify(z),snapshot);
  const start=z.world.minutes,stamina=z.player.stamina,seed=z.rngState,mana=z.player.mana;
  const written=Custody.manuscriptAction(z,write(next.sourceSeal));A.equal(written.created,true);A.equal(z.world.minutes,start+30);A.equal(z.player.inventory.marsh_reed??0,0);A.equal(z.player.stamina,stamina-1);A.equal(z.player.mana,mana);A.equal(z.rngState,seed);
  const page=Custody.ownedManuscript(z,actorId,actorId,written.manuscriptId);
  A.deepEqual(page.composition,{system:'arcane',target:'circle1',order:[shared],name:'Adapted first circle principle'});
  A.deepEqual(Custody.ownedManuscript(JSON.parse(JSON.stringify(z)),actorId,actorId,written.manuscriptId),page);
  // Actual finite manuscript handoff; page ownership does not grant the
  // recipient either Circle anatomy or a demonstrated cultivation method.
  const Realm=require('../world/simulation'),People=require('../world/emergent-people'),Atlas=require('../world/atlas'),Presence=require('../world/person-presence'),realm=Realm.ensure(z),people=People.ensure(realm),
   region=Atlas.regions.find(r=>People.siteFor(r.id)===z.world.location),day=Math.floor(z.world.minutes/1440);
  Object.assign(realm.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});Object.assign(realm.countries[region.polity],{prosperity:75,stability:78});
  const demand=People.sourceDemand(realm,region);A.ok(demand);const recipient=People._debug.make(realm,people,day,demand);recipient.shift=People.shift(recipient,day,realm);
  A.ok(Presence.resolve(realm,recipient.actorId,z.world.location,day,z.world.minutes%1440)?.presence);
  z.chatRuntime.scene=z.player.name+' and '+recipient.name+' freely discuss the cultivation page.';
  C.event(z,'story',z.chatRuntime.scene,{origin:Custody.MANUSCRIPT_TRANSFER,actorId,location:z.world.location,decision:'accepted',manuscriptId:written.manuscriptId,fromId:actorId,toId:recipient.actorId,actualHandoff:phrase,independentOwnerReply:phrase,bothFreelyAgree:true,permanentPhysicalTransfer:true,noCopyOrAutomaticLearning:true});
  Custody.manuscriptAction(z,{actorId,witnessIndex:z.log.length-1});
  const actual=z.table.realm.emergentPeople.people[recipient.id],at=z.world.minutes;
  A.equal(actual.originalEarlyDisciplinePreparation?.arcane,undefined);
  const pageProof=Custody.independentStudyGuidance(z,actual,M.MANUSCRIPT,'composed',at);A.equal(pageProof.learnedSourceHash,next.sourceSeal);
  A.equal(M.selectIndependent(z,actual,'arcane','circle1',[],D.KEYS.arcane.focus.indexOf(shared)+1,at),null);
  // Controlled prior successful native prefix tests the selection/retention
  // contract against the real physical page. Full native NPC trajectory separate.
  const source={system:'arcane',target:'circle1',method:shared,accepted:true,check:{success:true}},hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),prefix=[{source,seal:hash(source)}];
  const selected=M.selectIndependent(z,actual,'arcane','circle1',prefix,D.KEYS.arcane.focus.indexOf(shared)+1,at);
  A.deepEqual(selected.manuscript,pageProof);A.equal(selected.method,shared);
  const denied=structuredClone(selected);denied.manuscript.transferSeal='forged';
  A.equal(M.selectIndependent(z,actual,'arcane','circle1',prefix,D.KEYS.arcane.focus.indexOf(shared)+1,at,denied),null);
  const practiced={...source,authoredMethod:selected},retainedPrefix=[...prefix,{source:practiced,seal:hash(practiced)}];
  A.equal(M.selectIndependent(z,actual,'arcane','circle1',retainedPrefix,D.KEYS.arcane.focus.indexOf(shared)+1,at).retainedFrom,hash(practiced));
 }
const result=P.permanent(s);A.deepEqual(result.earnedEarlyStructures,['core','circle1']);
scopedArcaneFixture(s,'first');
A.ok(result.relativePermille.processing>core.relativePermille.processing);
A.ok(result.relativePermille.force>core.relativePermille.force);
const empty=structuredClone(s);empty.player.mana=0;A.deepEqual(P.permanent(empty),result);
const bad=structuredClone(s);bad.player.arcane.geometry='forged alternative geometry';
A.throws(()=>P.permanent(bad),/Original Arcane geometry mismatch/);
const removed=structuredClone(s);delete removed.table.powerPhysiology.arcane.candidateRites;
A.throws(()=>P.permanent(removed),/Original earned early Arcane rites/);
const tampered=structuredClone(s);tampered.table.powerPhysiology.arcane.candidateRites[1].source.check.roll=0;
A.throws(()=>P.permanent(tampered),/Invalid original Arcane rite/);
A.equal(Object.keys(s.table.arcaneTechniques||{}).length,0,'no learned spell by fiat');
let candidateSparkVariant=null,candidateSparkEconomy=null,candidateSparkComposition,candidateWardComposition,candidateOriginalStrike,candidateOriginalWard;
function originalFormula(state,properties){
 const z=structuredClone(state),Design=require('../rules/creation-design'),ward=Object.hasOwn(properties,'duration'),id=ward?'arcane_ward':'arcane_spark',
  phrase='A personally conceived local formula is physically demonstrated with a measured harmless effect, safe return and observed failure boundary.';
 A.equal(z.table.arcaneTechniques?.[id],undefined);
 U.ensurePlayer(z);z.player.mana=z.player.maxMana;z.player.stamina=z.player.maxStamina;z.table.combatants.player.stamina=z.player.stamina;z.player.arcane.coreStability=100;
 const minute=z.world.minutes,sta=z.player.stamina,oldRng=z.rngState,
  d=Design.draft(z,{title:ward?'Original Quiet Canopy':'Original Needle Flash',purpose:phrase,medium:'technique',system:'arcane',function:ward?'ward':'strike',magnitude:0,range:ward?'self':'close',area:'single',duration:ward?properties.duration:'instant',novelty:'novel',developmentBasis:'formed-architecture',...(ward?{wardProperties:properties}:{strikeProperties:properties})});
 A.equal(z.world.minutes,minute);A.equal(z.player.stamina,sta);A.equal(z.rngState,oldRng);A.equal(d.noTechniqueLearned,true);
 const record=z.table.creationDesigns.records[d.id],root=require('../rules/technique-architecture').arcaneRoot(z,id);
 A.throws(()=>Design.earnedPersonal(z,d.id),/authentic completed/);
 C.event(z,'story',phrase,{origin:Design.VARIANT_WITNESS,actorId:z.player.capabilityProfile.grouped.source.actorId,location:z.world.location,designId:d.id,designSourceHash:record.sourceHash,learnedSeal:root.learnedSeal,mode:'composed',...(ward?{wardProperties:properties}:{strikeProperties:properties}),actualPracticeMinutes:7,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
 for(let n=1;n<100000;n++)if(C.die({rngState:n},20)===20){z.rngState=n;break;}
 const mana=z.player.mana,rng={rngState:z.rngState};C.die(rng);
 const out=Design.developPersonal(z,{id:d.id,witnessIndex:z.log.length-1,minutes:7,approach:phrase});
 A.equal(out.developed,true);A.equal(z.world.minutes,minute+7);A.equal(z.player.mana,mana-out.energySpent);A.equal(z.player.stamina,sta-1);A.equal(z.rngState,rng.rngState);
 A.equal(z.table.arcaneTechniques?.[id],undefined,'No grant of carrier spell');
 const e=Design.earnedPersonal(z,d.id);A.equal(e.techniqueArchitecture.identity.developmentBasis,'formed-architecture');A.equal(e.techniqueArchitecture.mastery,null);A.equal(e.techniqueArchitecture.grade,2);A.equal(e.techniqueArchitecture.complexity,e.candidateVariation.law.formula.complexity);
 A.deepEqual(Design.earnedPersonal(JSON.parse(JSON.stringify(z)),d.id),e);
 const acquired=z.table.creationDesigns.records[d.id].personalDevelopment.attempts[0].source;
 A.deepEqual(acquired.techniqueAptitude,require('../rules/technique-architecture').aptitude(z,'arcane','invention'));
 const forgedAptitude=structuredClone(z),badAptitude=forgedAptitude.table.creationDesigns.records[d.id].personalDevelopment.attempts[0];
 badAptitude.source.techniqueAptitude.modifier=99;badAptitude.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(badAptitude.source)).digest('hex');
 A.throws(()=>Design.earnedPersonal(forgedAptitude,d.id),/aptitude source altered/);
 // Actual authored method is independently transferable knowledge, not
 // a copy of the carrier. Use the existing single physical custody owner.
 {
  const page=structuredClone(z),M=require('../rules/independent-material-custody'),actorId=page.player.capabilityProfile.grouped.source.actorId;
  page.player.inventory.marsh_reed=1;
  C.event(page,'story',page.player.name+' inscribes the personally demonstrated formula on the actual reed leaf.',{
   origin:M.MANUSCRIPT_WRITE,actorId,location:page.world.location,decision:'accepted',techniqueId:id,variationMode:'composed',designId:d.id,learnedSourceHash:e.candidateVariation.sourceSeal,
   actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});
  const beforeMana=page.player.mana,beforeStamina=page.player.stamina,beforeMinute=page.world.minutes,beforeRng=page.rngState;
  const written=M.manuscriptAction(page,{actorId,witnessIndex:page.log.length-1});
  A.equal(written.created,true);A.equal(page.player.inventory.marsh_reed??0,0);A.equal(page.player.mana,beforeMana);A.equal(page.player.stamina,beforeStamina-1);A.equal(page.world.minutes,beforeMinute+30);A.equal(page.rngState,beforeRng);
  const held=M.ownedManuscript(page,actorId,actorId,written.manuscriptId);A.equal(held.learnedSourceHash,e.candidateVariation.sourceSeal);A.deepEqual(held.composition,properties);
  A.equal(page.table.arcaneTechniques?.[id],undefined);
 }

 const bad=structuredClone(z),row=bad.table.creationDesigns.records[d.id].personalDevelopment.attempts[0];row.source.root={...row.source.root,learnedSeal:'0'.repeat(64)};row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
 A.throws(()=>Design.earnedPersonal(bad,d.id),/evidence altered/);
 return {state:z,id:d.id,seal:e.candidateVariation.sourceSeal};
}
candidateOriginalStrike=originalFormula(s,{damage:5,precision:true});
// Actual earned native First Circle; no mandatory twelve-day course for
// demonstrated capability. Clone to keep other original fixtures intact.
{
 const Self=require('../rules/self-taught-basic-techniques'),Spark=require('../rules/arcane-spark'),Ward=require('../rules/arcane-ward'),x=structuredClone(s);
 const phrase='Actual bounded first Circle formula reconstruction, observed harmless output and safe return to the existing core.';
 const witness=(id)=>{C.event(x,'story',phrase,{origin:Self.WITNESS,actorId:x.player.capabilityProfile.grouped.source.actorId,location:x.world.location,techniqueId:id,noLivingTargetOrDamage:true,actualUnassistedOrConsentedInstruction:true,controlledReturn:true,actualFormulaObservation:phrase,actualBoundedEffect:phrase,actualFailureLimit:phrase});return {route:'capability',witnessIndex:x.log.length-1};};
 for(const [id,owner,action,profile] of [['arcane_spark',Spark,'learn','attackProfile'],['arcane_ward',Ward,'study','profile']]){
  U.ensurePlayer(x);x.player.stamina=x.player.maxStamina;x.table.combatants.player.stamina=x.player.stamina;x.player.mana=Math.max(x.player.mana,2);x.player.arcane.coreStability=100;
  for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===20){x.rngState=seed;break;}}
  const args=witness(id),now=x.world.minutes,mana=x.player.mana,sta=x.player.stamina,rng={rngState:x.rngState};C.die(rng);
  const out=owner[action](x,args);A.equal(out.learned,true);A.equal(x.world.minutes,now+15);A.equal(x.player.mana,mana-2);A.equal(x.player.stamina,sta-1);A.equal(x.rngState,rng.rngState);
  A.equal(owner.status(x).known,true);A.equal(Self.directLearned(x,id).route,'capability');A.equal(x.player.arcane.circles,1);
  const frozen=JSON.stringify(x);A.throws(()=>owner[action](x,args),/already learned/);A.equal(JSON.stringify(x),frozen);
  x.player.mana=Math.max(2,x.player.mana);A.equal(owner[profile](x,id).manaCost,2);
  const fake=structuredClone(x),row=fake.table.selfTaughtBasic.candidateAttempts.at(-1);row.source.manaAfter++;row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
  A.throws(()=>owner[profile](fake,id),/history altered/);
 }
 // The very same genuinely earned First Circle and learned Spark now
 // support different personal modifications without a Third Circle or
 // fixed progress track. Do not claim candidate tactical execution yet.
 const Design=require('../rules/creation-design'),learned=Self.directLearned(x,'arcane_spark');
 const make=(mode,properties)=>{const z=structuredClone(x);z.player.stamina=z.player.maxStamina;z.table.combatants.player.stamina=z.player.stamina;z.player.mana=Math.max(5,z.player.mana);
  const d=Design.draft(z,{title:'Personal '+mode+' Spark',purpose:'Modify the actual learned close-range Spark through personal bounded experimentation.',medium:'technique',system:'arcane',function:'strike',magnitude:0,range:'close',area:'single',duration:'instant',novelty:['economy','composed'].includes(mode)?'novel':'variant',target:mode,...(properties?{strikeProperties:properties}:{})});
  const record=z.table.creationDesigns.records[d.id];
  const observe=(mode)=>{C.event(z,'story',phrase,{origin:Design.VARIANT_WITNESS,actorId:z.player.capabilityProfile.grouped.source.actorId,location:z.world.location,designId:d.id,designSourceHash:record.sourceHash,learnedSeal:learned.attemptSeal,mode,...(properties?{strikeProperties:properties,actualPracticeMinutes:7}:{}),noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
   return {id:d.id,witnessIndex:z.log.length-1,minutes:properties?7:15,approach:'Test the altered strike on a harmless isolated formula and its controlled return.'};};
  const wrong=observe(mode==='precision'?'impact':'precision'),unchanged=JSON.stringify(z);A.throws(()=>Design.developPersonal(z,wrong),/Current safe/);A.equal(JSON.stringify(z),unchanged);
  const args=observe(mode);for(let seed=1;seed<100000;seed++){const rng={rngState:seed};if(C.die(rng)===20){z.rngState=seed;break;}}
  const minute=z.world.minutes,energy=z.player.mana,sta=z.player.stamina,rng={rngState:z.rngState};C.die(rng);
  const result=Design.developPersonal(z,args);A.equal(result.developed,true);A.equal(result.noProgressTrack,true);A.equal(result.tacticalExecutionAvailable,true);
  A.equal(z.world.minutes,minute+(properties?7:15));A.equal(z.player.mana,energy-(properties?Design.variantLaw({system:'arcane'},mode,properties).energy:mode==='economy'?1:3));A.equal(z.player.stamina,sta-1);A.equal(z.rngState,rng.rngState);A.equal(z.player.arcane.circles,1);
  const learnedVariation=Design.earnedPersonal(z,d.id);A.equal(learnedVariation.signatureMode,mode);A.equal(learnedVariation.candidateVariation.learnedSeal,learned.attemptSeal);
  A.equal(Design.personalStatus(z,{id:d.id}).expressions[0].completed,true);
  A.equal(Design.status(z,{id:d.id}).designs[0].personalExpression.completed,true);
  const frozen=JSON.stringify(z);A.throws(()=>Design.developPersonal(z,args),/Current safe/);A.equal(JSON.stringify(z),frozen);
  A.throws(()=>Design.combatPersonal(z,d.id,'cast',Spark.attackProfile(z,'arcane_spark')),/does not match/);
  const forged=structuredClone(z),receipt=forged.table.creationDesigns.records[d.id].personalDevelopment.attempts[0];receipt.source.energyAfter++;receipt.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(receipt.source)).digest('hex');
  A.throws(()=>Design.earnedPersonal(forged,d.id),/evidence altered/);
  if(mode==='composed')candidateSparkComposition={state:z,id:d.id,seal:learnedVariation.candidateVariation.sourceSeal};
  if(mode==='precision')candidateSparkVariant={state:z,id:d.id,seal:learnedVariation.candidateVariation.sourceSeal};
  if(mode==='economy'||mode==='composed'){
   if(mode==='economy')candidateSparkEconomy={state:z,id:d.id,seal:learnedVariation.candidateVariation.sourceSeal};
   // Native player creation, actual earned design, finite existing reed
   // inventory, same single physical manuscript owner; no other roll.
   const pageState=structuredClone(z),M=require('../rules/independent-material-custody'),
    actorId=pageState.player.capabilityProfile.grouped.source.actorId;
   const write=(seal,designId=d.id)=>{C.event(pageState,'story',pageState.player.name+' inscribes the actual learned formula with a reed leaf and incision tool.',{
    origin:M.MANUSCRIPT_WRITE,actorId,location:pageState.world.location,decision:'accepted',techniqueId:'arcane_spark',variationMode:mode,
    designId,learnedSourceHash:seal,actualWrittenPage:phrase,actualToolsAndReed:phrase,independentAuthorReply:phrase,
    ownMethodAndVoluntaryWriting:true,noActivePowerOrAutomaticLearning:true});return {actorId,witnessIndex:pageState.log.length-1};};
   pageState.player.inventory.marsh_reed=0;
   let args=write(learnedVariation.candidateVariation.sourceSeal),frozen=JSON.stringify(pageState);
   A.throws(()=>M.manuscriptAction(pageState,args),/Insufficient genuinely owned marsh_reed/);A.equal(JSON.stringify(pageState),frozen);
   pageState.player.inventory.marsh_reed=1;
   args=write('false-learned-seal');frozen=JSON.stringify(pageState);
   A.throws(()=>M.manuscriptAction(pageState,args),/learned source failed replay/);A.equal(JSON.stringify(pageState),frozen);
   args=write(learnedVariation.candidateVariation.sourceSeal);
   const start=pageState.world.minutes,rng=pageState.rngState,energy=pageState.player.mana,stamina=pageState.player.stamina;
   const made=M.manuscriptAction(pageState,args);A.equal(made.created,true);A.equal(made.playerNowOwns,true);
   A.equal(pageState.world.minutes,start+30);A.equal(pageState.player.inventory.marsh_reed??0,0);
   A.equal(pageState.player.mana,energy);A.equal(pageState.player.stamina,stamina-1);A.equal(pageState.rngState,rng);
   const owned=M.manuscriptStatus(pageState,{authorId:actorId}).ownedManuscripts;
   A.equal(owned.length,1);A.equal(owned[0].id,made.manuscriptId);A.equal(owned[0].variationMode,mode);
   A.equal(M.ownedManuscript(pageState,actorId,actorId,made.manuscriptId).learnedSourceHash,learnedVariation.candidateVariation.sourceSeal);
   A.equal(M.manuscriptStatus(JSON.parse(JSON.stringify(pageState)),{authorId:actorId}).ownedManuscripts[0].creationSeal,owned[0].creationSeal);
   const forgedPage=structuredClone(pageState),bad=forgedPage.player.originalMaterialCustody.rows[0];
   bad.source.playerAfter=1;bad.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(bad.source)).digest('hex');
   A.throws(()=>M.manuscriptStatus(forgedPage,{authorId:actorId}),/custody source altered/);
   // Real local generated person's own identity and attendance, not a
   // fabricated recipient or a grant of the player's spell.
   const Realm=require('../world/simulation'),People=require('../world/emergent-people'),
    Atlas=require('../world/atlas'),Presence=require('../world/person-presence'),
    realm=Realm.ensure(pageState),people=People.ensure(realm),
    region=Atlas.regions.find(r=>People.siteFor(r.id)===pageState.world.location),
    day=Math.floor(pageState.world.minutes/1440);
   // Controlled economic fixture, matching the established source-born
   // local arena participants below. A neutral settlement with no demand
   // correctly cannot generate a new worker.
   Object.assign(realm.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});
   Object.assign(realm.countries[region.polity],{prosperity:75,stability:78});
   const demand=People.sourceDemand(realm,region);A.ok(demand);
   const recipient=People._debug.make(realm,people,day,demand);recipient.shift=People.shift(recipient,day,realm);
   A.ok(Presence.resolve(realm,recipient.actorId,pageState.world.location,day,pageState.world.minutes%1440)?.presence);
   pageState.chatRuntime.scene=pageState.player.name+' and '+recipient.name+' are both present and freely discuss the actual reed page.';
   const handoff=(fromId,toId,decision='accepted')=>{
    C.event(pageState,'story',pageState.chatRuntime.scene,{
     origin:M.MANUSCRIPT_TRANSFER,actorId,location:pageState.world.location,decision,manuscriptId:made.manuscriptId,
     fromId,toId,actualHandoff:phrase,independentOwnerReply:phrase,
     bothFreelyAgree:true,permanentPhysicalTransfer:true,noCopyOrAutomaticLearning:true});
    return {actorId,witnessIndex:pageState.log.length-1};
   };
   let move=handoff(actorId,recipient.actorId,'declined'),beforeMove=JSON.stringify(pageState);
   A.equal(M.manuscriptAction(pageState,move).accepted,false);A.equal(JSON.stringify(pageState),beforeMove);
   move=handoff(actorId,recipient.actorId);A.equal(M.manuscriptAction(pageState,move).playerNowOwns,false);
   const readAt=pageState.world.minutes;
   const actual=pageState.table.realm.emergentPeople.people[recipient.id];
   A.equal(M.manuscriptStatus(pageState,{authorId:actorId}).ownedManuscripts.length,0);
   A.equal(M.ownedManuscript(pageState,actorId,recipient.actorId,made.manuscriptId).id,made.manuscriptId);
   const guidance=M.independentStudyGuidance(pageState,actual,'arcane_spark',mode,readAt);
   A.equal(guidance.bonus,1);A.equal(guidance.learnedSourceHash,learnedVariation.candidateVariation.sourceSeal);
   if(properties)A.deepEqual(guidance.composition,properties);
   A.equal(actual.originalEarlyDisciplinePreparation?.arcane,undefined);
   A.equal(M.independentStudyGuidance(pageState,actual,'arcane_spark',mode,readAt-1),null);
   move=handoff(recipient.actorId,actorId);A.equal(M.manuscriptAction(pageState,move).playerNowOwns,true);
   A.equal(M.independentStudyGuidance(pageState,actual,'arcane_spark',mode,pageState.world.minutes),null);
   A.deepEqual(M.independentStudyGuidance(pageState,actual,'arcane_spark',mode,readAt,guidance),guidance);
   A.equal(M.manuscriptStatus(pageState,{authorId:actorId}).ownedManuscripts[0].id,made.manuscriptId);
  }
  return learnedVariation.candidateVariation.law;};
 const precision=make('precision'),impact=make('impact'),economy=make('economy'),composed=make('composed',{damage:5,precision:true});
 A.equal(composed.energy,2);A.equal(composed.damageDelta,-1);A.equal(composed.modifierDelta,1);A.equal(composed.classification.effectGrade,2);
 for(const damage of [4,5,6,7,8,9])for(const precision of [false,true]){const l=Design.variantLaw({system:'arcane'},'composed',{damage,precision});A.equal(l.energy,l.formula.mana+(precision?1:0));A.equal(l.damageDelta,damage-6);A.equal(l.modifierDelta,precision?1:0);}A.equal(precision.modifierDelta,1);A.equal(precision.damageDelta,0);A.equal(impact.modifierDelta,0);A.equal(impact.damageDelta,1);
 A.equal(economy.formula.mana,1);A.equal(economy.formula.castingDC,11);A.equal(economy.damageDelta,-2);A.equal(economy.extraStamina,0);
 console.log('Actual native First Circle direct Spark and Ward acquisition and bounded personal modifications use original costs and one check');
}
const Physical=require('../rules/physical-capability');
const originalCircleCombat=structuredClone(s);

 // Original source-born Circle I, not a hand-written Arcane profile.
 // Disposable advanced trajectory uses the original construction actions.
 {
  const x=structuredClone(s),Build=require('../rules/build'),hash=y=>require('node:crypto').createHash('sha256').update(JSON.stringify(y)).digest('hex'),
   dual='The original triangular channel is split into two distinct controlled loops with independently observed return.',
   matrix='Three distinct resonant channels hold a coherent matrix, with coupled feedback and a bounded return through the actual Core.';
  function prepare(cost,sta=1){
   for(let i=0;(x.player.mana<cost||x.player.stamina<sta)&&i<20;i++)U.sleep(x,{hours:8});
   A.ok(x.player.mana>=cost&&x.player.stamina>=sta);
   for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===20){x.rngState=seed;return;}
   A.fail('No deterministic test seed');
  }
  const techniques=JSON.stringify(x.table.arcaneTechniques);
  for(const stage of [2,3]){
   const cost=stage===2?2:4,sta=stage===2?0:1;
   let formed=false;
   for(let i=0;i<6&&!formed;i++){
    prepare(cost,sta||1);
    const mana=x.player.mana,stamina=x.player.stamina,minute=x.world.minutes,rng={rngState:x.rngState};C.die(rng,20);
    let out;
    if(stage===2)out=D.arcaneCircleWork(x,{design:dual,minutes:15});
    else if(i===0)out=D.matrixWork(x,{design:matrix,focus:'integrated',minutes:15});
    else{
     const M=require('../rules/cultivation-methods'),known=M.status(x,{system:'arcane'}).methods.find(m=>m.target==='circle3')??M.learn(x,{system:'arcane',target:'circle3',order:['integrated'],name:'Retained matrix feedback geometry'});
     out=M.practice(x,{id:known.id,minutes:15});A.ok(out.authoredMethod.nativePracticeSeal);
    }
    A.equal(out.check.success,true);A.equal(x.player.mana,mana-cost);A.equal(x.player.stamina,stamina-sta);
    A.equal(x.world.minutes,minute+15);A.equal(x.rngState,rng.rngState);
    formed=stage===2?out.constructed:out.formed;
   }
   A.equal(formed,true);A.equal(x.player.arcane.circles,stage);
   const root=P.permanent(x),proof=stage===2?root.earnedSecond:root.earnedMatrix;
   A.ok(proof.sourceSeal);A.equal(proof.formation.number,stage);
   scopedArcaneFixture(x,stage===2?'dual':'matrix');
   A.equal(x.player.maxMana,Build.arcaneProfile(stage).mana);
   A.ok(root.relativePermille.force>result.relativePermille.force);
   const depleted=structuredClone(x);depleted.player.mana=0;A.deepEqual(P.permanent(depleted),root);
   const forged=structuredClone(x),last=forged.table.powerPhysiology.arcane.candidateLater.at(-1);
   last.source.manaAfter++;last.seal=hash(last.source);
   A.throws(()=>P.permanent(forged),/later Arcane check, resource or formation/);
   const removed=structuredClone(x);removed.table.powerPhysiology.arcane.candidateLater.pop();
   A.throws(()=>P.permanent(removed),/later Arcane check, resource or formation/);
  }
  A.equal(JSON.stringify(x.table.arcaneTechniques),techniques);
  A.deepEqual(P.permanent(x).earnedEarlyStructures,['core','circle1','circle2','circle3']);
  A.equal(D.verifyThirdCircle(x).number,3);
  {const M=require('../rules/cultivation-methods');if(!M.status(x,{system:'arcane'}).methods.some(m=>m.target==='circle3'))M.learn(x,{system:'arcane',target:'circle3',order:['integrated'],name:'Retained matrix feedback geometry'});
   A.equal(M.status(x,{system:'arcane'}).methods.find(m=>m.target==='circle3').compatibleNow,false);}
  candidateOriginalWard=originalFormula(x,{duration:'10min'});
  A.deepEqual(Physical.readPlayer(x).contributions.arcane,P.permanent(x));
  console.log('P6 source-born player II and III: original architecture, one check, exact reserves and permanent historical body PASS');

  {
   const z=structuredClone(x),Self=require('../rules/self-taught-basic-techniques'),Ward=require('../rules/arcane-ward'),Design=require('../rules/creation-design'),
    phrase='The existing protective geometry is reconstructed and its longer stable bounded return is directly demonstrated without a living target.';
   z.player.mana=z.player.maxMana;z.player.stamina=z.player.maxStamina;z.table.combatants.player.stamina=z.player.stamina;
   z.player.arcane.coreStability=100;
   const actorId=z.player.capabilityProfile.grouped.source.actorId;
   const seed=()=>{for(let n=1;n<100000;n++)if(C.die({rngState:n},20)===20){z.rngState=n;return;}};
   C.event(z,'story',phrase,{origin:Self.WITNESS,actorId,location:z.world.location,techniqueId:'arcane_ward',noLivingTargetOrDamage:true,actualUnassistedOrConsentedInstruction:true,controlledReturn:true,actualFormulaObservation:phrase,actualBoundedEffect:phrase,actualFailureLimit:phrase});
   seed();A.equal(Ward.study(z,{route:'capability',witnessIndex:z.log.length-1}).learned,true);
   const d=Design.draft(z,{title:'Quiet Shelter',purpose:'Maintain a personally invented protective field over a longer witnessed interval.',medium:'technique',system:'arcane',function:'ward',magnitude:0,range:'self',area:'single',duration:'10min',novelty:'novel',wardProperties:{duration:'10min'}}),record=z.table.creationDesigns.records[d.id],base=Self.directLearned(z,'arcane_ward');
   C.event(z,'story',phrase,{origin:Design.VARIANT_WITNESS,actorId,location:z.world.location,designId:d.id,designSourceHash:record.sourceHash,learnedSeal:base.attemptSeal,mode:'composed',wardProperties:{duration:'10min'},actualPracticeMinutes:9,noLivingTargetOrDamage:true,controlledReturn:true,noSecondTechnique:true,actualModification:phrase,actualCountertest:phrase,actualFailureLimit:phrase});
   seed();const before=z.player.mana,trial=Design.developPersonal(z,{id:d.id,witnessIndex:z.log.length-1,minutes:9,approach:phrase});A.equal(trial.developed,true);A.equal(z.player.mana,before-3);A.equal(trial.classification.family,'defensive');
   const known=Design.earnedPersonal(z,d.id);A.equal(known.candidateVariation.law.wardDurationMicroseconds,'600000000');candidateWardComposition={state:z,id:d.id,seal:known.candidateVariation.sourceSeal};
  }
  const Rules=require('../rules'),matrixSeal=P.permanent(x).earnedMatrix.sourceSeal,
   prose='The original three channels sustain a measured feedback transition, interruption, safe isolation and controlled return.';
  const witness=(state,extra={})=>{
   C.event(state,'story',prose,{origin:P.LATTICE_WITNESS,actorId:state.player.capabilityProfile.grouped.source.actorId,
    location:state.world.location,matrixFormationSeal:matrixSeal,channels:3,actualThreeChannelFeedback:prose,
    actualInterferenceCountertest:prose,actualSafeIsolationAndReturn:prose,noNewCircleOrSpell:true,...extra});
   return {witnessIndex:state.log.length-1};
  };
  const withoutLattice=structuredClone(x);
  prepare(3,2);
  const wrong=witness(x,{channels:2}),beforeWrong=JSON.stringify(x);
  A.throws(()=>P.latticeWork(x,wrong),/three-channel matrix feedback/);A.equal(JSON.stringify(x),beforeWrong);
  const initial=P.permanent(x),max=x.player.maxMana,geometryBefore=JSON.stringify(x.table.arcaneArchitecture),
   oldRites=JSON.stringify(x.table.powerPhysiology.arcane.candidateLater);
  let lattice;
  for(let i=0;i<8&&!lattice?.earned;i++){
   prepare(3,2);
   const mana=x.player.mana,sta=x.player.stamina,m=x.world.minutes,rng={rngState:x.rngState};C.die(rng,20);
   lattice=P.latticeWork(x,witness(x));
   A.equal(lattice.check.success,true);A.equal(x.player.mana,mana-3);A.equal(x.player.stamina,sta-2);
   A.equal(x.rngState,rng.rngState);A.equal(x.world.minutes,m+15);
  }
  A.equal(lattice.earned.name,'Circle-Lattice Stabilisation');A.equal(lattice.earned.scope.matrixFormationSeal,matrixSeal);
  A.equal(x.player.arcane.circles,3);A.equal(x.player.maxMana,max);
  A.equal(JSON.stringify(x.table.arcaneArchitecture),geometryBefore);A.equal(JSON.stringify(x.table.powerPhysiology.arcane.candidateLater),oldRites);
  A.deepEqual(P.permanent(x).relativePermille,initial.relativePermille);
  A.equal(JSON.stringify(x.table.arcaneTechniques),techniques);
  A.equal(require('../rules/rank-depth').status(x).systems.arcane.additionalMiddleStages[0].attained,true);
  const status=P.permanent(x).circleLattice;A.deepEqual(status.earned,lattice.earned);
  const repeat=witness(x),beforeRepeat=JSON.stringify(x);
  A.throws(()=>P.latticeWork(x,repeat),/new current three-channel/);A.equal(JSON.stringify(x),beforeRepeat);
  const altered=structuredClone(x),receipt=altered.table.powerPhysiology.arcane.candidateLatticeFeedback.at(-1);
  receipt.source.manaAfter++;receipt.seal=hash(receipt.source);
  A.throws(()=>P.permanent(altered),/Circle-Lattice feedback proof/);
  console.log('P6 player Circle-Lattice stabilisation: genuine three-channel feedback, paid correction and ranked source PASS');
  scopedArcaneFixture(x,'lattice');

  // Two genuine alternative paths from this same original III matrix.
  // Each branch maintains its own receipt chain and deterministic fixture RNG.
  const Dynamic=require('../rules/arcane-dynamic-architecture'),scope={channels:3,patternId:'adaptive-triangle'},
   design='The established three-channel matrix is redesigned to switch its bounded return geometry while Mana is still flowing.';
  function dynamicWitness(z,origin,extra={}){
   const l=z.table.arcaneArchitecture.dynamicFourth;
   C.event(z,'story',prose,{origin,actorId:z.player.capabilityProfile.grouped.source.actorId,location:z.world.location,
    matrixFormationSeal:matrixSeal,architectureScope:scope,existingChannels:3,actualPriorFeedbackApplies:true,
    observedChannelResponse:prose,knownCountertest:prose,designSeal:l?.sourceHash??null,channelTest:prose,failureLimit:prose,
    componentCountertest:prose,changedDuringCasting:prose,interferenceCounter:prose,integrationCountertest:prose,
    confirmedComponents:['matrixFeedback','dynamicReconfiguration'],...extra});
   return {witnessIndex:z.log.length-1};
  }
  function fundDynamic(z,cost,sta,die=20){
   for(let i=0;(z.player.mana<cost||z.player.stamina<sta)&&i<20;i++)U.sleep(z,{hours:8});
   A.ok(z.player.mana>=cost&&z.player.stamina>=sta);
   for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===die){z.rngState=seed;return;}
   A.fail('No deterministic dynamic test seed');
  }
  for(const [z,credit] of [[x,3],[withoutLattice,0]]){
   const mapArgs={design,channelInteraction:prose,interference:prose,safety:prose,...dynamicWitness(z,Dynamic.MAP)};
   const oldRng=z.rngState,oldMinute=z.world.minutes;
   A.equal(Dynamic.map(z,mapArgs).mapped,true);
   A.equal(z.rngState,oldRng);A.equal(z.world.minutes,oldMinute);
   A.equal(Dynamic.status(z).architecture.components.matrixFeedback,credit);
   A.equal(Dynamic.status(z).architecture.components.dynamicReconfiguration,0);
   const l=()=>z.table.arcaneArchitecture.dynamicFourth;
   A.equal(l().source.candidateCredit.points,credit);
   if(credit){
    const repeated=dynamicWitness(z,Dynamic.PRACTICE,{architectureComponent:'matrixFeedback'}),frozen=JSON.stringify(z);
    A.throws(()=>Dynamic.work(z,{...repeated,minutes:15}),/architecture component/);A.equal(JSON.stringify(z),frozen);
   }
   for(const component of ['matrixFeedback','dynamicReconfiguration']){
    for(let i=0;i<8&&l().architecture.components[component]<3;i++){
     fundDynamic(z,3,2);
     const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
     const out=Dynamic.work(z,{...dynamicWitness(z,Dynamic.PRACTICE,{architectureComponent:component}),minutes:15});
     A.equal(out.check.success,true);A.equal(z.player.mana,mana-3);A.equal(z.player.stamina,sta-2);
     A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
    }
    A.equal(l().architecture.components[component],3);
   }
   A.equal(l().points,6);A.equal(z.player.arcane.circles,3);
   A.equal(P.permanent(z).circleLattice.earned.name,'Circle-Lattice Stabilisation');
   fundDynamic(z,8,3);
   const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
   const formed=Dynamic.complete(z,{...dynamicWitness(z,Dynamic.BREAKTHROUGH),minutes:30});
   A.equal(formed.formed,true);A.equal(z.player.mana,mana-8);A.equal(z.player.stamina,sta-3);
   A.equal(z.world.minutes,m+30);A.equal(z.rngState,rng.rngState);
   A.equal(z.player.arcane.circles,4);A.equal(z.player.maxMana,Build.arcaneProfile(4).mana);
   const root=P.permanent(z);
   A.ok(root.earnedFourth.sourceSeal);A.equal(root.earnedFourth.scope.patternId,scope.patternId);
   A.ok(root.relativePermille.force>initial.relativePermille.force);
   A.deepEqual(Physical.readPlayer(z).contributions.arcane,root);
   A.equal(require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages[0].attained,true);
   A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);
   const dry=structuredClone(z);dry.player.mana=0;A.deepEqual(P.permanent(dry),root);
   const altered=structuredClone(z),receipt=altered.table.arcaneArchitecture.dynamicFourth.transitions.at(-1);
   receipt.source.candidate.manaAfter++;receipt.seal=hash(receipt.source);
   A.throws(()=>P.permanent(altered),/Fourth Circle architecture, check or resource proof/);
   console.log('P6 source-born Fourth Circle component formation PASS: credited matrix feedback '+credit+', actual original live reconfiguration and preserved milestone');
   if(credit===0)scopedArcaneFixture(z,'lattice');

   if(credit===3){
    const Higher=require('../rules/arcane-higher-circles'),Law=require('../rules/higher-architecture-shared-original-law'),
     fieldScope={channels:Build.arcaneProfile(4).channels,radiusMetres:4},
     fieldDesign='A bounded four-metre projected Mana field with a measured boundary and isolatable feedback to the original internal architecture.';
    function fieldWitness(state,origin,extra={}){
     const entry=state.table.arcaneArchitecture.higherCircles?.circles?.[5];
     C.event(state,'story',prose,{origin,actorId:state.player.capabilityProfile.grouped.source.actorId,location:state.world.location,
      circle:5,kind:'field',priorFormationSeal:root.earnedFourth.sourceSeal,existingChannels:fieldScope.channels,
      architectureScope:fieldScope,measuredRadiusMetres:4,measuredRadius:'The actual field boundary is measured at four metres during the controlled preparation.',
      ambientCounter:'The local ambient Mana opposes projection and its resistance is examined without assuming automatic environmental control.',
      countertest:prose,designSeal:entry?.seal??null,measuredResponse:prose,resistance:prose,componentCountertest:prose,
      examinedFailure:prose,restorativeGeometry:prose,independentCountertest:prose,limitObserved:prose,integrationCountertest:prose,
      confirmedComponents:['fieldBoundary','ambientCoupling','feedbackIsolation'],noAutomaticFieldEffect:true,...extra});
     return {stage:5,witnessIndex:state.log.length-1};
    }
    const args={design:fieldDesign,channelModel:prose,interference:prose,safety:prose};
    const wrong=fieldWitness(z,Higher.MAP,{measuredRadiusMetres:5}),frozen=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...args,...wrong}),/measured Fifth Circle/);A.equal(JSON.stringify(z),frozen);
    const beforeMap=z.world.minutes,rngMap=z.rngState;
    A.equal(Higher.map(z,{...args,...fieldWitness(z,Higher.MAP)}).mapped,true);
    A.equal(z.world.minutes,beforeMap);A.equal(z.rngState,rngMap);
    const entry=()=>z.table.arcaneArchitecture.higherCircles.circles[5];
    A.deepEqual(entry().architecture.components,{fieldBoundary:0,ambientCoupling:0,feedbackIsolation:0});
    A.equal(P.permanent(z).fieldMatrix,undefined);
    const incomplete=fieldWitness(z,Higher.TEST),beforeIncomplete=JSON.stringify(z);
    A.throws(()=>Higher.complete(z,{...incomplete,minutes:30}),/earned advanced Circle work/);A.equal(JSON.stringify(z),beforeIncomplete);
    // Controlled adverse branch: actual low learned modifier, same verified
    // original anatomy, one real failed practice; no live actor or reroll.
    const adverse=structuredClone(z);
    adverse.player.attributes.int=10;adverse.player.skills.arcana.rank=0;
    fundDynamic(adverse,5,2,1);
    const stability=adverse.player.arcane.coreStability,manaFail=adverse.player.mana;
    const failed=Higher.work(adverse,{...fieldWitness(adverse,Higher.PRACTICE,{architectureComponent:'fieldBoundary'}),minutes:15});
    A.equal(failed.check.degree,'severe failure');A.equal(failed.earned,0);A.equal(failed.strain,3);
    A.equal(adverse.player.arcane.coreStability,stability-3);A.equal(adverse.player.mana,manaFail-5);
    adverse.player.attributes.int=30;adverse.player.skills.arcana.rank=5;
    fundDynamic(adverse,2,2);
    const restored=Higher.repair(adverse,{...fieldWitness(adverse,Higher.REPAIR),minutes:15});
    A.equal(restored.repaired,true);A.equal(restored.strain,1);A.equal(adverse.player.arcane.coreStability,stability-2);
    for(const component of ['fieldBoundary','ambientCoupling','feedbackIsolation']){
     for(let k=0;k<8&&entry().architecture.components[component]<2;k++){
      fundDynamic(z,5,2);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const out=Higher.work(z,{...fieldWitness(z,Higher.PRACTICE,{architectureComponent:component}),minutes:15});
      A.equal(out.check.success,true);A.equal(z.player.mana,mana-5);A.equal(z.player.stamina,sta-2);
      A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
     }
     A.equal(entry().architecture.components[component],2);
    }
    A.equal(entry().points,6);A.equal(z.player.arcane.circles,4);A.equal(P.permanent(z).fieldMatrix,undefined);
    fundDynamic(z,9,3);
    const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
    const field=Higher.complete(z,{...fieldWitness(z,Higher.TEST),minutes:30});
    A.equal(field.formed,true);A.equal(z.player.mana,mana-9);A.equal(z.player.stamina,sta-3);A.equal(z.world.minutes,m+30);A.equal(z.rngState,rng.rngState);
    A.equal(z.player.arcane.circles,5);A.equal(z.player.maxMana,Build.arcaneProfile(5).mana);
    const fifth=P.permanent(z);
    A.ok(fifth.earnedFifth.sourceSeal);A.deepEqual(fifth.earnedFifth.scope,fieldScope);
    A.equal(fifth.fieldMatrix.name,'Field-Matrix Coherence');A.equal(fifth.fieldMatrix.noAutomaticFieldEffect,true);
    A.ok(fifth.relativePermille.force>root.relativePermille.force);
    A.deepEqual(Physical.readPlayer(z).contributions.arcane,fifth);
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);
    const ranked=require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages;
    A.equal(ranked.find(b=>b.name==='Circle-Lattice Stabilisation').attained,true);
    A.equal(ranked.find(b=>b.name==='Field-Matrix Coherence').attained,true);
    const dry=structuredClone(z);dry.player.mana=0;A.deepEqual(P.permanent(dry),fifth);
    const tampered=structuredClone(z),last=tampered.table.arcaneArchitecture.higherCircles.circles[5].tests[0];
    last.source.candidate.manaAfter++;last.seal=hash(last.source);
    A.throws(()=>P.permanent(tampered),/Fifth Circle field, check or resource proof/);
    console.log('P6 source-born Fifth Circle and Field-Matrix Coherence PASS: distinct measured field components, failure and repair, one paid formation, preserved earlier architecture');
    scopedArcaneFixture(z,'fieldMatrix');

    const tissueScope={channels:Build.arcaneProfile(5).channels,tissueId:'neural-peripheral'},
     anatomySource={kind:'ordinary',tissueKey:'neural:peripheral'},
     tissueDesign='Existing peripheral neural pathways support a measured Mana lattice with independently controlled sensory response and a bounded overload limit.';
    function tissueWitness(state,origin,extra={}){
     const entry=state.table.arcaneArchitecture.higherCircles?.circles?.[6];
     C.event(state,'story',prose,{origin,actorId:state.player.capabilityProfile.grouped.source.actorId,location:state.world.location,
      circle:6,kind:'tissue',priorFormationSeal:fifth.earnedFifth.sourceSeal,existingChannels:tissueScope.channels,
      architectureScope:tissueScope,anatomySource,existingTissue:'The actual peripheral neural tissue is examined without inventing a magical organ.',
      nerveResponse:'A real measured sensory and neural response to a bounded individual Mana stimulus is observed.',
      actualNerveOrSensoryResponse:prose,biologicalOverloadLimit:prose,actualExistingTissueAndManaCompatibility:true,noNewTraitOrganOrExternalConduit:true,
      countertest:prose,designSeal:entry?.seal??null,measuredResponse:prose,resistance:prose,componentCountertest:prose,
      examinedFailure:prose,restorativeGeometry:prose,independentCountertest:prose,limitObserved:prose,integrationCountertest:prose,
      confirmedComponents:['tissueInterface','nerveRouting','overloadControl'],...extra});
     return {stage:6,witnessIndex:state.log.length-1};
    }
    const tissueArgs={design:tissueDesign,channelModel:prose,interference:prose,safety:prose};
    const invented=tissueWitness(z,Higher.MAP,{anatomySource:{kind:'ordinary',tissueKey:'organ:invented-mana-core'}}),beforeInvented=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...tissueArgs,...invented}),/ordinary tissue identity/);A.equal(JSON.stringify(z),beforeInvented);
    const wrongTissue=tissueWitness(z,Higher.MAP,{architectureScope:{...tissueScope,tissueId:'neural-central'}}),beforeWrongTissue=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...tissueArgs,...wrongTissue}),/existing Arcane tissue/);A.equal(JSON.stringify(z),beforeWrongTissue);
    const unrelated=tissueWitness(z,Higher.MAP,{priorFormationSeal:root.earnedFourth.sourceSeal}),beforeUnrelated=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...tissueArgs,...unrelated}),/original Fifth Circle/);A.equal(JSON.stringify(z),beforeUnrelated);
    const mapMinute=z.world.minutes,mapRng=z.rngState;
    A.equal(Higher.map(z,{...tissueArgs,...tissueWitness(z,Higher.MAP)}).mapped,true);
    A.equal(z.world.minutes,mapMinute);A.equal(z.rngState,mapRng);
    const tissueEntry=()=>z.table.arcaneArchitecture.higherCircles.circles[6];
    A.deepEqual(tissueEntry().architecture.components,{tissueInterface:0,nerveRouting:0,overloadControl:0});
    A.equal(P.permanent(z).earnedSixth,undefined);
    A.deepEqual(P.permanent(z).fieldMatrix,fifth.fieldMatrix);
    fundDynamic(z,6,2);
    const wrongExercise=tissueWitness(z,Higher.PRACTICE,{architectureComponent:'nerveRouting',anatomySource:{kind:'ordinary',tissueKey:'neural:central'}}),beforeWrongExercise=JSON.stringify(z);
    A.throws(()=>Higher.work(z,{...wrongExercise,minutes:15}),/existing Arcane tissue/);A.equal(JSON.stringify(z),beforeWrongExercise);
    // Formation may fail without erasing earlier verified anatomy.
    const tissueFailure=structuredClone(z);tissueFailure.player.attributes.int=10;tissueFailure.player.skills.arcana.rank=0;
    fundDynamic(tissueFailure,6,2,1);
    const stabilityBefore=tissueFailure.player.arcane.coreStability;
    const tissueFailed=Higher.work(tissueFailure,{...tissueWitness(tissueFailure,Higher.PRACTICE,{architectureComponent:'overloadControl'}),minutes:15});
    A.equal(tissueFailed.check.degree,'severe failure');A.equal(tissueFailed.earned,0);A.equal(tissueFailed.strain,3);
    A.equal(tissueFailure.player.arcane.coreStability,stabilityBefore-3);
    A.equal(P.permanent(tissueFailure).earnedSixth,undefined);A.deepEqual(P.permanent(tissueFailure).fieldMatrix,fifth.fieldMatrix);
    tissueFailure.player.attributes.int=30;tissueFailure.player.skills.arcana.rank=5;
    fundDynamic(tissueFailure,2,2);
    A.equal(Higher.repair(tissueFailure,{...tissueWitness(tissueFailure,Higher.REPAIR),minutes:15}).strain,1);
    for(const component of ['tissueInterface','nerveRouting','overloadControl']){
     for(let k=0;k<8&&tissueEntry().architecture.components[component]<2;k++){
      fundDynamic(z,6,2);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const work=Higher.work(z,{...tissueWitness(z,Higher.PRACTICE,{architectureComponent:component}),minutes:15});
      A.equal(work.check.success,true);A.equal(z.player.mana,mana-6);A.equal(z.player.stamina,sta-2);A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
     }
     A.equal(tissueEntry().architecture.components[component],2);
    }
    A.equal(tissueEntry().points,6);A.equal(z.player.arcane.circles,5);
    fundDynamic(z,10,3);
    const mana6=z.player.mana,sta6=z.player.stamina,m6=z.world.minutes,rng6={rngState:z.rngState};C.die(rng6,20);
    const lattice6=Higher.complete(z,{...tissueWitness(z,Higher.TEST),minutes:30});
    A.equal(lattice6.formed,true);A.equal(z.player.mana,mana6-10);A.equal(z.player.stamina,sta6-3);A.equal(z.world.minutes,m6+30);A.equal(z.rngState,rng6.rngState);
    A.equal(z.player.arcane.circles,6);A.equal(z.player.maxMana,Build.arcaneProfile(6).mana);
    const sixth=P.permanent(z);
    A.ok(sixth.earnedSixth.sourceSeal);A.deepEqual(sixth.earnedSixth.scope,tissueScope);
    A.equal(sixth.earnedSixth.anatomy.tissueKey,anatomySource.tissueKey);
    A.deepEqual(sixth.fieldMatrix,fifth.fieldMatrix);A.deepEqual(sixth.earnedFifth,fifth.earnedFifth);
    A.ok(sixth.relativePermille.force>fifth.relativePermille.force);
    A.deepEqual(Physical.readPlayer(z).contributions.arcane,sixth);
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);
    const rankedSixth=require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages;
    A.equal(rankedSixth.find(b=>b.name==='Circle-Lattice Stabilisation').attained,true);
    A.equal(rankedSixth.find(b=>b.name==='Field-Matrix Coherence').attained,true);
    const dry6=structuredClone(z);dry6.player.mana=0;A.deepEqual(P.permanent(dry6),sixth);
    const invalid6=structuredClone(z),receipt6=invalid6.table.arcaneArchitecture.higherCircles.circles[6].tests[0];
    receipt6.source.candidate.manaAfter++;receipt6.seal=hash(receipt6.source);
    A.throws(()=>P.permanent(invalid6),/Sixth Circle tissue, check or resource proof/);
    console.log('P6 source-born Sixth Circle Living Lattice PASS: actual tissue identity, nerve routing, overload and recovery, original one-check formation and retained field architecture');
    scopedArcaneFixture(z,'living');

    // Disposable local spirit-layer interaction fixture. No actual plane
    // transit, soul advancement or new ability is authored by this test.
    const Cos=require('../world/cosmology-ledger'),spirit=(Cos.peek(z)||Cos.seed()).planes.spirit,
     astralScope={channels:Build.arcaneProfile(6).channels,layerId:spirit.id},
     astralDesign='A bounded architectural return through the locally witnessed spiritual interference layer with the same living identity and a controlled disconnected state.';
    function astralWitness(state,origin,extra={}){
     const entry=state.table.arcaneArchitecture.higherCircles?.circles?.[7],id=state.player.capabilityProfile.grouped.source.actorId;
     C.event(state,'story',prose,{origin,actorId:id,location:state.world.location,
      circle:7,kind:'astral',priorFormationSeal:sixth.earnedSixth.sourceSeal,existingChannels:astralScope.channels,
      architectureScope:astralScope,astralLayerOriginHash:spirit.originHash,identityActorId:id,
      layerMeasurement:'A locally witnessed spiritual echo produces a distinct bounded response to the actual Mana structure.',
      identityProtection:'The same individual identity is observed to persist independently throughout the bounded test.',
      actualLocalLayerResponse:prose,actualIdentityBoundary:prose,actualSafeDisconnection:prose,
      noTransitOrSoulControl:true,noAutomaticAstralEffect:true,
      countertest:prose,designSeal:entry?.seal??null,measuredResponse:prose,resistance:prose,componentCountertest:prose,
      examinedFailure:prose,restorativeGeometry:prose,independentCountertest:prose,limitObserved:prose,integrationCountertest:prose,
      confirmedComponents:['astralLink','identityBoundary','safeDisconnection'],...extra});
     return {stage:7,witnessIndex:state.log.length-1};
    }
    const astralArgs={design:astralDesign,channelModel:prose,interference:prose,safety:prose};
    for(const extra of [{architectureScope:{...astralScope,layerId:'invented-astral-layer'}},{identityActorId:'other-actor'},{noTransitOrSoulControl:false},{astralLayerOriginHash:'forged'}]){
     const denied=astralWitness(z,Higher.MAP,extra),frozen=JSON.stringify(z);
     A.throws(()=>Higher.map(z,{...astralArgs,...denied}),/established spiritual or astral layer/);A.equal(JSON.stringify(z),frozen);
    }
    const wrongPrior=astralWitness(z,Higher.MAP,{priorFormationSeal:fifth.earnedFifth.sourceSeal}),oldPrior=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...astralArgs,...wrongPrior}),/original Sixth Circle/);A.equal(JSON.stringify(z),oldPrior);
    const astralMinute=z.world.minutes,astralRng=z.rngState;
    A.equal(Higher.map(z,{...astralArgs,...astralWitness(z,Higher.MAP)}).mapped,true);
    A.equal(z.world.minutes,astralMinute);A.equal(z.rngState,astralRng);
    const astralEntry=()=>z.table.arcaneArchitecture.higherCircles.circles[7];
    A.deepEqual(astralEntry().architecture.components,{astralLink:0,identityBoundary:0,safeDisconnection:0});
    A.equal(P.permanent(z).astralCircuit,undefined);
    const priorSoul=JSON.stringify(z.player.soul),priorRift=JSON.stringify(z.player.rift),priorPlane=z.world.planeId;
    const adverse7=structuredClone(z);adverse7.player.attributes.int=10;adverse7.player.skills.arcana.rank=0;
    fundDynamic(adverse7,7,2,1);
    const stability7=adverse7.player.arcane.coreStability;
    const failed7=Higher.work(adverse7,{...astralWitness(adverse7,Higher.PRACTICE,{architectureComponent:'safeDisconnection'}),minutes:15});
    A.equal(failed7.check.degree,'severe failure');A.equal(failed7.earned,0);A.equal(failed7.strain,3);
    A.equal(adverse7.player.arcane.coreStability,stability7-3);
    A.equal(P.permanent(adverse7).astralCircuit,undefined);
    adverse7.player.attributes.int=30;adverse7.player.skills.arcana.rank=5;
    fundDynamic(adverse7,2,2);
    A.equal(Higher.repair(adverse7,{...astralWitness(adverse7,Higher.REPAIR),minutes:15}).strain,1);
    for(const component of ['astralLink','identityBoundary','safeDisconnection']){
     for(let k=0;k<8&&astralEntry().architecture.components[component]<2;k++){
      fundDynamic(z,7,2);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const work=Higher.work(z,{...astralWitness(z,Higher.PRACTICE,{architectureComponent:component}),minutes:15});
      A.equal(work.check.success,true);A.equal(z.player.mana,mana-7);A.equal(z.player.stamina,sta-2);
      A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
     }
     A.equal(astralEntry().architecture.components[component],2);
    }
    A.equal(astralEntry().points,6);A.equal(z.player.arcane.circles,6);A.equal(P.permanent(z).astralCircuit,undefined);
    fundDynamic(z,11,3);
    const mana7=z.player.mana,sta7=z.player.stamina,m7=z.world.minutes,rng7={rngState:z.rngState};C.die(rng7,20);
    const formed7=Higher.complete(z,{...astralWitness(z,Higher.TEST),minutes:30});
    A.equal(formed7.formed,true);A.equal(z.player.mana,mana7-11);A.equal(z.player.stamina,sta7-3);
    A.equal(z.world.minutes,m7+30);A.equal(z.rngState,rng7.rngState);A.equal(z.player.arcane.circles,7);
    A.equal(z.player.maxMana,Build.arcaneProfile(7).mana);
    const seventh=P.permanent(z);
    A.ok(seventh.earnedSeventh.sourceSeal);A.deepEqual(seventh.earnedSeventh.scope,astralScope);
    A.equal(seventh.earnedSeventh.layer.layerOriginHash,spirit.originHash);
    A.equal(seventh.astralCircuit.name,'Astral Circuit Synthesis');A.equal(seventh.astralCircuit.noAutomaticAstralEffect,true);
    A.deepEqual(seventh.earnedSixth,sixth.earnedSixth);A.deepEqual(seventh.fieldMatrix,fifth.fieldMatrix);
    A.ok(seventh.relativePermille.force>sixth.relativePermille.force);
    A.deepEqual(Physical.readPlayer(z).contributions.arcane,seventh);
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);
    A.equal(JSON.stringify(z.player.soul),priorSoul);A.equal(JSON.stringify(z.player.rift),priorRift);A.equal(z.world.planeId,priorPlane);
    A.ok(require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages.every(b=>b.attained));
    const dry7=structuredClone(z);dry7.player.mana=0;A.deepEqual(P.permanent(dry7),seventh);
    const forged7=structuredClone(z),row7=forged7.table.arcaneArchitecture.higherCircles.circles[7].tests[0];
    row7.source.candidate.manaAfter++;row7.seal=hash(row7.source);
    A.throws(()=>P.permanent(forged7),/Seventh Circle astral, check or resource proof/);
    console.log('P6 source-born Seventh Circle Astral Architecture and Astral Circuit Synthesis PASS: established local layer, personal identity, disconnection, adverse recovery and no automatic transit or soul effect');
    scopedArcaneFixture(z,'astral');
    scopedArcaneFixture(z,'astralCircuit');

    // Original canon law used in a disposable witnessed local test;
    // a separately authored hypothetical account must not substitute for it.
    const lawRef={planeId:'mortal',domain:'origin-pattern'},lawRecord=Higher.originalLaw(z,lawRef),
     radius8=4,scope8={channels:Build.arcaneProfile(7).channels,
      lawScopeId:'law-'+hash({lawSeal:lawRecord.seal,site:z.world.location,radius:radius8}).slice(0,32)},
     lawDesign='A bounded local Mana model of the established Origin Pattern interaction, preserving the independent organism and actual energy and biological limits.';
    Cos.recordFact(z,{planeId:'mortal',domain:'fixture-unproven-principle',kind:'hypothesis',
     statement:'A proposed but unproven relationship between two local magical resonances.',basis:'An unverified conjecture in a disposable regression fixture.',visibility:'gm-only'});
    function lawWitness(state,origin,extra={}){
     const entry=state.table.arcaneArchitecture.higherCircles?.circles?.[8],id=state.player.capabilityProfile.grouped.source.actorId;
     C.event(state,'story',prose,{origin,actorId:id,location:state.world.location,
      circle:8,kind:'law',priorFormationSeal:seventh.earnedSeventh.sourceSeal,existingChannels:scope8.channels,
      architectureScope:scope8,lawSeal:lawRecord.seal,lawAreaRadiusMetres:radius8,
      lawManifestation:'A locally witnessed relationship between a living tissue response and its existing Origin Pattern and supernatural energy.',
      observedLawLimit:'The observed relationship does not create a new organ, erase individual biology or grant energy without an actual supply.',
      actualEnergySupplyBoundary:'The observed local apparatus consumes measured available Mana and its response ceases without a supporting energy supply.',
      actualLocalCounterexample:'An independently observed incompatible tissue fails to exhibit the supported response under the same bounded local stimulus.',
      noLawRewriteOrAutomaticSpell:true,countertest:prose,designSeal:entry?.seal??null,measuredResponse:prose,resistance:prose,componentCountertest:prose,
      examinedFailure:prose,restorativeGeometry:prose,independentCountertest:prose,limitObserved:prose,integrationCountertest:prose,
      confirmedComponents:['lawManifestation','lawLimit'],...extra});
     return {stage:8,witnessIndex:state.log.length-1};
    }
    const lawArgs={design:lawDesign,channelModel:prose,interference:prose,safety:prose,lawRef};
    const conjecture=lawWitness(z,Higher.MAP),beforeConjecture=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...lawArgs,...conjecture,lawRef:{planeId:'mortal',domain:'fixture-unproven-principle'}}),/named local supernatural law must exist/);A.equal(JSON.stringify(z),beforeConjecture);
    for(const extra of [{lawAreaRadiusMetres:0},{lawAreaRadiusMetres:radius8+1},{noLawRewriteOrAutomaticSpell:false},{actualEnergySupplyBoundary:''},{actualLocalCounterexample:''}]){
     const denied=lawWitness(z,Higher.MAP,extra),frozen=JSON.stringify(z);
     A.throws(()=>Higher.map(z,{...lawArgs,...denied}),/established local supernatural law/);A.equal(JSON.stringify(z),frozen);
    }
    const badSeal=lawWitness(z,Higher.MAP,{lawSeal:'forged'}),frozenSeal=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...lawArgs,...badSeal}),/named local supernatural law/);A.equal(JSON.stringify(z),frozenSeal);
    const wrong8=lawWitness(z,Higher.MAP,{priorFormationSeal:sixth.earnedSixth.sourceSeal}),frozen8=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...lawArgs,...wrong8}),/original Seventh Circle/);A.equal(JSON.stringify(z),frozen8);
    const map8=z.world.minutes,mapRng8=z.rngState;
    A.equal(Higher.map(z,{...lawArgs,...lawWitness(z,Higher.MAP)}).mapped,true);
    A.equal(z.world.minutes,map8);A.equal(z.rngState,mapRng8);
    const entry8=()=>z.table.arcaneArchitecture.higherCircles.circles[8];
    A.deepEqual(entry8().architecture.components,{lawManifestation:0,lawLimit:0});
    fundDynamic(z,8,2);
    const badArea=lawWitness(z,Higher.PRACTICE,{architectureComponent:'lawManifestation',lawAreaRadiusMetres:radius8+1}),oldArea=JSON.stringify(z);
    A.throws(()=>Higher.work(z,{...badArea,minutes:15}),/established local supernatural law/);A.equal(JSON.stringify(z),oldArea);
    const adverse8=structuredClone(z);adverse8.player.attributes.int=10;adverse8.player.skills.arcana.rank=0;
    fundDynamic(adverse8,8,2,1);
    const stability8=adverse8.player.arcane.coreStability;
    const failed8=Higher.work(adverse8,{...lawWitness(adverse8,Higher.PRACTICE,{architectureComponent:'lawLimit'}),minutes:15});
    A.equal(failed8.check.degree,'severe failure');A.equal(failed8.earned,0);A.equal(failed8.strain,3);A.equal(adverse8.player.arcane.coreStability,stability8-3);
    A.equal(P.permanent(adverse8).earnedEighth,undefined);
    adverse8.player.attributes.int=30;adverse8.player.skills.arcana.rank=5;
    fundDynamic(adverse8,2,2);
    A.equal(Higher.repair(adverse8,{...lawWitness(adverse8,Higher.REPAIR),minutes:15}).strain,1);
    const knownLawBefore=JSON.stringify(Higher.originalLaw(z,lawRef));
    for(const component of ['lawManifestation','lawLimit']){
     for(let k=0;k<8&&entry8().architecture.components[component]<3;k++){
      fundDynamic(z,8,2);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const work=Higher.work(z,{...lawWitness(z,Higher.PRACTICE,{architectureComponent:component}),minutes:15});
      A.equal(work.check.success,true);A.equal(z.player.mana,mana-8);A.equal(z.player.stamina,sta-2);A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
     }
     A.equal(entry8().architecture.components[component],3);
    }
    A.equal(entry8().points,6);A.equal(z.player.arcane.circles,7);
    fundDynamic(z,12,3);
    const mana8=z.player.mana,sta8=z.player.stamina,m8=z.world.minutes,rng8={rngState:z.rngState};C.die(rng8,20);
    const formed8=Higher.complete(z,{...lawWitness(z,Higher.TEST),minutes:30});
    A.equal(formed8.formed,true);A.equal(z.player.mana,mana8-12);A.equal(z.player.stamina,sta8-3);A.equal(z.world.minutes,m8+30);A.equal(z.rngState,rng8.rngState);
    A.equal(z.player.arcane.circles,8);A.equal(z.player.maxMana,Build.arcaneProfile(8).mana);
    const eighth=P.permanent(z);
    A.ok(eighth.earnedEighth.sourceSeal);A.deepEqual(eighth.earnedEighth.scope,scope8);
    A.equal(eighth.earnedEighth.law.lawSeal,lawRecord.seal);A.equal(eighth.earnedEighth.law.radiusMetres,radius8);
    A.deepEqual(eighth.earnedSeventh,seventh.earnedSeventh);A.deepEqual(eighth.astralCircuit,seventh.astralCircuit);
    A.ok(eighth.relativePermille.force>seventh.relativePermille.force);A.deepEqual(Physical.readPlayer(z).contributions.arcane,eighth);
    A.equal(JSON.stringify(Higher.originalLaw(z,lawRef)),knownLawBefore);
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);A.equal(JSON.stringify(z.player.soul),priorSoul);A.equal(JSON.stringify(z.player.rift),priorRift);A.equal(z.world.planeId,priorPlane);
    A.ok(require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages.every(b=>b.attained));
    const dry8=structuredClone(z);dry8.player.mana=0;A.deepEqual(P.permanent(dry8),eighth);
    const forged8=structuredClone(z),row8=forged8.table.arcaneArchitecture.higherCircles.circles[8].tests[0];
    row8.source.candidate.manaAfter++;row8.seal=hash(row8.source);
    A.throws(()=>P.permanent(forged8),/Eighth Circle law, check or resource proof/);
    console.log('P6 source-born Eighth Circle Law Interpretation PASS: established law versus conjecture, bounded area and energy, adverse repair and no automatic rewriting');
    scopedArcaneFixture(z,'law');

    // A disposable GM-witnessed small prepared external network, not
    // an assumption that all existing settlements contain a ley circuit.
    const topology9={nodes:['anchor-a','anchor-b','anchor-c'],edges:[['anchor-a','anchor-b'],['anchor-a','anchor-c'],['anchor-b','anchor-c']],interfaceNode:'anchor-a'},
     scope9={channels:Build.arcaneProfile(8).channels,networkId:'network-'+hash({site:z.world.location,topology:topology9}).slice(0,32)},
     design9='The existing bounded local three-anchor Mana return circuit supports a temporary isolated personal interface, with independent feedback and complete withdrawal.';
    function networkWitness(state,origin,extra={}){
     const entry=state.table.arcaneArchitecture.higherCircles?.circles?.[9],id=state.player.capabilityProfile.grouped.source.actorId;
     C.event(state,'story',prose,{origin,actorId:id,location:state.world.location,
      circle:9,kind:'network',priorFormationSeal:eighth.earnedEighth.sourceSeal,existingChannels:scope9.channels,
      architectureScope:scope9,networkTopology:topology9,actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,
      physicalNetwork:'The actual locally prepared three-anchor external Mana circuit is observed independently of the practitioner.',
      feedbackIsolation:'The observed local interface isolates feedback before it travels through the existing internal Mana architecture.',
      networkIsolation:'The actual bounded interface can separate the personal circuit from the external structure.',
      actualCouplingResponse:'The local Mana response is observed through the existing interface, without drawing an unaccounted reserve.',
      actualCollapseBoundary:'The independent source is deliberately interrupted within the observed safe limit of the test apparatus.',
      actualSafeWithdrawal:'The bounded connection is withdrawn and the practitioner remains independent of the external network.',
      actualAccessAndEnergyLimit:'Access for this exercise and the available personal Mana expenditure are separately established.',
      countertest:prose,designSeal:entry?.seal??null,measuredResponse:prose,resistance:prose,componentCountertest:prose,
      examinedFailure:prose,restorativeGeometry:prose,independentCountertest:prose,limitObserved:prose,integrationCountertest:prose,
      confirmedComponents:['networkCoupling','feedbackIsolation','collapseContainment'],...extra});
     return {stage:9,witnessIndex:state.log.length-1};
    }
    const args9={design:design9,channelModel:prose,interference:prose,safety:prose};
    for(const extra of [{actualExistingNetwork:false},{noAutomaticNetworkControlOrEnergyDraw:false},{actualCollapseBoundary:''},{actualAccessAndEnergyLimit:''},
     {networkTopology:{...topology9,edges:[['anchor-a','anchor-b'],['anchor-a','anchor-b'],['anchor-b','anchor-c']]}},
     {networkTopology:{...topology9,edges:[['anchor-a','anchor-b'],['anchor-b','anchor-c']]}},
     {networkTopology:{nodes:['anchor-a','anchor-b','anchor-c','anchor-d','anchor-e','anchor-f'],
      edges:[['anchor-a','anchor-b'],['anchor-a','anchor-c'],['anchor-b','anchor-c'],['anchor-d','anchor-e'],['anchor-d','anchor-f'],['anchor-e','anchor-f']],interfaceNode:'anchor-a'}},
     {architectureScope:{...scope9,networkId:'network-forged'}}]){
     const denied=networkWitness(z,Higher.MAP,extra),frozen=JSON.stringify(z);
     A.throws(()=>Higher.map(z,{...args9,...denied}),/existing local Mana network/);A.equal(JSON.stringify(z),frozen);
    }
    const wrong9=networkWitness(z,Higher.MAP,{priorFormationSeal:seventh.earnedSeventh.sourceSeal}),frozen9=JSON.stringify(z);
    A.throws(()=>Higher.map(z,{...args9,...wrong9}),/original Eighth Circle/);A.equal(JSON.stringify(z),frozen9);
    const map9=z.world.minutes,mapRng9=z.rngState;
    A.equal(Higher.map(z,{...args9,...networkWitness(z,Higher.MAP)}).mapped,true);
    A.equal(z.world.minutes,map9);A.equal(z.rngState,mapRng9);
    const entry9=()=>z.table.arcaneArchitecture.higherCircles.circles[9];
    A.deepEqual(entry9().architecture.components,{networkCoupling:0,feedbackIsolation:0,collapseContainment:0});
    fundDynamic(z,9,2);
    const changed9=networkWitness(z,Higher.PRACTICE,{architectureComponent:'networkCoupling',networkTopology:{...topology9,interfaceNode:'anchor-b'}}),beforeChanged9=JSON.stringify(z);
    A.throws(()=>Higher.work(z,{...changed9,minutes:15}),/existing local Mana network/);A.equal(JSON.stringify(z),beforeChanged9);
    const adverse9=structuredClone(z);adverse9.player.attributes.int=10;adverse9.player.skills.arcana.rank=0;
    fundDynamic(adverse9,9,2,1);
    const stability9=adverse9.player.arcane.coreStability;
    const failed9=Higher.work(adverse9,{...networkWitness(adverse9,Higher.PRACTICE,{architectureComponent:'collapseContainment'}),minutes:15});
    A.equal(failed9.check.degree,'severe failure');A.equal(failed9.earned,0);A.equal(failed9.strain,3);A.equal(adverse9.player.arcane.coreStability,stability9-3);
    A.equal(P.permanent(adverse9).earnedNinth,undefined);
    adverse9.player.attributes.int=30;adverse9.player.skills.arcana.rank=5;
    fundDynamic(adverse9,2,2);
    A.equal(Higher.repair(adverse9,{...networkWitness(adverse9,Higher.REPAIR),minutes:15}).strain,1);
    for(const component of ['networkCoupling','feedbackIsolation','collapseContainment']){
     for(let k=0;k<8&&entry9().architecture.components[component]<2;k++){
      fundDynamic(z,9,2);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const work=Higher.work(z,{...networkWitness(z,Higher.PRACTICE,{architectureComponent:component}),minutes:15});
      A.equal(work.check.success,true);A.equal(z.player.mana,mana-9);A.equal(z.player.stamina,sta-2);A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
     }
     A.equal(entry9().architecture.components[component],2);
    }
    A.equal(entry9().points,6);A.equal(z.player.arcane.circles,8);
    fundDynamic(z,13,3);
    const mana9=z.player.mana,sta9=z.player.stamina,m9=z.world.minutes,rng9={rngState:z.rngState};C.die(rng9,20);
    const formed9=Higher.complete(z,{...networkWitness(z,Higher.TEST),minutes:30});
    A.equal(formed9.formed,true);A.equal(z.player.mana,mana9-13);A.equal(z.player.stamina,sta9-3);A.equal(z.world.minutes,m9+30);A.equal(z.rngState,rng9.rngState);
    A.equal(z.player.arcane.circles,9);A.equal(z.player.maxMana,Build.arcaneProfile(9).mana);
    const ninth=P.permanent(z);
    A.ok(ninth.earnedNinth.sourceSeal);A.deepEqual(ninth.earnedNinth.scope,scope9);A.deepEqual(ninth.earnedNinth.network.topology,topology9);
    A.equal(ninth.earnedNinth.network.noAutomaticNetworkControlOrEnergyDraw,true);
    A.deepEqual(ninth.earnedEighth,eighth.earnedEighth);A.deepEqual(ninth.astralCircuit,seventh.astralCircuit);A.deepEqual(ninth.fieldMatrix,fifth.fieldMatrix);
    A.equal(ninth.relativePermille.force,eighth.relativePermille.force+Number(9900000000n*BigInt(ninth.earnedNinth.quality)/1000n));
    A.equal(ninth.relativePermille.impactTolerance,eighth.relativePermille.impactTolerance+Number(9990000000000n*BigInt(ninth.earnedNinth.quality)/1000n));
    A.deepEqual(Physical.readPlayer(z).contributions.arcane,ninth);
    A.equal(JSON.stringify(Higher.originalLaw(z,lawRef)),knownLawBefore);
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);A.equal(JSON.stringify(z.player.soul),priorSoul);A.equal(JSON.stringify(z.player.rift),priorRift);A.equal(z.world.planeId,priorPlane);
    A.ok(require('../rules/rank-depth').status(z).systems.arcane.additionalMiddleStages.every(b=>b.attained));
    const dry9=structuredClone(z);dry9.player.mana=0;A.deepEqual(P.permanent(dry9),ninth);
    const forged9=structuredClone(z),row9=forged9.table.arcaneArchitecture.higherCircles.circles[9].tests[0];
    row9.source.candidate.manaAfter++;row9.seal=hash(row9.source);
    A.throws(()=>P.permanent(forged9),/Ninth Circle network, check or resource proof/);
    A.deepEqual(require('../rules/power-overview').read(z).arcane.intermediateStages.map(x=>x.name),['Circle-Lattice Stabilisation','Field-Matrix Coherence','Astral Circuit Synthesis']);
    console.log('P6 source-born Ninth Circle World Circuit PASS: existing connected network, bounded coupling, isolation and collapse, adverse repair, exact original formation and no free Mana or effects');
    scopedArcaneFixture(z,'network');

    const Control=require('../rules/arcane-structural-control'),Response=require('../rules/capability-response');
    const permanent9=P.permanent(z),structure9=JSON.stringify(z.table.arcaneArchitecture.higherCircles),dynamic9=JSON.stringify(z.table.arcaneArchitecture.dynamicFourth);
    function controlWitness(state,application,load,mode,order,interference='baseline',extra={}){
     const formed=application==='dynamic'?permanent9.earnedFourth:permanent9.earnedFifth;
     C.event(state,'story',prose,{origin:Control.WITNESS,actorId:state.player.capabilityProfile.grouped.source.actorId,location:state.world.location,
      application,formationSeal:formed.sourceSeal,architectureScope:formed.scope,load,mode,controlOrder:order,interference,
      actualLiveReconfiguration:prose,actualFeedbackIsolation:prose,actualControlledReturn:prose,
      actualMeasuredBoundary:prose,actualAmbientCounterpressure:prose,actualFieldWithdrawal:prose,
      measuredRadiusMetres:formed.scope.radiusMetres,actualCountertest:prose,actualLoadBoundary:prose,
      actualAdaptation:prose,actualConcurrentControl:prose,actualSafeIsolation:prose,actualIndependentDesign:prose,
      unassisted:true,noNewStructureSpellOrExternalEffect:true,...extra});
     return {witnessIndex:state.log.length-1};
    }
    A.equal(Control.status(z).profiles.length,0);
    for(const application of ['dynamic','field']){
     const base=application==='dynamic'?3:5,integrated=application==='dynamic'?[1,2,3,1]:[1,2,3,4,1],
      independent=application==='dynamic'?[1,3,2,1]:[1,4,3,2,1];
     const practice=(load,mode,order,interference,degree,die=20)=>{
      fundDynamic(z,base+load,2,die);
      const mana=z.player.mana,sta=z.player.stamina,m=z.world.minutes,rng={rngState:z.rngState};C.die(rng,20);
      const out=Control.work(z,controlWitness(z,application,load,mode,order,interference));
      A.equal(out.mastery.degree,degree);A.equal(z.player.mana,mana-out.manaSpent);A.equal(z.player.stamina,sta-2);
      A.equal(z.world.minutes,m+15);A.equal(z.rngState,rng.rngState);
      const row=z.table.arcaneArchitecture.candidateStructuralControl.at(-1).source;
      A.equal(out.manaSpent,Response.cost(base,load,row.plan.score,row.plan.command));
      A.equal(out.savedMana,base+load-out.manaSpent);A.ok(out.manaSpent>=base);
      return out;
     };
     fundDynamic(z,base+3,2);
     const wrong=controlWitness(z,application,1,'basic',[1,2,1],'baseline',{formationSeal:'not-the-actual-formation'}),beforeWrong=JSON.stringify(z);
     A.throws(()=>Control.work(z,wrong),/Earned Arcane scope/);A.equal(JSON.stringify(z),beforeWrong);
     // First genuinely failed demonstration earns awareness, not reliable control.
     const low=structuredClone(z);low.player.attributes.int=10;low.player.skills.arcana.rank=0;
     fundDynamic(low,base+1,2,1);
     const aware=Control.work(low,controlWitness(low,application,1,'basic',[1,2,1]));
     A.equal(aware.mastery.degree,1);A.equal(aware.check.success,false);
     A.ok(low.player.arcane.coreStability<z.player.arcane.coreStability);
     practice(1,'basic',[1,2,1],'baseline',2);
     practice(1,'basic',[1,2,1],'baseline',3);
     practice(3,'basic',[1,2,1],'baseline',5);
     practice(2,'adapted',[1,2,3,1],'ambient-shift',6);
     practice(3,'integrated',integrated,'baseline',7);
     practice(3,'independent',independent,'ambient-shift',8);
     practice(3,'independent',independent,'interruption',9);
     const peak=practice(3,'basic',[1,2,1],'baseline',9);
     A.equal(peak.mastery.currentlyApplicable,true);
     const lost=structuredClone(z);lost.player.attributes.int=10;lost.player.skills.arcana.rank=0;
     fundDynamic(lost,base+3,2,1);
     const adverse=Control.work(lost,controlWitness(lost,application,3,'basic',[1,2,1]));
     A.equal(adverse.check.success,false);A.equal(adverse.mastery.degree,9);A.equal(adverse.mastery.currentlyApplicable,false);
     A.deepEqual(P.permanent(z),permanent9);
     A.equal(JSON.stringify(z.table.arcaneArchitecture.higherCircles),structure9);A.equal(JSON.stringify(z.table.arcaneArchitecture.dynamicFourth),dynamic9);
     if(application==='dynamic')A.equal(Control.status(z).profiles.length,1);
     console.log('P6 scoped Arcane '+application+' control degree IX PASS: actual paid varied control, separate history, bounded overhead and adverse applicability');
    }
    A.equal(Control.status(z).profiles.length,2);
    A.ok(require('../rules/rank-depth').status(z).systems.arcane.scopedMastery.every(p=>p.degree===9));
    A.equal(JSON.stringify(z.table.arcaneTechniques),techniques);
    const alteredControl=structuredClone(z),lastControl=alteredControl.table.arcaneArchitecture.candidateStructuralControl.at(-1);
    lastControl.source.manaAfter++;lastControl.seal=hash(lastControl.source);
    A.throws(()=>P.permanent(alteredControl),/Arcane structural control source, check or resource proof/);
    console.log('P6 distinct Arcane dynamic and field structural mastery IX with original I–IX architecture and interstitial history retained PASS');





   }

  }


 }

const beforeRead=JSON.stringify(s),owned=Physical.readPlayer(s);
A.equal(JSON.stringify(s),beforeRead);
A.deepEqual(owned.contributions.arcane,result);
A.deepEqual(owned.overlapEnvelopePermille,result.relativePermille);
A.equal(owned.absoluteMeasurements,null);
A.deepEqual(Physical.readPlayer(empty).overlapEnvelopePermille,owned.overlapEnvelopePermille);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Arcane PASS: '+c.sessions+' core sessions, '+first.sessions+' Circle sessions, '+(c.failed+first.failed)+' failed rites; original architecture and reserve-independent relative physiology '+JSON.stringify(result.relativePermille));

// P4 actual First-Circle source: the very same candidate first earned a
// genuine Core/Circle, then studies one authored formula independently for
// twelve actual days. No rank or Circle grants the spell automatically.
{
 const Spark=require('../rules/arcane-spark'),Places=require('../world/lived-places'),
  Request=require('../rules/tactical-request'),Encounter=require('../rules/encounter'),
  Provenance=require('../rules/combat-provenance'),Agency=require('../rules/combat-agency'),
  Actions=require('../rules/tactical-actions'),Q=require('../rules/typed-quantity');
 const learned=structuredClone(s),notLearned=JSON.stringify(learned);
 A.throws(()=>Spark.attackProfile(learned,'arcane_spark'),/genuinely studied|learned|authenticated|profile|original|genuine/);
 A.equal(JSON.stringify(learned),notLearned);
 const start=learned.world.minutes,mana=learned.player.mana;
 const course=Spark.learn(learned,{route:'independent'});
 A.equal(course.learned,true);A.equal(learned.world.minutes,start+12*1440);A.equal(learned.player.mana,mana-2);
 const profile=Spark.attackProfile(learned,'arcane_spark');
 A.equal(profile.manaCost,2);A.equal(profile.damage,6);A.equal(profile.nonlethal,true);
 const source=structuredClone(learned);
 // Search independently elapsed alternative disposable candidate futures,
 // never re-rolling one live game encounter. Each wildlife contact is
 // generated by the ORIGINAL world owner after a real terrestrial journey.
 function findWild(source,{manaLimit}={}){let ready=null,attempts=0;
 for(let day=0;day<60&&!ready;day++){
  const z=structuredClone(source);
  if(day)require('../rules/time-passage').wait(z,{minutes:day*1440});
  const travelled=Places.travel(z,{destinationId:'forest',minutes:75,
   journey:'The already established adjacent Copperwood forest footpath is traversed without any unresolved hazard in this isolated world trial.',uncontested:true});
  A.equal(travelled.arrived,true);
  const old=z.world.minutes;A.equal(E.exploreIsolatedCandidate(z).ok,true);
  W.finalizeTime(z,old);U.sync(z,{source:'legacy'});attempts++;
  if(z.encounter.distanceMetres!==2)continue;
  const animal=z.beasts[z.encounter.beastId],id=animal.id;
  animal.sapience=1;
  animal.combatAssessment={beastId:id,species:animal.species,evolutionStage:animal.evolutionStage,sapience:animal.sapience,
   worldMinute:z.world.minutes,source:'Independent observed original animal anatomical wound and response assessment in the actually visited forest.',
   stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[3,2,1]},
   behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
    source:'Observed local wild individual independently chooses caution, defending and flight.'},used:false};
  if(manaLimit!==undefined)z.player.mana=Math.min(z.player.mana,manaLimit); // controlled pre-opening reserve, not altered historical combat
  Provenance.begin(z,{beastId:id});
  if(Agency.choose(z).plan==='attack')continue; // unsupported collision is not waived for a desired spell
  ready=z;
 }
 A.ok(ready,'An actual source-generated close wildlife encounter with noncolliding independent response is required');
 return {ready,attempts};}
 const {ready,attempts}=findWild(source),originalWild=structuredClone(ready);
 const z=ready,o=z.battle.tacticalOpening.source,prior=Encounter.sceneStatus(z).tactical;
 const beastContact={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
  reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
  individualActionCalibration:'The observed local wild animal has a bounded short natural limb response along the original terrain.',
  contactSurfaceObservation:'The source-assessed ordinary local animal contact surface is supported by the observed approach.',
  noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
  targetTissue:{contactRegion:'The witnessed supported near-field human contact surface.',
   localCalibration:'A narrow original animal limb contact assessment is supported at the physical interface.',
   lightWoundReference:Q.make('impact-work','20000')}};
 function observe(state){
  const v=Encounter.sceneStatus(state).tactical,o=state.battle.tacticalOpening.source;
  C.event(state,'story','The genuine First-Circle practitioner and local animal have a clear very short spell line and independently supported short movement.',{
   origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:state.world.location,
   openingSeal:state.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,
   elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(state),
   currentBodyAndLaneObservation:'The supported living bodies and local short lane remain stable for this observed near-field interval.',
   exitBoundaryObservation:'The original woodland trail has a witnessed unobstructed physical disengagement boundary.',
   restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
   noUnverifiedActivePowerOrArmour:true,playerForwardExtent:Q.make('distance','500'),
   beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','5000'),
   verifiedTechniqueId:'arcane_spark',beastAction:beastContact,
   currentLearnedTechniqueLineObservation:'The original short Arcane Spark line is visibly open between the actually present individuals.',
   actualLocalTargetAndResistanceObservation:'The independently assessed woodland animal is at an observed near-field interface.',
   clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true});
  return {intent:'cast_spark',witnessIndex:state.log.length-1};
 }
 // Actual same personally learned First Circle and modified formula,
 // source-generated encounter. Neither a second attack nor an invented
 // damage-to-work conversion is introduced by the variation.
 {
  const personal=candidateSparkVariant,Design=require('../rules/creation-design');A.ok(personal);
  const trained=structuredClone(personal.state);
  for(let i=0;i<8&&(trained.player.mana<3||trained.player.stamina<3);i++)U.sleep(trained,{hours:8});
  A.ok(trained.player.mana>=3&&trained.player.stamina>=3);
  const modified=findWild(trained).ready,plain=structuredClone(modified),args=observe(modified),
   selection={designId:personal.id,sourceSeal:personal.seal,actualModifiedDeliveryObservation:'The personally developed precision Spark uses the same clear line and a bounded controlled formula return.'};
  modified.log[args.witnessIndex].details.personalVariation=selection;
  const forged=structuredClone(modified);forged.log[args.witnessIndex].details.personalVariation.sourceSeal='0'.repeat(64);
  const frozen=JSON.stringify(forged);A.throws(()=>Encounter.exchange(forged,args),/earned personal variation/);A.equal(JSON.stringify(forged),frozen);
  const wrong=structuredClone(modified),badargs={...args,intent:'guard'},unchanged=JSON.stringify(wrong);A.throws(()=>Encounter.exchange(wrong,badargs),/Personal variation/);A.equal(JSON.stringify(wrong),unchanged);
  const before=modified.player.mana,sta=modified.player.stamina,req={requestId:'p6-actual-personal-spark-001',expectedRevision:Request.revision(modified),operation:'exchange',args};
  const out=Request.run(modified,req),committed=JSON.stringify(modified),base=Request.run(plain,{requestId:'p6-actual-plain-spark-001',expectedRevision:Request.revision((observe(plain),plain)),operation:'exchange',args:{intent:'cast_spark',witnessIndex:plain.log.length-1}});
  A.deepEqual(Request.run(modified,req),out);A.equal(JSON.stringify(modified),committed);
  A.equal(out.learnedTechnique.personalVariation.sourceSeal,personal.seal);A.equal(out.learnedTechnique.personalVariation.mode,'precision');
  A.equal(out.learnedTechnique.originalAuthoredDamage,6);A.equal(out.learnedTechnique.personalVariation.modifierDelta,1);
  A.equal(out.playerCheck.roll,base.playerCheck.roll);A.equal(modified.player.mana,before-out.learnedTechnique.resourceSpent);A.equal(modified.player.stamina,sta-2);
  A.equal(out.tactical.elapsed.value,base.tactical.elapsed.value);
  const receipt=modified.battle.tacticalActions.rows[0];A.equal(Design.verifyArchivedVariation(modified,receipt,modified.battle.tacticalOpening.source.started).sourceSeal,personal.seal);
  const falseReceipt=structuredClone(receipt);falseReceipt.source.result.learnedTechnique.personalVariation.modifierDelta=99;A.throws(()=>Design.verifyArchivedVariation(modified,falseReceipt,modified.battle.tacticalOpening.source.started),/expenditure or original strike effect/);
 }
 {
  const personal=candidateSparkEconomy,trained=structuredClone(personal.state);
  for(let i=0;i<8&&(trained.player.mana<1||trained.player.stamina<2);i++)U.sleep(trained,{hours:8});
  const modified=findWild(trained,{manaLimit:1}).ready,args=observe(modified);
  A.equal(modified.player.mana,1);
  const plain=structuredClone(modified),unchanged=JSON.stringify(plain);
  A.throws(()=>Encounter.exchange(plain,args),/Mana/);A.equal(JSON.stringify(plain),unchanged);
  modified.log[args.witnessIndex].details.personalVariation={designId:personal.id,sourceSeal:personal.seal,actualModifiedDeliveryObservation:'The personally composed low-output formula uses its own demonstrated return geometry on the same supported short line.'};
  const sta=modified.player.stamina,req={requestId:'p6-actual-composed-spark-001',expectedRevision:Request.revision(modified),operation:'exchange',args};
  const result=Request.run(modified,req),committed=JSON.stringify(modified);
  A.deepEqual(Request.run(modified,req),result);A.equal(JSON.stringify(modified),committed);
  A.equal(result.learnedTechnique.personalVariation.mode,'economy');A.equal(result.learnedTechnique.originalAuthoredDamage,4);
  A.equal(result.learnedTechnique.personalVariation.formula.castingDC,11);A.equal(result.learnedTechnique.resourceSpent,1);A.equal(modified.player.mana,0);A.equal(modified.player.stamina,sta-1);
  A.equal(require('../rules/creation-design').verifyArchivedVariation(modified,modified.battle.tacticalActions.rows[0],modified.battle.tacticalOpening.source.started).sourceSeal,personal.seal);
 }
 {
  for(const personal of [candidateSparkComposition,candidateOriginalStrike]){
  const trained=structuredClone(personal.state);
  for(let i=0;i<8&&(trained.player.mana<2||trained.player.stamina<3);i++)U.sleep(trained,{hours:8});
  const modified=findWild(trained).ready,args=observe(modified),Design=require('../rules/creation-design');
  modified.log[args.witnessIndex].details.personalVariation={designId:personal.id,sourceSeal:personal.seal,actualModifiedDeliveryObservation:'The original five damage formula uses its individually demonstrated precision return geometry.'};
  const mana=modified.player.mana,sta=modified.player.stamina,req={requestId:'p6-composable-technique-001',expectedRevision:Request.revision(modified),operation:'exchange',args};
  const out=Request.run(modified,req),frozen=JSON.stringify(modified);A.deepEqual(Request.run(modified,req),out);A.equal(JSON.stringify(modified),frozen);
  A.equal(out.learnedTechnique.originalAuthoredDamage,5);A.equal(out.learnedTechnique.personalVariation.modifierDelta,1);A.equal(out.learnedTechnique.personalVariation.classification.effectGrade,2);
  A.equal(modified.player.mana,mana-out.learnedTechnique.resourceSpent);A.equal(modified.player.stamina,sta-2);
  A.equal(Design.verifyArchivedVariation(modified,modified.battle.tacticalActions.rows[0],modified.battle.tacticalOpening.source.started).sourceSeal,personal.seal);
  const status=Design.personalStatus(modified,{id:personal.id}).expressions[0],mastery=status.techniqueArchitecture.mastery;
  A.equal(mastery.degree,2);A.equal(mastery.actualUses,1);A.equal(mastery.evidence[0].sourceSeal,modified.battle.tacticalActions.rows[0].seal);
  A.equal(JSON.stringify(modified),frozen);A.equal(status.techniqueArchitecture.rarity,null);
  const damaged=structuredClone(modified);damaged.battle.tacticalActions.rows[0].source.result.learnedTechnique.resourceSpent++;
  const unavailable=Design.personalStatus(damaged,{id:personal.id}).expressions[0];A.equal(unavailable.techniqueArchitecture.mastery,null);A.ok(unavailable.masteryUnavailableReason);
  if(personal===candidateOriginalStrike)A.equal(modified.table.arcaneTechniques?.arcane_spark,undefined);
  }
 }
 const args=observe(z),invalid=structuredClone(z);
 invalid.log[args.witnessIndex].details.verifiedTechniqueId='invented_world_spell';
 const frozen=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/learned basic technique|required/);A.equal(JSON.stringify(invalid),frozen);
 const unlearned=structuredClone(z);delete unlearned.table.arcaneTechniques.arcane_spark;
 const unchanged=JSON.stringify(unlearned);A.throws(()=>Encounter.exchange(unlearned,args));A.equal(JSON.stringify(unlearned),unchanged);
 const before=z.player.mana,qi=z.player.qi,stamina=z.player.stamina,minute=z.world.minutes,
  request={requestId:'p4-actual-source-spark-001',expectedRevision:Request.revision(z),operation:'exchange',args};
 const first=Request.run(z,request),committed=JSON.stringify(z);
 A.deepEqual(Request.run(z,request),first);A.equal(JSON.stringify(z),committed);
 A.equal(first.learnedTechnique.techniqueId,'arcane_spark');
 A.equal(first.learnedTechnique.noPhysicalForceOrImpactEnergyInferred,true);
 A.equal(z.player.mana,before-first.learnedTechnique.resourceSpent);
 A.equal(z.player.qi,qi);A.equal(z.player.stamina,stamina-1);
 A.equal(z.world.minutes,minute);A.equal(first.tactical.elapsed.value,'4000000');
 A.equal(z.battle.tacticalActions.rows[0].source.result.playerAction.originalAttack.roll,first.playerCheck.roll);
 const bad=structuredClone(z);bad.player.mana++;A.throws(()=>Encounter.sceneStatus(bad),/canonical wound and RNG|active technique reserves|Tactical actions/);
 // Reserve depletion after the opening is not a harmless test input: it
 // invalidates the original sealed tactical reserve foundation. Prove an
 // authentic learned source still cannot act with an empty reserve before
 // the encounter begins, without falsifying a past combat transaction.
 const deficient=structuredClone(source);deficient.player.mana=0;const noMana=JSON.stringify(deficient);
 A.throws(()=>Spark.attackProfile(deficient,'arcane_spark'),/Mana/);A.equal(JSON.stringify(deficient),noMana);
 // Same original earned spell, same source-generated individual, same roll,
 // but independently witnessed actual target exposure and timing matter.
 {
  const easy=structuredClone(originalWild),hard=structuredClone(originalWild);
  const easyArgs=observe(easy),hardArgs=observe(hard);
  easy.log[easyArgs.witnessIndex].details.difficultyContexts={player:{
   version:2,observation:'The actually observed nearby wild individual has a stationary visible casting interface in a clear local exposure interval.',
   factors:[{axis:'target-exposure',level:'decisive-advantage',reason:'The individual remains visibly stationary and fully exposed to the witnessed already accessible Spark line.'}]}};
  hard.log[hardArgs.witnessIndex].details.difficultyContexts={player:{
   version:2,observation:'The independently moving native wildlife presents two different genuine contact and timing difficulties at the same short range.',
   factors:[{axis:'target-exposure',level:'extreme-obstacle',reason:'The beast continually shifts its exposed body surface beyond the narrow available Spark contact point.'},
    {axis:'timing',level:'major-obstacle',reason:'The present narrow safe line appears only for a substantially shorter actual contact interval.'}]}};
  const invalid=structuredClone(easy);invalid.log[easyArgs.witnessIndex].details.difficultyContexts.player.dc=2;
  const noChange=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,easyArgs),/Current source-backed situational difficulty|Independent witnessed difficulty|Only original actor/);A.equal(JSON.stringify(invalid),noChange);
  const em=easy.player.mana,hm=hard.player.mana,one=Encounter.exchange(easy,easyArgs),two=Encounter.exchange(hard,hardArgs);
  A.equal(one.playerCheck.roll,two.playerCheck.roll);
  A.equal(one.playerCheck.hit,true);A.equal(two.playerCheck.hit,false);
  A.equal(one.learnedTechnique.resourceSpent,2);A.equal(two.learnedTechnique.resourceSpent,2);
  A.equal(easy.player.mana,em-2);A.equal(hard.player.mana,hm-2);
  A.equal(one.tactical.elapsed.value,'4000000');A.equal(two.tactical.elapsed.value,'4000000');
  console.log('P4 actual Arcane Spark contextual combat PASS: '+JSON.stringify({
   sameRoll:one.playerCheck.roll,exposedHit:one.playerCheck.hit,obstructedMiss:two.playerCheck.hit,
   actualManaBoth:2,noRawDC:true,oneOriginalRoll:true}));
 }
 // The genuinely earned self-protection Ward persists for its full
 // original one minute rather than the four-second tactical exchange. The
 // independently acting animal remains able to strike its real field.
 {
  const Ward=require('../rules/arcane-ward');
  const trained=structuredClone(source);if(trained.player.mana<4)U.sleep(trained,{hours:8});
  let course=null;for(let i=0;i<6;i++){
   if(trained.player.mana<2)U.sleep(trained,{hours:8});
   course=Ward.study(trained,{route:'independent'});
   if(course.learned)break;
   require('../rules/time-passage').wait(trained,{minutes:6*1440});
  }
  A.ok(course?.learned,'Actual original First-Circle Ward course must be learned');
  if(trained.player.mana<2)U.sleep(trained,{hours:8});
  const profile=Ward.profile(trained,'arcane_ward');
  A.equal(profile.manaCost,2);A.equal(profile.wardSteps,3);A.equal(profile.castingDC,12);
  const original=structuredClone(trained);let retained=null,attempted=0;
  function observation(x,intent='cast_ward'){
   const a=Encounter.sceneStatus(x).tactical,o=x.battle.tacticalOpening.source;
   C.event(x,'story','The actual source-trained protective spell is formed on the observed native forest contact lane with a real animal response.',{
    origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:x.world.location,
    openingSeal:x.battle.tacticalOpening.seal,index:a.actionPosition.steps+1,
    elapsed:a.elapsed,separation:a.separation,conditionSeal:Actions.witnessCondition(x),
    currentBodyAndLaneObservation:'The actual current caster and independently encountered animal have locally supported positions and short terrain.',
    exitBoundaryObservation:'A genuine separate open forest exit is observed beyond the current local contact interface.',
    restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
    noUnverifiedActivePowerOrArmour:true,verifiedTechniqueId:'arcane_ward',
    currentWardAndContactObservation:'The actual self-created First-Circle Ward field is being intentionally formed or dismissed in view of the beast.',
    noOtherActivePowerOrArmour:true,
    playerForwardExtent:Q.make('distance','750'),beastForwardExtent:Q.make('distance','750'),
    disengagementSeparation:Q.make('distance','5000'),
    beastAction:{force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
     reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
     individualActionCalibration:'The independent local wild animal has a witnessed ordinary forceful near-field body response.',
     contactSurfaceObservation:'A particular physically accessible native limb interface is observed at the existing woodland contact.',
     noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
     targetTissue:{contactRegion:'Original actual local human body contact region during one independent animal hit.',
      localCalibration:'This current low-energy natural impact has a witnessed specific ordinary light-wound reference.',
      lightWoundReference:Q.make('impact-work','600')}}});
   return {intent,witnessIndex:x.log.length-1};
  }
  {
   for(const personal of [candidateWardComposition,candidateOriginalWard]){
   const trained=structuredClone(personal.state),Design=require('../rules/creation-design');
   for(let i=0;i<8&&(trained.player.mana<3||trained.player.stamina<2);i++)U.sleep(trained,{hours:8});
   const q=findWild(trained).ready,args=observation(q),d=q.log[args.witnessIndex].details;
   d.personalVariation={designId:personal.id,sourceSeal:personal.seal,actualModifiedDeliveryObservation:'The individually demonstrated longer protective field uses the same original self field interface.'};
   const before=q.player.mana,out=Encounter.exchange(q,args);A.equal(out.wardEvent.durationMicroseconds,'600000000');A.equal(q.player.mana,before-out.wardEvent.resourceSpent);
   A.equal(out.learnedTechnique.personalVariation.classification.family,'defensive');
   if(out.wardEvent.cast&&out.wardEvent.active)A.equal(q.table.combatants.player.candidateWardExpiresAt.value,'600000000');
   A.equal(Design.verifyArchivedVariation(q,q.battle.tacticalActions.rows[0],q.battle.tacticalOpening.source.started).sourceSeal,personal.seal);
   A.equal(Encounter.sceneStatus(JSON.parse(JSON.stringify(q))).tactical.elapsed.value,'4000000');
   if(personal===candidateOriginalWard)A.equal(q.table.arcaneTechniques?.arcane_ward,undefined);
   }
  }
  for(let days=0;days<420&&!retained;days++){
   const q=structuredClone(original);
   if(days)require('../rules/time-passage').wait(q,{minutes:days*1440});
   require('../world/lived-places').travel(q,{destinationId:'forest',minutes:75,
    journey:'The established crossing-to-forest footpath is actually traversed through this isolated future without unresolved hazards.',uncontested:true});
   const old=q.world.minutes;A.equal(E.exploreIsolatedCandidate(q).ok,true);
   W.finalizeTime(q,old);U.sync(q,{source:'legacy'});attempted++;
   if(q.encounter.distanceMetres!==2||E.SPECIES[q.beasts[q.encounter.beastId].species].intelligence==='sapient')continue;
   const native=q.beasts[q.encounter.beastId],id=native.id;native.sapience=1;
   native.combatAssessment={beastId:id,species:native.species,evolutionStage:native.evolutionStage,sapience:1,
    worldMinute:q.world.minutes,
    source:'Witnesed individually strong local native fast-contact anatomy and independent cautious combat behavior.',
    stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,
     attack:12,damage:4,boxes:[3,2,1]},
    behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
     source:'Independent cautious native being may make a source-supported immediate protective contact.'},used:false};
   Provenance.begin(q,{beastId:id});
   if(Agency.choose(q).plan!=='attack')continue;
   const beforeAction=structuredClone(q),args=observation(q);
   const request={requestId:'p4-ward-wildlife-001',expectedRevision:Request.revision(q),operation:'exchange',args};
   const resolved=Request.run(q,request);
   if(resolved.wardEvent.cast&&resolved.wardEvent.absorbed){
    retained={q,request,resolved,beforeAction,args};
    A.deepEqual(Request.run(q,request),resolved);
   }
  }
  A.ok(retained,'A genuine cast Ward must actually absorb a real independently committed native strike');
  const {q,request,resolved,beforeAction,args}=retained;
  A.equal(resolved.playerEffect,'Arcane Ward absorbed');
  A.equal(resolved.wardEvent.resourceSpent,2);
  A.equal(resolved.wardEvent.remainingSteps,1);
  A.equal(resolved.wardEvent.durationMicroseconds,'60000000');
  A.deepEqual(q.table.combatants.player.wounds,beforeAction.table.combatants.player.wounds);
  A.equal(q.player.mana,beforeAction.player.mana-2);
  A.equal(resolved.tactical.elapsed.value,'4000000');
  A.equal(q.table.combatants.player.candidateWardExpiresAt.value,'60000000');
  const unchanged=JSON.stringify(q);A.deepEqual(Request.run(q,request),resolved);A.equal(JSON.stringify(q),unchanged);
  const forged=structuredClone(beforeAction),fArgs=observation(forged);
  forged.log[fArgs.witnessIndex].details.verifiedTechniqueId='fictitious_ward';
  const held=JSON.stringify(forged);A.throws(()=>Encounter.exchange(forged,fArgs),/timed Ward|learned|local|actual/);A.equal(JSON.stringify(forged),held);
  const tampered=structuredClone(q);tampered.table.combatants.player.ward.steps=3;
  A.throws(()=>Encounter.sceneStatus(tampered),/canonical wound and RNG|Unverified tactical action|Ward state/);
  const empty=structuredClone(original);empty.player.mana=0;const snapshot=JSON.stringify(empty);
  A.throws(()=>Ward.profile(empty,'arcane_ward'),/Mana/);A.equal(JSON.stringify(empty),snapshot);
  // A separate actually generated distant native encounter allows the
  // full original one-minute field to run for fifteen 4s intervals,
  // while the independently acting animal spends its own movement.
  // A distant source is not fabricated from the earlier nearby animal.
  let long=null,cast=null,candidates=0;
  for(let days=0;days<70&&!long;days++){
   const v=structuredClone(original);
   if(days)require('../rules/time-passage').wait(v,{minutes:days*1440});
   require('../world/lived-places').travel(v,{destinationId:'forest',minutes:75,
    journey:'A fully observed adjacent local forest passage is completed with no unadjudicated hazards in this isolated future.',uncontested:true});
   const old=v.world.minutes;A.equal(E.exploreIsolatedCandidate(v).ok,true);
   W.finalizeTime(v,old);U.sync(v,{source:'legacy'});candidates++;
   if(v.encounter.distanceMetres<16||E.SPECIES[v.beasts[v.encounter.beastId].species].intelligence==='sapient')continue;
   const b=v.beasts[v.encounter.beastId],id=b.id;b.sapience=1;
   b.combatAssessment={beastId:id,species:b.species,evolutionStage:b.evolutionStage,sapience:1,worldMinute:v.world.minutes,
    source:'An actually encountered distant native individual has established mundane body and cautious behavioral assessment.',
    stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:12,damage:4,boxes:[3,2,1]},
    behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
     source:'An independently wary native animal can move along the existing clear forest lane.'},used:false};
   Provenance.begin(v,{beastId:id});
   const observed=observation(v);
   const outcome=Encounter.exchange(v,observed);
   if(outcome.wardEvent.cast){long=v;cast=outcome;}
  }
  A.ok(long,'A genuinely cast Ward at independently observed far range required');
  A.equal(cast.tactical.elapsed.value,'4000000');
  const originalMana=long.player.mana,originalStamina=long.player.stamina,originalMinute=long.world.minutes;
  const originalWounds=[...long.table.combatants.player.wounds];
  A.equal(long.table.combatants.player.candidateWardExpiresAt.value,'60000000');
  const erased=structuredClone(long);erased.table.combatants.player.candidateWardExpiresAt.value='4000000';
  A.throws(()=>Encounter.sceneStatus(erased),/Tactical actions do not match|Unverified tactical action|Ward state/);
  let last;
  for(let i=0;i<14;i++){
   const op=observation(long,'ward_hold');last=Encounter.exchange(long,op);
   A.equal(last.wardEvent.resourceSpent,0);
   A.equal(last.playerCheck,null);
   A.equal(long.player.mana,originalMana);
   A.equal(long.world.minutes,originalMinute);
   if(i<13)A.equal(last.wardEvent.expired,false);
  }
  A.equal(last.tactical.elapsed.value,'60000000');
  A.equal(last.wardEvent.expired,true);A.equal(long.table.combatants.player.ward,null);
  A.equal(long.player.mana,originalMana);A.equal(long.player.stamina,originalStamina);
  A.deepEqual(long.table.combatants.player.wounds,originalWounds);
  const attemptedHold=observation(long,'ward_hold'),frozen=JSON.stringify(long);
  A.throws(()=>Encounter.exchange(long,attemptedHold),/active original Arcane Ward/);
  A.equal(JSON.stringify(long),frozen);
  console.log('P4 real First-Circle Ward full-minute expiry PASS: '+JSON.stringify({
   candidates,castRoll:cast.playerCheck.roll,firstAt:cast.tactical.elapsed,
   actualExpiry:last.tactical.elapsed,additionalManaSpent:0,additionalPlayerRolls:0,
   noFreeStaminaOrHealth:true,independentNativeMovement:true,exactReplay:true}));

  // Actual individual mist, not a new generalized damaging beast spell.
  {
   const Native=require('../rules/tactical-native-mist');
   const base=structuredClone(original);let selected=null,candidates=0;
   for(let day=0;day<300&&!selected;day++){
    if(day)require('../rules/time-passage').wait(base,{minutes:1440});
    const x=structuredClone(base);
    Places.travel(x,{destinationId:'forest',minutes:75,
     journey:'The existing crossing-to-forest footpath is actually traversed without unresolved local hazards.',uncontested:true});
    const old=x.world.minutes;A.equal(E.exploreIsolatedCandidate(x).ok,true);
    W.finalizeTime(x,old);U.sync(x,{source:'legacy'});candidates++;
    const b=x.beasts[x.encounter.beastId];if(b.species!=='fenfox')continue;
    b.sapience=1;
    const sighting=[...x.log].reverse().find(e=>e.type==='encounter'&&e.details?.beastId===b.id);
    A.ok(sighting,'An actual individual wildlife first encounter must precede native ability readiness');
    const sightingHash=require('node:crypto').createHash('sha256').update(JSON.stringify(sighting)).digest('hex');
    b.combatAssessment={beastId:b.id,species:b.species,evolutionStage:b.evolutionStage,sapience:1,
     worldMinute:x.world.minutes,source:'Individually witnessed native fox defensive stance, original anatomy and existing source-labelled innate vapour.',
     stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:4,damage:4,boxes:[3,2,1]},
     behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
      source:'An independent cautious native animal may attack, hold defensively or withdraw.'},
     nativeTechnique:{origin:Native.ORIGIN,species:'fenfox',beastId:b.id,sightingHash,abilityName:'Glimmer Veil',
      effect:'mist',observedAtMinute:x.world.minutes,
      observedNativePreparation:'This individual fox visibly gathers its natural flank mist around a previously witnessed defensive stance.'},
     used:false};
    const initial=structuredClone(x);
    Provenance.begin(x,{beastId:b.id});
    const choice=Native.choice(x,Agency.choose(x));
    if(choice.chosen)selected={initial,field:x,id:b.id};
   }
   A.ok(selected,'At least one original wild Lanternfen Fox must independently choose its innate mist');
   const mist=selected.field,plain=structuredClone(selected.initial);
   delete plain.beasts[selected.id].combatAssessment.nativeTechnique;
   Provenance.begin(plain,{beastId:selected.id});
   A.equal(Agency.choose(mist).plan,'hold');A.equal(Agency.choose(plain).plan,'hold');
   function observe(x,veiled,intent='cast_ward'){
    const args=observation(x,intent),d=x.log[args.witnessIndex].details;
    if(veiled){
     d.nativeMistWitness={locallyObservedMistAndSightline:'The original individual releases its visibly witnessed flank mist before the following current spell-contact window.',
      originalNativeMistObserved:true,effectBeforeNextSpellContact:true,noDamageOrExtraDurationAssumed:true};
     d.difficultyContexts={player:{version:2,
      observation:'The actual nearby native fox has a visible defensive mist around its genuine short sightline during this interval.',
      factors:[{axis:'visibility',level:'major-obstacle',
       reason:'Locally observed original Glimmer Veil mist genuinely reduces line-of-sight clarity without creating physical force.'}]}};
    }
    return args;
   }
   const fake=structuredClone(plain),fakeArgs=observe(fake,true),snapshot=JSON.stringify(fake);
   A.throws(()=>Encounter.exchange(fake,fakeArgs),/cannot force an independently unchosen native technique/);
   A.equal(JSON.stringify(fake),snapshot);
   const absent=structuredClone(mist),missing=observe(absent,false),unchanged=JSON.stringify(absent);
   A.throws(()=>Encounter.exchange(absent,missing),/Current witnessed native mist manifestation/);
   A.equal(JSON.stringify(absent),unchanged);
   const withMist=observe(mist,true),without=observe(plain,false),before=mist.beasts[selected.id].energy;
   const request={requestId:'p4-native-veil-actual-001',expectedRevision:Request.revision(mist),
    operation:'exchange',args:withMist};
   const manifest=Request.run(mist,request),fixed=JSON.stringify(mist);
   A.deepEqual(Request.run(mist,request),manifest);A.equal(JSON.stringify(mist),fixed);
   const ordinary=Encounter.exchange(plain,without);
   A.equal(manifest.enemyAction,'glimmer-veil');A.equal(ordinary.enemyAction,'hold');
   A.equal(manifest.observedNativeAbility.abilityName,'Glimmer Veil');
   A.equal(ordinary.observedNativeAbility,undefined);
   A.equal(manifest.playerCheck.roll,ordinary.playerCheck.roll);
   A.equal(manifest.wardEvent.resourceSpent,ordinary.wardEvent.resourceSpent);
   A.equal(mist.player.mana,plain.player.mana);
   A.equal(mist.beasts[selected.id].energy,before-5);
   A.equal(plain.beasts[selected.id].energy,before);
   A.equal(manifest.playerEffect,ordinary.playerEffect);
   const receipt=mist.battle.tacticalActions.rows[0].source.result.nativeAbility;
   A.equal(receipt.originalAuthoredPower,4);A.equal(receipt.energySpent,5);
   A.equal(receipt.beastId,selected.id);
   A.equal(receipt.sightingHash,mist.beasts[selected.id].combatAssessment.nativeTechnique.sightingHash);
   A.equal(receipt.sightingHash,require('node:crypto').createHash('sha256').
    update(JSON.stringify(mist.battle.originalSpace.sourceEvent)).digest('hex'));
   A.equal(receipt.energyBefore-receipt.energyAfter,5);
   A.equal(receipt.noPhysicalDamageInferred,true);
   const mistTransient=structuredClone(mist.battle.tacticalActions.rows[0].source.witness.details);
   mistTransient.standardScope={maxAdditionalActions:2,minSeparation:Q.make('distance','1500'),
    maxSeparation:Q.make('distance','45000'),
    observation:'The previously witnessed local mist is an individual spell-like expression and is not assumed in later ordinary encounters.',
    ordinaryContextRemainsApplicable:true};
   A.throws(()=>require('../rules/tactical-standard').scope(mistTransient),/Bounded reusable ordinary combat assessment/);
   A.equal(manifest.nativeAbility,undefined);
   A.equal(Object.hasOwn(manifest.observedNativeAbility,'energySpent'),false);
   A.equal(Object.hasOwn(manifest.observedNativeAbility,'energyBefore'),false);
   // Exact second action in this SAME individual encounter: the player
   // releases a genuinely formed Ward while the native individual makes
   // another autonomous decision. Neither a second free cast nor a free
   // native-energy refresh can enter the original signed combat replay.
   A.equal(mist.table.combatants.player.wardSource,'arcane_ward');
   const independentAgain=Native.choice(mist,Agency.choose(mist));
   const next=observe(mist,independentAgain.chosen,'ward_release');
   const manaOnce=mist.player.mana,energyOnce=mist.beasts[selected.id].energy;
   const nextRequest={requestId:'p4-native-veil-followup-002',
    expectedRevision:Request.revision(mist),operation:'exchange',args:next};
   const afterRelease=Request.run(mist,nextRequest),nextCommitted=JSON.stringify(mist);
   A.deepEqual(Request.run(mist,nextRequest),afterRelease);
   A.equal(JSON.stringify(mist),nextCommitted);
   A.deepEqual(Request.run(mist,request),manifest);
   A.equal(afterRelease.tactical.elapsed.value,'8000000');
   A.equal(afterRelease.wardEvent.active,false);
   A.equal(afterRelease.wardEvent.resourceSpent,0);
   A.equal(mist.player.mana,manaOnce);
   A.equal(mist.beasts[selected.id].energy,energyOnce-(independentAgain.chosen?5:0));
   A.equal(mist.beasts[selected.id].energy,before-5-(independentAgain.chosen?5:0));
   A.equal(mist.table.combatants.player.ward,null);
   A.equal(afterRelease.observedNativeAbility?.abilityName,
    independentAgain.chosen?'Glimmer Veil':undefined);
   const twoRows=mist.battle.tacticalActions.rows;
   A.equal(twoRows.length,2);
   const secondNative=twoRows[1].source.result.nativeAbility;
   A.equal(secondNative?.energyBefore,independentAgain.chosen?energyOnce:undefined);
   A.equal(secondNative?.energyAfter,independentAgain.chosen?energyOnce-5:undefined);
   A.equal(mist.beasts[selected.id].energy>=0,true);

   const tampered=structuredClone(mist);tampered.beasts[selected.id].energy++;
   A.throws(()=>Encounter.sceneStatus(tampered),/Tactical actions do not match|native energy/);
   const forged=structuredClone(mist);
   forged.beasts[selected.id].combatAssessment.nativeTechnique.abilityName='Invented Veil';
   A.throws(()=>Encounter.sceneStatus(forged),/Original wild individual Glimmer Veil|opening assessment/);
   const copied=structuredClone(mist);
   copied.beasts[selected.id].combatAssessment.nativeTechnique.beastId='someone_else';
   A.throws(()=>Encounter.sceneStatus(copied),/Original wild individual Glimmer Veil/);
   const wrongSighting=structuredClone(mist);
   wrongSighting.beasts[selected.id].combatAssessment.nativeTechnique.sightingHash='f'.repeat(64);
   A.throws(()=>Encounter.sceneStatus(wrongSighting),/Original wild individual Glimmer Veil/);
   console.log('P4 independent original Glimmer Veil PASS: '+JSON.stringify({
    sourceGeneratedWorlds:candidates,sourceSpecies:'fenfox',nativeEnergySpent:5,
    sameWardRoll:manifest.playerCheck.roll,noExtraRng:true,noDamageToJoules:true,
    twoIndependentActions:true,secondNativeUse:independentAgain.chosen,
    sourceLocked:true,energyReplayExact:true,privateNativeEnergyNotPublic:true}));
  }

  // P4 second distinct original native defensive method: Glasswing's
  // PRISM FLICKER is light and refraction, not Lanternfen mist, damage or
  // target blindness. An individual source-generated Glasswing chooses its
  // own guarded use; real Energy and actor-specific witness are mandatory.
  {
   const Prism=require('../rules/tactical-native-prism'),
    Visible=require('../rules/tactical-native-visibility');
   const baseline=structuredClone(original);let selected=null,generations=0;
   for(let day=0;day<260&&!selected;day++){
    if(day)require('../rules/time-passage').wait(baseline,{minutes:1440});
    const field=structuredClone(baseline);
    const travel=Places.travel(field,{destinationId:'forest',minutes:75,
     journey:'The original adjoining Copperwood footpath is traversed with observed safe footing and no unresolved incident.',uncontested:true});
    A.equal(travel.arrived,true);
    const priorMinute=field.world.minutes;A.equal(E.exploreIsolatedCandidate(field).ok,true);
    W.finalizeTime(field,priorMinute);U.sync(field,{source:'legacy'});generations++;
    const animal=field.beasts[field.encounter.beastId];
    if(animal.species!=='glasswing'||field.encounter.distanceMetres<6)continue;
    const sight=[...field.log].reverse().find(x=>x.type==='encounter'&&x.details?.beastId===animal.id);
    A.ok(sight);const sightHash=require('node:crypto').createHash('sha256').
     update(JSON.stringify(sight)).digest('hex');
    animal.sapience=1;
    animal.combatAssessment={beastId:animal.id,species:animal.species,
     evolutionStage:animal.evolutionStage,sapience:1,worldMinute:field.world.minutes,
     source:'Observed source-generated original Glasswing individual, wing-refraction anatomy and independent wary movement.',
     stats:{toughness:5,defense:13,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:4,damage:3,boxes:[3,2,1]},
     behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
      source:'The actual wary pollinating animal may freely hold, move or withdraw from this contact.'},
     nativeTechnique:{origin:Prism.ORIGIN,species:'glasswing',beastId:animal.id,sightingHash:sightHash,
      abilityName:'Prism Flicker',effect:'light',observedAtMinute:field.world.minutes,
      observedNativePreparation:'This particular winged individual visibly positions its original refracting wing membranes around an independent defensive stance.'},
     used:false};
    const start=structuredClone(field);
    Provenance.begin(field,{beastId:animal.id});
    const privateChoice=Visible.choice(field,Agency.choose(field));
    if(privateChoice.chosen)selected={field,start,id:animal.id};
   }
   A.ok(selected,'Original native Glasswing must actually independently elect its own prismatic defense');
   const lit=selected.field,unlit=structuredClone(selected.start),b=lit.beasts[selected.id];
   delete unlit.beasts[selected.id].combatAssessment.nativeTechnique;
   Provenance.begin(unlit,{beastId:selected.id});
   A.equal(Agency.choose(lit).plan,'hold');A.equal(Agency.choose(unlit).plan,'hold');
   const sight=lit.battle.originalSpace.sourceEvent;
   A.equal(b.combatAssessment.nativeTechnique.sightingHash,require('node:crypto').
    createHash('sha256').update(JSON.stringify(sight)).digest('hex'));
   const witness=(x,refracted)=>{
    const args=observation(x,'cast_ward'),d=x.log[args.witnessIndex].details;
    if(refracted){
     d.nativePrismWitness={
      locallyObservedLightAndSightline:'This actual Glasswing flashes reflected light from its authentic wing membranes across the present narrow sightline.',
      originalNativePrismObserved:true,effectBeforeNextSpellContact:true,
      noBlindnessOrDamageOrExtraDurationAssumed:true};
     d.difficultyContexts={player:{version:2,
      observation:'The independently held refracting wings direct a witnessed near-field light flicker across the current external sightline.',
      factors:[{axis:'visibility',level:'substantial-obstacle',
       reason:'The observed brief original prismatic wing reflection interrupts reliable visibility for the current local interaction.'}]}};
    }
    return args;
   };
   const falseSource=structuredClone(unlit),forced=witness(falseSource,true),frozen=JSON.stringify(falseSource);
   A.throws(()=>Encounter.exchange(falseSource,forced),/cannot force an independently unchosen native technique/);
   A.equal(JSON.stringify(falseSource),frozen);
   const noEvidence=structuredClone(lit),missing=witness(noEvidence,false),snapshot=JSON.stringify(noEvidence);
   A.throws(()=>Encounter.exchange(noEvidence,missing),/Current witnessed native prismatic light/);
   A.equal(JSON.stringify(noEvidence),snapshot);
   const lightArgs=witness(lit,true),plainArgs=witness(unlit,false),energy=b.energy;
   const request={requestId:'p4-glasswing-prism-001',expectedRevision:Request.revision(lit),
    operation:'exchange',args:lightArgs};
   const luminous=Request.run(lit,request),sealed=JSON.stringify(lit);
   A.deepEqual(Request.run(lit,request),luminous);A.equal(JSON.stringify(lit),sealed);
   const ordinary=Encounter.exchange(unlit,plainArgs);
   A.equal(luminous.enemyAction,'prism-flicker');A.equal(ordinary.enemyAction,'hold');
   A.equal(luminous.observedNativeAbility.abilityName,'Prism Flicker');
   A.equal(luminous.observedNativeAbility.energySpent,undefined);
   A.equal(luminous.nativeAbility,undefined);A.equal(ordinary.observedNativeAbility,undefined);
   A.equal(luminous.playerCheck.roll,ordinary.playerCheck.roll);
   A.equal(luminous.wardEvent.resourceSpent,ordinary.wardEvent.resourceSpent);
   A.equal(lit.player.mana,unlit.player.mana);
   A.equal(lit.beasts[selected.id].energy,energy-5);
   A.equal(unlit.beasts[selected.id].energy,energy);
   A.equal(luminous.playerEffect,ordinary.playerEffect);
   A.equal(luminous.tactical.elapsed.value,'4000000');
   const receipt=lit.battle.tacticalActions.rows[0].source.result.nativeAbility;
   A.equal(receipt.effect,'light');A.equal(receipt.beastId,selected.id);
   A.equal(receipt.originalAuthoredPower,4);A.equal(receipt.energySpent,5);
   A.equal(receipt.sightingHash,b.combatAssessment.nativeTechnique.sightingHash);
   A.equal(receipt.energyBefore-receipt.energyAfter,5);
   A.equal(receipt.noPhysicalDamageInferred,true);
   const prismTransient=structuredClone(lit.battle.tacticalActions.rows[0].source.witness.details);
   prismTransient.standardScope={maxAdditionalActions:2,minSeparation:Q.make('distance','1500'),
    maxSeparation:Q.make('distance','45000'),
    observation:'Earlier individual wing-light refraction is not presumed to repeat in a later ordinary tactical interval.',
    ordinaryContextRemainsApplicable:true};
   A.throws(()=>require('../rules/tactical-standard').scope(prismTransient),/Bounded reusable ordinary combat assessment/);
   const fakeEnergy=structuredClone(lit);fakeEnergy.beasts[selected.id].energy++;
   A.throws(()=>Encounter.sceneStatus(fakeEnergy),/Tactical actions do not match|native energy/);
   const fakeSpecies=structuredClone(lit);
   fakeSpecies.beasts[selected.id].combatAssessment.nativeTechnique.species='fenfox';
   A.throws(()=>Encounter.sceneStatus(fakeSpecies),/Original wild individual Prism Flicker/);
   const impersonation=structuredClone(lit);
   impersonation.beasts[selected.id].combatAssessment.nativeTechnique.beastId='another_skimmer';
   A.throws(()=>Encounter.sceneStatus(impersonation),/Original wild individual Prism Flicker/);
   // Original Glasswing LIGHT must remain verifiable after actual encounter closure.
   // The player neither chooses its native action nor makes a second combat roll.
   const departed=structuredClone(lit);
   if(departed.table.combatants.player.ward?.steps){
    const picked=Visible.choice(departed,Agency.choose(departed));
    const release=witness(departed,picked.chosen);release.intent='ward_release';
    const released=Encounter.exchange(departed,release);
    A.equal(released.wardEvent.active,false);
    A.equal(released.wardEvent.resourceSpent,0);
   }
   const limb=(tissue,ref)=>({
    force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
    reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
    individualActionCalibration:'The source-witnessed individual supports this ordinary limited limb contact, not a new supernatural strike.',
    contactSurfaceObservation:'The measured open local forest lane only supports a conservative ordinary close-contact interface.',
    noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
    targetTissue:{contactRegion:tissue,
     localCalibration:'This previously supported bounded ordinary tissue response is not an inferred whole-body damage law.',
     lightWoundReference:Q.make('impact-work',ref)}
   });
   let departedResult=null,lastRequest=null,withdrawals=0;
   for(;withdrawals<18&&departed.battle;withdrawals++){
    const view=Encounter.sceneStatus(departed).tactical,
     args=observation(departed,'withdraw'),d=departed.log[args.witnessIndex].details;
    d.noArmourWardWeaponOrActivePower=true;
    d.playerAction=limb('The currently assessed native individual contact region on the original open woodland lane.','2000');
    d.beastAction=limb('The current original nearby human contact surface for this individually witnessed native animal.','20000');
    d.disengagementSeparation=Q.make('distance',String(Math.max(5000,Number(view.separation.value)+1000)));
    lastRequest={requestId:'p4-prism-real-exit-'+withdrawals,expectedRevision:Request.revision(departed),operation:'exchange',args};
    departedResult=Request.run(departed,lastRequest);
   }
   A.equal(departed.battle,null,'A source-witnessed open route and genuine independent response must permit an actual departure');
   A.equal(departedResult.objective,'local-disengagement');
   const archived=departed.table.tacticalEncounterHistory.at(-1).source,
    used=archived.battle.tacticalActions.rows.map(x=>x.source.result.nativeAbility).filter(Boolean);
   A.ok(used.length>=1);
   A.ok(used.every(x=>x.effect==='light'&&x.abilityName==='Prism Flicker'));
   A.equal(archived.nativeEnergyAfter,archived.battle.tacticalActions.initial.nativeEnergy-5*used.length);
   A.deepEqual(Actions.clockCarry(departed),departedResult.remainingSubMinute);
   const archivedSnapshot=JSON.stringify(departed);
   A.deepEqual(Request.run(departed,lastRequest),departedResult);
   A.equal(JSON.stringify(departed),archivedSnapshot);
   const altered=structuredClone(departed),last=altered.table.tacticalEncounterHistory.at(-1);
   last.source.nativeEnergyAfter++;
   last.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(last.source)).digest('hex');
   A.throws(()=>Actions.clockCarry(altered),/Unverified archived native energy conservation|Archived native Energy/);
   // Re-seal the whole archived chain, then reject false visuals and
   // misrepresented witnessed visibility for the ORIGINAL Glasswing.
   const forgedNative=(change)=>{
    const bad=structuredClone(departed),archival=bad.table.tacticalEncounterHistory.at(-1),
     rows=archival.source.battle.tacticalActions.rows,
     digest=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
    change(rows.find(x=>x.source.result.nativeAbility).source.result);
    for(let i=0;i<rows.length;i++){
     if(i)rows[i].source.previous=rows[i-1].seal;
     rows[i].seal=digest(rows[i].source);
    }
    archival.seal=digest(archival.source);
    return bad;
   };
   A.throws(()=>Actions.clockCarry(forgedNative(x=>{x.nativeAbility.effect='mist';})),
    /Unverified archived individual native effect and energy/);
   A.throws(()=>Actions.clockCarry(forgedNative(x=>{x.observedNativeAbility.observedEffect='permanent blindness';})),
    /Unverified archived individual native effect and energy/);
   A.throws(()=>Actions.clockCarry(forgedNative(x=>{x.nativeAbility.visibilityContext=structuredClone(x.nativeAbility.visibilityContext);x.nativeAbility.visibilityContext.factors[0].level='decisive-advantage';})),
    /Unverified archived individual native effect and energy/);
   // Re-sealed receipts cannot erase the original species-specific witness.
   const forgedWitness=(change)=>{
    const bad=structuredClone(departed),archival=bad.table.tacticalEncounterHistory.at(-1),
     rows=archival.source.battle.tacticalActions.rows,
     digest=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
    const row=rows.find(x=>x.source.result.nativeAbility);
    change(row.source.witness.details,row.source.result);
    row.source.witnessHash=digest(row.source.witness);
    for(let i=0;i<rows.length;i++){
     if(i)rows[i].source.previous=rows[i-1].seal;
     rows[i].seal=digest(rows[i].source);
    }
    archival.seal=digest(archival.source);
    return bad;
   };
   A.throws(()=>Actions.clockCarry(forgedWitness(d=>{delete d.nativePrismWitness;})),
    /Unverified archived native witnessed visibility interference/);
   A.throws(()=>Actions.clockCarry(forgedWitness(d=>{d.nativePrismWitness.effectBeforeNextSpellContact=false;})),
    /Unverified archived native witnessed visibility interference/);
   A.throws(()=>Actions.clockCarry(forgedWitness((d,result)=>{
    const context=structuredClone(result.nativeAbility.visibilityContext);
    context.factors.find(x=>x.axis==='visibility').level='neutral';
    result.nativeAbility.visibilityContext=context;
    d.difficultyContexts.player=context;
   })),/Unverified archived native witnessed visibility interference/);
   const lostSighting=structuredClone(departed),old=lostSighting.table.tacticalEncounterHistory.at(-1);
   old.source.battle.originalSpace.sourceEventHash='f'.repeat(64);
   old.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(old.source)).digest('hex');
   A.throws(()=>Actions.clockCarry(lostSighting),/Unverified archived original wildlife sighting source/);
   const replenished=structuredClone(departed);
   replenished.beasts[selected.id].energy=Math.min(replenished.beasts[selected.id].maxEnergy,
    replenished.beasts[selected.id].energy+1);
   A.deepEqual(Actions.clockCarry(replenished),departedResult.remainingSubMinute);
   console.log('P4 original Prism Flicker archived source and energy PASS: '+JSON.stringify({
    sourceLightManifests:used.length,withdrawals,conservedEnergy:true,exactArchive:true,
    ordinaryLaterEnergyRecovery:true,noForcedAnimalAction:true}));
   console.log('P4 independent original Glasswing Prism Flicker PASS: '+JSON.stringify({
    originalWildlifeFutures:generations,sourceSpecies:'glasswing',nativeEnergySpent:5,
    actualWardRoll:luminous.playerCheck.roll,prismaticLightNotMist:true,
    noBlindnessOrDamage:true,noAdditionalCombatRoll:true,sourceIdentityVerified:true,
    privateEnergyConserved:true,replayAndTamperChecks:true}));
  }

  const second=observation(q,'ward_release'),manaBefore=q.player.mana;
  const ended=Encounter.exchange(q,second);
  A.equal(ended.wardEvent.active,false);A.equal(ended.wardEvent.resourceSpent,0);
  A.equal(q.table.combatants.player.ward,null);A.equal(q.player.mana,manaBefore);
  A.equal(ended.tactical.elapsed.value,'8000000');
  console.log('P4 actual learned 60s Ward protects against independent native contact PASS: '+JSON.stringify({
   genuineStudyDays:course.studyDays,attemptedNativeWorlds:attempted,
   castRoll:resolved.playerCheck.roll,absorbed:resolved.playerEffect,originalWardRemaining:1,
   actualManaSpent:2,expiry:retained.q.battle.tacticalActions.rows[0].source.result.wardEvent.durationMicroseconds,
   releaseNoExtraMana:true,noBodyWounds:true,replayExact:true}));
 }

 console.log('P4 genuinely earned Arcane Spark in actual wildlife PASS: '+JSON.stringify({
  courseDays:course.studyDays,sourceGeneratedEncounters:attempts,roll:first.playerCheck.roll,
  hit:first.playerCheck.hit,manaSpent:first.learnedTechnique.resourceSpent,
  unchangedQi:true,oneActualWoundOwner:true,elapsed:first.tactical.elapsed,
  noInventedJoules:true,retryExact:true}));
}

// A common assessment helper over two real candidate continuations.
function actualBoundedTasks(x){
 const Task=require('../rules/player-bounded-physical-task'),Q=require('../rules/typed-quantity');
 const positive={};
 for(const kind of ['force','movement']){
  for(let i=0;i<24&&!positive[kind];i++){
   if(x.player.stamina<2||x.world.minutes%1440<480||x.world.minutes%1440>1020){
    // Use the original safe local night owner, not a prefilled stamina pool.
    U.sleep(x,{hours:8});
    if(x.player.stamina<2||x.world.minutes%1440<480||x.world.minutes%1440>1020)continue;
   }
   C.event(x,'story','The practitioner is offered an ordinary calibrated physical task without using active Mana or other assistance.',{
    origin:Task.WITNESS,actorId:x.player.capabilityProfile.grouped.source.actorId,location:x.world.location,
    structureSignature:Task.read(x).signature,kind,noActiveReinforcement:true,noReserveConversion:true,
    ...(kind==='force'?{boundedForceTask:{apparatus:'Stationary calibrated spring instrument set to one hundred newtons.',calibratedResistance:Q.make('force','100'),controlledContact:'Controlled hand pressure with no strike or external assistance.',noAssistedOutput:true,noInjuryIntent:true}}:
     {boundedMovementTask:{course:'A straight controlled lane marked at zero and two metres.',stableFooting:'Level firm dry ground with unobstructed movement.',clearRunout:'Separate unobstructed runout permits ordinary gradual stopping.',distance:Q.make('distance','2000'),elapsed:Q.make('elapsed','4000000'),fromRestConstantRamp:true,noAssistedOutput:true,noInjuryIntent:true}})});
   const args={witnessIndex:x.log.length-1},before=x.world.minutes,stock=x.player.stamina,mana=x.player.mana,
    skills=JSON.stringify(x.player.skills),frozen=JSON.stringify(x);
   A.throws(()=>Task.attempt(x,{...args,roll:20}));A.equal(JSON.stringify(x),frozen);
   const out=Task.attempt(x,args);A.equal(x.world.minutes,before+30);A.equal(x.player.stamina,stock-2);
   A.equal(x.player.mana,mana);A.equal(JSON.stringify(x.player.skills),skills);
   const view=Physical.readPlayer(x);A.equal(view.operationalCapabilities,null);
   if(out.completed){positive[kind]=view.verifiedFunctionalEvidence[kind];A.equal(positive[kind].ordinaryBoundedOnly,true);}
  }
  A.ok(positive[kind],'Actual single-path calibrated '+kind+' success required');
 }
 const bad=structuredClone(x),row=bad.table.candidateOrdinaryPhysicalTasks.at(-1);
 row.source.signature='f'.repeat(64);row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
 A.throws(()=>Task.read(bad),/anatomy did not exist/);
 return positive;
}
// Separate continuation of the actually earned single-path Arcane actor.
{
 actualBoundedTasks(structuredClone(s));
 console.log('P2 single-path player physical tasks PASS: actual earned Circle I, calibrated 100N and 2m/4s, no reserve or PP gain, no operational maximum');
}

// Unrefined actor succeeds in both controlled tasks, then earns an actual
// Core with the existing owner; the old demonstrations remain in the
// ledger but no longer describe the new anatomy. No assigned stage/roll.
{
 const Task=require('../rules/player-bounded-physical-task');
 A.deepEqual(Physical.readPlayer(ordinary).contributions,{});
 const positive=actualBoundedTasks(ordinary),before=Task.read(ordinary);
 const historical=structuredClone(ordinary.table.candidateOrdinaryPhysicalTasks);
 earn('core',['mana-attunement','formulae'],40,undefined,ordinary);
 const after=Task.read(ordinary),view=Physical.readPlayer(ordinary);
 A.equal(ordinary.player.arcane.coreIgnited,true);
 A.notEqual(after.signature,before.signature);
 A.equal(after.attemptCount,before.attemptCount);
 A.deepEqual(ordinary.table.candidateOrdinaryPhysicalTasks,historical);
 A.deepEqual(view.verifiedFunctionalEvidence,{});
 A.ok(historical.some(x=>x.seal===positive.force.sourceSeal));
 A.ok(historical.some(x=>x.seal===positive.movement.sourceSeal));
 A.equal(view.operationalCapabilities,null);
 console.log('P2 ordinary player tasks and actual Core transition PASS: no unearned structure, original historical evidence preserved, current new anatomy requires retest');
}

// Continue the SAME original actor through actual Meridian practice/rites.
// A mixed rank fixture cannot substitute for the original earned structures.
const M=require('../rules/meridian-early-capability'),Pair=require('../rules/passive-structural-compatibility');
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
function earnMeridian(target,length){
 function prepare(){
  for(let i=0;i<180;i++){
   if(s.player.stamina<=1)U.sleep(s,{hours:8});
   const o=D.practice(s,{system:'meridian',method:i%2?'tissue':'breath',minutes:15});
   if(o.progress===length&&M.preparation(s,s.table.disciplineTraining.meridian,target).methods.length>=2)return;
  }
  A.fail('Original Meridian preparation must complete');
 }
 prepare();
 for(let i=0;i<12;i++){
  const o=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
  if(o.check.success){A.equal(o.outcome,'breakthrough');return;}
  W.advance(s,o.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!M.preparation(s,s.table.disciplineTraining.meridian,target).ready)prepare();
 }
 A.fail('Actual Meridian rite must succeed');
}
earnMeridian('foundation',40);earnMeridian('awakening',72);
const mixed=Physical.readPlayer(s);
A.equal(Pair.read(s).eligible,true);
A.equal(mixed.supportedIntrinsicRelative,null);
A.deepEqual(mixed.supportedPartialRelative,{});
const initialSignature=Pair.read(s).signature;
function countertest(channel,interaction,boundedForceTask,boundedMovementTask){
 C.event(s,'story','A controlled passive structural test compares the two separately earned structures and then their actual joint function.',{
  origin:Pair.SOURCE,actorId:s.player.capabilityProfile.grouped.source.actorId,
  location:s.world.location,structureSignature:Pair.read(s).signature,channel,
  individualMeridianReference:'The previously earned circulation structure is tested alone under the same controlled workload.',
  individualArcaneReference:'The previously earned core and circle architecture are independently tested under the same workload.',
  actualJointTask:'The individual performs the actual bounded test with both passive structures functioning and without active reinforcement.',
  interferenceCountertest:'The examiner compares the combined result against separate supported output and checks for interference.',
  sharedSupportLimit:'Only the tested functional channel under this support condition can be reconciled; no multiplier is stacked.',
  observedInteraction:interaction,noActiveReinforcement:true,noReserveConversion:true,...(boundedForceTask?{boundedForceTask}:{}),...(boundedMovementTask?{boundedMovementTask}:{})});
 return s.log.length-1;
}
function actualTrial(channel,interaction,boundedForceTask,boundedMovementTask){
 if(s.player.stamina<2||s.table.combatants.player.wounds.some(n=>n>0))U.sleep(s,{hours:8});
 const before=s.world.minutes,stock=s.player.stamina,qi=s.player.qi,mana=s.player.mana;
 const index=countertest(channel,interaction,boundedForceTask,boundedMovementTask);
 const t=Pair.attempt(s,{witnessIndex:index});
 A.equal(s.world.minutes,before+30);A.equal(s.player.stamina,stock-2);
 A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);
 return t;
}
// Non-calibrated compatibility is also a real local physical test.
// It cannot use the retained mortal anchor while actually abroad.
{
 const index=countertest('processing','compatible'),foreign=structuredClone(s);
 foreign.world.planeId='foreign';
 const before=JSON.stringify(foreign);
 A.throws(()=>Pair.attempt(foreign,{witnessIndex:index}),/Current physical and environmental condition/);
 A.equal(JSON.stringify(foreign),before);
}
const interference=actualTrial('force','interfering');
A.equal(interference.compatible,false);
A.deepEqual(Physical.readPlayer(s).supportedPartialRelative,{});
let accepted;
for(let i=0;i<8;i++){accepted=actualTrial('force','compatible');if(accepted.compatible)break;}
A.ok(accepted.compatible);
const tested=Physical.readPlayer(s);
A.deepEqual(tested.supportedPartialRelative,{force:Math.max(M.permanent(s).relativePermille.force,result.relativePermille.force)});
A.ok(tested.modelledPartialIntrinsic.force);
A.equal(tested.supportedIntrinsicRelative,null);
A.equal(tested.operationalCapabilities,null);
const drained=structuredClone(s);drained.player.qi=0;drained.player.mana=0;
A.deepEqual(Physical.readPlayer(drained).supportedPartialRelative,tested.supportedPartialRelative);
const altered=structuredClone(s);altered.table.candidatePassiveCompatibility[0].source.accepted=true;
A.throws(()=>Pair.read(altered),/Unverified original passive compatibility receipt/);
const newInterference=actualTrial('force','interfering');
A.equal(newInterference.compatible,false);
A.deepEqual(Physical.readPlayer(s).supportedPartialRelative,{});
A.equal(Pair.read(s).signature,initialSignature);
console.log('P2 actual mixed Meridian Arcane PASS: four genuine earned structures on one actor, source-specific passive test, one roll, no Qi/Mana conversion, incompatible retest revokes only that channel');

 // Actual bounded task for the same earned mixed actor; the fixture
 // authors calibrated external resistance, never actor strength.
 const Q=require('../rules/typed-quantity'),task={apparatus:'A calibrated fixed spring resistance instrument with a recorded 100-newton setting.',controlledContact:'The practitioner applies controlled hand pressure against the stationary spring instrument.',calibratedResistance:Q.make('force','100'),noAssistedOutput:true,noInjuryIntent:true};
 if(s.player.stamina<2)U.sleep(s,{hours:8});
 const index=countertest('force','compatible',{...task,calibratedResistance:Q.make('force','999999999')});
 const unchanged=JSON.stringify(s);
 A.throws(()=>Pair.attempt(s,{witnessIndex:index}),/exceeds supported candidate reference/);
 A.equal(JSON.stringify(s),unchanged);
 const wrongUnit=countertest('force','compatible',{...task,calibratedResistance:Q.make('mass','100')});
 const unchanged2=JSON.stringify(s);
 A.throws(()=>Pair.attempt(s,{witnessIndex:wrongUnit}),/calibrated bounded passive force/);
 A.equal(JSON.stringify(s),unchanged2);
 let functional;
 for(let i=0;i<8;i++){functional=actualTrial('force','compatible',task);if(functional.compatible)break;}
 A.ok(functional.compatible,'Genuine bounded passive force task required');
 const view=Physical.readPlayer(s),proof=view.verifiedFunctionalEvidence.force;
 A.deepEqual(proof.resistance,task.calibratedResistance);A.equal(proof.historicalOnly,true);
 A.equal(view.supportedPartialRelative.force,undefined,'A bounded 100 N test does not certify the full relative force envelope');
 A.equal(view.operationalCapabilities,null);A.equal(view.absoluteMeasurements,null);
 // Positive historical proof does not itself resolve a second actual
 // task. Test supported and unsupported present conditions without
 // touching the genuine earned actor or claiming a current output.
 if(s.player.stamina<2)U.sleep(s,{hours:8});
 const readBefore=JSON.stringify(s),ready=Physical.readPlayer(s).boundedForceReadiness;
 A.equal(ready.bodyAndRecordedSitePermitNewTest,true);
 A.equal(ready.currentApparatusAndSupportWitnessRequired,true);A.equal(ready.guaranteedForce,null);
 A.equal(JSON.stringify(s),readBefore);
 for(const [mutate,reason] of [
  [x=>{x.player.stamina=x.table.combatants.player.stamina=0},'insufficient-task-stamina'],
  [x=>require('../rules/combat').harm(x,x.table.combatants.player,2),'local-functional-condition-unresolved'],
  [x=>{x.world.location=x.world.location==='crossing'?'ruins':'crossing'},'different-environment-needs-new-support-evidence'],
  [x=>{x.world.planeId='foreign'},'foreign-environment-unresolved']
 ]){
  const clone=structuredClone(s);mutate(clone);const before=JSON.stringify(clone);
  const result=Physical.readPlayer(clone);
  A.equal(result.boundedForceReadiness.bodyAndRecordedSitePermitNewTest,false);
  A.ok(result.boundedForceReadiness.blockers.includes(reason));
  A.deepEqual(result.verifiedFunctionalEvidence.force.resistance,task.calibratedResistance);
  A.equal(result.operationalCapabilities,null);A.equal(JSON.stringify(clone),before);
 }
 const foreign=structuredClone(s);foreign.world.planeId='foreign';
 C.event(foreign,'story','An attempted assessment in a foreign environment has no verified local structural support.',structuredClone(s.table.candidatePassiveCompatibility.at(-1).source.witness.details));
 const beforeForeign=JSON.stringify(foreign);
 A.throws(()=>Pair.attempt(foreign,{witnessIndex:foreign.log.length-1}),/physical and environmental condition/);
 A.equal(JSON.stringify(foreign),beforeForeign);
 const wrongHistory=structuredClone(s),old=wrongHistory.table.candidatePassiveCompatibility.at(-1);
 const reseal=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
 // A re-sealed older signature must never hide a false reference from
 // the original owner. Both the witness and the receipt are consistent
 // with each other, but not with the actually completed anatomy.
 old.source.signature='a'.repeat(64);old.source.witness.details.structureSignature=old.source.signature;
 old.source.witnessHash=reseal(old.source.witness);old.source.forceTask.reference=Q.make('force','999999999');
 old.seal=reseal(old.source);
 A.throws(()=>Pair.read(wrongHistory),/paired anatomy did not exist/);
 const falsified=structuredClone(s),last=falsified.table.candidatePassiveCompatibility.at(-1);
 last.source.forceTask.resistance=Q.make('force','101');
 last.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(last.source)).digest('hex');
 A.throws(()=>Pair.read(falsified),/Inconsistent original bounded force receipt/);
 actualTrial('force','interfering',task);
 A.deepEqual(Physical.readPlayer(s).verifiedFunctionalEvidence,{});
 A.ok(Physical.readPlayer(s).boundedForceReadiness.blockers.includes('no-current-structurally-applicable-force-evidence'));
 console.log('P2 bounded passive force task PASS: actual earned paired anatomy, calibrated 100 N resistance, one real check and 2 Stamina, no maximum/damage inference, forged load rejected, incompatibility revokes current evidence');

 // Same genuinely earned actor, actual controlled ramp: 4 m in 2 s
 // from rest, target 4 m/s and 2 m/s². Separate locomotion evidence
 // does not certify the whole speed/acceleration envelope.
 const motion={course:'A measured straight four metre lane with a marked acceleration endpoint.',
  stableFooting:'Dry level firm ground with a clear unobstructed controlled practice lane.',
  clearRunout:'Separate unobstructed runout with enough space for gradual ordinary stopping.',
  distance:Q.make('distance','4000'),elapsed:Q.make('elapsed','2000000'),
  fromRestConstantRamp:true,noAssistedOutput:true,noInjuryIntent:true};
 if(s.player.stamina<2)U.sleep(s,{hours:8});
 const over=countertest('speed','compatible',null,{...motion,distance:Q.make('distance','100000'),elapsed:Q.make('elapsed','1000000')});
 const unchangedMotion=JSON.stringify(s);
 A.throws(()=>Pair.attempt(s,{witnessIndex:over}),/movement exceeds supported/);
 A.equal(JSON.stringify(s),unchangedMotion);
 let moved;
 for(let i=0;i<8;i++){moved=actualTrial('speed','compatible',null,motion);if(moved.compatible)break;}
 A.ok(moved.compatible,'Actual bounded movement success required');
 const movementView=Physical.readPlayer(s),movementProof=movementView.verifiedFunctionalEvidence.movement;
 A.deepEqual(movementProof.demand,{speed:Q.make('speed','4000'),acceleration:Q.make('acceleration','2000')});
 // Real elapsed birthday boundary: historical individual reference
 // stays the witnessed age, current-age applicability becomes unresolved.
 const birthday=structuredClone(s),life=birthday.player.livedYears,day=Math.floor(birthday.world.minutes/1440);
 const nextBirthday=life.nextBirthdayInDays+(day>=life.nextBirthdayInDays?365*(1+Math.floor((day-life.nextBirthdayInDays)/365)):0);
 // Use the existing playable ordinary-time owner, which advances the real
 // calendar AND synchronizes the canonical combat stamina. W.advance is
 // the lower-level clock helper and leaves its caller responsible for sync.
 require('../rules/time-passage').wait(birthday,{minutes:(nextBirthday-day)*1440});
 A.equal(birthday.player.age,s.player.age+1);
 A.equal(Pair.read(birthday).latest.speed.boundedMovementEvidence.age,s.player.age);
 const aged=Physical.readPlayer(birthday);
 A.equal(aged.verifiedFunctionalEvidence.movement,undefined);
 A.ok(aged.boundedMovementReadiness.blockers.includes('no-current-structurally-applicable-movement-evidence'));
 A.equal(birthday.player.stamina,birthday.table.combatants.player.stamina);
 A.equal(movementView.supportedPartialRelative.speed,undefined);A.equal(movementView.supportedPartialRelative.acceleration,undefined);
 A.equal(movementView.operationalCapabilities,null);
 if(s.player.stamina<2)U.sleep(s,{hours:8});
 const readyMotion=Physical.readPlayer(s).boundedMovementReadiness;
 A.equal(readyMotion.bodyAndRecordedSitePermitNewTest,true);
 A.equal(readyMotion.currentCourseFootingAndRunoutWitnessRequired,true);
 A.equal(readyMotion.guaranteedSpeed,null);A.equal(readyMotion.guaranteedAcceleration,null);
 for(const [mutate,reason] of [
  [x=>{x.player.stamina=x.table.combatants.player.stamina=0},'insufficient-task-stamina'],
  [x=>require('../rules/combat').harm(x,x.table.combatants.player,2),'local-functional-condition-unresolved'],
  [x=>{x.world.location='ruins'},'different-environment-needs-new-support-evidence'],
  [x=>{x.table.realm.riftWalk={active:true}},'foreign-environment-unresolved']
 ]){
  const x=structuredClone(s);mutate(x);const frozen=JSON.stringify(x),v=Physical.readPlayer(x);
  A.equal(v.boundedMovementReadiness.bodyAndRecordedSitePermitNewTest,false);
  A.ok(v.boundedMovementReadiness.blockers.includes(reason));
  A.deepEqual(v.verifiedFunctionalEvidence.movement,movementProof);
  A.equal(v.operationalCapabilities,null);A.equal(JSON.stringify(x),frozen);
 }
 const changedMotion=structuredClone(s),mr=changedMotion.table.candidatePassiveCompatibility.at(-1);
 mr.source.movementTask.demand.acceleration=Q.make('acceleration','1');
 mr.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(mr.source)).digest('hex');
 A.throws(()=>Pair.read(changedMotion),/Inconsistent original bounded movement receipt/);
 actualTrial('speed','interfering',null,motion);
 A.equal(Physical.readPlayer(s).verifiedFunctionalEvidence.movement,undefined);
 A.ok(Physical.readPlayer(s).boundedMovementReadiness.blockers.includes('no-current-structurally-applicable-movement-evidence'));
 console.log('P2 bounded movement ramp PASS: one original check, exact 4000 mm / 2000000 us ramp, 4000 mm/s and 2000 mm/s2 demanded, no full envelope or braking inference, excessive course and resealed false acceleration rejected');


// P3's first actual source integration, not a simulated combat outcome.
// Keep the P2 assessment suite intact while testing the opening seam.
// Controlled GM assessment data uses the original beast assessment
// format; it is not a new typed force/impact or a chosen encounter.
{
 const x=N.createIsolatedCandidate({seed:941011,slug:'candidate_tactical_opening',mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
 const before=x.world.minutes;
 A.equal(E.exploreIsolatedCandidate(x).ok,true);
 W.finalizeTime(x,before);U.sync(x,{source:'legacy'});
 const id=x.encounter.beastId,b=x.beasts[id],d=x.encounter.distanceMetres,
  Provenance=require('../rules/combat-provenance'),Encounter=require('../rules/encounter'),Q=require('../rules/typed-quantity');
 A.ok(d>=2&&d<=17);
 // Ordinary GM-established observed assessment, using the existing v1
 // provenance owner for actual body boxes/behavior only, no typed force.
 b.sapience=1;
 b.combatAssessment={beastId:id,species:b.species,evolutionStage:b.evolutionStage,sapience:b.sapience,
  worldMinute:x.world.minutes,source:'Controlled original assessment of the encountered individual build and observed physical condition.',
  stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[3,2,1]},
  behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:'Observed wild individual remains guarded and may independently withdraw.'},used:false};
 const old=JSON.stringify(x);
 A.throws(()=>Provenance.begin(x,{beastId:id,distanceMetres:1}));A.equal(JSON.stringify(x),old);
 const bad=structuredClone(x);bad.encounter.distanceMetres=d===17?16:d+1;
 const frozen=JSON.stringify(bad);A.throws(()=>Provenance.begin(bad,{beastId:id}),/original local encounter observation/);A.equal(JSON.stringify(bad),frozen);
 const rng=x.rngState,minute=x.world.minutes,player=structuredClone(x.table.combatants.player);
 const opened=Provenance.begin(x,{beastId:id});
 A.equal(opened.mode,'tactical-v2');A.equal(opened.startingDistanceMetres,d);
 A.equal(x.rngState,rng);A.equal(x.world.minutes,minute);A.deepEqual(x.table.combatants.player,player);
 A.equal(x.beasts[id].combatAssessment.used,true);
 A.equal(x.encounter,null);A.equal(x.battle.round,1);
 const view=Encounter.sceneStatus(x);A.deepEqual(view.tactical.separation,Q.make('distance',BigInt(d)*1000n));
 A.equal(view.tactical.contactEstablished,false);A.equal(view.tactical.exchangeAvailable,false);
 const openedState=JSON.stringify(x);
 A.throws(()=>Encounter.exchange(x,{intent:'attack'}),/No canonical wound-model/);
 A.equal(JSON.stringify(x),openedState);
 A.throws(()=>E.dispatch(x,'attack'),/Unsupported mechanics version/);
 A.equal(JSON.stringify(x),openedState);
 const altered=structuredClone(x),q=altered.battle.tacticalOpening;
 q.source.separation=Q.make('distance','1');q.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(q.source)).digest('hex');
 A.throws(()=>Encounter.sceneStatus(altered),/Unverified original tactical opening geometry/);
 console.log('P3 original tactical opening PASS: '+JSON.stringify({distanceMetres:d,sourceGeneratedEncounter:true,elapsed:0,noNewRoll:true,noDamage:true,legacyExchangeBlocked:true}));
 const Movement=require('../rules/tactical-movement'),Agency=require('../rules/combat-agency');
 // Ordinary recurring action uses one actual witnessed assessment.
 // No second authored physical witness for unchanged conditions.
 {
  const Actions=require('../rules/tactical-actions'),z=structuredClone(x),o=z.battle.tacticalOpening.source,v=Encounter.sceneStatus(z).tactical;
  const profile={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
   individualActionCalibration:'Observed individual ordinary supported short contact at the original local interface.',contactSurfaceObservation:'The actual observed local natural contact surfaces are accessible under the ordinary lane assessment.',
   noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:'Observed local contact surface for a controlled short action.',localCalibration:'Supported local ordinary contact response for this specific scene.',lightWoundReference:Q.make('impact-work','20000')}};
  C.event(z,'story','Both individuals are on the same broad open lane with unchanged local support for several ordinary exchanges.',{
   origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,index:1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(z),
   currentBodyAndLaneObservation:'Current ordinary bodies, sight and clear footing permit repeated supported guard and movement actions.',
   exitBoundaryObservation:'A measured local boundary exists beyond the broad unobstructed lane.',
   restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
   playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','30000'),
   playerAction:profile,beastAction:profile,
   standardScope:{maxAdditionalActions:2,minSeparation:Q.make('distance','5000'),maxSeparation:Q.make('distance','20000'),
    observation:'Original open lane and ordinary local interfaces are witnessed to remain valid for these short exchanges unless a new condition or observation occurs.',ordinaryContextRemainsApplicable:true}});
  const first=Encounter.exchange(z,{intent:'guard',witnessIndex:z.log.length-1});
  const before=z.player.stamina,next=Encounter.exchange(z,{intent:'guard'}),third=Encounter.exchange(z,{intent:'guard'});
  A.equal(next.resolution,'standard');A.equal(third.resolution,'standard');A.equal(z.player.stamina,before-2);
  A.equal(third.tactical.elapsed.value,'12000000');
  A.equal(z.battle.tacticalActions.rows[1].source.standardBasis,z.battle.tacticalActions.rows[0].seal);
  const completed=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,{intent:'guard'}),/scope changed or exhausted/);A.equal(JSON.stringify(z),completed);
  const altered=structuredClone(z),row=altered.battle.tacticalActions.rows.at(-1);row.source.witness.details.playerAction.force=Q.make('force','99');
  row.source.witnessHash=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source.witness)).digest('hex');row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
  A.throws(()=>Encounter.sceneStatus(altered),/Unverified reused ordinary combat assessment/);
  console.log('P3 actual reusable ordinary combat PASS: '+JSON.stringify({initial:first.resolution,reused:2,elapsed:third.tactical.elapsed,noNewGMObservationPerAction:true}));
 }

 // Actual transactional source operation with an unchanged retry,
 // stale-revision rejection, and replay after a separate later action.
 {
  const Request=require('../rules/tactical-request'),z=structuredClone(x);
  const logWitness=()=>{
   const prior=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source;
   C.event(z,'story','The observed supported clear lanes allow independently committed ordinary movement or holding in place.',{
    origin:Movement.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,
    step:prior.movementSteps+1,elapsed:prior.elapsed,separation:prior.separation,playerLane:'One metre of clear supported terrain on the current player side.',
    beastLane:'One metre of separately observed supported movement along the current beast side.',
    observedBeastLocomotionSupport:'The observed wild individual has already demonstrated the necessary ordinary short supported gait.',clearSeparateOneMetreLanes:true,stableFooting:true,unassistedRestToRest:true});
   return z.log.length-1;
  };
  const args={intent:'hold',witnessIndex:logWitness()},request={requestId:'candidate-idempotent-001',expectedRevision:Request.revision(z),operation:'exchange',args};
  const frozen=JSON.stringify(z);A.throws(()=>Request.run(z,{...request,expectedRevision:'0'.repeat(64)}),/Stale tactical state revision/);A.equal(JSON.stringify(z),frozen);
  const first=Request.run(z,request),committed=JSON.stringify(z);
  A.deepEqual(Request.run(z,request),first);A.equal(JSON.stringify(z),committed);
  A.throws(()=>Request.run(z,{...request,args:{...args,intent:'approach'}}),/cannot be reused/);A.equal(JSON.stringify(z),committed);
  const second={requestId:'candidate-idempotent-002',operation:'exchange',args:{intent:'hold',witnessIndex:logWitness()}};
  second.expectedRevision=Request.revision(z);Request.run(z,second);
  const later=JSON.stringify(z);A.deepEqual(Request.run(z,request),first);A.equal(JSON.stringify(z),later);
  const tampered=structuredClone(z);tampered.table.tacticalRequests[0].source.result.resolved=false;
  A.throws(()=>Request.run(tampered,request),/Unverified committed tactical request/);
  console.log('P3 actual idempotent tactical request PASS: '+JSON.stringify({staleRejected:true,duplicateReplayedWithoutMutation:true,replayedAfterNextAction:true,ownerReceipts:z.table.tacticalRequests.length}));
 }

 // Temporary capture is a real enclosure boundary, not taming or a
 // generated prize. Keep the encounter active and prove actual release.
 {
  const Actions=require('../rules/tactical-actions');let captured=false,released=false;
  for(let seed=941011;seed<941160&&!released;seed++){
   const z=N.createIsolatedCandidate({seed,slug:'candidate_supervised_capture',mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state,
    start=z.world.minutes;E.exploreIsolatedCandidate(z);W.finalizeTime(z,start);U.sync(z,{source:'legacy'});
   if(z.encounter.distanceMetres<7||Physical.readPlayer(z).unresolvedCompatibility.length)continue;
   const animal=z.beasts[z.encounter.beastId];
   animal.sapience=1;animal.combatAssessment={...structuredClone(x.beasts[id].combatAssessment),beastId:animal.id,species:animal.species,evolutionStage:animal.evolutionStage,worldMinute:z.world.minutes,used:false};delete animal.combatAssessment.usedAtMinute;
   const original={owner:animal.owner,consent:animal.consent,trust:animal.trust,relationship:animal.relationship,partnerIds:[...z.player.partnerIds]};
   Provenance.begin(z,{beastId:animal.id});
   const initial=Encounter.sceneStatus(z).tactical,dist=Number(initial.separation.value),
    gate=Q.make('distance',String(dist-4000)),rear=Q.make('distance',String(dist+5000));
   const witness=()=>{
    const v=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source,
     contact={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,individualActionCalibration:'Supported current ordinary short local contact with witnessed actual reach.',contactSurfaceObservation:'Observed supported local contact of these particular bodies.',noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:'Current local witnessed contact surface.',localCalibration:'Individually assessed supported ordinary contact interface.',lightWoundReference:Q.make('impact-work','20000')}};
    C.event(z,'story','The existing anchored enclosure and remote hand-operated gate are actually present, and the animal stands within the observed clear interior.',{
     origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(z),
     currentBodyAndLaneObservation:'The player stands at the existing lever outside the enclosure, with the animal independently moving inside it.',exitBoundaryObservation:'The actual external observation lane remains separate from the interior enclosure.',restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
     playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','30000'),playerAction:contact,beastAction:contact,
     containmentCalibration:{enclosureId:'existing_field_enclosure',existingEnclosureObservation:'An original witnessed anchored field enclosure is intact, with continuous material walls and an actual gate.',originalMechanismObservation:'A pre-existing hand lever and linkage operate the observed gate from a separate outside position.',currentAnimalSupportObservation:'The current individual has the observed ordinary controlled gait, body extent and supported contact force.',clearInteriorAndExteriorObservation:'The actual measured animal path and gate sweep do not intersect, and the operator remains outside.',
      existingAnchoredGateAndContinuousWalls:true,noCrushingClosingIntersection:true,playerRemainsOutsideEnclosure:true,noActivePowerOrAssistedBeastMovement:true,noOwnerOrConsentChange:true,animalHasBreathingRoomAndSafeFooting:true,
      gatePlane:gate,rearBoundary:rear,operatorReach:Q.make('distance','400'),operatingResistance:Q.make('force','50'),playerOperatingForce:Q.make('force','100'),
      gateSupportedForce:Q.make('force','200'),currentBeastContactForce:Q.make('force','100'),gateOperatingTime:Q.make('elapsed','1000000'),gateCurrentlyLatched:!!v.actionPosition.containment}});
    return z.log.length-1;
   };
   const idx=witness(),bad=structuredClone(z);bad.log[idx].details.containmentCalibration.gateSupportedForce=Q.make('force','50');
   const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,{intent:'capture',witnessIndex:idx}),/capacity cannot support/);A.equal(JSON.stringify(bad),frozen);
   const out=Encounter.exchange(z,{intent:'capture',witnessIndex:idx});
   if(out.captureEvent.kind!=='physical-capture')continue;
   captured=true;A.ok(z.battle);A.equal(out.tactical.actionPosition.containment.supervisedOnly,true);
   const fake=structuredClone(z),row=fake.battle.tacticalActions.rows[0];row.source.result.position.containment.enclosure.rearBoundary=Q.make('distance','1');row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
   A.throws(()=>Encounter.sceneStatus(fake),/Unverified tactical action result/);
   const unchanged=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,{intent:'withdraw',witnessIndex:idx}));A.equal(JSON.stringify(z),unchanged);
   const rel=Encounter.exchange(z,{intent:'release_containment',witnessIndex:witness()});
   if(rel.captureEvent.kind!=='containment-released')continue;
   released=true;A.equal(rel.tactical.actionPosition.containment,null);A.ok(z.battle);
   const current=z.beasts[animal.id];
   A.deepEqual({owner:current.owner,consent:current.consent,trust:current.trust,relationship:current.relationship,partnerIds:[...z.player.partnerIds]},original);
   console.log('P3 actual supervised physical capture and release PASS: '+JSON.stringify({capture:out.captureEvent,release:rel.captureEvent,elapsed:rel.tactical.elapsed,unchangedAgency:true,noNewWounds:true}));
  }
  A.ok(captured&&released,'Actual supported physical capture and subsequent real release required');
 }

 // A real encounter branch with an obstructed committed approach.
 // Use the actual original opening/independent decision, not a caller
 // selected injury or substituted range. Test energy partition variants.
 {
  const Actions=require('../rules/tactical-actions'),view=Encounter.sceneStatus(x).tactical;
  A.ok(Number(view.separation.value)>=3250);
  for(const [reference,effect] of [['100000','no effect'],['5000','Strain'],['2500','Light wound']]){
   const z=structuredClone(x),o=z.battle.tacticalOpening.source,
    profile={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
     individualActionCalibration:'Supported ordinary short limb action for this particular observed body.',contactSurfaceObservation:'Observed controlled local contact interface for this body.',
     noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:'Observed local limb interface for the current action.',localCalibration:'Witnessed local controlled contact response for this individual.',lightWoundReference:Q.make('impact-work','20000')}};
   C.event(z,'story','The committed approach reaches an anchored obstruction halfway along its path while the animal has its own separated clear lane.',{
    origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,
    index:1,elapsed:view.elapsed,separation:view.separation,conditionSeal:Actions.witnessCondition(z),
    currentBodyAndLaneObservation:'The actual player and wild beast have independently supported current movement along separated local paths.',
    exitBoundaryObservation:'The measured local exit remains beyond the two bodies and the obstruction.',
    restToRestClearLongitudinalLanes:false,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
    playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','30000'),
    playerAction:profile,beastAction:profile,
    obstruction:{obstacleObservation:'An anchored rough wooden barrier stands at the observed surface contact point half a metre along the committed player path.',
     supportAndStopObservation:'The witnessed supported interface arrests the slow player movement without rebound, and the barrier remains anchored.',
     separateBeastLaneObservation:'The beast has a separate unobstructed pathway for its full independently committed gentle step.',
     fixedAnchoredBarrier:true,noReboundOrFurtherBodyMotion:true,noActiveReinforcement:true,fullRemainingBeastLaneClear:true,
     playerSurfaceTravelToContact:Q.make('distance','500'),contactTime:Q.make('elapsed','2000000'),playerEffectiveMass:Q.make('mass','40000'),
     absorbedEnergyPermille:{barrier:500,player:500},
     playerTissue:{contactRegion:'Local observed contact surface of the player limb.',localCalibration:'Measured supported local barrier response for this particular contact.',lightWoundReference:Q.make('impact-work',reference)}}});
   const args={intent:'obstructed_advance',witnessIndex:z.log.length-1},prior=z.rngState;
   const bad=structuredClone(z);bad.log[args.witnessIndex].details.obstruction.absorbedEnergyPermille.barrier=499;
   const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/partition must conserve/);A.equal(JSON.stringify(bad),frozen);
   const out=Encounter.exchange(z,args);
   const mechanical=z.battle.tacticalActions.rows[0].source.result.obstruction;
   A.equal(out.playerEffect,effect);A.equal(mechanical.incomingKineticWork.value,'5000');
   A.equal(mechanical.actualPlayerTravel.value,'500');A.equal(z.rngState,prior);
   A.equal(out.obstruction.playerMovementStoppedAtTheObstacle,true);
   A.equal(out.obstruction.noHiddenMaterialCapacityOrExactEnergyDisclosed,true);
   A.equal(out.obstruction.incomingKineticWork,undefined);A.equal(out.obstruction.actualPlayerTravel,undefined);
   A.equal(out.tactical.elapsed.value,'4000000');A.equal(z.table.combatants.player.wounds[0],effect==='Light wound'?1:0);
   const altered=structuredClone(z),row=altered.battle.tacticalActions.rows[0];
   row.source.result.obstruction.actualPlayerTravel.value='1000';row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
   A.throws(()=>Encounter.sceneStatus(altered),/Unverified tactical action result/);
   console.log('P3 actual obstructed trajectory PASS: '+JSON.stringify({reference,effect,obstruction:out.obstruction,elapsed:out.tactical.elapsed}));
  }
 }

 // Actual original merchant purchase and equip precede encounter generation.
 // Search only measured close geometry; never assign a live distance or roll.
 {
  const Gear=require('../rules/equipment'),Actions=require('../rules/tactical-actions');
  for(const lethal of [false,true]){
  let successful=false,attempts=0;
  for(let seed=941012;seed<941650&&!successful;seed++){
   const z=N.createIsolatedCandidate({seed,slug:'candidate_paid_staff_contact',mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
   if(Physical.readPlayer(z).unresolvedCompatibility.length)continue;
   const item=lethal?'field_sword':'training_staff',actionId=lethal?'sword_contact':'staff_contact',offerId=lethal?'local_sword_quote':'local_staff_quote',start=z.world.minutes;
   const action={id:actionId,kind:'mundane',item,attribute:'str',damage:4,offM:0,attackBonus:0,canNonlethal:!lethal,worldMinute:start,source:lethal?'Witnessed local edged field sword with an original material and handling appraisal.':'Witnessed local blunt wooden training staff and measured handling appraisal.'};
   z.table.merchantOffers??={};z.table.merchantOffers[offerId]={id:offerId,publiclyKnown:true,seller:lethal?'Witnessed local smith':'Witnessed travelling woodworker',source:lethal?'Personally witnessed finite quote for the actual edged field sword from the local smith.':'Personally witnessed local finite quote from a travelling woodworker for this blunt staff.',location:z.world.location,worldMinute:start,expiresAtMinute:start+60,priceScales:1,stock:1,item,action};
   const bought=Gear.purchase(z,{offerId});A.equal(z.player.inventory[item],1);A.equal(z.table.merchantOffers[offerId].stock,0);
   Gear.equip(z,{item});W.finalizeTime(z,start);U.sync(z,{source:'legacy'});
   const before=z.world.minutes;A.equal(E.exploreIsolatedCandidate(z).ok,true);W.finalizeTime(z,before);U.sync(z,{source:'legacy'});
   if(z.encounter.distanceMetres!==(lethal?2:3))continue;
   const animal=z.beasts[z.encounter.beastId];animal.sapience=1;
   animal.combatAssessment={...structuredClone(x.beasts[id].combatAssessment),beastId:animal.id,species:animal.species,
    evolutionStage:animal.evolutionStage,worldMinute:z.world.minutes,used:false};delete animal.combatAssessment.usedAtMinute;
   Provenance.begin(z,{beastId:animal.id});
   if(lethal&&Agency.choose(z).plan!=='hold')continue;
   attempts++;
   const opening=z.battle.tacticalOpening.source,view=Encounter.sceneStatus(z).tactical,weapon=Actions.weaponSource(z);
   A.equal(weapon.assetRoot,Gear.ownedAsset(z,item).originalRoot);
   const contact={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
    individualActionCalibration:'Supported measured low-force short contact with a restrained loaded stroke.',contactSurfaceObservation:'Observed supported local blunt contact interface.',
    noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:'Local witnessed blunt contact surface.',localCalibration:'Measured candidate reference for this supported local contact.',lightWoundReference:Q.make('impact-work','2000')}};
   C.event(z,'story',lethal?'The purchased sword is actually equipped and its observed supported local contact geometry is established.':'The purchased staff is already equipped and the local observed geometry supports this precise bounded blunt contact.',{
    origin:Actions.WITNESS,actorId:opening.actorId,beastId:opening.beastId,location:z.world.location,openingSeal:z.battle.tacticalOpening.seal,
    index:1,elapsed:view.elapsed,separation:view.separation,conditionSeal:Actions.witnessCondition(z),
    currentBodyAndLaneObservation:lethal?'Current canonical bodies and supported direct local sword reach are observed.':'Current canonical bodies and supported direct local staff reach are observed.',
    exitBoundaryObservation:'Clear measured lane extends to an observed local disengagement boundary.',
    restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardOrActivePower:true,
    playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance','5000'),
    playerAction:{...contact,reachBeyondSurface:Q.make('distance','2000'),noWeaponOrActivePower:false,originalEquippedWeapon:weapon,noActivePower:true,
     witnessedBluntNonlethalContact:!lethal,witnessedLethalWeaponContact:lethal,originalMaterialAndReachObservation:lethal?'Witnessed paid steel field sword, its actual documented contact surface and reachable local interface.':'Witnessed paid blunt wood staff, its actual material and supported reach along this clear line.'},
    beastAction:contact});
   const args={intent:'weapon_strike',witnessIndex:z.log.length-1};
   if(lethal){
    const d=z.log[args.witnessIndex].details;
    d.playerAction.contactSurfaceObservation='The observed supported original edged weapon contact interface is calibrated for this particular local contact.';
    d.playerAction.targetTissue={...d.playerAction.targetTissue,contactRegion:'Actual observed supported local edged weapon contact surface.',lightWoundReference:Q.make('impact-work','100'),fieldInjuryCalibration:'The individually observed local contact response supports a broader fatal-risk wound assessment for the actual weapon.',actualLocalTissueResponseSupported:true,fatalRiskObservation:'The actual observed tissue response at this local interface supports the possibility of a mortal wound.',fatalRiskIndependentlySupported:true};
    const Mortal=require('../rules/tactical-mortal-time');
    d.playerAction.targetTissue.mortalTimingCalibration={kind:Mortal.MODEL,localPhysiologyObservation:'Disposable candidate witness: the particular local vital structure has a supported acute unarrested collapse response under this isolated calibration.',noAutomaticStabilisation:true,manualArrestObservation:'The particular fictional external vital structure in this candidate specimen has a prospectively supported nonconsumptive reversible arrest mechanism.'};
    const unsupported=structuredClone(z);unsupported.log[args.witnessIndex].details.playerAction.targetTissue.mortalTimingCalibration.deadline=Q.make('elapsed','1');
    const untouched=JSON.stringify(unsupported);A.throws(()=>Encounter.exchange(unsupported,args),/Prospective supported acute Mortal/);A.equal(JSON.stringify(unsupported),untouched);
    const bad=structuredClone(z);delete bad.log[args.witnessIndex].details.playerAction.targetTissue.fatalRiskObservation;
    const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/Unresolved fatal-risk tissue response/);A.equal(JSON.stringify(bad),frozen);
   }
   if(!lethal&&attempts===1){
    const context=(level,axis='target-exposure')=>({version:2,observation:'Current witnessed circumstances substantially change the actual contact difficulty.',factors:[{axis,level,reason:'The observed target access and exposed contact interface materially change this particular attempt.'}]});
    const easy=structuredClone(z),hard=structuredClone(z),neutral=structuredClone(z);
    easy.log[args.witnessIndex].details.difficultyContexts={player:context('major-advantage')};
    hard.log[args.witnessIndex].details.difficultyContexts={player:{...context('major-obstacle'),factors:[...context('major-obstacle').factors,{axis:'visibility',level:'substantial-obstacle',reason:'The actual partly obscured target interface makes accurate contact considerably harder.'}]}};
    const e=Encounter.exchange(easy,args),d=Encounter.exchange(hard,args),n=Encounter.exchange(neutral,args);
    A.ok(e.playerCheck&&d.playerCheck&&n.playerCheck);A.equal(e.playerCheck.roll,d.playerCheck.roll);A.equal(e.playerCheck.roll,n.playerCheck.roll);
    A.ok(d.playerCheck.dc-e.playerCheck.dc>=28);A.equal(d.playerCheck.dc,n.playerCheck.dc+20);
    const invalid=structuredClone(z),ctx=context('major-obstacle');ctx.factors.push(structuredClone(ctx.factors[0]));invalid.log[args.witnessIndex].details.difficultyContexts={player:ctx};
    const frozen=JSON.stringify(invalid);A.throws(()=>Encounter.exchange(invalid,args),/duplicated axis/);A.equal(JSON.stringify(invalid),frozen);
    const unchanged=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,{...args,dc:2}));A.equal(JSON.stringify(z),unchanged);
    console.log('P3 actual contextual difficulty PASS: '+JSON.stringify({sameOriginalRoll:e.playerCheck.roll,easy:e.playerCheck.dc,neutral:n.playerCheck.dc,hard:d.playerCheck.dc,rawDCRejected:true,duplicateFactorRejected:true}));
   }
   const fake=structuredClone(z);fake.player.inventory[item]=0;const frozen=JSON.stringify(fake);
   A.throws(()=>Encounter.exchange(fake,args));A.equal(JSON.stringify(fake),frozen);
   const wrong=structuredClone(z);wrong.log[args.witnessIndex].details.playerAction.originalEquippedWeapon.assetRoot='forged';const unchanged=JSON.stringify(wrong);
   A.throws(()=>Encounter.exchange(wrong,args),/mundane contact calibration/);A.equal(JSON.stringify(wrong),unchanged);
   const out=Encounter.exchange(z,args);A.ok(out.playerCheck);A.equal(z.player.inventory[item],1);
   A.equal(z.battle.tacticalActions.rows[0].source.result.originalEquippedWeapon.assetRoot,weapon.assetRoot);
   if(out.playerCheck.success){A.equal(out.opponentEffect,lethal?'Mortal wound':'Strain');successful=true;
    if(lethal){
     const Mortal=require('../rules/tactical-mortal-time'),Request=require('../rules/tactical-request');
     const foe=z.table.combatants[z.battle.enemyId];A.equal(foe.status,'dying');A.equal(foe.dyingRounds,Math.max(1,3+foe.vigor));A.equal(out.aftermath.dangerCleared,false);A.ok(z.battle);
     const timeline=z.battle.tacticalActions.rows[0].source.result.mortalTiming.beast;
     A.equal(timeline.onset.value,'1000000');A.equal(timeline.deadline.value,'31000000');
     A.equal(out.tactical.actionPosition.mortalTiming,undefined);
     const rolls=z.rngState,minute=z.world.minutes,wounds=[...foe.wounds],stamina=z.player.stamina,id=z.battle.enemyId;
     function observed(interval,state=z){
      const v=Encounter.sceneStatus(state).tactical;
      C.event(state,'story','No further contact, movement, treatment or external intervention occurs during the supported local observation interval.',{
       origin:Mortal.WITNESS,actorId:opening.actorId,beastId:opening.beastId,location:state.world.location,openingSeal:state.battle.tacticalOpening.seal,
       index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(state),
       currentPatientObservation:'The current patient remains visibly gravely injured at the same supported location.',
       currentLocalSafetyObservation:'Local stationary observation supports this bounded interval without observed further contact or assistance.',
       noFurtherContactMovementCareOrExternalIntervention:true,observationInterval:Q.make('elapsed',interval)});
      return {intent:'aftermath_observe',witnessIndex:state.log.length-1};
     }
     function aidWitness(state,level){
      const v=Encounter.sceneStatus(state).tactical;
      C.event(state,'story','The actor has witnessed access to the supported reversible response of the currently gravely injured local beast.',{
       origin:Mortal.AID_WITNESS,actorId:opening.actorId,beastId:opening.beastId,location:state.world.location,openingSeal:state.battle.tacticalOpening.seal,
       index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(state),
       manualArrestSource:timeline.manualArrestSource,currentReversibleResponseObservation:'The particular prospectively supported fictional vital response remains locally accessible for an actual intervention.',
       actualHandReachAndFunctionObservation:'The actor has a free usable hand within the observed supported local reach and does not move the weapon or their centre.',
       patientAndLocalThreatObservation:'The dying individual remains unable to resist and this brief immediate interval has no new observable threat.',
       oneFreeHandAndSupportedLocalAccess:true,noFurtherHostilityMovementOrExternalCare:true,noConsumableOrLearnedPowerRequiredByThisLocalMethod:true,
       difficultyContexts:{operation:{version:2,observation:'Candidate scenario tests genuinely different current access and therapeutic precision circumstances.',
        factors:[{axis:'access',level,reason:'The observed access configuration makes the actual local emergency intervention substantially different in difficulty.'},
         {axis:'precision',level,reason:'The present local response configuration materially differs in the precision necessary for this intervention.'}]}}});
      return {intent:'aftermath_aid',witnessIndex:state.log.length-1};
     }
     const easyAid=structuredClone(z),hardAid=structuredClone(z),lateAid=structuredClone(z);
     const easyArgs=aidWitness(easyAid,'decisive-advantage'),hardArgs=aidWitness(hardAid,'extreme-obstacle');
     const invalidAid=structuredClone(easyAid);invalidAid.log[easyArgs.witnessIndex].details.manualArrestSource='invented';
     const unmodified=JSON.stringify(invalidAid);A.throws(()=>Encounter.exchange(invalidAid,easyArgs),/Actual prospective supported emergency/);A.equal(JSON.stringify(invalidAid),unmodified);
     const inv=structuredClone(easyAid.player.inventory);
     const aidRequest={requestId:'candidate-mortal-aid-01',expectedRevision:Request.revision(easyAid),operation:'exchange',args:easyArgs};
     const treated=Request.run(easyAid,aidRequest),paid=JSON.stringify(easyAid);A.deepEqual(Request.run(easyAid,aidRequest),treated);A.equal(JSON.stringify(easyAid),paid);
     const failed=Encounter.exchange(hardAid,hardArgs);
     A.equal(treated.tactical.elapsed.value,'12000000');A.equal(failed.tactical.elapsed.value,'12000000');
     A.equal(treated.playerCheck.roll,failed.playerCheck.roll);A.equal(treated.playerCheck.dc,2);A.equal(failed.playerCheck.dc,55);
     A.equal(treated.emergencyAid.stabilised,true);A.equal(failed.emergencyAid.stabilised,false);
     A.equal(easyAid.table.combatants[id].status,'incapacitated');A.equal(easyAid.table.combatants[id].wounds[2],Math.max(1,wounds[2]));
     A.deepEqual(easyAid.table.combatants[id].wounds.slice(0,2),wounds.slice(0,2));
     A.equal(easyAid.table.combatants[id].dyingRounds,null);A.equal(hardAid.table.combatants[id].status,'dying');
     A.equal(easyAid.player.stamina,stamina-1);A.equal(hardAid.player.stamina,stamina-1);A.deepEqual(easyAid.player.inventory,inv);
     const ongoing=JSON.stringify(easyAid);A.throws(()=>Encounter.exchange(easyAid,easyArgs));A.equal(JSON.stringify(easyAid),ongoing);
     Encounter.exchange(lateAid,observed('24000000',lateAid));A.equal(Encounter.sceneStatus(lateAid).tactical.elapsed.value,'28000000');
     const lateRng=lateAid.rngState,tooLate=Encounter.exchange(lateAid,aidWitness(lateAid,'decisive-advantage'));
     A.equal(tooLate.tactical.elapsed.value,'31000000');A.equal(tooLate.playerCheck,null);A.equal(lateAid.rngState,lateRng);
     A.equal(tooLate.emergencyAid.interruptedByFatalEndpoint,true);A.equal(lateAid.table.combatants[id].status,'dead');
     A.equal(lateAid.player.stamina,stamina-1);A.deepEqual(lateAid.player.inventory,inv);
     const failedDeath=Encounter.exchange(hardAid,observed('30000000',hardAid));
     A.equal(failedDeath.tactical.elapsed.value,'31000000');A.equal(hardAid.table.combatants[id].status,'dead');
     // Close the actual scene after rescue and death, retaining the condition,
     // paid Stamina, clock carry and original patient identity.
     function leave(state){
      const After=require('../rules/tactical-aftermath');let steps=0,last;
      const before=state.rngState,initialState=state.table.combatants[id].status,patient=structuredClone(state.table.combatants[id].wounds);
      while(state.battle&&steps++<4){
       const v=Encounter.sceneStatus(state).tactical.actionPosition;
       C.event(state,'story','The actor withdraws along the original witnessed short lane without further contact or pursuit.',{
        origin:After.WITNESS,actorId:opening.actorId,beastId:opening.beastId,location:state.world.location,openingSeal:state.battle.tacticalOpening.seal,
        index:v.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(state),
        currentPlayerFunctionObservation:'The actor remains able to take the supported one metre step in this clear lane.',
        currentOpponentObservation:'The actual nonpursuing injured or deceased patient remains in its recorded local condition.',
        clearDepartureLaneObservation:'The original measured local departure boundary is still supported by the same clear lane.',
        actualCurrentConditionSupportsOneMetreStep:true,noPursuitDuringInterval:true,separateStationaryOpponentReference:true,
        noExternalMovementTreatmentOrLoot:true,disengagementSeparation:Q.make('distance','5000')});
       last=Encounter.exchange(state,{intent:'aftermath_withdraw',witnessIndex:state.log.length-1});
      }
      A.equal(state.battle,null);A.equal(last.ended,true);A.equal(last.aftermath.dangerCleared,false);
      A.equal(state.rngState,before);A.equal(state.table.combatants[id].status,initialState);A.deepEqual(state.table.combatants[id].wounds,patient);
      A.deepEqual(state.player.inventory,inv);A.equal(state.player.partnerIds.includes(animal.id),false);
      A.deepEqual(Actions.clockCarry(state),last.remainingSubMinute);
      return last;
     }
     const stabilizedExit=leave(easyAid),fatalExit=leave(lateAid);
     // Closed genuine aftermath keeps animal Energy from the original
     // exchange, even when the later real ecosystem might restore energy.
     for(const actual of [easyAid,lateAid]){
      const entry=actual.table.tacticalEncounterHistory.at(-1),
       stored=entry.source,initial=stored.battle.tacticalActions.initial.nativeEnergy;
      A.equal(stored.nativeEnergyAfter,initial);
      const forged=structuredClone(actual),
       last=forged.table.tacticalEncounterHistory.at(-1);
      last.source.nativeEnergyAfter+=1;
      last.seal=require('node:crypto').createHash('sha256').
       update(JSON.stringify(last.source)).digest('hex');
      A.throws(()=>Actions.clockCarry(forged),/Unverified archived native energy conservation|Archived native Energy/);
      const expired=structuredClone(actual);
      expired.beasts[animal.id].energy=Math.min(expired.beasts[animal.id].maxEnergy,expired.beasts[animal.id].energy+1);
      A.deepEqual(Actions.clockCarry(expired),Actions.clockCarry(actual),
       'Authentic later ordinary animal energy is not mistaken for a past combat expense');
     }
     A.equal(stabilizedExit.elapsed.value,'24000000');A.equal(fatalExit.elapsed.value,'43000000');
     A.equal(stabilizedExit.remainingSubMinute.value,'24000000');A.equal(fatalExit.remainingSubMinute.value,'43000000');
     console.log('P3 actual emergency aid and closure PASS: '+JSON.stringify({roll:treated.playerCheck.roll,easyDC:treated.playerCheck.dc,hardDC:failed.playerCheck.dc,stabilised:treated.emergencyAid.stabilised,failedContinues:true,lateNoRoll:true,stabilisedExit:stabilizedExit.elapsed,fatalExit:fatalExit.elapsed,oneStaminaPerAttempt:true,noWoundHealingOrBond:true}));
     const firstArgs=observed('8000000'),request={requestId:'candidate-mortal-observe-01',expectedRevision:Request.revision(z),operation:'exchange',args:firstArgs};
     const first=Request.run(z,request),once=JSON.stringify(z);A.deepEqual(Request.run(z,request),first);A.equal(JSON.stringify(z),once);
     A.equal(first.tactical.elapsed.value,'12000000');A.equal(z.table.combatants[id].status,'dying');A.equal(z.table.combatants[id].dyingRounds,Math.max(1,3+foe.vigor));
     const finalArgs=observed('30000000'),fake=structuredClone(z);
     fake.log[finalArgs.witnessIndex].details.noFurtherContactMovementCareOrExternalIntervention=false;
     const frozen=JSON.stringify(fake);A.throws(()=>Encounter.exchange(fake,finalArgs),/Current untreated Mortal/);A.equal(JSON.stringify(fake),frozen);
     const fatal=Encounter.exchange(z,finalArgs);A.equal(fatal.tactical.elapsed.value,'31000000');A.equal(z.table.combatants[id].status,'dead');
     A.equal(z.table.combatants[id].dyingRounds,null);A.equal(fatal.opponentEffect,'death after untreated Mortal wound');
     A.equal(fatal.aftermath.dangerCleared,false);A.equal(fatal.ended,false);A.equal(z.rngState,rolls);A.equal(z.world.minutes,minute);
     A.equal(z.player.stamina,stamina);A.deepEqual(z.table.combatants[id].wounds,wounds);
     const altered=structuredClone(z),row=altered.battle.tacticalActions.rows.at(-1);
     row.source.result.mortalTiming.beast.deadline.value='9999999';row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
     A.throws(()=>Encounter.sceneStatus(altered),/Unverified tactical action result/);
     console.log('P3 prospective actual Mortal clock PASS: '+JSON.stringify({onset:timeline.onset,deadline:timeline.deadline,first:first.tactical.elapsed,terminal:fatal.tactical.elapsed,noNewRNG:true,noFreeCareOrLoot:true,retryExact:true}));
    }}
   console.log('P3 actual paid '+(lethal?'lethal sword':'staff')+' contact '+(successful?'PASS':'MISS')+': '+JSON.stringify({attempts,check:out.playerCheck,effect:out.opponentEffect,elapsed:out.tactical.elapsed,assetRoot:weapon.assetRoot}));
  }
  A.ok(successful,'Actual paid equipped contact with a successful real check required');
  }
 }

 const initial=x.battle.tacticalOpening.source,enemyId=x.battle.enemyId;
 for(const intent of ['approach','yield_space']){
  const prior=Encounter.sceneStatus(x).tactical,plan=Agency.choose(x).plan,stock=x.player.stamina,enemyStock=x.table.combatants[enemyId].stamina,
   now=x.world.minutes,rng=x.rngState;
  C.event(x,'story','The player has a clear short lane and the observed wild individual can take a gentle step without contact.',{
   origin:Movement.WITNESS,actorId:initial.actorId,beastId:id,location:x.world.location,openingSeal:x.battle.tacticalOpening.seal,
   step:prior.movementSteps+1,elapsed:prior.elapsed,separation:prior.separation,
   playerLane:'One metre of visibly clear ground on the direct line away from or toward the beast.',
   beastLane:'Separate clear one metre lanes near the animal, away from any visible obstacle.',
   observedBeastLocomotionSupport:'The observed healthy animal has already taken ordinary short controlled steps on this firm ground.',
   clearSeparateOneMetreLanes:true,stableFooting:true,unassistedRestToRest:true});
  const args={intent,witnessIndex:x.log.length-1},frozen=JSON.stringify(x);
  A.throws(()=>Encounter.exchange(x,{...args,distance:5000}));A.equal(JSON.stringify(x),frozen);
  const blocked=structuredClone(x);blocked.log[args.witnessIndex].details.stableFooting=false;
  const snapshot=JSON.stringify(blocked);A.throws(()=>Encounter.exchange(blocked,args),/Current witnessed clear lanes/);A.equal(JSON.stringify(blocked),snapshot);
  const out=Encounter.exchange(x,args),delta=(intent==='approach'?-1000:1000)+(plan==='attack'?-1000:plan==='retreat'?1000:0);
  A.equal(out.tactical.separation.value,String(Number(prior.separation.value)+delta));
  A.equal(out.tactical.elapsed.value,String(Number(prior.elapsed.value)+4000000));
  A.equal(x.world.minutes,now);A.equal(x.rngState,rng);
  A.equal(x.player.stamina,stock-1);A.equal(x.table.combatants[enemyId].stamina,enemyStock-(plan==='hold'?0:1));
  A.deepEqual(x.table.combatants.player.wounds,[0,0,0]);A.deepEqual(x.table.combatants[enemyId].wounds,[0,0,0]);
  A.equal(out.noAttackOrDamage,true);
  const resolved=JSON.stringify(x);A.throws(()=>Encounter.exchange(x,args));A.equal(JSON.stringify(x),resolved);
  console.log('P3 original tactical movement PASS: '+JSON.stringify({intent,observedBeastDirection:out.beastDirection,separation:out.tactical.separation,elapsed:out.tactical.elapsed,stamina:x.player.stamina,noDiceOrWounds:true}));
 }
 const falseReceipt=structuredClone(x),mr=falseReceipt.battle.tacticalMovement.at(-1);
 mr.source.result.separation.value='1';mr.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(mr.source)).digest('hex');
 A.throws(()=>Encounter.sceneStatus(falseReceipt),/Unverified tactical movement geometry/);
 // The original independent behaviour record cannot be swapped between
 // committed movements; the retained opening assessment owns it.
 const falsePlan=structuredClone(x);falsePlan.battle.enemyBehavior.style='predatory';
 A.throws(()=>Encounter.sceneStatus(falsePlan),/Unverified original tactical opening assessment/);
 // Separate actual close-range wildlife fixture. Search a bounded
 // reproducible set of source-generated encounters to exercise the
 // specific midpoint crossing (not a caller-selected live outcome).
 let close=null,attempted=0;
 for(let seed=941012;seed<941268&&!close;seed++){
  const y=N.createIsolatedCandidate({seed,slug:'candidate_tactical_boundary',mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
  const start=y.world.minutes;E.exploreIsolatedCandidate(y);W.finalizeTime(y,start);U.sync(y,{source:'legacy'});attempted++;
  if(y.encounter.distanceMetres!==3||Physical.readPlayer(y).unresolvedCompatibility.length)continue;
  const animal=y.beasts[y.encounter.beastId];animal.sapience=1;
  animal.combatAssessment={...structuredClone(x.beasts[id].combatAssessment),beastId:animal.id,species:animal.species,
   evolutionStage:animal.evolutionStage,worldMinute:y.world.minutes,used:false};
  delete animal.combatAssessment.usedAtMinute;
  Provenance.begin(y,{beastId:animal.id});
  if(Agency.choose(y).plan==='attack')close=y;
 }
 A.ok(close,'Actual generated close-range approach scenario required');

 // Independent simultaneous and staggered contact: no manufactured
 // rolls or chosen enemy plans. Generated close-range cases exercise
 // a successful early injury, legitimate miss, and simultaneous hits.
 {
  const Actions=require('../rules/tactical-actions');
  let simultaneous=false,interrupted=false,laterContinued=false,injuredContinued=false,playerTerminal=false;
  for(let seed=941012;seed<941650&&!(simultaneous&&interrupted&&laterContinued&&injuredContinued&&playerTerminal);seed++){
   const z=N.createIsolatedCandidate({seed,slug:'candidate_timed_contact',mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
   const start=z.world.minutes;E.exploreIsolatedCandidate(z);W.finalizeTime(z,start);U.sync(z,{source:'legacy'});
   if(z.encounter?.distanceMetres!==2||Physical.readPlayer(z).unresolvedCompatibility.length)continue;
   const animal=z.beasts[z.encounter.beastId];animal.sapience=1;
   animal.combatAssessment={...structuredClone(x.beasts[id].combatAssessment),beastId:animal.id,species:animal.species,evolutionStage:animal.evolutionStage,worldMinute:z.world.minutes,used:false};delete animal.combatAssessment.usedAtMinute;
   const lethalFixture=playerTerminal?null:structuredClone(z);
   Provenance.begin(z,{beastId:animal.id});
   if(Agency.choose(z).plan!=='attack')continue;
   if(lethalFixture){
    const assessed=lethalFixture.beasts[animal.id].combatAssessment;
    assessed.behavior={...assessed.behavior,nonlethal:false,source:'Disposable independent individual assessment: a cautious but lethally defensive animal fights without a nonlethal restriction.'};
    Provenance.begin(lethalFixture,{beastId:animal.id});
   }
   for(const kind of ['simultaneous','staggered']){
    const q=structuredClone(z),o=q.battle.tacticalOpening.source,v=Encounter.sceneStatus(q).tactical;
    const limb=(region)=>({force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
     individualActionCalibration:'Supported short contact action for this observed standing individual.',contactSurfaceObservation:'Measured local reachable contact with the forward action limb.',
     noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:region,localCalibration:'Witnessed local low-energy contact response at the specific required action limb.',lightWoundReference:Q.make('impact-work','1000')}});
    const playerRegion='The player forward striking limb at the supported contact interface.',beastRegion='The beast forward striking limb at the supported contact interface.';
    C.event(q,'story','The two individuals have committed independent stationary contact actions at the witnessed relative timings and specific limb interfaces.',{
     origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:q.world.location,openingSeal:q.battle.tacticalOpening.seal,
     index:1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(q),
     currentBodyAndLaneObservation:'The actually present bodies have supported stationary stance and measured localized limb reach.',
     exitBoundaryObservation:'The original measured local exit remains beyond the stationary encounter.',
     restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
     playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','1000'),disengagementSeparation:Q.make('distance','5000'),
     playerAction:limb(beastRegion),beastAction:limb(playerRegion),
     contactSchedule:{playerContactAt:Q.make('elapsed',kind==='simultaneous'?'1000000':'2000000'),beastContactAt:Q.make('elapsed','1000000'),
      committedTimingObservation:'Both stationary body actions are independently committed before contact, with observed different action timings.',
      bothCommittedBeforeEitherContact:true,stationarySupportedContactInterfaces:true,noLaterMovementOrUnresolvedImpulse:true,
      ...(kind==='staggered'?{laterActionSupport:{actor:'player',requiredContactRegion:playerRegion,
       observedLocalLoadAndFunctionalInterruption:'A Light injury of the actual forward action limb at this calibrated work disrupts the already committed subsequent contact.',
       lightInjuryAtThisRegionInterruptsCurrentAction:true,minimumInterruptingWork:Q.make('impact-work','1000')}}:{})}});
    const args={intent:'strike',witnessIndex:q.log.length-1},before=q.player.stamina;
    if(kind==='simultaneous'&&!playerTerminal&&lethalFixture){
     const Mortal=require('../rules/tactical-mortal-time'),Request=require('../rules/tactical-request'),v=lethalFixture,
      o=v.battle.tacticalOpening.source,d=structuredClone(q.log[args.witnessIndex].details);
     d.openingSeal=v.battle.tacticalOpening.seal;d.conditionSeal=Actions.witnessCondition(v);delete d.contactSchedule;
     d.playerAction.targetTissue.lightWoundReference=Q.make('impact-work','20000');
     d.beastAction.targetTissue={...d.beastAction.targetTissue,lightWoundReference:Q.make('impact-work','100'),
      fieldInjuryCalibration:'The actual locally supported fatal contact on the present player anatomy has the candidate acute response.',
      actualLocalTissueResponseSupported:true,fatalRiskObservation:'Current candidate local vital structure may sustain a genuinely fatal injury from this delivered contact.',
      fatalRiskIndependentlySupported:true,mortalTimingCalibration:{kind:Mortal.MODEL,
       localPhysiologyObservation:'Disposable supported local player anatomy has a prospectively calibrated acute unarrested collapse response.',noAutomaticStabilisation:true}};
     d.difficultyContexts={opponent:{version:2,observation:'The actual stationary local target remains exposed during the independently committed incoming contact.',
      factors:[{axis:'target-exposure',level:'decisive-advantage',reason:'Actual localized geometry exposes the particular contact region despite the attempted guard.'}]}};
     C.event(v,'story','The independently acting animal commits an actual lethal contact at the currently supported guard interface.',d);
     const wounded=Encounter.exchange(v,{intent:'guard',witnessIndex:v.log.length-1});
     if(wounded.playerEffect==='Mortal wound'){
      A.equal(v.table.combatants.player.status,'dying');A.ok(v.battle);
      const current=Encounter.sceneStatus(v).tactical,inventory=structuredClone(v.player.inventory),rng=v.rngState,minute=v.world.minutes;
      C.event(v,'story','An external GM world observation resolves the genuinely untreated local fatal interval without any action from the dying player.',{
       origin:Mortal.WITNESS,actorId:o.actorId,beastId:o.beastId,location:v.world.location,openingSeal:v.battle.tacticalOpening.seal,
       index:current.actionPosition.steps+1,elapsed:current.elapsed,separation:current.separation,conditionSeal:Actions.witnessCondition(v),
       currentPatientObservation:'The player remains in the established grave physiological condition without any capacity to initiate another action.',
       currentLocalSafetyObservation:'The independently witnessed local interval has no additional contact or external rescue before the due event.',
       noFurtherContactMovementCareOrExternalIntervention:true,observationInterval:Q.make('elapsed','30000000')});
      const request={requestId:'candidate-terminal-player-01',expectedRevision:Request.revision(v),operation:'exchange',args:{intent:'aftermath_observe',witnessIndex:v.log.length-1}};
      const fatal=Request.run(v,request),frozen=JSON.stringify(v);A.deepEqual(Request.run(v,request),fatal);A.equal(JSON.stringify(v),frozen);
      A.equal(fatal.ended,true);A.equal(fatal.objective,'terminal-player');A.equal(fatal.elapsed.value,'31000000');
      A.equal(v.battle,null);A.equal(v.table.combatants.player.status,'dead');A.equal(v.rngState,rng);A.equal(v.world.minutes,minute);
      A.deepEqual(v.player.inventory,inventory);A.equal(fatal.aftermath.dangerCleared,false);
      A.equal(v.table.tacticalEncounterHistory.at(-1).source.outcome,'terminal-player');
      A.equal(Actions.clockCarry(v).value,'31000000');
      const tampered=structuredClone(v),archive=tampered.table.tacticalEncounterHistory.at(-1);archive.source.finalCondition.player.status='ok';archive.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(archive.source)).digest('hex');
      A.throws(()=>Actions.clockCarry(tampered),/Unverified tactical encounter clock history/);
      const denied=JSON.stringify(v);
      A.throws(()=>Request.run(v,{requestId:'candidate-after-death-01',expectedRevision:Request.revision(v),operation:'exchange',args:{intent:'strike'}}),/terminal player/);
      A.throws(()=>require('../rules').act(v,{system:'core',operation:'stoneSkip',params:{}}),/Unsupported mechanics version/);
      A.equal(JSON.stringify(v),denied);
      playerTerminal=true;console.log('P3 actual terminal player closure PASS: '+JSON.stringify({injury:wounded.playerEffect,endpoint:fatal.elapsed,objective:fatal.objective,noFurtherPlayerAction:true,clockCarry:Actions.clockCarry(v),retryExact:true}));
     }
    }
    if(kind==='simultaneous'&&!injuredContinued){
     const injured=structuredClone(q),d=injured.log[args.witnessIndex].details;
     d.playerAction.targetTissue.lightWoundReference=Q.make('impact-work','20000');
     d.beastAction.targetTissue={...d.beastAction.targetTissue,lightWoundReference:Q.make('impact-work','500'),
      fieldInjuryCalibration:'The independently assessed current local tissue response supports serious injury at the actual bounded contact.',
      actualLocalTissueResponseSupported:true};
     d.difficultyContexts={opponent:{version:2,observation:'The actual exposed local interface makes this particular bounded contact much easier.',
      factors:[{axis:'target-exposure',level:'major-advantage',reason:'The supported current target interface is visibly exposed during this committed attempt.'}]}};
     const first=Encounter.exchange(injured,args);
     if(first.playerEffect==='Serious wound'&&!first.aftermath&&Agency.choose(injured).plan==='hold'){
      const state=Encounter.sceneStatus(injured).tactical,prior=structuredClone(injured.log[args.witnessIndex].details);
      const p=injured.table.combatants.player,b=injured.table.combatants[injured.battle.enemyId];
      const wounds=[...p.wounds],foeWounds=[...b.wounds];
      delete prior.contactSchedule;delete prior.difficultyContexts;
      prior.beastAction.targetTissue={...limb(playerRegion).targetTissue,lightWoundReference:Q.make('impact-work','20000')};
      prior.index=2;prior.elapsed=state.elapsed;prior.separation=state.separation;prior.conditionSeal=Actions.witnessCondition(injured);
      prior.currentInjuredFunction={playerFunctionalObservation:'The current seriously wounded player remains conscious and can still use the particular supported short contact.',
       beastFunctionalObservation:'The still active opposing body retains its observed stationary local support.',
       playerWounds:wounds,beastWounds:foeWounds,currentLocalMotionAndContactSupported:true,noHealingOrRestoredFunctionAssumed:true};
      prior.standardScope={maxAdditionalActions:1,minSeparation:Q.make('distance','2000'),maxSeparation:Q.make('distance','3000'),
       observation:'This bounded observed contact and current wounded local function remain supported over the next short interval unless a new injury or circumstance occurs.',ordinaryContextRemainsApplicable:true};
      C.event(injured,'story','The injured but conscious player maintains the observed supported local contact stance with the opposing stationary body.',prior);
      const next={intent:'strike',witnessIndex:injured.log.length-1};
      const bad=structuredClone(injured);bad.log[next.witnessIndex].details.currentInjuredFunction.playerWounds=[0,0,0];
      const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,next),/unchanged wound-specific condition/);A.equal(JSON.stringify(bad),frozen);
      const result=Encounter.exchange(injured,next);
      A.equal(result.playerCheck.modifier,first.playerCheck.modifier-1);
      A.deepEqual(injured.table.combatants.player.wounds,wounds);
      const third=Encounter.exchange(injured,{intent:'guard'});
      A.equal(third.resolution,'standard');A.equal(third.tactical.elapsed.value,'12000000');
      A.deepEqual(injured.table.combatants.player.wounds,wounds);A.deepEqual(injured.table.combatants[injured.battle.enemyId].wounds,foeWounds);
      injuredContinued=true;
      console.log('P3 actual continuing wounded standard combat PASS: '+JSON.stringify({originalModifier:first.playerCheck.modifier,woundedModifier:result.playerCheck.modifier,wounds,thirdResolution:third.resolution,elapsed:third.tactical.elapsed,noHealing:true}));
     }
    }
    // Actual ordinary combat at the same independently committed close
    // geometry: serious injury, morale, Critical and later wound penalty.
    if(kind==='simultaneous'&&!q.battle.tacticalActions){
     const Injury=require('../rules/combat');
     const hard=(reason)=>({version:2,observation:'The actual current injury or shock substantially challenges the current ability of this individual to continue fighting.',factors:[{axis:'environmental-stress',level:'major-obstacle',reason}]});
     const easy={version:2,observation:'The actual observed contact surface is exposed within the supported stationary geometry.',factors:[{axis:'target-exposure',level:'major-advantage',reason:'The particular local target surface is visibly open to the independently committed contact.'}]};
     if(!simultaneous){
      for(const [reference,wound] of [['500','Serious wound'],['250','Critical wound']]){
       const v=structuredClone(q),d=v.log[args.witnessIndex].details;
       d.playerAction.targetTissue.lightWoundReference=Q.make('impact-work',reference);
       d.beastAction.targetTissue.lightWoundReference=Q.make('impact-work',reference);
       for(const k of ['playerAction','beastAction']){
        d[k].targetTissue.fieldInjuryCalibration='The actual vulnerable local tissue interface supports the broader calibrated force to injury response.';
        d[k].targetTissue.actualLocalTissueResponseSupported=true;
       }
       d.difficultyContexts={player:easy,opponent:easy,playerCritical:hard('The witnessed acute physical shock makes remaining conscious under this local trauma considerably harder.'),opponentCritical:hard('The witnessed acute physical shock makes remaining functional under this local trauma considerably harder.'),opponentMorale:hard('The actual local injury seriously undermines the current animal stability and confidence.')};
       const bad=structuredClone(v);delete bad.log[args.witnessIndex].details.playerAction.targetTissue.fieldInjuryCalibration;
       const unchanged=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/Higher contact injury/);A.equal(JSON.stringify(bad),unchanged);
       const out=Encounter.exchange(v,args);
       const row=v.battle.tacticalActions.rows[0].source.result;
       if(row.playerAction.check.success)A.equal(out.opponentEffect,wound);
       if(row.beastAction.check.success)A.equal(out.playerEffect,wound);
       if(out.playerEffect===wound)A.equal(v.table.combatants.player.wounds[reference==='500'?1:2],1);
       if(out.aftermath){
        A.equal(out.aftermath.dangerCleared,false);A.ok(v.battle);A.equal(Encounter.sceneStatus(v).tactical.mundaneActionAvailable,false);
        const stopped=JSON.stringify(v);A.throws(()=>Encounter.exchange(v,{intent:'guard'}),/Resolve actual incapacitation/);A.equal(JSON.stringify(v),stopped);
       }
       console.log('P3 actual broader field injury PASS: '+JSON.stringify({wound,playerEffect:out.playerEffect,opponentEffect:out.opponentEffect,aftermath:out.aftermath??null,playerPenalty:Injury.penalty(v.table.combatants.player),originalContactChecks:!!row.playerAction.check&&!!row.beastAction.check}));
       if(out.aftermath&&v.table.combatants.player.status==='ok'&&v.table.combatants[v.battle.enemyId].status==='fled'){
        const originalBeastId=v.battle.enemyId,After=require('../rules/tactical-aftermath'),initialRng=v.rngState,initialWounds=[...v.table.combatants.player.wounds],initialOpponent=[...v.table.combatants[v.battle.enemyId].wounds];
        let close,steps=0;
        for(;steps<4&&v.battle;steps++){
         const state=Encounter.sceneStatus(v).tactical.actionPosition,o=v.battle.tacticalOpening.source;
         C.event(v,'story','The seriously injured animal does not pursue during the witnessed clear short departure lane.',{
          origin:After.WITNESS,actorId:o.actorId,beastId:o.beastId,openingSeal:v.battle.tacticalOpening.seal,location:v.world.location,index:state.steps+1,
          elapsed:state.elapsed,separation:state.separation,conditionSeal:Actions.witnessCondition(v),
          currentPlayerFunctionObservation:'The actually injured but conscious player retains the specific supported short walking ability.',
          currentOpponentObservation:'The wounded animal is visibly not pursuing at the supported stationary reference during the interval.',
          clearDepartureLaneObservation:'The actual open supported departure lane extends beyond the local measured disengagement boundary.',
          actualCurrentConditionSupportsOneMetreStep:true,noPursuitDuringInterval:true,separateStationaryOpponentReference:true,noExternalMovementTreatmentOrLoot:true,
          disengagementSeparation:Q.make('distance','5000')});
         const args={intent:'aftermath_withdraw',witnessIndex:v.log.length-1};
         const fake=structuredClone(v);fake.log[args.witnessIndex].details.disengagementSeparation=Q.make('distance','2100');
         const frozen=JSON.stringify(fake);A.throws(()=>Encounter.exchange(fake,args),/Original local disengagement boundary changed/);A.equal(JSON.stringify(fake),frozen);
         close=Encounter.exchange(v,args);A.equal(v.rngState,initialRng);A.deepEqual(v.table.combatants.player.wounds,initialWounds);
        }
        A.equal(v.battle,null);A.equal(close.ended,true);A.equal(close.objective,'local-disengagement');
        A.equal(close.aftermath.dangerCleared,false);
        A.deepEqual(v.table.combatants[originalBeastId].wounds,initialOpponent);
        console.log('P3 actual wounded field departure PASS: '+JSON.stringify({steps,elapsed:close.elapsed,after:close.aftermath,noNewRoll:true,noHealing:true}));
       }

      }
     }
    }

    const fake=structuredClone(q);fake.log[args.witnessIndex].details.contactSchedule.beastContactAt=Q.make('elapsed','3000000');
    const fixed=JSON.stringify(fake);A.throws(()=>Encounter.exchange(fake,args));A.equal(JSON.stringify(fake),fixed);
    const out=Encounter.exchange(q,args),receipt=q.battle.tacticalActions.rows[0].source.result;
    A.equal(out.tactical.elapsed.value,'4000000');A.equal(q.player.stamina,before-1);
    if(kind==='simultaneous'){
     A.ok(receipt.playerAction.check&&receipt.beastAction.check);A.equal(receipt.interrupted,null);
     if(out.playerEffect==='Light wound'&&out.opponentEffect==='Light wound'&&!simultaneous){simultaneous=true;console.log('P3 simultaneous independent impacts PASS: '+JSON.stringify({sequence:out.eventSequence,noRetroactiveCancellation:true}));}
    }else if(out.interrupted){
     A.equal(receipt.playerAction.check,null);A.equal(out.playerEffect,'Light wound');A.equal(out.opponentEffect,'no effect');
     A.equal(receipt.transmitted.beast.value,'0');A.equal(out.interrupted.previouslyCommittedCostRetained,true);
     if(!interrupted){interrupted=true;console.log('P3 earlier injury interruption PASS: '+JSON.stringify({sequence:out.eventSequence,interrupted:out.interrupted}));}
    }else{
     A.ok(receipt.playerAction.check);A.equal(receipt.beastAction.check.success,false);
     if(!laterContinued){laterContinued=true;console.log('P3 missed early contact does not interrupt later action PASS: '+JSON.stringify({sequence:out.eventSequence}));}
    }
   }
  }
  A.ok(simultaneous&&interrupted&&laterContinued&&injuredContinued&&playerTerminal,'Actual simultaneous, interruption, miss, continued wounded combat and terminal player closure required');
 }
 const co=close.battle.tacticalOpening.source,cv=Encounter.sceneStatus(close).tactical;
 const eventDetails={origin:Movement.WITNESS,actorId:co.actorId,beastId:co.beastId,location:close.world.location,
  openingSeal:close.battle.tacticalOpening.seal,step:1,elapsed:cv.elapsed,separation:cv.separation,
  playerLane:'Visible clear ground supports the initial direct approach toward the animal.',
  beastLane:'The observed animal has a clear direct approach until the measured near-contact boundary.',
  observedBeastLocomotionSupport:'The healthy animal has been observed taking slow controlled steps in the same local terrain.',
  clearSeparateOneMetreLanes:true,stableFooting:true,unassistedRestToRest:true,
  nearContactBoundary:{separation:Q.make('distance','2000'),observedClearance:'Observed body extents and the clear lane permit approach to this marked separation without contact.',noContactAtBoundary:true}};
 C.event(close,'story','The close initial approach has a witnessed clearance boundary; beyond it actual reach and contact must be resolved.',eventDetails);
 const args={intent:'approach',witnessIndex:close.log.length-1},unwitnessed=structuredClone(close);
 delete unwitnessed.log[args.witnessIndex].details.nearContactBoundary;
 const untouched=JSON.stringify(unwitnessed);A.throws(()=>Encounter.exchange(unwitnessed,args),/witnessed near-contact boundary/);A.equal(JSON.stringify(unwitnessed),untouched);
 const pr=close.player.stamina,br=close.table.combatants[close.battle.enemyId].stamina,clock=close.world.minutes,random=close.rngState;
 const intercepted=Encounter.exchange(close,args),pending=intercepted.tactical.pendingContact;
 A.equal(intercepted.tactical.separation.value,'2000');A.equal(intercepted.tactical.elapsed.value,'2000000');
 A.equal(pending.remainingCommittedTime.value,'2000000');
 A.equal(pending.playerVelocity.speed.value,'500');A.equal(pending.beastVelocity.speed.value,'500');
 A.equal(pending.playerUncompletedDisplacement.value,'500');A.equal(pending.beastUncompletedDisplacement.value,'500');
 A.equal(pending.movementInterrupted,true);A.equal(pending.contactEstablished,false);
 A.equal(intercepted.tactical.movementOpportunityAvailable,false);
 A.equal(close.player.stamina,pr-1);A.equal(close.table.combatants[close.battle.enemyId].stamina,br-1);
 A.equal(close.world.minutes,clock);A.equal(close.rngState,random);
 A.deepEqual(close.table.combatants.player.wounds,[0,0,0]);A.deepEqual(close.table.combatants[close.battle.enemyId].wounds,[0,0,0]);
 const paused=JSON.stringify(close);A.throws(()=>Encounter.exchange(close,args),/Resolve the suspended/);A.equal(JSON.stringify(close),paused);
 const alteredVelocity=structuredClone(close),receipt=alteredVelocity.battle.tacticalMovement[0];
 receipt.source.result.pending.playerVelocity.speed.value='0';receipt.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(receipt.source)).digest('hex');
 A.throws(()=>Encounter.sceneStatus(alteredVelocity),/Unverified tactical movement geometry/);
 console.log('P3 actual near-contact interruption PASS: '+JSON.stringify({generatedEncounters:attempted,initialMetres:3,elapsed:intercepted.tactical.elapsed,separation:intercepted.tactical.separation,pending,noAdditionalRoll:true,noContactOrWound:true}));
 // Two controlled geometric observations on separate copies of the same
 // actually interrupted scenario; no chosen dice, no new actor or plan.
 for(const extent of ['500','250']){
  const y=structuredClone(close),v=Encounter.sceneStatus(y).tactical,parent=y.battle.tacticalMovement.at(-1);
  C.event(y,'story','The remaining lane and stationary body extents along the actual line of approach are directly observable.',{
   origin:Movement.RESUME,actorId:co.actorId,beastId:co.beastId,location:y.world.location,
   openingSeal:y.battle.tacticalOpening.seal,interruptedReceipt:parent.seal,elapsed:v.elapsed,separation:v.separation,
   bodyGeometryObservation:'Controlled fixture measures the forward surfaces along the same fixed facing line.',
   brakingAndFootingObservation:'Firm level clear footing supports the already committed gradual deceleration without any extra active power.',
   fixedFacingBodyExtents:true,remainingLaneUnobstructed:true,noActiveReinforcement:true,
   playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance',extent)});
  const resume={intent:'continue_motion',witnessIndex:y.log.length-1},frozen=JSON.stringify(y);
  A.throws(()=>Encounter.exchange(y,{...resume,contact:true}));A.equal(JSON.stringify(y),frozen);
  const collision=structuredClone(y);collision.log[resume.witnessIndex].details.beastForwardExtent=Q.make('distance','750');
  const c0=JSON.stringify(collision);A.throws(()=>Encounter.exchange(collision,resume),/Earlier physical collision/);A.equal(JSON.stringify(collision),c0);
  const noWitness=structuredClone(y);noWitness.log[resume.witnessIndex].details.remainingLaneUnobstructed=false;
  const nw=JSON.stringify(noWitness);A.throws(()=>Encounter.exchange(noWitness,resume),/remaining lane and body clearance/);A.equal(JSON.stringify(noWitness),nw);
  const rng=y.rngState,minute=y.world.minutes,ps=y.player.stamina,bs=y.table.combatants[y.battle.enemyId].stamina,round=y.battle.round;
  const out=Encounter.exchange(y,resume),end=out.tactical;
  A.equal(end.pendingContact,null);A.equal(end.elapsed.value,'4000000');A.equal(end.separation.value,'1000');
  A.equal(end.contactEstablished,extent==='500');A.equal(end.closeRange.surfaceClearance.value,extent==='500'?'0':'250');
  A.equal(end.closeRange.playerVelocity.speed.value,'0');A.equal(end.closeRange.beastVelocity.speed.value,'0');
  A.equal(y.rngState,rng);A.equal(y.world.minutes,minute);A.equal(y.battle.round,round);
  A.equal(y.player.stamina,ps);A.equal(y.table.combatants[y.battle.enemyId].stamina,bs);
  A.deepEqual(y.table.combatants.player.wounds,[0,0,0]);A.deepEqual(y.table.combatants[y.battle.enemyId].wounds,[0,0,0]);
  const done=JSON.stringify(y);A.throws(()=>Encounter.exchange(y,resume),/No unresolved interrupted motion/);A.equal(JSON.stringify(y),done);
  const forged=structuredClone(y),cr=forged.battle.tacticalContinuation;
  cr.source.result.contactEstablished=!cr.source.result.contactEstablished;
  cr.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(cr.source)).digest('hex');
  A.throws(()=>Encounter.sceneStatus(forged),/Unverified remaining movement geometry/);
  console.log('P3 actual residual deceleration PASS: '+JSON.stringify({extent,elapsed:end.elapsed,closeRange:end.closeRange,noNewRollOrStamina:true}));
 }

 // Same actual interrupted movement, now a controlled measured geometry
 // and effective-mass fixture in which contact is reached BEFORE rest.
 // These measurements are not universal beast anatomy or actual P2 max.
 {
  const y=structuredClone(close),v=Encounter.sceneStatus(y).tactical,parent=y.battle.tacticalMovement.at(-1);
  C.event(y,'story','The measured forward surfaces and the supported free collinear contact geometry establish an earlier collision.',{
   origin:Movement.RESUME,actorId:co.actorId,beastId:co.beastId,location:y.world.location,
   openingSeal:y.battle.tacticalOpening.seal,interruptedReceipt:parent.seal,elapsed:v.elapsed,separation:v.separation,
   bodyGeometryObservation:'Controlled fixture measures the forward body surfaces along the same fixed facing line.',
   brakingAndFootingObservation:'Firm level clear footing supports the original residual gradual deceleration up to contact.',
   fixedFacingBodyExtents:true,remainingLaneUnobstructed:true,noActiveReinforcement:true,
   playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),
   collisionSupport:{effectiveMassObservation:'Controlled calibration establishes the effective longitudinal inertial masses for this isolated contact, not species-wide masses.',
    freeCollinearInstantaneousContact:true,noExternalImpulseAtOnset:true,noActivePowerOrAdditionalWork:true,
    playerEffectiveMass:Q.make('mass','60000'),beastEffectiveMass:Q.make('mass','40000')}});
  const args={intent:'continue_motion',witnessIndex:y.log.length-1};
  for(const [change,reason] of [
   [d=>{delete d.collisionSupport},/witnessed effective mass/],
   [d=>{d.collisionSupport.beastEffectiveMass=Q.make('mass','0')},/supported effective mass/],
   [d=>{d.beastForwardExtent=Q.make('distance','1500')},/positive initial clearance/],
   [d=>{d.beastForwardExtent=Q.make('distance','751')},/fractional trajectory/],
   [d=>{d.collisionSupport.noExternalImpulseAtOnset=false},/witnessed effective mass/]
  ]){
   const bad=structuredClone(y);change(bad.log[args.witnessIndex].details);
   const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),reason);A.equal(JSON.stringify(bad),frozen);
  }
  const clock=y.world.minutes,rng=y.rngState,ps=y.player.stamina,bs=y.table.combatants[y.battle.enemyId].stamina;
  const out=Encounter.exchange(y,args),view=out.tactical,cr=view.closeRange,hit=cr.collision;
  A.equal(out.collisionPending,true);A.equal(view.elapsed.value,'3000000');
  A.equal(view.separation.value,'1250');A.equal(cr.surfaceClearance.value,'0');
  A.equal(view.contactEstablished,true);A.equal(cr.elapsed.value,'1000000');
  A.equal(cr.playerDisplacement.value,'375');A.equal(cr.beastDisplacement.value,'375');
  A.equal(cr.playerVelocity.speed.value,'250');A.equal(cr.beastVelocity.speed.value,'250');
  A.equal(hit.relativeClosingSpeed.value,'500');A.equal(hit.remainingCommittedTime.value,'1000000');
  A.equal(hit.playerUncompletedDisplacement.value,'125');A.equal(hit.beastUncompletedDisplacement.value,'125');
  A.deepEqual(hit.relativeKineticEnergyBounds,{lower:Q.make('impact-work','3000'),upper:Q.make('impact-work','3000')});
  A.equal(hit.impactTransmissionResolved,false);A.equal(hit.postContactMotionResolved,false);
  A.equal(y.world.minutes,clock);A.equal(y.rngState,rng);
  A.equal(y.player.stamina,ps);A.equal(y.table.combatants[y.battle.enemyId].stamina,bs);
  A.deepEqual(y.table.combatants.player.wounds,[0,0,0]);A.deepEqual(y.table.combatants[y.battle.enemyId].wounds,[0,0,0]);
  const done=JSON.stringify(y);A.throws(()=>Encounter.exchange(y,args),/No unresolved interrupted motion/);A.equal(JSON.stringify(y),done);
  A.throws(()=>Encounter.exchange(y,{intent:'approach',witnessIndex:args.witnessIndex}),/Close-range physical resolution/);A.equal(JSON.stringify(y),done);
  const forged=structuredClone(y),r=forged.battle.tacticalContinuation;
  r.source.result.collision.relativeKineticEnergyBounds.upper.value='1';
  r.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(r.source)).digest('hex');
  A.throws(()=>Encounter.sceneStatus(forged),/Unverified remaining movement geometry/);
  console.log('P3 actual earlier collision onset PASS: '+JSON.stringify({totalElapsed:view.elapsed,contactSeparation:view.separation,playerSpeed:cr.playerVelocity.speed,beastSpeed:cr.beastVelocity.speed,collision:hit,noAdditionalRollOrStamina:true}));
 
  // Controlled candidate contact calibrations; same actual collision
  // geometry, effective masses, original decisions and committed motion.
  // No universal real-world joule thresholds or species assumptions.
  const Impact=require('../rules/tactical-impact');
  for(const reference of ['20000','5000','1000']){
   const z=structuredClone(y),before=Encounter.sceneStatus(z).tactical;
   C.event(z,'story','The contact has a calibrated free collinear inelastic response, measured local tissue references and supported energy partition.',{
    origin:Impact.WITNESS,actorId:co.actorId,beastId:co.beastId,location:z.world.location,
    openingSeal:z.battle.tacticalOpening.seal,collisionReceipt:z.battle.tacticalContinuation.seal,
    elapsed:before.elapsed,separation:before.separation,
    couplingObservation:'Controlled fixture establishes immediate shared longitudinal motion without external impulse.',
    energyPartitionCalibration:'Controlled material-response calibration gives distinct measured local absorption in each party and residual dissipation outside these tissues.',
    perfectlyInelasticCollinear:true,noExternalImpulseOrWork:true,noEquipmentWardOrActiveReinforcement:true,
    absorbedEnergyPermille:{player:500,beast:250,other:250},
    playerTissue:{contactRegion:'Witnessed forward local contact surface of the player.',localCalibration:'Controlled candidate local response reference, specific to the observed contact configuration.',lightWoundReference:Q.make('impact-work',reference)},
    beastTissue:{contactRegion:'Witnessed forward local contact surface of the beast.',localCalibration:'Separate controlled candidate local response reference for this contact and animal.',lightWoundReference:Q.make('impact-work','10000')}});
   const params={intent:'resolve_contact',witnessIndex:z.log.length-1};
   for(const [change,reason] of [
    [d=>{d.absorbedEnergyPermille.other=900},/partition must conserve/],
    [d=>{delete d.playerTissue},/Typed local contact/],
    [d=>{d.playerTissue.lightWoundReference=Q.make('impact-work','1')},/Higher contact injury/],
    [d=>{d.noEquipmentWardOrActiveReinforcement=false},/calibrated contact coupling/]
   ]){
    const bad=structuredClone(z);change(bad.log[params.witnessIndex].details);
    const untouched=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,params),reason);A.equal(JSON.stringify(bad),untouched);
   }
   const old=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,{...params,damage:2}));A.equal(JSON.stringify(z),old);
   const sta=z.player.stamina,enemy=z.table.combatants[z.battle.enemyId].stamina,rng=z.rngState;
   const out=Encounter.exchange(z,params),result=z.battle.tacticalImpact.source.result;
   A.equal(out.tactical.elapsed.value,'3000000');A.equal(out.tactical.impact.sharedVelocity.speed.value,'50');
   A.equal(out.tactical.impact.sharedVelocity.direction,'toward-beast-side');
   A.deepEqual(result.transmitted,{player:Q.make('impact-work','1500'),beast:Q.make('impact-work','750'),other:Q.make('impact-work','750')});
   A.deepEqual(z.table.combatants.player.wounds,reference==='1000'?[1,0,0]:[0,0,0]);
   A.deepEqual(z.table.combatants[z.battle.enemyId].wounds,[0,0,0]);
   A.equal(out.playerEffect,reference==='1000'?'Light wound':reference==='5000'?'Strain':'no effect');
   A.equal(out.beastEffect,'no effect');A.equal(z.player.stamina,sta-(reference==='5000'?1:0));A.equal(z.table.combatants[z.battle.enemyId].stamina,enemy);
   A.equal(z.rngState,rng);A.equal(out.tactical.impact.postContactMotionResolved,false);
   const completed=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,params),/No unresolved collision impact/);A.equal(JSON.stringify(z),completed);
   const fake=structuredClone(z),row=fake.battle.tacticalImpact;row.source.result.transmitted.player.value='9999';
   row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');
   A.throws(()=>Encounter.sceneStatus(fake),/Contact energy or canonical injury/);
   console.log('P3 actual canonical collision consequence PASS: '+JSON.stringify({reference,transmitted:result.transmitted,sharedVelocity:result.sharedVelocity,playerEffect:out.playerEffect,beastEffect:out.beastEffect,wounds:z.table.combatants.player.wounds,noNewAttackRoll:true}));
   const supported=Encounter.sceneStatus(z).tactical;
   C.event(z,'story','Both bodies have witnessed passive braking support on the remaining clear local ground, with no further physical impact.',{
    origin:Impact.STOP_WITNESS,actorId:co.actorId,beastId:co.beastId,location:z.world.location,
    openingSeal:z.battle.tacticalOpening.seal,impactReceipt:z.battle.tacticalImpact.seal,
    elapsed:supported.elapsed,separation:supported.separation,initialSharedVelocity:supported.impact.sharedVelocity,
    groundResistanceCalibration:'Controlled local footing response supports equal longitudinal deceleration of both actual bodies.',
    playerCurrentSupport:'The actual current player condition, including any recorded strain or Light wound, permits this witnessed passive braking.',
    beastCurrentSupport:'The actual current animal condition permits the same passive braking without a further contact effect.',
    unobstructedCommonLongitudinalPath:true,sameFacingAndSurfaceClearance:true,noNewContactImpactOrLocalInjuryLoad:true,
    noActiveWorkGripOrForcedRestraint:true,passiveConstantDeceleration:true,
    supportedDeceleration:Q.make('acceleration','50'),witnessedGroundDissipation:Q.make('impact-work','125')});
   const stop={intent:'settle_contact_motion',witnessIndex:z.log.length-1};
   for(const [change,reason] of [
    [d=>{d.supportedDeceleration=Q.make('acceleration','100')},/Unsupported exact residual/],
    [d=>{d.witnessedGroundDissipation=Q.make('impact-work','124')},/Ground dissipation must account/],
    [d=>{d.noActiveWorkGripOrForcedRestraint=false},/Actual post-impact local braking/],
    [d=>{d.impactReceipt='f'.repeat(64)},/Actual post-impact local braking/]
   ]){
    const bad=structuredClone(z);change(bad.log[stop.witnessIndex].details);
    const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,stop),reason);A.equal(JSON.stringify(bad),frozen);
   }
   const body=structuredClone(z.table.combatants),clock=z.world.minutes,round=z.battle.round;
   const halted=Encounter.exchange(z,stop),h=halted.tactical;
   A.equal(h.elapsed.value,'4000000');A.equal(h.separation.value,'1250');
   A.equal(h.impact.postContactMotionResolved,true);A.equal(h.impact.sharedVelocity.speed.value,'0');
   A.equal(h.impact.postMotion.commonDisplacement.value,'25');
   A.equal(h.impact.postMotion.externalDissipation.value,'125');
   A.equal(h.impact.postMotion.remainingCommittedTime.value,'0');
   A.equal(h.contactEstablished,true);A.equal(h.movementOpportunityAvailable,false);
   A.deepEqual(z.table.combatants,body);A.equal(z.rngState,rng);A.equal(z.world.minutes,clock);A.equal(z.battle.round,round);
   const stopped=JSON.stringify(z);A.throws(()=>Encounter.exchange(z,stop),/No unresolved post-impact/);A.equal(JSON.stringify(z),stopped);
   const wrong=structuredClone(z),sr=wrong.battle.tacticalPostImpact;
   sr.source.result.commonDisplacement.value='0';sr.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(sr.source)).digest('hex');
   A.throws(()=>Encounter.sceneStatus(wrong),/Unverified post-impact braking geometry/);
   console.log('P3 actual post-impact passive braking PASS: '+JSON.stringify({reference,elapsed:h.elapsed,postMotion:h.impact.postMotion,playerEffect:h.impact.playerEffect,noAddedRollOrCost:true}));
   if(reference==='20000'){
    const Actions=require('../rules/tactical-actions'),exercise=structuredClone(z),newWitness=(state,exit='2000')=>{
     const v=Encounter.sceneStatus(state).tactical,initial=state.battle.tacticalOpening.source;
     const contactProfile=(target)=>({force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
      individualActionCalibration:'Controlled measured short unarmed limb action with conservative supported force and stroke.',
      contactSurfaceObservation:'Observed local contact configuration with no unsupported centre displacement.',
      noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
      targetTissue:{contactRegion:'Different observed local limb-contact region, not a whole body threshold.',localCalibration:'Controlled candidate local target response for this exact short contact action.',lightWoundReference:Q.make('impact-work',target)}});
     C.event(state,'story','The observed resting bodies have independently supported short contact actions, clear lanes and a measured local separation boundary.',{
      origin:Actions.WITNESS,actorId:initial.actorId,beastId:initial.beastId,location:state.world.location,
      openingSeal:state.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,
      conditionSeal:Actions.witnessCondition(state),currentBodyAndLaneObservation:'Current recorded conditions permit the bounded local limb actions and unobstructed stepping.',
      exitBoundaryObservation:'The measured local separation boundary permits disengaging if no independent pursuit is committed.',
      restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,noArmourWardWeaponOrActivePower:true,
      playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),disengagementSeparation:Q.make('distance',exit),
      playerAction:contactProfile('2000'),beastAction:contactProfile('20000')});
     return state.log.length-1;
    };
    // Real strike/guard/withdraw branches from the SAME verified collision.
    for(const intent of ['strike','guard']){
     const test=structuredClone(exercise),params={intent,witnessIndex:newWitness(test)},prior=test.player.stamina,minute=test.world.minutes;
     const bad=structuredClone(test);bad.log[params.witnessIndex].details.playerAction.force=Q.make('force','101');
     const oldBad=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,params),/mundane contact calibration/);A.equal(JSON.stringify(bad),oldBad);
     const badArgs=JSON.stringify(test);A.throws(()=>Encounter.exchange(test,{...params,roll:20}));A.equal(JSON.stringify(test),badArgs);
     const out=Encounter.exchange(test,params);
     A.equal(out.tactical.elapsed.value,'8000000');A.equal(test.world.minutes,minute);A.equal(test.player.stamina,prior-1);
     A.equal(test.battle.tacticalActions.rows.length,1);A.equal(out.ended,false);
     if(intent==='strike')A.ok(out.playerCheck||test.battle.tacticalActions.rows[0].source.result.playerAction.reachable===false);
     else A.equal(out.playerCheck,null);
     const fake=structuredClone(test),ar=fake.battle.tacticalActions.rows[0];ar.source.result.position.separation.value='1';
     ar.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(ar.source)).digest('hex');
     A.throws(()=>Encounter.sceneStatus(fake),/Unverified tactical action result/);
     console.log('P3 actual bounded mundane combat action PASS: '+JSON.stringify({intent,check:out.playerCheck,enemyAction:out.enemyAction,playerEffect:out.playerEffect,opponentEffect:out.opponentEffect,elapsed:out.tactical.elapsed}));
    }
    // Genuine withdrawal with independently committed pursuit/hold/
    // retreat, no arbitrary end flag or volunteered chosen enemy plan.
    const retreat=structuredClone(exercise);let result,attempts=0;
    for(;attempts<12&&retreat.battle;attempts++){
     const idx=newWitness(retreat);
     const Request=require('../rules/tactical-request'),request={requestId:'actual-withdrawal-'+attempts,expectedRevision:Request.revision(retreat),operation:'exchange',args:{intent:'withdraw',witnessIndex:idx}};
     result=Request.run(retreat,request);
     if(!retreat.battle){const before=JSON.stringify(retreat);A.deepEqual(Request.run(retreat,request),result);A.equal(JSON.stringify(retreat),before);console.log('P3 exact request retry after actual closure PASS');}
    }
    A.equal(retreat.battle,null);A.equal(result.objective,'local-disengagement');
    A.equal(retreat.table.tacticalEncounterHistory.length,1);
    A.deepEqual(Actions.clockCarry(retreat),result.remainingSubMinute);
    A.equal(Number(result.elapsed.value),result.worldMinutes*60000000+Number(result.remainingSubMinute.value));
    A.equal(retreat.world.minutes,exercise.world.minutes+result.worldMinutes);
    A.deepEqual(retreat.table.combatants.player.wounds,[0,0,0]);
    const invalid=structuredClone(retreat);invalid.table.tacticalClockCarry=Q.make('elapsed','0');
    A.throws(()=>Actions.clockCarry(invalid),/Unverified shared world clock remainder/);
    A.deepEqual(Actions.clockSplit(Q.make('elapsed','59000000'),Q.make('elapsed','4000000')),{minutes:1,remainder:Q.make('elapsed','3000000')});
    console.log('P3 actual tactical disengagement PASS: '+JSON.stringify({attempts,elapsed:result.elapsed,worldMinutes:result.worldMinutes,carry:result.remainingSubMinute,noFuturePursuitGuarantee:true}));
    // A second actual encounter begins on the same campaign clone after
    // the first committed closure; its original clock carry is retained.
    // No simulated assignment of a prior duration.
    const long=structuredClone(retreat),start=long.world.minutes;
    A.equal(E.exploreIsolatedCandidate(long).ok,true);W.finalizeTime(long,start);U.sync(long,{source:'legacy'});
    const animal=long.beasts[long.encounter.beastId];animal.sapience=1;
    animal.combatAssessment={...structuredClone(y.beasts[co.beastId].combatAssessment),beastId:animal.id,species:animal.species,evolutionStage:animal.evolutionStage,worldMinute:long.world.minutes,used:false};
    delete animal.combatAssessment.usedAtMinute;
    animal.combatAssessment.stats.stamina=60;
    Provenance.begin(long,{beastId:animal.id});
    const entry=long.world.minutes;
    // Hold on a sufficiently separated local lane; use actual independent
    // movement only while the current range permits it (never choose plan).
    let count=0;
    for(;count<14;count++){
     const v=Encounter.sceneStatus(long).tactical;
     if(Number(v.separation.value)<=3000)break;
     const o=long.battle.tacticalOpening.source;
     C.event(long,'story','The actual local terrain supports a clear bounded movement and continued stationary observation.',{
      origin:Movement.WITNESS,actorId:o.actorId,beastId:o.beastId,location:long.world.location,openingSeal:long.battle.tacticalOpening.seal,
      step:v.movementSteps+1,elapsed:v.elapsed,separation:v.separation,playerLane:'Clear direct lane, separate from the animal and any obstacles.',
      beastLane:'Observed clear supported short movement lane around the animal.',
      observedBeastLocomotionSupport:'The animal has independently demonstrated the supported gentle short step.',
      clearSeparateOneMetreLanes:true,stableFooting:true,unassistedRestToRest:true});
     Encounter.exchange(long,{intent:'hold',witnessIndex:long.log.length-1});
    }
    let next,withdrawals=0;
    for(;withdrawals<12&&long.battle;withdrawals++){
     const v=Encounter.sceneStatus(long).tactical,exit=String(Math.max(2000,Number(v.separation.value)+1000));
     next=Encounter.exchange(long,{intent:'withdraw',witnessIndex:newWitness(long,exit)});
    }
    A.equal(long.battle,null);
    A.equal(long.table.tacticalEncounterHistory.length,2);
    A.equal(long.world.minutes,entry+next.worldMinutes);
    A.equal(Number(result.remainingSubMinute.value)+Number(next.elapsed.value),next.worldMinutes*60000000+Number(next.remainingSubMinute.value));
    A.deepEqual(Actions.clockCarry(long),next.remainingSubMinute);
    console.log('P3 actual multi-encounter clock conservation PASS: '+JSON.stringify({count,withdrawals,elapsed:next.elapsed,priorCarry:result.remainingSubMinute,worldMinutes:next.worldMinutes,carry:next.remainingSubMinute}));
   }
  }
 }
}


// P3 voluntary public sporting encounters use the original notice and
// independently generated people. Controlled measured geometry only;
// actual consent, decisions, checks and canonical body costs remain real.
{
 const Arena=require('../rules/tactical-arena'),Encounter=require('../rules/encounter'),Pub=require('../rules/public-competitions'),
  Realm=require('../world/simulation'),People=require('../world/emergent-people'),Atlas=require('../world/atlas'),
  Q=require('../rules/typed-quantity'),Clock=require('../rules/tactical-actions');
 const fresh=(kind,seed,original=null)=>{
  const x=original?structuredClone(original):N.createIsolatedCandidate({seed,slug:'candidate_local_sport_'+kind,mode:'guided',age:18,path:'undecided',startLocation:'crossing'}).state;
  if(original){
   if(x.player.stamina<8)U.sleep(x,{hours:8});
   const tod=x.world.minutes%1440;
   if(tod<480||tod>900){const start=x.world.minutes;E.advance(x,(600-tod+1440)%1440);W.finalizeTime(x,start);U.sync(x,{source:'legacy'});}
   A.ok(x.world.location==='crossing'&&x.world.minutes%1440>=480&&x.world.minutes%1440<=900&&x.player.stamina>=8);
  }
  const localDay=Math.floor(x.world.minutes/1440),w=Realm.ensure(x),people=People.ensure(w),region=Atlas.regions.find(r=>People.siteFor(r.id)==='crossing');
  const eco=w.ecosystems[region.id],polity=w.countries[region.polity];
  Object.assign(eco,{quality:75,pressure:15,water:75,forage:80});Object.assign(polity,{prosperity:75,stability:78});
  const demand=People.sourceDemand(w,region),eventId='practice_'+kind,scheduled=x.world.minutes+25;
  if(kind==='disarm'){
   const Gear=require('../rules/equipment'),item='arena_staff',id='arena_staff_contact',offerId='arena_staff_quote',minute=x.world.minutes;
   const action={id,kind:'mundane',item,attribute:'str',damage:4,offM:0,attackBonus:0,canNonlethal:true,worldMinute:minute,source:'Witnessed local wooden blunt training staff and supported handling appraisal.'};
   x.table.merchantOffers??={};x.table.merchantOffers[offerId]={id:offerId,publiclyKnown:true,seller:'Local training woodworker',source:'Witnessed original finite quote for one available blunt training staff.',location:x.world.location,worldMinute:minute,expiresAtMinute:minute+60,priceScales:1,stock:1,item,action};
   Gear.purchase(x,{offerId});Gear.equip(x,{item});W.finalizeTime(x,minute);U.sync(x,{source:'legacy'});
  }
  const policy={kind,laneMillimetres:4000,maxExchanges:8,targetPoints:kind==='points'?2:1,holdDurationMicroseconds:kind==='pin'?8000000:0,boundaryRule:'whole-support-crosses-line',
   simultaneousTie:'draw',unarmedOnly:kind!=='disarm',voluntarySurrender:true,prohibitedStrikeRule:'disqualify-if-intercepted-before-contact'};
  Pub.announce(x,{eventId,title:'Local supported sporting contest',description:kind==='disarm'?'A voluntary local disarm contest using one actual blunt training staff on a measured safe lane.':'A voluntary unarmed local contest on a measured safe lane.',
   criteria:'The published physical objective determines the local result.',eligibility:'Present willing adults with current supported physical condition.',
   judging:'A witnessed local referee applies the announced objective and safety rule.',appeals:'Disputed geometry requires a witnessed local review.',
   prizeTerms:'No formal prize or ranking.',season:'Local practice',eventDay:E.day(x),startsAtMinuteOfDay:scheduled%1440,physicalContest:policy});
  Pub.interest(x,{eventId});
  const candidates=[];
  for(let i=0;i<12;i++){
   const p=People._debug.make(w,people,localDay,demand);p.shift=People.shift(p,localDay,w);
   if(p.mechanicalFoundation.congenitalPhenotype.loci.some(l=>l.expression==='expressed'))continue;
   const contact=p.name+' is an uninjured, unarmed, unarmoured adult here at crossing, personally witnessed.';
   x.chatRuntime.scene=contact;
   const notice=Pub.interest(x,{eventId,npcId:p.actorId});if(!notice.interested)continue;
   const linked=U.linkWitnessedHuman(x,{npcId:p.actorId,witness:contact});if(linked.created&&x.table.combatants[linked.id].stamina>=4)candidates.push(p.actorId);
  }
  A.ok(candidates.length>0);
  const old=x.world.minutes;E.advance(x,scheduled-old);W.finalizeTime(x,old);U.sync(x,{source:'legacy'});
  return {x,eventId,candidates};
 };
 const admit=(x,eventId,npcId,kind)=>{
  const w=Realm.peek(x),p=w.emergentPeople.people[npcId.slice(9)],row=x.table.competitionNotices['public_competition_'+eventId],
   center=kind==='ring-out'?3900:2300,geometry={unit:'mm',playerCentre:center-500,opponentCentre:center,
    playerBodyExtent:250,opponentBodyExtent:250,playerSupportHalfWidth:100,opponentSupportHalfWidth:100};
  C.event(x,'story','A local measured practice lane and its informed independent participants are witnessed at the original scheduled contest.',{
   origin:Arena.ENTRY,eventId,noticeHash:row.sourceHash,actorId:npcId,presenceHash:p.shift.hash,location:x.world.location,
   localReferee:'A witnessed volunteer referee applies the published local rules, not formal institutional authority.',
   measuredLaneAndSafeRunout:'The marked four-metre lane has safe level runout beyond both boundary lines.',
   bothInformedOfOriginalRules:true,voluntaryEntryAndSurrender:true,unarmedUnarmouredNoActivePower:kind!=='disarm',geometry,
   ...(kind==='disarm'?{onePaidBluntTrainingWeaponOnly:true,opponentUnarmedUnarmouredNoActivePower:true,playerUnarmouredNoActivePower:true,originalEquippedWeapon:Clock.weaponSource(x)}:{})});
  const args={eventId,npcId,witnessIndex:x.log.length-1};
  const old=JSON.stringify(x);A.throws(()=>Encounter.begin(x,{...args,consent:true}));A.equal(JSON.stringify(x),old);
  return Encounter.begin(x,args);
 };
 const witness=(x,kind)=>{
  const v=Encounter.sceneStatus(x),f=x.battle;
  C.event(x,'story','The referee witnesses the current measured positions and supported controlled contact conditions along the safe lane.',{
   origin:Arena.WITNESS,entrySeal:f.entrySeal,round:f.round,actorId:f.actorId,location:x.world.location,position:v.position,
   conditionSeal:Arena.witnessCondition(x),localRefereeObservation:'The local volunteer referee observes the marked support boundaries and both committed actions.',
   currentSupportObservation:'Both actually present individuals have supported unassisted short steps and controlled local contact.',
   safeRunoutAndNoObstacles:true,unarmedNoReinforcement:kind!=='disarm',oneTrainingWeaponNoReinforcement:kind==='disarm',controlledContactNoOtherEffect:true,
   contactCalibration:{originalLocalMaterialSupport:'Controlled local candidate fixture supports this precise low-impact sporting interface.',
    groundAndBodySupport:'Firm level ground and witnessed supported following and braking throughout controlled contact.',
    playerForce:Q.make('force','100'),opponentForce:Q.make('force','60'),playerResistance:Q.make('force','40'),opponentResistance:Q.make('force','40'),
    playerEffectiveMass:Q.make('mass','50000'),opponentEffectiveMass:Q.make('mass','50000'),
    supportedFollowThroughAndBraking:true,tissueTransferPermille:0,gentleContactWork:Q.make('impact-work','10'),
    playerTissue:{contactRegion:'Observed supported local sporting contact surface.',localCalibration:'Controlled local response specific to the measured contact interface.',lightWoundReference:Q.make('impact-work','20000')},
    opponentTissue:{contactRegion:'Observed supported opponent sporting contact surface.',localCalibration:'Controlled local response specific to this contact and individual.',lightWoundReference:Q.make('impact-work','20000')}},
   ...(kind==='disarm'?{disarmCalibration:{originalEquippedWeapon:Clock.weaponSource(x),gripAndMaterialObservation:'Observed original blunt staff and the actual supported retained and removal forces.',clearLandingAndRefereeObservation:'The local referee observes a free supported landing surface and no possible uncontrolled contact.',noBladeOrJointInjury:true,safeUnoccupiedLanding:true,noTransferToOpponent:true,gentleLocalWork:Q.make('impact-work','10'),playerRetention:Q.make('force','20'),opponentRemovalForce:Q.make('force','100'),playerTissue:{contactRegion:'Observed supported safe hand contact.',localCalibration:'Actual controlled local hand-contact response for the action.',lightWoundReference:Q.make('impact-work','20000')},opponentTissue:{contactRegion:'Observed supported safe opponent hand contact.',localCalibration:'Actual controlled local hand-contact response for the action.',lightWoundReference:Q.make('impact-work','20000')}}}:{}),
   ...(kind==='pin'?{pinCalibration:{gripAndLeverageObservation:'The measured local grip support and actual leverage allow controlled non-injurious restraint.',
    safeGroundAndReleaseObservation:'The referee can observe the continuous hold and release both willing participants at the exact objective.',
    onlySupportedControlledContact:true,noChokeOrJointInjury:true,refereeCanReleaseAtPin:true,
    gentleLocalWork:Q.make('impact-work','10'),playerHoldForce:Q.make('force','100'),opponentHoldForce:Q.make('force','20'),
    playerHoldResistance:Q.make('force','40'),opponentHoldResistance:Q.make('force','40'),
    playerEscapeForce:Q.make('force','100'),opponentEscapeForce:Q.make('force','20'),
    playerTissue:{contactRegion:'Observed safe local grip contact surface.',localCalibration:'Controlled safe local response for this exact supported grip.',lightWoundReference:Q.make('impact-work','20000')},
    opponentTissue:{contactRegion:'Observed safe opponent grip contact surface.',localCalibration:'Measured controlled local grip response for this contact.',lightWoundReference:Q.make('impact-work','20000')}}}:{})});
  return x.log.length-1;
 };
 let actualPin=false,pinTimeout=false;
 for(const [kind,seed] of [['first-touch',784321],['points',784322],['ring-out',784323],...Array.from({length:8},(_,i)=>['pin',784324+i])]){
  if(kind==='pin'&&actualPin&&pinTimeout)break;
  const {x,eventId,candidates}=fresh(kind,seed);
  let admitted=false;
  for(const id of candidates){
   const out=admit(x,eventId,id,kind);
   if(out.accepted){admitted=true;break;}
   const duplicate=JSON.stringify(x);
   A.throws(()=>Encounter.begin(x,{eventId,npcId:id,witnessIndex:x.log.length-1}));
   A.equal(JSON.stringify(x),duplicate);
  }
  A.ok(admitted,'At least one actual independently accepted local entrant required');
  const surrender=structuredClone(x),out=Encounter.exchange(surrender,{intent:'surrender',witnessIndex:witness(surrender,kind)});
  A.equal(out.ended,true);A.equal(out.outcome.kind,'surrender');A.equal(surrender.battle,null);
  const foul=structuredClone(x),fi=witness(foul,kind),beforeFoul=JSON.stringify(foul);
  A.throws(()=>Encounter.exchange(foul,{intent:'strike',witnessIndex:fi}),/Prohibited action requires real/);A.equal(JSON.stringify(foul),beforeFoul);
  foul.log[fi].details.refereeInterception={interventionObservation:'The local referee is positioned to stop both committed starts before any prohibited physical contact can occur.',allCommittedContactInterrupted:true,
   interceptionTime:Q.make('elapsed','500000'),earliestContactTime:Q.make('elapsed','1000000')};
  const foulResult=Encounter.exchange(foul,{intent:'strike',witnessIndex:fi});
  A.equal(foulResult.outcome.kind,'foul-disqualification');A.equal(foulResult.outcome.winner,'opponent');A.equal(foulResult.position.elapsed.value,'500000');
  A.deepEqual(foul.table.combatants.player.wounds,[0,0,0]);A.equal(foul.battle,null);
  A.equal(Pub.status(foul,{eventId}).events[0].localPhysicalResults[0].outcome.kind,'foul-disqualification');
  const originalRank=structuredClone(x.player.rankings),initialWounds=structuredClone(x.table.combatants.player.wounds);
  let last,steps=0,shoveTravel=0;
  for(;steps<8&&x.battle;steps++){
   const view=Encounter.sceneStatus(x),hold=view.position.hold,
    intent=kind==='pin'?(hold?.holder==='player'?'maintain':hold?.holder==='opponent'?'escape':view.position.opponentCentre-view.position.playerCentre>500?'advance':'grapple'):kind==='ring-out'?'shove':'touch';
   const idx=witness(x,kind),args={intent,witnessIndex:idx},before=JSON.stringify(x);
   A.throws(()=>Encounter.exchange(x,{...args,score:9}));A.equal(JSON.stringify(x),before);
   last=Encounter.exchange(x,args);shoveTravel+=Number(last.shove?.displacement.value??0);
   A.deepEqual(x.table.combatants.player.wounds,initialWounds);
   if(x.battle){
    const bad=structuredClone(x),r=bad.battle.rows.at(-1);
    r.source.result.position.playerPoints=99;r.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(r.source)).digest('hex');
    A.throws(()=>Encounter.sceneStatus(bad),/Unverified local arena geometry/);
   }
  }
  A.equal(x.battle,null);if(kind!=='pin')A.equal(last.outcome.kind,kind);A.deepEqual(x.player.rankings,originalRank);
  if(kind==='ring-out')A.ok(shoveTravel>0,'Actual force-caused displacement required');
  if(kind==='pin'){
   if(last.outcome.kind==='pin'){
    A.equal(last.position.hold.heldDuration.value,'8000000');A.equal(last.outcome.winner,'player');
    A.equal(last.holdEvent.feasibility,'escape-physically-unsupported');actualPin=true;
   }else{A.ok(['time-limit','surrender','boundary-exit'].includes(last.outcome.kind));if(last.outcome.kind==='time-limit')pinTimeout=true;}
  }
  A.deepEqual(Pub.status(x,{eventId}).events[0].localPhysicalResults[0].outcome,last.outcome);
  // Even a fully resealed final result must agree with original checks,
  // committed movement and the announced physical objective after closure.
  const altered=structuredClone(x),closure=altered.table.tacticalEncounterHistory.at(-1),final=closure.source.battle.rows.at(-1),seal=y=>require('node:crypto').createHash('sha256').update(JSON.stringify(y)).digest('hex');
  final.source.result.outcome={...final.source.result.outcome,winner:final.source.result.outcome.winner==='player'?'opponent':'player'};
  closure.source.outcome=structuredClone(final.source.result.outcome);final.seal=seal(final.source);closure.seal=seal(closure.source);
  A.throws(()=>Clock.clockCarry(altered),/Unverified archived arena mechanical outcome/);
  A.deepEqual(Clock.clockCarry(x),last.remainingSubMinute);
  A.deepEqual(Clock.clockCarry(x),last.remainingSubMinute);
  console.log('P3 actual voluntary local arena PASS: '+JSON.stringify({kind,steps,outcome:last.outcome,position:last.position,shoveTravel,noOfficialRankOrPrize:true,noNewWounds:true,voluntarySurrenderVerified:true,foulInterceptionVerified:true}));
 }
 A.ok(actualPin,'At least one genuine successful pin from independent seeded trials');A.ok(pinTimeout,'A failed to establish or maintain hold contest must not award a pin');
 {
  const Disarm=require('../rules/tactical-disarm'),Gear=require('../rules/equipment');let actual=false;
  for(let seed=784321;seed<784329&&!actual;seed++){
   const {x,eventId,candidates}=fresh('disarm',seed);let admitted=false;
   for(const id of candidates){if(admit(x,eventId,id,'disarm').accepted){admitted=true;break;}}
   if(!admitted)continue;
   const entry=x.battle.entrySeal,root=Clock.weaponSource(x).assetRoot,ordinary=structuredClone(x);let out;
   // Strong actual retention makes an attempted removal physically
   // unsupported, without granting an automatic win or free roll.
   const wi=witness(ordinary,'disarm');ordinary.log[wi].details.disarmCalibration.playerRetention=Q.make('force','100');ordinary.log[wi].details.disarmCalibration.opponentRemovalForce=Q.make('force','20');
   const weaker=Encounter.exchange(ordinary,{intent:'retain',witnessIndex:wi});
   if(weaker.observedOpponentAction==='disarm')A.equal(weaker.disarmEvent.feasibility,'removal-physically-unsupported');
   for(let i=0;i<8&&x.battle;i++){
    const v=Encounter.sceneStatus(x),intent=v.position.opponentCentre-v.position.playerCentre>500?'advance':'retain',idx=witness(x,'disarm'),pre=structuredClone(x);
    out=Encounter.exchange(x,{intent,witnessIndex:idx});
    if(out.outcome?.kind==='disarm'){
     const weak=structuredClone(pre);weak.log[idx].details.disarmCalibration.playerRetention=Q.make('force','100');weak.log[idx].details.disarmCalibration.opponentRemovalForce=Q.make('force','20');
     const weakOut=Encounter.exchange(weak,{intent,witnessIndex:idx});A.equal(weakOut.observedOpponentAction,'disarm');A.equal(weakOut.disarmEvent.feasibility,'removal-physically-unsupported');A.equal(weakOut.droppedWeapon,null);A.equal(weak.player.inventory.arena_staff,1);
     const comparable=structuredClone(pre);comparable.log[idx].details.disarmCalibration.playerRetention=Q.make('force','40');comparable.log[idx].details.disarmCalibration.opponentRemovalForce=Q.make('force','60');
     const contestOut=Encounter.exchange(comparable,{intent,witnessIndex:idx});A.equal(contestOut.disarmEvent.feasibility,'contested');
     const originalCheck=(comparable.battle?.rows??comparable.table.tacticalEncounterHistory.at(-1).source.battle.rows).at(-1).source.result.opponentCheck;
     A.ok(originalCheck&&typeof originalCheck.success==='boolean');A.equal(!!contestOut.droppedWeapon,originalCheck.success);
     console.log('P3 actual same-interface ordinary and strong force-gap PASS: '+JSON.stringify({weak:weakOut.disarmEvent,strong:out.disarmEvent,comparableCheck:originalCheck.degree,realItemConserved:true}));
    }
   }
   if(out?.outcome?.kind!=='disarm')continue;
   A.equal(out.disarmEvent.feasibility,'removal-force-dominates');A.equal(out.droppedWeapon.assetRoot,root);
   A.equal(x.player.inventory.arena_staff,0);A.equal(x.player.equippedWeapon,undefined);A.equal(Disarm.outstanding(x).length,1);
   const fake=structuredClone(x);fake.player.inventory.arena_staff=1;A.throws(()=>Disarm.outstanding(fake),/cannot be duplicated/);
   const before=x.world.minutes;
   C.event(x,'story','The original paid staff remains on the observed clear arena ground and can now be recovered safely.',{origin:Disarm.WITNESS,openingSeal:entry,assetRoot:root,item:'arena_staff',location:x.world.location,originalWeaponStillThere:true,safeAccessibleGround:true,groundObservation:'The original marked staff is still lying at the witnessed local landing position, safely accessible.'});
   const args={openingSeal:entry,witnessIndex:x.log.length-1},bad=structuredClone(x);bad.log[args.witnessIndex].details.assetRoot='false';
   const frozen=JSON.stringify(bad);A.throws(()=>Disarm.recover(bad,args));A.equal(JSON.stringify(bad),frozen);
   const recovered=Disarm.recover(x,args);A.equal(recovered.recovered,true);A.equal(x.world.minutes,before+1);A.equal(x.player.inventory.arena_staff,1);
   A.equal(x.player.equippedWeapon,undefined);A.equal(Gear.ownedAsset(x,'arena_staff').originalRoot,root);A.equal(Disarm.outstanding(x).length,0);
   const done=JSON.stringify(x);A.throws(()=>Disarm.recover(x,args));A.equal(JSON.stringify(x),done);
   console.log('P3 actual source-owned disarm and recovery PASS: '+JSON.stringify({outcome:out.outcome,removed:out.droppedWeapon,restored:recovered,duplicateRejected:true}));actual=true;
  }
  A.ok(actual,'Actual independently resolved disarm and exact item conservation required');
 }
 // Same actual source-born player before Core and after earned Circle I.
 // A witnessed demand above the ordinary reference is not authorized
 // merely by a caller assertion; the completed architecture really changes
 // the supported reference. It is still not an empirically measured maximum.
 {
  const Q=require('../rules/typed-quantity'),Task=require('../rules/player-bounded-physical-task');
  const a=Physical.readPlayer(originalOrdinaryCombat),b=Physical.readPlayer(originalCircleCombat),demand=Q.make('force',Q.validate(a.modelledIntrinsic.force)+20n);
  A.ok(Q.compare(demand,b.modelledIntrinsic.force)<=0&&Q.compare(demand,a.modelledIntrinsic.force)>0);
  const addProof=(x,idx)=>{
   const v=Physical.readPlayer(x),cal=x.log[idx].details.disarmCalibration;
   cal.playerRetention=demand;cal.playerExtendedForceSupport={actorId:v.actorId,structureSignature:Task.signatureAt(x,x.world.minutes).signature,
    modelledForceReference:v.modelledIntrinsic.force,observedBoundedForce:demand,
    actualLocalLoadObservation:'The current independently calibrated retention interface is tested at exactly the stated supported physical load.',forceApplicationObservation:'The individual applies the witnessed local load at the actual blunt training weapon contact interface, without reinforcement.',noActiveReinforcement:true,noMaximumInferred:true};
  };
  const open=base=>{
   const {x,eventId,candidates}=fresh('disarm',0,base);let accepted=false;
   for(const id of candidates)if(admit(x,eventId,id,'disarm').accepted){accepted=true;break;}
   A.ok(accepted);return x;
  };
  const low=open(originalOrdinaryCombat),li=witness(low,'disarm');addProof(low,li);const unchanged=JSON.stringify(low);
  A.throws(()=>Encounter.exchange(low,{intent:'retain',witnessIndex:li}),/exceeds the original earned structural force reference/);A.equal(JSON.stringify(low),unchanged);
  const high=open(originalCircleCombat);let realAttempt=false;
  for(let i=0;i<8&&high.battle&&!realAttempt;i++){
   const v=Encounter.sceneStatus(high),intent=v.position.opponentCentre-v.position.playerCentre>500?'advance':'retain',idx=witness(high,'disarm');addProof(high,idx);
   const before=JSON.stringify(high),bad=structuredClone(high);bad.log[idx].details.disarmCalibration.playerExtendedForceSupport.structureSignature='f'.repeat(64);
   const frozen=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,{intent,witnessIndex:idx}),/original earned structural force reference/);A.equal(JSON.stringify(bad),frozen);A.equal(JSON.stringify(high),before);
   const out=Encounter.exchange(high,{intent,witnessIndex:idx});
   if(out.observedOpponentAction==='disarm'&&out.disarmEvent.contactPossible){A.equal(out.disarmEvent.feasibility,'removal-physically-unsupported');A.equal(out.droppedWeapon,null);realAttempt=true;}
  }
  A.ok(realAttempt,'Actual independently attempted disarm against the genuinely developed body required');
  console.log('P3 actual earned structure force distinction PASS: '+JSON.stringify({ordinaryReference:a.modelledIntrinsic.force,circleReference:b.modelledIntrinsic.force,supportedDemand:demand,ordinaryRejected:true,actualIndependentRemovalFailed:true,noMaximumOrActivePowerInferred:true}));
 }
}
