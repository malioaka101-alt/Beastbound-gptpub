'use strict';
// Dedicated prospective catalogue VIII test only. The original finite
// registry alone is expanded inside this disposable test process, not
// in the repository or any live campaign. Real genotype, original
// character owner, actual checks and source receipts; no fabricated Gate.
const A=require('node:assert/strict'),Fs=require('node:fs'),Module=require('node:module'),Crypto=require('node:crypto');
const path=require.resolve('../rules/congenital-origins');
A.equal(require.cache[path],undefined);
const src=Fs.readFileSync(path,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7]);';
A.equal(src.split(anchor).length,2);
const m=new Module(path,module);m.filename=path;m.paths=module.paths;require.cache[path]=m;
try{m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);'),path);m.loaded=true;}
catch(e){delete require.cache[path];throw e;}
const N=require('../scripts/new-campaign'),P=require('../rules/congenital-phenotype'),D=require('../rules/disciplines'),
 Early=require('../rules/meridian-early-capability'),U=require('../rules/unified'),C=require('../rules/core'),
 PC=require('../rules/meridian-player-circulation'),T=require('../rules/meridian-thousand-current'),E=require('../engine');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 opts={seed:912433101,slug:'p7_thousand_current_80353',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:8};
A.throws(()=>N.create(opts),/isolated development/);
const s=N.createIsolatedCandidate(opts).state,origin=s.player.capabilityProfile.congenitalOrigin,phen=P.playerProfile(s),id=phen.source.actorId;
A.equal(origin.latentVariant.templateId,'thousand-current-meridian');
A.equal(phen.loci.find(x=>x.templateId==='thousand-current-meridian').expression,'expressed');
A.equal(s.player.meridian.stage,0);A.equal(s.player.meridian.gates.length,0);A.equal(s.player.qi,14);A.equal(s.player.maxQi,14);
{
 const Physical=require('../rules/physical-capability'),view=Physical.readPlayer(s);
 A.deepEqual(view.unresolvedCompatibility,[]);
 A.equal(view.constitutionalPhysicalCompatibility.phenotypeSeal,phen.seal);
 A.equal(view.constitutionalPhysicalCompatibility.noAdditionalPassivePhysicalMultiplier,true);
 A.deepEqual(view.modelledIntrinsic,view.modelledBaseline);
 A.equal(view.operationalCapabilities,null);
}

