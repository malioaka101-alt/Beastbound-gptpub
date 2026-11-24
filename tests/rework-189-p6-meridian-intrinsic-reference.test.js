'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 M=require('../rules/meridian-structural-calibration'),P=require('../rules/physical-capability'),Q=require('../rules/typed-quantity');
const gates=(n,quality='Perfect')=>Array.from({length:n},(_,i)=>({number:i+1,band:i<36?'Lower':i<72?'Middle':'High',quality}));
const complete={quality:'exceptional',formationStability:100},inputs={foundation:'Perfect',awakening:'exceptional',gates:gates(108),
 sea:{purity:6,density:7,profile:{flow:10},formationStability:100},
 web:{formed:{integrationStability:100},connectedCoverage:{extraordinary:8,major:36,minor:72}},
 intent:{formed:complete},physique:{formed:complete},domain:{formed:complete},constitution:{formed:complete}};
test('actual distinct band qualities and partial anatomy project without elapsed-time or Qi grant',()=>{
 const p=n=>M.project({foundation:'Perfect',awakening:'exceptional',gates:gates(n)});
 A.equal(p(36).relativePermille.force,12000);A.equal(p(72).relativePermille.force,50000);
 A.equal(p(108).relativePermille.force,200000);
 A.ok(p(2).relativePermille.force>p(1).relativePermille.force);
 A.ok(M.project({foundation:'Perfect',awakening:'exceptional',gates:gates(36,'Flawed')}).relativePermille.force<p(36).relativePermille.force);
 A.throws(()=>M.project({...inputs,gates:gates(107)}),/chronology/);
 const forged=gates(2);forged[1].number=1;A.throws(()=>M.project({foundation:'Perfect',awakening:'exceptional',gates:forged}),/order/);
});
test('exact Stage IX candidate channels preserve earlier defects and fractional latency',()=>{
 const p=M.project(inputs),b={force:Q.make('force','400'),speed:Q.make('speed','8000'),acceleration:Q.make('acceleration','4000'),
 latency:Q.make('elapsed','200000'),impactTolerance:Q.make('impact-work','1000000'),endurance:Q.make('elapsed','600000000')};
 A.equal(p.relativePermille.force,100000000000);A.equal(p.latencyPpm,150);
 const a=P.scaleIntrinsic(b,p);
 A.equal(a.force.value,'40000000000');A.equal(a.speed.value,'400000000');A.equal(a.acceleration.value,'8000000000');
 A.equal(a.latency.value,'30');A.equal(a.impactTolerance.value,'1000000000000000000');
 A.equal(a.endurance.value,'3000000000000');
 const flawed=M.project({...inputs,gates:gates(108,'Flawed')});
 A.ok(flawed.relativePermille.force<p.relativePermille.force);A.ok(flawed.latencyPpm>p.latencyPpm);
 A.throws(()=>M.project({...inputs,domain:null}),/chronology/);
 A.equal(M.project({...inputs,constitution:null}).latencyPpm,750);
});

// Controlled already-verified anatomy; actual original force owner and exact typed scale.
test('advanced single-source witnessed bounded force may exceed early reference but not existing contact domain',()=>{
 const F=require('../rules/tactical-physical-force'),Crypto=require('node:crypto'),
  ref=M.project({foundation:'Perfect',awakening:'exceptional',gates:gates(108)}),
  baseline={force:Q.make('force','80')},
  owned={system:'meridian',earnedEarlyStructures:['foundation','awakening'],relativePermille:{force:4000},
   earnedGates:gates(108),candidateIntrinsicReference:ref},
  s={world:{minutes:100},player:{qi:0}},physical={actorId:'test-person',
   condition:{age:10,status:'ok',wounds:[0,0,0],originalWoundPenalty:0,conditions:[],canonicalCombatConditions:[]},
   contributions:{meridian:owned},advancedReference:ref,modelledBaseline:baseline,
   modelledEarlyIntrinsic:{force:Q.make('force','320')},modelledAdvancedIntrinsic:P.scaleIntrinsic(baseline,ref),
   modelledIntrinsic:P.scaleIntrinsic(baseline,ref),modelledNotMeasured:true,unresolvedCompatibility:[],
   supportedIntrinsicRelative:ref.relativePermille},
  amount=Q.make('force','1200'),obs='Actual observed and calibrated local loaded contact with independent support.';
 function proof(p=physical,a=amount){
  const f=F.forceReference(s,p,{advancedMeridianProjection:true});
  return {actorId:p.actorId,actualLocalLoadObservation:obs,advancedMeridianProjection:true,
   forceApplicationObservation:obs,modelledForceReference:f.reference,noActiveReinforcement:true,
   noMaximumInferred:true,observedBoundedForce:a,structureSignature:f.signature};
 }
 const p=proof(),v=F.physicalSource(s,physical,amount,p);
 A.equal(v.force,1200n);A.equal(s.player.qi,0);A.equal(v.source.originalEarnedRelativeForcePermille,200000);
 A.ok(F.verifyArchivedSource(amount,p,v.source));
 A.throws(()=>F.physicalSource(s,{...physical,condition:{...physical.condition,wounds:[1,0,0]}},amount,p),/injury-safe/);
 const high=Q.make('force','2001');
 A.throws(()=>F.physicalSource(s,physical,high,proof(physical,high)),/Unsupported/);
 A.throws(()=>proof({...physical,contributions:{...physical.contributions,arcane:{}}}),/sole-source/);
 A.equal(F.verifyArchivedSource(amount,p,{...v.source,originalReferenceAge:11}),false);
 A.equal(F.verifyArchivedSource(amount,{...p,actorId:'other-person'},{...v.source,actorId:'other-person'}),false);
 A.throws(()=>proof({...physical,modelledAdvancedIntrinsic:{force:Q.make('force','16001')}}),/sole-source/);
 A.equal(F.verifyArchivedSource(high,{...p,observedBoundedForce:high},{...v.source,actualBoundedForce:high}),false);
 const forged=structuredClone(v.source);forged.originalEarnedRelativeSource.candidateIntrinsicReference.relativePermille.force++;
 forged.originalEarnedAnatomyHash=Crypto.createHash('sha256').update(JSON.stringify(forged.originalEarnedRelativeSource)).digest('hex');
 A.equal(F.verifyArchivedSource(amount,p,forged),false);
});
