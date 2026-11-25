'use strict';
const A=require('node:assert/strict'),P=require('../rules/physical-capability'),Q=require('../rules/typed-quantity'),N=require('../scripts/new-campaign');
const base=Object.fromEntries(P.CHANNELS.map(k=>[k,1000]));
const body={...base,force:18000,impactTolerance:40000,latency:500},arcane={...base,force:3000,processing:1800,latency:700};
const merged=P.envelope([body,arcane]);
A.equal(merged.force,18000);A.equal(merged.processing,1800);A.equal(merged.latency,500);
A.deepEqual(P.envelope([body,arcane,body]),merged);
A.deepEqual(P.envelope([arcane,body]),merged);
A.throws(()=>P.envelope([{force:3000}]),/Invalid relative/);
// Explicit synthetic dimensional calibration only; no measurements assigned to an actor.
A.equal(P.scale('force',Q.make('force',400n),18000).value,'7200');
A.equal(P.scale('latency',Q.make('elapsed',1001n),500).value,'501');
A.equal(P.scale('impactTolerance',Q.make('impact-work','224000000000000000000000000000000000'),40000).value,'8960000000000000000000000000000000000');
A.throws(()=>P.scale('force',Q.make('mass',400n),1000),/Invalid source physical/);
const s=N.createIsolatedCandidate({seed:912433101,slug:'rework_physical_owner',mode:'guided',homeRegion:'morrowfen_basin',age:10,path:'undecided',startLocation:'crossing'}).state;
const initial=JSON.stringify(s),r=P.readPlayer(s);
A.equal(JSON.stringify(s),initial);A.deepEqual(r.passiveCompatibility,require('../rules/passive-structural-compatibility').read(s));A.deepEqual(r.ordinaryTasks,require('../rules/player-bounded-physical-task').read(s));A.deepEqual(r.contributions,{});A.deepEqual(r.overlapEnvelopePermille,base);
A.equal(r.condition.age,10);A.equal(r.absoluteMeasurements,null);A.equal(r.operationalCapabilities,null);
A.ok(r.operationalBlockers.includes('no-witnessed-absolute-individual-baseline'));
const B=require('../rules/individual-physical-baseline'),founding=s.player.capabilityProfile.physicalBaseline;
A.equal(founding.source.lifeSeal,s.player.livedYears.seal);
A.deepEqual(founding.source.foundingAttributes,s.player.attributes);
A.deepEqual(r.modelledBaseline,B.atAge(founding.matureReference,10));
A.ok(BigInt(r.modelledBaseline.force.value)<BigInt(founding.matureReference.force.value));
A.deepEqual(B.ageFactors(3),{load:200,movement:400});
A.deepEqual(B.ageFactors(18),{load:1000,movement:1000});
A.deepEqual(B.ageFactors(65),{load:850,movement:900});
A.equal(B.atAge(founding.matureReference,0),null);
const ordinary={str:10,dex:10,con:10,int:10,wis:10,cha:10};
const strong=B.reference({...ordinary,str:16}),normal=B.reference(ordinary);
A.equal(strong.force.value,'520');A.equal(normal.force.value,'400');
A.deepEqual(strong.speed,normal.speed);
A.equal(B.atAge(normal,10).force.value,'220');
A.equal(B.atAge(normal,10).speed.value,'6400');
A.equal(B.atAge(normal,10).latency.value,'250000');
A.equal(B.atAge(normal,85).force.value,'240');
const repeat=N.createIsolatedCandidate({seed:912433101,slug:'rework_physical_owner',mode:'guided',homeRegion:'morrowfen_basin',age:10,path:'undecided',startLocation:'crossing',name:'Alder Vale'}).state;
A.deepEqual(repeat.player.capabilityProfile.physicalBaseline,founding);
const badBaseline=structuredClone(s);badBaseline.player.capabilityProfile.physicalBaseline.matureReference.force.value='999999';
A.throws(()=>P.readPlayer(badBaseline),/Original candidate physical founding record/);
const falseAge=structuredClone(s);falseAge.player.age++;
A.throws(()=>P.readPlayer(falseAge),/Actual age requires/);
const matured=structuredClone(s);
matured.world.minutes=matured.player.livedYears.nextBirthdayInDays*1440;
require('../scripts/age-lived-history').sync(matured);
A.equal(matured.player.age,11);
A.ok(BigInt(P.readPlayer(matured).modelledBaseline.force.value)>BigInt(r.modelledBaseline.force.value));
A.deepEqual(matured.player.capabilityProfile.physicalBaseline,founding);
const trained=structuredClone(s);trained.player.attributes.str+=1;
A.deepEqual(P.readPlayer(trained).modelledBaseline,r.modelledBaseline,'new mundane training requires its own actual source integration');

