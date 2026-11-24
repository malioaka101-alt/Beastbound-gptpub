'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 Core=require('../rules/core'),Build=require('../rules/build'),Skills=require('../rules/independent-candidate-skills');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function row(source){return {source,seal:hash(source)};}
function load(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;
}
function fixture(system,available=4){
 const arc=system==='arcane',actorId='emergent:person_1',originHash='origin',id='person_1',
  p={id,actorId,originHash,personality:'steady',fatigue:0,rngState:1,mechanicalFoundation:{seal:'foundation',baselineAttributes:{int:20,wis:20}}},
  body={status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],npcOrigin:{seal:'body'}},
  s={mechanicsVersion:2,world:{minutes:2880},rngState:777,player:{mana:99,soul:{reserve:99}},table:{combatants:{npc_person_1:body}},log:[]};
 const earlier=row({actorId,individualOriginHash:originHash,day:0,startMinute:600,actualMinutes:180,accepted:true,target:arc?'circle1':'phase1',outcome:arc?'circle-formed':'breakthrough'}),
  rest=row({completedMinute:1440,completedDay:1,restored:available}),cap=arc?Build.arcaneProfile(1).mana:Build.soulProfile(1,{will:5}).soulReserve;
 p.originalEarlyDisciplinePreparation={[system]:{sessions:[earlier],lastAttemptDay:0,[arc?'manaRests':'soulRests']:[rest]}};
 if(arc)p.originalArcaneCore={circles:1,originalCircleOneSourceHash:earlier.seal,geometry:'original individual geometry',currentMana:available,structuredMana:cap};
 else p.originalFirstPowerMilestones={soul:{kind:'soul-phase-one',phase:1,originalSourceHash:earlier.seal,soulReserve:available,maxSoulReserve:cap,perceptionRangeMetres:Build.soulProfile(1,{will:5}).perceptionRangeMetres}};
 const earlierSnapshot=()=>JSON.stringify({early:p.originalEarlyDisciplinePreparation,core:p.originalArcaneCore,first:p.originalFirstPowerMilestones}),
  early={verify:()=>true,chance:()=>59,candidateUsedDay:actor=>Math.max(0,actor.originalArcaneCircleTwo?.lastAttemptDay??-1,actor.originalSoulThreadTwo?.lastAttemptDay??-1)},
  night={verifiedNight:(state,actor,q)=>q.actorId===actorId&&q.originalCombatEntrySeal==='body'&&q.completedMinute<=state.world.minutes&&['offscreen','witnessed'].includes(q.sourceKind)&&
   q.originalNightSeal==='original-night-'+q.completedMinute};
 const H=load('../rules/independent-later-reserve-handoff',{'node:crypto':Crypto,'./build':Build,'../world/independent-meridian-night-qi':night});
 const common={'node:crypto':Crypto,'./core':Core,'./combat':{harm:(_s,c)=>{c.wounds[0]++;}},'./build':Build,
  './independent-original-discipline-preparation':early,'./independent-later-reserve-handoff':H,
  '../world/independent-original-power-days':{opportunityEvidence:()=>({actual:true}),verifyEvidence:()=>true},
  './independent-original-basic-techniques':{ORIGIN:'legacy-study'},'./independent-arcane-external-mana':{ORIGIN:'legacy-external'}};
 const owner=arc?load('../rules/independent-original-arcane-circle-two',{...common,'./arcane-shared-original-circle-two':require('../rules/arcane-shared-original-circle-two')}):
  load('../rules/independent-original-soul-thread-two',{...common,'./soul-shared-original-threading':require('../rules/soul-shared-original-threading')});
 const recovery=arc?load('../world/independent-arcane-night-mana',{'node:crypto':Crypto,'../rules/build':Build,'./independent-meridian-night-qi':night,'../rules/independent-original-arcane-circle-two':owner}):
  load('../world/independent-soul-night-reserve',{'node:crypto':Crypto,'./independent-meridian-night-qi':night,'../rules/independent-original-soul-thread-two':owner});
 const ctx={actor:p,body,workDay:1,originalShiftHash:'shift'};
 function choose(accepted){
  for(let seed=1;seed<100000;seed++){const z={rngState:seed},choice=Core.die(z,100),roll=Core.die(z,20);if(accepted?choice<=59&&roll===20:choice>59){p.rngState=seed;return;}}throw Error('fixture seed');
 }
 return {s,p,body,ctx,owner,recovery,H,arc,choose,earlierSnapshot,record:()=>arc?p.originalArcaneCircleTwo:p.originalSoulThreadTwo};
}
test('candidate Second Circle and Thread use original checks and exactly one verified earlier reserve',()=>{
 for(const k of ['arcane','soul']){
  const f=fixture(k),{s,p,body,ctx,owner,arc}=f,before=f.earlierSnapshot();f.choose(true);
  const result=owner.afterDaily(s,ctx),r=f.record();
  A.equal(r.completed,true);A.equal(r.candidateHandoff.balance,4);A.equal(r.candidateHandoff.minute,2040);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,2);A.equal(r.sessions.length,1);A.equal(r.sessions[0].source.check.roll,20);
  A.equal(r.sessions[0].source.check.degree,'exceptional');A.equal(arc?result.actualManaSpent:result.originalSoulReserveSpent,2);
  A.equal(body.stamina,arc?8:7);A.equal(s.rngState,777);A.equal(s.player.mana,99);A.equal(s.player.soul.reserve,99);
  A.equal(f.earlierSnapshot(),before);A.equal(owner.verify(s,p),true);A.equal(owner.afterDaily(s,ctx),null);
  A.equal(s.world.minutes,2880);A.equal(s.log.length,0);
  const beforeRecovery=JSON.stringify(r);
  const rejected={seal:'original-night-2150',source:{endMinute:2150,completedDay:1}};
  A.throws(()=>f.recovery.afterNight(s,p,rejected),/chronology/);A.equal(JSON.stringify(r),beforeRecovery);
  const night={seal:'original-night-2880',source:{endMinute:2880,completedDay:2}};
  const restored=f.recovery.afterNight(s,p,night),maximum=arc?Build.arcaneProfile(2).mana:r.maxReserve,after=Math.min(maximum,2+(arc?12:3));
  A.equal(arc?restored.actualOriginalManaRestored:restored.originalSoulReserveRestored,after-2);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,after);A.equal(f.earlierSnapshot(),before);A.equal(f.recovery.afterNight(s,p,night),null);
  s.world.minutes=4380;const next={sourceHash:'original-night-4380',result:{endedMinute:4380}};
  const witnessed=f.recovery.afterWitnessedNight(s,p,next);A.equal(arc?witnessed.actualOriginalManaRestored:witnessed.originalSoulReserveRestored,Math.min(maximum,after+(arc?12:3))-after);A.equal(arc?r.manaRemaining:r.reserveRemaining,Math.min(maximum,after+(arc?12:3)));
  A.equal(owner.verify(s,p),true);A.equal(f.earlierSnapshot(),before);
  const tampered=structuredClone(p),bad=arc?tampered.originalArcaneCircleTwo:tampered.originalSoulThreadTwo;
  bad.candidateHandoff.balance++;A.equal(owner.verify(s,tampered),false);
  const old=structuredClone(p);old.originalEarlyDisciplinePreparation[k][arc?'manaRests':'soulRests'][0].source.completedMinute=3000;
  A.equal(owner.verify(s,old),false);
  const overlap=structuredClone(p);overlap.originalEarlyDisciplinePreparation.body={sessions:[row({actorId:p.actorId,individualOriginHash:p.originHash,day:1,startMinute:2400,actualMinutes:60,accepted:true})]};
  A.throws(()=>Skills.timeline(overlap),/Duplicate or overlapping/);
 }
});
test('candidate refusal and insufficient reserve do not create free progress or additional cost',()=>{
 for(const k of ['arcane','soul']){
  const low=fixture(k,1);A.equal(low.owner.afterDaily(low.s,low.ctx),null);A.equal(low.record(),undefined);
  const f=fixture(k),{s,p,body,ctx,owner,arc}=f;f.choose(false);const before=f.earlierSnapshot();
  const result=owner.afterDaily(s,ctx),r=f.record();
  A.equal(r.completed,false);A.equal(r.sessions[0].source.accepted,false);A.equal(r.sessions[0].source.check,null);
  A.equal(arc?r.manaRemaining:r.reserveRemaining,4);A.equal(body.stamina,8);A.equal(f.earlierSnapshot(),before);
  A.equal(owner.verify(s,p),true);A.equal(owner.afterDaily(s,ctx),null);A.equal(r.sessions.length,1);
  A.equal(s.rngState,777);A.equal(s.world.minutes,2880);
 }
});
