'use strict';
// #189 P6: bounded post-formation structural control, not learned spells.
// Separate scope identity and actual demonstration; no writable XP/rank.
const C=require('./core'),E=require('../engine'),R=require('./capability-response'),Law=require('./higher-architecture-shared-original-law'),Build=require('./build'),Depth=require('./arcane-architecture-depth');
const {DEGREES}=require('./scoped-capability-mastery'),hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ORIGIN='candidate-player-arcane-structural-control-v1',WITNESS='witnessed-player-arcane-structural-control-v1';
const DEFINITIONS=Object.freeze({
 core:{stage:0,rite:'core',aptitude:'concurrentMana',roles:['resting-core','intake','retention'],observations:['actualCoreIntake','actualCoreRetention','actualCoreRelease']},
 first:{stage:1,rite:'circle1',aptitude:'spellReconstruction',roles:['resting-channel','outflow','return'],observations:['actualSingleChannelFlow','actualSingleChannelReturn','actualCoreIsolation']},
 dual:{stage:2,key:'earnedSecond',aptitude:'concurrentMana',roles:['resting-junction','channel-one','channel-two'],observations:['actualSeparateChannelResponses','actualDualChannelBalance','actualCrossChannelIsolation']},
 matrix:{stage:3,key:'earnedMatrix',aptitude:'concurrentMana',roles:['channel-one','channel-two','channel-three'],observations:['actualThreeChannelResonance','actualMatrixFeedback','actualMatrixIsolation']},
 dynamic:{stage:4,key:'earnedFourth',aptitude:'spellReconstruction',observations:['actualLiveReconfiguration','actualFeedbackIsolation','actualControlledReturn']},
 field:{stage:5,key:'earnedFifth',aptitude:'concurrentMana',observations:['actualMeasuredBoundary','actualAmbientCounterpressure','actualFeedbackIsolation']},
 living:{stage:6,key:'earnedSixth',aptitude:'tissue',roles:['resting-tissue','mana-interface','sensory-response','overload-isolation'],observations:['actualTissueResponse','actualSensoryRouting','actualBiologicalOverload','actualSafeTissueReturn']},
 astral:{stage:7,key:'earnedSeventh',aptitude:'soulThread',roles:['disconnected','astral-link','identity-boundary','feedback-isolation'],observations:['actualLocalLayerResponse','actualIdentityBoundary','actualSafeDisconnection','actualAstralInterference']},
 law:{stage:8,key:'earnedEighth',aptitude:'spellReconstruction',roles:['inactive-model','manifestation','energy-boundary','counterexample'],observations:['lawManifestation','observedLawLimit','actualEnergySupplyBoundary','actualLocalCounterexample']},
 lattice:{stage:3,bridge:'circleLattice',aptitude:'concurrentMana',roles:['matrix-baseline','three-channel-feedback','oscillation-damping','isolated-return'],observations:['actualThreeChannelFeedback','actualOscillationDamping','actualStableMatrixReturn']},
 fieldMatrix:{stage:5,bridge:'fieldMatrix',aptitude:'concurrentMana',roles:['matrix-baseline','field-boundary','ambient-coupling','feedback-isolation'],observations:['actualMatrixFieldCoherence','actualAmbientCounterpressure','actualFeedbackIsolation','actualFieldWithdrawal']},
 astralCircuit:{stage:7,bridge:'astralCircuit',aptitude:'soulThread',roles:['disconnected','linked-circuit','identity-boundary','isolated-return'],observations:['actualLocalLayerResponse','actualIdentityBoundary','actualSafeDisconnection','actualCircuitContinuity']},
 network:{stage:9,key:'earnedNinth',aptitude:'concurrentMana',roles:['isolated-interface','network-coupling','feedback-isolation','collapse-containment'],observations:['physicalNetwork','feedbackIsolation','networkIsolation','actualCouplingResponse','actualCollapseBoundary','actualSafeWithdrawal','actualAccessAndEnergyLimit']}
});
const actor=s=>s.player.capabilityProfile.grouped.source.actorId;
// Derived only from roots already replayed by the original formation owner.
function formation(s,root,application){
 const sp=DEFINITIONS[application];if(!sp)return null;
 if(sp.bridge){
  const m=application==='lattice'?root.circleLattice?.earned:root[sp.bridge];
  if(!m||m.after!==sp.stage||!m.sourceSeals?.length)return null;
  const prior=application==='fieldMatrix'?root.earnedFifth:application==='astralCircuit'?root.earnedSeventh:root.earnedMatrix;
  if(!prior)return null;
  const site=application==='lattice'?null:s.table.arcaneArchitecture.higherCircles.circles[sp.stage].source.location;
  return {...prior,sourceSeal:m.sourceSeals.at(-1),completedMinute:m.completedMinute,scope:structuredClone(m.scope),
   bridge:{name:m.name,completedMinute:m.completedMinute,sourceSeals:[...m.sourceSeals]},site};
 }
 if(sp.rite){
  const row=s.table?.powerPhysiology?.arcane?.candidateRites?.find(r=>r.source.target===sp.rite);
  if(!row||!root.earnedEarlyStructures.includes(sp.rite))return null;
  return {sourceSeal:row.seal,completedMinute:row.source.started+180,scope:{channels:sp.stage,geometry:row.source.geometry}};
 }
 const a=root[sp.key];if(!a)return null;
 if(application==='dual'||application==='matrix')return {...a,scope:{channels:sp.stage,geometry:application==='dual'?a.formation.integratedDesign:a.formation.matrixGeometry}};
 return a;
}
function bridgeScope(a,application){
 const sp=DEFINITIONS[application];
 return {application,stage:sp.stage,formationSeal:a.sourceSeal,architectureScope:structuredClone(a.scope),
  ...(a.site?{site:a.site}:{}),...(application==='astralCircuit'?{layer:structuredClone(a.layer)}:{}),
  aptitude:sp.aptitude,bridge:structuredClone(a.bridge)};
}
function scope(s,root,d,minute){
 const sp=DEFINITIONS[d?.application],a=formation(s,root,d?.application);
 if(!a||a.completedMinute>minute||d.formationSeal!==a.sourceSeal||!eq(d.architectureScope,a.scope)||
 !sp.observations.every(k=>prose(d[k]))||d.noNewStructureSpellOrExternalEffect!==true)return null;
 if(!require('../world/lived-places').location(s,d.location))return null;
 if(sp.bridge){
  if(!eq(d.bridgeSourceSeals,a.bridge.sourceSeals)||d.noDuplicateStructureOrBenefit!==true||a.site&&d.location!==a.site)return null;
  if(d.application==='lattice'&&d.matrixFormationSeal!==a.scope.matrixFormationSeal)return null;
  if(d.application==='fieldMatrix'&&d.measuredRadiusMetres!==a.scope.radiusMetres)return null;
  if(d.application==='astralCircuit'&&!require('./arcane-higher-circles').structuralScopeProof(s,7,d,minute,a))return null;
  return bridgeScope(a,d.application);
 }
 if(d.application==='field'&&(d.measuredRadiusMetres!==a.scope.radiusMetres||!prose(d.actualFieldWithdrawal)))return null;
 if(d.application==='living'){
  const tissue=require('./meridian-physique-capability').anatomy(s,d.anatomySource);
  if(!eq(tissue,a.anatomy)||d.noNewTraitOrganOrHealing!==true)return null;
 }
 if(sp.stage>=7&&!require('./arcane-higher-circles').structuralScopeProof(s,sp.stage,d,minute,a))return null;
 return {application:d.application,stage:sp.stage,formationSeal:a.sourceSeal,architectureScope:structuredClone(a.scope),
 ...(['field','astral','law','network'].includes(d.application)?{site:d.location}:{}),
 ...(d.application==='astral'?{layer:structuredClone(a.layer)}:d.application==='law'?{law:structuredClone(a.law)}:d.application==='network'?{network:structuredClone(a.network)}:{}),...(d.application==='living'?{anatomy:structuredClone(a.anatomy)}:{}),aptitude:sp.aptitude};
}
function exercise(d,a){
 const roles=DEFINITIONS[a.application].roles,v=d.controlOrder,n=roles?.length??(a.application==='dynamic'?a.architectureScope.channels:4);
 // Named roles are sampled regulation/countertest points, not added
 // anatomical channels or a claim of reversed biological flow.
 const validPoint=x=>roles?roles.includes(x):int(x,1,n);
 if(roles&&(!prose(d.actualRoleResponses)||!prose(d.actualRestorationToBaseline)||v?.[0]!==roles[0]))return null;
 if(!int(d.load,1,3)||!['basic','adapted','integrated','independent'].includes(d.mode)||
 !Array.isArray(v)||v.length<3||v.length>8||!v.every(validPoint)||
 v[0]!==v.at(-1)||v.some((x,i)=>i&&x===v[i-1])||!prose(d.actualCountertest)||
 !prose(d.actualLoadBoundary)||d.unassisted!==true||
 typeof d.interference!=='string'||!['baseline','ambient-shift','interruption'].includes(d.interference))return null;
 if(d.mode==='basic'&&(v.length!==3||new Set(v).size!==2))return null;
 if(d.mode==='adapted'&&(d.interference==='baseline'||!prose(d.actualAdaptation)))return null;
 if(['integrated','independent'].includes(d.mode)&&
 (new Set(v).size!==n||!prose(d.actualConcurrentControl)||!prose(d.actualSafeIsolation)))return null;
 // Additional countertests belong to the actual higher-circle function.
 if(a.bridge&&(!prose(d.actualCoupledComponentResponse)||!prose(d.actualIndependentReturnCountertest)))return null;
 if(a.stage===7&&(!prose(d.actualIdentityContinuityThroughout)||!prose(d.actualDisconnectedState)))return null;
 if(a.stage===8&&(!prose(d.actualBoundedModelComparison)||!prose(d.actualNoEffectBeyondLimit)))return null;
 if(a.stage===9&&(!prose(d.actualIsolatedInterfaceState)||!prose(d.actualNoUnaccountedDraw)))return null;
 if(a.stage>=7&&d.mode==='adapted'&&!prose(d.actualChangedStructuralCondition))return null;
 if(a.stage>=7&&['integrated','independent'].includes(d.mode)&&!prose(d.actualCombinedFailureCountertest))return null;
 if(d.mode==='independent'&&(!prose(d.actualIndependentDesign)||eq(v,[...v].reverse())||d.interference==='baseline'))return null;
 const loads=d.compoundLoads;
 if(loads!==undefined){
  // Two real closed regulation loops within one bounded session. All
  // original roles and safe isolation remain necessary; this is an
  // explicit source-witnessed alternative, not a free mastery level.
  const pivot=v.findIndex((x,i)=>i>0&&i<v.length-1&&x===v[0]);
  if(d.mode!=='integrated'||d.interference==='baseline'||!Array.isArray(loads)||loads.length!==2||
   !loads.every(x=>int(x,1,3))||loads[0]===loads[1]||Math.max(...loads)!==d.load||
   pivot<2||v.length-pivot<3||!prose(d.actualDistinctLoadReturns)||
   eq(v.slice(0,pivot+1),v.slice(pivot))||v.slice(pivot+1,-1).includes(v[0]))return null;
 }
 return {mode:d.mode,load:d.load,interference:d.interference,order:[...v],...(loads?{compoundLoads:[...loads]}:{})};
}
function mastery(rows,a,minute){
 // An actual earned interstitial already demonstrates reliable basics.
 // Do not count its integrated construction as repeated stable practice,
 // innovation or a second paid exercise; retain exact original proof.
 const credit=a.bridge&&a.bridge.completedMinute<=minute?a.bridge:null;
 let degree=credit?2:0,proof=credit?[...credit.sourceSeals]:[],lastAdverse=null,stableLoad=0,controlSeals=[],earnedMinute=credit?.completedMinute??null;
 const successes=[],clean=[],innovations=[];
 function raise(n,rs){if(n>degree){degree=n;proof=[...new Set([...proof,...rs.map(r=>r.seal)])];earnedMinute=rs.at(-1).source.completedMinute;}}
 for(const r of rows){const q=r.source;if(q.completedMinute>minute||!eq(q.scope,a))continue;
  raise(1,[r]);if(!q.check.success){lastAdverse=q.completedMinute;stableLoad=0;controlSeals=[];continue;}
  raise(2,[r]);const e=q.exercise,prior=successes.find(x=>eq(x.source.exercise,e));
  if(prior)raise(3,[prior,r]);
  const varied=successes.find(x=>x.source.exercise.load!==e.load&&x.source.exercise.mode==='basic');
  if(degree>=3&&varied)raise(4,[varied,r]);
  const strong=['strong','exceptional'].includes(q.check.degree),safe=strong&&q.stabilityAfter===q.stabilityBefore;
  if(e.compoundLoads&&safe&&q.check.degree==='exceptional'){
   raise(5,[r]);raise(6,[r]);
   if(e.load>=stableLoad){stableLoad=e.load;controlSeals=[r.seal];}
  }
  const other=clean.find(x=>x.source.exercise.load!==e.load&&(lastAdverse===null||x.source.started>=lastAdverse));
  if(degree>=4&&safe&&other){raise(5,[other,r]);const bound=Math.max(other.source.exercise.load,e.load);
   if(bound>=stableLoad){stableLoad=bound;controlSeals=[other.seal,r.seal];}}
  if(degree>=5&&safe&&e.mode==='adapted'&&stableLoad>=e.load)raise(6,[r]);
  if(degree>=6&&safe&&e.mode==='integrated'&&!e.compoundLoads&&stableLoad>=e.load)raise(7,[r]);
  if(degree>=7&&safe&&e.mode==='independent'&&stableLoad>=e.load&&!successes.some(x=>x.source.exercise.mode==='integrated'&&eq(x.source.exercise.order,e.order))){
   const repeated=innovations.find(x=>eq(x.source.exercise.order,e.order)&&x.source.exercise.interference!==e.interference&&
    x.source.exercise.load<=e.load&&x.source.check.degree==='exceptional'&&(lastAdverse===null||x.source.started>=lastAdverse));
   raise(8,[r]);if(repeated&&q.check.degree==='exceptional'&&e.load===3)raise(9,[repeated,r]);innovations.push(r);
  }
  successes.push(r);if(safe)clean.push(r);
 }
 return {scope:structuredClone(a),degree,name:DEGREES[degree],sourceSeals:proof,earnedMinute,lastAdverse,stableLoad,controlSeals,
  currentlyApplicable:degree>=5&&stableLoad>0,noNewStageOrTechnique:true};
}
function plan(s,a,e,rows,minute,attribute,rank,stability,actorId='player'){
 const mod=Math.floor((attribute-10)/2)+2*rank;
 // Post-formation control is not another construction rite. Early essential
 // amounts and safe bounded regulation difficulty are candidate calibrations.
 const original=a.application==='lattice'?Law.arcaneFourth('practice',15,attribute,rank,stability):a.stage<=1?{dc:12,energy:1,stamina:1,modifier:mod}:
 a.stage===2?{dc:17,energy:2,stamina:1,modifier:mod+require('./arcane-shared-original-circle-two').stabilityBonus(stability)}:
 a.stage===3?{dc:20,energy:4,stamina:1,modifier:mod+require('./arcane-shared-original-matrix').stabilityBonus(stability)}:
 a.stage===4?Law.arcaneFourth('practice',15,attribute,rank,stability):
 Law.arcaneHigher(require('./arcane-higher-circles').SPEC[a.stage],'practice',15,attribute,rank,stability);
 const prior=mastery(rows,a,minute),profile=R.profile(s,a.aptitude,actorId),command=prior.currentlyApplicable&&e.load<=prior.stableLoad?Math.min(1000,prior.degree*100+100):0;
 // Essential original expenditure is untouched. Additional measured
 // coordination overhead is at most three Mana in this bounded exercise.
 const overhead=e.compoundLoads?e.compoundLoads.reduce((sum,n)=>sum+n,0):e.load,paid=R.cost(original.energy,overhead,profile.score,command);
 let constitutional=0;
 if(require('./congenital-origins').supportsCatalogue(s.table?.realm?.constitutionCatalogueVersion,2)){
  const P=require('./congenital-phenotype'),phenotype=P.actorProfile(s,actorId);
  constitutional=P.prismaticControl(phenotype,a,e)+P.echoControl(phenotype,a,e,rows,minute);
 }
 return {dc:original.dc+e.load-1+(['integrated','independent'].includes(e.mode)?1:0),modifier:original.modifier+constitutional,
  manaSpent:paid,staminaSpent:original.stamina,essentialMana:original.energy,overheadMana:overhead,
  savedMana:original.energy+overhead-paid,command,score:profile.score,controlSeals:command?prior.controlSeals:[]};
}
function witness(s,w,minute,site){
 const d=w?.details;return w?.type==='story'&&d?.origin===WITNESS&&d.actorId===actor(s)&&d.location===site&&
 w.day===E.day({world:{minutes:minute}})&&w.time===E.clock({world:{minutes:minute}})&&prose(w.text);
}
const rows=s=>s.table?.arcaneArchitecture?.candidateStructuralControl??[];
function verify(s,root){
 const list=rows(s);if(!Array.isArray(list)||list.length>480)throw Error('Invalid Arcane structural control archive');
 const history=[],seen=new Set();let last=0;
 const need=x=>{if(!x)throw Error('Arcane structural control source, check or resource proof differs');};
 for(const row of list){
  const x=row?.source;need(x&&row.seal===hash(x)&&x.origin===ORIGIN&&x.actorId===actor(s)&&int(x.started,last,s.world.minutes)&&
   x.completedMinute===x.started+15&&x.completedMinute<=s.world.minutes&&witness(s,x.witness,x.started,x.site)&&
   x.witnessHash===hash(x.witness)&&!seen.has(x.witnessHash)&&int(x.intelligence,1,30)&&int(x.skillBefore?.rank,0,5)&&
   int(x.stabilityBefore,45,100)&&int(x.rngBefore,1,0xffffffff));
  const a=scope(s,root,x.witness.details,x.started),e=a&&exercise(x.witness.details,a);
  need(a&&e&&eq(a,x.scope)&&eq(e,x.exercise));
  const p=plan(s,a,e,history,x.started,x.intelligence,x.skillBefore.rank,x.stabilityBefore);
  const H=require('./arcane-hollow-crown'),funding=H.controlFunding(s,root,a,x.witness,history,p.manaSpent,x.started,x.manaBefore,x.hollowCrownFunding??null),
   personal=funding?.mode==='draw'?funding.debit.source.detachedSpent:p.manaSpent;
  need(eq(funding,x.hollowCrownFunding??null)&&eq(p,x.plan)&&int(x.manaBefore,personal,100000)&&int(x.staminaBefore,p.staminaSpent,100000)&&
   x.manaAfter===x.manaBefore-personal&&x.staminaAfter===x.staminaBefore-p.staminaSpent);
  const rng={rngState:x.rngBefore},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,p.modifier,p.dc)},skill=structuredClone(x.skillBefore);
  E.applySkillPractice(skill,check.success?2:1,Math.floor(x.started/8640));
  const after=Law.arcaneState(a.stage,'practice',0,0,x.stabilityBefore,check);
  need(eq(check,x.check)&&x.rngAfter===rng.rngState&&eq(skill,x.skillAfter)&&x.stabilityAfter===after.stability&&x.localStrain===after.strain&&
   x.rollHash===hash(x.rollEvent)&&x.rollEvent?.type==='roll'&&eq(x.rollEvent.details,check)&&x.rollEvent.day===x.witness.day&&x.rollEvent.time===x.witness.time);
  history.push(row);seen.add(x.witnessHash);last=x.completedMinute;
 }
 require('./arcane-hollow-crown').verifyControlDeliveries(s,history);
 return history;
}
// Readiness is separate from historical mastery. Only re-evaluate the
// exact last source-verified exercise; never infer permission, invent a
// new disturbance or use its old witness as authorization for a new roll.
function scopeAvailability(s,root,list,profile){
 const a=profile.scope,p=s.player,b=s.table?.combatants?.player,minute=s.world.minutes,
  previous=list.findLast(r=>eq(r.source.scope,a));
 const bodyReady=!s.battle&&!s.encounter&&!s.table?.activeTacticalPursuit&&!!b&&b.status==='ok'&&
  Array.isArray(b.wounds)&&b.wounds.every(n=>n===0)&&!b.ward&&!b.candidateMeridianReinforcement&&
  !p.conditions?.length&&b.stamina===p.stamina&&int(p.arcane.coreStability,45,100),
  mortalOrSupportedPlane=!s.world.planeId||s.world.planeId==='mortal';
 let scopeMatches=false,knownExercise=null;
 if(previous&&mortalOrSupportedPlane){
  try{
   const d={...previous.source.witness.details,location:s.world.location},current=scope(s,root,d,minute),e=current&&exercise(d,current);
   scopeMatches=!!e&&eq(current,a);
   if(scopeMatches&&bodyReady){
    const cost=plan(s,current,e,list,minute,p.attributes.int,p.skills.arcana.rank,p.arcane.coreStability);
    knownExercise={mode:e.mode,load:e.load,...(e.compoundLoads?{compoundLoads:[...e.compoundLoads]}:{}),manaRequired:cost.manaSpent,essentialMana:cost.essentialMana,
     staminaRequired:cost.staminaSpent,overheadSaved:cost.savedMana,affordable:p.mana>=cost.manaSpent&&p.stamina>=cost.staminaSpent};
   }
  }catch{}
 }
 return {application:a.application,formationSeal:a.formationSeal,bodyReady,scopeMatches,knownExercise,
  historicalMastery:profile.degree,currentControl:profile.currentlyApplicable,requiresFreshWitness:true,noSuccessGuaranteed:true};
}
function status(s,root=require('./arcane-early-capability').permanent(s)){
 if(s.mechanicsVersion!==2)throw Error('Candidate structural control required');
 const list=verify(s,root),scopes=[];for(const r of list)if(!scopes.some(x=>eq(x,r.source.scope)))scopes.push(r.source.scope);
 const interstitialMastery=['lattice','fieldMatrix','astralCircuit'].flatMap(application=>{
  const a=formation(s,root,application);return a?[mastery(list,bridgeScope(a,application),s.world.minutes)]:[];
 });
 const profiles=scopes.map(a=>mastery(list,a,s.world.minutes));
 return {profiles,availability:profiles.map(x=>scopeAvailability(s,root,list,x)),interstitialMastery,supportedApplications:Object.keys(DEFINITIONS),noNewStageOrTechnique:true};
}
function work(s,{witnessIndex,...extra}={}){
 return C.atomic(s,t=>{
  if(t.mechanicsVersion!==2||Object.keys(extra).length||!int(witnessIndex,0,t.log.length-1)||t.battle||t.encounter||t.table?.activeTacticalPursuit)throw Error('Safe current Arcane structural control required');
  const root=require('./arcane-early-capability').permanent(t),list=verify(t,root),p=t.player,b=t.table?.combatants?.player,
   minute=t.world.minutes,site=t.world.location,w=structuredClone(t.log[witnessIndex]);
  if(!witness(t,w,minute,site)||list.length>=480||list.some(r=>r.source.witnessHash===hash(w))||minute<(list.at(-1)?.source.completedMinute??0))throw Error('Current unique Arcane control witness required');
  const a=scope(t,root,w.details,minute),e=a&&exercise(w.details,a);
  if(!a||!e||!b||b.status!=='ok'||b.wounds.some(n=>n>0)||b.ward||b.candidateMeridianReinforcement||p.conditions?.length||b.stamina!==p.stamina||
   !int(p.arcane.coreStability,45,100))throw Error('Earned Arcane scope, actual bounded control and safe canonical body required');
  const sp=plan(t,a,e,list,minute,p.attributes.int,p.skills.arcana.rank,p.arcane.coreStability);
  const H=require('./arcane-hollow-crown'),funding=H.controlFunding(t,root,a,w,list,sp.manaSpent,minute,p.mana),
   personal=funding?.mode==='draw'?funding.debit.source.detachedSpent:sp.manaSpent;
  if(p.mana<personal||p.stamina<sp.staminaSpent)throw Error('Insufficient actual Mana or Stamina for structural control');
  const x={origin:ORIGIN,actorId:actor(t),started:minute,completedMinute:minute+15,site,witness:w,witnessHash:hash(w),scope:a,exercise:e,plan:sp,
   intelligence:p.attributes.int,skillBefore:structuredClone(p.skills.arcana),rngBefore:t.rngState,stabilityBefore:p.arcane.coreStability,
   manaBefore:p.mana,staminaBefore:p.stamina,...(funding?{hollowCrownFunding:funding}:{})};
  p.mana-=personal;p.stamina-=sp.staminaSpent;b.stamina=p.stamina;
  x.check=C.check(t,{modifier:sp.modifier,dc:sp.dc,label:'Original bounded Arcane structural control'});
  x.rollEvent=structuredClone(t.log.at(-1));x.rollHash=hash(x.rollEvent);x.rngAfter=t.rngState;
  require('./earned-practice').award(t,{skill:'arcana',check:x.check,risky:true});x.skillAfter=structuredClone(p.skills.arcana);
  const after=Law.arcaneState(a.stage,'practice',0,0,p.arcane.coreStability,x.check);
  p.arcane.coreStability=after.stability;x.stabilityAfter=after.stability;x.localStrain=after.strain;
  x.manaAfter=p.mana;x.staminaAfter=p.stamina;
  t.table.arcaneArchitecture||={};
  (t.table.arcaneArchitecture.candidateStructuralControl||=[]).push({source:x,seal:hash(x)});
  // Commit shared stock only after the actual original action receipt and
  // personal debit exist, inside the same enclosing atomic transaction.
  if(funding?.mode==='draw')require('../world/hollow-crown-ambient-supply').commitPrepared(t,{
   windowSeal:funding.windowSeal,debit:funding.debit,expectedRemaining:funding.debit.source.ambientBefore});
  E.advance(t,15);require('./world').finalizeTime(t,minute);require('./unified').sync(t,{source:'legacy'});
  verify(t,root);
  return {check:x.check,manaSpent:sp.manaSpent,staminaSpent:sp.staminaSpent,savedMana:sp.savedMana,minutes:15,mastery:mastery(rows(t),a,t.world.minutes),noNewStageOrTechnique:true,
   ...(funding?{hollowCrown:{mode:funding.mode,personalManaSpent:personal,ambientManaSpent:sp.manaSpent-personal,
    ...(funding.mode==='calibrate'?{couplingDemonstrated:x.check.success}:{}),noAmbientStorage:true}}:{})};
 });
}
module.exports=Object.freeze({ORIGIN,WITNESS,DEFINITIONS,formation,scope,exercise,mastery,plan,verify,status,work});
