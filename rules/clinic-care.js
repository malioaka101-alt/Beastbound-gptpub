'use strict';
// One bounded, actual medical service for a conscious injured character.
// A public professional and real clinic must exist. Consultation witnesses a
// specific present injury; subsequent inpatient care costs money and six days.
// Neither a caller nor a clinic roll can rewrite Critical wounds or save the
// dying by fiat.
const Crypto=require('node:crypto');
const E=require('../engine.js'),C=require('./core'),W=require('./world'),Health=require('./unified'),
 OriginalClinic=require('./shared-original-clinic-recovery');
const CLINIC='academy',PHYSICIAN='vale',COST_SC=OriginalClinic.COST_SCALES;
const CONSULT_MINUTES=15,STAY_DAYS=OriginalClinic.DAYS,DAY=1440;
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
// A completed Serious-wound course belongs to the original clinical and
// wound ledgers. Retain its actual consultation and completion witnesses in
// the EXISTING receipt, so rotating scene logs cannot fabricate treatment.
const COURSE='original-supervised-serious-recovery-proof-v1';
function verifyHistory(s){
 const visits=s.table?.clinicCare;
 if(visits===undefined)return true;
 if(!visits||!Array.isArray(visits.receipts))
  throw Error('The saved clinical recovery history is inconsistent');
 const ids=new Set();
 for(const row of visits.receipts){
  if(!row||typeof row.caseId!=='string'||ids.has(row.caseId))
   throw Error('A clinical recovery cannot reuse a case');
  ids.add(row.caseId);
  if(row.source===undefined&&row.sourceHash===undefined)continue;
  const q=row.source,a=q?.originalIntake,b=q?.originalCompletion;
  if(!q||row.sourceHash!==digest(q)||q.origin!==COURSE||
   q.caseId!==row.caseId||q.patient!==s.player.name||
   q.doctor!==E.NPCS[PHYSICIAN]?.name||
   q.location!==CLINIC||
   q.intakeHash!==digest(a)||q.completionHash!==digest(b)||
   a?.type!=='injury'||a.details?.origin!=='engine-clinic-intake'||
   a.details.caseId!==row.caseId||
   a.details.clinician!==q.doctor||
   a.details.location!==CLINIC||
   a.details.seriousWounds!==row.seriousBefore||
   b?.type!=='injury'||b.details?.caseId!==row.caseId||
   b.details?.source!==q.originalVisitSource||
   b.details?.elapsedDays!==STAY_DAYS||
   b.details?.seriousBefore!==row.seriousBefore||
   b.details?.seriousAfter!==row.seriousAfter||
   b.details?.lightBefore!==q.lightBefore||
   row.treated!=='one Serious wound'||row.days!==STAY_DAYS||
   row.feeScales!==COST_SC||
   row.seriousBefore<1||!Number.isInteger(row.seriousBefore)||
   row.seriousAfter!==row.seriousBefore-1||
   q.seriousAfter!==row.seriousAfter||q.lightAfter!==0||
   !Number.isInteger(q.startedAtMinute)||q.startedAtMinute<0||
   q.finishedAtMinute!==q.startedAtMinute+STAY_DAYS*DAY||
   row.day!==Math.floor(q.finishedAtMinute/DAY)+1||
   q.paidScales!==COST_SC||
   !Number.isInteger(q.balanceBeforeScales)||
   q.balanceBeforeScales<COST_SC||
   q.balanceAfterScales!==q.balanceBeforeScales-COST_SC||
   q.noAdditionalRecoveryRoll!==true||
   q.noCriticalWoundTreatment!==true)
   throw Error('A completed clinical course lacks its actual injury, time, payment or physician evidence');
 }
 return true;
}
function only(p,keys){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>!keys.includes(k))||keys.some(k=>!Object.hasOwn(p,k)))
  throw Error('Clinic care accepts only a witnessed case ID, never chosen wounds, dates, costs or outcomes');
}
function context(s,{daytime=false}={}){
 const loc=E.LOCATIONS[s.world?.location],doctor=E.NPCS[PHYSICIAN];
 if(s.world?.location!==CLINIC||!loc?.facilities?.includes('clinic')||
    doctor?.location!==CLINIC||doctor.profession!=='Origin-pattern physician')
  throw Error('An established human clinician and actual Lumenfall Annex clinic are required');
 if(s.battle||s.encounter)
  throw Error('Resolve the active combat or wild animal encounter before requesting outpatient clinical care');
 if(daytime){
  const now=s.world.minutes%DAY;
  if(now<8*60||now+CONSULT_MINUTES>17*60)
   throw Error('Clinic consultation requires the witnessed local daytime appointment window');
 }
 const c=s.table?.combatants?.player;
 if(s.table?.healthModel!=='wounds-v1'||!c)
  throw Error('The authoritative player wound record is required for clinical treatment');
 if(c.status!=='ok'||c.wounds?.[2]>0)
  throw Error('Unconscious, dying or Critical-wound patients need witnessed emergency rescue and specialist treatment, not outpatient recovery');
 if(!Array.isArray(c.wounds)||c.wounds.length!==3||!Number.isInteger(c.wounds[1])||
    c.wounds[1]<1)
  throw Error('A recorded Serious wound is required; no injury can be invented for clinic care');
 return {c,doctor,loc};
}
function status(s,p={}){
 only(p,[]);
 verifyHistory(s);
 const visits=s.table?.clinicCare;
 const active=visits?.active;
 const visible=active&&!active.used&&active.location===s.world?.location&&
   Number.isInteger(active.worldMinute)&&s.world.minutes-active.worldMinute<=DAY;
 return {clinicAvailable:s.world?.location===CLINIC,
  physician:s.world?.location===CLINIC?E.NPCS[PHYSICIAN].name:null,
  pendingCaseId:visible?active.caseId:null,
  seriousWounds:s.table?.combatants?.player?.wounds?.[1]??null,
  fullSixdayCareAvailable:!!visible&&s.world?.location===CLINIC&&
    !(s.player.partnerIds||[]).length&&
    s.table?.combatants?.player?.status==='ok'&&
    s.table?.combatants?.player?.wounds?.[2]===0,
  price:visible?'30 Talons including sixday room and provisions':null,
  recentReceipts:(visits?.receipts||[]).slice(-5).map(x=>({
   caseId:x.caseId,treated:x.treated,day:x.day,days:x.days,
   originalSourceVerified:!!x.sourceHash
  }))};
}
function intake(s,p={}){
 only(p,[]);
 const {c,doctor,loc}=context(s,{daytime:true});
 verifyHistory(s);
 const day=E.day(s),care=s.table?.clinicCare;
 if(care?.lastConsultDay===day||
    (care?.active&&!care.active.used&&
     s.world.minutes-care.active.worldMinute<=DAY))
  throw Error('This clinical intake has already been witnessed today');
 if(!Number.isFinite(s.player.coins)||s.player.coins<30)
  throw Error('A current treatment offer requires enough money for the quoted 30-Talon service');
 const old=s.world.minutes;
 E.advance(s,CONSULT_MINUTES);
 W.finalizeTime(s,old);
 Health.sync(s,{source:'legacy'});
 s.table||={};s.table.clinicCare||={serial:0,receipts:[]};
 const ledger=s.table.clinicCare;
 C.int(ledger.serial,'clinic case serial',0,1000000000);
 let caseId;
 do{ledger.serial++;caseId='clinic_case_'+String(ledger.serial).padStart(6,'0');}
 while(ledger.active?.caseId===caseId||(ledger.receipts||[]).some(r=>r.caseId===caseId));
 const source='Actual supervised serious-injury intake at '+loc.name+
  ' with '+doctor.name+', '+doctor.profession;
 C.event(s,'injury',doctor.name+' examines the existing Serious wound and offers sixdays of supervised clinic care.',{
  origin:'engine-clinic-intake',caseId,clinician:doctor.name,
  location:CLINIC,seriousWounds:c.wounds[1]
 });
 const eventIndex=s.log.length-1;
 ledger.lastConsultDay=day;
 ledger.active={caseId,source,location:CLINIC,clinician:doctor.name,
  player:s.player.name,worldMinute:s.world.minutes,seriousWounds:c.wounds[1],
  criticalWounds:0,feeScales:COST_SC,eventIndex,
  eventHash:digest(s.log[eventIndex]),used:false};
 return {admittedForAssessment:true,caseId,physician:doctor.name,
  injury:'Serious wound',feeTalons:30,careDays:STAY_DAYS,
  includesRoomAndFood:true,elapsedMinutes:CONSULT_MINUTES,
  note:'No wound has been healed by the consultation itself'};
}
function recover(s,p={}){
 only(p,['caseId']);
 const {c,doctor}=context(s);
 verifyHistory(s);
 const caseId=p.caseId,ledger=s.table?.clinicCare,visit=ledger?.active;
 if(typeof caseId!=='string'||!visit||visit.used||visit.caseId!==caseId||
    visit.location!==CLINIC||visit.clinician!==doctor.name||
    visit.player!==s.player.name||visit.feeScales!==COST_SC||
    visit.criticalWounds!==0||visit.seriousWounds!==c.wounds[1]||
    typeof visit.source!=='string'||!visit.source.includes(doctor.name)||
    !Number.isInteger(visit.worldMinute)||visit.worldMinute<0||
    visit.worldMinute>s.world.minutes||s.world.minutes-visit.worldMinute>DAY)
  throw Error('A current unused, individually witnessed clinical intake for the unchanged Serious wound is required');
 if(!Number.isInteger(visit.eventIndex)||visit.eventIndex<0||visit.eventIndex>=s.log.length||
    s.log[visit.eventIndex]?.details?.origin!=='engine-clinic-intake'||
    s.log[visit.eventIndex]?.details?.caseId!==caseId||
    s.log[visit.eventIndex]?.details?.seriousWounds!==visit.seriousWounds||
    digest(s.log[visit.eventIndex])!==visit.eventHash)
  throw Error('The saved doctor consultation must match its original independent scene witness');
 if((s.player.partnerIds||[]).length)
  throw Error('A partner needs its own sixday welfare and provision arrangement before the player can enter inpatient care');
 if(!Number.isFinite(s.player.coins)||s.player.coins*100<COST_SC)
  throw Error('Insufficient real funds for supervised sixday clinical care');
 // The original wound rule already heals one Serious wound in a full sixday.
 // There is no d20 here: the available qualified clinician supervises rest,
 // not a magical instant cure or an upgrade to an unearned skill.
 const before=s.world.minutes,beforeSerious=c.wounds[1],beforeLight=c.wounds[0],
  originalIntake=structuredClone(s.log[visit.eventIndex]),
  balanceBeforeScales=Math.round(s.player.coins*100);
 const payment=Health.spend(s,{scales:COST_SC,reason:'Sixday inpatient care with Dr Vael at Lumenfall Annex'});
 if(payment.spentScales!==COST_SC||
    payment.balanceScales!==balanceBeforeScales-COST_SC)
  throw Error('Original clinic funds did not conserve their paid treatment cost');
 visit.used=true;visit.recoveredAtMinute=before;
 E.advance(s,STAY_DAYS*DAY);
 W.finalizeTime(s,before);
 // The exact same original physical recovery law can now be projected
 // for other actors. Only this ALREADY paid, actually elapsed sixday clinic
 // action is authorised to commit its effect to the patient.
 const recovery=OriginalClinic.project(c);
 c.wounds[1]=recovery.woundsAfter[1];
 c.wounds[0]=recovery.woundsAfter[0];
 c.stamina=recovery.staminaAfter;
 c.recoverUses=recovery.recoverUsesAfter;
 c.firstAided=recovery.firstAidedAfter;
 Health.sync(s,{source:'wounds'});
 C.event(s,'injury',doctor.name+' completes sixdays of genuine supervised recovery; one Serious wound heals.',{
  caseId,source:visit.source,elapsedDays:STAY_DAYS,
  seriousBefore:beforeSerious,seriousAfter:c.wounds[1],lightBefore:beforeLight
 });
 const originalCompletion=structuredClone(s.log[s.log.length-1]);
 const source={origin:COURSE,caseId,patient:s.player.name,
  doctor:doctor.name,location:CLINIC,
  originalVisitSource:visit.source,originalIntake,originalCompletion,
  intakeHash:digest(originalIntake),completionHash:digest(originalCompletion),
  startedAtMinute:before,finishedAtMinute:s.world.minutes,
  seriousAfter:c.wounds[1],lightBefore:beforeLight,lightAfter:c.wounds[0],
  paidScales:COST_SC,balanceBeforeScales,
  balanceAfterScales:payment.balanceScales,
  noAdditionalRecoveryRoll:true,noCriticalWoundTreatment:true};
 ledger.receipts||=[];
 ledger.receipts.push({caseId,day:E.day(s),days:STAY_DAYS,treated:'one Serious wound',
  feeScales:COST_SC,seriousBefore:beforeSerious,seriousAfter:c.wounds[1],
  source,sourceHash:digest(source)});
 verifyHistory(s);
 return {recovered:true,caseId,elapsedDays:STAY_DAYS,
  feeTalons:30,seriousBefore:beforeSerious,seriousAfter:c.wounds[1],
  lightAfter:c.wounds[0],noCriticalHealing:true,physician:doctor.name,
  noExtraRoll:true};
}

