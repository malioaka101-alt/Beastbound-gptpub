'use strict';
// Independent discovery of existing *basic* patterns. This is not access to
// ancient manuals, NPC secrets, advanced Circles, or unearned gate openings.
// The real practitioner studies their own previously established anatomy,
// spends actual Mana/Qi, practises for two sixdays, and may fail.
const Crypto=require('node:crypto');
const E=require('../engine.js'),C=require('./core'),B=require('./build'),
 World=require('./world'),H=require('./unified'),
 Practice=require('./earned-practice'),Combat=require('./combat');
const DAYS=12;
const TYPES=Object.freeze({
 arcane_spark:Object.freeze({system:'arcane',skill:'arcana',attr:'int',
   dc:14,resource:'mana',energyCost:2,kind:'learned-first-circle-arcane-strike'}),
 arcane_ward:Object.freeze({system:'arcane',skill:'arcana',attr:'int',
   dc:14,resource:'mana',energyCost:2,kind:'learned-first-circle-defensive-ward'}),
 qi_strike:Object.freeze({system:'meridian',skill:'cultivation',attr:'wis',
   dc:15,resource:'qi',energyCost:3,kind:'earned-lower-gate-meridian-strike'})
});
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function shape(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).length!==1||p.route!=='independent')
  throw Error('Self-taught basic techniques accept only route:"independent", not a chosen manual, price, result or difficulty');
}
function sourceFor(id,site){
 const loc=E.LOCATIONS[site];
 if(!TYPES[id]||!loc)throw Error('Only an existing basic technique and real world location can be a self-study source');
 const anatomy=id==='qi_strike'?"the practitioner's own recorded Lower Gate 1":"the practitioner's own constructed Mana Core and First Circle";
 return 'Self-derived '+id+' practice from '+anatomy+' at '+loc.name;
}
function sourceValid(id,source){
 return typeof source==='string'&&Object.keys(E.LOCATIONS)
   .some(site=>source===sourceFor(id,site));
}
function anatomy(s,id){
 if(id==='qi_strike'){
  const g=require('./meridian-qi-strike').gate(s);
  if(g.qi!==3)throw Error('Existing Qi Strike anatomy and cost are inconsistent');
  return {gate:1,gateQuality:g.opened.quality,gateOpenedDay:g.record.day,
   resourceCost:g.qi,damage:8,kind:TYPES[id].kind};
 }
 if(!['arcane_spark','arcane_ward'].includes(id))
  throw Error('This power does not have a proven basic self-study formula');
 const basic=require('./arcane-spark').curriculum(s);
 const form=id==='arcane_spark'?require('./arcane-spark').FORM:
    require('./arcane-ward').FORM;
 const formula=B.spellCost(form);
 if(formula.minCircle!==1||formula.mana!==2||formula.castingDC!==12||
   formula.complexity!==2||formula.load!==1||
   (id==='arcane_spark'&&JSON.stringify(formula)!==JSON.stringify(basic)))
  throw Error('The current First-Circle formula must match its original canonical cost budget');
 return {spellCost:{...formula},acquiredAtCircle:s.player.arcane.circles,
  geometry:s.player.arcane.geometry,resourceCost:formula.mana,
  ...id==='arcane_spark'?{damage:6,range:'close',nonlethal:true}:
     {wardSteps:3,wardMagnitude:0},
  kind:TYPES[id].kind};
}
function learnedRow(s,id){
 return id==='qi_strike'?s.table?.meridianTechniques?.[id]:
  s.table?.arcaneTechniques?.[id];
}
function baselineAttempts(s,id){
 if(id==='arcane_spark')return s.table?.arcaneSparkStudy?.attempts||[];
 if(id==='arcane_ward')return s.table?.arcaneWardStudy?.attempts||[];
 return s.table?.meridianQiStrikeStudy?.attempts||[];
}
function setup(s,id){
 const t=TYPES[id];
 if(!t)throw Error('Unsupported basic technique');
 const a=anatomy(s,id),site=s.world?.location,loc=E.LOCATIONS[site];
 if(!loc)throw Error('An actually visited physical location is required for independent training');
 if(s.encounter||s.battle)
  throw Error('A dangerous current encounter cannot be converted into uninterrupted twelve-day study');
 const c=s.table?.combatants?.player;
 if(c&&c.status!=='ok')throw Error('An incapacitated practitioner cannot study independently');
 if(c?.wounds?.[2]>0)
  throw Error('Critical injuries require genuine treatment before twelve days of unsupervised energy practice');
 if(s.player.partnerIds?.length)
  throw Error('Actual beast partners need their own witnessed daily care during long independent training');
 if(learnedRow(s,id))throw Error('This real basic technique has already been learned');
 const attempts=s.table?.selfTaughtBasic?.attempts||[];
 if(!Array.isArray(attempts)||!Array.isArray(baselineAttempts(s,id))||
    attempts.some(x=>x.techniqueId===id&&
       (!Number.isInteger(x.finishedMinute)||s.world.minutes-x.finishedMinute<6*1440))||
    baselineAttempts(s,id).some(x=>
       Number.isInteger(x.completedMinute??x.finishedMinute)&&
       s.world.minutes-(x.completedMinute??x.finishedMinute)<6*1440))
  throw Error('A previous failed course requires a separately elapsed preparation and recovery period');
 const energy=C.int(s.player[t.resource],t.resource+' available for practical study',0,100000);
 if(energy<t.energyCost)
  throw Error('Real '+(t.resource==='mana'?'Mana':'Qi')+' is needed for independent hands-on technique practice');
 // Long field study is possible but cannot happen without twelve actual
 // days of food. No invented free wilderness provisions or permanent camps.
 const supplies=loc.biome==='settlement'?0:DAYS;
 const inv=s.player.inventory||{};
 if(supplies){
  const rations=C.int(inv.clean_rations||0,'actual clean rations for a remote study period',0,100000);
  if(rations<supplies)
   throw Error('Twelve genuine daily rations are required for a twelve-day remote study period; the same method can also be practised at an established settlement');
 }
 return {t,a,site,loc,supplies,source:sourceFor(id,site)};
}
function learn(s,id,p={}){
 if(['arcane_spark','arcane_ward'].includes(id)&&s?.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(require('./character').candidatePhenotype(s)))throw Error('Original Void-Load external Mana conduit is absent; practical external casting unsupported');
 shape(p);
 const {t,a,site,loc,supplies,source}=setup(s,id);
 const rank=C.int(s.player.skills?.[t.skill]?.rank,'earned technique study skill rank',0,5),
  stat=C.int(s.player.attributes?.[t.attr],'current technique study attribute',1,30);
 const wound=s.table?.combatants?.player;
 const modifier=Math.floor((stat-10)/2)+2*rank-(wound?Combat.penalty(wound):0);
 const started=s.world.minutes,oldQi=s.player.qi,oldMana=s.player.mana;
 C.event(s,'world','The practitioner independently experiments with the basic '+id+
  ' pattern at '+loc.name+' using only their actually developed '+t.system+' physiology.',{
  origin:'actual-independent-basic-technique-study',
  techniqueId:id,source,location:site,biome:loc.biome,
  startedMinute:started,days:DAYS,dc:t.dc,tuitionScales:0,
  resource:t.resource,energyConsumed:t.energyCost,
  foodConsumed:supplies,previouslyEarnedAnatomy:a
 });
 const witnessIndex=s.log.length-1,witnessHash=digest(s.log[witnessIndex]),
  witnessEvent=structuredClone(s.log[witnessIndex]);
 if(supplies){
  s.player.inventory.clean_rations-=supplies;
  if(!s.player.inventory.clean_rations)delete s.player.inventory.clean_rations;
 }
 s.player[t.resource]-=t.energyCost;
 const check=C.check(s,{modifier,dc:t.dc,
  label:'Independent '+id+' technical discovery from actual '+t.system+' practice'});
 const rollIndex=s.log.length-1,rollHash=digest(s.log[rollIndex]),
  rollEvent=structuredClone(s.log[rollIndex]);
 const pp=Practice.award(s,{skill:t.skill,check,risky:true});
 const complication=check.degree==='severe failure'?'failed technical calibration: one Stamina fatigue':null;
 if(complication){
  const combatant=s.table?.combatants?.player;
  if(combatant){
   combatant.stamina=Math.max(0,combatant.stamina-1);
   s.player.stamina=combatant.stamina;
  }else s.player.stamina=Math.max(0,s.player.stamina-1);
 }
 World.advance(s,DAYS);
 s.table||={};s.table.selfTaughtBasic||={attempts:[]};
 const attempt={techniqueId:id,route:'independent',
  source,location:site,startedMinute:started,finishedMinute:s.world.minutes,
  days:DAYS,dc:t.dc,tuitionScales:0,energySpent:t.energyCost,
  resource:t.resource,foodConsumed:supplies,
  rollIndex,rollHash,witnessIndex,witnessHash,
  // Hash-matched original witnesses survive the bounded scene log.
  witnessEvent,rollEvent,
  success:check.success,roll:check.roll,anatomy:a};
 s.table.selfTaughtBasic.attempts.push(attempt);
 if(check.success){
  const row={...a,techniqueId:id,route:'independent',kind:t.kind,
   source,studySite:site,studyStartedMinute:started,
   learnedAtMinute:s.world.minutes,witnessHash,rollHash};
  if(id==='qi_strike'){
   row.qiCost=3;row.teacher=null;row.range='close';row.nonlethal=true;
   s.table.meridianTechniques||={};s.table.meridianTechniques[id]=row;
  }else{
   s.table.arcaneTechniques||={};s.table.arcaneTechniques[id]=row;
  }
 }
 H.sync(s,{source:'legacy'});
 C.event(s,'progress',check.success?
  'The actual twelve-day self-taught '+id+' work produces one learned basic form.':
  'The twelve-day '+id+' experiment does not yield a reliable form; earned practice, materials, fatigue and the honest failure remain.',{
   origin:'independent-technique-result',techniqueId:id,
   route:'independent',sourceWitnessHash:witnessHash,
   checkEventHash:rollHash,success:check.success,
   energySpent:t.energyCost,days:DAYS,complication
  });
 const energyField=t.resource==='mana'?{manaCost:2,castingDC:12}:
  {qiCost:3};
 return {...pp,techniqueId:id,route:'independent',learned:check.success,
  check,feeTalons:0,studyDays:DAYS,elapsedDays:DAYS,
  resourceSpent:t.energyCost,foodConsumed:supplies,complication,
  source,nonlethal:true,noExtraRoll:true,...energyField};
}
function profile(s,id){
 const t=TYPES[id];
 if(!t)throw Error('Unsupported independent technique profile');
 const a=anatomy(s,id),r=learnedRow(s,id),rows=s.table?.selfTaughtBasic?.attempts;
 // An earned first-Circle technique stays grounded in the anatomy and
 // source at the time of learning. Building a second Circle must never
 // rewrite that history or revoke an already proven basic formula.
 const originalAnatomy=id==='qi_strike'?a:
  {...a,acquiredAtCircle:r?.acquiredAtCircle};
 if(!r||r.route!=='independent'||r.techniqueId!==id||
    r.kind!==t.kind||!sourceValid(id,r.source)||
    !E.LOCATIONS[r.studySite]||r.source!==sourceFor(id,r.studySite)||
    !Number.isInteger(r.studyStartedMinute)||r.studyStartedMinute<0||
    !Number.isInteger(r.learnedAtMinute)||
    r.learnedAtMinute-r.studyStartedMinute!==DAYS*1440||
    r.learnedAtMinute>s.world.minutes||
    typeof r.witnessHash!=='string'||r.witnessHash.length!==64||
    typeof r.rollHash!=='string'||r.rollHash.length!==64)
  throw Error('No authenticated independently earned basic technique matches the real body and world history');
 const x=Array.isArray(rows)&&rows.find(z=>
   z.techniqueId===id&&z.route==='independent'&&z.success===true&&
   z.source===r.source&&z.location===r.studySite&&
   z.startedMinute===r.studyStartedMinute&&z.finishedMinute===r.learnedAtMinute&&
   z.witnessHash===r.witnessHash&&z.rollHash===r.rollHash&&
   z.dc===t.dc&&z.days===DAYS&&z.tuitionScales===0&&
   z.resource===t.resource&&z.energySpent===t.energyCost&&
   z.foodConsumed===(E.LOCATIONS[r.studySite].biome==='settlement'?0:DAYS)&&
   JSON.stringify(z.anatomy)===JSON.stringify(originalAnatomy));
 if(!x)throw Error('The self-taught technique is not supported by actual original study evidence');
 // The rolling narration log is not the permanent proof ledger. A saved
 // archive must match original hashes; older saves without one still need
 // the authentic original scene in the live log.
 if((x.witnessEvent&&digest(x.witnessEvent)!==r.witnessHash)||
    (x.rollEvent&&digest(x.rollEvent)!==r.rollHash))
  throw Error('The archived original technique evidence was altered');
 const liveWitness=s.log?.[x.witnessIndex],liveCheck=s.log?.[x.rollIndex],
  witness=liveWitness&&digest(liveWitness)===r.witnessHash?
    liveWitness:x.witnessEvent,
  check=liveCheck&&digest(liveCheck)===r.rollHash?
    liveCheck:x.rollEvent,
  details=witness?.details;
 if(witness?.type!=='world'||details?.origin!=='actual-independent-basic-technique-study'||
    details?.techniqueId!==id||details?.source!==r.source||
    details?.location!==r.studySite||details?.dc!==t.dc||
    details?.resource!==t.resource||details?.energyConsumed!==t.energyCost||
    details?.tuitionScales!==0||details?.days!==DAYS||
    details?.foodConsumed!==x.foodConsumed||
    digest(witness)!==r.witnessHash||
    check?.type!=='roll'||check.details?.success!==true||
    check.details?.dc!==t.dc||check.details?.roll!==x.roll||
    digest(check)!==r.rollHash)
  throw Error('The actual original independent technique study and honest successful check are missing or forged');
 const field=t.resource;
 if(!Number.isInteger(s.player[field])||s.player[field]<t.energyCost)
  throw Error('Insufficient real '+(field==='mana'?'Mana':'Qi')+' to perform the learned technique');
 const stat=C.int(s.player.attributes?.[t.attr],'current technique casting ability',1,30);
 const rank=C.int(s.player.skills?.[t.skill]?.rank,'earned current technique skill rank',0,5);
 const modifier=Math.floor((stat-10)/2)+2*rank;
 if(id==='arcane_spark'){
  if(r.damage!==6||r.range!=='close'||r.nonlethal!==true||
    JSON.stringify(r.spellCost)!==JSON.stringify(a.spellCost)||
    r.geometry!==a.geometry||(!Number.isInteger(r.acquiredAtCircle)||r.acquiredAtCircle<1||r.acquiredAtCircle>a.acquiredAtCircle))
   throw Error('A forged Arcane Spark technique cannot override the original spell architecture');
  return {route:'independent',techniqueId:id,modifier,source:r.source,
    castingDC:12,manaCost:2,damage:6,offM:0,nonlethal:true};
 }
 if(id==='arcane_ward'){
  if(r.wardSteps!==3||r.wardMagnitude!==0||
    JSON.stringify(r.spellCost)!==JSON.stringify(a.spellCost)||
    r.geometry!==a.geometry||(!Number.isInteger(r.acquiredAtCircle)||r.acquiredAtCircle<1||r.acquiredAtCircle>a.acquiredAtCircle))
   throw Error('A forged Arcane Ward cannot replace its real small First-Circle field');
  return {route:'independent',techniqueId:id,modifier,source:r.source,
    castingDC:12,manaCost:2,wardSteps:3,wardMagnitude:0};
 }
 if(r.qiCost!==3||r.gate!==1||r.gateQuality!==a.gateQuality||
    r.gateOpenedDay!==a.gateOpenedDay||r.damage!==8||
    r.range!=='close'||r.nonlethal!==true||r.teacher!==null)
  throw Error('A forged self-taught Meridian record does not match actual Lower Gate 1');
 return {route:'independent',techniqueId:id,modifier,source:r.source,
  qiCost:3,damage:8,offM:0,nonlethal:true};
}
// Candidate direct demonstration of the existing first-Circle formulas.
// Reuse the original self-study and learned-technique records, not a new
// rank, spell catalogue or resource. Original v1 course remains unchanged.
const CAPABILITY='source-earned-basic-arcane-capability-v2',WITNESS='gm-witnessed-basic-arcane-capability-v2',
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,MINUTES=15;
function directRoot(s,id,verifiedRoot){
 if(s.mechanicsVersion!==2||!['arcane_spark','arcane_ward'].includes(id))throw Error('Isolated candidate basic Arcane demonstration required');
 const original=verifiedRoot??require('./arcane-early-capability').permanent(s),first=s.table?.powerPhysiology?.arcane?.candidateRites?.[1];
 if(!original.earnedEarlyStructures.includes('circle1')||first?.source.target!=='circle1')throw Error('Actually earned First Circle required');
 const a=anatomy(s,id);
 return {formationSeal:first.seal,formedMinute:first.source.started+180,geometry:a.geometry,spellCost:a.spellCost};
}
function directWitness(w,id,actor,site,minute){
 const d=w?.details,clock={world:{minutes:minute}};
 return w?.type==='story'&&w.day===E.day(clock)&&w.time===E.clock(clock)&&prose(w.text)&&
  d?.origin===WITNESS&&d.actorId===actor&&d.location===site&&d.techniqueId===id&&
  d.noLivingTargetOrDamage===true&&d.actualUnassistedOrConsentedInstruction===true&&
  d.controlledReturn===true&&prose(d.actualFormulaObservation)&&prose(d.actualBoundedEffect)&&prose(d.actualFailureLimit);
}
function directItem(id,row){
 const x=row.source,a=x.root;
 return {techniqueId:id,kind:TYPES[id].kind,route:'capability',source:sourceFor(id,x.location),
  learnedAtMinute:x.finishedMinute,acquiredAtCircle:x.circle,geometry:a.geometry,spellCost:a.spellCost,
  ...(id==='arcane_spark'?{damage:6,range:'close',nonlethal:true}:{wardSteps:3,wardMagnitude:0}),
  attemptSeal:row.seal,witnessHash:x.witnessHash,rollHash:x.rollHash};
}

