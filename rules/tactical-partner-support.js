'use strict';
// P4: original consent, real co-presence and welfare precede ANY combat aid.
// Read-only: this is not a joint attack, warning, rank, magical benefit or
// automatic acceptance of danger. The GM may interpret, not compel.
const Agency=require('./beast-agency');
const colocated=(s,id)=>typeof id==='string'&&!!s.beasts?.[id]&&
 s.player?.partnerIds?.includes(id)&&s.beasts[id].away!==true&&
 s.beasts[id].location===s.world?.location;
function individual(s,id){
 if(!colocated(s,id))return null;
 const b=s.beasts[id],r=s.table?.bondRecords?.[id],c=b.contractConsentEvidence;
 // This first source path supports only S0/S1 voluntary animals; sapient
 // persons and protected minds need their own independent choice laws.
 if(!r||r.human!==s.player.name||r.beast!==b.name||r.sapience!==b.sapience||
  !Number.isInteger(b.sapience)||b.sapience<0||b.sapience>1||
  b.relationship!=='reciprocal partner'||b.consent!==true||
  r.fractured||!r.contract||!['light','standard','deep','covenant'].includes(r.contract.depth)||
  !c||c.origin!=='resolved-voluntary-animal-contract-offer'||
  c.beastId!==id||c.beastWilling!==true||c.used!==true||
  c.depth!==r.contract.depth||!Number.isInteger(c.worldMinute)||
  !Number.isInteger(c.sealedAtMinute)||c.worldMinute>c.sealedAtMinute||
  c.sealedAtMinute>s.world.minutes||typeof c.source!=='string'||c.source.length<25||
  !Number.isFinite(r.trust)||r.trust<0||r.trust>100||
  !Number.isFinite(r.respect)||r.respect<0||r.respect>100||
  !Number.isFinite(r.willingness)||r.willingness<0||r.willingness>100)return null;
 if(!b.needs||!Number.isFinite(b.needs.hunger)||!Number.isFinite(b.needs.fatigue)||
  b.needs.hunger<0||b.needs.hunger>100||b.needs.fatigue<0||b.needs.fatigue>100||
  !Number.isFinite(b.condition)||b.condition<0||b.condition>100||
  (b.injuries!==undefined&&!Array.isArray(b.injuries))||
  (b.conditions!==undefined&&!Array.isArray(b.conditions)))return null;
 // Welfare is causal context, not a blanket 'cannot help' gate. A hungry,
 // wounded or frightened animal might warn, retreat, hesitate, guard a young
 // companion or refuse, according to its actual condition and own choice.
 // Even a healthy animal is NEVER committed by this read-only assessment.
 const welfareContext={
  hunger:b.needs.hunger,fatigue:b.needs.fatigue,condition:b.condition,
  distressed:/hostile|terrified|panicked|fleeing|desperate|agitated/i.test(String(b.mood)),
  injuriesPresent:!!b.injuries?.length,conditionsPresent:!!b.conditions?.length,
  carePriority:b.needs.hunger>=70||b.needs.fatigue>=70||b.condition<60||
   !!b.injuries?.length||!!b.conditions?.length
 };
 return {beastId:id,disposition:Agency.profile(s,b).disposition,
  trust:r.trust,respect:r.respect,willingness:r.willingness,
  contractDepth:r.contract.depth,welfareContext,
  assessmentOnly:true,noAutomaticCombatEffect:true,
  noPromisedIntervention:true};
}
// Physical freedom to move is a living individual body's ordinary condition,
// not a destination-specific lottery. The GM must STILL witness the beast's
// independent acceptance and actual footing before any movement commits.
// This is only a source-aware read, never a contract or a forced action.
function physicalMovementReadiness(s,id){
 const pair=individual(s,id),b=s.beasts?.[id],
  c=s.table?.combatants?.['beast:'+id];
 let reason=null;
 if(!pair)reason='original-individual-partner-source-unavailable';
 else if(!c||c.status!=='ok'||!Number.isInteger(c.stamina)||
  c.stamina<1||!Array.isArray(c.wounds)||c.wounds.length!==3)
  reason='original-body-cannot-actively-walk';
 else if(pair.welfareContext.distressed||
  /terrified|panicked|fleeing|hostile|desperate/i.test(String(b.mood))||
  b.conditions?.length||c.conditions?.length)
  reason='original-observed-distress-or-condition-prevents-this-walk';
 return {privateToGM:true,beastId:id,
  canSafelyConsiderObservedWalk:reason===null,reason,
  actuallyConsented:false,noDecisionDiceDrawn:true,
  sourceOriginalPartnerAndWelfareRequired:true,
  noCompelledWalkingOrFutureResponse:true};
}
function assess(s){
 if(!s?.player||!s.world)return [];
 const ids=s.player.partnerIds??[];
 if(!Array.isArray(ids)||ids.length>256||ids.some(x=>typeof x!=='string')||
  new Set(ids).size!==ids.length)
  throw Error('Invalid original partner identity list');
 return ids.map(id=>individual(s,id)).filter(Boolean);
}
function publicPresence(s){
 const ids=s?.player?.partnerIds;
 if(!Array.isArray(ids))return [];
 // Physical nearby presence is NOT permission or proof that the animal
 // is healthy, has enough Energy, or will take a dangerous action.
 return ids.filter(id=>colocated(s,id)).map(id=>({
  beastId:id,name:s.beasts[id].name,observedPresence:true,
  assistance:'not established'}));
}

