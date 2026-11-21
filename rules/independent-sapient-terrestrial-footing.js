'use strict';
// An actually DIRECTLY witnessed ORDINARY FOOTING obstacle on an existing
// independent human + sapient pair's true original linked departure route.
// The human alone may decide to try. When they do, resolve exactly ONE
// original rules/core.js private d20 using their saved human RNG and the
// ORIGINAL rules/scene-check.js location DC, 15 minutes, dexterity and
// unearned Survival rank 0. No extra dice, injury, rank, damage, magical
// power, beast consent, or automatic movement is added. A failed/declined
// attempt leaves this specific witnessed route obstruction unresolved.
const Crypto=require('node:crypto'),E=require('../engine.js'),
 C=require('./core'),Clock=require('./world'),Scene=require('./scene-check'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Person=require('../world/sapient-beast-persons'),
 Presence=require('../world/person-presence'),
 Journey=require('./independent-sapient-terrestrial-journey'),
 Atlas=require('../world/atlas'),
 Arr=require('./independent-sapient-arrangements'),
 Ecology=require('./independent-sapient-terrestrial-environment');
const ORIGIN='original-independent-human-witnessed-terrain-footing-v1',
 WITNESS='gm-witnessed-independent-original-mundane-route-footing-v1',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,z=1000000000)=>Number.isInteger(x)&&x>=a&&x<=z,
 prose=(x,min=25)=>typeof x==='string'&&x.trim().length>=min&&x.length<=1000;
