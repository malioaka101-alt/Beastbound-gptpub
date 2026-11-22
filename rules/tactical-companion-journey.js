'use strict';
// #189 P4: genuine wounded/treated companion onward journey. Reuse the
// existing original GM-judged world.lived-places.travel owner; do not
// teleport a partner merely because the player's world.location changed.
// One independently willing, physically able animal follows a real
// bounded route at its own cost. No fake carriage, healing or future safety.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),
 Q=require('./typed-quantity'),Combat=require('./combat'),H=require('./unified'),
 Partner=require('./tactical-partner-support'),Return=require('./tactical-partner-retrieval'),
 Lived=require('../world/lived-places');
const ORIGIN='source-owned-independent-companion-medical-journey-v2',
 WITNESS='gm-witnessed-independent-companion-onward-route-v2',
 MAX_MINUTES=120,MAX_DISTANCE=5000000n,PLAYER_COST=1,COMPANION_COST=1;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function qty(x,kind){if(x?.kind!==kind)throw Error('Exact typed companion travel geometry required');return Q.validate(x);}
function history(s){
 const rows=s.table?.companionMedicalJourneys||[],used=new Set();
 if(!Array.isArray(rows)||rows.length>256)throw Error('Invalid original companion journeys');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   typeof q.beastId!=='string'||typeof q.returnSeal!=='string'||
   q.witnessHash!==hash(q.witness)||q.witness?.details?.origin!==WITNESS||
   q.witness?.details?.beastId!==q.beastId||
   q.witness?.details?.returnReceiptSeal!==q.returnSeal||
   q.journeyHash!==hash(q.originalJourney)||
   !q.originalJourney?.hash||
   (function(){const {hash:seal,...body}=q.originalJourney;return seal!==hash(body);})()||
   q.originalJourney?.from!==q.from||q.originalJourney?.to!==q.to||
   q.originalJourney?.startMinute!==q.started||
   q.originalJourney?.endMinute!==q.finished||
   q.elapsedMinutes!==q.finished-q.started||
   q.elapsedMinutes<1||q.elapsedMinutes>MAX_MINUTES||
   q.playerCost!==PLAYER_COST||q.companionCost!==COMPANION_COST||
   q.playerStaminaAfter!==q.playerStaminaBefore-PLAYER_COST||
   q.companionStaminaAfter!==q.companionStaminaBefore-COMPANION_COST||
   !eq(q.woundsBefore,q.woundsAfter)||q.noHealingOrExtraRoll!==true||
   q.partnerIndependentlyAccepted!==true||
   q.noUnverifiedTravelSafetyOrThirdPartyCare!==true||
   !Return.history(s).some(x=>x.seal===q.returnSeal&&x.source.beastId===q.beastId)||
   used.has(q.witnessHash))
   throw Error('Unverified companion travel identity, route or original costs');
  used.add(q.witnessHash);
 }
 return rows;
}
function context(s,id){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  s.table?.realm?.riftWalk?.active||
  (s.world?.planeId&&s.world.planeId!=='mortal'))
  throw Error('Current safe mortal-world journey is required');
 const b=s.beasts?.[id],c=s.table?.combatants?.['beast:'+id],
  p=s.table?.combatants?.player,pair=Partner.individual(s,id);
 if(!b||!c||!p||!pair||s.table.healthModel!=='wounds-v1'||
  c.status!=='ok'||p.status!=='ok'||c.stamina<COMPANION_COST||
  p.stamina<PLAYER_COST||c.conditions?.length||b.conditions?.length||
  /panicked|terrified|fleeing|hostile/i.test(String(b.mood)))
  throw Error('Actually present ambulatory companion and able handler required');
 const row=Return.history(s).findLast(x=>x.source.beastId===id);
 if(!row)return null;
 if(row.source.minuteAfter>s.world.minutes||row.source.minuteAfter<0)
  throw Error('Companion return cannot happen after this journey');
 return {b,c,p,pair,returnRow:row};
}
function choice(s,{b,pair,returnRow,destinationId}){
 const drawn=Crypto.createHash('sha256').update([s.seed,b.id,
  returnRow.seal,destinationId,'independent-companion-journey-v2'].join('|')).digest()[0]%100;
 const likelihood=Math.max(6,Math.min(90,Math.floor(pair.trust/2)+
  Math.floor(pair.willingness/3)+Math.floor(pair.respect/10)-
  (pair.welfareContext.carePriority?15:0)));
 return drawn<likelihood;
}
function status(s,{beastId,...rest}={}){
 if(Object.keys(rest).length||typeof beastId!=='string')
  throw Error('Known individual companion ID required');
 let possible=false,reason='';
 try{const z=context(s,beastId);if(!z)reason='No actually returned previously injured local companion';else possible=true;}
 catch(e){reason=e.message;}
 return {beastId,canAttemptObservedOnwardJourney:possible,reason,
  noAutomaticTravelOrForeignPlaneEntry:true,
  noHealingOrGuaranteedAmbulatoryConsent:true};
}
function travel(s,{beastId,destinationId,minutes,journey,uncontested,witnessIndex,means,arrivalWeather,...rest}={}){
 if(Object.keys(rest).length||typeof destinationId!=='string'||
  !Number.isInteger(minutes)||minutes<1||minutes>MAX_MINUTES||
  !Number.isInteger(witnessIndex)||witnessIndex<0)
  throw Error('Only real bounded original journey, individual and original witness index are accepted');
 const local=context(s,beastId);
 if(!local)throw Error('Previous original injured companion return is required before travel');
 const {b,c,p,pair,returnRow}=local,
  witness=s.log?.[witnessIndex],d=witness?.details;
 if(witness?.type!=='story'||!prose(witness.text)||
  witness.day!==E.day(s)||witness.time!==E.clock(s)||
  !d||Object.keys(d).sort().join('|')!==
   'beastId|currentIndividualGaitObservation|currentRouteAndProvisionObservation|destinationId|individualAcceptedObservedCompanionPresence|individuallySupportedSpeed|noAdditionalCoercedPassengerOrCare|noUnresolvedCollisionOrHostility|observedTravelDistance|origin|returnReceiptSeal|worldMinute'||
  d.origin!==WITNESS||d.beastId!==beastId||
  d.destinationId!==destinationId||d.worldMinute!==s.world.minutes||
  d.returnReceiptSeal!==returnRow.seal||
  d.individualAcceptedObservedCompanionPresence!==true||
  d.noAdditionalCoercedPassengerOrCare!==true||
  d.noUnresolvedCollisionOrHostility!==true||
  !prose(d.currentIndividualGaitObservation)||
  !prose(d.currentRouteAndProvisionObservation))
  throw Error('Existing independent companion route requires present authentic mobility and consent evidence');
 const distance=qty(d.observedTravelDistance,'distance'),
  speed=qty(d.individuallySupportedSpeed,'speed');
 if(distance<1n||distance>MAX_DISTANCE||speed<1n||speed>100000n||
  distance>speed*BigInt(minutes*60))
  throw Error('The actual wounded companion cannot traverse this observed journey');
 if(!choice(s,{b,pair,returnRow,destinationId}))
  throw Error('Independent companion declines this onward movement');
 const before={location:s.world.location,beastLocation:b.location,
  minute:s.world.minutes,player:p.stamina,companion:c.stamina,
  wounds:[...c.wounds],rng:s.rngState};
 const originals=history(s);
 if(originals.some(x=>x.source.witnessHash===hash(witness)))
  throw Error('Original companion journey witness already consumed');
 const result=Lived.travel(s,{destinationId,minutes,journey,uncontested,
  ...(means===undefined?{}:{means}),
  ...(arrivalWeather===undefined?{}:{arrivalWeather})});
 const ledger=s.table?.realm?.livedPlaces?.journeys?.at(-1);
 if(!result?.arrived||!ledger||ledger.from!==before.location||
  ledger.to!==destinationId||ledger.endMinute!==s.world.minutes||
  s.world.minutes!==before.minute+minutes)
  throw Error('Existing actual world travel failed to arrive or conserve original time');
 if(c.status!=='ok'||!eq(c.wounds,before.wounds)||
  p.stamina<PLAYER_COST||c.stamina<COMPANION_COST)
  throw Error('Patient became unable to continue; no invented transfer');
 p.stamina-=PLAYER_COST;c.stamina-=COMPANION_COST;
 b.location=destinationId;
 H.sync(s,{source:'wounds'});
 const routeSource=structuredClone(ledger),
  source={origin:ORIGIN,beastId,returnSeal:returnRow.seal,
   witness:structuredClone(witness),witnessHash:hash(witness),
   journeyHash:hash(routeSource),originalJourney:routeSource,
   from:before.location,to:destinationId,
   started:before.minute,finished:s.world.minutes,elapsedMinutes:minutes,
   playerCost:PLAYER_COST,companionCost:COMPANION_COST,
   playerStaminaBefore:before.player,playerStaminaAfter:p.stamina,
   companionStaminaBefore:before.companion,companionStaminaAfter:c.stamina,
   woundsBefore:before.wounds,woundsAfter:[...c.wounds],
   partnerIndependentlyAccepted:true,noHealingOrExtraRoll:true,
   noUnverifiedTravelSafetyOrThirdPartyCare:true};
 if(source.playerStaminaAfter!==before.player-PLAYER_COST||
  source.companionStaminaAfter!==before.companion-COMPANION_COST||
  !eq(source.woundsAfter,before.wounds))
  throw Error('Original route and animal movement costs failed conservation');
 const row={source,seal:hash(source)};
 (s.table.companionMedicalJourneys||=[]).push(row);
 C.event(s,'beast',b.name+' independently completes the documented shared route on its own observed footing.',{
  origin:ORIGIN,beastId,location:destinationId,
  originalJourneyHash:source.journeyHash,receiptSeal:row.seal,
  noUnverifiedTreatmentOrFutureSafety:true});
 history(s);
 return {...result,companionActuallyTravelled:true,beastId,
  companionObservedCondition:Combat.observedCombatant(c).condition,
  playerStaminaCost:PLAYER_COST,companionStaminaCost:COMPANION_COST,
  healed:false,sourceSeal:row.seal,noFutureSafetyGuarantee:true};
}
module.exports=Object.freeze({ORIGIN,WITNESS,status,travel,context,choice,history});
