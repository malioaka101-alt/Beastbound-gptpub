'use strict';
// Controlled Organ III, life/presence, anatomy witnesses and ration custody.
// Real original nerve/physique owners, Core, shared law, skills and projection.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 E=require('../engine'),Core=require('../rules/core'),Skills=require('../rules/independent-candidate-skills'),
 NpcNervePC=require('../rules/body-nerve-sense'),PhysPC=require('../rules/body-living-physiques'),PhysLaw=require('../rules/body-shared-original-living-physique'),Projection=require('../rules/body-early-capability');
const Depth=require('../rules/body-functional-depth');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function load(path,deps){const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;}
function fixture(score=9){
 const id='person_1',actorId='emergent:'+id;
 const p={id,actorId,originHash:'origin',name:'Fixture',personality:'steady',fatigue:0,rngState:1,status:'active',ageBand:'adult, exact birthday not established',mechanicalFoundation:{seal:'foundation',baselineAttributes:{con:20}}};
 const base={actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:120,skillBefore:{},check:{success:true,degree:'exceptional'}};
 p.originalEarlyDisciplinePreparation={body:{sessions:Array.from({length:5},(_,day)=>row({...base,day,startMinute:day*1440+600}))}};
 const organ=row({...base,integratedAfter:true,organsAfter:{heart:2,lungs:2,liver:2,kidneys:2},origin:'source-earned-independent-original-body-organ-cycle-three-v1',day:5,startMinute:5*1440+600,completedAfter:true});
 p.originalBodyOrganCycleThree={completed:true,originalCycleThreeSourceHash:organ.seal,lastAttemptDay:5,sessions:[organ]};
 const body={status:'ok',stamina:300,maxStamina:300,wounds:[0,0,0],npcOrigin:{actorId,seal:'body'}};
 const s={mechanicsVersion:2,world:{location:'crossing',minutes:7*1440+600},rngState:777,player:{stamina:99},table:{realm:{emergentPeople:{people:{[id]:p}},independentPersonLives:{people:{[id]:{interests:['body']}}}},combatants:{npc_person_1:body}},log:[],rations:1,foodDebits:[]};
 const get=()=>s.table.realm.emergentPeople.people[id],phys=()=>s.table.combatants.npc_person_1;
 const R=load('../rules/capability-response',{'./potential-mechanics':{readForActor:()=>({available:true,score})}});
 const NL=load('../rules/body-shared-original-nerve-sense',{'./core':Core,'./capability-response':R});
 const Web=load('../rules/meridian-web-capability',{'node:crypto':Crypto,'./core':Core,'../engine':E,'./capability-response':R,'./meridian-shared-original-web':require('../rules/meridian-shared-original-web')});
 let nerve,living;const ctrl={history:true},dailyProofs=new Map(),pages=new Map();
 const T=require('../rules/technique-architecture'),Tech={...T,techniqueGuidance:(_s,p,id,mode,minute,properties,claim)=>{
  const x=pages.get(p.actorId);return x&&x.available<=minute&&x.proof.techniqueId===id&&x.proof.variationMode===mode&&JSON.stringify(x.proof.composition)===JSON.stringify(properties)&&(claim===undefined||JSON.stringify(claim)===JSON.stringify(x.proof))?structuredClone(x.proof):null;
 },learningEvidence:(_s,p,system,kind)=>p.mechanicalFoundation.unassessedPotential?T.aptitudeFromFields(system,kind,p.mechanicalFoundation.unassessedPotential):null,
 learningModifier:(_s,p,system,kind,claim)=>{if(claim===undefined)return 0;const actual=Tech.learningEvidence(_s,p,system,kind);if(!actual||JSON.stringify(actual)!==JSON.stringify(claim))throw Error('Altered aptitude');return actual.modifier;}};

 const deps={'node:crypto':Crypto, './situational-difficulty':require('../rules/situational-difficulty'),'../engine':{...E,advance:(s,min)=>s.world.minutes+=min},'./core':Core,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./unified':{currentNpcWoundCondition:()=>({})},'./world':{finalizeTime:()=>{}},
 './independent-original-discipline-preparation':{verify:()=>true,chance:()=>59,candidateUsedDay:p=>Math.max(5,p.originalBodyNerveSenseFour?.lastAttemptDay??-1,p.originalBodyLivingPhysiques?.lastAttemptDay??-1,p.originalBodyLivingPhysiques?.expressions?.at(-1)?.source?.day??-1)},
 './independent-original-body-organ-cycle-three':{verify:()=>true},'./body-nerve-sense':NpcNervePC,'./body-living-physiques':PhysPC,'./body-shared-original-nerve-sense':NL,'./body-shared-original-living-physique':PhysLaw,
 '../world/simulation':{peek:s=>s.table.realm},'../world/emergent-people':{verify:()=>true},'../world/independent-person-lives':{verifyEntry:()=>true},'../world/person-presence':{resolve:()=>({presence:{hash:'shift'}}),historicalEmergentShift:()=>ctrl.history},'../world/lived-places':{location:()=>({biome:'settlement'})},
 './independent-body-private-practice':require('../rules/independent-body-private-practice'),'../world/independent-original-power-days':{opportunityEvidence:ctx=>structuredClone(dailyProofs.get(ctx.workDay)),verifyEvidence:(_s,_p,q)=>q.originalShiftHash==='shift'&&q.originalSceneHash===hash(q.offscreenOpportunity)&&JSON.stringify(q.offscreenOpportunity)===JSON.stringify(dailyProofs.get(q.day))},
 './body-functional-depth':Depth,'./capability-response':R,'./meridian-web-capability':Web,'./independent-candidate-skills':{...Skills,verifySources:(s,p)=>nerve.verify(s,p)&&living.verify(s,p)},
 './independent-material-custody':{canConsume:s=>s.rations>0,consume:(s,p,g,k,w)=>{s.rations--;const q={actor:p.actorId,goods:g,kind:k,witnessHash:hash(w),minute:s.world.minutes};const seal=hash(q);s.foodDebits.push({...q,seal});return seal;},debitProof:(s,p,seal,g,k,w,m)=>s.foodDebits.some(x=>x.seal===seal&&x.actor===p.actorId&&JSON.stringify(x.goods)===JSON.stringify(g)&&x.kind===k&&x.witnessHash===w&&x.minute===m)}};
 nerve=load('../rules/independent-original-body-nerve-sense-four',deps);
 living=load('../rules/independent-original-body-living-physiques',{...deps,'./technique-architecture':Tech,'./independent-original-body-nerve-sense-four':nerve,'./independent-soul-body-application-mastery':require('../rules/independent-soul-body-application-mastery')});
 function choose(kind){for(let i=1;i<100000;i++){const z={rngState:i},c=Core.die(z,100),d=Core.die(z,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='injury'?1:20)){get().rngState=i;return;}}throw Error('fixture seed');}
 const prose='Actual individual biological tissue and measured limited physical function with independent countertest.';
 function witness(cycle,kind,extra={}){
  const pc=cycle===4?NpcNervePC:PhysPC,origin=pc[({map:'MAP',extend:'MAP',practice:'PRACTICE',repair:'REPAIR',work:'WORK',care:'CARE',form:'FORM',repeat:'REPEAT','tissue-map':'TISSUE','tissue-work':'TISSUE_WORK','tissue-care':'TISSUE_CARE',sustain:'SUSTAIN',assume:'ASSUME',release:'RELEASE'})[kind]];
  const details={origin,actorId,location:'crossing',cycle,designId:'individual_'+cycle,name:'Living neural pattern',focus:'integrated',systems:[{id:'neural_alpha',tissue:prose,actualFunction:prose},{id:'neural_beta',tissue:prose,actualFunction:prose}],tissueId:'local_fascia',supportedMinutes:120};
  for(const k of ['clinicalObservation','independentCountertest','metabolicLimit','injuryLimit','recovery','measuredResponse','fatigueLimit','observedDamage','restorativeMethod','fullBodyResponse','independentFailureLimit','method','actualTissues','metabolicSupport','failureLimit','reversion','observedBodyResponse','physicalLimit','integratedFunction','failureCounter','metabolicTradeoff','observedWholeBodyResponse','metabolicDemand','targetedTissues','tissue','realFunction','observedTissue','observedResponse','actualMetabolicDemand','observedFoodCompatibility',...(PhysLaw.SPEC[cycle]?.sources||[])])details[k]=prose;
  if(cycle>=5){const sp=Depth.SPEC[cycle],record=get().originalBodyLivingPhysiques?.cycles?.[cycle]?.physiology;Object.assign(details,{physiologyScope:{[sp.scope]:'scope_'+cycle,tissueId:'local_fascia'},noUnownedEnergyOrSpeciesChange:true,biologicalTrial:record?.load?sp.recovery:sp.load,actualLoadResponse:prose,recoveryLimit:prose,observedLoadMinutes:30,combinedLoadRecoveryCountertest:prose});}
  Object.assign(details,extra);s.log.push({type:'story',text:prose,day:E.day(s),time:E.clock(s),details});return {actorId,witnessIndex:s.log.length-1};
 }
 function act(cycle,kind,choice='success',extra={}){choose(choice);return (cycle===4?nerve:living).work(s,witness(cycle,kind,extra));}
 function next(){s.world.minutes=(Math.floor(s.world.minutes/1440)+1)*1440+600;}
 function step(c,k,choice,extra){next();return act(c,k,choice,extra);}
 return {s,get,phys,nerve,living,act,next,step,witness,choose,ctrl,organ,NL,dailyProofs,pages,Tech};
}
test('candidate Body branches form in real non-linear order; VII needs all three proofs',()=>{
 const {s,get,phys,nerve,living,act,next,step,witness,choose,ctrl,organ}=fixture();
 choose('success');let w=witness(7,'map'),snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/VII requires/);A.equal(JSON.stringify(s),snap);
 A.equal(act(6,'map','refuse').independentlyAccepted,false);A.equal(phys().stamina,300);A.equal(phys().maxStamina,300);
 A.equal(step(6,'map').elapsedMinutes,5);
 {const frozen=JSON.stringify(s),r=living.privateStatus(s,get()).cycles.find(x=>x.cycle===6).formationReadiness;A.equal(r.nextTrial,'environmentalResponse');A.equal(r.personalDayAvailable,false);A.equal(r.requiresIndependentDecision,true);A.equal(JSON.stringify(s),frozen);}
 choose('success');w=witness(4,'map');snap=JSON.stringify(s);A.throws(()=>nerve.work(s,w),/occupies/);A.equal(JSON.stringify(s),snap);
 A.equal(step(6,'work','success',{observedLoadMinutes:15}).independentlyAccepted,true);A.equal(get().originalBodyLivingPhysiques.cycles[6].points,3);
 const recovery='Actual measured longer recovery, same individual tissue and independent restoration limit.';
 next();choose('success');const insufficient=witness(6,'work',{observedLoadMinutes:30}),frozenRecovery=JSON.stringify(s);A.throws(()=>living.work(s,insufficient),/prerequisites/);A.equal(JSON.stringify(s),frozenRecovery);
 A.equal(act(6,'work','success',{observedLoadMinutes:30,extendedRecoveryObservation:recovery,actualRestorationCountertest:recovery}).independentlyAccepted,true);A.equal(get().originalBodyLivingPhysiques.cycles[6].points,6);
 A.equal(get().originalBodyLivingPhysiques.cycles[6].physiology.recovery.extendedRecovery.loadMinutes,15);A.equal(get().originalBodyLivingPhysiques.cycles[6].physiology.recovery.extendedRecovery.recoveryMinutes,30);
 A.equal(step(6,'form').formed,true);A.equal(phys().maxStamina,301);
 A.equal(get().originalBodyNerveSenseFour,undefined);
 A.equal(step(5,'map').elapsedMinutes,5);A.equal(step(5,'work').independentlyAccepted,true);A.equal(step(5,'work').independentlyAccepted,true);A.equal(step(5,'form').formed,true);A.equal(phys().maxStamina,303);
 A.equal(step(5,'tissue-map').elapsedMinutes,5);A.equal(step(5,'tissue-work').independentlyAccepted,true);
 A.equal(get().originalBodyLivingPhysiques.cycles[5].tissues[0].points,3);
 {const frozen=JSON.stringify(s),v=living.privateStatus(s,get()).cycles.find(x=>x.cycle===5).individuallyObservedTissues[0].functionalReadiness;A.equal(v.footing.sourceEstablished,true);A.equal(v.footing.boundedBonus,1);A.equal(v.footing.sourceHash,living.footingProof(s,get(),5,'local_fascia',s.world.minutes).sourceHash);A.equal(v.footing.sceneRequired,true);A.equal(JSON.stringify(s),frozen);}
 A.equal(step(4,'map').elapsedMinutes,5);A.equal(step(4,'extend','success',{systems:[{id:'neural_gamma',tissue:'Actual independently examined human sensory tissue.',actualFunction:'Verified local individually measured neural function.'}]}).elapsedMinutes,5);
 A.equal(step(4,'practice').formed,false);A.equal(get().originalBodyNerveSenseFour.integrated,true);
 A.equal(step(4,'form').formed,true);A.equal(phys().maxStamina,304);
 const before=phys().stamina;A.equal(step(7,'map').elapsedMinutes,5);A.equal(phys().stamina,before);
 A.equal(step(7,'work').independentlyAccepted,true);A.equal(step(7,'work').independentlyAccepted,true);A.equal(step(7,'form').formed,true);A.equal(phys().maxStamina,306);
 A.equal(phys().stamina,252);
 A.equal(nerve.verify(s,get()),true);A.equal(living.verify(s,get()),true);
 A.deepEqual(Depth.intermediates(get(),s.world.minutes).map(x=>x.name),['Sense-Organ Integration','Blood-Essence Consolidation']);for(const x of Depth.intermediates(get(),s.world.minutes))A.equal(Depth.intermediates(get(),x.completedMinute-1).some(y=>y.name===x.name),false);
 const rows=Projection.branchesAt(get(),s.world.minutes);A.deepEqual(rows.map(x=>x.source.cycle??4),[6,5,4,7]);const last=rows.at(-1);
 A.equal(Projection.branchesAt(get(),last.source.minute+last.source.actualMinutes-1).length,3);
 const model=()=>({relativePermille:{force:100000,speed:9375,latency:250,impactTolerance:500000},earnedEarlyStructures:['Organ Cycle']});
 const a=Projection.projectBranches(model(),rows.slice(0,3),organ.seal),b=Projection.projectBranches(model(),rows,organ.seal);
 const fractions=rows.map(x=>({exceptional:1000,strong:850,success:650})[x.source.check.degree]);
 A.equal(fractions[0],850);A.equal(a.relativePermille.force,42515000);
 const expected=(base,targets)=>Math.max(...targets.map((t,i)=>base+Math.trunc((t-base)*fractions[i]/1000)));
 A.equal(a.relativePermille.speed,expected(9375,[1125000,625000,1500000]));A.equal(a.relativePermille.impactTolerance,expected(500000,[3000000000,300000000,100000000]));
 A.equal(b.relativePermille.force,a.relativePermille.force+999950000*fractions[3]);A.equal(b.relativePermille.impactTolerance,Number.MAX_SAFE_INTEGER);A.ok(b.relativePermille.latency>=1);
 A.throws(()=>Projection.projectBranches(model(),[rows[0],last],organ.seal),/three branches/);
 const frozen=JSON.stringify(get().originalBodyOrganCycleThree);
 A.equal(step(7,'sustain').confirmedMaintenance,true);A.equal(s.rations,0);A.equal(s.foodDebits.length,1);
 A.equal(living.privateStatus(s,get()).constitutionMaintenance.currentlyObserved,true);
 const proof=get().originalBodyLivingPhysiques.sessions.at(-1).source;A.equal(proof.maintainedUntil,proof.minute+proof.actualMinutes+120);
 choose('success');w=witness(7,'sustain');snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/ration/);A.equal(JSON.stringify(s),snap);
 s.rations=1;const skillBefore=Skills.timeline(get()).read(),maxBefore=phys().maxStamina,staminaBefore=phys().stamina;choose('refuse');A.equal(living.work(s,witness(7,'sustain')).independentlyAccepted,false);A.equal(s.rations,1);A.equal(phys().stamina,staminaBefore);
 choose('success');A.equal(living.work(s,witness(7,'sustain')).confirmedMaintenance,true);A.equal(s.rations,0);A.equal(phys().stamina,staminaBefore-2);A.equal(phys().maxStamina,maxBefore);A.deepEqual(Skills.timeline(get()).read(),skillBefore);A.equal(living.privateStatus(s,get()).constitutionMaintenance.confirmedCareAttempts,2);A.equal(living.verify(s,get()),true);
 A.equal(JSON.stringify(get().originalBodyOrganCycleThree),frozen);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
 const bad=structuredClone(get());bad.originalBodyLivingPhysiques.sessions.find(x=>x.source.kind==='work').source.candidateResponse.adaptationPermille++;
 A.equal(living.verify(s,bad),false);
 A.throws(()=>living.assume(s,{}),/actorId/);
});
test('neural response remains local; failure causes injury and repair is separately earned',()=>{
 const {s,get,phys,nerve,act,step,NL,ctrl,witness,choose,next}=fixture(1);
 const low=NL.candidateGrow({alpha:0,beta:0},false,'alpha',{degree:'success',success:true},1000);
 const high=NL.candidateGrow({alpha:0,beta:0},false,'alpha',{degree:'success',success:true},9000);
 A.equal(low.progress.beta,0);A.equal(high.integrated,false);A.ok(high.progress.alpha>low.progress.alpha);
 act(4,'map');step(4,'practice','injury');A.equal(phys().wounds[0],1);A.equal(get().originalBodyNerveSenseFour.strain,3);
 A.equal(get().originalBodyNerveSenseFour.progress.neural_alpha,0);
 // Controlled external clinical recovery: no wound restoration by neural practice.
 next();choose('success');let w=witness(4,'repair'),snap=JSON.stringify(s);A.throws(()=>nerve.work(s,w),/uninjured/);A.equal(JSON.stringify(s),snap);
 phys().wounds[0]=0;A.equal(act(4,'repair').formed,false);A.equal(get().originalBodyNerveSenseFour.strain,1);
 next();choose('success');w=witness(4,'practice');snap=JSON.stringify(s);ctrl.history=false;A.throws(()=>nerve.work(s,w),/anatomical witness|sources|replay/);A.equal(JSON.stringify(s),snap);ctrl.history=true;
 A.equal(nerve.verify(s,get()),true);
});

