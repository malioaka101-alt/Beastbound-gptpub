'use strict';
// Verifiable compositional DESIGN ENVELOPES, not permission to cast, craft,
// sell or deploy a new effect. Master Prompt §§9,19-26,32-36,43,54.
// Free choice of purpose, no preset item/technique roster; mechanical outputs
// stay strictly bounded by the effect primitive, actual skill and source.
const Crypto=require('node:crypto');
const E=require('../engine.js'),B=require('./build'),
 R=require('./research'),C=require('./core'),W=require('./world'),
 H=require('./unified');
const ORIGIN='bounded-creation-concept-v1',MINUTES=35,STAMINA=1;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const MaterialDiscovery=require('./material-discovery');
// Authenticated, reserved variants remain part of their original physical
// stock; naming a novel material in a dossier cannot create that stock.
function sourcedQuantity(s,id){
 if(Object.hasOwn(E.RESOURCES,id)){
  const amount=s.player?.inventory?.[id]??0;
  return Number.isInteger(amount)&&amount>=0?amount:0;
 }
 return MaterialDiscovery.count(s,id);
}
// These are mechanism envelopes, NOT all possible reasons to invent things.
// Unlisted effects need grounded research and an explicit new bounded adapter.
const FUNCTIONS=Object.freeze({
 sense:{family:'sense',meaning:'Observe one physically accessible signature or local signal; no thoughts, secrets or remote omniscience.'},
 signal:{family:'link',meaning:'Carry a bounded signal between established reachable endpoints; no instant universal communication.'},
 ward:{family:'ward',meaning:'Reduce one specified environmental or physical hazard, not absolute invulnerability.'},
 shape:{family:'shape',meaning:'Reshape present accessible material; does not create matter, organs or a living soul.'},
 move:{family:'move',meaning:'Assist controlled local motion of a known subject; no teleportation or unverified rift paths.'},
 mend:{family:'mend_light',meaning:'Support bounded superficial repair with material and biological needs; no resurrection, limb regeneration or serious-wound cure.'},
 support:{family:'utility',meaning:'Improve one named ordinary work process only; no open-ended automation or extra powers.'},
 strike:{family:'strike',meaning:'One bounded harmful effect under genuine combat/energy rules, not automatic hits or instant kills.'}
});
const SYSTEMS=Object.freeze({
 mundane:{skill:'crafting',key:'mundane',name:'ordinary materials and engineering'},
 arcane:{skill:'arcana',key:'arcane',name:'Mana Core and Arcane Circle architecture'},
 meridian:{skill:'cultivation',key:'meridian',name:'authenticated meridian circulation and Qi'},
 soul:{skill:'cultivation',key:'soul',name:'spiritual anatomy, reserve and stable soul patterns'},
 body:{skill:'survival',key:'body',name:'physical anatomy and refinement cycles'},
 rift:{skill:'arcana',key:'rift',name:'spatial boundaries and witnessed anchors'},
 origin:{skill:'medicine',key:'origin',name:'recorded Origin Pattern, biological load and compatibility'},
 runes:{skill:'crafting',key:'runes',name:'learned symbols, inscription and compatible materials'},
 formations:{skill:'crafting',key:'formations',name:'grounded energy nodes, geometry and stability'},
 alchemy:{skill:'crafting',key:'alchemy',name:'identified substances, controlled reactions and safety'},
 healing:{skill:'medicine',key:'healing',name:'diagnosis, anatomy and medicine'},
 partnership:{skill:'beastcraft',key:'sync',name:'independent consenting beast with shared coordination'}
});
const MEDIUMS=['technique','device','medicine','ritual','aspect-form','formation','tool','infrastructure','shared-work'];
const NOVELTY=['rediscovery','variant','novel','breakthrough'];
const RANGE=['self','touch','close','medium','long','extreme'],
 AREA=['single','3m','10m','25m','100m'],
 DURATION=['instant','round','1min','10min','1hour','1day','permanent'];
