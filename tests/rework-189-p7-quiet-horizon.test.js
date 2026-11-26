'use strict';
// Isolated prospective X assessment only; the production registry stays VIII.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const path=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10]);'),path);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),
 N=require('../scripts/new-campaign'),C=require('../rules/core'),D=require('../rules/disciplines'),U=require('../rules/unified'),
 S=require('../rules/first-stage-senses'),Soul=require('../rules/soul-early-capability'),Ethics=require('../rules/soul-ethical-applications');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:10};
const ordinary=N.createIsolatedCandidate({...opts,slug:'quiet_horizon_ordinary'}).state,seed=ordinary.table.realm.worldSeed;
// Find a genuine eligible expressed identity before any life/training check.
// The selected founder is never changed after founding.
let chosen=null;
for(let i=0;i<250000&&!chosen;i++){
 const slug='p7_quiet_horizon_'+i,identity={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-10'])};
 if(O.rarity(identity)!=='uncommon')continue;
 const g=G.founder(identity),o=O.founder(identity,g,10);
 if(o.latentVariant?.templateId!=='quiet-horizon-soul')continue;
 const p=P.founder(identity,g,o,10);if(P.quietHorizon(p))chosen=slug;
}
A.ok(chosen,'Genuine source-born expressed Quiet Horizon founder');
const s=N.createIsolatedCandidate({...opts,slug:chosen}).state,p=P.playerProfile(s);
A.ok(P.quietHorizon(p));A.equal(s.player.soul.phase,0);A.equal(P.rulesFor(9)['quiet-horizon-soul'],undefined);
A.equal(P.rulesFor(10)['hollow-crown-core'],P.rulesFor(9)['hollow-crown-core']);
A.equal(P.soulSensitivity(p,null,'self'),2);
A.equal(P.soulSensitivity(null,p,'nearby'),-2);
A.equal(P.soulSensitivity(p,p,'nearby'),0);
A.equal(P.soulSensitivity(p,null,'ordinary-nearby'),0);
A.equal(P.soulSensitivity(null,null,'self'),0);
A.equal(S.ownSoulPerceptionSpec(18,2,true,p).modifier-S.ownSoulPerceptionSpec(18,2,true).modifier,2);
for(const radius of [1,3,4,10]){
 const base=Ethics.applicationSpec('pulse',10,radius,18,2),quiet=Ethics.applicationSpec('pulse',10,radius,18,2,p);
 A.equal(quiet.reserve-base.reserve,Math.ceil(radius/3));A.equal(quiet.dc,base.dc);A.equal(quiet.stamina,base.stamina);
}
A.deepEqual(Ethics.applicationSpec('healing',15,null,18,2,p),Ethics.applicationSpec('healing',15,null,18,2));
A.throws(()=>S.perceive(s),/earn the first soul/);
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
let high;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===20){high=i;break;}A.ok(high);
function rest(stamina=4,reserve=0){
 for(let n=0;(s.player.stamina<stamina||(s.player.soul.reserve??0)<reserve)&&n<40;n++)U.sleep(s,{hours:8});
 A.ok(s.player.stamina>=stamina&&(s.player.soul.reserve??0)>=reserve);
}
for(let i=0;i<200;i++){
 rest(2);s.rngState=high;D.practice(s,{system:'soul',method:i%2?'resonance':'self-awareness',minutes:15});
 if(Soul.preparation(s,s.table.disciplineTraining.soul,'phase1').ready)break;
}
A.ok(Soul.preparation(s,s.table.disciplineTraining.soul,'phase1').ready);
s.rngState=high;A.equal(D.breakthrough(s,{system:'soul'}).check.success,true);
rest(4,2);s.rngState=high;
const before=s.player.soul.reserve,minute=s.world.minutes,result=S.perceive(s),row=s.table.perceptionPractice.soulAttempts.at(-1);
A.equal(result.check.modifier,S.ownSoulPerceptionSpec(30,5,false,p).modifier);
A.equal(result.nearbyLifeSign,false);A.equal(result.ownSoulAwareness,true);A.equal(s.player.soul.reserve,before-2);A.equal(s.world.minutes,minute+6);
A.equal(row.perceptionProtocol,2);A.equal(S.verifySoulReading(JSON.parse(JSON.stringify(s)),row),true);
const forged=structuredClone(row);forged.evidence.quietReading.modifier=4;A.equal(S.verifySoulReading(s,forged),false);
const unmarked=structuredClone(row);unmarked.perceptionProtocol=1;delete unmarked.evidence.quietReading;A.equal(S.verifySoulReading(s,unmarked),false);
// Real native progression and actual broad output; no granted phase.
const Thread=require('../rules/soul-threading'),Lattice=require('../rules/soul-resonance-lattice'),High=require('../rules/soul-higher-architecture'),Identity=require('../rules/soul-identity-depth');
const phrase='Actual original own spiritual pattern and safe bounded independent resistance, with witnessed identity return and voluntary separation.';
function witness(origin,details){C.event(s,'story',phrase,{origin,location:s.world.location,...details});return s.log.length-1;}
for(let i=0;i<12&&s.player.soul.phase<2;i++){rest(4,2);s.rngState=high;Thread.work(s,{focus:'integrated',minutes:15,approach:phrase});}
A.equal(s.player.soul.phase,2);
let ix=witness(Lattice.MAP,{observedSelfResonance:phrase,identityCountertest:phrase});
Lattice.plan(s,{name:'Quiet Horizon personal lattice',resonancePattern:phrase,identityBoundary:phrase,communicationLimit:phrase,interference:phrase,repairMethod:phrase,witnessIndex:ix});
for(let i=0;i<12;i++){rest(4,2);s.rngState=high;ix=witness(Lattice.PRACTICE,{observedFeedback:phrase,voluntaryStop:phrase});const out=Lattice.practice(s,{witnessIndex:ix,minutes:15});if(out.progress>=out.needed)break;}
rest(6,4);s.rngState=high;ix=witness(Lattice.FORM,{independentResponse:phrase,identityBoundaryProof:phrase,identityStopVerified:true,noOtherIdentityAccess:true,threadSeal:Thread.nativePrefix(s).seal});A.equal(Lattice.complete(s,{witnessIndex:ix,minutes:90}).formed,true);
for(let phase=4;phase<=6;phase++){
 const sp=High.SPEC[phase],law=Identity.SPEC[phase],scope={selfOrigin:s.player.capabilityProfile.grouped.individualOriginHash,[law.scope]:'quiet_soul_'+phase,...(phase===6?{rangeMetres:3}:{})};
 const base={phase,identityScope:scope,noOtherIdentityAccess:true},sources=Object.fromEntries(sp.sources.map(k=>[k,phrase]));
 ix=witness(High.MAP,{...base,kind:sp.kind,countertest:phrase,...sources,nonSentient:true,measuredRangeMetres:3,selfMaintenance:phrase});
 High.map(s,{phase,design:phrase,identityBoundary:phrase,ethicalLimit:phrase,interference:phrase,repairMethod:phrase,witnessIndex:ix});
 for(const operation of law.steps){rest(6,sp.cost);s.rngState=high;ix=witness(High.PRACTICE,{...base,identityOperation:operation,identityCountertest:phrase,observedResponse:phrase,independentBoundary:phrase,identityApproach:{method:'reflective-analysis',observedResponse:phrase,returnLimit:phrase}});A.equal(High.practice(s,{phase,witnessIndex:ix,minutes:15}).capabilityResponse.complete,true);}
 rest(8,sp.cost+3);s.rngState=high;ix=witness(High.TEST,{...base,confirmedOperations:law.steps,returnToSelfEvidence:phrase,actualFunction:phrase,failureLimit:phrase,identityPreservation:phrase});
 A.equal(High.complete(s,{phase,witnessIndex:ix,minutes:90}).formed,true);
}
rest(5,5);s.rngState=high;ix=witness(Ethics.FIELD,{radiusMetres:2,independentCounter:phrase,personalBoundary:phrase,boundedVariation:{method:'steady-field',observedDemand:phrase,safeLimit:phrase}});
const reserve=s.player.soul.reserve,pulse=Ethics.pulse(s,{witnessIndex:ix,radius:2,minutes:10});
A.equal(pulse.reserveSpent,5);A.equal(s.player.soul.reserve,reserve-5);A.equal(Ethics.verify(JSON.parse(JSON.stringify(s))),true);
const bad=structuredClone(s),receipt=bad.table.soulArchitecture.ethicalApplications.pulses.at(-1);receipt.source.reserveSpent=4;receipt.seal=hash(receipt.source);A.equal(Ethics.verify(bad),false);
console.log('P7 prospective Quiet Horizon source-born actual perception, original Phase VI broad output and historical replay PASS');