test('Body physiological trials cannot substitute environment or recovery; failure consumes real stamina',()=>{
 const {s,get,phys,living,act,step,next,witness,choose}=fixture();
 A.equal(act(5,'map').independentlyAccepted,true);next();choose('success');
 let w=witness(5,'work',{biologicalTrial:'metabolicRecovery'}),snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/prerequisites/);A.equal(JSON.stringify(s),snap);
 const before=phys().stamina;A.equal(act(5,'work','injury').independentlyAccepted,true);A.equal(phys().stamina,before-3);A.equal(phys().wounds[0],1);A.equal(get().originalBodyLivingPhysiques.cycles[5].physiology.load,null);
 next();phys().wounds[0]=0;A.equal(act(5,'care').independentlyAccepted,true);
 A.equal(step(5,'work').independentlyAccepted,true);next();choose('success');w=witness(5,'form');snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/prerequisites/);A.equal(JSON.stringify(s),snap);
 choose('success');w=witness(5,'work',{physiologyScope:{circulationId:'different',tissueId:'local_fascia'}});snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/prerequisites/);A.equal(JSON.stringify(s),snap);
 choose('success');w=witness(5,'work',{observedLoadMinutes:31});snap=JSON.stringify(s);A.throws(()=>living.work(s,w),/prerequisites/);A.equal(JSON.stringify(s),snap);
 A.equal(act(5,'work','refuse').independentlyAccepted,false);A.equal(get().originalBodyLivingPhysiques.cycles[5].physiology.recovery,null);
 A.equal(step(5,'work').independentlyAccepted,true);A.equal(step(5,'form').formed,true);A.equal(Depth.intermediates(get(),s.world.minutes).at(-1).name,'Blood-Essence Consolidation');
});
test('Marrow-Tissue Harmonisation needs both actual methods and integrated organ response',()=>{
 const bone=row({startMinute:0,actualMinutes:60,accepted:true,method:'bone',check:{success:true}}),marrow=row({startMinute:60,actualMinutes:60,accepted:true,method:'marrow',check:{success:true}}),form=row({startMinute:120,actualMinutes:60,completedAfter:true,check:{success:true}});
 const organ=row({startMinute:180,actualMinutes:120,accepted:true,integratedAfter:true,originalCycleTwoSourceHash:form.seal,organsAfter:{heart:2,lungs:2,liver:2,kidneys:2},check:{success:true}});
 const p={originalBodyCycleTwo:{sessions:[bone,marrow,form],originalCycleTwoSourceHash:form.seal},originalBodyOrganCycleThree:{sessions:[organ]}};
 A.equal(Depth.intermediates(p,299).length,0);A.equal(Depth.intermediates(p,300)[0].name,'Marrow-Tissue Harmonisation');const failed=row({startMinute:110,actualMinutes:10,target:'cycle2-rite',accepted:true,check:{success:false}});p.originalBodyCycleTwo.sessions.splice(2,0,failed);A.equal(Depth.intermediates(p,300).length,0);p.originalBodyCycleTwo.sessions.splice(2,1);A.equal(Depth.intermediates(p,300,3).length,1);p.originalBodyCycleTwo.sessions.splice(1,1);A.equal(Depth.intermediates(p,300).length,0);
});

