'use strict';
// Candidate P4: an independently LEARNED sustained Lower-Gate Meridian
// technique. Original Build.meridianProfile determines whether 36 genuine
// Lower Gates physically support a sustained reinforced state and gives
// its Tier-I magnitude (1) and Qi activation cost (3).
// Completing 36 Gates grants CAPACITY, not a free art. One actually
// demonstrated non-compulsory practice attempt can learn it; all failures
// genuinely consume Qi, effort and world time. Deployment/defensive layer
// is a separate original tactical owner.
const Crypto=require('node:crypto'),C=require('./core'),
 E=require('../engine.js'),W=require('./world'),Q=require('./typed-quantity');
const MAX=64;
function createTier({ID,ORIGIN,WITNESS,PRICE,MAGNITUDE,END,practiceKey,learnedKey,BURST=false,WEB=false,ALT=false,PHYS=false,ADVANCED=0}){
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
// The earned tier-one lesson is permanently bound to the actual first
// THIRTY-SIX Gate history. Opening Gate 37 or 108 cannot rewrite the
// previously learned circulation or turn it into tier two for free.
function tierSignature(gates,records,transitions){
 const first=transitions?.find(x=>x.gate===END);
 if(!first||gates.length<END||records.length<END)
  throw Error('The original attained lower-band transition record is required');
 return hash({gates:gates.slice(0,END),
  gateRecords:records.slice(0,END),transition:first,
  ...(END===108?{bandTransitions:transitions.filter(x=>[36,72,108].includes(x.gate))}:{})});
}
function deliveryRoot(s,original,minute,prior,circuit=null){
 const previous=ADVANCED===8?physique.learned(s):ADVANCED===9?physiqueBurst.learned(s):null;
 return require('./meridian-physique-delivery').root(s,original,ID,minute,prior,circuit,previous);
}
function burstRoot(s,original){
 const sea=original.earnedSea,carrier=s.table?.meridianTechniques?.qi_strike;
 if(!sea||!carrier||sea.completedMinute>s.world.minutes||!Number.isInteger(carrier.learnedAtMinute)||carrier.learnedAtMinute>s.world.minutes)
  throw Error('Actual completed Dantian Sea and separately learned Qi Strike carrier required');
 const base=require('./meridian-qi-strike').attackProfile(s,'qi_strike');
 if(base.damage!==8||base.offM!==0||base.qiCost!==3)throw Error('Original learned contact carrier changed');
 return {seaFormationSeal:sea.sourceSeal,seaCompletedMinute:sea.completedMinute,
  carrierLessonHash:hash(carrier),carrierLearnedMinute:carrier.learnedAtMinute,
  ...(PHYS?{tissueDelivery:deliveryRoot(s,original,s.world.minutes,burst.learned(s))}:{})};
}
function burstDC(s,stability){const Sea=require('./meridian-shared-original-sea');return Sea.working({...Sea.qualities(s.player.meridian.gates),foundationQuality:s.table.powerPhysiology.meridian.foundationQuality,stability,minutes:15}).actualDC;}
function webRoot(s,original,legs,minute=s.world.minutes){
 const root=require('./meridian-web-capability').circuitProof(s,original.earnedWeb,legs,minute);
 if(PHYS)return {...root,tissueDelivery:deliveryRoot(s,original,minute,web.learned(s),root)};
 if(!ALT)return root;
 const prior=web.learned(s),row=web.sourceRows(s).learned;
 if(!prior||prior.learnedAtMinute>minute||!row||
  row.source.webStudy.root.startGate!==root.startGate||
  root.legs.some(x=>row.source.webStudy.root.legs.some(y=>y.routeId===x.routeId)))
  throw Error('Alternate Web circulation requires a separately learned primary circuit and a route-disjoint healthy return circuit at its same starting Gate');
 return {...root,primaryLessonSeal:prior.attemptSeal};
}
function webDC(stability,legs){return require('./meridian-shared-original-web').integration({routes:legs.length,extraordinary:1,stability,minutes:30}).dc;}
function webLegs(root){return root.legs.map(({routeId,enterGate,exitGate})=>({routeId,enterGate,exitGate}));}
function webLine(d,root){
 return d.webFormationSeal===root.webFormationSeal&&eq(d.webCircuit,webLegs(root))&&
  prose(d.actualDirectedReturnFlowObservation)&&prose(d.actualVoluntaryStopObservation)&&
  d.noAutomaticReroutingInjuryRepairOrSecondTechnique===true;
}
function foundation(s,legs){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  ![3,4,5,6,7,8,9].includes(s.player?.meridian?.stage)||
  s.player.meridian.stability<35)
  throw Error('A safe original physically stable candidate Lower Gate body is required');
 if(BURST||WEB){const active=activeSource(s,legs);return {...active,earned:s.player.meridian.gates};}
 const P=require('./meridian-early-capability').permanent(s),
  Gates=require('./meridian-shared-original-gates'),
  earned=P.earnedGates;
 if(earned.length<END||earned.length>108||
  !eq(earned,s.player.meridian.gates)||
  s.table.powerPhysiology.meridian.gateRecords.length!==earned.length||
  !s.table.powerPhysiology.meridian.transitions?.some(x=>
   x.gate===END&&x.quality===earned[END-1].quality&&
   x.day===s.table.powerPhysiology.meridian.gateRecords[END-1].day))
  throw Error('Genuinely source-opened, verified original Gates for the chosen technique required');
 const profile=s.player.meridian.stage===9?P.earnedConstitution.formed.profile:s.player.meridian.stage===8?P.earnedDomain.formed.profile:s.player.meridian.stage===7?P.earnedPhysique.formed.profile:s.player.meridian.stage===6?P.earnedIntent.formed.profile:s.player.meridian.stage===5?P.earnedWeb.formed.profile:s.player.meridian.stage===4?P.earnedSea.profile:Gates.profile(3,earned),
  cost=profile.reinforcement?.cost,magnitude=profile.reinforcement?.magnitude;
 if(cost<PRICE||magnitude<MAGNITUDE||profile.flow<4||
  s.player.meridian.flow!==profile.flow||
  s.player.meridian.stableQiLimit!==profile.qi)
  throw Error('Only actual original Gate-specific sustained reinforcement physiology qualifies');
 return {earned,profile,sourceHash:tierSignature(earned,
  s.table.powerPhysiology.meridian.gateRecords,
  s.table.powerPhysiology.meridian.transitions)};
}
function activeSource(s,legs){
 if(s?.mechanicsVersion!==2||![3,4,5,6,7,8,9].includes(s.player?.meridian?.stage))
  throw Error('Current original Meridian body required');
 // The state at combat time may contain an active encounter, while the
 // ORIGINAL learning posture must have had a separate safe practice scene.
 const p=s.player.meridian,phys=s.table?.powerPhysiology?.meridian,
  Gates=require('./meridian-shared-original-gates'),
  original=require('./meridian-early-capability').permanent(s),
  gates=original.earnedGates;
 if(gates.length<END||gates.length>108||!eq(gates,p.gates)||
  phys.gateRecords?.length!==gates.length||!phys.transitions?.some(x=>
   x.gate===END&&x.quality===gates[END-1].quality&&
   x.day===phys.gateRecords[END-1].day))
  throw Error('Original individual Gate physiology must still be authentic');
 const profile=p.stage===9?original.earnedConstitution.formed.profile:p.stage===8?original.earnedDomain.formed.profile:p.stage===7?original.earnedPhysique.formed.profile:p.stage===6?original.earnedIntent.formed.profile:p.stage===5?original.earnedWeb.formed.profile:p.stage===4?original.earnedSea.profile:Gates.profile(3,gates);
 if(ADVANCED&&p.stage<ADVANCED)throw Error('Actual formed individual advanced Meridian stage required');
 if(PHYS&&p.stage<7)throw Error('Actual formed Stage VII tissue integration required');
 if(WEB){
  if(p.stage<5||profile.reinforcement?.magnitude<MAGNITUDE||profile.reinforcement?.cost<PRICE||
   profile.flow<14||p.stability<60||p.flow!==profile.flow||p.stableQiLimit!==profile.qi)
   throw Error('Actual stable formed Meridian Web and supported magnitude-three reinforcement capacity required');
  if(legs===undefined){
   const lesson=sourceRows(s).learned;
   if(!lesson)throw Error('An independently earned Web circulation lesson is required');
   legs=webLegs(lesson.source.webStudy.root);
  }
  const root=webRoot(s,original,legs);
  return {profile,sourceHash:hash(root),webRoot:root};
 }
 if(BURST){
  if(p.stage<4||profile.burst?.magnitude<MAGNITUDE||profile.burst?.cost<PRICE||
   p.stability<60||profile.flow<6||p.flow!==profile.flow||p.stableQiLimit!==profile.qi)
   throw Error('Actual stable source-verified Dantian Sea with supported burst flow required');
  const root=burstRoot(s,original);
  return {profile,sourceHash:hash(root),burstRoot:root};
 }
 if(profile.reinforcement?.magnitude<MAGNITUDE||
  profile.reinforcement?.cost<PRICE||profile.flow<4||
  p.stability<35||p.flow!==profile.flow||p.stableQiLimit!==profile.qi)
  throw Error('Meridian circulation is not currently structurally supported');
 return {profile,sourceHash:tierSignature(gates,
  phys.gateRecords,phys.transitions)};
}
function witness(s,index){
 const ev=s.log?.[index],d=ev?.details,
  actorId=s.player?.capabilityProfile?.grouped?.source?.actorId;
 if(!Number.isInteger(index)||index<0||
  ev?.type!=='story'||ev.day!==E.day(s)||ev.time!==E.clock(s)||
  d?.origin!==WITNESS||d.actorId!==actorId||
  d.location!==s.world.location||d.techniqueId!==ID||
  d.originalGateStart!==1||d.originalGateEnd!==END||
  d.actualUnassistedOrConsentedInstruction!==true||
  d.noGuaranteedSuccessOrInstantCirculation!==true||
  !prose(d.observedIndividualRoute)||!prose(d.actualBodyPressureTolerance)||
  !prose(d.actualSafetyAndReversibleFailurePlan)||!prose(ev.text))
  throw Error('A real same-scene GM witness of the chosen individual Gate circulation and physical risks required');
 if(WEB){const root=activeSource(s,d.webCircuit).webRoot;
  if(!webLine(d,root)||PHYS&&!require('./meridian-physique-delivery').line(d,root.tissueDelivery))throw Error('Actual directed return flow and controllable stop of the chosen Web circuit required');}
 if(BURST){const root=activeSource(s).burstRoot;
  if(d.seaFormationSeal!==root.seaFormationSeal||d.carrierLessonHash!==root.carrierLessonHash||
   !prose(d.actualContainedReleaseObservation)||d.noProjectionOrSecondTechnique!==true||
   PHYS&&!require('./meridian-physique-delivery').burstLine(d,root.tissueDelivery))
   throw Error('Current witnessed individual Sea compression and controlled one-contact release required');}
 return structuredClone(ev);
}
function studyDC(s,stability,legs){
 if(!PHYS)return WEB?webDC(stability,legs):BURST?burstDC(s,stability):require('./meridian-shared-original-gates').gateSpec(END).actualDC;
 const original=require('./meridian-early-capability').permanent(s),route=s.table.powerPhysiology.meridian.advancedNetwork.routes[original.earnedPhysique.formed.routeId];
 if(ADVANCED)return require('./meridian-shared-original-advanced').law(ADVANCED,{kind:BURST?'form':'practice',radius:original.earnedDomain.formed.radiusMetres,stability,minutes:30}).dc;
 return require('./meridian-shared-original-advanced').law(7,{kind:BURST?'form':'practice',load:route.source.load,stability,minutes:30}).dc;
}
function checked(x){
 if(!x||!Number.isInteger(x.roll)||x.roll<1||x.roll>20||
  !Number.isInteger(x.modifier)||x.modifier<-100||x.modifier>100||
  !Number.isInteger(x.dc)||x.dc<2||x.dc>100||
  !eq(C.resolvedCheck(x.roll,x.modifier,x.dc),Object.fromEntries(
   Object.keys(C.resolvedCheck(x.roll,x.modifier,x.dc)).map(k=>[k,x[k]]))))
  throw Error('Original learned circulation requires the actual one resolved check, not a caller result');
}
function sourceRows(s){
 const rows=s.table?.[practiceKey]?.attempts||[];
 if(!Array.isArray(rows)||rows.length>MAX)
  throw Error('Original sustained-circulation attempt history invalid');
 let last=-1,learned=null;
 for(const r of rows){
  const x=r?.source;
  if(!x||r.seal!==hash(x)||x.origin!==ORIGIN||x.techniqueId!==ID||
   !Number.isInteger(x.startedMinute)||x.startedMinute<last||
   !Number.isInteger(x.actualMinutes)||x.actualMinutes<15||
   x.actualMinutes>480||
   !Number.isInteger(x.qiBefore)||x.qiBefore<PRICE||
   x.qiSpent!==PRICE||x.qiAfter!==x.qiBefore-PRICE||
   x.staminaSpent!==Math.ceil(x.actualMinutes/120)||
   x.finishedMinute!==x.startedMinute+x.actualMinutes||
   x.finishedMinute>s.world.minutes||
   !x.witnessEvent||x.witnessHash!==hash(x.witnessEvent)||
   x.witnessEvent.details?.origin!==WITNESS||
   x.witnessEvent.details.techniqueId!==ID||
   x.witnessEvent.details.originalGateStart!==1||x.witnessEvent.details.originalGateEnd!==END||
   x.witnessEvent.details.location!==x.location||
   !x.checkEvent||x.checkEventHash!==hash(x.checkEvent)||
   x.checkEvent.type!=='roll'||!eq(x.checkEvent.details,x.check)||
   !/^[0-9a-f]{64}$/.test(x.gateSourceHash||''))
   throw Error('Original source-owned sustained-circulation attempts were altered');
  checked(x.check);
  const D=require('./situational-difficulty'),
   originDC=studyDC(s,x.webStudy?.stabilityBefore??x.burstStudy?.stabilityBefore,x.webStudy?.root?.legs),
   contextual=D.forActor(x.witnessEvent.details,'operation'),
   actualDC=D.derive(originDC,contextual).dc;
  if(WEB){
   const b=x.webStudy,root=b?.root,d=x.witnessEvent.details,
    original=require('./meridian-early-capability').permanent(s);
   if(!b||!root||!eq(root,webRoot(s,original,webLegs(root),x.startedMinute))||
    Object.values(s.table.powerPhysiology.meridian.advancedNetwork.routes).some(route=>[...route.attempts,...route.care].some(rec=>rec.source.startedMinute<x.finishedMinute&&rec.source.startedMinute+rec.source.minutes>x.startedMinute))||
    (ALT||PHYS)&&web.sourceRows(s).rows.some(rec=>rec.source.startedMinute<x.finishedMinute&&rec.source.finishedMinute>x.startedMinute)||
    x.gateSourceHash!==hash(root)||!webLine(d,root)||PHYS&&!require('./meridian-physique-delivery').line(d,root.tissueDelivery)||
    d.actorId!==s.player.capabilityProfile.grouped.source.actorId||
    x.witnessEvent.day!==E.day({world:{minutes:x.startedMinute}})||x.witnessEvent.time!==E.clock({world:{minutes:x.startedMinute}})||
    x.checkEvent.day!==x.witnessEvent.day||x.checkEvent.time!==x.witnessEvent.time||
    !Number.isInteger(b.wisdom)||b.wisdom<1||b.wisdom>30||!Number.isInteger(b.rank)||b.rank<0||b.rank>5||
    !Number.isInteger(b.stabilityBefore)||b.stabilityBefore<60||b.stabilityBefore>100||
    b.stabilityAfter!==b.stabilityBefore-x.stabilityLoss||
    !Number.isInteger(b.staminaBefore)||b.staminaBefore<x.staminaSpent||b.staminaAfter!==b.staminaBefore-x.staminaSpent||
    !Number.isInteger(b.rngBefore)||b.rngBefore<1||b.rngBefore>0xffffffff||
    x.check.modifier!==Math.floor((b.wisdom-10)/2)+2*b.rank)
    throw Error('Original learned Web circulation root, historical body or check source differs');
   const scratch={rngState:b.rngBefore},roll=C.die(scratch);
   if(roll!==x.check.roll||scratch.rngState!==b.rngAfter||!eq(x.check.dice,[roll]))throw Error('Original Web circulation study RNG differs');
  }
  if(BURST){const b=x.burstStudy,root=b?.root,carrier=s.table?.meridianTechniques?.qi_strike,
   formed=s.table?.meridianSeaFormation?.candidateAttempts?.find(y=>y.seal===root?.seaFormationSeal&&y.source.formedSea);
   if(!b||!root||!formed||!carrier||hash(carrier)!==root.carrierLessonHash||
    PHYS&&(!eq(root.tissueDelivery,deliveryRoot(s,require('./meridian-early-capability').permanent(s),x.startedMinute,burst.learned(s)))||
     !require('./meridian-physique-delivery').burstLine(x.witnessEvent.details,root.tissueDelivery)||
     !Number.isInteger(b.staminaBefore)||b.staminaBefore<x.staminaSpent||b.staminaAfter!==b.staminaBefore-x.staminaSpent||
     x.witnessEvent.day!==E.day({world:{minutes:x.startedMinute}})||x.witnessEvent.time!==E.clock({world:{minutes:x.startedMinute}})||
     x.checkEvent.day!==x.witnessEvent.day||x.checkEvent.time!==x.witnessEvent.time)||
    root.carrierLearnedMinute!==carrier.learnedAtMinute||root.seaCompletedMinute!==formed.source.finished||
    root.carrierLearnedMinute>x.startedMinute||root.seaCompletedMinute>x.startedMinute||
    x.gateSourceHash!==hash(root)||x.witnessEvent.details.seaFormationSeal!==root.seaFormationSeal||
    x.witnessEvent.details.carrierLessonHash!==root.carrierLessonHash||
    x.witnessEvent.details.noProjectionOrSecondTechnique!==true||!prose(x.witnessEvent.details.actualContainedReleaseObservation)||
    !Number.isInteger(b.wisdom)||b.wisdom<1||b.wisdom>30||!Number.isInteger(b.rank)||b.rank<0||b.rank>5||
    !Number.isInteger(b.rngBefore)||b.rngBefore<1||b.rngBefore>0xffffffff||
    !Number.isInteger(b.stabilityBefore)||b.stabilityBefore<60||b.stabilityBefore>100||
    b.stabilityAfter!==b.stabilityBefore-x.stabilityLoss||
    x.check.modifier!==Math.floor((b.wisdom-10)/2)+2*b.rank||x.witnessEvent.details.actorId!==s.player.capabilityProfile.grouped.source.actorId)
    throw Error('Original independently earned Sea burst study source differs');
   const scratch={rngState:b.rngBefore},roll=C.die(scratch);
   if(roll!==x.check.roll||scratch.rngState!==b.rngAfter||!eq(x.check.dice,[roll]))throw Error('Original Sea burst study RNG differs');
  }
  if(x.check.dc!==actualDC||
   x.success!==x.check.success||
   x.stabilityLoss!==(x.check.degree==='severe failure'?2:0)||
   x.witnessEvent.details.actorId!==x.actorId||
   x.stabilityLoss>0&&
    !s.table?.powerPhysiology?.meridian?.deviationHistory?.some(y=>
      y.origin===ORIGIN&&y.startedMinute===x.startedMinute&&
      y.pressureLoss===x.stabilityLoss&&y.checkHash===hash(x.check)&&
      y.needsOriginalRecovery===true))
   throw Error('Learned sustained circulation check or pressure outcome contradicts the original witness');
  if(learned)throw Error('A technique cannot be learned again as a second unearned first success');
  last=x.finishedMinute;
  if(x.success)learned=r;
 }
 return {rows,learned};
}
function learned(s){
 const {learned:r}=sourceRows(s),item=s.table?.[learnedKey];
 if(!r){
  if(item!==undefined)throw Error('No original successful sustained circulation exists');
  return null;
 }
 if(!item||item.id!==ID||item.origin!==ORIGIN||
  item.attemptSeal!==r.seal||item.learnedAtMinute!==r.source.finishedMinute||
  item.gateSourceHash!==r.source.gateSourceHash)
  throw Error('A learned sustained technique must follow a real original successful practice');
 return item;
}
function practice(s,{witnessIndex,minutes=120,...extra}={}){
 return C.atomic(s,t=>{
  if(((BURST||WEB)&&Object.keys(extra).length)||!Number.isInteger(minutes)||minutes<15||minutes>480||
   !Number.isInteger(witnessIndex))
   throw Error('Real practice duration and original GM scene witness required');
  const p=foundation(t,WEB?t.log?.[witnessIndex]?.details?.webCircuit:undefined),c=t.table?.combatants?.player,
   w=witness(t,witnessIndex),old=sourceRows(t);
  if(old.learned||learned(t))
   throw Error(BURST?'Original Dantian Sea burst is already personally learned':'Original sustained reinforcement is already personally learned');
  const stamina=Math.ceil(minutes/120);
  if(!c||c.status!=='ok'||((BURST||WEB)&&(c.ward||c.candidateMeridianReinforcement))||c.wounds.some(x=>x>0)||
   t.player.stamina!==c.stamina||c.stamina<stamina||
   t.player.qi<PRICE||t.player.conditions?.length)
   throw Error('Actual healthy circulation tolerance, Stamina and available Qi required');
  if(old.rows.length>=MAX)
   throw Error('Individually witnessed technique attempts exhausted candidate archive scope');
  const wisdom=C.int(t.player.attributes.wis,'earned Wisdom',1,30),
   rank=C.int(t.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5),
   modifier=Math.floor((wisdom-10)/2)+2*rank,
   dc=studyDC(t,t.player.meridian.stability,p.webRoot?.legs),
   start=t.world.minutes,
   beforeQi=t.player.qi,webStudy=WEB?{root:p.webRoot,wisdom,rank,stabilityBefore:t.player.meridian.stability,staminaBefore:t.player.stamina,rngBefore:t.rngState}:null,burstStudy=BURST?{root:p.burstRoot,wisdom,rank,stabilityBefore:t.player.meridian.stability,rngBefore:t.rngState,...(PHYS?{staminaBefore:t.player.stamina}:{})}:null;
  t.player.qi-=PRICE;
  t.player.stamina-=stamina;c.stamina-=stamina;
  // Original one d20, never success on clock time alone.
  const context=require('./situational-difficulty').forActor(w.details,'operation'),
   check=C.check(t,{modifier,dc,
    difficultyContext:context,
    label:PHYS?'Individually integrated tissue delivery demonstration':WEB?'Individual directed Web sustained circulation demonstration':BURST?'Individual Dantian Sea controlled contact-burst demonstration':END===36?'Individual 36-Lower-Gate sustained Qi circulation demonstration':
     'Individual 108-Gate sustained Qi circulation demonstration'});
  const rollEvent=structuredClone(t.log.at(-1));
  if(BURST){burstStudy.rngAfter=t.rngState;if(PHYS)burstStudy.staminaAfter=t.player.stamina;}
  if(WEB){webStudy.rngAfter=t.rngState;webStudy.staminaAfter=t.player.stamina;}
  // Genuine hands-on cultivation practice also uses the existing earned
  // skill-practice owner, not an invented new advancement counter.
  const earnedPractice=require('./earned-practice').award(t,{
   skill:'cultivation',check,risky:true});
  let stabilityLoss=0;
  if(check.degree==='severe failure'){
   stabilityLoss=2;
   t.player.meridian.stability=Math.max(0,t.player.meridian.stability-stabilityLoss);
   (t.table.powerPhysiology.meridian.deviationHistory||=[]).push({
    origin:ORIGIN,startedMinute:start,
    pressureLoss:stabilityLoss,checkHash:hash(check),
    needsOriginalRecovery:true});
  }
  const source={origin:ORIGIN,techniqueId:ID,actorId:w.details.actorId,
   location:t.world.location,gateSourceHash:p.sourceHash,
   startedMinute:start,finishedMinute:start+minutes,actualMinutes:minutes,
   qiBefore:beforeQi,qiSpent:PRICE,qiAfter:t.player.qi,
   staminaSpent:stamina,witnessEvent:w,witnessHash:hash(w),
   check:structuredClone(check),checkEvent:rollEvent,checkEventHash:hash(rollEvent),
   success:check.success,stabilityLoss,...(WEB?{webStudy:{...webStudy,stabilityAfter:t.player.meridian.stability}}:{}),...(BURST?{burstStudy:{...burstStudy,stabilityAfter:t.player.meridian.stability}}:{})};
  const receipt={source,seal:hash(source)};
  (t.table[practiceKey]||={attempts:[]}).attempts.push(receipt);
  if(check.success)t.table[learnedKey]={
   id:ID,origin:ORIGIN,attemptSeal:receipt.seal,
   gateSourceHash:p.sourceHash,learnedAtMinute:start+minutes};
  E.advance(t,minutes);W.finalizeTime(t,start);
  require('./unified').sync(t,{source:'legacy'});
  if(learned(t)?.attemptSeal!==receipt.seal&&check.success||
   !check.success&&learned(t)!==null)
   throw Error('Individual original sustained reinforcement acquisition failed source replay');
  C.event(t,'progress',check.success?
   (WEB?'The personally learned directed Web reinforcement circuit can now be maintained through its real connected anatomy.':BURST?'The separately mastered Sea contact burst can now be deliberately released through the learned contact carrier.':END===36?'The actual trained Lower-Gate circulation can now be sustained deliberately when its real combat resources support it.':
    'The actual trained full-Gate circulation can now be sustained deliberately when its real combat resources support it.'):
   'The pressured circulation practice expends real Qi and effort without independently mastering the sustained form.',{
    origin:ORIGIN,learned:check.success,minutes,qiSpent:PRICE,
    staminaSpent:stamina,stabilityLoss,
    actualOriginalOneCheck:true,noAutomaticActivation:true});
  return {learned:check.success,check,minutes,
   qiSpent:PRICE,staminaSpent:stamina,stabilityLoss,
   earnedPractice,
   oneOriginalSourceCheck:true,noInstantStrengthOrWoundProtection:true};
 });
}
function combatProfile(s){
 const active=activeSource(s),item=learned(s);
 if(!item||item.gateSourceHash!==active.sourceHash||
  item.learnedAtMinute>s.world.minutes)
  throw Error('An independently earned, source-matched sustained technique is required');
 if(s.player.qi<PRICE)
  throw Error(BURST?'Insufficient existing real Qi for active Dantian Sea burst':'Insufficient existing real Qi for active sustained reinforcement');
 return {techniqueId:ID,qiCost:PRICE,
  // A genuine higher-stage body remains capable of its older form.
  // The original Gate-108 magnitude-two form costs six Qi and requires
  // independent actual mastery; existing tier-one teaching is always 1.
  magnitude:MAGNITUDE,
  sourceHash:active.sourceHash,learnedAtMinute:item.learnedAtMinute,
  originalQiFlow:active.profile.flow,...(WEB?{webRoot:active.webRoot}:{}),...(BURST?{burstRoot:active.burstRoot}:{}),
  noAutomaticPowerBeforeActivation:true,
  noForceFromWoundNumbers:true};
}
function verifyAt(s,minute,{deliveryFlow=false}={}){
 if(!WEB&&!(PHYS&&BURST))throw Error('Only separately learned directed or integrated tissue circulation has a historical root');
 const row=sourceRows(s).learned,item=learned(s);
 if(!row||!item||item.learnedAtMinute>minute)throw Error('Original Web lesson must precede the actual action');
 const original=require('./meridian-early-capability').permanent(s),root=WEB?webRoot(s,original,webLegs(row.source.webStudy.root),minute):row.source.burstStudy.root;
 if(PHYS&&BURST&&!eq(root.tissueDelivery,deliveryRoot(s,original,minute,burst.learned(s))))throw Error('Original integrated contact route is not supported at this action');
 if(hash(root)!==item.gateSourceHash)throw Error('Original learned Web circuit is not supported at this actual action');
 // Use the actual formed physiology that existed at the requested
 // historical minute, not today's higher reserve/flow. Only this original
 // integrated learner supplies the optional new delivery law.
 let flow;
 if(deliveryFlow){
  if(!WEB||!PHYS)throw Error('Local delivery timing needs its original integrated learner');
  const formed=[original.earnedConstitution?.formed,original.earnedDomain?.formed,original.earnedPhysique?.formed].find(x=>x&&x.completedMinute<=minute);
  if(!formed||!Number.isSafeInteger(formed.profile?.flow)||formed.profile.flow<(ADVANCED===8?25:20))
   throw Error('Actual formed historical integrated delivery profile required');
  flow=formed.profile.flow;
 }
 return {root,sourceHash:item.gateSourceHash,learnedAtMinute:item.learnedAtMinute,...(deliveryFlow?{originalQiFlow:flow}:{})};
}
return Object.freeze({ID,ORIGIN,WITNESS,PRICE,MAGNITUDE,END,foundation,activeSource,witness,sourceRows,learned,practice,combatProfile,...(WEB||PHYS?{verifyAt}:{})});
}
const lower=createTier({ID:'lower_gate_sustained_reinforcement',ORIGIN:'original-learned-thirty-six-lower-gate-sustained-reinforcement-v2',WITNESS:'gm-witnessed-individual-thirty-six-gate-sustained-circulation-v2',PRICE:3,MAGNITUDE:1,END:36,practiceKey:'meridianSustainedPractice',learnedKey:'meridianSustainedReinforcement'});
const full=createTier({ID:'full_gate_sustained_reinforcement',ORIGIN:'original-learned-one-hundred-eight-gate-sustained-reinforcement-v2',WITNESS:'gm-witnessed-individual-one-hundred-eight-gate-sustained-circulation-v2',PRICE:6,MAGNITUDE:2,END:108,practiceKey:'meridianFullSustainedPractice',learnedKey:'meridianFullSustainedReinforcement'});
const burst=createTier({ID:'dantian_sea_contact_burst',ORIGIN:'original-learned-dantian-sea-contact-burst-v2',WITNESS:'gm-witnessed-individual-dantian-sea-contact-burst-v2',PRICE:12,MAGNITUDE:3,END:108,practiceKey:'meridianSeaBurstPractice',learnedKey:'meridianSeaBurst',BURST:true});
const web=createTier({ID:'web_sustained_reinforcement',ORIGIN:'original-learned-directed-web-sustained-reinforcement-v2',WITNESS:'gm-witnessed-directed-web-sustained-circulation-v2',PRICE:10,MAGNITUDE:3,END:108,practiceKey:'meridianWebSustainedPractice',learnedKey:'meridianWebSustainedReinforcement',WEB:true});
const webAlternate=createTier({ID:'web_alternate_sustained_reinforcement',ORIGIN:'original-learned-alternate-web-sustained-reinforcement-v2',WITNESS:'gm-witnessed-alternate-web-sustained-circulation-v2',PRICE:10,MAGNITUDE:3,END:108,practiceKey:'meridianWebAlternatePractice',learnedKey:'meridianWebAlternateReinforcement',WEB:true,ALT:true});
const physique=createTier({ID:'physique_sustained_reinforcement',ORIGIN:'original-learned-tissue-sustained-reinforcement-v2',WITNESS:'gm-witnessed-tissue-sustained-circulation-v2',PRICE:15,MAGNITUDE:4,END:108,practiceKey:'meridianPhysiqueSustainedPractice',learnedKey:'meridianPhysiqueSustainedReinforcement',WEB:true,PHYS:true});
const physiqueBurst=createTier({ID:'physique_contact_burst',ORIGIN:'original-learned-tissue-contact-burst-v2',WITNESS:'gm-witnessed-tissue-contact-burst-v2',PRICE:30,MAGNITUDE:5,END:108,practiceKey:'meridianPhysiqueBurstPractice',learnedKey:'meridianPhysiqueBurst',BURST:true,PHYS:true});
const domain=createTier({ID:'domain_sustained_reinforcement',ORIGIN:'original-learned-domain-tissue-sustained-reinforcement-v2',WITNESS:'gm-witnessed-domain-tissue-sustained-circulation-v2',PRICE:22,MAGNITUDE:5,END:108,practiceKey:'meridianDomainSustainedPractice',learnedKey:'meridianDomainSustainedReinforcement',WEB:true,PHYS:true,ADVANCED:8});
const constitutionBurst=createTier({ID:'constitution_contact_burst',ORIGIN:'original-learned-constitution-contact-burst-v2',WITNESS:'gm-witnessed-constitution-contact-burst-v2',PRICE:60,MAGNITUDE:6,END:108,practiceKey:'meridianConstitutionBurstPractice',learnedKey:'meridianConstitutionBurst',BURST:true,PHYS:true,ADVANCED:9});
function forTechnique(id){if(id===domain.ID)return domain;if(id===constitutionBurst.ID)return constitutionBurst;if(id===physique.ID)return physique;if(id===physiqueBurst.ID)return physiqueBurst;if(id===web.ID)return web;if(id===webAlternate.ID)return webAlternate;if(id===lower.ID)return lower;if(id===full.ID)return full;if(id===burst.ID)return burst;throw Error('Unknown independently learned sustained Meridian technique');}
module.exports=Object.freeze({...lower,full,burst,web,webAlternate,physique,physiqueBurst,domain,constitutionBurst,forTechnique});
