'use strict';
// First persistent *individual* wild-beast ecology. A genuine encounter can
// be watched without forcing approach or consent; witnessed animals then lead
// independent, bounded lives during actual sixday world ticks.
// Master Prompt §§5,7,11,13–16,43. Not a universal full fauna census.
const Crypto=require('node:crypto'),E=require('../engine.js'),
 Atlas=require('./atlas'),C=require('../rules/core'),
 Agency=require('../rules/beast-agency'),
 Learning=require('./beast-ecological-learning'),
 Individuality=require('./beast-individuality');
const SOURCE='engine-local-wildlife-encounter';
const clamp=(x,lo=0,hi=100)=>Math.max(lo,Math.min(hi,x));
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const DAY=1440,WATCH_MINUTES=12,SIGNAL_MINUTES=2,INTERVAL=60;
function noParams(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length)
  throw Error('Wild-beast behaviour is independently determined; no caller-selected creature, mood, chance, movement, reward or event is accepted');
}
// The original player search, not a guessed patient location or a second
// creature RNG, is the immutable local sighting source. Preserve the
// encounter event beyond rotating short story logs while this ONE
// individual remains actually observed here. No new global registry.
function verifiedImmobilePatientEncounter(s,b,encounter,loc){
 const life=b?.individualLife,seal=encounter?.patientWitnessSeal,
  record=life?.returnEncounters?.find(x=>x.patientOnly===true&&
   x.encounterHash===seal),ev=record?.originalEncounterEvent,
  check=life?.searchAttempts?.find(x=>x.patientOnly===true&&
   x.worldMinute===record?.worldMinute&&
   x.searchWitnessHash===record?.searchWitnessHash&&
   x.checkRollHash===record?.checkRollHash);
 if(s?.mechanicsVersion!==2||!b||!loc||
  !E.SPECIES[b.species]||E.SPECIES[b.species].intelligence==='sapient'||
  (Number.isInteger(b.sapience)&&b.sapience>=3)||
  !record||!ev||!check||
  record.origin!=='genuine-reencounter'||record.beastId!==b.id||
  record.location!==s.world.location||
  record.originalSourceHash!==life.sourceHash||
  record.worldMinute>s.world.minutes||
  record.encounterHash!==hash(ev)||
  check.beastId!==b.id||check.site!==record.location||check.found!==true||
  encounter.beastId!==b.id||encounter.threat!==false||
  encounter.distanceMetres!==undefined||
  ev.type!=='encounter'||ev.details?.origin!==SOURCE||
  ev.details.beastId!==b.id||ev.details.species!==b.species||
  ev.details.location!==record.location||
  ev.details.patientOnly!==true||
  ev.details.originalSearchWitnessHash!==record.searchWitnessHash||
  ev.details.originalPlayerCheckHash!==record.checkRollHash||
  ev.details.noMedicalAidOrConsentEstablished!==true||
  ev.text!=='You find a wild '+E.SPECIES[b.species].name+
   ' near '+loc.name+'. It appears '+ev.details.mood+
   '. It has not agreed to approach or partner with you.')
  throw Error('Immobile wild patient lacks the original successful local search receipt');
 return ev;
}

// Candidate v2: the first sighting is a witness of identity and INITIAL
// separation, not an immutable command that a free animal never moves.
// The SAME original animal's own watch RNG owns any later measured change.
// A sealed replay chain refuses invented/selected positions or missing
// witnessed routine events. V1 remains governed by its unmodified distance.
const RANGE='original-independent-wild-range-reposition-v2';
function nextWildRng(before){
 if(!Number.isInteger(before)||before<1||before>0xffffffff)return null;
 let x=before>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)||0x91e10da5;
}
function replayWatchAction(q){
 if(!q||!Number.isInteger(q.rngBefore)||q.rngBefore<1||
  q.rngAfter!==nextWildRng(q.rngBefore)||
  !['independent','curious','reserved','affiliative'].includes(q.disposition)||
  ['stressed','hungry','tired','forageAvailable'].some(k=>typeof q[k]!=='boolean'))
  return false;
 const pick=q.rngAfter/4294967296;
 let action;
 if(q.stressed&&pick<.50)action='withdraw';
 else if(q.hungry&&q.forageAvailable&&pick<.92)action='forage';
 else if(q.tired&&pick<.85)action='rest';
 else if(pick<(.13+(q.disposition==='independent'?.12:0)))action='withdraw';
 else if(q.forageAvailable&&pick<.48)action='forage';
 else if(pick<.72)action='rest';
 else if(pick<.87)action='reposition';
 else action='survey';
 return action==='reposition';
}
function replayMeasuredWildRange(s,b,ev,encounter){
 const rows=encounter?.originalRangeRepositions;
 if(!Array.isArray(rows)||!rows.length||rows.length>18||
  s.mechanicsVersion!==2)return false;
 const life=b?.individualLife,observed=life?.witnessed;
 if(!life||!Array.isArray(observed)||
  life.sourceHash!==hash(life.source))return false;
 let distance=ev.details.distanceMetres,prior=null,at=-1;
 for(const row of rows){
  const q=row?.source,priorSeal=prior?.seal||null,
   matches=x=>x?.type==='witnessed-wildlife-routine'&&
    x.beastId===b.id&&x.originalEncounterHash===life.source.witnessHash&&
    x.worldMinute===q?.worldMinute&&x.action==='reposition'&&
    x.rangeRepositionSeal===row?.seal&&
    x.distanceBeforeMetres===q?.distanceBeforeMetres&&
    x.distanceAfterMetres===q?.distanceAfterMetres,
   archived=row?.originalObservation,
   living=observed.find(matches),
   matching=living||archived;
  if(!matches(archived)||living&&hash(living)!==hash(archived))
   return false;
  if(!q||row.seal!==hash(q)||q.origin!==RANGE||
   q.beastId!==b.id||q.species!==b.species||
   q.location!==s.world.location||
   q.originalEncounterHash!==hash(ev)||
   q.individualLifeSourceHash!==life.sourceHash||
   q.previousRangeSeal!==priorSeal||
   !Number.isInteger(q.worldMinute)||q.worldMinute<=at||
   q.worldMinute>s.world.minutes||
   !Number.isInteger(q.distanceBeforeMetres)||
   q.distanceBeforeMetres!==distance||
   !Number.isInteger(q.distanceAfterMetres)||
   q.distanceAfterMetres!==Math.min(24,distance+3)||
   q.noCompelledAnimalMotion!==true||
   q.noHumanOrPlayerRollOrProximityAward!==true||
   !replayWatchAction(q)||!matching)
   return false;
  const matchingEvent=(s.log||[]).filter(e=>
   e.type==='beast'&&e.details?.origin==='witnessed-wildlife-routine'&&
   e.details.beastId===b.id&&e.details.action==='reposition'&&
   e.details.rangeRepositionSeal===row.seal&&
   e.details.observedAtMinute===q.worldMinute);
  if(matchingEvent.length&&matchingEvent.some(e=>
   e.details.evidenceHash!==hash(matching)))return false;
  distance=q.distanceAfterMetres;prior=row;at=q.worldMinute;
 }
 return encounter.distanceMetres===distance;
}

