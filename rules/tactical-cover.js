'use strict';
// #189: real verified local terrain cover. A lateral movement occupies a
// physical feature; no invented teleports, force/joule conversion or
// retroactive cancellation of a previously chosen animal attack.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat'),
 H=require('./unified'),D=require('./situational-difficulty');
const ORIGIN='original-v2-physical-cover-occupation',
 WITNESS='gm-witnessed-real-covered-body-lane-v2';
const WARD_MOTION='original-first-circle-ward-physical-cover-continuity-v2',
 FOUR_SECONDS=4000000n;
// Read source-owned current Ward rather than granting a second shield
// from descriptive prose. A real crossing lasts four seconds and does not
// renew the one-minute spell or give material cover before occupation.
function originalWardMotion(p,pos,d,opportunity){
 const active=p?.ward?.steps>0;
 if(!active){
  if(d?.originalActiveWardDuringMotion!==undefined||
   opportunity?.originalActiveWardDuringMotion!==undefined)
   throw Error('No active original Arcane Ward exists to carry through cover');
  if(p?.ward&&p.wardSource!=='arcane_ward')
   throw Error('An unrecognised shield requires its separate original source');
  return null;
 }
 if(d?.originalActiveWardDuringMotion!==true||
  opportunity?.originalActiveWardDuringMotion!==true||
  d.noUnverifiedActivePowerOrArmour!==true||
  d.noArmourWardWeaponOrActivePower!==undefined||
  d.noArmourWardOrActivePower!==undefined||
  p.wardSource!=='arcane_ward'||p.ward.magnitude!==0||
  !Number.isInteger(p.ward.steps)||p.ward.steps>3||
  p.candidateWardExpiresAt?.kind!=='elapsed'||
  pos?.elapsed?.kind!=='elapsed')
  throw Error('Only the authentic active First-Circle Ward can accompany an original cover movement');
 const expiry=Q.validate(p.candidateWardExpiresAt),
  from=Q.validate(pos.elapsed),end=from+FOUR_SECONDS;
 if(expiry<=from||expiry<end)
  throw Error('Existing Ward expires within the unresolved lateral movement and cannot provide fictitious protection');
 return {origin:WARD_MOTION,stepsBefore:p.ward.steps,
  originalExpiry:structuredClone(p.candidateWardExpiresAt),
  expiresAtEnd:expiry===end,noNewManaOrWardCast:true};
}
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;

// A real, occupied, separately measured obstruction can intercept a
// PHYSICAL native opponent strike whose one original check would have hit
// the exposed person but is prevented by that material cover. The original
// Beast combat profile supplies transmitted impact-work. The GM may witness
// which ORIGINAL obstacle intersects the present line, never choose the
// opposing die, grant extra barrier HP or claim Ward energy is mechanical
// work. Unmeasured generic shelter still has only its historical modest
// cover DC, not an invented breakage/material state.
const INTERCEPT='original-cover-received-independent-physical-contact-v2',
 INTERCEPT_WITNESS='gm-witnessed-current-same-material-cover-contact-lane-v2';
