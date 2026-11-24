'use strict';
// Isolated original-source tactical owner; independent authentic full Gate
// sequence and learning receipts are tested in p2-early-meridian.test.js.
// This unit keeps ONLY the exterior wildlife chooser, core dice and
// already verified personal learning source on controlled dependencies,
// so the engine's original owner is still the one whose code runs.
const test=require('node:test'),A=require('node:assert/strict'),
 Fs=require('node:fs'),Vm=require('node:vm'),
 Q=require('../rules/typed-quantity'),
 Rule=require('../rules/tactical-meridian-reinforcement');
const q=(kind,n)=>Q.make(kind,String(n));
const sha='a'.repeat(64),
 testimony='The actual learned thirty-six Lower Gate pressure loop is supported by the present body and this observed independent short woodland animal contact lane.';
function fighter(){
 return {status:'ok',stamina:6,wounds:[0,0,0],ward:null,
  defense:12,dyingRounds:null,moraleChecked:false};
}
function source(){
 const code=Fs.readFileSync(require.resolve('../rules/tactical-meridian-reinforcement'),'utf8'),
  m={exports:{}},core={
   check(s,{dc=12}={}){
    s.rngState++;
    return {roll:14,total:14,dc,modifier:0,success:true,degree:'success'};
   }
  },combat={
   penalty:()=>0,
   harm(s,c,steps=0){
    if(steps>0)c.wounds[0]+=steps;
    return {result:steps>0?'Light wound':'no effect',status:c.status};
   },
   observedCombatant:()=>({condition:'no major wound observed'})
  },
  fake={preflight:()=>({chosen:false}),commit:()=>{throw Error('Not a native ability test')}},
  deps={
   './typed-quantity':Q,'./core':core,'./combat':combat,
   './unified':{sync:()=>{}},
   './tactical-native-visibility':fake,
   './tactical-cover':{bonus:()=>0},
   './situational-difficulty':{derive:dc=>({dc}),forActor:()=>undefined},
   './meridian-sustained-reinforcement':{
    combatProfile:()=>({magnitude:1,qiCost:3,
     sourceHash:sha,learnedAtMinute:1000}),
    full:{combatProfile:()=>({magnitude:2,qiCost:6,sourceHash:sha,learnedAtMinute:1000})}
   }
  };
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+code+'\n})',
  {},{filename:'tactical-meridian-reinforcement.js'})(
    name=>{
     if(!Object.hasOwn(deps,name))throw Error('Unknown original tactical owner dependency '+name);
     return deps[name];
    },m,m.exports,structuredClone);
 return m.exports;
}
function setup(qi=6){
 const p=fighter(),b=fighter(),
  s={mechanicsVersion:2,world:{location:'forest',minutes:3000},
   player:{qi,mana:8},rngState:48037,
   battle:{mode:'tactical-v2'}},
  d={
   verifiedTechniqueId:Rule.ID,
   currentLearnedTechniqueLineObservation:testimony,
   actualLocalTargetAndResistanceObservation:'The real opponent is within the current measurable encounter and the lawful nearby resistance is actually observed.',
   currentPressureAndBodyToleranceObservation:'The practitioner can actually circulate and support the present short active Lower Gate pressure, with an observed continuous stance.',
   noInventedLongRangeOrDamageConversion:true},
  physical={modelledBaseline:{
   speed:q('speed',500),acceleration:q('acceleration',250)}},
  ba={reach:500n,steps:1,work:q('impact-work',15),
   transmitted:q('impact-work',10)};
 return {s,p,b,d,physical,ba};
}
function action(f,intent,position,plan='hold',i=1){
 const span=position||{elapsed:q('elapsed',0),
  containment:null},
  start=Q.validate(span.elapsed),
  extent=1000n,separation=1200n;
 return source().resolve(f.s,{position:span,intent,d:f.d,index:i,
  extent,separation,gap:separation-extent,physical:f.physical,
  p:f.p,b:f.b,ba:f.ba,decision:{plan,nonlethal:true}});
}
function row(index,intent,pre,after,{contact=false,originalSteps=0,stopped=0,qiSpent=0}={}){
 const techniqueId=after?.techniqueId||pre?.techniqueId||Rule.ID,
  end=q('elapsed',index*4000000),
  prior=q('elapsed',(index-1)*4000000),
  actor={status:'ok',wounds:[0,0,0]},
  proof={origin:Rule.ORIGIN,action:intent,techniqueId,
   gateSourceHash:sha,initialState:pre,afterState:after,
   qiSpent,actualOriginalIndependentContact:contact,
   originalPhysicalWoundSteps:originalSteps,genuinelyPreventedSteps:stopped,
   noWardStepsOrExtraHit:true,
   noMaterialForceFromAuthoredWoundDamage:true,
   concentrationEndsIfActualWoundedOrUnable:true};
 return {source:{index,intent,
  witness:{details:{elapsed:prior,verifiedTechniqueId:techniqueId}},
  result:{maintainedMeridian:proof,playerCost:intent==='reinforce_release'?0:1,
   position:{elapsed:end},
   learnedTechnique:{techniqueId,actualResource:'qi',resourceSpent:qiSpent},
   beastAction:{check:contact?{success:true}:null},
   after:{player:actor,beast:actor}}}};
}
test('one authentic 3-Qi activation is followed by independently chosen one-step animal contact and actual Stamina-funded sustained protection',()=>{
 const f=setup(),saved=source(),qiBefore=f.s.player.qi;
 const start={elapsed:q('elapsed',0),containment:null};
 // Activation itself provides no retroactive safety against a simultaneous
 // incoming strike, so an independent animal hold makes room for the form.
 const a=saved.resolve(f.s,{position:start,intent:'reinforce_activate',
  d:f.d,index:1,extent:1000n,separation:1200n,gap:200n,
  physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'hold',nonlethal:true}});
 A.equal(f.s.player.qi,qiBefore-3);
 A.equal(a.maintainedMeridian.genuinelyPreventedSteps,0);
 A.equal(a.maintainedMeridian.afterState.maintainedActions,0);
 A.equal(a.maintainedMeridian.afterState.keptUntil.value,'4000000');
 A.equal(f.p.stamina,5);
 const b=saved.resolve(f.s,{position:a.position,intent:'reinforce_hold',
  d:f.d,index:2,extent:1000n,separation:1200n,gap:200n,
  physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'strike',nonlethal:true}});
 A.equal(b.beastAction.check.success,true);
 A.equal(b.maintainedMeridian.genuinelyPreventedSteps,1);
 A.equal(b.maintainedMeridian.originalPhysicalWoundSteps,1);
 A.deepEqual(f.p.wounds,[0,0,0]);
 A.equal(f.p.stamina,4);
 A.equal(f.s.player.qi,qiBefore-3);
 A.equal(b.maintainedMeridian.afterState.maintainedActions,1);
 A.equal(b.maintainedMeridian.afterState.keptUntil.value,'8000000');
 const c=saved.resolve(f.s,{position:b.position,intent:'reinforce_release',
  d:f.d,index:3,extent:1000n,separation:1200n,gap:200n,
  physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'hold',nonlethal:true}});
 A.equal(c.maintainedMeridian.afterState,null);
 A.equal(Rule.snapshot(f.p),null);
 A.equal(f.s.player.qi,qiBefore-3);
 A.equal(f.s.player.mana,8);
 A.equal(f.s.rngState,48038,'Only one original independent beast contact check was performed');
 const rows=[
  row(1,'reinforce_activate',null,a.maintainedMeridian.afterState,{qiSpent:3}),
  row(2,'reinforce_hold',a.maintainedMeridian.afterState,
   b.maintainedMeridian.afterState,{contact:true,originalSteps:1,stopped:1}),
  row(3,'reinforce_release',b.maintainedMeridian.afterState,null)];
 let previous=null;
 for(const r of rows)previous=Rule.archivedStep(previous,r);
 A.equal(previous,null,'An archived concentration cannot outlast actual release');
 const forged=structuredClone(rows);
 forged[1].source.result.maintainedMeridian.genuinelyPreventedSteps=2;
 A.throws(()=>Rule.archivedStep(a.maintainedMeridian.afterState,forged[1]),
  /Unverified original 36-Gate/);
 const continued=structuredClone(rows[1]);
 continued.source.witness.details.elapsed=q('elapsed',12000000);
 A.throws(()=>Rule.archivedStep(a.maintainedMeridian.afterState,continued),
  /preceding continuously maintained/);
});
test('activation cannot retroactively protect against an actually struck human, and wounded focus collapses without refund',()=>{
 const f=setup(),owner=source();
 const result=owner.resolve(f.s,{position:{elapsed:q('elapsed',0)},
  intent:'reinforce_activate',d:f.d,index:1,extent:1000n,separation:1200n,
  gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'strike',nonlethal:true}});
 A.equal(result.maintainedMeridian.actualOriginalIndependentContact,true);
 A.equal(result.maintainedMeridian.genuinelyPreventedSteps,0);
 A.deepEqual(f.p.wounds,[1,0,0]);
 A.equal(result.maintainedMeridian.afterState,null);
 A.equal(f.s.player.qi,3);
 A.throws(()=>owner.resolve(f.s,{position:result.position,
  intent:'reinforce_hold',d:f.d,index:2,extent:1000n,
  separation:1200n,gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'hold',nonlethal:true}}),
  /real current learned individual|continuously maintained/);
});
test('no initial unearned force, no concurrent Ward, no free hold, no fake time extension or second cast',()=>{
 const owner=source(),f=setup();
 A.throws(()=>owner.resolve(f.s,{position:{elapsed:q('elapsed',0)},
  intent:'reinforce_hold',d:f.d,index:1,extent:1000n,separation:1200n,
  gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,
  decision:{plan:'hold'}}),/uninterrupted living Meridian/);
 const start=fighter();start.ward={steps:1,magnitude:0};
 A.throws(()=>owner.resolve(f.s,{position:{elapsed:q('elapsed',0)},
  intent:'reinforce_activate',d:f.d,index:1,extent:1000n,separation:1200n,
  gap:200n,physical:f.physical,p:start,b:f.b,ba:f.ba,
  decision:{plan:'hold'}}),/real current learned individual/);
 const forged={origin:Rule.ORIGIN,techniqueId:Rule.ID,magnitude:1,
  qiSpent:3,startedAt:q('elapsed',4000000),keptUntil:q('elapsed',8000000),
  maintainedActions:1};
 A.throws(()=>Rule.validHeld({...f.p,candidateMeridianReinforcement:forged},
  q('elapsed',4000000)),/uninterrupted living Meridian/);
 const s=fighter();
 Rule.restore(s,null);
 A.equal(Rule.snapshot(s),null);
 A.throws(()=>Rule.restore(s,{...forged,maintainedActions:33}),
  /Source-owned maintained reinforcement/);
 const saved=Rule.snapshot(f.p);
 A.equal(saved,null);
 const f2=setup(2);
 A.throws(()=>owner.resolve(f2.s,{position:{elapsed:q('elapsed',0)},
  intent:'reinforce_activate',d:f2.d,index:1,extent:1000n,separation:1200n,
  gap:200n,physical:f2.physical,p:f2.p,b:f2.b,ba:f2.ba,
  decision:{plan:'hold'}}),/ongoing Qi circulation cost/);
});

