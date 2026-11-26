'use strict';
// A thin adapter in the existing independent field. The original Arcane
// journal owns every Mana debit; the common field owns time and effects.
const Crypto=require('node:crypto'),C=require('./core'),Combat=require('./combat'),
 Study=require('./independent-original-basic-techniques'),Mana=require('./independent-arcane-external-mana'),
 Clock=require('./shared-world-clock'),Presence=require('../world/person-presence');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=structuredClone,
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 person=(s,id)=>s.table?.realm?.emergentPeople?.people?.[id.slice(9)],
 history=(p,owner)=>owner==='early'?p.originalEarlyDisciplinePreparation?.arcane?.manaRests||[]:Mana.ledger(p,owner)?.sessions||[],
 energy=(v)=>({currentMana:v.mana,capacity:v.capacity}),
 choice=(p,w,behavior,before,fatigue=p.fatigue)=>({origin:w.profile.techniqueId==='arcane_ward'?'original-independent-field-ward-choice-v2':'original-independent-field-spark-choice-v2',window:w,
  individualOriginHash:p.originHash,personality:p.personality,fatigue,opponentBehaviorHash:hash(behavior),
  ...require('./combat-agency').individualStrikeChoice({personality:p.personality,fatigue,predatoryThreat:behavior.style==='predatory',rngBefore:before})});