function originalEncounter(s,{safetyAction=false}={}){
 const encounter=s.encounter,b=s.beasts?.[encounter?.beastId],
  loc=E.LOCATIONS[s.world?.location];
 if(!encounter||!b||!loc||s.battle||
  !E.SPECIES[b.species]||!loc.spawns?.includes(b.species)||
  b.habitatExposure?.[s.world.location]!==1||
  b.away===true||(b.location&&b.location!==s.world.location)||
  b.owner||s.player.partnerIds?.includes(b.id)||
  !['wild',undefined].includes(b.relationship))
  throw Error('Watching a wild individual requires a truly witnessed, present, unowned local animal');
 if((Number.isInteger(b.sapience)&&b.sapience>=3)||
  E.SPECIES[b.species].intelligence==='sapient')
  throw Error('Sapient beast persons require independent dialogue, not an animal-routine procedure');
 if(!safetyAction&&(encounter.threat===true||/hostile|terrified|panicked|fleeing/i.test(String(b.mood||''))))
  throw Error('A dangerous or fleeing animal requires a safety decision, not an uninterrupted noninvasive watch');
 if(s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok')
  throw Error('An incapacitated observer cannot complete a careful wildlife watch');
 const matches=(s.log||[]).filter(x=>
  x.type==='encounter'&&x.details?.origin===SOURCE&&
  x.details.beastId===b.id&&x.details.species===b.species&&
  x.details.location===s.world.location&&
  x.text==='You find a wild '+E.SPECIES[b.species].name+
   ' near '+loc.name+'. It appears '+x.details.mood+
   '. It has not agreed to approach or partner with you.');
 const ev=encounter.patientOnly===true?
  verifiedImmobilePatientEncounter(s,b,encounter,loc):matches.at(-1);
 if(!ev)throw Error('Only an original engine-witnessed wildlife meeting can establish this individual');
 const distance=ev.details.distanceMetres;
 if(distance!==undefined&&(!Number.isInteger(distance)||distance<2||distance>17))
  throw Error('An actual independently generated initial distance must be genuine');
 if(ev.details.distanceMetres===undefined&&encounter.distanceMetres!==undefined)
  throw Error('The animal has no verified original distance measurement');
 const changed=encounter.distanceMetres!==distance,
  hasMovement=encounter.originalRangeRepositions!==undefined;
 if((changed||hasMovement)&&
  !replayMeasuredWildRange(s,b,ev,encounter))
  throw Error('The animal current distance requires its own replayable witnessed reposition chronology');
 if(!b.needs||!Number.isFinite(b.needs.hunger)||
  !Number.isFinite(b.needs.fatigue)||
  b.needs.hunger<0||b.needs.hunger>100||
  b.needs.fatigue<0||b.needs.fatigue>100||
  !Number.isFinite(b.condition)||b.condition<0||b.condition>100)
  throw Error('Wild-beast care and condition must be established before individual behaviour is simulated');
 return {b,ev,encounter};
}
// The immutable first encounter remains the identity of a native individual.
 // A changed species is lawful only through its actual registered successful
 // native branch and conserved ecological/individual source receipts.
function identitySpecies(s,b,original){
 if(original===b?.species)return true;
 const history=b?.evolutionHistory,h=history?.[0],l=b?.individualLife,
  r=h&&s.table?.evolution?.[b.id+'/'+h.branchId],q=r?.nativeSelfRite?.rows?.at(-1),
  eco=b?.evolutionEcology,o=eco?.origin,receipt=r?.branchAttemptOutcome;
 return !!(l&&history?.length===1&&h.old?.species===original&&
  r?.evolved&&r.branching?.source?.sourceSpecies===original&&r.branching?.seal===hash(r.branching.source)&&
  r.formProfile?.species===b.species&&r.formProfile.formName===b.evolutionStage&&
  r.appliedFormSummary?.newSpecies===b.species&&h.form===b.evolutionStage&&
  q?.seal===hash(q?.source)&&q.source.lifeSeal===l.sourceHash&&q.source.species===original&&
  q.source.after?.species===b.species&&q.source.after?.form===b.evolutionStage&&
  q.source.accepted===true&&['evolved','evolved with bonus pending'].includes(q.source.result?.outcome)&&
  receipt&&receipt.seal===hash(Object.fromEntries(Object.entries(receipt).filter(([k])=>k!=='seal')))&&
  q.source.ecologicalReceipt?.seal===receipt.seal&&h.branchWorldSource===receipt.seal&&
  o?.oldSpecies===original&&o.newSpecies===b.species&&o.branchSeal===r.branching.seal&&
  eco.anchorHash===hash(o)&&require('../rules/evolution-branch-web').ecoVerify(s,b)&&
  require('../rules/independent-original-native-evolution').compatibleSpecies(original,b.species));
}
function ensure(s,b,ev){
 if(b.individualLife!==undefined){
  const life=b.individualLife,src=life?.source;
  if(life?.version!==1||life.beastId!==b.id||
   !src||life.species!==src.species||!identitySpecies(s,b,src.species)||
   ![SOURCE,'independent-mammal-birth-v1',
    require('./gm-wild-individuals').SOURCE].includes(src.origin)||
   (src.origin===require('./gm-wild-individuals').SOURCE&&
    (!require('./gm-wild-individuals').sealed(b)||
     src.witnessHash!==b.gmWild.seal))||
   src.beastId!==b.id||
   (src.origin==='independent-mammal-birth-v1'&&
    (!b.wildBirth||b.wildBirth.origin!==src.origin||
     b.wildBirth.birthHash!==src.birthHash||
     b.wildBirth.birthHash!==hash(b.wildBirth.source)||
     b.wildBirth.source.beastId!==b.id||
     b.wildBirth.source.species!==b.species||
     src.initialDay!==b.wildBirth.source.bornDay))||
   life.sourceHash!==hash(src)||
   !Number.isInteger(life.rngState)||life.rngState<1||
   !Number.isInteger(life.lastTickDay)||
   !Array.isArray(life.history)||!Array.isArray(life.witnessed)||
   !Number.isInteger(life.lastWatchMinute))
   throw Error('Unverified individual animal life ledger');
  if(src.potentialVersion===2){
   if(!require('./beast-grouped-potential').verify(s,b))
    throw Error('Original grouped native potential failed verification');
  }else if(src.potentialVersion!==undefined||b.groupedPotential!==undefined)
   throw Error('Unsupported or unsourced grouped native potential');
  return life;
 }
 if(!ev)throw Error('An individual life requires an original encounter');
 const src={origin:SOURCE,beastId:b.id,species:b.species,
  firstSeenAt:s.world.location,witnessHash:hash(ev),
  initialDay:Math.floor(s.world.minutes/DAY),
  ...(s.mechanicsVersion===2&&s.table?.realm?.mechanicsVersion===2&&
   require('./beast-grouped-potential').supported(b.species)?{potentialVersion:2}:{})};
 const digest=Crypto.createHash('sha256').update(
  String(s.seed)+'|'+b.id+'|'+src.witnessHash+'|independent-wildlife-v1').digest();
 const seed=digest.readUInt32BE(0)||0x91e10da5;
 const life={version:1,beastId:b.id,species:b.species,
  source:src,sourceHash:hash(src),rngState:seed,
  lastTickDay:Math.floor(s.world.minutes/DAY),lastWatchMinute:-INTERVAL,
  history:[],witnessed:[]};
 if(src.potentialVersion===2){
  // This is the first individual identity witness, not a second potential roll
  // at each sighting. Candidate calculation never replaces any v1 fields.
  const draft={...b,individualLife:life};
  const grouped=require('./beast-grouped-potential').founder(s,draft);
  b.individualLife=life;b.groupedPotential=grouped;
 }else b.individualLife=life;
 return life;
}
function draw(life){
 let x=life.rngState>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
 life.rngState=(x>>>0)||0x91e10da5;
 return life.rngState/4294967296;
}
function biome(w,location){
 const reg=Atlas.LOCATION_REGION[location],eco=w?.ecosystems?.[reg];
 if(!eco||!Number.isFinite(eco.forage)||!Number.isFinite(eco.water)||
  !Number.isFinite(eco.pressure)||!Number.isFinite(eco.quality)||
  [eco.forage,eco.water,eco.pressure,eco.quality].some(x=>x<0||x>100))
  throw Error('Actual saved habitat conditions must exist before simulating animal activity');
 return eco;
}
function memory(life,event){
 life.history.push(event);if(life.history.length>24)life.history.shift();
}
function watch(s,p={}){
 if(p&&Object.hasOwn(p,'beastId')&&s.beasts?.[p.beastId]?.gmWild)
  return require('./gm-wild-individuals').watch(s,p);
 noParams(p);
 const {b,ev,encounter}=originalEncounter(s);
 const injury=require('../rules/tactical-wildlife-condition').read(s,b);
 if(injury&&!injury.canPerformGenericHealthyRoutine)
  throw Error('Original canonical wild animal injury requires actual individual patient activity, not generic healthy foraging');
 const w=require('./simulation').ensure(s),eco=biome(w,s.world.location);
 const past=b.individualLife;
 // Refuse a repeated equivalent watch BEFORE seeding, rolling or advancing.
 if(past&&s.world.minutes-past.lastWatchMinute<INTERVAL)
  throw Error('The animal needs a real interval before another distinct behaviour observation');
 // Preserve source honesty if a single long-running local encounter has
 // exhausted the bounded original range witness archive. Block BEFORE
 // any fresh animal draw or side effects rather than mutate and throw.
 if(s.mechanicsVersion===2&&
  encounter.originalRangeRepositions?.length>=18)
  throw Error('A further range observation requires a fresh original local encounter witness; never reuse an expired movement archive');
 const profile=Agency.profile(s,b),life=ensure(s,b,ev);
 const animalRngBefore=life.rngState;
 const pick=draw(life),stressed=eco.pressure>73||eco.quality<30,
  hungry=b.needs.hunger>=50,tired=b.needs.fatigue>=50,
  forageAvailable=eco.forage>=30&&eco.water>=25;
 let action;
 if(stressed&&pick<.50)action='withdraw';
 else if(hungry&&forageAvailable&&pick<.92)action='forage';
 else if(tired&&pick<.85)action='rest';
 else if(pick<(.13+(profile.disposition==='independent'?.12:0)))action='withdraw';
 else if(forageAvailable&&pick<.48)action='forage';
 else if(pick<.72)action='rest';
 else if(pick<.87)action='reposition';
 else action='survey';
 const old=s.world.minutes,at=s.world.location,
  hungerBefore=b.needs.hunger;
 // Newly generated encounter records may lack a current-site field; this
 // address is witnessed directly in the original encounter, not invented.
 b.location=at;
 let description;
 if(action==='withdraw'){
  description='The animal turns away and leaves the encounter under its own power.';
  b.away=true;s.encounter=null;
 }else if(action==='forage'){
  description='The animal searches the surrounding cover and takes modest food available there.';
  b.needs.hunger=clamp(b.needs.hunger-12-Learning.bonus(s,b));
 }else if(action==='rest'){
  description='The animal settles briefly in nearby cover and rests without approaching.';
  b.needs.fatigue=clamp(b.needs.fatigue-12);
 }else if(action==='reposition'){
  const before=encounter.distanceMetres;
  if(Number.isInteger(before)){
   // In the current candidate only, preserve the animal's *actual*
   // independently drawn range action and original encounter provenance.
   // A wider missing-distance original animal remains at unknown range.
   if(s.mechanicsVersion===2){
    const existing=encounter.originalRangeRepositions||[],
     prior=existing.at(-1),distanceAfterMetres=Math.min(24,before+3),
     source={origin:RANGE,beastId:b.id,species:b.species,
      location:at,originalEncounterHash:hash(ev),
      individualLifeSourceHash:life.sourceHash,
      worldMinute:old,distanceBeforeMetres:before,
      distanceAfterMetres,previousRangeSeal:prior?.seal||null,
      rngBefore:animalRngBefore,rngAfter:life.rngState,
      disposition:profile.disposition,
      stressed,hungry,tired,forageAvailable,
      noCompelledAnimalMotion:true,
      noHumanOrPlayerRollOrProximityAward:true},
     entry={source,seal:hash(source)};
    if(!replayWatchAction(source)||existing.length>=18)
     throw Error('The real animal range cannot outlive its original witnessed movement provenance');
    encounter.originalRangeRepositions=[...existing,entry];
   }
   encounter.distanceMetres=Math.min(24,before+3);
  }
  description='The animal deliberately shifts farther away and keeps its own space.';
 }else description='The animal pauses to survey its surroundings, without offering contact.';
 life.lastWatchMinute=old;
 const range=action==='reposition'&&s.mechanicsVersion===2?
  encounter.originalRangeRepositions?.at(-1):null;
 const observed={type:'witnessed-wildlife-routine',day:Math.floor(old/DAY),
  worldMinute:old,location:at,action,description,beastId:b.id,
  originalEncounterHash:life.source.witnessHash,
  ...(range?{rangeRepositionSeal:range.seal,
   distanceBeforeMetres:range.source.distanceBeforeMetres,
   distanceAfterMetres:range.source.distanceAfterMetres}:{}),
  noAssumedAffection:true,noBondAward:true};
 // Preserve an exact private observation alongside the sealed range
 // choice so the actual first movement remains replayable if the original
 // individual's ordinary 18-item recent-witness window later rotates.
 if(range)range.originalObservation=structuredClone(observed);
 life.witnessed.push(observed);if(life.witnessed.length>18)life.witnessed.shift();
 memory(life,{type:'observed',day:observed.day,location:at,
  action,observed:true,sourceHash:hash(observed)});
 if(action==='forage'&&b.needs.hunger<hungerBefore)
  Learning.learn(s,b,{kind:'forage',action,day:observed.day,
   before:hungerBefore,after:b.needs.hunger});
 C.event(s,'beast',description,{origin:'witnessed-wildlife-routine',
  beastId:b.id,action,observedAtMinute:old,encounterHash:life.source.witnessHash,
  evidenceHash:hash(observed),left:action==='withdraw',
  ...(range?{rangeRepositionSeal:range.seal,
   distanceBeforeMetres:range.source.distanceBeforeMetres,
   distanceAfterMetres:range.source.distanceAfterMetres}: {})});
 E.advance(s,WATCH_MINUTES);
 const W=require('../rules/world'),U=require('../rules/unified');
 W.finalizeTime(s,old);U.sync(s,{source:'legacy'});
 return {watched:true,beastId:b.id,observedAction:action,
  message:description,minutes:WATCH_MINUTES,
  encounterContinues:!!s.encounter&&s.encounter.beastId===b.id,
  noNewSpeciesKnowledge:true,noGuaranteedRelationship:true,
  noFreeTraining:true,noExtraPlayerRoll:true};
}
// A genuinely present wild animal may take, ignore or leave food presented
// from a respectful distance. Untaken food returns to the player's pack. The food must be real and compatible with the ONE
// already source-supported diet mapping; an offer is never a tame action.
const OFFER_MINUTES=8;
function offerFood(s,p={}){
 // One natural GM/player intention: offer food. The original individual's
 // condition determines which original sourced welfare law is applicable.
 // A separately named 'feed wounded fox' player operation is unnecessary.
 if(s?.mechanicsVersion===2&&s.encounter?.beastId&&
  s.beasts?.[s.encounter.beastId]&&
  require('../rules/tactical-wildlife-condition').read(
   s,s.beasts[s.encounter.beastId])?.actualWoundsPresent)
  return offerWoundedWildFood(s,p);
 if(!p||typeof p!=='object'||Array.isArray(p)||
    Object.keys(p).length!==1||typeof p.item!=='string')
  throw Error('Wild feeding accepts exactly one genuinely owned food item, not chosen behaviour, trust, skill, species or quantity');
 const item=p.item,{b,ev,encounter}=originalEncounter(s);
 const species=E.SPECIES[b.species];
 const allowed=require('../rules/bond-care').FEED_BY_DIET;
 if(!Array.isArray(allowed[species.diet])||!allowed[species.diet].includes(item)||
    !Object.hasOwn(E.RESOURCES,item))
  throw Error('This item has no source-established safe wild-food use for the actual species and its diet');
 const count=C.int(s.player.inventory?.[item]??0,'actual carried food',0,100000);
 if(count<1)throw Error('One actually carried '+item+' is needed for a genuine food offering');
 const Items=require('../rules/unified');
 const offeredFood=Items.planItems(s,{[item]:-1});
 if(s.table?.combatants?.player?.status&&
    s.table.combatants.player.status!=='ok')
  throw Error('An incapacitated person cannot offer food to a wild animal');
 if((b.injuries||[]).length||
    (Array.isArray(b.conditions)&&b.conditions.length)||
    b.condition<50||
    require('../rules/tactical-wildlife-condition').read(s,b)?.actualWoundsPresent||
    require('../rules/tactical-wildlife-condition').read(s,b)?.terminal||
    require('../rules/tactical-wildlife-condition').read(s,b)?.immobile)
  throw Error('An injured or unwell wild animal needs separate veterinary judgement, not generic hand-feeding');
 const w=require('./simulation').ensure(s),eco=biome(w,s.world.location);
 const profile=Agency.profile(s,b),originalHash=hash(ev);
 const circumstance={item,hunger:b.needs.hunger,fatigue:b.needs.fatigue,
  mood:String(b.mood||''),distance:encounter.distanceMetres??null,
  ecologyPressure:eco.pressure};
 const prior=encounter.foodOffer;
 if(prior!==undefined){
  if(!prior||prior.origin!=='observed-voluntary-wild-food-v1'||
     prior.beastId!==b.id||prior.encounterHash!==originalHash||
     !['eaten','ignored','departed'].includes(prior.response)||
     typeof prior.circumstanceHash!=='string'||
     !Number.isInteger(prior.worldMinute)||prior.worldMinute>s.world.minutes)
   throw Error('Previous wild food response requires authentic individual provenance');
  // Without any meaningful changed conditions, an identical repeated request
  // cannot fish for a different random animal decision or consume more food.
  if(prior.circumstanceHash===hash(circumstance))
   return {offered:false,repeated:true,beastId:b.id,accepted:false,
    originalResponse:prior.response,foodConsumed:0,elapsedMinutes:0,
    noExtraDecision:true,noBondAward:true,
    message:'The animal has already reacted to this same offering under unchanged conditions. It has not agreed to eat more or approach.'};
 }
 const life=ensure(s,b,ev),decision=draw(life);
 // Real hunger, habitat and persistent individual inclination matter.
 // This is the animal's own RNG, never the player picking acceptance.
 const base=b.needs.hunger>=55?.63:b.needs.hunger>=25?.43:.25;
 const nature=profile.disposition==='affiliative'?.19:
  profile.disposition==='curious'?.12:
  profile.disposition==='reserved'?-.11:-.15;
 const chance=clamp(base+nature-(eco.pressure>74?.14:0)-
  (b.needs.fatigue>65?.12:0),.03,.85);
 const response=decision<chance?'eaten':decision>.90?'departed':'ignored';
 const before=s.world.minutes,priorHunger=b.needs.hunger;
 if(response==='eaten'){
  Items.applyItems(s,offeredFood);
  b.needs.hunger=clamp(priorHunger-20);
 }
 Agency.remember(s,b);
 const observation={origin:'observed-voluntary-wild-food-v1',
  beastId:b.id,item,worldMinute:before,location:s.world.location,
  encounterHash:originalHash,originalEncounterWitness:life.source.witnessHash,
  response,foodConsumed:response==='eaten'?1:0,
  hungerChange:response==='eaten'?priorHunger-b.needs.hunger:0,
  noBondAward:true,noAutomaticTrust:true,noCompelledAcceptance:true};
 const rec={...observation,circumstanceHash:hash(circumstance)};
 life.witnessed.push(observation);
 if(life.witnessed.length>18)life.witnessed.shift();
 memory(life,{type:'personally-witnessed-food-offer',
  day:Math.floor(before/DAY),location:s.world.location,
  response,sourceHash:hash(observation),observed:true});
 if(response==='departed'){b.away=true;s.encounter=null;}
 else encounter.foodOffer=rec;
 const message=response==='eaten'?
  'The animal independently takes and eats one offered food portion. It has not agreed to companionship.':
  response==='departed'?
  'The animal chooses to move away from the food and leaves the encounter.':
  'The animal does not take the food you offer. You withdraw it without further contact.';
 C.event(s,'beast',message,{origin:observation.origin,
  beastId:b.id,item,response,foodConsumed:observation.foodConsumed,
  witnessHash:hash(observation),noPartnership:true,noTrustGain:true});
 E.advance(s,OFFER_MINUTES);
 const W=require('../rules/world'),U=require('../rules/unified');
 W.finalizeTime(s,before);U.sync(s,{source:'legacy'});
 return {offered:true,beastId:b.id,accepted:response==='eaten',
  response,foodConsumed:observation.foodConsumed,
  elapsedMinutes:OFFER_MINUTES,message,
  encounterContinues:!!s.encounter&&s.encounter.beastId===b.id,
  noPlayerDice:true,noBondAward:true,noCompelledAcceptance:true,
  hiddenNeedsNotDisplayed:true};
}

// Candidate v2: a lightly wounded but actually mobile individual
// may independently take safe original food without accepting touching,
// restraint, partnership or an unsupported veterinary procedure.
// Distressed, serious, critical and immobile patients still need their
// own specialist care and safe actual site evidence.
const WOUNDED_FOOD='source-owned-mobile-wounded-wild-food-v2';
function offerWoundedWildFood(s,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).length!==1||typeof p.item!=='string')
  throw Error('One original carried species-compatible food item is required, not a chosen animal response');
 if(s.mechanicsVersion!==2)
  throw Error('Wounded-wildlife feeding is an isolated v2 original adaptation');
 const {b,ev,encounter}=originalEncounter(s),
  Body=require('../rules/tactical-wildlife-condition'),
  condition=Body.read(s,b),c=s.table?.combatants?.['beast:'+b.id];
 if(!condition||!condition.actualWoundsPresent||
  !condition.canOriginalLivingEncounter||condition.immobile||
  condition.terminal||c.status!=='ok'||
  c.stamina<1||c.wounds[1]>0||c.wounds[2]>0||
  !c.wounds[0]||
  (b.injuries||[]).length||(b.conditions||[]).length||
  b.condition<50||
  encounter.threat===true||
  /terrified|panicked|hostile|fleeing|desperate/i.test(String(b.mood||'')))
  throw Error('Only a source-wounded, independently mobile, safely observed Light-wound animal can choose this non-contact food');
 const a=require('../rules/combat-provenance').assessed(s,b.id,{allowUsed:true});
 if(a.a.used!==true||a.stats.sapience>2)
  throw Error('An original nonsapient individually assessed wild patient is required');
 if(encounter.woundedFoodOffer!==undefined){
  const old=encounter.woundedFoodOffer;
  if(old?.origin!==WOUNDED_FOOD||old.beastId!==b.id||
   old.encounterHash!==hash(ev)||old.seal!==hash(old.source))
   throw Error('Original wounded food choice cannot be overwritten or rerolled');
  return {offered:false,repeated:true,beastId:b.id,
   originalResponse:old.source.response,foodConsumed:0,elapsedMinutes:0,
   noExtraAnimalChoice:true,noTreatmentOrConsent:true};
 }
 const item=p.item,diet=E.SPECIES[b.species]?.diet,
  allowed=require('../rules/bond-care').FEED_BY_DIET;
 if(!Array.isArray(allowed[diet])||!allowed[diet].includes(item)||
  !Object.hasOwn(E.RESOURCES,item))
  throw Error('Only the existing verified species diet permits noncontact food');
 const inventory=require('../rules/unified'),count=C.int(
  s.player.inventory?.[item]??0,'actual carried suitable food',0,100000);
 if(count<1)throw Error('An actual carried food portion is required');
 const plan=inventory.planItems(s,{[item]:-1}),
  world=require('./simulation').ensure(s),eco=biome(world,s.world.location),
  life=ensure(s,b,ev),disposition=Agency.profile(s,b).disposition,
  hunger=C.int(b.needs.hunger,'original wild hunger',0,100),
  fatigue=C.int(b.needs.fatigue,'original wild fatigue',0,100),
  starting=s.world.minutes,seed=s.rngState,
  choice=draw(life);
 // Light injury makes self-protection more important; hunger, real
 // individual temperament and local ecological pressure remain causal.
 const base=hunger>=55?.54:hunger>=25?.34:.16,
  nature=disposition==='affiliative'?.12:
   disposition==='curious'?.07:
   disposition==='reserved'?-.12:-.18,
  chance=clamp(base+nature-(eco.pressure>74?.13:0)-
   (fatigue>65?.11:0),.02,.70);
 const response=choice<chance?'eaten':choice>.92?'departed':'ignored',
  before=b.needs.hunger;
 if(response==='eaten'){
  inventory.applyItems(s,plan);
  b.needs.hunger=clamp(before-12);
 }
 Agency.remember(s,b);
 const originalWounds=[...c.wounds],source={origin:WOUNDED_FOOD,beastId:b.id,item,
  encounterHash:hash(ev),originalWoundBodyHash:hash({
   wounds:c.wounds,status:c.status,stamina:c.stamina}),
  worldMinute:starting,individualLifeSourceHash:life.sourceHash,
  independentResponse:response,response,
  consumed:response==='eaten'?1:0,
  animalHungerBefore:before,animalHungerAfter:b.needs.hunger,
  noWoundTreatmentOrContact:true,noBondOrAutomaticTrust:true};
 const rec={origin:WOUNDED_FOOD,beastId:b.id,encounterHash:source.encounterHash,
  source,seal:hash(source)};
 life.witnessed.push({origin:WOUNDED_FOOD,beastId:b.id,
  worldMinute:starting,day:Math.floor(starting/DAY),
  location:s.world.location,response,
  description:response==='eaten'?
   'The animal independently ate safe food without agreeing to contact.':
   response==='departed'?
    'The animal freely moved away from the offering.':
    'The animal did not take the offered food.',
  sourceHash:rec.seal,observed:true});
 if(life.witnessed.length>18)life.witnessed.shift();
 memory(life,{type:'personally-witnessed-wounded-wild-food',
  day:Math.floor(starting/DAY),location:s.world.location,
  observed:true,response,sourceHash:rec.seal});
 if(response==='departed'){b.away=true;s.encounter=null;}
 else encounter.woundedFoodOffer=rec;
 const text=response==='eaten'?
  'The wounded animal chooses to eat one food portion from a respectful distance, with no medical cure or partnership.':
  response==='departed'?
   'The animal independently moves away from the food; its wound remains unaltered.':
   'The animal declines the food; the portion remains in the player’s possession.';
 C.event(s,'beast',text,{
  origin:WOUNDED_FOOD,beastId:b.id,item,response,
  sourceSeal:rec.seal,foodConsumed:source.consumed,
  noTreatmentOrApproach:true,noConsentOrBond:true});
 E.advance(s,OFFER_MINUTES);
 require('../rules/world').finalizeTime(s,starting);
 require('../rules/unified').sync(s,{source:'legacy'});
 if(seed!==s.rngState&&Math.floor(starting/DAY)===Math.floor(s.world.minutes/DAY))
  throw Error('The animal independent response must not spend the player’s combat die');
 if(!Array.isArray(c.wounds)||hash(c.wounds)!==hash(originalWounds))
  throw Error('Original patient wounds are not a food-offer treatment');
 return {offered:true,beastId:b.id,accepted:response==='eaten',
  response,foodConsumed:source.consumed,elapsedMinutes:OFFER_MINUTES,
  originalWoundRemains:true,independentAnimalDecision:true,
  noPlayerSkillRoll:true,noHealingOrBondOrContact:true};
}