test('candidate Adaptive VI expression uses actual stamina and earned formation; willing reversion is not another training roll',()=>{
 const {s,get,phys,living,act,step,next,witness,choose}=fixture();
 A.equal(act(6,'map').independentlyAccepted,true);A.equal(step(6,'work').independentlyAccepted,true);A.equal(step(6,'work').independentlyAccepted,true);A.equal(step(6,'form').formed,true);
 const seal=get().originalBodyLivingPhysiques.cycles[6].formationSourceHash,phrase='Actual bounded adaptation environment with a measured safe reversion and failure limit.';
 const details={formationSeal:seal,selfOnly:true,noNewSpeciesTraitOrAutomaticResistance:true,environmentObserved:phrase,safeReversionCounter:phrase,safeMinutes:60,observedReturn:phrase,independentFailureLimit:phrase};
 next();choose('success');let w=witness(6,'assume',{...details,formationSeal:'foreign'}),snap=JSON.stringify(s);
 A.throws(()=>living.assume(s,{...w,minutes:60}));A.equal(JSON.stringify(s),snap);
 w=witness(6,'assume',details);const before=phys().stamina,clock=s.world.minutes;
 const out=living.assume(s,{...w,minutes:60});A.equal(out.formed,true);A.equal(out.active,true);
 const q=get().originalBodyLivingPhysiques.expressions.at(-1).source;
 A.equal(phys().stamina,before-q.staminaSpent);A.equal(s.world.minutes,clock+1);A.ok(q.skillAfter);A.equal(living.verify(s,get()),true);
 const rng=get().rngState,stock=phys().stamina;
 w=witness(6,'release',{...details,voluntarySelfWithdrawal:true});const result=living.release(s,w);
 A.equal(result.released,true);A.equal(result.active,false);A.equal(get().rngState,rng);A.equal(phys().stamina,stock);
 A.equal(living.verify(s,get()),true);A.equal(get().originalBodyLivingPhysiques.expressions.at(-1).source.choice,null);
 A.equal(living.privateStatus(s,get()).scopedMastery[0].degree,2,'Immediate reversion is not sustained practice');
 for(const held of [10,20]){
  next();choose('success');w=witness(6,'assume',details);A.equal(living.assume(s,{...w,minutes:60}).formed,true);
  s.world.minutes+=held;w=witness(6,'release',{...details,voluntarySelfWithdrawal:true});A.equal(living.release(s,w).released,true);
 }
 A.equal(living.privateStatus(s,get()).scopedMastery[0].degree,5);
 next();choose('success');w=witness(6,'assume',{...details,safeMinutes:20});A.equal(living.assume(s,{...w,minutes:20}).formed,true);
 const control=get().originalBodyLivingPhysiques.expressions.at(-1).source;A.equal(control.masteryControl.controlDC,1);A.equal(control.check.dc,17);A.equal(control.staminaSpent,2);
 const badControl=structuredClone(get()),changed=badControl.originalBodyLivingPhysiques.expressions.at(-1);changed.source.masteryControl.sourceSeals=['foreign'];changed.seal=hash(changed.source);A.equal(living.verify(s,badControl),false);
 const adaptationFrom=control.masteryControl.sourceSeals[0],other='Actual changed bounded environmental exposure with the same measured reversible physiology.';
 const variant={...details,environmentObserved:other,safeMinutes:15,adaptationFrom};
 next();choose('success');w=witness(6,'assume',{...variant,adaptationFrom:'foreign'});let snap2=JSON.stringify(s);A.throws(()=>living.assume(s,{...w,minutes:15}));A.equal(JSON.stringify(s),snap2);
 w=witness(6,'assume',variant);A.equal(living.assume(s,{...w,minutes:15}).formed,true);
 const adapted=get().originalBodyLivingPhysiques.expressions.at(-1).source;A.equal(adapted.adaptationResolution.coordinationDC,1);A.equal(adapted.check.dc,19);
 A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,5);
 s.world.minutes+=10;w=witness(6,'release',{...variant,voluntarySelfWithdrawal:true});A.equal(living.release(s,w).released,true);
 A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,6);
 next();choose('success');w=witness(6,'assume',{...variant,safeMinutes:10});A.equal(living.assume(s,{...w,minutes:10}).formed,true);
 const repeat=get().originalBodyLivingPhysiques.expressions.at(-1).source;A.equal(repeat.adaptationResolution.coordinationDC,0);A.equal(repeat.check.dc,18);A.equal(repeat.staminaSpent,2);
 const adaptedSeal=get().originalBodyLivingPhysiques.expressions.find(x=>x.source.witnessHash===adapted.witnessHash).seal;
 const patternWitness=(pattern)=>({controlPattern:pattern,bothConditionsMeasured:true,actualCombinedCondition:phrase,actualIndependentCountertest:phrase,actualSelfBoundedControl:phrase,independentlyDesignedControl:true});
 const coupled={method:'coupled',adaptationSeal:adaptedSeal,measuredMinutes:5,phases:[{focus:'both',minutes:5}]};
 function combined(pattern,confirm=true){next();choose('success');const w=witness(6,'assume',{...details,safeMinutes:pattern.measuredMinutes+1,...patternWitness(pattern)});
  A.equal(living.assume(s,{...w,minutes:pattern.measuredMinutes+1}).formed,true);const row=get().originalBodyLivingPhysiques.expressions.at(-1);
  const before=get().rngState;s.world.minutes+=pattern.measuredMinutes;
  const rev=witness(6,'release',{...details,voluntarySelfWithdrawal:true,...(confirm?{completedControlPatternSeal:row.seal,observedControlPattern:pattern,actualCombinedControlCompleted:true,actualObservedControlReturn:phrase}:{})});
  A.equal(living.release(s,rev).released,true);A.equal(get().rngState,before);return row;}
 const unconfirmed=combined(coupled,false);A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,6);
 const integrated=combined(coupled);A.equal(integrated.source.adaptationResolution.coordinationDC,2);A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,7);
 const feedback={method:'feedback',adaptationSeal:adaptedSeal,integrationSeal:integrated.seal,design:'Independently devised measured phased physiological response switching and safe baseline return.',measuredMinutes:5,phases:[{focus:'primary',minutes:1},{focus:'both',minutes:3},{focus:'secondary',minutes:1}]};
 const invented=combined(feedback);A.equal(invented.source.adaptationResolution.coordinationDC,3);A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,8);
 const peak=combined({...feedback,measuredMinutes:9,phases:[{focus:'primary',minutes:2},{focus:'both',minutes:5},{focus:'secondary',minutes:2}]});
 A.equal(peak.source.check.degree,'exceptional');A.equal(peak.source.adaptationResolution.peakSourceSeals.length,2);A.equal(living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===phrase).degree,9);
 A.equal(peak.source.staminaSpent,2);A.equal(living.verify(s,get()),true);
 const forged=structuredClone(get()),bad=forged.originalBodyLivingPhysiques.expressions[0];bad.source.earned.formationSeal='foreign';bad.seal=hash(bad.source);A.equal(living.verify(s,forged),false);
 A.equal(s.player.stamina,99);A.equal(s.rngState,777);
 const local='A separate actually observed physiological setting with bounded voluntary muscular tension and resting control.';
 const alternate=()=>living.privateStatus(s,get()).scopedMastery.find(x=>x.scope.environment===local);
 for(const [method,confirm,degree] of [['resting-control',true,2],['controlled-tension',false,3],['controlled-tension',true,5]]){
  next();choose('success');const boundedVariation={method,observedDemand:phrase,safeLimit:phrase};
  const arg=witness(6,'assume',{...details,environmentObserved:local,safeMinutes:20,boundedVariation}),stock=phys().stamina;
  A.equal(living.assume(s,{...arg,minutes:20}).formed,true);const activation=get().originalBodyLivingPhysiques.expressions.at(-1);A.equal(phys().stamina,stock-activation.source.staminaSpent);
  s.world.minutes+=10;const rng=get().rngState,rev=witness(6,'release',{...details,environmentObserved:local,voluntarySelfWithdrawal:true,...(confirm?{completedVariationSeal:activation.seal,observedBoundedVariation:boundedVariation,actualBoundedVariationCompleted:true,actualObservedControlReturn:phrase}:{})});
  A.equal(living.release(s,rev).released,true);A.equal(get().rngState,rng);A.equal(alternate().degree,degree);
 }
 A.equal(alternate().currentlyApplicable,true);const frozenView=JSON.stringify(s),ready=living.privateStatus(s,get()).scopedReadiness.find(x=>x.scope.environment===local);A.equal(ready.historicalMastery,5);A.equal(ready.currentControl,true);A.equal(ready.cooldownRemaining,8);A.equal(ready.requiresIndependentDecision,true);A.equal(ready.testedEnvelopes[0].staminaRequired,2);A.equal(JSON.stringify(s),frozenView);
 const savedStamina=phys().stamina;phys().stamina=0;const empty=living.privateStatus(s,get()).scopedReadiness.find(x=>x.scope.environment===local);A.equal(empty.historicalMastery,5);A.equal(empty.physicalReady,false);A.ok(empty.testedEnvelopes.every(x=>!x.affordable));phys().stamina=savedStamina;A.equal(living.verify(s,get()),true);A.equal(s.player.stamina,99);A.equal(s.rngState,777);
 console.log('P6 candidate bounded Adaptive VI expression, alternative acquisition and voluntary reversion PASS');
});

