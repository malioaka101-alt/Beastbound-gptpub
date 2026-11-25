'use strict';
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),M=require('../rules/cultivation-methods'),R=require('../rules/index'),C=require('../rules/core'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
for(const [system,order] of [['meridian',['breath','tissue']],['arcane',['mana-attunement','core-geometry']],['soul',['self-awareness','resonance']],['body',['muscle','tendon']],['rift',['boundaries','orientation']]]){
 const s=N.createIsolatedCandidate({seed:912433101,slug:'cultivation_method_'+system,mode:'guided',age:18,path:'undecided',homeRegion:system==='rift'?'riftglass':'morrowfen_basin',startLocation:system==='rift'?'ruins':'crossing'}).state;
 const spec=D.KEYS[system];s.player.attributes[spec.attribute]=30;s.player.skills[spec.skill].rank=5;
 const target=D.currentTarget(s,system),args={system,target,order,name:'Personal native procedure'};
 const before=JSON.stringify(s);A.throws(()=>M.learn(s,args),/demonstrated native method knowledge/);A.equal(JSON.stringify(s),before);
 for(const method of order){
  const out=D.practice(s,{system,method,minutes:15});A.equal(out.check.success,true);
 }
 const record=s.table.disciplineTraining[system],points=record.points,minute=s.world.minutes,sta=s.player.stamina,rng=s.rngState;
 A.throws(()=>R.act(s,{system:'discipline',operation:'methodLearn',params:args}),/Unsupported mechanics version/);
 const learned=M.learn(s,args);
 A.equal(s.world.minutes,minute);A.equal(s.player.stamina,sta);A.equal(s.rngState,rng);A.equal(s.table.disciplineTraining[system].points,points);
 const reverse=M.learn(s,{...args,order:[...order].reverse(),name:'Alternative native procedure'});
 const combined=M.learn(s,{system,target,parents:[learned.id,reverse.id],name:'Integrated native procedure'});
 A.deepEqual(combined.order,[order[0],order[1],order[1],order[0]]);
 A.equal(M.status(s,{system}).methods.length,3);
 const frozen=JSON.stringify(s);A.throws(()=>M.practice(s,{id:learned.id,minutes:15,focus:'invented'}),/does not contain/);A.equal(JSON.stringify(s),frozen);
 const a=structuredClone(s),b=structuredClone(s),normal=D.practice(b,{system,method:order[0],minutes:15}),out=M.practice(a,{id:learned.id,minutes:15});
 A.deepEqual(out.check,normal.check);A.equal(out.progress,normal.progress);A.equal(a.world.minutes,b.world.minutes);A.equal(a.player.stamina,b.player.stamina);A.equal(a.rngState,b.rngState);
 // Explicitly switch to another method; no reinitialised native progress.
 const prev=a.table.disciplineTraining[system].points,second=M.practice(a,{id:reverse.id,minutes:15,focus:order[1]});
 A.ok(second.progress>=prev);A.equal(second.authoredMethod.id,reverse.id);
 A.deepEqual(M.status(JSON.parse(JSON.stringify(a)),{system}),M.status(a,{system}));
 const forged=structuredClone(a),r=forged.table.authoredCultivationMethods[0];r.source.evidence[0].seal='f'.repeat(64);r.seal=hash(r.source);
 A.throws(()=>M.status(forged),/demonstrated native method knowledge/);
 // Archive real prior work at the loss boundary, without retaining
 // preparation points as live progress. The method is knowledge only.
 const loss=structuredClone(s),lost=loss.table.disciplineTraining[system];
 M.retainDiscarded(loss,system,lost);lost.candidateSessions=[];lost.points=0;lost.methods={};
 A.equal(M.status(loss,{system}).methods.length,3);A.equal(lost.points,0);
}
console.log('Authored native cultivation methods: all five real early discipline practice owners, source-backed creation/combination, switching, no duplicate progress or rolls, loss-boundary knowledge preservation PASS');

// Controlled native prefix; independent owner consumes the existing draw.
for(const [system,target,order] of [['arcane','core',['mana-attunement','core-geometry']],['soul','phase1',['self-awareness','resonance']],['body','cycle1',['muscle','tendon']],['rift','sense',['boundaries','orientation']]]){
 const history=order.map(method=>{const source={system,target,method,accepted:true,check:{success:true}};return {source,seal:hash(source)};});
 const frozen=JSON.stringify(history),first=M.independentSelection(system,target,history,1);
 A.deepEqual(first.order,order);A.equal(first.method,order[0]);A.equal(M.independentSelection(system,target,history,2),null);A.equal(JSON.stringify(history),frozen);
 const source={system,target,method:first.method,accepted:true,check:{success:true},authoredMethod:first};
 A.equal(M.independentSelection(system,target,[...history,{source,seal:hash(source)}],1).method,order[1]);
 A.equal(M.independentSelection(system,target,history.slice(0,1),1),null);
}

// New selection retains the opportunity for every original native focus,
// including the previously displaced essential mana-attunement draw.
{
 const order=['formulae','core-geometry'],history=order.map(method=>{const source={system:'arcane',target:'core',method,accepted:true,check:{success:true}};return {source,seal:hash(source)};});
 const s=N.createIsolatedCandidate({seed:912433101,slug:'routine_native_coverage',mode:'guided',age:18,path:'undecided',startLocation:'crossing'}).state,p={actorId:'emergent:person_999'};
 A.equal(M.selectIndependent(s,p,'arcane','core',history,1,s.world.minutes),null);
 const selected=M.selectIndependent(s,p,'arcane','core',history,3,s.world.minutes);
 A.equal(selected.version,2);A.equal(selected.method,'formulae');
 A.deepEqual(M.selectIndependent(s,p,'arcane','core',history,3,s.world.minutes,selected),selected);
}