// Only the original canonical bodily condition determines whether
// departure is physically possible. Free animals may still choose their
// response; terminal or immobile bodies cannot receive a forged RNG
// retreat or a speculative sign of consent.
function sourcedSpaceResponse(injury,choice,willingness,threat){
 if(injury?.terminal||injury?.immobile){
  if(choice!==null)throw Error('An incapacitated wild individual makes no locomotor choice');
  return injury.terminal?'unresponsive':'unable_to_move';
 }
 if(typeof choice!=='number'||choice<0||choice>=1||
  !Number.isFinite(willingness)||willingness<0||willingness>1)
  throw Error('Independent living-beast choice and sourced willingness required');
 if(injury&&!injury.canOriginalHabitatRelocate)
  return threat&&choice<willingness?'eased':'hold';
 return choice<willingness*.45?'withdraw':
  threat&&choice<willingness?'eased':'hold';
}

// Giving a genuine wild animal room needs no shared spoken language.
function giveSpace(s,p={}){
 noParams(p);
 const {b,ev,encounter}=originalEncounter(s,{safetyAction:true});
 const encounterHash=hash(ev),earlier=encounter.yieldSpace,
  injury=require('../rules/tactical-wildlife-condition').read(s,b);
 if(earlier&&(!earlier||earlier.encounterHash!==encounterHash||
    !['hold','eased',...(s.mechanicsVersion===2?
     ['unresponsive','unable_to_move']:[])].includes(earlier.response)||
    !Number.isInteger(earlier.worldMinute)||earlier.worldMinute>s.world.minutes))
  throw Error('The previous visible animal response has invalid provenance');
 const old=s.world.minutes;
 let response='unchanged',firstResponse=!earlier;
 if(firstResponse){
  const w=require('./simulation').ensure(s),eco=biome(w,s.world.location);
  const disposition=Agency.profile(s,b).disposition,life=ensure(s,b,ev);
  let willingness=encounter.threat===true?.30:.58;
  if(disposition==='reserved')willingness+=.12;
  if(disposition==='independent')willingness+=.08;
  if(eco.pressure>75)willingness-=.12;
  if(b.needs.hunger>70)willingness-=.08;
  if(/hostile|panicked|territorial|desperate/i.test(String(b.mood||'')))
   willingness-=.13;
  willingness=clamp(willingness,.06,.78);
  // A truly immobile/dead individual does not move or take a new animal
  // choice merely because the player has stepped back.
  const inert=!!injury&&(injury.terminal||injury.immobile),
   choice=inert?null:draw(life);
  response=sourcedSpaceResponse(injury,choice,willingness,
   encounter.threat===true);
  memory(life,{type:'personally-witnessed-space-giving',day:Math.floor(old/DAY),
   location:s.world.location,worldMinute:old,encounterHash,response,observed:true});
  if(response==='withdraw'){
   b.away=true;s.encounter=null;
  }else{
   encounter.yieldSpace={encounterHash,worldMinute:old,response};
   if(response==='eased')encounter.threat=false;
  }
 }
 const message=!firstResponse?
  'You continue to give the animal room; repeating the gesture establishes no new reaction.':
  response==='unresponsive'?
   'The animal does not respond to the space given; no new bodily recovery or permission is inferred.':
  response==='unable_to_move'?
   'The injured animal remains where it is. Giving space cannot make it move or establish what it wants.':
  response==='withdraw'?
   'The wild animal chooses to move away under its own power.':
  response==='eased'?
   'The immediate threat display eases, but the animal has not agreed to contact.':
   'The animal holds its ground or warning; no acceptance is implied.';
 C.event(s,'beast',message,{origin:'witnessed-nonverbal-space-giving',
  beastId:b.id,encounterHash,response,firstResponse,
  ...(s.mechanicsVersion===2?{
   independentChoiceOnlyWhenMobile:!(injury?.terminal||injury?.immobile),
   noNewInjuryOrTreatment:true,
   noVoluntaryMovementAttributedToImmobileBody:true
  }:{}),
  noLanguageAssumed:true,noPartnership:true});
 E.advance(s,SIGNAL_MINUTES);
 const W=require('../rules/world'),U=require('../rules/unified');
 W.finalizeTime(s,old);U.sync(s,{source:'legacy'});
 return {gesture:'give_space',beastId:b.id,response,
  firstResponse,minutes:SIGNAL_MINUTES,message,
  encounterContinues:!!s.encounter&&s.encounter.beastId===b.id,
  noAssumedConsent:true,noCombatOutcome:true,noFreeReward:true,
  ...(s.mechanicsVersion===2?{
   noRetreatAttributedToIncapacitatedAnimal:true,
   noWoundTreatmentOrAnimalAgreement:true
  }:{})};
}
function status(s,p={}){
 noParams(p);
 const id=s.encounter?.beastId,b=s.beasts?.[id];
 if(!b)return {activeEncounter:false,visibleBehaviour:null,
  note:'A currently present witnessed animal is required; remote animal locations and hidden routines are not displayed.'};
 const proof=originalEncounter(s,{safetyAction:true});
 const witnessed=proof.b.individualLife?.witnessed||[],
  last=[...witnessed].reverse().find(x=>x?.type==='witnessed-wildlife-routine'&&
   x.location===s.world.location&&Number.isInteger(x.day)&&
   typeof x.description==='string'&&x.description.trim());
 const wounded=s.encounter?.woundedFoodOffer;
 if(wounded&&(wounded.origin!==WOUNDED_FOOD||
  wounded.beastId!==proof.b.id||
  wounded.encounterHash!==hash(proof.ev)||
  !wounded.source||wounded.seal!==hash(wounded.source)||
  wounded.source.encounterHash!==wounded.encounterHash||
  !['eaten','ignored','departed'].includes(wounded.source.response)))
  throw Error('Wounded wild-animal offering is missing its original witnessed independent decision');
 return {activeEncounter:true,beastId:id,
  ...(s.mechanicsVersion===2?{
   witnessedPatientOnly:s.encounter.patientOnly===true,
   noMedicalTreatmentOrImpliedConsent:true
  }:{}),
  knownDistanceMetres:Number.isInteger(s.encounter?.distanceMetres)?
   s.encounter.distanceMetres:null,
  lastObservedActivity:last?{description:last.description,day:last.day+1}:null,
  lastObservedWoundedFoodResponse:wounded?.source?.response??null,
  lastSpaceGivingResponse:s.encounter?.yieldSpace?.response||null,
  note:'Only visible behaviour is shown. Hidden temperament, private needs, offscreen movements and evolution conditions are not readable.'};
}
// Proven ecological route familiarity sometimes helps a genuinely mobile
// wild animal pick a safer nearby compatible place. It never teleports,
// reveals hidden routes, skips an actual decision, or changes species limits.
function chooseKnownRoute(s,b,life,exits,w){
 const r=draw(life),familiarity=Learning.navigationTier(s,b);
 if(!familiarity||exits.length<2||r>=familiarity*.17)
  return exits[Math.floor(r*exits.length)];
 const candidates=exits.map(id=>{
  const eco=w.ecosystems?.[Atlas.LOCATION_REGION[id]];
  if(!eco)return {id,score:-Infinity};
  return {id,score:eco.quality+eco.forage+eco.water-2*eco.pressure};
 });
 candidates.sort((a,b)=>b.score-a.score||
  a.id.localeCompare(b.id));
 return candidates[0].id;
}
function sixday(s,days){
 if(!Array.isArray(days)||!days.length)return {updated:0};
 const w=s.table?.realm;if(!w)return {updated:0};
 let updated=0;
 for(const day of days){
  for(const b of Object.values(s.beasts||{})){
   const life=b?.individualLife;
   if(b?.generatedWild)continue; // Independently ticked by generated-wildlife's source owner.
   if(b?.gmWild)continue; // Their source-verified noncombat life uses the same actual world tick below.
   if(!life||b.owner||s.player.partnerIds?.includes(b.id)||
    s.encounter?.beastId===b.id||
    b.relationship!=='wild')continue;
   // A once-witnessed creature can live away from the player. Offscreen
   // histories are GM-only; no magical trail or instant public report.
   ensure(s,b,null);
   if(day<=life.lastTickDay)continue;
   const actualInjury=require('../rules/tactical-wildlife-condition').read(s,b);
   if(actualInjury&&(!actualInjury.canOriginalHabitatRelocate)){
    const originalDay=life.source?.initialDay;
    if(!Number.isInteger(originalDay)||originalDay>day||originalDay<0)
     throw Error('Original injured wild individual lacks a valid life-history day');
    if(life.source.origin==='independent-mammal-birth-v1')
     life.daysSinceBirth=day-originalDay;
    else life.daysSinceFirstWitness=day-originalDay;
    const previousLifeDay=life.lastTickDay;
    if(!actualInjury.terminal){
     b.needs.hunger=clamp(b.needs.hunger+4);
     b.needs.fatigue=clamp(b.needs.fatigue+3);
    }
    b.away=true;life.lastTickDay=day;
    memory(life,{type:'offscreen-sixday',day,
     action:actualInjury.terminal?'original-combat-terminal-no-living-routine':
      actualInjury.immobile?'original-wound-immobile-in-habitat':
       'original-serious-wound-local-shelter-only',
     fromLocation:b.location,location:b.location,
     originalCanonicalWoundCondition:true,observed:false});
    require('../rules/independent-original-beast-maturity').afterLife(s,b,
     previousLifeDay,life.history.at(-1));
    // No free navigation credit, hunting success, bodily cure, spell,
    // reproduction or fight simply for the passage of days.
    updated++;continue;
   }
   const loc=E.LOCATIONS[b.location],eco=loc&&biome(w,b.location);
   if(!loc||!loc.spawns?.includes(b.species)){
    life.lastTickDay=day;continue;
   }
   const originalLocation=b.location,originalHunger=b.needs.hunger,previousLifeDay=life.lastTickDay;
   const p=draw(life),tired=b.needs.fatigue>=50,
    hungry=b.needs.hunger>=45,
    shortage=eco.forage<35||eco.water<30,
    danger=eco.pressure>75||eco.quality<28;
   const exits=loc.exits.filter(id=>
    E.LOCATIONS[id]?.spawns?.includes(b.species));
   let action,afterNourishment=null;
   if((danger||shortage)&&exits.length&&p<.62){
    const dest=chooseKnownRoute(s,b,life,exits,w);
    b.location=dest;action='relocated-to-adjacent-compatible-habitat';
   }else if(hungry&&eco.forage>=30){
    b.needs.hunger=clamp(b.needs.hunger-22-Learning.bonus(s,b));
    afterNourishment=b.needs.hunger;
    action='independently-foraged';
   }else if(tired){
    b.needs.fatigue=clamp(b.needs.fatigue-25);
    // Actual independent shelter and rest allow ordinary energy recovery.
    b.energy=Math.min(b.maxEnergy,b.energy+2);
    action='sheltered-and-rested';
   }else if(exits.length&&p<.12){
    const dest=chooseKnownRoute(s,b,life,exits,w);
    b.location=dest;action='roamed-through-existing-habitat-link';
   }else{
    action='ordinary-territorial-life';
   }
   b.needs.hunger=clamp(b.needs.hunger+(shortage?9:4));
   b.needs.fatigue=clamp(b.needs.fatigue+(danger?6:3));
   if(shortage&&danger)b.condition=clamp(b.condition-1);
   // The elapsed time since an actual first sighting is established.
   // It does not invent a biological birth date, lifespan, or a maturity
   // barrier to otherwise legitimate evolution routes.
   const originalDay=life.source?.initialDay;
   if(!Number.isInteger(originalDay)||originalDay>day||originalDay<0)
    throw Error('Individual wildlife timeline lacks a valid source day');
   // Births have a real birth day. Unobserved births must not acquire an
   // invented personal sighting, even though their private lives advance.
   if(life.source.origin==='independent-mammal-birth-v1'){
    life.daysSinceBirth=day-originalDay;
   }else life.daysSinceFirstWitness=day-originalDay;
   b.away=true;life.lastTickDay=day;
   memory(life,{type:'offscreen-sixday',day,action,
    fromLocation:originalLocation,location:b.location,
    ecologicalPressure:true,observed:false});
   require('../rules/independent-original-beast-maturity').afterLife(s,b,previousLifeDay,life.history.at(-1));
   // Only independently completed and biologically meaningful behaviour
   // may teach the animal. A sixday of sleeping or hunger alone earns none.
   if(action==='independently-foraged'&&
      afterNourishment!==null&&afterNourishment<originalHunger)
    Learning.learn(s,b,{kind:'forage',action,day,
     before:originalHunger,after:afterNourishment});
   else if(['relocated-to-adjacent-compatible-habitat',
    'roamed-through-existing-habitat-link'].includes(action))
    Learning.learn(s,b,{kind:'navigate',action,day,
     before:originalLocation,after:b.location});
   // A learned *individual* technique may be chosen only by the beast during
   // its authentic independent action, paying its own energy and cooldown.
   Individuality.express(s,b,action,day);
   // The actual existing private action choice also supplies a biological
   // experiment opportunity; the new mechanism consumes only its own check.
   require('./native-biological-experiments').afterLife(s,b,life.history.at(-1),p);
   updated++;
  }
 }
 const gm=require('./gm-wild-individuals').sixday(s,days);
 return {updated:updated+gm.updated};
}