// Optional practical knowledge, not a second acquisition system. An actual
// independently chosen GM reply (the existing v2 social convention), exact
// personally earned teacher form and current co-presence are all required.
// Dry demonstration or supervised reading spends the learner's ordinary
// practical session; no unpaid active spell/teacher work or manual custody.
const MENTOR_WITNESS='gm-witnessed-original-technique-teacher-reply-v2';
function mentorKnowledge(s,id,mode,minute,reply,retainedShift){
 if(reply===undefined||reply===null)return null;
 if(['owned-manuscript','supervised-archive'].includes(reply.details?.medium))
  return require('./independent-material-custody').manuscriptGuidance(s,id,mode,minute,reply,retainedShift);
 const d=reply.details,actor=s.player.capabilityProfile?.grouped?.source?.actorId,
  clock={world:{minutes:minute}},realm=require('../world/simulation').peek(s),
  Presence=require('../world/person-presence'),teacherId=d?.teacherId,
  teacher=typeof teacherId==='string'&&/^emergent:person_[0-9]+$/.test(teacherId)?realm?.emergentPeople?.people?.[teacherId.slice(9)]:null;
 if(s.mechanicsVersion!==2||!int(minute,0,s.world.minutes)||!actor||!teacher||
  teacher.actorId!==teacherId||!require('../world/emergent-people').verify(realm,teacher)||
  reply.type!=='story'||reply.day!==E.day(clock)||reply.time!==E.clock(clock)||!prose(reply.text)||
  d.origin!==MENTOR_WITNESS||d.learnerId!==actor||d.techniqueId!==id||
  (d.variationMode??null)!==(mode??null)||d.decision!=='accepted'||
  !['dry-demonstration','supervised-manual'].includes(d.medium)||
  !prose(d.actualExplanation)||!prose(d.actualCorrection)||!prose(d.independentTeacherReply)||
  d.noActivePowerOrPaidWork!==true||d.noAutomaticLearningOrRedistribution!==true||
  (d.medium==='supervised-manual'&&(!prose(d.actualProvidedPage)||d.teacherOwnAuthoredMethod!==true||d.permissionForThisReading!==true)))
  throw Error('Actual independently consenting teacher and exact demonstrated or supervised written method required');
 const shift=retainedShift??Presence.resolve(realm,teacherId,d.location,Math.floor(minute/1440),minute%1440)?.presence;
 if(!shift||!Presence.historicalEmergentShift(teacher,shift,d.location,minute)||
  retainedShift===undefined&&(d.location!==s.world.location||teacher.fatigue>85||
   require('./unified').currentNpcWoundCondition(s,teacherId)?.workAndOrdinaryPracticeBlocked))
  throw Error('Original teacher must actually be present and available for this practical lesson');
 const Study=require('./independent-original-basic-techniques'),Qi=require('./independent-original-qi-strike');
 const learned=mode!==undefined&&mode!==null?
  ['arcane_spark','arcane_ward'].includes(id)?Study.privateVariations(s,teacher).find(x=>x.techniqueId===id&&x.variationMode===mode&&x.originalSourceHash===d.learnedSourceHash):
  mode==='composed'?require('./independent-material-custody').learnedManuscript(s,teacher,id,mode,minute,d.learnedSourceHash):null:
  id==='qi_strike'?Qi.candidateStatus(s,teacher):Study.privateStatus(s,teacher).find(x=>x.techniqueId===id);
 if(!learned||learned.originalSourceHash!==d.learnedSourceHash||!int(learned.learnedAtMinute,0,minute))
  throw Error('The teacher has no verified prior personal knowledge of this exact technique');
 return {teacherId,teacherOriginHash:teacher.originHash,techniqueId:id,variationMode:mode??null,
  learnedSourceHash:learned.originalSourceHash,learnedAtMinute:learned.learnedAtMinute,...(learned.composition?{composition:structuredClone(learned.composition)}:{}),
  medium:d.medium,reply:structuredClone(reply),replyHash:digest(reply),shift:structuredClone(shift),
  bonus:1,noAutomaticLearning:true,noRankOrInheritanceByName:true};
}
function mentorFromIndex(s,id,mode,minute,index){
 if(index===undefined)return null;
 if(!Number.isInteger(index)||index<0||index>=s.log.length)throw Error('Original teacher reply witness required');
 if(['owned-manuscript','supervised-archive'].includes(s.log[index]?.details?.medium)&&s.log[index].details.location!==s.world.location)
  throw Error('Actual owned manuscript must be read in the current witnessed scene');
 return mentorKnowledge(s,id,mode,minute,s.log[index]);
}
function replayMentor(s,id,mode,minute,record,site){
 if(record===undefined)return null;
 if(!record||record.reply?.details?.location!==site)throw Error('Original practical teaching scene altered');
 const actual=mentorKnowledge(s,id,mode,minute,record.reply,record.shift);
 if(!actual||!eq(actual,record))throw Error('Original practical teaching provenance altered');
 return actual;
}

