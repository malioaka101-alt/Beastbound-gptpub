'use strict';
// Controlled prospective phenotype/coupling only, actual existing original
// local topology proof and shared deterministic accounting. No registration,
// learned coupling, world-wide stock or actual action execution claimed.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 H=require('../rules/arcane-hollow-crown'),O=require('../rules/congenital-origins'),
 P=require('../rules/congenital-phenotype'),N=require('../scripts/new-campaign'),C=require('../rules/core');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 obs='Actual observed local connected network and finite measured interface availability in this isolated assessment.',
 s=N.createIsolatedCandidate({seed:18973,slug:'p7_hollow_crown_control',mode:'guided',age:24,path:'undecided',startLocation:'crossing',constitutionCatalogueVersion:8}).state,
 site=s.world.location,minute=s.world.minutes,
 topology={nodes:['alpha','beta','gamma'],edges:[['alpha','beta'],['alpha','gamma'],['beta','gamma']],interfaceNode:'alpha'},
 networkId='network-'+hash({site,topology}).slice(0,32);
const d={origin:H.WITNESS,location:site,networkTopology:topology,architectureScope:{networkId},
 actualExistingNetwork:true,noAutomaticNetworkControlOrEnergyDraw:true,physicalNetwork:obs,feedbackIsolation:obs,networkIsolation:obs,
 actualCouplingResponse:obs,actualCollapseBoundary:obs,actualSafeWithdrawal:obs,actualAccessAndEnergyLimit:obs,
 availableAmbientMana:7,interfaceDeliveryLimit:4,validThroughMinute:minute+15,noInferredReplenishment:true,
 actualAvailableEnergyObservation:obs,actualInterfaceDeliveryObservation:obs};
C.event(s,'story',obs,d);
const w=H.window(s,s.log.at(-1)),snapshot=JSON.stringify(s);
const phenotype=actorId=>({source:{calibrationVersion:9,actorId},loci:[{templateId:'hollow-crown-core',expression:'expressed'}],seal:hash(['controlled phenotype',actorId])}),
 p=phenotype('fixture-one'),p2=phenotype('fixture-two'),
 input=(p,id,extra={})=>({minute,site,actorId:p.source.actorId,couplingSeal:hash(['controlled learned coupling',p.source.actorId]),actionSeal:hash(id),
 cost:5,couplingLimit:3,ordinaryCapacity:24,detachedBefore:6,connected:true,...extra});
