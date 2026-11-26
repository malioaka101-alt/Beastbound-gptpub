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
console.log('P7 witnessed human natal records PASS: original adult founders, voluntary source, original elapsed time, unique newborn identity, actual grouped/genetic inheritance, no adult scheduler, replay and tamper rejection.');
