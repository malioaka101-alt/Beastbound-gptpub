'use strict';
// Disposable, genuinely-earned Soul I–VII source/identity integration.
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),
 Path=require('node:path'),E=require('../engine.js'),R=require('../rules'),
 C=require('../rules/core'),Build=require('../rules/build'),
 Thread=require('../rules/soul-threading'),Lattice=require('../rules/soul-resonance-lattice'),
 High=require('../rules/soul-higher-architecture'),
 Power=require('../rules/power-overview'),Turn=require('../scripts/chat-turn');
const act=(s,name,params={})=>R.act(s,{system:'soul',operation:name,params});
function observed(s,origin,details={}){
 C.event(s,'story','An independent original physical and spiritual observation tests this individual person’s Soul identity and bounded structure.',{
  origin,location:s.world.location,...details});
 return s.log.length-1;
}
function recovered(s,min){
 let n=0;
 while(s.player.soul.reserve<min||s.player.stamina<6){
  A.ok(n++<18,'Existing overnight Soul reserve recovery should support authentic independent training');
  const before=s.world.minutes,old=s.player.soul.reserve;
  const r=R.act(s,{system:'health',operation:'sleep',params:{hours:8}});
  A.equal(r.sleptHours,8);
  A.equal(s.world.minutes,before+480);
  A.equal(s.player.soul.reserve,Math.min(s.player.soul.maxReserve,old+3));
  if(s.player.soul.reserve<min)
   R.act(s,{system:'world',operation:'wait',params:{minutes:960}});
 }
}
function originalPhase3(seed=875001){
 const s=E.newGame({seed,name:'Ethical Soul Architecture',path:'undecided'});
 R.unified.ensurePlayer(s);s.world.location='academy';
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 s.player.soul.phase=1;s.player.soul.stability=100;
 const p=Build.soulProfile(1,{will:10});
 s.player.soul.maxReserve=p.soulReserve;
 s.player.soul.reserve=p.soulReserve;
 s.player.soul.perceptionRange=p.perceptionRangeMetres;
 s.table.disciplineTraining||={};
 s.table.disciplineTraining.soul={target:null,points:0,weeks:0,
  methods:{},cooldownUntil:0,complications:[],history:[{
   day:1,target:'phase1',quality:'strong',
   change:'Phase I Soul Perception; first stable perception'}]};
 let second=false;
 for(let i=0;i<9&&!second;i++)
  second=act(s,'threadWork',{focus:'integrated',minutes:15,
   approach:'Self-observed original mind-body and personal identity reinforcement without influencing any other soul'}).formed;
 A.equal(second,true);
 A.equal(Thread.earned(s).phase,2);
 const wi=observed(s,Lattice.MAP,{
  observedSelfResonance:'The real earned mind–body threads show a separately measured protective individual resonance pattern.',
  identityCountertest:'The subject voluntarily stops this individual resonance without exposing memories or involving another soul.'});
 act(s,'latticeMap',{name:'Personal Independent Resonance',
  resonancePattern:'The observed original three integrated spiritual links carry a bounded personal protective standing wave.',
  identityBoundary:'The independent practitioner retains their own memory and the option to stop spiritual pressure at will.',
  communicationLimit:'The internal lattice does not grant communication with other people or access to any private information.',
  interference:'Other spiritual pressure may disrupt this particular self-resonance and cause real instability or injury.',
  repairMethod:'A newly observed low-load self-resonance correction can recover the original measured pattern gradually.',
  witnessIndex:wi});
 let ready=false;
 for(let i=0;i<8&&!ready;i++){
  recovered(s,2);
  const ix=observed(s,Lattice.PRACTICE,{
   observedFeedback:'The individual observes restrained measured return waves in the already source-earned inner spiritual links.',
   voluntaryStop:'A clear independent self-initiated stopping action interrupts the pattern without influencing other minds.'});
  const x=act(s,'latticePractice',{witnessIndex:ix,minutes:15});
  ready=x.progress>=x.needed;
 }
 A.equal(ready,true);
 let third=false;
 for(let i=0;i<6&&!third;i++){
  recovered(s,4);
  const ix=observed(s,Lattice.FORM,{
   independentResponse:'The original protective self-standing wave remains stable during a measured independent pressure countertest.',
   identityBoundaryProof:'The same human person retains identity and stops the entire personal resonance without accessing anyone else.'});
  third=act(s,'latticeComplete',{witnessIndex:ix,minutes:90}).formed;
 }
 A.equal(third,true);
 A.equal(s.player.soul.phase,3);
 A.equal(Lattice.verify(s),true);
 return s;
}
{
 const s=originalPhase3(),original=E.exportGame(s),rng=s.rngState;
 A.equal(act(s,'higherStatus').phase,3);
 A.deepEqual(act(s,'higherStatus').stages,[]);
 A.equal(E.exportGame(s),original);A.equal(s.rngState,rng);
 const docs={
 4:{
  nonSentientMatrix:'A separately measured self-constructed, non-sentient spiritual scaffold has no captive mind or artificial person.',
  vesselCompatibility:'Observed local harmless vessel geometry can support a bounded non-sentient matrix without imported souls.',
  nonSentient:true},
 5:{
  internalBoundary:'The practitioner’s original protected interior sanctuary has an independently measured self-contained boundary.',
  identityCountertest:'The individual stops the sanctuary echo and remains themselves without exposing anyone else’s memory.'},
 6:{
  measuredRange:'An original personally projected limited spiritual field decreases with distance and can be measured locally.',
  independentResistance:'Environmental changes and separately observed interference can collapse the bounded personal domain.',
  measuredRangeMetres:3},
 7:{
  sustainedFeedback:'Distinct original self-supporting spiritual links continue their observed return loop under a controlled load.',
  maintenanceFailure:'The personally maintained spiritual architecture collapses without compatible reserve and bodily stability.',
  selfMaintenance:'A separately observed low-pressure self-repair regimen consumes real personal energy, effort and time.'}
 };
 const formed=[];
 for(let phase=4;phase<=7;phase++){
  const spec=High.SPEC[phase],basis=docs[phase];
  A.equal(s.player.soul.phase,phase-1);
  const before=E.exportGame(s),beforeRng=s.rngState;
  A.throws(()=>act(s,'higherMap',{
   phase,design:'This is a magical rank with no original mechanism',
   identityBoundary:'None',ethicalLimit:'None',interference:'None',
   repairMethod:'None',witnessIndex:0}),/original Soul Phase|self-structure|original|observed/);
  A.equal(E.exportGame(s),before);A.equal(s.rngState,beforeRng);
  const witness=observed(s,High.MAP,{
   phase,kind:spec.kind,
   countertest:'A separate independent physical countermeasure shows a real failure boundary without changing any external soul.',
   ...basis});
  const mapped=act(s,'higherMap',{phase,
   design:'An individually earned '+spec.name+' architecture develops self-reversible original spiritual connections through previously proved identity-safe source structures.',
   identityBoundary:'The actual practitioner preserves individual memory, independent personhood and the right to stop or refuse outside intervention.',
   ethicalLimit:'No sentient donor, compelled relationship, involuntary memory copy, resurrection or mindreading is created by this phase alone.',
   interference:'Real unsuitable source resonance or excessive Soul energy can destabilise the current personal spiritual structure.',
   repairMethod:'Independent original observed low-load self-correction can reduce actual structural damage with normal Soul reserves.',
   witnessIndex:witness});
  A.equal(mapped.mapped,true);A.equal(mapped.noSentientSoulOrOtherPersonControl,true);
  A.equal(High.verify(s),true);
  let trained=false;
  for(let i=0;i<10&&!trained;i++){
   recovered(s,spec.cost);
   const ix=observed(s,High.PRACTICE,{phase,
    observedResponse:'A new original restrained safe spiritual architecture repetition produces a measurable individual response.',
    independentBoundary:'The voluntary owner stops the response under independently measured interference without coercing anyone.'});
   const reserve=s.player.soul.reserve,worldMinute=s.world.minutes;
   const result=act(s,'higherPractice',{phase,witnessIndex:ix,minutes:15});
   A.equal(result.reserveSpent,spec.cost);
   A.equal(s.player.soul.reserve,reserve-result.reserveSpent);
   A.equal(s.world.minutes,worldMinute+15);
   A.equal(result.noAutomaticMindreadingBindingOrMedicalPower,true);
   A.equal(High.verify(s),true);
   trained=result.points>=result.needed;
  }
  A.equal(trained,true,'Actual Phase '+phase+' training should earn real original structure');
  A.equal(s.player.soul.phase,phase-1);
  let success=false;
  for(let i=0;i<10&&!success;i++){
   recovered(s,spec.cost+3);
   const ix=observed(s,High.TEST,{phase,
    actualFunction:'The individual original Soul architecture performs its intended personally bounded function in an actual independent test.',
    failureLimit:'A separately observed identity or energy stress interrupts the structure rather than granting unearned magic.',
    identityPreservation:'The living person remains independently themselves and voluntarily closes the original self-structure.'});
   const at=s.world.minutes,reserve=s.player.soul.reserve,max=s.player.soul.maxReserve;
   const outcome=act(s,'higherComplete',{phase,witnessIndex:ix,minutes:90});
   A.equal(outcome.attempted,true);
   A.equal(s.world.minutes,at+90);
   A.equal(s.player.soul.reserve,reserve-outcome.reserveSpent);
   A.equal(outcome.noAutomaticSoulCraftMindReadingOrResurrection,true);
   success=outcome.formed;
   if(success){
    A.equal(s.player.soul.phase,phase);
    A.equal(s.player.soul.maxReserve,Math.max(max,Build.soulProfile(phase,{will:10}).soulReserve));
   }
   A.equal(High.verify(s),true);
  }
  A.equal(success,true,'Actual Source-earned Phase '+phase+' must be attainable');
  A.equal(Thread.earned(s).concentrationBonus,2);
  A.equal(Lattice.verify(s),true);
  A.equal(Power.read(s).soul.higherArchitecture.phase,phase);
  A.equal(s.player.humanEvolution.stage,0);
  A.equal(s.player.arcane.circles,0);
  A.equal(s.player.meridian.stage,0);
  A.equal(s.player.soul.maxReserve>=Build.soulProfile(phase,{will:0}).soulReserve,true);
  A.equal(High.verify(E.importGame(E.exportGame(s))),true);
  formed.push(phase);
 }
 A.deepEqual(formed,[4,5,6,7]);
 // Controlled isolated application-version probe; prior original formation
 // was actually earned in this test, not a source-born v2 formation assessment.
 {
  const Apps=require('../rules/soul-ethical-applications'),t=structuredClone(s);
  recovered(t,32);R.act(t,{system:'health',operation:'sleep',params:{hours:8}});A.ok(t.player.soul.reserve>=32&&t.player.stamina>=16);t.mechanicsVersion=2;
  const phrase='The actual self-contained personal Domain meets independently witnessed resistance and preserves the individual identity.';
  const other='A distinct independently observed environmental spiritual resistance tests the same bounded self-owned Domain.';
  const choose=()=>{for(let i=1;i<1024;i++){const seed=Math.imul(i,2654435761)>>>0,probe={rngState:seed};if(C.die(probe,20)===20){t.rngState=seed;return;}}A.fail('fixture seed');};
  const pulse=(radius,counter=phrase,adaptationFrom,minutes=5,extra={})=>{choose();const i=observed(t,Apps.FIELD,{radiusMetres:radius,independentCounter:counter,personalBoundary:phrase,...(adaptationFrom?{adaptationFrom}:{}),...extra});
   const stock=t.player.soul.reserve,now=t.world.minutes,sta=t.player.stamina,day=Math.floor(now/1440);
   const out=Apps.pulse(t,{witnessIndex:i,radius,minutes});A.equal(out.sustained,true);A.equal(t.world.minutes,now+minutes);A.equal(t.player.soul.reserve,stock-out.reserveSpent);
   A.equal(t.player.stamina,Math.min(t.player.maxStamina,sta-out.staminaSpent+5*(Math.floor(t.world.minutes/1440)-day)));A.equal(Apps.verify(t),true);
   return t.table.soulArchitecture.ethicalApplications.pulses.at(-1);};
  pulse(2,phrase,undefined,10);pulse(3);A.equal(Apps.status(t).scopedMastery[0].degree,5);
  const controlled=pulse(2);A.equal(controlled.source.masteryControl.controlDC,1);
  const adapted=pulse(2,other,controlled.source.masteryControl.sourceSeals[0],10);A.equal(adapted.source.adaptationResolution.coordinationDC,1);
  A.equal(Apps.status(t).scopedMastery.find(x=>x.scope.counter===phrase).degree,6);
  const repeated=pulse(2,other,controlled.source.masteryControl.sourceSeals[0]);A.equal(repeated.source.adaptationResolution.coordinationDC,0);
  const bad=structuredClone(t),row=bad.table.soulArchitecture.ethicalApplications.pulses.at(-1);row.source.adaptationResolution.priorVariantSeals=['foreign'];row.seal=require('node:crypto').createHash('sha256').update(JSON.stringify(row.source)).digest('hex');A.equal(Apps.verify(bad),false);
  A.ok(t.player.soul.reserve>=12&&t.player.stamina>=6);
  const patternWitness=(pattern)=>({controlPattern:pattern,bothConditionsMeasured:true,actualCombinedCondition:phrase,actualIndependentCountertest:phrase,actualSelfBoundedControl:phrase,independentlyDesignedControl:true});
  const coupled={method:'coupled',adaptationSeal:adapted.seal,measuredMinutes:5,phases:[{focus:'both',minutes:5}]};
  const integrated=pulse(2,phrase,undefined,5,patternWitness(coupled));A.equal(Apps.status(t).scopedMastery[0].degree,7);
  const feedback={method:'feedback',adaptationSeal:adapted.seal,integrationSeal:integrated.seal,design:'Personally independently devised controlled spiritual feedback and actual safe return procedure.',measuredMinutes:5,phases:[{focus:'primary',minutes:1},{focus:'both',minutes:3},{focus:'secondary',minutes:1}]};
  pulse(2,phrase,undefined,5,patternWitness(feedback));A.equal(Apps.status(t).scopedMastery[0].degree,8);
  const peak=pulse(2,phrase,undefined,10,patternWitness({...feedback,measuredMinutes:10,phases:[{focus:'primary',minutes:2},{focus:'both',minutes:6},{focus:'secondary',minutes:2}]}));
  A.equal(peak.source.check.degree,'exceptional');A.equal(Apps.status(t).scopedMastery[0].degree,9);
  A.equal(Apps.verify(s),true);console.log('P6 player Soul actual owner controlled application I–IX compatibility PASS');
 }
 const Apps=require('../rules/soul-ethical-applications');
 A.equal(Apps.verify(s),true);
 A.deepEqual(act(s,'ethicalStatus').personalImprints,[]);
 A.equal(Power.read(s).soul.ethicalApplications.noOtherPersonsMemoryOrSoulAccess,true);
 // Self-witnessed memory source + independently observed self consent:
 // no consent of an NPC is invented and nobody else's memory is copied.
 let imprinted=null;
 for(let n=0;n<4&&!imprinted;n++){
  recovered(s,2);
  const memoryIndex=observed(s,'original-personally-witnessed-moment',{
   personalObservation:'The practitioner personally remembers surviving an independently measured spiritual practice without accessing any other mind.'});
  const memoryHash=require('node:crypto').createHash('sha256')
   .update(JSON.stringify(s.log[memoryIndex])).digest('hex');
  const ix=observed(s,Apps.MEMORY,{
   memoryHash,personallyWitnessed:true,
   selfConsent:'The same individual voluntarily authorises only their own bounded personal spiritual memory record.',
   privacyBoundary:'This personal imprint preserves no nonconsenting person’s private thoughts, identity or unseen experiences.'});
  const id='original_self_memory_'+n;
  const receipt=act(s,'selfImprint',{id,
   summary:'Personally remembered resilience during safe and independent Soul architecture practice.',
   memoryIndex,witnessIndex:ix,minutes:15});
  A.equal(receipt.noExternalMemoryCopiedOrSentientSoulCreated,true);
  A.equal(Apps.verify(s),true);
  if(receipt.formed)imprinted=id;
 }
 A.ok(imprinted,'A personally consented self-imprint must be possible by an actual check');
 A.equal(act(s,'ethicalStatus').personalImprints.find(x=>x.id===imprinted).active,true);
 const beforeRevocation=s.world.minutes;
 const revoked=act(s,'selfImprintRevoke',{id:imprinted});
 A.equal(revoked.revoked,true);
 A.equal(revoked.noOtherConsentNeededForOwnRevocation,true);
 A.equal(s.world.minutes,beforeRevocation+5);
 A.equal(act(s,'ethicalStatus').personalImprints.find(x=>x.id===imprinted).active,false);
 const afterRevoke=E.exportGame(s),rngRevoke=s.rngState;
 A.throws(()=>act(s,'selfImprintRevoke',{id:imprinted}),/no active original self-owned imprint/);
 A.equal(E.exportGame(s),afterRevoke);A.equal(s.rngState,rngRevoke);
 // Actual bounded Soul Domain pulse; measured range comes from earned VI.
 recovered(s,4);
 const pi=observed(s,Apps.FIELD,{
  radiusMetres:3,
  independentCounter:'Independent ambient spiritual interference creates a real limit and may collapse the small personal field.',
  personalBoundary:'The field is self-centred, noncoercive, and does not see into any other person’s memory or intent.'});
 const oldDomainReserve=s.player.soul.reserve,oldDomainTime=s.world.minutes;
 const pulse=act(s,'domainPulse',{witnessIndex:pi,radius:3,minutes:10});
 A.equal(pulse.attempted,true);
 A.equal(pulse.radiusMetres,3);
 A.equal(pulse.noAutomaticMindReadingNpcControlOrTerritoryClaim,true);
 A.equal(s.player.soul.reserve,oldDomainReserve-pulse.reserveSpent);
 A.equal(s.world.minutes,oldDomainTime+10);
 A.equal(Apps.verify(s),true);
 const afterPulse=E.exportGame(s),rngPulse=s.rngState;
 A.throws(()=>act(s,'domainPulse',{witnessIndex:pi,radius:3,minutes:10}),
  /same original bounded Soul Domain check cannot be repeated/);
 A.equal(E.exportGame(s),afterPulse);A.equal(s.rngState,rngPulse);
 const forgery=E.importGame(E.exportGame(s));
 forgery.table.soulArchitecture.ethicalApplications.imprints[imprinted].source.memoryHash='fabricated';
 A.equal(Apps.verify(forgery),false);
 const domainForgery=E.importGame(E.exportGame(s));
 domainForgery.table.soulArchitecture.ethicalApplications.pulses[0].source.radius=300;
 A.equal(Apps.verify(domainForgery),false);
 A.equal(act(s,'higherStatus').next,null);
 A.equal(act(s,'higherStatus').stages.length,4);
 const snapshot=E.exportGame(s),copy=E.importGame(snapshot);
 A.equal(High.verify(copy),true);
 copy.table.soulArchitecture.higher.records[7].transition.source.capacity.newReserve+=100;
 A.equal(High.verify(copy),false);
 const beforeForgedRead=E.exportGame(copy),rngForgedRead=copy.rngState;
 A.throws(()=>act(copy,'ethicalStatus'),/Original source-earned Soul Phase/);
 A.equal(E.exportGame(copy),beforeForgedRead);
 A.equal(copy.rngState,rngForgedRead);
 const altered=E.importGame(snapshot);
 altered.table.soulArchitecture.higher.records[6].attempts[0].source.points=100;
 A.equal(High.verify(altered),false);
 const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'bb-higher-soul-'));
 try{
  const file=Path.join(dir,'test.json');FS.writeFileSync(file,snapshot+'\n');
  const req={id:'soul_higher_status_875001',mode:'rule',system:'soul',
   operation:'higherStatus',params:{}};
  A.equal(Turn.execute(file,req).applied,false);
  A.equal(Turn.execute(file,req).applied,false);
  A.equal(FS.readFileSync(file,'utf8'),snapshot+'\n');
 }finally{FS.rmSync(dir,{recursive:true,force:true});}
}
{
 const s=originalPhase3(875005),spec=High.SPEC[4];
 const wi=observed(s,High.MAP,{phase:4,kind:spec.kind,
  nonSentientMatrix:'An actual prepared empty compatible soul-wave frame is measured without requiring a sapient donor.',
  vesselCompatibility:'A small observed harmless inert substrate can temporarily support personal resonance under modest pressure.',
  nonSentient:true,
  countertest:'An independent pressure interruption causes the empty non-sentient matrix to collapse harmlessly.'});
 act(s,'higherMap',{phase:4,
  design:'An initial low-intensity personal Soul Forge experiment builds only a simple non-sentient structural frame.',
  identityBoundary:'No identity transfer or alteration is attempted and the individual practitioner retains full control.',
  ethicalLimit:'No captive intelligence, donor soul or involuntary personhood is created through this private exercise.',
  interference:'The early empty soul-wave matrix may buckle under mismatched independently observed pressure.',
  repairMethod:'A separate measured reduction in spiritual load can restore actual original self-structure integrity.',
  witnessIndex:wi});
 s.player.attributes.wis=10;s.player.skills.cultivation.rank=0;
 let harmed=false;
 for(let i=0;i<12&&!harmed;i++){
  recovered(s,spec.cost);
  const ix=observed(s,High.PRACTICE,{phase:4,
   observedResponse:'A weak real personal soul-wave matrix deforms under independent pressure without affecting any other being.',
   independentBoundary:'The subject can stop the personal experiment before any unconsented external spiritual target is touched.'});
  const r=act(s,'higherPractice',{phase:4,witnessIndex:ix,minutes:15});
  harmed=r.check.degree==='severe failure';
 }
 A.equal(harmed,true,'Low-capability real Soul Forge work must allow actual structural setbacks');
 A.ok(act(s,'higherStatus').stages[0].strain>=3);
 A.ok(s.player.soul.stability<100);
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 recovered(s,2);
 const ix=observed(s,High.REPAIR,{phase:4,
  diagnosis:'An actual previously documented spiritual matrix displacement disrupts the individual protective waveform.',
  recoveryMethod:'An independently measured small personal load correction rebalances the original non-sentient framework.'});
 const r=act(s,'higherRepair',{phase:4,witnessIndex:ix,minutes:15});
 A.equal(r.repaired,true);
 A.equal(High.verify(s),true);
 const forged=E.importGame(E.exportGame(s));
 forged.table.soulArchitecture.higher.records[4].repairs[0].source.strainAfter=100;
 A.equal(High.verify(forged),false);
 // This injury arose from actual original severe failure; a later Phase IV
 // self-stabilisation is a real clinical check, not a fabricated Soul heal.
 let complete=false;
 for(let n=0;n<9&&!complete;n++){
  const stage=act(s,'higherStatus').stages[0];
  if(stage.points>=6)break;
  recovered(s,spec.cost);
  const observedIndex=observed(s,High.PRACTICE,{phase:4,
   observedResponse:'The same repaired non-sentient matrix now shows gradual controlled and measurable personal resonance.',
   independentBoundary:'The person can deliberately stop this work without transferring consciousness or claiming others.'});
  act(s,'higherPractice',{phase:4,witnessIndex:observedIndex,minutes:15});
 }
 for(let n=0;n<8&&!complete;n++){
  recovered(s,spec.cost+3);
  const observedIndex=observed(s,High.TEST,{phase:4,
   actualFunction:'The safely tested self-owned non-sentient Soul Forge matrix carries a limited stable original internal wave.',
   failureLimit:'The observed frame loses stability under incompatible load instead of binding any living person.',
   identityPreservation:'Original self-identity is preserved without taking an imprint or memories from any other being.'});
  complete=act(s,'higherComplete',{phase:4,witnessIndex:observedIndex,minutes:90}).formed;
 }
 A.equal(complete,true);
 const Apps=require('../rules/soul-ethical-applications');
 A.ok(s.player.soul.stability<100);
 recovered(s,2);
 const beforeHealing=s.player.soul.stability,oldSoul=s.player.soul.reserve;
 const healingIndex=observed(s,Apps.HEAL,{
  injuryBefore:beforeHealing,
  observedInjury:'A genuine previous severe Soul Forge pressure failure reduced the practitioner’s recorded spiritual stability.',
  treatmentLimit:'This restrained self-therapy restores only a small Soul Stability deficit and cannot heal another person or resurrect.'});
 const therapy=act(s,'selfStabilize',{witnessIndex:healingIndex,minutes:60});
 A.equal(therapy.attempted,true);
 A.equal(therapy.noResurrectionMemoryEditingOrOtherSoulChange,true);
 A.equal(s.player.soul.stability,therapy.stabilityAfter);
 A.equal(s.player.soul.reserve,oldSoul-therapy.reserveSpent);
 A.equal(Apps.verify(s),true);
 const falseHealing=E.importGame(E.exportGame(s));
 falseHealing.table.soulArchitecture.ethicalApplications.healing[0].source.after=999;
 A.equal(Apps.verify(falseHealing),false);
 const savedHealing=E.exportGame(s),rngHealing=s.rngState;
 A.throws(()=>act(s,'selfStabilize',{witnessIndex:healingIndex,minutes:60}),
  /already|No genuine locally observed|specific original observed Soul stability deficit|no recorded instability to rehabilitate|cannot be rolled twice/);
 A.equal(E.exportGame(s),savedHealing);A.equal(s.rngState,rngHealing);
}
console.log('Soul Phase IV–VII: original earned Phase III, identity-safe non-sentient Soul Forge, Sanctuary, bounded Domain and maintained living architecture, actual costs/checks, repair and saved replay');
