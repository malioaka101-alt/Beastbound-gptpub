'use strict';
// Isolated prospective XV. Real deterministic founder, real owned
// rations and native elapsed time; no production registration or migration.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);'),op);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),
 T=require('../rules/hollow-scale-membrane'),Work=require('../rules/candidate-metabolic-work'),Meal=require('../rules/candidate-meal-support'),
 U=require('../rules/unified'),Time=require('../rules/time-passage'),C=require('../rules/core'),Q=require('../rules/typed-quantity');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),q=(k,v)=>Q.make(k,String(v));
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:15};
const probe=N.createIsolatedCandidate({...opts,slug:'hollow_scale_probe'}).state,seed=probe.table.realm.worldSeed;
let selected=null;
for(let i=0;i<1500000&&!selected;i++){
 const slug='p7_hollow_scale_'+i,id={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-15'])};
 if(O.rarity(id)!=='rare')continue;
 const g=G.founder(id),o=O.founder(id,g,15);
 if(o.latentVariant?.templateId!=='hollow-scale-membrane')continue;
 if(T.eligible(P.founder(id,g,o,15)))selected=slug;
}
A.ok(selected,'Actual deterministically expressed Hollow-Scale founder');
const s=N.createIsolatedCandidate({...opts,slug:selected}).state,p=P.playerProfile(s);
A.ok(T.eligible(p));A.equal(P.rulesFor(14)['hollow-scale-membrane'],undefined);A.equal(P.rulesFor(15)['lantern-blood'],P.rulesFor(14)['lantern-blood']);
const phrase='An actual isolated non-articular living scale patch receives measured conducted heat and safely transfers retained heat to the measured independent sink before full reversion.';
function witness(id,over={}){
 C.event(s,'story',phrase,{origin:Work.SCALE,actorId:p.source.actorId,location:s.world.location,contactId:'scale_'+id,
 mode:'external-conductive-heat',region:'forearm-local-patch',sinkId:'local_sink_a',actualNonArticularPatch:true,
 actualLivingScaleInterface:true,actualSupportedOpening:true,actualCompleteReversion:true,actualCompatibleFlexAndRespiration:true,
 noOtherBodyOrMaterialAffectedWithoutSupport:true,actualSourceAndContactObservation:phrase,actualLocalToleranceObservation:phrase,
 actualSinkAndReturnObservation:phrase,actualResidualBodyHeatObservation:phrase,
 incomingHeat:q('impact-work',12000),measuredMembraneTolerance:q('impact-work',18000),measuredResidualBodyLimit:q('impact-work',10000),measuredExternalSinkCapacity:q('impact-work',12000),...over});
 return {witnessIndex:s.log.length-1};
}
function rejected(args,rx){const before=JSON.stringify(s);A.throws(()=>Work.scale(s,args),rx);A.equal(JSON.stringify(s),before);}
A.equal(Work.read(s).membrane.microstructure,'resting');A.equal(Work.read(s).accountedAdditionalHeat.value,'0');
rejected(witness('unsupported',{actualCompatibleFlexAndRespiration:false}),/compatible/);
rejected(witness('no_return',{actualCompleteReversion:false}),/complete reversion/);
rejected(witness('range',{incomingHeat:q('impact-work',20001)}),/material tolerance/);
rejected(witness('material',{measuredMembraneTolerance:q('impact-work',11000)}),/material tolerance/);
rejected(witness('body',{measuredResidualBodyLimit:q('impact-work',6000)}),/residual tissue/);
rejected(witness('sink',{measuredExternalSinkCapacity:q('impact-work',5999)}),/external heat sink/);
const sta=s.player.stamina,qi=s.player.qi,mana=s.player.mana,minute=s.world.minutes,rng=s.rngState;
const out=Work.scale(s,witness('first'));
A.equal(out.temporarilyRetained.value,'6000');A.equal(out.transferredToExternalSink.value,'6000');
A.equal(out.residualIncidentHeat.value,'6000');A.equal(out.reversionHeat.value,'1000');A.equal(out.additionalHeat.value,'7000');
A.equal(out.finalRetainedHeat.value,'0');A.equal(out.finalMicrostructure,'resting');
A.equal(s.player.stamina,sta-2);A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);A.equal(s.world.minutes,minute+3);A.equal(s.rngState,rng);
if(s.player.stamina<4)U.sleep(s,{hours:8});
const two=Work.scale(s,witness('second'));A.equal(two.sinkTotalReceived.value,'12000');
if(s.player.stamina<2)U.sleep(s,{hours:8});
rejected(witness('exhausted_sink'),/external heat sink/);
rejected(witness('resize_sink',{measuredExternalSinkCapacity:q('impact-work',24000)}),/sink capacity/);
rejected(witness('first',{sinkId:'different_sink'}),/already resolved/);
A.deepEqual(Work.read(JSON.parse(JSON.stringify(s))),Work.read(s));
A.deepEqual(require('../rules/congenital-capability').readPlayer(s).channels.membrane.thermalAccount,Work.read(s));
const bad=structuredClone(s),row=bad.table.candidateMetabolicWork.find(x=>x.source.origin===Work.SCALE);
row.source.result.transferredToExternalSink.value='0';row.seal=hash(row.source);A.throws(()=>Work.read(bad),/scale expenditure/);
U.sleep(s,{hours:8});A.equal(Work.read(s).accountedAdditionalHeat.value,'0');
rejected(witness('no_sink_refill'),/external heat sink/);
const d=s.log[witness('heat',{sinkId:'new_sink'}).witnessIndex].details;
A.throws(()=>T.solve(d,6999n),/thermal headroom/);
A.equal(T.solve(d,7000n).additionalHeat.value,'7000');
console.log('P7 prospective Hollow-Scale source-born paid opening, local thermal conservation, finite sink, return and replay PASS');
