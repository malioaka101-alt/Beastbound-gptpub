'use strict';
// D08 staged IX Hollow-Crown: pure accounting for bounded direct use of a
// supported local Mana network. Not yet an installed world stock, personal
// reserve, formation, spell, or live action. Enclosing owners must supply
// verified phenotype, actual earned coupling and one shared source ledger.
const Crypto=require('node:crypto'),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const WITNESS='gm-witnessed-hollow-crown-local-mana-window-v1',
 WINDOW='candidate-hollow-crown-local-network-window-v1',DEBIT='candidate-hollow-crown-direct-delivery-v1';
const MAX=1000000000;
function eligible(p){
 return p?.source?.calibrationVersion===9&&hex(p.seal)&&Array.isArray(p.loci)&&
 eq(p.loci.filter(x=>x.expression==='expressed').map(x=>x.templateId),['hollow-crown-core']);
}
// Provisional detached storage calibration against the ordinary earned
// owner's capacity, never a formation, refill or automatic mutation.
function detachedCapacity(p,ordinary){
 if(!eligible(p)||!int(ordinary,0,MAX))throw Error('Exact supported Hollow-Crown anatomy and ordinary capacity required');
 return ordinary===0?0:Math.max(1,Math.floor(ordinary/4));
}
// Reuse the genuine existing topology/site proof. Mere presence of nodes
// does NOT imply an amount of Mana. A bounded observation supplies a
// finite available budget and interface delivery; no inferred regeneration.
function window(s,w){
 const d=w?.details,minute=s?.world?.minutes,E=require('../engine');
 if(s?.mechanicsVersion!==2||!int(minute,0,Number.MAX_SAFE_INTEGER)||w?.type!=='story'||
  w.day!==E.day(s)||w.time!==E.clock(s)||!prose(w.text)||
  d?.origin!==WITNESS||d.location!==s.world.location||
  !int(d.availableAmbientMana,0,MAX)||!int(d.interfaceDeliveryLimit,0,MAX)||
  !int(d.validThroughMinute,minute,minute+60)||d.noInferredReplenishment!==true||
  !prose(d.actualAvailableEnergyObservation)||!prose(d.actualInterfaceDeliveryObservation)||
  !s.log?.some(e=>eq(e,w)))throw Error('Current witnessed finite local Mana availability required');
 const network=require('./arcane-higher-circles').networkProof(s,d,minute,d.location),
  source={origin:WINDOW,network,startMinute:minute,validThroughMinute:d.validThroughMinute,
   availableAmbientMana:d.availableAmbientMana,interfaceDeliveryLimit:d.interfaceDeliveryLimit,
   witnessHash:hash(w),noInferredReplenishment:true};
 return {source,seal:hash(source)};
}
function verifyWindow(w){
 const q=w?.source;
 if(!q||w.seal!==hash(q)||q.origin!==WINDOW||!hex(q.witnessHash)||
  !int(q.startMinute,0,Number.MAX_SAFE_INTEGER)||!int(q.validThroughMinute,q.startMinute,q.startMinute+60)||
  !int(q.availableAmbientMana,0,MAX)||!int(q.interfaceDeliveryLimit,0,MAX)||q.noInferredReplenishment!==true||
  typeof q.network?.networkId!=='string'||typeof q.network?.site!=='string')
  throw Error('Original bounded ambient source window required');
 return q;
}
// Only direct committed expenditure. Ambient supply never enters a
// detachable reserve and cannot pay more than measured local delivery,
// the actor's demonstrated coupling or the actual cost. Supply replay
// requires a shared chronological prefix, not a private stock per actor.
function terms(w,before,x){
 const q=verifyWindow(w);
 if(!x||!int(x.minute,q.startMinute,q.validThroughMinute)||x.site!==q.network.site||
  typeof x.actorId!=='string'||!x.actorId||!hex(x.phenotypeSeal)||!hex(x.couplingSeal)||
  !hex(x.actionSeal)||!int(x.cost,1,MAX)||!int(x.couplingLimit,0,MAX)||
  !int(x.detachedCapacity,0,MAX)||!int(x.detachedBefore,0,x.detachedCapacity)||
  !int(before,0,q.availableAmbientMana)||typeof x.connected!=='boolean')return null;
 const ambient=x.connected?Math.min(x.cost,before,q.interfaceDeliveryLimit,x.couplingLimit):0,
  detached=x.cost-ambient;
 if(detached>x.detachedBefore)return null;
 return {origin:DEBIT,windowSeal:w.seal,...x,ambientBefore:before,ambientSpent:ambient,
  ambientAfter:before-ambient,detachedSpent:detached,detachedAfter:x.detachedBefore-detached,
  noAmbientStorage:true,noInferredReplenishment:true};
}
function replay(w,rows){
 const q=verifyWindow(w);
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Bounded shared ambient ledger required');
 let remaining=q.availableAmbientMana,last=q.startMinute;const used=new Set(),actors=new Map();
 for(const row of rows){
  const s=row?.source;
  if(!s||row.seal!==hash(s)||s.origin!==DEBIT||s.windowSeal!==w.seal||s.minute<last||used.has(s.actionSeal))
   throw Error('Original ambient expenditure chronology or duplicate differs');
  const {minute,site,actorId,phenotypeSeal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity,detachedBefore,connected}=s,
   expected=terms(w,remaining,{minute,site,actorId,phenotypeSeal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity,detachedBefore,connected});
  if(!expected||!eq(expected,s))throw Error('Original direct Mana conservation differs');
  // This local window admits no personal refill or capacity change.
  // Other owners must close/reconcile the window before changing them.
  const prior=actors.get(actorId);
  if(prior&&(prior.detachedAfter!==detachedBefore||prior.detachedCapacity!==detachedCapacity||prior.phenotypeSeal!==phenotypeSeal))
   throw Error('Original detached Mana continuity differs');
  actors.set(actorId,s);remaining=s.ambientAfter;last=s.minute;used.add(s.actionSeal);
 }
 return {remaining,last,used,actors};
}
function plan(p,w,rows,input){
 if(!eligible(p)||p.source.actorId!==input?.actorId)return null;
 const keys=['minute','site','actorId','couplingSeal','actionSeal','cost','couplingLimit','ordinaryCapacity','detachedBefore','connected'];
 if(!input||!eq(Object.keys(input).sort(),[...keys].sort()))return null;
 const prior=replay(w,rows);
 if(input.minute<prior.last||prior.used.has(input.actionSeal))return null;
 const detached=detachedCapacity(p,input.ordinaryCapacity),old=prior.actors.get(input.actorId);
 if(old&&(old.detachedAfter!==input.detachedBefore||old.detachedCapacity!==detached||old.phenotypeSeal!==p.seal))return null;
 const {minute,site,actorId,couplingSeal,actionSeal,cost,couplingLimit,detachedBefore,connected}=input;
 const source=terms(w,prior.remaining,{minute,site,actorId,phenotypeSeal:p.seal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity:detached,detachedBefore,connected});
 return source?{source,seal:hash(source)}:null;
}
// Early and later player detached capacity uses the same original profile.
 // Original ordinary reserve starts at 24 and only grows when the original
 // structural descriptor exceeds it. Capacity is not spendable current Mana.
