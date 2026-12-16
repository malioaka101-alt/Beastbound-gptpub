'use strict';
// Text-RPG GM bridge: public history, locally relevant cultural professions,
// known COMMON methods vs restricted family teaching vs individual creations.
// A description never becomes a learned spell, professional licence, marriage,
// heritage, employment or source proof. Genuine work calls Core.check and
// advances actual physical world time; outside reports are independently read.
const Crypto=require('node:crypto');
const E=require('../engine.js'),C=require('./core'),W=require('./world'),
 H=require('./unified'),Combat=require('./combat'),Atlas=require('../world/atlas'),
 Houses=require('../world/social-houses'),Mythic=require('../world/mythic'),
 Lore=require('../world/renown-and-practice'),Realm=require('../world/simulation');
const SOURCE='public-civic-discipline-practicum-v1',NPC_SOURCE='public-independent-civic-report-v1';
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const ALLOWED_TYPES=Object.freeze(['local','overview','history','legend','renown','common','school','restricted','profession']);
function only(params,keys){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!keys.includes(k)))
  throw Error('Only a public world-history or original professional practice lookup is allowed; no chosen secret, prestige, rank, licence, power or outcome');
}
function place(s){
 const location=s.world?.location,region=Atlas.LOCATION_REGION[location];
 if(!E.LOCATIONS[location]||!Atlas.R[region])
  throw Error('World cultural context requires a genuine currently established place');
 return {location,region,polity:Atlas.R[region].polity};
}
function institutionPublic(id){
 const r=Atlas.I[id];
 return {id:r.id,name:r.name,kind:r.type,
  polity:Atlas.P[r.polity].name,specialty:r.specialty,
  fundingSource:r.funding,
  note:'Education, association and professional recognition are earned independently of this entry'};
}
function housePublic(id){
 const h=Houses.byId[id];
 return {id:h.id,name:h.name,kind:h.kind,polity:Atlas.P[h.polity].name,
  publicOccupation:h.role,publicObligation:h.duty,
  publicDispute:h.dispute,knownTradition:h.heritage,
  elder:h.elder,relationToHouse:'names and kinship recorded in public charter only',
  noHereditaryPowerAwarded:true};
}
function legacy(x){
 const epoch=Atlas.history.find(z=>z.era===x.era);
 return {id:x.id,name:x.name,era:x.era,
  establishedHistoricalContext:epoch?.event||null,
  polity:Atlas.P[x.polity].name,
  linkedInstitution:institutionPublic(x.institution).name,
  associatedHouse:housePublic(x.house).name,
  chronology:x.history,publicStanding:x.renown,
  evidenceLimits:x.status,
  serviceTradition:x.dailyLegacy,defensiveTradition:x.combatLegacy,
  ...(x.site?{publiclyDescribedSite:Mythic.publicLore({type:'site',id:x.site}).name}:{}),
  noVerifiedPersonalPowerRank:true,noLivingNPCInvented:true};
}
function renowned(s,x){
 const h=housePublic(x.house),i=institutionPublic(x.institution),
  localState=place(s).polity===x.polity?
   Realm.peek(s).institutions?.[x.institution]?.status:
   'remote current operating status not locally confirmed';
 return {id:x.id,name:i.name,standing:x.standing,
  locallyVerifiedOperatingStatus:localState||'no current office report',
  polity:Atlas.P[x.polity].name,region:Atlas.R[x.region].name,
  house:h.name,publicHouseObligation:h.publicObligation,
  foundingContext:Atlas.history.find(e=>e.era===x.era)?.event||null,
  knownHistory:x.history,culturalPaths:[...x.paths],
  civilianUse:x.publicService,defensiveUse:x.defenseUse,
  currentPublicDispute:x.division,limit:x.tradeoff,
  associatedSharedMethods:Lore.PUBLIC_METHODS.filter(m=>m.institution===x.institution)
   .map(m=>({id:m.id,name:m.name,path:m.path})),
  associatedSchoolTeachings:Lore.SCHOOL_TRADITIONS.filter(m=>m.institution===x.institution)
   .map(m=>({id:m.id,name:m.name,commonMethod:m.common})),
  originalProfessionalWork:Lore.CIVIC_APPLICATIONS.filter(j=>
    Lore.M[j.method]?.institution===x.institution)
   .map(j=>({id:j.id,site:E.LOCATIONS[j.location].name,method:j.method})),
  ...(x.site?{relatedPublicSite:Mythic.publicLore({type:'site',id:x.site})}:{}),
  regionalInfluenceNotCombatPower:true,
  schoolAttendanceNotMembership:true};
}
function publicMethod(x){
 const institution=Atlas.I[x.institution];
 return {id:x.id,name:x.name,path:x.path,knowledgeKind:x.kind,
  publiclyTaughtAt:institution.name,recognisedCivilianUse:x.civilian,
  potentialDefensiveOrCombatUse:x.combat,learningEvidence:x.learning,
  ...(x.actualRule?{existingEngineProcedure:x.actualRule}:
    {implementation:'socially known theory; no runnable supernatural effect implemented'}),
  sourceLimit:x.note,publicKnowledgeDoesNotTeachIt:true,
  personallyDevelopedTechniquesRemainDistinct:true,
  identifiableSchoolTeachings:Lore.SCHOOL_TRADITIONS.filter(t=>t.common===x.id)
   .map(t=>({id:t.id,name:t.name,institution:Atlas.I[t.institution].name,
    family:Houses.byId[t.house].name,learningNotGranted:true}))};
}
function school(s,x){
 const common=Lore.M[x.common],institution=Atlas.I[x.institution];
 return {id:x.id,name:x.name,
  organisation:institutionPublic(x.institution),associatedHouse:housePublic(x.house),
  background:x.lineage,existingCommonFoundation:publicMethod(common),
  civilianUse:x.civilian,defensiveOrCombatUse:x.combat,
  availableWaysToInvestigate:x.access,sourceLimit:x.limit,
  locallyVerifiedOperatingStatus:place(s).polity===institution.polity?
   Realm.peek(s).institutions?.[x.institution]?.status||'unconfirmed locally':
   'current remote operating status unverified',
  status:'publicly identified syllabus; actual formulas and personal mastery require original sources',
  notAnInheritedSkill:true,notPersonallyEarnedFromReading:true,
  notAFreeGuildMembership:true};
}
function restricted(x){
 return {id:x.id,name:x.label,
  knownHouse:housePublic(x.house).name,
  associatedInstitution:institutionPublic(x.institution).name,
  publiclyKnownStatus:x.status,
  civilianCulturalRole:x.civilRole,accessConstraint:x.boundary,
  privateFormula:'not supplied by public history',
  noLineageRightsOrLearnedSkillGranted:true};
}
function application(x){
 const site=E.LOCATIONS[x.location],method=Lore.M[x.method];
 return {id:x.id,name:x.name,site:site.name,
  region:Atlas.R[x.region].name,relatedCommonMethod:method.name,
  powerPath:method.path,actualWork:x.knownWork,
  establishedConsequence:x.actualEffect,
  actualMinutesAtLeast:x.minutes,requiredResources:x.energy?
   {staminaAtLeast:x.stamina,energy:x.energy,energyCost:x.energyCost}:
   {staminaAtLeast:x.stamina},
  noCompulsorySchoolOrEmployer:true,
  requiresActualSourceWork:true,temporaryEmploymentNotGranted:true};
}
function publicLore(s,params={}){
 only(params,['type','id','polity','path']);
 const {region,polity}=place(s),{type='local',id,path}=params;
 if(!ALLOWED_TYPES.includes(type))throw Error('Unknown public cultural knowledge category');
 if(id!==undefined&&(typeof id!=='string'||id.length>100))
  throw Error('A real named public historical entry is required');
 if(params.polity!==undefined&&!Atlas.P[params.polity])
  throw Error('A real atlas polity is required');
 if(path!==undefined&&!['meridian','arcane','soul','body','rift','beast-origin','partnership','specialist','mundane'].includes(path))
  throw Error('Power paths are distinct; unknown routes cannot be invented');
 if(id!==undefined&&['local','overview'].includes(type))
  throw Error('Choose a particular public historical, school or practice entry');
 const selectedPolity=params.polity;
 const filter=(items)=>items.filter(x=>{
  const home=x.polity||Atlas.I[x.institution]?.polity||
    Atlas.R[x.region]?.polity||
    Houses.byId[x.house]?.polity;
  return (id===undefined||x.id===id)&&
   (selectedPolity===undefined||home===selectedPolity)&&
   (path===undefined||x.path===path||x.paths?.includes(path)||
    x.common&&Lore.M[x.common]?.path===path||
    x.method&&Lore.M[x.method]?.path===path);
 });
 const list=(items,render)=>{
  const filtered=filter(items);
  if(id!==undefined&&!filtered.length)
   throw Error('This named entry is not in the public historical catalogue');
  return filtered.map(render);
 };
 if(type==='history')
  return {category:'established world history',records:Atlas.history.
   filter(e=>id===undefined||e.era===id).map(e=>({...e})),
   note:'Published eras predate the player; precise individual deeds require credible evidence'};
 if(type==='legend')return {category:'historical renown',
  entries:list(Lore.HISTORICAL_LEGACIES,legacy),
  note:'Attributed public legacies are not mechanically verified living NPCs or peak-stage rankings'};
 if(type==='renown')return {category:'selective world-renowned institutions and their households',
  entries:list(Lore.RENOWNED,x=>renowned(s,x)),
  note:'Fame, academic reputation, political standing, family position and supernatural stages are separate'};
 if(type==='common')return {category:'publicly recognised shared methods',
  entries:list(Lore.PUBLIC_METHODS,publicMethod),
  note:'A named generic technique remains separate from original personal creations and from restricted house teachings'};
 if(type==='school')return {category:'recognisable institutional teaching traditions',
  entries:list(Lore.SCHOOL_TRADITIONS,x=>school(s,x)),
  note:'School-specific methods sit between public foundational practice, private household formulas and individually created arts. Real skill, source, instruction or independent discovery remain necessary'};
 if(type==='restricted')return {category:'publicly named restricted traditions',
  entries:list(Lore.RESTRICTED_METHODS,restricted),
  note:'Their actual formulas, secrets, hereditary markers and present owners remain unknown'};
 if(type==='profession')return {category:'genuine physical professional applications',
  entries:list(Lore.CIVIC_APPLICATIONS,application),
  note:'Examples of possible in-world work, not occupation classes, guaranteed job offers or an exhaustive ability menu'};
 if(type==='overview')return {
  category:'selected great histories and known traditions',
  eraSummaries:Atlas.history.map(x=>({era:x.era,event:x.event})),
  renowned:Lore.RENOWNED.filter(x=>!selectedPolity||x.polity===selectedPolity).
    map(x=>({id:x.id,institution:Atlas.I[x.institution].name,polity:Atlas.P[x.polity].name,
     knownFor:x.publicService})),
  historicalLegends:Lore.HISTORICAL_LEGACIES.filter(x=>!selectedPolity||x.polity===selectedPolity).
    map(x=>({id:x.id,name:x.name,knownFor:x.renown})),
  institutionalTeachingTraditions:Lore.SCHOOL_TRADITIONS.filter(x=>
    !selectedPolity||Atlas.I[x.institution]?.polity===selectedPolity)
    .map(x=>({id:x.id,name:x.name,
      organisation:Atlas.I[x.institution].name,commonMethod:x.common})),
  pathsRepresented:[...new Set(Lore.PUBLIC_METHODS.map(x=>x.path))],
  caveat:'Only a selective public reputation layer; no universal strongest-person ranking or guaranteed mythic powers'};
 const r=Atlas.R[region],pol=Atlas.P[polity];
 const local=Lore.RENOWNED.filter(x=>x.region===region||x.polity===polity);
 const jobs=Lore.CIVIC_APPLICATIONS.filter(x=>x.location===s.world.location);
 return {category:'local living-world culture',localPlace:E.LOCATIONS[s.world.location].name,
  region:r.name,polity:pol.name,language:pol.language,
  knownCulturalObligations:pol.customs,
  localKnownLegacies:local.slice(0,6).map(x=>({name:Atlas.I[x.institution].name,
   publiclyKnownFor:x.publicService,house:Houses.byId[x.house].name})),
  localProfessionalWork:jobs.map(application),
  sharedPublicMethods:Lore.PUBLIC_METHODS.filter(x=>
    local.some(y=>y.institution===x.institution)).slice(0,10).map(x=>
      ({name:x.name,path:x.path,learningEvidence:x.learning})),
  identifiedLocalSchoolTeachings:Lore.SCHOOL_TRADITIONS.filter(x=>
    Atlas.I[x.institution]?.polity===polity).slice(0,6)
    .map(x=>({id:x.id,name:x.name,
      institution:Atlas.I[x.institution].name,
      generalPractice:Lore.M[x.common].name,
      noLearnedSkillFromAssociation:true})),
  noNewSocialRankOrPowerFromReading:true};
}
function actualSource(s,job){
 switch(job.source){
  case 'ordinary':return {type:'trained human field practice',
   physicalSite:s.world.location};
  case 'specialist-observation':return {
   type:'ordinary supervised-clinic source assessment',
   physicalSite:s.world.location,
   noImaginaryPatient:true,noMagicalItemCreated:true};
  case 'willing-partnership':{
   const partner=(s.player?.partnerIds||[]).map(id=>s.beasts?.[id])
    .find(b=>b&&b.owner===s.player.name&&
     b.away!==true&&(!b.location||b.location===s.world.location)&&
     b.consent===true&&b.relationship==='mutual partner'&&
     Number.isInteger(b.trust)&&b.trust>=40&&
     Number.isInteger(b.respect)&&b.respect>=30&&
     Array.isArray(b.bondHistory)&&b.bondHistory.some(h=>
      typeof h==='string'&&h.includes('Years of careful partnership prior to Day 1.'))&&
     (b.needs?.hunger||0)<80&&
     (b.needs?.fatigue||0)<80&&
     !(b.injuries||[]).length);
   if(!partner)
    throw Error('Actual present mutual beast cooperation with a witnessed starting bond, ongoing willingness, welfare and original consent is needed; a claim or surname cannot speak for a beast');
   return {type:'original witnessed reciprocal human-beast relationship',
    individualId:partner.id,species:partner.species,
    source:'Existing voluntary starting partnership recorded in this actual engine save',
    currentWillingness:true,noCommandedBeast:true};
  }
  case 'meridian-gate':{
   const g=require('./meridian-qi-strike').gate(s);
   return {type:'original opened first Meridian Gate',
    band:g.opened.band,number:g.opened.number,
    quality:g.opened.quality,day:g.record.day};}
  case 'arcane-matrix':{
   const a=require('./disciplines').verifyThirdCircle(s);
   return {type:'authenticated Third Arcane Circle Matrix',
    originalMatrix:structuredClone(a)};}
  case 'soul-thread':{
   const a=require('./soul-threading').earned(s);
   return {type:'authenticated independent Soul Threading Phase II',
    originalSource:a.source,links:a.links,integrity:a.integrity};}
  case 'body-organ':{
   const a=require('./disciplines').organEarned(s);
   return {type:'original full-body Organ Cycle III',
    source:a.source,systems:a.systems};}
  case 'rift-anchor':{
   const a=require('./rift-anchors').earned(s);
   return {type:'original witnessed Rift Anchor Marking',
    proof:a,site:s.world.location};}
  case 'origin-map':{
   const maps=Object.values(s.table?.originPatternStudies||{}).filter(x=>
     x?.completed===true&&x.originalObservation?.location===s.world.location);
   for(const m of maps){try{
    const v=require('./beast-origin-foundations').verifiedMap(s,m);
    return {type:'original noninvasive mapped ecology',
     candidateId:v.candidateId,species:v.species,
     sourceLocation:s.world.location,publicFact:v.publicFact};
   }catch{}}
   throw Error('An actual independent source-verified local noninvasive beast-pattern map is required');
  }
  default:throw Error('Unknown mechanical source, not a new public technique');
 }
}
// A publicly named school curriculum can be independently reconstructed
// through source-verified *ordinary* practice. It is not an organisation
// membership test, permission to read private folios or a generic mastery
// currency. The existing professional reports are its only evidence.
const SCHOOL_SOURCE='independent-public-school-method-application-v1';
function methodsAtJob(job){
 return Lore.SCHOOL_TRADITIONS.filter(t=>t.common===job.method);
}
function originalWorkWitness(report,job,creator,now){
 return !!(report&&report.origin===SOURCE&&
  report.jobId===job.id&&report.creator===creator&&
  report.receipt?.school===undefined&&
  report.published===true&&
  Number.isInteger(report.receipt?.startedMinute)&&
  report.receipt.startedMinute+report.receipt.minutes<=now&&
  verifyReport(report));
}
// Same public curriculum reconstruction law for either original actor.
// Only already-verified, ordinary, successful work is supplied by the
// respective source owner; publication is not a universal study condition.
const SCHOOL_APPLICATION=Object.freeze({bonus:1,extraStamina:1,extraMinutes:15});
function selectSchoolWork(witnessed,check){
 const strong=witnessed.filter(x=>['strong','exceptional'].includes(check(x).degree));
 return strong.length?[strong.at(-1)]:witnessed.length>=2?witnessed.slice(-2):[];
}
function supportingWork(s,job){
 const records=s.table?.realm?.culturalPractice?.reports||[];
 const witnessed=records.filter(r=>originalWorkWitness(r,job,s.player.name,s.world.minutes))
  .sort((a,b)=>a.receipt.startedMinute-b.receipt.startedMinute);
 const selected=selectSchoolWork(witnessed,r=>r.receipt.check);
 return selected.map(r=>({
  id:r.id,origin:r.origin,creator:r.creator,jobId:r.jobId,
  receipt:structuredClone(r.receipt),receiptHash:r.receiptHash,
  published:r.published
 }));
}
function eligibleSchool(s,job,schoolId){
 const school=Lore.T[schoolId];
 if(!school||school.common!==job.method)
  throw Error('A historical school method must have this same genuine original professional foundation, not an invented affinity or prestige');
 const records=supportingWork(s,job);
 if(!records.length)
  throw Error('Independent public-syllabus experimentation needs one strongly verified or two successful ordinary previous work reports at the actual workplace');
 return {school,records};
}
function schoolWitnessValid(r){
 const sch=r?.receipt?.school;
 if(!sch)return true; // historic plain cultural practice receipts
 if(sch.origin!==SCHOOL_SOURCE||sch.traditionId!==sch.publicId||
    !Lore.T[sch.traditionId]||Lore.T[sch.traditionId].common!==
    Lore.J[r.jobId]?.method||
    sch.bonus!==1||sch.extraStamina!==1||sch.extraMinutes!==15||
    sch.privateTeachingClaimed!==false||
    !Array.isArray(sch.witnesses)||![1,2].includes(sch.witnesses.length))
  return false;
 const prior=sch.witnesses;
 if(prior.length===2&&
    (prior[0].id===prior[1].id||
     prior.some(x=>!x.receipt?.check?.success)))
  return false;
 if(prior.length===1&&!['strong','exceptional'].includes(prior[0].receipt?.check?.degree))
  return false;
 return prior.every(x=>
  x.receipt?.school===undefined&&
  x.origin===SOURCE&&x.creator===r.creator&&
  x.jobId===r.jobId&&x.published===true&&
  x.receipt?.startedMinute+x.receipt?.minutes<=r.receipt.startedMinute&&
  verifyReport(x));
}
// Player-known evidence that the player has actually applied a publicly
// identified school method, distinct from reading its lore, being kin or
// possessing a high stage. The first engine-backed combat bridge uses this
// in the ORIGINAL Recover action; it never awards a new combat turn.
function earnedSchoolApplication(s,schoolId){
 const school=Lore.T[schoolId];if(!school)return false;
 const archive=s.table?.realm?.culturalPractice;
 const matches=r=>r?.origin===SOURCE&&r.creator===s.player?.name&&
  r.receipt?.school?.traditionId===schoolId&&
  r.receipt?.check?.success===true&&verifyReport(r);
 // The ordinary rolling field-report archive is capped. Keep one
 // permanent ORIGINAL report receipt inside the SAME professional
 // archive so genuine bodily knowledge does not disappear after a long
 // working career. This is evidence, not an extra learned-skill rank.
 const proof=archive?.schoolProofs?.[schoolId];
 if(proof?.origin===SCHOOL_SOURCE&&
    proof.creator===s.player?.name&&
    proof.id===proof.report?.id&&
    Number.isInteger(proof.earnedAtMinute)&&
    proof.earnedAtMinute===proof.report?.receipt?.startedMinute+
      proof.report?.receipt?.minutes&&
    proof.earnedAtMinute<=s.world.minutes&&
    matches(proof.report))return true;
 return (archive?.reports||[]).some(matches);
}
function workStatus(s,params={}){
 only(params,['id']);
 const {location}=place(s),jobs=Lore.CIVIC_APPLICATIONS.filter(x=>
  x.location===location&&(params.id===undefined||params.id===x.id));
 if(params.id&&!jobs.length)throw Error('The requested public professional application does not take place here');
 const ledger=s.table?.realm?.culturalPractice?.reports||[];
 return {site:E.LOCATIONS[location].name,
  possibleWork:jobs.map(x=>({
   ...application(x),
   publiclyIdentifiedSchoolApplications:methodsAtJob(x).map(t=>({
    id:t.id,name:t.name,
    mode:'independent equivalent study from public school account',
    realPriorWorkEvidence:supportingWork(s,x).length>0,
    personallyApplied:earnedSchoolApplication(s,t.id),
    noGuildMembershipOrPrivateFormula:true
   }))
  })),
  knownPersonalReports:ledger.filter(x=>x.origin===SOURCE&&x.creator===s.player.name)
   .slice(-20).map(x=>({id:x.id,method:Lore.J[x.jobId]?.name||'previous work',
    success:x.receipt?.check?.success===true,
    outcome:x.response||'not yet independently reviewed',
    day:x.receipt?.day,site:Atlas.R[x.receipt?.region]?.name})),
  localPublicReports:ledger.filter(r=>r.origin===NPC_SOURCE&&Lore.J[r.jobId]?.location===location&&
   r.releaseDay<=Math.floor(s.world.minutes/1440)&&verifyReport(r,s)).slice(-12).map(r=>({
    id:r.id,creator:r.creator,method:Lore.J[r.jobId].name,finding:r.receipt.finding,
    outcome:r.reviewedDay!==null&&r.reviewedDay+2<=Math.floor(s.world.minutes/1440)?r.response:'awaiting public review'})),
  noAutomaticEmployment:true,noMasteryOrPromotion:true};
}
function practice(s,params={}){
 only(params,['id','minutes','approach','schoolId']);
 const {id,minutes,approach,schoolId}=params,{location,region}=place(s);
 const job=Lore.J[id];
 if(!job||job.source==='restricted-archive-study'||job.location!==location||job.region!==region)
  throw Error('Practice an actually established local profession, not a remote fictional worksite');
 if(s.battle||s.encounter)
  throw Error('Resolve immediate creature danger before an uninterrupted professional work session');
 const p=s.player,combatant=s.table?.combatants?.player;
 if(combatant&&combatant.status!=='ok')
  throw Error('An incapacitated character cannot perform independent fieldwork');
 if(!Number.isInteger(minutes)||minutes<job.minutes+(schoolId?15:0)||minutes>480)
  throw Error('Actual fieldwork needs its site-appropriate full duration, not an instant paper qualification');
 if(typeof approach!=='string'||approach.trim().length<14||approach.length>350||
    /[\u0000-\u001f]/.test(approach))
  throw Error('Describe your real physical or professional method, without a chosen effect or result');
 const source=actualSource(s,job);
 const school=schoolId===undefined?null:eligibleSchool(s,job,schoolId);
 const stamina=Math.max(job.stamina,Math.ceil(minutes/60))+(school?1:0);
 const energy=job.energy==='soul'?p.soul?.reserve:job.energy?p[job.energy]:null;
 if(!Number.isInteger(p.stamina)||p.stamina<stamina||
    combatant&&combatant.stamina<stamina)
  throw Error('Actual available Stamina is required for this physical fieldwork');
 if(job.energy&&(!Number.isInteger(energy)||energy<job.energyCost))
  throw Error('The verified discipline must have enough actual current '+job.energy+' for fieldwork');
 const skill=C.int(p.skills?.[job.skill]?.rank??0,
  'actual practising '+job.skill,0,5);
 const attr=C.int(p.attributes?.[job.attribute],
  'actual practising '+job.attribute,1,30);
 const start=s.world.minutes,sourceHash=digest(source);
 const woundPenalty=combatant?Combat.penalty(combatant):0;
 const check=C.check(s,{
  modifier:Math.floor((attr-10)/2)+2*skill-woundPenalty+(school?1:0),
  dc:job.dc,label:'Civilian '+job.name+(school?' — independently studied '+school.school.name:'')});
 p.stamina-=stamina;
 if(combatant)combatant.stamina=p.stamina;
 if(job.energy==='soul')p.soul.reserve-=job.energyCost;
 else if(job.energy)p[job.energy]-=job.energyCost;
 const originalRollEvent=structuredClone(s.log.at(-1));
 const receipt={
  ...(school?{school:{
   origin:SCHOOL_SOURCE,traditionId:school.school.id,
   publicId:school.school.id,
   bonus:1,extraStamina:1,extraMinutes:15,
   privateTeachingClaimed:false,
   witnesses:school.records
  }}:{}),
  source:SOURCE,jobId:job.id,methodId:job.method,creator:p.name,
  location,region,startedMinute:start,day:Math.floor(start/1440),
  minutes,staminaSpent:stamina,
  energy:job.energy,energySpent:job.energyCost,
  approach:approach.trim(),sourceProofHash:sourceHash,
  originalRollEvent,rollEventHash:digest(originalRollEvent),
  check:{roll:check.roll,modifier:check.modifier,dc:check.dc,
   degree:check.degree,success:check.success,margin:check.margin}
 };
 const w=Realm.ensure(s);
 w.culturalPractice||={counter:0,reports:[]};
 const ledger=w.culturalPractice;
 if(!Number.isInteger(ledger.counter)||!Array.isArray(ledger.reports))
  throw Error('Original civic practice reports need reconciliation before more work');
 const idWork='civic_'+(++ledger.counter);
 const saved={id:idWork,origin:SOURCE,creator:p.name,jobId:job.id,
  receipt,receiptHash:digest(receipt),
  published:check.success,releaseDay:Math.floor((start+minutes)/1440)+1,
  response:null,reviewedDay:null};
 ledger.reports.push(saved);if(ledger.reports.length>140)ledger.reports.shift();
 if(school&&check.success){
  ledger.schoolProofs ||= {};
  ledger.schoolProofs[school.school.id]={
   origin:SCHOOL_SOURCE,creator:p.name,id:saved.id,
   earnedAtMinute:start+minutes,report:structuredClone(saved)
  };
 }
 E.advance(s,minutes);W.finalizeTime(s,start);
 H.sync(s,{source:'legacy'});
 if(check.success){
  w.chronicle.push({day:Math.floor(s.world.minutes/1440),
   region,subject:'civic:'+idWork,
   text:'A field note records '+job.name.toLowerCase()+
    ' at '+E.LOCATIONS[location].name+
    '; follow-up work and independent institutional judgement remain necessary.',
   channel:'field notice',publiclyKnown:true,
   releaseDay:saved.releaseDay,severity:'routine'});
  if(w.chronicle.length>200)w.chronicle.splice(0,w.chronicle.length-200);
 }
 C.event(s,'progress',check.success?
  'Actual '+job.name.toLowerCase()+' produces a dated, reviewable local report.':
  'The attempted '+job.name.toLowerCase()+' is inconclusive; time and physical energy were spent.',{
  source:SOURCE,workId:idWork,originalCheck:check,
  sourceProofHash:sourceHash,minutes,staminaSpent:stamina,
  energySpent:job.energyCost,reported:check.success,
  ...(school?{originalPublicTradition:school.school.name,schoolBonus:1,
   independentReconstruction:true,noPrivateFamilyKnowledge:true}:{}),
  noFreeSpell:true,noFreeMembership:true,noAutomaticSocialPromotion:true
 });
 return {id:idWork,job:job.name,
  method:Lore.M[job.method].name,check,
  success:check.success,minutes,
  staminaSpent:stamina,energySpent:job.energyCost,
  ...(job.energy?{energy:job.energy}:{}),
  publiclyReviewable:check.success,
  ...(school?{originalPublicTradition:school.school.name,
    schoolBonusApplied:1,personallyPractisedMethod:check.success,
    noInstitutionalTeachingOrMembership:true}:{}),
  actualResult:check.success?job.actualEffect:'inconclusive observation; no new world claim',
  noFreeProfessionalRank:true,noTechniqueLearned:true,
  noEmployingInstitutionAssigned:true,noGuaranteedOrganisationalReaction:true};
}
function independentReceipt(s,p,seal){
 const proof=require('./independent-original-civic-practice').publicReportEvidence(s,p,seal);
 if(!proof)return null;
 const job=Lore.J[proof.jobId];
 return {source:NPC_SOURCE,...proof,methodId:job.method,location:job.location,region:job.region,
  day:Math.floor(proof.startedMinute/1440)};
}
function publishIndependent(s,p,seal){
 const w=Realm.ensure(s),receipt=independentReceipt(s,p,seal);
 if(!receipt||w.emergentPeople?.people?.[p.id]!==p)throw Error('Authentic independently accepted public work required');
 w.culturalPractice||={counter:0,reports:[]};const ledger=w.culturalPractice;
 if(!Number.isInteger(ledger.counter)||!Array.isArray(ledger.reports))throw Error('Original civic reports need reconciliation');
 // Existing personal work remains the authoritative result. Publication
 // has no second check or PP. Permanent duplicate protection is attached
 // to that genuine individual, not lost with the rolling bulletin archive.
 p.originalPublicCivicReportSeals||=[];
 if(p.originalPublicCivicReportSeals.includes(seal)||ledger.reports.some(x=>x.origin===NPC_SOURCE&&x.receipt.sourceSeal===seal))
  throw Error('That individual work has already been published');
 const id='civic_'+(++ledger.counter),saved={id,origin:NPC_SOURCE,creator:p.name,jobId:receipt.jobId,
  receipt,receiptHash:digest(receipt),published:true,
  releaseDay:Math.floor((receipt.startedMinute+receipt.minutes)/1440)+1,response:null,reviewedDay:null};
 p.originalPublicCivicReportSeals.push(seal);ledger.reports.push(saved);
 if(ledger.reports.length>140)ledger.reports.shift();
 w.chronicle.push({day:Math.floor(s.world.minutes/1440),region:receipt.region,subject:'civic:'+id,
  text:p.name+' submits a public '+Lore.J[receipt.jobId].name.toLowerCase()+
   ' field note for independent review.',channel:'field notice',publiclyKnown:true,
  releaseDay:saved.releaseDay,severity:'routine'});
 if(w.chronicle.length>200)w.chronicle.splice(0,w.chronicle.length-200);
 return {id,releaseDay:saved.releaseDay};
}
function verifyIndependent(r,s){
 const q=r?.receipt,actorId=q?.actorId,p=typeof actorId==='string'&&s?.table?.realm?.emergentPeople?.people?.[actorId.slice(9)];
 if(!p||p.actorId!==actorId||q.source!==NPC_SOURCE||r.receiptHash!==digest(q)||
  !p.originalPublicCivicReportSeals?.includes(q.sourceSeal)||r.creator!==p.name||
  r.jobId!==q.jobId||r.published!==true||r.releaseDay!==Math.floor((q.startedMinute+q.minutes)/1440)+1)return false;
 const original=independentReceipt(s,p,q.sourceSeal);
 return !!original&&digest(original)===r.receiptHash;
}
const REVIEW='original-independent-public-work-review-v1';
function reviewLaw(status,funds,capacity,degree,rngBefore){
 const possible=status==='active'&&funds>20&&capacity>25;
 let rngAfter=rngBefore,draw=null;
 if(possible){
  let x=rngBefore>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
  rngAfter=x>>>0||0x593f56bc;draw=rngAfter/4294967296;
 }
 const accepted=possible&&draw<Math.min(.75,.25+capacity/250+(degree==='exceptional'?.08:0));
 return {rngAfter,draw,accepted,response:accepted?'independently acknowledged for further study':
  possible?'filed without acceptance':'not reviewed operationally due to limited institutional capacity'};
}
function reviewProof(r,q){
 const spec=Lore.J[r?.jobId],method=spec&&Lore.M[spec.method],source=Atlas.R[spec?.region]?.polity,
  dest=Atlas.I[method?.institution]?.polity;
 if(!spec||!source||!dest||q?.origin!==REVIEW||q.reportId!==r.id||q.reportHash!==r.receiptHash||
  q.actorId!==r.receipt.actorId||q.institution!==method.institution||q.day!==r.reviewedDay||
  q.response!==r.response||!Number.isInteger(q.day)||!Number.isInteger(q.rngBefore)||q.rngBefore<1||
  !Number.isInteger(q.funds)||!Number.isInteger(q.capacity)||q.funds<0||q.funds>100||q.capacity<0||q.capacity>100)return false;
 const lag=source===dest?0:Atlas.P[source]?.continent===Atlas.P[dest]?.continent?6:30;
 if(q.day<r.releaseDay+lag)return false;
 const law=reviewLaw(q.status,q.funds,q.capacity,r.receipt.check.degree,q.rngBefore);
 return q.rngAfter===law.rngAfter&&q.draw===law.draw&&q.accepted===law.accepted&&q.response===law.response;
}
function retainIndependentReview(s,r,{day,status,funds,capacity,rngBefore,rngAfter}){
 if(r.origin!==NPC_SOURCE)return;
 const p=s.table.realm.emergentPeople.people[r.receipt.actorId.slice(9)],job=Lore.J[r.jobId],
  law=reviewLaw(status,funds,capacity,r.receipt.check.degree,rngBefore),
  source={origin:REVIEW,reportId:r.id,reportHash:r.receiptHash,actorId:p.actorId,
   institution:Lore.M[job.method].institution,day,status,funds,capacity,rngBefore,rngAfter,
   draw:law.draw,accepted:law.accepted,response:r.response};
 if(!verifyIndependent(r,s)||!reviewProof(r,source))throw Error('Actual original institutional review failed replay');
 p.originalCivicReviews||=[];
 if(p.originalCivicReviews.some(x=>x.report.id===r.id))throw Error('Original professional report was already reviewed');
 const saved={source,seal:digest(source),report:structuredClone(r)};
 p.originalCivicReviews.push(saved);
}
function professionalRecognition(s,p){
 const rows=p.originalCivicReviews||[],seen=new Set(),result=[];
 if(!Array.isArray(rows))throw Error('Invalid original civic review history');
 for(const row of rows){
  const q=row?.source,r=row?.report;
  if(!q||row.seal!==digest(q)||seen.has(q.reportId)||q.actorId!==p.actorId||
   !verifyIndependent(r,s)||!reviewProof(r,q)||q.day>Math.floor(s.world.minutes/1440))
   throw Error('Original independent professional recognition altered');
  seen.add(q.reportId);
  result.push({reportId:r.id,jobId:r.jobId,institution:q.institution,reviewDay:q.day,
   outcome:q.response,acknowledged:q.accepted,publicFromDay:q.day+2,
   noLicenceEmploymentOrTeachingAuthority:true});
 }
 return result;
}
const OFFER_WITNESS='gm-witnessed-recognised-professional-opportunity-v1';
function recognisedMethod(jobId){
 const job=Lore.J[jobId];
 return job?job.method.replace(/_/g,'-'):null;
}
// Acknowledgement is evidence to consider a separate existing duty. No
// vacancy, employer assent, salary or worker consent is inferred from it.
function recognisedOffer(s,p={}){
 if(s?.mechanicsVersion===2)
  return C.atomic(s,trial=>recognisedOfferCore(trial,p));
 return recognisedOfferCore(s,p);
}
function recognisedOfferCore(s,{actorId,witnessIndex,workerWitnessIndex,...extra}={}){
 if((s.mechanicsVersion!==2&&workerWitnessIndex!==undefined)||
  Object.keys(extra).length||!/^emergent:person_[0-9]+$/.test(actorId||'')||
  !Number.isInteger(witnessIndex)||witnessIndex<0||witnessIndex>=s.log.length)
  throw Error('Actual individual and witnessed professional offer required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],ev=s.log[witnessIndex],d=ev?.details,
  day=Math.floor(s.world.minutes/1440),site=s.world.location,minute=s.world.minutes%1440,
  People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
  Careers=require('../world/person-careers'),review=p?.originalCivicReviews?.find(x=>x.seal===d?.recognitionSeal),
  duty=p?.career?.authoredDuties?.find(x=>x.id===d?.dutyId);
 if(!p||!People.verify(w,p)||p.status!=='active'||!review||!duty||s.battle||s.encounter||
  day!==w.lastTickDay||!Presence.resolve(w,actorId,site,day,minute)?.presence||
  !Presence.resolve(w,'notable:'+d.officerId,site,day,minute)?.presence||
  w.notables?.[d.officerId]?.institution!==review.source.institution||
  duty.institutionId!==review.source.institution||duty.method!==recognisedMethod(review.report.jobId)||
  duty.regionId!==Atlas.LOCATION_REGION[site]||duty.regionId!==p.regionId||
  ev.type!=='story'||ev.day!==day+1||ev.time!==E.clock(s)||
  d.origin!==OFFER_WITNESS||d.actorId!==actorId||d.location!==site||
  d.independentIssuerOffer!==true||d.noGuaranteedWageOrPromotion!==true||
  typeof ev.text!=='string'||!ev.text.includes(p.name)||
  !professionalRecognition(s,p).some(x=>x.reportId===review.report.id&&x.acknowledged&&x.publicFromDay<=day))
  throw Error('A current co-present officer, recognised work and independently witnessed matching local duty are required');
 let workerReply=null;
 if(s.mechanicsVersion===2){
  workerReply=s.log?.[workerWitnessIndex];
  const reply=workerReply?.details;
  if(!Number.isInteger(workerWitnessIndex)||workerWitnessIndex<0||
   !workerReply||workerReply.type!=='story'||
   workerReply.day!==ev.day||workerReply.time!==ev.time||
   typeof workerReply.text!=='string'||
   workerReply.text.trim().length<15||workerReply.text.length>900||
   reply?.origin!==Careers.GM_PROFESSIONAL_WORK_RESPONSE||
   reply.actorId!==p.actorId||reply.personOriginHash!==p.originHash||
   reply.offerId!==d.offerId||reply.dutyId!==duty.id||
   reply.issuerId!==duty.institutionId||
   reply.issuerEventHash!==digest(ev)||
   reply.location!==site||reply.worldMinute!==s.world.minutes||
   !['accepted','declined'].includes(reply.decision)||
   reply.independentlyResponded!==true||
   reply.notCompelledByPlayerOrEngine!==true||
   reply.noEngineWillingnessRoll!==true)
   throw Error('Original individual worker must independently accept or decline the actual witnessed institutional offer, without another consent die');
 }
 return Careers.offerDuty(w,p,{id:d.offerId,dutyId:duty.id,issuerId:duty.institutionId,
  witnessId:d.officerId,startDay:day,endDay:d.endDay,risk:d.risk,safetyPlan:d.safetyPlan,
  agreedScope:d.agreedScope,issuerOfferWitness:ev.text,recognitionSeal:review.seal,
  ...(s.mechanicsVersion===2?{
   originalIssuerOffer:structuredClone(ev),
   originalWorkerResponse:structuredClone(workerReply),
   originalWorldMinute:s.world.minutes}:{})});
}
// Two personally present professionals may discuss a teaching opportunity,
// but their separate ACTUAL replies must be witnessed before a candidate
// v2 one-use guidance agreement exists. Conversation never awards a method.
function peerReplies(s,{opportunity,learnerWitnessIndex,
 teacherWitnessIndex,learner,teacher,method,guidanceId}){
 const origin=require('../world/person-careers'),
  signed=s.log?.[learnerWitnessIndex],
  ld=signed?.details,
  mentor=teacherWitnessIndex===undefined?null:s.log?.[teacherWitnessIndex],
  td=mentor?.details,
  expected=digest(opportunity),
  minute=s.world.minutes,location=s.world.location,
  same=(ev,d,source,actorId)=>ev?.type==='story'&&
   typeof ev.text==='string'&&ev.text.trim().length>=15&&
   ev.text.length<=900&&ev.day===opportunity.day&&
   ev.time===opportunity.time&&d?.origin===source&&
   d.actorId===actorId&&d.learnerId===learner.actorId&&
   d.teacherId===teacher.actorId&&d.guidanceId===guidanceId&&
   d.method===method&&d.location===location&&
   d.worldMinute===minute&&d.opportunityHash===expected&&
   d.independentlyResponded===true&&
   d.notCompelledByPlayerOrEngine===true&&
   d.noEngineWillingnessRoll===true;
 if(!Number.isInteger(learnerWitnessIndex)||learnerWitnessIndex<0||
  learnerWitnessIndex>=s.log.length||
  !same(signed,ld,origin.GM_PEER_LEARNER_RESPONSE,learner.actorId)||
  !['accepted','declined'].includes(ld.decision)||
  (ld.decision==='declined'?
    teacherWitnessIndex!==undefined:
    !Number.isInteger(teacherWitnessIndex)||teacherWitnessIndex<0||
    teacherWitnessIndex>=s.log.length||
    !same(mentor,td,origin.GM_PEER_TEACHER_RESPONSE,teacher.actorId)||
    !['accepted','declined'].includes(td.decision)))
  throw Error('Actual independently witnessed learner choice and, only if invited, teacher choice must precede professional guidance');
 return {opportunity:structuredClone(opportunity),learner:structuredClone(signed),
  teacher:mentor?structuredClone(mentor):null,minute};
}
const GUIDANCE_WITNESS='gm-witnessed-voluntary-recognised-peer-guidance-v1';
function recognisedGuidance(s,p={}){
 if(s?.mechanicsVersion===2)
  return C.atomic(s,trial=>recognisedGuidanceCore(trial,p));
 return recognisedGuidanceCore(s,p);
}
function recognisedGuidanceCore(s,{actorId,teacherId,witnessIndex,
 learnerWitnessIndex,teacherWitnessIndex,...extra}={}){
 if((s.mechanicsVersion!==2&&(learnerWitnessIndex!==undefined||
  teacherWitnessIndex!==undefined))||Object.keys(extra).length||!/^emergent:person_[0-9]+$/.test(actorId||'')||
  !/^emergent:person_[0-9]+$/.test(teacherId||'')||actorId===teacherId||
  !Number.isInteger(witnessIndex)||witnessIndex<0||witnessIndex>=s.log.length)
  throw Error('Actual distinct learner, teacher and witnessed guidance required');
 const w=Realm.peek(s),learner=w?.emergentPeople?.people?.[actorId.slice(9)],
  teacher=w?.emergentPeople?.people?.[teacherId.slice(9)],ev=s.log[witnessIndex],d=ev?.details,
  day=Math.floor(s.world.minutes/1440),site=s.world.location,minute=s.world.minutes%1440,
  People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
  Careers=require('../world/person-careers'),review=teacher?.originalCivicReviews?.find(x=>x.seal===d?.recognitionSeal),
  method=recognisedMethod(review?.report?.jobId);
 if(!learner||!teacher||!People.verify(w,learner)||!People.verify(w,teacher)||
  learner.status!=='active'||teacher.status!=='active'||!method||!review||s.battle||s.encounter||
  day!==w.lastTickDay||learner.shift?.location!==site||teacher.shift?.location!==site||
  !Presence.resolve(w,actorId,site,day,minute)?.presence||
  !Presence.resolve(w,teacherId,site,day,minute)?.presence||
  require('./unified').currentNpcWoundCondition(s,actorId)?.workAndOrdinaryPracticeBlocked||
  require('./unified').currentNpcWoundCondition(s,teacherId)?.workAndOrdinaryPracticeBlocked||
  ev.type!=='story'||ev.day!==day+1||ev.time!==E.clock(s)||
  d.origin!==GUIDANCE_WITNESS||d.actorId!==actorId||d.teacherId!==teacherId||d.location!==site||
  d.voluntaryLearningOpportunity!==true||d.unrestrictedPublicMethodOnly!==true||
  d.noGuaranteedTeachingOrLearning!==true||typeof ev.text!=='string'||
  !ev.text.includes(teacher.name)||!ev.text.includes(learner.name)||
  !professionalRecognition(s,teacher).some(x=>x.reportId===review.report.id&&x.acknowledged&&x.publicFromDay<=day))
  throw Error('Actual present peers, acknowledged public expertise and freely offered instruction required');
 // Require an actual successful original career work receipt as well as
 // acknowledged public work. The career owner will resolve both choices,
 // fatigue and one matching work-check bonus, not award automatic PP.
 const gmReplies=s.mechanicsVersion===2?peerReplies(s,{
  opportunity:ev,learnerWitnessIndex,teacherWitnessIndex,
  learner,teacher,method,guidanceId:d.guidanceId}):null;
 return Careers.observePeerGuidance(w,learner,teacher,{
  id:d.guidanceId,method,day,witness:ev.text},true,null,gmReplies);
}
// An actual shared household or group can provide a teaching opportunity,
 // but the teacher still needs a demonstrated method and each person decides.
 // Restricted archives and unearned techniques are deliberately not taught here.
const AFFILIATED_WITNESS='gm-witnessed-voluntary-affiliated-peer-guidance-v1';
function affiliatedGuidance(s,p={}){
 if(s?.mechanicsVersion===2)
  return C.atomic(s,trial=>affiliatedGuidanceCore(trial,p));
 return affiliatedGuidanceCore(s,p);
}
function affiliatedGuidanceCore(s,{actorId,teacherId,witnessIndex,
 learnerWitnessIndex,teacherWitnessIndex,...extra}={}){
 only(extra,[]);
 if(s.mechanicsVersion!==2&&
  (learnerWitnessIndex!==undefined||teacherWitnessIndex!==undefined))
  throw Error('Original v1 guidance responses and historical consent law remain unchanged');
 if(!/^emergent:person_[0-9]+$/.test(actorId||'')||
  !/^emergent:person_[0-9]+$/.test(teacherId||'')||actorId===teacherId||
  !Number.isInteger(witnessIndex)||witnessIndex<0||witnessIndex>=s.log.length)
  throw Error('Actual distinct learner, teacher and witnessed affiliated guidance required');
 const w=Realm.peek(s),learner=w?.emergentPeople?.people?.[actorId.slice(9)],
  teacher=w?.emergentPeople?.people?.[teacherId.slice(9)],ev=s.log[witnessIndex],d=ev?.details,
  day=Math.floor(s.world.minutes/1440),site=s.world.location,minute=s.world.minutes%1440,
  People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
  Careers=require('../world/person-careers');
 if(!learner||!teacher||!People.verify(w,learner)||!People.verify(w,teacher)||
  learner.status!=='active'||teacher.status!=='active'||s.battle||s.encounter||
  day!==w.lastTickDay||learner.shift?.location!==site||teacher.shift?.location!==site||
  !Presence.resolve(w,actorId,site,day,minute)?.presence||
  !Presence.resolve(w,teacherId,site,day,minute)?.presence||
  H.currentNpcWoundCondition(s,actorId)?.workAndOrdinaryPracticeBlocked||
  H.currentNpcWoundCondition(s,teacherId)?.workAndOrdinaryPracticeBlocked||
  ev.type!=='story'||ev.day!==day+1||ev.time!==E.clock(s)||
  d?.origin!==AFFILIATED_WITNESS||d.actorId!==actorId||d.teacherId!==teacherId||d.location!==site||
  d.voluntaryLearningOpportunity!==true||d.unrestrictedMethodOnly!==true||
  typeof d.method!=='string'||Lore.RESTRICTED_METHODS.some(r=>r.id.replace(/_/g,'-')===d.method)||
  typeof ev.text!=='string'||!Careers.affiliatedContext(w,learner,teacher,d.affiliationKind,d.affiliationId,day))
  throw Error('Actual co-present affiliated peers and an appropriate voluntary teachable method are required');
 const gmReplies=s.mechanicsVersion===2?peerReplies(s,{
  opportunity:ev,learnerWitnessIndex,teacherWitnessIndex,
  learner,teacher,method:d.method,guidanceId:d.guidanceId}):null;
 return Careers.observePeerGuidance(w,learner,teacher,{
  id:d.guidanceId,method:d.method,day,witness:ev.text},true,
  {kind:d.affiliationKind,id:d.affiliationId},gmReplies);
}
function verifyReport(r,s){
 if(r?.origin===NPC_SOURCE)return verifyIndependent(r,s);
 if(!r||r.origin!==SOURCE||r.receipt?.source!==SOURCE||
    r.receiptHash!==digest(r.receipt)||
    r.creator!==r.receipt.creator||r.jobId!==r.receipt.jobId||
    !Lore.J[r.jobId]||Lore.J[r.jobId].source==='restricted-archive-study'||r.receipt.methodId!==Lore.J[r.jobId].method||
    r.receipt.region!==Lore.J[r.jobId].region||
    r.receipt.location!==Lore.J[r.jobId].location||
    r.receipt.originalRollEvent?.type!=='roll'||
    r.receipt.rollEventHash!==digest(r.receipt.originalRollEvent)||
    r.receipt.originalRollEvent.details?.roll!==r.receipt.check?.roll||
    r.receipt.originalRollEvent.details?.modifier!==r.receipt.check?.modifier||
    r.receipt.originalRollEvent.details?.dc!==r.receipt.check?.dc||
    r.receipt.originalRollEvent.details?.degree!==r.receipt.check?.degree||
    r.receipt.originalRollEvent.details?.success!==r.receipt.check?.success||
    !Number.isInteger(r.receipt.startedMinute)||
    !Number.isInteger(r.receipt.minutes)||r.receipt.minutes<Lore.J[r.jobId].minutes||
    r.receipt.minutes>480||
    !Number.isInteger(r.receipt.staminaSpent)||
    r.receipt.staminaSpent<Math.max(Lore.J[r.jobId].stamina,Math.ceil(r.receipt.minutes/60))||
    r.receipt.energySpent!==Lore.J[r.jobId].energyCost||
    r.receipt.energy!==Lore.J[r.jobId].energy||
    !/^[0-9a-f]{64}$/.test(r.receipt.sourceProofHash||'')||
    r.receipt.check.dc!==Lore.J[r.jobId].dc||
    r.receipt.check.success!==r.published||
    !schoolWitnessValid(r)||
    (r.receipt.school&&(
     r.receipt.staminaSpent<Math.max(Lore.J[r.jobId].stamina,
       Math.ceil(r.receipt.minutes/60))+1||
     r.receipt.minutes<Lore.J[r.jobId].minutes+15
    ))||
    r.receipt.check.margin!==r.receipt.originalRollEvent.details?.margin||
    r.receipt.check.success!==(r.receipt.check.margin>=0))
  return false;
 return true;
}
module.exports={SOURCE,NPC_SOURCE,SCHOOL_SOURCE,publicLore,workStatus,practice,publishIndependent,reviewLaw,retainIndependentReview,professionalRecognition,recognisedMethod,recognisedOffer,OFFER_WITNESS,recognisedGuidance,GUIDANCE_WITNESS,affiliatedGuidance,AFFILIATED_WITNESS,
 verifyReport,earnedSchoolApplication,SCHOOL_APPLICATION,selectSchoolWork};
