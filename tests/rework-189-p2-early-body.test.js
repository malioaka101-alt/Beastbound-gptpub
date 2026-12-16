'use strict';
// Actual original Body work and rites from a fresh isolated actor.
// Controlled competent CON/rank are fixture preconditions, not earned skill.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/body-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_body_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
s.player.attributes.con=30;s.player.skills.survival.rank=5;
const baseline=P.permanent(s),check=C.resolvedCheck(18,20,14);
A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
const unsupported=P.response(s,'cycle1','recovery',0,check,{muscle:0,tendon:0});
A.equal(unsupported.correction,0);A.equal(unsupported.facet,null);
const first=P.response(s,'cycle1','muscle',0,check,{muscle:0,tendon:0});
A.ok(first.facets.muscle>0);A.equal(first.facets.tendon,0);
const recovery=P.response(s,'cycle1','recovery',first.next,check,first.facets);
A.ok(recovery.facets.muscle>first.facets.muscle);A.equal(recovery.facets.tendon,0);
A.throws(()=>P.response(s,'cycle1','bone',0,check,{muscle:0,tendon:0}),/Original Body preparation/);
const startingStrength=s.player.attributes.str,startingOffM=s.table.combatants.player.offM,
 startingT=s.table.combatants.player.toughness,startingBoxes=[...s.table.combatants.player.boxes];
function prepare(target){
 const spec=P.SPEC[target],beforePhys=P.permanent(s);let sessions=0;
 function session(method){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  const minute=s.world.minutes,stock=s.player.stamina;
  const out=D.practice(s,{system:'body',method,minutes:15});sessions++;
  A.equal(out.target,target);A.equal(s.world.minutes,minute+15);A.equal(s.player.stamina,stock-1);
  A.equal(out.check.modifier,20);A.equal(out.capabilityResponse.next/1000,out.progress);
  A.deepEqual(P.permanent(s),beforePhys,'preparation is not formed tissue');
  return out;
 }
 for(let i=0;i<180;i++){
  const out=session(spec.fields[0]);
  if(out.capabilityResponse.facets[spec.fields[0]]===spec.limit)break;
 }
 const rec=s.table.disciplineTraining.body,prep=P.preparation(s,rec,target);
 A.equal(prep.facets[spec.fields[0]],spec.limit);
 A.equal(prep.facets[spec.fields[1]],0);
 A.equal(prep.ready,false);
 const stopped=JSON.stringify(s);
 A.throws(()=>D.breakthrough(s,{system:'body'}),/Original Body preparation is incomplete/);
 A.equal(JSON.stringify(s),stopped);
 for(let i=0;i<180;i++){
  session(spec.fields[1]);
  if(P.preparation(s,rec,target).ready)break;
 }
 A.ok(P.preparation(s,rec,target).ready);
 const damaged=structuredClone(s);damaged.table.disciplineTraining.body.candidateSessions[0].source.response.next++;
 A.throws(()=>P.preparation(damaged,damaged.table.disciplineTraining.body,target),/Unverified original Body preparation/);
 return sessions;
}
function earn(target){
 let sessions=prepare(target),failed=0;
 for(let i=0;i<12;i++){
  const minute=s.world.minutes,stamina=s.player.stamina,max=s.player.maxStamina,
   wounds=[...s.table.combatants.player.wounds],qi=s.player.qi,mana=s.player.mana;
  const out=D.breakthrough(s,{system:'body',insightSpent:Math.min(2,s.player.insightPoints)});
  A.equal(s.world.minutes,minute+180);
  if(out.check.success){
   A.equal(out.outcome,'breakthrough');A.equal(s.player.stamina,stamina);
   A.equal(s.player.maxStamina,max+(target==='cycle1'?2:0));
   A.deepEqual(s.table.combatants.player.wounds,wounds);
   A.equal(s.player.qi,qi);A.equal(s.player.mana,mana);
   return {sessions,failed};
  }
  failed++;
  const stopped=JSON.stringify(s);A.throws(()=>D.breakthrough(s,{system:'body'}),/recovery cooldown/);A.equal(JSON.stringify(s),stopped);
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!P.preparation(s,s.table.disciplineTraining.body,target).ready)sessions+=prepare(target);
 }
 A.fail('Actual original Body rite never succeeded');
}
const one=earn('cycle1'),firstProfile=P.permanent(s);
A.deepEqual(firstProfile.earnedEarlyStructures,['Muscle-Tendon Cycle']);
A.ok(firstProfile.relativePermille.force>1000);
const two=earn('cycle2'),profile=P.permanent(s);
A.deepEqual(profile.earnedEarlyStructures,['Muscle-Tendon Cycle','Bone-Marrow Cycle']);
A.ok(profile.relativePermille.force>firstProfile.relativePermille.force);
A.ok(profile.relativePermille.impactTolerance>firstProfile.relativePermille.impactTolerance);
A.equal(s.player.attributes.str,startingStrength);
A.equal(s.table.combatants.player.offM,startingOffM);
A.equal(s.table.combatants.player.toughness,startingT);A.deepEqual(s.table.combatants.player.boxes,startingBoxes);
const tired=structuredClone(s);tired.player.stamina=0;tired.table.combatants.player.stamina=0;
A.deepEqual(P.permanent(tired),profile,'structural envelope unchanged; actual condition still applies');
const forged=structuredClone(s);forged.player.body.cycles.reverse();
A.throws(()=>P.permanent(forged),/Invalid original Body rite/);
const missing=structuredClone(s);delete missing.table.powerPhysiology.body.candidateRites;
A.throws(()=>P.permanent(missing),/Original earned early Body rites/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Body PASS: '+one.sessions+' muscle-tendon sessions, '+two.sessions+' bone-marrow sessions, '+(one.failed+two.failed)+' failed rites; separate tissue preparation, original cycles, no double combat bonus or reserve refill; '+JSON.stringify(profile.relativePermille));

module.exports={freshNativeBodyTwo:()=>structuredClone(s)};
