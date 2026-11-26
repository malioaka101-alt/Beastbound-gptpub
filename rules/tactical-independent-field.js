'use strict';
// Participant adapter for the existing tactical encounter, original paid
// Qi owner and original Combat checks/impacts. No player impersonation,
// second health pool, separate dice law or separate world clock.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),Clock=require('./shared-world-clock'),
 C=require('./core'),E=require('../engine'),Combat=require('./combat');
const ENTRY='gm-witnessed-independent-human-field-entry-v2',WITNESS='gm-witnessed-independent-human-field-action-v2',
 OPEN='candidate-tactical-independent-opening-v2',ROW='candidate-tactical-independent-action-v2',
 END='candidate-tactical-independent-completion-v2',MODE='tactical-independent-v2',
 ZERO=Q.make('elapsed','0'),STEP=Q.make('elapsed','4000000'),MAX=32;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=structuredClone,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 id=x=>typeof x==='string'&&/^emergent:person_[0-9]+$/.test(x),
 row=source=>({source,seal:hash(source)}),sealed=x=>x?.source&&x.seal===hash(x.source),
 n=(x,k)=>{if(x?.kind!==k)throw Error('Exact typed participant geometry required');return Q.validate(x);},
 actor=(s,aid)=>s.table?.realm?.emergentPeople?.people?.[aid.slice(9)],
 qi=()=>require('./independent-original-qi-strike');
const arcane=()=>require('./independent-arcane-field'),
 isArcane=x=>['arcane_spark','arcane_ward'].includes(x?.profile?.techniqueId),adapter=x=>isArcane(x)?arcane():qi();
