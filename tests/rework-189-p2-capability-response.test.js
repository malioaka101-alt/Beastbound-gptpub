'use strict';
const A=require('node:assert/strict'),R=require('../rules/capability-response'),
 D=require('../rules/disciplines'),N=require('../scripts/new-campaign'),E=require('../engine');
for(let s=1000;s<=9000;s+=25){
 for(const q of [0,600,1000])for(const n of [0,500,1000])for(const u of [0,600,1000]){
  const v=R.correction(3000,s,q,n,u);
  A.ok(v>=0&&v<=3000);
  if(!q||!n||!u)A.equal(v,0);
  if(s<9000)A.ok(v<=R.correction(3000,s+25,q,n,u));
 }
 for(const m of [0,500,1000]){
  const v=R.cost(20,80,s,m);A.ok(v>=20&&v<=100);
  if(!m)A.equal(v,100);
 }
}
A.equal(R.correction(1000,1000,1000,1000,1000),60);
A.equal(R.correction(1000,9000,1000,1000,1000),750);
A.equal(R.cost(20,80,9000,1000),48);
A.throws(()=>R.correction(2000,9001,1000,1000,1000));
A.throws(()=>R.cost(1,-1,5000,1000));
const ok={success:true,progress:1},strong={success:true,progress:2},exceptional={success:true,progress:3};
A.ok(R.firstGate(0,strong,9000).next>R.firstGate(0,strong,1000).next);
A.equal(R.firstGate(0,exceptional,1000).complete,true);
A.equal(R.firstGate(0,exceptional,9000).complete,true);
A.equal(R.firstGate(2700,ok,1000).complete,true);
A.equal(R.firstGate(2700,{success:false,progress:0},9000).complete,false);
for(const score of [1000,5000,9000]){
 let p=0,attempts=0;
 for(;attempts<2000;attempts++){
  const out=R.firstGate(p,ok,score);
  if(out.complete)break;
  p=out.next;
 }
 A.ok(attempts<2000,'ordinary and limited potential remain capable of completion');
}
// Original existing preparatory-anatomy fixture convention; prior stage II
// is a controlled precondition, NOT a claimed earned stage in this test.
// Real original Gate work resolves from actual Core dice and updates anatomy.
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_gate_test',mode:'guided',homeRegion:'morrowfen_basin',age:10}).state;
s.player.meridian.stage=2;s.player.meridian.awareness=12;
s.player.meridian.gates=[];
s.player.attributes.wis=20;s.player.skills.cultivation.rank=5;
s.table.powerPhysiology={meridian:{foundationQuality:'Firm',primaryMapped:12,gateRecords:[],deviationHistory:[]}};
const response=R.profile(s,'fineGate'),initial=JSON.stringify(s);
A.equal(response.score,response.fields.gateStability*500+response.fields.meridianBreadth*300+response.fields.comprehension*200);
A.throws(()=>D.gatePractice(s,{force:true,minutes:15}),/forced-pressure opening needs distinct originally observed injury and failure support/);
A.equal(JSON.stringify(s),initial);
const replay=structuredClone(s);
const time=s.world.minutes,rng=s.rngState;
let result=D.gatePractice(s,{minutes:15});
A.deepEqual(D.gatePractice(replay,{minutes:15}),result);
A.equal(s.world.minutes,time+15);A.notEqual(s.rngState,rng);
A.equal(result.check.modifier,16,'only natural, earned skill and original Foundation grade; no v1 aptitude bonus');
A.equal(result.capabilityResponse.legacyAptitudeBonusApplied,false);
A.equal(result.capabilityResponse.score,response.score);
A.equal(result.capabilityResponse.next,R.firstGate(0,result.check,response.score).next);
for(let i=0;i<80&&!result.opened;i++)result=D.gatePractice(s,{minutes:15});
A.ok(result.opened,'original successful Gate opening');
A.equal(s.player.meridian.gates.length,1);
A.deepEqual(s.player.meridian.gates[0],result.opened);
A.equal(s.table.powerPhysiology.meridian.gateRecords[0].number,1);
A.equal(s.player.meridian.stage,3);
A.equal(Object.hasOwn(s.table.meridianGateTraining,'candidatePreparation'),false);
const end=JSON.stringify(s);
// Later native Lower Gates now exist. The historical one-Gate-only
// restriction is superseded, but a caller still cannot assert a rite.
A.throws(()=>D.gatePractice(s,{minutes:15,metMilestone:true}),/milestones come from verified prior anatomy/);
A.equal(JSON.stringify(s),end);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 D04 response PASS: bounded arithmetic, genuine original first Gate check and anatomical opening, no doubled aptitude or additional roll; prior stage II fixture only');

// Shared technique aptitude law: all five distinct discipline fields, both
// intellectual axes, no stage ceiling, no creation-time resource discount.
{
 const T=require('../rules/technique-architecture');
 for(const [system,dim] of [['meridian','gateStability'],['arcane','manaCoreArchitecture'],['soul','soulDepth'],['body','physicalAdaptation'],['rift','evolutionaryPlasticity']]){
  const low={[dim]:1,comprehension:1,techniqueCreativity:1},high={[dim]:9,comprehension:9,techniqueCreativity:9};
  for(const kind of ['acquisition','invention']){
   const a=T.aptitudeFromFields(system,kind,low),b=T.aptitudeFromFields(system,kind,high);
   A.equal(a.modifier,-1);A.equal(b.modifier,2);A.equal(a.noStageCap,true);A.equal(b.noStageCap,true);
   const actual=T.aptitude(s,system,kind);
   A.equal(actual.fields[dim],s.player.capabilityProfile.potential[dim].latent);
   A.throws(()=>T.aptitudeFromFields(system,kind,{...high,[dim]:10}),/individual technique aptitude/);
  }
  const uneven={[dim]:5,comprehension:9,techniqueCreativity:1};
  A.ok(T.aptitudeFromFields(system,'acquisition',uneven).weighted>T.aptitudeFromFields(system,'invention',uneven).weighted);
 }
}
