'use strict';
// Stage VI functional expression: a paid, personally learned, bounded
// response coupling an already embodied intent to a real learned Web
// reinforcement. Not another stage, combat turn or autonomous actor.
const Crypto=require('node:crypto'),C=require('./core'),E=require('../engine'),
 Web=require('./meridian-web-capability'),Law=require('./meridian-shared-original-advanced'),Q=require('./typed-quantity');
const ORIGIN='original-learned-intent-web-guard-response-v2',
 WITNESS='gm-witnessed-intent-web-guard-response-study-v2',
 CUE='gm-witnessed-current-intent-guard-cue-v2',
 MIN_LEAD=1000000n,INTERVAL=4000000n,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900,
 need=(x,m)=>{if(!x)throw Error('Original Living Intent response '+m);};
function root(s,id,minute){
 const original=require('./meridian-early-capability').permanent(s),intent=original.earnedIntent?.formed;
 need(intent&&intent.completedMinute<=minute&&s.mechanicsVersion===2&&[6,7,8,9].includes(s.player.meridian.stage),'requires actual Stage VI embodiment before operation');
 const Learn=require('./meridian-sustained-reinforcement');
 need([Learn.web.ID,Learn.webAlternate.ID].includes(id),'requires an independently learned Web defensive form');
 const lesson=Learn.forTechnique(id).verifyAt(s,minute),
  form=s.table.powerPhysiology.meridian.advancedNetwork.intentForms[intent.intentId];
 need(form&&form.seal===intent.formSeal&&lesson.root.legs.some(x=>x.routeId===intent.routeId),'embodied route must actually carry the selected reinforcement');
 return {intentSeal:intent.sourceSeal,intentCompletedMinute:intent.completedMinute,formSeal:intent.formSeal,
  intentId:intent.intentId,routeId:intent.routeId,techniqueId:id,techniqueSourceHash:lesson.sourceHash,
  techniqueLearnedMinute:lesson.learnedAtMinute,signal:form.source.automaticSignal,limit:form.source.limit,
  interference:form.source.interference};
}
function studyWitness(s,x,w,minute,location){
 const d=w?.details;
 need(Web.witness(s,w,WITNESS,minute,location)&&d.intentResponseRootHash===hash(x)&&
  d.techniqueId===x.techniqueId&&d.intentId===x.intentId&&
  ['actualObservedSignal','actualControlledActivation','actualInterruptionAndStop','actualPressureFeedback'].every(k=>prose(d[k]))&&
  d.actualUnassistedOrConsentedInstruction===true&&d.noExtraActionOrFreeEnergy===true,
  'requires actual same-scene practice of learned signal, activation and voluntary interruption');
}
function rows(s){
 const all=s.table?.meridianIntentGuardPractice?.attempts??[],items=s.table?.meridianIntentGuardResponses??{};
 need(Array.isArray(all)&&all.length<=128&&items&&typeof items==='object'&&!Array.isArray(items),'study history invalid');
 const learned={},used=new Set();let end=-1;
 for(const rec of all){
  const a=rec?.source,b=a?.candidate;
  need(a&&b&&rec.seal===hash(a)&&a.origin===ORIGIN&&int(a.startedMinute,end<0?0:end,s.world.minutes)&&
   int(a.minutes,15,480)&&a.startedMinute+a.minutes<=s.world.minutes&&!learned[a.techniqueId]&&
   !used.has(a.witnessHash)&&a.witnessHash===hash(a.witness)&&
   int(b.stabilityBefore,60,100),'study chronology, witness or mastery differs');
  const x=root(s,a.techniqueId,a.startedMinute);
  need(eq(a.root,x),'historical embodied route or lesson changed');
  studyWitness(s,x,a.witness,a.startedMinute,b.location);
  const route=s.table.powerPhysiology.meridian.advancedNetwork.routes[x.routeId],
   law=Law.law(6,{kind:'practice',load:route.source.load,stability:b.stabilityBefore,minutes:a.minutes}),
   // This is *actual activation practice* of the original ten-Qi form,
   // not a cheaper new source of its magnitude. Pay full ten Qi.
   loss=a.check?.degree==='severe failure'?law.severePracticeStabilityLoss:0,
   check=Web.check(s,a,law,Math.floor((b.wisdom-10)/2)+2*b.rank+law.stabilityModifier,10,law.staminaSpent,loss);
  need(a.learned===check.success&&a.stabilityLost===loss,'actual practice or pressure consequence differs');
  if(loss)need(s.table.powerPhysiology.meridian.deviationHistory?.some(x=>x.origin===ORIGIN&&x.minute===a.startedMinute&&x.receiptHash===rec.seal&&x.stabilityLoss===loss),'actual pressure deviation missing');
  const net=s.table.powerPhysiology.meridian.advancedNetwork,
   other=[...Object.values(net.routes).flatMap(r=>[...r.attempts,...r.care].map(z=>[z.source.startedMinute,z.source.startedMinute+z.source.minutes])),
    ...['meridianWebSustainedPractice','meridianWebAlternatePractice'].flatMap(k=>(s.table[k]?.attempts||[]).map(z=>[z.source.startedMinute,z.source.finishedMinute]))];
  need(!other.some(([start,finish])=>start<a.startedMinute+a.minutes&&finish>a.startedMinute),'practice overlaps real anatomical work or technique study');
  if(check.success)learned[a.techniqueId]={origin:ORIGIN,techniqueId:a.techniqueId,attemptSeal:rec.seal,
   rootHash:hash(x),learnedAtMinute:a.startedMinute+a.minutes};
  used.add(a.witnessHash);end=a.startedMinute+a.minutes;
 }
 need(eq(items,learned),'stored response does not match independently successful learning');
 return learned;
}
function practice(s,{techniqueId,witnessIndex,minutes=60,...extra}={}){
 return C.atomic(s,t=>{
  need(!Object.keys(extra).length&&int(minutes,15,480)&&int(witnessIndex,0,t.log.length-1)&&
   !t.battle&&!t.encounter&&t.player.meridian.stability>=60&&!t.player.conditions?.length,'actual safe supported practice required');
  const x=root(t,techniqueId,t.world.minutes),old=rows(t),w=structuredClone(t.log[witnessIndex]),before=t.world.minutes,
   b=Web.snapshot(t,'cultivation'),route=t.table.powerPhysiology.meridian.advancedNetwork.routes[x.routeId],
   law=Law.law(6,{kind:'practice',load:route.source.load,stability:b.stabilityBefore,minutes});
  need(!old[techniqueId]&&t.player.qi>=10&&t.player.stamina>=law.staminaSpent&&
   t.table.combatants.player.wounds.every(n=>n===0),'actual healthy body, available reserves and unlearned response required');
  studyWitness(t,x,w,before,t.world.location);
  t.player.qi-=10;t.player.stamina-=law.staminaSpent;t.table.combatants.player.stamina=t.player.stamina;
  const check=C.check(t,{modifier:Math.floor((b.wisdom-10)/2)+2*b.rank+law.stabilityModifier,dc:law.dc,
   label:'Individual embodied guard activation and interruption practice'}),
   event=structuredClone(t.log.at(-1)),loss=check.degree==='severe failure'?law.severePracticeStabilityLoss:0;
  t.player.meridian.stability-=loss;
  const source={origin:ORIGIN,techniqueId,root:x,startedMinute:before,minutes,witness:w,witnessHash:hash(w),
   qiSpent:10,staminaSpent:law.staminaSpent,roll:check.roll,check,checkEvent:event,checkEventHash:hash(event),
   learned:check.success,stabilityLost:loss,candidate:Web.finish(t,b)},receipt={source,seal:hash(source)};
  (t.table.meridianIntentGuardPractice||={attempts:[]}).attempts.push(receipt);
  if(loss)(t.table.powerPhysiology.meridian.deviationHistory||=[]).push({origin:ORIGIN,minute:before,receiptHash:receipt.seal,stabilityLoss:loss});
  if(check.success)(t.table.meridianIntentGuardResponses||={})[techniqueId]={origin:ORIGIN,techniqueId,
   attemptSeal:receipt.seal,rootHash:hash(x),learnedAtMinute:before+minutes};
  require('./earned-practice').award(t,{skill:'cultivation',check,risky:true});
  E.advance(t,minutes);require('./world').finalizeTime(t,before);rows(t);
  return {learned:check.success,techniqueId,check,qiSpent:10,staminaSpent:law.staminaSpent,minutes,stabilityLost:loss,noExtraActionOrFreeEnergy:true};
 });
}
function verifyAt(s,id,minute){
 const item=rows(s)[id],x=root(s,id,minute);
 need(item&&item.learnedAtMinute<=minute&&item.rootHash===hash(x),'independent learned response must predate actual encounter');
 return {lessonSeal:item.attemptSeal,rootHash:item.rootHash,learnedMinute:item.learnedAtMinute,root:x};
}
// This conservative adapter uses an explicit witnessed cue interval, not
// D14 modelled reaction latency. The entire original four-second action
// remains committed. No cue or interruption means normal end-of-action
// activation (explicitly authorised in the same action), never early guard.
function evaluate(w,proof,{plan,reached,native=false}={}){
 need(w&&w.origin===CUE&&w.lessonSeal===proof.lessonSeal&&w.rootHash===proof.rootHash&&
  w.intentId===proof.root.intentId&&w.techniqueId===proof.root.techniqueId&&
  w.signal===proof.root.signal&&w.authorisedOneActivationAndFallback===true&&w.noHiddenIntentOrExtraAction===true&&
  typeof w.visibleMatchingCue==='boolean'&&typeof w.interrupted==='boolean'&&prose(w.currentCueAndInterferenceObservation)&&
  w.lead?.kind==='elapsed','requires a preauthorised actual cue, observed interference and bounded timing');
 const lead=Q.validate(w.lead);
 need(lead>=0n&&lead<=INTERVAL&&(!w.visibleMatchingCue?lead===0n:true),'cue interval outside the original action');
 const early=plan==='strike'&&reached===true&&!native&&w.visibleMatchingCue&&!w.interrupted&&lead>=MIN_LEAD;
 return {origin:ORIGIN,lessonSeal:proof.lessonSeal,rootHash:proof.rootHash,learnedMinute:proof.learnedMinute,
  intentId:proof.root.intentId,techniqueId:proof.root.techniqueId,cueHash:hash(w),early,
  reason:early?'observed-supported-cue':w.interrupted?'interrupted':!w.visibleMatchingCue?'no-visible-matching-cue':
   native?'unsupported-native-timing':plan!=='strike'||!reached?'no-reachable-committed-contact':'insufficient-cue-lead',
  noAdditionalActionOrEnergy:true};
}
function verifyArchived(s,row,minute){
 const r=row.source,w=r.witness.details.intentGuardResponse,m=r.result.maintainedMeridian,actual=m?.intentResponse;
 need(r.intent==='reinforce_activate'&&w&&actual,'response can only accompany its single original activation');
 const proof=verifyAt(s,m.techniqueId,minute),expected=evaluate(w,proof,{plan:r.result.enemyAction,
  reached:r.result.beastAction.reachable,native:!!r.result.nativeAbility});
 need(eq(actual,expected),'archived cue timing or learned response differs');return expected;
}
module.exports=Object.freeze({ORIGIN,WITNESS,CUE,root,rows,practice,verifyAt,evaluate,verifyArchived});
