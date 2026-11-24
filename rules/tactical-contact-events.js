'use strict';
// Actual chronology for two independently committed stationary contacts.
// Simultaneous checks see the same pre-impact condition. Earlier local
// injury may interrupt a later supported action, if the *specific* required
// contact region and actual disabling work were calibrated in advance.
const Q=require('./typed-quantity'),C=require('./core'),Combat=require('./combat');
const n=(q,k)=>{if(q?.kind!==k)throw Error('Typed committed contact timing required');return Q.validate(q);};
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function resolve(s,{d,pa,ba,prepared,p,b,modifier,playerDC,beastDC,weapon,decision,pHarm,bHarm,physical}){
 const z=d.contactSchedule,times={player:n(z.playerContactAt,'elapsed'),beast:n(z.beastContactAt,'elapsed')};
 const intrinsicResponse=z.playerResponse!==undefined?require('./tactical-intrinsic-contact').response(physical,z):null;
 if((!intrinsicResponse&&![1000000n,2000000n].includes(times.player))||![1000000n,2000000n].includes(times.beast)||
  !prose(z.committedTimingObservation)||z.bothCommittedBeforeEitherContact!==true||z.stationarySupportedContactInterfaces!==true||
  z.noLaterMovementOrUnresolvedImpulse!==true)
  throw Error('Actual supported committed contact timing required');
 let interruption=null;
 if(times.player!==times.beast){
  const first=times.player<times.beast?'player':'beast',later=first==='player'?'beast':'player',
   local=(first==='player'?pa:ba).targetTissue??d[first+'Action'].targetTissue,rule=z.laterActionSupport;
  if(!rule||rule.actor!==later||rule.requiredContactRegion!==local.contactRegion||
   !prose(rule.observedLocalLoadAndFunctionalInterruption)||
   rule.lightInjuryAtThisRegionInterruptsCurrentAction!==true)
   throw Error('Earlier contact and later action must share a witnessed local functional interface');
  const threshold=n(rule.minimumInterruptingWork,'impact-work');
  if(threshold<n(local.lightWoundReference,'impact-work')||threshold>=2n*n(local.lightWoundReference,'impact-work'))
   throw Error('Unsupported local injury interruption threshold');
  interruption={first,later,threshold};
 }else if(z.laterActionSupport!==undefined)throw Error('Simultaneous committed contacts cannot retroactively interrupt each other');
 const originalPenalty=Combat.penalty(p),beastPenalty=Combat.penalty(b);
 const roll=who=>who==='player'?C.check(s,{modifier:modifier+originalPenalty-Combat.penalty(p),dc:playerDC,label:weapon?'Bounded equipped contact':'Bounded unarmed contact',risky:false}):
  C.check(s,{modifier:b.attackModifier-beastPenalty+beastPenalty-Combat.penalty(b),dc:beastDC,label:'Independent bounded contact',risky:false,privateDisplay:true});
 const profile={player:pa,beast:ba},body={player:p,beast:b},outcomes={},sequence=[];
 let interrupted=null;
 const other=who=>who==='player'?'beast':'player';
 const harm=who=>{
  const target=other(who),a=profile[who],hit=prepared[who].check?.success,
   out=Combat.harm(s,body[target],hit?a.steps:0,who==='player'?bHarm:pHarm);
  outcomes[target]=out;
  sequence.push({at:Q.make('elapsed',times[who]),actor:who,result:out.result});
  return out;
 };
 if(!interruption){
  prepared.player.check=roll('player');prepared.beast.check=roll('beast');
  // Both checks already exist before either original harm mutation.
  harm('beast');harm('player');
 }else{
  const {first,later,threshold}=interruption;
  prepared[first].check=roll(first);const earlier=harm(first);
  if(body[later].status!=='ok'||(['Light wound','Serious wound','Critical wound','Mortal wound'].includes(earlier.result)&&n(profile[first].transmitted,'impact-work')>=threshold)){
   interrupted={actor:later,at:Q.make('elapsed',times[first]),scheduledContact:Q.make('elapsed',times[later]),
    reason:'earlier-verified-local-injury',requiredContactRegion:z.laterActionSupport.requiredContactRegion,
    previouslyCommittedCostRetained:true,noContactRollOrTransmission:true};
   outcomes[other(later)]=Combat.harm(s,body[other(later)],0);
   sequence.push({at:Q.make('elapsed',times[later]),actor:later,result:'interrupted before contact'});
  }else{prepared[later].check=roll(later);harm(later);}
 }
 return {outcomes,firstContact:Q.make('elapsed',times.player<times.beast?times.player:times.beast),eventSequence:sequence,interrupted,...(intrinsicResponse?{intrinsicResponse}:{})};
}
module.exports=Object.freeze({resolve});