function originalSpec(site){
 const loc=E.LOCATIONS[site],task=Scene.LOCAL_METHODS.footing;
 if(!loc||!loc.description||!Number.isInteger(Scene.LOCAL_DC[loc.biome])||
  task.attribute!=='dex'||task.skill!=='survival'||
  task.minutes!==15)throw Error('Only the ORIGINAL canonical ordinary local footing law can be shared');
 return {biome:loc.biome,sourceLocationName:loc.name,
  sourceTerrainDescription:loc.description,method:'footing',
  attribute:task.attribute,skill:task.skill,
  originalDC:Scene.LOCAL_DC[loc.biome],
  originalMinutes:task.minutes,risky:false,
  noArbitraryNPCSurvivalRank:true};
}
function originalRoll(before,modifier,dc){
 if(!int(before,1,4294967295)||!Number.isInteger(modifier)||
  !Number.isInteger(dc))return null;
 let x=before>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;
 const rngAfter=(x>>>0)||2463534242,
  roll=1+Math.floor(rngAfter/4294967296*20),
  naturalBonus=C.naturalAdjustment(roll),
  total=roll+modifier+naturalBonus,
  margin=total-dc,degree=C.degree(margin,false);
 return {rngBefore:before,rngAfter,originalCheck:{
  dice:[roll],roll,modifier,dc,total,margin,degree,
  success:margin>=0,progress:C.progress(degree),naturalBonus}};
}
function witnessValid(p,b,q){
 const w=q.witness,d=w?.details;
 // Presence and independent freedom are checked by their actual source
 // records. The GM may use any natural scene phrasing, including nicknames.
 return w?.type==='story'&&typeof w.text==='string'&&
  w.text.trim().length>0&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===WITNESS&&d.actorId===p.actorId&&
  d.humanOriginHash===p.originHash&&
  d.beastId===b.id&&d.beastPersonSourceHash===b.sapientLife.sourceHash&&
  d.site===q.site&&d.destination===q.destination&&
  d.minute===q.minute&&d.originalVisitorArrivalSeal===q.arrivalSeal&&
  d.originalVisitorShiftHash===q.shiftHash&&
  d.originalEnvironmentEvidenceHash===q.environmentEvidenceHash&&
  d.originalBiome===q.terrain.biome&&
  d.actualOriginalLocalDifficulty===q.terrain.originalDC&&
  typeof d.directlyObservedActualOrdinaryFootingObstacle==='string'&&
  d.directlyObservedActualOrdinaryFootingObstacle.trim().length>0&&
  ['humanFreeToStopOrTrySafely',
   'beastMaintainsSeparateBodilyFreedom'].every(k=>
    d[k]===undefined||(typeof d[k]==='string'&&d[k].trim().length>0))&&
  d.privateToGM===true&&d.noInferredInjuryOrGuaranteedTransit===true;
}
function structure(b){
 const rows=b?.sapientLife?.originalVisitorRouteFootingWitnesses;
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>90)return false;
 let last=-1;const seen=new Set();
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.beastId!==b.id||q.beastPersonHash!==b.sapientLife.sourceHash||
   !int(q.minute,last+1)||q.day!==Math.floor(q.minute/1440)||
   !E.LOCATIONS[q.site]?.exits.includes(q.destination)||
   q.terrain?.originalDC!==Scene.LOCAL_DC[E.LOCATIONS[q.site].biome]||
   !same(q.terrain,originalSpec(q.site))||
   q.method!=='footing'||q.originalUntrainedSkillRank!==0||
   !int(q.dexSource,3,18)||
   q.modifier!==Math.floor((q.dexSource-10)/2)||
   !Arr.verifyHuman(q.humanChoice,q.witnessHash)||
   q.acceptedAttempt!==q.humanChoice.accepted||
   q.elapsedMinutes!==(q.acceptedAttempt?Scene.LOCAL_METHODS.footing.minutes:0)||
   q.endMinute!==q.minute+q.elapsedMinutes||
   q.originalPhysicalOutcome!==(q.cleared?
    'original-mundane-footing-cleared':
    q.acceptedAttempt?'original-footing-unresolved-after-check':
    'original-individual-declined-footing-attempt')||
   q.noOriginalBeastBodyMoveOrConsent!==true||
   q.noAutomaticTravelInjuryFeeOrPower!==true||
   q.originalEnvironmentSource?.origin!==Ecology.ORIGIN||
   q.originalEnvironmentSource?.minute!==q.minute||
   q.originalEnvironmentSource?.sourceSite!==q.site||
   q.originalEnvironmentSource?.destination!==q.destination||
   q.originalEnvironmentSource?.actorId!==q.actorId||
   q.originalEnvironmentSource?.beastId!==q.beastId||
   q.originalEnvironmentSource?.humanOriginHash!==q.humanOriginHash||
   q.originalEnvironmentSource?.beastPersonSourceHash!==q.beastPersonHash||
   q.originalEnvironmentSource?.currentOriginalArrivalSeal!==q.arrivalSeal||
   q.originalEnvironmentSource?.sourceHumanPresenceHash!==q.shiftHash||
   q.originalEnvironmentSource?.originalFrom?.regionId!==Atlas.LOCATION_REGION[q.site]||
   q.originalEnvironmentSource?.originalTo?.regionId!==Atlas.LOCATION_REGION[q.destination]||
   q.originalEnvironmentSource?.originalDirectPhysicalRoute!==true||
   q.originalEnvironmentSource?.originalFrom?.sourceBiome!==Atlas.R[Atlas.LOCATION_REGION[q.site]]?.biome||
   q.originalEnvironmentSource?.originalTo?.sourceBiome!==Atlas.R[Atlas.LOCATION_REGION[q.destination]]?.biome||
   q.environmentEvidenceHash!==hash(q.originalEnvironmentSource)||
   q.witnessHash!==hash(q.witness)||
   !prose(q.witness?.text)||seen.has(q.witnessHash))return false;
  if(q.acceptedAttempt){
   const expected=originalRoll(q.originalPrivateRoll?.rngBefore,
    q.modifier,q.terrain.originalDC);
   if(!expected||!same(q.originalPrivateRoll,expected)||
    q.originalPrivateRoll.rngBefore!==q.humanChoice.rngAfter||
    q.cleared!==expected.originalCheck.success)return false;
  }else if(q.originalPrivateRoll!==null||q.cleared!==false)return false;
  seen.add(q.witnessHash);last=q.minute;
 }
 return true;
}
function history(s,p){
 if(!p||!People.verify(Realm.peek(s),p)||
  !Journey.verify(s,p))return false;
 const rows=p.originalVisitorRouteFootingChecks;
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>90)return false;
 let last=-1;const seen=new Set();
 for(const row of rows){
  const q=row?.source,b=s.beasts?.[q?.beastId],
   pos=Journey.position(p,q?.minute),
   shift=Journey.visitorPresence(p,q?.minute,q?.site),
   event=s.log?.find(x=>hash(x)===q?.witnessHash),
   reciprocal=b?.sapientLife?.originalVisitorRouteFootingWitnesses?.
    find(x=>x.seal===row?.seal);
  if(!q||row.seal!==hash(q)||!b?.sapientLife||
   !Person.verify(b)||!structure(b)||!reciprocal||!same(reciprocal,row)||
   q.actorId!==p.actorId||q.humanOriginHash!==p.originHash||
   !int(q.minute,last+1,s.world.minutes)||
   q.endMinute>s.world.minutes||
   !pos?.arrived||pos.location!==q.site||
   q.arrivalSeal!==pos.sourceHash||
   !shift||q.shiftHash!==shift.hash||
   !b.sapientLife.terrestrialJourneyReceipts?.some(x=>x.seal===q.arrivalSeal)||
   q.witnessHash!==hash(q.witness)||
   (event&&!same(event,q.witness))||
   !witnessValid(p,b,q)||
   q.dexSource!==p.mechanicalFoundation?.baselineAttributes?.dex||
   seen.has(q.witnessHash))return false;
  seen.add(q.witnessHash);last=q.minute;
 }
 return true;
}
function obstruction(p,b,site,destination){
 const rows=p?.originalVisitorRouteFootingChecks;
 if(rows===undefined)return {witnessed:false,blocked:false};
 if(!Array.isArray(rows))return {witnessed:true,blocked:true};
 const last=rows.filter(x=>x?.source?.beastId===b?.id&&
  x.source.site===site&&x.source.destination===destination).at(-1);
 if(!last)return {witnessed:false,blocked:false};
 return {witnessed:true,blocked:!last.source.cleared,
  lastOriginalFootingSourceHash:last.seal,
  observedIndependentOutcome:last.source.originalPhysicalOutcome,
  requiresFreshIndependentWitnessIfUnresolved:!last.source.cleared};
}
function readiness(s,{actorId,beastId,destination,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||typeof beastId!=='string'||
  typeof destination!=='string')
  throw Error('Only real independently situated individuals and an ORIGINAL linked exit; no chosen hazard, roll, DC, injury or resolution');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  b=s.beasts?.[beastId],env=Ecology.assessment(s,{actorId,beastId,destination}),
  src=env.originalSourceEvidence,site=src?.sourceSite;
 if(!env.routeSourceAvailable||!src?.arrivedIndependentVisitor||
  !p||!b||!People.verify(w,p)||!Person.verify(b)||
  !p.mechanicalFoundation||!int(p.mechanicalFoundation.baselineAttributes?.dex,3,18))
  return {privateToGM:true,eligible:false,
   reason:'no-authentic-original-visitor-or-individual-physical-obstacle-opportunity',
   noDiceOrChangedTimeOrSourceFact:true};
 const old=obstruction(p,b,site,destination),terrain=originalSpec(site);
 return {privateToGM:true,eligible:!!env.originalIndependentProposalEligible||
   old.blocked,
  reason:!env.originalIndependentProposalEligible&&!old.blocked?
   env.originalIndependentProposalBlocker:null,
  site,destination,terrain,environmentEvidenceHash:env.evidenceHash,
  originalEnvironmentSource:structuredClone(env.originalSourceEvidence),
  existingWitnessedObstacle:old,
  requiresNewDirectlyWitnessedActuallyVisibleFooting:true,
  sourceOwnedPersonalDex:p.mechanicalFoundation.baselineAttributes.dex,
  originalSurvivalSkillRankNotInferred:0,
  originalNoPlayerRngOrStatsUsed:true,
  noDiceOrChangedTimeOrSourceFact:true};
}
function resolve(s,{actorId,beastId,destination,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||typeof beastId!=='string'||
  typeof destination!=='string'||
  !int(witnessIndex,0,(s.log?.length||0)-1))
  throw Error('Only a fresh original witnessed personal ordinary-footing obstacle; never a chosen d20, DC, skill, wound, consent or progress');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  b=s.beasts?.[beastId],minute=s.world.minutes,day=Math.floor(minute/1440),
  available=readiness(s,{actorId,beastId,destination}),
  event=structuredClone(s.log[witnessIndex]);
 if(!available.eligible||!p||!b||
  s.battle||s.encounter||
  minute%1440+Scene.LOCAL_METHODS.footing.minutes>1440||
  // No blanket 24-hour lock on how the GM may portray a new obstacle.
  // A source-personal second attempt still needs a genuinely NEW scene
  // and a later time, never a reroll of the prior observed check.
  p.originalVisitorRouteFootingChecks?.some(x=>
   x.source.beastId===beastId&&
   x.source.site===available.site&&x.source.destination===destination&&
   (x.source.endMinute>=minute||x.source.witnessHash===hash(event)))||
  !history(s,p))
  throw Error('Only a new genuinely witnessed later event may prompt another original independent terrain response; never reroll a saved outcome');
 const q={origin:ORIGIN,actorId,humanOriginHash:p.originHash,
  beastId,beastPersonHash:b.sapientLife.sourceHash,
  site:available.site,destination,minute,day,
  method:'footing',terrain:available.terrain,
  dexSource:available.sourceOwnedPersonalDex,
  originalUntrainedSkillRank:0,
  modifier:Math.floor((available.sourceOwnedPersonalDex-10)/2),
  arrivalSeal:Journey.position(p,minute).sourceHash,
  shiftHash:Journey.visitorPresence(p,minute,available.site)?.hash,
  environmentEvidenceHash:available.environmentEvidenceHash,
  originalEnvironmentSource:structuredClone(available.originalEnvironmentSource),
  witness:event,witnessHash:hash(event),witnessIndex,
  noOriginalBeastBodyMoveOrConsent:true,
  noAutomaticTravelInjuryFeeOrPower:true};
 if(!witnessValid(p,b,q))
  throw Error('A new directly witnessed concrete ordinary footing obstruction, the actual person and exact original terrain rule must precede a roll');
 q.humanChoice=Arr.humanChoice(p,q.witnessHash);
 q.acceptedAttempt=q.humanChoice.accepted;
 q.originalPrivateRoll=null;
 if(q.acceptedAttempt){
  // Same original d20/degree and PERSONALLY saved NPC RNG. A private ghost
  // log protects private distant events and original player knowledge.
  // The result is not rolled a second time, copied from player dice, or
  // allowed to apply unestablished injury/damage.
  const before=p.rngState,shadow={world:{minutes:minute},log:[]},
   result=C.check(shadow,{modifier:q.modifier,
    dc:q.terrain.originalDC,risky:false,
    label:'Independent human mundane footing',privateDisplay:true,
    independentRngOwner:p});
  q.originalPrivateRoll={rngBefore:before,rngAfter:p.rngState,originalCheck:result};
  if(!same(q.originalPrivateRoll,originalRoll(before,q.modifier,
    q.terrain.originalDC)))
    throw Error('Original personally owned d20 failed exact source replay');
 }
 q.cleared=!!q.originalPrivateRoll?.originalCheck.success;
 q.elapsedMinutes=q.acceptedAttempt?Scene.LOCAL_METHODS.footing.minutes:0;
 q.endMinute=minute+q.elapsedMinutes;
 q.originalPhysicalOutcome=q.cleared?'original-mundane-footing-cleared':
  q.acceptedAttempt?'original-footing-unresolved-after-check':
  'original-individual-declined-footing-attempt';
 const row={source:q,seal:hash(q)};
 p.originalVisitorRouteFootingChecks||=[];
 p.originalVisitorRouteFootingChecks.push(row);
 b.sapientLife.originalVisitorRouteFootingWitnesses||=[];
 b.sapientLife.originalVisitorRouteFootingWitnesses.push(structuredClone(row));
 if(q.elapsedMinutes){E.advance(s,q.elapsedMinutes);Clock.finalizeTime(s,minute);}
 if(!history(s,p)||!structure(b))
  throw Error('Original privately checked mundane obstruction failed historical reconciliation');
 return {privateToGM:true,actorId,beastId,site:q.site,destination,
  individualAttempted:q.acceptedAttempt,
  independentlyCheckedClearFooting:q.cleared,
  observedOriginalOutcome:q.originalPhysicalOutcome,
  sourceHumanFootingRoll:q.originalPrivateRoll?.originalCheck??null,
  originalMinutesElapsed:q.elapsedMinutes,sourceHash:row.seal,
  independentlyOwnedOriginalRngOnly:true,
  stillRequiresSeparateTravelProposalAndSeparateSapientConsent:true,
  noSecondDiceOrDamageOrPlayerMovementOrGrade:true};
}
function privateStatus(s,p){
 if(!history(s,p))throw Error('Original individual terrain records and real source were altered');
 return (p.originalVisitorRouteFootingChecks||[]).map(x=>({
  privateToGM:true,site:x.source.site,destination:x.source.destination,
  day:x.source.day,
  individualTried:x.source.acceptedAttempt,
  actualFootingCleared:x.source.cleared,
  originalSingleCheck:x.source.originalPrivateRoll?.originalCheck??null,
  originalHumanMinutes:x.source.elapsedMinutes,
  sourceHash:x.seal,noAssumedBeastBodyOrTravelOrDamage:true}));
}
module.exports={ORIGIN,WITNESS,originalSpec,originalRoll,structure,history,
 obstruction,readiness,resolve,privateStatus};
