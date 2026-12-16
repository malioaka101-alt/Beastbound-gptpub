'use strict';
// Actual v2 integration from existing source map and compatibility checks.
// Controlled disposable skill/roll setup, not campaign progression.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),E=require('../engine'),
 C=require('../rules/core'),L=require('../rules/beast-origin-lineage'),
 I=require('../rules/beast-origin-integration'),U=require('../rules/unified'),P=require('../rules/potential-mechanics');
const s=N.createIsolatedCandidate({seed:912433101,slug:'p7_origin_context',constitutionCatalogueVersion:8,mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
const id='individual_endogenous_origin',phrase='Actual controlled original human tissue and its finite metabolic response are physically observed in this disposable experiment.';
const hash=L.hash;
for(const k of ['int','wis','con','dex'])s.player.attributes[k]=30;
for(const k of ['medicine','research','arcana','cultivation','survival'])s.player.skills[k].rank=5;
function event(s,origin,extra={}){
 C.event(s,'story',phrase,{origin,sourceId:id,location:s.world.location,
  measuredIndividualResponse:phrase,independentFailureLimit:phrase,observedHumanMechanism:phrase,observedMetabolicCost:phrase,...extra});
 return s.log.length-1;
}
function seedFor(fn){
 for(let i=1;i<10000;i++){
  const seed=(Math.imul(i,2654435761)>>>0)||1,d=C.die({rngState:seed},20);
  if(fn(d))return seed;
 }
 A.fail('Controlled disposable original die seed');
}
const high=seedFor(x=>x===20);
event(s,L.SOURCE);
const observation=structuredClone(s.log.at(-1));
const q={origin:L.SOURCE,sourceId:id,route:'origin-cultivation',traitName:'Individual endogenous physiological pattern',
 exactObservedMechanism:phrase,originalBiology:phrase,magicalRequirements:phrase,spiritualRequirements:phrase,
 metabolicLimits:phrase,conflictLimit:phrase,integrationLoad:1,energyMode:'metabolic',effectAdapter:'local-footing',
 humanExpression:phrase,independentAdaptationLimit:phrase,
 rights:{mode:'authenticated-self-research',verified:true,originalProvenance:phrase},
 minute:s.world.minutes,location:s.world.location,observation,observationHash:hash(observation)};
s.table.originTraitSources={[id]:{origin:L.SOURCE,source:q,seal:hash(q)}};
for(let i=0;i<3&&!L.records(s)[id]?.complete;i++){
 s.rngState=high;
 L.map(s,{sourceId:id,witnessIndex:event(s,L.MAP),minutes:15});
}
A.ok(L.records(s)[id].complete);
for(const axis of L.AXES){
 s.rngState=high;
 const out=L.screen(s,{sourceId:id,axis,witnessIndex:event(s,L.SCREEN,{axis,measuredExistingTraitInteractions:phrase}),minutes:15});
 A.equal(out.result,'promising');
}
event(s,I.AUTH,{mode:'self-endogenous',verifiedSourceRights:phrase,observedOriginalMaterialIdentity:phrase});
const w=structuredClone(s.log.at(-1)),auth={origin:I.AUTH,sourceId:id,lineageSeal:hash(q),mode:'self-endogenous',
 material:{mode:'endogenous',sourceIdentity:phrase},minute:s.world.minutes,location:s.world.location,witness:w,witnessHash:hash(w)};
s.table.originLineageAuthorisations={[id]:{origin:I.AUTH,source:auth,seal:hash(auth)}};
A.equal(L.verify(s),true);
if(s.player.stamina<3)U.sleep(s,{hours:8});
A.ok(s.player.stamina>=3);
s.player.attributes.con=10;s.player.skills.medicine.rank=0;
const mod=P.biologicalAptitude(s,3).modifier,base=I.stageSpec(3,1,10,0,mod).dc;
s.rngState=seedFor(d=>{const m=d+C.naturalAdjustment(d)+mod-base;return m>=-8&&m<0;});
const ctx=(level,axis='information-quality')=>({operation:{version:2,observation:phrase,factors:[{axis,level,reason:phrase}]}});
const run=context=>{
 const copy=structuredClone(s),wi=event(copy,I.STAGE,{step:3,...(context?{difficultyContexts:context}:{})});
 const old=copy.world.minutes,sta=copy.player.stamina,load=copy.player.origin.load;
 const out=I.stage(copy,{sourceId:id,witnessIndex:wi,minutes:30});
 A.equal(copy.world.minutes,old+30);A.equal(out.staminaSpent,3);
 A.equal(copy.player.stamina,sta-3+(Math.floor(copy.world.minutes/1440)-Math.floor(old/1440))*5);
 A.equal(copy.player.origin.load,load+(out.succeeded?1:0));
 A.equal(L.verify(copy),true);A.equal(L.verify(JSON.parse(JSON.stringify(copy))),true);
 return {copy,out};
};
const ordinary=run(null),prepared=run(ctx('substantial-advantage')),obstructed=run(ctx('substantial-obstacle'));
A.equal(ordinary.out.check.dc,base);A.equal(prepared.out.check.dc,base-8);A.equal(obstructed.out.check.dc,base+8);
A.equal(ordinary.out.check.roll,prepared.out.check.roll);A.equal(ordinary.out.check.roll,obstructed.out.check.roll);
A.equal(ordinary.out.succeeded,false);A.equal(prepared.out.succeeded,true);A.equal(obstructed.out.succeeded,false);
const record=L.records(prepared.copy)[id].integration.attempts[0].source;
A.equal(record.situationalProtocol,1);
// This exact helper is invoked in independent work and independent replay.
// No synthetic independent result or claim of an executed NPC lifecycle.
A.equal(I.stageResistance(prepared.copy,base,record),base-8);
const bad=structuredClone(prepared.copy),r=L.records(bad)[id].integration.attempts[0];
r.source.witness.details.difficultyContexts.operation.factors[0].level='substantial-obstacle';
r.source.witnessHash=hash(r.source.witness);r.seal=hash(r.source);A.equal(L.verify(bad),false);
const invalid=structuredClone(s),wi=event(invalid,I.STAGE,{step:3,difficultyContexts:ctx('major-advantage','interference')});
const before=JSON.stringify(invalid);
A.throws(()=>I.stage(invalid,{sourceId:id,witnessIndex:wi,minutes:30}),/Context must describe/);
A.equal(JSON.stringify(invalid),before);
const stale=structuredClone(s),si=event(stale,I.STAGE,{step:3,difficultyContexts:ctx('minor-advantage')});
E.advance(stale,1);const beforeStale=JSON.stringify(stale);
A.throws(()=>I.stage(stale,{sourceId:id,witnessIndex:si,minutes:30}),/Fresh original biological context/);
A.equal(JSON.stringify(stale),beforeStale);
console.log('P7 actual contextual Origin stage PASS: same actual die, different contextual DC and source-owned result, preserved cost, no duplicated native resistance, replay and rejected stale context.');


// All six routes execute the existing real map, four compatibility checks
// and actual stage 3. GM source facts and existing stock are controlled
// fixture inputs; the engine determines the stage result and debit.
const materialIdentity={sourceIdentity:phrase};
const inventory={...materialIdentity,mode:'inventory',item:'origin_sample',quantity:1};
const endogenous={...materialIdentity,mode:'endogenous'};
const donation={donorConsent:true,individualDonorConsent:phrase};
const synthesis={completedIndividualSynthesis:true,observedOriginalSynthesisProcess:phrase,noMaterialCreationByIntegration:true};
const cases=[
 ['ancestral','owned-ancestry','self-endogenous',endogenous,{}],
 ['lineage-transfer','documented-donation','informed-donation',inventory,donation],
 ['pattern-imprint','authenticated-self-research','self-endogenous',endogenous,{actualNonExtractiveImprint:true}],
 ['origin-cultivation','authenticated-self-research','self-endogenous',endogenous,{}],
 ['relic-inheritance','licensed-relic','licensed-held-relic',inventory,{holderLicence:phrase}],
 ['synthetic-trait','authenticated-self-research','verified-self-synthesis',inventory,synthesis]
];
function authoriseRoute(z,source,mode,material,extra={}){
 event(z,I.AUTH,{mode,verifiedSourceRights:phrase,observedOriginalMaterialIdentity:phrase,
  ...(material.mode==='inventory'?{item:material.item,quantity:material.quantity}:{}),...extra});
 const w=structuredClone(z.log.at(-1)),a={origin:I.AUTH,sourceId:id,lineageSeal:hash(source),mode,material:structuredClone(material),
  minute:z.world.minutes,location:z.world.location,witness:w,witnessHash:hash(w)};
 z.table.originLineageAuthorisations={[id]:{origin:I.AUTH,source:a,seal:hash(a)}};
 return a;
}
for(const [route,rights,mode,material,details] of cases){
 const z=N.createIsolatedCandidate({seed:912433101,slug:'p7_origin_context',constitutionCatalogueVersion:8,mode:'guided',
  homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
 for(const k of ['int','wis','con','dex'])z.player.attributes[k]=30;
 for(const k of ['medicine','research','arcana','cultivation','survival'])z.player.skills[k].rank=5;
 event(z,L.SOURCE);
 const observation=structuredClone(z.log.at(-1)),source={...structuredClone(q),route,
  rights:{mode:rights,verified:true,originalProvenance:phrase},
  minute:z.world.minutes,location:z.world.location,observation,observationHash:hash(observation)};
 z.table.originTraitSources={[id]:{origin:L.SOURCE,source,seal:hash(source)}};
 for(let i=0;i<3&&!L.records(z)[id]?.complete;i++){
  z.rngState=high;
  const out=L.map(z,{sourceId:id,witnessIndex:event(z,L.MAP,{difficultyContexts:ctx('minor-advantage')}),minutes:15});
  A.equal(out.check.dc,13);
 }
 A.ok(L.records(z)[id].complete);
 for(const axis of L.AXES){
  z.rngState=high;
  const out=L.screen(z,{sourceId:id,axis,witnessIndex:event(z,L.SCREEN,{axis,measuredExistingTraitInteractions:phrase,
   difficultyContexts:ctx('minor-obstacle')}),minutes:15});
  A.equal(out.result,'promising');A.equal(out.check.dc,19);
 }
 A.equal(L.verify(z),true);
 if(z.player.stamina<3)U.sleep(z,{hours:8});
 z.player.inventory.origin_sample=1;
 const a=authoriseRoute(z,source,mode,material,details);
 A.equal(I.compatibleRoute(source,a),true);
 // Mismatched or unverified rights cannot be repaired by a favorable die.
 const forged=structuredClone(z),badSource=forged.table.originTraitSources[id].source;
 badSource.rights.verified=false;
 // Direct authorization check isolates the rights rule before source mapping
 // consistency; real stage uses the same canonical authorization.
 A.equal(I.compatibleRoute(badSource,a),false);
 const wrongMode=structuredClone(a);
 wrongMode.mode=mode==='self-endogenous'?'licensed-held-relic':'self-endogenous';
 A.equal(I.compatibleRoute(source,wrongMode),false);
 if(route==='pattern-imprint'||route==='synthetic-trait'){
  const bad=structuredClone(z);
  authoriseRoute(bad,source,mode,material,{...details,...(route==='pattern-imprint'?{actualNonExtractiveImprint:false}:{completedIndividualSynthesis:false})});
  const wi=event(bad,I.STAGE,{step:3}),before=JSON.stringify(bad);
  A.throws(()=>I.stage(bad,{sourceId:id,witnessIndex:wi,minutes:30}),/ethically|authenticated|rights/i);
  A.equal(JSON.stringify(bad),before);
 }
 z.rngState=high;
 const beforeLoad=z.player.origin.load,preStock=z.player.inventory.origin_sample;
 const seeded=I.stage(z,{sourceId:id,witnessIndex:event(z,I.STAGE,{step:3}),minutes:30});
 A.equal(seeded.succeeded,true);A.equal(seeded.actualMaterial.mode,material.mode);
 A.equal(z.player.origin.load,beforeLoad+1);
 A.equal(z.player.inventory.origin_sample??0,preStock-(material.mode==='inventory'?1:0));
 A.equal(seeded.grantedBeastAbility,false);A.equal(seeded.automaticEvolutionStage,false);
 A.equal(L.verify(z),true);A.equal(L.verify(JSON.parse(JSON.stringify(z))),true);
 if(route==='pattern-imprint'){
  A.equal(require('../rules/independent-original-origin-integration').materialRoute(source,{source:a}),'endogenous');
 }
 if(route==='ancestral'){
  const H=require('../rules/independent-original-human-evolution');
  const form=()=>({
   actorId:'player',targetStage:z.player.humanEvolution.stage+1,
   anatomySourceSeals:[],primaryAnatomySourceSeal:'not-yet-earned',
   permanentAnatomy:phrase,demonstratedFunction:phrase,independentClinicalCountertest:phrase,
   metabolicConsequences:phrase,failureLimit:phrase,noAutomaticRankConversion:true,noCompelledTransformation:true
  });
  const observeForm=details=>event(z,H.ADVANCED,details);
  const beforeSeeded=observeForm(form()),initial=JSON.stringify(z);
  A.throws(()=>H.recognizePlayer(z,{witnessIndex:beforeSeeded}),/previously formed/);
  A.equal(JSON.stringify(z),initial);
  const World=require('../rules/world');
  const start=z.world.minutes;E.advance(z,60);World.finalizeTime(z,start);
  for(const step of [4,5,6,7,8]){
   if(z.player.stamina<I.RULES[step].cost)U.sleep(z,{hours:8});
   z.rngState=high;
   const out=I.stage(z,{sourceId:id,witnessIndex:event(z,I.STAGE,{step}),minutes:I.RULES[step].minimum});
   A.equal(out.succeeded,true);A.equal(L.verify(z),true);
  }
  A.equal(z.player.humanEvolution.stage,0);
  const seal=L.records(z)[id].integration.attempts.find(x=>x.source.step===8&&x.source.success).seal;
  const observed={...form(),anatomySourceSeals:[seal],primaryAnatomySourceSeal:seal};
  A.notEqual(z.world.location,'academy');
  const wi=observeForm(observed),resources=JSON.stringify({stamina:z.player.stamina,maxStamina:z.player.maxStamina,
   health:z.player.health,maxHealth:z.player.maxHealth,inventory:z.player.inventory,origin:z.player.origin,
   mana:z.player.mana,qi:z.player.qi,rng:z.rngState,minute:z.world.minutes});
  const out=H.recognizePlayer(z,{witnessIndex:wi});
  A.equal(out.stage,1);A.equal(out.stageName,E.STAGES[1]);A.equal(H.verifyPlayer(z),true);
  A.equal(JSON.stringify({stamina:z.player.stamina,maxStamina:z.player.maxStamina,
   health:z.player.health,maxHealth:z.player.maxHealth,inventory:z.player.inventory,origin:z.player.origin,
   mana:z.player.mana,qi:z.player.qi,rng:z.rngState,minute:z.world.minutes}),resources);
  const copy=JSON.parse(JSON.stringify(z));A.equal(H.verifyPlayer(copy),true);
  copy.player.humanEvolution.stage++;A.equal(H.verifyPlayer(copy),false);
  const altered=structuredClone(z),row=altered.player.humanEvolution.recognitions[0];
  row.source.evidence[0].seal='f'.repeat(64);row.seal=hash(row.source);A.equal(H.verifyPlayer(altered),false);
  const now=z.world.minutes;E.advance(z,1);World.finalizeTime(z,now);
  const repeat=observeForm({...observed,targetStage:2}),before=JSON.stringify(z);
  A.throws(()=>H.recognizePlayer(z,{witnessIndex:repeat}),/distinct previously formed/);
  A.equal(JSON.stringify(z),before);
  console.log('P7 actual permanent Origin anatomy supports first human form at original local site, without second roll, material, time or physical buff PASS');
 }
 console.log('P7 source route actual seed and contextual map/screen: '+route+' PASS');
}
