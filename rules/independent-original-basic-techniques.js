'use strict';
// Original basic self-study, resolved on genuinely chosen individual study
// days. The existing Arcane journal owns both the study and actual Mana.
const Crypto=require('node:crypto'),Core=require('./core'),Build=require('./build'),
 Self=require('./self-taught-basic-techniques'),Combat=require('./combat'),
 Places=require('../world/lived-places');
const ORIGIN='source-earned-independent-original-basic-arcane-study-v1',
 IDS=['arcane_spark','arcane_ward'],OWNERS=['early','second','matrix','higher'],
 KEYS={second:'originalArcaneCircleTwo',matrix:'originalArcaneMatrix',higher:'originalArcaneHigherArchitecture'},
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rows(p,through='higher'){
 const out=[];
 for(const owner of OWNERS){
  out.push(...(owner==='early'?p?.originalEarlyDisciplinePreparation?.arcane?.manaRests||[]:p?.[KEYS[owner]]?.sessions||[]).filter(x=>x.source?.origin===ORIGIN));
  if(owner===through)break;
 }
 return out;
}
function plan(history,day,dailySeed,capability=false,originalFormsOnly=false){
 const last=history.at(-1)?.source;
 if(last&&last.day>=day)return null;
 if(capability){const choices=IDS.filter(id=>!history.some(x=>x.source.techniqueId===id&&x.source.variationMode===undefined&&x.source.learned===true));
  if(!int(dailySeed,1,4294967295))return null;
  // Existing daily choice supplies the direction of independent experimentation.
  // Learning Ward is NOT a prerequisite for changing an already learned Spark.
  // The original-form-only projection preserves historical basic receipts.
  const base=history.find(x=>x.source.techniqueId==='arcane_spark'&&x.source.variationMode===undefined&&x.source.learned===true),
   modes=base&&!originalFormsOnly?['precision','impact','economy'].filter(mode=>!history.some(x=>x.source.variationMode===mode&&x.source.learned===true)):[],
   candidates=[...choices.map(techniqueId=>({techniqueId,studyDay:1})),...modes.map(variationMode=>({techniqueId:'arcane_spark',studyDay:1,variationMode,baseTechniqueSeal:base.seal}))];
  return candidates.length?candidates[dailySeed%candidates.length]:null;}
 if(last&&last.studyDay<Self.DAYS)return {techniqueId:last.techniqueId,studyDay:last.studyDay+1};
 const choices=IDS.filter(id=>{
  const prior=history.filter(x=>x.source.techniqueId===id&&x.source.studyDay===Self.DAYS);
  return !prior.some(x=>x.source.check?.success)&&(!prior.length||day-prior.at(-1).source.day>=6);
 });
 if(!choices.length||!int(dailySeed,1,4294967295))return null;
 return {techniqueId:choices[dailySeed%choices.length],studyDay:1};
}
function formula(id){
 const form=id==='arcane_spark'?require('./arcane-spark').FORM:id==='arcane_ward'?require('./arcane-ward').FORM:null;
 if(!form)throw Error('Only existing original basic Arcane forms');
 const spec=Build.spellCost(form),t=Self.TYPES[id];
 if(spec.minCircle!==1||spec.mana!==t.energyCost||spec.castingDC!==12)throw Error('Original technique source mismatch');
 return {form,spec,t};
}
function dailyValid(s,p,q){
 const daily=q.dailyActivity,off=q.offscreenOpportunity;
 if(!daily||daily.origin!=='independent-person-daily-life-v1'||
  daily.actorId!==p.actorId||daily.identityHash!==p.originHash||
  daily.day!==q.day+1||daily.action!=='study'||daily.focus!=='arcane'||
  !int(daily.rngBefore,1,4294967295)||!int(daily.rngAfter,1,4294967295)||
  hash(daily)!==off?.independentDailySourceHash)return false;
 const rng={rngState:daily.rngBefore};
 Core.die(rng,100);Core.die(rng,100);Core.die(rng,100);
 return rng.rngState===daily.rngAfter&&
  require('../world/independent-original-power-days').verifyStudyEvidence(s,p,q)&&
  Places.location(s,off.privatePhysicalSite)?.biome==='settlement';
}
function variationLaw(mode,properties,id='arcane_spark',protocol){return require('./creation-design').variantLaw({system:'arcane',techniqueId:id,...([3,4].includes(protocol)?{developmentBasis:'formed-architecture'}:{})},mode,properties);}
// Original study owner, not another progress track. A real owned page
// can suggest its precise composition; otherwise the independent daily
// decision seed supplies an unlearned supported combination of properties.
function compositionPlan(history,day,seed,stage,guide=null){
 if(!int(seed,1,4294967295)||!int(stage,1,9)||history.at(-1)?.source.day>=day)return null;
 const base=history.find(x=>x.source.techniqueId==='arcane_spark'&&x.source.variationMode===undefined&&x.source.learned===true);
 if(!base)return null;
 const cap=Build.arcaneProfile(stage),choices=[];
 for(const damage of [4,5,6,7,8,9])for(const precision of [false,true]){
  const properties={damage,precision},law=variationLaw('composed',properties);
  // No renamed base spell or previously learned same functional expression.
  if(damage===6&&!precision||law.formula.minCircle>stage||law.formula.complexity>cap.maxComplexity||law.formula.load>cap.loadTolerance||
   history.some(x=>x.source.learned&&x.source.variationMode==='composed'&&eq(x.source.variationLaw?.properties,properties)))continue;
  choices.push(properties);
 }
 const properties=guide?choices.find(x=>eq(x,guide.composition)):choices[seed%choices.length];
 return properties?{techniqueId:'arcane_spark',studyDay:1,variationMode:'composed',baseTechniqueSeal:base.seal,composition:properties}:null;
}
// The second protocol adds all currently connected composition families.
 // Older receipts retain their original deterministic selection law.
