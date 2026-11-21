'use strict';
// Exact owner-bound genotype + fixed phenotype; isolated candidate effects
// only. Not a completed live battle, training rite or physical projection.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),G=require('../rules/grouped-potential'),
 C=require('../rules/congenital-origins'),P=require('../rules/congenital-phenotype'),Q=require('../rules/typed-quantity'),
 N=require('../scripts/new-campaign'),Character=require('../rules/character'),E=require('../engine');
function make(i){
 const identity={seed:189,actorId:'fixture:congenital:'+i,originHash:Crypto.createHash('sha256').update('origin:'+i).digest('hex')};
 const grouped=G.founder(identity),origin=C.founder(identity,grouped);
 return P.founder(identity,grouped,origin);
}
const iron=make(401),dormantIron=make(106),facet=make(11225),dormantFacet=make(4552),silent=make(16391),ordinary=make(0);
for(const [p,id,expression] of [[iron,'iron-reed-tendons','expressed'],[dormantIron,'iron-reed-tendons','dormant'],
 [facet,'facet-sight-membrane','expressed'],[dormantFacet,'facet-sight-membrane','dormant'],[silent,'silent-furnace-physique','expressed']]){
 A.equal(p.loci.find(x=>x.templateId===id).expression,expression);
 A.equal(Object.hasOwn(p,'techniques'),false);A.equal(Object.hasOwn(p,'rank'),false);
}
A.deepEqual(make(401),iron);
const work=Q.make('impact-work',1000000n),supportWork=Q.make('impact-work',200000n);
const impact={work,supportWork,loading:'aligned-tension'};
let r=P.tendonCapture(iron,impact);
A.equal(r.absorbed.value,'200000');A.equal(r.residual.value,'800000');
A.equal(Q.add(r.absorbed,r.residual).value,work.value);
A.equal(P.tendonCapture(iron,{...impact,loading:'cut'}).absorbed.value,'0');
A.equal(P.tendonCapture(iron,{...impact,loading:'crushing'}).absorbed.value,'0');
A.equal(P.tendonCapture(iron,{...impact,tissue:500,alignment:500}).absorbed.value,'87500');
A.equal(P.tendonCapture(dormantIron,impact).absorbed.value,'0');
A.equal(P.tendonCapture(ordinary,impact).residual.value,'1000000');
A.throws(()=>P.tendonCapture(iron,{...impact,work:Q.make('force',1n)}),/Incompatible physical input/);
const sig={distance:Q.make('distance',2500n),signal:500,interference:100,occluded:false};
A.equal(P.manaBoundary(facet,sig).detected,true);
A.equal(P.manaBoundary(dormantFacet,sig).detected,false);
A.equal(P.manaBoundary(facet,{...sig,occluded:true}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,distance:Q.make('distance',3001n)}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,interference:500}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,signal:1000,interference:700}).overload,true);
A.equal(P.manaBoundary(facet,{...sig,tissue:0}).detected,false);
for(const k of ['ordinary-external-qi','ordinary-external-mana']){
 A.equal(P.externalConduit(silent,k).allowed,false);A.equal(P.externalConduit(ordinary,k).allowed,true);
}
A.throws(()=>P.externalConduit(silent,'all-magic'),/Specific ordinary external conduit/);
const force={baseline:Q.make('force',400n)};
A.equal(P.metabolicForce(silent,force).force.value,'800');
A.equal(P.metabolicForce(silent,{...force,nutrition:500,tissue:500,thermalHeadroom:500}).force.value,'450');
A.equal(P.metabolicForce(silent,{...force,nutrition:0}).force.value,'400');
A.equal(P.metabolicForce(ordinary,force).extra.value,'0');
A.throws(()=>P.metabolicForce(silent,{...force,nutrition:1001}),/Invalid nutrition/);
// Fixed independent golden founding identity; never select a player's actual
// origin by searching seeds or permit a request to change their identity.
const options={seed:912433101,slug:'rework_silent_8175',mode:'guided',homeRegion:'morrowfen_basin',age:10};
const s=N.createIsolatedCandidate(options).state,old=N.create(options).state;
const p=Character.candidatePhenotype(s);
A.equal(p.loci.find(l=>l.templateId==='silent-furnace-physique').expression,'expressed');
A.equal(s.player.capabilityProfile.congenitalOrigin.incidence,'singular');
A.deepEqual(s.player.attributes,old.player.attributes);
A.equal(s.rngState,old.rngState);A.equal(s.world.minutes,old.world.minutes);
A.equal(Object.hasOwn(Character.publicStatus(s),'congenitalPhenotype'),false);
const before=JSON.stringify(s);
A.throws(()=>require('../rules/arcane-spark').attackProfile(s,'arcane_spark'),/lacks the ordinary external Mana conduit/);
A.throws(()=>require('../rules/meridian-qi-strike').attackProfile(s,'meridian_qi_strike'),/lacks the ordinary external Qi conduit/);
A.equal(JSON.stringify(s),before);
const changed=structuredClone(s);changed.player.capabilityProfile.congenitalPhenotype.loci.find(l=>l.templateId==='silent-furnace-physique').expression='dormant';
A.throws(()=>Character.candidatePhenotype(changed),/phenotype is not verified/);
A.equal(Object.hasOwn(old.player.capabilityProfile,'congenitalPhenotype'),false);
const Capability=require('../rules/congenital-capability'),Physical=require('../rules/physical-capability');
const original=JSON.stringify(s),silentProjection=Capability.readPlayer(s);
A.equal(JSON.stringify(s),original);
A.deepEqual(silentProjection.expressedTemplates,['silent-furnace-physique']);
A.deepEqual(silentProjection.conduits,{qi:false,mana:false});
A.equal(silentProjection.channels.metabolic.actualForce,null);
A.equal(silentProjection.channels.metabolic.sustainedWork,null);
const m=silentProjection.channels.metabolic;
A.equal(Q.validate(m.idealUnrefinedForceCeiling),2n*Q.validate(m.unrefinedReference));
A.deepEqual(Physical.readPlayer(s).congenital,silentProjection);
A.equal(Physical.readPlayer(s).operationalCapabilities,null);
A.equal(Physical.readPlayer(s).modelledIntrinsic,null);
const tired=structuredClone(s);tired.player.stamina=tired.table.combatants.player.stamina=0;
const depleted=Capability.readPlayer(tired);
A.deepEqual(depleted.channels,silentProjection.channels);
A.equal(depleted.knownCondition.stamina,0);
A.equal(depleted.channels.metabolic.actualForce,null);
A.throws(()=>Capability.readPlayer(changed),/phenotype is not verified/);
// Fixed independently calculated source fixtures. These are isolated test
// identities, not rerolls or constitution choices for existing campaigns.
for(const [slug,template,expressed,channel] of [
 ['rework_constitution_389','iron-reed-tendons',true,'tendon'],
 ['rework_constitution_1525','iron-reed-tendons',false,'tendon'],
 ['rework_constitution_5403','facet-sight-membrane',true,'manaBoundary'],
 ['rework_constitution_16590','facet-sight-membrane',false,'manaBoundary']]){
 const actor=N.createIsolatedCandidate({...options,slug}).state;
 const current=Character.candidatePhenotype(actor),before=JSON.stringify(actor);
 A.equal(current.loci.find(x=>x.templateId===template).expression,expressed?'expressed':'dormant');
 const projection=Physical.readPlayer(actor);
 A.equal(JSON.stringify(actor),before);
 A.equal(Object.hasOwn(projection.congenital.channels,channel),expressed);
 A.deepEqual(projection.congenital.conduits,{qi:true,mana:true});
 A.equal(projection.operationalCapabilities,null);
 if(expressed&&channel==='tendon'){
  const c=projection.congenital.channels.tendon;
  A.equal(c.idealCapturePermille,350);A.equal(c.actualCapture,null);A.equal(c.supportedWorkCap,null);
 }
 if(expressed&&channel==='manaBoundary'){
  const c=projection.congenital.channels.manaBoundary;
  A.equal(c.idealRangeLimit.value,'3000');A.equal(c.actualDetection,null);
 }
 A.equal(Object.hasOwn(Character.publicStatus(actor),'congenital'),false);
}
// Genuine isolated meals consume actual owned stock and time. No assumed
// complete nutrition, thermal budget, force grant, or free reserve recovery.
const Meal=require('../rules/candidate-meal-support');
const fed=structuredClone(s),emptyFood=structuredClone(s);
delete emptyFood.player.inventory.clean_rations;
const absent=JSON.stringify(emptyFood);
A.throws(()=>Meal.eat(emptyFood),/Insufficient genuinely owned clean_rations/);
A.equal(JSON.stringify(emptyFood),absent);
A.equal(Meal.read(fed).recentMealSupportPermille,null);
A.equal(fed.player.inventory.clean_rations>0,true);
const stock=fed.player.inventory.clean_rations,minute=fed.world.minutes,
 reserves=[fed.player.stamina,fed.player.qi,fed.player.mana],
 wounds=[...fed.table.combatants.player.wounds],rng=fed.rngState;