const SHA=/^[0-9a-f]{64}$/;
function materialInterceptionSource(s,d){
 const w=d?.physicalCoverInterception;
 if(w===undefined)return null;
 const link=s.battle?.playerCover?.materialLink,
  material=s.battle?.tacticalMaterials?.[link?.featureId],
  a=w?.originalMaterialAssessment,
  hash=require('node:crypto').createHash('sha256'),
  srcHash=a&&hash.update(JSON.stringify(a)).digest('hex');
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  !w||Object.keys(w).sort().join('|')!==
   'actuallySamePreviouslyDamagedFeature|currentIndependentPhysicalContactLane|noDoubleWardOrWoundResult|noUnobservedFragmentsOrNewTarget|origin|originalMaterialAssessment'||
  w.origin!==INTERCEPT_WITNESS||
  !prose(w.currentIndependentPhysicalContactLane)||
  w.actuallySamePreviouslyDamagedFeature!==true||
  w.noDoubleWardOrWoundResult!==true||
  w.noUnobservedFragmentsOrNewTarget!==true||
  !link||!material||!verifiedMaterialLink(s,link)||
  !SHA.test(srcHash||'')||link.sourceHash!==srcHash||
  a?.materialSourceId!==link.featureId||
  a.site!==s.world.location||
  typeof a.observedAtMinute!=='number'||
  !Number.isSafeInteger(a.observedAtMinute)||
  a.observedAtMinute>s.world.minutes||
  !['intact','fractured'].includes(material.primaryFace))
  throw Error('Only original occupied and measured physical barrier can intercept the actual current independent creature contact lane');
 return {a,link,material};
}
function interceptContact(s,{d,opponentCheck,uncoveredDC,transmitted}={}){
 const source=materialInterceptionSource(s,d),
  held=s.battle?.playerCover,
  materialCover=held?.materialLink&&
   protectedExposure(s,held.materialLink)>0;
 if(!Number.isInteger(uncoveredDC)||uncoveredDC<2||uncoveredDC>100)
  throw Error('The same original uncovered defensive difficulty is required');
 if(opponentCheck===null||opponentCheck===undefined)return null;
 if(typeof opponentCheck.success!=='boolean'||
  !Number.isInteger(opponentCheck.total)||!Number.isInteger(opponentCheck.dc))
  throw Error('An actual resolved independent opposing strike check is required');
 // The original one die identifies WHICH defensive layer actually
 // prevented contact. A failed check below the bare body's resistance is
 // simply a miss; only the interval [bare DC, covered DC) reaches a wall.
 const physicallyIntercepted=!opponentCheck.success&&
  opponentCheck.total>=uncoveredDC&&
  opponentCheck.total<opponentCheck.dc&&
  opponentCheck.dc>uncoveredDC;
 if(!physicallyIntercepted)return null;
 if(!materialCover)return null; // original uncalibrated cover law unchanged
 if(!source)
  throw Error('Actually intercepted source-linked material requires an already witnessed identical physical lane and original material calibration');
 if(transmitted?.kind!=='impact-work')
  throw Error('The original wild creature must have real source-owned physical impact work');
 const Material=require('./tactical-material-response'),
  out=Material.resolve(source.a,transmitted,{
   location:s.world.location,now:s.world.minutes,previous:source.material});
 const originalSteps=s.table.combatants.player.ward?.steps??null;
 (s.battle.tacticalMaterials||={})[out.featureId]=Material.record(out);
 if((s.table.combatants.player.ward?.steps??null)!==originalSteps)
  throw Error('Physical cover must never spend the same original hit against Arcane Ward');
 return {origin:INTERCEPT,featureId:out.featureId,sourceHash:out.sourceHash,
  bareDefense:uncoveredDC,coveredDefense:opponentCheck.dc,
  originalOpponentCheck:{roll:opponentCheck.roll,total:opponentCheck.total,
   dc:opponentCheck.dc,success:opponentCheck.success},
  materialResponse:out,
  physicalCoverOnly:true,noWardStepOrHumanWoundFromThisMiss:true,
  noSecondOpponentRollOrResource:true};
}

const qty=(q,k)=>{if(q?.kind!==k)throw Error('Original typed cover distance required');return Q.validate(q)};
const body=c=>({stamina:c.stamina,wounds:[...c.wounds],status:c.status,
 dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked});