test('separate full-Gate form pays six Qi and prevents at most two genuine wound steps after activation',()=>{
 const f=setup(9);f.d.verifiedTechniqueId=Rule.FULL_ID;f.ba.steps=3;
 const owner=source(),a=owner.resolve(f.s,{position:{elapsed:q('elapsed',0)},intent:'reinforce_activate',d:f.d,index:1,extent:1000n,separation:1200n,gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,decision:{plan:'hold',nonlethal:true}});
 A.equal(f.s.player.qi,3);A.equal(a.maintainedMeridian.afterState.magnitude,2);
 A.equal(a.maintainedMeridian.genuinelyPreventedSteps,0);
 const bad={...f.d,verifiedTechniqueId:Rule.ID};
 A.throws(()=>owner.resolve(f.s,{position:a.position,intent:'reinforce_hold',d:bad,index:2,extent:1000n,separation:1200n,gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,decision:{plan:'hold',nonlethal:true}}),/Previously maintained/);
 const r=owner.resolve(f.s,{position:a.position,intent:'reinforce_hold',d:f.d,index:2,extent:1000n,separation:1200n,gap:200n,physical:f.physical,p:f.p,b:f.b,ba:f.ba,decision:{plan:'strike',nonlethal:true}});
 A.equal(r.maintainedMeridian.genuinelyPreventedSteps,2);A.equal(f.p.wounds[0],1);
 A.equal(r.maintainedMeridian.afterState,null);A.equal(f.s.player.qi,3);
 const first=row(1,'reinforce_activate',null,a.maintainedMeridian.afterState,{qiSpent:6});
 const second=row(2,'reinforce_hold',a.maintainedMeridian.afterState,null,{contact:true,originalSteps:3,stopped:2});
 const previous=Rule.archivedStep(null,first);
 A.equal(Rule.archivedStep(previous,second),null);
 const forged=structuredClone(second);forged.source.result.maintainedMeridian.genuinelyPreventedSteps=3;
 A.throws(()=>Rule.archivedStep(previous,forged),/Unverified original/);
 const switched=structuredClone(second);switched.source.witness.details.verifiedTechniqueId=Rule.ID;
 A.throws(()=>Rule.archivedStep(previous,switched),/Unverified original/);
});