const meal=Meal.eat(fed);
A.equal(fed.player.inventory.clean_rations??0,stock-1);
A.equal(fed.world.minutes,minute+15);
A.equal(fed.rngState,rng);
A.deepEqual([fed.player.stamina,fed.player.qi,fed.player.mana],reserves);
A.deepEqual(fed.table.combatants.player.wounds,wounds);
A.equal(meal.mealSupport.recentMealSupportPermille,1000);
A.equal(meal.mealSupport.nutrition,null);
const supported=Physical.readPlayer(fed).congenital.channels.metabolic;
A.deepEqual(supported.recentConsumedFoodSupport,meal.mealSupport);
A.equal(supported.actualForce,null);
const justFed=JSON.stringify(fed);
A.throws(()=>Meal.eat(fed),/Recent meal already/);
A.equal(JSON.stringify(fed),justFed);
const oldMinute=fed.world.minutes;
E.advance(fed,180);require('../rules/world').finalizeTime(fed,oldMinute);
A.equal(Meal.read(fed).recentMealSupportPermille,500);
const moreTime=fed.world.minutes;
E.advance(fed,180);require('../rules/world').finalizeTime(fed,moreTime);
A.equal(Meal.read(fed).recentMealSupportPermille,0);
const corruptedMeal=structuredClone(fed);corruptedMeal.table.candidateMeals[0].source.after++;
A.throws(()=>Meal.read(corruptedMeal),/Unverified original ration consumption/);
A.throws(()=>Meal.eat(old),/Isolated candidate meal owner/);
// Isolated GM-authored, measured apparatus scene fixture, not an
// invented world facility or caller-selected combat output.
const Work=require('../rules/candidate-metabolic-work'),Core=require('../rules/core');
const worker=N.createIsolatedCandidate({...options,age:18,startLocation:'crossing'}).state;
function witnessed(actor,id){
 Core.event(actor,'story','The examiner has measured the supported resistive stroke and the healthy unrefined worker at this apparatus.',{
  origin:Work.SOURCE,actorId:actor.player.capabilityProfile.grouped.source.actorId,
  location:actor.world.location,strokeId:id,measuredUnrefinedForce:Q.make('force',400n),
  resistance:Q.make('force',600n),distance:Q.make('distance',100n),
  actualUnrefinedAndSupported:true,actualLocalTissueFit:true,actualNutritionSupportsExtraWork:true,
  actualThermalSupport:true,unopposedControlledStroke:true});
 return actor.log.length-1;
}
let wi=witnessed(worker,'stroke_no_meal'),unchanged=JSON.stringify(worker);
A.throws(()=>Work.stroke(worker,{witnessIndex:wi}),/allocation or thermal headroom insufficient/);
A.equal(JSON.stringify(worker),unchanged);
Meal.eat(worker);
A.equal(Work.read(worker).availableExtraAllotment.value,'120000');
const startStamina=worker.player.stamina,startTime=worker.world.minutes,startRng=worker.rngState;
const stroke1=Work.stroke(worker,{witnessIndex:witnessed(worker,'stroke_one')});
A.equal(stroke1.additionalMechanicalWork.value,'20000');
A.equal(stroke1.allotmentSpent.value,'40000');
A.equal(stroke1.additionalHeat.value,'20000');
A.equal(worker.player.stamina,startStamina-1);
A.equal(worker.world.minutes,startTime+1);A.equal(worker.rngState,startRng);
A.equal(stroke1.metabolic.availableExtraAllotment.value,'79666');
A.equal(stroke1.metabolic.accountedAdditionalHeat.value,'20000');
const stroke2=Work.stroke(worker,{witnessIndex:witnessed(worker,'stroke_two')});
A.equal(stroke2.metabolic.accountedAdditionalHeat.value,'40000');
A.equal(stroke2.metabolic.availableExtraAllotment.value,'39333');
wi=witnessed(worker,'stroke_three');unchanged=JSON.stringify(worker);
A.throws(()=>Work.stroke(worker,{witnessIndex:wi}),/allocation or thermal headroom insufficient/);
A.equal(JSON.stringify(worker),unchanged);
const badWork=structuredClone(worker);
badWork.table.candidateMetabolicWork[0].source.result.allotmentSpent.value='0';
A.throws(()=>Work.read(badWork),/Unverified original metabolic receipt/);
const wBudget={cap:120000n,remaining:120000n,headroom:1000n};
A.throws(()=>Work.solve(wBudget,Q.make('force',400n),Q.make('force',600n),Q.make('distance',100n)),/thermal headroom insufficient/);
const h=Work.read(worker);
A.deepEqual(Physical.readPlayer(worker).congenital.channels.metabolic.extraMetabolicAllocation,h);
A.equal(Physical.readPlayer(worker).congenital.channels.metabolic.actualForce,null);
require('../rules/unified').sleep(worker,{hours:8});
const rested=Work.read(worker);
A.equal(rested.accountedAdditionalHeat.value,'0');
A.equal(rested.availableExtraAllotment.value,'0');
A.equal(rested.sourceCount,3);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P2 finite metabolic work PASS: actual witnessed strokes, 2x40000mJ expenditure, 40000mJ accounted heat, refused overdraw, real completed cooling night, no meal refill');
console.log('P2 actual candidate meal PASS: owned ration spent, original world time, finite recency evidence, no free reserve/force or inferred nutrition');
console.log('P2 congenital integration PASS: original expressed/dormant founders, conditional channels, no blanket bonus, no invented metabolic support or actual detection');
console.log('P1 congenital phenotype PASS: fixed expression and dormancy, typed directional absorption, bounded available signal, metabolic force and original learned attack profile restrictions; isolated only');
