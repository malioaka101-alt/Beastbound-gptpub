'use strict';
// Prospective XVII: source-born co-expression and isolated paid metabolic signal fixture. No production registration.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]);'),op);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),
 H=require('../world/origin-heredity'),Twin=require('../rules/twin-organ-covenant');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:17};
const probe=N.createIsolatedCandidate({...opts,slug:'twin_organ_probe'}).state,seed=probe.table.realm.worldSeed;
let selected=null,founderIdentity=null,dormant=null;
for(let i=0;i<2000000&&(!selected||!dormant);i++){
 const slug='p7_twin_organ_'+i,id={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-17'])};
 if(O.rarity(id)!=='rare')continue;
 const g=G.founder(id),o=O.founder(id,g,17);
 if(o.latentVariant?.templateId!=='twin-organ-covenant')continue;
 if(Twin.eligible(P.founder(id,g,o,17))){if(!selected){selected=slug;founderIdentity=id;}}else dormant??=slug;
}
A.ok(selected&&dormant,'Actual independently drawn expressed and dormant Twin-Organ founders');
const s=N.createIsolatedCandidate({...opts,slug:selected}).state,p=P.playerProfile(s);
A.ok(Twin.eligible(p));A.equal(P.rulesFor(16)['twin-organ-covenant'],undefined);
A.equal(P.rulesFor(17)['resonant-kin-archive'],P.rulesFor(16)['resonant-kin-archive']);
A.equal(O.catalogue(17).length,24);A.equal(O.geneticLoci(17).length,25);
A.equal(Object.hasOwn(p,'techniques'),false);A.equal(Object.hasOwn(p,'mastery'),false);
function parent(identity){
 const g=G.founder(identity),o=O.founder(identity,g,17);
 return {g,o,bio:{id:identity.actorId,originSourceHash:identity.originHash,physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}}};
}
const parents=[parent(founderIdentity),parent({seed,actorId:'fixture:twin-other',originHash:hash('ordinary-parent')})].sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
let child=null,partial=null;
for(let i=0;i<200&&(!child||!partial);i++){
 const source={origin:'recorded-human-birth-v1',childId:'organ_child_'+i,parentIds:parents.map(a=>a.bio.id),sourceHashes:parents.map(a=>a.bio.originSourceHash),birthWitnessHash:hash(['organ-child',i]),constitutionCatalogueVersion:17};
 const args={seed,source,parents:parents.map(a=>a.bio),groupedParents:parents.map(a=>({id:a.bio.id,profile:a.g})),constitutionalParents:parents.map(a=>({id:a.bio.id,record:a.o})),ancestry:new Map(),constitutionalAncestry:new Map()};
 const result=H.groupedHumanBirth(args);
 if(Twin.eligible(result.congenitalPhenotype))child={result,args};
 else if(result.congenitalPhenotype.loci.filter(x=>x.templateId.startsWith('twin-organ-covenant')&&x.expression==='expressed').length===1)partial={result,args};
}
A.ok(child&&partial,'Actual original co-expression and isolated single-organ transmission');A.equal(Twin.eligible(partial.result.congenitalPhenotype),false);
A.deepEqual(H.groupedHumanBirth(child.args),child.result);
for(const k of ['techniques','mastery','manuscripts','archiveRights','learnedMemories'])
 for(const x of [child.result,child.result.congenitalOrigin,child.result.congenitalPhenotype])A.equal(Object.hasOwn(x,k),false);

// A further generation uses the actual previous controlled birth record,
// not a reconstructed adult founder. An older catalogue parent cannot be
// given the newly introduced secondary locus by inference.
const oldIdentity={seed,actorId:'fixture:twin_older_unrelated',originHash:hash('older-unrelated-parent')},
 oldG=G.founder(oldIdentity),oldO=O.founder(oldIdentity,oldG,8);
const oldParent={g:oldG,o:oldO,bio:{id:oldIdentity.actorId,originSourceHash:oldIdentity.originHash,
 physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),
 bloodline:{id:'fixture-unrelated-lineage',strength:50,expression:'dormant'}}};
const bp=child.result.pattern,childId=child.args.source.childId,
 childParent={g:child.result.groupedPotential,o:child.result.congenitalOrigin,bio:{id:childId,originSourceHash:bp.birthSourceHash,
 physical:bp.physical,systemAptitude:bp.systemAptitude,bloodline:bp.bloodline}};
const nextParents=[childParent,oldParent].sort((a,b)=>a.bio.id.localeCompare(b.bio.id)),
 nextSource={origin:'recorded-human-birth-v1',childId:'organ_grandchild',parentIds:nextParents.map(x=>x.bio.id),
 sourceHashes:nextParents.map(x=>x.bio.originSourceHash),birthWitnessHash:hash('controlled-grandchild-witness'),constitutionCatalogueVersion:17};