function textField(v,name,min=5,max=250){
 if(typeof v!=='string'||v.trim().length<min||v.length>max||
  /[\u0000-\u001f]/.test(v))throw Error('A readable original '+name+' is required');
 return v.trim();
}
function input(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||
  Object.keys(raw).some(k=>!['title','purpose','medium','system','function',
  'magnitude','range','area','duration','novelty','materials','researchId','target','strikeProperties','wardProperties','senseProperties','bodyProperties','functionalProperties','developmentBasis'].includes(k)))
  throw Error('Creation accepts only a proposed purpose and bounded mechanism, never invented rank, item stats, resources, DC or result');
 const p={
  title:textField(raw.title,'invention title',4,100),
  purpose:textField(raw.purpose,'practical cultural or technical purpose',12,700),
  medium:raw.medium==null?null:textField(raw.medium,'proposed medium',3,100),
  system:raw.system==null?null:textField(raw.system,'proposed system or discipline',3,100),
  function:raw.function==null?null:textField(raw.function,'proposed mechanism',3,120),
  magnitude:raw.magnitude??null,range:raw.range??null,area:raw.area??null,
  duration:raw.duration??null,novelty:raw.novelty??null
 };
 if(raw.strikeProperties!==undefined){
  const x=raw.strikeProperties;
  if(!x||Object.keys(x).sort().join('|')!=='damage|precision'||!Number.isSafeInteger(x.damage)||x.damage<4||x.damage>9||typeof x.precision!=='boolean'||
   !['arcane','meridian'].includes(p.system)||p.medium!=='technique'||p.function!=='strike'||p.magnitude!==0||p.range!=='close'||p.area!=='single'||p.duration!=='instant'||!['variant','novel'].includes(p.novelty))
   throw Error('Supported composable local strike properties require bounded damage and an explicit precision choice');
  p.strikeProperties={damage:x.damage,precision:x.precision};
 }
 if(raw.wardProperties!==undefined){
  const x=raw.wardProperties;
  if(!x||Object.keys(x).join('|')!=='duration'||!(raw.developmentBasis==='formed-architecture'?['1min','10min','1hour']:['10min','1hour']).includes(x.duration)||x.duration!==p.duration||p.strikeProperties||p.system!=='arcane'||p.medium!=='technique'||p.function!=='ward'||p.magnitude!==0||p.range!=='self'||p.area!=='single'||!['variant','novel'].includes(p.novelty))throw Error('Supported composed protective field requires its original self Ward and finite duration');
  p.wardProperties={duration:x.duration};
 }
 if(raw.senseProperties!==undefined){
  const x=raw.senseProperties;
  if(!x||Object.keys(x).sort().join('|')!=='precision|scope'||typeof x.precision!=='boolean'||!(p.system==='soul'?['self','present'].includes(x.scope)&&(x.precision||x.scope==='self'):p.system==='rift'&&x.scope==='boundary'&&x.precision)||p.strikeProperties||p.wardProperties||p.medium!=='technique'||p.function!=='sense'||p.magnitude!==0||p.range!=='self'||p.area!=='single'||p.duration!=='instant'||!['variant','novel'].includes(p.novelty))throw Error('Actual bounded sensory scope and precision required');
  p.senseProperties={scope:x.scope,precision:x.precision};
 }
 if(raw.bodyProperties!==undefined){
  const x=raw.bodyProperties;
  if(!x||Object.keys(x).sort().join('|')!=='defense|durationMinutes|toughness'||![0,1].includes(x.defense)||![0,1].includes(x.toughness)||x.defense+x.toughness!==1||!Number.isInteger(x.durationMinutes)||x.durationMinutes<1||x.durationMinutes>3||p.strikeProperties||p.wardProperties||p.senseProperties||p.system!=='body'||p.medium!=='aspect-form'||p.function!=='ward'||p.magnitude!==0||p.range!=='self'||p.area!=='single'||!(p.duration==='1min'&&x.durationMinutes===1||p.duration==='10min')||!['variant','novel'].includes(p.novelty))throw Error('Actual bounded organ expression needs a supported defensive distribution and duration');
  p.bodyProperties={defense:x.defense,toughness:x.toughness,durationMinutes:x.durationMinutes};
 }
 if(raw.functionalProperties!==undefined)p.functionalProperties=require('./functional-technique-composition').proposal(p,raw.functionalProperties);
 if(raw.developmentBasis!==undefined){
  if(raw.developmentBasis!=='formed-architecture'||p.system!=='arcane'||p.novelty!=='novel'||!(p.strikeProperties||p.wardProperties)||p.medium!=='technique'||p.functionalProperties||raw.materials?.length)
   throw Error('Original architecture-based creation requires a supported functional formula, not a granted effect');
  p.developmentBasis=raw.developmentBasis;
 }
 if(raw.target!==undefined){
  // Targets are GM-authored proposals, not a fixed list of permissible
  // inventions. Only an actual researched/implemented mechanism can later
  // give an authored target a physical or supernatural effect. This text
  // alone never changes world state or authorises a technique.
  p.target=textField(raw.target,'proposed target',3,160);
 }
 // A creative concept may be incomplete. Supplied numeric categories still
 // have to be honest; missing mechanics are never auto-filled with made-up
 // ranges, disciplines, ranks, costs or working abilities.
 if((p.range!==null&&!RANGE.includes(p.range))||
    (p.area!==null&&!AREA.includes(p.area))||
    (p.duration!==null&&!DURATION.includes(p.duration))||
    (p.novelty!==null&&!NOVELTY.includes(p.novelty)))
  throw Error('A supplied creation scale or novelty must match an established mechanical category');
 if(p.magnitude!==null)C.int(p.magnitude,'bounded proposed Magnitude',0,7);
 if(raw.researchId!==undefined){
  if(typeof raw.researchId!=='string'||!/^[a-z][a-z0-9_-]{1,48}$/.test(raw.researchId))
   throw Error('A valid previously completed research ID is required');
  p.researchId=raw.researchId;
 }
 if(raw.materials!==undefined){
  if(!Array.isArray(raw.materials)||raw.materials.length>12||
    raw.materials.some(m=>!m||typeof m!=='object'||Array.isArray(m)||
    Object.keys(m).sort().join('|')!=='id|quantity'||
    typeof m.id!=='string'||!/^[a-z][a-z0-9_]{2,60}$/.test(m.id)||
    !Number.isInteger(m.quantity)||m.quantity<1||m.quantity>10000))
   throw Error('Only named, bounded proposed material quantities are accepted; no claimed grade, rarity or free material');
  const ids=raw.materials.map(m=>m.id);
  if(new Set(ids).size!==ids.length)throw Error('Duplicate proposed material entries');
  p.materials=raw.materials.map(x=>({id:x.id,quantity:x.quantity}));
 }else p.materials=[];
 return p;
}
function attained(s,key){
 const p=s.player||{},h=s.table?.disciplineTraining?.[key]?.history||[];
 if(key==='mundane')return {stage:0,verified:true};
 if(key==='arcane')return {stage:p.arcane?.circles||0,
  verified:!!(p.arcane?.coreIgnited&&p.arcane?.circles>=1&&
   h.some(x=>x.target==='circle1'&&String(x.change).includes('First Circle constructed')))};
 if(key==='meridian')return {stage:p.meridian?.stage||0,
  verified:!!(p.meridian?.stage>=3&&p.meridian.gates?.some(x=>x.number===1)&&
   s.table?.powerPhysiology?.meridian?.gateRecords?.some(x=>x.number===1))};
 if(key==='soul')return {stage:p.soul?.phase||0,
  verified:!!(p.soul?.phase>=1&&h.some(x=>x.target==='phase1'&&x.quality))};
 if(key==='body')return {stage:p.body?.cycles?.length||0,
  verified:!!(p.body?.cycles?.length&&h.some(x=>x.target==='cycle1'&&x.quality))};
 if(key==='rift')return {stage:p.rift?.step||0,
  verified:!!(p.rift?.step>=1&&h.some(x=>x.target==='sense'&&x.quality))};
 if(key==='origin')return {stage:p.origin?.phase||0,
  verified:!!(p.origin?.phase>=1&&p.origin?.stableTraits?.length)};
 return {stage:null,verified:false};
}
function arcaneBudget(p){
 if(p.magnitude>6)return {unsupportedMagnitude:true,
  note:'Magnitude VII lies outside the currently verified Arcane spell-cost equations'};
 const skill=FUNCTIONS[p.function],family=skill.family;
 const shape={family,rng:p.range,area:p.area,duration:p.duration,
  magnitude:p.magnitude,speed:p.duration==='permanent'?'ritual':'standard'};
 // Harm is the ONLY primitive allowed to add explicit damage. Power is
 // calculated from the fixed magnitude, not a user-submitted damage number.
 if(family==='strike')shape.damage=p.strikeProperties?.damage??4+2*p.magnitude;
 return B.spellCost(shape);
}
function sealedResearch(s,p,grade){
 const id=p.researchId;
 if(!id)return {documented:false};
 const rec=s.table?.research?.[id],plan=s.table?.researchPlans?.[id];
 // A title or a completed unrelated academic project never certifies a new
 // spell or item; exact scope, authorship and source must all correspond.
 const target={medium:p.medium,system:p.system,function:p.function,
  magnitude:p.magnitude,range:p.range,area:p.area,duration:p.duration,
  ...(p.target?{target:p.target}:{})};
 const legitimate=rec&&plan&&rec.id===id&&
  rec.status==='recognised'&&rec.replications>=2&&rec.grade>=grade&&
  rec.sourceResearchPlan===plan.source&&
  plan.parameters?.creationScopeHash===hash(target)&&
  rec.truth?.feasibility!=='not_as_framed';
 return {documented:!!legitimate};
}
// Preserve unfinished GM-led concepts inside the existing design ledger.
// This is not a separate class of craft, mystery points, automatic research,
// new power discipline, or a generic 'try anything' output executor.
function incompleteConcept(s,p){
 const required=['medium','system','function','magnitude','range','area','duration','novelty'];
 const omitted=required.filter(k=>p[k]===null);
 const scope={medium:p.medium,system:p.system,function:p.function,
  magnitude:p.magnitude,range:p.range,area:p.area,duration:p.duration,
  ...(p.target?{target:p.target}:{})};
 const missingMaterials=p.materials.filter(m=>sourcedQuantity(s,m.id)<m.quantity)
  .map(m=>({id:m.id,need:m.quantity,recorded:sourcedQuantity(s,m.id)}));
 const budget={
  grade:null,theoreticalDC:null,progressionTrack:null,
  nominalMaterialsPerSixdayTalons:null,researchLeadRankRequired:null,
  ordinaryPrototypeRoute:false,
  interpretation:'Not yet specified or established; no mandatory research price, time, grade, rank or effect is implied'};
 return {proposal:p,scopeHash:hash(scope),
  envelope:{function:p.function,meaning:'An authored possibility, not an established working effect',
   magnitude:p.magnitude,effectGrade:null,range:p.range,area:p.area,
   duration:p.duration,novelty:p.novelty,medium:p.medium,system:p.system,
   provisionalArcaneOrQiBudget:null,researchBudget:budget,
   requiredAuthenticatedMaterialGrade:null,notACopyOfParentOrBeastPower:true},
  prerequisites:{skill:null,earnedRank:null,noveltyLeadRankRequired:null,
   earnedResearchRank:null,disciplineStage:null,stageVerified:false,
   matchingReplicatedEvidence:false,missingMaterials},
  gaps:['The original concept does not yet establish: '+omitted.join(', ')+'. Its actual mechanics must arise from witnessed research, practice or physical work.',
   ...(missingMaterials.length?['The proposed material quantities are not actually held or sourced']:[])],
  stage:'idea-under-evaluation',noTechniqueLearned:true,noItemCreated:true,
  noPractisedPowerGranted:true,
  note:'An unfinished idea can be recorded and investigated; no craft, power, world fact, price or successful outcome is granted by its description.'};
}
function analysis(s,raw){
 const p=input(raw);
 if(['medium','system','function','magnitude','range','area','duration','novelty']
  .some(k=>p[k]===null))return incompleteConcept(s,p);
 const
  knownSystem=Object.hasOwn(SYSTEMS,p.system),
  spec=knownSystem?SYSTEMS[p.system]:null,
  knownMechanism=Object.hasOwn(FUNCTIONS,p.function),
  knownMedium=MEDIUMS.includes(p.medium),
  skill=knownMechanism?FUNCTIONS[p.function]:{
   family:null,meaning:'Original GM-authored unverified mechanism; no working effect, energy budget or capability is established by this proposal.'},
  rank=knownSystem?C.int(s.player?.skills?.[spec.skill]?.rank??0,
   'earned '+spec.skill+' skill',0,5):null,
  researchRank=C.int(s.player?.skills?.research?.rank??0,'earned research rank',0,5),
  novelty=R.NOVELTY[p.novelty],
  effectGrade=knownSystem&&knownMechanism?B.effectGrade(p.magnitude,
   {trivial:p.magnitude===0}):null,
  status=knownSystem?attained(s,p.system):{stage:null,verified:false},gaps=[];
 const known=knownSystem&&knownMechanism?sealedResearch(s,p,effectGrade):
  {documented:false};
 // A basic mundane tool should not require an academic degree or paid
 // researcher. Its real materials, physical trial and skill check will decide
 // if it works. Advanced, supernatural and genuinely novel effects do need
 // independent knowledge and proof.
 const ordinaryPrototype=knownSystem&&knownMechanism&&knownMedium&&
  p.system==='mundane'&&p.magnitude<=1&&
  ['rediscovery','variant'].includes(p.novelty)&&
  ['sense','signal','ward','shape','move','support'].includes(p.function);
 if(!knownSystem)
  gaps.push('Original proposed discipline is not yet a proved power system: no rank, energy, anatomy, social tradition or mechanic is established by the name');
 if(!knownMechanism)
  gaps.push('Original mechanism is unverified: establish physical or supernatural causal evidence and an appropriate bounded action before any effect can operate');
 if(!knownMedium)
  gaps.push('Original medium is unverified: its physical form, limits and feasible execution must be established before manufacture, activation or use');
 const practicalTechnique=s.mechanicsVersion===2&&variantShape(p);
 const requiredSkill=knownSystem&&knownMechanism?(ordinaryPrototype||practicalTechnique?0:novelty.rank):null;
 if(requiredSkill!==null&&rank<requiredSkill)
  gaps.push('Earn genuine '+spec.skill+' skill rank '+requiredSkill+' or credible independently supported collaboration');
 if(knownSystem&&knownMechanism&&!ordinaryPrototype&&!practicalTechnique&&p.novelty!=='rediscovery'&&
  researchRank<novelty.rank)
  gaps.push('Obtain suitable documented research competence or an independently validated research team');
 if(ordinaryPrototype){
  gaps.push('A physical prototype and appropriately checked ordinary trial are still required before this tool can work');
 }else if(practicalTechnique){
  gaps.push(p.developmentBasis?'Verified compatible formed architecture and an actual personal practical demonstration are required; no prior named spell or academic research is compulsory':'A genuine compatible learned technique and personally demonstrated bounded practical effect are required; scholarship and replication are optional routes, not mandatory gates');
 }else if(!known.documented)
  gaps.push('No independently replicated, scope-matching technical proof has yet established this precise effect');
 if(p.novelty==='rediscovery'&&!known.documented)
  gaps.push('Rediscovery needs an actual existing source; a self-declared tradition is not a source');
 if(p.medium!=='technique'&&p.medium!=='ritual'&&
  p.medium!=='aspect-form'&&p.materials.length===0)
  gaps.push('A tangible design needs a real bill of materials or explicitly established reusable facility');
 const missingMaterials=p.materials.filter(m=>sourcedQuantity(s,m.id)<m.quantity)
  .map(m=>({id:m.id,need:m.quantity,recorded:sourcedQuantity(s,m.id)}));
 if(missingMaterials.length)gaps.push('Proposed inputs are not fully held or sourced; item material qualities are not inferred from their name or cost');
 const hasUnverifiedMaterials=p.materials.some(m=>
  !Object.hasOwn(E.RESOURCES,m.id)&&
  !MaterialDiscovery.verified(s,m.id));
 if(hasUnverifiedMaterials)gaps.push('Novel material identities and grades require authenticated discovery and appraisal');
 let budget=null;
 if(p.system==='arcane'&&knownMechanism){
  budget=arcaneBudget(p);
  if(budget.unsupportedMagnitude||budget.minCircle===null||
     !status.verified||status.stage<Math.max(1,budget.minCircle??10))
   gaps.push('An actually constructed compatible Arcane Circle cannot presently support this formula');
  if(!budget.unsupportedMagnitude&&budget.minCircle!==null){
   const cap=B.arcaneProfile(Math.max(0,Math.min(9,status.stage)),{
    ignited:!!s.player.arcane?.coreIgnited});
   if(cap.maxComplexity===undefined||
      cap.maxComplexity<budget.complexity||
      cap.loadTolerance<budget.load)
    gaps.push('Verified Circle geometry and casting load cannot yet support the proposed formula');
   if((s.player.mana??0)<budget.mana)
    gaps.push('Actual available Mana is below the calculated activation cost');
  }
 }else if(p.system==='meridian'){
  if(!status.verified)gaps.push('A genuine mapped Meridian route and at least one actual Lower Gate are not yet established');
  if(p.function==='strike'&&
    !['self','touch','close','medium','long'].includes(p.range))
   gaps.push('The proposed projection has no valid Meridian range model');
  if(p.magnitude>=2&&status.stage<4)
   gaps.push('Advanced circulation and safely opened relevant gates require separate source proof');
  if(p.function==='strike'&&p.magnitude<=5&&
   ['single','3m','10m'].includes(p.area)&&
   ['self','touch','close','medium','long'].includes(p.range)){
   budget={qi:B.qiTechniqueCost({damage:6+2*p.magnitude,
    rng:p.range==='self'?'touch':p.range,area:p.area,
    projectionM:p.magnitude}),kind:'provisional physical technique budget'};
  }
 }else if(p.system==='soul'&&knownMechanism){
  const minimum=p.function==='sense'?1:
   p.function==='signal'?3:p.function==='mend'?4:
   p.function==='ward'?2:4;
  budget={minimumPhaseForThisConcept:minimum};
  if(!status.verified||status.stage<minimum)
   gaps.push('The actual Soul phase does not establish the required spiritual anatomy and engineering basis');
 }else if(p.system==='rift'&&knownMechanism){
  const min=p.function==='sense'?1:p.function==='signal'?2:
   p.function==='move'?3:p.function==='ward'?4:5;
  budget={minimumRiftStepForThisConcept:min};
  if(!status.verified||status.stage<min)
   gaps.push('A real Rift practice milestone, spatial boundary witness and compatible anchor are required');
 }else if(p.system==='body'){
  if(!status.verified)gaps.push('No genuinely completed Body refinement cycle has established the anatomical basis');
 }else if(p.system==='origin'){
  if(!status.verified)gaps.push('Source-backed Origin Pattern, physical capacity and stable integrated traits are not established');
 }else if(p.system==='partnership'){
  if(!s.player.partnerIds?.length)
   gaps.push('No real willing partner, bilateral contract and witnessed synchronisation history exists');
  gaps.push('Two independently authenticated capabilities and mutual consent must be assessed; beast abilities cannot simply be copied');
 }else if(['runes','formations','alchemy','healing'].includes(p.system)){
  gaps.push('Specialist progress, material and stability standards require source-backed individual records; ordinary Crafting rank alone cannot grant supernatural effects');
 }
 // An unfamiliar primitive has no verified cross-discipline scaling or
 // executable budget. The GM can still keep the idea, research it and
 // later establish an original bounded mechanism rather than a fixed menu.
 if(!knownMechanism&&['arcane','meridian','soul','rift'].includes(p.system))
  gaps.push('No proved energy or physiology model yet supports this original mechanism; no spell, technique, stage or cost is inferred');
 if(p.function==='mend'&&p.magnitude>=2)
  gaps.push('This primitive still only supports superficial repair; major healing needs another verified medical mechanism');
 if(p.duration==='permanent')
  gaps.push('Persistent effects need source-backed endurance, maintenance, environmental degradation and failure modes; permanence is not awarded by a word');
 if(p.medium==='aspect-form'){
  gaps.push('A proposed personal transformation requires authenticated anatomy, support and activation fuel, duration, strain, injury, cooldown, mental effects and reversibility before any appearance or trait changes');
  if(p.range!=='self'||p.area!=='single')
   gaps.push('A bodily aspect-form cannot claim to transform other people or a whole area without its own verified separate mechanism');
 }
 if(['device','medicine','formation','infrastructure','tool'].includes(p.medium)&&
  p.system!=='mundane')
  gaps.push('A real worksite, compatible substrate and commissioned build procedure must be witnessed');
 if(p.medium==='shared-work'||p.system==='partnership')
  gaps.push('Named beast or human participants must agree to each trial and retain independent rights');
 if(practicalTechnique&&compositionProperties(p)){
  try{const law=variantLaw({system:p.system,techniqueId:compositionTechnique(p),...(p.developmentBasis?{developmentBasis:p.developmentBasis}:{})},'composed',compositionProperties(p));
   budget={...budget,actualLocalTechniqueBudget:law.activationEnergy??law.energy,actualPracticeEnergy:law.energy,practiceStamina:law.stamina,additionalDeliveryStamina:law.extraStamina,classification:law.classification};
   if(availableCompositionEnergy(s.player,law)<(law.activationEnergy??law.energy))gaps.push('Actual available discipline reserve is below the composed activation cost');
   if(p.system==='arcane'&&!arcaneCompositionFits(status.stage,law))gaps.push('Current Circle cannot support the composed formula');
  }catch(e){gaps.push(e.message);}
 }
 // Even when a source happens to match, a paper appraisal NEVER mints a
 // working effect, grants a technique or writes an item into inventory.
 const scope={medium:p.medium,system:p.system,function:p.function,
  magnitude:p.magnitude,range:p.range,area:p.area,duration:p.duration,
  ...(p.target?{target:p.target}:{}),...(p.strikeProperties?{strikeProperties:p.strikeProperties}:{}),...(p.wardProperties?{wardProperties:p.wardProperties}:{}),...(p.senseProperties?{senseProperties:p.senseProperties}:{}),...(p.bodyProperties?{bodyProperties:p.bodyProperties}:{}),...(p.functionalProperties?{functionalProperties:p.functionalProperties}:{}),...(p.developmentBasis?{developmentBasis:p.developmentBasis}:{})};
 // Unfamiliar mechanisms cannot inherit an invented canonical grade,
 // mandatory fee, research DC or time schedule. Once a real effect family
 // is established, the ORIGINAL existing formulas can evaluate its scope.
 const researchBudget=knownSystem&&knownMechanism?{
  grade:effectGrade,
  theoreticalDC:10+2*effectGrade+novelty.dc,
  progressionTrack:novelty.base+5*effectGrade,
  nominalMaterialsPerSixdayTalons:R.COST[effectGrade],
  researchLeadRank:novelty.rank,
  interpretation:'Provisional canon research maths, not an accepted project, paid materials or proof of feasibility'
 }:{
  grade:null,theoreticalDC:null,progressionTrack:null,
  nominalMaterialsPerSixdayTalons:null,researchLeadRankRequired:null,
  interpretation:'An unverified original mechanism has no earned grade or fixed research price, DC, timeline or operating effect; determine appropriate sources in play'
 };
 const deviceMaterialGrade=(p.medium==='device'||p.medium==='formation'||
  p.medium==='infrastructure')&&p.system!=='mundane'?
  effectGrade:null;
 if(deviceMaterialGrade!==null)
  gaps.push('No authenticated material grade and stable compatible substrate certify the proposed powered structure');
 return {proposal:p,scopeHash:hash(scope),
  envelope:{function:p.function,meaning:skill.meaning,
   magnitude:p.magnitude,effectGrade,range:p.range,area:p.area,
   duration:p.duration,novelty:p.novelty,medium:p.medium,
   system:p.system,
   // A material cost cannot be minted from provenance-free inventory.
   provisionalArcaneOrQiBudget:budget,
   researchBudget:{...researchBudget,ordinaryPrototypeRoute:ordinaryPrototype,...(practicalTechnique?{optionalPracticalTechniqueRoute:true,interpretation:'Optional theoretical research route only; the practical source owner resolves actual feasibility and learning'}:{})},
   requiredAuthenticatedMaterialGrade:deviceMaterialGrade,
   notACopyOfParentOrBeastPower:true},
  prerequisites:{skill:spec?.skill??null,earnedRank:rank,
   noveltyLeadRankRequired:requiredSkill,earnedResearchRank:researchRank,
   disciplineStage:status.stage,stageVerified:status.verified,
   matchingReplicatedEvidence:known.documented,missingMaterials},
  gaps:[...new Set(gaps)],
  stage:'idea-under-evaluation',
  noTechniqueLearned:true,noItemCreated:true,noPractisedPowerGranted:true,
  note:'This is a mechanical effect envelope and research proposal, NOT a proved recipe, certified technique, usable artefact or general spell licence. The freeform name/purpose cannot expand the envelope.'};
}
function evaluate(s,p={}){return analysis(s,p);}
function draft(s,p={}){
 const v=analysis(s,p);
 if(s.battle||s.encounter)
  throw Error('A dangerous active encounter prevents a settled technical-design session');
 const combat=s.table?.combatants?.player;
 if(combat&&combat.status!=='ok')
  throw Error('An incapacitated researcher cannot independently draft a technical plan');
 const sta=C.int(s.player.stamina,'actual remaining design stamina',0,100000);
 // Recording a practical proposal is not compulsory paid research.
 const direct=s.mechanicsVersion===2&&v.proposal.developmentBasis==='formed-architecture',minutes=direct?0:MINUTES,stamina=direct?0:STAMINA;
 if(!direct&&sta<STAMINA+1)throw Error('Insufficient Stamina for even a careful technical design session');
 const old=s.world.minutes;
 if(!direct){s.player.stamina-=stamina;E.advance(s,minutes);W.finalizeTime(s,old);H.sync(s,{source:'legacy'});}
 s.table||={};s.table.creationDesigns||={counter:0,records:{}};
 const ledger=s.table.creationDesigns;
 if(!Number.isInteger(ledger.counter)||ledger.counter<0||!ledger.records||
  typeof ledger.records!=='object')throw Error('Unverified invention design ledger');
 const id='design_'+(++ledger.counter),source={
  origin:ORIGIN,id,creator:s.player.name,
  authoredAtMinute:old,finishedAtMinute:s.world.minutes,
  location:s.world.location,proposalHash:hash(v.proposal),skill:v.prerequisites.skill,
  earnedRank:v.prerequisites.earnedRank,scopeHash:v.scopeHash};
 const entry={id,origin:ORIGIN,source,sourceHash:hash(source),
  proposalHash:hash(v.proposal),
  proposal:v.proposal,scopeHash:v.scopeHash,envelope:v.envelope,
  prerequisites:v.prerequisites,gaps:v.gaps,
  status:'unproven-concept',implementedEffect:false,
  privatelyKnownToPlayer:true};
 ledger.records[id]=entry;
 C.event(s,'research','A technical invention concept is recorded, not built or proven.',{
  origin:ORIGIN,id,sourceHash:entry.sourceHash,scopeHash:v.scopeHash,
  noFreeItem:true,noFreeTechnique:true,minutes,
  staminaSpent:stamina});
 return {id,recorded:true,elapsedMinutes:minutes,staminaSpent:stamina,
  ...v,requiresIndependentProof:true};
}
function status(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).some(k=>k!=='id')||
  (p.id!==undefined&&(typeof p.id!=='string'||!/^[a-z][a-z0-9_]{3,60}$/.test(p.id))))
  throw Error('Creation status is read-only and cannot supply material grade, design results or new records');
 const ledger=s.table?.creationDesigns,items=ledger?.records||{};
 const rows=p.id?[items[p.id]].filter(Boolean):Object.values(items);
 return {designs:rows.slice(-35).map(x=>{
  if(x.origin!==ORIGIN||x.sourceHash!==hash(x.source)||
    x.source.id!==x.id||x.scopeHash!==x.source.scopeHash||
    (x.proposalHash!==undefined&&
     (x.proposalHash!==hash(x.proposal)||x.source.proposalHash!==x.proposalHash))||
    !['unproven-concept','prototyped','trial-failed'].includes(x.status)||
   x.implementedEffect!==false)
   throw Error('An invention dossier is not source verified');
  return {id:x.id,title:x.proposal.title,purpose:x.proposal.purpose,
   medium:x.envelope.medium,system:x.envelope.system,
   boundMechanism:x.envelope.function,effectGrade:x.envelope.effectGrade,
   gaps:x.gaps.slice(),status:x.status,prototypeId:x.prototypeId||null,
   // The original dossier records the historic proposal; current actual
   // custody is rechecked rather than treating a once-held sample as perpetual
   // inventory or granting a craft route from historical material evidence.
   currentMaterials:(x.proposal.materials||[]).map(m=>({
    item:m.id,required:m.quantity,heldNow:sourcedQuantity(s,m.id),
    identifiedOriginalMaterial:Object.hasOwn(E.RESOURCES,m.id)||
      MaterialDiscovery.verified(s,m.id),
    noGuaranteedCraftingEffect:true
   })),
   ...(x.personalDevelopment?{personalExpression:{
    ...(x.personalDevelopment.origin===VARIANT?{practicalAttempts:x.personalDevelopment.attempts.length,noProgressTrack:true}:{progress:x.personalDevelopment.progress,required:PERSONAL_REQUIRED}),
    identityMilestone:x.personalDevelopment.identity?.milestone,
    originalCharacter:x.personalDevelopment.identity?.character,
    completed:(()=>{try{return earnedPersonal(s,x.id).developmentCompleted;}catch{return false;}})(),
    independentlyLearnedForm:false
   }}:{}),
   noItemCreated:!x.prototypeId,noTechniqueLearned:true};
 }),note:'Only your actual recorded unproven inventions; a proposal is not a hidden completed item, spell or verified world fact.'};
}

