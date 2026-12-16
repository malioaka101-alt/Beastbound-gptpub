'use strict';
// Read model of individually authored technique mastery. The original
// development and application owners remain the only writers of proof,
// dice, time, costs and effects. Do not assign another experience counter.
// A native owner's higher mastery must not be inferred from a similar name.
const Crypto=require('node:crypto'),D=require('./scoped-capability-mastery').DEGREES;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const strong=x=>['strong','exceptional'].includes(x);
function read(s,e,cache=new Map()){
 if(s.mechanicsVersion!==2||!e?.candidateVariation||!e.techniqueArchitecture)return null;
 const v=e.candidateVariation,id=e.id,root=e.characterBasis.source,kind=root.techniqueId,rows=[],seen=new Set();
 function once(k,fn){if(!cache.has(k))cache.set(k,fn());return cache.get(k);}
 function add(seal,minute,context,success,degree,adverse=false,details={}){
  if(typeof seal!=='string'||seen.has(seal)||!Number.isSafeInteger(minute)||minute<v.learnedAtMinute||minute>s.world.minutes)return;
  seen.add(seal);rows.push({sourceSeal:seal,minute,context,success:success===true,degree:degree??null,adverse:adverse===true,...details});
 }
 function exact(mark){return mark?.id===id&&mark.sourceSeal===v.sourceSeal;}
 function native(rows,verify,key,context){
  const relevant=rows.filter(r=>r.source?.personalFunctionalComposition?.id===id);
  if(!relevant.length)return;
  if(!once(key,verify))throw Error('Original authored technique application history failed verification');
  for(const r of relevant){const q=r.source;
   if(!exact(q.personalFunctionalComposition))throw Error('Altered authored application source');
   const start=q.minute??q.startMinute;
   add(r.seal,start+q.minutes,context(q),q.check.success,q.check.degree,q.wounded||q.check.degree==='severe failure');
  }
 }
 if(['arcane_spark','qi_strike','arcane_ward'].includes(kind)){
  const archived=(s.table?.tacticalEncounterHistory||[]).filter(r=>r.source?.battle?.tacticalActions?.rows?.some(x=>x.source?.result?.learnedTechnique?.personalVariation?.id===id));
  const live=s.battle?.tacticalActions?.rows?.some(r=>r.source?.result?.learnedTechnique?.personalVariation?.id===id);
  if(archived.length)once('tactical-archive',()=>require('./tactical-actions').clockCarry(s));
  if(live)once('tactical-live',()=>require('./encounter').sceneStatus(s));
  const fights=[...archived.map(r=>({battle:r.source.battle,minute:r.source.finished,opening:r.source.openingSeal})),
   ...(live?[{battle:s.battle,minute:s.world.minutes,opening:s.battle.tacticalOpening.seal}]:[])];
  for(const f of fights)for(const r of f.battle.tacticalActions.rows){
   const q=r.source,t=q.result.learnedTechnique,m=t?.personalVariation;
   if(m?.id!==id)continue;
   if(!exact(m))throw Error('Altered authored tactical technique proof');
   const a=q.result.playerAction?.originalAttack,ward=q.result.wardEvent,check=q.result.playerAction?.check;
   // An offensive miss is not evidence of successful delivery. A Ward
   // cast is evidence of formation, not proof of absorbing a future strike.
   add(r.seal,f.minute,{intent:q.intent,
    visibility:(q.result.nativeAbility?.visibilityContext??q.witness.details?.difficultyContexts?.player)?.factors?.find(x=>x.axis==='visibility')?.level??null,
    enemyAction:q.result.enemyAction},ward?ward.cast:t.hit,ward?check?.degree:null,
    !!a?.backlash||!!ward?.backlash,{encounterSeal:f.opening});
  }
 }else if(kind==='soul_perception'||kind==='rift_sense'){
  const S=require('./first-stage-senses'),p=s.table?.perceptionPractice||{},soul=kind==='soul_perception',
   all=soul?p.soulAttempts||[]:p.riftAttempts||[],prior=soul?null:once('rift-readings',()=>new Set(S.riftReadingRows(s).map(x=>x.seal)));
  for(const q of all.filter(x=>x.personalDesignId===id)){
   if(q.personalCompositionSeal!==v.sourceSeal||!(soul?S.verifySoulReading(s,q):prior.has(hash(q))))throw Error('Original authored sensory reading failed verification');
   add(hash(q),q.worldMinute,soul?{phase:q.phase,range:q.rangeMetres,nearby:!!(q.nearbyBeastId||q.nearbyPersonWitnessHash)}:
    {pressureDC:q.evidence.check.dc,supported:q.orientationBonus===2},q.success,q.degree,q.degree==='severe failure');
  }
 }else if(kind==='rift_fold'){
  const ledger=s.table?.riftFoldSteps;
  native(ledger?.attempts||[],()=>require('./rift-fold-step').verify(s),'rift-fold',q=>({distance:q.distance,pressure:q.riskAdjustment,
   weave:q.weaveMitigation,domain:q.domainMitigation}));
 }else if(kind==='rift_weave'){
  native(s.table?.realm?.boundaryWeaves?.attempts||[],()=>require('./rift-boundary-weaving').verify(s),'rift-weave',q=>({area:q.area,pressure:q.riskAdjustment,mode:q.mode,duration:q.duration}));
 }else if(kind==='soul_stabilize'||kind==='soul_pulse'){
  const a=s.table?.soulArchitecture?.ethicalApplications||{};
  native(kind==='soul_stabilize'?a.healing||[]:a.pulses||[],()=>require('./soul-ethical-applications').verify(s),'soul-ethical',q=>kind==='soul_stabilize'?
   {injury:q.before,minutes:q.minutes}:{radius:q.radius,minutes:q.minutes,counter:q.riskAdjustment??null});
 }else if(kind==='body_organ_aspect'){
  const all=once('body-aspects',()=>require('./personal-aspect').verifiedActivations(s));
  for(const a of all.filter(x=>x.designId===id)){
   if(a.compositionSeal!==v.sourceSeal)throw Error('Altered authored organ expression source');
   add(a.originalRollHash,a.beganMinute,{mode:a.mode,duration:a.endsMinute-a.beganMinute},a.success,a.activationDegree,!!a.backlash);
  }
 }
 rows.sort((a,b)=>a.minute-b.minute);
 const successes=rows.filter(x=>x.success),contexts=successes.filter((x,i,a)=>a.findIndex(y=>eq(y.context,x.context))===i);
 let degree=2,proof=[v.sourceSeal]; // paid original successful demonstration
 if(successes.length>1){degree=3;proof.push(...successes.slice(0,2).map(x=>x.sourceSeal));}
 if(degree>=3&&contexts.length>1){degree=4;proof.push(...contexts.slice(0,2).map(x=>x.sourceSeal));}
 let clean=[],stablePair=null,currentPair=null,lastAdverse=null;
 for(const x of rows){
  if(!x.success||x.adverse){lastAdverse=x;clean=[];currentPair=null;continue;}
  if(!strong(x.degree))continue;
  const other=clean.find(y=>!eq(x.context,y.context));
  if(other){currentPair=[other,x];stablePair??=currentPair;}
  clean.push(x);
 }
 if(degree>=4&&stablePair){degree=5;proof.push(...stablePair.map(x=>x.sourceSeal));}
 // Degrees VI–IX need actual owner-specific changed mechanism, integrated
 // support, novel function and tested peak evidence. A generic count or
 // varied use cannot establish them. Expose verified native scope profiles
 // separately; never silently transfer their grade to a different design.
 let nativeScopes=[];
 if(rows.length&&kind==='rift_fold')nativeScopes=once('fold-scopes',()=>require('./rift-fold-step').status(s).scopedMastery||[]);
 if(rows.length&&kind==='rift_weave')nativeScopes=once('weave-scopes',()=>require('./rift-boundary-weaving').status(s).constructionScopes||[]);
 if(rows.length&&kind==='soul_pulse')nativeScopes=once('pulse-scopes',()=>require('./soul-ethical-applications').status(s).scopedMastery||[]);
 const proofSet=new Set(rows.map(r=>r.sourceSeal));
 nativeScopes=nativeScopes.filter(x=>Array.isArray(x.sourceSeals)&&x.sourceSeals.some(y=>proofSet.has(y)));
 return {degree,name:D[degree],sourceSeals:[...new Set(proof)],actualUses:rows.length,successfulUses:successes.length,
  lastAdverseMinute:lastAdverse?.minute??null,stableUnderTestedConditions:!!currentPair,
  nativeScopeEvidence:structuredClone(nativeScopes),noAutomaticNativeScopeMasteryTransfer:true,
  evidence:rows,notAnActivationRequirement:true,noNewBonusOrRoll:true};
}
module.exports=Object.freeze({read});
