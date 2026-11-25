'use strict';
// Actual original first-life/grouped potential sources; controlled bounded
// native opportunity, not a claimed naturally completed autonomous trajectory.
const A=require('node:assert/strict'),E=require('../engine'),Realm=require('../world/simulation'),Wild=require('../world/wild-lives'),G=require('../world/beast-grouped-potential'),X=require('../world/native-biological-experiments'),Atlas=require('../world/atlas'),C=require('../rules/core'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const s=E.newGame({seed:819002,name:'Native experiment fixture',path:'undecided'});
A.ok(E.dispatch(s,'travel forest').ok);Realm.ensure(s);
const specimens={};
for(let i=0;i<180&&Object.keys(specimens).length<2;i++){
 A.ok(E.dispatch(s,'explore').ok);const b=s.beasts[s.encounter.beastId];
 if(G.supported(b.species)&&!specimens[b.species]){
  const original=Wild._debug.originalEncounter(s,{safetyAction:true});specimens[b.species]={state:structuredClone(s),id:b.id,event:structuredClone(original.ev)};
 }
 A.ok(E.dispatch(s,'leave').ok);
}
A.equal(Object.keys(specimens).length,2);
for(const [species,{state,id,event}] of Object.entries(specimens)){
 state.mechanicsVersion=2;state.table.realm.mechanicsVersion=2;
 const b=state.beasts[id];Wild._debug.ensure(state,b,event);
 state.encounter=null;b.away=true;b.sapience=0;b.condition=100;b.needs={hunger:10,fatigue:20};
 const from=b.location??state.world.location;b.location=from;
 const to=species==='stonehare'?E.LOCATIONS[from].exits.find(x=>E.LOCATIONS[x]?.spawns?.includes(species)):from;
 A.ok(to);b.location=to;
 Object.assign(state.table.realm.ecosystems[Atlas.LOCATION_REGION[to]],{quality:80,water:80,pressure:10,forage:80});
 const law=X.sourceLaw(state,b),ap=X.aptitude(b,law);A.ok(law);A.equal(ap.potentialSeal,b.groupedPotential.seal);
 const day=Math.floor(state.world.minutes/1440),w={type:'offscreen-sixday',day,action:species==='fenfox'?'ordinary-territorial-life':'roamed-through-existing-habitat-link',fromLocation:from,location:to,observed:false};
 b.individualLife.history.push(w);b.individualLife.lastTickDay=day;
 const playerSeed=state.rngState,log=JSON.stringify(state.log),baseEnergy=b.energy;
 for(let n=1;n<100000;n++){const r={rngState:n};if(C.resolvedCheck(C.die(r),ap.modifier,13,false).success){b.individualLife.rngState=n;break;}}
 const before=structuredClone(state),out=X.afterLife(state,b,w,.2);
 A.ok(out?.outcome.manifested);A.equal(b.energy,baseEnergy-law.baseEnergy);A.equal(state.rngState,playerSeed);A.equal(JSON.stringify(state.log),log);
 A.equal(X.verify(state,b),true);A.equal(X.afterLife(state,b,w,.2),null);
 A.equal(b.needs.fatigue,species==='stonehare'?18:20);A.equal(X.history(state,b).degree,2);
 const bad=structuredClone(state),row=bad.beasts[id].individualLife.nativeExperiments[0];row.source.afterEnergy++;row.seal=hash(row.source);A.equal(X.verify(bad,bad.beasts[id]),false);
 const failed=before.beasts[id];for(let n=1;n<100000;n++){const r={rngState:n};if(!C.resolvedCheck(C.die(r),ap.modifier,12,false).success){failed.individualLife.rngState=n;break;}}
 const f=X.afterLife(before,failed,failed.individualLife.history.at(-1),.2);A.equal(f.outcome.manifested,null);A.equal(failed.energy,baseEnergy-law.baseEnergy);A.equal(X.verify(before,failed),true);
 state.world.minutes+=1440;const later={...w,day:day+1};b.individualLife.history.push(later);b.individualLife.lastTickDay=day+1;
 b.energy=b.maxEnergy;for(let n=1;n<100000;n++){const r={rngState:n};if(C.resolvedCheck(C.die(r),ap.modifier,15,false).success){b.individualLife.rngState=n;break;}}
 const next=X.afterLife(state,b,later,.1);A.equal(next.energySpent,law.baseEnergy-1);A.ok(next.outcome.manifested);A.equal(X.history(state,b).degree,4);
 const copy=JSON.parse(JSON.stringify(state));A.equal(X.verify(copy,copy.beasts[id]),true);
 // Historical record survives a changed form; this controlled mutation is
 // not an authentic evolution and cannot establish current compatibility.
 copy.beasts[id].evolutionStage='different form';A.equal(X.history(copy,copy.beasts[id]).currentLaw,null);
}
console.log('Native biological experiments: real original source aptitude, two distinct organ outputs, independent check, failed expenditure, retained restrained use, reload and form boundary PASS (controlled opportunity).');