// Personal expressions are a DEVELOPMENT PATH inside the same creation
// dossier, not another universal cultivation ladder.  A name, proposed form
// and school rank remain insufficient to wield any unverified mechanism.
// The engine gathers only actually earned, player-known personal sources.
const PERSONAL_ORIGIN='character-authored-creation-expression-v1';
const PERSONAL_REQUIRED=3;
const PERSONAL_MEDIA=Object.freeze(['technique','ritual','aspect-form']);
const PERSONAL_SOURCE=Object.freeze({
 soul:Object.freeze({name:'Soul Threading',skill:'cultivation',attribute:'wis',resource:'soul'}),
 arcane:Object.freeze({name:'Third Circle Resonance Matrix',skill:'arcana',attribute:'int',resource:'mana'}),
 meridian:Object.freeze({name:'Dantian Sea Formation',skill:'cultivation',attribute:'wis',resource:'qi'}),
 body:Object.freeze({name:'Organ Cycle Refinement',skill:'survival',attribute:'con',resource:'stamina'}),
 rift:Object.freeze({name:'Rift Anchor Marking',skill:'arcana',attribute:'int',resource:'stamina'})
});
function actualPersonalSource(s,system){
 const spec=PERSONAL_SOURCE[system],p=s.player;
 if(!spec)throw Error('This path has no verified personal manifestation anatomy yet; a draft may be saved, but a power cannot be invented from an unmeasured structure');
 let source;
 if(system==='soul'){
  const Thread=require('./soul-threading');
  const achieved=Thread.earned(s);
  if(achieved.phase!==2)throw Error('Genuinely earned Soul Threading is required');
  source={kind:'soul-threading',proof:hash(p.soul.threadProof),
   integrity:achieved.integrity,links:achieved.links};
 }else if(system==='rift'){
  const Anchors=require('./rift-anchors'),a=Anchors.earned(s);
  if(p.rift.step!==2)throw Error('Earn an actual spatial reference before developing personal Rift expressions');
  source={kind:'rift-anchor',proof:hash(p.rift.anchorProof),
   location:a.location,integrity:a.integrity};
 }else if(system==='body'){
  const Disc=require('./disciplines'),a=Disc.organEarned(s);
  source={kind:'organ-refinement',proof:hash(p.body.organAdaptation),
   cycles:a.cycle,systems:a.systems};
 }else if(system==='arcane'){
  const Disc=require('./disciplines'),a=Disc.verifyThirdCircle(s);
  source={kind:'arcane-matrix',proof:hash(p.arcane.matrixGeometry),
   proofSource:hash(s.table.arcaneArchitecture.circle3),
   channels:a.channels,integrity:a.integrity};
 }else if(system==='meridian'){
  const Disc=require('./disciplines'),a=Disc.seaStatus(s),w=s.table?.meridianSeaFormation;
  const phys=s.table?.powerPhysiology?.meridian,last=w?.attempts?.at(-1);
  if(p.meridian?.stage!==4||!a.formed||
     !p.meridian.dantianSea||p.meridian.dantianSea.rings!==1||
     w?.points!==5||!Number.isInteger(w?.formedAtMinute)||
     w.formedAtMinute!==p.meridian.dantianSea.formedAtMinute||
     !Array.isArray(w.attempts)||!w.attempts.length||
     !last?.formed||last.progress!==5||
     last.minute!==w.formedAtMinute||
     !Number.isInteger(last.roll)||last.roll<1||last.roll>20||
     !Array.isArray(phys?.gateRecords)||phys.gateRecords.length!==108||
     !Array.isArray(p.meridian.gates)||p.meridian.gates.length!==108||
     ![36,72,108].every(gate=>phys.transitions?.some(t=>
       t.gate===gate&&t.day===phys.gateRecords[gate-1]?.day))||
     !phys.gateRecords.every((g,i)=>g.number===i+1&&
       p.meridian.gates[i]?.number===g.number&&
       p.meridian.gates[i]?.quality===g.quality&&
       Number.isInteger(g.day)&&g.day>=1&&g.day<=E.day(s)))
   throw Error('A genuinely developed, recorded Stage IV Dantian Sea is required');
  source={kind:'meridian-sea',proof:hash(p.meridian.dantianSea),
   stage:4,rings:p.meridian.dantianSea.rings};
 }
 return {spec,source};
}
function originalDesign(s,id){
 if(typeof id!=='string'||!/^design_[1-9][0-9]*$/.test(id))
  throw Error('A genuine existing invention dossier ID is required');
 const d=s.table?.creationDesigns?.records?.[id];
 if(!d||d.origin!==ORIGIN||d.id!==id||d.source?.id!==id||
    d.source.creator!==s.player.name||d.source.origin!==ORIGIN||
    d.sourceHash!==hash(d.source)||
    d.proposalHash!==hash(d.proposal)||
    d.source.proposalHash!==d.proposalHash||
    d.scopeHash!==d.source.scopeHash||
    !['unproven-concept','trial-failed','prototyped'].includes(d.status)||
    d.implementedEffect!==false)
  throw Error('A personal expression must extend the original source-verified creation.draft, not an invented design');
 const p=input(d.proposal);
 if(!PERSONAL_MEDIA.includes(p.medium)||!PERSONAL_SOURCE[p.system])
  throw Error('An earned personal expression needs a genuine discipline technique, ritual or aspect-form design and a real verified power foundation');
 if(d.prototypeId)throw Error('A previously prototyped device cannot be relabelled as a learned personal manifestation');
 return {d,p};
}
function personalIdentity(s,system){
 const {spec,source}=actualPersonalSource(s,system),p=s.player;
 const attrs=Object.entries(p.attributes).filter(([k,v])=>
  ['str','dex','con','int','wis','cha'].includes(k)&&
  Number.isInteger(v)&&v>=1&&v<=30)
  .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const skills=Object.entries(p.skills||{}).filter(([,v])=>
  Number.isInteger(v?.rank)&&v.rank>=0&&v.rank<=5)
  .sort((a,b)=>b[1].rank-a[1].rank||a[0].localeCompare(b[0]));
 const history=(s.table?.disciplineTraining?.[system]?.history||[])
  .filter(x=>x&&Number.isInteger(x.day)&&x.day>=1&&
   x.day<=E.day(s)&&typeof x.change==='string')
  .slice(-4).map(x=>({day:x.day,earned:x.change.slice(0,180)}));
 return {source,sourceHash:hash(source),milestone:spec.name,
  character:p.name,background:String(p.background||'unknown').slice(0,80),
  chosenPath:String(p.path||'undecided').slice(0,80),
  trainedSpecialties:skills.slice(0,3).map(([skill,v])=>({skill,rank:v.rank})),
  strongestFacets:attrs.slice(0,2).map(([attribute,value])=>({attribute,value})),
  personallyEarnedHistory:history};
}

