'use strict';
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),Path=require('node:path');
const E=require('../engine.js'),R=require('../rules'),Combat=require('../rules/combat'),
 Core=require('../rules/core'),Turn=require('../scripts/chat-turn.js');
// Independent literal baseline for the existing ordinary d20 math, not a
// new law and not a playable operation. Check all roll faces, degree edges,
// extreme supported modifiers, risky/non-risky and natural overrides.
for(const roll of Array.from({length:20},(_,i)=>i+1))
 for(const modifier of [-100,-20,-5,0,1,4,8,15,30,100])
  for(const dc of [2,5,10,14,15,18,20,25,40,100])
   for(const risky of [true,false]){
    const naturalBonus=roll===20?5:roll===1?-5:0,
     total=roll+modifier+naturalBonus,margin=total-dc,
     degree=margin>=10?'exceptional':margin>=5?'strong':margin>=0?'success':
      margin>=-4?'setback':margin>=-9||!risky?'failure':'severe failure',
     progress=({exceptional:3,strong:2,success:1}[degree]||0),
     expected={roll,modifier,dc,total,margin,degree,success:margin>=0,progress,naturalBonus};
    A.equal(JSON.stringify(Core.resolvedCheck(roll,modifier,dc,risky)),JSON.stringify(expected));
    if(risky)A.equal(JSON.stringify(Core.compactCheckRecord(roll,{modifier,dc})),
     JSON.stringify({roll,modifier,dc,margin,degree,success:margin>=0}));
   }
A.equal(Core.resolvedCheck(20,0,10,true,0).total,20);
const s=E.newGame({name:'Contest Evidence Fixture',seed:34571});
const raw=E.exportGame(s),rng=s.rngState;
for(const options of [{adv:-1},{adv:0},{adv:1},{takeTime:true},{risky:false}]){
 const copy=E.importGame(raw),sim={rngState:copy.rngState};
 const rolled=options.takeTime?{dice:[15],kept:15}:Core.roll(sim,options.adv??0),
  expected={dice:rolled.dice,...Core.resolvedCheck(rolled.kept,2,15,
   options.risky??true,options.takeTime?0:Core.naturalAdjustment(rolled.kept))};
 A.equal(JSON.stringify(Core.check(copy,{modifier:2,dc:15,...options})),JSON.stringify(expected));
 A.equal(copy.rngState,sim.rngState);
}
{
 const copy=E.importGame(raw),person={rngState:1729},sim={...person},
  rolled=Core.roll(sim,1),expected={dice:rolled.dice,...Core.resolvedCheck(rolled.kept,2,15)};
 A.equal(JSON.stringify(Core.check(copy,{modifier:2,dc:15,adv:1,independentRngOwner:person,privateDisplay:true})),JSON.stringify(expected));
 A.equal(copy.rngState,rng);A.equal(person.rngState,sim.rngState);
 A.deepEqual(copy.log.at(-1).details,{success:expected.success,degree:expected.degree,originalOneCheck:true,privateNaturalStatsNotDisclosed:true});
}
A.throws(()=>R.act(s,{system:'core',operation:'resolvedCheck',params:{roll:20,modifier:100,dc:2}}),/Unsupported rule operation/);
A.equal(E.exportGame(s),raw);
for(const [operation,params,error] of [
 ['opposed',{a:{modifier:100,adv:1},b:{modifier:-100,adv:-1}},/Direct opposed rolls/],
 ['contestForce',{a:{modifier:60,magnitude:10},b:{modifier:-60,magnitude:0}},/Direct force contests/]
 ]){
 A.throws(()=>R.act(s,{system:'core',operation,params}),error);
 A.equal(E.exportGame(s),raw);A.equal(s.rngState,rng);
}
const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'bb-contest-guard-'));
try{
 const file=Path.join(dir,'save.json');FS.writeFileSync(file,raw+'\n');
 const saved=FS.readFileSync(file,'utf8');
 for(const [index,operation,params] of [
  [1,'opposed',{a:{modifier:100},b:{modifier:-100}}],
  [2,'contestForce',{a:{modifier:100,magnitude:10},b:{modifier:-100,magnitude:0}}]
 ]){
  A.throws(()=>Turn.execute(file,{id:'contest_bypass_'+String(index).padStart(4,'0'),
   mode:'rule',system:'core',operation,params}),
   /Direct opposed rolls|Direct force contests/);
  A.equal(FS.readFileSync(file,'utf8'),saved);
 }
 const unchanged=E.importGame(saved);A.equal(unchanged.rngState,rng);
 // The mathematical reference procedures are still useful to trusted
 // combat and isolated test vectors; only *playable* free rolls are blocked.
 const a=E.newGame({seed:34572}),b=E.newGame({seed:34573});
 const contest=Core.opposed(a,{modifier:2},{modifier:1});
 A.ok(['a','b'].includes(contest.winner));
 const force=Combat.contestForce(b,{a:{modifier:2,magnitude:2},b:{modifier:4,magnitude:1}});
 A.ok(['a','b'].includes(force.winner));
 A.equal(FS.readFileSync(file,'utf8'),saved);
}finally{FS.rmSync(dir,{recursive:true,force:true});}
console.log('Raw opposed and force contest dice cannot be selected in playable turns');
