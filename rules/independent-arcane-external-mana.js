'use strict';
// An external expenditure is a receipt IN the existing Arcane owner, not
// a parallel reserve. Boundary Domain and basic combat forms consume it.
const Crypto=require('node:crypto'),Build=require('./build');
const ORIGIN='source-owned-independent-arcane-external-mana-debit-v1',
 PURPOSE='rift-boundary-domain',COST=18,MINUTES=120,SPARK='arcane-spark-combat',WARD='arcane-ward-combat',
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b;
const CIVIC='arcane-civic-audit';
function civicDebitProof(p,a){
 const row=['second','matrix','higher'].flatMap(k=>ledger(p,k)?.sessions||[]).find(x=>x.seal===a.energyDebitSeal),q=row?.source;
 return !!q&&row.seal===hash(q)&&q.origin===ORIGIN&&q.purpose===CIVIC&&q.actorId===p.actorId&&
  q.minute===a.minute&&q.endMinute===a.minute+a.elapsedMinutes&&q.witnessHash===a.witnessHash&&
  q.matrixSeal===a.powerSource?.seal&&q.amount===1&&q.stage>=3;
}
function civicPreflight(s,p,a){
 const v=current(s,p),r=v&&ledger(p,v.owner),last=r?.sessions.at(-1)?.source,
  end=last?(last.endMinute??((last.startMinute??last.minute)+last.actualMinutes)):0;
 if(!r||v.stage<3||v.mana<1||!int(end,0,a.minute)||a.jobId!=='lumenfall_arcane_audit'||
  r.sessions.length>=(v.owner==='higher'?960:480)||r.sessions.some(x=>x.source.witnessHash===a.witnessHash))return null;
 return {v,r};
}
function civicDebit(p,a,ctx){
 const {v,r}=ctx,source={origin:ORIGIN,purpose:CIVIC,actorId:p.actorId,identityOriginHash:p.originHash,
  owner:v.owner,stage:v.stage,minute:a.minute,endMinute:a.minute+a.elapsedMinutes,
  witnessHash:a.witnessHash,matrixSeal:a.powerSource.seal,manaBefore:v.mana,capacity:v.capacity,
  amount:1,manaAfter:v.mana-1,noSeparateReserve:true};
 const seal=hash(source);r.sessions.push({source,seal});
 if(v.owner!=='higher')r.manaRemaining=source.manaAfter;
 return seal;
}
function validCivic(s,p,row,owner,stage,before,capacity,previousEnd){
 const q=row.source,a=p.originalCivicPractice?.find(x=>x.source.energyDebitSeal===row.seal);
 return row.seal===hash(q)&&q.origin===ORIGIN&&q.actorId===p.actorId&&q.identityOriginHash===p.originHash&&
  q.owner===owner&&q.stage===stage&&stage>=3&&int(q.minute,previousEnd,s.world.minutes)&&
  int(q.endMinute,q.minute+60,s.world.minutes)&&q.endMinute-q.minute<=480&&
  q.capacity===capacity&&q.manaBefore===before&&int(before,1,capacity)&&q.amount===1&&
  q.manaAfter===before-1&&q.noSeparateReserve===true&&!!a&&a.seal===hash(a.source)&&
  a.source.actorId===p.actorId&&a.source.jobId==='lumenfall_arcane_audit'&&a.source.accepted===true&&
  civicDebitProof(p,a.source);
}
function validRow(s,p,row,owner,stage,before,capacity,previousEnd,stability){
 const q=row?.source;
 if(q?.purpose===CIVIC)return validCivic(s,p,row,owner,stage,before,capacity,previousEnd);
 if(['qi-mana-coherence','qi-mana-ward-calibration'].includes(q?.purpose))return require('./independent-original-cross-coherence').validMana(s,p,row,owner,stage,before,capacity,previousEnd,stability);
 if([SPARK,WARD].includes(q?.purpose)&&q.independentField===true)return require('./independent-arcane-field').validDebit(s,p,row,owner,stage,before,capacity,previousEnd);
 if([SPARK,WARD].includes(q?.purpose))return validCast(s,p,row,owner,stage,before,capacity,previousEnd);
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.purpose!==PURPOSE||
  q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.owner!==owner||q.stage!==stage||
  !int(q.minute,previousEnd,s.world.minutes)||q.endMinute!==q.minute+MINUTES||
  q.endMinute>s.world.minutes||q.manaBefore!==before||q.capacity!==capacity||
  q.amount!==COST||!int(before,COST,capacity)||q.manaAfter!==before-COST||
  q.noSeparateReserve!==true)return false;
 const receipts=p.originalRiftBoundaryDomains?.rows?.filter(x=>x.source?.manaDebitSeal===row.seal)||[],receipt=receipts[0];
 const a=receipt?.source;
 return receipts.length===1&&!!a&&receipt.seal===hash(a)&&a.origin==='source-earned-independent-original-bounded-spatial-domain-v1'&&a.kind==='domain'&&a.actorId===p.actorId&&a.identityOriginHash===p.originHash&&a.accepted===true&&
  a.minute===q.minute&&a.actualMinutes===MINUTES&&a.witnessHash===q.witnessHash&&
  a.manaSpent===COST&&a.manaOwner===owner;
}
function current(s,p){
 if(p?.originalArcaneHigherArchitecture){
  const v=require('./independent-original-higher-architectures').privateStatus(s,p,'arcane');
  return {owner:'higher',stage:v.earnedStage,mana:v.currentEnergy,capacity:v.capacity,stability:v.stability};
 }
 if(p?.originalArcaneMatrix){
  const v=require('./independent-original-arcane-matrix-three').privateStatus(s,p);
  return {owner:'matrix',stage:v.verifiedArcaneCircle,mana:v.currentMana,capacity:(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=9?require('./arcane-hollow-crown').npcCapacity(s,p,v.verifiedArcaneCircle):Build.arcaneProfile(v.verifiedArcaneCircle).mana),stability:v.coreStability};
 }
 if(p?.originalArcaneCircleTwo){
  const v=require('./independent-original-arcane-circle-two').privateStatus(s,p);
  return {owner:'second',stage:v.verifiedArcaneCircle,mana:v.currentMana,capacity:(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=9?require('./arcane-hollow-crown').npcCapacity(s,p,v.verifiedArcaneCircle):Build.arcaneProfile(v.verifiedArcaneCircle).mana),stability:v.coreStability};
 }
 return null;
}
function ledger(p,owner){
 return owner==='higher'?p.originalArcaneHigherArchitecture:owner==='matrix'?p.originalArcaneMatrix:
  owner==='second'?p.originalArcaneCircleTwo:null;
}
// Basic techniques alone may use the genuine early First Circle reserve.
// Do not widen other external debit preconditions (Rift, civic or coherence).
const endOf=q=>q?(q.completedMinute??q.endMinute??((q.startMinute??q.minute)+q.actualMinutes)):0;
function techniqueAccount(s,p){
 const v=current(s,p);
 if(v){const r=ledger(p,v.owner);return {v,r,history:r.sessions,lastEnd:endOf(r.sessions.at(-1)?.source)};}
 if(s.mechanicsVersion!==2||p?.originalArcaneCore?.circles!==1)return null;
 const r=p.originalEarlyDisciplinePreparation?.arcane;
 if(!r||!require('./independent-original-discipline-preparation').verify(s,p))throw Error('Actual verified independent First Circle required');
 const a=p.originalArcaneCore,history=r.manaRests||[];
 return {v:{owner:'early',stage:1,mana:a.currentMana,capacity:(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=9?require('./arcane-hollow-crown').npcCapacity(s,p,1):Build.arcaneProfile(1).mana)},r,history,lastEnd:Math.max(endOf(r.sessions.at(-1)?.source),endOf(history.at(-1)?.source))};
}
function appendTechnique(p,account,row){
 const {v,r,history}=account,early=v.owner==='early',oldRows=r.manaRests,oldMana=early?p.originalArcaneCore.currentMana:r.manaRemaining;
 history.push(row);
 if(early){r.manaRests=history;p.originalArcaneCore.currentMana=row.source.manaAfter;}
 else if(v.owner!=='higher')r.manaRemaining=row.source.manaAfter;
 return ()=>{history.pop();if(early){if(oldRows===undefined)delete r.manaRests;else r.manaRests=oldRows;p.originalArcaneCore.currentMana=oldMana;}else if(v.owner!=='higher')r.manaRemaining=oldMana;};
}
function debit(s,p,witness){
 const v=current(s,p),d=witness?.details,minute=s.world.minutes,h=hash(witness);
 if(!v||v.mana<COST||d?.origin!==require('./rift-boundary-domain').WITNESS||
  d.actorId!==p.actorId||!s.log.some(x=>hash(x)===h))
  throw Error('Actual original Arcane Mana and fresh individual domain witness required');
 const r=ledger(p,v.owner),last=r.sessions.at(-1)?.source,
  end=last?(last.completedMinute??last.endMinute??((last.startMinute??last.minute)+last.actualMinutes)):0;
 if(!int(end,0,minute)||r.sessions.length>=(v.owner==='higher'?960:480)||
  r.sessions.some(x=>x.source.witnessHash===h))
  throw Error('No unused chronological original Arcane resource slot');
 const source={origin:ORIGIN,purpose:PURPOSE,actorId:p.actorId,identityOriginHash:p.originHash,
  owner:v.owner,stage:v.stage,minute,endMinute:minute+MINUTES,witnessHash:h,
  manaBefore:v.mana,capacity:v.capacity,amount:COST,manaAfter:v.mana-COST,noSeparateReserve:true};
 const seal=hash(source);r.sessions.push({source,seal});
 if(v.owner!=='higher')r.manaRemaining=source.manaAfter;
 return {seal,owner:v.owner};
}
function proof(s,p,seal,owner,witnessHash,minute){
 const r=ledger(p,owner),rows=r?.sessions.filter(x=>x.seal===seal)||[],q=rows[0]?.source;
 if(rows.length!==1||!q||rows[0].seal!==hash(q)||q.origin!==ORIGIN||q.purpose!==PURPOSE||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.owner!==owner||q.amount!==COST||q.minute!==minute||q.witnessHash!==witnessHash)return false;
 return owner==='higher'?require('./independent-original-higher-architectures').verify(s,p,'arcane'):
  owner==='matrix'?require('./independent-original-arcane-matrix-three').verify(s,p):
  require('./independent-original-arcane-circle-two').verify(s,p);
}
// Spark uses the existing Arcane journal, not a second combat Mana pool.
function sparkCost(roll,modifier,penalty,manaCost=2,castingDC=12){
 const C=require('./core'),margin=roll+modifier-penalty+C.naturalAdjustment(roll)-castingDC;
 return margin<0&&C.degree(margin)==='setback'?Math.floor(manaCost/2):manaCost;
}
function validCast(s,p,row,owner,stage,before,capacity,previousEnd){
 if(s.mechanicsVersion===2&&p?.birthSource?.constitutionCatalogueVersion>=18&&require('./congenital-phenotype').voidLoad(p?.mechanicalFoundation?.congenitalPhenotype))return false;
 const q=row.source,C=require('./core'),Study=require('./independent-original-basic-techniques'),
  ward=q.purpose===WARD,id=ward?'arcane_ward':'arcane_spark',
  d=q.decision,body=s.table?.combatants?.['npc_'+p.id];
 if(row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
  q.identityOriginHash!==p.originHash||q.owner!==owner||q.stage!==stage||
  !int(q.minute,previousEnd,s.world.minutes)||q.endMinute!==q.minute||
  q.manaBefore!==before||q.capacity!==capacity||!int(before,0,capacity)||
  q.noSeparateReserve!==true||!body?.npcOrigin||q.combatSeal!==body.npcOrigin.seal||
  !int(q.rngBefore,1,4294967295)||!int(q.rngAfter,1,4294967295)||
  !int(q.penalty,0,100)||!int(q.roll,1,20)||
  !d||q.decisionHash!==hash(d)||d.origin!=='original-armed-individual-beast-strike-choice-v1'||
  d.actorId!==p.actorId||d.originalPersonOriginHash!==p.originHash||d.physicalEntrySeal!==q.combatSeal||
  d.techniqueId!==id||d.originalPaidWeaponSourceHash!==null||
  d.originalTechniqueSourceHash!==q.learnedSource||d.choseStrike!==true||
  d.worldMinute!==q.minute||d.personalRngAfter!==q.rngBefore||
  !int(d.personalRngBefore,1,4294967295)||!int(d.round,1)||
  require('./combat-agency').battleStartMinute(d.battleStartedAt,q.minute)===null||typeof d.beastId!=='string'||
  !require('../world/person-presence').historicalEmergentShift(p,q.shift,d.sceneLocation,q.minute))return false;
 if(owner==='early'&&(s.mechanicsVersion!==2||stage!==1||q.completedMinute!==q.minute||q.calibrationSeal!==undefined||q.hybridBonus!==undefined))return false;
 if(ward&&(d.protectiveInterposition!==true||q.penalty!==0))return false;
 if(!int(d.fatigue,0,75)||d.personality!==p.personality||typeof d.predatoryThreat!=='boolean')return false;
 const chance=Math.max(.08,Math.min(.72,
  (p.personality==='curious'?.46:p.personality==='steady'?.38:
   p.personality==='independent'?.32:.20)+(d.predatoryThreat?.10:0)-(d.fatigue>=50?.14:0)));
 const choiceRng={rngState:d.personalRngBefore};C.die(choiceRng,100);
 const actualDraw=choiceRng.rngState/4294967296;
 if(choiceRng.rngState!==d.personalRngAfter||actualDraw!==d.originalPersonalDraw||
  d.sourceChance!==chance||actualDraw>=chance)return false;
 const prepared=d.preparedVariation===undefined?null:{mode:d.preparedVariation,stamina:d.staminaAtChoice};
 if(prepared===null&&d.staminaAtChoice!==undefined)return false;
 const terms=Study.castTerms(Study.rows(p),id,q.learnedSource,q.minute,stage,before,s.mechanicsVersion===2,prepared);
 if(!terms||prepared!==null&&(!int(q.staminaBefore,terms.extraStamina,100000)||
  q.staminaBefore!==prepared.stamina||q.staminaAfter!==q.staminaBefore-terms.extraStamina))return false;
 // There cannot be a second cast at the same minute across Arcane owners.
 const copies=[...(p.originalEarlyDisciplinePreparation?.arcane?.manaRests||[]),...['second','matrix','higher'].flatMap(k=>ledger(p,k)?.sessions||[])]
  .filter(x=>[SPARK,WARD].includes(x.source?.purpose)&&x.source.minute===q.minute);
 if(copies.length>1)return false;
 if(!require('./independent-original-cross-coherence').castSupportValid(p,q))return false;
 const rng={rngState:q.rngBefore},roll=C.die(rng,20),
  modifier=Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+(s.mechanicsVersion===2?2*require('./independent-candidate-skills').at(p,'arcane',q.minute).rank:0)+(q.hybridBonus||0)+(terms.modifierDelta||0);
 const margin=roll+modifier-q.penalty+C.naturalAdjustment(roll)-terms.castingDC;
 if(ward&&(!int(q.staminaBefore,0)||!int(q.staminaAfter,0)||
  q.wardFormed!==(margin>=0)||
  q.staminaAfter!==Math.max(0,q.staminaBefore-(C.degree(margin)==='severe failure'?1:0))))return false;
 return q.modifier===modifier&&q.roll===roll&&q.rngAfter===rng.rngState&&
  q.amount===sparkCost(roll,modifier,q.penalty,terms.manaCost,terms.castingDC)&&q.manaAfter===before-q.amount;
}
function prepareCast(s,attackerId,choice,id){
 if(!['arcane_spark','arcane_ward'].includes(id)||!s?.battle||!s.world||typeof attackerId!=='string'||!/^npc_person_[0-9]+$/.test(attackerId)||!choice?.decision)
  throw Error('Original independently chosen and witnessed Spark action required');
 const p=require('../world/simulation').peek(s)?.emergentPeople?.people?.[attackerId.slice(4)],
  fight=s.battle,d=choice?.decision;
 if(!p||!fight||fight.enemyId!=='beast:'+fight.beastId||choice.actorId!==p.actorId||
  choice.combatantId!==attackerId||choice.choosesStrike!==true||
  !d||d.choseStrike!==true||d.round!==fight.round||d.battleStartedAt!==fight.startedAt||
  d.beastId!==fight.beastId||d.worldMinute!==s.world.minutes||
  d.personalRngAfter!==p.rngState||choice.choiceSourceHash!==hash(d)||
  d.techniqueId!==id||
  (id==='arcane_ward'&&d.protectiveInterposition!==true)||
  !s.chatRuntime?.scene?.includes(p.name+(id==='arcane_ward'?
   ' prepares Arcane Ward to interpose beside the player':' prepares Arcane Spark beside the player')))
  throw Error('Original independently chosen and witnessed Spark action required');
 const profile=require('./independent-original-basic-techniques').profile(s,p,id),
  account=techniqueAccount(s,p),v=account.v;
 if(!int(account.lastEnd,0,s.world.minutes)||account.history.length>=(v.owner==='higher'?960:480)||
  account.history.some(x=>[SPARK,WARD].includes(x.source.purpose)&&x.source.minute===s.world.minutes)||
  d.originalTechniqueSourceHash!==profile.source||d.preparedVariation!==profile.preparedVariation||
  (profile.preparedVariation&&d.staminaAtChoice!==s.table.combatants[attackerId].stamina))
  throw Error('No unused original Arcane Spark resource slot');
 const support=id==='arcane_ward'?require('./independent-original-cross-coherence').support(p,s.world.minutes):{bonus:0,sourceSeal:null};
 return {p,v,account,profile,decision:d,decisionHash:choice.choiceSourceHash,rngBefore:p.rngState,support,
  staminaBefore:s.table.combatants[attackerId].stamina};
}
function recordCast(s,ctx,roll,penalty,amount,wardFormed=null){
 const {p,v,account,profile,decision,decisionHash,rngBefore,staminaBefore,support}=ctx,
  ward=profile.techniqueId==='arcane_ward',
  minute=s.world.minutes,body=s.table.combatants['npc_'+p.id],
  source={origin:ORIGIN,purpose:ward?WARD:SPARK,actorId:p.actorId,identityOriginHash:p.originHash,
   owner:v.owner,stage:v.stage,minute,endMinute:minute,combatSeal:body.npcOrigin.seal,
   ...(v.owner==='early'?{completedMinute:minute}:{}),
   learnedSource:profile.source,decision,decisionHash,shift:structuredClone(p.shift),
   rngBefore,rngAfter:p.rngState,roll,modifier:profile.modifier+(support?.bonus||0),penalty,
   ...(support?.bonus?{hybridBonus:support.bonus,calibrationSeal:support.sourceSeal}:{}),
   ...(ward?{wardFormed,staminaBefore,staminaAfter:body.stamina}:profile.preparedVariation?
    {staminaBefore,staminaAfter:staminaBefore-profile.extraStamina}:{}),
   manaBefore:v.mana,capacity:v.capacity,amount,manaAfter:v.mana-amount,noSeparateReserve:true};
 const row={source,seal:hash(source)};
 if(profile.preparedVariation&&body.stamina!==staminaBefore||
  !validCast(s,p,row,v.owner,v.stage,v.mana,v.capacity,minute))
  throw Error('Original basic Arcane resource expenditure failed replay');
 if(profile.preparedVariation)body.stamina=source.staminaAfter;
 appendTechnique(p,account,row);
}
const prepareSpark=(s,id,choice)=>prepareCast(s,id,choice,'arcane_spark');
const recordSpark=(s,ctx,roll,penalty,amount)=>recordCast(s,ctx,roll,penalty,amount);
module.exports={ORIGIN,PURPOSE,CIVIC,civicPreflight,civicDebit,civicDebitProof,COST,MINUTES,SPARK,WARD,validRow,current,ledger,techniqueAccount,appendTechnique,debit,proof,prepareCast,recordCast,prepareSpark,recordSpark,sparkCost};