// Candidate v2 — open, original-source clinical observation. Unlike the
// historical Lumenfall Annex/Dr Vael outpatient course above, this is not a
// new cure or a second health ledger. It is one witnessed physical assessment
// of a real present living patient by a real present earned medical worker.
// The original Combat track owns all bodily facts, original Career owns
// practitioner ability, original Presence owns their independent location,
// and ordinary GM consent is a fact established BEFORE this action.
// Illness, emergency unconscious consent, surgery and species-specific
// restorative competence need later separate source owners; rejecting this
// narrow assessment is not a claim that they are impossible in the world.
const CLINICAL_ASSESSMENT='original-source-current-patient-clinical-assessment-v2',
 GM_ASSESSMENT='gm-witnessed-independent-current-patient-clinical-assessment-v2';
const assessmentHash=x=>digest(x);
function assessedPatient(s,id){
 const Combat=require('./combat'),Presence=require('../world/person-presence'),
  Realm=require('../world/simulation'),People=require('../world/emergent-people'),
  w=Realm.peek(s),site=s.world?.location,day=Math.floor(s.world.minutes/DAY),
  minute=s.world.minutes%DAY;
 if(s.table?.healthModel!=='wounds-v1')
  throw Error('Original Combat wound record is required; clinical observation cannot create body state');
 let combatantId,name,kind,sourceSeal,actualPresenceSeal=null;
 if(id==='player'){
  combatantId='player';name=s.player?.name;kind='player';
  sourceSeal=assessmentHash({kind,id,name,characterSeed:s.seed});
 }else if(typeof id==='string'&&/^emergent:person_[0-9]+$/.test(id)){
  const person=w?.emergentPeople?.people?.[id.slice(9)],
   linked=Health.currentNpcWoundCondition(s,id),
   present=Presence.resolve(w,id,site,day,minute);
  if(!person||!People.verify(w,person)||!linked||
   !present?.presence||person.status!=='active')
   throw Error('An actually present source-linked original adult patient and current Combat body are required');
  combatantId=linked.combatantId;name=person.name;kind='human';
  sourceSeal=linked.originalEntrySeal;
  actualPresenceSeal=present.presence.hash;
 }else if(typeof id==='string'&&id.startsWith('beast:')){
  const beastId=id.slice(6),b=s.beasts?.[beastId];
  if(!b||b.location!==site||b.away===true||
   !E.SPECIES[b.species]||typeof b.name!=='string')
   throw Error('An actual present identified original beast patient and species record are required');
  combatantId=id;name=b.name;kind='beast';
  sourceSeal=assessmentHash({beastId,name:b.name,
   species:b.species,evolutionStage:b.evolutionStage??null});
  actualPresenceSeal=assessmentHash({
   id,kind,location:b.location,species:b.species});
 }else{
  throw Error('Only an original present patient, linked living person or identified beast can be assessed');
 }
 const c=s.table.combatants?.[combatantId];
 if(!c||c.name!==name||
  c.status!=='ok'||!Array.isArray(c.wounds)||c.wounds.length!==3||
  !c.wounds.some(n=>Number.isInteger(n)&&n>0)||
  c.wounds.some((n,i)=>!Number.isInteger(n)||n<0||n>c.boxes?.[i]))
  throw Error('A conscious original patient with a genuine unresolved Combat wound is needed for this narrow non-invasive assessment; other conditions need their own appropriate clinical owner');
 return {id,name,kind,combatantId,c,sourceSeal,actualPresenceSeal,
  observed:Combat.observedCombatant(c)};
}
function verifyAssessments(s){
 const records=s.table?.sourceClinicalAssessments;
 if(records===undefined)return [];
 if(!Array.isArray(records)||records.length>256)
  throw Error('Original v2 clinical assessment ledger was altered');
 const used=new Set();
 for(const row of records){
  const q=row?.source,d=q?.witness?.details;
  if(!q||row.seal!==assessmentHash(q)||
   q.origin!==CLINICAL_ASSESSMENT||
   used.has(q.witnessHash)||
   q.witnessHash!==assessmentHash(q.witness)||
   q.witness?.type!=='story'||
   typeof q.witness.text!=='string'||
   q.witness.text.trim().length<25||q.witness.text.length>900||
   q.witness?.day!==Math.floor(q.startMinute/DAY)+1||
   q.witness?.time!==q.originalStartClock||
   d?.origin!==GM_ASSESSMENT||
   d.patientId!==q.patientId||d.clinicianId!==q.clinicianId||
   d.location!==q.location||d.worldMinute!==q.startMinute||
   d.patientSourceSeal!==q.patientSourceSeal||
   d.patientPresenceSeal!==q.patientPresenceSeal||
   d.clinicianOriginHash!==q.clinicianOriginHash||
   d.clinicianPresenceSeal!==q.clinicianPresenceSeal||
   d.observedPhysicalCondition!==q.originalObservedCondition||
   d.actualMinutes!==q.actualMinutes||
   d.patientActuallyAgreed!==true||
   d.clinicianActuallyAgreed!==true||
   d.notCompelledByPlayerOrEngine!==true||
   d.noTreatmentOrOutcomeChosen!==true||
   !Number.isInteger(q.actualMinutes)||q.actualMinutes<5||
   q.actualMinutes>90||!Number.isInteger(q.startMinute)||
   q.startMinute<0||q.endMinute!==q.startMinute+q.actualMinutes||
   !['human','player','beast'].includes(q.patientKind)||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   !Array.isArray(q.woundsAfter)||q.woundsAfter.length!==3||
   q.woundsBefore.some((n,i)=>!Number.isInteger(n)||n<0||n>20||
    q.woundsAfter[i]!==n)||
   q.patientStatusBefore!=='ok'||
   q.patientStatusAfter!==q.patientStatusBefore||
   !Number.isInteger(q.patientStaminaBefore)||
   q.patientStaminaBefore<0||
   q.patientStaminaAfter!==q.patientStaminaBefore||
   q.originalObservedCondition!==(
    q.woundsBefore[2]?'gravely wounded':
    q.woundsBefore[1]?'visibly hurt':
    q.woundsBefore[0]?'minor visible wounds':'no obvious wound')||
   typeof q.clinicianOriginHash!=='string'||
   !/^[a-f0-9]{64}$/.test(q.clinicianOriginHash)||
   typeof q.clinicianPresenceSeal!=='string'||
   !/^[a-f0-9]{64}$/.test(q.clinicianPresenceSeal)||
   (q.patientKind==='player'?
    (q.patientId!=='player'||q.patientCombatantId!=='player'||
     q.patientPresenceSeal!==null):
    (q.patientKind==='human'?
     (!/^emergent:person_[0-9]+$/.test(q.patientId)||
      q.patientCombatantId!=='npc_'+q.patientId.slice(9)):
     (!q.patientId.startsWith('beast:')||
      q.patientCombatantId!==q.patientId))||
    !/^[a-f0-9]{64}$/.test(q.patientPresenceSeal||''))||
   q.noCureOrProcedurePerformed!==true||
   q.noClinicalConsentRollOrInventedFee!==true)
   throw Error('Clinical observation history is not supported by the original patient, worker, consent and physical wound receipt');
  used.add(q.witnessHash);
 }
 return records;
}
function assessCurrentPatient(s,p={}){
 if(s?.mechanicsVersion!==2)
  throw Error('This open clinical assessment is a nonplayable candidate-v2 source only');
 return C.atomic(s,trial=>assessCurrentPatientCore(trial,p));
}
function assessCurrentPatientCore(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).some(x=>!['patientId','clinicianId','witnessIndex'].includes(x))||
  typeof p.patientId!=='string'||typeof p.clinicianId!=='string'||
  !Number.isInteger(p.witnessIndex)||p.witnessIndex<0)
  throw Error('A real individual patient, real clinician and original assessment witness are required, not chosen injuries or treatment outcomes');
 if(s.battle||s.encounter||s.table?.activeTacticalPursuit||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('This ordinary consensual examination requires an actually safe current physical scene; emergency interventions remain separate');
 const clinician=require('./tactical-companion-specialist').provider(s,p.clinicianId),
  patient=assessedPatient(s,p.patientId),ev=s.log?.[p.witnessIndex],d=ev?.details,
  beforeMinute=s.world.minutes,prior=verifyAssessments(s),
  c=patient.c,priorWounds=[...c.wounds],priorStamina=c.stamina,
  priorStatus=c.status,originalLocation=s.world.location;
 if(!ev||ev.type!=='story'||typeof ev.text!=='string'||
  ev.text.trim().length<25||ev.text.length>900||
  ev.day!==E.day(s)||ev.time!==E.clock(s)||
  d?.origin!==GM_ASSESSMENT||
  d.patientId!==p.patientId||d.clinicianId!==p.clinicianId||
  d.location!==originalLocation||d.worldMinute!==beforeMinute||
  d.patientSourceSeal!==patient.sourceSeal||
  d.patientPresenceSeal!==patient.actualPresenceSeal||
  d.clinicianOriginHash!==clinician.p.originHash||
  d.clinicianPresenceSeal!==clinician.shift.presence.hash||
  d.observedPhysicalCondition!==patient.observed.condition||
  !Number.isInteger(d.actualMinutes)||d.actualMinutes<5||
  d.actualMinutes>90||
  d.patientActuallyAgreed!==true||
  d.clinicianActuallyAgreed!==true||
  d.notCompelledByPlayerOrEngine!==true||
  d.noTreatmentOrOutcomeChosen!==true||
  prior.some(row=>row.source.witnessHash===assessmentHash(ev)))
  throw Error('Only a genuinely prior-witnessed current patient and independently consenting present medical worker may undergo this bounded examination');
 E.advance(s,d.actualMinutes);
 W.finalizeTime(s,beforeMinute);
 Health.sync(s,{source:'wounds'});
 const ending=s.table.combatants?.[patient.combatantId],
  w=require('../world/simulation').peek(s),
  afterClinician=require('../world/person-presence').resolve(
   w,p.clinicianId,originalLocation,Math.floor(s.world.minutes/DAY),
   s.world.minutes%DAY);
 if(s.world.location!==originalLocation||
  !afterClinician?.presence||
  afterClinician.presence.originHash!==clinician.p.originHash||
  ending?.status!==priorStatus||
  ending.stamina!==priorStamina||
  JSON.stringify(ending.wounds)!==JSON.stringify(priorWounds))
  throw Error('Original patient or independently present clinician changed during the actual examination; no assessment or cost can be committed');
 // The patient's location is re-read; a local adult or beast cannot
 // magically remain on site after an independent world movement.
 assessedPatient(s,p.patientId);
 const q={origin:CLINICAL_ASSESSMENT,
  patientId:p.patientId,patientName:patient.name,
  patientKind:patient.kind,patientCombatantId:patient.combatantId,
  patientSourceSeal:patient.sourceSeal,
  patientPresenceSeal:patient.actualPresenceSeal,
  clinicianId:p.clinicianId,clinicianOriginHash:clinician.p.originHash,
  clinicianPresenceSeal:clinician.shift.presence.hash,
  location:originalLocation,witness:structuredClone(ev),
  witnessHash:assessmentHash(ev),
  startMinute:beforeMinute,originalStartClock:E.clock({world:{minutes:beforeMinute}}),
  endMinute:s.world.minutes,actualMinutes:d.actualMinutes,
  originalObservedCondition:patient.observed.condition,
  woundsBefore:priorWounds,woundsAfter:[...ending.wounds],
  patientStatusBefore:priorStatus,patientStatusAfter:ending.status,
  patientStaminaBefore:priorStamina,patientStaminaAfter:ending.stamina,
  noCureOrProcedurePerformed:true,
  noClinicalConsentRollOrInventedFee:true};
 const row={source:q,seal:assessmentHash(q)};
 (s.table.sourceClinicalAssessments||=[]).push(row);
 C.event(s,'injury',
  clinician.p.name+' completes a genuine limited assessment of '+patient.name+
  '; no injury was healed by observation alone.',{
   origin:CLINICAL_ASSESSMENT,patientId:p.patientId,
   clinicianId:p.clinicianId,assessmentSeal:row.seal,
   minutes:d.actualMinutes,noTreatmentPerformed:true});
 verifyAssessments(s);
 return {assessed:true,patientId:p.patientId,clinicianId:p.clinicianId,
  actualObservedCondition:patient.observed.condition,
  elapsedMinutes:d.actualMinutes,sourceSeal:row.seal,
  noAutomaticTreatmentOrDiagnosis:true,
  noRankLicenceOrSpeciesTreatmentPermissionInferred:true,
  noUnwitnessedConsentOrCost:true};
}