// Genuine source-derived independent adult founder. Select a rare test
// identity by a bounded deterministic hash search, not by editing the
// individual's genotype, physique, potential, ranks or actor RNG.
// This is a disposable founding fixture, not a natural population history,
// a full autonomous cultivation trajectory or a witnessed biological birth.
{
 const O=require('../rules/congenital-origins'),G=require('../rules/grouped-potential'),
  H=require('../world/origin-heredity'),People=require('../world/emergent-people'),
  Atlas=require('../world/atlas'),Mechanics=require('../world/person-mechanical-foundations'),
  IC=require('../rules/independent-meridian-circulation'),Sea=require('../rules/meridian-shared-original-sea');
 const candidate=structuredClone(s),w=candidate.table.realm,ledger=People.ensure(w),
  region=Atlas.regions.find(r=>People.siteFor(r.id)==='crossing'),day=Math.floor(candidate.world.minutes/1440);
 Object.assign(w.ecosystems[region.id],{quality:75,pressure:15,water:75,forage:80});
 Object.assign(w.countries[region.polity],{prosperity:75,stability:78});
 const demand=People.sourceDemand(w,region),probe=People._debug.make(w,structuredClone(ledger),day,demand);
 const seed=w.worldSeed;
 function selectFounder(template,incidence){
  const initialCounter=ledger.counter;let selection=null;
  for(let i=initialCounter+1;i<=initialCounter+2000000;i++){
   const pid='person_'+i,identity={seed,actorId:'emergent:'+pid,originHash:hash({...probe.birthSource,id:pid})};
   if(O.rarity(identity)!==incidence)continue;
   const grouped=G.founder(identity),pattern=O.founder(identity,grouped,8);
   if(pattern.latentVariant?.templateId!==template)continue;
   const phenotype=P.founder(identity,grouped,pattern,8);
   if(phenotype.loci.find(x=>x.templateId===template).expression==='expressed'){
    selection={counter:i,identity,grouped,pattern,phenotype};break;
   }
  }
  A.ok(selection,'Bounded independent test identity selection '+template);
  ledger.counter=selection.counter-1;
  const person=People._debug.make(w,ledger,day,demand),foundation=person.mechanicalFoundation;
  A.equal(person.actorId,selection.identity.actorId);A.equal(person.originHash,selection.identity.originHash);
  A.equal(People.verify(w,person),true);A.equal(Mechanics.verify(w,person),true);
  A.deepEqual(foundation.grouped,selection.grouped);A.deepEqual(foundation.congenitalOrigin,selection.pattern);
  A.deepEqual(P.actorProfile(candidate,person.actorId),selection.phenotype);
  return person;
 }
 const person=selectFounder('thousand-current-meridian','rare'),foundation=person.mechanicalFoundation;
 A.equal(Sea.deepBasinActor(candidate,person.actorId),false);
 A.deepEqual(person.practicedDisciplines,[]);A.deepEqual(person.knownTechniques,[]);
 A.equal(person.originalMeridianGates,undefined);A.equal(person.originalMeridianSea,undefined);
 A.equal(person.originalMeridianWeb,undefined);A.equal(person.originalMeridianAdvanced,undefined);
 const d={application:T.MAP,pressure:1,branchDemands:[{branch:'lower',pressure:1}],
  noNewGateOrReserve:true,noExternalEffect:true,actualLocalThermalObservation:'Observed ordinary local thermal conditions without claiming an earned passage.',
  actualBranchMappingObservation:'Observed bodily awareness without any earned branch mapping or opened Gate.'};
 A.equal(IC.anatomy(person,d,candidate.world.minutes,'gates'),null);
 A.equal(IC.anatomy(person,d,candidate.world.minutes,'gates',true),null);
 const bad=structuredClone(candidate),forged=bad.table.realm.emergentPeople.people[person.id];
 forged.mechanicalFoundation.congenitalPhenotype.loci.find(x=>x.templateId==='thousand-current-meridian').expression='dormant';
 A.equal(People.verify(bad.table.realm,forged),false);
 A.throws(()=>P.actorProfile(bad,person.actorId),/Original congenital actor foundation required/);
 // Controlled biological input with two actual source-derived carrier
 // founders. The bio fixture is not an assertion of kinship in either world.
 const cp=s.player.capabilityProfile,bio=(id,originSourceHash)=>({id,originSourceHash,
  physical:Object.fromEntries(H.PHYSICAL.map(k=>[k,50])),systemAptitude:Object.fromEntries(H.SYSTEMS.map(k=>[k,50])),
  bloodline:{id:'controlled-thousand-current-lineage',strength:50,expression:'dormant'}});
 const parents=[bio(id,origin.source.individualOriginHash),bio(person.actorId,person.originHash)].sort((a,b)=>a.id.localeCompare(b.id)),
  groupedParents=[{id,profile:cp.grouped},{id:person.actorId,profile:foundation.grouped}],
  constitutionalParents=[{id,record:origin},{id:person.actorId,record:foundation.congenitalOrigin}];
 const counts={expressed:0,dormant:0,ordinary:0},copies=[0,0,0];
 for(let i=0;i<80;i++){
  const childId='thousand_current_controlled_child_'+i,source={origin:'recorded-human-birth-v1',childId,
   parentIds:parents.map(x=>x.id),sourceHashes:parents.map(x=>x.originSourceHash),
   birthWitnessHash:H.hash({childId,day:100}),constitutionCatalogueVersion:8},
   args={seed,source,parents,groupedParents,constitutionalParents},result=H.groupedHumanBirth(args),
   locus=result.congenitalOrigin.loci[origin.latentVariant.locus],
   expression=result.congenitalPhenotype.loci.find(x=>x.templateId==='thousand-current-meridian');
  copies[locus.copies.filter(x=>x!=='ordinary').length]++;
  A.equal(expression.geneticEligibility,locus.eligibility);
  A.ok(['ordinary','dormant','expressed'].includes(expression.expression));counts[expression.expression]++;
  A.equal(result.congenitalOrigin.abilities,undefined);
  if(i===0){
   A.deepEqual(H.groupedHumanBirth(args),result);
   const forged=structuredClone(constitutionalParents);forged[1].record.incidence='forged';
   A.throws(()=>H.groupedHumanBirth({...args,constitutionalParents:forged}),/Unverified constitutional founder/);
  }
 }
 A.ok(counts.expressed>0&&counts.dormant>0&&counts.ordinary>0);A.ok(copies.every(n=>n>0));
 console.log('Prospective VIII source-derived independent adult founder and controlled biparental expression PASS '+JSON.stringify({actor:person.actorId,counts,copies}));
 // Separate actual source-derived parent in the same prospective VIII
 // registry. VII player identity hashes need not be VIII identities.
 const deep=selectFounder('deep-basin-dantian','uncommon'),dp=deep.mechanicalFoundation,did=deep.actorId;
 A.equal(dp.congenitalOrigin.latentVariant.templateId,'deep-basin-dantian');
 A.equal(P.actorProfile(candidate,did).loci.find(x=>x.templateId==='deep-basin-dantian').expression,'expressed');
 A.equal(Sea.deepBasinActor(candidate,did),true);
 const mixParents=[bio(id,origin.source.individualOriginHash),bio(did,dp.congenitalOrigin.source.individualOriginHash)].sort((a,b)=>a.id.localeCompare(b.id));
 let mixed=null,mixedCount=0;
 for(let i=0;i<80;i++){
  const childId='thousand_deep_controlled_child_'+i,source={origin:'recorded-human-birth-v1',childId,
   parentIds:mixParents.map(x=>x.id),sourceHashes:mixParents.map(x=>x.originSourceHash),
   birthWitnessHash:H.hash({childId,day:100}),constitutionCatalogueVersion:8};
  const args={seed,source,parents:mixParents,groupedParents:[{id,profile:cp.grouped},{id:did,profile:dp.grouped}],
   constitutionalParents:[{id,record:origin},{id:did,record:dp.congenitalOrigin}]};
  const result=H.groupedHumanBirth(args);
  if(T.anatomyMode(result.congenitalPhenotype)==='deep-basin-shared'){mixed??=result;mixedCount++;}
 }
 A.ok(mixed,'Two real inherited expressed loci in a controlled biological fixture');
 const mp=mixed.congenitalPhenotype,proof=n=>({gate:n,quality:'Perfect',sourceSeals:[hash(['controlled branch source',n])],baseDC:13});
 const local=(branch)=>({...d,branchDemands:[{branch,pressure:1}]});
 A.equal(T.scope(mp,local('lower'),proof),null);
 const middle=T.scope(mp,local('middle'),proof),high=T.scope(mp,local('high'),proof);
 A.equal(middle.anatomyMode,'deep-basin-shared');A.equal(high.anatomyMode,'deep-basin-shared');
 A.equal(T.scope({...mp,loci:[...mp.loci,{templateId:'glassroot-circulation',expression:'expressed'}]},local('middle'),proof),null);
 console.log('Prospective VIII actual two-locus controlled inheritance and separated upper/middle anatomy PASS '+JSON.stringify({coexpressed:mixedCount,total:80}));
}