// Existing personally applied public tradition can inform this specific
// safe practical rehearsal, not confer a school title or private formula.
const SCHOOL_FOR=Object.freeze({arcane_ward:'ember_return',qi_strike:'gate_rope_lift'});
function schoolKnowledge(s,id,witness,minute,retained){
 const d=witness?.details,choice=d?.schoolApplication;
 if(choice===undefined){if(retained!==undefined)throw Error('Original school application witness missing');return null;}
 const school=SCHOOL_FOR[id],archive=s.table?.realm?.culturalPractice,Civic=require('./world-practice');
 if(s.mechanicsVersion!==2||!school||!choice||
  Object.keys(choice).sort().join('|')!=='actualApplicationObservation|originalReportHash|traditionId'||
  choice.traditionId!==school||!prose(choice.actualApplicationObservation)||
  !int(minute,0,s.world.minutes))throw Error('Only a relevant personally applied public school method can inform this technique');
 const source=retained?.report??[archive?.schoolProofs?.[school]?.report,...(archive?.reports||[])].find(x=>x?.receiptHash===choice.originalReportHash);
 if(!source||source.origin!==Civic.SOURCE||source.creator!==s.player.name||
  source.receiptHash!==choice.originalReportHash||source.receipt?.school?.traditionId!==school||
  source.receipt?.check?.success!==true||!int(source.receipt.startedMinute+source.receipt.minutes,0,minute)||
  !Civic.verifyReport(source,s))
  throw Error('Actually completed prior personal school practice required; affiliation is not proof');
 const record={traditionId:school,originalReportHash:source.receiptHash,earnedAtMinute:source.receipt.startedMinute+source.receipt.minutes,
  report:structuredClone(source),bonus:1,noAutomaticLearning:true,noPrivateFormulaOrMembership:true};
 if(retained!==undefined&&!eq(record,retained))throw Error('Original school learning evidence altered');
 return record;
}

