'use strict';
// Original Stage V pairwork. Both genuine participants decide independently.
// The original demonstration is noncombat coordination only. Actual
// combat applications below require later earned stages, independent readiness
// and real separate combat actions, not a damage bonus granted by design.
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
 if(q.species!==b.species&&!b.evolutionHistory?.some(x=>x.old?.species===q.species||x.fromSpecies===q.species||x.previousSpecies===q.species))return null;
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
// A bounded application of the original VI and VIII concepts. Neither a
// designed method nor a practice rank on its own changes combat statistics.
// The partner is an independently acting individual, not the player's pet.
const combatChoices=new WeakMap(),activeAttack=new WeakMap();
const COMBAT_STAGE=Object.freeze({'ward-overlap':6,'reciprocal-echo-aspect':7,'dual-state':8});
function aspectEvidence(s,p,b,q,minute){
 const d=q?.witness?.details,soul=require('./independent-original-bond-contract-law').soulStabilityAt(s,p,minute);
 return !!soul&&soul.stability>=65&&d?.soulSourceSeal===soul.sourceSeal&&
  q.techniqueId==='arcane_ward'&&E.SPECIES[b.species]?.ability?.effect==='sound'&&
  d.humanAspect==='echo-balance'&&d.beastDerivedPattern==='ward-geometry-timing'&&
  prose(d.observedReciprocalFunction)&&prose(d.feedbackLimit)&&
  d.noCopiedOrgansOrSpell===true;
}
function combatMethods(s,p,b,pair,choice,kind){
 const stage=COMBAT_STAGE[kind],minute=s.world.minutes;
 if(!stage)return null;
 if(!pair||pair.bond.syncStage<stage||!pair.bond.contract||pair.bond.fractured||
  !verifyAt(s,p,minute))return null;
 const history=p.originalSharedPairMethods||[];
 for(const x of history){
  const q=x.source;
  if(q.kind!=='design'||!q.accepted||q.beastId!==b.id||q.pairSeal!==pair.base.seal||
   q.techniqueId!==choice.techniqueId||q.species!==b.species||q.minute+q.elapsedMinutes>minute||
   q.witness.details.combatApplication!==kind||
   humanProof(s,p,q.techniqueId,minute)!==q.humanSource)continue;
  const demo=history.find(y=>y.source.kind==='demonstration'&&y.source.methodHash===x.seal&&
   y.source.check?.success&&y.source.minute+y.source.elapsedMinutes<=minute&&
   y.source.witness.details.combatApplication===kind);
  if(demo&&(kind!=='reciprocal-echo-aspect'||(
   Pair.currentAt(s,p,q.pairSeal,demo.source.minute)?.bond.syncStage>=7&&
   aspectEvidence(s,p,b,q,q.minute)&&aspectEvidence(s,p,b,demo.source,demo.source.minute)&&
   require('./independent-original-bond-contract-law').soulStabilityAt(s,p,minute)?.stability>=65)))
   return {design:x.seal,demonstration:demo.seal};
 }
 return null;
}
function chooseCombat(s,choice,enemyPlan){
 const f=s.battle;
 if(!f||!choice?.choosesStrike||!choice.techniqueId||enemyPlan==='retreat')return null;
 const p=Realm.peek(s)?.emergentPeople?.people?.[choice.actorId.slice(9)];
 if(!p||!People.verify(Realm.peek(s),p))return null;
 const ward=choice.techniqueId==='arcane_ward';
 if(ward&&enemyPlan!=='attack')return null;
 const prior=combatChoices.get(s);
 if(prior?.fight===f&&prior.round===f.round)return null;
 for(const r of p.originalBondPairRecognitions||[]){
  const b=s.beasts?.[r.source.beastId];
  if(!b||b.id===f.beastId||!b.sapientLife||!Person.verify(b)||!Arr.safe(b)||
   b.location!==s.world.location||b.away===true||b.owner!==null||
   s.player.partnerIds?.includes(b.id)||b.needs.fatigue>=70)continue;
  const scene=s.chatRuntime?.scene||'',kind=ward?(scene.includes(b.name+' shares echo balance and Ward geometry with '+p.name)?'reciprocal-echo-aspect':'ward-overlap'):'dual-state';
  const phrase=kind==='reciprocal-echo-aspect'?b.name+' shares echo balance and Ward geometry with '+p.name:
   kind==='ward-overlap'?b.name+' overlaps a defensive manifestation with '+p.name:
   b.name+' coordinates a separate strike with '+p.name;
  if(!s.chatRuntime?.scene?.includes(phrase))continue;
  const pair=Pair.current(s,p,r.seal);
  if(!pair||!pair.bond.contract||!Agency.evaluate(s,b,pair.bond,'sync_practice').possible)continue;
  const arr=p.originalSapientArrangements?.find(x=>x.seal===r.source.arrangementHash)||
   p.originalSapientArrangements?.find(x=>x.source.beastId===b.id&&Arr.statusAt(x,s.world.minutes)==='accepted');
  if(!arr||Arr.statusAt(arr,s.world.minutes)!=='accepted')continue;
  const source=combatMethods(s,p,b,pair,choice,kind);
  if(!source)continue;
  let stats=null,ability=null;
  const existing=s.table?.combatants?.['beast:'+b.id];
  if(existing&&(existing.status!=='ok'||existing.stamina<1||existing.wounds[1]>0||existing.wounds[2]>0))continue;
  if(ward){
   if(kind==='reciprocal-echo-aspect'&&s.table?.combatants?.[choice.combatantId]?.stamina<require('./personal-aspect').ACTIVATION_STAMINA)continue;
   // The current supported overlap is an independently learned Ward and
   // a native sound effect. It enables the existing defensive reaction
   // through actual shared timing; no new Ward, steps, M or copied spell.
   ability=E.SPECIES[b.species]?.ability;
   if(ability?.effect!=='sound'||!int(ability.cost,1)||b.energy<ability.cost||
    !b.techniques?.includes(ability.name))continue;
  }else{
   try{
    const assessed=require('./combat-provenance').assessed(s,b.id,{allowUsed:true});
    stats=assessed.stats;
    // A real existing body must agree with its original current-form
    // assessment. Never regenerate stamina or overwrite wounds.
    if(existing&&(!eq(existing.boxes,stats.boxes)||existing.toughness!==stats.toughness||
     existing.defense!==stats.defense||existing.offM!==stats.offM||existing.sapience!==stats.sapience))continue;
    if(!existing&&(b.hp!==b.maxHp||stats.stamina<1))continue;
   }catch{continue;}
  }
  const decision=Social.sapientChoice(b.sapientLife,Agency.profile(s,b).disposition),
   token={fight:f,round:f.round,minute:s.world.minutes,p,b,kind,choice,source,stats,ability,decision,resolved:false};
  combatChoices.set(s,token);
  C.event(s,'combat',decision.outcome==='accepted'?b.name+' independently agrees to the prepared joint action.':
   b.name+' does not join the prepared action.',{origin:'original-independent-combat-pair-decision',beastId:b.id,
   actorId:p.actorId,kind,accepted:decision.outcome==='accepted',noCompelledAction:true});
  return token;
 }
 return null;
}
function eligibleCombat(s,token,kind){
 if(!token||combatChoices.get(s)!==token||token.resolved||token.kind!==kind||
  token.decision.outcome!=='accepted'||s.battle!==token.fight||s.battle.round!==token.round||
  s.world.minutes!==token.minute||token.b.sapientLife.rngState!==token.decision.rngAfter||
  !Arr.safe(token.b)||token.b.location!==s.world.location||token.b.away===true)return false;
 const human=s.table?.combatants?.[token.choice.combatantId];
 return !!human&&human.status==='ok'&&human.wounds[1]===0&&human.wounds[2]===0&&
  s.table?.combatants?.[token.fight.enemyId]?.status==='ok';
}
function resolveWardOverlap(s,token,ward){
 if(!ward||!['ward-overlap','reciprocal-echo-aspect'].includes(token?.kind)||!eligibleCombat(s,token,token.kind))return false;
 token.resolved=true;
 if(token.b.energy<token.ability.cost)return false;
 token.b.energy-=token.ability.cost;
 if(token.kind==='reciprocal-echo-aspect'){
  const body=s.table.combatants[token.choice.combatantId],cost=require('./personal-aspect').ACTIVATION_STAMINA;
  if(body.stamina<cost)return false;
  body.stamina-=cost;token.aspectActive=ward.cast===true;
  C.event(s,'combat',token.aspectActive?token.p.name+' briefly uses the partner’s echo-balance while '+token.b.name+' applies their learned Ward-geometry timing.':
   'The reciprocal aspect fails to form; both participants have expended their own resources.',{
   origin:'original-independent-reciprocal-echo-aspect',actorId:token.p.actorId,beastId:token.b.id,
   active:token.aspectActive,oneExchange:true,noCopiedOrgansOrSpell:true});
 }
 C.event(s,'combat',ward.cast?token.b.name+' times a native resonance against the formed Ward; the pair braces for the attack.':
  token.b.name+' spends the native resonance, but the Ward did not form.',{
  origin:'original-independent-combined-ward-manifestation',beastId:token.b.id,
  actorId:token.p.actorId,active:ward.cast,methodSource:token.source.design,
  separateNativeEnergyPaid:true,noExtraWardOrAttack:true});
 return ward.cast===true;
}
// Only the currently resolved temporary aspect, at the actual incoming
// attack. The shared pattern ends with the exchange, not a permanent stat.
function defensiveEffect(s,targetId,attackerId){
 const t=combatChoices.get(s),human=s.table?.combatants?.[targetId];
 if(!t||t.kind!=='reciprocal-echo-aspect'||!t.resolved||!t.aspectActive||
  t.fight!==s.battle||t.round!==s.battle.round||t.minute!==s.world.minutes||
  targetId!==t.choice.combatantId||attackerId!==t.fight.enemyId||
  human?.status!=='ok'||!Arr.safe(t.b)||t.b.location!==s.world.location||t.b.away===true)
  return {defense:0,toughness:0};
 return require('./personal-aspect').modeEffect('balance');
}
function resolveDualStrike(s,token,humanAttack){
 if(!humanAttack||!eligibleCombat(s,token,'dual-state'))return null;
 token.resolved=true;
 const b=token.b,k=token.stats,id='beast:'+b.id;
 if(!s.table?.combatants?.[id])require('./unified').ensureBeast(s,{beastId:b.id,...k});
 const body=s.table.combatants[id];
 if(body.status!=='ok')return null;
 // It is the beast's own ordinary anatomical strike; the human's spell
 // has already spent its own energy and rolled. No added magnitude,
 // pooled damage or assumption that the beast learned the spell.
 activeAttack.set(s,token);
 let out;
 try{out=require('./combat').attack(s,{attackerId:id,targetId:token.fight.enemyId,
  modifier:k.attack,damage:k.damage,offM:k.offM,nonlethal:true,brace:false,independentPairBeast:token});}
 finally{activeAttack.delete(s);}
 return {beastId:b.id,actorId:token.p.actorId,hit:out.hit,roll:out.roll,
  observedOpponent:require('./combat').observedCombatant(s.table.combatants[token.fight.enemyId]),
  independentlyChosen:true,ownAnatomicalStrike:true,noCombinedDamageOrCopiedTechnique:true};
}
function combatRng(s,token,opts){
 if(activeAttack.get(s)!==token||token.kind!=='dual-state'||!token.resolved||
  s.battle!==token.fight||s.world.minutes!==token.minute||opts.attackerId!=='beast:'+token.b.id||
  opts.targetId!==token.fight.enemyId||opts.modifier!==token.stats.attack||opts.damage!==token.stats.damage||
  opts.offM!==token.stats.offM||opts.nonlethal!==true||opts.extraAction)
  throw Error('Actual independent dual-state beast action required');
 return token.b.sapientLife;
}
module.exports={ORIGIN,COMBAT_STAGE,aspectEvidence,defensiveEffect,humanProof,verify,verifyAt,attempt,privateStatus,combatMethods,chooseCombat,resolveWardOverlap,resolveDualStrike,combatRng};
