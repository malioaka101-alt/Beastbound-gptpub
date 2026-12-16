'use strict';
// One exact fractional carry for isolated v2 completed local actions and
// encounters. Existing integer-minute owners keep the carry unchanged.
// Historical tacticalClockCarry remains the serialized compatibility key;
// no second clock, no rewritten original receipts, no added tick.
const Q=require('./typed-quantity'),Crypto=require('node:crypto');
const MINUTE=60000000n,MAX=480n*MINUTE,ZERO=Q.make('elapsed','0'),
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function value(q){if(q?.kind!=='elapsed')throw Error('Exact elapsed time required');return Q.validate(q);}
function split(carry,elapsed){
 const c=value(carry),e=value(elapsed);
 if(c>=MINUTE||e>MAX)throw Error('Invalid local world clock interval');
 const total=c+e;return {minutes:Number(total/MINUTE),remainder:Q.make('elapsed',total%MINUTE)};
}
// Exact position within the ONE shared world clock, without advancing it.
// Keep minute buckets for original long-duration owners, plus the carry
// for successive committed contact events in the same integer minute.
function point(started,carry,elapsed){
 if(!Number.isSafeInteger(started)||started<0)throw Error('Original world minute required');
 const z=split(carry,elapsed),minute=started+z.minutes;
 if(!Number.isSafeInteger(minute))throw Error('World time exceeds supported range');
 return {minute,subMinute:z.remainder};
}
function absolute(point){
 if(!point||Object.keys(point).sort().join('|')!=='minute|subMinute'||!Number.isSafeInteger(point.minute)||point.minute<0)
  throw Error('Exact shared clock point required');
 const x=value(point.subMinute);
 if(x>=MINUTE)throw Error('Invalid shared clock subminute');
 return BigInt(point.minute)*MINUTE+x;
}
function comparePoints(a,b){const x=absolute(a),y=absolute(b);return x<y?-1:x>y?1:0;}
function window(started,carry,from,to){
 if(value(to)<=value(from))throw Error('Positive original committed interval required');
 const start=point(started,carry,from),end=point(started,carry,to);
 return {start,end,elapsed:Q.subtract(to,from)};
}
function read(s){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate shared world clock required');
 const fights=s.table.tacticalEncounterHistory||[],locals=s.table.localPhysicalApplications||[],independent=s.table.independentLocalPhysicalApplications||[];
 if(!Array.isArray(fights)||!Array.isArray(locals)||!Array.isArray(independent)||fights.length>4096||locals.length>4096||independent.length>4096)
  throw Error('Invalid shared clock source histories');
 let carry=ZERO,end=-1,ordinal=0;
 const later=[],seen=new Set();
 function accept(row,kind){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||seen.has(row.seal)||!Number.isSafeInteger(x.started)||x.started<end||
   !Number.isSafeInteger(x.finished)||x.finished>s.world.minutes||!eq(x.carryBefore,carry))
   throw Error('Unverified shared world clock chronology');
  if(kind==='local'&&(x.elapsed?.kind!=='elapsed'||value(x.elapsed)<=0n||
   !eq(x.elapsed,x.witness?.details?.episodeElapsed)||!eq(x.carryBefore,x.witness?.details?.worldSubMinute)))
   throw Error('Exact local world episode differs from source');
  const z=split(carry,x.elapsed);
  if(kind==='tactical'&&value(x.elapsed)>200000000n||x.finished!==x.started+z.minutes||!eq(x.carryAfter,z.remainder))
   throw Error('Unverified shared world time conservation');
  carry=z.remainder;end=x.finished;seen.add(row.seal);
 }
 let numbered=false;
 for(const row of fights){
  const x=row?.source;
  if(x?.clockOrdinal===undefined){
   if(numbered)throw Error('Legacy encounter cannot follow shared-clock encounters');
   accept(row,'tactical');
  }else{numbered=true;later.push({row,kind:'tactical'});}
 }
 for(const row of locals){
  const x=row?.source;
  if(x?.clockOrdinal!==undefined)later.push({row,kind:'local'});
  else if(x?.witness?.details?.episodeElapsed!==undefined||x?.carryBefore!==undefined||x?.carryAfter!==undefined)
   throw Error('Fractional local receipt requires shared ordering');
 }
 for(const row of independent){
  const x=row?.source;
  if(!x||typeof x.accepted!=='boolean'||row.seal!==hash(x))throw Error('Unverified independent clock receipt');
  if(x.accepted){if(x.clockOrdinal===undefined)throw Error('Independent movement requires shared ordering');later.push({row,kind:'local'});}
  else if(x.clockOrdinal!==undefined||x.elapsed!==undefined||x.finished!==x.started)throw Error('Refusal cannot consume movement time');
 }
 later.sort((a,b)=>a.row.source.clockOrdinal-b.row.source.clockOrdinal);
 for(const {row,kind} of later){
  if(row.source.clockOrdinal!==++ordinal)throw Error('Missing or duplicate shared world clock ordinal');
  accept(row,kind);
 }
 if(!eq(s.table.tacticalClockCarry??ZERO,carry))throw Error('Unverified shared world clock remainder');
 return {carry,nextOrdinal:ordinal+1};
}
function plan(s,elapsed){
 const x=read(s),z=split(x.carry,elapsed);
 return {clockOrdinal:x.nextOrdinal,elapsed,carryBefore:x.carry,carryAfter:z.remainder,minutes:z.minutes};
}
module.exports=Object.freeze({MINUTE,split,point,comparePoints,window,read,plan});
