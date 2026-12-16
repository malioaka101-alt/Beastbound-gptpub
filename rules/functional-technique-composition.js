'use strict';
// Functional composition extends existing native action owners. A descriptor
// specifies an authored operating envelope, not a new effect resolver.
// All time, rolls, pressure, actual support, resource debits and consequences
// remain in the native owner. Historic composition checks must not recurse
// into the owner whose record is currently being verified.
const Crypto=require('node:crypto'),B=require('./build');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const keys=(p,expected)=>!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).sort().join('|')===expected;
const specs={
 rift_fold:{system:'rift',family:'movement',fn:'move',minimum:3,
  shape:p=>keys(p,'maxDistanceMetres|support')&&int(p.maxDistanceMetres,1,12)&&['independent','weave-assisted','domain-assisted'].includes(p.support),
  normalize:p=>({maxDistanceMetres:p.maxDistanceMetres,support:p.support}),
  matches:(p,a)=>int(a.distance,1,p.maxDistanceMetres)&&(p.support==='independent'||p.support==='weave-assisted'&&a.weaveMitigation===1&&typeof a.weaveReceiptSeal==='string'||p.support==='domain-assisted'&&a.domainMitigation===2&&typeof a.domainReceiptSeal==='string'),
  source:s=>{const q=s.player.rift?.foldProof,row=s.table?.riftFoldSteps?.attempts?.find(x=>x.seal===q?.firstSuccessSeal);return row?.source?.success&&hash(row.source)===row.seal?{learnedSeal:row.seal,learnedMinute:row.source.minute+row.source.minutes}:null;}},
 rift_weave:{system:'rift',family:'control',fn:'ward',minimum:4,
  shape:p=>keys(p,'maxAreaSquareMetres|maxSupportMinutes|mode')&&int(p.maxAreaSquareMetres,1,12)&&int(p.maxSupportMinutes,30,360)&&['reinforce','redirect','reshape'].includes(p.mode),
  normalize:p=>({mode:p.mode,maxAreaSquareMetres:p.maxAreaSquareMetres,maxSupportMinutes:p.maxSupportMinutes}),
  matches:(p,a)=>a.mode===p.mode&&int(a.area,1,p.maxAreaSquareMetres)&&int(a.duration,30,p.maxSupportMinutes),
  source:s=>{const q=s.player.rift?.weaveProof,row=s.table?.realm?.boundaryWeaves?.attempts?.find(x=>x.seal===q?.firstSuccessSeal);return row?.source?.success&&hash(row.source)===row.seal?{learnedSeal:row.seal,learnedMinute:row.source.startMinute+row.source.minutes}:null;}},
 soul_stabilize:{system:'soul',family:'restoration',fn:'mend',minimum:4,
  shape:p=>keys(p,'maxMinutes|minInstability')&&int(p.maxMinutes,15,480)&&int(p.minInstability,1,99),
  normalize:p=>({maxMinutes:p.maxMinutes,minInstability:p.minInstability}),
  matches:(p,a)=>int(a.minutes,15,p.maxMinutes)&&int(a.before,1,100-p.minInstability),
  source:s=>soulRoot(s,4)},
 soul_pulse:{system:'soul',family:'control',fn:'ward',minimum:6,
  shape:p=>keys(p,'maxMinutes|maxRadiusMetres')&&int(p.maxMinutes,5,60)&&int(p.maxRadiusMetres,1,100000),
  normalize:p=>({maxMinutes:p.maxMinutes,maxRadiusMetres:p.maxRadiusMetres}),
  matches:(p,a)=>int(a.minutes,5,p.maxMinutes)&&int(a.radius,1,p.maxRadiusMetres),
  source:s=>soulRoot(s,6)}
};
function soulRoot(s,phase){const row=s.table?.soulArchitecture?.higher?.records?.[phase]?.transition;
 return row?.source&&row.seal===hash(row.source)?{learnedSeal:row.seal,learnedMinute:row.source.minute+row.source.minutes}:null;}
