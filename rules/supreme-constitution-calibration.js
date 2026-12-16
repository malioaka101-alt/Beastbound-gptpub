'use strict';
// D20 isolated mathematical calibration only. NOT a birth owner, registry,
// gameplay command, or permission to assign a Supreme to any existing actor.
// Population and compatibility are controlled test parameters until the
// original human/sapient birth and demographic sources can authenticate them.
const Crypto=require('node:crypto');
const DOMAIN='beastbound:supreme-calibration:v1',SPACE=1n<<64n;
const CATALOGUE=Object.freeze([
 ['ninefold-celestial-meridian','meridian','Nine Rivers Ascending'],
 ['genesis-star-core','arcane','The Unwritten Constellation'],
 ['imperial-eternal-soul','soul','The Court of Silent Echoes'],
 ['primordial-titan-physique','body','The Earth Remembers'],
 ['primordial-origin-matrix','origin','The Living Mosaic'],
 ['horizonless-spatial-heart','rift','The Sky of Broken Horizons'],
 ['worldsong-resonance','bond','The Chorus of the Wild'],
 ['thousand-revelation-mind','comprehension','The Thousandfold Reflection']
].map(([id,channel,apparition])=>Object.freeze({id,channel,apparition})));
function identity(x){
 if(!x||Object.keys(x).sort().join('|')!=='actorId|birthSourceHash|seed'||
 !Number.isSafeInteger(x.seed)||x.seed<1||x.seed>0xffffffff||
 typeof x.actorId!=='string'||! /^[a-zA-Z0-9:_-]{1,160}$/.test(x.actorId)||
 typeof x.birthSourceHash!=='string'||! /^[a-f0-9]{64}$/.test(x.birthSourceHash))
 throw Error('Stable calibration birth identity required');
}
function draw(x,label,n){
 const divisor=BigInt(n),limit=SPACE-SPACE%divisor;
 for(let retry=0;retry<128;retry++){
  const raw=Crypto.createHash('sha256').update(JSON.stringify([DOMAIN,String(x.seed),x.actorId,x.birthSourceHash,label,retry])).digest().readBigUInt64BE(0);
  if(raw<limit)return Number(raw%divisor);
 }
 throw Error('Supreme calibration rejection sampling exhausted');
}
function assess(x,{compatibleBirthsPerGeneration=null,compatibleTemplates=[]}={}){
 identity(x);
 if(!Array.isArray(compatibleTemplates)||new Set(compatibleTemplates).size!==compatibleTemplates.length||
 compatibleTemplates.some(id=>!CATALOGUE.some(t=>t.id===id)))throw Error('Known distinct compatible supreme templates required');
 const options=CATALOGUE.filter(t=>compatibleTemplates.includes(t.id));
 const base={scope:'isolated-mathematical-calibration-only',identity:{...x},compatibleBirthsPerGeneration,compatibleTemplates:options.map(t=>t.id),noBirthCreated:true,noPhenotypeOrApparitionCreated:true};
 if(compatibleBirthsPerGeneration===null)return {...base,status:'uncalibrated-population',selected:null};
 if(!Number.isSafeInteger(compatibleBirthsPerGeneration)||compatibleBirthsPerGeneration<1)throw Error('Positive safe integer compatible demographic birth count required');
 if(!options.length)return {...base,status:'no-compatible-template',selected:null};
 // Single categorical draw for the whole supreme tier. The denominator
 // describes *compatible* births, not all births or one roll per template.
 const win=draw(x,'supreme-incidence',compatibleBirthsPerGeneration)===0;
 return {...base,status:win?'candidate-selection':'not-selected',selected:win?options[draw(x,'supreme-template',options.length)].id:null};
}
module.exports=Object.freeze({CATALOGUE,assess});