function formedCapacity(p,circles){
 if(!int(circles,0,3))throw Error('Later Hollow-Crown reserve integration required');
 const ordinary=Math.max(24,require('./build').arcaneProfile(circles).mana);
 return detachedCapacity(p,ordinary);
}
// Original pre-ignition allowance remains 24; the actual rite establishes
// reduced detached containment. Environmental coupling is separate.
const FORM='gm-witnessed-hollow-crown-formation-v1';
function playerAnatomy(s){
 if(s?.mechanicsVersion!==2||s.campaign?.constitutionCatalogueVersion!==9)return null;
 const p=require('./character').candidatePhenotype(s);
 if(!p.loci.some(x=>x.templateId==='hollow-crown-core'&&x.expression==='expressed'))return null;
 if(!eligible(p))throw Error('Mixed Hollow-Crown anatomy requires reconciliation');
 return p;
}
function formationWitness(s,target,index){
 const p=playerAnatomy(s);
 if(!p){if(index!==undefined)throw Error('No expressed Hollow-Crown anatomy');return null;}
 const w=s.log[index],d=w?.details,E=require('../engine');
 if(!int(index,0,s.log.length-1)||!['core','circle1'].includes(target)||w?.type!=='story'||!prose(w.text)||
  w.day!==E.day(s)||w.time!==E.clock(s)||d?.origin!==FORM||d.actorId!==p.source.actorId||d.location!==s.world.location||d.target!==target||
  !prose(d.actualExternalConcentricGeometry)||!prose(d.actualDetachedRetention)||!prose(d.actualSafeReleaseObservation)||
  d.noAmbientEnergyDraw!==true||d.noAutomaticCoupling!==true)
  throw Error('Actual Hollow-Crown formation and safe release witness required');
 return {phenotypeSeal:p.seal,witness:structuredClone(w),witnessHash:hash(w)};
}
function formationReceipt(s,target,proof,before,maximum){
 const p=playerAnatomy(s),ordinary=24;
 if(!p||proof?.phenotypeSeal!==p.seal||!int(before,0,maximum)||maximum!==(target==='core'?ordinary:detachedCapacity(p,ordinary)))
  throw Error('Original Hollow-Crown detached formation reserve required');
 const cap=detachedCapacity(p,ordinary);
 return {...proof,ordinaryCapacity:ordinary,manaBefore:before,maxBefore:maximum,manaAfter:Math.min(before,cap),maxAfter:cap,
  dispersedMana:Math.max(0,before-cap),noAmbientCredit:true,noAutomaticCoupling:true};
}
function verifyFormation(s,rows){
 const p=playerAnatomy(s),a=s.player.arcane,b=s.player;
 if(!p){if(rows.some(r=>r.source.hollowCrownFormation!==undefined))throw Error('Unexpected Hollow-Crown receipt');return null;}
 if(a.circles>3)throw Error('Later Hollow-Crown reserve integration required');
 for(const row of rows){
  const x=row.source,q=x.hollowCrownFormation,w=q?.witness;
  if(!q||!w)throw Error('Original Hollow-Crown formation receipt required');
  const view={...s,world:{...s.world,minutes:x.started,location:w.details?.location},log:[w]};
  const proof=formationWitness(view,x.target,0),expected=formationReceipt(view,x.target,proof,q.manaBefore,q.maxBefore);
  if(!eq(expected,q))throw Error('Original Hollow-Crown formation reserve proof differs');
 }
 const cap=rows.length?formedCapacity(p,a.circles):24;
 if(b.maxMana!==cap||!int(b.mana,0,cap))throw Error('Original Hollow-Crown detached reserve differs');
 return {phenotypeSeal:p.seal,detachedCapacity:cap,formed:rows.length>0,noAutomaticCoupling:true};
}
// Integrate the existing Arcane control action, not a separate coupling
// practice ladder. A paid successful personally powered control exercise
// demonstrates a particular interface and load; the next compatible
// exercise may spend that finite network directly. Nothing is stored.
function controlFunding(s,root,scope,w,history,cost,minute,before,recorded=null){
 const d=w?.details?.hollowCrown,phenotype=playerAnatomy(s);
 if(d===undefined){if(recorded!==null)throw Error('Unexpected Hollow-Crown control funding');return null;}
 if(!phenotype||!root.hollowCrown?.formed||!d||!['calibrate','draw'].includes(d.mode)||
  !hex(d.windowSeal)||!prose(d.actualInterfaceResponse)||!prose(d.actualSafeWithdrawal)||
  d.noAmbientStorage!==true||!int(cost,1,MAX))
  throw Error('Actual compatible Hollow-Crown control interface required');
 const Stock=require('../world/hollow-crown-ambient-supply'),archive=Stock.read(s),v=archive.windows.get(d.windowSeal),q=v?.window.source;
 if(!q||q.network.site!==w.details.location||minute<q.startMinute||minute+15>q.validThroughMinute)
  throw Error('Current Hollow-Crown ambient window must cover the control exercise');
 // The real historical earned architecture determines detached capacity.
 const circles=root.earnedMatrix?.completedMinute<=minute?3:root.earnedSecond?.completedMinute<=minute?2:
  s.table.powerPhysiology.arcane.candidateRites.some(r=>r.source.target==='circle1'&&r.source.started+180<=minute)?1:0;
 const ordinary=Math.max(24,require('./build').arcaneProfile(circles).mana),cap=detachedCapacity(phenotype,ordinary);
 if(!int(before,0,cap))throw Error('Original Hollow-Crown detached control reserve differs');
 const actionSeal=hash({owner:'arcane-structural-control',actorId:phenotype.source.actorId,minute,witnessHash:hash(w),formationSeal:scope.formationSeal});
 if(d.mode==='calibrate'){
  if(!int(d.measuredCouplingLimit,1,Math.min(cost,q.interfaceDeliveryLimit))||!prose(d.actualLoadCountertest)||before<cost)
   throw Error('Personally funded Hollow-Crown coupling calibration and measured safe limit required');
  return {mode:'calibrate',windowSeal:d.windowSeal,networkId:q.network.networkId,phenotypeSeal:phenotype.seal,
   couplingLimit:d.measuredCouplingLimit,actionSeal,noAmbientCredit:true};
 }
 if(d.measuredCouplingLimit!==undefined)throw Error('Hollow-Crown draw cannot set its own coupling limit');
 return drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,compatible:a=>eq(a,scope)});
}
// All paid applications share this funding law; the actual owner
// supplies the verified architecture, duration, action identity and cost.
function drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,compatible}){
 const q=v.window.source,Stock=require('../world/hollow-crown-ambient-supply');
 const prior=history.findLast(row=>row.source.hollowCrownFunding?.mode==='calibrate'&&
  row.source.hollowCrownFunding.networkId===q.network.networkId&&compatible(row.source.scope));
 if(!prior?.source.check.success||prior.source.completedMinute>minute||prior.source.hollowCrownFunding.phenotypeSeal!==phenotype.seal)
  throw Error('Successful earlier Hollow-Crown coupling control at this interface required');
 const couplingLimit=prior.source.hollowCrownFunding.couplingLimit;
 // Replay the chronological shared prefix; runtime may only append to
 // the active window. No private or parallel environmental reserve.
 let prefix=v.debits;
 if(recorded!==null){
  const i=v.debits.findIndex(x=>x.source.actionSeal===actionSeal);
  if(i<0)throw Error('Original Hollow-Crown ambient delivery missing');
  prefix=v.debits.slice(0,i);
 }else if(Stock.current(s)?.window.seal!==v.window.seal)throw Error('Active Hollow-Crown ambient window required');
 const debit=plan(phenotype,v.window,prefix,{minute,site:q.network.site,actorId:phenotype.source.actorId,
  couplingSeal:prior.seal,actionSeal,cost,couplingLimit,ordinaryCapacity:ordinary,detachedBefore:before,connected:true});
 if(!debit)throw Error('Insufficient or unreconciled actual Hollow-Crown Mana');
 if(recorded!==null&&!eq(v.debits[prefix.length],debit))throw Error('Original Hollow-Crown ambient delivery differs');
 return {mode:'draw',calibrationSeal:prior.seal,windowSeal:v.window.seal,debit};
}
// A local formula demonstration uses the same actual First-Circle
// interface as its original architecture. No named spell cost overrides.
function applicationFunding(s,{root,formationSeal,w,history,cost,minute,before,duration,owner,identity,recorded=null}){
 const d=w?.details?.hollowCrown;
 if(d===undefined){if(recorded!==null)throw Error('Unexpected Hollow-Crown application funding');return null;}
 const phenotype=playerAnatomy(s);
 if(!phenotype||!root.hollowCrown?.formed||!d||d.mode!=='draw'||!hex(d.windowSeal)||
  d.measuredCouplingLimit!==undefined||!prose(d.actualInterfaceResponse)||!prose(d.actualSafeWithdrawal)||
  d.noAmbientStorage!==true||!int(cost,1,MAX)||!int(duration,1,60))
  throw Error('Actual compatible Hollow-Crown application interface required');
 const v=require('../world/hollow-crown-ambient-supply').read(s).windows.get(d.windowSeal),q=v?.window.source;
 if(!q||q.network.site!==w.details.location||minute<q.startMinute||minute+duration>q.validThroughMinute)
  throw Error('Current Hollow-Crown ambient window must cover the application');
 const circles=root.earnedMatrix?.completedMinute<=minute?3:root.earnedSecond?.completedMinute<=minute?2:
  s.table.powerPhysiology.arcane.candidateRites.some(r=>r.source.target==='circle1'&&r.source.started+180<=minute)?1:0;
 const ordinary=Math.max(24,require('./build').arcaneProfile(circles).mana);
 if(circles<1||!int(before,0,detachedCapacity(phenotype,ordinary)))
  throw Error('Original Hollow-Crown detached application reserve differs');
 const actionSeal=hash({owner,identity,actorId:phenotype.source.actorId,minute,witnessHash:hash(w),formationSeal});
 return drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,
  compatible:a=>a.application==='first'&&a.formationSeal===formationSeal});
}
function commitFunding(s,funding){
 if(funding?.mode==='draw')require('../world/hollow-crown-ambient-supply').commitPrepared(s,{
  windowSeal:funding.windowSeal,debit:funding.debit,expectedRemaining:funding.debit.source.ambientBefore});
}
function verifyControlDeliveries(s,history,root){
 const phenotype=playerAnatomy(s);if(!phenotype)return;
 const attempts=s.table?.selfTaughtBasic?.candidateAttempts??[];
 if(!Array.isArray(attempts))throw Error('Original Hollow-Crown application history required');
 const funded=attempts.filter(r=>r.source?.hollowCrownFunding!==undefined||r.source?.witness?.details?.hollowCrown!==undefined);
 // Reuse the actual technique replay, supplied an already verified
 // permanent root and control history to avoid recursive replay.
 for(const id of new Set(funded.map(r=>r.source.techniqueId))){
  if(!['arcane_spark','arcane_ward'].includes(id))throw Error('Unknown original Hollow-Crown application owner');
  require('./self-taught-basic-techniques').directLearned(s,id,{root,history});
 }
 const designed=[];
 for(const [id,d] of Object.entries(s.table?.creationDesigns?.records??{})){
  const attempts=d?.personalDevelopment?.attempts;
  if(!Array.isArray(attempts))continue;
  const rows=attempts.filter(r=>r.source?.hollowCrownFunding!==undefined||r.source?.witness?.details?.hollowCrown!==undefined);
  if(!rows.length)continue;
  require('./creation-design').verifyFundedVariant(s,id,{root,history});
  designed.push(...rows);
 }
 const actual=require('../world/hollow-crown-ambient-supply').read(s),linked=new Set();
 for(const r of [...history,...funded,...designed]){
  const funding=r.source.hollowCrownFunding;if(funding?.mode!=='draw')continue;
  const action=funding.debit.source.actionSeal;
  if(linked.has(action))throw Error('Duplicate original Hollow-Crown application ownership');
  linked.add(action);
 }
 for(const v of actual.windows.values())for(const row of v.debits)
  if(row.source.actorId===phenotype.source.actorId&&!linked.delete(row.source.actionSeal))
   throw Error('Original Hollow-Crown ambient delivery has no actual control action or application');
 if(linked.size)throw Error('Original Hollow-Crown control or application delivery missing');
}
module.exports=Object.freeze({WITNESS,WINDOW,DEBIT,FORM,eligible,detachedCapacity,window,plan,replay,playerAnatomy,formationWitness,formationReceipt,verifyFormation,formedCapacity,controlFunding,applicationFunding,commitFunding,verifyControlDeliveries});
