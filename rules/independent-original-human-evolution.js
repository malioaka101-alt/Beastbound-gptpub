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
 MATERIALS=Object.freeze({moss_crystal:1}),MINUTES=300,
 ADVANCED='witnessed-independent-human-permanent-constitution-assessment-v1',ASSESS_MINUTES=30;
function spec(stage,stability,con,medicine=0,aptitude=null){
 if(!int(stage,0,1)||!int(stability,65,100)||!int(con,1,30)||!int(medicine,0,5))return null;
 return {dc:12+5*stage,modifier:Math.floor((con-10)/2)+2*medicine+Math.floor(stability/30)+(aptitude?.modifier??0),
  minutes:MINUTES,materials:{...MATERIALS},...(aptitude?{groupedAptitude:aptitude}:{})};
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
 if(lineage&&require('./independent-original-origin-integration').historicalState(s,p,minute)){
  const stable=priorRows(lineage.rows,minute).filter(x=>x.source.step===8&&x.source.check?.success);
  if(stable.length)add('stable-origin-trait',stable[0].seal);
  if(stable.length>=2)add('two-stable-origin-traits',stable[1].seal);
 }
 return out;
}
// Recognition is of an already paid permanent change, not an extra generic
// cultivation roll. Sources are selected by witnessed actual function.
function permanentEvidence(s,p,minute,integrated=false){
 const out=[],add=(system,kind,row)=>{
  if(row&&int(end(row.source),0,minute))out.push({system,kind,seal:row.seal,minute:end(row.source)});
 };
 const lineage=p.originalOriginIntegrations;
 if(lineage&&require('./independent-original-origin-integration').historicalState(s,p,minute))
  for(const r of lineage.rows.filter(x=>x.source.step===8&&x.source.check?.success))add('origin','stable-trait',r);
 const body=p.originalBodyLivingPhysiques;
 if(body&&require('./independent-original-body-living-physiques').verify(s,p))
  for(const r of body.sessions.filter(x=>x.source.kind==='form'&&x.source.check?.success&&(x.source.cycle===7||integrated&&[5,6].includes(x.source.cycle))))
   add('body',({5:'blood-essence-physique',6:'adaptive-physique',7:'evolved-physique'})[r.source.cycle],r);
 const nerve=p.originalBodyNerveSenseFour;
 if(integrated&&nerve?.completionSourceHash&&require('./independent-original-body-nerve-sense-four').verify(s,p))
  add('body','nerve-sense-physique',nerve.sessions.find(x=>x.seal===nerve.completionSourceHash));
 const meridian=p.originalMeridianAdvanced;
 if(meridian&&require('../world/independent-meridian-advanced').verify(s,p))
  for(const r of meridian.sessions.filter(x=>x.source.formed&&(x.source.target===9||integrated&&x.source.target===7)))
   add('meridian',r.source.target===9?'transcendent-constitution':'meridian-physique',r);
 const rift=p.originalRiftLocalSpatial;
 if(rift&&require('./independent-original-rift-local-spatial').verify(s,p)){
  const wins=priorRows(rift.sessions,minute).filter(x=>x.source.kind==='adaptation'&&x.source.check?.success);
  if(wins.length>=2)add('rift','stable-spatial-adaptation',wins[1]);
 }
 const higher=require('./independent-original-higher-architectures');
 for(const [system,key,stage] of [['arcane','originalArcaneHigherArchitecture',9],['soul','originalSoulHigherArchitecture',7]]){
  const r=p[key];
  if(r&&higher.verify(s,p,system))
   for(const row of r.sessions.filter(x=>x.source.kind==='form'&&x.source.check?.success&&(x.source.stage===stage||integrated&&(system==='soul'&&[4,5,6].includes(x.source.stage)||system==='arcane'&&x.source.stage===6))))
    add(system,system==='soul'?(row.source.stage===7?'living-soul-architecture':'higher-soul-architecture'):(row.source.stage===9?'living-arcane-architecture':'living-arcane-tissue'),row);
 }
 const lattice=p.originalSoulLatticeThree;
 if(integrated&&lattice?.originalFormationSourceHash&&require('./independent-original-soul-lattice-three').verify(s,p))
  add('soul','soul-lattice',lattice.sessions.find(x=>x.seal===lattice.originalFormationSourceHash));
 return out;
}
function advancedEligible(stage,selected,primary,spent,specializedOrigin=false){
 if(!Array.isArray(selected)||!selected.length||!selected.some(x=>x.seal===primary)||
  spent.has(primary))return false;
 const systems=new Set(selected.map(x=>x.system)),physical=selected.some(x=>['origin','body','meridian','rift','arcane'].includes(x.system));
 if(stage===2)return physical&&selected.find(x=>x.seal===primary).system!=='soul';
 if(stage===3)return physical&&(systems.size>=2||specializedOrigin);
 if(stage===4)return physical&&systems.has('soul');
 if(stage===5)return physical&&systems.has('soul')&&(systems.size>=3||specializedOrigin);
 return false;
}
// Candidate recognition of an already established biological change is
// not another transformation. Genuine stable Origin anatomy can support
// early forms as well as later ones, without buying a second catalyst.
function recognitionEligible(stage,selected,primary,spent,specializedOrigin=false){
 if(stage>=2)return advancedEligible(stage,selected,primary,spent,specializedOrigin);
 if(!selected.some(x=>x.seal===primary&&x.system==='origin'&&x.kind==='stable-trait')||spent.has(primary))return false;
 return stage===0||stage===1&&selected.filter(x=>x.system==='origin'&&x.kind==='stable-trait').length>=2;
}
// D07 shared function-based form recognition. These are proven source
// classes, not rank points. Early structures cannot substitute for major
// architecture, nor elementary perception for a developed Soul structure.
const EARLY_FORMS=new Set(['opened-gate','body-cycle-one','soul-perception','arcane-circle-one','rift-sense','stable-trait']);
const REFINED_FORMS=new Set(['eighteen-opened-gates','body-cycle-three','arcane-circle-three']);
const MAJOR_FORMS=new Set(['stable-trait','evolved-physique','adaptive-physique','blood-essence-physique','nerve-sense-physique','meridian-physique','transcendent-constitution','stable-spatial-adaptation','living-arcane-architecture','living-arcane-tissue','living-soul-architecture','soul-lattice','higher-soul-architecture']);
function integratedEligible(stage,selected,primary,spent){
 if(!Array.isArray(selected)||!selected.length||new Set(selected.map(x=>x.seal)).size!==selected.length||spent.has(primary))return false;
 const main=selected.find(x=>x.seal===primary);
 if(!main)return false;
 const traits=selected.filter(x=>x.kind==='stable-trait'&&x.system==='origin');
 const major=selected.filter(x=>MAJOR_FORMS.has(x.kind)),body=major.filter(x=>x.system!=='soul'),soul=major.filter(x=>x.system==='soul');
 if(stage===0)return EARLY_FORMS.has(main.kind)||REFINED_FORMS.has(main.kind)||MAJOR_FORMS.has(main.kind);
 if(stage===1)return REFINED_FORMS.has(main.kind)||main.kind==='stable-trait'&&traits.length>=2||MAJOR_FORMS.has(main.kind)&&main.kind!=='stable-trait'&&main.system!=='soul';
 if(stage===2)return body.some(x=>x.seal===primary);
 // Multiple compatible functions can belong to one discipline; actual
 // integrated function must still be witnessed. Higher forms cannot be
 // achieved through rank totals or reusing the same primary structure.
 if(stage===3)return major.length>=2&&body.length>=1&&major.some(x=>x.seal===primary);
 if(stage===4)return body.length>=1&&soul.length>=1&&major.some(x=>x.seal===primary);
 if(stage===5)return body.length>=1&&soul.length>=1&&major.some(x=>x.seal===primary); // distinct primary and unique sustained history, not a third mandatory discipline
 return false;
}
function candidateNpcEvidence(s,p,minute){
 const out=permanentEvidence(s,p,minute,true);
 const add=(system,kind,seal,at)=>{
  if(typeof seal==='string'&&/^[a-f0-9]{64}$/.test(seal)&&int(at,0,minute)&&!out.some(x=>x.seal===seal))
   out.push({system,kind,seal,minute:at});
 };
 // Existing early evidence already authenticates the original owners.
 // Retrieve each source's real completion, not the current rank label.
 for(const e of evidence(s,p,minute)){
  const k=e.kind;
  if(k==='opened-gate'||k==='eighteen-opened-gates'){
   const g=p.originalMeridianGates.gates.find(x=>x.sourceHash===e.seal);
   if(g)add('meridian',k,e.seal,(g.day+1)*1440); // conservative end of recorded gate day
  }else if(k==='body-cycle-one'||k==='soul-perception'||k==='arcane-circle-one'){
   const system=k==='body-cycle-one'?'body':k==='soul-perception'?'soul':'arcane';
   const row=p.originalEarlyDisciplinePreparation[system].sessions.find(x=>x.seal===e.seal);
   if(row)add(system,k,e.seal,end(row.source));
  }else if(k==='arcane-circle-three'||k==='body-cycle-three'){
   const system=k==='arcane-circle-three'?'arcane':'body',ledger=system==='arcane'?p.originalArcaneMatrix:p.originalBodyOrganCycleThree;
   const row=ledger.sessions.find(x=>x.seal===e.seal);
   if(row)add(system,k,e.seal,end(row.source));
  }
 }
 return out;
}
function advancedPlan(s,p,q,spent){
 const w=q.witness,d=w?.details;
 if(w?.type!=='story'||!prose(w.text)||!w.text.includes(p.name)||
  w.day!==q.day+1||w.time!==E.clock({world:{minutes:q.minute}})||
  d?.origin!==ADVANCED||d.actorId!==p.actorId||d.location!==(q.recognitionProtocol!==undefined?q.site:'academy')||d.targetStage!==q.stageBefore+1||
  !Array.isArray(d.anatomySourceSeals)||d.anatomySourceSeals.length>6||
  new Set(d.anatomySourceSeals).size!==d.anatomySourceSeals.length||
  !prose(d.permanentAnatomy)||!prose(d.demonstratedFunction)||!prose(d.independentClinicalCountertest)||
  !prose(d.metabolicConsequences)||!prose(d.failureLimit)||!prose(d.supervision)||
  d.noAutomaticRankConversion!==true||d.noCompelledTransformation!==true)return null;
 const available=q.recognitionProtocol===2?candidateNpcEvidence(s,p,q.minute):permanentEvidence(s,p,q.minute),selected=d.anatomySourceSeals.map(h=>available.find(x=>x.seal===h));
 if(selected.some(x=>!x))return null;
 // Genuine specialisation may integrate two distinct stable Origin
 // organs rather than being required to collect unrelated discipline
 // ranks. The existing biological owner already enforces load,
 // completed adaptation and exact source identity. Still require the
 // original clinical demonstration, distinct primary and actual soul
 // architecture for Transcendent/Higher Evolved Existence.
 let specializedOrigin=false;
 if(s.mechanicsVersion===2&&[3,5].includes(q.stageBefore)){
  const traits=selected.filter(x=>x.system==='origin'&&x.kind==='stable-trait');
  if(traits.length>=2){
   const integration=require('./independent-original-origin-integration'),state=integration.historicalState(s,p,q.minute);
   const distinct=new Set(traits.map(x=>p.originalOriginIntegrations?.rows?.find(r=>r.seal===x.seal)?.source?.sourceId));
   specializedOrigin=!!state&&distinct.size>=2&&!distinct.has(undefined)&&
    [...distinct].every(id=>state.stableTraits.includes('human_origin_'+id));
  }
 }
 if(!(q.recognitionProtocol===2?integratedEligible:q.recognitionProtocol===1?recognitionEligible:advancedEligible)(q.stageBefore,selected,d.primaryAnatomySourceSeal,spent,specializedOrigin))return null;
 if(q.stageBefore>=3&&!prose(d.observedIntegratedFunction))return null;
 if(q.stageBefore>=4&&!prose(d.observedNonBaselineBodySoulProperty))return null;
 if(q.stageBefore===5&&(!prose(d.uniqueConstitution)||!prose(d.irreproducibleIndividualHistory)))return null;
 return selected;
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
function replay(s,p,cutoff=Infinity){
 const l=p?.originalHumanEvolution;
 if(l===undefined)return {stage:0,stability:E.HUMAN_ORIGIN_BASELINE.evolutionStability};
 if(l.origin!==ORIGIN||!Array.isArray(l.rows)||!l.rows.length||l.rows.length>480)return null;
 const body=s.table?.combatants?.['npc_'+p.id],used=new Set(),spent=new Set();
 let state={stage:0,stability:E.HUMAN_ORIGIN_BASELINE.evolutionStability},endAt=-1,lastDay=-1;
 for(const row of l.rows){
  const q=row?.source;
  if(q?.minute>=cutoff||q?.minute+q?.actualMinutes>cutoff)break;
  if(!q||q.origin!==ORIGIN||!['transition','recognition'].includes(q.kind)||hash(q)!==row.seal||
   q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.combatSeal!==body?.npcOrigin?.seal||
   (q.recognitionProtocol===undefined?q.site!=='academy':s.mechanicsVersion!==2||![1,2].includes(q.recognitionProtocol)||q.kind!=='recognition'||!E.LOCATIONS[q.site])||!int(q.minute,endAt+1,s.world.minutes)||!int(q.day,lastDay+1)||
   q.day!==Math.floor(q.minute/1440)||q.stageBefore!==state.stage||q.stabilityBefore!==state.stability||
   q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !eq(q.woundsBefore,[0,0,0])||!int(q.staminaBefore,1,q.maxStamina)||
   q.staminaBefore<Math.ceil(q.maxStamina*.75)||
   q.noDuplicateAnatomyOrLegacyHP!==true)return null;
  if(q.kind==='recognition'){
   const selected=advancedPlan(s,p,q,spent),rng={rngState:q.rngBefore};
   if(state.stability<65||!selected||!eq(q.evidence,selected)||q.check!==null||q.materialDebitSeal!==null||
    C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance)||q.rngAfter!==rng.rngState||
    q.actualMinutes!==(q.accepted?ASSESS_MINUTES:5)||q.minute+q.actualMinutes>s.world.minutes)return null;
   if(q.accepted){state={...state,stage:state.stage+1};spent.add(q.witness.details.primaryAnatomySourceSeal);}
   if(!eq(q.after,state))return null;
   used.add(q.witnessHash);lastDay=q.day;endAt=q.minute+q.actualMinutes;continue;
  }
  if(!eq(q.evidence,evidence(s,p,q.minute))||!eligible(state.stage,q.evidence)||!witnessValid(p,q))return null;
  const aptitude=q.law?.groupedAptitude!==undefined?require('./potential-mechanics').biologicalAptitude(s,'evolution',p.actorId):null;
  const sp=spec(state.stage,state.stability,p.mechanicalFoundation.baselineAttributes.con,require('./independent-original-civic-practice').rankAt(s,p,'medicine',q.minute),aptitude),rng={rngState:q.rngBefore};
  if(!sp||!eq(sp,q.law)||C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance))return null;
  const check=q.accepted?checkFrom(rng,sp):null;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||
   (q.accepted?!Custody.debitProof(s,p,q.materialDebitSeal,MATERIALS,'human-evolution',q.witnessHash,q.minute):q.materialDebitSeal!==null))return null;
  state=consequence(state.stage,state.stability,check);
  if(!eq(q.after,state)||q.actualMinutes!==(q.accepted?MINUTES:5)||q.minute+q.actualMinutes>s.world.minutes)return null;
  used.add(q.witnessHash);lastDay=q.day;endAt=q.minute+q.actualMinutes;
 }
 return cutoff!==Infinity||l.stage===state.stage&&l.stability===state.stability?state:null;
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function attempt(s,{actorId,witnessIndex,...extra}={},recognition=false){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Actual independent human and fresh individual clinical witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||(!(recognition&&s.mechanicsVersion===2)?site!=='academy':!E.LOCATIONS[site])||body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||
  body.wounds.some(x=>x!==0)||body.stamina<Math.ceil(body.maxStamina*.75)||s.battle||s.encounter||
  !require('./unified').currentNpcWoundCondition(s,actorId)||
  (require('./independent-original-higher-architectures').usedDay(p,day)||s.mechanicsVersion===2&&Early.candidateUsedDay(p)>=day))throw Error('Safe present recovered adult and unused supervised clinical day required');
 const state=replay(s,p),l=p.originalHumanEvolution||{origin:ORIGIN,stage:0,stability:100,rows:[]};
 if(witness?.details?.jointPlanSeal!==undefined){
  const b=s.beasts?.[witness.details.jointBeastId],
   plan=b&&require('./independent-original-bond-interactions').evolutionPlan(s,p,b,witness.details.jointPlanSeal,minute);
  if(!plan||recognition||!state||plan.details.humanTargetStage!==state.stage+1)
   throw Error('Actual current mutually earned Stage VIII evolution plan for this constitutional transition required');
 }
 if(!state||(recognition?!int(state.stage,s.mechanicsVersion===2?0:2,5):state.stage>=2)||l.rows.length>=480||l.rows.some(x=>x.source.witnessHash===hash(witness))||
  minute%1440+(recognition?ASSESS_MINUTES:MINUTES)>1080||minute%1440<480)throw Error('Original supported constitutional transition and fresh clinical evidence required');
 const aptitude=s.mechanicsVersion===2&&!recognition?require('./potential-mechanics').biologicalAptitude(s,'evolution',p.actorId):null;
 const law=spec(state.stage,state.stability,p.mechanicalFoundation.baselineAttributes.con,require('./independent-original-civic-practice').rankAt(s,p,'medicine',minute),aptitude),
  q={origin:ORIGIN,kind:recognition?'recognition':'transition',actorId,identityOriginHash:p.originHash,combatSeal:body.npcOrigin.seal,
   site,minute,day,shift:structuredClone(present.presence),stageBefore:state.stage,stabilityBefore:state.stability,
   ...(recognition&&s.mechanicsVersion===2?{recognitionProtocol:2}:{}),
   evidence:evidence(s,p,minute),witness,witnessHash:hash(witness),law,
   woundsBefore:[...body.wounds],staminaBefore:body.stamina,maxStamina:body.maxStamina,noDuplicateAnatomyOrLegacyHP:true};
 if(recognition){
  const spent=new Set(l.rows.filter(x=>x.source.kind==='recognition'&&x.source.accepted)
   .map(x=>x.source.witness.details.primaryAnatomySourceSeal));
  q.evidence=advancedPlan(s,p,q,spent);q.law=null;
  if(!q.evidence||state.stability<65)throw Error('Actual already paid permanent changes, fresh clinical countertest and distinct individual constitution proof required');
 }else if(!law||!eligible(state.stage,q.evidence)||!witnessValid(p,q)||!Custody.canConsume(s,p,MATERIALS))
  throw Error('Actual transformative clinical evidence, sufficient stability and individually held Moss Crystal required');
 q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;q.chance=Early.chance(p);
 q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;q.check=null;q.materialDebitSeal=null;
 if(q.accepted&&!recognition){
  q.materialDebitSeal=Custody.consume(s,p,MATERIALS,'human-evolution',witness);
  q.check=C.check(s,{modifier:law.modifier,dc:law.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original supervised constitutional transition'});
 }
 q.rngAfter=p.rngState;q.after=recognition?{...state,stage:state.stage+(q.accepted?1:0)}:consequence(state.stage,state.stability,q.check);
 q.actualMinutes=q.accepted?(recognition?ASSESS_MINUTES:MINUTES):5;
 l.rows.push({source:q,seal:hash(q)});l.stage=q.after.stage;l.stability=q.after.stability;p.originalHumanEvolution=l;
 E.advance(s,q.actualMinutes);W.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original human constitutional transition failed replay');
 return {actorId,independentlyAccepted:q.accepted,transformed:!recognition&&!!q.check?.success,recognizedPreviouslyEarnedConstitution:recognition&&q.accepted,elapsedMinutes:q.actualMinutes,
  stage:l.stage,stageName:E.STAGES[l.stage],privateToGM:true,noAutomaticCultivationRank:true};
}
function privateStatus(s,p){
 const state=replay(s,p);if(!state)throw Error('Original independent constitutional evolution history altered');
 return {...state,name:E.STAGES[state.stage],privateToGM:true,advancedRecognitionConnected:true,
  constitutionHistory:(p.originalHumanEvolution?.rows||[]).filter(x=>x.source.kind==='recognition'&&x.source.accepted).map(x=>({stage:x.source.after.stage,sourceHash:x.seal,evidence:x.source.evidence,anatomy:x.source.witness.details.permanentAnatomy,function:x.source.witness.details.demonstratedFunction,metabolism:x.source.witness.details.metabolicConsequences,limit:x.source.witness.details.failureLimit})),
  originalSourceHash:p.originalHumanEvolution?.rows.findLast(x=>x.source.check?.success||x.source.kind==='recognition'&&x.source.accepted)?.seal??null};
}
function historicalState(s,p,minute){
 const state=replay(s,p,minute);if(!state)return null;
 const last=priorRows(p.originalHumanEvolution?.rows,minute).at(-1);
 return {...state,sourceSeal:last?.seal??null};
}
// Same permanent trait proof, using the actual PC Origin owner. The
// private candidate-only entrypoint records existing anatomy; no new
// action roll, catalyst, healing, passive multiplier or clock advance.
// Candidate protocol 2 additionally reads the existing cultivation owners.
// Rift later anatomy and other unsupported combinations remain bounded.
function playerEvidence(s,minute,integrated=false){
 const L=require('./beast-origin-lineage');
 if(!L.verify(s))throw Error('Actual original player Origin history required');
 const out=[];
 for(const [id,r] of Object.entries(L.records(s))){
  const t=r.integration,win=t?.attempts?.find(x=>x.source.step===8&&x.source.success);
  if(t?.complete&&win&&end({minute:win.source.minute,actualMinutes:win.source.minutes})<=minute)
   out.push({system:'origin',kind:'stable-trait',seal:win.seal,minute:win.source.minute+win.source.minutes});
 }
 if(!integrated)return out;
 const p=s.player,phys=s.table?.powerPhysiology||{};
 const add=(system,kind,seal,at)=>{
  if(typeof seal==='string'&&/^[a-f0-9]{64}$/.test(seal)&&int(at,0,minute)&&!out.some(x=>x.seal===seal))
   out.push({system,kind,seal,minute:at});
 };
 const rite=(system,kind,row)=>{if(row)add(system,kind,row.seal,row.source.started+180);};
 const formed=(system,kind,proof)=>{if(proof)add(system,kind,proof.sourceSeal,proof.completedMinute);};
 if(p.meridian.stage>0){
  const v=require('./meridian-early-capability').permanent(s),m=phys.meridian;
  for(const [number,kind] of [[1,'opened-gate'],[18,'eighteen-opened-gates']]){
   const row=(number===1?m.candidateFirstGate:m.candidateLowerGates?.[number])?.find(x=>x.source.opened);
   if(row)add('meridian',kind,row.seal,row.source.started+row.source.minutes);
  }
  formed('meridian','meridian-physique',v.earnedPhysique?.formed);
  formed('meridian','transcendent-constitution',v.earnedConstitution?.formed);
 }
 if(p.body.cycles.length){
  require('./body-early-capability').permanent(s);
  rite('body','body-cycle-one',phys.body.candidateRites[0]);
  const organ=p.body.organAdaptation;
  if(organ)add('body','body-cycle-three',hash(organ),organ.completedMinute);
  const neural=s.table.bodyRefinement?.neural?.transition;
  if(neural)add('body','nerve-sense-physique',neural.seal,neural.source.minute+neural.source.minutes);
  for(const rec of Object.values(s.table.bodyRefinement?.living?.cycles||{})){
   const row=rec.transition,kind={5:'blood-essence-physique',6:'adaptive-physique',7:'evolved-physique'}[rec.source.cycle];
   if(row&&kind)add('body',kind,row.seal,row.source.minute+row.source.minutes);
  }
 }
 if(p.arcane.circles>0||p.arcane.coreIgnited){
  const v=require('./arcane-early-capability').permanent(s);
  rite('arcane','arcane-circle-one',phys.arcane.candidateRites[1]);
  formed('arcane','arcane-circle-three',v.earnedMatrix);
  formed('arcane','living-arcane-tissue',v.earnedSixth);
  formed('arcane','living-arcane-architecture',v.earnedNinth);
 }
 if(p.soul.phase>0){
  require('./soul-early-capability').permanent(s);
  rite('soul','soul-perception',phys.soul.candidateRites[0]);
  const lattice=s.table.soulArchitecture?.lattice?.transitions?.find(x=>x.source.formed);
  if(lattice)add('soul','soul-lattice',lattice.seal,lattice.source.minute+lattice.source.minutes);
  for(let phase=4;phase<=p.soul.phase;phase++){
   const row=s.table.soulArchitecture.higher.records[phase]?.transition;
   if(row)add('soul',phase===7?'living-soul-architecture':'higher-soul-architecture',row.seal,row.source.minute+row.source.minutes);
  }
 }
 if(p.rift.step>0){
  require('./rift-early-capability').permanent(s);
  rite('rift','rift-sense',phys.rift.candidateRites[0]);
 }
 return out;
}
function playerPlan(s,w,stage,minute,spent,protocol=undefined){
 const d=w?.details;
 if(w?.type!=='story'||!prose(w.text)||w.day!==E.day({world:{minutes:minute}})||
  w.time!==E.clock({world:{minutes:minute}})||d?.origin!==ADVANCED||d.actorId!=='player'||
  !E.LOCATIONS[d.location]||d.targetStage!==stage+1||!Array.isArray(d.anatomySourceSeals)||
  !d.anatomySourceSeals.length||d.anatomySourceSeals.length>6||new Set(d.anatomySourceSeals).size!==d.anatomySourceSeals.length||
  !prose(d.permanentAnatomy)||!prose(d.demonstratedFunction)||!prose(d.independentClinicalCountertest)||
  !prose(d.metabolicConsequences)||!prose(d.failureLimit)||d.noAutomaticRankConversion!==true||d.noCompelledTransformation!==true)
  return null;
 const available=playerEvidence(s,minute,protocol===2),selected=d.anatomySourceSeals.map(h=>available.find(x=>x.seal===h));
 if(selected.some(x=>!x))return null;
 if(stage>=3&&!prose(d.observedIntegratedFunction))return null;
 if(stage>=4&&!prose(d.observedNonBaselineBodySoulProperty))return null;
 if(stage===5&&(!prose(d.uniqueConstitution)||!prose(d.irreproducibleIndividualHistory)))return null;
 return (protocol===2?integratedEligible:recognitionEligible)(stage,selected,d.primaryAnatomySourceSeal,spent,selected.length>=2)?selected:null;
}
function verifyPlayer(s){
 try{
  if(s.mechanicsVersion!==2)return false;
  const h=s.player.humanEvolution,rows=h.recognitions;
  if(rows===undefined)return h.stage===0;
  if(!Array.isArray(rows)||rows.length!==h.stage||rows.length<1||rows.length>6)return false;
  let prior=-1;const spent=new Set(),used=new Set(),L=require('./beast-origin-lineage');
  for(let stage=0;stage<rows.length;stage++){
   const row=rows[stage],q=row?.source;
   if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!=='player'||q.stageBefore!==stage||
    (q.recognitionProtocol===undefined?stage>=4:q.recognitionProtocol!==2)||
    !int(q.minute,prior+1,s.world.minutes)||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
    !L.witnessed(s,q.witness)||q.noDuplicateAnatomyOrLegacyHP!==true)return false;
   const selected=playerPlan(s,q.witness,stage,q.minute,spent,q.recognitionProtocol);
   if(!selected||!eq(q.evidence,selected))return false;
   prior=q.minute;spent.add(q.witness.details.primaryAnatomySourceSeal);used.add(q.witnessHash);
  }
  return true;
 }catch{return false;}
}
function recognizePlayer(s,params={}){
 if(s.mechanicsVersion!==2||!params||Object.keys(params).length!==1||!int(params.witnessIndex,0,(s.log?.length||0)-1))
  throw Error('Isolated candidate and actual witnessed permanent change required');
 const h=s.player.humanEvolution,c=s.table?.combatants?.player,minute=s.world.minutes,
  w=structuredClone(s.log[params.witnessIndex]),L=require('./beast-origin-lineage');
 if(!verifyPlayer(s)||h.stage>=6||h.stability<65||!c||c.status!=='ok'||c.wounds.some(x=>x!==0)||
  s.battle||s.encounter||s.table?.realm?.riftWalk?.active||s.world.planeId&&s.world.planeId!=='mortal'||
  w?.details?.location!==s.world.location||h.recognitions?.at(-1)?.source.minute>=minute)
  throw Error('Actual viable present candidate constitution required');
 const spent=new Set((h.recognitions||[]).map(x=>x.source.witness.details.primaryAnatomySourceSeal));
 const evidence=playerPlan(s,w,h.stage,minute,spent,2);
 if(!evidence)throw Error('Actual distinct previously formed anatomy and demonstrated permanent function required');
 const q={origin:ORIGIN,actorId:'player',stageBefore:h.stage,minute,witness:w,witnessHash:hash(w),
  evidence,recognitionProtocol:2,noDuplicateAnatomyOrLegacyHP:true};
 L.archive(s,w);h.recognitions||=[];h.recognitions.push({source:q,seal:hash(q)});h.stage++;
 if(!verifyPlayer(s))throw Error('Original player constitution recognition failed replay');
 return {recognizedPreviouslyEarnedConstitution:true,stage:h.stage,stageName:E.STAGES[h.stage],
  noAutomaticCultivationRank:true,noNewPhysicalCapability:true,noRollOrClockChange:true};
}
module.exports={ORIGIN,WITNESS,ADVANCED,MATERIALS,MINUTES,ASSESS_MINUTES,spec,consequence,evidence,permanentEvidence,eligible,advancedEligible,recognitionEligible,integratedEligible,playerEvidence,verify,historicalState,attempt,privateStatus,verifyPlayer,recognizePlayer};
