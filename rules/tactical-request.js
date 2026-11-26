'use strict';
// #189 P3 isolated action transaction boundary. A retry is a read of the
// original committed response, including after encounter closure. A stale
// revision never spends time, materials or RNG. Live version remains v1.
const Crypto=require('node:crypto'),Encounter=require('./encounter'),
 Provenance=require('./combat-provenance'),Clock=require('./tactical-actions');
const ORIGIN='candidate-tactical-idempotent-request-v2',MAX=8192;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),
 id=x=>typeof x==='string'&&/^[A-Za-z0-9:_-]{8,80}$/.test(x),
 operations=['begin-wild','begin-arena','begin-independent','exchange','recover-weapon'];
function revision(s){
 if(s?.mechanicsVersion!==2)throw Error('Original isolated candidate tactical state required');
 const actor=s.battle?.actorId,person=actor?s.table?.realm?.emergentPeople?.people?.[actor.slice(9)]:null,
  beast=s.beasts?.[s.encounter?.beastId??s.battle?.beastId];
 // Include a witnessed prospective participant even before the first
 // action journal exists. An old revision cannot authorize a different
 // personal decision after an independent actor has acted or recovered.
 const opening=s.battle?.tacticalOpening?.seal;
 const wildArcaneIds=[s.battle?.tacticalActions?.initial?.independentArcaneParticipant?.actorId,...(opening?(s.log||[]).filter(e=>e?.type==='story'&&e.details?.openingSeal===opening).map(e=>e.details.independentArcaneContactOpportunity?.actorId):[])].filter(Boolean);
 const ids=[...wildArcaneIds,s.battle?.tacticalActions?.initial?.independentQiParticipant?.actorId,
  ...(s.battle?.mode==='tactical-independent-v2'?s.battle.tacticalOpening.source.participants.map(x=>x.actorId):[]),
  ...(s.log?.at(-1)?.details?.origin==='gm-witnessed-independent-human-field-entry-v2'?(s.log.at(-1).details.participants||[]).map(x=>x.actorId):[]),
  ...(opening?(s.log||[]).filter(e=>e?.type==='story'&&e.details?.openingSeal===opening)
   .map(e=>e.details.independentQiContactOpportunity?.actorId):[])]
  .filter(x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x));
 const independentQiParticipants=[...new Set(ids)].sort().map(actorId=>{
  const id=actorId.slice(9),p=s.table?.realm?.emergentPeople?.people?.[id],
   body=s.table?.combatants?.['npc_'+id],
   active=p&&require('../world/independent-meridian-night-qi').active(p,true);
  return {actorId,origin:p?.originHash??null,rng:p?.rngState??null,status:p?.status??null,
   personality:p?.personality??null,fatigue:p?.fatigue??null,shift:p?.shift??null,
   foundation:p?.mechanicalFoundation??null,body:body??null,
   ...(p?.originalArcaneCore&&(wildArcaneIds.includes(actorId)||
    s.battle?.tacticalOpening?.source?.participants?.some(x=>x.actorId===actorId&&x.profile?.techniqueId==='arcane_spark')||
    s.log?.at(-1)?.details?.origin==='gm-witnessed-independent-human-field-entry-v2'&&s.log.at(-1).details.participants?.some(x=>x.actorId===actorId&&x.techniqueId==='arcane_spark'))?{arcaneReserve:{core:p.originalArcaneCore,early:p.originalEarlyDisciplinePreparation?.arcane,
    second:p.originalArcaneCircleTwo,matrix:p.originalArcaneMatrix,higher:p.originalArcaneHigherArchitecture}}:{}),
   reserve:active?{owner:active[0],energy:active[1].energy,
    lastRest:active[1].rests?.at(-1)?.seal??null,lastSession:(active[1].sessions||active[1].attempts||[]).at(-1)?.seal??null}:null};
 });
 return hash({version:s.mechanicsVersion,minute:s.world.minutes,location:s.world.location,
  plane:s.world.planeId??null,rng:s.rngState,encounter:s.encounter,battle:s.battle,
  player:{age:s.player.age,stamina:s.player.stamina,mana:s.player.mana,qi:s.player.qi,
   inventory:s.player.inventory,equippedWeapon:s.player.equippedWeapon??null,
   skills:s.player.skills,attributes:s.player.attributes,partnerIds:s.player.partnerIds,conditions:s.player.conditions},
  canonicalPlayer:s.table?.combatants?.player,canonicalOpponent:s.table?.combatants?.[s.battle?.enemyId],
  opponentRng:person?.rngState??null,beastAssessment:beast?.combatAssessment??null,beastEnergy:beast?.energy??null,
  companionStates:(s.player.partnerIds||[]).map(id=>({id,individual:s.beasts?.[id]??null,bond:s.table?.bondRecords?.[id]??null})),
  lastSceneEvent:s.log?.at(-1)??null,
  ...(Object.values(s.table?.creationDesigns?.records||{}).some(x=>x.personalDevelopment?.origin==='candidate-personal-strike-variation-v2')?{personalVariationSources:Object.values(s.table.creationDesigns.records).filter(x=>x.personalDevelopment?.origin==='candidate-personal-strike-variation-v2').map(x=>({id:x.id,sourceHash:x.sourceHash,development:x.personalDevelopment}))}:{}),
  ...(independentQiParticipants.length?{independentQiParticipants}:{}),
  // Only prospective VIII depends on this newly scoped constitutional
  // history. Include actual source content, not just a caller-edited seal.
  ...(s.campaign?.constitutionCatalogueVersion===8?{thousandCurrentSources:{phenotype:s.player.capabilityProfile?.congenitalPhenotype??null,origin:s.player.capabilityProfile?.congenitalOrigin??null,flow:s.player.meridian?.flow,structural:s.table?.meridianStructuralCirculation??[],lesson:s.table?.meridianQiStrikeStudy??null}}:{}),
  clockCarry:s.table?.tacticalClockCarry??null,lastClosure:s.table?.tacticalEncounterHistory?.at(-1)?.seal??null,
  lastRecovery:s.table?.tacticalWeaponRecoveries?.at(-1)?.seal??null,
  ...(s.table?.meridianIntentGuardResponses?{intentGuardResponses:s.table.meridianIntentGuardResponses}:{}),
  ...(s.table?.meridianIntentGuardPractice?.attempts?.length?{lastIntentGuardStudy:s.table.meridianIntentGuardPractice.attempts.at(-1).seal}:{}),
  ...(s.table?.meridianPhysiqueSustainedReinforcement?{physiqueReinforcement:s.table.meridianPhysiqueSustainedReinforcement}:{}),
  ...(s.table?.meridianPhysiqueBurst?{physiqueBurst:s.table.meridianPhysiqueBurst}:{}),
  ...(s.table?.meridianDomainSustainedReinforcement?{domainReinforcement:s.table.meridianDomainSustainedReinforcement}:{}),
  ...(s.table?.meridianConstitutionBurst?{constitutionBurst:s.table.meridianConstitutionBurst}:{}),
  ...(s.table?.meridianDomainSustainedPractice?.attempts?.length?{lastDomainStudy:s.table.meridianDomainSustainedPractice.attempts.at(-1).seal}:{}),
  ...(s.table?.meridianConstitutionBurstPractice?.attempts?.length?{lastConstitutionStudy:s.table.meridianConstitutionBurstPractice.attempts.at(-1).seal}:{}),
  ...(s.table?.meridianSeaBurst?{seaBurstLesson:s.table.meridianSeaBurst}:{}),
  ...(s.table?.meridianSeaFormation?.candidateAttempts?.length?{seaFormationReceipt:s.table.meridianSeaFormation.candidateAttempts.at(-1).seal}:{})});
}
function ownerRows(s){
 const out=[];
 const visit=f=>{
  if(!f)return;
  for(const r of [f.tacticalOpening,...(f.tacticalMovement||[]),f.tacticalContinuation,f.tacticalImpact,f.tacticalPostImpact,
   ...(f.tacticalActions?.rows||[]),...(f.rows||[])])if(r)out.push(r);
 };
 visit(s.battle);
 for(const x of s.table?.tacticalEncounterHistory||[]){visit(x.source?.battle);out.push(x);}
 for(const row of Object.values(s.table?.competitionNotices||{}))out.push(...(row.candidateArenaEntries||[]));
 out.push(...(s.table?.tacticalWeaponRecoveries||[]));
 return out;
}
function verifiedOwners(s){
 Clock.clockCarry(s);
 if(s.battle)Encounter.sceneStatus(s);
 const rows=ownerRows(s),map=new Map();
 for(const row of rows){
  if(!row?.source||!hex(row.seal)||row.seal!==hash(row.source))throw Error('Unverified original tactical owner receipt');
  map.set(row.seal,row);
 }
 return map;
}
function history(s,owners){
 const rows=s.table?.tacticalRequests||[],ids=new Set();let previous=null;
 if(!Array.isArray(rows)||rows.length>MAX)throw Error('Invalid original tactical request history');
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||!id(q.requestId)||ids.has(q.requestId)||
   !operations.includes(q.operation)||!hex(q.expectedRevision)||!hex(q.afterRevision)||q.previous!==previous||
   !q.args||typeof q.args!=='object'||Array.isArray(q.args)||q.resultSeal!==hash(q.result)||
   !owners.has(q.ownerSeal)||q.ownerOrigin!==owners.get(q.ownerSeal).source.origin||
   (q.witnessHash!==null&&(!hex(q.witnessHash)||q.witnessHash!==owners.get(q.ownerSeal).source.witnessHash&&
    q.witnessHash!==owners.get(q.ownerSeal).source.battle?.tacticalActions?.rows?.at(-1)?.source?.witnessHash&&
    q.witnessHash!==owners.get(q.ownerSeal).source.battle?.rows?.at(-1)?.source?.witnessHash)))
   throw Error('Unverified committed tactical request response');
  ids.add(q.requestId);previous=row.seal;
 }
 return rows;
}
function run(s,{requestId,expectedRevision,operation,args,...extra}={}){
 if(s?.mechanicsVersion!==2||Object.keys(extra).length||!id(requestId)||!hex(expectedRevision)||
  !operations.includes(operation)||!args||typeof args!=='object'||Array.isArray(args))
  throw Error('Stable isolated action request ID, expected revision and original owner arguments required');
 const owners=verifiedOwners(s),rows=history(s,owners),prior=rows.find(x=>x.source.requestId===requestId);
 if(prior){
  const q=prior.source;
  if(q.expectedRevision!==expectedRevision||q.operation!==operation||!eq(q.args,args))
   throw Error('An already committed request ID cannot be reused for different action terms');
  return structuredClone(q.result);
 }
 // Exact already committed retries remain readable even after death.
 // A new player action is not valid once terminal. Only an actual external
 // observation of a still unresolved simultaneous casualty can proceed.
 if(s.table?.combatants?.player?.status==='dead'&&
  !(operation==='exchange'&&args.intent==='aftermath_observe'&&s.battle?.mode==='tactical-v2'))
  throw Error('A terminal player cannot initiate further tactical actions');
 if(rows.length>=MAX)throw Error('Tactical request archived history limit');
 if(revision(s)!==expectedRevision)throw Error('Stale tactical state revision; no action committed');
 const event=args.witnessIndex===undefined?null:s.log?.[args.witnessIndex];
 if(args.witnessIndex!==undefined&&!event)throw Error('Original action witness is missing');
 const witnessHash=event?hash(event):null,trial=structuredClone(s);
 let result;
 if(operation==='begin-wild')result=Provenance.begin(trial,args);
 else if(operation==='begin-arena')result=Encounter.begin(trial,args);
 else if(operation==='begin-independent')result=require('./tactical-independent-field').begin(trial,args);
 else if(operation==='exchange')result=Encounter.exchange(trial,args);
 else result=require('./tactical-disarm').recover(trial,args);
 const afterOwners=verifiedOwners(trial),newRows=[...afterOwners.values()].filter(x=>!owners.has(x.seal));
 if(!newRows.length)throw Error('Actual tactical owner did not commit a new source receipt');
 // Prefer the actual completion receipt where the action ended a scene;
 // it includes the final action and immutable original encounter.
 const owner=newRows.find(x=>['candidate-tactical-physical-disengagement-v2','candidate-tactical-arena-completion-v2','candidate-tactical-independent-completion-v2'].includes(x.source.origin))??newRows.at(-1);
 const source={origin:ORIGIN,requestId,expectedRevision,afterRevision:revision(trial),operation,args:structuredClone(args),witnessHash,
  previous:rows.at(-1)?.seal??null,ownerSeal:owner.seal,ownerOrigin:owner.source.origin,result:structuredClone(result),resultSeal:hash(result)};
 (trial.table.tacticalRequests||=[]).push({source,seal:hash(source)});
 history(trial,afterOwners);
 Object.assign(s,trial);
 return structuredClone(result);
}
module.exports=Object.freeze({run,revision});