const tired=structuredClone(s);tired.player.stamina=0;tired.table.combatants.player.stamina=0;
A.ok(P.readPlayer(tired).operationalBlockers.includes('no-current-stamina'));
A.deepEqual(P.readPlayer(tired).overlapEnvelopePermille,base);
const depleted=P.readPlayer(tired);
A.deepEqual(depleted.modelledIntrinsic,r.modelledIntrinsic);
A.equal(depleted.remainingEnduranceReference.value,'0');
const half=structuredClone(s);half.player.stamina=half.table.combatants.player.stamina=Math.floor(s.player.stamina/2);
const h=P.readPlayer(half);
A.equal(h.condition.remainingStaminaPermille,500);
A.equal(h.remainingEnduranceReference.value,(BigInt(r.remainingEnduranceReference.value)/2n).toString());
A.deepEqual(h.modelledIntrinsic,r.modelledIntrinsic);
A.equal(h.operationalCapabilities,null);
const local=structuredClone(s);local.table.combatants.player.conditions.push('test unresolved condition');
A.equal(P.readPlayer(local).remainingEnduranceReference,null);

// Canonical aggregate injury facts are not an invented local injury map.
const injured=structuredClone(s);injured.table.combatants.player.wounds[0]=1;
A.ok(P.readPlayer(injured).operationalBlockers.includes('local-functional-condition-unresolved'));
A.deepEqual(P.readPlayer(injured).condition.wounds,[1,0,0]);
A.equal(P.readPlayer(injured).remainingEnduranceReference,null);
const forged=structuredClone(s);forged.player.meridian.stage=1;
A.throws(()=>P.readPlayer(forged),/Original earned early Meridian rites/);
const mismatch=structuredClone(s);mismatch.player.stamina--;
A.throws(()=>P.readPlayer(mismatch),/Original current canonical condition/);
A.throws(()=>P.readPlayer(N.create({seed:912433101,slug:'rework_physical_owner',mode:'guided'}).state),/Isolated candidate/);
console.log('P2 unified physical source PASS: read-only original owner, age-adjusted modelled child reference distinct from witnessed measurements, overlapping ceiling idempotent, exact typed scaling, canonical condition and rank-only rejection');

