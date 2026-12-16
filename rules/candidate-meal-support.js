'use strict';
// #189 isolated candidate: a real ordinary meal uses the original item
// stock and time. Recent consumption is NOT a complete nutrition model.
// No free healing, heat clearance, Stamina refill or second energy pool.
const Crypto=require('node:crypto'),E=require('../engine'),U=require('./unified'),C=require('./core'),W=require('./world');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const SOURCE='candidate-original-ration-consumption-v2',MINUTES=15,WINDOW=360;
function identity(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate meal owner required');
 require('./character').candidatePhenotype(s);
 return s.player.capabilityProfile.grouped.source.actorId;
}
function read(s){
 const actorId=identity(s),rows=s.table?.candidateMeals||[];
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid original meal history');
 let last=-1,source=null;
 for(const r of rows){
  const x=r?.source;
  if(!x||r.seal!==hash(x)||x.origin!==SOURCE||x.actorId!==actorId||
   !Object.hasOwn(E.LOCATIONS,x.location)||!Number.isSafeInteger(x.started)||x.started<0||
   x.started<last||x.finished!==x.started+MINUTES||x.finished>s.world.minutes||
   x.item!=='clean_rations'||x.amount!==1||
   !Number.isInteger(x.before)||x.before<1||x.before>100000||x.after!==x.before-1)
   throw Error('Unverified original ration consumption');
  last=x.finished;source=x;
 }
 const age=source?s.world.minutes-source.finished:null;
 return {lastMealMinute:source?.finished??null,minutesSinceMeal:age,
  recentMealSupportPermille:age===null?null:Math.max(0,Math.floor((WINDOW-age)*1000/WINDOW)),
  supportWindowMinutes:WINDOW,calibration:'candidate-meal-recency-not-total-nutrition',
  nutrition:null,thermalHeadroom:null,metabolicWorkBudget:null,
  consumedMeals:rows.length,noResourceRefill:true};
}
function eat(s,params={}){
 if(!params||typeof params!=='object'||Array.isArray(params)||Object.keys(params).length)
  throw Error('Ordinary meal uses one owned Clean Ration; no caller nutrition or energy value');
 const actorId=identity(s),history=read(s),c=s.table.combatants?.player,location=s.world.location;
 if(s.battle||s.encounter||!c||c.status!=='ok'||!Object.hasOwn(E.LOCATIONS,location))
  throw Error('A safe established scene and conscious person are required to eat');
 if(history.consumedMeals>=4096)throw Error('Original meal history requires reconciliation');
 // Candidate support does not stack consumed meals. Ordinary eating within
 // a fresh window is not forbidden; this narrow mechanical action cannot
 // improve that window until at least 60 minutes have passed.
 if(history.minutesSinceMeal!==null&&history.minutesSinceMeal<60)
  throw Error('Recent meal already establishes this candidate support; no repeated mechanical meal benefit');
 const items=U.planItems(s,{clean_rations:-1}),entry=items.entries[0],started=s.world.minutes;
 U.applyItems(s,items);
 E.advance(s,MINUTES);W.finalizeTime(s,started);U.sync(s,{source:'legacy'});
 const source={origin:SOURCE,actorId,location,started,finished:s.world.minutes,
  item:'clean_rations',amount:1,before:entry.before,after:entry.after};
 (s.table.candidateMeals||=[]).push({source,seal:hash(source)});
 C.event(s,'world','You eat one of your owned Clean Rations.',{
  origin:SOURCE,consumed:1,elapsedMinutes:MINUTES,noAutomaticRecovery:true});
 return {consumed:'clean_rations',amount:1,minutes:MINUTES,
  mealSupport:read(s),noAutomaticRecovery:true};
}
module.exports=Object.freeze({SOURCE,MINUTES,WINDOW,read,eat});
