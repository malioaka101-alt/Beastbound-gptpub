'use strict';
// Actual original Arcane work from unignited Core. Competent mundane
// stats are controlled fixture preconditions, not earned skill or NPC claims.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/arcane-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_arcane_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
const base=P.permanent(s);A.ok(Object.values(base.relativePermille).every(x=>x===1000));
const strong=C.resolvedCheck(18,20,14);
const practical=P.response(s,'core','mana-attunement',0,strong),
 theory=P.response(s,'core','formulae',0,strong);
A.ok(practical.correction>theory.correction);
function prepare(target,methods,length){
 for(let i=0;i<180;i++){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  const minute=s.world.minutes,stock=s.player.stamina;
  const out=D.practice(s,{system:'arcane',method:methods[i%methods.length],minutes:15});
  A.equal(out.target,target);A.equal(s.world.minutes,minute+15);A.equal(s.player.stamina,stock-1);
  A.equal(out.check.modifier,20,'no duplicate aptitude modifier');
  A.equal(out.capabilityResponse.next/1000,out.progress);
  A.deepEqual(P.permanent(s).earnedEarlyStructures,target==='core'?[]:['core']);
  const rec=s.table.disciplineTraining.arcane;
  if(out.progress===length&&P.preparation(s,rec,target).ready)return i+1;
 }
 A.fail('Original Arcane work must reach readiness');
}
function earn(target,methods,length,geometry){
 let sessions=prepare(target,methods,length),failed=0;
 for(let i=0;i<12;i++){
  const before=s.world.minutes,mana=s.player.mana,stamina=s.player.stamina;
  const out=D.breakthrough(s,{system:'arcane',insightSpent:Math.min(2,s.player.insightPoints),...(geometry?{geometry}:{})});
  A.equal(s.world.minutes,before+180);
  if(out.check.success){
   A.equal(out.outcome,'breakthrough');A.equal(s.player.mana,mana);A.equal(s.player.stamina,stamina);
   return {sessions,failed};
  }
  failed++;const r=s.table.disciplineTraining.arcane;
  A.equal(r.target,target);
  const stopped=JSON.stringify(s);A.throws(()=>D.breakthrough(s,{system:'arcane',...(geometry?{geometry}:{})}),/recovery cooldown/);
  A.equal(JSON.stringify(s),stopped);
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!P.preparation(s,r,target).ready)sessions+=prepare(target,methods,length);
 }
 A.fail('Actual original Arcane rite never succeeded');
}
const c=earn('core',['mana-attunement','formulae'],40);
A.equal(s.player.arcane.coreIgnited,true);A.equal(s.player.arcane.circles,0);
const core=P.permanent(s);A.deepEqual(core.earnedEarlyStructures,['core']);A.ok(core.relativePermille.force>1000);
const geometry='A single closed triangular return with a balanced central Mana channel';
const first=earn('circle1',['core-geometry','mana-attunement','formulae'],100,geometry);
A.equal(s.player.arcane.circles,1);A.equal(s.player.arcane.geometry,geometry);A.equal(s.player.arcane.channels,1);
const result=P.permanent(s);A.deepEqual(result.earnedEarlyStructures,['core','circle1']);
A.ok(result.relativePermille.processing>core.relativePermille.processing);
A.ok(result.relativePermille.force>core.relativePermille.force);
const empty=structuredClone(s);empty.player.mana=0;A.deepEqual(P.permanent(empty),result);
const bad=structuredClone(s);bad.player.arcane.geometry='forged alternative geometry';
A.throws(()=>P.permanent(bad),/Original Arcane geometry mismatch/);
const removed=structuredClone(s);delete removed.table.powerPhysiology.arcane.candidateRites;
A.throws(()=>P.permanent(removed),/Original earned early Arcane rites/);
const tampered=structuredClone(s);tampered.table.powerPhysiology.arcane.candidateRites[1].source.check.roll=0;
A.throws(()=>P.permanent(tampered),/Invalid original Arcane rite/);
A.equal(Object.keys(s.table.arcaneTechniques||{}).length,0,'no learned spell by fiat');
const Physical=require('../rules/physical-capability');
const beforeRead=JSON.stringify(s),owned=Physical.readPlayer(s);
A.equal(JSON.stringify(s),beforeRead);
A.deepEqual(owned.contributions.arcane,result);
A.deepEqual(owned.overlapEnvelopePermille,result.relativePermille);
A.equal(owned.absoluteMeasurements,null);
A.deepEqual(Physical.readPlayer(empty).overlapEnvelopePermille,owned.overlapEnvelopePermille);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Arcane PASS: '+c.sessions+' core sessions, '+first.sessions+' Circle sessions, '+(c.failed+first.failed)+' failed rites; original architecture and reserve-independent relative physiology '+JSON.stringify(result.relativePermille));