const adult=N.createIsolatedCandidate({seed:912433101,slug:'rework_mundane_footing',mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
const Scene=require('../rules/scene-check'),Experience=require('../rules/mundane-physical-experience');
adult.player.attributes.dex=30;adult.player.skills.survival.rank=5;
const natural=P.readPlayer(adult).modelledBaseline,skill=structuredClone(adult.player.skills.survival);
const oldTime=adult.world.minutes;
const one=Scene.resolveLocal(adult,{method:'footing',intent:'Maintain balance while stepping around the uneven visible ground'}).check;
A.ok(['strong','exceptional'].includes(one.degree));A.equal(one.mundaneFootingSupport,0);
A.equal(adult.world.minutes,oldTime+15);
A.deepEqual(Experience.read(adult).demonstratedLocations,['crossing']);
const previous=JSON.stringify(adult);
A.throws(()=>Scene.perform(adult,{checkId:one.verifiedSceneCheck}),/current precommitted/);
A.equal(JSON.stringify(adult),previous);
const two=Scene.resolveLocal(adult,{method:'footing',intent:'Keep balance with a different approach to the rough ground in the crossing'}).check;
A.equal(two.mundaneFootingSupport,1);A.equal(two.modifier,21);
A.equal(adult.world.minutes,oldTime+30);
A.deepEqual(adult.player.skills.survival,skill);
A.deepEqual(P.readPlayer(adult).modelledBaseline,natural);
A.equal(Experience.read(adult).resolvedChallenges,2);
const corrupt=structuredClone(adult);
corrupt.table.mundaneFooting[0].source.check.roll=1;
A.throws(()=>Experience.read(corrupt),/Unverified original mundane footing/);
console.log('P2 narrow mundane experience PASS: actual original footing checks, one conditional local control benefit, no separate XP or general force gain; canonical remaining endurance reference');

// Candidate day occupancy uses existing original records, not a new tracker.
const Day=require('../rules/independent-original-discipline-preparation');
A.equal(Day.candidateUsedDay({}),-1);
A.equal(Day.candidateUsedDay({originalOriginPatternResearch:{lastAttemptDay:5}}),5);
A.equal(Day.candidateUsedDay({originalOriginIntegrations:{lastAttemptDay:7}}),7);
A.equal(Day.candidateUsedDay({originalHumanEvolution:{rows:[{source:{day:9}}]},originalOriginIntegrations:{lastAttemptDay:7}}),9);
A.equal(Day.candidateUsedDay({originalOriginPatternResearch:{lastAttemptDay:5},originalRiftBoundaryDomains:{rows:[{source:{day:12}}]}}),12);
console.log('Shared existing candidate personal day guard includes Origin and human evolution');

// Cross circulation is one actual paid decision in existing Mana and Qi
// owners, not an invalid skill receipt or duplicate XP. This is a pure
// timeline fixture, not a claim of a successfully cultivated character.
{
 const Skills=require('../rules/independent-candidate-skills'),crypto=require('node:crypto'),p={actorId:'emergent:person_1',originHash:'individual'};
 const row=(purpose,minute,accepted=true)=>{const actualMinutes=accepted?(purpose==='qi-mana-coherence'?30:10):5,source={origin:'source-owned-independent-arcane-external-mana-debit-v1',purpose,actorId:p.actorId,identityOriginHash:p.originHash,day:Math.floor(minute/1440),minute,endMinute:minute+actualMinutes,actualMinutes,accepted};return {source,seal:crypto.createHash('sha256').update(JSON.stringify(source)).digest('hex')};};
 const start=7*1440+600,first=row('qi-mana-coherence',start),cal=row('qi-mana-ward-calibration',start+30);
 p.originalArcaneCircleTwo={sessions:[first,cal]};const frozen=JSON.stringify(p),timeline=Skills.timeline(p);
 A.equal(timeline.usedDisciplineDay(7),true);A.equal(timeline.available(start+1,start+2),false);A.equal(timeline.available(start+30,start+31),false);A.equal(timeline.available(start+40,start+41),true);
 A.deepEqual(timeline.read(),{arcana:{rank:0,xp:0},cultivation:{rank:0,xp:0},survival:{rank:0,xp:0}});A.equal(Day.candidateUsedDay(p),7);A.equal(JSON.stringify(p),frozen);
 p.originalArcaneCircleTwo.sessions.push(row('qi-mana-coherence',start+60));A.throws(()=>Skills.timeline(p),/Duplicate or overlapping/);p.originalArcaneCircleTwo.sessions.pop();
 p.originalArcaneCircleTwo.sessions.push(row('qi-mana-ward-calibration',start+1));A.throws(()=>Skills.timeline(p),/Duplicate or overlapping/);p.originalArcaneCircleTwo.sessions.pop();
 p.originalArcaneCircleTwo.sessions[0].source.actualMinutes=1;A.throws(()=>Skills.timeline(p),/Invalid original cross-circulation/);
 const refused={...p,originalArcaneCircleTwo:{sessions:[row('qi-mana-coherence',start,false)]}};A.equal(Skills.timeline(refused).usedDisciplineDay(7),true);A.equal(Day.candidateUsedDay(refused),7);
}
console.log('Existing cross-coherence intervals are conserved in the candidate shared skill timeline without extra XP');

// Candidate learning uses actual original formula and earned Arcana, not
// a twelve-day countdown or new technique XP. Controlled arithmetic and
// timeline fixture; full autonomous life-chain acceptance stays pending.
{
 const Study=require('../rules/independent-original-basic-techniques'),Skills=require('../rules/independent-candidate-skills'),crypto=require('node:crypto'),p={actorId:'emergent:person_1',originHash:'individual',mechanicalFoundation:{baselineAttributes:{int:14}}};
 const base=Study.practical(p,'arcane_spark',9,0,0),trained=Study.practical(p,'arcane_spark',9,0,3);A.equal(trained.modifier-base.modifier,6);A.equal(base.success,false);A.equal(trained.success,true);
 const day=8,start=day*1440+600,source={origin:Study.ORIGIN,capabilityProtocol:1,actorId:p.actorId,individualOriginHash:p.originHash,day,startMinute:start,endMinute:start+120,actualMinutes:120,techniqueId:'arcane_spark',studyDay:1,check:trained,learned:true,skillBefore:{rank:0,xp:0},skillAfter:{rank:0,xp:2}};
 const row={source,seal:crypto.createHash('sha256').update(JSON.stringify(source)).digest('hex')};p.originalArcaneCircleTwo={sessions:[row]};
 A.deepEqual(Study.plan([row],day+1,1,true,true),{techniqueId:'arcane_ward',studyDay:1});
 A.deepEqual(Study.plan([row],day+1,1,true),{techniqueId:'arcane_spark',studyDay:1,variationMode:'precision',baseTechniqueSeal:row.seal});
 A.deepEqual(Study.plan([row],day+1,4,true),{techniqueId:'arcane_ward',studyDay:1});A.equal(Study.plan([row],day,1,true),null);
 const timeline=Skills.timeline(p);A.equal(timeline.usedDisciplineDay(day),true);A.equal(timeline.available(start,start+1),false);A.equal(timeline.before('arcana',start).xp,0);A.equal(timeline.before('arcana',start+120).xp,2);A.equal(Day.candidateUsedDay(p),day);
 const fake=structuredClone(p);fake.originalArcaneCircleTwo.sessions[0].source.actualMinutes=1;A.throws(()=>Skills.timeline(fake),/Invalid original candidate technique study/);
}
console.log('Candidate independent technique acquisition and current skill variation share original formula and chronology');

// Controlled anatomy fixture: private study proposes the existing bounded
// Qi Strike, never a free learned technique. Actual daily-life and combat
// acceptance are separate end-to-end gates.
{
 const M=require('../rules/independent-meridian-circulation'),Q=require('../rules/independent-original-qi-strike'),spec=Q.candidateSpecification(),minute=10*1440+600;
 const g={number:1,quality:'Sound',sourceHash:'gate-source'},row={seal:g.sourceHash,source:{gateOpened:true,gateNumber:1,openedQuality:'Sound',startMinute:minute-60,actualMinutes:30}},
  p={originalMeridianLadder:{primaryMapped:12},originalMeridianGates:{gates:[g],sessions:[row]}},energy={currentQi:spec.qiCost,flow:1};
 const frozen=JSON.stringify(p),plan=M.privateTechniquePlan(p,'gates',minute,energy,[]);
 A.equal(plan.scope.techniqueId,'qi_strike');A.equal(plan.price.qiSpent,spec.qiCost);A.equal(plan.price.dc,spec.baseDC);A.equal(plan.price.staminaSpent,1);
 A.equal(plan.exercise.noExternalEffect,true);A.equal(JSON.stringify(p),frozen);
 A.equal(M.privateTechniquePlan(p,'gates',minute,{...energy,currentQi:spec.qiCost-1},[]),null);
 A.equal(M.privateTechniquePlan(p,'gates',minute,{...energy,flow:0},[]),null);
 A.equal(M.privateTechniquePlan(p,'gates',minute-31,energy,[]),null);
 A.equal(M.privateTechniquePlan(p,'gates',minute,energy,[{source:{scope:plan.scope,accepted:true,check:{success:true}}}]),null);
 A.deepEqual(M.privateTechniquePlan(p,'gates',minute,energy,[{source:{scope:plan.scope,accepted:true,check:{success:false}}}]),plan);
 const flawed=structuredClone(p);flawed.originalMeridianGates.gates[0].quality='Flawed';flawed.originalMeridianGates.sessions[0].source.openedQuality='Flawed';
 A.equal(M.privateTechniquePlan(flawed,'gates',minute,energy,[]).price.dc,spec.baseDC+2);
}
console.log('Independent private Qi Strike study proposes only an affordable, already anatomically possible original technique');

// Controlled First-Circle journal receipt: the same learned technique
// and skill history carry forward, with no extra study or Mana store.
{
 const Study=require('../rules/independent-original-basic-techniques'),Mana=require('../rules/independent-arcane-external-mana'),Skills=require('../rules/independent-candidate-skills'),crypto=require('node:crypto');
 const p={actorId:'emergent:person_1',originHash:'individual',originalArcaneCore:{circles:1,currentMana:9},originalEarlyDisciplinePreparation:{arcane:{sessions:[]}}};
 const day=9,start=day*1440+600,end=start+120,source={origin:Study.ORIGIN,owner:'early',stage:1,capabilityProtocol:1,actorId:p.actorId,individualOriginHash:p.originHash,day,startMinute:start,endMinute:end,completedMinute:end,actualMinutes:120,techniqueId:'arcane_spark',studyDay:1,check:{success:true},learned:true,skillBefore:{rank:0,xp:0},skillAfter:{rank:0,xp:2},manaAfter:7};
 const seal=x=>({source:x,seal:crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')}),row=seal(source),r=p.originalEarlyDisciplinePreparation.arcane;
 const before=JSON.stringify(p),account={v:{owner:'early'},r,history:[]},undo=Mana.appendTechnique(p,account,row);
 A.equal(p.originalArcaneCore.currentMana,7);A.equal(r.manaRemaining,undefined);A.deepEqual(Study.rows(p,'early'),[row]);A.deepEqual(Study.rows(p),[row]);
 A.deepEqual(Study.plan(Study.rows(p,'early'),day+1,1,true,true),{techniqueId:'arcane_ward',studyDay:1});
 A.deepEqual(Study.plan(Study.rows(p,'early'),day+1,1,true),{techniqueId:'arcane_spark',studyDay:1,variationMode:'precision',baseTechniqueSeal:row.seal});
 A.equal(Day.candidateUsedDay(p),day);
 const cast=seal({origin:Mana.ORIGIN,purpose:Mana.SPARK,owner:'early',stage:1,actorId:p.actorId,identityOriginHash:p.originHash,minute:end,endMinute:end,completedMinute:end,manaAfter:5});
 const undoCast=Mana.appendTechnique(p,{v:{owner:'early'},r,history:r.manaRests},cast);A.equal(p.originalArcaneCore.currentMana,5);
 A.equal(Skills.timeline(p).before('arcana',end).xp,2);A.deepEqual(Study.rows(p),[row]);A.equal(Study.rows(p,'second').length,1);
 p.originalArcaneCircleTwo={sessions:[]};A.deepEqual(Study.rows(p,'second'),[row]);delete p.originalArcaneCircleTwo;
 r.manaRests[1]=seal({...cast.source,completedMinute:end+1});A.throws(()=>Skills.timeline(p),/Invalid original candidate spell expenditure/);r.manaRests[1]=cast;
 undoCast();undo();A.equal(JSON.stringify(p),before);
 A.equal(Mana.techniqueAccount({mechanicsVersion:1},p),null);A.equal(Mana.current({mechanicsVersion:2},p),null);
 A.throws(()=>Mana.techniqueAccount({mechanicsVersion:2},p),/Actual verified independent First Circle/);
}
console.log('Early Arcane technique journal carries prior learning and exact shared skill chronology without duplicate Mana');

// Controlled learned-form receipts: only the actually learned economical
// formula may be selected with one Mana, without a second RNG or reserve.
{
 const Study=require('../rules/independent-original-basic-techniques'),Mana=require('../rules/independent-arcane-external-mana'),Design=require('../rules/creation-design'),Core=require('../rules/core'),crypto=require('node:crypto');
 const seal=source=>({source,seal:crypto.createHash('sha256').update(JSON.stringify(source)).digest('hex')});
 const base=seal({origin:Study.ORIGIN,techniqueId:'arcane_spark',capabilityProtocol:1,studyDay:1,learned:true,startMinute:100,endMinute:220});
 const variation=seal({origin:Study.ORIGIN,techniqueId:'arcane_spark',capabilityProtocol:1,studyDay:1,learned:true,startMinute:300,endMinute:420,variationMode:'economy',variationLaw:Design.variantLaw({system:'arcane'},'economy'),baseTechniqueSeal:base.seal});
 const history=[base,variation],snapshot=JSON.stringify(history),select=(balance,minute=420,candidate=true)=>Study.selectCastTerms(history,'arcane_spark',minute,1,balance,candidate);
 A.equal(select(2).source,base.seal);A.equal(select(2).damage,6);A.equal(select(2).manaCost,2);
 const low=select(1);A.equal(low.source,variation.seal);A.equal(low.damage,4);A.equal(low.manaCost,1);A.equal(low.castingDC,11);
 A.equal(select(0),null);A.equal(select(1,419),null);A.equal(select(1,420,false),null);
 A.equal(Study.selectCastTerms([base],'arcane_spark',420,1,1,true),null);
 A.equal(Study.castTerms(history,'arcane_spark',variation.seal,420,1,2,true),null);
 for(const bad of [{...variation.source,learned:false},{...variation.source,baseTechniqueSeal:'not-the-earned-base'},{...variation.source,variationLaw:{...variation.source.variationLaw,damageDelta:99}}]){
  const forged=seal(bad);A.equal(Study.castTerms([base,forged],'arcane_spark',forged.seal,420,1,1,true),null);
 }
 for(let roll=1;roll<=20;roll++){
  const margin=roll+Core.naturalAdjustment(roll)-11;
  A.equal(Mana.sparkCost(roll,0,0,1,11),margin<0&&Core.degree(margin)==='setback'?0:1);
 }
 A.equal(JSON.stringify(history),snapshot);
}
console.log('Independent economical Spark selects only an actually learned original formula at its historical affordable balance; original cost and single-roll setback law retained');

// Prepared forms use the same original personal variation law as the
// player; explicitly readying a form is not permission to invent it.
{
 const Study=require('../rules/independent-original-basic-techniques'),Design=require('../rules/creation-design'),Mana=require('../rules/independent-arcane-external-mana'),crypto=require('node:crypto');
 const seal=source=>({source,seal:crypto.createHash('sha256').update(JSON.stringify(source)).digest('hex')});
 const base=seal({origin:Study.ORIGIN,techniqueId:'arcane_spark',capabilityProtocol:1,studyDay:1,learned:true,startMinute:100,endMinute:220});
 const variations=['precision','impact','economy'].map((mode,i)=>seal({...base.source,startMinute:300+i*150,endMinute:420+i*150,variationMode:mode,variationLaw:Design.variantLaw({system:'arcane'},mode),baseTechniqueSeal:base.seal}));
 const history=[base,...variations],snapshot=JSON.stringify(history);
 const select=(mode,energy,stamina,minute=720,candidate=true)=>Study.selectCastTerms(history,'arcane_spark',minute,1,energy,candidate,{mode,stamina});
 const precision=select('precision',3,1),impact=select('impact',3,1),economy=select('economy',3,0);
 A.equal(precision.source,variations[0].seal);A.equal(precision.damage,6);A.equal(precision.modifierDelta,1);
 A.equal(impact.source,variations[1].seal);A.equal(impact.damage,7);A.equal(impact.modifierDelta,0);
 for(const terms of [precision,impact]){A.equal(terms.manaCost,3);A.equal(terms.castingDC,12);A.equal(terms.extraStamina,1);}
 A.equal(economy.damage,4);A.equal(economy.manaCost,1);A.equal(economy.castingDC,11);A.equal(economy.extraStamina,0);
 A.equal(select('impact',2,1),null);A.equal(select('precision',3,0),null);A.equal(select('impact',3,1,419),null);
 A.equal(select('precision',3,1,720,false),null);A.equal(select('invented',3,5),null);
 A.equal(Study.castTerms(history,'arcane_spark',precision.source,720,1,3,true,{mode:'impact',stamina:1}),null);
 A.equal(Study.castTerms(history,'arcane_spark',precision.source,720,1,3,true),null);
 A.equal(Study.selectCastTerms(history,'arcane_spark',720,1,3,true).source,base.seal);
 A.equal(Mana.sparkCost(12,precision.modifierDelta,0,precision.manaCost,precision.castingDC),3);
 A.equal(Mana.sparkCost(9,precision.modifierDelta,0,precision.manaCost,precision.castingDC),1);
 A.equal(JSON.stringify(history),snapshot);
}
console.log('Explicitly independently readied Spark forms retain original learned source, cost, modifier and output; no forced or invented variant');
