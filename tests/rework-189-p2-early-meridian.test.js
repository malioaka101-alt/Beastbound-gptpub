'use strict';
// Actual original practice and successful rites from zero supernatural
// stages, with controlled competent starting mundane stats. No claimed
// earned prior skill or natural novice balance result from this fixture.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),E=require('../engine'),
 D=require('../rules/disciplines'),P=require('../rules/meridian-early-capability'),
 U=require('../rules/unified'),R=require('../rules/capability-response'),W=require('../rules/world');
const options={seed:912433101,slug:'rework_meridian_early',mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'};
const s=N.createIsolatedCandidate(options).state;
A.equal(s.player.meridian.stage,0);
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const baseline=P.permanent(s);
A.ok(Object.values(baseline.relativePermille).every(x=>x===1000));
A.equal(baseline.absoluteMeasurements,null);
const profile=R.profile(s,'fineGate');
function prepare(target,length){
 let out,attempts=0;
 for(;attempts<180;attempts++){
  if(s.player.stamina<=1)U.sleep(s,{hours:8});
  const before=s.world.minutes,stamina=s.player.stamina;
  out=D.practice(s,{system:'meridian',method:attempts%2?'tissue':'breath',minutes:15});
  A.equal(out.target,target);A.equal(s.world.minutes,before+15);
  A.equal(out.staminaSpent,1);A.equal(s.player.stamina,stamina-1);
  A.equal(out.check.modifier,20);
  A.equal(out.capabilityResponse.next/1000,out.progress);
  A.equal(s.player.meridian.stage,target==='foundation'?0:1);
  if(out.progress===length&&P.preparation(s,s.table.disciplineTraining.meridian,target).methods.length>=2)break;
 }
 A.ok(attempts<180,'real original work reaches readiness');
 const record=s.table.disciplineTraining.meridian;
 A.equal(P.preparation(s,record,target).ready,true);
 const bad=structuredClone(s);bad.table.disciplineTraining.meridian.points-=1;
 A.throws(()=>P.preparation(bad,bad.table.disciplineTraining.meridian,target),/differs from recorded work/);
 const changed=structuredClone(s);changed.table.disciplineTraining.meridian.candidateSessions[0].source.response.next++;
 A.throws(()=>P.preparation(changed,changed.table.disciplineTraining.meridian,target),/Unverified original Meridian preparation/);
 return attempts+1;
}
// A failed original rite is a real outcome, not a failed test. Keep
// the same character and RNG, observe every specified cooldown and
// repeat genuine preparation if the actual backlash removed it.
function earn(target,length){
 let sessions=prepare(target,length),attempts=0,failed=0;
 for(;attempts<12;attempts++){
  const qiBefore=s.player.qi,staminaBefore=s.player.stamina,minute=s.world.minutes;
  const out=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
  A.equal(s.world.minutes,minute+180);
  if(out.check.success){
   A.equal(out.outcome,'breakthrough');
   A.equal(s.player.qi,qiBefore,'new capacity does not fill current Qi');
   A.equal(s.player.stamina,staminaBefore,'new capacity does not refill current Stamina');
   return {sessions,attempts:attempts+1,failed,out};
  }
  failed++;
  A.notEqual(out.outcome,'breakthrough');
  const rec=s.table.disciplineTraining.meridian;
  A.equal(rec.target,target);
  A.equal(s.player.meridian.stage,target==='foundation'?0:1);
  A.ok(Number.isInteger(out.retryAfterDay)&&out.retryAfterDay>Math.floor(s.world.minutes/1440));
  const stopped=JSON.stringify(s);
  A.throws(()=>D.breakthrough(s,{system:'meridian'}),/recovery cooldown/);
  A.equal(JSON.stringify(s),stopped);
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!P.preparation(s,rec,target).ready)sessions+=prepare(target,length);
 }
 A.fail('Original rites must eventually succeed in the fixed controlled trajectory');
}
const f=earn('foundation',40),foundationSessions=f.sessions,foundation=f.out;
A.equal(foundation.outcome,'breakthrough');
A.equal(s.player.meridian.stage,1);
const first=P.permanent(s);
A.deepEqual(first.earnedEarlyStructures,['foundation']);
A.ok(first.relativePermille.force>1000&&first.relativePermille.latency<1000);
const maxBefore=s.player.maxQi;
const a=earn('awakening',72),awakeningSessions=a.sessions,awakening=a.out;
A.equal(awakening.outcome,'breakthrough');
A.equal(s.player.meridian.stage,2);
A.equal(s.table.powerPhysiology.meridian.primaryMapped,12);
A.ok(f.failed>=1,'fixed trajectory preserves the genuine initially stalled Foundation rite');
A.ok(s.player.maxQi>maxBefore);
const second=P.permanent(s);
A.deepEqual(second.earnedEarlyStructures,['foundation','awakening']);
A.ok(second.relativePermille.force>first.relativePermille.force);
const empty=structuredClone(s);empty.player.qi=0;
A.deepEqual(P.permanent(empty),second,'lasting anatomy survives an empty reserve');
const forged=structuredClone(s);forged.table.powerPhysiology.meridian.candidateRites[0].source.quality='Cracked';
A.throws(()=>P.permanent(forged),/Invalid original Meridian rite/);
const ranksOnly=structuredClone(s);delete ranksOnly.table.powerPhysiology.meridian.candidateRites;
A.throws(()=>P.permanent(ranksOnly),/Original earned early Meridian rites/);
// The same original actor, with genuinely earned earlier rites, can now
// open the first Gate. No prepared-stage fixture or new RNG owner.
let gate,gateAttempts=0;
for(;gateAttempts<100;gateAttempts++){
 const before=s.world.minutes,qi=s.player.qi;
 gate=D.gatePractice(s,{minutes:15});
 A.equal(s.world.minutes,before+15);
 A.equal(s.player.qi,qi,'Gate capacity does not refill Qi');
 if(gate.opened)break;
 const partially=P.permanent(s);
 A.deepEqual(partially.relativePermille,second.relativePermille,'preparation is not opened anatomy');
}
A.ok(gate?.opened,'original first Gate opens after earned prior rites');
const third=P.permanent(s);
A.equal(s.player.meridian.stage,3);
A.deepEqual(third.earnedGates,[gate.opened]);
A.ok(third.relativePermille.force>second.relativePermille.force);
A.ok(third.relativePermille.latency<second.relativePermille.latency);
const exhausted=structuredClone(s);exhausted.player.qi=0;
A.deepEqual(P.permanent(exhausted),third);
const wrongGate=structuredClone(s);wrongGate.table.powerPhysiology.meridian.candidateFirstGate[0].source.response.next++;
A.throws(()=>P.permanent(wrongGate),/Unverified original first Gate receipt/);
const missingGate=structuredClone(s);delete missingGate.table.powerPhysiology.meridian.candidateFirstGate;
A.throws(()=>P.permanent(missingGate),/Original earned first Gate anatomy required/);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 first Gate after genuinely earned rites: '+(gateAttempts+1)+' actual attempts; '+JSON.stringify(third.relativePermille));
console.log('P2 actual early Meridian PASS: '+foundationSessions+' foundation and '+awakeningSessions+ ' awakening sessions; '+(f.failed+a.failed)+' legitimate failed rites retained; both genuine successful rites, relative physiology and empty reserve preservation; score '+profile.score+'; '+JSON.stringify(second.relativePermille));
