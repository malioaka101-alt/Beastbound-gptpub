'use strict';
// Existing ORIGINAL Meridian anatomy is physical, not a dossier-only label.
// Apply ONLY source-verified cumulative human Combat bonuses, to the SAME
// original independently witnessed combatant. No new rank law, free training,
// free recovery, alternate health pool, equipment claim, or NPC technique.
const B=require('./build'),Gate=require('./meridian-shared-original-gates'),
 Disc=require('./disciplines');
const Crypto=require('node:crypto');
const H=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const ORIGIN='source-earned-original-meridian-human-combat-parity-v1';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function sourceProfile(s,p){
 const info=Disc.npcMeridianPrivateStatus(s,p.actorId),
  stage=info.originalMeridianStageEarned;
 if(!Number.isInteger(stage)||stage<1||stage>9)return null;
 // Disc.npcMeridianPrivateStatus already replayed the deepest real
 // chronological owner (including incomplete current-stage journals).
 // Never rerun the same source chain a second time for this Combat view.
 const gates=info.originalStageThreeIndividualGates||[],
  routes=info.originalStageFiveWebRoutes||[],
  extraordinary=new Set(routes.flatMap(x=>x.segments||[])
   .filter(x=>x.kind==='extraordinary').map(x=>x.number)).size;
 const profile=stage<3?B.meridianProfile(stage,{meridians:12}):
  Gate.profile(stage,gates,{seaRings:stage>=4?1:0,
   extraordinary,webComplete:stage>=5,intentDepth:stage>=6?1:0});
 const physical=profile.bonuses;
 const proof=stage===1?
  p.meridianTraining.sessions.findLast(x=>
   x.source?.outcome==='breakthrough'&&x.source?.earnedStageAfter===1)?.seal:
  stage===2?p.originalMeridianLadder.originalStageTwoSourceHash:
  stage===3?gates.at(-1)?.sourceHash:
  stage===4?p.originalMeridianSea.attempts.at(-1)?.seal:
  stage===5?p.originalMeridianWeb.originalStageFiveSourceHash:
  p.originalMeridianAdvanced.achieved[stage]?.originalSourceHash;
 if(typeof proof!=='string'||!/^[a-f0-9]{64}$/.test(proof))
  throw Error('Original individual Meridian physical bonus lacks earned source');
 return {stage,openedGates:gates.length,proof,physical};
}
function originalHuman(p){
 const a=p.mechanicalFoundation?.baselineAttributes;
 if(!a)throw Error('Original source-derived human anatomy required');
 const x=k=>Math.floor((a[k]-10)/2);
 return B.humanStats({vigor:x('con'),agility:x('dex'),
  wits:x('wis'),will:x('wis'),might:x('str')},{
   skills:{Melee:0},size:'Medium'});
}
function expected(base,bonuses){
 return {toughness:base.toughness+(bonuses.toughness||0),
  boxes:[base.boxes[0]+(bonuses.light||0),
   base.boxes[1]+(bonuses.serious||0),
   base.boxes[2]+(bonuses.critical||0)],
  maxStamina:base.stamina+(bonuses.stamina||0),
  wpr:bonuses.wpr||0};
}
// Independently earned Body anatomy shares the original Combat body, not
// Meridian's rank. Replay each present owner before combining permanent
// source bonuses; incomplete cycles grant nothing.
function verifiedBodyBonuses(s,p){
 const b={stamina:0,toughness:0,serious:0,critical:0},
  first=p.originalFirstPowerMilestones?.body,
  two=p.originalBodyCycleTwo,three=p.originalBodyOrganCycleThree,
  four=p.originalBodyNerveSenseFour,living=p.originalBodyLivingPhysiques;
 if(first){
  if(!require('./independent-original-discipline-preparation').verify(s,p)||
   first.kind!=='body-muscle-tendon-cycle-one'||
   first.maxStaminaAfter!==first.maxStaminaBefore+2)
   throw Error('Original Body I gain failed source replay');
  b.stamina+=2;
 }
 if(two){
  if(!require('./independent-original-body-cycle-two').verify(s,p))
   throw Error('Original Body II gain failed source replay');
  if(two.completed&&s.mechanicsVersion!==2){const law=require('./body-shared-original-cycle-two');
   b.toughness+=law.toughGain;b.serious+=law.seriousBoxGain;}
 }
 if(three){
  if(!require('./independent-original-body-organ-cycle-three').verify(s,p))
   throw Error('Original Body III gain failed source replay');
  if(three.completed){const law=require('./body-shared-original-organ-cycle-three');
   b.stamina+=law.STAMINA_GAIN;if(s.mechanicsVersion!==2){b.toughness+=law.TOUGHNESS_GAIN;
   b.critical+=law.CRITICAL_BOX_GAIN;}}
 }
 if(four){
  if(!require('./independent-original-body-nerve-sense-four').verify(s,p))
   throw Error('Original Body IV gain failed source replay');
  if(four.completed)b.stamina+=require('./body-shared-original-nerve-sense').STAMINA_GAIN;
 }
 if(living){
  if(!require('./independent-original-body-living-physiques').verify(s,p))
   throw Error('Original Body V–VII gains failed source replay');
  const law=require('./body-shared-original-living-physique');
  for(const [cycle,entry] of Object.entries(living.cycles||{})){
   if(!entry.completed)continue;
   if(!law.SPEC[cycle]||!Number.isInteger(law.SPEC[cycle].bonus))
    throw Error('A completed Body cycle lacks an original physical law');
   b.stamina+=law.SPEC[cycle].bonus;
  }
 }
 return b;
}
function synchronize(s,p){
 if(!p?.actorId||!p.actorId.startsWith('emergent:'))
  throw Error('Independent source-owned original human required');
 const body=s.table?.combatants?.['npc_'+p.id],
  source=body?.npcOrigin;
 if(!source||source.actorId!==p.actorId||
  source.foundationSeal!==p.mechanicalFoundation?.seal||
  source.originalUnarmouredHumanBaseline!==true)
  throw Error('Actual original witnessed human Combat body is required');
 const earned=sourceProfile(s,p);
 if(!earned)return {applied:false,noUnverifiedPower:true};
 const base=originalHuman(p),prior=body.originalMeridianPhysical,
  bodyGains=verifiedBodyBonuses(s,p);
 const previousBonus=prior?.bonuses||
  (p.meridianTraining?.earnedStage===1&&
   body.maxStamina===base.stamina+bodyGains.stamina+
    B.meridianProfile(1).bonuses.stamina?
   B.meridianProfile(1).bonuses:{});
 const before=expected(base,previousBonus),after=expected(base,earned.physical);
 for(const totals of [before,after]){
  totals.maxStamina+=bodyGains.stamina;
  totals.toughness+=bodyGains.toughness;
  totals.boxes[1]+=bodyGains.serious;
  totals.boxes[2]+=bodyGains.critical;
 }
 if(prior){
  const {seal,...sourceData}=prior;
  if(prior.origin!==ORIGIN||prior.actorId!==p.actorId||
   prior.originalCombatEntrySeal!==body.npcOrigin.seal||
   seal!==H(sourceData))
   throw Error('Original Meridian Combat bonus record was altered');
 }
 if(body.toughness!==before.toughness||
  !same(body.boxes,before.boxes)||
  body.maxStamina!==before.maxStamina||
  body.wpr!==before.wpr)
  throw Error('NPC Combat ancestry differs from original source bonus; no overwrite or free stat rewrite');
 if(body.wounds.some((v,i)=>v>after.boxes[i]))
  throw Error('A genuine existing Combat injury cannot be erased by changed anatomy');
 const staminaDelta=after.maxStamina-before.maxStamina;
 if(staminaDelta<0)
  throw Error('Original earned human Meridian stamina cannot regress without source');
 body.maxStamina=after.maxStamina;
 body.stamina=Math.min(after.maxStamina,body.stamina+staminaDelta);
 body.toughness=after.toughness;
 body.boxes=[...after.boxes];
 body.wpr=after.wpr;
 const proof={origin:ORIGIN,actorId:p.actorId,
  originalCombatEntrySeal:body.npcOrigin.seal,
  originalStage:earned.stage,
  originalOpenedGates:earned.openedGates,
  originalMilestoneHash:earned.proof,
  bonuses:structuredClone(earned.physical),
  absolute:after,
  noAutomaticAbilityTechniqueHealingOrSecondPool:true};
 body.originalMeridianPhysical={...proof,seal:H(proof)};
 return {applied:!same(before,after),originalStage:earned.stage,
  sourceHash:earned.proof,actualOriginalCombatBonuses:after,
  noTechniqueOrFreeHeal:true};
}
module.exports={ORIGIN,sourceProfile,synchronize,verifiedBodyBonuses};
