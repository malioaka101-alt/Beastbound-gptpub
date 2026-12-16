'use strict';
// Candidate XIII. A small FOOD-derived extra mechanical allotment,
// not total nutrition, Qi, Mana, Stamina, or a universal heat law.
// Derive assimilation from original completed meal receipts, with no
// caller credit, stored-food duplication, rest refill or retroactive
// use of food that had not yet been assimilated.
const Q=require('./typed-quantity'),P=require('./congenital-phenotype');
const CAPACITY=60000n,TRANCHE=7500n,INTERVAL=30,TRANCHES=4,DEPLETED=15000n;
const amount=x=>Q.make('impact-work',x);
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function eligible(p){return P.tidalMarrow(p)&&p.loci.filter(x=>x.expression==='expressed').length===1;}
function schedule(meals){
 return meals.flatMap(r=>Array.from({length:TRANCHES},(_,i)=>({
  minute:r.source.finished+INTERVAL*(i+1),mealSeal:r.seal,portion:i+1
 }))).sort((a,b)=>a.minute-b.minute||a.mealSeal.localeCompare(b.mealSeal)||a.portion-b.portion);
}
function start(meals){return {schedule:schedule(meals),cursor:0,minute:-1,stored:0n,assimilated:0n,overflow:0n,spent:0n};}
function advance(bank,minute){
 if(!Number.isSafeInteger(minute)||minute<bank.minute)throw Error('Original marrow assimilation chronology required');
 while(bank.cursor<bank.schedule.length&&bank.schedule[bank.cursor].minute<=minute){
  bank.assimilated+=TRANCHE;
  const room=CAPACITY-bank.stored,accepted=room<TRANCHE?room:TRANCHE;
  bank.stored+=accepted;bank.overflow+=TRANCHE-accepted;bank.cursor++;
 }
 bank.minute=minute;
 return bank;
}
function debit(bank,spend){
 if(typeof spend!=='bigint'||spend<0n||spend>bank.stored)throw Error('Actual finite marrow storage insufficient');
 bank.stored-=spend;bank.spent+=spend;
 if(bank.assimilated!==bank.stored+bank.spent+bank.overflow)throw Error('Marrow allocation conservation differs');
}
function snapshot(bank){
 return {capacity:amount(CAPACITY),stored:amount(bank.stored),assimilated:amount(bank.assimilated),
  spent:amount(bank.spent),unretained:amount(bank.overflow),depleted:bank.stored<DEPLETED,
  retainedLoadPermille:bank.stored<DEPLETED?750:1000,
  pendingAssimilation:amount(BigInt(bank.schedule.length-bank.cursor)*TRANCHE),
  actualTotalNutrition:null,actualBodyTemperature:null,noQiManaOrStaminaRefill:true};
}
function supportedLoad(stored,load){
 if(!load||Object.keys(load).sort().join('|')!=='actualBoneLoadObservation|assessedFilledMarrowLimit|skeletalLoadSupported'||
  !prose(load.actualBoneLoadObservation)||load.skeletalLoadSupported!==true||
  load.assessedFilledMarrowLimit?.kind!=='force')throw Error('Actual local skeletal support observation required for marrow load');
 const n=Q.validate(load.assessedFilledMarrowLimit);
 if(n<=0n)throw Error('Actual positive local skeletal support required');
 return stored<DEPLETED?n*750n/1000n:n;
}
function solve(bank,heat,b,d){
 const f=Q.validate(d.measuredUnrefinedForce),r=Q.validate(d.resistance),travel=Q.validate(d.distance);
 if(d.measuredUnrefinedForce.kind!=='force'||d.resistance.kind!=='force'||d.distance.kind!=='distance'||f<=0n||r<=0n||travel<=0n||travel>1000n)
  throw Error('Actual bounded marrow-supported resistive stroke required');
 const limit=supportedLoad(bank.stored,d.tidalMarrowLoad),extra=r>f?r-f:0n,work=extra*travel,input=work*2n;
 // For a controlled safe operation, the whole interval must remain
 // supported even when release crosses the depleted condition threshold.
 const after=bank.stored-input;
 if(r>limit||after>=0n&&r>supportedLoad(after,d.tidalMarrowLoad))
  throw Error('Actual depleted marrow skeletal load limit exceeded');
 if(extra>f/4n||input>bank.stored||work>b.headroom)
  throw Error('Actual additional marrow allocation or thermal headroom insufficient');
 return {extraForce:Q.make('force',extra),distance:Q.make('distance',travel),
  additionalMechanicalWork:amount(work),allotmentSpent:amount(input),additionalHeat:amount(work),
  marrow:{before:amount(bank.stored),after:amount(after),skeletalLoadLimit:Q.make('force',limit),
   depletedAfter:after<DEPLETED,ordinaryLoadOnly:extra===0n}};
}
module.exports=Object.freeze({CAPACITY,TRANCHE,INTERVAL,TRANCHES,DEPLETED,eligible,start,advance,debit,snapshot,supportedLoad,solve});
