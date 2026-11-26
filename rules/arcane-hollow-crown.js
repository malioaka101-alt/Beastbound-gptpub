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
 return p?.source?.calibrationVersion>=9&&hex(p.seal)&&Array.isArray(p.loci)&&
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
  !hex(x.actionSeal)||!int(x.cost,0,MAX)||!int(x.couplingLimit,0,MAX)||
  !int(x.detachedCapacity,0,MAX)||!int(x.detachedBefore,0,x.detachedCapacity)||
  !int(before,0,q.availableAmbientMana)||typeof x.connected!=='boolean')return null;
 const ambient=x.connected?Math.min(x.cost,before,q.interfaceDeliveryLimit,x.couplingLimit):0,
  detached=x.cost-ambient;
 if(detached>x.detachedBefore)return null;
 return {origin:DEBIT,windowSeal:w.seal,...x,ambientBefore:before,ambientSpent:ambient,
  ambientAfter:before-ambient,detachedSpent:detached,detachedAfter:x.detachedBefore-detached,
  noAmbientStorage:true,noInferredReplenishment:true};
}
// A same-window personal reduction is not an environmental debit.
// The original character action journal can prove
// intervening ordinary expenditures. The stock owner checks conservation;
// the enclosing character owner reconstructs these exact source references.
function detachedContinuity(prior,x){
 const bridge=x.detachedBridge;
 if(!prior)return bridge===undefined;
 if(prior.detachedCapacity!==x.detachedCapacity||prior.phenotypeSeal!==x.phenotypeSeal)return false;
 if(bridge===undefined)return prior.detachedAfter===x.detachedBefore;
 if(!/^(?:emergent:person_[0-9]+|player:.+)$/.test(x.actorId)||!Array.isArray(bridge)||!bridge.length||bridge.length>32)return false;
 let before=prior.detachedAfter;const seen=new Set();
 for(const row of bridge){
  if(!row||!eq(Object.keys(row),['sourceSeal','before','after'])||!hex(row.sourceSeal)||seen.has(row.sourceSeal)||
   row.before!==before||!int(row.after,0,before))return false;
  seen.add(row.sourceSeal);before=row.after;
 }
 return before===x.detachedBefore&&before<prior.detachedAfter;
}
function replay(w,rows){
 const q=verifyWindow(w);
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Bounded shared ambient ledger required');
 let remaining=q.availableAmbientMana,last=q.startMinute;const used=new Set(),actors=new Map();
 for(const row of rows){
  const s=row?.source;
  if(!s||row.seal!==hash(s)||s.origin!==DEBIT||s.windowSeal!==w.seal||s.minute<last||used.has(s.actionSeal))
   throw Error('Original ambient expenditure chronology or duplicate differs');
  const {minute,site,actorId,phenotypeSeal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity,detachedBefore,connected,detachedBridge}=s,
   expected=terms(w,remaining,{minute,site,actorId,phenotypeSeal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity,detachedBefore,connected,...(detachedBridge===undefined?{}:{detachedBridge})});
  if(!expected||!eq(expected,s))throw Error('Original direct Mana conservation differs');
  // Never infer a refill or capacity change from the local stock.
  const prior=actors.get(actorId);
  if(!detachedContinuity(prior,s))
   throw Error('Original detached Mana continuity differs');
  actors.set(actorId,s);remaining=s.ambientAfter;last=s.minute;used.add(s.actionSeal);
 }
 return {remaining,last,used,actors};
}
function plan(p,w,rows,input){
 if(!eligible(p)||p.source.actorId!==input?.actorId)return null;
 const keys=['minute','site','actorId','couplingSeal','actionSeal','cost','couplingLimit','ordinaryCapacity','detachedBefore','connected'];
 if(!input||!eq(Object.keys(input).sort(),[...keys,...(input.detachedBridge===undefined?[]:['detachedBridge'])].sort()))return null;
 const prior=replay(w,rows);
 if(input.minute<prior.last||prior.used.has(input.actionSeal))return null;
 const detached=detachedCapacity(p,input.ordinaryCapacity),old=prior.actors.get(input.actorId);
 if(!detachedContinuity(old,{...input,detachedCapacity:detached,phenotypeSeal:p.seal}))return null;
 const {minute,site,actorId,couplingSeal,actionSeal,cost,couplingLimit,detachedBefore,connected,detachedBridge}=input;
 const source=terms(w,prior.remaining,{minute,site,actorId,phenotypeSeal:p.seal,couplingSeal,actionSeal,cost,couplingLimit,detachedCapacity:detached,detachedBefore,connected,...(detachedBridge===undefined?{}:{detachedBridge})});
 return source?{source,seal:hash(source)}:null;
}
// Early and later player detached capacity uses the same original profile.
 // Original ordinary reserve starts at 24 and only grows when the original
 // structural descriptor exceeds it. Capacity is not spendable current Mana.
