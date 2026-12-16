'use strict';
// Controlled prior evidence, actual native owner law. Full baseline native
// encounters are separately exercised by existing P4 cooperation regression.
const A=require('node:assert/strict'),E=require('../engine'),P=require('../rules/native-technique-practice'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const minor={version:2,observation:'A brief restrained effect crosses this actual short observed sightline.',factors:[{axis:'visibility',level:'minor-obstacle',reason:'The native manifestation interrupts only a small portion of the existing sightline.'}]};
const strong={...minor,factors:[{...minor.factors[0],level:'substantial-obstacle'}]};
for(const [species,Partner] of [['fenfox',require('../rules/tactical-partner-veil')],['glasswing',require('../rules/tactical-partner-prism')]]){
 const a=E.SPECIES[species].ability,b={id:'beast_1',species,evolutionStage:'original form',techniques:[a.name],energy:9,maxEnergy:9,owner:null};
 const scope=P.scope(b),ability={beastId:b.id,species,abilityName:a.name,effect:a.effect,energySpent:a.cost,visibilityContext:strong},
  source={result:{partnerResponse:{nativeProtection:ability}}},action={source,seal:hash(source)},
  q={origin:'candidate-tactical-physical-disengagement-v2',openingSeal:'old-opening',finished:100,battle:{tacticalActions:{initial:{partnerSources:{rows:[{id:b.id,beast:{...b}}]}},rows:[action]}}},
  history=[{source:q,seal:hash(q)}];
 const proof=P.refinement(history,scope,minor);
 A.equal(proof.energyCost,4);A.equal(proof.sourceSeal,action.seal);A.equal(P.refinement(history,scope,strong),null);
 A.equal(P.refinement(history,P.scope({...b,id:'beast_2'}),minor),null);
 A.equal(P.refinement(history,P.scope({...b,evolutionStage:'changed organ form'}),minor),null);
 A.equal(P.scope({...b,techniques:[]}),null);
 A.equal(P.archived({},history,b,minor,null),5);
 A.equal(P.archived({nativePracticeProtocol:1},history,b,minor,proof),4);
 A.throws(()=>P.archived({nativePracticeProtocol:1},history,b,minor,{...proof,energyCost:1}),/refinement source/);
 A.throws(()=>P.archived({nativePracticeProtocol:1},[],b,minor,proof),/refinement source/);
 const s={seed:111,mechanicsVersion:2,beasts:{[b.id]:b},table:{tacticalEncounterHistory:history},battle:{round:1,tacticalOpening:{seal:'current-opening'},tacticalActions:{initial:{nativePracticeProtocol:1},rows:[]}}};
 for(let i=0;i<100&&!Partner.chosen(s,b,'alert','guard');i++)s.battle.round++;
 A.equal(Partner.chosen(s,b,'alert','guard'),true);
 const prose='An actual individually supported manifestation briefly crosses the local opposing sightline.';
 const d={difficultyContexts:{opponent:minor},[Partner.WITNESS]:species==='fenfox'?{effectBeforeOpposingContact:true,locallyObservedMistAndSightline:prose,noDamageOrExtraDurationAssumed:true,originalGlimmerVeilObserved:true}:{effectBeforeOpposingContact:true,locallyObservedLightAndSightline:prose,noBlindnessOrDamageOrExtraDurationAssumed:true,originalPrismFlickerObserved:true}};
 const selected=Partner.preflight(s,b,'alert','guard',d);
 A.deepEqual(selected.refinement,proof);A.equal(selected.energySpent,4);
 A.throws(()=>Partner.commit(s,{...selected,refinement:{...proof,sourceSeal:'foreign'}}),/refinement source/);
 A.equal(b.energy,9);Partner.commit(s,selected);A.equal(b.energy,5);
 A.throws(()=>Partner.commit(s,selected));A.equal(b.energy,5);
 const changed=structuredClone(history);changed[0].source.battle.tacticalActions.rows[0].source.result.partnerResponse.nativeProtection.energySpent=1;
 A.throws(()=>P.refinement(changed,scope,minor),/Altered historical/);
}
console.log('Native technique law: both native visibility mechanisms, individual/form boundary, real partner preflight/commit, refined expenditure and tamper refusal PASS (controlled prior evidence).');

{ // Independent Arcane study selects affordable original forms without extra dice or compulsory experimentation.
 const Study=require('../rules/independent-original-basic-techniques'),assert=require('node:assert/strict');
 const history=[{seal:'controlled-original-spark',source:{day:0,techniqueId:'arcane_spark',learned:true,studyDay:1}}];
 // Pure historical planning fixture; no claimed actual learned spell or roll.
 const before=JSON.stringify(history);
 for(let seed=1;seed<=24;seed++){
  const chosen=Study.candidateStudyPlan(history,1,seed,1,100,{hasAptitude:false});
  assert.ok(chosen);
  const next=chosen.next;
  assert.deepEqual(next,Study.plan(history,1,seed,true,next.variationMode===undefined));
 }
 const normalCost=Study.studyCost({techniqueId:'arcane_spark'});
 let exercised=false;
 for(let seed=3;seed<=600;seed+=3){
  const experiment=Study.autonomousCompositionPlan([],1,seed,1);
  if(!experiment||Study.studyCost(experiment)<=normalCost)continue;
  const chosen=Study.candidateStudyPlan([],1,seed,1,normalCost,{hasAptitude:true});
  assert.ok(chosen);assert.equal(chosen.next.variationMode,undefined);
  assert.deepEqual(chosen.next,Study.plan([],1,seed,true,true));
  assert.equal(Study.candidateStudyPlan([],1,seed,1,0,{hasAptitude:true}),null);
  exercised=true;break;
 }
 assert.ok(exercised,'At least one real higher-cost formula exercises affordability fallback');
 const withoutConduit=Study.candidateStudyPlan([],1,3,1,100,{hasAptitude:true,conduit:false});
 assert.equal(withoutConduit.next.variationMode,undefined);
 assert.equal(JSON.stringify(history),before);
 console.log('Independent Arcane viable study selection and original replay law PASS (controlled planning evidence).');
}
