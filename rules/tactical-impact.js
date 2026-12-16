'use strict';
// #189 P3 candidate local calibration. A deliberately narrow, witnessed
// free collinear perfectly inelastic contact. No external impulse,
// active work, equipment interception, or general biological thresholds.
// Contact response values require independent scene calibration, not
// stage, grade, HP, v1 Toughness or a generic P2 model.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),E=require('../engine'),
 C=require('./core'),Combat=require('./combat');
const WITNESS='gm-witnessed-tactical-contact-coupling-v2',ORIGIN='candidate-tactical-contact-transfer-v2',
 STOP_WITNESS='gm-witnessed-tactical-post-impact-braking-v2',STOP_ORIGIN='candidate-tactical-post-impact-braking-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function quantity(x,kind){if(x?.kind!==kind)throw Error('Typed local contact calibration required');return Q.validate(x);}
function tissue(profile,energy,{field=false}={}){
 if(profile?.intrinsicLocalTolerance!==undefined)throw Error('Intrinsic resistance requires its original individual local contact owner');
 const threshold=quantity(profile?.lightWoundReference,'impact-work');
 if(!threshold||!prose(profile?.localCalibration)||!prose(profile?.contactRegion))
  throw Error('Independently assessed local contact response required');
 // D15/D13 provisional ratios: below 0.1T no effect; [0.1T,T) strain;
 // [T,2T) Light. Reject higher effects until actual severe harm adapter.
 if(energy>=2n*threshold){
  // This broader field law is not silently enabled in safe sporting,
  // collision or other contact owners. The actual vulnerable tissue
  // interface must support its broader response before an attack roll.
  if(!field||!prose(profile.fieldInjuryCalibration)||profile.actualLocalTissueResponseSupported!==true)
   throw Error('Higher contact injury requires broader calibrated harm resolution');
  if(energy>=8n*threshold){
   if(!prose(profile.fatalRiskObservation)||profile.fatalRiskIndependentlySupported!==true||energy>=32n*threshold)
    throw Error('Unresolved fatal-risk tissue response; no automatic death inference');
   return 5;
  }
  return energy<4n*threshold?3:4;
 }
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
// First supported post-impact path: both observed bodies decelerate
// longitudinally together under local ground resistance, without a
// further collision, active work, a grip or a forced agreement. The
// common motion is not a general restraint or paired-control mechanic.
function stoppingLaw(s,event,o,parent,impact,elapsed){
 const d=event?.details;
 if(event?.type!=='story'||!prose(event.text)||event.day!==E.day(s)||event.time!==E.clock(s)||
  d?.origin!==STOP_WITNESS||d.actorId!==o.actorId||d.beastId!==o.beastId||
  d.location!==o.location||d.openingSeal!==s.battle.tacticalOpening.seal||
  d.impactReceipt!==parent.seal||!eq(d.elapsed,elapsed)||
  !eq(d.initialSharedVelocity,impact.sharedVelocity)||!eq(d.separation,s.battle.tacticalContinuation.source.result.separation)||
  !prose(d.groundResistanceCalibration)||!prose(d.playerCurrentSupport)||!prose(d.beastCurrentSupport)||
  d.unobstructedCommonLongitudinalPath!==true||d.sameFacingAndSurfaceClearance!==true||
  d.noNewContactImpactOrLocalInjuryLoad!==true||d.noActiveWorkGripOrForcedRestraint!==true||
  d.passiveConstantDeceleration!==true)
  throw Error('Actual post-impact local braking and current body support witness required');
 const v=quantity(impact.sharedVelocity.speed,'speed'),duration=quantity(impact.remainingOriginalTime,'elapsed'),
  acc=quantity(d.supportedDeceleration,'acceleration'),
  original=s.battle.tacticalContinuation.source.witness.details.collisionSupport,
  mass=quantity(original.playerEffectiveMass,'mass')+quantity(original.beastEffectiveMass,'mass');
 // Conservative first slice: exact 1s passive stop, no unproven
 // sudden stop, speedup, external displacement or injury load.
 // g * (mm/s)^2 / 2e6 = mJ; mm/s * us / 2e6 = mm.
 if(v!==50n||duration!==1000000n||acc!==50n||v*1000000n!==acc*duration||
  (v*duration)%2000000n!==0n||(mass*v*v)%2000000n!==0n||
  !['toward-beast-side','toward-player-side'].includes(impact.sharedVelocity.direction))
  throw Error('Unsupported exact residual passive braking trajectory');
 const travel=v*duration/2000000n,work=mass*v*v/2000000n;
 if(!eq(d.witnessedGroundDissipation,Q.make('impact-work',work)))
  throw Error('Ground dissipation must account for remaining common kinetic energy');
 return {elapsed:Q.make('elapsed',duration),commonDisplacement:Q.make('distance',travel),
  direction:impact.sharedVelocity.direction,separation:structuredClone(d.separation),
  surfaceClearance:Q.make('distance','0'),contactEstablished:true,
  sharedVelocity:{direction:'stationary',speed:Q.make('speed','0')},
  externalDissipation:Q.make('impact-work',work),remainingCommittedTime:Q.make('elapsed','0'),
  postContactMotionResolved:true,noNewAttackOrRestraint:true,requiresCloseRangeResolution:true};
}
function read(s,o,contact,elapsed,ps,bs){
 const row=s.battle.tacticalImpact;
 if(row===undefined){if(s.battle.tacticalPostImpact!==undefined)throw Error('Post-impact receipt requires original impact');return null;}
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
 const stop=s.battle.tacticalPostImpact;
 if(stop===undefined)return expected;
 const z=stop?.source;
 if(!z||stop.seal!==hash(z)||z.origin!==STOP_ORIGIN||z.impactReceipt!==row.seal||
  z.witnessHash!==hash(z.witness)||z.witnessHash===q.witnessHash)
  throw Error('Unverified post-impact motion receipt');
 const stopped=stoppingLaw(s,z.witness,o,row,expected,elapsed);
 if(!eq(stopped,z.result))throw Error('Unverified post-impact braking geometry or energy');
 return {...expected,postMotion:stopped};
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
function settle(s,{intent,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||intent!=='settle_contact_motion'||
  Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual pending post-impact motion and braking witness required');
 const f=s.battle,o=f.tacticalOpening.source,view=require('./encounter').sceneStatus(s).tactical;
 if(!view.impact||view.impact.postContactMotionResolved||f.tacticalPostImpact!==undefined)
  throw Error('No unresolved post-impact motion');
 const p=Combat.get(s,'player'),b=Combat.get(s,f.enemyId);
 // Don't bypass even a Light wound with a generic healthy-body model.
 // This narrow passive response needs a new actual witness for THESE
 // conditions. No serious/critical/collapsed actor resolution yet.
 if([p,b].some(c=>c.status!=='ok'||c.wounds[1]||c.wounds[2]||c.conditions?.length||c.ward)||
  s.player.conditions?.length)throw Error('Unsupported current post-impact condition');
 const parent=f.tacticalImpact,witness=structuredClone(s.log[witnessIndex]),
  result=stoppingLaw(s,witness,o,parent,parent.source.result,view.elapsed);
 const source={origin:STOP_ORIGIN,impactReceipt:parent.seal,witness,witnessHash:hash(witness),result};
 const trial=structuredClone(s);trial.battle.tacticalPostImpact={source,seal:hash(source)};
 C.event(trial,'combat','The remaining common motion decelerates on the witnessed ground; both individuals come to rest without a new impact.',{
  elapsed:Q.add(view.elapsed,result.elapsed),commonDisplacement:result.commonDisplacement,direction:result.direction});
 const after=require('./encounter').sceneStatus(trial).tactical;
 Object.assign(s,trial);
 return {resolved:true,tactical:after,noAdditionalRollOrStamina:true};
}
module.exports=Object.freeze({WITNESS,STOP_WITNESS,read,resolve,settle,tissue});