const obs='Actual tissue-supported paired return branch, bounded local pressure, separate concurrent returns and measured local thermal support are observed.';
function witness(application,branchDemands,extra={}){
 C.event(s,'story',obs,{origin:PC.WITNESS,actorId:id,location:s.world.location,application,branchDemands,
  pressure:Math.max(...branchDemands.map(x=>x.pressure)),actualCirculationObservation:obs,actualPressureLimit:obs,
  controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true,noNewGateOrReserve:true,
  actualLocalThermalObservation:obs,actualBranchMappingObservation:obs,actualSimultaneousBranchObservation:obs,...extra});
 return {witnessIndex:s.log.length-1};
}
const lower=[{branch:'lower',pressure:2}],middle=[{branch:'middle',pressure:2}],parallel=[...lower,...middle];
function rejects(application,loads,extra={}){
 const args=witness(application,loads,extra),before=JSON.stringify(s);
 A.throws(()=>PC.work(s,args),/Bounded measured circulation|One original structural circulation/);
 A.equal(JSON.stringify(s),before);
}
rejects(T.MAP,lower);
// Original action chain copied from the already verified Deep-Basin
// native source trajectory. This candidate uses ordinary nightly intake.
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
const high=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===20)return seed;throw Error('test seed')})(),
 low=(()=>{for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===1)return seed;throw Error('test seed')})();
