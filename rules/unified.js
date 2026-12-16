'use strict';
// Private chat runtime compatibility layer. A single wound record is authoritative
// for all NEW combat; historical HP totals are preserved as legacy context only.
const E=require('../engine.js');
const C=require('./core');
const B=require('./build');
const Combat=require('./combat');
const W=require('./world');
const MODEL='wounds-v1';
const abil=(p,k)=>Math.floor(((p.attributes?.[k]??10)-10)/2);
const isInjured=c=>c.wounds.some(n=>n>0)||c.status!=='ok';
function state(s){ const t=s.table||(s.table={});t.combatants||={};return t; }
function playerProfile(s){
 const p=s.player,combatRank=Math.min(5,p.skills?.combat?.rank||0);
 const attrs={vigor:abil(p,'con'),agility:abil(p,'dex'),wits:abil(p,'wis'),will:abil(p,'wis'),might:abil(p,'str')};
 const derived=B.humanStats(attrs,{skills:{Melee:combatRank},soulPhase:p.soul?.phase||0});
 // The old starting stamina is preserved: changing it would rewrite the campaign.
 return {name:p.name,toughness:derived.toughness,defense:derived.defense,vigor:attrs.vigor,will:attrs.will,
   stamina:p.stamina,boxes:derived.boxes,wpr:0};
}
function ensurePlayer(s){
 const t=state(s);if(t.combatants.player){
   if(t.healthModel && t.healthModel!==MODEL)throw Error('Incompatible combat model');
   t.healthModel=MODEL;return {created:false,combatant:Combat.publicCombatant(t.combatants.player)};
 }
 const p=s.player;
 if(!Number.isInteger(p.health)||!Number.isInteger(p.maxHealth)||p.maxHealth<=0||p.health<0||p.health>p.maxHealth)throw Error('Legacy health is invalid');
 if(p.health!==p.maxHealth)throw Error('Legacy HP injury has no honest automatic wound conversion; record an adjudicated migration before combat');
 if(s.battle)throw Error('Legacy HP battle already underway; resolve or adjudicate it before switching models');
 const c=Combat.makeCombatant(playerProfile(s));
 t.combatants.player=c;t.healthModel=MODEL;t.legacyHealth={current:p.health,max:p.maxHealth};
 return {created:true,combatant:Combat.publicCombatant(c)};
}
// Source-witnessed ENTRY to the existing human wound combat owner, not an
// alternative NPC combat engine. A living person's privately derived natural
// baseline only becomes an unarmed, unarmoured CURRENT combatant when the GM's
// real same-scene observation establishes absence of wounds and equipment.
// Older/unknown condition never becomes a fabricated clean health bar.
function linkWitnessedHuman(s,{npcId,witness,...extras}={}){
 if(Object.keys(extras).length||typeof npcId!=='string'||
  !/^emergent:person_[0-9]+$/.test(npcId)||
  typeof witness!=='string'||witness.trim().length===0||
  witness.length>800)
  throw Error('A genuine existing independent person and current physical witness are required; no stat selection');
 const Realm=require('../world/simulation'),
  People=require('../world/emergent-people'),
  Presence=require('../world/person-presence'),
  Mechanics=require('../world/person-mechanical-foundations'),
  Crypto=require('node:crypto'),
  hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const w=Realm.peek(s),p=w.emergentPeople?.people?.[npcId.slice('emergent:'.length)];
 if(!p||p.actorId!==npcId||!People.verify(w,p)||
  p.birthSource?.mechanicalFoundationVersion!==(s.mechanicsVersion===2?2:1)||
  !Mechanics.verify(w,p))
  throw Error('Original source-sealed living adult physical foundation required');
 // Unknown GM-authored age stays unknown. Candidate-only adulthood may be
 // proven by a same-minute typed physical witness; age is NOT inferred from
 // profession, name, player assertion or a legacy descriptive shortcut.
 if(!['adult, exact birthday not established','not established'].includes(p.ageBand)||
  p.status!=='active'||
  (s.mechanicsVersion!==2&&(p.career?.safetyIncidents?.length||0)>0))
  throw Error('Unresolved age, current recovery or original v1 workplace injury cannot be converted into uninjured combat condition');
 // Candidate v2: a prior witnessed safety event is not itself a current
 // wound. Require the original same-minute healthy physical witness below;
 // recovering people remain ineligible. V1 keeps its exact old restriction.
 if(p.knownTechniques?.length||p.practicedDisciplines?.length)
  throw Error('Legacy technique or power entries require original source adjudication');
 const day=Math.floor(s.world.minutes/1440),minute=s.world.minutes%1440,
  local=Presence.resolve(w,npcId,s.world.location,day,minute);
 if(!local?.presence||local.presence.originHash!==p.originHash||
  local.presence.location!==s.world.location)
  throw Error('Current independent physical presence and shift provenance required');
 // Prefer original typed GM observation to reading English keywords.
 // The GM may describe the living person using any natural prose,
 // including gestures, nicknames or silence. Mechanical wound entry
 // still requires explicitly established ACTUAL healthy/unarmed/
 // unarmoured current state, genuine same-minute original presence,
 // and the already verified individual mechanical baseline. A general
 // statement that someone "looks fine" is not proof of hidden health.
 const observed=s.log?.findLast(ev=>
  ev?.type==='story'&&ev.text===witness&&
  ev.day===E.day(s)&&ev.time===E.clock(s)&&
  ev.details?.origin==='gm-witnessed-original-human-physical-baseline-v1'&&
  ev.details?.actorId===npcId&&
  // The original owner already establishes body, current presence and time.
  // GM scene evidence supplies actual physical observations, not hashes.
  // When an earlier verbose witness supplied any optional source identity,
  // verify it rather than discarding an existing contradiction.
  (ev.details?.individualOriginHash===undefined||
   ev.details.individualOriginHash===p.originHash)&&
  (ev.details?.foundationSeal===undefined||
   ev.details.foundationSeal===p.mechanicalFoundation.seal)&&
  (ev.details?.originalShiftHash===undefined||
   ev.details.originalShiftHash===local.presence.hash)&&
  (ev.details?.location===undefined||
   ev.details.location===s.world.location)&&
  (ev.details?.worldMinute===undefined||
   ev.details.worldMinute===s.world.minutes)&&
  ev.details?.actuallyEstablishedUninjured===true&&
  ev.details?.actuallyEstablishedUnarmed===true&&
  ev.details?.actuallyEstablishedUnarmoured===true);
 const scene=s.chatRuntime?.scene;
 const legacy=typeof scene==='string'&&scene.includes(witness)&&
  witness.includes(p.name)&&
  /uninjured/i.test(witness)&&
  /unarmed/i.test(witness)&&
  /unarmoured/i.test(witness);
 if(!observed&&!legacy)
  throw Error('A current original scene or GM-attested physical baseline must establish this actual adult has no present wounds, weapon or armour; narrative keywords alone are not required');
 const adultByFoundation=p.ageBand==='adult, exact birthday not established',
  adultByTypedWitness=s.mechanicsVersion===2&&
   p.origin===People.GM_ORIGIN&&p.ageBand==='not established'&&
   observed?.details?.actuallyEstablishedAdult===true;
 if(!adultByFoundation&&!adultByTypedWitness)
  throw Error('An actual adult physical body requires an established adult source; GM profession or appearance alone cannot manufacture age');
 if(s.battle||s.encounter)
  throw Error('Cannot introduce a clean NPC wound state during an unresolved encounter');
 const foundation=p.mechanicalFoundation.baselineAttributes,
  abil=k=>Math.floor((foundation[k]-10)/2),
  attrs={vigor:abil('con'),agility:abil('dex'),wits:abil('wis'),
   will:abil('wis'),might:abil('str')},
  base=B.humanStats(attrs,{skills:{Melee:0},size:'Medium'});
 if(!Number.isInteger(base.stamina)||base.stamina<0)
  throw Error('The original human stamina formula has no legal baseline for this individual; physical adjudication required');
 const id='npc_'+p.id,t=s.table,old=t?.combatants?.[id];
 if(old){
  if(old.npcOrigin?.actorId!==npcId||
   old.npcOrigin?.individualOriginHash!==p.originHash||
   old.npcOrigin?.foundationSeal!==p.mechanicalFoundation.seal)
   throw Error('Existing NPC combatant does not match original source identity');
  return {created:false,id,npcId,
   observed:Combat.observedCombatant(old),
   existingWoundsPreserved:true,noRoll:true};
 }
 if(t?.healthModel&&t.healthModel!==MODEL)
  throw Error('Conflicting original wound model cannot be replaced');
 const proof={origin:'source-witnessed-original-human-wound-entry-v1',
  actorId:npcId,individualOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,
  originalShiftHash:local.presence.hash,
  location:s.world.location,worldMinute:s.world.minutes,
  sceneWitnessHash:hash(witness),
  ...(observed?{originalTypedPhysicalWitnessHash:hash(observed)}:{}),
  size:'Medium',
  ...(adultByTypedWitness?{originalTypedWitnessAdult:true}:{}),
  originalUnarmouredHumanBaseline:true,
  noInferredCombatRankTechniqueOrEquipment:true,
  occupationalFatigueNotConvertedIntoWoundDamage:true};
 // Combat.register is the actual original combatant owner; no duplicate
 // health/stamina or second personal development record is created.
 const registered=Combat.register(s,{id,name:p.name,
  toughness:base.toughness,defense:base.defense,
  vigor:attrs.vigor,will:attrs.will,stamina:base.stamina,
  boxes:base.boxes,offM:0,durM:0});
 s.table.healthModel=MODEL;
 s.table.combatants[id].npcOrigin={...proof,seal:hash(proof)};
 C.event(s,'ruling',
  'A physically present independent adult is now subject to the original wound combat model; actual injuries and future power require their original owners.',{
   npcId,id,sourceHash:hash(proof),originalShiftHash:proof.originalShiftHash,
   noStatSelection:true,noRanksOrEquipmentGranted:true});
 return {created:registered.registered,id,npcId,
  observed:Combat.observedCombatant(s.table.combatants[id]),
  noRoll:true,noUnverifiedPowerOrGear:true};
}
// The ORIGINAL wound combatant is the authoritative current physical
// condition for a source-linked emergent adult. A world tick cannot turn
// that person's combat injuries into ordinary fatigue or a free recovery.
// Pure internal read: no rerolls, health creation, wound repair or public data.
function currentNpcWoundCondition(s,actorId){
 if(typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Original source-linked emergent person ID required');
 const id='npc_'+actorId.slice('emergent:'.length),
  combatant=s.table?.combatants?.[id];
 if(!combatant)return null; // Older independent people have no wound model.
 if(s.table.healthModel!==MODEL)
  throw Error('Original NPC and player wound owners conflict');
 const w=require('../world/simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId.slice('emergent:'.length)],
  People=require('../world/emergent-people'),
  Mechanics=require('../world/person-mechanical-foundations'),
  Crypto=require('node:crypto'),
  hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
  proof=combatant.npcOrigin;
 if(!p||p.actorId!==actorId||!People.verify(w,p)||
  !Mechanics.verify(w,p)||!proof||
  proof.origin!=='source-witnessed-original-human-wound-entry-v1'||
  proof.actorId!==actorId||
  proof.individualOriginHash!==p.originHash||
  proof.foundationSeal!==p.mechanicalFoundation.seal)
  throw Error('NPC wound state is not bound to its original independent person');
 const {seal,...source}=proof;
 if(seal!==hash(source))
  throw Error('Original NPC combat physical-entry source was altered');
 if(combatant.name!==p.name||
  !Number.isInteger(combatant.stamina)||combatant.stamina<0||
  !Number.isInteger(combatant.maxStamina)||
  combatant.maxStamina<0||combatant.stamina>combatant.maxStamina||
  !Array.isArray(combatant.boxes)||combatant.boxes.length!==3||
  !Array.isArray(combatant.wounds)||combatant.wounds.length!==3||
  combatant.boxes.some(v=>!Number.isInteger(v)||v<1||v>20)||
  combatant.wounds.some((v,i)=>!Number.isInteger(v)||v<0||
   v>combatant.boxes[i])||
  !['ok','dead','dying','incapacitated','knocked_out','fled'].includes(
   combatant.status))
  throw Error('Invalid original human wound record; no independent activity permitted');
 const existingWounds=combatant.wounds.some(n=>n>0),
  unable=combatant.status!=='ok'||existingWounds||
   combatant.stamina===0;
 return {source:'rules/combat.js',actorId,combatantId:id,
  originalEntrySeal:seal,observed:Combat.observedCombatant(combatant),
  workAndOrdinaryPracticeBlocked:unable,
  hasUnresolvedWounds:existingWounds,
  terminal:combatant.status==='dead',
  originalConditionStatus:combatant.status,
  noAutomaticWoundHealingOrSkillAward:true};
}
function migrateLegacy(s,{wounds,reason}={}){
 const t=state(s),p=s.player;
 if(t.combatants.player)throw Error('Wound model already exists');
 if(!Array.isArray(wounds)||wounds.length!==3||wounds.some(x=>!Number.isInteger(x)||x<0))throw Error('Wound boxes [Light, Serious, Critical] required');
 if(typeof reason!=='string'||reason.trim().length<12||reason.length>300)throw Error('Migration requires a documented, player-visible ruling');
 const c=Combat.makeCombatant(playerProfile(s));
 if(wounds.some((n,i)=>n>c.boxes[i]))throw Error('Migration exceeds wound box capacities');
 c.wounds=[...wounds];t.combatants.player=c;t.healthModel=MODEL;
 t.legacyHealth={current:p.health,max:p.maxHealth,adjudication:reason};
 C.event(s,'ruling','Legacy injury was reconciled to wound boxes by an explicit GM ruling: '+reason,{wounds});
 return {migrated:true,wounds:[...wounds],legacyHealth:t.legacyHealth};
}
function ensureBeast(s,{beastId,toughness,defense,vigor=0,will=0,stamina,boxes,offM=0,durM=0,sapience=null}={}){
 if(typeof beastId!=='string'||!s.beasts?.[beastId])throw Error('Beast must exist in the campaign');
 const b=s.beasts[beastId],id='beast:'+beastId,t=state(s);
 if(t.combatants[id])return {created:false,id,combatant:Combat.publicCombatant(t.combatants[id])};
 // Species data in the legacy prototype lacks wound-relevant size, hide and traits.
 // Require GM-verified derived stats rather than guessing from a rarity label.
 if(toughness===undefined||defense===undefined||stamina===undefined)throw Error('Verified beast combat profile required; do not guess size, hide, T or Defense');
 if(b.hp!==undefined&&b.maxHp!==undefined&&b.hp!==b.maxHp)throw Error('Legacy beast HP injury requires explicit adjudication before wound conversion');
 if(b.sapience!==undefined && Number.isInteger(b.sapience) && sapience!==b.sapience)throw Error('Sapience conflicts with established beast record');
 const c=Combat.makeCombatant({name:b.name,toughness,defense,vigor,will,stamina,boxes,offM,durM,sapience});
 t.combatants[id]=c;b.combatId=id;b.combatModel=MODEL;
 return {created:true,id,combatant:Combat.observedCombatant(c)};
}
function sync(s,{source='wounds'}={}){
 const c=s.table?.combatants?.player;
 if(!c)return {synced:false};
 if(source==='legacy'){
   // Travel and world updates change legacy stamina, which becomes the wound pool.
   c.stamina=Math.min(c.maxStamina,Math.max(0,s.player.stamina));
 }else if(source==='wounds')s.player.stamina=c.stamina;
 else throw Error('Unknown stamina sync direction');
 if(s.table.healthModel!==MODEL)throw Error('Conflicting health models');
 return {synced:true,stamina:s.player.stamina,wounds:[...c.wounds],status:c.status};
}
function status(s){
 const c=s.table?.combatants?.player;
 if(!c)return {model:'legacy-hp',legacyHp:s.player.health,maxHp:s.player.maxHealth,requiresMigration:s.player.health!==s.player.maxHealth};
 const d=Combat.publicCombatant(c);
 return {model:MODEL,...d,legacyHp:'historical only',needsTreatment:isInjured(c)};
}
const SHELTER_LIFETIME=6*1440;
function verifiedShelter(s,id,hours){
 if(s.mechanicsVersion===2&&
  (s.table?.activeTacticalPursuit||s.battle||s.encounter))
  throw Error('A previously surveyed camp is not protected from the currently unresolved individual opponent or actual conflict');
 if(typeof id!=='string'||!/^[a-z][a-z0-9_-]{3,60}$/.test(id))
  throw Error('Wild-country sleep requires an existing source-recorded shelter ID');
 const site=s.table?.sleepShelters?.[id],now=s.world.minutes;
 if(!site||site.id!==id||site.location!==s.world.location||
    site.knownToPlayer!==true||site.safe!==true||
    typeof site.name!=='string'||site.name.trim().length<3||
    typeof site.source!=='string'||site.source.trim().length<18||
    !Number.isInteger(site.worldMinute)||site.worldMinute<0||site.worldMinute>now||
    !Number.isInteger(site.validUntilMinute)||
    site.validUntilMinute<=site.worldMinute||
    site.validUntilMinute-site.worldMinute>SHELTER_LIFETIME||
    site.validUntilMinute<now+hours*60)
  throw Error('A current witnessed, truly sheltered and secure campsite for the full sleep interval is required');
 // New engine-scouted field camps must preserve their actual roll and
 // observed terrain source. Legacy GM-authored sites remain compatible.
 if(/^fieldcamp_/.test(id))
  require('./wilderness-camp').valid(s,site);
 return site;
}
function shelterStatus(s){
 const loc=require('../world/lived-places').location(s),
  presentThreat=!!(s.mechanicsVersion===2&&
   (s.table?.activeTacticalPursuit||s.encounter||s.battle));
 if(loc?.biome==='settlement')return {settlementShelter:true,available:[],
  ...(s.mechanicsVersion===2?{presentThreat,restCanBegin:!presentThreat,
   noGuaranteedFutureSafety:true}:{})};
 const found=[];
 for(const [id,site] of Object.entries(s.table?.sleepShelters||{})){
  try{
   const verified=verifiedShelter(s,id,8);
   found.push({shelterId:id,name:verified.name,validUntilMinute:verified.validUntilMinute});
  }catch{}
 }
 return {settlementShelter:false,available:found.slice(0,20),
  ...(s.mechanicsVersion===2?{presentThreat,restCanBegin:!presentThreat&&found.length>0,
   noGuaranteedFutureSafety:true}:{})};
}
function sleep(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||
    Object.keys(params).some(k=>!['hours','shelterId'].includes(k)))
  throw Error('Shelter safety is a saved world fact, not caller-supplied shelterVerified or shelterSource');
 const {hours=8,shelterId}=params;
 // Only a full night unlocks night-scale resources, wound recovery and
 // another genuine encounter Recover use. Short rests need separate rules.
 C.int(hours,'sleep hours',8,12);if(s.battle||s.encounter||
  s.mechanicsVersion===2&&s.table?.activeTacticalPursuit)
  throw Error('Cannot complete an overnight rest while an actual wild opponent remains in pursuit or combat');
 const loc=require('../world/lived-places').location(s);
 if(loc?.biome!=='settlement')verifiedShelter(s,shelterId,hours);
 else if(shelterId!==undefined)throw Error('A wilderness shelter ID does not apply to normal settlement sleep');
 // A formed Hollow-Crown's original earned detached architecture, not a
 // caller-supplied maximum or environmental window, bounds ordinary rest.
 const hollow=require('./arcane-hollow-crown').playerAnatomy(s);
 if(hollow)require('./arcane-early-capability').permanent(s);
 ensurePlayer(s);const c=s.table.combatants.player;
 if(['dying','dead','incapacitated'].includes(c.status))throw Error('A seriously injured person needs treatment, not unattended sleep');
 const before=E.day(s),beforeMinute=s.world.minutes,
  startingWeather=s.world.weather,originalRestStamina=s.player.stamina;
 if(s.mechanicsVersion===2&&c.stamina!==originalRestStamina)
  throw Error('Candidate night requires the original synchronized physical and wound-model Stamina');
 const metabolic=s.mechanicsVersion===2?require('./candidate-metabolic-work'):null;
 const cooling=metabolic?.beforeNight(s,s.world.location,hours);
 E.advance(s,hours*60);
 // Overnight recovery also advances independent world ticks, ecology and
 // organisations; the older rest path skipped this important causal step.
 require('./world').finalizeTime(s,beforeMinute);
 // The full time really passed. New witnessed storm or ongoing original
 // danger can defeat the completed-night condition, not erase the world
 // clock or grant the night healing anyway.
 if(s.mechanicsVersion===2&&loc?.biome!=='settlement'&&(
  s.battle||s.encounter||s.table?.activeTacticalPursuit||
  (/storm|gale|flood|downpour|blizzard|whiteout/i.test(String(s.world.weather||''))&&
   s.world.weather!==startingWeather))){
  // Engine.daily retains the old v1 +5 Stamina for each midnight.
  // A v2 *failed* restorative night cannot hide that as free recovery.
  // Reject unrelated source events rather than erasing an actual cost.
  const elapsedMidnights=E.day(s)-before,
   pureCalendar=Math.min(s.player.maxStamina,originalRestStamina+5*elapsedMidnights);
  if(!Number.isInteger(elapsedMidnights)||elapsedMidnights<0||elapsedMidnights>1||
   s.player.stamina!==pureCalendar||c.stamina!==originalRestStamina)
   throw Error('Another actual Stamina event during interrupted rest requires its own original source');
  s.player.stamina=originalRestStamina;
  sync(s,{source:'wounds'});
  C.event(s,'world','The original night interval passes, but newly established severe weather or nearby hostility prevents an uninterrupted restorative wilderness night.',{
   origin:'v2-original-shelter-night-interruption',
   actualMinutesElapsed:hours*60,sourceLocation:s.world.location,
   witnessedWeatherBefore:startingWeather,witnessedWeatherAfter:s.world.weather,
   calendarStaminaCreditCancelled:pureCalendar-originalRestStamina,
   originalStaminaPreserved:originalRestStamina,
   noInventedDamageOrAttacker:true,noFullNightRecovery:true});
  if(cooling)metabolic.afterNight(s,cooling);
  return {restInterrupted:true,elapsedMinutes:hours*60,
   actualWorldTicks:true,noFullNightRecovery:true,
   calendarStaminaCreditCancelled:pureCalendar-originalRestStamina,
   noFreeWoundHealingOrResourceRefill:true,
   noFutureSafetyGuaranteed:true};
 }
 // Rest restores exertion and energy, but does not magically erase Serious/Critical injuries.
 Combat.completedNight(s,'player');s.player.stamina=c.stamina;
 s.player.qi=s.mechanicsVersion===2&&s.campaign?.constitutionCatalogueVersion>=7?
  s.player.qi+require('./meridian-shared-original-sea').nightRestored(s,'player',s.player.qi,s.player.maxQi,10):
  Math.min(s.player.maxQi,s.player.qi+10);
 s.player.mana=Math.min(s.player.maxMana,s.player.mana+12);
 // The genuine Phase I Soul reservoir recovers slowly through real night
 // rest. An unawakened soul receives no free supernatural reservoir.
 if(s.player.soul?.phase>=1&&
    Number.isInteger(s.player.soul.maxReserve)&&
    s.player.soul.maxReserve>0&&
    Number.isInteger(s.player.soul.reserve)&&
    s.player.soul.reserve>=0&&
    s.player.soul.reserve<=s.player.soul.maxReserve)
   s.player.soul.reserve=Math.min(s.player.soul.maxReserve,
    s.player.soul.reserve+3);
 if(cooling)metabolic.afterNight(s,cooling);
 // Combat.completedNight above heals exactly one original Light wound.
 return {sleptHours:hours,dayBefore:before,dayAfter:E.day(s),wounds:[...c.wounds],stamina:c.stamina,qi:s.player.qi,mana:s.player.mana,
  ...(s.mechanicsVersion===2?{restInterrupted:false,noFutureSafetyGuaranteed:true}:{})};
}
// The existing Combat owner applies an actual completed night; a separate
// NPC energy pool or an invented off-screen overnight interval is forbidden.
const npcNightHash=x=>require('node:crypto').createHash('sha256').
 update(JSON.stringify(x)).digest('hex');
function verifyNpcNightHistory(s,actorId){
 const w=require('../world/simulation').peek(s),
  p=w?.emergentPeople?.people?.[actorId?.slice('emergent:'.length)],
  People=require('../world/emergent-people');
 if(!p||p.actorId!==actorId||!People.verify(w,p))
  throw Error('Original independent person identity required');
 const entries=p.originalOvernightRestDecisions;
 if(entries===undefined)return true;
 if(!Array.isArray(entries)||entries.length>90)return false;
 let previousDay=-1;
 for(const row of entries){
  const q=row?.source,r=row?.result;
  if(!q||row.sourceHash!==npcNightHash(q)||
   !People.verifyOriginalNightChoice(q)||
   q.actorId!==actorId||q.individualOriginHash!==p.originHash||
   q.day<=previousDay||q.startMinute>s.world.minutes||
   !r||r.accepted!==q.accepted||
   r.elapsedMinutes!==(q.accepted?480:5)||
   r.endedMinute!==q.startMinute+r.elapsedMinutes||
   r.endedMinute>s.world.minutes||
   r.noUnverifiedPowerOrClinicalTreatment!==true)
   return false;
  if(q.accepted){
   if(!Array.isArray(r.woundsBefore)||r.woundsBefore.length!==3||
    r.woundsBefore.some(v=>!Number.isInteger(v)||v<0)||
    !Array.isArray(r.woundsAfter)||r.woundsAfter.length!==3||
    r.woundsAfter[0]!==Math.max(0,r.woundsBefore[0]-1)||
    r.woundsAfter[1]!==r.woundsBefore[1]||
    r.woundsAfter[2]!==r.woundsBefore[2]||
    !Number.isInteger(r.staminaBefore)||r.staminaBefore<0||
    !Number.isInteger(r.maximumStamina)||r.maximumStamina<1||
    r.staminaBefore>r.maximumStamina||
    r.staminaAfter!==r.maximumStamina||
    r.originalCombatEntrySeal!==q.originalCombatEntrySeal)
    return false;
  }else if(r.woundsBefore!==null||r.woundsAfter!==null||
    r.staminaBefore!==null||r.staminaAfter!==null||
    r.maximumStamina!==null)return false;
  previousDay=q.day;
 }
 return true;
}
function witnessedNpcNightSleep(s,{actorId,witness,...extras}={},originalVisitor=null){
 if(Object.keys(extras).length||
  typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  typeof witness!=='string'||witness.trim().length===0||witness.length>700)
  throw Error('An actual witnessed sleeping opportunity for an independent person is required');
 if(s.battle||s.encounter)
  throw Error('Cannot sleep during an unresolved encounter');
 const Realm=require('../world/simulation'),People=require('../world/emergent-people'),
  Presence=require('../world/person-presence'),
  LivedPlaces=require('../world/lived-places'),
  w=Realm.peek(s),
  p=w?.emergentPeople?.people?.[actorId.slice('emergent:'.length)],
  condition=currentNpcWoundCondition(s,actorId),
  c=condition&&Combat.get(s,condition.combatantId);
 if(!p||p.actorId!==actorId||!People.verify(w,p)||
  p.status!=='active'||!c||c.status!=='ok'||
  p.ageBand!=='adult, exact birthday not established')
  throw Error('A genuine active adult with legal original wound condition must rest');
 if(!verifyNpcNightHistory(s,actorId))
  throw Error('Original person rest receipts are altered');
 const start=s.world.minutes,minute=start%1440,day=Math.floor(start/1440),
  site=originalVisitor?.site??s.world.location,
  place=LivedPlaces.location(s,site),
  actualVisitor=originalVisitor?require('./independent-original-visitor-night-rest').
   context(s,actorId,start):null;
 // Home and physically visited settlement rest share the SAME Combat
 // night, original personal RNG, elapsed time and source ledger. A remote
 // visitor must have a separate already witnessed safe room and signed
 // original visit. A location string is not a new place or free lodging.
 if(place?.biome!=='settlement'||(!originalVisitor&&place.regionId!==p.regionId)||
  originalVisitor&&(!actualVisitor||actualVisitor.site!==site||
   actualVisitor.pos.sourceHash!==originalVisitor.arrivalSeal||
   actualVisitor.presence.hash!==originalVisitor.presenceHash||
   !Number.isInteger(originalVisitor.witnessIndex)))
  throw Error('An unknown or remote sleeping place does not establish safe shelter');
 if(minute<16*60||minute>17*60+30)
  throw Error('A current witnessed evening start and full overnight interval are required');
 const presence=Presence.resolve(w,actorId,site,day,minute);
 if(!presence?.presence||
  (originalVisitor?presence.presence.hash!==actualVisitor.presence.hash||
   presence.presence.source!==require('./independent-sapient-terrestrial-journey').VISITOR:
   presence.presence.hash!==p.shift?.hash)||
  presence.presence.originHash!==p.originHash)
  throw Error('The actual person must be physically witnessed before resting');
 // Narrative language is not a mechanical permission list. For a real
 // travelling visitor, the typed, current original room event is already
 // signed to the actual person, arrival, room and instant. Ordinary local
 // witnessed rest retains its current scene link and canonical presence.
 const actualRoomWitness=originalVisitor?
  require('./independent-original-visitor-night-rest').witnessedRoom(
   s,p,site,actualVisitor.pos,actualVisitor.presence,
   originalVisitor.witnessEvent,start):null;
 if(originalVisitor?
   (!actualRoomWitness||originalVisitor.witnessEvent.text!==witness):
   !s.chatRuntime?.scene?.includes(witness))
  throw Error('A true current individual and independently witnessed safe night are required');
 if(p.originalOvernightRestDecisions?.some(row=>row.source?.day===day))
  throw Error('The same person already answered a sleep opportunity tonight');
 if((p.originalOvernightRestDecisions||[]).length>=90)
  throw Error('Old overnight decisions need source reconciliation');
 const response=People.considerOriginalOvernightSleep(w,p,{
  startMinute:start,location:site,
  sourceShiftHash:presence.presence.hash,
  sceneWitnessHash:npcNightHash(witness),
  originalCombatEntrySeal:c.npcOrigin.seal});
 const wounds=[...c.wounds],stamina=c.stamina,
  maximum=c.maxStamina,
  minutes=response.source.accepted?480:5;
 // A personally witnessed night may cross the same date boundary at which
 // the independent daily-life scheduler chooses its own rest. That is ONE
 // overlapping eight-hour sleep, never two independent nights or two Qi
 // recoveries. Hold a transient verified internal overlap marker only while
 // the existing world tick executes, then remove it before checkpointing.
 if(s.table.originalNpcNightInProgress)
  throw Error('An original witnessed independent night is already in progress');
 s.table.originalNpcNightInProgress={
  actorId,day,sourceHash:response.sourceHash,accepted:response.source.accepted};
 try{
  E.advance(s,minutes);W.finalizeTime(s,start);
 }finally{delete s.table.originalNpcNightInProgress;}
 if(response.source.accepted)Combat.completedNight(s,condition.combatantId);
 const result={accepted:response.source.accepted,elapsedMinutes:minutes,
  endedMinute:s.world.minutes,
  originalCombatEntrySeal:c.npcOrigin.seal,
  woundsBefore:response.source.accepted?wounds:null,
  woundsAfter:response.source.accepted?[...c.wounds]:null,
  staminaBefore:response.source.accepted?stamina:null,
  staminaAfter:response.source.accepted?c.stamina:null,
  maximumStamina:response.source.accepted?maximum:null,
  noUnverifiedPowerOrClinicalTreatment:true};
 p.originalOvernightRestDecisions||=[];
 p.originalOvernightRestDecisions.push({
  source:response.source,sourceHash:response.sourceHash,result});
 if(originalVisitor){
  require('./independent-original-visitor-night-rest').record(s,p,
   p.originalOvernightRestDecisions.at(-1),originalVisitor);
 }
 // The same verified original eight-hour physical sleep may also replenish
 // genuinely earned, previously spent individual Qi. No new sleep interval,
 // source claim, Mana, technique, species organ or supernatural rank.
 const restoredQi=response.source.accepted?
  (require('../world/independent-meridian-night-qi').
    afterWitnessedNight(s,p,p.originalOvernightRestDecisions.at(-1))?.restoredQi||0):0;
 const restoredMana=s.mechanicsVersion===2&&response.source.accepted?
  (require('../world/independent-arcane-night-mana').afterWitnessedNight(s,p,p.originalOvernightRestDecisions.at(-1))?.actualOriginalManaRestored||0):0;
 const restoredSoul=s.mechanicsVersion===2&&response.source.accepted?
  (require('../world/independent-soul-night-reserve').afterWitnessedNight(s,p,p.originalOvernightRestDecisions.at(-1))?.originalSoulReserveRestored||0):0;
 if(!verifyNpcNightHistory(s,actorId))
  throw Error('Original eight-hour completion evidence is invalid');
 C.event(s,'injury',response.source.accepted?
  p.name+' completes a freely chosen safe night of rest.':
  p.name+' declines the witnessed sleeping opportunity.',{
   origin:'original-independent-human-witnessed-night-sleep-v1',
   actorId,accepted:response.source.accepted,
   sourceHash:response.sourceHash,
   onlyOriginalCombatRecovery:restoredQi===0&&restoredMana===0&&restoredSoul===0,
   ...(s.mechanicsVersion===2?{originalSourceBoundManaRestored:restoredMana,originalSourceBoundSoulRestored:restoredSoul}:{}),
   originalSourceBoundQiRestored:restoredQi,
   privateToGM:!!originalVisitor,
   noSupernaturalPowerGranted:true});
 return {actorId,freelyAccepted:response.source.accepted,
  elapsedMinutes:minutes,completedOriginalNight:response.source.accepted,
  observedPhysicalState:Combat.observedCombatant(c),
  originalSourceBoundQiRestored:restoredQi,
  ...(s.mechanicsVersion===2?{originalSourceBoundManaRestored:restoredMana,originalSourceBoundSoulRestored:restoredSoul}:{}),
  noNewHealthOrPowerSystem:true};
}
function balm(s){
 if(s.battle)throw Error('Treat wounds after securing the immediate danger');
 ensurePlayer(s);const c=s.table.combatants.player;
 if(!s.player.inventory?.healing_balm)throw Error('No healing balm in the bag');
 if(c.wounds[0]===0)throw Error('No Light wound that this balm can treat; advanced injuries require proper medical care');
 require('./medical-light-balm').apply(s,{combatantId:'player'});
 E.advance(s,10);
 C.event(s,'injury','A healing balm treats one Light wound, without restoring old HP.',{remaining:[...c.wounds]});
 return {treated:'Light wound',wounds:[...c.wounds],used:'healing_balm'};
}
function validate(s){
 const t=s.table;
 if(!t?.combatants?.player)return;
 const c=t.combatants.player;
 if(t.healthModel!==MODEL)throw Error('Combat health model corruption');
 if(s.player.health!==t.legacyHealth?.current||s.player.maxHealth!==t.legacyHealth?.max)
   throw Error('Legacy HP changed during wound-model play; refusing conflicting damage or healing');
 if(s.player.stamina!==c.stamina)throw Error('Player stamina diverged from canonical wound record');
 for(const k of ['wounds','boxes'])if(!Array.isArray(c[k])||c[k].length!==3)throw Error('Invalid combat record '+k);
}
// One internal physical material-transfer path shared by commerce, fieldwork,
// crafting, healing and beast care. Scene/source/consent checks stay with each
// activity: callers cannot obtain arbitrary resources merely by naming them.
// Plans verify ALL resource deltas before any of them can change inventory.
const ITEM_CAPACITY=100000,liveItemPlans=new WeakSet();
function planItems(s,deltas){
 if(!deltas||typeof deltas!=='object'||Array.isArray(deltas)||
    Object.getPrototypeOf(deltas)!==Object.prototype)
  throw Error('Physical item movements need an internally established item-to-quantity plan');
 const keys=Object.keys(deltas);
 if(!keys.length||keys.length>20)
  throw Error('Physical material movements require a bounded nonempty item list');
 const current=s.player?.inventory;
 if(current!==undefined&&
    (!current||typeof current!=='object'||Array.isArray(current)))
  throw Error('Existing inventory needs reconciliation');
 const entries=[];
 for(const item of keys){
  if(!Object.hasOwn(E.RESOURCES,item))
   throw Error('Only source-defined physical resources may enter shared material movements');
  const delta=deltas[item];
  if(!Number.isInteger(delta)||delta===0||
     delta< -ITEM_CAPACITY||delta>ITEM_CAPACITY)
   throw Error('A real nonzero whole-item material delta is required');
  const before=C.int(current?.[item]??0,'actual '+item+' stock',0,ITEM_CAPACITY);
  const after=before+delta;
  if(after<0)throw Error('Insufficient genuinely owned '+item+' for this action');
  if(after>ITEM_CAPACITY)throw Error('Actual '+item+' storage capacity would be exceeded');
  entries.push(Object.freeze({item,delta,before,after}));
 }
 const plan=Object.freeze({entries:Object.freeze(entries)});
 liveItemPlans.add(plan);
 return plan;
}
function applyItems(s,plan){
 if(!plan||!liveItemPlans.has(plan))
  throw Error('Only a freshly verified internal physical material plan may be applied');
 // Validate every planned stock again. A stale or tampered draft can never
 // partially consume one resource then fail to deliver another.
 for(const e of plan.entries)
  if(C.int(s.player.inventory?.[e.item]??0,'actual '+e.item+' stock',0,ITEM_CAPACITY)!==e.before)
   throw Error('Saved material stock changed after its original verification');
 const bag=s.player.inventory||(s.player.inventory={});
 for(const e of plan.entries){
  if(e.after===0)delete bag[e.item];
  else bag[e.item]=e.after;
 }
 liveItemPlans.delete(plan);
 return Object.fromEntries(plan.entries.map(e=>[e.item,e.delta]));
}
function spend(s,{scales,reason}={}){
 C.int(scales,'Scales',0,100000000);
 if(typeof reason!=='string'||reason.trim().length<3)throw Error('Transaction reason required');
 const current=Math.round(s.player.coins*100);
 if(scales>current)throw Error('Insufficient funds');
 const remain=current-scales;
 s.player.coins=remain/100;
 s.table ||= {};s.table.finances ||= {unit:'scales',entries:[]};
 s.table.finances.entries.push({day:E.day(s),change:-scales,reason:reason.slice(0,100)});
 s.table.finances.entries=s.table.finances.entries.slice(-100);
 return {spentScales:scales,balanceScales:remain};
}
module.exports={MODEL,playerProfile,ensurePlayer,linkWitnessedHuman,currentNpcWoundCondition,witnessedNpcNightSleep,verifyNpcNightHistory,migrateLegacy,ensureBeast,sync,status,sleep,shelterStatus,balm,validate,spend,planItems,applyItems};