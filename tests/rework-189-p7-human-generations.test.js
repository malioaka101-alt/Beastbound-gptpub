'use strict';
// Original candidate human founders and actual original elapsed calendar.
// The witnessed conception, support and endpoint attendance are controlled
// GM fixture facts, not automatically chosen reproductive lives.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),E=require('../engine'),
 People=require('../world/emergent-people'),Atlas=require('../world/atlas'),C=require('../rules/core'),
 Natal=require('../world/human-generations'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const s=N.createIsolatedCandidate({seed:912433101,slug:'p7_human_natal',constitutionCatalogueVersion:8,mode:'guided',
 homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'}).state;
const w=s.table.realm,t=People.ensure(w),reg=Atlas.R.morrowfen_basin,day=()=>Math.floor(s.world.minutes/1440);
const d=People.sourceDemand(w,reg)||(()=>{w.countries[reg.polity].prosperity=60;return People.sourceDemand(w,reg)})();
A.ok(d);
const parents=[People._debug.make(w,t,day(),d),People._debug.make(w,t,day(),d)].sort((a,b)=>a.actorId.localeCompare(b.actorId));
const carrier=parents[0],other=parents[1],ids=parents.map(p=>p.actorId);
A.ok(parents.every(p=>People.verify(w,p)&&p.family===null));
const site=People.siteFor(reg.id);A.equal(s.world.location,site);
function attendance(p){p.lastTickDay=day();p.shift=People.shift(p,day(),w);}
parents.forEach(attendance);
function event(origin,details){C.event(s,'story','Controlled actual local natal source observation for the original independent people.',{origin,minute:s.world.minutes,location:site,...details});return {witnessIndex:s.log.length-1};}
function reject(fn,rx){const before=JSON.stringify(s);A.throws(fn,rx);A.equal(JSON.stringify(s),before);}
const conception={parentIds:ids,gestationalParentId:carrier.actorId,
 decisions:ids.map(actorId=>({actorId,voluntary:true,ownDecisionEvidence:'This individual independently and voluntarily chose the recorded reproductive decision.'})),
 actualHumanBiologicalCompatibility:true,actualConceptionEvidence:'The compatible human conception and biological parentage are actually established in this controlled witness.'};
let bad=event(Natal.CONCEPTION,{...conception,decisions:conception.decisions.map((x,i)=>i?{...x,voluntary:false}:x)});
reject(()=>Natal.recordGestation(s,bad),/voluntary/);
bad=event(Natal.CONCEPTION,{...conception,parentIds:[ids[0],ids[0]]});
reject(()=>Natal.recordGestation(s,bad),/voluntary/);
const wi=event(Natal.CONCEPTION,conception);
reject(()=>Natal.recordGestation(s,{...wi,chosenConstitution:'supreme'}),/only/);
const clock=s.world.minutes,rng=s.rngState,worldRng=w.rngState,peopleRng=t.rngState,priorCounter=t.counter;
const g=Natal.recordGestation(s,wi);
A.equal(s.world.minutes,clock);A.equal(s.rngState,rng);A.equal(w.rngState,worldRng);A.equal(t.rngState,peopleRng);
A.equal(t.counter,priorCounter);A.equal(Natal.verify(s),true);
A.ok(parents.every(p=>p.family===null));
reject(()=>Natal.recordGestation(s,wi),/Duplicate/);
const birthDetails={gestationSeal:g.gestationSeal,actualLiveBirthEvidence:'The actual supported live birth of this individual is independently witnessed here.',
 actualNeonatalSupportEvidence:'Actual immediate neonatal warmth, breathing and ongoing support are established in the scene.'};
let early=event(Natal.BIRTH,birthDetails);
reject(()=>Natal.recordBirth(s,early),/elapsed gestation/);
// Original calendar advances; controlled endpoint attendance is deliberate.
// This does not claim a fully autonomous nine-month personal trajectory.
E.advance(s,Natal.MIN_DAYS*1440);attendance(carrier);other.shift=null;
reject(()=>Natal.recordBirth(s,early),/Fresh/);
const b=event(Natal.BIRTH,birthDetails),at=s.world.minutes,rng2=s.rngState;
reject(()=>Natal.recordBirth(s,{...b,childId:'chosen'}),/only/);
const out=Natal.recordBirth(s,b);
A.equal(out.childId,'emergent:person_'+(priorCounter+1));A.equal(out.bornMinute,at);
A.equal(s.world.minutes,at);A.equal(s.rngState,rng2);A.equal(t.counter,priorCounter+1);
A.equal(t.people[out.childId.slice(9)],undefined);
const kid=Natal.privateChild(s,out.childId);
A.equal(kid.ageDays,0);A.equal(kid.activePhysicalCapability,null);A.equal(kid.career,null);A.deepEqual(kid.learnedTechniques,[]);
A.equal(kid.inheritance.biologicalOriginPattern,null);
A.deepEqual(kid.birth.parentIds,ids);A.equal(kid.inheritance.groupedPotential.source.kind,'human-birth');
A.equal(kid.inheritance.congenitalOrigin.source.kind,'human-birth-pattern');
A.equal(Natal.verify(JSON.parse(JSON.stringify(s))),true);
A.deepEqual(Natal.privateChild(JSON.parse(JSON.stringify(s)),out.childId),kid);
reject(()=>Natal.recordBirth(s,b),/unresolved/);
const forged=structuredClone(s),r=forged.table.realm.emergentPeople.natal.gestations[g.gestationSeal].resolution;
r.source.child.groupedPotential.potential.comprehension=99;r.seal=hash(r.source);
A.equal(Natal.verify(forged),false);
const missing=structuredClone(s);delete missing.table.realm.emergentPeople.people[other.id];A.equal(Natal.verify(missing),false);
const collision=structuredClone(s);collision.table.realm.emergentPeople.people[out.childId.slice(9)]=cloneParent();
function cloneParent(){return structuredClone(carrier)}
A.equal(Natal.verify(collision),false);
E.advance(s,1440);A.equal(Natal.privateChild(s,out.childId).ageDays,1);
// The following genuinely distinct gestation can be recorded as ending,
// without claiming a live newborn or minting a person identity.
parents.forEach(attendance);
const g2=Natal.recordGestation(s,event(Natal.CONCEPTION,conception));
E.advance(s,1440);attendance(carrier);
const end=Natal.recordEnd(s,event(Natal.LOSS,{gestationSeal:g2.gestationSeal,
 actualEndEvidence:'The original gestation has actually ended without a recorded living newborn.'}));
A.equal(end.childId,null);A.equal(t.counter,priorCounter+1);
A.equal(Natal.verify(s),true);
// Same original child, no adult actor or automatically earned ability.
const care={childId:out.childId,caregiverId:other.actorId,
 actualChildPresence:'The same original child is directly present and identified in this controlled observation.',
 caregiverVoluntaryEvidence:'The adult caregiver freely chooses to provide the observed support in this scene.',
 area:'warmth-and-shelter',outcome:'supported',
 actualCareObservation:'The adult provides actual warmth and shelter to the child during the observed scene.'};
attendance(other);
const careAt=s.world.minutes,preCareRng=s.rngState,preCareFunds=other.funds;
const ce=event(Natal.CARE,care);
reject(()=>Natal.recordCare(s,{...ce,chosenHealth:100}),/only/);
const careReceipt=Natal.recordCare(s,ce);
A.equal(careReceipt.age.lifeBand,'newborn');A.equal(s.world.minutes,careAt);
A.equal(s.rngState,preCareRng);A.equal(other.funds,preCareFunds);
reject(()=>Natal.recordCare(s,ce),/already recorded/);
const wrong=event(Natal.CARE,{...care,childId:'emergent:person_99999'});
reject(()=>Natal.recordCare(s,wrong),/scoped developmental/);
other.shift=null;
const absent=event(Natal.CARE,{...care,area:'rest'});
reject(()=>Natal.recordCare(s,absent),/actual local parent presence/);
attendance(other);
const uncertain=Natal.recordCare(s,event(Natal.CARE,{...care,area:'nourishment',outcome:'uncertain'}));
let child=Natal.privateChild(s,out.childId);
A.equal(child.development.careObservations['warmth-and-shelter'].seal,careReceipt.observationSeal);
A.equal(child.development.careObservations.nourishment.seal,uncertain.observationSeal);
A.equal(child.development.currentCareAndHealth,null);
A.equal(child.development.currentLocation,null);
A.equal(child.development.careObservations.hygiene,null);
A.equal(child.development.age.ordinaryAgeFactors,null);
const inherited=JSON.stringify(child.inheritance);
// Use the actual original calendar for elapsed age; no claim that all
// intervening care or individual activity was simulated.
E.advance(s,3*365*1440);attendance(other);
const practice={childId:out.childId,caregiverId:other.actorId,
 actualChildPresence:care.actualChildPresence,caregiverVoluntaryEvidence:care.caregiverVoluntaryEvidence,
 area:'movement',outcome:'partial',
 actualChildInitiative:'The child independently initiates the actual observed movement without coercion.',
 actualTaskObservation:'The child tries to balance across a low stable surface and briefly steadies themself.',
 actualSupportAndLimits:'The adult remains beside the surface and the child freely stops before crossing it.'};
const noChoice=event(Natal.DEVELOPMENT,{...practice,actualChildInitiative:''});
reject(()=>Natal.recordDevelopment(s,noChoice),/scoped developmental/);
const exercise=Natal.recordDevelopment(s,event(Natal.DEVELOPMENT,practice));
child=Natal.privateChild(s,out.childId);
A.equal(child.development.age.ageYears,3);
A.equal(child.development.age.lifeBand,'childhood');
A.deepEqual(child.development.age.ordinaryAgeFactors,{load:200,movement:400});
A.equal(child.development.developmentalObservations[0].seal,exercise.observationSeal);
A.equal(child.development.developmentalObservations[0].outcome,'partial');
A.equal(child.development.careObservations['warmth-and-shelter'].minute,careAt);
A.equal(child.development.currentCareAndHealth,null);
A.equal(child.activePhysicalCapability,null);A.equal(child.career,null);
A.equal(JSON.stringify(child.inheritance),inherited);A.deepEqual(child.learnedTechniques,[]);
const dossier=require('../world/person-mechanical-foundations').gmDossier(w,out.childId,s);
A.equal(dossier.kind,'original-native-born-human');A.equal(dossier.profession,null);
A.equal(dossier.privateToGM,true);A.deepEqual(dossier.development,child.development);
A.equal(require('../world/person-mechanical-foundations').gmDossier(w,out.childId).known,false);
A.deepEqual(Natal.privateChild(JSON.parse(JSON.stringify(s)),out.childId),child);
const broken=structuredClone(s),dr=broken.table.realm.emergentPeople.natal.gestations[g.gestationSeal].development.at(-1);
dr.source.age.ageYears=18;dr.seal=hash(dr.source);
A.equal(Natal.verify(broken),false);
const reordered=structuredClone(s),rr=reordered.table.realm.emergentPeople.natal.gestations[g.gestationSeal].development;
[rr[0],rr[1]]=[rr[1],rr[0]];
A.equal(Natal.verify(reordered),false);
const future=structuredClone(s);future.world.minutes=careAt-1;
A.equal(Natal.verify(future),false);
const dayBefore=Math.floor(s.world.minutes/1440);
A.throws(()=>require('../world/simulation').tick(broken,[dayBefore],[]),/natal history/);
// Resource-backed care uses actual original gift and personal custody,
// not a fabricated child inventory. Controlled RNG seeds exercise both
// independent choices, while only the original owners change balances.
const H=require('../rules/material-handoffs');
const provision={childId:out.childId,caregiverId:other.actorId,
 actualChildPresence:care.actualChildPresence,
 actualOpportunity:'The child is actually present at a suitable meal preparation opportunity with this independent adult.',
 actualSuitablePreparation:'An appropriate prepared portion of the existing ration is available for this individual child.'};
const noFood=event(Natal.PROVISION,provision);
reject(()=>Natal.recordProvision(s,noFood),/owned food/);
s.player.inventory.clean_rations=3; // controlled player stock, genuine transfer below
w.materialCustody??={version:1,accounts:{}};
w.materialCustody.accounts[other.actorId]={actorId:other.actorId,rngState:1,held:{},history:[],lastOffer:null};
const gift=H.offer(s,{npcId:other.actorId,item:'clean_rations',quantity:3});
A.equal(gift.accepted,true);A.equal(s.player.inventory.clean_rations??0,0);
let account=w.materialCustody.accounts[other.actorId];
A.equal(account.held.clean_rations,3);
const rngFor=(accept)=>{
 for(let i=1;i<10000;i++){
  let x=(Math.imul(i,2654435761)>>>0)||1,y=x;y^=y<<13;y^=y>>>17;y^=y<<5;
  if(((y>>>0)/4294967296<.65)===accept)return x;
 }
 A.fail('Controlled independent choice seed');
};
account.rngState=rngFor(true);
const originalClock=s.world.minutes,originalPlayerRng=s.rngState,originalWorldRng=w.rngState;
const fed=Natal.recordProvision(s,event(Natal.PROVISION,provision));
A.equal(fed.provided,true);A.equal(fed.rationsSpent,1);A.equal(account.held.clean_rations,2);
A.equal(s.world.minutes,originalClock);A.equal(s.rngState,originalPlayerRng);A.equal(w.rngState,originalWorldRng);
const retry=event(Natal.PROVISION,{...provision,actualOpportunity:'Another description of the same local day and the same child provision opportunity.'});
reject(()=>Natal.recordProvision(s,retry),/already considered/);
E.advance(s,1440);attendance(other);account.rngState=rngFor(false);
const declined=Natal.recordProvision(s,event(Natal.PROVISION,provision));
A.equal(declined.provided,false);A.equal(declined.rationsSpent,0);A.equal(account.held.clean_rations,2);
A.equal(account.childProvisionReceipts.length,2);
const proof=H.privateHoldingEvidence(w,other.actorId).verifiedCurrentMaterials.find(x=>x.item==='clean_rations');
A.equal(proof.quantity,2);A.equal(proof.fullAcquisitionChain,true);
const provisioned=Natal.privateChild(s,out.childId);
A.equal(provisioned.development.materialProvisionObservations.length,2);
A.equal(provisioned.development.currentCareAndHealth,null);
A.equal(provisioned.development.careObservations.nourishment.outcome,'uncertain');
A.equal(Natal.verify(JSON.parse(JSON.stringify(s))),true);
const orphan=structuredClone(s);
orphan.table.realm.emergentPeople.natal.gestations[g.gestationSeal].development.pop();
A.equal(Natal.verify(orphan),false);
const missingMaterial=structuredClone(s);
delete missingMaterial.table.realm.materialCustody.accounts[other.actorId].childProvisionReceipts;
A.equal(Natal.verify(missingMaterial),false);
const badStock=structuredClone(s);badStock.table.realm.materialCustody.accounts[other.actorId].held.clean_rations++;
A.equal(Natal.verify(badStock),false);
const tamper=structuredClone(s),tr=tamper.table.realm.emergentPeople.natal.gestations[g.gestationSeal].development.at(-1);
tr.source.material.quantity=1;const {hash:oldSeal,...mb}=tr.source.material;tr.source.material.hash=hash(mb);tr.seal=hash(tr.source);
A.equal(Natal.verify(tamper),false);
console.log('P7 actual original child provision PASS: real voluntary gift, single custody choice, accepted expenditure and refusal, no forced ingestion, same-day duplicate guard and cross-owner replay.');
// A finite original witnessed local care base enables a real offscreen
// allocation on the existing chronological sixday, without a story event.
// The initial arrangement and food compatibility are controlled GM facts.
const World=require('../rules/world');
const arrangement={childId:out.childId,caregiverId:other.actorId,
 throughMinute:s.world.minutes+24*1440,
 actualCareBase:'An established sheltered local preparation and support base serves this particular child.',
 actualChildSupportContinuity:'The original child has a supported local care base for the explicitly bounded interval.',
 caregiverVoluntaryDecision:'The adult voluntarily agrees to consider provision for the child at this local base.',
 childAssentOrAgeAppropriateSupport:'The child agrees to the supported local arrangements in an age-appropriate manner.'};
const tooLong=event(Natal.DEPENDENCY,{...arrangement,throughMinute:s.world.minutes+31*1440});
reject(()=>Natal.recordArrangement(s,tooLong),/bounded child support/);
const agreed=Natal.recordArrangement(s,event(Natal.DEPENDENCY,arrangement));
A.equal(Natal.privateChild(s,out.childId).dependency.activeSupportArrangement.seal,agreed.arrangementSeal);
reject(()=>Natal.recordArrangement(s,eventPlaceholder()),/nonoverlapping/);
function eventPlaceholder(){return {witnessIndex:s.log.length-1};}
const begin=s.world.minutes,startDay=day();
const tick=World.calendarTicks(startDay,12,w.calendarAnchor||null).sixdays[0];
A.ok(tick>startDay);
const nextRng=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)||0x45aef127;};
let stockSeed;
for(let i=1;i<10000;i++){
 const seed=(Math.imul(i,2654435761)>>>0)||1,first=nextRng(seed),second=nextRng(first);
 if(first/4294967296>=.7&&second/4294967296<.65){stockSeed=seed;break;}
}
A.ok(stockSeed);account.rngState=stockSeed;
// Controlled initial ordinary fatigue ensures this adult rests rather than
// taking a risky work action on the next original sixday; no forced care.
other.fatigue=80;
const beforeIndependent=account.childProvisionReceipts.length;
World.advance(s,tick-startDay);
A.equal(s.world.minutes,begin+(tick-startDay)*1440);
const offscreen=Natal.privateChild(s,out.childId).dependency.originalSixdayProvisions;
A.equal(offscreen.length,1);A.equal(offscreen[0].day,tick);
A.equal(offscreen[0].provided,true);A.equal(offscreen[0].rationsSpent,1);
account=w.materialCustody.accounts[other.actorId];
A.equal(account.childProvisionReceipts.length,beforeIndependent+1);
const last=account.childProvisionReceipts.at(-1);
A.equal(last.remainingOwned,last.heldBefore-1);
A.equal(account.held.clean_rations??0,last.remainingOwned);
A.equal(s.log.some(e=>e.details?.origin===Natal.OFFSCREEN),false);
A.equal(Natal.privateChild(s,out.childId).development.currentCareAndHealth,null);
A.equal(Natal.privateChild(s,out.childId).development.currentLocation,null);
A.equal(Natal.verify(JSON.parse(JSON.stringify(s))),true);
const fakeTick=structuredClone(s),ar=fakeTick.table.realm.emergentPeople.natal.gestations[g.gestationSeal].dependency.at(-1);
ar.source.day++;ar.seal=hash(ar.source);A.equal(Natal.verify(fakeTick),false);
const noCalendar=structuredClone(s);noCalendar.table.calendar.sixdays=noCalendar.table.calendar.sixdays.filter(x=>x!==tick);
A.equal(Natal.verify(noCalendar),false);
const noArrangement=structuredClone(s);delete noArrangement.table.realm.emergentPeople.natal.gestations[g.gestationSeal].dependency;
A.equal(Natal.verify(noArrangement),false);
const copyAtTick=structuredClone(s);copyAtTick.world.minutes=tick*1440;
const same=JSON.stringify(copyAtTick);
A.deepEqual(Natal.sixdayCare(copyAtTick,tick),{considered:0,provided:0,privateToGM:true,noIngestionOrHealthInferred:true});
A.equal(JSON.stringify(copyAtTick),same);
const ended=Natal.endArrangement(s,event(Natal.WITHDRAW,{childId:out.childId,caregiverId:other.actorId,
 arrangementSeal:agreed.arrangementSeal,actualEndEvidence:'The original voluntary support arrangement actually ends at this witnessed local meeting.'}));
A.equal(ended.recorded,true);A.equal(Natal.privateChild(s,out.childId).dependency.activeSupportArrangement,null);
const nextDay=World.calendarTicks(day(),12,w.calendarAnchor||null).sixdays[0];
World.advance(s,nextDay-day());
A.equal(Natal.privateChild(s,out.childId).dependency.originalSixdayProvisions.length,1);
A.equal(Natal.verify(s),true);
console.log('P7 original chronological sixday care PASS: finite voluntary support base, actual independent presence and ration ownership, no synthetic witness, one real allocation, duplicate replay and withdrawal.');
E.advance(s,15*365*1440);
const mature=Natal.privateChild(s,out.childId);
A.equal(mature.development.age.ageYears,18);
A.equal(mature.development.age.lifeBand,'adult age; adult life handoff not established');
A.equal(t.people[out.childId.slice(9)],undefined);A.equal(mature.career,null);
A.equal(mature.activePhysicalCapability,null);A.equal(JSON.stringify(mature.inheritance),inherited);
A.equal(Natal.verify(s),true);
console.log('P7 childhood source PASS: actual care, uncertainty, self-directed partial observation, age model, original private dossier, no adult scheduler, no free progression, tamper rejection.');
console.log('P7 witnessed human natal records PASS: original adult founders, voluntary source, original elapsed time, unique newborn identity, actual grouped/genetic inheritance, no adult scheduler, replay and tamper rejection.');
