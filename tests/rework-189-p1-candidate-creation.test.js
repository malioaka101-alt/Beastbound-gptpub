'use strict';
// Real original campaign/person creation owners, in-memory only.
// No production dispatcher may play or serialize the candidate world.
const A=require('node:assert/strict'),E=require('../engine'),R=require('../rules');
const N=require('../scripts/new-campaign'),Character=require('../rules/character');
const G=require('../rules/grouped-potential'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Foundations=require('../world/person-mechanical-foundations'),
 Atlas=require('../world/atlas');
const options={seed:912433101,slug:'rework_189_test',mode:'guided',homeRegion:'morrowfen_basin',age:10};
const legacy=N.create(options).state,before=E.exportGame(legacy);
const candidate=N.createIsolatedCandidate(options).state,repeated=N.createIsolatedCandidate(options).state;
const w=Realm.peek(candidate),profile=candidate.player.capabilityProfile;
A.equal(candidate.mechanicsVersion,2);A.equal(w.mechanicsVersion,2);
A.equal(profile.version,2);A.deepEqual(profile,repeated.player.capabilityProfile);
A.equal(profile.grouped.source.actorId,'player:'+options.slug);
A.equal(profile.grouped.source.kind,'human-founder');
const C=require('../rules/congenital-origins');
A.equal(profile.congenitalOrigin.source.groupedSourceSeal,profile.grouped.seal);
A.deepEqual(profile.congenitalOrigin,repeated.player.capabilityProfile.congenitalOrigin);
A.equal(Object.hasOwn(legacy.player.capabilityProfile,'congenitalOrigin'),false);
A.equal(Object.hasOwn(Character.publicStatus(candidate),'congenitalOrigin'),false);
const altered=structuredClone(candidate);altered.player.capabilityProfile.congenitalOrigin.incidence='forged';
A.throws(()=>Character.ensure(altered),/congenital player origin is not verified/);
A.equal(Object.keys(profile.grouped.anchors).length,6);
for(const [key,data] of Object.entries(profile.potential)){
 A.equal(data.latent,profile.grouped.potential[key]);A.deepEqual(data.assessments,[]);
}
A.equal(candidate.rngState,legacy.rngState,'grouped creation consumes no player RNG');
A.equal(candidate.world.minutes,legacy.world.minutes,'grouped creation consumes no time');
A.deepEqual(candidate.player.attributes,legacy.player.attributes);
A.deepEqual(candidate.table.combatants.player,legacy.table.combatants.player,' no free physical power');
const renamed=N.createIsolatedCandidate({...options,name:'Alder Vale'}).state;
A.deepEqual(renamed.player.capabilityProfile.grouped,profile.grouped,'display name cannot reroll potential');
A.equal(Character.ensure(candidate),profile);
const invalid=structuredClone(candidate);
invalid.player.capabilityProfile.potential.meridianBreadth.latent=profile.potential.meridianBreadth.latent===9?8:9;
A.throws(()=>Character.ensure(invalid),/differs from original source/);
const tampered=structuredClone(candidate);
tampered.player.capabilityProfile.grouped.anchors.arcane=0;
A.throws(()=>Character.ensure(tampered),/source is not verified/);
const substituted=structuredClone(candidate);
substituted.player.capabilityProfile=structuredClone(legacy.player.capabilityProfile);
A.throws(()=>Character.ensure(substituted),/no automatic migration/);
A.throws(()=>N.createIsolatedCandidate({...options,gmOpening:{}}),/no playable opening/);
// Genuine ecological/economic cause supplies the original founder owner.
// _debug.make is the same factory sixday invokes, not a custom character generator.
function found(s){
 const rw=Realm.peek(s),d=Atlas.regions.map(reg=>People.sourceDemand(rw,reg)).find(Boolean);
 A.ok(d,'actual inherited world conditions supply a source demand');
 const p=People._debug.make(rw,People.ensure(rw),0,d);
 A.equal(People.verify(rw,p),true);A.equal(Foundations.verify(rw,p),true);
 return p;
}
const p=found(candidate),saved=structuredClone(p);
A.equal(p.birthSource.mechanicalFoundationVersion,2);
A.equal(p.mechanicalFoundation.version,2);
const PhysicalBase=require('../rules/individual-physical-baseline');
A.deepEqual(p.mechanicalFoundation.physicalBaseline.matureReference,PhysicalBase.reference(p.mechanicalFoundation.baselineAttributes));
A.equal(p.mechanicalFoundation.physicalBaseline.source.lifeSeal,null);
A.equal(p.mechanicalFoundation.physicalBaseline.modelledNotMeasured,true);
A.equal(Object.hasOwn(p.mechanicalFoundation.physicalBaseline,'currentAge'),false);
const badBody=structuredClone(p);badBody.mechanicalFoundation.physicalBaseline.matureReference.force.value='999999';
A.equal(Foundations.verify(w,badBody),false);
A.equal(Object.hasOwn(legacy.player.capabilityProfile,'physicalBaseline'),false);
A.equal(p.mechanicalFoundation.grouped.source.actorId,p.actorId);
A.ok(C.verifyFounder(p.mechanicalFoundation.congenitalOrigin,{seed:w.worldSeed,actorId:p.actorId,originHash:p.originHash},p.mechanicalFoundation.grouped));
const falseOrigin=structuredClone(p);falseOrigin.mechanicalFoundation.congenitalOrigin.incidence='forged';
A.equal(Foundations.verify(w,falseOrigin),false);
A.equal(p.mechanicalFoundation.grouped.source.individualOriginHash,p.originHash);
A.equal(p.mechanicalFoundation.grouped.source.worldSeedHash,profile.grouped.source.worldSeedHash);
A.deepEqual(p.mechanicalFoundation.unassessedPotential,
 Object.fromEntries(Foundations.POTENTIAL.map(k=>[k,p.mechanicalFoundation.grouped.potential[k]])));
A.equal(G.verifyFounder(p.mechanicalFoundation.grouped,{seed:w.worldSeed,actorId:p.actorId,originHash:p.originHash}),true);
A.deepEqual(p.practicedDisciplines,[]);A.deepEqual(p.knownTechniques,[]);A.equal(p.ancestry,null);
const repeat=found(repeated);
A.deepEqual(repeat.mechanicalFoundation,saved.mechanicalFoundation);
p.name='Changed display name';A.equal(People.verify(w,p),true);
const bad=structuredClone(p);bad.mechanicalFoundation.unassessedPotential.meridianBreadth=0;
A.equal(Foundations.verify(w,bad),false);A.equal(People.verify(w,bad),false);
const v1world=Realm.peek(legacy);
A.equal(People.verify(v1world,p),false,'candidate source rejected by legacy world');
A.equal(E.exportGame(legacy),before,'old creation remains unchanged');
const old=found(legacy);
A.equal(old.birthSource.mechanicalFoundationVersion,1);
A.equal(old.mechanicalFoundation.version,1);
A.equal(Object.hasOwn(old.mechanicalFoundation,'grouped'),false);
A.equal(legacy.player.capabilityProfile.version,1);
A.equal(Object.hasOwn(legacy,'mechanicsVersion'),false);
const stateBefore=JSON.stringify(candidate);
A.throws(()=>E.importGame(stateBefore),/Unsupported mechanics version/);
A.throws(()=>E.exportGame(candidate),/Unsupported mechanics version/);
A.throws(()=>E.dispatch(candidate,'look'),/Unsupported mechanics version/);
A.throws(()=>R.act(candidate,{system:'world',operation:'wait',params:{minutes:17}}),/Unsupported mechanics version/);
A.equal(JSON.stringify(candidate),stateBefore);
console.log('P1 isolated original player/NPC creation PASS: verified grouped source, stable identities, private founding, v1 preserved and all playable entry points rejected');