test('Body independent mapped anatomical operations form non-linear branches using elapsed personal days, not fabricated observations',()=>{
 const {s,get,phys,nerve,living,act,next,step,choose,dailyProofs}=fixture();
 const frozenOrgan=JSON.stringify(get().originalBodyOrganCycleThree);
 function daily(choice='success',site='crossing'){
  next();choose(choice);const day=Math.floor(s.world.minutes/1440),shift={hash:'shift'},proof={day,privatePhysicalSite:site,originalShiftProof:shift};
  dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;
  const ctx={actor:get(),body:phys(),workDay:day,site,originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'body'},condition:{}};
  const clock=s.world.minutes,stock=phys().stamina,log=JSON.stringify(s.log),out=living.afterDaily(s,ctx)??nerve.afterDaily(s,ctx);
  A.equal(s.world.minutes,clock);A.equal(JSON.stringify(s.log),log);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
  if(out){A.equal(phys().stamina,stock-out.actualStaminaSpent);A.equal(out.noAdditionalTime,true);A.equal(living.verify(s,get()),true);A.equal(nerve.verify(s,get()),true);A.equal(living.afterDaily(s,ctx)??nerve.afterDaily(s,ctx),null);}
  return out;
 }
 A.equal(daily(),null);A.equal(get().originalBodyLivingPhysiques,undefined);
 next();A.equal(act(6,'map').independentlyAccepted,true);A.equal(daily(),null);
 A.equal(step(6,'work').independentlyAccepted,true);A.equal(daily('refuse').independentlyAccepted,false);A.equal(get().originalBodyLivingPhysiques.cycles[6].physiology.recovery,null);
 A.equal(daily().cycle,6);A.equal(daily(),null);A.equal(step(6,'form').formed,true);
 A.equal(step(5,'map').independentlyAccepted,true);A.equal(daily('success','other'),null);
 for(let i=0;i<8&&!get().originalBodyLivingPhysiques.cycles[5].completed;i++)A.equal(daily().cycle,5);
 A.equal(get().originalBodyLivingPhysiques.cycles[5].completed,true);
 A.equal(get().originalBodyNerveSenseFour,undefined);
 A.equal(step(4,'map').independentlyAccepted,true);
 for(let i=0;i<8&&!get().originalBodyNerveSenseFour.completed;i++)A.equal(daily().kind,'body-private-neural-operation');
 A.equal(get().originalBodyNerveSenseFour.completed,true);
 A.equal(step(7,'map').independentlyAccepted,true);
 for(let i=0;i<8&&!get().originalBodyLivingPhysiques.cycles[7].completed;i++)A.equal(daily().cycle,7);
 A.equal(get().originalBodyLivingPhysiques.cycles[7].completed,true);A.equal(phys().maxStamina,306);
 const rows=get().originalBodyLivingPhysiques.sessions,privateRows=rows.filter(x=>x.source.privateExercise);
 A.ok(privateRows.every(x=>x.source.witness===undefined));A.ok(privateRows.some(x=>x.source.cycle===7&&x.source.kind==='form'&&x.source.check.success));
 const bad=structuredClone(get()),r=bad.originalBodyLivingPhysiques.sessions.find(x=>x.source.privateExercise);r.source.privateExercise.mapSeal='foreign';r.seal=hash(r.source);A.equal(living.verify(s,bad),false);
 const badN=structuredClone(get()),n=badN.originalBodyNerveSenseFour.sessions.find(x=>x.source.privateExercise);n.source.privateExercise.systems.push('imaginary');n.seal=hash(n.source);A.equal(nerve.verify(s,badN),false);
 A.equal(JSON.stringify(get().originalBodyOrganCycleThree),frozenOrgan);A.equal(daily(),null);
});

