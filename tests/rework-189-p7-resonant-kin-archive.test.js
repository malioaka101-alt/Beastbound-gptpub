'use strict';
// Prospective XVI. Original biological founding and birth owners only;
// controlled source page demonstrates recognition, not a live inheritance
// or an invented learned method. Actual custody exercised separately.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]);'),op);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),
 H=require('../world/origin-heredity'),Kin=require('../rules/resonant-kin-archive');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:16};
const probe=N.createIsolatedCandidate({...opts,slug:'resonant_kin_probe'}).state,seed=probe.table.realm.worldSeed;
let selected=null,founderIdentity=null,dormant=null;
for(let i=0;i<250000&&(!selected||!dormant);i++){
 const slug='p7_resonant_kin_'+i,id={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-16'])};
 if(O.rarity(id)!=='uncommon')continue;
 const g=G.founder(id),o=O.founder(id,g,16);
 if(o.latentVariant?.templateId!=='resonant-kin-archive')continue;
 if(P.resonantKinArchive(P.founder(id,g,o,16))){if(!selected){selected=slug;founderIdentity=id;}}else dormant??=slug;
}
A.ok(selected&&dormant,'Actual independently drawn expressed and dormant Resonant Kin founders');
const s=N.createIsolatedCandidate({...opts,slug:selected}).state,p=P.playerProfile(s);
A.ok(P.resonantKinArchive(p));A.equal(P.rulesFor(15)['resonant-kin-archive'],undefined);
A.equal(P.rulesFor(16)['hollow-scale-membrane'],P.rulesFor(15)['hollow-scale-membrane']);
A.equal(Kin.recognition(s,null,p.source.actorId,s.world.minutes),null);
A.equal(Object.hasOwn(p,'techniques'),false);A.equal(Object.hasOwn(p,'mastery'),false);
function parent(identity){
 const g=G.founder(identity),o=O.founder(identity,g,16);
 return {g,o,bio:{id:identity.actorId,originSourceHash:identity.originHash,physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),bloodline:{id:'fixture-lineage',strength:50,expression:'dormant'}}};
}
const parents=[parent(founderIdentity),parent({seed,actorId:'fixture:kin-other',originHash:hash('ordinary-parent')})].sort((a,b)=>a.bio.id.localeCompare(b.bio.id));
let child=null;
for(let i=0;i<100&&!child;i++){
 const source={origin:'recorded-human-birth-v1',childId:'kin_child_'+i,parentIds:parents.map(a=>a.bio.id),sourceHashes:parents.map(a=>a.bio.originSourceHash),birthWitnessHash:hash(['kin-child',i]),constitutionCatalogueVersion:16};
 const args={seed,source,parents:parents.map(a=>a.bio),groupedParents:parents.map(a=>({id:a.bio.id,profile:a.g})),constitutionalParents:parents.map(a=>({id:a.bio.id,record:a.o})),ancestry:new Map(),constitutionalAncestry:new Map()};
 const result=H.groupedHumanBirth(args);
 if(P.resonantKinArchive(result.congenitalPhenotype))child={result,args};
}
A.ok(child,'Original independent genetic transmission and actual expression');
A.deepEqual(H.groupedHumanBirth(child.args),child.result);
for(const k of ['techniques','mastery','manuscripts','archiveRights','learnedMemories'])
 for(const x of [child.result,child.result.congenitalOrigin,child.result.congenitalPhenotype])A.equal(Object.hasOwn(x,k),false);
const actorId=p.source.actorId,minute=s.world.minutes,
 page={id:'controlled-verified-page',ownerId:actorId,createdMinute:minute-10,creationSeal:'a'.repeat(64),lastTransferSeal:'b'.repeat(64),learnedSourceHash:'c'.repeat(64)};
A.equal(Kin.recognition(s,page,actorId,minute),null,'Ordinary page is not automatically an archive');
const archived={...page,kinArchive:{version:1,noInheritedKnowledgeOrAccess:true,originalCreationSeal:page.creationSeal,learnedSourceHash:page.learnedSourceHash,preservationMinute:minute-5}};
const rec=Kin.recognition(s,archived,actorId,minute);A.equal(rec.modifier,1);A.equal(rec.phenotypeSeal,p.seal);
A.equal(Kin.recognition(s,{...archived,ownerId:'other'},actorId,minute),null);
A.equal(Kin.recognition(s,{...archived,kinArchive:{...archived.kinArchive,preservationMinute:minute+1}},actorId,minute),null);
const d=N.createIsolatedCandidate({...opts,slug:dormant}).state,dp=P.playerProfile(d);A.equal(P.resonantKinArchive(dp),false);
A.equal(Kin.recognition(d,{...archived,ownerId:dp.source.actorId},dp.source.actorId,d.world.minutes),null);
A.deepEqual(Kin.recognition(JSON.parse(JSON.stringify(s)),archived,actorId,minute),rec);
console.log('P7 prospective Resonant Kin original founding/birth, inherited sense only and bounded recognition PASS');
