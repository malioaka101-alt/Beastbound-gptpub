'use strict';
// Reuse the original earned Anchor II and original Sense law. Witnessed
// active use is a personal decision, not a new stage or practice currency.
const E=require('../engine'),Core=require('./core'),Combat=require('./combat'),
 Health=require('./unified'),World=require('./world'),Anchor=require('./independent-original-rift-exterior-anchor-two'),
 Law=require('./rift-shared-original-exterior-sense'),Early=require('./independent-original-discipline-preparation'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),Lives=require('../world/independent-person-lives'),
 Presence=require('../world/person-presence'),Skills=require('./independent-candidate-skills');
const ORIGIN='candidate-independent-earned-rift-anchor-application-v1',WITNESS='gm-witnessed-individual-local-rift-anchor-use-v1',
 hash=Law.digest,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a=0,b=1000000000)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
function base(s,p){
 const r=p?.originalRiftExteriorAnchor,win=r?.attempts?.find(x=>x.source.completedAfter);
 return r?.completed&&win&&r.anchor?.location==='ruins'&&Anchor.verify(s,p)?{seal:win.seal,end:win.source.startMinute+win.source.actualMinutes}:null;
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&w.text.includes(p.name)&&w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
 d?.origin===WITNESS&&d.actorId===p.actorId&&d.location==='ruins'&&d.kind===q.kind&&d.privateToGM===true&&d.noVaultOrPortal===true;
}
// Private daily measurements use the actual day-boundary sample, as the
// original first exterior Sense and Anchor owners do. Never reconstruct
// an earlier live pressure sample or create a private story witness.
function privateEvidence(s,p,q){
 const x=q.offscreenOpportunity;
 return [1,2,3].includes(q.privateProtocol)&&q.system==='rift'&&q.kind==='sense'&&q.witness===undefined&&q.minute===q.day*1440+600&&
  q.sampledMinute===(q.day+1)*1440&&q.sampledMinute<=s.world.minutes&&x?.sourceRegionId==='riftglass'&&x.privatePhysicalSite==='ruins'&&
  eq(x.originalShiftProof,q.shift)&&q.originalSceneHash===hash(x)&&q.witnessHash===q.originalSceneHash&&
  require('../world/independent-original-power-days').verifyEvidence(s,p,q)===true;
}
function normalized(row){const q=row.source;return {seal:row.seal,minute:q.minute,end:q.minute+q.actualMinutes,at:q.sampledMinute??q.minute+q.actualMinutes,pressure:Law.risk(q.pressure),phase:q.pressure.phase,check:q.check,supportSeal:q.supportSeal,comparison:q.comparison,bearingDesign:q.bearingDesign};}
function initialReadings(s,p){return p.originalRiftMeasuredSense?require('./independent-original-rift-sense-observation').readingRows(s,p):[];}
// Step I and later Anchor use the same application law and timeline. The
// first reading remains in its original owner; no migration or extra rank.
function earlyBase(s,p,prior){
 const proof=p.originalRiftMeasuredSense?.successfulReading,reading=proof&&prior.find(x=>x.seal===proof.sourceHash&&x.check.success&&x.at===proof.worldMinute);
 return reading?{seal:reading.seal,end:reading.at,early:true}:null;
}
function allRows(p){return [...(p.originalRiftMeasuredSense?.applications||[]),...(p.originalRiftExteriorAnchor?.applications||[])];}
function currentBase(s,p,prior){return p.originalRiftExteriorAnchor?.completed?base(s,p):earlyBase(s,p,prior);}
function journal(p,b){return b.early?p.originalRiftMeasuredSense:p.originalRiftExteriorAnchor;}
const duration=k=>k==='orient'?Law.ORIENTATION_MINUTES:Law.READ_MINUTES,
 cost=k=>k==='orient'?Law.ORIENTATION_STAMINA:Law.STAMINA_COST;
