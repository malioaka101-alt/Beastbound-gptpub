'use strict';
// Real original encounter and first individual-life owner in isolated state.
// Prepare an encounter using the original unchanged v1 kernel; opt into the
// disposable candidate BEFORE the first individual-life snapshot. This is
// not v2 playable encounter generation, retroactive save migration or birth.
const A=require('node:assert/strict'),E=require('../engine'),Realm=require('../world/simulation'),
 Wild=require('../world/wild-lives'),G=require('../world/beast-grouped-potential');
const s=E.newGame({seed:819002,name:'Native Potential Fixture',path:'undecided'});
A.ok(E.dispatch(s,'travel forest').ok);
Realm.ensure(s);
const specimens={};
for(let tries=0;tries<180&&Object.keys(specimens).length<2;tries++){
 A.ok(E.dispatch(s,'explore').ok);
 const b=s.beasts[s.encounter.beastId];
 if(G.supported(b.species)&&!specimens[b.species]){
  const original=Wild._debug.originalEncounter(s,{safetyAction:true});
  specimens[b.species]={state:structuredClone(s),id:b.id,event:structuredClone(original.ev)};
 }
 A.ok(E.dispatch(s,'leave').ok);
}
A.equal(Object.keys(specimens).length,2);
const profiles={};
for(const [species,{state,id,event}] of Object.entries(specimens)){
 const legacy=structuredClone(state),old=legacy.beasts[id];
 Wild._debug.ensure(legacy,old,event);
 A.equal(Object.hasOwn(old,'groupedPotential'),false);
 const fresh=()=>{const v=structuredClone(state);v.mechanicsVersion=2;v.table.realm.mechanicsVersion=2;return v;};
 const candidate=fresh(),b=candidate.beasts[id],original=structuredClone(b);
 const rng=candidate.rngState,t=candidate.world.minutes;
 Wild._debug.ensure(candidate,b,event);
 A.equal(b.individualLife.source.potentialVersion,2);
 A.equal(G.verify(candidate,b),true);
 A.equal(b.groupedPotential.source.originalSpecies,species);
 A.equal(b.groupedPotential.source.individualLifeHash,b.individualLife.sourceHash);
 A.equal(Object.keys(b.groupedPotential.anchors).length,5);
 A.equal(Object.keys(b.groupedPotential.potential).length,15);
 for(const [group,fields] of Object.entries(G.groups)){
  const anchor=b.groupedPotential.anchors[group];
  A.ok(anchor>=1&&anchor<=9);
  for(const f of fields)A.ok(b.groupedPotential.potential[f]>=1&&b.groupedPotential.potential[f]<=9&&Math.abs(b.groupedPotential.potential[f]-anchor)<=2);
 }
 A.deepEqual(b.potential,original.potential,'legacy native numbers not silently converted');
 for(const k of ['hp','energy','level','xp','owner','consent','techniques','individualGrade'])
  A.deepEqual(b[k],original[k],k+' not granted or altered');
 A.equal(candidate.rngState,rng);A.equal(candidate.world.minutes,t);
 const sealed=JSON.stringify(b.groupedPotential);
 Wild._debug.ensure(candidate,b,null);
 A.equal(JSON.stringify(b.groupedPotential),sealed);
 const replay=fresh();Wild._debug.ensure(replay,replay.beasts[id],event);
 A.equal(JSON.stringify(replay.beasts[id].groupedPotential),sealed);
 const wrong=structuredClone(candidate);wrong.beasts[id].groupedPotential.anchors.somatic=0;
 A.equal(G.verify(wrong,wrong.beasts[id]),false);
 A.throws(()=>Wild._debug.ensure(wrong,wrong.beasts[id],null),/failed verification/);
 const absent=structuredClone(candidate);delete absent.beasts[id].groupedPotential;
 A.throws(()=>Wild._debug.ensure(absent,absent.beasts[id],null),/failed verification/);
 const masquerade=structuredClone(candidate);masquerade.beasts[id].groupedPotential=old.groupedPotential;
 A.equal(G.verify(masquerade,masquerade.beasts[id]),false);
 A.throws(()=>E.exportGame(candidate),/Unsupported mechanics version/);
 profiles[species]={source:b.groupedPotential.source,anchors:b.groupedPotential.anchors};
}
A.equal(G.supported('glasswing'),false);
A.notDeepEqual(G.plans.fenfox.priors,G.plans.stonehare.priors,'distinct authored organ-related aptitude laws');
console.log('P1 native species potential PASS: two genuine first-life sources, five groups / 15 fields each, no RNG, no powers, no legacy conversion; '+JSON.stringify(profiles));