function familyCompositionPlan(history,day,seed,stage,guide=null){
 if(!int(seed,1,4294967295)||!int(stage,1,9)||history.at(-1)?.source.day>=day)return null;
 const choices=[];
 for(const id of IDS){
  const base=history.find(x=>x.source.techniqueId===id&&x.source.variationMode===undefined&&x.source.learned===true);
  if(!base)continue;
  for(const {properties} of require('./creation-design').arcaneCompositionOptions(id,stage)){
   if(history.some(x=>x.source.techniqueId===id&&x.source.learned&&x.source.variationMode==='composed'&&eq(x.source.composition,properties)))continue;
   choices.push({techniqueId:id,studyDay:1,variationMode:'composed',baseTechniqueSeal:base.seal,composition:properties,compositionProtocol:2});
  }
 }
 return (guide?choices.find(x=>x.techniqueId===guide.techniqueId&&eq(x.composition,guide.composition)):choices[seed%choices.length])??null;
}
// A compatible original written formula may be reconstructed from
// the individual's own formed Circle. Its name and author's foundation
// do not grant the recipient a spell or a missing conduit.
function architectureCompositionPlan(history,day,seed,stage,guide){
 if(!guide||!IDS.includes(guide.techniqueId)||!int(seed,1,4294967295)||!int(stage,1,9)||history.at(-1)?.source.day>=day)return null;
 const id=guide.techniqueId;
 if(history.some(x=>x.source.techniqueId===id&&x.source.learned&&
  (x.source.variationMode===undefined||x.source.variationMode==='composed'&&eq(x.source.composition,guide.composition))))return null;
 let law;try{law=variationLaw('composed',guide.composition,id,3);}catch{return null;}
 if(!require('./creation-design').arcaneCompositionFits(stage,law))return null;
 return {techniqueId:id,studyDay:1,variationMode:'composed',baseTechniqueSeal:null,composition:law.properties,compositionProtocol:3};
}
// The individual has already chosen real Arcane study that day. Use its
// existing decision seed to distinguish experimental work from ordinary
// learning; do not consume a second random draw or invent an opportunity.
// Every candidate is an unlearned supported local operating envelope.
function autonomousCompositionPlan(history,day,seed,stage){
 if(!int(seed,1,4294967295)||!int(stage,1,9)||history.at(-1)?.source.day>=day||seed%3!==0)return null;
 const choices=[];
 for(const id of IDS)for(const {properties} of require('./creation-design').arcaneCompositionOptions(id,stage)){
  if(history.some(x=>x.source.techniqueId===id&&x.source.learned&&x.source.variationMode==='composed'&&eq(x.source.composition,properties)))continue;
  choices.push({techniqueId:id,studyDay:1,variationMode:'composed',baseTechniqueSeal:null,composition:properties,compositionProtocol:4});
 }
 return choices.length?choices[Math.floor(seed/3)%choices.length]:null;
}
function techniqueAptitude(s,p,kind){
 return require('./technique-architecture').aptitude(s,'arcane',kind,p.actorId);
}
// A known or unsuitable first page must not hide a later usable owned method.
// This is a read-only choice from real source proofs, not a learning roll.
function selectGuidedComposition(history,day,seed,stage,guides,admissible=()=>true){
 for(const guidance of guides){
  const next=familyCompositionPlan(history,day,seed,stage,guidance)??architectureCompositionPlan(history,day,seed,stage,guidance);
  if(next&&admissible(next))return {guidance,next};
 }
 return null;
}
// Resolve a viable existing study direction before any personal die. A
// preferred experiment or page can be too expensive today without making
// all ordinary study impossible. Retain the original replay plan for each
// selected family, including the historical basic-only selection law.
function studyCost(next){
 if(!next)return null;
 return next.variationMode===undefined?formula(next.techniqueId).t.energyCost:
  variationLaw(next.variationMode,next.composition,next.techniqueId,next.compositionProtocol).energy;
}
function candidateStudyPlan(history,day,seed,stage,mana,{hasAptitude=false,conduit=true,guides=[]}={}){
 const viable=next=>!!next&&(![3,4].includes(next.compositionProtocol)||conduit)&&studyCost(next)<=mana;
 const guided=selectGuidedComposition(history,day,seed,stage,guides,viable);
 if(guided)return guided;
 const experimental=hasAptitude?autonomousCompositionPlan(history,day,seed,stage):null;
 if(viable(experimental))return {next:experimental,guidance:null};
 const ordinary=plan(history,day,seed,true);
 // An original-form row replays against the original-only candidate list.
 // The mixed list can select a different basic spell with the same seed.
 const basic=plan(history,day,seed,true,true);
 if(ordinary?.variationMode!==undefined&&viable(ordinary))return {next:ordinary,guidance:null};
 if(viable(basic))return {next:basic,guidance:null};
 const family=familyCompositionPlan(history,day,seed,stage);
 return viable(family)?{next:family,guidance:null}:null;
}
function* ownedCompositionGuidance(s,p,history,start){
 const custody=require('./independent-material-custody');
 for(const id of IDS)yield* custody.independentStudyOptions(s,p,id,'composed',start);
}
function practical(p,id,roll,penalty,rank=0,mode,guidance=0,properties,protocol,aptitudeModifier=0){
 const {t}=formula(id),dc=mode===undefined?t.dc:variationLaw(mode,properties,id,protocol).baseDC,
  modifier=Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+2*rank-penalty+guidance+aptitudeModifier,
  margin=roll+modifier+Core.naturalAdjustment(roll)-dc;
 return {roll,modifier,dc,margin,degree:Core.degree(margin),success:margin>=0};
}
function verifyRow(s,p,row,owner,stage,mana,capacity,previousEnd,history){
 if(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(p.mechanicalFoundation?.congenitalPhenotype))return false;
 const q=row?.source;
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
  q.individualOriginHash!==p.originHash||q.system!=='arcane'||q.owner!==owner||
  q.originalFirstCircleSourceHash!==p.originalArcaneCore?.originalCircleOneSourceHash||
  q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
  q.stage!==stage||!int(stage,1,9)||q.manaBefore!==mana||q.capacity!==capacity||
  !int(mana,0,capacity)||!int(q.day)||
  q.startMinute!==q.day*1440+600||q.startMinute<previousEnd||
  q.actualMinutes!==120||q.endMinute!==q.startMinute+q.actualMinutes||q.endMinute>s.world.minutes||
  !dailyValid(s,p,q)||!IDS.includes(q.techniqueId)||q.noAutomaticStageOrSkillRank!==true||
  !int(q.rngBefore,1,4294967295)||!int(q.rngAfter,1,4294967295)||
  !int(q.staminaBefore,1)||!int(q.maxStaminaAtAttempt,q.staminaBefore)||
  !int(q.woundPenalty,0,1)||!eq(q.woundsBefore,[0,0,0]))return false;
 const candidate=s.mechanicsVersion===2;
 if(candidate?q.capabilityProtocol!==1||q.staminaBefore<2:q.capabilityProtocol!==undefined)return false;
 if(owner==='early'&&(!candidate||stage!==1||q.completedMinute!==q.endMinute))return false;
 const guidance=q.manuscriptGuidance===undefined?null:candidate?require('./independent-material-custody').independentStudyGuidance(s,p,q.techniqueId,q.variationMode,q.startMinute,q.manuscriptGuidance):null;
 if(q.manuscriptGuidance!==undefined&&(!guidance||!eq(q.manuscriptGuidance,guidance)))return false;
 const composed=q.variationMode==='composed';
 if(composed&&!candidate||!composed&&(q.composition!==undefined||q.compositionProtocol!==undefined)||q.compositionProtocol!==undefined&&![2,3,4].includes(q.compositionProtocol))return false;
 if([3,4].includes(q.compositionProtocol)&&(!require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed||q.compositionProtocol===3&&!guidance||q.compositionProtocol===4&&(guidance||!q.techniqueAptitude)))return false;
 let aptitude=null;
 if(q.techniqueAptitude!==undefined){
  if(!candidate)return false;
  try{aptitude=techniqueAptitude(s,p,guidance||q.variationMode===undefined?'acquisition':'invention');}catch{return false;}
  if(!eq(q.techniqueAptitude,aptitude))return false;
 }
 const expected=composed?(q.compositionProtocol===4?autonomousCompositionPlan(history,q.day,q.dailyActivity.rngAfter,stage):q.compositionProtocol===3?architectureCompositionPlan(history,q.day,q.dailyActivity.rngAfter,stage,guidance):q.compositionProtocol===2?familyCompositionPlan(history,q.day,q.dailyActivity.rngAfter,stage,guidance):compositionPlan(history,q.day,q.dailyActivity.rngAfter,stage,guidance)):plan(history,q.day,q.dailyActivity.rngAfter,candidate,q.variationMode===undefined);
 if(!expected||expected.techniqueId!==q.techniqueId||expected.studyDay!==q.studyDay||
  expected.variationMode!==q.variationMode||expected.baseTechniqueSeal!==q.baseTechniqueSeal||!eq(expected.composition,q.composition)||expected.compositionProtocol!==q.compositionProtocol)return false;
 const variation=q.variationMode===undefined?null:variationLaw(q.variationMode,q.composition,q.techniqueId,q.compositionProtocol);
 if(variation?!eq(q.variationLaw,variation):q.variationLaw!==undefined)return false;
 const {t}=formula(q.techniqueId),final=candidate||q.studyDay===Self.DAYS,
  skill=candidate?require('./independent-candidate-skills').at(p,'arcane',q.startMinute):null,
  rng={rngState:q.rngBefore},check=final?practical(p,q.techniqueId,Core.die(rng,20),q.woundPenalty,skill?.rank||0,q.variationMode,guidance?.bonus||0,q.composition,q.compositionProtocol,aptitude?.modifier||0):null;
 if(candidate){if(!eq(q.skillBefore,skill))return false;const after=structuredClone(skill);require('../engine').applySkillPractice(after,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillAfter,after))return false;}
 const cost=final?(variation?.energy??t.energyCost):0,fatigue=(candidate?1:0)+(check?.degree==='severe failure'?1:0);
 return mana>=cost&&q.manaSpent===cost&&q.manaAfter===mana-cost&&
  q.staminaAfter===q.staminaBefore-fatigue&&q.rngAfter===rng.rngState&&
  eq(q.check,check)&&q.learned===!!check?.success;
}
function afterDaily(s,ctx){
 const p=ctx.actor,body=ctx.body,candidate=s.mechanicsVersion===2;
 if(candidate&&p?.birthSource?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(p.mechanicalFoundation?.congenitalPhenotype))return null;
 if(ctx.dailyActivity.action!=='study'||ctx.dailyActivity.focus!=='arcane'||
  !ctx.life.interests.includes('arcane')||ctx.loc.biome!=='settlement'||
  ctx.condition.workAndOrdinaryPracticeBlocked||p.originalArcaneCore?.circles!==1||
  (!candidate&&!p.originalArcaneCircleTwo)||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  require('./independent-original-higher-architectures').usedDay(p,ctx.workDay))return null;
 const Mana=require('./independent-arcane-external-mana'),account=Mana.techniqueAccount(s,p),v=account?.v;
 if(!v||v.stage<1)return null;
 const start=ctx.workDay*1440+600,end=start+120,previousEnd=account.lastEnd,
  history=rows(p),seed=ctx.dailyActivity.rngAfter,
  hasAptitude=candidate&&!!p.mechanicalFoundation?.unassessedPotential,
  selected=candidate?candidateStudyPlan(history,ctx.workDay,seed,v.stage,v.mana,{
   hasAptitude,conduit:require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed,
   guides:ownedCompositionGuidance(s,p,history,start)}):null,
  next=candidate?selected?.next:plan(history,ctx.workDay,seed,false);
 if(!next||!int(previousEnd,0,start)||account.history.length>=(v.owner==='higher'?960:480)||candidate&&v.owner!=='early'&&!account.history.length)return null;
 const Skills=candidate?require('./independent-candidate-skills'):null,timeline=Skills?.timeline(p),skill=timeline?.before('arcana',start);
 if(candidate&&(!timeline.available(start,end)||timeline.usedDisciplineDay(ctx.workDay)))return null;
 const {t}=formula(next.techniqueId),variation=next.variationMode===undefined?null:variationLaw(next.variationMode,next.composition,next.techniqueId,next.compositionProtocol),
  final=candidate||next.studyDay===Self.DAYS,cost=final?(variation?.energy??t.energyCost):0;
 if(v.mana<cost||body.stamina<(candidate?2:1))return null;
 const guidance=selected?.guidance??(next.variationMode==='composed'?null:candidate?require('./independent-material-custody').independentStudyGuidance(s,p,next.techniqueId,next.variationMode,start):null);
 const aptitude=hasAptitude?techniqueAptitude(s,p,guidance||next.variationMode===undefined?'acquisition':'invention'):null;
 const Offscreen=require('../world/independent-original-power-days'),e=Offscreen.opportunityEvidence(ctx,'arcane'),
  rngBefore=p.rngState,staminaBefore=body.stamina,penalty=Combat.penalty(body),woundsBefore=[...body.wounds];
 let check=null;
 if(final){
  const oldLog=s.log.slice();
  try{
   const actual=Core.check(s,{modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+2*(skill?.rank||0)-penalty+(guidance?.bonus||0)+(aptitude?.modifier||0),
    dc:variation?.baseDC??t.dc,label:'Independent original '+next.techniqueId+' practical',independentRngOwner:p,privateDisplay:true});
   check=practical(p,next.techniqueId,actual.roll,penalty,skill?.rank||0,next.variationMode,guidance?.bonus||0,next.composition,next.compositionProtocol,aptitude?.modifier||0);
   if(candidate)body.stamina--;
   if(check.degree==='severe failure')body.stamina=Math.max(0,body.stamina-1);
  }finally{s.log.splice(0,s.log.length,...oldLog);}
 }
 const skillAfter=skill?structuredClone(skill):null;if(skillAfter)require('../engine').applySkillPractice(skillAfter,check.success?2:1,Math.floor(ctx.workDay/6));
 const source={origin:ORIGIN,actorId:p.actorId,system:'arcane',owner:v.owner,stage:v.stage,
  ...(candidate?{capabilityProtocol:1,skillBefore:skill,skillAfter,...(guidance?{manuscriptGuidance:guidance}:{}),...(aptitude?{techniqueAptitude:aptitude}:{})}:{}),
  individualOriginHash:p.originHash,originalFirstCircleSourceHash:p.originalArcaneCore.originalCircleOneSourceHash,
  originalCombatEntrySeal:body.npcOrigin.seal,originalShiftHash:ctx.originalShiftHash,originalSceneHash:hash(e),offscreenOpportunity:e,
  dailyActivity:structuredClone(ctx.dailyActivity),day:ctx.workDay,startMinute:start,endMinute:end,actualMinutes:120,
  ...(v.owner==='early'?{completedMinute:end}:{}),
  techniqueId:next.techniqueId,studyDay:next.studyDay,...(variation?{variationMode:next.variationMode,baseTechniqueSeal:next.baseTechniqueSeal,variationLaw:variation,...(next.composition?{composition:next.composition,compositionProtocol:next.compositionProtocol}:{})}:{}),rngBefore,rngAfter:p.rngState,
  manaBefore:v.mana,capacity:v.capacity,manaSpent:cost,manaAfter:v.mana-cost,
  staminaBefore,maxStaminaAtAttempt:body.maxStamina,woundPenalty:penalty,woundsBefore,staminaAfter:body.stamina,
  check,learned:!!check?.success,noAutomaticStageOrSkillRank:true};
 const row={source,seal:hash(source)};
 let undo=null;
 try{
  if(!verifyRow(s,p,row,v.owner,v.stage,v.mana,v.capacity,previousEnd,history))throw Error('Original independent Arcane course failed source replay');
  undo=Mana.appendTechnique(p,account,row);
  if(!Mana.techniqueAccount(s,p))throw Error('Original technique reserve failed reconciliation');
 }catch(e){if(undo)undo();p.rngState=rngBefore;body.stamina=staminaBefore;throw e;}
 return {kind:'original-basic-technique-study',system:'arcane',techniqueId:next.techniqueId,
  studyDay:next.studyDay,...(variation?{variationMode:next.variationMode,noAutomaticTacticalExecution:true}:{}),actualOriginalCheck:final,learned:source.learned,actualManaSpent:cost,originalSourceHash:row.seal,noPlayerKnowledge:true};
}
// Prove the exact learned source with the original owner, stopping at
// that historical lesson. Earlier owners are already frozen at handoff.
// Future reciprocal teaching must not recursively replay itself.
function historicalLearned(s,p,id,mode,minute,seal){
 if(s.mechanicsVersion!==2||!int(minute,0,s.world.minutes)||typeof seal!=='string')return null;
 const found=rows(p).filter(x=>x.seal===seal),r=found[0],q=r?.source;
 if(found.length!==1||r.seal!==hash(q)||q.techniqueId!==id||
  (q.variationMode??null)!==(mode??null)||q.learned!==true||!int(q.endMinute,0,minute))return null;
 const verified=q.owner==='early'?require('./independent-original-discipline-preparation').verify(s,p,seal):
  q.owner==='second'?require('./independent-original-arcane-circle-two').verify(s,p,seal):
  q.owner==='matrix'?require('./independent-original-arcane-matrix-three').verify(s,p,seal):
  q.owner==='higher'?require('./independent-original-higher-architectures').verify(s,p,'arcane',seal):false;
 return verified?{originalSourceHash:seal,learnedAtMinute:q.endMinute,...(q.composition?{composition:structuredClone(q.composition)}:{})}:null;
}
function privateStatus(s,p){
 const v=require('./independent-arcane-external-mana').techniqueAccount(s,p)?.v;
 if(!v)return [];
 return rows(p).filter(x=>x.source.variationMode===undefined&&(x.source.studyDay===Self.DAYS||s.mechanicsVersion===2&&x.source.capabilityProtocol===1)&&x.source.learned).map(x=>({
  techniqueId:x.source.techniqueId,originalSourceHash:x.seal,learnedAtMinute:x.source.endMinute,
  acquiredAtCircle:x.source.stage,privateToGM:true}));
}
function privateVariations(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-arcane-external-mana').techniqueAccount(s,p))return [];
 return rows(p).filter(x=>x.source.variationMode!==undefined&&x.source.learned).map(x=>({techniqueId:x.source.techniqueId,
  variationMode:x.source.variationMode,originalSourceHash:x.seal,baseTechniqueSeal:x.source.baseTechniqueSeal,
  learnedAtMinute:x.source.endMinute,law:structuredClone(x.source.variationLaw),...(x.source.composition?{composition:structuredClone(x.source.composition)}:{}),privateToGM:true,noAutomaticTacticalExecution:true}));
}
// The earned original formula determines the cast envelope. The lower-output
// personal formula is a fallback when the normal spell is unaffordable, not
// a free ability or a second action. Replay supplies the historical balance;
// live selection supplies the verified current balance from the same owner.
function castTerms(history,id,source,minute,stage,available,candidate,prepared=null){
 const learned=history.find(x=>x.seal===source),q=learned?.source,
  usable=(r)=>!!r&&r.seal===hash(r.source)&&r.source.origin===ORIGIN&&
   r.source.techniqueId===id&&r.source.learned===true&&int(r.source.endMinute,0,minute)&&
   (r.source.studyDay===Self.DAYS||candidate&&r.source.capabilityProtocol===1);
 if(!usable(learned))return null;
 const {form,spec}=formula(id),capacity=Build.arcaneProfile(stage);
 let law=spec,damage=form.damage,variationMode,modifierDelta=0,extraStamina=0;
 if(prepared!==null&&(!candidate||id!=='arcane_spark'||
  !['precision','impact','economy','composed'].includes(prepared.mode)||q.variationMode!==prepared.mode||
  !int(prepared.stamina,0,100000)||prepared.source!==undefined&&prepared.source!==source))return null;
 if(q.variationMode!==undefined){
  if(!candidate||id!=='arcane_spark'||!['precision','impact','economy','composed'].includes(q.variationMode)||
   (prepared===null&&(q.variationMode!=='economy'||available>=spec.mana)))return null;
  const base=history.find(x=>x.seal===q.baseTechniqueSeal),direct=[3,4].includes(q.compositionProtocol);
  if(direct?(q.variationMode!=='composed'||q.baseTechniqueSeal!==null||prepared?.source!==source||
   (q.compositionProtocol===3?(!q.manuscriptGuidance||!eq(q.manuscriptGuidance.composition,q.composition)||q.manuscriptGuidance.techniqueId!==id):(!q.techniqueAptitude||q.manuscriptGuidance!==undefined))):
   (!usable(base)||base.source.variationMode!==undefined||base.source.endMinute>q.startMinute))return null;
  if(!eq(q.variationLaw,variationLaw(q.variationMode,q.composition,id,q.compositionProtocol)))return null;
  const variant=q.variationLaw;
  variationMode=variant.mode;damage=form.damage+variant.damageDelta;modifierDelta=variant.modifierDelta;
  extraStamina=variant.extraStamina??1;
  law=variant.formula?{...variant.formula,mana:spec.mana+variant.extraEnergy}:{...spec,mana:spec.mana+variant.extraEnergy};
  if(prepared!==null&&prepared.stamina<extraStamina)return null;
  if(q.variationMode==='composed'&&!require('./creation-design').arcaneCompositionFits(stage,variant))return null;
 }
 if(!int(available,law.mana)||capacity.maxComplexity<law.complexity||capacity.loadTolerance<law.load)return null;
 return {castingDC:law.castingDC,manaCost:law.mana,
  ...(id==='arcane_spark'?{damage,offM:form.magnitude,nonlethal:true}:{wardSteps:3,wardMagnitude:form.magnitude}),
  ...(variationMode?{variationMode}:{}),
  ...(prepared!==null?{preparedVariation:prepared.mode,modifierDelta,extraStamina}:{}) ,...(q.variationMode==='composed'?{composition:structuredClone(q.composition)}:{})};
}
function selectCastTerms(history,id,minute,stage,available,candidate,prepared=null){
 // Explicit independently readied variation: do not silently substitute
 // another spell when the witnessed form is unaffordable or unknown.
 if(prepared!==null){
  const matches=history.filter(x=>x.source.techniqueId===id&&x.source.variationMode===prepared.mode&&x.source.learned===true),
   selected=prepared.source!==undefined?matches.find(x=>x.seal===prepared.source):prepared.mode==='composed'?(matches.length===1?matches[0]:null):matches[0];
  const terms=selected&&castTerms(history,id,selected.seal,minute,stage,available,candidate,prepared);
  return terms?{source:selected.seal,...terms}:null;
 }
 const base=history.find(x=>x.source.techniqueId===id&&x.source.variationMode===undefined&&x.source.learned===true&&
  (x.source.studyDay===Self.DAYS||candidate&&x.source.capabilityProtocol===1));
 const normal=base&&castTerms(history,id,base.seal,minute,stage,available,candidate);
 if(normal)return {source:base.seal,...normal};
 if(candidate&&id==='arcane_spark'&&base){
  const lower=history.find(x=>x.source.variationMode==='economy'&&x.source.baseTechniqueSeal===base.seal&&x.source.learned===true);
  const terms=lower&&castTerms(history,id,lower.seal,minute,stage,available,candidate);
  if(terms)return {source:lower.seal,...terms};
 }
 return null;
}
function profile(s,p,id){
 if(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(p?.mechanicalFoundation?.congenitalPhenotype))throw Error('Original Void-Load physiology lacks the ordinary external Mana conduit');
 const v=require('./independent-arcane-external-mana').techniqueAccount(s,p)?.v;
 if(!v)throw Error('No verified originally learned independent Arcane form');
 const readied=s.mechanicsVersion===2&&id==='arcane_spark'?['precision','impact','economy'].filter(mode=>
  s.chatRuntime?.scene?.includes(p.name+' prepares Arcane Spark beside the player ('+mode+')')):[];
 if(readied.length>1)throw Error('Only one independently readied Spark form can be committed');
 const prepared=readied.length?{mode:readied[0],stamina:s.table?.combatants?.['npc_'+p.id]?.stamina}:null;
 const terms=selectCastTerms(rows(p),id,s.world.minutes,v.stage,v.mana,s.mechanicsVersion===2,prepared);
 if(!terms)throw Error('Actual Arcane capacity, learned form and Mana are required');
 return {techniqueId:id,route:'independent',...terms,
  modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+(s.mechanicsVersion===2?2*require('./independent-candidate-skills').at(p,'arcane',s.world.minutes).rank:0)+(terms.modifierDelta||0),
  noAutomaticCombatAction:true};
}
module.exports={ORIGIN,rows,plan,studyCost,candidateStudyPlan,compositionPlan,familyCompositionPlan,selectGuidedComposition,architectureCompositionPlan,autonomousCompositionPlan,formula,practical,verifyRow,afterDaily,privateStatus,privateVariations,historicalLearned,castTerms,selectCastTerms,profile};