const TRACK_MINUTES=45,TRACK_STAMINA=3;
// The list is a JOURNAL of the player's own earlier observations, not a
// remote wildlife locator. Species and individual grade remain concealed.
function memories(s,p={}){
 noParams(p);
 const seen=[];
 for(const b of Object.values(s.beasts||{})){
  const life=b?.individualLife;
  if(!life)continue;
  if(b.generatedWild){
   if(!require('./generated-wildlife').verify(s,b))
    throw Error('A previously seen generated beast has invalid identity evidence');
   const last=life.witnessed.at(-1);
   seen.push({beastId:b.id,lastSeenLocation:last?.location||
    b.generatedWild.source.location,
    lastSeenDay:Math.floor((last?.minute??b.generatedWild.source.minute)/DAY)+1,
    lastObservedAction:'non-invasive individual field sighting',
    lastSeenBy:'personally witnessed',currentlyPresent:'not established'});
   continue;
  }
  if(b.gmWild&&!life.witnessed?.length){
   // The original distant first sighting is already player-known.
   // Display only that witnessed history, never private current whereabouts.
   if(!require('./gm-wild-individuals').verify(s,b))
    throw Error('A GM wildlife memory has an invalid original encounter');
   seen.push({beastId:b.id,lastSeenLocation:b.gmWild.originalPlace,
    lastSeenDay:Math.floor(b.gmWild.source.minute/DAY)+1,
    lastObservedAction:'original visual sighting only',
    lastSeenBy:'personally witnessed',currentlyPresent:'not established'});
   continue;
  }
  if(!life.witnessed?.length)continue;
  ensure(s,b,null);
  const lastWatch=life.witnessed.at(-1),
   returned=life.returnEncounters?.at(-1);
  const last=returned&&returned.worldMinute>lastWatch.worldMinute?
   returned:lastWatch;
  if(!Number.isInteger(last.worldMinute)||typeof last.location!=='string')
   throw Error('Individual encounter memory has no real witnessed place and date');
  seen.push({beastId:b.id,lastSeenLocation:last.location,
   lastSeenDay:Math.floor(last.worldMinute/DAY)+1,
   lastObservedAction:lastWatch.action,
   lastSeenBy:'personally witnessed',currentlyPresent:'not established'});
 }
 seen.sort((a,b)=>a.beastId.localeCompare(b.beastId));
 return {knownIndividuals:seen.slice(-30),
  note:'These are the player\'s recorded historical meetings, not current whereabouts, guaranteed survival, friendship, species identification or available targets.'};
}
// This is an *actual patient sighting* derived from the player's own
// one real search check and the same already measured individual's
// canonical wound body. An unconscious animal cannot choose to hide
// or roll a second willingness die, but remains subject to actual
// search time, field difficulty, and being physically at THIS site.
function possibleImmobilePatient(s,b,loc,body,gm=false){
 return !!(s?.mechanicsVersion===2&&!gm&&b&&
  body?.immobile===true&&!body.terminal&&
  ['incapacitated','knocked_out'].includes(body.canonicalCondition)&&
  b.location===s.world?.location&&
  loc?.spawns?.includes(b.species)&&b.owner==null&&
  b.relationship==='wild'&&!s.player?.partnerIds?.includes(b.id)&&
  Number.isInteger(b.sapience)&&b.sapience<=2&&
  E.SPECIES[b.species]?.intelligence!=='sapient'&&
  !['captured','forced','coerced','imprisoned'].includes(
   String(b.relationship).toLowerCase()));
}

