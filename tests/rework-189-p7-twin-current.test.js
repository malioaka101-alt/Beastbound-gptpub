'use strict';
// Prospective XII only. Founder selected by immutable SHA256 draw before
// training, with controlled mundane competence and fixture RNG.
const A=require('node:assert/strict'),Fs=require('node:fs'),Module=require('node:module'),Crypto=require('node:crypto');
const op=require.resolve('../rules/congenital-origins'),src=Fs.readFileSync(op,'utf8'),anchor='const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8]);';
A.equal(src.split(anchor).length,2);
const m=new Module(op,module);m.filename=op;m.paths=module.paths;require.cache[op]=m;
m._compile(src.replace(anchor,'const CATALOGUE_VERSIONS=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12]);'),op);m.loaded=true;
const N=require('../scripts/new-campaign'),P=require('../rules/congenital-phenotype'),D=require('../rules/disciplines'),
 C=require('../rules/core'),U=require('../rules/unified'),Early=require('../rules/meridian-early-capability'),R=require('../rules/tactical-meridian-reinforcement'),
 Twin=require('../rules/twin-current-maintenance'),Q=require('../rules/typed-quantity'),E=require('../engine'),Sustain=require('../rules/meridian-sustained-reinforcement');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),q=(k,n)=>Q.make(k,String(n));