test('Retained private mapped tissue work remains local, rotates functions, repairs actual strain and never grants a new cycle',()=>{
 const {s,get,phys,living,act,step,next,choose,dailyProofs}=fixture();
 A.equal(act(5,'map').independentlyAccepted,true);
 A.equal(step(5,'work').independentlyAccepted,true);A.equal(step(5,'work').independentlyAccepted,true);A.equal(step(5,'form').formed,true);
 A.equal(step(5,'tissue-map','success',{tissueId:'local_fascia'}).independentlyAccepted,true);
 A.equal(step(5,'tissue-map','success',{tissueId:'local_tendon'}).independentlyAccepted,true);
 // VI's map is an actual prior environmental scope, but private work
 // cannot create the external load or final adaptation countertest.
 A.equal(step(6,'map').independentlyAccepted,true);
 A.equal(step(6,'tissue-map','success',{tissueId:'local_adaptive'}).independentlyAccepted,true);
 const max=phys().maxStamina,organ=JSON.stringify(get().originalBodyOrganCycleThree),stage=get().originalBodyLivingPhysiques.cycles[5].formationSourceHash,
  rec=()=>get().originalBodyLivingPhysiques.cycles[5],tissue=id=>rec().tissues.find(t=>t.id===id);
 function daily(choice='success',site='crossing'){
  next();choose(choice);const day=Math.floor(s.world.minutes/1440),shift={hash:'shift'},proof={day,privatePhysicalSite:site,originalShiftProof:shift};
  dailyProofs.set(day,proof);s.world.minutes=(day+1)*1440;
  const ctx={actor:get(),body:phys(),workDay:day,site,originalShift:shift,originalShiftHash:'shift',dailyActivity:{action:'practice',focus:'body'},condition:{}};
  const time=s.world.minutes,stock=phys().stamina,log=JSON.stringify(s.log),out=living.afterTissueDaily(s,ctx);
  A.equal(s.world.minutes,time);A.equal(JSON.stringify(s.log),log);A.equal(phys().maxStamina,max);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
  if(out){A.equal(phys().stamina,stock-out.actualStaminaSpent);A.equal(living.afterTissueDaily(s,ctx),null);A.equal(living.verify(s,get()),true);}
  return out;
 }
 A.equal(daily('success','foreign'),null);A.equal(daily('refuse').independentlyAccepted,false);A.equal(tissue('local_fascia').points,0);
 A.equal(daily().tissueId,'local_tendon');A.equal(tissue('local_tendon').points>0,true);A.equal(tissue('local_fascia').points,0);
 A.equal(daily().tissueId,'local_fascia');A.equal(tissue('local_fascia').points>0,true);
 const proof=living.footingProof(s,get(),5,'local_fascia',s.world.minutes);A.ok(proof);A.equal(proof.mapSourceHash,tissue('local_fascia').mapSourceHash);
 const bad=structuredClone(get()),r=bad.originalBodyLivingPhysiques.sessions.find(x=>x.source.privateExercise?.tissueId==='local_fascia');
 r.source.privateExercise.mapSeal='different';r.seal=hash(r.source);A.equal(living.verify(s,bad),false);
 // Existing original tissue-work injury; repair is the actual same
 // individual tissue's local operation after external wound recovery.
 A.equal(step(5,'tissue-work','injury',{tissueId:'local_fascia'}).independentlyAccepted,true);
 const injured=tissue('local_fascia').strain;
 A.ok(injured>0);
 A.equal(daily(),null);phys().wounds=[0,0,0];const repair=daily();A.equal(repair.operation,'tissue-care');A.equal(repair.tissueId,'local_fascia');A.ok(tissue('local_fascia').strain<injured);
 A.equal(rec().formationSourceHash,stage);A.equal(get().originalBodyLivingPhysiques.cycles[6].physiology.load,null);A.equal(get().originalBodyLivingPhysiques.cycles[6].tissues[0].points,0);
 A.equal(JSON.stringify(get().originalBodyOrganCycleThree),organ);A.equal(s.rations,1);A.equal(s.foodDebits.length,0);
});

