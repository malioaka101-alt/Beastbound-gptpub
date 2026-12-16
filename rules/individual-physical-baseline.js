'use strict';
// #189 D14 baseline candidate v1. Fictional model calibration, NOT
// empirical clinical data or a witnessed physical measurement. Original
// mundane founding attributes only; potential and names do not add force.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),Age=require('../scripts/age-lived-history');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const FIELDS=['str','dex','con','int','wis','cha'];
const REF=Object.freeze({force:['force',400n],speed:['speed',8000n],acceleration:['acceleration',4000n],
 latency:['elapsed',200000n],impactTolerance:['impact-work',1000000n],endurance:['elapsed',600000000n]});
const LINKS=Object.freeze({force:'str',speed:'dex',acceleration:'dex',latency:'dex',impactTolerance:'con',endurance:'con'});
// Per-mille mature reference factors for the EXISTING mundane attribute
// scale. This is a bounded candidate, not evidence that a score measures N.
function factor(n){if(!Number.isInteger(n)||n<1||n>20)throw Error('Original mundane founding attributes required');return 1000+(n-10)*50;}
function reference(attributes){
 if(!attributes||FIELDS.some(k=>!Number.isInteger(attributes[k])||attributes[k]<1||attributes[k]>20))
  throw Error('Original mundane founding attributes required');
 return Object.fromEntries(Object.entries(REF).map(([k,[kind,n]])=>{
  const f=BigInt(factor(attributes[LINKS[k]]));
  return [k,Q.make(kind,k==='latency'?(n*1000n+f-1n)/f:n*f/1000n)];
 }));
}
function record(identity,grouped,attributes,lifeSeal=null){
 if(!require('./grouped-potential').verifyFounder(grouped,identity))throw Error('Verified original founding identity required');
 const source={origin:'beastbound:individual-physical-baseline:v2',calibrationVersion:1,
  actorId:identity.actorId,individualOriginHash:identity.originHash,groupedSeal:grouped.seal,lifeSeal,
  foundingAttributes:Object.fromEntries(FIELDS.map(k=>[k,attributes[k]]))};
 const r={version:2,source,matureReference:reference(source.foundingAttributes),modelledNotMeasured:true};
 return {...r,seal:hash(r)};
}
// Deliberately separate age-dependent model from the immutable mature
// reference. Unknown/infant locomotor development isn't replaced by zero
// speed or pretend healthy adult capability. Age alone cannot certify health.
const GROWTH=Object.freeze([[3,200,400],[6,350,600],[10,550,800],[12,650,850],[16,900,950],[18,1000,1000],
 [45,1000,1000],[65,850,900],[85,600,700],[120,250,400]]);
function ageFactors(age){
 if(!Number.isInteger(age)||age<0||age>120)throw Error('Unsupported actual age');
 if(age<3)return null;
 for(let i=1;i<GROWTH.length;i++)if(age<=GROWTH[i][0]){
  const [lo,f,v]=GROWTH[i-1],[hi,g,w]=GROWTH[i];
  return {load:f+Math.trunc((g-f)*(age-lo)/(hi-lo)),movement:v+Math.trunc((w-v)*(age-lo)/(hi-lo))};
 }
 throw Error('Unsupported actual age');
}
function atAge(mature,age){
 const a=ageFactors(age);if(!a)return null;
 return Object.fromEntries(Object.entries(REF).map(([k,[kind]])=>{
  const n=Q.validate(mature[k]),f=BigInt(['speed','acceleration','latency'].includes(k)?a.movement:a.load);
  return [k,Q.make(kind,k==='latency'?(n*1000n+f-1n)/f:n*f/1000n)];
 }));
}
function player(s,identity,grouped,r){
 const life=s.player.livedYears;
 if(!Age.verify(life)||!r||r.source?.lifeSeal!==life.seal||
  JSON.stringify(r)!==JSON.stringify(record(identity,grouped,r.source.foundingAttributes,life.seal)))
  throw Error('Original candidate physical founding record is not verified');
 const day=Math.floor(s.world.minutes/1440),age=life.age+(day>=life.nextBirthdayInDays?1+Math.floor((day-life.nextBirthdayInDays)/365):0);
 if(s.player.age!==age)throw Error('Actual age requires original birthday synchronization');
 return {modelledNotMeasured:true,age,matureReference:r.matureReference,ageAdjustedReference:age<=120?atAge(r.matureReference,age):null,
  excludesSubsequentMundaneTraining:true,excludesCongenitalAndCurrentCondition:true};
}
module.exports=Object.freeze({record,reference,ageFactors,atAge,player});
