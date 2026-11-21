'use strict';
// Original Stage V pairwork. Both genuine participants decide independently.
// No combat bonus or copied power: the existing player demonstration law is
// explicitly limited to physical coordination.
const E=require('../engine'),C=require('./core'),W=require('./world'),Sync=require('./bond-synchronisation'),
 Pair=require('./independent-original-bond-interactions'),Recognition=require('./independent-original-bond-pair'),
 Arr=require('./independent-sapient-arrangements'),Social=require('./beast-social-arrangements'),
 Agency=require('./beast-agency'),People=require('../world/emergent-people'),Person=require('../world/sapient-beast-persons'),
 Realm=require('../world/simulation'),Presence=require('../world/person-presence'),
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=a&&x<=b,
 prose=(x,a=20,b=900)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b;
const ORIGIN='source-earned-independent-original-dual-method-v1';
function humanProof(s,p,id,minute){
 if(!['qi_strike','arcane_spark','arcane_ward'].includes(id))return null;
 if(id==='qi_strike'&&!p.originalMeridianGates?.gates?.length||id!=='qi_strike'&&!p.originalArcaneCircleTwo)return null;
 const rows=id==='qi_strike'?require('./independent-original-qi-strike').privateStatus(s,p):
  require('./independent-original-basic-techniques').privateStatus(s,p);
 return rows.find(x=>x.techniqueId===id&&x.learnedAtMinute<=minute)?.originalSourceHash??null;
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&prose(w.text,12)&&w.text.includes(p.name)&&w.day===q.day+1&&
  w.time===E.clock({world:{minutes:q.minute}})&&d?.origin===(q.kind==='design'?Sync.SCENE:Sync.METHOD)&&
  d.actorId===p.actorId&&d.beastId===q.beastId&&d.pairSeal===q.pairSeal&&d.location===q.site&&
  d.methodId===q.methodId&&d.targetStage===5&&prose(d.humanAction,12)&&prose(d.beastAction,12)&&
  prose(d.safety,12)&&d.noCompelledInteraction===true&&
  (q.kind==='design'?d.humanTechniqueId===q.techniqueId&&d.beastAbility===q.beastAbility&&
   prose(d.name,3,140)&&prose(d.principle)&&prose(d.limits):d.methodHash===q.methodHash);
}
function checkFrom(rng,sp){
 const roll=C.die(rng,20),naturalBonus=C.naturalAdjustment(roll),total=roll+sp.modifier+naturalBonus,
  margin=total-sp.dc,degree=C.degree(margin);
 return {dice:[roll],roll,modifier:sp.modifier,dc:sp.dc,total,margin,degree,success:margin>=0,progress:C.progress(degree),naturalBonus};
}
function sourceContext(s,p,q,history){
 const b=s.beasts?.[q.beastId],pair=Pair.currentAt(s,p,q.pairSeal,q.minute),
  arr=p.originalSapientArrangements?.find(x=>x.seal===q.arrangementHash);
 if(!b?.sapientLife||!Person.verify(b)||q.beastPersonSeal!==b.sapientLife.sourceHash||
  !pair||pair.base.source.beastId!==q.beastId||pair.bond.syncStage<5||pair.bond.fractured||
  !pair.bond.contract||pair.contractReceipt!==q.contractReceipt||q.minute<pair.last||
  arr?.source.beastId!==q.beastId||!Recognition.revision(arr,q.minute,q.arrangementRevision)||
  !q.contact||q.contact.location!==q.site||!int(q.contact.minute,Math.max(0,q.minute-60),q.minute)||
  q.contact.willingness!==true||!Person.contactProof(b,q.contact))return null;
 const old=history.find(x=>x.source.pairSeal===q.pairSeal&&x.source.methodId===q.methodId&&
  x.source.kind==='design'&&x.source.accepted);
 if(q.kind==='design'&&old||q.kind==='demonstration'&&(!old||q.methodHash!==old.seal||
  q.techniqueId!==old.source.techniqueId||q.humanSource!==old.source.humanSource||
  q.beastAbility!==old.source.beastAbility||q.species!==old.source.species))return null;
 const ability=E.SPECIES[q.species]?.ability;
 if(!ability||ability.name!==q.beastAbility||hash(ability)!==q.abilityHash||
  !prose(String(ability.effect||''),3,300)||!q.humanSource||
  humanProof(s,p,q.techniqueId,q.minute)!==q.humanSource)return null;
 // Existing species is authoritative; a later genuine evolution can retain
 // the archived design but cannot demonstrate an obsolete ability.
 if(q.species!==b.species&&!b.evolutionHistory?.some(x=>x.fromSpecies===q.species||x.previousSpecies===q.species))return null;
 return {b,pair,old,sp:Sync.demonstrationSpec(p.mechanicalFoundation.baselineAttributes.dex,0,pair.bond.coordination)};
}
function replay(s,p,cutoff=Infinity){
 const rows=p.originalSharedPairMethods;if(rows===undefined)return [];
 if(!Array.isArray(rows)||rows.length>480)return null;
 const history=[],used=new Set(),body=s.table?.combatants?.['npc_'+p.id];let end=-1;
 for(const row of rows){
  const q=row?.source;
  if(q?.minute>=cutoff)break;
  if(!q||q.origin!==ORIGIN||row.seal!==hash(q)||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   q.combatSeal!==body?.npcOrigin?.seal||!['design','demonstration'].includes(q.kind)||
   !/^[a-z][a-z0-9_-]{2,75}$/.test(q.methodId||'')||!int(q.minute,end+1,s.world.minutes)||
   q.day!==Math.floor(q.minute/1440)||!witnessValid(p,q)||q.witnessHash!==hash(q.witness)||
   used.has(q.witnessHash)||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !Arr.verifyHuman(q.humanChoice,q.witnessHash)||q.humanChoice.personality!==p.personality||
   q.noDamageHealingOrCopiedPower!==true)return null;
  const context=sourceContext(s,p,q,history);if(!context)return null;
  const {b,sp}=context,accepted=q.humanChoice.accepted&&q.beastChoice?.outcome==='accepted';
  if(q.humanChoice.accepted){
   if(!q.beastChoice||q.beastChoice.disposition!==Agency.profile(s,b).disposition||
    !eq(q.beastChoice,Social.sapientChoice({rngState:q.beastChoice.rngBefore},q.beastChoice.disposition)))return null;
  }else if(q.beastChoice!==null)return null;
  if(q.accepted!==accepted)return null;
  const rng={rngState:q.humanChoice.rngAfter},demo=q.kind==='demonstration',
   check=accepted&&demo?checkFrom(rng,sp):null,
   spent=accepted&&demo?sp.humanCost:0,energy=accepted&&demo?sp.beastEnergyCost:0,fatigue=accepted&&demo?sp.fatigueCost:0;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||!eq(q.law,sp)||
   !int(q.staminaBefore,demo?sp.humanCost:0)||!int(q.beastEnergyBefore,demo?sp.beastEnergyCost:0)||
   !int(q.beastFatigueBefore,0,demo?90:74)||q.staminaAfter!==q.staminaBefore-spent||
   q.beastEnergyAfter!==q.beastEnergyBefore-energy||q.beastFatigueAfter!==q.beastFatigueBefore+fatigue||
   q.elapsedMinutes!==(demo?(accepted?sp.minutes:sp.declinedMinutes):5)||q.minute+q.elapsedMinutes>s.world.minutes)return null;
  history.push(row);used.add(q.witnessHash);end=q.minute+q.elapsedMinutes;
 }
 return history;
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function verifyAt(s,p,minute){try{return int(minute)&&replay(s,p,minute)!==null;}catch{return false;}}
function attempt(s,{actorId,beastId,witnessIndex,...extra}={},kind){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  typeof beastId!=='string'||!int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Original independent pair and fresh method witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],b=s.beasts?.[beastId],
  body=s.table?.combatants?.['npc_'+p?.id],minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),witness=structuredClone(s.log[witnessIndex]),d=witness?.details,
  pair=p&&Pair.current(s,p,d?.pairSeal),arr=p?.originalSapientArrangements?.find(x=>x.seal===d?.arrangementHash),
  contact=b?.sapientLife?.history?.filter(x=>x.type==='personally-witnessed-contact'&&x.willingness&&
   x.location===site&&int(x.minute,Math.max(0,minute-60),minute)).at(-1);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||!pair||!b?.sapientLife||!Arr.safe(b)||
  b.away===true||b.location!==site||b.owner!==null||s.player.partnerIds?.includes(beastId)||s.battle||
  s.encounter?.threat||s.encounter?.beastId!==beastId||!contact||Arr.statusAt(arr,minute)!=='accepted'||
  require('./independent-original-higher-architectures').usedDay(p,day)||!verify(s,p))
  throw Error('Actual safe independent pair, accepted arrangement, contact and unused day required');
 const rows=p.originalSharedPairMethods||[],old=rows.find(x=>x.source.kind==='design'&&x.source.accepted&&
  x.source.pairSeal===d?.pairSeal&&x.source.methodId===d?.methodId),demo=kind==='demonstration',
  techniqueId=demo?old?.source.techniqueId:d?.humanTechniqueId,ability=E.SPECIES[b.species]?.ability;
 const q={origin:ORIGIN,kind,actorId,identityOriginHash:p.originHash,beastId,beastPersonSeal:b.sapientLife.sourceHash,
  combatSeal:body.npcOrigin.seal,pairSeal:d?.pairSeal,contractReceipt:pair.contractReceipt,arrangementHash:arr.seal,
  arrangementRevision:arr.events.at(-1)?.seal??arr.seal,contact:structuredClone(contact),shift:structuredClone(present.presence),
  site,minute,day,methodId:d?.methodId,techniqueId,humanSource:humanProof(s,p,techniqueId,minute),
  species:b.species,beastAbility:demo?old?.source.beastAbility:d?.beastAbility,abilityHash:ability?hash(ability):null,
  ...(demo?{methodHash:old?.seal}:{}),witness,witnessHash:hash(witness),noDamageHealingOrCopiedPower:true};
 const ctx=sourceContext(s,p,q,rows);
 if(!ctx||!witnessValid(p,q)||rows.length>=480||rows.some(x=>x.source.witnessHash===q.witnessHash||
  x.source.minute+x.source.elapsedMinutes>=minute)||!Agency.evaluate(s,b,pair.bond,'sync_practice').possible)
  throw Error('Genuinely learned human form, current innate beast ability and Stage V pair method required');
 q.law=ctx.sp;
 if(demo&&(body.stamina<q.law.humanCost||b.energy<q.law.beastEnergyCost||b.needs.fatigue>90)||
  minute%1440+(demo?q.law.minutes:5)>1440)throw Error('Actual separate pair resources and safe duration required');
 q.staminaBefore=body.stamina;q.beastEnergyBefore=b.energy;q.beastFatigueBefore=b.needs.fatigue;
 q.humanChoice=Arr.humanChoice(p,q.witnessHash);q.beastChoice=q.humanChoice.accepted?
  Social.sapientChoice(b.sapientLife,Agency.profile(s,b).disposition):null;
 q.accepted=q.humanChoice.accepted&&q.beastChoice?.outcome==='accepted';q.check=null;
 if(q.accepted&&demo){
  body.stamina-=q.law.humanCost;b.energy-=q.law.beastEnergyCost;b.needs.fatigue+=q.law.fatigueCost;
  q.check=C.check(s,{modifier:q.law.modifier,dc:q.law.dc,independentRngOwner:p,privateDisplay:true,
   label:'Original independent limited shared method demonstration'});
 }
 q.rngAfter=p.rngState;q.staminaAfter=body.stamina;q.beastEnergyAfter=b.energy;q.beastFatigueAfter=b.needs.fatigue;
 q.elapsedMinutes=demo?(q.accepted?q.law.minutes:q.law.declinedMinutes):5;
 const seal=hash(q);rows.push({source:q,seal});p.originalSharedPairMethods=rows;
 E.advance(s,q.elapsedMinutes);W.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent shared method history failed replay');
 return {actorId,beastId,methodId:q.methodId,independentlyAccepted:q.accepted,
  designed:kind==='design'&&q.accepted,demonstrated:demo&&!!q.check?.success,
  elapsedMinutes:q.elapsedMinutes,sourceHash:seal,noDamageHealingOrCopiedPower:true,privateToGM:true};
}
function privateStatus(s,p){
 const rows=replay(s,p);if(!rows)throw Error('Original independent dual method history altered');
 return rows.filter(x=>x.source.kind==='design'&&x.source.accepted).map(x=>({
  pairSeal:x.source.pairSeal,methodId:x.source.methodId,sourceHash:x.seal,name:x.source.witness.details.name,
  techniqueId:x.source.techniqueId,beastAbility:x.source.beastAbility,
  demonstrations:rows.filter(y=>y.source.methodHash===x.seal&&y.source.check?.success).length,
  noCombatBonus:true,privateToGM:true}));
}
module.exports={ORIGIN,humanProof,verify,verifyAt,attempt,privateStatus};
