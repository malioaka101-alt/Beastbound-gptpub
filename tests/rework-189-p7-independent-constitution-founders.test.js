'use strict';
// One bounded native source-generation assessment across the ten staged
// designs. Choose only original genetic fixture identities BEFORE any life,
// learning or action roll. No synthetic NPC phenotype, stage, or resource.
// This is not an autonomous cultivation or tactical trajectory.
require('./helpers/constitutional-catalogue').admitForAssessment(18);
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 N=require('../scripts/new-campaign'),People=require('../world/emergent-people'),
 Atlas=require('../world/atlas'),G=require('../rules/grouped-potential'),
 O=require('../rules/congenital-origins'),P=require('../rules/congenital-phenotype'),
 H=require('../rules/arcane-hollow-crown'),Build=require('../rules/build'),
 Study=require('../rules/independent-original-basic-techniques');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const opts={seed:941011,slug:'p7_constitution_npc_acceptance',mode:'guided',age:18,path:'undecided',startLocation:'crossing'};
const s=N.createIsolatedCandidate({...opts,constitutionCatalogueVersion:18}).state,
 old=N.createIsolatedCandidate({...opts,slug:'p7_constitution_npc_old',constitutionCatalogueVersion:8}).state;
const oldBefore=JSON.stringify(old.player.capabilityProfile),w=s.table.realm,t=People.ensure(w);
const region=Atlas.regions.find(r=>People.siteFor(r.id)==='crossing');
A.ok(region);
Object.assign(w.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});
Object.assign(w.countries[region.polity],{prosperity:75,stability:78});
const d=People.sourceDemand(w,region),day=Math.floor(s.world.minutes/1440);
A.ok(d);
const probe=People._debug.make(w,t,day,d),template=probe.birthSource,start=t.counter;
const kinds={
 'hollow-crown-core':p=>H.eligible(p),
 'quiet-horizon-soul':P.quietHorizon,
 'mirror-thread-anatomy':P.mirrorThread,
 'twin-current-identity':require('../rules/twin-current-maintenance').eligible,
 'tidal-marrow':require('../rules/tidal-marrow').eligible,
 'lantern-blood':require('../rules/lantern-blood').eligible,
 'hollow-scale-membrane':require('../rules/hollow-scale-membrane').eligible,
 'resonant-kin-archive':P.resonantKinArchive,
 'twin-organ-covenant':require('../rules/twin-organ-covenant').eligible,
 'void-load-constitution':require('../rules/void-load-constitution').eligible
};
const needed=new Set(Object.keys(kinds)),found=new Map();
let ordinary=null,dormantTwin=null,scanned=0;
for(let i=0;i<12000000&&(needed.size||!ordinary||!dormantTwin);i++){
 const id='person_'+(start+i+1),identity={seed:w.worldSeed,actorId:'emergent:'+id,originHash:hash({...template,id})};
 scanned=i+1;
 const category=O.rarity(identity);
 if(category==='none'&&ordinary)continue;
 const grouped=G.founder(identity),origin=O.founder(identity,grouped,18),key=origin.latentVariant?.templateId;
 if(category!=='none'&&!needed.has(key)&&!(key==='twin-organ-covenant'&&!dormantTwin))continue;
 const phenotype=P.founder(identity,grouped,origin,18);
 const expressed=key&&kinds[key]?.(phenotype);
 const kind=category==='none'?'ordinary':expressed&&needed.has(key)?key:!expressed&&key==='twin-organ-covenant'&&!dormantTwin?'partial-twin':null;
 if(!kind||kind==='partial-twin'&&phenotype.loci.filter(x=>x.expression==='expressed').length!==1)continue;
 // Counter skips alternate fixture identities, not elapsed world births.
 // Only the selected founding is materialized through the real owner.
 t.counter=start+i;
 const p=People._debug.make(w,t,day,d);
 A.equal(p.id,id);A.equal(p.originHash,identity.originHash);A.equal(People.verify(w,p),true);
 A.deepEqual(P.actorProfile(s,p.actorId),phenotype);
 A.equal(p.birthSource.constitutionCatalogueVersion,18);
 A.equal(p.mechanicalFoundation.congenitalOrigin.seal,origin.seal);
 A.deepEqual(p.practicedDisciplines,[]);A.deepEqual(p.knownTechniques,[]);
 A.equal(p.originalArcaneCore,undefined);A.equal(p.originalRiftExteriorAnchor,undefined);
 A.equal(p.originalSoulLatticeThree,undefined);
 if(kind==='ordinary')ordinary=p;
 else if(kind==='partial-twin')dormantTwin=p;
 else{found.set(kind,p);needed.delete(kind);}
}
A.equal(needed.size,0,'All original expressed independent founders required: '+[...needed].join(', '));
A.ok(ordinary&&dormantTwin,'Original ordinary and single-organ comparison founders required');
const reload=JSON.parse(JSON.stringify(s));
for(const [key,p] of found){
 const phenotype=P.actorProfile(s,p.actorId),restored=P.actorProfile(reload,p.actorId);
 A.equal(kinds[key](phenotype),true);A.deepEqual(restored,phenotype);
 const bad=structuredClone(s),actor=bad.table.realm.emergentPeople.people[p.id];
 actor.mechanicalFoundation.congenitalPhenotype.loci.find(x=>x.templateId===key).expression='dormant';
 A.throws(()=>P.actorProfile(bad,p.actorId),/Original congenital actor foundation/);
 A.equal(People.verify(bad.table.realm,actor),false);
}
const normal=P.actorProfile(s,ordinary.actorId),quiet=P.actorProfile(s,found.get('quiet-horizon-soul').actorId),
 mirror=P.actorProfile(s,found.get('mirror-thread-anatomy').actorId),
 crown=found.get('hollow-crown-core'),voidPerson=found.get('void-load-constitution'),voidP=P.actorProfile(s,voidPerson.actorId);
