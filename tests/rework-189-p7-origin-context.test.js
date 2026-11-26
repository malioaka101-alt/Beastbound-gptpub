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
