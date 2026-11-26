'use strict';
// Bounded independent Core–IX control in the active original Mana journal.
// No independent resource pool, player skill, forced choice or new spell.
const Shared=require('./arcane-structural-control'),C=require('./core'),E=require('../engine'),
 Law=require('./higher-architecture-shared-original-law');
const ORIGIN='candidate-independent-arcane-structural-control-v1',WITNESS='witnessed-independent-arcane-structural-control-v1';
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
// Only replayed acquisition receipts are eligible. The original higher
// owner has already verified this prefix; never borrow future components.
function formedLayer(s,p,row){
 return row.source.architectureExercise?.protocol==='source-earned-local-seventh-research-v1'?row.source.architectureExercise.access.layer:
  require('./arcane-higher-circles').astralProof(s,row.source.witness.details,row.source.minute,p.actorId);
}
function bridgeScopes(s,p,history,minute){
 const prefix={originalArcaneMatrix:p.originalArcaneMatrix,originalArcaneHigherArchitecture:{sessions:history}},
  milestones=require('./arcane-architecture-depth').intermediates(prefix,minute);
 return milestones.flatMap(m=>{
  const application={'Circle-Lattice Stabilisation':'lattice','Field-Matrix Coherence':'fieldMatrix','Astral Circuit Synthesis':'astralCircuit'}[m.name];
  if(!application)return [];
  const seal=m.sourceSeals.at(-1),formation=history.find(x=>x.seal===seal);
  if(!formation)return [];
  const layer=application==='astralCircuit'?formedLayer(s,p,formation):null;
  return [{application,stage:m.after,formationSeal:seal,architectureScope:structuredClone(m.scope),
   ...(['fieldMatrix','astralCircuit'].includes(application)?{site:formation.source.site}:{}),...(layer?{layer}:{}),aptitude:Shared.DEFINITIONS[application].aptitude,
   bridge:{name:m.name,completedMinute:m.completedMinute,sourceSeals:[...m.sourceSeals]}}];
 });
}
// Earlier formations retain their own geometry and immutable receipt.
const end=q=>q.completedMinute??q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
function earlyScopes(p,stage,minute){
 const rites=p.originalEarlyDisciplinePreparation?.arcane?.sessions||[],core=p.originalArcaneCore;
 const definitions=[
  ['core',0,rites.find(x=>x.seal===core?.originalSourceHash&&x.source.outcome==='ignited'),'geometryAfter'],
  ['first',1,rites.find(x=>x.seal===core?.originalCircleOneSourceHash&&x.source.outcome==='circle-formed'),'geometryAfter'],
  ['dual',2,p.originalArcaneCircleTwo?.sessions.find(x=>x.source.origin==='source-earned-independent-original-arcane-circle-two-v1'&&x.source.stageAfter===2),'originalDesign'],
  ['matrix',3,p.originalArcaneMatrix?.sessions.find(x=>x.source.origin==='source-earned-independent-original-arcane-matrix-three-v1'&&x.source.stageAfter===3),'originalMatrixDesign']
 ];
 return definitions.flatMap(([application,n,row,key])=>row&&stage>=n&&end(row.source)<=minute&&row.source.accepted&&row.source.check?.success&&typeof row.source[key]==='string'&&row.source[key].length>0?
  [{application,stage:n,formationSeal:row.seal,architectureScope:{channels:n,geometry:row.source[key]},aptitude:Shared.DEFINITIONS[application].aptitude}]:[]);
}
function earlierRows(p,owner){
 const all=[p.originalEarlyDisciplinePreparation?.arcane?.manaRests,p.originalArcaneCircleTwo?.sessions,p.originalArcaneMatrix?.sessions];
 return all.slice(0,{early:0,second:1,matrix:2,higher:3}[owner||'higher']).flatMap(x=>x||[]).filter(x=>x.source.origin===ORIGIN);
}
function scope(s,p,state,d,minute,site,history){
 if(['core','first','dual','matrix'].includes(d?.application)){
  const a=earlyScopes(p,state.stage,minute).find(x=>x.application===d.application);
  if(!a||d.formationSeal!==a.formationSeal||!eq(d.architectureScope,a.architectureScope)||
   d.noNewStructureSpellOrExternalEffect!==true||!Shared.DEFINITIONS[d.application].observations.every(k=>prose(d[k])))return null;
  return a;
 }
 if(['lattice','fieldMatrix','astralCircuit'].includes(d?.application)){
  const a=bridgeScopes(s,p,history,minute).find(x=>x.application===d.application),sp=Shared.DEFINITIONS[d.application];
  if(!a||state.stage<a.stage||d.formationSeal!==a.formationSeal||!eq(d.architectureScope,a.architectureScope)||
   !eq(d.bridgeSourceSeals,a.bridge.sourceSeals)||d.noDuplicateStructureOrBenefit!==true||
   d.noNewStructureSpellOrExternalEffect!==true||!sp.observations.every(k=>prose(d[k])))return null;
  if(d.application==='lattice'&&d.matrixFormationSeal!==a.bridge.sourceSeals[0])return null;
  if(d.application==='fieldMatrix'&&(site!==a.site||d.measuredRadiusMetres!==a.architectureScope.radiusMetres))return null;
  if(d.application==='astralCircuit'&&(site!==a.site||!eq(require('./arcane-higher-circles').astralProof(s,d,minute,p.actorId),a.layer)))return null;
  return a;
 }
 const stage={dynamic:4,field:5,living:6,astral:7,law:8,network:9}[d?.application],spec=Shared.DEFINITIONS[d?.application],record=state.stages[stage];
 if(!stage||stage>state.stage||!record?.formationSeal||!record.architecture||
 d.formationSeal!==record.formationSeal||!eq(d.architectureScope,record.architecture.scope)||
 !spec.observations.every(k=>prose(d[k]))||d.noNewStructureSpellOrExternalEffect!==true)return null;
 const form=history.find(x=>x.seal===record.formationSeal);
 if(!form||form.source.minute+form.source.actualMinutes>minute||!form.source.check?.success)return null;
 if(stage===5&&(d.measuredRadiusMetres!==record.architecture.scope.radiusMetres||!prose(d.actualFieldWithdrawal)))return null;
 const layer=stage===7?formedLayer(s,p,form):null;
 if(layer&&!eq(require('./arcane-higher-circles').astralProof(s,d,minute,p.actorId),layer))return null;
 const Arcane=require('./arcane-higher-circles'),fd=form.source.witness?.details,
  anatomy=stage===6?(form.source.architectureExercise?.protocol==='source-earned-personal-sixth-research-v1'?form.source.architectureExercise.access.anatomy:require('./independent-arcane-tissue-source').proof(s,p,fd,form.source.minute)):null,
  law=stage===8?(form.source.architectureExercise?.protocol==='source-earned-local-eighth-research-v1'?form.source.architectureExercise.access.law:Arcane.lawProof(s,fd,form.source.minute,form.source.site,fd.lawRef)):null,
  network=stage===9?(form.source.architectureExercise?.protocol==='source-earned-local-ninth-research-v1'?form.source.architectureExercise.access.network:Arcane.networkProof(s,fd,form.source.minute,form.source.site)):null;
 if(anatomy&&(!eq(require('./independent-arcane-tissue-source').proof(s,p,d,minute),anatomy)||d.noNewTraitOrganOrHealing!==true))return null;
 if(law&&(site!==law.site||!eq(Arcane.lawProof(s,d,minute,site,d.lawRef),law)))return null;
 if(network&&(site!==network.site||!eq(Arcane.networkProof(s,d,minute,site),network)))return null;
 return {application:d.application,stage,formationSeal:record.formationSeal,architectureScope:structuredClone(record.architecture.scope),
 ...([5,7,8,9].includes(stage)?{site}:{}),...(layer?{layer}:{}),...(law?{law}:{}),...(network?{network}:{}),...(anatomy?{anatomy}:{}),aptitude:spec.aptitude};
}
const controlRows=history=>history.filter(x=>x.source.origin===ORIGIN&&x.source.accepted);
// A completed Matrix practitioner can spend an existing autonomous Arcane
// practice day on internal regulation of earned earlier structures.
// Preserve the first protocol for historical replay. V2 prescribes actual
// bounded load variations, intentional internal interruption/restart and
// integrated role exercises; only the original resolved check demonstrates
// performance. No environmental shift, outside witness or invented design.
const INTERNAL_PROTOCOL='internal-variation-v2',HIGHER_PROTOCOL='earned-internal-architecture-v3',SOURCE_PROTOCOL='earned-local-and-tissue-v4',ISOLATED_PROTOCOL='earned-isolated-rehearsal-v5',CONNECTED_PROTOCOL='authorised-connected-basic-v6',VARIED_PROTOCOL='authorised-connected-variation-v7',INTEGRATED_PROTOCOL='authorised-connected-adaptation-integration-v8',INNOVATION_PROTOCOL='authorised-connected-independent-design-v9',PERSONAL_DESIGN_PROTOCOL='earned-personal-independent-design-v10',FIELD_ADVANCED_PROTOCOL='authorised-field-adaptation-integration-v11',FIELD_DESIGN_PROTOCOL='authorised-field-independent-design-v12',PERSONAL_PEAK_PROTOCOL='authorised-personal-distinct-condition-v13',RECOVERY_PROTOCOL='earned-scope-control-recovery-v14',FULL_RECOVERY_PROTOCOL='earned-prior-three-load-restoration-v15';
// The already replayed higher prefix supplies formation identity. Only
// genuinely internal geometry is eligible. Field, tissue, astral, law and
// network scopes cannot substitute a private drill for their source tests.
function higherInternalScopes(s,p,state,history,minute){
 const scopes=earlyScopes(p,state.stage,minute);
 const r=state.stages[4],formed=r?.formationSeal&&history.find(x=>x.seal===r.formationSeal);
 if(state.stage>=4&&formed?.source.accepted&&formed.source.check?.success&&
  end(formed.source)<=minute&&int(r.architecture?.scope?.channels,3,7))
  scopes.push({application:'dynamic',stage:4,formationSeal:r.formationSeal,architectureScope:structuredClone(r.architecture.scope),aptitude:Shared.DEFINITIONS.dynamic.aptitude});
 scopes.push(...bridgeScopes(s,p,history,minute).filter(a=>a.application==='lattice'&&a.stage<=state.stage));
 return scopes;
}
// A past formation proves a measured training boundary, NOT the present
// ambient Mana, weather, permission to influence bystanders or free energy.
// Same verified site and original radius, only self-funded baseline tests.
// Existing living tissue is revalidated at the historical exercise minute.
// Unsupported transformed body plans remain on the explicit witness route.
function sourceScopes(s,p,state,history,q){
 const out=higherInternalScopes(s,p,state,history,q.minute).map(scope=>({scope}));
 const form=stage=>{
  const r=state.stages[stage],row=r?.formationSeal&&history.find(x=>x.seal===r.formationSeal);
  return state.stage>=stage&&row?.source.accepted&&row.source.check?.success&&end(row.source)<=q.minute&&r.architecture?.scope?{r,row}:null;
 };
 const field=form(5);
 if(field&&field.row.source.site===q.site&&int(field.r.architecture.scope.radiusMetres,1,100000)){
  const Places=require('../world/lived-places'),siteProof=Places.originalSiteProof(s,q.site),
   region=Places.verifiedSiteRegion(q.site,siteProof),d=field.row.source.witness?.details;
  if(region&&region===q.offscreenOpportunity.sourceRegionId&&(!siteProof||siteProof.founding.worldMinute<=q.minute)&&
   (prose(d?.measuredRadius)&&prose(d?.ambientCounter)||field.row.source.architectureExercise?.protocol==='source-earned-authorised-fifth-research-v1')){
   const sourceBasis={kind:'historically-measured-local-boundary',formationSeal:field.row.seal,site:q.site,region,siteProof,
    radiusMetres:field.r.architecture.scope.radiusMetres,noCurrentAmbientMeasurementOrExternalDraw:true};
   out.push({scope:{application:'field',stage:5,formationSeal:field.row.seal,architectureScope:structuredClone(field.r.architecture.scope),site:q.site,aptitude:Shared.DEFINITIONS.field.aptitude},sourceBasis});
   for(const a of bridgeScopes(s,p,history,q.minute).filter(x=>x.application==='fieldMatrix'&&x.site===q.site&&x.architectureScope.radiusMetres===sourceBasis.radiusMetres))
    out.push({scope:a,sourceBasis:{...sourceBasis,bridgeSourceSeals:[...a.bridge.sourceSeals]}});
  }
 }
 const living=form(6),before=x=>Number.isSafeInteger(end(x.source))&&end(x.source)<=q.minute;
 const altered=(p.originalHumanEvolution?.rows||[]).some(x=>before(x)&&x.source.check?.success)||
  (p.originalOriginIntegrations?.rows||[]).some(x=>before(x)&&x.source.step===8&&x.source.check?.success)||
  (p.originalBodyLivingPhysiques?.sessions||[]).some(x=>before(x)&&x.source.kind==='form'&&x.source.check?.success&&x.source.cycle===7);
 if(living&&!altered){
  const Tissue=require('./independent-arcane-tissue-source'),d=living.row.source.witness?.details,
   access=living.row.source.architectureExercise?.protocol==='source-earned-personal-sixth-research-v1'?living.row.source.architectureExercise.access:null,
   anatomySource=access?.anatomySource??d?.anatomySource;
  try{
   const anatomy=access?.anatomy??Tissue.proof(s,p,d,living.row.source.minute),current=Tissue.anatomy(s,p,anatomySource,q.minute);
   if(eq(anatomy,current))out.push({scope:{application:'living',stage:6,formationSeal:living.row.seal,architectureScope:structuredClone(living.r.architecture.scope),anatomy,aptitude:Shared.DEFINITIONS.living.aptitude},
    sourceBasis:{kind:'revalidated-existing-personal-tissue',formationSeal:living.row.seal,anatomySource:structuredClone(anatomySource),anatomy:current,noNewOrganTraitHealingOrConduit:true}});
  }catch(e){/* Unavailable anatomy is not an autonomous opportunity. */}
 }
 return out;
}
// Historical higher formation is not current planar access, law
// manifestation or network permission. Rehearse ONLY disconnected
// internal roles under a distinct mastery scope; never credit the
// externally coupled application or its command efficiency.
function isolatedScopes(s,p,state,history,q){
 const Places=require('../world/lived-places'),Arcane=require('./arcane-higher-circles'),
  out=sourceScopes(s,p,state,history,q),siteProof=Places.originalSiteProof(s,q.site),
  region=Places.verifiedSiteRegion(q.site,siteProof);
 if(!region||region!==q.offscreenOpportunity.sourceRegionId||siteProof&&siteProof.founding.worldMinute>q.minute)return out;
 for(const [stage,application] of [[7,'astral'],[8,'law'],[9,'network']]){
  const r=state.stages[stage],row=r?.formationSeal&&history.find(x=>x.seal===r.formationSeal);
  if(state.stage<stage||!row?.source.accepted||!row.source.check?.success||end(row.source)>q.minute||
   row.source.site!==q.site||!r.architecture?.scope)continue;
  const access=row.source.architectureExercise?.access,reference=stage===7?access?.astralReference:stage===8?access?.lawReference:null;
  // Standing-reference formation has no daily observation row. Recover the
  // original installation witness by exact seal; the formation prefix has
  // already verified its historical access, not a current permission.
  const referenceRows=stage===7?s.table?.realm?.arcaneAstralResearchReferences:stage===8?s.table?.realm?.arcaneLawResearchReferences:null,
   referenceDetails=reference&&referenceRows?.find(x=>x.seal===reference.referenceSeal&&x.source.actorId===p.actorId)?.source.witness.details;
  const d=row.source.witness?.details??(stage===7?p.originalArcaneAstralOpportunities?.find(x=>x.seal===access?.opportunitySeal)?.source.witness.details:stage===8?p.originalArcaneLawOpportunities?.find(x=>x.seal===access?.opportunitySeal)?.source.witness.details:undefined)??referenceDetails;
  try{
   const proof=stage===7?formedLayer(s,p,row):
    stage===8?(row.source.architectureExercise?.protocol==='source-earned-local-eighth-research-v1'?row.source.architectureExercise.access.law:Arcane.lawProof(s,d,row.source.minute,q.site,d.lawRef)):(row.source.architectureExercise?.protocol==='source-earned-local-ninth-research-v1'?row.source.architectureExercise.access.network:Arcane.networkProof(s,d,row.source.minute,q.site));
   // Astral and Law registry origins still have to exist at the exercise
   // minute. Historical network topology is NOT current network status.
   if(stage===7&&!eq(proof,Arcane.astralProof(s,d,q.minute,p.actorId))||
    stage===8&&!eq(proof,Arcane.lawProof(s,d,q.minute,q.site,d.lawRef)))continue;
   const sourceBasis={kind:'isolated-historical-architecture-rehearsal',formationSeal:row.seal,site:q.site,region,siteProof,
    historicalProof:proof,noLiveConnectionOrExternalEffect:true,noExternalAccessPermissionOrDraw:true};
   const a={application,stage,formationSeal:row.seal,architectureScope:structuredClone(r.architecture.scope),site:q.site,
    ...(stage===7?{layer:proof}:stage===8?{law:proof}:{network:proof}),aptitude:Shared.DEFINITIONS[application].aptitude,isolatedRehearsal:true};
   out.push({scope:a,sourceBasis});
   if(stage===7)for(const bridge of bridgeScopes(s,p,history,q.minute).filter(x=>x.application==='astralCircuit'&&x.site===q.site&&eq(x.layer,proof))){
    const {bridge:milestone,...identity}=bridge;
    out.push({scope:{...identity,isolatedRehearsal:true},sourceBasis:{...sourceBasis,bridgeSourceSeals:[...milestone.sourceSeals]}});
   }
  }catch(e){/* Unavailable or altered source does not grant an opportunity. */}
 }
 return out;
}
// A fresh source-owned survey and access window authorise one paid
// baseline test of the same earned interface. This is not isolated rehearsal,
// an environmental energy debit, or evidence of an unobserved adaptation.
function connectedScopes(s,p,state,history,q){
 const Arcane=require('./arcane-higher-circles'),out=[];
 for(const [stage,application,key,protocol,field] of [
  [7,'astral','originalArcaneAstralOpportunities','source-earned-local-seventh-research-v1','layer'],
  [8,'law','originalArcaneLawOpportunities','source-earned-local-eighth-research-v1','law'],
  [9,'network','originalArcaneNetworkOpportunities','source-earned-local-ninth-research-v1','network']]){
  const r=state.stages[stage],row=r?.formationSeal&&history.find(x=>x.seal===r.formationSeal);
  if(state.stage<stage||!row?.source.accepted||!row.source.check?.success||end(row.source)>q.minute||
   row.source.site!==q.site||!r.architecture?.scope||!p[key]?.length&&!(stage===7&&s.table?.realm?.arcaneAstralResearchReferences?.length||stage===8&&s.table?.realm?.arcaneLawResearchReferences?.length||stage===9&&s.table?.realm?.arcaneNetworkResearchReferences?.length))continue;
  const access=(stage===7?require('./independent-arcane-astral-opportunities'):
   stage===8?require('./independent-arcane-law-opportunities'):require('./independent-arcane-network-opportunities')).at(s,p,q);
  if(!access)continue;
  const d=row.source.witness?.details,proof=row.source.architectureExercise?.protocol===protocol?row.source.architectureExercise.access[field]:
   stage===7?formedLayer(s,p,row):stage===8?Arcane.lawProof(s,d,row.source.minute,q.site,d.lawRef):Arcane.networkProof(s,d,row.source.minute,q.site);
  if(!eq(proof,access[field]))continue;
  const scope={application,stage,formationSeal:row.seal,architectureScope:structuredClone(r.architecture.scope),site:q.site,
   [field]:proof,aptitude:Shared.DEFINITIONS[application].aptitude},
   sourceBasis={kind:'fresh-authorised-connected-baseline',formationSeal:row.seal,access,noNewSpellTransitRewriteOwnershipOrExternalDraw:true};
  out.push({scope,sourceBasis});
  if(stage===7)for(const a of bridgeScopes(s,p,history,q.minute).filter(x=>x.application==='astralCircuit'&&x.site===q.site&&eq(x.layer,proof)))
   out.push({scope:a,sourceBasis:{...sourceBasis,bridgeSourceSeals:[...a.bridge.sourceSeals]}});
 }
 return out;
}
// The baseline opportunity does NOT imply permission for additional load.
// A separately observed load envelope must be explicit in that day's
// original survey. Keep V6 replay unchanged; V7 can earn IV/V only.
function variedConnectedScopes(s,p,state,history,q){
 return connectedScopes(s,p,state,history,q).flatMap(x=>{
  const stage=x.scope.stage,key={7:'originalArcaneAstralOpportunities',8:'originalArcaneLawOpportunities',9:'originalArcaneNetworkOpportunities'}[stage],
   row=p[key]?.find(r=>r.seal===x.sourceBasis.access.opportunitySeal),d=row?.source.witness?.details;
  if(d?.authorisedConnectedControlLoad!==2||d.actualLoadEnvelopeVerified!==true||
   !prose(d.actualLoadEnvelope)||!prose(d.actualLoadVariationCountertest)||!prose(d.actualReturnAtBothLoads))return [];
  return [{...x,sourceBasis:{...x.sourceBasis,kind:'fresh-authorised-connected-load-variation',
   loadAuthorisation:{opportunitySeal:row.seal,maximum:2,actualLoadEnvelope:d.actualLoadEnvelope,
    actualLoadVariationCountertest:d.actualLoadVariationCountertest,actualReturnAtBothLoads:d.actualReturnAtBothLoads}}}];
 });
}
// Actual prescribed interruption/restart and combined-role countertests
// need an additional same-day authorisation beyond the load envelope.
// Never infer an ambient shift, changed law or failing network from rank.
function advancedConnectedScopes(s,p,state,history,q,previous){
 return variedConnectedScopes(s,p,state,history,q).flatMap(x=>{
  const a=x.scope,m=Shared.mastery(previous,a,q.minute),key={7:'originalArcaneAstralOpportunities',8:'originalArcaneLawOpportunities',9:'originalArcaneNetworkOpportunities'}[a.stage],
   row=p[key]?.find(r=>r.seal===x.sourceBasis.access.opportunitySeal),d=row?.source.witness?.details;
  if(m.degree<5||m.degree>=7||!m.currentlyApplicable||m.stableLoad<1)return [];
  const mode=m.degree===5?'adapted':'integrated';
  if(!Array.isArray(d?.authorisedConnectedExercises)||!d.authorisedConnectedExercises.includes(mode)||
   d.authorisedConnectedExercises.some(v=>!['adapted','integrated'].includes(v))||
   d.actualCombinedRoleEnvelopeVerified!==true||!prose(d.actualCombinedRoleEnvelope)||
   !prose(d.actualCombinedFailureCountertest)||!prose(d.actualSafeCombinedReturn))return [];
  if(mode==='adapted'&&(d.authorisedPlannedInterruption!==true||!prose(d.actualInterruptionBoundary)||!prose(d.actualSafeRestartCountertest)))return [];
  const sourceBasis={...x.sourceBasis,kind:'fresh-authorised-connected-advanced-control',
   advancedAuthorisation:{opportunitySeal:row.seal,mode,actualCombinedRoleEnvelope:d.actualCombinedRoleEnvelope,
    actualCombinedFailureCountertest:d.actualCombinedFailureCountertest,actualSafeCombinedReturn:d.actualSafeCombinedReturn,
    ...(mode==='adapted'?{plannedInterruption:true,actualInterruptionBoundary:d.actualInterruptionBoundary,actualSafeRestartCountertest:d.actualSafeRestartCountertest}:{})}};
  return [{scope:a,sourceBasis}];
 });
}
// A load-three experiment is distinct from previously permitted loads.
// The actor's proposed sequence is derived from their own verified scope,
// excluding earlier successful integrated orders. The survey authorises
// a countertest, not its successful outcome or a new spell.
function innovationConnectedScopes(s,p,state,history,q,previous,fieldCandidates=null){
 return (fieldCandidates??connectedScopes(s,p,state,history,q)).flatMap(x=>{
  const a=x.scope,m=Shared.mastery(previous,a,q.minute),key={5:'originalArcaneFieldOpportunities',7:'originalArcaneAstralOpportunities',8:'originalArcaneLawOpportunities',9:'originalArcaneNetworkOpportunities'}[a.stage],
   row=p[key]?.find(r=>r.seal===x.sourceBasis.access.opportunitySeal),d=row?.source.witness?.details;
  if(m.degree<7||m.degree>=9||d?.authorisedConnectedControlLoad!==3||d.actualLoadEnvelopeVerified!==true||
   !prose(d.actualLoadEnvelope)||!prose(d.actualLoadVariationCountertest)||!prose(d.actualReturnAtAllThreeLoads)||
   d.authorisedIndependentDesignExperiment!==true||!prose(d.actualNovelDesignTestBoundary)||!prose(d.actualCombinedFailureCountertest)||
   !prose(d.actualSafeCombinedReturn))return [];
  const roles=Shared.DEFINITIONS[a.application].roles??[1,2,3,4],prior=previous.filter(r=>eq(r.source.scope,a)&&r.source.completedMinute<=q.minute),
   successes=prior.filter(r=>r.source.check?.success),clean=successes.filter(r=>(m.lastAdverse===null||r.source.started>=m.lastAdverse)&&
    ['strong','exceptional'].includes(r.source.check.degree)&&r.source.stabilityBefore===r.source.stabilityAfter);
  let exercise,designSeal=null;
  if(!m.currentlyApplicable||m.stableLoad<3){
   // Establish stable three-load control first, including recovery after
   // adverse checks. No innovation credit from basic load work.
   const load=clean.some(r=>r.source.exercise.load===3)?1:3;
   exercise={mode:'basic',load,interference:'baseline',order:[roles[0],roles[1],roles[0]]};
  }else{
   const interference=d.authorisedIndependentCondition;
   if(!['interruption','ambient-shift'].includes(interference)||!prose(d.actualChangedStructuralCondition)||
    !prose(d.actualConditionCountertest))return [];
   if(interference==='interruption'&&(d.authorisedPlannedInterruption!==true||!prose(d.actualSafeRestartCountertest)))return [];
   if(interference==='ambient-shift'&&(d.actualMeasuredAmbientShift!==true||!prose(d.actualAmbientShiftMeasurement)))return [];
   const tail=roles.slice(1),permutations=[];
   for(let i=0;i<tail.length;i++)for(let j=0;j<tail.length;j++)if(j!==i){
    const order=[roles[0],tail[i],tail[j],...tail.filter((_,k)=>k!==i&&k!==j),roles[0]];
    if(!successes.some(r=>r.source.exercise.mode==='integrated'&&eq(r.source.exercise.order,order))&&!eq(order,[...order].reverse()))permutations.push(order);
   }
   if(!permutations.length)return [];
   const earlier=clean.find(r=>r.source.exercise.mode==='independent'&&permutations.some(o=>eq(o,r.source.exercise.order)));
   const designKey=hash({actorId:p.actorId,formationSeal:a.formationSeal,application:a.application});
   const order=earlier?.source.exercise.order??permutations[parseInt(designKey.slice(0,8),16)%permutations.length];
   designSeal=hash({actorId:p.actorId,scope:a,order});
   // A second exceptional result needs a distinct actual condition.
   if(m.degree===8&&clean.some(r=>r.source.exercise.mode==='independent'&&eq(r.source.exercise.order,order)&&
    r.source.check.degree==='exceptional')&&!clean.some(r=>r.source.exercise.mode==='independent'&&eq(r.source.exercise.order,order)&&
    r.source.check.degree==='exceptional'&&r.source.exercise.interference!==interference))return [];
   exercise={mode:'independent',load:3,interference,order:[...order]};
  }
  return [{scope:a,exercise,sourceBasis:{...x.sourceBasis,kind:fieldCandidates?'fresh-authorised-field-independent-design':'fresh-authorised-connected-independent-design',
   innovationAuthorisation:{opportunitySeal:row.seal,maximum:3,designSeal,actualLoadEnvelope:d.actualLoadEnvelope,
    actualLoadVariationCountertest:d.actualLoadVariationCountertest,actualReturnAtAllThreeLoads:d.actualReturnAtAllThreeLoads,
    actualNovelDesignTestBoundary:d.actualNovelDesignTestBoundary,actualCombinedFailureCountertest:d.actualCombinedFailureCountertest,
    actualSafeCombinedReturn:d.actualSafeCombinedReturn,...(designSeal?{condition:exercise.interference,
     actualChangedStructuralCondition:d.actualChangedStructuralCondition,actualConditionCountertest:d.actualConditionCountertest,
     ...(exercise.interference==='interruption'?{actualSafeRestartCountertest:d.actualSafeRestartCountertest}:{actualAmbientShiftMeasurement:d.actualAmbientShiftMeasurement})}:{})}}}];
 });
}
// A personal exercise can deliberately interrupt and restart an already
// earned architecture without asserting any outside environmental change.
// Do not award IX from two nominally different versions of that same task.
function personalDesignScopes(s,p,state,history,q,previous){
 const candidates=state.controlOwner==='matrix'?earlyScopes(p,3,q.minute).map(scope=>({scope})):sourceScopes(s,p,state,history,q);
 return candidates.flatMap(({scope:a,sourceBasis})=>{
  if(!['core','first','dual','matrix','dynamic','lattice','living'].includes(a.application))return [];
  const m=Shared.mastery(previous,a,q.minute);
  if(m.degree<7||m.degree>=8)return [];
  const roles=Shared.DEFINITIONS[a.application].roles??Array.from({length:a.architectureScope.channels},(_,i)=>i+1),
   prior=previous.filter(r=>eq(r.source.scope,a)&&r.source.completedMinute<=q.minute),
   successes=prior.filter(r=>r.source.check?.success),
   clean=successes.filter(r=>(m.lastAdverse===null||r.source.started>=m.lastAdverse)&&['strong','exceptional'].includes(r.source.check.degree)&&r.source.stabilityBefore===r.source.stabilityAfter);
  let exercise,designSeal=null;
  if(!m.currentlyApplicable||m.stableLoad<3){
   const load=clean.some(r=>r.source.exercise.load===3)?1:3;
   exercise={mode:'basic',load,interference:'baseline',order:[roles[0],roles[1],roles[0]]};
  }else{
   const tail=roles.slice(1),orders=[];
   for(let i=0;i<tail.length;i++)for(let j=0;j<tail.length;j++)if(i!==j){
    const order=[roles[0],tail[i],tail[j],...tail.filter((_,k)=>k!==i&&k!==j),roles[0]];
    if(!successes.some(r=>r.source.exercise.mode==='integrated'&&eq(r.source.exercise.order,order))&&!eq(order,[...order].reverse()))orders.push(order);
   }
   if(!orders.length)return [];
   const key=hash({actorId:p.actorId,formationSeal:a.formationSeal,application:a.application});
   const order=orders[parseInt(key.slice(0,8),16)%orders.length];
   designSeal=hash({actorId:p.actorId,scope:a,order});
   exercise={mode:'independent',load:3,interference:'interruption',order};
  }
  return [{scope:a,exercise,sourceBasis:{kind:'earned-personal-independent-design',formationSeal:a.formationSeal,
   ...(sourceBasis?{underlyingSource:sourceBasis}:{}),designSeal,maximum:3,noExternalConditionOrDraw:true,
   prescribedInternalStopRestartOnly:true}}];
 });
}
// Historical measured radius supports limited self-funded baseline only.
// A fresh exact-radius local observation and explicit authorised advanced
// exercise are needed before a field or field-matrix can progress past V.
function fieldAdvancedScopes(s,p,state,history,q,previous){
 if(!p.originalArcaneFieldOpportunities?.length)return [];
 const access=require('./independent-arcane-field-opportunities').at(s,p,q);
 if(!access)return [];
 const row=p.originalArcaneFieldOpportunities.find(r=>r.seal===access.opportunitySeal),d=row?.source.witness?.details;
 if(d?.authorisedConnectedControlLoad!==2||d.actualLoadEnvelopeVerified!==true||
  !prose(d.actualLoadEnvelope)||!prose(d.actualLoadVariationCountertest)||!prose(d.actualReturnAtBothLoads)||
  !Array.isArray(d.authorisedConnectedExercises)||d.authorisedConnectedExercises.some(v=>!['adapted','integrated'].includes(v))||
  d.actualCombinedRoleEnvelopeVerified!==true||!prose(d.actualCombinedRoleEnvelope)||
  !prose(d.actualCombinedFailureCountertest)||!prose(d.actualSafeCombinedReturn))return [];
 return sourceScopes(s,p,state,history,q).flatMap(({scope:a,sourceBasis})=>{
  if(!['field','fieldMatrix'].includes(a.application)||a.site!==access.site||a.architectureScope.radiusMetres!==access.radiusMetres)return [];
  const m=Shared.mastery(previous,a,q.minute);
  if(m.degree<5||m.degree>=7||!m.currentlyApplicable||m.stableLoad<1)return [];
  const mode=m.degree===5?'adapted':'integrated';
  if(!d.authorisedConnectedExercises.includes(mode)||mode==='adapted'&&(d.authorisedPlannedInterruption!==true||
   !prose(d.actualInterruptionBoundary)||!prose(d.actualSafeRestartCountertest)))return [];
  return [{scope:a,sourceBasis:{kind:'fresh-authorised-field-advanced-control',underlyingSource:sourceBasis,access,
   loadAuthorisation:{maximum:2,actualLoadEnvelope:d.actualLoadEnvelope,actualLoadVariationCountertest:d.actualLoadVariationCountertest,actualReturnAtBothLoads:d.actualReturnAtBothLoads},
   advancedAuthorisation:{mode,actualCombinedRoleEnvelope:d.actualCombinedRoleEnvelope,actualCombinedFailureCountertest:d.actualCombinedFailureCountertest,
    actualSafeCombinedReturn:d.actualSafeCombinedReturn,...(mode==='adapted'?{plannedInterruption:true,actualInterruptionBoundary:d.actualInterruptionBoundary,actualSafeRestartCountertest:d.actualSafeRestartCountertest}:{})},
   noExternalDrawOrExpandedRadiusOrNewSpell:true}}];
 });
}
// Reuse the original innovation proposal and check law only after a
// fresh same-radius survey; never treat the historical field as a live
// environmental condition. Distinct V12 receipt keeps V9 unchanged.
function fieldDesignScopes(s,p,state,history,q,previous){
 if(!p.originalArcaneFieldOpportunities?.length)return [];
 const access=require('./independent-arcane-field-opportunities').at(s,p,q);
 if(!access)return [];
 const candidates=sourceScopes(s,p,state,history,q).flatMap(({scope:a,sourceBasis})=>
  ['field','fieldMatrix'].includes(a.application)&&a.site===access.site&&a.architectureScope.radiusMetres===access.radiusMetres?
  [{scope:a,sourceBasis:{underlyingSource:sourceBasis,access,noExternalDrawOrExpandedRadiusOrNewSpell:true}}]:[]);
 return innovationConnectedScopes(s,p,state,history,q,previous,candidates);
}
// A field observation is evidence of a real local condition, not proof
// of its relevance to every personal architecture. Require the original
// witness to identify the exact individual's formation and design scope.
function personalPeakScopes(s,p,state,history,q,previous){
 if(!p.originalArcaneFieldOpportunities?.length)return [];
 const access=require('./independent-arcane-field-opportunities').at(s,p,q);
 if(!access)return [];
 const row=p.originalArcaneFieldOpportunities.find(r=>r.seal===access.opportunitySeal),d=row?.source.witness?.details;
 if(d?.authorisedPersonalDesignCountertest!==true||d.authorisedConnectedControlLoad!==3||
  d.actualLoadEnvelopeVerified!==true||!prose(d.actualLoadEnvelope)||!prose(d.actualReturnAtAllThreeLoads)||
  !prose(d.actualPersonalArchitectureResponse)||!prose(d.actualPersonalIsolationAndReturn)||
  !prose(d.actualConditionCountertest)||!prose(d.actualChangedStructuralCondition))return [];
 const condition=d.authorisedIndependentCondition;
 if(condition==='ambient-shift'){
  if(d.actualMeasuredAmbientShift!==true||!prose(d.actualAmbientShiftMeasurement))return [];
 }else if(condition==='interruption'){
  if(d.authorisedPlannedInterruption!==true||!prose(d.actualSafeRestartCountertest))return [];
 }else return [];
 const candidates=state.controlOwner==='matrix'?earlyScopes(p,3,q.minute).map(scope=>({scope})):sourceScopes(s,p,state,history,q);
 return candidates.flatMap(({scope:a,sourceBasis})=>{
  if(!['core','first','dual','matrix','dynamic','lattice','living'].includes(a.application)||!eq(d.personalDesignScope,a))return [];
  // Revalidate the same founder anatomy and exclude accepted recognition
  // as well as successful transformation checks for this new protocol.
  if(a.application==='living'&&(p.originalHumanEvolution?.rows||[]).some(r=>end(r.source)<=q.minute&&r.source.kind==='recognition'&&r.source.accepted))return [];
  const m=Shared.mastery(previous,a,q.minute);
  if(m.degree!==8||!m.currentlyApplicable||m.stableLoad<3)return [];
  const rows=previous.filter(r=>eq(r.source.scope,a)&&r.source.completedMinute<=q.minute&&r.source.check?.success&&
   ['strong','exceptional'].includes(r.source.check.degree)&&r.source.stabilityBefore===r.source.stabilityAfter&&
   (m.lastAdverse===null||r.source.started>=m.lastAdverse)&&r.source.exercise.mode==='independent'&&r.source.exercise.load===3);
  const first=rows.find(r=>hash({actorId:p.actorId,scope:a,order:r.source.exercise.order})===d.personalDesignSeal);
  if(!first)return [];
  const order=first.source.exercise.order,designSeal=d.personalDesignSeal;
  // A previously strong result can be repeated to earn the necessary
  // exceptional evidence. Do not repeat a condition already exceptional.
  if(rows.some(r=>eq(r.source.exercise.order,order)&&r.source.check.degree==='exceptional'&&r.source.exercise.interference===condition))return [];
  return [{scope:a,exercise:{mode:'independent',load:3,interference:condition,order:[...order]},
   sourceBasis:{kind:'fresh-authorised-personal-design-countertest',formationSeal:a.formationSeal,designSeal,access,
    ...(sourceBasis?{underlyingSource:sourceBasis}:{}),originalDesignReceipt:first.seal,condition,
    actualPersonalArchitectureResponse:d.actualPersonalArchitectureResponse,actualPersonalIsolationAndReturn:d.actualPersonalIsolationAndReturn,
    actualConditionCountertest:d.actualConditionCountertest,actualChangedStructuralCondition:d.actualChangedStructuralCondition,
    ...(condition==='ambient-shift'?{actualAmbientShiftMeasurement:d.actualAmbientShiftMeasurement}:{actualSafeRestartCountertest:d.actualSafeRestartCountertest}),
    noExternalDrawOrNewSpell:true}}];
 });
}
// Historical mastery is not current stability. Recover through two
// clean, distinct basic loads, not another innovation or automatic reset.
// Connected scopes need a fresh matching load envelope; historical Field
// geometry permits only the already supported self-funded basic drills.
function recoveryScopes(s,p,state,history,q,previous){
 const personal=state.controlOwner==='matrix'?earlyScopes(p,3,q.minute).map(scope=>({scope})):sourceScopes(s,p,state,history,q),
  connected=state.controlOwner==='matrix'?[]:variedConnectedScopes(s,p,state,history,q);
 return [...personal,...connected].flatMap(({scope:a,sourceBasis})=>{
  const m=Shared.mastery(previous,a,q.minute),field=['field','fieldMatrix'].includes(a.application),upper=a.stage>=7;
  if(m.degree<(field||upper?5:7)||m.currentlyApplicable||m.lastAdverse===null||a.isolatedRehearsal)return [];
  if(a.application==='living'&&(p.originalHumanEvolution?.rows||[]).some(r=>end(r.source)<=q.minute&&r.source.kind==='recognition'&&r.source.accepted))return [];
  const roles=Shared.DEFINITIONS[a.application].roles??Array.from({length:a.application==='dynamic'?a.architectureScope.channels:4},(_,i)=>i+1),
   clean=previous.filter(r=>eq(r.source.scope,a)&&r.source.started>=m.lastAdverse&&r.source.completedMinute<=q.minute&&r.source.check?.success&&
    ['strong','exceptional'].includes(r.source.check.degree)&&r.source.stabilityBefore===r.source.stabilityAfter),
   load=clean.some(r=>r.source.exercise.load===1)?2:1;
  return [{scope:a,exercise:{mode:'basic',load,interference:'baseline',order:[roles[0],roles[1],roles[0]]},
   sourceBasis:{kind:'earned-scope-restorative-control',formationSeal:a.formationSeal,adverseMinute:m.lastAdverse,
    ...(sourceBasis?{underlyingSource:sourceBasis}:{}),maximum:2,noAutomaticStabilityOrMasteryOrExternalDraw:true}}];
 });
}
// A historical peak degree does not prove a historical load-three
// envelope. Replay the exact scope before its most recent adverse check.
// Only restore the previously demonstrated load, with fresh permission
// where the scope involves a local field or a connected external interface.
function fullRecoveryScopes(s,p,state,history,q,previous){
 const own=state.controlOwner==='matrix'?earlyScopes(p,3,q.minute).map(scope=>({scope})):sourceScopes(s,p,state,history,q),
  external=state.controlOwner==='matrix'?[]:connectedScopes(s,p,state,history,q);
 return [...own,...external].flatMap(({scope:a,sourceBasis})=>{
  const m=Shared.mastery(previous,a,q.minute),field=['field','fieldMatrix'].includes(a.application),upper=a.stage>=7;
  if(m.degree<5||!m.currentlyApplicable||m.stableLoad!==2||m.lastAdverse===null||a.isolatedRehearsal)return [];
  let prior=Shared.mastery(previous,a,m.lastAdverse-1);
  if(!prior.currentlyApplicable||prior.stableLoad!==3){
   // A failed restorative test must not erase the historical envelope.
   // Find the last actually established envelope in the verified prefix.
   const candidates=previous.filter(r=>eq(r.source.scope,a)&&r.source.check?.success&&r.source.completedMinute<m.lastAdverse).reverse();
   prior=null;
   for(const r of candidates){const old=Shared.mastery(previous,a,r.source.completedMinute);
    if(old.currentlyApplicable&&old.stableLoad===3){prior=old;break;}}
  }
  if(!prior?.currentlyApplicable||prior.stableLoad!==3)return [];
  if(a.application==='living'&&(p.originalHumanEvolution?.rows||[]).some(r=>end(r.source)<=q.minute&&r.source.kind==='recognition'&&r.source.accepted))return [];
  let authorisation;
  if(field||upper){
   const key={5:'originalArcaneFieldOpportunities',7:'originalArcaneAstralOpportunities',8:'originalArcaneLawOpportunities',9:'originalArcaneNetworkOpportunities'}[a.stage],
    access=field?(p[key]?.length?require('./independent-arcane-field-opportunities').at(s,p,q):null):sourceBasis?.access;
   if(!access||field&&(a.site!==access.site||a.architectureScope.radiusMetres!==access.radiusMetres))return [];
   const row=p[key]?.find(r=>r.seal===access.opportunitySeal),d=row?.source.witness?.details;
   if(d?.authorisedConnectedControlLoad!==3||d.actualLoadEnvelopeVerified!==true||
    !prose(d.actualLoadEnvelope)||!prose(d.actualLoadVariationCountertest)||!prose(d.actualReturnAtAllThreeLoads))return [];
   authorisation={access,maximum:3,actualLoadEnvelope:d.actualLoadEnvelope,
    actualLoadVariationCountertest:d.actualLoadVariationCountertest,actualReturnAtAllThreeLoads:d.actualReturnAtAllThreeLoads};
  }
  const roles=Shared.DEFINITIONS[a.application].roles??Array.from({length:a.application==='dynamic'?a.architectureScope.channels:4},(_,i)=>i+1);
  return [{scope:a,exercise:{mode:'basic',load:3,interference:'baseline',order:[roles[0],roles[1],roles[0]]},
   sourceBasis:{kind:'earned-prior-three-load-restoration',formationSeal:a.formationSeal,adverseMinute:m.lastAdverse,
    previousStableLoad:3,previousControlSeals:[...prior.controlSeals],currentControlSeals:[...m.controlSeals],
    ...(sourceBasis?{underlyingSource:sourceBasis}:{}),...(authorisation?{authorisation}:{}),
    noAutomaticStabilityOrMasteryOrExternalDraw:true}}];
 });
}
function internalExercise(previous,a,minute,ceiling=7){
 if(a.isolatedRehearsal){
  if(Shared.mastery(previous,a,minute).degree>=3)return null;
  const order={astral:['disconnected','identity-boundary','disconnected'],astralCircuit:['disconnected','isolated-return','disconnected'],
   law:['inactive-model','energy-boundary','inactive-model'],network:['isolated-interface','feedback-isolation','isolated-interface']}[a.application];
  return order?{mode:'basic',load:1,interference:'baseline',order}:null;
 }
 const roles=Shared.DEFINITIONS[a.application].roles??Array.from({length:a.application==='dynamic'?a.architectureScope.channels:4},(_,i)=>i+1),
  basic=[roles[0],roles[1],roles[0]],integrated=[...roles,roles[0]];
 const m=Shared.mastery(previous,a,minute);
 if(m.degree>=ceiling)return null;
 if(m.degree<3)return {mode:'basic',load:1,interference:'baseline',order:basic};
 // Repeat strong regulation at distinct loads, including re-establishing
 // present safe control after a failed check. Historical degree is retained.
 if(m.degree<5||!m.currentlyApplicable){
  const clean=previous.filter(r=>eq(r.source.scope,a)&&r.source.completedMinute<=minute&&
   (m.lastAdverse===null||r.source.started>=m.lastAdverse)&&r.source.check?.success&&
   ['strong','exceptional'].includes(r.source.check.degree)&&r.source.stabilityBefore===r.source.stabilityAfter);
  const load=m.degree===3?2:clean.at(-1)?.source.exercise.load===1?2:1;
  return {mode:'basic',load,interference:'baseline',order:basic};
 }
 // Intentional internal stop/restart is an actual prescribed regulation
 // task, not a claimed spontaneous interruption in the outside world.
 if(m.degree===5)return {mode:'adapted',load:Math.min(2,m.stableLoad),interference:'interruption',order:integrated};
 return {mode:'integrated',load:Math.min(2,m.stableLoad),interference:'baseline',order:integrated};
}
const EARLY_DAILY_PROTOCOL='source-owned-private-core-dual-control-v1';
function plan(s,p,state,q,history,skill){
 if(!int(state.stability,45,100))return null;
 const previous=controlRows([...earlierRows(p,state.controlOwner),...history]);
 const price=(a,e)=>Shared.plan(s,a,e,previous,q.minute,p.mechanicalFoundation.baselineAttributes.int,skill.rank,state.stability,p.actorId);
 if(q.offscreenOpportunity!==undefined){
  if(q.witness!==undefined||q.minute!==q.day*1440+600)return null;
  if(q.controlProtocol===EARLY_DAILY_PROTOCOL){
   if(!['early','second','matrix'].includes(state.controlOwner)||state.stage<0||state.stage>2)return null;
   const choices=earlyScopes(p,state.stage,q.minute).flatMap(a=>{const e=internalExercise(previous,a,q.minute,7);return e?[{scope:a,exercise:e,plan:price(a,e),degree:Shared.mastery(previous,a,q.minute).degree}]:[];}).filter(x=>x.plan.manaSpent<=state.energy).sort((a,b)=>a.degree-b.degree||a.scope.stage-b.scope.stage);
   if(!choices.length)return null;const {degree,...work}=choices[0];return work;
  }
  const fullRecovery=q.controlProtocol===FULL_RECOVERY_PROTOCOL,recovery=q.controlProtocol===RECOVERY_PROTOCOL,personalPeak=q.controlProtocol===PERSONAL_PEAK_PROTOCOL,personal=q.controlProtocol===PERSONAL_DESIGN_PROTOCOL||personalPeak||recovery||fullRecovery;
  const higher=[HIGHER_PROTOCOL,SOURCE_PROTOCOL,ISOLATED_PROTOCOL,CONNECTED_PROTOCOL,VARIED_PROTOCOL,INTEGRATED_PROTOCOL,INNOVATION_PROTOCOL,FIELD_ADVANCED_PROTOCOL,FIELD_DESIGN_PROTOCOL].includes(q.controlProtocol);
  if(personal?!(state.controlOwner==='matrix'&&state.stage===3||state.controlOwner===undefined&&state.stage>=3):higher?state.controlOwner!==undefined||state.stage<3:state.controlOwner!=='matrix'||state.stage!==3||
   q.controlProtocol!==undefined&&q.controlProtocol!==INTERNAL_PROTOCOL)return null;
  const fieldDesign=q.controlProtocol===FIELD_DESIGN_PROTOCOL,fieldAdvanced=q.controlProtocol===FIELD_ADVANCED_PROTOCOL,innovation=q.controlProtocol===INNOVATION_PROTOCOL||fieldDesign,advanced=q.controlProtocol===INTEGRATED_PROTOCOL||fieldAdvanced,varied=q.controlProtocol===VARIED_PROTOCOL,connected=q.controlProtocol===CONNECTED_PROTOCOL;
  const scopes=fullRecovery?fullRecoveryScopes(s,p,state,history,q,previous):recovery?recoveryScopes(s,p,state,history,q,previous):fieldDesign?fieldDesignScopes(s,p,state,history,q,previous):fieldAdvanced?fieldAdvancedScopes(s,p,state,history,q,previous):personalPeak?personalPeakScopes(s,p,state,history,q,previous):personal?personalDesignScopes(s,p,state,history,q,previous):innovation?innovationConnectedScopes(s,p,state,history,q,previous):advanced?advancedConnectedScopes(s,p,state,history,q,previous):varied?variedConnectedScopes(s,p,state,history,q):connected?connectedScopes(s,p,state,history,q):q.controlProtocol===ISOLATED_PROTOCOL?isolatedScopes(s,p,state,history,q):q.controlProtocol===SOURCE_PROTOCOL?sourceScopes(s,p,state,history,q):
   (higher?higherInternalScopes(s,p,state,history,q.minute):earlyScopes(p,state.stage,q.minute)).map(scope=>({scope}));
  const choices=scopes.flatMap(({scope:a,sourceBasis,exercise:novelExercise})=>{
   const degree=Shared.mastery(previous,a,q.minute).degree,roles=Shared.DEFINITIONS[a.application].roles,
    ceiling=advanced?7:varied?5:connected?3:['field','fieldMatrix'].includes(a.application)?5:7,
    e=personal||innovation?novelExercise:higher||q.controlProtocol===INTERNAL_PROTOCOL?internalExercise(previous,a,q.minute,ceiling):
     degree<3?{mode:'basic',load:1,interference:'baseline',order:[roles[0],roles[1],roles[0]]}:null;
   return e&&(!advanced||e.mode===sourceBasis.advancedAuthorisation.mode&&e.load<=sourceBasis.loadAuthorisation.maximum)&&(!varied||degree>=3&&e.mode==='basic'&&e.load<=sourceBasis.loadAuthorisation.maximum)?[{scope:a,exercise:e,plan:price(a,e),degree,...(sourceBasis?{sourceBasis}:{})}]:[];
  }).filter(x=>x.plan.manaSpent<=state.energy).sort((a,b)=>a.degree-b.degree||a.scope.stage-b.scope.stage);
  const choice=choices[0];if(!choice)return null;
  const {degree,...work}=choice;return work;
 }
 if(q.controlProtocol!==undefined)return null;
 const d=q.witness?.details,a=scope(s,p,state,d,q.minute,q.site,history),e=a&&Shared.exercise(d,a);
 return a&&e?{scope:a,exercise:e,plan:price(a,e)}:null;
}
function witnessed(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&d?.origin===WITNESS&&d.actorId===p.actorId&&d.location===q.site&&
 w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&prose(w.text);
}
function offscreenEvidence(s,p,q){
 const x=q.offscreenOpportunity;
 return !!x&&q.witness===undefined&&q.minute===q.day*1440+600&&s.world.minutes>=(q.day+1)*1440&&
  x.privatePhysicalSite===q.site&&eq(x.originalShiftProof,q.shift)&&q.witnessHash===hash(x)&&
  require('../world/independent-original-power-days').verifyEvidence(s,p,q)===true;
}
function replay(s,p,state,q,history,skill,chance){
 const ctx=plan(s,p,state,q,history,skill),rng={rngState:q.rngBefore};
 if(!ctx||!(q.offscreenOpportunity===undefined?witnessed(p,q):offscreenEvidence(s,p,q))||!eq(ctx.scope,q.scope)||!eq(ctx.exercise,q.exercise)||!eq(ctx.plan,q.plan)||!eq(ctx.sourceBasis,q.sourceBasis)||
 q.candidateSkillRank!==skill.rank||q.energyBefore!==state.energy||q.stabilityBefore!==state.stability||
 q.chance!==chance||q.choice!==C.die(rng,100)||q.accepted!==(q.choice<=chance)||
 !int(q.staminaBefore,ctx.plan.staminaSpent,100000))return false;
 const funding=q.witness?.details?.hollowCrown!==undefined||q.hollowCrownFunding!==undefined?require('./arcane-hollow-crown').npcControlFunding(s,p,state,q,ctx,{historical:true}):null,
 personal=funding?.mode==='draw'?funding.debit.source.detachedSpent:ctx.plan.manaSpent;
 if((q.accepted||q.witness?.details?.hollowCrown===undefined)&&state.energy<personal)return false;
 const sp=ctx.plan,check=q.accepted?C.compactCheckRecord(C.die(rng,20),sp):null,after=q.accepted?Law.arcaneState(ctx.scope.stage,'practice',0,0,state.stability,check):{stability:state.stability,strain:0};
 const next=structuredClone(skill);if(check)E.applySkillPractice(next,check.success?2:1,Math.floor(q.day/6));
 if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.actualMinutes!==(q.accepted?15:5)||q.completedMinute!==q.minute+q.actualMinutes||
 q.staminaAfter!==q.staminaBefore-(q.accepted?sp.staminaSpent:0)||
 q.energyAfter!==state.energy-(q.accepted?personal:0)||q.stabilityAfter!==after.stability||q.localStrain!==after.strain||
 (q.accepted?(!eq(q.skillBefore,skill)||!eq(q.skillAfter,next)):q.skillBefore!==undefined||q.skillAfter!==undefined))return false;
 state.energy=q.energyAfter;state.stability=q.stabilityAfter;return true;
}
function validEarlier(s,p,row,state,history){
 const q=row.source,body=s.table?.combatants?.['npc_'+p.id],day=Math.floor(q.minute/1440);
 if(row.seal!==hash(q)||q.system!=='arcane'||q.kind!=='control'||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
 q.combatSeal!==body?.npcOrigin?.seal||!int(q.minute,state.lastEnd,s.world.minutes)||q.started!==q.minute||
 q.day!==day||q.day<=state.lastDay||q.minute%1440<480||q.minute%1440+15>1080||
 !require('../world/lived-places').location(s,q.site)||!require('../world/person-presence').historicalEmergentShift(p,q.shift,q.site,q.minute)||
 q.witnessHash!==hash(q.witness??q.offscreenOpportunity)||history.some(x=>x.source.witnessHash===q.witnessHash)||!int(q.rngBefore,1,4294967295)||
 q.personality!==p.personality||!int(q.fatigue,0,100)||!eq(q.woundsBefore,[0,0,0])||!eq(q.woundsAfter,q.woundsBefore)||
 q.completedMinute>s.world.minutes||
 !replay(s,p,state,q,history,require('./independent-candidate-skills').at(p,'arcane',q.minute),require('./independent-original-discipline-preparation').chance({personality:q.personality,fatigue:q.fatigue})))return false;
 state.lastDay=day;state.lastEnd=q.completedMinute;return true;
}
function earlierAccount(s,p){
 if(p.originalArcaneHigherArchitecture)return null;
 const r=p.originalArcaneMatrix||p.originalArcaneCircleTwo;
 if(r){
  const matrix=!!p.originalArcaneMatrix,stage=matrix?(r.completed?3:2):(r.completed?2:1),owner=matrix?'matrix':'second';
  return {r,history:r.sessions,state:{stage,energy:r.manaRemaining,stability:r.coreStability,stages:{},controlOwner:owner,lastDay:r.lastAttemptDay,lastEnd:r.sessions.length?end(r.sessions.at(-1).source):r.candidateHandoff.minute},commit(q){r.manaRemaining=q.energyAfter;r.coreStability=q.stabilityAfter;r.lastAttemptDay=q.day;}};
 }
 const early=p.originalEarlyDisciplinePreparation?.arcane,a=p.originalArcaneCore;
 if(!early||!a?.coreIgnited)return null;
 const balance=require('../world/independent-arcane-night-mana').replay(s,p,early);if(!balance)return null;
 const history=early.manaRests||[];
 return {r:early,history,state:{stage:a.circles,energy:balance.currentMana,stability:balance.stability??90,stages:{},controlOwner:'early',lastDay:Math.max(early.lastAttemptDay,history.filter(x=>x.source.origin===ORIGIN).at(-1)?.source.day??-1),lastEnd:Math.max(end(early.sessions.at(-1).source),history.length?end(history.at(-1).source):0)},commit(q){early.manaRests=history;a.currentMana=q.energyAfter;}};
}
// Only called by the already committed original independent practice day.
function afterDaily(s,ctx){
 const p=ctx.actor,b=ctx.body,day=ctx.workDay,minute=day*1440+600,Early=require('./independent-original-discipline-preparation'),Skills=require('./independent-candidate-skills');
 if(s.mechanicsVersion!==2||!p.originalArcaneCore?.coreIgnited&&!p.originalArcaneMatrix?.completed||s.world.minutes!==(day+1)*1440||
  ctx.dailyActivity?.action!=='practice'||ctx.dailyActivity?.focus!=='arcane'||ctx.condition?.workAndOrdinaryPracticeBlocked||
  b?.status!=='ok'||b.wounds.some(x=>x!==0)||b.stamina<1||Early.candidateUsedDay(p)>=day)return null;
 if(!Skills.verifySources(s,p))throw Error('Original independent Arcane control sources required');
 const higher=!!p.originalArcaneHigherArchitecture,
  account=higher?require('./independent-original-higher-architectures').arcaneControlAccount(s,p):earlierAccount(s,p),state=account?.state,history=account?.history;
 if(!state||state.lastEnd>minute||state.lastDay>=day||history.length>=(higher?960:480))return null;
 const x=require('../world/independent-original-power-days').opportunityEvidence(ctx,'arcane'),h=hash(x);
 const q={origin:ORIGIN,system:'arcane',kind:'control',controlProtocol:higher?ISOLATED_PROTOCOL:INTERNAL_PROTOCOL,actorId:p.actorId,identityOriginHash:p.originHash,
  combatSeal:b.npcOrigin.seal,minute,started:minute,day,site:ctx.site,shift:structuredClone(ctx.originalShift),
  originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,offscreenOpportunity:x,witnessHash:h,
  energyBefore:state.energy,stabilityBefore:state.stability,woundsBefore:[...b.wounds]};
 if(!offscreenEvidence(s,p,q)||history.some(r=>r.source.witnessHash===h))return null;
 const skill=Skills.at(p,'arcane',minute);
 // Prefer a rare authorised local interface over a routine internal drill.
 // No eligible/affordable connected exercise means the earlier protocol.
 let work=null;q.controlProtocol=RECOVERY_PROTOCOL;work=plan(s,p,state,q,history,skill);if(!work){q.controlProtocol=FULL_RECOVERY_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work){q.controlProtocol=PERSONAL_PEAK_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work)q.controlProtocol=higher?ISOLATED_PROTOCOL:INTERNAL_PROTOCOL;if(higher&&!work){q.controlProtocol=INNOVATION_PROTOCOL;work=plan(s,p,state,q,history,skill);if(!work){q.controlProtocol=FIELD_DESIGN_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work){q.controlProtocol=INTEGRATED_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work){q.controlProtocol=FIELD_ADVANCED_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work){q.controlProtocol=VARIED_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work){q.controlProtocol=CONNECTED_PROTOCOL;work=plan(s,p,state,q,history,skill);}if(!work)q.controlProtocol=ISOLATED_PROTOCOL;}
 if(!work)work=plan(s,p,state,q,history,skill);
 if(!work){q.controlProtocol=PERSONAL_DESIGN_PROTOCOL;work=plan(s,p,state,q,history,skill);}
 if(!work&&state.controlOwner&&state.stage<3){q.controlProtocol=EARLY_DAILY_PROTOCOL;work=plan(s,p,state,q,history,skill);}
 if(!work||b.stamina<work.plan.staminaSpent||!Skills.timeline(p).available(minute,minute+15))return null;
 Object.assign(q,work,{candidateSkillRank:skill.rank,rngBefore:p.rngState,personality:p.personality,fatigue:p.fatigue,chance:Early.chance(p),staminaBefore:b.stamina});
 const rng={rngState:p.rngState};q.choice=C.die(rng,100);q.accepted=q.choice<=q.chance;q.check=null;
 // Resolve on the actor's actual private RNG stream. The original day's
 // clock has already elapsed; no second tick, public roll or story entry.
 if(q.accepted){
  q.check=C.compactCheckRecord(C.die(rng,20),work.plan);q.skillBefore=structuredClone(skill);
  const next=structuredClone(skill);E.applySkillPractice(next,q.check.success?2:1,Math.floor(day/6));q.skillAfter=next;
 }
 const after=q.accepted?Law.arcaneState(work.scope.stage,'practice',0,0,state.stability,q.check):{stability:state.stability,strain:0};
 Object.assign(q,{rngAfter:rng.rngState,actualMinutes:q.accepted?15:5,staminaAfter:b.stamina-(q.accepted?work.plan.staminaSpent:0),
  energyAfter:state.energy-(q.accepted?work.plan.manaSpent:0),stabilityAfter:after.stability,localStrain:after.strain,woundsAfter:[...b.wounds]});
 q.completedMinute=minute+q.actualMinutes;
 const oldDay=account.r.lastAttemptDay,early=state.controlOwner==='early',oldRests=early?account.r.manaRests:undefined,oldMana=early?p.originalArcaneCore.currentMana:undefined;
 history.push({source:q,seal:hash(q)});if(!higher)account.commit(q);p.rngState=q.rngAfter;b.stamina=q.staminaAfter;
 try{if(!Skills.verifySources(s,p))throw Error('Off-screen Arcane control failed original source replay');}
 catch(e){history.pop();if(early){if(oldRests===undefined)delete account.r.manaRests;else account.r.manaRests=oldRests;p.originalArcaneCore.currentMana=oldMana;}
  else if(!higher){account.r.manaRemaining=q.energyBefore;account.r.coreStability=q.stabilityBefore;account.r.lastAttemptDay=oldDay;}p.rngState=q.rngBefore;b.stamina=q.staminaBefore;throw e;}
 return {kind:'arcane-structural-control',system:'arcane',actualOriginalCheck:q.accepted,actualManaSpent:q.energyBefore-q.energyAfter,
  actualStaminaSpent:q.staminaBefore-q.staminaAfter,noNewSpell:true,noPlayerKnowledge:true,noAdditionalTime:true};
}
function allProfiles(p,history=[],minute){return profiles([...earlierRows(p,'higher'),...history],minute);}
// Private view only. No player-known information is granted by reading it.
function privateStatus(s,p){
 if(s.mechanicsVersion!==2||!p||!require('./independent-candidate-skills').verifySources(s,p))throw Error('Verified independent Arcane sources required');
 if(p.originalArcaneHigherArchitecture)return require('./independent-original-higher-architectures').privateStatus(s,p,'arcane');
 const account=earlierAccount(s,p);if(!account)return null;
 const x=account.state;
 return {privateToGM:true,system:'arcane',earnedStage:x.stage,currentEnergy:x.energy,capacity:(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcCapacity(s,p,x.stage):require('./build').arcaneProfile(x.stage).mana),stability:x.stability,scopedMastery:allProfiles(p,[],s.world.minutes),noAutomaticArtOrExternalPower:true};
}
function profiles(history,minute){
 const rows=controlRows(history),scopes=[];for(const r of rows)if(r.source.completedMinute<=minute&&!scopes.some(x=>eq(x,r.source.scope)))scopes.push(r.source.scope);
 return scopes.map(x=>Shared.mastery(rows,x,minute));
}
function interstitialMastery(s,p,history,minute){return bridgeScopes(s,p,history,minute).map(a=>Shared.mastery(controlRows(history),a,minute));}
module.exports={ORIGIN,WITNESS,EARLY_DAILY_PROTOCOL,plan,witnessed,replay,profiles,interstitialMastery,validEarlier,earlierAccount,earlyScopes,allProfiles,privateStatus,afterDaily,INTERNAL_PROTOCOL,HIGHER_PROTOCOL,SOURCE_PROTOCOL,ISOLATED_PROTOCOL,CONNECTED_PROTOCOL,VARIED_PROTOCOL,INTEGRATED_PROTOCOL,INNOVATION_PROTOCOL,PERSONAL_DESIGN_PROTOCOL,FIELD_ADVANCED_PROTOCOL,FIELD_DESIGN_PROTOCOL,PERSONAL_PEAK_PROTOCOL,RECOVERY_PROTOCOL,FULL_RECOVERY_PROTOCOL};