// One presently supported original material action, NOT a universal medical
// technique: a practitioner with genuinely earned + independently attested
// balm application can treat one CURRENT original Light wound on a
// consenting human (including a linked emergent adult). This reuses Combat
// completedLightBalm, Unified's actual item inventory/conservation and the
// SAME open-site bodily/presence reader as clinical assessment. No species
// competence, veterinary procedure, emergency incapacity or advanced surgery
// is inferred. Other legitimate methods must be integrated by their own
// actual source and are not ruled impossible.
const LIGHT_CARE='original-source-consented-human-light-balm-care-v2',
 GM_LIGHT_CARE='gm-witnessed-source-current-human-light-balm-care-v2',
 LIGHT_METHOD='wound-balm-application';
function verifyLightCare(s){
 const history=s.table?.sourceClinicalLightCare;
 if(history===undefined)return [];
 if(!Array.isArray(history)||history.length>256)
  throw Error('Original clinical Light-care receipt history is invalid');
 const seen=new Set();
 for(const row of history){
  const q=row?.source,d=q?.witness?.details,
   bw=q?.woundsBefore,aw=q?.woundsAfter;
  const world=require('../world/simulation').peek(s),
   professional=world?.emergentPeople?.people?.[q?.clinicianId?.slice(9)],
   attestation=professional?.career?.attestations?.find(a=>
    a.id===q?.attestationId&&
    a.sourceHash===q?.originalAttestationSourceHash);
  if(!q||row.seal!==assessmentHash(q)||
   q.origin!==LIGHT_CARE||seen.has(q.witnessHash)||
   q.witnessHash!==assessmentHash(q.witness)||
   q.witness?.type!=='story'||
   q.witness?.day!==Math.floor(q.startMinute/DAY)+1||
   q.witness?.time!==q.originalStartClock||
   typeof q.witness?.text!=='string'||
   q.witness.text.trim().length<25||q.witness.text.length>900||
   d?.origin!==GM_LIGHT_CARE||
   d.patientId!==q.patientId||d.clinicianId!==q.clinicianId||
   d.location!==q.location||d.worldMinute!==q.startMinute||
   d.patientSourceSeal!==q.patientSourceSeal||
   d.patientPresenceSeal!==q.patientPresenceSeal||
   d.clinicianOriginHash!==q.clinicianOriginHash||
   d.clinicianPresenceSeal!==q.clinicianPresenceSeal||
   d.method!==LIGHT_METHOD||q.method!==LIGHT_METHOD||
   d.attestationId!==q.attestationId||
   d.originalCondition!==q.originalCondition||
   d.actualMinutes!==q.actualMinutes||
   d.patientActuallyConsented!==true||
   d.clinicianIndependentlyAccepted!==true||
   d.playerActuallyProvidedBalm!==true||
   d.noOtherWoundOrStatusChosen!==true||
   d.notCompelledByPlayerOrEngine!==true||
   !Number.isInteger(q.startMinute)||q.startMinute<0||
   !Number.isInteger(q.actualMinutes)||q.actualMinutes<10||
   q.actualMinutes>90||
   q.endMinute!==q.startMinute+q.actualMinutes||
   !['player','human'].includes(q.patientKind)||
   (q.patientKind==='player'?
    (q.patientId!=='player'||q.patientCombatantId!=='player'):
    (!/^emergent:person_[0-9]+$/.test(q.patientId)||
     q.patientCombatantId!=='npc_'+q.patientId.slice(9)))||
   !/^[a-f0-9]{64}$/.test(q.clinicianOriginHash||'')||
   !/^[a-f0-9]{64}$/.test(q.clinicianPresenceSeal||'')||
   !/^[a-f0-9]{64}$/.test(q.providerSourceHash||'')||
   !professional||professional.originHash!==q.clinicianOriginHash||
   !require('../world/person-careers').verify(professional)||
   !attestation||attestation.method!==LIGHT_METHOD||
   typeof attestation.scope!=='string'||
   !/\bhuman\b/i.test(attestation.scope)||
   !/\blight\b/i.test(attestation.scope)||
   !/\bbalm\b/i.test(attestation.scope)||
   !q.originalAttestationSource||
   q.originalAttestationSource.id!==q.attestationId||
   q.originalAttestationSource.method!==LIGHT_METHOD||
   q.originalAttestationSource.personId!==professional.id||
   q.originalAttestationSource.personOriginHash!==professional.originHash||
   assessmentHash(q.originalAttestationSource)!==q.originalAttestationSourceHash||
   assessmentHash(q.originalAttestationSource)!==attestation.sourceHash||
   !Number.isInteger(attestation.issuedDay)||
   attestation.issuedDay>Math.floor(q.startMinute/DAY)||
   (attestation.status==='revoked'&&
    attestation.revocation?.source?.day<=Math.floor(q.startMinute/DAY))||
   !Number.isInteger(q.actualBalmBefore)||q.actualBalmBefore<1||
   q.actualBalmAfter!==q.actualBalmBefore-1||
   q.balmUnitsConsumed!==1||
   !Array.isArray(bw)||bw.length!==3||!Array.isArray(aw)||aw.length!==3||
   bw.some((x,i)=>!Number.isInteger(x)||x<0||x>20||
    aw[i]!==(i===0?x-1:x))||
   bw[0]<1||q.originalCondition!==(
    bw[2]?'gravely wounded':bw[1]?'visibly hurt':'minor visible wounds')||
   q.patientStatusBefore!=='ok'||
   q.patientStatusAfter!=='ok'||
   q.patientStaminaAfter!==q.patientStaminaBefore||
   q.noAdditionalTreatmentRollOrFreeMaterial!==true||
   q.noWagesOrFullRecoveryGranted!==true)
   throw Error('Original evidence for individually consented balm care, exact Light injury, physical material and unchanged other wound state was altered');
  seen.add(q.witnessHash);
 }
 return history;
}
function completeWitnessedLightCare(s,p={}){
 if(s?.mechanicsVersion!==2)
  throw Error('Open human Light-care is an isolated candidate v2 original source, not a retroactive v1 cure');
 return C.atomic(s,trial=>completeWitnessedLightCareCore(trial,p));
}
function completeWitnessedLightCareCore(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).some(x=>!['patientId','clinicianId','attestationId','witnessIndex'].includes(x))||
  typeof p.patientId!=='string'||typeof p.clinicianId!=='string'||
  typeof p.attestationId!=='string'||
  !Number.isInteger(p.witnessIndex)||p.witnessIndex<0)
  throw Error('Only an original human patient, actual medical professional, specific attestation and witnessed material treatment are accepted');
 if(s.battle||s.encounter||s.table?.activeTacticalPursuit||
  s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Ordinary consensual Light wound treatment cannot begin during an unresolved emergency encounter');
 const patient=assessedPatient(s,p.patientId);
 if(!['player','human'].includes(patient.kind))
  throw Error('One verified human Light-care method cannot be transferred to any beast or species without original individual species-specific clinical competence');
 if(patient.c.wounds[0]<1)
  throw Error('The real present patient has no original Light wound that balm can treat');
 const doctor=require('./tactical-companion-specialist').provider(
   s,p.clinicianId,{method:LIGHT_METHOD,attestationId:p.attestationId}),
  ev=s.log?.[p.witnessIndex],d=ev?.details,
  at=s.world.minutes,from=s.world.location,
  stock=s.player.inventory?.healing_balm??0,
  previous=verifyLightCare(s);
 if(!ev||ev.type!=='story'||typeof ev.text!=='string'||
  ev.text.trim().length<25||ev.text.length>900||
  ev.day!==E.day(s)||ev.time!==E.clock(s)||
  d?.origin!==GM_LIGHT_CARE||
  d.patientId!==p.patientId||d.clinicianId!==p.clinicianId||
  d.location!==from||d.worldMinute!==at||
  d.patientSourceSeal!==patient.sourceSeal||
  d.patientPresenceSeal!==patient.actualPresenceSeal||
  d.clinicianOriginHash!==doctor.p.originHash||
  d.clinicianPresenceSeal!==doctor.shift.presence.hash||
  d.method!==LIGHT_METHOD||d.attestationId!==p.attestationId||
  d.originalCondition!==patient.observed.condition||
  !Number.isInteger(d.actualMinutes)||d.actualMinutes<10||
  d.actualMinutes>90||
  d.patientActuallyConsented!==true||
  d.clinicianIndependentlyAccepted!==true||
  d.playerActuallyProvidedBalm!==true||
  d.noOtherWoundOrStatusChosen!==true||
  d.notCompelledByPlayerOrEngine!==true||
  previous.some(row=>row.source.witnessHash===assessmentHash(ev)))
  throw Error('An actually witnessed uncoerced patient, source-qualified present clinician, genuine single Light injury and voluntarily provided balm are required');
 if(!Number.isInteger(stock)||stock<1)
  throw Error('A real previously owned healing_balm unit is required; no free medical supplies or debt are created');
 const Combat=require('./combat'),before=[...patient.c.wounds],
  beforeStamina=patient.c.stamina,beforeStatus=patient.c.status,
  plan=Health.planItems(s,{healing_balm:-1}),
  evidence=doctor.evidence,
  attestation=doctor.p.career.attestations.find(x=>x.id===p.attestationId);
 if(!evidence?.originalAttestation||!attestation||
  attestation.status!=='issued'||attestation.method!==LIGHT_METHOD||
  typeof attestation.scope!=='string'||
  !/\bhuman\b/i.test(attestation.scope)||
  !/\blight\b/i.test(attestation.scope)||
  !/\bbalm\b/i.test(attestation.scope)||
  evidence.demonstratedExactMethod!==true||
  evidence.independentlyAttestedExactMethod!==true)
  throw Error('An earned original exact medical balm method plus independently signed unexpired personal attestation is required');
 E.advance(s,d.actualMinutes);
 W.finalizeTime(s,at);
 Health.sync(s,{source:'wounds'});
 const later=s.table.combatants?.[patient.combatantId],
  realm=require('../world/simulation').peek(s),
  person=require('../world/person-presence').resolve(
   realm,p.clinicianId,from,Math.floor(s.world.minutes/DAY),
   s.world.minutes%DAY);
 if(!later||s.world.location!==from||
  later.status!==beforeStatus||later.stamina!==beforeStamina||
  JSON.stringify(later.wounds)!==JSON.stringify(before)||
  !person?.presence||person.presence.originHash!==doctor.p.originHash)
  throw Error('The genuine patient or independent clinician changed before the completed balm application; no resources or effect are committed');
 // Care remains tied to the same actual local patient rather than a
 // previously witnessed person who travelled away during world ticks.
 assessedPatient(s,p.patientId);
 Health.applyItems(s,plan);
 const physical=Combat.completedLightBalm(s,patient.combatantId);
 Health.sync(s,{source:'wounds'});
 const after=s.table.combatants[patient.combatantId],
  source={origin:LIGHT_CARE,
   patientId:p.patientId,patientKind:patient.kind,
   patientCombatantId:patient.combatantId,
   patientSourceSeal:patient.sourceSeal,
   patientPresenceSeal:patient.actualPresenceSeal,
   clinicianId:p.clinicianId,clinicianOriginHash:doctor.p.originHash,
   clinicianPresenceSeal:doctor.shift.presence.hash,
   location:from,method:LIGHT_METHOD,attestationId:p.attestationId,
   providerSourceHash:assessmentHash(evidence.originalAttestation),
   originalAttestationSource:structuredClone(attestation.source),
   originalAttestationSourceHash:attestation.sourceHash,
   witness:structuredClone(ev),witnessHash:assessmentHash(ev),
   startMinute:at,originalStartClock:ev.time,
   endMinute:s.world.minutes,actualMinutes:d.actualMinutes,
   originalCondition:patient.observed.condition,
   woundsBefore:before,woundsAfter:[...after.wounds],
   patientStatusBefore:beforeStatus,patientStatusAfter:after.status,
   patientStaminaBefore:beforeStamina,patientStaminaAfter:after.stamina,
   actualBalmBefore:stock,
   actualBalmAfter:s.player.inventory?.healing_balm??0,
   balmUnitsConsumed:1,noAdditionalTreatmentRollOrFreeMaterial:true,
   noWagesOrFullRecoveryGranted:true};
 const row={source,seal:assessmentHash(source)};
 (s.table.sourceClinicalLightCare||=[]).push(row);
 C.event(s,'injury',doctor.p.name+' completes one physically supplied and source-qualified original Light wound balm application for '+patient.name+'; all other wounds remain.',{
  origin:LIGHT_CARE,patientId:p.patientId,clinicianId:p.clinicianId,
  careSeal:row.seal,elapsedMinutes:d.actualMinutes,
  consumedActualBalmUnits:1,noOtherInjuriesOrResourcesHealed:true});
 verifyLightCare(s);
 return {completed:true,patientId:p.patientId,
  clinicianId:p.clinicianId,originalTreatment:physical.treated,
  actualBalmUnitsUsed:1,elapsedMinutes:d.actualMinutes,
  sourceSeal:row.seal,noAutomaticOtherWoundRecovery:true,
  noNewSpeciesCapabilityOrMedicalLicence:true,
  noNewWagesOrAdditionalTreatmentRoll:true};
}

module.exports={intake,recover,status,verifyHistory,
 CLINICAL_ASSESSMENT,GM_ASSESSMENT,assessCurrentPatient,verifyAssessments,
 LIGHT_CARE,GM_LIGHT_CARE,LIGHT_METHOD,completeWitnessedLightCare,verifyLightCare};
