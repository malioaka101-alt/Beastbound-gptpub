'use strict';
// Master §§17,28–30: constitutional evolution is separate from discipline
// advancement. Existing completed transformations supply actual anatomy.
// The retired prototype supplies DC12/17, moss crystal, 300 minutes and
// stability changes for I/II only. Never convert its obsolete HP arithmetic
// to invented wounds or duplicate already-earned anatomical stat gains.
const E=require('../engine'),C=require('./core'),W=require('./world'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
 Early=require('./independent-original-discipline-preparation'),Custody=require('./independent-material-custody'),
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ORIGIN='source-earned-independent-human-constitutional-evolution-v1',
 WITNESS='witnessed-independent-human-constitutional-clinical-transition-v1',
 MATERIALS=Object.freeze({moss_crystal:1}),MINUTES=300;
function spec(stage,stability,con){
 if(!int(stage,0,1)||!int(stability,65,100)||!int(con,1,30))return null;
 return {dc:12+5*stage,modifier:Math.floor((con-10)/2)+Math.floor(stability/30),
  minutes:MINUTES,materials:{...MATERIALS}};
}
function consequence(stage,stability,check){
 if(!check)return {stage,stability};
 return {stage:stage+(check.success?1:0),stability:Math.max(0,stability-(check.success?3:7))};
}
const end=q=>q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
function priorRows(rows,minute){return (rows||[]).filter(x=>int(end(x.source),0,minute));}
// Identify exact paid, source-verified milestones at the clinical minute.
// Do not infer physiology from a rank label, elapsed age, or current stats.
function evidence(s,p,minute){
 const out=[],add=(kind,seal)=>{if(typeof seal==='string'&&/^[a-f0-9]{64}$/.test(seal))out.push({kind,seal});};
 if(p.originalMeridianGates?.gates?.length&&require('../world/independent-meridian-gates').verify(s,p)){
  const r=p.originalMeridianGates,g=r.gates.filter(x=>x.day<Math.floor(minute/1440));
  if(g.length>=1)add('opened-gate',g[0].sourceHash);
  if(g.length>=18)add('eighteen-opened-gates',g[17].sourceHash);
 }
 if(Early.verify(s,p)){
  for(const system of ['body','soul','arcane']){
   const seal=system==='arcane'?p.originalArcaneCore?.originalCircleOneSourceHash:p.originalFirstPowerMilestones?.[system]?.originalSourceHash;
   if(seal&&priorRows(p.originalEarlyDisciplinePreparation?.[system]?.sessions,minute).some(x=>x.seal===seal))
    add({body:'body-cycle-one',soul:'soul-perception',arcane:'arcane-circle-one'}[system],seal);
  }
 }
 const matrix=p.originalArcaneMatrix;
 if(matrix?.completed&&require('./independent-original-arcane-matrix-three').verify(s,p)){
  const win=priorRows(matrix.sessions,minute).find(x=>x.source.stageAfter===3);
  if(win)add('arcane-circle-three',win.seal);
 }
 const organ=p.originalBodyOrganCycleThree;
 if(organ?.completed&&require('./independent-original-body-organ-cycle-three').verify(s,p)&&
  priorRows(organ.sessions,minute).some(x=>x.seal===organ.originalCycleThreeSourceHash))
  add('body-cycle-three',organ.originalCycleThreeSourceHash);
 const lineage=p.originalOriginIntegrations;
 if(lineage&&require('./independent-original-origin-integration').verify(s,p)){
  const stable=priorRows(lineage.rows,minute).filter(x=>x.source.step===8&&x.source.check?.success);
  if(stable.length)add('stable-origin-trait',stable[0].seal);
  if(stable.length>=2)add('two-stable-origin-traits',stable[1].seal);
 }
 return out;
}
function eligible(stage,proof){
 return stage===0?proof.some(x=>['opened-gate','body-cycle-one','soul-perception','arcane-circle-one','stable-origin-trait'].includes(x.kind)):
  stage===1?proof.some(x=>['eighteen-opened-gates','arcane-circle-three','body-cycle-three','two-stable-origin-traits'].includes(x.kind)):false;
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&prose(w.text)&&w.text.includes(p.name)&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===WITNESS&&d.actorId===p.actorId&&d.location==='academy'&&
  d.targetStage===q.stageBefore+1&&q.evidence.some(x=>x.seal===d.anatomySourceSeal)&&
  eligible(q.stageBefore,q.evidence.filter(x=>x.seal===d.anatomySourceSeal))&&
  prose(d.actualPermanentPhysiologicalChange)&&prose(d.independentClinicalCountertest)&&
  prose(d.metabolicConsequences)&&prose(d.failureLimit)&&prose(d.supervision)&&
  d.noAutomaticRankConversion===true&&d.noCompelledTransformation===true;
}
function checkFrom(rng,sp){
 const roll=C.die(rng,20),naturalBonus=C.naturalAdjustment(roll),total=roll+sp.modifier+naturalBonus,
  margin=total-sp.dc,degree=C.degree(margin);
 return {dice:[roll],roll,modifier:sp.modifier,dc:sp.dc,total,margin,degree,success:margin>=0,progress:C.progress(degree),naturalBonus};
}
function replay(s,p){
 const l=p?.originalHumanEvolution;
 if(l===undefined)return {stage:0,stability:E.HUMAN_ORIGIN_BASELINE.evolutionStability};
 if(l.origin!==ORIGIN||!Array.isArray(l.rows)||!l.rows.length||l.rows.length>480)return null;
 const body=s.table?.combatants?.['npc_'+p.id],used=new Set();
 let state={stage:0,stability:E.HUMAN_ORIGIN_BASELINE.evolutionStability},endAt=-1,lastDay=-1;
 for(const row of l.rows){
  const q=row?.source;
  if(!q||q.origin!==ORIGIN||q.kind!=='transition'||hash(q)!==row.seal||
   q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.combatSeal!==body?.npcOrigin?.seal||
   q.site!=='academy'||!int(q.minute,endAt+1,s.world.minutes)||!int(q.day,lastDay+1)||
   q.day!==Math.floor(q.minute/1440)||q.stageBefore!==state.stage||q.stabilityBefore!==state.stability||
   !eq(q.evidence,evidence(s,p,q.minute))||!eligible(state.stage,q.evidence)||!witnessValid(p,q)||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !eq(q.woundsBefore,[0,0,0])||!int(q.staminaBefore,1,q.maxStamina)||
   q.staminaBefore<Math.ceil(q.maxStamina*.75)||
   q.noDuplicateAnatomyOrLegacyHP!==true)return null;
  const sp=spec(state.stage,state.stability,p.mechanicalFoundation.baselineAttributes.con),rng={rngState:q.rngBefore};
  if(!sp||!eq(sp,q.law)||C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance))return null;
  const check=q.accepted?checkFrom(rng,sp):null;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||
   (q.accepted?!Custody.debitProof(s,p,q.materialDebitSeal,MATERIALS,'human-evolution',q.witnessHash,q.minute):q.materialDebitSeal!==null))return null;
  state=consequence(state.stage,state.stability,check);
  if(!eq(q.after,state)||q.actualMinutes!==(q.accepted?MINUTES:5)||q.minute+q.actualMinutes>s.world.minutes)return null;
  used.add(q.witnessHash);lastDay=q.day;endAt=q.minute+q.actualMinutes;
 }
 return l.stage===state.stage&&l.stability===state.stability?state:null;
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function attempt(s,{actorId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Actual independent human and fresh individual clinical witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||site!=='academy'||body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||
  body.wounds.some(x=>x!==0)||body.stamina<Math.ceil(body.maxStamina*.75)||s.battle||s.encounter||
  !require('./unified').currentNpcWoundCondition(s,actorId)||
  require('./independent-original-higher-architectures').usedDay(p,day))throw Error('Safe present recovered adult and unused supervised clinical day required');
 const state=replay(s,p),l=p.originalHumanEvolution||{origin:ORIGIN,stage:0,stability:100,rows:[]};
 if(!state||state.stage>=2||l.rows.length>=480||l.rows.some(x=>x.source.witnessHash===hash(witness))||
  minute%1440+MINUTES>1080||minute%1440<480)throw Error('Original supported first two constitutional transitions and fresh clinical evidence required');
 const law=spec(state.stage,state.stability,p.mechanicalFoundation.baselineAttributes.con),
  q={origin:ORIGIN,kind:'transition',actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
   site,minute,day,shift:structuredClone(present.presence),stageBefore:state.stage,stabilityBefore:state.stability,
   evidence:evidence(s,p,minute),witness,witnessHash:hash(witness),law,
   woundsBefore:[...body.wounds],staminaBefore:body.stamina,maxStamina:body.maxStamina,noDuplicateAnatomyOrLegacyHP:true};
 if(!law||!eligible(state.stage,q.evidence)||!witnessValid(p,q)||!Custody.canConsume(s,p,MATERIALS))
  throw Error('Actual transformative clinical evidence, sufficient stability and individually held Moss Crystal required');
 q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;q.chance=Early.chance(p);
 q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;q.check=null;q.materialDebitSeal=null;
 if(q.accepted){
  q.materialDebitSeal=Custody.consume(s,p,MATERIALS,'human-evolution',witness);
  q.check=C.check(s,{modifier:law.modifier,dc:law.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original supervised constitutional transition'});
 }
 q.rngAfter=p.rngState;q.after=consequence(state.stage,state.stability,q.check);q.actualMinutes=q.accepted?MINUTES:5;
 l.rows.push({source:q,seal:hash(q)});l.stage=q.after.stage;l.stability=q.after.stability;p.originalHumanEvolution=l;
 E.advance(s,q.actualMinutes);W.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original human constitutional transition failed replay');
 return {actorId,independentlyAccepted:q.accepted,transformed:!!q.check?.success,elapsedMinutes:q.actualMinutes,
  stage:l.stage,stageName:E.STAGES[l.stage],privateToGM:true,noAutomaticCultivationRank:true};
}
function privateStatus(s,p){
 const state=replay(s,p);if(!state)throw Error('Original independent constitutional evolution history altered');
 return {...state,name:E.STAGES[state.stage],privateToGM:true,advancedTransitionsImplemented:false,
  originalSourceHash:p.originalHumanEvolution?.rows.findLast(x=>x.source.check?.success)?.seal??null};
}
module.exports={ORIGIN,WITNESS,MATERIALS,MINUTES,spec,consequence,evidence,eligible,verify,attempt,privateStatus};
