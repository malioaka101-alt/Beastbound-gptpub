'use strict';
// Disposable GM discretion test: original witnessed scene only, one die,
// no caller-chosen DC, no free NPC agreement or supernatural progression.
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),Path=require('node:path');
const E=require('../engine'),R=require('../rules');
const GM=require('../rules/gm-contextual-dc');
const Turn=require('../scripts/chat-turn');
const New=require('../scripts/new-campaign'),Realm=require('../world/simulation');
const sceneText='The orchard path here is flat, clear, dry and familiar; no obstacles are presently visible.';
function story(s){s.chatRuntime||={revision:0,applied:{},focus:[]};s.chatRuntime.scene=sceneText;return s;}
function assessment(kind='adjust',adjustment=-3){
 return {kind,...(kind==='adjust'?{adjustment}:{}),
  source:'scene',quote:'flat, clear, dry and familiar',
  reason:'The nearby known ground makes the ordinary footing task materially less uncertain.'};
}
{
 const s=story(E.newGame({seed:835217,name:'Scene Judgment Fixture'}));
 const difficulty={baseDC:12,dc:12,factors:[]};
 A.equal(GM.adjust(s,difficulty,assessment()).dc,9);
 A.equal(GM.adjust(s,difficulty,{...assessment(),adjustment:4}).dc,16);
 A.throws(()=>GM.adjust(s,difficulty,{...assessment(),adjustment:-50}),/at most four/);
 A.throws(()=>GM.adjust(s,difficulty,{...assessment(),dc:1}),/specific pre-roll/);
 A.throws(()=>GM.adjust(s,difficulty,{...assessment(),source:'weather'}),/quote the original/);
 A.throws(()=>GM.adjust(s,difficulty,{...assessment(),quote:'unsupported enchanted floor'}),/quote the original/);
 A.throws(()=>GM.adjust(s,difficulty,{...assessment(),kind:'routine',adjustment:undefined}),/only allowed/);
}
{
 const s=story(E.newGame({seed:835218,name:'One Scene Die Fixture'}));
 const prepared=R.act(s,{system:'core',operation:'prepareSceneCheck',
  params:{intent:'Keep my feet steady on this familiar orchard stone',method:'footing'}});
 A.equal(prepared.noRollYet,true);A.ok(Number.isInteger(prepared.baseDC));
 const start=s.world.minutes,original=s.rngState;
 const answer=R.act(s,{system:'core',operation:'check',
  params:{checkId:prepared.checkId,gmRuling:assessment()} }).check;
 A.equal(answer.verifiedSceneCheck,prepared.checkId);
 A.equal(answer.difficulty.baseDC,prepared.baseDC);
 A.equal(answer.difficulty.dc,prepared.baseDC-3);
 A.equal(answer.check,undefined);
 A.equal(answer.roll>=1&&answer.roll<=20,true);
 A.equal(s.world.minutes,start+15);
 A.notEqual(s.rngState,original);
 const after=E.exportGame(s);
 A.throws(()=>R.act(s,{system:'core',operation:'check',
  params:{checkId:prepared.checkId,gmRuling:assessment()} }),/precommitted witnessed challenge/);
 A.equal(E.exportGame(s),after);
}
for(const kind of ['routine','impossible']){
 const s=story(E.newGame({seed:835230+(kind==='routine'?0:1),name:'No Roll Terrain Fixture'}));
 const p=R.act(s,{system:'core',operation:'prepareSceneCheck',
  params:{intent:'Walk safely along the already witnessed ordinary stone path',method:'footing'}});
 const start=s.world.minutes;
 const before=s.player.skills.survival.xp;
 const output=R.act(s,{system:'core',operation:'check',
  params:{checkId:p.checkId,gmRuling:assessment(kind)}}).check;
 A.equal(output.noRoll,true);
 A.equal(output.resolution,kind);
 A.equal(output.success,kind==='routine');
 A.equal(output.practiceAwarded,0);
 A.equal(s.player.skills.survival.xp,before);
 A.equal(s.world.minutes,start+(kind==='routine'?15:0));
 A.equal(s.table.sceneChecks[p.checkId].used,true);
 A.equal(s.table.sceneCheckEventsUsed[s.table.sceneChecks[p.checkId].eventHash],p.checkId);
 A.throws(()=>R.act(s,{system:'core',operation:'check',
  params:{checkId:p.checkId}}),/precommitted witnessed challenge/);
}
{
 const s=story(E.newGame({seed:835237,name:'GM Practice Fixture',path:'soul'}));
 const input={system:'soul',method:'self-awareness',route:'independent',minutes:120};
 const prior=E.exportGame(s),roll=s.rngState;
 const preview=R.act(s,{system:'discipline',operation:'practiceDifficulty',params:input});
 A.equal(preview.computedDC,14);
 A.equal(preview.noRollOccurred,true);
 A.equal(E.exportGame(s),prior);
 A.equal(s.rngState,roll);
 const out=R.act(s,{system:'discipline',operation:'practice',
  params:{...input,gmContext:{...assessment(),adjustment:-2}}});
 A.equal(out.check.dc,12);
 A.equal(out.difficulty.baseDC,12);
 A.equal(out.difficulty.gmContext.adjustment,-2);
 A.equal(out.elapsedMinutes,120);
 A.throws(()=>R.act(story(E.newGame({seed:835238,name:'Forbidden Automatic Soul'})),
  {system:'discipline',operation:'practice',
   params:{...input,gmContext:{...assessment('routine'),kind:'routine'}}}),
  /No-roll adjudication is only allowed/);
}
function homestead(){
 for(let seed=836100;seed<836160;seed++){
  const s=New.create({seed,slug:'gm_work_context_fixture',mode:'guided',
   age:10,homeRegion:'morrowfen_basin',originKind:'ordinary',
   startLocation:'crossing'}).state;
  const person=Realm.ensure(s).originKin?.people?.kin_1;
  if(!person)continue;
  R.act(s,{system:'world',operation:'establishPlace',params:{
   placeId:'gm_family_worksite',name:'GM Family Worksite',kind:'family cottage',
   regionId:s.campaign.origin.birthRegionId,sceneType:'settlement',
   description:'A dry courtyard with a familiar ordinary family bench and tools.',
   culture:'Ordinary family chores and voluntary wages, with professional safety checks.'}});
  s.world.location='gm_family_worksite';
  s.chatRuntime.scene=sceneText+' '+person.name+' is present here by the harness bench.';
  return {s,person};
 }
 throw Error('No real generated household family fixture found');
}
{
 const {s,person}=homestead();
 const p={npcId:person.actorId,purpose:'Inspect and sort the household harness buckles',approach:'careful'};
 const pre=E.exportGame(s),rng=s.rngState;
 const preview=R.act(s,{system:'social',operation:'householdWorkDifficulty',params:p});
 A.equal(preview.computedDC,10);
 A.equal(preview.noDieRolled,true);
 A.equal(E.exportGame(s),pre);
 A.equal(s.rngState,rng);
 const a=R.act(s,{system:'social',operation:'householdWork',
  params:{...p,gmContext:{...assessment(),adjustment:2}}});
 if(a.accepted){
  A.equal(a.difficulty.dc,12);
  A.equal(a.check.dc,12);
  A.equal(a.difficulty.gmContext.adjustment,2);
  A.deepEqual(s.table.householdWork.records.at(-1).proof.difficulty,a.difficulty);
 }
 const receipt=s.table.householdWork.records.at(-1).proof;
 A.equal(receipt.paidTalons,a.paidTalons);
 const fresh=homestead();
 const old=E.exportGame(fresh.s);
 A.throws(()=>R.act(fresh.s,{system:'social',operation:'householdWork',
  params:{npcId:fresh.person.actorId,purpose:p.purpose,gmContext:assessment('routine')}}),
  /No-roll adjudication is only allowed/);
 A.equal(E.exportGame(fresh.s),old);
}
{
 const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'beastbound-gm-context-'));
 try{
  const s=story(E.newGame({seed:836701,name:'Check Replay With GM'}));
  const p=R.act(s,{system:'core',operation:'prepareSceneCheck',
   params:{intent:'Keep footing on the actual familiar stone',method:'footing'}});
  const path=Path.join(dir,'save.json');FS.writeFileSync(path,E.exportGame(s)+'\n');
  const request={id:'gm_scene_one_roll_836701',mode:'check',
   checkId:p.checkId,gmRuling:assessment()};
  const first=Turn.execute(path,request);
  A.equal(first.ok,true);A.equal(first.applied,true);
  A.equal(first.output.check.difficulty.dc,p.baseDC-3);
  const current=FS.readFileSync(path,'utf8');
  const again=Turn.execute(path,request);
  A.equal(again.duplicate,true);A.equal(again.recovered,true);
  A.deepEqual(again.output,first.output);
  A.equal(FS.readFileSync(path,'utf8'),current);
  A.throws(()=>Turn.execute(path,{...request,id:'gm_fake_difficulty_836701',dc:2}),
   /precommitted checkId/);
  A.equal(FS.readFileSync(path,'utf8'),current);
  const preview={id:'gm_pre_soul_readonly_836701',mode:'rule',
   system:'discipline',operation:'practiceDifficulty',
   params:{system:'soul',method:'self-awareness',minutes:120}};
  const view=Turn.execute(path,preview);
  A.equal(view.applied,false);
  A.equal(view.output.rules.noRollOccurred,true);
  A.equal(FS.readFileSync(path,'utf8'),current);
 }finally{FS.rmSync(dir,{recursive:true,force:true});}
}
// Candidate household work: contextual task resistance must never change
// the actual relative's independent decision whether to offer work.
{
 const House=require('../rules/household-work'),Places=require('../world/lived-places');
 let accepted=false,declined=false;
 for(let seed=836100;seed<836180&&!(accepted&&declined);seed++){
  const s=New.createIsolatedCandidate({seed,slug:'candidate_gm_family_context',mode:'guided',age:10,homeRegion:'morrowfen_basin',originKind:'ordinary',startLocation:'crossing'}).state;
  const person=Realm.ensure(s).originKin?.people?.kin_1;
  if(!person)continue;
  Places.establish(s,{placeId:'gm_family_worksite',name:'GM Family Worksite',kind:'family cottage',regionId:s.campaign.origin.birthRegionId,
   sceneType:'settlement',description:'A dry courtyard with a familiar ordinary family bench and tools.',culture:'Ordinary chores and voluntary wages.'});
  s.world.location='gm_family_worksite';
  s.chatRuntime.scene='The familiar buckles are clearly sorted, but the remaining harness pieces are unusually awkward to inspect. '+person.name+' stands at the bench.';
  const context=(level,quote)=>({version:2,kind:'adjust',observation:'The actual witnessed working conditions affect the difficulty of this ordinary task.',factors:[{axis:'task-complexity',level,source:'scene',quote,reason:'The real material access and complexity affect whether the original work is completed correctly.'}]});
  const args={npcId:person.actorId,purpose:'Inspect and sort the household harness buckles',approach:'careful'},a=structuredClone(s),b=structuredClone(s);
  const easy=House.perform(a,{...args,gmContext:context('major-advantage','familiar buckles are clearly sorted')}),
   hard=House.perform(b,{...args,gmContext:context('extreme-obstacle','remaining harness pieces are unusually awkward to inspect')});
  A.equal(easy.accepted,hard.accepted);A.equal(easy.minutes,hard.minutes);A.equal(easy.staminaSpent,hard.staminaSpent);
  const ar=a.table.householdWork.records.at(-1).proof,br=b.table.householdWork.records.at(-1).proof;
  A.equal(ar.independentRngBefore,br.independentRngBefore);A.equal(ar.independentRngAfter,br.independentRngAfter);
  if(easy.accepted){
   A.equal(easy.check.roll,hard.check.roll);A.ok(hard.check.dc-easy.check.dc>=26);
   A.equal(ar.employerFundsBefore-ar.employerFundsAfter,easy.paidTalons);
   A.equal(br.employerFundsBefore-br.employerFundsAfter,hard.paidTalons);
   if(!accepted)console.log('Project-wide actual contextual accepted household work PASS: '+JSON.stringify({easy:easy.check.dc,hard:hard.check.dc,roll:easy.check.roll,easyPaid:easy.paidTalons,hardPaid:hard.paidTalons,independentConsentUnchanged:true}));
   accepted=true;
  }else{
   A.equal(easy.check,undefined);A.equal(hard.check,undefined);A.equal(easy.paidTalons,0);A.equal(hard.paidTalons,0);A.equal(a.rngState,b.rngState);
   if(!declined)console.log('Project-wide actual contextual refused household work PASS: '+JSON.stringify({minutes:easy.minutes,noWages:true,noWorkRoll:true,independentConsentUnchanged:true}));
   declined=true;
  }
 }
 A.ok(accepted&&declined,'Actual separately generated consenting and refusing family members required');
}
console.log('GM contextual DC: quoted scene evidence, original source baseline, bounded judgment, no-roll mundane scope, owner authority and replay passed');

