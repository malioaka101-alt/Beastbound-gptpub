'use strict';
// Audit both deliberate acceptance scopes, not an obsolete equal-file-count
// scheduler. Every file must appear exactly once in the complete scope;
// foundation excludes ONLY the four specifically approved assessments.
const A=require('node:assert/strict'),fs=require('node:fs'),
 path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),runner=path.join(root,'scripts/run-regression-batches.js');
const actual=fs.readdirSync(__dirname,{withFileTypes:true})
 .filter(x=>x.isFile()&&x.name.endsWith('.test.js')).map(x=>x.name).sort();
const deferred=[
 'living-npc-arcane-core-through-matrix-three-live.test.js',
 'living-npc-soul-lattice-three-formation-assessment.test.js',
 'living-npc-rift-anchor-two-unbroken-source-life.test.js',
 'living-npc-rift-anchor-two-long-form-assessment.test.js'
].sort();
A.ok(deferred.every(x=>actual.includes(x)));
function plan(shards,all){
 const args=['--shards='+shards,'--validate','--list',...(all?['--all']:[])];
 const run=()=>cp.spawnSync(process.execPath,[runner,...args],{cwd:root,encoding:'utf8'});
 const first=run(),second=run();
 A.equal(first.status,0,first.stderr);A.equal(second.status,0,second.stderr);
 A.equal(first.stdout,second.stdout,'Runtime-balanced assignment must be deterministic');
 const expected=all?actual:actual.filter(x=>!deferred.includes(x));
 A.match(first.stdout,new RegExp('Verified test inventory: '+expected.length+
  (all?' complete':' required foundation')+' independent test files across '+shards+' batches'));
 const assignments=[...first.stdout.matchAll(/^ASSIGN (\d+): (.+)$/gm)]
  .map(x=>({shard:Number(x[1]),name:x[2]}));
 const names=assignments.map(x=>x.name);
 A.equal(names.length,expected.length);A.equal(new Set(names).size,names.length);
 A.deepEqual([...names].sort(),expected,'No lost, extra or duplicate test assignment');
 const counts=[...first.stdout.matchAll(/^Batch (\d+)\/(\d+): (\d+) tests.*historic runtime (\d+)s$/gm)];
 A.equal(counts.length,shards);
 for(let i=0;i<shards;i++){
  A.equal(Number(counts[i][1]),i+1);A.equal(Number(counts[i][2]),shards);
  const files=assignments.filter(x=>x.shard===i);
  A.ok(files.length>0);A.equal(files.length,Number(counts[i][3]));
  A.ok(Number(counts[i][4])>0);
 }
 A.ok(assignments.every(x=>x.shard>=0&&x.shard<shards));
 const prefix=all?'INCLUDED':'DEFERRED #189';
 const explicit=[...first.stdout.matchAll(new RegExp('^'+prefix+': tests/(.+)$','gm'))].map(x=>x[1]).sort();
 A.deepEqual(explicit,deferred,'Deferred cases must remain explicitly identified in either scope');
}
for(const shards of [3,6])for(const all of [false,true])plan(shards,all);
for(const invalid of [
 ['--shards=0','--validate'],['--shards=3','--shard=3'],
 ['--shards=3','--shard=-1'],['--shards=3'],
 ['--shards=3','--shard=not-a-number'],['--shards=3','--shard=0','--list']]){
 const failed=cp.spawnSync(process.execPath,[runner,...invalid],{cwd:root,encoding:'utf8'});
 A.notEqual(failed.status,0,'Invalid/incomplete request must fail closed');
}
console.log('Regression inventory PASS: '+actual.length+' complete, '+(actual.length-deferred.length)+
 ' required; exact-once deterministic nonempty assignments in 3 and 6 batches; explicit deferred list and invalid request guards');