function formedCapacity(p,circles){
 if(!int(circles,0,9))throw Error('Original Hollow-Crown Circle required');
 const ordinary=Math.max(24,require('./build').arcaneProfile(circles).mana);
 return detachedCapacity(p,ordinary);
}
// Original pre-ignition allowance remains 24; the actual rite establishes
// reduced detached containment. Environmental coupling is separate.
const FORM='gm-witnessed-hollow-crown-formation-v1';
function playerAnatomy(s){
 if(s?.mechanicsVersion!==2||!(s.campaign?.constitutionCatalogueVersion>=9))return null;
 const p=require('./character').candidatePhenotype(s);
 if(!p.loci.some(x=>x.templateId==='hollow-crown-core'&&x.expression==='expressed'))return null;
 if(!eligible(p))throw Error('Mixed Hollow-Crown anatomy requires reconciliation');
 return p;
}
// Independent people retain their own original ordinary structured
// reserve baseline, not the player's pre-ignition allowance. Foundation
// proof and the actual independent rite are still the authorities.
function npcAnatomy(s,p){
 if(s?.mechanicsVersion!==2||!(p?.birthSource?.constitutionCatalogueVersion>=9))return null;
 const w=require('../world/simulation').peek(s);
 if(!require('../world/person-mechanical-foundations').verify(w,p))throw Error('Original independent Hollow-Crown biological foundation required');
 const phenotype=p.mechanicalFoundation.congenitalPhenotype;
 if(!phenotype.loci.some(x=>x.templateId==='hollow-crown-core'&&x.expression==='expressed'))return null;
 if(!eligible(phenotype))throw Error('Mixed independent Hollow-Crown anatomy requires reconciliation');
 return phenotype;
}
function npcCapacity(s,p,stage){
 const ordinary=require('./build').arcaneProfile(stage).mana,phenotype=npcAnatomy(s,p);
 return phenotype?detachedCapacity(phenotype,ordinary):ordinary;
}
function npcFormation(s,p,stage){
 const phenotype=npcAnatomy(s,p);if(!phenotype)return undefined;
 const ordinaryCapacity=require('./build').arcaneProfile(stage).mana;
 return {phenotypeSeal:phenotype.seal,ordinaryCapacity,detachedCapacity:detachedCapacity(phenotype,ordinaryCapacity),
  geometry:'external-concentric-mana-containment',noAmbientCredit:true,noAutomaticCoupling:true};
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
// Determine the original earned architecture at an application minute,
// not the present-day Circle or a fictional environmental reserve.
function playerCirclesAt(s,root,minute){
 const keys=['earnedSecond','earnedMatrix','earnedFourth','earnedFifth','earnedSixth','earnedSeventh','earnedEighth','earnedNinth'];
 for(let i=keys.length-1;i>=0;i--)if(root[keys[i]]?.completedMinute<=minute)return i+2;
 return s.table.powerPhysiology.arcane.candidateRites.some(r=>r.source.target==='circle1'&&r.source.started+180<=minute)?1:0;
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
 const circles=playerCirclesAt(s,root,minute);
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
 return drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,compatible:a=>eq(a,scope),player:{minute}});
}
// All paid applications share this funding law; the actual owner
// supplies the verified architecture, duration, action identity and cost.
// Bind a preflight to the existing stock ledger, including refusal.
// No new stock operation is recorded just for an offered action.
function stockCursor(s){
 const list=s.table?.[require('../world/hollow-crown-ambient-supply').KEY]??[];
 return {count:list.length,previous:list.at(-1)?.seal??null};
}
function stockPrefix(s,cursor,minute){
 const Stock=require('../world/hollow-crown-ambient-supply'),list=s.table?.[Stock.KEY]??[];
 if(!cursor||!int(cursor.count,1,list.length)||cursor.previous!==list[cursor.count-1]?.seal||
  list[cursor.count-1].source.minute>minute||
  (list[cursor.count]&&list[cursor.count].source.minute<minute))
  throw Error('Original shared ambient preflight chronology differs');
 const view={...s,table:{...s.table,[Stock.KEY]:list.slice(0,cursor.count)}};
 Stock.read(view);return view;
}
function drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,compatible,preview=false,pending=[],npc=null,currentSource=null,player=null}){
 const q=v.window.source,Stock=require('../world/hollow-crown-ambient-supply');
 const prior=history.findLast(row=>row.source.hollowCrownFunding?.mode==='calibrate'&&
  row.source.hollowCrownFunding.networkId===q.network.networkId&&row.source.completedMinute<=minute&&compatible(row.source.scope));
 if(!prior?.source.check.success||prior.source.completedMinute>minute||prior.source.hollowCrownFunding.phenotypeSeal!==phenotype.seal)
  throw Error('Successful earlier Hollow-Crown coupling control at this interface required');
 const couplingLimit=prior.source.hollowCrownFunding.couplingLimit;
 // Replay the chronological shared prefix; runtime may only append to
 // the active window. No private or parallel environmental reserve.
 let prefix=[...v.debits,...pending.filter(r=>r.source.windowSeal===v.window.seal)];
 if(recorded!==null){
  const i=v.debits.findIndex(x=>x.source.actionSeal===actionSeal);
  if(i<0)throw Error('Original Hollow-Crown ambient delivery missing');
  prefix=v.debits.slice(0,i);
 }else if(Stock.current(s)?.window.seal!==v.window.seal)throw Error('Active Hollow-Crown ambient window required');
 const old=prefix.findLast(r=>r.source.actorId===phenotype.source.actorId)?.source;
 const bridge=old&&old.detachedAfter!==before?(npc?npcDetachedBridge(npc,old,{minute,actionSeal,before,currentSource}):player?playerDetachedBridge(s,phenotype,old,{...player,actionSeal,before}):undefined):undefined;
 const debit=plan(phenotype,v.window,prefix,{minute,site:q.network.site,actorId:phenotype.source.actorId,
  couplingSeal:prior.seal,actionSeal,cost,couplingLimit,ordinaryCapacity:ordinary,detachedBefore:before,connected:true,...(bridge===undefined?{}:{detachedBridge:bridge})});
 if(!debit)throw Error('Insufficient or unreconciled actual Hollow-Crown Mana');
 if(recorded!==null&&!preview&&!eq(v.debits[prefix.length],debit))throw Error('Original Hollow-Crown ambient delivery differs');
 return {mode:'draw',calibrationSeal:prior.seal,windowSeal:v.window.seal,debit};
}
// A local formula demonstration uses the same actual First-Circle
// interface as its original architecture. No named spell cost overrides.
function applicationFunding(s,{root,formationSeal,w,history,cost,minute,before,duration,owner,identity,recorded=null,preview=false,field=null}){
 const d=w?.details?.hollowCrown;
 if(d===undefined){if(recorded!==null)throw Error('Unexpected Hollow-Crown application funding');return null;}
 const phenotype=playerAnatomy(s);
 if(!phenotype||!root.hollowCrown?.formed||!d||d.mode!=='draw'||!hex(d.windowSeal)||
  d.measuredCouplingLimit!==undefined||!prose(d.actualInterfaceResponse)||!prose(d.actualSafeWithdrawal)||
  d.noAmbientStorage!==true||!int(cost,owner==='candidate-tactical-mundane-action-v2'?0:1,MAX)||!int(duration,1,60))
  throw Error('Actual compatible Hollow-Crown application interface required');
 const v=require('../world/hollow-crown-ambient-supply').read(s).windows.get(d.windowSeal),q=v?.window.source;
 if(!q||q.network.site!==w.details.location||minute<q.startMinute||minute+duration>q.validThroughMinute)
  throw Error('Current Hollow-Crown ambient window must cover the application');
 const circles=playerCirclesAt(s,root,minute);
 const ordinary=Math.max(24,require('./build').arcaneProfile(circles).mana);
 if(circles<1||!int(before,0,detachedCapacity(phenotype,ordinary)))
  throw Error('Original Hollow-Crown detached application reserve differs');
 const actionSeal=hash({owner,identity,actorId:phenotype.source.actorId,minute,witnessHash:hash(w),formationSeal});
 return drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,recorded,
  compatible:a=>a.application==='first'&&a.formationSeal===formationSeal,preview,player:{minute,field,index:identity?.index}});
}
// The ordinary player owners already record exact before/after and elapsed
// values. Reuse them to bridge a real detached expenditure between draws.
// No refill is inferred; an unowned balance change remains unsupported.
// Combat has its own fractional order, so only bridge within that original
// encounter here. Different encounter boundaries require their clock owner.
function playerOrdinaryRows(s,phenotype){
 const actor=phenotype.source.actorId,rows=[];
 function add(r,start,end,before,after,cost){
  const q=r?.source;
  if(Number.isSafeInteger(end)&&end>s.world.minutes)return;
  if(!q||q.actorId!==actor||r.seal!==hash(q)||!int(start,0,s.world.minutes)||
   !int(end,start+1,s.world.minutes)||!int(cost,0,MAX)||!int(before,cost,MAX)||after!==before-cost)
   throw Error('Original player detached Mana source differs');
  rows.push({seal:r.seal,start,end,before,after,funding:q.hollowCrownFunding});
 }
 for(const r of s.table?.arcaneArchitecture?.candidateStructuralControl??[]){
  const q=r.source;add(r,q.started,q.completedMinute,q.manaBefore,q.manaAfter,q.hollowCrownFunding?.debit?.source.detachedSpent??q.plan.manaSpent);
 }
 for(const r of s.table?.selfTaughtBasic?.candidateAttempts??[]){
  const q=r.source;add(r,q.startedMinute,q.finishedMinute,q.manaBefore,q.manaAfter,q.hollowCrownFunding?.debit?.source.detachedSpent??q.manaSpent);
 }
 for(const d of Object.values(s.table?.creationDesigns?.records??{})){
  if(d.proposal?.system!=='arcane')continue;
  for(const r of d.personalDevelopment?.attempts??[]){
   const q=r.source;if(q.law?.resource!=='mana')continue;
   add(r,q.startedMinute,q.finishedMinute,q.energyBefore,q.energyAfter,q.hollowCrownFunding?.debit?.source.detachedSpent??q.law.energy);
  }
 }
 return rows;
}
function playerDetachedBridge(s,phenotype,old,{minute,actionSeal,before,field,index}){
 let balance=old.detachedAfter,bridge=[];
 if(before>=balance||old.actorId!==phenotype.source.actorId)throw Error('Original player detached Mana continuity differs');
 function append(seal,a,b){
  if(a!==balance||!int(b,0,a)||!hex(seal))throw Error('Original player detached Mana continuity differs');
  if(b!==a)bridge.push({sourceSeal:seal,before:a,after:b});balance=b;
 }
 if(field){
  const j=field.tacticalActions,rows=j?.rows??[],from=rows.findIndex(r=>r.source.result?.hollowCrownFunding?.debit?.source.actionSeal===old.actionSeal);
  if(from<0||!int(index,from+2,32)||j.initialSeal!==hash(j.initial))throw Error('Original same-encounter detached Mana source required');
  let previous=rows[from].seal;
  for(const r of rows.slice(from+1,index-1)){
   const q=r.source,learned=q.result?.learnedTechnique;
   if(r.seal!==hash(q)||q.previous!==previous||q.openingSeal!==field.tacticalOpening.seal||q.result?.hollowCrownFunding!==undefined)
    throw Error('Original tactical detached Mana chronology differs');
   previous=r.seal;
   if(learned?.actualResource==='mana'){
    if(!int(learned.resourceSpent,0,balance))throw Error('Original tactical detached Mana cost differs');
    append(r.seal,balance,balance-learned.resourceSpent);
   }
  }
 }else{
  // Only finished ordinary source rows are candidates; later entries in
  // historical replay are excluded by the actual original interval.
  const rows=playerOrdinaryRows(s,phenotype).filter(x=>x.end<=minute).sort((a,b)=>a.start-b.start||a.end-b.end),
   from=rows.findIndex(x=>x.funding?.debit?.source.actionSeal===old.actionSeal);
  if(from<0)throw Error('Original ordinary player detached Mana source required');
  let end=rows[from].end;
  for(const x of rows.slice(from+1)){
   if(x.start<end||x.funding?.mode==='draw')throw Error('Original ordinary player detached Mana chronology differs');
   append(x.seal,x.before,x.after);end=x.end;
  }
 }
 if(balance!==before||!bridge.length)throw Error('Original player detached Mana source bridge missing');
 return bridge;
}
// Same physical network and delivery law as the player. Only the
// independent actor's earned original formation and own control journal
// can establish its coupling; no borrowed player calibration.
function npcRows(p){
 return [...(p.originalEarlyDisciplinePreparation?.arcane?.manaRests||[]),
  ...(p.originalArcaneCircleTwo?.sessions||[]),...(p.originalArcaneMatrix?.sessions||[]),...(p.originalArcaneHigherArchitecture?.sessions||[])];
}
function npcDetachedBridge(p,old,{minute,actionSeal,before,currentSource}){
 const rows=npcRows(p),from=rows.findIndex(r=>r.source.hollowCrownFunding?.debit?.source?.actionSeal===old.actionSeal),
  to=rows.findIndex(r=>r.source.hollowCrownFunding?.debit?.source?.actionSeal===actionSeal||
   r.source.hollowCrownPreflight?.debit?.source?.actionSeal===actionSeal||currentSource&&eq(r.source,currentSource));
 if(from<0||to>=0&&to<=from||old.actorId!==p.actorId||before>=old.detachedAfter)throw Error('Original independent detached Mana continuity differs');
 const bridge=[];let balance=old.detachedAfter;
 for(const r of rows.slice(from+1,to<0?rows.length:to)){
  const q=r.source;
  if(q.minute>minute)break;
  if(r.seal!==hash(q)||q.actorId!==p.actorId||!int(q.minute,old.minute,minute)||q.hollowCrownFunding?.mode==='draw')
   throw Error('Original independent detached Mana continuity differs');
  let a,b;
  if(q.origin==='candidate-independent-arcane-structural-control-v1'){
   a=q.energyBefore;b=q.energyAfter;
   if(!int(q.plan?.manaSpent,1,MAX)||b!==a-(q.accepted?q.plan.manaSpent:0)||q.completedMinute>minute)
    throw Error('Original independent detached Mana control continuity differs');
  }else if(q.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&
   ['arcane-spark-combat','arcane-ward-combat'].includes(q.purpose)&&q.capacity===old.detachedCapacity){
   a=q.manaBefore;b=q.manaAfter;
   if(!int(q.amount,0,MAX)||b!==a-q.amount)throw Error('Original independent detached Mana application continuity differs');
  }else throw Error('Original detached Mana change needs its actual resource owner');
  if(a!==balance||!int(b,0,a))throw Error('Original independent detached Mana continuity differs');
  bridge.push({sourceSeal:r.seal,before:a,after:b});balance=b;
 }
 if(balance!==before||!bridge.length)throw Error('Original independent detached Mana source bridge missing');
 return bridge;
}
function npcControlFunding(s,p,state,q,ctx,{historical=false}={}){
 const d=q.witness?.details?.hollowCrown,recorded=q.hollowCrownFunding;
 if(d===undefined){if(recorded!==undefined)throw Error('Unexpected independent Hollow-Crown funding');return null;}
 const phenotype=npcAnatomy(s,p),scope=ctx.scope,minute=q.minute,cost=ctx.plan.manaSpent,before=state.energy,
  ordinary=require('./build').arcaneProfile(state.stage).mana;
 if(!phenotype||!int(state.stage,0,9)||!int(scope.stage,0,state.stage)||!require('./arcane-structural-control').DEFINITIONS[scope.application]||
  q.actorId!==p.actorId||q.witness.details.actorId!==p.actorId||q.witness.details.location!==q.site||
  !['calibrate','draw'].includes(d.mode)||!hex(d.windowSeal)||!prose(d.actualInterfaceResponse)||
  !prose(d.actualSafeWithdrawal)||d.noAmbientStorage!==true||!int(cost,1,MAX)||
  !int(before,0,detachedCapacity(phenotype,ordinary)))
  throw Error('Original independent Hollow-Crown interface required');
 const Stock=require('../world/hollow-crown-ambient-supply'),v=Stock.read(s).windows.get(d.windowSeal),w=v?.window.source;
 if(!w||w.network.site!==q.site||minute<w.startMinute||minute+15>w.validThroughMinute||
  !historical&&Stock.current(s,q.site)?.window.seal!==d.windowSeal)
  throw Error('Current independent Hollow-Crown ambient window must cover control');
 const actionSeal=hash({owner:q.origin,actorId:p.actorId,minute,witnessHash:q.witnessHash,formationSeal:scope.formationSeal});
 let funding;
 if(d.mode==='calibrate'){
  if(!int(d.measuredCouplingLimit,1,Math.min(cost,w.interfaceDeliveryLimit))||
   !prose(d.actualLoadCountertest)||before<cost)throw Error('Personally paid independent Hollow-Crown calibration required');
  funding={mode:'calibrate',windowSeal:d.windowSeal,networkId:w.network.networkId,phenotypeSeal:phenotype.seal,
   couplingLimit:d.measuredCouplingLimit,actionSeal,noAmbientCredit:true};
 }else{
  if(d.measuredCouplingLimit!==undefined)throw Error('Independent draw cannot set its coupling limit');
  const history=npcRows(p).filter(r=>r.source.actorId===p.actorId&&r.source.accepted===true&&r.source.completedMinute<=minute);
  if(historical&&q.accepted===false){
   if(recorded!==undefined)throw Error('Declined independent control cannot spend Mana');
   const view=stockPrefix(s,q.hollowCrownPreflight,minute),prefix=Stock.read(view).windows.get(d.windowSeal);
   if(!prefix)throw Error('Original declined control stock prefix missing');
   const at={...view,world:{...view.world,minutes:minute,location:q.site}};
   drawFunding(at,{phenotype,history,v:prefix,ordinary,actionSeal,cost,minute,before,recorded:null,compatible:a=>eq(a,scope),npc:p,currentSource:q});
   return null;
  }
  funding=drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute,before,
   recorded:historical?recorded??null:null,compatible:a=>eq(a,scope),npc:p,currentSource:historical?q:null});
 }
 if(historical){
  const expected=q.accepted?funding:undefined;
  if(!eq(expected,recorded))throw Error('Original independent Hollow-Crown funding differs');
 }
 return funding;
}
// Original learned independent applications can use the same proven
// First-Circle interface. A profile describes potential access only; the
// actual application still preflights current finite stock and full cost.
function npcApplicationAccess(s,p,{stage,minute,site,d,historical=false}){
 const phenotype=npcAnatomy(s,p);
 if(!phenotype||!int(stage,1,9)||!d||d.mode!=='draw'||!hex(d.windowSeal)||
  d.measuredCouplingLimit!==undefined||d.noAmbientStorage!==true||
  !prose(d.actualInterfaceResponse)||!prose(d.actualSafeWithdrawal))
  throw Error('Actual independent Hollow-Crown learned application interface required');
 const Stock=require('../world/hollow-crown-ambient-supply'),v=Stock.read(s).windows.get(d.windowSeal),w=v?.window.source;
 if(!w||w.network.site!==site||minute<w.startMinute||minute>w.validThroughMinute||
  !historical&&Stock.current(s,site)?.window.seal!==d.windowSeal)
  throw Error('Current independent Hollow-Crown application window required');
 const formationSeal=p.originalArcaneCore?.originalCircleOneSourceHash,
  history=npcRows(p).filter(r=>r.source.actorId===p.actorId&&r.source.accepted===true&&r.source.completedMinute<=minute),
  compatible=a=>a.application==='first'&&a.formationSeal===formationSeal,
  prior=history.findLast(r=>r.source.hollowCrownFunding?.mode==='calibrate'&&r.source.hollowCrownFunding.networkId===w.network.networkId&&compatible(r.source.scope));
 if(!prior?.source.check?.success||prior.source.hollowCrownFunding.phenotypeSeal!==phenotype.seal)
  throw Error('Original independently earned Hollow-Crown application coupling required');
 return {phenotype,history,v,w,formationSeal,compatible,ordinary:require('./build').arcaneProfile(stage).mana,
  potential:Math.min(v.remaining,w.interfaceDeliveryLimit,prior.source.hollowCrownFunding.couplingLimit)};
}
function npcApplicationFunding(s,p,{a,w,d,cost,before,recorded=null,preview=false,pending=[]}){
 const access=npcApplicationAccess(s,p,{stage:a.stage,minute:a.minute,site:a.site,d,historical:recorded!==null}),
  {phenotype,history,v,ordinary,compatible,formationSeal}=access,Q=require('./typed-quantity');
 if(w.actorId!==p.actorId||w.profile.actorId!==p.actorId||w.profile.source!==a.source||
  w.interval.start.minute<a.minute||w.interval.end.minute>access.w.validThroughMinute||
  w.interval.end.minute===access.w.validThroughMinute&&Q.validate(w.interval.end.subMinute)>0n||
  !int(cost,0,MAX)||!int(before,0,detachedCapacity(phenotype,ordinary)))
  throw Error('Original independent Hollow-Crown application interval and reserve required');
 const actionSeal=hash({owner:'source-owned-independent-arcane-external-mana-debit-v1',actorId:p.actorId,
  formationSeal,openingSeal:w.openingSeal,witnessHash:w.witnessHash,index:w.index,source:a.source,interval:w.interval});
 return {...drawFunding(s,{phenotype,history,v,ordinary,actionSeal,cost,minute:a.minute,before,recorded,preview,compatible,pending,npc:p}),interval:w.interval};
}
function verifyNpcDeliveries(s,p){
 const phenotype=npcAnatomy(s,p);if(!phenotype)return true;
 const linked=new Set();
 for(const r of npcRows(p)){
  const f=r.source.hollowCrownFunding;
  if(f?.mode!=='draw')continue;
  if(!(r.source.accepted===true||r.source.independentField===true&&r.source.decision?.source?.accepted===true)||r.seal!==hash(r.source)||linked.has(f.debit.source.actionSeal)||
   f.debit.source.actorId!==p.actorId)return false;
  linked.add(f.debit.source.actionSeal);
 }
 for(const v of require('../world/hollow-crown-ambient-supply').read(s).windows.values())for(const row of v.debits)
  if(row.source.actorId===p.actorId&&!linked.delete(row.source.actionSeal))return false;
 return linked.size===0;
}
function commitFunding(s,funding){
 if(funding?.mode==='draw')require('../world/hollow-crown-ambient-supply').commitPrepared(s,{
  windowSeal:funding.windowSeal,debit:funding.debit,expectedRemaining:funding.debit.source.ambientBefore});
}
// The existing fractional world clock is authoritative. Stock books at
// the frozen opening minute; the actual action carries its exact interval.
const TACTICAL='candidate-tactical-mundane-action-v2',CASTS=['cast_spark','cast_spark_surface','cast_ward'];
function tacticalFunding(s,{f,d,intent,index,carry,cost,before,recorded=null,preview=false,verified}){
 if(d?.hollowCrown===undefined){if(recorded!==null)throw Error('Unexpected tactical Hollow-Crown funding');return null;}
 if(!CASTS.includes(intent)||f?.mode!=='tactical-v2'||!int(index,1,32)||
  d.index!==index||d.openingSeal!==f.tacticalOpening?.seal||d.location!==f.tacticalOpening.source.location)
  throw Error('Original local Arcane casting interface required');
 const Q=require('./typed-quantity'),Clock=require('./shared-world-clock'),minute=f.tacticalOpening.source.started,
  to=Q.add(d.elapsed,Q.make('elapsed','4000000')),interval=Clock.window(minute,carry,d.elapsed,to),
  duration=interval.end.minute-minute+(Q.validate(interval.end.subMinute)>0n?1:0),
  {root,history}=verified,first=s.table?.powerPhysiology?.arcane?.candidateRites?.[1];
 const funding=applicationFunding(s,{root,formationSeal:first?.seal,w:{details:d},history,cost,minute,before,duration,
  owner:TACTICAL,identity:{openingSeal:f.tacticalOpening.seal,index,intent,interval},recorded,preview,field:f});
 return {...funding,interval};
}
function tacticalPayment(s,d,intent,index,maximum,recorded=null){
 if(d?.hollowCrown===undefined)return null;
 const f=s.battle,carry=require('./shared-world-clock').read(s).carry,before=s.player.mana,
  root=require('./arcane-early-capability').permanent(s),verified={root,history:require('./arcane-structural-control').verify(s,root)},
  args={f,d,intent,index,carry,before,recorded,verified};
 tacticalFunding(s,{...args,cost:maximum,preview:true});
 let funding=null;
 return {pay(cost){
  if(funding||!int(cost,0,maximum)||s.player.mana!==before)throw Error('Original single tactical Mana expenditure required');
  funding=tacticalFunding(s,{...args,cost});s.player.mana=funding.debit.source.detachedAfter;
 },receipt(){if(!funding)throw Error('Missing actual tactical Mana expenditure');return funding;}};
}
function tacticalDeliveries(s,root,history){
 const linked=[],verified={root,history},Q=require('./typed-quantity'),Clock=require('./shared-world-clock');
 const battles=(s.table.tacticalEncounterHistory??[]).filter(x=>x.source?.battle?.mode==='tactical-v2').map(row=>{
  if(row.seal!==hash(row.source))throw Error('Original Hollow-Crown encounter archive altered');
  return {f:row.source.battle,carry:row.source.carryBefore,closed:row.source};
 });
 if(s.battle?.mode==='tactical-v2')battles.push({f:s.battle,carry:Clock.read(s).carry});
 for(const {f,carry,closed} of battles){
  const j=f.tacticalActions;if(!j?.rows?.some(r=>r.source?.witness?.details?.hollowCrown!==undefined||r.source?.result?.hollowCrownFunding!==undefined))continue;
  if(j.initialSeal!==hash(j.initial)||f.tacticalOpening.seal!==hash(f.tacticalOpening.source)||!int(j.initial.reserves?.mana,0,MAX))
   throw Error('Original Hollow-Crown tactical reserve foundation required');
  let before=j.initial.reserves.mana,previous=j.initialSeal;
  for(let i=0;i<j.rows.length;i++){
   const row=j.rows[i],r=row.source,d=r.witness?.details,result=r.result,learned=result?.learnedTechnique,receipt=result?.hollowCrownFunding;
   if(row.seal!==hash(r)||r.previous!==previous||r.index!==i+1||r.witnessHash!==hash(r.witness)||r.openingSeal!==f.tacticalOpening.seal)
    throw Error('Original Hollow-Crown tactical action chronology differs');
   previous=row.seal;
   if(d?.hollowCrown!==undefined||receipt!==undefined){
    if(!receipt||!CASTS.includes(r.intent)||learned?.actualResource!=='mana')throw Error('Missing original Hollow-Crown tactical application');
    const variation=learned.personalVariation,maximum=r.intent==='cast_ward'?(variation?.formula?.mana??2):2+(variation?.extraEnergy??0),
     check=result.playerAction?.check,attack=result.playerAction?.originalAttack,
     setback=r.intent==='cast_spark'?attack?.fizzle==='setback':check?.degree==='setback',
     spent=setback?Math.floor(maximum/2):maximum;
    if(!int(maximum,1,1000)||!check||!int(check.roll,1,20)||learned.resourceSpent!==spent||
     (r.intent==='cast_spark'&&attack?.manaSpent!==spent)||
     (r.intent==='cast_ward'&&result.wardEvent?.resourceSpent!==spent)||
     (r.intent==='cast_spark_surface'&&result.materialTechniqueContact?.resourceSpent!==spent)||
     !eq(result.position.elapsed,Q.add(d.elapsed,Q.make('elapsed','4000000'))))
     throw Error('Original Hollow-Crown tactical casting cost or interval differs');
    const id=r.intent==='cast_ward'?'arcane_ward':'arcane_spark';
    if(!variation?.developmentBasis){
     const item=require('./self-taught-basic-techniques').directLearned(s,id,verified);
     if(!item||item.learnedAtMinute>f.tacticalOpening.source.started)throw Error('Original learned tactical Arcane source required');
    }
    const args={f,d,intent:r.intent,index:i+1,carry,before,recorded:receipt,verified};
    tacticalFunding(s,{...args,cost:maximum,preview:true});
    const expected=tacticalFunding(s,{...args,cost:spent});
    if(!eq(expected,receipt))throw Error('Original Hollow-Crown tactical funding differs');
    before=expected.debit.source.detachedAfter;linked.push({source:{hollowCrownFunding:expected}});
   }else if(learned?.actualResource==='mana'){
    if(!int(learned.resourceSpent,0,before))throw Error('Original tactical personal Mana conservation differs');
    before-=learned.resourceSpent;
   }
  }
  if(closed&&closed.hollowCrownManaAfter!==before)throw Error('Original archived Hollow-Crown personal Mana endpoint differs');
 }
 return linked;
}
function verifyControlDeliveries(s,history,root){
 const phenotype=playerAnatomy(s);if(!phenotype)return;
 const attempts=s.table?.selfTaughtBasic?.candidateAttempts??[];
 if(!Array.isArray(attempts))throw Error('Original Hollow-Crown application history required');
 const funded=attempts.filter(r=>r.source?.hollowCrownFunding!==undefined||r.source?.witness?.details?.hollowCrown!==undefined);
 const stock=require('../world/hollow-crown-ambient-supply').read(s),bridgeSeals=new Set();
 for(const v of stock.windows.values())for(const r of v.debits)if(r.source.actorId===phenotype.source.actorId)
  for(const x of r.source.detachedBridge??[])bridgeSeals.add(x.sourceSeal);
 // Verify referenced ordinary owners as well as funded actions. Structural
 // control history is already verified; tactical rows use original action
 // replay and its sealed combat archive, not a second resource journal.
 // Reuse the actual technique replay, supplied an already verified
 // permanent root and control history to avoid recursive replay.
 for(const id of new Set(attempts.filter(r=>funded.includes(r)||bridgeSeals.has(r.seal)).map(r=>r.source.techniqueId))){
  if(!['arcane_spark','arcane_ward'].includes(id))throw Error('Unknown original Hollow-Crown application owner');
  require('./self-taught-basic-techniques').directLearned(s,id,{root,history});
 }
 const designed=[];
 for(const [id,d] of Object.entries(s.table?.creationDesigns?.records??{})){
  const attempts=d?.personalDevelopment?.attempts;
  if(!Array.isArray(attempts))continue;
  const rows=attempts.filter(r=>r.source?.hollowCrownFunding!==undefined||r.source?.witness?.details?.hollowCrown!==undefined);
  if(!rows.length&&!attempts.some(r=>bridgeSeals.has(r.seal)))continue;
  require('./creation-design').verifyFundedVariant(s,id,{root,history});
  designed.push(...rows);
 }
 const actual=stock,linked=new Set();
 for(const r of [...history,...funded,...designed,...tacticalDeliveries(s,root,history)]){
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
module.exports=Object.freeze({WITNESS,WINDOW,DEBIT,FORM,eligible,detachedCapacity,window,plan,replay,playerAnatomy,formationWitness,formationReceipt,verifyFormation,formedCapacity,npcAnatomy,npcCapacity,npcFormation,npcControlFunding,npcApplicationAccess,npcApplicationFunding,stockCursor,stockPrefix,verifyNpcDeliveries,controlFunding,applicationFunding,commitFunding,tacticalPayment,verifyControlDeliveries});
