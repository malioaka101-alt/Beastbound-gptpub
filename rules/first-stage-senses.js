'use strict';
// Real first-stage Soul Perception and Rift Sense, NOT mindreading,
// soul extraction, private NPC secrets, teleportation or supernatural rank.
// Canon: Unified Master Prompt §§19, 22, 25 and 45.
// Both are bounded, costly, source-witnessed actions after earned rites.
const Crypto=require('node:crypto');
const RiftAnchors=require('./rift-anchors');
const RiftLaw=require('./rift-shared-original-exterior-sense');
const SoulThreads=require('./soul-threading');
const Creation=require('./creation-design');
const E=require('../engine.js'),Core=require('./core'),W=require('./world'),
 Build=require('./build'),U=require('./unified'),
 Realm=require('../world/simulation'),Atlas=require('../world/atlas'),
 Presence=require('../world/person-presence');
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const SOUL_COST=2,RIFT_STAMINA=RiftLaw.STAMINA_COST,
 SOUL_MINUTES=6,RIFT_MINUTES=RiftLaw.READ_MINUTES;
const SOUL='phase1',RIFT='sense';
// The existing bounded own-Soul Perception check, shared with independent
// Phase III own-pattern diagnosis. It cannot itself diagnose someone else,
// repair strain, read a mind or confer a Soul art.
function ownSoulPerceptionSpec(wis,rank,verifiedThread,phenotype=null){
 return {dc:12,modifier:Math.floor((wis-10)/2)+2*rank+
  (verifiedThread?2:0)+require('./congenital-phenotype').soulSensitivity(phenotype,null,'self'),reserveCost:SOUL_COST,minutes:SOUL_MINUTES};
}
// The same bounded personal sensory composition for either author.
function soulPrecisionComposition(p){
 if(!p||Object.keys(p).sort().join('|')!=='precision|scope'||typeof p.precision!=='boolean'||!['self','present'].includes(p.scope)||(!p.precision&&p.scope==='present'))
  throw Error('Actual bounded Soul sensory composition required');
 const extra=Number(p.precision);
 return {properties:{scope:p.scope,precision:p.precision},baseDC:15+Build.effectGrade(0,{trivial:true}),extraEnergy:extra,extraStamina:extra,modifierDelta:extra};
}
function noParams(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Earned perception abilities accept no chosen target, sensed answer, DC, range, cost, hidden truth or free roll');
}
function stageProof(s,system,target){
 const state=system==='soul'?s.player.soul:s.player.rift,
  stage=system==='soul'?state?.phase:state?.step;
 if(!Number.isInteger(stage)||stage<1)
  throw Error('The practitioner must actually earn the first '+system+' discipline breakthrough before using its perception');
 const hist=s.table?.disciplineTraining?.[system]?.history;
 if(!Array.isArray(hist)||!hist.some(x=>
  x.target===target&&x.quality&&typeof x.change==='string'&&
  (system==='soul'?x.change.startsWith('Phase I Soul Perception'):
   x.change.startsWith('Step I Rift Sense'))))
  throw Error('The learned '+system+' phase needs its actual earlier earned breakthrough record');
 return state;
}
function scene(s){
 if(!E.LOCATIONS[s.world?.location])throw Error('A real current local scene is required');
 if(s.battle)throw Error('A concentration exercise cannot bypass combat turns');
 const c=s.table?.combatants?.player;
 if(c&&c.status!=='ok')throw Error('An incapacitated practitioner cannot attempt unprotected spiritual sensing');
 if(s.encounter?.threat===true)
  throw Error('An immediately threatening animal needs a safe encounter decision, not a free meditation');
}
function livingBeast(s,range){
 const id=s.encounter?.beastId,b=s.beasts?.[id],loc=E.LOCATIONS[s.world.location];
 if(!id||!b||!E.SPECIES[b.species]||b.away===true||
  !Number.isInteger(s.encounter?.distanceMetres)||
  s.encounter.distanceMetres<1||s.encounter.distanceMetres>range||
  b.location&&b.location!==s.world.location||
  !Array.isArray(loc.spawns)||!loc.spawns.includes(b.species)||
  b.habitatExposure?.[s.world.location]!==1)return null;
 const witness=(s.log||[]).find(x=>x.type==='encounter'&&
  x.details?.origin==='engine-local-wildlife-encounter'&&
  x.details?.beastId===id&&x.details?.species===b.species&&
  x.details?.location===s.world.location&&
  x.details?.distanceMetres===s.encounter.distanceMetres&&
  x.text==='You find a wild '+E.SPECIES[b.species].name+
   ' near '+loc.name+'. It appears '+x.details?.mood+
   '. It has not agreed to approach or partner with you.');
 if(!witness)return null;
 return {id,encounterHash:digest(witness)};
}
// Recent direct conversation establishes close in-person physical proximity.
// A public employment listing, a known name or a distant shift never does.
// We additionally require that the independently scheduled person is still
// present, with the original in-world conversation and its event hash.
// This is NOT a search for hidden people, intentions, soul quality or minds.
function personallyWitnessedNearbyPerson(s,range){
 if(range<10||!Number.isInteger(s.world?.minutes))return null;
 const loc=s.world.location,now=s.world.minutes,day=Math.floor(now/1440),
  minute=now%1440;
 if(minute<8*60||minute>=18*60)return null;
 const w=Realm.peek(s),conversations=[
  ...(s.table?.npcConversations?.records||[]).map(x=>({
   ...x,
   // Actual followup speech is still a recently witnessed local person;
   // an unanswered question reveals no private identity or soul attribute.
   origin:x.origin==='witnessed-npc-source-grounded-question'?
    'source-verified-npc-followup':'engine-local-npc-conversation',
   canonical:true})),
  ...(s.table?.emergentConversations?.records||[]).map(x=>({
   ...x,origin:'emergent-person-local-conversation',canonical:false}))
 ];
 for(let i=conversations.length-1;i>=0;i--){
  const r=conversations[i];
  if(r.location!==loc||typeof r.npcId!=='string'||
     typeof r.eventHash!=='string'||r.eventHash.length!==64)
   continue;
  const witness=s.log?.find(x=>digest(x)===r.eventHash);
  if(!witness||witness.type!=='story'||
     witness.details?.origin!==r.origin||
     witness.details?.npcId!==r.npcId||
     witness.details?.location!==loc)
   continue;
  const originalMinute=r.canonical?r.worldMinute:
   (Number.isInteger(witness.day)&&witness.day>=1&&
    typeof witness.time==='string'&&
    /^Day [0-9]+, [0-2][0-9]:[0-5][0-9]$/.test(witness.time)?
    (witness.day-1)*1440+
     Number(witness.time.slice(-5,-3))*60+
     Number(witness.time.slice(-2)):null);
  if(!Number.isInteger(originalMinute)||
     originalMinute>now||now-originalMinute>10||
     Math.floor(originalMinute/1440)!==day)
   continue;
  const present=Presence.resolve(w,r.npcId,loc,day);
  if(!present||present.actorId!==(
     r.npcId.startsWith('emergent:')?r.npcId:'npc:'+r.npcId)||
    (r.canonical&&(
      present.source!=='engine-local-npc'||
      !Object.hasOwn(E.NPCS,r.npcId)||
      E.NPCS[r.npcId].name!==r.name||
      witness.details?.npcName!==r.name))||
    (!r.canonical&&(
      present.source!=='independently-generated-lived-person'||
      witness.details?.personId!==r.npcId.slice('emergent:'.length)||
      witness.details?.name!==r.name||
      witness.details?.presence?.hash!==present.presence?.hash||
      r.sourceHash!==w.emergentPeople?.people?.[
       r.npcId.slice('emergent:'.length)]?.originHash)))
   continue;
  // The player knows a conversation happened. The spell senses an actual
  // living presence, not a target they selected or a private person attribute.
  return {witnessHash:r.eventHash,actorId:r.npcId,witness:structuredClone(witness)};
 }
 return null;
}
// The original nearby witness establishes an actual living source; it
// does not disclose that person's inherited anatomy to the player. Keep
// the immutable identity/source in the private original reading evidence.
function quietReading(s,beast,person){
 const P=require('./congenital-phenotype'),observer=P.playerProfile(s),
  emitter=!beast&&person?P.actorProfile(s,person.actorId):null,
  scope=beast?'ordinary-nearby':person?'nearby':'self';
 return {modifier:P.soulSensitivity(observer,emitter,scope),
  ...(person&&!beast?{personWitness:person.witness}:{} )};
}
function verifyQuietReading(s,x){
 const proof=x.evidence?.quietReading,w=proof?.personWitness;
 if(!proof)return null;
 if(x.nearbyPersonWitnessHash&&!x.nearbyBeastId){
  const d=w?.details,start=x.evidence.start,originalMinute=Number.isInteger(w?.day)&&typeof w.time==='string'&&/^Day [0-9]+, [0-2][0-9]:[0-5][0-9]$/.test(w.time)?(w.day-1)*1440+Number(w.time.slice(-5,-3))*60+Number(w.time.slice(-2)):null;
  if(!Number.isInteger(originalMinute)||originalMinute>start||start-originalMinute>10||Math.floor(originalMinute/1440)!==Math.floor(start/1440)||!w||digest(w)!==x.nearbyPersonWitnessHash||w.type!=='story'||d?.location!==x.location||
   !['source-verified-npc-followup','engine-local-npc-conversation','emergent-person-local-conversation'].includes(d.origin)||
   typeof d.npcId!=='string')return null;
  return quietReading(s,null,{actorId:d.npcId,witness:w});
 }
 if(w!==undefined||x.nearbyBeastId&&x.nearbyPersonWitnessHash)return null;
 return quietReading(s,x.nearbyBeastId,null);
}
function soulStatus(s,p={}){
 noParams(p);
 const soul=s.player.soul,h=s.table?.disciplineTraining?.soul?.history||[];
 const earned=soul?.phase>=1&&h.some(x=>
  x.target==='phase1'&&x.change?.startsWith('Phase I Soul Perception'));
 return {earned:!!earned,phase:soul?.phase||0,
  reserve:earned?soul.reserve:null,maxReserve:earned?soul.maxReserve:null,
  perceptionRangeMetres:earned?soul.perceptionRange:null,
  uses:(s.table?.perceptionPractice?.soulAttempts||[]).filter(x=>s.mechanicsVersion!==2||x.perceptionProtocol===undefined||verifySoulReading(s,x)).length,
  ...(s.mechanicsVersion===2?{verifiedApplications:(s.table?.perceptionPractice?.soulAttempts||[]).filter(x=>verifySoulReading(s,x)).map(x=>({completedMinute:x.worldMinute,success:x.success,nearbyLifeSign:x.success&&!!(x.nearbyBeastId||x.nearbyPersonWitnessHash),threadSupport:x.verifiedThreadConcentrationBonus===2}))}:{}),
  threadVerified:(()=>{try{return SoulThreads.earned(s).phase===2;}catch{return false;}})(),
  description:'Phase I senses only limited self-structure and witnessed nearby living signatures. It is not mindreading, beast taming, remote location detection or a licence to extract a soul.'};
}
function perceive(s,p={},personalId){
 noParams(p);
 const personal=personalId===undefined?null:Creation.personalForUse(s,personalId);
 if(personal&&personal.usableAdapter!=='soul-perception-personal-precision')throw Error('Actual learned Soul sensory expression required');
 const soul=stageProof(s,'soul',SOUL);scene(s);
 const candidate=s.mechanicsVersion===2,structure=candidate?require('./soul-early-capability').permanent(s):null;
 const range=Core.int(soul.perceptionRange,'earned range in metres',10,5000),
  max=Core.int(soul.maxReserve,'earned Soul reserve limit',1,10000),
  available=Core.int(soul.reserve,'actual Soul reserve',0,max);
 const composition=personal?.candidateVariation?.law?.properties??null,
  precision=personal?(composition?Number(composition.precision):1):0,
  totalCost=SOUL_COST+precision;
 if(available<totalCost)throw Error('Not enough actual Soul reserve for the chosen Soul Perception expression; meaningful rest is needed');
 if(precision&&(!Number.isInteger(s.player.stamina)||s.player.stamina<1||
    s.table?.combatants?.player&&s.table.combatants.player.stamina<1))
  throw Error('Personal Soul Perception precision additionally requires real Stamina');
 // An unmeasured or distant animal cannot be invented inside the actual
 // Soul Perception range. The practitioner can still sense their own pattern.
 const beast=composition?.scope==='self'?null:livingBeast(s,range),
  prospective=candidate&&require('./congenital-origins').supportsCatalogue(s.campaign?.constitutionCatalogueVersion,10),
  // A single local reading tests one external source; a strong beast
  // signature must not automatically reveal a different faint person.
  person=composition?.scope==='self'||prospective&&beast?null:personallyWitnessedNearbyPerson(s,range);
 const attr=Core.int(s.player.attributes.wis,'recorded Wisdom',1,30),
  rank=Core.int(s.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5);
 const verifiedThreads=(()=>{
  if(soul.phase<2)return false;
  try{return SoulThreads.earned(s).phase===2;}catch{return false;}
 })();
 const threadBonus=verifiedThreads?2:0;
 const start=s.world.minutes,location=s.world.location,
  own=ownSoulPerceptionSpec(attr,rank,verifiedThreads),
  dc=beast||person?14:own.dc,
  quiet=prospective?quietReading(s,beast,person):null,
  modifier=own.modifier+precision+(quiet?.modifier??0);
 Core.event(s,'world','The practitioner concentrates on their own established spiritual pattern'+
  (beast?' while a genuinely encountered animal is nearby.':
   person?' while a recently spoken-to person remains present.':'.'),{
  origin:'earned-bounded-soul-perception',site:location,
  stage:soul.phase,rangeMetres:range,cost:totalCost,minutes:SOUL_MINUTES,
  ...(personal?{personalDesignId:personal.id,personalStyleSource:personal.characterBasis.sourceHash,...(composition?{personalComposition:composition,personalCompositionSeal:personal.candidateVariation.sourceSeal}:{})}:{}),
  nearbyBeastId:beast?.id||null,encounterHash:beast?.encounterHash||null,
  recentlySpokenPersonWitnessHash:person?.witnessHash||null,
  cannotReadThoughts:true,noSoulExtraction:true,noHiddenGrade:true
 });
 const witnessIndex=s.log.length-1,witness=structuredClone(s.log[witnessIndex]),witnessHash=digest(witness);
 const check=Core.check(s,{modifier,dc,label:'Earned Soul Perception: present living resonance',risky:false});
 const rollIndex=s.log.length-1,rollEvent=structuredClone(s.log[rollIndex]),rollHash=digest(rollEvent);
 soul.reserve-=totalCost;
 if(precision){
  s.player.stamina-=1;
  if(s.table?.combatants?.player)
   s.table.combatants.player.stamina=s.player.stamina;
 }
 const old=s.world.minutes;
 E.advance(s,SOUL_MINUTES);W.finalizeTime(s,old);U.sync(s,{source:'legacy'});
 const success=check.success;
 const report={origin:'earned-bounded-soul-perception',
  attemptDay:E.day(s),worldMinute:s.world.minutes,location,
  phase:soul.phase,cost:totalCost,rangeMetres:range,
  ...(personal?{personalDesignId:personal.id,personalStyleSource:personal.characterBasis.sourceHash,...(composition?{personalComposition:composition,personalCompositionSeal:personal.candidateVariation.sourceSeal}:{})}:{}),
  verifiedThreadConcentrationBonus:threadBonus,
  success,degree:check.degree,nearbyBeastId:beast?.id||null,
  encounterHash:beast?.encounterHash||null,
  nearbyPersonWitnessHash:person?.witnessHash||null,witnessIndex,witnessHash,
  rollIndex,rollHash,used:false,...(candidate?{perceptionProtocol:quiet?2:1,evidence:{...(quiet?{quietReading:quiet}:{}),start,attribute:attr,rank,check,witness,rollEvent,reserveBefore:available,reserveAfter:available-totalCost,rootSeal:s.table.powerPhysiology.soul.candidateRites[0].seal,threadSeal:verifiedThreads?SoulThreads.nativePrefix(s)?.seal:null,structureSeal:structure.sourceSeal??s.table.powerPhysiology.soul.candidateRites[0].seal}}:{})};
 s.table||={};s.table.perceptionPractice||={soulAttempts:[],riftAttempts:[]};
 s.table.perceptionPractice.soulAttempts.push(report);
 if(s.mechanicsVersion!==2)s.table.perceptionPractice.soulAttempts=s.table.perceptionPractice.soulAttempts.slice(-50);
 if(success&&beast){
  s.table.perceptionPractice.soulFocus||={};
  s.table.perceptionPractice.soulFocus[beast.id]={
   ...report,beastId:beast.id,
   note:'One bounded noninvasive observation focus, not a new species or inferred mind'};
 }
 const sensedBeast=success&&!!beast,sensedPerson=success&&!!person,
  message=!success?'The spiritual impressions remain indistinct; no reliable nearby signature is identified.':
   sensedBeast||sensedPerson?
    'You briefly distinguish your own living pattern from another genuinely witnessed, nearby life-sign. No identity, species, grade, thoughts or intentions are revealed.':
    'You become briefly aware of your own stable spiritual pattern. No other life-sign is mechanically established at close range.';
 Core.event(s,'progress',message,{origin:'bounded-soul-perception-result',
  succeeded:success,focusedAlreadyEncounteredBeast:sensedBeast,
  nearbyRecentConversant:sensedPerson,
  sourceWitnessHash:witnessHash,checkEventHash:rollHash});
 return {performed:true,discipline:'soul',phase:soul.phase,
  success,check,remainingReserve:soul.reserve,energySpent:totalCost,
  personalExpressionBonus:precision,
  personalExtraStaminaSpent:precision,...(composition?{personalComposition:composition}:{}),
  threadConcentrationBonus:threadBonus,
  minutes:SOUL_MINUTES,rangeMetres:range,ownSoulAwareness:success,
  nearbyLifeSign:sensedBeast||sensedPerson,
  recentConversantSignature:sensedPerson,noNamesRead:true,noBeastMindRead:true,
  noUnseenCreaturesInvented:true,noAutomaticPartnership:true,
  message};
}
// Verify the actual prior non-invasive sensory action against its original
// completed structure, not today's reserve or a claimed displayed phase.
function verifySoulReading(s,x){
 try{
  const e=x?.evidence,root=require('./soul-early-capability').earlyProofs(s).rows[0];
  if(![1,2].includes(x?.perceptionProtocol)||!root||!e||e.rootSeal!==root.seal||x.origin!=='earned-bounded-soul-perception'||
   !Number.isSafeInteger(e.start)||e.start<root.source.started+180||x.worldMinute!==e.start+SOUL_MINUTES||x.worldMinute>s.world.minutes||
   !Number.isInteger(x.phase)||x.phase<1||x.phase>s.player.soul.phase||!Number.isInteger(x.rangeMetres)||x.rangeMetres<10||
   !Number.isInteger(e.reserveBefore)||e.reserveBefore<x.cost||e.reserveAfter!==e.reserveBefore-x.cost||
   ![SOUL_COST,SOUL_COST+1].includes(x.cost)||!Number.isInteger(e.attribute)||e.attribute<1||e.attribute>30||!Number.isInteger(e.rank)||e.rank<0||e.rank>5||
   e.witness?.type!=='world'||digest(e.witness)!==x.witnessHash||e.rollEvent?.type!=='roll'||digest(e.rollEvent)!==x.rollHash||
   digest(e.rollEvent.details)!==digest(e.check)||!Number.isInteger(e.check?.roll)||e.check.roll<1||e.check.roll>20||digest(e.check.dice)!==digest([e.check.roll]))return false;
  const d=e.witness.details;
  let precision=x.personalDesignId?1:0;
  if(x.personalComposition!==undefined){
   const form=Creation.personalForUse(s,x.personalDesignId),v=form.candidateVariation;
   if(!v||v.learnedAtMinute>e.start||v.sourceSeal!==x.personalCompositionSeal||form.characterBasis.sourceHash!==x.personalStyleSource||digest(v.law.properties)!==digest(x.personalComposition)||digest(d.personalComposition)!==digest(x.personalComposition)||d.personalCompositionSeal!==x.personalCompositionSeal||x.personalComposition.scope==='self'&&(x.nearbyBeastId||x.nearbyPersonWitnessHash))return false;
   precision=Number(x.personalComposition.precision);
  }else if(d.personalComposition!==undefined||x.personalCompositionSeal!==undefined||d.personalCompositionSeal!==undefined)return false;
  if(d?.origin!==x.origin||d.site!==x.location||d.stage!==x.phase||d.rangeMetres!==x.rangeMetres||d.cost!==x.cost||d.minutes!==SOUL_MINUTES||
   d.nearbyBeastId!==x.nearbyBeastId||d.encounterHash!==x.encounterHash||d.recentlySpokenPersonWitnessHash!==x.nearbyPersonWitnessHash||
   d.cannotReadThoughts!==true||d.noSoulExtraction!==true||d.noHiddenGrade!==true||
   d.personalDesignId!==x.personalDesignId||d.personalStyleSource!==x.personalStyleSource||x.cost!==SOUL_COST+precision)return false;
  const thread=x.phase>=2?SoulThreads.nativePrefix(s):null;
  if(x.phase>=2&&(!thread||thread.completedMinute>e.start)||e.threadSeal!==(thread?.seal??null)||x.verifiedThreadConcentrationBonus!==(thread?2:0))return false;
  const row=x.phase===3?s.table.soulArchitecture?.lattice?.transitions?.find(r=>r.source.formed):x.phase>=4?s.table.soulArchitecture?.higher?.records?.[x.phase]?.transition:null;
  if(x.phase>=3&&(!row||row.source.minute+row.source.minutes>e.start))return false;
  if(e.structureSeal!==(row?.seal??thread?.seal??root.seal))return false;
  const prospective=require('./congenital-origins').supportsCatalogue(s.campaign?.constitutionCatalogueVersion,10),quiet=prospective?verifyQuietReading(s,x):null;
  if(prospective?(x.perceptionProtocol!==2||!quiet||digest(quiet)!==digest(e.quietReading)):(x.perceptionProtocol!==1||e.quietReading!==undefined))return false;
  const expected=Core.resolvedCheck(e.check.roll,Math.floor((e.attribute-10)/2)+2*e.rank+x.verifiedThreadConcentrationBonus+precision+(quiet?.modifier??0),x.nearbyBeastId||x.nearbyPersonWitnessHash?14:12,false);
  return Object.keys(expected).every(k=>e.check[k]===expected[k])&&x.success===expected.success&&x.degree===expected.degree;
 }catch{return false;}
}
function focusBonus(s,id){
 const f=s.table?.perceptionPractice?.soulFocus?.[id];
 if(!f||f.used||!f.success||f.beastId!==id||
  f.nearbyBeastId!==id||f.location!==s.world.location||
  s.encounter?.beastId!==id||!Number.isInteger(f.worldMinute)||
  s.world.minutes<f.worldMinute||s.world.minutes-f.worldMinute>60)return 0;
 if(s.mechanicsVersion===2&&f.perceptionProtocol!==undefined&&!verifySoulReading(s,f))return 0;
 const active=livingBeast(s,f.rangeMetres);
 if(!active||active.encounterHash!==f.encounterHash)return 0;
 // The player journal is a rolling 90-event window. A real event can shift
 // indices during the same six-minute action, so match its original digest
 // rather than trusting a stale array offset.
 const w=s.log?.find(x=>digest(x)===f.witnessHash),
  r=s.log?.find(x=>digest(x)===f.rollHash);
 if(w?.type!=='world'||digest(w)!==f.witnessHash||
  w.details?.origin!=='earned-bounded-soul-perception'||
  w.details?.nearbyBeastId!==id||w.details?.encounterHash!==f.encounterHash||
  w.details?.cost!==f.cost||!([SOUL_COST,SOUL_COST+1].includes(f.cost))||
  (f.cost!==SOUL_COST&&(()=>{
   try{return Creation.personalForUse(s,f.personalDesignId).characterBasis.sourceHash!==f.personalStyleSource;}
   catch{return true;}
  })())||w.details?.rangeMetres!==f.rangeMetres||
  r?.type!=='roll'||digest(r)!==f.rollHash||
  r.details?.success!==true||r.details?.degree!==f.degree)return 0;
 return 1;
}
function useFocus(s,id){
 if(!focusBonus(s,id))return false;
 s.table.perceptionPractice.soulFocus[id].used=true;
 return true;
}
function riftStatus(s,p={}){
 noParams(p);
 const rift=s.player.rift,h=s.table?.disciplineTraining?.rift?.history||[];
 const earned=rift?.step>=1&&h.some(x=>
  x.target==='sense'&&x.change?.startsWith('Step I Rift Sense'));
 const scans=(s.table?.perceptionPractice?.riftAttempts||[]).filter(x=>s.mechanicsVersion!==2||x.readingProtocol===undefined||verifyRiftReading(s,x));
 return {earned:!!earned,step:rift?.step||0,
  knownReadings:scans.filter(x=>x.success).slice(-8).map(x=>({
   location:x.location,day:x.day,observation:x.publicObservation,
   source:'personally witnessed local boundary-pressure sense'})),
  note:'Rift Sense can interpret a locally measured boundary field. It grants no portal access, hidden vault map, travel step or protected-site permit.'};
}
function verifyRiftReading(s,x,prior){
 try{
  const e=x?.evidence;
  let extra=0;
  if(x?.personalDesignId!==undefined){const form=Creation.personalForUse(s,x.personalDesignId),v=form.candidateVariation;
   if(form.usableAdapter!=='rift-sense-personal-precision'||!v||v.learnedAtMinute>e.start||x.personalCompositionSeal!==v.sourceSeal||digest(x.personalComposition)!==digest(v.law.properties)||e.witness?.details?.personalDesignId!==x.personalDesignId||e.witness.details.personalCompositionSeal!==v.sourceSeal||digest(e.witness.details.personalComposition)!==digest(x.personalComposition))return false;
   extra=v.law.extraStamina;
  }else if(x?.personalComposition!==undefined||x?.personalCompositionSeal!==undefined||e?.witness?.details?.personalDesignId!==undefined)return false;
  if(x?.readingProtocol!==1||!e||x.origin!=='earned-rift-sense-exterior'||x.location!=='ruins'||x.siteId!==RiftLaw.SITE_ID||
   !Number.isSafeInteger(e.start)||x.worldMinute!==e.start+RIFT_MINUTES||x.worldMinute>s.world.minutes||
   e.snapshot.worldSeed!==Realm.peek(s).worldSeed||e.snapshot.day!==Math.floor(e.start/1440)||
   RiftLaw.digest(e.snapshot)!==x.sourceSnapshotHash||x.staminaSpent!==RIFT_STAMINA+extra||x.minutes!==RIFT_MINUTES||
   !Number.isInteger(e.attribute)||e.attribute<1||e.attribute>30||!Number.isInteger(e.rank)||e.rank<0||e.rank>5||
   e.witness?.type!=='world'||digest(e.witness)!==x.witnessHash||e.witness.details?.boundarySampleHash!==x.sourceSnapshotHash||
   e.witness.details?.actualDC!==RiftLaw.dc(e.snapshot)||e.rollEvent?.type!=='roll'||digest(e.rollEvent)!==x.rollHash||
   digest(e.rollEvent.details)!==digest(e.check)||!Number.isInteger(e.check?.roll)||e.check.roll<1||e.check.roll>20||
   digest(e.check.dice)!==digest([e.check.roll])||![0,2].includes(x.orientationBonus))return false;
  if(x.orientationBonus===2?!RiftAnchors.orientationEvidence(s,e.orientation,e.start,x.sourceSnapshotHash):e.orientation!==null)return false;
  const expected=Core.resolvedCheck(e.check.roll,Math.floor((e.attribute-10)/2)+2*e.rank+x.orientationBonus+extra+
   require('./congenital-phenotype').boundaryControl(require('./congenital-phenotype').playerProfile(s),'sense',e.snapshot),RiftLaw.dc(e.snapshot),false);
  if(!Object.keys(expected).every(k=>e.check[k]===expected[k])||x.success!==expected.success||x.degree!==expected.degree||x.publicObservation!==RiftLaw.observation(e.snapshot,expected.success))return false;
  if(e.comparisonRequest===undefined)return e.comparison===undefined&&x.comparisonObservation===undefined;
  const plan=RiftLaw.comparisonPlan(prior??riftReadingRows(s,e.start),e.start,e.snapshot,e.comparisonRequest,x.orientationBonus===2?digest(e.orientation):null);
  return !!plan&&digest(plan)===digest(e.comparison)&&x.comparisonObservation===RiftLaw.comparisonObservation(plan,expected);
 }catch{return false;}
}
function riftReadingRows(s,limit=s.world.minutes){
 const rows=[];
 for(const x of s.table?.perceptionPractice?.riftAttempts||[]){
  if(x.worldMinute>limit||!verifyRiftReading(s,x,rows))continue;
  rows.push({seal:digest(x),minute:x.evidence.start,end:x.worldMinute,at:x.worldMinute,pressure:RiftLaw.risk(x.evidence.snapshot),phase:x.evidence.snapshot.phase,check:x.evidence.check,
   supportSeal:x.orientationBonus===2?digest(x.evidence.orientation):null,comparison:x.evidence.comparison});
 }
 return rows;
}
function riftMastery(s){
 if(s.mechanicsVersion!==2||!(s.player?.rift?.step>=1))return [];
 require('./rift-early-capability').permanent(s);
 return RiftLaw.readingMastery(riftReadingRows(s),s.world.minutes);
}
function senseRift(s,p={},personalId){
 const personal=personalId===undefined?null:Creation.personalForUse(s,personalId);
 if(personal&&personal.usableAdapter!=='rift-sense-personal-precision')throw Error('Actual learned Rift sensory expression required');
 const v=personal?.candidateVariation,extra=v?.law.extraStamina??0,cost=RIFT_STAMINA+extra,source=personal?{personalDesignId:personal.id,personalCompositionSeal:v.sourceSeal,personalComposition:v.law.properties}:{};
 if(s.mechanicsVersion!==2||p?.comparison===undefined)noParams(p);
 else if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>k!=='comparison'))throw Error('Only an individual local comparative reading is supported');
 const rift=stageProof(s,'rift',RIFT);scene(s);
 if(s.mechanicsVersion===2){if(s.world.planeId&&s.world.planeId!=='mortal')throw Error('Actual mortal-plane Riftglass presence is required');require('./rift-early-capability').permanent(s);}
 if(rift.sense?.notTeleportation!==true||
  rift.sense?.requires!=='Nearby anomaly or measured weak boundary')
  throw Error('Rift Sense lacks its original non-teleporting earned structural restriction');
 const location=s.world.location;
 if(location!=='ruins'||Atlas.LOCATION_REGION[location]!=='riftglass')
  throw Error('No established immediately measurable Riftglass exterior boundary exists at this location');
 if(s.encounter)throw Error('Resolve the actual nearby beast encounter before studying the rift boundary');
 const stamina=Core.int(s.player.stamina,'actual stamina',0,100000);
 const c=s.table?.combatants?.player;
 if(stamina<cost||(c&&c.stamina<cost))
  throw Error('Insufficient Stamina for a careful boundary-sense session');
 const pre=RiftLaw.snapshot(Realm.peek(s),Math.floor(s.world.minutes/1440));
 const sampleHash=RiftLaw.digest(pre);
 const dc=RiftLaw.dc(pre);
 const int=Core.int(s.player.attributes.int,'recorded Intelligence',1,30),
  rank=Core.int(s.player.skills?.arcana?.rank,'earned Arcana rank',0,5),
  modifier=Math.floor((int-10)/2)+2*rank+extra+
   RiftAnchors.orientationBonus(s,sampleHash)+
   require('./congenital-phenotype').boundaryControl(require('./congenital-phenotype').playerProfile(s),'sense',pre);
 const orientationBonus=RiftAnchors.orientationBonus(s,sampleHash);
 const started=s.world.minutes,orientation=orientationBonus?structuredClone(s.table.riftOrientation):null;
 const comparison=p.comparison===undefined?null:RiftLaw.comparisonPlan(riftReadingRows(s,started),started,pre,p.comparison,orientation?digest(orientation):null);
 if(p.comparison!==undefined&&!comparison)throw Error('A personally measured comparative reading and distinct actual local disturbance are required');
 Core.event(s,'world','The practitioner studies known exterior boundary pressure at Riftglass Outpost without attempting to enter the sealed vault.',{
  origin:'earned-rift-sense-exterior',siteId:pre.siteId,location,
  boundarySampleHash:sampleHash,minutes:RIFT_MINUTES,
  staminaCost:cost,actualDC:dc,...source,
  noSecretPassages:true,noInstantTravel:true
 });
 const witness=structuredClone(s.log.at(-1)),witnessHash=digest(witness);
 const check=Core.check(s,{modifier,dc,label:'Earned Rift Sense: exterior boundary coherence',risky:false});
 if(orientationBonus)RiftAnchors.consumeOrientation(s,sampleHash);
 const rollEvent=structuredClone(s.log.at(-1)),rollHash=digest(rollEvent);
 s.player.stamina-=cost;
 if(c){c.stamina-=cost;U.sync(s,{source:'wounds'});}
 const old=s.world.minutes;
 E.advance(s,RIFT_MINUTES);W.finalizeTime(s,old);U.sync(s,{source:'legacy'});
 const publicObservation=RiftLaw.observation(pre,check.success);
 s.table||={};s.table.perceptionPractice||={soulAttempts:[],riftAttempts:[]};
 s.table.perceptionPractice.riftAttempts.push({
  origin:'earned-rift-sense-exterior',day:E.day(s),worldMinute:s.world.minutes,
  location,siteId:pre.siteId,sourceSnapshotHash:sampleHash,
  success:check.success,degree:check.degree,staminaSpent:cost,...source,
  minutes:RIFT_MINUTES,witnessHash,rollHash,publicObservation,
  orientationBonus,...(comparison?{comparisonObservation:RiftLaw.comparisonObservation(comparison,check)}:{}),...(s.mechanicsVersion===2?{readingProtocol:1,evidence:{start:started,snapshot:pre,attribute:int,rank,witness,rollEvent,check,orientation,...(comparison?{comparisonRequest:structuredClone(p.comparison),comparison}:{})}}:{})});
 // Candidate original owner history must retain the earned reading evidence;
 // the status display remains limited to its eight latest known observations.
 if(s.mechanicsVersion!==2)s.table.perceptionPractice.riftAttempts=s.table.perceptionPractice.riftAttempts.slice(-50);
 Core.event(s,'progress',publicObservation,{
  origin:'earned-rift-sense-observation',siteId:pre.siteId,
  sourceSnapshotHash:sampleHash,succeeded:check.success,
  sourceWitnessHash:witnessHash,checkEventHash:rollHash});
 return {performed:true,discipline:'rift',step:rift.step,
  success:check.success,check,minutes:RIFT_MINUTES,
  staminaSpent:cost,...(personal?{personalExpressionBonus:extra}:{}),publicObservation,
  orientationBonus,...(comparison?{comparisonObservation:RiftLaw.comparisonObservation(comparison,check)}:{}),
  noVaultEntry:true,noTeleportation:true,noHiddenRouteRevealed:true};
}
module.exports={SOUL_COST,RIFT_STAMINA,SOUL_MINUTES,RIFT_MINUTES,verifyRiftReading,
 ownSoulPerceptionSpec,soulPrecisionComposition,verifySoulReading,
 soulStatus,perceive:(s,p,id)=>s.mechanicsVersion===2?Core.atomic(s,t=>perceive(t,p,id)):perceive(s,p,id),focusBonus,useFocus,riftStatus,riftMastery,riftReadingRows,senseRift:(s,p,id)=>s.mechanicsVersion===2?Core.atomic(s,t=>senseRift(t,p,id)):senseRift(s,p,id)};