function support(token,q){return token&&token.completedMinute<=q.minute&&q.minute<=token.completedMinute+Law.ORIENTATION_LIFETIME&&token.sampleHash===q.sampleHash?token.seal:null;}
// This is another actual exterior measurement with a deliberate changed
// method. Learning uses the original reading roll, not a second check or
// another progression journal; activation requires the earlier paid result.
// A private day's actual changed disturbance may prompt experimentation.
 // Use a learned method when pressure warrants its additional effort.
 // This is deterministic opportunity selection, not a bonus roll, grant,
 // fabricated GM witness, or mandatory practice count.
function privatePrecisionPlan(q,prior,learned){
 if(q.staminaBefore<Law.STAMINA_COST+1)return null;
 const properties=Law.precisionComposition({scope:'boundary',precision:true}).properties,
  pressure=Law.risk(q.pressure);
 if(learned)return learned.learnedAtMinute<=q.minute&&pressure!=='contained'?
  {mode:'use',sourceSeal:learned.originalSourceHash,properties}:null;
 const reference=prior.findLast(x=>x.check?.success&&x.at<=q.minute&&x.phase!==q.pressure.phase&&x.pressure!==pressure);
 return reference?{mode:'develop',sourceSeal:reference.seal,properties}:null;
}
function distinctEarlyOpportunity(q,precision,rows){
 // Private Rift receipt protocols are independent of congenital catalogue versions.
 return [2,3].includes(q.privateProtocol)&&!!precision&&!rows.some(x=>x.source.precisionComposition?.mode===precision.mode&&
  x.source.pressure.phase===q.pressure.phase&&Law.risk(x.source.pressure)===Law.risk(q.pressure));
}
function precisionPlan(q,prior,learned){
 if(q.privateProtocol===3){
  if(learned||!q.manuscriptGuidance||q.staminaBefore<Law.STAMINA_COST+1)return false;
  const reference=prior.findLast(x=>x.check?.success&&x.at<=q.minute);
  return reference?{mode:'develop',sourceSeal:reference.seal,properties:{scope:'boundary',precision:true}}:false;
 }
 if(q.privateProtocol===2)return privatePrecisionPlan(q,prior,learned);
 const request=q.witness?.details?.precisionComposition;
 if(request===undefined)return null;
 if(q.kind!=='sense'||q.privateProtocol!==undefined||!request||Object.keys(request).sort().join('|')!=='mode|properties|sourceSeal'||
  typeof request.sourceSeal!=='string'||!['develop','use'].includes(request.mode))return false;
 let law;try{law=Law.precisionComposition(request.properties);}catch{return false;}
 if(request.mode==='develop'){
  const d=q.witness.details,prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
  if(learned||!prior.some(x=>x.seal===request.sourceSeal&&x.check.success&&x.at<=q.minute)||
   !prose(d.actualModification)||!prose(d.actualCountertest)||!prose(d.actualFailureLimit))return false;
 }else if(!learned||learned.originalSourceHash!==request.sourceSeal||learned.learnedAtMinute>q.minute||!eq(learned.composition,law.properties))return false;
 return {mode:request.mode,sourceSeal:request.sourceSeal,properties:law.properties};
}
function markTechnique(s,p,q,precision){
 if(precision?.mode==='develop'&&p.mechanicalFoundation?.unassessedPotential?.comprehension!==undefined){
  const a=require('./technique-architecture').learningEvidence(s,p,'rift',q.manuscriptGuidance?'acquisition':'invention');if(a)q.techniqueAptitude=a;
 }
}
function spec(p,q,token,precision=null,learning=0){
 const ref=q.kind==='sense'&&q.privateProtocol===undefined?support(token,q):null,law=precision?Law.precisionComposition(precision.properties):null,
  dc=q.kind==='orient'?Law.orientationDC(q.pressure):Law.dc(q.pressure);
 return {ref,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+2*q.candidateSkillRank+(ref?Law.ORIENTATION_BONUS:0)+
  (require('./congenital-origins').supportsCatalogue(p.birthSource?.constitutionCatalogueVersion,2)?require('./congenital-phenotype').boundaryControl(p.mechanicalFoundation.congenitalPhenotype,q.kind,q.pressure):0)+
  (precision?.mode==='use'?law.modifierDelta:0)+learning,dc:precision?.mode==='develop'?Math.max(dc,law.baseDC):dc,staminaCost:cost(q.kind)+(law?.extraStamina??0)};
}
function replay(s,p,through=null){
 let earlyRows=p?.originalRiftMeasuredSense?.applications,laterRows=p?.originalRiftExteriorAnchor?.applications;
 if(through!==null){
  const earlyIndex=earlyRows?.findIndex(x=>x.seal===through)??-1,laterIndex=laterRows?.findIndex(x=>x.seal===through)??-1;
  if(earlyIndex>=0){earlyRows=earlyRows.slice(0,earlyIndex+1);laterRows=undefined;}
  else if(laterIndex>=0)laterRows=laterRows.slice(0,laterIndex+1);
  else return null;
 }
 if(earlyRows===undefined&&laterRows===undefined)return {token:null,last:0,readings:[],learned:null};
 if([earlyRows,laterRows].some(x=>x!==undefined&&(!Array.isArray(x)||!x.length)))return null;
 const rows=[...(earlyRows||[]),...(laterRows||[])],prior=initialReadings(s,p),early=earlyRows&&earlyBase(s,p,prior),anchor=laterRows||through===null&&p.originalRiftExteriorAnchor?.completed?base(s,p):null,
  body=s.table?.combatants?.['npc_'+p.id],w=Realm.peek(s),anchorWin=p.originalRiftExteriorAnchor?.attempts?.find(x=>x.source.completedAfter);
 if(s.mechanicsVersion!==2||earlyRows&&!early||laterRows&&!anchor||!body?.npcOrigin?.seal||rows.length>480)return null;
 const timeline=Skills.timeline(p),seen=new Set(),privateDays=new Set(),readings=[],orientations=[];let token=null,last=(early||anchor).end,learned=null;
 for(const [i,row] of rows.entries()){
  const q=row?.source,offscreen=q?.offscreenOpportunity!==undefined,isEarly=i<(earlyRows?.length??0),b=isEarly?early:anchor;
  if(!b||isEarly&&(q?.kind!=='sense'||q.anchorSeal!==null||q.senseSeal!==b.seal||
   anchorWin&&(q.sampledMinute??q.minute+q.actualMinutes)>anchorWin.source.startMinute)||
   !isEarly&&(q?.anchorSeal!==b.seal||q?.senseSeal!==undefined)||q?.minute<b.end)return null;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   q.foundationSeal!==p.mechanicalFoundation.seal||q.combatSeal!==body.npcOrigin.seal||
   !['orient','sense'].includes(q.kind)||q.site!=='ruins'||!int(q.minute,last,s.world.minutes)||q.day!==Math.floor(q.minute/1440)||
   q.minute+q.actualMinutes>s.world.minutes||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   (offscreen?(!privateEvidence(s,p,q)||privateDays.has(q.day)):q.privateProtocol!==undefined||q.sampledMinute!==undefined||!witnessValid(p,q)||q.witnessHash!==hash(q.witness))||
   seen.has(q.witnessHash)||q.pressure?.day!==q.day+(offscreen?1:0)||q.pressure.worldSeed!==w.worldSeed||q.sampleHash!==hash(q.pressure)||
   q.candidateSkillRank!==timeline.before('arcana',q.minute).rank||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||!int(q.rngBefore,1,4294967295)||!int(q.staminaBefore,cost(q.kind))||
   !int(q.maxBefore,q.staminaBefore)||q.maxAfter!==q.maxBefore||!eq(q.woundsBefore,[0,0,0]))return null;
  if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+q.actualMinutes))return null;
  const precision=precisionPlan(q,prior,learned);
  if(precision===false||(precision?!eq(q.precisionComposition,precision):q.precisionComposition!==undefined)||
   isEarly&&offscreen&&!distinctEarlyOpportunity(q,precision,rows.slice(0,i)))return null;
  let learning=0;const guided=q.privateProtocol===3;
  if(guided){
   const proof=require('./technique-architecture').sensoryGuidance(s,p,'rift_sense',q.minute,precision.properties,q.manuscriptGuidance);
   if(!proof)return null;learning=proof.bonus;
  }else if(q.manuscriptGuidance!==undefined)return null;
  if(q.techniqueAptitude!==undefined)try{learning+=require('./technique-architecture').learningModifier(s,p,'rift',precision?.mode==='develop'?(guided?'acquisition':'invention'):null,q.techniqueAptitude);}catch{return null;}
  const rng={rngState:q.rngBefore},sp=spec(p,q,token,precision,learning),choice=Core.die(rng,100),accepted=choice<=q.chance,
   check=accepted?Core.resolvedCheck(Core.die(rng,20),sp.modifier,sp.dc,q.kind==='orient'):null;
  const request=q.witness?.details?.comparison,plan=request===undefined?null:q.kind==='sense'&&!offscreen?Law.comparisonPlan(prior,q.minute,q.pressure,request,sp.ref):false;
  if(request!==undefined?(!plan||!eq(q.comparison,plan)||q.comparisonObservation!==(accepted?Law.comparisonObservation(plan,check):null)):q.comparison!==undefined||q.comparisonObservation!==undefined)return null;
  const bearingRequest=q.witness?.details?.bearingDesign,bearing=bearingRequest===undefined?null:q.kind==='orient'&&!offscreen?Law.bearingPlan(b,orientations,prior,q.minute,q.pressure,bearingRequest):false;
  if(bearingRequest===undefined?q.bearingDesign!==undefined:!bearing||!eq(bearing,q.bearingDesign))return null;
  if(q.staminaBefore<sp.staminaCost)return null;
  const spent=accepted?sp.staminaCost:0,injury=check?.degree==='severe failure';
  if(q.choice!==choice||q.accepted!==accepted||!eq(q.check,check)||q.rngAfter!==rng.rngState||
   q.supportSeal!==(accepted?sp.ref:null)||q.actualMinutes!==(accepted?duration(q.kind):5)||
   q.staminaSpent!==spent||q.staminaAfter!==q.staminaBefore-spent||!eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||
   q.observation!==(accepted&&q.kind==='sense'?Law.observation(q.pressure,check.success):null))return null;
  last=q.minute+q.actualMinutes;seen.add(q.witnessHash);if(offscreen)privateDays.add(q.day);
  if(precision?.mode==='develop'&&check?.success)learned={originalSourceHash:row.seal,learnedAtMinute:q.sampledMinute??last,composition:precision.properties};
  if(accepted&&q.kind==='orient'){token=check.success?{seal:row.seal,completedMinute:last,sampleHash:q.sampleHash}:null;orientations.push(normalized(row));}
  if(accepted&&q.kind==='sense'){if(sp.ref)token=null;prior.push(normalized(row));readings.push({completedMinute:last,...(offscreen?{sampledMinute:q.sampledMinute,privateDaily:true}:{}),success:check.success,observation:q.observation,sourceSeal:row.seal,...(plan?{comparisonObservation:q.comparisonObservation}:{})});}
 }
 return {token,last,readings,learned};
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function historicalLearned(s,p,minute,seal){
 const learned=replay(s,p,seal)?.learned;
 return learned&&learned.originalSourceHash===seal&&int(minute,learned.learnedAtMinute,s.world.minutes)?structuredClone(learned):null;
}
function work(s,{actorId,witnessIndex,...extra}={},kind){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))throw Error('Isolated candidate individual and fresh original local observation required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
 minute=s.world.minutes,day=Math.floor(minute/1440),present=p&&Presence.resolve(w,actorId,'ruins',day,minute%1440);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  s.world.location!=='ruins'||s.world.planeId&&s.world.planeId!=='mortal'||!present?.presence||!Health.currentNpcWoundCondition(s,actorId)||
  body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||body.wounds.some(x=>x!==0)||body.stamina<cost(kind)||s.battle||s.encounter)
  throw Error('Actual present uninjured independent exterior practitioner required');
 const prior=initialReadings(s,p),b=currentBase(s,p,prior),state=b&&replay(s,p),timeline=Skills.timeline(p);
 if(!state||b.early&&kind!=='sense'||minute<b.end||minute<state.last||!Skills.verifySources(s,p)||!timeline.available(minute,minute+duration(kind))||
  p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,minute,minute+duration(kind)))
  throw Error('Verified earned Sense or Anchor and unoccupied mortal-plane interval required');
 const r=journal(p,b),rows=r.applications||[],all=allRows(p),witness=structuredClone(s.log[witnessIndex]),pressure=Law.snapshot(w,day),
 q={origin:ORIGIN,kind,actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatSeal:body.npcOrigin.seal,
 anchorSeal:b.early?null:b.seal,...(b.early?{senseSeal:b.seal}:{}),site:'ruins',minute,day,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),pressure,sampleHash:hash(pressure),
 candidateSkillRank:timeline.before('arcana',minute).rank,personality:p.personality,fatigue:p.fatigue,chance:Early.chance(p),rngBefore:p.rngState,staminaBefore:body.stamina,maxBefore:body.maxStamina,woundsBefore:[...body.wounds]};
 if(all.length>=480||all.some(x=>x.source.witnessHash===q.witnessHash)||!witnessValid(p,q))throw Error('Fresh witnessed independent personal spatial use required');
 const precision=precisionPlan(q,[...prior,...all.filter(x=>x.source.kind==='sense'&&x.source.accepted).map(normalized)],state.learned);
 if(precision===false)throw Error('Actual personally earned Rift sensory composition source and bounded properties required');
 markTechnique(s,p,q,precision);
 const sp=spec(p,q,state.token,precision,q.techniqueAptitude?.modifier??0);
 if(body.stamina<sp.staminaCost)throw Error('Actual Stamina for this sensory expression required');
 if(precision)q.precisionComposition=precision;
 const request=witness.details?.comparison,plan=request===undefined?null:kind==='sense'?Law.comparisonPlan([...prior,...all.filter(x=>x.source.kind==='sense'&&x.source.accepted).map(normalized)],minute,pressure,request,sp.ref):false;
 if(request!==undefined&&!plan)throw Error('Actual individual comparative reading and distinct local disturbance required');
 const bearingRequest=witness.details?.bearingDesign,bearing=bearingRequest===undefined?null:kind==='orient'?Law.bearingPlan(b,all.filter(x=>x.source.kind==='orient'&&x.source.accepted).map(normalized),[...prior,...all.filter(x=>x.source.kind==='sense'&&x.source.accepted).map(normalized)],minute,pressure,bearingRequest):false;
 if(bearingRequest!==undefined&&!bearing)throw Error('Actual individual integrated bearing and distinct local disturbance required');
 const choice=Core.die(p,100),accepted=choice<=q.chance;
 let check=null;
 if(accepted){
  const resolved=Core.check(s,{modifier:sp.modifier,dc:sp.dc,risky:kind==='orient',privateDisplay:true,independentRngOwner:p,label:'Independent exterior Rift '+kind});
  check=Core.resolvedCheck(resolved.roll,sp.modifier,sp.dc,kind==='orient');
  body.stamina-=sp.staminaCost;if(check.degree==='severe failure')Combat.harm(s,body,2);
 }
 Object.assign(q,{choice,accepted,check,rngAfter:p.rngState,supportSeal:accepted?sp.ref:null,actualMinutes:accepted?duration(kind):5,staminaSpent:accepted?sp.staminaCost:0,staminaAfter:body.stamina,maxAfter:body.maxStamina,woundsAfter:[...body.wounds],observation:accepted&&kind==='sense'?Law.observation(pressure,check.success):null});
 if(plan)Object.assign(q,{comparison:plan,comparisonObservation:accepted?Law.comparisonObservation(plan,check):null});
 if(bearing)q.bearingDesign=bearing;
 rows.push({source:q,seal:hash(q)});r.applications=rows;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent active Rift application failed replay');
 return {actorId,independentlyAccepted:accepted,success:!!check?.success,elapsedMinutes:q.actualMinutes,privateToGM:true,noVaultOrPortal:true,...(precision?{precisionComposition:precision.properties,developed:precision.mode==='develop'&&!!check?.success,activated:precision.mode==='use'&&accepted,actualStaminaSpent:q.staminaSpent}:{})};
}
function afterDaily(s,ctx){
 const p=ctx.actor,body=ctx.body,day=ctx.workDay,minute=day*1440+600,w=Realm.peek(s);
 if(s.mechanicsVersion!==2||s.world.minutes!==(day+1)*1440||ctx.site!==Law.LOCATION||p.regionId!=='riftglass'||
  ctx.dailyActivity?.action!=='practice'||ctx.dailyActivity?.focus!=='rift'||ctx.condition?.workAndOrdinaryPracticeBlocked||
  !body?.npcOrigin?.seal||body.npcOrigin.actorId!==p.actorId||body.status!=='ok'||body.stamina<Law.STAMINA_COST||
  !eq(body.wounds,[0,0,0])||Early.candidateUsedDay(p)>=day||
  p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,day*1440,(day+1)*1440))return null;
 const prior=initialReadings(s,p),b=currentBase(s,p,prior),state=b&&replay(s,p),timeline=Skills.timeline(p);
 if(!state||minute<b.end||minute<state.last||!Skills.verifySources(s,p)||!timeline.available(minute,minute+Law.READ_MINUTES))return null;
 const r=journal(p,b),rows=r.applications||[],all=allRows(p),Offscreen=require('../world/independent-original-power-days');
 if(all.length>=480||all.some(x=>x.source.offscreenOpportunity!==undefined&&x.source.day===day))return null;
 const x=Offscreen.opportunityEvidence(ctx,'rift'),h=hash(x),pressure=Law.snapshot(w,day+1),rng={rngState:p.rngState};
 const q={origin:ORIGIN,system:'rift',privateProtocol:2,kind:'sense',actorId:p.actorId,identityOriginHash:p.originHash,
  foundationSeal:p.mechanicalFoundation.seal,combatSeal:body.npcOrigin.seal,anchorSeal:b.early?null:b.seal,...(b.early?{senseSeal:b.seal}:{}),site:'ruins',minute,day,
  shift:structuredClone(ctx.originalShift),offscreenOpportunity:x,originalShiftHash:ctx.originalShiftHash,originalSceneHash:h,witnessHash:h,
  sampledMinute:s.world.minutes,pressure,sampleHash:hash(pressure),candidateSkillRank:timeline.before('arcana',minute).rank,
  personality:p.personality,fatigue:p.fatigue,chance:Early.chance(p),rngBefore:p.rngState,staminaBefore:body.stamina,maxBefore:body.maxStamina,woundsBefore:[...body.wounds]};
 if(all.some(v=>v.source.witnessHash===h)||!privateEvidence(s,p,q))return null;
 const readings=[...prior,...all.filter(x=>x.source.kind==='sense'&&x.source.accepted).map(normalized)];
 if(!state.learned&&q.staminaBefore>=Law.STAMINA_COST+1&&readings.some(x=>x.check?.success&&x.at<=q.minute)){
  const proof=require('./technique-architecture').sensoryGuidance(s,p,'rift_sense',q.minute,{scope:'boundary',precision:true});
  if(proof){q.privateProtocol=3;q.manuscriptGuidance=proof;}
 }
 const precision=precisionPlan(q,readings,state.learned);
 // Before Anchor formation, only a distinct precision opportunity diverts
 // a practice day. Repeated attempts in the same disturbance return to
 // ordinary structural practice instead of starving Anchor development.
 if(precision===false||b.early&&!distinctEarlyOpportunity(q,precision,rows))return null;
 if(precision)q.precisionComposition=precision;
 markTechnique(s,p,q,precision);
 const sp=spec(p,q,state.token,precision,(q.techniqueAptitude?.modifier??0)+(q.manuscriptGuidance?.bonus??0)),choice=Core.die(rng,100),accepted=choice<=q.chance,
  check=accepted?Core.resolvedCheck(Core.die(rng,20),sp.modifier,sp.dc,false):null,spent=accepted?sp.staminaCost:0,
  oldRows=r.applications,bodyBefore=structuredClone(body),logBefore=structuredClone(s.log);
 try{
  body.stamina-=spent;if(check?.degree==='severe failure')Combat.harm(s,body,2,{privateDisplay:true});
  Object.assign(q,{choice,accepted,check,rngAfter:rng.rngState,supportSeal:null,actualMinutes:accepted?Law.READ_MINUTES:5,
   staminaSpent:spent,staminaAfter:body.stamina,maxAfter:body.maxStamina,woundsAfter:[...body.wounds],observation:accepted?Law.observation(pressure,check.success):null});
  rows.push({source:q,seal:hash(q)});r.applications=rows;p.rngState=q.rngAfter;
  if(!verify(s,p)||!Skills.verifySources(s,p))throw Error('Original independent private Rift sensing failed source replay');
 }catch(e){if(rows.at(-1)?.source===q)rows.pop();if(oldRows===undefined)delete r.applications;else r.applications=oldRows;
  p.rngState=q.rngBefore;for(const k of Object.keys(body))delete body[k];Object.assign(body,bodyBefore);s.log=logBefore;throw e;}
 return {kind:'rift-private-retained-sense',system:'rift',independentlyAccepted:accepted,actualOriginalCheck:!!check,success:!!check?.success,
  actualStaminaSpent:spent,noAdditionalTime:true,noPlayerKnowledge:true,noVaultOrPortal:true,...(precision?{precisionComposition:precision.properties,developed:precision.mode==='develop'&&!!check?.success,activated:precision.mode==='use'&&accepted}:{})};
}
function privateStatus(s,p){
 const state=replay(s,p);if(!state)throw Error('Independent active Rift evidence altered');
 const now=s.world.minutes,token=state.token;
 let ready=false;try{ready=!!support(token,{minute:now,sampleHash:hash(Law.snapshot(Realm.peek(s),Math.floor(now/1440)))})&&!(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayAt(p,now));}catch{}
 const all=allRows(p),rows=[...initialReadings(s,p),...all.filter(x=>x.source.kind==='sense'&&x.source.accepted&&x.source.check).map(normalized)],b=base(s,p);
 const orientations=all.filter(x=>x.source.kind==='orient'&&x.source.accepted&&x.source.check).map(normalized);
 return {privateToGM:true,orientationReady:ready,completedReadings:state.readings,...(state.learned?{learnedPrecision:state.learned}:{}),scopedMastery:[...Law.readingMastery(rows,now),...Law.anchorMastery(b,orientations,rows,now)],noVaultOrPortal:true};
}
module.exports={ORIGIN,WITNESS,verify,afterDaily,privateStatus,historicalLearned,orient:(s,p)=>Core.atomic(s,t=>work(t,p,'orient')),sense:(s,p)=>Core.atomic(s,t=>work(t,p,'sense'))};
