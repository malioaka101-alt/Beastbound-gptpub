'use strict';
// P7 D08 first calibration slice; not an activated constitution or an
// earned progression test. The actual original player/NPC owner wiring
// and historical reserve handoff acceptance are separately outstanding.
const A=require('node:assert/strict'),Law=require('../rules/meridian-shared-original-sea'),
 Build=require('../rules/build'),Sea=require('../rules/meridian-sea-capability'),
 Origin=require('../rules/congenital-origins'),Phenotype=require('../rules/congenital-phenotype');
const plan=Law.working({perfect:108,flawed:0,foundationQuality:'Perfect',stability:95,minutes:120}),
 grown=Law.deepBasinFormationWork(plan);
A.equal(plan.qiSpent,8);A.equal(plan.actualDC,21);
A.deepEqual(grown,{...plan,actualDC:23,qiSpent:12});
A.equal(grown.staminaSpent,plan.staminaSpent);A.equal(grown.minutes,plan.minutes);
A.equal(grown.requiredPoints,plan.requiredPoints);
const difficult=Law.working({perfect:0,flawed:108,foundationQuality:'Cracked',stability:60,minutes:480});
A.equal(difficult.actualDC,29);A.equal(Law.deepBasinFormationWork(difficult).actualDC,31);
A.throws(()=>Law.deepBasinFormationWork({...plan,qiSpent:7}),/original Dantian/);
// Use actual original Build profiles including successors; don't derive a
// new rank, bonus, attack or throughput from the inherited basin.
for(const stage of [4,5,6,7,8,9]){
 const normal=Build.meridianProfile(stage,{meridians:12,gatesP:108,seaRings:1,extraordinary:stage>=5?8:0,webComplete:stage>=6,intentDepth:stage>=6?3:0});
 const before=JSON.stringify(normal),extra=Law.deepBasinProfile(normal);
 A.deepEqual(extra,{...normal,qi:Math.floor(normal.qi*3/2)});
 A.equal(JSON.stringify(normal),before);A.equal(extra.currentQi,undefined);
}
A.throws(()=>Law.deepBasinProfile(Build.meridianProfile(3)),/completed original/);
A.throws(()=>Law.deepBasinProfile({stage:4,qi:12,flow:-1,recovery:10}),/completed original/);
const ordinary=Build.meridianProfile(4,{meridians:12,gatesP:108,seaRings:1});
const capacity=Law.deepBasinProfile(ordinary).qi;
A.equal(ordinary.qi,366);A.equal(capacity,549);
const intake=(currentQi,ordinaryAmount,availableQi)=>Law.deepBasinTransfer({kind:'intake',capacity,currentQi,ordinaryAmount,availableQi});
const out=(kind,currentQi,ordinaryAmount)=>Law.deepBasinTransfer({kind,capacity,currentQi,ordinaryAmount});
A.deepEqual(intake(20,10,10),{kind:'intake',before:20,after:26,amount:6,limit:6,capacity,sourceRemaining:4});
A.equal(intake(20,10,2).amount,2);A.equal(intake(capacity-1,10,10).amount,1);
A.equal(intake(capacity,10,10).amount,0);A.equal(intake(0,10,0).amount,0);
A.equal(intake(0,1,1).amount,0);
A.deepEqual(out('leakage',20,5),{kind:'leakage',before:20,after:17,amount:3,limit:3,capacity});
A.equal(out('leakage',1,10).amount,1);A.equal(out('leakage',20,0).amount,0);
A.deepEqual(out('maintenance',20,5),{kind:'maintenance',before:20,after:12,amount:8,limit:8,capacity});
A.throws(()=>out('maintenance',7,5),/maintenance Qi insufficient/);
A.throws(()=>intake(capacity+1,10,10),/bounded single Qi transfer/);
A.throws(()=>intake(20,-1,10),/bounded single Qi transfer/);
A.throws(()=>Law.deepBasinTransfer({kind:'leakage',capacity,currentQi:20,ordinaryAmount:5,availableQi:10}),/bounded single Qi transfer/);
for(let n=0;n<=50;n++)for(let q=0;q<=capacity;q+=13){
 const a=intake(q,n,12),b=out('leakage',q,n);
 A.equal(a.after-a.before,a.amount);A.equal(a.amount+a.sourceRemaining,12);
 A.ok(a.after<=capacity&&a.amount<=n&&b.amount<=n&&b.after>=0);
 if(q>=Math.ceil(n*1.5)){const c=out('maintenance',q,n);A.equal(c.before-c.after,c.amount);A.ok(c.amount>=n);}
}
// Catalogue version VI remains exactly historical; merely importing the
// law or registering VII does not create any expressed individual or Qi.
A.equal(Origin.supportsCatalogue(7),true);A.equal(Origin.supportsCatalogue(8),true);A.equal(Origin.supportsCatalogue(9),false);
A.equal(Phenotype.rulesFor(6)['deep-basin-dantian'],undefined);
A.equal(Sea.profile.length,1);
A.equal(Law.deepBasinActor({mechanicsVersion:2,campaign:{constitutionCatalogueVersion:6}}),false);
A.throws(()=>Law.deepBasinActor({mechanicsVersion:2,campaign:{constitutionCatalogueVersion:9}}),/Unsupported Deep-Basin/);
A.throws(()=>Law.deepBasinActor({mechanicsVersion:2,campaign:{constitutionCatalogueVersion:7}}),/Original isolated candidate player profile required/);
A.equal(Law.nightRestored({mechanicsVersion:1},'player',12,366),10);
A.equal(Law.nightRestored({mechanicsVersion:2,campaign:{constitutionCatalogueVersion:6}},'player',364,366),2);
console.log('P7 Deep-Basin staged calibration PASS: original Sea plan, successor capacity, independent outward flow, finite intake, leakage and paid maintenance; no expression or live reserve mutation');

