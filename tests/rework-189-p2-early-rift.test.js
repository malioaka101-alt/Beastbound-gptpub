'use strict';
// Actual original Riftglass exterior from fresh isolated actor, with
// controlled competent mundane attributes; no earned-skill claim.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 P=require('../rules/rift-early-capability'),U=require('../rules/unified'),W=require('../rules/world'),
 E=require('../engine'),C=require('../rules/core'),Sens=require('../rules/first-stage-senses'),Anchor=require('../rules/rift-anchors');
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_rift_early',mode:'guided',
 homeRegion:'riftglass',age:18,path:'undecided',startLocation:'ruins'}).state;
s.player.attributes.int=30;s.player.skills.arcana.rank=5;
const baseline=P.permanent(s);A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
const initial=P.environment(s);A.equal(initial.siteId,'riftglass_vault');
const outside=structuredClone(s);outside.world.location='crossing';
const outsideBefore=JSON.stringify(outside);
A.throws(()=>D.practice(outside,{system:'rift',method:'boundaries',minutes:15}),/suitable existing practice environment/);
A.equal(JSON.stringify(outside),outsideBefore);
const check=C.resolvedCheck(18,20,14),facets={boundary:0,orientation:0};
const practical=P.response(s,'sense','orientation',0,check,facets),theory=P.response(s,'sense','anchor-theory',0,check,facets);
A.ok(practical.correction>theory.correction);
let sessions=0,failed=0;
function prepare(){
 for(let i=0;i<180;i++){
  const before=s.world.minutes,stock=s.player.stamina;
  const out=D.practice(s,{system:'rift',method:i%2?'orientation':'boundaries',minutes:15});sessions++;
  A.equal(s.world.minutes,before+15);A.equal(s.player.stamina,stock-1);A.equal(out.check.modifier,20);
  A.deepEqual(P.permanent(s),baseline);
  if(P.preparation(s,s.table.disciplineTraining.rift,'sense').ready)return;
 }
 A.fail('Actual Rift practice reaches readiness');
}
prepare();
const corrupted=structuredClone(s);corrupted.table.disciplineTraining.rift.candidateSessions[0].source.snapshot.charge=-1;
A.throws(()=>P.preparation(corrupted,corrupted.table.disciplineTraining.rift,'sense'),/Unverified original Rift preparation/);
let success=false;
for(let i=0;i<12;i++){
 const out=D.breakthrough(s,{system:'rift',insightSpent:Math.min(2,s.player.insightPoints)});
 if(out.check.success){success=true;break;}
 failed++;
 W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
 if(!P.preparation(s,s.table.disciplineTraining.rift,'sense').ready)prepare();
}
A.ok(success);A.equal(s.player.rift.step,1);
const sense=P.permanent(s);A.deepEqual(sense.earnedEarlyStructures,['sense']);
A.ok(sense.relativePermille.sense>1000);
const before=JSON.stringify(s);
A.throws(()=>Anchor.mark(s,{focus:'integrated',minutes:15}),/genuinely successful personally measured/);
A.equal(JSON.stringify(s),before);
let reading;
for(let i=0;i<5;i++){reading=Sens.senseRift(s);if(reading.success)break;}
A.ok(reading.success);A.equal(reading.noVaultEntry,true);
let anchor,attempts=0;
for(;attempts<10;attempts++){
 const minute=s.world.minutes,stock=s.player.stamina;
 anchor=Anchor.mark(s,{focus:attempts===0?'bearing':'integrated',minutes:15});
 A.equal(s.world.minutes,minute+15);A.equal(s.player.stamina,stock-3);
 if(anchor.formed)break;
 A.deepEqual(P.permanent(s),sense);
}
A.ok(anchor?.formed);A.equal(s.player.rift.step,2);
const result=P.permanent(s);A.deepEqual(result.earnedEarlyStructures,['sense','anchor']);
A.ok(result.relativePermille.force>sense.relativePermille.force);
A.ok(result.relativePermille.sense>sense.relativePermille.sense);
A.equal(result.noTeleportation,true);
const missing=structuredClone(s);delete missing.table.powerPhysiology.rift.candidateRites;
A.throws(()=>P.permanent(missing),/Original earned Rift Sense rite/);
const damaged=structuredClone(s);damaged.table.riftAnchorWork.originalObservation.sourceSnapshotHash='f'.repeat(64);
A.throws(()=>P.permanent(damaged),/original Rift Sense measurement/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 actual early Rift PASS: '+sessions+' Sense sessions, '+failed+' failed rites, '+(attempts+1)+' original Anchor attempts; genuine local field, observation and anchor; '+JSON.stringify(result.relativePermille));
