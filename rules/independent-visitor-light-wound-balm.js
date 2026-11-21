'use strict';
// Independent human FIRST-AID for a genuinely present ORIGINAL Combat Light
// wound. Reuses original Unified.balm: ONE personally owned healing_balm,
// exactly TEN minutes, exactly ONE Light box treated via original Combat.
// No caller-selected injury, magic, numeric severity, medicine expertise,
// wound conversion, extra beast healing, or Serious/Critical treatment.
// The human chooses using their OWN original saved personal RNG.
const Crypto=require('node:crypto'),E=require('../engine.js'),
 Combat=require('./combat'),Health=require('./unified'),
 Time=require('./world'),People=require('../world/emergent-people'),
 Realm=require('../world/simulation'),Journey=require('./independent-sapient-terrestrial-journey'),
 Person=require('../world/sapient-beast-persons'),
 Arr=require('./independent-sapient-arrangements'),
 Handoffs=require('./material-handoffs');
const ORIGIN='source-original-individual-visitor-owned-light-balm-v1',
 WITNESS='gm-witnessed-independent-original-visitor-own-light-balm-care-v1',
 CUSTODY='source-original-visitor-self-applied-light-balm-consumption-v1',
 MINUTES=10,REFUSAL=0,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,z=1000000000)=>Number.isInteger(x)&&x>=a&&x<=z,
 story=x=>typeof x==='string'&&x.trim().length>=30&&x.length<=900;