// Candidate practical modification of an actually learned original strike.
// Existing dossier owns the attempt and result. No generic development
// points, advanced-stage title, academic rank or new technique reserve.
const VARIANT='candidate-personal-strike-variation-v2',VARIANT_WITNESS='gm-witnessed-personal-strike-variation-v2';
const composedShape=p=>p.system==='arcane'&&p.medium==='technique'&&p.function==='strike'&&p.magnitude===0&&p.range==='close'&&p.area==='single'&&p.duration==='instant'&&p.novelty==='novel';
const compositionProperties=p=>p.strikeProperties??p.wardProperties??p.senseProperties??p.bodyProperties??p.functionalProperties;
const compositionTechnique=p=>p.functionalProperties?p.functionalProperties.effect:p.bodyProperties?'body_organ_aspect':p.senseProperties?(p.system==='rift'?'rift_sense':'soul_perception'):p.wardProperties?'arcane_ward':p.system==='arcane'?'arcane_spark':'qi_strike';
const availableCompositionEnergy=(p,law)=>law.resource==='soul'?p.soul.reserve:p[law.resource];
const spendCompositionEnergy=(p,law,amount=law.energy)=>{if(law.resource==='soul')p.soul.reserve-=amount;else p[law.resource]-=amount;};
const variantShape=p=>!!compositionProperties(p)||composedShape(p)||['arcane','meridian'].includes(p.system)&&p.medium==='technique'&&p.function==='strike'&&p.magnitude===0&&p.range==='close'&&p.area==='single'&&p.duration==='instant'&&p.novelty==='variant';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),safeInt=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function variantRoot(s,p,verified){
 if(s.mechanicsVersion!==2||!variantShape(p))throw Error('An original bounded basic strike variation is required');
 if(p.developmentBasis==='formed-architecture')return require('./technique-architecture').arcaneRoot(s,compositionTechnique(p),verified?.root);
 if(p.functionalProperties)return require('./functional-technique-composition').root(s,p);
 if(p.bodyProperties){const proof=s.player.body?.organAdaptation;require('./disciplines').organEarned(s);require('./body-early-capability').permanent(s);return {techniqueId:'body_organ_aspect',learnedSeal:hash(proof),learnedMinute:proof.completedMinute,system:'body'};}
 if(p.senseProperties&&p.system==='rift'){require('./rift-early-capability').permanent(s);const row=s.table?.powerPhysiology?.rift?.candidateRites?.[0];if(!row)throw Error('Actual original Rift Sense required');return {techniqueId:'rift_sense',learnedSeal:row.seal,learnedMinute:row.source.started+180,system:'rift'};}
 if(p.senseProperties){const root=require('./soul-early-capability').earlyProofs(s).rows[0];if(!root)throw Error('Actual original Soul Perception required');return {techniqueId:'soul_perception',learnedSeal:root.seal,learnedMinute:root.source.started+180,system:'soul'};}
 const arc=p.system==='arcane',id=p.wardProperties?'arcane_ward':arc?'arcane_spark':'qi_strike',learned=arc?require('./self-taught-basic-techniques').directLearned(s,id,verified):require('./meridian-qi-strike').candidateLearned(s);
 if(!learned?.attemptSeal||learned.route!=='capability')throw Error('Actually demonstrated original personal strike required');
 return {techniqueId:id,learnedSeal:learned.attemptSeal,learnedMinute:learned.learnedAtMinute,system:p.system};
}
function variantWitness(s,w,d,root,minute,actor){
 const z=w?.details,clock={world:{minutes:minute}};
 return w?.type==='story'&&w.day===E.day(clock)&&w.time===E.clock(clock)&&prose(w.text)&&z?.origin===VARIANT_WITNESS&&
  z.actorId===actor&&z.designId===d.id&&z.designSourceHash===d.sourceHash&&z.learnedSeal===root.learnedSeal&&
  E.LOCATIONS[z.location]&&(root.system!=='rift'||z.location==='ruins')&&(compositionProperties(d.proposal)?z.mode==='composed'&&eq(z.strikeProperties??z.wardProperties??z.senseProperties??z.bodyProperties??z.functionalProperties,compositionProperties(d.proposal))&&safeInt(z.actualPracticeMinutes,1,120):(composedShape(d.proposal)?z.mode==='economy':['precision','impact'].includes(z.mode))&&
  (['precision','impact'].includes(d.proposal.target)?z.mode===d.proposal.target:true))&&
  z.noLivingTargetOrDamage===true&&z.controlledReturn===true&&z.noSecondTechnique===true&&
  prose(z.actualModification)&&prose(z.actualCountertest)&&prose(z.actualFailureLimit);
}
function variantLaw(root,mode,properties){
 const arc=root.system==='arcane';
 if(mode==='composed'&&properties?.effect)return require('./functional-technique-composition').law(root,properties);
 if(mode==='composed'&&root.techniqueId==='body_organ_aspect'){
  if(root.system!=='body'||!properties||Object.keys(properties).sort().join('|')!=='defense|durationMinutes|toughness'||![0,1].includes(properties.defense)||![0,1].includes(properties.toughness)||properties.defense+properties.toughness!==1||!safeInt(properties.durationMinutes,1,3))throw Error('Actual bounded organ composition required');
  return {resource:'stamina',skill:'survival',attribute:'con',energy:0,stamina:1,activationEnergy:2,baseDC:16,mode,extraEnergy:0,extraStamina:0,modifierDelta:0,damageDelta:0,properties:{defense:properties.defense,toughness:properties.toughness,durationMinutes:properties.durationMinutes},classification:{family:'defensive',delivery:'reversible-organ-expression',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
 }
 if(mode==='composed'&&root.techniqueId==='rift_sense'){
  if(root.system!=='rift')throw Error('Actual bounded Rift sensory composition required');
  const Sense=require('./rift-shared-original-exterior-sense'),v=Sense.precisionComposition(properties);
  return {resource:'stamina',skill:'arcana',attribute:'int',energy:0,stamina:1,activationEnergy:Sense.STAMINA_COST+v.extraStamina,baseDC:v.baseDC,mode,extraEnergy:0,extraStamina:v.extraStamina,modifierDelta:v.modifierDelta,damageDelta:0,properties:v.properties,classification:{family:'sensory',delivery:'measured-local-boundary',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
 }
 if(mode==='composed'&&root.techniqueId==='soul_perception'){
  if(root.system!=='soul')throw Error('Actual bounded Soul sensory composition required');
  const v=require('./first-stage-senses').soulPrecisionComposition(properties);
  return {resource:'soul',skill:'cultivation',attribute:'wis',energy:1,stamina:1,baseDC:v.baseDC,mode,extraEnergy:v.extraEnergy,extraStamina:v.extraStamina,modifierDelta:v.modifierDelta,damageDelta:0,properties:v.properties,classification:{family:'sensory',delivery:'own-and-witnessed-local-resonance',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
 }
 if(mode==='composed')return require('./technique-architecture').localFormLaw(root,mode,properties);
 if(arc&&mode==='economy'){
  // A personally devised lower-output formula, not a flat efficiency bonus.
  // Both exact formulae use the original Build spell-cost law.
  const form={...require('./arcane-spark').FORM,damage:4},formula=B.spellCost(form),base=B.spellCost(require('./arcane-spark').FORM);
  return {resource:'mana',skill:'arcana',attribute:'int',energy:formula.mana,stamina:1,baseDC:15+B.effectGrade(0,{trivial:true}),mode,
   extraEnergy:formula.mana-base.mana,modifierDelta:0,damageDelta:form.damage-require('./arcane-spark').FORM.damage,
   extraStamina:0,formula};
 }
 if(!['precision','impact'].includes(mode))throw Error('Actual bounded strike modification required');
 // Retain the original personal combat owner's existing additional energy
 // and stamina envelope; do not silently rebalance its combat output.
 return {resource:arc?'mana':'qi',skill:arc?'arcana':'cultivation',attribute:arc?'int':'wis',
  energy:arc?3:5,stamina:1,baseDC:15+B.effectGrade(0,{trivial:true}),
  mode,extraEnergy:arc?1:2,modifierDelta:mode==='precision'?1:0,damageDelta:mode==='impact'?1:0};
}
function arcaneCompositionFits(stage,law){
 const cap=B.arcaneProfile(stage),formula=law?.formula;
 return !!formula&&formula.minCircle!==null&&stage>=Math.max(1,formula.minCircle)&&cap.maxComplexity>=formula.complexity&&cap.maxMagnitude>=0&&cap.loadTolerance>=formula.load&&!formula.ritual;
}
// Existing supported local effect-property envelopes. Not a list of named
// techniques: the learning owner selects functional properties, and actual
// activation still requires its corresponding effect owner.
function arcaneCompositionOptions(id,stage){
 const properties=id==='arcane_spark'?Array.from({length:6},(_,i)=>[false,true].map(precision=>({damage:i+4,precision}))).flat().filter(p=>p.damage!==6||p.precision):
  id==='arcane_ward'?['10min','1hour'].map(duration=>({duration})):[];
 return properties.map(p=>({properties:p,law:variantLaw({system:'arcane',techniqueId:id},'composed',p)})).filter(x=>arcaneCompositionFits(stage,x.law));
}
function assertCompositionCapacity(s,root,law){
 if(law.mode!=='composed')return;
 if(root.developmentBasis==='formed-architecture')require('./technique-architecture').assertArcaneCapacity(s,root,law,s.world.minutes,true);
 if(law.properties?.effect)return require('./functional-technique-composition').capacity(s,root,law);
 if(root.system==='body'){
  require('./disciplines').organEarned(s);require('./body-early-capability').permanent(s);if(hash(s.player.body.organAdaptation)!==root.learnedSeal)throw Error('Actual original organ composition anatomy required');
 }else if(root.system==='rift'){
  require('./rift-early-capability').permanent(s);if(s.table?.powerPhysiology?.rift?.candidateRites?.[0]?.seal!==root.learnedSeal)throw Error('Actual original spatial sensory architecture required');
 }else if(root.system==='soul'){
  if(require('./soul-early-capability').earlyProofs(s).rows[0]?.seal!==root.learnedSeal)throw Error('Actual Soul sensory architecture required');
 }else if(root.system==='arcane'){
  require('./arcane-early-capability').permanent(s);
  if(!arcaneCompositionFits(s.player.arcane.circles,law))
   throw Error('Actual Circle capability cannot support the composed formula');
 }else{
  // The original one-contact Lower Gate budget is still the active owner.
  // Added delivery control uses its existing paid variation envelope.
  require('./meridian-qi-strike').gate(s);
  if(law.energy>5)throw Error('Current First-Gate local strike composition exceeds its verified paid delivery envelope');
 }
}
function variantFunding(s,d,law,w,minute,before,duration,recorded=null,verified){
 if(w?.details?.hollowCrown===undefined&&recorded===null)return null;
 if(law.resource!=='mana'||d.proposal.system!=='arcane')throw Error('Hollow-Crown funding requires actual Arcane Mana expenditure');
 const root=verified?.root??require('./arcane-early-capability').permanent(s),
  history=verified?.history??require('./arcane-structural-control').verify(s,root),
  first=s.table?.powerPhysiology?.arcane?.candidateRites?.[1];
 return require('./arcane-hollow-crown').applicationFunding(s,{root,formationSeal:first?.seal,w,history,
  cost:law.energy,minute,before,duration,owner:VARIANT,identity:d.id,recorded});
}
function replayVariant(s,d,p,verified){
 const rec=d.personalDevelopment,root=variantRoot(s,p,verified),actor=s.player.capabilityProfile?.grouped?.source?.actorId;
 if(!rec||rec.origin!==VARIANT||rec.designId!==d.id||rec.proposalHash!==d.proposalHash||!eq(rec.root,root)||rec.actorId!==actor||
  !Array.isArray(rec.attempts)||rec.attempts.length<1||rec.attempts.length>480)throw Error('Unverified personal strike variation record');
 let last=Math.max(d.source.finishedAtMinute,root.learnedMinute),earned=null;const used=new Set();
 for(const row of rec.attempts){
  const q=row?.source,law=variantLaw(root,q?.witness?.details?.mode,compositionProperties(p)),duration=compositionProperties(p)?q?.witness?.details?.actualPracticeMinutes:15;
  if(!q||earned||row.seal!==hash(q)||q.origin!==VARIANT||q.actorId!==actor||q.designId!==d.id||q.proposalHash!==d.proposalHash||
   !eq(q.root,root)||!eq(q.law,law)||!safeInt(q.startedMinute,last,s.world.minutes)||q.finishedMinute!==q.startedMinute+duration||q.finishedMinute>s.world.minutes||
   !variantWitness(s,q.witness,d,root,q.startedMinute,actor)||typeof q.approach!=='string'||q.approach.trim().length<12||q.approach.length>500||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !safeInt(q.attribute,1,30)||!safeInt(q.skillBefore?.rank,0,5)||!safeInt(q.skillBefore?.xp,0,10000000)||
   !safeInt(q.rngBefore,1,0xffffffff)||!safeInt(q.energyBefore,0,1000000000)||
   !safeInt(q.staminaBefore,1,1000000000)||q.staminaAfter!==q.staminaBefore-law.stamina||!eq(q.woundsBefore,[0,0,0])||
   q.rollEvent?.type!=='roll'||q.rollEvent.day!==q.witness.day||q.rollEvent.time!==q.witness.time||q.rollHash!==hash(q.rollEvent)||!eq(q.rollEvent.details,q.check))
   throw Error('Original personal strike variation evidence altered');
  const funding=variantFunding(s,d,law,q.witness,q.startedMinute,q.energyBefore,duration,q.hollowCrownFunding??null,verified),
   personal=funding?.debit.source.detachedSpent??law.energy;
  if(!eq(funding,q.hollowCrownFunding??null)||q.energyBefore<personal||q.energyAfter!==q.energyBefore-personal-(law.resource==='stamina'?law.stamina:0))
   throw Error('Original personal strike variation evidence altered: energy funding altered');
  if(root.developmentBasis==='formed-architecture')require('./technique-architecture').assertArcaneCapacity(s,root,law,q.startedMinute,false,verified?.root);
  const theory=q.theory===undefined?null:require('./disciplines').witnessedTheory(s,p.system,q.theory.sourceId,q.startedMinute),mentor=require('./self-taught-basic-techniques').replayMentor(s,q.root.techniqueId,q.law.mode,q.startedMinute,q.mentor,q.witness.details.location);
  if(q.theory!==undefined&&!eq(theory,q.theory)||theory&&mentor||law.mode==='composed'&&mentor&&!eq(mentor.composition,law.properties))throw Error('Original personal technique guidance altered');
  const aptitude=q.techniqueAptitude===undefined?null:require('./technique-architecture').aptitude(s,p.system,mentor?'acquisition':'invention');
  if(q.techniqueAptitude!==undefined&&!eq(q.techniqueAptitude,aptitude))throw Error('Original technique aptitude source altered');
  const D=require('./situational-difficulty'),dc=D.derive(law.baseDC,D.forActor(q.witness.details,'operation')).dc,
   rng={rngState:q.rngBefore},roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,Math.floor((q.attribute-10)/2)+2*q.skillBefore.rank+(theory?.bonus||mentor?.bonus||0)+(aptitude?.modifier||0),dc)},skill=structuredClone(q.skillBefore);
  E.applySkillPractice(skill,check.success?2:1,Math.floor(q.startedMinute/8640));
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||!eq(q.skillAfter,skill)||q.success!==check.success||
   !eq(q.woundsAfter,check.degree==='severe failure'?[1,0,0]:[0,0,0]))throw Error('Original variation practical or physical consequence failed replay');
  used.add(q.witnessHash);last=q.finishedMinute;if(q.success)earned=row;
 }
 if(rec.completed!==!!earned||rec.completedMinute!==(earned?.source.finishedMinute??null)||rec.earnedSeal!==(earned?.seal??null))
  throw Error('Personal strike variation completion differs from actual demonstration');
 return earned;
}
// Permanent replay supplies already verified architecture and control rows.
function verifyFundedVariant(s,id,verified){
 const {d,p}=originalDesign(s,id);
 if(p.system!=='arcane')throw Error('Original Hollow-Crown design must be Arcane');
 return replayVariant(s,d,p,verified);
}
function candidatePersonal(s,id){
 const {d,p}=originalDesign(s,id),earned=replayVariant(s,d,p);
 if(!earned)throw Error('Personal strike variation has not been successfully demonstrated');
 const q=earned.source;
 return {id,name:p.title,system:p.system,medium:p.medium,mechanism:p.function,developmentCompleted:true,earnedVariation:true,
  usableAdapter:q.law.properties?.effect?'native-functional-composition':({soul_perception:'soul-perception-personal-precision',rift_sense:'rift-sense-personal-precision',body_organ_aspect:'body-organ-personal-aspect'})[q.root.techniqueId]??null,...(q.root.techniqueId==='body_organ_aspect'?{aspectMode:q.law.properties.defense?'balance':'fortitude',boundedToExistingOrgans:true,reversible:true}:{}),signatureMode:q.law.mode,characterBasis:{character:s.player.name,milestone:q.root.developmentBasis==='formed-architecture'?'Original formula developed from verified formed Arcane architecture':'Actually learned '+q.root.techniqueId,source:q.root,...(['soul_perception','rift_sense','body_organ_aspect'].includes(q.root.techniqueId)?{sourceHash:hash(q.root)}:{})},
  candidateVariation:{sourceSeal:earned.seal,learnedSeal:q.root.learnedSeal,learnedAtMinute:q.finishedMinute,law:q.law,executionAvailable:true},
  ...(q.law.classification?{classification:q.law.classification,properties:q.law.properties}:{}),
  techniqueArchitecture:require('./technique-architecture').describe({id,name:p.title,system:p.system,root:q.root,law:q.law,seal:earned.seal,minute:q.finishedMinute}),
  missingMechanism:null,notAnAutomaticTransformation:true};
}
function developVariant(s,{id,witnessIndex,minutes=15,approach,guidanceId,mentorWitnessIndex,...extra}){
 return C.atomic(s,t=>{
  const {d,p}=originalDesign(t,id),root=variantRoot(t,p),actor=t.player.capabilityProfile?.grouped?.source?.actorId,start=t.world.minutes,
   w=Number.isInteger(witnessIndex)?structuredClone(t.log[witnessIndex]):null,body=t.table?.combatants?.player,pc=t.player,
   rec=d.personalDevelopment;
  if(Object.keys(extra).length||(compositionProperties(p)?(!safeInt(minutes,1,120)||minutes!==w?.details?.actualPracticeMinutes):minutes!==15)||typeof approach!=='string'||approach.trim().length<12||approach.length>500||
   t.battle||t.encounter||t.table?.activeTacticalPursuit||!actor||!variantWitness(t,w,d,root,start,actor)||w.details.location!==t.world.location||
   (rec&&(replayVariant(t,d,p)||rec.attempts.length>=480||rec.attempts.some(x=>x.source.witnessHash===hash(w))||rec.attempts.at(-1).source.finishedMinute>start))||
   start<Math.max(d.source.finishedAtMinute,root.learnedMinute))throw Error('Current safe personal modification and fresh source witness required');
  const law=variantLaw(root,w.details.mode,compositionProperties(p));
  if(law.mode==='composed')assertCompositionCapacity(t,root,law);
  const funding=variantFunding(t,d,law,w,start,availableCompositionEnergy(pc,law),minutes),
   personal=funding?.debit.source.detachedSpent??law.energy;
  const native=root.developmentBasis==='formed-architecture'?{techniqueId:root.techniqueId}:['soul','rift','body'].includes(root.system)?{techniqueId:root.techniqueId}:law.formula||funding?require('./self-taught-basic-techniques').directKnowledgeProfile(t,root.techniqueId):root.system==='arcane'?require('./arcane-spark').attackProfile(t,root.techniqueId):require('./meridian-qi-strike').attackProfile(t,root.techniqueId);
  if(!body||body.status!=='ok'||!eq(body.wounds,[0,0,0])||body.ward||pc.conditions?.length||body.stamina!==pc.stamina||
   !safeInt(pc.stamina,1,1000000000)||!safeInt(availableCompositionEnergy(pc,law),personal,1000000000)||native.techniqueId!==root.techniqueId)
   throw Error('Actual available energy, Stamina and compatible learned strike required');
  const theory=require('./disciplines').witnessedTheory(t,p.system,guidanceId,start),mentor=require('./self-taught-basic-techniques').mentorFromIndex(t,root.techniqueId,law.mode,start,mentorWitnessIndex);
  if(theory&&mentor)throw Error('Use the applicable instruction source without stacking teaching bonuses');
  if(law.mode==='composed'&&mentor&&!eq(mentor.composition,law.properties))throw Error('Instruction must match exact authored composition properties');
  const q={origin:VARIANT,actorId:actor,designId:id,proposalHash:d.proposalHash,root,law,startedMinute:start,finishedMinute:start+minutes,...(theory?{theory}:{}),...(mentor?{mentor}:{}),
   witness:w,witnessHash:hash(w),approach:approach.trim(),attribute:C.int(pc.attributes[law.attribute],law.attribute,1,30),skillBefore:structuredClone(pc.skills[law.skill]),
   rngBefore:t.rngState,energyBefore:availableCompositionEnergy(pc,law),staminaBefore:pc.stamina,woundsBefore:[...body.wounds],...(funding?{hollowCrownFunding:funding}:{})};
  q.techniqueAptitude=require('./technique-architecture').aptitude(t,p.system,mentor?'acquisition':'invention');
  const D=require('./situational-difficulty');
  q.check=C.check(t,{modifier:Math.floor((q.attribute-10)/2)+2*q.skillBefore.rank+(theory?.bonus||mentor?.bonus||0)+q.techniqueAptitude.modifier,dc:D.derive(law.baseDC,D.forActor(w.details,'operation')).dc,label:root.developmentBasis==='formed-architecture'?'Original practical technique creation':'Original personal strike modification'});
  q.rollEvent=structuredClone(t.log.at(-1));q.rollHash=hash(q.rollEvent);q.rngAfter=t.rngState;
  require('./earned-practice').award(t,{skill:law.skill,check:q.check,risky:true});q.skillAfter=structuredClone(pc.skills[law.skill]);
  spendCompositionEnergy(pc,law,personal);body.stamina--;pc.stamina=body.stamina;
  if(q.check.degree==='severe failure')require('./combat').harm(t,body,2);
  q.energyAfter=availableCompositionEnergy(pc,law);q.staminaAfter=body.stamina;q.woundsAfter=[...body.wounds];q.success=q.check.success;
  const row={source:q,seal:hash(q)},record=rec||{origin:VARIANT,actorId:actor,designId:id,proposalHash:d.proposalHash,root,attempts:[]};
  record.attempts.push(row);record.completed=q.success;record.completedMinute=q.success?q.finishedMinute:null;record.earnedSeal=q.success?row.seal:null;d.personalDevelopment=record;
  require('./arcane-hollow-crown').commitFunding(t,funding);
  E.advance(t,minutes);W.finalizeTime(t,start);H.sync(t,{source:'legacy'});
  if(!!replayVariant(t,d,p)!==q.success)throw Error('Personal modification did not reconcile to original outcome');
  return {id,name:p.title,developed:q.success,check:q.check,signatureMode:law.mode,energySpent:law.energy,staminaSpent:1,elapsedMinutes:minutes,
   ...(funding?{hollowCrown:{personalManaSpent:personal,ambientManaSpent:law.energy-personal,noAmbientStorage:true}}:{}),
   ...(law.classification?{classification:law.classification,properties:law.properties}:{}),
   ...(theory?{theoreticalGuidance:theory}:{}),...(mentor?{practicalGuidance:{medium:mentor.medium,teacherId:mentor.teacherId,noAutomaticLearning:true}}:{}),noProgressTrack:true,noExtraRoll:true,noNewTechniqueEffectGranted:true,...(law.properties?.effect?{nativeFunctionalExecutionAvailable:q.success}:['soul','rift'].includes(root.system)?{sensoryExecutionAvailable:q.success}:root.system==='body'?{physiologicalExecutionAvailable:q.success}:{tacticalExecutionAvailable:q.success})};
 });
}

function earnedPersonal(s,id){
 const {d,p}=originalDesign(s,id),rec=d.personalDevelopment;
 if(rec?.origin===VARIANT){if(s.mechanicsVersion!==2)throw Error('Candidate personal variation requires version 2');return candidatePersonal(s,id);}
 if(!rec||rec.origin!==PERSONAL_ORIGIN||rec.designId!==id||
    rec.proposalHash!==d.proposalHash||!rec.identity||
    rec.identityHash!==hash(rec.identity)||
    rec.identity.character!==s.player.name||
    !Array.isArray(rec.attempts)||rec.attempts.length<1||
    !Number.isInteger(rec.progress)||rec.progress!==PERSONAL_REQUIRED||
    !rec.completed||!Number.isInteger(rec.completedMinute)||
    rec.completedMinute>s.world.minutes||
    rec.attemptsHash!==hash(rec.attempts))
  throw Error('The claimed individual technique has no authentic completed creation-development record');
 const identity=personalIdentity(s,p.system);
 if(identity.sourceHash!==rec.identity.sourceHash)
  throw Error('The personal technique has lost its original verified physical, arcane or spiritual source');
 let counted=0;
 for(const a of rec.attempts){
  if(a?.contextualDifficulty!==undefined){
   const z=a.contextualDifficulty,
    originalDC=15+Math.min(6,B.effectGrade(p.magnitude,{
     trivial:p.magnitude===0}));
   if(!z||Object.keys(z).sort().join('|')!=='baseDC|dc|evidence'||
    z.baseDC!==originalDC||
    require('./gm-contextual-dc').fixedProof(z.evidence,{
     minute:a.startedMinute,location:z.evidence?.location,
     baseDC:originalDC,dc:z.dc})!==true||
    a.originalCheck?.details?.dc!==z.dc)
    throw Error('Personal technique development has unverified actual scene difficulty');
  }
  if(!a||!Number.isInteger(a.startedMinute)||a.startedMinute<d.source.finishedAtMinute||
     !Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||
     a.startedMinute+a.minutes>s.world.minutes||
     a.originalCheck?.type!=='roll'||
     a.rollHash!==hash(a.originalCheck)||
     !['success','strong','exceptional','setback','failure','severe failure'].includes(a.degree)||
     a.earned!==({'exceptional':3,'strong':2,'success':1}[a.degree]||0)||
     a.originalCheck.details?.degree!==a.degree||
     !Number.isInteger(a.staminaSpent)||a.staminaSpent<1||
     !Number.isInteger(a.energySpent)||a.energySpent<0)
   throw Error('The personal technique work needs real recorded effort and original skill checks');
  counted=Math.min(PERSONAL_REQUIRED,counted+a.earned);
 }
 if(counted!==PERSONAL_REQUIRED||rec.completedMinute!==
    rec.attempts.at(-1).startedMinute+rec.attempts.at(-1).minutes)
  throw Error('The personal technique was not genuinely developed to a completed result');
 const soulUse=p.system==='soul'&&p.medium==='technique'&&
  p.function==='sense'&&p.magnitude===0&&p.range==='self'&&
  p.area==='single'&&p.duration==='instant';
 const combatUse=['arcane','meridian'].includes(p.system)&&
  p.medium==='technique'&&p.function==='strike'&&p.magnitude===0&&
  p.range==='close'&&p.area==='single'&&p.duration==='instant';
 // A completed personal Body Ward aspect may manifest actual already
 // refined human organs. No beast traits, wings or extra new tissues.
 // Its specific defensive anatomy still derives from the individual's
 // source-verified constitution recorded in this same design dossier.
 const bodyAspect=p.system==='body'&&p.medium==='aspect-form'&&
  p.function==='ward'&&p.magnitude===0&&p.range==='self'&&
  p.area==='single'&&['round','1min','10min'].includes(p.duration);
 const use=soulUse?'soul-perception-personal-precision':
  combatUse?p.system==='arcane'?'arcane-spark-personal-variation':
   'meridian-qi-strike-personal-variation':
  bodyAspect?'body-organ-personal-aspect':null;
 // A genuinely strong physical constitution develops controlled impact,
 // while perception and coordination favour precision. Based on the
 // character's strongest facet at the first experiment, not a preset
 // school technique or caller-supplied roll modifier.
 const dominant=rec.identity.strongestFacets?.[0]?.attribute;
 const signatureMode=combatUse?
  ['str','con'].includes(dominant)?'impact':'precision':null;
 const aspectMode=bodyAspect?
  ['str','con'].includes(dominant)?'fortitude':'balance':null;
 return {id,name:p.title,system:p.system,medium:p.medium,
  mechanism:p.function,characterBasis:rec.identity,
  developmentCompleted:true,earnedVariation:!!use,usableAdapter:use,
  ...(signatureMode?{signatureMode,
    signatureBasis:rec.identity.strongestFacets[0]}:{}),
  ...(aspectMode?{aspectMode,
    aspectBasis:rec.identity.strongestFacets[0],
    boundedToExistingOrgans:true,reversible:true}:{}),
  notAnAutomaticTransformation:!bodyAspect,
  missingMechanism:use?null:'The chosen manifestation still needs an authenticated exact execution adapter, costs, physical limits and counterplay'};
}
function personalStatus(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>k!=='id'))
  throw Error('Personal creation status cannot provide a claimed stage, effect or check');
 const ledger=s.table?.creationDesigns?.records||{};
 const rows=p.id?[ledger[p.id]].filter(Boolean):Object.values(ledger)
  .filter(x=>x?.personalDevelopment),masteryCache=new Map();
 return {expressions:rows.slice(-35).map(d=>{
  const {p:design}=originalDesign(s,d.id),r=d.personalDevelopment;
  if(!r)return {id:d.id,started:false,completed:false};
  let earned=null,reason=null;
  if(r.completed)try{earned=earnedPersonal(s,d.id);}catch(e){reason=e.message;}
  let mastery=null,masteryUnavailableReason=null;
  if(earned?.techniqueArchitecture)try{mastery=require('./authored-technique-mastery').read(s,earned,masteryCache);}catch(e){masteryUnavailableReason=e.message;}
  return {id:d.id,name:design.title,system:design.system,
   medium:design.medium,...(r.origin===VARIANT?{practicalAttempts:r.attempts.length,noProgressTrack:true}:{progress:r.progress||0,required:PERSONAL_REQUIRED}),
   completed:!!earned,characterBasis:r.identity?.character,
   milestone:r.identity?.milestone,
   trainedSpecialties:r.identity?.trainedSpecialties||[],
   strongestFacets:r.identity?.strongestFacets||[],
   personallyEarnedHistory:r.identity?.personallyEarnedHistory||[],
   usableAdapter:earned?.usableAdapter||null,
   signatureMode:earned?.signatureMode||null,
   ...(earned?.candidateVariation?{candidateVariation:earned.candidateVariation,...(earned.usableAdapter==='native-functional-composition'?{nativeFunctionalExecutionAvailable:true}:earned.usableAdapter==='body-organ-personal-aspect'?{physiologicalExecutionAvailable:true}:['soul-perception-personal-precision','rift-sense-personal-precision'].includes(earned.usableAdapter)?{sensoryExecutionAvailable:true}:{tacticalExecutionAvailable:true})}:{}),
   ...(earned?.classification?{classification:earned.classification,properties:earned.properties}:{}),
    ...(earned?.techniqueArchitecture?{techniqueArchitecture:{...earned.techniqueArchitecture,mastery},...(masteryUnavailableReason?{masteryUnavailableReason}:{})}:{}),
   aspectMode:earned?.aspectMode||null,
   ...(!earned&&r.completed?{reason}:{}),
   noFreeTransformation:true,noFreeNewSpell:true};
 }),source:'Existing creation.draft dossiers shaped by actual recorded personal anatomy, skill and lived work'};
}
function developPersonal(s,p={}){
 if(s.mechanicsVersion===2&&p?.id&&variantShape(originalDesign(s,p.id).p)&&
  (p.witnessIndex!==undefined||s.table.creationDesigns.records[p.id].personalDevelopment?.origin===VARIANT))return developVariant(s,p);
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>!['id','minutes','approach',...(s.mechanicsVersion===2?['gmContext']:[])].includes(k)))
  throw Error('Only an actual design, practice duration, personal method and source-backed GM context may be supplied');
 const {id,minutes=120,approach}=p;
 const {d,p:design}=originalDesign(s,id);
 C.int(minutes,'actual personal technique development minutes',15,480);
 if(typeof approach!=='string'||approach.trim().length<12||
    approach.length>500||/[\u0000-\u001f]/.test(approach))
  throw Error('Describe your actual experimental approach; declaring a rank or automatic form is not practice');
 if(s.battle||s.encounter)
  throw Error('An unresolved encounter cannot be skipped for an independent creative training period');
 if(!E.LOCATIONS[s.world.location]||
    s.table?.combatants?.player?.status&&
    s.table.combatants.player.status!=='ok')
  throw Error('A real safe scene and a conscious practitioner are required');
 const identity=personalIdentity(s,design.system),spec=PERSONAL_SOURCE[design.system];
 // Developing a personal strike means refining an EXISTING individually
 // mastered combat technique, not receiving a spell from Circle level.
 const combatVariation=['arcane','meridian'].includes(design.system)&&
  design.medium==='technique'&&design.function==='strike'&&
  design.magnitude===0&&design.range==='close'&&
  design.area==='single'&&design.duration==='instant';
 if(combatVariation){
  if(design.system==='arcane')
   require('./arcane-spark').attackProfile(s,'arcane_spark');
  else require('./meridian-qi-strike').attackProfile(s,'qi_strike');
 }
 const rec=d.personalDevelopment;
 if(rec&&(rec.completed||rec.origin!==PERSONAL_ORIGIN||
    rec.designId!==id||rec.proposalHash!==d.proposalHash||
    rec.identityHash!==hash(rec.identity)||
    rec.identity.sourceHash!==identity.sourceHash||
    !Array.isArray(rec.attempts)||
    !Number.isInteger(rec.progress)||rec.progress<0||
    rec.progress>=PERSONAL_REQUIRED))
  throw Error('Continue the same previously witnessed individual practice; never replace it with a favourable new design');
 const staminaSpent=Math.ceil(minutes/120);
 const energySpent=design.system==='soul'?1:
  ['arcane','meridian'].includes(design.system)?2:0;
 const pchar=s.player;
 if(!Number.isInteger(pchar.stamina)||pchar.stamina<staminaSpent||
    s.table?.combatants?.player&&
    s.table.combatants.player.stamina<staminaSpent)
  throw Error('Actual physical stamina is required for personal creative practice');
 const energy=spec.resource==='soul'?pchar.soul.reserve:
  spec.resource==='mana'?pchar.mana:spec.resource==='qi'?pchar.qi:pchar.stamina;
 if(!Number.isInteger(energy)||energy<energySpent)
  throw Error('An actual available discipline energy source is required');
 const start=s.world.minutes,rank=C.int(pchar.skills?.[spec.skill]?.rank??0,
  'earned personal practice skill',0,5),attribute=C.int(pchar.attributes?.[spec.attribute],
  'practised attribute',1,30);
 const budget=B.effectGrade(design.magnitude,{trivial:design.magnitude===0});
 const baseDC=15+Math.min(6,budget),
  gmEvidence=p.gmContext===undefined?null:
   require('./gm-contextual-dc').witness(s,p.gmContext),
  dc=gmEvidence?require('./situational-difficulty').derive(baseDC,gmEvidence.context).dc:baseDC;
 const check=C.check(s,{modifier:Math.floor((attribute-10)/2)+2*rank,
  dc,label:spec.name+' — '+design.title.slice(0,42)+' personal experiment'});
 pchar.stamina-=staminaSpent;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=pchar.stamina;
 if(design.system==='soul')pchar.soul.reserve-=energySpent;
 if(design.system==='arcane')pchar.mana-=energySpent;
 if(design.system==='meridian')pchar.qi-=energySpent;
 const record=rec||{origin:PERSONAL_ORIGIN,designId:id,
  proposalHash:d.proposalHash,identity,
  identityHash:hash(identity),progress:0,completed:false,attempts:[]};
 record.progress=Math.min(PERSONAL_REQUIRED,record.progress+check.progress);
 const originalCheck=structuredClone(s.log.at(-1));
 const entry={startedMinute:start,minutes,approach:approach.trim(),
  originalCheck,rollHash:hash(originalCheck),degree:check.degree,
  ...(gmEvidence?{contextualDifficulty:{baseDC,dc,evidence:gmEvidence}}:{}),
  earned:check.progress,staminaSpent,energySpent};
 record.attempts.push(entry);
 let completed=false;
 if(record.progress>=PERSONAL_REQUIRED){
  record.completed=true;record.completedMinute=start+minutes;
  record.attemptsHash=hash(record.attempts);completed=true;
 }
 d.personalDevelopment=record;
 E.advance(s,minutes);W.finalizeTime(s,start);H.sync(s,{source:'legacy'});
 C.event(s,'research',completed?
  'This practitioner has developed an individual expression of the recorded design, subject to its original physical and technique limits.':
  'An original experimental personal technique is refined from the practitioner’s actual abilities.',{
  origin:PERSONAL_ORIGIN,id,identityHash:record.identityHash,
  originalCheck:check,progress:record.progress,
  staminaSpent,energySpent,minutes,completed,
  noAutomaticTransformation:true,noInventedTechnique:true});
 const applied=completed?earnedPersonal(s,id):null;
 return {id,name:design.title,system:design.system,check,
  progress:record.progress,required:PERSONAL_REQUIRED,
  developed:completed,staminaSpent,energySpent,elapsedMinutes:minutes,
  characterBasis:record.identity,usableAdapter:applied?.usableAdapter||null,
  signatureMode:applied?.signatureMode||null,
  aspectMode:applied?.aspectMode||null,
  noFreeTransformation:true,noInventedPower:true,
  note:applied?.missingMechanism||'Develop the original design through real effort before a supported ability can be exercised'};
}
function personalForUse(s,id){
 const e=earnedPersonal(s,id);
 if(!['soul-perception-personal-precision','rift-sense-personal-precision'].includes(e.usableAdapter))
  throw Error('This individual form has no established runnable effect; it needs documented physiological or spell adaptation before activation');
 return e;
}
function usePersonal(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).some(k=>!['id','witnessIndex','minutes','radius'].includes(k))||typeof p.id!=='string')
  throw Error('Use only an already earned personal design ID; no chosen success, grade, secret target, energy or bonus');
 const e=earnedPersonal(s,p.id);
 if(e.usableAdapter==='native-functional-composition'){
  const w=s.log[p.witnessIndex],mark=w?.details?.personalFunctionalDesign;
  if(!Number.isSafeInteger(p.witnessIndex)||mark?.id!==e.id||mark?.sourceSeal!==e.candidateVariation.sourceSeal)throw Error('Actual current witnessed functional composition required');
  const {id,...args}=p;
  const operations={rift_fold:()=>require('./rift-fold-step').fold(s,args),rift_weave:()=>require('./rift-boundary-weaving').weave(s,args),
   soul_stabilize:()=>C.atomic(s,t=>require('./soul-ethical-applications').stabilize(t,args)),soul_pulse:()=>require('./soul-ethical-applications').pulse(s,args)};
  require('./functional-technique-composition').capacity(s,e.characterBasis.source,e.candidateVariation.law);
  return operations[e.properties.effect]();
 }
 if(Object.keys(p).length!==1)throw Error('Only the earned personal design ID is required for this expression');
 if(e.usableAdapter==='body-organ-personal-aspect')
  return require('./personal-aspect').activate(s,p.id,{combat:false});
 if(!['soul-perception-personal-precision','rift-sense-personal-precision'].includes(e.usableAdapter))
  throw Error('This individual form has no established runnable effect; it needs documented physiological or spell adaptation before activation');
 // Reuse the very same bounded Soul Perception action, original single die,
 // ecology, personal presence, and privacy protections. The optional style
 // is read-only source-verified before the real action consumes resources.
 const Senses=require('./first-stage-senses'),result=e.usableAdapter==='rift-sense-personal-precision'?Senses.senseRift(s,{},p.id):Senses.perceive(s,{},p.id);
 return {...result,expression:{id:e.id,name:e.name,
  sourceMilestone:e.characterBasis.milestone,
  personallyDeveloped:true,noExtraPowerCopied:true}};
}


