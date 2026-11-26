'use strict';
// Original independent spatial movement and bounded local weaving.
// Only a genuine original personal exterior Anchor II can supply the
// coordinate reference. No vault access, long-range travel or opened rift.
const E=require('../engine'),Core=require('./core'),Combat=require('./combat'),
 Health=require('./unified'),World=require('./world'),
 Anchor=require('./independent-original-rift-exterior-anchor-two'),
 Fold=require('./rift-fold-step'),Weave=require('./rift-boundary-weaving'),
 Exterior=require('./rift-shared-original-exterior-sense'),
 Law=require('./rift-shared-original-local-spatial-law'),
 Early=require('./independent-original-discipline-preparation'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Lives=require('../world/independent-person-lives'),Presence=require('../world/person-presence'),
 Cosmos=require('../world/cosmology-ledger');
const Pocket=require('./rift-pocket-architecture'),Adapt=require('./rift-adaptation'),Custody=require('./independent-material-custody'),Mastery=require('./scoped-capability-mastery'),Capability=require('./rift-adaptation-capability');
const ORIGIN='source-earned-independent-original-local-spatial-action-v1',
 hash=Exterior.digest,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b;
function proof(s,p){
 const r=p?.originalRiftExteriorAnchor;
 if(!r?.completed||!Anchor.verify(s,p)||r.anchor?.location!=='ruins')return null;
 const win=r.attempts.find(x=>x.source.completedAfter);
 return win?{seal:win.seal,anchorHash:hash(r.anchor),
  endMinute:win.source.startMinute+win.source.actualMinutes}:null;
}
function boundary(s){
 const c=Cosmos.peek(s)||Cosmos.seed(),b=c.boundaries?.riftglass_wardline;
 return !!b&&b.siteId==='riftglass_vault'&&b.visibility==='public'&&
  b.noProvenPassage===true&&Cosmos.validate(c,s);
}
function witnessValid(s,p,q){
 const w=q.witness;
 if(w?.details?.actorId!==p.actorId||typeof w.text!=='string'||!w.text.trim()||
  w.day!==q.day+1||w.time!==E.clock({world:{minutes:q.minute}}))return false;
 // Original player owners validate the exact same physical measurement
 // fields; the read-only historical view supplies only that saved event.
 try{
  const view={...s,world:{...s.world,location:'ruins'},log:[w]};
  return eq(q.kind==='fold'?Fold.evidence(view,0):q.kind==='weave'?Weave.observed(view,0):
   q.kind==='pocket'?Pocket.witness(view,0):Adapt.witness(view,0),w);
 }catch{return false;}
}
function blank(base){return {step:2,position:null,foldStrain:0,weaveStrain:0,
 firstFold:null,firstWeave:null,weaves:[],end:base.endMinute,
 pocketStrain:0,adaptationStrain:0,adaptationProgress:0,attemptedPockets:[],pockets:[],firstPocket:null,firstAdaptation:null};}
const WeaveCapability=require('./rift-weave-capability'),DomainCapability=require('./rift-domain-capability');
function activeWeave(state,segment,minute){
 return state.weaves.filter(x=>x.segmentId===segment&&x.activeFrom<=minute&&minute<x.activeUntil).at(-1)||null;
}
// Historical read only; full reciprocal Domain replay at aggregate verification.
function domainSupport(p,segment,minute,scoped=false,risk=0){
 if(scoped){const rows=(p.originalRiftBoundaryDomains?.rows||[]).filter(x=>x.seal===hash(x.source));const result=DomainCapability.support(rows,segment,minute,5,risk);return rows.find(x=>x.seal===result.sourceSeal)||null;}return (p.originalRiftBoundaryDomains?.rows||[]).findLast(x=>{const q=x.source,d=q.witness?.details;return x.seal===hash(q)&&q.kind==='domain'&&q.accepted&&q.check?.success&&d?.mode==='reinforce'&&d.segmentId===segment&&q.minute+q.actualMinutes<=minute&&minute<q.minute+q.actualMinutes+d.durationMinutes;});}
function mode(p,state,q,prior=[]){
 const rank=q.candidateSkillRank??0;
 const d=q.witness.details,risk=Law.pressureAdjust(q.pressure),
  attribute=p.mechanicalFoundation.baselineAttributes.int;
 if(q.kind==='fold'){
  const patch=activeWeave(state,d.segmentId,q.minute);
  const weave=q.weaveEnvelopeProtocol===1?(WeaveCapability.covers(patch,d.segmentId,q.minute,5,risk)?1:0):patch?.mode==='reinforce'?1:0,domain=q.candidateSkillRank!==undefined?domainSupport(p,d.segmentId,q.minute,q.domainEnvelopeProtocol===1,risk):null,mitigation=domain?2:weave;
  const supportSeal=domain?.seal??(weave?patch.sourceSeal:null),candidate=q.candidateSkillRank!==undefined;
  const ref=candidate?Mastery.referenceLaw(prior,q,!domain&&weave&&patch.activeUntil>=q.minute+5?patch.sourceSeal:null):d.referencePattern===undefined?null:false;
  if(ref===false||ref&&(domain||weave&&patch.activeUntil<q.minute+5))return null;
  const sp=Law.foldSpec(d.measuredDistanceMetres,state.foldStrain,risk,attribute,rank,weave,domain?2:0),mastery=candidate&&mitigation===0?Mastery.foldControl(prior,q):null;
  const v=d.voidLoadInterference;if(v!==undefined&&!candidate)return null;
  let adjustment=0;try{if(v!==undefined)adjustment=require('./void-load-constitution').adjustment(p.mechanicalFoundation.congenitalPhenotype,q.witness,q.minute,p.actorId);}catch{return null;}
  return {...sp,modifier:sp.modifier+adjustment,dc:sp.dc-(mastery?.controlDC??0)+(ref?.coordinationDC??0),supportSeal,mitigation,...(mastery?{masteryControl:mastery}:{}),...(ref?{referenceResolution:ref}:{})};
 }
 if(d.voidLoadInterference!==undefined)return null;
 if(q.kind==='pocket'){
  const patch=activeWeave(state,d.segmentId,q.minute);
  const design=q.storageDesignProtocol===1?Law.pocketDesign(prior,q):null;if(q.storageDesignProtocol===1&&!design)return null;
  return {...Law.pocketSpec(d.capacityUnits,q.plannedMinutes,state.pocketStrain,risk,attribute,rank),supportSeal:patch?.sourceSeal??null,mitigation:0,...(design?{storageDesignResolution:design}:{})};
 }
 if(q.kind==='adaptation'){
  const plan=q.adaptationExercise!==undefined?Capability.plan(prior,q,state.adaptationProgress===2):null;
  if(q.adaptationExercise!==undefined&&(!plan||!eq(q.adaptationExercise,plan.exercise)))return null;
  const design=q.regulationDesignProtocol===1?Capability.regulationDesign(prior,q):null;if(q.regulationDesignProtocol===1&&!design)return null;
  return {...Law.adaptationSpec(plan?(plan.controlDC?2:0):state.adaptationProgress,q.plannedMinutes,state.adaptationStrain,risk,p.mechanicalFoundation.baselineAttributes.con,rank),supportSeal:null,mitigation:0,...(plan?{adaptationPlan:plan}:{}),...(design?{regulationDesignResolution:design}:{})};
 }
 const control=q.weaveEnvelopeProtocol===1?WeaveCapability.control(prior,q):undefined;
 const design=q.weaveEnvelopeProtocol===1&&q.constructionDesignProtocol===1?WeaveCapability.design(prior,q):null;
 if(q.constructionDesignProtocol===1&&!design)return null;
 const sp=Law.weaveSpec(d.areaSquareMetres,q.plannedMinutes,state.weaveStrain,risk,attribute,rank);
 return {...sp,dc:sp.dc-(control?.controlDC??0),weaveControl:control,...(design?{constructionDesignResolution:design}:{}),supportSeal:null,mitigation:0};
}
function eligible(state,q){
 const d=q.witness.details;
 if(q.kind==='fold')return state.foldStrain<30&&
  (state.position===null||state.position===d.fromObservedPosition);
 if(q.kind==='pocket'){
  const patch=activeWeave(state,d.segmentId,q.minute);
  return state.step>=4&&state.pocketStrain<30&&!state.attemptedPockets.includes(d.pocketId)&&
   (q.weaveEnvelopeProtocol===1?WeaveCapability.covers(patch,d.segmentId,q.minute,q.plannedMinutes,q.riskAdjustment):patch?.mode==='reinforce'&&patch.activeUntil>=q.minute+q.plannedMinutes);
 }
 if(q.kind==='adaptation')return state.step>=5&&state.adaptationStrain<24;
 return state.step>=3&&state.weaveStrain<30&&!activeWeave(state,d.segmentId,q.minute);
}
function checkRecord(roll,sp){
 const margin=roll+sp.modifier+Core.naturalAdjustment(roll)-sp.dc;
 return {roll,modifier:sp.modifier,dc:sp.dc,margin,degree:Core.degree(margin),success:margin>=0};
}
function snapshot(state){
 return {step:state.step,position:state.position,foldStrain:state.foldStrain,weaveStrain:state.weaveStrain};
}
const advancedKind=k=>k==='pocket'||k==='adaptation';
const validDuration=(k,m)=>k==='fold'?m===5:k==='weave'?int(m,45,240):k==='pocket'?int(m,180,480):k==='adaptation'&&int(m,45,180);
function advancedSnapshot(state){return {pocketStrain:state.pocketStrain,adaptationStrain:state.adaptationStrain,
 adaptationProgress:state.adaptationProgress,attemptedPockets:[...state.attemptedPockets],
 pockets:state.pockets.map(({sourceSeal,...p})=>p)};}
function apply(state,q,check,seal,plan=null,phenotype=null){
 if(!q.accepted)return false;
 const d=q.witness.details,added=q.kind==='pocket'?Law.pocketStrainAdded(check):q.kind==='fold'?require('./congenital-phenotype').foldStrain(phenotype,check,d.measuredDistanceMetres,q.riskAdjustment):Law.strainAdded(check);
 if(q.kind==='fold'){
  state.position=check.success?d.toObservedPosition:d.fromObservedPosition;
  state.foldStrain=Math.min(100,state.foldStrain+added);
  if(check.success&&state.step===2){state.step=3;state.firstFold=seal;}
 }else if(q.kind==='pocket'){
  state.pocketStrain=Math.min(100,state.pocketStrain+added);state.attemptedPockets.push(d.pocketId);
  if(check.success){
   if(state.step===4){state.step=5;state.firstPocket=seal;}
   state.pockets.push({sourceSeal:seal,pocketId:d.pocketId,segmentId:d.segmentId,
    capacity:d.capacityUnits,opened:q.minute+q.plannedMinutes,expiresAt:q.minute+q.plannedMinutes+d.lifetimeHours*60});
  }
 }else if(q.kind==='adaptation'){
  state.adaptationStrain=Math.min(100,state.adaptationStrain+added);
  state.adaptationProgress=plan?Capability.response(plan,check,state.adaptationProgress).progress:Math.min(2,state.adaptationProgress+(check.success?1:0));
  if(state.adaptationProgress===2&&state.step===5){state.step=6;state.firstAdaptation=seal;}
 }else{
  state.weaveStrain=Math.min(100,state.weaveStrain+added);
  if(check.success){
   if(state.step===3){state.step=4;state.firstWeave=seal;}
   state.weaves.push({sourceSeal:seal,segmentId:d.segmentId,mode:d.mode,
    area:d.areaSquareMetres,risk:q.riskAdjustment,activeFrom:q.minute+q.plannedMinutes,
    activeUntil:q.minute+q.plannedMinutes+d.supportMinutes});
  }
 }
 return added>0;
}
function replay(s,p,base){
 const l=p?.originalRiftLocalSpatial,body=s.table?.combatants?.['npc_'+p?.id],
  w=Realm.peek(s);
 if(!base||!int(base.endMinute)||!body?.npcOrigin?.seal||!boundary(s))return null;
 const state=blank(base);
 if(l===undefined)return state;
 if(l?.origin!==ORIGIN||l.anchorSeal!==base.seal||l.anchorHash!==base.anchorHash||
  !Array.isArray(l.sessions)||!l.sessions.length||l.sessions.length>480)return null;
 const candidate=s.mechanicsVersion===2;
 let timeline=null;try{if(candidate)timeline=require('./independent-candidate-skills').timeline(p);}catch{return null;}

 const used=new Set(),prior=[];
 for(const row of l.sessions){
  const q=row?.source,sh=q?.shift;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.identityOriginHash!==p.originHash||q.foundationSeal!==p.mechanicalFoundation.seal||
   q.combatSeal!==body.npcOrigin.seal||q.anchorSeal!==base.seal||q.anchorHash!==base.anchorHash||
   !['fold','weave','pocket','adaptation'].includes(q.kind)||q.site!=='ruins'||
   !int(q.minute,state.end,s.world.minutes)||q.day!==Math.floor(q.minute/1440)||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   !witnessValid(s,p,q)||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   q.pressure?.day!==q.day||q.pressure.worldSeed!==w.worldSeed||
   q.pressureHash!==hash(q.pressure)||q.pressureIdentity!==Law.pressureIdentity(q.pressure)||
   !eligible(state,q)||!eq(q.before,snapshot(state))||
   !validDuration(q.kind,q.plannedMinutes)||
   (advancedKind(q.kind)&&!eq(q.advancedBefore,advancedSnapshot(state)))||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||!eq(q.woundsBefore,[0,0,0])||
   q.noRealmTransitGlobalSealOrPortal!==true)return null;
  if(candidate){
   const skill=timeline.before('arcana',q.minute);
   if(q.candidateSkillRank!==skill.rank||(!q.accepted&&(q.skillBefore!==undefined||q.skillAfter!==undefined)))return null;
   if(q.accepted&&!eq(q.skillBefore,skill))return null;
  }else if(q.candidateSkillRank!==undefined||q.skillBefore!==undefined||q.skillAfter!==undefined)return null;
  if(q.weaveEnvelopeProtocol!==undefined&&(!candidate||q.weaveEnvelopeProtocol!==1||!['fold','weave','pocket'].includes(q.kind)))return null;
  if(q.domainEnvelopeProtocol!==undefined&&(!candidate||q.domainEnvelopeProtocol!==1||q.kind!=='fold'))return null;
  if(q.regulationDesignProtocol!==undefined&&(!candidate||q.kind!=='adaptation'||q.regulationDesignProtocol!==1||!q.adaptationExercise))return null;
  if(q.storageDesignProtocol!==undefined&&(!candidate||q.kind!=='pocket'||q.storageDesignProtocol!==1||q.weaveEnvelopeProtocol!==1))return null;
  if(q.constructionDesignProtocol!==undefined&&(!candidate||q.kind!=='weave'||q.weaveEnvelopeProtocol!==1||q.constructionDesignProtocol!==1))return null;
  const rng={rngState:q.rngBefore},sp=mode(p,state,q,prior);
  if(sp&&q.situationalProtocol!==undefined)sp.dc=require('./situational-difficulty').witnessed(sp.dc,q,candidate);
  if(!sp||q.choice!==Core.die(rng,100)||q.accepted!==(q.choice<=q.chance)||
   q.riskAdjustment!==Law.pressureAdjust(q.pressure)||q.supportSeal!==sp.supportSeal||
   q.mitigation!==sp.mitigation||!eq(q.weaveControl,sp.weaveControl)||!eq(q.constructionDesignResolution,sp.constructionDesignResolution)||!eq(q.storageDesignResolution,sp.storageDesignResolution)||!eq(q.regulationDesignResolution,sp.regulationDesignResolution)||!eq(q.masteryControl,sp.masteryControl)||!eq(q.referenceResolution,sp.referenceResolution)||q.staminaBefore<sp.stamina)return null;
  const check=q.accepted?checkRecord(Core.die(rng,20),sp):null;
  const formation=sp.adaptationPlan&&q.accepted?Capability.response(sp.adaptationPlan,check,state.adaptationProgress).formation:sp.adaptationPlan?null:undefined;
  if(!eq(q.adaptationFormation,formation)||q.adaptationExercise!==undefined&&(!candidate||q.kind!=='adaptation'))return null;
  const spent=q.accepted?sp.stamina:0,injury=apply(state,q,check,row.seal,sp.adaptationPlan,require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,5)?p.mechanicalFoundation.congenitalPhenotype:null);
  if(candidate&&q.accepted){const skill=timeline.before('arcana',q.minute);E.applySkillPractice(skill,check.success?2:1,Math.floor(q.day/6));if(!eq(q.skillAfter,skill))return null;}
  if(q.kind==='pocket'&&(q.accepted?!Custody.debitProof(s,p,q.materialDebitSeal,q.witness.details.materials,'rift-pocket-build',q.witnessHash,q.minute):q.materialDebitSeal!==null))return null;
  if(advancedKind(q.kind)&&!eq(q.advancedAfter,advancedSnapshot(state)))return null;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.staminaSpent!==spent||
   q.staminaAfter!==q.staminaBefore-spent||q.maxAfter!==q.maxBefore||
   !eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||!eq(q.after,snapshot(state))||
   q.actualMinutes!==(q.accepted?q.plannedMinutes:5)||
   q.minute+q.actualMinutes>s.world.minutes)return null;
  if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+q.actualMinutes))return null;
  state.end=q.minute+q.actualMinutes;used.add(q.witnessHash);prior.push(row);
 }
 if(!verifyTransfers(s,p,l,state,body))return null;
 return state;
}
function transferWitness(s,p,q,space){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&!!w.text.trim()&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.origin===Custody.POCKET_TRANSFER&&d.actorId===p.actorId&&d.location==='ruins'&&
  d.pocketId===space.pocketId&&['store','retrieve'].includes(d.direction)&&
  Object.hasOwn(E.RESOURCES,d.item)&&int(d.units,1,8)&&
  Law.pocketWindow(space,q.minute)&&q.pocketSeal===space.sourceSeal;
}
function verifyTransfers(s,p,l,state,body){
 const rows=l.transfers===undefined?[]:l.transfers;
 if(!Array.isArray(rows)||rows.length>480)return false;
 const used=new Set(l.sessions.map(x=>x.source.witnessHash)),movements=new Set();
 let last=0;
 for(const row of rows){
  const q=row?.source,sh=q?.shift,space=state.pockets.find(x=>x.sourceSeal===q?.pocketSeal);
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.kind!=='pocket-transfer'||
   q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||q.combatSeal!==body.npcOrigin.seal||
   q.site!=='ruins'||!int(q.minute,last,s.world.minutes-5)||q.day!==Math.floor(q.minute/1440)||
   l.sessions.some(x=>x.source.minute<q.minute+5&&x.source.minute+x.source.actualMinutes>q.minute)||
   !Presence.historicalEmergentShift(p,sh,q.site,q.minute)||
   !space||!transferWitness(s,p,q,space)||q.witnessHash!==hash(q.witness)||used.has(q.witnessHash)||
   !int(q.rngBefore,1,4294967295)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.maxBefore,q.staminaBefore)||q.maxAfter!==q.maxBefore||
   !eq(q.woundsBefore,[0,0,0])||!eq(q.woundsAfter,q.woundsBefore)||q.noItemCreationOrRealmTransit!==true||
   (s.mechanicsVersion===2?q.actualMinutes!==5:q.actualMinutes!==undefined))return false;
  const rng={rngState:q.rngBefore};
  if(q.choice!==Core.die(rng,100)||q.accepted!==(q.choice<=q.chance)||q.rngAfter!==rng.rngState||
   q.staminaSpent!==(q.accepted?1:0)||q.staminaAfter!==q.staminaBefore-q.staminaSpent)return false;
  if(q.accepted){
   if(movements.has(q.custodySeal)||!Custody.pocketTransferProof(s,p,q.custodySeal,q.pocketSeal,q.witnessHash,q.minute))return false;
   movements.add(q.custodySeal);
  }else if(q.custodySeal!==null)return false;
  if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+5))return false;
  used.add(q.witnessHash);last=q.minute+5;
 }
 if((p.originalMaterialCustody?.rows||[]).some(x=>x.source.kind==='pocket-transfer'&&!movements.has(x.seal)))return false;
 state.end=Math.max(state.end,last);
 return true;
}
function transfer(s,{actorId,witnessIndex,...extra}={}){
 const candidate=s.mechanicsVersion===2;
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1))throw Error('Only an actual actor and fresh original pocket material movement witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  witness=structuredClone(s.log[witnessIndex]),d=witness?.details;
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||site!=='ruins'||body?.npcOrigin?.actorId!==actorId||s.battle||s.encounter||
  !Health.currentNpcWoundCondition(s,actorId)||body.status!=='ok'||body.wounds.some(x=>x!==0)||
  body.stamina<1)
  throw Error('Actual present independent uninjured original spatial practitioner required');
 const base=proof(s,p),state=base&&replay(s,p,base),l=p.originalRiftLocalSpatial,
  space=state?.pockets.find(x=>x.pocketId===d?.pocketId);
 if(!state||!space||minute<state.end||state.step<5)
  throw Error('Actual personally constructed original Pocket V required');
 const q={origin:ORIGIN,kind:'pocket-transfer',actorId,identityOriginHash:p.originHash,
  combatSeal:body.npcOrigin.seal,site,minute,day,shift:structuredClone(present.presence),
  witness,witnessHash:hash(witness),pocketSeal:space.sourceSeal,noItemCreationOrRealmTransit:true};
 if(candidate){const Skills=require('./independent-candidate-skills');if(!Skills.verifySources(s,p)||!Skills.timeline(p).available(minute,minute+5)||p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,minute,minute+5))throw Error('Actual unoccupied original Pocket transfer interval required');q.actualMinutes=5;}
 const rows=l.transfers||[];
 if(rows.length>=480||[...rows,...l.sessions].some(x=>x.source.witnessHash===q.witnessHash)||
  !transferWitness(s,p,q,space)||!Custody.canMovePocket(s,p,space,d))
  throw Error('Actual accessible original pocket, held or stored material and fresh movement witness required');
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds];
 let custodySeal=null;
 if(accepted){custodySeal=Custody.movePocket(s,p,space,witness);body.stamina--;}
 Object.assign(q,{rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,
  chance,choice,accepted,staminaBefore,staminaSpent:accepted?1:0,staminaAfter:body.stamina,
  maxBefore,maxAfter:body.maxStamina,woundsBefore,woundsAfter:[...body.wounds],custodySeal});
 rows.push({source:q,seal:hash(q)});l.transfers=rows;
 E.advance(s,5);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent pocket transfer and material receipts failed replay');
 return {actorId,independentlyAccepted:accepted,transferred:accepted,elapsedMinutes:5,
  noItemCreationOrRealmTransit:true};
}
function verify(s,p){
 if(p?.originalRiftLocalSpatial===undefined)return true;
 try{return replay(s,p,proof(s,p))!==null;}catch{return false;}
}
function work(s,{actorId,witnessIndex,minutes,...extra}={},kind){
 const candidate=s.mechanicsVersion===2;

 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1)||!['fold','weave','pocket','adaptation'].includes(kind)||
  (kind==='fold'?minutes!==undefined:!validDuration(kind,minutes??(kind==='pocket'?180:60))))
  throw Error('Original independent measured local geometry, actor and witness only');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],
  body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
  minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||
  p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||site!=='ruins'||body?.npcOrigin?.actorId!==actorId||
  s.battle||s.encounter||!Health.currentNpcWoundCondition(s,actorId)||
  body.status!=='ok'||body.wounds.some(x=>x!==0))
  throw Error('Actual present uninjured independent exterior Rift practitioner required');
 const base=proof(s,p),state=base&&replay(s,p,base);
 if(!state)throw Error('Genuinely earned and source-verified original personal exterior Anchor II required');
 if(candidate&&(!require('./independent-candidate-skills').verifySources(s,p)||p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,minute,minute+ (kind==='fold'?5:minutes??(kind==='pocket'?180:60)))))throw Error('Original candidate individual Rift and other skill sources required');
 const l=p.originalRiftLocalSpatial||{origin:ORIGIN,anchorSeal:base.seal,anchorHash:base.anchorHash,sessions:[]},
  pressure=Exterior.snapshot(w,day),plannedMinutes=kind==='fold'?5:minutes??(kind==='pocket'?180:60),
  q={origin:ORIGIN,kind,actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,
   combatSeal:body.npcOrigin.seal,anchorSeal:base.seal,anchorHash:base.anchorHash,
   site,minute,day,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
   pressure,pressureHash:hash(pressure),pressureIdentity:Law.pressureIdentity(pressure),
   riskAdjustment:Law.pressureAdjust(pressure),plannedMinutes,before:snapshot(state),
   ...(advancedKind(kind)?{advancedBefore:advancedSnapshot(state)}:{}),
   noRealmTransitGlobalSealOrPortal:true,...(candidate&&['fold','weave','pocket'].includes(kind)?{weaveEnvelopeProtocol:1,...(kind==='fold'?{domainEnvelopeProtocol:1}:{})}:{})};
 if(!witnessValid(s,p,q)||!eligible(state,q)||l.sessions.length>=480||
  l.sessions.some(x=>x.source.witnessHash===q.witnessHash)||minute<state.end)
  throw Error('Fresh bounded local geometry, exact previous personal position and valid original spatial prerequisite required');
 let skill=null;
 if(candidate){const timeline=require('./independent-candidate-skills').timeline(p);
  if(!timeline.available(minute,minute+plannedMinutes))throw Error('Actual unoccupied witnessed Rift operation interval required');
  skill=timeline.before('arcana',minute);q.candidateSkillRank=skill.rank;
 }
 if(candidate&&kind==='adaptation'){q.adaptationExercise=Capability.request(witness);if(!q.adaptationExercise)throw Error('Actual measured bodily, energetic or integrated pressure exercise required');}
 if(candidate&&kind==='weave'&&q.witness.details.constructionDesign!==undefined)q.constructionDesignProtocol=1;
 if(candidate&&kind==='adaptation'&&q.witness.details.regulationDesign!==undefined)q.regulationDesignProtocol=1;
 if(candidate&&kind==='pocket'&&q.witness.details.storageDesign!==undefined)q.storageDesignProtocol=1;
 const sp=mode(p,state,q,l.sessions);
 if(!sp)throw Error('Actual established route control and bounded measured reference pattern required');
 if(candidate&&witness.details?.difficultyContexts!==undefined){
  const D=require('./situational-difficulty');Object.assign(q,D.protocol(witness.details,candidate));sp.dc=D.witnessed(sp.dc,q,candidate);
 }
 if(body.stamina<sp.stamina)throw Error('Real original Combat Stamina required for spatial action');
 if(kind==='pocket'&&!Custody.canConsume(s,p,witness.details.materials))throw Error('Actually held compatible physical pocket construction materials required');
 const rngBefore=p.rngState,chance=Early.chance(p),choice=Core.die(p,100),accepted=choice<=chance,
  staminaBefore=body.stamina,maxBefore=body.maxStamina,woundsBefore=[...body.wounds];
 let check=null,spent=0,materialDebitSeal=null;
 if(accepted){
  if(kind==='pocket')materialDebitSeal=Custody.consume(s,p,witness.details.materials,'rift-pocket-build',witness);
  const roll=Core.check(s,{modifier:sp.modifier,dc:sp.dc,independentRngOwner:p,privateDisplay:true,
   label:p.name+' original local Rift '+kind});
  check=checkRecord(roll.roll,sp);spent=sp.stamina;body.stamina-=spent;
  if(candidate){q.skillBefore=structuredClone(skill);E.applySkillPractice(skill,check.success?2:1,Math.floor(day/6));q.skillAfter=structuredClone(skill);}
  if(sp.adaptationPlan)q.adaptationFormation=Capability.response(sp.adaptationPlan,check,state.adaptationProgress).formation;
  if(apply(state,{...q,accepted,riskAdjustment:Law.pressureAdjust(q.pressure)},check,null,sp.adaptationPlan,require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,5)?p.mechanicalFoundation.congenitalPhenotype:null))Combat.harm(s,body,2);
 }
 if(sp.adaptationPlan&&!accepted)q.adaptationFormation=null;
 Object.assign(q,{rngBefore,rngAfter:p.rngState,personality:p.personality,fatigue:p.fatigue,chance,choice,
  accepted,check,actualMinutes:accepted?plannedMinutes:5,supportSeal:sp.supportSeal,mitigation:sp.mitigation,...(sp.weaveControl!==undefined?{weaveControl:sp.weaveControl}:{}),...(sp.constructionDesignResolution?{constructionDesignResolution:sp.constructionDesignResolution}:{}),...(sp.storageDesignResolution?{storageDesignResolution:sp.storageDesignResolution}:{}),...(sp.regulationDesignResolution?{regulationDesignResolution:sp.regulationDesignResolution}:{}),...(sp.masteryControl?{masteryControl:sp.masteryControl}:{}),...(sp.referenceResolution?{referenceResolution:sp.referenceResolution}:{}),
  staminaBefore,staminaSpent:spent,staminaAfter:body.stamina,maxBefore,maxAfter:body.maxStamina,
  woundsBefore,woundsAfter:[...body.wounds],after:snapshot(state),
  ...(kind==='pocket'?{materialDebitSeal}:{}),...(advancedKind(kind)?{advancedAfter:advancedSnapshot(state)}:{})});
 l.sessions.push({source:q,seal:hash(q)});p.originalRiftLocalSpatial=l;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent local spatial action failed source replay');
 return {actorId,independentlyAccepted:accepted,success:!!check?.success,
  elapsedMinutes:q.actualMinutes,...(candidate?{observedLocalPosition:state.position,observedBoundaryChange:kind==='weave'&&!!check?.success,observableInjury:!eq(q.woundsBefore,q.woundsAfter)}:{}),noRealmTransitGlobalSealOrPortal:true};
}
// Intermediate stages derive from actual distinct functional evidence. No
// second roll, stage currency, or badge is required for overlapping proof.
function intermediates(s,p,minute=s.world.minutes){if(s.mechanicsVersion!==2||!p?.originalRiftLocalSpatial)return [];
 if(!verify(s,p))throw Error('Actual verified spatial progression required');
 const l=p.originalRiftLocalSpatial,done=x=>x.source.minute+(x.source.actualMinutes??5)<=minute,rows=l.sessions.filter(x=>done(x)&&x.source.accepted&&x.source.check?.success),out=[];
 const folds=rows.filter(x=>x.source.kind==='fold');let round=null;
 for(const first of folds){const back=folds.find(x=>x.source.minute>=first.source.minute+first.source.actualMinutes&&x.source.anchorSeal===first.source.anchorSeal&&x.source.witness.details.fromObservedPosition===first.source.witness.details.toObservedPosition&&x.source.witness.details.toObservedPosition===first.source.witness.details.fromObservedPosition);if(back){round={name:'Anchored Fold Stabilisation',after:3,sourceSeals:[first.seal,back.seal],completedMinute:back.source.minute+back.source.actualMinutes,scope:{anchorSeal:first.source.anchorSeal,from:first.source.witness.details.fromObservedPosition,to:first.source.witness.details.toObservedPosition}};break;}}
 if(round)out.push(round);
 const pocket= pocketScopes(l,minute).find(x=>x.completedReturns.length);
 if(pocket){const back=pocket.completedReturns[0];out.push({name:'Boundary-Space Integration',after:5,sourceSeals:[pocket.sourceSeal,back.storeSeal,...(back.retrievals?.map(x=>x.retrieveSeal)??[back.retrieveSeal])],completedMinute:back.completedMinute,scope:{pocketId:pocket.pocketId,capacity:pocket.capacity}});}
 const exposures=rows.filter(x=>x.source.kind==='adaptation');const formed=exposures.find(x=>x.source.before.step===5&&x.source.after.step===6);if(formed){const prior=exposures.find(x=>x.source.minute+x.source.actualMinutes<=formed.source.minute);if(prior||formed.source.adaptationFormation)out.push({name:'Realm-Pressure Harmonisation',after:6,sourceSeals:formed.source.adaptationFormation?[...formed.source.adaptationFormation.sourceSeals,formed.seal]:[prior.seal,formed.seal],completedMinute:formed.source.minute+formed.source.actualMinutes,scope:{boundaryId:formed.source.witness.details.boundaryId,environment:'spatial-pressure',localTolerance:1}});}
 return out;}