const opts={seed:912433101,slug:'p7_twin_current_920768',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:12};
const s=N.createIsolatedCandidate(opts).state,phen=P.playerProfile(s),phrase='Actual distinct conscious regulation of a real maintained lower-gate pressure loop and a separate bounded primary bodily response, with a safe voluntary return.';
A.equal(s.player.capabilityProfile.congenitalOrigin.incidence,'singular');A.equal(s.player.capabilityProfile.congenitalOrigin.latentVariant.templateId,'twin-current-identity');A.ok(Twin.eligible(phen));A.equal(s.player.meridian.stage,0);
A.equal(P.rulesFor(11)['twin-current-identity'],undefined);A.equal(P.rulesFor(12)['mirror-thread-anatomy'],P.rulesFor(11)['mirror-thread-anatomy']);
const held={origin:R.ORIGIN,techniqueId:R.ID,magnitude:1,qiSpent:3,gateSourceHash:'a'.repeat(64),learnedAtMinute:0,startedAt:q('elapsed',4000000),keptUntil:q('elapsed',4000000),maintainedActions:0,noWardOrExtraAttack:true,noAutomaticJoulesOrImmunity:true};
const witness=(state=held)=>({elapsed:state.keptUntil,twinCurrent:{heldTechniqueId:state.techniqueId,heldSourceHash:state.gateSourceHash,actualDistinctControlObservation:phrase,actualCoordinationLoadObservation:phrase,noSecondPhysicalAction:true}});
const body={status:'ok',stamina:8,wounds:[0,0,0]};
A.throws(()=>Twin.plan(phen,null,witness(),'strike',body),/continuous learned/);
A.throws(()=>Twin.plan(null,held,witness(),'strike',body),/continuous learned/);
A.throws(()=>Twin.plan(phen,held,witness(),'cast_spark',body),/continuous learned/);
A.throws(()=>Twin.plan(phen,held,witness(),'strike',{...body,stamina:2}),/shared actual Stamina/);
A.throws(()=>Twin.plan(phen,held,{...witness(),localQiAmplification:{}},'strike',body),/distinct supported/);
const plan=Twin.plan(phen,held,witness(),'strike',body);
A.equal(plan.upkeep+plan.coordination,2);A.equal(Twin.prevented(plan,3),1);
A.equal(Twin.finish(plan,1,{...body,stamina:5},q('elapsed',8000000)).afterState.maintainedActions,1);
A.equal(Twin.finish(plan,3,{...body,stamina:5,wounds:[1,0,0]},q('elapsed',8000000)).afterState,null);
A.equal(Twin.finish(plan,0,{...body,stamina:0},q('elapsed',8000000)).afterState,null);
A.throws(()=>Twin.finish(plan,0,body,q('elapsed',12000000)),/one original interval/);
// Actual native cultivation and learned defense, not the synthetic
// local proof above. One chosen test founder, no production reroll.
s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
let high;for(let i=1;i<1000000;i++)if(C.die({rngState:i},20)===20){high=i;break;}A.ok(high);
function rest(qi=0,stamina=4){for(let i=0;i<12&&(s.player.qi<qi||s.player.stamina<stamina);i++)U.sleep(s,{hours:8});A.ok(s.player.qi>=qi&&s.player.stamina>=stamina);}
for(const target of ['foundation','awakening']){
 for(let i=0;i<180;i++){rest(0,2);s.rngState=high;D.practice(s,{system:'meridian',method:i%2?'tissue':'breath',minutes:15});if(Early.preparation(s,s.table.disciplineTraining.meridian,target).ready)break;}
 A.ok(Early.preparation(s,s.table.disciplineTraining.meridian,target).ready);s.rngState=high;
 A.equal(D.breakthrough(s,{system:'meridian'}).check.success,true);
}
for(let gate=1;gate<=36;gate++){
 let opened=false;
 for(let i=0;i<85&&!opened;i++){s.rngState=high;const out=D.gatePractice(s,{minutes:15});opened=!!out.opened;}
 A.ok(opened);A.equal(Early.permanent(s).earnedGates.length,gate);
}
rest(6,8);C.event(s,'story',phrase,{origin:Sustain.WITNESS,actorId:phen.source.actorId,location:s.world.location,techniqueId:Sustain.ID,originalGateStart:1,originalGateEnd:36,observedIndividualRoute:phrase,actualBodyPressureTolerance:phrase,actualSafetyAndReversibleFailurePlan:phrase,actualUnassistedOrConsentedInstruction:true,noGuaranteedSuccessOrInstantCirculation:true});
s.rngState=high;A.equal(Sustain.practice(s,{witnessIndex:s.log.length-1,minutes:15}).learned,true);
rest(6,10);
const Places=require('../world/lived-places'),World=require('../rules/world'),Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),Agency=require('../rules/combat-agency'),Provenance=require('../rules/combat-provenance'),Request=require('../rules/tactical-request');
let field=null;
for(let seed=1;seed<=256&&!field;seed++){
 const z=structuredClone(s);z.rngState=(seed*2654435761)>>>0;
 if(seed%17)require('../rules/time-passage').wait(z,{minutes:seed%17});
 A.equal(Places.travel(z,{destinationId:'forest',minutes:75,journey:phrase,uncontested:true}).arrived,true);
 const old=z.world.minutes;if(!E.exploreIsolatedCandidate(z).ok)continue;World.finalizeTime(z,old);U.sync(z,{source:'legacy'});
 if(z.encounter.distanceMetres!==2||E.SPECIES[z.beasts[z.encounter.beastId].species].intelligence==='sapient')continue;
 const animal=z.beasts[z.encounter.beastId],id=animal.id;animal.sapience=1;
 animal.combatAssessment={beastId:id,species:animal.species,evolutionStage:animal.evolutionStage,sapience:1,worldMinute:z.world.minutes,source:phrase,
 stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,attack:2,damage:4,boxes:[3,2,1]},
 behavior:{style:'cautious',nonlethal:true,canCommunicate:false,withdrawalDC:12,parleyDC:20,source:phrase},used:false};
 if(z.player.stamina<8||z.player.qi<3)continue;
 Provenance.begin(z,{beastId:id});if(Agency.choose(z).plan==='hold')field=z;
}
A.ok(field,'Actual local source-generated noncolliding encounter');
const contact={force:q('force',100),loadedStroke:q('distance',20),reachBeyondSurface:q('distance',500),transferPermille:500,individualActionCalibration:phrase,contactSurfaceObservation:phrase,noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:{contactRegion:phrase,localCalibration:phrase,lightWoundReference:q('impact-work',20000)}};
function action(t,intent,parallel=false){
 const v=Encounter.sceneStatus(t).tactical,o=t.battle.tacticalOpening.source,h=t.table.combatants.player.candidateMeridianReinforcement;
 const d={origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:t.world.location,openingSeal:t.battle.tacticalOpening.seal,index:v.actionPosition.steps+1,elapsed:v.elapsed,separation:v.separation,conditionSeal:Actions.witnessCondition(t),currentBodyAndLaneObservation:phrase,exitBoundaryObservation:phrase,restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,playerForwardExtent:q('distance',750),beastForwardExtent:q('distance',750),disengagementSeparation:q('distance',3000),beastAction:contact,
 ...(intent.startsWith('reinforce_')?{noUnverifiedActivePowerOrArmour:true,verifiedTechniqueId:Sustain.ID,currentLearnedTechniqueLineObservation:phrase,actualLocalTargetAndResistanceObservation:phrase,currentPressureAndBodyToleranceObservation:phrase,noInventedLongRangeOrDamageConversion:true}:{playerAction:contact,...(parallel?{noUnverifiedActivePowerOrArmour:true,twinCurrent:witness(h).twinCurrent}:{noArmourWardWeaponOrActivePower:true})})};
 C.event(t,'story',phrase,d);return {intent,witnessIndex:t.log.length-1};
}
const qi=field.player.qi,mana=field.player.mana,initial=field.player.stamina;
A.equal(Encounter.exchange(field,action(field,'reinforce_activate')).observedMeridianSustainedDefense.stillConcentrating,true);
A.equal(field.player.qi,qi-3);A.equal(field.player.stamina,initial-1);
const ordinary=structuredClone(field),plain=action(ordinary,'strike'),frozen=JSON.stringify(ordinary);A.throws(()=>Encounter.exchange(ordinary,plain),/requires genuine next action upkeep/);A.equal(JSON.stringify(ordinary),frozen);
const args=action(field,'strike',true),request={requestId:'p7-twin-current-contact-001',expectedRevision:Request.revision(field),operation:'exchange',args};
const out=Request.run(field,request),saved=JSON.stringify(field),receipt=field.battle.tacticalActions.rows.at(-1).source.result;
A.equal(out.observedConcurrentMaintenance.additionalStaminaSpent,2);A.equal(receipt.playerCost,3);A.equal(field.player.qi,qi-3);A.equal(field.player.mana,mana);
A.equal(receipt.position.elapsed.value,'8000000');A.equal(receipt.twinCurrent.noExtraActionOrReserve,true);A.equal(field.player.stamina,field.table.combatants.player.stamina);
A.deepEqual(Request.run(field,request),out);A.equal(JSON.stringify(field),saved);
A.equal(Encounter.sceneStatus(JSON.parse(saved)).tactical.elapsed.value,'8000000');
const corrupt=structuredClone(field),row=corrupt.battle.tacticalActions.rows.at(-1);row.source.result.twinCurrent.coordination=0;row.seal=hash(row.source);
A.throws(()=>Encounter.sceneStatus(corrupt),/Unverified tactical action result/);
if(field.table.combatants.player.candidateMeridianReinforcement)A.equal(Encounter.exchange(field,action(field,'reinforce_release')).observedMeridianSustainedDefense.stillConcentrating,false);
console.log('P7 prospective Twin-Current native source-born Gates, learned defense and actual shared tactical action PASS');