function track(s,p={}){
 if(p?.beastId&&s.beasts?.[p.beastId]?.generatedWild)
  return require('./generated-wildlife').track(s,p);
 if(!p||typeof p!=='object'||Array.isArray(p)||
  Object.keys(p).length!==1||typeof p.beastId!=='string')
  throw Error('Searching accepts only a previously witnessed individual beastId, never a chosen location, chance, animal reaction or search result');
 const id=p.beastId,b=s.beasts?.[id],life=b?.individualLife,
  gm=!!b?.gmWild,
  loc=gm?require('./lived-places').location(s):E.LOCATIONS[s.world?.location];
 if(!b||!life||(!life.witnessed?.length&&!gm))
  throw Error(gm?'Only a genuinely witnessed and remembered individual can be sought again':
   'Only a genuinely watched and remembered individual can be sought again');
 if(gm&&!require('./gm-wild-individuals').verify(s,b))
  throw Error('This GM-beast sighting lacks its original species and local wildlife evidence');
 ensure(s,b,null);
 if(!loc||(gm?(loc.biome==='settlement'||!loc.regionId):
   (!Array.isArray(loc.spawns)||!loc.spawns.length)))
  throw Error('A real accessible outdoor wildlife habitat is required for a tracking search');
 if(s.battle||s.encounter)
  throw Error('Finish or safely leave the current encounter before searching for another individual');
 if(s.table?.combatants?.player?.status&&s.table.combatants.player.status!=='ok')
  throw Error('An incapacitated practitioner cannot safely track an animal');
 if(b.owner||s.player.partnerIds?.includes(id)||
  b.relationship!=='wild')
  throw Error('This route is for an independently living wild individual, not a captive or partner');
 // A genuine search can follow immediately after an animal leaves. Time,
 // expenditure, terrain and the animal's agency are the constraints, not a
 // universal invented one-day prohibition on looking for someone again.
 const stamina=C.int(s.player.stamina,'actual tracking Stamina',0,100000),
  combatant=s.table?.combatants?.player;
 if(stamina<TRACK_STAMINA||(combatant&&combatant.stamina<TRACK_STAMINA))
  throw Error('Insufficient actual Stamina for a full field search');
 // The attempt is an honest search in the current *player* location, not
 // a private map query. In particular, a missing individual is no error:
 // the character can only learn that the search did not confirm its presence.
 const start=s.world.minutes,site=s.world.location;
 C.event(s,'world','The player begins a careful search for an individually remembered animal without assuming it is still here.',{
  origin:'remembered-wild-individual-search',beastId:id,site,
  originalWitnessHash:life.source.witnessHash,
  startMinute:start,timeMinutes:TRACK_MINUTES,staminaCost:TRACK_STAMINA,
  noLocationGuarantee:true,noForcedAnimalConsent:true
 });
 const witnessHash=hash(s.log.at(-1));
 // Elapsed time can change the world; decide the animal's actual present
 // location only AFTER any genuine calendar and ecological transitions.
 E.advance(s,TRACK_MINUTES);
 const W=require('../rules/world'),U=require('../rules/unified');
 W.finalizeTime(s,start);
 s.player.stamina=Math.max(0,s.player.stamina-TRACK_STAMINA);
 if(combatant){combatant.stamina=s.player.stamina;U.sync(s,{source:'wounds'});}
 const world=require('./simulation').ensure(s);
 const eco=gm?world.ecosystems?.[loc.regionId]:biome(world,site);
 if(!eco||['forage','water','quality','pressure'].some(k=>
   !Number.isFinite(eco[k])||eco[k]<0||eco[k]>100))
  throw Error('A real saved regional habitat is needed to resolve tracking');
 const dc=eco.pressure>75||eco.quality<30?16:14,
  stat=C.int(s.player.attributes?.wis,'earned tracking Wisdom',1,30),
  skill=C.int(s.player.skills?.survival?.rank,'earned Survival ability',0,5);
 const check=C.check(s,{modifier:Math.floor((stat-10)/2)+2*skill,
  dc,label:'Look for signs of a personally witnessed wild individual',risky:false});
 const rollHash=hash(s.log.at(-1));
 const disposition=Agency.profile(s,b).disposition;
 const availability=clamp(0.58-(disposition==='independent'?0.12:0)-
  (eco.pressure>75?0.12:0)-
  (b.needs?.hunger>=65?0.10:0)-
  (b.needs?.fatigue>=65?0.10:0),0.12,0.72);
 const originalBody=require('../rules/tactical-wildlife-condition').read(s,b);
 const discoveredPatient=check.success&&
  possibleImmobilePatient(s,b,loc,originalBody,gm);
 const independentlyPresent=(!originalBody||originalBody.canOriginalLivingEncounter)&&
  b.location===site&&
  (gm?(b.gmWild.source.regionId===loc.regionId&&
    !!world.ecosystems[loc.regionId]?.speciesWeb?.populations?.[b.species]?.index&&
    eco.forage>0&&eco.water>0):
    (loc.spawns.includes(b.species)&&!b.injuries?.length&&b.condition>=45))&&
  !/terrified|panicked|hostile|fleeing|desperate/i.test(String(b.mood||''))&&
  !['captured','forced','coerced','imprisoned'].includes(String(b.relationship).toLowerCase());
 // A search nowhere near the beast must not move its separate independent
 // RNG stream or affect future off-screen choices. Only an actual verified
 // local search can prompt the animal to decide whether it is seen.
 const creatureResponse=check.success&&independentlyPresent?draw(life):null,
  found=discoveredPatient||
   (creatureResponse!==null&&creatureResponse<availability);
 life.searchAttempts||=[];
 life.searchAttempts.push({day:Math.floor(s.world.minutes/DAY),site,
  beastId:id,worldMinute:s.world.minutes,found,
  ...(discoveredPatient?{patientOnly:true,
   noIndependentAnimalChoiceWhenImmobile:true}:{}),
  checkRollHash:rollHash,searchWitnessHash:witnessHash});
 if(life.searchAttempts.length>24)life.searchAttempts.shift();
 // No repetitive free checks: each further attempt requires actual field
 // time and stamina, and cannot erase the previous outcome.
 let message='No confirmed meeting with the remembered animal follows this search; its current whereabouts and intentions remain unknown.';
 if(found&&discoveredPatient){
  b.away=false;
  b.habitatExposure||={};b.habitatExposure[site]=1;
  // No invented precise range, animal mood, hostility or cooperation.
  // This is an observed immobile patient, NOT an available target.
  s.encounter={beastId:id,observed:false,approaches:0,
   threat:false,patientOnly:true};
  const mood='still',
   wording='You find a wild '+E.SPECIES[b.species].name+
    ' near '+loc.name+'. It appears '+mood+
    '. It has not agreed to approach or partner with you.';
  C.event(s,'encounter',wording,{
   origin:SOURCE,beastId:id,species:b.species,location:site,
   mood,previouslyWitnessed:true,patientOnly:true,
   personallyFoundAtSameSite:true,noMeasuredDistanceInferred:true,
   noMedicalAidOrConsentEstablished:true,
   originalSearchWitnessHash:witnessHash,originalPlayerCheckHash:rollHash});
  const ev=s.log.at(-1);
  s.encounter.patientWitnessSeal=hash(ev);
  const record={origin:'genuine-reencounter',beastId:id,
    location:site,worldMinute:s.world.minutes,
    originalSourceHash:life.sourceHash,
    encounterHash:s.encounter.patientWitnessSeal,patientOnly:true,
    searchWitnessHash:witnessHash,checkRollHash:rollHash,
    originalEncounterEvent:structuredClone(ev)};
  life.returnEncounters||=[];life.returnEncounters.push(record);
  if(life.returnEncounters.length>20)life.returnEncounters.shift();
  memory(life,{type:'observed-return',day:Math.floor(s.world.minutes/DAY),
   location:site,observed:true,patientOnly:true,sourceHash:hash(record)});
  message='The search reveals the same injured, motionless animal at this real place. Its presence is confirmed, but no touch, treatment, consent or immediate safety follows.';
 }else if(found){
  const distanceMetres=2+Math.floor(draw(life)*16);
  const mood=eco.pressure>80?'wary':
   disposition==='independent'?'reserved':String(b.mood||'watchful');
  const threat=eco.pressure>93&&creatureResponse<.14;
  b.mood=mood;b.away=false;
  b.habitatExposure||={};b.habitatExposure[site]=1;
  // A GM species without measured combat/cognition is still just a safe,
  // distant *sighting*: it cannot become a combat or bond encounter.
  if(!gm)s.encounter={beastId:id,observed:false,approaches:0,
   threat,distanceMetres};
  const wording=gm?
   'You recognise '+b.gmWild.source.marker+' near '+loc.name+
    ' at a distance; it has made no commitment to approach.':
   'You find a wild '+E.SPECIES[b.species].name+
    ' near '+loc.name+'. It appears '+mood+
    '. It has not agreed to approach or partner with you.';
  C.event(s,'encounter',wording,{origin:gm?
   require('./gm-wild-individuals').SOURCE:SOURCE,
   beastId:id,species:b.species,location:site,mood,
   distanceMetres,previouslyWitnessed:true,
   ...(gm?{noCombatOrBondEncounter:true,firstSightingSeal:b.gmWild.seal}:{})});
  const ev=s.log.at(-1);
  const record={origin:'genuine-reencounter',beastId:id,
   location:site,worldMinute:s.world.minutes,distanceMetres,
   originalSourceHash:life.sourceHash,encounterHash:hash(ev)};
  life.returnEncounters||=[];life.returnEncounters.push(record);
  if(life.returnEncounters.length>20)life.returnEncounters.shift();
  memory(life,{type:'observed-return',day:Math.floor(s.world.minutes/DAY),
   location:site,observed:true,sourceHash:hash(record)});
  message='You recognise the individual animal from your earlier observation. It remains free to approach, ignore or withdraw; its feelings and other private history are not established.';
 }
 C.event(s,'beast',message,{origin:'remembered-wild-individual-search-result',
  beastId:id,found,searchWitnessHash:witnessHash,
  checkRollHash:rollHash,
  ...(s.mechanicsVersion===2?{
   patientSighting:discoveredPatient,
   noIndependentAnimalChoiceWhenImmobile:discoveredPatient,
   noTreatmentOrConsentOnDiscovery:true
  }:{}),
  noAutomaticPartnership:true,
  noUnseenLocationDisclosure:true});
 return {searched:true,found,beastId:id,check,minutes:TRACK_MINUTES,
  staminaSpent:TRACK_STAMINA,message,encounterContinues:found&&!gm,
  ...(s.mechanicsVersion===2?{
   patientSighting:discoveredPatient,
   noIndependentAnimalChoiceWhenImmobile:discoveredPatient,
   noTreatmentOrConsentOnDiscovery:true
  }:{}),
  ...(gm?{distantSightingOnly:found,noCombatOrBondEncounter:true}:{}),
  noGuaranteedReturn:true,noAutomaticBond:true,
  hiddenMovementNotRevealed:true};
}

// Read-only actual presence bridge for the original canonical injury owner.
function currentVerifiedWild(s,id){
 if(typeof id!=='string'||s?.battle||s.encounter?.beastId!==id)return false;
 try{return originalEncounter(s,{safetyAction:true}).b.id===id;}
 catch{return false;}
}
module.exports={currentVerifiedWild,identitySpecies,SOURCE,WATCH_MINUTES,SIGNAL_MINUTES,OFFER_MINUTES,TRACK_MINUTES,TRACK_STAMINA,watch,giveSpace,offerFood,status,memories,track,sixday,offerWoundedWildFood,
 _debug:{hash,originalEncounter,ensure,draw,sourcedSpaceResponse,
  replayWatchAction,replayMeasuredWildRange,
  possibleImmobilePatient,verifiedImmobilePatientEncounter}};