const Crypto=require('node:crypto'),ORIGIN='candidate-individual-partner-alert-v2',Native=require('./tactical-partner-native');
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const text=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const LABELS=Object.freeze({alert:'An independently acting companion sounds a warning, without identifying the danger.',
 watch:'The companion watches the local danger without committing to intervene.',
 hold:'The companion holds back and does not join the encounter.'});
// Source frozen on the original action baseline, so archive replay never
// depends on how this same companion subsequently travels, rests or bonds.
function sources(s){
 const ids=s.player.partnerIds??[];
 if(!Array.isArray(ids)||ids.length>256||ids.some(x=>typeof x!=='string')||
  new Set(ids).size!==ids.length)throw Error('Invalid original tactical companion identities');
 const rows=ids.map(id=>{
  const b=s.beasts?.[id],r=s.table?.bondRecords?.[id];
  return {id,beast:b?Object.fromEntries(['id','name','sapience','relationship','consent',
   'away','location','needs','condition','mood','injuries','conditions','agencyProfile',
   'personalityTags','contractConsentEvidence','species','techniques','energy','maxEnergy','combatAssessment','companionMotionEvidence','companionMedicalEvidence','companionEvacuationEvidence','companionSpecialistProtocol','evolutionStage','hp','maxHp','owner'].filter(k=>b[k]!==undefined)
   .map(k=>[k,structuredClone(b[k])])):null,
   bond:r?Object.fromEntries(['human','beast','sapience','fractured','contract','trust',
   'respect','willingness'].filter(k=>r[k]!==undefined)
   .map(k=>[k,structuredClone(r[k])])):null};
 });
 return {seed:s.seed,playerName:s.player.name,location:s.world.location,
  minute:s.world.minutes,partnerIds:[...ids],rows};
}
function sameSourcesExceptEnergy(prior,current){
 if(!prior||!current)return false;
 const strip=q=>{const x=structuredClone(q);for(const r of x.rows||[])if(r.beast)delete r.beast.energy;return x;};
 return JSON.stringify(strip(prior))===JSON.stringify(strip(current));
}
function energies(s){return (s.player.partnerIds||[]).map(id=>({beastId:id,energy:s.beasts[id]?.energy??null}));}
function fromSources(q,opening,round,remaining){
 if(!q||!Number.isInteger(q.seed)||!Number.isInteger(q.minute)||
  !Array.isArray(q.partnerIds)||!Array.isArray(q.rows)||q.rows.length!==q.partnerIds.length||
  typeof q.playerName!=='string'||q.location!==opening?.source?.location||
  q.minute!==opening?.source?.started||
  q.rows.some((r,i)=>r.id!==q.partnerIds[i]))throw Error('Original companion source baseline is invalid');
 return {seed:q.seed,mechanicsVersion:2,world:{location:q.location,minutes:q.minute},
  player:{name:q.playerName,partnerIds:q.partnerIds},
  beasts:Object.fromEntries(q.rows.filter(r=>r.beast).map(r=>[r.id,{...r.beast,...(remaining?.has(r.id)?{energy:remaining.get(r.id)}:{})}])),
  table:{bondRecords:Object.fromEntries(q.rows.filter(r=>r.bond).map(r=>[r.id,r.bond]))},
  battle:{mode:'tactical-v2',beastId:opening.source.beastId,round,tacticalOpening:opening}};
}
// A GM may witness a nearby *opportunity*, not choose a companion's action.
function response(s,event,index,intent){
 const d=event?.details,w=d?.partnerOpportunity;
 if(w===undefined){
  if(d?.partnerMistWitness!==undefined||d?.partnerPrismWitness!==undefined||d?.partnerInterpositionWitness!==undefined)throw Error('No actual companion opportunity witnessed for defense');
  return null;
 }
 const open=s.battle?.tacticalOpening,source=open?.source;
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||
  event?.type!=='story'||d?.origin!=='gm-witnessed-tactical-mundane-action-v2'||
  d.openingSeal!==open?.seal||d.index!==index||!w||
  Object.keys(w).sort().join('|')!=='beastId|currentNearFieldObservation|heardOrSeenLocalDanger|noAutomaticProtectionOrDamage|noCompelledAssistance|observedDuringCurrentInterval'||
  !text(w.currentNearFieldObservation)||!text(w.heardOrSeenLocalDanger)||
  w.noAutomaticProtectionOrDamage!==true||w.noCompelledAssistance!==true||
  w.observedDuringCurrentInterval!==true)
  throw Error('Current witnessed individual partner opportunity required');
 const p=individual(s,w.beastId),beast=s.beasts?.[w.beastId];
 if(!p||!source||source.location!==s.world.location||source.started!==s.world.minutes||
  source.beastId!==s.battle.beastId||w.beastId===source.beastId)
  throw Error('No authentic and locally witnessed separate voluntary partner can respond');
 // Rewording a witness is NOT an extra roll. Welfare can change the actual
 // inclination without imposing a blanket ban on alerting while distressed.
 const draw=Crypto.createHash('sha256').update([s.seed,beast.id,open.seal,s.battle.round,
  'independent-companion-act-v2'].join('|')).digest()[0]%100;
 const limit=Math.max(8,Math.min(76,20+Math.floor(p.trust/5)+Math.floor(p.willingness/9)+
  (p.disposition==='affiliative'?12:p.disposition==='reserved'?-8:0)-
  (p.welfareContext.carePriority?12:0)-(p.welfareContext.distressed?9:0)));
 const kind=draw<limit?'alert':draw<limit+25?'watch':'hold',
  nativeProtection=Native.preflight(s,beast,kind,intent,d),
  physicalInterposition=require('./tactical-partner-interposition').preflight(s,beast,kind,intent,d,nativeProtection);
 return {origin:ORIGIN,beastId:beast.id,openingSeal:open.seal,index,round:s.battle.round,
  opportunityHash:digest(w),contractHash:digest(beast.contractConsentEvidence),
  response:physicalInterposition?(physicalInterposition.motion?'moving-interpose':'interpose'):nativeProtection?(nativeProtection.abilityName==='Prism Flicker'?'prism':'veil'):kind,observedSignal:physicalInterposition?(physicalInterposition.motion?
   'The independent companion crosses the observed short lane into the opposing contact at its own risk.':
   'The companion puts its own body into the observed opposing contact line.'):nativeProtection?Native.published(nativeProtection).observedEffect:LABELS[kind],
  ...(nativeProtection?{nativeProtection}:{}),...(physicalInterposition?{physicalInterposition}:{}),
  noAutomaticCombatBonus:true,noPhysicalInterpositionOrDamage:!physicalInterposition,
  noAdditionalRollTimeOrResource:!nativeProtection&&!physicalInterposition,
  noContinuingConsentInferred:true};
}
function verifyArchivedResponse(q,event,opening,index,initial,intent,remaining,verifiedPrefix=[]){
 const w=event?.details?.partnerOpportunity;
 if(q===undefined)return w===undefined&&event?.details?.partnerMistWitness===undefined&&
  event?.details?.partnerPrismWitness===undefined&&event?.details?.partnerInterpositionWitness===undefined;
 if(!w||!initial?.partnerSources||!Number.isInteger(initial.partnerRound)||initial.partnerRound<1)
  return false;
 try{
  const origin=fromSources(initial.partnerSources,opening,initial.partnerRound+index-1,remaining);
  if(initial.nativePracticeProtocol!==undefined){
   origin.table.tacticalEncounterHistory=verifiedPrefix;
   origin.battle.tacticalActions={initial,rows:[]};
  }
  if(event?.details?.partnerInterpositionWitness)
   require('./tactical-partner-interposition').prepare(origin,event,intent);
  return JSON.stringify(response(origin,event,index,intent))===JSON.stringify(q);
 }catch{return false;}
}
module.exports=Object.freeze({individual,physicalMovementReadiness,assess,publicPresence,response,verifyArchivedResponse,sources,sameSourcesExceptEnergy,energies});
