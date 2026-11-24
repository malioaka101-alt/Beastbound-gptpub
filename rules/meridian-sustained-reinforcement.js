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
function createTier({ID,ORIGIN,WITNESS,PRICE,MAGNITUDE,END,practiceKey,learnedKey}){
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
function foundation(s){
 if(s?.mechanicsVersion!==2||s.battle||s.encounter||
  ![3,4].includes(s.player?.meridian?.stage)||
  s.player.meridian.stability<35)
  throw Error('A safe original physically stable candidate Lower Gate body is required');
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
 const profile=s.player.meridian.stage===4?P.earnedSea.profile:Gates.profile(3,earned),
  cost=profile.reinforcement?.cost,magnitude=profile.reinforcement?.magnitude;
 if(cost<PRICE||magnitude<MAGNITUDE||profile.flow<4||
  s.player.meridian.flow!==profile.flow||
  s.player.meridian.stableQiLimit!==profile.qi)
  throw Error('Only actual original Gate-specific sustained reinforcement physiology qualifies');
 return {earned,profile,sourceHash:tierSignature(earned,
  s.table.powerPhysiology.meridian.gateRecords,
  s.table.powerPhysiology.meridian.transitions)};
}
function activeSource(s){
 if(s?.mechanicsVersion!==2||![3,4].includes(s.player?.meridian?.stage))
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
 const profile=p.stage===4?original.earnedSea.profile:Gates.profile(3,gates);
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
 return structuredClone(ev);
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
   originDC=require('./meridian-shared-original-gates').gateSpec(END).actualDC,
   contextual=D.forActor(x.witnessEvent.details,'operation'),
   actualDC=D.derive(originDC,contextual).dc;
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
function practice(s,{witnessIndex,minutes=120}={}){
 return C.atomic(s,t=>{
  if(!Number.isInteger(minutes)||minutes<15||minutes>480||
   !Number.isInteger(witnessIndex))
   throw Error('Real practice duration and original GM scene witness required');
  const p=foundation(t),c=t.table?.combatants?.player,
   w=witness(t,witnessIndex),old=sourceRows(t);
  if(old.learned||learned(t))
   throw Error('Original sustained reinforcement is already personally learned');
  const stamina=Math.ceil(minutes/120);
  if(!c||c.status!=='ok'||c.wounds.some(x=>x>0)||
   t.player.stamina!==c.stamina||c.stamina<stamina||
   t.player.qi<PRICE||t.player.conditions?.length)
   throw Error('Actual healthy circulation tolerance, Stamina and available Qi required');
  if(old.rows.length>=MAX)
   throw Error('Individually witnessed technique attempts exhausted candidate archive scope');
  const wisdom=C.int(t.player.attributes.wis,'earned Wisdom',1,30),
   rank=C.int(t.player.skills?.cultivation?.rank,'earned Cultivation rank',0,5),
   modifier=Math.floor((wisdom-10)/2)+2*rank,
   dc=require('./meridian-shared-original-gates').gateSpec(END).actualDC,
   start=t.world.minutes,
   beforeQi=t.player.qi;
  t.player.qi-=PRICE;
  t.player.stamina-=stamina;c.stamina-=stamina;
  // Original one d20, never success on clock time alone.
  const context=require('./situational-difficulty').forActor(w.details,'operation'),
   check=C.check(t,{modifier,dc,
    difficultyContext:context,
    label:END===36?'Individual 36-Lower-Gate sustained Qi circulation demonstration':
     'Individual 108-Gate sustained Qi circulation demonstration'});
  const rollEvent=structuredClone(t.log.at(-1));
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
   success:check.success,stabilityLoss};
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
   (END===36?'The actual trained Lower-Gate circulation can now be sustained deliberately when its real combat resources support it.':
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
  throw Error('Insufficient existing real Qi for active sustained reinforcement');
 return {techniqueId:ID,qiCost:PRICE,
  // A genuine higher-stage body remains capable of its older form.
  // The original Gate-108 magnitude-two form costs six Qi and requires
  // independent actual mastery; existing tier-one teaching is always 1.
  magnitude:MAGNITUDE,
  sourceHash:active.sourceHash,learnedAtMinute:item.learnedAtMinute,
  originalQiFlow:active.profile.flow,
  noAutomaticPowerBeforeActivation:true,
  noForceFromWoundNumbers:true};
}
return Object.freeze({ID,ORIGIN,WITNESS,PRICE,MAGNITUDE,END,foundation,activeSource,witness,sourceRows,learned,practice,combatProfile});
}
const lower=createTier({ID:'lower_gate_sustained_reinforcement',ORIGIN:'original-learned-thirty-six-lower-gate-sustained-reinforcement-v2',WITNESS:'gm-witnessed-individual-thirty-six-gate-sustained-circulation-v2',PRICE:3,MAGNITUDE:1,END:36,practiceKey:'meridianSustainedPractice',learnedKey:'meridianSustainedReinforcement'});
const full=createTier({ID:'full_gate_sustained_reinforcement',ORIGIN:'original-learned-one-hundred-eight-gate-sustained-reinforcement-v2',WITNESS:'gm-witnessed-individual-one-hundred-eight-gate-sustained-circulation-v2',PRICE:6,MAGNITUDE:2,END:108,practiceKey:'meridianFullSustainedPractice',learnedKey:'meridianFullSustainedReinforcement'});
function forTechnique(id){if(id===lower.ID)return lower;if(id===full.ID)return full;throw Error('Unknown independently learned sustained Meridian technique');}
module.exports=Object.freeze({...lower,full,forTechnique});
