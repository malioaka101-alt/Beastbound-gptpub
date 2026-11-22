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

const Crypto=require('node:crypto'),ORIGIN='candidate-individual-partner-alert-v2';
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const text=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const LABELS=Object.freeze({alert:'An independently acting companion sounds a warning, without identifying the danger.',
 watch:'The companion watches the local danger without committing to intervene.',
 hold:'The companion holds back and does not join the encounter.'});
// A GM may witness a nearby *opportunity*, not choose a companion's action.
function response(s,event,index){
 const d=event?.details,w=d?.partnerOpportunity;
 if(w===undefined)return null;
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
 const kind=draw<limit?'alert':draw<limit+25?'watch':'hold';
 return {origin:ORIGIN,beastId:beast.id,openingSeal:open.seal,index,round:s.battle.round,
  opportunityHash:digest(w),contractHash:digest(beast.contractConsentEvidence),
  response:kind,observedSignal:LABELS[kind],noAutomaticCombatBonus:true,
  noPhysicalInterpositionOrDamage:true,noAdditionalRollTimeOrResource:true,
  noContinuingConsentInferred:true};
}
function verifyArchivedResponse(q,event,opening,index){
 const w=event?.details?.partnerOpportunity;
 if(q===undefined)return w===undefined;
 return !!w&&q.origin===ORIGIN&&q.openingSeal===opening?.seal&&
  q.beastId===w.beastId&&q.index===index&&
  Number.isInteger(q.round)&&q.round>0&&
  q.opportunityHash===digest(w)&&/^[0-9a-f]{64}$/.test(q.contractHash??'')&&
  Object.hasOwn(LABELS,q.response)&&q.observedSignal===LABELS[q.response]&&
  q.noAutomaticCombatBonus===true&&q.noPhysicalInterpositionOrDamage===true&&
  q.noAdditionalRollTimeOrResource===true&&q.noContinuingConsentInferred===true;
}
module.exports=Object.freeze({individual,assess,publicPresence,response,verifyArchivedResponse});
