'use strict';
// Disposable actual source-owned turns. No real campaign path or v2 activation.
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),Path=require('node:path');
const E=require('../engine'),R=require('../rules'),Turn=require('../scripts/chat-turn'),Preflight=require('../scripts/turn-preflight');
const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'bb189-p0-'));
try{
 for(const explicit of [false,true]){
  const save=Path.join(dir,explicit?'explicit.json':'legacy.json');
  const s=E.newGame({seed:963805,name:'Rework Version Fixture'});
  s.chatRuntime||={revision:0,applied:{},focus:[]};
  s.chatRuntime.scene='The orchard path is flat, clear and familiar, with no fallen branches or hidden obstacles.';
  if(explicit)s.mechanicsVersion=1;
  const initial=E.exportGame(s)+'\n';FS.writeFileSync(save,initial);
  const req={id:'p0_local_check_001',mode:'rule',system:'core',operation:'localCheck',params:{
   intent:'Test steady footing on the familiar flat orchard path',method:'footing',
   gmRuling:{kind:'adjust',adjustment:-2,source:'scene',quote:'flat, clear and familiar',
    reason:'The established dry, unobstructed pathway reduces the difficulty of balancing.'}}};
  const first=Turn.execute(save,req);
  A.equal(first.ok,true);A.equal(first.applied,true);
  const original=FS.readFileSync(save,'utf8'),f=E.importGame(original);
  A.equal(f.world.minutes,s.world.minutes+15);A.notEqual(f.rngState,s.rngState);
  A.equal(f.log.filter(x=>x.type==='roll').length,s.log.filter(x=>x.type==='roll').length+1);
  A.equal(Object.hasOwn(f,'mechanicsVersion'),explicit);
  A.equal(f.chatRuntime.applied[req.id].mechanicsVersion,explicit?1:undefined);
  const replay=Turn.execute(save,req);
  A.equal(replay.duplicate,true);A.equal(replay.recovered,true);
  A.deepEqual(replay.output,first.output);A.deepEqual(replay.events,first.events);
  A.equal(FS.readFileSync(save,'utf8'),original);
  A.equal(Turn.execute(save,{...req,params:{...req.params,intent:'Different intent'}}).ok,false);
  A.equal(Turn.execute(save,{...req,id:'p0_stale_check_001',expectedHash:Turn.hash(initial)}).ok,false);
  A.throws(()=>Turn.execute(save,{...req,mechanicsVersion:2}),/cannot select or migrate/);
  A.throws(()=>Preflight.validate({...req,schemaVersion:1}),/cannot select or migrate/);
  A.equal(FS.readFileSync(save,'utf8'),original);
  const seq={id:'p0_sequence_001',mode:'sequence',steps:[
   {mode:'rule',system:'world',operation:'wait',params:{minutes:17}},
   {mode:'rule',system:'world',operation:'wait',params:{minutes:23}}
  ]};
  const res=Turn.execute(save,seq);
  A.equal(res.applied,true);A.equal(res.output.sequence.completed,true);
  const done=FS.readFileSync(save,'utf8'),state=E.importGame(done);
  A.equal(state.world.minutes,f.world.minutes+40);A.equal(state.rngState,f.rngState);
  for(const id of [seq.id,seq.id+'_s1',seq.id+'_s2'])
   A.equal(state.chatRuntime.applied[id].mechanicsVersion,explicit?1:undefined);
  const sr=Turn.execute(save,seq);A.equal(sr.duplicate,true);A.deepEqual(sr.output,res.output);
  A.equal(FS.readFileSync(save,'utf8'),done);
  // Reject an unsupported receipt version without attempting a fresh resolution.
  for(const [id,request] of [[req.id,req],[seq.id,seq]]){
   const bad=JSON.parse(done);bad.chatRuntime.applied[id].mechanicsVersion=2;
   const corrupt=JSON.stringify(bad)+'\n';FS.writeFileSync(save,corrupt);
   A.throws(()=>Turn.execute(save,request),/Unsupported mechanics version/);
   A.equal(FS.readFileSync(save,'utf8'),corrupt);
  }
  // An unsupported mechanical save cannot execute status, action, sequence or raw rule.
  const bad=JSON.parse(done);bad.mechanicsVersion=2;
  const corrupt=JSON.stringify(bad)+'\n';FS.writeFileSync(save,corrupt);
  for(const request of [req,seq,{id:'p0_read_status_001',mode:'status'}]){
   A.throws(()=>Turn.execute(save,request),/Unsupported mechanics version/);
   A.equal(FS.readFileSync(save,'utf8'),corrupt);
  }
  const before=JSON.stringify(bad);
  A.throws(()=>R.act(bad,{system:'world',operation:'wait',params:{minutes:17}}),/Unsupported mechanics version/);
  A.equal(JSON.stringify(bad),before);
 }
}finally{FS.rmSync(dir,{recursive:true,force:true});}
console.log('P0 version-aware original rule/sequence execution, exact replay, legacy shape, explicit version, stale/unknown guards PASS');
