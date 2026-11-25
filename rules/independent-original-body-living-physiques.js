'use strict';
// Source-backed individual Blood V, Adaptive VI and Evolved VII work.
// Original V and VI can develop after Organ III in either order. VII needs
// the actual earned IV, V and VI proofs. Forming VI or VII does NOT start
// an adaptive transformation, grant upkeep, free tissue abilities or traits.
const Crypto=require('node:crypto'),E=require('../engine'),Core=require('./core'),
 Combat=require('./combat'),World=require('./world'),Health=require('./unified'),
 PC=require('./body-living-physiques'),Law=require('./body-shared-original-living-physique'),
 Three=require('./independent-original-body-organ-cycle-three'),
 Four=require('./independent-original-body-nerve-sense-four'),
 Early=require('./independent-original-discipline-preparation'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Lives=require('../world/independent-person-lives'),Presence=require('../world/person-presence'),
 Places=require('../world/lived-places');
const Custody=require('./independent-material-custody'),Depth=require('./body-functional-depth'),Private=require('./independent-body-private-practice');
const ORIGIN='source-earned-independent-witnessed-living-physique-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(x,a=0,b=1000000000)=>Number.isInteger(x)&&x>=a&&x<=b,
 text=(v,min=25)=>typeof v==='string'&&v.trim().length>=min&&v.length<=900,
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const prior=p=>p?.originalBodyOrganCycleThree?.completed?
 p.originalBodyOrganCycleThree.originalCycleThreeSourceHash:null;
const kindOf=w=>({[PC.MAP]:'map',[PC.WORK]:'work',[PC.CARE]:'care',
 [PC.FORM]:'form',[PC.REPEAT]:'repeat',[PC.TISSUE]:'tissue-map',
 [PC.TISSUE_WORK]:'tissue-work',[PC.TISSUE_CARE]:'tissue-care',[PC.SUSTAIN]:'sustain'})[w?.details?.origin];
function witnessValid(w,p,cycle,kind,site,minute){
 const d=w?.details,sp=Law.SPEC[cycle];
 if(!sp||w?.type!=='story'||typeof w.text!=='string'||!w.text.trim()||
  w.day!==Math.floor(minute/1440)+1||w.time!==E.clock({world:{minutes:minute}})||
  d?.actorId!==p.actorId||d.location!==site||d.cycle!==cycle||kindOf(w)!==kind)
  return false;
 if(kind==='map')return typeof d.designId==='string'&&/^[a-z][a-z0-9_-]{2,75}$/.test(d.designId)&&
  ['method','actualTissues','metabolicSupport','failureLimit','reversion',
   'independentCountertest',...sp.sources].every(k=>text(d[k]));
 if(kind==='sustain')return cycle===7&&['actualMetabolicDemand','independentFailureLimit','observedFoodCompatibility'].every(k=>text(d[k]))&&int(d.supportedMinutes,1,1000000);
 if(kind==='tissue-map')return /^[a-z][a-z0-9_-]{2,75}$/.test(d.tissueId||'')&&
  ['tissue','realFunction','metabolicTradeoff','failureLimit','observedTissue','independentCountertest'].every(k=>text(d[k]));
 if(kind==='tissue-work'||kind==='tissue-care')return /^[a-z][a-z0-9_-]{2,75}$/.test(d.tissueId||'')&&
  ['observedResponse','physicalLimit'].every(k=>text(d[k]));
 if(kind==='work'||kind==='care')
  return ['observedBodyResponse','physicalLimit'].every(k=>text(d[k]));
 if(kind==='form')return ['integratedFunction','failureCounter','metabolicTradeoff'].every(k=>text(d[k]));
 return kind==='repeat'&&['observedWholeBodyResponse','independentFailureLimit',
  'metabolicDemand','targetedTissues'].every(k=>text(d[k]));
}
function support(p,cycles,cycle,day){
 if(cycle!==7)return null;
 const n=p.originalBodyNerveSenseFour,
  win=n?.sessions?.find(x=>x.seal===n.completionSourceHash);
 if(!n?.completed||!win||win.source.day>=day||
  !cycles[5]?.completed||!cycles[6]?.completed)return null;
 return {nerve:n.completionSourceHash,blood:cycles[5].formationSourceHash,
  adaptive:cycles[6].formationSourceHash};
}
const tissueKind=k=>['tissue-map','tissue-work','tissue-care'].includes(k);
const mapKind=k=>k==='map'||k==='tissue-map';
const individualTissue=(r,w)=>r?.tissues?.find(t=>t.id===(w?.details?.tissueId??w?.tissueId));
function eligible(cycles,cycle,kind,w){
 const r=cycles[cycle];if(kind==='map')return !r;
 if(!r)return false;
 if(kind==='sustain')return cycle===7&&r.completed;
 if(tissueKind(kind)){const t=individualTissue(r,w);
  return kind==='tissue-map'?!t&&(r.tissues?.length||0)<180:
   !!t&&(kind==='tissue-work'?t.strain<5:t.strain>0);}
 if(kind==='work')return !r.completed&&(r.physiology?!Depth.ready(r.physiology):r.points<Law.GOAL)&&r.strain<5;
 if(kind==='care')return r.strain>0;
 if(kind==='form')return !r.completed&&(r.physiology?Depth.ready(r.physiology)&&r.strain<=2:Law.ready(r.points,r.strain));
 return kind==='repeat'&&r.completed&&r.strain<=2;
}
function blank(){return {points:0,strain:0,completed:false,formationSourceHash:null,mapSourceHash:null};}
function state(r){return r?structuredClone(r):null;}
function decisionSpec(p,cycle,kind,strain,rank=0){
 return mapKind(kind)?{dc:null,cost:0,modifier:0}:
  kind==='sustain'?Law.sustainSpec(p.mechanicalFoundation.baselineAttributes.con,rank,strain):
  Law.checkSpec(cycle,kind==='tissue-work'?'work':kind==='tissue-care'?'care':kind,
   p.mechanicalFoundation.baselineAttributes.con,rank,strain);
}
const checkRecord=Core.compactCheckRecord;
function update(r,kind,check,response=null){
 let injury=false,gain=0;
 if(kind==='work'){
  const n=Law.workState(r.points,r.strain,check);
  r.points=response?(r.physiology?Depth.apply(r.physiology,response):response.next/1000):n.points;r.strain=n.strain;injury=n.strainAdded>0;
 }else if(kind==='care')r.strain=Law.repaired(r.strain,check);
 else if(kind==='repeat'){
  if(check.degree==='severe failure'){r.strain=Math.min(100,r.strain+3);injury=true;}
 }else if(kind==='form'&&check.success)r.completed=true;
 return {injury};
}
// Individual tissue work is deliberately uncapped, unlike the six-point
// whole-body cycle. It cannot complete a cycle or grant its capacity.
function mapTissue(r,w,seal){
 const d=w.details,t={id:d.tissueId,tissue:d.tissue.trim(),realFunction:d.realFunction.trim(),
  metabolicTradeoff:d.metabolicTradeoff.trim(),failureLimit:d.failureLimit.trim(),
  mapSourceHash:seal,points:0,strain:0};
 (r.tissues||=[]).push(t);
}
function updateTissue(t,kind,check){
 if(kind==='tissue-care'){t.strain=Law.repaired(t.strain,check);return false;}
 if(check.success)t.points+=Core.progress(check.degree);
 if(check.degree==='severe failure'){t.strain=Math.min(100,t.strain+3);return true;}
 return false;
}
const tissueView=t=>t?{id:t.id,points:t.points,strain:t.strain,mapSourceHash:t.mapSourceHash}:null;
// Exclude receipt seals when comparing pre/post mechanical values; the
// winning receipt itself is separately referenced and checked.
function publicState(r){
 if(!r)return null;
 return {points:r.points,strain:r.strain,completed:r.completed,...(r.physiology?{physiology:structuredClone(r.physiology)}:{})};
}
// A daily choice can exercise a previously mapped individual tissue
// design. It cannot generate new anatomy, a new exposure or a food source.
function privatePlan(p,cycles,history,day,site){
 const maps=history.filter(x=>x.source.kind==='map'&&x.source.accepted);
 for(const map of maps){
  const c=map.source.cycle,r=cycles[c],sp=Depth.SPEC[c];
  if(!r||r.completed||!r.physiology||!sp||map.source.site!==site||r.mapSourceHash!==map.seal||
   c===7&&!support(p,cycles,c,day))continue;
  const kind=r.strain>2?'care':Depth.ready(r.physiology)?'form':'work';
  if(!eligible(cycles,c,kind,null))continue;
  // VI must first experience real exposure and finally prove the full
  // environmental response. Safe private reversion is possible in between.
  if(c===6&&(kind==='form'||kind==='work'&&!r.physiology.load))continue;
  const trial=kind==='work'?(r.physiology.load?sp.recovery:sp.load):null;
  const minutes=kind==='work'?Math.min(30,r.physiology.load?.observedLoadMinutes??30):null;
  return {protocol:'source-owned-private-body-physiology-operation-v1',cycle:c,kind,
   mapSeal:map.seal,physiologyScope:structuredClone(r.physiology.scope),
   ...(trial?{biologicalTrial:trial,observedLoadMinutes:minutes}:{}),
   ...(c===7?{branchSources:support(p,cycles,c,day)}:{}),noUnownedEnergyOrSpeciesChange:true,noNewAnatomyOrExternalExposure:true};
 }
 return null;
}
// Separately versioned retained tissue exercises; keep every older
// whole-body selection and replay rule unchanged. No new tissue mapping
// or environmental exposure is implied by a private internal exercise.
function privateTissuePlan(p,cycles,history,day,site){
 const candidates=[];
 for(const map of history.filter(x=>x.source.kind==='tissue-map'&&x.source.accepted&&x.source.site===site)){
  const c=map.source.cycle,r=cycles[c],t=individualTissue(r,map.source.witness);
  if(!r||!t||t.mapSourceHash!==map.seal||c===7&&!support(p,cycles,c,day))continue;
  const kind=t.strain>0?'tissue-care':'tissue-work';
  // Unformed cycles retain their actual whole-body development priority;
  // an Adaptive VI load is an external biological exposure, not a drill.
  if(kind==='tissue-work'&&(!r.completed||c===6))continue;
  const d={protocol:'source-owned-private-individual-tissue-v1',cycle:c,kind,tissueId:t.id,
   mapSeal:map.seal,cycleMapSeal:r.mapSourceHash,formationSeal:r.formationSourceHash,
   tissue:t.tissue,realFunction:t.realFunction,metabolicTradeoff:t.metabolicTradeoff,failureLimit:t.failureLimit,
   noNewAnatomyOrExternalExposure:true,noAdditionalCapacityOrTechnique:true};
  if(!eligible(cycles,c,kind,d))continue;
  const last=history.findLast(x=>x.source.cycle===c&&['tissue-work','tissue-care'].includes(x.source.kind)&&
   (x.source.witness?.details?.tissueId??x.source.privateExercise?.tissueId)===t.id);
  candidates.push({exercise:d,repair:kind==='tissue-care',last:last?last.source.minute+last.source.actualMinutes:-1});
 }
 candidates.sort((a,b)=>Number(b.repair)-Number(a.repair)||a.last-b.last);
 return candidates[0]?.exercise??null;
}
function verify(s,p,through=null){
 const r=p?.originalBodyLivingPhysiques;if(r===undefined)return through===null;
 const organ=prior(p),body=s.table?.combatants?.['npc_'+p.id],
  w=Realm.peek(s),life=w?.independentPersonLives?.people?.[p.id];
 if(!organ||!Three.verify(s,p)||!Four.verify(s,p)||!Early.verify(s,p)||
  !body?.npcOrigin?.seal||!life||!Lives.verifyEntry(w,life)||!Health.currentNpcWoundCondition(s,p.actorId)||
  !r||r.origin!==ORIGIN||r.organSourceHash!==organ||
  !Array.isArray(r.sessions)||!r.sessions.length||r.sessions.length>480)return false;
 const candidate=s.mechanicsVersion===2;let shared=null;try{if(candidate)shared=require('./independent-candidate-skills').timeline(p);}catch{return false;}
 const organRow=p.originalBodyOrganCycleThree.sessions?.find(x=>x.seal===organ);
 if(candidate&&(!organRow||!organRow.source.completedAfter||!Number.isSafeInteger(organRow.source.startMinute+organRow.source.actualMinutes)))return false;
 const sim={},used=new Set(),history=[];let lastDay=p.originalBodyOrganCycleThree.lastAttemptDay,lastEnd=candidate?organRow.source.startMinute+organRow.source.actualMinutes:0;
 for(const row of r.sessions){
  const q=row?.source,cycle=q?.cycle,sp=Law.SPEC[cycle],sh=q?.shift,offscreen=q?.offscreenOpportunity!==undefined;
  if(!q||!sp||q.origin!==ORIGIN||row.seal!==hash(q)||
   q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   q.foundationSeal!==p.mechanicalFoundation.seal||q.combatSeal!==body.npcOrigin.seal||
   q.organSourceHash!==organ||!int(q.day)||q.day<lastDay||q.day===lastDay&&!(candidate&&q.kind==='sustain'&&q.upkeepProtocol===1)||
   (!(candidate&&q.kind==='sustain'&&q.upkeepProtocol===1)&&p.originalBodyNerveSenseFour?.sessions.some(x=>x.source.day===q.day))||
   !int(q.minute,lastEnd,s.world.minutes)||Math.floor(q.minute/1440)!==q.day||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   used.has(q.witnessHash)||
   (offscreen?(!Private.evidence(s,p,q,require('../world/independent-original-power-days'))||!eq(q.privateExercise?.protocol==='source-owned-private-individual-tissue-v1'?privateTissuePlan(p,sim,history,q.day,q.site):privatePlan(p,sim,history,q.day,q.site),q.privateExercise)||q.privateExercise?.kind!==q.kind||q.privateExercise?.cycle!==cycle||q.plannedMinutes!==(q.kind==='form'?90:60)):
    q.privateExercise!==undefined||q.witnessHash!==hash(q.witness)||!witnessValid(q.witness,p,cycle,q.kind,q.site,q.minute)||candidate&&!Depth.valid(cycle,q.kind,q.witness.details,sim[cycle]?.physiology,q.plannedMinutes))||
   !eligible(sim,cycle,q.kind,q.witness??q.privateExercise)||!eq(q.before,publicState(sim[cycle]))||
   (tissueKind(q.kind)&&!eq(q.tissueBefore,tissueView(individualTissue(sim[cycle],q.witness??q.privateExercise))))||
   !eq(q.supportingProof,support(p,sim,cycle,q.day))||
   (cycle===7&&!q.supportingProof)||
   q.mapSourceHash!==(sim[cycle]?.mapSourceHash??null)||
   q.originalFormationProof!==(['repeat','sustain'].includes(q.kind)?sim[cycle].formationSourceHash:null)||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||!eq(q.woundsBefore,[0,0,0])||
   q.noNewSpeciesTraitOrAdaptiveExpressionOrTechnique!==true)return false;
  const rr={rngState:q.rngBefore},map=mapKind(q.kind),tissue=tissueKind(q.kind),upkeep=candidate&&q.kind==='sustain'&&q.upkeepProtocol===1;
  if(q.upkeepProtocol!==undefined&&!upkeep||upkeep&&(q.skillBefore!==undefined||q.skillAfter!==undefined||p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+q.actualMinutes)))return false;
  if(q.choice!==Core.die(rr,100)||q.accepted!==(q.choice<=q.chance)||
   (map?q.plannedMinutes!==0:!int(q.plannedMinutes,['form','repeat'].includes(q.kind)?30:15,480))||
   q.minute%1440<480||q.minute%1440+Math.max(5,q.plannedMinutes)>1080)return false;
  const skill=candidate?shared.before('survival',q.minute):null,rank=candidate?skill.rank:0;
  if(candidate?(q.candidateSkillRank!==rank||(!q.accepted||map)&&(q.skillBefore!==undefined||q.skillAfter!==undefined)||(!q.accepted||q.kind!=='work')&&q.candidateResponse!==undefined):q.candidateSkillRank!==undefined||q.candidateResponse!==undefined)return false;
  const mode=decisionSpec(p,cycle,q.kind,(tissue?individualTissue(sim[cycle],q.witness??q.privateExercise)?.strain:sim[cycle]?.strain)||0,rank);
  if(q.situationalProtocol!==undefined){try{mode.dc=require('./situational-difficulty').witnessed(mode.dc,q,candidate);}catch{return false;}}
  let check=null,spent=0,injury=false,gain=0;
  if(q.accepted){
   if(q.kind==='map'){sim[cycle]=blank();sim[cycle].mapSourceHash=row.seal;if(candidate)sim[cycle].physiology=Depth.initial(cycle,q.witness.details);}
   else if(q.kind==='tissue-map')mapTissue(sim[cycle],q.witness,row.seal);
   else{
    spent=mode.cost;check=checkRecord(Core.die(rr,20),mode);
    let response=null;if(candidate&&!upkeep){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillBefore,before)||!eq(q.skillAfter,skill))return false;
     if(q.kind==='work'){response=correction(s,p,cycle,sim[cycle],q.witness?.details??q.privateExercise,Core.resolvedCheck(check.roll,mode.modifier,mode.dc));if(!eq(q.candidateResponse,response))return false;}}
    injury=tissue?updateTissue(individualTissue(sim[cycle],q.witness??q.privateExercise),q.kind,check):update(sim[cycle],q.kind,check,response).injury;
    if(q.kind==='form'&&check.success){gain=sp.bonus;sim[cycle].formationSourceHash=row.seal;}
   }
  }
  if(q.kind==='sustain'&&(q.supportedMinutes!==q.witness.details.supportedMinutes||
   q.maintainedUntil!==Law.sustainedUntil(q.minute,q.plannedMinutes,q.supportedMinutes,!!check?.success)||
   (q.accepted?!Custody.debitProof(s,p,q.foodDebitSeal,{clean_rations:1},'body-upkeep',q.witnessHash,q.minute):q.foodDebitSeal!==null)))return false;
  if(q.actualMinutes!==(q.accepted?(candidate&&map?5:q.plannedMinutes):5)||q.minute+q.actualMinutes>s.world.minutes||
   !eq(q.check,check)||q.rngAfter!==rr.rngState||q.staminaSpent!==spent||
   q.staminaBefore<spent||q.staminaAfter!==q.staminaBefore-spent||
   q.maxAfter!==q.maxBefore+gain||!eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||
   !eq(q.after,publicState(sim[cycle]))||
   (tissue&&!eq(q.tissueAfter,q.kind==='tissue-map'&&q.accepted?
    {...tissueView(individualTissue(sim[cycle],q.witness)),mapSourceHash:null}:
    tissueView(individualTissue(sim[cycle],q.witness??q.privateExercise)))))return false;
  used.add(q.witnessHash);lastDay=q.day;lastEnd=q.minute+q.actualMinutes;history.push(row);
 }
 return eq(r.cycles,sim)&&r.lastAttemptDay===lastDay&&expressionVerify(s,p,r,body,through);
}
// Temporary expression is a distinct action, not another refinement day.
// Formation and current strain are read from the original historical ledger.
const EXPRESSION='source-witnessed-independent-adaptive-expression-v1';
function expressionState(rows,minute){
 let active=null,ready=0,last=null;
 for(const row of rows||[]){
  const q=row.source;
  if(!q.accepted)continue;
  if(q.kind==='assume'){
   active=q.check.success?row:null;ready=q.cooldownUntil;last=row;
  }else{active=null;ready=q.cooldownUntil;}
 }
 return {active:!!active&&minute>=active.source.activeFrom&&minute<active.source.activeUntil,
  activationSeal:active?.seal??null,expiresAtMinute:active?.source.activeUntil??null,
  nextAvailableAtMinute:ready,cooldownRemaining:Math.max(0,ready-minute),
  mentalEffects:Law.ADAPTIVE_MENTAL,noAutomaticResistanceOrImmunity:true};
}
function expressionWitness(w,p,kind,site,minute){
 const d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&!!w.text.trim()&&
  w.day===Math.floor(minute/1440)+1&&w.time===E.clock({world:{minutes:minute}})&&
  d?.actorId===p.actorId&&d.location===site&&d.cycle===6&&
  d.origin===(kind==='assume'?PC.ASSUME:PC.RELEASE)&&
  (kind==='assume'?text(d.environmentObserved)&&text(d.safeReversionCounter)&&int(d.safeMinutes,1,1000000):
   text(d.observedReturn)&&text(d.independentFailureLimit));
}
function historicalAdaptive(r,minute){
 const prior=r.sessions.filter(x=>x.source.cycle===6&&
  x.source.minute+x.source.actualMinutes<=minute);
 const win=prior.find(x=>x.source.kind==='form'&&x.source.accepted&&x.source.check?.success);
 if(!win)return null;
 return {formationSeal:win.seal,strain:prior.at(-1).source.after.strain};
}
const ApplicationMastery=require('./independent-soul-body-application-mastery'),BODY_METHOD='body_adaptive_control';
function historicalAdaptiveTechnique(s,p,minute,seal){
 if(s.mechanicsVersion!==2||!int(minute,0,s.world.minutes)||typeof seal!=='string')return null;
 const rows=p?.originalBodyLivingPhysiques?.expressions||[],row=rows.find(x=>x.seal===seal);
 const composition=ApplicationMastery.completedBodyMethod(rows,row,minute);
 if(!composition||!verify(s,p,seal))return null;
 return {originalSourceHash:seal,learnedAtMinute:row.source.minute+row.source.actualMinutes,composition};
}
// Only first acquisition of a demonstrated method receives a learning
// adjustment. Later ordinary execution relies on the native mastery law.
function bodyLearning(s,p,history,q,live=false){
 const v=ApplicationMastery.variation(q,'body');
 const valid=s.mechanicsVersion===2&&q.kind==='assume'&&v&&v!==false&&
  !history.some(row=>ApplicationMastery.completedBodyMethod(history,row,q.minute)?.method===v.method);
 if(!valid){
  if(q.manuscriptGuidance!==undefined||q.techniqueAptitude!==undefined)throw Error('Unexpected Body technique learning evidence');
  return 0;
 }
 if(!live&&q.manuscriptGuidance===undefined&&q.techniqueAptitude===undefined)return 0;
 const T=require('./technique-architecture'),composition={method:v.method};
 if(live){
  const guidance=T.techniqueGuidance(s,p,BODY_METHOD,'composed',q.minute,composition);
  if(guidance)q.manuscriptGuidance=guidance;
  const proof=T.learningEvidence(s,p,'body',guidance?'acquisition':'invention');
  if(proof)q.techniqueAptitude=proof;
 }
 const proof=q.manuscriptGuidance===undefined?null:T.techniqueGuidance(s,p,BODY_METHOD,'composed',q.minute,composition,q.manuscriptGuidance);
 if(q.manuscriptGuidance!==undefined&&!proof)throw Error('Altered original adaptive control manuscript');
 return (proof?.bonus??0)+T.learningModifier(s,p,'body',proof?'acquisition':'invention',q.techniqueAptitude);
}
function expressionVerify(s,p,r,body,through=null){
 let rows=r.expressions;const candidate=s.mechanicsVersion===2;if(rows===undefined)return through===null;
 if(through!==null){
  if(!candidate||!Array.isArray(rows))return false;
  const i=rows.findIndex(x=>x.seal===through);
  if(i<0||!ApplicationMastery.completedBodyMethod(rows,rows[i],s.world.minutes))return false;
  rows=rows.slice(0,i+1);
 }
 let timeline=null;try{if(candidate)timeline=require('./independent-candidate-skills').timeline(p);}catch{return false;}
 if(!Array.isArray(rows)||rows.length>480)return false;
 const used=new Set(r.sessions.map(x=>x.source.witnessHash)),history=[];
 let end=0;
 for(const row of rows){
  const q=row?.source,sh=q?.shift;
  if(!q||row.seal!==hash(q)||q.origin!==EXPRESSION||
   q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   q.combatSeal!==body.npcOrigin.seal||!['assume','release'].includes(q.kind)||
   !int(q.minute,end,s.world.minutes-1)||q.day!==Math.floor(q.minute/1440)||
   r.sessions.some(x=>x.source.minute<q.minute+1&&x.source.minute+x.source.actualMinutes>q.minute)||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   !expressionWitness(q.witness,p,q.kind,q.site,q.minute)||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||
   !int(q.fatigue,0,100)||q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||q.maxAfter!==q.maxBefore||
   !eq(q.woundsBefore,[0,0,0])||q.mentalEffects!==Law.ADAPTIVE_MENTAL||
   q.noAutomaticResistanceOrAbility!==true)return false;
  const old=expressionState(history,q.minute),earned=historicalAdaptive(r,q.minute),skill=candidate?timeline.before('survival',q.minute):null;
  if(candidate&&(q.actualMinutes!==1||q.candidateSkillRank!==skill.rank||q.witness.details.formationSeal!==earned?.formationSeal||q.witness.details.noNewSpeciesTraitOrAutomaticResistance!==true||q.witness.details.selfOnly!==true)||!candidate&&q.candidateSkillRank!==undefined)return false;
  if(!earned||!eq(earned,q.earned)||q.kind==='assume'&&(old.active||old.cooldownRemaining)||
   q.kind==='release'&&(!old.active||q.activationSeal!==old.activationSeal))return false;
  const roll={rngState:q.rngBefore};
  if(candidate&&q.kind==='release'?(q.choice!==null||q.accepted!==true||q.witness.details.voluntarySelfWithdrawal!==true):q.choice!==Core.die(roll,100)||q.accepted!==(q.choice<=q.chance))return false;
  let check=null,spent=0,injury=false,window=null;
  if(q.masteryProtocol!==undefined&&(!candidate||q.kind!=='assume'||![1,2,3].includes(q.masteryProtocol)||q.masteryProtocol===3&&ApplicationMastery.protocol(q.witness)!==3))return false;
  if(q.masteryProtocol&&ApplicationMastery.variation(q,'body')===false)return false;
  const variant=q.masteryProtocol===3?ApplicationMastery.resolveVariant(history,q,'body'):q.masteryProtocol===2?ApplicationMastery.bodyAdaptation(history,q):undefined;
  if(q.masteryProtocol>1&&!variant)return false;
  const control=q.masteryProtocol?(variant?null:ApplicationMastery.bodyControl(history,q)):undefined;
  if(!eq(q.masteryControl,control)||!eq(q.adaptationResolution,variant))return false;
  let learning;try{learning=bodyLearning(s,p,history,q);}catch{return false;}
  if(q.kind==='assume'){
   if(q.duration!==q.witness.details.safeMinutes||q.activationSeal!==null)return false;
   const mode=Law.adaptiveSpec(q.duration,p.mechanicalFoundation.baselineAttributes.con,skill?.rank??0,earned.strain);
   mode.dc=mode.dc-(control?.controlDC??0)+(variant?.coordinationDC??0);mode.modifier+=learning;
   if(q.staminaBefore<mode.cost)return false;
   if(q.accepted){
    check=checkRecord(Core.die(roll,20),mode);spent=mode.cost;
    injury=check.degree==='severe failure';window=Law.adaptiveWindow(q.minute,q.duration,check.success);
   }
  }else{
   if(q.duration!==null)return false;
   if(q.accepted)window={activeFrom:null,activeUntil:null,cooldownUntil:Law.releaseCooldown(q.minute)};
  }
  if(candidate&&check){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillBefore,before)||!eq(q.skillAfter,skill))return false;}else if(q.skillBefore!==undefined||q.skillAfter!==undefined)return false;
  if(!eq(q.check,check)||q.rngAfter!==roll.rngState||q.staminaSpent!==spent||
   q.staminaAfter!==q.staminaBefore-spent||!eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||
   q.activeFrom!==(window?.activeFrom??null)||q.activeUntil!==(window?.activeUntil??null)||
   q.cooldownUntil!==(window?.cooldownUntil??null))return false;
  used.add(q.witnessHash);history.push(row);end=q.minute+1;
 }
 return true;
}
function expression(s,{actorId,witnessIndex,minutes,...extra}={},kind){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1))throw Error('Original independent adaptive expression accepts actorId, witnessIndex and measured duration only');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],r=p?.originalBodyLivingPhysiques,
  start=s.world.minutes,day=Math.floor(start/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,start%1440),
  witness=structuredClone(s.log[witnessIndex]),earned=r&&historicalAdaptive(r,start);
 if(!p||!People.verify(w,p)||p.status!=='active'||!earned||!verify(s,p)||
  !present?.presence||body?.npcOrigin?.actorId!==actorId||!Places.location(s)||
  s.battle||s.encounter||body.status!=='ok'||body.stamina<1||body.wounds.some(x=>x!==0)||
  !expressionWitness(witness,p,kind,site,start)||
  (kind==='assume'?minutes!==witness.details.safeMinutes:minutes!==undefined))
  throw Error('Actual present uninjured adult with verified Adaptive VI and fresh measured original witness required');
 if(candidate&&(!require('./independent-candidate-skills').verifySources(s,p)||(kind==='assume'&&Early.candidateUsedDay(p)>=day)||s.table?.activeTacticalPursuit||witness.details.formationSeal!==earned.formationSeal||witness.details.noNewSpeciesTraitOrAutomaticResistance!==true||witness.details.selfOnly!==true||kind==='release'&&witness.details.voluntarySelfWithdrawal!==true))throw Error('Exact earned Adaptive VI scope and unused independent discipline day required');
 const skill=candidate?require('./independent-candidate-skills').at(p,'body',start):null;
 const rows=r.expressions||[],witnessHash=hash(witness),old=expressionState(rows,start);
 if(rows.length>=480||[...rows,...r.sessions].some(x=>x.source.witnessHash===witnessHash)||
  r.sessions.some(x=>x.source.minute<start+1&&x.source.minute+x.source.actualMinutes>start)||
  (kind==='assume'?(old.active||old.cooldownRemaining):!old.active))
  throw Error('Original adaptive expression is active, recovering, unavailable or witness already used');
 const mode=kind==='assume'?Law.adaptiveSpec(minutes,p.mechanicalFoundation.baselineAttributes.con,skill?.rank??0,earned.strain):null;
 const probe={kind,earned,site,witness,duration:minutes,minute:start};
 const protocol=candidate&&mode?ApplicationMastery.protocol(witness):undefined;
 if(protocol&&ApplicationMastery.variation(probe,'body')===false)throw Error('Actual bounded physiological variation and safe limit required');
 const variant=protocol?ApplicationMastery.resolveVariant(rows,probe,'body'):undefined;
 if(protocol>1&&!variant)throw Error('Actual earlier stabilised adaptation and measured combined or changed bounded environment required');
 const mastery=protocol?(variant?null:ApplicationMastery.bodyControl(rows,probe)):undefined;
 if(mode){mode.dc=mode.dc-(mastery?.controlDC??0)+(variant?.coordinationDC??0);mode.modifier+=bodyLearning(s,p,rows,probe,true);}
 if(mode&&body.stamina<mode.cost)throw Error('Actual available Combat Stamina required for measured adaptive duration');
 const rngBefore=p.rngState,chance=Early.chance(p),choice=candidate&&kind==='release'?null:Core.die(p,100),accepted=choice===null||choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds];
 let check=null,spent=0,window=null;
 if(accepted&&mode){
  const roll=Core.check(s,{modifier:mode.modifier,dc:mode.dc,independentRngOwner:p,
   privateDisplay:true,label:p.name+' original witnessed adaptive expression'});
  check=checkRecord(roll.roll,mode);spent=mode.cost;body.stamina-=spent;
  if(check.degree==='severe failure')Combat.harm(s,body,2);
  window=Law.adaptiveWindow(start,minutes,check.success);
 }else if(accepted)window={activeFrom:null,activeUntil:null,cooldownUntil:Law.releaseCooldown(start)};
 const source={origin:EXPRESSION,kind,actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
  minute:start,day,site,shift:structuredClone(present.presence),witness,witnessHash,earned,
  duration:kind==='assume'?minutes:null,activationSeal:kind==='release'?old.activationSeal:null,
  ...(probe.manuscriptGuidance?{manuscriptGuidance:probe.manuscriptGuidance}:{}),...(probe.techniqueAptitude?{techniqueAptitude:probe.techniqueAptitude}:{}),
  rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,accepted,check,
  staminaBefore,staminaSpent:spent,staminaAfter:body.stamina,maxBefore,maxAfter:body.maxStamina,
  woundsBefore,woundsAfter:[...body.wounds],activeFrom:window?.activeFrom??null,
  activeUntil:window?.activeUntil??null,cooldownUntil:window?.cooldownUntil??null,
  mentalEffects:Law.ADAPTIVE_MENTAL,noAutomaticResistanceOrAbility:true};
 if(candidate){source.actualMinutes=1;source.candidateSkillRank=skill.rank;if(kind==='assume'){source.masteryProtocol=protocol;source.masteryControl=mastery;if(protocol>1)source.adaptationResolution=variant;}if(check){source.skillBefore=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(day/6));source.skillAfter=skill;}}
 r.expressions=[...rows,{source,seal:hash(source)}];
 E.advance(s,1);World.finalizeTime(s,start);
 if(!verify(s,p))throw Error('Original independent adaptation failed historical replay');
 return {actorId,independentlyAccepted:accepted,formed:kind==='assume'&&!!check?.success,
  released:kind==='release'&&accepted,elapsedMinutes:1,...expressionState(r.expressions,s.world.minutes)};
}
function correction(s,p,cycle,r,d,check){const R=require('./capability-response');return Depth.response(cycle,r.physiology,d,check,R.profile(s,'tissue',p.actorId).score,R.correction);}
function work(s,{actorId,witnessIndex,minutes,...extra}={}){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1))throw Error('Original witnessed physique accepts actorId, witnessIndex and minutes only');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  start=s.world.minutes,day=Math.floor(start/1440),minute=start%1440,site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute),
  wit=structuredClone(s.log[witnessIndex]),cycle=wit?.details?.cycle,kind=kindOf(wit);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||!life.interests.includes('body')||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !prior(p)||!Three.verify(s,p)||!Four.verify(s,p)||!verify(s,p)||
  !present?.presence||body?.npcOrigin?.actorId!==actorId||
  !Places.location(s)||s.battle||s.encounter||!Health.currentNpcWoundCondition(s,actorId)||
  body.status!=='ok'||body.stamina<1||body.wounds.some(x=>x!==0))
  throw Error('Actual present original Organ III adult, consistent uninjured body and independent individual witness required');
 const r=p.originalBodyLivingPhysiques||{origin:ORIGIN,organSourceHash:prior(p),
  cycles:{},sessions:[],lastAttemptDay:-1},
  map=mapKind(kind),rec=r.cycles[cycle],proof=support(p,r.cycles,cycle,day),
  tissue=tissueKind(kind),individual=individualTissue(rec,wit),
  planned=map?0:minutes??(['form','repeat'].includes(kind)?90:60);
 if(candidate&&!require('./independent-candidate-skills').verifySources(s,p))throw Error('Original candidate Body sources required');
 const upkeep=candidate&&kind==='sustain';
 if((candidate?(upkeep?(!require('./independent-candidate-skills').timeline(p).available(start,start+planned)||s.world.planeId&&s.world.planeId!=='mortal'||p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,start,start+planned)):Early.candidateUsedDay(p)>=day):require('./independent-original-higher-architectures').usedDay(p,day))||
  r.sessions.length>=480)throw Error('Another original personal discipline decision already occupies this day');
 if(!witnessValid(wit,p,cycle,kind,site,start)||!eligible(r.cycles,cycle,kind,wit)||(candidate&&!Depth.valid(cycle,kind,wit.details,rec?.physiology,planned))||
  (cycle===7&&!proof)||r.sessions.some(x=>x.source.witnessHash===hash(wit))||
  (map?minutes!==undefined&&minutes!==0:!int(planned,['form','repeat'].includes(kind)?30:15,480))||
  minute<480||minute+Math.max(5,planned)>1080)
  throw Error('Fresh authentic individual tissue/function witness and original stage prerequisites required; VII requires earned IV, V and VI');
 const skill=candidate?require('./independent-candidate-skills').at(p,'body',start):null,rank=candidate?skill.rank:0;
 const mode=decisionSpec(p,cycle,kind,(tissue?individual?.strain:rec?.strain)||0,rank),contextProof={};
 if(candidate&&wit.details?.difficultyContexts!==undefined){
  const D=require('./situational-difficulty');Object.assign(contextProof,D.protocol(wit.details,candidate));mode.dc=D.witnessed(mode.dc,{...contextProof,witness:wit},candidate);
 }
 if(body.stamina<mode.cost)throw Error('Original physiology procedure requires actual available Combat Stamina');
 if(kind==='sustain'&&!Custody.canConsume(s,p,{clean_rations:1}))throw Error('Actual individually held compatible clean ration required for Evolved VII upkeep');
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  before=publicState(rec),tissueBefore=tissueView(individual),staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds],
  mapSourceHash=rec?.mapSourceHash??null,
  originalFormationProof=['repeat','sustain'].includes(kind)?rec.formationSourceHash:null;
 let check=null,spent=0,foodDebitSeal=null,skillProof=null,response=null;
 if(accepted){
  if(kind==='map'){r.cycles[cycle]=blank();if(candidate)r.cycles[cycle].physiology=Depth.initial(cycle,wit.details);}
  else if(kind==='tissue-map')mapTissue(rec,wit,null);
  else{
   if(kind==='sustain')foodDebitSeal=Custody.consume(s,p,{clean_rations:1},'body-upkeep',wit);
   const roll=Core.check(s,{modifier:mode.modifier,dc:mode.dc,
    independentRngOwner:p,privateDisplay:true,label:p.name+' original '+Law.SPEC[cycle].name+' '+kind});
   check=checkRecord(roll.roll,mode);spent=mode.cost;body.stamina-=spent;
   if(candidate&&!upkeep){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(day/6));skillProof={skillBefore:before,skillAfter:structuredClone(skill)};if(kind==='work')response=correction(s,p,cycle,rec,wit.details,roll);}
   const injury=tissue?updateTissue(individual,kind,check):update(rec,kind,check,response).injury;
   if(injury)Combat.harm(s,body,2);
   if(kind==='form'&&check.success)body.maxStamina+=Law.SPEC[cycle].bonus;
  }
 }
 const q={origin:ORIGIN,actorId,identityOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,combatSeal:body.npcOrigin.seal,
  organSourceHash:r.organSourceHash,cycle,kind,site,shift:structuredClone(present.presence),
  supportingProof:proof,mapSourceHash,originalFormationProof,witness:wit,witnessHash:hash(wit),...contextProof,
  day,minute:start,plannedMinutes:planned,actualMinutes:accepted?(candidate&&map?5:planned):5,
  ...(candidate?{candidateSkillRank:rank,...(skillProof||{}),...(response?{candidateResponse:response}:{})}:{}),
  rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,
  chance,choice,accepted,check,before,after:publicState(r.cycles[cycle]),
  ...(tissue?{tissueBefore,tissueAfter:tissueView(individualTissue(rec,wit))}:{}),
  ...(kind==='sustain'?{...(upkeep?{upkeepProtocol:1}:{}),foodDebitSeal,supportedMinutes:wit.details.supportedMinutes,
   maintainedUntil:Law.sustainedUntil(start,planned,wit.details.supportedMinutes,!!check?.success)}:{}),
  staminaBefore,staminaSpent:spent,staminaAfter:body.stamina,maxBefore,maxAfter:body.maxStamina,
  woundsBefore,woundsAfter:[...body.wounds],noNewSpeciesTraitOrAdaptiveExpressionOrTechnique:true};
 const seal=hash(q);
 if(accepted&&kind==='map')r.cycles[cycle].mapSourceHash=seal;
 if(accepted&&kind==='tissue-map')individualTissue(rec,wit).mapSourceHash=seal;
 if(accepted&&kind==='form'&&check.success)rec.formationSourceHash=seal;
 r.sessions.push({source:q,seal});r.lastAttemptDay=day;p.originalBodyLivingPhysiques=r;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,start);
 if(!verify(s,p))throw Error('Original independent individual physique evidence failed replay');
 return {actorId,cycle,observedAction:kind,independentlyAccepted:accepted,
  formed:r.cycles[cycle]?.completed===true,elapsedMinutes:q.actualMinutes,
  ...(kind==='sustain'?{confirmedMaintenance:!!check?.success,actualRationConsumed:accepted,maintainedUntil:q.maintainedUntil}:{}),
  noNewSpeciesTraitOrAdaptiveExpressionOrTechnique:true};
}
function afterDaily(s,ctx,tissueOnly=false){
 const p=ctx.actor,b=ctx.body,Skills=require('./independent-candidate-skills'),Offscreen=require('../world/independent-original-power-days'),r=p.originalBodyLivingPhysiques;
 if(!r||r.sessions.length>=480||!Private.available(s,ctx,Early,Skills)||!verify(s,p))return null;
 const q=Private.stamp(ctx,Offscreen),exercise=(tissueOnly?privateTissuePlan:privatePlan)(p,r.cycles,r.sessions,q.day,q.site);
 if(!exercise||!Private.evidence(s,p,q,Offscreen)||r.sessions.some(x=>x.source.witnessHash===q.witnessHash))return null;
 const cycle=exercise.cycle,kind=exercise.kind,rec=r.cycles[cycle],tissue=tissueKind(kind),individual=tissue?individualTissue(rec,exercise):null,planned=kind==='form'?90:60,
  skill=Skills.at(p,'body',q.minute),rank=skill.rank,mode=decisionSpec(p,cycle,kind,tissue?individual.strain:rec.strain,rank);
 if(b.stamina<mode.cost||!Skills.timeline(p).available(q.minute,q.minute+planned))return null;
 const rng={rngState:p.rngState},chance=Early.chance(p),choice=Core.die(rng,100),accepted=choice<=chance,
  check=accepted?checkRecord(Core.die(rng,20),mode):null,spent=accepted?mode.cost:0,
  backup=structuredClone(r),bodyBefore=structuredClone(b),logBefore=structuredClone(s.log);
 let skillProof={},response=null;
 if(check){const before=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));skillProof={skillBefore:before,skillAfter:skill};
  if(kind==='work')response=correction(s,p,cycle,rec,exercise,Core.resolvedCheck(check.roll,mode.modifier,mode.dc));}
 Object.assign(q,{origin:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatSeal:b.npcOrigin.seal,
  organSourceHash:r.organSourceHash,cycle,kind,privateExercise:exercise,supportingProof:support(p,r.cycles,cycle,q.day),mapSourceHash:rec.mapSourceHash,originalFormationProof:null,
  plannedMinutes:planned,actualMinutes:accepted?planned:5,candidateSkillRank:rank,...skillProof,...(response?{candidateResponse:response}:{}),
  rngBefore:p.rngState,rngAfter:rng.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,accepted,check,before:publicState(rec),
  staminaBefore:b.stamina,staminaSpent:spent,staminaAfter:b.stamina-spent,maxBefore:b.maxStamina,woundsBefore:[...b.wounds],
  ...(tissue?{tissueBefore:tissueView(individual)}:{}),noNewSpeciesTraitOrAdaptiveExpressionOrTechnique:true});
 try{
  b.stamina=q.staminaAfter;
  if(accepted){const injury=tissue?updateTissue(individual,kind,check):update(rec,kind,check,response).injury;if(injury)Combat.harm(s,b,2,{privateDisplay:true});if(kind==='form'&&check.success)b.maxStamina+=Law.SPEC[cycle].bonus;}
  Object.assign(q,{after:publicState(rec),...(tissue?{tissueAfter:tissueView(individual)}:{}),maxAfter:b.maxStamina,woundsAfter:[...b.wounds]});
  const seal=hash(q);if(kind==='form'&&check?.success)rec.formationSourceHash=seal;r.sessions.push({source:q,seal});r.lastAttemptDay=q.day;p.rngState=q.rngAfter;
  if(!verify(s,p)||!Skills.verifySources(s,p))throw Error('Private body physiology operation failed replay');
 }catch(e){p.originalBodyLivingPhysiques=backup;p.rngState=q.rngBefore;Private.rollback(b,bodyBefore);s.log=logBefore;throw e;}
 return {kind:tissue?'body-private-individual-tissue-operation':'body-private-physiology-operation',system:'body',cycle,independentlyAccepted:accepted,actualOriginalCheck:!!check,formed:rec.completed,actualStaminaSpent:spent,...(tissue?{tissueId:individual.id,operation:kind}:{}),noAdditionalTime:true,noPlayerKnowledge:true};
}
function maintenance(s,r){
 const last=r.sessions.filter(x=>x.source.kind==='sustain'&&x.source.check?.success).at(-1)?.source;
 return {earned:true,permanentConstitution:true,...(s.mechanicsVersion===2?Law.maintenanceScope(r.sessions,s.world.minutes):{currentlyObserved:!!last&&s.world.minutes<=last.maintainedUntil,...(last?{lastSupportedMinute:last.minute+last.actualMinutes,observedSupportUntil:last.maintainedUntil}:{})}),
  noAutoLossOfEarnedAnatomy:true};
}
function readinessContext(s,p){
 const minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,w=Realm.peek(s),
  body=s.table?.combatants?.['npc_'+p.id],life=w?.independentPersonLives?.people?.[p.id],
  present=!!Presence.resolve(w,p.actorId,site,day,minute%1440)?.presence,
  condition=body?Health.currentNpcWoundCondition(s,p.actorId):null,
  conscious=!!body&&body.npcOrigin?.actorId===p.actorId&&body.status==='ok',
  physicalReady=conscious&&!!condition&&body.wounds.every(x=>x===0)&&body.stamina>=1,
  safeNow=physicalReady&&present&&p.status==='active'&&p.ageBand==='adult, exact birthday not established'&&
   !!life&&Lives.verifyEntry(w,life)&&life.interests.includes('body')&&!!Places.location(s)&&!s.battle&&!s.encounter;
 return {minute,day,site,present,physicalReady,safeNow,conscious,stamina:body?.stamina??null,
  ordinaryWorkBlocked:!condition||!!condition.workAndOrdinaryPracticeBlocked,
  rank:require('./independent-candidate-skills').at(p,'body',minute).rank,personalDayAvailable:Early.candidateUsedDay(p)<day};
}
function formationReadiness(p,r,cycle,v,c){
 if(!v.physiology)return null;
 if(v.completed)return {formed:true,nextTrial:null};
 const action=v.strain>=5||Depth.ready(v.physiology)&&v.strain>2?'care':Depth.ready(v.physiology)?'form':'work',
  previewMinutes=action==='form'?30:15,sp=decisionSpec(p,cycle,action,v.strain,c.rank);
 return {formed:false,action,nextTrial:action==='work'?(v.physiology.load?Depth.SPEC[cycle].recovery:Depth.SPEC[cycle].load):null,
  previewMinutes,observedLoadMinutes:v.physiology.load?.observedLoadMinutes??null,
  eligible:eligible(r.cycles,cycle,action,null)&&(cycle!==7||!!support(p,r.cycles,cycle,c.day)),
  safeNow:c.safeNow,physicalReady:c.physicalReady,present:c.present,personalDayAvailable:c.personalDayAvailable,
  windowAvailable:c.minute%1440>=480&&c.minute%1440+previewMinutes<=1080,historyAvailable:r.sessions.length<480,
  staminaRequired:sp.cost,affordable:c.stamina!==null&&c.stamina>=sp.cost,requiresFreshWitness:true,requiresIndependentDecision:true,noSuccessGuaranteed:true};
}
// Existing bounded footing support is an actual use of individual tissue,
// not a new global attribute. Derive eligibility from the same source proof
// used by the original local footing owner, not from a tissue's name.
function tissueReadiness(s,p,cycle,t,c){
 const proof=verifiedFootingProof(p,cycle,t.id,c.minute),action=t.strain>=5?'tissue-care':'tissue-work',
  mode=decisionSpec(p,cycle,action,t.strain,c.rank);
 return {practice:{action,staminaRequired:mode.cost,affordable:c.stamina!==null&&c.stamina>=mode.cost,
  safeNow:c.safeNow,personalDayAvailable:c.personalDayAvailable,requiresFreshWitness:true,requiresIndependentDecision:true},
  footing:{sourceEstablished:!!proof,sourceHash:proof?.sourceHash??null,
   physicalReady:c.conscious&&!c.ordinaryWorkBlocked,present:c.present,
   affordable:c.stamina!==null&&c.stamina>=1,sceneRequired:true,requiresFreshWitness:true,requiresIndependentDecision:true,
   boundedBonus:proof?1:0,staminaWhenAccepted:1,noAutomaticMovementResistanceOrStacking:true}};
}
function adaptiveReadiness(s,p,r,profiles,c){
 const state=expressionState(r.expressions,s.world.minutes),earned=historicalAdaptive(r,s.world.minutes);
 if(!earned)return [];
 return profiles.map(v=>({scope:structuredClone(v.scope),historicalMastery:v.degree,currentControl:v.currentlyApplicable,
  sameLocalSite:v.scope.site===c.site,physicalReady:c.physicalReady,present:c.present,
  personalDayAvailable:c.personalDayAvailable,active:state.active,cooldownRemaining:state.cooldownRemaining,
  testedEnvelopes:v.tested.map(x=>{const sp=Law.adaptiveSpec(x.heldMinutes,p.mechanicalFoundation.baselineAttributes.con,c.rank,earned.strain);
   return {heldMinutes:x.heldMinutes,...(x.variation?{variation:x.variation}:{}),staminaRequired:sp.cost,
    affordable:c.stamina!==null&&c.stamina>=sp.cost};}),
  requiresFreshWitness:true,requiresIndependentDecision:true,noAutomaticResistanceOrImmunity:true}));
}
function privateStatus(s,p){
 if(!verify(s,p))throw Error('Original individual Body physique evidence altered');
 const r=p.originalBodyLivingPhysiques,candidate=s.mechanicsVersion===2,context=candidate&&r?readinessContext(s,p):null,
  profiles=candidate?ApplicationMastery.bodyProfiles(r?.expressions||[],s.world.minutes):[];
 return {privateToGM:true,...(candidate?{intermediateStages:Depth.intermediates(p,s.world.minutes),scopedMastery:profiles,scopedReadiness:context&&r.cycles?.[6]?.completed?adaptiveReadiness(s,p,r,profiles,context):[]}:{}),cycles:Object.entries(r?.cycles||{}).map(([k,v])=>({
  cycle:Number(k),name:Law.SPEC[k].name,...(v.physiology?{physiology:structuredClone(v.physiology),...(context?{formationReadiness:formationReadiness(p,r,Number(k),v,context)}:{})}:{}),points:v.points,strain:v.strain,completed:v.completed,
  formationSourceHash:v.formationSourceHash,sourceVerifiedCapacityGain:v.completed?Law.SPEC[k].bonus:0,
  individuallyObservedTissues:(v.tissues||[]).map(t=>({id:t.id,tissue:t.tissue,observedFunction:t.realFunction,
   practicePoints:t.points,strain:t.strain,sourceHash:t.mapSourceHash,...(context?{functionalReadiness:tissueReadiness(s,p,Number(k),t,context)}:{}),noAutomaticAbility:true}))})),
  witnessedDecisions:r?.sessions.length||0,
  ...(r?.cycles?.[6]?.completed?{currentAdaptiveExpression:expressionState(r.expressions,s.world.minutes)}:{}),
  ...(r?.cycles?.[7]?.completed?{constitutionMaintenance:maintenance(s,r)}:{noEvolvedUpkeepEstablished:true})};
}
function verifiedFootingProof(p,cycle,id,minute){
 const rows=p.originalBodyLivingPhysiques.sessions.filter(x=>x.source.cycle===cycle&&
  (x.source.witness?.details?.tissueId??x.source.privateExercise?.tissueId)===id&&x.source.accepted&&
  x.source.minute+x.source.actualMinutes<=minute);
 const last=rows.at(-1),t=last?.source.tissueAfter;
 if(!last||!t||t.points<1||t.strain>=5||!t.mapSourceHash)return null;
 return {kind:'body',cycle,tissueId:id,sourceHash:last.seal,mapSourceHash:t.mapSourceHash};
}
function footingProof(s,p,cycle,id,minute){
 if(!p?.originalBodyLivingPhysiques||!verify(s,p))return null;
 return verifiedFootingProof(p,cycle,id,minute);
}
module.exports={ORIGIN,EXPRESSION,historicalAdaptiveTechnique,verify,afterDaily,afterTissueDaily:(s,ctx)=>afterDaily(s,ctx,true),work:(s,p)=>s.mechanicsVersion===2?Core.atomic(s,t=>work(t,p)):work(s,p),privateStatus,footingProof,
 assume:(s,p)=>s.mechanicsVersion===2?Core.atomic(s,t=>expression(t,p,'assume')):expression(s,p,'assume'),release:(s,p)=>s.mechanicsVersion===2?Core.atomic(s,t=>expression(t,p,'release')):expression(s,p,'release')};
