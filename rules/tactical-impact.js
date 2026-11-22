'use strict';
// #189 P3 candidate local calibration. A deliberately narrow, witnessed
// free collinear perfectly inelastic contact. No external impulse,
// active work, equipment interception, or general biological thresholds.
// Contact response values require independent scene calibration, not
// stage, grade, HP, v1 Toughness or a generic P2 model.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),E=require('../engine'),
 C=require('./core'),Combat=require('./combat');
const WITNESS='gm-witnessed-tactical-contact-coupling-v2',ORIGIN='candidate-tactical-contact-transfer-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function quantity(x,kind){if(x?.kind!==kind)throw Error('Typed local contact calibration required');return Q.validate(x);}
function tissue(profile,energy){
 const threshold=quantity(profile?.lightWoundReference,'impact-work');
 if(!threshold||!prose(profile?.localCalibration)||!prose(profile?.contactRegion))
  throw Error('Independently assessed local contact response required');
 // D15/D13 provisional ratios: below 0.1T no effect; [0.1T,T) strain;
 // [T,2T) Light. Reject higher effects until actual severe harm adapter.
 if(energy>=2n*threshold)throw Error('Higher contact injury requires broader calibrated harm resolution');
 return energy*10n<threshold?0:energy<threshold?1:2;
}
function law(s,event,o,parent,contact,elapsed){
 const d=event?.details,h=contact?.collision;
 if(!h||h.kind!=='collision-onset'||event?.type!=='story'||!prose(event.text)||
  event.day!==E.day(s)||event.time!==E.clock(s)||d?.origin!==WITNESS||
  d.actorId!==o.actorId||d.beastId!==o.beastId||d.location!==o.location||
  d.openingSeal!==s.battle.tacticalOpening.seal||d.collisionReceipt!==parent.seal||
  !eq(d.elapsed,elapsed)||!eq(d.separation,contact.separation)||
  !prose(d.couplingObservation)||!prose(d.energyPartitionCalibration)||
  d.perfectlyInelasticCollinear!==true||d.noExternalImpulseOrWork!==true||
  d.noEquipmentWardOrActiveReinforcement!==true)
  throw Error('Current calibrated contact coupling and tissue witness required');
 const a=quantity(parent.source.witness.details.collisionSupport.playerEffectiveMass,'mass'),
  b=quantity(parent.source.witness.details.collisionSupport.beastEffectiveMass,'mass'),
  va=quantity(contact.playerVelocity.speed,'speed'),vb=quantity(contact.beastVelocity.speed,'speed');
 const low=quantity(h.relativeKineticEnergyBounds.lower,'impact-work'),high=quantity(h.relativeKineticEnergyBounds.upper,'impact-work');
 const momentum=a*va-b*vb;
 if(low!==high||momentum%(a+b)!==0n)throw Error('Fractional contact energy or post-contact momentum unresolved');
 const v=momentum/(a+b),shares=d.absorbedEnergyPermille;
 if(!shares||Object.keys(shares).sort().join('|')!=='beast|other|player'||
  Object.values(shares).some(n=>!Number.isInteger(n)||n<0||n>1000)||
  shares.player+shares.beast+shares.other!==1000)
  throw Error('Contact energy partition must conserve the available energy');
 const work={};for(const k of ['player','beast','other']){
  const numerator=low*BigInt(shares[k]);if(numerator%1000n!==0n)throw Error('Fractional transmitted energy unresolved');
  work[k]=numerator/1000n;
 }
 const steps={player:tissue(d.playerTissue,work.player),beast:tissue(d.beastTissue,work.beast)};
 return {dissipatedEnergy:Q.make('impact-work',low),
  transmitted:{player:Q.make('impact-work',work.player),beast:Q.make('impact-work',work.beast),other:Q.make('impact-work',work.other)},
  sharedVelocity:{direction:v>0n?'toward-beast-side':v<0n?'toward-player-side':'stationary',speed:Q.make('speed',v<0n?-v:v)},
  originalMovementInterrupted:true,remainingOriginalTime:h.remainingCommittedTime,
  impactTransmissionResolved:true,postContactMotionResolved:false,steps};
}
function condition(c){return {stamina:c.stamina,wounds:[...c.wounds],status:c.status,dyingRounds:c.dyingRounds,moraleChecked:c.moraleChecked,conditions:structuredClone(c.conditions)};}
function fit(c){return c?.status==='ok'&&c.wounds.every(n=>n===0)&&!c.conditions?.length&&!c.ward&&Combat.penalty(c)===0;}
function apply(s,result){
 const p=Combat.get(s,'player'),b=Combat.get(s,s.battle.enemyId);
 const outcomes={player:Combat.harm(s,p,result.steps.player),beast:Combat.harm(s,b,result.steps.beast)};
 require('./unified').sync(s);
 return {...result,outcomes,after:{player:condition(p),beast:condition(b)}};
}
function read(s,o,contact,elapsed,ps,bs){
 const row=s.battle.tacticalImpact;
 if(row===undefined)return null;
 const q=row?.source,parent=s.battle.tacticalContinuation;
 if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||!parent||!contact?.collision||
  q.collisionReceipt!==parent.seal||q.witnessHash!==hash(q.witness)||
  q.playerBefore!==ps||q.beastBefore!==bs||!Number.isInteger(q.rngBefore)||q.rngBefore!==q.rngAfter||
  q.rngAfter!==s.rngState)
  throw Error('Unverified contact transfer receipt');
 const result=law(s,q.witness,o,parent,contact,elapsed);
 // Replay the deterministic low-severity canonical injury owner on a
 // local scratch state, never a second committed injury or dice draw.
 const p=structuredClone(Combat.get(s,'player')),b=structuredClone(Combat.get(s,s.battle.enemyId));
 for(const [c,sta] of [[p,ps],[b,bs]]){
  c.stamina=sta;c.wounds=[0,0,0];c.status='ok';c.dyingRounds=null;
  if(c.conditions?.length||c.ward||Combat.penalty(c)!==0)throw Error('Unsupported contact condition');
 }
 const scratch={rngState:q.rngBefore,table:{healthModel:'wounds-v1',combatants:{player:p,[s.battle.enemyId]:b}},battle:{enemyId:s.battle.enemyId},player:{stamina:ps}};
 const expected=apply(scratch,result);
 if(scratch.rngState!==q.rngBefore||!eq(expected,q.result)||
  !eq(expected.after.player,condition(Combat.get(s,'player')))||
  !eq(expected.after.beast,condition(Combat.get(s,s.battle.enemyId)))||
  s.player.stamina!==expected.after.player.stamina||s.player.conditions?.length)
  throw Error('Contact energy or canonical injury does not match original resolution');
 return expected;
}
function resolve(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||intent!=='resolve_contact'||
  Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual pending contact and current coupling witness required');
 const f=s.battle,o=f.tacticalOpening.source,view=require('./encounter').sceneStatus(s).tactical,
  p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 if(!view.closeRange?.collision||f.tacticalImpact!==undefined)throw Error('No unresolved collision impact');
 if(!fit(p)||!fit(b)||s.player.conditions?.length)throw Error('Unsupported current contact condition');
 const parent=f.tacticalContinuation,witness=structuredClone(s.log[witnessIndex]),
  result=law(s,witness,o,parent,view.closeRange,view.elapsed),trial=structuredClone(s),rngBefore=s.rngState;
 const outcome=apply(trial,result);
 if(trial.rngState!==rngBefore)throw Error('Unexpected random consequence in bounded low-severity contact');
 const source={origin:ORIGIN,collisionReceipt:parent.seal,witness,witnessHash:hash(witness),
  playerBefore:p.stamina,beastBefore:b.stamina,rngBefore,rngAfter:trial.rngState,result:outcome};
 trial.battle.tacticalImpact={source,seal:hash(source)};
 C.event(trial,'combat','The witnessed contact transfers energy; the canonical physical consequences are resolved, but subsequent motion is not.',{
  playerEffect:outcome.outcomes.player.result,beastEffect:outcome.outcomes.beast.result});
 const after=require('./encounter').sceneStatus(trial).tactical;
 Object.assign(s,trial);
 return {resolved:true,tactical:after,playerEffect:outcome.outcomes.player.result,beastEffect:outcome.outcomes.beast.result,noNewAttackRoll:true};
}
module.exports=Object.freeze({WITNESS,read,resolve});