A.equal(H.detachedCapacity(p,24),6);A.equal(H.detachedCapacity(p,0),0);
A.equal(H.eligible({...p,source:{...p.source,calibrationVersion:8}}),false);
A.equal(H.eligible({...p,loci:[...p.loci,{templateId:'prismatic-core',expression:'expressed'}]}),false);
const rows=[],one=H.plan(p,w,rows,input(p,'one'));
A.equal(one.source.ambientSpent,3);A.equal(one.source.detachedSpent,2);A.equal(one.source.detachedAfter,4);
rows.push(one);
const two=H.plan(p2,w,rows,input(p2,'two',{couplingLimit:9}));
A.equal(two.source.ambientSpent,4);A.equal(two.source.detachedSpent,1);
rows.push(two);A.equal(H.replay(w,rows).remaining,0);
const three=H.plan(p,w,rows,input(p,'three',{cost:4,detachedBefore:4}));
A.equal(three.source.ambientSpent,0);A.equal(three.source.detachedAfter,0);rows.push(three);
A.equal(H.plan(p,w,rows,input(p,'four',{cost:1,detachedBefore:0})),null);
A.equal(H.plan(p,w,rows,input(p,'three',{detachedBefore:0})),null);
A.equal(H.plan(p,w,rows,input(p,'refill',{detachedBefore:6})),null);
A.equal(H.plan(p,w,[],input(p,'isolated',{connected:false,cost:7})),null);
// Controlled stock-side bridge only: actual independent owners must
// reconstruct the referenced personal receipt. Neither stock nor this
// fixture claims a learned spell or original personal action.
const independent=phenotype('emergent:person_1'),initial=H.plan(independent,w,[],input(independent,'independent-first',{cost:4}));
A.equal(initial.source.detachedAfter,5);
const bridge=[{sourceSeal:hash('ordinary paid independent personal action'),before:5,after:3}];
A.equal(H.plan(independent,w,[initial],input(independent,'missing-personal-source',{cost:2,detachedBefore:3})),null);
const bridged=H.plan(independent,w,[initial],input(independent,'independent-next',{cost:2,detachedBefore:3,detachedBridge:bridge}));
A.ok(bridged);A.equal(bridged.source.detachedAfter,3);A.equal(H.replay(w,[initial,bridged]).remaining,2);
A.equal(H.plan(independent,w,[initial],input(independent,'refill-bridge',{cost:2,detachedBefore:6,detachedBridge:[{sourceSeal:bridge[0].sourceSeal,before:5,after:6}]})),null);
const altered=structuredClone(bridged);altered.source.detachedBridge[0].before=4;altered.seal=hash(altered.source);
A.throws(()=>H.replay(w,[initial,altered]),/continuity differs/);
const detached=H.plan(p,w,[],input(p,'detached',{connected:false,cost:5}));
A.equal(detached.source.ambientSpent,0);A.equal(detached.source.detachedAfter,1);
A.equal(H.plan(p,w,[],input(p,'expired',{minute:minute+16})),null);
A.equal(H.plan(p,w,[],input(p,'different-site',{site:'forest'})),null);
A.equal(H.plan(p,w,[],input(p2,'wrong-actor')),null);
const forged=structuredClone(rows);forged[1].source.ambientAfter=1;forged[1].seal=hash(forged[1].source);
A.throws(()=>H.replay(w,forged),/conservation differs/);
A.throws(()=>H.replay(w,[one,one]),/duplicate differs/);
A.throws(()=>H.window(s,{...s.log.at(-1),details:{...d,availableAmbientMana:100}}),/witnessed finite/);
A.equal(JSON.stringify(s),snapshot);A.equal(O.supportsCatalogue(O.CATALOGUE_VERSIONS.at(-1)+1),false);A.equal(P.rulesFor(8)['hollow-crown-core'],undefined);
console.log('P7 staged Hollow-Crown actual topology proof and controlled finite shared direct-delivery conservation PASS');

 // Actual stock-side transaction owner on a cloned isolated world. Actor
 // phenotype, coupling and action remain controlled boundaries.
 {
 const Stock=require('../world/hollow-crown-ambient-supply'),E=require('../engine'),z=structuredClone(s);
 const entry=Stock.observe(z,{witnessIndex:z.log.length-1}),window=entry.source.window;
 A.equal(Stock.current(z).remaining,7);
 const rejected=fn=>{const before=JSON.stringify(z);A.throws(fn,/ambient|Mana/);A.equal(JSON.stringify(z),before);};
 rejected(()=>Stock.observe(z,{witnessIndex:z.log.length-1}));
 function spend(person,action,extra={}){
  const v=Stock.current(z),receipt=H.plan(person,v.window,v.debits,input(person,action,{minute:z.world.minutes,...extra}));
  A.ok(receipt);return Stock.commitPrepared(z,{windowSeal:v.window.seal,debit:receipt,expectedRemaining:v.remaining});
 }
 const beforeDraw=H.stockCursor(z);
 spend(p,'world-one');A.equal(Stock.current(z).remaining,4);
 const betweenDraws=H.stockCursor(z);
 const stale=H.plan(p2,window,[],input(p2,'stale-world',{couplingLimit:4}));
 rejected(()=>Stock.commitPrepared(z,{windowSeal:window.seal,debit:stale,expectedRemaining:7}));
 spend(p2,'world-two',{couplingLimit:9});A.equal(Stock.current(z).remaining,0);
 const originalPrefix=H.stockPrefix(z,beforeDraw,z.world.minutes),middlePrefix=H.stockPrefix(z,betweenDraws,z.world.minutes);
 A.equal(Stock.current(originalPrefix).remaining,7);A.equal(Stock.current(middlePrefix).remaining,4);
 A.equal(Stock.current(z).remaining,0);A.throws(()=>H.stockPrefix(z,{...betweenDraws,previous:'0'.repeat(64)},z.world.minutes),/preflight chronology/);
 A.equal(Stock.read(z).actions.size,2);
 rejected(()=>Stock.commitPrepared(z,{windowSeal:window.seal,debit:stale,expectedRemaining:0}));
 // Different interface -> different original networkId but same stock.
 function observeAt(node,amount){
  const topology={...d.networkTopology,interfaceNode:node};
  C.event(z,'story',obs,{...d,networkTopology:topology,architectureScope:{networkId:'network-'+hash({site,topology}).slice(0,32)},
   availableAmbientMana:amount,validThroughMinute:z.world.minutes+15});
  return Stock.observe(z,{witnessIndex:z.log.length-1});
 }
 const beforeAlias=JSON.stringify(z);
 A.throws(()=>observeAt('beta',7),/cannot duplicate/);
 // Only the new story observation persists; no stock was committed.
 A.equal(JSON.stringify(z.table[Stock.KEY]),JSON.stringify(JSON.parse(beforeAlias).table[Stock.KEY]));
 E.advance(z,16);A.equal(Stock.current(z),null);
 A.throws(()=>H.stockPrefix(z,beforeDraw,z.world.minutes),/preflight chronology/);
 A.throws(()=>observeAt('beta',7),/cannot duplicate/);
 const renewal=observeAt('beta',0);
 A.notEqual(renewal.source.window.source.network.networkId,window.source.network.networkId);
 A.deepEqual(renewal.source.physical,entry.source.physical);
 A.equal(renewal.source.previousWindowSeal,window.seal);A.equal(Stock.current(z).remaining,0);
 const v=Stock.current(z),duplicate=H.plan(p,v.window,v.debits,input(p,'world-one',{minute:z.world.minutes,cost:1,detachedBefore:4}));
 rejected(()=>Stock.commitPrepared(z,{windowSeal:v.window.seal,debit:duplicate,expectedRemaining:0}));
 spend(p,'world-three',{cost:1,detachedBefore:4});A.equal(Stock.current(z).remaining,0);
 const restored=JSON.parse(JSON.stringify(z));A.equal(Stock.current(restored).remaining,0);
 const forged=structuredClone(z),last=forged.table[Stock.KEY].at(-1);
 last.source.after=1;last.seal=hash(last.source);A.throws(()=>Stock.read(forged),/ambient/);
 A.equal(z.player.mana,s.player.mana);A.equal(z.rngState,s.rngState);
 console.log('P7 Hollow-Crown staged actual shared stock-side transactions PASS: depletion, alias/expiry no refill, stale and duplicate rejection, archive replay');
 }
