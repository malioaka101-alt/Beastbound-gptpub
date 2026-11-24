'use strict';
const test=require('node:test'),A=require('node:assert/strict'),Fs=require('node:fs'),Vm=require('node:vm'),Crypto=require('node:crypto'),Core=require('../rules/core'),Skills=require('../rules/independent-candidate-skills'),Law=require('../rules/body-shared-original-organ-cycle-three'),Projection=require('../rules/body-early-capability');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),row=source=>({source,seal:hash(source)});
function fixture(version=2){
 const p={id:'person_1',actorId:'emergent:person_1',originHash:'origin',personality:'steady',fatigue:0,rngState:1,mechanicalFoundation:{seal:'foundation',baselineAttributes:{con:20}}};
 const body={status:'ok',stamina:8,maxStamina:10,toughness:2,boxes:[4,2,1],wounds:[0,0,0],npcOrigin:{seal:'body'}};
 const s={mechanicsVersion:version,world:{minutes:2880},rngState:777,player:{stamina:99},table:{combatants:{npc_person_1:body}},log:[]};
 const base={actorId:p.actorId,individualOriginHash:p.originHash,accepted:true,actualMinutes:120};
 const one=row({...base,day:0,startMinute:600,outcome:'breakthrough',effect:{completedCycle:'Muscle-Tendon Cycle'},check:{degree:'strong'}});
 const two=row({...base,day:1,startMinute:2040,completedAfter:true,check:{degree:'strong'}});
 p.originalEarlyDisciplinePreparation={body:{sessions:[one],lastAttemptDay:0}};
 p.originalBodyCycleTwo={sessions:[two],completed:true,originalCycleTwoSourceHash:two.seal,lastAttemptDay:1};
 const deps={'node:crypto':Crypto,'./core':Core,'./combat':{harm:(_s,c)=>c.wounds[0]++},'./independent-original-discipline-preparation':{verify:()=>true,chance:()=>59,candidateUsedDay:q=>Math.max(1,q.originalBodyOrganCycleThree?.lastAttemptDay??-1)},'./independent-original-body-cycle-two':{verify:()=>true},'./body-shared-original-organ-cycle-three':Law,'./independent-candidate-skills':Skills,'../engine':require('../engine'),'../world/independent-original-power-days':{verifyEvidenceBatch:()=>true,opportunityEvidence:()=>({actual:true})}};
 const m={exports:{}},src=Fs.readFileSync(require.resolve('../rules/independent-original-body-organ-cycle-three'),'utf8');
 Vm.runInNewContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);
 const ctx={actor:p,body,workDay:1,originalShiftHash:'shift'};
 function choose(kind){for(let seed=1;seed<100000;seed++){const z={rngState:seed},c=Core.die(z,100),d=Core.die(z,20);if(kind==='refuse'?c>59:c<=59&&d===(kind==='injury'?1:20)){p.rngState=seed;return;}}throw Error('fixture seed');}
 function day(n){ctx.workDay=n;s.world.minutes=(n+1)*1440;}
 return {p,s,body,ctx,owner:m.exports,choose,day,two};
}
test('candidate Organ Cycle III earns integrated tissue without free refill or retroactive anatomy',()=>{
 const {p,s,body,ctx,owner,choose,day,two}=fixture(),prior=JSON.stringify(p.originalBodyCycleTwo);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(p.originalBodyOrganCycleThree,undefined);
 day(2);choose('refuse');A.equal(owner.afterDaily(s,ctx).accepted,false);A.equal(body.stamina,8);
 A.equal(owner.afterDaily(s,ctx),null);A.equal(owner.verify(s,p),true);
 day(3);choose('success');const result=owner.afterDaily(s,ctx),r=p.originalBodyOrganCycleThree,last=r.sessions.at(-1),end=last.source.startMinute+120;
 A.equal(result.completed,true);A.deepEqual(r.organs,{heart:2,lungs:2,liver:2,kidneys:2});
 A.equal(r.integrated,true);A.equal(r.originalCycleTwoSourceHash,two.seal);A.equal(body.stamina,7);A.equal(body.maxStamina,12);
 A.equal(body.toughness,2);A.deepEqual(body.boxes,[4,2,1]);A.equal(s.player.stamina,99);A.equal(s.rngState,777);A.equal(s.log.length,0);
 A.equal(JSON.stringify(p.originalBodyCycleTwo),prior);A.equal(owner.verify(s,p),true);A.equal(owner.afterDaily(s,ctx),null);
 A.deepEqual(last.source.skillBefore,Skills.at(p,'body',last.source.startMinute));
 A.equal(last.source.skillAfter.xp,2);A.equal(Projection.organAt(p,end-1),undefined);A.equal(Projection.organAt(p,end).seal,last.seal);
 const before=Projection.historicalNpc(p,end-1),after=Projection.historicalNpc(p,end);
 A.deepEqual(before.earnedEarlyStructures,['Muscle-Tendon Cycle','Bone-Marrow Cycle']);A.deepEqual(after.earnedEarlyStructures,[...before.earnedEarlyStructures,'Organ Cycle']);
 A.equal(after.relativePermille.force-before.relativePermille.force,82000);A.equal(after.relativePermille.speed-before.relativePermille.speed,5875);
 A.equal(after.relativePermille.impactTolerance-before.relativePermille.impactTolerance,460000);A.equal(after.relativePermille.endurance,before.relativePermille.endurance);
 A.equal(after.sourceSeal,last.seal);
 const tampered=structuredClone(p),bad=tampered.originalBodyOrganCycleThree.sessions.at(-1);bad.source.skillAfter.xp++;bad.seal=hash(bad.source);tampered.originalBodyOrganCycleThree.originalCycleThreeSourceHash=bad.seal;
 A.equal(owner.verify(s,tampered),false);
});
test('candidate strain and original v1 capacity/refill/defence',()=>{
 const f=fixture();f.day(2);f.choose('injury');const out=f.owner.afterDaily(f.s,f.ctx);A.equal(out.physicalBacklash,true);A.equal(out.completed,false);A.deepEqual(f.body.wounds,[1,0,0]);A.equal(f.body.stamina,7);A.equal(f.body.maxStamina,10);A.equal(f.owner.verify(f.s,f.p),true);
 f.day(3);A.equal(f.owner.afterDaily(f.s,f.ctx),null);
 const l=fixture(1);l.day(2);l.choose('success');A.equal(l.owner.afterDaily(l.s,l.ctx).completed,true);A.equal(l.body.stamina,9);A.equal(l.body.maxStamina,12);A.equal(l.body.toughness,3);A.deepEqual(l.body.boxes,[4,2,2]);A.equal(l.owner.verify(l.s,l.p),true);
});
