'use strict';
const A=require('node:assert/strict'),E=require('../engine'),R=require('../rules');
const F=require('./fixtures/rework-189-isolated-state');
for(const seed of [1,189,0xffffffff]){
 const v1=E.newGame({seed,name:'Isolated Rework Fixture',path:'undecided'});
 const text=E.exportGame(v1),before=JSON.stringify(v1);
 const a=F.newIsolatedV2(seed),b=F.newIsolatedV2(seed);
 const envelope=JSON.stringify(a);
 A.equal(a.mechanicsVersion,2);A.equal(b.mechanicsVersion,2);
 const copy=JSON.parse(envelope);delete copy.mechanicsVersion;
 A.deepEqual(copy,JSON.parse(text),'same genuine initial kernel state, no new granted powers');
 A.throws(()=>E.importGame(envelope),/Unsupported mechanics version/);
 A.throws(()=>E.exportGame(a),/Unsupported mechanics version/);
 A.throws(()=>E.dispatch(a,'look'),/Unsupported mechanics version/);
 A.throws(()=>R.act(a,{system:'world',operation:'wait',params:{minutes:17}}),/Unsupported mechanics version/);
 A.equal(JSON.stringify(a),envelope,'rejected runtime entry must not mutate fixture');
 a.player.coins+=7;
 A.equal(JSON.stringify(b),envelope,'disposable fixture cannot affect another actor');
 A.equal(JSON.stringify(v1),before,'legacy state unchanged');
 A.equal(E.exportGame(v1),text);
}
for(const seed of [0,-1,NaN,'189',{},0x100000000])A.throws(()=>F.newIsolatedV2(seed),/fixed positive fixture seed/);
console.log('P0 isolated v2 fixture: real fresh kernel, deterministic independent copies, all live entry points rejected PASS');
