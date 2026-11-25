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
 // The same actual learned mechanism can inform existing defensive
 // native execution. A controlled encounter baseline exercises the
 // shared source and real owner; full natural encounter trajectory separate.
 if(species==='fenfox'){
  const P=require('../rules/native-technique-practice'),Partner=require('../rules/tactical-partner-veil'),z=structuredClone(state),animal=z.beasts[id],wanted=P.scope(animal),
   minute=z.world.minutes,initial={nativePracticeProtocol:1,nativeExperimentProtocol:1,partnerSources:{rows:[{id,beast:structuredClone(animal)}]}};
  A.equal(P.experimentalBasis(z,wanted,minute-1440),null);
  initial.nativeExperimentSources=P.sources(z,initial,'different-enemy',minute);
  A.equal(initial.nativeExperimentSources.length,1);
  P.verifySources(z,initial,'different-enemy',minute);
  const forged=structuredClone(initial);forged.nativeExperimentSources[0].sourceSeal='foreign';
  A.throws(()=>P.verifySources(z,forged,'different-enemy',minute),/Altered original native experiment/);
  A.throws(()=>P.verifySources(z,initial,'different-enemy',minute-1440),/Altered original native experiment/);
  const prose='A brief actual restrained mist expression crosses the observed opposing sightline.',
   context={version:2,observation:prose,factors:[{axis:'visibility',level:'minor-obstacle',reason:prose}]};
  z.battle={round:1,tacticalOpening:{seal:'controlled-native-opening'},tacticalActions:{initial,rows:[]}};
  animal.energy=animal.maxEnergy;
  for(let n=0;n<100&&!Partner.chosen(z,animal,'alert','guard');n++)z.battle.round++;
  A.equal(Partner.chosen(z,animal,'alert','guard'),true);
  const before=animal.energy,selected=Partner.preflight(z,animal,'alert','guard',{difficultyContexts:{opponent:context},[Partner.WITNESS]:{effectBeforeOpposingContact:true,locallyObservedMistAndSightline:prose,noDamageOrExtraDurationAssumed:true,originalGlimmerVeilObserved:true}});
  A.equal(selected.refinement.sourceKind,'independent-biological-experiment');A.equal(selected.energySpent,4);
  A.equal(P.archived(initial,[],animal,context,selected.refinement),4);
  Partner.commit(z,selected);A.equal(animal.energy,before-4);
  A.equal(P.refinement([],wanted,{...context,factors:[{...context.factors[0],level:'major-obstacle'}]},initial.nativeExperimentSources),null);
  A.throws(()=>P.archived({...initial,nativeExperimentSources:[]},[],animal,context,selected.refinement),/refinement source/);
 }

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
 // Exercise the real shared assisted rite separately, before native
 // enrollment, with controlled willingness and original ecology. The
 // guarded consent UI is separately covered by evolution-consent tests.
 {
  const P=require('../rules/progress'),assisted=structuredClone(z),a=assisted.beasts[id],r=P.get(assisted,reg.key);
  a.consent=true;assisted.player.inventory.moss_crystal=1;
  const invalid=structuredClone(assisted),badAnimal=invalid.beasts[id];
  badAnimal.groupedPotential.potential.patternPlasticity=99;
  const frozen=JSON.stringify(invalid);
  A.throws(()=>P.evolutionEvent(invalid,P.get(invalid,reg.key),{source:phrase,beastWilling:true,care:{catalysts:['moss_crystal']}}),/Actual original grouped biological potential/);
  A.equal(JSON.stringify(invalid),frozen);
  const apt=P.nativeEvolutionAptitude(assisted,a),individualRng=a.individualLife.rngState,energy=a.energy,
   context=Branch.beforeEvent(assisted,r,a),expected=P.evolutionTrialSpec(r,1,apt);
  const actual=P.evolutionEvent(assisted,r,{source:phrase,beastWilling:true,care:{catalysts:['moss_crystal']}});
  Branch.afterEvent(assisted,r,a,actual,context);
  A.equal(r.evolved,true);A.equal(a.energy,energy-1);A.equal(assisted.player.inventory.moss_crystal,undefined);
  A.deepEqual(r.lastEvent.evolutionAptitude,apt);A.equal(r.lastEvent.actualCareBonus,1);
  A.equal(a.individualLife.rngState,individualRng);A.equal(actual.evolutionAptitude,undefined);
  for(const roll of actual.rolls)A.equal(roll.total,roll.roll+expected.modifier+C.naturalAdjustment(roll.roll));
  A.deepEqual(JSON.parse(JSON.stringify(assisted)).table.evolution[reg.key].lastEvent.evolutionAptitude,apt);
 }
 C.event(z,'story',phrase,{origin:M.WITNESS,beastId:id,branchId,location:animal.location,observedIndividualBiology:phrase,noTransformationOrConsent:true});
 M.enroll(z,{key:reg.key,witnessIndex:z.log.length-1});
 C.event(z,'story',animal.name+' '+phrase,{origin:N.WITNESS,beastId:id,branchId,species,form:'Base',targetForm:form.formName,location:animal.location,measuredSapience:0,selfInitiatedOpportunity:true,noExternalHandlerOrCatalyst:true,observedBehaviour:phrase,physiologicalOpportunity:phrase,independentLimit:phrase});
 for(let n=1;n<100000;n++){const rng={rngState:n};if(Wild._debug.draw(rng)<.42){animal.individualLife.rngState=n;break;}}
 const evolved=N.attempt(z,{key:reg.key,witnessIndex:z.log.length-1});
 A.ok(evolved.independentlyAccepted);A.equal(animal.evolutionStage,form.formName);
 // Real independent grouped aptitude replaces, not stacks with, branch
 // potential. The existing genuine self-rite still pays its own Energy.
 const P=require('../rules/progress'),record=z.table.evolution[reg.key],rite=record.nativeSelfRite.rows.at(-1),apt=P.nativeEvolutionAptitude(z,animal);
 A.deepEqual(rite.source.evolutionAptitude,apt);
 const fields=animal.groupedPotential.potential;
 A.equal(apt.score,Math.round((5*fields.patternPlasticity+3*fields.organIntegration+2*fields.lineageExpression)/10));
 const spec=P.evolutionTrialSpec({...record,years:rite.source.years},0,apt);
 for(const q of rite.source.result.rolls)A.equal(q.total,q.roll+spec.modifier+C.naturalAdjustment(q.roll));
 A.equal(spec.modifier,record.eventStats.vigor+record.eventStats.will+apt.modifier);
 A.equal(rite.source.ecologicalReceipt.energySpent,1);A.equal(N.verify(z,record,animal),true);
 const forged=structuredClone(z),badRite=forged.table.evolution[reg.key].nativeSelfRite.rows.at(-1);
 badRite.source.evolutionAptitude.modifier=99;badRite.seal=hash(badRite.source);forged.table.evolution[reg.key].nativeSelfRite.head=badRite.seal;
 A.equal(N.verify(forged,forged.table.evolution[reg.key],forged.beasts[id]),false);
 const adapted=X.sourceLaw(z,animal);A.ok(adapted.evolution.riteSeal);A.equal(X.history(z,animal).degree,0);
 z.world.minutes+=1440;animal.away=true;animal.energy=animal.maxEnergy;
 const newDay=Math.floor(z.world.minutes/1440),event2={...w,day:newDay};animal.individualLife.history.push(event2);animal.individualLife.lastTickDay=newDay;
 for(let n=1;n<100000;n++){const rng={rngState:n};if(C.resolvedCheck(C.die(rng),ap.modifier,15,false).success){animal.individualLife.rngState=n;break;}}
 const re=X.afterLife(z,animal,event2,.1);A.ok(re?.outcome.manifested);A.equal(re.energySpent,law.baseEnergy);
 A.equal(animal.individualLife.nativeExperiments.at(-1).source.plan.adaptedFrom,animal.individualLife.nativeExperiments[1].seal);
 A.equal(X.history(z,animal).degree,2);A.equal(X.verify(z,animal),true);
 const altered=structuredClone(z);altered.beasts[id].magicalOrgans=[];A.equal(X.sourceLaw(altered,altered.beasts[id]),null);
 if(species==='fenfox'){
  // Two genuine later outcomes: retained organ, then lost organ.
  // No added calendar training requirement or synthetic form mutation.
  const evolveAgain=(nextId,nextForm)=>{
   z.world.minutes=(Math.floor(z.world.minutes/1440)+1)*1440+600;
   animal.away=false;animal.energy=animal.maxEnergy;animal.mood='relaxed';
   const previous=animal.evolutionStage,params={...structuredClone(z.beasts[id].evolutionBranchAssessments[branchId].parameters),branchId:nextId,name:nextForm.formName,formProfile:nextForm};
   Branch.branch(z,{beastId:id,branchId:nextId,source:phrase,incompatibleWith:[],ecology:{regionId,minForage:0,minWater:0,minQuality:0,maxPressure:100,riteEnergy:1,riteCondition:0,basis:phrase},parameters:params});
   const key=Guard.record(z,{beastId:id,branchId:nextId}).key;
   C.event(z,'story',phrase,{origin:M.WITNESS,beastId:id,branchId:nextId,location:animal.location,observedIndividualBiology:phrase,noTransformationOrConsent:true});
   M.enroll(z,{key,witnessIndex:z.log.length-1});
   C.event(z,'story',animal.name+' '+phrase,{origin:N.WITNESS,beastId:id,branchId:nextId,species,form:previous,targetForm:nextForm.formName,location:animal.location,measuredSapience:0,selfInitiatedOpportunity:true,noExternalHandlerOrCatalyst:true,observedBehaviour:phrase,physiologicalOpportunity:phrase,independentLimit:phrase});
   for(let n=1;n<100000;n++){const rng={rngState:n};if(Wild._debug.draw(rng)<.42){animal.individualLife.rngState=n;break;}}
   const out=N.attempt(z,{key,witnessIndex:z.log.length-1});
   A.ok(out.independentlyAccepted);A.equal(animal.evolutionStage,nextForm.formName);
   A.equal(M.verify(z,record,animal),true);A.equal(N.verify(z,record,animal),true);A.equal(X.verify(z,animal),true);
   return P.get(z,key);
  };
  const second=evolveAgain('second_retained_form',{...structuredClone(form),formName:'Second retained organ form'});
  A.equal(Branch.sameSpeciesHistory(z,animal).length,2);A.equal(X.history(z,animal).degree,0);
  A.equal(X.sourceLaw(z,animal).evolution.branchId,second.branchId);
  z.world.minutes+=1440;animal.away=true;animal.energy=animal.maxEnergy;
  const d=Math.floor(z.world.minutes/1440),op={...w,day:d};animal.individualLife.history.push(op);animal.individualLife.lastTickDay=d;
  for(let n=1;n<100000;n++){const rng={rngState:n};if(C.resolvedCheck(C.die(rng),ap.modifier,15,false).success){animal.individualLife.rngState=n;break;}}
  A.ok(X.afterLife(z,animal,op,.1)?.outcome.manifested);A.equal(X.history(z,animal).degree,2);
  const learned=X.history(z,animal).historicalSourceSeals;
  evolveAgain('replaced_organ_form',{...structuredClone(form),formName:'Replaced organ form',magicalOrgans:['New compatible sensory membrane'],abilities:[]});
  A.equal(X.sourceLaw(z,animal),null);A.equal(X.history(z,animal).degree,0);
  A.deepEqual(X.history(z,animal).historicalSourceSeals,learned);
  A.equal(N.verify(z,second,animal),true);A.equal(animal.techniques.includes(law.ability),false);
  const saved=JSON.parse(JSON.stringify(z));A.equal(X.verify(saved,saved.beasts[id]),true);
  saved.beasts[id].evolutionHistory[1].branchWorldSource='foreign';
  A.equal(X.verify(saved,saved.beasts[id]),false);
 }
}
console.log('Native biological experiments: real original source aptitude, two distinct organ outputs, independent check, failed expenditure, retained restrained use, reload and form boundary PASS (controlled opportunity).');

