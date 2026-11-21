'use strict';
// P0 regression: actual kernel, exact quantities, rejected activation. No real campaign file.
function run(E,Q,Legacy){
"use strict";
let n=0;function ok(x,m){if(!x)throw Error(m);n++}function rejects(f,m){let bad=false;try{f()}catch{bad=true}ok(bad,m)}
for(const seed of [1,2,189,4294967295,18000,42,2718,314159]){
 const old=Legacy.newGame({seed}),cur=E.newGame({seed});
 const oldText=Legacy.exportGame(old),text=E.exportGame(cur);
 ok(oldText===text,"v1 creation changed "+seed);
 const prev=Legacy.importGame(oldText),next=E.importGame(oldText);
 ok(JSON.stringify(prev)===JSON.stringify(next),"v1 import changed "+seed);
 ok(Legacy.exportGame(prev)===E.exportGame(next),"v1 round-trip changed "+seed);
 ok(!Object.hasOwn(next,"mechanicsVersion"),"legacy auto migrated");
 const explicit=JSON.parse(text);explicit.mechanicsVersion=1;
 ok(E.importGame(E.exportGame(explicit)).mechanicsVersion===1,"explicit v1 preserved");
 for(const bad of [2,0,3,"1",null,false,{},[]]){
   const x=JSON.parse(text);x.mechanicsVersion=bad;const before=JSON.stringify(x);
   rejects(()=>E.importGame(x),"unsupported import");rejects(()=>E.exportGame(x),"unsupported export");rejects(()=>E.dispatch(x,"look"),"unsupported legacy dispatch");
   ok(JSON.stringify(x)===before,"rejected export mutated state");
 }
}
const work=Q.make("impact-work",224n*10n**33n),shield=Q.make("impact-work",30n*10n**33n),residual=Q.subtract(work,shield);
ok(residual.value===(194n*10n**33n).toString(),"planet scale");
ok(Q.add(residual,shield).value===work.value,"conservation");
ok(Q.validate(JSON.parse(JSON.stringify(work)))===224n*10n**33n,"JSON exact");
ok(Q.compare(work,shield)===1&&Q.compare(shield,work)===-1&&Q.compare(work,work)===0,"comparison");
for(const v of ["01","-1","+1","1.0","1e30","1\n","1\r","1 "," 1","","1\0","９","9".repeat(81),1,0.5,Infinity,null,undefined,{}])rejects(()=>Q.make("impact-work",v),"invalid decimal");
for(const k of ["unknown","__proto__",{},["force"]])rejects(()=>Q.make(k,"1"),"invalid type");
rejects(()=>Q.validate({...work,unit:"J"}),"unit mismatch");
rejects(()=>Q.validate({...work,extra:true}),"extra keys");
rejects(()=>Q.add(work,Q.make("force","1")),"cross-kind add");
rejects(()=>Q.compare(work,Q.make("force","1")),"cross-kind compare");
rejects(()=>Q.subtract(shield,work),"negative");
rejects(()=>Q.add(Q.make("impact-work","9".repeat(80)),Q.make("impact-work","1")),"overflow");
for(let a=0n;a<=80n;a++)for(let b=0n;b<=a;b++){let x=Q.make("impact-work",a),y=Q.make("impact-work",b);ok(Q.add(Q.subtract(x,y),y).value===x.value,"conservation sweep");}
return n;
}
// Test reference is deliberately optional: current v1 roundtrip and explicit version rejection
// are always exercised; exact original-kernel comparison can use BEASTBOUND_LEGACY_ENGINE.
const E=require('../engine.js'),Q=require('../rules/typed-quantity');
const Legacy=process.env.BEASTBOUND_LEGACY_ENGINE?require(require('node:path').resolve(process.env.BEASTBOUND_LEGACY_ENGINE)):E;
const n=run(E,Q,Legacy);console.log('P0 version and exact quantities: '+n+' assertions; '+(Legacy===E?'current v1 roundtrip':'independent legacy kernel comparison'));
