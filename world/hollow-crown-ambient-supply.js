'use strict';
// Staged IX environmental stock owner. Internal integration boundary only;
// no public action or personal reserve mutation here. The eventual actual
// action owner must verify the actor, coupling, action and detached debit
// and commit both owners in its enclosing atomic transaction.
const C=require('../rules/core'),H=require('../rules/arcane-hollow-crown'),
 Crypto=require('node:crypto'),hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const ORIGIN='candidate-shared-hollow-crown-ambient-stock-v1',KEY='candidateHollowCrownAmbientSupply',MAX=4096;
const rows=s=>s.table?.[KEY]??[];
// A different interface of the same physical network cannot create a
// second stock. Until independently proved topology migration and multiple
// networks at one site exist, one canonical topology is supported per site.
function physical(n){return {site:n.site,region:n.region,nodes:n.topology.nodes,edges:n.topology.edges};}
function read(s){
 if(s?.mechanicsVersion!==2)throw Error('Original isolated candidate ambient stock required');
 const list=rows(s),sites=new Map(),windows=new Map(),actions=new Set(),observations=new Set();let last=0,previous=null;
 if(!Array.isArray(list)||list.length>MAX)throw Error('Bounded original ambient stock history required');
 for(const row of list){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==ORIGIN||x.previous!==previous||!int(x.minute,last,s.world.minutes))
   throw Error('Original ambient stock chronology differs');
  if(x.kind==='observation'){
   const w=x.witness,site=w?.details?.location;
   // Reconstruct the archived original witness at its actual historical
   // site/time. It is copied at entry, not synthesized from a stock value.
   const view={...s,world:{...s.world,minutes:x.minute,location:site},log:[w]};
   const expected=H.window(view,w),q=expected.source,n=q.network,identity=physical(n),old=sites.get(site);
   if(!eq(expected,x.window)||observations.has(q.witnessHash)||windows.has(expected.seal)||
    x.site!==site||!eq(x.physical,identity)||
    old&&(!eq(old.physical,identity)||x.minute<=old.window.source.validThroughMinute||q.availableAmbientMana>old.remaining)||
    x.previousWindowSeal!==(old?.window.seal??null)||x.before!==(old?.remaining??null)||
    x.after!==q.availableAmbientMana||x.observedLoss!==(old?old.remaining-q.availableAmbientMana:0))
    throw Error('Original ambient observation cannot duplicate, replace or replenish existing stock');
   const v={physical:identity,window:expected,debits:[],remaining:x.after};
   sites.set(site,v);windows.set(expected.seal,v);observations.add(q.witnessHash);
  }else if(x.kind==='delivery'){
   const v=windows.get(x.windowSeal),d=x.debit?.source;
   if(!v||sites.get(v.physical.site)!==v||x.site!==v.physical.site||d?.minute!==x.minute||
    actions.has(d.actionSeal)||x.before!==v.remaining||x.after!==d.ambientAfter)
    throw Error('Original active ambient stock and unique action required');
   const next=[...v.debits,x.debit],result=H.replay(v.window,next);
   if(result.remaining!==x.after)throw Error('Original ambient stock expenditure differs');
   v.debits=next;v.remaining=result.remaining;actions.add(d.actionSeal);
  }else throw Error('Unknown original ambient stock operation');
  last=x.minute;previous=row.seal;
 }
 return {sites,windows,actions,last,previous};
}
function append(s,x){
 const list=rows(s);
 if(list.length>=MAX)throw Error('Original ambient stock archive limit');
 const source={origin:ORIGIN,previous:list.at(-1)?.seal??null,...x};
 const row={source,seal:hash(source)};
 (s.table[KEY]||=[]).push(row);read(s);return row;
}
function observe(s,{witnessIndex,...extra}={}){
 return C.atomic(s,t=>{
  if(Object.keys(extra).length||!int(witnessIndex,0,t.log.length-1)||t.battle||t.encounter||t.table?.activeTacticalPursuit)
   throw Error('Safe original current ambient observation required');
  const prior=read(t),witness=structuredClone(t.log[witnessIndex]),window=H.window(t,witness),q=window.source,
   site=q.network.site,identity=physical(q.network),old=prior.sites.get(site);
  if(old&&(!eq(old.physical,identity)||q.startMinute<=old.window.source.validThroughMinute||q.availableAmbientMana>old.remaining))
   throw Error('Original ambient observation cannot duplicate, replace or replenish existing stock');
  return append(t,{kind:'observation',minute:q.startMinute,site,physical:identity,witness,window,
   previousWindowSeal:old?.window.seal??null,before:old?.remaining??null,after:q.availableAmbientMana,
   observedLoss:old?old.remaining-q.availableAmbientMana:0});
 });
}
function current(s,site=s.world.location){
 const v=read(s).sites.get(site);
 if(!v||s.world.minutes>v.window.source.validThroughMinute)return null;
 return structuredClone({window:v.window,debits:v.debits,remaining:v.remaining});
}
// Internal stock-side commit only. The incoming receipt is the result of
// the staged planner, not proof of a real character action. Do not expose
// this function through rule dispatch or use it without a joint owner.
function commitPrepared(s,{windowSeal,debit,expectedRemaining,...extra}={}){
 return C.atomic(s,t=>{
  const prior=read(t),v=prior.sites.get(t.world.location),d=debit?.source;
  if(Object.keys(extra).length||!v||v.window.seal!==windowSeal||!d||d.minute!==t.world.minutes||
   d.site!==t.world.location||t.world.minutes>v.window.source.validThroughMinute||
   v.remaining!==expectedRemaining||prior.actions.has(d.actionSeal))
   throw Error('Original active ambient stock, fresh balance and unique action required');
  const next=H.replay(v.window,[...v.debits,debit]);
  return append(t,{kind:'delivery',minute:t.world.minutes,site:d.site,windowSeal,
   before:v.remaining,after:next.remaining,debit:structuredClone(debit)});
 });
}
module.exports=Object.freeze({ORIGIN,KEY,read,observe,current,commitPrepared});