function pairing(s,actorId,beastId,minute=s.world.minutes){
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId?.slice(9)],
  b=beastId===undefined?null:s.beasts?.[beastId],pos=p&&Journey.position(p,minute),
  site=pos?.arrived?pos.location:null,
  shift=site&&Journey.visitorPresence(p,minute,site);
 if(!p||p.actorId!==actorId||
  !People.verify(w,p)||!Journey.verify(s,p)||
  (beastId!==undefined&&(!b?.sapientLife||!Person.verify(b)||
   b.owner!==null||s.player?.partnerIds?.includes(b.id)||
   b.away===true||b.location!==site||
   !b.sapientLife.terrestrialJourneyReceipts?.some(x=>x.seal===pos?.sourceHash)))||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !site||!E.LOCATIONS[site]||!shift||
  s.battle||s.encounter)return null;
 const c=s.table?.combatants?.['npc_'+p.id],
  condition=Health.currentNpcWoundCondition(s,actorId);
 if(!c||!condition||c.status!=='ok'||c.npcOrigin?.actorId!==actorId||
  c.npcOrigin.seal!==condition.originalEntrySeal||
  !int(c.wounds?.[0],1,20)||
  !int(c.wounds?.[1],0,20)||!int(c.wounds?.[2],0,20))
  return null;
 return {p,b,site,pos,shift,c,condition};
}
function owned(w,actorId){
 const account=w.materialCustody?.accounts?.[actorId];
 let amount=0,full=false;
 try{
  const proof=Handoffs.privateHoldingEvidence(w,actorId);
  const balm=proof.verifiedCurrentMaterials?.find(x=>
   x.item==='healing_balm'&&x.quantity>=1&&x.fullAcquisitionChain);
  amount=balm?.quantity||0;
  full=!!balm;
 }catch{return {account:null,amount:0,full:false};}
 return {account,amount,full};
}
function witnessValid(p,b,q){
 const w=q.witness,d=w?.details;
 // The GM may narrate quiet self-care, a nickname or an unusual method
 // of offering help. Original custody, wounds and actor IDs secure effects.
 return w?.type==='story'&&
  typeof w.text==='string'&&w.text.trim().length>0&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===WITNESS&&d.actorId===p.actorId&&
  d.humanOriginHash===p.originHash&&
  (q.beastId===null?
   (d.beastId===undefined||d.beastId===null)&&
   (d.beastPersonHash===undefined||d.beastPersonHash===null):
   !!b&&d.beastId===b.id&&d.beastPersonHash===b.sapientLife.sourceHash)&&
  d.site===q.site&&d.minute===q.minute&&
  d.originalArrivalSeal===q.arrivalSeal&&
  d.originalVisitorPresenceHash===q.shiftHash&&
  d.originalCombatEntrySeal===q.originalCombatEntrySeal&&
  d.actualOriginalLightWoundsBefore===q.woundsBefore[0]&&
  d.actualOriginalOwnedBalmBefore===q.heldBefore&&
  d.item==='healing_balm'&&d.quantity===1&&
  ['directlyWitnessedPatientAndLightWound',
   'originalOwnedSelfTreatmentChoice',
   'balmTreatsOnlyOneOriginalLightWound'].every(key=>
    d[key]===undefined||(typeof d[key]==='string'&&d[key].trim().length>0))&&
  d.noSeriousCriticalBeastOrMagicTreatment===true&&
  d.noInventedInjuryCauseOrCondition===true;
}
function verify(s,p){
 const rows=p?.originalVisitorLightBalmChoices;
 if(rows===undefined)return true;
 if(!p||!People.verify(Realm.peek(s),p)||
  !Journey.verify(s,p)||!Array.isArray(rows)||rows.length>90)return false;
 const w=Realm.peek(s),a=w.materialCustody?.accounts?.[p.actorId];
 if(!a)return false;
 try{Handoffs.validateAccount(a,p.actorId);}catch{return false;}
 let last=-1;const seen=new Set();
 for(const row of rows){
  const q=row?.source,b=s.beasts?.[q?.beastId],
   pos=Journey.position(p,q?.minute),
   shift=Journey.visitorPresence(p,q?.minute,q?.site),
   event=s.log?.find(x=>hash(x)===q?.witnessHash),
   receipts=a.history.filter(x=>x.origin===CUSTODY&&
    x.treatmentSourceHash===row?.seal);
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||
   q.actorId!==p.actorId||q.humanOriginHash!==p.originHash||
   (q.beastId===null?q.beastPersonHash!==null:
    !b?.sapientLife||!Person.verify(b)||
    q.beastPersonHash!==b.sapientLife.sourceHash)||
   !int(q.minute,last+1,s.world.minutes)||q.day!==Math.floor(q.minute/1440)||
   !E.LOCATIONS[q.site]||
   !pos?.arrived||pos.location!==q.site||pos.sourceHash!==q.arrivalSeal||
   !shift||shift.hash!==q.shiftHash||
   !b.sapientLife.terrestrialJourneyReceipts?.some(x=>x.seal===q.arrivalSeal)||
   !int(q.witnessIndex,0)||q.witnessHash!==hash(q.witness)||
   (event&&!eq(event,q.witness))||!witnessValid(p,b,q)||
   !Arr.verifyHuman(q.humanChoice,q.witnessHash)||
   q.humanChoice.personality!==p.personality||
   q.accepted!==q.humanChoice.accepted||
   q.duration!==(q.accepted?MINUTES:REFUSAL)||
   q.endMinute!==q.minute+q.duration||q.endMinute>s.world.minutes||
   q.item!=='healing_balm'||q.quantity!==1||
   !int(q.heldBefore,1,100000)||q.heldAfter!==q.heldBefore-(q.accepted?1:0)||
   !Array.isArray(q.woundsBefore)||q.woundsBefore.length!==3||
   !q.woundsBefore.every((n,i)=>int(n,i===0?1:0,20))||
   !Array.isArray(q.woundsAfter)||q.woundsAfter.length!==3||
   q.woundsAfter[0]!==q.woundsBefore[0]-(q.accepted?1:0)||
   q.woundsAfter[1]!==q.woundsBefore[1]||
   q.woundsAfter[2]!==q.woundsBefore[2]||
   q.originalCombatEntrySeal!==s.table?.combatants?.['npc_'+p.id]?.npcOrigin?.seal||
   !int(q.originalStaminaBefore,0,10000)||
   q.originalStaminaAfter!==q.originalStaminaBefore||
   q.originalStatusBefore!=='ok'||q.originalStatusAfter!=='ok'||
   q.outcome!==(q.accepted?'original-self-applied-one-owned-light-balm':
    'independently-declined-owned-light-balm')||
   q.noSeriousCriticalOrBeastTreatment!==true||
   q.noExtraTimeDicePowerOrMaterialCreated!==true||
   (q.accepted?
    receipts.length!==1||receipts[0].actorId!==p.actorId||
    receipts[0].heldBefore!==q.heldBefore||
    receipts[0].heldAfter!==q.heldAfter||
    receipts[0].originalCombatEntrySeal!==q.originalCombatEntrySeal:
    receipts.length!==0)||
   seen.has(q.witnessHash))return false;
  seen.add(q.witnessHash);last=q.minute;
 }
 return true;
}
function readiness(s,{actorId,beastId,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||
  (beastId!==undefined&&typeof beastId!=='string'))
  throw Error('Only true independent patient and present sapient individual, not caller-selected harm, items or treatment');
 const found=pairing(s,actorId,beastId),
  holder=owned(Realm.peek(s),actorId);
 // No universal one-treatment-per-day limitation: a second genuine
 // wound and another genuinely owned balm may justify a later new scene.
 const last=found?.p.originalVisitorLightBalmChoices?.at(-1),
  fresh=!(last&&last.source.minute>=s.world.minutes);
 return {privateToGM:true,eligible:!!found&&holder.full&&fresh,
  reason:!found?'no-present-original-Combat-Light-wounded-individual':
   !holder.full?'no-real-personally-owned-fully-sourced-healing-balm':
   !fresh?'requires-a-later-distinct-witnessed-self-care-scene':null,
  currentOriginalCombatLightWounds:found?.c?.wounds?.[0]??null,
  currentlyOwnedAuthenticBalmUnits:holder.full?holder.amount:0,
  actualOriginalCombatOwner:'rules/combat.js',
  originalSourceLightBalmDuration:MINUTES,
  noWoundsSuppliesTimeRngOrConsentChanged:true,
  noSeriousCriticalBeastOrSecondHeal:true};
}
function treat(s,{actorId,beastId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||
  !/^emergent:person_[0-9]+$/.test(actorId)||
  (beastId!==undefined&&typeof beastId!=='string')||
  !int(witnessIndex,0,(s.log?.length||0)-1))
  throw Error('Only actual independently wounded visitor and original owned balm witness, not caller-selected injury, acceptance, severity or healing');
 const w=Realm.peek(s),found=pairing(s,actorId,beastId),
  now=s.world.minutes,day=Math.floor(now/1440),
  state=readiness(s,{actorId,beastId}),
  event=structuredClone(s.log[witnessIndex]);
 if(!state.eligible||!found||!verify(s,found.p)||
  now%1440+MINUTES>1440)
  throw Error('Real previously wounded Combat adult, owned original balm and separate witnessed voluntary self-care required');
 const {p,b,c,site,pos,shift}=found,account=owned(w,actorId).account;
 const q={origin:ORIGIN,actorId,humanOriginHash:p.originHash,
  beastId:beastId??null,beastPersonHash:b?.sapientLife?.sourceHash??null,
  site,minute:now,day,arrivalSeal:pos.sourceHash,shiftHash:shift.hash,
  originalCombatEntrySeal:c.npcOrigin.seal,
  woundsBefore:[...c.wounds],originalStaminaBefore:c.stamina,
  originalStatusBefore:c.status,
  heldBefore:account.held.healing_balm,item:'healing_balm',quantity:1,
  witness:event,witnessIndex,witnessHash:hash(event),
  noSeriousCriticalOrBeastTreatment:true,
  noExtraTimeDicePowerOrMaterialCreated:true};
 if(!witnessValid(p,b,q))
  throw Error('An independently observed actual original Light wound and personally owned balm treatment choice must precede treatment');
 q.humanChoice=Arr.humanChoice(p,q.witnessHash);
 q.accepted=q.humanChoice.accepted;
 q.duration=q.accepted?MINUTES:REFUSAL;
 q.endMinute=now+q.duration;
 q.outcome=q.accepted?'original-self-applied-one-owned-light-balm':
  'independently-declined-owned-light-balm';
 if(q.accepted){
  account.held.healing_balm=q.heldBefore-1;
  if(account.held.healing_balm===0)delete account.held.healing_balm;
  Combat.completedLightBalm(s,'npc_'+p.id);
 }
 q.woundsAfter=[...c.wounds];q.heldAfter=q.heldBefore-(q.accepted?1:0);
 q.originalStaminaAfter=c.stamina;q.originalStatusAfter=c.status;
 const row={source:q,seal:hash(q)};
 p.originalVisitorLightBalmChoices||=[];
 p.originalVisitorLightBalmChoices.push(row);
 if(q.accepted){
  const use={origin:CUSTODY,actorId,item:'healing_balm',quantity:1,
   day,worldMinute:now,heldBefore:q.heldBefore,heldAfter:q.heldAfter,
   originalCombatEntrySeal:q.originalCombatEntrySeal,
   treatmentSourceHash:row.seal,
   noSeriousCriticalOrBeastTreatment:true,
   noCreatedItemOrMedicalSeverity:true};
  account.history.push({...use,hash:hash(use)});
  if(account.history.length>90)account.history.shift();
 }
 // A person declining a remedy is a free in-world decision, not an
 // automatic five-minute clock tick or a second world simulation pass.
 if(q.duration){E.advance(s,q.duration);Time.finalizeTime(s,now);}
 if(!verify(s,p))
  throw Error('Original individual Combat Light care or authentic personally owned balm failed historic source replay');
 return {privateToGM:true,actorId,beastId,
  independentlyChoseTreatment:q.accepted,outcome:q.outcome,
  actualOriginalBalmConsumed:q.accepted?1:0,
  originalCombatLightWoundsTreated:q.woundsBefore[0]-q.woundsAfter[0],
  actualMinutes:q.duration,sourceHash:row.seal,
  actualCurrentCombatCondition:Combat.observedCombatant(c),
  doesNotHealSeriousCriticalOrSapientBeast:true,
  noNewDamageRollGradeOrUnknownDisease:true};
}
function privateStatus(s,p){
 if(!verify(s,p))throw Error('Independently chosen original Combat balm recovery history invalid');
 return (p.originalVisitorLightBalmChoices||[]).map(x=>({
  privateToGM:true,actorId:p.actorId,site:x.source.site,
  beastWitnessId:x.source.beastId,day:x.source.day,
  freelyTreated:x.source.accepted,
  actualOriginalLightBefore:x.source.woundsBefore[0],
  actualOriginalLightAfter:x.source.woundsAfter[0],
  realOriginalBalmUsed:x.source.accepted?1:0,
  sourceHash:x.seal,
  doesNotIdentifyUnwitnessedInjuryCause:true}));
}
module.exports={ORIGIN,WITNESS,CUSTODY,MINUTES,REFUSAL,
 pairing,owned,verify,readiness,treat,privateStatus};