function fund(qi=0,sta=1){for(let i=0;i<30&&(s.player.qi<qi||s.player.stamina<sta);i++){
 const before=s.player.qi,cap=s.player.maxQi;U.sleep(s,{hours:8});A.equal(s.player.qi,Math.min(cap,before+10));
 }A.ok(s.player.qi>=qi&&s.player.stamina>=sta);}
for(const [target,points] of [['foundation',40],['awakening',72]]){
 let ready=false;
 for(let i=0;i<180;i++){fund();s.rngState=high;
  const out=D.practice(s,{system:'meridian',method:i%2?'tissue':'breath',minutes:15});
  if(out.progress===points&&Early.preparation(s,s.table.disciplineTraining.meridian,target).methods.length>=2){ready=true;break;}}
 A.equal(ready,true);s.rngState=high;
 const before=s.player.qi,rite=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
 A.equal(rite.check.success,true);A.equal(s.player.qi,before);
}
for(let i=1;i<=108;i++){
 let result;for(let tries=0;tries<100;tries++){
  const before=s.player.qi;s.rngState=high;result=D.gatePractice(s,{minutes:15});A.equal(s.player.qi,before);
  if(result.opened)break;
 }A.equal(result.opened.number,i);
}
A.equal(Early.permanent(s).earnedGates.length,108);

A.equal(s.player.meridian.stage,3);
const gates=JSON.stringify(s.player.meridian.gates),capacity=s.player.maxQi,flow=s.player.meridian.flow;
A.ok(flow>=4);A.equal(s.player.meridian.dantianSea,undefined);
fund(20,s.table.combatants.player.maxStamina);
rejects(T.PARALLEL,parallel);
rejects(T.MAP,lower,{gate:1});
function act(application,loads,roll=high){
 const args=witness(application,loads),before=s.player.qi,sta=s.player.stamina,minute=s.world.minutes;
 s.rngState=roll;const rng={rngState:roll};C.die(rng,20);
 const out=PC.work(s,args);
 A.equal(s.rngState,rng.rngState);A.equal(s.player.qi,before-out.qiSpent);
 A.equal(s.player.stamina,sta-out.staminaSpent);A.equal(s.world.minutes,minute+15);
 A.equal(s.player.maxQi,capacity);A.equal(s.player.meridian.flow,flow);
 A.equal(JSON.stringify(s.player.meridian.gates),gates);A.equal(s.player.meridian.stage,3);
 return {out,row:s.table.meridianStructuralCirculation.at(-1)};
}
const first=act(T.MAP,lower);A.equal(first.out.check.success,true);A.equal(first.out.qiSpent,3);
 A.equal(first.row.source.control.heatAfter,4);