// Source-verified combat variation for the EXISTING exchange resolver.
// The native learned technique remains the underlying action and the
// opponent still independently chooses its response before the one roll.
function revertPersonal(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).length)
  throw Error('Releasing an active aspect takes one real physical action; no chosen instant cooldown or free form reversion');
 return require('./personal-aspect').revert(s,{combat:false});
}
function combatPersonal(s,id,intent,nativeProfile){
 if(!['cast','technique'].includes(intent))
  throw Error('Only a genuinely learned Arcane Spark or Qi Strike can carry this personal combat expression');
 const e=earnedPersonal(s,id);
 const wanted=intent==='cast'?'arcane-spark-personal-variation':
  'meridian-qi-strike-personal-variation';
 const technique=intent==='cast'?'arcane_spark':'qi_strike';
 if(e.usableAdapter!==wanted||nativeProfile?.techniqueId!==technique)
  throw Error('The developed expression does not match this exact learned action');
 const resource=intent==='cast'?'mana':'qi',extra=intent==='cast'?1:2;
 const base=intent==='cast'?nativeProfile.manaCost:nativeProfile.qiCost;
 const p=s.player;
 if(!Number.isInteger(p[resource])||p[resource]<base+extra)
  throw Error('The personal expression needs the original learned technique cost plus additional real '+resource);
 if(!Number.isInteger(p.stamina)||p.stamina<1||
    s.table?.combatants?.player&&s.table.combatants.player.stamina<1)
  throw Error('The individual combat expression also consumes one real Stamina');
 const mode=e.signatureMode;
 if(!['precision','impact'].includes(mode))
  throw Error('No genuine character-derived precision or physical force was recorded');
 return {id:e.id,name:e.name,mode,
  sourceMilestone:e.characterBasis.milestone,
  sourceFacet:e.signatureBasis,
  resource,extraEnergy:extra,extraStamina:1,
  profile:{...nativeProfile,
   modifier:nativeProfile.modifier+(mode==='precision'?1:0),
   damage:nativeProfile.damage+(mode==='impact'?1:0),
   ...(intent==='cast'?{manaCost:base+extra}:{qiCost:base+extra})
  },
  noSecondRoll:true,noAutomaticEvolution:true,noFreeForm:true};
}

