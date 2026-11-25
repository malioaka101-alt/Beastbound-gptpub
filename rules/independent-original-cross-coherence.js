'use strict';
// One original interference trial in the existing Mana journal, with a
// reciprocal debit in the existing Qi owner. No third reserve or parallel
// progression, no copied spell, no generic hybrid combat modifier.
const E=require('../engine'),C=require('./core'),Cross=require('./cross-discipline-coherence'),
 Mana=require('./independent-arcane-external-mana'),Qi=require('./independent-original-qi-strike'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),Presence=require('../world/person-presence'),
 Early=require('./independent-original-discipline-preparation'),W=require('./world'),
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ORIGIN='source-earned-independent-qi-mana-coherence-v1',PURPOSE='qi-mana-coherence',CALIBRATION='qi-mana-ward-calibration',
 QI_KEYS=['originalMeridianGates','originalMeridianSea','originalMeridianWeb','originalMeridianAdvanced'];
function rows(p){
 return ['second','matrix','higher'].flatMap(k=>(Mana.ledger(p,k)?.sessions||[]).filter(x=>[PURPOSE,CALIBRATION].includes(x.source?.purpose)));
}
function usedDay(p,day){return rows(p).some(x=>x.source.day>=day);}
function checkFrom(rng,sp){
 const roll=C.die(rng,20),naturalBonus=C.naturalAdjustment(roll),total=roll+sp.modifier+naturalBonus,
  margin=total-sp.dc,degree=C.degree(margin);
 return {dice:[roll],roll,modifier:sp.modifier,dc:sp.dc,total,margin,degree,success:margin>=0,progress:C.progress(degree),naturalBonus};
}
function calibrationPrior(p,q){
 const d=q.witness?.details,prior=rows(p).find(x=>x.seal===d?.coherenceSeal);
 return prior?.source.purpose===PURPOSE&&prior.source.fieldEmerged&&
  prior.source.endMinute<=q.minute&&prior.source.activeUntil>=q.minute+10?prior:null;
}
function calibrationWitness(s,p,q){
 const d=q.witness?.details,prior=calibrationPrior(p,q),W=require('./cross-ward-interface'),
  learned=require('./independent-original-basic-techniques').rows(p).find(x=>x.seal===q.learnedSource&&
   x.source.techniqueId==='arcane_ward'&&x.source.learned===true&&x.source.endMinute<=q.minute);
 return !!prior&&!!learned&&q.witness?.type==='story'&&prose(q.witness.text)&&q.witness.day===q.day+1&&
  q.day===Math.floor(q.minute/1440)&&q.witness.time===E.clock({world:{minutes:q.minute}})&&
  q.witnessHash===hash(q.witness)&&d?.origin===W.WITNESS&&d.actorId===p.actorId&&d.location===q.site&&
  d.techniqueId==='arcane_ward'&&d.measuredWardGeometry===p.originalArcaneCore?.geometry&&
  ['originalWardFormula','originalMeridianDistribution','independentWardOnlyBaseline',
   'independentAdversePhaseCountertest','realSourceEnergyCost','tissueAndCoreLimit','singleCastingOnlyLimit'].every(k=>prose(d[k]))&&
  d.oneRealWardRollOnly===true&&d.noNewWardFormula===true&&d.noAddedWardMagnitude===true;
}
function sourceWitness(s,p,q){
 if(q.purpose===CALIBRATION)return calibrationWitness(s,p,q);
 const d=q.witness?.details,g=p.originalMeridianGates?.gates?.[0],core=p.originalArcaneCore;
 return q.witness?.type==='story'&&prose(q.witness.text)&&q.witness.day===q.day+1&&
  q.witness.time===E.clock({world:{minutes:q.minute}})&&q.witnessHash===hash(q.witness)&&
  q.day===Math.floor(q.minute/1440)&&d?.actorId===p.actorId&&d.origin===Cross.OBS&&d.location===q.site&&
  /^[a-z][a-z0-9_-]{3,65}$/.test(d.interfaceId||'')&&
  g?.number===1&&g.sourceHash===q.gateSource&&g.day<q.day&&d.firstGateNumber===g.number&&
  q.gateQuality===g.quality&&core?.circles>=1&&d.measuredCircleGeometry===core.geometry&&
  Cross.MODES.includes(d.observedMode)&&
  ['existingMeridianRoute','existingManaCorePath','independentBaseline','interferenceCountertest',
   'metabolicAndEnergyCost','heatAndTissueLimits','safetyAndRecovery'].every(k=>prose(d[k]))&&
  d.noFreeEnergy===true&&d.noUnlearnedSpell===true&&d.noAutomaticTierGain===true;
}
function law(s,p,q){
 const a=p.mechanicalFoundation.baselineAttributes;
 const skills=s.mechanicsVersion===2&&q.purpose===PURPOSE?require('./independent-candidate-skills').timeline(p):null;
 const cul=skills?skills.before('cultivation',q.minute).rank:0,arc=skills?skills.before('arcana',q.minute).rank:0;
 return q.purpose===CALIBRATION?require('./cross-ward-interface').calibrationSpec(a.wis,a.int,0,0):
  Cross.experimentSpec(q.gateQuality,q.stability,q.witness.details.observedMode,q.strainBefore,a.wis,a.int,cul,arc);
}
function validMana(s,p,row,owner,stage,before,capacity,previousEnd,stability){
 const q=row?.source,body=s.table?.combatants?.['npc_'+p.id];
 if(!q||row.seal!==hash(q)||q.origin!==Mana.ORIGIN||![PURPOSE,CALIBRATION].includes(q.purpose)||
  q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.owner!==owner||q.stage!==stage||stage<1||
  q.combatSeal!==body?.npcOrigin?.seal||!int(q.minute,previousEnd,s.world.minutes)||
  !int(q.endMinute,q.minute+1,s.world.minutes)||q.stability!==stability||!int(stability,1,100)||
  !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
  q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
  !sourceWitness(s,p,q)||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
  q.capacity!==capacity||q.manaBefore!==before||!int(before,3,capacity)||!int(q.staminaBefore,q.purpose===CALIBRATION?1:2)||
  !int(q.strainBefore,0,19)||q.noSeparateReserve!==true)return false;
 const prior=rows(p).filter(x=>x.source.minute<q.minute).at(-1)?.source;
 if(q.strainBefore!==(prior?.strainAfter||0)||(q.purpose===PURPOSE&&rows(p).filter(x=>x.source.purpose===PURPOSE&&x.source.day===q.day).length>1)||
  rows(p).some(x=>x.source.minute<q.minute&&x.source.witnessHash===q.witnessHash))return false;
 const sp=law(s,p,q),rng={rngState:q.rngBefore};
 if(!eq(q.law,sp)||C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance))return false;
 const check=q.accepted?checkFrom(rng,sp):null,
  calibration=q.purpose===CALIBRATION,
  strain=!calibration&&check&&!check.success?(check.degree==='severe failure'?6:3):0,
  field=!calibration&&!!check?.success&&q.witness.details.observedMode==='coherent',
  until=calibration&&check?.success?Math.min(calibrationPrior(p,q).source.activeUntil,q.endMinute+sp.effectMinutes):field?q.endMinute+sp.effectMinutes:null;
 if(!eq(check,q.check)||q.rngAfter!==rng.rngState||
  q.amount!==(q.accepted?sp.mana:0)||q.manaAfter!==before-q.amount||
  q.staminaAfter!==q.staminaBefore-(q.accepted?sp.stamina:0)||
  q.strainAfter!==q.strainBefore+strain||q.fieldEmerged!==field||
  q.actualMinutes!==(q.accepted?sp.minutes:5)||q.endMinute!==q.minute+q.actualMinutes||
  q.activeUntil!==until)return false;
 const matches=QI_KEYS.flatMap(k=>p[k]?.rests||[]).filter(x=>x.source?.manaSeal===row.seal);
 return matches.length===1&&matches[0].seal===hash(matches[0].source)&&
  matches[0].source.origin===ORIGIN&&matches[0].source.completedMinute===q.endMinute&&
  matches[0].source.actorId===q.actorId&&matches[0].source.qiSpent===(q.accepted?sp.qi:0);
}
function validQi(s,p,row,owner,energy,previousEnd){
 const q=row?.source,m=rows(p).find(x=>x.seal===q?.manaSeal),a=m?.source;
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
  q.owner!==owner||!a||m.seal!==hash(a)||a.actorId!==p.actorId||
  a.qiOwner!==owner||a.minute<previousEnd||a.endMinute!==q.completedMinute||
  q.completedDay!==Math.floor(q.completedMinute/1440)||q.completedMinute>s.world.minutes||
  !eq(q.energyBefore,energy)||energy.currentQi<(a.purpose===CALIBRATION?1:3)||
  q.qiSpent!==(a.accepted?(a.purpose===CALIBRATION?1:3):0))return null;
 const after={...energy,currentQi:energy.currentQi-q.qiSpent};
 return eq(q.energyAfter,after)?after:null;
}
function experiment(s,{actorId,witnessIndex,...extra}={},calibration=false){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1))throw Error('Actual independent Qi–Mana experiment witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,witness=structuredClone(s.log[witnessIndex]),
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  body.stamina<(calibration?1:2)||s.battle||s.encounter||s.world.planeId&&s.world.planeId!=='mortal'||
  !prose(require('../world/lived-places').location(s)?.description)||
  (!calibration&&(require('./independent-original-higher-architectures').usedDay(p,day)||s.mechanicsVersion===2&&Early.candidateUsedDay(p)>=day))||minute%1440+(calibration?10:30)>1440)
  throw Error('Actual safe present independent practitioner and unused experiment day required');
 if(s.mechanicsVersion===2){const Skills=require('./independent-candidate-skills');
  if(!Skills.verifySources(s,p)||!Skills.timeline(p).available(minute,minute+(calibration?10:30)))throw Error('Verified original shared practice and unused cross-circulation interval required');}
 const qi=Qi.available(s,p),mana=Mana.current(s,p),r=mana&&Mana.ledger(p,mana.owner),history=rows(p),
  strainBefore=history.at(-1)?.source.strainAfter||0;
 if(!qi||!r||mana.stage<1||!int(mana.stability,1,100)||qi.r.energy.currentQi<(calibration?1:3)||mana.mana<3||
  strainBefore>=20||Qi.lastEnd(qi.r)>minute||(qi.r.rests||[]).length>=480||
  r.sessions.length>=(mana.owner==='higher'?960:480))throw Error('Real separately earned Qi and Mana reserves with safe circulation required');
 const last=r.sessions.at(-1)?.source,end=last?(last.endMinute??((last.startMinute??last.minute)+last.actualMinutes)):0;
 const q={origin:Mana.ORIGIN,purpose:calibration?CALIBRATION:PURPOSE,actorId,identityOriginHash:p.originHash,
  owner:mana.owner,stage:mana.stage,capacity:mana.capacity,stability:mana.stability,manaBefore:mana.mana,
  qiOwner:qi.owner,gateSource:qi.g.sourceHash,gateQuality:qi.g.quality,combatSeal:body.npcOrigin.seal,
  minute,day,site,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),strainBefore,
  staminaBefore:body.stamina,noSeparateReserve:true};
 if(calibration)q.learnedSource=require('./independent-original-basic-techniques').profile(s,p,'arcane_ward').source;
 if(!int(end,0,minute)||!sourceWitness(s,p,q)||history.some(x=>x.source.witnessHash===q.witnessHash))
  throw Error('Actually witnessed original independent circulation and adverse-phase countertest required');
 q.law=law(s,p,q);q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;
 q.chance=Early.chance(p);q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;
 q.check=q.accepted?C.check(s,{modifier:q.law.modifier,dc:q.law.dc,independentRngOwner:p,privateDisplay:true,label:'Independent original Qi–Mana interference'}):null;
 q.rngAfter=p.rngState;q.amount=q.accepted?q.law.mana:0;q.manaAfter=mana.mana-q.amount;
 if(q.accepted)body.stamina-=q.law.stamina;
 q.staminaAfter=body.stamina;q.strainAfter=strainBefore+(!calibration&&q.check&&!q.check.success?(q.check.degree==='severe failure'?6:3):0);
 q.actualMinutes=q.accepted?q.law.minutes:5;q.endMinute=minute+q.actualMinutes;
 q.fieldEmerged=!calibration&&!!q.check?.success&&witness.details.observedMode==='coherent';
 q.activeUntil=calibration&&q.check?.success?Math.min(calibrationPrior(p,q).source.activeUntil,q.endMinute+q.law.effectMinutes):q.fieldEmerged?q.endMinute+q.law.effectMinutes:null;
 const seal=hash(q),spent=q.accepted?q.law.qi:0,energyBefore=structuredClone(qi.r.energy),
  energyAfter={...energyBefore,currentQi:energyBefore.currentQi-spent},
  receipt={origin:ORIGIN,actorId,owner:qi.owner,manaSeal:seal,completedMinute:q.endMinute,
   completedDay:Math.floor(q.endMinute/1440),qiSpent:spent,energyBefore,energyAfter};
 r.sessions.push({source:q,seal});if(mana.owner!=='higher')r.manaRemaining=q.manaAfter;
 (qi.r.rests||=[]).push({source:receipt,seal:hash(receipt)});qi.r.energy=energyAfter;
 if(q.check?.degree==='severe failure')require('./combat').harm(s,body,2);
 E.advance(s,q.actualMinutes);W.finalizeTime(s,minute);
 if(!Qi.available(s,p)||!Mana.current(s,p))throw Error('Original independent paired reserve expenditure failed replay');
 return {actorId,independentlyAccepted:q.accepted,physicalCoherence:q.fieldEmerged,wardCalibration:calibration&&!!q.check?.success,elapsedMinutes:q.actualMinutes,
  noFreeEnergyOrAutomaticBonus:true,privateToGM:true};
}
// Read only the already source-verified owner's retained, unused calibration.
 // A cast references it in the same Mana journal, not a separate buff store.
