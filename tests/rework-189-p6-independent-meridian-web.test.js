'use strict';
// Controlled earlier earned Gate/Sea and life/night proofs; actual original Web, Core,
// shared response, Build, skill timeline, Qi recovery and structural projection.
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),
 C=require('../rules/core'),B=require('../rules/build'),G=require('../rules/meridian-shared-original-gates'),
 W=require('../rules/meridian-shared-original-web'),Skills=require('../rules/independent-candidate-skills'),Projection=require('../rules/independent-physical-projection');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function load(path,deps){const m={exports:{}},src=Fs.readFileSync(require.resolve(path),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);return m.exports;}
function fixture(){
 const p={id:'person_1',actorId:'emergent:person_1',originHash:'origin',personality:'steady',fatigue:0,rngState:1,mechanicalFoundation:{seal:'foundation',baselineAttributes:{wis:20}}};
 const body={status:'ok',stamina:20,maxStamina:20,wounds:[0,0,0],npcOrigin:{seal:'body'}};
 const s={mechanicsVersion:2,world:{minutes:113*1440},rngState:777,player:{qi:99},table:{combatants:{npc_person_1:body}},log:[]};
 const base={actorId:p.actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:120};
 const rite=(day,target)=>row({...base,day,startMinute:day*1440+600,target,outcome:'breakthrough',check:{degree:'exceptional'}});
 p.meridianTraining={foundationQuality:'Perfect',sessions:[rite(0,'foundation')]};
 p.originalMeridianLadder={awakening:{sessions:[rite(1,'awakening')]}};
 const sessions=Array.from({length:108},(_,i)=>row({...base,day:i+2,startMinute:(i+2)*1440+600}));
 const gates=sessions.map((x,i)=>({number:i+1,band:G.gateSpec(i+1).band,quality:'Perfect',sourceHash:x.seal}));
 p.originalMeridianGates={gates,sessions};
 const energy={currentQi:22,maxQi:366,flow:10,recovery:18},sea={rings:1,purity:6,density:7,stability:95,formedAtMinute:110*1440+720};
 const form=row({...base,day:110,startMinute:110*1440+600,formed:true,stageAfter:4,originalStageThreeGateHash:gates.at(-1).sourceHash,seaAfter:sea,energyAfter:{...energy,currentQi:12}});
 p.originalMeridianSea={stage:4,attempts:[form],energy,sea,stability:95,completedAtMinute:sea.formedAtMinute,lastAttemptDay:110};
 const Offscreen={opportunityEvidence:()=>({privatePhysicalSite:'crossing'}),verifyEvidence:()=>true,verifyNights:()=>true};
 const R=load('../rules/capability-response',{'./potential-mechanics':{readForActor:()=>({available:true,score:9})}});
 const WebLaw=load('../rules/meridian-web-capability',{'node:crypto':Crypto,'./core':C,'../engine':require('../engine'),'./capability-response':R,'./meridian-shared-original-web':W});
 let owner;
 const Night=load('../world/independent-meridian-night-qi',{'node:crypto':Crypto,'./independent-original-power-days':Offscreen,'./independent-meridian-web':{verify:(...a)=>owner.verify(...a)}});
 owner=load('../world/independent-meridian-web',{'node:crypto':Crypto,'../rules/core':C,'../rules/combat':{},'../rules/build':B,'../rules/meridian-shared-original-web':W,'../rules/meridian-shared-original-gates':G,'./independent-meridian-sea':{verify:()=>true},'./independent-meridian-night-qi':Night,'./independent-offscreen-meridian':{chance:()=>59},'./independent-original-power-days':Offscreen,'../rules/independent-candidate-skills':Skills,'../rules/capability-response':R,'../rules/meridian-web-capability':WebLaw,'../engine':require('../engine'),'../rules/independent-original-discipline-preparation':{candidateUsedDay:p=>Math.max(110,p.originalMeridianWeb?.sessions?.at(-1)?.source.day??-1)},'./lived-places':{location:()=>({biome:'settlement'})},'./independent-meridian-advanced':{afterDaily:()=>null}});
 const ctx={actor:p,body,workDay:112,originalShiftHash:'shift',site:'crossing',loc:{biome:'settlement'}};
 function choose(kind){for(let seed=1;seed<100000;seed++){const z={rngState:seed},d=C.die(z,100),c=C.die(z,20);if(kind==='refuse'?d>59:d<=59&&c===(kind==='injury'?1:20)){p.rngState=seed;return;}}throw Error('fixture seed');}
 function daily(kind='success'){choose(kind);s.world.minutes=(ctx.workDay+1)*1440;const result=owner.afterDaily(s,ctx);ctx.workDay++;return result;}
 function rest(){const q=row({actorId:p.actorId,completedDay:ctx.workDay,endMinute:ctx.workDay*1440,noAdditionalPlayerTimeOrFreePower:true});(p.originalOffscreenCombatNights||=[]).push(q);return Night.afterNight(s,p,q);}
 return {s,p,body,ctx,owner,choose,daily,rest,Night};
}
test('original candidate Web formation uses exact Sea balance and original connected coverage',()=>{
 const f=fixture(),{s,p,body,owner,daily,rest,Night}=f,sea=JSON.stringify(p.originalMeridianSea);
 A.equal(daily('refuse').accepted,false);const r=p.originalMeridianWeb;
 A.equal(r.energy.currentQi,22);A.equal(body.stamina,20);A.equal(r.candidateHandoff.energy.currentQi,22);
 for(let i=0;i<3;i++)A.equal(daily().originalActionType,'map');
 A.deepEqual(r.routes.map(x=>x.kind),['extraordinary','major','minor']);A.equal(r.routes.every(x=>x.gates[0]===1),true);
 for(let i=0;i<3;i++)A.equal(daily().originalActionType,'work');
 A.deepEqual(r.routes.map(x=>x.integrity),[3,2,2]);A.equal(r.energy.currentQi,7);A.equal(body.stamina,13);
 A.equal(W.spanning(r.routes,r.stability).ready,true);A.equal(rest().restoredQi,10);A.equal(r.energy.currentQi,17);
 const frozenNight=JSON.stringify(r.rests.at(-1));
 const result=daily(),last=r.sessions.at(-1);A.equal(JSON.stringify(r.rests.at(-1)),frozenNight);A.equal(result.formed,true);A.equal(r.stage,5);
 A.equal(r.energy.currentQi,8);A.equal(r.energy.maxQi,371);A.equal(r.energy.flow,14);A.equal(r.energy.recovery,30);A.equal(body.stamina,9);
 A.deepEqual(last.source.formationCoverage,{extraordinary:1,major:1,minor:1});
 A.equal(last.source.originalSkillRankBonus,2);A.equal(r.completedAtMinute,last.source.startMinute+120);
 A.equal(Projection.webAt(p,r.completedAtMinute-1),undefined);
 A.equal(Projection.meridianAt(p,r.completedAtMinute-1).relativePermille.force,960000);
 const physical=Projection.meridianAt(p,r.completedAtMinute);A.equal(physical.relativePermille.force,1235000);A.equal(physical.sourceSeal,last.seal);
 A.equal(physical.earnedEarlyStructures.at(-1),'meridian-web');A.equal(JSON.stringify(p.originalMeridianSea),sea);
 A.equal(Night.active(p,true)[0],'web');A.equal(rest().restoredQi,10);A.equal(r.energy.currentQi,18);
 A.equal(owner.verify(s,p),true);A.equal(daily(),null);A.equal(s.player.qi,99);A.equal(s.rngState,777);A.equal(s.log.length,0);
 const bad=structuredClone(p);bad.originalMeridianWeb.candidateHandoff.energy.currentQi++;A.equal(owner.verify(s,bad),false);
 const wrong=structuredClone(p),q=wrong.originalMeridianWeb.sessions.at(-1);q.source.formationCoverage.extraordinary++;q.seal=hash(q.source);A.equal(owner.verify(s,wrong),false);
});
test('Web pressure deviation requires actual independently accepted self-care, no free skill or reserve',()=>{
 const f=fixture(),{s,p,body,owner,daily}=f;for(let i=0;i<3;i++)daily();
 A.equal(daily('injury').originalActionType,'work');const r=p.originalMeridianWeb;
 A.equal(r.routes[0].integrity,0);A.equal(r.routes[0].injuries.length,1);A.equal(r.stability,92);A.equal(r.energy.currentQi,16);
 A.equal(daily('refuse').originalActionType,'care');A.equal(r.routes[0].injuries[0].healed,false);A.equal(body.stamina,17);
 const pp=Skills.timeline(p).read().cultivation.xp;
 A.equal(daily().originalSelfCareSucceeded,true);A.equal(r.routes[0].injuries[0].healed,true);A.equal(r.stability,94);
 A.equal(r.energy.currentQi,16);A.equal(body.stamina,16);A.equal(Skills.timeline(p).read().cultivation.xp,pp);A.equal(owner.verify(s,p),true);
 A.equal(daily().originalActionType,'work');A.equal(r.routes[0].integrity,3);A.equal(owner.verify(s,p),true);
});