rejects(T.PARALLEL,parallel);
const second=act(T.MAP,middle);A.equal(second.out.check.success,true);A.equal(second.row.source.control.heatAfter,8);
const simultaneous=act(T.PARALLEL,parallel);A.equal(simultaneous.out.check.success,true);
A.equal(simultaneous.out.qiSpent,6);A.equal(simultaneous.out.staminaSpent,2);
A.deepEqual(simultaneous.row.source.control.mappingSeals,[first.row.seal,second.row.seal]);
A.equal(simultaneous.row.source.control.aggregatePressure,4);A.equal(simultaneous.row.source.control.heatAfter,18);
rejects(T.PARALLEL,parallel);
const original=JSON.parse(JSON.stringify(s));A.equal(PC.verify(original).length,3);
for(const field of ['heatAdded','mappingSeals','thermalLimit']){
 const forged=structuredClone(original),row=forged.table.meridianStructuralCirculation.at(-1);
 row.source.control[field]=field==='mappingSeals'?[]:0;row.seal=hash(row.source);
 A.throws(()=>PC.verify(forged),/anatomy or resource proof differs/);
}
const beforeNight=s.player.qi;U.sleep(s,{hours:8});A.equal(s.player.qi,Math.min(capacity,beforeNight+10));
A.ok(T.heatAt(PC.verify(s),phen.seal,s.world.minutes)<=2);
// Controlled condition countertest only: don't claim this stamina loss
// as a natural action. Both original body views agree, no time or dice.
const ready=s.player.stamina,body=s.table.combatants.player;
A.ok(body.maxStamina>=8);s.player.stamina=body.stamina=3;
rejects(T.PARALLEL,parallel,{thermalLimit:18,maxStamina:3});
s.player.stamina=s.table.combatants.player.stamina=ready;
A.equal(PC.verify(s).length,3);
// Actual paid original Qi Strike demonstration after earning parallel
// preparation. No live combat modifier or authored damage is changed.
const Qi=require('../rules/meridian-qi-strike');
C.event(s,'story',obs,{origin:Qi.WITNESS,actorId:id,location:s.world.location,techniqueId:'qi_strike',gate:1,
 noLivingTargetOrDamage:true,noSustainedReinforcementOrSecondTechnique:true,actualUnassistedOrConsentedInstruction:true,
 controlledReturn:true,actualControlledContactObservation:obs,actualReinforcementObservation:obs,actualPressureLimit:obs,
 useThousandCurrentPreparation:true});
