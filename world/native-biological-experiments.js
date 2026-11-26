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
function baseLaw(s,b){
 if(s.mechanicsVersion!==2||b?.individualLife?.source?.potentialVersion!==2||!G.verify(s,b))return null;
 const species=b.individualLife.source.species,a=E.SPECIES[species]?.ability,k=routes[a?.effect],plan=G.plans[species];
 if(!k||!plan||plan.organ!==k.organ)return null;
 const reg=Bio.bioPeek(s),bio=reg?.species?.['authored:'+species];
 if(!bio||bio.originHash!==b.groupedPotential.source.biologyHash||!bio.organs.some(x=>x.name===k.organ))return null;
 return {species,form:'Base',organ:k.organ,ability:a.name,effect:a.effect,baseEnergy:a.cost,biologySeal:bio.originHash};
}
// Actual historical successful native rites establish anatomical scope.
// Current usability is separately checked against the present organs.
function evolvedLaws(s,b,base){
 const chain=require('../rules/evolution-branch-web').sameSpeciesHistory(s,b);
 if(!chain||chain[0].history.old.evolutionStage!=='Base'||b.species!==base.species)return [];
 const out=[];
 for(const {history:h,record:r,completedMinute} of chain){
  const row=r.nativeSelfRite?.rows?.at(-1),q=row?.source,f=r.formProfile,a=f.abilities.find(v=>v.name===base.ability);
  if(r.nativeSelfRite&&!require('../rules/independent-original-native-evolution').verify(s,r,b))return [];
  const retained=!!q?.accepted&&['evolved','evolved with bonus pending'].includes(q.result?.outcome)&&q.after.form===h.form&&
   f.magicalOrgans.includes(base.organ)&&eq(a?.nativeMechanism,{organ:base.organ,effect:base.effect,baseEnergy:base.baseEnergy,biologySeal:base.biologySeal});
  out.push({form:h.form,completedMinute,record:r,law:retained?{...base,form:h.form,evolution:{branchId:h.branchId,riteSeal:row.seal,completedMinute}}:null});
 }
 return out;
}
function sourceLaw(s,b){
 const base=baseLaw(s,b);
 if(!base||b.species!==base.species||!b.techniques?.includes(base.ability))return null;
 if(b.evolutionStage==='Base')return base;
 const last=evolvedLaws(s,b,base).at(-1),f=last?.record.formProfile;
 return last?.law&&eq(b.magicalOrgans,f.magicalOrgans)&&eq(b.abilities,f.abilities)?last.law:null;
}
function historicalLaw(s,b,q){
 const base=baseLaw(s,b);
 if(!base)return null;
 if(eq(q.law,base))return base;
 const forms=evolvedLaws(s,b,base),i=forms.findIndex(x=>eq(x.law,q.law));
 return i>=0&&q.day*1440>=forms[i].completedMinute&&(i===forms.length-1||q.day*1440<forms[i+1].completedMinute)?forms[i].law:null;
}
function aptitude(b,law){
 const p=b.groupedPotential.potential,k=routes[law.effect],fields={control:p[k.axis],learning:p.learning,efficiency:p.nativeEfficiency};
 const score=Math.round((fields.control*5+fields.learning*3+fields.efficiency*2)/10);
 return {fields,score,modifier:require('../rules/potential-mechanics').bonus(score),potentialSeal:b.groupedPotential.seal};
}
function opportunity(law,w,eco,decision){
 if(!law||!w||w.observed!==false||
  !Number.isFinite(decision)||decision<0||decision>=.28||
  !['quality','water','pressure','forage'].every(k=>Number.isFinite(eco?.[k])&&eco[k]>=0&&eco[k]<=100)||
  eco.quality<40||eco.pressure>65)return false;
 if(w.type==='offscreen-neighbour-contact')return ['coexistence','parallel-foraging'].includes(w.relation)&&
  E.LOCATIONS[w.location]?.spawns?.includes(law.species)&&(law.effect!=='mist'||eco.water>=40);
 if(w.type!=='offscreen-sixday'||!routes[law.effect].action.includes(w.action))return false;
 if(law.effect==='mist')return eco.water>=40&&w.fromLocation===w.location;
 return w.fromLocation!==w.location&&E.LOCATIONS[w.fromLocation]?.exits?.includes(w.location)&&E.LOCATIONS[w.location]?.spawns?.includes(law.species);
}
function plan(law,prior,eco,decision,w,guide=null){
 const learned=prior.findLast(r=>r.source.check.success&&eq(r.source.law,law)&&r.source.expression==='ordinary'&&r.source.witness.type==='offscreen-sixday');
 const demonstration=w?.type==='offscreen-neighbour-contact';
 if(demonstration&&!learned)return null;
 const restrained=!demonstration&&learned&&decision<.14;
 const adapting=!learned&&!demonstration&&law.evolution&&prior.findLast(r=>r.source.check.success&&r.source.law.form==='Base'&&r.source.law.organ===law.organ&&r.source.witness.type==='offscreen-sixday');
 return {expression:demonstration?'demonstration':restrained?'restrained':'ordinary',energy:law.baseEnergy-(restrained?1:0),
  priorSeal:restrained?learned.seal:null,dc:routes[law.effect].baseDC+(eco.quality<60?2:0)+(restrained?2:0)+(adapting?2:0),
  ...(demonstration?{demonstratedFrom:learned.seal}:{}),...(adapting?{adaptedFrom:adapting.seal}:{}),...(guide?{observationSeal:guide.seal}:{})};
}
function result(law,check,expression,fatigue){
 const success=check.success,relief=success&&law.effect==='earth'&&expression!=='demonstration'?Math.min(fatigue,expression==='restrained'?1:2):0;
 return {manifested:success?(expression==='demonstration'&&law.effect==='earth'?'controlled-local-tendon-flex':routes[law.effect].output):null,extent:success?expression:null,fatigueAfter:fatigue-relief,
  noDamageTravelOrCombatInferred:true};
}
// Contact proof belongs to the actual independent relationship owner.
// A bounded retained relationship history may prune old reports; the
// original demonstration receipt retains its own exact report and identities.
function contactChoice(s,aId,bId,report){
 const ids=[aId,bId].sort(),decision=Crypto.createHash('sha256').update(JSON.stringify([s.table.realm.worldSeed,ids,report,'native-demonstration-v1'])).digest().readUInt32BE(0)/4294967296;
 return {decision,teacherId:decision<.14?ids[0]:ids[1]};
}
function contactProof(s,b,w,proof,decision){
 const peer=s.beasts?.[w.peerId],key=[b.id,w.peerId].sort().join('|'),r=s.table?.realm?.wildRelations?.[key],report=proof?.report;
 if(!peer||!r||r.rule!==require('./wild-relations').RULE||w.sourceKey!==key||
  !eq(r.beastIds,[b.id,peer.id].sort())||!eq(r.sourceHashes,r.beastIds.map(id=>s.beasts[id].individualLife.sourceHash))||
  proof.peerLifeSeal!==peer.individualLife.sourceHash||proof.reportSeal!==hash(report)||
  report.day!==w.day||report.location!==w.location||report.relation!==w.relation||report.observed!==false||
  report.noBirth!==true||report.noAssumedKinship!==true||w.day<r.firstDay||w.day>r.lastDay||
  (!r.history.length||w.day>=r.history[0].day&&!r.history.some(x=>eq(x,report))))return false;
 const expected=contactChoice(s,b.id,peer.id,report);
 return expected.decision===decision&&decision<.28&&expected.teacherId===b.id;
}
function observation(s,b,law,day,claimed){
 const candidate=claimed?[s.beasts?.[claimed.teacherId]]:Object.values(s.beasts||{});
 for(const teacher of candidate){
  if(!teacher||teacher.id===b.id)continue;
  const rows=teacher.individualLife?.nativeExperiments||[];
  const row=rows.findLast(r=>r.source.day<day&&r.source.witness?.peerId===b.id&&r.source.expression==='demonstration'&&r.source.check.success&&
   r.source.law.species===law.species&&r.source.law.organ===law.organ&&r.source.law.effect===law.effect&&
   r.source.contact?.peerLifeSeal===b.individualLife.sourceHash&&(!claimed||r.seal===claimed.seal));
  if(!row||!verify(s,teacher,row.seal))continue;
  const birth=b.wildBirth?.source,parental=!!birth&&b.wildBirth.birthHash===hash(birth)&&birth.parentIds.includes(teacher.id)&&G.verify(s,b);
  const actual={teacherId:teacher.id,seal:row.seal,demonstratedDay:row.source.day,route:parental?'parental-observation':'peer-observation',modifier:1};
  if(!claimed||eq(actual,claimed))return actual;
 }
 return null;
}
function verify(s,b,through=null){
 try{
  const life=b.individualLife,rows=life?.nativeExperiments;
  if(rows===undefined)return true;
  if(s.mechanicsVersion!==2||!G.verify(s,b)||!Array.isArray(rows)||rows.length>4096)return false;
  const limit=through===null?rows.length:rows.findIndex(r=>r.seal===through)+1;
  if(through!==null&&!limit)return false;
  let last=-1,prev=life.sourceHash;
  for(let i=0;i<limit;i++){
   const row=rows[i],q=row.source,k=routes[q.law?.effect],a=E.SPECIES[q.law?.species]?.ability;
   if(!k||!a||q.origin!==ORIGIN||q.beastId!==b.id||q.lifeSeal!==life.sourceHash||q.previous!==prev||row.seal!==hash(q)||
    !int(q.day,last+1,Math.floor(s.world.minutes/1440))||q.day!==q.witness?.day||q.witnessSeal!==hash(q.witness)||
    !historicalLaw(s,b,q)||
    !opportunity(q.law,q.witness,q.ecology,q.decision)||!eq(q.aptitude,aptitude(b,q.law))||
    !int(q.rngBefore,1,4294967295)||!int(q.beforeEnergy,1,q.maxEnergy)||!int(q.beforeFatigue,0,100))return false;
   const isDemo=q.witness.type==='offscreen-neighbour-contact',guide=q.guidance===undefined?null:observation(s,b,q.law,q.day,q.guidance);
   if(isDemo?!contactProof(s,b,q.witness,q.contact,q.decision)||q.guidance!==undefined:q.contact!==undefined)return false;
   if(q.guidance!==undefined&&(!guide||rows.slice(0,i).some(r=>r.source.check.success&&eq(r.source.law,q.law)&&r.source.witness.type==='offscreen-sixday')))return false;
   const p=plan(q.law,rows.slice(0,i),q.ecology,q.decision,q.witness,guide),rng={rngState:q.rngBefore},roll=C.die(rng);
   if(!p)return false;
   const check=C.resolvedCheck(roll,q.aptitude.modifier+(guide?.modifier||0),p.dc,false);
   if(!eq(q.plan,p)||q.expression!==p.expression||q.beforeEnergy<p.energy||q.afterEnergy!==q.beforeEnergy-p.energy||q.rngAfter!==rng.rngState||
    !eq(q.check,check)||!eq(q.result,result(q.law,check,p.expression,q.beforeFatigue)))return false;
   prev=row.seal;last=q.day;
  }
  return true;
 }catch{return false;}
}
function afterLife(s,b,w,decision,contact){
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
 const isDemo=w.type==='offscreen-neighbour-contact';
 if(isDemo?!contactProof(s,b,w,contact,decision):contact!==undefined)return null;
 const guide=!isDemo&&!rows.some(r=>r.source.check.success&&eq(r.source.law,law)&&r.source.witness.type==='offscreen-sixday')?observation(s,b,law,w.day):null;
 const ecology=Object.fromEntries(['quality','water','pressure','forage'].map(k=>[k,habitat[k]])),p=plan(law,rows,ecology,decision,w,guide);
 if(!p||!int(b.energy,p.energy,b.maxEnergy))return null;
 const ap=aptitude(b,law),rngBefore=life.rngState,roll=C.die(life),check=C.resolvedCheck(roll,ap.modifier+(guide?.modifier||0),p.dc,false),
  beforeEnergy=b.energy,beforeFatigue=b.needs.fatigue,out=result(law,check,p.expression,beforeFatigue);
 b.energy-=p.energy;b.needs.fatigue=out.fatigueAfter;
 const source={origin:ORIGIN,beastId:b.id,lifeSeal:life.sourceHash,previous:rows.at(-1)?.seal??life.sourceHash,
  day:w.day,witness:structuredClone(w),witnessSeal:hash(w),law,ecology,decision,aptitude:ap,plan:p,expression:p.expression,
  rngBefore,rngAfter:life.rngState,check,beforeEnergy,maxEnergy:b.maxEnergy,afterEnergy:b.energy,beforeFatigue,result:out,
  ...(contact?{contact:structuredClone(contact)}:{}),...(guide?{guidance:guide}:{})};
 (life.nativeExperiments||=[]).push({source,seal:hash(source)});
 if(!verify(s,b))throw Error('Native experimentation failed original source replay');
 // A successful paid native expression is actual capability development,
 // not elapsed-time XP. Demonstrations and failed attempts do not award it.
 if(check.success&&p.expression!=='demonstration'&&b.hp>0&&Number.isInteger(b.xp)&&Number.isInteger(b.level)){
  b.xp+=check.degree==='exceptional'?7:check.degree==='strong'?4:2;
  require('../rules/progress').advanceBeastLevel(s,b);
 }
 return {privateToGM:true,sourceSeal:hash(source),energySpent:p.energy,outcome:out};
}
// Called after the genuine contact and both independent memory entries.
// Stable hash of this actual meeting selects a possible demonstrator. No
// invented meeting, mandatory teaching, contract, extra pupil roll or copy.
function afterContact(s,a,b,report){
 if(s.mechanicsVersion!==2||!['coexistence','parallel-foraging'].includes(report.relation))return null;
 const {decision:pick,teacherId}=contactChoice(s,a.id,b.id,report);
 if(pick>=.28)return null;
 const teacher=teacherId===a.id?a:b,peer=teacher===a?b:a,w=teacher.individualLife.history.at(-1);
 if(teacher.age==='newborn'||peer.age==='newborn'||peer.sapience>=2||peer.sapientLife||!sourceLaw(s,peer)||
  peer.individualLife.lastTickDay!==report.day||peer.condition<65||peer.needs.fatigue>=70||
  w.peerId!==peer.id||peer.individualLife.history.at(-1)?.peerId!==teacher.id)return null;
 return afterLife(s,teacher,w,pick,{report:structuredClone(report),reportSeal:hash(report),peerLifeSeal:peer.individualLife.sourceHash});
}
function history(s,b){
 if(!verify(s,b))throw Error('Unverified individual native experimentation history');
 const rows=b.individualLife?.nativeExperiments||[],law=sourceLaw(s,b),success=rows.filter(r=>r.source.check.success),
  current=rows.filter(r=>eq(r.source.law,law)),passed=current.filter(r=>r.source.check.success&&r.source.expression!=='demonstration'),
  restrained=passed.filter(r=>r.source.expression==='restrained'),
  stable=restrained.some(r=>['strong','exceptional'].includes(r.source.check.degree)&&passed.some(p=>p.source.expression==='ordinary'&&p.source.ecology.quality!==r.source.ecology.quality)),
  adapted=passed.some(r=>r.source.plan.adaptedFrom),
  degree=adapted&&stable?6:stable?5:restrained.length?4:passed.length>1?3:passed.length?2:current.length?1:0;
 return {privateToGM:true,degree,masteryName:require('../rules/scoped-capability-mastery').DEGREES[degree],currentLaw:law,
  historicalSourceSeals:success.map(r=>r.seal),noAutomaticCurrentAbility:true};
}
module.exports=Object.freeze({ORIGIN,afterLife,afterContact,verify,history,sourceLaw,aptitude});