function terms(p,a,mana,stamina){
 const prepared=a.preparedVariation===undefined?null:{mode:a.preparedVariation,stamina,...(a.preparedVariation==='composed'?{source:a.source}:{})};
 return Study.castTerms(Study.rows(p),a.techniqueId,a.source,a.minute,a.stage,mana,true,prepared);
}
function termsMatch(p,a,mana,stamina){
 const t=terms(p,a,mana,stamina);
 return !!t&&a.manaCost===t.manaCost&&a.castingDC===t.castingDC&&
  (a.techniqueId==='arcane_ward'?a.wardSteps===3&&a.wardMagnitude===0&&t.wardSteps===3&&t.wardMagnitude===0&&a.preparedVariation===undefined:
   a.techniqueId==='arcane_spark'&&a.damage===t.damage&&a.offM===t.offM&&a.nonlethal===true)&&a.variationMode===t.variationMode&&a.preparedVariation===t.preparedVariation&&eq(a.composition,t.composition)&&
  (a.extraStamina||0)===(t.extraStamina||0)&&a.modifier===Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+
   2*require('./independent-candidate-skills').at(p,'arcane',a.minute).rank+(t.modifierDelta||0);
}
function candidateContactProfile(s,actorId,mode,learnedSource,hollowCrown,techniqueId='arcane_spark'){
 if(s.mechanicsVersion!==2||!['arcane_spark','arcane_ward'].includes(techniqueId)||techniqueId==='arcane_ward'&&mode!==undefined||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId))
  throw Error('Actual candidate independent Arcane human required');
 const p=person(s,actorId),combatantId='npc_'+actorId.slice(9),b=s.table.combatants[combatantId],
  minute=s.world.minutes,site=s.world.location;
 if(!p||p.actorId!==actorId||p.status!=='active'||!b||b.status!=='ok'||b.npcOrigin?.actorId!==actorId||
  !int(b.stamina,1)||!require('./unified').currentNpcWoundCondition(s,actorId))
  throw Error('Actual active independent Arcane body required');
 const shift=Presence.resolve(s.table.realm,actorId,site,Math.floor(minute/1440),minute%1440)?.presence,
  account=Mana.techniqueAccount(s,p),v=account?.v;
 if(!shift||shift.actorId!==actorId||shift.originHash!==p.originHash||!v||
  !require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed||
  !require('./independent-candidate-skills').verifySources(s,p))throw Error('Original Arcane history, conduit and presence required');
 const potential=hollowCrown===undefined?0:require('./arcane-hollow-crown').npcApplicationAccess(s,p,{stage:v.stage,minute,site,d:hollowCrown}).potential;
 const selected=Study.selectCastTerms(Study.rows(p),techniqueId,minute,v.stage,v.mana+potential,true,
  mode===undefined?null:{mode,stamina:b.stamina,...(mode==='composed'&&learnedSource!==undefined?{source:learnedSource}:{})});
 if(!selected)throw Error('Actual learned independent Arcane form and available Mana required');
 if(learnedSource!==undefined&&selected.source!==learnedSource)throw Error('Current source-bound independent learned Arcane form required');
 const learned=Study.rows(p).find(x=>x.seal===selected.source);
 return {actorId,combatantId,site,minute,shiftHash:shift.hash,originalShift:clone(shift),originalEntrySeal:b.npcOrigin.seal,
  individualOriginHash:p.originHash,techniqueId,learnedAtMinute:learned.source.endMinute,
  owner:v.owner,stage:v.stage,...selected,...(hollowCrown===undefined?{}:{hollowCrown:clone(hollowCrown)}),modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+
   2*require('./independent-candidate-skills').at(p,'arcane',minute).rank+(selected.modifierDelta||0),
  privateToGM:true,requiresActualTacticalCommit:true,combatReady:false};
}
// Bounded far-side contact: stationary hold or completed original retreat.
// A bounded unassisted approach may precede contact. Preflight is not consent.
function candidateWildContactWindow(s,actorId,e,pos,index,enemyAction){
 const d=e?.details,q=d?.independentArcaneContactOpportunity;
 if(!q||d.independentQiContactOpportunity!==undefined)
  throw Error('Actual isolated stationary independent Arcane opportunity required');
 const a=candidateContactProfile(s,actorId,q.preparedVariation,q.learnedTechniqueSource,q.hollowCrown);
 return wildWindow(s,actorId,e,pos,index,a,Clock.read(s).carry,enemyAction??(q.concurrentContact!==undefined?(require('./combat-agency').choose(s).plan==='attack'?'strike':null):q.movingTargetContact===undefined?null:require('./combat-agency').choose(s).plan));
}
function wildWindow(s,actorId,e,pos,index,a,carry,enemyAction){
 return require('./tactical-independent-wild-contact').window(s,{actorId,event:e,pos,index,profile:a,person:person(s,actorId),opportunity:e.details.independentArcaneContactOpportunity,
  carry,enemyAction,intent:'guard',reach:require('./typed-quantity').make('distance','1000'),
  intersectionError:'Independent Arcane endpoint would intersect the original target',rangeError:'Independent Spark is outside the supported one-metre local contact budget'});
}
function personalSnapshot(s,id,a){
 const p=person(s,id),account=Mana.techniqueAccount(s,p);
 return {actorId:id,individualOriginHash:p.originHash,owner:a.owner,rng:p.rngState,body:clone(s.table.combatants[a.combatantId]),
  energy:energy(account.v),restCount:account.history.length,restSeal:account.history.at(-1)?.seal??null,
  ...(a.hollowCrown===undefined?{}:{ambientStockCursor:require('./arcane-hollow-crown').stockCursor(s)})};
}
function verifyGroupOpeningProfile(s,p,a,snapshot,minute,site){
 try{
  const r=history(p,a.owner),learned=Study.rows(p).find(x=>x.seal===a.source);
  let potential=0;
  if(a.techniqueId==='arcane_ward'&&snapshot.body.ward?.steps>0)return false;
  if(a.hollowCrown!==undefined){
   const H=require('./arcane-hollow-crown'),prefix=H.stockPrefix(s,snapshot.ambientStockCursor,minute),
    at={...prefix,world:{...prefix.world,minutes:minute,location:site}};
   potential=H.npcApplicationAccess(at,p,{stage:a.stage,minute,site,d:a.hollowCrown}).potential;
  }else if(snapshot.ambientStockCursor!==undefined)return false;
  return !!learned&&a.learnedAtMinute===learned.source.endMinute&&a.learnedAtMinute<=minute&&
   a.actorId===p.actorId&&a.individualOriginHash===p.originHash&&a.combatantId==='npc_'+p.id&&
   a.minute===minute&&a.site===site&&a.shiftHash===a.originalShift.hash&&
   Presence.historicalEmergentShift(p,a.originalShift,site,minute)&&
   a.originalEntrySeal===snapshot.body.npcOrigin?.seal&&snapshot.body.status==='ok'&&
   snapshot.owner===a.owner&&int(snapshot.rng,1,0xffffffff)&&int(snapshot.restCount,1,r.length)&&
   snapshot.restSeal===r[snapshot.restCount-1].seal&&
   int(snapshot.energy.currentMana,0,snapshot.energy.capacity)&&snapshot.energy.currentMana+potential>=a.manaCost&&
   snapshot.energy.capacity===(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcCapacity(s,p,a.stage):require('./build').arcaneProfile(a.stage).mana)&&
   termsMatch(p,a,snapshot.energy.currentMana+potential,snapshot.body.stamina)&&
   require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed;
 }catch{return false;}
}
function prepareGroupContact(s,w,op,snapshot){
 return prepareContact(s,w,op,snapshot,false);
}
function prepareContact(s,w,op,snapshot,wild){
 const a=w.profile,p=person(s,a.actorId),body=s.table.combatants[a.combatantId],target=s.table.combatants[w.targetId],
  account=Mana.techniqueAccount(s,p),v=account?.v,behavior=wild?clone(s.battle.enemyBehavior):{style:'human-conflict',targetId:w.targetId,nonlethal:true};
 if(s.battle?.mode!==(wild?'tactical-v2':'tactical-independent-v2')||!snapshot||!v||v.owner!==a.owner||v.stage!==a.stage||
  snapshot.actorId!==a.actorId||snapshot.individualOriginHash!==p.originHash||snapshot.owner!==a.owner||p.status!=='active'||body.status!=='ok'||target.status!=='ok'||
  body.conditions?.length||!termsMatch(p,a,op.hollowCrown===undefined?v.mana:a.manaCost,body.stamina)||!int(body.stamina,1)||
  (w.approach&&(body.wounds.some(n=>n>0)||body.stamina<1+(a.extraStamina||0)))||
  (body.wounds.some(n=>n>0)&&!(typeof op.currentFunctionalObservation==='string'&&op.currentFunctionalObservation.trim().length>=25&&op.noRestoredFunctionAssumed===true))||
  account.history.length>=(v.owner==='higher'?960:480)||account.lastEnd>a.minute||
  !require('./independent-candidate-skills').timeline(p).available(w.interval.start.minute,w.interval.end.minute+1))
  throw Error('Actual available independent Arcane contact required');
 const ward=a.techniqueId==='arcane_ward';
 if(ward&&(wild||body.ward?.steps>0||w.wardFormedAt===undefined))throw Error('Actual available independent defensive Ward opportunity required');
 if(ward&&require('./independent-original-cross-coherence').support(p,a.minute).bonus)
  throw Error('Active independent hybrid Ward support needs its original fractional reconciliation');
 const ambient=op.hollowCrown===undefined?null:{a,w,d:clone(op.hollowCrown),before:v.mana};
 if(ambient)require('./arcane-hollow-crown').npcApplicationFunding(s,p,{...ambient,cost:a.manaCost});
 const previous=account.history.at(-1)?.source;
 if(previous?.independentField===true&&Clock.comparePoints(previous.decision.source.window.interval.end,w.interval.start)>0)
  throw Error('Overlapping original independent Mana commitment');
 const decision=choice(p,w,behavior,p.rngState),sta=decision.accepted?(a.extraStamina||0)+(w.approach?1:0):0;
 const source={origin:Mana.ORIGIN,purpose:ward?Mana.WARD:Mana.SPARK,independentField:true,...(wild?{wildlifeContact:true}:{}),owner:a.owner,stage:a.stage,actorId:a.actorId,
  identityOriginHash:p.originHash,minute:a.minute,endMinute:a.minute,...(a.owner==='early'?{completedMinute:a.minute}:{}),
  combatSeal:a.originalEntrySeal,learnedSource:a.source,decision:{source:decision,seal:hash(decision)},behavior,
  manaBefore:v.mana,capacity:v.capacity,energyBefore:energy(v),actorBefore:clone(body),targetAtCommit:clone(target),
  difficultyContext:op.difficultyContext??null,staminaSpent:sta,noSeparateReserve:true,
  ...(w.approach?{actorCentreAfter:decision.accepted?w.contactCentre:w.actorCentre}:{})};
 return {source,p,body,target,account,window:w,a,actorId:a.actorId,...(ambient?{ambient}:{})};
}
function commitPersonalCost(t){
 const {source,p,body}=t,d=source.decision.source;
 if(p.rngState!==d.rngBefore||body.stamina!==source.actorBefore.stamina)
  throw Error('Independent Arcane commitment changed');
 p.rngState=d.rngAfter;body.stamina-=source.staminaSpent;
}
function preflightAmbient(s,t,pending){
 if(!t.ambient)return null;
 const H=require('./arcane-hollow-crown'),debit=H.npcApplicationFunding(s,t.p,{...t.ambient,cost:t.a.manaCost,pending}).debit;
 t.source.hollowCrownPreflight={cursor:H.stockCursor(s),debit};return debit;
}
function actualWardCheck(s,p,a,body,context,support){
 return C.check(s,{modifier:a.modifier+support.bonus,dc:a.castingDC,label:'Independent First-Circle Ward',
  independentRngOwner:p,privateDisplay:true,...(context===null?{}:{difficultyContext:context})});
}
function groupCheck(s,t,pending=[]){
 const {source,body,target,window,a}=t;
 source.checkActorBefore=clone(body);source.checkTargetBefore=clone(target);
 const ward=a.techniqueId==='arcane_ward',accepted=source.decision.source.accepted,interrupted=accepted&&(body.status!=='ok'||target.status!=='ok');
 if(interrupted)source.interruptedBeforeContact=true;
 source.attackPrepared=!ward&&accepted&&!interrupted?Combat.candidateSparkContact(s,{actorId:a.actorId,targetId:window.targetId,
  profile:a,...(source.difficultyContext===null?{}:{difficultyContext:source.difficultyContext})}):null;
 if(ward){
  const support=require('./independent-original-cross-coherence').support(t.p,a.minute);
  if(support.bonus)throw Error('Active independent hybrid Ward support needs its original fractional reconciliation');
  source.wardCheck=accepted&&!interrupted?actualWardCheck(s,t.p,a,body,source.difficultyContext,support):null;
 }
 source.rngAfter=t.p.rngState;
 source.amount=accepted?(interrupted?a.manaCost:ward?require('./arcane-ward').applyCast(clone(body),source.wardCheck,a.manaCost).manaSpent:
  source.attackPrepared.fizzle?source.attackPrepared.manaSpent:a.manaCost):0;
 if(accepted&&t.ambient){
  source.hollowCrownFunding=require('./arcane-hollow-crown').npcApplicationFunding(s,t.p,{...t.ambient,cost:source.amount,pending});
 }
 source.manaAfter=source.manaBefore-(source.hollowCrownFunding?.debit.source.detachedSpent??source.amount);source.energyAfter={currentMana:source.manaAfter,capacity:source.capacity};
}
function finishGroupContact(s,t){
 const {source,p,account,target}=t;
 source.targetBefore=clone(target);source.worldRngBefore=s.rngState;
 source.attack=source.attackPrepared?Combat.applyCandidateSparkContact(s,source.attackPrepared,t.a):null;
 if(t.a.techniqueId==='arcane_ward'){
  const before=clone(t.body),effect=source.wardCheck?require('./tactical-ward').formTimed(t.body,source.wardCheck,t.a.manaCost,t.window.wardFormedAt):null;
  source.wardEffect={before,after:clone(t.body),effect,cast:source.wardCheck?.success===true,noTransferToOtherBody:true};
 }
 source.worldRngAfter=s.rngState;source.actorAfterStamina=t.a.techniqueId==='arcane_ward'?t.body.stamina:source.actorBefore.stamina-source.staminaSpent;
 source.targetAfter=clone(target);
 const receipt={source,seal:hash(source)};Mana.appendTechnique(p,account,receipt);return receipt;
}
function linkedWild(s,row){
 const w=row?.source?.decision?.source?.window;
 const found=[s.battle,...(s.table?.tacticalEncounterHistory||[]).filter(x=>x.seal===hash(x.source)&&x.source.openingSeal===w?.openingSeal).map(x=>x.source.battle)].filter(f=>f?.mode==='tactical-v2'&&f.tacticalOpening?.seal===w?.openingSeal);
 if(found.length!==1)return null;
 const f=found[0],r=f.tacticalActions?.rows?.[w.index-1],z=r?.source;
 if(f.tacticalOpening.seal!==hash(f.tacticalOpening.source)||!z||r.seal!==hash(z)||z.witnessHash!==hash(z.witness)||z.witnessHash!==w.witnessHash||z.index!==w.index||z.openingSeal!==w.openingSeal||z.intent!=='guard'||z.result.enemyAction!==(w.concurrent?'strike':w.targetMotion?'retreat':'hold')||!eq(z.result.independentArcaneContact,row))return null;
 return {f,event:z.witness,index:w.index,result:z.result};
}
function prepareWildContact(s,event,pos,index,enemyAction){
 const q=event.details.independentArcaneContactOpportunity,snap=s.battle.tacticalActions?.initial?.independentArcaneParticipant;
 const plan=require('./combat-agency').choose(s).plan,expected=q.concurrentContact!==undefined?'strike':q.movingTargetContact===undefined?'hold':'retreat';
 if(index!==1||!snap||plan!==(expected==='strike'?'attack':expected)||(enemyAction!==undefined&&enemyAction!==expected))
  throw Error('Actual first independent Arcane wildlife commitment required');
 const w=candidateWildContactWindow(s,q.actorId,event,pos,index,expected),t=prepareContact(s,w,q,snap,true);
 if(t.ambient)preflightAmbient(s,t,[]);
 commitPersonalCost(t);return t;
}
function resolveWildContact(s,event,pos,index,enemyAction){
 const t=prepareWildContact(s,event,pos,index,enemyAction);
 if(t.window.concurrent)throw Error('Concurrent Arcane contact requires original event chronology owner');
 groupCheck(s,t);return finishGroupContact(s,t);
}
function restoreWildParticipant(s,snap){
 const p=person(s,snap.actorId),id=snap.actorId.slice(9),body=s.table.combatants['npc_'+id],r=p&&history(p,snap.owner);
 if(!p||p.originHash!==snap.individualOriginHash||body?.npcOrigin?.seal!==snap.body?.npcOrigin?.seal||!r||!int(snap.rng,1,0xffffffff)||!int(snap.restCount,1,r.length)||r[snap.restCount-1].seal!==snap.restSeal)throw Error('Unverified original Arcane wildlife participant');
 const copy=clone(p);copy.rngState=snap.rng;
 if(snap.owner==='early'){copy.originalEarlyDisciplinePreparation.arcane.manaRests=r.slice(0,snap.restCount);copy.originalArcaneCore.currentMana=snap.energy.currentMana;}
 else {const ledger=Mana.ledger(copy,snap.owner);if(!ledger)throw Error('Missing original Arcane ledger');ledger.sessions=r.slice(0,snap.restCount);if(snap.owner!=='higher')ledger.manaRemaining=snap.energy.currentMana;}
 const realm=s.table.realm;
 return {...s,table:{...s.table,realm:{...realm,emergentPeople:{...realm.emergentPeople,people:{...realm.emergentPeople.people,[id]:copy}}},combatants:{...s.table.combatants,['npc_'+id]:clone(snap.body)}}};
}
function sameWildParticipant(a,b,snap){
 const x=person(a,snap.actorId),y=person(b,snap.actorId),id='npc_'+snap.actorId.slice(9);
 return eq(x,y)&&eq(a.table.combatants[id],b.table.combatants[id]);
}
function verifyArchivedWild(s,f,r){
 const q=r.source.result.independentArcaneContact,op=r.source.witness.details.independentArcaneContactOpportunity;
 if(!q&&!op)return;
 const snap=f.tacticalActions.initial.independentArcaneParticipant,p=snap&&person(s,snap.actorId);
 if(!q||!op||!p||r.source.index!==1||q.source.actorId!==snap.actorId||!eq(q.source.actorBefore,snap.body)||q.source.decision.source.rngBefore!==snap.rng||!hasReceipt(p,q)||!replayGroupContact(s,p,q,snap.owner,snap.energy,{minute:f.tacticalOpening.source.started,subMinute:f.tacticalActions.initial.independentArcaneCarry}))throw Error('Unverified archived independent Arcane wildlife contact');
}
function replayGroupContact(s,p,row,owner,balance,priorEnd){
 try{
  const q=row.source,w=q.decision.source.window,a=w.profile,Field=require('./tactical-independent-field'),wild=q.wildlifeContact===true,link=wild?linkedWild(s,row):Field.linkedContact(s,row),
   body=s.table.combatants['npc_'+p.id],r=history(p,owner),index=r.findIndex(x=>x.seal===row.seal),ward=a.techniqueId==='arcane_ward';
  if(!link||index<0||row.seal!==hash(q)||q.origin!==Mana.ORIGIN||q.purpose!==(ward?Mana.WARD:Mana.SPARK)||q.independentField!==true||ward&&wild||
   q.owner!==owner||q.stage!==a.stage||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   a.actorId!==p.actorId||a.individualOriginHash!==p.originHash||a.owner!==owner||q.combatSeal!==body.npcOrigin?.seal||
   q.combatSeal!==a.originalEntrySeal||q.learnedSource!==a.source||q.minute!==a.minute||q.endMinute!==q.minute||
   (owner==='early'?q.completedMinute!==q.minute:q.completedMinute!==undefined)||
   !int(q.minute,0,s.world.minutes)||Clock.comparePoints(w.interval.start,priorEnd)<0||
   !Presence.historicalEmergentShift(p,a.originalShift,a.site,a.minute)||a.shiftHash!==a.originalShift.hash||
   q.noSeparateReserve!==true||!eq(q.energyBefore,balance)||q.manaBefore!==balance.currentMana||q.capacity!==balance.capacity||
   q.capacity!==(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion===9?require('./arcane-hollow-crown').npcCapacity(s,p,a.stage):require('./build').arcaneProfile(a.stage).mana)||
   !termsMatch(p,a,q.hollowCrownFunding!==undefined||a.hollowCrown!==undefined?a.manaCost:balance.currentMana,q.actorBefore.stamina)||
   q.actorBefore.npcOrigin?.seal!==a.originalEntrySeal||q.actorBefore.status!=='ok'||!int(q.actorBefore.stamina,1,q.actorBefore.maxStamina)||
   !eq(q.behavior,wild?link.f.enemyBehavior:{style:'human-conflict',targetId:w.targetId,nonlethal:true})||
   q.decision.seal!==hash(q.decision.source)||!eq(q.decision.source,choice(p,w,q.behavior,q.decision.source.rngBefore,q.decision.source.fatigue))||
   !require('./congenital-phenotype').externalConduit(p.mechanicalFoundation.congenitalPhenotype,'ordinary-external-mana').allowed)
   return null;
  const prev=r[index-1]?.source;
  if(prev?.independentField===true&&Clock.comparePoints(prev.decision.source.window.interval.end,w.interval.start)>0)return null;
  const op=wild?link.event.details.independentArcaneContactOpportunity:link.event.details.opportunities.find(x=>x.actorId===p.actorId);
  if(!op||!eq(q.difficultyContext,op.difficultyContext??null))return null;
  if(wild){
   const snap=link.f.tacticalActions.initial.independentArcaneParticipant,d=link.event.details,Q=require('./typed-quantity');
   if(!snap||link.index!==1||op.preparedVariation!==a.preparedVariation||!verifyGroupOpeningProfile(s,p,a,snap,a.minute,a.site)||!eq(q.actorBefore,snap.body)||q.decision.source.rngBefore!==snap.rng||!eq(q.energyBefore,snap.energy)||!eq(q.targetAtCommit,q.checkTargetBefore)||!eq(q.targetBefore,q.checkTargetBefore)||!eq(q.checkActorBefore,{...q.actorBefore,stamina:q.actorBefore.stamina-q.staminaSpent})||!eq(Q.add(d.elapsed,w.interval.elapsed),link.result.position.elapsed))return null;
   const at={...s,world:{...s.world,minutes:a.minute,location:a.site},battle:link.f};
   if(!eq(wildWindow(at,p.actorId,link.event,{elapsed:d.elapsed,separation:d.separation,extent:Q.add(d.playerForwardExtent,d.beastForwardExtent)},link.index,a,link.f.tacticalActions.initial.independentArcaneCarry,link.result.enemyAction),w))return null;
   if(w.targetMotion&&(!eq(link.result.position.separation,w.targetMotion.targetCentreAfter)||link.result.decision?.plan!=='retreat'||link.result.beastCost!==1||!eq(link.result.contactAt,w.targetMotion.contactAt)))return null;
   if(w.concurrent){const v=link.result,seq=v.independentContactSequence,t=w.concurrent,npc=seq?.find(x=>x.actor==='independent'),beast=seq?.find(x=>x.actor==='beast');
    if(v.decision?.plan!=='attack'||v.beastCost!==1||v.beastAction?.reachable!==true||v.playerAction?.attempted!==false||!eq(v.position.separation,w.targetCentre)||seq?.length!==2||!eq(npc?.at,t.contactAt)||!eq(beast?.at,t.ordinaryContactAt)||
     !eq(v.contactAt,Q.compare(t.contactAt,t.ordinaryContactAt)<=0?t.contactAt:t.ordinaryContactAt)||v.simultaneousDefenseOrder!==(eq(t.contactAt,t.ordinaryContactAt)?'independent-then-ordinary':null)||
     npc.result!==(q.interruptedBeforeContact?'interrupted before contact':q.attack?.fizzle?'fizzle':q.attack?.wound?.result??(q.decision.source.accepted?'miss':'declined'))||
     seq[0].actor!==(Q.compare(t.contactAt,t.ordinaryContactAt)<=0?'independent':'beast'))return null;
   }
  }else{const opening=link.f.tacticalOpening.source.participants.find(x=>x.actorId===p.actorId);
   if(!opening||!eq(opening.profile,a)||!eq(Field.window(link.f,link.event,link.index,a,op),w))return null;}
  const accepted=q.decision.source.accepted,sta=accepted?(a.extraStamina||0)+(w.approach?1:0):0,
   interrupted=accepted&&(q.checkActorBefore.status!=='ok'||q.checkTargetBefore.status!=='ok');
  if(w.approach?(!wild||q.actorBefore.wounds.some(n=>n>0)||q.actorBefore.stamina<1+(a.extraStamina||0)||!eq(q.actorCentreAfter,accepted?w.contactCentre:w.actorCentre)||!eq(link.result.contactAt,w.approach.contactAt)):q.actorCentreAfter!==undefined)return null;
  if(q.staminaSpent!==sta||(!ward&&q.actorAfterStamina!==q.actorBefore.stamina-sta)||
   (interrupted?q.interruptedBeforeContact!==true:q.interruptedBeforeContact!==undefined)||!int(q.worldRngBefore,1,0xffffffff))return null;
  const copy={actorId:p.actorId,rngState:q.decision.source.rngAfter},
   scratch={mechanicsVersion:2,world:{minutes:a.minute,location:a.site},log:[],rngState:q.worldRngBefore,player:{},
    battle:wild?{mode:'tactical-v2',enemyId:w.targetId,beastId:link.f.beastId,tacticalActions:{initial:link.f.tacticalActions.initial},tacticalOpening:link.f.tacticalOpening}:{mode:'tactical-independent-v2',tacticalOpening:link.f.tacticalOpening},
    table:{realm:{emergentPeople:{people:{[p.id]:copy}}},combatants:{[a.combatantId]:clone(q.checkActorBefore),[w.targetId]:clone(q.checkTargetBefore)}}};
  const prepared=!ward&&accepted&&!interrupted?Combat.candidateSparkContact(scratch,{actorId:p.actorId,targetId:w.targetId,profile:a,
   ...(q.difficultyContext===null?{}:{difficultyContext:q.difficultyContext})}):null;
  if(!eq(prepared,q.attackPrepared))return null;
  let wardCheck=null,wardEffect=null;
  if(ward){
   const support=require('./independent-original-cross-coherence').support(p,a.minute);
   if(support.bonus||q.wardSupport!==undefined||q.actorBefore.ward?.steps>0)return null;
   wardCheck=accepted&&!interrupted?actualWardCheck(scratch,copy,a,q.checkActorBefore,q.difficultyContext,support):null;
   if(!eq(wardCheck,q.wardCheck))return null;
   const before=clone(q.checkActorBefore),after=clone(before),effect=wardCheck?require('./tactical-ward').formTimed(after,wardCheck,a.manaCost,w.wardFormedAt):null;
   wardEffect={before,after,effect,cast:wardCheck?.success===true,noTransferToOtherBody:true};
   if(!eq(q.wardEffect,wardEffect)||q.actorAfterStamina!==after.stamina)return null;
  }else if(q.wardCheck!==undefined||q.wardEffect!==undefined||q.wardSupport!==undefined)return null;
  const amount=accepted?(interrupted?a.manaCost:ward?wardEffect.effect.manaSpent:prepared.fizzle?prepared.manaSpent:a.manaCost):0;
  let personal=amount;
  if(op.hollowCrown!==undefined){
   const H=require('./arcane-hollow-crown'),args={a,w,d:op.hollowCrown,before:balance.currentMana},pre=q.hollowCrownPreflight;
   if(!pre)return null;
   const prefix=H.stockPrefix(s,pre.cursor,a.minute),at={...prefix,world:{...prefix.world,minutes:a.minute,location:a.site}};
   const contacts=wild?[row]:link.f.rows[link.index-1].source.result.contacts,idx=contacts.findIndex(x=>x.seal===row.seal);
   if(idx<0||wild&&!eq(pre.cursor,link.f.tacticalActions.initial.independentArcaneParticipant.ambientStockCursor))return null;
   const earlier=contacts.slice(0,idx).filter(x=>x.source.hollowCrownPreflight!==undefined);
   if(earlier.some(x=>!eq(x.source.hollowCrownPreflight.cursor,pre.cursor)))return null;
   const maximum=H.npcApplicationFunding(at,p,{...args,cost:a.manaCost,pending:earlier.map(x=>x.source.hollowCrownPreflight.debit)});
   if(!eq(maximum.debit,pre.debit))return null;
   if(accepted){
    if(!q.hollowCrownFunding)return null;
    H.npcApplicationFunding(s,p,{...args,cost:a.manaCost,recorded:q.hollowCrownFunding,preview:true});
    const funding=H.npcApplicationFunding(s,p,{...args,cost:amount,recorded:q.hollowCrownFunding});
    if(!eq(funding,q.hollowCrownFunding))return null;
    // The actual stock side follows the same original contact order.
    const ledger=s.table[require('../world/hollow-crown-ambient-supply').KEY],
     paidEarlier=contacts.slice(0,idx).filter(x=>x.source.hollowCrownFunding?.mode==='draw').length,
     actual=ledger?.[pre.cursor.count+paidEarlier];
    if(actual?.source?.kind!=='delivery'||!eq(actual.source.debit,funding.debit))return null;
    personal=funding.debit.source.detachedSpent;
   }else{
    if(q.hollowCrownFunding!==undefined)return null;
   }
  }else if(q.hollowCrownFunding!==undefined||q.hollowCrownPreflight!==undefined||balance.currentMana<a.manaCost)return null;
  const after={currentMana:balance.currentMana-personal,capacity:balance.capacity};
  if(q.amount!==amount||q.manaAfter!==after.currentMana||!eq(q.energyAfter,after))return null;
  scratch.table.combatants[w.targetId]=clone(q.targetBefore);
  const attack=prepared?Combat.applyCandidateSparkContact(scratch,prepared,a):null;
  return eq(q.attack,attack)&&eq(q.targetAfter,scratch.table.combatants[w.targetId])&&q.rngAfter===copy.rngState&&
   q.worldRngAfter===scratch.rngState?after:null;
 }catch{return null;}
}
function validDebit(s,p,row,owner,stage,before,capacity,previousEnd){
 const q=row.source;
 if(s.mechanicsVersion!==2||q.stage!==stage||q.minute<previousEnd)return false;
 const priorEnd={minute:previousEnd,subMinute:require('./typed-quantity').make('elapsed','0')};
 return !!replayGroupContact(s,p,row,owner,{currentMana:before,capacity},priorEnd);
}
function hasReceipt(p,receipt){return history(p,receipt.source.owner).some(x=>eq(x,receipt));}
function sameParticipant(s,p,x,a){
 const account=Mana.techniqueAccount(s,p);
 return !!account&&p.rngState===a.rng&&account.v.owner===x.snapshot.owner&&eq(energy(account.v),a.energy)&&
  account.history.length===a.count&&(account.history.at(-1)?.seal??null)===a.last;
}
module.exports={candidateContactProfile,candidateWildContactWindow,prepareWildContact,resolveWildContact,restoreWildParticipant,sameWildParticipant,verifyArchivedWild,personalSnapshot,verifyGroupOpeningProfile,prepareGroupContact,
 commitPersonalCost,preflightAmbient,groupCheck,finishGroupContact,replayGroupContact,validDebit,hasReceipt,sameParticipant};