function pocketScopes(l,minute){
 const moves=(l.transfers||[]).filter(x=>x.source.accepted).map(x=>({...x.source.witness.details,pocketSeal:x.source.pocketSeal,minute:x.source.minute,sourceSeal:x.seal}));
 return l.sessions.filter(x=>x.source.kind==='pocket'&&x.source.accepted&&x.source.check?.success&&x.source.minute+x.source.actualMinutes<=minute).map(x=>{
  const q=x.source,d=q.witness.details,opened=q.minute+q.actualMinutes;
  return Law.pocketScope({pocketId:d.pocketId,sourceSeal:x.seal,capacity:d.capacityUnits,opened,expiresAt:opened+d.lifetimeHours*60},moves,minute);
 });
}
function privateStatus(s,p){
 if(!p?.originalRiftLocalSpatial)return null;
 const state=replay(s,p,proof(s,p));if(!state)throw Error('Original independent spatial source altered');
 const construction=s.mechanicsVersion===2?WeaveCapability.profiles(p.originalRiftLocalSpatial.sessions,s.world.minutes,p.originalRiftLocalSpatial.sessions):[],pockets=s.mechanicsVersion===2?pocketScopes(p.originalRiftLocalSpatial,s.world.minutes):[];
 return {privateToGM:true,earnedStep:state.step,localPosition:state.position,
  originalFoldSource:state.firstFold,originalWeaveSource:state.firstWeave,
  foldStrain:state.foldStrain,weaveStrain:state.weaveStrain,
  activeWeaves:state.weaves.filter(x=>x.activeFrom<=s.world.minutes&&s.world.minutes<x.activeUntil),
  ...(state.pockets.length?{constructedPockets:state.pockets.map(x=>({...x,active:x.opened<=s.world.minutes&&s.world.minutes<x.expiresAt,contents:Custody.pocketContents(s,p,x.pocketId),expiredContentsInaccessible:s.world.minutes>=x.expiresAt})),originalPocketSource:state.firstPocket}:{}),
  ...(state.step>=5?{originalAdaptationSource:state.firstAdaptation,observedSpatialPressureExposures:state.adaptationProgress,originalLocalPressureTolerance:state.adaptationProgress===2?1:0,...(s.mechanicsVersion===2?{functionalExposure:Capability.status(p.originalRiftLocalSpatial.sessions.filter(x=>x.source.kind==='adaptation'),s.world.minutes)}:{}),otherRealmImmunity:false}:{}),
  ...(s.mechanicsVersion===2?{intermediateStages:intermediates(s,p),scopedMastery:[...Mastery.foldScopes(p.originalRiftLocalSpatial.sessions,s.world.minutes),...WeaveCapability.masteryScopes(construction),...Law.pocketMastery(p.originalRiftLocalSpatial.sessions,pockets,s.world.minutes),...Capability.mastery(p.originalRiftLocalSpatial.sessions,s.world.minutes)],constructionScopes:construction,pocketScopes:pockets}:{}),noRealmTransitGlobalSealOrPortal:true};
}
// Candidate rejection or failed late replay must not leave spent stamina, RNG, or time.
const run=(s,p,k)=>s.mechanicsVersion===2?Core.atomic(s,t=>work(t,p,k)):work(s,p,k);
module.exports={ORIGIN,verify,privateStatus,intermediates,transfer:(s,p)=>s.mechanicsVersion===2?Core.atomic(s,t=>transfer(t,p)):transfer(s,p),fold:(s,p)=>run(s,p,'fold'),weave:(s,p)=>run(s,p,'weave'),
 pocket:(s,p)=>run(s,p,'pocket'),adaptation:(s,p)=>run(s,p,'adaptation')};
