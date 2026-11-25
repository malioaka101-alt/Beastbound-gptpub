'use strict';
// Original independent offscreen biological experimentation. An existing
// actual territorial/movement opportunity, not passage of time, is required.
// The organ law owns the output; the individual alone pays and resolves it.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('../rules/core'),G=require('./beast-grouped-potential'),Bio=require('./bestiary'),Atlas=require('./atlas');
const ORIGIN='source-native-biological-experiment-v2',hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const routes=Object.freeze({
 mist:Object.freeze({organ:'Mist gland',action:['ordinary-territorial-life'],output:'bounded-local-mist',axis:'nativeControl',baseDC:12}),
 earth:Object.freeze({organ:'Stone-responsive tendon',action:['roamed-through-existing-habitat-link','relocated-to-adjacent-compatible-habitat'],output:'controlled-elastic-landing',axis:'organIntegration',baseDC:13})
});
function sourceLaw(s,b){
 if(s.mechanicsVersion!==2||b?.individualLife?.source?.potentialVersion!==2||!G.verify(s,b))return null;
 const a=E.SPECIES[b.species]?.ability,k=routes[a?.effect],plan=G.plans[b.species];
 if(!k||!plan||plan.organ!==k.organ)return null;
 const reg=Bio.bioPeek(s),bio=reg?.species?.['authored:'+b.species];
 if(!bio||bio.originHash!==b.groupedPotential.source.biologyHash||!bio.organs.some(x=>x.name===k.organ))return null;
 // First integration requires original anatomy. A changed form retains the
 // journal, but no unverified organ equivalence or new species is inferred.
 if(b.evolutionStage!=='Base'||!b.techniques?.includes(a.name))return null;
 return {species:b.species,form:b.evolutionStage,organ:k.organ,ability:a.name,effect:a.effect,baseEnergy:a.cost,biologySeal:bio.originHash};
}
function aptitude(b,law){
 const p=b.groupedPotential.potential,k=routes[law.effect],fields={control:p[k.axis],learning:p.learning,efficiency:p.nativeEfficiency};
 const score=Math.round((fields.control*5+fields.learning*3+fields.efficiency*2)/10);
 return {fields,score,modifier:require('../rules/potential-mechanics').bonus(score),potentialSeal:b.groupedPotential.seal};
}
function opportunity(law,w,eco,decision){
 if(!law||!w||w.type!=='offscreen-sixday'||w.observed!==false||
  !routes[law.effect].action.includes(w.action)||!Number.isFinite(decision)||decision<0||decision>=.28||
  !['quality','water','pressure','forage'].every(k=>Number.isFinite(eco?.[k])&&eco[k]>=0&&eco[k]<=100)||
  eco.quality<40||eco.pressure>65)return false;
 if(law.effect==='mist')return eco.water>=40&&w.fromLocation===w.location;
 return w.fromLocation!==w.location&&E.LOCATIONS[w.fromLocation]?.exits?.includes(w.location)&&E.LOCATIONS[w.location]?.spawns?.includes(law.species);
}
function plan(law,prior,eco,decision){
 const learned=prior.findLast(r=>r.source.check.success&&eq(r.source.law,law)&&r.source.expression==='ordinary');
 const restrained=learned&&decision<.14;
 return {expression:restrained?'restrained':'ordinary',energy:law.baseEnergy-(restrained?1:0),
  priorSeal:restrained?learned.seal:null,dc:routes[law.effect].baseDC+(eco.quality<60?2:0)+(restrained?2:0)};
}
function result(law,check,expression,fatigue){
 const success=check.success,relief=success&&law.effect==='earth'?Math.min(fatigue,expression==='restrained'?1:2):0;
 return {manifested:success?routes[law.effect].output:null,extent:success?expression:null,fatigueAfter:fatigue-relief,
  noDamageTravelOrCombatInferred:true};
}
function verify(s,b){
 try{
  const life=b.individualLife,rows=life?.nativeExperiments;
  if(rows===undefined)return true;
  if(s.mechanicsVersion!==2||!G.verify(s,b)||!Array.isArray(rows)||rows.length>4096)return false;
  let last=-1,prev=life.sourceHash;
  for(let i=0;i<rows.length;i++){
   const row=rows[i],q=row.source,k=routes[q.law?.effect],a=E.SPECIES[q.law?.species]?.ability;
   if(!k||!a||q.origin!==ORIGIN||q.beastId!==b.id||q.lifeSeal!==life.sourceHash||q.previous!==prev||row.seal!==hash(q)||
    !int(q.day,last+1,Math.floor(s.world.minutes/1440))||q.day!==q.witness?.day||q.witnessSeal!==hash(q.witness)||
    q.law.species!==life.source.species||q.law.form!=='Base'||q.law.organ!==k.organ||q.law.ability!==a.name||q.law.effect!==a.effect||q.law.baseEnergy!==a.cost||q.law.biologySeal!==b.groupedPotential.source.biologyHash||
    !opportunity(q.law,q.witness,q.ecology,q.decision)||!eq(q.aptitude,aptitude(b,q.law))||
    !int(q.rngBefore,1,4294967295)||!int(q.beforeEnergy,1,q.maxEnergy)||!int(q.beforeFatigue,0,100))return false;
   const p=plan(q.law,rows.slice(0,i),q.ecology,q.decision),rng={rngState:q.rngBefore},roll=C.die(rng),check=C.resolvedCheck(roll,q.aptitude.modifier,p.dc,false);
   if(!eq(q.plan,p)||q.expression!==p.expression||q.beforeEnergy<p.energy||q.afterEnergy!==q.beforeEnergy-p.energy||q.rngAfter!==rng.rngState||
    !eq(q.check,check)||!eq(q.result,result(q.law,check,p.expression,q.beforeFatigue)))return false;
   prev=row.seal;last=q.day;
  }
  return true;
 }catch{return false;}
}
function afterLife(s,b,w,decision){
 if(s.mechanicsVersion!==2||b?.individualLife?.source?.potentialVersion!==2)return null;
 const life=b.individualLife;
 if(!verify(s,b))throw Error('Unverified individual native experimentation history');
 if(b.owner||b.relationship!=='wild'||b.sapientLife||b.sapience>=2||b.age==='newborn'||b.injuries?.length||b.conditions?.length||b.condition<65||b.needs.hunger>=70||b.needs.fatigue>=70||
  w!==life.history.at(-1)||w.day!==life.lastTickDay||w.location!==b.location)return null;
 const law=sourceLaw(s,b),habitat=s.table.realm.ecosystems[Atlas.LOCATION_REGION[b.location]];
 if(!opportunity(law,w,habitat,decision))return null;
 const rows=life.nativeExperiments||[];
 if(rows.at(-1)?.source.day>=w.day)return null;
 if(rows.length>=4096)throw Error('Native experiment source history limit');
 const ecology=Object.fromEntries(['quality','water','pressure','forage'].map(k=>[k,habitat[k]])),p=plan(law,rows,ecology,decision);
 if(!int(b.energy,p.energy,b.maxEnergy))return null;
 const ap=aptitude(b,law),rngBefore=life.rngState,roll=C.die(life),check=C.resolvedCheck(roll,ap.modifier,p.dc,false),
  beforeEnergy=b.energy,beforeFatigue=b.needs.fatigue,out=result(law,check,p.expression,beforeFatigue);
 b.energy-=p.energy;b.needs.fatigue=out.fatigueAfter;
 const source={origin:ORIGIN,beastId:b.id,lifeSeal:life.sourceHash,previous:rows.at(-1)?.seal??life.sourceHash,
  day:w.day,witness:structuredClone(w),witnessSeal:hash(w),law,ecology,decision,aptitude:ap,plan:p,expression:p.expression,
  rngBefore,rngAfter:life.rngState,check,beforeEnergy,maxEnergy:b.maxEnergy,afterEnergy:b.energy,beforeFatigue,result:out};
 (life.nativeExperiments||=[]).push({source,seal:hash(source)});
 if(!verify(s,b))throw Error('Native experimentation failed original source replay');
 return {privateToGM:true,sourceSeal:hash(source),energySpent:p.energy,outcome:out};
}
function history(s,b){
 if(!verify(s,b))throw Error('Unverified individual native experimentation history');
 const rows=b.individualLife?.nativeExperiments||[],law=sourceLaw(s,b),success=rows.filter(r=>r.source.check.success),
  degree=success.some(r=>r.source.expression==='restrained')?4:success.length>1?3:success.length?2:rows.length?1:0;
 return {privateToGM:true,degree,masteryName:require('../rules/scoped-capability-mastery').DEGREES[degree],currentLaw:law,
  historicalSourceSeals:success.map(r=>r.seal),noAutomaticCurrentAbility:true};
}
module.exports=Object.freeze({ORIGIN,afterLife,verify,history,sourceLaw,aptitude});
