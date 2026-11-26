'use strict';
// Master §25: the FIRST short controlled Fold Step. Original Anchor II is
// a spatial reference, not automatic entry, long-range transit or a portal.
// A separate witnessed local line-of-effect and measured endpoint are needed.
const Crypto=require('node:crypto'),E=require('../engine.js'),
 C=require('./core'),W=require('./world'),U=require('./unified'),
 Combat=require('./combat'),Anchor=require('./rift-anchors'),
 Cosmos=require('../world/cosmology-ledger'),
 Realm=require('../world/simulation');
const SOURCE='earned-rift-fold-step-local-geometry-v1',
 WITNESS='gm-witnessed-present-local-fold-geometry-v1';
const Local=require('./rift-shared-original-local-spatial-law'),Exterior=require('./rift-shared-original-exterior-sense');
const digest=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const integer=(x,min=0,max=1000000)=>Number.isInteger(x)&&x>=min&&x<=max;
const phrase=(x,min=25)=>typeof x==='string'&&x.trim().length>=min&&x.trim().length<=900;
const only=(p,keys)=>p&&typeof p==='object'&&!Array.isArray(p)&&
 Object.keys(p).every(k=>keys.includes(k));
function anchor(s){
 if(s.player?.rift?.step<2)throw Error('A personally earned original Step II Anchor Marking is required');
 return Anchor.earned(s);
}
function worldRisk(s){
 const w=Realm.peek(s),site=w?.mythic?.riftglass_vault,
  eco=w?.ecosystems?.riftglass;
 if(!site||!eco||!integer(site.charge,0,100)||
  !integer(site.seal,0,100)||!integer(eco.pressure,0,100)||
  !['quiet','fading','surging','unstable'].includes(site.phase))
  throw Error('The original measured Riftglass environment is unavailable');
 const snapshot=Exterior.snapshot(w,Math.floor(s.world.minutes/1440));
 return {dcRisk:Local.pressureAdjust(snapshot),identity:Local.pressureIdentity(snapshot)};
}
function evidence(s,index){
 if(!integer(index,0,s.log?.length-1))
  throw Error('An actual newly witnessed local Fold Step geometry observation is required');
 const e=s.log[index],d=e?.details;
 if(e?.type!=='story'||d?.origin!==WITNESS||
  d.location!==s.world.location||
  d.anchorId!==Anchor.SITE||
  !phrase(e.text,18)||
  !phrase(d.fromObservedPosition)||
  !phrase(d.toObservedPosition)||
  !phrase(d.lineOfEffectMeasurement)||
  !phrase(d.independentObstructionTest)||
  !phrase(d.energyAndPhysicalLimit)||
  !phrase(d.measuredPressureCountertest)||
  !integer(d.measuredDistanceMetres,1,12)||
  !integer(d.safeRangeMetres,d.measuredDistanceMetres,12)||
  d.lineOfEffectClear!==true||
  d.crossesSealedBoundary!==false||
  d.crossesWorldLocation!==false||
  (d.segmentId!==undefined&&
   (typeof d.segmentId!=='string'||!/^[a-z][a-z0-9_-]{3,65}$/.test(d.segmentId))))
  throw Error('A physically measured short local displacement, unobstructed path and independent spatial limit are required');
 return structuredClone(e);
}
function verifyCheck(a){
 const c=a.check,event=a.rollEvent;
 return !!(event?.type==='roll'&&a.rollEventHash===digest(event)&&
  digest(event.details)===digest(c)&&
  integer(a.roll,1,20)&&a.roll===c?.roll&&
  c.dc===a.dc&&c.modifier===a.modifier&&
  c.naturalBonus===C.naturalAdjustment(a.roll)&&
  c.total===a.roll+c.modifier+c.naturalBonus&&
  c.margin===c.total-c.dc&&
  c.success===(c.margin>=0)&&
  c.degree===C.degree(c.margin,true)&&
  c.progress===C.progress(c.degree));
}
// Previously earned spatial methods stay usable at later real stages.
// The witness minute must follow the ACTUAL source-proven breakthrough;
// a forged step number, or a future-earned skill used in the past, fails.
function higherStageEarnedAt(s,stage,minute){
 const p=s.player?.rift;
 if(!p||!integer(minute,0,s.world.minutes))return false;
 if(stage===4)return require('./rift-boundary-weaving').earnedAt(s,minute);
 if(stage>=5&&(!p.pocketProof||
  !integer(p.pocketProof.earnedMinute,0,minute)||
  !require('./rift-pocket-architecture').verify(s)))return false;
 if(stage>=6&&(!p.adaptationProof||
  !integer(p.adaptationProof.earnedMinute,0,minute)||
  !require('./rift-adaptation').verify(s)))return false;
 if(stage>=7&&(!p.realmWalkingProof||
  !integer(p.realmWalkingProof.earnedMinute,0,minute)||
  !require('./rift-realm-walking').verify(s)))return false;
 if(stage>=8&&(!p.domainProof||
  !integer(p.domainProof.earnedMinute,0,minute)||
  !require('./rift-boundary-domain').verify(s)))return false;
 return stage>=4&&stage<=8;
}
// Adapt verified original player receipts to the existing local route mastery
// fold. Old receipts cannot prove wound-free control. Protocol 2 records
// actual reference-pattern execution using the same independent spatial law.
const Mastery=require('./scoped-capability-mastery');
function masteryRow(a,seal,anchorSeal){
 const d=a.witness.details;
 return {seal,source:{kind:'fold',anchorSeal,site:a.location,accepted:true,minute:a.minute,actualMinutes:a.minutes,
  witness:{details:{fromObservedPosition:d.fromObservedPosition,toObservedPosition:d.toObservedPosition,segmentId:d.segmentId??null,measuredDistanceMetres:d.measuredDistanceMetres,...(a.masteryProtocol===2?{referencePattern:d.referencePattern}:{})}},
  riskAdjustment:a.riskAdjustment,mitigation:Math.max(a.weaveMitigation||0,a.domainMitigation||0),
  supportSeal:a.domainReceiptSeal||a.weaveReceiptSeal||null,before:{foldStrain:a.strainBefore},after:{foldStrain:a.strainAfter},
  woundsBefore:a.masteryProtocol?a.woundsBefore:['unrecorded'],woundsAfter:a.masteryProtocol?a.woundsAfter:['unverified'],check:a.check,referenceResolution:a.referenceResolution}};
}
function masteryFor(rows,a,anchorSeal){
 if(![1,2].includes(a.masteryProtocol)||Math.max(a.weaveMitigation||0,a.domainMitigation||0)!==0||
  !Array.isArray(a.woundsBefore)||a.woundsBefore.some(x=>x!==0))return null;
 return Mastery.foldControl(rows,masteryRow(a,null,anchorSeal).source);
}
function referenceFor(s,rows,a,anchorSeal){
 if(a.masteryProtocol!==2)return undefined;
 const q=masteryRow(a,null,anchorSeal).source;
 if(!Mastery.reference(q)||a.domainMitigation||a.woundsBefore.some(x=>x!==0))return false;
 const support=a.weaveMitigation===1?a.weaveReceiptSeal:null;
 if(support&&(!a.segmentId||!require('./rift-boundary-weaving').supportProof(s,support,a.segmentId,a.minute+4)))return false;
 return Mastery.referenceLaw(rows,q,support);
}
function verify(s){
 const r=s.table?.riftFoldSteps;
 if(!r)return !s.player?.rift?.foldProof;
 if(r.source!==SOURCE||!Array.isArray(r.attempts)||
  !r.attempts.length||!r.anchorProofHash||
  !Array.isArray(r.formedPositions)||
  r.anchorProofHash!==digest(s.player?.rift?.anchorProof))
  return false;
 let step=2,prior=null,strain=0,masteryEnd=0;
 const witnesses=new Set(),masteryRows=[];
 for(const receipt of r.attempts){
  const a=receipt?.source,e=a?.witness,d=e?.details;
  if(!a||!d||!require('./functional-technique-composition').verify(s,'rift_fold',a,a.minute)||s.mechanicsVersion===2&&(!integer(a.minute,masteryEnd,s.world.minutes)||a.minute+a.minutes>s.world.minutes))return false;
  if(a.masteryProtocol!==undefined&&(s.mechanicsVersion!==2||![1,2].includes(a.masteryProtocol)||!Array.isArray(a.woundsBefore)||!Array.isArray(a.woundsAfter)||a.woundsBefore.length!==3||a.woundsAfter.length!==3||!a.woundsBefore.every(x=>integer(x,0,100))||!a.woundsAfter.every(x=>integer(x,0,100))||!a.wounded&&digest(a.woundsBefore)!==digest(a.woundsAfter)))return false;
  if(a.weaveEnvelopeProtocol!==undefined){if(s.mechanicsVersion!==2||a.weaveEnvelopeProtocol!==1)return false;const w=a.segmentId?require('./rift-boundary-weaving').scopedSupport(s,a.segmentId,a.minute,5,a.riskAdjustment):{mitigation:0,sourceSeal:null};if(w.mitigation!==a.weaveMitigation||w.sourceSeal!==a.weaveReceiptSeal)return false;}
  if(a.domainEnvelopeProtocol!==undefined){if(s.mechanicsVersion!==2||a.domainEnvelopeProtocol!==1)return false;const d=a.segmentId?require('./rift-boundary-domain').scopedSupport(s,a.segmentId,a.minute,5,a.riskAdjustment):{mitigation:0,sourceSeal:null};if(d.mitigation!==a.domainMitigation||d.sourceSeal!==a.domainReceiptSeal)return false;}
  const control=a.masteryProtocol?masteryFor(masteryRows,a,r.anchorProofHash):undefined;
  const reference=referenceFor(s,masteryRows,a,r.anchorProofHash);
  if(reference===false||JSON.stringify(reference)!==JSON.stringify(a.referenceResolution)||JSON.stringify(control)!==JSON.stringify(a.masteryControl))return false;
  let voidAdjustment=0;try{if(d.voidLoadInterference!==undefined)voidAdjustment=require('./void-load-constitution').adjustment(require('./congenital-phenotype').playerProfile(s),e,a.minute,s.player.capabilityProfile?.grouped?.source?.actorId);}catch{return false;}
  if(d.voidLoadInterference!==undefined&&(s.mechanicsVersion!==2||a.voidLoadAdjustment!==voidAdjustment)||d.voidLoadInterference===undefined&&a.voidLoadAdjustment!==undefined)return false;
  if(receipt?.origin!==SOURCE||receipt.seal!==digest(a)||
   a.origin!==SOURCE||a.kind!=='fold'||
   a.location!=='ruins'||a.anchorId!==Anchor.SITE||
   !integer(a.minute,0,s.world.minutes)||
   !integer(a.minutes,1,12)||a.minutes!==5||
   !integer(a.staminaSpent,2,2)||
   !integer(a.distance,1,12)||
   !integer(a.range,a.distance,12)||
   !integer(a.strainBefore,0,100)||
   a.strainBefore!==strain||
   !integer(a.strainAdded,0,6)||
   a.strainAdded!==require('./congenital-phenotype').foldStrain(require('./congenital-phenotype').playerProfile(s),a.check,a.distance,a.riskAdjustment)||
   a.strainAfter!==Math.min(100,strain+a.strainAdded)||
   a.wounded!==(a.strainAdded>0)||
   !integer(a.dc,15,35)||
   a.dc!==16+Math.ceil(a.distance/4)+a.riskAdjustment+
    Math.floor(a.strainBefore/12)-
     Math.max(a.weaveMitigation||0,a.domainMitigation||0)-(control?.controlDC??0)+(reference?.coordinationDC??0)||
   ![0,1].includes(a.weaveMitigation||0)||
   (a.weaveMitigation===1&&(
    !a.segmentId||!a.weaveReceiptSeal||
    !require('./rift-boundary-weaving').supportProof(
     s,a.weaveReceiptSeal,a.segmentId,a.minute)))||
   (a.weaveMitigation===0&&a.weaveReceiptSeal!==null)||
   ![0,2].includes(a.domainMitigation||0)||
   (a.domainMitigation===2&&(
    !a.segmentId||!a.domainReceiptSeal||
    !require('./rift-boundary-domain').supportProof(
     s,a.domainReceiptSeal,a.segmentId,a.minute)))||
   (a.domainMitigation===0&&a.domainReceiptSeal!==null)||
   ![0,3,6].includes(a.riskAdjustment)||
   !integer(a.sourceInt,1,30)||
   !integer(a.sourceArcana,0,5)||
   a.modifier!==Math.floor((a.sourceInt-10)/2)+2*a.sourceArcana+voidAdjustment||
   !verifyCheck(a)||
   a.success!==a.check.success||
   (a.stepBefore!==step&&!(
    step>=3&&a.stepBefore>step&&
    higherStageEarnedAt(s,a.stepBefore,a.minute)))||
   a.stepAfter!==(a.success?Math.max(3,a.stepBefore):a.stepBefore)||
   !e||a.witnessHash!==digest(e)||e.type!=='story'||
   d?.origin!==WITNESS||d.location!==a.location||
   d.anchorId!==Anchor.SITE||
   !phrase(d.fromObservedPosition)||
   !phrase(d.toObservedPosition)||
   !phrase(d.lineOfEffectMeasurement)||
   !phrase(d.independentObstructionTest)||
   !phrase(d.energyAndPhysicalLimit)||
   !phrase(d.measuredPressureCountertest)||
   d.measuredDistanceMetres!==a.distance||
   d.safeRangeMetres!==a.range||
   (d.segmentId||null)!==(a.segmentId||null)||
   d.lineOfEffectClear!==true||
   d.crossesSealedBoundary!==false||
   d.crossesWorldLocation!==false||
   witnesses.has(a.witnessHash)||
   (prior!==null&&a.from!==prior)||
   a.from!==d.fromObservedPosition||
   a.to!==d.toObservedPosition||
   a.positionAfter!==(a.success?a.to:a.from))
   return false;
  witnesses.add(a.witnessHash);
  if(s.mechanicsVersion===2){masteryRows.push(masteryRow(a,receipt.seal,r.anchorProofHash));masteryEnd=a.minute+a.minutes;}
  if(a.success){prior=a.to;step=Math.max(3,a.stepBefore);}
  else if(prior===null)prior=a.from;
  strain=a.strainAfter;
 }
 const formed=r.attempts.filter(x=>x.source.success)
  .map(x=>({location:x.source.location,description:x.source.to,
   completedMinute:x.source.minute+x.source.minutes,
   sourceSeal:x.seal}));
 if(digest(formed)!==digest(r.formedPositions)||
  r.currentPosition!==prior||
  r.strain!==strain||
  (step>=3)!==!!s.player.rift.foldProof||
  (step>=3&&(
   s.player.rift.step<3||
   s.player.rift.foldProof?.source!==SOURCE||
   s.player.rift.foldProof?.firstSuccessSeal!==r.attempts.find(x=>x.source.success)?.seal)))
  return false;
 return true;
}
function intermediates(s,minute=s.world.minutes){
 if(s.mechanicsVersion!==2)return [];
 if(!verify(s))throw Error('Original Fold Step sources failed intermediate verification');
 const rows=(s.table?.riftFoldSteps?.attempts||[]).filter(x=>x.source.success&&x.source.minute+x.source.minutes<=minute);
 for(const a of rows){
  const q=a.source,b=rows.find(x=>x.source.minute>=q.minute+q.minutes&&x.source.from===q.to&&x.source.to===q.from);
  if(b)return [{name:'Anchored Fold Stabilisation',after:3,sourceSeals:[a.seal,b.seal],completedMinute:b.source.minute+b.source.minutes,
   scope:{anchorSeal:s.table.riftFoldSteps.anchorProofHash,from:q.from,to:q.to}}];
 }
 return [];
}
function status(s){
 const r=s.table?.riftFoldSteps;
 if(r&&!verify(s))
  throw Error('Existing earned Fold Step original spatial measurements cannot be verified');
 let ready=false,reason=null;
 try{
  const a=anchor(s);
  if(s.world?.location!==a.location||s.mechanicsVersion===2&&s.world.planeId&&s.world.planeId!=='mortal')
   throw Error('The original reference is not physically at this local scene');
  ready=!s.battle&&!s.encounter&&
   s.table?.combatants?.player?.status==='ok';
 }catch(e){reason=e.message;}
 return {step:s.player?.rift?.step||0,ready,
  locallyEarned:!!s.player?.rift?.foldProof,
  recordedAttempts:r?.attempts?.length||0,
  lastConfirmedLocalPosition:r?.currentPosition||null,
  strain:r?.strain||0,
  ...(s.mechanicsVersion===2?{scopedMastery:Mastery.foldScopes((r?.attempts||[]).map(x=>masteryRow(x.source,x.seal,r.anchorProofHash)),s.world.minutes),intermediateStages:intermediates(s)}:{}),
  noVaultEntry:true,noRealmTransit:true,
  ...(reason?{reason}:{}),
  note:'A real local Fold Step requires a fresh GM-measured line-of-effect and source-specific original position; no claimed coordinates or safe portal'};
}
function fold(s,p={}){
 if(!only(p,['witnessIndex'])||!integer(p.witnessIndex,0,s.log?.length-1))
  throw Error('A real prior observed individual scene geometry witness index is required');
 const a=anchor(s);
 if(s.world?.location!==a.location||s.battle||s.encounter||s.mechanicsVersion===2&&s.world.planeId&&s.world.planeId!=='mortal'||
  s.table?.combatants?.player?.status!=='ok')
  throw Error('The already earned spatial anchor and real stable scene must support this attempt');
 const cosmology=Cosmos.peek(s)||Cosmos.seed();
 if(!cosmology.boundaries?.riftglass_wardline||
  !Cosmos.validate(cosmology,s))
  throw Error('The original real Riftglass realm boundary is not documented');
 if(!verify(s))throw Error('An earlier original Fold Step or local position has lost source integrity');
 const witness=evidence(s,p.witnessIndex),d=witness.details,
  wHash=digest(witness),risk=worldRisk(s);
 const r=s.table?.riftFoldSteps;
 if(r?.attempts.some(x=>x.source.witnessHash===wHash))
  throw Error('The same local spatial geometry cannot be rerolled for a better Fold Step result');
 if(r?.currentPosition&&r.currentPosition!==d.fromObservedPosition)
  throw Error('The observed local starting position disagrees with the original current physical scene');
 const strain=r?.strain||0;
 if(strain>=30)throw Error('Severe prior spatial disorientation needs physical treatment before further folding');
 const cost=2;
 if(!integer(s.player.stamina,cost,100000)||
  !integer(s.table.combatants.player.stamina,cost,100000))
  throw Error('An actual human Stamina pool must support the measured local displacement');
 const sourceInt=C.int(s.player.attributes.int,'earned Int',1,30),
  sourceArcana=C.int(s.player.skills.arcana.rank,'earned Arcana skill',0,5),
  voidAdjustment=d.voidLoadInterference===undefined?0:require('./void-load-constitution').adjustment(require('./congenital-phenotype').playerProfile(s),witness,s.world.minutes,s.player.capabilityProfile?.grouped?.source?.actorId),
  modifier=Math.floor((sourceInt-10)/2)+2*sourceArcana+voidAdjustment;
 if(d.voidLoadInterference!==undefined&&s.mechanicsVersion!==2)throw Error('Prospective spatial conduit witness requires an isolated candidate');
 const segmentId=d.segmentId||null;
 const weave=segmentId?
  (s.mechanicsVersion===2?require('./rift-boundary-weaving').scopedSupport(s,segmentId,s.world.minutes,5,risk.dcRisk):require('./rift-boundary-weaving').support(s,segmentId)):
  {mitigation:0,sourceSeal:null};
 const domain=segmentId?
  (s.mechanicsVersion===2?require('./rift-boundary-domain').scopedSupport(s,segmentId,s.world.minutes,5,risk.dcRisk):require('./rift-boundary-domain').support(s,segmentId)):
  {mitigation:0,sourceSeal:null};
 // Domain and local weave share the SAME physical frame; never add both.
 const start=s.world.minutes,candidate=s.mechanicsVersion===2,anchorSeal=digest(s.player.rift.anchorProof);
 const woundsBefore=[...s.table.combatants.player.wounds];
 const protocol=candidate&&d.referencePattern!==undefined?2:1;
 const probe={masteryProtocol:protocol,location:s.world.location,minute:start,minutes:5,witness,segmentId,riskAdjustment:risk.dcRisk,
  weaveMitigation:weave.mitigation,domainMitigation:domain.mitigation,weaveReceiptSeal:weave.sourceSeal,domainReceiptSeal:domain.sourceSeal,
  strainBefore:strain,woundsBefore};
 const history=(r?.attempts||[]).map(x=>masteryRow(x.source,x.seal,anchorSeal));
 const control=candidate?masteryFor(history,probe,anchorSeal):undefined,reference=candidate?referenceFor(s,history,probe,anchorSeal):undefined;
 if(reference===false)throw Error('Actual supported measured Fold reference pattern and prior route control required');
 const dc=Local.foldSpec(d.measuredDistanceMetres,strain,risk.dcRisk,sourceInt,sourceArcana,weave.mitigation,domain.mitigation).dc-(control?.controlDC??0)+(reference?.coordinationDC??0);
 const functional=require('./functional-technique-composition').match(s,'rift_fold',{witness,distance:d.measuredDistanceMetres,weaveMitigation:weave.mitigation,weaveReceiptSeal:weave.sourceSeal,domainMitigation:domain.mitigation,domainReceiptSeal:domain.sourceSeal},start);
 const check=C.check(s,{modifier,dc,
  label:'Original measured short Rift Fold Step'});
 const rollEvent=structuredClone(s.log.at(-1)),
  added=require('./congenital-phenotype').foldStrain(require('./congenital-phenotype').playerProfile(s),check,d.measuredDistanceMetres,risk.dcRisk);
 if(added){Combat.harm(s,Combat.get(s,'player'),2);U.sync(s,{source:'wounds'});}
 s.player.stamina-=cost;s.table.combatants.player.stamina=s.player.stamina;
 const prev=s.player.rift.step;
 if(check.success&&prev===2){
  s.player.rift.step=3;
 }
 const src={origin:SOURCE,kind:'fold',anchorId:Anchor.SITE,
  location:s.world.location,minute:start,minutes:5,
  distance:d.measuredDistanceMetres,range:d.safeRangeMetres,
  from:d.fromObservedPosition,to:d.toObservedPosition,
  positionAfter:check.success?d.toObservedPosition:d.fromObservedPosition,
  staminaSpent:cost,dc,riskAdjustment:risk.dcRisk,
  riskSourceHash:risk.identity,segmentId,
  weaveMitigation:weave.mitigation,weaveReceiptSeal:weave.sourceSeal,...(candidate?{weaveEnvelopeProtocol:1,domainEnvelopeProtocol:1}:{}),
  domainMitigation:domain.mitigation,domainReceiptSeal:domain.sourceSeal,
  sourceInt,sourceArcana,modifier,...(d.voidLoadInterference!==undefined?{voidLoadAdjustment:voidAdjustment}:{}),
  stepBefore:prev,stepAfter:s.player.rift.step,
  strainBefore:strain,strainAdded:added,
  strainAfter:Math.min(100,strain+added),wounded:added>0,
  witness,witnessHash:wHash,...(functional?{personalFunctionalComposition:functional}:{}),check:structuredClone(check),
  rollEvent,rollEventHash:digest(rollEvent),
  roll:check.roll,success:check.success,...(candidate?{masteryProtocol:protocol,masteryControl:control,...(protocol===2?{referenceResolution:reference}:{}),woundsBefore,woundsAfter:[...s.table.combatants.player.wounds]}:{})};
 const receipt={origin:SOURCE,source:src,seal:digest(src)};
 const ledger=r||{source:SOURCE,anchorProofHash:digest(s.player.rift.anchorProof),
  attempts:[],formedPositions:[],currentPosition:null,strain:0};
 ledger.attempts.push(receipt);
 ledger.currentPosition=src.positionAfter;ledger.strain=src.strainAfter;
 if(check.success){
  ledger.formedPositions.push({location:s.world.location,
   description:src.to,completedMinute:start+5,sourceSeal:receipt.seal});
  if(prev===2)s.player.rift.foldProof={source:SOURCE,
   firstSuccessSeal:receipt.seal,earnedMinute:start+5,
   noLongRangeTransit:true};
 }
 s.table.riftFoldSteps=ledger;
 E.advance(s,5);W.finalizeTime(s,start);U.sync(s,{source:'legacy'});
 if(!verify(s))throw Error('A source-backed genuine Fold Step has inconsistent original physical position or roll');
 return {attempted:true,success:check.success,check,meters:d.measuredDistanceMetres,
  from:src.from,observedPosition:src.positionAfter,
  step:s.player.rift.step,staminaSpent:cost,elapsedMinutes:5,
  backlash:added>0?'real spatial shear wound':null,
  localBoundarySupport:Math.max(weave.mitigation,domain.mitigation),
  actuallyEarnedDomainSupport:domain.mitigation,...(functional?{personalFunctionalComposition:functional}:{}),
  noVaultAccess:true,noRealmTransit:true,noInventedDestination:true};
}
module.exports={intermediates,SOURCE,WITNESS,status,fold:(s,p)=>s.mechanicsVersion===2?C.atomic(s,t=>fold(t,p)):fold(s,p),verify,evidence};