function support(p,minute){
 const used=new Set(['second','matrix','higher'].flatMap(k=>Mana.ledger(p,k)?.sessions||[])
  .filter(x=>x.source.purpose===Mana.WARD&&x.source.minute<=minute).map(x=>x.source.calibrationSeal));
 const row=rows(p).filter(x=>x.source.purpose===CALIBRATION&&x.source.check?.success&&
  x.source.endMinute<=minute&&x.source.activeUntil>minute&&!used.has(x.seal)).at(-1);
 return row?{bonus:1,sourceSeal:row.seal}:{bonus:0,sourceSeal:null};
}
function castSupportValid(p,q){
 if(!q.calibrationSeal)return !q.hybridBonus;
 const cal=rows(p).find(x=>x.seal===q.calibrationSeal);
 return q.purpose===Mana.WARD&&q.hybridBonus===1&&!!cal&&cal.source.purpose===CALIBRATION&&
  cal.source.check?.success===true&&cal.source.endMinute<=q.minute&&cal.source.activeUntil>q.minute&&
  cal.source.learnedSource===q.learnedSource&&
  !['second','matrix','higher'].flatMap(k=>Mana.ledger(p,k)?.sessions||[]).some(x=>
   x.source.purpose===Mana.WARD&&x.source.minute<q.minute&&x.source.calibrationSeal===cal.seal);
}
function privateStatus(s,p){
 const history=rows(p);if(!history.length)return null;
 if(!Qi.available(s,p)||!Mana.current(s,p))throw Error('Original independent coherence history altered');
 return {privateToGM:true,strain:history.at(-1).source.strainAfter,
  actualTrials:history.length,fields:history.filter(x=>x.source.fieldEmerged&&x.source.activeUntil>s.world.minutes)
   .map(x=>({sourceHash:x.seal,expires:x.source.activeUntil})),wardSupport:support(p,s.world.minutes),noAutomaticBonus:true};
}
module.exports={ORIGIN,PURPOSE,CALIBRATION,rows,usedDay,validQi,validMana,experiment:(s,p,calibration)=>s.mechanicsVersion===2?C.atomic(s,t=>experiment(t,p,calibration)):experiment(s,p,calibration),support,castSupportValid,privateStatus};