// Test the exact source-aware shared owner across candidate successor
// capacities at a controlled source boundary independent of founding.
// The injected registry/phenotype is only the prospective test boundary.
{
 const Fs=require('node:fs'),Vm=require('node:vm'),m={exports:{}},deps={
  './build':Build,'./meridian-shared-original-gates':require('../rules/meridian-shared-original-gates'),
  './congenital-origins':{supportsCatalogue:(version,min)=>version===7&&min===7},
  './congenital-phenotype':{actorProfile:(s,id)=>s.profiles[id]}
 };
 const src=Fs.readFileSync(require.resolve('../rules/meridian-shared-original-sea'),'utf8');
 Vm.runInThisContext('(function(require,module,exports,structuredClone){'+src+'\n})')(k=>{
  if(!Object.hasOwn(deps,k))throw Error('Unexpected '+k);return deps[k];},m,m.exports,structuredClone);
 const staged=m.exports,id='emergent:person_1',expressed={source:{calibrationVersion:7},loci:[{templateId:'deep-basin-dantian',expression:'expressed'}]},
  state={mechanicsVersion:2,campaign:{constitutionCatalogueVersion:7},profiles:{player:expressed,[id]:expressed},
   table:{realm:{emergentPeople:{people:{person_1:{actorId:id,birthSource:{constitutionCatalogueVersion:7}}}}}}};
 for(const actor of ['player',id])for(let stage=4;stage<=9;stage++){
  const normal=Build.meridianProfile(stage,{gatesP:108,seaRings:1,extraordinary:stage>=5?8:0,webComplete:stage>=5,intentDepth:stage>=6?1:0}),
   next=staged.containmentFor(state,actor,normal);
  A.deepEqual(next,{...normal,qi:Math.floor(normal.qi*1.5)});
  A.equal(staged.nightRestored(state,actor,0,next.qi),6);
  A.equal(staged.nightRestored(state,actor,next.qi-1,next.qi),1);
 }
 const scope={application:'sea',sourceSeals:Array.from({length:109},(_,i)=>'source-'+i)};
 for(const actor of ['player',id]){
  const leak=staged.containmentLeak(state,actor,scope,3,{degree:'severe failure'},10,4);
  A.equal(leak.ordinaryLoss,3);A.equal(leak.actualLoss,2);A.equal(leak.afterReturn,4);
  A.equal(staged.containmentLeak(state,actor,scope,3,{degree:'severe failure'},5,4).actualLoss,1);
  A.equal(staged.containmentLeak(state,actor,scope,3,{degree:'success'},10,4).actualLoss,0);
  A.equal(staged.containmentLeak(state,actor,scope,3,null,10,0),undefined);
  A.equal(staged.containmentLeak(state,actor,{application:'gate'},3,{degree:'severe failure'},10,4),undefined);
 }
 const normal=structuredClone(state);normal.profiles.player.loci[0].expression='dormant';
 A.equal(staged.containmentLeak(normal,'player',scope,3,{degree:'severe failure'},10,4).actualLoss,3);
 A.equal(staged.containmentLeak({mechanicsVersion:2,campaign:{constitutionCatalogueVersion:6}},'player',scope,3,{degree:'severe failure'},10,4),undefined);
 A.throws(()=>staged.containmentLeak(state,'player',{...scope,sourceSeals:[]},3,{degree:'severe failure'},10,4),/bounded Sea return/);
 const bad=structuredClone(state);bad.profiles.player.loci.push({templateId:'glassroot-circulation',expression:'expressed'});
 A.throws(()=>staged.containmentFor(bad,'player',ordinary),/Mixed Deep-Basin anatomy/);
 const dormant=structuredClone(state);dormant.profiles.player.loci[0].expression='dormant';
 A.deepEqual(staged.containmentFor(dormant,'player',ordinary),ordinary);
 A.equal(staged.nightRestored(dormant,'player',0,366),10);
 const foreign=structuredClone(state);foreign.profiles.player.source.calibrationVersion=6;
 A.throws(()=>staged.containmentFor(foreign,'player',ordinary),/verified Deep-Basin/);
}