const priorQi=s.player.qi,priorSta=s.player.stamina,priorMinute=s.world.minutes,base=Math.floor((s.player.attributes.wis-10)/2)+2*s.player.skills.cultivation.rank;
s.rngState=high;
const learned=Qi.learn(s,{route:'capability',witnessIndex:s.log.length-1}),lesson=s.table.meridianQiStrikeStudy.candidateAttempts.at(-1);
A.equal(learned.learned,true);A.equal(learned.check.modifier,base+2);A.equal(lesson.source.constitutionalPreparation.parallelSeal,simultaneous.row.seal);
A.equal(s.player.qi,priorQi-3);A.equal(s.player.stamina,priorSta-1);A.equal(s.world.minutes,priorMinute+15);
A.equal(Qi.attackProfile(s,'qi_strike').modifier,base);A.equal(Qi.attackProfile(s,'qi_strike').damage,8);
const badLesson=structuredClone(s),badRow=badLesson.table.meridianQiStrikeStudy.candidateAttempts.at(-1);
badRow.source.constitutionalPreparation.learningBonus=3;badRow.seal=hash(badRow.source);
A.throws(()=>Qi.candidateLearned(badLesson),/constitutional preparation altered/);
// Actual original contact owner on a controlled battlefield, not a
// naturally generated or fully committed encounter.
{
 const M=require('../rules/meridian-thousand-current-combat'),Q=require('../rules/typed-quantity'),
  Super=require('../rules/tactical-supernatural'),Combat=require('../rules/combat');
 const c=structuredClone(s),elapsed=Q.make('elapsed',0n),started=c.world.minutes,actorBody=c.table.combatants.player;
 c.battle={mode:'tactical-v2',enemyId:'beast:demo',beastId:'demo',round:1,tacticalOpening:{source:{started}}};
 c.battle.tacticalActions={initial:{thousandCurrentBody:M.snapshot(c),bodies:{player:{status:'ok',wounds:[0,0,0],stamina:actorBody.stamina}}},rows:[]};
 c.beasts.demo={species:'unmanifested_fixture'};
 c.table.combatants['beast:demo']=Combat.makeCombatant({name:'Controlled local target',toughness:5,defense:12,stamina:6,sapience:1});
 const d={verifiedTechniqueId:'qi_strike',elapsed,currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,
  clearSupportedLocalTechniqueLine:true,noInventedLongRangeOrDamageConversion:true,
  thousandCurrentRouting:{supportBranch:'middle',actualParallelDeliveryObservation:obs,noSecondContactOrTechnique:true}};
 const before=c.player.qi,sta=actorBody.stamina;c.rngState=high;
 const hit=Super.resolve(c,{position:{elapsed},intent:'qi_strike',d,index:1,extent:1250n,separation:2000n,gap:750n,
  physical:{modelledBaseline:{speed:Q.make('speed',1500n),acceleration:Q.make('acceleration',500n)}},
  p:actorBody,b:c.table.combatants['beast:demo'],ba:{reach:500n,steps:1,work:Q.make('impact-work',1000n),transmitted:Q.make('impact-work',1000n)},decision:{plan:'hold',nonlethal:true}});
 A.equal(hit.learnedTechnique.hit,true);A.equal(hit.learnedTechnique.resourceSpent,5);
 A.equal(c.player.qi,before-5);A.equal(c.player.stamina,sta-2);A.equal(hit.playerCost,2);A.equal(hit.learnedTechnique.originalAuthoredDamage,8);
 A.equal(hit.thousandCurrentRouting.source.heatAdded,4);A.equal(hit.position.elapsed.value,'4000000');
 const row={source:{intent:'qi_strike',witness:{details:d},result:hit}};row.seal=hash(row.source);
 c.battle.tacticalActions.rows.push(row);
 const archived={started,finished:started,battle:c.battle};
 A.equal(M.verifyArchived(c,archived,row,0,[],before).extraQi,2);
 const forged=structuredClone(row);forged.source.result.thousandCurrentRouting.source.modifierDelta=3;
 forged.source.result.thousandCurrentRouting.seal=hash(forged.source.result.thousandCurrentRouting.source);forged.seal=hash(forged.source);
 A.throws(()=>M.verifyArchived(c,archived,forged,0,[],before),/modifier or thermal/);
 console.log('Prospective VIII actual learned player one-contact routing and archive countertest PASS');
}
 // Full original request/closure using the actual source-born practitioner.
 // The test controls placement in the forest, assessment of the generated
 // animal, and RNG branch selection; no forged original encounter geometry,
 // cultivation, lesson, or constitutional source.
 {
 const M=require('../rules/meridian-thousand-current-combat'),Q=require('../rules/typed-quantity'),
  Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),
  Request=require('../rules/tactical-request'),Agency=require('../rules/combat-agency'),
  World=require('../rules/world'),distance=n=>Q.make('distance',String(n));
 let candidate=null;
 for(let i=1;i<=240;i++){
  const x=structuredClone(s),old=x.world.minutes;
  x.world.location='forest';x.flags.visited.forest=true;
  E.advance(x,i%60);x.rngState=(912433101+i*7919)>>>0;
  A.equal(E.exploreIsolatedCandidate(x).ok,true);
  if(x.encounter.patientOnly||x.encounter.distanceMetres!==2)continue;
  World.finalizeTime(x,old);U.sync(x,{source:'legacy'});
  const wild=x.beasts[x.encounter.beastId];wild.sapience=1;
  wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,sapience:1,worldMinute:x.world.minutes,
   source:'The actual locally encountered animal has an observed durable body and cautious independent response.',
   stats:{toughness:12,defense:12,stamina:20,vigor:2,will:2,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[8,4,2]},
   behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,
    source:'The individually cautious animal may hold or withdraw from the witnessed local contact.'},used:false};
  const view=require('../rules/physical-capability').readPlayer(x);
  A.deepEqual(view.unresolvedCompatibility,[]);
  A.equal(view.constitutionalPhysicalCompatibility.phenotypeSeal,phen.seal);
  // At 108 Gates the ordinary single-source advanced reference supersedes
  // the earlier First-Gate envelope. Check both without granting an
  // extra constitutional multiplier or modifying either original owner.
  const owned=Early.permanent(x),Physical=require('../rules/physical-capability');
  A.deepEqual(view.earlyOverlapEnvelopePermille,Physical.envelope([owned.relativePermille]));
  A.deepEqual(view.advancedReference,owned.candidateIntrinsicReference);
  A.deepEqual(view.supportedIntrinsicRelative,owned.candidateIntrinsicReference.relativePermille);
  A.deepEqual(view.modelledIntrinsic,Physical.scaleIntrinsic(view.modelledBaseline,owned.candidateIntrinsicReference));
  A.equal(view.operationalCapabilities,null);
  const probe=structuredClone(x);require('../rules/combat-provenance').begin(probe,{beastId:wild.id});
  if(Agency.choose(probe).plan!=='hold')continue;
  probe.battle.round++;
  if(!['hold','retreat'].includes(Agency.choose(probe).plan))continue;
  candidate=x;break;
 }
 A.ok(candidate,'Actual generated reachable cautious encounter and nonpursuit');
 const mundane={force:Q.make('force','100'),loadedStroke:distance(20),reachBeyondSurface:distance(500),transferPermille:500,
  individualActionCalibration:obs,contactSurfaceObservation:obs,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
  targetTissue:{contactRegion:obs,localCalibration:obs,lightWoundReference:Q.make('impact-work','20000')}};
 for(const hit of [true,false]){
  const x=structuredClone(candidate);
  // Select actual d20 seed, do not substitute a result.
  if(hit){for(let seed=1;seed<100000;seed++)if(C.die({rngState:seed},20)===10){x.rngState=seed;break;}}
  else x.rngState=low;
  const opening={requestId:'p7-thousand-open-'+hit,operation:'begin-wild',expectedRevision:Request.revision(x),args:{beastId:x.encounter.beastId}};
  Request.run(x,opening);
  const started=x.world.minutes,qi=x.player.qi,sta=x.player.stamina,
   heatBefore=T.heatAt(PC.verify(x),phen.seal,started),openingView=Encounter.sceneStatus(x).tactical,
   exit=Q.add(openingView.separation,distance(1000));
  function action(intent){
   const v=Encounter.sceneStatus(x).tactical,o=x.battle.tacticalOpening.source;
   const d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:x.world.location,
    openingSeal:x.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(x),
    currentBodyAndLaneObservation:obs,exitBoundaryObservation:obs,restToRestClearLongitudinalLanes:true,
    supportForBoundedLocalContactWithoutCentreImpulse:true,playerForwardExtent:distance(500),beastForwardExtent:distance(750),
    disengagementSeparation:exit,beastAction:mundane,
    ...(intent==='qi_strike'?{noUnverifiedActivePowerOrArmour:true,verifiedTechniqueId:'qi_strike',
      currentLearnedTechniqueLineObservation:obs,actualLocalTargetAndResistanceObservation:obs,clearSupportedLocalTechniqueLine:true,
      noInventedLongRangeOrDamageConversion:true,thousandCurrentRouting:{supportBranch:'middle',actualParallelDeliveryObservation:obs,noSecondContactOrTechnique:true}}:
      {noArmourWardWeaponOrActivePower:true,playerAction:mundane})};
   if(x.table.combatants[x.battle.enemyId].wounds.some(n=>n>0))d.currentInjuredFunction={
    playerFunctionalObservation:obs,beastFunctionalObservation:obs,currentLocalMotionAndContactSupported:true,noHealingOrRestoredFunctionAssumed:true};
   C.event(x,'story',obs,d);return {intent,witnessIndex:x.log.length-1};
  }
  const args=action('qi_strike'),req={requestId:'p7-thousand-strike-'+hit,operation:'exchange',expectedRevision:Request.revision(x),args};
  const stale=structuredClone(x);stale.table.meridianStructuralCirculation[0].source.control.heatAdded++;
  A.notEqual(Request.revision(stale),req.expectedRevision);
  const bad=structuredClone(x);bad.log[args.witnessIndex].details.thousandCurrentRouting.supportBranch='high';
  const frozenBad=JSON.stringify(bad);A.throws(()=>Encounter.exchange(bad,args),/concurrent control/);A.equal(JSON.stringify(bad),frozenBad);
  const out=Request.run(x,req),r=x.battle.tacticalActions.rows[0].source.result;
  A.equal(r.learnedTechnique.hit,hit);A.equal(r.learnedTechnique.resourceSpent,5);A.equal(r.thousandCurrentRouting.source.heatBefore,heatBefore);
  A.equal(r.thousandCurrentRouting.source.heatAfter,heatBefore+4);
  A.equal(x.player.qi,qi-5);A.equal(x.player.stamina,sta-2);A.equal(x.world.minutes,started);
  A.equal(r.position.elapsed.value,'4000000');
  const frozen=JSON.stringify(x);A.deepEqual(Request.run(x,req),out);A.equal(JSON.stringify(x),frozen);
  const leave=action('withdraw'),closed=Request.run(x,{requestId:'p7-thousand-leave-'+hit,operation:'exchange',expectedRevision:Request.revision(x),args:leave});
  A.equal(closed.ended,true);A.equal(x.battle,null);A.equal(Actions.clockCarry(x).value,'8000000');
  A.equal(x.player.qi,qi-5);A.equal(x.world.minutes,started);
  const episodes=M.episodes(x.table.tacticalEncounterHistory,x.world.minutes);A.equal(episodes.length,1);
  A.equal(T.heatAt(PC.verify(x),phen.seal,x.world.minutes,episodes),heatBefore+4);
  const frozenClosed=JSON.stringify(x);A.deepEqual(Request.run(x,req),out);A.equal(JSON.stringify(x),frozenClosed);
  const forged=structuredClone(x),archive=forged.table.tacticalEncounterHistory.at(-1),row=archive.source.battle.tacticalActions.rows[0];
  row.source.result.thousandCurrentRouting.source.modifierDelta++;
  row.source.result.thousandCurrentRouting.seal=hash(row.source.result.thousandCurrentRouting.source);row.seal=hash(row.source);archive.seal=hash(archive.source);
  A.throws(()=>Actions.clockCarry(forged),/Unverified|differs/);
  // The next actual exercise pays its own Qi and inherits the closed
  // encounter's accumulated heat, without a second battle clock.
  C.event(x,'story',obs,{origin:PC.WITNESS,actorId:id,location:x.world.location,application:T.MAP,branchDemands:[{branch:'high',pressure:1}],pressure:1,
   actualCirculationObservation:obs,actualPressureLimit:obs,controlledReturnObservation:obs,controlledReturn:true,noExternalEffect:true,noNewGateOrReserve:true,
   actualLocalThermalObservation:obs,actualBranchMappingObservation:obs,actualSimultaneousBranchObservation:obs});
  x.rngState=high;const practice=PC.work(x,{witnessIndex:x.log.length-1}),receipt=x.table.meridianStructuralCirculation.at(-1);
  A.equal(practice.check.success,true);A.equal(practice.qiSpent,2);A.equal(receipt.source.control.heatBefore,heatBefore+4);A.equal(receipt.source.control.heatAfter,heatBefore+5);
  A.equal(PC.verify(x).length,4);A.equal(Actions.clockCarry(x).value,'8000000');
  A.equal(x.player.qi,qi-7);A.equal(x.world.minutes,started+15);
  console.log('Prospective VIII actual player tactical request, closure and subsequent structural circulation PASS '+JSON.stringify({hit,qiSpent:5,staminaSpent:2,combatHeat:heatBefore+4,practiceHeat:heatBefore+5,elapsed:'8000000'}));
 }
 }
s.player.attributes.wis=20;
const fail=act(T.PARALLEL,parallel,low);A.equal(fail.out.check.degree,'severe failure');
A.equal(fail.row.source.control.heatAdded,10);A.equal(PC.verify(s).length,4);
A.equal(s.player.meridian.dantianSea,undefined);A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('Prospective source-born Thousand-Current actual 108 Gates, separate maps, concurrent original return, aggregate resources, heat refusal/cooling, severe failure, tamper replay PASS');
