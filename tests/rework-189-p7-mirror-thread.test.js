'use strict';
// Isolated prospective XI assessment only; the production registry stays VIII.
const A=require('node:assert/strict'),Fs=require('node:fs'),Crypto=require('node:crypto'),Module=require('node:module');
const path=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11]);'),path);m.loaded=true;
const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),P=require('../rules/congenital-phenotype'),
 N=require('../scripts/new-campaign'),C=require('../rules/core'),D=require('../rules/disciplines'),U=require('../rules/unified'),
 S=require('../rules/first-stage-senses'),Soul=require('../rules/soul-early-capability'),Ethics=require('../rules/soul-ethical-applications');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const opts={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'partner',startLocation:'crossing',constitutionCatalogueVersion:11};
const ordinary=N.createIsolatedCandidate({...opts,slug:'mirror_thread_ordinary'}).state,seed=ordinary.table.realm.worldSeed;
// Find a genuine eligible expressed identity before any life/training check.
// The selected founder is never changed after founding.
let chosen=null;
for(let i=0;i<250000&&!chosen;i++){
 const slug='p7_mirror_thread_'+i,identity={seed,actorId:'player:'+slug,originHash:hash(['beastbound:player-founding:v2',slug,String(opts.seed),'constitution-catalogue-11'])};
 if(O.rarity(identity)!=='uncommon')continue;
 const g=G.founder(identity),o=O.founder(identity,g,11);
 if(o.latentVariant?.templateId!=='mirror-thread-anatomy')continue;
 const p=P.founder(identity,g,o,11);if(P.mirrorThread(p))chosen=slug;
}
A.ok(chosen,'Genuine source-born expressed Mirror-Thread founder');
const s=N.createIsolatedCandidate({...opts,slug:chosen}).state,p=P.playerProfile(s);
const Sync=require('../rules/bond-synchronisation'),Mirror=require('../rules/mirror-thread-contact'),Thread=require('../rules/soul-threading'),Bonds=require('../rules/bonds');
A.ok(P.mirrorThread(p));A.equal(s.player.soul.phase,0);
A.equal(P.rulesFor(10)['mirror-thread-anatomy'],undefined);
A.equal(P.rulesFor(11)['quiet-horizon-soul'],P.rulesFor(10)['quiet-horizon-soul']);
A.equal(Sync.practiceSpec(3,12,2,35,1,p).modifier,Sync.practiceSpec(3,12,2,35,1,null).modifier);
A.deepEqual(P.mirrorThreadControl(p,null),{modifier:0,humanFeedbackDelta:0});
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
let high;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===20){high=i;break;}A.ok(high);
function rest(stamina=4,reserve=0){
 for(let n=0;(s.player.stamina<stamina||(s.player.soul.reserve??0)<reserve)&&n<40;n++)U.sleep(s,{hours:8});
 A.ok(s.player.stamina>=stamina&&(s.player.soul.reserve??0)>=reserve);
}
for(let i=0;i<200;i++){
 rest(2);s.rngState=high;D.practice(s,{system:'soul',method:i%2?'resonance':'self-awareness',minutes:15});
 if(Soul.preparation(s,s.table.disciplineTraining.soul,'phase1').ready)break;
}
A.ok(Soul.preparation(s,s.table.disciplineTraining.soul,'phase1').ready);
s.rngState=high;A.equal(D.breakthrough(s,{system:'soul'}).check.success,true);
// Earn the actual self-thread control; the constitution does not grant it.
const phrase='The actual own spiritual threads return to their measured pattern with safe independent withdrawal and no access to another identity.';
for(let i=0;i<12&&s.player.soul.phase<2;i++){rest(4,2);s.rngState=high;Thread.work(s,{focus:'integrated',minutes:15,approach:phrase});}
A.equal(s.player.soul.phase,2);A.ok(Thread.nativePrefix(s));
const id=s.player.partnerIds[0];A.ok(id,'Original starter relationship needed for controlled pair boundary');
let b=s.beasts[id];A.ok(b.bondHistory.length);b.sapience=1;
if(!s.table.bondRecords?.[id])Bonds.register(s,{beastId:id,start:'unfamiliar'});
let r=Bonds.fromSave(s,id);
// Controlled previously established Stage II pair boundary, like the
// original earned-pair failure regression. This is not a claim that this
// fixture has independently earned its preexisting bond or Stage II.
Object.assign(r,{trust:90,respect:90,communication:85,resonance:8,compatibility:8,coordination:0,willingness:95,syncStage:2});
b.syncStage=2;b.location=s.world.location;b.agencyProfile={origin:'individual-behaviour-v1',disposition:'affiliative'};
let low;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===1){low=i;break;}A.ok(low);
function opportunity(interference,patternId='actual_pair_thread_pattern'){
 b=s.beasts[id];r=Bonds.fromSave(s,id);
 // Each controlled opportunity begins with safe welfare and sufficient
 // actual energy. All expenditure/choice/check is still the native owner.
 b.needs.fatigue=0;b.needs.hunger=0;b.condition=100;b.energy=Math.max(b.energy,10);
 b.location=s.world.location;b.away=false;b.mood='calm';b.injuries=[];b.conditions=[];
 C.event(s,'story',phrase,{origin:'original-source-verified-pair-medium-v1',beastId:id,location:s.world.location,basis:phrase});
 const ix=s.log.length-1;
 b.resonanceMediumAssessment={origin:'verified-specific-compatible-pair-medium-v1',beastId:id,species:b.species,location:s.world.location,minute:s.world.minutes,source:phrase,witnessIndex:ix,witnessHash:hash(s.log[ix])};
 C.event(s,'story',phrase,{origin:Sync.SCENE,beastId:id,targetStage:3,location:s.world.location,humanAction:phrase,beastAction:phrase,safety:phrase,
  mirrorThread:{patternId,interference,actualOwnThreadChange:phrase,actualInterferenceObservation:phrase,actualSafeReturn:phrase,noOtherIdentityAccess:true}});
 return s.log.length-1;
}
function attempt(interference,seed,pattern){
 for(let i=0;i<16;i++){
  rest(8);const ix=opportunity(interference,pattern),focus=r.syncStage===3?'refine':'advance';
  s.rngState=seed;const result=Sync.train(s,{beastId:id,witnessIndex:ix,focus});
  const row=r.syncPractice.history.findLast(x=>x.source.kind==='exercise');
  A.equal(Sync.verify(s,b,r),true);
  A.equal(s.table.combatants.player.stamina,s.player.stamina);
  if(result.beastDeclined){A.equal(result.noRoll,true);A.equal(result.beastEnergySpent,0);A.equal(row.source.mirrorThread,undefined);continue;}
  return {result,row};
 }
 A.fail('Controlled set of distinct opportunities must contain an independently accepted exercise');
}
// No familiarity without the actual previous successful contact.
rest(8);let ix=opportunity('matched-pattern'),snapshot=JSON.stringify(s);
A.throws(()=>Sync.train(s,{beastId:id,witnessIndex:ix}),/earlier successful same-scope contact/);A.equal(JSON.stringify(s),snapshot);
s.player.attributes.dex=30;s.player.skills.beastcraft.rank=5;
const baseline=attempt('baseline',high);A.equal(baseline.result.check.success,true);A.equal(baseline.row.source.mirrorThread.modifier,0);
// Controlled independent-receipt boundary: the real NPC owner must
// still validate the original participants, contract and independent choices.
{
 const minute=s.world.minutes,threadSeal=Thread.nativePrefix(s).seal,pairSeal='a'.repeat(64),contractReceipt='b'.repeat(64);
 function input(at,interference,priorRows=[],extra={}){
  const w=structuredClone(baseline.row.source.witness);
  w.day=require('../engine').day({world:{minutes:at}});w.time=require('../engine').clock({world:{minutes:at}});
  w.details.mirrorThread.interference=interference;
  return {phenotype:p,witness:w,minute:at,target:3,beastId:id,threadSeal,priorRows,pairSeal,contractReceipt,...extra};
 }
 const m=Mirror.prepare(input(minute,'baseline')),q={approach:'sync',minute,law:{minutes:40},mirrorThread:m,humanChoice:{accepted:true},beastChoice:{outcome:'accepted'},check:{success:true}},row={source:q,seal:hash(q)};
 A.equal(Mirror.prepare(input(minute+40,'matched-pattern',[row])).priorSeal,row.seal);
 A.throws(()=>Mirror.prepare(input(minute+39,'matched-pattern',[row])),/earlier successful/);
 A.throws(()=>Mirror.prepare(input(minute+40,'matched-pattern',[row],{contractReceipt:'c'.repeat(64)})),/earlier successful/);
 const refused={...q,beastChoice:{outcome:'declined'},check:null};
 A.throws(()=>Mirror.prepare(input(minute+40,'matched-pattern',[{source:refused,seal:hash(refused)}])),/earlier successful/);
 A.throws(()=>Mirror.prepare(input(minute,'baseline',[],{threadSeal:null})),/actual supported/);
}