// Actual independent social contact owner, not invented lesson receipt.
// Prior experiment and following pupil opportunity are controlled; the
// meeting decision, demonstration check and private costs are real owners.
{
 const Social=require('../world/wild-relations'),a=E.newGame({seed:819002,name:'Native social transmission fixture',path:'undecided'});
 A.ok(E.dispatch(a,'travel forest').ok);Realm.ensure(a);
 const ids=[],events=[];
 for(let j=0;j<180&&ids.length<2;j++){
  A.ok(E.dispatch(a,'explore').ok);const b=a.beasts[a.encounter.beastId];
  if(b.species==='fenfox'){ids.push(b.id);events.push(structuredClone(Wild._debug.originalEncounter(a,{safetyAction:true}).ev));}
  A.ok(E.dispatch(a,'leave').ok);
 }
 A.equal(ids.length,2);a.mechanicsVersion=2;a.table.realm.mechanicsVersion=2;
 const day=Math.floor(a.world.minutes/1440),location=a.world.location;
 for(let i=0;i<2;i++){
  const b=a.beasts[ids[i]];Wild._debug.ensure(a,b,events[i]);
  b.location=location;b.away=true;b.sapience=0;b.condition=100;b.needs={hunger:10,fatigue:10};b.mood='relaxed';
  b.individualLife.lastTickDay=day;b.energy=b.maxEnergy;
 }
 Object.assign(a.table.realm.ecosystems[Atlas.LOCATION_REGION[location]],{quality:80,water:80,pressure:10,forage:80});
 const teacher=a.beasts[ids[0]],law=X.sourceLaw(a,teacher),ap=X.aptitude(teacher,law),w={type:'offscreen-sixday',day,action:'ordinary-territorial-life',location,fromLocation:location,observed:false};
 teacher.individualLife.history.push(w);
 function seedFor(b,mod,dc){
  for(let n=1;n<100000;n++){const rng={rngState:n};if(C.resolvedCheck(C.die(rng),mod,dc,false).success){b.individualLife.rngState=n;return;}}
 }
 seedFor(teacher,ap.modifier,12);A.ok(X.afterLife(a,teacher,w,.2).outcome.manifested);
 let found=null;
 for(let d=day+1;d<day+300&&!found;d++){
  const z=structuredClone(a),t=z.beasts[ids[0]],p=z.beasts[ids[1]];
  z.world.minutes=d*1440+600;
  for(const b of [t,p]){b.individualLife.lastTickDay=d;b.energy=b.maxEnergy;}
  seedFor(t,ap.modifier,12);
  const energy=t.energy,seed=z.rngState,log=JSON.stringify(z.log);
  if(!Social._debug.contact(z,z.table.realm,d,t,p))continue;
  const demo=t.individualLife.nativeExperiments.at(-1);
  if(demo.source.expression!=='demonstration')continue;
  A.ok(demo.source.check.success);A.equal(t.energy,energy-law.baseEnergy);A.equal(p.energy,p.maxEnergy);
  A.equal(p.individualLife.nativeExperiments,undefined);A.equal(z.rngState,seed);A.equal(JSON.stringify(z.log),log);
  A.equal(X.verify(z,t),true);
  found={z,t,p,d,demo};
 }
 A.ok(found,'actual contact permits independently selected demonstration');
 const {z,t,p,d,demo}=found,pl=X.sourceLaw(z,p),pap=X.aptitude(p,pl);
 z.world.minutes+=1440;const lesson={...w,day:d+1};p.individualLife.lastTickDay=d+1;p.individualLife.history.push(lesson);
 seedFor(p,pap.modifier+1,12);
 const out=X.afterLife(z,p,lesson,.2),row=p.individualLife.nativeExperiments[0];
 A.ok(out.outcome.manifested);A.equal(row.source.guidance.seal,demo.seal);A.equal(row.source.guidance.route,'peer-observation');
 A.equal(row.source.check.modifier,pap.modifier+1);A.equal(X.verify(z,p),true);A.equal(X.history(z,p).degree,2);
 const bad=structuredClone(z),forged=bad.beasts[p.id].individualLife.nativeExperiments[0];forged.source.guidance.route='parental-observation';forged.seal=hash(forged.source);
 A.equal(X.verify(bad,bad.beasts[p.id]),false);
 const replay=JSON.parse(JSON.stringify(z));A.equal(X.verify(replay,replay.beasts[p.id]),true);
}
