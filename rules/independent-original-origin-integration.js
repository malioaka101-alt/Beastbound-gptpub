'use strict';
// Original human Beast-Origin stages III–VIII, sharing one biological
// capacity and one strain history across individually authenticated traits.
// Only one candidate can occupy the active integration route.
const E=require('../engine'),Core=require('./core'),Combat=require('./combat'),
 Health=require('./unified'),World=require('./world'),Lineage=require('./beast-origin-lineage'),
 PC=require('./beast-origin-integration'),Research=require('./independent-original-origin-research'),
 Potential=require('./potential-mechanics'),Early=require('./independent-original-discipline-preparation'),
 Higher=require('./independent-original-higher-architectures'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Lives=require('../world/independent-person-lives'),
 Presence=require('../world/person-presence');
const Custody=require('./independent-material-custody'),Difficulty=require('./situational-difficulty');
const ORIGIN='source-earned-independent-original-endogenous-origin-integration-v1',
 hash=Lineage.hash,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b,
 text=(v,a=25)=>typeof v==='string'&&v.trim().length>=a&&v.length<=900;
// Use the original source authorisation modes. Synthetic material must
// already have been individually produced and authenticated in the world;
// this integration action is not a crafting or synthesis action.
function materialRoute(q,auth){
 const a=auth.source,d=a.witness.details;
 if(a.mode==='self-endogenous'&&a.material.mode==='endogenous'&&
  ['owned-ancestry','authenticated-self-research'].includes(q.rights.mode))return 'endogenous';
 if(a.mode==='licensed-held-relic'&&a.material.mode==='inventory'&&q.rights.mode==='licensed-relic'&&
  typeof d.acquiredBatchSeal==='string')return 'licensed-batch';
 if(a.mode==='informed-donation'&&a.material.mode==='inventory'&&q.rights.mode==='documented-donation'&&
  ['lineage-transfer','pattern-imprint'].includes(q.route)&&d.donorActorId==='player'&&
  d.donorConsent===true&&text(d.individualDonorConsent)&&typeof d.acquiredBatchSeal==='string')return 'donated-batch';
 if(a.mode==='verified-self-synthesis'&&q.route==='synthetic-trait'&&
  q.rights.mode==='authenticated-self-research'&&d.completedIndividualSynthesis===true&&
  text(d.observedOriginalSynthesisProcess)&&text(d.observedOriginalMaterialIdentity)&&
  d.noMaterialCreationByIntegration===true){
  if(a.material.mode==='endogenous')return 'synthetic-endogenous';
  if(a.material.mode==='inventory'&&typeof d.acquiredBatchSeal==='string')return 'synthetic-batch';
 }
 return null;
}
function prerequisite(s,p,id,cutoff=Infinity){
 const {z,q}=Lineage.gmSource(s,id,p.actorId),proof=Research.integrationProof(s,p,id,cutoff);
 if(!proof||!q.rights?.verified||q.energyMode!=='metabolic'||
  !text(q.humanExpression)||!text(q.independentAdaptationLimit)||
  (q.effectAdapter!=null&&q.effectAdapter!=='local-footing'))return null;
 const auth=PC.authorisation(s,id,z.seal,q,p.actorId);
 const route=materialRoute(q,auth),relic=['licensed-batch','synthetic-batch','donated-batch'].includes(route);
 if(!route||auth.source.witness.details.actorId!==p.actorId)return null;
 // All actual verified observations must precede any physiological work.
 const researchRows=p.originalOriginPatternResearch.sessions.filter(x=>
  [proof.mappingSeal,...Object.values(proof.screens)].includes(x.seal));
 if(researchRows.length!==5)return null;
 const end=Math.max(q.minute,auth.source.minute,...researchRows.map(x=>x.source.minute+x.source.actualMinutes));
 return {q,proof,auth,end,relic,route};
}
function blank(base){
 return {next:3,capacity:E.HUMAN_ORIGIN_BASELINE.capacity,load:0,rejectionRisk:0,
  strain:0,candidate:null,stableTraits:[],seededAt:null,lastEnd:base.end,lastDay:-1,firstCompletion:null,
  expressionSeal:null};
}
function view(state){
 return {next:state.next,capacity:state.capacity,load:state.load,rejectionRisk:state.rejectionRisk,
 strain:state.strain,candidate:state.candidate,stableTraits:[...state.stableTraits],seededAt:state.seededAt};
}
function mode(s,p,q,step,minute,grouped=false){
 const rule=step==='care'?{attribute:'wis',skill:'medicine'}:PC.RULES[step],
  dimension=step==='care'?null:Potential.ORIGIN_STEPS[step],
  proof=dimension!==null&&grouped?Potential.biologicalAptitude(s,step,p.actorId):null,
  aptitude=dimension===null?0:proof?proof.modifier:Potential.bonus(p.mechanicalFoundation.unassessedPotential[dimension]),
  attr=p.mechanicalFoundation.baselineAttributes[rule.attribute],
  rank=require('./independent-original-civic-practice').rankAt(s,p,rule.skill,minute);
 if(rank===null)throw Error('Original independent skill history altered');
 return {dimension,aptitude,...(proof?{groupedAptitude:proof}:{}),...(step==='care'?
  {dc:15,modifier:Math.floor((attr-10)/2)+2*rank,cost:2,minimum:45}:
  PC.stageSpec(step,q.integrationLoad,attr,rank,aptitude))};
}
// Only a previously accepted exact batch, not an undifferentiated item
// count. Conservatively reject any intervening withdrawal/use of that item.
function batchAt(p,auth,minute){
 const d=auth?.source?.witness?.details,m=auth?.source?.material,
  rows=p?.originalMaterialCustody?.rows||[],i=rows.findIndex(x=>x.seal===d?.acquiredBatchSeal),r=rows[i],q=r?.source;
 if(!m||m.mode!=='inventory'||!q||r.seal!==hash(q)||q.actorId!==p.actorId||
  q.kind!=='offer'||q.accepted!==true||q.minute+5>auth.source.minute||auth.source.minute>minute||
  !int(q.items?.[m.item],m.quantity)||rows.slice(i+1).some(x=>x.source.minute<minute&&
   (x.source.kind==='consume'||x.source.kind==='pocket-transfer'&&x.source.direction==='store')&&
   Object.hasOwn(x.source.items||{},m.item)))return null;
 // This route covers an actual player-owned material gift, explicitly
 // dedicated to this individual's source before seeding. It does not
 // collect tissue, create material, or speak for another living donor.
 if(auth.source.mode==='informed-donation'){
  const offer=q.witness?.details;
  if(d.donorActorId!=='player'||d.donorConsent!==true||offer?.donorActorId!=='player'||
   offer.donorConsent!==true||offer.originDonationSourceId!==auth.source.sourceId||
   !text(offer.informedMaterialDonation)||offer.noObligationOrCompelledExtraction!==true)return null;
 }
 return {item:m.item,quantity:m.quantity,batchSeal:r.seal};
}
function witnessValid(s,p,a,base){
 const w=a.witness,d=w?.details;
 if(w?.type!=='story'||typeof w.text!=='string'||!w.text.trim()||
  w.day!==a.day+1||w.time!==E.clock({world:{minutes:a.minute}})||
  d?.actorId!==p.actorId||d.location!==a.site||d.sourceId!==a.sourceId||
  (base.route==='donated-batch'?
   (!text(d.independentInformedDonationRights)||d.materialAuthorisationSeal!==base.auth.seal||
    d.acquiredBatchSeal!==base.auth.source.witness.details.acquiredBatchSeal||d.actualSelfOwnedMechanism!==true):
   base.route.startsWith('synthetic-')?
   (!text(d.independentSyntheticMaterialRights)||d.materialAuthorisationSeal!==base.auth.seal||
    !text(d.observedSynthesisedIndividualMechanism)||d.actualSelfOwnedMechanism!==true||
    (base.relic&&d.acquiredBatchSeal!==base.auth.source.witness.details.acquiredBatchSeal)):
   base.relic?(!text(d.independentLicensedMaterialRights)||d.materialAuthorisationSeal!==base.auth.seal||
   d.acquiredBatchSeal!==base.auth.source.witness.details.acquiredBatchSeal||d.actualSelfOwnedMechanism!==true):
   !text(d.independentIndividualEndogenousRights)||d.actualSelfOwnedMechanism!==true))return false;
 try{return eq(PC.stageWitness({...s,world:{...s.world,location:a.site},log:[w]},0,a.sourceId,a.step),w);}
 catch{return false;}
}
function allowed(state,step,minute,load){
 if(step==='care')return state.strain>0;
 return step===state.next&&state.next<=8&&state.strain<5&&
  (step===3?state.candidate===null&&state.load+load<=state.capacity:state.candidate!==null)&&
  (step!==4||minute>=state.seededAt+90);
}
function canStartAnother(state,id,load){
 return state.next===9&&state.candidate===null&&state.strain<5&&
  !state.stableTraits.includes('human_origin_'+id)&&state.load+load<=state.capacity;
}
function startAnother(state){
 state.next=3;state.seededAt=null;state.expressionSeal=null;state.firstCompletion=null;
}
function checkRecord(roll,sp){
 const margin=roll+sp.modifier+Core.naturalAdjustment(roll)-sp.dc;
 return {roll,modifier:sp.modifier,dc:sp.dc,margin,degree:Core.degree(margin),success:margin>=0};
}
function apply(state,a,q,check,seal){
 if(!a.accepted)return false;
 if(a.step==='care'){
  if(check.success)state.strain=Math.max(0,state.strain-2);
  return false;
 }
 const result=PC.stageConsequence(a.step,q.integrationLoad,check);
 state.strain=Math.min(100,state.strain+result.strainAdded);
 state.rejectionRisk=Math.min(100,state.rejectionRisk+result.riskAdded);
 if(check.success){
  if(a.step===3){state.load+=result.loadAdded;state.candidate=a.sourceId;state.seededAt=a.minute;}
  if(a.step===6)state.expressionSeal=seal;
  if(a.step===8){
   state.stableTraits.push('human_origin_'+a.sourceId);state.candidate=null;state.firstCompletion=seal;
  }
  state.next++;
 }
 return result.strainAdded>0;
}
function replay(s,p,cutoff=Infinity){
 const l=p?.originalOriginIntegrations;
 if(l===undefined)return null;
 const w=Realm.peek(s),body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id];
 if(!body?.npcOrigin?.seal||!life||!People.verify(w,p)||!Lives.verifyEntry(w,life)||
  l.origin!==ORIGIN||!Array.isArray(l.rows)||!l.rows.length||l.rows.length>480)return null;
 if(l.rows[0].source.minute>=cutoff)return blank({end:0});
 let activeId=l.sourceId,base=prerequisite(s,p,activeId,l.rows[0]?.source?.minute);
 if(!base||l.sourceSeal!==base.proof.sourceSeal||l.authSeal!==base.auth.seal||
  !eq(l.clinicalProof,base.proof))return null;
 const state=blank(base),used=new Set();
 for(const row of l.rows){
  const a=row?.source,sh=a?.shift;
  if(a?.minute>=cutoff||a?.minute+a?.actualMinutes>cutoff)break;
  if(a&&a.sourceId!==activeId){
   const next=prerequisite(s,p,a.sourceId,a.minute);
   if(!next||a.step!==3||!canStartAnother(state,a.sourceId,next.q.integrationLoad)||
    a.minute<next.end)return null;
   base=next;activeId=a.sourceId;startAnother(state);
  }
  if(!a||row.seal!==hash(a)||a.origin!==ORIGIN||a.actorId!==p.actorId||
   a.identityOriginHash!==p.originHash||a.foundationSeal!==p.mechanicalFoundation.seal||
   a.combatSeal!==body.npcOrigin.seal||a.sourceId!==activeId||a.sourceSeal!==base.proof.sourceSeal||
   a.authSeal!==base.auth.seal||!eq(a.clinicalProof,base.proof)||
   !int(a.minute,state.lastEnd,s.world.minutes)||!int(a.day,state.lastDay+1)||
   a.day!==Math.floor(a.minute/1440)||!allowed(state,a.step,a.minute,base.q.integrationLoad)||
   !eq(a.before,view(state))||!witnessValid(s,p,a,base)||a.witnessHash!==hash(a.witness)||
   !Lineage.witnessed(s,a.witness)||used.has(a.witnessHash)||
   !Presence.historicalEmergentShift(p,sh,a.site,a.minute)||
   !int(a.rngBefore,1,4294967295)||a.personality!==p.personality||!int(a.fatigue,0,100)||
   a.chance!==Early.chance({personality:a.personality,fatigue:a.fatigue})||
   !int(a.staminaBefore,1)||!int(a.maxBefore,a.staminaBefore)||a.maxAfter!==a.maxBefore||
   !eq(a.woundsBefore,[0,0,0])||a.noSpeciesAbilityOrAutomaticHumanStage!==true)return null;
  const sp=mode(s,p,base.q,a.step,a.minute,a.law?.groupedAptitude!==undefined),rng={rngState:a.rngBefore};
  sp.dc=PC.stageResistance(s,sp.dc,a);
  if(!eq(a.law,sp)||!int(a.plannedMinutes,sp.minimum,480)||a.minute%1440<480||
   a.minute%1440+a.plannedMinutes>1080||a.staminaBefore<sp.cost||
   a.choice!==Core.die(rng,100)||a.accepted!==(a.choice<=a.chance))return null;
  const check=a.accepted?checkRecord(Core.die(rng,20),sp):null,
   wounded=apply(state,a,base.q,check,row.seal),spent=a.accepted?sp.cost:0;
  if(!eq(a.check,check)||a.rngAfter!==rng.rngState||a.staminaSpent!==spent||
   a.staminaAfter!==a.staminaBefore-spent||!eq(a.woundsAfter,wounded?[1,0,0]:[0,0,0])||
   a.actualMinutes!==(a.accepted?a.plannedMinutes:5)||a.minute+a.actualMinutes>s.world.minutes||
   !eq(a.after,view(state)))return null;
  if(a.accepted&&a.step===3){
   if(base.relic){
    const batch=batchAt(p,base.auth,a.minute);
    if(!batch||!eq(a.material,{mode:'inventory',...batch,materialDebitSeal:a.material?.materialDebitSeal})||
     !Custody.debitProof(s,p,a.material.materialDebitSeal,{[batch.item]:batch.quantity},'origin-relic-seeding',a.witnessHash,a.minute))return null;
   }else if(!eq(a.material,{mode:'endogenous',originIdentityHash:base.auth.seal}))return null;
  }else if(!eq(a.material,{mode:'none'}))return null;
  used.add(a.witnessHash);state.lastEnd=a.minute+a.actualMinutes;state.lastDay=a.day;
 }
 state.activeSourceId=activeId;
 return cutoff!==Infinity||l.lastAttemptDay===state.lastDay?state:null;
}
function verify(s,p){if(p?.originalOriginIntegrations===undefined)return true;try{return replay(s,p)!==null;}catch{return false;}}
function work(s,{actorId,sourceId,witnessIndex,minutes,...extra}={},care=false){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1)||typeof sourceId!=='string')
  throw Error('Original individual, exact source, fresh biological witness and duration only');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||p.status!=='active'||
  p.ageBand!=='adult, exact birthday not established'||!present?.presence||body?.npcOrigin?.actorId!==actorId||
  !E.LOCATIONS[site]||s.battle||s.encounter||!Health.currentNpcWoundCondition(s,actorId)||
  body.status!=='ok'||body.wounds.some(x=>x!==0))
  throw Error('Actual present uninjured independent human required for original biological integration');
 const old=p.originalOriginIntegrations,prior=old?replay(s,p):null;
 if(old&&!prior)throw Error('Original independent biological integration history altered');
 const switching=!!prior&&prior.activeSourceId!==sourceId,
  activeRows=old?.rows?.filter(x=>x.source.sourceId===sourceId)||[],
  base=prerequisite(s,p,sourceId,activeRows[0]?.source?.minute??minute);
 if(!base)throw Error('Actual completed mapping and four clinical sources with original material rights required');
 const state=prior||blank(base);
 if(switching){
  if(care||!canStartAnother(state,sourceId,base.q.integrationLoad)||base.end>minute)
   throw Error('Only a distinct compatible trait after completion of the prior candidate and within remaining capacity is allowed');
  startAnother(state);
 }
 const step=care?'care':state.next;
 if(!allowed(state,step,minute,base.q.integrationLoad))
  throw Error('Original next biological stage, occupied capacity, rejection window or care prerequisite not satisfied');
 const sp=mode(s,p,base.q,step,minute,s.mechanicsVersion===2),planned=minutes??(care?60:Math.max(90,sp.minimum)),
  l=old||{origin:ORIGIN,sourceId,sourceSeal:base.proof.sourceSeal,authSeal:base.auth.seal,
   clinicalProof:base.proof,rows:[],lastAttemptDay:-1};
 const a={origin:ORIGIN,actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,
  combatSeal:body.npcOrigin.seal,sourceId,sourceSeal:base.proof.sourceSeal,authSeal:base.auth.seal,clinicalProof:base.proof,
  step,site,day,minute,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
  law:sp,plannedMinutes:planned,before:view(state),noSpeciesAbilityOrAutomaticHumanStage:true,
  ...Difficulty.protocol(witness.details,s.mechanicsVersion===2)};
 sp.dc=PC.stageResistance(s,sp.dc,a);
 const batch=base.relic&&step===3?batchAt(p,base.auth,minute):null;
 if(base.relic&&step===3&&(!batch||!Custody.canConsume(s,p,{[batch.item]:batch.quantity})))
  throw Error('The exact previously accepted licensed material batch is no longer available');
 if(!witnessValid(s,p,a,base)||!int(planned,sp.minimum,480)||minute<state.lastEnd||state.lastDay>=day||
  Higher.usedDay(p,day)||s.mechanicsVersion===2&&Early.candidateUsedDay(p)>=day||minute%1440<480||minute%1440+planned>1080||body.stamina<sp.cost||
  l.rows.length>=480||l.rows.some(x=>x.source.witnessHash===a.witnessHash))
  throw Error('Fresh paid original biological evidence and safe unused personal discipline day required');
 Lineage.archive(s,base.auth.source.witness);Lineage.archive(s,witness);
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds];
 let check=null,material={mode:'none'};
 if(accepted){
  const actual=Core.check(s,{modifier:sp.modifier,dc:sp.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original individual Origin '+(care?'clinical care':PC.STEPS[step])});
  check=checkRecord(actual.roll,sp);body.stamina-=sp.cost;
  if(step===3){
   if(base.relic)material={mode:'inventory',...batch,materialDebitSeal:Custody.consume(s,p,{[batch.item]:batch.quantity},'origin-relic-seeding',witness)};
   else material={mode:'endogenous',originIdentityHash:base.auth.seal};
  }
  if(apply(state,{...a,accepted},base.q,check,null))Combat.harm(s,body,2);
 }
 Object.assign(a,{rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,
  accepted,check,material,actualMinutes:accepted?planned:5,staminaBefore,
  staminaSpent:accepted?sp.cost:0,staminaAfter:body.stamina,maxBefore,maxAfter:body.maxStamina,
  woundsBefore,woundsAfter:[...body.wounds],after:view(state)});
 l.rows.push({source:a,seal:hash(a)});l.lastAttemptDay=day;p.originalOriginIntegrations=l;
 E.advance(s,a.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent endogenous human integration failed replay');
 return {actorId,independentlyAccepted:accepted,elapsedMinutes:a.actualMinutes,
  noSpeciesAbilityOrAutomaticHumanStage:true,privateToGM:true};
}
function privateStatus(s,p){
 if(!p?.originalOriginIntegrations)return null;
 const state=replay(s,p);if(!state)throw Error('Original independent endogenous Origin history altered');
 return {privateToGM:true,sourceId:state.activeSourceId,...view(state),
  completedTraits:p.originalOriginIntegrations.rows.filter(x=>x.source.step===8&&x.source.check?.success).map(x=>({sourceId:x.source.sourceId,sourceHash:x.seal})),
  actualHumanExpressionSource:state.expressionSeal,completedIndividualTraitSource:state.firstCompletion,
  noSpeciesAbilityOrAutomaticHumanStage:true};
}
function footingProof(s,p,id,minute){
 const l=p?.originalOriginIntegrations;
 if(!l||!verify(s,p))return null;
 const past=l.rows.filter(x=>x.source.minute+x.source.actualMinutes<=minute),
  first=past.find(x=>x.source.sourceId===id),q=first&&prerequisite(s,p,id,first.source.minute)?.q;
 if(q?.effectAdapter!=='local-footing')return null;
 const expressed=past.find(x=>x.source.sourceId===id&&x.source.step===6&&x.source.check?.success),last=past.at(-1);
 if(!expressed||!last||last.source.after.strain>=5)return null;
 return {kind:'origin',sourceId:id,sourceHash:expressed.seal};
}
// Historical clinical view never reads future trait work or awards an
// integrated trait from a map. Recursion between clinical owners is bounded
// by the strictly earlier completed physiological and screening decisions.
function historicalState(s,p,minute){
 const l=p?.originalOriginIntegrations,b=E.HUMAN_ORIGIN_BASELINE;
 if(!l?.rows?.some(x=>x.source.minute+x.source.actualMinutes<=minute))
  return {capacity:b.capacity,load:b.load,stableTraits:[],sourceSeal:null};
 const state=replay(s,p,minute);
 if(!state)return null;
 const row=l.rows.filter(x=>x.source.minute+x.source.actualMinutes<=minute).at(-1);
 return {capacity:state.capacity,load:state.load,stableTraits:[...state.stableTraits],sourceSeal:row.seal};
}
module.exports={ORIGIN,verify,historicalState,canStartAnother,batchAt,materialRoute,privateStatus,work,footingProof,care:(s,p)=>work(s,p,true)};
