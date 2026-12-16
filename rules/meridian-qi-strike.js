'use strict';
// First verifiably earned Meridian technique — distinct from a Gate opening.
// The old prototype explicitly names Qi Strike but the live wound combat
// requires actual education, a real first Gate and cost-accounted Qi.
const Crypto=require('node:crypto');
const SelfTech=require('./self-taught-basic-techniques');
const E=require('../engine.js'),C=require('./core'),Build=require('./build'),
 World=require('./world'),Health=require('./unified'),Practice=require('./earned-practice');
const ID='qi_strike',DAYS=6,FEE=300,DC=13,DAMAGE=8;
const FORM=Object.freeze({damage:DAMAGE,rng:'close',area:'single',projectionM:0,riders:0});
const SOURCE='Professor Sera first-gate Meridian anatomy instruction at Lumenfall Annex for the pre-authored Qi Strike pattern';
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function noClaims(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Meridian Qi Strike lessons accept no chosen Gate, bonus, Qi cost, quality, teacher, roll or result');
}
function gate(s){
 const m=s.player?.meridian,records=s.table?.powerPhysiology?.meridian?.gateRecords||[];
 const opened=m?.gates?.[0],record=records.find(x=>x.number===1);
 if(!Number.isInteger(m?.stage)||m.stage<3||
    !Array.isArray(m.gates)||m.gates.length<1||
    opened?.number!==1||opened.band!=='Lower'||
    !['Sound','Perfect','Flawed'].includes(opened.quality)||
    !record||record.band!=='Lower'||record.quality!==opened.quality||
    !Number.isInteger(record.day)||record.day<1||record.day>E.day(s)||
    !Number.isInteger(s.table?.powerPhysiology?.meridian?.primaryMapped)||
    s.table.powerPhysiology.meridian.primaryMapped!==12)
  throw Error('Qi Strike requires the genuine first Lower Meridian Gate and all 12 previously mapped Primary Meridians');
 const qi=Build.qiTechniqueCost(FORM);
 if(qi!==3)throw Error('The authored first-gate Qi Strike budget must remain fixed at 3 Qi');
 return {qi,opened,record};
}
// Candidate capability route reuses the original technique ledger.
const CAPABILITY='source-earned-first-gate-qi-strike-capability-v2',
 WITNESS='gm-witnessed-first-gate-qi-strike-capability-v2',
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 integer=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function candidateAnatomy(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Qi Strike capability required');
 const g=gate(s),phys=s.table.powerPhysiology.meridian,
  original=require('./meridian-early-capability').permanent(s),first=phys.candidateFirstGate?.at(-1);
 if(original.system!=='meridian'||!eq(original.earnedGates,s.player.meridian.gates)||
    !eq(first?.source?.opened,g.opened))
  throw Error('Actually earned original First Gate anatomy required');
 if(!require('./congenital-phenotype').externalConduit(require('./character').candidatePhenotype(s),'ordinary-external-qi').allowed)
  throw Error('Original congenital physiology lacks the ordinary external Qi conduit');
 return {gate:structuredClone(g.opened),record:structuredClone(g.record),sourceSeal:first.seal,
  completedMinute:first.source.started+first.source.minutes};
}
function candidateWitness(w,actor,site,minute){
 const d=w?.details,clock={world:{minutes:minute}};
 return w?.type==='story'&&w.day===E.day(clock)&&w.time===E.clock(clock)&&prose(w.text)&&
  d?.origin===WITNESS&&d.actorId===actor&&d.location===site&&d.techniqueId===ID&&d.gate===1&&
  d.noLivingTargetOrDamage===true&&d.noSustainedReinforcementOrSecondTechnique===true&&
  d.actualUnassistedOrConsentedInstruction===true&&d.controlledReturn===true&&
  prose(d.actualControlledContactObservation)&&prose(d.actualReinforcementObservation)&&prose(d.actualPressureLimit);
}
function constitutionalPreparation(s,w,minute){
 const requested=w.details?.useThousandCurrentPreparation;
 if(requested===undefined)return null;
 if(requested!==true||!require('./congenital-origins').supportsCatalogue(s.campaign?.constitutionCatalogueVersion,8))
  throw Error('Actual earned Thousand-Current contact preparation required');
 // The original permanent owner has already replayed the structural
 // circulation history; explicitly verify it again before use.
 const history=require('./meridian-player-circulation').verify(s).filter(x=>x.source.completedMinute<=minute),
  proof=require('./meridian-thousand-current').strikePreparation(require('./congenital-phenotype').playerProfile(s),history,minute);
 if(!proof)throw Error('Actual earned Thousand-Current contact preparation required');
 return proof;
}
function candidateDC(g,w){
 const D=require('./situational-difficulty');
 return D.derive(SelfTech.TYPES[ID].dc+(g.gate.quality==='Flawed'?2:0),D.forActor(w.details,'operation')).dc;
}
function candidateItem(row){
 const x=row.source;
 return {techniqueId:ID,kind:SelfTech.TYPES[ID].kind,route:'capability',source:CAPABILITY,
  learnedAtMinute:x.finishedMinute,gate:1,gateQuality:x.anatomy.gate.quality,gateOpenedDay:x.anatomy.record.day,
  qiCost:3,damage:DAMAGE,range:'close',nonlethal:true,attemptSeal:row.seal,witnessHash:x.witnessHash,rollHash:x.rollHash};
}
function candidateLearned(s){
 const rows=s.table?.meridianQiStrikeStudy?.candidateAttempts||[],item=s.table?.meridianTechniques?.[ID];
 if(!Array.isArray(rows)||rows.length>480)throw Error('Invalid candidate Qi Strike practice archive');
 if(!rows.length){
  if(item?.route==='capability')throw Error('Candidate Qi Strike has no original successful demonstration');
  return null;
 }
 const root=candidateAnatomy(s),actor=s.player.capabilityProfile?.grouped?.source?.actorId;
 let last=root.completedMinute,learned=null;const seen=new Set();
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==digest(x)||x.origin!==CAPABILITY||x.actorId!==actor||learned||
   !eq(x.anatomy,root)||!integer(x.startedMinute,last,s.world.minutes)||x.finishedMinute!==x.startedMinute+15||x.finishedMinute>s.world.minutes||
   !candidateWitness(x.witness,actor,x.location,x.startedMinute)||x.witnessHash!==digest(x.witness)||seen.has(x.witnessHash)||
   !integer(x.rngBefore,1,0xffffffff)||!integer(x.wisdom,1,30)||!integer(x.skillBefore?.rank,0,5)||
   !integer(x.skillBefore?.xp,0,10000000)||!integer(x.stability,35,100)||!integer(x.flow,1,100000)||
   !integer(x.qiBefore,3,100000)||x.qiSpent!==3||x.qiAfter!==x.qiBefore-3||
   !integer(x.staminaBefore,1,100000)||x.staminaSpent!==1||x.staminaAfter!==x.staminaBefore-1||
   !eq(x.woundsBefore,[0,0,0])||x.rollEvent?.type!=='roll'||x.rollEvent.day!==x.witness.day||x.rollEvent.time!==x.witness.time||
   x.rollHash!==digest(x.rollEvent)||!eq(x.rollEvent.details,x.check))
   throw Error('Candidate Qi Strike demonstration history was altered');
  const theory=x.theory===undefined?null:require('./disciplines').witnessedTheory(s,'meridian',x.theory.sourceId,x.startedMinute),mentor=SelfTech.replayMentor(s,ID,null,x.startedMinute,x.mentor,x.location),school=SelfTech.schoolKnowledge(s,ID,x.witness,x.startedMinute,x.school);
  if(x.theory!==undefined&&!eq(theory,x.theory)||[theory,mentor,school].filter(Boolean).length>1)throw Error('Original Qi Strike learning guidance altered');
  const preparation=constitutionalPreparation(s,x.witness,x.startedMinute);
  if(!eq(x.constitutionalPreparation,preparation??undefined))throw Error('Original Qi Strike constitutional preparation altered');
  const rng={rngState:x.rngBefore},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,Math.floor((x.wisdom-10)/2)+2*x.skillBefore.rank+(theory?.bonus||mentor?.bonus||school?.bonus||0)+(preparation?.learningBonus??0),candidateDC(root,x.witness))};
  const skill=structuredClone(x.skillBefore);E.applySkillPractice(skill,check.success?2:1,Math.floor(x.startedMinute/8640));
  if(!eq(check,x.check)||x.rngAfter!==rng.rngState||!eq(skill,x.skillAfter)||x.success!==check.success||
   !eq(x.woundsAfter,check.degree==='severe failure'?[1,0,0]:[0,0,0]))
   throw Error('Candidate Qi Strike original check, skill or bodily consequence failed replay');
  seen.add(x.witnessHash);last=x.finishedMinute;if(check.success)learned=row;
 }
 if(!learned){if(item?.route==='capability')throw Error('Candidate Qi Strike is not yet earned');return null;}
 if(!eq(item,candidateItem(learned)))throw Error('Candidate Qi Strike learned record differs from actual successful demonstration');
 return item;
}
function demonstrate(s,{route,witnessIndex,guidanceId,mentorWitnessIndex,...extra}={}){
 return C.atomic(s,t=>{
  if(route!=='capability'||Object.keys(extra).length||t.battle||t.encounter||t.table?.activeTacticalPursuit)
   throw Error('Safe current witnessed Qi Strike capability demonstration required');
  const root=candidateAnatomy(t),old=candidateLearned(t),p=t.player,c=t.table?.combatants?.player,
   start=t.world.minutes,site=t.world.location,actor=p.capabilityProfile?.grouped?.source?.actorId;
  if(old||t.table?.meridianTechniques?.[ID])throw Error('This original Qi Strike is already learned');
  const w=Number.isInteger(witnessIndex)?structuredClone(t.log[witnessIndex]):null,rows=t.table?.meridianQiStrikeStudy?.candidateAttempts||[];
  if(!actor||!candidateWitness(w,actor,site,start)||rows.some(r=>r.source.witnessHash===digest(w))||
   start<Math.max(root.completedMinute,rows.at(-1)?.source.finishedMinute??0)||rows.length>=480)
   throw Error('Current original Qi Strike contact and safe return witness required');
  if(!c||c.status!=='ok'||!eq(c.wounds,[0,0,0])||!integer(c.boxes?.[0],1,100)||c.ward||c.candidateMeridianReinforcement||
   p.conditions?.length||p.stamina!==c.stamina||!integer(c.stamina,1,100000)||!integer(p.qi,3,100000)||
   !integer(p.meridian.stability,35,100)||!integer(p.meridian.flow,1,100000))
   throw Error('Actual uninjured stable circulation, Qi and Stamina required');
  const theory=require('./disciplines').witnessedTheory(t,'meridian',guidanceId,start),mentor=SelfTech.mentorFromIndex(t,ID,null,start,mentorWitnessIndex),school=SelfTech.schoolKnowledge(t,ID,w,start);
  if([theory,mentor,school].filter(Boolean).length>1)throw Error('Use the applicable instruction source without stacking teaching bonuses');
  const preparation=constitutionalPreparation(t,w,start);
  const x={origin:CAPABILITY,actorId:actor,location:site,anatomy:root,startedMinute:start,finishedMinute:start+15,...(theory?{theory}:{}),...(mentor?{mentor}:{}),...(school?{school}:{}),...(preparation?{constitutionalPreparation:preparation}:{}),
   witness:w,witnessHash:digest(w),rngBefore:t.rngState,wisdom:C.int(p.attributes.wis,'Wisdom',1,30),
   skillBefore:structuredClone(p.skills.cultivation),stability:p.meridian.stability,flow:p.meridian.flow,
   qiBefore:p.qi,qiSpent:3,staminaBefore:c.stamina,staminaSpent:1,woundsBefore:[...c.wounds]};
  p.qi-=3;c.stamina--;p.stamina=c.stamina;
  x.check=C.check(t,{modifier:Math.floor((x.wisdom-10)/2)+2*x.skillBefore.rank+(theory?.bonus||mentor?.bonus||school?.bonus||0)+(preparation?.learningBonus??0),dc:candidateDC(root,w),label:'Original First-Gate Qi Strike capability demonstration'});
  x.rollEvent=structuredClone(t.log.at(-1));x.rollHash=digest(x.rollEvent);x.rngAfter=t.rngState;
  const pp=Practice.award(t,{skill:'cultivation',check:x.check,risky:true});
  x.skillAfter=structuredClone(p.skills.cultivation);
  if(x.check.degree==='severe failure')require('./combat').harm(t,c,2);
  x.success=x.check.success;x.qiAfter=p.qi;x.staminaAfter=c.stamina;x.woundsAfter=[...c.wounds];
  const row={source:x,seal:digest(x)};
  (t.table.meridianQiStrikeStudy||={attempts:[]}).candidateAttempts=rows.concat(row);
  if(x.success)(t.table.meridianTechniques||={})[ID]=candidateItem(row);
  E.advance(t,15);World.finalizeTime(t,start);Health.sync(t,{source:'legacy'});
  if(!!candidateLearned(t)!==x.success)throw Error('Candidate Qi Strike capability failed source replay');
  C.event(t,'progress',x.success?'The original First-Gate contact technique is personally learned.':'The attempt expends effort but does not establish the contact technique.',{origin:CAPABILITY,learned:x.success,qiSpent:3,staminaSpent:1,sourceSeal:row.seal});
  return {...pp,techniqueId:ID,learned:x.success,check:x.check,elapsedMinutes:15,qiSpent:3,staminaSpent:1,observableInjury:!eq(x.woundsBefore,x.woundsAfter),...(theory?{theoreticalGuidance:theory}:{}),...(mentor?{practicalGuidance:{medium:mentor.medium,teacherId:mentor.teacherId,noAutomaticLearning:true}}:{}),...(school?{schoolGuidance:{traditionId:school.traditionId,noAutomaticLearning:true}}:{}),noExtraRoll:true};
 });
}
function status(s,p={}){
 noClaims(p);
 const learned=s.table?.meridianTechniques?.[ID];
 if(s.mechanicsVersion===2&&(learned?.route==='capability'||s.table?.meridianQiStrikeStudy?.candidateAttempts?.length))candidateLearned(s);
 return {techniqueId:ID,known:!!learned,
  requiredGate:1,requiredStage:3,
  energy:'Qi',qiCost:Build.qiTechniqueCost(FORM),
  damage:DAMAGE,range:'close',nonlethal:true,
  school:'Meridian first-gate reinforcement strike',
  academyInstructor:'Professor Sera',studyDays:DAYS,feeTalons:FEE/100,
  learnedAtMinute:learned?.learnedAtMinute??null,
  alternateRoute:'independent',independentStudyDays:12,independentFeeTalons:0,
  independentStudyDC:15,
  ...(s.mechanicsVersion===2?{capabilityRoute:'capability',capabilityPracticeMinutes:15,capabilityPracticeQi:3,capabilityPracticeStamina:1}:{}),
  note:'Opening a Gate does not instantly teach this technique, but a paid instructor is one path rather than a universal law'};
}
function learn(s,p={}){
 if(p?.route==='capability')return demonstrate(s,p);
 if(p&&p.route==='independent')return SelfTech.learn(s,ID,p);
 noClaims(p);
 const {qi,opened,record}=gate(s),doctor=E.NPCS.sera,
  site=E.LOCATIONS.academy;
 if(s.world?.location!=='academy'||site?.facilities?.includes('academy')!==true||
    doctor?.location!=='academy'||doctor.profession!=='Meridian anatomist')
  throw Error('Actual Lumenfall Academy and its named Meridian anatomist Professor Sera are required');
 if(s.battle||s.encounter)
  throw Error('An active dangerous scene cannot be converted into a safe sixday Meridian lesson');
 if((s.player.partnerIds||[]).length)
  throw Error('A real sixday teaching period with beast partners requires separate warranted care and feeding');
 const combatant=s.table?.combatants?.player;
 if(s.player.health!==s.player.maxHealth||
    (combatant&&(combatant.status!=='ok'||combatant.wounds.some(n=>n>0))))
  throw Error('A significantly injured character must receive actual medical care before sustained Qi training');
 if(s.table?.meridianTechniques?.[ID])
  throw Error('This earned Qi Strike technique has already been mastered');
 const attempts=s.table?.meridianQiStrikeStudy?.attempts||[];
 if(!Array.isArray(attempts)||attempts.some(x=>
    Number.isInteger(x.completedMinute)&&s.world.minutes-x.completedMinute<6*1440))
  throw Error('A previously unsuccessful course requires a fresh full sixday preparation before another attempt');
 if(!Number.isFinite(s.player.coins)||s.player.coins*100<FEE)
  throw Error('Three real Talons of teaching materials and laboratory access are required');
 const rank=C.int(s.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5);
 const wisdom=C.int(s.player.attributes?.wis,'recorded Wisdom',1,30);
 const started=s.world.minutes;
 Health.spend(s,{scales:FEE,reason:'Real Meridian Qi Strike sixday anatomy and practical study with Professor Sera'});
 C.event(s,'world','Professor Sera supervises genuine First-Gate anatomy and the fixed Qi Strike reinforcement pattern.',{
  origin:'sourced-first-gate-qi-strike-study',teacher:doctor.name,location:'academy',
  source:SOURCE,techniqueId:ID,gate:opened.number,gateQuality:opened.quality,
  gateOpenedDay:record.day,durationDays:DAYS,feeScales:FEE,qiCost:qi,damage:DAMAGE
 });
 const witnessIndex=s.log.length-1,witnessHash=digest(s.log[witnessIndex]);
 const check=C.check(s,{modifier:Math.floor((wisdom-10)/2)+2*rank,
  dc:DC,label:'Professor Sera first-gate Qi Strike practical demonstration'});
 const rollIndex=s.log.length-1,rollHash=digest(s.log[rollIndex]);
 const pp=Practice.award(s,{skill:'cultivation',check,risky:true});
 World.advance(s,DAYS);
 s.table||={};s.table.meridianQiStrikeStudy||={attempts:[]};
 s.table.meridianQiStrikeStudy.attempts.push({
  techniqueId:ID,source:SOURCE,instructor:doctor.name,location:'academy',
  startedMinute:started,completedMinute:s.world.minutes,
  gate:opened.number,gateQuality:opened.quality,gateOpenedDay:record.day,
  roll:check.roll,success:check.success,rollIndex,rollHash,
  witnessIndex,witnessHash,feeScales:FEE,qiCost:qi,damage:DAMAGE
 });
 if(check.success){
  s.table.meridianTechniques||={};
  s.table.meridianTechniques[ID]={
   techniqueId:ID,kind:'earned-lower-gate-meridian-strike',source:SOURCE,
   learnedAtMinute:s.world.minutes,gate:1,
   gateQuality:opened.quality,gateOpenedDay:record.day,
   qiCost:qi,damage:DAMAGE,range:'close',nonlethal:true,
   rollHash,witnessHash,teacher:doctor.name
  };
 }
 Health.sync(s,{source:'legacy'});
 C.event(s,'progress',check.success?
  'Real sixday First-Gate instruction produces one learned Qi Strike technique.':
  'The sixday practical Qi Strike technique lesson does not produce a reliable form; full tuition and time were expended.',{
   origin:'verified-meridian-technique-study',techniqueId:ID,
   result:check.success?'learned':'not-yet-learned',
   sourceWitnessHash:witnessHash,checkEventHash:rollHash,days:DAYS
  });
 return {...pp,techniqueId:ID,learned:check.success,
  check,noExtraRoll:true,studyDays:DAYS,feeTalons:FEE/100,
  qiCost:qi,damage:DAMAGE,range:'close',nonlethal:true};
}
function attackProfile(s,id){
 if(s?.mechanicsVersion===2&&!require('./congenital-phenotype').externalConduit(
  require('./character').candidatePhenotype(s),'ordinary-external-qi').allowed)
  throw Error('Original congenital physiology lacks the ordinary external Qi conduit');
 if(id!==ID)throw Error('Only a genuinely taught First-Gate Qi Strike is an approved playable Meridian combat technique');
 const candidate=s.mechanicsVersion===2&&(s.table?.meridianTechniques?.[ID]?.route==='capability'||s.table?.meridianQiStrikeStudy?.candidateAttempts?.length)?candidateLearned(s):null;
 if(s.mechanicsVersion===2&&s.table?.meridianTechniques?.[ID]?.route==='capability'){
  const learned=candidate;
  if(!learned)throw Error('No verified learned candidate Qi Strike');
  if(s.player.qi<3||!Number.isInteger(s.player.qi))throw Error('Insufficient real Qi for the source-budgeted learned strike');
  const rank=C.int(s.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5),wisdom=C.int(s.player.attributes?.wis,'recorded Wisdom',1,30);
  return {techniqueId:ID,qiCost:3,damage:DAMAGE,offM:0,nonlethal:true,modifier:Math.floor((wisdom-10)/2)+2*rank,source:CAPABILITY};
 }
 if(s.table?.meridianTechniques?.[ID]?.route==='independent')return SelfTech.profile(s,ID);
 const {qi,opened,record}=gate(s),a=s.table?.meridianTechniques?.[ID];
 if(!a||a.techniqueId!==ID||a.kind!=='earned-lower-gate-meridian-strike'||
    a.source!==SOURCE||a.teacher!==E.NPCS.sera?.name||
    a.gate!==1||a.gateQuality!==opened.quality||
    a.gateOpenedDay!==record.day||a.qiCost!==qi||
    a.damage!==DAMAGE||a.range!=='close'||a.nonlethal!==true||
    !Number.isInteger(a.learnedAtMinute)||a.learnedAtMinute>s.world.minutes||
    typeof a.rollHash!=='string'||a.rollHash.length!==64||
    typeof a.witnessHash!=='string'||a.witnessHash.length!==64)
  throw Error('No consistent taught First-Gate Qi Strike ability exists in the verified technique ledger');
 const attempts=s.table?.meridianQiStrikeStudy?.attempts||[];
 if(!Array.isArray(attempts)||!attempts.some(x=>
    x.techniqueId===ID&&x.success===true&&x.source===SOURCE&&
    x.instructor===a.teacher&&x.gate===1&&
    x.gateQuality===a.gateQuality&&x.gateOpenedDay===a.gateOpenedDay&&
    x.rollHash===a.rollHash&&x.witnessHash===a.witnessHash&&
    x.completedMinute===a.learnedAtMinute&&
    x.feeScales===FEE&&x.qiCost===qi&&x.damage===DAMAGE))
  throw Error('The learned Qi Strike has no source-matched original successful teaching record');
 const available=C.int(s.player.qi,'recorded current Qi',0,100000),
  rank=C.int(s.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5),
  wisdom=C.int(s.player.attributes?.wis,'recorded Wisdom',1,30);
 if(available<qi)throw Error('Insufficient real Qi for the source-budgeted learned strike');
 return {techniqueId:ID,qiCost:qi,damage:DAMAGE,offM:0,nonlethal:true,
  modifier:Math.floor((wisdom-10)/2)+2*rank,source:SOURCE};
}