function normalize(system,properties){
 const x=properties,sp=specs[x?.effect];
 if(!keys(x,'effect|limits')||!sp||sp.system!==system||!sp.shape(x.limits))throw Error('Actual functional composition properties outside supported source envelope');
 return {effect:x.effect,limits:sp.normalize(x.limits)};
}
function proposal(p,properties){
 const x=normalize(p.system,properties),sp=specs[x.effect];
 if(p.medium!=='technique'||p.function!==sp.fn||p.magnitude!==0||!['variant','novel'].includes(p.novelty)||p.strikeProperties||p.wardProperties||p.senseProperties||p.bodyProperties)
  throw Error('Functional composition must match its actual original effect family');
 return x;
}
function root(s,p){
 const x=normalize(p.system,p.functionalProperties),sp=specs[x.effect],r=sp.source(s);
 if(s.mechanicsVersion!==2||!r||!int(r.learnedMinute,0,s.world.minutes))throw Error('Actual earlier native functional effect required');
 return {techniqueId:x.effect,learnedSeal:r.learnedSeal,learnedMinute:r.learnedMinute,system:sp.system};
}
function capacity(s,r,law){
 const p=law.properties,sp=specs[p.effect];
 if(sp.system==='rift'){
  require('./rift-early-capability').permanent(s);
  if(s.player.rift.step<sp.minimum||!require('./rift-fold-step').verify(s)||p.effect==='rift_weave'&&!require('./rift-boundary-weaving').verify(s))
   throw Error('Actual formed spatial architecture and function required');
  if(p.effect==='rift_fold'&&p.limits.support!=='independent'){
   const minimum=p.limits.support==='weave-assisted'?4:8;
   if(s.player.rift.step<minimum)throw Error('Actual supporting spatial architecture required');
  }
 }else{
  require('./soul-early-capability').permanent(s);
  if(s.player.soul.phase<sp.minimum||!require('./soul-higher-architecture').verify(s))throw Error('Actual formed spiritual architecture required');
  if(p.effect==='soul_pulse'&&p.limits.maxRadiusMetres>s.table.soulArchitecture.higher.records[6].source.measuredRangeMetres)
   throw Error('Actual witnessed Soul Domain range exceeded');
 }
 if(!eq(root(s,{system:r.system,functionalProperties:p}),r))throw Error('Original functional source differs');
}
function law(r,p){
 const x=normalize(r.system,p),sp=specs[x.effect];
 if(x.effect!==r.techniqueId)throw Error('Functional effect does not match learned root');
 return {resource:r.system==='soul'?'soul':'stamina',skill:r.system==='soul'?'cultivation':'arcana',attribute:r.system==='soul'?'wis':'int',
  energy:r.system==='soul'?2:0,stamina:1,baseDC:16,mode:'composed',extraEnergy:0,extraStamina:0,modifierDelta:0,damageDelta:0,
  properties:x,classification:{family:sp.family,delivery:'native-contextual-function',effectMagnitude:0,effectGrade:B.effectGrade(0),notAProgressionRank:true}};
}
// Witness marker must carry the exact earned source, not just the name.
// No extra modifiers or numerical effect are generated here.
function match(s,effect,a,minute){
 const mark=a.witness?.details?.personalFunctionalDesign;
 if(mark===undefined)return null;
 if(s.mechanicsVersion!==2||!keys(mark,'id|sourceSeal')||typeof mark.id!=='string'||typeof mark.sourceSeal!=='string')throw Error('Actual exact authored functional design required');
 const E=require('../engine'),clock={world:{minutes:minute}};
 if(a.witness.day!==E.day(clock)||a.witness.time!==E.clock(clock))throw Error('Actual current functional composition witness required');
 const e=require('./creation-design').earnedPersonal(s,mark.id),v=e.candidateVariation;
 if(e.usableAdapter!=='native-functional-composition'||e.properties.effect!==effect||v.sourceSeal!==mark.sourceSeal||v.learnedAtMinute>minute||!specs[effect].matches(e.properties.limits,a))
  throw Error('Actual context outside earned functional composition envelope');
 return {id:e.id,sourceSeal:v.sourceSeal,properties:e.properties};
}
function verify(s,effect,a,minute){try{const x=match(s,effect,a,minute);return x?eq(x,a.personalFunctionalComposition):a.personalFunctionalComposition===undefined;}catch{return false;}}
module.exports={normalize,proposal,root,capacity,law,match,verify};