function identity(s){return require('./encounter').supportedCover(s);}
// Only an *already measured, same individual feature* can be linked to
// an original damaged wall. Unknown nearby trunks are not presumed to be
// this one, nor does a new GM witness repair a source-recorded fracture.
function verifiedMaterialLink(s,link,ledger=s.battle?.tacticalMaterials){
 if(!link||typeof link!=='object'||Array.isArray(link)||
  Object.keys(link).sort().join('|')!==
   'actuallySamePhysicalFeature|directObservedRelation|featureId|noAssumedRepairOrNewFeature|sourceHash'||
  link.actuallySamePhysicalFeature!==true||
  link.noAssumedRepairOrNewFeature!==true||
  !prose(link.directObservedRelation)||
  typeof link.featureId!=='string'||
  !/^[a-z][a-z0-9_-]{3,50}$/.test(link.featureId)||
  typeof link.sourceHash!=='string'||! /^[0-9a-f]{64}$/.test(link.sourceHash))
  return false;
 const record=ledger?.[link.featureId];
 return !!(record&&record.sourceHash===link.sourceHash&&
  ['intact','fractured'].includes(record.primaryFace)&&
  record.primaryRemaining?.kind==='impact-work'&&
  record.secondaryRemaining?.kind==='impact-work'&&
  Q.validate(record.primaryRemaining)>=0n&&
  Q.validate(record.secondaryRemaining)>=0n);
}
function protectedExposure(s,link){
 if(!verifiedMaterialLink(s,link))
  throw Error('An occupied named structure needs its original physical damage ledger');
 const record=s.battle.tacticalMaterials[link.featureId];
 const primary=Q.validate(record.primaryRemaining),
  secondary=Q.validate(record.secondaryRemaining);
 // An exhausted primary no longer grants full structural cover. A
 // surviving measured secondary body may still offer partial exposure
 // reduction; zero remaining material cannot act as a magical shield.
 return primary>0n?2:secondary>0n?1:0;
}
function bonus(s,position='stationary'){
 const held=s.battle?.playerCover;
 if(!held||position!=='stationary')return 0;
 const actual=identity(s);
 if(s.mechanicsVersion!==2||s.battle.mode!=='tactical-v2'||!actual||
  held.location!==actual.location||held.kind!==actual.kind||
  held.source!==actual.source||held.establishedRound>=s.battle.round)
  throw Error('Only truly occupied current original cover can help defense');
 return held.materialLink?protectedExposure(s,held.materialLink):2;
}
function resolve(s,{position,intent,d,index,extent,separation,gap,physical,p,b,ba,decision}){
 const enter=intent==='take_cover',leave=intent==='leave_cover',
  actual=identity(s),w=d?.coverOpportunity,held=s.battle?.playerCover;
 const expectedKeys=['actuallyTraversableLateralLane',
  'currentCoverAndEnemySightlineObservation','kind','lateralTravel',
  'noThirdBodyContactOrAutomaticShelter','origin','site','source',
  ...(w?.materialLink===undefined?[]:['materialLink']),
  ...(w?.originalActiveWardDuringMotion===undefined?[]:
   ['originalActiveWardDuringMotion'])].sort().join('|');
 if(!actual||!['take_cover','leave_cover'].includes(intent)||!w||
  Object.keys(w).sort().join('|')!==expectedKeys||
  w.origin!==WITNESS||w.site!==s.world.location||
  w.kind!==actual.kind||w.source!==actual.source||
  w.actuallyTraversableLateralLane!==true||
  w.noThirdBodyContactOrAutomaticShelter!==true||
  !prose(w.currentCoverAndEnemySightlineObservation)||
  d.obstruction!==undefined||d.contactSchedule!==undefined||
  d.containmentCalibration!==undefined||d.verifiedTechniqueId!==undefined||
  d.threeBodyCollision!==undefined||d.partnerInterpositionWitness!==undefined||
  d.physicalCoverInterception!==undefined||
  position.containment||p.status!=='ok'||b.status!=='ok'||
  (enter&&held)||(leave&&!held)||
  (w.materialLink!==undefined&&!verifiedMaterialLink(s,w.materialLink))||
  (leave&&held?.materialLink&&w.materialLink!==undefined&&
   JSON.stringify(held.materialLink)!==JSON.stringify(w.materialLink))||
  (enter&&w.materialLink&&protectedExposure(s,w.materialLink)===0))
  throw Error('Actually available cover cannot ignore the same physically exhausted or misidentified structure');
 const wardMotion=originalWardMotion(p,position,d,w);
 const lateral=qty(w.lateralTravel,'distance');
 if(lateral<1n||lateral>1000n||
  !physical.verifiedFunctionalEvidence?.movement||
  !physical.modelledBaseline?.speed||
  qty(physical.modelledBaseline.speed,'speed')*4n<lateral)
  throw Error('The character cannot actually move along the witnessed lateral cover lane');
 const Native=require('./tactical-native-visibility'),native=Native.preflight(s,decision,d),
  action=native.chosen?native.action:
    decision.plan==='hold'?'hold':b.stamina<1?'exhausted':
    decision.plan==='retreat'?'retreat':gap<=ba.reach?'strike':'approach',
  em=action==='retreat'?1000n:action==='approach'?-1000n:0n,
  cost=['strike','approach','retreat'].includes(action)?1:0,
  end=separation+em,
  reachable=action==='strike'&&gap<=ba.reach;
 if(end<extent||end>45000n||p.stamina<1||b.stamina<cost)
  throw Error('Current independent enemy movement, contact or Stamina cannot be supported');
 const rng=s.rngState;
 p.stamina--;b.stamina-=cost;
 const check=reachable?C.check(s,{modifier:b.attackModifier-Combat.penalty(b),
  dc:D.derive(p.defense,D.forActor(d,'opponent')).dc,
  label:'Independent opponent contact during cover relocation',
  risky:false,privateDisplay:true}):null;
 const manifested=native.chosen?Native.commit(s,native):null;
 const result=Combat.harm(s,p,check?.success?ba.steps:0,{
  nonlethal:decision.nonlethal,
  criticalContext:D.forActor(d,'playerCritical'),
  moraleContext:D.forActor(d,'playerMorale')});
 // A physically depleted or elapsed original Ward ends after this
 // actual contact, not before its already-committed defensive check.
 const wardAfter=wardMotion?{...wardMotion,
  stepsAfter:p.ward?.steps??0,
  absorbedRealContact:result.result==='Arcane Ward absorbed',
  expired:wardMotion.expiresAtEnd||p.ward?.steps===0}:null;
 if(wardAfter?.expired){
  p.ward=null;delete p.wardSource;delete p.candidateWardExpiresAt;
 }
 const other=Combat.harm(s,b,0);
 H.sync(s);
 if(enter)s.battle.playerCover={...actual,establishedRound:s.battle.round,
  ...(w.materialLink?{materialLink:structuredClone(w.materialLink)}:{})};
 else s.battle.playerCover=null;
 const aftermath=p.status!=='ok'||b.status!=='ok'?{
  playerStatus:p.status,opponentCondition:Combat.observedCombatant(b).condition,
  nextResolution:p.status!=='ok'?'incapacity-or-rescue':'opponent-aftermath',
  dangerCleared:false,noAutomaticDeathOrLoot:true,noAutomaticTreatment:true}:null;
 return {intent,decision,enemyAction:action,
  ...(manifested?{nativeAbility:manifested.internal,
   observedNativeAbility:manifested.public}:{}),
  coverEvent:{origin:ORIGIN,action:intent,kind:actual.kind,source:actual.source,
   site:actual.location,lateralTravel:w.lateralTravel,
   ...(enter&&w.materialLink?{materialLink:structuredClone(w.materialLink)}:{}),
   ...(wardAfter?{wardContinuity:wardAfter}:{}),
   effectiveFromFollowingRound:true,noUnbreakableProtectionOrSafeExit:true},
  playerAction:{attempted:false,reachable:false,check:null},
  beastAction:{attempted:action==='strike',reachable,check},
  supportedWork:{beast:ba.work,noInferredMagicalImpactWork:true},
  transmitted:{player:check?.success?ba.transmitted:Q.make('impact-work','0'),
   beast:Q.make('impact-work','0')},
  outcomes:{player:result,beast:other},playerCost:1,beastCost:cost,
  after:{player:body(p),beast:body(b)},rngBefore:rng,rngAfter:s.rngState,
  position:{separation:Q.make('distance',end),
   elapsed:Q.add(position.elapsed,Q.make('elapsed','4000000')),
   extent:Q.make('distance',extent),ended:false,steps:index,
   contactEstablished:end===extent,
   surfaceClearance:Q.make('distance',end-extent),
   ...(aftermath?{aftermath}:{})},
  ...(aftermath?{aftermath}:{}),objective:null,noFuturePursuitGuarantee:true};
}
// The old player-cover source is a physically verified location receipt.
// The new tactical contact chain must not claim cover before actual
// occupancy, carry it through body movement, or forge it in archive.
function verifyArchivedChain(q){
 const battle=q?.battle,rows=battle?.tacticalActions?.rows,
  j=battle?.tacticalActions,location=battle?.tacticalOpening?.source?.location;
 if(battle?.mode!=='tactical-v2'||!Array.isArray(rows)||!j)return false;
 let held=structuredClone(j.initial.coverStart??null);
 const ledger=structuredClone(j.initial.tacticalMaterialsStart??{});
 if(held!==null)return false; // v2 original tactical openings begin unoccupied
 let round=j.initial.partnerRound;
 if(!Number.isInteger(round)||round<1)return false;
 // A closed battle cannot obtain an Arcane Ward merely by writing a cover
 // receipt. Trace its actual original cast or historical opening source.
 let ward=null;
 const starting=j.initial.wardStart;
 if(starting?.source==='arcane_ward'&&
  starting.ward?.steps>0&&starting.expires?.kind==='elapsed')
  ward={steps:starting.ward.steps,expiry:starting.expires};
 else if(starting?.source!==undefined&&starting.source!==null)
  return false;
 for(const row of rows){
  const r=row?.source,intent=r?.intent,d=r?.witness?.details,
   event=r?.result?.coverEvent;
  if(!r||r.index<1||r.result?.position?.steps!==r.index)return false;
  if(['take_cover','leave_cover'].includes(intent)){
   if(!event||!d?.coverOpportunity||
    d.coverOpportunity.origin!==WITNESS||
    d.coverOpportunity.site!==location||
    d.coverOpportunity.kind!==event.kind||
    d.coverOpportunity.source!==event.source||
    event.origin!==ORIGIN||event.site!==location||
    event.action!==intent||
    JSON.stringify(d.coverOpportunity.lateralTravel)!==
     JSON.stringify(event.lateralTravel)||
    event.effectiveFromFollowingRound!==true||
    event.noUnbreakableProtectionOrSafeExit!==true||
    (intent==='take_cover'&&
     JSON.stringify(event.materialLink??null)!==
      JSON.stringify(d.coverOpportunity.materialLink??null))||
    (d.coverOpportunity.materialLink!==undefined&&
     !verifiedMaterialLink(null,d.coverOpportunity.materialLink,ledger))||
    (intent==='take_cover'&&d.coverOpportunity.materialLink!==undefined&&
     Q.validate(ledger[d.coverOpportunity.materialLink.featureId].primaryRemaining)===0n&&
     Q.validate(ledger[d.coverOpportunity.materialLink.featureId].secondaryRemaining)===0n)||
    (intent==='take_cover'&&held!==null)||
    (intent==='leave_cover'&&held===null))return false;
   const m=event.wardContinuity,
    own=d.coverOpportunity.originalActiveWardDuringMotion,
    spoken=d.originalActiveWardDuringMotion;
   if(m!==undefined){
    if(!ward||m.origin!==WARD_MOTION||
     own!==true||spoken!==true||
     d.noUnverifiedActivePowerOrArmour!==true||
     d.noArmourWardWeaponOrActivePower!==undefined||
     d.noArmourWardOrActivePower!==undefined||
     m.stepsBefore!==ward.steps||
     m.originalExpiry?.kind!=='elapsed'||
     JSON.stringify(m.originalExpiry)!==JSON.stringify(ward.expiry)||
     m.noNewManaOrWardCast!==true||
     r.witness.details.elapsed?.kind!=='elapsed'||
     m.expiresAtEnd!==(Q.validate(ward.expiry)===
      Q.validate(r.witness.details.elapsed)+FOUR_SECONDS)||
     Q.validate(ward.expiry)<Q.validate(r.witness.details.elapsed)+FOUR_SECONDS||
     !Number.isInteger(m.stepsAfter)||m.stepsAfter<0||
     m.stepsAfter>m.stepsBefore||
     m.absorbedRealContact!==(r.result?.outcomes?.player?.result==='Arcane Ward absorbed')||
     (m.absorbedRealContact?m.stepsAfter>=m.stepsBefore:
      m.stepsAfter!==m.stepsBefore)||
     m.expired!==(m.expiresAtEnd||m.stepsAfter===0))
     return false;
    ward=m.expired?null:{steps:m.stepsAfter,expiry:m.originalExpiry};
   }else if(own!==undefined||spoken!==undefined)return false;
   if(intent==='take_cover')
    held={kind:event.kind,source:event.source,location,terrain:battle.terrain,
     establishedRound:round,
     ...(event.materialLink?{materialLink:structuredClone(event.materialLink)}:{})};
   else held=null;
  }else if(event!==undefined||d?.coverOpportunity!==undefined||
   d?.originalActiveWardDuringMotion!==undefined)return false;
  const wEvent=r.result?.wardEvent;
  if(wEvent!==undefined){
   if(!['cast_ward','ward_hold','ward_release'].includes(intent)||
    wEvent.action!==intent||
    !Number.isInteger(wEvent.remainingSteps)||
    wEvent.remainingSteps<0||wEvent.remainingSteps>3||
    wEvent.active!==(wEvent.remainingSteps>0)||
    (intent==='cast_ward'&&wEvent.cast===true&&
     (r.result?.learnedTechnique?.techniqueId!=='arcane_ward'||
      r.result.learnedTechnique?.resourceSpent!==2)))
    return false;
   if(!wEvent.active)ward=null;
   else if(intent==='cast_ward'){
    if(!wEvent.cast||r.witness?.details?.elapsed?.kind!=='elapsed')return false;
    ward={steps:wEvent.remainingSteps,expiry:Q.make('elapsed',
     Q.validate(r.witness.details.elapsed)+60000000n)};
   }else{
    if(!ward||wEvent.remainingSteps>ward.steps)return false;
    ward={...ward,steps:wEvent.remainingSteps};
   }
  }
  if(['advance','withdraw','obstructed_advance','aftermath_withdraw','three_body_contact'].includes(intent))
   held=null;
  // Replay an intercepted original native physical strike only against
  // the same already occupied, previously damaged and individually
  // witnessed material. Ordinary misses have no invented wall collision.
  const lane=d?.physicalCoverInterception,
   block=r.result?.coverMaterialInterception;
  if(lane!==undefined||block!==undefined){
   if(!['strike','weapon_strike','guard','cast_spark','qi_strike',
    'cast_ward','ward_hold','ward_release'].includes(intent)||
    !held?.materialLink||!lane?.originalMaterialAssessment)
    return false;
   const seen={mechanicsVersion:2,world:{location,minutes:q.started},
    table:{combatants:{player:{ward:null}}},battle:{
     mode:'tactical-v2',playerCover:held,tacticalMaterials:ledger}};
   if(!block){
    try{materialInterceptionSource(seen,d)}catch{return false}
   }else{
    const original=d?.beastAction,check=r.result?.beastAction?.check;
    if(original?.force?.kind!=='force'||
     original?.loadedStroke?.kind!=='distance'||
     !Number.isInteger(original.transferPermille)||
     original.transferPermille<0||original.transferPermille>1000)
     return false;
    const raw=Q.validate(original.force)*Q.validate(original.loadedStroke)*
     BigInt(original.transferPermille);
    if(raw%1000n!==0n)return false;
    let expected=null;
    try{expected=interceptContact(seen,{
     d,opponentCheck:check,uncoveredDC:block.bareDefense,
     transmitted:Q.make('impact-work',raw/1000n)});
    }catch{return false}
    if(JSON.stringify(expected)!==JSON.stringify(block)||
     r.result.outcomes?.player?.result!=='no effect')
     return false;
    // interceptContact has already advanced the scratch material ledger.
   }
  }
  const surface=r.result?.materialTechniqueContact,
   witnessedSurface=d?.materialTechniqueTarget,
   surfaceIntent=['cast_spark_surface','qi_strike_surface'].includes(intent);
  if(surfaceIntent||surface!==undefined||witnessedSurface!==undefined){
   const arcane=intent==='cast_spark_surface',
    technique=arcane?'arcane_spark':'qi_strike',
    material=witnessedSurface?.originalMaterialAssessment,
    id=material?.materialSourceId,prior=ledger[id],
    sha=material?require('node:crypto').createHash('sha256').
     update(JSON.stringify(material)).digest('hex'):null;
   if(!surfaceIntent||!surface||!witnessedSurface||!material||
    held!==null||!prior||prior.sourceHash!==sha||
    witnessedSurface.origin!==
     require('./tactical-supernatural').SURFACE_WITNESS||
    witnessedSurface.techniqueId!==technique||
    surface.origin!==require('./tactical-supernatural').SURFACE||
    surface.techniqueId!==technique||
    surface.featureId!==id||surface.sourceHash!==sha||
    surface.noBeastBodyOrSecondTargetHit!==true||
    surface.noInventedMagicalForceOrFragments!==true)
    return false;
   if(arcane){
    if(surface.materialResponse!==undefined||
     surface.originalBoundedPhysicalWork!==undefined||
     surface.noMaterialDamageInferred!==true)
     return false;
   }else{
    const x=witnessedSurface.qiContact;
    if(!x||x.force?.kind!=='force'||
     !require('./tactical-physical-force').verifyArchivedSource(
      x.force,x.structuralForceProof,surface.originalPermanentForceSource)||
     x.loadedStroke?.kind!=='distance'||
     !Number.isInteger(x.transferPermille)||x.transferPermille<1||
     x.transferPermille>1000||
     !surface.materialResponse)
     return false;
    const raw=Q.validate(x.force)*Q.validate(x.loadedStroke)*
     BigInt(x.transferPermille);
    if(raw<1000n||raw%1000n!==0n)return false;
    const force=Q.make('impact-work',raw/1000n),
     M=require('./tactical-material-response');
    let outcome;
    try{outcome=M.resolve(material,force,{
      location,now:q.started,previous:prior})}catch{return false}
    if(JSON.stringify(outcome)!==JSON.stringify(surface.materialResponse)||
     JSON.stringify(force)!==
      JSON.stringify(surface.originalBoundedPhysicalWork))
     return false;
    ledger[id]=M.record(outcome);
   }
  }
  const material=r.result?.obstruction?.materialResponse;
  if(material?.featureId){
   const M=require('./tactical-material-response');
   ledger[material.featureId]=M.record(material);
  }
  round++;
 }
 return JSON.stringify(held)===JSON.stringify(battle.playerCover??null)&&
  JSON.stringify(ledger)===JSON.stringify(battle.tacticalMaterials??
   j.initial.tacticalMaterialsStart??{});
}
module.exports=Object.freeze({ORIGIN,WITNESS,WARD_MOTION,INTERCEPT,INTERCEPT_WITNESS,
 originalWardMotion,materialInterceptionSource,interceptContact,identity,bonus,resolve,
 verifiedMaterialLink,protectedExposure,verifyArchivedChain});