// Actual witnessed-story quote is valid on replay; exact original time and
// event contents are required, and duplicate native axes remain rejected.
{
 const s=story(E.newGame({seed:835239,name:'Observed Context'}));s.mechanicsVersion=2;
 const text='The measured reference is visible through the present open observation window.';
 s.log.push({type:'story',text,day:E.day(s),time:E.clock(s),details:{location:s.world.location}});
 const input={version:2,kind:'adjust',observation:'The current visible reference affects the practical observation uncertainty.',factors:[{axis:'visibility',level:'minor-advantage',source:'observed-story',eventIndex:s.log.length-1,quote:text,reason:'The actual reference is visible without additional searching or obstruction.'}]};
 const proof=GM.witness(s,input),minute=s.world.minutes;
 A.equal(GM.fixedProof(proof,{minute,location:s.world.location,baseDC:12,dc:9}),true);
 const bad=structuredClone(proof);bad.factors[0].sourceEvent.time='00:01';bad.factors[0].sourceEventHash=require('node:crypto').createHash('sha256').update(JSON.stringify(bad.factors[0].sourceEvent)).digest('hex');
 A.throws(()=>GM.verifyContextual(bad,minute),/contextual difficulty source quote/);
 const D=require('../rules/situational-difficulty'),q={situationalProtocol:1,witness:{details:{difficultyContexts:{operation:proof.context}}}};
 A.equal(D.witnessed(12,q,true),9);A.equal(D.witnessed(12,{witness:q.witness},true),12);
 A.throws(()=>D.witnessed(12,q,false),/candidate/);A.throws(()=>D.witnessed(null,q,true),/uncertain/);
 const duplicate=structuredClone(q);duplicate.witness.details.difficultyContexts.operation.factors[0].axis='environmental-stress';
 A.throws(()=>D.witnessed(12,duplicate,true),/duplicate native/);
}
