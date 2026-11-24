'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 C=require('../rules/core'),B=require('../rules/build'),Law=require('../rules/meridian-shared-original-gates'),
 Shared=require('../rules/meridian-shared-original-sea'),Skills=require('../rules/independent-candidate-skills');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function load(path,deps){
 const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected dependency '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;
}
test('candidate original Gate owner actually opens all 108 ordered Gates before Sea, with conserved Qi and historical physiology',()=>{
 const actorId='emergent:person_1',id='person_1',originHash='individual',p={actorId,id,originHash,personality:'steady',fatigue:0,rngState:1,
  mechanicalFoundation:{seal:'foundation',baselineAttributes:{wis:20,con:20},unassessedPotential:{gateStability:9}}},
  body={status:'ok',stamina:8,maxStamina:8,wounds:[0,0,0],npcOrigin:{seal:'body'}},
  s={mechanicsVersion:2,world:{minutes:4320},rngState:777,player:{qi:99},table:{combatants:{npc_person_1:body}},log:[]};
 const rite=(day,target)=>row({actorId,individualOriginHash:originHash,day,startMinute:day*1440+600,actualMinutes:180,accepted:true,target,outcome:'breakthrough',check:{degree:'exceptional'}});
 const foundation=rite(0,'foundation'),awake=rite(1,'awakening');
 p.meridianTraining={earnedStage:1,foundationQuality:'Perfect',lastAttemptDay:0,sessions:[foundation]};
 p.originalMeridianLadder={stage:2,originalStageTwoSourceHash:awake.seal,awakening:{sessions:[awake],lastAttemptDay:1},
  energy:{maxQi:16,currentQi:10,flow:2,recovery:5,originalCapacityOwner:'rules/build.js:meridianProfile'}};
 const early={candidateUsedDay:x=>Math.max(x.originalMeridianLadder.awakening.lastAttemptDay,x.originalMeridianGates?.sessions?.at(-1)?.source.day??-1,x.originalMeridianSea?.lastAttemptDay??-1)},
  potential={...require('../rules/potential-mechanics'),readForActor:()=>({available:true,score:9})},
  R=load('../rules/capability-response',{'./potential-mechanics':potential}),
  SeaLaw=load('../rules/meridian-sea-capability',{'./core':C,'./capability-response':R,'./meridian-shared-original-sea':Shared,'node:crypto':Crypto}),
  Meridian={chance:()=>59},Offscreen={opportunityEvidence:()=>({actual:true}),verifyEvidence:()=>true,verifyEvidenceBatch:()=>true,verifyNights:()=>true};
 let Gates,Sea;
 const Night=load('../world/independent-meridian-night-qi',{'node:crypto':Crypto,'./independent-original-power-days':Offscreen,
  './independent-meridian-gates':{verify:(...a)=>Gates.verify(...a)},'./independent-meridian-sea':{verify:(...a)=>Sea.verify(...a)}});
 const combat={harm:()=>{throw Error('Unexpected harm in successful controlled chain')}};
 Gates=load('../world/independent-meridian-gates',{'node:crypto':Crypto,'../rules/core':C,'../rules/combat':combat,'../rules/meridian-shared-original-gates':Law,
  '../rules/potential-mechanics':potential,'./independent-offscreen-meridian':Meridian,'./independent-meridian-ladder':{verify:()=>true},'./independent-original-power-days':Offscreen,
  '../rules/capability-response':R,'../rules/independent-candidate-skills':Skills,'./independent-meridian-night-qi':Night,'../rules/independent-original-discipline-preparation':early,
  './independent-meridian-sea':{afterDaily:(...a)=>Sea.afterDaily(...a)}});
 Sea=load('../world/independent-meridian-sea',{'node:crypto':Crypto,'../rules/core':C,'../rules/combat':combat,'./independent-meridian-gates':Gates,
  '../rules/meridian-shared-original-sea':Shared,'../rules/meridian-shared-original-gates':Law,'./independent-meridian-night-qi':Night,'./independent-offscreen-meridian':Meridian,
  './independent-original-power-days':Offscreen,'../rules/meridian-sea-capability':SeaLaw,'../rules/capability-response':R,'../rules/independent-original-discipline-preparation':early,'./independent-meridian-web':{afterDaily:()=>null}});
 function seed(method=false,accept=true){for(let x=1;x<100000;x++){const v={rngState:x},choice=C.die(v,100);if(method)C.die(v,Shared.METHODS.length);const roll=C.die(v,20);
  if(accept?choice<=59&&roll===20:choice>59)return x;}throw Error('No controlled seed');}
 const gateSeed=seed(),seaSeed=seed(true),ctx={actor:p,body,workDay:2,originalShiftHash:'shift'};
 function daily(seedValue){p.rngState=seedValue;s.world.minutes=(ctx.workDay+1)*1440;const z=Gates.afterDaily(s,ctx);ctx.workDay++;return z;}
 let count=0;const initialLadder=JSON.stringify(p.originalMeridianLadder),opened=[];
 while((p.originalMeridianGates?.gates.length??0)<108&&count<300){const result=daily(gateSeed);if(result.gateOpened)opened.push(result.gateNumber);count++;}
 const g=p.originalMeridianGates;
 A.equal(g.gates.length,108);A.equal(count,252);A.equal(opened.join(','),Array.from({length:108},(_,i)=>i+1).join(','));
 A.equal(g.gates.every(x=>x.quality==='Perfect'),true);A.equal(g.gateWork.number,109);A.equal(g.energy.currentQi,10);A.equal(g.energy.maxQi,178);A.equal(g.energy.flow,8);
 A.equal(JSON.stringify(p.originalMeridianLadder),initialLadder);A.equal(Gates.verify(s,p),true);
 A.equal(g.sessions.filter(x=>x.source.transition&&x.source.gateOpened).map(x=>x.source.actualDC).join(','),'16,19,22');
 A.equal(g.sessions.find(x=>x.source.gateNumber===37).source.candidateResponse.complete,false);
 A.equal(g.sessions.find(x=>x.source.gateNumber===73).source.candidateResponse.complete,false);
 const bad=structuredClone(p);bad.originalMeridianGates.sessions.find(x=>x.source.gateNumber===37).source.candidateResponse.next=5000;
 A.equal(Gates.verify(s,bad),false);
 function recover(day){s.world.minutes=day*1440;const rest=row({actorId,completedDay:day,endMinute:s.world.minutes,noAdditionalPlayerTimeOrFreePower:true});
  (p.originalOffscreenCombatNights||=[]).push(rest);return Night.afterNight(s,p,rest);}
 A.equal(recover(ctx.workDay).restoredQi,10);A.equal(g.energy.currentQi,20);
 const frozen=JSON.stringify(g),firstSeaDay=ctx.workDay;
 A.equal(daily(seed(true,false)).formed,false);A.equal(p.originalMeridianSea.energy.currentQi,20);A.equal(body.stamina,8);
 const z=daily(seaSeed),r=p.originalMeridianSea,form=r.attempts.at(-1);
 A.equal(z.formed,true);A.equal(r.stage,4);A.equal(r.points,5);A.equal(r.sea.purity,6);A.equal(r.sea.density,7);A.equal(r.energy.maxQi,366);A.equal(r.energy.currentQi,12);A.equal(r.energy.flow,10);A.equal(body.stamina,7);
 A.equal(r.candidateHandoff.minute,firstSeaDay*1440+600);A.equal(r.sea.formedAtMinute,form.source.startMinute+120);A.equal(r.completedAtMinute,r.sea.formedAtMinute);
 A.equal(Sea.verify(s,p),true);A.equal(JSON.stringify(g),frozen);A.equal(s.rngState,777);A.equal(s.player.qi,99);A.equal(s.log.length,0);
 const projection=require('../rules/independent-physical-projection'),before=projection.meridianAt(p,r.completedAtMinute-1),after=projection.meridianAt(p,r.completedAtMinute);
 A.equal(before.sourceSeal,g.gates.at(-1).sourceHash);A.equal(after.sourceSeal,form.seal);
 A.equal(before.relativePermille.force,200000);A.equal(after.relativePermille.force,960000);A.equal(after.earnedEarlyStructures.at(-1),'dantian-sea');
 A.equal(recover(ctx.workDay).restoredQi,10);A.equal(r.energy.currentQi,22);A.equal(JSON.stringify(g),frozen);A.equal(Sea.verify(s,p),true);
 A.equal(daily(seaSeed),null);A.equal(r.attempts.length,2);
 const altered=structuredClone(p);altered.originalMeridianSea.candidateHandoff.energy.currentQi++;A.equal(Sea.verify(s,altered),false);
 const duplicate=structuredClone(p);duplicate.originalMeridianSea.attempts[0].source.day=duplicate.originalMeridianGates.sessions.at(-1).source.day;
 A.equal(Sea.verify(s,duplicate),false);
 Skills.timeline(p);
});
