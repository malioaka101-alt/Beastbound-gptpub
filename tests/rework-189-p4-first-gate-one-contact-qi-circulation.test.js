'use strict';
// Draft #189: the ORIGINAL learned one-Gate Qi Strike is a time-bounded
// source-costed contact, NOT the unlearned 36-Gate sustained reinforcement.
// The real Meridian early owner is loaded for full-engine tests; this
// focused original-action contract uses an explicitly stubbed earned-rite
// reader, so it never claims to simulate or award cultivation.
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),Fs=require('node:fs'),Vm=require('node:vm'),
 Q=require('../rules/typed-quantity'),Build=require('../rules/build');
const h=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function owner(){
 const src=Fs.readFileSync(require.resolve('../rules/meridian-qi-strike'),'utf8'),
  m={exports:{}},genuineEarly={
   permanent(s){
    if(s.player.meridian.gates.length!==1)
     throw Error('Original first-Gate source not demonstrated');
    return {system:'meridian',earnedEarlyStructures:['foundation','awakening'],
     earnedGates:[structuredClone(s.player.meridian.gates[0])],
     relativePermille:{force:1300}};
   }
  },
  deps={
   'node:crypto':Crypto,
   './self-taught-basic-techniques':{},
   '../engine.js':{day:s=>1+Math.floor(s.world.minutes/1440)},
   './core':{},'./build':Build,'./world':{},
   './unified':{},'./earned-practice':{},
   './typed-quantity':Q,'./meridian-early-capability':genuineEarly
  },
  requireOwn=p=>{
   if(!Object.hasOwn(deps,p))throw Error('Unexpected original Meridian source import '+p);
   return deps[p];
  };
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})',
  {},{filename:'meridian-qi-strike.js'})(
  requireOwn,m,m.exports,structuredClone);
 return m.exports;
}
const witness=()=>({
 verifiedTechniqueId:'qi_strike',
 currentLearnedTechniqueLineObservation:
  'The practitioner routes actual Qi through the previously mapped Primary Meridians and the genuine first Lower Gate into this one observed strike.',
 actualLocalTargetAndResistanceObservation:
  'The genuine reachable single contact line is presently clear, without an invented second foe or permanent new defensive field.'
});
function state(qi=6){
 return {mechanicsVersion:2,world:{minutes:1440,location:'forest'},
  player:{qi,meridian:{stage:3,gates:[
   {number:1,band:'Lower',quality:'Sound'}]}},
  table:{
   meridianTechniques:{qi_strike:{
    techniqueId:'qi_strike',route:'independent',source:'verified-practice-source'}},
   combatants:{player:{status:'ok',stamina:5}},
   powerPhysiology:{meridian:{
    primaryMapped:12,gateRecords:[
     {number:1,band:'Lower',quality:'Sound',day:1}]}}
  },
  battle:{mode:'tactical-v2'}};
}
const ability={techniqueId:'qi_strike',qiCost:3,damage:8,offM:0};
test('original first-Gate strike witnesses one four-second circulation and exact three Qi cost without any extra RNG, wound or force',()=>{
 const QI=owner(),s=state(),before=JSON.stringify(s),
  event=witness(),start=Q.make('elapsed',0n),
  p=QI.tacticalPulse(s,{ability,elapsed:start,witness:event});
 A.equal(p.source.origin,QI.ACTIVE);
 A.equal(p.source.route,
  '12-mapped-primary-meridians-through-original-lower-gate-one-to-one-contact');
 A.equal(p.source.originalGateRecord.number,1);
 A.equal(p.source.originalPermanentPhysiology.earnedGates[0].quality,'Sound');
 A.equal(p.source.qiBefore,6);
 A.equal(p.source.qiCost,3);
 A.equal(p.source.qiAfter,3);
 A.deepEqual(p.source.expiresAfterAction,Q.make('elapsed',4000000n));
 A.equal(p.source.noSustainedReinforcementOrSecondTechnique,true);
 A.equal(p.source.noAutomaticForceJoulesWardOrWoundPrevention,true);
 A.equal(p.source.noExtraRollOrQiRegeneration,true);
 A.equal(QI.verifyTacticalPulse(p,event,start,3),true);
 A.equal(JSON.stringify(s),before,'Source examination cannot spend Qi or generate RNG on its own');
 s.player.qi-=p.source.qiCost; // original combat owner spends exactly once
 const second=QI.tacticalPulse(s,{ability,elapsed:Q.make('elapsed',4000000n),witness:event});
 A.equal(second.source.qiBefore,3);
 A.equal(second.source.qiAfter,0);
 s.player.qi-=second.source.qiCost;
 A.throws(()=>QI.tacticalPulse(s,{ability,elapsed:Q.make('elapsed',8000000n),witness:event}),
  /real circulation and current bodily ability/,
  'One original reserve cannot power a third simultaneous 3 Qi technique');
});
test('historical original Qi pulse cannot be re-labelled as lasting, restored, stronger or source-independent',()=>{
 const QI=owner(),s=state(),d=witness(),elapsed=Q.make('elapsed',0n),
  p=QI.tacticalPulse(s,{ability,elapsed,witness:d});
 function modified(change){
  const q=structuredClone(p);change(q.source);
  q.seal=h(q.source);return q;
 }
 A.equal(QI.verifyTacticalPulse(modified(x=>{x.qiAfter=6}),d,elapsed,3),false);
 A.equal(QI.verifyTacticalPulse(modified(x=>{
  x.expiresAfterAction=Q.make('elapsed',60000000n)}),d,elapsed,3),false);
 A.equal(QI.verifyTacticalPulse(modified(x=>{
  x.noSustainedReinforcementOrSecondTechnique=false}),d,elapsed,3),false);
 A.equal(QI.verifyTacticalPulse(p,{...d,
  currentLearnedTechniqueLineObservation:'Invented high-output circulation instead of the actually witnessed one.'},elapsed,3),false);
 A.equal(QI.verifyTacticalPulse(p,d,elapsed,1),false);
 A.equal(QI.verifyTacticalPulse(p,d,Q.make('elapsed',4000000n),3),false);
 A.equal(QI.verifyTacticalPulse({...p,seal:'a'.repeat(64)},d,elapsed,3),false);
 A.throws(()=>QI.tacticalPulse({...s,mechanicsVersion:1},{ability,elapsed,witness:d}),
  /Original earned First-Gate/);
 A.throws(()=>QI.tacticalPulse({...s,player:{...s.player,meridian:{
  stage:3,gates:[]}}},{ability,elapsed,witness:d}),/Original earned First-Gate/);
});
test('canonical sustained Meridian reinforcement is separate from an earned one-Gate strike',()=>{
 const QI=owner(),s=state(),d=witness();
 A.equal(Build.meridianProfile(3,{gatesP:1}).reinforcement,null);
 A.equal(Build.meridianProfile(3,{gatesP:35}).reinforcement,null);
 A.deepEqual(Build.meridianProfile(3,{gatesP:36}).reinforcement,
  {magnitude:1,cost:3});
 const one=QI.tacticalPulse(s,{ability,elapsed:Q.make('elapsed',0n),witness:d});
 A.equal(one.source.oneOriginalContactOnly,true);
 A.equal(one.source.noSustainedReinforcementOrSecondTechnique,true);
 A.equal('sustainedReinforcement' in one.source,false);
});