const snapshot=JSON.stringify(s);
A.equal(P.soulSensitivity(quiet,null,'self'),2);
A.equal(P.soulSensitivity(normal,quiet,'nearby'),-2);
A.equal(P.soulSensitivity(normal,normal,'nearby'),0);
A.equal(P.soulOutputCost(quiet,4),2);A.equal(P.soulOutputCost(normal,4),0);
A.deepEqual(P.mirrorThreadControl(mirror,null),{modifier:0,humanFeedbackDelta:0});
A.deepEqual(P.mirrorThreadControl(mirror,{interference:'unfamiliar-disturbance'}),{modifier:-2,humanFeedbackDelta:1});
A.deepEqual(P.mirrorThreadControl(normal,{interference:'unfamiliar-disturbance'}),{modifier:0,humanFeedbackDelta:0});
A.equal(P.twinOrgan(P.actorProfile(s,dormantTwin.actorId)),false);
A.equal(H.npcCapacity(s,crown,1),H.detachedCapacity(P.actorProfile(s,crown.actorId),Build.arcaneProfile(1).mana));
A.equal(H.npcCapacity(s,ordinary,1),Build.arcaneProfile(1).mana);
A.equal(crown.originalArcaneCore,undefined,'Constitutional capacity law is not an earned Core');
A.equal(P.externalConduit(voidP,'ordinary-external-mana').allowed,false);
A.equal(P.externalConduit(voidP,'ordinary-external-qi').allowed,true);
A.equal(P.externalConduit(normal,'ordinary-external-mana').allowed,true);
A.throws(()=>Study.profile(s,voidPerson,'arcane_spark'),/external Mana conduit/);
A.throws(()=>Study.profile(s,ordinary,'arcane_spark'),/No verified originally learned/);
A.equal(Study.afterDaily(s,{actor:voidPerson}),null);
A.equal(JSON.stringify(s),snapshot,'Constitutional source reads and rejected operation do not create a capability, spend resources or roll');
A.equal(JSON.stringify(old.player.capabilityProfile),oldBefore);
A.equal(P.playerProfile(old).source.calibrationVersion,8);
A.equal(P.rulesFor(8)['hollow-crown-core'],undefined);
console.log('P7 native independent IX–XVIII founder and shared constitutional source boundaries PASS '+JSON.stringify({scanned,expressed:[...found.keys()],partialTwin:dormantTwin.actorId,ordinary:ordinary.actorId}));
