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
const detached=H.plan(p,w,[],input(p,'detached',{connected:false,cost:5}));
A.equal(detached.source.ambientSpent,0);A.equal(detached.source.detachedAfter,1);
A.equal(H.plan(p,w,[],input(p,'expired',{minute:minute+16})),null);
A.equal(H.plan(p,w,[],input(p,'different-site',{site:'forest'})),null);
A.equal(H.plan(p,w,[],input(p2,'wrong-actor')),null);
const forged=structuredClone(rows);forged[1].source.ambientAfter=1;forged[1].seal=hash(forged[1].source);
A.throws(()=>H.replay(w,forged),/conservation differs/);
A.throws(()=>H.replay(w,[one,one]),/duplicate differs/);
A.throws(()=>H.window(s,{...s.log.at(-1),details:{...d,availableAmbientMana:100}}),/witnessed finite/);
A.equal(JSON.stringify(s),snapshot);A.equal(O.supportsCatalogue(9),false);A.equal(P.rulesFor(8)['hollow-crown-core'],undefined);
console.log('P7 staged Hollow-Crown actual topology proof and controlled finite shared direct-delivery conservation PASS');