const externalContext=level=>({operation:{version:2,observation:'Actual local time constraints alter the uncertainty of this otherwise feasible operation.',factors:[{axis:'time-pressure',level,reason:'The observed available work window makes precise execution more or less demanding.'}]}});
test('Independent Body work resolves external time conditions with the same paid biological trial',()=>{
 const {s,get,living,act,next}=fixture();
 act(6,'map');next();const baseline=structuredClone(s);
 const run=level=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(baseline));
  act(6,'work','success',{observedLoadMinutes:15,difficultyContexts:externalContext(level)});return structuredClone(get().originalBodyLivingPhysiques.sessions.at(-1).source);};
 const easy=run('minor-advantage'),hard=run('substantial-obstacle');
 A.equal(easy.situationalProtocol,1);A.equal(hard.check.dc-easy.check.dc,11);A.equal(easy.choice,hard.choice);A.equal(easy.check.roll,hard.check.roll);A.equal(easy.staminaSpent,hard.staminaSpent);
 A.equal(living.verify(s,get()),true);
 const forged=structuredClone(get()),r=forged.originalBodyLivingPhysiques.sessions.at(-1);r.source.situationalProtocol=2;r.seal=hash(r.source);A.equal(living.verify(s,forged),false);
});

test('Body adaptive control becomes teachable only after actual safe return; compatible owned knowledge informs own paid expression',()=>{
 const {s,get,phys,living,act,step,next,witness,choose,pages,Tech}=fixture();
 A.equal(act(6,'map').independentlyAccepted,true);A.equal(step(6,'work').independentlyAccepted,true);A.equal(step(6,'work').independentlyAccepted,true);A.equal(step(6,'form').formed,true);
 const seal=get().originalBodyLivingPhysiques.cycles[6].formationSourceHash,phrase='Actual bounded adaptation environment with a measured safe reversion and failure limit.';
 const details={formationSeal:seal,selfOnly:true,noNewSpeciesTraitOrAutomaticResistance:true,environmentObserved:phrase,safeReversionCounter:phrase,safeMinutes:20,observedReturn:phrase,independentFailureLimit:phrase};
 const boundedVariation={method:'controlled-tension',observedDemand:phrase,safeLimit:phrase},composition={method:boundedVariation.method};
 const proof={authorId:'emergent:person_2',authorOriginHash:'author',manuscriptId:'page',creationSeal:'create',transferSeal:'transfer',learnedSourceHash:'learned',techniqueId:'body_adaptive_control',variationMode:'composed',composition,bonus:1};
 pages.set(get().actorId,{available:s.world.minutes,proof});
 get().mechanicalFoundation.unassessedPotential={physicalAdaptation:9,comprehension:9,techniqueCreativity:9};
 next();choose('success');const stock=phys().stamina,base=PhysLaw.adaptiveSpec(20,20,Skills.at(get(),'body',s.world.minutes).rank,0);
 const w=witness(6,'assume',{...details,boundedVariation});A.equal(living.assume(s,{...w,minutes:20}).formed,true);
 const rows=()=>get().originalBodyLivingPhysiques.expressions,activation=rows().at(-1);
 A.equal(phys().stamina,stock-2);A.equal(activation.source.staminaSpent,2);
 A.deepEqual(activation.source.manuscriptGuidance,proof);A.equal(activation.source.techniqueAptitude.kind,'acquisition');
 A.equal(activation.source.check.modifier,base.modifier+1+Tech.learningEvidence(s,get(),'body','acquisition').modifier);
 A.equal(living.historicalAdaptiveTechnique(s,get(),s.world.minutes,activation.seal),null);
 s.world.minutes+=10;const rng=get().rngState,release=witness(6,'release',{...details,voluntarySelfWithdrawal:true,completedVariationSeal:activation.seal,observedBoundedVariation:boundedVariation,actualBoundedVariationCompleted:true,actualObservedControlReturn:phrase});
 A.equal(living.release(s,release).released,true);A.equal(get().rngState,rng);
 const earned=rows().at(-1),known={originalSourceHash:earned.seal,learnedAtMinute:s.world.minutes,composition};
 A.deepEqual(living.historicalAdaptiveTechnique(s,get(),s.world.minutes,earned.seal),known);
 A.equal(living.historicalAdaptiveTechnique(s,get(),s.world.minutes-1,earned.seal),null);
 next();choose('success');const repeat=witness(6,'assume',{...details,boundedVariation});A.equal(living.assume(s,{...repeat,minutes:20}).formed,true);
 A.equal(rows().at(-1).source.manuscriptGuidance,undefined);A.equal(rows().at(-1).source.techniqueAptitude,undefined);
 A.deepEqual(living.historicalAdaptiveTechnique(s,get(),s.world.minutes,earned.seal),known);
 const forged=structuredClone(get()),bad=forged.originalBodyLivingPhysiques.expressions[0];
 bad.source.manuscriptGuidance.transferSeal='foreign';bad.seal=hash(bad.source);A.equal(living.verify(s,forged),false);
 A.equal(living.verify(s,get()),true);A.equal(s.rngState,777);A.equal(s.player.stamina,99);
});