// Apply an earned variation only through the original tactical strike.
function tacticalVariationProof(s,d,intent,minute){
 const choice=d?.personalVariation;
 if(choice===undefined)return null;
 if(s.mechanicsVersion!==2||!['cast_spark','qi_strike','cast_ward'].includes(intent)||!choice||
  Object.keys(choice).sort().join('|')!=='actualModifiedDeliveryObservation|designId|sourceSeal'||
  !prose(choice.actualModifiedDeliveryObservation))
  throw Error('A witnessed exact personal strike variation is required');
 const e=earnedPersonal(s,choice.designId),v=e.candidateVariation,
  technique=intent==='cast_ward'?'arcane_ward':intent==='cast_spark'?'arcane_spark':'qi_strike';
 if(!v||!v.executionAvailable||v.sourceSeal!==choice.sourceSeal||
  e.characterBasis.source.techniqueId!==technique||d.verifiedTechniqueId!==technique||
  !safeInt(v.learnedAtMinute,0,minute))
  throw Error('The earned personal variation must match the original learned strike and precede this encounter');
 return {id:e.id,name:e.name,mode:v.law.mode,sourceSeal:v.sourceSeal,learnedSeal:v.learnedSeal,
  learnedAtMinute:v.learnedAtMinute,techniqueId:technique,...(e.characterBasis.source.developmentBasis?{developmentBasis:e.characterBasis.source.developmentBasis}:{}),extraEnergy:v.law.extraEnergy,extraStamina:v.law.extraStamina??1,
  modifierDelta:v.law.modifierDelta,damageDelta:v.law.damageDelta,...(v.law.formula?{formula:v.law.formula}:{}),...(v.law.properties?{properties:v.law.properties,classification:v.law.classification}:{}),...(v.law.wardDurationMicroseconds?{wardDurationMicroseconds:v.law.wardDurationMicroseconds}:{}),noExtraActionOrRoll:true};
}
function tacticalVariation(s,d,intent,native,body){
 const proof=tacticalVariationProof(s,d,intent,s.battle.tacticalOpening.source.started);
 if(!proof)return null;
 const spark=intent==='cast_spark',resource=spark?'mana':'qi',cost=spark?native.manaCost:native.qiCost;
 if(proof.mode==='composed'){const e=earnedPersonal(s,proof.id);assertCompositionCapacity(s,e.characterBasis.source,e.candidateVariation.law);}
 if(native.techniqueId!==proof.techniqueId||(!(spark&&d.hollowCrown!==undefined)&&!safeInt(s.player[resource],cost+proof.extraEnergy,1000000000))||
  !safeInt(body.stamina,1+proof.extraStamina,1000000000)||s.player.stamina!==body.stamina)
  throw Error('Actual original technique and extra personal variation energy and Stamina required');
 return {proof,profile:{...native,modifier:native.modifier+proof.modifierDelta,damage:native.damage+proof.damageDelta,
  ...(spark?{manaCost:cost+proof.extraEnergy,...(proof.formula?{castingDC:proof.formula.castingDC}:{})}:{qiCost:cost+proof.extraEnergy})}};
}
// Same learned composition proof, distinct existing protective effect owner.
function wardVariation(s,d){
 const proof=tacticalVariationProof(s,d,'cast_ward',s.battle.tacticalOpening.source.started);
 if(!proof)return null;
 const e=earnedPersonal(s,proof.id);
 assertCompositionCapacity(s,e.characterBasis.source,e.candidateVariation.law);
 const base=proof.developmentBasis==='formed-architecture'?require('./technique-architecture').carrier(s,'arcane_ward',proof):require('./self-taught-basic-techniques').directKnowledgeProfile(s,'arcane_ward');
 if(!proof.wardDurationMicroseconds||(d.hollowCrown===undefined&&!safeInt(s.player.mana,proof.formula.mana,1000000000)))
  throw Error('Actual composed protective field and sufficient Mana required');
 return {proof,profile:{...base,manaCost:proof.formula.mana,castingDC:proof.formula.castingDC}};
}
function verifyArchivedVariation(s,row,minute){
 const r=row.source,d=r.witness.details,proof=tacticalVariationProof(s,d,r.intent,minute),t=r.result?.learnedTechnique,
  saved=t?.personalVariation;
 if(!proof){if(saved!==undefined)throw Error('Archived personal variation has no witnessed original source');return null;}
 if(r.intent==='cast_ward'){
  const check=r.result.playerAction?.check,w=r.result.wardEvent,cost=check?.degree==='setback'?Math.floor(proof.formula.mana/2):proof.formula.mana;
  if(!eq(saved,proof)||!check||t.techniqueId!=='arcane_ward'||t.actualResource!=='mana'||t.resourceSpent!==cost||w?.resourceSpent!==cost||w.cast!==check.success||w.durationMicroseconds!==proof.wardDurationMicroseconds||r.result.playerCost!==0)
   throw Error('Archived composed protective field cost or duration differs');
  return proof;
 }
 const spark=r.intent==='cast_spark',maximum=(spark?2:3)+proof.extraEnergy,
  cost=spark&&t?.fizzle==='setback'?Math.floor(maximum/2):maximum;
 if(!eq(saved,proof)||t.techniqueId!==proof.techniqueId||t.actualResource!==(spark?'mana':'qi')||
  t.resourceSpent!==cost||t.originalAuthoredDamage!==(spark?6:8)+proof.damageDelta||
  r.result.playerCost!==1+proof.extraStamina||!r.result.playerAction?.originalAttack||
  proof.formula&&r.result.playerAction.originalAttack.castingDC!==undefined&&r.result.playerAction.originalAttack.castingDC!==proof.formula.castingDC)
  throw Error('Archived personal variation expenditure or original strike effect differs');
 return proof;
}

module.exports={ORIGIN,PERSONAL_ORIGIN,VARIANT,VARIANT_WITNESS,verifyFundedVariant,variantLaw,arcaneCompositionFits,arcaneCompositionOptions,tacticalVariation,tacticalVariationProof,wardVariation,verifyArchivedVariation,FUNCTIONS,SYSTEMS,input,analysis,evaluate,draft,status,
 personalStatus,developPersonal,earnedPersonal,personalForUse,usePersonal,revertPersonal,combatPersonal,
 _debug:{hash,attained,arcaneBudget,sealedResearch}};
