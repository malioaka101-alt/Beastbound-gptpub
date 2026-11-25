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
 A.equal(X.history(copy,copy.beasts[id]).degree,0);
 // Actual native rite, not a synthetic form-name mutation. A retained
 // biological mechanism is explicitly committed before the original roll.
 const Branch=require('../rules/evolution-branch-web'),Guard=require('../rules/evolution-guard'),M=require('../rules/independent-original-beast-maturity'),N=require('../rules/independent-original-native-evolution');
 const z=structuredClone(state),animal=z.beasts[id];z.world.location=animal.location;z.world.minutes=Math.floor(z.world.minutes/1440)*1440+600;animal.away=false;animal.consent=false;animal.sapience=0;animal.mood='relaxed';animal.energy=animal.maxEnergy;
 const phrase='Measured retained original organ structure, native expression mechanism, and compatible transformed anatomy without granted mastery.';
 const branchId='retained_native_mechanism',regionId=Atlas.LOCATION_REGION[animal.location],
  form={species,formName:'Retained organ form',speciesGrade:animal.speciesGrade,individualGrade:animal.individualGrade,size:'Small',
   anatomy:['Measured stable native skeletal structure','Measured compatible native energy circulation'],
   magicalOrgans:[law.organ],abilities:[{name:law.ability,effect:phrase,cost:law.baseEnergy+' Energy',limit:'Actual compatible native expression and local conditions',source:phrase,nativeMechanism:{organ:law.organ,effect:law.effect,baseEnergy:law.baseEnergy,biologySeal:law.biologySeal}}],
   needs:{diet:'Original compatible food',habitat:'Original compatible habitat',care:'Natural recovery'},levelCap:30,maxHp:animal.maxHp,maxEnergy:animal.maxEnergy};
 Branch.branch(z,{beastId:id,branchId,source:phrase,incompatibleWith:[],ecology:{regionId,minForage:0,minWater:0,minQuality:0,maxPressure:100,riteEnergy:1,riteCondition:0,basis:phrase},
  parameters:{beastId:id,branchId,name:'Retained native form',kind:'normal',grade:1,requiredYears:0,potential:3,gradeCeiling:1,documented:true,specialConditionsMet:false,conditions:[{label:'Actual compatible form prerequisite',met:true,known:true}],formProfile:form,eventStats:{basis:phrase,vigor:20,will:20}}});
 const reg=Guard.record(z,{beastId:id,branchId});
 C.event(z,'story',phrase,{origin:M.WITNESS,beastId:id,branchId,location:animal.location,observedIndividualBiology:phrase,noTransformationOrConsent:true});
 M.enroll(z,{key:reg.key,witnessIndex:z.log.length-1});
 C.event(z,'story',animal.name+' '+phrase,{origin:N.WITNESS,beastId:id,branchId,species,form:'Base',targetForm:form.formName,location:animal.location,measuredSapience:0,selfInitiatedOpportunity:true,noExternalHandlerOrCatalyst:true,observedBehaviour:phrase,physiologicalOpportunity:phrase,independentLimit:phrase});
 for(let n=1;n<100000;n++){const rng={rngState:n};if(Wild._debug.draw(rng)<.42){animal.individualLife.rngState=n;break;}}
 const evolved=N.attempt(z,{key:reg.key,witnessIndex:z.log.length-1});
 A.ok(evolved.independentlyAccepted);A.equal(animal.evolutionStage,form.formName);
 const adapted=X.sourceLaw(z,animal);A.ok(adapted.evolution.riteSeal);A.equal(X.history(z,animal).degree,0);
 z.world.minutes+=1440;animal.away=true;animal.energy=animal.maxEnergy;
 const newDay=Math.floor(z.world.minutes/1440),event2={...w,day:newDay};animal.individualLife.history.push(event2);animal.individualLife.lastTickDay=newDay;
 for(let n=1;n<100000;n++){const rng={rngState:n};if(C.resolvedCheck(C.die(rng),ap.modifier,15,false).success){animal.individualLife.rngState=n;break;}}
 const re=X.afterLife(z,animal,event2,.1);A.ok(re?.outcome.manifested);A.equal(re.energySpent,law.baseEnergy);
 A.equal(animal.individualLife.nativeExperiments.at(-1).source.plan.adaptedFrom,animal.individualLife.nativeExperiments[1].seal);
 A.equal(X.history(z,animal).degree,2);A.equal(X.verify(z,animal),true);
 const altered=structuredClone(z);altered.beasts[id].magicalOrgans=[];A.equal(X.sourceLaw(altered,altered.beasts[id]),null);
}
console.log('Native biological experiments: real original source aptitude, two distinct organ outputs, independent check, failed expenditure, retained restrained use, reload and form boundary PASS (controlled opportunity).');