const nextArgs={seed,source:nextSource,parents:nextParents.map(x=>x.bio),
 groupedParents:nextParents.map(x=>({id:x.bio.id,profile:x.g})),constitutionalParents:nextParents.map(x=>({id:x.bio.id,record:x.o})),
 ancestry:new Map([[childId,{birth:child.args.source,parents:child.args.groupedParents.map(x=>x.profile)}]]),
 constitutionalAncestry:new Map([[childId,{parents:child.args.constitutionalParents.map(x=>x.record)}]]),
 biologicalAncestry:new Map([[childId,{source:child.args.source,parents:child.args.parents}]])};
const descendant=H.replayRecordedHumanBirth(nextArgs);
A.equal(H.verifyRecordedHumanBirth(JSON.parse(JSON.stringify(descendant)),nextArgs),true);
const inheritedSecondary=descendant.congenitalOrigin.loci['constitution-twin-organ-covenant-sensor'];
A.equal(inheritedSecondary.copies[nextSource.parentIds.indexOf(oldParent.bio.id)],null);
A.ok(['ordinary','twin-organ-covenant-sensor'].includes(inheritedSecondary.copies[nextSource.parentIds.indexOf(childId)]));
const forged=structuredClone(nextArgs.parents),forgedParent=forged.find(x=>x.id===childId);
forgedParent.bloodline.strength=forgedParent.bloodline.strength===100?0:100;
A.throws(()=>H.replayRecordedHumanBirth({...nextArgs,parents:forged}),/differs from original birth replay/);
A.throws(()=>H.replayRecordedHumanBirth({...nextArgs,biologicalAncestry:new Map()}),/same recorded birth/);
A.equal(O.verifyFounder(oldO,oldIdentity,oldG,8),true);

const Work=require('../rules/candidate-metabolic-work'),Meal=require('../rules/candidate-meal-support'),Time=require('../rules/time-passage'),U=require('../rules/unified'),C=require('../rules/core'),Q=require('../rules/typed-quantity');
const q=n=>Q.make('impact-work',String(n)),phrase='Both distinct compatible local organs have supported space, shared circulation and measured direct contact return with safe recovery.';
function witness(id,over={}){
 C.event(s,'story',phrase,{origin:Work.TWIN,actorId:p.source.actorId,location:s.world.location,intervalId:'organ_'+id,
 mode:'coupled-contact-signal',actualOutputOrganObservation:phrase,actualSensorOrganObservation:phrase,actualSeparateSpaceAndSharedCirculation:phrase,
 actualLocalSignalPathObservation:phrase,actualFeedbackAndSafeReturnObservation:phrase,actualCompatibleTissues:true,actualNoRespiratoryOrMovementObstruction:true,actualDirectContact:true,noHiddenTargetOrDamageInference:true,
 requestedSignalWork:q(2000),measuredReturnedWork:q(300),measuredInterferenceWork:q(100),measuredSharedFeedbackLimit:q(800),measuredLocalNoninjuriousLimit:q(3000),...over});
 return {witnessIndex:s.log.length-1};
}
function reject(args,rx){const frozen=JSON.stringify(s);A.throws(()=>Work.coupled(s,args),rx);A.equal(JSON.stringify(s),frozen);}
reject(witness('unfed'),/substrate/);
s.player.inventory.clean_rations=2;Meal.eat(s);Time.wait(s,{minutes:30});
reject(witness('incompatible',{actualCompatibleTissues:false}),/compatible/);
reject(witness('feedback',{measuredInterferenceWork:q(600)}),/feedback/);
reject(witness('energy',{measuredReturnedWork:q(2001)}),/calibration/);
const sta=s.player.stamina,minute=s.world.minutes,qi=s.player.qi,mana=s.player.mana;
const out=Work.coupled(s,witness('clear'));
A.equal(out.substrateSpent.value,'6000');A.equal(out.additionalHeat.value,'4300');A.equal(out.externalDissipation.value,'1700');
A.equal(out.measuredLocalSignalDistinguished,true);A.equal(s.player.stamina,sta-1);A.equal(s.world.minutes,minute+2);
A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);
const noisy=Work.coupled(s,witness('noisy',{measuredReturnedWork:q(200),measuredInterferenceWork:q(300)}));
A.equal(noisy.measuredLocalSignalDistinguished,false);A.equal(noisy.substrateSpent.value,'6000');
reject(witness('clear'),/already resolved/);
A.deepEqual(Work.read(JSON.parse(JSON.stringify(s))),Work.read(s));
const bad=structuredClone(s),row=bad.table.candidateMetabolicWork[0];row.source.result.substrateSpent.value='0';row.seal=hash(row.source);A.throws(()=>Work.read(bad),/coupled organ expenditure/);
U.sleep(s,{hours:8});A.equal(Work.read(s).accountedAdditionalHeat.value,'0');A.equal(Work.read(s).coupledOrgans.availableSharedSubstrate.value,'0');
console.log('P7 prospective Twin-Organ actual two-locus inheritance, paid shared demand, feedback, local sensing and replay PASS');