// Candidate v2: this is the ACTUAL first-Gate reinforcement strike, a
// one-contact technique, not a separately acquired sustained Qi shield
// or a Newton multiplier. The Master Prompt's sustained reinforcement
// belongs to later genuine Lower Gate development (the original Build
// calculator first allows it at 36 gates). A stage label or one gate
// never grants the unlearned enduring art.
const ACTIVE='source-earned-first-lower-gate-one-contact-qi-reinforcement-v2',
 FOUR_SECONDS=4000000n;
function tacticalPulse(s,{ability,elapsed,witness}={}){
 const Q=require('./typed-quantity'),Early=require('./meridian-early-capability'),
  m=s?.player?.meridian,phys=s?.table?.powerPhysiology?.meridian,
  lesson=s.table?.meridianTechniques?.[ID],
  accepted=['independent','established','capability'].includes(lesson?.route)||lesson?.route===undefined;
 if(s?.mechanicsVersion!==2||s?.battle?.mode!=='tactical-v2'||
  !ability||ability.techniqueId!==ID||ability.qiCost!==3||
  ability.damage!==DAMAGE||ability.offM!==0||
  !accepted||!lesson||
  elapsed?.kind!=='elapsed'||!witness||
  witness.verifiedTechniqueId!==ID||
  typeof witness.currentLearnedTechniqueLineObservation!=='string'||
  witness.currentLearnedTechniqueLineObservation.trim().length<25||
  witness.currentLearnedTechniqueLineObservation.length>900||
  typeof witness.actualLocalTargetAndResistanceObservation!=='string'||
  witness.actualLocalTargetAndResistanceObservation.trim().length<25||
  witness.actualLocalTargetAndResistanceObservation.length>900||
  !m||![3,4,5,6,7,8,9].includes(m.stage)||
  !Array.isArray(m.gates)||m.gates.length<1||m.gates.length>108||
  m.gates[0]?.number!==1||m.gates[0]?.band!=='Lower'||
  phys?.primaryMapped!==12||
  phys?.gateRecords?.length!==m.gates.length||
  !Number.isInteger(s.player.qi)||s.player.qi<3||
  !Number.isInteger(s.table?.combatants?.player?.stamina)||
  s.table.combatants.player.stamina<1||
  s.table.combatants.player.status!=='ok')
  throw Error('Original earned First-Gate one-contact Qi Strike, real circulation and current bodily ability required');
 if(lesson.route==='capability'&&!candidateLearned(s))throw Error('Actual original successful Qi Strike demonstration required');
 const original=Early.permanent(s),gateInfo=gate(s);
 if(original.system!=='meridian'||
  original.earnedGates?.length!==m.gates.length||
  JSON.stringify(original.earnedGates)!==JSON.stringify(m.gates)||
  gateInfo.record.quality!==m.gates[0].quality||
  gateInfo.qi!==ability.qiCost)
  throw Error('The currently usable Lower Gate and 12 mapped Primaries must match the earned original Meridian physiology');
 const start=Q.validate(elapsed);
 const gateProof=structuredClone(gateInfo.record),
  bodyProof=structuredClone(original),
  lessonSourceHash=digest(lesson),
  source={origin:ACTIVE,techniqueId:ID,
   route:'12-mapped-primary-meridians-through-original-lower-gate-one-to-one-contact',
   initialGate:structuredClone(m.gates[0]),originalGateRecord:gateProof,
   originalGateRecordHash:digest(gateProof),
   originalPermanentPhysiology:bodyProof,
   originalPermanentPhysiologyHash:digest(bodyProof),
   learnedTechniqueSourceHash:lessonSourceHash,
   witnessedCurrentTechniqueLineHash:digest(witness.currentLearnedTechniqueLineObservation),
   witnessedCurrentTargetLineHash:digest(witness.actualLocalTargetAndResistanceObservation),
   sourceEventElapsed:structuredClone(elapsed),
   expiresAfterAction:Q.make('elapsed',start+FOUR_SECONDS),
   qiBefore:s.player.qi,qiCost:gateInfo.qi,qiAfter:s.player.qi-gateInfo.qi,
   oneOriginalContactOnly:true,noSustainedReinforcementOrSecondTechnique:true,
   noAutomaticForceJoulesWardOrWoundPrevention:true,
   noExtraRollOrQiRegeneration:true};
 return {source,seal:digest(source)};
}
function verifyTacticalPulse(p,witness,elapsed,actualCost){
 const Q=require('./typed-quantity'),x=p?.source;
 if(!x||p.seal!==digest(x)||x.origin!==ACTIVE||x.techniqueId!==ID||
  x.route!=='12-mapped-primary-meridians-through-original-lower-gate-one-to-one-contact'||
  x.initialGate?.number!==1||x.initialGate?.band!=='Lower'||
  !['Sound','Perfect','Flawed'].includes(x.initialGate?.quality)||
  x.originalGateRecord?.number!==1||x.originalGateRecord.band!=='Lower'||
  x.originalGateRecord.quality!==x.initialGate.quality||
  x.originalGateRecordHash!==digest(x.originalGateRecord)||
  x.originalPermanentPhysiology?.system!=='meridian'||
  !Array.isArray(x.originalPermanentPhysiology.earnedGates)||
  x.originalPermanentPhysiology.earnedGates.length<1||
  x.originalPermanentPhysiology.earnedGates.length>108||
  JSON.stringify(x.originalPermanentPhysiology.earnedGates[0])!==
    JSON.stringify(x.initialGate)||
  x.originalPermanentPhysiologyHash!==digest(x.originalPermanentPhysiology)||
  !/^[0-9a-f]{64}$/.test(x.learnedTechniqueSourceHash||'')||
  witness?.verifiedTechniqueId!==ID||
  typeof witness.currentLearnedTechniqueLineObservation!=='string'||
  typeof witness.actualLocalTargetAndResistanceObservation!=='string'||
  elapsed?.kind!=='elapsed'||
  x.witnessedCurrentTechniqueLineHash!==
   digest(witness.currentLearnedTechniqueLineObservation)||
  x.witnessedCurrentTargetLineHash!==
   digest(witness.actualLocalTargetAndResistanceObservation)||
  !Number.isInteger(x.qiBefore)||x.qiBefore<3||
  x.qiCost!==3||actualCost!==3||x.qiAfter!==x.qiBefore-3||
  x.sourceEventElapsed?.kind!=='elapsed'||
  Q.validate(x.expiresAfterAction)!==
   Q.validate(x.sourceEventElapsed)+FOUR_SECONDS||
  JSON.stringify(x.sourceEventElapsed)!==JSON.stringify(elapsed)||
  x.oneOriginalContactOnly!==true||
  x.noSustainedReinforcementOrSecondTechnique!==true||
  x.noAutomaticForceJoulesWardOrWoundPrevention!==true||
  x.noExtraRollOrQiRegeneration!==true)return false;
 // A current source-backed action proves the actual lesson and anatomy.
 // The historical receipt is not itself permission to acquire a later
 // stage, a new Qi technique or a different circulation route.
 return true;
}

module.exports={learn,status,attackProfile,gate,FORM,ACTIVE,tacticalPulse,verifyTacticalPulse,CAPABILITY,WITNESS,candidateLearned};