s.player.attributes.dex=8;s.player.skills.beastcraft.rank=0;
const matched=attempt('matched-pattern',low),q=matched.row.source;
A.equal(q.mirrorThread.priorSeal,baseline.row.seal);A.equal(q.mirrorThread.modifier,2);A.equal(matched.result.check.success,false);
A.equal(matched.result.feedback.humanStaminaLoss,Math.max(0,matched.result.feedback.beastFatigueIncrease-1));
const unfamiliar=attempt('unfamiliar-disturbance',low,'unfamiliar_cross_pattern');
A.equal(unfamiliar.row.source.mirrorThread.modifier,-2);A.equal(unfamiliar.row.source.mirrorThread.priorSeal,null);
A.equal(unfamiliar.result.feedback.humanStaminaLoss,Math.min(unfamiliar.row.source.mirrorFeedbackBasis.stamina,unfamiliar.result.feedback.beastFatigueIncrease+1));
A.equal(unfamiliar.result.beastEnergySpent,2);
const copy=JSON.parse(JSON.stringify(s));A.equal(Sync.verify(copy,copy.beasts[id],copy.table.bondRecords[id]),true);
const bad=structuredClone(copy),l=bad.table.bondRecords[id].syncPractice,last=l.history.at(-1);
last.source.mirrorThread.modifier=99;last.seal=hash(last.source);l.head=last.seal;
A.equal(Sync.verify(bad,bad.beasts[id],bad.table.bondRecords[id]),false);
rest(8);ix=opportunity('matched-pattern','unexperienced_pattern');snapshot=JSON.stringify(s);
A.throws(()=>Sync.train(s,{beastId:id,witnessIndex:ix,focus:r.syncStage===3?'refine':'advance'}),/earlier successful same-scope contact/);A.equal(JSON.stringify(s),snapshot);
// A real observed refusal stops the exercise before its only check.
rest(8);ix=opportunity('matched-pattern');b.agencyBoundaries={avoid:['sync_practice'],source:phrase,worldMinute:s.world.minutes};
const rng=s.rngState,energy=b.energy,out=Sync.train(s,{beastId:id,witnessIndex:ix,focus:r.syncStage===3?'refine':'advance'});
A.equal(out.beastDeclined,true);A.equal(out.noRoll,true);A.equal(out.beastEnergySpent,0);A.equal(b.energy,energy);
const declinedRow=r.syncPractice.history.at(-1).source;
A.equal(declinedRow.roll,null);A.equal(declinedRow.checkEvent,null);
if(Math.floor((s.world.minutes-out.minutes)/1440)===Math.floor(s.world.minutes/1440))A.equal(s.rngState,rng);
A.equal(s.table.combatants.player.stamina,s.player.stamina);
// Deliberately position this disposable fixture before midnight via the
// original time owner. An actual refusal is still not a pairwork roll;
// existing daily recovery is neither lost nor counted twice.
rest(8);
const E=require('../engine'),World=require('../rules/world'),beforeAdvance=s.world.minutes;
E.advance(s,(1430-s.world.minutes%1440+1440)%1440);World.finalizeTime(s,beforeAdvance);U.sync(s,{source:'legacy'});
ix=opportunity('matched-pattern');
b.agencyBoundaries={avoid:['sync_practice'],source:phrase,worldMinute:s.world.minutes};
const beforeMidnight=s.world.minutes,beforeStamina=s.player.stamina,beforeEnergy=b.energy;
const midnightRefusal=Sync.train(s,{beastId:id,witnessIndex:ix,focus:r.syncStage===3?'refine':'advance'});
A.equal(midnightRefusal.beastDeclined,true);A.equal(midnightRefusal.noRoll,true);
A.equal(Math.floor(s.world.minutes/1440)-Math.floor(beforeMidnight/1440),1);
A.equal(s.world.minutes-beforeMidnight,midnightRefusal.minutes);
A.equal(s.player.stamina,Math.min(s.player.maxStamina,beforeStamina-midnightRefusal.humanStaminaSpent+5));
A.equal(s.table.combatants.player.stamina,s.player.stamina);
A.equal(b.energy,beforeEnergy);A.equal(midnightRefusal.beastEnergySpent,0);
A.equal(r.syncPractice.history.at(-1).source.roll,null);
A.equal(r.syncPractice.history.at(-1).source.checkEvent,null);
A.equal(Sync.verify(s,b,r),true);
console.log('P7 prospective Mirror-Thread source-born native Threading and actual accepted or refused original pair contact, separate human feedback and replay PASS');