const owners={gates:'originalMeridianGates',sea:'originalMeridianSea',web:'originalMeridianWeb',advanced:'originalMeridianAdvanced'};
function bodies(s,f=s.battle){return Object.fromEntries(f.tacticalOpening.source.participants.map(x=>[x.combatantId,clone(Combat.get(s,x.combatantId))]));}
function point(v){const x=n(v?.x,'distance'),y=n(v?.y,'distance');if(x>45000n||y>45000n)throw Error('Participant outside witnessed local field');return {x,y};}
function distance2(a,b){return (a.x-b.x)**2n+(a.y-b.y)**2n;}
function geometry(entries){
 if(!Array.isArray(entries)||entries.length<2||entries.length>4||new Set(entries.map(x=>x.actorId)).size!==entries.length)
  throw Error('Two to four distinct original independent participants required in this bounded field');
 for(let i=0;i<entries.length;i++){
  const a=entries[i],p=point(a.centre),r=n(a.extent,'distance');
  if(!id(a.actorId)||a.combatantId!=='npc_'+a.actorId.slice(9)||r<50n||r>1500n)
   throw Error('Actual individual body extent required');
  for(let j=0;j<i;j++){const b=entries[j];if(distance2(p,point(b.centre))<(r+n(b.extent,'distance'))**2n)
   throw Error('Independent field participants overlap');}
 }
}
function lane(entries,a,b){
 const p=point(a.centre),t=point(b.centre),dx=t.x-p.x,dy=t.y-p.y,dist=distance2(p,t),
  r=n(a.extent,'distance')+n(b.extent,'distance');
 if(dist<r*r||dist>(r+1000n)**2n)throw Error('Independent contact outside actual supported reach');
 for(const c of entries.filter(x=>x.actorId!==a.actorId&&x.actorId!==b.actorId)){
  const v=point(c.centre),ux=v.x-p.x,uy=v.y-p.y,dot=ux*dx+uy*dy,cross=ux*dy-uy*dx,rad=n(c.extent,'distance');
  if(dot>0n&&dot<dist&&cross*cross<rad*rad*dist)throw Error('Another independent body blocks the actual contact lane');
 }
 return {squaredCentreDistance:dist.toString(),combinedExtent:Q.make('distance',r),maximumSurfaceReach:Q.make('distance','1000')};
}
function window(f,event,index,profile,op){
 const o=f.tacticalOpening.source,d=event.details,entries=o.participants,
  a=entries.find(x=>x.actorId===op.actorId),b=entries.find(x=>x.actorId===op.targetActorId);
 if(!a||!b||a===b||profile.actorId!==a.actorId||profile.combatantId!==a.combatantId||
  profile.source!==a.profile.source||profile.originalEntrySeal!==a.profile.originalEntrySeal||
  profile.shiftHash!==a.profile.shiftHash||profile.minute!==o.started||profile.site!==o.location||
  !prose(op.currentLocalContactObservation)||op.noAssumedConsentOrFutureMovement!==true||
  !['1000000','2000000'].includes(op.contactAt?.value)||n(op.contactAt,'elapsed')<1n)
  throw Error('Current actual independently witnessed human contact required');
 // An ambient draw may only use the actual interface established at
 // opening. Fresh observations need not repeat the same prose. An actor
 // may instead cast detached (the original affordability owner checks it)
 // or decline; the opening never compels an environmental expenditure.
 if(op.hollowCrown!==undefined&&(!a.profile.hollowCrown||
  op.hollowCrown?.mode!==a.profile.hollowCrown.mode||
  op.hollowCrown?.windowSeal!==a.profile.hollowCrown.windowSeal))
  throw Error('Independent contact ambient interface differs from the witnessed opening');
 if(op.difficultyContext!==undefined)require('./situational-difficulty').validate(op.difficultyContext);
 return {independentField:true,actorId:a.actorId,combatantId:a.combatantId,targetId:b.combatantId,
  openingSeal:f.tacticalOpening.seal,witnessHash:hash(event),index,actorCentre:a.centre,actorExtent:a.extent,
  targetCentre:b.centre,targetExtent:b.extent,geometry:lane(entries,a,b),contactAt:op.contactAt,
  interval:Clock.window(o.started,o.carry,d.elapsed,Q.add(d.elapsed,STEP)),profile,
  ...(profile.techniqueId==='arcane_ward'?{wardFormedAt:Q.add(d.elapsed,op.contactAt)}:{}),
  privateToGM:true,noForcedAllyOrPlayerRole:true};
}
function opening(s,f,historical=false){
 const rec=f?.tacticalOpening,o=rec?.source,d=o?.witness?.details;
 if(!sealed(rec)||f.mode!==MODE||o.origin!==OPEN||o.witnessHash!==hash(o.witness)||o.witness.type!=='story'||
  d?.origin!==ENTRY||d.location!==o.location||!prose(o.witness.text)||!prose(d.actualConflictObservation)||
  d.allParticipantsActuallyPresent!==true||d.noCompelledConsentOrAttack!==true||
  d.stationaryUnobstructedLocalInterfaces!==true||!Number.isSafeInteger(o.started)||
  o.witness.day!==E.day({world:{minutes:o.started}})||o.witness.time!==E.clock({world:{minutes:o.started}})||
  (!historical&&(s.world.minutes!==o.started||s.world.location!==o.location))||
  !Number.isInteger(o.worldRng)||o.worldRng<1||o.worldRng>0xffffffff||!Array.isArray(o.participants)||
  !Array.isArray(d.participants)||d.participants.length!==o.participants.length)
  throw Error('Unverified original independent field opening');
 geometry(o.participants);
 for(let i=0;i<o.participants.length;i++){
  const x=o.participants[i],w=d.participants[i],p=actor(s,x.actorId),body=s.table?.combatants?.[x.combatantId];
  if(!p||!body||w.actorId!==x.actorId||!eq(w.centre,x.centre)||!eq(w.extent,x.extent)||
   x.profile.actorId!==x.actorId||x.snapshot.actorId!==x.actorId||
   x.snapshot.individualOriginHash!==p.originHash||x.profile.originalEntrySeal!==body.npcOrigin?.seal||
   x.snapshot.body.npcOrigin?.seal!==body.npcOrigin?.seal||
   w.originalPresenceHash!==x.profile.shiftHash||w.originalCombatEntrySeal!==x.profile.originalEntrySeal||
   w.learnedTechniqueSource!==x.profile.source||
   (w.techniqueId!==undefined&&w.techniqueId!==x.profile.techniqueId)||
   (w.preparedVariation!==undefined&&w.preparedVariation!==x.profile.preparedVariation)||
   !eq(w.hollowCrown,x.profile.hollowCrown)||
   !adapter(x).verifyGroupOpeningProfile(s,p,x.profile,x.snapshot,o.started,o.location))
   throw Error('Unverified independent participant opening source');
 }
 return o;
}
function eventLaw(f,event,index,elapsed,bodyMap,intent){
 const o=f.tacticalOpening.source,d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day({world:{minutes:o.started}})||
  event.time!==E.clock({world:{minutes:o.started}})||d?.origin!==WITNESS||d.openingSeal!==f.tacticalOpening.seal||
  d.location!==o.location||d.index!==index||!eq(d.elapsed,elapsed)||d.conditionSeal!==hash(bodyMap)||
  !prose(d.currentLocalSituationObservation)||d.noUnresolvedParticipantAction!==true)
  throw Error('Actual current independent field action witness required');
 if(intent==='end_independent'){
  if(d.opportunities!==undefined||d.noOngoingUnresolvedContact!==true||!prose(d.currentSeparationOrCessationObservation)||
   d.noFutureSafetyGuarantee!==true)throw Error('Actual observed cessation, not presumed surrender, required');
  return [];
 }
 if(intent!=='observe_independent'||d.wardReleases!==undefined||!Array.isArray(d.opportunities)||!d.opportunities.length||
  d.opportunities.length>o.participants.length||new Set(d.opportunities.map(x=>x.actorId)).size!==d.opportunities.length||
  d.stationaryUnobstructedLocalInterfaces!==true)throw Error('Actual independent contact opportunities required');
 // A protective formation must actually precede the threatening contact.
 // Same-time or earlier incoming contact cannot be retroactively blocked.
 for(const op of d.opportunities){
  const x=o.participants.find(x=>x.actorId===op.actorId);
  if(x?.profile.techniqueId!=='arcane_ward')continue;
  const incoming=d.opportunities.find(q=>q.actorId===op.targetActorId&&q.targetActorId===op.actorId),
   threat=o.participants.find(x=>x.actorId===op.targetActorId);
  if(!incoming||!threat||threat.profile.techniqueId==='arcane_ward'||op.contactAt?.value!=='1000000'||incoming.contactAt?.value!=='2000000'||
   d.opportunities.some(q=>q.targetActorId===op.actorId&&q.contactAt?.value!=='2000000')||
   !prose(op.actualProtectiveFormationObservation)||op.noTransferToOtherBody!==true)
   throw Error('Actual earlier independent protective Ward and later incoming contact required');
 }
 return d.opportunities;
}
function expireWards(bodyMap,elapsed){
 for(const c of Object.values(bodyMap))if(c.candidateWardExpiresAt!==undefined)require('./tactical-ward').expireAt(c,elapsed);
}
function releaseWards(bodyMap,o,event,elapsed){
 expireWards(bodyMap,elapsed);
 const active=o.participants.filter(x=>bodyMap[x.combatantId].candidateWardExpiresAt!==undefined);
 const offered=event.details.wardReleases;
 if(!active.length){if(offered!==undefined)throw Error('No actual active independent Ward to release');return;}
 if(!Array.isArray(offered)||offered.length!==active.length||new Set(offered.map(x=>x.actorId)).size!==offered.length||
  active.some(x=>!offered.some(q=>q.actorId===x.actorId&&q.noCompelledRelease===true&&prose(q.actualVoluntaryReleaseObservation))))
  throw Error('Actual independently observed Ward release or expiry required before local closure');
 for(const x of active)require('./tactical-ward').clear(bodyMap[x.combatantId]);
}
function participantReceipt(s,x,receipt){
 const p=actor(s,x.actorId);
 if(isArcane(x))return arcane().hasReceipt(p,receipt);
 const owner=p?.[owners[receipt.source.owner]];
 return !!owner&&(owner.rests||[]).some(r=>eq(r,receipt));
}
function verifyRows(s,f,historical=false){
 const o=opening(s,f,historical),map=Object.fromEntries(o.participants.map(x=>[x.combatantId,clone(x.snapshot.body)])),
  personal=Object.fromEntries(o.participants.map(x=>[x.actorId,{rng:x.snapshot.rng,energy:clone(x.snapshot.energy),
   count:x.snapshot.restCount,last:x.snapshot.restSeal,end:{minute:o.started,subMinute:o.carry}}]));
 let elapsed=ZERO,previous=f.tacticalOpening.seal,worldRng=o.worldRng,ended=false;
 // An open encounter cannot observe a new ambient window or receive an
 // unrelated stock mutation. Anchor the existing ordered stock journal to
 // the opening, and advance it solely by actual paid contacts in each row.
 const ambientOpenings=o.participants.filter(x=>x.profile.hollowCrown!==undefined).map(x=>x.snapshot.ambientStockCursor),
  stock=s.table?.[require('../world/hollow-crown-ambient-supply').KEY]??[];
 let ambientCursor=ambientOpenings[0]??null;
 if(ambientOpenings.some(x=>!x||!eq(x,ambientCursor)))throw Error('Independent opening ambient stock chronology differs');
 const used=new Set();
 if(!Array.isArray(f.rows)||f.rows.length>MAX||f.round!==f.rows.length+1)throw Error('Invalid independent field chronology');
 for(let i=0;i<f.rows.length;i++){
  const r=f.rows[i],z=r?.source,result=z?.result;
  if(ended||!sealed(r)||z.origin!==ROW||z.openingSeal!==f.tacticalOpening.seal||z.index!==i+1||
   z.previous!==previous||z.witnessHash!==hash(z.witness)||used.has(z.witnessHash)||!result||
   result.rngBefore!==worldRng||!eq(result.before,map))
   throw Error('Unverified independent field commitment chain');
  const ops=eventLaw(f,z.witness,i+1,elapsed,map,z.intent),receipts=result.contacts;
  if(!Array.isArray(receipts)||receipts.length!==ops.length)throw Error('Original independent participant receipts missing');
  const expected=ops.map(op=>({op,x:o.participants.find(x=>x.actorId===op.actorId)}))
   .sort((a,b)=>Number(n(a.op.contactAt,'elapsed')-n(b.op.contactAt,'elapsed'))||a.op.actorId.localeCompare(b.op.actorId));
  const commits=[];
  for(let j=0;j<expected.length;j++){
   const {op,x}=expected[j],rec=receipts[j],q=rec?.source,w=q?.decision?.source?.window,
    target=o.participants.find(v=>v.actorId===op.targetActorId),a=x&&personal[x.actorId];
   if(!x||!target||!a||!sealed(rec)||q.actorId!==x.actorId||q.decision.source.rngBefore!==a.rng||
    q.owner!==x.snapshot.owner||(isArcane(x)&&!eq(w.profile,x.profile))||!eq(w,window(f,z.witness,i+1,w.profile,op))||
    !eq(q.actorBefore,map[x.combatantId])||!eq(q.targetAtCommit,map[target.combatantId])||
    !participantReceipt(s,x,rec)||!adapter(x).replayGroupContact(s,actor(s,x.actorId),rec,x.snapshot.owner,a.energy,a.end))
    throw Error('Unverified independent personal decision, cost or contact');
   if(q.hollowCrownPreflight!==undefined&&(!ambientCursor||!eq(q.hollowCrownPreflight.cursor,ambientCursor)))
    throw Error('Independent action ambient stock prefix differs from encounter chronology');
   commits.push({q,w,x,target,a,rec});
  }
  // All simultaneous maximum reservations use the same pre-action prefix.
  // Only completed draw receipts advance it; a refused action never does.
  for(const {q} of commits)if(q.hollowCrownFunding!==undefined){
   const delivery=ambientCursor&&stock[ambientCursor.count];
   if(!delivery||delivery.source.kind!=='delivery'||delivery.source.previous!==ambientCursor.previous||
    !eq(delivery.source.debit,q.hollowCrownFunding.debit))throw Error('Independent paid ambient stock sequence differs');
   ambientCursor={count:ambientCursor.count+1,previous:delivery.seal};
  }
  for(const t of commits){const {q,x}=t;map[x.combatantId].stamina-=q.staminaSpent;}
  for(const at of ['1000000','2000000']){
   const batch=commits.filter(t=>t.w.contactAt.value===at);
   if(ops.length)expireWards(map,Q.add(elapsed,Q.make('elapsed',at)));
   // The entire same-time set sees the same pre-impact bodies.
   for(const {q,x,target} of batch)
    if(!eq(q.checkActorBefore,map[x.combatantId])||!eq(q.checkTargetBefore,map[target.combatantId]))
     throw Error('Same-time independent checks must precede all effects');
   for(const {q,w,x,target,a,rec} of batch){
    if(!eq(q.targetBefore,map[target.combatantId])||q.worldRngBefore!==worldRng)
     throw Error('Unverified actual independent effect order');
    if(x.profile.techniqueId==='arcane_ward'){
     if(!eq(q.wardEffect.before,map[x.combatantId]))throw Error('Original independent Ward body before formation differs');
     map[x.combatantId]=clone(q.wardEffect.after);
    }
    map[target.combatantId]=clone(q.targetAfter);worldRng=q.worldRngAfter;
    a.rng=q.rngAfter;a.energy=clone(q.energyAfter);a.end=w.interval.end;a.count++;a.last=rec.seal;
   }
  }
  ended=z.intent==='end_independent';
  elapsed=Q.add(elapsed,ended?Q.make('elapsed','1000000'):STEP);
  if(ended)releaseWards(map,o,z.witness,elapsed);else expireWards(map,elapsed);
  if(!eq(result.after,map)||result.rngAfter!==worldRng||!eq(result.elapsed,elapsed)||result.ended!==ended)
   throw Error('Independent encounter endpoint differs from original effects');
  used.add(z.witnessHash);previous=r.seal;
 }
 if(!historical){
  if(ambientCursor&&!eq(ambientCursor,require('./arcane-hollow-crown').stockCursor(s)))
   throw Error('Current independent encounter ambient stock chronology differs');
  if(!eq(map,bodies(s,f))||s.rngState!==worldRng)throw Error('Current independent field bodies or RNG differ');
  for(const x of o.participants){const p=actor(s,x.actorId),a=personal[x.actorId];
   if(isArcane(x)){
    if(!arcane().sameParticipant(s,p,x,a))throw Error('Current independent personal Mana reserve differs');
   }else{
    const r=p[owners[x.snapshot.owner]];
    if(!r||p.rngState!==a.rng||!eq(r.energy,a.energy)||(r.rests||[]).length!==a.count||
     (r.rests?.at(-1)?.seal??null)!==a.last)throw Error('Current independent personal reserve differs');
   }
  }
 }
 return {elapsed,ended,bodies:map,worldRng};
}
function begin(s,{witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle||s.encounter||Object.keys(extra).length||
  !Number.isInteger(witnessIndex)||witnessIndex<0||s.table?.realm?.riftWalk?.active||
  (s.world.planeId&&s.world.planeId!=='mortal'))throw Error('Actual independent local encounter opening required');
 const trial=clone(s),event=clone(trial.log[witnessIndex]),d=event?.details;
 if(d?.origin!==ENTRY||!Array.isArray(d.participants)||d.participants.length<2||d.participants.length>4||
  new Set(d.participants.map(x=>x.actorId)).size!==d.participants.length)throw Error('Actual independent encounter participants required');
 const participants=d.participants.map(w=>{
  if(w.techniqueId!==undefined&&!['arcane_spark','arcane_ward','qi_strike'].includes(w.techniqueId)||
   w.preparedVariation!==undefined&&w.techniqueId!=='arcane_spark'||w.hollowCrown!==undefined&&!['arcane_spark','arcane_ward'].includes(w.techniqueId))throw Error('Actual supported learned independent field technique required');
  const owner=['arcane_spark','arcane_ward'].includes(w.techniqueId)?arcane():qi(),
   profile=owner.candidateContactProfile(trial,w.actorId,w.preparedVariation,w.learnedTechniqueSource,w.hollowCrown,w.techniqueId),
   snapshot=owner.personalSnapshot(trial,w.actorId,profile);
  return {actorId:w.actorId,combatantId:profile.combatantId,centre:w.centre,extent:w.extent,profile,snapshot};
 });
 const o={origin:OPEN,started:trial.world.minutes,location:trial.world.location,witness:event,witnessHash:hash(event),
  participants,worldRng:trial.rngState,carry:Clock.read(trial).carry};
 trial.battle={mode:MODE,tacticalOpening:row(o),round:1,rows:[]};
 const result=status(trial);Object.assign(s,trial);return result;
}
function publicView(s,f,v){
 return {active:!v.ended,mode:MODE,round:f.round,elapsed:v.elapsed,
  participants:f.tacticalOpening.source.participants.map(x=>({actorId:x.actorId,name:Combat.get(s,x.combatantId).name,
   condition:Combat.observedCombatant(Combat.get(s,x.combatantId)).condition})),noPlayerParticipation:true};
}
function status(s){const f=s.battle,v=verifyRows(s,f);return publicView(s,f,v);}
function linkedContact(s,receipt){
 const w=receipt?.source?.decision?.source?.window;
 if(!w?.independentField)return null;
 const found=[s.battle,...(s.table?.tacticalEncounterHistory||[]).filter(x=>sealed(x)&&x.source.origin===END).map(x=>x.source.battle)]
  .filter(f=>f?.mode===MODE&&f.tacticalOpening?.seal===w.openingSeal);
 if(found.length!==1)return null;
 const f=found[0],r=f.rows?.[w.index-1];
 if(!sealed(f.tacticalOpening)||!sealed(r)||r.source.index!==w.index||r.source.witnessHash!==hash(r.source.witness)||
  r.source.witnessHash!==w.witnessHash||r.source.openingSeal!==w.openingSeal||
  !r.source.result.contacts.some(x=>eq(x,receipt)))return null;
 return {f,event:r.source.witness,index:w.index};
}
function step(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!==MODE||!['observe_independent','end_independent'].includes(intent)||
  Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0)throw Error('Actual independent field observation required');
 const prior=verifyRows(s,s.battle),trial=clone(s),f=trial.battle,o=f.tacticalOpening.source,index=f.rows.length+1;
 if(prior.ended||index>MAX)throw Error('Independent field action boundary reached');
 const event=clone(trial.log[witnessIndex]),before=bodies(trial),ops=eventLaw(f,event,index,prior.elapsed,before,intent),
  rngBefore=trial.rngState,contacts=[];
 if(ops.length){
  const pending=ops.map(op=>{
   const x=o.participants.find(v=>v.actorId===op.actorId),owner=adapter(x);
   const a=isArcane(x)?x.profile:owner.candidateContactProfile(trial,op.actorId);
   if(!x||!a||op.hollowCrown!==undefined&&!isArcane(x))throw Error('Actual independent contact required');
   return owner.prepareGroupContact(trial,window(f,event,index,a,op),op,x.snapshot);
  }).sort((a,b)=>Number(n(a.window.contactAt,'elapsed')-n(b.window.contactAt,'elapsed'))||a.actorId.localeCompare(b.actorId));
  // Reserve the full original costs against one temporary chronological
  // prefix before any decision or casting check is committed. No new
  // world stock, reserve or roll; actual payments may be smaller.
  const maximum=[],actual=[];
  for(const t of pending)if(t.ambient)maximum.push(arcane().preflightAmbient(trial,t,maximum));
  for(const t of pending)adapter({profile:t.window.profile}).commitPersonalCost(t);
  for(const at of ['1000000','2000000']){
   const batch=pending.filter(t=>t.window.contactAt.value===at);
   expireWards(Object.fromEntries(o.participants.map(x=>[x.combatantId,Combat.get(trial,x.combatantId)])),Q.add(prior.elapsed,Q.make('elapsed',at)));
   for(const t of batch){adapter({profile:t.window.profile}).groupCheck(trial,t,actual);
    if(t.source.hollowCrownFunding)actual.push(t.source.hollowCrownFunding.debit);}
   for(const t of batch)contacts.push(adapter({profile:t.window.profile}).finishGroupContact(trial,t));
  }
 }
 const ended=intent==='end_independent',elapsed=Q.add(prior.elapsed,ended?Q.make('elapsed','1000000'):STEP),
  bodyMap=Object.fromEntries(o.participants.map(x=>[x.combatantId,Combat.get(trial,x.combatantId)]));
 if(ended)releaseWards(bodyMap,o,event,elapsed);else expireWards(bodyMap,elapsed);
 const result={before,after:bodies(trial),contacts,rngBefore,rngAfter:trial.rngState,elapsed,ended},
  source={origin:ROW,openingSeal:f.tacticalOpening.seal,index,previous:f.rows.at(-1)?.seal??f.tacticalOpening.seal,
   witness:event,witnessHash:hash(event),intent,result};
 f.rows.push(row(source));f.round++;
 for(const receipt of contacts)if(receipt.source.hollowCrownFunding)require('./arcane-hollow-crown').commitFunding(trial,receipt.source.hollowCrownFunding);
 const verified=verifyRows(trial,trial.battle),view={...publicView(trial,f,verified),observedContacts:contacts.map(x=>{
  const q=x.source;return {actorId:q.actorId,targetId:q.decision.source.window.targetId,at:q.decision.source.window.contactAt,
   accepted:q.decision.source.accepted,hit:q.attack?.hit??false,
   ...(q.independentField===true?{techniqueId:q.purpose==='arcane-ward-combat'?'arcane_ward':'arcane_spark',...(q.wardEffect?{wardFormed:q.wardEffect.cast}:{}),...(q.attack?.fizzle?{fizzle:true}:{})}:{}),interrupted:q.interruptedBeforeContact===true,effect:q.attack?.wound?.result??null};
 })};
 C.event(trial,'combat','The independent participants resolve their own committed actions.',view);
 if(ended){
  const timing=Clock.plan(trial,elapsed),finished=o.started+timing.minutes,
   close={origin:END,openingSeal:f.tacticalOpening.seal,started:o.started,finished,clockOrdinal:timing.clockOrdinal,
    elapsed,carryBefore:timing.carryBefore,carryAfter:timing.carryAfter,battle:clone(f),finalCondition:verified.bodies,
    outcome:'observed-cessation',noFutureSafetyGuarantee:true};
  if((trial.table.tacticalEncounterHistory||[]).length>=4096)throw Error('Tactical encounter archive limit');
  (trial.table.tacticalEncounterHistory||=[]).push(row(close));trial.table.tacticalClockCarry=timing.carryAfter;trial.battle=null;
  const old=trial.world.minutes;E.advance(trial,timing.minutes);require('./world').finalizeTime(trial,old);
  require('./unified').sync(trial,{source:'legacy'});require('./tactical-actions').clockCarry(trial);
  Object.assign(s,trial);return {...view,ended:true,objective:'observed-cessation',worldMinutes:timing.minutes,remainingSubMinute:timing.carryAfter};
 }
 Object.assign(s,trial);return {...view,ended:false};
}
function verifyArchived(s,q){
 if(q?.origin!==END||q.openingSeal!==q.battle?.tacticalOpening?.seal||q.started!==q.battle?.tacticalOpening?.source?.started||
  !eq(q.carryBefore,q.battle?.tacticalOpening?.source?.carry)||q.outcome!=='observed-cessation'||q.noFutureSafetyGuarantee!==true)
  throw Error('Unverified independent field closure');
 const v=verifyRows(s,q.battle,true);
 if(!v.ended||!eq(v.elapsed,q.elapsed)||!eq(v.bodies,q.finalCondition))throw Error('Unverified independent field archived endpoint');
}
function witnessCondition(s){return hash(bodies(s));}
module.exports=Object.freeze({ENTRY,WITNESS,OPEN,END,MODE,begin,step,status,window,linkedContact,verifyArchived,witnessCondition});