function directDC(id,w){
 return require('./situational-difficulty').derive(TYPES[id].dc,require('./situational-difficulty').forActor(w.details,'operation')).dc;
}
function directLearned(s,id,verified){
 const rows=(s.table?.selfTaughtBasic?.candidateAttempts||[]).filter(x=>x.source?.techniqueId===id),item=learnedRow(s,id);
 if(!rows.length){if(item?.route==='capability')throw Error('Missing original Arcane capability demonstration');return null;}
 const root=directRoot(s,id,verified?.root),actor=s.player.capabilityProfile?.grouped?.source?.actorId;
 let last=root.formedMinute,learned=null;const seen=new Set();
 for(const row of rows){
  const x=row.source;
  if(learned||row.seal!==digest(x)||x.origin!==CAPABILITY||x.actorId!==actor||!eq(x.root,root)||
   !int(x.circle,1,s.player.arcane.circles)||!int(x.startedMinute,last,s.world.minutes)||
   x.finishedMinute!==x.startedMinute+MINUTES||x.finishedMinute>s.world.minutes||!E.LOCATIONS[x.location]||
   !directWitness(x.witness,id,actor,x.location,x.startedMinute)||x.witnessHash!==digest(x.witness)||seen.has(x.witnessHash)||
   !int(x.rngBefore,1,0xffffffff)||!int(x.intelligence,1,30)||!int(x.skillBefore?.rank,0,5)||!int(x.skillBefore?.xp,0,10000000)||
   !int(x.manaBefore,0,100000)||x.manaSpent!==2||
   !int(x.staminaBefore,1,100000)||x.staminaSpent!==1||x.staminaAfter!==x.staminaBefore-1||
   !eq(x.woundsBefore,[0,0,0])||x.rollEvent?.type!=='roll'||x.rollEvent.day!==x.witness.day||
   x.rollEvent.time!==x.witness.time||x.rollHash!==digest(x.rollEvent)||!eq(x.rollEvent.details,x.check))
   throw Error('Original Arcane capability demonstration history altered');
  const funding=basicFunding(s,id,root,x.witness,x.startedMinute,x.manaBefore,x.hollowCrownFunding??null,verified),
   personal=funding?.debit.source.detachedSpent??2;
  if(!eq(funding,x.hollowCrownFunding??null)||x.manaBefore<personal||x.manaAfter!==x.manaBefore-personal)
   throw Error('Original Arcane capability demonstration history altered: Mana funding altered');
  const theory=x.theory===undefined?null:require('./disciplines').witnessedTheory(s,'arcane',x.theory.sourceId,x.startedMinute),mentor=replayMentor(s,id,null,x.startedMinute,x.mentor,x.location),school=schoolKnowledge(s,id,x.witness,x.startedMinute,x.school);
  if(x.theory!==undefined&&!eq(theory,x.theory)||[theory,mentor,school].filter(Boolean).length>1)throw Error('Original Arcane learning guidance altered');
  const rng={rngState:x.rngBefore},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,Math.floor((x.intelligence-10)/2)+2*x.skillBefore.rank+(theory?.bonus||mentor?.bonus||school?.bonus||0),directDC(id,x.witness))};
  const skill=structuredClone(x.skillBefore);E.applySkillPractice(skill,check.success?2:1,Math.floor(x.startedMinute/8640));
  if(!eq(check,x.check)||x.rngAfter!==rng.rngState||!eq(skill,x.skillAfter)||x.success!==check.success||
   !eq(x.woundsAfter,check.degree==='severe failure'?[1,0,0]:[0,0,0]))throw Error('Original Arcane capability check or consequence altered');
  seen.add(x.witnessHash);last=x.finishedMinute;if(check.success)learned=row;
 }
 if(learned&&!eq(item,directItem(id,learned))||!learned&&item?.route==='capability')throw Error('Learned Arcane technique does not match actual successful demonstration');
 return learned?item:null;
}
function basicFunding(s,id,formation,w,minute,before,recorded=null,verified){
 if(w?.details?.hollowCrown===undefined&&recorded===null)return null;
 const root=verified?.root??require('./arcane-early-capability').permanent(s),
  history=verified?.history??require('./arcane-structural-control').verify(s,root);
 return require('./arcane-hollow-crown').applicationFunding(s,{root,formationSeal:formation.formationSeal,w,history,
  cost:2,minute,before,duration:MINUTES,owner:CAPABILITY,identity:id,recorded});
}
function demonstrate(s,id,{route,witnessIndex,guidanceId,mentorWitnessIndex,...extra}={}){
 return C.atomic(s,t=>{
  if(route!=='capability'||Object.keys(extra).length||t.battle||t.encounter||t.table?.activeTacticalPursuit)throw Error('Safe actual Arcane demonstration required');
  const root=directRoot(t,id),p=t.player,c=t.table?.combatants?.player,start=t.world.minutes,site=t.world.location,
   actor=p.capabilityProfile?.grouped?.source?.actorId,rows=t.table?.selfTaughtBasic?.candidateAttempts||[],
   w=Number.isInteger(witnessIndex)?structuredClone(t.log[witnessIndex]):null;
  directLearned(t,id);if(learnedRow(t,id))throw Error('This original technique is already learned');
  if(!Array.isArray(rows)||rows.length>=480||!actor||!E.LOCATIONS[site]||!directWitness(w,id,actor,site,start)||
   rows.some(x=>x.source.witnessHash===digest(w))||start<Math.max(root.formedMinute,rows.at(-1)?.source.finishedMinute??0))
   throw Error('Current bounded formula and safe return witness required');
  const funding=basicFunding(t,id,root,w,start,p.mana),personal=funding?.debit.source.detachedSpent??2;
  if(!require('./congenital-phenotype').externalConduit(require('./character').candidatePhenotype(t),'ordinary-external-mana').allowed||
   !c||c.status!=='ok'||!eq(c.wounds,[0,0,0])||c.ward||p.conditions?.length||p.stamina!==c.stamina||
   !int(c.stamina,1,100000)||!int(p.mana,personal,100000)||!int(p.arcane.coreStability,35,100))
   throw Error('Actual stable uninjured Arcane anatomy, Mana and Stamina required');
  const theory=require('./disciplines').witnessedTheory(t,'arcane',guidanceId,start),mentor=mentorFromIndex(t,id,null,start,mentorWitnessIndex),school=schoolKnowledge(t,id,w,start);
  if([theory,mentor,school].filter(Boolean).length>1)throw Error('Use the applicable instruction source without stacking teaching bonuses');
  const x={origin:CAPABILITY,techniqueId:id,actorId:actor,root,circle:p.arcane.circles,location:site,...(theory?{theory}:{}),...(mentor?{mentor}:{}),...(school?{school}:{}),
   startedMinute:start,finishedMinute:start+MINUTES,witness:w,witnessHash:digest(w),rngBefore:t.rngState,
   intelligence:C.int(p.attributes.int,'Intelligence',1,30),skillBefore:structuredClone(p.skills.arcana),
   manaBefore:p.mana,manaSpent:2,staminaBefore:c.stamina,staminaSpent:1,woundsBefore:[...c.wounds],...(funding?{hollowCrownFunding:funding}:{})};
  p.mana-=personal;c.stamina--;p.stamina=c.stamina;
  x.check=C.check(t,{modifier:Math.floor((x.intelligence-10)/2)+2*x.skillBefore.rank+(theory?.bonus||mentor?.bonus||school?.bonus||0),dc:directDC(id,w),label:'Original '+id+' capability demonstration'});
  x.rollEvent=structuredClone(t.log.at(-1));x.rollHash=digest(x.rollEvent);x.rngAfter=t.rngState;
  const pp=Practice.award(t,{skill:'arcana',check:x.check,risky:true});x.skillAfter=structuredClone(p.skills.arcana);
  if(x.check.degree==='severe failure')Combat.harm(t,c,2);
  x.success=x.check.success;x.manaAfter=p.mana;x.staminaAfter=c.stamina;x.woundsAfter=[...c.wounds];
  const row={source:x,seal:digest(x)};(t.table.selfTaughtBasic||={attempts:[]}).candidateAttempts=rows.concat(row);
  if(x.success)(t.table.arcaneTechniques||={})[id]=directItem(id,row);
  require('./arcane-hollow-crown').commitFunding(t,funding);
  E.advance(t,MINUTES);World.finalizeTime(t,start);H.sync(t,{source:'legacy'});
  if(!!directLearned(t,id)!==x.success)throw Error('Arcane capability demonstration failed source replay');
  return {...pp,techniqueId:id,route:'capability',learned:x.success,check:x.check,elapsedMinutes:MINUTES,manaSpent:2,staminaSpent:1,...(funding?{hollowCrown:{personalManaSpent:personal,ambientManaSpent:2-personal,noAmbientStorage:true}}:{}),...(theory?{theoreticalGuidance:theory}:{}),...(mentor?{practicalGuidance:{medium:mentor.medium,noAutomaticLearning:true,teacherId:mentor.teacherId}}:{}),...(school?{schoolGuidance:{traditionId:school.traditionId,noAutomaticLearning:true}}:{}),noExtraRoll:true};
 });
}
function directKnowledgeProfile(s,id){
 const r=directLearned(s,id);if(!r)throw Error('No genuinely demonstrated original Arcane technique');
 if(!require('./congenital-phenotype').externalConduit(require('./character').candidatePhenotype(s),'ordinary-external-mana').allowed)throw Error('Actual external Mana conduit required');
 const modifier=Math.floor((C.int(s.player.attributes.int,'Intelligence',1,30)-10)/2)+2*C.int(s.player.skills.arcana.rank,'Arcana',0,5);
 return {techniqueId:id,route:'capability',source:r.source,modifier,castingDC:12,manaCost:2,
  ...(id==='arcane_spark'?{damage:6,offM:0,nonlethal:true}:{wardSteps:3,wardMagnitude:0})};
}
function directProfile(s,id){
 const profile=directKnowledgeProfile(s,id);if(!int(s.player.mana,profile.manaCost,100000))throw Error('Actual external Mana conduit and sufficient Mana required');return profile;
}
module.exports={learn,profile,sourceValid,sourceFor,DAYS,TYPES,CAPABILITY,WITNESS,MENTOR_WITNESS,mentorKnowledge,mentorFromIndex,replayMentor,schoolKnowledge,demonstrate,directLearned,directProfile,directKnowledgeProfile};
